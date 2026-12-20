'use client'

import {useEffect,useRef,useState,type ReactNode} from 'react'
import {usePlayback} from './mobile'
import {useOverride} from './motion'
import Model from './Model'
import Icon from './Symbol'
import {colors,finishes,parts,spaces,type Settings} from './options'

const examples=[
 {id:0,name:'البيوت والديوانيات',image:'garden-hero-1774',line:'مدّ السقف وقت الشمس وافتحه وقت السمر.'},
 {id:2,name:'المقاهي',image:'cafe-terrace-1536',line:'ظلّ لطاولات التراس وإطلالة مفتوحة.'},
 {id:3,name:'المطاعم',image:'dining',line:'سقف متحرّك يجمع طاولاتك في الهواء الطلق.'}
]

const detailsList=[
 ['القماش','weave','مع كل طيّة، يتغيّر الضوء اللي يوصل لجلستك.'],
 ['الألمنيوم','joint','يلتقي العمود بالعارضة عند الزاوية، ويمتدّ المسار على طول الهيكل.'],
 ['حركة السقف','track','بالريموت تتحكّم بامتداد القماش على المسارين الجانبيين.'],
 ['إضاءة المساء','dusk','مع غياب الشمس، شوف شلون يغيّر الضوء جوّ الجلسة.']
]

// Short, muted clips play once when in view. Keep the still on reduced motion.
function Film({name,poster}:{name:string;poster:string}){
 const ref=useRef<HTMLVideoElement>(null)
 const playback=usePlayback()
 useEffect(()=>{
  const el=ref.current!
  if(playback!=='full')return
  let inside=false
  const sync=()=>{
   if(!inside||document.hidden||el.ended){el.pause();return}
   el.play().catch(()=>{})
  }
  const watch=new IntersectionObserver(([entry])=>{inside=entry.intersectionRatio>=.3;sync()},{threshold:.3})
  watch.observe(el)
  document.addEventListener('visibilitychange',sync)
  return ()=>{watch.disconnect();el.pause();document.removeEventListener('visibilitychange',sync)}
 },[playback])
 const [playing,setPlaying]=useState(false)
 function playOnce(){
  const el=ref.current!
  if(!el.hasAttribute('src'))el.src='/media/'+name+'.mp4'
  el.play().catch(()=>setPlaying(false))
 }
 return <>
 <video ref={ref} aria-hidden="true" muted playsInline preload="none"
  onPlaying={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onEnded={()=>setPlaying(false)}
  poster={'/media/'+poster+'.webp'} src={playback==='full'?'/media/'+name+'.mp4':undefined}/>
 {name==='track'&&playback!=='full'&&!playing&&<button className="playTrack" onClick={playOnce}><Icon name="play"/>شاهد حركة السقف</button>}
 </>
}

function Craft({name,start}:{name:string;start:()=>void}){
 const [active,setActive]=useState(0)
 const [,asset,desc]=detailsList[active]
 return <section id="craft" className="craft" aria-labelledby="craftTitle">
  <div className="macro" key={asset}>
   {asset==='track'?<Film name="track" poster="flight"/>:<picture><source media="(max-width:760px)" srcSet={'/media/mobile/'+asset+'.webp'}/><img loading="lazy" src={'/media/'+asset+'.webp'} alt=""/></picture>}
  </div>
  <div className="craftCopy">
   <h2 id="craftTitle">التفاصيل<br/><em>تصنع الفرق</em></h2>
   <div className="materials" role="group" aria-label="تفاصيل المظلّة">
    {detailsList.map(([title],i)=><button key={title} aria-pressed={i===active} onClick={()=>setActive(i)}>{title}</button>)}
   </div>
   <p aria-live="polite">{desc}</p>
   <button className="textlink tryDesign" onClick={start}>صمّم مظلّتك <span>· {name}</span><Icon name="arrow"/></button>
   <small>الصور للتوضيح، والتفاصيل تختلف حسب التصميم.</small>
  </div>
 </section>
}
type Props={
 data:Settings
 update:(patch:Partial<Settings>)=>void
 preview:string
 launch:()=>void
 sound:ReactNode
}

export function Journey(props:Props){
 const {data,update}=props
 const panel=useRef<HTMLDivElement>(null)
 const [details,setDetails]=useState(false)
 const [openCount,reopen]=useState(0)
 const [selection,select]=useState<number|null>(null)
 const selected=selection??(data.place>=2?data.place:0)
 const current=examples.find(item=>item.id===selected)!
 const strip=useRef<HTMLDivElement>(null)
 // Use actual centres so RTL doesn't depend on a particular scrollLeft convention.
 function showSpace(id:number){
  const el=strip.current!
  const card=el.children[examples.findIndex(space=>space.id===id)]
  if(!card||el.scrollWidth<=el.clientWidth)return
  const frame=el.getBoundingClientRect(),box=card.getBoundingClientRect()
  // A tab selects its destination immediately, even when skipping the middle slide.
  el.scrollTo({left:el.scrollLeft+box.left+box.width/2-frame.left-frame.width/2,behavior:'instant'})
  select(id)
 }
 useEffect(()=>{
  if(selection===null&&data.place>=2)showSpace(selected)
 },[selection,selected,data.place])
 useEffect(()=>{
  const media=matchMedia('(max-width:760px)')
  const sync=()=>{if(media.matches)showSpace(selected)}
  media.addEventListener('change',sync)
  return ()=>media.removeEventListener('change',sync)
 },[selected])
 function followSwipe(){
  const el=strip.current!
  if(el.scrollWidth<=el.clientWidth)return
  const rect=el.getBoundingClientRect(),mid=rect.left+rect.width/2
  for(const [index,card] of Array.from(el.children).entries()){
   const box=card.getBoundingClientRect()
   if(Math.abs(box.left+box.width/2-mid)<box.width*.36){
    select(examples[index].id)
    break
   }
  }
 }
 function choose(){
  reopen(n=>n+1)
  setDetails(false)
  if(selected!==data.place&&!(selected===0&&data.place===1))update({place:selected})
  requestAnimationFrame(()=>{
    panel.current?.focus({preventScroll:true})
    panel.current?.scrollIntoView({block:'start'})
  })
 }
 return <>
  <section id="design" className="collection" aria-labelledby="galleryTitle">
   <div className="intro">
    <h2 id="galleryTitle">وين تبي <em>الظلّ؟</em></h2>
    <p>اختر مساحتك وجرّب المظلّة على صورتك.</p>
   </div>
   <div className="spaceTabs" role="group" aria-label="اختر المساحة">
    {examples.map(({id,name})=><button key={id} aria-label={'عرض '+name} aria-pressed={selected===id}
     onClick={()=>showSpace(id)}>{name}</button>)}
   </div>
   <div className="examples" ref={strip} onScroll={followSwipe}>
    {examples.map(({id,name,image,line})=>{
     const large=selected===id
     return <button type="button" key={id} onClick={()=>{
        if(large)choose()
        else if(strip.current!.scrollWidth>strip.current!.clientWidth)showSpace(id)
        else select(id)
       }}
       aria-label={large?name+'، صمّم مظلّتك':name} aria-pressed={large}>
       <picture>
        <source media="(max-width:760px)" srcSet={'/media/mobile/'+image+'.webp'}/>
        <img loading="lazy" src={'/media/'+image+'.webp'} alt=""/>
       </picture>
       <span className="caption"><span>{name}{large&&<small>{line}</small>}</span>
        {large?<span className="create">صمّم مظلّتك <Icon name="arrow" size={18}/></span>:<i><Icon name="plus"/></i>}
       </span>
     </button>
    })}
   </div>
   <div className="galleryNote"><small>صور توضيحية للمساحات</small>
    <div className="pageMarks" aria-hidden="true">{examples.map(({id})=><i key={id} className={id===selected?'current':''}/>)}</div>
   </div>
  </section>
  <Craft name={current.name} start={choose}/>
  {data.place>=0&&<div id="customize" className="designer" ref={panel} tabIndex={-1} role="region" aria-label="تخصيص المظلة">
   <Designer {...props} openCount={openCount} details={details} setDetails={setDetails}/>
  </div>}
 </>
}

function Designer({data,update,preview,launch,sound,details,setDetails,openCount}:Props&{openCount:number;details:boolean;setDetails:(v:boolean)=>void}){
 const {place,finish,roof}=data
 const [angle,turn]=useState(-.52)
 const [tool,setTool]=useState<'finish'|'roof'>('finish')
 const [folded,fold]=useState(false)
 const grab=useRef<number|null>(null)
 const activeTool=details?'parts':tool
 function openTool(next:'finish'|'roof'|'parts'){
  fold(false)
  if(next!=='parts')setTool(next)
  setDetails(next==='parts')
 }
 useEffect(()=>{fold(false);setTool('finish')},[place,openCount])
 const drag=useRef({x:0,angle:0})
 const [sliding,slide]=useState(false)
 const [selected,select]=useState(0)
 const [evening,setEvening]=useState(false)
 const night=useOverride(0,evening?1:0)
 const split=useOverride(0,details?1:0)
 const canopy=useOverride(roof,sliding?null:roof)
 const offset=angle+.52
 return <>
  <div className="row designTitle">
   <h3>{spaces[place]}</h3>
   <a className="textlink" href="#design">غيّر المكان <Icon name="left" size={18}/></a>
  </div>
  <div className="designModel" style={{'--night':night} as React.CSSProperties}>
   <div className={details?undefined:"spin"} onPointerDown={e=>{
    if(details||e.button!==0||!e.isPrimary)return
    drag.current={x:e.clientX,angle}
    e.currentTarget.setPointerCapture(e.pointerId)
   }} onPointerMove={e=>{
    if(e.currentTarget.hasPointerCapture(e.pointerId))
     turn(drag.current.angle-(e.clientX-drag.current.x)*.012)
   }}>
    <Model pose={{place,finish,roof:canopy,stage:true,split,focus:details?selected:-1,night,
     angle:angle-Math.atan2(Math.sin(offset),Math.cos(offset))*split,elevation:.42,zoom:1-.09*split}}/>
   </div>
   <div className="rotator">
    {!details&&<>
     <button aria-label="دوران يمين" onClick={()=>turn(angle+Math.PI/6)}><Icon name="right"/></button>
     <button aria-label="دوران يسار" onClick={()=>turn(angle-Math.PI/6)}><Icon name="left"/></button>
    </>}
    <button aria-pressed={evening} onClick={()=>setEvening(!evening)}><Icon name={evening?'sun':'moon'} size={18}/>{evening?'النهار':'المساء'}</button>
    {sound}
   </div>
  </div>
  <div className={'controls'+(folded?' folded':'')} data-tool={activeTool}>
   <button type="button" className="sheetPull" aria-expanded={!folded}
     aria-label={folded?'إظهار أدوات التخصيص':'طي أدوات التخصيص'}
     onPointerDown={e=>{grab.current=e.clientY;e.currentTarget.setPointerCapture(e.pointerId)}}
     onPointerUp={e=>{
      if(grab.current!==null&&Math.abs(e.clientY-grab.current)>15){
       fold(e.clientY>grab.current)
       grab.current=null
      }
     }}
     onPointerCancel={()=>grab.current=null}
     onClick={e=>{if(!e.detail||grab.current!==null)fold(!folded);grab.current=null}}/>
   <div className="toolBar" role="group" aria-label="أدوات التخصيص">
    <button aria-pressed={!folded&&activeTool==='finish'} onClick={()=>openTool('finish')}><Icon name="palette"/>الهيكل</button>
    <button aria-pressed={!folded&&activeTool==='roof'} onClick={()=>openTool('roof')}><Icon name="canopy"/>السقف</button>
    <button aria-label="مكوّنات المظلة" aria-pressed={!folded&&details} onClick={()=>openTool('parts')}><Icon name="cube"/>المكوّنات</button>
   </div>
   {details?<div className="partList">{parts.map(([name,desc],i)=><div key={name}>
    <button aria-expanded={selected===i} onClick={()=>select(selected===i?-1:i)}><b>0{i+1}</b>{name}<Icon name={selected===i?'minus':'plus'}/></button>
    {selected===i&&<p>{desc}</p>}
   </div>)}</div>:<>
    <div className="finishOptions">
    {place<2&&<div className="homeTypes">{[0,1].map(id=><button key={id} aria-pressed={place===id} onClick={()=>{if(place!==id)update({place:id})}}>{spaces[id]}</button>)}</div>}
    <div className="row">لون الهيكل <span>{finishes[finish]}</span></div>
    <div className="swatches">{colors.map((c,i)=><button key={c} aria-label={finishes[i]} aria-pressed={finish===i} style={{background:c,color:i===2?'black':'white'}} onClick={()=>update({finish:i})}>{finish===i&&<Icon name="ok"/>}</button>)}</div>
    </div>
    <div className="roofOptions">
    <label className="row" htmlFor="roof">امتداد السقف <span dir="ltr">{roof}%</span></label>
    <input id="roof" aria-label="امتداد السقف" type="range" min="0" max="100" value={roof} onChange={e=>{slide(true);update({roof:+e.target.value})}}/>
    <div className="presets">{['مطوي','منتصف','ممدود'].map((l,i)=><button key={l} onClick={()=>{slide(false);update({roof:i*50})}}>{l}</button>)}</div>
    </div>
    <button className="action" onClick={launch}>{preview?'عدّل المعاينة':'جرّبها على صورة'}<Icon name="photo"/></button>
   </>}
   <button className="textlink" aria-expanded={details} onClick={()=>setDetails(!details)}><Icon name="cube"/>{details?'العودة للتصميم':'مكوّنات المظلة'}</button>
  </div>
 </>
}

export function Factory({play}:{play:()=>void}){
 return <section id="factory" className="factory" aria-labelledby="factoryTitle">
  <Film name="workroom" poster="workroom"/>
  <div className="factoryCopy">
   <h2 id="factoryTitle">من مصنعنا في الري،<br/><em>إلى بيتك.</em></h2>
   <p>هني نقصّ الألمنيوم ونجهّز القماش ونجمع أجزاء مظلّتك على مقاس مساحتك.</p>
   <button className="textlink" onClick={play}><i><Icon name="play" size={18}/></i>شاهد جولة المصنع <b dir="ltr">00:52</b></button>
  </div>
 </section>
}
