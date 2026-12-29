// Shared quick controls. Keep the current document and its app instances alive.
(() => {
  const root = new URL('../',document.currentScript.src)
  const lab = root.pathname === '/lab/phase03/'
  const prefix='omega.settings.v1.'
  function get(key,fallback){
    try{return localStorage.getItem(prefix+key)||fallback}catch{return fallback}
  }
  const networks=[["728126428","TRON Mainnet"],["7686600","Tokenomist Mainnet"],["7686601","Tokenomist Testnet"],["56","BNB Smart Chain"],["137","Polygon"],["1","Ethereum"],["42161","Arbitrum One"],["10","Optimism"],["43114","Avalanche C-Chain"],["solana","Solana"],["ton","TON"],["aptos","Aptos"]]
  const evm=networks.filter(([id])=>/^\d+$/.test(id))
  const rpc=id=>'https://rpcnode.omegadn.ir/main/'+(/^\d+$/.test(id)?'evm/':'native/')+id
  const font=document.createElement('style')
  font.textContent=`@font-face{font-family:OmegaMenu;src:url("${root}assets/Vazirmatn.ttf") format("truetype");font-weight:100 900;font-display:swap}
  @font-face{font-family:Comfortaa;src:url("${root}assets/Comfortaa.ttf") format("truetype");font-weight:300 700;font-display:swap}
  .omega-id,body .mark.omega-id{font-family:Comfortaa,sans-serif;color:inherit;direction:ltr;unicode-bidi:isolate}
  [data-operations]{display:grid;gap:10px;max-inline-size:580px;margin:20px auto;text-align:start}
  [data-operations] :is(button,input,select,output){font:inherit;padding:8px;min-inline-size:0;overflow-wrap:anywhere;white-space:pre-wrap;max-block-size:320px;overflow:auto}`
  document.head.append(font)
  const host = document.createElement('omega-controls')
  document.body.append(host)
  const ui = host.attachShadow({mode:'open'})
  ui.innerHTML = `
<style>
:host{-webkit-text-size-adjust:100%;text-size-adjust:100%;font-synthesis:none;font:14px/1.6 OmegaMenu,Arial,sans-serif;color:#18253b;--bg:white;--soft:#f1f5fa;--accent:#1255ac}
:host-context([data-theme=dark]){color:#f3f6fc;--bg:#111928;--soft:#1e2b40;--accent:#90caff}
*{box-sizing:border-box;min-inline-size:0}
button,input,select,a{color:inherit;background:var(--soft);font:inherit;border:none;border-radius:9px;padding:6px 9px;max-inline-size:100%;overflow-wrap:anywhere;text-decoration:none}
button,a{cursor:pointer}
button:hover,a:hover,summary:hover,details[open] summary{color:var(--accent);background:var(--soft)}
#toggle,dialog{background:var(--bg);color:inherit;position:fixed;box-shadow:0 6px 32px #0003}
#toggle{left:8px;inset-block-end:12px;z-index:2147483100;font-size:20px}
dialog{inset:0 auto 0 0;margin:0;border:0;inline-size:min(264px,48vw);max-inline-size:100vw;block-size:100dvh;max-block-size:100dvh;padding:8px;overscroll-behavior:contain}
dialog::backdrop{background:#071a3559}
header{display:flex;align-items:center;justify-content:space-between;gap:6px}
header{position:sticky;inset-block-start:-8px;background:var(--bg);padding-block:8px;z-index:1}
summary{display:grid;grid-template-rows:auto;grid-auto-flow:column;white-space:nowrap;grid-template-columns:22px 34px minmax(0,1fr) 10px;gap:6px;align-items:center;padding:8px 5px;border-radius:10px;cursor:pointer;font-weight:450;overflow-wrap:anywhere}
summary>*{grid-row:1}
summary::-webkit-details-marker{display:none}
summary bdi{justify-self:start;font:600 13px Comfortaa,sans-serif;color:inherit}
summary:after{content:'';inline-size:7px;block-size:7px;border:solid currentColor;border-width:0 1.6px 1.6px 0;transform:rotate(45deg)}
details[open] summary:after{transform:rotate(225deg)}
section{display:grid;gap:7px;padding:10px 7px 14px;overflow-wrap:anywhere}
small{opacity:.8;font-size:12px}
output{white-space:pre-wrap;max-block-size:180px;overflow:auto;direction:ltr;text-align:start}
dialog.covered{opacity:0}
dialog.covered::backdrop{background:transparent}
dialog.preferences{inset:0;margin:auto;inline-size:min(390px,86vw);block-size:fit-content;max-block-size:76dvh;padding:0;border-radius:18px;font:inherit}
.preferences::backdrop{background:#09152455}
.preferences header{inset-block-start:0;padding:12px 16px;border-bottom:1px solid color-mix(in srgb,currentColor 12%,transparent)}
.preferences h1{flex:1;font:700 16px/1.4 OmegaMenu,Arial,sans-serif;margin:0}
.preferences bdi{font:600 13px Comfortaa,sans-serif}
.preferences section{padding:14px 18px 18px;font-size:13px;gap:8px}
.preferences label{font-weight:600}
.preferences select{width:100%;padding:9px}
.preferences section button{order:1}
.preferences output{font-size:12px;direction:ltr;overflow-wrap:anywhere}
.preferences .soon{padding:8px}
summary img{width:22px;height:22px}
summary span{white-space:nowrap;margin-inline-start:6px;line-height:1.35}
header a{font:700 12px Arial;background:none;padding:4px}
header button{font-size:17px;line-height:1.1}
details[open] summary{color:inherit;box-shadow:inset 0 0 0 1px color-mix(in srgb,currentColor 10%,transparent)}
details section{font-size:12px;line-height:1.5;margin:3px 0 7px;margin-inline-start:15px;border-inline-start:1px solid color-mix(in srgb,currentColor 20%,transparent);padding:5px 2px;padding-inline-start:10px;gap:5px}
details section>*{position:relative;text-align:start}
details section>:is(a,button,label,.soon,small)::before{content:'';position:absolute;inset-inline-start:-11px;top:50%;width:8px;border-top:1px solid color-mix(in srgb,currentColor 20%,transparent)}
details section small{font-size:inherit}
details section :is(a,button,select),.soon{padding:6px;border-radius:7px}
.soon{display:flex;align-items:center;flex-wrap:wrap;gap:4px;background:var(--soft);color:color-mix(in srgb,currentColor 74%,var(--bg));font-size:.94em}
.soon small{font-size:10px;opacity:1;border:1px solid currentColor;border-radius:6px;padding:0 4px;white-space:nowrap}
@media(max-width:530px){
 dialog{padding-inline:6px}
 header a{font-size:11px}
 dialog{padding-inline:clamp(4px,1.2vw,6px)}
 summary{--logo:clamp(15px,4.4vw,21px);grid-template-columns:var(--logo) clamp(21px,6.2vw,31px) minmax(0,1fr) 7px;column-gap:3px;padding:5px 1px;min-block-size:43px;font-size:clamp(10.5px,3.25vw,14px);font-weight:450}
 summary img{width:var(--logo);height:var(--logo)}
 summary bdi{font-size:clamp(9px,2.6vw,12px);line-height:1.2}
 summary span{margin-inline-start:9px}
 dialog:lang(en) summary span{letter-spacing:-.025em}

 summary:after{width:5px;height:5px}
 details section{font-size:clamp(10px,2.9vw,12px);margin-inline-start:9px}
}
</style>
<dialog><header><a href="${root}">OMEGASHELL</a><button aria-label="Close">×</button></header>
<main></main></dialog>`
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
  const products=[
    'ai AI AI Assistant|دستیار هوشمند','iota Ι Identity Profile|هویت و پروفایل','theta Θ Wallet|کیف پول',
    'phi Φ Finance & Billing|امور مالی و اعتبار','pi Π Infrastructure|زیرساخت','psi Ψ Analytics|تحلیل بلاکچین',
    'xi Ξ Explorer|اکسپلورر','tau Τ Tokenization|توکن‌سازی','delta Δ Storage|ذخیره‌سازی',
    'mu Μ Messenger|پیام‌رسان','lab L Laboratory|آزمایشگاه']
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
  async function controls(id,box,detail=false){
    function add(tag,s){
      const el=document.createElement(tag)
      if(s)label(el,s)
      box.append(el)
      return el
    }
    function pending(s){
      const row=add('div')
      row.className='soon'
      const title=document.createElement('span'), badge=document.createElement('small')
      label(title,s)
      label(badge,'Coming soon|به‌زودی')
      row.append(title,badge)
    }
    function action(s,fn){
      const b=add('button',s)
      b.onclick=async()=>{
        b.disabled=true
        try{await fn()}catch{add('small',failure)}finally{b.disabled=false}
      }
      return b
    }
    if(!box.hasAttribute('data-operations'))return settings()
    function input(s){
      add('small',s)
      const el=add('input')
      el.dir='ltr'
      el.ariaLabel=tr(s)
      return el
    }
    if(id==='theta'){
      add('strong').textContent='CID Wallet'
      const status=add('output')
      let provider,address,chain
      window.addEventListener('omega:balance',()=>{status.textContent=''})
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
        const amount=BigInt(balance)
        const formatted=get('units','wei')==='wei'?amount+' wei':amount/10n**18n+'.'+String(amount%10n**18n).padStart(18,'0')
        status.textContent='Chain '+BigInt(chain)+' · '+(get('mask','show')==='hide'?'••••':formatted)+'\n'+a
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
    }else if(id==='xi'){
      add('small','TRON explorer · independent pilot|مرورگر مستقل آزمایشی ترون')
      const block=input('Block number|شماره بلاک')
      action('Find block in Explorer|جست‌وجوی بلاک در اکسپلورر',async()=>{
        if(!/^\d+$/.test(block.value))throw Error()
        window.location.assign('https://api.rpcnode.ir/block/'+BigInt(block.value).toString())
      })
    }else if(id==='pi'){
      add('small','Network|شبکه')
      const network=add('select')
      for(const [v,n] of evm)network.add(new Option(n,v))
      network.value=get('explorer','728126428')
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
        result.textContent=block?(get('format','hash')==='hash'?v.hash:JSON.stringify(v,null,2)):String(BigInt(v))
      })
      if(!block)pending('Node and API key management|مدیریت گره و کلید API')
    }else if(id==='psi'){
      const result=add('output')
      action('Latest TRON transfers|آخرین انتقال‌های ترون',async()=>{
        const r=await fetch('https://omegashell.omegadn.ir/psi-api/v1/psi/transfers/latest?limit='+get('limit','12')+'&include_zero_value='+get('zero','false'))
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
        result.textContent=JSON.stringify(get('report','full')==='brief'?{risk_score:report.risk_score,risk_tier:report.risk_tier}:report,null,2)
      })
      pending('Alerts|هشدارها')
    }
    async function settings(){
      function link(title,href){
        const a=add('a',title)
        a.href=new URL(href,root)
        return a
      }
      function select(key,title,options,apply=()=>{}){
        const caption=add('label',title)
        const field=add('select')
        field.id=(detail?'detail-':'pref-')+key
        caption.htmlFor=field.id
        for(const [value,name] of options){
          const opt=new Option('',value)
          label(opt,name.includes('|')?name:name+'|'+name)
          field.add(opt)
        }
        field.value=get(key,options[0][0])
        if(field.selectedIndex<0)field.selectedIndex=0
        field.onchange=()=>{
          try{localStorage.setItem(prefix+key,field.value)}
          catch{add('small',failure);return}
          apply(field.value)
        }
        return field
      }
      if(!detail && ['pi','psi','iota','theta','xi'].includes(id)){
        action('Product settings ›|تنظیمات محصول ›',()=>showPreferences(id)).className='more'
      }
      if(detail){
        add('small','Preferences are saved in this browser.|تنظیمات در این مرورگر ذخیره می‌شوند.')
        const keys={pi:['network'],psi:['zero','limit','report'],xi:['explorer','format'],theta:['mask','units']}
        if(keys[id])action('Restore product defaults|بازنشانی تنظیمات محصول',()=>{
          for(const key of keys[id])localStorage.removeItem(prefix+key)
          box.replaceChildren()
          return controls(id,box,true)
        })
      }
      if(id==='lab'){
        link('Open Omega Lab|ورود به آزمایشگاه امگا','https://omegashell.omegadn.ir/lab/')
        link('Phase 03 tools|ابزارهای فاز سوم','https://omegashell.omegadn.ir/lab/phase03/')
      }else if(id==='ai'){
        select('enter','Send shortcut|میان‌بر ارسال',[['enter','Enter'],['ctrl','Ctrl + Enter']])
        if(lab && window.OmegaChat?.quick){
          const state=await OmegaChat.quick()
          if(!state)throw Error()
          add('small','Model|مدل')
          const models=add('select')
          for(const m of state.models)models.add(new Option(m,m))
          models.value=state.model
          models.onchange=()=>state.setModel(models.value)
        }else pending('Model selection on Pages|انتخاب مدل در پیش‌نمایش عمومی')
        pending('Memory and tool preferences|تنظیمات حافظه و ابزارها')
      }else if(id==='pi'){
        const field=select('network','Default network|شبکهٔ پیش‌فرض',networks,update)
        const endpoint=add('output')
        function update(v){
          endpoint.textContent=rpc(v)
          if(window.location.pathname.startsWith(root.pathname+'pi/')){
            const n=document.getElementById('network')
            if(n&&n.value!==v){n.value=v;n.dispatchEvent(new Event('change'))}
          }
        }
        endpoint.textContent=rpc(field.value)
        if(detail){
          add('small','Provider · eRPC|ارائه‌دهنده · eRPC')
          add('output').textContent='https://rpcnode.omegadn.ir'
        }
        pending('Custom providers and API keys|ارائه‌دهنده سفارشی و کلید API')
      }else if(id==='xi'){
        link('Open Blockscout|باز کردن اکسپلورر','https://api.rpcnode.ir/')
        add('small','Block data · Omega RPC|دادهٔ بلاک · Omega RPC')
        select('explorer','Explorer network|شبکه اکسپلورر',evm,v=>{
          const field=document.querySelector('[data-operations="xi"] select')
          if(field){field.value=v;field.dispatchEvent(new Event('change'))}
        })
        select('format','Block display|نمایش بلاک',[['hash','Hash|هش'],['json','Full JSON|اطلاعات کامل JSON']])
        pending('Other data providers|سایر منابع داده')
      }else if(id==='psi'){
        select('zero','Zero-value transfers|انتقال‌های بدون ارزش',[['false','Exclude|مستثنا'],['true','Include|مشمول']])
        select('limit','Transfer limit|تعداد انتقال‌ها',[['12','12'],['6','6'],['24','24']])
        select('report','Risk report|گزارش ریسک',[['full','Full|کامل'],['brief','Score and tier|امتیاز و سطح']])
        pending('Side-by-side explorer results|نتایج در کنار اکسپلورر')
      }else if(id==='theta'){
        add('strong').textContent='CID Wallet'
        select('units','Native asset display|نمایش دارایی بومی',[['wei','Wei'],['native','Native units (18 decimals)|واحد اصلی (۱۸ رقم اعشار)']],()=>window.dispatchEvent(new Event('omega:balance')))
        select('mask','Balance visibility|نمایش موجودی',[['show','Visible|نمایان'],['hide','Hidden|پنهان']],()=>window.dispatchEvent(new Event('omega:balance')))
        add('small','Networks, connections and security are managed in the CID Wallet extension.|مدیریت شبکه‌ها، اتصال‌ها و امنیت در افزونهٔ CID Wallet انجام می‌شود.')
      }else if(id==='tau'){
        pending('Token networks, standards and creation defaults|شبکه‌ها، استانداردها و پیش‌فرض‌های ایجاد توکن')
      }else if(id==='mu'){
        pending('Messenger privacy and notifications|حریم خصوصی و اعلان‌های پیام‌رسان')
      }else if(id==='delta'){
        link('Documentation|مستندات','https://github.com/OmegaShell/rpcnode.ir/tree/phase03/docs')
        pending('Storage, files and sharing|تنظیمات فضا، فایل‌ها و اشتراک‌گذاری')
      }else if(id==='phi'){
        link('Financial account and credit|حساب مالی و اعتبار','finance/')
        pending('Rate plan, payments and billing|تعرفه، پرداخت و صورتحساب')
      }else if(id==='iota'){
        add('small','Language|زبان')
        const lang=add('select')
        lang.dataset.language=''
        for(const [v,t] of [['fa','فارسی'],['en','English'],['ar','العربية']])lang.add(new Option(t,v))
        lang.value=OmegaLocale.get()
        lang.onchange=()=>OmegaLocale.set(lang.value)
        action('Light / dark theme|پوستهٔ روشن / تیره',()=>OmegaTheme.set(OmegaTheme.get()==='dark'?'light':'dark'))
        link('Profile, security and sessions|پروفایل، امنیت و نشست‌ها','iota/')
        if(!lab)pending('Sign in and out on Pages|ورود و خروج در پیش‌نمایش عمومی')
        else action('Sign out|خروج',async()=>{
          const r=await fetch(root+'auth/logout',{method:'POST',headers:{'X-Omega-Lab':'1'}})
          if(r.ok)location.reload()
        })
      }

    }
  }
  const slot=document.querySelector('[data-operations]')
  if(slot)controls(slot.dataset.operations,slot)
  function showPreferences(id){
    const item=ui.getElementById(id)
    if(!item || item.tagName!=='DETAILS')return
    const modal=document.createElement('dialog')
    modal.className='preferences'
    modal.setAttribute('aria-labelledby','product-heading')
    modal.innerHTML='<header><h1 id="product-heading"></h1><button autofocus aria-label="Close">×</button></header><section></section>'
    const heading=modal.querySelector('h1')
    heading.before(item.querySelector('img').cloneNode(),item.querySelector('bdi').cloneNode(true))
    label(heading,item.querySelector('span').dataset.label)
    const box=modal.querySelector('section')
    ui.append(modal)
    controls(id,box,true).catch(()=>label(box,failure))
    modal.querySelector('button').onclick=()=>modal.close()
    modal.onclick=e=>{
      const r=modal.getBoundingClientRect()
      if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close()
    }
    modal.onclose=()=>{
      modal.remove()
      dialog.classList.remove('covered')
      if(dialog.open){
        const section=item.querySelector('section')
        section.replaceChildren()
        controls(id,section).catch(()=>label(section,failure))
        section.querySelector('.more')?.focus({preventScroll:true})
      }
    }
    modal.showModal()
    if(dialog.open)dialog.classList.add('covered')
  }
  const requested=new URLSearchParams(location.search).get('settings')
  if(requested && ['pi','xi','psi','theta','iota'].includes(requested)){
    const url=new URL(location.href)
    url.searchParams.delete('settings')
    history.replaceState(history.state,'',url)
    showPreferences(requested)
  }
  translate()
})()

// Ω.Ι shared session discovery; public service access remains unchanged.
(()=>{if(location.origin!=='https://rpcnode.ir'||document.querySelector('script[data-omega-iota-session]'))return;const s=document.createElement('script');s.src='/shared/iota-session.js?v=1';s.dataset.omegaIotaSession='1';s.defer=true;document.head.append(s)})();
