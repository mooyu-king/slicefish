// All shapes use the same local coordinates in the live rig and the illustrated manual.
export const svg=(w,h,body,extra='')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" ${extra}>${body}</svg>`
const paint=(name,stops,radial=false)=>{
 const tag=radial?'radialGradient':'linearGradient', attr=radial?'cx=".38" cy=".25" r=".78"':'x2="0" y2="1"'
 return `<${tag} id="${name}" ${attr}>${stops.map((s,i)=>`<stop offset="${i/(stops.length-1)}" stop-color="#${s}"/>`).join('')}</${tag}>`
}
export const path=(d,c,l='none',w=1)=>`<path d="${d}" fill="${c}" stroke="${l}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const eye=(x,y,r)=>`<g transform="translate(${x} ${y}) scale(${r/28})">
<g class="blink"><circle r="28" fill="url(#pearl)" stroke="#14516b" stroke-width="3"/>
<g class="iris">${dot(-3,0,20,'#522718')+dot(-3,1,18,'#e5780e')+dot(-4,-1,15,'#071738')+dot(-10,-9,6,'white')+dot(4,4,2.8,'#fffbce')}</g></g></g>`
const fin=(d,lines)=>path(d,'url(#fin)','#c65815',2)+path(lines,'none','#ffcf5b',2)
export function fish(type=0,hero=false) {
 let colors=[['9cffff','0ce0ea','00a8c8','0076a7','005485'],['fff199','ffb336','ff6235','e02c58','a72060'],['e5c4ff','b291fa','7751df','5732bb','381987']][type]
 return svg(320,226,`<defs>${paint('sea',colors,true)+paint('pearl',['ffffff','fffefa','9ddfec'],true)+paint('fin',['ffef87','ff9c19','fa3b08'])+paint('band',['ffb658','ff3820','b71019'])+paint('chin',['fffdee','fff8db','ffc874'])}</defs>
 <g class="swisher">
 ${fin('M209 108Q231 103 258 70Q285 39 312 60Q282 83 297 115Q319 145 296 178Q257 171 240 140L208 126Z','M234 114Q259 104 293 64M237 119Q267 114 285 96M237 126Q274 131 293 166M246 124L290 140')}
 </g>
 ${fin('M68 77Q103 3 198 12Q169 26 169 46Q205 29 227 40L196 90Z','M102 58Q136 24 165 20M138 59L169 27M182 68L206 45')}
 ${fin('M123 174Q148 219 196 212Q175 191 185 164Z','M147 186L178 205')}
 ${path('M16 131C-1 46 129 6 202 75Q223 99 244 105L241 137Q219 139 205 152C135 226 29 194 16 131Z','url(#sea)','#064165',3)}
 ${path('M17 128Q31 105 65 126C126 162 174 166 220 139C166 211 42 214 17 128Z','url(#chin)')}
 ${path('M43 78Q83 23 170 53','none','#ffffff',4)}
 <g opacity=".38" fill="none" stroke="#dbffff" stroke-width="2">${[0,1,2].map(i=>`<path d="M${163+i*14} 102q16 13 0 23m15-13q15 9 1 19"/>`).join('')}</g>
 ${hero?`<g class="ribbon">${path('M163 66Q178 6 245 28Q232 38 225 48Q204 34 178 67Q217 37 258 60L247 85Q219 58 170 76Z','url(#band)','#a9250c',2)}</g>${path('M30 77Q85 9 194 62L180 84Q113 44 26 92Z','url(#band)','#a9250c',2)}`:''}
 ${[0,1,2].map((v)=>dot(144+v*14,128-v*6,6-v,'#ffdb45')).join('')}
 ${eye(48,101,20)+eye(105,100,30)}
 <g class="brows">${path('M23 85Q36 65 65 86M82 80Q113 53 139 77','none','#0c304b',7)}</g>
 <g class="laugh">${path('M43 127Q64 138 101 122Q80 171 53 146Z','#571425','#36152a',2)+path('M56 146Q65 132 84 143Q69 156 56 146Z','#ff7669')+path('M51 129L65 131L58 138Z','white')}</g>
 <g class="shock" opacity="0">${dot(68,141,10,'#38152c')+dot(68,146,4,'#ff806b')}</g>
 <g class="flapper">${fin('M147 135Q194 111 204 179Q159 177 147 135Z','M152 139L194 166M158 134L190 149')}</g>
 ${type===2?path('M120 46Q144 29 178 68L145 63L193 88L154 79L178 104Q159 98 141 78Z','#ffe257'):''}
 ${type===1?path('M155 58Q201 76 204 98Q156 77 155 58M184 67Q215 83 220 100Z','#fff9d9'):''}
 `, 'class="actor" aria-hidden="true"')
}
export const cleaver=svg(230,160,`<defs>${paint('edge',['eef9ff','92b5cc','f8fffe','c9e8f9'])+paint('grip',['fb9753','bb3926','6b1b19'])}</defs>
${path('M112 52L207 6Q223 3 225 22L125 76Z','url(#grip)','#592b2e',4)}
${path('M6 63L124 39L133 63Q113 71 126 98Q105 136 24 151Q10 111 6 63Z','url(#edge)','#183c52',4)}
${path('M21 142Q97 119 124 91L126 97Q96 133 25 149Z','white')}
${dot(29,81,7,'#275472')+dot(161,41,5,'#ffdd7b')+dot(205,20,5,'#ffdd7b')}`,'class="blade" aria-hidden="true"')
export const claw=svg(152,130,`<defs>${paint('scarlet',['ffac65','ff4124','9e1a14'],true)}</defs>
${path('M61 0H91V32H61Z','#8b4422')+path('M51 25L101 25L99 43L52 43Z','#ffcd57','#964016',3)}
${path('M68 35C9 16 -25 103 49 125L44 95L62 99L56 74L76 65L90 85L107 76L102 100L129 116Q172 52 87 34Z','url(#scarlet)','#962425',4)}
${path('M20 62Q29 42 51 43M105 47L122 58','none','#ffc7a4',7)}`,'class="claw" aria-hidden="true"')
// Brine reacts to the previous chop and tracks Pip across the board.
export function brine(){
 const eyes=[42,97].map(x=>`<g transform="translate(${x} 66)">
 ${dot(0,0,24,'#ae351b')+dot(0,-2,19,'#fff7e6')}
 <g class="watch">${dot(-3,3,13,'#472020')+dot(-5,4,9,'#0e2237')+dot(-7,-1,4,'white')}</g></g>`).join('')
 return svg(140,146,`<defs>${paint('shell',['ff995c','ed4321','8c1814'],true)}</defs>
 ${path('M10 110C11 58 129 58 130 109C132 152 5 154 10 110Z','url(#shell)','#8a1d1d',4)}
 ${path('M38 49L31 33C-5 17 36 -5 52 14Q70 -8 93 13C126 0 144 34 109 38L103 54Z','#fffced','#854032',4)}
 ${path('M43 42L99 43','none','#d6def0',7)}
 ${eyes}
 ${path('M32 38L63 52M81 52L107 37','none','#68252a',6)}
 <g class="grin">${path('M47 107Q70 119 95 105Q75 137 47 107Z','#480a0a','#54100c',3)}</g>
 <g class="gasp">${dot(70,110,15,'#54100c')+dot(70,117,6,'#ff9285')}</g>
 ${dot(25,103,5,'#ffae5c')+dot(115,103,5,'#ffae5c')}`,'class="brine" aria-hidden="true"')
}
const veg={
 T:['#b7100b','#ff4b2b',`<ellipse cx="60" cy="42" rx="40" ry="24" fill="#c82310" stroke="#ff9071" stroke-width="4"/>${path('M28 24L95 59M28 60L95 24','none','#ff9670',7)}${[0,1,2,3,4,5,6,7].map(i=>dot(60+31*Math.cos(i*.785),42+16*Math.sin(i*.785),2.5,'#ffe998')).join('')}`],
 P:['#21542f','#72a630',`<ellipse cx="60" cy="42" rx="40" ry="24" fill="#d9ef77" stroke="#a9cd3b" stroke-width="4"/>${[1,2,3,4,5].map(i=>path('M'+(23+i*10)+' 59l12-32','none','#9cbe42',5)).join('')}`],
 C:['#d67d09','#ffcf30',dot(31,43,6,'#f9a517')+dot(75,61,7,'#f49a18')+dot(65,25,4,'#ee9219')],
 L:['#18803b','#78cd26',path('M60 74Q60 39 47 18M59 53L30 39M56 38L81 26M57 59L94 47','none','#c4fc64',5)],
 O:['#763884','#ffd7fa', [46,35,24,13].map(r=>`<ellipse cx="60" cy="42" rx="${r}" ry="${.65*r}" stroke="#ba5db7" fill="none" stroke-width="5"/>`).join('')],
 B:['#9e491d','#f1a543',[20,44,62,88,100,50,72,32].map((x,i)=>path(`M${x} ${[37,50,33,29,48,23,54,27][i]}l5 -2`,'none','#fff3ad',3)).join('')]
}
export function food(id){
 if(id==='F'||id==='S')return portion(id==='F'?1:3)
 const [base,face,inside]=veg[id]
 const d=id==='C'?'M4 21L84 4L116 60L30 78Z':id==='L'?'M18 21Q23 0 49 12Q74-7 84 17Q118 9 108 37Q130 61 94 61Q92 85 72 73Q47 92 35 69Q0 75 11 50Q-7 21 18 21Z':'M5 42a55 36 0 1 0 110 0a55 36 0 1 0-110 0'
 return svg(120,96,`<g transform="translate(0 ${id==='S'?5:12})">${path(d,base,base,3)}</g>${path(d,face,base,3)+inside+path('M22 24Q37 12 62 12','none','#fffee07a',4)}`,'aria-hidden="true" class="food"')
}

// One catch, viewed from above the front edge of the board. Vary the face,
// visible side wall and spacing together so the silhouettes read at phone size.
function serving(n){
 const steak=n===1
 const depth=[0,30,16,6][n], width=[0,142,68,42][n], gap=n===3?10:9
 const [edge,side,top,shine]=[['','','',''],['#8a321a','#cb5022','#ff9938','#ffce65'],['#a72e21','#d94625','#ff8146','#ffbc70'],['#ab3537','#ea4a41','#ff9380','#ffc0a0']][n]
 const fillet='M4 46Q4 34 20 24L55 5Q62 1 71 4L96 19Q103 25 94 37L57 70Q50 76 37 71L10 57Q4 54 4 46Z'
 const pieces=Array.from({length:n},(_,i)=>{
  const x=(190-(width*n+gap*(n-1)))/2+i*(width+gap)
  const y=(n===1?5:n===2?13:19)+(n-1-i)*4
  const sw=steak?2.4:n===2?3.2:4
  const rim=(fill,dy)=>`<g transform="translate(0 ${dy})">${path(fillet,fill,edge,sw)}</g>`
  const wall=`M4 46V${46+depth}Q4 ${53+depth} 12 ${57+depth}L37 ${71+depth}Q50 ${77+depth} 57 ${70+depth}L94 ${37+depth}Q100 ${31+depth} 99 26L54 60Z`
  const bands=steak
    ? ['M23 32L62 53','M38 23L77 43','M54 15L87 33'].map(d=>path(d,'none','#aa3a16',5)+path(d,'none','#73301a',2.3)).join('')
    : ['M16 38Q32 37 38 50T61 61','M30 25Q48 25 53 38T78 47','M48 16Q64 16 69 27T91 35'].map(d=>path(d,'none','#fff2ce',4.3)).join('')
  return `<g transform="translate(${x} ${y}) scale(${width/100} 1)" class="cut-piece">
    <ellipse cx="51" cy="${depth+53}" rx="53" ry="24" fill="#4e170f" opacity=".19"/>
    ${rim(side,depth)+path(wall,side,edge,sw)}
    ${path(`M10 ${49+depth}L39 ${63+depth}Q49 ${68+depth} 56 ${63+depth}L92 ${33+depth}`,'none',steak?'#ed7729':'#ff8a67',steak?6:3)}
    ${steak?path('M19 66L19 82M33 72L33 88M45 82L45 96M61 72L61 91M74 58L74 79M88 47L88 66','none','#a23717',2.6):''}
    ${rim(top,0)+path('M11 45Q16 39 32 47L54 57Q59 60 55 65Q50 70 38 66L14 54Q8 50 11 45',shine)}
    ${path('M13 38L57 11Q64 7 71 11L90 23','none','#ffe2a3',4)+bands}
    ${steak?dot(31,51,2.8,'#ffed99')+dot(64,23,2,'#ae4c1f')+dot(49,58,2.8,'#b15314'):''}
    ${path('M19 36l8 -5','none','#fff3d5',3)}
   </g>`
 }).join('')
 return pieces
}
export const portion=n=>svg(190,120,serving(n),`aria-hidden="true" class="food portion size-${n}"`)
// The live stack and the receipt share a coordinate system. Anchor the fillets
// to the lower bun, regardless of the number of toppings or the screen ratio.
export function sandwich(items,profile){
 const servings=profile||[items[1]==='F'?1:3]
 const bottom=path('M23 159Q157 121 277 159L272 194C268 236 32 236 28 194Z','#d77425','#81371d',5)
  +path('M34 187Q145 218 266 187L266 193Q144 231 34 193Z','#ef9b38')
  +'<ellipse cx="150" cy="161" rx="127" ry="32" fill="#ffda76" stroke="#b75816" stroke-width="4"/>'
 const fill=servings.map((n,i)=>{
  const count=servings.length,w=count===1?240:Math.min(117,300/count)
  const cx=150+(i-(count-1)/2)*(246/count)
  const scaleY=[0,.71,.80,.91][n]
  return `<g transform="translate(${cx} 185) scale(${w/190} ${scaleY}) translate(-95 -${[0,109,106,102][n]})">${serving(n)}</g>`
 }).join('')
 const top=path('M18 63C28-9 272-8 282 63Q310 103 150 103Q-7 103 18 63Z','#e4812b','#78341a',5)
  +path('M18 63C36-12 258-7 282 63Q273 90 148 88Q31 88 18 63Z','#ffb643')
  +path('M48 49Q90 3 207 25','none','#ffd672',8)
  +[[66,57],[89,37],[111,67],[125,47],[150,28],[163,64],[186,43],[209,66],[232,47]].map(([x,y],i)=>path(`M${x-3} ${y}l9 ${i%2?4:-4}`,'none','#fff2b1',5)).join('')
 const layers=items.slice(2).map((id,i)=>{
  if(id==='B')return `<g transform="scale(1 .73)">${top}</g>`
  const [line,face]=veg[id]
  const d=id==='C'?'M18-16H273L295-2L226 29L181 9L29 5Z':id==='L'?'M17-19H281Q311 9 268 7Q243 30 210 8Q197 0 170 14Q146 27 112 7Q91-2 70 12Q41 31 34 9Q-8 12 17-19Z':'M20-9Q37-30 143-30T280-9C302 25 0 26 20-9'
  return `<g transform="translate(0 ${133-17*i})">${path(d,face,line,4)+path('M40 -7Q144 10 259 -6','none','#fffcdc66',4)}</g>`
 }).join('')
 return svg(300,232,bottom+`<g data-plate="${servings.join('')}">${fill}</g>`+layers,'aria-hidden="true" class="sandwich"')
}
const leaf=(x,y,angle,scale=1)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">
 ${path('M0 0Q-37-19-28-39L-18-34Q-24-54-8-66L-3-58L5-82Q23-61 18-43L29-48Q39-17 0 0Z','#47b062','#166749',3)}
 ${path('M0 0L2-60M0-17L-17-32M1-27L15-39','none','#b5e760',3)}</g>`
const lemon=`<g transform="translate(331 95) rotate(29)">
 ${path('M-44 0A44 44 0 0 0 44 0Z','#ffc632','#c47418',2)+path('M-38 2A38 38 0 0 0 38 2Z','#ffe670','#fffecc',5)}
 ${path('M0 1L29 20M0 1L8 34M0 1L-14 32M0 1L-29 19','none','#fffdd8',3)}</g>`
const arrangement={
 1:[[200,143,228]],2:[[125,149,166],[276,144,166]],
 3:[[200,92,152],[122,177,156],[269,180,156]],
 4:[[137,104,135],[267,102,135],[125,185,137],[261,189,137]],
 5:[[142,99,128],[262,99,128],[87,176,114],[201,199,118],[311,176,114]],
 6:[[95,108,110],[204,89,114],[313,109,110],[90,182,112],[200,205,112],[306,184,112]],
 7:[[147,74,104],[250,74,104],[86,146,110],[198,143,110],[308,146,110],[145,216,104],[251,215,104]]
}
// Keep the outside pieces on the oval plate and allow every portion to show.
for(const [size,rows] of Object.entries({8:[3,2,3],9:[3,3,3],10:[3,4,3],11:[3,4,4],12:[4,4,4]})){
 arrangement[size]=rows.flatMap((count,row)=>Array.from({length:count},(_,i)=>{
  const spacing=(row===1?338:282)/count
  return [200+(i-(count-1)/2)*spacing,80+row*67+(i%2?3:-3),Math.min(spacing+1,102)]
 }))
}
export function service(cuts){
 const rim=(x,y,rx,ry,color)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}"/>`
 const plate=rim(201,166,193,131,'#ad754d55')+rim(200,158,193,132,'#4c99a6')+rim(200,148,194,133,'#fffef0')+rim(200,148,187,126,'#176b80')+rim(200,148,181,120,'#a2e3da')+rim(200,148,176,115,'#feffff')+rim(200,148,162,105,'#c3e2dc')+rim(200,151,160,101,'#e9f8ef')
 const garnish=leaf(126,130,-61)+leaf(126,128,-28,.94)+leaf(125,134,-5)+leaf(300,175,65,.88)+leaf(305,167,23)+lemon
 const pieces=cuts.map((n,i)=>{
  const [x,y,w]=arrangement[cuts.length][i]
  return `<g transform="translate(${x} ${y}) rotate(${i%2?6:-5}) scale(${w/190}) translate(-95 -60)" data-pieces="${n}">${serving(n)}</g>`
 }).join('')
 const spice=[[134,120],[215,210],[293,148],[164,209],[102,164],[244,150]].map(([x,y],i)=>`<g transform="translate(${x} ${y}) rotate(${i*47})">${path('M-3 0h7','none','#318d44',5)+path('M-1 -1h4','none','#a0df57',2)+dot(6,6,2,'#fffaac')}</g>`).join('')
 return svg(400,306,plate+garnish+pieces+spice,'class="platter" aria-hidden="true"')
}
