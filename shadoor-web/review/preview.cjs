const {chromium}=require('@playwright/test')
const sharp=require('sharp')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 for(const [width,height] of [[1088,640]]){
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
 const now=Date.now()
 await p.clock.install({time:new Date(now)})
 await p.goto(process.env.SHADOOR_URL||'http://127.0.0.1:3000/',{timeout:120000})
 if(process.env.PATCH)await p.addStyleTag({path:'src/app/journey.css'})
 await p.waitForTimeout(1400)
 await p.locator('.pin .loaded,.pin .failed').first().waitFor({state:'attached',timeout:45000})


 await p.clock.pauseAt(new Date(now+240000))
 const total=await p.locator('#mechanism').evaluate(el=>el.getBoundingClientRect().top+scrollY)
 const dir='../tmp/court-film';require('node:fs').mkdirSync(dir,{recursive:true})
 const curve=[[0,0],[16,0],[53,.162],[86,.31],[122,.51],[162,.674],[190,.68],[234,.93],[258,1.22],[279,1.22]]
 for(let i=0;i<280;i++){
  const n=curve.findIndex(([k])=>k>=i)
  const [a,y]=curve[Math.max(0,n-1)], [b,z]=curve[n]
  const pos=y+(z-y)*(i-a)/Math.max(1,b-a)
  await p.evaluate(v=>scrollTo({top:v,behavior:'instant'}),total*pos)
  await p.clock.fastForward(50)
  await p.clock.fastForward(50)
  const shot=await p.screenshot({type:'jpeg',quality:92,timeout:30000})
  if(i%20===0){
   console.log(i,await p.locator('.hero').getAttribute('style'))
   await sharp(shot).resize(480).toFile('../tmp/take-'+i+'.jpg')
  }
  require('node:fs').writeFileSync(dir+'/'+String(i).padStart(3,'0')+'.jpg',shot)
 }
 }
 }finally{await b.close()}
})()

