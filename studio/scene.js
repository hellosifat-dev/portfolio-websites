import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const host=document.querySelector('#scene'),s=new T.Scene(),g=new T.Group(),cam=new T.OrthographicCamera(-4.3,4.3,3.945,-3.945,.1,80)
let r
try{r=new T.WebGLRenderer({alpha:true,antialias:true})}catch{host.style.backgroundImage='url(preview.png)';document.querySelector('figcaption').hidden=true}
if(r){
host.append(r.domElement);s.add(g);cam.position.set(0,6,19);cam.lookAt(0,0,0)
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap
s.add(new T.HemisphereLight(0xfffaff,0xe0c7ae,1.65))
let sun=new T.DirectionalLight(0xfff7e8,2.4);sun.position.set(-6,10,6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.016;sun.shadow.radius=5;s.add(sun)
function box(w,h,d,x,y,z,color,rad=.04){
let m=new T.Mesh(new RoundedBoxGeometry(w,h,d,3,rad),new T.MeshStandardMaterial({color}));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m}
const bone=0xd6cfba,dark=0x302f29,orange=0xff5110
let plane=new T.Mesh(new T.PlaneGeometry(80,80),new T.ShadowMaterial({opacity:.14}));plane.rotation.x=-Math.PI/2;plane.position.y=-2.25;plane.receiveShadow=true;s.add(plane)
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
for(let j=0;j<5;j++)for(let k=0;k<14;k++){
if(j===4&&k>3&&k<10)continue
box(j===4&&k===3?1.85:.245,.16,.216,(k-6.5+(j===4&&k===3?3:0))*.27,-1.94,1.81+j*.25,!k&&!j?orange:j===0||k===13||j===4?0x938b7d:0xeee9d9)}
box(.77,.45,1.12,2.64,-2.03,1.83,bone,.21);box(.035,.04,.36,2.64,-1.81,1.56,dark)
g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[2.64,-2.1,1.45],[3,-2.15,.42],[3.25,-2.17,-1],[1,-2.17,-1.6]].map(a=>new T.Vector3(...a))),50,.038,8),new T.MeshStandardMaterial({color:dark})))
let n=0,angle=-.44,start,base
function screen(){
ctx.fillStyle='#ff631a';ctx.fillRect(0,0,768,640);ctx.fillStyle='#241e18'
if(!n){for(let x of [262,454])ctx.fillRect(x,170,52,135)
for(let i=0;i<10;i++)ctx.fillRect(184+i*40,365+[0,1,2,2,2,2,2,2,1,0][i]*35,40,42)}
else{ctx.font='bold 78px Arial';ctx.textAlign='center';ctx.fillText(projects[n-1][0],384,340);ctx.font='36px monospace';ctx.fillText('VIEW WORK ↓',384,432)}
for(let y=0;y<640;y+=6){ctx.fillStyle='#32190020';ctx.fillRect(0,y,768,2)}tex.needsUpdate=true
document.querySelector('#label').textContent='0'+(n+1)+' / 05  '+(n?projects[n-1][0]:'HELLO');draw()}
function draw(){g.rotation.y=angle;r.render(s,cam)}
new ResizeObserver(()=>{r.setSize(Math.min(1600,host.clientWidth*2),Math.min(1468,host.clientHeight*2),false);draw()}).observe(host)
prev.onclick=()=>{n=(n+4)%5;screen()};next.onclick=()=>{n=(n+1)%5;screen()}
host.onpointerdown=e=>{start=e.clientX;base=angle;host.setPointerCapture(e.pointerId)}
host.onpointermove=e=>{if(start!=null){angle=base+(e.clientX-start)*.009;draw()}}
host.onlostpointercapture=()=>start=null;screen()
}
