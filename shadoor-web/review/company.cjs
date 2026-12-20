const {chromium}=require('@playwright/test')
const sharp=require('sharp')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 for(const [width,height] of [[1440,850],[390,844],[320,640]]){
 const p=await b.newPage({viewport:{width,height},isMobile:width<600,hasTouch:width<600})
 p.on('pageerror',console.error)
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,1000))})
 if(process.env.OFFLINE)await p.route('**/*',route=>{
   const url=new URL(route.request().url())
   const path=url.pathname
   if(path==='/icon.png')return route.fulfill({path:'src/app/icon.png'})
   if(path==='/')return route.fulfill({path:'.next/server/app/index.html'})
   if(path.startsWith('/_next/static/'))return route.fulfill({path:'.next/'+path.slice(7)})
   if(/^\/(media|fonts)\/|^\/wordmark-/.test(path))return route.fulfill({path:'public'+path})
   return route.abort()
 })
 await p.goto(process.env.SHADOOR_URL||'http://127.0.0.1:3000/',{timeout:120000})
 await p.waitForTimeout(1400)
 await p.locator('.hero .model.loaded').waitFor({timeout:30000})
 async function capture(name){
  await p.waitForTimeout(850)
  const id='company-'+width+'-'+name
  const buffer=await p.screenshot({path:'review/'+id+'.jpg',quality:90})
  await sharp(buffer).resize(width<600?272:740).toFile('../tmp/'+id+'.jpg')
  console.log(id,await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth))
 }
 async function jump(selector){
  await p.locator(selector).evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}))
 }
 await capture('home')
 await p.evaluate(()=>scrollTo({top:(document.getElementById('home').clientHeight-innerHeight)*.5,behavior:'instant'}))
 await capture('mid')
 await p.evaluate(()=>scrollTo({top:document.getElementById('home').clientHeight-innerHeight,behavior:'instant'}))
 await capture('shade')
 await jump('#design')
 await capture('gallery')
 await jump('#factory')
 await capture('factory')
 await jump('#contact')
 await capture('contact')
 await p.locator('.examples button').first().evaluate(el=>el.click())
 await p.locator('.designer .loaded').waitFor({timeout:30000})
 await jump('#customize')
 await capture('custom')
 const model=p.locator('.designer canvas')
 const box=await model.boundingBox(),x=box.x+box.width*.5,y=box.y+box.height*.45
 const before=await model.evaluate(c=>c.toDataURL('image/jpeg',.45))
 await p.mouse.move(x,y)
 await p.mouse.down()
 await p.mouse.move(x+72,y,{steps:4})
 await p.mouse.up()
 await p.waitForTimeout(540)
 const after=await model.evaluate(c=>c.toDataURL('image/jpeg',.45))
 if(before===after)throw Error('Drag did not change model')
 await p.locator('#roof').press('ArrowDown')
 if(await p.locator('#roof').inputValue()!=='99')throw Error('Roof range')
 await p.locator('header .price').click()
 await p.locator('dialog input[name=phone]').waitFor()
 await p.keyboard.press('Escape')
 console.log(width,'drag, range and quote ok')
 await p.close()
 }
 }finally{await b.close()}
})()
