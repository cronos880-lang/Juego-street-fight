const {createCanvas}=require('@napi-rs/canvas')
const c=createCanvas(512,512),g=c.getContext('2d')
g.fillStyle='#061d33';g.fillRect(0,0,512,512)
function disk(r,color){g.fillStyle=color;g.beginPath();g.arc(256,256,r,0,Math.PI*2);g.fill()}
disk(218,'#ffb13a');disk(205,'#061d33');disk(182,'#d94a22')
g.fillStyle='#fff6d8'
for(const side of [-1,1]){
 g.save();g.translate(256,256);g.scale(side,1);g.beginPath()
 g.moveTo(0,-176);g.quadraticCurveTo(25,-174,25,-75)
 for(const [x,y] of [[169,-16],[174,16],[22,-3],[12,94],[66,128],[66,148],[0,134]])g.lineTo(x,y)
 g.closePath();g.fill();g.restore()
}
require('fs').writeFileSync('web/icon.png',c.toBuffer('image/png'))
