import * as T from 'three'
import {createCourt,flightCamera,grain} from './courtyard'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
import {colors, type Settings} from './options'

export type Pose = Settings & {
  split?:number; focus?:number; night?:number; angle?:number; elevation?:number;
  flight?:number; stage?:boolean; zoom?:number; isolated?:boolean; photo?:boolean; slide?:number; shift?:number
}
export function createScene(canvas:HTMLCanvasElement,withCourt=false,redraw=()=>{}) {
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'})
 const gl=renderer.getContext()
 const debug=gl.getExtension('WEBGL_debug_renderer_info')
 const weak=window.navigator.hardwareConcurrency<=4||/swiftshader|llvmpipe/i.test(String(gl.getParameter(debug?.UNMASKED_RENDERER_WEBGL??gl.RENDERER)))
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,weak?1:withCourt?1.35:1.55))
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=.93
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(32,1,.04,90)
 const env=new RoomEnvironment(), pm=new T.PMREMGenerator(renderer)
 const atlas=pm.fromScene(env,.04)
 scene.environment=atlas.texture
 env.dispose();pm.dispose()
 const structure=new T.Group(), tracks=new T.Group(), cloth=new T.Group(), floor=new T.Group()
 const spaces=Array.from({length:4},()=>new T.Group())
 scene.add(structure,tracks,cloth,floor,...spaces)
 const mat=(color:string,roughness=.65,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide})
 const alloy=mat('#392f23',.32,.68), edge=mat('#151412',.45,.56), brass=mat('#bd8134',.22,.84)
 const fabric=mat('#d7ba92',.94),trim=mat('#af9265'),linen=mat('#ebe0ca'),oak=mat('#75482b',.5),pillow=mat('#7d3023'),olive=mat('#686633'),stone=mat('#d1b894'),coffee=mat('#38210e'),lamp=mat('#ebc587')
 const textile=document.createElement('canvas');textile.width=textile.height=256
 const ctx=textile.getContext('2d')!
 ctx.fillStyle='#eee6d4';ctx.fillRect(0,0,256,256)
 for(let i=0;i<256;i+=2){ctx.fillStyle=i%4?'#ac9a7a':'#d7c6a9';ctx.fillRect(i,0,1,256);ctx.fillRect(0,i,256,1)}
 const weave=new T.CanvasTexture(textile);weave.wrapS=weave.wrapT=T.RepeatWrapping;weave.repeat.set(4,1)
 fabric.bumpMap=weave;fabric.bumpScale=.035;linen.bumpMap=weave;linen.bumpScale=.02
 // Woven cushion bands echo the diamond pattern of the courtyard upholstery.
 const swatch=document.createElement('canvas')
 swatch.width=swatch.height=256
 const loom=swatch.getContext('2d')!
 loom.fillStyle='#752b1c';loom.fillRect(0,0,256,256)
 for(let row=0;row<4;row++){
  const y=row*64
  for(const [i,tone] of ['#351d15','#e9c691','#351d15'].entries()){
   loom.fillStyle=tone;loom.fillRect(0,y+i*4,256,4)
  }
  for(let col=0;col<4;col++){
   loom.save();loom.translate(32+col*64,y+38);loom.rotate(Math.PI/4)
   for(const [i,tone] of ['#e5c290','#24150e','#b45930','#f4e3bf'].entries()){
    const r=17-4*i;loom.fillStyle=tone;loom.fillRect(-r,-r,r*2,r*2)
   }
   loom.restore()
  }
 }
 const sadu=new T.CanvasTexture(swatch)
 sadu.colorSpace=T.SRGBColorSpace
 pillow.map=sadu;pillow.color.set('#fff4dd')
 pillow.bumpMap=weave;pillow.bumpScale=.035
 const mesh=(g:T.Group,shape:T.BufferGeometry,m:T.Material,x:number,y:number,z:number)=>{
   const obj=new T.Mesh(shape,m);obj.position.set(x,y,z);obj.castShadow=obj.receiveShadow=true;g.add(obj);return obj
 }
 const cube=new T.BoxGeometry()
 const box=(g:T.Group,m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number,r=0)=>{
   const obj=mesh(g,r?new RoundedBoxGeometry(w,h,d,2,r):cube,m,x,y,z)
   if(!r)obj.scale.set(w,h,d)
   return obj
 }
 const cyl=(g:T.Group,m:T.Material,x:number,y:number,z:number,rad:number,h:number,base=rad)=>mesh(g,new T.CylinderGeometry(rad,base,h,32),m,x,y,z)
 const sides=[-1,1]
 for(const a of sides){
   for(const b of sides){
     const x=a*2.7,z=b*1.94
     box(structure,alloy,x,1.45,z,.144,2.9,.144,.008)
     box(structure,edge,x,.033,z,.163,.066,.163,.006)
     box(structure,brass,x,.081,z,.149,.019,.149)
     box(structure,alloy,x*1.026,1.45,z,.01,2.9,.025)
     box(structure,edge,x,2.914,z,.128,.045,.112)
     box(tracks,edge,x*.98,2.984,z,.112,.088,.106,.007)
   }
   box(structure,alloy,0,2.79,1.94*a,5.41,.2,.137,.009)
   box(structure,edge,0,2.87,2.011*a,5.325,.012,.008)
   box(structure,lamp,0,2.684,1.94*a,5.14,.015,.022)
   box(structure,alloy,2.7*a,2.795,0,.142,.19,3.8,.008)
   box(tracks,alloy,2.675*a,2.97,0,.097,.116,4.01,.006)
   box(tracks,edge,2.619*a,2.97,0,.024,.044,3.99)
   box(tracks,brass,2.613*a,2.981,0,.008,.01,3.98)
 }
 box(tracks,edge,0,2.961,-1.92,5.24,.105,.112,.009)
 const folds=10,segments=32
 const panel=new T.PlaneGeometry(5.2,1,3,segments)
 const strips:T.Mesh[]=[],ribs:T.Mesh[]=[]
 for(let i=0;i<folds;i++)strips.push(mesh(cloth,panel,fabric,0,3.066,0))
 for(let i=0;i<=folds;i++)ribs.push(box(cloth,i===folds?alloy:trim,0,3.057,0,5.235,i===folds?.095:.035,.04,.005))
 // A fixed length of fabric sags between successive moving ribs.
 function extend(amount:number){
   const pitch=.057+.333*amount/100
   const dip=.074+.125*Math.sqrt(Math.max(0,1-(pitch/.39)**2))
   const pos=panel.attributes.position
   for(let j=0;j<=segments;j++)for(let i=0;i<=3;i++){
     const v=j/segments
     pos.setY(j*4+i,-dip*Math.sin(v*Math.PI))
     pos.setZ(j*4+i,v*pitch)
   }
   pos.needsUpdate=true;panel.computeVertexNormals();panel.computeBoundingSphere()
   ribs.forEach((b,i)=>{b.position.z=-1.95+i*pitch;if(strips[i])strips[i].position.z=b.position.z})
 }
 const shade=new T.ShadowMaterial({opacity:.115})
 const ground=mesh(floor,new T.PlaneGeometry(40,40),shade,0,-.015,0)
 ground.castShadow=false;ground.rotation.x=-Math.PI/2
 const tile=mat('#dbbc99')
 const stoneMap=withCourt?grain():null,woodMap=withCourt?grain(true):null
 const courtyard=stoneMap?createCourt(scene,stoneMap,redraw):null
 if(stoneMap&&woodMap){
  tile.map=tile.bumpMap=stoneMap
  tile.bumpScale=.021
  oak.map=oak.bumpMap=woodMap
  oak.color.set('#aa7142');oak.bumpScale=.033
  linen.map=weave;linen.color.set('#fff4e0')
  fabric.map=weave;fabric.color.set('#ffda9d')
 }
 const deck=new T.Group();scene.add(deck)
 box(deck,tile,0,-.085,0,6.6,.15,5.2,.03)
 for(let i=-3;i<=3;i++)box(deck,trim,i*.9,-.009,0,.006,.003,5.19)
 for(let i=-2;i<=2;i++)box(deck,trim,0,-.009,i*.9,6.59,.003,.006)
 // Soft contact occlusion grounds the small objects even under the canopy.
 const contactMaps=[false,true].map(round=>{
  const c=document.createElement('canvas');c.width=c.height=128
  const context=c.getContext('2d')!
  const pixels=context.createImageData(128,128)
  for(let i=0;i<16384;i++){
   const x=Math.abs(i%128-63.5)/64,z=Math.abs(Math.floor(i/128)-63.5)/64
   const d=round?Math.hypot(x,z):Math.pow(x**6+z**6,1/6)
   pixels.data[i*4+3]=255*(1-T.MathUtils.smoothstep(d,.42,1))
  }
  context.putImageData(pixels,0,0)
  return new T.CanvasTexture(c)
 })
 const pad=new T.PlaneGeometry()
 const shadows=contactMaps.map(map=>new T.MeshBasicMaterial({color:'#200f06',map,transparent:true,opacity:.65,depthWrite:false}))
 function contact(g:T.Group,x:number,y:number,z:number,w:number,d:number,round=false){
  const spot=mesh(g,pad,shadows[Number(round)],x,y,z)
  spot.rotation.x=-Math.PI/2;spot.scale.set(w,d,1)
  spot.castShadow=spot.receiveShadow=false
 }
 const seam=mat('#d2b995',.9),cupGlaze=mat('#fff6de',.2)
 const cord=new T.CatmullRomCurve3([[-.39,-.25],[.39,-.25],[.43,-.2],[.43,.2],[.39,.25],[-.39,.25],[-.43,.2],[-.43,-.2]].map(([x,y])=>new T.Vector3(x,y,.072)),true,'catmullrom',.16)
 const piping=new T.TubeGeometry(cord,56,.006,5,true)
 function sofa(g:T.Group,x:number,z:number,n:number,rot=0){
   const seat=new T.Group();g.add(seat);seat.position.set(x,0,z);seat.rotation.y=rot
   contact(seat,0,-.006,.04,n*1.25,1.58)
   box(seat,oak,0,.11,0,n*.9-.04,.2,.8,.025)
   box(seat,linen,0,.53,-.39,n*.9,.77,.24,.055)
   for(let j=0;j<n;j++){
     const px=(j-(n-1)/2)*.9
     box(seat,linen,px,.31,.06,.896,.27,.87,.06)
     const back=box(seat,linen,px,.701,-.229,.888,.582,.27,.103)
     back.rotation.set(-.19-.018*(j%3),.015*Math.sin(j),.018*Math.cos(4*j))
     const trimLine=mesh(seat,piping,seam,px,.701,-.229)
     trimLine.rotation.copy(back.rotation)
     contact(seat,px,.446,-.16,1.16,.43)
   }
   for(const a of sides){
     if(n===2&&a===1)continue
     const p=box(seat,a===1?pillow:stone,a*(n*.45-.33),.65,.013,.475,.47,.19,.085)
     p.rotation.set(-.28,a*.26,a*.16)
     contact(seat,p.position.x,.448,.05,.72,.44)
   }
 }
 function cup(g:T.Group,x:number,y:number,z:number){
   cyl(g,cupGlaze,x,y+.015,z,.091,.012,.07)
   contact(g,x,y+.001,z,.24,.24,true)
   cyl(g,cupGlaze,x,y+.066,z,.056,.098,.035)
   for(const dy of [.099,.113])cyl(g,brass,x,y+dy,z,.057,.0035)
   cyl(g,coffee,x,y+.116,z,.047,.003)
 }
 function pot(g:T.Group,y:number){
   const shape=[[.09,.022],[.11,.02],[.13,.14],[.098,.22],[.061,.26],[.079,.32],[.1,.33],[.065,.369],[.018,.397],[.024,.44],[.009,.466],[.024,.484],[.012,.507],[0,.537]]
   mesh(g,new T.LatheGeometry(shape.map(([x,v])=>new T.Vector2(x,v)),36),brass,.1,y,0)
   const arc=(points:number[][],r:number)=>mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(([x,v])=>new T.Vector3(x,v,0))),18,r,10),brass,.1,y,0)
   arc([[.08,.305],[.19,.33],[.21,.23],[.12,.14]],.014)
   const spout=new T.CatmullRomCurve3([[-.068,.235],[-.14,.303],[-.205,.354],[-.296,.349]].map(([x,v])=>new T.Vector3(x,v,0)))
   const nozzle=new T.TubeGeometry(spout,22,1,16)
   const pos=nozzle.attributes.position
   for(let j=0;j<=22;j++){
    const center=spout.getPointAt(j/22)
    for(let i=0;i<=16;i++){
     const idx=j*17+i
     const v=new T.Vector3().fromBufferAttribute(pos,idx).sub(center).multiplyScalar(.012+.048*(1-j/22)**2).add(center)
     pos.setXYZ(idx,v.x,v.y,v.z)
    }
   }
   nozzle.computeVertexNormals()
   mesh(g,nozzle,brass,.1,y,0)
   for(const [h,r] of [[.032,.114],[.052,.119],[.235,.089],[.313,.083],[.34,.097],[.423,.025],[.026,.375]]){
    mesh(g,new T.TorusGeometry(r,.005,7,48),brass,r>.3?0:.1,y+h,0).rotation.x=Math.PI/2
   }
   contact(g,0,y-.004,0,.98,.98,true)
   contact(g,.1,y+.024,0,.39,.39,true)
   cyl(g,brass,0,y+.01,0,.38,.025)
   cup(g,-.16,y+.024,.16);cup(g,-.22,y+.024,-.05);cup(g,.052,y+.024,.243)
 }
 for(const [i,g] of spaces.entries()){
   if(i<2){
     sofa(g,0,-1.12,4);sofa(g,1.61,.268,2,-Math.PI/2)
     if(i===1)sofa(g,-1.87,.32,2,Math.PI/2)
     box(g,oak,0,.19,.34,1.58,.29,.88,.025);box(g,oak,0,.36,.34,1.7,.1,1,.022)
     contact(g,0,-.005,.34,2.41,1.59)
     const tray=new T.Group();tray.position.z=.34;g.add(tray);pot(tray,.417)
   }else{
     for(const side of sides){
       const x=side*1.26
       cyl(g,edge,x,.37,0,.065,.75)
       cyl(g,edge,x,.04,0,.35,.06)
       if(i===2)cyl(g,oak,x,.77,0,.597,.073)
       else box(g,oak,x,.77,0,1.46,.079,1.16,.05)
       for(const a of sides)for(const b of i===2?[0]:sides){
         const px=x+b*.39
         box(g,oak,px,.44,a*.94,.58,.1,.56,.035)
         box(g,olive,px,.52,a*.94,.55,.11,.52,.049)
         box(g,oak,px,.83,a*1.17,.57,.53,.069,.032).rotation.x=a*.12
         for(const l of sides)for(const j of sides)box(g,oak,px+.221*l,.218,a*.94+j*.221,.045,.44,.045)
         if(i===2)cup(g,px,.81,a*.35)
         else cyl(g,linen,px,.822,a*.32,.16,.03,.13)
       }
     }
   }
 }
 const sun=new T.DirectionalLight('#ffe3b3',3)
 sun.position.set(-3,7,-2);sun.castShadow=true;sun.shadow.mapSize.set(weak?768:1536,weak?768:1536)
 Object.assign(sun.shadow.camera,{left:-5,right:5,bottom:-5,top:5,near:.2,far:22});sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=.012;sun.shadow.bias=-.0002;sun.shadow.radius=3
 const light=new T.PointLight('#ffb761',0,8);light.position.set(0,2.45,.15);light.castShadow=false
 const rim=new T.DirectionalLight('#ffc480',0)
 rim.position.set(1,2,-5)
 const guides=new T.Group(),guideInk=new T.LineDashedMaterial({color:'#ffdf9f',dashSize:.07,gapSize:.056,transparent:true})
 guides.position.y=2.91
 for(const x of sides)for(const z of sides){
  const vertices=[0,1.76].map(y=>new T.Vector3(x*2.65,y,z*1.93))
  guides.add(new T.Line(new T.BufferGeometry().setFromPoints(vertices),guideInk).computeLineDistances())
 }
 scene.add(rim,guides)
 const sky=new T.HemisphereLight('#fff8e4','#ae9379',1)
 scene.add(sun,sky,light)
 let lastRoof=-1,previousSize='',lastShadow=''
 function draw({flight=1,stage=false,finish,place,roof,split=0,focus=-1,night=0,angle=-.52,elevation=.46,zoom=1,isolated=false,photo=false,slide=0,shift=0}:Pose){
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   if(previousSize!==w+'-'+h){renderer.setSize(w,h,false);previousSize=w+'-'+h}
   if(withCourt){
    renderer.shadowMap.autoUpdate=false
    const key=[roof,split,focus,place].join('/')
    renderer.shadowMap.needsUpdate=key!==lastShadow
    lastShadow=key
   }
   if(lastRoof!==roof){extend(roof);lastRoof=roof}
   if(stage){
    // Run the roof from left to right, like the opening photograph.
    tracks.rotation.y=cloth.rotation.y=Math.PI/2
    for(const g of [tracks,cloth])g.scale.set(1.94/2.7,1,2.7/1.94)
   }
   cloth.position.y=split*1.76
   tracks.position.y=split*split*.81
   structure.position.y=0
   alloy.color.set(colors[finish]);lamp.emissive.set('#ffbd61').multiplyScalar(5*night)
   // The terrace descends out of the sectional view before the rails lift.
   const lift=stage?T.MathUtils.smoothstep(split,0,.45):0
   const retract=1-lift
   deck.position.y=-lift*.45
   for(const g of spaces){
    g.scale.y=retract
    g.position.y=deck.position.y
   }
   deck.scale.set(retract,1,retract)
   for(const [j,g] of [cloth,tracks,structure].entries()){
    if(!stage||j===2)g.scale.setScalar(1)
    g.scale.multiplyScalar(1+(focus===j?.012:0)*split)
   }
   fabric.emissive.set('#ffc068').multiplyScalar(focus===0?.12*split:0)
   edge.emissive.set('#e5a753').multiplyScalar(focus===1?.4*split:0)
   alloy.emissive.set('#e8ac63').multiplyScalar(stage?.045+(focus===2?.21*split:0):0)
   shade.opacity=stage?.38:.115
   guides.visible=stage&&split>.01
   guideInk.opacity=.47*split
   guides.scale.y=split
   rim.intensity=stage?1.12*(1-night):0
   renderer.toneMappingExposure=stage?.78:.93
   spaces.forEach((g,i)=>g.visible=retract>.001&&!isolated&&i===Math.max(0,place))
   deck.visible=retract>.001&&!isolated;floor.visible=!photo
   scene.environmentIntensity=stage?.27-.21*night:.58-.42*night;light.intensity=night*16
   sky.intensity=stage?.68-.55*night:1.28-night*1.04;sky.color.set('#fff3dd').lerp(new T.Color('#6882ef'),night)
   sun.intensity=stage?2.16-2*night:2.7-2.36*night;sun.color.set('#ffe3bc').lerp(new T.Color('#7f9afa'),night)
   if(withCourt){
    sun.position.set(3.78,6,-2.45)
    sun.color.set('#ffcb80')
    sun.intensity=3.88
    sky.intensity=.57
    sky.color.set('#fff1db')
    rim.intensity=.31
    floor.visible=false
    scene.environmentIntensity=.16
    renderer.toneMappingExposure=.805
   }
   const aspect=w/h,dist=(isolated?12.9:14.1)*Math.max(1,1.23/aspect)/zoom
   const aim=new T.Vector3(0,1.12+split*.87,0)
   camera.aspect=aspect
   if(withCourt)flightCamera(camera,canvas,flight)
   else{
    camera.position.setFromSphericalCoords(dist,Math.PI/2-elevation,angle).add(aim)
    camera.lookAt(aim)
    camera.setViewOffset(w,h,-w*slide,-h*shift,w,h)
   }
   camera.updateProjectionMatrix()
   courtyard?.update(camera,flight,0,1)
   renderer.render(scene,camera)
   // Project the numbered callouts from the right post into the canvas plane.
   if(stage&&split>.45){
    const labels=canvas.parentElement!.style
    const heights=[3.06+cloth.position.y,2.97+tracks.position.y,1.66]
    heights.forEach((y,i)=>{
      const point=new T.Vector3(2.64,y,1.9).project(camera)
      labels.setProperty('--x'+i,(point.x+1)*50+'%')
      labels.setProperty('--y'+i,(1-point.y)*50+'%')
    })
   }
 }
 return {draw,dispose(){
  scene.traverse(o=>{if(o instanceof T.Mesh||o instanceof T.Line){o.geometry.dispose();o.material.dispose()}})
  contactMaps.forEach(t=>t.dispose())
  courtyard?.dispose();stoneMap?.dispose();woodMap?.dispose()
  sadu.dispose();weave.dispose();atlas.dispose();sun.shadow.dispose();renderer.dispose()
 }}
}








