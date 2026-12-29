'use strict';
window.renderOmegaUsage=(root,summary,metering,lang='fa')=>{
 const tr=(fa,en)=>lang==='fa'?fa:en;
 const fmt=n=>new Intl.NumberFormat(lang==='fa'?'fa-IR':'en-US').format(n);
 const date=t=>new Date(t*1000).toLocaleString(lang==='fa'?'fa-IR':'en-US');
 const el=(tag,cl,txt)=>{const x=document.createElement(tag);if(cl)x.className=cl;if(txt!==undefined)x.textContent=txt;return x};
 const resultText=r=>Object.entries(r||{}).map(([k,v])=>(k==='returned'?tr('پاسخ‌دهی','Returned'):k==='error'?tr('خطا','Error'):k)+': '+fmt(v)).join(' · ');
 const groups={pi:['Ω.Π',tr('دسترسی به شبکه','Network access'),'omega-pi.svg','#0047B3'],psi:['Ω.Ψ',tr('تحلیل بلاکچین','Analytics'),'omega-psi.svg','#F2B705'],xi:['Ω.Ξ',tr('اکسپلورر و داده‌ها','Explorer & data'),'omega-xi.svg','#006D77'],other:['Ω',tr('سایر ابزارها','Other tools'),'omega.svg','#D90C05']};
 root.replaceChildren();
 summary.textContent=metering.available?tr('کل فراخوانی‌های ثبت‌شده: ','Total recorded calls: ')+fmt(metering.requests):tr('دفتر مصرف در دسترس نیست','Metering unavailable');
 if(!metering.available)return;
 if(!metering.requests){root.append(el('p','fine',tr('هنوز مصرفی ثبت نشده است.','No usage recorded yet.')));return}
 for(const g of [...(metering.groups||[])].sort((a,b)=>b.count-a.count)){
  const [symbol,label,icon,color]=groups[g.product]||groups.other;
  const detail=el('details','usage-group'),head=el('summary','usage-head');detail.style.setProperty('--service-color',color);
  const img=el('img','usage-icon');img.src='../assets/'+icon;img.alt='';
  const caption=el('span','usage-caption');caption.append(el('strong','',symbol+' · '+label),el('small','',resultText(g.results)));
  head.append(img,caption,el('b','usage-count',fmt(g.count)));detail.append(head);
  const inner=el('div','usage-tools');
  inner.append(el('p','fine',tr('بازهٔ ثبت: ','Recorded period: ')+date(g.first)+' — '+date(g.last)));
  for(const t of g.tools){const r=el('div','usage-tool');const label=el('div','usage-tool-name');label.append(el('span','usage-code',t.tool),el('small','',resultText(t.results)));r.append(label,el('b','',fmt(t.count)));inner.append(r)}
  detail.append(inner);root.append(detail)
 }
 const recent=el('details','usage-group');recent.append(el('summary','usage-head',tr('جزئیات آخرین ','Latest ')+fmt(metering.events.length)+tr(' فراخوانی',' calls')));
 for(const e of metering.events){const r=el('div','usage-tool'),name=el('div','usage-tool-name');name.append(el('span','usage-code',e.tool),el('small','',date(Number(e.time))));r.append(name,el('small','',e.result==='returned'?tr('پاسخ','Returned'):e.result==='error'?tr('خطا','Error'):e.result));recent.append(r)}root.append(recent);
};
