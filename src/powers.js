const powers=[
 {name:'Sol ardiente',hint:'Lanza una bola de fuego',damage:19},
 {name:'Rayo azul',hint:'Embestida eléctrica de media distancia',damage:21},
 {name:'Falla sísmica',hint:'Onda baja que rompe la guardia',damage:17},
 {name:'Flor carmesí',hint:'Marca el suelo y desata un torbellino',damage:23},
 {name:'Vendaval',hint:'Ciclón que atrapa incluso en el aire',damage:16},
 {name:'Disco solar',hint:'Rebota y vuelve por el suelo',damage:18},
 {name:'Pulso láser',hint:'Disparo rápido de largo alcance',damage:15},
 {name:'Cometa polar',hint:'Cae sobre el rival con retardo',damage:24},
 {name:'Cobra de arena',hint:'Serpiente rasante que acelera',damage:20},
 {name:'Trueno gemelo',hint:'Dos descargas a ambos lados de la marca',damage:22}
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
 const s={i,id,x,y:F-294,t:0,charged:p.act.ultimate?2:p.act.charged}
 if(id===0){tone(760,89,.54,.32,'triangle');burst(.52,3800,290,.76,i?.41:-.41)}
 if(id===2){s.y=F-46;s.x=p.x+dir(i)*106;shake=9;tone(149,29,.61,.77);burst(.53,530,68,1.3)}
 if(id===3){
  s.x=q.x;s.y=F
  for(let n=0;n<5;n++)tone(523*2**(n/5),659*2**(n/5),.29,.125,'sine',n*.084)
 }
 if(id===4){s.y=F-212;burst(.88,340,2700,.68)}
 if(id===5){s.y=F-70;tone(337,872,.54,.24,'triangle')}
 if(id===6){tone(1900,132,.3,.18,'sawtooth');burst(.19,6300,810,.5)}
 if(id===7){s.x=q.x;s.y=-110;tone(1350,65,.66,.3,'triangle')}
 if(id===8){
  s.y=F-112;s.x=p.x+dir(i)*96
  burst(.71,530,4900,.66,i?.3:-.3);tone(194,710,.52,.15,'triangle')
 }
 if(id===9){
  s.x=q.x;s.y=F-120
  for(let j=0;j<3;j++)tone(187+93*j,280+93*j,.17,.13,'triangle',j*.1)
 }
 shots.push(s)
}
function updatePowers(dt){
 shots=shots.filter(s=>{
  const p=players[s.i],q=players[1-s.i]
  s.t+=dt
  if(s.id===8){
   s.x+=dir(s.i)*(325+1500*s.t)*dt
   s.y=F-119-43*sin(14*s.t)
   if(abs(q.x-s.x)<100&&q.y<F-s.y+12){strike(p,q,'power',s.x,s.y,s.charged);return false}
   return s.x>0&&s.x<W
  }
  if(s.id===9){
   if(!s.fired&&s.t>=.56){
    s.fired=true;shake=10
    burst(.48,3100,160,.89);tone(171,32,.48,.54,'triangle')
    if(abs(q.x-s.x)<164)strike(p,q,'power',q.x,F-q.y-253,s.charged)
   }
   return s.t<.84
  }
  if(s.id===3){
   if(s.t>=.5&&!s.bloom){
    s.bloom=true;burst(.52,420,5900,.64);tone(890,122,.35,.27,'triangle')
    if(abs(q.x-s.x)<143)strike(p,q,'power',q.x,F-q.y-205,s.charged)
   }
   return s.t<.89
  }
  if(s.id===7){
   s.y=-110+1950*s.t*s.t
   if(abs(q.x-s.x)<104&&s.y>F-q.y-385&&s.y<F-q.y+50){
    strike(p,q,'power',s.x,s.y,s.charged);return false
   }
   return s.y<F
  }
  if(s.id>=4){
   const wind=s.id===4,disc=s.id===5
   s.x+=dir(s.i)*(wind?555:disc?(s.back?-870:870):1930)*dt
   if(disc&&!s.back&&(s.x<60||s.x>1540)){s.back=true;tone(860,410,.31,.16)}
   if(disc&&!s.back)s.y=F-70-184*abs(sin(s.t*7))
   if(disc&&s.back)s.y=F-70
   if(abs(q.x-s.x)<95&&(wind||q.y<F-s.y+12)){
    strike(p,q,'power',s.x,s.y,s.charged);return false
   }
   return s.x>0&&s.x<W
  }
  const ground=s.id===2
  s.x+=dir(s.i)*(ground?811:1020)*dt
  if(abs(q.x-s.x)<(ground?82:111)&&q.y<(ground?85:174)){
   strike(p,q,'power',s.x,s.y,s.charged);return false
  }
  return s.x>0&&s.x<W
 })
}
const chargeSeconds=1
function advanceCharge(act,held,dt){
 if(!act.charge){act.t+=dt;return}
 if(!held){
  act.charge=0
  act.t+=dt
  return
 }
 act.charge+=dt
 // Keep the regular startup for taps, but stop just before casting while held.
 act.t=min(moveset.power[0]-.0001,act.t+dt)
 if(act.charge+1e-8<chargeSeconds)return
 act.charged=true;act.t=moveset.power[0]
 tone(360,1180,.28,.27,'triangle')
 burst(.27,600,4500,.55)
}
function chargeAura(p,x,y){
 const u=lim(p.act.charge/chargeSeconds)
 g.save();g.translate(x,y);g.globalCompositeOperation='lighter'
 for(let n=0;n<26;n++){
  const a=n*2.4+time*2,k=(r(n)+time*1.6)%1,d=(1-k)*(128+65*u)+22
  g.save();g.rotate(a)
  poly(n%3?color(p.i):white,d,-2,d+8+32*u,0,d,2)
  g.restore()
 }
 for(let n=0;n<3;n++)arc(0,0,45+55*u,n*2.094+time*5,n*2.094+time*5+u*1.95,'#ffec92',5)
 g.restore()
}
function drawPower(s){
 if(s.charged){
  const y=s.id===4?F-190:s.y
  glow(s.x,y,178,150,'#ffbe4588')
  for(let n=0;n<3;n++)arc(s.x,y,85+9*sin(time*20),time*9+n*2.094,time*9+n*2.094+1.48,'#ffe691',5)
 }
 const c=color(s.i),d=dir(s.i)
 if(s.id===8){
  g.save();g.translate(s.x,F);g.scale(d,1)
  for(let j=35;j>=0;j--){
   const x=-j*9,y=-119-43*sin(14*s.t-j*.27)+j*2.7,w=35-j*.8
   glow(x,y,w*1.6,w*1.5,'#ffb91e8a')
   poly(j%3?'#ac570f':'#138b7c',x-w,y,x,y-w,x+w,y,x,y+w)
   poly('#ffe774',x-11,y-w/2,x,y-w,x+9,y-w/2,x,y-4)
   for(let n=0;n<3;n++)rect('#ffdb85',x-30*r(j+n),y+90*sin(j*11+n+s.t*17),6,4)
  }
  g.translate(0,s.y-F);glow(0,0,85,80,'#3afedaab')
  poly('#ffd75e',-41,-44,27,-26,68,1,25,24,-47,27,-26,0)
  poly('#07444c',-18,-26,43,-5,9,6);glow(11,-9,16,13,'#5affddff')
  g.restore();return
 }
 if(s.id===9){
  g.save();g.translate(s.x,F);g.globalCompositeOperation='lighter'
  g.globalAlpha=1-lim((s.t-.56)/.28)
  glow(0,-12,193,31,'#598affec')
  for(const side of [-1,1]){
   const base=side*85
   g.save();g.scale(1,.26)
   arc(base,0,76,0,2*PI,'#82eaff',5)
   arc(base,0,76*lim(s.t/.56),0,2*PI,white,4)
   g.restore()
   if(!s.fired)continue
   glow(base,-332,124,500,'#3f7effcb')
   for(const width of [22,6]){
    g.beginPath();g.moveTo(base,0)
    for(let n=1;n<22;n++)g.lineTo(base+111*(r(n+side*22+floor(time*38))-.5),-n*42)
    g.lineWidth=width;g.strokeStyle=width===6?white:'#598aff';g.stroke()
   }
  }
  g.restore();return
 }
 if(s.id>=4){
  g.save();g.translate(s.x,s.y);g.globalCompositeOperation='lighter'
  if(s.id===4){
   glow(0,-12,128,255,c+'b0')
   for(let j=0;j<14;j++){
    const u=(j/14+s.t*1.35)%1,a=j+s.t*12
    g.save();g.translate(sin(u*7)*22,206-u*520);g.scale(1,.27)
    arc(0,0,31+u*110,a,a+4.9,j%3?c:white,8);g.restore()
   }
  }else if(s.id===5){
   glow(0,0,125,125,'#ff9023dc');g.rotate(s.t*14)
   for(let j=0;j<12;j++){g.rotate(PI/6);poly(c,54,0,92,32,41,26)}
   arc(0,0,50,0,PI*2,white,9);arc(0,0,31,0,PI*2,c,14)
  }else if(s.id===6){
   g.scale(d,1);glow(-102,0,245,58,'#3763ffe0')
   for(let j=-1;j<2;j++)poly(j?c:white,45,0,-300,j*39-7,-62,j*15+10)
  }else{
   glow(0,F-s.y,134,27,c+'cf')
   glow(0,0,115,160,'#ff5525df')
   for(let j=-3;j<=3;j++)poly(j%2?c:white,0,77,j*29,-135-r(j)*210,j*24+16,-18)
   arc(0,0,67,0,PI*2,c,7)
  }
  g.restore();return
 }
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
