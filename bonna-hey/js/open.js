export function opening(pin,shots,enter){
 const root=pin.querySelector('.opening'),rack=root.querySelector('.rack')
 let goal=0,p=0,drag=null,dist=0,motion=true
 const tiles=shots.map((s,i)=>{
  const b=document.createElement('button'),img=new Image(),name=document.createElement('span')
  img.src=s.img;img.alt='';img.draggable=false;img.style.objectPosition=s.focus[0]*100+'% 35%'
  name.textContent=s.name;b.append(img,name);rack.append(b)
  b.onclick=e=>{if(e.detail&&dist>5)return;const d=delta(i,goal);if(Math.abs(d)<.05)enter(i);else goal+=d}
  return b
 })
 function delta(i,v){return ((i-v+3)%6+6)%6-3}
 root.addEventListener('click',()=>window.dispatchEvent(new Event('scroll')));root.addEventListener('pointerup',()=>window.dispatchEvent(new Event('scroll')));const pick=()=>enter((Math.round(goal)%6+6)%6)
 root.querySelector('.enter').onclick=pick
 root.querySelectorAll('.spin').forEach((b,i)=>b.onclick=()=>goal+=i?1:-1)
 root.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){goal+=e.key==='ArrowRight'?1:-1;e.preventDefault()}}
 rack.onpointerdown=e=>{drag={x:e.clientX,start:goal};dist=0;e.target.setPointerCapture(e.pointerId)}
 rack.onpointermove=e=>{if(!drag)return;dist=Math.abs(e.clientX-drag.x);goal=drag.start+(drag.x-e.clientX)/Math.min(300,innerWidth*.5)}
 rack.onpointercancel=rack.onpointerup=()=>{drag=null;goal=Math.round(goal)}
 return {draw(a,t,x,y,paused){
  root.hidden=a<=.002;root.classList.toggle('exiting',a<.999)
  if(root.hidden)return
  root.style.opacity=Math.min(1,a*2)
  const k=1-a
  p+= (goal-p)*(paused?1:drag?.32:.14)
  const step=tiles[0].offsetWidth*.89
  tiles.forEach((b,i)=>{
   const d=delta(i,p),u=Math.abs(d),z=Math.max(0,1-u)
   b.style.zIndex=Math.round(100-u*20)
   b.style.opacity=Math.min(1,Math.max(0,(2.91-u)*3))
   b.style.transform='translate(-50%,-50%) translate3d('+(d*step*(1+k)+x*32)+'px,'+(u*u*step*.093+Math.sin(t*1.4+i)*4+k*(u-.35)*240)+'px,'+(-u*98+k*z*350)+'px) rotate('+d*10+'deg) rotateY('+(-d*9+x*10)+'deg) rotateX('+(-y*8)+'deg)'
  })
 }}
}


