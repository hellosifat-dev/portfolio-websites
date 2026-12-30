const stage=document.querySelector('.stage'),sprite=stage.querySelector('.sprite'),buttons=[...document.querySelectorAll('.actions button')]
let pose=0,frame=0,direction=0,playing=false
const frames=[[0],[4,5,6,7,6,5,4,5,6,7,0,0,1,1,2,3,0,0,0,0,0,0,0,0],[0,1,2,3,2,4,6,7,6,2,1,3,2,4,0,5,0,1,2,3,4,7,6,1]]
function drawFrame(){
 if(!pose)return
 const f=direction&&pose===1&&frame%24>=10?(direction<0?12:14):frames[pose][frame%frames[pose].length]
 sprite.style.backgroundPosition=(f%4)*100/3+'% '+Math.floor(f/4)*100/(pose===2?1:3)+'%'
}
function selectPose(i){
 pose=i;frame=0
 buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 stage.classList.toggle('acting',i!==0);sprite.hidden=!i
 sprite.classList.toggle('typing',i===2);drawFrame()
}
buttons.forEach((b,i)=>b.onclick=()=>selectPose(i))
const still=()=>document.body.classList.contains('paused')||matchMedia('(prefers-reduced-motion: reduce)').matches
new IntersectionObserver(([e])=>playing=e.isIntersecting).observe(stage)
setInterval(()=>{if(playing&&pose&&!still()){frame++;if(pose===1&&frame>=24)frame=10;drawFrame()}},138)
stage.onpointermove=e=>{
 if(still())return
 const r=stage.getBoundingClientRect(),x=2*(e.clientX-r.left)/r.width-1
 direction=Math.abs(x)>.34?Math.sign(x):0
 stage.style.setProperty('--angle',x*22+'deg')
}
stage.onpointerleave=()=>{direction=0;stage.style.setProperty('--angle','0deg')}
stage.onclick=()=>selectPose((pose+1)%3);stage.tabIndex=0;stage.setAttribute('role','button');stage.setAttribute('aria-label','Switch illustration');stage.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();stage.click()}}
selectPose(0)

