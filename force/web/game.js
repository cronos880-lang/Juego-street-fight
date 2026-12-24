'use strict'
const $=id=>document.getElementById(id),sky=$('sky'),g=sky.getContext('2d',{alpha:false})
const W=600,H=930,PI=Math.PI,TAU=PI*2,{sin,cos,abs,min,max,hypot}=Math
const clip=(x,l,h)=>max(l,min(h,x)),random=(l,h)=>l+Math.random()*(h-l)
const missions=terrain.map(v=>v[2])
const profiles=[
 {name:'Fácil',lives:5,bombs:5,speed:.77,rate:.73,armor:.75},
 {name:'Normal',lives:4,bombs:3,speed:.94,rate:.94,armor:.95},
 {name:'Difícil',lives:3,bombs:3,speed:1.09,rate:1.11,armor:1.11},
 {name:'Experto',lives:3,bombs:2,speed:1.19,rate:1.23,armor:1.19}
]
const missionNo=()=>String(stage+1).padStart(2,'0')
const lastStage=missions.length-1
const waveCount=()=>stage<5?12+stage*2:18+stage-5
const waveEnd=()=>waveCount()*3.25+3
const scrollSpeed=()=>(mapHeight-H-140)/waveEnd()
const rank=()=>min(stage,5)+(stage>5?(stage-5)*.4:0)
const rules=()=>profiles[level]
const scoreKey=()=>level===1?'best':'best.'+level
function difficulty(n){
 level=n;save('level',n);high=read(scoreKey(),0)
 for(const [i,el] of [...$('levels').children].entries())el.setAttribute('aria-pressed',String(i===level))
 write('record',number(high));write('best',number(high))
}
const save=(k,v)=>{try{localStorage.setItem('f42.'+k,String(v))}catch{}}
function read(k,d){try{return Number(localStorage.getItem('f42.'+k)??d)}catch{return d}}
let level=clip(read('level',1),0,profiles.length-1)
let high=read(scoreKey(),0),openStage=clip(read('stage',0),0,lastStage),muted=!!read('mute',0)
// A victory saved before the expansion unlocks the first new mission.
if(read('victory',0)&&openStage===9){openStage=10;save('stage',10)}
if(read('victory',0)===12&&openStage===11){openStage=12;save('stage',12)}
let stage=openStage,state='home',score=0,lives=3,bombs=3,chain=0,streak=0,bonus=1,kills=0
let plane,enemies=[],shots=[],hazards=[],drops=[],effects=[],events=[],boss=null
let t=0,mapY=0,last=0,acc=0,toast=0,winTimer=0,ready=false
let viewW,viewH,scale,left,topY,ratio,drag=null,stickX=0,stickY=0,padId=null,prev=[],keys=new Set()
const targetArt=imageFile('targets.png'),sea=imageFile('sea.png'),sprites=imageFile('planes.png')
const number=x=>String(x).padStart(6,'0')
const write=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v}
function measureGroundEdge(){
 const bottom=document.querySelector('.data').getBoundingClientRect().bottom
 groundEdge=max(105,(bottom-topY)/scale+4)
}
function resize(){
 viewW=innerWidth;viewH=innerHeight;ratio=devicePixelRatio||1
 const limit=Math.sqrt(16588800/(viewW*viewH))
 ratio=min(ratio,limit)
 const width=Math.round(viewW*ratio),height=Math.round(viewH*ratio)
 if(sky.width!==width)sky.width=width
 if(sky.height!==height)sky.height=height
 scale=min(viewW/W,viewH/H);left=(viewW-W*scale)/2;topY=(viewH-H*scale)/2
 g.imageSmoothingQuality='high'
 $('hud').style.width=W*scale+'px'
 $('input').textContent=matchMedia('(pointer:coarse)').matches?'CONTROL TÁCTIL':'TECLADO  /  MANDO'
 if(state!=='home'&&ready&&plane){measureGroundEdge();render()}
}
onresize=resize;resize()
let ac,master,noise
const twinArt=imageFile('rayo.png')
let fighter=read('fighter',0)===1?1:0
function chooseFighter(index,focusLaunch=true){
 fighter=index;save('fighter',fighter)
 write('launchLabel',fighter?'DESPEGAR · RAYO':'DESPEGAR · HALCÓN')
 // Enter should launch the selected plane, never click the previous selection.
 if(focusLaunch)$('play').focus({preventScroll:true})
 for(const [i,b] of [...$('hangar').children].entries())b.setAttribute('aria-pressed',String(i===fighter))
}
for(const [i,b] of [...$('hangar').children].entries())b.onclick=()=>chooseFighter(i)
const entryURL=new URL(location.href)
const requestedPlane=entryURL.searchParams.get('avion')
if(['halcon','rayo'].includes(requestedPlane)){
 fighter=Number(requestedPlane==='rayo')
 entryURL.searchParams.delete('avion')
 try{history.replaceState(null,'',entryURL.href)}catch{}
}
chooseFighter(fighter,false)
const fleet=imageFile('fleet.png')
let reports=[],shotIndex=0
function cannonBuffer(ctx,variant){
 const bytes=atob(gunPCM[variant%3])
 const buf=ctx.createBuffer(1,bytes.length/2,24000),out=buf.getChannelData(0)
 for(let i=0;i<out.length;i++){
  const n=bytes.charCodeAt(2*i)+256*bytes.charCodeAt(2*i+1)
  out[i]=(n>32767?n-65536:n)/32768
 }
 return buf
}
function cannon(){
 if(!ac||muted)return
 if(effectBank.gun&&shotIndex%3!==2){
  fx('gun',shotIndex%3===0?.43:.34,random(.91,1.08)*(plane.power===4?.93:1),plane.x)
  shotIndex++;return
 }
 const src=ac.createBufferSource(),gain=ac.createGain()
 src.buffer=reports[shotIndex++%reports.length]
 src.playbackRate.value=(plane.power>=3?.88:1)*random(.96,1.04)
 gain.gain.value=(shotIndex%4===1?.35:.28)*(plane.power===4?.82:1)
 src.connect(gain);gain.connect(master);src.start()
}
function audio(){
 if(muted)return
 try{
  if(!ac){
   ac=new AudioContext();loadEffects();reports=Array.from({length:3},(_,i)=>cannonBuffer(ac,i));master=ac.createGain();master.gain.value=.46
   const comp=ac.createDynamicsCompressor();master.connect(comp);comp.connect(ac.destination)
   noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate)
   const d=noise.getChannelData(0);for(let n=0;n<d.length;n++)d[n]=random(-1,1)
  }
  ac.resume().catch(()=>{})
 }catch{}
}
function note(from,to,len,vol,kind='sine',at=0){
 if(!ac||muted)return
 const now=ac.currentTime+at,env=ac.createGain()
 let src
 if(kind==='noise'){
  src=ac.createBufferSource();src.buffer=noise
  const filter=ac.createBiquadFilter();filter.type='lowpass';filter.frequency.setValueAtTime(from,now);filter.frequency.exponentialRampToValueAtTime(to,now+len)
  src.connect(filter);filter.connect(env)
 }else{
  src=ac.createOscillator();src.type=kind
  src.frequency.setValueAtTime(from,now);src.frequency.exponentialRampToValueAtTime(to,now+len);src.connect(env)
 }
 env.gain.setValueAtTime(.0001,now);env.gain.linearRampToValueAtTime(vol,now+.006);env.gain.exponentialRampToValueAtTime(.0001,now+len)
 env.connect(master);src.start(now);src.stop(now+len+.01)
}
function boom(x,y,size){
 fx('blast',min(.79,.24+size/188),clip(1.58-size*.008,.68,1.38)*random(.92,1.07),x)
 if(size>65)fx('impact',.42,.65,x,.08)
 effects.push({x,y,life:.36,ttl:.36,vx:0,vy:40,r:size,ring:true})
 for(let i=0;i<min(size,45);i++){
  const a=random(0,TAU),v=random(25,175+size*2),life=random(.16,.76)
  effects.push({x,y,vx:cos(a)*v,vy:sin(a)*v+40,r:random(2,size*.24),life,ttl:life,smoke:i%4===0})
 }
}
function notify(text,duration=1.6){write('alert',text);toast=duration}
function record(){if(mode)return;high=max(high,score);save(scoreKey(),high);write('record',number(high));write('best',number(high))}
let manual=!!read('manual',0),triggerId=null,padFire=false,tapFire=false
function resetTrigger(){
 triggerId=null;padFire=false;tapFire=false;keys.delete('KeyZ')
}
function firing(){return !manual||tapFire||keys.has('KeyZ')||triggerId!==null||padFire}
function showFireMode(){
 for(const btn of document.querySelectorAll('[data-fire]')){
  btn.setAttribute('aria-pressed',String((btn.dataset.fire==='manual')===manual))
 }
 write('liveMode',manual?'MANUAL':'AUTO')
 $('liveMode').setAttribute('aria-label','Disparo '+(manual?'manual':'automático')+'. Pulsa para cambiar')
 write('fireInfo',manual?'MANUAL · Z / R2 / FUEGO':'AUTOMÁTICO · C PARA CAMBIAR')
 $('trigger').hidden=!manual
}
function setFireMode(value){
 manual=value;save('manual',+value);resetTrigger();showFireMode()
 if(state==='play'&&!deck)notify(manual?'MANUAL · Z / R2 / FUEGO':'DISPARO AUTOMÁTICO',1.25)
}
function toggleFireMode(){setFireMode(!manual)}
for(const btn of document.querySelectorAll('[data-fire]')){
 btn.onclick=()=>setFireMode(btn.dataset.fire==='manual')
}
$('liveMode').onclick=toggleFireMode
function applyFireLink(){
 if(location.hash!=='#manual')return
 setFireMode(true)
 try{history.replaceState(null,'',location.pathname+location.search)}catch{}
}
window.addEventListener('hashchange',applyFireLink)
showFireMode()
applyFireLink()
const modes=['CAMPAÑA','LIBRE','JEFES']
let mode=0,finished=read('victory',0)===missions.length
function select(){
 write('modeLabel',modes[mode]+'   /   '+(mode===0?(finished?missions.length:openStage)+' DE '+missions.length+' COMPLETADAS':mode===1?missions.length+' MISIONES':'COMBATE DIRECTO'))
 write('current',missionNo()+'   '+(mode===2?commanders[stage].name:missions[stage]).toUpperCase())
 $('mission').title='Elegir misión o modo de juego'
}
function home(){
 stopTrack()
 deck=0;returning=false;state='home';drag=null;keys.clear();record();select()
 $('home').hidden=false;$('panel').hidden=true;$('hud').hidden=true
}
function panel(mode,tag,title,copy,button){
 state=mode;keys.clear();drag=null;resetTrigger();$('pauseFire').hidden=mode!=='pause'
 $('home').hidden=true;$('panel').hidden=false;$('hud').hidden=true
 write('tag',tag);write('heading',title);$('copy').innerHTML=copy;write('accept',button)
 $('back').hidden=false
}
function guide(){
 panel('guide','MANUAL DE VUELO','A LOS MANDOS',
 '<p>Elige tu avión en portada. Pulsa 1 para Halcón o 2 para Rayo. Con el mando pulsa izquierda en la cruceta.</p><p><b>Disparo.</b> Elige Manual o Automático en portada o pausa. Con mando pulsa abajo en esos menús. En vuelo pulsa C o toca AUTO / MANUAL. En manual mantén Z, R2 o FUEGO. Las trazadoras azules atacan los blancos de superficie que tengas delante. Alinea también las amarillas para destruirlos antes. Vuela con las flechas, WASD, el stick o arrastrando el dedo. También puedes arrastrar el ratón.</p><p><b>Tonel</b> · Espacio o botón inferior. Esquiva durante 0,85 s. Se recarga en 4 s.</p><p><b>Bomba</b> · X o botón derecho. Destruye el barco, la batería, el convoy o el hangar con la mira amarilla y limpia las balas cercanas. Muévete para cambiar de blanco.</p><p>Recoge <b>P</b> para mejorar el arma. <b>✦</b> añade escoltas, <b>+</b> repara y <b>B</b> da una bomba. Encadena bajas para multiplicar los puntos.</p><p>Pausa con P, Esc o Start. Jefes · Alinea el cañón con los círculos dorados para hacer doble daño. Usa bombas contra jefes terrestres y navales.</p>','DESPEGAR')
}
function pause(){
 if(state!=='play')return
 panel('pause','MISIÓN '+missionNo(),'EN PAUSA','<p>'+missions[stage]+' · '+number(score)+' puntos</p><p>El tonel permite atravesar el fuego enemigo. Usa las bombas contra los blancos con mira amarilla.</p>','CONTINUAR')
 ac?.suspend().catch(()=>{})
}
function resume(){
 audio();state='play';music();$('panel').hidden=true;$('hud').hidden=!!deck;measureGroundEdge();last=performance.now();acc=0
}
// Drop one aircraft per selected wave, keeping formation coordinates and timing.
function trimWaves(){
 // Per-mission rounding removes 51. The last wave budget absorbs the
 // remaining aircraft to reach round(1034 * .05) across the campaign.
 const quota=Math.round(events.length*.05)+(stage===9?1:0)
 const waves=new Map()
 for(const e of events){
  if(e.pattern===9)continue
  if(!waves.has(e.wave))waves.set(e.wave,[])
  waves.get(e.wave).push(e)
 }
 const groups=[...waves.values()].sort((a,b)=>b.length-a.length)
 const removed=new Set()
 // On hard, spend one slot on a bomber. Preserve the lead aircraft.
 if(level>=2){
  const bomber=groups.flatMap(group=>group.slice(1)).find(e=>e.heavy)
  if(bomber)removed.add(bomber)
 }
 for(const group of groups){
  if(removed.size===quota)break
  if(group.some(e=>removed.has(e)))continue
  removed.add(group[group.length-1])
 }
 events=events.filter(e=>!removed.has(e))
}
function deploy(fresh=true){
 deck=0;returning=false;audio()
 if(fresh){score=0;lives=rules().lives;bombs=rules().bombs;kills=destroyed=0}
 else{lives=min(5,lives+1);bombs=min(5,bombs+3)}
 const upgrade=fresh?(stage>=5?2:1):plane.power
 plane={groundCD:0,x:300,y:744,vx:0,vy:0,cd:0,inv:2,roll:0,wait:0,power:upgrade,wing:fresh?0:plane.wing}
 resetTrigger();keys.clear();drag=null;events=[];enemies=[];shots=[];hazards=[];drops=[];effects=[];boss=null
 t=mapY=chain=streak=winTimer=0;bonus=1
 placeTargets()
 const waves=waveCount()
 // Three staggered pairs leave the centre line clear on entry.
 const order=stage>=10?[6,1,2,5,7,4]:[0,1,2,5,3,4]
 for(let n=0;n<6;n++){
  const side=n%2?1:-1,row=Math.floor(n/2)
  const model=order[n^(stage%2)]
  events.push({time:.15+row*.16,pattern:9,n,side,row,model,heavy:row===2,count:6})
 }
 for(let j=1;j<waves;j++){
  const pattern=stage>=5&&j%3===0?6+(stage+j/3)%3:(j+stage*2)%6,at=1+j*3.25,side=j%2?1:-1
  const count=[5,6,3,7,5,4,5,4,6][pattern]+(stage>2?1:0)
  for(let n=0;n<count;n++){
   const heavy=pattern===2?n===1:(pattern===5||pattern===7)&&n%3===0
   events.push({wave:j,time:at+(pattern===0?abs(n-2)*.24:n*(pattern===2?.35:.29)),pattern,n,side,heavy,count})
  }
 }
 trimWaves()
 events.sort((a,b)=>a.time-b.time)
 write('op',missionNo());write('area',missions[stage].toUpperCase())
 $('home').hidden=true;resume();notify(missionNo()+'   /   '+missions[stage].toUpperCase(),1.15)

}
function accept(){
 if(!ready||settings.open||$('sorties').open)return
 if(state==='home'||state==='guide'||state==='lost'){deploy()
  if(mode===2){
   surface=[];events=[];mapY=mapHeight-H-140;plane.power=3;fortress()
  }else launchDeck(false)}
 else if(state==='pause')resume()
 else if(state==='practice'){home();cycle()}
 else if(state==='clear'){stage++;deploy(false);launchDeck(false)}
 else if(state==='won'){stage=0;deploy();launchDeck(false)}
}
function finish(dead){
 stopTrack()
 record()
 if(dead){
  panel('lost','MISIÓN '+missionNo()+'  /  '+missions[stage].toUpperCase(),'DERRIBADO','<p><b>'+number(score)+' puntos</b> · '+kills+' derribos · '+destroyed+' blancos de superficie</p><p>Vuelve a despegar desde esta misión con '+rules().lives+' vidas.</p>','REINTENTAR')
 }else{
  if(mode){
   panel('practice',modes[mode]+'  /  '+missionNo(),'VICTORIA','<p>'+commanders[stage].name+' · '+number(score)+' puntos</p><p>El progreso de campaña se conserva.</p>','ELEGIR OTRO COMBATE')
   return
  }
  if(stage===lastStage){finished=true;save('victory',missions.length)}
  openStage=max(openStage,min(lastStage,stage+1));save('stage',openStage)
  panel(stage===lastStage?'won':'clear','VICTORIA SOBRE '+commanders[stage].name.toUpperCase(),stage===lastStage?'CIELO LIBRE':'MISIÓN CUMPLIDA','<p><b>'+number(score)+' puntos</b> · '+kills+' derribos · '+destroyed+' blancos de superficie</p><p>'+(stage===lastStage?'El archipiélago está a salvo.':'Rumbo a '+missions[stage+1]+'. Recibes una reparación y tres bombas.')+'</p>',stage===lastStage?'NUEVA CAMPAÑA':'SIGUIENTE MISIÓN')
 }
}
// Crop, wingspan, speed, armour multiplier. All models face down.
const airframes=[
 [49,71,408,352,56,1.19,.8],
 [553,12,433,453,73,1.28,1],
 [1034,11,500,445,93,.96,1.35],
 [5,482,493,487,126,1.06,1],
 [503,474,530,526,166,.84,1.32],
 [1035,563,498,425,106,.9,1.5],
 [62,22,502,525,78,1.33,1],
 [627,0,627,539,147,.92,1.11]
]
function wingspan(e){return e.width*(e.runway?.43+.57*min(1,e.age/1.1):1)}
function drawRaider(e,w){
 const [x,y,a,b]=airframes[e.model],h=w*b/a
 g.save();g.translate(e.x,e.y);g.rotate(e.bank*.32)
 g.drawImage(e.model>=6?reinforcements:fleet,x,y,a,b,-w/2,-h/2,w,h)
 if(e.model===1||e.model===5){
  for(const sign of [-1,1])glow(w*sign*.09,-h*.23,w*.085,'#ff8735bb')
 }
 if(e.hit)glow(0,0,w*.21,'#ffd47277')
 g.restore()
}
function spawn(e){
 const {pattern:k,n,side:s,count}=e
 const x=k===9?300+s*[212,123,166][e.row]:[300+(n-2)*104,s>0?30:570,125+n*145,s>0?65:535,70+460*n/(count-1),90+n*103,300,90+n*105,300][k]
 const wave=e.wave??0
 const reinforce=stage>=10||wave%4===2
 const model=e.model??((stage>=10||wave%2===0)&&e.heavy&&n%2===1?7:reinforce&&!e.heavy&&n===0?6:e.heavy?3+(Math.floor(wave/2)+stage+n)%2:[0,1,2,5][(stage+wave+n)%4])
 const [,,,,width,speed,armor]=airframes[model]
 const hp=Math.max(1,Math.round(armor*(e.heavy?12+rank()*1.7:2+Math.floor(min(4,rank())/2))*rules().armor))
 const runway=stage===6&&e.n===0&&!e.heavy&&t>3&&t<waveEnd()*.88
 enemies.push({...e,model,width,speed,x:runway?278:x,y:runway?115:-65,runway,base:x,hp,max:hp,age:0,r:width*.44,fire:k===9?2.9+e.row*.53:random(.8,2.1),bank:0,hit:0})
}
function bullet(x,y,a,speed){
 speed*=rules().speed
 hazards.push({x,y,vx:sin(a)*speed,vy:cos(a)*speed})
}
function attack(e){
 const a=Math.atan2(plane.x-e.x,plane.y-e.y)
 if(e.big)return bossAttack(e)
 if(e.model===6){
  bullet(e.x,e.y+24,a,274+rank()*8);e.fire=3
  return
 }
 if(e.model===7){
  for(const side of [-1,1])for(const offset of [-.13,.13])bullet(e.x+side*27,e.y+24,a+offset+side*.12,191+rank()*9)
  e.fire=2.1;return
 }
 if(e.model===2||e.model===5){
  for(const sign of [-1,1])bullet(e.x+sign*17,e.y+12,a+sign*(e.model===5?.18:.03),180+rank()*12)
  e.fire=3.45;return
 }
 const spread=e.model===4?2:e.heavy?1:0
 for(let i=-spread;i<=spread;i++)bullet(e.x,e.y+14,a+i*.27,176+rank()*15)
 e.fire=e.heavy?1.48:3.1
}
function damage(e,d){
 if(e.hp<=0)return
 if(e.hit<=0&&e.hp>d)fx('impact',e.big?.16:.23,random(1.04,1.3),e.x)
 e.hp-=d;e.hit=.065
 if(e.hp>0)return
 if(e.big&&e.model.type!=='air')destroyed++;else kills++
 chain=2.3;streak++;bonus=min(5,1+Math.floor(streak/5))
 score+=(e.big?5000:e.heavy?420:110)*bonus
 boom(e.x,e.y,e.big?132:e.heavy?64:36)
 if(e.big){
  payload=null;winTimer=2.45;hazards=[];shots=[];notify('OBJETIVO DESTRUIDO',2)
  navigator.vibrate?.([50,30,110])
 }else if(kills%6===0||e.heavy&&Math.random()<.42){
  const type=['P','P','✦','B','+','P','✦','B'][Math.floor(kills/6-1+8)%8]
  drops.push({x:e.x,y:e.y,type})
 }
}
function hurt(){
 if(plane.inv>0||plane.roll>0||winTimer)return
 lives--;plane.inv=boss&&level>=2?2.45:2.15;plane.power=max(boss&&level>=2?2:1,plane.power-1);plane.wing=max(0,plane.wing-1)
 boom(plane.x,plane.y,59);chain=streak=0;bonus=1
 hazards=hazards.filter(b=>hypot(b.x-plane.x,b.y-plane.y)>138)
 buzz(180,.76);navigator.vibrate?.(60)
 if(lives<=0)finish(true)
}
function roll(){
 if(deck||state!=='play'||plane.wait>0||winTimer)return
 buzz(55,.26);plane.roll=.85;plane.wait=4
 fx('pass',.55,1.85,plane.x)
}
// Ground targets must first clear the HUD. Use simulation time so pauses do not count.
let groundEdge=105
function updateVisibility(obj,y,r){
 if(y-r<groundEdge||y+r>H){obj.seenAt=null;obj.exposed=false;return}
 obj.seenAt??=t
 obj.exposed=t-obj.seenAt>=.85
}
function target(){
 if(boss&&boss.hp>0&&boss.model.type!=='air'&&boss.y>105)return boss
 let best=null,near=Infinity
 for(const u of surface){
  if(u.dead||!u.exposed||u.y<105||u.y>min(plane.y+60,810))continue
  const dist=hypot(u.x-plane.x,(plane.y-u.y)*.45)
  if(dist<near){best=u;near=dist}
 }
 return best
}
function bomb(){
 if(deck||state!=='play'||!bombs||winTimer||payload)return
 const mark=target()
 if(!mark)return
 bombs--;payload={mark,x:plane.x,y:plane.y,time:0}
 fx('impact',.38,.66,plane.x)
}
const groundNames={ship:'BARCO',battery:'TORRETA',depot:'HANGAR',convoy:'CONVOY'}
function groundLock(){
 if(boss)return null
 let mark=null,best=Infinity
 for(const u of surface){
  const dy=plane.y-u.y,dx=abs(plane.x-u.x)
  if(u.dead||!u.exposed||u===payload?.mark||u.y<106||dy<62||dx>min(260,dy*.74))continue
  const cost=dx+dy*.19+(u.ship?160:0)
  if(cost<best){best=cost;mark=u}
 }
 return mark
}
function updateSurface(dt){
 for(const b of roofs)updateVisibility(b,b.base+mapY,max(26,b.r))
 for(const u of surface){
  moveTarget(u)
  updateVisibility(u,u.y,u.ship?85:u.kind==='convoy'?54:42)
  if(u.dead||!u.exposed||u.y<102||u.y>plane.y-125||boss)continue
  u.fire-=dt*rules().rate
  if(u.fire>0)continue
  const heading=Math.atan2(plane.x-u.x,plane.y-u.y)
  const count=u.ship&&level>0?1:0
  for(let n=-count;n<=count;n++)bullet(u.x,u.y,heading+n*.25,148+stage*6)
  u.fire=u.ship?2.75:2.05
  fx('gun',.31,.74,u.x)
 }
 plane.groundCD-=dt
 if(plane.groundCD<=0&&firing()){
  const mark=groundLock()
  if(mark){
   shots.push({x:plane.x,y:plane.y-22,mark})
   plane.groundCD=.135
  }
 }
 if(!payload)return
 payload.time+=dt
 if(payload.time<.38)return
 const u=payload.mark
 payload=null
 if(!u.big&&!u.exposed){bombs++;return}
 damageRoofs(u.x,u.y,105)
 if(u.big){
  boom(u.x,u.y,105);buzz(165,.72)
  hazards=hazards.filter(b=>hypot(b.x-u.x,b.y-u.y)>216)
  damage(u,u.bombDamage)
  return
 }
 destroySurface(u,true)
}
function destroySurface(u,byBomb){
 if(u.dead)return
 u.dead=true;u.fell=t;destroyed++
 if(!byBomb)damageRoofs(u.x,u.y,46)
 const pts=(u.ship?950:650)*bonus
 score+=pts
 if(destroyed%2===0)drops.push({x:u.x,y:u.y,type:'B'})
 boom(u.x,u.y,byBomb?85:53)
 if(byBomb){
 hazards=hazards.filter(b=>hypot(b.x-u.x,b.y-u.y)>216)
 buzz(170,.78)
 }
 notify((byBomb?'BOMBA':'CAÑÓN')+'  ·  '+groundNames[u.kind]+'   +'+pts,1.35)
}
function drawSurface(){
 const lock=payload?.mark||target(),aim=groundLock()
 for(const u of surface){
  if(u.y< -100||u.y>H+120)continue
  g.save();g.translate(u.x,u.y)
  if(u.dead){
   if(u.kind==='depot'){
    drawTarget(u)
    for(const offset of [-27,0,27])drawRuin(offset,offset*.25,22,4,t-u.fell)
    g.restore();continue
   }
   glow(0,0,45,'#13181ae5')
   for(let j=0;j<6;j++){
    const a=(t+j/6)%1
    g.globalAlpha=1-a;disc(a*17*sin(j),-a*49,9+a*12,'#272729')
   }
   g.restore();continue
  }
  g.save();drawTarget(u);g.restore()
  if(u.kind==='depot'&&u.hp<=u.max*.75){
   drawRuin(-27,5,21,u.hp<=u.max*.6?4:2,t-u.scar)
   if(u.hp<=u.max*.4)drawRuin(0,-7,21,u.hp<=u.max*.3?4:3,t-u.scar)
  }
  if(u.y>75){
   const y=u.ship?-93:-54
   g.save();g.translate(0,y+44)
   g.font='bold 15px Radio';g.textAlign='center'
   g.fillStyle='#061322ee';g.fillRect(-40,-63,80,26)
   g.fillStyle=u===aim?'#72faff':'#ffe6b0';g.fillText(groundNames[u.kind],0,-47)
   g.fillStyle='#061322';g.fillRect(-24,-44,48,6)
   g.fillStyle=u===aim?'#66f8ff':'#ffb940';g.fillRect(-23,-43,46*u.hp/u.max,4);g.restore()
  }
  if(!boss&&u.fire<.38&&u.y<plane.y-125)glow(0,0,32,'#ff5222ec')
  if(u===lock&&u.y>0&&(bombs||payload)){
   const r=(u.ship?36:39)+2*sin(t*7)
   for(const [color,width] of [['#29190e',5],['#ffda55',2.5]]){
    g.strokeStyle=color;g.lineWidth=width;g.beginPath()
    for(let i=0;i<4;i++){
     const a=i*PI/2
     g.moveTo(cos(a)*(r-7),sin(a)*(r-7));g.lineTo(cos(a)*(r+5),sin(a)*(r+5))
     g.moveTo(r*cos(a-.46),r*sin(a-.46));g.arc(0,0,r,a-.46,a+.46)
    }
    g.stroke()
   }
  }
  g.restore()
 }
 if(payload){
  const u=payload.time/.38,d=payload.mark
  const x=payload.x+(d.x-payload.x)*u,y=payload.y+(d.y-payload.y)*u
  g.save();g.translate(x,y);g.rotate(Math.atan2(d.x-payload.x,payload.y-d.y))
  glow(0,0,27,'#ffbf3bbb');g.fillStyle='#ffdd75';g.fillRect(-3,-8,6,27)
  g.fillStyle='#172232';g.fillRect(-2,-6,4,12);g.restore()
 }
}
function fire(){
 const p=plane
 const add=(x,vx=0,y=p.y-26)=>shots.push({x,y,vx,vy:-930})
 add(p.x-15);add(p.x+15)
 if(p.power>=2)add(p.x,0,p.y-40)
 if(p.power>=3){add(p.x-24,-165);add(p.x+24,165)}
 for(let j=0;j<p.wing;j++)add(p.x+(j?64:-64),0,p.y+18)
 p.cd=p.power===4?.076:.104
 cannon()
}
function update(dt){
 if(deck){
  deck=max(0,deck-dt)
  if(!deck)skipDeck()
  return
 }
 t+=dt;mapY+=dt*(boss?(mapHeight-H-mapY)*.06:scrollSpeed())
 toast-=dt
 if(toast<0)write('alert','')
 for(const f of effects){f.x+=f.vx*dt;f.y+=f.vy*dt;f.life-=dt}
 effects=effects.filter(f=>f.life>0)
 if(winTimer>0){
  if(Math.floor(winTimer*6)!==Math.floor((winTimer-dt)*6)&&winTimer>.7)boom(boss.x+random(-125,125),boss.y+random(-74,74),random(30,75))
  winTimer-=dt;plane.y-=dt*(winTimer<1.3?745:44)
  if(winTimer<=0){winTimer=0;launchDeck(true)}
  return
 }
 const p=plane
 p.roll=max(0,p.roll-dt);p.wait=max(0,p.wait-dt);p.inv=max(0,p.inv-dt)
 chain=max(0,chain-dt);if(!chain){streak=0;bonus=1}
 let dx=stickX+Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'))
 let dy=stickY+Number(keys.has('ArrowDown')||keys.has('KeyS'))-Number(keys.has('ArrowUp')||keys.has('KeyW'))
 if(drag){dx=(drag.tx-p.x)/19;dy=(drag.ty-p.y)/19}
 const speed=(drag?720:keys.has('ShiftLeft')?193:417)/max(1,hypot(dx,dy))
 p.vx+=(dx*speed-p.vx)*min(1,dt*29);p.vy+=(dy*speed-p.vy)*min(1,dt*29)
 p.x=clip(p.x+p.vx*dt,32,W-32);p.y=clip(p.y+p.vy*dt,119,H-76)
 p.cd-=dt;if(p.cd<=0&&firing())fire()
 while(events.length&&t>=events[0].time)spawn(events.shift())
 if(!boss&&t>waveEnd())fortress()
 updateSurface(dt)
 tapFire=false
 if(winTimer){enemies=[];return}
 const ed=dt
 for(const e of enemies){
  if(e.hp<=0)continue
  const old=e.x,a=e.age+=ed;e.hit=max(0,e.hit-dt);e.fire-=ed*rules().rate
  if(e.big){
   moveBoss(e)
  }else{
   const s=e.side
   if(e.pattern===9){
    const cruise=[233,187,144][e.row]
    const exit=clip((a-2.65)/1.45,0,1)
    e.y+=ed*(cruise+(e.speed*160-cruise)*exit)
    e.x=e.base+s*(14*sin(a*1.6+stage)-exit*(e.row===2?128:92))
   }else e.y+=ed*e.speed*(e.heavy?106:167+rank()*11)
   if(e.runway){e.x=278+e.side*172*clip((a-1)/2,0,1);e.y-=ed*max(0,1-a)*143}
   else if(e.pattern===1)e.x=e.base+s*(a*142+51*sin(2.5*a))
   else if(e.pattern===3)e.x=300-s*224*cos(a*1.32)
   else if(e.pattern===4)e.x=e.base+54*sin(a*2.35+e.n)
   else if(e.pattern===6)e.x=300+e.side*222*sin(a*1.6+e.n*.8)
   else if(e.pattern===7)e.x=e.base+e.side*52*sin(a*2)
   else if(e.pattern===8)e.x=300+(e.n%2?1:-1)*(198-149*sin(a*1.4))
   else if(e.pattern!==9)e.x=e.base+32*sin(a*1.7)
   if(e.model===6&&e.pattern!==9&&!e.runway){
    if(e.lockX===undefined)e.lockX=clip(p.x,52,W-52)
    e.x=e.base+(e.lockX-e.base)*clip((a-.2)/1.32,0,1)
   }
   e.bank=clip((old-e.x)/ed*.002,-.84,.84)
  }
  if(e.fire<=0&&e.y>104&&(e.big||e.y<p.y-95))attack(e)
  if(e.big?e.model.type==='air'&&bossContact(e,p.x,p.y):abs(p.x-e.x)<e.r*.85+7&&abs(p.y-e.y)<e.r*.55+7){hurt();if(state!=='play')return}
 }
 for(const s of shots){
  if(s.mark){
   const u=s.mark,dx=u.x-s.x,dy=u.y-s.y,d=hypot(dx,dy)
   if(u.dead||!u.exposed||payload?.mark===u){s.used=true;continue}
   if(d<20){
    s.used=true
    effects.push({x:u.x,y:u.y,vx:0,vy:0,r:19,life:.17,ttl:.17,ring:true})
    fx('impact',.35,random(.9,1.15),u.x)
    if(--u.hp<=0)destroySurface(u,false);else u.scar=t
   }else{
    s.x+=dt*1140*dx/d;s.y+=dt*1140*dy/d
   }
   continue
  }
  s.x+=s.vx*dt;s.y+=s.vy*dt
  for(const e of enemies){
   if(e.hp<=0||e.y<(e.big?150:0))continue
   const hit=e.big?bossContact(e,s.x,s.y):Number(abs(e.x-s.x)<e.r+2&&abs(e.y-s.y)<e.r*.62+6)
   if(hit){
    s.used=true;damage(e,hit)
    effects.push({x:s.x,y:s.y,vx:random(-90,90),vy:110,r:5,life:.115,ttl:.115})
    break
   }
  }
  if(s.used||winTimer)continue
  if(p.y-s.y<280)damageRoofs(s.x,s.y)
  for(const u of surface){
   if(u.dead||!u.exposed||u.y<55||payload?.mark===u)continue
   const w=u.ship?20:u.kind==='convoy'?17:32,h=u.ship?67:u.kind==='convoy'?21:32
   if(abs(s.x-u.x)>w||abs(s.y-u.y)>h)continue
   s.used=true
   effects.push({x:s.x,y:s.y,vx:random(-55,55),vy:55,r:5,life:.15,ttl:.15})
   fx('impact',.23,1.12,u.x)
   if(--u.hp<=0)destroySurface(u,false);else u.scar=t
   break
  }
 }
 shots=shots.filter(s=>!s.used&&s.y>0)
 enemies=winTimer?[]:enemies.filter(e=>e.hp>0&&e.y<H+90&&e.x>-100&&e.x<W+100)
 for(const b of hazards){
  b.x+=b.vx*ed;b.y+=b.vy*ed
  if((b.x-p.x)**2+(b.y-p.y)**2<14**2){b.used=true;hurt();if(state!=='play')return}
 }
 hazards=hazards.filter(b=>!b.used&&b.x>-12&&b.x<W+12&&b.y>-20&&b.y<H+12)
 for(const d of drops){
  d.y+=dt*116
  const dist=hypot(d.x-p.x,d.y-p.y)
  if(dist<120){d.x+=(p.x-d.x)*dt*5;d.y+=(p.y-d.y)*dt*5}
  if(dist<44){
   if(d.type==='P')p.power=min(4,p.power+1)
   if(d.type==='B')bombs=min(5,bombs+1)
   if(d.type==='+')lives=min(5,lives+1)
   if(d.type==='✦')p.wing=min(2,p.wing+1)
   score+=250;d.used=true;note(490,980,.19,.3,'triangle');note(980,1470,.18,.19,'triangle',.086)
  }
 }
 drops=drops.filter(d=>!d.used&&d.y<H+36)
}
function disc(x,y,r,c){
 g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=c;g.fill()
}
function glow(x,y,r,c){
 const m=g.createRadialGradient(x,y,0,x,y,r);m.addColorStop(0,c);m.addColorStop(1,c.slice(0,7)+'00')
 g.fillStyle=m;g.fillRect(x-r,y-r,r*2,r*2)
}
function aircraft(id,x,y,width,tilt=0,turn=0,hit=0){
 const f=[[7,38,620,559],[676,53,525,530],[4,635,620,571],[627,620,627,590]][id],h=width*f[3]/f[2]
 g.save();g.translate(x,y)
 g.rotate((id?PI:0)+(id?tilt:-tilt)*.46)
 const c=turn?cos(turn*TAU):1
 g.scale(c*(1-abs(tilt)*.22),1)
 g.drawImage(sprites,...f,-width*.5,-h*.5,width,h)
 for(const dx of [[0],[0],[-.17,.17],[-.31,-.15,.15,.31]][id]){
  const cy=-h*[.41,.4,.32,.294][id],cx=width*dx,r=width*[.23,.22,.115,.085][id]
  g.fillStyle='#fffeee70';g.beginPath();g.ellipse(cx,cy,r*(.72+.09*cos(t*21)),r*.09,0,0,TAU);g.fill()
  if(id===3)disc(cx,cy+4,2.4,'#ffb948')
 }
 if(hit>0)glow(0,0,width*.18,'#ffb15644')
 g.restore()
}
function playerAircraft(x,y,width,tilt=0,turn=0){
 if(!fighter)return aircraft(0,x,y,width,tilt,turn)
 const w=width*1.1,h=w*twinArt.height/twinArt.width
 g.save();g.translate(x,y);g.rotate(-tilt*.46)
 g.scale(cos(turn*TAU)*(1-abs(tilt)*.22),1)
 // Keep the vulnerable point inside the cockpit, above the tail booms.
 g.drawImage(twinArt,-w*.5,-h*.34,w,h)
 for(const side of [-1,1]){
  g.fillStyle='#fffeee88';g.beginPath()
  g.ellipse(side*w*.153,-h*.207,w*(.127+.015*cos(t*39)),w*.011,0,0,TAU);g.fill()
 }
 g.restore()
}
function render(){
 g.setTransform(ratio*scale,0,0,ratio*scale,left*ratio,topY*ratio)
 routeBackdrop()
 g.save();g.beginPath();g.rect(0,-topY/scale,W,H+2*topY/scale);g.clip()
 if(deck){showDeck();g.restore();return}
 const p=plane
 drawRoofs()
 drawSurface()
 shadow(p.x,p.y,85,p.vx*.00022)
 for(const e of enemies){
  if(e.big){if(e.model.type==='air')shadow(e.x,e.y,e.model.size,PI)}
  else shadow(e.x,e.y,wingspan(e)*.9,PI+e.bank*.46)
 }
 weather()
 if(winTimer>0)drawBoss(boss)
 for(const e of enemies){
  if(e.big){drawBoss(e);continue}
  const w=wingspan(e)
  glow(e.x+10,e.y+24,w*.54,'#0312228a')
  drawRaider(e,w)
  if(e.heavy){
   g.fillStyle='#ff5026';g.fillRect(e.x-w*.24,e.y+w*.045,w*.48*max(0,e.hp/e.max),2.5)
  }
 }
 for(const s of shots){
  if(s.mark){
   g.save();g.translate(s.x,s.y);g.rotate(Math.atan2(s.mark.x-s.x,s.y-s.mark.y))
   g.fillStyle='#083343';g.fillRect(-4,0,8,24)
   g.fillStyle='#52faff';g.fillRect(-2.5,0,5,21);g.fillStyle='#fff';g.fillRect(-1,0,2,15)
   g.restore();continue
  }
  g.fillStyle='#ffe74766';g.fillRect(s.x-3,s.y,6,24)
  g.fillStyle='#fff9ab';g.fillRect(s.x-1.6,s.y,3.2,17)
 }
 for(const d of drops){
  const c=d.type==='P'?'#ffcd55':d.type==='B'?'#ffa77c':'#67ffe3'
  glow(d.x,d.y,39,c+'99');disc(d.x,d.y,18,c);disc(d.x,d.y,15,'#0c2940')
  g.font='24px Radio';g.textAlign='center';g.fillStyle=c;g.fillText(d.type,d.x,d.y+8)
 }
 for(const f of effects){
  const u=f.life/f.ttl
  g.globalAlpha=min(1,u*2)
  if(f.ring){
   g.strokeStyle='#fff4a8aa';g.lineWidth=u*4;g.beginPath();g.arc(f.x,f.y,(1-u)*f.r*1.24,0,TAU);g.stroke()
   glow(f.x,f.y,f.r*(1.15-u*.48),'#ffc54ace')
  }else if(f.smoke)disc(f.x,f.y,(2-u)*f.r,'#352f36ad')
  else disc(f.x,f.y,f.r*u,u>.68?'#fffbd9':u>.35?'#ffb329':'#fb5618')
 }
 g.globalAlpha=1
 if(p.roll||p.inv>0){
  const R=p.roll?58:45
  glow(p.x,p.y,R*1.44,'#4efbff6b')
  g.strokeStyle='#93faffbd';g.lineWidth=2;g.beginPath();g.arc(p.x,p.y,R,t*6,t*6+5.25);g.stroke()
 }
 for(let j=0;j<p.wing;j++)aircraft(0,p.x+(j?64:-64),p.y+35,47,-p.vx*.0004,p.roll/.85)
 for(let s of [-1,1]){
  const a=g.createLinearGradient(0,p.y,0,p.y+84);a.addColorStop(0,'#cdfbffb5');a.addColorStop(1,'#cdfbff00')
  g.fillStyle=a;g.fillRect(p.x+s*(fighter?15:24)-1.3,p.y,2.6,84)
 }
 playerAircraft(p.x,p.y,91,-p.vx*.0005,p.roll/.85)
 disc(p.x,p.y,5,'#001c35');disc(p.x,p.y,3.1,'#78fff4')
 for(const b of hazards){
  disc(b.x,b.y,8.3,'#391320');disc(b.x,b.y,7,'#ff3e1a');disc(b.x,b.y,4.4,'#ffdc45');disc(b.x-1,b.y-1,2.8,'#fffbea')
 }
 g.restore()
 write('points',number(score));write('sector','MISIÓN '+missionNo())
 write('life','◆'.repeat(max(0,lives)));write('gun','CAÑÓN '+p.power)
 write('bonus','×'+bonus);write('weapon',['','DOBLE','TRIPLE','ABANICO','RÁFAGA'][p.power])
 write('escorts','ESCOLTAS  '+p.wing+' / 2')
 $('progress').style.width=100*min(1,t/(waveEnd()))+'%'
 $('boss').hidden=!boss||winTimer>0
 if(boss){write('bossName',commanders[stage].name.toUpperCase());$('bossHP').style.width=100*max(0,boss.hp/boss.max)+'%'}
 write('bomb','✹  BOMBA  '+bombs);write('roll',p.wait>0?'⟳  '+p.wait.toFixed(1)+' s':'⟳  TONEL')
 $('roll').disabled=p.wait>0;$('bomb').disabled=!bombs||!!payload||!target()||!!winTimer
}
function frame(now){
 gamepad()
 if(state==='play'){
  acc+=min(.085,(now-last)/1000)
  while(acc>=1/120&&state==='play'){update(1/120);acc-=1/120}
  render()
 }
 last=now;requestAnimationFrame(frame)
}
const sorties=$('sorties')
let cursor=0,browse=0
function missionColumns(){return Number(getComputedStyle($('grid')).getPropertyValue('--columns'))}
function focusMission(i){
 cursor=(i+missions.length)%missions.length
 $('grid').children[cursor].focus()
}
function browseMode(i){
 browse=i
 for(const [j,b] of [...$('modes').children].entries())b.setAttribute('aria-pressed',j===i)
 write('hint',['Completa cada misión para abrir la siguiente.','Elige cualquier misión sin cambiar tu campaña.','Entra directamente al combate con el jefe.'][i])
 $('grid').replaceChildren()
 for(const [j,name] of missions.entries()){
  const b=document.createElement('button'),locked=!i&&j>openStage
  const [img,half]=terrain[j]
  b.style.setProperty('--map','url(route'+img+'.png)')
  b.style.setProperty('--side',half?'right':'left')
  b.setAttribute('aria-disabled',locked)
  const status=locked?'BLOQUEADA':i===0&&(finished||j<openStage)?'✓ COMPLETADA':i===2?'JEFE':i?'LIBRE':'DISPONIBLE'
  b.innerHTML='<small>'+String(j+1).padStart(2,'0')+'　'+status+'</small><b>'+name+'</b><span>'+commanders[j].name+'</span>'
  b.onfocus=()=>cursor=j
  b.onclick=()=>{
   if(locked){write('hint','Completa '+missions[j-1]+' o elige Libre para jugar ahora.');return}
   score=0;mode=browse;stage=j;select();sorties.close();$('play').focus()
  }
  $('grid').append(b)
 }
 focusMission(cursor)
}
function cycle(){
 cursor=stage;sorties.showModal();browseMode(mode)
}
$('cancelMap').onclick=()=>sorties.close()
for(const [i,b] of [...$('modes').children].entries())b.onclick=()=>browseMode(i)
function soundLabel(){write('sound',muted?'SILENCIO':'◖))  AUDIO')}
$('sound').onclick=()=>{muted=!muted;save('mute',+muted);if(master)master.gain.value=muted?0:.46;audio();if(muted)stopTrack();else music();soundLabel()}
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{write('full','—')}}
$('full').hidden=!document.fullscreenEnabled||location.protocol==='file:'&&/; wv\)/.test(navigator.userAgent)
$('mission').onclick=cycle;$('play').onclick=accept;$('accept').onclick=accept;$('pause').onclick=pause;$('back').onclick=home;$('help').onclick=guide
for(const [id,action] of [['roll',roll],['bomb',bomb]]){
 $(id).onpointerdown=e=>{e.preventDefault();action()}
 $(id).onclick=e=>{if(!e.detail)action()}
}
const trigger=$('trigger')
trigger.onpointerdown=e=>{
 if(!manual||deck||state!=='play'||triggerId!==null)return
 e.preventDefault();trigger.setPointerCapture(e.pointerId)
 triggerId=e.pointerId;tapFire=true
}
trigger.onlostpointercapture=trigger.onpointerup=trigger.onpointercancel=e=>{
 if(triggerId===e.pointerId)triggerId=null
}
sky.onpointerdown=e=>{
 if(state!=='play'||drag)return
 if(deck){skipDeck();return}
 sky.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,tx:plane.x,ty:plane.y}
}
sky.onpointermove=e=>{
 if(!drag||e.pointerId!==drag.id)return
 drag.tx=clip(drag.tx+(e.clientX-drag.x)*1.22/scale,32,W-32)
 drag.ty=clip(drag.ty+(e.clientY-drag.y)*1.22/scale,119,H-76)
 drag.x=e.clientX;drag.y=e.clientY
}
sky.onlostpointercapture=sky.onpointercancel=sky.onpointerup=e=>{if(drag?.id===e.pointerId)drag=null}
onkeydown=e=>{
 if(settings.open)return
 const k=e.code
 if(sorties.open){
  const shift={ArrowLeft:-1,ArrowRight:1,ArrowUp:-missionColumns(),ArrowDown:missionColumns()}[k]
  if(shift||k==='KeyX'){
   e.preventDefault()
   if(shift)focusMission(cursor+shift)
   else browseMode((browse+1)%3)
  }
  return
 }
 if(state==='home'&&['Digit1','Digit2','Numpad1','Numpad2'].includes(k)){
  e.preventDefault();chooseFighter(Number(k.endsWith('2')));return
 }
 if(state==='home'&&e.target.closest?.('#hangar')&&['Space','Enter'].includes(k))return
 if(state==='home'&&k==='Enter'&&e.target.tagName==='BUTTON'&&!e.target.dataset.fire)return
 if(!['KeyZ','KeyC','Space','KeyX','KeyP','Escape','Enter','ArrowLeft','ArrowUp','ArrowDown','ArrowRight','KeyW','KeyS','KeyA','KeyD','ShiftLeft','KeyM','KeyF'].includes(k))return
 e.preventDefault();if(e.repeat)return
 keys.add(k)
 if(k==='KeyC'&&['home','pause','play'].includes(state))toggleFireMode()
 else if(k==='KeyM')$('sound').click()
 else if(k==='KeyF')$('full').click()
 else if(state==='play'){
  if(deck&&['Enter','Space'].includes(k)){skipDeck();return}
  if(k==='KeyZ'&&manual&&!deck)tapFire=true
  if(k==='Space')roll()
  if(k==='KeyX')bomb()
  if(k==='KeyP'||k==='Escape')pause()
 }else if(k==='Enter'||k==='Space'||state==='pause'&&(k==='KeyP'||k==='Escape'))accept()
 else if(k==='Escape')home()
 else if(state==='home'&&k==='ArrowLeft')chooseFighter(1-fighter)
 else if(state==='home'&&k==='ArrowRight')cycle()
 else if(state==='home'&&k==='ArrowUp')difficulty((level+1)%profiles.length)
}
onkeyup=e=>keys.delete(e.code)
onblur=()=>{keys.clear();pause()}
document.onvisibilitychange=()=>{if(document.hidden)pause()}
for(const [i,el] of [...$('levels').children].entries())el.onclick=()=>difficulty(i)
difficulty(level)
$('play').disabled=true;soundLabel();home()
Promise.all([finaleArt.decode(),twinArt.decode(),reinforcements.decode(),fleet.decode(),bossArt.decode(),targetArt.decode(),carrier.decode(),...scenery.map(img=>img.decode()),sprites.decode(),sea.decode(),document.fonts.ready]).then(()=>{
 ready=true;$('play').disabled=false;if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>requestAnimationFrame(frame));else requestAnimationFrame(frame)
}).catch(()=>write('play','ERROR AL CARGAR · REABRE EL JUEGO'))
if('serviceWorker' in navigator&&/^https?:/.test(location.protocol))navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{})
