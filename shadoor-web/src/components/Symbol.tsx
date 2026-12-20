const paths={
  camera:'M3 6H7L9 3H15L17 6H21Q22 6 22 7V19Q22 20 21 20H3Q2 20 2 19V7Q2 6 3 6Z M16 13a4 4 0 1 1-8 0a4 4 0 1 1 8 0Z M18 9H19',
  palette:'M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18M12 3v18M12 12l7 5',
  canopy:'M2 9L14 4L22 7L10 12Z M2 9V17 M10 12V21 M22 7V15 M6 7L14 10 M10 5.5L18 8.5',
  left:'M21 12H3m8-8-8 8 8 8', arrow:'M19 19 5 5M5 18V5H18',
  right:'M3 12H21M14 5L21 12 14 19', down:'M12 2V22 M5 15L12 22L19 15',
  menu:'M2 8H22M7 16H22', close:'M5 5L19 19M5 19L19 5',
  sun:'M12 1V3M12 21V23M1 12H3M21 12H23M4 4L5.5 5.5M18.5 18.5L20 20M4 20L5.5 18.5M18.5 5.5L20 4 M17.5 12a5.5 5.5 0 1 1-11 0a5.5 5.5 0 1 1 11 0',
  moon:'M21 14A9 9 0 0 1 10 3A9.2 9.2 0 1 0 21 14Z',
  plus:'M4 12H20 M12 4V20',minus:'M4 12H20',ok:'M4 12L10 18L21 6',
  photo:'M2 4H22V20H2Z M2 17L9 10L14 15L17 12L22 17 M18.5 9a1.5 1.5 0 1 1-3 0a1.5 1.5 0 1 1 3 0',
  cube:'M12 1L22 6V18L12 23L2 18V6Z M2 6L12 11L22 6M12 11V23M7 3.5L17 8.5',
  chat:'M4 17A10 10 0 1 1 8 21L2 22Z M9 7L10.5 10L9 11Q10 14 13 15L14.5 13.5L17 15Q17 19 13 17Q7 15 7 9Q7 7 9 7Z',
  lock:'M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 14V17',
  play:'M7 3L21 12L7 21Z', rotate:'M4 9a9 9 0 1 1 0 6M3 4v6h6',
  expand:'M3 9V3H9 M15 3H21V9 M3 15V21H9 M15 21H21V15',
  drag:'M1 12H23M12 1V23M4 9L1 12L4 15M20 9L23 12L20 15M9 4L12 1L15 4M9 20L12 23L15 20',
  pin:'M12 22C11 20 4 14 4 9A8 8 0 0 1 20 9C20 14 13 20 12 22ZM15 9A3 3 0 1 1 9 9A3 3 0 1 1 15 9',
}
export default function Icon({name,size=21}:{name:keyof typeof paths,size?:number}){
 return <svg width={size} height={size} viewBox="0 0 24 24" fill={name==='play'?'currentColor':'none'} stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>
}
export function Sunrise(){
 return <svg width="48" height="27" viewBox="0 0 48 27" aria-hidden="true" fill="none" stroke="currentColor">
 {[...Array(19)].map((_,i)=><path key={i} d={i%2?'M24 7V12':'M24 2V12'} transform={'rotate('+ (i*10-90)+' 24 23)'}/>)}
 <path d="M1 23H47M15 23a9 9 0 0 1 18 0M12 26H36"/></svg>
}
