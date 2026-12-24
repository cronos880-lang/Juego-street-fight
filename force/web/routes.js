// The map is anchored to the ground. Air and cloud motion are independent.
const mapHeight=2150
const scenery=Array.from({length:7},(_,i)=>imageFile('route'+i+'.png'))
const carrier=imageFile('routecarrier.png')
function imageFile(file){const img=new Image();img.src=file;return img}
const terrain=[
 [0,0,'Isla Bruma','#02264026'],
 [1,0,'Puerto Coral','#071c2a42'],
 [1,1,'Río Esmeralda','#00190f38'],
 [2,0,'Ojo de Tifón','#12203b44'],
 [2,1,'Ciudad Ámbar','#300f113d'],
 [3,0,'Costa de Ceniza','#2e120c33'],
 [3,1,'Base Halcón','#05182644'],
 [4,0,'Sierra del Viento','#05204061'],
 [4,1,'Guardia Nocturna','#03082229'],
 [0,1,'Último Bastión','#031b2733'],
 [5,0,'Rieles de Fuego','#42210c42'],
 [5,1,'Fiordo de Acero','#081e3638'],
 [6,0,'Atolón Turquesa','#042b4145'],
 [6,1,'Ciudad Neón','#05112854']
]
// [type, x, height in thousandths of the map]. Vehicles use route coordinates.
const targetsByStage=[
 [['battery',89,731],['ship',300,657],['battery',488,555],['ship',245,412],['battery',101,263],['depot',457,153]],
 [['depot',81,706],['ship',318,655],['battery',522,550],['ship',350,433],['depot',103,321],['battery',539,228],['ship',343,132]],
 [['battery',123,738],['convoy',0,640],['battery',120,553],['depot',174,465],['convoy',0,372],['battery',471,260],['depot',129,160]],
 [['ship',390,748],['ship',205,652],['ship',498,522],['ship',277,415],['ship',96,293],['ship',444,178]],
 [['depot',413,742],['ship',100,681],['battery',254,572],['ship',94,443],['depot',470,361],['battery',283,247],['ship',71,154]],
 [['battery',109,752],['ship',516,649],['depot',152,513],['ship',541,432],['battery',174,342],['depot',435,276],['battery',425,153]],
 [['depot',148,765],['battery',436,645],['depot',108,524],['depot',470,427],['battery',139,409],['battery',106,321],['depot',439,218],['battery',133,117]],
 [['depot',182,754],['battery',465,666],['convoy',0,561],['depot',215,364],['battery',476,270],['depot',458,123]],
 [['battery',93,688],['ship',318,657],['depot',489,529],['battery',497,404],['ship',284,321],['battery',96,221],['depot',453,133]],
 [['battery',494,833],['ship',254,676],['battery',533,642],['ship',413,504],['battery',69,385],['battery',434,284],['battery',87,220],['depot',487,131]],
 [['battery',409,776],['depot',237,670],['battery',102,567],['depot',501,405],['battery',202,344],['battery',392,244],['depot',534,151],['battery',178,105]],
 [['ship',293,787],['depot',525,738],['battery',98,661],['ship',345,557],['depot',506,419],['battery',104,315],['ship',252,269],['battery',471,184],['depot',68,114]],
 [['battery',540,795],['ship',290,713],['battery',82,655],['ship',355,555],['depot',537,466],['ship',259,367],['battery',69,295],['battery',551,216],['ship',314,158],['battery',113,108]],
 [['depot',125,815],['battery',499,731],['battery',134,652],['depot',478,573],['battery',113,483],['battery',526,384],['depot',96,329],['battery',447,237],['battery',122,155],['depot',490,93]]
]
const jungleRoad=[[308,490],[331,473],[355,448],[374,430],[397,452],[425,504],[450,535],[472,511],[512,456],[536,496],[564,514],[595,468],[606,442],[624,456],[655,526],[670,519]]
const snowRoad=[[389,520],[422,500],[451,491],[475,484],[493,456],[505,387],[502,288],[506,213],[524,153],[537,193],[550,215],[566,159],[583,109],[610,67]]
function roadPosition(u){
 const road=stage===2?jungleRoad:snowRoad
 const distance=clip((u.y+100)/940,0,1)
 const b=(road.length-1)*(u.fraction>.6?1-distance:distance)
 const n=min(road.length-2,Math.floor(b)),f=b-n
 const [y,x]=road[n],[ey,ex]=road[n+1]
 u.x=x+(ex-x)*f;u.offset=(y+(ey-y)*f-u.fraction*1000)*mapHeight/1000
 u.dir=Math.atan2(ex-x,y-ey)+(u.fraction>.6?PI:0)
}
let surface=[],payload=null,destroyed=0
function placeTargets(){
 placeRoofs()
 payload=null
 surface=targetsByStage[stage].map(([kind,x,h],j)=>{
  const fraction=h/1000,start=fraction*mapHeight-(mapHeight-H)
  // At least 30% more than 7.2, keeping hard convoys at least as strong as normal.
  const hp=kind==='ship'?Math.round(29*rules().armor):{
   battery:[10,12,12,14],depot:[11,13,13,15],convoy:[6,7,7,8]
  }[kind][level]
  return {kind,hp,max:hp,x,origin:x,fraction,start,y:start,fire:1.55+j%2*.34,dead:false,ship:kind==='ship',dir:0,offset:0}
 })
}
function moveTarget(u){
 const y=u.start+mapY
 u.y=y
 if(!u.dead){
  if(u.ship){
   const progress=clip((y+120)/950,0,1)
   u.offset=-progress*142
   u.x=u.origin+sin(progress*PI*2)*(stage===3?39:12)
   u.dir=.09*cos(progress*PI*2)
  }else if(u.kind==='convoy')roadPosition(u)
 }
 u.y+=u.offset
}
function drawTarget(u){
 if(u.ship){
  g.rotate(u.dir)
  for(const sign of [-1,1]){
   for(let j=0;j<20;j++){
    const d=(j/20+t*.54)%1
    g.fillStyle='rgba(185,245,249,'+(.56*(1-d))+')'
    g.fillRect(sign*(8+23*d+3*sin(j*12))+1,58+99*d,3+d*6,7)
   }
  }
  glow(0,0,80,'#001321aa')
  if(stage===9){
   g.drawImage(carrier,-39,-117,78,234)
   for(let i=0;i<4;i++)aircraft(1,(i%2?1:-1)*10,20+Math.floor(i/2)*25,17)
  }else g.drawImage(targetArt,173,3,228,1248,-16,-84,32,168)
 }else if(u.kind==='depot'){
  g.fillStyle='#13222b99';g.fillRect(-44,-36,90,81)
  for(let i=-1;i<=1;i++){
   const x=i*27
   // Each bay keeps its foundation when its roof gives way.
   if(u.dead||u.hp<=u.max*(i===-1?.6:i===0?.3:0)){
    g.fillStyle='#242123';g.fillRect(x-12,-28,24,59)
    for(let j=0;j<13;j++){
     g.fillStyle=j%3?'#594f45':'#a09882'
     g.fillRect(x-11+(j*7)%16,j*4-26,5+j%3,3)
    }
    for(const edge of [-12,10]){
     g.fillStyle='#847a67';g.fillRect(x+edge,-28,2,57)
    }
    continue
   }
   const roof=g.createLinearGradient(x-12,0,x+12,0)
   ;['#202831','#838e87','#bdc6b5','#667373','#25343e'].forEach((c,j)=>roof.addColorStop(j/4,c))
   g.fillStyle=roof;g.fillRect(x-12,-28,24,55)
   g.fillStyle='#18202a45';for(let j=-25;j<28;j+=6)g.fillRect(x-12,j,24,1)
   g.fillStyle='#233039';g.fillRect(x-11,26,22,6)
   g.fillStyle='#ed6138';g.fillRect(x-11,-9,22,6)
  }
  if(!u.dead)g.drawImage(targetArt,585,257,625,734,-15,-19,30,35)
 }else if(u.kind==='convoy'){
  g.rotate(u.dir)
  for(let n=-1;n<=1;n++){
   const y=31*n
   g.fillStyle='#1f221d';g.fillRect(-9,y-13,18,26)
   g.fillStyle='#82836b';g.fillRect(-7,y-14,14,24)
   g.fillStyle='#233342';g.fillRect(-6,y-9,12,4)
   g.fillStyle='#e77831';g.fillRect(-6,y,12,4)
  }
 }else{
  g.rotate(Math.atan2(plane.x-u.x,u.y-plane.y))
  g.drawImage(targetArt,585,257,625,734,-33,-42,66,77)
 }
}
function routeBackdrop(){
 const [img,half,,shade]=terrain[stage]
 const sx=half?(img===6?470:474):3
 const atlas=scenery[img]
 const pad=topY/scale
 g.fillStyle='#021624';g.fillRect(-left/scale-2,-pad-2,viewW/scale+4,viewH/scale+4)
 const y=H-mapHeight+mapY
 for(const sign of [-1,0,1]){
  if(sign&&left<=0)continue
  g.save()
  if(sign){g.translate(sign===1?2*W:0,0);g.scale(-1,1);g.globalAlpha=.16}
  g.drawImage(atlas,sx,0,463,img===6?1681:1672,0,y,W,mapHeight)
  g.fillStyle=shade;g.fillRect(0,y,W,mapHeight)
  g.restore()
 }
 if(pad>0){
  const fade=g.createLinearGradient(0,-pad,0,H+pad)
  fade.addColorStop(0,'#041728');fade.addColorStop(.21,'#04172800');fade.addColorStop(.79,'#04172800');fade.addColorStop(1,'#041728')
  g.fillStyle=fade;g.fillRect(0,-pad,W,H+2*pad)
 }
 if(left>0){g.fillStyle='#65b4bb8c';g.fillRect(0,0,1,H);g.fillRect(W-1,0,1,H)}
}
function weather(){
 if(stage===3||stage===7||stage===5||stage===13){
  const snow=stage===7,ash=stage===5
  g.strokeStyle=ash?'#ff8b38a6':snow?'#ffffffab':'#cbe9ff59';g.lineWidth=snow?2.4:1.4
  g.beginPath()
  for(let j=0;j<135;j++){
   const y=((t*(ash?-95:snow?210:990)+j*197)%1040+1040)%1040-60
   const x=(j*397-y*.23+610+14*sin(j+t*2))%680
   g.moveTo(x,y);g.lineTo(x-(snow?2:ash?1:6),y+(snow?4:ash?5:24))
  }g.stroke()

 }
 if(stage===8||stage===13){
  for(const u of surface)if(!u.dead&&!u.ship){
   g.save();g.translate(u.x,u.y);g.rotate(sin(t*.9+u.start)*.86+(u.x>300?PI:0))
   const beam=g.createLinearGradient(0,0,390,0)
   beam.addColorStop(0,'#d7f0ff98');beam.addColorStop(1,'#aecfff00')
   g.fillStyle=beam;g.beginPath();g.moveTo(0,0);g.lineTo(390,85);g.lineTo(390,-85);g.fill();g.restore()
  }
 }
 for(let n=0;n<6;n++){
  const y=((t*(n%2?115:67)+n*239)%1450)-270
  const x=(n%2?545:38)+105*sin(n*14+t*.29)
  for(let k=0;k<6;k++)glow(x+53*sin(3*k+n),y+46*cos(k),65+11*k,stage===3?'#71849146':'#e5f4ff27')
 }
}
function shadow(x,y,w,angle){
 g.save();g.translate(x+17,y+27);g.rotate(angle);g.scale(w,w)
 g.fillStyle='#00102666';g.beginPath()
 for(const [x,y] of [[0,-.39],[.085,-.14],[.48,-.06],[.49,.05],[.06,.08],[.03,.29],[.19,.33],[.18,.4],[-.18,.4],[-.19,.33],[-.03,.29],[-.06,.08],[-.49,.05],[-.48,-.06],[-.085,-.14]])g.lineTo(x,y)
 g.fill();g.restore()
}
// The carrier sequence is outside the combat clock and can be skipped.
let deck=0,returning=false
function launchDeck(landing){
 deck=landing?3.5:2.6;returning=landing
 $('hud').hidden=true
 keys.clear();drag=null
 fx('pass',.54,landing?.82:1)
}
function skipDeck(){
 deck=0
 if(returning){returning=false;finish(false)}
 else{$('hud').hidden=false;measureGroundEdge()}
}
function showDeck(){
 const q=1-deck/(returning?3.5:2.6)
 const ease=q*q*(3-2*q)
 const y=returning?-516+960*min(1,ease*1.52):430+1050*q*q
 const py=returning?1020-601*(1-(1-q)**3):717-335*q*q
 const size=returning?113-50*ease:63+55*ease
 const drift=returning?sin(q*PI)*55:0
 const h=sea.height*W/sea.width,offset=(q*520)%h
 for(let j=-1;j<2;j++)g.drawImage(sea,0,offset+j*h,W,h+1)
 g.drawImage(carrier,160,y-420,280,840)
 shadow(300+drift,py,size,0);playerAircraft(300+drift,py,size)
 g.fillStyle='#02172cce';g.fillRect(0,0,W,107)
 g.textAlign='center';g.fillStyle='#ffcb62';g.font='23px Radio'
 g.fillText('MISIÓN '+missionNo()+'   /   '+missions[stage].toUpperCase(),300,36)
 g.fillStyle='#fff4d8';g.font='40px Force'
 g.fillText(returning?'ATERRIZAJE':'DESPEGUE',300,83)
 g.font='18px Radio';g.fillText('TOCA O PULSA INTRO PARA OMITIR',300,900)
}

// Roof footprints in a 240 × 860 survey of each illustrated route.
// Scenery never absorbs bullets or awards points.
const roofPlans={
 1:[[31,180,13],[219,192,14],[222,248,14],[67,288,16],[36,506,17],[53,547,16],[227,518,15],[26,678,15],[62,146,17],[66,237,17],[209,338,17],[46,473,21],[188,560,16],[47,650,18],[41,761,12]],
 4:[[131,47,19],[195,80,11],[139,204,14],[199,222,11],[169,310,13],[117,363,11],[186,386,13],[138,428,14],[184,445,18],[168,500,11],[202,553,12],[135,600,12],[165,630,11],[109,709,12],[175,731,13],[151,787,11],[205,829,12]],
 6:[[47,316,10],[47,348,10],[42,441,10],[181,225,12],[47,267,11],[191,323,16],[202,361,17],[202,403,17],[52,333,10],[51,395,10],[55,458,10]],
 8:[[216,108,14],[219,164,11],[215,480,12],[214,511,11],[211,697,16],[192,679,10]],
 9:[[151,69,14],[194,106,10],[80,90,12],[42,75,12],[117,110,15],[201,87,10],[80,40,12],[22,234,11],[217,246,11]],
 10:[[105,78,16],[81,116,14],[104,165,16],[110,208,16],[216,115,17],[216,152,17],[216,190,17],[79,258,14],[84,286,14],[84,315,14],[130,322,13],[205,279,24],[205,321,24],[217,397,12],[44,391,21],[108,473,21],[108,504,21],[108,535,21],[214,502,13],[216,530,13],[191,570,12],[80,606,20],[72,655,14],[209,660,17],[101,722,20],[108,767,18]],
 11:[[20,100,14],[194,95,13],[33,194,14],[214,173,22],[214,208,22],[24,252,13],[24,281,13],[215,321,22],[215,362,22],[28,388,11],[11,451,11],[11,484,11],[212,492,21],[212,531,21],[195,624,11],[222,626,13],[35,711,14],[209,723,18],[228,759,14]],
 12:[[52,104,10],[60,86,8],[76,98,8],[220,75,12],[185,95,8],[175,66,8],[225,192,9],[50,243,9],[66,257,8],[44,267,11],[224,244,11],[202,274,9],[187,385,8],[205,395,10],[218,403,9],[46,575,11],[56,608,8],[61,565,8],[177,677,9],[212,705,8],[220,683,11]],
 13:[[32,42,16],[32,69,15],[171,33,12],[213,45,17],[184,150,15],[213,149,14],[30,178,17],[69,203,12],[206,260,18],[228,273,10],[61,293,13],[25,298,16],[205,384,20],[37,412,17],[58,503,13],[178,520,14],[211,497,17],[64,566,12],[191,607,17],[211,606,15],[19,683,11],[39,683,11],[19,711,11],[39,711,11],[48,774,16],[211,736,15],[211,776,16]]
}
// Service buildings beside existing roads and quays. Coordinates share the roof survey.
const compounds={
 0:[[210,72],[46,341],[32,663],[76,793]],
 1:[[76,110],[36,360],[214,415],[46,730]],
 2:[[165,171],[54,261],[104,447],[178,693]],
 4:[[201,128],[153,274],[210,480],[152,676],[190,788]],
 5:[[45,294],[76,477],[112,680]],
 6:[[55,178],[191,494],[46,598],[177,752]],
 7:[[153,110],[64,323],[181,595],[61,734]],
 8:[[224,231],[209,446],[215,726]]
}
function drawWorkshop(b,y){
 g.save();g.translate(b.x,y);g.rotate(b.angle)
 g.fillStyle='#100e0cb0';g.fillRect(0,-11,24,46)
 g.fillStyle='#342e29';g.fillRect(-14,-22,28,47)
 const roof=g.createLinearGradient(-14,0,14,0)
 const swatch=stage===7?['#c8d6db','#758996']:stage===4?['#b06040','#5c3025']:['#9b9380','#4c4943']
 roof.addColorStop(0,swatch[0]);roof.addColorStop(.48,swatch[0]);roof.addColorStop(.51,swatch[1]);roof.addColorStop(1,'#363435')
 g.fillStyle=roof;g.fillRect(-14,-22,28,43)
 g.fillStyle='#160f124a';for(let j=-20;j<21;j+=4)g.fillRect(-14,j,28,1)
 g.fillStyle='#ffffff55';g.fillRect(-1,-22,1,43)
 g.fillStyle='#2c2d2e';g.fillRect(-10,-13,6,9);g.fillRect(-10,6,6,9)
 g.fillStyle=stage===8?'#ffd36b':'#9eb1af';g.fillRect(-10,-13,5,7);g.fillRect(-10,6,5,7)
 g.restore()
}
let roofs=[]
function placeRoofs(){
 roofs=(roofPlans[stage]||[]).map(([x,y,r])=>({
  x:x*W/240,base:y*mapHeight/860+H-mapHeight,r:r*W/240,hits:0,last:-1
 }))
 for(const [x,y] of compounds[stage]||[]){
  const angle=.32*sin(x+y)
  for(const side of [-1,1]){
   const cx=x*W/240+side*19*cos(angle),cy=y*mapHeight/860+side*19*sin(angle)
   if(targetsByStage[stage].some(([,tx,h])=>hypot(tx-cx,h*mapHeight/1000-cy)<68))continue
   roofs.push({x:cx,base:cy+H-mapHeight,r:20,hits:0,last:-1,angle})
  }
 }
}
function damageRoofs(x,y,blast=0){
 for(const b of roofs){
  const dy=b.base+mapY-y
  if(!b.exposed||b.hits===4||abs(b.x-x)>b.r+blast||abs(dy)>b.r+blast)continue
  if(hypot(b.x-x,dy)>b.r+blast||(!blast&&t-b.last<.115))continue
  b.hits=min(4,b.hits+(blast>=100?4:blast?2:1));b.last=t
  if(b.hits===1||blast)fx('impact',.14,.8,b.x)
 }
}
function drawRuin(x,y,r,damage,age){
 g.save();g.translate(x,y)
 const size=r*(damage===4?1.13:.22+.22*damage)
 glow(0,0,size*1.65,'#100d0ae6')
 // Stable broken edges, exposed rafters and fragments over the original roof.
 g.save();g.scale(size,size*.76)
 g.beginPath()
 for(let n=0;n<19;n++){
  const a=TAU*n/19,k=.78+.18*sin(n*53+x)
  g.lineTo(cos(a)*k,sin(a)*k)
 }
 g.closePath();g.lineWidth=.09;g.strokeStyle='#756656';g.stroke()
 g.fillStyle='#171416';g.fill();g.clip()
 for(let n=-2;n<=2;n++){
  g.fillStyle='#46362a';g.fillRect(n*.32,-.92,.07,.8+.32*sin(n+x))
 }
 for(let n=1;n<20;n++){
  g.fillStyle=['#726353','#382e28','#51453a'][n%3]
  g.fillRect(.75*sin(n*17+x),.72*cos(n*23),.19,.13)
 }
 g.restore()
 if(damage===4){
  // Falling masonry settles at fixed positions as the map scrolls.
  const fall=clip(age/.56,0,1)
  for(let j=0;j<32;j++){
   const a=j*2.4+x,d=size*(.35+.65*fall)*(.5+.5*sin(j*17)**2)
   g.save();g.translate(cos(a)*d,sin(a)*d*.72-4*fall*(1-fall)*size*.48)
   g.rotate(a+fall*2)
   const w=size*(j%5===0?.36:.13),h=size*.085
   g.fillStyle='#100e0e';g.fillRect(-w/2,2,w,h)
   g.fillStyle=['#746250','#948675','#574a42','#4e4740'][j%4]
   g.fillRect(-w/2,0,w,h)
   g.fillStyle='#c3ae9288';g.fillRect(-w/2,0,w,1)
   g.restore()
  }
  if(age<.75){
   g.globalAlpha=.46*(1-age/.75)
   for(let j=0;j<9;j++){
    const a=TAU*j/9
    disc(cos(a)*size*fall,sin(a)*size*.72*fall,size*(.22+.18*fall),'#bba58c')
   }
   g.globalAlpha=1
  }
 }
 const heat=clip(1-age/6,0,1)
 if(heat>0){
  g.globalAlpha=heat
  glow(0,0,size*1.3,'#ff6303b0')
  for(let n=0;n<5;n++){
   const k=(age*1.9+n*.4+x*.03)%1
   const dx=sin(n*8)*size*.48,dy=-k*size*.86
   disc(dx,dy,1+size*.22*(1-k),'#ff7014')
   disc(dx,dy+1,1+size*.12*(1-k),'#ffda77')
  }
 }
 for(let n=0;n<9;n++){
  const k=(age*.53+n/9)%1
  if(k>age*.53)continue
  g.globalAlpha=(1-k)*.64*clip(1-age/12,0,1)
  disc(k*size*(.83+.32*sin(x+n)), -k*size*3.1, size*(.2+.65*k),'#302d2e')
 }
 g.restore()
}
function drawRoofs(){
 for(const b of roofs){
  const y=b.base+mapY
  if(b.angle!==undefined&&y>-50&&y<H+50)drawWorkshop(b,y)
  if(b.hits&&y>-50&&y<H+140)drawRuin(b.x,y,b.r,b.hits,t-b.last)
 }
}
