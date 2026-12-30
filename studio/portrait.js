// Character, ink, lighting and animation are drawn directly in a single coordinate space.
(() => {
const canvas = document.querySelector('#ani'), stage = canvas.closest('.stage')
const pause = document.querySelector('#pose'), waveBtn = document.querySelector('#wave')
const type = document.querySelector('#type'), expand = document.querySelector('#expand')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let c=canvas.getContext('2d'), size=0, background=null
const {sin,cos,PI,min,max,abs,pow}=Math
const ink='#191521', black='#131321', hair='#242236', sheen='#413853',
      shade='#b4523a', skin='#eda16d', mid='#d7754d', light='#ffcd8a', blush='#f79963',
      hoodie='#232439', shadow='#141529', fold='#353956', rim='#737697', orange='#f96c30'
const clamp=v=>min(1,max(0,v)), mix=(a,b,t)=>a+(b-a)*t
const ease=v=>clamp(v)**2*(3-2*clamp(v))
const ramp=(x,a,b)=>ease((x-a)/(b-a))
const paths=new Map()
function path(d,fill=null,stroke=null,width=2){
 let p=paths.get(d)
 if(!p){p=new Path2D(d);paths.set(d,p)}
 if(fill){c.fillStyle=fill;c.fill(p)}
 if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p)}
 return p
}
const line=(d,s=ink,w=2)=>path(d,null,s,w)
function ellipse(x,y,w,h,color,rotation=0){
 c.beginPath();c.ellipse(x,y,w,h,rotation,0,PI*2);c.fillStyle=color;c.fill()
}
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function grad(x,y,xx,yy,...colors){
 const g=c.createLinearGradient(x,y,xx,yy)
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
}
function begin(x=0,y=0,ang=0,sx=1,sy=1){
 c.save();c.translate(x,y);if(ang)c.rotate(ang);if(sx!==1||sy!==1)c.scale(sx,sy)
}
const end=()=>c.restore()
function softLight(x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,col);g.addColorStop(1,'rgba(255,177,98,0)')
 ellipse(x,y,r,r,g)
}
function stroke(points,col,w){
 c.beginPath();c.moveTo(...points[0])
 for(let i=1;i<points.length;i++)c.lineTo(...points[i])
 c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function sceneBackdrop(){
 const bg=document.createElement('canvas')
 bg.width=bg.height=size
 const main=c;c=bg.getContext('2d');c.scale(size/800,size/800)
 c.lineCap=c.lineJoin='round'
 begin()
 c.beginPath();c.arc(397,404,363,0,PI*2);c.clip()
 rect(0,0,800,800,grad(0,30,0,610,'#823e53','#ee6b45','#ffac5b','#ffe49a'))
 ellipse(397,405,357,357,'#ffb75444')
 ellipse(397,403,351,351,grad(0,10,0,580,'#c95143','#fd8450','#ffd884'))
 ellipse(574,248,78,78,'#ffe5a1');ellipse(574,248,73,73,'#fff2c1')
 softLight(571,245,157,'#fff7aa91')
 // Long, broken bands of evening cloud.
 for(const [x,y,s,a] of [[72,187,.8,1],[569,294,1.2,.85],[43,338,.85,.6],[459,113,.9,.5]]){
   begin(x,y,0,s,s);c.globalAlpha=a
   path('M-20 12 L23 3 61 1 75 -5 117 -6 173 -17 151 -9 179 -10 133 -2 124 2 234 2 118 10 55 13Z','#ffe29d')
   path('M76 19 L189 12 171 16Z M-21 29L53 21 33 26Z M219 0L282 -5 244 0Z','#ffe9bd')
   end()
 }
 // Rooftops, water towers and antennas. Static paint cached at display resolution.
 let seed=386
 const random=()=>((seed=(seed*16807)%2147483647)/2147483647)
 for(let k=0;k<3;k++){
  for(let x=0;x<800;){
   const y=369+k*76+random()*110,w=26+random()*64
   const side=['#e59360','#ba6452','#723f4e'][k],wall=['#f6af72','#d8815e','#925055'][k]
   rect(x,y,w,350,wall);rect(x+w*.73,y,w*.27,350,side);rect(x-2,y-3,w+4,5,side)
   if(random()>.57){rect(x+4,y-26,15,25,side);ellipse(x+11.5,y-25,7.5,3,side)}
   if(random()>.48)rect(x+w*.5,y-44,1,45,side)
   for(let row=12;row<150;row+=18)
    for(let a=5;a<w*.68;a+=13)rect(x+a,y+row,7,10,random()>.84?'#ffdf96':side)
   x+=w
  }
 }
 path('M631 302L636 304 642 586 628 577Z M593 333L669 337 669 342 593 338Z M602 357L660 360 660 364 602 361Z','#693744')
 for(const x of [603,615,649,662])rect(x,329+(x-605)*.055,3,8,'#693744')
 line('M-10 180Q249 419 603 330Q703 365 800 309 M615 331Q745 424 825 350 M0 382Q366 468 651 332Q728 342 819 286','#773d48',1.6)
 end()
 background=bg;c=main
}
function scenery(t){
 c.drawImage(background,0,0,800,800)
 begin();c.beginPath();c.arc(397,404,362,0,2*PI);c.clip()
 for(let i=0;i<4;i++){
  const p=(t*17+i*44)%965
  begin(871-p,200+sin(i*5)*19+i*11+11*sin(t*.6+i),-.13,.8-i*.1,.8-i*.1)
  for(const d of [-1,1]){
    begin(0,0,0,d,1);c.rotate(-.25+.42*sin(t*3+i))
    path('M0 0 Q4 -10 17 -6Q8 -6 0 2Z','#5b343c');end()
  }
  end()
 }
 for(let i=0;i<20;i++){
   const p=(i*139+t*(7+i%5))%580
   ellipse(60+(i*179)%684+sin(i+t*.5)*14,610-p,1+i%3,1+i%3,'#ffefb989')
 }
 end()
}
function eye(side,open,look,down,joy,turn){
 // Inner corner is at local x=0. Lids and highlights share the same clipped eyeball.
 begin(24*side+turn*14,-2+down*3,-side*.02,side*(1-.095*turn*side),1)
 const height=(21-joy*2.6-3*mode)*open,lower=7+open*6-joy*3
 c.beginPath();c.moveTo(0,8)
 c.bezierCurveTo(11,2-height*.63,33,1-height*.88,60,1)
 c.bezierCurveTo(49,lower+1,17,lower+4,0,8)
 c.closePath();c.fillStyle='#fff6de';c.fill()
 c.save();c.clip()
 const x=27+look*9.5*side,y=.5+down*6
 ellipse(x,y,15,17,ink)
 ellipse(x,y,12.3,15,grad(x,y-10,x,y+13,'#2d1820','#66342c','#d9903c'))
 ellipse(x,y-1,7.3,10.4,'#17111d')
 ellipse(x-4*side,y-5,4,3.9,'#fffbe5')
 ellipse(x+6*side,y+6,2.2,1.7,'#ffd582')
 if(mode>.01){
  c.globalAlpha=mode*.84
  rect(x-10,y+2,8,1.6,'#aeeaff')
  rect(x-7,y+5,6,1,'#aeeaff')
  c.globalAlpha=1
 }
 ellipse(x-8*side,y+3,1.4,1.5,'#fff4c0')
 begin(x,y);line('M-7 10 Q0 15 7 9','#ffa143',1.7);end()
 c.fillStyle='#78394153';c.fillRect(-5,-31,70,33-open*3)
 end()
 c.beginPath();c.moveTo(-2,9)
 c.bezierCurveTo(10,1-height*.71,33,-3-height*.95,58,-1)
 c.lineTo(66,-4);c.lineTo(59,4)
 c.bezierCurveTo(38,0-height*.77,14,3-height*.57,-2,9)
 c.fillStyle=ink;c.fill()
 line('M4 10 Q22 17 40 12 M52 8 L58 5','#843e35',1.6)
 if(open<.29)ellipse(30,8,31,8,skin)
 if(open<.29)line('M0 8Q37 -1 61 2',ink,3.2)
 line('M7 -7 Q31 -23 57 -9','#9e4e37',1.6)
 begin(0,-joy*3+side*turn*1.5-1.5*(1-open),.065+joy*.054)
 path('M-7 -26Q-5 -18 5 -18 C23 -20 39 -38 68 -22 Q58 -32 48 -34 L58 -33 C39 -44 16 -27 -5 -31 L2 -27Z',ink)
 path('M6 -26 Q38 -41 52 -31 Q41 -34 30 -30Z','#4c3442')
 end();end()
}
function mane(t,turn){
 // Rear mass, fringe locks and warm rim. Only the tips carry secondary motion.
 begin(turn*6,0)
 path('M-119 31 C-133 -3 -162 -20 -148 -66 Q-181 -96 -143 -135 Q-154 -134 -166 -120 Q-154 -155 -111 -163 C-77 -214 -2 -226 37 -205 Q78 -224 119 -195 L93 -198 Q139 -184 141 -141 Q180 -133 164 -87 L175 -99 Q172 -63 151 -55 Q161 -26 122 11 L111 -5 Q102 -90 44 -125 Q-27 -100 -82 -100 Q-120 -74 -119 31Z',black,ink,3)
 path('M-146 -101 Q-158 -146 -106 -166 Q-69 -217 20 -206 L35 -185 -26 -173Z',hair)
 path('M-142 -79 Q-164 -111 -123 -146 L-145 -142 Q-123 -153 -105 -154 Q-76 -205 5 -203 C-26 -196 -35 -187 -42 -180 Q34 -217 83 -192 Q119 -177 126 -149 C106 -176 80 -177 66 -177 Q108 -163 114 -122 Q81 -150 38 -134 Q-22 -104 -89 -106 Q-130 -92 -132 -51Z',hair)
 begin(-18,-128,.027*sin(2.4*t));begin(18,128)
 path('M75 -147 Q47 -132 29 -114 C-7 -77 -57 -97 -85 -61 Q-81 -81 -55 -90 C-119 -75 -103 -15 -155 -19 Q-125 -28 -136 -61 C-157 -118 -91 -186 -2 -166 Q39 -159 75 -147Z',hair,black,3)
 path('M34 -140 C-19 -133 -23 -174 -93 -133 Q-63 -159 -27 -161 Q-68 -169 -112 -134 C-83 -176 4 -184 34 -140Z','#3c384c')
 path('M44 -136 C-6 -115 -39 -147 -86 -112 Q-124 -90 -127 -46 C-139 -92 -102 -145 -40 -140 Q-70 -132 -84 -123 Q-51 -137 -22 -132Z',sheen)
 path('M10 -132 C-23 -144 -64 -137 -82 -125 L-70 -135 L-98 -123 Q-68 -153 10 -132Z','#685564')
 path('M-120 -88 Q-114 -102 -98 -107 L-104 -102 L-90 -107 L-110 -94 L-106 -99Z M-86 -141L-58 -152 -66 -146 -46 -149 -78 -138Z','#966e6e')
 path('M24 -120 Q-1 -102 -43 -100 C-75 -100 -98 -86 -109 -57 Q-95 -110 -44 -111 Q3 -111 24 -120Z',black)
 line('M-135 -59 Q-135 -136 -56 -150 M-143 -70 C-173 -151 -53 -198 5 -163 M-118 -62 Q-109 -117 -25 -126 M-88 -82 Q-76 -103 -18 -101',ink,2)
 end();end()
 begin(67,-140,-.02*sin(2*t-.3));begin(-67,140)
 path('M29 -119 Q54 -167 95 -158 C158 -151 148 -116 164 -99 Q146 -107 142 -127 Q154 -87 132 -45 C134 -73 113 -83 106 -96 Q127 -62 111 -48 Q107 -98 63 -119 L44 -113Z',hair,black,3)
 path('M63 -142 Q112 -162 134 -126 Q100 -146 100 -130 Q129 -124 132 -83 Q107 -130 63 -142Z',sheen)
 path('M65 -135 Q86 -135 96 -118 L89 -121 Q107 -107 110 -94Z M104 -149L125 -144 110 -144 119 -140Z','#675467')
 line('M60 -126 Q104 -161 146 -107 M52 -121 Q116 -118 120 -57',black,2.2)
 end();end()
 path('M-84 -185 Q-51 -206 0 -197 L-17 -193 Q17 -197 36 -180 L9 -188 14 -183 Q-23 -194 -58 -181 L-48 -189Z','#4f4254')
 path('M-122 -13 Q-152 -41 -119 -88 Q-134 -55 -122 -44 L-117 -72 Q-123 -39 -111 -20 L-119 -31Z',hair)
 line('M-133 -105 Q-123 -138 -78 -152 M-93 -159Q-56 -193 31 -168 M-81 -179Q-32 -213 34 -187 M-43 -181 Q-1 -189 27 -165 M-133 -42 Q-146 -69 -126 -98 M68 -153Q118 -168 141 -117 M118 -133 Q139 -107 133 -79 M84 -150Q95 -136 98 -127','#605269',1.35)
 line('M-111 -103 Q-74 -138 -33 -131 M-123 -144 Q-94 -178 -67 -172 M48 -143 Q90 -201 135 -156 M74 -150 Q122 -128 129 -75 M26 -104 Q-18 -85 -36 -94 M-93 -51 Q-95 -91 -29 -98',ink,1.8)
 path('M-90 -81 Q-100 -61 -86 -50 Q-93 -64 -75 -81Z M-102 -150 Q-72 -164 -63 -181 L-70 -170 -42 -172 Q-89 -161 -102 -150Z M15 -104Q-17 -76 -39 -83 Q-8 -83 34 -120Z',black)
 line('M-152 -51Q-179 -110 -136 -136 M-131 -149 Q-81 -210 -14 -207 M32 -195 Q70 -220 110 -193 M123 -160 Q161 -144 165 -111','#fb9961',3.2)
 line('M-162 -78 Q-182 -122 -136 -153 M-117 -164 Q-63 -231 18 -207 M37 -197 Q95 -234 134 -177 M148 -133 Q173 -112 168 -67',ink,2)
 end()
}
function drawHead(t,turn,look,down,open,joy,wink){
 // Ears sit behind the cheek plane. Jawline and fringe overlap the neck independently.
 for(const s of [-1,1]){
  begin(122*s,30,0,s,1)
  path('M-20 -24 Q21 -65 21 -16 C19 11 -4 42 -17 37Z',mid,ink,3.5)
  path('M1 -21 Q17 -30 11 -9 L4 -12 Q9 -1 -4 9Z',shade)
  line('M9 -33 Q24 -29 15 -2',light,2.8)
  end()
 }
 path('M-117 -109 Q-135 -30 -108 49 L-97 81 Q-85 116 -29 144 L9 146 Q68 129 96 81 L115 32 121 -92 45 -159 -84 -144Z',grad(-80,-72,75,115,'#ffbf86','#efa372','#de825b'),ink,3.3)
 path('M-116 -68L-107 30 -88 66 -55 96 -77 103 -112 72 -130 -7Z M-69 -99 Q-41 -80 6 -98 L-16 -78 Q21 -83 47 -104 L89 -78 100 -44 105 -1 72 26 98 25 67 69 38 83 45 111 110 57 127 -83 73 -144 -73 -133Z','#cc6544')
 path('M-105 -23 L-99 7 -90 12 -86 -11 -78 -31 -91 -7Z M-95 20 Q-85 54 -69 63 L-92 41Z',light)
 begin(turn*17,down*6)
 for(const s of [-1,1]){
   begin(s*58,18,0,s,1)
   path('M-19 8 Q-5 3 20 5 L32 0 26 7 12 12Z','#dd8058')
   line('M-7 12l-3 5 M1 11l-3 6 M9 9l-2 6 M17 8l-2 5','#b75d40',1.15)
   end()
   eye(s,s<0?open*(1-wink):open,look,down,joy,turn)
 }
 begin(turn*7,0)
 path('M7 -10Q4 14 14 31 L20 43 5 52 -16 45 0 43 5 36Z','#c26141')
 path('M-4 14 L-10 39 -1 40Z M-9 41L-2 43 -12 44Z','#ffda98')
 line('M-19 45 Q-15 42 -10 46 M9 46 Q16 40 20 44 M-5 50 L2 52','#6f3529',2.2)
 end()
 end()
 // Layered beard and muzzle. Serrated silhouette with warm reflected light.
 path('M-122 -32 L-106 17 -103 49 -94 36 -89 62 -79 56 -67 81 -53 82 -28 101 -11 103 1 96 15 103 36 99 62 80 74 62 79 70 93 48 95 54 103 23 106 34 117 -24 122 21 116 64 112 55 106 84 103 78 Q96 117 81 123 L86 112 Q68 150 39 158 L47 150 21 165 26 158 1 173 -14 163 -12 169 -48 148 -40 157 Q-77 138 -86 107 L-85 118 -104 86 -102 98 -116 59 -118 72 -124 8Z',black,ink,2.2)
 path('M-104 62L-79 91 -81 81 -57 102 -29 107 -4 121 31 107 65 98 82 80 76 111 62 123 67 115 44 137 49 127 14 153 17 144 -6 158 -24 142 -21 149 -45 134 -35 136 -72 113 -68 122Z','#292536')
 path('M-110 53L-98 79 -99 67 -87 84 -96 78 -84 97Z M-76 97L-57 113 -56 110 -40 125 -65 112Z M-27 119L-7 129 -15 127 -5 136Z M91 72L74 101 86 91 67 113Z',sheen)
 line('M-85 93 Q-73 111 -49 122 M-69 99L-46 117 M-72 116 L-54 131 M-37 118 L-23 133 M-14 137L-1 148 M30 119L23 128 M53 107L46 117 M72 94 L60 112 M90 82L77 105','#443548',1.7)
 line('M-115 51L-109 75 M-94 100L-84 118 M-62 131L-41 149 M108 58L99 85','#ce7550',1.8)
 begin(turn*14,down*4)
 path('M-58 78 Q-48 54 -3 55 Q44 53 60 82 Q34 99 20 104 L8 100 0 96 -9 100 -17 104 Q-49 98 -58 78Z',skin)
 path('M-77 92Q-57 53 -13 52 L-2 56 11 51 Q53 51 77 91 L64 81 69 91 45 73 47 78 18 65 1 61 -27 69 -25 65 -57 82 -55 76Z',ink)
 path('M-60 77L-38 64 -49 73 -19 62 -32 69 -5 60 13 65 8 61 42 72 36 68 60 80 39 66 3 57 -40 62Z',ink)
 path('M-55 71Q-33 51 -12 56 L-38 65 -33 60Z M17 56Q37 57 52 71L25 61Z',sheen)
 const y=82-joy*2
 c.beginPath();c.moveTo(-31,y);c.quadraticCurveTo(0,85+joy*2,31,y-1)
 c.quadraticCurveTo(4,86+joy*24,-31,y);c.fillStyle='#612c30';c.fill()
 if(joy>.035){
   c.beginPath();c.moveTo(-30,y+1);c.quadraticCurveTo(0,86+joy*2,30,y)
   c.quadraticCurveTo(2,86+joy*12,-30,y+1);c.fillStyle='#fff1d9';c.fill()
 }
 line('M-16 96 Q-3 100 11 96','#c26143',2)
 end()
 mane(t,turn)
}
function jacket(t,breath,lean){
 // Outer hood and the space between the two sides of its lining.
 path('M-148 30 Q-195 8 -154 -50 L-93 -83 70 -80 Q123 -87 154 -47 L177 -15 156 30Z',fold,ink,4.5)
 path('M-143 8Q-175 -25 -98 -53 L102 -52 Q185 -15 132 23Z',orange)
 path('M-91 -62 Q-53 -39 -45 12 L24 85 76 28 86 -51Z',shade,ink,3)
 path('M-55 6L16 61 54 5Z',skin);path('M-48 0L20 10 47 -7 44 3 -21 17Z','#9c4336')
 path('M-172 257 L-199 76Q-213 17 -111 5L-39 35 0 52 107 -8 Q197 -1 203 77 L182 258Z',hoodie,ink,4)
 path('M-190 39L-142 20 -156 38 -118 31 -167 81 -164 112 -112 169 -155 155 -122 193 -187 198Z M-53 40 L2 58 66 22 56 49 16 73 5 114 -3 85Z M159 41 Q171 92 142 130 L169 106 123 177 111 244 195 253 197 66Z',shadow)
 path('M-110 76L-57 91 -29 86 -52 99Z M60 91L113 66 87 94Z M113 146L92 164 32 179 93 156Z M-93 189L-32 202 -61 190 14 202 56 201 2 215Z',fold)
 path('M-155 -44 Q-161 -10 -114 -5 L-39 24 1 60 -43 53 -79 62 -145 42 -136 36 -176 12 -170 -24Z',fold,ink,3.5)
 path('M-165 -27 Q-163 -10 -143 -6 L-83 18 -129 12 -85 33 -39 40 -27 52 -92 40 -118 26 -159 22 -170 10Z',hoodie)
 path('M-167 -19L-172 6 -144 18 -153 10 -121 17 -157 -2Z','#575a70')
 path('M-9 61 L58 14 124 -19 153 -50 Q182 -33 172 0 L181 12 154 29 160 32 118 50 102 60 42 61 0 75Z',hoodie,ink,3.5)
 path('M-4 58L24 37 94 -3 129 -24 151 -45 156 -23 133 4 105 13 115 7 48 35 10 65Z',orange)
 path('M40 49L99 19 81 33 163 1 112 35 77 37 90 38Z',fold)
 line('M-172 -6L-170 8 -133 25 M157 -43Q179 -19 170 1L179 10 139 34','#ffb564',3)
 line('M0 74L-3 149 2 215 M4 73L1 147 7 215',ink,1.6)
 for(const s of [-1,1]){
  begin(s*51,54,.044*sin(t*2+s)+.03*lean)
  ellipse(0,0,7,6,black);ellipse(-1,1,4.4,4.6,'#a1a0a8')
  const n=65+s*12+breath*1.4
  const pts=[[0,2],[s*3,26],[s*4+sin(t*1.9+s)*2,n]]
  stroke(pts,ink,8);stroke(pts,'#d4c5aa',4);stroke([pts[2],[pts[2][0],n+12]],orange,5)
  end()
 }
 begin(63,80,-.08,.72,.72)
 path('M38 5H17L4 18v11h18l-8 9H4v11h14l16-18V19H17l4-4h8z',orange)
 path('M22 49 45 5h10l8 44H51l-1-8H38l5-10h5l-2-10-13 28z','#eee1c7')
 end()
}
function sleeve(a,b,w,fore,reverse){
 // Draw in elbow space, overlapping the shoulder cap and cuff.
 const dx=b[0]-a[0],dy=b[1]-a[1],dist=Math.hypot(dx,dy)
 begin(a[0],a[1],Math.atan2(dy,dx),dist/180,(reverse?-1:1)*w)
 if(fore){
 path('M-45 10Q-48 -44 1 -52 L49 -59 44 -52 78 -58 140 -43 155 -47 172 -29 173 30 160 44 144 42 89 56 50 53 53 60 3 56Q-42 54 -45 10Z',hoodie,ink,3.5)
 path('M-42 15Q-35 -43 -1 -46L45 -55 24 -41 70 -53 147 -39 122 -28 66 -25 91 -23 36 -14 12 -27 -19 -13Z',fold)
 path('M-40 12Q-12 45 24 31L8 11 69 35 36 24 115 24 139 -1 133 23 168 17 162 39 86 52 47 49 49 56 5 52Q-30 50 -40 12Z',shadow)
 path('M44 -59L2 -46 -20 -32 15 -42 7 -36Z M51 -44 L78 -55 109 -48 85 -48Z','#595875')
 line('M-42 -4Q-32 -47 3 -50L43 -57 M63 -54L78 -57 120 -47','#ef9354',2.6)
 path('M153 -37L186 -32 185 32 152 36 Q140 0 153 -37Z','#1f2032',ink,3)
 for(let j=-22;j<=23;j+=9)line('M154 '+j+'l26 0',fold,2)
 }else{
 path('M-36 -14Q-23 -54 26 -53L60 -55 120 -49 118 -56 164 -48Q222 -36 216 19 Q209 54 163 55L104 62 107 57 44 59Q-58 57 -36 -14Z',hoodie,ink,3.5)
 path('M-36 -11Q-17 -53 30 -50L65 -52 108 -44 59 -42 73 -35 18 -31 -19 -14Z',fold)
 path('M45 54L87 14 81 34 123 16 133 -1 131 23 185 41 102 57Z',shadow)
 line('M-35 -16 Q-18 -48 19 -51 L57 -54 89 -51','#ffb56a',3)
 line('M20 -26Q62 -34 81 -17 M63 -10L119 -29',shadow,3)
 }
 end()
}
function hand(t,wrist,side,amount,ang,idx,sign=0){
 // The same articulated palm opens for a wave and curls to type.
 const wave=side<0?amount:0,grip=1-wave
 const left=side<0
 begin(...wrist,ang, left?1:-1,1)
 begin(0,0,0,1-.26*grip,1)
 path('M-24 5 L-31 -38 Q-34 -57 -27 -65 L27 -67 Q38 -50 31 -30 L21 6Z',skin,ink,3)
 path('M-25 -62 L-22 -22 3 3 -23 5 -32 -41Z',mid)
 path('M21 -6 Q8 -25 14 -34 L27 -55 27 -23Z',mid)
 if(wave>.5)line('M-18 -42Q-2 -51 14 -45 M-16 -31Q-7 -49 12 -35','#af533e',1.6)
 for(let i=0;i<4;i++){
  const phase=sin(t*10.5+i*2.91+idx*1.7)
  const lengths=[40,54,61,56]
  const l=lengths[i]*(1-.16*grip),x=-23+15.6*i
  const curled=i<2?sign:0, curl=grip*(.83+.32*phase)+curled*2.8
  begin(x,-55-(i===2?7:i===0?-4:3),wave*(i-1.65)*.17+grip*(.22+phase*.1)+sign*(i===2?-.33:i===3?.075:.28))
  const upper=l*(.53-.21*curled),lower=l*(.47-.09*curled)
  const width=i===0?12:14.3
  const base=[[0,1],[0,-upper]]
  stroke(base,ink,width+4.4);stroke(base,skin,width)
  begin(0,-upper,curl)
  stroke([[0,1],[0,-lower]],ink,width+3.8)
  stroke([[0,4],[0,-lower]],skin,width)
  stroke([[-3,-3],[-3,-lower+2]],light,2.3)
  stroke([[-3,0],[3,0]],'#c67250',1.6)
  end();end()
 }
 path('M-29 -48L-29 -55 Q-13 -56 0 -56L28 -55 28 -48Z',skin)
 begin(22,-21,.81+grip*.28-sign*1.38)
 stroke([[0,4],[2,-21],[-3,-41]],ink,21)
 stroke([[0,6],[2,-21],[-3,-41]],skin,16)
 stroke([[-7,-32],[-8,-42]],light,3)
 end()
 if(wave>.5)line('M4 -14Q1 -30 19 -38','#ae533e',2)
 end();end()
}
function desk(t){
 path('M69 643L696 643 758 716 639 743 126 743 45 710Z','#75403a',ink,4)
 path('M69 636 L696 636 758 705 641 729 126 729 45 701Z','#c97d4e',ink,3)
 path('M69 636 L696 636 714 655 183 664 45 701Z','#975044')
 line('M53 702L128 727H641L750 705 M160 688L271 688 M81 682L124 679 M562 715L638 715','#ffc073',3)
 ellipse(380,679,243,26,'#6f363679')
 path('M295 633 L555 633 544 702 262 702Z','#8a8ca0',ink,3)
 for(let k=0;k<5;k++){
  const y=639+k*11
  for(let j=0;j<11;j++){
   rect(296+j*21-k*3,y,19,8,'#292537')
   rect(296+j*21-k*3,y,19,1,'#636581')
  }
 }
}
function laptop(t){
 begin(99,43,0,.875,.94)
 path('M270 690H697L714 698 692 709H275Q256 706 259 695Z','#525675',ink,3)
 path('M270 691H690L706 697H266Z','#b2abba')
 path('M393 702 L444 531 Q445 520 457 520 L741 520 Q753 520 750 530 L697 699Z',grad(500,521,654,710,'#565575','#353750','#242738'),ink,4)
 path('M398 692 L448 526 463 523 731 523 456 531 408 693Z','#8587a1')
 path('M462 688L738 533 690 691Z','#4c4e6644')
 line('M404 677L446 530Q447 523 458 523H713','#ffad68',3.2)
 line('M270 700H371','#9999b7',2)
 line('M560 588L578 606 548 623',orange,8)
 line('M586 624L612 624','#fff1d6',7)
 path('M644 657L686 645 690 667 649 679Z','#f1d7a7')
 line('M651 663L675 656 M654 670L673 664','#382b42',2)
 ellipse(292,703,3,2,'#ffc17a')
 for(let i=0;i<3;i++){
   const v=mode*(.55+.43*sin(t*8+i*1.8))
   rect(327-i*8,702,5,2,v>.4?'#ffd6aa':'#7c7188')
 }
 end()
 // Ceramic cup, steam and reflected light.
 ellipse(104,700,54,10,'#60304288')
 path('M80 634C20 589 25 690 83 675',null,ink,19)
 line('M80 634C20 589 25 690 83 675','#fff3cb',12)
 path('M62 614 L149 614 140 688 Q135 703 104 701 Q77 699 72 688Z','#f7dfbb',ink,3)
 path('M118 627 L149 616 139 689 Q130 698 111 699Z','#c28f7a')
 ellipse(105,615,44,11,ink);ellipse(105,615,41,8.5,'#ffeed3');ellipse(105,617,36,6,'#522b2a')
 line('M79 616Q87 612 101 614','#bc7247',2)
 line('M77 631L81 677','#fffbea',5)
 begin(104,657,0)
 for(let j=0;j<4;j++){c.rotate(PI/4);stroke([[0,-12],[0,12]],'#cf4c21',4.4)}
 end()
 for(let k=0;k<3;k++){
  const p=(t*.38+k*.333)%1
  begin(105+sin(t*1.8+k)*10,610-p*39,.1+sin(t+k)*.09)
  c.globalAlpha=sin(p*PI)*.72
  line('M-4 -2Q9 -18 0 -32T-3 -57','#fff1da',3-k*.35);end()
 }
}
// Animate on the display clock. Hidden slides and paused scenes stop scheduling frames.
let time=0,last=0,frame=0,inView=false,paused=reduced.matches,typing=false,gesture=0
let tx=0,ty=0,look=0,down=0,turn=0,nod=0,until=0,mode=0,peace=false,armLift=0,sign=0,waveAngle=0,keyTime=0
function render(t,delta){
 c.setTransform(size/800,0,0,size/800,0,0);c.lineJoin=c.lineCap='round'
 c.clearRect(0,0,800,800)
 const smooth=(a,b,k)=>mix(a,b,1-Math.exp(-delta*k))
 const breath=sin(t*2.08)
 const elapsed=t-gesture
 const amountGoal=gesture<0?0:ramp(elapsed,.08,.68)*(1-ramp(elapsed,2.35,3.08))
 armLift=smooth(armLift,amountGoal,12)
 const amount=armLift
 sign=smooth(sign,peace?ramp(elapsed,.46,.89)*(1-ramp(elapsed,2.21,2.67)):0,14)
 const wink=sign*ramp(elapsed,.88,1.01)*(1-ramp(elapsed,1.52,1.74))
 const waving=sin((elapsed-.84)*9.1)*ramp(elapsed,.66,1.06)*(1-ramp(elapsed,2.15,2.46))
 waveAngle=smooth(waveAngle,peace?0:waving,22)
 const hello=waveAngle
 const active=time<until
 mode=smooth(mode,typing?1:0,5)
 const reading=mode>.5||(!active&&sin(t*.82)>.52&&t>3.8&&amount<.1)
 const glance=reading?(mode>.5 ? .88+.12*sin(t*2.5):1-ramp(sin(t*1.4),.90,1)):0
 look=smooth(look,active?tx:glance*.8+.25*sin(t*.99)+.15*sin(t*2.52),16)
 down=smooth(down,active?ty:glance*1.27+.075*sin(t*.87),16)
 turn=smooth(turn,look,4.7)
 nod=smooth(nod,down,5.75)
 const blinkAt=t%10.81
 const blink=max(...[1.98,4.74,7.78,8.12].map(p=>ramp(blinkAt,p-.095,p)*(1-ramp(blinkAt,p,p+.14))))
 const smile=.14+.69*amount+.08*sin(t*2)+.1*sign
 const lean=turn*11+mode*12-amount*6
 const top=449+breath*3+nod*4
 const headX=370+lean*1.6,headY=270+breath*3+nod*16+sin(t*1.15)*2-amount*4+mode*9
 scenery(t)
 // Seat, shoulders and both upper arms sit behind the forearms.
 path('M166 648L187 395Q188 364 218 363H499Q536 362 542 396L569 655Z','#333248',ink,5)
 line('M180 547L190 400Q190 371 217 366H302','#ff9e48',5)
 begin(370+lean,top,-amount*.023);jacket(t,breath,lean*.1);end()
 const elbowA=[157+lean*.38-amount*5,633-amount*19+breath*2],elbowB=[588+lean*.32,633+sin(t*2)]
 sleeve([217+lean,503+breath*2],elbowA,1, false,false)
 sleeve([526+lean,504+breath*2],elbowB,1,false,true)
 begin(headX,headY,-.026+.02*sin(t*1.42)+turn*.078+.015*mode+.056*amount-.184*sign,.96,.96)
 drawHead(t,turn,look,down,1-blink*(1-wink),smile,wink);end()
 if(wink>.001){
  for(let k=0;k<3;k++){
    begin(178+k*22,230-31*k,.19*k, wink,wink)
    const l=k===1?20:10
    begin(0,0,0,l/20,l/20)
    path('M0 -22Q1 -2 15 0Q1 1 0 22Q-1 1 -15 0Q-2 -2 0 -22Z','#ffffc9','#fc9535',1)
    end();end()
  }
 }
 desk(t)
 // Joint angles follow a continuous arc while the palm opens on the upstroke.
 const ang=mix(.058,-1.74,amount)+hello*.055+.34*sign
 keyTime+=delta*(mode*6+5.8)
 const typingRate=keyTime
 const keyA=sin(typingRate),keyB=sin(typingRate+2.8)
 const handA=[elbowA[0]+(111+amount*73)*cos(ang),elbowA[1]+(111+amount*73)*sin(ang)+(keyA*5+10)*(1-amount)]
 const handB=[505+sin(t*2)*4,625+keyB*6]

 hand(keyTime*.095,handB,1,0,-1.46,1)
 sleeve(elbowB,handB,1,true,false)
 hand(keyTime*.095,handA,-1,amount,mix(1.29,-.07,amount)+.31*hello+.026*keyA+.12*sign,0,sign)
 sleeve(elbowA,handA,1,true,true)
 if(abs(hello)>.04){
  begin(handA[0],handA[1],.25*hello)
  c.globalAlpha=abs(hello)*.85
  line('M49 -119 Q77 -102 77 -66 M59 -125 Q78 -114 82 -99','#fff9e2',3)
  end()
 }
 laptop(t)
}
function update(){
 const box=canvas.getBoundingClientRect()
 if(!box.width)return
 const next=Math.min(1800,Math.max(680,Math.round(box.width*Math.max(1.6,devicePixelRatio))))
 if(next!==size){size=next;canvas.width=canvas.height=size;sceneBackdrop()}
 render(time,0)
}
function schedule(){
 if(inView&&!document.hidden&&!paused&&!frame)frame=requestAnimationFrame(loop)
}
function loop(now){
 frame=0
 if(paused||!inView||document.hidden)return
 const dt=last?min(.06,(now-last)/1000):0
 last=now;time+=dt
 if(size)render(time,dt)
 schedule()
}
function togglePause(value){
 paused=value
 pause.textContent=paused?'Play':'Pause'
 last=0;schedule()
}
function setMode(value){
 typing=value
 type.setAttribute('aria-pressed',String(typing))
 type.textContent=typing?'Look up':'Code'
}
function greet(isPeace=false){
 setMode(false);until=0;peace=isPeace;gesture=time-.68*armLift;togglePause(false)
}
pause.onclick=()=>togglePause(!paused)
waveBtn.onclick=()=>greet()
document.querySelector('#peace').onclick=stage.onclick=()=>greet(true)
type.onclick=()=>{
 setMode(!typing);until=0;togglePause(false)
 if(typing){gesture=-100;peace=false}
}
const portrait=document.querySelector('.portrait')
function zoom(open){
 portrait.classList.toggle('expanded',open)
 expand.setAttribute('aria-label',open?'Close expanded animation':'Expand animation')
 expand.setAttribute('aria-expanded',String(open))
 for(const el of document.querySelectorAll('body>header,body>footer,#about>.bio'))el.inert=open
 if(open)expand.focus({preventScroll:true})
}
expand.onclick=()=>zoom(!portrait.classList.contains('expanded'))
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&portrait.classList.contains('expanded'))zoom(false)})
window.addEventListener('hashchange',()=>zoom(false))
document.querySelector('#about').addEventListener('pointermove',e=>{
 if(paused||typing)return
 const r=canvas.getBoundingClientRect()
 tx=max(-1,min(1,(e.clientX-r.left-r.width*.47)/(r.width*.45)))
 ty=max(-1,min(1,(e.clientY-r.top-r.height*.34)/(r.height*.45)))
 until=time+2.7
})
new ResizeObserver(update).observe(canvas)
new IntersectionObserver(([e])=>{
 inView=e.isIntersecting;last=0
 if(inView){if(!paused&&!typing){gesture=time;peace=false};update();schedule()}
}).observe(canvas)
document.addEventListener('visibilitychange',()=>{last=0;schedule()})
reduced.onchange=()=>togglePause(reduced.matches)
togglePause(paused)
})()




