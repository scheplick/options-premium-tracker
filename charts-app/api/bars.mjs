const verifier = 'https://scheplick.com/wp-admin/admin-ajax.php?action=scheplick_charts_verify';
const intervals = {
  '1m': [1, 'minute', 7], '5m': [5, 'minute', 14],
  '15m': [15, 'minute', 30], '30m': [30, 'minute', 45],
  '1h': [1, 'hour', 90], D: [1, 'day', 730],
  W: [1, 'week', 1825], M: [1, 'month', 3650]
};

export default async function bars(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({error: 'Use POST.'});
  }
  const grant = req.headers['x-scheplick-chart-grant'] || '';
  if (!/^[a-f0-9]{64}$/.test(grant)) return res.status(401).json({error:'Sign in to Charts.'});
  const { symbol, interval, statusOnly } = req.body || {};
  if (!statusOnly && (typeof symbol !== 'string' || !/^[A-Z][A-Z0-9.\-]{0,11}$/.test(symbol) || !Object.hasOwn(intervals, interval))) {
    return res.status(400).json({error:'Choose a valid stock symbol and interval.'});
  }
  try {
    const check = await fetch(verifier, {method:'POST', redirect:'error', headers:{'X-Scheplick-Chart-Grant':grant}, signal:AbortSignal.timeout(6000)});
    if (check.status === 403 || check.status === 401) return res.status(401).json({error:'Sign in to Charts again.'});
    if (!check.ok) throw new Error('Identity service unavailable');
    const verified = await check.json();
    if (verified.success !== true || verified.data?.authorized !== true) return res.status(403).json({error:'Administrator access required.'});
  } catch {
    return res.status(503).json({error:'WordPress sign-in is temporarily unavailable.'});
  }
  const key = process.env.MASSIVE_API_KEY;
  if (statusOnly) return res.status(200).json({configured:Boolean(key)});
  if (!key) return res.status(503).json({error:'Massive is awaiting its production API key.', code:'missing_key'});
  const [multiplier, span, days] = intervals[interval];
  const formatNY = new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'});
  const to = formatNY.format(new Date());
  const from = formatNY.format(new Date(Date.now() - days * 86400000));
  const url = new URL('https://api.massive.com/v2/aggs/ticker/'+encodeURIComponent(symbol)+'/range/'+multiplier+'/'+span+'/'+from+'/'+to);
  url.search = new URLSearchParams({adjusted:'true',sort:'desc',limit:'50000'}).toString();
  try {
    const upstream = await fetch(url, {headers:{Authorization:'Bearer '+key},redirect:'error',signal:AbortSignal.timeout(12000)});
    if (upstream.status === 429) return res.status(429).json({error:'Massive rate limit reached. Try again shortly.'});
    if ([401,403].includes(upstream.status)) return res.status(403).json({error:'Check the Massive key and the stock history included in your plan.'});
    if (!upstream.ok) return res.status(502).json({error:'Massive could not return this chart.'});
    const payload = await upstream.json();
    if (!['OK','DELAYED'].includes(payload.status)) return res.status(502).json({error:'Massive did not return a usable response.'});
    const rows = (payload.results || []).filter(b=>[b.t,b.o,b.h,b.l,b.c,b.v].every(Number.isFinite))
      .sort((a,b)=>a.t-b.t).slice(-2500).map(({t,o,h,l,c,v})=>({t,o,h,l,c,v}));
    return res.status(200).json({symbol,interval,bars:rows,providerStatus:payload.status});
  } catch {
    return res.status(502).json({error:'The Massive request timed out or could not be read.'});
  }
}
