const stage=document.querySelector('.stage'),sprite=stage.querySelector('.sprite'),person=stage.querySelector('.person')
const pauseButton=document.querySelector('#pose'),waveButton=document.querySelector('#wave'),codeButton=document.querySelector('#type')
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
const greeting=[[1,550],[4,130],[5,180],[6,220],[5,220],[6,220],[5,180],[4,140],[1,1000],[3,105]]
const resting=[[1,1420],[0,1250],[1,500],[3,115],[1,1100],[8,730],[1,580],[7,1250],[1,1600],[3,105],[1,750],[2,1210],[1,1350]]
const coding=[0,1,2,3,2,4,6,7,6,2,1,3,2,4,0,5,0,1,2,3,4,7,6,1].map(f=>[f,f===5?115:166])
let visible=false,paused=reducedMotion.matches,sequence=greeting,index=0,side=1,tracking=false,timer,expiry
function draw(){
 let f=sequence[index][0]
 if(sequence===resting&&tracking&&f!==3)f=side
 const typing=sequence===coding
 const el=typing?sprite:person
 el.style.backgroundPosition=(f%(typing?4:3))*100/(typing?3:2)+'% '+Math.floor(f/(typing?4:3))*100/(typing?1:2)+'%'
}
function run(){
 clearTimeout(timer)
 draw()
 pauseButton.textContent=paused?'Play':'Pause'
 if(paused||!visible||document.hidden||document.body.classList.contains('paused'))return
 timer=setTimeout(()=>{
 if(++index===sequence.length){index=0;if(sequence===greeting)sequence=resting}
 run()
 },sequence[index][1])
}
function select(sequenceToPlay){
 sequence=sequenceToPlay;index=0;tracking=false
 const typing=sequence===coding
 stage.classList.toggle('acting',typing);sprite.hidden=!typing
 codeButton.textContent=typing?'Seat':'Code'
 run()
}
pauseButton.onclick=()=>{
 if(document.body.classList.contains('paused'))document.querySelector('#spin')?.click()
 paused=!paused;run()
}
waveButton.onclick=()=>{if(document.body.classList.contains('paused'))document.querySelector('#spin')?.click();paused=false;select(greeting)}
codeButton.onclick=()=>select(sequence===coding?resting:coding)
stage.onclick=waveButton.onclick
stage.tabIndex=0;stage.setAttribute('role','button');stage.setAttribute('aria-label','Wave hello')
stage.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();stage.click()}}
const about=document.querySelector('#about')
about.onpointermove=e=>{
 if(paused||sequence!==resting)return
 const r=stage.getBoundingClientRect(),x=(e.clientX-r.left)/r.width
 side=x<.37?0:x>.63?2:1;tracking=true;draw()
 clearTimeout(expiry);expiry=setTimeout(()=>{tracking=false},1800)
}
about.onpointerleave=()=>tracking=false
new IntersectionObserver(([e])=>{
 visible=e.isIntersecting
 if(visible&&document.body.classList.contains('paused'))paused=true; if(visible&&!paused&&sequence!==coding)select(greeting);else run()
}).observe(stage)
document.addEventListener('visibilitychange',run)
reducedMotion.onchange=()=>{paused=reducedMotion.matches;run()}
sprite.classList.add('typing')
select(greeting)

