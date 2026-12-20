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
 if(process.env.PATCH)await p.addStyleTag({path:'src/app/journey.css'})
 await p.waitForTimeout(1400)
 await p.locator('.pin .loaded,.pin .failed').first().waitFor({state:'attached',timeout:45000})

 console.log(width,await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,...['.hero','.pin','.pin .model'].map(s=>document.querySelector(s).getBoundingClientRect().toJSON())]))
 const span=await p.locator('#mechanism').evaluate(el=>el.getBoundingClientRect().top+scrollY)
 const capture=async (name)=>{
   const img=await p.screenshot({path:'review/court-'+width+'-'+name+'.jpg',quality:92,timeout:45000})
   await sharp(img).resize(width<600?245:560).toFile('../tmp/court-'+width+'-'+name+'.jpg')
 }
 for(const v of (process.env.PATCH?[0,34,68]:width===320?[0,68,100]:[0,7,13,26,34,41,48,55,68,85,93,100,122])){
   await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),span*v/100)
   await p.waitForTimeout(1000)
   await capture(v)
   if(v===68){
    await p.locator('.shadeText button').click()
    await p.waitForTimeout(1250)
    await capture('open')
    await p.locator('.shadeText button').click()
    await p.waitForTimeout(1000)
   }
 }
 console.log(width,'done')
 await p.close()
 }
 }finally{await b.close()}
})()

