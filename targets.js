import {menus} from './voyage.js'
import {icon} from './icons.js'

// Shared by the static example and the live reference. This never selects a game level.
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
export function bindTargets(root){
 const [previous,next]=root.querySelectorAll('button')
 const field=root.querySelector('input')
 const output=root.querySelector('output')
 let last=menus.length
 function show(n){
  if(!Number.isInteger(n)||n<1||n>menus.length){
   output.textContent='Enter a level from 1 to '+menus.length+'.'
   previous.disabled=next.disabled=true
   return
  }
  last=n
  output.innerHTML=targetStats(n)
  previous.disabled=n===1
  next.disabled=n===menus.length
 }
 const set=n=>{field.value=String(n);show(n)}
 previous.addEventListener('click',()=>set(last-1))
 next.addEventListener('click',()=>set(last+1))
 field.addEventListener('input',()=>show(field.valueAsNumber))
 field.addEventListener('change',()=>set(last))
 field.addEventListener('focus',()=>field.select())
 field.addEventListener('keydown',e=>{if(e.key==='Enter')field.blur()})
 root.querySelector('div').hidden=false
}
