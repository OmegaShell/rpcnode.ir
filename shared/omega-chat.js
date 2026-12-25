/* OmegaShell shared chat. Same-tab, same-origin session only. */
(() => {
  'use strict';
  if (document.querySelector('omega-agent-chat')) return;
  // The public gateway uses its public adapter; authenticated lab routes retain customer chat.
  const publicGateway = location.hostname === "rpcnode.ir" || location.hostname === "www.rpcnode.ir";
  if(!publicGateway && location.hostname !== "omegashell.github.io" && location.protocol.startsWith("http")) return customerChat();
  const locale = document.documentElement.hasAttribute('data-omega-i18n') ? window.OmegaLocale : null;
  const chatDictionary = {"fa":{"open":"باز کردن دستیار امگا","dialog":"گفتگو با امگا","agent":"دستیار امگا","reset":"گفتگوی جدید","close":"بستن گفتگو","write":"پیام به امگا","placeholder":"از امگا بپرسید…","send":"ارسال","caption":"دستیار عمومی هوش مصنوعی. اطلاعات شخصی یا مالی را وارد نکنید. تاریخچه در همین تب می‌ماند؛ عبارت جست‌وجوی وب به سرویس جست‌وجو ارسال می‌شود.","interrupted":"پیام قبلی هنگام جابه‌جایی قطع شد. برای جلوگیری از ارسال تکراری، خودکار دوباره ارسال نمی‌شود.","working":"امگا در حال پاسخ‌گویی است…","busy":"سرویس مشغول است (HTTP {code}). پیام محفوظ است؛ پس از آزاد شدن سرویس دوباره ارسال کن.","invalid":"پاسخ معتبر دریافت نشد (HTTP {code}).","timeout":"زمان انتظار پایان یافت؛ ممکن است پردازش سرور هنوز ادامه داشته باشد. پیام دوباره ارسال نشده است.","network":"ارتباط مرورگر با API ناموفق بود (شبکه یا CORS). پیام محفوظ است.","failure":"ارتباط ناموفق بود."},"en":{"open":"Open Omega Agent","dialog":"Chat with Omega","agent":"Omega Agent","reset":"New chat","close":"Close chat","write":"Write to Omega","placeholder":"Ask Omega...","send":"Send","caption":"Public AI assistant. Do not share personal or financial information. History stays in this tab; web search queries are sent to the search provider.","interrupted":"The previous request was interrupted during navigation. It will not be resent automatically.","working":"Omega is responding…","busy":"The service is busy (HTTP {code}). Your message is saved; retry when the service is available.","invalid":"No valid response received (HTTP {code}).","timeout":"The request timed out; the server may still be processing it. The message was not resent.","network":"The API connection failed (network or CORS). Your message is saved.","failure":"The connection failed."},"ar":{"open":"فتح مساعد أوميغا","dialog":"المحادثة مع أوميغا","agent":"مساعد أوميغا","reset":"محادثة جديدة","close":"إغلاق المحادثة","write":"اكتب إلى أوميغا","placeholder":"اسأل أوميغا…","send":"إرسال","caption":"مساعد ذكاء اصطناعي عام. لا تشارك معلومات شخصية أو مالية. يبقى السجل في هذه التبويبة؛ ترسل عبارة البحث إلى مزود البحث.","interrupted":"انقطع الطلب السابق أثناء التنقل. لن يُعاد إرساله تلقائيًا.","working":"أوميغا يجيب الآن…","busy":"الخدمة مشغولة (HTTP {code}). رسالتك محفوظة؛ أعد المحاولة عند توفر الخدمة.","invalid":"لم يتم تلقي رد صالح (HTTP {code}).","timeout":"انتهت مهلة الانتظار؛ قد يستمر الخادم في معالجة الطلب. لم تُعد إرسال الرسالة.","network":"فشل الاتصال بواجهة API (الشبكة أو CORS). رسالتك محفوظة.","failure":"فشل الاتصال."}};
  if(locale) locale.register('chat',chatDictionary);
  const legacyEnglish = new Set(['open','dialog','agent','reset','close','write','placeholder','send','caption']);
  const tr = (key, vars={}) => locale ? locale.t('chat',key,vars) : chatDictionary[legacyEnglish.has(key)?'en':'fa'][key].replace(/\{(\w+)\}/g,(_,name)=>String(vars[name]??''));
  let statusKey='', statusVars={};
  const KEY = 'omega.chat.session.v1';
  const API = publicGateway ? 'https://api.rpcnode.ir/omega/chat' : 'https://rpcnode.omegadn.ir/omega/chat';
  function shortcut(e){
    if(e.key!=='Enter'||e.isComposing)return
    let ctrl=false
    try{ctrl=localStorage.getItem('omega.settings.v1.enter')==='ctrl'}catch{}
    if(ctrl&&!e.ctrlKey&&!e.metaKey){if(e.target.tagName==='INPUT')e.preventDefault();return}
    if(!e.shiftKey){e.preventDefault();e.target.form.requestSubmit()}
  }
  const modulePage = /^\/(phi|pi|tau|psi)(\/|$)/.test(location.pathname);
  const fresh = () => ({open:modulePage, history:[], draft:'', pending:null});
  function cleanSources(value) {
    return Array.isArray(value)?value.slice(0,4).flatMap(x=>{
      if(!x||typeof x.url!=='string'||x.url.length>1800||typeof x.title!=='string')return [];
      try {const u=new URL(x.url);return u.protocol==='https:'&&!u.username&&!u.password&&(!u.port||u.port==='443')?[{title:x.title.slice(0,220),url:x.url}]:[];}catch(_){return [];}
    }):[];
  }
  let state = fresh();
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (saved && typeof saved === 'object') {
      state.open = typeof saved.open === 'boolean' ? saved.open : modulePage;
      state.history = Array.isArray(saved.history) ? saved.history.filter(x => x && ['user','assistant'].includes(x.role) && typeof x.content === 'string').slice(-12).map(x=>({role:x.role,content:x.content.slice(0,6000),sources:x.role==='assistant'?cleanSources(x.sources):[]})) : [];
      state.draft = typeof saved.draft === 'string' ? saved.draft.slice(0,1200) : '';
      state.pending = typeof saved.pending === 'string' ? saved.pending.slice(0,1200) : null;
    }
  } catch (_) {}
  let interrupted = Boolean(state.pending);
  if (state.pending) {state.draft ||= state.pending; state.pending = null;}
  let busy = false;
  function save() {try {sessionStorage.setItem(KEY,JSON.stringify(state));} catch (_) {}}
  const host = document.createElement('omega-agent-chat');
  host.style.cssText='position:fixed;right:0;bottom:0;z-index:2147483000;direction:ltr;isolation:isolate;';
  document.body.appendChild(host);
  const shadow = host.attachShadow({mode:'open'});
  shadow.innerHTML = '<style>'+
    ':host{font:14px Outfit,Vazirmatn,Arial,sans-serif;color:#142038}*{box-sizing:border-box}[hidden]{display:none!important}button,input{font:inherit}button{cursor:pointer}'+
    '.launch{position:fixed;bottom:20px;right:20px;width:52px;height:52px;border:0;border-radius:50%;background:#d71920;color:white;font-size:25px;box-shadow:0 5px 20px #0003}'+
    '.panel{position:fixed;right:24px;bottom:24px;width:min(440px,calc(100vw - 32px));height:min(590px,calc(100dvh - 48px));background:#fff;border:1px solid #e1e4e9;border-radius:19px;box-shadow:0 18px 62px #1e2a4138;display:flex;flex-direction:column;overflow:hidden;color:#142038}'+
    '.top{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid #eceef2}.symbol{font-size:25px;color:#d71920}.top strong{font-size:16px}.top small{display:block;color:#727b88;font-size:11px}.close,.reset{border:0;background:#f2f3f6;border-radius:9px;color:#334;padding:6px 9px}.close{font-size:20px}.reset{margin-inline-start:auto;font-size:12px}'+
    '.log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:11px;overscroll-behavior:contain}.bubble{padding:11px 13px;border-radius:13px;line-height:1.75;white-space:pre-wrap;overflow-wrap:anywhere;max-width:93%;font-family:Vazirmatn,Outfit,Arial,sans-serif;font-size:13px}.user{background:#eaf0f9;align-self:flex-end}.assistant{background:#f4f5f7;align-self:flex-start}.assistant a{color:#275ba6;text-decoration:underline}.status{color:#475569;font-size:12px;margin:0;padding:0 15px;white-space:pre-wrap;overflow-wrap:anywhere}'+
    '.foot{display:flex;gap:6px;padding:12px;border-top:1px solid #eceef2}.foot input{flex:1;min-width:0;height:42px;padding:0 12px;border:1px solid #d7dce4;border-radius:11px;font:13px Vazirmatn,Outfit,Arial,sans-serif}.foot button{height:42px;padding:0 14px;background:#d71920;color:white;border:0;border-radius:11px}.foot button:disabled,.reset:disabled{opacity:.55;cursor:wait}.caption{padding:0 15px 9px;font-size:10px;color:#667085;text-align:center}'+
    '@media(max-width:720px){.panel{right:10px;bottom:10px;width:calc(100vw - 20px);height:min(610px,calc(100dvh - 20px))}.launch{right:12px;bottom:12px}}'+
    '</style><button class="launch" type="button" aria-label="Open Omega Agent">Ω</button><section class="panel" role="dialog" aria-modal="false" aria-label="Chat with Omega" hidden><div class="top"><span class="symbol">Ω</span><div><strong>Omega Agent</strong><small>Hermes · Qwen3.5:4b</small></div><button class="reset" type="button">New chat</button><button class="close" type="button" aria-label="Close chat">×</button></div><div class="log" aria-live="polite"></div><p class="status" role="status" dir="auto"></p><form class="foot"><input aria-label="Write to Omega" maxlength="1200" placeholder="Ask Omega..." autocomplete="off" dir="auto"><button type="submit">Send</button></form><div class="caption">Public AI assistant. Do not share personal or financial information. History stays in this tab; web search queries are sent to the search provider.</div></section>';
  const panel=shadow.querySelector('.panel'), log=shadow.querySelector('.log'), field=shadow.querySelector('input'), send=shadow.querySelector('.foot button'), status=shadow.querySelector('.status'), launch=shadow.querySelector('.launch'), reset=shadow.querySelector('.reset');
  function setStatus(key='',vars={}){statusKey=key;statusVars=vars;status.textContent=key?tr(key,vars):'';}
  function localize(){
    if(locale){panel.dir=locale.get()==='en'?'ltr':'rtl';panel.lang=locale.get();}
    launch.setAttribute('aria-label',tr('open'));panel.setAttribute('aria-label',tr('dialog'));
    shadow.querySelector('.top strong').textContent=tr('agent');reset.textContent=tr('reset');
    shadow.querySelector('.close').setAttribute('aria-label',tr('close'));
    field.setAttribute('aria-label',tr('write'));field.placeholder=tr('placeholder');
    send.textContent=busy?'…':tr('send');shadow.querySelector('.caption').textContent=tr('caption');
    setStatus(statusKey,statusVars);
  }
  window.addEventListener('omega:locale',localize);
  localize();
  function bubble(message,role,sources=[]) {
    const el=document.createElement('div');el.className='bubble '+role;el.dir='auto';
    const valid=role==='assistant'?cleanSources(sources):[];
    if(!valid.length)el.textContent=message;
    else {
      const byUrl=new Map(valid.map(x=>[x.url,x.title]));
      message.split('\n').forEach((line,i)=>{
        if(i)el.append(document.createTextNode('\n'));
        if(byUrl.has(line.trim())){
          const link=document.createElement('a');link.href=line.trim();link.textContent=byUrl.get(line.trim())||line.trim();link.target='_blank';link.rel='noopener noreferrer';el.append(link);
        }else el.append(document.createTextNode(line));
      });
    }
    log.appendChild(el);log.scrollTop=log.scrollHeight;return el;
  }
  function render() {panel.hidden=!state.open;launch.hidden=state.open || !modulePage;log.scrollTop=log.scrollHeight;}
  function open(focus=true) {state.open=true;render();save();if(focus)field.focus();}
  function close() {state.open=false;render();save();}
  function clear() {if(busy)return;state=fresh();state.open=true;log.replaceChildren();field.value='';setStatus();open();save();}
  for (const turn of state.history) bubble(turn.content,turn.role,turn.sources);
  field.value=state.draft;
  if(interrupted)setStatus('interrupted');
  if(document.documentElement.hasAttribute("data-full-chat"))state.open=true;
  render();save();
  field.addEventListener('input',()=>{state.draft=field.value;save();});
  launch.onclick=()=>open();shadow.querySelector('.close').onclick=close;reset.onclick=clear;
  function updateBusy(value) {busy=value;send.disabled=reset.disabled=value;send.textContent=value?'…':tr('send');}
  async function submit(message) {
    const clean=String(message||'').trim().slice(0,1200);
    if(busy||!clean)return;
    open(false);state.pending=clean;state.draft='';field.value='';save();updateBusy(true);setStatus('working');
    const user=bubble(clean,'user');
    const ctl=new AbortController();const timer=setTimeout(()=>ctl.abort(),120000);
    try {
      const response=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:clean,history:state.history.slice(-10).map(x=>({role:x.role,content:x.content.slice(0,800)}))}),cache:'no-store',signal:ctl.signal});
      const data=await response.json().catch(()=>null);
      if(response.status===429||response.status===503)throw Object.assign(Error('busy'),{localeKey:'busy',code:response.status});
      if(!response.ok||typeof data?.reply!=='string'||!data.reply.trim())throw Object.assign(Error('invalid'),{localeKey:'invalid',code:response.status});
      const sources=cleanSources(data.data?.sources);
      bubble(data.reply,'assistant',sources);
      state.history.push({role:'user',content:clean},{role:'assistant',content:data.reply.slice(0,6000),sources});state.history=state.history.slice(-12);
      setStatus();
    } catch(e) {
      user.remove();
      if(!field.value)field.value=clean;
      state.draft=field.value;
      setStatus(e.name==='AbortError'?'timeout':e instanceof TypeError?'network':e.localeKey||'failure',{code:e.code});
    } finally {
      clearTimeout(timer);state.pending=null;save();updateBusy(false);if(state.open)field.focus();
    }
  }
  field.onkeydown=shortcut;
  shadow.querySelector('form').addEventListener('submit',e=>{e.preventDefault();submit(field.value);});
  window.addEventListener('beforeunload',e=>{if(busy){e.preventDefault();e.returnValue='';}});
  window.OmegaChat=Object.freeze({open,close,clear,submit});
  document.querySelector('button.core')?.addEventListener('click',()=>open());
  const mainPrompt=document.querySelector('.prompt');
  if(mainPrompt) mainPrompt.addEventListener('submit',e=>{e.preventDefault();const el=mainPrompt.querySelector('input');if(el?.value.trim()&&!busy){const message=el.value;el.value='';submit(message);}});

  function customerChat(){
    const base=location.pathname.startsWith('/lab/phase03/')?'/lab/phase03/':'/';
    const full=document.documentElement.hasAttribute('data-full-chat');
    const host=document.createElement('omega-agent-chat');
    document.body.append(host);
    const ui=host.attachShadow({mode:'open'});
    ui.innerHTML=`
    <link rel="stylesheet" href="${base}shared/customer.css">
    <button id="launch" hidden>Ω</button>
    <section hidden>
      <header>
        <img src="${base}assets/omega-ai.svg" width="30" alt=""><strong>Omega AI</strong>
        <button id="new" data-t="New chat|جدید"></button>
        <button id="theme" aria-label="Theme">◐</button>
        <button id="language"></button>
        <a href="${full?base:base+'ai.html'}" data-t="${full?'Dashboard|پیشخوان':'Expand|تمام صفحه'}"></a>
        <button id="close" aria-label="Close">×</button>
      </header>
      <aside>
        <input id="search" type="search">
        <label><input id="archive" type="checkbox"><span data-t="Archived|بایگانی"></span></label>
        <nav></nav>
      </aside>
      <main>
        <div id="actions">
          <button id="rename" data-t="Rename|تغییر عنوان"></button>
          <button id="category" data-t="Category|گروه"></button>
          <button id="move"></button>
          <button id="remove" data-t="Delete|حذف"></button>
        </div>
        <div id="log" role="log"></div>
        <output></output>
        <form>
          <textarea rows="2" maxlength="4000" dir="auto" required></textarea>
          <div><select aria-label="Model"></select>
          <button id="retry" type="button" data-t="Resend|ارسال دوباره"></button>
          <button id="send" data-t="Send|ارسال"></button>
          <button id="stop" type="button" hidden data-t="Stop|توقف"></button></div>
        </form>
        <footer></footer>
      </main>
    </section>`;
    const $=q=>ui.querySelector(q);
    const panel=$('section'), field=$('textarea'), log=$('#log'), model=$('select');
    panel.className=full?'full':'mini';
    $('#close').hidden=!full?false:true;
    const lang=()=>document.documentElement.lang==='en';
    const tr=s=>s.split('|')[lang()?0:1];
    let me, chats=[], current, controller, busy=false, last='', ready=false;
    function labels(){
      panel.dir=lang()?'ltr':'rtl';
      ui.querySelectorAll('[data-t]').forEach(el=>el.textContent=tr(el.dataset.t));
      $('#language').textContent=tr('فا|EN');
      field.placeholder=tr('Message Omega…|از امگا بپرسید…');
      $('#search').placeholder=tr('Search title or category|جستجوی عنوان یا گروه');
      $('#move').textContent=tr(current?.archived?'Restore|بازگردانی':'Archive|بایگانی');
      if(me)$('footer').textContent=me.user+' · '+tr('Usage|مصرف')+' '+JSON.stringify(me.usage)+' · '+tr('Credit|اعتبار')+' '+JSON.stringify(me.balance);
    }
    window.addEventListener('omega:locale',labels);
    $('#theme').onclick=()=>window.OmegaTheme?.set(OmegaTheme.get()==='dark'?'light':'dark');
    $('#language').onclick=()=>window.OmegaLocale?.set(lang()?'fa':'en');
    function controls(){
      ui.querySelectorAll('button,input,select').forEach(el=>el.disabled=busy);
      $('#stop').hidden=!controller;
      $('#stop').disabled=false;
      $('#send').hidden=!!controller;
      $('#retry').hidden=!last;
      $('#actions').hidden=!current;
      labels();
    }
    let idle=Promise.resolve();
    async function run(fn){
      let done;
      if(busy)return;
      idle=new Promise(resolve=>{done=resolve});
      busy=true; controls(); $('output').textContent='';
      try {await fn();}
      catch(err){
        $('output').textContent=err.name==='AbortError'?tr('Stopped locally|نمایش متوقف شد'):tr('Request failed. Refresh to recover.|خطای درخواست. صفحه را تازه کنید.')+' '+(err.status||'');
      }finally{busy=false;controller=null;controls();done();}
    }
    async function api(path,method='GET',body,stream=false){
      const res=await fetch(base+'api/'+path,{method,cache:'no-store',headers:{'X-Omega-Lab':'1','Content-Type':'application/json'},body:JSON.stringify(body),signal:controller?.signal});
      if(!res.ok)throw Object.assign(Error(),{status:res.status});
      if(stream)return res.body.pipeThrough(new TextDecoderStream()).getReader();
      if(method==='DELETE'||res.status===204)return;
      return res.json();
    }
    const key=()=> 'omega.active.'+me.user;
    const path=()=> 'chats/'+encodeURIComponent(current.id);
    function draw(){
      $('nav').replaceChildren();
      for(const c of chats){
        const title=[c.category,c.title||'…'].filter(Boolean).join(' / ');
        if(Boolean(c.archived)!==$('#archive').checked||!title.toLowerCase().includes($('#search').value.toLowerCase()))continue;
        const b=document.createElement('button');
        b.textContent=title;b.dir='auto';b.classList.toggle('active',c.id===current?.id);
        b.onclick=()=>run(()=>choose(c));$('nav').append(b);
      }
    }
    function message(role,text){
      const el=document.createElement('article');
      el.classList.toggle('user',role==='user');el.dir='auto';
      if(role==='user'){
        last=text;
        const edit=document.createElement('button');edit.textContent='✎';edit.ariaLabel=tr('Edit as new message|ویرایش و ارسال مجدد');
        edit.onclick=()=>{field.value=text;field.focus()};el.append(edit);
      }
      const content=document.createElement('span');
      el.append(content);log.append(el);
      return value=>{
        content.replaceChildren();
        value.split('```').forEach((part,i)=>{
          const node=document.createElement(i%2?'pre':'span');
          node.textContent=part;content.append(node);
        });
        log.scrollTop=log.scrollHeight;
      };
    }
    async function choose(c){
      const turns=c?await api('chats/'+encodeURIComponent(c.id)):[];
      current=c;sessionStorage.setItem(key(),c?.id||'');
      field.value='';last='';log.replaceChildren();
      for(const t of turns)message(t.role,t.text)(t.text);
      draw();
    }
    async function refresh(){
      me=await api('me');chats=await api('chats');
      const previous=sessionStorage.getItem(key()+'.model');
      model.replaceChildren(...me.models.map(m=>new Option(m,m)));
      if(me.models.includes(previous))model.value=previous;
      current=chats.find(c=>c.id===current?.id);draw();
    }
    model.onchange=()=>sessionStorage.setItem(key()+'.model',model.value);
    async function init(){
      await refresh();
      await choose(chats.find(c=>String(c.id)===sessionStorage.getItem(key())));
      ready=true;
    }
    function open(){
      panel.hidden=false;$('#launch').hidden=true;
      if(!ready)return run(init);
    }
    function close(){panel.hidden=true;$('#launch').hidden=false;}
    async function submit(text){
      if(!text.trim()||busy)return;
      panel.hidden=false;$('#launch').hidden=true;
      field.value=text;
      await run(async()=>{
        if(!ready){await init();field.value=text;}
        if(!current){
          current=await api('chats','POST',{});
          sessionStorage.setItem(key(),current.id);
        }
        controller=new AbortController();controls();
        const reader=await api(path(),'POST',{text,model:model.value},true);
        field.value='';message('user',text)(text);
        const update=message('assistant','');let reply='';
        while(true){
          const {done,value}=await reader.read();
          if(done)break;
          reply+=value;update(reply);
        }
        await refresh();
      });
    }
    $('#stop').onclick=()=>controller?.abort();
    $('#launch').onclick=open;$('#close').onclick=close;
    $('#new').onclick=()=>run(async()=>{if(!ready)await init();await choose()});
    $('#search').oninput=$('#archive').onchange=draw;
    $('#retry').onclick=()=>submit(last);
    $('form').onsubmit=e=>{e.preventDefault();submit(field.value)};
    field.onkeydown=shortcut;
    function patch(body){return run(async()=>{await api(path(),'PATCH',body);await refresh()})}
    for(const [id,k] of [['rename','title'],['category','category']]){
      $('#'+id).onclick=()=>{
        const v=prompt($('#'+id).textContent,current[k]||'');
        if(v!==null)patch({[k]:v.trim()});
      };
    }
    $('#move').onclick=()=>patch({archived:!current.archived});
    $('#remove').onclick=()=>{if(confirm(tr('Delete chat?|گفتگو حذف شود؟')))run(async()=>{
      await api(path(),'DELETE');await choose();await refresh()
    })};
    document.querySelector('button.core')?.addEventListener('click',open);
    document.querySelector('.prompt')?.addEventListener('submit',e=>{
      e.preventDefault();const input=e.currentTarget.querySelector('input');
      if(!busy){submit(input.value);input.value=''}
    });
    window.OmegaChat=Object.freeze({open,close,submit,clear:()=>$('#new').click(),
      async quick(){
        await idle;
        if(!ready)await run(init)
        if(!ready)return
        return {models:me.models,model:model.value,chats,
          setModel(value){if(!busy&&me.models.includes(value)){model.value=value;model.onchange()}},
          choose(c){open();run(()=>choose(c))}
        }
      }});
    labels();
    if(full||!document.querySelector('script[data-quick]')&&!location.pathname.startsWith(base+'phi/')&&location.pathname!==base&&location.pathname!==base+'index.html')open();
  }
})();
