const {sin,cos,PI,abs,max,min,exp,floor}=Math,lim=x=>max(0,min(1,x)),S=x=>(x=lim(x),x*x*(3-2*x)),r=x=>{let v=sin(x*1357.75+7.82)*43247;return v-floor(v)}
const W=1600,H=900,F=769,canvas=document.querySelector('canvas'),g=canvas.getContext('2d')
let bg,sheets,faces,ink='#101024',white='#fffcee',colors=['#ff9724','#21ecff'],names=['KAÍRO','NAYA']
function rect(c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
function path(...p){g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath()}
function poly(c,...p){path(...p);g.fillStyle=c;g.fill()}
function grad(x,y,u,v,...cs){let f=g.createLinearGradient(x,y,u,v);cs.forEach((c,i)=>f.addColorStop(i/(cs.length-1),c));return f}
function glow(x,y,w,h,c){g.save();g.translate(x,y);g.scale(w,h);let f=g.createRadialGradient(0,0,0,0,0,1);f.addColorStop(0,c);f.addColorStop(1,c.slice(0,7)+'00');rect(f,-1,-1,2,2);g.restore()}
function label(s,x,y,size,c=white,al='center',stroke=0,slant=.17){g.save();g.translate(x,y);g.transform(1,0,-slant,1,0,0);g.font='bold '+size+'px Arial, sans-serif';g.textAlign=al;g.lineJoin='round';g.lineWidth=stroke;g.strokeStyle=ink;if(stroke)g.strokeText(s,0,0);g.fillStyle=c;g.fillText(s,0,0);g.restore()}
function arc(x,y,rad,a,b,c,w){g.beginPath();g.arc(x,y,rad,a,b);g.lineWidth=w;g.strokeStyle=c;g.stroke()}
function op(a,fn){g.save();g.globalAlpha*=lim(a);fn();g.restore()}
const origins=[
[187,565,948,1322,163,549,895,1332,180,524,910,1334,177,550,910,1329,173,546,900,1250,173,545,906,1314],
[178,567,949,1328,152,544,921,1335,190,542,920,1331,184,556,921,1336,172,542,910,1271,174,552,908,1327]]
let cuts=[[338,678],[333,675],[335,676],[334,671]]
let scale=[1.43,1.39]
function originalSprite(i,k,x,y,a=1,reflect=false){
 let u=i+(k>=12?2:0),j=k%12,row=floor(j/4),col=j%4,X=col*384,Y=[0,...cuts[u]][row],Y2=[...cuts[u],1024][row],X2=X+384
 if(u===1&&row===2&&col===2)X2=1135
 if(u===1&&j===11)X=1136
 if(u===2&&j===19-12)X=1142
 if(u===3&&j===7)X=1156
 let size=scale[i]*(k===11?1.26:1)
 g.save();g.globalAlpha*=a;g.translate(x,y);g.scale((i?-1:1)*size,size*(reflect?-.62:1))
 g.drawImage(sheets[u],X,Y,X2-X,Y2-Y,X-origins[i][k],Y-Y2,X2-X,Y2-Y)
 g.restore()
}
function petals(t,fore){
 const location=stageId()
 if(location>=8){
  const rain=location===9
  g.save()
  g.globalAlpha=fore?.48:.29
  for(let n=0;n<(fore?46:135);n++){
   const j=n+(fore?200:0),v=r(j+73),speed=fore?1.4:1
   const x=(r(j)*1900+(rain?-210:318)*speed*t+1900*(1+floor(t)))%1900-140
   const y=rain?(r(j+7)*1020+t*(760+v*310)*speed)%1020-90:F-410*v*v+32*sin(j+t*3)
   if(rain)poly('#c5efff',x,y,x+1.6,y,x-5*speed,y+24*speed)
   else rect(n%2?'#ffcd70':'#fff4c2',x,y,3+v*9,2*speed)
  }
  g.restore();return
 }
 for(let j=fore?0:16;j<(fore?16:87);j++){
 let a=r(j+80),x=((r(j)*2020+t*(45+123*a)+sin(t*2+j)*40)%2020)-200,y=(r(j+90)*1100+t*(36+a*62)+23*sin(t+j))%1100-90
 let v=(fore?10:4)*(a+.48)*([1,.57,.45,1,1,.95,.45,.64][stageId()])
 g.save();g.translate(x,y);g.rotate(j+t*(a+1));g.scale(v,v*(.16+.66*abs(sin(t*4+j))));g.beginPath();g.moveTo(-1,0);g.bezierCurveTo(-.3,-1.2,1,-1.3,1,0);g.bezierCurveTo(.8,.96,-.3,1,-1,0);g.fillStyle=j%3?['#ffabcce0','#61ebffca','#ce74ffca','#ffabcce0','#87d433e0','#ffd338ee','#58baffe0','#fafbffff'][stageId()]:'#ffecfaed';g.fill();g.restore()
 }}
// A parry stays attached to the forearms and sheds a handful of cool flecks.
function guardContact(a){
 const defender=players[1-a.i],d=dir(a.i),u=lim(a.age/.235)
 if(u>=1)return
 g.save();g.translate(defender.x-d*110,F-defender.y-313);g.scale(d,1)
 g.globalAlpha=(1-u)**1.55
 g.globalCompositeOperation='lighter'
 glow(-9,0,66,103,'#489bc992')
 for(let j=0;j<2;j++){
  const x=-14-21*u-9*j
  g.beginPath();g.moveTo(24,-101);g.quadraticCurveTo(x-38,-7,14,92)
  g.quadraticCurveTo(x-20+j*5,-3,24,-101)
  g.fillStyle=j?'#72caff82':'#d7faff';g.fill()
 }
 for(let j=0;j<9;j++){
  const angle=(j%2?1:-1)*(.44+r(j)*1.01),distance=12+(1-(1-u)**2)*(39+80*r(j+13))
  g.save();g.rotate(angle);g.translate(-distance,0)
  poly(j%3?'#7bdefd':'#fff',-10,0,6,-2,14,0,6,2);g.restore()
 }
 g.restore()
}
function strikeContact(a){
 const {x,y,age:t,i,move}=a,c=color(i),power=move==='power'
 const size=power?1.27:move==='jab'?.68:move==='skill'?1.1:.91
 const u=lim(t/(power?.48:.35)),f=1-(1-u)**3
 if(u>=1)return
 g.save();g.translate(x,y);g.scale(dir(i)*size,size)
 g.rotate(move==='upper'?-.98:move==='sweep'?.26:move==='airKick'?.54:-.15)
 // Tapered strokes follow the blow. The darker underpainting keeps them legible on bright stages.
 op(1-u*3,()=>{
  for(let j=0;j<9;j++){
   g.save();g.rotate((r(j+28)-.5)*2.8)
   let length=(88+151*r(j+52))*(.7+f)
   poly('#401228ac',-30,-6,32,-14,length,1,29,10)
   poly(j%2?'#ff8b23':c,-20,-4,40,-9,length-9,0,35,6)
   poly('#fff7c0',0,0,33,-5,length*.8,0,27,3)
   g.restore()
  }
 })
 g.globalCompositeOperation='lighter'
 op(1-u*2.9,()=>{
  glow(0,0,147,97,'#ff7621ee');glow(0,0,74,63,'#fff6b8ff')
  poly(white,-147,0,-13,-10,0,-80,10,-10,142,0,8,7,-4,65,-10,9)
 })
 op((1-u)**2,()=>{
  g.save();g.scale(.6,1)
  for(let j=0;j<3;j++)arc(0,0,34+f*(145+j*14),1.85+j*.18,4.7-j*.25,j?c+'96':'#ffeba0',7-j*2)
  g.restore()
  for(let j=0;j<(power?39:23);j++){
   const angle=(j%4?0:PI)+(r(j+17)-.5)*2.86
   const l=20+f*(55+246*r(j+5)),w=1+3*r(j)
   g.save();g.translate(l*cos(angle),l*sin(angle)+t*t*568);g.rotate(angle+u*.44)
   poly(j%4===0?c:j%3?'#ffb04e':white,-(11+44*r(j+77))*(1-u),0,0,-w,8,0,0,w)
   g.restore()
  }
 })
 g.restore()
}
function orb(x,y,c,size,t,dir){
 g.save();g.translate(x,y);g.scale(dir*size,size);g.globalCompositeOperation='lighter'
 glow(0,0,174,153,c+'ee')
 for(let j=0;j<19;j++){let v=sin(j*3+t*21)*59
 poly(c+'82',15,v,-55-213*r(j+floor(t*19)),v*1.39,16,v*.58)}
 for(let j=0;j<7;j++)arc(0,0,43+j*5,j*2.4+t*19,j*2.4+t*19+3.4,c,3+j%3)
 glow(0,0,74,67,'#fffbea');glow(0,0,50,45,'#ffffff')
 g.restore()
}
function title(s,y,size,a,c){
 op(a,()=>{g.save();g.translate(800,y);g.rotate(-.048)
 for(let j=0;j<20;j++){let v=(r(j+45)-.5)*size*1.14,w=size*(1.46+r(j)*1.3);poly('#0b091fe1',-w,v,w*.91,v-17,w*.79,v+13,-w*.75,v+14)}
 label(s,5,size*.35+9,size,ink,'center',16,.23)
 label(s,0,size*.35,size,grad(0,-size*.44,0,size*.44,white,white,c),'center',6,.23)
 g.restore()})
}
