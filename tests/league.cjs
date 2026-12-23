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
 await p.click('#mode button:nth-child(2)')
 await p.click('#choose button:nth-of-type(4)')
 await p.screenshot({path:'test-results/league-menu.jpg'})
 await p.evaluate(()=>window.requestAnimationFrame=()=>0)
 await p.waitForTimeout(140)
 for(const guard of [true,false]){
  const state=await p.evaluate(guard=>{
   initialize();show('fight')
   players[0].x=632;players[1].x=909
   players[1].guard=guard
   begin(players[0],'cross');players[0].act.t=.17
   strike(players[0],players[1],'cross',844,F-304)
   fx[0].age=.045;render()
   return [players[1].hp,shake,flash]
  },guard)
  assert.deepEqual(state,guard?[100,0,0]:[90,7,0])
  await p.screenshot({path:'test-results/'+(guard?'guard':'impact')+'.jpg'})
 }
 await p.evaluate(()=>{initialize();show('menu')})
 const rivals=new Set(),backgrounds=new Set()
 for(let day=0;day<9;day++){
  const result=await p.evaluate(day=>{
   start();show('fight')
   players[1].hp=0;combat(1/120);tick(2);render()
   return [league.length,scene,rival,standings().map(r=>r.w+r.d+r.l),league[day]]
  },day)
  console.log(result)
  assert.equal(result[0],day+1);assert.equal(result[1],'result')
  rivals.add(result[2]);backgrounds.add(await p.evaluate(()=>stageId()))
  assert(result[3].every(n=>n===day+1))
  assert(result[4].every(pair=>pair.some(h=>h<100)))
  if(day===0){
   await p.evaluate(()=>$('menu').click())
   assert.equal(await p.evaluate(()=>league.length),1)
  }
  if(day===3||day===8)await p.screenshot({path:'test-results/day'+day+'.jpg'})
 }
 assert.equal(rivals.size,9);assert.equal(backgrounds.size,9)
 assert.deepEqual(await p.evaluate(()=>[standings()[0].id,standings()[0].w,resumeLeague().length,new Set(names.slice(1).flatMap((_,i)=>fixtures(i).map(pair=>pair.sort().join('-')))).size]),[3,9,0,45])
 await p.setViewportSize({width:390,height:844})
 await p.screenshot({path:'test-results/day-mobile.jpg'})
 await p.evaluate(()=>{start();show('fight');players[0].hp=0;combat(1/120);tick(2)})
 assert(await p.evaluate(()=>standings().find(r=>r.id===choice).l===1&&league.length===1))
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
