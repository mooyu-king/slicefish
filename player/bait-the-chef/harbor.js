import {fish,cleaver,food,portion,service} from '/actors.js'
import {order,transferQuery,dayOf,platter} from '/rules.js'
import {recorder,streakOf,drawCard} from '/highlights.js'
import {menus,canRing,createRound,drawOpening,advance,aimAt,swing,dodge,ringBell,readMap,invitation,challengeURL,score,faster} from '/hunt.js'
import {fishRenderer} from '/lagoon.js'
import {betterRun,saveClear,rating} from '/voyage.js'
import {levelPicker} from '/atlas.js'

const citrus=`<svg viewBox="0 0 100 98" aria-hidden="true"><ellipse fill="#af5306" cx="50" cy="55" rx="46" ry="39"/><ellipse fill="#ffc518" cx="50" cy="49" rx="46" ry="38"/><g transform="translate(50 44) scale(1 .81)"><circle r="43" fill="#fff8d9"/><circle r="38" fill="#ffdd38"/>${Array.from({length:9},(_,i)=>`<g transform="rotate(${i*40})"><path d="M0 0V-40" stroke="#fff9cf" stroke-width="3"/><path d="M7-32L4-15M13-28L9-18" stroke="#fff08a" stroke-width="3" stroke-linecap="round"/></g>`).join('')}<circle r="6" fill="white"/></g></svg>`
const crate=`<svg viewBox="0 0 138 112" aria-hidden="true"><path d="M22 57Q34-28 108 44" fill="none" stroke="#823614" stroke-width="9"/><path d="M7 29H128L113 95Q69 114 21 95Z" fill="#bb5923" stroke="#642f19" stroke-width="5"/><ellipse fill="#652d23" cx="67" cy="32" rx="60" ry="16"/><path d="M8 33Q69 60 127 33M13 62Q69 84 120 62M20 84Q70 99 116 84" fill="none" stroke="#ffc559" stroke-width="9" stroke-linecap="round"/></svg>`
const bellArt=`<svg viewBox="0 0 90 78" aria-hidden="true"><defs><linearGradient id="brass"><stop stop-color="#a94c0c"/><stop offset=".3" stop-color="#ffda54"/><stop offset=".56" stop-color="#fff7af"/><stop offset=".85" stop-color="#f2a019"/><stop offset="1" stop-color="#8f4919"/></linearGradient></defs><g stroke="#602e10" stroke-width="2.5"><ellipse cx="45" cy="64" rx="40" ry="9" fill="#e48819"/><path d="M6 62V56H84V62Q50 76 6 62" fill="#7f371e"/><path d="M39 22V13Q25 11 33 5Q45 2 56 5Q64 11 51 13V22Z" fill="url(#brass)"/><path d="M9 57V52Q10 22 45 18Q80 21 81 52V57Q45 69 9 57Z" fill="url(#brass)"/></g><path d="M22 42Q28 29 38 28" stroke="white" stroke-width="5" stroke-linecap="round" fill="none"/></svg>`
const clockText=ms=>(ms/1000).toFixed(1)+'s'
// Inline SVG paint servers share a document namespace even when one actor is hidden.
const rig=(markup,key)=>markup.replaceAll('id="','id="'+key+'-').replaceAll('url(#','url(#'+key+'-')
const previewKnife=rig(cleaver,'aim')
const place=(el,p,offset=0)=>{el.style.left=p.x+'%';el.style.top=(p.y+offset)+'%'}

export function harbor({stage,$,ui,tr,beep,message,burst,restore,live,moved}){
 const {read,save,open,close,icon,mini,action,track}=ui
 const quiet=matchMedia('(prefers-reduced-motion: reduce)')
 const canvas=document.createElement('canvas')
 canvas.className='water3d';canvas.setAttribute('aria-hidden','true')
 const fresh=key=>read(key,true)
 const progress=()=>readMap(fresh('bayStars'),fresh)
 let renderer,trip=invitation(location.search),map=progress()
 let blocked=trip.stage>map.open
 if(blocked)trip=invitation('')
 let stageId=trip.stage??map.open,kind=trip.rush?'rush':trip.day?'daily':new URLSearchParams(location.search).has('escape')?'escape':'hunt'
 let s,hand,plates=[],startKey='',feedback='',lastHud='',lastFrame=0,first=null,best=null
 let movie=null,tape,lastEntry,offer
 const down=new Set(),views=new Map()
 const playing=()=>!!s&&!s.outcome&&live()
 const stageName=()=>kind==='rush'?tr('rush')+' · 30s':kind==='daily'?tr('daily')+' · '+(trip.day||dayOf()):kind==='escape'?tr('escape'):tr('levels')+' · '+(stageId+1)+' / '+menus.length
 const status=key=>{if(key!==feedback){message(key);feedback=key}}
 const meta=()=>({mode:kind,table:kind==='hunt'?stageId+1:0,source:trip.rival?'invite':'direct'})
 const readScore=k=>{
  const [misses,time]=String(read(k)||'').split('.').map(Number)
  return Number.isInteger(misses)&&misses>=0&&time>0?{misses,time}:null
 }
 const describe=v=>v.hits!==undefined?v.hits+' '+tr('landed')+' · '+v.misses+' '+tr('missCount'):(v.swings!==undefined?v.swings+' '+tr('knifeCount'):v.misses+' '+tr('missCount'))+' · '+clockText(v.time)
 function choices(select){
  return ['hunt','escape','rush','daily'].map((key,i)=>select(key,tr(key),['blade','fish','normal','daily'][i],kind===key)).join('')
 }
 function pickLevel(i){
  map=progress()
  if(!Number.isInteger(i)||i<0||i>map.open||!menus[i])return false
  choose('hunt');stageId=i
  return true
 }
 const atlas=levelPicker({$,tr,icon,open,close,getMap:()=>map=progress(),start:pickLevel})
 function welcome(){
  s=null;feedback=''
  const date=trip.day||dayOf()
  const record=kind==='daily'?readScore('bay2:'+date):null
  const flag=kind==='hunt'?action('map',stageName(),'flag','voyageFlag'):`<div class="voyageFlag">${icon(kind==='daily'?'daily':kind==='rush'?'normal':'fish')}${stageName()}</div>`
  stage.insertAdjacentHTML('beforeend',flag)
  if(kind==='daily'&&date===dayOf()){
   const log=streakOf(read('daysCleared'),date)
   stage.insertAdjacentHTML('beforeend',`<div class="week"><strong>${tr('streak')} · ${log.count}</strong><div>${log.days.map(on=>'<i class="'+(on?'filled':'')+'"></i>').join('')}</div></div>`)
  }
  if(blocked)message('unlock',' · '+(map.open+1))
  else if(trip.rival)message('rival',' · '+describe(trip.rival))
  else if(record)message('best',describe(record))
  else if(kind==='escape')message('steal')
  else if(kind==='rush')message('rushGoal')
  else if(kind==='daily')message('dailyGoal')
  else message('intro',` · ${icon('fish')} ${menus[stageId].goal} · <b class="starGoal">★★★</b> ≤ ${menus[stageId].par} ${icon('blade')}`)
  for(const key of ['classic','daily']){
   const link=document.querySelector('[data-tab='+key+']')
   if((kind==='daily')===(key==='daily'))link.setAttribute('aria-current','page')
   else link.removeAttribute('aria-current')
  }
 }
 function choose(id){
  kind=id;trip=invitation('');offer=undefined;blocked=false
  if(stageId>map.open)stageId=map.open
  history.replaceState(null,'','/player/slice-fish'+(id==='daily'?'/?daily':id==='escape'?'/?escape':id==='rush'?'/?rush':'/'))
 }
 function start(){
  if(blocked)choose('hunt')
  if(kind==='daily'&&!new URLSearchParams(location.search).get('daily'))trip.day=dayOf()
  const day=kind==='daily'?trip.day||dayOf():''
  if(day||trip.seed!==undefined||kind==='escape'){
   s=createRound(stageId,trip.seed??Math.floor(Math.random()*4294967296),day,kind==='escape',kind==='rush')
  }else{
   const pick=offer??drawOpening(stageId,kind==='rush',lastEntry)
   s=pick.round;lastEntry=pick.opening
  }
  offer=undefined
  if(day&&day===dayOf()){
   const log=streakOf(read('daysPlayed'),day)
   track('Daily Play',{attempt:log.done?'retry':'first',yesterday:log.yesterday?'yes':'no'})
   if(!log.done)save('daysPlayed',log.value)
  }
  startKey=s.day?'bay2:'+s.day:''
  plates=[];hand=null;lastHud='';feedback='';lastFrame=0
  down.clear()
  tape=recorder()
  mountBoard()
  if(s.escape)status('steal')
 }
 function mountBoard(){
  views.clear()
  lastHud=''
  stage.classList.add('harbor')
  stage.classList.toggle('stealing',s.escape)
  stage.setAttribute('role','application')
  stage.innerHTML=`<div class="current" hidden><i></i><i></i><i></i></div><div class="marks"></div><div class="tideProps"></div><div class="shadows"></div><div class="meeting" hidden></div><div class="sprites"></div>
  <div class="aimPoint" hidden><i></i></div><div class="hoverKnife" hidden>${previewKnife}</div>
  <div class="chaseScore"></div><div class="meter"><i></i></div><div class="dropCancel" hidden>${icon('close')}</div>
  ${s.escape?'':`<button data-act="bell" class="bell">${bellArt}<small>B</small></button>`}`
  if(renderer===undefined){
   try{renderer=fishRenderer(canvas)}catch{renderer=null}
   canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();renderer=null})
   canvas.addEventListener('webglcontextrestored',()=>{renderer=fishRenderer(canvas)})
  }
  if(renderer)$('.sprites').before(canvas)
  $('.tideProps').innerHTML=s.fruit.map(f=>`<div class="prop ${f.kind}">${f.kind==='tomato'?food('T'):f.kind==='basket'?crate:citrus}</div>`).join('')
  labels()
 }
 function labels(){
  stage.setAttribute('aria-label',tr(s.escape?'escapeHelp':s.rush?'rushHelp':'chefHelp'))
  if($('.bell'))$('.bell').setAttribute('aria-label',tr('bell'))
  lastHud=''
 }
 function paintFish(s){
  const useGPU=renderer&&renderer(s,quiet.matches)
  canvas.hidden=!useGPU
  for(const [id,node] of views)if(!s.fish.some(f=>f.id===id)){
   node.body.remove();node.shadow.remove();views.delete(id)
  }
  for(const f of s.fish){
   if(!views.has(f.id)){
    const shadow=document.createElement('div'),body=document.createElement('div')
    shadow.className='wake';body.className='swimmer'
    body.dataset.species=f.type
    body.innerHTML='<div class="backup"></div>'+(s.escape?'<i hidden>'+citrus+'</i>':'')+'<b></b>'
    $('.shadows').append(shadow);$('.sprites').append(body);views.set(f.id,{shadow,body})
   }
   const {shadow,body}=views.get(f.id)
   const fallback=body.firstElementChild
   if(!useGPU&&!fallback.children.length)fallback.innerHTML=rig(fish(f.type%3,s.escape),'actor'+f.id)
   fallback.hidden=!!useGPU
   const phase=f.phase
   body.dataset.pose=f.pose
   body.dataset.phase=phase
   place(shadow,f,6);place(body,f,-f.z)
   shadow.style.transform=`translate(-50%,-50%) scale(${1-f.z*.022})`
   shadow.style.opacity=String(1-f.z*.026)
   const sliding=phase==='rest'&&Math.abs(f.drift)>8.4&&f.end-s.now>100
   shadow.classList.toggle('slideLeft',sliding&&f.drift<0)
   shadow.classList.toggle('slideRight',sliding&&f.drift>0)
   shadow.classList.toggle('guide',!s.escape&&phase==='rest'&&s.stage===0&&!s.day&&s.hits<2)
   fallback.style.transform=`scaleX(${-f.face}) rotate(${quiet.matches?0:Math.sin(s.now*.008)*6-f.z*1.2}deg)`
   if(s.escape){
    const cargo=body.children[1]
    cargo.hidden=!s.carrying
    cargo.style.left=f.face>0?'81%':'-7%'
   }
   const expression=phase==='float'?'z Z':f.pose==='cheer'?'★':f.pose==='smirk'?'~':phase==='bluff'?'?!':phase==='coil'?(f.face>0?'➜':'⬅'):phase==='watch'||f.tease>s.now?'!':''
   if(body.lastElementChild.textContent!==expression)body.lastElementChild.textContent=expression
  }
 }
 function hud(s){
  const ribbon=$('.current')
  ribbon.hidden=!s.tide
  ribbon.classList.toggle('west',s.tide<0)
  const left=Math.ceil(s.plan.seconds-(s.completed||s.now)/1000)
  const stamp=[left,s.hits,s.swings,s.doubles,s.lives,s.dodges,s.deliveries,s.misses,s.bells].join('_')
  if(lastHud!==stamp){
   const pills=s.escape?[[icon('heart'),s.lives],[icon('fish'),s.dodges],[icon('lemon'),s.deliveries]]:
    !s.day&&!s.rush?[[icon('fish'),s.hits+' / '+s.goal],[icon('blade'),s.swings],[icon('timer'),Math.max(0,left)]]:
    [[icon('fish'),s.rush?s.hits:s.hits+' / '+s.goal],[icon('close'),s.rush?s.misses+' / 3':s.misses],[icon('timer'),Math.max(0,left)]]
   const campaign=!s.day&&!s.rush&&!s.escape
   $('.chaseScore').innerHTML=(campaign?`<strong class="levelTag">${icon('flag')}${s.stage+1}</strong>`:'')+pills.map(([img,num],i)=>`<strong class="pill${i}">${img}<span>${num}</span></strong>`).join('')
   if(campaign){
    const badge=$('.pill1')
    const tier=rating(s.plan,s.swings)
    badge.querySelector('span').innerHTML=`${s.swings} · <i>${'★'.repeat(tier)}</i>${tier===1?'':' ≤ '+(tier===3?s.plan.par:s.plan.two)}`
    badge.setAttribute('aria-label',s.swings+' '+tr('knifeCount')+' · '+tr('stars')+' '+tier)
    const bell=$('.bell')
    bell.querySelector('small').textContent=String(s.bells)
    bell.classList.add('counted')
    bell.setAttribute('aria-label',tr('bell')+' · '+s.bells)
   }
   lastHud=stamp
  }
  const meter=$('.meter i')
  const fill=s.escape?s.stamina/100:1-(s.completed||s.now)/(s.plan.seconds*1000)
  meter.style.transform='scaleX('+Math.max(0,fill)+')'
  meter.classList.toggle('low',fill<.3)
  const key=$('.bell')
  if(key){
   key.disabled=!!movie||!canRing(s)
   key.classList.toggle('lit',s.fish.length===2&&s.bells>0)
  }
  const circle=$('.meeting')
  const spot=s.threat||s.bellSpot
  circle.hidden=!spot||spot.end<s.now
  if(!circle.hidden){
   circle.className='meeting '+(spot.phase||'lure')
   place(circle,spot)
   circle.style.setProperty('--phase',String((spot.end-s.now)/(spot.end-(spot.at??spot.end-840))))
  }
  const aim=$('.aimPoint')
  aim.hidden=!(s.aiming||s.blade||hand)
  const p=s.blade||s.aim
  place(aim,p)
  aim.classList.toggle('cool',s.locked>s.now)
  const knife=$('.hoverKnife')
  knife.hidden=s.escape?false:(aim.hidden||!s.blade&&s.locked>s.now)
  const anchor=s.threat||p
  place(knife,anchor)
  knife.classList.toggle('mirror',anchor.x>69)
  knife.classList.toggle('lower',!!s.blade||s.threat?.phase==='marked')
  if(s.threat?.phase==='impact')knife.hidden=true
  for(const [i,f] of s.fruit.entries()){
   const el=$('.tideProps').children[i]
   el.hidden=s.carrying&&i===0
   el.classList.toggle('sliced',f.cut)
   el.classList.toggle('goal',s.escape&&i===Number(s.carrying))
   place(el,f)
  }
 }
 function trail(e,style){
  const el=document.createElement('i')
  const splash=style==='splashRing'
  el.className=style;place(el,e,splash?6:0)
  const layer=splash?$('.shadows'):stage
  layer.append(el);setTimeout(()=>el.remove(),600)
 }
 function processEvents(){
  for(const e of s.events){
   const {kind:k,x,y}=e
   if(k==='splash'){
    trail(e,'splashRing')
    if(!s.escape&&['watch','early','feint','bounce','missed','slipped','faint','surge'].includes(feedback))status('intro')
   }else if(k==='caught')trail(e,'catchFlash')
   else if(k==='single'||k==='double'){
    burst(x,y,true,k==='double'?'×2':'+1')
    beep(true,k==='double'?6:2);status(k)
   }else if(['early','missed','slipped','chop','refill'].includes(k)){
    const marks=$('.marks')
    if(marks.children.length>9)marks.firstElementChild.remove()
    const scar=document.createElement('i')
    scar.style.cssText=`left:${x}%;top:${y}%;transform:translate(-50%,-50%) rotate(-16deg)`
    marks.append(scar);burst(x,y,k==='refill',k==='refill'?'+1':'×');beep(k==='refill');status(k)
   }else if(k==='surge'&&s.fish.length===2&&s.bells){status('pair')
   }else if(k==='safe'||k==='ouch'){
    burst(x,y,k==='safe',k==='safe'?'+1':'−1')
    beep(k==='safe',2);status(k)
   }else{
    if(k==='ring'||k==='meet')beep(true,8)
    if(k==='stolen'||k==='delivered')beep(true,4)
    status(k)
   }
  }
  s.events.length=0
 }
 function aimFromPointer(ev,hover=false){
  const box=stage.getBoundingClientRect()
  const lift=hand?.touch&&hand.drag?Math.min(42,box.height*.16):0
  const x=(ev.clientX-box.left)*100/box.width,y=(ev.clientY-box.top-lift)*100/box.height
  if(hand){
   hand.cancel=x<0||x>100||ev.clientY<box.top||ev.clientY>box.bottom||hand.drag&&ev.clientY>=box.bottom-box.height*.10
   const cancel=$('.dropCancel')
   cancel.hidden=!hand.drag;cancel.classList.toggle('hot',hand.cancel)
  }
  aimAt(s,{x,y},hover||!hand?.touch||hand.drag)
 }
 function stopInput(){
  hand=null;down.clear()
  if(s)s.aiming=false
  if($('.dropCancel'))$('.dropCancel').hidden=true
 }
 function act(){
  if(s.escape?dodge(s):swing(s))moved()
 }
 stage.addEventListener('pointerdown',ev=>{
  if(!playing()||!ev.isPrimary||ev.button!==0||ev.target.closest('button'))return
  stage.focus({preventScroll:true})
  hand={id:ev.pointerId,start:s.now,x:ev.clientX,y:ev.clientY,touch:ev.pointerType!=='mouse',cancel:false,drag:false}
  stage.setPointerCapture?.(ev.pointerId)
  aimFromPointer(ev)
 })
 stage.addEventListener('pointermove',ev=>{
  if(!playing()||!ev.isPrimary||ev.target.closest('button'))return
  if(hand&&Math.hypot(ev.clientX-hand.x,ev.clientY-hand.y)>8)hand.drag=true
  if(hand||ev.pointerType==='mouse')aimFromPointer(ev,!hand)
 })
 stage.addEventListener('pointerup',ev=>{
  if(!playing()||ev.pointerId!==hand?.id)return
  aimFromPointer(ev)
  const {cancel,touch}=hand
  stopInput()
  if(!cancel){
   act()
   s.aiming=!touch
  }
 })
 stage.addEventListener('pointercancel',stopInput)
 stage.addEventListener('lostpointercapture',e=>{if(hand?.id===e.pointerId)stopInput()})
 stage.addEventListener('pointerleave',()=>{if(s&&!hand)s.aiming=false})
 const directions={arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0],arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1]}
 function step(dir,distance){
  aimAt(s,{x:s.aim.x+dir[0]*distance,y:s.aim.y+dir[1]*distance*16/9})
 }
 function key(k,e){
  if(!playing()||hand)return
  if(directions[k]){
   e.preventDefault()
   if(!e.repeat){down.add(k);step(directions[k],2.7)}
  }else if(k==='b'&&!e.repeat)ringBell(s)
  else if(k===' '&&!e.target.closest?.('button,a')){
   e.preventDefault()
   if(!e.repeat)act()
  }
 }
 document.addEventListener('keyup',e=>down.delete(e.key.toLowerCase()))
 window.addEventListener('blur',stopInput)
 function frame(clock){
  if(hand&&!hand.drag&&s.now-hand.start>200){
   hand.drag=true
   aimFromPointer({clientX:hand.x,clientY:hand.y})
  }
  const dt=Math.min(48,clock-lastFrame)
  for(const k of down)step(directions[k],dt*.061)
  lastFrame=clock;advance(s,clock)
  tape.record(s);processEvents()
  paintFish(s);hud(s)
  return s.outcome
 }
 function cancelReplay(){
  if(!movie)return
  cancelAnimationFrame(movie.id)
  movie=null
 }
 function playReplay(){
  const frames=tape.clip()
  if(!frames.length)return
  const start=performance.now(),base=frames[0].now
  const duration=Math.max(700,frames.at(-1).now-base+360)
  movie={id:0}
  stage.className='stage board harbor playback'
  mountBoard()
  stage.insertAdjacentHTML('beforeend',`<button class="filmStop" data-act="stopFilm">${icon('close')}${tr('replay')} · ½×</button>`)
  $('.filmStop').focus({preventScroll:true})
  $('[data-act=replay]').hidden=true
  message('replay')
  track('Highlight Played',meta())
  let index=-1
  function draw(clock){
   if(!movie)return
   const elapsed=(clock-start)*.5
   if(elapsed>=duration){restore();return}
   let changed=false
   while(index+1<frames.length&&frames[index+1].now<=base+elapsed){
    const part=frames[++index]
    changed=true
    for(const e of part.events){
     if(e.kind==='splash')trail(e,'splashRing')
     if(e.kind==='caught')trail(e,'catchFlash')
     const label={single:'+1',double:'×2',early:'×',missed:'×',slipped:'×',chop:'×',refill:'+1',safe:'+1',ouch:'−1',delivered:'+5'}[e.kind]
     if(label)burst(e.x,e.y,!['×','−1'].includes(label),label,e.kind!=='delivered')
    }
   }
   if(changed){paintFish(frames[index]);hud(frames[index])}
   movie.id=requestAnimationFrame(draw)
  }
  draw(start)
 }
 function finish(activity){
  stopInput()
  if(s.rush){
   best=Math.max(Number(read('rushHigh'))||0,s.hits)
   save('rushHigh',String(best))
  }else if(s.escape){
   const saved=Number(read('lemonRun'))||0
   const points=s.dodges+s.deliveries*5
   best=Math.max(saved,points);save('lemonRun',String(best))
  }else if(s.day){
   best=readScore(startKey)
   const final=score(s)
   const k='opening2:'+s.day
   if(s.day===dayOf()&&s.outcome==='clear'){
    const log=streakOf(read('daysCleared'),s.day)
    if(!log.done)save('daysCleared',log.value)
   }
   if(!read(k))save(k,s.outcome==='clear'?final.misses+'.'+final.time:'timeout')
   first=readScore(k)
   if(s.outcome==='clear'&&faster(final,best)){
    best=final;save(startKey,final.misses+'.'+final.time)
   }
  }else{
   map=saveClear(fresh,save,s)
   best=map.records[stageId]
  }
  if(s.outcome==='clear')plates=Array(s.goal).fill(1)
  track('Game End',{...meta(),...activity,result:s.outcome,stars:score(s).stars,hits:s.hits,misses:s.misses,swings:s.swings,doubles:s.doubles,dodges:s.dodges,lemons:s.deliveries})
 }
 function plateNote(){
  const dish=order(platter(plates).id)
  message('order',(dish.id+1)+' · '+[...dish.target].map(tr).join(' → '))
 }
 function kitchen(){
  const result=platter(plates)
  const buttons=plates.map((n,i)=>`<button data-fillet="${i}" aria-label="${i+1} · ${tr('pieces')} ${n}">${portion(n)}<b>${n}</b></button>`).join('')
  return `<p>${tr('prepHelp')}</p><div class="fillets">${buttons}</div><div class="foodLabel">${tr(result.kind)} · ${result.total} ${tr('pieces')} · ${tr('order')} ${result.id+1}</div><div class="modal-actions">${action('close',tr('back'),'left','button secondary')}${action('servePlate',tr('make'),'burger')}</div>`
 }
 function updatePlate(){
  const dish=$('.dish')
  const total=platter(plates).total
  const detail=`<small class="caughtCount">${icon('fish')}${s.hits} / ${s.goal}</small>`
  const formula=plates.length<=7?plates.join('+')+' = ':icon('fish')+s.goal+' → '
  dish.innerHTML=detail+service(plates)+`<div class="sum">${formula}<b>${total} ${tr('pieces')}</b></div>`
 }
 function performanceNote(){
  return s.doubles?s.doubles+' × '+tr('double'):tr('accuracy')+' '+Math.round(100*(s.swings-s.misses)/Math.max(1,s.swings))+'%'
 }
 function huntTicket(win,champion,stars){
  const high=map.stars[stageId]
  // A higher legacy star rating has no reliable knife count attached.
  const dated=best&&rating(s.plan,best.swings)===high
  const record=high?`<small class="personal">${tr('best')} <b>★${high}</b> ${dated?icon('blade')+best.swings+' · '+clockText(best.time):''}</small>`:''
  const name=champion?tr('champion'):tr('level')+' '+(stageId+1)+' '+icon('tick')
  return `${win?stars:''}<h2>${win?name:tr('clock')+' · '+(stageId+1)}</h2>
   <strong>${icon('blade')}${s.swings} ${tr('knifeCount')} · ${win?clockText(s.completed):icon('fish')+s.hits+'/'+s.goal}</strong>
   <small class="starLimits">★★★ ≤ ${s.plan.par} · ★★ ≤ ${s.plan.two} ${icon('blade')}</small>${record}`
 }
 function result(){
  const win=s.outcome==='clear',last=stageId===menus.length-1
  const onward=win&&!s.day&&!last&&stageId<map.open
  const comparable=trip.rival&&win
  const cfg=score(s),ready=win&&tr(onward?'advance':'again')
  const again=action('again',tr('again'),'retry')
  const share=action('share',tr('share'),'share','button secondary')
  const fork=action('prepare',tr('prep'),'blade','button secondary')
  const buttons=win?(onward?mini('again',tr('again'),'retry'):mini('share',tr('share'),'share'))+fork+
   action(onward?'advance':'again',ready,onward?'right':'retry'):share+again
  const stars=`<div class="rating" role="img" aria-label="${tr('stars')} ${cfg.stars} / 3">${[1,2,3].map(n=>`<span class="${n<=cfg.stars?'earned':''}">${icon('star')}</span>`).join('')}</div>`
  const champion=last&&!s.day
  const title=s.escape?tr('escape'):win?tr(champion?'champion':s.doubles?'double':'winBay'):tr('clock')
  const stat=`<strong>${icon('blade')}${s.swings} ${tr('knifeCount')} · ${s.misses} ${tr('missCount')}</strong>`
  const badge=`${tr('first')} ${first?first.misses+'× / '+clockText(first.time):'—'}`
  const note=win&&s.day?`<small>${icon('timer')}${clockText(cfg.time)} · ${badge}</small><small class="personal">${tr('best')} ${best.misses} ${tr('missCount')} · ${clockText(best.time)}</small>`:''
  const hunt=!s.rush&&!s.day&&!s.escape
  const ticket=s.rush?`<h2>${tr('rush')}</h2><strong>${icon('fish')}${s.hits} · ${tr('best')} ${best}</strong>${stat}<small>${clockText(s.now)} · ${performanceNote()}</small>`:s.escape?`<h2>${title}</h2><strong>${icon('fish')}${s.dodges} + ${icon('lemon')}${s.deliveries} × 5</strong><small>${tr('points')} ${s.dodges+s.deliveries*5} · ${tr('best')} ${best}</small>`:
   hunt?huntTicket(win,champion,stars):`${win?stars:`<strong>${icon('fish')}${s.hits} / ${s.goal}</strong>`}<h2>${title}</h2>${stat}${note}`
  const dish=win?'':s.rush?fish(2):s.hits?service(Array(s.hits).fill(1)):fish(s.escape?0:1,s.escape)
  stage.innerHTML=`<div class="receipt banquet voyageEnd ${hunt?'levelEnd':''} ${win?'success':'lost'}">
   <div class="dish">${dish}</div><div class="ticket">${ticket}</div>
   <div class="result-actions ${win?'trio':''}">${buttons}</div></div>`
  if(win){
   updatePlate()
   const better=trip.rival?.swings===undefined?faster:betterRun
   if(comparable)message(better(cfg,trip.rival)?'ahead':better(trip.rival,cfg)?'rival':'tie',describe(trip.rival))
   else if(s.day&&s.day===dayOf())message('streak',' · '+streakOf(read('daysCleared'),s.day).count)
   else if(s.day)message('dailyGoal')
   else if(cfg.stars<3&&ui.persistent()){
    const gap=s.swings-(cfg.stars===2?s.plan.par:s.plan.two)
    message('improve',' · −'+gap+' '+icon('blade')+' → '+'★'.repeat(cfg.stars+1))
   }else message(champion?'champion':'winBay',' · '+s.misses+' '+tr('missCount')+(s.doubles?' · '+s.doubles+' × '+tr('double'):'')+(!ui.persistent()?' · '+tr('local'):''))
  }else if(s.rush&&trip.rival){
   const delta=s.hits-trip.rival.hits||trip.rival.misses-s.misses
   message(delta>0?'ahead':delta<0?'rival':'tie',describe(trip.rival))
  }else message(s.escape?'steal':s.rush?'rushGoal':'intro')
 }
 function command(el,mode){
  const id=el.dataset.act
  if((mode==='menu'||mode==='result')&&kind==='hunt'){
   if(id==='map'){
    if(movie)restore()
    atlas.show(stageId);return 'done'
   }
   if(el.closest('.atlas'))return atlas.command(el)
  }
  if(mode==='menu'){
   if(['hunt','daily','escape','rush'].includes(id)){choose(id);return 'menu'}
  }
  if(mode==='catch'&&id==='bell'&&playing()){
   ringBell(s);stage.focus({preventScroll:true});return 'done'
  }
  if(mode!=='result')return
  if(id==='stopFilm'||movie&&id==='share'){restore();if(id==='stopFilm')return 'done'}
  if(id==='replay'){playReplay();return 'done'}
  if(id==='menu'&&kind==='hunt'){choose('hunt');stageId=map.open}
  if(s.outcome!=='clear')return
  if(id==='advance'&&!s.day&&stageId<map.open){choose('hunt');stageId++;return 'next'}
  if(id==='prepare'){
   open('prep',tr('prep'),'<div class="prepEditor">'+kitchen()+'</div>');return 'done'
  }
  if(el.dataset.fillet!==undefined){
   const i=Number(el.dataset.fillet)
   plates[i]=plates[i]%3+1
   beep(true,plates[i]);updatePlate();plateNote()
   $('.prepEditor').innerHTML=kitchen()
   $('[data-fillet="'+i+'"]').focus({preventScroll:true})
   return 'done'
  }
  if(id==='servePlate'){
   track('Plate Sent',{cut:platter(plates).kind})
   window.open('/sandwich-game/'+transferQuery(plates),'_blank','noopener,noreferrer')
   return 'done'
  }
 }
 function share(){
  let url='/',label=stageName(),render=null
  if(kind==='escape')url='/?escape'
  else if(s)url=challengeURL(s)
  else if(kind==='daily')url='/?daily='+(trip.day||dayOf())
  else {
   const seed=trip.seed??(offer??=drawOpening(stageId,kind==='rush',lastEntry)).round.initial
   url=kind==='rush'?'/?rush='+seed:'/?table='+(stageId+1)+'.'+seed
  }
  if(s?.outcome){
   const value=score(s)
   const heading=s.escape?(s.dodges+s.deliveries*5)+' '+tr('points'):s.hits+' '+tr('landed')
   const stats=s.escape?s.deliveries+' × 5 + '+s.dodges:s.swings+' '+tr('knifeCount')+' · '+s.misses+' '+tr('missCount')
   const detail=clockText(value.time)+(s.escape?'':' · '+performanceNote())
   const card={label,heading,score:stats,detail,caption:tr('challenge'),stars:value.stars,theme:'classic'}
   render=canvas=>drawCard(canvas,card)
   label+=' · '+heading+' · '+stats+' · '+clockText(value.time)
   track('Challenge Opened',meta())
  }
  ui.share('https://slicefish.com'+url,'SliceFish · '+label,render)
 }
 return {meta,choices,welcome,start,frame,finish,result,labels,stopInput,command,key,share,cancelReplay,pickLevel,openLevel:()=>progress().open+1,
  replaying:()=>!!movie,help:()=>kind==='escape'?'escapeHelp':kind==='rush'?'rushHelp':'chefHelp'}
}
