const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
 const p=await b.newPage({viewport:{width:1152,height:720}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 await p.route('https://game.test/',route=>route.fulfill({contentType:'text/html',body:fs.readFileSync(process.argv[2]||'index.html')}))
 await p.goto('https://game.test/')
 await p.waitForSelector('#start:enabled')
 await p.click('#mode button:last-child')
 await p.click('#help')
 await p.click('#bindings div:nth-child(7) button')
 await p.keyboard.press('y')
 assert.deepEqual(await p.evaluate(()=>loadConfig().key.map(row=>row[6])),['KeyY','KeyE'])
 await p.evaluate(()=>{
  window.pads=['PS3','PS4'].map((id,index)=>({id,index,axes:[0,0],buttons:Array.from({length:16},()=>({pressed:false})),mapping:index?'standard':''}))
  Object.defineProperty(navigator,'getGamepads',{value:()=>pads})
  readPads()
 })
 await p.click('#sources button:last-child')
 await p.selectOption('#device',{index:3})
 await p.click('#persons button:last-child')
 await p.selectOption('#device',{index:2})
 await p.click('#bindings div:nth-child(7) button')
 await p.evaluate(()=>{pads[0].buttons[8].pressed=true;readPads();pads[0].buttons[8].pressed=false;readPads()})
 assert.equal(await p.evaluate(()=>loadConfig().pad[1][6]),'B8')
 await p.screenshot({path:'test-results/settings.jpg'})
 await p.setViewportSize({width:390,height:844})
 await p.screenshot({path:'test-results/settings-small.jpg'})
 await p.setViewportSize({width:1152,height:720})
 await p.click('#done')
 await p.evaluate(()=>window.requestAnimationFrame=()=>0)
 await p.waitForTimeout(140)
 assert.deepEqual(await p.evaluate(()=>{
  initialize();show('fight')
  pads[0].buttons[8].pressed=true;pads[1].buttons[2].pressed=true;readPads();tick(1/120)
  return players.map(p=>p.act?.move)
 }),['jab','skill'])
 await p.evaluate(()=>{initialize();show('fight')})
 await p.keyboard.press('y');await p.keyboard.press('e')
 assert.deepEqual(await p.evaluate(()=>{tick(1/120);return players.map(p=>p.act?.move)}),['skill','skill'])
 for(let id=0;id<10;id++){
  const result=await p.evaluate(id=>{
   choice=id;rival=(id+1)%10
   const values=[]
   for(const i of [1,0]){
    choice=i?(id+1)%10:id;rival=i?id:(id+1)%10
    initialize();show('fight');players[0].x=660;players[1].x=935;press('skill',i)
    for(let n=0;n<190;n++){
     tick(1/120)
     if(n===Math.ceil(kicks[id].stats[0]*120)+5)render()
    }
    values.push([100-players[1-i].hp,kicks[id].stats[4],players[i].y,players[i].act])
   }
   return values
  },id)
  for(const [damage,target,y,act] of result)assert.deepEqual([damage,y,act],[target,0,null])
  await p.screenshot({path:'test-results/skill'+id+'.jpg'})
 }
 assert.deepEqual(errors,[])
 console.log('Configuración y 20 ataques exclusivos OK')
 }finally{await b.close()}
})()
