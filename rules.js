// Replays depend on stack order and the date. Preserve this table's order for v1 links.
// L, middle, R stacks are read from top to bottom. F/S designate steak and slivers.
const recipes=[
 ['PL','TC','PO','TPCL'],['PL','TC','PO','TPCO'],
 ['CL','TO','OP','TCPL'],['PO','TL','PC','TPCL'],
 ['CT','PO','LT','PLCT'],['PT','CO','LC','POLT'],
 ['LP','CT','OP','CLOT'],['PC','TL','OP','TPCL'],
 ['OT','TP','CL','COPT'],['CL','PT','OL','PTCL'],
 ['CL','TO','PT','OPLT'],['TC','CL','OP','OTCP'],
 ['PC','LO','LT','PLTC'],['TL','OP','OC','PTCL']
]
export const count=recipes.length
export const dayOf=(date=new Date())=>date.toISOString().slice(0,10)
// Stride five visits all fourteen orders, interleaving tutorial and expert boards.
export const dailyId=day=>Math.floor(Date.parse(day+'T00:00:00Z')/86400000)*5%count
export function order(n){
 const r=recipes[n]
 if(!r) throw Error('Unknown order')
 return {id:n,stack:r.slice(0,3).map(x=>x+'OOOO'),target:r[3],at:1,done:0,steps:0,path:[],base:n%2?'S':'F'}
}
export function turn(s,to){
 if(s.done===4||s.steps===6||![0,1,2,-1].includes(to)||s.at===to)return s
 const next={...s,path:[...s.path,to],stack:[...s.stack],steps:s.steps+1}
 if(to<0)return next
 if(s.stack[s.at][0]===s.target[s.done])next.done++
 next.stack[s.at]=s.stack[s.at].slice(1)
 next.at=to
 return next
}
export function solve(s){
 if(s.done===4)return []
 if(s.steps===6)return null
 let best=null
 for(const d of [0,1,2]){
  if(d===s.at)continue
  const path=solve(turn(s,d))
  if(path && (!best||path.length+1<best.length))best=[d,...path]
 }
 return best
}
export function parseTicket(search,today=dayOf()){
 const q=new URLSearchParams(search)
 const daily=q.has('daily'), bad={id:0,invalid:true}
 if(daily){
  const day=q.get('daily')||today
  if(!/^20\d\d-\d\d-\d\d$/.test(day)||!Number.isFinite(Date.parse(day))||dayOf(new Date(day))!==day||day>today)return bad
  return {day,id:dailyId(day)}
 }
 const val=q.get('order')||'0'
 if(!/^\d{1,2}$/.test(val)||Number(val)>=count)return bad
 const id=Number(val)
 // Keep old single-base links. A detailed ticket must describe a complete run.
 if(!q.has('plate'))return {id,transfer:q.get('cut')===(id===1?'thin':'thick')&&id<2}
 const code=q.get('plate')
 if(!/^[123]+$/.test(code)||!plateSizes.includes(code.length))return bad
 const cuts=Array.from(code,Number), plate=platter(cuts)
 if(id!==plate.id||q.get('cut')!==plate.kind)return bad
 return {id,transfer:true,cuts}
}
// Older shared tickets with three portions remain playable.
export const plateSizes=[3,5,6,7,8,9,10,11,12]
export function platter(cuts){
 const total=cuts.reduce((sum,n)=>sum+n,0)
 const kind=cuts.every(n=>n===1)?'thick':cuts.every(n=>n===2)?'split':cuts.every(n=>n===3)?'thin':'mixed'
 const id=kind==='mixed'?(total<2*cuts.length?3:total===2*cuts.length?4:5):{thick:0,split:2,thin:1}[kind]
 return {total,kind,id}
}
export function transferQuery(cuts){
 const {id,kind}=platter(cuts)
 return '?order='+id+'&cut='+kind+'&plate='+cuts.join('')
}
export function detectLang(languages,timezone,saved,available){
 if(available.includes(saved))return saved
 for(const tag of languages||[]){
  const value=String(tag).split('-')[0].toLowerCase()
  if(available.includes(value))return value
 }
 return ({'Asia/Shanghai':'zh','Asia/Taipei':'zh','Asia/Tokyo':'ja','Europe/Madrid':'es','Europe/Paris':'fr','Europe/Berlin':'de','America/Sao_Paulo':'pt'})[timezone]||'en'
}
