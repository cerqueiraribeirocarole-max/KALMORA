;(async()=>{
 const local=save,original=edit
 let db,busy=false,dirty=false,timer
 el('main').insertAdjacentHTML('beforebegin',`<section style="max-width:1190px;margin:18px auto 0;padding:0 4%;overflow-wrap:anywhere" id="consoleKm">
 <article><div class=row><div><strong id=cycle>Operação • conectando</strong><br><small id=syncKm role=status>Aguarde a leitura da nuvem…</small></div>
 <div class=strip><button id=toggleKm disabled>Carregando</button><button id=toolsKm>Ferramentas ↓</button></div></div>
 <details id=panelKm><summary style="cursor:pointer;margin-top:14px">Estúdio, radar, contatos e integrações</summary>
 <div class=grid><article><h3>Instagram</h3><img src="/perfil.png" alt="Perfil da Kalmora" style="width:78px;border-radius:50%"><p id=bioKm>Você aluga o imóvel. A Kalmora cuida do resto.<br>Alertas de ruído sem gravar conversas.<br>💬 Quer testar? Mande QUERO no direct.</p><div class=strip><button id=copyKm>Copiar bio</button><a download href="/instagram.zip">Baixar kit</a><a href="/piloto.html" target=_blank>Página do piloto ↗</a></div></article>
 <article><h3>Estúdio • Reel de 15 s</h3><small>Três cenas de texto animado, sem áudio. O MP4 fica no acervo privado.</small>
 <label>Gancho<input id=c1 maxlength=100 value="A portaria ligou às 2 da manhã. E agora?"></label>
 <label>Proposta<input id=c2 maxlength=100 value="A ideia do Kalmora One é avisar sobre ruído sem gravar conversas."></label>
 <label>Convite<input id=c3 maxlength=100 value="Aluga por temporada? Mande QUERO no direct."></label><button id=renderKm disabled>Gerar MP4 privado</button></article>
 <article><h3>Radar internacional</h3><p>Com o ciclo ligado, comparamos os títulos de três sites uma vez por dia ao abrir a central.</p><button disabled id=scanKm>Consultar agora</button><div id=readKm></div></article>
 <article><h3>Integrações</h3><p id=channelsKm></p><p>Instagram e TikTok • publicação manual após assistir e aprovar pelo WhatsApp. Registre a resposta na aba Aprovações.</p><a href="/agente.html">Comparar vídeos e ver recomendações ↗</a><p>Lista pública fechada. Checkout somente de teste.</p><button disabled id=payKm>Simular assinatura</button></article></div>
 <article><h3>Interessados no piloto</h3><small>Cadastre um apelido ou código de quem pediu contato. Evite dados sensíveis.</small><div class=strip><input id=personKm maxlength=60 placeholder="Ex. Anfitrião 01"><button id=addKm disabled>Adicionar</button></div><div id=contactsKm></div></article>
 </details></article></section>`)
 const note=t=>el('syncKm').textContent=t
 el('toolsKm').onclick=()=>el('panelKm').open=!el('panelKm').open
 el('copyKm').onclick=async()=>{await navigator.clipboard.writeText(el('bioKm').innerText);el('copyKm').textContent='Bio copiada'}
 async function request(body){
 const r=await fetch(body?.action==='render'?'/api/render':'/api/ops',body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...body,rev:db.rev})}:{cache:'no-store'})
 const x=await r.json()
 if(!r.ok)throw Error(x.error||'Tente novamente.')
 return x
 }
 function clip(v){
 if(/^reel-[a-f0-9-]+$/.test(v.id))cat.push({title:'Reel • '+esc(v.lines[0]),tag:'Estúdio',dur:15,caption:v.lines.join('\n'),pic:'/perfil.png',src:'videos/'+v.id+'.mp4'})
 }
 function refresh(){
 const on=db.active&&Date.now()<db.data.until
 el('cycle').textContent=on?'Ciclo até '+new Date(db.data.until).toLocaleString('pt-BR'):'Ciclo de 30 dias • desligado'
 document.querySelector('header .pill').textContent=on?'CICLO ATIVO • PUBLICAÇÃO MANUAL':'PLANEJAMENTO • AUTOMAÇÕES DESLIGADAS'
 el('toggleKm').textContent=on?'Desligar ciclo':'Ativar ciclo de 30 dias'
 el('toggleKm').className=on?'':'green'
 el('toggleKm').disabled=el('addKm').disabled=busy
 el('renderKm').disabled=el('scanKm').disabled=!on||busy
 el('payKm').disabled=!on||busy||!db.stripe
 el('channelsKm').textContent='WhatsApp Business • '+(db.wa?'configurado, envio manual':'faltam credenciais e destinatário')+' · Stripe • '+(db.stripe?'chaves de teste presentes':'faltam chaves de teste')
 el('readKm').innerHTML=db.data.checked?'<p>'+new Date(db.data.checked).toLocaleString('pt-BR')+'</p>'+db.data.scan.map(x=>'<p><a target=_blank rel=noopener href="'+esc(new URL(x.url).protocol==='https:'?x.url:'#')+'">'+esc(new URL(x.url).host)+'</a> · '+esc(x.status)+'<br>'+esc(x.headline)+(x.previous?'<br>Antes • '+esc(x.previous):'')+'</p>').join(''):''
 }
 function contacts(){
 el('contactsKm').innerHTML=(s.contacts||[]).map((x,i)=>'<label>'+esc(x.alias)+'<select data-i="'+i+'">'+['Interessado','Conversei','Qualificado','Piloto','Encerrado'].map((p,j)=>'<option value="'+j+'" '+(x.stage===j?'selected':'')+'>'+p+'</option>').join('')+'</select></label>').join('')
 }
 el('contactsKm').onchange=e=>{s.contacts[e.target.dataset.i].stage=+e.target.value;save()}
 el('addKm').onclick=()=>{const a=el('personKm');if(a.value.trim()){(s.contacts??=[]).push({alias:a.value.trim(),stage:0});a.value='';contacts();save()}}
 async function run(action,extra={}){
 if(!db||busy)return
 busy=true;refresh()
 let failed=false
 try{
 if(dirty){
 dirty=false;note('Salvando…')
 try{db=await request({action:'plan',plan:s})}catch(e){dirty=true;throw e}
 }
 if(action){
 note(action==='render'?'Renderizando…':'Processando…')
 const x=await request({action,...extra})
 if(x.clip){db.rev=x.rev;clip(x.clip);watch(cat.length-1)}
 else if(x.url)location.assign(x.url)
 else if(x.sent)alert('Pedido aceito pelo WhatsApp. Confira a entrega antes de registrar o envio.')
 else db=x
 }
 note('Nuvem conectada • publicação manual')
 }catch(e){failed=true;note(e.message);if(action)alert(e.message)}
 finally{busy=false;refresh();if(dirty&&!failed)timer=setTimeout(()=>run(),600)}
 }
 save=()=>{local();dirty=true;clearTimeout(timer);note('Alterações locais pendentes');timer=setTimeout(()=>run(),650)}
 window.addEventListener('beforeunload',e=>{if(dirty||busy){e.preventDefault();e.returnValue=true}})
 el('toggleKm').onclick=()=>{
 if(db.active&&Date.now()<db.data.until)run('stop')
 else if(confirm('Ativar por 30 dias? O radar consultará sites na abertura diária. O estúdio e os envios exigem ação manual. Nenhuma publicação ou cobrança automática.'))run('start',{confirm:'30 dias'})
 }
 el('scanKm').onclick=()=>run('radar')
 el('renderKm').onclick=()=>run('render',{lines:[1,2,3].map(i=>el('c'+i).value.trim())})
 el('payKm').onclick=()=>run('checkout')
 edit=i=>{
 original(i)
 if(media(i)&&db?.wa&&db.active&&phase(i)===2){
 el('copy').insertAdjacentHTML('afterend','<button id=sendKm>Enviar link privado no WhatsApp</button>')
 el('sendKm').onclick=()=>{if(confirm('Enviar a prévia do dia '+(i+1)+' ao responsável?'))run('whatsapp',{day:i+1})}
 }
 }
 try{
 el('main').inert=true
 db=await request()
 ;(db.data.clips||[]).forEach(clip)
 if(db.data.plan){
 if(localStorage.getItem(key)&&JSON.stringify(db.data.plan)!==JSON.stringify(s))localStorage.setItem(key+'-anterior',JSON.stringify(s))
 s=db.data.plan;local()
 }else if(localStorage.getItem(key)&&!dirty)save()
 contacts();refresh();go(page)
 if(!dirty)note('Nuvem conectada • publicação manual')
 const day=Number(new URLSearchParams(location.search).get('day'))
 if(Number.isInteger(day)&&day>=1&&day<=30)edit(day-1)
 const date=t=>new Date(t).toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo'})
 if(db.active&&date(db.data.checked||0)!==date(Date.now()))run('radar')
 }catch(e){note('Somente local • '+e.message)}
 finally{el('main').inert=false}
})()
