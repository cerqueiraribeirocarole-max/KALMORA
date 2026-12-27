const env=process.env,base=env.SUPABASE_URL,apikey=env.SUPABASE_PUBLISHABLE_KEY,owner=env.KALMORA_OWNER_ID
const error=(status,message)=>{throw Object.assign(new Error(message),{status})}
async function auth(req){
 const token=req.headers.cookie?.match(/(?:^|;\s*)km=([^;]+)/)?.[1]
 if(!token||!base||!owner)error(401,'Entre novamente na central.')
 if(req.method==='POST'&&(req.headers.origin!=='https://'+req.headers.host||!req.headers['content-type']?.startsWith('application/json')))error(403,'Origem inválida')
 const headers={apikey,Authorization:'Bearer '+decodeURIComponent(token)}
 const user=await fetch(base+'/auth/v1/user',{headers})
 if(!user.ok||(await user.json()).id!==owner)error(401,'Sessão expirada. Entre novamente.')
 return headers
}
const path='/rest/v1/kalmora_workspace'
async function read(h){
 const r=await fetch(base+path+'?owner=eq.'+owner+'&select=data,rev',{headers:h,cache:'no-store'})
 if(!r.ok)error(502,'Não foi possível ler o plano.')
 return (await r.json())[0]||{rev:0,data:{}}
}
async function save(h,rev,data){
 const url=base+path+(rev?'?owner=eq.'+owner+'&rev=eq.'+rev:'')
 const r=await fetch(url,{method:rev?'PATCH':'POST',headers:{...h,Prefer:'return=representation','Content-Type':'application/json'},body:JSON.stringify({owner,rev:rev+1,updated_at:new Date().toISOString(),data})})
 if(r.status===409||r.ok&&!(await r.json()).length)error(409,'Alterado em outro dispositivo. Exporte sua cópia antes de recarregar.')
 if(!r.ok)error(502,'Erro ao salvar na nuvem.')
 return rev+1
}
module.exports={env,owner,base,auth,error,read,save}
