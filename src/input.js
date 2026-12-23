const inputs=[keys,new Set()].map(held=>({held,pad:new Set(),queued:'',timer:0,jump:false}))
function release(){
 for(const state of inputs){
  state.tap=null;state.dash=0;state.held.clear();state.queued='';state.jump=false;state.pad.clear()
 }
 pointers.clear()
 document.querySelectorAll('.down').forEach(e=>e.classList.remove('down'))
}
function press(k,i=0,pad=false){
 if(scene!=='fight'&&scene!=='intro')return
 if(role==='invitado'&&i===0)netKeys.push(k)
 const state=inputs[i]
 if(!pad&&['left','right','guard'].includes(k))state.held.add(k)
 if(k==='left'||k==='right'){
  if(state.tap===k&&time-state.at<.255){state.dash=k==='left'?-1:1;state.tap=null}
  else {state.tap=k;state.at=time}
 }
 if(k==='up')state.jump=true
 else if(['punch','kick','skill','super'].includes(k)){const first=state.queued||players[i]?.act?.key
  const chord=(a,b)=>((first===a&&k===b)||(first===b&&k===a))&&time-state.pressed<.085
  state.queued=chord('punch','kick')?'throw':chord('super','skill')?'ultimate':k
  state.pressed=time;state.timer=.22}

}
function human(i,dt){
 const state=inputs[i],down=k=>role==='anfitrion'&&i===1?remoteHeld.has(k):state.held.has(k)||state.pad.has(k)
 state.timer-=dt
 if(state.timer<0)state.queued=''
 const cmd={dash:state.dash,punch:down('punch'),kick:down('kick'),walk:+down('right')-down('left'),jump:state.jump,holdingPower:down('super'),guard:down('guard'),attack:state.queued}
 state.dash=0;state.jump=false
 return cmd
}
const labels={left:'Izquierda',right:'Derecha',up:'Salto',guard:'Guardia',punch:'Puño',kick:'Patada',skill:'Única',super:'Poder',pause:'Pausa'}
const actions=Object.keys(labels)
const defaults=()=>({
 key:[['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyF','KeyD','KeyE','KeyA','KeyP'],
      ['KeyJ','KeyL','KeyI','KeyK','KeyU','KeyO','KeyY','KeyH','Backspace']],
 pad:[0,1].map(()=>['B14','B15','B12','B1','B2','B0','B7','B3','B9']),
 device:['','']
})
const prefKey='duelo.controls.v1'
function loadConfig(){
 try{
  const c=JSON.parse(localStorage.getItem(prefKey))
  if([0,1].every(i=>typeof c.device[i]==='string'&&['key','pad'].every(k=>actions.every((_,j)=>typeof c[k][i][j]==='string'))))return c
 }catch{}
 return defaults()
}
let config=loadConfig(),editor=0,source='key',waiting=-1,devices=[],lastPads=new Map(),raw=new Map()
const tested=new Set()
const keyName=v=>({ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',Space:'Espacio',Backspace:'⌫'}[v]||v.replace(/^(Key|Digit)/,''))
const psButtons=['✕','○','□','△','L1','R1','L2','R2','Share','Options','L3','R3','↑','↓','←','→']
function buttonName(v,device){
 if(v.startsWith('B'))return device?.pad.mapping==='standard'&&psButtons[+v.slice(1)]||'Botón '+v.slice(1)
 return 'Eje '+v.slice(1)
}
function hints(){
 const compact=i=>'J'+(i+1)+' · '+config.key[i].slice(0,8).map(keyName).join(' ')
 $('vshelp').textContent=compact(0)+'   /   '+compact(1)
 $('second').replaceChildren(compact(0),document.createElement('br'),compact(1))
 $('keyhelp').replaceChildren(...[0,1,2,3,4,5,6,7].map(j=>{
  const span=document.createElement('span'),kbd=document.createElement('kbd')
  kbd.textContent=keyName(config.key[0][j]);span.append(kbd,j<2?'':' '+labels[actions[j]])
  return span
 }))
 $('powerInfo').textContent=keyName(config.key[0][7])+' · '+powers[choice].name+'   /   '+keyName(config.key[0][6])+' · '+kicks[choice].name
}
function saveConfig(){
 try{localStorage.setItem(prefKey,JSON.stringify(config));$('saved').textContent='Guardado en este navegador'}
 catch{$('saved').textContent='Solo durante esta sesión'}
 hints();refresh()
}
function assign(value){
 const row=config[source][editor],old=row[waiting]
 for(const other of source==='pad'?[row]:config.key){
  const pos=other.indexOf(value)
  if(pos>=0)other[pos]=old
 }
 row[waiting]=value;waiting=-1;saveConfig()
}
function assigned(versus=local){
 const out=[null,null]
 const active=versus?[0,1]:[0]
 for(const i of active)out[i]=devices.find(d=>d.id===config.device[i])
 const available=devices.filter(d=>!out.includes(d))
 for(const i of versus&&devices.length===1?[1,0]:active){
  if(!config.device[i])out[i]=available.shift()
 }
 return out
}
function refresh(){
 const gamepad=source==='pad',device=assigned(local||editor===1)[editor]
 for(const [id,index] of [['persons',editor],['sources',+gamepad]]){
  Array.from($(id).children).forEach((b,j)=>b.setAttribute('aria-pressed',j===index))
 }
 $('device').hidden=!gamepad
 const options=[new Option('Asignación automática',''),new Option('Sin mando','off')]
 devices.forEach(d=>options.push(new Option(d.name,d.id)))
 if(config.device[editor]&&!options.some(o=>o.value===config.device[editor]))options.push(new Option('Mando desconectado',config.device[editor]))
 $('device').replaceChildren(...options);$('device').value=config.device[editor]
 $('bindings').replaceChildren(...actions.map((k,j)=>{
  const div=document.createElement('div'),b=document.createElement('button'),v=config[source][editor][j]
  div.className='binding'
  b.textContent=waiting===j?'…':gamepad?buttonName(v,device):keyName(v)
  b.setAttribute('aria-label',labels[k]+' · '+b.textContent)
  b.classList.toggle('waiting',waiting===j)
  b.onclick=()=>{waiting=waiting===j?-1:j;refresh()}
  div.append(labels[k],b);return div
 }))
 $('tip').textContent='Pulsa una asignación para cambiarla. Si ya está en uso, ambas se intercambian. '+(gamepad?'Activa el mando pulsando un botón. En automático, un solo mando controla a J2 en versus.':'Esc, Tab y Enter están reservadas.')
}
for(const id of ['persons','sources'])Array.from($(id).children).forEach((b,j)=>b.onclick=()=>{
 if(id==='persons')editor=j
 else source=j?'pad':'key'
 waiting=-1;refresh()
})
$('device').onchange=e=>{
 const id=e.target.value
 if(id&&id!=='off'&&config.device[1-editor]===id)config.device[1-editor]=config.device[editor]
 config.device[editor]=id;waiting=-1;saveConfig()
}
$('resetControls').onclick=()=>{config=defaults();waiting=-1;saveConfig()}
$('help').onclick=()=>{
 if(['intro','fight'].includes(scene))toggle()
 release();waiting=-1;tested.clear();refresh();$('controls').showModal()
}
$('done').onclick=()=>$('controls').close()
$('controls').onclose=()=>{waiting=-1;tested.clear();release()}
function keyboard(code){
 for(const i of [0,1]){
  const j=config.key[i].indexOf(code)
  if(j>=0)return [i,actions[j]]
 }
 if(code==='KeyW'&&config.key[0][2]==='ArrowUp')return [0,'up']
 if(['KeyS','Space'].includes(code)&&config.key[0][3]==='ArrowDown')return [0,'guard']
 return []
}
onkeydown=e=>{
 if($('extras').open)return
 if($('controls').open){
  if(waiting>=0&&e.code==='Escape'){e.preventDefault();waiting=-1;refresh();return}
  if(source==='key'&&!['Escape','Enter','Tab'].includes(e.code)&&e.code){
   e.preventDefault();tested.add(e.code)
   if(waiting>=0&&!e.repeat)assign(e.code)
  }
  return
 }
 const [i,k]=keyboard(e.code)
 if(!k&&!['Enter','Escape'].includes(e.code))return
 if(e.code==='Enter'&&document.activeElement?.tagName==='BUTTON'&&!$('panel').hidden&&document.activeElement!==$('start'))return
 e.preventDefault();if(e.repeat)return
 if(e.code==='Escape'||k==='pause'&&(!i||local))toggle()
 else if(e.code==='Enter'&&!$('panel').hidden&&!$('start').disabled)start()
 else if(k&&(!i||local)){
  if(['super','punch','kick'].includes(k))inputs[i].held.add(k)
  press(k,i)
 }
}
onkeyup=e=>{
 tested.delete(e.code)
 const [i,k]=keyboard(e.code)
 if(k)inputs[i].held.delete(k)
}
function poll(p){
 const set=new Set()
 p.buttons.forEach((b,j)=>{if(b.pressed)set.add('B'+j)})
 p.axes.forEach((v,j)=>{if(Math.abs(v)>.55)set.add('A'+j+(v<0?'-':'+'))})
 return set
}
function readPads(){
 let pads=[]
 try{pads=Array.from(navigator.getGamepads()||[]).filter(p=>p&&p.connected!==false)}catch{}
 const seen=new Map(),current=new Map()
 const next=pads.map(p=>{
  const n=seen.get(p.id)||0;seen.set(p.id,n+1)
  return {pad:p,id:JSON.stringify([p.id,n]),name:'Mando '+(p.index+1)+' · '+(p.id||'USB'),buttons:poll(p)}
 })
 const changed=next.length!==devices.length||next.some((d,j)=>d.id!==devices[j].id)
 devices=next
 const slots=assigned(role?false:local)
 if($('controls').open){
  if(changed)refresh()
  const d=assigned(local||editor===1)[editor]
  const active=source==='key'?tested:d?.buttons||new Set()
  if(source==='pad'&&waiting>=0&&d&&raw.has(d.id)){
   const value=[...active].find(v=>!raw.get(d.id).has(v))
   if(value)assign(value)
  }
  Array.from($('bindings').children).forEach((row,j)=>row.lastChild.classList.toggle('lit',active.has(config[source][editor][j])))
  const msg=waiting>=0?'Asignar '+labels[actions[waiting]]+' · '+(source==='key'?'pulsa una tecla':'pulsa un botón o mueve un eje')+' · Esc cancela':
   source==='key'?'Prueba de teclado · '+([...active].map(keyName).join(' + ')||'Pulsa una tecla'):
   d?d.name+' · '+([...active].map(v=>buttonName(v,d)).join(' + ')||'Listo'):'Selecciona un mando conectado o pulsa un botón para detectarlo.'
  if($('padStatus').textContent!==msg)$('padStatus').textContent=msg
 }
 raw=new Map(devices.map(d=>[d.id,d.buttons]))
 inputs.forEach(state=>state.pad=new Set())
 let handled=false
 if([...lastPads.keys()].some(id=>!devices.some(d=>d.id===id))&&['intro','fight'].includes(scene)){toggle();handled=true}
 slots.forEach((d,i)=>{
  if(!d)return
  const held=new Set(actions.filter((_,j)=>d.buttons.has(config.pad[i][j])))
  if(d.pad.mapping==='standard'){
   const extra=['A0-','A0+','A1-','A1+','B13']
   extra.forEach((v,j)=>{if(!config.pad[i].includes(v)&&d.buttons.has(v))held.add(actions[Math.min(j,3)])})
  }
  if(d.buttons.has('B4'))held.add('mode')
  if(d.buttons.has('B5'))held.add('rival')
  current.set(d.id,held);inputs[i].pad=held
  const fresh=k=>held.has(k)&&!lastPads.get(d.id)?.has(k)
  if($('extras').open){if(!handled)handled=padDialog(fresh);return}
  if($('controls').open||handled)return
  if(fresh('pause')){
   if(['menu','result'].includes(scene))start()
   else toggle()
   handled=true
  }else if(scene==='menu'){
   if(fresh('mode')){$('mode').children[duo()?3:championship?2:local?0:1].click();handled=true}
   else if(fresh('skill'))$('more').click()
   else if(fresh('super'))$('help').click()
   else if(fresh('rival'))$('rival').click()
   else if(fresh('left')||fresh('right')){
    const delta=fresh('left')?-1:1
    if(i&&slots[0])cycleRival(delta)
    else $('choose').querySelectorAll('button')[(choice+delta+names.length)%names.length].click()
   }else if(fresh('up')&&(!local||championship))$('level').querySelectorAll('button')[(level+1)%5].click()
  }else if(['pause','result'].includes(scene)&&fresh('guard'))$('menu').click()
  else for(const k of ['left','right','up','punch','kick','skill','super'])if(fresh(k))press(k,i,true)
 })
 lastPads=current
}
