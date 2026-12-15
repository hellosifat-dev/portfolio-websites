import {createWeather} from './weather.js'
const $=s=>document.querySelector(s)
const hero=$('.hero'), scene=$('.scene'), body=document.body
const hello=body.matches('.hello'),hey=body.matches('.hey')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const toggle=document.createElement('button')
toggle.className='motion'
$('header nav').append(toggle)
const art=[...document.querySelectorAll('article img')]
const shots=(hello?[0,10,12,14,4,1]:hey?[0,1,2,4,8,9]:[0,1,2,3,13,14]).map(n=>art[n])
const seasons=['Monsoon','Autumn','Harvest','Winter','Spring','Summer']
const weather=['rain','fluff','chaff','fog','petals','pollen']
let index=0,elapsed=0,clock=0,paused=reduced.matches,visible=true,last=0,raf=0
let canvas=document.createElement('canvas')
canvas.setAttribute('aria-hidden','true')
scene.append(canvas)
let air,ctx,w,h
if(hello){
 air=createWeather(canvas)
}else if(hey){
 $('.intro').insertAdjacentHTML('afterbegin',`<svg class="ink" viewBox="0 0 310 85" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M5 58 Q80 39 131 51 T303 28 Q234 65 150 58 T29 69"/><path d="M179 52 Q237 50 251 11 Q225 14 216 42 M249 47 Q271 74 293 57 Q277 45 249 47 M260 41 Q291 41 300 11 Q266 15 260 41"/></g></svg>`)
}else{
 ctx=canvas.getContext('2d')
 new ResizeObserver(()=>{
  w=scene.clientWidth;h=scene.clientHeight
  const ratio=Math.min(devicePixelRatio,2)
  canvas.width=w*ratio;canvas.height=h*ratio
  ctx.scale(ratio,ratio)
  water(clock)
 }).observe(scene)
}
function water(t){
 if(!w||!h)return
 const g=ctx,pi=Math.PI
 g.clearRect(0,0,w,h)
 const scale=Math.max(w/1536,h/1024)
 const X=x=>.30*w+(x-460.8)*scale,Y=y=>.38*h+(y-389.12)*scale
 if(index===0){g.save()
 g.translate(X(1126),Y(340))
 const r=150*scale
 const sun=g.createRadialGradient(0,0,0,0,0,r)
 sun.addColorStop(0,'#fff69aaa');sun.addColorStop(1,'#ff902200')
 g.globalAlpha=.68+.26*Math.sin(t*1.6);g.fillStyle=sun;g.fillRect(-r,-r,r*2,r*2)
 g.restore()
 for(let i=0;i<96;i++){
  const y=525+i*4.6, phase=i*73.32, x=1110+Math.sin(phase)*(36+i*1.6)+14*Math.cos(t+phase)
  g.globalAlpha=.36+.33*Math.sin(t*3+phase)
  g.fillStyle='#fff6bb';g.fillRect(X(x),Y(y+4*Math.sin(phase+t)),(14+24*(1+Math.sin(phase+t*2)))*scale,1.2+scale)
 }
 }
 g.strokeStyle='#482b35';g.lineCap='round'
 for(let i=0;i<7;i++){
  const x=(0.94-((t*.041)%1.35)+Math.abs(i-3)*.053)*w
  const y=(.22+.032*(i-3)+.028*Math.sin(t*.64+i))*h
  const s=(.007+.004*(i%3))*w, flap=Math.sin(t*4+i*2.8)*s*.68
  if(x<.43*w)continue
  g.globalAlpha=Math.min(.82,(x/w-.42)*8);g.lineWidth=1+s*.075
  g.beginPath();g.moveTo(x-s,y-flap);g.quadraticCurveTo(x-.25*s,y-.4*s,x,y);g.quadraticCurveTo(x+.25*s,y-.4*s,x+s,y-flap);g.stroke()
 }
 rings=rings.filter(p=>t-p.time<1.7)
 for(const p of rings){
  const u=(t-p.time)/1.7
  g.strokeStyle='#fff5c2';g.lineWidth=1;g.globalAlpha=.75*(1-u)
  for(const r of [65,95]){g.beginPath();g.ellipse(p.x,p.y,r*u,24*u,0,0,2*pi);g.stroke()}
 }
 g.globalAlpha=1
 for(let i=0;i<3;i++){
  g.fillStyle=['#ffdbc755','#f7f7f199','#f7f7f1'][i]
  g.beginPath();g.moveTo(0,h)
  for(let x=0;x<=w+4;x+=4)g.lineTo(x,h-33+i*9+9*Math.sin(7*x/w+t*(1+i*.3)+i)+4*Math.sin(14*x/w-t))
  g.lineTo(w,h);g.fill()
 }
}
const pin=$('.pin'), track=$('.track')
const clamp=(v,max=1)=>Math.max(0,Math.min(max,v))
const layers=shots.map((img,i)=>{
 const el=i?img.cloneNode():scene.querySelector('img')
 el.loading='eager'
 el.className='layer'
 if(i)scene.insertBefore(el,canvas)
 return el
})
const names=hello?seasons:shots.map(s=>s.alt.split(' · ')[1])
const bar=document.createElement('div')
bar.className='reel'
bar.innerHTML='<button class="back" aria-label="Previous scene">←</button><div class="readout"><small class="counter"></small><span class="current"></span></div><div class="timeline"></div><button class="forward" aria-label="Next scene">→</button><small class="hint">Scroll to explore ↓</small>'
pin.append(bar)
const stops=names.map((name,i)=>{
 const b=document.createElement('button')
 b.setAttribute('aria-label',name)
 b.onclick=()=>seek(i)
 $('.timeline').append(b)
 return b
})
const light=document.createElement('div')
light.className='light'
scene.append(light)
let range,position=0,target=0,px=0,py=0,tx=0,ty=0,manual=0,rings=[],brush=[],dirty=true
function measure(){
 range=track.offsetHeight-pin.offsetHeight
 follow()
}
let settle
function follow(){
 target=range>0?clamp(-track.getBoundingClientRect().top/range)*5:manual
 dirty=true
 clearTimeout(settle)
 if(!paused&&target>0&&target<5)settle=setTimeout(()=>{
  target=Math.round(target)
  start()
 },180)
 start()
}
function seek(n){
 n=(n+6)%6
 if(range>0)window.scrollTo({top:scrollY+track.getBoundingClientRect().top+range*n/5,behavior:'smooth'})
 else{manual=n;follow()}
}
$('.back').onclick=()=>seek(index-1)
$('.forward').onclick=()=>seek(index+1)
addEventListener('scroll',follow,{passive:true})
new ResizeObserver(measure).observe(track)
let touch
pin.addEventListener('touchstart',e=>{touch=e.touches[0]},{passive:true})
pin.addEventListener('touchend',e=>{
 if(!touch)return
 const dx=e.changedTouches[0].clientX-touch.clientX
 if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-touch.clientY))seek(index+(dx<0?1:-1))
},{passive:true})
pin.addEventListener('pointermove',e=>{
 if(paused)return
 start()
 const rect=scene.getBoundingClientRect()
 const x=e.clientX-rect.left,y=e.clientY-rect.top
 tx=e.clientX/innerWidth-.5
 ty=(e.clientY-pin.getBoundingClientRect().top)/pin.clientHeight-.5
 if(air){air.pointer(x,y);air.gust(e.movementX*.07)}
 if(hey){
  brush.push({x:e.clientX,y:e.clientY-pin.getBoundingClientRect().top,t:clock})
  if(brush.length>45)brush.shift()
 }
 if(ctx&&(!rings.length||clock-rings.at(-1).time>.09))rings.push({x:clamp(x/rect.width)*rect.width,y:clamp(y/rect.height)*rect.height,time:clock})
 light.style.background='radial-gradient(circle at '+x+'px '+y+'px,rgba(255,232,171,.38),transparent 28%)'
 light.style.opacity=1
})
pin.onpointerleave=()=>{tx=ty=0;start();light.style.opacity=0}
scene.onpointerdown=e=>{
 if(!ctx||paused)return
 const r=scene.getBoundingClientRect()
 rings.push({x:e.clientX-r.left,y:e.clientY-r.top,time:clock})
}
function paint(t){
 const g=canvas.getContext('2d')
 g.clearRect(0,0,canvas.width,canvas.height)
 brush=brush.filter(p=>t-p.t<.64)
 g.lineCap='round'
 for(let i=1;i<brush.length;i++){
  const a=brush[i-1],b=brush[i],k=1-(t-b.t)/.64
  if(Math.hypot(a.x-b.x,a.y-b.y)>120)continue
  g.globalAlpha=.85*k;g.strokeStyle=['#c8441d','#146c5c','#cc8217'][index%3]
  g.lineWidth=1+9*k*i/brush.length
  g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()
  g.strokeStyle='#f7be50';g.lineWidth=1.4;g.beginPath();g.moveTo(a.x,a.y+7);g.lineTo(b.x,b.y+7);g.stroke()
 }
}
if(hey){
 pin.append(canvas)
 new ResizeObserver(()=>{canvas.width=pin.clientWidth;canvas.height=pin.clientHeight}).observe(pin)
}
function render(){
 const n=Math.round(position)
 if(index!==n||dirty){
  index=n
  $('.current').textContent=names[n]
  $('.counter').textContent='0'+(n+1)+' / 06'
  $('.hint').textContent=n===5?'Gallery below ↓':'Scroll to explore ↓'
  stops.forEach((b,i)=>b.setAttribute('aria-pressed',i===n))
  if(hello){
   body.classList.toggle('left',parseFloat(shots[index].style.getPropertyValue('--x'))>=60)
   body.classList.toggle('centered',[1,4].includes(index))
   air.set(paused?null:weather[index])
  }
  dirty=false
 }
 const base=Math.floor(position),u=position-base
 const v=clamp((u-.12)/.76),f=v*v*(3-2*v)
 layers.forEach((el,i)=>{
  const active=i===base||i===base+1&&f>0
  el.style.visibility=active?'visible':'hidden'
  if(!active)return
  const above=i>base
  el.style.opacity=1
  el.style.clipPath='none'
  if(hey){
   el.style.zIndex=above?0:1
   el.style.transformOrigin='bottom left'
   el.style.transform=above?'scale('+(.93+.07*f)+')':'translateX('+(-105*f)+'%) rotate('+(-9*f)+'deg)'
  }else if(hello){
   el.style.transform='translate('+(-px*4)+'%,'+(-py*4)+'%) scale('+(paused?1:1.05+.035*(above?1-f:f))+')'
   if(above)el.style.clipPath='circle('+(f*150)+'% at '+(50+px*90)+'% '+(50+py*90)+'%)'
  }else{
   el.style.transform='scale('+(paused?1:1.045)+') translate('+(-px*4)+'%,'+(-py*4)+'%)'
   if(above){
    const wave=Array.from({length:33},(_,k)=>k*3.125+'% '+(105-110*f+4*Math.sin(k*.4+f*8))+'%')
    el.style.clipPath='polygon(0 100%,'+wave.join(',')+',100% 100%)'
   }
  }
 })
 scene.style.setProperty('--rx',-ty*9+'deg')
 scene.style.setProperty('--ry',tx*11+'deg')
 $('.intro').style.transform='translate3d('+px*26+'px,'+py*17+'px,0)'
 stops.forEach((b,i)=>b.style.setProperty('--amount',clamp(position-i+1)))
}
function tick(ms){
 raf=0
 if(!visible||document.hidden||$('dialog').open)return
 const dt=Math.min(.05,(ms-last)/1000)
 last=ms
 if(!paused)clock+=dt
 const a=paused?1:1-Math.exp(-dt*13)
 const moved=dirty||Math.abs(tx-px)+Math.abs(ty-py)>.0002||position!==target
 px+=(tx-px)*a;py+=(ty-py)*a
 position+=(target-position)*a
 if(Math.abs(position-target)<.002)position=target
 if(moved)render()
 if(ctx)water(clock)
 if(hey&&(brush.length||paused))paint(clock)
 if(!paused&&(moved||ctx||brush.length))start()
}
function start(){if(!raf)raf=requestAnimationFrame(tick)}
function state(){
 manual=index
 tx=ty=0;brush=[];rings=[]
 if(hey)paint(clock)
 light.style.opacity=0
 const inside=track.getBoundingClientRect().top<0&&track.getBoundingClientRect().bottom>=pin.clientHeight
 body.classList.toggle('paused',paused)
 toggle.innerHTML=paused?'▶':'Ⅱ'
 toggle.setAttribute('aria-label',paused?'Play motion':'Pause motion')
 measure()
 if(inside)scrollTo({top:track.offsetTop+range*index/5,behavior:'instant'})
 follow()
}
toggle.onclick=()=>{paused=!paused;state()}
reduced.onchange=e=>{paused=e.matches;state()}
new IntersectionObserver(([e])=>{visible=e.isIntersecting;start()}).observe(pin)
document.addEventListener('visibilitychange',start)
$('dialog').addEventListener('close',start)
state()

