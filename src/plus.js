// Combate, presentación y progresión local
const styles=[
 [325,1,.34,.46],[380,1,.26,.56],[242,.76,.53,.2],[285,1.19,.47,.29],[310,1.1,.42,.31],
 [345,.89,.54,.42],[260,.86,.48,.34],[300,.93,.53,.36],[435,1.04,.24,.77],[254,.87,.61,.27]
].map(([space,guard,kick,power])=>({space,guard,kick,power}))
const readData=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('ocaso.'+key))??fallback}catch{return fallback}}
function writeData(key,value){try{localStorage.setItem('ocaso.'+key,JSON.stringify(value))}catch{}}
const settings={fx:.56,music:.43,voice:0,slot:1,best:1,dummy:false,rumble:true,cinema:true,...readData('settings',{})}
let modePlus='',run=null,historyRows=readData('history',[])
score.volume=settings.music
function speak(text,id=0){
 if(!enabled||!settings.voice||!window.speechSynthesis)return
 const line=new SpeechSynthesisUtterance(text)
 line.lang='es-ES';line.volume=settings.voice;line.pitch=.77+(id%5)*.12;line.rate=1.13
 speechSynthesis.cancel();speechSynthesis.speak(line)
}
function musicTension(){
 const speed=scene==='fight'&&players.some(p=>p.hp<=22)?1.09:1
 if(Math.abs(score.playbackRate-speed)>.001)score.playbackRate=speed
}
function feedback(p,block,move){
 if(!block&&move==='power')speak(powers[who(1-p.i)].name,who(1-p.i))
 if(!block&&(p.hp===0||players[1-p.i].combo===3)){
  burst(1.6,430,900,.29,0,.1,.24);burst(1.4,1400,600,.18,0,.2,.24)
 }
 if(!settings.rumble||isCPU(p.i))return
 const motor=assigned(role?false:local)[p.i]?.pad?.vibrationActuator
 try{motor?.playEffect('dual-rumble',{duration:block?45:move==='power'?215:84,strongMagnitude:block?.08:.52,weakMagnitude:.38})?.catch(()=>{})}catch{}
}
function announce(p,msg){p.call=msg;p.until=time+.72}
function animateBody(p,id){
 if(scene==='finish'||scene==='result'){
  if(win!==p.i&&win>=0&&scene==='finish'&&age<.54){
   g.translate(0,F-220);g.rotate(-dir(p.i)*.95*sin(PI*age/.54));g.translate(0,220-F)
  }else if(win===p.i&&age>.69){
   g.translate(0,F);g.rotate(dir(p.i)*.036*sin((age-.69)*5+id));g.translate(0,-F)
  }
  return
 }
 const rhythm=time*(3.25+id*.135)+id
 if(!p.act&&!p.y&&!p.stun&&!p.guard){
  const walk=!!p.dx||p.dashUntil>time
  g.translate(0,F);g.transform(1,0,dir(p.i)*(walk?-.108:.018*sin(rhythm)),1+(walk?.018*sin(time*22):.012*sin(rhythm)),0,0);g.translate(0,-F)
 }
 if(p.act?.move==='axe'||p.act?.move==='heavy'){
  g.translate(0,F);g.rotate(dir(p.i)*.18*sin(PI*p.act.t/.74));g.translate(0,-F)
 }
 if(p.stun>.45&&p.y>0){g.translate(0,F-p.y-205);g.rotate(-dir(p.i)*p.stun);g.translate(0,p.y+205-F)}
}
function camera(){
 if(!settings.cinema||!['fight','finish'].includes(scene))return
 const mid=(players[0].x+players[1].x)/2
 const zoom=scene==='finish'?.12*lim(age*7)*lim((1.45-age)*2):min(.058,shake*.005)
 g.translate(mid,470);g.scale(1+zoom,1+zoom);g.translate(-mid,-470)
}
function lighting(){
 if(!settings.cinema)return
 for(const s of shots)if(Number.isFinite(s.y))glow(s.x,s.y,490,470,color(s.i)+'62')
 for(const p of players){
  if(p.act?.move==='power')glow(p.x,F-210,390,540,color(p.i)+(p.act.ultimate?'bd':'67'))
  if(p.evade>time||p.dashUntil>time)glow(p.x-Math.sign(p.burstSpeed)*120,F-160,193,172,color(p.i)+'65')
 }
 if(scene==='finish'&&win>=0)glow(players[win].x,F-300,420,590,'#ffb63167')
}
function extraHud(){
 for(const p of players)if(p.until>time)label(p.call,p.i?1517:83,205,32,'#ffdf78',p.i?'right':'left',6)
 if(run&&scene==='fight')label(run.caption,800,158,23,white,'center',5)
}
const stories=[
 'Kaíro busca al último maestro de la llama que salvó su barrio.',
 'Naya sigue las mareas para recuperar la campana de su templo.',
 'Roko regresa al ring que su hermano dejó vacío.',
 'Rin custodia la última flor del valle hasta que salga el sol.',
 'Zhen debe vencer a sus antiguos discípulos para cerrar la escuela.',
 'Sol pelea para que la plaza vuelva a celebrar el carnaval.',
 'Nexo persigue una señal que solo aparece al caer la noche.',
 'Ira desafía a los guardianes del paso antes de la primera nevada.',
 'Zahra sigue las huellas de una caravana perdida en el Nilo.',
 'Mako busca a su tripulación entre los muelles de la tormenta.'
]
const endings=['La llama vuelve al barrio. Ahora Kaíro es el maestro.','La campana suena de nuevo con la marea.','Roko deja dos guantes en la esquina de su hermano.','La flor abre sus pétalos al amanecer.','Zhen entrega las llaves a su mejor discípula.','La plaza entera baila al ritmo de Sol.','La señal era una llamada de auxilio. Nexo llega a tiempo.','El paso queda abierto para el invierno.','La caravana regresa bajo las estrellas.','Las luces de la tripulación atraviesan la lluvia.']
function shuffled(ids){
 const pool=[...ids]
 for(let j=pool.length-1;j>0;j--){const k=floor(rand()*(j+1));[pool[j],pool[k]]=[pool[k],pool[j]]}
 return pool
}
function prepareBout(){
 if(championship||role)return
 if(!run||run.done){
  const ids=shuffled(names.map((_,i)=>i).filter(i=>i!==choice&&i!==rival))
  run={wins:[0,0],step:0,hp:[100,100],order:[rival,...ids],team:[choice,...ids.slice(-2)],caption:'',done:false}
  if(modePlus==='Torneo')run.bracket=[choice,rival,...ids.slice(0,6)]
 }
 const r=run
 if(modePlus==='Equipos')activePair=[r.team[r.wins[1]],r.order[r.wins[0]]]
 else if(modePlus==='Torneo')activePair=r.bracket.slice(0,2)
 else if(modePlus&&modePlus!=='Práctica')activePair=[choice,r.order[r.step%9]]
 r.boss=['Arcade','Historia'].includes(modePlus)&&r.step===8
 r.caption=r.boss?'JEFE FINAL':modePlus==='Práctica'?'PRÁCTICA  ·  PAUSA PARA SALIR':
 modePlus==='Torneo'?['CUARTOS','SEMIFINAL','FINAL'][r.step]:
 modePlus==='Equipos'?'EQUIPOS   '+(3-r.wins[1])+'  /  '+(3-r.wins[0]):
 modePlus?modePlus.toUpperCase()+'   '+(r.step+1):settings.best>1?'J1   '+r.wins.join('  –  ')+'   '+(local?'J2':'CPU'):''
}
function applyBout(){
 if(championship||!run)return
 players.forEach((p,i)=>{p.hp=p.lag=run.hp[i]})
 if(run.boss){players[1].mana=100;players[1].boss=true}
}
function roundTitle(){return run?.caption||'ASALTO  1'}
function endBout(){
 speak(clock?'¡Fuera de combate!':'¡Tiempo!')
 if(!run||championship)return
 const r=run
 if(win<0){r.result='Empate · Se repite el combate';return}
 r.wins[win]++;r.step++
 if(!modePlus)r.done=r.wins[win]>settings.best/2
 else if(modePlus==='Equipos'){
  r.done=r.wins[win]===3
  r.hp=[100,100];r.hp[win]=players[win].hp
 }else if(modePlus==='Torneo'){
  const advance=[r.bracket[win]]
  for(let n=2;n<r.bracket.length;n+=2)advance.push(r.bracket[n+floor(rand()*2)])
  r.bracket=advance;r.done=win===1||advance.length===1
 }else if(modePlus==='Supervivencia'){
  r.hp[0]=min(100,players[0].hp+12);r.done=win===1
  if(r.step%9===0)r.order=shuffled(r.order)
 }else r.done=win===1||r.step===9
 r.result=r.wins.join(' – ')
 if(modePlus==='Historia')r.result=r.done&&!win?endings[choice]:stories[choice]
 if(modePlus==='Torneo'&&!r.done)r.result='Próximo rival · '+names[r.bracket[1]]
 if(modePlus==='Equipos'&&!r.done)r.result=names[r.team[r.wins[1]]]+' vs. '+names[r.order[r.wins[0]]]
 if(modePlus==='Supervivencia')r.result='Victorias · '+r.wins[0]+(r.done?'':'   /   Vida · '+r.hp[0])
 if(r.done&&modePlus&&!win)r.result='🏆 '+r.result
}
function updateRunUI(mode){
 if(championship)return
 if(mode==='menu'&&modePlus)$('start').textContent='JUGAR · '+modePlus.toUpperCase()
 if(mode==='result'&&win>=0)speak('Victoria de '+names[who(win)],who(win))
 if(mode==='result'&&run&&(modePlus||settings.best>1)){
  $('tag').textContent=run.result
  $('start').textContent=run.done?'JUGAR DE NUEVO':'SIGUIENTE'
 }
}
function archiveLeague(){
 const rows=standings()
 for(const row of rows){
  let streak=0;row.best=0
  league.forEach((scores,day)=>{
   const pairs=fixtures(day),j=pairs.findIndex(pair=>pair.includes(row.id)),i=pairs[j].indexOf(row.id)
   streak=scores[j][i]>scores[j][1-i]?streak+1:0;row.best=max(row.best,streak)
  })
 }
 historyRows.unshift({date:new Date().toLocaleDateString('es'),rows})
 writeData('history',historyRows)
}
const modes={
 'Arcade':'Vence a los nueve rivales. El último empieza con energía completa y golpea más fuerte.',
 'Historia':'Nueve combates con un desenlace para cada luchador.',
 'Supervivencia':'Recupera 12 puntos de vida tras cada victoria. ¿Cuánto aguantarás?',
 'Torneo':'Ocho luchadores. Gana cuartos, semifinal y final. Los otros cruces se sortean.',
 'Equipos':'Tres contra tres por relevos. Se sortean los compañeros y el ganador conserva su vida.',
 'Práctica':'Tiempo y energía ilimitados. La vida se recupera al terminar cada combinación.'
}
const menuPlus=$('extras')
function padDialog(fresh){
 const items=[...menuPlus.querySelectorAll('button:not(:disabled),input,select')].filter(e=>e.offsetWidth&&!e.disabled)
 const j=items.indexOf(document.activeElement),el=items[j]
 if(fresh('kick')||fresh('pause'))menuPlus.close()
 else if(fresh('punch'))el?.click()
 else if(fresh('up')||fresh('guard'))items[(j+items.length+(fresh('up')?-1:1))%items.length]?.focus()
 else if(fresh('left')||fresh('right')){
  const shift=fresh('left')?-1:1
  if(el?.tagName==='SELECT')el.selectedIndex=clamp(el.selectedIndex+shift,0,el.options.length-1)
  else if(el?.type==='range')el.value=+el.value+shift*.05
  else items[(j+items.length+shift)%items.length]?.focus()
  el?.dispatchEvent(new Event('input',{bubbles:true}))
 }else return false
 return true
}
for(const [name,info] of Object.entries(modes)){
 const button=document.createElement('button')
 button.innerHTML='<b>'+name+'</b><small>'+info+'</small>'
 button.onclick=()=>{
  $('mode').firstElementChild.click();modePlus=name
  for(const el of $('mode').children)el.setAttribute('aria-pressed','false')
  syncRival();menuPlus.close()
 }
 $('cards').append(button)
}
$('more').onclick=()=>{
 if(['intro','fight'].includes(scene))toggle()
 menuPlus.querySelector('[data-setting="slot"]').disabled=scene!=='menu'
 menuPlus.querySelector('[data-setting="best"]').disabled=scene!=='menu'
 $('rooms').hidden=$('cards').hidden=scene!=='menu'
 $('extraTitle').textContent=scene==='menu'?'Otros modos · 1J':'Opciones'
 $('calendar').hidden=!championship
 if(championship)$('calendar').textContent=Array.from({length:rounds},(_,day)=>'J'+(day+1)+'   '+fixtures(day).map(([a,b])=>names[a]+' – '+names[b]).join('   /   ')).join('\n')
 $('records').textContent=historyRows.map(h=>h.date+'   🏆 '+h.rows.filter(r=>r.rank===1).map(r=>r.name).join(' + ')+'\n'+h.rows.map(r=>r.name+'   '+r.w+' V · '+r.d+' E · '+r.l+' D · Racha '+r.best).join('\n')).join('\n\n')||'Completa un campeonato para registrar la primera temporada.'
 menuPlus.showModal()
}
menuPlus.onclose=()=>{if(!role)disconnectRoom();release();if(scene==='menu')syncRival()}
$('closeMore').onclick=()=>menuPlus.close()
for(const el of menuPlus.querySelectorAll('[data-setting]')){
 const key=el.dataset.setting
 if(el.type==='checkbox')el.checked=settings[key]
 else el.value=settings[key]
 el.oninput=()=>{
  settings[key]=el.type==='checkbox'?el.checked:+el.value
  score.volume=settings.music
  if(master)master.gain.value=enabled?settings.fx:0
  writeData('settings',settings)
 }
}

// Anillo y estelas del definitivo. La inclinación y el color dependen del luchador.
function signature(p){
 const id=who(p.i),c=color(p.i),victory=scene==='finish'&&win===p.i&&age>.56
 if(!victory&&!p.act?.ultimate)return
 const u=victory?lim((age-.56)/1.3):lim(p.act.t/.74)
 const pulse=sin(PI*u)
 g.save();g.translate(p.x,F-236);g.scale(dir(p.i),1)
 g.globalCompositeOperation='lighter'
 op(pulse,()=>{
  glow(0,0,500,450,c+'75')
  for(let j=0;j<3;j++){
   const radius=198+u*123+j*14,angle=u*4+id*.53+j*2.09
   arc(0,0,radius,angle,angle+1.68,c+'c8',j===1?10:3)
   arc(0,0,radius+6,angle+.6,angle+1.68,white,2)
  }
  for(let j=0;j<43;j++){
   const angle=j*2.4+id+u,dist=142+(245+200*r(j))*u
   g.save();g.rotate(angle);g.translate(dist,0)
   poly(j%4?c:white,-12,0,12+72*r(j+14),-1,0,3+j%3);g.restore()
  }
 })
 g.restore()
}
function celebration(){
 if(!championship||league.length!==rounds||scene!=='result')return
 for(let j=0;j<90;j++){
  const t=time*(95+r(j)*110),x=r(j+43)*W+42*sin(j+t/145),y=(t+r(j+130)*1000)%1000-60
  g.save();g.translate(x,y);g.rotate(t*.009+j);rect(j%3?'#ffc856':'#7ce4ea',0,0,6,12*sin(t*.022+j));g.restore()
 }
}
