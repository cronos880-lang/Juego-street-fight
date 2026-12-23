const fs=require('fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
 const p=await b.newPage({viewport:{width:1152,height:720}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 await p.setContent(fs.readFileSync(process.argv[2]||'index.html','utf8'))
 await p.waitForSelector('#start:enabled')
 await p.click('#mode button:last-child')
 assert(await p.evaluate(()=>local))
 for(let i=0;i<10;i++){
  await p.click('#choose button:nth-of-type('+(i+1)+')')
  await p.waitForFunction(()=>score.currentTime>0&&!score.paused)
  assert(await p.evaluate(i=>song===i&&choice===i&&rival!==i&&new Set(tracks).size===10,i))
  await p.screenshot({path:'test-results/local'+i+'.jpg',quality:82})
 }
 await p.click('#start')
 await p.evaluate(()=>window.requestAnimationFrame=()=>0)
 await p.waitForTimeout(180)
 await p.evaluate(()=>show('fight'))
 await p.keyboard.down('ArrowRight');await p.keyboard.down('j')
 await p.keyboard.press('f');await p.keyboard.press('o')
 assert.deepEqual(await p.evaluate(()=>{tick(1/120);return players.map(p=>p.act?.move)}),['jab','knee'])
 await p.keyboard.up('ArrowRight');await p.keyboard.up('j')
 assert.deepEqual(await p.evaluate(()=>{
  initialize();show('fight');players[1].x=700
  press('punch',0);press('punch',1)
  for(let n=0;n<20;n++)tick(1/120)
  return players.map(p=>p.hp)
 }),[94,94])
 const results=await p.evaluate(()=>{
  let results=[]
  for(let id=4;id<10;id++){
   choice=id;rival=0;initialize();show('fight');press('super')
   for(let j=0;j<250;j++){tick(1/120);if(j%35===0)render()}
   results.push(players[1].hp)
  }
  return results
 })
 assert.deepEqual(results,[84,82,85,76,80,78])
 const pads=await p.evaluate(()=>{
  initialize();show('fight')
  const pad=(index,...keys)=>({index,mapping:'standard',axes:[0,0],buttons:Array.from({length:16},(_,i)=>({pressed:keys.includes(i)}))})
  let list=[pad(0,2)]
  Object.defineProperty(navigator,'getGamepads',{value:()=>list})
  readPads();tick(1/120)
  const one=players.map(p=>p.act?.move)
  list=[pad(0),pad(1)];readPads()
  initialize();show('fight')
  list=[pad(0,3),pad(1,12,0)];readPads();tick(1/120)
  const two=players.map(p=>p.act?.move)
  list.pop();readPads()
  const disconnected=scene
  local=false;initialize();show('fight');list=[pad(0,2)];readPads();tick(1/120)
  return [one,two,disconnected,players[0].act?.move]
 })
 assert.deepEqual(pads,[[undefined,'jab'],['power','airKick'],'pause','jab'])
 assert.deepEqual(errors,[])
 console.log('10 temas, especiales, teclado local, mando único, dos mandos y desconexión OK')
 }finally{await b.close()}
})()
