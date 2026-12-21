const get=id=>document.getElementById(id)
const lab=location.pathname.startsWith('/lab/phase03/')
const api='../api/account'
let state
function line(parent,text){
 const row=document.createElement('div')
 row.className='line'
 row.append(document.createTextNode(text))
 get(parent).append(row)
 return row
}
async function load(change){
 const response=await fetch(api,change?{method:'POST',headers:{'X-Omega-Lab':'1','Content-Type':'application/json'},body:JSON.stringify(change)}:{cache:'no-store'})
 if(response.status===401){location.reload();return}
 if(!response.ok)throw Error()
 state=await response.json()
 const f=state.finance
 for(const k of ['balance','usage','held'])get(k).textContent=f[k]
 get('name').textContent=state.profile[0]+' · '+state.username
 get('events').replaceChildren()
 for(const [time,model,status,exported] of f.events){
  line('events',new Date(time).toLocaleString('fa-IR')+' · '+model+' · '+(status==='complete'?'۱ واحد':status==='held'?'رزرو':'ناموفق')+(exported?' · ثبت در OpenMeter':' · در انتظار ثبت'))
 }
 if(!f.events.length)get('events').textContent='مصرفی ثبت نشده است.'
 if(get('claim')){
  get('claim').disabled=!!f.grant
  if(f.grant)get('claim').textContent='بسته دریافت شد · '+new Date(f.grant).toLocaleDateString('fa-IR')
 }
 if(get('profile')){
  get('uid').textContent=state.subject
  ;[get('display').value,get('lang').value,get('wallet').value]=state.profile
  get('devices').replaceChildren()
  for(const session of state.sessions){
   const row=line('devices',(session.current?'این دستگاه':'نشست دیگر')+' · '+session.device.slice(0,32)+' · پایان '+new Date(session.until*1000).toLocaleTimeString('fa-IR'))
   if(!session.current){
    const btn=document.createElement('button')
    btn.textContent='بستن'
    btn.onclick=()=>update({revoke:session.ref})
    row.append(btn)
   }
  }
 }
}
async function update(change){
 try{await load(change);get('note').textContent=change?'تغییر ذخیره شد.':''}
 catch{get('note').textContent='ارتباط با حساب برقرار نشد. دوباره تلاش کنید.'}
}
if(lab){
 get('enter').hidden=true
 get('enter').style.display='none'
 get('logout').hidden=false
 get('logout').onclick=async()=>{await fetch('../auth/logout',{method:'POST',headers:{'X-Omega-Lab':'1'}});location.replace('../')}
 if(get('claim'))get('claim').onclick=()=>update({claim:true})
 if(get('profile')){
  const save=()=>update({name:get('display').value,lang:get('lang').value,wallet:get('wallet').value})
  get('save').onclick=save
  get('disconnect').onclick=()=>{get('wallet').value='';save()}
  get('connect').onclick=async()=>{
   try{const [address]=await window.ethereum.request({method:'eth_requestAccounts'});get('wallet').value=address;save()}
   catch{get('note').textContent='اتصال نیاز به کیف پول سازگار و تأیید شما دارد.'}
  }
 }
 update()
}else{
 document.querySelectorAll('section button,input,select').forEach(x=>x.disabled=true)
 get('name').textContent='پیش‌نمایش عمومی · اطلاعات شخصی فقط پس از ورود'
}
