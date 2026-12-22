const fs=require('fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
fs.mkdirSync('test-results',{recursive:true})
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
 const p=await b.newPage({viewport:{width:1366,height:768}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.setContent(fs.readFileSync('index.html','utf8'))
 await p.waitForSelector('#start:enabled',{timeout:5000})
 await p.click('#choose button:nth-of-type(4)')
 await p.waitForTimeout(140);await p.screenshot({path:'test-results/rin-menu.png'})
 assert.equal(await p.evaluate(()=>choice),3)
 await p.evaluate(()=>{window.requestAnimationFrame=()=>0});await p.waitForTimeout(150)
 for(let id=0;id<4;id++){
  for(let mode of ['hit','block','dodge']){
   const result=await p.evaluate(([id,mode])=>{
    choice=id;rival=(choice+1)%4;initialize();show('fight');think=20
    players[0].x=490;players[1].x=1110
    press('super')
    for(let n=0;n<200;n++){
     if(mode==='block')decision.guard=true
     if(mode==='dodge'){
      if(n===[30,9,54][id])decision.jump=true
      if(n===38&&id===3)decision.walk=-1
     }
     tick(1/120)
     if(n===[55,53,71,109][id])render()
    }
    return [players[1].hp,players[0].mana]
   },[id,mode])
   if(mode==='hit')await p.screenshot({path:'test-results/power-'+id+'.png'})
   console.log(id,mode,result)
   assert(result[1]<25)
   assert.equal(result[0],mode==='hit'?100-[19,21,17,23][id]:mode==='block'?(id===2?83:97):100)
  }
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
