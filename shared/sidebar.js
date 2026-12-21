// Shared quick controls. Keep the current document and its app instances alive.
(() => {
  const root = new URL('../',document.currentScript.src)
  const lab = root.pathname === '/lab/phase03/'
  const host = document.createElement('omega-controls')
  document.body.append(host)
  const ui = host.attachShadow({mode:'open'})
  ui.innerHTML = `
<style>
:host{font:14px/1.6 Vazirmatn,Arial,sans-serif;color:#18253b;--bg:white;--soft:#f1f5fa;--accent:#1255ac}
:host-context([data-theme=dark]){color:#f3f6fc;--bg:#111928;--soft:#1e2b40;--accent:#90caff}
*{box-sizing:border-box;min-inline-size:0}
button,input,select,a{color:inherit;background:var(--soft);font:inherit;border:none;border-radius:9px;padding:6px 9px;max-inline-size:100%;overflow-wrap:anywhere;text-decoration:none}
button,a{cursor:pointer}
button:hover,a:hover,summary:hover,details[open] summary{color:var(--accent);background:var(--soft)}
#toggle,dialog{background:var(--bg);color:inherit;position:fixed;box-shadow:0 6px 32px #0003}
#toggle{inset-inline-start:8px;inset-block-end:12px;z-index:2147483100;font-size:20px}
dialog{inset:0;inset-inline-end:auto;margin:0;border:0;inline-size:min(348px,96vw);max-inline-size:100vw;block-size:100dvh;max-block-size:100dvh;padding:12px;overscroll-behavior:contain}
dialog::backdrop{background:#071a3559}
header,footer{display:flex;align-items:center;justify-content:space-between;gap:6px}
header{position:sticky;inset-block-start:-12px;background:var(--bg);padding-block:8px;z-index:1}
footer{margin-block-start:14px;font-size:13px}
summary{display:grid;grid-template-columns:26px 44px minmax(0,1fr) 14px;gap:12px;align-items:center;padding:8px 5px;border-radius:10px;cursor:pointer;font-weight:500;overflow-wrap:anywhere}
summary::-webkit-details-marker{display:none}
summary bdi{font:600 15px Arial;color:var(--accent)}
summary:after{content:'';inline-size:7px;block-size:7px;border:solid currentColor;border-width:0 1.6px 1.6px 0;transform:rotate(45deg)}
details[open] summary:after{transform:rotate(225deg)}
section{display:grid;gap:7px;padding:10px 7px 14px;overflow-wrap:anywhere}
small{opacity:.8;font-size:12px}
output{white-space:pre-wrap;max-block-size:180px;overflow:auto;direction:ltr;text-align:start}
</style>
<dialog><header><a href="${root}">OMEGASHELL</a><button aria-label="Close">×</button></header>
<main></main><footer><a href="https://omegashell.omegadn.ir/lab/"></a><a href="https://github.com/OmegaShell"></a></footer></dialog>`
  const dialog=ui.querySelector('dialog')
  const toggle=document.querySelector('.hamburger') || ui.appendChild(document.createElement('button'))
  if(toggle.parentNode===ui){toggle.id='toggle';toggle.textContent='☰';toggle.ariaLabel='OmegaShell'}
  toggle.onclick=()=>{dialog.showModal();toggle.setAttribute('aria-expanded','true')}
  dialog.onclose=()=>toggle.setAttribute('aria-expanded','false')
  dialog.onclick=e=>{if(e.target===dialog && (e.clientX<dialog.getBoundingClientRect().left||e.clientX>dialog.getBoundingClientRect().right))dialog.close()}
  ui.querySelector('header button').onclick=()=>dialog.close()
  const tr=s=>s.split('|')[document.documentElement.lang==='en'?0:1]
  function label(el,s){el.dataset.label=s;el.textContent=tr(s)}
  function translate(){
    ui.querySelectorAll('[data-label]').forEach(el=>label(el,el.dataset.label))
    ui.querySelectorAll('[data-language]').forEach(el=>el.value=OmegaLocale.get())
  }
  window.addEventListener('omega:locale',translate)
  label(ui.querySelector('footer a'),'Lab|آزمایشگاه')
  label(ui.querySelector('footer a:last-child'),'Documentation|مستندات')
  const products=[
    'ai AI AI Assistant|دستیار هوشمند','pi Π Infrastructure|زیرساخت','xi Ξ Explorer|اکسپلورر',
    'psi Ψ Analytics|تحلیل بلاکچین','theta Θ Wallet|کیف پول','tau Τ Tokenization|توکن‌سازی',
    'phi Φ Finance & Billing|امور مالی و اعتبار','iota Ι Identity Profile|هویت و پروفایل',
    'mu Μ Messenger|پیام‌رسان','delta Δ Storage|ذخیره‌سازی']
  for(const product of products){
    const [id,code,...title]=product.split(' ')
    const item=document.createElement('details')
    item.id=id
    item.name='products'
    item.innerHTML=`<summary><img src="${root}assets/omega-${id}.svg" width="26" height="26" alt=""><bdi dir="ltr">Ω.${code}</bdi><span></span></summary><section></section>`
    label(item.querySelector('span'),title.join(' '))
    ui.querySelector('main').append(item)
    item.ontoggle=()=>{
      if(!item.open)return
      const section=item.querySelector('section')
      if(!section.childElementCount||['ai','phi','iota'].includes(id)){
        const body=document.createElement('section')
        section.replaceWith(body)
        controls(id,body).catch(()=>label(body.appendChild(document.createElement('small')),failure))
      }
      item.querySelector('summary').scrollIntoView({block:'nearest'})
    }
  }
  const failure='Request unavailable or declined|درخواست در دسترس نیست یا رد شد'
  let cid
  window.addEventListener('eip6963:announceProvider',({detail})=>{
    if(detail?.info?.rdns==='ir.omega.theta' && detail.provider?.isCidWallet)cid=detail.provider
  })
  window.dispatchEvent(new Event('eip6963:requestProvider'))
  async function controls(id,box){
    function add(tag,s){
      const el=document.createElement(tag)
      if(s)label(el,s)
      box.append(el)
      return el
    }
    const pending=s=>add('small','Unavailable · '+s.split('|')[0]+'|آماده نیست · '+s.split('|')[1])
    function action(s,fn){
      const b=add('button',s)
      b.onclick=async()=>{
        b.disabled=true
        try{await fn()}catch{add('small',failure)}finally{b.disabled=false}
      }
      return b
    }
    function input(s){
      add('small',s)
      const el=add('input')
      el.dir='ltr'
      el.ariaLabel=tr(s)
      return el
    }
    if(id==='ai'){
      const chat=window.OmegaChat
      if(!chat)return pending('Chat|گفتگو')
      action('New chat|گفتگوی جدید',async()=>{await chat.open();chat.clear();dialog.close()})
      action('Resume conversation|ادامهٔ گفتگو',()=>{dialog.close();chat.open()})
      if(chat.quick){
        const state=await chat.quick()
        if(!state)throw Error()
        add('small','Model|مدل')
        const models=add('select')
        for(const m of state.models)models.add(new Option(m,m))
        models.value=state.model
        models.onchange=()=>state.setModel(models.value)
        add('small','Recent chats|گفتگوهای اخیر')
        for(const c of state.chats.filter(c=>!c.archived).slice(0,6)){
          action('…|…',()=>{state.choose(c);dialog.close()}).textContent=c.title||'…'
          box.lastChild.removeAttribute('data-label')
        }
      }else pending('Account history and model selection|تاریخچه حساب و انتخاب مدل')
      pending('Memory and tool preferences|تنظیمات حافظه و ابزارها')
    }else if(id==='iota'||id==='phi'){
      if(id==='iota'){
        add('small','Language|زبان')
        const lang=add('select')
        lang.dataset.language=''
        for(const [v,t] of [['fa','فارسی'],['en','English'],['ar','العربية']])lang.add(new Option(t,v))
        lang.value=OmegaLocale.get()
        lang.onchange=()=>OmegaLocale.set(lang.value)
        action('Light / dark theme|پوستهٔ روشن / تیره',()=>OmegaTheme.set(OmegaTheme.get()==='dark'?'light':'dark'))
      }
      if(id==='phi')pending('Subscriptions and invoices|اشتراک و صورتحساب')
      if(!lab){
        const link=add('a','Sign in to the integrated lab ↗|ورود به آزمایشگاه یکپارچه ↗')
        link.href='https://omegashell.omegadn.ir/lab/phase03/'+(id==='phi'?'finance':'iota')+'/'
        link.target='_blank';link.rel='noopener'
        return
      }
      const account=async change=>{
        const r=await fetch(root+'api/account',change?{method:'POST',headers:{'X-Omega-Lab':'1','Content-Type':'application/json'},body:JSON.stringify(change)}:{cache:'no-store'})
        if(!r.ok)throw Error()
        return r.json()
      }
      const data=await account()
      if(id==='phi'){
        const f=data.finance
        for(const [k,s] of [['balance','Credit|اعتبار'],['usage','Usage|مصرف'],['held','Reserved|رزرو']]){
          add('small',s);add('strong').textContent=f[k]
        }
        add('small','Trial · 1 unit per completed request|آزمایشی · هر درخواست موفق ۱ واحد')
        if(!f.grant)action('Claim trial package|دریافت بسته آزمایشی',async()=>{
          await account({claim:true})
          box.replaceChildren()
          await controls(id,box)
        })
        for(const [time,model,status,exported] of f.events.slice(0,6))
          add('div').textContent=[new Date(time).toLocaleDateString(),model,status,exported?'OpenMeter':'…'].join(' · ')
      }else{
        add('strong').textContent=data.username
        const name=input('Display name|نام نمایشی')
        name.dir='auto';name.value=data.profile[0];name.maxLength=60
        action('Save profile|ذخیرهٔ پروفایل',async()=>{
          await account({name:name.value,lang:OmegaLocale.get(),wallet:data.profile[2]})
          add('small','Saved|ذخیره شد')
        })
        add('small','Security · Sessions|امنیت · نشست‌ها')
        for(const s of data.sessions){
          const row=add('div')
          row.textContent=s.device.slice(0,32)
          if(s.current)add('small','This device|این دستگاه')
          else{const revoke=action('End session|پایان نشست',async()=>{await account({revoke:s.ref});row.remove();revoke.remove()})}
        }
        action('Sign out|خروج',async()=>{
          const r=await fetch(root+'auth/logout',{method:'POST',headers:{'X-Omega-Lab':'1'}})
          if(r.ok)location.reload()
        })
      }
    }else if(id==='theta'){
      add('strong').textContent='CID Wallet · Ω.Θ'
      const status=add('output')
      let provider,address,chain
      function invalidate(){
        address=null
        label(status,'Reconnect to refresh|برای نوسازی دوباره متصل شوید')
      }
      action('Connect / refresh balance|اتصال / نوسازی موجودی',async()=>{
        provider=cid||(window.ethereum?.isCidWallet?window.ethereum:null)
        address=null
        status.textContent=''
        if(!provider)return label(status,'CID Wallet extension required|افزونهٔ CID Wallet لازم است')
        for(const event of ['accountsChanged','chainChanged','disconnect']){
          provider.removeListener?.(event,invalidate)
          provider.on?.(event,invalidate)
        }
        const [a]=await provider.request({method:'eth_requestAccounts'})
        chain=await provider.request({method:'eth_chainId'})
        const balance=await provider.request({method:'eth_getBalance',params:[a,'latest']})
        address=a
        delete status.dataset.label
        status.textContent='Chain '+BigInt(chain)+' · '+BigInt(balance)+' wei\n'+a
      })
      action('Receive · copy address|دریافت · کپی آدرس',async()=>{
        if(!address)throw Error()
        await navigator.clipboard.writeText(address)
      })
      const to=input('Recipient|گیرنده'),value=input('Amount (wei)|مقدار (wei)')
      action('Review send in wallet|بررسی ارسال در کیف پول',async()=>{
        if(!address||!/^0x[a-fA-F0-9]{40}$/.test(to.value)||!/^\d+$/.test(value.value)||!BigInt(value.value)||chain!==await provider.request({method:'eth_chainId'}))throw Error()
        const hash=await provider.request({method:'eth_sendTransaction',params:[{from:address,to:to.value,value:'0x'+BigInt(value.value).toString(16)}]})
        add('output').textContent=hash
      })
      pending('Token portfolio and history|فهرست توکن‌ها و تاریخچه')
    }else if(id==='pi'||id==='xi'){
      add('small','Network|شبکه')
      const network=add('select')
      for(const [n,v] of [['Ethereum',1],['Polygon',137],['BNB Chain',56]])network.add(new Option(n,v))
      const url=()=> 'https://rpcnode.omegadn.ir/main/evm/'+network.value
      const endpoint=add('output')
      endpoint.textContent=url()
      const block=id==='xi'?input('Block number|شماره بلاک'):null
      const result=add('output')
      network.onchange=()=>{endpoint.textContent=url();result.textContent=''}
      action(block?'Find block|جست‌وجوی بلاک':'RPC · Latest block|آخرین بلاک RPC',async()=>{
        result.textContent=''
        if(block&&!/^\d+$/.test(block.value))throw Error()
        const r=await fetch(url(),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:block?'eth_getBlockByNumber':'eth_blockNumber',params:block?['0x'+BigInt(block.value).toString(16),false]:[]})})
        const {result:v}=await r.json()
        if(!v)throw Error()
        result.textContent=block?v.hash:String(BigInt(v))
      })
      if(!block)pending('Node and API key management|مدیریت گره و کلید API')
    }else if(id==='psi'){
      const result=add('output')
      action('Latest TRON transfers|آخرین انتقال‌های ترون',async()=>{
        const r=await fetch('https://omegashell.omegadn.ir/psi-api/v1/psi/transfers/latest?limit=12&include_zero_value=false')
        if(!r.ok)throw Error()
        result.textContent=JSON.stringify(await r.json(),null,2)
      })
      const tx=input('TRON USDT transaction ID|شناسه تراکنش تتر ترون')
      action('Risk report|گزارش ریسک',async()=>{
        result.textContent=''
        if(!/^[a-f0-9]{64}$/i.test(tx.value))throw Error()
        const r=await fetch('https://omegashell.omegadn.ir/psi-api/v1/psi/tron/usdt/tx/'+tx.value+'/kyt')
        if(!r.ok)throw Error()
        const report=await r.json()
        result.textContent=JSON.stringify(report,null,2)
      })
      pending('Alerts|هشدارها')
    }else pending({tau:'Assets and tokens|مدیریت دارایی‌ها و توکن‌ها',mu:'Messages, contacts and notifications|پیام‌ها، مخاطبان و اعلان‌ها',delta:'Files, storage and sharing|فایل‌ها، فضا و اشتراک‌گذاری'}[id])
  }
  translate()
})()

