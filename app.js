import {icon,mini,action} from './icons.js'
const $=s=>document.querySelector(s)
const memory=new Map()
let persistent=true
const save=(key,value)=>{
 memory.set(key,value)
 try{localStorage.setItem('sf:'+key,value)}catch{persistent=false}
}
function read(key,fresh=false){
 // Re-read level records when another tab may have improved the same run.
 if(fresh&&persistent)try{return localStorage.getItem('sf:'+key)}catch{persistent=false}
 try{return memory.get(key)??localStorage.getItem('sf:'+key)}catch{persistent=false;return memory.get(key)}
}
const dialog=$('dialog')
const gameLayer=$('#gameLayer')
const track=(event,props={})=>{
 if(location.hostname!=='slicefish.com'||typeof window.plausible!=='function')return
 // Measurements must never block game input or round transitions.
 try{window.plausible(event,{props:{...props,edition:'board-2'}})}catch{}
}
let game,modal='',promptEvent,noticeTimer
function toast(msg,host){
 const notice=$('#toast')
 host.append(notice)
 notice.textContent=msg
 clearTimeout(noticeTimer)
 noticeTimer=setTimeout(()=>notice.textContent='',2300)
}
function close(){dialog.close();modal='';game?.focusBack()}
function open(type,title,body,host=document.body){
 game?.suspend()
 modal=type
 if(dialog.parentElement!==host)host.append(dialog)
 const closeLabel=host===gameLayer?game.tr('close'):'Close'
 dialog.innerHTML=`<div class="modal"><div class="modal-title"><h2 id="modTitle">${title}</h2>${mini('close',closeLabel)}</div>${body}</div>`
 if(!dialog.open) dialog.showModal()
}
const openGame=(type,title,body)=>open(type,title,body,gameLayer)
function showIllustration(button){
 const figure=button.closest('figure')
 const image=figure.querySelector('img').cloneNode()
 image.className='zoomed'
 image.loading='eager'
 image.draggable=false
 open('zoom','Illustration','<div class="lens" tabindex="0" role="region" aria-label="Image detail"></div><p></p>')
 const lens=dialog.querySelector('.lens')
 lens.append(image)
 dialog.querySelector('p').textContent=figure.querySelector('figcaption').textContent
 const toggle=document.createElement('button')
 toggle.className='magnify'
 toggle.setAttribute('aria-label','Double image size')
 toggle.setAttribute('aria-pressed','false')
 toggle.innerHTML=icon('zoom')+'2×'
 dialog.querySelector('.modal-title').insertBefore(toggle,dialog.querySelector('[data-act=close]'))
 toggle.addEventListener('click',()=>{
  const large=lens.classList.toggle('magnified')
  toggle.setAttribute('aria-pressed',String(large))
  lens.scrollLeft=(lens.scrollWidth-lens.clientWidth)/2
  lens.scrollTop=large?(lens.scrollHeight-lens.clientHeight)/2:0
 })
 // Touch and trackpad use native scrolling. Mouse users can drag the same area.
 let drag
 lens.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='mouse'||e.button!==0)return
  lens.setPointerCapture(e.pointerId)
  drag={x:lens.scrollLeft+e.clientX,y:lens.scrollTop+e.clientY}
 })
 lens.addEventListener('pointermove',e=>{
  if(!drag||!lens.hasPointerCapture(e.pointerId))return
  lens.scrollLeft=drag.x-e.clientX
  lens.scrollTop=drag.y-e.clientY
 })
 lens.addEventListener('lostpointercapture',()=>{drag=null})
}
async function copy(url,pwa=false){
 const host=pwa?document.body:gameLayer
 try{
  await navigator.clipboard.writeText(url)
  if(pwa)track('PWA Link Copied')
  close();toast(pwa?'Link copied':game.tr('copied'),host)
 }catch{
  const label=pwa?'Copy link':game.tr('copy')
  open('copy',label,`<input aria-label="${label}" readonly>`,host)
  dialog.querySelector('input').value=url;dialog.querySelector('input').select()
 }
}
let pendingShare='',shareCaption='',sharedCard=null
function share(url,title,renderCard=null){
 pendingShare=url;shareCaption=title;sharedCard=null
 const {tr}=game
 const preview=renderCard?`<canvas class="scoreCard" width="1080" height="1080" role="img" aria-label="${tr('card')}"></canvas>`:''
 const card=renderCard?action('saveCard',tr('saveCard'),'install','button secondary'):''
 openGame('share',tr('share'),`${preview}<p class="shareLine"></p><div class="modal-actions sendOptions">${action('copy',tr('copy'),'copy')}${card}${navigator.share?action('send',tr('share'),'share','button secondary'):''}</div>`)
 dialog.querySelector('.shareLine').textContent=title
 if(!renderCard)return
 const target=dialog.querySelector('.scoreCard')
 const button=dialog.querySelector('[data-act=saveCard]')
 button.disabled=true
 renderCard(target).then(blob=>{
  if(!target.isConnected)return
  sharedCard=new File([blob],'slicefish-score.png',{type:'image/png'})
  button.disabled=false
 }).catch(()=>{target.hidden=true;button.hidden=true})
}
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone
function install(){
 const help=standalone()?'This window is running as an app. Use your home screen icon to play again.':
 /iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)?
 'Open this page in Safari. Tap Share, choose Add to Home Screen, then Add.':
 promptEvent?'Install SliceFish on this device for a shortcut to the kitchen.':
 'Open your browser menu and look for Install app or Add to Home Screen. If neither appears, bookmark the page with Ctrl+D or ⌘D.'
 open('install','Install App',`<p>${help}</p><div class="modal-actions">${promptEvent&&!standalone()?action('native','Install App','install'):''}${action('siteCopy','Copy site link','copy','button secondary')}</div>`)
 track('PWA Install Help')
}
window.addEventListener('beforeinstallprompt',e=>{
 e.preventDefault();promptEvent=e;track('PWA Install Available')
 if(modal==='install')install()
})
window.addEventListener('appinstalled',()=>{track('PWA Installed');promptEvent=null;if(modal==='install')close()})
if(standalone()){
 track('PWA Page View')
 try{if(!sessionStorage.getItem('sf:app')){track('PWA Session');sessionStorage.setItem('sf:app','1')}}catch{}
}
const ticker=$('.ticker')
dialog.addEventListener('cancel',e=>{e.preventDefault();close()})
dialog.addEventListener('click',e=>{if(e.target===dialog)close()})
document.addEventListener('click',async e=>{
 const button=e.target.closest('button')
 if(!button) return
 const id=button.dataset.act
 if(id==='close')close()
 if(id==='install'){track('PWA Install Click');install()}
 if(id==='copy')copy(pendingShare)
 if(id==='saveCard'&&sharedCard){
  const anchor=document.createElement('a')
  anchor.href=URL.createObjectURL(sharedCard);anchor.download=sharedCard.name
  anchor.click();setTimeout(()=>URL.revokeObjectURL(anchor.href),30000)
  track('Score Card Saved')
 }
 if(id==='send'){
  const payload={title:'SliceFish',text:shareCaption,url:pendingShare}
  if(sharedCard&&navigator.canShare?.({...payload,files:[sharedCard]}))payload.files=[sharedCard]
  try{await navigator.share(payload);close()}
  catch(error){if(error.name!=='AbortError')button.hidden=true}
 }
 if(id==='siteCopy')copy('https://slicefish.com/',true)
 if(id==='native'&&promptEvent){
  const ev=promptEvent;promptEvent=null
  try{await ev.prompt();const result=await ev.userChoice;track('PWA Install Result',{result:result.outcome});close()}catch{install()}
 }
 if(id==='ticker'){
  let paused=ticker.classList.toggle('stopped')
  button.setAttribute('aria-pressed',String(paused))
  button.title=button.ariaLabel=paused?'Resume updates':'Pause updates'
  button.innerHTML=icon(paused?'play':'pause')
 }
 if(id==='zoom')showIllustration(button)
 if(id==='drill'){
  const fish=button.dataset.role==='fish'
  $('#drill-answer').textContent=fish?'Let your friend aim at the middle. Jump to either edge after the ring appears. Return only when the knife has landed.':'Start with a strike in the middle. Watch which side your friend prefers. Aim there on the next swing and see if they repeat it.'
  document.querySelectorAll('[data-act=drill]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
 }
 if(id==='try'){
  const index=Number(button.dataset.answer)
  $('#answer').textContent=['Wait for the tail to settle. A moving shadow can be a better clue than the head.','Good call. A landing is the safest window for one deliberate strike.','An extra tap can land during recovery. Let the board clear before you try again.'][index]
  document.querySelectorAll('[data-answer]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
 }
})
if(location.pathname==='/sandwich-game/'&&new URLSearchParams(location.search).has('daily')){
 $('.nav [aria-current]')?.removeAttribute('aria-current')
 $('.nav [data-tab=daily]').setAttribute('aria-current','page')
}
let refreshTargets=()=>{}
if($('#game')){
 try{
  const {mount}=$('#game').dataset.mode==='duel'?await import('./duel.js'):await import('./game.js')
  game=mount($('#game'),{icon,action,mini,read,save,open:openGame,close,share,track,persistent:()=>persistent,levelsChanged:()=>refreshTargets()})
 }catch(e){
  console.error(e)
  $('#stage').innerHTML='<div class="failure">Could not load this game. <a href="">Reload</a></div>'
 }
}
document.addEventListener('click',e=>{
 const link=e.target.closest('a')
 if(!link)return
 const cards=link.closest('.quickLinks')
 if(link.getAttribute('href')==='/two-player/'){
  const from=cards?'cards':link.closest('.quickActions')?'board':link.closest('header')?'nav':link.closest('.ticker')?'news':link.closest('footer')?'footer':link.closest('.guideDuel')?'guide':'faq'
  track('Duel Link',{from})
 }else if(cards)track('Mode Link',{from:'cards',mode:link.pathname==='/'?'daily':'sandwich'})
})
const targets=$('.targets')
if(targets)import('./targets.js').then(({bindTargets})=>{
 refreshTargets=bindTargets(targets,game?.campaign,track)
 window.addEventListener('pageshow',refreshTargets)
 window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith('sf:'))refreshTargets()})
}).catch(()=>{ /* The static level 100 example remains readable. */ })
if('serviceWorker' in navigator){
 navigator.serviceWorker.register('/sw.js').catch(()=>track('PWA Service Worker Error'))
}
