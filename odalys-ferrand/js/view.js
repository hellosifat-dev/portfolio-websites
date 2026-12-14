// One object in the air: turn it by hand, open it, put a pencil next to it.
import * as THREE from '../vendor/three.min.js';
import { reduced, clamp } from './core.js';

export class View {
  constructor(el, { yaw = -0.5, pitch = 0.24, fill = 0.78 } = {}) {
    const r = (this.r = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' })); this.el = el; this.fill = fill; this.cv = r.domElement; this.cv.className = 'view3d'; el.prepend(this.cv); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    const s = (this.scene = new THREE.Scene()), sun = new THREE.DirectionalLight('#fff4e2', 2); s.add(new THREE.HemisphereLight('#ffffff', '#a893cf', 1.5)); sun.position.set(-4, 6, 9); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, far: 30 }); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.02; s.add(sun);
    const pm = new THREE.PMREMGenerator(r); this.env = pm.fromScene(new THREE.RoomEnvironment(), 0.03).texture; pm.dispose(); this.cam = new THREE.PerspectiveCamera(24, 1, 0.5, 200); this.tilt = new THREE.Group(); this.turn = new THREE.Group(); this.stand = new THREE.Group(); this.stand.rotation.x = Math.PI / 2; this.mid = new THREE.Group(); s.add(this.tilt); this.tilt.add(this.turn); this.turn.add(this.stand); this.stand.add(this.mid);
    Object.assign(this, { yaw, pitch, y0: yaw, p0: pitch, vy: 0, t: 0, to: 0, size: [2, 2], want: [2, 2], c: new THREE.Vector3(), cw: new THREE.Vector3(), down: null, ticks: new Set(), seen: true, raf: 0, last: 0, time: 0, ratio: Math.min(devicePixelRatio, innerWidth < 760 ? 1.5 : 1.75), slow: 0, frames: 0 }); this.frame = this.frame.bind(this);
    new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; this.wake(); }).observe(el); new ResizeObserver(() => this.fit()).observe(el); document.addEventListener('visibilitychange', () => this.wake());
    el.addEventListener('pointerdown', (e) => { if (e.target.closest('a,button,input,label')) return; this.down = { x: e.clientX, y: e.clientY, yaw: this.yaw, pitch: this.pitch, m: 0 }; el.setPointerCapture(e.pointerId); el.classList.add('turning'); });
    el.addEventListener('pointermove', (e) => { const d = this.down; if (!d) return; const x = e.clientX - d.x, y = e.clientY - d.y; d.m = Math.max(d.m, Math.hypot(x, y)); const n = d.yaw + x * 0.009; this.vy = (n - this.yaw) * 30; this.yaw = n; if (e.pointerType === 'mouse') this.pitch = clamp(d.pitch + y * 0.006, -0.9, 1.1); this.wake(); });
    const up = (e) => { if (!this.down) return; if (this.down.m < 6 && e.type === 'pointerup') this.onTap?.(); this.down = null; el.classList.remove('turning'); this.wake(); }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); this.fit();
  }
  /** Take the space an object needs when it is shut and when it is open. */
  add(o, open) { o.traverse?.((m) => { if (m.isMesh) { m.castShadow = !m.userData.noCast; m.receiveShadow = !m.userData.flat; } }); this.mid.add(o); const at = (t) => { open?.(t); o.updateMatrixWorld(true); const keep = o.parent; keep.remove(o); o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o); keep.add(o); return b; }; const a = at(1), b = at(0); this.box = [b, a]; this.frameTo(0); this.size = [...this.want]; this.c.copy(this.cw); return o; }
  frameTo(t, pad = 0) { const b = this.box[t ? 1 : 0], s = b.getSize(new THREE.Vector3()); b.getCenter(this.cw); this.want = [Math.hypot(s.x, s.y * 0.6), s.z + s.y * 0.3 + pad]; this.cw.z += pad / 2; this.wake(); }
  fit() { const w = this.el.clientWidth, h = this.el.clientHeight; if (!w || !h) return; this.r.setPixelRatio(this.ratio); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.wake(); }
  wake() { if (!this.raf && this.seen && !document.hidden) { this.last = performance.now(); this.raf = requestAnimationFrame(this.frame); } }
  frame(now) {
    this.raf = 0; const ms = now - this.last, dt = Math.min(0.033, ms / 1000); this.last = now; this.time += dt; let live = false; const s = reduced ? 1 : Math.min(1, dt * 7);
    if (!this.down) { if (Math.abs(this.vy) > 0.02) { this.yaw += this.vy * dt; this.vy *= Math.pow(0.12, dt); live = true; } else if (this.home !== false) { const n = this.y0 + Math.round((this.yaw - this.y0) / (Math.PI * 2)) * Math.PI * 2; if (Math.abs(n - this.yaw) > 0.002) { this.yaw += (n - this.yaw) * Math.min(1, dt * 2); live = true; } } if (Math.abs(this.p0 - this.pitch) > 0.002) { this.pitch += (this.p0 - this.pitch) * Math.min(1, dt * 2.4); live = true; } }
    for (const k of [0, 1]) { const d = this.want[k] - this.size[k]; if (Math.abs(d) > 0.002) { this.size[k] += d * s; live = true; } } if (this.c.distanceToSquared(this.cw) > 1e-5) { this.c.lerp(this.cw, s); live = true; }
    for (const f of this.ticks) live = f(dt, this.time) || live; const sway = reduced ? 0 : 1; this.tilt.rotation.x = this.pitch + Math.sin(this.time * 0.9) * 0.02 * sway; this.turn.rotation.y = this.yaw + Math.sin(this.time * 0.7) * 0.06 * sway; this.mid.position.copy(this.c).negate();
    const k = Math.tan((12 * Math.PI) / 180) * 2 * this.fill, D = Math.max(this.size[1] / k, this.size[0] / (k * this.cam.aspect)) + 1; this.cam.position.set(0, 0, D); this.r.render(this.scene, this.cam); if (!this.shown) { this.shown = true; this.el.classList.add('live'); }
    if (ms > 24 && ms < 200) { if (++this.slow > 24 && this.ratio > 0.8) { this.ratio *= 0.82; this.slow = 0; this.fit(); } } else this.slow = Math.max(0, this.slow - 0.4); if (sway || live || this.down) this.raf = this.seen && !document.hidden ? requestAnimationFrame(this.frame) : 0;
  }
}
