// Run from shadoor-web with node tools/descent.cjs. This renderer is never shipped to the browser.
const {chromium}=require('@playwright/test')
const fs=require('node:fs'),path=require('node:path')
const {execFileSync}=require('node:child_process')
const dir='../tmp/film12'
const ff=(...args)=>execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y',...args],{stdio:'inherit'})
const samples=96
async function render(){
 if(!process.argv.includes('--encode')){
 fs.mkdirSync(dir,{recursive:true})
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 const page=await browser.newPage()
 await page.evaluate(async sources=>{
  const [clean,seat,fabric]=await Promise.all(sources.map(async src=>{const im=new Image();im.src=src;await im.decode();return im}))
  const canvas=document.createElement('canvas')
  canvas.width=3344;canvas.height=1880
  const c=canvas.getContext('2d',{alpha:false})
  c.scale(2,2)
  c.imageSmoothingQuality='high'
  const mix=(a,b,t)=>a+(b-a)*t
  const at=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
  const smooth=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t))
  const offset=([x,y],dx,dy)=>[x+dx,y+dy]
  function gradient(a,b,colors){
   const g=c.createLinearGradient(...a,...b)
   colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
   return g
  }
  function poly(pts,fill){
   c.beginPath();for(const p of pts)c.lineTo(...p);c.closePath()
   c.fillStyle=fill;c.fill()
  }
  function line(a,b,width,color){
   c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  function post(a,b,w){
   const x=a[0]-w/2,y=a[1]
   c.fillStyle=gradient([x,y],[x+w,y],['#503622','#3a2416','#1c1009','#241509','#170e07'])
   c.fillRect(x,y,w,b-y);line([x,y],[x,b],1,'#c99762aa')
   line([x+w*.43,y],[x+w*.43,b],1,'#0e0805')
  }
  function rail(a,b,h){
   const d=offset(a,0,h),e=offset(b,0,h)
   poly([a,b,e,d],gradient(a,b,['#61402a','#20130c','#402c20','#1c110b']))
   line(d,e,h*.18,'#170e08');line(a,b,h*.19,'#785642');line(a,b,1.3,'#ebc195')
   line(offset(a,0,h*.14),offset(b,0,h*.14),1,'#ba906553')
  }
  // Masks are in the original 1672x941 photographic coordinate system.
  const sofa=new Path2D('M271 640L271 595L280 592L279 578L303 577L304 573L354 567L395 557L397 565L409 565L407 556L471 551L511 542L512 547L523 547L522 538L574 536L618 525L620 533L635 531L638 526L751 566L844 601Q850 602 848 612L847 661L898 687L898 726L1030 749L1100 870L1100 995L-200 995L-200 680L106 639L271 640Z')
  function cut(path,scale,sy,anchor,dy,shade){
   c.save()
   c.translate(532,anchor+dy);c.scale(scale,sy);c.translate(-532,-anchor)
   c.shadowColor='#210e07c7';c.shadowBlur=17*scale;c.shadowOffsetY=shade*scale
   c.fillStyle='#2c1e16';c.fill(path);c.shadowColor='transparent'
   c.clip(path);c.drawImage(seat,0,0);c.restore()
  }
  // A travelling fabric edge. The two rails have different projected speeds.
  // Interpolate both vanishing lines and solve each individual sagging bay.
  function canopy(a,b,d,e,t){
   const open=smooth((t-.015)/.71)
   const n=6
   const rear=at(a,b,mix(.574,1,open)),front=at(d,e,mix(.483,1,open))
   const below=smooth((t-.33)*4)
   const slack=(1-.47*open)*(1+t*.45)
   for(let i=0;i<n;i++){
    const u=i/n,v=(i+1)/n
    const l=at(a,rear,u),r=at(a,rear,v),f=at(d,front,u),g=at(d,front,v)
    const sag=(34-8*u)*slack
    const m=at(l,f,.5),k=at(r,g,.5)
    const dir=at(l,f,.6)
    const angle=Math.atan2(f[1]-l[1],f[0]-l[0])
    const shift=(k[0]-m[0])*Math.sin(angle)-(k[1]-m[1])*Math.cos(angle)
    const end=offset(dir,Math.sin(angle)*shift,-Math.cos(angle)*shift)
    const colors=['#ac7145','#c38753','#dfa468','#fbc98b','#ffdda8','#efc08a']
    c.beginPath();c.moveTo(...l);c.lineTo(...f)
    const q=offset(at(f,g,.5),0,sag*1.95)
    c.quadraticCurveTo(...q,...g);c.lineTo(...r)
    c.quadraticCurveTo(...offset(at(l,r,.5),0,sag*.85*below),...l)
    c.fillStyle=gradient(dir,end,colors);c.fill()
    c.save();c.clip()
    c.globalCompositeOperation='soft-light';c.globalAlpha=.25+.23*below
    c.drawImage(fabric,430+i*38,50,340,330,Math.min(l[0],f[0])-5,Math.min(l[1],g[1])-120,Math.abs(f[0]-r[0])+Math.abs(g[0]-l[0])+280,920)
    c.restore()
    if(f[1]>l[1]){
     c.save();c.globalAlpha=smooth((f[1]-l[1])/50)
     c.beginPath();c.moveTo(...f);c.quadraticCurveTo(...q,...g);c.lineTo(...f)
     c.fillStyle=gradient(f,offset(f,0,sag),['#8c4f23','#c98946','#ebb56e']);c.fill()
     line(f,g,4,'#744326');c.restore()
    }
    line(l,f,1.3+t*2,'#9b6338')
    line(offset(l,1,-1),offset(f,1,-1),1.2,'#fff0bb')
    if(i===n-1)line(r,g,4+t,'#894f23')
   }
   rail(front,e,26+19*t)
   rail(d,front,6+smooth(t*4)*12+13*t)
  }
  window.frame=raw=>{
   const t=raw
   const z=t/(1.56-.56*t)
   // The seating and tea service share one depth plane to keep contact shadows intact.
   const bg=1+.56*z
   c.drawImage(clean,532*(1-bg),0,1672*bg,941*bg)
   const plane=1/(1-.41*t)
   const near=1/(1-.65*t)
   const side=532
   const rearY=mix(348,190,z)
   const a=[side-495*plane,rearY],b=[side+123*plane,rearY-42*(1-z)]
   const frontY=mix(516,-354,t*(.72+.28*t))
   const d=[side-357*near,frontY],e=[side+482*near,frontY-128*(1-t)]
   post(a,641+150*z,22*plane);post(b,548+65*z,21*plane)
   rail(a,b,18*plane)
   const s=1/(1-.49*t)
   cut(sofa,s,1+.88*z,525,-91*z,8)
   // Light falloff carried by the leading edge of the awning.
   const edge=-470+1940*smooth((t-.04)/.96)
   c.save()
   const shade=c.createLinearGradient(edge,600,edge+100,556)
   shade.addColorStop(0,'#2b223052');shade.addColorStop(1,'#281d1600')
   c.fillStyle=shade
   c.globalCompositeOperation='multiply'
   c.beginPath();c.moveTo(0,425-60*z);c.lineTo(1550,503-60*z);c.lineTo(1900,1000);c.lineTo(0,1000);c.fill()
   c.restore()
   post(d,960,41*near);post(e,763+380*z,32*near)
   rail(a,d,25*plane);rail(b,e,22*plane)
   canopy(offset(a,9,0),b,offset(d,19*near,0),e,t)
   return canvas.toDataURL('image/jpeg',.98).split(',')[1]
  }
 },['Terrace','Open-court','Weave'].map(n=>'data:image/png;base64,'+fs.readFileSync('../Shadoor-UI/Art/'+n+'.png','base64')))
 const check=process.argv.includes('--check')
 for(let i=0;i<=samples;i++){
  if(check&&![0,4,14,30,44,55,72,96].includes(i))continue
  const bytes=Buffer.from(await page.evaluate(p=>window.frame(p),i/samples),'base64')
  const file=path.join(dir,String(i).padStart(3,'0')+'.jpg')
  fs.writeFileSync(file,bytes)
  if(check)await require('sharp')(bytes).resize(840).toFile('../tmp/shot-'+i+'.jpg')
 }
 if(check)return
 }finally{await browser.close()}
 }
 await require('sharp')(dir+'/000.jpg').resize(1672).webp({quality:93}).toFile('public/media/flight.webp')
 for(const [name,w,h,q] of [['flight',1672,940,20],['flight-small',884,940,21]]){
  ff('-framerate','30','-i',dir+'/%03d.jpg','-frames:v',String(samples+1),'-vf',(name==='flight-small'?'crop=1768:1880:224:0,':'')+'scale='+w+':'+h+':flags=lanczos,setsar=1,format=yuv420p','-an','-vcodec','libx264','-preset','fast','-crf',String(q),'-g','10','-bf','0','-movflags','+faststart','public/media/'+name+'.mp4')
 }
}
render().catch(e=>{console.error(e);process.exitCode=1})
