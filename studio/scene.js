import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const host=document.querySelector('#scene'),s=new T.Scene(),g=new T.Group(),cam=new T.OrthographicCamera(-4.3,4.3,3.945,-3.945,.1,80)
let r
try{r=new T.WebGLRenderer({alpha:true,antialias:true})}catch{host.style.backgroundImage='url(preview.png)';document.querySelector('figcaption').hidden=true;document.querySelector('.controls').remove()}
if(r){
host.append(r.domElement);s.add(g);cam.position.set(0,6,19);cam.lookAt(0,0,0)
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap
s.add(new T.HemisphereLight(0xfffaff,0xe0c7ae,1.65))
let sun=new T.DirectionalLight(0xfff7e8,2.4);sun.position.set(-6,10,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.016;sun.shadow.radius=10;s.add(sun)
function box(w,h,d,x,y,z,color,rad=.04){
let m=new T.Mesh(new RoundedBoxGeometry(w,h,d,3,rad),new T.MeshStandardMaterial({color}));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m}
const bone=0xd6cfba,dark=0x302f29,orange=0xff5110
let plane=new T.Mesh(new T.PlaneGeometry(80,80),new T.ShadowMaterial({opacity:.055}));plane.rotation.x=-Math.PI/2;plane.position.y=-2.25;plane.receiveShadow=true;s.add(plane)
function shade(x,z,w,h){
let c=document.createElement('canvas');c.width=c.height=256;let ctx=c.getContext('2d'),gr=ctx.createRadialGradient(128,128,0,128,128,128);gr.addColorStop(0,'#291d11b0');gr.addColorStop(1,'#291d1100');ctx.fillStyle=gr;ctx.fillRect(0,0,256,256);let a=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));a.rotation.x=-Math.PI/2;a.position.set(x,-2.24,z);g.add(a)}
shade(.2,-.5,7,5);shade(0,2.14,6,2);shade(2.65,1.8,1.5,2)
box(3.65,.42,2.55,0,-2.04,-.55,0x9f9785,.1)
box(4,4.55,2.65,0,.43,-.65,bone,.2)
box(4.03,4.56,.82,0,.43,.88,0xe4dec9,.16)
box(3.53,2.99,.22,0,.83,1.26,0x9e9788,.16)
box(3.39,2.85,.23,0,.83,1.32,dark,.18)
const c=document.createElement('canvas');c.width=768;c.height=640;const ctx=c.getContext('2d'),tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
let glass=box(3.19,2.63,.26,0,.83,1.36,dark,.128);glass.material=new T.MeshBasicMaterial({map:tex})
for(let j=0;j<15;j++)box(.022,1.68,.064,2,.99,-1.6+j*.117,0x514e45)
for(let j=0;j<8;j++)box(.07,.34,.04,-1.62+j*.12,-1.25,1.29,dark)
box(1.46,.11,.04,.87,-1.14,1.3,dark);box(.27,.1,.08,1.44,-1.43,1.3,orange)
box(4,.24,1.4,0,-2.1,2.32,bone,.09)
const keys=[];for(let j=0;j<5;j++)for(let k=0;k<14;k++){
if(j===4&&k>3&&k<10)continue
keys.push(box(j===4&&k===3?1.85:.245,.16,.216,(k-6.5+(j===4&&k===3?3:0))*.27,-1.94,1.81+j*.25,!k&&!j?orange:j===0||k===13||j===4?0x938b7d:0xeee9d9,.026))}
box(.77,.45,1.12,2.64,-2.03,1.83,bone,.21);box(.035,.04,.36,2.64,-1.81,1.56,dark)
g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[2.64,-2.1,1.45],[3,-2.15,.42],[3.25,-2.17,-1],[1,-2.17,-1.6]].map(a=>new T.Vector3(...a))),50,.038,8),new T.MeshStandardMaterial({color:dark})))

// Bow the CRT glass and keep the phosphor texture attached to the surface.
glass.geometry=new RoundedBoxGeometry(3.19,2.63,.26,16,.128)
const pos=glass.geometry.attributes.position
for(let i=0;i<pos.count;i++){
 const x=pos.getX(i)/1.6,y=pos.getY(i)/1.32
 pos.setZ(i,pos.getZ(i)+.15*(1-x*x)*(1-y*y))
}
glass.geometry.computeVertexNormals()
const glint={value:0}
glass.material.onBeforeCompile=shader=>{
 shader.uniforms.turn=glint
 shader.fragmentShader='uniform float turn;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
 #include <map_fragment>
 vec2 p=vMapUv-.5;
 float stripe=p.x-.34*p.y+.18+.19*turn;
 float reflection=exp(-70.*stripe*stripe)*smoothstep(-.18,.43,p.y);
 diffuseColor.rgb+=vec3(.29,.24,.21)*reflection;
 diffuseColor.rgb+=vec3(.13,.095,.065)*pow(max(0.,p.y*2.),6.);
 `)
}
const led=box(.11,.05,.04,.24,-1.43,1.31,orange)
led.material.emissive.setHex(0xff4a00)
const glow=new T.PointLight(0xff6611,1,3);glow.position.set(0,.35,2.1);g.add(glow)
for(let k=0;k<16;k++)box(.05,.015,.8,.25+k*.09,2.702,-1.1,0x6f685d,.006)
for(let side of [-1,1]){
 for(let y of [-1.45,2.35])box(.025,.075,.075,side*2,y,-1.64,0x655d50)
}
box(.42,.045,.37,2.64,-1.82,1.57,0xb4ad9d)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let n=0,angle=-.44,start,base,paused=reduced.matches,visible=true,elapsed=0,last=0,boot=paused?1:0,blink=false,tx=0,tilt=0,dragged=false
const spin=document.querySelector('#spin'),reset=document.querySelector('#reset'),label=document.querySelector('#label')
function screen(){
 const fill=ctx.createRadialGradient(355,280,65,380,320,505)
 fill.addColorStop(0,'#ff8531');fill.addColorStop(.74,'#ff5915');fill.addColorStop(1,'#9f2c0c')
 ctx.fillStyle='#201b17';ctx.fillRect(0,0,768,640)
 ctx.save();ctx.translate(384,320);ctx.scale(Math.min(1,.08+boot*4),Math.max(.007,boot*boot));ctx.translate(-384,-320)
 ctx.fillStyle=fill;ctx.fillRect(0,0,768,640);ctx.fillStyle='#271c15'
 if(!n){
 for(let x of [262,454])ctx.fillRect(x,blink?235:170,52,blink?19:135)
 for(let i=0;i<10;i++)ctx.fillRect(184+i*40,365+[0,1,2,2,2,2,2,2,1,0][i]*35,40,42)
 }else{
 ctx.textAlign='center';ctx.font='bold 35px monospace';ctx.fillText('~/projects/0'+n,384,160)
 ctx.font='bold 78px Arial';ctx.fillText(projects[n-1][0],384,305,675)
 ctx.font='30px monospace';ctx.fillText(cases[n-1][2].split(' · ').slice(0,2).join(' + '),384,383)
 ctx.font='bold 31px monospace';ctx.fillText('[ OPEN PROJECT ]',384,496)
 }
 ctx.restore()
 for(let y=0;y<640;y+=6){ctx.fillStyle='#32190022';ctx.fillRect(0,y,768,2)}
 tex.needsUpdate=true
}
function draw(){
 g.rotation.y=angle+(paused||start!=null?0:.067*Math.sin(elapsed*.77)+tilt)
 glint.value=Math.sin(g.rotation.y)
 cam.position.y=6+(paused?0:.34*Math.sin(elapsed*.64));cam.lookAt(0,0,0)
 glow.intensity=boot*1.6;led.material.emissiveIntensity=boot
 r.render(s,cam)
}
function change(step){
 n=(n+step+7)%7;boot=paused?1:0
 label.textContent='0'+(n+1)+' / 07  '+(n?projects[n-1][0]:'HELLO')
 screen();draw()
}
function frame(now){
 requestAnimationFrame(frame)
 if(paused||!visible||now-last<32)return
 const dt=Math.min(.065,(now-last)/1000);last=now;elapsed+=dt;tilt+=(tx-tilt)*.09
 const closing=elapsed%4.3>4.12
 if(boot<1||closing!==blink){blink=closing;boot=Math.min(1,boot+dt*2.4);screen()}
 keys.forEach((key,i)=>{const phase=elapsed*5%17;key.position.y=-1.94-(phase<5&&[17,34,27,45,11][Math.floor(phase)]===i?.078*Math.sin(Math.PI*(phase%1)):0)})
 draw()
}
new IntersectionObserver(([entry])=>visible=entry.isIntersecting).observe(host)
new ResizeObserver(()=>{r.setSize(Math.min(1240,host.clientWidth*devicePixelRatio*1.25),Math.min(1138,host.clientHeight*devicePixelRatio*1.25),false);draw()}).observe(host)
prev.onclick=()=>change(-1);next.onclick=()=>change(1)
host.onpointerdown=e=>{start=e.clientX;base=g.rotation.y;dragged=false;host.setPointerCapture(e.pointerId)}
host.onpointermove=e=>{
 if(start!=null){const dx=e.clientX-start;if(Math.abs(dx)>4)dragged=true;angle=base+dx*.009;draw()}
 else tx=(e.offsetX/host.clientWidth-.5)*.25
}
host.onpointerleave=()=>tx=0
host.onlostpointercapture=()=>{start=null;angle=g.rotation.y-(paused?0:.067*Math.sin(elapsed*.77)+tilt)}
host.onclick=()=>{if(!dragged){if(n)location.hash=projects[n-1][1];else change(1)}}
reset.onclick=()=>{angle=-.44;tx=tilt=elapsed=0;n=0;change(0)}
function motion(){
 spin.textContent=paused?'▶ Play':'Ⅱ Pause';document.body.classList.toggle('paused',paused)
 if(paused){boot=1;blink=false;keys.forEach(key=>key.position.y=-1.94);screen();draw()}
}
spin.onclick=()=>{paused=!paused;motion()}
motion();screen();requestAnimationFrame(frame)
}


function character(){
const stage=document.querySelector('.stage'),wave=document.querySelector('#wave'),walk=document.querySelector('#walk')
let renderer
try{renderer=new T.WebGLRenderer({alpha:true,antialias:true})}catch{stage.innerHTML='<img src="avatar.png" alt="Cartoon Sifat">';walk.parentElement.hidden=true;return}
stage.append(renderer.domElement);renderer.setSize(840,840,false)
const world=new T.Scene(),camera=new T.OrthographicCamera(-3,3,3,-3,.1,40)
camera.position.set(0,1.15,12);camera.lookAt(0,0,0)
world.add(new T.HemisphereLight(0xfff4ee,0xffd4c0,1.65))
for(const [x,y,z,power,color] of [[-4,6,6,2,0xfff6ef],[4,2,-3,3.2,0xffba78],[3,1,5,.55,0xaddaff]]){
 const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);world.add(l)
}
function put(p,m,x,y,z){m.position.set(x,y,z);p.add(m);return m}
const group=(p,x=0,y=0,z=0)=>put(p,new T.Group(),x,y,z)
const mats=new Map()
function shape(p,geo,c,x,y,z){
 if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.75}))
 return put(p,new T.Mesh(geo,mats.get(c)),x,y,z)
}
function oval(p,c,x,y,z,w,h,d){const m=shape(p,new T.SphereGeometry(1,32,24),c,x,y,z);m.scale.set(w,h,d);return m}
function block(p,c,x,y,z,w,h,d,r){return shape(p,new RoundedBoxGeometry(w,h,d,5,r),c,x,y,z)}
function line(p,c,pts,r){return shape(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v))),22,r,10),c,0,0,0)}
const skin=0xb96942,face=0xd88a56,hair=0x211922,ink=0x17131a,hood=0x303442,pants=0x202434,white=0xfff4df,fire=0xff5718
const root=group(world,0,-1.07),body=group(root),head=group(body,0,1.47),eyes=[],limbs=[]
const shadow=oval(world,0x493330,0,-2.58,0,1.22,.055,.85);shadow.material.transparent=true;shadow.material.opacity=.22
block(body,hood,0,.62,0,1.31,1.52,.95,.43)
oval(body,hood,0,1.23,-.19,.85,.43,.64)
block(body,0x252936,0,.015,0,1.22,.21,.86,.1)
block(body,0x383c48,0,.32,.434,.86,.37,.14,.09)
line(body,fire,[[-.1,.87,.49],[-.01,.8,.51],[-.1,.73,.49]],.032)
line(body,white,[[.04,.73,.493],[.18,.73,.493]],.026)
oval(head,face,0,.68,0,1.02,1.08,.92)
oval(head,hair,0,.21,.18,.912,.72,.79)
oval(head,face,0,.75,.205,.958,.863,.79)
oval(head,skin,0,.49,.97,.135,.11,.11)
oval(head,hair,0,1.28,-.23,1.095,.805,.97)
for(let j=0;j<9;j++){
 const a=(j-4)/4
 oval(head,j%3?hair:0x302330,a*.85,1.61-.29*a*a+.10*a,.44-.22*a*a,.32,.36+.08*Math.cos(j),.45).rotation.z=-.47
}
oval(head,hair,-.21,1.6,.62,.76,.33,.34).rotation.z=.22
for(const side of [-1,1]){
 oval(head,skin,side*.979,.56,.025,.178,.26,.15)
 oval(head,hair,side*.895,1.01,.17,.175,.44,.38)
 const eye=group(head,side*.394,.729,.905)
 eye.rotation.y=side*.36
 oval(eye,white,0,0,0,.203,.212,.078)
 const pupil=group(eye)
 oval(pupil,0x342225,0,0,.047,.133,.169,.078)
 oval(pupil,ink,0,0,.097,.093,.117,.043)
 oval(pupil,0xffffff,-.037,.065,.135,.032,.035,.018)
 eyes.push({eye,pupil})
 oval(head,hair,side*.396,1.036,.866,.245,.063,.07).rotation.z=-side*.11
 oval(head,hair,side*.14,.329,.965,.19,.066,.062).rotation.z=-side*.18
 for(let i=0;i<4;i++)oval(head,hair,side*(.39+i*.135),.015+i*.082,.848-i*.109,.148,.226,.10)
 line(body,white,[[side*.21,1.24,.43],[side*.29,1.04,.485],[side*.3,.74,.51]],.022)
 oval(body,fire,side*.3,.73,.51,.034,.06,.036)
 const arm=group(body,side*.61,1.04),elbow=group(arm,0,-.62),palm=group(elbow,0,-.64)
 block(arm,hood,0,-.29,0,.47,.9,.52,.225)
 block(elbow,hood,0,-.255,0,.42,.72,.47,.202)
 block(elbow,0x242732,0,-.54,0,.396,.17,.41,.078)
 oval(palm,face,0,-.14,0,.189,.212,.139)
 oval(palm,face,-side*.16,-.11,.06,.08,.14,.085).rotation.z=-side*.5
 for(let j=0;j<4;j++)oval(palm,face,(j-1.5)*.085,-.297+.022*Math.abs(j-1.5),0,.055,.135,.082)
 const hip=group(root,side*.338,-.016),knee=group(hip,0,-.64),foot=group(knee,0,-.62)
 block(hip,pants,0,-.26,0,.58,.93,.68,.23)
 block(knee,pants,0,-.234,0,.485,.79,.54,.18)
 block(foot,white,0,-.106,.116,.595,.185,.92,.09)
 block(foot,0x353644,0,.033,.09,.56,.287,.83,.135)
 block(foot,fire,0,.02,.466,.45,.095,.08,.04)
 limbs.push({side,arm,elbow,hip,knee,foot,palm})
}
line(head,white,[[-.166,.213,.974],[0,.17,.993],[.166,.213,.974]],.025)
head.clear()
const blinkAmount={value:0},gaze={value:new T.Vector2()}
function loadHead(url){
new T.TextureLoader().load(url,map=>{
 map.colorSpace=T.SRGBColorSpace
 const material=new T.MeshBasicMaterial({map,transparent:true,alphaTest:.12,side:T.DoubleSide})
 material.onBeforeCompile=shader=>{
 shader.uniforms.shut=blinkAmount;shader.uniforms.gaze=gaze
 shader.fragmentShader='uniform float shut; uniform vec2 gaze;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
 vec2 uv=vMapUv;
 vec2 center=uv.x<.5?vec2(.401,.574):vec2(.596,.581);
 vec2 q=uv-center;
 float eye=1.-smoothstep(.76,1.,length(q/vec2(.049,.018)));
 vec4 base=texture2D(map,uv-gaze*eye);
 float lid=eye*(1.-smoothstep(.0,.005,q.y+.016-shut*.04));
 vec4 skin=texture2D(map,vec2(uv.x,center.y-.022));
 diffuseColor*=mix(base,skin,lid*shut);
 `.replace('q.y+.016-shut*.04','-q.y+.016-shut*.04'))
 }
 const geo=new T.PlaneGeometry(2.24,2.24,110,110),v=geo.attributes.position
 for(let i=0;i<v.count;i++){
 const x=v.getX(i),y=v.getY(i)
 const mound=(a,b,c,d)=>Math.exp(-(((x-a)/c)**2+((y-b)/d)**2))
 const z=.14+.53*mound(0,.21,.67,1.03)+.13*mound(0,-.03,.112,.19)+.17*mound(0,-.6,.4,.51)+.13*mound(0,.74,.65,.33)
 v.setZ(i,z)
 }
 put(head,new T.Mesh(geo,material),0,.71,-.12)
})
}
if(location.protocol==='file:'){
 const script=document.createElement('script');script.src='assets/local-head.js';script.onload=()=>loadHead(window.localHead);document.head.append(script)
}else loadHead('assets/head.png')
const desk=group(world,0,-1.45,0)
block(desk,0x804930,0,.43,1.02,2.96,.13,1.15,.054)
for(const s of [-1,1]){block(desk,ink,s*1.29,-.374,1.02,.12,1.55,.71,.05)}
block(desk,hood,0,-.25,0,1.5,.18,1.06,.08)
block(desk,ink,0,-.68,0,.26,.82,.26,.08)
block(desk,0x88919a,0,.53,1,1.83,.08,1,.03)
const lid=block(desk,0x414555,0,1.065,1.56,1.86,1.08,.085,.04);lid.rotation.x=.14
line(desk,fire,[[-.19,1.19,1.63],[-.05,1.08,1.63],[-.19,.97,1.63]],.033)
line(desk,white,[[.02,.97,1.63],[.21,.97,1.63]],.03)
let coding=true
const type=document.querySelector('#type')
type.onclick=()=>{coding=true;mode=false;waving=-12;walk.textContent='Walk';walk.setAttribute('aria-pressed','false')}
let mode=false,t=0,last=0,phase=0,gait=0,lookX=0,lookY=0,active=false,waving=0
const stop=()=>document.body.classList.contains('paused')||matchMedia('(prefers-reduced-motion: reduce)').matches
function hello(){coding=false;waving=t;mode=false;walk.textContent='Walk';walk.setAttribute('aria-pressed','false')}
wave.onclick=hello
walk.onclick=()=>{coding=false;mode=!mode;waving=-10;walk.textContent=mode?'Stop':'Walk';walk.setAttribute('aria-pressed',String(mode))}
stage.onpointermove=e=>{const b=stage.getBoundingClientRect();lookX=(e.clientX-b.left)/b.width*2-1;lookY=(e.clientY-b.top)/b.height*2-1}
stage.onpointerleave=()=>{lookX=lookY=0};stage.onclick=hello
new IntersectionObserver(([e])=>{active=e.isIntersecting;if(active&&!mode&&!coding)waving=t}).observe(stage)
function loop(now){
 requestAnimationFrame(loop)
 if(!active||now-last<32)return
 const dt=Math.min(.055,(now-last)/1000);last=now
 const paused=stop()
 if(!paused)t+=dt
 gait+=((mode&&!paused?1:0)-gait)*.14;phase+=dt*5.2*gait
 const swing=Math.sin(phase),age=t-waving
 const salute=paused?0:Math.max(0,Math.min(1,age*3,(2.55-age)*3))
 root.position.y=-1.07+.026*Math.sin(t*2.7)+.116*gait*Math.abs(swing)
 root.rotation.y=.19*lookX+.09*gait*swing
 body.rotation.z=.026*Math.sin(t*2.2)-.065*salute
 head.rotation.y+=(lookX*.48-head.rotation.y)*.105
 head.rotation.x+=(lookY*.29+.038*Math.sin(t*2.6)-head.rotation.x)*.11
 head.rotation.z=.035*Math.sin(t*1.86)+salute*.085
 const blink=paused?1:Math.min(1,Math.abs((t%3.72)-2.77)*9)
 blinkAmount.value=1-blink;gaze.value.set(lookX*.008,-lookY*.006);for(const {eye,pupil} of eyes){eye.scale.y=.045+.955*blink;pupil.position.set(.044*lookX,-.035*lookY,0)}
 for(const {side,arm,elbow,hip,knee,foot,palm} of limbs){
 const w=side===1?salute:0,step=side*swing*gait
 hip.rotation.x=-.61*step-.15*gait
 knee.rotation.x=.72*Math.max(0,side*Math.cos(phase))*gait
 foot.rotation.x=-(hip.rotation.x+knee.rotation.x)*.78
 arm.rotation.z=side*(.19+.033*Math.sin(2*t)+w*1.33)
 arm.rotation.x=.55*step-.095
 elbow.rotation.z=side*w*(1.19+.41*Math.sin(age*10))
 elbow.rotation.x=-.19-.23*gait
 palm.rotation.z=w*.19*Math.sin(age*10)
 }
 world.rotation.y+=((coding?-.42:0)-world.rotation.y)*.13;desk.visible=coding
 if(coding){
 root.rotation.y=.1*lookX
 root.position.y=-1.22+.018*Math.sin(t*3)
 body.rotation.z=.015*Math.sin(t*3)
 head.rotation.y+=.016;head.rotation.x=.115+lookY*.175+.04*Math.sin(t*3)
 for(const {side,arm,elbow,hip,knee,foot,palm} of limbs){
 hip.rotation.x=-1.45;knee.rotation.x=1.45;foot.rotation.x=.08*Math.sin(4*t)
 arm.rotation.x=-.59;arm.rotation.z=side*.16
 elbow.rotation.x=-.95+.16*Math.sin(t*12+side*1.4);elbow.rotation.z=-side*.53
 palm.rotation.x=.28
 }
 }else for(const {palm} of limbs)palm.rotation.x=0
 renderer.render(world,camera)
}
requestAnimationFrame(loop)
}
character()



