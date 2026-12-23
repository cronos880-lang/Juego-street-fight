const {chromium}=require('playwright'),assert=require('node:assert/strict')
const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const server=http.createServer((req,res)=>{
 const f=req.url==='/'?'index.html':path.basename(req.url)
 if(!fs.existsSync('web/'+f)){res.writeHead(404);res.end();return}
 res.setHeader('content-type',({'js':'text/javascript','png':'image/png','html':'text/html','css':'text/css','webmanifest':'application/manifest+json'})[f.split('.').pop()]||'application/octet-stream')
 fs.createReadStream('web/'+f).pipe(res)
})
server.listen(0,'127.0.0.1',async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
 const errors=[]
 const url='http://127.0.0.1:'+server.address().port+'/'
 for(const [width,height,deviceScaleFactor] of [[1280,720,3],[393,852,2]]){
  const p=await b.newPage({viewport:{width,height},deviceScaleFactor,hasTouch:true})
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(url);await p.waitForFunction(()=>ready)
  await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
  await p.screenshot({path:'build/menu'+width+'.jpg',scale:'css',quality:92})
  await p.click('#play')
  await p.evaluate(()=>{window.requestAnimationFrame=()=>{};muted=true;window.step=n=>{while(n-->0&&state==='play')update(1/120)}})
  await p.waitForTimeout(140)
  assert.equal(await p.evaluate(()=>sky.width),width*deviceScaleFactor)
  await p.keyboard.down('ArrowLeft');assert(await p.evaluate(()=>{step(27);return plane.x<250}));await p.keyboard.up('ArrowLeft')
  await p.keyboard.press('Space');await p.keyboard.press('x')
  assert(await p.evaluate(()=>bombs===2&&plane.wait>0))
  await p.keyboard.press('p');assert(await p.evaluate(()=>state==='pause'))
  await p.keyboard.press('p')
  const touch=await p.context().newCDPSession(p)
  for(const [type,points] of [['touchStart',[{x:width/2,y:520}]],['touchMove',[{x:width/2+68,y:490}]],['touchEnd',[]]]){
   await touch.send('Input.dispatchTouchEvent',{type,touchPoints:points})
   await p.evaluate(()=>step(18))
  }
  assert(await p.evaluate(()=>plane.x>255))
  const checks=await p.evaluate(()=>{
   const results=[]
   for(let j=0;j<5;j++){
    stage=j;deploy()
    step(570);render()
    plane.inv=300
    step(120*(3.25*(12+j*2)+3))
    if(!boss)throw Error('Missing boss')
    step(540);render()
    damage(boss,10000);step(330);render()
    results.push([state,openStage])
   }
   deploy();lives=1;plane.inv=0;hurt();results.push(state)
   home();deploy()
   const pad={index:0,connected:true,axes:[.75,0],buttons:Array.from({length:16},(_,i)=>({pressed:i===0}))}
   Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]})
   gamepad();step(15);results.push(plane.x>300&&plane.roll>0)
   return results
  })
  assert.deepEqual(checks,[['clear',1],['clear',2],['clear',3],['clear',4],['won',4],'lost',true])
  await p.context().setOffline(true);await p.reload();await p.waitForFunction(()=>ready)
  assert.equal(await p.evaluate(()=>openStage),4)
  await p.evaluate(()=>{window.requestAnimationFrame=()=>{};muted=true;deploy();plane.inv=40;for(let i=0;i<606;i++)update(1/120);render()})
  await p.screenshot({path:'build/mission'+width+'.jpg',scale:'css',quality:94})
  console.log(width,height,'OK',checks)
  await p.close()
 }
 assert.deepEqual(errors,[])
 }finally{server.close();await b.close()}
})
