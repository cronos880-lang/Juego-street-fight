require('fs').mkdirSync('test-results',{recursive:true})
const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert')
;(async()=>{let b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try{
let p=await b.newPage({viewport:{width:1366,height:768}})
let errs=[];p.on('pageerror',e=>{console.log(e.message);errs.push(e.message)})
await p.setContent(fs.readFileSync(process.argv[2]||'index.html','utf8'))
await p.waitForSelector('#start:enabled',{timeout:4000})
await p.waitForTimeout(230);await p.screenshot({path:'test-results/rokomenu.png'})
await p.click('#choose button:nth-of-type(3)')
await p.click('#rival');await p.click('#start');await p.waitForTimeout(470)
console.log(await p.evaluate(()=>[choice,rival,score.currentTime,score.paused]))
await p.evaluate(()=>{window.requestAnimationFrame=()=>0});await p.waitForTimeout(160)
await p.evaluate(()=>{
 let c=document.createElement('canvas');c.width=1520;c.height=1260;let z=c.getContext('2d')
 for(let j=0;j<24;j++){
 g.fillStyle='#219f91';g.fillRect(0,0,1600,900);g.save();g.translate(800,0);roko(j,736);g.restore()
 z.drawImage(canvas,456,155,688,620,j%5*304,Math.floor(j/5)*249,300,246)}
 document.querySelector('canvas').getContext('2d').drawImage(c,0,0,1520,900)
 window.grid=c.toDataURL()
})
fs.writeFileSync('test-results/roko.png',Buffer.from((await p.evaluate(()=>grid)).split(',')[1],'base64'))
for(let c of [0,1,2,3])for(let [mod,key,m] of [['ArrowDown','f','upper'],['ArrowRight','d','knee']]){
 await p.evaluate(([c,m])=>{choice=c;rival=(c+1)%4;initialize();show('fight');think=50;players[1].x=m==='upper'?704:856},[c,m])
 await p.keyboard.down(mod);await p.keyboard.press(key)
 let x=await p.evaluate(()=>{for(let j=0;j<37;j++)tick(1/120);render();return [players[0].act?.move,players[1].hp,players[1].vy]})
 console.log(c,x);assert(x[0]===m&&x[1]<100)
 await p.keyboard.up(mod)
 await p.screenshot({path:'test-results/strike'+c+key+'.png'})
}
console.log(errs)
}finally{await b.close()}})()
