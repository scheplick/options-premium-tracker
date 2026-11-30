
(function(){
"use strict";
var root=document.getElementById("stef13f-app"); if(!root || root.dataset.initialized==="yes")return;root.dataset.initialized="yes";
var $=function(id){return document.getElementById(id)};
var WORKBOOK="/assets/holdings.xlsx";
var STORE="stef13f_dashboards_v1";
var dataset=[],managerInfo=[],sourceName="",lastUpdated="",currentFile=null,sheets={},activeSheet="",selected=null,page=0,perPage=50,order="value",descending=true,visible=[],groups={},mode="snapshot";
var dashboard={active:"My Stocks",lists:{"My Stocks":["MU","SNDK","BLZE","CRWV","INTC","NVDA"]}};
try{var saved=JSON.parse(localStorage.getItem(STORE)||"null");if(saved && saved.active && saved.lists)dashboard=saved}catch(_){}
function esc(x){return String(x==null?"":x).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function num(x){var v=Number(x);return isFinite(v)?v:0}
function compact(v){if(v==null||!isFinite(Number(v)))return "—";var n=Number(v),a=Math.abs(n);return a>=1e9?(n/1e9).toFixed(2)+"bn":a>=1e6?(n/1e6).toFixed(1)+"m":a>=1e3?(n/1e3).toFixed(1)+"k":Math.round(n).toLocaleString("en-US")}
function usd(v){return v==null?"—":"$"+compact(v)}
function pct(v){return v===null||v===undefined?"—":(v>0?"+":"")+Number(v).toFixed(1)+"%"}
function nkey(s){return String(s).toLowerCase().replace(/[^a-z0-9]/g,"")}
function keyFrom(obj,pattern){var keys=Object.keys(obj||{});return keys.find(function(k){return pattern.test(k.toLowerCase())})||""}
function val(obj,pattern){var k=keyFrom(obj,pattern);return k?obj[k]:""}
function first(obj,keys){for(var i=0;i<keys.length;i++){var k=Object.keys(obj).find(function(q){return nkey(q)===nkey(keys[i])});if(k&&obj[k]!==""&&obj[k]!=null)return obj[k]}return null}
function calcChange(row){if(row.shares===null||row.prevShares===null)return null;if(!row.prevShares)return row.shares>0?null:0;return (row.shares-row.prevShares)/row.prevShares*100}
function movement(row){if(row.shares===null||row.prevShares===null)return "unknown";if(row.prevShares===0&&row.shares>0)return "new";if(row.shares===0&&row.prevShares>0)return "exit";if(row.shares>row.prevShares)return "add";if(row.shares<row.prevShares)return "reduce";return "flat"}
function changeHtml(r){var kind=movement(r),v=calcChange(r),delta=(r.shares===null||r.prevShares===null)?null:r.shares-r.prevShares;var text=kind==="new"?"NEW":kind==="exit"?"EXIT":delta===null?"—":(delta>0?"+":"")+compact(delta)+" ("+pct(v)+")";return '<span class="'+(kind==="add"||kind==="new"?"change-up":kind==="reduce"||kind==="exit"?"change-down":"")+'">'+esc(text)+'</span>'}
function sym(r){return (r.ticker||r.cusip||r.issuer||"").toUpperCase()}
function stockKey(r){return (r.cusip || r.ticker || r.issuer).toUpperCase()}
function normalizeFeed(p,labels){return {ticker:String(p.ticker||"").toUpperCase(),issuer:String(p.issuer||""),cusip:String(p.cusip||""),manager:String(labels[p.manager]||p.manager||""),managerId:p.manager,shares:p.shares==null?null:num(p.shares),prevShares:p.prevShares==null?null:num(p.prevShares),value:p.value==null?null:num(p.value),prevValue:p.prevValue==null?null:num(p.prevValue),kind:p.kind||"share",className:p.class||"",period:p.period||"",source:p.source||"",raw:p}}
function safeSource(row){
  var link=first(row,["Q3 primary table URL","Q2 primary table URL","Tairen Q3 primary URL"]);
  if(!link)return "";
  try{var url=new URL(link);return url.origin==="https://www.sec.gov" && url.pathname.startsWith("/Archives/")?url.href:""}catch(error){return ""}
}
function normalizeWorkbook(row,sheet){var manager=first(row,["manager","fund","filer","manager_name","manager name"])||val(row,/manager|fund name|filer/)||(sheet==="Tairen supplement"?"Tairen / Anther":"");
var ticker=first(row,["ticker","symbol","stock ticker","stock"])||val(row,/^ticker$|^symbol$/);
var issuer=first(row,["issuer","issuer name","name of issuer","company","company name","security","security name"])||val(row,/issuer|company/);
var cusip=first(row,["Q3 CUSIP","Q2 CUSIP","cusip","cusip number","cusip9"])||"";
var shares=first(row,["Q3 shares / units","Q3 combined shares","q3 shares","current shares","shares q3","shares current","2026q3 shares","q3_shares","current_shares","shares_latest","shares_2026_09_30"]);
var old=first(row,["Q2 shares / units","Q2 combined shares","q2 shares","prior shares","previous shares","shares q2","q2_shares","previous_shares","shares_previous","shares_2026_06_30"]);
var value=first(row,["Q3 reported value USD","q3 value","current value","latest value","value latest","value current","q3_value","current_value","value_2026_09_30"]);
var prev=first(row,["Q2 reported value USD","q2 value","prior value","previous value","q2_value","previous_value","value_2026_06_30"]);
if(value===null)value=first(row,["value usd","value_usd","market value","position value"]);
if(shares===null)shares=first(row,["shares","shares held"]);
if(!ticker){ticker=val(row,/ticker|symbol/)}
if(!issuer){issuer=val(row,/issuer|company|security/)}
return {ticker:String(ticker||"").trim().toUpperCase(),issuer:String(issuer||ticker||cusip||"Security").trim(),cusip:String(cusip||"").trim(),manager:String(manager||"Unspecified manager").trim(),managerId:"",shares:shares===null||shares===""?null:num(String(shares).replace(/[$,]/g,"")),prevShares:old===null||old===""?null:num(String(old).replace(/[$,]/g,"")),value:value===null||value===""?null:num(String(value).replace(/[$,]/g,"")),prevValue:prev===null||prev===""?null:num(String(prev).replace(/[$,]/g,"")),kind:/^(call|put|warrant)$/i.test(row.Instrument||"")?row.Instrument.toLowerCase():"share",className:row["Reported class"]||"",period:currentFile?"":"2026-09-30",source:safeSource(row),raw:row,sheet:sheet}}
function scoreSheet(rows,name){if(!rows.length)return -1;var keys=Object.keys(rows[0]).join(" ").toLowerCase();var score=Math.min(rows.length,600)/4; if(/audit|holdings|positions|signal/i.test(name))score+=110;if(/ticker|symbol|cusip|issuer|stock/.test(keys))score+=120;if(/manager|fund/.test(keys))score+=75;if(/share|position/.test(keys))score+=20;return score}
function activateSheet(name){if(!sheets[name])return;activeSheet=name;$("s13f-sheet").value=name;dataset=sheets[name].map(function(r){return normalizeWorkbook(r,name)});mode="snapshot";lastUpdated="2026-11-12";sourceName=currentFile?"User-imported workbook: "+currentFile.name:"Research workbook • November 12, 2026 snapshot";if(currentFile)lastUpdated="User import";managerInfo=Array.from(new Set(dataset.map(function(p){return p.manager}))).map(function(name,i){return {id:"w"+i,name:name,period:"2026-09-30",filed:"",rows:dataset.filter(function(r){return r.manager===name}).length,status:"snapshot"}});resetBrowse();render()}
function loadXlsx(){return new Promise(function(resolve,reject){if(window.XLSX)return resolve();var s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";s.onload=resolve;s.onerror=function(){reject(new Error("Excel parser unavailable"))};document.head.appendChild(s)})}
function parseWorkbook(buf){
  var wb=XLSX.read(buf,{type:"array",cellDates:false});
  var out={};
  wb.SheetNames.forEach(function(name){
    var matrix=XLSX.utils.sheet_to_json(wb.Sheets[name],{header:1,raw:true,defval:"",blankrows:false});
    var header=matrix.findIndex(function(row){
      var keys=row.map(nkey);
      return keys.some(function(k){return /^(ticker|symbol|cusip|q3cusip|issuer|nameofissuer|companyname)$/.test(k)}) &&
        keys.some(function(k){return /shares|valueusd|marketvalue/.test(k)});
    });
    if(header<0)return;
    var labels=matrix[header];
    var rows=matrix.slice(header+1).map(function(cells){
      var record=Object.create(null);
      labels.forEach(function(label,index){if(label)record[label]=cells[index]});
      return record;
    }).filter(function(row){return first(row,["ticker","symbol","cusip","Q3 CUSIP","Q2 CUSIP","issuer","Issuer (Q3 or latest)","name of issuer","company name"])!==null});
    if(rows.length)out[name]=rows;
  });
  return out;
}
function loadWorkbook(url){return loadXlsx().then(function(){return fetch(url,{cache:"no-store"})}).then(function(r){if(!r.ok)throw Error("Workbook HTTP "+r.status);return r.arrayBuffer()}).then(function(buf){sheets=parseWorkbook(buf);var names=Object.keys(sheets);if(!names.length)throw Error("Workbook has no rows");fillSheetSelect(names);var best=names.slice().sort(function(a,b){return scoreSheet(sheets[b],b)-scoreSheet(sheets[a],a)})[0];activateSheet(best);$("s13f-import-status").textContent="Loaded "+names.length+" workbook tab(s); "+dataset.length.toLocaleString()+" rows in selected tab."})}
function fillSheetSelect(names){$("s13f-sheet").innerHTML=names.map(function(x){return '<option value="'+esc(x)+'">'+esc(x)+" ("+sheets[x].length+" rows)</option>"}).join("")}
function setSnapshot(rows){dataset=rows;sourceName="Illustrative selection from November 12 research";lastUpdated="2026-11-12";mode="snapshot";managerInfo=Array.from(new Set(rows.map(function(r){return r.manager}))).map(function(n,i){return {id:"s"+i,name:n,period:"2026-09-30",status:"snapshot"}});resetBrowse();render()}
function fallback(){var specs=[["MU","Micron Technology","Renaissance",1520639,211580],["MU","Micron Technology","Westfield",385858,228203],["MU","Micron Technology","PRIMECAP",18621420,19217236],["MU","Micron Technology","Axiom",447082,589089],["MU","Micron Technology","Tairen / Anther",0,304213],["VSAT","Viasat","Senator",706000,180000],["VSAT","Viasat","Wolf Hill",218039,0],["VSAT","Viasat","Renaissance",144829,37329],["BLZE","Backblaze","Renaissance",603865,762608],["CRWV","CoreWeave","Renaissance",15800,0],["INTC","Intel","PRIMECAP",null,null],["SNDK","Sandisk","Renaissance",276460,4980]];
setSnapshot(specs.map(function(s){return {ticker:s[0],issuer:s[1],manager:s[2],shares:s[3],prevShares:s[4],value:null,prevValue:null,cusip:"",period:"2026-09-30",kind:"share",source:"",raw:{}}}))}
function load(){
  sourceName="Loading the dated research workbook…";
  $("s13f-source").textContent=sourceName;
  return loadWorkbook(WORKBOOK).catch(function(error){
    $("s13f-import-status").textContent="Workbook unavailable. Showing the illustrative sample. "+error.message;
    fallback();
  });
}
function save(){try{localStorage.setItem(STORE,JSON.stringify(dashboard))}catch(_){}}
function filterRows(){var q=$("s13f-search").value.trim().toLowerCase(),m=$("s13f-manager").value,c=$("s13f-change").value,min=num($("s13f-min").value);return dataset.filter(function(r){if(r.kind!=="share")return false;if(m&&r.manager!==m)return false;if(c&&movement(r)!==c)return false;if(min&&(r.value===null||r.value<min))return false;return !q || [r.ticker,r.issuer,r.cusip,r.manager,JSON.stringify(r.raw||{})].join(" ").toLowerCase().includes(q)}).sort(function(a,b){var x,y;if(order==="manager"){x=a.manager;y=b.manager}else if(order==="ticker"){x=sym(a);y=sym(b)}else if(order==="shares"){x=a.shares||0;y=b.shares||0}else if(order==="delta"){x=(a.shares||0)-(a.prevShares||0);y=(b.shares||0)-(b.prevShares||0)}else{x=a.value||0;y=b.value||0}var d=typeof x==="string"?x.localeCompare(y):x-y;return descending?-d:d})}
function resetBrowse(){page=0;order="value";descending=true;$("s13f-search").value="";$("s13f-change").value="";$("s13f-min").value="0";$("s13f-manager").value=""}
function render(){var managers=Array.from(new Set(dataset.map(function(r){return r.manager}).filter(Boolean))).sort();var current=$("s13f-manager").value;$("s13f-manager").innerHTML='<option value="">All managers</option>'+managers.map(function(x){return '<option value="'+esc(x)+'">'+esc(x)+"</option>"}).join("");$("s13f-manager").value=managers.includes(current)?current:"";groups={};dataset.forEach(function(r){var key=stockKey(r);if(!groups[key])groups[key]=[];groups[key].push(r)});
$("s13f-rows").textContent=dataset.length.toLocaleString();$("s13f-securities").textContent=Object.keys(groups).length.toLocaleString();$("s13f-manager-count").textContent=managers.length.toLocaleString();$("s13f-watch-count").textContent=dashboard.lists[dashboard.active].length.toLocaleString();
$("s13f-source").textContent=sourceName;$("s13f-refresh").textContent=mode==="feed"?"Feed fetched: "+lastUpdated+" • Filing dates vary by manager":currentFile?"Local workbook • Date and scope as supplied in the file":"Research snapshot: November 12, 2026 • Automatic refresh not connected";
visible=filterRows();if(page>=Math.ceil(visible.length/perPage))page=0;
var rows=visible.slice(page*perPage,(page+1)*perPage);$("s13f-filter-summary").textContent=visible.length.toLocaleString()+" matching security/manager positions";
$("s13f-tbody").innerHTML=rows.map(function(r,i){return '<tr data-row="'+(page*perPage+i)+'"><td><b>'+esc(sym(r))+'</b><span class="issuer muted">'+esc(r.issuer)+'</span></td><td>'+esc(r.manager)+'</td><td class="number">'+(r.shares===null?"—":compact(r.shares))+'</td><td class="number">'+changeHtml(r)+'</td><td class="number">'+usd(r.value)+'</td><td>'+(r.source?'<a target="_blank" rel="noopener" href="'+esc(r.source)+'">SEC ↗</a>':'<span class="muted">Snapshot</span>')+'</td></tr>'}).join("")||'<tr><td colspan="6">No matching records. Try a broader query, another manager, or a different minimum position size.</td></tr>';
$("s13f-page-text").textContent="Rows "+(visible.length?page*perPage+1:0)+"–"+Math.min(visible.length,(page+1)*perPage)+" of "+visible.length;
$("s13f-prev").disabled=page===0;$("s13f-next").disabled=(page+1)*perPage>=visible.length;
if(selected){var r=dataset.find(function(x){return stockKey(x)===selected});if(r)inspect(r)}
renderWatchlists();renderManagers();$("s13f-data-explain").innerHTML='<p><strong>'+esc(sourceName)+'</strong></p><p>Last data timestamp: '+esc(lastUpdated||"not provided")+'. Current loaded dataset has '+dataset.length.toLocaleString()+' rows, spanning '+managers.length+' labeled managers.</p><p>SEC Form 13F is a delayed quarter-end long-holdings disclosure and does not include short stock positions, intraday changes, or the complete economic exposure of every fund. The screen only covers the managers contained in the loaded dataset.</p>'}
function inspect(r){selected=stockKey(r);var holdings=groups[selected]||[],owners=new Set(holdings.filter(function(x){return (x.shares||0)>0}).map(function(x){return x.manager})),value=holdings.reduce(function(sum,x){return sum+(x.value||0)},0),shares=holdings.reduce(function(sum,x){return sum+(x.shares||0)},0),id=sym(r),inList=(dashboard.lists[dashboard.active]||[]).includes(id);
$("s13f-inspector").innerHTML='<h3>'+esc(id)+'</h3><p>'+esc(r.issuer)+'<br><small>CUSIP: '+esc(r.cusip||"not mapped")+' • Latest: '+esc(r.period||"not specified")+'</small></p><button type="button" id="s13f-inspect-add" class="'+(inList?"":"primary")+'">'+(inList?"Remove from":"Add to")+' '+esc(dashboard.active)+'</button><div class="s13f-kpi"><div><span>Tracked owners</span><b>'+owners.size+'</b></div><div><span>Reported total</span><b>'+usd(holdings.some(function(x){return x.value!==null})?value:null)+'</b></div></div><strong>Manager positions</strong>'+holdings.sort(function(a,b){return (b.value||0)-(a.value||0)}).slice(0,40).map(function(h){return '<div class="s13f-holder"><div><b>'+esc(h.manager)+'</b><div class="muted">'+(h.shares===null?"—":compact(h.shares))+' shares</div></div><div style="text-align:right">'+usd(h.value)+'<div>'+changeHtml(h)+'</div></div></div>'}).join("");
$("s13f-inspect-add").onclick=function(){toggleSymbol(id)}}
function toggleSymbol(s){var list=dashboard.lists[dashboard.active];var index=list.indexOf(s);if(index>=0)list.splice(index,1);else list.push(s);save();render();if(selected){var r=dataset.find(function(x){return stockKey(x)===selected});if(r)inspect(r)}}
function renderWatchlists(){var keys=Object.keys(dashboard.lists);$("s13f-list-select").innerHTML=keys.map(function(x){return '<option value="'+esc(x)+'"'+(x===dashboard.active?" selected":"")+'>'+esc(x)+"</option>"}).join("");var list=dashboard.lists[dashboard.active]||[];$("s13f-chipbox").innerHTML=list.map(function(s){return '<button type="button" data-remove="'+esc(s)+'">'+esc(s)+' ×</button>'}).join("")||'<small>No securities yet. Add a ticker above.</small>';
$("s13f-watch-rows").innerHTML=list.map(function(s){var rows=dataset.filter(function(r){return sym(r)===s||stockKey(r)===s}),owners=new Set(rows.filter(function(r){return (r.shares||0)>0}).map(function(r){return r.manager})),values=rows.filter(function(r){return r.value!==null}),total=values.reduce(function(a,r){return a+r.value},0),period=rows.find(function(r){return r.period});return '<tr><td><b>'+esc(s)+'</b><br><span class="muted">'+esc(rows[0]?rows[0].issuer:"No coverage in dataset")+'</span></td><td>'+owners.size+'</td><td>'+usd(values.length?total:null)+'</td><td>'+esc(period?period.period:"—")+'</td><td><button type="button" data-open="'+esc(s)+'">Inspect</button></td></tr>'}).join("")||'<tr><td colspan="5">No symbols saved.</td></tr>'}
function renderManagers(){var list=managerInfo.length?managerInfo:Array.from(new Set(dataset.map(function(r){return r.manager}))).map(function(x){return {name:x}});$("s13f-manager-grid").innerHTML=list.map(function(m){return '<div class="s13f-manager-entry"><b>'+esc(m.name)+'</b><span>'+esc(m.style||"13F filer")+'</span><span>Period: '+esc(m.period||"not listed")+'</span><span>Filed: '+esc(m.filed||"research snapshot")+'</span><span>Rows: '+esc(m.rows==null?"—":m.rows)+'</span>'+(m.filingUrl?'<a target="_blank" rel="noopener" href="'+esc(m.filingUrl)+'">Information table ↗</a>':"")+'</div>'}).join("")}
function tab(s){root.querySelectorAll(".s13f-tabs button").forEach(function(b){b.classList.toggle("current",b.dataset.tab===s)});root.querySelectorAll(".s13f-panel").forEach(function(p){p.hidden=p.id!=="s13f-panel-"+s});if(s==="watchlist")renderWatchlists()}
root.querySelectorAll(".s13f-tabs button").forEach(function(b){b.addEventListener("click",function(){tab(b.dataset.tab)})});
["s13f-search","s13f-manager","s13f-change","s13f-min"].forEach(function(id){$(id).addEventListener(id==="s13f-search"?"input":"change",function(){page=0;render()})});
root.querySelectorAll("th[data-order]").forEach(function(x){x.onclick=function(){var o=x.dataset.order;descending=(order===o)?!descending:(o!=="ticker"&&o!=="manager");order=o;render()}});
$("s13f-tbody").onclick=function(e){if(e.target.closest("a"))return;var tr=e.target.closest("tr[data-row]");if(tr){var r=visible[num(tr.dataset.row)];if(r)inspect(r)}};
$("s13f-prev").onclick=function(){if(page>0){page--;render()}};$("s13f-next").onclick=function(){if((page+1)*perPage<visible.length){page++;render()}};
$("s13f-export").onclick=function(){var headers=["ticker","issuer","cusip","manager","shares","previous shares","change percent","value USD","previous value USD","report date","SEC information table"];var csv=[headers.join(",")];visible.forEach(function(r){csv.push([r.ticker,r.issuer,r.cusip,r.manager,r.shares,r.prevShares,calcChange(r),r.value,r.prevValue,r.period,r.source].map(function(x){return '"'+String(x==null?"":x).replace(/"/g,'""')+'"'}).join(","))});var blob=new Blob([csv.join("\r\n")],{type:"text/csv;charset=utf-8"}),u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download="stefs-13f-filtered-"+new Date().toISOString().slice(0,10)+".csv";a.click();setTimeout(function(){URL.revokeObjectURL(u)},1000)};
$("s13f-list-select").onchange=function(){dashboard.active=this.value;save();render()};$("s13f-create-list").onclick=function(){var name=$("s13f-new-list").value.trim().slice(0,45);if(!name)return;if(!dashboard.lists[name])dashboard.lists[name]=[];dashboard.active=name;$("s13f-new-list").value="";save();render()};
$("s13f-delete-list").onclick=function(){if(Object.keys(dashboard.lists).length<2){alert("Keep at least one dashboard.");return}delete dashboard.lists[dashboard.active];dashboard.active=Object.keys(dashboard.lists)[0];save();render()};
$("s13f-add-watch").onclick=function(){var s=$("s13f-add-symbol").value.trim().toUpperCase().replace(/[^A-Z0-9.-]/g,"");if(!s)return;var list=dashboard.lists[dashboard.active];if(!list.includes(s))list.push(s);$("s13f-add-symbol").value="";save();render()};$("s13f-add-symbol").onkeydown=function(e){if(e.key==="Enter"){$("s13f-add-watch").click();e.preventDefault()}};
$("s13f-chipbox").onclick=function(e){var btn=e.target.closest("button[data-remove]");if(btn)toggleSymbol(btn.dataset.remove)};
$("s13f-watch-rows").onclick=function(e){var btn=e.target.closest("button[data-open]");if(btn){var r=dataset.find(function(x){return sym(x)===btn.dataset.open||stockKey(x)===btn.dataset.open});if(r){tab("screener");inspect(r)}else{tab("screener");$("s13f-search").value=btn.dataset.open;render()}}};
$("s13f-reload").onclick=function(){$("s13f-source").textContent="Checking…";load()};
$("s13f-sheet").onchange=function(){activateSheet(this.value)};
$("s13f-import").onchange=function(e){var f=e.target.files[0];if(!f)return;currentFile=f;$("s13f-import-status").textContent="Reading "+f.name+"…";var reader=new FileReader();reader.onload=function(){loadXlsx().then(function(){sheets=parseWorkbook(reader.result);var names=Object.keys(sheets);if(!names.length)throw Error("No holdings table found. Include a ticker or issuer and a shares or value column.");fillSheetSelect(names);var best=names.slice().sort(function(a,b){return scoreSheet(sheets[b],b)-scoreSheet(sheets[a],a)})[0];activateSheet(best);sourceName="User-imported workbook: "+f.name;lastUpdated=new Date().toISOString();render();$("s13f-import-status").textContent="Imported "+f.name+" locally; "+dataset.length+" rows displayed."}).catch(function(err){$("s13f-import-status").textContent=err.message})};reader.readAsArrayBuffer(f)};
load();
})();
