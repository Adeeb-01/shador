import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const mix=T.MathUtils.lerp

const V=T.Vector3

// Fixed seed keeps the stone, foliage and wood grain identical on every visit.
function seedRandom(seed:number){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}

export function grain(wood=false){
 const random=seedRandom(wood?18:171)
 const map=document.createElement('canvas')
 map.width=map.height=512
 const ctx=map.getContext('2d')!
 const pixels=ctx.createImageData(512,512)
 const layers=[4,8,16,32,64,128].map(n=>{
  const field=Float32Array.from({length:n*n},()=>random()-.5)
  return (x:number,y:number)=>{
   const u=x*n/512,v=y*n/512,i=Math.floor(u),j=Math.floor(v)
   const sample=(a:number,b:number)=>field[((b+n)%n)*n+(a+n)%n]
   return mix(mix(sample(i,j),sample(i+1,j),u-i),mix(sample(i,j+1),sample(i+1,j+1),u-i),v-j)
  }
 })
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){
  const p=(y*512+x)*4
  const vein=layers[0](x,y)*14+layers[1](x,y)*4
  const line=y+vein
  const grain=wood?Math.sin(line*1.6)*6+Math.sin(line*.35)*10+layers[5](x*.15,line)*36:0
  const v=211+vein+layers[2](x,y)*11+layers[3](x,y)*11+layers[4](x,y)*12+
   grain+(random()-.5)*24-(random()>.985?36:0)
  pixels.data[p]=v;pixels.data[p+1]=v;pixels.data[p+2]=v;pixels.data[p+3]=255
 }
 ctx.putImageData(pixels,0,0)
 const texture=new T.CanvasTexture(map)
 texture.wrapS=texture.wrapT=T.RepeatWrapping
 texture.colorSpace=T.SRGBColorSpace
 texture.anisotropy=4
 return texture
}

export function createCourt(scene:T.Scene,stone:T.Texture,redraw:()=>void){
 const random=seedRandom(71)
 const root=new T.Group()
 root.name='الحوش'
 scene.add(root)
 const materials:T.Material[]=[]
 const surface=(color:string,roughness=.88,metalness=0,texture?:T.Texture)=>{
  const m=new T.MeshStandardMaterial({color,roughness,metalness,map:texture??null,
   bumpMap:texture??null,bumpScale:.018,transparent:true})
  materials.push(m)
  return m
 }
 const shell=surface('#dbbc99',.82,0,stone),rim=surface('#f0d7ae',.73,0,stone)
 const grout=surface('#78624a'),earth=surface('#342216'),frame=surface('#2a2119',.32,.68)
 const glass=surface('#263030',.13,.77),bronze=surface('#d09758',.31,.62)
 const light=surface('#ffd687')
 light.emissive.set('#ffb961').multiplyScalar(3)
 // Batch static architectural parts by finish. The lights and shadows of the
 // moving canopy are evaluated against the same geometry as the near terrace.
 const batches=new Map<T.Material,T.BufferGeometry[]>()
 function slab(m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number){
  const list=batches.get(m)??[]
  list.push(new T.BoxGeometry(w,h,d).translate(x,y,z))
  batches.set(m,list)
 }
 slab(grout,0,-.32,0,17,.42,19)
 for(let row=0;row<16;row++)for(let col=0;col<10;col++){
  const x=-2.7+col*1.2,z=-8.99+row*1.14
  slab(shell,x,-.07,z,1.195,.106,1.134)
 }
 // Cantilevered villa, recessed glazing, bronze fins and a roof parapet.
 slab(shell,6,2.88,-1.6,4.1,5.8,12.4)
 slab(shell,3.98,5.83,-1.6,.38,.48,12.6)
 slab(rim,5.73,5.94,-1.6,3.75,.12,12.6)
 for(let j=0;j<7;j++){
  const z=-6.55+j*1.32
  slab(glass,3.91,2.12,z,.18,4.26,1.28)
  slab(frame,3.768,2.12,z-.645,.14,4.28,.052)
  slab(bronze,3.69,2.12,z-.66,.022,4.24,.022)
 }
 for(let j=0;j<18;j++)slab(frame,3.69,2.12,-6.8+j*.14,.22,4.24,.047)
 slab(rim,3.59,4.4,-1.71,1.22,.32,10.92)
 slab(light,3.43,4.23,-1.71,.045,.02,10.84)
 for(const z of [-5.9,3.25]){
  slab(grout,3.66,2.95,z,1.045,6,1.94)
  for(let j=0;j<10;j++)slab(shell,3.62,.288+.601*j,z,1.06,.596,1.96)
 }
 slab(shell,0,.38,-6.76,16,.82,.24)
 slab(rim,0,.81,-6.76,16.05,.08,.28)
 slab(shell,0,.3,8.48,17,.62,.22)
 slab(shell,-7.56,.31,0,.25,.68,17)
 // Recessed swimming pool with coping and steps on the western edge.
 slab(earth,-5.24,-.085,.1,3.83,.07,12.2)
 for(const x of [-3.35,-7.17])slab(rim,x,.013,.1,.19,.1,12.4)
 for(const z of [-6.03,6.23])slab(rim,-5.26,.013,z,3.82,.1,.2)
 for(let k=0;k<3;k++)slab(shell,-5.24,-.05-k*.02,5.9-k*.36,3.55,.09,.345)
 for(const x of [-3.07,3.02]){
  slab(earth,x,.071,-3.39,.52,.16,4.1)
  slab(rim,x,.063,-3.39,.56,.14,4.15)
 }
 slab(earth,0,.05,-4.32,6.8,.14,2.46)
 slab(rim,0,.095,-3.06,6.85,.21,.08)
 for(const x of [-2.7,-1.34,0,1.34,2.7]){
  slab(frame,x,.32,-3.24,.083,.46,.085)
  slab(light,x,.565,-3.24,.078,.069,.08)
 }
 for(const [m,shapes] of batches){
  const mesh=new T.Mesh(mergeGeometries(shapes),m)
  mesh.receiveShadow=true
  root.add(mesh)
  shapes.forEach(g=>g.dispose())
 }
 // Individual leaf blades follow an arched rachis. All leaves share a single
 // vertex-coloured mesh, including the sunlit edges of the olive trees.
 const vertices:number[]=[],tints:number[]=[]
 const sand=new T.Color('#8a603a')
 const leaf=(a:T.Vector3,b:T.Vector3,width:number,tint:T.Color,side:T.Vector3)=>{
  const mid=a.clone().lerp(b,.48)
  const l=mid.clone().addScaledVector(side,width)
  const r=mid.clone().addScaledVector(side,-width)
  mid.y+=width*.56
  for(const [i,p] of [a,l,mid,mid,l,b,a,mid,r,mid,b,r].entries()){
   vertices.push(p.x,p.y,p.z)
   const k=[.44,.85,1.05,1.05,.85,1.35,.44,1.05,.61,1.05,1.35,.61][i]
   tints.push(tint.r*k,tint.g*k,tint.b*k)
  }
 }
 const bark: T.BufferGeometry[]=[]
 const branch=(a:T.Vector3,b:T.Vector3,r:number,end:number)=>{
  const piece=new T.CylinderGeometry(end,r,a.distanceTo(b),7,1)
  const q=new T.Quaternion().setFromUnitVectors(new V(0,1,0),b.clone().sub(a).normalize())
  const mid=a.clone().lerp(b,.5)
  bark.push(piece.applyQuaternion(q).translate(mid.x,mid.y,mid.z))
 }
 function palm(x:number,z:number,h:number){
  const crown=new V(x+.15,h,z)
  branch(new V(x,0,z),crown,.19,.14)
  for(let j=0;j<32;j++){
   const yaw=j*2.4,dir=new V(Math.cos(yaw),0,Math.sin(yaw)),normal=new V(-dir.z,0,dir.x)
   const length=2.25+random()*1.08,slope=.6+j*.094
   let last=crown
   for(let i=1;i<=26;i++){
    const u=i/26
    const base=crown.clone().addScaledVector(dir,length*u)
    base.y+=u*(2.5-u*slope*1.4)
    branch(last,base,.027*(1-u)+.005,.027*(1-u))
    last=base
    if(i<3)continue
    for(const sign of [-1,1]){
     const point=base.clone().addScaledVector(normal,sign*(.1+.36*Math.sin(u*Math.PI)))
     point.addScaledVector(dir,.22+random()*.15);point.y-=.14+random()*.26
     leaf(base,point,.063,new T.Color('#536025').lerp(sand,random()*.32),dir)
    }
   }
  }
 }
 palm(-3.3,-4.06,4.04)
 palm(-5.4,-5.61,4.67)
 for(const [x,z,height] of [[-2.44,-4.76,2.33],[2.94,-2.62,2.05],[2.62,-5.6,1.87],[-3.04,-1.58,1.52]]){
  const fork=new V(x,.8,z)
  branch(new V(x-.12,0,z),fork,.116,.067)
  for(let i=0;i<32;i++){
   const a=random()*6.28,d=.21+random()*1.08
   const center=new V(x+d*Math.cos(a),height+random()*.8-.25*d,z+d*Math.sin(a))
   const joint=fork.clone().lerp(center,.32+random()*.42)
   joint.x+=random()*.36-.18
   branch(fork,joint,.018,.012);branch(joint,center,.018,.006)
   for(let n=0;n<42;n++){
    const u=random()*6.28
    const pt=center.clone().add(new V(random()-.5,random()-.5,random()-.5).multiplyScalar(.77))
    const tip=pt.clone().add(new V(.16*Math.sin(u),random()*.24-.07,.16*Math.cos(u)))
    leaf(pt,tip,.037,new T.Color('#394a21').lerp(new T.Color('#a6a354'),random()),new V(Math.cos(u),0,-Math.sin(u)))
   }
  }
 }
 for(let i=0;i<123;i++){
  const base=new V(random()*6.6-3.3,.12,-3.3-random()*2.2)
  if(i<34)base.set(i%2?-3:3,.12,-1.35-random()*3)
  const color=new T.Color('#293a19').lerp(new T.Color('#b08e42'),random()**3)
  for(let j=0;j<28;j++){
   const a=j*2.4,reach=.08+random()*.34
   const end=new V(Math.sin(a)*reach,.21+random()*.63,Math.cos(a)*reach).add(base)
   leaf(base,end,.025+random()*.041,color,new V(Math.cos(a),0,-Math.sin(a)))
  }
 }
 const foliage=new T.BufferGeometry()
 foliage.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 foliage.setAttribute('color',new T.Float32BufferAttribute(tints,3))
 foliage.computeVertexNormals()
 const green=surface('#ffffff')
 green.vertexColors=true;green.side=T.DoubleSide;green.forceSinglePass=true
 const grove=new T.Mesh(foliage,green)
 grove.castShadow=grove.receiveShadow=true
 const trunks=new T.Mesh(mergeGeometries(bark),surface('#694531',1,0,stone))
 trunks.castShadow=true;trunks.receiveShadow=true
 bark.forEach(g=>g.dispose())
 root.add(grove,trunks)
 const fade={value:1},night={value:0},travel={value:0}
 const water=new T.ShaderMaterial({
  transparent:true,uniforms:{fade,night,travel},
  vertexShader:'varying vec3 world;void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}',
  fragmentShader:`
   varying vec3 world;
   uniform float fade,night,travel;
   void main(){
    vec2 p=world.xz*vec2(17.,8.);
    float t=travel*5.;
    float wave=sin(p.x+sin(p.y*1.7+t)*2.)*cos(p.y*3.+t)+.5*sin(p.x*2.+p.y*4.+t);
    vec3 v=normalize(cameraPosition-world);
    float fresnel=pow(1.-v.y,3.);
    vec3 c=mix(vec3(.006,.078,.071),vec3(.62,.42,.23),fresnel*(.82+.27*wave));
    c+=vec3(.85,.57,.23)*pow(max(0.,wave*.68),8.);
    gl_FragColor=vec4(c*(1.-.72*night),fade);
    #include <colorspace_fragment>
   }`
 })
 const pool=new T.Mesh(new T.PlaneGeometry(3.66,12.08),water)
 pool.rotation.x=-Math.PI*.5;pool.position.set(-5.26,-.033,.1)
 root.add(pool)
 // Only the distant sea, skyline and sunset are sampled from the opening
 // plates. Rays depend on camera rotation, with no parallax at infinity.
 let alive=true
 const loader=new T.TextureLoader()
 const plate=(path:string)=>{
  const texture=loader.load('/media/'+path+'.webp',()=>{if(alive)redraw()})
  texture.colorSpace=T.SRGBColorSpace
  return texture
 }
 const day=plate('kuwait'),dusk=plate('dusk')
 // Reflect a strip of the opposite garden across the full run of glazing.
 glass.onBeforeCompile=shader=>{
  shader.uniforms.viewDay={value:day}
  shader.uniforms.viewDusk={value:dusk}
  shader.uniforms.evening=night
  shader.vertexShader='varying vec3 wallPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nwallPoint=(modelMatrix*vec4(position,1.)).xyz;')
  shader.fragmentShader='varying vec3 wallPoint;uniform sampler2D viewDay,viewDusk;uniform float evening;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
   vec3 ray=normalize(wallPoint-cameraPosition);
   vec2 uv=vec2(.24-.24*ray.z,.742+.091*ray.y);
   vec3 garden=mix(texture2D(viewDay,uv).rgb,texture2D(viewDusk,uv).rgb,evening);
   totalEmissiveRadiance+=garden*vec3(.27,.29,.26)*(.3+.7*pow(1.-abs(ray.x),2.));
  `)
 }
 const skyMat=new T.ShaderMaterial({
  side:T.BackSide,transparent:true,depthWrite:false,
  uniforms:{day:{value:day},dusk:{value:dusk},night,fade},
  vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`
   varying vec3 ray;
   uniform sampler2D day,dusk;
   uniform float night,fade;
   void main(){
    vec3 v=normalize(ray);
    vec2 uv=vec2(.29+atan(v.x,-v.z)*.62+cameraPosition.x*.06,.737+asin(v.y)*1.055+(cameraPosition.y-1.1)*.059);
    float m=smoothstep(.152,.237,uv.x)*(1.-smoothstep(.47,.495,uv.x))*smoothstep(.67,.698,uv.y)*(1.-smoothstep(.90,.998,uv.y));
    vec3 image=mix(texture2D(day,uv).rgb,texture2D(dusk,uv).rgb,night);
    vec3 horizon=mix(vec3(1.,.51,.19),vec3(.16,.069,.081),night);
    vec3 zenith=mix(vec3(.51,.57,.64),vec3(.009,.027,.099),night);
    vec3 sky=mix(horizon,zenith,smoothstep(.0,.54,v.y));
    sky=mix(sky,vec3(.13,.072,.022)*(1.-night*.88),1.-smoothstep(.58,.68,uv.y));
    float sun=length((uv-vec2(.279,.819))*vec2(1.77,1.));
    vec3 shine=vec3(1.,.51,.06)*.003/(.003+sun*sun)*(1.-night);
    gl_FragColor=vec4(mix(sky,image,m)+shine,fade);
    #include <colorspace_fragment>
   }`
 })
 const dome=new T.Mesh(new T.SphereGeometry(58,36,22),skyMat)
 dome.renderOrder=-10
 root.add(dome)
 return {
  update(camera:T.Camera,p:number,dark:number,opacity:number){
   root.visible=opacity>.001
   if(!root.visible)return
   dome.position.copy(camera.position)
   fade.value=opacity;night.value=dark;travel.value=p
   for(const material of materials)material.opacity=opacity
  },
  dispose(){alive=false;day.dispose();dusk.dispose()}
 }
}



// Start in the photographic crop, stay outside the front beam until
// the lens is below it, and stop at the seating area without a return flight.
const path=new T.CatmullRomCurve3([
 new V(-4.35,5.25,9),new V(-3.76,4.92,8.24),new V(-2.66,4.12,7.06),
 new V(-1.68,3.01,5.59),new V(-.95,2.1,4.17),new V(-.55,1.56,3.05),
 new V(-.34,1.27,2.22)
])
export function flightCamera(camera:T.PerspectiveCamera,canvas:HTMLCanvasElement,p:number){
 const w=canvas.clientWidth,h=canvas.clientHeight,portrait=w<=900
 const u=T.MathUtils.smoothstep(p,.12,1)
 const eye=path.getPointAt(u)
 if(portrait)eye.z+=.58*Math.sin(Math.PI*u)
 camera.position.copy(eye)
 const plateWidth=portrait?Math.max(w,1.13*h):Math.max(w,h*1.777)
 const x=portrait?.31*w:.6*w-.298*plateWidth
 const y=portrait?h-.287*plateWidth:h*.49
 const cx=mix(x,w*(portrait?.5:.335),u)
 const cy=mix(y,h*(portrait?.67:.53),u)
 const f=mix(plateWidth*.905,h*(portrait?.69:1.04),u)
 camera.fov=2*Math.atan(h/(2*f))*180/Math.PI
 camera.lookAt(0,mix(2.4,portrait?1.04:.8,u),.22*u)
 camera.setViewOffset(w,h,w/2-cx,h/2-cy,w,h)
}
