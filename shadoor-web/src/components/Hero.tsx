'use client'

import {useEffect,useRef,useState} from 'react'
import {useShot} from './motion'
import {usePlayback} from './mobile'
import Icon from './Symbol'

function Flight({progress,compact,light}:{progress:number;compact:boolean;light:boolean}){
 const video=useRef<HTMLVideoElement>(null)
 const target=useRef(0)
 const [visible,show]=useState(false)
 const source='/media/'+(light?'mobile/':'')+(compact?'flight-small.mp4':'flight.mp4')
 useEffect(()=>{
  const el=video.current
  if(!el)return
  // Some static hosts ignore byte ranges. A local blob keeps all 97 frames seekable.
  const controller=new AbortController()
  let objectUrl:string|undefined
  async function load(player:HTMLVideoElement){
   try{
    const response=await fetch(source,{signal:controller.signal,priority:'high'})
    if(!response.ok)throw new Error('Film unavailable')
    const film=await response.blob()
    if(controller.signal.aborted)return
    objectUrl=URL.createObjectURL(film)
    player.src=objectUrl
   }catch{
    if(!controller.signal.aborted)player.src=source
   }
  }
  void load(el)
  return ()=>{
   controller.abort()
   el.removeAttribute('src')
   el.load()
   if(objectUrl)URL.revokeObjectURL(objectUrl)
  }
 },[source])
 // Complete one decode before seeking again, keeping only the latest scroll position.
 function seek(){
  const el=video.current
  if(!el||el.seeking||el.readyState<2||!Number.isFinite(el.duration))return
  const time=Math.min(target.current,el.duration-.02)
  if(Math.abs(time-el.currentTime)>.01)el.currentTime=time
 }
 useEffect(()=>{
  target.current=Math.round(progress*96)/30
  seek()
 },[progress])
 return <video ref={video} className={compact?'portraitFilm':''} muted playsInline preload="auto"
   aria-hidden="true" tabIndex={-1} style={{opacity:visible?1:0}}
   onLoadedData={()=>{show(true);seek()}} onSeeked={seek} onError={()=>show(false)}/>
}

export function Hero(){
 const {wrapper,progress}=useShot(0)
 const playback=usePlayback()
 const [film,setFilm]=useState<false|'phone'|'wide'>(false)
 useEffect(()=>{
  const media=matchMedia('(prefers-reduced-motion: no-preference) and (min-height:570px)')
  const phone=matchMedia('(max-width:640px) and (max-aspect-ratio: 1/2)')
  const sync=()=>setFilm(media.matches?(phone.matches?'phone':'wide'):false)
  sync()
  media.addEventListener('change',sync)
  phone.addEventListener('change',sync)
  return ()=>{media.removeEventListener('change',sync);phone.removeEventListener('change',sync)}
 },[])
 return <section id="home" ref={wrapper} className={playback==='still'?'heroTrack still':'heroTrack'} aria-labelledby="headline">
   <div className="hero sticky">
    <div className="landscape">
     <picture>
      <source media="(max-width:640px) and (max-aspect-ratio:1/2)" srcSet="/media/mobile/flight.webp"/>
      <img fetchPriority="high" src="/media/flight.webp" alt="مظلة كهربائية فوق جلسة تطلّ على أفق الكويت"/>
     </picture>
     {film&&(playback==='full'||playback==='light')&&<Flight key={film+playback} compact={film==='phone'} light={playback==='light'} progress={progress}/>} 
    </div>
    <div className="vignette"/>
    <div className="heroText">
     <h1 id="headline">من شمس الكويت<br/>إلى <em>ظلّ شادور</em></h1>
     <p>نصنع في الكويت مظلات وأسقف كهربائية متحركة للبيوت والمشاريع.</p>
     <a className="heroButton" href="#design"><span><Icon name="down" size={21}/></span>استكشف المظلات</a>
    </div>
   </div>
 </section>
}
