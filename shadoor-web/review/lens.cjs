const {chromium}=require('@playwright/test')
const sharp=require('sharp')
const {stripTypeScriptTypes}=require('node:module')
const fs=require('node:fs')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await b.newPage({viewport:{width:1200,height:675}})
 p.on('pageerror',console.error)
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,1000))})
 await p.route('**/*',async r=>{
  const path=new URL(r.request().url()).pathname
  if(path==='/')return r.fulfill({contentType:'text/html',body:`<style>body{margin:0;background:#191713}#frame{position:absolute;width:740px;height:608px;top:47px}canvas{position:absolute;width:1200px;height:675px;top:-47px}</style>
   <div id="frame"><div><canvas></canvas></div></div>
   <script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/":"/three/"}}</script>
   <script type="module">import {createScene} from '/scene';window.render=createScene(document.querySelector('canvas'),true)</script>`})
  if(['/scene','/courtyard','/options'].includes(path))return r.fulfill({contentType:'text/javascript',body:stripTypeScriptTypes(fs.readFileSync('src/components'+path+'.ts','utf8'))})
  if(path.startsWith('/three/'))return r.fulfill({path:'node_modules'+path,contentType:'text/javascript'})
  if(path.startsWith('/media/'))return r.fulfill({path:'public'+path})
  return r.abort()
 })
 await p.goto('http://127.0.0.1:3000/')
 await p.waitForFunction(()=>window.render)
 await p.waitForTimeout(600)
 for(const i of [1,26,38,44,52,68,69,85]){
  await p.evaluate(i=>window.render.draw({flight:i/100,roof:i===69?47:Math.min(100,47+Math.max(0,i-31)*1.52),place:0,finish:0,stage:true,elevation:.12,angle:-.24}),i)
  const shot=await p.screenshot({path:'../tmp/lens-'+i+'.jpg',quality:90})
  await sharp(shot).resize(600).toFile('../tmp/lens-small-'+i+'.jpg')
 }
 }finally{await b.close()}
})()

