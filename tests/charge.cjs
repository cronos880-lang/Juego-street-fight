const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
 const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 await p.setContent(fs.readFileSync(process.argv[2]||'index.html','utf8'))
 await p.waitForSelector('#start:enabled')
 await p.tap('#start')
 await p.evaluate(()=>window.requestAnimationFrame=()=>0)
 await p.waitForTimeout(140)
 await p.evaluate(()=>{
  local=true;initialize();show('fight');render()
  window.steps=n=>{for(let j=0;j<n;j++)tick(1/120)}
 })
 const touch=await p.context().newCDPSession(p)
 const button=await p.locator('[data-key=super]').boundingBox()
 const point={x:button.x+button.width/2,y:button.y+button.height/2}
 await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]})
 assert(await p.evaluate(()=>{steps(90);render();return players[0].act?.charge>.74&&!shots.length}))
 await p.screenshot({path:'test-results/charge.jpg'})
 assert(await p.evaluate(()=>{steps(30);render();return shots.length===1&&shots[0].charged&&hitBus.gain.value===2}))
 await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 await p.evaluate(()=>{initialize();show('fight')})
 await p.keyboard.down('a')
 await p.evaluate(()=>steps(119))
 await p.keyboard.up('a')
 assert(await p.evaluate(()=>{steps(2);return shots.length===1&&!shots[0].charged}))
 const data=await p.evaluate(()=>{
  const result=[]
  for(let id=0;id<10;id++){
   choice=id;rival=(choice+1)%10;initialize();show('fight')
   players[0].x=490;players[1].x=1110
   keys.add('super');press('super');steps(119)
   if(players[0].act.used||shots.length)throw Error('Disparo prematuro')
   steps(1);render();steps(200)
   result.push([id,100-players[1].hp,Math.round(powers[id].damage*1.5)])
  }
  return result
 })
 console.log(data)
 for(const [,d,target] of data)assert.equal(d,target)
 assert(await p.evaluate(()=>{
  choice=1;rival=0;initialize();show('fight')
  const pad={index:0,id:'PS4',mapping:'standard',axes:[0,0],buttons:Array.from({length:16},(_,i)=>({pressed:i===3}))}
  Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]})
  readPads();steps(120);return shots.length===1&&shots[0].charged&&shots[0].i===1
 }))
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
