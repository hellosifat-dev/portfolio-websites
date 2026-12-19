export function opening(pin,shots,enter){
 const root=pin.querySelector('.opening'),face=root.querySelector('.face')
 root.querySelector('.enter').onclick=()=>enter()
 const strips=Array.from({length:9},(_,i)=>{
  const s=document.createElement('div'),img=new Image()
  s.className='slice';s.style.top=i*100/9+'%';s.style.height='11.24%'
  const art=shots[[3,5,1,4,0,2,1,5,0][i]]
  img.src=art.img;img.style.top=-i*100/9+'svh';img.style.objectPosition=art.focus[0]*100+'% 40%'
  s.append(img);root.append(s);return s
 })
 let pose=2,last=-2,x=0,motion=-10
 root.onpointermove=e=>{x=e.clientX/innerWidth-.5;motion=performance.now()}
 return {draw(a,t,px,py,paused){
  root.hidden=a<=.002;root.classList.toggle('exiting',a<.999)
  if(root.hidden)return
  const k=1-a
  const look=paused?0:performance.now()-motion<2400?x:.34*Math.sin(t*1.35)
  const target=Math.round(Math.min(4,Math.max(0,2+look*5)))
  if(t-last>.088||paused){pose=paused?2:pose+Math.sign(target-pose);last=t}
  const frame=pose===2&&!paused&&t%3.95>3.81?3:[0,1,2,4,5][pose]
  face.style.backgroundPosition=(frame%3)*50+'% '+(frame>2?100:0)+'%'
  face.style.transform='translate('+px*2+'%,'+py*1.5+'%)'
  root.style.backgroundColor='rgba(255,203,48,'+Math.max(0,1-k*2)+')'
  for(const el of root.querySelectorAll('.opening-copy,.face,.glance'))el.style.opacity=Math.max(0,1-k*2.2)
  strips.forEach((s,i)=>{
   const u=Math.min(1,Math.max(0,(k-.017*(i*5%9))/.85))
   s.style.transform='translateX('+((i%2?1:-1)*101*(1-2*u))+'%)'
  })
 }}
}

