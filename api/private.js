const {SUPABASE_URL:url,SUPABASE_PUBLISHABLE_KEY:apikey,KALMORA_OWNER_ID:owner}=process.env
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store')
 const raw=req.headers.cookie?.match(/(?:^|;\s*)km=([^;]+)/)?.[1]
 if(!raw||!url||!apikey||!owner)return req.query.file==='index.html'?res.redirect(303,'/'):res.status(401).send('Entre novamente na central.')
 const headers={apikey,Authorization:'Bearer '+decodeURIComponent(raw)}
 const auth=await fetch(url+'/auth/v1/user',{headers})
 if(!auth.ok||(await auth.json()).id!==owner)return res.status(403).end()
 const path=req.query.file
 if(path==='metrics'){
  const target=url+'/rest/v1/kalmora_metrics'
  if(req.method==='GET'){
   const r=await fetch(target+'?select=records&owner=eq.'+owner,{headers})
   if(!r.ok)return res.status(502).end()
   return res.json((await r.json())[0]?.records??[])
  }
  if(req.method!=='POST'||req.headers.origin!=='https://'+req.headers.host||!Array.isArray(req.body))return res.status(403).end()
  const r=await fetch(target,{headers:{...headers,Prefer:'resolution=merge-duplicates','Content-Type':'application/json'},method:'POST',body:JSON.stringify({owner,records:req.body})})
  return res.status(r.ok?204:502).end()
 }
 if(req.method!=='GET'||typeof path!=='string'||! /^(index\.html|acervo\.js|(videos|materiais)\/[a-zA-Z0-9_-]+\.(mp4|pdf|html|csv|srt|txt|zip|png))$/.test(path))return res.status(404).end()
 const object='kalmora/'+owner+'/'+path
 if(path.includes('/')&&!path.endsWith('.html')){
  const r=await fetch(url+'/storage/v1/object/sign/'+object,{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({expiresIn:600})})
  if(!r.ok)return res.status(404).end()
  const {signedURL}=await r.json()
  return res.redirect(307,url+'/storage/v1'+signedURL)
 }
 const r=await fetch(url+'/storage/v1/object/authenticated/'+object,{headers})
 if(!r.ok)return res.status(404).send('Acervo privado pendente.')
 res.setHeader('Content-Type',path.endsWith('js')?'text/javascript; charset=utf-8':'text/html; charset=utf-8')
 const text=await r.text()
 res.send(path==='index.html'?text.replace('</html>','<script src="/ops.js"></script></html>').replace(/Área local da Kalmora.*?WhatsApp./,'Plano privado · Exporte uma cópia antes de importar dados.').replace('</footer>','<button onclick="fetch(\'/api/session\',{method:\'POST\',headers:{\'Content-Type\':\'application/json\'},body:JSON.stringify({logout:true})}).then(()=>location.replace(\'/\'))">Sair da sessão</button></footer>'):text)
}
