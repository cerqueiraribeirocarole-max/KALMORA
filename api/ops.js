const {auth,read,save,env,error}=require('../lib/core')
const sources=['https://www.minut.com/pricing','https://www.roomonitor.com/','https://www.breezeway.io/']
async function scan(url,old){
 const last=old?.find(x=>x.url===url)?.headline
 try{
 const r=await fetch(url,{signal:AbortSignal.timeout(8000)})
 if(!r.ok)throw Error()
 const html=await r.text()
 const headline=(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)||html.match(/<title>(.*?)<\/title>/i))?.[1].replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim().slice(0,250)
 if(!headline)throw Error()
 return {url,headline,status:!last?'Primeira leitura':last===headline?'Sem alteração':'Mudou',previous:last!==headline?last:null}
 }catch{return {url,headline:last,status:'Falha na consulta'}}
}
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store')
 try{
 const h=await auth(req)
 let {rev,data}=await read(h)
 const wa=!!(env.WA_TOKEN&&env.WA_PHONE_ID&&/^\d{10,15}$/.test(env.WA_MANAGER))
 const stripe=!!(env.STRIPE_TEST_KEY?.startsWith('sk_test_')&&env.STRIPE_TEST_PRICE?.startsWith('price_'))
 const result=()=>res.json({rev,data,wa,stripe,active:Date.now()<data.until})
 if(req.method==='GET')return result()
 if(req.method!=='POST')error(405,'Método inválido')
 const b=req.body||{}
 if(b.rev!==rev)error(409,'Outra aba alterou os dados. Exporte sua cópia e recarregue.')
 if(b.action==='plan'){
 if(!b.plan?.days||typeof b.plan.days!=='object'||JSON.stringify(b.plan).length>400000)error(400,'Revise os dados do plano.')
 data.plan=b.plan
 }else if(b.action==='start'&&b.confirm==='30 dias'&&!(Date.now()<data.until)){
 data.until=Date.now()+30*86400000
 }else if(b.action==='stop')data.until=0
 else{
 if(!(Date.now()<data.until))error(423,'Ciclo desligado.')
 if(b.action==='radar'){
 data.scan=await Promise.all(sources.map(u=>scan(u,data.scan)));data.checked=Date.now()
 }else if(b.action==='whatsapp'){
 if(!wa||!Number.isInteger(b.day)||b.day<1||b.day>30)error(400,'Configure o WhatsApp Business e o número do responsável.')
 const day=b.day
 const r=await fetch('https://graph.facebook.com/v23.0/'+env.WA_PHONE_ID+'/messages',{method:'POST',headers:{Authorization:'Bearer '+env.WA_TOKEN,'Content-Type':'application/json'},body:JSON.stringify({messaging_product:'whatsapp',to:env.WA_MANAGER,type:'text',text:{body:'Kalmora • Dia '+day+'\nAssista e confira a legenda na central privada https://central-kalmora.vercel.app/studio?day='+day+'\nResponda APROVO DIA '+day+' ou AJUSTAR DIA '+day+'.'}})})
 if(!r.ok)error(502,'WhatsApp recusou o pedido. Confira o token e a janela de 24 horas.')
 return res.json({sent:true})
 }else if(b.action==='checkout'){
 if(!stripe)error(400,'Stripe de teste pendente.')
 const api=require('stripe')(env.STRIPE_TEST_KEY)
 const root='https://central-kalmora.vercel.app/studio'
 const session=await api.checkout.sessions.create({mode:'subscription',line_items:[{price:env.STRIPE_TEST_PRICE,quantity:1}],success_url:root,cancel_url:root})
 return res.json({url:session.url})
 }else error(400,'Ação desconhecida')
 }
 rev=await save(h,rev,data)
 return result()
 }catch(e){res.status(e.status||502).json({error:e.status?e.message:'Serviço indisponível. Tente novamente.'})}
}
