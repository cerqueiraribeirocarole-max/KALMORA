const {execFile}=require('node:child_process'),run=require('node:util').promisify(execFile)
const fs=require('node:fs/promises'),{Resvg}=require('@resvg/resvg-js'),path=require('node:path')
const {base,owner,error}=require('./core')
function art(t,i){
 const words=String(t).replace(/[<>&]/g,' ').trim().split(/\s+/),lines=['']
 for(const w of words){if(w.length>20)error(400,'Use palavras de até 20 caracteres.');if((lines.at(-1)+' '+w).length>20)lines.push('');lines[lines.length-1]=(lines.at(-1)+' '+w).trim()}
 if(lines.length>7)error(400,'Encurte a cena para no máximo sete linhas.')
 const ink=['#ffca94','#f5fbfc','#62ebba'][i]
 const svg='<svg width="720" height="1280" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="a" x2="0.7" y2="1"><stop stop-color="#081928"/><stop offset="1" stop-color="#0b4449"/></linearGradient></defs><rect width="720" height="1280" fill="url(#a)"/><g font-family="DejaVu Sans" font-weight="bold"><text x="70" y="162" font-size="29" fill="#62ebba">K A L M O R A</text><text x="600" y="162" font-size="28" fill="#94bbb7">0'+(i+1)+'</text><path d="M0 330H290L323 290L353 382L391 240L425 350L450 330H720" fill="none" stroke="'+ink+'" stroke-width="8"/>'+lines.map((l,j)=>'<text x="62" y="'+(660-lines.length*34+j*76)+'" font-size="'+Math.min(58,Math.floor(850/Math.max(l.length,1)))+'" fill="'+ink+'">'+l+'</text>').join('')+'<text x="62" y="1060" fill="#bcdbd7" font-size="23">KALMORA ONE   /   EM DESENVOLVIMENTO</text></g></svg>'
 return new Resvg(svg,{font:{fontFiles:[path.join(process.cwd(),'lib/DejaVuSans-Bold.ttf')],loadSystemFonts:false}}).render().asPng()
}
async function make(lines){
 const dir=await fs.mkdtemp('/tmp/km-video-')
 try{
 const bin=path.join(dir,'ffmpeg')
 await fs.copyFile(require('@ffmpeg-installer/ffmpeg').path,bin);await fs.chmod(bin,0o700)
 for(let i=0;i<3;i++)await fs.writeFile(dir+'/'+i+'.png',art(lines[i],i))
 await run(bin,['-loglevel','error','-framerate','1/5','-i',dir+'/%d.png','-vf',"scale=1440:-1,zoompan=z='1+mod(on,120)*0.00045':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=120:s=720x1280:fps=24,fade=in:d=0.25,fade=out:st=14.6:d=0.4",'-an','-c:v','libx264','-preset','veryfast','-threads','2','-pix_fmt','yuv420p','-movflags','+faststart',dir+'/clip.mp4'],{timeout:70000})
 return await fs.readFile(dir+'/clip.mp4')
 }finally{await fs.rm(dir,{recursive:true,force:true})}
}
module.exports={make}
