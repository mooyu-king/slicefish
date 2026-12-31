import {dayOf} from './rules.js'

// Board coordinates are percentages of a 16:9 cutting board. All times are ms.
// Each table sets pacing. The roster and groups are drawn by schedule().
export const menus=[
 {name:'bay',seconds:35,rest:730,air:820},
 {name:'dock',seconds:31,rest:650,air:770},
 {name:'cove',seconds:30,rest:600,air:735},
 {name:'shoal',seconds:37,rest:565,air:710},
 {name:'wharf',seconds:34,rest:530,air:690},
 {name:'crown',seconds:32,rest:505,air:660}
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
 const rush=params.get('rush')
 if(params.has('rush')){
  const timed=/^(\d{1,3})\.(\d{1,2})$/.exec(params.get('vs')||'')
  if(!rush)return {rush:true}
  if(!/^\d{1,10}$/.test(rush)||+rush>4294967295)return {invalid:true}
  return {rush:true,seed:+rush,rival:timed?{hits:+timed[1],misses:+timed[2]}:null}
 }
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
 if(s.rush)return '/?rush='+s.initial+(s.outcome?'&vs='+s.hits+'.'+s.misses:'')
 const query=s.day?'daily='+s.day:'table='+(s.stage+1)+'.'+s.initial
 return '/?'+query+(s.outcome==='clear'?'&vs='+s.misses+'.'+score(s).time:'')
}
export function score(s){
 return {misses:s.misses,time:s.completed||s.now,stars:s.outcome==='clear'?(s.misses===0?3:s.misses<=2?2:1):0}
}
export function createRound(stage=0,seed=1,day='',escape=false,rush=false){
 stage=day?3:rush?5:stage
 const initial=day?dailySeed(day):seed>>>0
 const s={stage,rush,tide:0,edge:-1,lastLandings:[],initial,seed:initial,day,escape,now:0,completed:0,hits:0,swings:0,misses:0,doubles:0,wave:0,
  aim:{x:50,y:58},aiming:false,fish:[],events:[],outcome:'',locked:0,blade:null,next:0,bells:1,
  fruit:[],stamina:100,lives:2,carrying:false,deliveries:0,dodges:0,threat:null,
  plan:menus[stage],goal:0,bellSpot:null,scar:null}
 s.plan=schedule(stage,initial,rush,day)
 const left=random(s)<.5
 s.fruit=[{kind:'lemon',x:left?16:84,y:32+random(s)*7,cut:false},{kind:'tomato',x:left?77:18,y:72+random(s)*4,cut:false}]
 if(escape){
  s.fish=[createFish(0,0,50,57)]
  s.threat={phase:'tracking',at:0,end:1550,x:50,y:57}
  s.fruit[1]={kind:'basket',x:left?81:19,y:70,cut:false}
 }else{
  s.goal=rush?Infinity:s.plan.waves.join('').length
  spawn(s)
 }
 return s
}
// Only ordinary starts draw from recent history. Probe the first vulnerable
// landing on a copy, skipping to phase boundaries so a feint can't fool the draw.
export function drawOpening(stage,rush,last,roll=Math.random){
 let best,cost=Infinity
 for(let i=0;i<64;i++){
  const round=createRound(stage,Math.floor(roll()*4294967296),'',false,rush)
  const f={...round.fish[0]}
  const probe={...round,fish:[f],events:[]}
  for(let step=0;step<4&&f.phase!=='rest';step++){
   probe.now=Math.ceil(f.end/10)*10
   fishStep(probe,f)
  }
  const {edge,goal}=round
  const repeats=!rush&&goal===last?.goal?last.repeats+1:1
  const opening={edge,goal,repeats,x:f.x,y:f.y,type:f.type}
  const distance=last?Math.hypot(f.x-last.x,(f.y-last.y)*.5625):100
  const penalty=(repeats>2?100:0)+(edge===last?.edge?25:0)+Math.max(0,17-distance)
  if(penalty<cost){best={round,opening};cost=penalty}
  if(!cost)break
 }
 return best
}
function emit(s,kind,p={x:50,y:52},count=0){
 s.events.push({kind,x:p.x,y:p.y,count,time:s.now})
}
function createFish(type,id,x,y){
 return {id,type,x,y,z:0,face:x>50?-1:1,phase:'rest',at:0,end:0,turn:0,near:0,
  from:{x,y,z:0},to:{x,y},arc:0,drift:0,paired:false,tease:0,wet:0,panic:0,flair:0,bend:0,swerve:0,pose:'',poseAt:0,poseEnd:0}
}
function fly(s,f,to,duration,height=13,pair=false){
 f.bend=0;f.swerve=0;f.pose=''
 f.from={x:f.x,y:f.y,z:f.z};f.to=to;f.at=s.now;f.end=s.now+duration
 f.phase='fly';f.face=to.x>f.x?1:-1;f.arc=height;f.near=0;f.paired=pair
}
// Keep the next wave independent from the time the player spent on this one.
function stream(key){
 let v=key>>>0
 return ()=>{
  v=(v+0x6d2b79f5)>>>0
  let r=Math.imul(v^v>>>15,1|v)
  r^=r+Math.imul(r^r>>>7,61|r)
  return ((r^r>>>14)>>>0)/4294967296
 }
}
function schedule(stage,key,rush,day){
 const roll=stream(key^0xb372a9),pick=list=>list[Math.floor(roll()*list.length)]
 const base=menus[stage]
 const goal=day?7:rush?60:stage===0?pick([5,5,6]):stage<3?pick([5,6,7]):pick([6,7,7])
 const pool=['001223','00123346','01234467','012334567','112445667','1234556677'][stage]
 let remaining=goal
 const waves=[]
 let last=''
 const first=stage===0?pick('0023'):pick(pool)
 // Each table introduces a signature behaviour but mixes its supporting cast.
 const must=day?['7','6','1','4','3','5']:stage===0?['1']:['','6','7','4','6','7'][stage].split('')
 while(remaining){
  const duo=remaining===2||remaining>3&&waves.length>=1&&(rush||stage>=2||day)&&roll()<.61
  const count=duo?2:1
  let group=''
  for(let i=0;i<count;i++){
   const allowed=[...pool].filter(x=>x!==last&&!group.includes(x))
   let type=pick(allowed)
   if(!waves.length)type=first
   else if(must.length&&(!day||remaining>must.length-1)){
    const pos=day?Math.floor(roll()*must.length):0
    type=must.splice(pos,1)[0]
   }
   group+=type;last=type
  }
  remaining-=count
  waves.push(group)
 }
 if(stage===0&&waves[2].length===1&&waves[2]!==first&&roll()<.5){
  [waves[1],waves[2]]=[waves[2],waves[1]]
 }
 return {...base,waves,seconds:rush?30:base.seconds}
}
function spawn(s){
 const wave=s.wave++
 const group=s.plan.waves[wave]
 const roll=stream(s.initial^Math.imul(wave+1,0x96185f1))
 const a=roll(),edge=(wave+Math.floor(a*4))%4
 // Rotate the entry edge if two consecutive draws would look identical.
 const side=edge===s.edge?(edge+1+Math.floor(roll()*3))%4:edge
 s.edge=side
 s.seed=Math.floor(roll()*4294967296)
 const strength=s.rush?.76:s.day?.61:[.22,.38,.45,.55,.6,.7][s.stage]
 s.tide=wave&&roll()<strength?(roll()<.5?1:-1):0
 s.bellSpot=null
 const seen=[]
 const speed=s.rush?Math.min(1,s.hits/14):0
 for(let i=0;i<group.length;i++){
  const dir=i?(side+1+Math.floor(roll()*3))%4:side
  const x=dir<2?(dir?111:-11):12+76*roll()
  const y=dir<2?18+72*roll():(dir===2?-10:115)
  // Score candidates in screen space. Keep the bell, food and other fish clear.
  let to,quality=-Infinity
  for(let j=0;j<16;j++){
   const p={x:16+roll()*68,y:32+roll()*43}
   const d=(other)=>Math.hypot(other.x-p.x,(other.y-p.y)*.5625)
   const grade=Math.min(0,d({x,y})-32,d({x:92,y:84})-15,...seen.map(f=>d(f)-29),
    ...s.fruit.map(f=>d(f)-13),...s.lastLandings.map(f=>d(f)-16))
   if(grade>quality){to=p;quality=grade}
  }
  seen.push(to)
  const f=createFish(+group[i],s.hits+i,x,y)
  const distance=Math.hypot(x-to.x,(y-to.y)*.5625)
  const duration=clamp(s.plan.air*(.67+roll()*.36)+distance*2.4+70*i-speed*105,510,1140)
  const startTime=i?s.fish[0].end-s.now:0
  const travel=i?clamp(duration,startTime-140,startTime+220):duration
  fly(s,f,to,Math.round(travel/10)*10,7+roll()*12)
  f.bend=(roll()-.5)*30
  f.swerve=f.type===7?(roll()<.5?-1:1)*7:0
  f.flair=roll()
  s.fish.push(f)
 }
 s.lastLandings=seen
 s.next=0
 emit(s,group.length===2?'pair':'watch',s.fish[0])
 if(s.tide)emit(s,'surge',s.fish[0])
}
function land(s,f){
 f.x=f.to.x;f.y=f.to.y;f.z=0;f.wet=s.now
 f.phase='rest';f.at=s.now
 const bonus=s.hits===0&&s.stage===0&&!s.day?145:0
 const pause=s.plan.rest*(f.type===2?.84:1)*(.84+f.flair*.32)
 f.end=s.now+(f.paired?575:Math.max(355,pause-(s.rush?Math.min(s.hits*9,95):0))+bonus)
 f.drift=f.paired?f.face*4:0
 if(!f.paired&&!s.escape){
  // Introduce skating on the third table before the faster currents.
  const inward=f.x>50?-1:1
  const glide=s.stage===4?14:12
  const skate=s.stage===2?13:s.stage===3?14:17
  const current=s.stage===4?11:9
  if(f.type===3||f.type===5)f.drift=inward*glide
  if(f.type===7)f.drift=inward*skate
  if(s.tide)f.drift+=s.tide*(f.type===7?14:current)
  const limit=(f.end-f.at)*.058
  f.drift=clamp(f.x+clamp(f.drift,-limit,limit),15,85)-f.x
 }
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
 if(s.scar?.repeat&&s.now-s.scar.at<2200&&within({x,y},s.scar,14,19)){
  x=clamp(s.scar.x+(dir*20),16,84)
  if(Math.abs(x-s.scar.x)<13)x=s.scar.x-dir*20
 }
 f.turn++;f.to={x,y};f.face=x>f.x?1:-1
 f.phase=reason!=='strike'&&(f.type===1||f.type===5)&&f.turn%2?'bluff':'coil'
 f.at=s.now;f.end=s.now+(reason==='strike'?95:f.phase==='bluff'?380:210)
 f.panic=s.now+300
}
function pose(s,f,key,duration){
 f.pose=key;f.poseAt=s.now;f.poseEnd=s.now+duration
}
function fishStep(s,f){
 if(f.poseEnd<=s.now)f.pose=''
 if(f.phase==='fly'){
  const t=Math.min(1,(s.now-f.at)/(f.end-f.at))
  const k=t*t*(3-2*t)
  const bend=4*t*(1-t)
  const dx=f.to.x-f.from.x,dy=(f.to.y-f.from.y)*.5625
  const length=Math.max(1,Math.hypot(dx,dy))
  const curve=f.bend*bend+f.swerve*Math.sin(2*Math.PI*t)
  f.x=mix(f.from.x,f.to.x,k)-curve*dy/length
  f.y=mix(f.from.y,f.to.y,k)+curve*dx/length*1.35
  const falseLanding=!s.escape&&!f.paired&&(f.type===1||f.type===5)&&f.turn===0
  f.z=f.from.z*(1-t)+4*f.arc*t*(1-t)+(falseLanding?3*t:0)
  if(t>=1){
   if(!s.escape&&!f.paired&&f.type===6&&f.turn===0){
    f.turn++;f.phase='float';f.at=s.now;f.end=s.now+490;f.z=4
    f.to={x:clamp(100-f.x+(f.x>50?-10:10),17,83),y:f.y>51?37:67}
    pose(s,f,'faint',490)
    emit(s,'faint',f)
   }else if(falseLanding){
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
  if(f.phase==='float'){
   fly(s,f,f.to,s.plan.air*.74,18)
   pose(s,f,'spin',s.plan.air*.73);return
  }
  if(f.phase==='bluff'){
   if(f.z>0){fly(s,f,f.to,s.plan.air*.62,8);return}
   f.phase='rest';f.to={x:f.x,y:f.y};f.at=s.now;f.end=s.now+380;f.drift=0
   emit(s,'bluff',f)
  }else{
   fly(s,f,f.to,Math.round(s.plan.air*(.78+random(s)*.4)),f.type===3?6:9+random(s)*9)
   f.bend=(random(s)-.5)*16
   if(f.turn%3===0||f.type===4)pose(s,f,'spin',f.end-s.now)
  }
 }
}
export function aimAt(s,p,active=true){
 s.aim=center(p.x,p.y);s.aiming=active
}
export function swing(s,p=s.aim){
 if(s.outcome||s.escape||s.now<s.locked||s.blade||!s.fish.length||s.now+120>s.plan.seconds*1000)return false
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
export function canRing(s){
 return !s.outcome&&!s.escape&&!s.blade&&s.bells>0&&s.fish.length>0&&s.fish.every(f=>f.x>=9&&f.x<=91&&f.y>=10&&f.y<=91)
}
export function ringBell(s){
 if(!canRing(s))return false
 s.bells--
 const paired=s.fish.length===2
 const roll=stream(s.initial^Math.imul(s.wave,29587))
 const target={x:30+40*roll(),y:40+24*roll()}
 s.bellSpot={...target,end:s.now+1440}
 for(const [i,f] of s.fish.entries()){
  const to=paired?{x:target.x+(i?-2:2),y:target.y+(i?-2:2)}:
   f.type===1?{x:f.x>50?80:20,y:64}:f.type===3?{x:f.x,y:f.y}:target
  if(!paired)Object.assign(s.bellSpot,to)
  fly(s,f,to,840,i?16:9,true)
  f.bend=i?9:-9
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
  if(!s.fish.length)s.next=s.now+(s.rush?210:hits.length===2?770:435)
 }else{
  s.misses++
  s.scar={x:blade.x,y:blade.y,at:s.now,repeat:!!s.scar&&s.now-s.scar.at<1600&&within(blade,s.scar,10,14)}
  const prop=s.fruit.find(f=>!f.cut&&within(blade,f,6,9))
  const early=s.fish.some(f=>f.z>0&&within(blade,f,13,26))
  const slid=s.fish.some(f=>f.phase==='rest'&&Math.abs(f.drift)>8.4&&within(blade,f.to))
  if(prop){
   prop.cut=true
   for(const f of s.fish)if(f.phase==='watch')coil(s,f,'shadow')
  }
  for(const f of s.fish){
   f.tease=s.now+680
   if(f.phase!=='float')pose(s,f,['smirk','spin','cheer','wink'][f.type%4],610)
  }
  if(prop?.kind==='lemon'&&!s.bells){
   s.bells=1
   emit(s,'refill',blade)
  }else emit(s,prop?'chop':early?'early':slid?'slipped':'missed',blade)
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
    pose(s,p,'cheer',530)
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
  }else{s.dodges++;pose(s,p,'wink',320);emit(s,'safe',boss,s.dodges)}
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
  if(s.rush&&(s.misses>=3||s.now>=30000)){s.outcome='rushEnd';break}
  if(s.next&&s.now>=s.next){
   if(s.hits===s.goal)s.outcome='clear'
   else spawn(s)
  }
  if(s.now>=s.plan.seconds*1000&&s.hits<s.goal)s.outcome='timeout'
 }
 return s
}
