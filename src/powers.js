const powers=[
 {name:'Sol ardiente',hint:'Lanza una bola de fuego',damage:19},
 {name:'Rayo azul',hint:'Embestida eléctrica de media distancia',damage:21},
 {name:'Falla sísmica',hint:'Onda baja que rompe la guardia',damage:17},
 {name:'Flor carmesí',hint:'Marca el suelo y desata un torbellino',damage:23}
]
function rin(k,y,reflection=false){
 const center=[177,534,929,1330,156,520,886,1333,179,518,909,1322,169,510,881,1316,164,535,885,1237,165,532,906,1295]
 if(k===13)k=0
 else if(k===14)k=1
 else if(k===24)k=13
 else if(k===25)k=14
 const j=k%12,second=k>=12,row=floor(j/4)
 const edges=second?[[0,384,768,1137,1536],[0,354,768,1110,1536],[0,357,730,1110,1536]]:[[0,384,768,1152,1536],[0,350,766,1152,1536],[0,384,768,1100,1536]]
 const x=edges[row][j%4],w=edges[row][j%4+1]-x
 let top=[0,341,681][row],bottom=[341,681,1024][row]
 if(second&&j===7)bottom=679
 if(second&&j===11)top=671
 if(second&&j===1)bottom=270
 if(second&&j===2)bottom=314
 const z=k===11?1.66:k===13?1.55:1.415
 g.save();g.translate(0,y);g.scale(z,reflection?-.62*z:z)
 if(reflection)g.globalAlpha*=.15
 if(second&&j===7){g.beginPath();g.rect(90,-12,110,12);g.rect(-140,-360,450,348);g.rect(-140,-12,205,12);g.clip()}
 if(second&&j===11){g.beginPath();g.rect(-175,-340,180,13);g.rect(-175,-327,350,327);g.clip()}
 g.drawImage(sheets[second?8:7],x,top,w,bottom-top,x-center[k],top-bottom,w,bottom-top)
 g.restore()
}
function castPower(p,q){
 const i=p.i,id=who(i),x=p.x+dir(i)*188
 if(id===1){
  tone(980,182,.24,.31,'sawtooth');burst(.36,6800,450,.64,i?.5:-.5)
  p.act.dashing=true
  return
 }
 const s={i,id,x,y:F-294,t:0}
 if(id===0){tone(760,89,.54,.32,'triangle');burst(.52,3800,290,.76,i?.41:-.41)}
 if(id===2){s.y=F-46;s.x=p.x+dir(i)*106;shake=9;tone(149,29,.61,.77);burst(.53,530,68,1.3)}
 if(id===3){
  s.x=q.x;s.y=F
  for(let n=0;n<5;n++)tone(523*2**(n/5),659*2**(n/5),.29,.125,'sine',n*.084)
 }
 shots.push(s)
}
function updatePowers(dt){
 shots=shots.filter(s=>{
  const p=players[s.i],q=players[1-s.i]
  s.t+=dt
  if(s.id===3){
   if(s.t>=.5&&!s.bloom){
    s.bloom=true;burst(.52,420,5900,.64);tone(890,122,.35,.27,'triangle')
    if(abs(q.x-s.x)<143)strike(p,q,'power',q.x,F-q.y-205)
   }
   return s.t<.89
  }
  const ground=s.id===2
  s.x+=dir(s.i)*(ground?811:1020)*dt
  if(abs(q.x-s.x)<(ground?82:111)&&q.y<(ground?85:174)){
   strike(p,q,'power',s.x,s.y);return false
  }
  return s.x>0&&s.x<W
 })
}
function drawPower(s){
 const c=color(s.i),d=dir(s.i)
 if(s.id===0){orb(s.x,s.y,c,1,time,d);return}
 g.save();g.translate(s.x,F);g.globalCompositeOperation='lighter'
 if(s.id===2){
  g.scale(d,1)
  glow(-43,-58,213,94,'#c558ffcd')
  for(let j=0;j<12;j++){
   let x=59-20*j,h=(48+90*r(j+floor(s.t*19)))*(1-j/13)
   poly('#802dfbea',x-24,0,x-18,-h*.6,x+15,-h,x+24,-6)
   poly('#f7abff',x,0,x+15,-h,x+9,-h*.33)
  }
  for(let j=0;j<28;j++){
   let u=(r(j)+s.t*2)%1,x=50-u*306,h=-sin(u*PI)*188*r(j+10)
   poly('#f7eaff',x,h,x-11,h+6,x-5,h-3)
  }
 }else{
  let a=lim(s.t/.5),u=lim((s.t-.5)/.39)
  g.globalAlpha=1-u*u
  glow(0,-5,204,62,'#ff1757df')
  g.save();g.scale(1,.24)
  for(let j=0;j<4;j++)arc(0,0,143-7*j,s.t*7+j*1.57,s.t*7+j*1.57+1.41,'#ffacd8',6)
  arc(0,0,144*(1-a),0,2*PI,white,4)
  g.restore()
  if(s.bloom){
   glow(0,-226,158,368,'#ff2b81c0')
   for(let j=0;j<11;j++){let x=sin(j*3.13+j)*128;poly('#ff5a9a9c',x-26,0,x*.44,-219,x*1.45,-535-116*r(j),x+27,-123)}
  }
  for(let n=0;n<65;n++){
   let k=(r(n)+s.t*(s.bloom?2:1))%1,b=n*2.39+time*7+k*4
   g.save();g.translate(cos(b)*(108+43*r(98+n)),-k*(s.bloom?671:115*a));g.rotate(b)
   g.fillStyle=n%3?'#ff5587':'#fff0ee';g.beginPath();g.ellipse(0,0,11,4,0,0,2*PI);g.fill();g.restore()
  }
 }
 g.restore()
}
function drawDash(p){
 if(!p.act?.dashing)return
 let f=lim((p.act.t-.31)/.36)
 op(1-f*f,()=>{
  g.translate(p.x,F);g.scale(dir(p.i),1);g.globalCompositeOperation='lighter'
  glow(0,-197,329,197,'#1ecafc73')
  for(let j=0;j<16;j++){
   let y=-45-329*r(j),x=-160-326*r(j+87)
   poly('#10cafc5c',136,y-23,x,y+21,-91,y+11)
  }
  for(let j=0;j<5;j++){
   g.beginPath();g.moveTo(187,-314)
   for(let n=0;n<12;n++)g.lineTo(187-56*n,-320+j*50+66*r(n+80*j+floor(time*30)))
   g.strokeStyle=j%2?'#eeffff':'#27d3ff';g.lineWidth=j%2?2:5;g.stroke()
  }
 })
}
