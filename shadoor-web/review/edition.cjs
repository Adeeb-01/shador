const {chromium}=require('@playwright/test')
const sharp=require('sharp')
const assert=require('node:assert')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 for(const [width,height] of [[1440,850],[390,844],[320,640],[768,1024],[1024,700]]){
 const p=await b.newPage({viewport:{width,height},isMobile:width<600,hasTouch:width<600})
 p.on('pageerror',console.error)
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,250))})
 await p.goto(process.env.SHADOOR_URL||'http://127.0.0.1:3000/',{timeout:50000})
 if(process.env.PATCH)await p.addStyleTag({path:'src/app/journey.css'})
 const film=p.locator('.hero video')
 await film.waitFor()
 await p.waitForFunction(()=>document.querySelector('.hero video')?.readyState>=2)
 await p.waitForTimeout(1000)
 const total=await p.locator('#home').evaluate(el=>el.clientHeight-innerHeight)
 async function shot(key,target,ms=730){
  if(typeof target==='string')await p.locator(target).evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}))
  else await p.evaluate(top=>scrollTo({top,behavior:'instant'}),target*total)
  await p.waitForTimeout(ms)
  const id='edition-'+width+'-'+key+'.jpg'
  const buf=await p.screenshot({path:'review/'+id,quality:93})
  await sharp(buf).resize(Math.min(width,870)).toFile('../tmp/'+id)
  const diff=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
  console.log(id,diff,await film.evaluate(v=>v.currentTime))
  assert(diff<=0)
 }
 await shot('home',0)
 if(width===1440||width===390)await shot('mid',.5)
 await shot('shade',1)
 await shot('gallery','#design')
 await shot('craft','#craft')
 if(width===1440||width===390){
  await shot('factory','#factory',1600)
  await shot('dusk','#contact',2400)
  await p.locator('.examples .create').click()
  await p.locator('.designer .loaded,.designer .failed').first().waitFor({timeout:30000})
  await shot('custom','#customize')
 }
 await p.close()
 }
 }finally{await b.close()}
})()
