// Tempo, tonic, chord roots, lead phrases, kick accents and timbre.
const songs=[
 [116,45,[0,-5,-3,-7],[0,4,7,9,7,4,2,4,7,11,12,9,7,4,2,0],[0,6,8,11],'triangle'],
 [126,40,[0,3,-2,-5],[0,0,3,7,10,7,3,5,0,3,5,3,7,10,5,3],[0,3,8,10,14],'sine'],
 [106,48,[0,-2,-5,-2],[12,7,5,3,7,5,0,3,10,7,3,0,5,3,2,0],[0,5,8,13],'sine'],
 [137,38,[0,1,-2,3],[0,7,0,1,7,0,3,1,7,8,7,3,1,3,7,10],[0,4,7,8,12],'triangle'],
 [112,43,[0,5,2,-3],[4,7,11,12,9,7,4,2,0,4,7,9,12,9,4,7],[0,6,10],'sine'],
 [132,41,[0,-4,1,-2],[0,3,0,6,7,6,0,3,12,10,7,6,3,0,1,0],[0,2,8,11,14],'triangle'],
 [142,46,[0,-5,-2,3],[7,0,7,12,10,7,5,7,0,3,7,10,12,7,3,5],[0,4,8,12],'triangle'],
 [100,47,[0,-3,-7,-5],[12,11,7,4,2,7,11,7,9,7,4,2,4,7,2,0],[0,7,10],'sine'],
 [122,37,[0,3,1,-4],[0,1,7,8,7,1,0,3,10,8,7,3,1,0,7,3],[0,3,6,9,12],'sine'],
 [148,42,[0,-5,3,-2],[0,7,12,15,12,10,7,5,3,7,10,12,7,5,3,0],[0,2,4,7,8,12,14],'triangle']
]
function music(){
 if(!ac||muted||deck)return
 const [bpm,key,roots,melody,kicks,wave]=songs[stage]
 const step=15/(bpm+(boss?13:0))
 if(nextBeat<ac.currentTime)nextBeat=ac.currentTime
 while(nextBeat<ac.currentTime+.09){
  const at=nextBeat-ac.currentTime,i=beat++%128,j=i%16
  const root=440*2**((key-69+roots[Math.floor(i/16)%4])/12)
  nextBeat+=step
  if(kicks.includes(j))note(147,42,.18,.28,'sine',at)
  if(j===4||j===12)note(3200,240,.15,.23,'noise',at)
  if(i%2===0||boss)note(4800,1800,.042,i%2?.025:.043,'noise',at)
  if(j%2===0){
   const f=root*[.5,.5,1,.75][(i/2+stage)%4]
   note(f,f,step*2.7,.135,'triangle',at)
  }
  if(j===0||j===8){
   for(const v of [1,1.5,2])note(root*v,root*v,step*10,.042,'sine',at)
  }
  const m=melody[(Math.floor(i/2)+(i>=64?4:0))%16]
  if(j%2===(stage%2&&j%8===6?1:0)||j===15&&boss){
   const f=root*2**(m/12+1)
   note(f,f,step*(stage===7?5:2.4),.072,wave,at)
   note(f*1.003,f,step*2,.03,'sine',at+step*.75)
  }
 }
}
