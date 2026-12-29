'use strict';
const $=id=>document.getElementById(id);
let state=null,lang='fa';
const dict={en:{home:'Dashboard',loading:'Checking your session…',signInTitle:'Sign in to Omega',signInDesc:'One account for your Omega services.',google:'Sign in with Google',passwordless:'Secure Google sign-in. No new password.',unavailable:'Connection unavailable',tryLater:'Identity service is unavailable. Please retry.',retry:'Try again',profile:'Identity & profile',logout:'Sign out',profileNav:'Profile',finance:'Finance',accounting:'Accounting',history:'Usage history',personal:'Personal information',subject:'Account ID',displayName:'Display name',preferredLanguage:'Preferred language',save:'Save',sessions:'Active Omega sessions',wallet:'Wallet',walletNote:'Public wallet address only; ownership unverified, no withdrawal authority.',connect:'Connect wallet',remove:'Remove',access:'Service access',invite:'Activate with an invitation code',publicRead:'Public network data is still available without sign-in.',usage:'Recorded MCP usage',financial:'Ω.Φ financial account',billingOff:'Paid credit and settlement are not enabled yet.',financeLink:'View financial account'},fa:{}};
const original=new Map([...document.querySelectorAll('[data-l]')].map(e=>[e,e.textContent]));
const tr=(fa,en)=>lang==='fa'?fa:en;
function translate(l){lang=l;document.documentElement.lang=l;document.documentElement.dir=l==='fa'?'rtl':'ltr';$('language-code').textContent=l==='fa'?'EN':'FA';$('language').setAttribute('aria-label',l==='fa'?'Switch to English':'تغییر زبان به فارسی');for(const [e,t] of original)e.textContent=l==='fa'?t:dict.en[e.dataset.l]||t;if(state)render(state);}
$('language').onclick=()=>translate(lang==='fa'?'en':'fa');
function screen(id){for(const x of ['loading','signin','unavailable','account'])$(x).hidden=x!==id;}
function note(s){$('notice').textContent=s||'';}
function row(root,text){const d=document.createElement('div');d.className='line';d.textContent=text;root.append(d);return d;}
async function fetchAccount(change){
 const r=await fetch('/api/account',change?{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-Omega-CSRF':state.csrf},body:JSON.stringify(change),cache:'no-store'}:{credentials:'same-origin',cache:'no-store'});
 if(r.status===401){state=null;screen('signin');return;}
 if(!r.ok)throw new Error('http '+r.status);
 const d=await r.json();if(d.authenticated!==true)throw new Error('invalid session');
 state=d;render(d);screen('account');
}
function render(d){
 $('name').textContent=d.profile[0]||d.username;$('email').textContent=d.email;$('uid').textContent=d.subject;
 $('display').value=d.profile[0];$('lang').value=d.profile[1];$('wallet').value=d.profile[2];
 $('devices').replaceChildren();for(const s of d.sessions){const el=row($('devices'),tr(s.current?'این دستگاه':'نشست دیگر',s.current?'This device':'Other session')+' · '+(s.device||'')+' · '+new Date(s.until*1000).toLocaleString(lang==='fa'?'fa-IR':'en-US'));if(!s.current){let b=document.createElement('button');b.textContent=tr('بستن','Revoke');b.onclick=()=>update({revoke:s.ref});el.append(b)}}
 $('mcp').textContent=tr('دسترسی MCP: ','MCP access: ')+(d.permissions.mcp?tr('فعال','Active'):tr('نیاز به دعوت','Invitation required'));
 $('ai').textContent=tr('دسترسی ایجنت: ','Agent access: ')+(d.permissions.ai?tr('مجاز','Authorized'):tr('فعال نشده','Not activated'));
 $('usage').textContent=d.metering.available?tr('تعداد فراخوانی ثبت شده: ','Recorded calls: ')+d.metering.requests:tr('دفتر مصرف در دسترس نیست','Metering unavailable');
 $('events').replaceChildren();for(const e of d.metering.events){let tm=Number(e.time);row($('events'),(Number.isFinite(tm)?new Date(tm*1000).toLocaleString(lang==='fa'?'fa-IR':'en-US'):'')+' · '+e.tool+' · '+e.result);}
}
async function update(data){try{await fetchAccount(data);note(tr('تغییر ذخیره شد.','Saved.'))}catch{note(tr('ذخیره انجام نشد.','Save failed.'))}}
$('save').onclick=()=>update({name:$('display').value,lang:$('lang').value,wallet:$('wallet').value});
$('disconnect').onclick=()=>update({wallet:''});
$('connect').onclick=async()=>{try{const [address]=await window.ethereum.request({method:'eth_requestAccounts'});await update({wallet:address});}catch{note(tr('کیف پول سازگار لازم است.','A compatible wallet is required.'))}};
$('logout').onclick=async()=>{try{let r=await fetch('/iota/auth/logout',{method:'POST',credentials:'same-origin',headers:{'X-Omega-CSRF':state.csrf}});if(r.ok){state=null;location.replace('/iota/?signedout=1')}else throw Error()}catch{note(tr('خروج انجام نشد.','Sign-out failed.'))}};
$('retry').onclick=init;
async function init(){screen('loading');try{await fetchAccount();}catch{screen('unavailable')}}
const params=new URLSearchParams(location.search);
if(params.get('error'))note(tr('ورود یا مجوز حساب تأیید نشد؛ دوباره تلاش کنید.','Sign-in or authorization failed; please retry.'));
if(params.get('signedout'))$('google').href='/iota/auth/login?fresh=1';
init();
