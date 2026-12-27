const $=id=>document.getElementById(id),key='kalmora-metricas-v1',esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const fields={views:'Visualizações',hold:'Retenção aos 3s (%)',end:'Conclusão (%)',shares:'Compartilhamentos',leads:'Contatos qualificados',sales:'Pilotos pagos'}
const names=window.titulos
const pct=['hold','end'],rates=['leads','sales','shares'],scope=()=>['net','age','mode'].map(k=>$(k).value).join(' · ')
let rows=[]
try{rows=JSON.parse(localStorage.getItem(key)||'[]')}catch{}
function analyze(items,metric){
 const score=r=>rates.includes(metric)?1000*r[metric]/r.views:r[metric]
 const rank=items.filter(r=>r.views>0&&Number.isFinite(r[metric])).map(r=>({...r,score:score(r)})).sort((a,b)=>b.score-a.score)
 const best=rank.filter(x=>x.score===rank[0].score),low=rank.filter(x=>x.score===rank.at(-1).score)
 return {rank,best,low,distinct:new Set(rank.map(x=>x.clip)).size}
}
const label=x=>esc(names[x.clip])+' ('+esc(x.post)+')'
function render(){
 const data=rows.filter(x=>x.scope===scope()),m=$('goal').value,{rank,best,low,distinct}=analyze(data,m)
 const fmt=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:4})
 $('context').textContent=scope()
 let msg='Registre dois vídeos diferentes com a métrica escolhida para comparar. Sem dados suficientes para indicar melhor ou pior.'
 if(distinct>=2){
 if(best[0].score===low[0].score)msg='Empate entre todos os posts elegíveis. Teste uma abertura diferente e colete outra janela.'
 else {
 const b=best[0],l=low[0],weak=rank.some(x=>x.views<500)||rates.includes(m)&&rank.some(x=>x[m]<5)
 msg='<b>Maior resultado</b> · '+best.map(label).join(', ')+' — '+fmt(b.score)+'<br><b>Menor resultado</b> · '+low.map(label).join(', ')+' — '+fmt(l.score)
 msg+='<br><br><b>O que testar</b> · '+(best.length>1?'Compare os líderes em nova rodada antes de escolher um formato.':'Recrie a abertura do líder com outra situação. '+esc(b.note||b.hook)+'. ')
 msg+=({hold:'Mostre o conflito antes de apresentar a marca.',end:'Antecipe a resolução e corte a explicação repetida.',views:'Compare também a retenção para separar distribuição de interesse.',shares:'Teste uma dica prática que outro anfitrião possa compartilhar.',leads:'Mantenha o convite e compare quantos contatos viram pilotos pagos.',sales:'Repita a oferta com o mesmo público e verifique a margem.'})[m]
 if(weak)msg+='<br>Resultado preliminar. Há posts com menos de 500 visualizações ou, nas taxas por mil, menos de 5 eventos. São critérios de triagem, sem garantia estatística.'
 }}
 $('report').innerHTML='<small>'+rank.length+' de '+data.length+' registros elegíveis · '+esc($('goal').selectedOptions[0].text)+'</small><aside>'+msg+'</aside>'
 $('table').innerHTML=data.length?'<table><tr><th>Vídeo / post</th><th>Data</th><th>Views</th><th>Resultado</th><th></th></tr>'+[...rank,...data.filter(x=>!rank.some(a=>a.post===x.post))].map(r=>'<tr><td>'+label(r)+'</td><td>'+esc(r.date)+'</td><td>'+r.views+'</td><td>'+(r.score==null?'—':fmt(r.score))+'</td><td><button class=alt onclick="edit('+rows.findIndex(z=>z.scope===r.scope&&z.post===r.post)+')">Editar</button></td></tr>').join('')+'</table>':''
}
function edit(i){const r=rows[i];for(let k of ['clip','date','post','hook','note',...Object.keys(fields)])$(k).value=r[k]??'';$('entry').parentElement.open=true;$('entry').scrollIntoView()}
function persist(next){localStorage.setItem(key,JSON.stringify(next));rows=next;render();window.onMetrics?.(rows)}
$('inputs').innerHTML=Object.entries(fields).map(([k,n])=>'<label>'+n+'<input type=number min=0 '+(pct.includes(k)?'max=100 step=any':'step=1')+' '+(k==='views'?'required':'')+' id='+k+'></label>').join('')
$('clip').innerHTML=names.map((n,i)=>'<option value='+i+'>'+esc(n)+'</option>').join('')
for(let k of ['net','age','mode','goal'])$(k).onchange=()=>{if(k!=='goal')$('entry').reset();$('error').textContent='';render()}
$('entry').onsubmit=e=>{
 e.preventDefault();let r={scope:scope(),clip:+$('clip').value,post:$('post').value.trim().split('?')[0].replace(/\/$/,''),date:$('date').value,note:$('note').value,hook:$('hook').value}
 if(!r.post)return
 for(let k in fields)r[k]=$(k).value===''?null:+$(k).value
 const old=rows.find(x=>x.scope===r.scope&&x.post===r.post)
 if(old&&!confirm('Substituir esta medição?'))return
 try{persist([...rows.filter(x=>x!==old),r]);$('entry').reset();$('error').textContent='Medição registrada.'}catch{$('error').textContent='Falha ao gravar. Confira o armazenamento.'}
}
function exportData(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(rows)],{type:'application/json'}));a.download='kalmora-metricas.json';a.click()}
$('restore').onchange=async e=>{try{const data=JSON.parse(await e.target.files[0].text())
if(!Array.isArray(data)||data.some(r=>!Number.isInteger(r.clip)||!names[r.clip]||typeof r.post!=='string'||!Number.isFinite(r.views)||Object.keys(fields).some(k=>r[k]!=null&&(!Number.isFinite(r[k])||r[k]<0||pct.includes(k)&&r[k]>100)))||new Set(data.map(r=>JSON.stringify([r.scope,r.post]))).size!==data.length)throw Error()
if(confirm('Substituir as medições locais por esta cópia?'))persist(data)}catch{alert('Arquivo de medições inválido.')}}
render()
if(location.protocol==='https:'){
const box=$('storage')
box.insertAdjacentHTML('afterend','<button id="push">Salvar cópia no Supabase</button> <button id="pull" class="alt">Carregar do Supabase</button><p id="sync" role="status"></p>')
async function sync(upload){
if(!confirm(upload?'Substituir as medições da sua conta pela cópia local?':'Substituir as medições locais pela cópia do Supabase?'))return
try{
const r=await fetch('/api/private?file=metrics',upload?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(rows)}:{})
if(!r.ok)throw Error()
if(!upload)persist(await r.json())
$('sync').textContent=upload?'Cópia salva.':'Cópia carregada.'
}catch{$('sync').textContent='Não sincronizado. Verifique se a sessão está ativa e o banco configurado.'}
}
$('push').onclick=()=>sync(true);$('pull').onclick=()=>sync(false)
}
