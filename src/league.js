let championship=false,simulating=false,league=[],leftAI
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
const seasonKey=()=>'duelo.liga.1.'+choice+'.'+level
const rounds=names.length-1
// Circle schedule. The human stays in slot zero, the others rotate.
function fixtures(day){
 const ids=names.map((_,i)=>(i+choice)%names.length)
 for(let n=0;n<day;n++)ids.splice(1,0,ids.pop())
 return ids.slice(0,ids.length/2).map((id,j)=>[id,ids[ids.length-1-j]])
}
function resumeLeague(){
 if(sessionLeagues.has(seasonKey()))return sessionLeagues.get(seasonKey())
 try{
  const saved=JSON.parse(localStorage.getItem(seasonKey()))
  if(Array.isArray(saved)&&saved.length<rounds&&saved.every(day=>day.length===4&&day.every(pair=>pair.length===2&&pair.every(h=>Number.isInteger(h)&&h>=0&&h<=100))))return saved
 }catch{}
 return []
}
function previewLeague(){
 league=resumeLeague();selectStage()
 rival=fixtures(league.length)[0][1]
 $('leagueInfo').textContent='Jornada '+(league.length+1)+' de 7   ·   vs. '+names[rival]+'   ·   Liga de 8'
 $('start').textContent=league.length?'SEGUIR LIGA':'EMPEZAR LIGA'
}
// Run the same combat and collision code offscreen, with a CPU on each side.
function simulateDay(){
 const saved={choice,rival,players,clock,shots,fx,freeze,shake,flash,rest,think,decision}
 const scores=[players.map(p=>p.hp)]
 simulating=true
 try{
  for(const [a,b] of fixtures(league.length).slice(1)){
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
 if(league.length===rounds)stageOrders.delete(seasonKey()+'.stages')
 sessionLeagues.set(seasonKey(),league.length===rounds?[]:league)
 try{
  if(league.length===rounds){
   localStorage.removeItem(seasonKey())
   localStorage.removeItem(seasonKey()+'.stages')
  }
  else localStorage.setItem(seasonKey(),JSON.stringify(league))
 }catch{}
}
const compareTable=(a,b)=>b.w-a.w||b.diff-a.diff||b.damage-a.damage
function standings(){
 const rows=names.map((name,id)=>({name,id,w:0,l:0,d:0,diff:0,damage:0}))
 league.forEach((scores,day)=>fixtures(day).forEach((pair,j)=>{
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
 const rows=standings(),day=league.length,final=day===rounds
 const leaders=rows.filter(row=>!compareTable(rows[0],row)).map(row=>row.name)
 $('tag').textContent='CAMPEONATO   /   JORNADA '+day+' DE 7   /   '+(win===0?'VICTORIA':win===1?'DERROTA':'EMPATE')
 $('banner').textContent=final?(leaders.length===1?'CAMPEÓN · ':'COMPARTEN EL TÍTULO · ')+leaders.join(' · '):'CLASIFICACIÓN'
 let rank=1
 $('positions').innerHTML=rows.map((row,j)=>{
  if(j&&compareTable(rows[j-1],row))rank=j+1
  return '<tr class="'+(row.id===choice?'mine':'')+'"><td>'+rank+'</td><th style="border-left:3px solid '+colors[row.id]+'">'+row.name+(row.id===choice?' · TÚ':'')+'</th><td>'+row.w+'</td><td>'+row.d+'</td><td>'+row.l+'</td><td>'+(row.diff>0?'+':'')+row.diff+'</td></tr>'
 }).join('')
 $('scores').innerHTML=fixtures(day-1).map(([a,b],j)=>{
  const [x,y]=league[day-1][j]
  return '<div><span>'+names[a]+'</span><b>'+x+' – '+y+'</b><span>'+names[b]+'</span></div>'
 }).join('')
 $('start').textContent=final?'NUEVA LIGA':'LUCHAR VS. '+names[fixtures(day)[0][1]]
 if(final)for(const [n,f] of [392,494,587,784].entries())tone(f,f,.6,.18,'triangle',n*.14)
}
