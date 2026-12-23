const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
 const p=await b.newPage({viewport:{width:1152,height:720}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 await p.setContent(fs.readFileSync('index.html','utf8'))
 await p.waitForSelector('#start:enabled')
 await p.evaluate(()=>{window.requestAnimationFrame=()=>0;enabled=false})
 await p.waitForTimeout(300)
 await p.screenshot({path:'test-results/v8-menu.jpg'})
 await p.click('#more')
 await p.screenshot({path:'test-results/v8-modes.jpg'})
 await p.click('#cards button:last-child')
 const results=await p.evaluate(()=>{
  const ok=(condition,label)=>{if(!condition)throw Error(label)}
  const steps=n=>{while(n-->0)tick(1/120)}
  start();show('fight');steps(360);ok(clock===60&&players[0].mana===100,'practice')
  $('menu').click();$('mode').lastElementChild.click()
  function setup(){initialize();show('fight');players[1].x=666;players[0].mana=100}
  setup();press('punch');steps(3);press('kick');steps(21)
  ok(players[1].hp===83&&players[1].vy>0,'throw')
  setup();press('super');steps(4);press('skill');steps(65)
  ok(players[1].hp===62,'ultimate '+players[1].hp)
  setup();press('left');press('left');steps(3);ok(players[0].evade>time,'evade')
  setup();players[1].x=1100;press('right');press('right');steps(14);ok(players[0].x>530,'run')
  setup();press('punch');steps(8);press('guard',1);steps(9)
  ok(players[1].hp===100&&players[0].stun>0,'parry')
  for(const key of ['punch','kick']){
   setup();keys.add(key);press(key);steps(50)
   ok(players[0].act?.move===(key==='kick'?'axe':'heavy'),'heavy '+key)
  }
  setup();press('punch');steps(47);press('punch');steps(63);press('kick');steps(35)
  ok(players[1].hp===64,'triple '+players[1].hp)
  const out=[]
  for(const button of $('cards').children){
   $('menu').click();button.click()
   if(modePlus==='Práctica')continue
   let count=0
   do{
    start();show('fight');render()
    players[modePlus==='Supervivencia'&&count===3?0:1].hp=0
    combat(1/120);tick(2);count++
   }while(!run.done&&count<12)
   out.push([modePlus,count])
  }
  $('menu').click();$('mode').firstElementChild.click();settings.best=3
  for(let n=0;n<2;n++){start();show('fight');players[1].hp=0;combat(1/120);tick(2);ok(run.done===(n===1),'best of 3')}
  for(let n=3;n<=4;n++){level=n;initialize();show('fight');steps(650);ok(Number.isFinite(players[1].x),'ai')}
  return out
 })
 assert.deepEqual(results.map(r=>r[1]),[9,9,4,3,3])
 assert.deepEqual(errors,[])
 console.log('Técnicas, práctica, modos y dificultades OK',results)
 }finally{await b.close()}
})()
