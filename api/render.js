const {auth,read,base,owner,error,save}=require('../lib/core')
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store')
 try{
 const h=await auth(req)
 if(req.method!=='POST')error(405,'Use POST')
 const {data,rev}=await read(h)
 if(!(Date.now()<data.until))error(423,'Ciclo desligado.')
 if(req.body.rev!==rev)error(409,'Recarregue a central.')
 const {lines}=req.body
 if(!Array.isArray(lines)||lines.length!==3||lines.some(t=>typeof t!=='string'||!t.trim()||t.length>100))error(400,'Preencha as três cenas.')
 const id='reel-'+require('crypto').randomUUID()
 const video=await require('../lib/render').make(lines)
 const current=await read(h)
 if(current.rev!==rev||!(Date.now()<current.data.until))error(409,'Ciclo ou plano mudou. Tente novamente.')
 const r=await fetch(base+'/storage/v1/object/kalmora/'+owner+'/videos/'+id+'.mp4',{method:'POST',headers:{...h,'Content-Type':'video/mp4'},body:video})
 if(!r.ok)error(502,'Falha ao guardar o vídeo.')
 ;(data.clips??=[]).push({id,lines})
 res.json({rev:await save(h,rev,data),clip:{id,lines}})
 }catch(e){res.status(e.status||502).json({error:e.status?e.message:'Falha ao renderizar o vídeo.'})}
}
