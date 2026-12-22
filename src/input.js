const inputs=[keys,new Set()].map(held=>({held,pad:new Set(),queued:'',timer:0,jump:false}))
const maps=[
 {ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'guard',KeyS:'guard',KeyF:'punch',KeyD:'kick',KeyA:'super',Space:'guard'},
 {KeyJ:'left',KeyL:'right',KeyI:'up',KeyK:'guard',KeyU:'punch',KeyO:'kick',KeyH:'super'}
]
function release(){
 for(const state of inputs){
  state.held.clear();state.queued='';state.jump=false;state.pad.clear()
 }
 pointers.clear()
 document.querySelectorAll('.down').forEach(e=>e.classList.remove('down'))
}
function press(k,i=0,pad=false){
 if(scene!=='fight'&&scene!=='intro')return
 const state=inputs[i]
 if(k==='up')state.jump=true
 else if(['punch','kick','super'].includes(k)){state.queued=k;state.timer=.22}
 else if(!pad)state.held.add(k)
}
function human(i,dt){
 const state=inputs[i],down=k=>state.held.has(k)||state.pad.has(k)
 state.timer-=dt
 if(state.timer<0)state.queued=''
 const cmd={walk:+down('right')-down('left'),jump:state.jump,guard:down('guard'),attack:state.queued}
 state.jump=false
 return cmd
}
onkeydown=e=>{
 if($('controls').open)return
 const i=maps[1][e.code]?1:0,k=maps[i][e.code]
 if(k||['Enter','Escape','KeyP'].includes(e.code)){
  if(e.code==='Enter'&&document.activeElement?.tagName==='BUTTON'&&!$('panel').hidden&&document.activeElement!==$('start'))return
  e.preventDefault();if(e.repeat)return
  if(e.code==='Escape'||e.code==='KeyP')toggle()
  else if(e.code==='Enter'&&!$('panel').hidden&&!$('start').disabled)start()
  else if(k&&(!i||local))press(k,i)
 }
}
onkeyup=e=>maps.forEach((map,i)=>inputs[i].held.delete(map[e.code]))
$('help').onclick=()=>{
 if(['intro','fight'].includes(scene))toggle()
 $('controls').showModal()
}
const padLabels={left:'←',right:'→',up:'Salto',guard:'Guardia',punch:'Puño',kick:'Patada',super:'Poder',pause:'Options',mode:'L1',rival:'R1'}
let lastPads=new Map()
function readPads(){
 let pads=[]
 try{pads=Array.from(navigator.getGamepads()||[]).filter(p=>p&&p.connected!==false).slice(0,local?2:1)}catch{}
 const current=new Map(),status=[]
 inputs.forEach(state=>state.pad=new Set())
 if([...lastPads.keys()].some(id=>!pads.some(p=>p.index===id))&&['intro','fight'].includes(scene))toggle()
 let changed=false
 pads.forEach((p,n)=>{
  const i=local&&pads.length===1?1:n,b=k=>p.buttons[k]?.pressed
  const down={left:b(14)||p.axes[0]<-.45,right:b(15)||p.axes[0]>.45,up:b(12)||p.axes[1]<-.55,
   guard:b(13)||b(1)||p.axes[1]>.55,punch:b(2),kick:b(0),super:b(3),pause:b(9),mode:b(4),rival:b(5)}
  const held=new Set(Object.keys(down).filter(k=>down[k]))
  current.set(p.index,held)
  inputs[i].pad=held
  status.push('J'+(i+1)+' · '+(p.mapping==='standard'?'Conectado':'Mapa no estándar')+'   '+[...held].map(k=>padLabels[k]).join(' + '))
  const fresh=k=>held.has(k)&&!lastPads.get(p.index)?.has(k)
  if($('controls').open||changed)return
  if(fresh('pause')){
   if(['menu','result'].includes(scene))start()
   else toggle()
   changed=true
  }else if(scene==='menu'){
   if(fresh('mode')){$('mode').children[+!local].click();changed=true}
   else if(fresh('rival'))$('rival').click()
   else if(fresh('left')||fresh('right')){
    const delta=fresh('left')?-1:1
    if(i&&pads.length===2)cycleRival(delta)
    else $('choose').querySelectorAll('button')[(choice+delta+names.length)%names.length].click()
   }else if(fresh('up')&&!local)$('level').querySelectorAll('button')[(level+1)%3].click()
  }else if(['pause','result'].includes(scene)&&fresh('guard'))$('menu').click()
  else for(const k of ['up','punch','kick','super'])if(fresh(k))press(k,i,true)
 })
 lastPads=current
 if($('controls').open)$('padStatus').textContent=status.join('\n')||'Pulsa un botón del mando para detectarlo.'
}
