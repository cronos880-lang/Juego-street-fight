const {chromium}=require('playwright'),assert=require('node:assert/strict')
const server=require('node:child_process').spawn(process.execPath,['scripts/rooms.cjs'],{env:{...process.env,PORT:'0',HOST:'127.0.0.1'}})
;(async()=>{
 const port=(await require('node:events').once(server.stdout,'data'))[0].toString().trim().split(' ').pop()
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  const errors=[]
  const a=await b.newPage(),c=await b.newPage()
  for(const p of [a,c]){
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
   await p.goto('http://127.0.0.1:'+port+'/')
   await p.waitForSelector('#start:enabled')
   await p.click('#more')
  }
  await a.click('#hostRoom')
  await a.waitForFunction(()=>$('roomStatus').textContent.includes('Código'))
  const code=await a.evaluate(()=>$('roomStatus').textContent.slice(-10))
  await c.fill('#roomCode',code)
  await c.click('#joinRoom')
  await c.waitForFunction(()=>scene==='fight'&&role==='invitado')
  await a.evaluate(()=>players[1].x=666)
  await c.keyboard.press('f')
  await c.waitForFunction(()=>players[0].hp===94)
  assert.equal(await a.evaluate(()=>players[0].hp),94)
  await a.evaluate(()=>players[0].hp=0)
  await c.waitForFunction(()=>scene==='result'&&win===1&&!role)
  assert.deepEqual(errors,[])
  console.log('Sala privada · golpe de J2 y victoria sincronizados')
 }finally{await b.close()}
})().finally(()=>server.kill())
