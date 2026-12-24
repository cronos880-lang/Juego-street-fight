const {chromium}=require('playwright'),assert=require('node:assert/strict')
const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const server=http.createServer((req,res)=>{
 const pathname=req.url.split('?')[0],f=pathname==='/'?'index.html':path.basename(pathname)
 if(!fs.existsSync('web/'+f)){res.writeHead(404);res.end();return}
 res.setHeader('content-type',({'js':'text/javascript','png':'image/png','html':'text/html','css':'text/css','webmanifest':'application/manifest+json'})[f.split('.').pop()]||'application/octet-stream')
 fs.createReadStream('web/'+f).pipe(res)
})
server.listen(0,'127.0.0.1',async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
 const errors=[]
 const url='http://127.0.0.1:'+server.address().port+'/'
 for(const [width,height,deviceScaleFactor] of [[1280,720,3],[393,852,2]]){
  const p=await b.newPage({viewport:{width,height},deviceScaleFactor,hasTouch:true})
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(url);await p.waitForFunction(()=>ready)
  await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
  await p.screenshot({path:'build/menu'+width+'.jpg',scale:'css',quality:92})
  await p.click('#hangar button:last-child')
  await p.keyboard.press('ArrowLeft')
  assert(await p.evaluate(()=>fighter===0&&document.activeElement===$('play')))
  await p.keyboard.press('Enter')
  assert(await p.evaluate(()=>{const ok=state==='play'&&fighter===0;home();return ok}))
  await p.keyboard.press('2');assert(await p.evaluate(()=>fighter===1))
  await p.keyboard.press('1');assert(await p.evaluate(()=>fighter===0))
  await p.tap('#hangar button:last-child')
  assert(await p.evaluate(()=>fighter===1&&$('launchLabel').textContent.includes('RAYO')))
  await p.screenshot({path:'build/rayo'+width+'.jpg',scale:'css',quality:92})
  await p.reload();await p.waitForFunction(()=>ready)
  assert(await p.evaluate(()=>fighter===1))
  await p.keyboard.press('ArrowLeft');assert(await p.evaluate(()=>fighter===0))
  await p.keyboard.press('ArrowLeft')
  await p.tap('#fireMode [data-fire=manual]')
  await p.tap('#fireMode [data-fire=manual]')
  assert(await p.evaluate(()=>manual&&read('manual',0)===1))
  await p.screenshot({path:'build/pick'+width+'.jpg',scale:'css',quality:94})
  await p.click('#fireMode [data-fire=auto]')
  await p.click('#mission')
  assert.equal(await p.locator('#grid button').count(),14)
  assert(await p.evaluate(()=>$('grid').lastChild.getBoundingClientRect().bottom<=$('sorties').getBoundingClientRect().bottom))
  await p.keyboard.press('ArrowDown');assert(await p.evaluate(()=>cursor===missionColumns()))
  assert.equal(await p.locator('#grid [aria-disabled=true]').count(),13)
  await p.screenshot({path:'build/grid'+width+'.jpg',scale:'css',quality:94})
  await p.keyboard.press('x')
  await p.click('#grid button:last-child')
  assert(await p.evaluate(()=>mode===1&&stage===13))
  await p.click('#play')
  assert(await p.evaluate(()=>{finish(false);home();return openStage===0&&read('stage',0)===0}))
  await p.click('#mission')
  await p.click('#modes button:last-child')
  await p.click('#grid button:first-child')
  await p.click('#play')
  assert(await p.evaluate(()=>{const ok=mode===2&&boss.model.type==='sea'&&!events.length&&!deck;finish(false);home();return ok&&!openStage}))
  await p.click('#mission')
  await p.click('#modes button:first-child')
  await p.click('#grid button:first-child')
  await p.click('#levels button:last-child')
  assert.equal(await p.evaluate(()=>level),3)
  await p.keyboard.press('ArrowUp')
  assert.equal(await p.evaluate(()=>level),0)
  await p.click('#levels button:nth-child(2)')
  await p.click('#play')
  assert(await p.evaluate(()=>reports.length===3&&reports.every(sample=>sample.duration>=.169)))
  await p.evaluate(()=>{window.requestAnimationFrame=()=>{};muted=true;window.step=n=>{while(n-->0&&state==='play')update(1/120)}})
  await p.waitForTimeout(140)
  assert.equal(await p.evaluate(()=>sky.width),width*deviceScaleFactor)
  await p.evaluate(()=>{step(82);render()})
  await p.screenshot({path:'build/takeoff'+width+'.jpg',scale:'css',quality:92})
  await p.keyboard.press('Enter')
  assert(await p.evaluate(()=>deck===0))
  await p.evaluate(async()=>{
   muted=false
   stopTrack()
   for(stage=0;stage<14;stage++){
    await music()
    if(!trackNode||trackId!==stage||trackNode.buffer.duration<29||!trackNode.loop)throw Error('Music '+[stage,trackNode?.buffer.duration,trackId])
   }
   if(Object.keys(effectBank).length!==4)throw Error('Missing samples')
   stopTrack();stage=0;muted=true
  })
  await p.keyboard.down('ArrowLeft');assert(await p.evaluate(()=>{step(27);return plane.x<250}));await p.keyboard.up('ArrowLeft')
  await p.evaluate(()=>step(90))
  await p.keyboard.press('Space');await p.keyboard.press('x')
  assert(await p.evaluate(()=>bombs===2&&plane.wait>0))
  await p.keyboard.press('p');assert(await p.evaluate(()=>state==='pause'))
  await p.keyboard.press('p')
  const touch=await p.context().newCDPSession(p)
  for(const [type,points] of [['touchStart',[{x:width/2,y:520}]],['touchMove',[{x:width/2+68,y:490}]],['touchEnd',[]]]){
   await touch.send('Input.dispatchTouchEvent',{type,touchPoints:points})
   await p.evaluate(()=>step(18))
  }
  assert(await p.evaluate(()=>plane.x>255))
  assert(await p.evaluate(()=>destroyed===1&&surface.some(u=>u.dead)))
  await p.keyboard.press('p')
  await p.click('#pauseFire [data-fire=manual]')
  await p.keyboard.press('p')
  assert(await p.evaluate(()=>{deploy();step(110);render();return manual&&!shots.length&&!$('trigger').hidden}))
  await p.keyboard.press('c')
  assert(await p.evaluate(()=>{step(3);return !manual&&shots.length>0}))
  await p.tap('#liveMode')
  assert(await p.evaluate(()=>{shots=[];step(35);return manual&&!shots.length}))
  await p.keyboard.down('z')
  assert(await p.evaluate(()=>{step(20);return shots.some(s=>s.mark)&&shots.some(s=>!s.mark)}))
  await p.keyboard.up('z')
  assert(await p.evaluate(()=>{shots=[];step(35);return !shots.length}))
  const rect=await p.locator('#trigger').boundingBox()
  await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:rect.x+rect.width/2,y:rect.y+rect.height/2}]})
  assert(await p.evaluate(()=>{step(30);render();return shots.length>3}))
  await p.screenshot({path:'build/manual'+width+'.jpg',scale:'css',quality:92})
  await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  assert(await p.evaluate(()=>{shots=[];step(35);return !shots.length}))
  await p.evaluate(()=>home())
  await p.click('#fireMode [data-fire=auto]')
  assert(await p.evaluate(()=>!manual&&read('manual',1)===0))
  for(let j=0;j<14;j++){
   await p.evaluate(j=>{
    stage=j;deploy();step(300);render()
    const visible=enemies.filter(e=>e.hp>0&&e.y>140&&e.y<800&&e.x>e.width/2&&e.x<W-e.width/2)
    if(j>=10&&![6,7].every(id=>visible.some(e=>e.model===id)))throw Error("Missing reinforcement")
    if(new Set(visible.map(e=>e.model)).size!==6)throw Error('Formation '+j+' '+visible.map(e=>e.model))
   },j)
   if(!j)await p.screenshot({path:'build/formation'+width+'.jpg',scale:'css',quality:94})
  }
  const balance=await p.evaluate(()=>{
   const rows=[]
   for(let l=0;l<4;l++){
    difficulty(l)
    const counts=[],hp={}
    let land=0,ships=0,heavy=0
    for(stage=0;stage<14;stage++){
     deploy()
     fortress()
     const oldHP=Math.round((230+rank()*67)*rules().armor)
     const full=Math.ceil(Math.ceil(oldHP*11/10)*1.25)
     if(boss.max!==(l>=2?Math.ceil(full*(.95-Math.min(stage,11)*.009)):full)||boss.hp!==boss.max)throw Error('Boss HP '+[l,stage])
     if(boss.bombDamage!==Math.ceil(oldHP*.13))throw Error('Bomb damage '+[l,stage])
     counts.push(events.length)
     heavy+=events.filter(e=>e.heavy).length
     for(const u of surface){
      if(u.ship)ships++;else land++
      hp[u.kind]=u.max
     }
    }
    rows.push({counts,hp,land,ships,heavy})
   }
   difficulty(1)
   return rows
  })
  for(const [l,row] of balance.entries()){
   assert(row.counts.slice(10).every(count=>count>110))
   assert.deepEqual(row.counts.slice(0,10),[58,69,77,103,116,99,103,124,116,117])
   assert.equal(row.land,79)
   assert.equal(row.ships,27)
   assert.deepEqual(row.hp,{battery:[10,12,12,14][l],ship:[22,28,32,35][l],depot:[11,13,13,15][l],convoy:[6,7,7,8][l]})
  }
  assert(balance[2].heavy<balance[1].heavy)
  await p.evaluate(()=>{
   stage=4;deploy();events=[];surface=[]
   plane.x=422
   if(!roofs.length)throw Error('Missing city block')
   manual=true;step(35)
   if(roofs.some(b=>b.hits))throw Error('Unprompted damage')
   manual=false;step(180);render()
   if(!roofs.some(b=>b.hits===4)||score||destroyed)throw Error('Scenery damage')
  })
  await p.screenshot({path:'build/ruins'+width+'.jpg',scale:'css',quality:94})
  await p.evaluate(()=>{
   const damaged=roofs.find(b=>b.hits===4)
   const start=damaged.base+mapY
   step(90)
   if(damaged.hits!==4||damaged.base+mapY<=start)throw Error('Map anchoring')
   deploy()
   if(roofs.some(b=>b.hits))throw Error('Scenery reset')
   const roof=roofs[0]
   damageRoofs(roof.x,roof.base+mapY,105)
   if(roof.hits)throw Error('Hidden blast')
   events=[];manual=true;roof.base=310;step(120)
   damageRoofs(roof.x+60,roof.base+mapY,105)
   if(roof.hits!==4)throw Error('Blast damage')
   deploy();events=[];plane.power=4;plane.wing=2;manual=false
   const hangar=surface[0];surface=[hangar];hangar.start=groundEdge+32
   plane.x=hangar.x;plane.y=340;const house=roofs[0];house.x=plane.x;house.base=hangar.start
   step(140)
   if(hangar.hp!==hangar.max||house.hits||groundLock()||target())throw Error('Early ground damage')
   step(260)
   if(!hangar.dead||!house.hits)throw Error('Visible ground target')
   for(const tier of [2,3])for(stage=0;stage<14;stage++){
    difficulty(tier)
    deploy();events=[];surface=[];fortress()
    plane.power=2;plane.inv=0;hurt()
    if(plane.power<2||plane.inv!==2.45)throw Error('Hard boss recovery')
    plane.inv=90;step(390);render()
    if(!boss.phase)throw Error('Missing attack')
    boss.hp=boss.max;plane.power=3;bombs=0
    for(let i=0;i<7200&&!winTimer;i++){plane.x=boss.x+boss.model.spots[0];step(1)}
    if(!winTimer)throw Error('Hard boss '+stage)
   }
   difficulty(1)
  })
  const combat=await p.evaluate(()=>{
   stage=0;deploy()
   const stockStart=bombs
   step(730)
   if(surface[0].max!==12||surface[1].max!==28)throw Error('Armour')
   if(!surface[0].dead||!surface[1].dead||bombs<stockStart)throw Error('Opening salvo '+[surface[0].hp,surface[1].hp,bombs,stockStart,t,state])
   deploy()
   events.forEach(spawn)
   if(new Set(enemies.map(e=>e.model)).size!==8)throw Error('Missing aircraft')
   if(enemies.some(e=>!Number.isFinite(e.width+e.hp+e.speed)))throw Error('Invalid aircraft')
   const variants=[]
   for(let i=0;i<4;i++){
    difficulty(i);deploy();bullet(0,0,0,200);fortress()
    variants.push([lives,rules().rate,hazards[0].vy,boss.hp])
   }
   difficulty(1);deploy()
   const targets=surface.slice(0,2)
   plane.inv=50;plane.groundCD=10;plane.cd=10;step(326)
   if(!hazards.length||targets.some(u=>u.dead))throw Error('Surface guns')
   for(const u of targets){
    plane.x=u.x
    if(target()!==u)throw Error('Lock')
    bomb();step(48)
    if(!u.dead)throw Error('Strike')
   }
   const before=bombs
   bomb()
   if(bombs!==before||destroyed!==2)throw Error('Empty target')
   for(const kind of ['battery','ship','convoy','depot']){
    stage=kind==='convoy'?2:0;deploy();events=[];plane.inv=55
    const u=surface.find(x=>x.kind===kind);surface=[u]
    u.start=350;u.fraction=.48
    const stock=bombs
    for(let i=0;i<600&&!u.dead;i++){plane.x=u.x;step(1)}
    if(!u.dead||destroyed!==1||bombs!==stock)throw Error('Strafe '+kind)
   }
   stage=0;deploy();events=[];plane.x=surface[0].x;surface[0].hp=1
   manual=true;step(110);bomb();step(90);manual=false
   if(destroyed!==1||!surface[0].dead||score!==650)throw Error('Duplicate score')
   return variants
  })
  for(let n=1;n<4;n++)assert(combat[n][0]<=combat[n-1][0]&&combat[n].slice(1).every((v,i)=>v>combat[n-1][i+1]))
  for(let j=0;j<14;j++){
   await p.evaluate(j=>{
    stage=j;deploy();events=[];surface=[];mapY=mapHeight-H-140;plane.inv=90;plane.cd=60
    fortress();step(390);render()
    if(!boss.volley||!boss.volley.length)throw Error('Missing warning '+j)
    for(const x of boss.model.spots){
     if(bossContact(boss,boss.x+x,boss.y+boss.model.sight)!==2)throw Error('Weak point '+j)
    }
   },j)
   if(width===393)await p.screenshot({path:'build/boss-'+j+'.jpg',scale:'css',quality:90})
   await p.evaluate(()=>{
    const before=bombs
    bomb();step(55)
    if(boss.model.type==='air'?bombs!==before:bombs!==before-1||boss.hp!==boss.max-boss.bombDamage)throw Error('Bomb '+stage)
    step(840)
    if(boss.phase<6||!hazards.length||hazards.some(b=>!Number.isFinite(b.x+b.y)))throw Error('Volley '+stage)
    boss.hp=boss.max;bombs=0;plane.cd=0;plane.power=4
    for(let i=0;i<3600&&!winTimer;i++){plane.x=boss.x+boss.model.spots[0];step(1)}
    if(!winTimer)throw Error('Cannon '+stage)
   })
  }
  const checks=await p.evaluate(()=>{
   const results=[]
   for(let j=0;j<14;j++){
    stage=j;deploy()
    plane.inv=300;step(215);render()
    step(120*waveEnd())
    if(!boss)throw Error('Missing boss')
    step(150);render()
    damage(boss,10000);step(330);render()
    if(!returning)throw Error('Missing landing '+[j,state,boss.hp,winTimer,deck,t])
    step(400)
    results.push([state,openStage]);if(j===4){accept();if(stage!==5||state!=='play')throw Error('transition')}
   }
   deploy();lives=1;plane.inv=0;hurt();results.push(state)
   home();deploy()
   const pad={index:0,connected:true,axes:[.75,0],buttons:Array.from({length:16},(_,i)=>({pressed:i===0}))}
   Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]})
   gamepad();step(15);results.push(plane.x>300&&plane.roll>0)
   return results
  })
  assert.deepEqual(checks,[...Array.from({length:13},(_,i)=>['clear',i+1]),['won',13],'lost',true])
  assert(await p.evaluate(()=>{
   home()
   const pad={index:1,id:'DualShock 3',connected:true,axes:[0,0],buttons:Array.from({length:18},()=>({pressed:false}))}
   let connected=[pad]
   Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>connected})
   gamepad()
   const first=fighter
   pad.buttons[14].pressed=true;gamepad();gamepad()
   if(first===fighter)return false
   pad.buttons[14].pressed=false;gamepad();chooseFighter(first)
   openPads();$('binds').children[4].click()
   pad.buttons[8].pressed=true;gamepad()
   if(buttonsMap[4]!=='B8')return false
   pad.buttons[8].pressed=false;gamepad();settings.close();deploy()
   pad.buttons[8].pressed=true;gamepad()
   if(plane.wait===0)return false
   toggleFireMode();pad.buttons[7].pressed=true;gamepad();step(5)
   if(!shots.length)return false
   pad.buttons[7].pressed=false;gamepad();shots=[];step(25)
   if(shots.length)return false
   connected=[];gamepad()
   return state==='pause'
  }))
  await p.context().setOffline(true);await p.reload();await p.waitForFunction(()=>ready)
  assert(await p.evaluate(()=>manual&&openStage===13))
  await p.click('#fireMode [data-fire=auto]')
  await p.evaluate(()=>{window.requestAnimationFrame=()=>{};muted=true;deploy();plane.inv=40;for(let i=0;i<275;i++)update(1/120);render()})
  await p.screenshot({path:'build/mission'+width+'.jpg',scale:'css',quality:94})
  if(width===393)for(let j=0;j<14;j++){
   await p.evaluate(j=>{stage=j;deploy();plane.inv=200;for(let i=0;i<Math.floor(120*waveEnd()*.44);i++)update(1/120);render()},j)
   await p.screenshot({path:'build/mission-'+j+'.jpg',scale:'css',quality:85})
  }
  console.log(width,height,'OK',checks)
  await p.goto(url+'#manual')
  await p.waitForFunction(()=>manual&&!location.hash)
  await p.reload();await p.waitForFunction(()=>ready)
  assert(await p.evaluate(()=>manual&&$('fireMode').querySelector('[data-fire=manual]').getAttribute('aria-pressed')==='true'))
  await p.evaluate(()=>{save('stage',9);save('victory',1)})
  await p.reload();await p.waitForFunction(()=>ready)
  assert(await p.evaluate(()=>openStage===10&&stage===10&&!finished))
  await p.evaluate(()=>{save('stage',11);save('victory',12);difficulty(3)})
  await p.reload();await p.waitForFunction(()=>ready)
  assert(await p.evaluate(()=>openStage===12&&stage===12&&!finished&&level===3))
  await p.goto(url+'?avion=halcon');await p.waitForFunction(()=>ready)
  assert(await p.evaluate(()=>fighter===0))
  await p.goto(url+'?avion=rayo');await p.waitForFunction(()=>ready)
  assert(await p.evaluate(()=>fighter===1&&!location.search))
  await p.close()
 }
 assert.deepEqual(errors,[])
 }finally{server.close();await b.close()}
})
