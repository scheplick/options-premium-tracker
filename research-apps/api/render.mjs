const WP = 'https://scheplick.com';
const research = 'https://research.scheplick.com';
const options = 'https://options.scheplick.com';

const pages = [
  ['investors',7533,'the-100-best-investors-ever-mega-list',research+'/investors','Investor profile finder','directory.js','data-srt-directory'],
  ['holdings',10795,'stefs-13f-tracker',research+'/tracker', 'Stef’s 13F Tracker','tracker.js','id="stef13f-app"'],
  ['blze-holders',10757,'backblaze-institutional-ownership',research+'/blze','Backblaze institutional ownership','ownership.js','class="blze-tracker"'],
  ['backblaze-valuation',10801,'backblaze-valuation',research+'/blze-valuation','Backblaze valuation','model.js','id="blze-fv-app"'],
  ['market-map',9968,'market-map-worksheet',research+'/market-map','Market map','worksheets.js','data-srt-type="market"'],
  ['drawdown',7454,'drawdown-recovery-worksheet',research+'/drawdown','Drawdown and recovery','worksheets.js','data-srt-type="drawdown"'],
  ['compare',7467,'stock-comparison-worksheet',research+'/compare','Stock comparison','worksheets.js','data-srt-type="comparison"'],
  ['concentration',6449,'portfolio-concentration-worksheet',research+'/concentration','Portfolio concentration','worksheets.js','data-srt-type="portfolio"'],
  ['theme-to-revenue',7456,'theme-to-revenue-research-map',research+'/theme-to-revenue','Theme-to-revenue research map','worksheets.js','data-srt-type="research"'],
  ['multiples',3763,'the-first-100-billion-pre-revenue-company',research+'/multiples','Valuation multiples','worksheets.js','data-srt-type="valuation"']
];
const byKey = new Map(pages.map(row=>[row[0],row]));
const destinations = new Map(pages.filter(p=>!['multiples','investors'].includes(p[0])).map(p=>['/'+p[2]+'/',p[3]]));
destinations.set('/micron-options-max-pain-explorer/',options+'/mu');
destinations.set('/backblaze-options-max-pain-explorer/',options+'/blze');

const writtenGuides={
  'market-map':'market-map-worksheet-guide',drawdown:'drawdown-recovery-worksheet-guide',
  compare:'stock-comparison-worksheet-guide',concentration:'portfolio-concentration-worksheet-guide',
  'theme-to-revenue':'theme-to-revenue-worksheet-guide'
};
function links(html) {
  return html.replace(/\bhref="([^"]+)"/g, (original,value)=>{
    if(value.startsWith('#') || !/^(?:https:\/\/scheplick\.com\/|\/(?!\/))/.test(value)) return original;
    const url=new URL(value,WP);
    const destination=destinations.get(url.pathname.replace(/\/?$/,'/'));
    return 'href="'+(destination ? destination+url.search+url.hash : url.href)+'"';
  });
}
function shell(title,canonical,body,script) {
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+' | Stefan Cheplick</title><link rel="canonical" href="'+canonical+'"><link rel="stylesheet" href="/tools.css"></head><body><nav aria-label="Research navigation"><a href="'+research+'/">Research tools</a><a href="'+research+'/tracker">13F tracker</a><a href="'+options+'/">Options calculators</a><a href="'+WP+'/site-map/">The Library</a></nav><main>'+body+'</main><footer><a href="'+WP+'/">Stefan Cheplick</a> · <a href="'+WP+'/my-disclaimer/">Research disclosures</a></footer>'+(script?'<script defer src="/'+script+'"></script>':'')+'</body></html>';
}
function index() {
  const otherTools=[
    [options+'/mu','Micron options'],[options+'/blze','Backblaze options'],
    ['https://investingstats.scheplick.com/','Investing statistics'],['https://traderstats.scheplick.com/','Trader statistics'],
    [research+'/history','Market history timeline']
  ];
  const list=pages.map(([, , ,url,title])=>'<li><a href="'+url+'">'+title+'</a></li>').concat(otherTools.map(([url,title])=>'<li><a href="'+url+'">'+title+'</a></li>')).join('');
  return shell('Investing research tools',research+'/','<h1>Investing research tools</h1><ul class="tool-list">'+list+'</ul>','');
}
export default async function handler(req,res) {
  const key=req.query.tool || 'index';
  if(req.method!=='GET' && req.method!=='HEAD') {res.setHeader('Allow','GET, HEAD');return res.status(405).end();}
  res.setHeader('Content-Type','text/html; charset=utf-8');
  if(key==='index') {res.setHeader('Cache-Control','public, s-maxage=300');return res.status(200).send(index());}
  if(key==='history'){
    try {
      const upstream=await fetch('https://raw.githubusercontent.com/scheplick/market-history-timeline/main/index.html',{signal:AbortSignal.timeout(10000)});
      if(!upstream.ok)throw Error('Timeline source unavailable');
      let document=await upstream.text();
      if(!document.includes('Market History Timeline'))throw Error('Unexpected timeline source');
      document=document.replace(/<link\b[^>]*rel=["']canonical["'][^>]*>/gi,'').replace('</head>','<link rel="canonical" href="'+research+'/history"></head>');
      res.setHeader('Cache-Control','public, s-maxage=900, stale-while-revalidate=86400, stale-if-error=86400');
      return res.status(200).send(document);
    } catch(error) {
      res.setHeader('Retry-After','60');
      return res.status(503).send('The market history timeline is temporarily unavailable.');
    }
  }
  const p=byKey.get(key);
  if(!p) return res.status(404).send('Tool not found.');
  const [,id,,url,title,script,marker]=p;
  const type=key==='multiples'?'posts':'pages';
  try {
    const upstream=await fetch(WP+'/wp-json/wp/v2/'+type+'/'+id+'?_fields=id,content',{signal:AbortSignal.timeout(12000)});
    if(!upstream.ok)throw Error('WordPress HTTP '+upstream.status);
    const source=await upstream.json();
    let html=source.content?.rendered;
    if(source.id!==id || !html?.includes(marker))throw Error('Missing public tool content');
    // The interactive clients are versioned with the deployment. WordPress supplies the public
    // guide, controls and SEC table. No private WordPress session is sent upstream.
    html=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');
    if(writtenGuides[key]){
      const block=html.match(/<section\b[^>]*data-srt-type="[^"]+"[^>]*>[\s\S]*?<\/section>/);
      if(!block)throw Error('Missing worksheet inputs');
      const guide=WP+'/'+writtenGuides[key]+'/';
      html='<h1>'+title+'</h1>'+block[0]+'<p id="worksheet-guide"><a href="'+guide+'#worksheet-guide">Read the step-by-step guide</a>. To restore inputs saved on the original site, <a href="'+guide+'">open the original worksheet</a> in the same browser and choose Restore.</p>';
    }
    if(key==='holdings'){
      html+='<p><a href="'+WP+'/13f-tracker-workbook-guide/">Open the original dashboard</a> to view watchlists saved in this browser on scheplick.com.</p>';
    }
    if(key==='investors'){
      const section=html.match(/<section\b[^>]*data-srt-directory[^>]*>[\s\S]*?<\/section>/);
      if(!section)throw Error('Missing investor profile directory');
      const article=WP+'/'+p[2]+'/';
      const directory=section[0].replace(/href="#/g,'href="'+article+'#').replace(/<p class="srt-muted">[^<]*<\/p>/,'');
      html='<h1>Investor profile finder</h1>'+directory+'<p><a href="'+article+'">Read the full investor collection</a></p>';
    }
    if(key==='multiples'){
      const block=html.match(/<section\b[^>]*data-srt-type="valuation"[^>]*>[\s\S]*?<\/section>/);
      if(!block)throw Error('Missing valuation worksheet');
      html='<h1>Valuation multiples</h1>'+block[0]+'<p><a href="'+WP+'/'+p[2]+'/">Read the Rivian valuation case study</a></p>';
    }
    res.setHeader('Cache-Control','public, max-age=0, s-maxage=900, stale-while-revalidate=86400, stale-if-error=86400');
    return res.status(200).send(shell(title,url,links(html),script));
  } catch(error) {
    console.error('Public tool source unavailable',id,error.message);
    res.setHeader('Cache-Control','no-store');res.setHeader('Retry-After','60');
    return res.status(503).send(shell(title,url,'<h1>'+title+'</h1><p>The research source is temporarily unavailable. Please try again shortly.</p>',''));
  }
}
