
(function(){
"use strict";
var root=document.getElementById("blze-fv-app");if(!root||root.dataset.ready==="1")return;root.dataset.ready="1";
var initial={"Bear":{"growth":[0.3,0.18,0.12,0.1,0.08,0.07,0.06,0.05,0.04,0.03],"backupGrowth":[-0.02,-0.02,-0.02,-0.02,-0.02,-0.02,-0.02,-0.02,-0.02,-0.02],"managed":[2,5,8,11,15,19,23,27,30,33],"hostedMargin":[0.36,0.37,0.38,0.39,0.4,0.4,0.41,0.41,0.42,0.42],"backupMargin":[0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36,0.36],"managedMargin":[0.4,0.42,0.44,0.46,0.48,0.5,0.5,0.5,0.5,0.5],"sbc":[0.13,0.12,0.11,0.1,0.09,0.08,0.08,0.08,0.075,0.07],"capex":[1.6,1.6,1.6,1.6,1.6,1.6,1.6,1.6,1.6,1.6],"hostReplace":[0.12,0.12,0.12,0.12,0.12,0.12,0.12,0.12,0.12,0.12],"backupReplace":[0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1],"software":[0.04,0.04,0.04,0.04,0.04,0.04,0.04,0.04,0.04,0.04],"da":[0.23,0.23,0.23,0.23,0.18,0.18,0.18,0.18,0.18,0.18],"tax":[0.05,0.08,0.15,0.22,0.25,0.25,0.25,0.25,0.25,0.25],"wacc":0.15,"tg":0.02,"prob":0.25,"managedScale":1},"Base":{"growth":[0.45,0.32,0.25,0.2,0.17,0.14,0.11,0.09,0.07,0.05],"backupGrowth":[-0.02,-0.02,-0.02,-0.02,-0.02,-0.02,-0.02,-0.02,-0.02,-0.02],"managed":[5,12,22,35,50,65,80,95,110,125],"hostedMargin":[0.33,0.35,0.38,0.4,0.42,0.43,0.44,0.44,0.44,0.44],"backupMargin":[0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4],"managedMargin":[0.5,0.52,0.54,0.56,0.58,0.6,0.62,0.64,0.65,0.65],"sbc":[0.14,0.12,0.11,0.1,0.09,0.085,0.08,0.075,0.07,0.07],"capex":[1.9,1.9,1.9,1.9,1.9,1.9,1.9,1.9,1.9,1.9],"hostReplace":[0.12,0.12,0.12,0.12,0.12,0.12,0.12,0.12,0.12,0.12],"backupReplace":[0.08,0.08,0.08,0.08,0.08,0.08,0.08,0.08,0.08,0.08],"software":[0.045,0.045,0.04,0.04,0.035,0.035,0.035,0.035,0.035,0.035],"da":[0.23,0.23,0.23,0.23,0.18,0.18,0.18,0.18,0.18,0.18],"tax":[0.05,0.08,0.15,0.22,0.25,0.25,0.25,0.25,0.25,0.25],"wacc":0.13,"tg":0.03,"prob":0.5,"managedScale":1},"Bull":{"growth":[0.6,0.42,0.33,0.28,0.23,0.2,0.17,0.14,0.11,0.08],"backupGrowth":[0,0,0,0,0,0,0,0,0,0],"managed":[10,25,50,80,115,155,200,250,305,365],"hostedMargin":[0.36,0.39,0.42,0.45,0.47,0.48,0.49,0.49,0.49,0.49],"backupMargin":[0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42],"managedMargin":[0.55,0.58,0.61,0.64,0.67,0.69,0.7,0.7,0.7,0.7],"sbc":[0.13,0.115,0.1,0.09,0.08,0.075,0.07,0.065,0.06,0.06],"capex":[1.7,1.7,1.7,1.7,1.7,1.7,1.7,1.7,1.7,1.7],"hostReplace":[0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1],"backupReplace":[0.08,0.08,0.08,0.08,0.08,0.08,0.08,0.08,0.08,0.08],"software":[0.04,0.04,0.035,0.035,0.03,0.03,0.03,0.03,0.03,0.03],"da":[0.23,0.23,0.23,0.23,0.18,0.18,0.18,0.18,0.18,0.18],"tax":[0.05,0.08,0.15,0.22,0.25,0.25,0.25,0.25,0.25,0.25],"wacc":0.115,"tg":0.035,"prob":0.25,"managedScale":1}}, globalDefaults={"price":7.74,"cash":189.018,"securities":41.223,"convert":201.25,"lease":52.155,"reserve":30,"shares":70.045331,"warrants":4.194876,"warrantStrike":7.6,"options":2.848667,"optionStrike":10.07,"convertRate":45.5705,"cappedCall":33.76,"backup2026":65,"hosted2026":113,"exitArr2026":136,"revenue2026":178,"q4Revenue":50,"q4EbitdaMargin":0.33,"q4Hardware":74.2,"q4Software":2.6,"q4Sbc":9,"q4Legacy":4.1,"q4WC":0.5,"q4Tax":0,"legacy2027":15,"legacy2028":11.5,"steadyTax":0.25,"wcRate":0.02,"managedMaintain":0.03,"managedGrowthCapex":0.15,"q4Timing":0.125,"annualTiming":0.75,"terminalTiming":10.25,"roll":0.1232876712328767,"addReplace":0}, state={scenario:"Base",cases:JSON.parse(JSON.stringify(initial)),global:JSON.parse(JSON.stringify(globalDefaults))};
try{var stored=JSON.parse(localStorage.getItem("scheplick_blze_fv_v2")||"null");if(stored&&stored.cases&&stored.global&&stored.cases.Bear&&stored.cases.Base&&stored.cases.Bull){state=stored}}catch(e){}
var fields=[
["growth","Hosted B2 revenue growth","%"],["backupGrowth","Computer Backup revenue growth","%"],["managed","Managed revenue ($M)","$M"],
["hostedMargin","Hosted B2 EBITDA margin","%"],["backupMargin","Computer Backup EBITDA margin","%"],["managedMargin","Managed EBITDA margin","%"],
["sbc","Stock compensation / revenue","%"],["capex","Hardware spending / incremental ARR","x"],
["hostReplace","Hosted replacement floor / revenue","%"],["backupReplace","Backup replacement floor / revenue","%"],
["software","Capitalized software / revenue","%"],["da","Depreciation / revenue","%"],["tax","Cash tax rate","%"]];
var globals=[
["price","Reference quote ($/share)","$"],["cash","Cash ($M)","$M"],["securities","Marketable securities ($M)","$M"],["convert","Convertible principal ($M)","$M"],["lease","Equipment debt / leases ($M)","$M"],["reserve","Operating cash reserve ($M)","$M"],["shares","Shares including existing awards (M)","M"],["warrants","CoreWeave warrant shares (M)","M"],["warrantStrike","Warrant strike ($)","$"],["options","Employee options (M)","M"],["optionStrike","Employee option strike ($)","$"],["convertRate","Convertible shares per $1,000",""],["cappedCall","Capped-call cap strike ($)","$"],["backup2026","2026 Backup revenue ($M)","$M"],["hosted2026","2026 hosted B2 revenue ($M)","$M"],["exitArr2026","2026 hosted B2 ARR estimate ($M)","$M"],["revenue2026","2026 total revenue ($M)","$M"],["q4Revenue","Q4 2026 revenue ($M)","$M"],["q4EbitdaMargin","Q4 EBITDA margin","%"],["q4Hardware","Q4 hardware additions ($M)","$M"],["q4Software","Q4 capitalized software ($M)","$M"],["q4Sbc","Q4 total SBC ($M)","$M"],["q4Legacy","Q4 existing award addback ($M)","$M"],["q4WC","Q4 working capital ($M)","$M"],["q4Tax","Q4 cash taxes ($M)","$M"],["legacy2027","2027 existing award addback ($M)","$M"],["legacy2028","2028 existing award addback ($M)","$M"],["steadyTax","Terminal cash tax rate","%"],["wcRate","Working capital / revenue growth","%"],["managedMaintain","Managed sustaining capex / revenue","%"],["managedGrowthCapex","Managed setup capex / added revenue","x"],["q4Timing","Q4 discount timing (years)",""],["annualTiming","Annual discount timing (years)",""],["terminalTiming","Terminal discount timing (years)",""],["roll","Valuation-date roll forward (years)",""],["addReplace","Replacement spend additionally required (1=yes)",""]];
function el(id){return document.getElementById(id)}
function f(v,d){return isFinite(v)?Number(v).toLocaleString("en-US",{minimumFractionDigits:d===undefined?1:d,maximumFractionDigits:d===undefined?1:d}):"n/a"}
function dollars(v){return (v<0?"-$":"$")+f(Math.abs(v),2)}
function money(v){return (v<0?"-$":"$")+f(Math.abs(v),1)+"M"}
function safeNum(v,lo,hi,old){var n=Number(v);return isFinite(n)?Math.max(lo,Math.min(hi,n)):old}
function save(){try{localStorage.setItem("scheplick_blze_fv_v2",JSON.stringify(state))}catch(e){}}
function evaluate(d,g,wOverride,tOverride){
var w=wOverride===undefined?d.wacc:wOverride,tg=tOverride===undefined?d.tg:tOverride;
if(w<=tg+.0001)return null;
var prevB=g.hosted2026,prevK=g.backup2026,prevM=0,prevA=g.exitArr2026,prevRev=g.revenue2026,rows=[],pv=0;
var q4fcf=g.q4Revenue*g.q4EbitdaMargin-(g.q4Sbc-g.q4Legacy)-g.q4Tax-g.q4Hardware-g.q4Software-g.q4WC;
var pvq4=q4fcf/Math.pow(1+w,g.q4Timing);
for(var i=0;i<10;i++){
var backup=prevK*(1+d.backupGrowth[i]),hosted=prevB*(1+d.growth[i]),managed=d.managed[i]*d.managedScale,rev=backup+hosted+managed;
var arr=hosted*Math.sqrt(Math.max(.001,1+d.growth[i]));
var ebitda=backup*d.backupMargin[i]+hosted*d.hostedMargin[i]+managed*d.managedMargin[i];
var sbc=rev*d.sbc[i],legacy=i===0?g.legacy2027:i===1?g.legacy2028:0,comp=Math.max(sbc-legacy,0);
var taxes=Math.max(ebitda-sbc-rev*d.da[i],0)*d.tax[i];
var growthCap=Math.max(arr-prevA,0)*d.capex[i],repl=hosted*d.hostReplace[i]+backup*d.backupReplace[i];
var hardware=g.addReplace?growthCap+repl:Math.max(growthCap,repl);
var capex=hardware+managed*g.managedMaintain+Math.max(managed-prevM,0)*g.managedGrowthCapex+rev*d.software[i];
var wc=(rev-prevRev)*g.wcRate,fcf=ebitda-comp-taxes-capex-wc;
var period=g.annualTiming+i;pv+=fcf/Math.pow(1+w,period);
rows.push({year:2027+i,backup:backup,hosted:hosted,managed:managed,revenue:rev,ebitda:ebitda,capex:capex,sbc:sbc,fcf:fcf});
prevB=hosted;prevK=backup;prevM=managed;prevA=arr;prevRev=rev;
}
var last=rows[9],b=last.backup*(1+tg),h=last.hosted*(1+tg),m=last.managed*(1+tg),rev=b+h+m;
var ebitda=b*d.backupMargin[9]+h*d.hostedMargin[9]+m*d.managedMargin[9],sbc=rev*d.sbc[9];
var taxes=Math.max(ebitda-sbc-rev*d.da[9],0)*g.steadyTax;
var growthCap=Math.max(h-last.hosted,0)*d.capex[9],repl=h*d.hostReplace[9]+b*d.backupReplace[9];
var capex=(g.addReplace?growthCap+repl:Math.max(growthCap,repl))+m*g.managedMaintain+Math.max(m-last.managed,0)*g.managedGrowthCapex+rev*d.software[9];
var terminalFcf=ebitda-sbc-taxes-capex-(rev-last.revenue)*g.wcRate,terminalPV=terminalFcf/(w-tg)/Math.pow(1+w,g.terminalTiming);
var ev=pvq4+pv+terminalPV,netDebt=g.convert+g.lease+g.reserve-g.cash-g.securities,equity=ev-netDebt;
var p0=Math.max(0,equity)/g.shares,warr=p0>g.warrantStrike?g.warrants:0;
var p1=(Math.max(equity,0)+warr*g.warrantStrike)/(g.shares+warr),opts=p1>g.optionStrike?g.options:0;
var p2=(Math.max(equity,0)+warr*g.warrantStrike+opts*g.optionStrike)/(g.shares+warr+opts);
var conv=p2>g.cappedCall?g.convert*g.convertRate/1000:0;
var p3=(Math.max(equity,0)+warr*g.warrantStrike+opts*g.optionStrike+conv*g.cappedCall)/(g.shares+warr+opts+conv);
return {fair:p3*Math.pow(1+w,g.roll),ev:ev,equity:equity,netDebt:netDebt,pvq4:pvq4,pv:pv,terminalPV:terminalPV,terminalFcf:terminalFcf,rows:rows,terminalPct:ev>0?terminalPV/ev:0};
}
function inputField(label,key,value,unit,scope,step){var pct=unit==="%";var v=pct?value*100:value;return '<div class="fv-field"><label for="fv-'+scope+'-'+key+'">'+label+'</label><input id="fv-'+scope+'-'+key+'" type="number" step="'+(step||"any")+'" data-scope="'+scope+'" data-key="'+key+'" value="'+Number(v.toFixed(5))+'"><small>'+unit+'</small></div>'}
function renderChart(rs){
var rows=rs.rows,max=Math.max.apply(null,rows.map(function(x){return x.revenue}))*1.08;max=Math.max(max,1);
var xs=rows.map(function(x,i){return 48+i*68.0}),ty=function(v){return 222-v/max*196},line=function(key){return rows.map(function(r,i){return (i?"L":"M")+xs[i].toFixed(1)+","+ty(r[key]).toFixed(1)}).join(" ")};
var svg='<svg viewBox="0 0 720 260" role="img" aria-label="Revenue, EBITDA and economic free cash flow, 2027 through 2036">';
for(var j=0;j<=4;j++){var y=25+j*49;svg+='<line x1="48" x2="669" y1="'+y+'" y2="'+y+'" stroke="#e5ebf2" stroke-width="1"/><text x="40" y="'+(y+3)+'" text-anchor="end" fill="#7a8799" font-size="10">'+Math.round(max*(1-j/4))+'</text>'}
for(var i=0;i<10;i++){if(i%2===0||i===9)svg+='<text x="'+xs[i]+'" y="242" text-anchor="middle" fill="#67748a" font-size="10">'+rows[i].year+'</text>'}
svg+='<path d="'+line("revenue")+'" fill="none" stroke="#274cbb" stroke-width="3" stroke-linejoin="round"/>';
svg+='<path d="'+line("ebitda")+'" fill="none" stroke="#12a089" stroke-width="2.5" stroke-linejoin="round"/>';
svg+='<path d="'+line("fcf")+'" fill="none" stroke="#e09b36" stroke-width="2.5" stroke-linejoin="round"/>';
svg+='</svg><div class="fv-legend"><span><i style="background:#274cbb"></i>Revenue</span><span><i style="background:#12a089"></i>Adjusted EBITDA</span><span><i style="background:#e09b36"></i>Economic FCFF</span></div>';
el("fv-chart").innerHTML=svg;
}
function buildInputUI(){
var d=state.cases[state.scenario],g=state.global;
var q=[inputField("Discount rate / WACC","wacc",d.wacc,"%","case"),
inputField("Terminal growth rate","tg",d.tg,"%","case"),
inputField("2027 hosted B2 growth","growth0",d.growth[0],"%","case"),
inputField("Managed-storage revenue multiplier","managedScale",d.managedScale,"×","case"),
inputField("2027–2036 hardware capex / ARR","capexAll",d.capex[0],"×","case"),
inputField("Scenario probability","prob",d.prob,"%","case")];
el("fv-quick").innerHTML=q.join("");
var tbody="";
fields.forEach(function(row){tbody+="<tr><td>"+row[1]+"</td>";for(var i=0;i<10;i++){var value=d[row[0]][i]*(row[2]==="%"?100:1);tbody+='<td><input type="number" step="any" aria-label="'+row[1]+" "+(2027+i)+'" data-field="'+row[0]+'" data-index="'+i+'" data-unit="'+row[2]+'" value="'+Number(value.toFixed(4))+'"></td>'}tbody+="</tr>"});
el("fv-annual").innerHTML=tbody;
el("fv-global").innerHTML=globals.map(function(row){return inputField(row[1],row[0],g[row[0]],row[2],"global")}).join("");
root.querySelectorAll("[data-scenario]").forEach(function(b){b.classList.toggle("active",b.dataset.scenario===state.scenario)});
el("fv-current").textContent=state.scenario;
}
function renderResults(){
var d=state.cases[state.scenario],g=state.global,rs=evaluate(d,g),keys=["Bear","Base","Bull"];
if(!rs){el("fv-kpis").textContent="Invalid discount assumptions: WACC must exceed terminal growth.";return}
var weighted=0;var sumprob=0;
keys.forEach(function(k){sumprob+=state.cases[k].prob;weighted+=state.cases[k].prob*evaluate(state.cases[k],g).fair});
var html=keys.map(function(k){var r=evaluate(state.cases[k],g),up=(r.fair/g.price-1)*100;return '<div class="fv-metric '+(state.scenario===k?"selected":"")+'"><b>'+k+' fair value</b><strong>'+dollars(r.fair)+'</strong><span>'+(up>=0?"+":"")+f(up,1)+'% vs. $'+f(g.price,2)+' reference</span></div>'}).join("");
html+='<div class="fv-metric"><b>Probability-weighted</b><strong>'+dollars(weighted/Math.max(sumprob,.0001))+'</strong><span>Subjective probabilities'+(Math.abs(sumprob-1)>.001?" (do not total 100%)":"")+'</span></div>';
el("fv-kpis").innerHTML=html;
var bridge=[["Q4 2026 economic FCF (PV)",rs.pvq4],["2027–2036 forecast FCF (PV)",rs.pv],["Terminal value (PV)",rs.terminalPV],["Enterprise value",rs.ev],["Net debt + operating reserve",-rs.netDebt],["Equity pool before dilution",rs.equity]];
el("fv-bridge").innerHTML=bridge.map(function(x){return '<div class="fv-bridge-row"><span>'+x[0]+'</span><b>'+money(x[1])+'</b></div>'}).join("")+'<div class="fv-bridge-row final"><span>Indicative value / share</span><b>'+dollars(rs.fair)+'</b></div><p class="fv-hint">'+f(rs.terminalPct*100,1)+'% of enterprise value comes from terminal value when enterprise value is positive. Model estimates depend heavily on long-run assumptions.</p>';
var labels=[["Computer Backup","backup"],["Hosted B2","hosted"],["Managed storage","managed"],["Total revenue","revenue"],["Adjusted EBITDA","ebitda"],["Equipment + software capex","capex"],["Economic free cash flow","fcf"]];
el("fv-results").innerHTML=labels.map(function(a){return '<tr class="'+(a[1]==="revenue"||a[1]==="fcf"?"highlight":"")+'"><td>'+a[0]+'</td>'+rs.rows.map(function(r){return '<td class="'+(r[a[1]]<0?"fv-negative":"")+'">'+f(r[a[1]],1)+'</td>'}).join("")+'</tr>'}).join("");
renderChart(rs);
var deltas=[-.01,0,.01],grs=[-.01,0,.01];var sh='<table><thead><tr><th>WACC / growth</th>'+grs.map(function(v){return '<th>'+f((d.tg+v)*100,1)+'%</th>'}).join("")+'</tr></thead><tbody>';
deltas.forEach(function(w){sh+='<tr><td>'+f((d.wacc+w)*100,1)+'%</td>';grs.forEach(function(t){var r=evaluate(d,g,d.wacc+w,d.tg+t);sh+='<td '+(w===0&&t===0?'style="font-weight:800;background:#f1f5ff"':'')+'>'+(r?dollars(r.fair):"n/a")+'</td>'});sh+='</tr>'});sh+='</tbody></table>';
el("fv-sensitivity").innerHTML=sh;
}
function renderAll(){buildInputUI();renderResults();save()}
function valid(key,n){if(key==="growth"||key==="backupGrowth")return Math.max(-.85,Math.min(3,n));if(["hostedMargin","backupMargin","managedMargin","sbc","hostReplace","backupReplace","software","da","tax"].indexOf(key)>=0)return Math.max(0,Math.min(1,n));if(key==="managed")return Math.max(0,Math.min(10000,n));if(key==="capex")return Math.max(0,Math.min(10,n));return n}
root.addEventListener("change",function(e){
var t=e.target;if(t.tagName!=="INPUT")return;
var d=state.cases[state.scenario],n=Number(t.value);if(!isFinite(n)){renderAll();return}
if(t.hasAttribute("data-field")){var key=t.dataset.field,idx=Number(t.dataset.index);n=valid(key,t.dataset.unit==="%"?n/100:n);d[key][idx]=n;}
else if(t.dataset.scope==="case"){var key=t.dataset.key;var pct=["wacc","tg","growth0","prob"].indexOf(key)>=0;if(pct)n=n/100;
 if(key==="growth0")d.growth[0]=valid("growth",n);
 else if(key==="capexAll")d.capex=Array(10).fill(Math.max(0,Math.min(10,n)));
 else if(key==="managedScale")d.managedScale=Math.max(0,Math.min(50,n));
 else if(key==="prob")d.prob=Math.max(0,Math.min(1,n));
 else if(key==="wacc")d.wacc=Math.max(.02,Math.min(.4,n));
 else if(key==="tg")d.tg=Math.max(-.02,Math.min(.10,n));
}else if(t.dataset.scope==="global"){var key=t.dataset.key;if(globals.some(function(r){return r[0]===key&&r[2]==="%"}))n=n/100;state.global[key]=key==="addReplace"?(n?1:0):Math.max(0,n);}
renderAll();
});
root.addEventListener("click",function(e){
var b=e.target.closest("button");if(!b)return;
if(b.dataset.scenario){state.scenario=b.dataset.scenario;renderAll()}
if(b.id==="fv-reset"){state.cases[state.scenario]=JSON.parse(JSON.stringify(initial[state.scenario]));renderAll()}
if(b.id==="fv-resetall"){state={scenario:"Base",cases:JSON.parse(JSON.stringify(initial)),global:JSON.parse(JSON.stringify(globalDefaults))};renderAll()}
});
renderAll();
})();
