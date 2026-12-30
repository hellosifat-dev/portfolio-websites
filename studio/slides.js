const overview=document.createElement('section')
overview.id='projects'
overview.innerHTML=`<div class="catalog"><div><h2>Selected work<span>.</span></h2><div class="indexRows">${projects.map(([name,id],i)=>`<a href="#${id}"><small>0${i+1}</small><strong>${name}</strong><em>${cases[i][0]}</em><span>↗</span></a>`).join('')}</div></div><a class="focusPreview"><div>${projects.map(([name,id])=>`<img src="${id}.webp" alt="${name} preview">`).join('')}</div><p></p></a></div>`
const previewLink=overview.querySelector('.focusPreview')
const rows=[...overview.querySelectorAll('.indexRows a')]
function focusProject(i){
 previewLink.href=rows[i].hash
 previewLink.querySelector('p').textContent=captions[i]+' ↗'
 rows.forEach((row,k)=>row.classList.toggle('chosen',k===i))
 previewLink.querySelectorAll('img').forEach((img,k)=>img.classList.toggle('front',k===i))
}
rows.forEach((row,i)=>{
 row.onpointerenter=()=>focusProject(i)
 row.onfocus=()=>focusProject(i)
})
focusProject(0)
document.querySelector('main').append(overview)
const slides=[document.querySelector('.hero'),overview,...document.querySelectorAll('article'),document.querySelector('#about')]
slides[0].id='home'
const bar=document.createElement('footer')
bar.innerHTML='<button aria-label="Previous slide">←</button><small aria-live="polite"></small><button aria-label="Next slide">→</button>'
document.body.append(bar)
const [back,forward]=bar.querySelectorAll('button')
let current=0
function paint(i){
 document.querySelectorAll('header nav a').forEach(a=>{
  const here=(i===8&&a.hash==='#about')||(i>=1&&i<=7&&a.hash==='#work')
  if(here)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')
 })
 if(i>=2&&i<8)focusProject(i-2)
 current=i;bar.style.setProperty('--progress',(i+1)*100/9+'%')
 slides.forEach((el,k)=>{el.hidden=k!==i;el.classList.toggle('visible',k===i)})
 document.querySelector('#work').hidden=i<2||i===8
 bar.querySelector('small').textContent='0'+(i+1)+' / 09   '+(['HOME','WORK','SYNCAURA','BOS','COGNOVA MAIL','SI-AGENT','COGNOVA','SIFAT.CLOUD','ABOUT'][i])
 back.disabled=!i;forward.disabled=i===8
}
let transition
function show(i){
 if(transition)transition.cancel()
 if(current===i||!document.querySelector('.visible')||matchMedia('(prefers-reduced-motion: reduce)').matches){paint(i);return}
 const direction=Math.sign(i-current),main=document.querySelector('main')
 transition=main.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY('+(-direction*28)+'px)'}],{duration:175,easing:'ease-in'})
 transition.onfinish=()=>{
 paint(i)
 transition=main.animate([{opacity:0,transform:'translateY('+direction*42+'px)'},{opacity:1,transform:'none'}],{duration:465,easing:'cubic-bezier(.18,.8,.24,1)'})
 }
}
function route(){const id=location.hash.slice(1);if(id==='main')return;show(id==='work'?1:Math.max(0,slides.findIndex(el=>el.id===id)))}
window.addEventListener('hashchange',route);route()
function step(d){const el=slides[current+d];if(el&&!document.querySelector('.portrait.expanded'))location.hash=el===overview?'work':el.id}
back.onclick=()=>step(-1);forward.onclick=()=>step(1)
let lock=0,lastWheel=0,sum=0
addEventListener('wheel',e=>{
 if(document.querySelector('.portrait.expanded')||e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return
 const now=performance.now()
 if(now-lastWheel>170)sum=0
 lastWheel=now
 if(now<lock)return
 sum+=e.deltaY*(e.deltaMode?32:1)
 if(Math.abs(sum)>34){step(Math.sign(sum));lock=now+620;sum=0}
},{passive:true})
addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey)return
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




