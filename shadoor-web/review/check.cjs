const {chromium}=require('@playwright/test')
const sharp=require('sharp')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 for(const [width,height] of [[1440,850],[390,844],[320,640]]){
 const p=await b.newPage({viewport:{width,height},isMobile:width<600,hasTouch:width<600})
 p.on('pageerror',console.error)
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))})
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
 await p.locator('.pin .loaded,.pin .failed').first().waitFor({state:'attached',timeout:45000})
 const shots=await p.evaluate(()=>{
 const y=s=>document.querySelector(s).getBoundingClientRect().top+scrollY
 const m=y('#mechanism'),d=y('#design'),f=y('#factory'),e=y('#evening'),c=y('#contact'),h=innerHeight
 return {first:0,shade:y('#shade'),bridge:m*.82,start:m,parts:(m+d-h)*.5,join:d-h,design:d,fold:f-h*.48,factory:f,evening:e,night:c-h,contact:c}
 })
 console.log(width,shots)
 for(const [name,y] of Object.entries(shots)){
 if(width===320&&!['parts','design','first'].includes(name))continue
 await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y)
 await p.waitForTimeout(900)
 if(name==='parts') console.log(await p.locator('.pin .model').getAttribute('class'))
 const img=await p.screenshot({path:'review/v2-'+width+'-'+name+'.jpg',quality:84})
 await sharp(img).resize(width<600?245:575).toFile('../tmp/v2-'+width+'-'+name+'.jpg')
 }
 await p.locator('.splitChoices button').first().click()
 await p.locator('.splitChoices button').first().click()
 await p.evaluate(()=>scrollTo({top:document.querySelector('#design').getBoundingClientRect().top+scrollY,behavior:'instant'}))
 await p.waitForTimeout(1100)
 const img=await p.screenshot({path:'review/v2-'+width+'-custom.jpg',quality:84})
 await sharp(img).resize(width<600?245:575).toFile('../tmp/v2-'+width+'-custom.jpg')
 await p.close()
 }
 }finally{await b.close()}
})()


