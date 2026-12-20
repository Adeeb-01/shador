'use client'
import {useRef,useState} from 'react'
import {gsap} from 'gsap'
import {useGSAP} from '@gsap/react'
import {ScrollTrigger} from 'gsap/ScrollTrigger'

gsap.registerPlugin(useGSAP,ScrollTrigger)

export const clamp=(n:number)=>Math.min(1,Math.max(0,n))
export function ease(value:number,start=0,end=1){
 const x=clamp((value-start)/(end-start))
 return x*x*(3-2*x)
}

// Each shot follows its own DOM landmarks, including after a change of space.
export function useShot(reduced:number,start='top top',end='bottom bottom'){
 const wrapper=useRef<HTMLElement>(null)
 const [progress,set]=useState(0)
 useGSAP(()=>{
   const media=gsap.matchMedia()
   media.add('(prefers-reduced-motion: no-preference) and (min-height:570px)',()=>{
    const timing={value:0}
    set(0)
    gsap.to(timing,{value:1,ease:'none',onUpdate:()=>set(timing.value),scrollTrigger:{
      trigger:wrapper.current,start,end,scrub:.42,
      onRefresh:self=>set(self.progress)
    }})
   })
   media.add('(prefers-reduced-motion: reduce), (max-height:569px)',()=>set(reduced))
   return ()=>media.revert()
 },{scope:wrapper})
 return {wrapper,progress}
}

// A manual command eases from the current scroll pose. Returning to scroll
// restores the live value without leaving an animation running against it.
export function useOverride(auto:number,manual:number|null){
 const live=useRef({value:auto})
 const [value,set]=useState<number|null>(null)
 useGSAP(()=>{
  if(manual===null){set(null);return}
  const obj={value:live.current.value}
  gsap.to(obj,{value:manual,duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:.78,
    ease:'power2.inOut',onUpdate:()=>{live.current.value=obj.value;set(obj.value)}})
 },{dependencies:[manual],revertOnUpdate:true})
 useGSAP(()=>{if(manual===null){live.current.value=auto}},[auto,manual])
 return manual===null?auto:value??live.current.value
}



