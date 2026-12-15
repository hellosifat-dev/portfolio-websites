const $ = s=>document.querySelector(s)
const cards=[...document.querySelectorAll('article')]
const modal=$('dialog'), frame=$('.frame'), photo=frame.querySelector('img')
let list=cards, current=0
function show(n){
 current=(n+list.length)%list.length
 const card=list[current], img=card.querySelector('img')
 frame.classList.remove('zoom')
 photo.src=img.src
 photo.alt=img.alt
 $('#caption').innerHTML=card.querySelector('.caption').innerHTML
 $('#number').textContent=(current+1)+' / '+list.length
 $('#zoom').textContent='Zoom in'
 if(!modal.open)modal.showModal()
}
cards.forEach(card=>card.querySelector('button').onclick=()=>show(list.indexOf(card)))
$('#close').onclick=()=>modal.close()
$('#prev').onclick=()=>show(current-1)
$('#next').onclick=()=>show(current+1)
document.addEventListener('keydown',e=>{
 if(!modal.open)return
 if(e.key==='ArrowRight')show(current+1)
 if(e.key==='ArrowLeft')show(current-1)
})
$('#zoom').onclick=photo.onclick=()=>{
 const on=frame.classList.toggle('zoom')
 $('#zoom').textContent=on?'Fit image':'Zoom in'
 frame.scrollLeft=(frame.scrollWidth-frame.clientWidth)*parseFloat(photo.style.getPropertyValue('--x')||list[current].dataset.x)/100
 frame.scrollTop=(frame.scrollHeight-frame.clientHeight)*.35
}
let start
frame.ontouchstart=e=>start=e.touches[0].clientX
frame.ontouchend=e=>{
 const dx=e.changedTouches[0].clientX-start
 if(!frame.classList.contains('zoom')&&Math.abs(dx)>55)show(current-Math.sign(dx))
}
document.querySelectorAll('.filters button').forEach(b=>b.onclick=()=>{
 $('.filters [aria-pressed=true]').setAttribute('aria-pressed',false)
 b.setAttribute('aria-pressed',true)
 cards.forEach(c=>c.hidden=b.value!=='All'&&c.dataset.group!==b.value)
 list=cards.filter(c=>!c.hidden)
 $('#total').textContent=list.length+' works'
})
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(e.isIntersecting)e.target.classList.add('seen')
}),{rootMargin:'80px'})
cards.forEach(c=>observer.observe(c))
if($('.hello')){
 const covers=cards.slice(0,4)
 let pos=0
 function slide(delta){
  pos=(pos+delta+4)%4
  const copy=covers[pos].querySelector('img').cloneNode()
  copy.loading='eager'
  $('.scene').replaceChildren(copy)
  $('.counter').textContent='0'+(pos+1)+'   /   04'
  $('.hello').classList.toggle('left',Number(covers[pos].dataset.x)>60)
 }
 $('.back').onclick=()=>slide(-1)
 $('.forward').onclick=()=>slide(1)
}
if($('.hi'))window.addEventListener('scroll',()=>$('.tide').style.transform='scaleX('+(scrollY/(document.documentElement.scrollHeight-innerHeight||1))+')',{passive:true})
