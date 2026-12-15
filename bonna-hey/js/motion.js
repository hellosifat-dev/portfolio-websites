import {createWeather} from './weather.js'
const $=s=>document.querySelector(s)
const hero=$('.hero'), scene=$('.scene'), body=document.body
const hello=body.matches('.hello'),hey=body.matches('.hey')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const toggle=document.createElement('button')
toggle.className='motion'
$('header nav').append(toggle)
const art=[...document.querySelectorAll('article img')]
const shots=(hello?[0,10,12,14,4,1]:hey?[0,1,2,4,8,9]:[0]).map(n=>art[n])
const seasons=['Monsoon','Autumn','Harvest','Winter','Spring','Summer']
const weather=['rain','fluff','chaff','fog','petals','pollen']
let index=0,elapsed=0,clock=0,paused=reduced.matches,visible=true,last=0,raf=0
let canvas=document.createElement('canvas')
canvas.setAttribute('aria-hidden','true')
scene.append(canvas)
let air,ctx,w,h
if(hello){
 air=createWeather(canvas)
 $('.pager').insertAdjacentHTML('afterbegin','<span class="season"></span>')
}else if(hey){
 hero.insertAdjacentHTML('beforeend','<div class="pager"><button class="back" aria-label="Previous print">←</button><small class="counter"></small><button class="forward" aria-label="Next print">→</button></div>')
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
function update(){
 if(hello||hey){
  $('.counter').textContent='0'+(index+1)+' / 06'
  if(hello){
   $('.season').textContent=seasons[index]
   body.classList.toggle('left',parseFloat(shots[index].style.getPropertyValue('--x'))>=60)
   body.classList.toggle('centered',[1,4].includes(index))
   air.set(paused?null:weather[index])
  }
 }
 toggle.innerHTML=paused?'▶':'Ⅱ'
 toggle.setAttribute('aria-label',paused?'Play motion':'Pause motion')
 body.classList.toggle('paused',paused)
}
function next(d){
 const old=scene.querySelector('img:not(.out)')
 index=(index+6+d)%6
 const img=shots[index].cloneNode()
 img.loading='eager'
 scene.querySelector('.out')?.remove()
 old.className='out'
 scene.insertBefore(img,old)
 if(paused)old.remove()
 else{
  const frames=hey?[{transform:'none'},{transform:'translateY(-3%) rotate('+d*3+'deg)',offset:.28},{transform:'translateX('+(-d*107)+'%) rotate('+(-d*12)+'deg)',opacity:0}]
   :[{clipPath:'inset(0 0 0 0)',opacity:1},{clipPath:'inset(0 0 0 100%)',opacity:.22}]
  old.animate(frames,{duration:hey?900:1350,easing:'cubic-bezier(.65,0,.22,1)',fill:'forwards'}).onfinish=()=>old.remove()
 }
 elapsed=0
 update()
}
if(hello||hey){
 $('.back').onclick=()=>next(-1)
 $('.forward').onclick=()=>next(1)
 let x,y
 hero.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true})
 hero.addEventListener('touchend',e=>{
  const dx=e.changedTouches[0].clientX-x
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-y))next(dx<0?1:-1)
 })
}
let rings=[]
scene.addEventListener('pointermove',e=>{
 if(paused)return
 const rect=scene.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top
 if(air){air.pointer(x,y);air.gust(e.movementX*.09)}
 if(hey){
  scene.style.setProperty('--rx',(y/rect.height-.5)*-9+'deg')
  scene.style.setProperty('--ry',(x/rect.width-.5)*10+'deg')
 }
 if(ctx&&y>h*.5&&(!rings.length||clock-rings.at(-1).time>.16))rings.push({x,y,time:clock})
})
scene.onpointerleave=()=>{scene.style.removeProperty('--rx');scene.style.removeProperty('--ry')}
scene.onpointerdown=e=>{if(ctx&&!paused)rings.push({x:e.offsetX,y:e.offsetY,time:clock})}
function water(t){
 if(!w||!h)return
 const g=ctx,pi=Math.PI
 g.clearRect(0,0,w,h)
 const scale=Math.max(w/1536,h/1024)
 const X=x=>.30*w+(x-460.8)*scale,Y=y=>.38*h+(y-389.12)*scale
 g.save()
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
function tick(ms){
 raf=0
 if(!visible||paused||document.hidden||$('dialog').open)return
 const dt=Math.min(.05,(ms-last)/1000)
 last=ms;clock+=dt;elapsed+=dt
 if(ctx)water(clock)
 else{
  $('.pager').style.setProperty('--progress',Math.min(1,elapsed/8))
  if(elapsed>=8)next(1)
 }
 raf=requestAnimationFrame(tick)
}
function start(){if(!raf)raf=requestAnimationFrame(tick)}
toggle.onclick=()=>{paused=!paused;update();start()}
reduced.onchange=e=>{paused=e.matches;update();start()}
new IntersectionObserver(([e])=>{visible=e.isIntersecting;start()}).observe(hero)
document.addEventListener('visibilitychange',start)
$('dialog').addEventListener('close',start)
update()
start()

