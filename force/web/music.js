// Embedded MP3s also work with the local Windows launcher and offline Android WebView.
let trackNode=null,trackId=-1,trackRequest=0
const effectBank={}
function decodeClip(data){
 const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
 return ac.decodeAudioData(bytes.buffer)
}
function loadEffects(){
 for(const [key,clip] of Object.entries(fxData)){
  decodeClip(clip).then(buffer=>{effectBank[key]=buffer;if(key==='pass'&&deck>1&&state==='play')fx('pass',.54)}).catch(()=>{})
 }
}
function fx(key,volume=1,pitch=1,x=300,delay=0){
 if(!ac||muted||!effectBank[key])return
 const src=ac.createBufferSource(),gain=ac.createGain()
 src.buffer=effectBank[key];src.playbackRate.value=pitch;gain.gain.value=volume
 src.connect(gain)
 if(ac.createStereoPanner){
  const pan=ac.createStereoPanner()
  pan.pan.value=clip((x-300)/540,-.65,.65)
  gain.connect(pan);pan.connect(master)
 }else gain.connect(master)
 src.start(ac.currentTime+delay)
}
function stopTrack(){
 trackRequest++;trackId=-1
 if(trackNode){trackNode.stop();trackNode.disconnect();trackNode=null}
}
async function music(){
 if(!ac||muted||trackId===stage||state!=='play')return
 stopTrack()
 const token=trackRequest
 trackId=stage
 try{
  const buffer=await decodeClip(missionAudio[stage])
  if(token!==trackRequest)return
  const src=ac.createBufferSource(),gain=ac.createGain()
  src.buffer=buffer;src.loop=true
  gain.gain.value=.87
  src.connect(gain);gain.connect(master)
  src.start();trackNode=src
 }catch{if(token===trackRequest)trackId=-1}
}
