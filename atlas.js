import {menus,regions,perRegion,rating} from './voyage.js'

export function levelPicker({$,tr,icon,open,close,getMap,start}){
 let selected=0,progress
 const regionOf=i=>Math.floor(i/perRegion)
 const number=i=>tr('level')+' '+(i+1)
 const medal=(n,slots=3)=>`<span class="chartStars" role="img" aria-label="${tr('stars')} ${n} / 3">${[1,2,3].slice(0,slots).map(k=>`<i class="${k<=n?'filled':''}">${icon('star')}</i>`).join('')}</span>`
 function show(index){
  progress=getMap()
  const {cleared,total}=progress
  const title=`${tr('levels')} <small>${icon('tick')}${cleared}/${menus.length} ${icon('star')}${total}/${3*menus.length}</small>`
  const options=regions.map(([key],area)=>{
   const first=area*perRegion
   return `<option value="${area}">${first+1}–${first+perRegion} · ${tr(key)}</option>`
  }).join('')
  open('map',title,`<div class="atlas">
   <div class="chartNav">
    <button data-act="west" aria-label="${tr('region')} −1">${icon('left')}</button>
    <label>${icon('flag')}<select aria-label="${tr('region')}" data-region>${options}</select>${icon('down')}</label>
    <button data-act="east" aria-label="${tr('region')} +1">${icon('right')}</button>
   </div>
   <div class="ports"></div>
   <div class="chartDetail" aria-live="polite"></div>
   <button type="button" class="button chartPlay" data-act="sail"></button>
   <p class="chartHelp">${tr('starRule')}</p>
  </div>`)
  $('[data-region]').addEventListener('change',e=>jump(Number(e.target.value)))
  jump(regionOf(index),index)
  $('.ports [aria-pressed=true]')?.focus({preventScroll:true})
  const dialog=$('.atlas').closest('dialog')
  if(dialog)dialog.scrollTop=0
 }
 function jump(area,index){
  if(!regions[area])return
  const first=area*perRegion
  const last=first+perRegion-1
  selected=index??Math.max(first,Math.min(progress.open,last))
  $('[data-region]').value=String(area)
  $('[data-act=west]').disabled=area===0
  $('[data-act=east]').disabled=area===regions.length-1
  const {stars,open:current}=progress
  $('.ports').innerHTML=menus.slice(first,last+1).map((_,offset)=>{
   const i=first+offset
   const locked=i>current
   const status=locked?tr('locked'):stars[i]?tr('stars')+' '+stars[i]+' / 3':tr('play')
   const badge=locked?icon('lock'):stars[i]?medal(stars[i]):icon('play')
   return `<button data-table="${i}" aria-label="${number(i)} · ${status}" ${locked?'disabled':i===current?'aria-current="step"':''}>
    <b>${i+1}</b>${badge}</button>`
  }).join('')
  update()
 }
 function update(){
  const i=selected,plan=menus[i],run=progress.records[i],locked=i>progress.open
  for(const button of $('.ports').children)button.setAttribute('aria-pressed',String(+button.dataset.table===i&&!locked))
  const target=$('[data-act=sail]')
  const detail=$('.chartDetail')
  if(locked){
   detail.innerHTML=`<b>${icon('lock')} ${tr('locked')}</b><span>${tr('unlock')} · ${progress.open+1}</span>`
   target.innerHTML=icon('flag')+number(progress.open)
   return
  }
  const stats=run&&rating(plan,run.swings)===progress.stars[i]?`${tr('best')} ${icon('blade')} ${run.swings} · ${(run.time/1000).toFixed(1)}s`:progress.stars[i]?tr('cleared'):''
  detail.innerHTML=`<b>${number(i)} <span>${icon('fish')} ${plan.goal} ${icon('timer')} ${plan.seconds}s</span></b>
   <div>${medal(3)} ≤ ${plan.par} ${icon('blade')} <em></em> ${medal(2,2)} ≤ ${plan.two} ${icon('blade')}</div>`
  target.innerHTML=`<span>${icon(progress.stars[i]?'retry':'play')} ${tr(progress.stars[i]?'again':'play')} · ${i+1}</span>${stats?`<small>${stats}</small>`:''}`
 }
 function command(el){
  const {act,table}=el.dataset
  if(!el.closest('.atlas'))return
  if(act==='west'||act==='east'){
   jump(regionOf(selected)+(act==='west'?-1:1))
   if(el.disabled)$('[data-region]').focus({preventScroll:true})
  }else if(table!==undefined&&menus[+table]&&+table<=progress.open){
   selected=+table;update()
  }else if(act==='sail'){
   if(selected>progress.open){jump(regionOf(progress.open),progress.open);return 'done'}
   close();start(selected)
   return 'next'
  }
  return 'done'
 }
 return {show,command}
}
