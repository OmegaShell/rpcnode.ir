"use strict";
const HASH=/^(?:0x)?[a-fA-F0-9]{64}$/;
const ADDR=/^T[1-9A-HJ-NP-Za-km-z]{33}$/;
const HEIGHT=/^[0-9]{1,12}$/;
const BASE="/psi/api/v1/psi/";
const SEP=/[\s,;]+/;
const splitIDs=v=>v.trim().split(SEP).filter(Boolean);
const normalizeHash=v=>{if(!HASH.test(v))throw Error("هش تراکنش نامعتبر است.");return v.replace(/^0x/,"").toLowerCase();};
function buildPath(kind,value,from,to,include,exclude){
  const v=value.trim();
  if(kind==="block"){if(!HEIGHT.test(v))throw Error("ارتفاع بلوک نامعتبر است.");return BASE+"block/"+v;}
  if(kind==="tx") return BASE+"tx/"+normalizeHash(v);
  if(kind!=="graph"||!ADDR.test(v))throw Error("آدرس بومی ترون با T وارد شود.");
  if(!HEIGHT.test(from)||!HEIGHT.test(to)||BigInt(from)>BigInt(to)||BigInt(to)-BigInt(from)+1n>5000n)throw Error("بازه باید بین ۱ تا ۵۰۰۰ بلوک باشد.");
  const inc=splitIDs(include),exc=splitIDs(exclude);
  if(inc.length+exc.length>100||[...inc,...exc].some(x=>!ADDR.test(x)))throw Error("فیلتر آدرس نامعتبر یا خارج از سقف ۱۰۰ مورد است.");
  let q=new URLSearchParams({from,to});inc.forEach(x=>q.append("include",x));exc.forEach(x=>q.append("exclude",x));
  return BASE+"graph/"+encodeURIComponent(v)+"?"+q.toString();
}
function amount(raw,decimals){
  if(typeof raw!=="string"||!/^\d+$/.test(raw)||!Number.isInteger(Number(decimals))||Number(decimals)<0||Number(decimals)>30)return "—";
  const d=Number(decimals);if(!d)return BigInt(raw).toString();
  let s=raw.padStart(d+1,"0");return s.slice(0,-d)+"."+s.slice(-d);
}
function parseFile(text){
  let v=text.replace(/^\uFEFF/,"").split(/[\s,;]+/).map(x=>x.trim().replace(/^"|"$/g,"")).filter(Boolean);
  if(v.length&&/^(tx_hash|txid|hash|transaction_hash)$/i.test(v[0]))v.shift();
  if(v.length<1||v.length>10)throw Error("بین یک تا ده هش وارد کنید.");
  return [...new Set(v.map(normalizeHash))];
}
function csvCell(value){let s=String(value??"");if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
const coverageText=c=>c&&Array.isArray(c.requested)&&Array.isArray(c.published_ranges)?("بازهٔ درخواستی: "+c.requested.join(" تا ")+" | پوشش منتشرشده: "+(c.published_ranges.map(a=>a.join("–")).join("، ")||"هیچ")+" | "+(c.complete_for_requested_range?"کامل برای همین بازه":"ناقص برای بازهٔ درخواست")):"پوشش مشخص نشده است.";
function flatten(results){
 const out=[];
 for(const r of results){
  if(r.error){out.push({type:"error",request:r.request,error:r.error,coverage:"unknown"});continue;}
  const d=r.data, cov=d.coverage||{};
  const common={request:r.request,asset:d.asset,source:d.source,covered:cov.complete_for_requested_range,published_ranges:JSON.stringify(cov.published_ranges||[]),truncated:d.truncated};
  if(Array.isArray(d.transfers))for(const x of d.transfers)out.push({type:"transfer",...common,position:x.position,tx_id:x.tx_id,event_path:x.event_path,from:x.from_id,to:x.to_id,amount_raw:x.amount_raw,decimals:x.decimals,amount:amount(x.amount_raw,x.decimals),block_hash:x.block_hash,block_time:x.block_time});
  if(Array.isArray(d.edges))for(const x of d.edges)out.push({type:"edge",...common,address:d.address,direction:x.direction,counterparty:x.counterparty_id,amount_raw:x.total_raw,decimals:6,amount:amount(x.total_raw,6),transfer_count:x.transfer_count});
 }
 return out;
}
function toCsv(rows){let cols=[...new Set(rows.flatMap(x=>Object.keys(x)))];return cols.length?cols.map(csvCell).join(",")+"\r\n"+rows.map(r=>cols.map(c=>csvCell(r[c])).join(",")).join("\r\n"):"";}
if(typeof module!=="undefined")module.exports={buildPath,amount,parseFile,csvCell,coverageText,flatten,toCsv};
if(typeof document!=="undefined"){
 const $=id=>document.getElementById(id),NS="http://www.w3.org/2000/svg";
 let results=[],pendingHashes=[],busy=false,ready=false;
 const setStatus=(text,state="")=>{$("status").textContent=text;$("status").dataset.state=state;};
 function buttons(){$("run").disabled=busy||!ready;$("batch").disabled=busy||!ready||!pendingHashes.length;$("json").disabled=busy||!results.length;$("csv").disabled=busy||!flatten(results).length;}
 async function get(path,timeout=14000){
   const c=new AbortController(),t=setTimeout(()=>c.abort(),timeout);
   try{
    const r=await fetch(path,{method:"GET",cache:"no-store",credentials:"same-origin",signal:c.signal,headers:{"Accept":"application/json"}});
    const d=await r.json().catch(()=>({error:"پاسخ JSON در دسترس نیست"}));
    if(!r.ok)throw Error("HTTP "+r.status+" · "+String(d.error||"خطا").slice(0,200)+(d.detail?" · "+String(d.detail).slice(0,300):""));
    return d;
   }finally{clearTimeout(t);}
 }
 async function loadCoverage(){
  try{const d=await get('/psi/api/v1/psi/coverage',12000);if(!Array.isArray(d.published_ranges)||!d.span||!Number.isFinite(d.coverage_percent)||d.span_positions<=0)throw Error('پاسخ پوشش نامعتبر است');const nf=new Intl.NumberFormat('fa-IR');$('coveragePct').textContent=nf.format(d.coverage_percent)+'٪';$('coverageBlocks').textContent=nf.format(d.published_positions);$('coverageGaps').textContent=nf.format(d.gap_positions);$('coverageStart').textContent=String(d.span[0]);$('coverageEnd').textContent=String(d.span[1]);$('coverageUpdated').textContent='زمان خواندن رجیستر: '+new Date(d.as_of).toLocaleString('fa-IR',{timeZone:'Asia/Tehran'})+' تهران | '+nf.format(d.published_ranges.length)+' بازه';$('coverageIntervals').textContent=d.published_ranges.map(r=>r.join(' – ')).join('  |  ');const svg=$('coverageBand');svg.replaceChildren();for(const [a,b] of d.published_ranges){const rect=el('rect',{x:800*(a-d.span[0])/d.span_positions,y:0,width:800*(b-a+1)/d.span_positions,height:26,fill:'#F2B705'});rect.append(el('title',{},`${a} – ${b}`));svg.append(rect);}$('coverageKpis').hidden=false;$('coverageChart').hidden=false;}catch(e){$('coverageUpdated').textContent='پوشش در دسترس نیست؛ صفر فرض نمی‌شود. '+e.message;}
 }
 async function health(){
  try{let h=await get("/psi/api/healthz",7000);ready=h.status==="ready"&&h.service==="omega-psi-readonly";$("health").textContent=ready?"API خواندنی در دسترس · TRON USDT":"API آماده نیست";}
  catch(e){ready=false;$("health").textContent="API هنوز در دسترس نیست · "+e.message;}
  buttons();
 }
 function table(title,rows,cols){
  let h=document.createElement("h3");h.textContent=title;$("tables").append(h);
  if(!rows.length){let p=document.createElement("p");p.textContent="هیچ ردیفی در پاسخ این درخواست نیست. پوشش و محدودیت را بررسی کنید.";$("tables").append(p);return;}
  const t=document.createElement("table"),thead=document.createElement("thead"),head=document.createElement("tr");
  for(const [label] of cols){let e=document.createElement("th");e.textContent=label;head.append(e);}thead.append(head);t.append(thead);
  const tb=document.createElement("tbody");
  for(const row of rows){let tr=document.createElement("tr");for(const [label,key,fn] of cols){let td=document.createElement("td");td.textContent=String(fn?fn(row):row[key]??"—");if(["tx_id","from_id","to_id","counterparty_id","event_path"].includes(key))td.className="hash";tr.append(td);}tb.append(tr);}
  t.append(tb);$("tables").append(t);
 }
 function el(tag,attrs={},text){let e=document.createElementNS(NS,tag);for(let [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(text!==undefined)e.textContent=text;return e;}
 function showGraph(d){
  const svg=$("graph");svg.replaceChildren();$("graphWrap").hidden=false;$("nodeDetails").textContent="";
  const defs=el("defs"),marker=el("marker",{id:"tip",markerWidth:10,markerHeight:8,refX:8,refY:4,orient:"auto",markerUnits:"strokeWidth"});marker.append(el("path",{d:"M0,0 L8,4 L0,8z",fill:"#F2B705"}));defs.append(marker);svg.append(defs);
  const center={x:400,y:260},edges=d.edges.slice(0,20);
  if(!edges.length){svg.append(el("text",{x:400,y:260,"text-anchor":"middle",fill:"#d8d5c5"},"هیچ ارتباطی در پاسخ این استعلام نیست"));return;}
  edges.forEach((r,i)=>{
   const theta=2*Math.PI*i/edges.length-Math.PI/2,x=center.x+300*Math.cos(theta),y=center.y+195*Math.sin(theta),dir=String(r.direction).toLowerCase();
   const inbound=["in","incoming","inbound","credit","received"].includes(dir),outbound=["out","outgoing","outbound","debit","sent"].includes(dir);
   const start=inbound?{x,y}:center,end=inbound?center:{x,y},dx=end.x-start.x,dy=end.y-start.y,dist=Math.hypot(dx,dy),off=26;
   const line=el("line",{x1:start.x+off*dx/dist,y1:start.y+off*dy/dist,x2:end.x-off*dx/dist,y2:end.y-off*dy/dist,stroke:"#F2B705","stroke-width":1.8,opacity:.75});
   if(inbound||outbound)line.setAttribute("marker-end","url(#tip)");
   svg.append(line);
   const g=el("g",{tabindex:0,role:"button","aria-label":String(r.counterparty_id),style:"cursor:pointer"});
   g.append(el("circle",{cx:x,cy:y,r:18,fill:"#202019",stroke:"#F2B705","stroke-width":2}));
   g.append(el("text",{x,y:y+31,"font-size":10,fill:"#fffdf0","text-anchor":"middle"},String(r.counterparty_id).slice(0,7)+"…"));
   const reveal=()=>{$("nodeDetails").textContent=String(r.counterparty_id)+" | "+String(r.direction)+" | "+amount(r.total_raw,6)+" USDT | "+String(r.transfer_count)+" transfer(s)";};
   g.addEventListener("click",reveal);g.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();reveal();}});
   svg.append(g);
  });
  svg.append(el("circle",{cx:400,cy:260,r:27,fill:"#F2B705"}),el("text",{x:400,y:265,"text-anchor":"middle",fill:"#181608","font-weight":"bold"},"T"),el("text",{x:400,y:302,"text-anchor":"middle",fill:"#fffdf0","font-size":11},String(d.address).slice(0,10)+"…"));
 }
 function render(){
  $("tables").replaceChildren();$("graphWrap").hidden=true;$("kpis").hidden=true;$("coverage").textContent="";$("raw").textContent=JSON.stringify(results,null,2);
  if(results.length===1&&!results[0].error){const d=results[0].data,rs=d.transfers||d.edges||[];const vals=rs.map(x=>BigInt(x.amount_raw??x.total_raw));const exact=rs.every(x=>x.decimals===undefined||Number(x.decimals)===6);$("kpiCount").textContent=String(rs.length);$("kpiTotal").textContent=exact?amount(vals.reduce((a,b)=>a+b,0n).toString(),6):"—";$("kpiCoverage").textContent=d.coverage?.complete_for_requested_range&&!d.truncated?"کامل در بازه":"محدود";$("kpis").hidden=false;}
  for(const r of results){
   if(r.error){const p=document.createElement("p");p.textContent=r.request+" · "+r.error;p.className="status";p.dataset.state="error";$("tables").append(p);continue;}
   const d=r.data;const p=document.createElement("p");p.className="muted small";p.textContent=coverageText(d.coverage)+(d.truncated?" | نتیجه محدود شده":"");$("tables").append(p);
   if(Array.isArray(d.transfers))table("انتقال‌ها · "+String(d.asset||""),d.transfers,[["بلوک","position"],["تراکنش","tx_id"],["مبدأ","from_id"],["مقصد","to_id"],["مقدار USDT","amount_raw",x=>amount(x.amount_raw,x.decimals)],["مسیر رویداد","event_path"],["زمان","block_time"]]);
   if(Array.isArray(d.edges)){showGraph(d);table("طرف‌های مقابل · "+String(d.address),d.edges,[["جهت","direction"],["آدرس","counterparty_id"],["حجم USDT","total_raw",x=>amount(x.total_raw,6)],["تعداد","transfer_count"]]);}
  }
  if(results.length===1&&!results[0].error)$("coverage").textContent=coverageText(results[0].data.coverage);
  const ok=results.filter(x=>!x.error).length;setStatus(ok+" پاسخ موفق از "+results.length+" استعلام. "+(ok===results.length?"":"خطاها و پوشش ناتمام را در جدول ببینید."),ok===results.length?"ok":"error");buttons();
 }
 async function requestOne(path){try{return {request:path,data:await get(path)};}catch(e){return {request:path,error:e.message};}}
 async function execute(paths){if(busy||!ready)return;busy=true;results=[];$("kpis").hidden=true;$("tables").replaceChildren();$("graphWrap").hidden=true;$("coverage").textContent="";$("raw").textContent="در حال دریافت";buttons();
  try{for(const p of paths){setStatus("در حال استعلام "+(results.length+1)+" از "+paths.length);results.push(await requestOne(p));}}
  finally{busy=false;render();}
 }
 function kindChange(){let k=$("kind").value;let label=$("valueLabel");label.firstChild.nodeValue=k==="block"?"ارتفاع بلوک":k==="tx"?"هش تراکنش":"آدرس TRON";$("value").placeholder=k==="block"?"89154947":k==="tx"?"64 hexadecimal characters":"T…";$("value").value="";$("range").hidden=k!=="graph";}
 $("kind").addEventListener("change",kindChange);
 $("sample").addEventListener("click",()=>{let k=$("kind").value;$("value").value=k==="block"?"89154947":k==="tx"?"3c2bd61d1468ccfb3352034663d4d6e5bdd6daaca83309dee27a383906590c6f":"TAnyF9ZPbGC7BXRcoqVpoTQCfHZGfNh8Hm";if(k==="graph"){$("from").value="89154926";$("to").value="89154975";}});
 $("query").addEventListener("submit",e=>{e.preventDefault();try{execute([buildPath($("kind").value,$("value").value,$("from").value,$("to").value,$("include").value,$("exclude").value)]);}catch(err){setStatus(err.message,"error");}});
 $("file").addEventListener("change",async()=>{pendingHashes=[];let f=$("file").files[0];try{if(!f||f.size>100000)throw Error("فایل معتبر با حداکثر ۱۰۰ KB انتخاب کنید.");pendingHashes=parseFile(await f.text());$("fileStatus").textContent=pendingHashes.length+" هش معتبر؛ آمادهٔ استعلام.";}catch(e){$("fileStatus").textContent=e.message;}buttons();});
 $("batch").addEventListener("click",()=>execute(pendingHashes.map(h=>BASE+"tx/"+h)));
 function download(data,type,ext){const blob=new Blob([data],{type}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="OmegaPsi-"+new Date().toISOString().slice(0,10)+"."+ext;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 $("json").addEventListener("click",()=>download(JSON.stringify({generated_at:new Date().toISOString(),risk:"not_validated",results},null,2),"application/json","json"));
 $("csv").addEventListener("click",()=>download("\uFEFF"+toCsv(flatten(results)),"text/csv;charset=utf-8","csv"));
 health();loadCoverage();
}
