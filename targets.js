import {menus} from './voyage.js'
import {icon} from './icons.js'

// Looking up a target never changes progress. Only the play button starts a round.
export function targetStats(level){
 const {goal,seconds,par,two}=menus[level-1]
 return `<span>Catch <b>${goal} fish</b></span><span>Time <b>${seconds}s</b></span><span>3 stars <b>≤ ${par}</b></span><span>2 stars <b>${par+1}–${two}</b></span>`
}
export function targetTool(){
 return `<div class="targets" role="group" aria-label="Swing targets by level">
 <div hidden><label for="level-number">${icon('star')} Level</label>
 <button type="button" aria-label="Previous level targets">${icon('left')}</button>
 <input id="level-number" type="number" min="1" max="${menus.length}" value="${menus.length}" inputmode="numeric" aria-label="Level number" required>
 <button type="button" aria-label="Next level targets" disabled>${icon('right')}</button></div>
 <output for="level-number" aria-live="polite" aria-atomic="true">${targetStats(menus.length)}</output></div>`
}
export function bindTargets(root,campaign=null,track=(_name,_props)=>{}){
 const [previous,next]=root.querySelectorAll('button')
 const field=root.querySelector('input')
 const output=root.querySelector('output')
 const entry=root.ownerDocument.createElement('div')
 entry.className='levelStart'
 entry.hidden=true
 entry.innerHTML='<small></small><button type="button"></button>'
 const label=entry.querySelector('small'),play=entry.querySelector('button')
 if(campaign)root.append(entry)
 let last=menus.length
 function refresh(){
  if(!campaign||!field.validity.valid){entry.hidden=true;return}
  const {open,active}=campaign.status()
  const locked=last>open
  label.hidden=active||!locked
  label.innerHTML=label.hidden?'':icon('lock')+'Level '+last+' locked'
  const level=locked?open:last
  play.dataset.level=active?'':String(level)
  play.innerHTML=active?icon('up')+'Back to game':icon('play')+'Play level '+level
  entry.hidden=false
 }
 play.addEventListener('click',()=>{
  if(!campaign||entry.hidden||!field.validity.valid)return
  const choice=play.dataset.level
  refresh()
  if(play.dataset.level===choice)campaign.play(Number(choice))
 })
 function show(n){
  if(!Number.isInteger(n)||n<1||n>menus.length){
   output.textContent='Enter a level from 1 to '+menus.length+'.'
   previous.disabled=next.disabled=true
   entry.hidden=true
   return
  }
  last=n
  output.innerHTML=targetStats(n)
  previous.disabled=n===1
  next.disabled=n===menus.length
  refresh()
 }
 const report=()=>track('Level Lookup',{level:last})
 const set=n=>{field.value=String(n);show(n);report()}
 previous.addEventListener('click',()=>set(last-1))
 next.addEventListener('click',()=>set(last+1))
 field.addEventListener('input',()=>show(field.valueAsNumber))
 field.addEventListener('change',()=>{
  if(field.validity.valid){show(field.valueAsNumber);report()}
  else{field.value=String(last);show(last)}
 })
 field.addEventListener('focus',()=>field.select())
 field.addEventListener('keydown',e=>{if(e.key==='Enter')field.blur()})
 root.querySelector('div').hidden=false
 refresh()
 return refresh
}
