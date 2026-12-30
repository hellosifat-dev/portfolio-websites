const slides=[document.querySelector('.hero'),...document.querySelectorAll('article'),document.querySelector('#about')]
slides[0].id='home'
const bar=document.createElement('footer')
bar.innerHTML='<button aria-label="Previous slide">←</button><small aria-live="polite"></small><button aria-label="Next slide">→</button>'
document.body.append(bar)
const [back,forward]=bar.querySelectorAll('button')
let current=0
function show(i){
 current=i
 slides.forEach((el,k)=>{el.hidden=k!==i;el.classList.toggle('visible',k===i)})
 document.querySelector('#work').hidden=i===0||i===5
 bar.querySelector('small').textContent='0'+(i+1)+' / 06   '+(['HOME','SYNCAURA','BOS','COGNOVA MAIL','SI-AGENT','ABOUT'][i])
 back.disabled=!i;forward.disabled=i===5
}
function route(){const id=location.hash.slice(1);show(id==='work'?1:Math.max(0,slides.findIndex(el=>el.id===id)))}
window.addEventListener('hashchange',route);route()
function step(d){const el=slides[current+d];if(el)location.hash=el.id}
back.onclick=()=>step(-1);forward.onclick=()=>step(1)
let lock=0,lastWheel=0,sum=0
addEventListener('wheel',e=>{
 if(e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return
 const now=performance.now()
 if(now-lastWheel>170)sum=0
 lastWheel=now
 if(now<lock)return
 sum+=e.deltaY*(e.deltaMode?32:1)
 if(Math.abs(sum)>34){step(Math.sign(sum));lock=now+760;sum=0}
},{passive:true})
addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey)return
 if(['ArrowDown','ArrowRight','PageDown'].includes(e.key))step(1)
 if(['ArrowUp','ArrowLeft','PageUp'].includes(e.key))step(-1)
})
let touch
addEventListener('touchstart',e=>touch=e.touches[0],{passive:true})
addEventListener('touchend',e=>{
 if(!touch)return
 const dx=touch.clientX-e.changedTouches[0].clientX,dy=touch.clientY-e.changedTouches[0].clientY
 if(Math.abs(dy)>48&&Math.abs(dy)>Math.abs(dx))step(Math.sign(dy))
 touch=null
})
