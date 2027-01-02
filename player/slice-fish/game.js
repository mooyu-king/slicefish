import {fish,cleaver,food,claw,brine,service,sandwich} from '/actors.js'
import {order,turn,solve,platter,transferQuery,parseTicket,count,dayOf,detectLang} from '/rules.js'
import {harbor} from './harbor.js'
import {names,translator} from '/locales.js'
export function mount(root,ui){
 const {icon,action,mini,read,save,open,close,track}=ui
 const $=s=>root.querySelector(s)
 const stage=$('#stage'),hint=$('#hint'),language=$('#language')
 const browser=window.navigator
 const initial=detectLang(browser.languages||[browser.language],Intl.DateTimeFormat().resolvedOptions().timeZone,read('lang'),Object.keys(names))
 let tr
 function setGameLanguage(code){
  root.lang=code
  tr=translator(code)
  language.querySelector('strong').textContent=code.toUpperCase()
  language.title=tr('language')+' · '+names[code]
  language.setAttribute('aria-label',language.title)
  language.hidden=false
 }
 function languages(){
  open('language',tr('language'),`<div class="options">${Object.entries(names).map(([k,n])=>`<button lang="${k}" data-code="${k}" aria-pressed="${root.lang===k}">${icon(root.lang===k?'tick':'global')}${n}</button>`).join('')}</div>`)
 }
 const puzzle=root.dataset.mode==='puzzle', reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let mode='menu', timed=read('timed')==='yes',sound=read('sound')!=='off'
 let ticket=parseTicket(location.search), idx=ticket.id, puzzleState, goal
 let paused=false,phase='',clock=0,at=0,deadline=0,feedback='',scoreKey='',best='',result='',last=0
 let ac,raf,solution=false,misses=0,firstMove=false,via='board'
 const positions=[21,50,79]
 const fillTitle=()=>tr(ticket.cuts?platter(ticket.cuts).kind:idx%2?'thin':'thick')
 const transferCount=()=>ticket.cuts?platter(ticket.cuts).total+' '+tr('pieces'):''
 function moved(){
  if(firstMove)return
  firstMove=true
  track('Game Active',roundInfo())
 }
 const hunt=puzzle?null:harbor({stage,$,ui,tr:k=>tr(k),beep,message,burst,restore:resultView,live:()=>mode==='catch'&&!paused,moved})
 const languageHint=()=>puzzle?'fishHelp':hunt.help()
 const active=()=>['catch','solve'].includes(mode)
 const wide=()=>!!document.fullscreenElement||root.classList.contains('wide')
 const label=(k,v='')=>tr(k)+(v?' '+v:'')
 const current=()=>ticket.day?label(ticket.day===dayOf()?'daily':'old',ticket.day):label('order',String(idx+1).padStart(2,'0'))
 function message(key,add=''){
  feedback=key
  hint.innerHTML=icon(puzzle?'burger':'blade')+`<span>${label(key,add)}</span>`
 }
 function beep(positive=true,bonus=0){
  if(!sound||!ac)return
  const now=ac.currentTime,o=ac.createOscillator(),v=ac.createGain()
  o.type=positive?'sine':'triangle'
  o.frequency.setValueAtTime(positive?400+bonus*60:180,now)
  o.frequency.exponentialRampToValueAtTime(positive?760+bonus*100:55,now+.105)
  v.gain.value=.11;v.gain.exponentialRampToValueAtTime(.0001,now+.17)
  o.connect(v);v.connect(ac.destination);o.start();o.stop(now+.19)
 }
 function audio(){
  if(!sound)return
  try{ac??=new AudioContext();if(ac.state==='suspended')ac.resume().catch(()=>{})}catch{}
 }
 function deckView(){
  ui.levelsChanged?.()
  const select=(id,text,img,yes)=>`<button class="option" data-act="${id}" aria-pressed="${yes}">${icon(img)}<span>${text}</span></button>`
  let choices=puzzle?
   select('relax',tr('relax'),'easy',!timed)+select('timed',tr('timed'),'timer',timed):
   hunt.choices(select)
  const controls=active()?action('pause',tr('pause'),'pause','option')+mini('restart',tr('restart'),'retry')+mini('menu',tr('menu'),'home'):
   mode==='result'?action('menu',tr('menu'),'home','option')+(hunt?action('replay',tr('replay'),'film','option'):''):choices
  const mute=sound?'mute':'audio',screen=wide()?'shrink':'expand'
  $('.choices').innerHTML=controls+(mode==='result'&&hunt?.meta().mode==='hunt'?action('map',tr('levels'),'flag','option'):'')
  $('#gameTools').innerHTML=mini('help',tr('help'))+mini('sound',tr(mute),sound?'audio':'mute')+mini('share',tr('share'))+mini('screen',tr(screen),screen)
  $('[data-act=sound]').setAttribute('aria-pressed',String(sound))
  $('[data-act=screen]').setAttribute('aria-pressed',String(wide()))
  $('#switcher').hidden=!puzzle||mode!=='menu'
  if(puzzle&&mode==='menu'){
   $('#switcher').innerHTML=ticket.day?`<b>${icon('daily')}${current()}</b><a href="/player/bait-the-chef/">${icon('burger')}${tr('order')}</a>`:
    mini('prev',tr('prev'),'left')+`<b>${current()} · ${fillTitle()}</b>`+mini('next',tr('next'),'right')
  }
 }
 function resetStage(style){
  stage.className='stage '+style
  stage.removeAttribute('role');stage.removeAttribute('aria-label')
  stage.innerHTML=''
  $('#pads').hidden=true
 }
 function menu(){
  hunt?.cancelReplay()
  cancelAnimationFrame(raf);mode='menu';paused=false
  resetStage('splash '+(puzzle?'sunset':''))
  stage.innerHTML=`<div class="glints"><i></i><i></i><i></i></div><div class="startbox"><img class="wordart" src="/slicefish-${puzzle?'bait':'title'}.svg" alt="${puzzle?'Bait the Chef':'SliceFish'}">${action('start',tr('play'),'play','playbtn')}</div>`
  deckView()
  if(puzzle){
   if(ticket.invalid)message('bad')
   else if(ticket.transfer)message('puzzle',' · '+(ticket.cuts?transferCount()+' · ':'')+tr('goal')+' '+solve(order(idx)).length+' '+icon('blade'))
   else message('plan')
   const record=Number(read('order:'+idx+':'+timed+':'+(ticket.day||'free')))
   if(!ticket.invalid&&!ticket.transfer&&record>=4&&record<=6)message('best',record+' · '+tr('goal')+' '+solve(order(idx)).length)
   if(ticket.transfer){
    const plate=document.createElement('div')
    plate.className='handoff';plate.innerHTML=(ticket.cuts?service(ticket.cuts):food(order(idx).base))+icon('right')+food('B')
    $('#switcher').prepend(plate)
   }
  }else{
   hunt.welcome()
   const lobby=document.getElementById('lobby')
   if(lobby instanceof window.HTMLTemplateElement){
    const selected=$('.choices [aria-pressed=true]').dataset.act
    const alt=selected==='escape'?'hunt':'escape'
    stage.className='stage board quickBoard'
    $('.startbox').remove()
    stage.append(lobby.content.cloneNode(true))
    $('.quickActions').innerHTML=action('start',tr('play')+' · '+tr(selected),'play','hotPlay')
     +action(alt,tr(alt),alt==='hunt'?'blade':'fish','altPlay')
     +`<a href="/two-player/">${icon('duo')}${tr('duo')}</a>`
   }
  }
  if(!ui.persistent())hint.insertAdjacentHTML('beforeend','<small>'+tr('local')+'</small>')
 }
 function start(entry='board'){
  hunt?.cancelReplay()
  cancelAnimationFrame(raf)
  via=entry;firstMove=false
  clock=0;last=performance.now();paused=false;solution=false;result=''
  resetStage('board');stage.focus({preventScroll:true})
  if(puzzle){
   if(ticket.day&&location.search.includes('daily')&&!new URLSearchParams(location.search).get('daily')){
    ticket=parseTicket(location.search);idx=ticket.id
   }
   scoreKey='order:'+idx+':'+timed+':'+(ticket.day||'free')
   puzzleState=order(idx);goal=solve(puzzleState).length
   mode='solve';stage.innerHTML=`<div class="orderbar"></div><div class="stack"></div>${brine()}<div class="tiles"></div><div class="pip">${fish(0,true)}</div>${claw}<div class="meter"><i></i></div>`
   $('#pads').hidden=false;showPuzzle();waitForLock()
  }else{
   mode='catch';hunt.start()
  }
  track('Game Start',roundInfo())
  deckView();last=performance.now();loop(last)
 }
 function burst(x,y,ok,txt,knife=true){
  if(knife)stage.querySelector('.fx')?.remove()
  const fx=document.createElement('div')
  fx.className='fx '+(ok?'won':'oops')+(x>68?' fromRight':'')
  fx.style.cssText=`left:${Math.min(88,Math.max(4,x))}%;top:${Math.max(y,21)}%`
  fx.innerHTML=(knife?cleaver:'')+Array.from({length:9},(_,i)=>`<i style="--a:${40*i}deg;--d:${5+i%3*2}cqw"></i>`).join('')+`<b>${txt}</b>`
  stage.append(fx);setTimeout(()=>fx.remove(),670)
 }
 function roundInfo(){
  if(!puzzle)return {...hunt.meta(),via}
  return {mode:ticket.day?'daily':'sandwich',pace:timed?'timed':'relaxed',source:ticket.transfer?'transfer':'direct',via}
 }
 function stack(items){
  return sandwich(items,ticket.cuts)
 }
 function showPuzzle(){
  const {at:pos,stack:rows,done,target,steps,base}=puzzleState
  stage.setAttribute('role','group')
  stage.setAttribute('aria-label',tr('order')+' · '+[...target].map(tr).join(', ')+` · ${done}/4`)
  $('.orderbar').innerHTML=`<b>${icon('blade')}${6-steps}</b>${[...target].map((id,i)=>`<span class="${i<done?'filled':i===done?'now':''}" title="${tr(id)}">${food(id)}${i<done?icon('tick'):''}</span>`).join('')}<b>${done}/4</b>`
  $('.stack').innerHTML=stack(['B',base,...target.slice(0,done)])+(ticket.cuts?`<small>${fillTitle()} · ${platter(ticket.cuts).total}</small>`:'')
  $('.tiles').innerHTML=rows.map((row,i)=>`<button data-to="${i}" aria-label="${i+1} · ${tr(row[0])} / ${tr(row[1])}" class="tile ${pos===i?'here':''}">${food(row[1])+food(row[0])}<b>${i+1}</b></button>`).join('')
  $('#pads').innerHTML=rows.map((s,i)=>`<button data-to="${i}" class="${pos===i?'here':''}">${i===pos?icon('fish'):'<b>'+(i+1)+'</b>'}<span>${tr(s[0])}<small>${tr(s[1])}</small></span></button>`).join('')
  $('.pip').style.left=positions[pos]+'%'
  $('.brine').style.setProperty('--eye',((pos-1)*5)+'px')
  $('.claw').style.left=positions[pos]+'%'
 }
 function waitForLock(){
  stage.classList.remove('ready','snap','surprise','pinch');phase='wait';at=clock
  deadline=clock+(timed?(puzzleState.steps?1350:2100):450)
  message('wait', ' · '+tr(puzzleState.target[puzzleState.done]))
 }
 function jump(dest){
  if(paused||mode!=='solve'||dest===puzzleState.at||phase!=='ready')return
  let old=puzzleState
  puzzleState=turn(old,dest)
  if(dest!==-1&&puzzleState!==old)moved()
  phase='chop';at=clock;deadline=clock+540
  let ok=puzzleState.done>old.done
  stage.classList.toggle('surprise',ok);stage.classList.toggle('pinch',dest===-1)
  stage.classList.remove('ready');stage.classList.add('snap')
  if(dest!==-1)$('.pip').style.left=positions[dest]+'%'
  burst(positions[old.at],62,ok,dest===-1?'!':ok?'+1':'↗',false)
  beep(ok,puzzleState.done);message(dest===-1?'late':ok?'hit':'clear',tr(old.stack[old.at][0]))
 }
 function solveFrame(){
  if(clock<deadline)return
  if(phase==='wait'){
   phase='ready';at=clock;deadline=timed?clock+1450:Infinity
   stage.classList.add('ready');message('jump',' · '+tr(puzzleState.target[puzzleState.done]))
  }else if(phase==='ready')jump(-1)
  else if(puzzleState.done===4||puzzleState.steps===6)finish(puzzleState.done===4)
  else{showPuzzle();waitForLock()}
 }
 function loop(now){
  if(!active()||paused)return
  const delta=Math.max(0,now-last);clock+=delta;last=now
  let progress=1
  if(mode==='catch'){
   if(hunt.frame(clock)){
    mode='result';hunt.finish({via,played:firstMove?'yes':'no'});resultView();return
   }
  }else if(mode==='solve'){
   solveFrame()
   if(phase==='ready'&&timed)progress=(deadline-clock)/(deadline-at)
  }
  if(puzzle&&$('.meter i'))$('.meter i').style.transform='scaleX('+progress+')'
  if(active())raf=requestAnimationFrame(loop)
 }
 function finish(win){
  cancelAnimationFrame(raf);mode='result'
  result=win?(puzzleState.steps===goal?'perfect':'win'):'fail'
  if(win){
   const metric=puzzleState.steps
   const previous=Number(read(scoreKey))
   if(!previous||metric<previous)save(scoreKey,String(metric))
  }
  best=String(Number(read(scoreKey))||'—')
  track('Game End',{...roundInfo(),result,played:firstMove?'yes':'no'})
  resultView()
 }
 function resultView(){
  hunt?.cancelReplay()
  const win=result!=='fail'
  resetStage('board end')
  if(!puzzle){hunt.result();deckView();stage.focus({preventScroll:true});return}
  const st=puzzleState
  const next=win?action('next',tr('next'),'right'):action('route',tr('route'),'book','button secondary')
  const actions=`<div class="result-actions">${action('again',tr('again'),'retry',win?'button secondary':'button')+next}</div>`
  const visual=`<div class="stack">${stack(['B',st.base,...st.target.slice(0,st.done),...(win?['B']:[])])}</div>${win?'<div class="getaway">'+fish(0,true)+'</div>':''}`
  const source=ticket.cuts?`<small class="source">${fillTitle()} · ${transferCount()}</small>`:''
  stage.innerHTML=`<div class="receipt ${win?'success':'lost'}"><div class="dish">${visual}</div><div class="ticket"><h2>${tr(result)}</h2>${source}<strong>${st.done}/4 · ${icon('blade')}${st.steps} · ${tr('goal')} ${goal}</strong><small>${icon('award')}${tr('best')} · ${best} ${icon('blade')}</small></div>${actions}</div>`
  if(win&&!reduced.matches){
   for(let i=0;i<24;i++){
    const flake=document.createElement('i')
    flake.className='confetti'
    flake.style.cssText=`left:${Math.random()*100}%;animation-delay:${Math.random()*.42}s;--drift:${Math.random()*22-11}cqw;background:${['#ffa223','#12b7a1','#f34932','#fede53'][i%4]}`
    stage.append(flake)
   }
  }
  deckView()
  const route=solution?solve(order(idx)):st.path
  message(solution?'route':'order',route.map(v=>v===-1?'×':v+1).join(' → '))
  $('[data-act=again]').focus({preventScroll:true})
 }
 function suspend(){
  if(!active()||paused)return
  hunt?.stopInput()
  paused=true;cancelAnimationFrame(raf);root.classList.add('frozen')
  $('#curtain').hidden=false;$('#curtain').innerHTML=action('resume',tr('resume'),'play')+action('menu',tr('menu'),'home','button secondary')
  $('[data-act=resume]').focus({preventScroll:true})
 }
 function uncover(){
  paused=false;root.classList.remove('frozen');$('#curtain').hidden=true;last=performance.now()
 }
 function resume(){if(paused){uncover();stage.focus({preventScroll:true});loop(last)}}
 function localize(){
  if(mode==='menu')menu()
  else if(mode==='result')resultView()
  else {
   if(puzzle&&phase!=='chop')showPuzzle()
   else if(!puzzle)hunt.labels()
   deckView()
   message(feedback,puzzle&&phase!=='chop'?' · '+tr(puzzleState.target[puzzleState.done]):'')
   if(paused){paused=false;suspend()}
  }
 }
 function pick(n){
  idx=(n+count)%count;ticket={id:idx,transfer:false}
  document.querySelector('[data-tab=daily]').removeAttribute('aria-current')
  document.querySelector('[data-tab=puzzle]').setAttribute('aria-current','page')
  history.replaceState(null,'','/player/bait-the-chef/?order='+idx)
  uncover();menu()
 }
 function toggleScreen(){
  if(document.fullscreenElement){document.exitFullscreen();return}
  if(root.classList.contains('wide')){root.classList.remove('wide');deckView();return}
  const fallback=()=>{root.classList.add('wide');deckView()}
  if(root.requestFullscreen)root.requestFullscreen().catch(fallback)
  else fallback()
 }
 document.addEventListener('fullscreenchange',deckView)
 root.addEventListener('pointerdown',e=>{
  const b=e.target.closest('[data-to]')
  if(b&&e.isPrimary&&e.button===0)jump(+b.dataset.to)
 })
 root.addEventListener('click',e=>{
  const el=e.target.closest('button')
  if(!el)return
  const code=el.dataset.code
  if(code&&Object.hasOwn(names,code)){
   close()
   if(code!==root.lang){setGameLanguage(code);localize()}
   save('lang',code)
   return
  }
  if(el.dataset.act==='language'){languages();return}
  if(hunt){
   const outcome=hunt.command(el,mode)
   if(outcome==='next'){audio();uncover();start(el.dataset.act==='sail'?'map':'next');return}
   if(outcome==='menu'){uncover();if(el.classList.contains('altPlay')){audio();start()}else menu();return}
   if(outcome)return
  }
  if(el.closest('dialog'))return
  audio()
  if(el.hasAttribute('data-to')){if(!e.detail)jump(+el.dataset.to);return}
  const id=el.dataset.act
  if(id==='start'||id==='again'||id==='restart'){uncover();start(id==='start'?'board':'retry');return}
  if(id==='pause'){paused?resume():suspend();return}
  if(id==='resume'){resume();return}
  if(id==='menu'){uncover();menu();return}
  if(id==='sound'){sound=!sound;save('sound',sound?'on':'off');audio();beep();deckView();return}
  if(id==='help'){open('help',tr('help'),`<p lang="${root.lang}">${tr(languageHint())}</p>${hunt?.meta().mode==='hunt'?'<p>'+tr('starRule')+'</p>':''}${action('close',tr('close'),'tick')}`);return}
  if(id==='screen'){toggleScreen();return}
  if(id==='share'){
   suspend()
   if(hunt){hunt.share();return}
   const query=ticket.day?'?daily='+ticket.day:ticket.cuts?transferQuery(ticket.cuts):'?order='+idx
   const title=`Bait the Chef · ${current()} · ${tr(timed?'timed':'relax')} · ${tr('goal')} ${solve(order(idx)).length}`
   ui.share('https://slicefish.com/player/bait-the-chef/'+query,title)
   return
  }
  if(id==='route'){solution=!solution;resultView();return}
  if(id==='next'||id==='prev'){pick(idx+(id==='next'?1:-1));return}
  if(mode!=='menu')return
  if(['timed','relax'].includes(id)){timed=id==='timed';save('timed',timed?'yes':'no')}
  menu()
 })
 document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey)return
  const k=e.key.toLowerCase()
  if(mode==='result'&&hunt?.replaying()&&k==='escape'){resultView();return}
  if(k==='escape'&&root.classList.contains('wide')){toggleScreen();return}
  if(!active())return
  if(['p','escape'].includes(k)&&!e.repeat){paused?resume():suspend();return}
  if(paused||e.target instanceof window.Element&&e.target.closest('input,textarea,summary'))return
  if(mode==='catch'){hunt.key(k,e);return}
  if(e.repeat)return
  if(mode==='solve'&&'123asd'.includes(k)&&k.length===1)jump('123asd'.indexOf(k)%3)
 })
 document.addEventListener('visibilitychange',()=>{if(document.hidden){suspend();if(hunt?.replaying())resultView()}})
 window.addEventListener('pagehide',suspend)
 setGameLanguage(initial)
 menu()
 const campaign=hunt?{
  status:()=>({active:active(),open:hunt.openLevel()}),
  play:level=>{
   if(active()){
    root.scrollIntoView({block:'center',behavior:'instant'})
    const focus=paused?$('[data-act=resume]'):stage
    focus?.focus({preventScroll:true})
    return
   }
   if(!hunt.pickLevel(level-1))return
   root.scrollIntoView({block:'start',behavior:'instant'})
   audio();uncover();start('targets')
  }
 }:null
 return {campaign,tr:key=>tr(key),suspend,focusBack:()=>{if(paused)$('[data-act=resume]').focus({preventScroll:true})}}
}
