'use strict'
const $=id=>document.getElementById(id),sky=$('sky'),g=sky.getContext('2d',{alpha:false})
const W=600,H=930,PI=Math.PI,TAU=PI*2,{sin,cos,abs,min,max,hypot}=Math
const clip=(x,l,h)=>max(l,min(h,x)),random=(l,h)=>l+Math.random()*(h-l)
const missions=['Isla Bruma','Paso Coral','Bahía Ámbar','Ojo de Tifón','Cabo Nocturno']
const fortresses=['Gavilán','Barracuda','Atlas','Ciclón','Leviatán']
const save=(k,v)=>{try{localStorage.setItem('f42.'+k,String(v))}catch{}}
function read(k,d){try{return Number(localStorage.getItem('f42.'+k)??d)}catch{return d}}
let high=read('best',0),openStage=clip(read('stage',0),0,4),muted=!!read('mute',0)
let stage=0,state='home',score=0,lives=3,bombs=3,chain=0,streak=0,bonus=1,kills=0
let plane,enemies=[],shots=[],hazards=[],drops=[],effects=[],events=[],boss=null
let t=0,mapY=0,last=0,acc=0,shake=0,flash=0,toast=0,slow=0,winTimer=0,ready=false
let viewW,viewH,scale,left,topY,ratio,drag=null,stickX=0,stickY=0,padId=null,prev=[],keys=new Set()
const sea=new Image(),base=new Image(),sprites=new Image()
sea.src='sea.png';base.src='base.png';sprites.src='planes.png'
const number=x=>String(x).padStart(6,'0')
const write=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v}
function resize(){
 viewW=innerWidth;viewH=innerHeight;ratio=devicePixelRatio||1
 const limit=Math.sqrt(16588800/(viewW*viewH))
 ratio=min(ratio,limit)
 sky.width=Math.round(viewW*ratio);sky.height=Math.round(viewH*ratio)
 scale=min(viewW/W,viewH/H);left=(viewW-W*scale)/2;topY=(viewH-H*scale)/2
 g.imageSmoothingQuality='high'
 $('hud').style.width=W*scale+'px'
 $('input').textContent=matchMedia('(pointer:coarse)').matches?'CONTROL TÁCTIL':'TECLADO  /  MANDO'
 if(state!=='home'&&ready)render()
}
onresize=resize;resize()
let ac,master,noise,nextBeat=0,beat=0
function audio(){
 if(muted)return
 try{
  if(!ac){
   ac=new AudioContext();master=ac.createGain();master.gain.value=.46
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
function music(){
 if(!ac||muted||t<nextBeat)return
 const step=boss?.111:.134,i=beat++%64,root=[55,43.65,65.41,49][Math.floor(i/16)]*2**(stage/12)
 nextBeat=t+step
 if(i%4===0)note(135,39,.2,.29)
 if(i%8===4)note(3800,290,.155,.22,'noise')
 if(i%2===0)note(8400,4200,.046,.048,'noise')
 const f=root*[1,2,1.5,2,1,1.5,2,3][i%8]
 note(f,f,step*1.7,.095,'triangle')
 if([0,3,6,8,11,14].includes(i%16)){
  const lead=root*[4,6,8,6,9,8,6,4][Math.floor(i/2)%8]
  note(lead,lead,step*3,.055,'sawtooth');note(lead/2,lead/2,step*4,.09,'triangle')
 }
}
function boom(x,y,size){
 shake=max(shake,min(size*.15,11))
 note(125,29,.26+size*.003,.47);note(3200,90,.32+size*.005,.65,'noise')
 effects.push({x,y,life:.36,ttl:.36,vx:0,vy:40,r:size,ring:true})
 for(let i=0;i<min(size,45);i++){
  const a=random(0,TAU),v=random(25,175+size*2),life=random(.16,.76)
  effects.push({x,y,vx:cos(a)*v,vy:sin(a)*v+40,r:random(2,size*.24),life,ttl:life,smoke:i%4===0})
 }
}
function notify(text,duration=1.6){write('alert',text);toast=duration}
function record(){high=max(high,score);save('best',high);write('record',number(high));write('best',number(high))}
function select(){
 write('mission',('0'+(stage+1))+'    /    '+missions[stage].toUpperCase()+'     ›')
 $('mission').title='Cambiar de misión desbloqueada'
}
function home(){
 state='home';drag=null;keys.clear();record();select()
 $('home').hidden=false;$('panel').hidden=true;$('hud').hidden=true
}
function panel(mode,tag,title,copy,button){
 state=mode;keys.clear();drag=null
 $('home').hidden=true;$('panel').hidden=false;$('hud').hidden=true
 write('tag',tag);write('heading',title);$('copy').innerHTML=copy;write('accept',button)
 $('back').hidden=false
}
function guide(){
 panel('guide','MANUAL DE VUELO','A LOS MANDOS',
 '<p><b>Disparo automático.</b> Mueve el avión con las flechas, WASD, el stick o arrastrando el dedo. También puedes arrastrar el ratón.</p><p><b>Tonel</b> · Espacio o botón inferior. Esquiva durante 0,85 s. Se recarga en 4 s.</p><p><b>Bomba</b> · X o botón derecho. Elimina las balas y daña a toda la formación.</p><p>Recoge <b>P</b> para mejorar el arma. <b>✦</b> añade escoltas, <b>+</b> repara y <b>B</b> da una bomba. Encadena bajas para multiplicar los puntos.</p><p>Pausa con P, Esc o Start. Supera cada fortaleza para desbloquear la siguiente misión.</p>','DESPEGAR')
}
function pause(){
 if(state!=='play')return
 panel('pause','MISIÓN 0'+(stage+1),'EN PAUSA','<p>'+missions[stage]+' · '+number(score)+' puntos</p><p>El tonel permite atravesar el fuego enemigo. Reserva bombas para la fortaleza.</p>','CONTINUAR')
 ac?.suspend().catch(()=>{})
}
function resume(){
 audio();state='play';$('panel').hidden=true;$('hud').hidden=false;last=performance.now();acc=0
}
function deploy(fresh=true){
 audio()
 if(fresh){score=0;lives=4;bombs=3;kills=0}
 else{lives=min(5,lives+1);bombs=min(5,bombs+2)}
 const upgrade=fresh?1:plane.power
 plane={x:300,y:744,vx:0,vy:0,cd:0,inv:2,roll:0,wait:0,power:upgrade,wing:fresh?0:plane.wing}
 keys.clear();drag=null;events=[];enemies=[];shots=[];hazards=[];drops=[];effects=[];boss=null
 t=mapY=shake=flash=chain=streak=slow=winTimer=beat=nextBeat=0;bonus=1
 const waves=12+stage*2
 for(let j=0;j<waves;j++){
  const pattern=(j+stage*2)%6,at=1+j*3.25,side=j%2?1:-1
  const count=[5,6,3,7,5,4][pattern]+(stage>2?1:0)
  for(let n=0;n<count;n++){
   const heavy=pattern===2?n===1:pattern===5&&n%3===0
   events.push({time:at+(pattern===0?abs(n-2)*.24:n*(pattern===2?.35:.29)),pattern,n,side,heavy,count})
  }
 }
 events.sort((a,b)=>a.time-b.time)
 write('op','0'+(stage+1));write('area',missions[stage].toUpperCase())
 $('home').hidden=true;resume();notify('0'+(stage+1)+'   /   '+missions[stage].toUpperCase(),2.3)
 note(330,660,.36,.25,'triangle');note(660,990,.45,.18,'triangle',.2)
}
function accept(){
 if(!ready)return
 if(state==='home'||state==='guide'||state==='lost')deploy()
 else if(state==='pause')resume()
 else if(state==='clear'){stage++;deploy(false)}
 else if(state==='won'){stage=0;deploy()}
}
function finish(dead){
 record()
 if(dead){
  panel('lost','MISIÓN 0'+(stage+1)+'  /  '+missions[stage].toUpperCase(),'DERRIBADO','<p><b>'+number(score)+' puntos</b> · '+kills+' derribos</p><p>Vuelve a despegar desde esta misión con cuatro vidas.</p>','REINTENTAR')
 }else{
  openStage=max(openStage,min(4,stage+1));save('stage',openStage)
  panel(stage===4?'won':'clear','FORTALEZA '+fortresses[stage].toUpperCase()+' DESTRUIDA',stage===4?'CIELO LIBRE':'MISIÓN CUMPLIDA','<p><b>'+number(score)+' puntos</b> · '+kills+' derribos</p><p>'+(stage===4?'El archipiélago está a salvo.':'Rumbo a '+missions[stage+1]+'. Recibes una reparación y dos bombas.')+'</p>',stage===4?'NUEVA CAMPAÑA':'SIGUIENTE MISIÓN')
 }
}
function spawn(e){
 const {pattern:k,n,side:s,count}=e
 const x=[300+(n-2)*104,s>0?30:570,125+n*145,s>0?65:535,70+460*n/(count-1),90+n*112][k]
 const hp=e.heavy?12+stage*2:2+Math.floor(stage/2)
 enemies.push({...e,x,y:-65,base:x,hp,max:hp,age:0,r:e.heavy?42:25,fire:random(.8,2.1),bank:0,hit:0})
}
function fortress(){
 boss={x:300,y:-185,hp:255+90*stage,age:0,r:119,fire:2.1,phase:0,hit:0,bank:0,big:true}
 boss.max=boss.hp;enemies.push(boss);notify('⚠  '+fortresses[stage].toUpperCase(),2.1)
 note(245,125,.86,.27,'sawtooth')
}
function bullet(x,y,a,speed){
 hazards.push({x,y,vx:sin(a)*speed,vy:cos(a)*speed})
}
function attack(e){
 const a=Math.atan2(plane.x-e.x,plane.y-e.y)
 if(e.big){
  const phase=e.phase++%10
  if(phase<5){
   const count=3+stage
   for(let j=-count;j<=count;j++)bullet(e.x,e.y+64,j*.235+.16*sin(e.age*3),168+stage*13)
  }else if(phase<8){
   for(const dx of [-92,92])for(let j=-1;j<=1;j++)bullet(e.x+dx,e.y+37,a+j*.19,212+stage*13)
  }else{
   for(let j=0;j<20+stage*2;j++)bullet(e.x,e.y+45,j*TAU/(20+stage*2)+phase*.17,152+stage*14)
  }
  e.fire=(phase===9?1.65:.83)*(e.hp<e.max*.4?.77:1)
 }else{
  const spread=e.heavy?1:0
  for(let i=-spread;i<=spread;i++)bullet(e.x,e.y+14,a+i*.27,176+stage*19)
  e.fire=e.heavy?1.48:3.1
 }
}
function damage(e,d){
 if(e.hp<=0)return
 e.hp-=d;e.hit=.065
 if(e.hp>0)return
 kills++;chain=2.3;streak++;bonus=min(5,1+Math.floor(streak/5))
 score+=(e.big?5000:e.heavy?420:110)*bonus
 boom(e.x,e.y,e.big?132:e.heavy?64:36)
 if(e.big){
  winTimer=2.45;hazards=[];shots=[];flash=.4;notify('OBJETIVO DESTRUIDO',2)
  navigator.vibrate?.([50,30,110])
 }else if(kills%6===0||e.heavy&&Math.random()<.42){
  const type=['P','P','✦','B','+','P','✦','B'][Math.floor(kills/6-1+8)%8]
  drops.push({x:e.x,y:e.y,type})
 }
}
function hurt(){
 if(plane.inv>0||plane.roll>0||winTimer)return
 lives--;plane.inv=2.15;plane.power=max(1,plane.power-1);plane.wing=max(0,plane.wing-1)
 boom(plane.x,plane.y,59);flash=.22;chain=streak=0;bonus=1
 hazards=hazards.filter(b=>hypot(b.x-plane.x,b.y-plane.y)>138)
 navigator.vibrate?.(60)
 if(lives<=0)finish(true)
}
function roll(){
 if(state!=='play'||plane.wait>0||winTimer)return
 plane.roll=.85;plane.wait=4
 note(140,920,.45,.21,'triangle');note(820,120,.38,.16,'triangle',.4)
}
function bomb(){
 if(state!=='play'||bombs<=0||winTimer)return
 bombs--;plane.inv=max(plane.inv,1.18);flash=.42;hazards=[];slow=.47
 boom(plane.x,plane.y-110,122)
 for(const e of enemies)if(e.y>0)damage(e,e.big?47:35)
}
function fire(){
 const p=plane
 const add=(x,vx=0,y=p.y-26)=>shots.push({x,y,vx,vy:-930})
 add(p.x-15);add(p.x+15)
 if(p.power>=2)add(p.x,0,p.y-40)
 if(p.power>=3){add(p.x-24,-165);add(p.x+24,165)}
 for(let j=0;j<p.wing;j++)add(p.x+(j?64:-64),0,p.y+18)
 p.cd=p.power===4?.076:.104
 note(1150,93,.067,.088,'triangle');note(5100,430,.048,.075,'noise')
}
function update(dt){
 t+=dt;mapY+=dt*(boss?54:92+stage*6);music()
 shake*=Math.exp(-11*dt);flash=max(0,flash-dt);toast-=dt
 if(toast<0)write('alert','')
 for(const f of effects){f.x+=f.vx*dt;f.y+=f.vy*dt;f.life-=dt}
 effects=effects.filter(f=>f.life>0)
 if(winTimer>0){
  if(Math.floor(winTimer*6)!==Math.floor((winTimer-dt)*6)&&winTimer>.7)boom(boss.x+random(-125,125),boss.y+random(-74,74),random(30,75))
  winTimer-=dt;plane.y-=dt*(winTimer<1.3?745:44)
  if(winTimer<=0)finish(false)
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
 p.cd-=dt;if(p.cd<=0)fire()
 while(events.length&&t>=events[0].time)spawn(events.shift())
 if(!boss&&t>3.25*(12+stage*2)+3)fortress()
 slow=max(0,slow-dt)
 const ed=dt*(slow?.32:1)
 for(const e of enemies){
  if(e.hp<=0)continue
  const old=e.x,a=e.age+=ed;e.hit=max(0,e.hit-dt);e.fire-=ed
  if(e.big){
   e.x=300+147*sin(a*.86)*min(1,a/3);e.y=min(196,-185+a*158)+28*sin(a*1.6)
  }else{
   const s=e.side
   e.y+=ed*(e.heavy?106:167+stage*12)
   if(e.pattern===1)e.x=e.base+s*(a*142+51*sin(2.5*a))
   else if(e.pattern===3)e.x=300-s*224*cos(a*1.32)
   else if(e.pattern===4)e.x=e.base+54*sin(a*2.35+e.n)
   else e.x=e.base+32*sin(a*1.7)
   e.bank=clip((old-e.x)/ed*.002,-.84,.84)
  }
  if(e.fire<=0&&e.y>104&&(e.big||e.y<p.y-95))attack(e)
  if(abs(p.x-e.x)<e.r*.85+7&&abs(p.y-e.y)<e.r*.55+7){hurt();if(state!=='play')return}
 }
 for(const s of shots){
  s.x+=s.vx*dt;s.y+=s.vy*dt
  for(const e of enemies){
   if(e.hp<=0||e.y<0)continue
   if(abs(e.x-s.x)<e.r+2&&abs(e.y-s.y)<e.r*.62+6){
    s.used=true;damage(e,1)
    effects.push({x:s.x,y:s.y,vx:random(-90,90),vy:110,r:5,life:.115,ttl:.115})
    break
   }
  }
 }
 shots=shots.filter(s=>!s.used&&s.y>0)
 enemies=enemies.filter(e=>e.hp>0&&e.y<H+90&&e.x>-100&&e.x<W+100)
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
  g.fillStyle='#fffeee70';g.beginPath();g.ellipse(cx,cy,r*(.66+.3*cos(t*108)),r*.09,0,0,TAU);g.fill()
  if(id===3)disc(cx,cy+4,2.4,'#ffb948')
 }
 if(hit>0)glow(0,0,width*.37,'#fffdda95')
 g.restore()
}
function water(){
 const h=W*sea.height/sea.width,offset=mapY%(h*2)
 const edge=Math.ceil(left/scale/W)
 for(let col=-edge;col<=edge;col++){
  g.save();g.translate(col*W,0)
  if(abs(col)%2){g.translate(W,0);g.scale(-1,1)}
  for(let j=-4;j<=2;j++){
   const y=offset+h*j
   if(y+h< -topY/scale||y>(viewH-topY)/scale)continue
   g.save();g.translate(0,y)
   if(stage===1||stage===3){g.translate(W,0);g.scale(-1,1)}
   g.drawImage(abs(j+stage)%2?base:sea,0,0,W,h+.5)
   const fog=g.createLinearGradient(0,0,0,h)
   fog.addColorStop(0,'#043550');fog.addColorStop(.095,'#04355000')
   fog.addColorStop(.91,'#04355000');fog.addColorStop(1,'#043550')
   g.fillStyle=fog;g.fillRect(0,0,W,h+1);g.restore()
  }
  g.restore()
 }
 g.fillStyle=['#0627401a','#0d87633a','#c8611440','#39405457','#0b052f6b'][stage]
 g.fillRect(-left/scale,-topY/scale,viewW/scale,viewH/scale)
 if(left>0){
  g.fillStyle='#001322e0'
  g.fillRect(-left/scale-1,0,left/scale+1,H);g.fillRect(W,0,left/scale+1,H)
  g.fillStyle='#65b4bb8c';g.fillRect(0,0,1,H);g.fillRect(W-1,0,1,H)
 }
 for(let i=0;i<69;i++){
  const y=(mapY*1.16+i*211)%(H+250)-95,x=(i*311)%600
  g.fillStyle='rgba(180,240,255,'+(.065+.065*sin(t*4+i))+')'
  g.fillRect(x,y,3+i%11,1)
 }
 if(stage===3){
  g.strokeStyle='#cbe9ff45';g.lineWidth=1.1;g.beginPath()
  for(let j=0;j<125;j++){
   const y=(t*990+j*197)%1040-60,x=(j*397-y*.23+610)%680
   g.moveTo(x,y);g.lineTo(x-6,y+24)
  }g.stroke()
 }
}
function render(){
 g.setTransform(ratio*scale,0,0,ratio*scale,left*ratio,topY*ratio)
 water()
 g.save();g.beginPath();g.rect(0,-topY/scale,W,H+2*topY/scale);g.clip()
 g.translate(shake*sin(t*186),shake*sin(t*203))
 const p=plane
 for(const e of enemies){
  const w=e.big?282:e.heavy?104:62
  glow(e.x+10,e.y+24,w*.54,'#0312228a')
  if(e.big&&e.fire<.23)glow(e.x,e.y+57,41,'#ff4500cc')
  aircraft(e.big?3:e.heavy?2:1,e.x,e.y,w,e.bank,0,e.hit)
  if(e.heavy||e.big){
   g.fillStyle='#ff5026';g.fillRect(e.x-w*.24,e.y+w*.045,w*.48*max(0,e.hp/e.max),2.5)
  }
 }
 for(const s of shots){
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
  g.fillStyle=a;g.fillRect(p.x+s*24-1.3,p.y,2.6,84)
 }
 aircraft(0,p.x,p.y,91,-p.vx*.0005,p.roll/.85)
 disc(p.x,p.y,5,'#001c35');disc(p.x,p.y,3.1,'#78fff4')
 for(const b of hazards){
  disc(b.x,b.y,8.3,'#391320');disc(b.x,b.y,7,'#ff3e1a');disc(b.x,b.y,4.4,'#ffdc45');disc(b.x-1,b.y-1,2.8,'#fffbea')
 }
 if(flash>0){g.fillStyle='rgba(255,215,151,'+flash+')';g.fillRect(-12,-12,W+24,H+24)}
 g.restore()
 write('points',number(score));write('sector','MISIÓN 0'+(stage+1))
 write('life','◆'.repeat(max(0,lives)));write('gun','CAÑÓN '+p.power)
 write('bonus','×'+bonus);write('weapon',['','DOBLE','TRIPLE','ABANICO','RÁFAGA'][p.power])
 write('escorts','ESCOLTAS  '+p.wing+' / 2')
 $('progress').style.width=100*min(1,t/(3.25*(12+stage*2)+3))+'%'
 $('boss').hidden=!boss||winTimer>0
 if(boss){write('bossName',fortresses[stage].toUpperCase());$('bossHP').style.width=100*max(0,boss.hp/boss.max)+'%'}
 write('bomb','✹  BOMBA  '+bombs);write('roll',p.wait>0?'⟳  '+p.wait.toFixed(1)+' s':'⟳  TONEL')
 $('roll').disabled=p.wait>0;$('bomb').disabled=!bombs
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
function gamepad(){
 let a;try{a=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.connected)}catch{return}
 if(!a){if(padId!==null&&state==='play')pause();padId=null;prev=[];stickX=stickY=0;return}
 padId=a.index
 const buttons=a.buttons.map(b=>b.pressed),fresh=j=>buttons[j]&&!prev[j]
 const axis=x=>abs(x||0)>.16?x:0
 stickX=axis(a.axes[0])+(buttons[15]?1:0)-(buttons[14]?1:0)
 stickY=axis(a.axes[1])+(buttons[13]?1:0)-(buttons[12]?1:0)
 if(state==='play'){if(fresh(9))pause();else if(fresh(0))roll();else if(fresh(1))bomb()}
 else if(fresh(0)||fresh(9))accept()
 else if(fresh(1))home()
 else if(state==='home'&&fresh(2))guide()
 else if(state==='home'&&fresh(15))cycle()
 prev=buttons
}
function cycle(){
 if(!openStage){write('mission','COMPLETA ISLA BRUMA PARA AVANZAR');setTimeout(select,1800);return}
 stage=(stage+1)%(openStage+1);select()
}
function soundLabel(){write('sound',muted?'SILENCIO':'◖))  AUDIO')}
$('sound').onclick=()=>{muted=!muted;save('mute',+muted);if(master)master.gain.value=muted?0:.46;audio();soundLabel()}
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{write('full','—')}}
$('full').hidden=!document.fullscreenEnabled||location.protocol==='file:'&&/; wv\)/.test(navigator.userAgent)
$('mission').onclick=cycle;$('play').onclick=accept;$('accept').onclick=accept;$('pause').onclick=pause;$('back').onclick=home;$('help').onclick=guide
for(const [id,action] of [['roll',roll],['bomb',bomb]]){
 $(id).onpointerdown=e=>{e.preventDefault();action()}
 $(id).onclick=e=>{if(!e.detail)action()}
}
sky.onpointerdown=e=>{
 if(state!=='play'||drag)return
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
 const k=e.code
 if(!['Space','KeyX','KeyP','Escape','Enter','ArrowLeft','ArrowUp','ArrowDown','ArrowRight','KeyW','KeyS','KeyA','KeyD','ShiftLeft','KeyM','KeyF'].includes(k))return
 e.preventDefault();if(e.repeat)return
 keys.add(k)
 if(k==='KeyM')$('sound').click()
 else if(k==='KeyF')$('full').click()
 else if(state==='play'){
  if(k==='Space')roll()
  if(k==='KeyX')bomb()
  if(k==='KeyP'||k==='Escape')pause()
 }else if(k==='Enter'||k==='Space'||state==='pause'&&(k==='KeyP'||k==='Escape'))accept()
 else if(k==='Escape')home()
 else if(state==='home'&&k==='ArrowRight')cycle()
}
onkeyup=e=>keys.delete(e.code)
onblur=()=>{keys.clear();pause()}
document.onvisibilitychange=()=>{if(document.hidden)pause()}
$('play').disabled=true;soundLabel();home()
Promise.all([sprites.decode(),sea.decode(),base.decode(),document.fonts.ready]).then(()=>{
 ready=true;$('play').disabled=false;requestAnimationFrame(frame)
}).catch(()=>write('play','ERROR AL CARGAR · REABRE EL JUEGO'))
if('serviceWorker' in navigator&&/^https?:/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{})
