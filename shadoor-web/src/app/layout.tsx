import './style.css'
import './journey.css'
import './mobile.css'
import type {Metadata} from 'next'
export const metadata:Metadata = {
 title: 'شادور الكويتية | من شمس الكويت إلى ظلّ شادور',
 description:'اكتشف مظلات شادور الكهربائية المتحركة. صمّم مظلتك لحوش البيت أو الديوانية أو تراس مشروعك، واطلب عرض سعر.'
}
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="ar-KW" dir="rtl"><head>
 <link rel="preload" href="/fonts/Cairo.woff2" as="font" type="font/woff2" crossOrigin="anonymous"/>
 </head><body>{children}</body></html>
}
