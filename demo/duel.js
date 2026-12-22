const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs')
const {sin,cos,PI,abs,max,min,exp,floor}=Math,lim=x=>max(0,min(1,x)),S=x=>(x=lim(x),x*x*(3-2*x)),r=x=>{let v=sin(x*1357.75+7.82)*43247;return v-floor(v)}
const W=1600,H=900,F=769,canvas=createCanvas(W,H),g=canvas.getContext('2d')
let bg,sheets,faces,ink='#101024',white='#fffcee',colors=['#ff9724','#21ecff'],names=['KAÍRO','NAYA']
function rect(c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
function path(...p){g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath()}
function poly(c,...p){path(...p);g.fillStyle=c;g.fill()}
function grad(x,y,u,v,...cs){let f=g.createLinearGradient(x,y,u,v);cs.forEach((c,i)=>f.addColorStop(i/(cs.length-1),c));return f}
function glow(x,y,w,h,c){g.save();g.translate(x,y);g.scale(w,h);let f=g.createRadialGradient(0,0,0,0,0,1);f.addColorStop(0,c);f.addColorStop(1,c.slice(0,7)+'00');rect(f,-1,-1,2,2);g.restore()}
function label(s,x,y,size,c=white,al='center',stroke=0,slant=.17){g.save();g.translate(x,y);g.transform(1,0,-slant,1,0,0);g.font='bold '+size+'px "DejaVu Sans"';g.textAlign=al;g.lineJoin='round';g.lineWidth=stroke;g.strokeStyle=ink;if(stroke)g.strokeText(s,0,0);g.fillStyle=c;g.fillText(s,0,0);g.restore()}
function arc(x,y,rad,a,b,c,w){g.beginPath();g.arc(x,y,rad,a,b);g.lineWidth=w;g.strokeStyle=c;g.stroke()}
function op(a,fn){g.save();g.globalAlpha*=lim(a);fn();g.restore()}
const origins=[
[187,565,948,1322,163,549,895,1332,180,524,910,1334,177,550,910,1329,173,546,900,1250,173,545,906,1314],
[178,567,949,1328,152,544,921,1335,190,542,920,1331,184,556,921,1336,172,542,910,1271,174,552,908,1327]]
let cuts=[[338,678],[333,675],[335,676],[334,671]]
let scale=[1.43,1.39]
function sprite(i,k,x,y,a=1,reflect=false){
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
// time, attacking side, strike, damage, combo
const moves=[
[2.26,0,4,0],[2.67,0,5,5],[3.04,0,6,9,2],
[4.45,1,9,6],[4.86,1,4,4,2],[5.23,1,19,8,3],
[6.91,1,10,0],[7.98,0,10,11],
[9.38,0,9,0],[9.89,1,5,6],[10.23,1,6,10,2],
[11.74,0,19,7],[12.25,0,4,4,2],[12.62,0,7,10,3],
[14.56,1,10,12],[15.81,1,9,7],[16.19,1,5,7,2],
[17.45,0,6,0],[17.93,0,5,0],[18.4,1,19,7],
[19.8,0,9,6],[20.16,0,4,5,2],[20.5,0,5,9,3],[20.91,0,6,11,4],
[22.81,1,10,10],[24.01,1,4,0],[24.39,1,6,0],
[24.94,0,5,9],[26.76,1,10,30,1]]
fs.writeFileSync('moves.json',JSON.stringify(moves))
const reach={4:286,5:338,6:374,7:228,9:245,10:817,19:377}
const heights={4:358,5:317,6:359,7:378,9:300,10:303,19:94}
let frames=[[0,810,0],[1.35,740,0],[1.72,725,0]]
for(let n=0;n<moves.length;n++){
 let [t,i,k,d]=moves[n],gap=t-(moves[n-1]?.[0]||0),next=(moves[n+1]?.[0]||30)-t,w=reach[k],recoil=(!d?38:k===7?339:k===10?149:k===19?181:k===6?155:68)
 if(k===10)frames.push([t-(n===moves.length-1?1.17:.66),w,0])
 else if(gap>.98)frames.push([t-(k===9?.53:.43),k===9?697:563,0])
 frames.push([t-.04,w,0],[t+.048,w,0],[t+min(.29,next*.51),w+recoil,(i?-1:1)*recoil*.35])
}
frames.push([27.61,996,-98],[29.99,980,-90])
frames.sort((a,b)=>a[0]-b[0])
function positions(t){
 let n=frames.findIndex(x=>x[0]>t);if(n<1)n=frames.length-1
 let [a,w,q]=frames[n-1],[b,v,m]=frames[n],p=S((t-a)/(b-a)),d=w+(v-w)*p,c=800+q+(m-q)*p+72*sin(t*1.1)
 return [c-d*.5,c+d*.5]
}
function actor(i,t){
 let x=positions(t)[i],dir=i?-1:1,vel=positions(t+.03)[i]-positions(t-.03)[i],k=0,y=0,atk=false,trail=0
 if(abs(vel)>8)k=abs(vel)>35&&vel*dir>0?15:[14,1,13,12][floor(t*11)%4]
 else k=[0,0,12,12,0,0,0,0][floor(t*10+i*3)%8]
 if(t<1.38)k=t<.43?16:t<.74?2:0
 for(let n=0;n<moves.length;n++){
  let [h,s,l,d]=moves[n],u=t-h,superhit=n===moves.length-1
  if(s===i){
   let pre=l===10?(superhit?1.39:.66):l===9?.5:l===6?.26:.19
   if(u< -pre||u>(superhit?1.18:.316))continue
   atk=true
   if(l===10){k=u<-.315?22:u<.21||superhit?10:17;trail=u>-.34&&u<-.16}
   else if(l===9){k=u<-.414?3:u<-.32?18:u<.109?9:u<.185?18:3;y=159*max(0,1-((u+.141)/.3)**2);trail=y>65}
   else if(l===19){k=u<-.065?3:u<.14?19:3}
   else if(l===7){k=u<-.112?3:u<-.045?16:u<.22?7:2;y=79*max(0,1-((u-.102)/.19)**2)}
   else if(l===6){k=u<-.19?12:u<-.041?18:u<.137?6:u<.25?18:1}
   else k=u<-.118?16:u<-.039?17:u<.128?l:u<.209?17:0
  }else{
   if(u<-.11)continue
   if(!d&&u<.216)k=2
   if(d&&u>=0){
    if(superhit){k=u<.138?8:u<.73?21:11;y=u<.73?250*sin(PI*u/.73):u<.89?31*sin(PI*(u-.73)/.16):0}
    else if(l===7&&u<1.03){k=u<.09?8:u<.52?21:u<.804?11:3;y=u<.52?216*sin(u*PI/.52):0}
    else if(l===19&&u<.38){k=u<.225?21:3;y=u<.225?58*sin(u*PI/.225):0}
    else if(u<.258)k=l===5||l===9?20:8
    else if(u<.36)k=12
   }
  }
 }
 if(i===1&&t>27.99)k=t<28.32?12:t<28.54?0:23
 return {i,k,x,y:F-y,dir,vel,trail,atk}
}
function petals(t,fore){
 for(let j=fore?0:16;j<(fore?16:87);j++){
 let a=r(j+80),x=((r(j)*2020+t*(45+123*a)+sin(t*2+j)*40)%2020)-200,y=(r(j+90)*1100+t*(36+a*62)+23*sin(t+j))%1100-90
 let v=(fore?10:4)*(a+.48)
 g.save();g.translate(x,y);g.rotate(j+t*(a+1));g.scale(v,v*(.16+.66*abs(sin(t*4+j))));g.beginPath();g.moveTo(-1,0);g.bezierCurveTo(-.3,-1.2,1,-1.3,1,0);g.bezierCurveTo(.8,.96,-.3,1,-1,0);g.fillStyle=j%3?'#ffabcce0':'#ffecfaed';g.fill();g.restore()
 }}
function spark(x,y,z,c,big,block,dir){
 let power=big?1.25:.81
 g.save();g.translate(x,y);g.scale(dir*power,power)
 g.globalCompositeOperation='lighter'
 if(block){op(1-z*3,()=>{for(let j=0;j<3;j++)arc(67,0,98+z*104+j*9,2,4.24,'#6adaff',6-j*2)})}
 op(1-z*3.1,()=>{glow(0,0,180,155,c+'d0');glow(0,0,93,76,'#fff6b8ff')
 for(let j=0;j<16;j++){g.save();g.rotate(j*2.399);let L=35+r(j)*168;poly(j%2?white:c,3,-7,L*(1+z*.5),0,4,11);g.restore()}})
 op(1-z*1.82,()=>{for(let j=0;j<42;j++){let a=j*2.399,l=36+(1-exp(-5*z))*(30+255*r(j)),u=l*cos(a)+100*z,v=l*sin(a)+422*z*z
 poly(j%3?c:white,u,v,u-(13+22*r(j))*cos(a),v-19*sin(a)-z*25,u+4,v-3)}})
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
function hud(t){
 let fade=S((t-.05)/.55)*(1-S((t-27.55)/.54))
 op(fade,()=>{
 rect(grad(0,0,0,163,'#06051aca','#08042100'),0,0,1600,164)
 for(let i=0;i<2;i++){
 let health=100,lag=100,meter=0
 for(let [a,p,k,d] of moves)if(a<t){if(i!==p){health-=d;lag-=d*S((t-a-.095)/.43);meter+=d*.009}else{meter+=.09;if(k===10)meter=0}}
 health=max(0,health);lag=max(0,lag)
 g.save();g.translate(i*1600,0);g.scale(i?-1:1,1)
 let c=colors[i]
 poly(ink,48,53,735,53,708,102,82,102)
 poly(white,68,58,725,58,704,96,88,96)
 poly('#2a1c39',74,61,718,61,701,93,91,93)
 g.save();path(74,61,718,61,701,93,91,93);g.clip()
 rect('#e32f55',716-lag*5.93,61,lag*5.93,33)
 rect(grad(0,61,0,94,white,c,i?'#008bd9':'#f84814'),716-health*5.93,61,health*5.93,33)
 for(let j=1;j<=9;j++)rect('#14153252',716-j*59.3,61,2,34)
 g.restore()
 poly(c,35,25,156,25,123,128,55,128)
 g.save();path(42,30,149,30,119,122,60,122);g.clip();rect(ink,40,28,112,96)
 g.drawImage(sheets[i],i?141:155,i?8:4,97,96,38,26,111,108);g.restore()
 poly(ink,51,834,356,834,340,863,43,863)
 for(let n=0;n<3;n++){
 let l=58+n*97;poly('#403853',l,840,l+91,840,l+84,857,l-7,857)
 let s=lim(meter*3-n)*91
 poly(c,l,840,l+s,840,l+s-7,857,l-7,857)}
 g.restore()
 label(names[i],i?1435:165,49,32,white,i?'right':'left',6)
 label(i?'P2':'P1',i?1448:152,124,18,c,i?'right':'left',4)
 label('ENERGÍA',i?1540:60,825,16,white,i?'right':'left',4)
 }
 poly(ink,724,28,876,28,898,68,852,127,748,127,702,68)
 poly('#f5dcad',728,30,872,30,881,40,719,40)
 label(String(60-floor(min(t,26.76))),800,101,69,white,'center',0,0)
 })
}
function title(s,y,size,a,c){
 op(a,()=>{g.save();g.translate(800,y);g.rotate(-.048)
 for(let j=0;j<20;j++){let v=(r(j+45)-.5)*size*1.14,w=size*(1.46+r(j)*1.3);poly('#0b091fe1',-w,v,w*.91,v-17,w*.79,v+13,-w*.75,v+14)}
 label(s,5,size*.35+9,size,ink,'center',16,.23)
 label(s,0,size*.35,size,grad(0,-size*.44,0,size*.44,white,white,c),'center',6,.23)
 g.restore()})
}
function frame(t){
 const actors=[actor(0,t),actor(1,t)],q=actors[0],b=actors[1],cx=(q.x+b.x)/2
 let shake=0,flash=0,push=0,dim=0,hot=0
 for(let [a,i,k,d] of moves){
 let z=t-a
 if(z>=0&&z<.42){shake+=(d>15?28:d?13:6)*exp(-10*z);flash+=(d>15?.78:.29)*exp(-26*z);push+=.047*exp(-9*z)}
 if(k===10)dim=max(dim,S((z+(d>15?1.39:.66))/.25)*(1-S((z+.08)/.25))*(d>15?.78:.34))
 }
 let close=S((t-25.39)/.33)*(1-S((t-26.13)/.24)),win=S((t-27.94)/1.07)
 let zoom=1.037+.106*(1-lim((b.x-q.x-240)/578))+.18*(1-S(t/1.49))+push+close*.65+win*.36
 let rise=0;for(let [at,side,type,damage] of moves){if(type===9)rise=max(rise,S((t-at+.56)/.32)*(1-S((t-at-.05)/.31)));if(type===7||damage>15)rise=max(rise,S((t-at+.12)/.27)*(1-S((t-at-.36)/.34)))} ;zoom=zoom*(1-rise)+.995*rise;let focus=800+(cx-800)*.77+close*340+win*360
 g.save();g.translate(800+shake*sin(t*178),450+shake*cos(t*134));g.scale(zoom,zoom);g.translate(-focus,-450-42*(zoom-1)+rise*41)
 g.drawImage(bg,-119+(focus-800)*.71,-60,1838,1034)
 glow(392+(focus-800)*.71,365,286,178,'#ffb05d31')
 for(let x of [91,1624])glow(x+(focus-800)*.71,282,104+8*sin(t*4),100,'#ff460a48')
 petals(t,false)
 rect('rgba(10,4,36,'+dim+')',-500,-300,2800,1600)
 if(close>.02)op(close,()=>{for(let j=0;j<89;j++){
  let h=r(j)*950,l=(r(j+222)*2600-t*2045%2600+2600)%2600-420
  poly('#44daff43',l,h,l+354,h-36,l+137,h-6)}})
 for(let A of actors){
 let {x,y,i,k}=A
 glow(x,F,235-(F-y)*.31,38,'#0b0625ea')
 glow(x,F+3,156,16,'#080316c1')
 if(y>F-22)sprite(i,k,x,F,.17,true)
 }
 for(let A of [...actors].sort((a,b)=>a.atk-b.atk)){
 let {i,k,x,y,vel,dir}=A
 if(abs(vel)>35||A.trail)for(let j=3;j>0;j--)sprite(i,k,x-vel*j*.47-dir*14*j,y+4*j,.135/j)
 if(abs(vel)>22&&y>F-12)for(let j=0;j<14;j++){
  let d=r(j+floor(t*21));glow(x-dir*(180+d*137),F-32*r(j),52,16,'#ffe9cb37')}
 sprite(i,k,x,y)
 }
 for(let [a,i,k,d,num] of moves){
 let z=t-a,dir=i?-1:1,c=colors[i],P=positions(a),X=P[1-i]-dir*59,Y=F-heights[k]
 if(k===10){
 let from=actors[i].x+dir*237,superhit=d>15,prep=superhit?1.38:.65
 if(z<-.315&&z> -prep){
 let p=S((z+prep)/(prep-.315)),x=actors[i].x-dir*86,y=F-221
 glow(x,y,176*p,150*p,c+'e2');glow(x,y,89*p,83*p,'#ffffff')
 for(let j=0;j<36;j++){let l=(1-((r(j)+p*1.7)%1))*294,h=j*2.39
 poly(c,x+l*cos(h),y+l*sin(h),x+(l+53)*cos(h),y+(l+53)*sin(h),x+l*cos(h)+4,y+l*sin(h)+4)}
 }
 if(z>=-.315&&z<.027){let f=lim((z+.315)/.315);orb(from+(X-from)*f,Y,c,superhit?1.83:1,t,dir)}
 }
 if(z>=-.083&&z<.11&&k!==10)op(1-abs(z)*9,()=>{
 g.save();g.translate(X,Y);g.scale(dir,1);g.globalCompositeOperation='lighter'
 if([6,19,7].includes(k)){
 for(let n=0;n<5;n++)arc(-210,-9,208-7*n,-.1,.98,c+(n?'62':'bc'),n?4:11)
 }else poly(c+'96',-321,24,-44,-16,8,2,-59,19)
 g.restore()})
 if(z>=0&&z<.59)spark(X,Y,z,d?c:'#8eeaff',d>15||k===7,!d,dir)
 }
 petals(t,true);g.restore()
 rect(grad(0,735,0,900,'#08041c00','#090418a1'),0,730,1600,170)
 if(flash)op(flash,()=>rect(white,0,0,1600,900))
 hud(t)
 let recent=moves.filter(e=>t>=e[0]&&t<e[0]+.69).pop()
 if(recent&&t<26.76){
 let [a,i,l,d,n]=recent,u=t-a,x=i?1430:170
 op(1-S((u-.39)/.3),()=>{
 if(n>=2){label(n,x,281,96+17*exp(-21*u),colors[i],'center',11);label('GOLPES',x,316,27,white,'center',7)}
 else if(!d)label('BLOQUEO',i?177:1423,224,28,white,'center',7)
 })}
 if(t<.94)title('ASALTO  1',411,103,S(t/.15)*(1-S((t-.72)/.22)),colors[1])
 if(t>.93&&t<1.88)title('¡LUCHA!',415,141,S((t-.93)/.13)*(1-S((t-1.54)/.34)),colors[0])
 if(t>26.89&&t<28.25)title('K.O.',393,197,S((t-26.89)/.1)*(1-S((t-27.92)/.33)),colors[0])
 if(t>28.12)op(S((t-28.12)/.35),()=>{poly('#0a0624dc',0,306,762,255,620,513,0,549);label('V I C T O R I A',114,359,30,colors[1],'left');label('NAYA',91,484,138,white,'left',5)})
}
async function run(){
 ;[bg,...sheets]=await Promise.all(['escenario','kairo','naya','kairo-extra','naya-extra'].map(key=>loadImage(__dirname+'/../assets/art/'+key+'.png')))
 if(process.argv.length>2){for(let t of process.argv.slice(2)){frame(+t);fs.writeFileSync('still'+t+'.jpg',canvas.toBuffer('image/jpeg',96))}}
 else for(let j=0;j<900;j++){
 frame(j/30);let buf=canvas.data();for(let n=0;n<buf.length;)n+=fs.writeSync(1,buf,n,buf.length-n)
 if(j%30===0)console.error(j)
 }
}
run()
