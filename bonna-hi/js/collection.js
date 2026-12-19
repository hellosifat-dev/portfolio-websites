const $=s=>document.querySelector(s)
const cards=[...document.querySelectorAll('article')]
const modal=$('dialog'),frame=$('.frame'),photo=frame.querySelector('img')
let list=cards,current=0,pointer=null,moved=false
const strip=document.createElement('div')
strip.className='proofs'
strip.setAttribute('role','group')
strip.setAttribute('aria-label','Choose a painting')
modal.append(strip)
function show(n){
 const opening=!modal.open
 if(opening){
  strip.replaceChildren(...list.map((c,i)=>{
   const b=document.createElement('button'),im=c.querySelector('img').cloneNode()
   b.type='button';b.setAttribute('aria-label',im.alt);im.alt='';b.append(im)
   b.onclick=()=>show(i)
   return b
  }))
 }
 current=(n+list.length)%list.length
 const card=list[current],img=card.querySelector('img')
 frame.classList.remove('zoom')
 photo.style.cssText="";photo.src=img.src;photo.alt=img.alt
 $('#caption').innerHTML=card.querySelector('.caption').innerHTML
 $('#number').textContent=String(current+1).padStart(2,'0')+' / '+list.length
 $('#zoom').textContent='Zoom in'
 if(opening)modal.showModal()
 frame.scrollTo(0,0)
 Array.from(strip.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===current))
 const b=strip.children[current]
 strip.scrollTo({left:b.offsetLeft-(strip.clientWidth-b.clientWidth)/2,behavior:opening||reduceMotion()?'instant':'smooth'})
 if(!reduceMotion())photo.animate([{opacity:.3,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:300})
}
cards.forEach(card=>card.querySelector('button').onclick=()=>show(list.indexOf(card)))
$('#close').onclick=()=>modal.close()
$('#prev').onclick=()=>show(current-1)
$('#next').onclick=()=>show(current+1)
function zoom(e){
 const r=photo.getBoundingClientRect(),ratio=photo.naturalWidth/photo.naturalHeight
 if(!ratio)return
 const w=Math.min(r.width,r.height*ratio),h=w/ratio
 const exact=e?.target===photo&&e.detail
 const x=exact?(e.clientX-r.left-(r.width-w)/2)/w:Number(list[current].dataset.x)/100
 const y=exact?(e.clientY-r.top-(r.height-h)/2)/h:.35
 const on=frame.classList.toggle('zoom')
 $('#zoom').textContent=on?'Fit image':'Zoom in'
 if(on){
  const scale=Math.min(3,Math.max(2,frame.clientWidth/w*1.3))
  photo.style.width=w*scale+'px'
  photo.style.height=h*scale+'px'
  frame.scrollTo(x*w*scale-frame.clientWidth/2,y*h*scale-frame.clientHeight/2)
 }else{photo.style.cssText='';frame.scrollTo(0,0)}
}
$('#zoom').onclick=zoom
photo.onclick=e=>{if(!moved)zoom(e)}
photo.draggable=false
frame.onpointerdown=e=>{moved=false;pointer={x:e.clientX,y:e.clientY,l:frame.scrollLeft,t:frame.scrollTop};photo.setPointerCapture(e.pointerId)}
frame.onpointermove=e=>{
 if(!pointer)return
 const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y
 if(Math.hypot(dx,dy)>7)moved=true
 if(moved&&frame.classList.contains('zoom'))frame.scrollTo(pointer.l-dx,pointer.t-dy)
}
frame.onpointerup=e=>{
 if(!pointer)return
 const dx=e.clientX-pointer.x
 if(!frame.classList.contains('zoom')&&Math.abs(dx)>48&&Math.abs(dx)>Math.abs(e.clientY-pointer.y))show(current-Math.sign(dx))
 pointer=null
}
frame.onpointercancel=()=>{pointer=null}
document.addEventListener('keydown',e=>{
 if(!modal.open)return
 if(e.key==='ArrowRight')show(current+1)
 if(e.key==='ArrowLeft')show(current-1)
 if(e.key.toLowerCase()==='z')zoom()
})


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

const reduceMotion=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||document.body.classList.contains('paused')
for(const button of document.querySelectorAll('.filters button')){
 button.addEventListener('click',()=>{
  if(reduceMotion())return
  list.forEach((card,i)=>{
   const from=document.body.matches('.hello')?'translateY(28px)':document.body.matches('.hey')?'scale(.94) rotate(-2deg)':'translateX(-24px)'
   card.animate([{opacity:0,transform:from},{opacity:1,transform:'none'}],{duration:530,delay:Math.min(i,5)*60,fill:'backwards',easing:'cubic-bezier(.16,1,.3,1)'})
  })
 })
}

