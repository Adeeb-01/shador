import {useEffect,useRef,useState,type FormEvent} from 'react'
import Model from './Model'
import Icon from './Symbol'
import {phones,type Settings} from './options'

export function WhatsApp({design}:{design:string}){
 const text='السلام عليكم، أبي أستفسر عن مظلة من شادور'+(design?'، '+design:'')
 const [copy,setCopy]=useState(false)
 return <div className="dialogBody">
  <h2>تحدّث عبر واتساب</h2><p>{text}</p>
  <small>اختر رقم التواصل. تستعرض الرسالة بنفسك قبل إرسالها، بدون صور أو مرفقات.</small>
  {phones.map(num=><a key={num} className="action" target="_blank" rel="noopener noreferrer" href={'https://wa.me/965'+num+'?text='+encodeURIComponent(text)}><Icon name="chat"/><b dir="ltr">+965 {num.slice(0,4)} {num.slice(4)}</b><Icon name="arrow"/></a>)}
  <button className="textlink" onClick={async()=>{try{await navigator.clipboard.writeText(text);setCopy(true)}catch{window.prompt('انسخ الرسالة',text)}}}>{copy?'تم النسخ':'نسخ الرسالة'}</button>
 </div>
}

type StudioProps={data:Settings,file:string,setFile:(s:string)=>void,save:(s:string)=>void}
export function Studio({data,file,setFile,save}:StudioProps){
 const [angle,turn]=useState(-.25),[zoom,scale]=useState(.85)
 const [elevation,tilt]=useState(.21)
 const [offset,move]=useState([0,0])
 const [original,compare]=useState(false)
 const [error,warn]=useState('')
 const canvas=useRef<HTMLCanvasElement>(null)
 const image=useRef<HTMLImageElement>(null)
 const pointer=useRef<number[]|null>(null)
 const input=useRef<HTMLInputElement>(null)
 const camera=useRef<HTMLInputElement>(null)
 const [reading,read]=useState(false)
 const active=useRef(true)
 useEffect(()=>{active.current=true;return ()=>{active.current=false}},[])
 function reset(){turn(-.25);tilt(.21);scale(.85);move([0,0]);compare(false)}
 async function select(f?:File){
  if(!f||reading)return
  read(true);warn('')
  try{
   if(f.size>20*1024*1024||!['image/jpeg','image/webp','image/png'].includes(f.type))throw Error()
   let bmp:ImageBitmap|HTMLImageElement
   try{bmp=await createImageBitmap(f,{imageOrientation:'from-image'})}
   catch{
    const img=new Image(),url=URL.createObjectURL(f)
    try{img.src=url;await img.decode();bmp=img}finally{URL.revokeObjectURL(url)}
   }
   const k=Math.min(1,1800/Math.max(bmp.width,bmp.height))
   const layer=document.createElement('canvas')
   layer.width=bmp.width*k;layer.height=bmp.height*k
   layer.getContext('2d')!.drawImage(bmp,0,0,layer.width,layer.height);if('close' in bmp)bmp.close()
   if(!active.current)return
   setFile(layer.toDataURL('image/jpeg',.91));reset();warn('')
  }catch{warn('ما قدرنا نفتح الصورة. جرّب صورة JPG أو PNG أو WebP حتى ٢٠ ميغابايت.')}
  if(input.current)input.current.value=''
  if(camera.current)camera.current.value=''
  read(false)
 }
 function commit(){
  const gl=canvas.current!,img=image.current!
  if(!gl.closest('.loaded')||!img.naturalWidth){warn('المعاينة غير جاهزة. انتظر تحميل المشهد أو أكمل بدون صورة.');return}
  const out=document.createElement('canvas')
  out.width=Math.min(gl.width,1200);out.height=Math.round(out.width*gl.height/gl.width)
  const c=out.getContext('2d')!
  const k=Math.max(out.width/img.naturalWidth,out.height/img.naturalHeight)
  const w=img.naturalWidth*k,h=img.naturalHeight*k
  c.drawImage(img,(out.width-w)/2,(out.height-h)/2,w,h)
  c.drawImage(gl,0,0,out.width,out.height)
  save(out.toDataURL('image/jpeg',.85))
 }
 return <div className={'studioBody'+(file?' hasImage':'')}>
  <div className="photoStage" onPointerDown={e=>{if(file){pointer.current=[e.clientX,e.clientY,...offset];e.currentTarget.setPointerCapture(e.pointerId)}}}
    onPointerMove={e=>{if(!pointer.current)return;const [x,y,a,b]=pointer.current
      move([a+(e.clientX-x)/e.currentTarget.clientWidth,b+(e.clientY-y)/e.currentTarget.clientHeight].map(d=>Math.max(-.49,Math.min(.49,d))))}}
    onPointerUp={()=>pointer.current=null} onPointerCancel={()=>pointer.current=null}>
    {file&&<img ref={image} alt="صورة المكان على جهازك" src={file}/>}
    <div style={{opacity:original?0:1}}><Model pose={{...data,isolated:!!file,photo:!!file,angle,elevation,zoom,slide:offset[0],shift:offset[1]}} canvasRef={canvas}/></div>
  </div>
  <div className="dialogBody">
   <h2>{file?'اضبط المظلة':'جرّبها في مكانك'}</h2>
   <p>{file?'اسحب المظلة على الصورة واضبط زاويتها. المعاينة تقريبية.':'صوّر المكان من زاوية تبيّن فيها الأرض وحدود الجلسة.'}</p>
   <small>تبقى الصورة على جهازك. تقدر ترفق النتيجة فقط مع طلب السعر إذا حبيت.</small>
   <label>الدوران<input type="range" min={-3.142} max={3.142} step={.01} value={angle} onChange={e=>turn(+e.target.value)}/></label>
   <label>الحجم<input type="range" min=".25" max="1.7" step=".01" value={zoom} onChange={e=>scale(+e.target.value)}/></label>
   <label>زاوية النظر<input type="range" min=".04" max="1.5" step=".01" value={elevation} onChange={e=>tilt(+e.target.value)}/></label>
   <input type="file" ref={camera} hidden capture="environment" accept="image/*" onChange={e=>select(e.target.files?.[0])}/>
   <input type="file" ref={input} hidden accept="image/png,image/jpeg,image/webp" onChange={e=>select(e.target.files?.[0])}/>
   {error&&<p role="alert">{error}</p>}
   {file?<><div className="presets"><button onClick={()=>compare(!original)}>{original?'عرض المظلة':'إظهار الأصل'}</button><button onClick={reset}>إعادة الضبط</button><button onClick={()=>{setFile('');reset()}}>حذف صورتي</button></div>
    <button className="action" disabled={original} onClick={commit}>اعتمد المعاينة <Icon name="ok"/></button></>:<>
     <button className="action takePhoto" disabled={reading} onClick={()=>camera.current?.click()}>صوّر المكان <Icon name="camera"/></button>
     <button className="action pickPhoto" disabled={reading} onClick={()=>input.current?.click()}>اختر صورة المكان <Icon name="photo"/></button>
     {reading&&<small role="status">جارٍ تجهيز الصورة…</small>}
    </>}
    <button className="textlink" disabled={reading} onClick={()=>save('')}>تابع بدون صورة <Icon name="left"/></button>
  </div>
 </div>
}

export function Quote({data,design,preview,visible,whatsapp}:{data:Settings;design:string;preview:string;visible:boolean;whatsapp:()=>void}){
 const [busy,send]=useState(false),[id,setId]=useState(''),[error,warn]=useState('')
 const key=useRef('')
 const [attach,consent]=useState(false)
 useEffect(()=>{consent(false)},[preview,visible])
 useEffect(()=>{if(!visible)setId('')},[visible])
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault()
  const form=e.currentTarget,fields=Object.fromEntries(new FormData(form))
  const phone=String(fields.phone).replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[ ()-]/g,'')
  if(!/^(?:\+?965)?[0-9]{8}$/.test(phone)){warn('أدخل رقم تواصل كويتي من ٨ أرقام.');return}
  send(true);warn('')
  key.current ||=crypto.randomUUID()
  try{
   const response=await fetch('/api/requests',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
    ...fields,phone,place:data.place,finish:data.place<0?null:data.finish,id:key.current,attachment:attach?preview:'',consent:attach
   })})
   const result=await response.json()
   if(!response.ok){warn(result.error||'تعذّر حفظ الطلب. جرّب مرة أخرى.');return}
   setId(result.id);key.current='';form.reset();consent(false)
  }catch{warn('تعذّر التأكد من الحفظ. أعد المحاولة بنفس البيانات.')}
  finally{send(false)}
 }
 return <div className="dialogBody" hidden={!visible}>
  {id?<><h2>تم حفظ الطلب</h2><p>رقم الطلب في النسخة المحلية</p><b dir="ltr">{id}</b><p>لم يُرسل إلى الشركة. تقدر تتابع مع شادور مباشرة عبر واتساب.</p>
    <button className="action" onClick={whatsapp}>تواصل عبر واتساب <Icon name="chat"/></button></>:<>
    <h2>اطلب عرض سعر</h2>
    <small>نسخة تجريبية تحفظ الطلب على خادم المشروع المحلي. للتواصل مع الشركة استخدم واتساب.</small>
    {design&&<p>{design}</p>}
    <form onSubmit={submit}>
     <label>الاسم<input name="name" autoComplete="name" required maxLength={70}/></label>
     <label>رقم التواصل<input type="tel" dir="ltr" name="phone" autoComplete="tel" required maxLength={20}/></label>
     <label>المنطقة (اختياري)<input name="area" maxLength={90}/></label>
     <label>المقاسات التقريبية بالمتر والملاحظات (اختياري)<textarea name="notes" maxLength={900} rows={2}/></label>
     {preview&&<label className="attach"><input type="checkbox" checked={attach} onChange={e=>consent(e.target.checked)}/>أوافق على إرفاق هذه المعاينة بطلبي<img alt="النتيجة فقط" src={preview}/></label>}
     {error&&<p role="alert">{error}</p>}
     <button className="action" disabled={busy}>{busy?'جارٍ الحفظ…':'حفظ الطلب محليًا'}<Icon name="left"/></button>
    </form></>}
 </div>
}
