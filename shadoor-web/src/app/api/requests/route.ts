import {z} from 'zod'
import path from 'node:path'
import {mkdir,readFile,link,writeFile,unlink} from 'node:fs/promises'
import {randomUUID,timingSafeEqual} from 'node:crypto'
import sharp from 'sharp'

export const runtime='nodejs'
const folder=path.join(process.cwd(),'.local','requests')
const input=z.object({
 id:z.string().uuid(),name:z.string().trim().min(1).max(70),phone:z.string().regex(/^(?:\+?965)?[0-9]{8}$/),
 area:z.string().trim().max(90),notes:z.string().trim().max(900),
 place:z.number().int().min(-1).max(3),finish:z.number().int().min(0).max(2).nullable(),
 attachment:z.string().max(1900000),consent:z.boolean()
}).strict()
function invalid(error:string,status=400){return Response.json({error},{status})}
// The Next server may normalize request.url to localhost when the browser uses 127.0.0.1.
const local=(req:Request)=>/^(localhost|127\.0\.0\.1|\[::1\])(:[0-9]{1,5})?$/.test(req.headers.get('host')??'')
export async function POST(req:Request){
 const origin=req.headers.get('origin')
 if(!local(req)||origin!=='http://'+req.headers.get('host')||!req.headers.get('content-type')?.startsWith('application/json'))return invalid('الحفظ متاح للمعاينة المحلية فقط.',403)
 if(Number(req.headers.get('content-length')||Infinity)>2000000)return invalid('حجم النتيجة كبير. جرّب بدون مرفق.',413)
 const parsed=input.safeParse(await req.json().catch(()=>null))
 if(!parsed.success)return invalid('راجع الاسم ورقم التواصل وحجم المرفق.')
 const {attachment,consent,...order}=parsed.data
 if(!!attachment!==consent)return invalid('راجع موافقة إرفاق المعاينة.')
 let image=''
 if(consent){
  if(!attachment.startsWith('data:image/jpeg;base64,'))return invalid('صيغة المرفق غير مدعومة.')
  try{
   const data=await sharp(Buffer.from(attachment.slice(23),'base64'),{limitInputPixels:5000000}).resize({width:1200,withoutEnlargement:true}).jpeg().toBuffer()
   image='data:image/jpeg;base64,'+data.toString('base64')
  }catch{return invalid('تعذّر قراءة المرفق. جرّب بدون الصورة.')}
 }
 await mkdir(folder,{recursive:true})
 const file=path.join(folder,order.id+'.json'),tmp=path.join(folder,randomUUID()+'.tmp')
 try{
  await writeFile(tmp,JSON.stringify({...order,consent,image,at:new Date().toISOString()}),{mode:0o600,flag:'wx'})
  await link(tmp,file)
 }catch(err){
  if((err as NodeJS.ErrnoException).code!=='EEXIST')return invalid('تعذّر حفظ الطلب.',500)
  const existing=JSON.parse(await readFile(file,'utf8'))
  if(existing.phone!==order.phone||existing.name!==order.name||existing.consent!==consent)return invalid('هذا الطلب محفوظ سابقًا. راجع تفاصيله قبل إنشاء طلب آخر.',409)
 }finally{await unlink(tmp).catch(()=>{})}
 return Response.json({id:order.id.slice(0,8).toUpperCase()})
}
export async function GET(req:Request){
 const token=process.env.SHADOOR_ADMIN_TOKEN
 const input=Buffer.from(req.headers.get('authorization')||'')
 const expected=Buffer.from('Bearer '+token)
 if(!local(req)||!token||token.length<24||input.length!==expected.length||!timingSafeEqual(input,expected))return invalid('الدخول مخصص لمسؤول الطلبات.',403)
 const {readdir}=await import('node:fs/promises')
 const names=await readdir(folder).catch(()=>[] as string[])
 const data=await Promise.all(names.filter(n=>n.endsWith('.json')).map(async n=>JSON.parse(await readFile(path.join(folder,n),'utf8'))))
 return Response.json(data.sort((a,b)=>b.at.localeCompare(a.at)),{headers:{'Cache-Control':'private, no-store'}})
}
