const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  const p=await b.newPage({viewport:{width:1152,height:720}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('https://game.test/',route=>route.fulfill({contentType:'text/html',body:fs.readFileSync(process.argv[2]||'index.html')}))
  await p.goto('https://game.test/')
  await p.waitForSelector('#start:enabled')
  await p.evaluate(()=>{window.requestAnimationFrame=()=>0;enabled=false})
  await p.waitForTimeout(200)
  await p.evaluate(()=>{
   $('mode').lastElementChild.click()
   choice=8;rival=9;initialize();show('fight')
   players[0].mana=100;players[0].x=545
   press('super');press('skill')
   for(let n=0;n<34;n++)tick(1/120)
   render()
  })
  await p.screenshot({path:'test-results/v8-ultimate.jpg'})
  const result=await p.evaluate(()=>{
   $('menu').click();$('mode').children[1].click()
   const oldKey=seasonKey()
   settings.slot=2;syncRival()
   const slotKey=seasonKey()
   for(let n=0;n<9;n++){
    start();show('fight');players[1].hp=0;combat(1/120)
    tick(.95);render();tick(1.1);render()
   }
   const rows=readData('history',[])[0].rows
   return [oldKey!==slotKey,rows.length,rows[0].w,rows[0].best,localStorage.getItem(slotKey),scene]
  })
  assert.deepEqual(result,[true,10,9,9,null,'result'])
  assert.deepEqual(errors,[])
  console.log('Definitivo, celebración, historial, racha y ranura de liga OK')
 }finally{await b.close()}
})()
