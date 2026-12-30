import {fish,cleaver,food,portion,service} from './actors.js'
import {order,transferQuery,dayOf,platter} from './rules.js'
import {menus,createRound,advance,aimAt,swing,dodge,ringBell,readMap,invitation,challengeURL,score,faster} from './hunt.js'
import {fishRenderer} from './lagoon.js'

const citrus=`<svg viewBox="0 0 100 98" aria-hidden="true"><ellipse fill="#af5306" cx="50" cy="55" rx="46" ry="39"/><ellipse fill="#ffc518" cx="50" cy="49" rx="46" ry="38"/><g transform="translate(50 44) scale(1 .81)"><circle r="43" fill="#fff8d9"/><circle r="38" fill="#ffdd38"/>${Array.from({length:9},(_,i)=>`<g transform="rotate(${i*40})"><path d="M0 0V-40" stroke="#fff9cf" stroke-width="3"/><path d="M7-32L4-15M13-28L9-18" stroke="#fff08a" stroke-width="3" stroke-linecap="round"/></g>`).join('')}<circle r="6" fill="white"/></g></svg>`
const crate=`<svg viewBox="0 0 138 112" aria-hidden="true"><path d="M22 57Q34-28 108 44" fill="none" stroke="#823614" stroke-width="9"/><path d="M7 29H128L113 95Q69 114 21 95Z" fill="#bb5923" stroke="#642f19" stroke-width="5"/><ellipse fill="#652d23" cx="67" cy="32" rx="60" ry="16"/><path d="M8 33Q69 60 127 33M13 62Q69 84 120 62M20 84Q70 99 116 84" fill="none" stroke="#ffc559" stroke-width="9" stroke-linecap="round"/></svg>`
const bellArt=`<svg viewBox="0 0 90 78" aria-hidden="true"><defs><linearGradient id="brass"><stop stop-color="#a94c0c"/><stop offset=".3" stop-color="#ffda54"/><stop offset=".56" stop-color="#fff7af"/><stop offset=".85" stop-color="#f2a019"/><stop offset="1" stop-color="#8f4919"/></linearGradient></defs><g stroke="#602e10" stroke-width="2.5"><ellipse cx="45" cy="64" rx="40" ry="9" fill="#e48819"/><path d="M6 62V56H84V62Q50 76 6 62" fill="#7f371e"/><path d="M39 22V13Q25 11 33 5Q45 2 56 5Q64 11 51 13V22Z" fill="url(#brass)"/><path d="M9 57V52Q10 22 45 18Q80 21 81 52V57Q45 69 9 57Z" fill="url(#brass)"/></g><path d="M22 42Q28 29 38 28" stroke="white" stroke-width="5" stroke-linecap="round" fill="none"/></svg>`
const clockText=ms=>(ms/1000).toFixed(1)+'s'
// Inline SVG paint servers share a document namespace even when one actor is hidden.
const rig=(markup,key)=>markup.replaceAll('id="','id="'+key+'-').replaceAll('url(#','url(#'+key+'-')
const previewKnife=rig(cleaver,'aim')
const place=(el,p,offset=0)=>{el.style.left=p.x+'%';el.style.top=(p.y+offset)+'%'}

export function harbor({stage,$,ui,tr,beep,message,burst,live}){
 const {read,save,open,close,icon,mini,action,track}=ui
 const quiet=matchMedia('(prefers-reduced-motion: reduce)')
 const canvas=document.createElement('canvas')
 canvas.className='water3d';canvas.setAttribute('aria-hidden','true')
 let renderer,trip=invitation(location.search),map=readMap(read('bayStars'))
 let stageId=trip.stage??map.open,kind=trip.day?'daily':new URLSearchParams(location.search).has('escape')?'escape':'hunt'
 let s,hand,plates=[],startKey='',feedback='',lastHud='',lastFrame=0,first=null,best=null
 const down=new Set(),views=new Map()
 const playing=()=>!!s&&!s.outcome&&live()
 const stageName=()=>kind==='daily'?tr('daily')+' · '+(trip.day||dayOf()):kind==='escape'?tr('escape'):tr(menus[stageId].name)+' · '+(stageId+1)+' / '+menus.length
 const status=key=>{if(key!==feedback){message(key);feedback=key}}
 const meta=()=>({mode:kind,table:kind==='hunt'?stageId+1:0,source:trip.rival?'invite':'direct'})
 const readScore=k=>{
  const [misses,time]=String(read(k)||'').split('.').map(Number)
  return Number.isInteger(misses)&&misses>=0&&time>0?{misses,time}:null
 }
 const describe=v=>v.misses+' '+tr('missCount')+' · '+clockText(v.time)
 function choices(select){
  return ['hunt','escape','daily'].map((key,i)=>select(key,tr(key),['blade','fish','daily'][i],kind===key)).join('')
 }
 function showMap(){
  const entries=menus.map((menu,i)=>`<button data-table="${i}" ${i>map.open?'disabled':''} aria-pressed="${i===stageId}"><b>${i+1}</b><span>${tr(menu.name)}</span><small>${map.stars[i]?icon('star')+map.stars[i]:icon(i>map.open?'lock':'play')}</small></button>`).join('')
  open('map',tr('hunt'),'<div class="ports">'+entries+'</div>')
 }
 function welcome(){
  s=null;feedback=''
  const date=trip.day||dayOf()
  const record=kind==='daily'?readScore('bay:'+date):null
  const flag=kind==='hunt'?action('map',stageName(),'flag','voyageFlag'):`<div class="voyageFlag">${icon(kind==='daily'?'daily':'fish')}${stageName()}</div>`
  stage.insertAdjacentHTML('beforeend',flag)
  if(trip.rival)message('rival',' · '+describe(trip.rival))
  else if(record)message('best',describe(record))
  else if(kind==='escape')message('steal')
  else if(kind==='daily')message('dailyGoal')
  else message('intro',' · '+icon('fish')+' '+menus[stageId].waves.join('').length)
  for(const key of ['classic','daily']){
   const link=document.querySelector('[data-tab='+key+']')
   if((kind==='daily')===(key==='daily'))link.setAttribute('aria-current','page')
   else link.removeAttribute('aria-current')
  }
 }
 function choose(id){
  kind=id;trip=invitation('')
  if(stageId>map.open)stageId=map.open
  history.replaceState(null,'',id==='daily'?'/?daily':id==='escape'?'/?escape':'/')
 }
 function start(){
  if(kind==='daily'&&!new URLSearchParams(location.search).get('daily'))trip.day=dayOf()
  s=createRound(stageId,trip.seed??Math.floor(Math.random()*4294967296),kind==='daily'?trip.day||dayOf():'',kind==='escape')
  startKey=s.day?'bay:'+s.day:'bayBest:'+stageId
  plates=[];hand=null;lastHud='';feedback='';lastFrame=0
  views.clear();down.clear()
  stage.classList.add('harbor')
  stage.classList.toggle('stealing',s.escape)
  stage.setAttribute('role','application')
  stage.innerHTML=`<div class="marks"></div><div class="tideProps"></div><div class="shadows"></div><div class="meeting" hidden></div><div class="sprites"></div>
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
  if(s.escape)status('steal')
  labels()
 }
 function labels(){
  stage.setAttribute('aria-label',tr(s.escape?'escapeHelp':'chefHelp'))
  if($('.bell'))$('.bell').setAttribute('aria-label',tr('bell'))
  lastHud=''
 }
 function paintFish(){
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
   body.dataset.phase=phase
   place(shadow,f,6);place(body,f,-f.z)
   shadow.style.transform=`translate(-50%,-50%) scale(${1-f.z*.022})`
   shadow.style.opacity=String(1-f.z*.026)
   shadow.classList.toggle('guide',!s.escape&&phase==='rest'&&s.stage===0&&!s.day&&s.hits<2)
   fallback.style.transform=`scaleX(${-f.face}) rotate(${quiet.matches?0:Math.sin(s.now*.008)*6-f.z*1.2}deg)`
   if(s.escape){
    const cargo=body.children[1]
    cargo.hidden=!s.carrying
    cargo.style.left=f.face>0?'81%':'-7%'
   }
   const expression=phase==='bluff'?'?!':phase==='coil'?(f.face>0?'➜':'⬅'):phase==='watch'||f.tease>s.now?'!':''
   if(body.lastElementChild.textContent!==expression)body.lastElementChild.textContent=expression
  }
 }
 function hud(){
  const left=Math.ceil(s.plan.seconds-(s.completed||s.now)/1000)
  const stamp=[left,s.hits,s.doubles,s.lives,s.dodges,s.deliveries,s.misses,s.bells].join('_')
  if(lastHud!==stamp){
   const pills=s.escape?[[icon('heart'),s.lives],[icon('fish'),s.dodges],[icon('lemon'),s.deliveries]]:
    [[icon('fish'),s.hits+' / '+s.goal],[icon('close'),s.misses],[icon('timer'),Math.max(0,left)]]
   $('.chaseScore').innerHTML=pills.map(([img,num],i)=>`<strong class="pill${i}">${img}<span>${num}</span></strong>`).join('')
   lastHud=stamp
  }
  const meter=$('.meter i')
  const fill=s.escape?s.stamina/100:1-(s.completed||s.now)/(s.plan.seconds*1000)
  meter.style.transform='scaleX('+Math.max(0,fill)+')'
  meter.classList.toggle('low',fill<.3)
  const key=$('.bell')
  if(key){
   key.disabled=!s.bells||!!s.blade||!s.fish.length||s.fish.some(f=>f.x<9||f.x>91)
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
    if(!s.escape&&['watch','early','feint','bounce','missed'].includes(feedback))status('intro')
   }else if(k==='caught')trail(e,'catchFlash')
   else if(k==='single'||k==='double'){
    burst(x,y,true,k==='double'?'×2':'+1')
    beep(true,k==='double'?6:2);status(k)
   }else if(['early','missed','chop'].includes(k)){
    const marks=$('.marks')
    if(marks.children.length>9)marks.firstElementChild.remove()
    const scar=document.createElement('i')
    scar.style.cssText=`left:${x}%;top:${y}%;transform:translate(-50%,-50%) rotate(-16deg)`
    marks.append(scar);burst(x,y,false,'×');beep(false);status(k)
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
   if(s.escape)dodge(s)
   else swing(s)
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
   if(!e.repeat){
    if(s.escape)dodge(s)
    else swing(s)
   }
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
  processEvents()
  paintFish();hud()
  return s.outcome
 }
 function finish(){
  stopInput()
  if(s.escape){
   const saved=Number(read('lemonRun'))||0
   const points=s.dodges+s.deliveries*5
   best=Math.max(saved,points);save('lemonRun',String(best))
  }else{
   best=readScore(startKey)
   const final=score(s)
   if(s.day){
    const k='opening:'+s.day
    if(!read(k))save(k,s.outcome==='clear'?final.misses+'.'+final.time:'timeout')
    first=readScore(k)
   }
   if(s.outcome==='clear'){
    if(faster(final,best)){
     best=final;save(startKey,final.misses+'.'+final.time)
    }
    if(!s.day&&trip.stage===undefined){
     map.stars[stageId]=Math.max(map.stars[stageId],final.stars)
     const value=map.stars.join('')
     save('bayStars',value);map=readMap(value)
    }
    plates=Array(s.goal).fill(1)
   }
  }
  track('Game End',{...meta(),result:s.outcome,misses:s.misses,swings:s.swings,doubles:s.doubles,dodges:s.dodges,lemons:s.deliveries})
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
  dish.innerHTML=service(plates)+`<div class="sum">${plates.join('+')} = <b>${total} ${tr('pieces')}</b></div>`
 }
 function result(){
  const win=s.outcome==='clear',last=stageId===menus.length-1
  const onward=win&&!s.day&&trip.stage===undefined&&!last
  const comparable=trip.rival&&win
  const cfg=score(s),ready=win&&tr(onward?'advance':'again')
  const again=action('again',tr('again'),'retry')
  const share=action('share',tr('share'),'share','button secondary')
  const fork=action('prepare',tr('prep'),'blade','button secondary')
  const buttons=win?(onward?mini('again',tr('again'),'retry'):mini('share',tr('share'),'share'))+fork+
   action(onward?'advance':'again',ready,onward?'right':'retry'):share+again
  const stars=`<div class="rating">${[1,2,3].map(n=>`<span class="${n<=cfg.stars?'earned':''}">${icon('star')}</span>`).join('')}</div>`
  const champion=last&&!s.day&&trip.stage===undefined
  const title=s.escape?tr('escape'):win?tr(champion?'champion':s.doubles?'double':'winBay'):tr('clock')
  const stat=`<strong>${icon('blade')}${s.swings} ${tr('knifeCount')} · ${s.misses} ${tr('missCount')}</strong>`
  const badge=s.day?`${tr('first')} ${first?first.misses+'× / '+clockText(first.time):'—'}`:tr('accuracy')+' '+Math.round(100*(s.swings-s.misses)/s.swings)+'%'
  const note=win?`<small>${icon('timer')}${clockText(cfg.time)} · ${badge}</small><small class="personal">${tr('best')} ${best.misses} ${tr('missCount')} · ${clockText(best.time)}</small>`:''
  const ticket=s.escape?`<h2>${title}</h2><strong>${icon('fish')}${s.dodges} + ${icon('lemon')}${s.deliveries} × 5</strong><small>${tr('points')} ${s.dodges+s.deliveries*5} · ${tr('best')} ${best}</small>`:
   `${win?stars:`<strong>${icon('fish')}${s.hits} / ${s.goal}</strong>`}<h2>${title}</h2>${stat}${note}`
  const dish=win?'':s.hits?service(Array(s.hits).fill(1)):fish(s.escape?0:1,s.escape)
  stage.innerHTML=`<div class="receipt banquet voyageEnd ${win?'success':'lost'}">
   <div class="dish">${dish}</div><div class="ticket">${ticket}</div>
   <div class="result-actions ${win?'trio':''}">${buttons}</div></div>`
  if(win){
   updatePlate()
   if(comparable)message(faster(cfg,trip.rival)?'ahead':'rival',describe(trip.rival))
   else if(s.day)message('dailyGoal')
   else plateNote()
  }else message(s.escape?'steal':'intro')
 }
 function command(el,mode){
  const id=el.dataset.act
  if(mode==='menu'){
   if(el.dataset.table!==undefined){
    const n=Number(el.dataset.table)
    if(menus[n]&&n<=map.open){
     close();choose('hunt');stageId=n;return 'menu'
    }
   }
   if(id==='map'){showMap();return 'done'}
   if(['hunt','daily','escape'].includes(id)){choose(id);return 'menu'}
  }
  if(mode==='catch'&&id==='bell'&&playing()){
   ringBell(s);stage.focus({preventScroll:true});return 'done'
  }
  if(mode!=='result')return
  if(id==='menu'&&kind==='hunt'&&s.outcome==='clear'&&trip.stage===undefined)stageId=map.open
  if(s.outcome!=='clear')return
  if(id==='advance'&&!s.day&&trip.stage===undefined&&stageId<map.open){stageId++;return 'next'}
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
   location.assign('/sandwich-game/'+transferQuery(plates))
   return 'done'
  }
 }
 function share(){
  let url='/',label=stageName()
  if(kind==='escape')url='/?escape'
  else if(s){
   url=challengeURL(s)
   if(s.outcome==='clear')label+=' · '+describe(score(s))
  }else if(kind==='daily')url='/?daily='+(trip.day||dayOf())
  else url='/?table='+(stageId+1)+'.'+(trip.seed??Math.floor(Math.random()*4294967296))
  ui.share('https://slicefish.com'+url,'SliceFish · '+label)
 }
 return {meta,choices,welcome,start,frame,finish,result,labels,stopInput,command,key,share,help:()=>kind==='escape'?'escapeHelp':'chefHelp'}
}
