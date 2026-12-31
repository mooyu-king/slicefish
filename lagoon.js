// Compact articulated model. Geometry is shared across the fish materials.
// X points to the nose, Y to the dorsal fin and Z toward the player.
const vertex=`
attribute vec3 pos, normal, paint;
attribute float joint;
uniform vec4 pose, motion, gaze, act;
varying vec3 n, color, local;
varying float tag;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
 vec3 p=pos;
 vec3 norm=normal;
 tag=joint;
 local=p;
 color=paint;
 if(joint==1. && p.y>.4 && p.x>-.7){
   p.y+=act.y*(p.y-.4);
   p.x-=act.y*.16;
 }
 if(joint==2.){
   p.z+=gaze.x*.06;
   p.y+=gaze.y*.055;
 }
 if(joint==2. || joint==3.)p.y=.174+(p.y-.174)*gaze.z;
 if(joint==4.)p.y-=.06*gaze.w;
 if(joint==5.)p.y+=act.z*(.04+abs(p.z)*.26);
 if(joint==5.)p.y=-.13+(p.y+.13)*(1.+gaze.w*.86);
 if(joint==1.)p.z+=sin(motion.x*1.7)*.08*max(0.,.05-p.x);
 float bend=max(0.,-.12-p.x);
 float theta=.29*sin(motion.x-bend*1.55)*bend;
 p.xz=rot(theta)*p.xz;
 norm.xz=rot(theta)*norm.xz;
 p.y+=sin(motion.x*1.4)*bend*.061;
 p.xz=rot(.53+motion.y)*p.xz;
 norm.xz=rot(.53+motion.y)*norm.xz;
 p.y+=act.x*(1.-min(1.,abs(p.x)))*p.y;
 p.xy=rot(motion.z)*p.xy;
 norm.xy=rot(motion.z)*norm.xy;
 p.y*=motion.w;
 p.x*=pose.z;
 norm.x*=pose.z;
 n=norm;
 gl_Position=vec4(pose.xy+p.xy*pose.w*vec2(1.,1.777778),-p.z*.23,1.);
}`
const fragment=`
precision mediump float;
varying vec3 color,n,local;
varying float tag;
uniform vec3 back,side;
uniform float species;
void main(){
 vec3 normal=normalize(n);
 vec3 base=color;
 if(tag<.5){
  float y=local.y;
  base=mix(side,back,smoothstep(-.15,.51,y));
  float band=sin(local.x*12.-.7*y+1.3*y*y);
  if(species==1.)base=mix(base,vec3(1.,.92,.66),smoothstep(.75,.94,band)*(1.-smoothstep(-.13,.02,local.x)));
  if(species==2.)base=mix(base,vec3(.6,.94,1.),smoothstep(.90,.98,sin(local.x*19.+abs(y)*7.))*.67);
  if(species==4.)base=mix(base,vec3(.05,.22,.3),smoothstep(.63,.82,band)*.78);
  if(species==5.)base=mix(base,vec3(.98,.23,.19),smoothstep(.61,.79,band)*.68);
  if(species==6.){
   float dots=length(fract(local.xy*vec2(3.3,3.7))-.5);
   base=mix(base,vec3(.6,.11,.36),1.-smoothstep(.138,.175,dots));
  }
  if(species==7.)base=mix(base,vec3(.96,1.,.55),smoothstep(.83,.93,sin(local.x*13.+y*9.)));
  vec2 uv=local.xy*vec2(8.,9.);
  uv.x+=mod(floor(uv.y),2.)*.5;
  float scales=length(fract(uv)-.5);
  base+=vec3(.15,.20,.18)*smoothstep(.38,.46,scales)*(1.-smoothstep(.46,.5,scales))*(1.-smoothstep(-.26,.18,local.x));
  base=mix(base,vec3(1.,.94,.72),1.-smoothstep(-.34,-.17,y+.055*cos(4.*local.x)));
 }
 if(tag>.5&&tag<1.5){
  if(species==7.)base=vec3(.02,.75,.83);
  if(species==6.)base=vec3(.97,.27,.36);
  float rays=sin(34.*local.y+18.*local.x);
  base+=vec3(.13,.16,.11)*smoothstep(.50,.78,rays);
 }
 float lit=max(0.,dot(normal,normalize(vec3(-.46,.78,.60))));
 float spec=pow(max(0.,dot(normal,normalize(vec3(-.36,.46,.85)))),38.);
 float edge=1.-clamp(normal.z,0.,1.);
 vec3 litColor=base*(.59+.5*lit)+vec3(.026,.043,.066)+spec*.36;
 litColor+=edge*edge*vec3(.0,.09,.13);
 litColor*=1.-smoothstep(.67,1.,edge)*.26;
 if(tag>1.5&&tag<2.5)litColor=base*(.8+.2*lit)+spec*.23;
 if(tag>5.5)litColor=base;
 gl_FragColor=vec4(litColor,1.);
}`
const palettes=[
 ['007bb2','19eae2'],['d12542','ff9438'],['4331a5','ce8cff'],
 ['098473','aee55e'],['bb284f','ff9cc1'],['ec7423','ffdf39'],['ee5182','ffd787'],['273793','00deb7']
]
const rgb=hex=>[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)/255)
function makeMesh(){
 const points=[],indices=[]
 function ball(cx,cy,cz,w,h,d,angle,tint,tag,res=16){
  const a=points.length/10,rows=Math.floor(res*.68),c=Math.cos(angle),s=Math.sin(angle),color=rgb(tint)
  for(let i=0;i<=rows;i++){
   const u=(i/rows-.5)*Math.PI
   for(let j=0;j<=res;j++){
    const v=j/res*2*Math.PI,x=Math.cos(u)*Math.cos(v),y=Math.sin(u),z=Math.cos(u)*Math.sin(v)
    const taper=tag===0?1+x*.31:1
    points.push(cx+c*w*x-s*h*y,cy+(s*w*x+c*h*y)*taper,cz+d*z*taper,
     c*x/w-s*y/h,s*x/w+c*y/h,z/d,...color,tag)
    if(i&&j){
     const t=a+i*(res+1)+j
     indices.push(t-res-2,t-res-1,t,t,t-1,t-res-2)
    }
   }
  }
 }
 ball(0,0,0,1,.60,.48,0,'ffffff',0,44)
 for(const sign of [-1,1]){
  ball(-1.16,sign*.18,0,.51,.172,.085,-sign*.55,'fa6b10',1,22)
  ball(-1.19,sign*.20,.018,.45,.11,.093,-sign*.56,'ffb323',1,20)
 }
 ball(-.16,.521,0,.51,.216,.094,.245,'ff881b',1,20)
 ball(-.10,.558,-.005,.42,.157,.097,.28,'ffb522',1,18)
 ball(-.45,-.395,0,.28,.124,.085,.48,'ef7524',1)
 ball(-.21,-.092,.459,.328,.143,.084,.36,'e8651a',1)
 ball(-.20,-.066,.50,.297,.11,.051,.40,'ffaf31',1)
 // Only the near eye is visible to our side camera. Mirror the entire pose on turns.
 {
  const k=1
  ball(.62,.176,k*.325,.243,.263,.202,0,'124563',3,22)
  ball(.637,.176,k*.33,.238,.242,.205,0,'fffcf2',3,22)
  ball(.735,.176,k*.444,.157,.168,.143,0,'67350d',2,20)
  ball(.754,.176,k*.46,.142,.149,.144,0,'ffac24',2,20)
  ball(.777,.19,k*.484,.128,.138,.141,0,'05152d',2,20)
  ball(.835,.25,k*.585,.051,.05,.052,0,'ffffff',2,12)
  ball(.81,.144,k*.611,.019,.019,.021,0,'d0fbff',2,10)
  ball(.56,.459,k*.305,.165,.042,.061,-.22,'09374c',4,14)
 }
 ball(.964,-.116,.046,.052,.088,.208,0,'712025',5)
 ball(.992,-.151,.081,.041,.042,.118,0,'ff6e50',5)
 for(let i=0;i<3;i++)ball(-.18-i*.14,.175-i*.024,.45-i*.036,.041,.041,.042,0,'fff3a8',6,10)
 return {points:new Float32Array(points),indices:new Uint16Array(indices)}
}
export function fishRenderer(canvas){
 if(!window.WebGLRenderingContext)return null
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'})
 if(!gl)return null
 const program=gl.createProgram()
 for(const [kind,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const shader=gl.createShader(Number(kind))
  gl.shaderSource(shader,String(code));gl.compileShader(shader)
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))return null
  gl.attachShader(program,shader);gl.deleteShader(shader)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null
 gl.useProgram(program)
 const {points,indices}=makeMesh()
 const vertices=gl.createBuffer(),faces=gl.createBuffer()
 gl.bindBuffer(gl.ARRAY_BUFFER,vertices);gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW)
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,faces);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW)
 for(const [i,key] of ['pos','normal','paint','joint'].entries()){
  const attr=gl.getAttribLocation(program,key)
  gl.vertexAttribPointer(attr,key==='joint'?1:3,gl.FLOAT,false,40,12*i)
  gl.enableVertexAttribArray(attr)
 }
 gl.enable(gl.DEPTH_TEST)
 const u=Object.fromEntries(['pose','motion','gaze','act','back','side','species'].map(key=>[key,gl.getUniformLocation(program,key)]))
 const colors=palettes.map(pair=>pair.map(rgb))
 return (s,quiet)=>{
  if(gl.isContextLost())return false
  const width=Math.min(1800,Math.round(canvas.clientWidth*Math.min(2.3,Math.max(1.55,window.devicePixelRatio||1))))
  if(width&&canvas.width!==width){
   canvas.width=width;canvas.height=Math.round(width*9/16);gl.viewport(0,0,width,canvas.height)
  }
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  const now=s.now
  for(const f of [...s.fish].sort((a,b)=>a.y-b.y)){
   gl.clear(gl.DEPTH_BUFFER_BIT)
   const age=now-f.at
   const calm=quiet?0:1
   const bounce=f.phase==='rest'&&age<150?Math.sin(age/150*Math.PI):0
   const tilt=f.phase==='fly'?.51*(1-2*age/(f.end-f.at)):f.phase==='bluff'?.4*Math.sin(age*.019):f.phase==='coil'?-.24:.065*Math.sin(now*.008)
   const height=[1,.96,.84,.78,1.15,1,1.18,.76][f.type]
   const ang=now*.012+f.id*1.47
   const m=f.tease>now?1:f.panic>now?.75:0
   gl.uniform3fv(u.back,colors[f.type][0]);gl.uniform3fv(u.side,colors[f.type][1])
   gl.uniform1f(u.species,f.type)
   const progress=f.pose?Math.min(1,(now-f.poseAt)/(f.poseEnd-f.poseAt)):0
   const weight=Math.sin(Math.PI*progress)
   const faint=f.pose==='faint',wink=f.pose==='wink',cheer=f.pose==='cheer'
   const spin=f.pose==='spin'?6.283185*progress:faint?3.14*Math.min(1,progress*4):
    cheer?-.4*weight:weight*.32*Math.sin(progress*9)
   const scaleY=f.type===6?.14+.12*weight:0
   const sway=cheer?Math.abs(Math.sin(progress*6.283))*3:0
   gl.uniform4f(u.act,scaleY,f.type===7?.85:f.phase==='coil'?-.68:0,m*weight,0)
   const taunt=spin
   const squash=height*(1-.21*bounce*calm)*(1-(f.phase==='coil'?.21:0)*calm)
   const flat=faint?.06:wink?1-.92*weight:calm&&(now+f.id*590)%3100<90?.2:1
   gl.uniform4f(u.pose,f.x*.02-1,1-(f.y-f.z-sway*calm)*.02,f.face,(.172+f.z*.001)*(f.type===4||f.type===6?.92:1))
   gl.uniform4f(u.motion,ang*calm,.085*Math.sin(ang*.4)*calm,(tilt+taunt)*calm,squash)
   gl.uniform4f(u.gaze,Math.tanh((f.x-s.aim.x)*.08)*f.face,Math.tanh((f.y-s.aim.y)*.08),flat,m)
   gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
  }
  return true
 }
}
