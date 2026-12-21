import chromium from '@sparticuz/chromium'
import puppeteer from 'puppeteer-core'

const b=await puppeteer.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true})
const lab=process.argv[2]==='lab'
const root=lab?'https://omegashell.omegadn.ir/lab/phase03/':'https://omegashell.github.io/omega-phase03-preview/'
const p=await b.newPage()
p.setDefaultTimeout(12000)
p.on('pageerror',e=>console.log('JS',e.message.slice(0,90)))
try{
await p.goto(root+'theta/',{waitUntil:'domcontentloaded'})
if(lab&&await p.$('[name=username]')){
 const [user,pw]=[process.env.OMEGA_TEST_USER,process.env.OMEGA_TEST_PASSWORD]
 await p.type('[name=username]',user);await p.type('[name=password]',pw)
 await Promise.all([p.waitForNavigation({waitUntil:'domcontentloaded'}),p.click('button')])
 await p.goto(root+'theta/',{waitUntil:'domcontentloaded'})
}
await p.waitForSelector('omega-controls')
await p.evaluate(()=>{window.ui=document.querySelector('omega-controls').shadowRoot;document.querySelector('.hamburger').click()})
const panel=async id=>{
 await p.evaluate(id=>{const d=ui.getElementById(id);if(!d.open)d.querySelector('summary').click()},id)
 await p.waitForFunction(id=>ui.querySelector('#'+id+' section').childElementCount,{},id)
}
for(const width of [320,375,390,430,1280]){
 await p.setViewport({width,height:844})
 for(const lang of ['en','fa']){
 await panel('iota')
 await p.evaluate(lang=>{
 const s=ui.querySelector('[data-language]');s.value=lang;s.dispatchEvent(new Event('change'))
 ui.querySelector('#iota button').click()
 },lang)
 const check=await p.evaluate(lang=>{
 const d=ui.querySelector('dialog'),r=d.getBoundingClientRect(),rtl=lang==='fa'
 const errors=[]
 if(!d.open||!ui.querySelector('#iota').open||document.documentElement.dir!==(rtl?'rtl':'ltr')||Math.abs(rtl?innerWidth-r.right:r.left)>1||d.scrollWidth>d.clientWidth)errors.push('direction/overflow')
 for(const s of ui.querySelectorAll('summary')){
 const [a,b,c]=Array.from(s.children,x=>x.getBoundingClientRect())
 if(s.scrollWidth>s.clientWidth||(rtl?a.left<b.right||b.left-c.right<11.9:a.right>b.left||c.left-b.right<11.9))errors.push(s.parentNode.id)
 }
 return errors
 },lang)
 if(check.length||p.url()!==root+'theta/')throw Error(width+lang+JSON.stringify(check))
 await p.evaluate(()=>{ui.querySelector('#iota').open=false;ui.querySelector('dialog').scrollTop=0})
 const shot=async id=>{
 if(width===390&&!lab)await p.screenshot({path:'./'+lang+'-'+id+'.png',clip:await p.evaluate(()=>{const {x,y,width,height}=ui.querySelector('dialog').getBoundingClientRect();return {x,y,width,height}})})
 }
 await shot('menu')
 for(const id of ['ai','pi','xi','psi','theta','tau','phi','iota','mu','delta']){
 await panel(id)
 if(lab&&['ai','phi','iota'].includes(id))await p.waitForFunction(id=>ui.querySelector('#'+id+(id==='ai'?' select':' strong')),{},id)
 if(await p.evaluate(()=>ui.querySelector('dialog').scrollWidth>ui.querySelector('dialog').clientWidth))throw Error(id+' overflow')
 if(['ai','theta','phi','iota'].includes(id)){
 await p.evaluate(id=>ui.querySelector('#'+id+' summary').scrollIntoView({block:'center'}),id)
 await shot(id)
 }
 }
 console.log('PASS',width,lang)
 }
}
}finally{await b.close()}
