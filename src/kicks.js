// The strike window also controls the pose change and the timing of the trail.
const kicks=[
 {name:'Mortal de fuego',stats:[.18,.16,.51,356,16],height:202,travel:-184,turn:-1,hit:148},
 {name:'Remolino azul',stats:[.31,.24,.31,390,15],height:133,travel:228,spin:true,hit:127},
 {name:'Talón sísmico',stats:[.46,.13,.35,340,19],height:169,travel:88,slam:true,hit:95},
 {name:'Luna roja',stats:[.45,.17,.28,372,16],height:217,travel:153,turn:1,hit:125},
 {name:'Grulla ascendente',stats:[.19,.18,.43,312,15],height:146,travel:74,lift:true,hit:270},
 {name:'Rueda solar',stats:[.32,.19,.41,397,16],height:83,travel:178,wheel:true,hit:126},
 {name:'Tijera fugaz',stats:[.23,.14,.41,360,14],height:58,travel:268,dash:true,hit:173},
 {name:'Avalancha',stats:[.48,.21,.33,375,18],height:247,travel:226,dive:true,hit:90},
 {name:'Media luna',stats:[.27,.17,.35,365,15],height:106,travel:139,crescent:true,hit:201},
 {name:'Ancla',stats:[.39,.16,.41,344,18],height:98,travel:115,anchor:true,hit:85}
]
function technique(p,m){return m==='skill'?kicks[who(p.i)].stats:moveset[m]}
function kickPhase(p){
 const k=kicks[who(p.i)],[w,a,b]=k.stats,t=p.act.t
 return {k,t,u:lim((t-.085)/(w+a+b-.23))}
}
function stepKick(p,dt){
 const {k,t,u}=kickPhase(p),[w,a,b]=k.stats
 const progress=x=>k.dash?S((x-.095)/.18):k.dive?S((x-.31)/.36):k.travel<0?S((x-.25)/.39):S((x-.08)/(w+a-.08))
 p.x+=dir(p.i)*k.travel*(progress(t)-progress(t-dt))
 const f=k.slam?lim(u*1.24):u
 const y=k.height*4*f*(1-f)
 p.vy=(y-p.y)/dt
 if(p.y>0&&!y){p.dust=.19;tone(115,38,.22,.33);if(k.slam||k.dive)shake=7}
 p.y=y
 if(t>=w+a+b){p.act=null;p.vy=0}
}
function kickPose(p){
 const {k,t,u}=kickPhase(p),[w,a]=k.stats
 if(t<.085||u>=1)return 3
 if(k.anchor)return t<w-.08?9:t<w+a?19:3
 if(k.crescent)return t<w-.07?18:t<w+.09?25:t<w+a?6:18
 if(t<w-.06)return k.slam?6:k.dash?19:k.wheel?3:18
 if(k.wheel&&t>w+.09&&t<w+a+.03)return 6
 if(t>w+a+.04)return k.slam||k.dive?3:18
 return k.wheel||k.slam?19:k.lift?6:25
}
function kickArt(p){
 const {k,t,u}=kickPhase(p),[w,a]=k.stats,d=dir(p.i),c=color(p.i)
 const pivot=F-p.y-185
 let angle=k.turn?2*PI*k.turn*S(k.turn<0?(u-.30)/.67:u/.58):
  k.wheel?PI*2*S((u-.34)/.63):k.lift?-.46*sin(PI*u):k.dive?.28*sin(PI*u):k.dash?-.3*sin(PI*u):0
 g.save();g.translate(0,pivot);g.scale(d,1)
 g.globalCompositeOperation='lighter'
 g.globalAlpha=lim((t-w+.12)*9)*lim((w+a+.18-t)*6)
 if(k.crescent){
  for(let j=0;j<8;j++)arc(22,-12,298-6*j,-1.47+.06*j,1.08-.04*j,j%2?'#ffe174':'#38deb6',4)
 }else if(k.anchor){
  glow(221,106,131,75,'#448affd8')
  for(let j=0;j<8;j++){
   let x=236-j*32,y=120+j*3
   poly(j%2?'#79e5ff':'#fff',x,y,x-42,y-22,x-35,y-30,x-90,y-61,x-23,y-34,x-29,y-23)
  }
 }else if(k.spin||k.wheel||k.turn||k.lift){
  for(let n=0;n<6;n++){
   g.save()
   if(k.spin){g.translate(0,n*31-37);g.scale(1,.23)}
   const start=(k.turn||1)*(t*12+n*.11)-1.9
   arc(0,0,(k.spin?350:290)-n*8,start,start+2.6,n===1?white:c+'bd',8-n)
   g.restore()
  }
 }else{
  for(let j=0;j<15;j++){
   let x=260-j*13,h=90-150*r(j)
   poly(j%4?c+'9a':white,x,h,x-(k.slam?56:388),h-(k.dash?0:398),x+24,h+13)
  }
  if(k.slam||k.dive)glow(201,F-pivot,218,58,c+'ed')
 }
 g.restore()
 g.translate(0,pivot);g.rotate(d*angle)
 if(k.spin&&(t<w||t>w+a)&&cos(PI*4*u)<0)g.scale(-1,1)
 g.translate(0,-pivot)
}
