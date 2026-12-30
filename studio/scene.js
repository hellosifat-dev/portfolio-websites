import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const host = document.querySelector('#scene')
const controls = document.querySelector('.controls')
const caption = document.querySelector('figcaption')
const spin = document.querySelector('#spin')
const reset = document.querySelector('#reset')
const label = document.querySelector('#label')
const next = document.querySelector('#next')
const prev = document.querySelector('#prev')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const pad = i => String(i).padStart(2, '0')

function fallback() {
  host.style.backgroundImage = 'url(preview.png)'
  host.style.cursor = 'default'
  host.setAttribute('role', 'img')
  host.setAttribute('aria-label', 'Retro computer with a smiling pixel face')
  host.removeAttribute('tabindex')
  host.querySelector('canvas')?.remove()
  caption.hidden = true
  controls.style.display = 'none'
}

function start() {
  let r
  try {
    r = new T.WebGLRenderer({alpha: true, antialias: true, powerPreference:'low-power'})
  } catch { fallback(); return }
  const s = new T.Scene()
  const g = new T.Group()
  const cam = new T.OrthographicCamera(-4.3,4.3,3.945,-3.945,.1,80)
  host.append(r.domElement)
  host.setAttribute('role','button')
  host.tabIndex = 0
  r.domElement.setAttribute('aria-hidden', 'true')
  s.add(g)
  cam.position.set(0,6,19)
  cam.lookAt(0,0,0)
  r.shadowMap.enabled = true
  r.shadowMap.type = T.PCFShadowMap
  s.add(new T.HemisphereLight(0xfffaff,0xe0c7ae,1.65))
  const sun = new T.DirectionalLight(0xfff7e8,2.4)
  sun.position.set(-6,10,6)
  sun.castShadow = true
  sun.shadow.mapSize.set(768,768)
  sun.shadow.normalBias = .016
  sun.shadow.radius = 6
  s.add(sun)

  // Combine fixed pieces and moving keycaps separately to keep the draw count low.
  const parts = [],cache=new Map()
  const bone = 0xd6cfba, dark = 0x302f29, orange = 0xff5110
  function shape(w,h,d,x,y,z,color,rad=.04,segments=2) {
    const key=[w,h,d,segments,rad].join()
    if(!cache.has(key)) cache.set(key,new RoundedBoxGeometry(w,h,d,segments,rad))
    const geo=new T.BufferGeometry().copy(cache.get(key))
    geo.translate(x,y,z)
    const tint = new T.Color(color)
    const colors = new Float32Array(geo.attributes.position.count*3)
    for(let i=0;i<colors.length;i+=3)tint.toArray(colors,i)
    geo.setAttribute('color',new T.BufferAttribute(colors,3))
    return geo
  }
  function box(...args){parts.push(shape(...args))}
  function solid(geo,material) {
    const m = new T.Mesh(geo,material)
    m.castShadow = m.receiveShadow = true
    g.add(m)
    return m
  }
  function finishTexture(c) {
    const tex = new T.CanvasTexture(c)
    tex.colorSpace = T.SRGBColorSpace
    tex.anisotropy = Math.min(r.capabilities.getMaxAnisotropy(),4)
    return tex
  }
  const plane = new T.Mesh(new T.PlaneGeometry(80,80),new T.ShadowMaterial({opacity:.058}))
  plane.rotation.x = -Math.PI/2
  plane.position.y = -2.25
  plane.receiveShadow = true
  s.add(plane)

  const shadeMap = document.createElement('canvas')
  shadeMap.width = shadeMap.height = 128
  const sh = shadeMap.getContext('2d')
  const gradient = sh.createRadialGradient(64,64,0,64,64,64)
  gradient.addColorStop(0,'#291d11b0')
  gradient.addColorStop(.47,'#291d115a')
  gradient.addColorStop(1,'#291d1100')
  sh.fillStyle = gradient
  sh.fillRect(0,0,128,128)
  const softShadow = new T.MeshBasicMaterial({map:finishTexture(shadeMap),transparent:true,depthWrite:false})
  function shade(x,z,w,h){
    const mesh = new T.Mesh(new T.PlaneGeometry(w,h),softShadow)
    mesh.rotation.x = -Math.PI/2
    mesh.position.set(x,-2.24,z)
    g.add(mesh)
  }
  shade(.2,-.5,6.5,5)
  shade(0,2.2,6.1,2.45)
  shade(2.66,1.81,1.7,2.15)
  box(3.65,.42,2.55,0,-2.04,-.55,0x9f9785,.1)
  box(4,4.55,2.65,0,.43,-.65,bone,.2,4)
  box(3.985,4.27,.085,0,.43,.5,0x988d78,.042)
  box(4.03,4.56,.82,0,.43,.88,0xe4dec9,.16,5)
  box(3.53,2.99,.22,0,.83,1.26,0x9e9788,.16,4)
  box(3.39,2.85,.23,0,.83,1.32,dark,.18,4)
  const c = document.createElement('canvas')
  c.width = 768
  c.height = 640
  const ctx = c.getContext('2d')
  const tex = finishTexture(c)
  const glass = solid(new RoundedBoxGeometry(3.19,2.63,.26,12,.128),new T.MeshBasicMaterial({map:tex}))
  glass.position.set(0,.83,1.36)
  // Moulded vents and floppy drive recess.
  for (const side of [-1,1]) {
    for(let j=0;j<15;j++) box(.022,1.68,.064,side*2,.99,-1.6+j*.117,0x514e45,.01,1)
    for(const y of [-1.45,2.35]) box(.025,.075,.075,side*2,y,-1.64,0x655d50)
  }
  for(let k=0;k<16;k++)box(.05,.015,.8,.25+k*.09,2.702,-1.1,0x6f685d,.006,1)
  for(let j=0;j<8;j++)box(.07,.34,.04,-1.62+j*.12,-1.25,1.29,dark,.015,1)
  box(1.57,.195,.03,.87,-1.14,1.295,0xb7aa90)
  box(1.46,.105,.04,.87,-1.14,1.3,dark)
  box(.31,.14,.04,1.44,-1.43,1.3,0x827a6a)
  box(.27,.1,.08,1.44,-1.43,1.32,orange)
  const led = solid(new RoundedBoxGeometry(.11,.05,.04,2,.02),
    new T.MeshStandardMaterial({color:orange,emissive:0xff4a00}))
  led.position.set(.24,-1.43,1.31)
  const glow = new T.PointLight(0xff6611,1,3)
  glow.position.set(0,.35,2.1)
  g.add(glow)

  // The owner mark is drawn as local paths so the model also opens from disk.
  function decal(x,y,z,w,h,reverse,draw) {
    const sheet = document.createElement('canvas')
    sheet.width = 512
    sheet.height = Math.round(512*h/w)
    const ink = sheet.getContext('2d')
    draw(ink)
    const mesh = new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({
      map:finishTexture(sheet),transparent:true,depthWrite:false
    }))
    mesh.position.set(x,y,z)
    if (reverse) mesh.rotation.y = Math.PI
    g.add(mesh)
  }
  function monogram(ink) {
    ink.fillStyle = '#ea4d15'
    ink.fill(new Path2D('M38 5H17L4 18v11h18l-8 9H4v11h14l16-18V19H17l4-4h8z'))
    ink.fillStyle = '#39362f'
    ink.fill(new Path2D('M22 49 45 5h10l8 44H51l-1-8H38l5-10h5l-2-10-13 28z'))
  }
  decal(-.38,-1.25,1.305,.42,.36,false,ink=>{ink.scale(8,8);monogram(ink)})
  box(2.99,.78,.065,0,-1.13,-1.979,0x9f9685,.04)
  box(2.87,.66,.065,0,-1.13,-2.004,0x69655c,.04)
  for(const x of [-1.18,-.81,-.44]) {
    box(.25,.27,.08,x,-1.1,-2.044,dark)
    box(.135,.067,.09,x,-1.1,-2.054,0xbcb5a3)
  }
  box(.44,.36,.08,.96,-1.1,-2.044,dark)
  for(let i=0;i<12;i++)box(2.68,.044,.026,0,.7+i*.099,-1.978,0x716a5c,.01,1)
  decal(0,-.22,-1.99,1.88,.72,true,ink=>{
    ink.fillStyle='#e4ddc9'
    ink.fillRect(0,0,512,196)
    ink.save();ink.translate(19,24);ink.scale(2.5,2.5);monogram(ink);ink.restore()
    ink.fillStyle='#39362f';ink.font='bold 36px monospace'
    ink.fillText('SIFAT STUDIO',208,72)
    ink.font='23px monospace';ink.fillText('MODEL   /   01',208,107)
    for(let i=0;i<44;i++)ink.fillRect(209+i*6,130,i%3+2,31)
  })

  // Map a single atlas onto the key tops. Their sides sample a blank texel.
  box(4,.24,1.4,0,-2.1,2.32,bone,.09)
  box(3.83,.04,1.25,0,-1.992,2.32,0x8a8172,.022)
  const atlas = document.createElement('canvas')
  atlas.width=1024
  atlas.height=512
  const ink=atlas.getContext('2d')
  ink.fillStyle='white'
  ink.fillRect(0,0,1024,512)
  ink.textAlign='center'
  ink.textBaseline='middle'
  ink.fillStyle='#393830'
  const legends=[
    ['ESC','1','2','3','4','5','6','7','8','9','0','−','+','←'],
    ['⇥','Q','W','E','R','T','Y','U','I','O','P','[',']','↵'],
    ['⇪','A','S','D','F','G','H','J','K','L',';',"'","#",'↵'],
    ['⇧','Z','X','C','V','B','N','M',',','.','/','⇧','↑','⇧'],
    ['ctrl','alt','⌘','','','','','','','','⌘','←','↓','→']
  ]
  const caps=[], keys=[]
  let offset=0
  for(let j=0;j<5;j++)for(let k=0;k<14;k++){
    if(j===4&&k>3&&k<10)continue
    const space=j===4&&k===3
    const color=!k&&!j?orange:j===0||k===13||j===4?0xa29b8b:0xeee9d9
    const cap=shape(space?1.85:.245,.16,.216,(k-6.5+(space?3:0))*.27,-1.94,1.81+j*.25,color,.026,1)
    const uv=cap.attributes.uv
    const text=legends[j][k]
    ink.font='bold '+(text.length>1?17:32)+'px monospace'
    ink.fillText(text,k*64+32,j*64+33)
    for(let i=0;i<uv.count;i++){
      if(i>=uv.count/3&&i<uv.count/2){
        const {position}=cap.attributes
        const u=(position.getX(i)-(k-6.5+(space?3:0))*.27)/(space?1.85:.245)+.5
        const v=(position.getZ(i)-1.81-j*.25)/.216+.5
        uv.setXY(i,(k+u)/16,1-(j+v)/8)
      }
      else uv.setXY(i,.97,.03)
    }
    keys.push({offset,count:uv.count})
    caps.push(cap)
    offset+=uv.count
  }
  const keyboard=solid(mergeGeometries(caps),new T.MeshStandardMaterial({map:finishTexture(atlas),vertexColors:true}))
  const keyPos=keyboard.geometry.attributes.position
  keyPos.setUsage(T.DynamicDrawUsage)
  const resting=keyPos.array.slice()
  let active=-1
  function depress(index,depth) {
    if(index<0)return
    const {offset,count}=keys[index]
    for(let i=offset;i<offset+count;i++)keyPos.setY(i,resting[i*3+1]-depth)
    keyPos.addUpdateRange(offset*3,count*3)
    keyPos.needsUpdate=true
  }
  const sequence=[28+2,14+8,28+4,28+1,14+5] // S I F A T
  function typeKeys(elapsed) {
    const phase=(elapsed*5)%17
    const current=phase<sequence.length?sequence[Math.floor(phase)]:-1
    if(active!==current)depress(active,0)
    if(current>=0)depress(current,.074*Math.sin(Math.PI*(phase%1)))
    active=current
  }
  box(.77,.45,1.12,2.64,-2.03,1.83,bone,.21,5)
  box(.47,.052,.41,2.64,-1.83,1.58,0x766f62)
  for(const side of [-1,1])box(.216,.053,.39,2.64+side*.118,-1.815,1.58,0xc9c2ae,.025)
  solid(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true})); cache.clear(); parts.length=caps.length=0
  const cable=new T.CatmullRomCurve3([[2.64,-2.1,1.45],[3,-2.15,.42],[3.25,-2.17,-1],[2.6,-2.15,-2.1],[1.55,-1.74,-2.31],[1.18,-1.1,-2.08]].map(a=>new T.Vector3(...a)))
  solid(new T.TubeGeometry(cable,56,.038,8),new T.MeshStandardMaterial({color:dark}))
// Texture the convex face in the monitor plane to keep the rounded lip free of seams.
const pos=glass.geometry.attributes.position
for(let i=0;i<pos.count;i++){
 const x=pos.getX(i)/1.6,y=pos.getY(i)/1.32
 glass.geometry.attributes.uv.setXY(i,x*.5+.5,y*.5+.5);pos.setZ(i,pos.getZ(i)+.15*(1-x*x)*(1-y*y))
}
glass.geometry.computeVertexNormals()
const glint={value:0}
glass.material.onBeforeCompile=shader=>{
 shader.uniforms.turn=glint
 shader.fragmentShader='uniform float turn;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
 #include <map_fragment>
 vec2 p=vMapUv-.5;
 float stripe=p.x-.34*p.y+.18+.19*turn;
 float reflection=exp(-70.*stripe*stripe)*smoothstep(-.18,.43,p.y);
 diffuseColor.rgb+=vec3(.29,.24,.21)*reflection;
 diffuseColor.rgb+=vec3(.13,.095,.065)*pow(max(0.,p.y*2.),6.);
 `)
}

function screen(){
 const fill=ctx.createRadialGradient(355,280,65,380,320,505)
 fill.addColorStop(0,'#ff8531');fill.addColorStop(.74,'#ff5915');fill.addColorStop(1,'#9f2c0c')
 ctx.fillStyle='#201b17';ctx.fillRect(0,0,768,640)
 ctx.save();ctx.translate(384,320);ctx.scale(Math.min(1,.08+boot*4),Math.max(.007,boot*boot));ctx.translate(-384,-320)
 ctx.fillStyle=fill;ctx.fillRect(0,0,768,640);ctx.fillStyle='#271c15'
 if(!n){
 for(let x of [262,454])ctx.fillRect(x,blink?235:170,52,blink?19:135)
 for(let i=0;i<10;i++)ctx.fillRect(184+i*40,365+[0,1,2,2,2,2,2,2,1,0][i]*35,40,42)
 }else{
 ctx.textAlign='center';ctx.font='bold 35px monospace';ctx.fillText('~/projects/0'+n,384,160)
 ctx.font='bold 78px Arial';ctx.fillText(projects[n-1][0],384,305,675)
 ctx.font='30px monospace';ctx.fillText(cases[n-1][2].split(' · ').slice(0,2).join(' + '),384,383)
 ctx.font='bold 31px monospace';ctx.fillText('[ OPEN PROJECT ]',384,496)
 }
 ctx.restore()
 for(let y=0;y<640;y+=6){ctx.fillStyle='#32190022';ctx.fillRect(0,y,768,2)}
 tex.needsUpdate=true
}

  let paused=reduced.matches,visible=false,elapsed=0,last=0,raf=null
  let angle=-.44,tx=0,tilt=0,startX=null,base=0,dragged=false
  let n=0,boot=paused?1:0,blink=false,dirty=true
  function draw(){
    g.rotation.y=angle+(paused||startX!=null?0:.067*Math.sin(elapsed*.77)+tilt)
    glint.value=Math.sin(g.rotation.y)
    cam.position.y=6+(paused?0:.34*Math.sin(elapsed*.64))
    cam.lookAt(0,0,0)
    glow.intensity=boot*1.6
    led.material.emissiveIntensity=boot
    r.render(s,cam)
    dirty=false
  }
  function wake(){
    if(visible&&!document.hidden&&(dirty||!paused)&&raf===null)raf=requestAnimationFrame(frame)
  }
  function invalidate(){dirty=true;wake()}
  function frame(now){
    raf=null
    if(!visible||document.hidden)return
    if(!paused){
      if(!dirty&&last&&now-last<14){wake();return}
      const dt=last?Math.min(.065,(now-last)/1000):1/60
      last=now
      elapsed+=dt
      tilt+=(tx-tilt)*(1-Math.exp(-4*dt))
      const closing=elapsed%4.3>4.12
      if(boot<1||closing!==blink){
        blink=closing
        boot=Math.min(1,boot+dt*2.4)
        screen()
      }
      typeKeys(elapsed)
    }
    draw()
    wake()
  }
  function sync(){
    if(document.hidden||!visible){
      if(raf!==null)cancelAnimationFrame(raf)
      raf=null
      last=0
    }else invalidate()
  }
  const visibility=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting
    sync()
  })
  const resize=new ResizeObserver(()=>{
    const w=host.clientWidth,h=host.clientHeight
    if(!w||!h)return
    const quality=Math.min(devicePixelRatio*1.15,2,1240/w)
    const width=Math.round(w*quality),height=Math.round(h*quality)
    if(r.domElement.width!==width||r.domElement.height!==height)r.setSize(width,height,false)
    invalidate()
  })
  function announce(){
    label.textContent=pad(n+1)+' / '+pad(projects.length+1)+'  '+(n?projects[n-1][0]:'HELLO')
    host.setAttribute('aria-label',n?'View '+projects[n-1][0]+' project':'Retro computer. Show first project')
  }
  function change(step){
    n=(n+step+projects.length+1)%(projects.length+1)
    boot=paused?1:0
    announce()
    screen()
    invalidate()
  }
  function activate(){if(n)location.hash=projects[n-1][1];else change(1)}
  prev.onclick=()=>change(-1)
  next.onclick=()=>change(1)
  host.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    startX=e.clientX
    base=g.rotation.y
    dragged=false
    host.setPointerCapture(e.pointerId)
  }
  host.onpointermove=e=>{
    if(!e.isPrimary)return
    if(startX!=null){
      const dx=e.clientX-startX
      if(Math.abs(dx)>4)dragged=true
      if(dragged){angle=base+dx*.009;invalidate()}
    }else tx=(e.offsetX/host.clientWidth-.5)*.25
  }
  host.onpointerleave=()=>{tx=0}
  host.onlostpointercapture=()=>{
    if(startX!==null)angle=(dragged?angle:base)-(paused?0:.067*Math.sin(elapsed*.77)+tilt)
    startX=null
  }
  host.onclick=e=>{if(!dragged||e.detail===0)activate()}
  host.onkeydown=e=>{
    if(e.key==='Enter'||e.key===' '){
      e.preventDefault()
      if(!e.repeat)activate()
    }
  }
  reset.onclick=()=>{
    angle=-.44;tx=tilt=elapsed=0;n=0;blink=false
    change(0)
  }
  function motion(){
    spin.textContent=paused?'▶ Play':'Ⅱ Pause'
    spin.setAttribute('aria-label',paused?'Play computer animation':'Pause computer animation')
    if(paused){
      boot=1;blink=false;depress(active,0);active=-1
      screen()
    }
    last=0
    invalidate()
  }
  spin.onclick=()=>{paused=!paused;motion()}
  reduced.addEventListener('change',e=>{paused=e.matches;motion()})
  resize.observe(host)
  visibility.observe(host)
  document.addEventListener('visibilitychange',sync)
  r.domElement.addEventListener('webglcontextlost',()=>{
    visible=false;sync();visibility.disconnect();resize.disconnect()
    host.onkeydown=host.onclick=host.onpointermove=host.onpointerdown=null
    fallback()
  },{once:true})
  announce();motion();screen()
}
start()


