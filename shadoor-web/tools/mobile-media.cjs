// Regenerate lightweight delivery variants from the existing local masters.
const sharp=require('sharp')
const {execFileSync}=require('node:child_process')
const fs=require('node:fs')
const root='public/media/'
fs.mkdirSync(root+'mobile',{recursive:true})
async function run(){
 for(const name of ['garden-hero-1774','cafe-terrace-1536','dining','weave','joint','dusk','flight']){
  const img=sharp(root+name+'.webp')
  if(name==='flight')img.extract({left:112,top:0,width:884,height:940})
  if(['garden-hero-1774','cafe-terrace-1536','dining'].includes(name)){
   // The phone gallery uses portrait frames. Preserve the metal posts near both edges.
   const {width,height}=await img.metadata()
   const crop=Math.min(width,Math.round(height*1.03))
   img.extract({left:Math.round((width-crop)*.55),top:0,width:crop,height})
  }
  await img.resize({width:860,withoutEnlargement:true}).webp({quality:name==='flight'?85:81}).toFile(root+'mobile/'+name+'.webp')
 }
 for(const [name,w] of [['flight-small',528],['flight',960]]){
  execFileSync('ffmpeg',['-v','error','-y','-i',root+name+'.mp4','-vf','scale='+w+':-2:flags=lanczos,setsar=1','-an','-vcodec','libx264','-preset','medium','-crf','24','-g','10','-bf','0','-movflags','+faststart',root+'mobile/'+name+'.mp4'])
 }
}
run().catch(e=>{console.error(e);process.exitCode=1})
