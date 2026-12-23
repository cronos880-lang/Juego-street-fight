let championship=false,simulating=false,league=[],leftAI
// In two-player leagues J1 stays on the left and J2 on the right, even against CPU.
let activePair=null,pending=null
const duo=()=>championship&&local
const isCPU=i=>simulating||(duo()&&activePair?activePair[i]!==[choice,rival][i]:i===1&&!local)
const nextPair=()=>fixtures(league.length)[pending?1:0]
const turnLabel=([a,b])=>a!==choice?'TURNO J2':b!==rival?'TURNO J1':'J1 VS J2'
const nextLabel=([a,b])=>a!==choice?'J2 vs. '+names[a]:b!==rival?'J1 vs. '+names[b]:'J1 vs. J2'
const sessionLeagues=new Map(),stageOrders=new Map()
let leagueStage=0
function stageId(){return championship?leagueStage:choice}
function selectStage(){
 const key=seasonKey()+'.stages'
 let order=stageOrders.get(key)
 if(!order){
  try{order=JSON.parse(localStorage.getItem(key))}catch{}
  if(!Array.isArray(order)||order.length!==stages.length||!stages.every((_,i)=>order.includes(i))){
   order=stages.map((_,i)=>i)
   for(let j=order.length-1;j>0;j--){
    const n=floor(rand()*(j+1))
    ;[order[j],order[n]]=[order[n],order[j]]
   }
   try{localStorage.setItem(key,JSON.stringify(order))}catch{}
  }
  stageOrders.set(key,order)
 }
 leagueStage=order[league.length]
}
const seasonKey=()=>duo()?'duelo.liga.2.'+[choice,rival,level].join('.'):'duelo.liga.1.'+choice+'.'+level
const rounds=names.length-1
// Circle schedule. The human stays in slot zero, the others rotate.
function fixtures(day){
 const ids=names.map((_,i)=>(i+choice)%names.length)
 for(let n=0;n<day;n++)ids.splice(1,0,ids.pop())
 const pairs=ids.slice(0,ids.length/2).map((id,j)=>[id,ids[ids.length-1-j]])
 if(duo()&&pairs[0][1]!==rival){
  const [second]=pairs.splice(pairs.findIndex(pair=>pair.includes(rival)),1)
  if(second[0]===rival)second.reverse()
  pairs.splice(1,0,second)
 }
 return pairs
}
function resumeLeague(){
 pending=null
 const key=seasonKey()
 const valid=score=>Array.isArray(score)&&score.length===2&&score.every(h=>Number.isInteger(h)&&h>=0&&h<=100)
 try{
  const saved=sessionLeagues.get(key)??JSON.parse(localStorage.getItem(key))
  const days=duo()?saved?.days:saved
  if(Array.isArray(days)&&days.length<rounds&&days.every(day=>Array.isArray(day)&&day.length===4&&day.every(valid))){
   if(duo()&&valid(saved.pending)&&fixtures(days.length)[0][1]!==rival)pending=saved.pending
   return days
  }
 }catch{}
 return []
}
function saveLeague(){
 const key=seasonKey(),finished=league.length===rounds
 const data=duo()?{days:league,pending}:league
 if(finished){stageOrders.delete(key+'.stages');sessionLeagues.delete(key)}
 else sessionLeagues.set(key,data)
 try{
  if(finished){localStorage.removeItem(key);localStorage.removeItem(key+'.stages')}
  else localStorage.setItem(key,JSON.stringify(data))
 }catch{}
}
function previewLeague(){
 league=resumeLeague();selectStage()
 if(!duo())rival=fixtures(league.length)[0][1]
 $('leagueInfo').textContent='Jornada '+(league.length+1)+' de 7   ·   '+(duo()?nextLabel(nextPair()):'vs. '+names[rival]+'   ·   Liga de 8')
 $('start').textContent=league.length||pending?'SEGUIR LIGA':'EMPEZAR LIGA'
}
// Run the same combat and collision code offscreen, with a CPU on each side.
function simulateDay(){
 const saved={choice,rival,players,clock,shots,fx,freeze,shake,flash,rest,think,decision}
 const result=players.map(p=>p.hp)
 const pairs=fixtures(league.length)
 if(duo()&&!pending&&pairs[0][1]!==rival){
  pending=result;saveLeague();return
 }
 const scores=pending?[pending,result]:[result]
 pending=null
 simulating=true
 try{
  for(const [a,b] of pairs.slice(scores.length)){
   choice=a;rival=b;players=[person(0),person(1)];shots=[];fx=[];clock=60
   rest=[1.28,.82,.39][level];think=.18;decision={}
   leftAI={rest,think,decision:{}}
   while(clock>0&&players.every(p=>p.hp))combat(1/120)
   scores.push(players.map(p=>p.hp))
  }
 }finally{
  simulating=false
  ;({choice,rival,players,clock,shots,fx,freeze,shake,flash,rest,think,decision}=saved)
 }
 league.push(scores)
 saveLeague()
}
const compareTable=(a,b)=>b.w-a.w||b.diff-a.diff||b.damage-a.damage
function standings(){
 const rows=names.map((name,id)=>({name,id,w:0,l:0,d:0,diff:0,damage:0}))
 const days=pending?[...league,[pending]]:league
 days.forEach((scores,day)=>fixtures(day).forEach((pair,j)=>{
  if(!scores[j])return
  pair.forEach((id,side)=>{
   const a=scores[j][side],b=scores[j][1-side],row=rows[id]
   row[a>b?'w':a<b?'l':'d']++
   row.diff+=a-b;row.damage+=100-b
  })
 }))
 return rows.sort(compareTable)
}
function board(visible){
 $('panel').classList.toggle('league',visible)
 $('board').hidden=!visible
 if(!visible)return
 const rows=standings(),day=league.length+(pending?1:0),final=league.length===rounds
 const leaders=rows.filter(row=>!compareTable(rows[0],row)).map(row=>row.name)
 $('tag').textContent='CAMPEONATO   /   JORNADA '+day+' DE 7   /   '+(win<0?'EMPATE':duo()?'GANA '+names[who(win)]:win===0?'VICTORIA':'DERROTA')
 $('banner').textContent=final?(leaders.length===1?'CAMPEÓN · ':'COMPARTEN EL TÍTULO · ')+leaders.join(' · '):pending?'TURNO DE J2 · '+names[rival]:'CLASIFICACIÓN'
 let rank=1
 $('positions').innerHTML=rows.map((row,j)=>{
  if(j&&compareTable(rows[j-1],row))rank=j+1
  return '<tr class="'+(row.id===choice?'mine':duo()&&row.id===rival?'partner':'')+'"><td>'+rank+'</td><th style="border-left:3px solid '+colors[row.id]+'">'+row.name+(row.id===choice?(duo()?' · J1':' · TÚ'):duo()&&row.id===rival?' · J2':'')+'</th><td>'+row.w+'</td><td>'+row.d+'</td><td>'+row.l+'</td><td>'+(row.diff>0?'+':'')+row.diff+'</td></tr>'
 }).join('')
 $('scores').innerHTML=fixtures(day-1).map(([a,b],j)=>{
  const score=pending?(j===0?pending:null):league[day-1][j]
  return '<div><span>'+names[a]+'</span><b>'+(score?score.join(' – '):j===1?'SIGUE':'—')+'</b><span>'+names[b]+'</span></div>'
 }).join('')
 $('start').textContent=final?'NUEVA LIGA':duo()?'JUGAR · '+nextLabel(nextPair()):'LUCHAR VS. '+names[fixtures(day)[0][1]]
 if(final)for(const [n,f] of [392,494,587,784].entries())tone(f,f,.6,.18,'triangle',n*.14)
}
