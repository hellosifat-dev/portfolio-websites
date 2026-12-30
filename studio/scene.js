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
 ctx.font='bold 78px Arial';ctx.fillText(projects[n-1][0],384,305)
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
 n=(n+step+5)%5;boot=paused?1:0
 label.textContent='0'+(n+1)+' / 05  '+(n?projects[n-1][0]:'HELLO')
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
host.onclick=()=>{if(!dragged){if(n)document.getElementById(projects[n-1][1]).scrollIntoView();else change(1)}}
reset.onclick=()=>{angle=-.44;tx=tilt=elapsed=0;n=0;change(0)}
function motion(){
 spin.textContent=paused?'▶ Play':'Ⅱ Pause';document.body.classList.toggle('paused',paused)
 if(paused){boot=1;blink=false;keys.forEach(key=>key.position.y=-1.94);screen();draw()}
}
spin.onclick=()=>{paused=!paused;motion()}
motion();screen();requestAnimationFrame(frame)
}

// Sculpt a shallow relief for the portrait, with the shoulders behind the face.
const portrait=document.querySelector('.portrait'),depth=portrait.querySelector('.depth'),photo=depth.querySelector('img')
function mountPortrait(){
 let renderer
 try{renderer=new T.WebGLRenderer({alpha:true,antialias:true})}catch{return}
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(37,1,.1,12)
 camera.position.z=3.21
 const mesh=new T.PlaneGeometry(2.24,2.24,108,108),points=mesh.attributes.position
 for(let i=0;i<points.count;i++){
 const x=points.getX(i),y=points.getY(i)
 const dome=(u,v,w,h)=>Math.exp(-(((x-u)/w)**2+((y-v)/h)**2))
 const z=.29*dome(0,.24,.54,.71)+.084*dome(-.04,.09,.12,.17)+.05*dome(0,-.22,.29,.22)+.055*dome(0,-.85,1,.27)
 points.setZ(i,z);points.setX(i,x*(1-z/3.21));points.setY(i,y*(1-z/3.21))
 }
 const map=new T.Texture(photo);map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true
 const subject=new T.Mesh(mesh,new T.MeshBasicMaterial({map,transparent:true}));scene.add(subject)
 renderer.setSize(960,960,false);depth.append(renderer.domElement)
 const grid=depth.querySelector('.grid'),tag=portrait.querySelector('code')
 let x=0,y=0,ax=0,ay=0,raf=0
 function render(){
 x+=(ax-x)*.13;y+=(ay-y)*.13
 camera.position.set(x*.78,-y*.52,3.21);camera.lookAt(0,0,.035)
 if(location.protocol==='file:'){photo.style.transform='scale(1.1) translate('+x*4+'%,'+y*3+'%)'}else renderer.render(scene,camera)
 depth.style.transform='rotateX('+(-y*9)+'deg) rotateY('+x*13+'deg)'
 grid.style.transform='translate('+(-x*7)+'%,'+(-y*6)+'%)'
 tag.style.transform='translate3d('+x*25+'px,'+y*18+'px,35px)'
 raf=Math.abs(ax-x)+Math.abs(ay-y)>.002?requestAnimationFrame(render):0
 }
 function point(a,b){ax=a;ay=b;if(!raf)raf=requestAnimationFrame(render)}
 const resetPose=()=>point(0,0)
 const clamp=v=>Math.max(-1,Math.min(1,v))
 document.querySelector('#about').addEventListener('pointermove',e=>{
 if(document.body.classList.contains('paused')||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const rect=portrait.getBoundingClientRect()
 point(clamp(2*(e.clientX-rect.left)/rect.width-1),clamp(2*(e.clientY-rect.top)/rect.height-1))
 })
 for(const type of ['pointerleave','pointercancel','pointerup'])document.querySelector('#about').addEventListener(type,resetPose)
 document.querySelector('#spin')?.addEventListener('click',resetPose)
 render();if(location.protocol!=='file:')photo.style.opacity=0
}
if(photo.complete&&photo.naturalWidth)mountPortrait();else photo.addEventListener('load',mountPortrait,{once:true})

