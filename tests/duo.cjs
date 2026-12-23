const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
 const p=await b.newPage({viewport:{width:1152,height:720}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 await p.route('https://game.test/',route=>route.fulfill({contentType:'text/html',body:fs.readFileSync(process.argv[2]||'index.html')}))
 async function open(){
  await p.goto('https://game.test/')
  await p.waitForSelector('#start:enabled')
  await p.click('#mode button:nth-child(3)')
  await p.click('#rival')
  await p.evaluate(()=>window.requestAnimationFrame=()=>0)
  await p.waitForTimeout(140)
 }
 await open()
 await p.screenshot({path:'test-results/duo-menu.jpg'})
 const games=[]
 for(let n=0;n<17;n++){
  const pair=await p.evaluate(()=>{start();show('fight');return [who(0),who(1)]})
  games.push(pair)
  assert(pair[0]===0||pair[1]===4)
  await p.keyboard.press('f');await p.keyboard.press('u')
  const punches=await p.evaluate(()=>{tick(1/120);render();return players.map(p=>p.act?.move==='jab')})
  assert.deepEqual(punches,[pair[0]===0,pair[1]===4])
  if(n===1||pair[0]===0&&pair[1]===4)await p.screenshot({path:'test-results/duo-fight'+n+'.jpg'})
  await p.evaluate(()=>{
   for(let j=0;j<90;j++)tick(1/120)
   players[who(1)===4?0:1].hp=0
   combat(1/120);tick(2);render()
  })
  if(n===0){
   await p.screenshot({path:'test-results/duo-turn.jpg'})
   await open()
   assert(await p.evaluate(()=>pending!==null&&league.length===0))
  }
 }
 assert.equal(games.filter(([a,b])=>a===0&&b===4).length,1)
 assert.equal(new Set(games.flatMap(([a,b])=>a===0?[b]:[])).size,9)
 assert.equal(new Set(games.flatMap(([a,b])=>b===4?[a]:[])).size,9)
 assert.deepEqual(await p.evaluate(()=>[league.length,standings()[0].id,standings()[0].w,standings().every(r=>r.w+r.d+r.l===9),localStorage.getItem(seasonKey())]),[9,4,9,true,null])
 await p.screenshot({path:'test-results/duo-final.jpg'})
 assert.deepEqual(errors,[])
 console.log('Liga 2J completa',games)
 }finally{await b.close()}
})()
