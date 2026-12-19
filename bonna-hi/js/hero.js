// The opening: six paintings, moved by scroll, buttons or a flick, all of them listening to the pointer.
import { createStage } from './stage.js?v=19';
import { HERO, art } from './shots.js?v=19';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const body = document.body, MODE = body.dataset.mode, REEL = new URLSearchParams(location.search).has('reel');
const reduced = matchMedia('(prefers-reduced-motion: reduce)'), N = HERO.length - 1, PAD = MODE === 'paint' ? .13 : 0;
const track = $('.track'), pin = $('.pin'), scene = $('.scene'), intro = $('.intro'), toggle = $('.motion'), canvas = $('.live');
import { opening } from './open.js?v=24';
const still = $('img', scene);
// the painting itself comes first, the engine that moves it is built after it is on screen
await still.decode().catch(() => {}); await new Promise((ok) => { const t = setTimeout(ok, 400); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); ok(); }, 30)); });
const stage = createStage(canvas, HERO, { mode: MODE, pad: PAD }), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
let air = null;
if (MODE === 'wind') { const { createWeather } = await import('./weather.js?v=19'); air = createWeather($('.air')); }

let paused = reduced.matches, position = 0, target = 0, index = -1, clock = 0, last = 0, raf = 0, visible = true, manual = 0, range = 0, settle = 0;
let px = 0, py = 0, tx = 0, ty = 0, touched = -9, arrived = 0, fill = 0, drip = 0, painted = null;
const stops = HERO.map((s, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', s.name); b.addEventListener('click', () => seek(i)); if(MODE==='paint'){
 const swatch=document.createElement('img');swatch.src=s.img;swatch.alt='';swatch.style.objectPosition=s.focus[0]*100+'% 36%';b.append(swatch)
 }else if(MODE==='wind')b.textContent=s.name
 else b.title=s.name
 $('.timeline').append(b); return b; });

// where a point of the picture sits on the canvas
function place(i, x, y) { const r = canvas.getBoundingClientRect(), box = r.width / r.height, ia = 1.5, w = box > ia ? 1 : box / ia, h = box > ia ? ia / box : 1, f = HERO[i].focus;
  const ox = clamp(f[0] - w / 2, 0, 1 - w), oy = clamp(f[1] - h / 2, 0, 1 - h); return [(x / 100 - ox) / w, (y / 100 - oy) / h]; }
function fit() { if (PAD) { const r = scene, m = r.clientHeight * PAD / (1 - 2 * PAD); canvas.style.cssText = `left:${-m}px;top:${-m}px;width:${r.clientWidth + 2 * m}px;height:${r.clientHeight + 2 * m}px`; }
  stage && stage.resize(); measure(); }
function measure() { range = track.offsetHeight - pin.offsetHeight; follow(); }
let cover=1,desire=1
 const prologue=opening(pin,HERO,(i=0)=>{if(range<=4){desire=0;cover=0;prologue.draw(0,clock,0,0,paused)}seek(i)})
 function follow() {
  const slide=range>4?clamp(-track.getBoundingClientRect().top/range)*(N+1):manual+1
  if(range>4)desire=clamp(1-slide)
  target=Math.max(0,slide-1)
  if(range>4&&desire>0&&desire<1){
   clearTimeout(settle)
   settle=setTimeout(()=>{desire=desire>.87?1:0;start()},190)
   start();return
  }
  clearTimeout(settle); if (range > 4 && target > 0 && target < N) settle = setTimeout(() => { target = Math.round(target); start(); }, 160); start(); }
export function seek(n) { n = (n + N + 1) % (N + 1); if (range > 4) scrollTo({ top: scrollY + track.getBoundingClientRect().top + range * (n+1) / (N+1), behavior: paused ? 'auto' : 'smooth' }); else { manual = n; follow(); if (track.getBoundingClientRect().top < -80) track.scrollIntoView(); } }
$('.back').addEventListener('click', () => seek(index - 1)); $('.forward').addEventListener('click', () => seek(index + 1));
addEventListener('scroll', follow, { passive: true }); addEventListener('bonna-seek', (e) => seek(e.detail));

// --- the unfinished painting keeps count of what has been coloured in
const GX = 36, GY = 24;
function blank() { painted = new Uint8Array(GX * GY); fill = 0; for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) if (Math.max(Math.abs((x + .5) / GX - .5) * 1.95, Math.abs((y + .5) / GY - .5) * 1.86) < .76) painted[y * GX + x] = 1; }
function mark(x, y) { if (!painted || fill) return; const r = canvas.getBoundingClientRect(), a = r.width / r.height, sx = (x * a - PAD) / (a - 2 * PAD), sy = (y - PAD) / (1 - 2 * PAD), rad = .075 / (1 - 2 * PAD);
  for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) { const dx = ((i + .5) / GX - sx) * (a - 2 * PAD) / (1 - 2 * PAD), dy = (j + .5) / GY - sy; if (dx * dx + dy * dy < rad * rad) painted[j * GX + i] = 1; }
  tally(); }
function tally() { let n = 0; for (const c of painted) n += c; const p = n / painted.length; const el = $('.count'); if (!el) return; el.textContent = p > .965 ? 'Finished. Sign it.' : Math.round(p * 100) + '% painted'; if (p > .965 && !fill) { fill = .001; scene.classList.add('done'); } }

// --- the hand
function hand(e) { const r = canvas.getBoundingClientRect(); if (e.target === canvas) return [e.offsetX / canvas.clientWidth, e.offsetY / canvas.clientHeight, r]; return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, r]; }
pin.addEventListener('pointermove', (e) => { if(paused)return; if(cover>.05){tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5;start();return} const [x, y, r] = hand(e), fresh = clock - touched > .25; touched = clock;
  if (e.pointerType !== 'touch') { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; }
  if (!stage){air?.pointer(x*r.width,y*r.height);return} if (fresh) stage.jump(x, y); stage.move(x, y); if (MODE === 'paint' && x > 0 && x < 1) mark(x, y);
  if (air) { air.pointer(x * r.width, y * r.height); air.gust((e.movementX || 0) * .05); } start(); });
pin.addEventListener('pointerleave', () => { tx = ty = 0; stage && stage.leave(); air && air.pointer(-999, 0); });
scene.addEventListener('pointerdown', (e) => { if (paused || !stage) return; const [x, y] = hand(e); touched = clock; stage.jump(x, y); if (MODE === 'water') stage.tap(x, y, 1.1); else stage.move(x, y); if (MODE === 'paint') mark(x, y); start(); });
let tap = null; pin.addEventListener('touchstart', (e) => { tap = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: performance.now() }; }, { passive: true });
pin.addEventListener('touchend', (e) => { if (!tap||cover>.05) return; const c = e.changedTouches[0], dx = c.clientX - tap.x; if (performance.now() - tap.t < 280 && Math.abs(dx) > 60 && Math.abs(dx) > 1.5 * Math.abs(c.clientY - tap.y)) seek(index + (dx < 0 ? 1 : -1)); stage && stage.leave(); }, { passive: true });

// nobody has touched it yet: the studio moves by itself, so the first glance already explains it
function ghost() { const idle = clock - touched, since = clock - arrived; if (idle < 2.2 || Math.abs(position - index) > .02) return;
  if (MODE === 'water') { if (clock > drip) { drip = clock + .9 + Math.random() * .9; const d = HERO[index].drip || [], p = d[Math.random() * d.length | 0]; if (p) stage.tap(...place(index, p[0] + Math.random() * 3 - 1.5, p[1] + Math.random() * 2 - 1), .55); } return; }
  if (MODE === 'wind') { const c = (clock * .16) % 1.7; if (c > 1) { stage.leave(); return; } const x = -.1 + 1.2 * c, y = .5 + .22 * Math.sin(clock * 1.7); if (c < .02) stage.jump(x, y); stage.move(x, y, .7); air && c > .2 && c < .5 && air.gust(.1); return; }
  const u = (since - 1.3) / 2.6; if (u < 0 || u > 1) return; const r = canvas.getBoundingClientRect(), a = r.width / r.height, q = PAD / a, x = q + (1 - 2 * q) * (index % 2 ? 1 - u : u), y = PAD + (1 - 2 * PAD) * (.07 + .05 * Math.sin(u * 26)); if (u < .03) stage.jump(x, y); stage.move(x, y); mark(x, y); }

const lines=[
 'Rain drums on a taro leaf. Beyond the paddy fields, the first kadam flowers open.',
 'White kash grass bows in the wind. Two shiuli blossoms catch in her hair.',
 'A last armful of rice before the light leaves the fields.',
 'Mist hangs between the date palms. Both hands curl around a warm clay cup.',
 'Marigolds in her hair, a streak of pink on her cheek. Falgun has arrived.',
 'A green mango, a twist of salt and the cool shade of the orchard.'
]
function arrive(n) {
 if(MODE==='wind')$('.verse').textContent=lines[n]
 if(MODE==='water'){
  $('.entry').textContent=HERO[n].name
  const card=$$('article').find(c=>$('img',c).getAttribute('src')===HERO[n].img)
  $('.verse').textContent=card?.querySelector('.caption p')?.textContent||''
 }
 if(!paused&&index!==-1)for(const el of $$('.verse,.entry,.bn,.current'))el.animate([{opacity:.25,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:450,easing:'ease-out'})
 const s = HERO[n]; index = n; arrived = clock; $('.current').textContent = s.name; const bn = $('.bn'); if (bn) bn.textContent = s.name; $('.counter').textContent = `0${n + 1} / 0${N + 1}`;
  stops.forEach((b, i) => b.setAttribute('aria-pressed', i === n)); still.src = s.img; still.alt = 'Bonna · ' + s.name; still.style.objectPosition = s.focus[0] * 100 + '% ' + s.focus[1] * 100 + '%';
  if (MODE === 'wind') { body.classList.toggle('left', s.focus[0] > .6); body.classList.toggle('centered', Math.abs(s.focus[0] - .5) < .1); air.set(paused||cover>.96 ? null : s.air); }
  if (MODE === 'paint') { blank(); tally(); scene.classList.remove('done'); } }
// A drawn itinerary. The boat follows scroll between the six journal pages.
const line=document.querySelector('.timeline')
const ns='http://www.w3.org/2000/svg'
const route=document.createElementNS(ns,'svg')
route.setAttribute('viewBox','0 0 600 70')
route.setAttribute('preserveAspectRatio','none')
route.setAttribute('aria-hidden','true')
route.innerHTML='<path d="M0 30 C100 -16 169 85 285 37 S462 78 600 22" stroke="currentColor" fill="none" stroke-dasharray="5 5" stroke-width="1.7"/>'
line.prepend(route)
const course=route.firstChild
const boat=document.createElement('span')
boat.innerHTML='<svg width="32" height="30" viewBox="0 0 32 30" fill="currentColor"><path d="M0 21 Q16 25 32 20 L26 27 H7 Z M16 1 L16 21 H4 Q12 11 16 1 M18 3 L27 19 H18Z"/></svg>'
line.append(boat)
const points=stops.map((b,i)=>{
 const p=course.getPointAtLength(course.getTotalLength()*(i+.5)/6)
 b.style.left=p.x/6+'%';b.style.top=p.y/.7+'%'
 return p
})
const sky=document.createElement('canvas')
sky.className='flight'
scene.append(sky)
const pen=sky.getContext('2d')
let width,height
new ResizeObserver(()=>{
 width=scene.clientWidth;height=scene.clientHeight
 sky.width=width*1.5;sky.height=height*1.5;pen.scale(1.5,1.5)
}).observe(scene)
function passage(){
 const p=course.getPointAtLength(course.getTotalLength()*(position+.5)/6)
 boat.style.left=p.x/6+'%';boat.style.top=p.y/.7+'%'
 if(!width)return
 pen.clearRect(0,0,width,height)
 if(paused||position>.4&&Math.abs(position-3)>.4)return
 const beach=index===3
 const u=(clock*.064+.16)%1
 pen.lineCap='round'
 pen.strokeStyle=beach?'#fffbe7':'#422934'
 pen.globalAlpha=Math.min(1,u*8,(1-u)*8)*.84*(1-Math.abs(position-index)*2.5)
 for(let i=0;i<6;i++){
  const x=(beach?.48-.52*u:.48+.55*u)*width+Math.abs(i-2)*11
  const y=(.19+.023*(i-2)+.02*Math.cos(clock*.8+i))*height
  const s=Math.max(3,width*.006)*(1+i%3*.28),z=s*Math.sin(clock*4.2+i*2)
  pen.lineWidth=.75+s*.12
  pen.beginPath();pen.moveTo(x-s,y-z);pen.quadraticCurveTo(x-s*.32,y-s*.32,x,y);pen.quadraticCurveTo(x+s*.32,y-s*.32,x+s,y-z);pen.stroke()
 }
}

function tick(ms) { raf = 0; if (!visible || document.hidden || $('dialog').open) { last = 0; return; }
  const dt = last ? Math.min(.05, (ms - last) / 1000) : .016; last = ms; if (!paused) clock += dt;
  position = paused ? Math.round(target) : position + clamp((target - position) * (1 - Math.exp(-dt * 8.5)), -dt * 4.8, dt * 4.8); if (Math.abs(position - target) < .0015) position = target;
  cover=paused?desire:cover+(desire-cover)*(1-Math.exp(-dt*12))
  if(Math.abs(cover-desire)<.002)cover=desire
  prologue.draw(cover,clock,px,py,paused);if(air)air.set(paused||cover>.96?null:HERO[Math.max(0,index)].air)
  const n = Math.round(position); if (n !== index) arrive(n);
  const smooth=1-Math.exp(-dt*7)
 px+=(tx-px)*smooth;py+=(ty-py)*smooth
 if(MODE==='paint')pin.style.setProperty('--light-x',(px*18).toFixed(1)+'px'); if (fill && fill < 1) fill = Math.min(1, fill + dt * .8);
  stops.forEach((b, i) => b.style.setProperty('--amount', clamp(position - i + 1)));
  if (MODE === 'paint') scene.style.transform = `rotateX(${-py * 13}deg) rotateY(${px * 17}deg) rotate(${paused ? 0 : 1.6}deg)`;
  intro.style.transform = `translate3d(${px * -22}px,${py * -14}px,0)`;
  passage(); if (cover<.999 && stage && !stage.lost) { if (!paused) ghost(); if (stage.draw(position, clock, { still: paused, tilt: [px, py], fill: paused ? 1 : fill })) { if (!scene.classList.contains('on')) scene.classList.add('on'); if (index < N) stage.load(index + 1); } else if (paused) setTimeout(start, 120); }
  if (!paused || position !== target) start(); }
canvas.addEventListener('webglcontextlost',()=>scene.classList.remove('on'))
 pin.addEventListener('keydown',e=>{
 if(cover>.1&&MODE==='paint')return; if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();seek(index+(e.key==='ArrowRight'?1:-1))}
 })
 function start() { if (!raf) raf = requestAnimationFrame(tick); }
function state(kept) { const b = track.getBoundingClientRect(), inside = kept && b.top <= 1 && b.bottom > 200; body.classList.toggle('paused', paused); toggle.setAttribute('aria-label', paused ? 'Play motion' : 'Pause motion'); toggle.setAttribute('aria-pressed', paused); manual = Math.max(0, index);
  range = track.offsetHeight - pin.offsetHeight; if (inside) scrollTo({ top: track.offsetTop + (range > 4 ? range * (manual+1-cover) / (N+1) : 0), behavior: 'instant' }); if (air) air.set(paused ? null : HERO[manual].air); follow(); }
toggle.addEventListener('click', () => { paused = !paused; state(true); }); reduced.addEventListener('change', (e) => { paused = e.matches; state(true); });
new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); }).observe(pin); document.addEventListener('visibilitychange', start); $('dialog').addEventListener('close', start);
new ResizeObserver(fit).observe(scene); new ResizeObserver(measure).observe(track); arrive(0); state(); fit();

// --- gallery: the same hand works on every picture. One canvas moves to whichever card is being touched.
if (stage) {
  const buttons = $$('article button'), cards = buttons.map((b) => art($('img', b).getAttribute('src'))), c = document.createElement('canvas'); c.className = 'card-live'; c.setAttribute('aria-hidden', 'true');
  let deck = null, at = -1, go = 0, t0 = 0, time = 0, born = 0;
  const run = (ms) => { go = 0; if (at < 0 || paused || $('dialog').open || document.hidden || !buttons[at].isConnected) return; const dt = t0 ? Math.min(.05, (ms - t0) / 1000) : .016; t0 = ms; time += dt; born += dt;
    if (coarse.matches && born > .6 && born < 2.2) { const u = (born - .6) / 1.6; if (MODE === 'water') { if (Math.random() < .06) deck.tap(.2 + Math.random() * .7, .5 + Math.random() * .4, .6); } else deck.move(u, .55 + .2 * Math.sin(u * 7)); }
    if (deck.draw(at, time, { tilt: [0, 0] })) c.classList.add('on'); go = requestAnimationFrame(run); };
  const wake = (i) => { if (paused || (i===at&&go)) return; if (!deck) { buttons[i].append(c); deck = createStage(c, cards, { mode: MODE, card: true }); if (!deck) { at = -1; return; } }
    c.classList.remove('on'); at = i; born = 0; t0 = 0; buttons[i].append(c); deck.resize(); deck.clear(); if (!go) go = requestAnimationFrame(run); };
  const coarse = matchMedia('(pointer: coarse)');
  buttons.forEach((b, i) => { b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'touch') return; wake(i); const r = b.getBoundingClientRect(); deck && deck.jump((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); });
    b.addEventListener('pointermove', (e) => { if (at !== i || !deck) return; const r = b.getBoundingClientRect(); deck.move((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); });
    b.addEventListener('pointerleave', (e) => { if (e.pointerType === 'touch' || at !== i) return; deck && deck.leave(); c.classList.remove('on'); at = -1; }); });
  if (coarse.matches) { const eye = new IntersectionObserver((es) => { for (const e of es) { const i = buttons.indexOf(e.target); if (e.isIntersecting) wake(i); else if (i === at) { c.classList.remove('on'); at = -1; } } }, { rootMargin: '-46% 0px -46% 0px' }); buttons.forEach((b) => eye.observe(b)); }
}
// ?reel plays the whole opening by itself
if (REEL) { let i = 0; setInterval(() => { if (i < N) seek(++i); }, 4200); }

