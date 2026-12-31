// Render from a short rolling record of actual poses, inputs and effects.
// No game logic, timers, score writes or analytics are re-run during playback.
const ranks={double:10,delivered:9,safe:6,caught:5,faint:4,chop:3,missed:2,ouch:2,early:2}
export function recorder(){
 let roll=[],best=[],next=0,until=0,rank=0
 function record(s){
  if(s.now<next&&!s.events.length&&!s.outcome)return
  next=s.now+32
  const frame={
   now:s.now,completed:s.completed,escape:s.escape,rush:s.rush,tide:s.tide,stage:s.stage,day:s.day,
   hits:s.hits,swings:s.swings,misses:s.misses,goal:s.goal,doubles:s.doubles,locked:s.locked,
   stamina:s.stamina,lives:s.lives,carrying:s.carrying,dodges:s.dodges,deliveries:s.deliveries,
   bells:s.bells,plan:s.plan,aim:s.aim,aiming:s.aiming,blade:s.blade,bellSpot:s.bellSpot,
   threat:s.threat&&{...s.threat},fruit:s.fruit.map(f=>({...f})),
   fish:s.fish.map(f=>({...f})),events:s.events.slice()
  }
  roll.push(frame)
  while(roll.length>1&&roll[0].now<s.now-2050)roll.shift()
  const hit=frame.events.reduce((a,e)=>Math.max(a,ranks[e.kind]||0),0)
  if(hit&&hit>=rank){
   rank=hit;best=roll.slice();until=s.now+620
  }else if(s.now<=until&&best.length)best.push(frame)
 }
 return {record,clip:()=>best.length>1?best:roll}
}
export function streakOf(raw,today){
 const last=raw?.split(',')||[]
 const dates=new Set(last.filter(d=>/^20\d\d-\d\d-\d\d$/.test(d)))
 const midnight=Date.parse(today+'T00:00:00Z')
 const ago=i=>new Date(midnight-i*86400000).toISOString().slice(0,10)
 const done=dates.has(today)
 const yesterday=dates.has(ago(1))
 let count=0
 while(dates.has(ago((done?0:1)+count)))count++
 return {done,yesterday,count,days:Array.from({length:7},(_,i)=>dates.has(ago(6-i))),value:[...dates,today].slice(-366).join(',')}
}
export function drawCard(canvas,{label,heading,score,detail,caption,theme,stars}){
 const c=canvas.getContext('2d')
 if(!c)return Promise.reject(Error('canvas'))
 canvas.width=1080;canvas.height=1080
 function line(text,x,y,px,color,width=924){
  c.fillStyle=color;c.font='800 '+px+'px system-ui, sans-serif'
  const fit=Math.floor(px*Math.min(1,width/Math.max(1,c.measureText(text).width)))
  c.font='800 '+fit+'px system-ui, sans-serif'
  c.fillText(text,x,y)
 }
 function finish(){
  const shade=c.createLinearGradient(0,290,0,655)
  shade.addColorStop(0,'rgba(4,36,54,0)');shade.addColorStop(1,'#082d42')
  c.fillStyle=shade;c.fillRect(0,290,1080,790)
  c.textAlign='left'
  line('SliceFish',66,553,74,'#ffffff')
  line(label,68,628,47,'#73f7de')
  line(heading,68,746,91,'#ffdd69')
  line(score,68,825,52,'#ffffff')
  line(detail,68,893,40,'#c5e9e4')
  c.fillStyle='#315365';c.fillRect(68,946,944,3)
  line(caption,68,1022,37,'#ffffff',555)
  c.textAlign='right';line('slicefish.com',1010,1022,42,'#73f7de',334)
  for(let i=0;i<stars;i++){
   c.beginPath()
   for(let p=0;p<10;p++){
    const a=p*Math.PI/5-Math.PI/2,r=p%2?14:31
    c.lineTo(813+i*78+Math.cos(a)*r,520+Math.sin(a)*r)
   }
   c.closePath();c.fillStyle='#ffdd69';c.fill()
  }
 }
 const art=new Image()
 art.src='/slicefish-'+(theme||'classic')+'.webp'
 return art.decode().then(()=>{
  c.drawImage(art,0,0,1080,608)
 }).catch(()=>{
  c.fillStyle='#008883';c.fillRect(0,0,1080,640)
  c.textAlign='center';line('SliceFish',540,288,148,'white')
 }).then(()=>{
  finish()
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('png')),'image/png'))
 })
}
