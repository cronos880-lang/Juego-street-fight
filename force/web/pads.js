const padActions=['Izquierda','Derecha','Arriba','Abajo','Tonel / aceptar','Bomba / volver','Pausa / inicio','Ayuda','Mandos','Disparo manual']
const standard=['B14','B15','B12','B13','B0','B1','B9','B2','B3','B7']
let selected='',activePad=null,buttonsMap=standard.slice(),capture=-1,previousCodes=[],lastDevices='',rumble=true,deadZone=.18
const settings=$('pads')
function padKey(){return 'f42.pad.'+activePad?.id}
function loadPad(){
 let config
 try{config=JSON.parse(localStorage.getItem(padKey()))}catch{}
 buttonsMap=config?.buttons?.length===standard.length?config.buttons.slice():standard.slice()
 if(config?.buttons?.length===standard.length-1){
  const free=['B7','B5','B6','B4','B8','B10','B11','B2','B3','B0'].find(b=>!config.buttons.includes(b))
  buttonsMap=[...config.buttons,free]
 }
 rumble=config?.rumble??true;deadZone=config?.deadZone??.18
 capture=-1;previousCodes=[];prev=[]
 refreshPad()
}
function savePad(){
 if(!activePad)return
 try{localStorage.setItem(padKey(),JSON.stringify({buttons:buttonsMap,rumble,deadZone}))}catch{}
}
function buzz(ms=90,power=.55){
 if(!rumble)return
 const motor=activePad?.vibrationActuator
 try{motor?.playEffect('dual-rumble',{duration:ms,strongMagnitude:power,weakMagnitude:power*.7})?.catch(()=>{})}catch{}
}
function refreshPad(){
 $('binds').replaceChildren()
 buttonsMap.forEach((code,i)=>{
  const el=document.createElement('button')
  el.textContent=padActions[i]+'   ·   '+(capture===i?'…':code)
  el.disabled=!activePad;el.onclick=()=>{capture=capture===i?-1:i;refreshPad()}
  $('binds').append(el)
 })
 $('vibrate').checked=rumble;$('zone').value=deadZone
 $('testPad').disabled=!activePad?.vibrationActuator?.playEffect
 $('vibrate').disabled=$('zone').disabled=$('resetPad').disabled=!activePad
 $('testPad').textContent=$('testPad').disabled?'Vibración no disponible':'Probar vibración'
}
function openPads(){
 if(state==='play')pause()
 capture=-1;refreshPad();settings.showModal()
}
$('padMenu').onclick=openPads
$('padClose').onclick=()=>settings.close()
settings.onclose=()=>{capture=-1;keys.clear();stickX=stickY=0}
$('padChoice').onchange=e=>{selected=e.target.value;lastDevices=''}
$('resetPad').onclick=()=>{buttonsMap=standard.slice();rumble=true;deadZone=.18;capture=-1;savePad();refreshPad()}
$('zone').oninput=e=>{deadZone=Number(e.target.value);savePad()}
$('vibrate').onchange=e=>{rumble=e.target.checked;savePad()}
$('testPad').onclick=()=>buzz(260,.83)
function gamepad(){
 padFire=false
 let pads=[]
 try{pads=Array.from(navigator.getGamepads?.()||[]).filter(p=>p?.connected)}catch{}
 const list=pads.map(p=>p.index+' '+p.id).join('|')
 if(lastDevices!==list||!$('padChoice').options.length){
  lastDevices=list
  if(!pads.some(p=>String(p.index)===selected))selected=String(pads[0]?.index??'')
  $('padChoice').replaceChildren(...(pads.length?pads.map(p=>new Option((p.index+1)+' · '+p.id,String(p.index))):[new Option('Pulsa un botón del mando','')]))
  $('padChoice').value=selected
 }
 const a=pads.find(p=>String(p.index)===selected)
 const changed=padId!==(a?.index??null)||activePad?.id!==a?.id
 if(changed&&padId!==null&&state==='play')pause()
 activePad=a;padId=a?.index??null
 if(changed)loadPad()
 if(!a){stickX=stickY=0;if(settings.open)write('padRead','Sin señal · Conecta un mando y pulsa un botón');return}
 const codes=[]
 a.buttons.forEach((b,j)=>{if(b.pressed)codes.push('B'+j)})
 a.axes.forEach((v,j)=>{if(abs(v)>.58)codes.push('A'+j+(v<0?'-':'+'))})
 const pressed=codes.find(x=>!previousCodes.includes(x))
 previousCodes=codes
 const buttons=buttonsMap.map(x=>codes.includes(x)),fresh=j=>buttons[j]&&!prev[j]
 if(sorties.open){
  if(fresh(5))sorties.close()
  else if(fresh(7))browseMode((browse+1)%3)
  else if(fresh(4)||fresh(6))$('grid').children[cursor].click()
  else for(let j=0;j<4;j++)if(fresh(j))focusMission(cursor+[-1,1,-missionColumns(),missionColumns()][j])
  prev=buttons;return
 }
 if(settings.open){
  write('padRead',capture>=0?'Pulsa un botón o eje para '+padActions[capture]:codes.join('  +  ')||'Mando listo · Pulsa una acción para cambiarla')
  if(capture>=0&&pressed){
   const swap=buttonsMap.indexOf(pressed)
   if(swap>=0)buttonsMap[swap]=buttonsMap[capture]
   buttonsMap[capture]=pressed;capture=-1;savePad();refreshPad()
  }else if(capture<0&&(fresh(8)||fresh(6)))settings.close()
  prev=buttons;return
 }
 const axis=(v,n)=>abs(v||0)>deadZone&&!buttonsMap.some(s=>s.startsWith('A'+n))?v:0
 stickX=axis(a.axes[0],0)+Number(buttons[1])-Number(buttons[0])
 stickY=axis(a.axes[1],1)+Number(buttons[3])-Number(buttons[2])
 if(state==='play'){
  padFire=manual&&buttons[9]
  if(fresh(6))pause()
  else if(deck&&(fresh(4)||fresh(5)))skipDeck()
  else if(fresh(4))roll()
  else if(fresh(5))bomb()
 }else if((state==='home'||state==='pause')&&fresh(3))toggleFireMode()
 else if(fresh(4)||fresh(6))accept()
 else if(fresh(5))home()
 else if(state==='home'&&fresh(7))guide()
 else if(state==='home'&&fresh(8))openPads()
 else if(state==='home'&&fresh(0))chooseFighter(1-fighter)
 else if(state==='home'&&fresh(1))cycle()
 else if(state==='home'&&fresh(2))difficulty((level+1)%profiles.length)
 prev=buttons
}
