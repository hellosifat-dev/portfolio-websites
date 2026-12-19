export function opening(pin,shots,enter){
 const root=pin.querySelector('.opening'),cv=root.querySelector('canvas'),g=cv.getContext('2d'),art=new Image()
 art.src=shots[0].img;root.querySelector('button').onclick=()=>enter()
 let w,h,ratio,ring=null,now=0
 const size=()=>{ratio=Math.min(1.6,devicePixelRatio);w=pin.clientWidth;h=pin.clientHeight;cv.width=w*ratio;cv.height=h*ratio;g.scale(ratio,ratio)}
 size();new ResizeObserver(size).observe(pin)
 let sx=0,sy=0
 root.onpointermove=e=>{sx=e.clientX;sy=e.clientY;if(!ring||now-ring.t>.5)ring={x:sx,y:sy,t:now}}
 root.onpointerdown=e=>ring={x:e.clientX,y:e.clientY,t:now}
 return {draw(a,t,px,py,paused){
  root.hidden=a<=.002;root.classList.toggle('exiting',a<.999)
  if(root.hidden||!w)return
  now=t
  const m=w<760,k=1-a,cx=w*(m?.5:.706)+px*20,cy=h*(m?.366:.412)+py*14
  const r=Math.min(w*(m?.415:.239),h*(m?.245:.338))*(1+2.9*k*k)
  const horizon=cy+r*.73
  root.style.opacity=Math.min(1,a*2)
  root.querySelector('.voyage').style.opacity=Math.max(0,1-k*2)
  const bg=g.createLinearGradient(0,0,0,horizon)
  bg.addColorStop(0,'#051529');bg.addColorStop(.62,'#133047');bg.addColorStop(1,'#725660')
  g.fillStyle=bg;g.fillRect(0,0,w,h)
  for(let i=0;i<135;i++){
   const x=w*((i*.61803)%1),y=horizon*((i*i*.349)%1)
   g.fillStyle='rgba(255,241,215,'+(.46+.36*Math.sin(i+t*1.5))+')';g.fillRect(x,y,1+i%2,1+i%2)
  }
  g.strokeStyle='#f8d2a57d';g.lineWidth=1
  for(const f of [1.04,1.13]){g.beginPath();g.arc(cx,cy,r*f,0,Math.PI*2);g.stroke()}
  const angle=t*.126-1.85
  g.fillStyle='#ffcf87';g.beginPath();g.arc(cx+Math.cos(angle)*r*1.13,cy+Math.sin(angle)*r*1.13,5,0,7);g.fill()
  g.save();g.beginPath();g.arc(cx,cy,r,0,7);g.clip()
  if(art.naturalWidth)g.drawImage(art,cx-r*1.36+px*12,cy-r*1.02,r*3.04,r*2.03)
  g.restore()
  for(let j=0;j<2;j++){
   g.fillStyle=j?'#0b2434':'#1b3344';g.beginPath();g.moveTo(0,horizon)
   for(let x=0;x<w+4;x+=3){const fall=Math.min(1,Math.abs(x-cx)/r*.95)
    g.lineTo(x,horizon-fall*(12+8*Math.sin(x*.031+j)+15*Math.sin(x*.009+8*j)+36-15*j+3*Math.sin(x*.23)))}
   g.lineTo(w,horizon);g.fill()
  }
  if(horizon>h)return
  const depth=h-horizon
  const sea=g.createLinearGradient(0,horizon,0,h)
  sea.addColorStop(0,'#17394d');sea.addColorStop(1,'#03101f')
  g.fillStyle=sea;g.fillRect(0,horizon,w,depth)
  for(let j=0;j<depth;j+=2){
   const v=j/depth,shift=(Math.sin(j*.28+t*2)+Math.sin(j*.079-t*1.7)+Math.sin(j*3.51+t))*(1+8*v)
   g.globalAlpha=(.56+.16*Math.sin(j*2+t))*(1-v)**1.4
   g.drawImage(cv,0,Math.max(0,horizon-j*.92-2)*ratio,cv.width,ratio*2,shift,horizon+j,w,2.1)
  }
  g.globalAlpha=1
  if(ring&&t-ring.t<1.6&&ring.y>horizon){
   const u=(t-ring.t)/1.6;g.strokeStyle='rgba(255,212,149,'+(.78*(1-u))+')'
   for(const f of [1,.69,.41]){g.beginPath();g.ellipse(ring.x,ring.y,u*100*f,u*24*f,0,0,7);g.stroke()}
  }
 }}
}

