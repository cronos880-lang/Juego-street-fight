// J1 simulates a single round. J2 sends controls and renders snapshots.
let linkSocket=null,role='',netAt=0,netKeys=[],netHeld='',remoteHeld=new Set()
function disconnectRoom(){
 const socket=linkSocket
 linkSocket=null;role='';netKeys=[];netHeld='';remoteHeld.clear()
 socket?.close();$('roomStatus').textContent=''
 $('leaveRoom').hidden=true
}
function openRoom(create){
 disconnectRoom()
 unlock()
 const socket=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/sala')
 linkSocket=socket
 $('leaveRoom').hidden=false
 $('roomStatus').textContent='Conectando…'
 socket.onopen=()=>socket.send(create?'crear':$('roomCode').value.trim().toUpperCase())
 socket.onclose=e=>{
  if(linkSocket!==socket)return
  const playing=role
  disconnectRoom()
  if(playing){initialize();show('menu');$('more').click()}
  $('roomStatus').textContent=e.code===1008?'Sala inexistente u ocupada':'Conexión cerrada'
 }
 socket.onmessage=({data})=>{
  if(linkSocket!==socket)return
  if(data.startsWith('codigo ')){$('roomStatus').textContent='Código de sala · '+data.slice(7);return}
  if(data==='invitado'||data==='anfitrion'){
   role=data;menuPlus.close();$('mode').lastElementChild.click()
   if(role==='anfitrion')start()
   else {initialize();show('intro')}
   return
  }
  try{
   const m=JSON.parse(data)
   if(role==='anfitrion'){
    if(!Array.isArray(m.down)||!Array.isArray(m.tap)||m.down.length>10||m.tap.length>24)throw Error()
    remoteHeld=new Set(m.down.filter(k=>actions.includes(k)))
    for(const key of m.tap)if(actions.includes(key))press(key,1,true)
   }else if(role==='invitado'){
    if(!['intro','fight','finish','result','pause'].includes(m.scene)||!Array.isArray(m.players)||m.players.length!==2||
       ![m.choice,m.rival].every(id=>Number.isInteger(id)&&id>=0&&id<names.length)||
       !Array.isArray(m.shots)||!Array.isArray(m.fx)||m.shots.length>50||m.fx.length>50)throw Error()
    for(const p of m.players)if(![0,1].includes(p.i)||p.act&&!Object.hasOwn(moveset,p.act.move)&&p.act.move!=='skill')throw Error()
    const hit=m.fx.find(f=>!fx.some(old=>f.x===old.x&&f.y===old.y&&f.age>=old.age))
    if(hit)impact(hit.block,hit.move,hit.x)
    ;({choice,rival,players,shots,fx,clock,win,shake,flash,time}=m)
    if(song!==choice)soundtrack();if(scene!==m.scene){show(m.scene);if(scene==='pause')$('start').textContent='PAUSA DE J1'}
    age=m.age
    if(scene==='result'){disconnectRoom();$('start').textContent='DUELO LOCAL'}
   }
  }catch{socket.close()}
 }
}
function netFrame(now){
 if(linkSocket?.readyState!==1||!role)return
 if(role==='invitado'){
  const down=[...new Set([...inputs[0].held,...inputs[0].pad])].filter(k=>actions.includes(k))
  const current=down.join(',')
  if(current!==netHeld||netKeys.length){
   linkSocket.send(JSON.stringify({down,tap:netKeys.splice(0,24)}));netHeld=current
  }
 }else if(now-netAt>30||scene==='result'){
  netAt=now
  linkSocket.send(JSON.stringify({players,choice,rival,shots,fx,clock,scene,win,age,time,shake,flash}))
  if(scene==='result'){disconnectRoom();$('start').textContent='DUELO LOCAL'}
 }
}
$('hostRoom').onclick=()=>openRoom(true)
$('joinRoom').onclick=()=>openRoom(false)
$('leaveRoom').onclick=disconnectRoom
$('roomButtons').hidden=!/^https?:$/.test(location.protocol)
