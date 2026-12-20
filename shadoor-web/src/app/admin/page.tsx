'use client'
import {useState,type FormEvent} from 'react'
import {finishes,spaces} from '../../components/options'

type Order={id:string;name:string;phone:string;place:number;finish:number;area:string;notes:string;image:string;at:string}
export default function Requests(){
 const [items,set]=useState<Order[]|null>(null)
 const [error,warn]=useState('')
 async function load(e:FormEvent<HTMLFormElement>){
  e.preventDefault()
  const form=e.currentTarget
  const token=new FormData(form).get('token')
  try{
   const res=await fetch('/api/requests',{cache:'no-store',headers:{Authorization:'Bearer '+token}})
   if(!res.ok){warn('تعذّر الدخول. راجع رمز الإدارة وإعداد الخادم المحلي.');return}
   set(await res.json());warn('');form.reset()
  }catch{warn('تعذّر الاتصال بالخادم.')}
 }
 return <main className="orders">
  <img src="/wordmark-ink.svg" width="116" alt="Shadoor"/>
  <h1>طلبات عروض الأسعار</h1>
  {items===null?<form onSubmit={load} className="dialogBody">
   <label>رمز الإدارة المحلي<input type="password" name="token" autoComplete="off" required/></label>
   <button className="action">دخول</button>
   {error&&<p role="alert">{error}</p>}
  </form>:<>
   <button className="price" onClick={()=>set(null)}>خروج</button>
   {!items.length&&<p>لا توجد طلبات محلية حتى الآن.</p>}
   {items.map(o=><article key={o.id}>
    <h3>{o.name} · <b>{o.id.slice(0,8).toUpperCase()}</b></h3>
    <p>{new Date(o.at).toLocaleString('ar-KW')} · <b dir="ltr">{o.phone}</b></p>
    <p>{o.area} {spaces[o.place]} {finishes[o.finish]}</p><p>{o.notes}</p>
    {o.image&&<img src={o.image} width="480" alt="المعاينة التي وافق العميل على إرفاقها"/>}
   </article>)}
  </>}
 </main>
}
