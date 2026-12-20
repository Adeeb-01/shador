'use client'

import {useSyncExternalStore} from 'react'

type Network = EventTarget & {saveData?:boolean;effectiveType?:string}
function network(){
 return (navigator as Navigator & {connection?:Network}).connection
}
function subscribe(update:()=>void){
 const media=[
  matchMedia('(max-width:760px)'),matchMedia('(prefers-reduced-motion: reduce)'),
  matchMedia('(prefers-reduced-data: reduce)')
 ]
 const net=network()
 media.forEach(m=>m.addEventListener('change',update))
 net?.addEventListener('change',update)
 return ()=>{
  media.forEach(m=>m.removeEventListener('change',update))
  net?.removeEventListener('change',update)
 }
}
function preference(){
 const net=network()
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||net?.saveData||
    matchMedia('(prefers-reduced-data: reduce)').matches)return 'still'
 if(!matchMedia('(max-width:760px)').matches)return 'full'
 if(net?.effectiveType==='slow-2g'||net?.effectiveType==='2g')return 'still'
 return net?.effectiveType==='3g'?'light':'full'
}
export function usePlayback(){
 return useSyncExternalStore(subscribe,preference,()=> 'pending' as const)
}

