'use client'
import {useEffect,useRef,useState,type RefObject} from 'react'
import {ease} from './motion'
import type {Pose,createScene} from './scene'
export default function Model({pose,canvasRef,label='معاينة ثلاثية الأبعاد للمظلة'}:{pose:Pose;canvasRef?:RefObject<HTMLCanvasElement|null>;label?:string}){
 const ref=useRef<HTMLCanvasElement>(null)
 const canvas=canvasRef??ref
 const engine=useRef<ReturnType<typeof createScene>|null>(null)
 const [state,setState]=useState('wait')
 const current=useRef(pose)
 const visible=useRef(false)
 useEffect(()=>{
   const same=JSON.stringify(current.current)===JSON.stringify(pose)
   current.current=pose
   if(same)return
   if(visible.current)engine.current?.draw(pose)
 },[pose])
 useEffect(()=>{
   const el=canvas.current!
   let dead=false,loading=false
   const resize=new ResizeObserver(()=>{if(visible.current)engine.current?.draw(current.current)})
   const observer=new IntersectionObserver(async ([entry])=>{
     visible.current=entry.isIntersecting
     if(!visible.current)return
     if(engine.current)return engine.current.draw(current.current)
     if(loading)return
     loading=true
     try{
       if(!el.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'}))throw Error()
       const {createScene}=await import('./scene')
       if(dead)return
       engine.current=createScene(el,current.current.flight!==undefined,()=>{if(!dead&&visible.current)engine.current?.draw(current.current)})
       engine.current.draw(current.current)
       setState('loaded')
       resize.observe(el)
     }catch{if(!dead)setState('failed')}
   },{rootMargin:'280px'})
   observer.observe(el)
   return ()=>{dead=true;observer.disconnect();resize.disconnect();engine.current?.dispose();engine.current=null}
 },[canvas])
 return <div className={'model '+state}>
  <canvas ref={canvas} aria-label={label} role="img"/>
  {state==='loaded'&&pose.stage&&pose.flight===undefined&&<div aria-hidden="true" className="pointers" style={{opacity:ease(pose.split??0,.55,.95)}}>
   {[0,1,2].map(i=><b className={pose.focus===i?'focus':''} key={i} style={{left:'var(--x'+i+')',top:'var(--y'+i+')'}}>0{i+1}</b>)}
  </div>}
  {state==='wait'&&<span className="loading">جارٍ تجهيز المشهد…</span>}
  {state==='failed'&&<div className="fallback"><img src={(pose.isolated||(pose.split??0)>.4)?'/media/parts.webp':'/media/kuwait.webp'} alt="مثال ثابت للمظلة"/><span>العرض الثلاثي غير متاح على هذا الجهاز. هذه صورة توضيحية ثابتة.</span></div>}
 </div>
}



