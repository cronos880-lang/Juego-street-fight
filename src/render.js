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
 for(let j=fore?0:16;j<(fore?16:87);j++){
 let a=r(j+80),x=((r(j)*2020+t*(45+123*a)+sin(t*2+j)*40)%2020)-200,y=(r(j+90)*1100+t*(36+a*62)+23*sin(t+j))%1100-90
 let v=(fore?10:4)*(a+.48)*([1,.57,.45,1,1,.95,.45,.64][choice])
 g.save();g.translate(x,y);g.rotate(j+t*(a+1));g.scale(v,v*(.16+.66*abs(sin(t*4+j))));g.beginPath();g.moveTo(-1,0);g.bezierCurveTo(-.3,-1.2,1,-1.3,1,0);g.bezierCurveTo(.8,.96,-.3,1,-1,0);g.fillStyle=j%3?['#ffabcce0','#61ebffca','#ce74ffca','#ffabcce0','#87d433e0','#ffd338ee','#58baffe0','#fafbffff'][choice]:'#ffecfaed';g.fill();g.restore()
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
function title(s,y,size,a,c){
 op(a,()=>{g.save();g.translate(800,y);g.rotate(-.048)
 for(let j=0;j<20;j++){let v=(r(j+45)-.5)*size*1.14,w=size*(1.46+r(j)*1.3);poly('#0b091fe1',-w,v,w*.91,v-17,w*.79,v+13,-w*.75,v+14)}
 label(s,5,size*.35+9,size,ink,'center',16,.23)
 label(s,0,size*.35,size,grad(0,-size*.44,0,size*.44,white,white,c),'center',6,.23)
 g.restore()})
}
