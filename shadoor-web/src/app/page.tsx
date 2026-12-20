'use client'
import {useEffect,useRef,useState} from 'react'

import Icon,{Sunrise} from '../components/Symbol'
import {Hero} from '../components/Hero'
import {Journey,Factory} from '../components/Journey'
import {Studio,Quote,WhatsApp} from '../components/Dialogs'
import {spaces,finishes,type Settings} from '../components/options'

type Overlay='studio'|'menu'|'quote'|'whatsapp'|'video'|''
const links=[['home','الرئيسية'],['design','مظلاتنا'],['craft','التفاصيل'],['factory','مصنعنا'],['contact','تواصل معنا']]
function Sound({paused}:{paused:boolean}){
 const ref=useRef<AudioContext|null>(null)
 const [on,set]=useState(false)
 useEffect(()=>()=>{ref.current?.close();ref.current=null},[])
 useEffect(()=>{
   function sync(){
    if(!on||paused||document.hidden)ref.current?.suspend()
    else ref.current?.resume()
   }
   sync();document.addEventListener('visibilitychange',sync)
   return ()=>document.removeEventListener('visibilitychange',sync)
 },[on,paused])
 function toggle(){
  if(!ref.current){
   const ctx=ref.current=new AudioContext()
   const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),breeze=ctx.createOscillator(),level=ctx.createGain()
   const buf=ctx.createBuffer(1,ctx.sampleRate*6,ctx.sampleRate)
   const arr=buf.getChannelData(0)
   for(let i=0;i<arr.length;i++)arr[i]=Math.random()*2-1
   src.buffer=buf;src.loop=true
   filter.type='lowpass';filter.frequency.value=560;filter.Q.value=.4
   gain.gain.value=.102;breeze.frequency.value=.11;level.gain.value=300
   breeze.connect(level).connect(filter.frequency)
   src.connect(filter).connect(gain).connect(ctx.destination);src.start();breeze.start()
  }
  set(!on)
 }
 return <button aria-pressed={on} className="sound" onClick={toggle} aria-label={on?'كتم الصوت':'تشغيل الصوت'} title={on?'كتم الصوت':'تشغيل الصوت'}>{[6,13,22,10,17,7].map((h,i)=><i key={i} style={{height:h,animationDelay:-i*.18+'s'}}/>)}</button>
}
export default function Home(){
 const [active,setActive]=useState('home')
 const [scrolled,setScroll]=useState(false)
 const [dusk,setDusk]=useState(false)
 const [popup,open]=useState<Overlay>('')
 const [settings,setSettings]=useState<Settings>({place:-1,finish:0,roof:100})
 const [preview,setPreview]=useState('')
 const [file,setFile]=useState('')
 const dialog=useRef<HTMLDialogElement>(null)
 useEffect(()=>{
  try{
   const stored=JSON.parse(sessionStorage.getItem('shade')||'null')
   if(stored&&Number.isInteger(stored.place)&&stored.place>=-1&&stored.place<=3&&finishes[stored.finish as number]&&stored.roof>=0&&stored.roof<=100)setSettings(stored)
  }catch{}
  const sections=[...document.querySelectorAll('main section[id]')]
  function track(){
   setScroll(scrollY>50)
   const inView=sections.filter(s=>s.getBoundingClientRect().top<=innerHeight*.38).at(-1)
   setActive(inView?.id||'home')
  }
  const lights=new IntersectionObserver(([entry])=>setDusk(entry.isIntersecting),{threshold:.18})
  lights.observe(document.getElementById('contact')!)
  track();addEventListener('scroll',track,{passive:true})
  return ()=>{removeEventListener('scroll',track);lights.disconnect()}
 },[])
 function update(patch:Partial<Settings>){
  const next={...settings,...patch};setSettings(next);setPreview('')
  try{sessionStorage.setItem('shade',JSON.stringify(next))}catch{}
 }
 useEffect(()=>{
   const el=dialog.current!
   if(popup&&!el.open)el.showModal()
   if(!popup&&el.open)el.close()
   document.documentElement.classList.toggle('locked',!!popup)
   return ()=>document.documentElement.classList.remove('locked')
 },[popup])
 const nav=links.map(([id,text])=><a href={'#'+id} key={id} onClick={()=>open('')} aria-current={active===id?'location':undefined}>{text}</a>)
 const designName=settings.place===-1?'':spaces[settings.place]+' · هيكل '+finishes[settings.finish]
 return <>
  <header className={scrolled?'compact':''}>
    <a className="wordmark" href="#home" aria-label="شادور الرئيسية"><img src="/wordmark-white.svg" alt="Shadoor"/></a>
    <nav>{nav}</nav>
    <div className="utilities">
     <button className="price" onClick={()=>open('quote')}>اطلب عرض سعر <Icon name="arrow" size={18}/></button>
     <button className="mobileMenu" aria-label="القائمة" onClick={()=>open('menu')}><Icon name="menu" size={26}/></button>
    </div>
  </header>
  <main>
   <Hero/>
   <Journey sound={<Sound paused={!!popup}/>} data={settings} update={update} preview={preview} launch={()=>open('studio')}/>
   <Factory play={()=>open('video')}/>
   <section id="contact" className={dusk?"contact lit":"contact"}>
    <span className="lamps" aria-hidden="true"/>
    <div className="kicker"><Sunrise/> شادور الكويتية</div>
    <h2>والمساء <em>على كيفك</em></h2>
    {designName?<div className="summary">{preview&&<img src={preview} alt="معاينتك"/>}{designName}<a href="#customize">تعديل</a></div>:<p>تقدر تطلب عرض سعر حتى لو ما عرفت المقاسات.</p>}
    <div className="channels">
     <button className="action" onClick={()=>{open('quote')}}>اطلب عرض سعر <Icon name="arrow"/></button>
     <button className="action glass" onClick={()=>open('whatsapp')}>تحدّث عبر واتساب <Icon name="chat"/></button>
    </div>
   </section>
  </main>
  <footer>
    <a href="#home" aria-label="العودة للأعلى"><img src="/wordmark-gold.svg" alt="Shadoor"/></a>
    <span><Icon name="pin"/> الكويت، الري، قطعة ١، شارع ٩، قسيمة ١٢١٥</span>
    <a href="tel:+96595003080" dir="ltr">+965 9500 3080</a><a href="tel:+96595003070" dir="ltr">+965 9500 3070</a>
  </footer>
  <dialog className={popup} ref={dialog} onCancel={()=>open('')} onClick={e=>{if(e.target===dialog.current)open('')}} aria-label="شادور">
   <div className="inside">
    <button className="exit" onClick={()=>open('')} aria-label="إغلاق"><Icon name="close"/></button>
    {popup==='menu'&&<div className="menuBody"><img width="105" src="/wordmark-ink.svg" alt="شادور"/>{nav}<button onClick={()=>open('quote')} className="action">اطلب عرض سعر <Icon name="arrow"/></button></div>}
    {popup==='video'&&<video controls autoPlay playsInline src="/media/factory-tour.mp4"/>}
    {popup==='studio'&&<Studio data={settings} file={file} setFile={s=>{setFile(s);setPreview('')}} save={s=>{setPreview(s);open('')}}/>}
    {popup==='whatsapp'&&<WhatsApp design={designName}/>}
    <Quote visible={popup==='quote'} data={settings} preview={preview} design={designName} whatsapp={()=>open('whatsapp')}/>
   </div>
  </dialog>
 </>
}
