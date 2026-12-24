const finaleArt=imageFile('finale.png')
const reinforcements=imageFile('reinforcements.png')
const bossArt=imageFile('bosses.png')
// Sprite size, horizontal weak spots, height of the sight, movement and firing cadence.
const commanders=[
 ['Portaaviones Gavilán','sea',342,[0],35,300,35,.48,1.08],
 ['Destructor Barracuda','sea',316,[0],40,314,45,.51,.92],
 ['Torreta Atlas','land',264,[0],-24,300,0,0,.79],
 ['Ala volante Ciclón','air',308,[-53,53],-18,300,139,1.3,.57],
 ['Acorazado Leviatán','sea',329,[0],20,112,23,.46,.88],
 ['Búnker Caldera','land',310,[0],-72,300,0,0,.76],
 ['Superbombardero Fénix','air',345,[-85,85],20,300,117,.73,.92],
 ['Tanque Tempestad','land',245,[0],-35,300,111,.56,.67],
 ['Caza doble Eclipse','air',304,[-48,48],16,300,137,1.17,.54],
 ['Fortaleza Coloso','sea',323,[0],-29,300,0,0,.69],
 ['Blindado Siroco','land',282,[-62,62],-44,330,96,.49,.87],
 ['Dreadnought Kraken','sea',363,[0],-24,289,38,.68,.82],
 ['Trimarán Tritón','sea',363,[0],-49,302,47,.52,.9],
 ['Ala furtiva Némesis','air',378,[-59,59],-47,300,99,.92,.79]
].map(([name,type,size,spots,sight,x,range,freq,interval],id)=>({name,type,size,spots,sight,x,range,freq,interval,id}))
function fortress(){
 const model=commanders[stage]
 const baseHP=Math.round((230+rank()*67)*rules().armor)
 const fullHP=Math.ceil((baseHP+Math.ceil(baseHP/10))*1.25)
 // Keep hard bosses tougher than normal, but flatten the late campaign spike.
 const hp=level>=2?Math.ceil(fullHP*(.95-min(stage,11)*.009)):fullHP
 if(level>=2)plane.power=max(2,plane.power)
 boss={model,x:model.x,y:-185,hp,bombDamage:Math.ceil(baseHP*.13),age:0,fire:3.3,phase:0,hit:0,big:true}
 boss.max=boss.hp;enemies.push(boss)
 notify(model.name.toUpperCase(),2.4)
 fx('pass',.57,.72)
}
function moveBoss(e){
 const m=e.model,a=e.age
 e.x=m.x+m.range*sin(a*m.freq)*min(1,a/3)
 const lift=m.type==='air'?26*sin(a*1.6):m.range?8*sin(a):0
 const dive=m.id===3?144*max(0,sin((a-4)*1.25))**4:0
 e.y=min(248,-185+a*161)+lift+dive
 if(e.fire<(level>=2?.55:.38)&&!e.volley)e.volley=planVolley(e)
}
// Return 2 for a shot aligned with a marked weak point, 1 for hull, 0 for a miss.
function bossContact(e,x,y){
 const m=e.model,u=abs(x-e.x)/m.size,v=(y-e.y)/m.size
 if(u>.5||abs(v)>.5)return 0
 let inside=false
 switch(m.id){
  case 0:inside=u<.138&&abs(v)<.47;break
  case 6:inside=u<.075||abs(v+.03)<.1||v<-.28&&u<.21||u<.31&&abs(v)<.17;break
  case 1:case 4:inside=u<(m.id===1?.146:.23)*Math.sqrt(1-4*v*v);break
  case 2:inside=Math.hypot(u,v+.06)<.418||u<.11&&v>0;break
  case 3:inside=v>-.26-u*.13&&v<.37-u*1.12;break
  case 5:inside=abs(v)<.32||v<-.32&&u<.32||abs(u-.29)<.08;break
  case 7:inside=u<.36&&v<.38||u<.09&&v>0;break
  case 8:inside=abs(u-.16)<.065||abs(v+.04)<.16&&u<.45+v*.45||v<-.28&&u<.3&&u>.05;break
  case 10:inside=u<.37&&v<.4||u<.07&&v>0;break
  case 11:inside=u<.176*(1-.69*(v*2)**4);break
  case 12:inside=u<.128&&v>-.44&&v<.5-u*1.35||abs(u-.208)<.054&&v>-.29&&v<.31||u<.22&&abs(abs(v+.06)-.12)<.028;break
  case 13:inside=v>-.205&&v<.315-u*.97||u<.055&&abs(v)<.25;break
  case 9:inside=u+abs(v)<.83
 }
 if(!inside)return 0
 return m.spots.some(dx=>abs(x-e.x-dx)<(level>=2?26:22))?2:1
}
// Lock the direction before firing so a warning always predicts the actual salvo.
function planVolley(e){
 const p=e.phase,m=e.model,shots=[],speed=176+rank()*12
 function fan(x,y,n,gap,center=null,velocity=speed){
  const aim=center??Math.atan2(plane.x-e.x-x,plane.y-e.y-y)
  for(let i=0;i<n;i++)shots.push([x,y,aim+(i-(n-1)/2)*gap,velocity])
 }
 const side=p%2?1:-1
 switch(m.id){
  case 0:
   fan(38*side,72,5,.24,.25*sin(p))
   if(p%3===2)fan(-38*side,30,3,.28)
   break
  case 1:
   for(const s of [-1,1])fan(s*32,12,4,.21,s*.6)
   if(p%2)fan(0,85,3,.18)
   break
  case 2:
   for(const x of [-21,0,21])fan(x,118,1,0,null,speed+95)
   if(p%3===2)fan(0,100,11,.22,0)
   break
  case 3:fan(0,75,5,.25,.84*cos(p*.86));break
  case 4:
   for(const y of [-70,54])fan(40,y,5,.21,1.23-(p%4)*.28)
   fan(0,90,3,.19)
   break
  case 5:
   fan(90*side,106,5,.21)
   fan(-90*side,106,13,TAU/13,p*.25,speed*.73)
   break
  case 6:
   for(let j=-4;j<=4;j++)if(j!==p%7-3)fan(j*36,32,1,0,j*.16)

   break
  case 7:
   for(const x of [-12,12])fan(x,108,3,.31,null,speed+81)
   if(p%4===3)fan(0,36,16,TAU/16,0,speed*.63)
   break
  case 8:
   for(const s of [-1,1])fan(48*s,106,4,.24,s*.64*sin(p*.73))
   break
  case 10:
   if(p%3===2)fan(0,84,9,.24,0,speed*.78)
   else for(const s of [-1,1])fan(s*12,132,3,.32,s*.32+side*.26,speed+25)
   break
  case 11:
   if(p%3===2)fan(0,95,5,.24)
   else for(const s of [-1,1])fan(45*s,30,4,.21,s*(.63+.32*sin(p)),speed*.86)
   break
  case 12:
   if(p%3===2)fan(0,68,5,.22)
   else for(const s of [-1,1])fan(s*76,41,4,.27,s*side*.48,speed*.86)
   break
  case 13:
   if(p%4===3)fan(0,99,3,.18,null,speed*1.1)
   else for(let j=-4;j<=4;j++){
    // The safe lane shifts between bursts.
    if(abs(j-((p%3)-1)*2)> .5)fan(j*32,12-abs(j)*14,1,0,j*.155,speed*.9)
   }
   break
  case 9:
   for(const s of [-1,1]){
    fan(94*s,94,5,.26,s*.55*sin(p*.8))
    if(p%2)fan(94*s,-94,3,.19)
   }
   if(e.hp<e.max*.45&&p%3===0)fan(0,0,18,TAU/18,p*.17,speed*.67)
 }
 return shots
}
function bossAttack(e){
 for(const [x,y,a,s] of e.volley||planVolley(e))bullet(e.x+x,e.y+y,a,s)
 if(e.model.id===6&&e.phase%3===0)spawn({pattern:6,n:e.phase%2,side:e.phase%2?1:-1,count:1,heavy:false})
 e.volley=null;e.phase++
 if(level>=2){
  e.fire=e.phase%5?e.model.interval*(e.hp<e.max*.4?.95:1.04):1.85
 }else e.fire=e.phase%6?e.model.interval*(e.hp<e.max*.4?.84:1):1.5
 fx('gun',.45,e.model.type==='air'?.87:.6,e.x)
}
function drawBoss(e){
 const m=e.model,n=m.id-1,w=m.size
 g.save();g.translate(e.x,e.y)
 if(e.hp<=0){
  const k=clip((2.45-winTimer)/1.7,0,1)
  g.globalAlpha=1-k
  if(m.type==='air'){g.translate(60*k,128*k);g.rotate(k*2.7);g.scale(1-k*.7,1-k*.7)}
  else if(m.range&&m.type==='sea'){g.rotate(k*.29);g.scale(1-k*.64,1-k*.25)}
  else g.scale(1-k*.18,1-k*.18)
 }
 glow(6,16,w*.6,'#010817de')
 if(e.hp>0&&m.type==='sea'&&m.range){
  for(const s of [-1,1])for(let i=0;i<75;i++){
   const k=(i/75+t*.54)%1
   const x=w*((m.id===1?.085:.15)+k*.145)+sin(i*47)*k*12
   g.globalAlpha=(1-k)*.42
   disc(s*x,w*(.3-k*.92),2+4*sin(i*2.31)**2,'#d7faff')
  }
 }
 if(e.hp>0)g.globalAlpha=1
 if(m.id===12)g.drawImage(finaleArt,140,0,610,1114,-w*.274,-w/2,w*.548,w)
 else if(m.id===13)g.drawImage(finaleArt,0,1140,887,612,-w/2,-w*.35,w,w*.69)
 else if(m.id===10)g.drawImage(reinforcements,60,558,510,685,-w*.37,-w/2,w*.74,w)
 else if(m.id===11)g.drawImage(reinforcements,810,541,264,713,-w*.185,-w/2,w*.37,w)
 else if(n<0){
  g.drawImage(carrier,-w/6,-w/2,w/3,w)
  for(const side of [-1,1]){
   disc(38*side,72,10,'#253444');disc(38*side,72,5,'#ff612b')
  }
 }
 else{
  g.drawImage(bossArt,n%3*418+2,Math.floor(n/3)*418+2,414,414,-w/2,-w/2,w,w)
  if(e.hit&&e.hp>0)glow(0,0,w*.12,'#ffd99140')
 }
 if(e.hp<=0){g.restore();return}
 for(const x of m.spots){
  const y=m.sight
  glow(x,y,31,'#ffb30096')
  for(const [width,c] of [[5,'#301400'],[2.5,'#ffdf55']]){
   g.lineWidth=width;g.strokeStyle=c
   for(let j=0;j<4;j++){
    const a=t*1.4+j*PI/2
    g.beginPath();g.arc(x,y,21,a,a+1.12);g.stroke()
   }
  }
 }
 if(e.volley){
  g.lineWidth=2;g.strokeStyle='#ffae6eb0'
  for(const [x,y,a] of e.volley){
   g.beginPath();g.moveTo(x,y);g.lineTo(x+sin(a)*87,y+cos(a)*87);g.stroke()
   glow(x,y,16,'#ff5719bf')
  }
 }
 g.restore()
}
