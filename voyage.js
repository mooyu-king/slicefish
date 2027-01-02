// Ten teaching sequences. 0 plain, 1 feint, 2 dash, 3 glide,
// 4 second hop, 5 sliding fake, 6 plays dead, 7 curves and skates.
// Each string is the required cast of one level. The other slots are drawn.
/** @type {Array<[string,number,string,string[]]>} */
export const regions=[
 ['bay',   5,'001223',   ['1','23','12','32','21','13','23','31','12','123']],
 ['dock',  6,'001223',   ['12','13','21','15','31','25','51','23','53','152']],
 ['cove',  7,'012337',   ['73','37','72','71','27','53','75','32','57','375']],
 ['shoal', 8,'0123447',  ['42','43','24','41','47','54','74','14','45','471']],
 ['wharf', 9,'012346',   ['62','63','16','46','67','36','64','65','76','615']],
 ['inlet', 9,'12334567', ['37','57','73','35','76','54','17','47','75','735']],
 ['isles',10,'12344567', ['14','61','47','52','43','76','35','64','57','674']],
 ['narrows',10,'12345677',['27','52','73','24','76','45','62','57','47','752']],
 ['squall',11,'12455677',['56','74','65','17','46','75','54','67','62','567']],
 ['crown',12,'12455677', ['47','51','76','64','57','65','74','56','75','6574']]
]
export const perRegion=10
export const menus=regions.flatMap(([name,goal,pool,casts],area)=>casts.map((cast,slot)=>{
 const id=area*perRegion+slot
 const required=area<1?0:area<6?1:area<9?2:3
 const bells=Math.max(1,required)
 const par=goal-required
 // A longer order may have more time overall. Time per fish always decreases.
 const allowance=2.72+3.88*(1-id/110)**1.58
 const seconds=Math.round(goal*allowance*10)/10
 return {name,goal,pool,cast,area,slot,par,two:par+2,bells,seconds,
  air:820-2*id,rest:760-4*id,current:.15+id*.007}
}))
export function rating(plan,swings){
 return swings<=plan.par?3:swings<=plan.two?2:1
}
export const betterRun=(a,b)=>!b||a.swings<b.swings||(a.swings===b.swings&&a.time<b.time)
export const recordKey=stage=>'huntCuts:'+(stage+1)
function parseRun(raw,plan){
 const match=/^(\d{1,3})\.(\d{3,5})$/.exec(raw||'')
 if(!match)return null
 const swings=+match[1],time=+match[2]
 if(swings<plan.goal-plan.bells||time<120+(swings-1)*465||time>plan.seconds*1000)return null
 return {swings,time}
}
// Old six-table saves contain stars but no reliable swing counts. Never infer
// a knife record from misses. Each new level has its own independent record.
export function readMap(raw='',read=key=>null){
 const stars=menus.map(()=>0),records=menus.map(()=>null)
 let cleared=0
 let legacy=true
 for(const [i,plan] of menus.entries()){
  legacy=legacy&&i<6&&/^[123]$/.test(raw?.[i])
  const run=parseRun(read(recordKey(i)),plan)
  const earned=Math.max(legacy?+raw[i]:0,run?rating(plan,run.swings):0)
  if(!earned)break
  stars[i]=earned
  records[i]=run
  cleared++
 }
 return {stars,records,cleared,open:Math.min(cleared,menus.length-1),total:stars.reduce((a,b)=>a+b,0)}
}
export function saveClear(read,save,round){
 const map=readMap(read('bayStars'),read)
 const {stage,swings,completed:time}=round
 if(round.outcome!=='clear'||round.day||round.rush||round.escape||stage>map.open||!menus[stage])return map
 const run=parseRun(swings+'.'+time,menus[stage])
 if(!run||!betterRun(run,map.records[stage]))return map
 save(recordKey(stage),swings+'.'+time)
 return readMap(read('bayStars'),read)
}

// Draw actual routes separately so retries stay fresh without moving the
// goalposts. Each arc of the level contains one pair, never on the first wave.
export function huntWaves(plan,roll){
 const {goal,bells,pool,cast,slot,area}=plan
 const length=goal-bells
 const waves=Array.from({length},()=>'')
 const pairs=new Set()
 for(let i=0;i<bells;i++){
  const start=1+Math.floor((length-1)*i/bells)
  const stop=1+Math.floor((length-1)*(i+1)/bells)
  const offset=slot===0||slot===9?stop-start-1:(slot*3+area+i)% (stop-start)
  pairs.add(start+offset)
 }
 const pick=list=>list[Math.floor(roll()*list.length)]
 const main=[...cast]
 // Keep the opening readable while learning. A capstone alternates featured
 // fish with the background cast and finishes on a paired landing.
 let last=''
 for(let i=0;i<length;i++){
  const pair=pairs.has(i)
  const opening=i===0&&area===0
  const featured=!opening&&main.length&&(slot===9?i%2===0||i>=length-main.length: i>0||slot%2===1)
  let type=featured?main.shift():pick([...(opening?'0023':pool)].filter(t=>t!==last))
  waves[i]=type
  if(pair)waves[i]+=pick([...pool].filter(t=>t!==type))
  last=waves[i].at(-1)
 }
 return waves
}
