// Over the print the pointer is a brush, leaning the way it travels
const c = document.querySelector('.cursor'), live = document.querySelector('.live'); let x = 0, y = 0, lean = 0, want = 0, raf = 0;
if (matchMedia('(pointer: fine)').matches) { const step = () => { lean += (want - lean) * .16; want *= .9; c.style.transform = `translate(${x - 13}px,${y}px) rotate(${150 + lean}deg)`; raf = Math.abs(lean) > .1 || Math.abs(want) > .1 ? requestAnimationFrame(step) : 0; };
  live.addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; want = Math.max(-34, Math.min(34, want + e.movementX * .5)); c.classList.toggle('in', !document.body.classList.contains('paused')); if (!raf) raf = requestAnimationFrame(step); });
  live.addEventListener('pointerleave', () => c.classList.remove('in')); addEventListener('scroll', () => c.classList.remove('in'), { passive: true }); }
