names.push('ROKO','RIN','ZHEN','SOL','NEXO','IRA','ZAHRA','MAKO')
colors.push('#d680ff','#ff5286','#65ffa3','#ffd542','#90baff','#ff714b','#35f1be','#ff985e')
const centers=[183,549,933,1324,166,520,894,1330,189,521,907,1326,178,518,886,1310,164,543,901,1242,177,529,908,1309]
function roko(k,y,reflection=false){
 if(k===13)k=0
 else if(k===14)k=1
 else if(k===24)k=13
 else if(k===25)k=14
 let j=k%12,second=k>=12,left=j%4*384,right=left+384,top=[0,second?340:339,second?679:682][floor(j/4)],bottom=[second?340:339,second?679:682,1024][floor(j/4)]
 if(!second){
 if(j===4)right=355
 if(j===5)left=355
 if(j===10)right=1125
 if(j===11)left=1125
 }else{
 if(j===6)right=1141
 if(j===7){left=1141;top=359;bottom=665}
 if(j===11){top=666;left=1210}
 if(j===9)right=753
 if(j===10)left=753
 if(k===13)bottom=271
 if(k===14)bottom=319
 }
 let scale=k===11?1.77:k===13?1.55:1.46
 g.save();g.translate(0,y);g.scale(scale,reflection?-.62*scale:scale)
 if(reflection)g.globalAlpha*=.15
 g.drawImage(sheets[second?6:5],left,top,right-left,bottom-top,left-centers[k],top-bottom,right-left,bottom-top)
 g.restore()
}
// The white matte outside the ink outline is a color key in this atlas.
function prepareAtlas(img){
 const c=document.createElement('canvas');c.width=img.width;c.height=img.height
 let ctx=c.getContext('2d');ctx.drawImage(img,0,0)
 let data=ctx.getImageData(0,0,c.width,c.height),d=data.data
 for(let j=3;j<d.length;j+=4){
  const lo=Math.min(d[j-3],d[j-2],d[j-1])
  if(d[j]<244&&lo>162)d[j]=0
 }
 ctx.putImageData(data,0,0);return c
}
function specialFX(p,k){
 if(!p.act||!(k===7||k===9))return
 let upper=p.act.move==='upper',knee=p.act.move==='knee'
 if(!upper&&!knee)return
 let u=(p.act.t-(upper?.129:.175))/(upper?.277:.28)
 if(u<0||u>1)return
 op(sin(u*PI)*.92,()=>{
  g.translate(p.x,F);g.scale(dir(p.i),1);g.globalCompositeOperation='lighter'
  let c=color(p.i)
  if(upper){
   for(let n=0;n<4;n++)arc(-65,-416,196-n*9,-.85,1.42-u*.5,n?c+'9a':white,9-2*n)
   glow(99,-480,86,96,c+'b4')
  }else{
   for(let n=0;n<9;n++){let y=-218-n*16;poly(n%3?c+'77':'#fff4cf85',130,y,-220-140*r(n),y+46,-38,y+12)}
   glow(148,-290,70,72,c+'da')
  }
 })
}
const $=s=>document.getElementById(s),keys=new Set(),pointers=new Map(),rand=Math.random
let rival=3,choice=0,level=1,scene='menu',time=0,clock=60,age=0,freeze=0,shake=0,flash=0,win=-1,players=[],shots=[],fx=[],rest=0,think=0,decision={},local=false,previous='',audio,master,enabled=true,beat=0,nextBeat=0
const dir=i=>i?-1:1,who=i=>simulating?simPair[i]:activePair?activePair[i]:i?rival:choice,color=i=>colors[who(i)],clamp=(x,l,h)=>max(l,min(h,x))
function tone(a,b,d,v,type='sine',delay=0,bus=master){
 if(simulating||!audio||!enabled)return
 let o=audio.createOscillator(),m=audio.createGain(),t=audio.currentTime+delay
 o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d)
 m.gain.setValueAtTime(.001,t);m.gain.exponentialRampToValueAtTime(v,t+.006);m.gain.exponentialRampToValueAtTime(.001,t+d)
 o.connect(m);m.connect(bus);o.start(t);o.stop(t+d+.01)
}
let hitBus
function unlock(){
 if(!enabled)return
 try{if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();master=audio.createGain();master.gain.value=settings.fx;master.connect(audio.destination)
  hitBus=audio.createGain();hitBus.gain.value=2
  const limiter=audio.createDynamicsCompressor()
  limiter.threshold.value=-2;limiter.knee.value=3;limiter.ratio.value=10
  limiter.attack.value=.002;limiter.release.value=.085
  hitBus.connect(limiter);limiter.connect(master)
 }audio.resume()}catch{}
}
const tracks=TRACK_DATA,score=new Audio(tracks[0])
let song=0
score.loop=true;score.preload='auto';score.volume=.43
function soundtrack(reset=false){
 if(song!==choice){song=choice;score.src=tracks[song]}
 if(reset)score.currentTime=0
 if(enabled&&['intro','fight'].includes(scene))score.play().catch(()=>{})
 else score.pause()
}
function burst(length,lo,hi,volume,pan=0,wait=0,attack=.006,bus=master){
 if(simulating||!audio||!enabled)return
 const t=audio.currentTime+wait,n=audio.createBufferSource(),d=audio.createBuffer(1,Math.ceil(audio.sampleRate*length),audio.sampleRate),v=d.getChannelData(0)
 for(let j=0;j<v.length;j++)v[j]=rand()*2-1
 const f=audio.createBiquadFilter(),amp=audio.createGain(),p=audio.createStereoPanner()
 f.type='bandpass';f.Q.value=.76;f.frequency.setValueAtTime(lo,t);f.frequency.exponentialRampToValueAtTime(hi,t+length)
 amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(volume,t+attack);amp.gain.exponentialRampToValueAtTime(.0001,t+length)
 p.pan.value=pan;n.buffer=d;n.connect(f);f.connect(amp);amp.connect(p);p.connect(bus);n.start(t)
}
function impact(block,m,x){
 if(!audio||!enabled||simulating)return
 // Give hits their own mix, limiting peaks before they reach the master.
 const hitTone=(a,b,d,v,type,delay)=>tone(a,b,d,v,type,delay,hitBus)
 const hitNoise=(d,l,h,v,pan,wait,attack)=>burst(d,l,h,v,pan,wait,attack,hitBus)
 const pan=clamp((x-800)/900,-.77,.77)
 if(block){
  burst(.074,1530,365,.47,pan)
  tone(206,84,.104,.21,'triangle')
  burst(.105,720,160,.28,pan,.014)
  return
 }
 const power=m==='power',heavy=['heavy','axe','throw','skill','upper','knee','airKick','kick','sweep','cross'].includes(m)
 hitTone(power?120:heavy?168:236,power?27:heavy?43:67,power?.71:heavy?.33:.19,.74)
 hitTone(heavy?102:156,54,.164,.3,'triangle')
 hitNoise(.044,6300,1340,.76,pan,0,.002)
 hitNoise(.12,3300,440,.65,pan,.009)
 if(m==='upper'||m==='skill')hitNoise(.21,480,2150,.32,pan,.025)
 hitNoise(power?.84:heavy?.43:.23,heavy?710:1100,113,1.32,pan,.009)
 if(power){hitNoise(.85,5100,220,.71,-pan,.048);hitTone(660,69,.62,.25,'triangle')}
 if(heavy)hitNoise(.14,2140,310,.4,-pan,.065)
}
function swing(m,i){
 let kick=['skill','knee','airKick','kick','sweep'].includes(m),air=m.startsWith('air')
 burst(kick?.34:.21,kick?490:1050,air?4800:3300,kick?.55:.41,i?.33:-.33,0,kick?.102:.053)
 if(air)burst(.26,3400,510,.29,i?-.4:.4,.056)
}
function person(i){return {i,x:i?1170:430,y:0,vy:0,dx:0,hp:100,lag:100,mana:55,guard:false,stun:0,knock:0,act:null,chain:0,combo:0,block:0,warning:0}}
function initialize(){
 players=[person(0),person(1)];age=0;clock=60;shake=flash=freeze=0;shots=[];fx=[];decision={};rest=[1.28,.82,.39,.27,.18][level];think=.18;leftAI={rest,think,decision:{}};win=-1;nextBeat=0;beat=0;release()
}
function show(mode){
 if(mode==='menu')activePair=null
 scene=mode;age=0;release();soundtrack(mode==='intro'&&previous!=='intro')
 let home=mode==='menu',pause=mode==='pause',live=mode==='fight'||mode==='intro'
 $('panel').hidden=live||mode==='finish';$('panel').classList.toggle('compact',!home)
 $('touch').hidden=!live;$('pause').hidden=!live&&!pause;$('pause').textContent=pause?'Continuar':'Pausa'
 $('setup').hidden=!home;$('menu').hidden=home
 $('tag').textContent=home?'ARCADE   /   VERSUS':pause?'COMBATE EN PAUSA':win<0?'FIN DEL ASALTO':names[who(win)]+'  /  '+(win?(local?'JUGADOR 2':'CPU'):'JUGADOR 1')
 $('banner').innerHTML=home?'DUELO<span>AL OCASO</span>':pause?'PAUSA':win<0?'EMPATE':win&&!local?'DERROTA':'VICTORIA'
 $('start').textContent=home?'JUGAR':pause?'CONTINUAR':'REVANCHA'
 if(home){run=null;syncRival()}
 board(championship&&mode==='result');updateRunUI(mode)
}
let wasAge=0
function toggle(){
 if(role==="invitado")return
 if(scene==='pause'){show(previous);age=wasAge;unlock()}
 else if(['intro','fight'].includes(scene)){previous=scene;wasAge=age;show('pause')}
}
function start(){if(role==="invitado")return;unlock();if(scene==='pause')return toggle()
 if(championship){
  if(league.length===rounds)league=[]
  selectStage()
  if(duo())activePair=nextPair()
  else rival=fixtures(league.length)[0][1]
 }
 prepareBout();initialize();applyBout();previous='';show('intro');speak('¡Lucha!');tone(320,480,.38,.29)}
$('start').onclick=start;$('menu').onclick=()=>{disconnectRoom();initialize();show('menu')};$('pause').onclick=toggle
$('sound').onclick=()=>{enabled=!enabled;$('sound').textContent='Sonido · '+(enabled?'Sí':'No');if(enabled)unlock();else window.speechSynthesis?.cancel();soundtrack();if(master)master.gain.value=enabled?settings.fx:0;tone(400,680,.1,.2)}
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('box').requestFullscreen()}catch{$('full').textContent='Usa el modo horizontal'}}
for(let group of ['choose','level'])Array.from($(group).querySelectorAll('button')).forEach((el,n)=>el.onclick=()=>{
 for(let item of $(group).querySelectorAll('button'))item.setAttribute('aria-pressed',String(item===el))
 if(group==='choose'){if(n===rival)rival=choice;choice=n;syncRival();soundtrack();if(enabled)score.play().catch(()=>{})}else {level=n;if(championship)syncRival()}
})
Array.from($('mode').children).forEach((el,i)=>el.onclick=()=>{
 modePlus='';run=null;local=i>=2;championship=i===1||i===2
 for(const button of $('mode').children)button.setAttribute('aria-pressed',String(button===el))
 $('level').hidden=local&&!championship;$('second').hidden=!local||championship
 syncRival()
})
function syncRival(){
 $('rival').hidden=championship&&!local;$('leagueInfo').hidden=!championship
 if(championship)previewLeague()
 else {updateRunUI('menu');if(!modePlus)$('start').textContent='JUGAR'}
 $('location').textContent=stages[stageId()]+'   ·   ♫ '+themes[choice]
 $('keyhelp').hidden=local
 $('vshelp').hidden=!local
 $('choose').querySelector('legend').textContent=local?'Jugador 1':'Elige tu luchador'

 if(modePlus==='Historia')$('location').textContent=stories[choice]
 hints()
 $('rival').textContent=(local?'Jugador 2 · ':'Rival · ')+names[rival]+'  ⟳'
 $('rival').setAttribute('aria-label',(local?'Cambiar jugador 2. Ahora ':'Cambiar rival. Ahora ')+names[rival])
}
function cycleRival(delta){
 if(championship&&!local)return
 do{rival=(rival+delta+names.length)%names.length}while(rival===choice)
 syncRival()
}
$('rival').onclick=()=>cycleRival(1)
for(let el of document.querySelectorAll('[data-key]')){
 let key=el.dataset.key
 el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);pointers.set(e.pointerId,key);el.classList.add('down');const i=isCPU(0)?1:0;if(["super","punch","kick"].includes(key))inputs[i].held.add(key);press(key,i)}
 el.onlostpointercapture=el.onpointerup=el.onpointercancel=e=>{pointers.delete(e.pointerId);if(![...pointers.values()].includes(key)){el.classList.remove('down');inputs[isCPU(0)?1:0].held.delete(key)}}
 el.oncontextmenu=e=>e.preventDefault()
}
onblur=()=>{if(scene==='fight'||scene==='intro')toggle();release()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)onblur()})
// Wind-up, active time, recovery, reach and damage
const moveset={throw:[.12,.08,.51,275,17],heavy:[.195,.11,.4,355,16],axe:[.26,.14,.42,415,19],upper:[.155,.145,.32,274,15],knee:[.216,.123,.305,260,12],jab:[.098,.089,.133,294,6],cross:[.15,.095,.203,345,10],kick:[.212,.102,.26,399,13],sweep:[.19,.1,.3,389,11],airPunch:[.058,.164,.089,344,9],airKick:[.109,.202,.121,402,14],power:[.31,.11,.32,0,19]}
function begin(p,move){
 if(move==='ultimate'){
  if(p.y||p.mana<100){p.warning=.63;return}
  p.mana=40;begin(p,'power');p.act.ultimate=true;p.act.charged=true
  announce(p,'¡DEFINITIVO!');return
 }
 if(move==='throw'&&p.y)return
 if(move==='jab'||move==='cross'||move==='kick'||move==='skill'){
  p.repeat=p.lastMove===move?p.repeat+1:1;p.lastMove=move
 }
 if(move==='skill'){p.airDir=0;burst(.38,300,3700,.41);tone(175,510,.2,.11,'triangle')}
 if(move==='power'&&p.y>0)return; if(move==='power'&&p.mana<40){p.warning=.63;return}
 if(move==='power'){p.mana-=40;tone(140,920,.34,.23,'triangle')}
 if(move==='upper'||move==='knee')burst(.28,290,2450,.56,p.i?.31:-.31,.05,.106)
 if(isCPU(p.i)){
  const delay=[1.44,.88,.36,.25,.18][level]+rand()*[.86,.55,.3,.23,.16][level]
  if(p.i)rest=delay
  else leftAI.rest=delay
 }
 p.guard=false;p.act={move,t:0,used:false};swing(move,p.i)
}
function cpu(dt,i=1){
 const b=players[i],a=players[1-i],d=abs(b.x-a.x),profile=styles[who(i)],skill=min(.96,[.29,.55,.78,.85,.9][level]+(a.repeat>=3?.09:0))
 if(i){rest-=dt;think-=dt;if(think>0)return decision}
 else {leftAI.rest-=dt;leftAI.think-=dt;if(leftAI.think>0)return leftAI.decision}
 const delay=[.36,.218,.14,.115,.095][level]*(.82+rand()*.45),wait=i?rest:leftAI.rest
 if(i)think=delay
 else leftAI.think=delay
 let v={walk:0}
 let danger=(a.act&&d<420)||shots.some(s=>s.i!==i&&abs(b.x-s.x)<480)
 let threat=shots.find(s=>s.i!==i&&abs(b.x-s.x)<(s.id===3?150:380))
 if(threat?.id===3&&!threat.bloom&&rand()<skill)v.walk=(i?b.x:W-b.x)<1240?1:-1
 else if(threat?.id===2&&rand()<skill)v.jump=true
 else if(danger&&rand()<skill*profile.guard){v.guard=true;if(a.act?.move==='sweep'&&rand()<.52){v.guard=false;v.jump=true}}
 else if(wait>0){v.walk=d>profile.space+50?-1:d<profile.space-50&&wait>.28?1:0}
 else if(!b.y&&a.guard&&d<270&&level>=2&&rand()<skill*.65)v.attack='throw'
 else if(!b.y&&b.mana>=100&&level>=2&&d>340)v.attack='ultimate'
 else if(!b.y&&d<350&&level>=2&&rand()<.16)v.attack='heavy'
 else if(!b.y&&d<410&&rand()<skill*profile.kick)v.attack='skill'
 else if(!b.y&&d>364&&d<490&&rand()<skill*.56)v.attack='knee'
 else if(!b.y&&d<271&&(a.y>0||rand()<skill*.44))v.attack='upper'
 else if(d>440){
 v.walk=-1
 if(b.mana>=40&&(who(i)!==1||d<742)&&rand()<skill*profile.power)v.attack='power'
 else if(d<645&&rand()<.16)v.jump=true
 }else if(rand()<[.43,.68,.89,.92,.96][level]){
 if(d>366)v.walk=-1
 if(d<390)v.attack=b.y>0?(rand()<.48?'airPunch':'airKick'):d>328?'kick':rand()<.19?'sweep':rand()<.5?'jab':rand()<.48?'cross':'kick'
 }else if(rand()<.43)v.guard=true
 else v.walk=d<290?1:-1
 if(!i){v.walk*=-1;leftAI.decision=v}
 else decision=v
 return v
}
function advance(p,cmd,dt){
 p.stun=max(0,p.stun-dt);p.block=max(0,p.block-dt);p.warning=max(0,p.warning-dt);p.chain=max(0,p.chain-dt)
 if(!p.chain)p.combo=0
 p.lag=max(p.hp,p.lag-23*dt);p.mana=min(100,p.mana+2.7*dt)
 p.x+=p.knock*dt;p.knock*=exp(-10*dt)
 if(p.act?.move!=='skill'){
 const airborne=p.y>0;p.vy-=1950*dt;p.y=max(0,p.y+p.vy*dt);if(!p.y){
  if(airborne){
   if(p.act?.move.startsWith('air'))p.act=null
   burst(.18,620,130,.57,p.i?.3:-.3);tone(109,46,.14,.21)
   p.dust=.19;p.airDir=0
  }
  p.vy=0
 }
 }
 p.dust=max(0,(p.dust||0)-dt)
 p.guard=false;p.dx=0
 if(p.stun>0)return
 if(p.dashUntil>time){p.x+=p.burstSpeed*dt;return}
 if(!p.act&&!p.y&&cmd.dash&&!isCPU(p.i)&&!(p.cooldown>time)){
  p.dashUntil=time+.155;p.cooldown=time+.49;p.burstSpeed=cmd.dash*1190
  if(cmd.dash!==dir(p.i))p.evade=time+.115
  p.dust=.19;burst(.19,160,2300,.33);return
 }
 if(p.act?.key&&p.act.t<.09&&['throw','ultimate'].includes(cmd.attack)){
  if(p.act.move==='power')p.mana=min(100,p.mana+40)
  if(p.act.move==='skill'){p.y=p.vy=0}
  p.act=null
 }
 if(!cmd.guard)p.guardStart=null
 else if(p.guardStart==null)p.guardStart=time
 if(p.act?.key&&['jab','cross','kick'].includes(p.act.move)){
   if(!cmd[p.act.key])p.act.released=true
   if(!p.act.released&&p.act.t>=.30){
    begin(p,p.act.key==='kick'?'axe':'heavy');announce(p,'¡FUERTE!')
   }
 }
 if(p.act){
 if(p.act.move==='power'&&!p.act.used&&!p.act.ultimate)advanceCharge(p.act,cmd.holdingPower,dt)
 else p.act.t+=dt
 let {move,t}=p.act,[w,a,b]=technique(p,move)
 if(move==='skill')stepKick(p,dt)
 else if(t>=w+a+b)p.act=null
 else if(move==='power'&&p.act.dashing&&!p.act.connected&&t<.56)p.x+=dir(p.i)*2100*dt
 else if(move==='knee'&&t<.299)p.x+=dir(p.i)*787*dt
 else if(move==='upper'&&t<.17)p.x+=dir(p.i)*243*dt
 else if(move==='cross'&&t<w)p.x+=dir(p.i)*226*dt
 }
 if(!p.act){
 if(cmd.jump&&!p.y){p.vy=915;p.y=1;p.airDir=cmd.walk||0;burst(.23,450,2800,.38);tone(97,228,.16,.16)}
 p.guard=!!cmd.guard&&!p.y
 if(cmd.attack){
 let m=cmd.attack
 if(p.y&&m!=='super'&&m!=='power')m=(m==='punch'||m==='jab'||m==='airPunch')?'airPunch':'airKick'
 if(m==='punch'&&p.guard)m='upper'
 if(m==='kick'&&!p.guard&&cmd.walk===dir(p.i)&&!isCPU(p.i))m='knee'
 if(m==='punch')m=p.combo%2?'cross':'jab'
 if(m==='kick'&&p.guard)m='sweep'
 if(m==='super')m='power'
 begin(p,m)
 if(p.act)p.act.key=cmd.attack
 if(m==='power'&&p.act&&cmd.holdingPower)p.act.charge=dt
 if(!simulating)inputs[p.i].queued=''
 }
 }
 if(!p.guard&&p.act?.move!=='skill'&&(!p.act||p.y>0)){
 if(p.y&&cmd.walk)p.airDir=cmd.walk
 p.dx=(p.y?(p.airDir||0):cmd.walk||0)*(isCPU(p.i)?[302,375,444,459,475][level]:475)
 p.x+=p.dx*dt
 }
}
function strike(a,b,m,x,y,charged=false){
 let block=b.guard||b.block>0,d=technique(a,m)[4],low=m==='sweep'
 if(a.boss)d=Math.round(1.2*d)
 if(!simulating&&b.evade>time&&m!=='throw')return
 if(m==='throw'){if(b.y>0)return;block=false}
 if(m==='power')d=Math.round(powers[who(a.i)].damage*(charged===2?2:charged?1.5:1))
 if(block&&(low||(m==='power'&&who(a.i)===2)))block=false
 if(!simulating&&block&&b.guard&&b.guardStart!=null&&time-b.guardStart<.095&&m!=='power'&&!isCPU(b.i)){
  a.stun=.38;a.act=null;a.knock=-dir(a.i)*550;b.mana=min(100,b.mana+14)
  announce(b,'¡CONTRA!');freeze=.09;impact(true,m,x);fx.push({x,y,i:a.i,block:true,age:0});return
 }
 if(!block&&m==='kick'&&a.sequence==='jab,cross'&&a.chain>0){d+=7;announce(a,'¡TRIPLE!')}
 if(block)d=m==='power'?3:0
 b.hp=max(0,b.hp-d)
 b.knock=dir(a.i)*(block?388:m==='power'?1700:low?1140:m==='jab'?413:853)
 if(block)b.block=.14
 else{
 b.act=null;b.airDir=0;b.guard=false;b.stun=m==='upper'?.52:m==='power'?.47:low?.4:.238
 if(m==='skill'){b.vy=kicks[who(a.i)].lift?620:270;b.knock=dir(a.i)*1230;b.stun=.38}
 else if(m==='upper'){b.vy=559;b.knock=dir(a.i)*1350}
 else if(m==='knee')b.knock=dir(a.i)*1550
 else if(low||m==='power')b.vy=low?318:443
 if(m==='throw'){b.vy=740;b.knock=dir(a.i)*2400;b.stun=.66;announce(a,'¡LANZAMIENTO!')}
 a.sequence=m==='jab'?'jab':m==='cross'&&a.sequence==='jab'?'jab,cross':''
 a.combo++;a.chain=.82;b.chain=0;b.combo=0
 }
 a.mana=min(100,a.mana+(m==='power'?0:block?4:11));b.mana=min(100,b.mana+d*.67)
 if(simulating)return
 fx.push({x,y,i:a.i,block,move:m,age:0})
 freeze=max(freeze,block?.028:m==='power'?.104:m==='jab'?.044:.061)
 if(!block){
  shake=max(shake,m==='power'?14:m==='jab'?3:7)
  if(m==='power')flash=.075
 }
 impact(block,m,x);feedback(b,block,m)
}
function combat(dt){
 if(!simulating&&modePlus==='Práctica'){
  for(const p of players){p.mana=100;if(p.hp<=0||(!p.stun&&!p.chain&&!players[1-p.i].chain))p.hp=100}
 }else clock=max(0,clock-dt)
 const cmd=!simulating&&modePlus==='Práctica'?{guard:settings.dummy}:isCPU(1)?cpu(dt):human(1,dt)
 const first=isCPU(0)?cpu(dt,0):human(0,dt)
 advance(players[0],first,dt);first.attack=null;first.jump=false
 advance(players[1],cmd,dt);cmd.attack=null;cmd.jump=false
 let [a,b]=players
 a.x=clamp(a.x,185,1195);b.x=clamp(b.x,405,1415)
 if(b.x-a.x<220){a.x=clamp((a.x+b.x-220)/2,185,1195);b.x=a.x+220}
 // Resolve attacks that became active together before either player is stunned.
 const hits=[]
 for(let p of players){
 let q=players[1-p.i],act=p.act
 if(act?.dashing&&!act.connected&&act.t<=.56&&abs(p.x-q.x)<267&&q.y<178){
 act.connected=true;hits.push([p,q,'power',q.x-dir(p.i)*65,F-240,act.ultimate?2:act.charged])
 }
 if(!act||act.used)continue
 let {move,t}=act,[w,d,,range]=technique(p,move)
 if(t<w||t>w+d)continue
 if(move==='power'){castPower(p,q);act.used=true;continue}
 let h=move==='skill'?kicks[who(p.i)].hit:move==='upper'?397:move==='knee'?272:move==='sweep'?79:move==='airPunch'?159:move==='airKick'?79:move==='cross'?304:356
 let height=p.y+h-q.y
 if(abs(p.x-q.x)<=range&&height>15&&height<(q.act?.move==='sweep'?320:454)&&(move!=='throw'||!q.y)){
 act.used=true;hits.push([p,q,move,q.x-dir(p.i)*65,F-p.y-h])
 }
 }
 for(const hit of hits)strike(...hit)
 updatePowers(dt)
 if(simulating)return
 if(modePlus==='Práctica')return
 if(!a.hp||!b.hp||clock===0){
 win=a.hp===b.hp?-1:+(a.hp<b.hp)
 endBout();show('finish');shots=[];freeze=0
 if(championship)simulateDay()
 burst(.88,340,69,1.23);for(let [n,f] of (win===0?[330,494,660,784]:[330,294,220,165]).entries())tone(f,f,.64,.27,'triangle',.43+.139*n);tone(220,48,.84,.49);tone(415,132,.78,.26,'triangle',.13)
 }
}
function pose(p){
 let {i,act,y}=p
 if(scene==='finish'||scene==='result'){
 if(win<0)return 12
 if(win===i){
  if(scene==='result'||age>1.17)return 23
  if(age<.51)return 0
  return (age<.8?[3,16,2,18,3,12,16,3,2,3]:[7,22,9,10,7,6,5,7,22,9])[who(i)]
 }
 return scene==='result'||age>.54?11:21
 }
 if(p.stun>0)return y>8?21:p.stun>.145?8:20
 if(p.guard||p.block)return 2
 if(act){
 let {move,t}=act,[w,d]=technique(p,move)
 if(move==='throw')return t<w?16:t<.24?5:t<.5?7:2
 if(move==='heavy')return t<w?3:t<w+d+.08?5:17
 if(move==='axe')return t<w?9:t<w+d?6:18
 if(move==='skill')return kickPose(p)
 if(move==='upper')return t<.082?3:t<.13?16:t<.363?7:2
 if(move==='knee')return t<.104?15:t<.174?18:t<.429?9:12
 if(move==='power'){
  if(t<w)return 22
  if(who(i)===1)return t<.58?5:12
  if(who(i)===2)return t<.56?3:12
  return t<w+d+.16?10:17
 }
 if(move==='sweep')return t<w||t>w+d+.035?3:19
 if(move==='airPunch'||move==='airKick')return t<w*.68?18:t<w+d+.028?(move==='airPunch'?24:25):9
 if(move==='kick')return t<w*.28?12:t<w?18:t<w+d+.05?6:18
 return t<w*.53?16:t<w?17:t<w+d+.031?move==='jab'?4:5:17
 }
 if(y>0)return 18
 if(abs(p.dx)>0)return [1,14,13,12][floor(time*11)%4]
 return floor(time*3.2+i)%4===0?12:0
}
function drawPlayer(p){
 let k=pose(p),x=p.x,y=F-p.y
 if(k===21&&scene==='finish')y=F-160*sin(PI*age/.54)
 let cID=who(p.i)
 if(p.act?.move==='upper'&&k===7)y-=64*sin(PI*lim((p.act.t-.13)/.233))
 if(p.act?.move==='knee'&&k===9)y-=84*sin(PI*lim((p.act.t-.174)/.255))
 g.save();g.translate(x,0);animateBody(p,cID);if(p.act?.move==='skill'&&scene!=='finish'&&scene!=='result')kickArt(p);if((cID===1)!==!!p.i)g.scale(-1,1)
 if(cID>=4){
 if(y>F-22)fighter(cID,k,F,true)
 fighter(cID,k,y)
 }else if(cID===3){
 if(y>F-22)rin(k,F,true)
 rin(k,y)
 }else if(cID===2){
 if(y>F-22)roko(k,F,true)
 roko(k,y)
 }else{
 if(y>F-22)originalSprite(who(p.i),k,0,F,.15,true)
 if(k===24||k===25){
  const c=who(p.i),kick=k===25,sz=c?.795:.838
  g.save();g.translate(0,y);g.scale(c?-sz:sz,sz)
  g.drawImage(sheets[4],kick?627:0,c?627:0,627,627,kick?-204:-231,c?-574:-555,627,627)
  g.restore()
 }else originalSprite(who(p.i),k,0,y)
 }
 g.restore()
 specialFX(p,k)
 drawDash(p)
 if(p.dust>0)op(p.dust/.19,()=>{for(let n=0;n<10;n++)glow(p.x+(n%2?1:-1)*(90+(.19-p.dust)*(245+r(n)*414)),F-16*r(n),43,11,'#ffecdb57')})
 if((k===24||k===25)&&p.act.move!=='skill'){
  let d=dir(p.i),kick=k===25,t=p.act.t
  op(.82*lim((kick?.32:.22)-t)*5,()=>{g.save();g.translate(p.x,y);g.scale(d,1);g.globalCompositeOperation='lighter'
   let c=color(p.i)
   if(kick){for(let j=0;j<3;j++)arc(18,-328,345-j*11,.06,.782,c+'8d',7-j*2)}
   else poly(c+'ac',55,-305,240,-211,266,-164,171,-219)
   g.restore()})
 }
 if(k===22){
 let x0=x-dir(p.i)*90,v=p.act.charge?min(1,p.act.charge/.31):p.act.t/.31
 if(p.act.charge)chargeAura(p,x0,y-206)
 glow(x0,y-206,167*v,144*v,color(p.i)+'dd');glow(x0,y-206,68*v,60*v,white)
 }
}
const touchPower=document.querySelector('[data-key=super]')
function drawHud(){
 rect(grad(0,0,0,165,'#05031de0','#09061a00'),0,0,1600,174)
 for(let p of players){
 let {hp,lag,i,mana}=p,c=color(i)
 g.save();if(i){g.translate(1600,0);g.scale(-1,1)}
 poly(ink,57,51,733,51,709,103,84,103)
 poly('#eeeaff',64,56,724,56,705,97,88,97)
 g.save();path(71,60,717,60,701,93,91,93);g.clip()
 rect('#28203d',65,60,658,35);rect('#fc3c5a',717-lag*6.49,60,lag*6.49,35)
 rect(grad(0,59,0,95,white,c,who(i)===3?'#bf1045':who(i)===2?'#8f17d4':who(i)?'#008cce':'#ff421c'),717-hp*6.49,60,hp*6.49,35)
 for(let j=1;j<10;j++)rect('#0808195e',717-j*64.9,61,2,34)
 g.restore()
 poly(ink,52,805,356,805,340,844,37,844)
 for(let n=0;n<5;n++){
 let l=59+n*57,u=lim(mana/20-n)*54
 poly('#383450',l,813,l+54,813,l+47,836,l-7,836)
 poly(c,l,813,l+u,813,l+u-7,836,l-7,836)}
 g.restore()
 let align=i?'right':'left',x=i?1517:83
 label(names[who(i)],x,45,38,white,align,6)
 label(isCPU(i)?'CPU':local?'J'+(i+1):'TÚ',x,136,25,c,align,5)
 const charging=p.act?.charge&&!p.act.used
 const percent=charging?floor(p.act.charge*100/chargeSeconds+1e-6):p.act?.charged?100:0
 if(i===(isCPU(0)?1:0)&&touchPower.classList.contains('down'))touchPower.style.setProperty('--charge',percent+'%')
 if(charging){
  const u=lim(p.act.charge/chargeSeconds),cx=i?1254:56
  rect(ink,cx,747,290,13);rect('#ffe796',cx+3,750,284*u,7)
 }
 label(charging?'CARGA  '+percent+' %':p.act?.charged?'¡PODER MÁXIMO!':p.warning?'FALTA ENERGÍA':mana>=40?powers[who(i)].name.toUpperCase():'ENERGÍA',i?1541:59,791,21,p.warning?'#ffa34d':white,align,5)
 if(p.act?.move==='skill')label(kicks[who(i)].name.toUpperCase(),x,179,27,white,align,6)
 if(p.combo>=2&&p.chain>0)label(p.combo+' GOLPES',i?1500:100,239,41,c,align,8)

 }
 poly(ink,734,23,866,23,895,66,853,121,747,121,705,66)
 label(String(Math.ceil(clock)).padStart(2,'0'),800,97,66,clock<10?'#ff7857':white,'center',0,0)
}
function render(){
 g.save()
 let home=scene==='menu'
 camera();g.translate(shake*sin(time*245),shake*cos(time*322))
 const stage=stageId()
 const drift=settings.cinema?(home?sin(time*.55)*10:clamp((800-(players[0].x+players[1].x)/2)*.028,-14,14)):0
 g.drawImage(stage?sheets[4+names.length+stage]:bg,-24+drift,-23,1648,928)
 lighting();glow(430,361,238,156,'#ffb05d38');petals(time,false)
 for(let p of players){
 if(!home&&settings.cinema)signature(p)
 if(home){p.x=p.i?1320:280;p.y=0}
 glow(p.x,F,222-p.y*.27,38,'#090422ef');glow(p.x,F,148,15,'#070212af')
 }
 for(let p of players){
 if(home){g.save();g.translate(p.x,F);g.scale(1.34,1.34);g.translate(-p.x,-F)}
 drawPlayer(p)
 if(home){g.restore();label(names[who(p.i)],p.x,839,56,color(p.i),'center',10)}
 }
 for(let s of shots)drawPower(s)
 for(const a of fx)if(a.block)guardContact(a);else strikeContact(a)
 petals(time,true);celebration();g.restore()
 if(flash>0)op(flash,()=>rect(white,0,0,W,H))
 if(!home){drawHud();extraHud()}
 if(scene==='intro')title(age<.75?(duo()?turnLabel(activePair):championship?'JORNADA  '+(league.length+1)+' / '+rounds:roundTitle()):'¡LUCHA!',419,age<.75?(run?.caption?64:98):140,lim((1.44-age)*5),age<.75?colors[1]:colors[0])
 if(scene==='finish'&&age<1.38)title(clock<=0?'TIEMPO':'K.O.',403,clock<=0?108:168,lim((1.38-age)*4),win<0?white:color(win))
}
function tick(dt){
 if(scene==='pause')return
 if(scene==='finish'&&age<.29)dt-=min(dt*.48,(.29-age)*.48/.52)
 time+=dt;age+=dt;shake*=exp(-13*dt);flash*=exp(-22*dt)
 fx=fx.filter(a=>(a.age+=dt)<.55)
 if(scene==='intro'&&age>=1.43){scene='fight';age=0;nextBeat=time}
 if(scene==='fight'){
 if(freeze>0)freeze-=dt;else combat(dt)
 }
 if(scene==='finish'&&age>1.70)show('result')
}
let last=0,acc=0
function animate(now){
 readPads();musicTension()
 if(role==='invitado'){netFrame(now);last=now;render();requestAnimationFrame(animate);return}
 acc+=min(.08,(now-last)/1000);last=now
 while(acc>=1/120){tick(1/120);acc-=1/120}
 netFrame(now);render();requestAnimationFrame(animate)
}
async function boot(data){
 const arr=await Promise.all(data.map(async url=>{let img=new Image();img.src=url;await img.decode();return img}))
 ;[bg,...sheets]=arr;sheets[5]=prepareAtlas(sheets[5]);syncRival();initialize();show('menu');$('start').disabled=false
 requestAnimationFrame(animate)
}
