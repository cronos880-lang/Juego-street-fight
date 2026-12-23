const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
 const p=await b.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.setContent(fs.readFileSync(process.argv[2]||'index.html','utf8'))
 await p.waitForSelector('#start:enabled')
 await p.evaluate(()=>{
  window.requestAnimationFrame=()=>0
  $('mode').children[2].click()
  start();show('fight');players[1].hp=0;combat(1/120);tick(2);render()
 })
 for(const [width,height] of [[1280,720],[390,844],[844,390],[320,568]]){
  await p.setViewportSize({width,height})
  await p.screenshot({path:'test-results/table'+width+'.jpg',quality:90})
  const clipped=await p.evaluate(()=>{
   const box=$('arena').getBoundingClientRect()
   return [...document.querySelectorAll('#contenders article,#positions tr,#board table')].filter(el=>{
    const r=el.getBoundingClientRect()
    return r.left<box.left-1||r.right>box.right+1||r.top<box.top-1||r.bottom>box.bottom+1
   }).map(el=>el.innerText)
  })
  assert.deepEqual(clipped,[])
 }
 const count=await p.evaluate(()=>{
  let n=0
  for(choice=0;choice<10;choice++)for(rival=0;rival<10;rival++){
   if(choice===rival)continue
   league=[];pending=null
   for(let day=0;day<9;day++){
    const pairs=fixtures(day)
    for(const partial of pairs[0][1]===rival?[false]:[true,false]){
     pending=partial?[100,0]:null
     activePair=pairs[partial||pairs[0][1]===rival?0:1]
     if(!partial)league.push(pairs.map(([a,b])=>b===rival?[90,0]:[43,0]))
     board(true)
     for(const [j,id] of [choice,rival].entries()){
      const sel='[data-player="'+(j+1)+'"]'
      const card=document.querySelector('#contenders '+sel),row=document.querySelector('#positions '+sel)
      if(!card?.textContent.includes(names[id])||!row?.textContent.includes(names[id])||card.querySelector('strong').textContent!==row.cells[0].textContent)throw Error('Jugador incorrecto '+id)
     }
     n++
    }
   }
  }
  return n
 })
 assert.equal(count,1530)
 assert.deepEqual(errors,[])
 console.log('90 parejas, 1530 clasificaciones y cuatro tamaños de pantalla OK')
 }finally{await b.close()}
})()
