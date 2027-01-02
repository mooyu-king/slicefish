// All times are milliseconds on the same logical clock. Each player has
// one turn as the fish. Store the number of swings made by the opposing knife.
export const roundMs=12000, windup=300, reload=1180, leapMs=360, recover=2100
export const lanes=[21,50,79]
export const keysFor=[['KeyA','KeyS','KeyD'],['ArrowLeft','ArrowDown','ArrowRight']]
export const labels=[['A','S','D'],['←','↓','→']]

export function leg(seat=0,bonus=0){
 return {seat,bonus,t:0,hp:2,energy:2,charge:0,lane:1,from:1,jump:-999,
  aim:1,impact:-999,ready:0,hurt:-999,pickup:-999,lemon:-1,spawned:false,
  swings:0,hops:0,events:[],over:false}
}
function announce(s,type,lane){
 s.events.push({type,lane,at:s.t})
}
function snack(s){
 if(s.lemon<0||s.lemon!==s.lane||s.t<s.jump+leapMs)return
 s.lemon=-1;s.pickup=s.t;s.energy=2;s.charge=0
 announce(s,'refresh',s.lane)
}
export function act(s,seat,lane){
 if(s.over||!Number.isInteger(lane)||lane<0||lane>2||!(seat===0||seat===1))return false
 if(seat===s.seat){
  if(lane===s.lane||s.t<s.jump+leapMs||!s.energy)return false
  s.energy--;s.hops++;s.from=s.lane;s.lane=lane;s.jump=s.t
  announce(s,'hop',lane)
 }else{
  if(s.t<s.ready||s.t+windup>roundMs)return false
  s.swings++;s.aim=lane;s.impact=s.t+windup;s.ready=s.t+reload
  announce(s,'lock',lane)
 }
 return true
}
export function advance(s,ms){
 if(s.over||!Number.isFinite(ms)||ms<=0)return
 const until=Math.min(roundMs,s.t+ms)
 // Resolve events at the exact simulation time, even on slow screens.
 while(s.t<until&&!s.over){
  const next=Math.min(until,s.impact>s.t?s.impact:Infinity,!s.spawned?4000:Infinity,
   s.jump+leapMs>s.t?s.jump+leapMs:Infinity)
  if(s.energy<2){
   s.charge+=next-s.t
   while(s.charge>=recover&&s.energy<2){s.energy++;s.charge-=recover}
   if(s.energy===2)s.charge=0
  }
  s.t=next
  if(!s.spawned&&s.t>=4000){
   s.spawned=true
   s.lemon=[0,1,2].filter(i=>i!==s.lane)[s.bonus]
   announce(s,'lemon',s.lemon)
  }
  snack(s)
  if(s.t===s.impact){
   // A hop commits immediately to its destination. Predicting it is a hit.
   const hit=s.aim===s.lane
   if(hit){s.hp--;s.hurt=s.t}
   announce(s,hit?'tag':'evade',s.aim)
  }
  s.over=s.hp===0||s.t>=roundMs
 }
}
export const score=s=>({time:Math.floor(s.t),hp:s.hp,swings:s.swings,hops:s.hops})
export function winner(a,b){
 const delta=a.time-b.time||a.hp-b.hp
 return delta===0?-1:delta>0?0:1
}
// The practice opponent plays through the same controls. Once the chef
// commits, the CPU has a limited reaction window and may take the bait.
export function robot(s,random=Math.random){
 let next=630,seen=-1,dodge=Infinity
 return ()=>{
  if(s.seat===0){
   if(s.t<next)return
   const aim=s.lemon>=0&&random()<.35?s.lemon:random()<.74?s.lane:Math.floor(random()*3)
   if(act(s,1,aim))next=s.t+reload+Math.floor(random()*570)
  }else{
   if(seen!==s.impact){
    seen=s.impact
    dodge=s.aim===s.lane&&random()<.83?s.t+120+random()*160:Infinity
   }
   if(s.t>=dodge&&s.t<s.impact){
    const options=[0,1,2].filter(i=>i!==s.aim)
    act(s,1,s.lemon>=0&&s.lemon!==s.aim?s.lemon:options[Math.floor(random()*2)])
    dodge=Infinity
   }
   if(s.t>=next){
    if(s.t>=s.impact&&s.energy===2)act(s,1,Math.floor(random()*3))
    next=s.t+1400+random()*850
   }
  }
 }
}
