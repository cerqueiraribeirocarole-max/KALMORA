module.exports=(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 let url=null
 try{
 const form=new URL(process.env.KALMORA_PILOT_FORM_URL)
 if(process.env.KALMORA_PILOT_OPEN==='true'&&form.protocol==='https:'&&!form.username&&!form.password)url=form.href
 }catch{}
 res.json({url})
}
