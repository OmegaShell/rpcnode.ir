import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
;(async()=>{
const b=process.env.WEBKIT?await webkit.launch():await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try{
const p=await b.newPage()
const root='https://omegashell.github.io/omega-phase03-preview/'
p.on('pageerror',e=>console.log('ERR',e.message))
await p.route('**/*',async r=>{
 const url=r.request().url()
 if(!url.startsWith(root))return r.abort()
 return r.continue()
})
p.setDefaultTimeout(4000)
await p.goto(root)
await p.locator('.hamburger').click()
for(const width of [320,375,390,430,530,531,1280]){
 await p.setViewportSize({width,height:844})
 for(const lang of ['en','fa']){
 const errors=await p.evaluate(async lang=>{
 const ui=document.querySelector('omega-controls').shadowRoot,d=ui.querySelector('dialog')
 const open=async id=>{const el=ui.getElementById(id);if(!el.open)el.querySelector('summary').click();await new Promise(r=>setTimeout(r,25));return el}
 const io=await open('iota')
 const l=io.querySelector('select');l.value=lang;l.onchange()
 io.querySelector('button:not(.more)').click()
 const rtl=lang==='fa', fail=[]
 await document.fonts.ready
 if(!io.open||!d.open||Math.abs(d.getBoundingClientRect().left)>1||d.offsetWidth>=innerWidth/2||document.querySelector(".labline"))fail.push('edge')
 if(ui.querySelectorAll('details').length!==11||ui.querySelector('footer'))fail.push('rows')
 for(const el of ui.querySelectorAll('details')){
 await open(el.id)
 const s=el.querySelector('summary'),[a,b,c]=[...s.children].map(e=>e.getBoundingClientRect())
 if(getComputedStyle(s).fontWeight!=='450'||!document.fonts.check('450 13px OmegaMenu')||getComputedStyle(s.lastElementChild).whiteSpace!=='nowrap')fail.push('type-'+el.id)
 if((rtl?a.left<b.right:a.right>b.left)||(rtl?b.left-c.right:c.left-b.right)<11.9||Math.abs(b.top+b.bottom-c.top-c.bottom)>1||Math.abs(a.top+a.bottom-c.top-c.bottom)>1||s.lastElementChild.scrollWidth>s.lastElementChild.clientWidth||s.querySelector('bdi').scrollWidth>s.querySelector('bdi').clientWidth||d.scrollWidth>d.clientWidth||!s.querySelector('img').naturalWidth||!el.querySelector('section').children.length||el.querySelector('input')||s.querySelector('bdi').dir!=='ltr'||getComputedStyle(s.querySelector('bdi')).color!==getComputedStyle(s.querySelector('span')).color)fail.push(el.id)
 }
 if(parseFloat(getComputedStyle(ui.querySelector('#delta section a')).fontSize)>=parseFloat(getComputedStyle(ui.querySelector('#delta summary')).fontSize))fail.push('levels')
 if(!document.fonts.check('600 15px Comfortaa','Ω.Π')||!ui.querySelector('#delta a')||ui.querySelectorAll('#lab a').length!==2)fail.push('font/links')
 return fail
 },lang)
 console.log(width,lang,errors);assert.deepEqual(errors,[])
 for(const id of ['pi','xi','psi','theta','iota']){
   await p.locator('#'+id+' summary').click()
   await p.locator('#'+id+' .more').click()
   const rect=await p.locator('.preferences').boundingBox()
   assert(rect.width<width*.9 && rect.height<844*.8 && rect.x>0 && p.url()===root)
   await p.keyboard.press('Escape');await p.locator('.preferences').waitFor({state:'detached'})
   await p.locator('#'+id+'[open] .more').waitFor()
 }
 }
}
for(const [id,k,v] of [['pi','network','137'],['ai','enter','ctrl'],['theta','mask','hide'],['psi','zero','true'],['xi','format','json']]){
 await p.locator('#'+id+' summary').click()
 await p.locator('#pref-'+k).selectOption(v)
 await p.reload();await p.locator('.hamburger').click()
 await p.locator('#'+id+' summary').click()
 assert.equal(await p.locator('#pref-'+k).inputValue(),v)
 console.log('saved',id)
}
await p.goto(root+'pi/');assert.equal(await p.locator('#network').inputValue(),'137')
await p.goto(root+'settings.html?product=psi');assert.equal(await p.locator('.preferences #detail-zero').inputValue(),'true')
await p.locator('.preferences section button').click();assert.equal(await p.locator('.preferences #detail-zero').inputValue(),'false')
for(const id of ['theta','psi','xi']){
 await p.goto(root+id+'/');assert(await p.locator('[data-operations] input').count()>0)
}
console.log('PASS')
}finally{await b.close()}
})()