const {chromium}=require('@playwright/test')
const assert=require('node:assert')
const sharp=require('sharp')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 for(const [width,height] of [[390,844],[320,640],[430,932],[375,667],[760,1024],[1440,850]]){
 const phone=width<=760
 const p=await b.newPage({viewport:{width,height},isMobile:phone,hasTouch:phone})
 p.on('pageerror',err=>console.error(err.message))
 p.on('response',res=>{if(res.status()>=400)console.log(res.status(),res.url())})
 p.setDefaultTimeout(18000)
 await p.goto(process.env.SHADOOR_URL||'http://127.0.0.1:3000/',{timeout:80000})
 await p.waitForTimeout(1200)
 const locate=selector=>p.locator(selector)
 async function shot(key,target,ms=530){
  if(typeof target==='string')await locate(target).evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}))
  else if(typeof target==='number')await p.evaluate(f=>scrollTo({top:(document.getElementById('home').clientHeight-innerHeight)*f,behavior:'instant'}),target)
  if(key==='shade')await p.waitForFunction(()=>{const v=document.querySelector('.hero video');return v&&!v.seeking&&v.currentTime>3.18})
  await p.waitForTimeout(ms)
  const id='phone-'+width+'-'+key+'.jpg'
  const buf=await p.screenshot({path:'review/'+id,quality:93})
  await sharp(buf).resize(Math.min(width,870)).toFile('../tmp/'+id)
  const diff=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
  console.log(id,diff)
  assert(diff<=0)
 }
 await shot('home',0)
 if(width===390||width===320)await shot('shade',1,870)
 await shot('gallery','#design')
 if(phone&&width!==320&&width!==390) {await p.close();continue}
 await locate('.examples .create').click()
 await locate('.designer .loaded,.designer .failed').first().waitFor({timeout:38000})
 await shot('custom','#customize')
 if(phone){
  await locate('.toolBar button').nth(1).click()
  await shot('roof')
  await locate('.toolBar button').last().click()
  await shot('parts',undefined,1000)
  await locate('.toolBar button').first().click()
 }
 await locate('.controls .action').click()
 await shot('camera')
 await locate('input[type=file]:not([capture])').setInputFiles('public/media/dining.webp')
 await locate('dialog .loaded,dialog .failed').first().waitFor()
 await shot('preview')
 await p.keyboard.press('Escape')
 if(phone){
  await locate('.spaceTabs button').nth(1).click()
  await shot('cafe','#design',900)
  await locate('header .price').click()
  await shot('price')
 }
 await p.close()
 }
 }finally{await b.close()}
})()
