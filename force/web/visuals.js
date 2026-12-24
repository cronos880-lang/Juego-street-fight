// Pre-render soft edges and silhouettes once. Never use gameplay RNG for detail.
const plumeArt=imageFile('plumes.png'),plumes=[],silhouettes=new Map()
function tile(w,h=w){
 const c=document.createElement('canvas');c.width=w;c.height=h
 return c.getContext('2d')
}
function prepareVisuals(){
 for(let i=0;i<4;i++){
  const ctx=tile(320)
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(plumeArt,i%2*627,Math.floor(i/2)*627,627,627,0,0,320,320)
  const mask=ctx.createRadialGradient(160,160,103,160,160,160)
  mask.addColorStop(0,'#fff');mask.addColorStop(1,'#fff0')
  ctx.globalCompositeOperation='destination-in';ctx.fillStyle=mask;ctx.fillRect(0,0,320,320)
  plumes.push(ctx.canvas)
 }
}
function puff(id,x,y,diameter,opacity,angle=0){
 if(opacity<=0||diameter<1)return
 g.save();g.translate(x,y);g.rotate(angle);g.globalAlpha*=min(1,opacity)
 g.drawImage(plumes[id],-diameter/2,-diameter/2,diameter,diameter);g.restore()
}
function flightShadow(x,y,w,rotation,key,art,rect,anchor=.5,bank=1){
 let mask=silhouettes.get(key)
 if(!mask){
  const ctx=tile(192,Math.round(160*rect[3]/rect[2])+32)
  ctx.filter='blur(4px)'
  ctx.drawImage(art,...rect,16,16,160,ctx.canvas.height-32)
  ctx.globalCompositeOperation='source-in';ctx.filter='none'
  ctx.fillStyle='#001020';ctx.fillRect(0,0,192,ctx.canvas.height)
  mask=ctx.canvas;silhouettes.set(key,mask)
 }
 g.save();g.translate(x+19,y+29);g.rotate(rotation);g.globalAlpha=.52
 g.scale(bank*w/160,w/160)
 g.drawImage(mask,-96,-16-(mask.height-32)*anchor);g.restore()
}
function pilotShadow(x,y,w,tilt=0,roll=0){
 const bank=cos(roll*TAU)*(1-abs(tilt)*.22)
 if(fighter)flightShadow(x,y,w*1.1,-tilt*.46,'twin',twinArt,[0,0,twinArt.width,twinArt.height],.34,bank)
 else flightShadow(x,y,w,-tilt*.46,'solo',sprites,[7,38,620,559],.5,bank)
}
function hostileShadow(e){
 if(!e.big){
  flightShadow(e.x,e.y,wingspan(e),e.bank*.32,e.model,e.model>=6?reinforcements:fleet,airframes[e.model].slice(0,4))
 }else if(e.model.type==='air'){
  const n=e.model.id-1
  if(n===12)flightShadow(e.x,e.y,e.model.size,0,'nemesis',finaleArt,[0,1140,887,612])
  else flightShadow(e.x,e.y,e.model.size,0,'boss'+n,bossArt,[n%3*418+2,Math.floor(n/3)*418+2,414,414])
 }
}
// Glints are confined to the open water channel on each route.
const channels={0:[175,371],1:[193,397],3:[0,600],4:[10,156],8:[143,385],9:[149,410],11:[185,368],12:[201,382]}
function sunlight(){
 const lane=channels[stage]
 if(!lane)return
 const [l,r]=lane
 g.save();g.lineCap='round';g.lineWidth=1.6
 g.strokeStyle=stage===4||stage===11?'#ffe5ac':'#c6fbff'
 for(let j=0;j<110;j++){
  const phase=j*3.1+t*1.9
  const x=l+((j*137.67)%(r-l))+sin(phase)*3
  const y=(mapY+j*317.2+sin(phase*.55)*3)%1030-50
  if(stage===9&&y<mapY-410)continue
  const k=.5+.5*sin(phase+j*47)
  g.globalAlpha=k*k*(stage===8?.16:.37)
  g.beginPath();g.moveTo(x,y);g.lineTo(x+2+k*6,y+sin(j)*1.2);g.stroke()
 }
 g.restore()
}
function wake(w,h){
 g.save();g.lineCap='round'
 for(const side of [-1,1]){
  const fan=g.createLinearGradient(0,-h*.55,0,h*1.96)
  fan.addColorStop(0,'#a4f6ff00');fan.addColorStop(.45,'#bcfaff99');fan.addColorStop(1,'#96edff00')
  g.strokeStyle=fan
  for(let n=0;n<3;n++){
   g.lineWidth=[4,2,1.3][n];g.beginPath();g.moveTo(side*w*.68,-h*.68)
   g.quadraticCurveTo(side*(w+6+n),h*.52,side*(w+32+7*n),h*2);g.stroke()
  }
  for(let j=0;j<26;j++){
   const k=(j/26+t*.53)%1
   g.globalAlpha=.56*sin(k*PI)
   disc(side*(w*.42+k*19+5*sin(j*27)),h*(.6+1.26*k),1.2+2*k,'#ebffff')
  }
  g.globalAlpha=1
 }
 g.restore()
}
function trails(p){
 g.save();g.lineCap='round'
 const span=(fighter?46:41)*cos(p.roll/.85*TAU)
 for(const side of [-1,1]){
  const x=p.x+side*span,y=p.y+4,drift=-p.vx*.12
  const length=65+abs(p.vx)*.09
  const vapor=g.createLinearGradient(0,y,0,y+length)
  vapor.addColorStop(0,'#e1fcffbd');vapor.addColorStop(1,'#a8e7ff00')
  g.strokeStyle=vapor;g.lineWidth=1.6+abs(p.vx)*.003
  g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+drift*.29,y+length*.57,x+drift,y+length);g.stroke()
 }
 g.restore()
}
function drawBurst(f,u){
 const age=1-u,d=f.r*(.43+1.75*(1-u**4)),a=f.x*.33
 // The shock front runs ahead of the hot core. Keep the flash local.
 if(age<.4){
  g.strokeStyle='#ffcb8277';g.lineWidth=u*2
  g.beginPath();g.arc(f.x,f.y,d*.64,0,TAU);g.stroke()
  glow(f.x,f.y,d*.88,'#ffb32da8')
 }
 puff(2,f.x+age*f.r*.32,f.y,d*1.23,min(age*2,u)*.84,a)
 puff(1,f.x,f.y,d,min(age*5,u*2),a+.1*age)
 puff(0,f.x,f.y,d*.94,1-age*1.9,a-.18*age)
}
function tracer(s){
 const guided=!!s.mark
 g.save();g.translate(s.x,s.y)
 g.rotate(guided?Math.atan2(s.mark.x-s.x,s.y-s.mark.y):Math.atan2(s.vx,-s.vy))
 g.fillStyle=guided?'#00ceff9a':'#ff922682'
 g.beginPath();g.moveTo(-3.3,1);g.lineTo(0,31);g.lineTo(3.3,1);g.fill()
 g.fillStyle=guided?'#70fcff':'#fff49a';g.fillRect(-1.65,0,3.3,15)
 disc(0,1,1.9,'#ffffff');g.restore()
}
