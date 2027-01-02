import {fish,cleaver} from './actors.js'
import {names} from './locales.js'
import {detectLang} from './rules.js'
import {duelTranslator} from './duel-lang.js'
import {act,advance,leg,robot,score,winner,lanes,keysFor,labels,roundMs,leapMs,recover,reload,windup} from './duel-rules.js'

export function mount(root,ui){
 const {icon,mini,action,read,save,open,close,track}=ui
 const $=q=>root.querySelector(q)
 const stage=$('#stage'),pads=$('#pads'),hint=$('#hint'),language=$('#language')
 let tr,phase='menu',paused=false,cpu=false,sound=read('sound')!=='off'
 let state,first,second,bot,bonus,frame=0,last=0,wait=0,stop=0,ac,uiState
 const short=matchMedia('(prefers-reduced-motion:reduce)')
 const entry=document.referrer.startsWith(location.origin+'/')?new URL(document.referrer).pathname:''
 const source=entry==='/'?'home':entry==='/slice-that-fish-guide/'?'guide':entry?'site':'other'
 const seat=i=>i===1&&cpu?'CPU':'P'+(i+1)
 // The two fixed sets of controls keep their seats when the roles change.
 const wins=[0,0],players=new Set()
 const duelMode=()=>cpu?'practice':'local'
 const participation=()=>players.size===(cpu?1:2)?'yes':'no'
 const roles=i=>[0,1].map(n=>`<span class="${n===i?'cool':'hot'}">${icon(n===i?'fish':'blade')}${seat(n)} · ${tr(n===i?'seatFish':'seatKnife')}</span>`)
 const fmt=n=>(n/1000).toFixed(3)+'s'
 const live=()=>phase==='round'
 const wide=()=>!!document.fullscreenElement||root.classList.contains('wide')
 const tell=(key,img='duo')=>{hint.innerHTML=icon(img)+'<span>'+tr(key)+'</span>'}
 function translate(code){
  tr=duelTranslator(code);root.lang=code
  language.querySelector('strong').textContent=code.toUpperCase()
  language.title=tr('language')+' · '+names[code]
  language.setAttribute('aria-label',language.title);language.hidden=false
 }
 function audio(){
  if(!sound)return
  try{ac??=new AudioContext();if(ac.state==='suspended')ac.resume().catch(()=>{})}catch{}
 }
 function blip(freq,end){
  if(!sound||!ac)return
  const at=ac.currentTime,o=ac.createOscillator(),gain=ac.createGain()
  o.type=freq<200?'triangle':'sine'
  o.frequency.setValueAtTime(freq,at);o.frequency.exponentialRampToValueAtTime(end,at+.115)
  gain.gain.setValueAtTime(.13,at);gain.gain.exponentialRampToValueAtTime(.0001,at+.16)
  o.connect(gain);gain.connect(ac.destination);o.start();o.stop(at+.17)
 }
 function deck(){
  const choice=(key,img,yes)=>`<button type="button" class="option" data-act="${key}" aria-pressed="${yes}">${icon(img)}${tr(key)}</button>`
  $('.choices').innerHTML=phase==='menu'?choice('duo','duo',!cpu)+choice('practice','cpu',cpu):
   (live()?mini('pause',tr(paused?'resume':'pause'),paused?'play':'pause'):'')+action('menu',tr('menu'),'home','option')
  const size=wide()?'shrink':'expand'
  $('#gameTools').innerHTML=mini('help',tr('help'))+mini('sound',tr(sound?'mute':'audio'),sound?'audio':'mute')+mini('share',tr('share'))+mini('screen',tr(size),size)
  $('[data-act=sound]').setAttribute('aria-pressed',String(sound))
  $('[data-act=screen]').setAttribute('aria-pressed',String(wide()))
 }
 function drawPads(fishSeat){
  pads.innerHTML=[0,1].map(i=>{
   const swim=fishSeat===i,verb=tr(swim?'jumpTo':'strike'),role=tr(swim?'seatFish':'seatKnife')
   return `<div class="hands ${swim?'cool':'hot'}" role="group" aria-label="${seat(i)} · ${role}">
   <b>${icon(swim?'fish':'blade')}${seat(i)} · ${role}</b>
   <div>${labels[i].map((key,n)=>`<button data-seat="${i}" data-lane="${n}" aria-label="${seat(i)} · ${verb} ${n+1} · ${key}" title="${verb} ${n+1} · ${key}" ${i&&cpu?'disabled':''}>${icon(['left','down','right'][n])}<kbd>${key}</kbd></button>`).join('')}</div></div>`
  }).join('')
 }
 function menu(){
  cancelAnimationFrame(frame);phase='menu';paused=false;first=null;second=null
  wins.fill(0)
  root.dataset.phase=phase;stage.className='stage duelCover';pads.hidden=true
  stage.innerHTML=`<div class="matchup"><strong>VS</strong></div>
   <div class="duelTitle">${tr('duel')}</div>
   <div class="duelSeats"><b>${icon('fish')}P1<kbd>A S D</kbd></b><b>${icon(cpu?'cpu':'blade')}${seat(1)}${cpu?'':'<kbd>← ↓ →</kbd>'}</b></div>
   <div class="duelStart">${action('begin',tr('playDuel'),'play','playbtn')}</div>`
  deck();tell(cpu?'oneHint':'twoHint',cpu?'cpu':'duo')
 }
 function setup(){
  const s=state
  const [left,right]=roles(s.seat)
  stage.className='stage board duelBoard'+(s.seat?' reversed':'')
  stage.innerHTML=`<div class="duelHud">
    <div class="cool">${icon('fish')}${seat(s.seat)} <span>${icon('heart').repeat(2)}</span><i></i></div>
    <div class="duelTimer"><small>${s.seat+1} / 2</small><strong></strong></div>
    <div class="hot">${icon('blade')}${seat(1-s.seat)} <span>${icon('blade')}</span><i></i></div>
   </div><div class="duelLanes">${lanes.map((x,i)=>`<div style="left:${x}%"><i></i><strong>${labels[0][i]} <em>${labels[1][i]}</em></strong></div>`).join('')}</div>
   <div class="duelLemon"></div><div class="duelAim"></div><div class="duelShadow"></div>
   <div class="duelPip">${fish(0,true)}</div><div class="duelKnife">${cleaver}</div>
   <div class="duelPop" role="status"></div><div class="duelCount">${left}<b></b>${right}</div><div class="duelPause" hidden></div>`
  drawPads(s.seat);pads.hidden=false
  uiState={fish:$('.duelPip'),knife:$('.duelKnife'),target:$('.duelAim'),shadow:$('.duelShadow'),
   clock:$('.duelTimer strong'),count:$('.duelCount'),number:$('.duelCount b'),pop:$('.duelPop'),fruit:$('.duelLemon'),
   energy:$('.duelHud .cool i'),charge:$('.duelHud .hot i'),hearts:$('.duelHud .cool span'),
   ready:$('.duelHud .hot span'),fishPad:$('.hands.cool'),knifePad:$('.hands.hot'),paused:$('.duelPause')}
  tell('duelHint','timer');deck()
 }
 function launch(i,rematch=false){
  cancelAnimationFrame(frame)
  if(!i){
   first=null;second=null;bonus=Number(Math.random()<.5)
   players.clear()
   track('Duel Start',{mode:duelMode(),source,rematch:rematch?'yes':'no'})
  }else track('Duel Swap',{mode:duelMode(),played:participation()})
  state=leg(i,bonus);phase='round';root.dataset.phase=phase
  bot=cpu?robot(state):null;paused=false;wait=2000;stop=0
  setup();paint();stage.focus({preventScroll:true});last=performance.now();frame=requestAnimationFrame(loop)
  if(pads.getBoundingClientRect().bottom>innerHeight)root.scrollIntoView({block:'start',behavior:'instant'})
 }
 function react(){
  const v=uiState
  for(const event of state.events.splice(0)){
   const {type,lane}=event
   if(type==='lock'){blip(285,122);continue}
   if(type==='hop'){blip(320,690);continue}
   if(type==='lemon'){blip(580,832);continue}
   const tag=type==='tag',bonus=type==='refresh'
   if(tag)blip(148,46);else blip(620,bonus?1400:900)
   v.pop.textContent=tr(tag?'hit':bonus?'restock':'safe')
   v.pop.className='duelPop '+(tag?'tagged':'slipped')
   v.pop.style.left=lanes[lane]+'%'
   v.pop.getAnimations().forEach(a=>{a.currentTime=0})
  }
 }
 function paint(){
  const s=state,v=uiState,lock=s.impact>s.t
  const jump=Math.min(1,(s.t-s.jump)/leapMs),arch=Math.sin(jump*Math.PI)
  const dir=s.lane>=s.from?-1:1
  const x=lanes[s.from]+(lanes[s.lane]-lanes[s.from])*jump
  const drop=lock?1-(s.impact-s.t)/windup:1,smack=s.t-s.impact
  const frameTime=short.matches?0:s.t
  const count=wait>0?String(Math.ceil(wait/1000)):''
  if(v.number.textContent!==count)v.number.textContent=count
  v.count.hidden=!wait
  v.clock.textContent=((roundMs-s.t)/1000).toFixed(1)
  v.clock.classList.toggle('lastCall',s.t>=9000)
  v.energy.style.setProperty('--fill',(s.energy+(s.energy===2?0:s.charge/recover))*50+'%')
  const charged=s.ready<=s.t&&s.t+windup<=roundMs
  v.charge.style.setProperty('--fill',Math.min(100,(1-(s.ready-s.t)/reload)*100)+'%')
  v.hearts.dataset.hp=s.hp;v.ready.style.opacity=charged?'1':'.37'
  v.fishPad.classList.toggle('spent',!s.energy||jump<1)
  if(s.energy&&hint.dataset.rest){delete hint.dataset.rest;tell('duelHint','timer')}
  v.knifePad.classList.toggle('spent',!charged)
  v.fish.style.left=v.shadow.style.left=x+'%'
  v.fish.style.top=(59-(short.matches?0:arch*22+Math.sin(frameTime/220)*1.1))+'%'
  v.fish.style.transform=`translate(-50%,-50%) scaleX(${dir}) rotate(${short.matches?0:arch*13}deg)`
  v.fish.classList.toggle('taunt',s.t-s.hurt<425||lock&&s.aim===s.lane)
  v.fish.classList.toggle('stung',s.t-s.hurt<380)
  v.shadow.style.opacity=String(.55-arch*.45)
  v.knife.style.left=v.target.style.left=lanes[s.aim]+'%'
  v.target.hidden=!(lock||smack>=0&&smack<150)
  v.target.style.setProperty('--aim',String(1.65-drop*.65))
  v.knife.style.top=(lock?25+drop**4*36:smack<290?61-Math.max(0,smack-85)/205*31:30+1.4*Math.cos(frameTime/260))+'%'
  v.knife.style.transform=`translate(-32%,-50%) rotate(${lock?drop*37-22:smack<290?14:-10}deg)`
  v.knife.classList.toggle('locked',lock||smack<290)
  v.fruit.hidden=s.lemon<0
  if(s.lemon>=0)v.fruit.style.left=lanes[s.lemon]+'%'
 }
 function sync(t){
  if(!live()||paused)return
  let dt=Math.max(0,t-last);last=Math.max(t,last)
  if(wait>0){
   const take=Math.min(dt,wait);wait-=take;dt-=take
   if(!wait)blip(480,890)
  }
  if(!state.over){
   while(dt>0&&!state.over){
    const step=Math.min(16,dt)
    bot?.();advance(state,step);dt-=step
   }
   react();paint()
  }else if((stop+=dt)>600)finish()
 }
 function loop(t){
  sync(t)
  if(live()&&!paused)frame=requestAnimationFrame(loop)
 }
 function move(i,n){
  if(!live()||paused||cpu&&i===1)return
  sync(performance.now())
  if(wait||!live()||state.over)return
  if(act(state,i,n)){
   if(!players.has(i)){
    players.add(i)
    if(participation()==='yes')track('Duel Active',{mode:duelMode(),round:state.seat+1})
   }
   react();paint()
   const el=$('[data-seat="'+i+'"][data-lane="'+n+'"]')
   el.classList.add('pressed');setTimeout(()=>el.classList.remove('pressed'),145)
  }else if(i===state.seat&&!state.energy){hint.dataset.rest='1';tell('tired','normal')}
 }
 function finish(){
  if(!state.seat){
   first=score(state);phase='swap'
   track('Duel First Round',{mode:duelMode(),played:participation()})
  }
  else{
   second=score(state);phase='final'
   const best=winner(first,second)
   if(best>=0)wins[best]++
   track('Duel Finish',{mode:duelMode(),played:participation(),result:['draw','p1','p2'][best+1]})
  }
  showResult()
 }
 function showResult(){
  const end=phase==='final',best=end?winner(first,second):-1
  root.dataset.phase=phase;pads.hidden=true;stage.className='stage board duelEnd'
  const line=(r,i)=>`<div class="resultLine ${i===best?'victor':''}"><b>${icon(i===best?'award':'fish')}${seat(i)}</b><strong>${fmt(r.time)}</strong><span>${icon('heart')}${r.hp}</span>${end?'<span>'+icon('blade')+(i?first:second).swings+'</span>':''}</div>`
  const title=end?(best<0?tr('tie'):seat(best)+' '+tr('wins')):seat(0)+' · '+tr(first.hp?'lived':'out')
  const sub=end?tr(best<0?'tie':first.time===second.time?'hpWin':'timeWin'):`<span class="swapSeats">${roles(1).join('')}</span>`
  stage.innerHTML=`<div class="duelReceipt" role="status"><strong>${title}</strong>${line(first,0)}${end?line(second,1):''}<small>${sub}</small>
   <div>${action(end?'rematch':'swap',tr(end?'rematch':'swap'),end?'retry':'swap','button')}${end?action('share',tr('share'),'share','button secondary'):''}</div></div>`
  if(end)hint.innerHTML=`${icon('award')}<span class="matchScore">${tr('series')} · P1 <b>${wins[0]} – ${wins[1]}</b> ${seat(1)}</span>`
  else tell('keepKeys','swap')
  deck()
  stage.querySelector('button').focus({preventScroll:true})
 }
 function suspend(){
  if(!live()||paused)return
  paused=true;cancelAnimationFrame(frame)
  uiState.paused.hidden=false
  uiState.paused.innerHTML=action('resume',tr('resume'),'play')
  deck()
 }
 function resume(){
  if(!paused||!live())return
  paused=false;uiState.paused.hidden=true;last=performance.now()
  stage.focus({preventScroll:true});deck();frame=requestAnimationFrame(loop)
 }
 function toggleScreen(){
  if(document.fullscreenElement){document.exitFullscreen().catch(()=>{});return}
  const fallback=()=>{root.classList.toggle('wide');deck()}
  if(root.classList.contains('wide')||!root.requestFullscreen)fallback()
  else root.requestFullscreen().catch(fallback)
 }
 root.addEventListener('pointerdown',e=>{
  const b=e.target.closest('button[data-lane]')
  if(b&&e.button===0){e.preventDefault();move(+b.dataset.seat,+b.dataset.lane)}
 })
 root.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.dataset.code&&Object.hasOwn(names,b.dataset.code)){
   close();translate(b.dataset.code);save('lang',root.lang)
   if(live()){setup();paint();paused=false;suspend()}else if(phase==='menu')menu();else showResult()
   return
  }
  if(b.closest('dialog'))return
  const id=b.dataset.act
  if(b.hasAttribute('data-lane')){if(!e.detail)move(+b.dataset.seat,+b.dataset.lane);return}
  audio()
  if(id==='duo'||id==='practice'){cpu=id==='practice';menu();$('[data-act='+id+']').focus({preventScroll:true})}
  if(id==='rematch'&&phase==='final'){
   track('Duel Rematch',{mode:duelMode(),played:participation()})
   launch(0,true)
  }
  if(id==='begin'&&phase==='menu')launch(0)
  if(id==='swap'&&phase==='swap')launch(1)
  if(id==='pause')paused?resume():suspend()
  if(id==='resume')resume()
  if(id==='menu')menu()
  if(id==='sound'){sound=!sound;save('sound',sound?'on':'off');audio();blip(460,800);deck()}
  if(id==='screen')toggleScreen()
  if(id==='help')open('help',tr('duel'),'<p>'+tr('duelHow')+'</p>'+action('close',tr('close'),'tick'))
  if(id==='language')open('language',tr('language'),`<div class="options">${Object.entries(names).map(([k,n])=>`<button lang="${k}" data-code="${k}" aria-pressed="${root.lang===k}">${icon(root.lang===k?'tick':'global')}${n}</button>`).join('')}</div>`)
  if(id==='share'){
   const report=second?[first,second].map((r,i)=>seat(i)+' '+fmt(r.time)+' ♥'+r.hp).join(' / '):tr(cpu?'practice':'duo')
   ui.share('https://slicefish.com/two-player/',tr('duel')+' · '+report)
  }
 })
 document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||e.altKey||e.metaKey||e.ctrlKey)return
  if(e.key==='Escape'&&root.classList.contains('wide')){toggleScreen();return}
  if(!live()||e.target instanceof Element&&e.target.closest('input,summary,textarea'))return
  if(e.code==='KeyP'||e.key==='Escape'){if(!e.repeat)paused?resume():suspend();return}
  for(let i=0;i<2;i++){
   const n=keysFor[i].indexOf(e.code)
   if(n>=0){e.preventDefault();if(!e.repeat)move(i,n)}
  }
 })
 window.addEventListener('blur',suspend)
 window.addEventListener('pagehide',suspend)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()})
 document.addEventListener('fullscreenchange',deck)
 translate(detectLang(navigator.languages||[navigator.language],Intl.DateTimeFormat().resolvedOptions().timeZone,read('lang'),Object.keys(names)))
 menu()
 return {tr:k=>tr(k),suspend,focusBack:()=>{if(paused)$('[data-act=resume]')?.focus({preventScroll:true})}}
}
