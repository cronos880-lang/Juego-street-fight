const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
 const p=await b.newPage({viewport:{width:1200,height:735}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 await p.setContent(fs.readFileSync(process.argv[2]||'index.html','utf8'))
 await p.waitForSelector('#start:enabled')
 await p.evaluate(()=>window.requestAnimationFrame=()=>0)
 await p.waitForTimeout(140)
 for(let id of [8,9]){
  await p.evaluate(id=>{
   $('mode').lastElementChild.click();$('choose').querySelectorAll('button')[id].click();choice=id;rival=17-id;initialize();show('menu');render()
  },id)
  await p.screenshot({path:'test-results/menu'+id+'.jpg',quality:94})
  for(const mode of ['hit','block','evade']){
   const hp=await p.evaluate(([id,mode])=>{
    initialize();show('fight')
    press('super')
    for(let n=0;n<230;n++){
     if(mode==='block')inputs[1].held.add('guard')
     if(mode==='evade'&&n===(id===8?72:55))press(id===8?'up':'right',1)
     tick(1/120)
     if(n===(id===8?103:109))render()
    }
    return players[1].hp
   },[id,mode])
   assert.equal(hp,mode==='hit'?(id===8?80:78):mode==='block'?97:100)
   if(mode==='hit')await p.screenshot({path:'test-results/power-'+id+'.jpg',quality:94})
  }
 }
 assert.deepEqual(errors,[])
 console.log('Zahra y Mako · impactos, guardia y esquiva OK')
 }finally{await b.close()}
})()
