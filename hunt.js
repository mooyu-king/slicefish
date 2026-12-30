import {dayOf} from './rules.js'

// Board coordinates are percentages of a 16:9 cutting board. All times are ms.
// Each group enters together. The six menus combine behaviours instead of adding HP.
export const menus=[
 {name:'bay',waves:['0','1','2','01'],seconds:35,rest:730,air:820},
 {name:'dock',waves:['1','20','31'],seconds:31,rest:650,air:770},
 {name:'cove',waves:['3','24','03'],seconds:30,rest:600,air:735},
 {name:'shoal',waves:['4','31','24','01'],seconds:37,rest:565,air:710},
 {name:'wharf',waves:['5','13','54','23'],seconds:34,rest:530,air:690},
 {name:'crown',waves:['5','54','23','15'],seconds:32,rest:505,air:660}
]
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
const mix=(a,b,t)=>a+(b-a)*t
export const within=(p,q,x=8.4,y=10.6)=>((p.x-q.x)/x)**2+((p.y-q.y)/y)**2<=1
export const center=(x,y)=>({x:clamp(x,6,94),y:clamp(y,18,88)})
function random(s){
 s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0
 return s.seed/4294967296
}
export function dailySeed(day){
 // v1 generates the same arrangement on every device.
 const serial=Date.parse(day+'T00:00:00Z')/86400000
 return (Math.imul(serial,2654435761)^0x1ea4757)>>>0
}
export function invitation(query,today=dayOf()){
 const params=new URLSearchParams(query)
 const value=params.get('daily')||today
 const runs=/^([1-6])\.(\d{1,10})$/.exec(params.get('table')||'')
 const vs=/^(\d{1,3})\.(\d{3,5})$/.exec(params.get('vs')||'')
 const rival=vs?{misses:Number(vs[1]),time:Number(vs[2])}:null
 if(params.has('daily')){
  if(!/^20\d\d-\d\d-\d\d$/.test(value)||!Number.isFinite(Date.parse(value))||dayOf(new Date(value))!==value||value>today)return {invalid:true}
  return {day:value,rival}
 }
 if(runs&&Number(runs[2])<=4294967295)return {stage:Number(runs[1])-1,seed:Number(runs[2]),rival}
 return {invalid:params.has('table')}
}
export function readMap(raw=''){
 const stars=menus.map(()=>0)
 let open=0
 for(let i=0;i<stars.length&&/^[123]$/.test(raw?.[i]);i++){
  stars[i]=+raw[i]
  open=Math.min(i+1,stars.length-1)
 }
 return {stars,open}
}
export const faster=(a,b)=>!b||a.misses<b.misses||(a.misses===b.misses&&a.time<b.time)
export function challengeURL(s){
 const query=s.day?'daily='+s.day:'table='+(s.stage+1)+'.'+s.initial
 return '/?'+query+(s.outcome==='clear'?'&vs='+s.misses+'.'+score(s).time:'')
}
export function score(s){
 return {misses:s.misses,time:s.completed||s.now,stars:s.outcome==='clear'?(s.misses===0?3:s.misses<=2?2:1):0}
}
export function createRound(stage=0,seed=1,day='',escape=false){
 const initial=day?dailySeed(day):seed>>>0
 const s={stage,initial,seed:initial,day,escape,now:0,completed:0,hits:0,swings:0,misses:0,doubles:0,wave:0,
  aim:{x:50,y:58},aiming:false,fish:[],events:[],outcome:'',locked:0,blade:null,next:0,bells:1,
  fruit:[],stamina:100,lives:2,carrying:false,deliveries:0,dodges:0,threat:null,
  plan:menus[stage],goal:0,bellSpot:null,scar:null}
 if(day){
  const bag=['0','1','2','3','4','5']
  const take=()=>bag.splice(Math.floor(random(s)*bag.length),1)[0]
  s.plan={...menus[3],waves:[take(),take()+take(),take()+take(),take()+Math.floor(random(s)*6)]}
 }
 const left=random(s)<.5
 s.fruit=[{kind:'lemon',x:left?16:84,y:32+random(s)*7,cut:false},{kind:'tomato',x:left?77:18,y:72+random(s)*4,cut:false}]
 if(escape){
  s.fish=[createFish(0,0,50,57)]
  s.threat={phase:'tracking',at:0,end:1550,x:50,y:57}
  s.fruit[1]={kind:'basket',x:left?81:19,y:70,cut:false}
 }else{
  s.goal=s.plan.waves.join('').length
  spawn(s)
 }
 return s
}
function emit(s,kind,p={x:50,y:52},count=0){
 s.events.push({kind,x:p.x,y:p.y,count,time:s.now})
}
function createFish(type,id,x,y){
 return {id,type,x,y,z:0,face:x>50?-1:1,phase:'rest',at:0,end:0,turn:0,near:0,
  from:{x,y,z:0},to:{x,y},arc:0,drift:0,paired:false,tease:0,wet:0,panic:0}
}
function fly(s,f,to,duration,height=13,pair=false){
 f.from={x:f.x,y:f.y,z:f.z};f.to=to;f.at=s.now;f.end=s.now+duration
 f.phase='fly';f.face=to.x>f.x?1:-1;f.arc=height;f.near=0;f.paired=pair
}
function spawn(s){
 const group=s.plan.waves[s.wave++]
 const side=random(s)<.5
 for(let i=0;i<group.length;i++){
  const left=i===0?side:!side
  const x=left?23+random(s)*13:64+random(s)*13
  const y=43+random(s)*21
  const f=createFish(+group[i],s.hits+i,left?-9:109,y+8)
  fly(s,f,{x,y},s.plan.air+70+i*175,14)
  s.fish.push(f)
 }
 s.next=0
 emit(s,group.length===2?'pair':'watch',s.fish[0])
}
function land(s,f){
 f.x=f.to.x;f.y=f.to.y;f.z=0;f.wet=s.now
 f.phase='rest';f.at=s.now
 const bonus=s.hits===0&&s.stage===0&&!s.day?145:0
 f.end=s.now+(f.paired?590:s.plan.rest*(f.type===2?.84:1)+bonus)
 f.drift=f.paired?(f.face*6):(f.type===3||f.type===5?(f.x>50?-1:1)*12:0)
 emit(s,'splash',f)
}
function coil(s,f,reason){
 // Show the direction before take-off. Neither moving the knife nor clicking
 // can change this destination once the back fin is raised.
 const away=f.x>s.aim.x?1:-1
 const dir=f.x>68?-1:f.x<32?1:away
 let x=clamp(f.x+dir*(24+random(s)*24),16,84)
 let y=32+random(s)*41
 const lemon=s.fruit[0]
 if(f.type===0&&!lemon.cut&&Math.abs(lemon.x-f.x)>26&&f.turn%2===0){
  x=lemon.x<50?25:75;y=lemon.y+10
 }
 if(f.type===2&&s.swings&&Math.abs(f.x-s.aim.x)>21)x=clamp(s.aim.x,17,83)
 if(f.type===4||f.type===5)y=f.y>50?34:68
 // The fish can spot a repeated cut before choosing a route. Once it has
 // turned, neither a new cut nor cursor movement can change the landing.
 if(f.type!==2&&s.scar?.repeat&&s.now-s.scar.at<2200&&within({x,y},s.scar,14,19)){
  x=clamp(s.scar.x+(dir*20),16,84)
  if(Math.abs(x-s.scar.x)<13)x=s.scar.x-dir*20
 }
 f.turn++;f.to={x,y};f.face=x>f.x?1:-1
 f.phase=reason!=='strike'&&(f.type===1||f.type===5)&&f.turn%2?'bluff':'coil'
 f.at=s.now;f.end=s.now+(reason==='strike'?95:f.phase==='bluff'?380:210)
 f.panic=s.now+300
}
function fishStep(s,f){
 if(f.phase==='fly'){
  const t=Math.min(1,(s.now-f.at)/(f.end-f.at))
  const k=t*t*(3-2*t)
  f.x=mix(f.from.x,f.to.x,k);f.y=mix(f.from.y,f.to.y,k)
  const falseLanding=!s.escape&&!f.paired&&(f.type===1||f.type===5)&&f.turn===0
  f.z=f.from.z*(1-t)+4*f.arc*t*(1-t)+(falseLanding?3*t:0)
  if(t>=1){
   if(falseLanding){
    // A false landing. The water ring is reserved for an actual touch-down.
    f.turn++;f.phase='bluff';f.at=s.now;f.end=s.now+260;f.z=3
    f.to={x:100-f.x,y:39+random(s)*26}
    f.face=f.x<50?1:-1
    emit(s,'feint',f)
   }else if(!s.escape&&!f.paired&&f.type===4&&f.turn%2===0){
    f.turn++;fly(s,f,{x:100-f.x,y:36+random(s)*32},s.plan.air*.63,8)
    emit(s,'bounce',f)
   }else land(s,f)
  }
  return
 }
 if(s.escape)return
 if(f.phase==='rest'){
  const k=Math.min(1,(s.now-f.at)/(f.end-f.at))
  f.x=f.to.x+f.drift*k
  if(s.now>=f.end){
   f.phase='watch';f.paired=false;f.at=s.now;f.end=s.now+390+random(s)*460
  }
 }else if(f.phase==='watch'){
  if(s.aiming&&within(s.aim,f,17,22)){
   f.near+=10
   if(f.near>=120)coil(s,f,'shadow')
  }else if(s.now>=f.end)coil(s,f,'idle')
  else f.near=0
 }else if(s.now>=f.end){
  if(f.phase==='bluff'){
   if(f.z>0){fly(s,f,f.to,s.plan.air*.62,8);return}
   f.phase='rest';f.to={x:f.x,y:f.y};f.at=s.now;f.end=s.now+380;f.drift=0
   emit(s,'bluff',f)
  }else fly(s,f,f.to,Math.round(s.plan.air*(.86+random(s)*.24)),f.type===3?7:14)
 }
}
export function aimAt(s,p,active=true){
 s.aim=center(p.x,p.y);s.aiming=active
}
export function swing(s,p=s.aim){
 if(s.outcome||s.escape||s.now<s.locked||s.blade||!s.fish.length)return false
 aimAt(s,p)
 s.swings++
 // A cut has a short wind-up. It stays where the player chose, even on a miss.
 s.blade={...s.aim,at:s.now,impact:s.now+120}
 s.locked=s.now+465
 for(const f of s.fish){
  if(f.phase==='watch'&&within(s.blade,f,13,19))coil(s,f,'strike')
 }
 return true
}
export function ringBell(s){
 if(s.outcome||s.escape||s.blade||!s.bells||!s.fish.length||s.fish.some(f=>f.x<9||f.x>91))return false
 s.bells--
 const paired=s.fish.length===2
 const target={x:50,y:54}
 s.bellSpot={...target,end:s.now+1440}
 for(const [i,f] of s.fish.entries()){
  const to=paired?{x:50+(i?-2:2),y:54+(i?-2:2)}:
   f.type===1?{x:f.x>50?80:20,y:64}:f.type===3?{x:f.x,y:f.y}:target
  if(!paired)Object.assign(s.bellSpot,to)
  fly(s,f,to,840,i?16:9,true)
  if(paired)f.face=i?1:-1
 }
 emit(s,paired?'meet':'ring',s.bellSpot)
 return true
}
function resolveBlade(s){
 const blade=s.blade
 s.blade=null
 // The last part of a landing stays vulnerable for a committed stroke.
 const hits=s.fish.filter(f=>(f.phase==='rest'||(f.phase==='watch'&&f.at>=blade.at))&&within(blade,f))
 if(hits.length){
  s.hits+=hits.length
  if(s.hits===s.goal)s.completed=s.now
  if(hits.length===2)s.doubles++
  for(const f of hits)emit(s,'caught',f,f.type)
  s.fish=s.fish.filter(f=>!hits.includes(f))
  emit(s,hits.length===2?'double':'single',blade,hits.length)
  if(!s.fish.length)s.next=s.now+(hits.length===2?770:435)
 }else{
  s.misses++
  s.scar={x:blade.x,y:blade.y,at:s.now,repeat:!!s.scar&&s.now-s.scar.at<1600&&within(blade,s.scar,10,14)}
  const prop=s.fruit.find(f=>!f.cut&&within(blade,f,6,9))
  const early=s.fish.some(f=>f.z>0&&within(blade,f,13,26))
  if(prop){
   prop.cut=true
   for(const f of s.fish)if(f.phase==='watch')coil(s,f,'shadow')
  }
  for(const f of s.fish)f.tease=s.now+680
  emit(s,prop?'chop':early?'early':'missed',blade)
 }
}

export function dodge(s,point=s.aim){
 if(!s.escape||s.outcome||s.fish[0].phase==='fly'||s.now<s.locked)return false
 if(s.stamina<30){emit(s,'tired',s.fish[0]);return false}
 const to={x:clamp(point.x,14,86),y:clamp(point.y,30,75)}
 if(within(to,s.fish[0],4,6))return false
 s.stamina-=30
 fly(s,s.fish[0],to,360,14)
 s.locked=s.now+445;aimAt(s,to,false)
 return true
}
function escapeStep(s){
 const p=s.fish[0],boss=s.threat
 const goal=s.fruit[Number(s.carrying)]
 if(p.phase!=='fly'){
  s.stamina=Math.min(100,s.stamina+.25)
  if(within(p,goal,9,12)){
   if(s.carrying){
    s.deliveries++;s.stamina=100
    const top=s.fruit[0]
    top.x=s.fruit[1].x<50?61+random(s)*22:17+random(s)*22;top.y=32+random(s)*28
    emit(s,'delivered',p,s.deliveries)
   }else emit(s,'stolen',p)
   s.carrying=!s.carrying
  }
 }
 if(boss.phase==='tracking'){
  boss.x=p.x;boss.y=p.y
  if(s.now>=boss.end){
   boss.phase='marked';boss.at=s.now
   boss.end=s.now+Math.max(400,890-s.dodges*43)
   emit(s,'danger',boss)
  }
 }else if(boss.phase==='marked'&&s.now>=boss.end){
  boss.phase='impact';boss.at=s.now;boss.end=s.now+390
  if(p.z<5&&within(p,boss,15,21)){
   s.lives--;p.panic=s.now+510;s.stamina=100
   emit(s,'ouch',boss)
  }else{s.dodges++;emit(s,'safe',boss,s.dodges)}
 }else if(boss.phase==='impact'&&s.now>=boss.end){
  if(s.lives<=0){s.outcome='lost';return}
  boss.phase='tracking';boss.at=s.now;boss.end=s.now+Math.max(445,880-s.dodges*30)+random(s)*170
  emit(s,s.carrying?'toBoat':'steal',p)
 }
}
export function advance(s,elapsed){
 // The same 10 ms simulation runs under touch, keyboard and high refresh rates.
 const until=Math.min(elapsed,s.now+60000)
 while(s.now+10<=until&&!s.outcome){
  s.now+=10
  for(const f of s.fish)fishStep(s,f)
  if(s.escape){escapeStep(s);continue}
  if(s.blade&&s.now>=s.blade.impact)resolveBlade(s)
  if(s.next&&s.now>=s.next){
   if(s.hits===s.goal)s.outcome='clear'
   else spawn(s)
  }
  if(s.now>=s.plan.seconds*1000&&s.hits<s.goal)s.outcome='timeout'
 }
 return s
}
