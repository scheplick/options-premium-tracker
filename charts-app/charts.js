const byId=id=>document.getElementById(id);
const frames={'1m':1,'5m':5,'15m':15,'30m':30,'1h':60,D:1440,W:10080,M:43200};
const money=new Intl.NumberFormat('en-US',{maximumFractionDigits:3});
const volume=new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:2});
const date=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',month:'short',day:'numeric',year:'2-digit',hour:'2-digit',minute:'2-digit'});
const canvas=byId('plot'),ctx=canvas.getContext('2d');
let token='',expires=0,grantPending,ready=false,symbol='MU',interval='1h',rows=[],demo=false;
let width=100,end=0,hover=-1,request=0,loading=false,drag;
const style=byId('style'),volumeToggle=byId('volume'),auto=byId('auto');
try{style.value=localStorage.getItem('scheplick-chart-style')==='candles'?'candles':'line'}catch{}
async function grant(){
  if(token && Date.now()<expires)return token;
  if(!grantPending)grantPending=(async()=>{
    const r=await fetch('https://scheplick.com/wp-admin/admin-ajax.php?action=scheplick_charts_grant',{method:'POST',credentials:'include',cache:'no-store'});
    if(!r.ok)throw Error(r.status===403?'Sign in with your WordPress administrator account.':'WordPress sign-in is temporarily unavailable.');
    const j=await r.json();
    if(!j.success || !j.data?.grant)throw Error('WordPress did not authorize this session.');
    token=j.data.grant;expires=Date.now()+Math.max(0,j.data.ttl-10)*1000;return token;
  })().finally(()=>{grantPending=undefined});
  return grantPending;
}
async function api(body){
  const r=await fetch('/api/bars',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json','X-Scheplick-Chart-Grant':await grant()},body:JSON.stringify(body)});
  const value=await r.json();
  if(!r.ok){if(r.status===401){token='';expires=0}throw Error(value.error||'Chart data is unavailable.')}
  return value;
}
function showStatus(t){byId('status').textContent=t}
function dataset(next,reset=true){
  rows=next;hover=-1;
  if(reset || end===0){width=Math.min(100,rows.length);end=rows.length}
  else{width=Math.max(1,Math.min(width,rows.length));end=Math.max(width,Math.min(end,rows.length))}
  byId('chart-title').textContent=symbol+' · '+interval;
  byId('last-price').textContent=rows.length?'$'+money.format(rows.at(-1).c):'';
  byId('data').replaceChildren(...rows.slice(-20).reverse().map(b=>{
    const tr=document.createElement('tr');for(const value of [date.format(b.t),b.o,b.h,b.l,b.c,b.v]){const td=document.createElement('td');td.textContent=typeof value==='number'?money.format(value):value;tr.append(td)}return tr;
  }));paint();
}
async function load(reset=true){
  const seq=++request;demo=false;
  if(reset)dataset([]);
  if(!ready){byId('source').textContent='Awaiting Massive key';showStatus('Use the sample preview until the production key is connected.');return}
  loading=true;byId('source').textContent='Requesting Massive bars…';
  try{const j=await api({symbol,interval});if(seq!==request)return;
    const latest=end===rows.length;dataset(j.bars,reset||latest);byId('source').textContent=j.providerStatus==='DELAYED'?'Massive · delayed data':'Massive · latest available bars';
    showStatus(j.bars.length?j.bars.length+' split-adjusted bars. Times shown in New York.':'No bars returned for this symbol and interval.');
  }catch(e){if(seq===request){byId('source').textContent=rows.length?'Last successful request':'No market data';showStatus(e.message)}}
  finally{if(seq===request)loading=false}
}
function sample(){
  request++;loading=false;demo=true;auto.checked=false;
  const unit=frames[interval]*60000,last=Date.UTC(2026,0,15,20),n=100;
  const example=Array.from({length:n},(_,i)=>{const o=95+i*.065+Math.sin(i*.31)*2.6,c=o+Math.sin(i*1.75)*.95;return {t:last-(n-1-i)*unit,o,c,h:Math.max(o,c)+.55,l:Math.min(o,c)-.4,v:Math.round(50000+40000*Math.abs(Math.sin(i*.31)))}});
  dataset(example);byId('source').textContent='Illustrative sample · simulated prices';showStatus('Sample data for testing the chart controls.');
}
function paint(){
  const rect=canvas.getBoundingClientRect(),w=rect.width,h=rect.height;if(!w||!h)return;
  const scale=window.devicePixelRatio||1;canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);ctx.setTransform(scale,0,0,scale,0,0);
  ctx.fillStyle='#101720';ctx.fillRect(0,0,w,h);ctx.font='12px system-ui';ctx.fillStyle='#a9b9c4';
  if(!rows.length){ctx.fillText('No bars loaded',16,30);byId('readout').textContent='Open — · High — · Low — · Close — · Volume —';return}
  const shown=rows.slice(Math.max(0,end-width),end),n=shown.length;
  const left=8,right=Math.max(20,w-61),top=12,bottom=h-(volumeToggle.checked?75:32),dx=(right-left)/n;
  const low=Math.min(...shown.map(v=>v.l)),high=Math.max(...shown.map(v=>v.h)),pad=(high-low)*.06||Math.max(.01,Math.abs(high)*.002);
  const y=p=>bottom-(p-low+pad)/(high-low+2*pad)*(bottom-top),x=i=>left+(i+.5)*dx;
  for(let g=0;g<=4;g++){const p=low+(high-low)*g/4;ctx.strokeStyle='#283440';ctx.beginPath();ctx.moveTo(left,y(p));ctx.lineTo(right,y(p));ctx.stroke();ctx.fillStyle='#a9b9c4';ctx.fillText(money.format(p),right+5,y(p)+4)}
  if(style.value==='line'){ctx.strokeStyle='#8ce5c5';ctx.lineWidth=2;ctx.beginPath();shown.forEach((b,i)=>i?ctx.lineTo(x(i),y(b.c)):ctx.moveTo(x(i),y(b.c)));ctx.stroke();ctx.lineWidth=1}
  const maxVol=Math.max(1,...shown.map(b=>b.v));
  shown.forEach((b,i)=>{const color=b.c>=b.o?'#8ce5c5':'#f49b92';ctx.fillStyle=ctx.strokeStyle=color;
    if(style.value==='candles'){ctx.beginPath();ctx.moveTo(x(i),y(b.h));ctx.lineTo(x(i),y(b.l));ctx.stroke();ctx.fillRect(x(i)-dx*.32,Math.min(y(b.o),y(b.c)),Math.max(1,dx*.64),Math.max(1,Math.abs(y(b.c)-y(b.o))))}
    if(volumeToggle.checked){const v=b.v/maxVol*35;ctx.globalAlpha=.53;ctx.fillRect(x(i)-dx*.32,h-25-v,Math.max(1,dx*.64),v);ctx.globalAlpha=1}
  });
  ctx.fillStyle='#a9b9c4';ctx.fillText(date.format(shown[0].t),left,h-6);if(w>420)ctx.fillText(date.format(shown.at(-1).t),Math.max(left,right-130),h-6);
  const selected=shown[hover]||shown.at(-1);
  if(shown[hover]){ctx.strokeStyle='#c6d4dc';ctx.beginPath();ctx.moveTo(x(hover),top);ctx.lineTo(x(hover),h-24);ctx.stroke()}
  byId('readout').textContent=date.format(selected.t)+' ET · O '+money.format(selected.o)+' · H '+money.format(selected.h)+' · L '+money.format(selected.l)+' · C '+money.format(selected.c)+' · Vol '+volume.format(selected.v);
}
function move(action){
  if(!rows.length)return;
  if(action==='fit'){width=rows.length;end=rows.length}
  if(action==='latest')end=rows.length;
  if(action==='in'||action==='out')width=Math.max(Math.min(8,rows.length),Math.min(rows.length,Math.round(width*(action==='in'?.7:1.4))));
  if(action==='older'||action==='newer')end+=(action==='older'?-1:1)*Math.max(1,Math.round(width*.3));
  end=Math.max(width,Math.min(rows.length,end));hover=-1;paint();
}
function useSymbol(value){value=value.trim().toUpperCase();if(!/^[A-Z][A-Z0-9.\-]{0,11}$/.test(value)){showStatus('Enter a valid stock symbol.');return}symbol=value;byId('symbol').value=value;if(demo)sample();else load()}
byId('symbol-form').onsubmit=e=>{e.preventDefault();demo=false;useSymbol(byId('symbol').value)};
for(const b of byId('quick').querySelectorAll('button'))b.onclick=()=>useSymbol(b.textContent);
for(const f of Object.keys(frames)){const b=document.createElement('button');b.textContent=f;b.setAttribute('aria-pressed',String(f===interval));b.onclick=()=>{interval=f;for(const el of b.parentElement.children)el.setAttribute('aria-pressed',String(el===b));if(demo)sample();else load()};byId('intervals').append(b)}
style.onchange=()=>{try{localStorage.setItem('scheplick-chart-style',style.value)}catch{}paint()};volumeToggle.onchange=paint;
byId('demo').onclick=sample;byId('refresh').onclick=()=>load(false);
byId('view').onclick=e=>{if(e.target.dataset.action)move(e.target.dataset.action)};
canvas.onwheel=e=>{if(rows.length){e.preventDefault();move(e.deltaY<0?'in':'out')}};
canvas.onpointerdown=e=>{if(!rows.length)return;drag={x:e.clientX,end};canvas.setPointerCapture(e.pointerId)};
canvas.onpointerup=canvas.onpointercancel=()=>{drag=null};
canvas.onpointermove=e=>{if(!rows.length)return;const r=canvas.getBoundingClientRect(),step=(r.width-69)/Math.max(1,width);if(drag){end=Math.max(width,Math.min(rows.length,drag.end-Math.round((e.clientX-drag.x)/step)));hover=-1}else hover=Math.max(0,Math.min(width-1,Math.floor((e.clientX-r.left-8)/step)));paint()};
canvas.onpointerleave=()=>{if(!drag){hover=-1;paint()}};
new ResizeObserver(paint).observe(canvas);
setInterval(()=>{if(auto.checked && ready && !demo && !document.hidden && !loading)load(false)},15000);
async function start(){
  try{const s=await api({statusOnly:true});ready=s.configured;byId('gate').hidden=true;byId('workspace').hidden=false;auto.disabled=!ready;await load()}
  catch(e){byId('gate-msg').textContent=e.message || 'Sign in with WordPress to continue.'}
}
start();
