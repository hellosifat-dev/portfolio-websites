// The showreel, drawn live on a 2D canvas. Five shots, each a small piece of motion design
// built from the studio's shape kit. draw(t) renders any moment, so the same renderer is
// scrubbed by scroll on the home page and played in real time in the player.
import { reelShots } from './data.js';

const PAL = {
  tangerine: ['#FFC2A3', '#FF6A2B', '#8E2104'],
  bubble: ['#FFD2F0', '#FF8FD8', '#8F1466'],
  butter: ['#FFF4BE', '#FFD84D', '#B07A00'],
  cobalt: ['#A9B1FF', '#2A1BD8', '#0B0550'],
  blue: ['#C6CEFF', '#5A4BFF', '#1A0E8F'],
  milk: ['#FFFFFF', '#EEEAFF', '#9C93D6'],
};
const MILK = '#F7F2FF', INK = '#16104F';
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
const easeIn = (t) => clamp(t) * clamp(t);
const easeInOut = (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
// damped spring response to a step at time 0 (0 -> 1 with overshoot)
const spring = (t, z = 0.35, w = 18) => { if (t <= 0) return 0; const wd = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t)); };
// decaying wobble, used for squash after an impact
const wobble = (t, amp = 1, f = 16, k = 6) => (t < 0 ? 0 : amp * Math.exp(-k * t) * Math.cos(f * t));

export const REEL_T = reelShots.reduce((a, s) => a + s.dur, 0);

export function shotAt(t) {
  t = ((t % REEL_T) + REEL_T) % REEL_T;
  let acc = 0;
  for (let i = 0; i < reelShots.length; i++) {
    if (t < acc + reelShots[i].dur) return { i, lt: t - acc, shot: reelShots[i] };
    acc += reelShots[i].dur;
  }
  return { i: reelShots.length - 1, lt: 0, shot: reelShots[reelShots.length - 1] };
}

export function timecode(t, fps = 25) {
  const f = Math.floor(t * fps);
  const ff = f % fps, s = Math.floor(f / fps) % 60, m = Math.floor(f / fps / 60);
  const p = (n) => String(n).padStart(2, '0');
  return `00:${p(m)}:${p(s)}:${p(ff)}`;
}

export function createReel(canvas) {
  const ctx = canvas.getContext('2d');
  let W = 1, H = 1, u = 1, dpr = 1, fontReady = false;
  if (document.fonts && document.fonts.load) document.fonts.load('40px "Bagel Fat One"').then(() => { fontReady = true; });

  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = Math.max(1, Math.min(r.width, 1700));
    H = Math.max(1, r.height * (W / Math.max(1, r.width)));
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    u = Math.min(W, H * 1.25) / 100;
  }

  /* ---------------- primitives */
  function sphere(x, y, r, pal, sx = 1, sy = 1, rot = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(sx, sy);
    const g = ctx.createRadialGradient(-r * 0.34, -r * 0.4, r * 0.02, -r * 0.1, -r * 0.1, r * 1.25);
    g.addColorStop(0, '#fff');
    g.addColorStop(0.08, pal[0]);
    g.addColorStop(0.48, pal[1]);
    g.addColorStop(1, pal[2]);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  function ellipse(x, y, rx, ry, pal) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(-rx * 0.3, -rx * 0.35, rx * 0.02, -rx * 0.1, -rx * 0.1, rx * 1.15);
    g.addColorStop(0, '#fff');
    g.addColorStop(0.07, pal[0]);
    g.addColorStop(0.5, pal[1]);
    g.addColorStop(1, pal[2]);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  function shadow(x, y, rx, ry, a) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, `rgba(8,0,50,${a})`);
    g.addColorStop(1, 'rgba(8,0,50,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  function bg(c1, c2, cx = 0.5, cy = 0.2) {
    const g = ctx.createRadialGradient(W * cx, H * cy, 0, W * cx, H * cy, Math.max(W, H) * 0.95);
    g.addColorStop(0, c1);
    g.addColorStop(1, c2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  function spark(x, y, s, color, rot = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(s / 40, s / 40);
    ctx.translate(-20, -20);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.bezierCurveTo(21.6, 10.6, 28.8, 18, 40, 20);
    ctx.bezierCurveTo(28.8, 22, 21.6, 29.4, 20, 40);
    ctx.bezierCurveTo(18.4, 29.4, 11.2, 22, 0, 20);
    ctx.bezierCurveTo(11.2, 18, 18.4, 10.6, 20, 0);
    ctx.fill();
    ctx.restore();
  }
  function grid(floorY, alpha = 0.16) {
    ctx.save();
    ctx.strokeStyle = `rgba(247,242,255,${alpha})`;
    ctx.lineWidth = Math.max(1, u * 0.22);
    const vx = W / 2;
    for (let i = -14; i <= 14; i++) {
      ctx.beginPath();
      ctx.moveTo(vx + i * u * 5, floorY);
      ctx.lineTo(vx + i * u * 22, H);
      ctx.stroke();
    }
    for (let j = 0; j <= 7; j++) {
      const y = floorY + (H - floorY) * Math.pow(j / 7, 1.7);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    ctx.restore();
  }
  function word(text, x, y, size, color, align = 'center') {
    ctx.save();
    ctx.font = `${size}px "Bagel Fat One", "Arial Rounded MT Bold", sans-serif`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  /* ---------------- shot 1: squash and stretch */
  function bounce(lt, dur) {
    bg('#4536F2', '#0D0650', 0.5, 0.15);
    const floorY = H * 0.76;
    grid(floorY);
    const r = u * 8.5, P = 1.0, amp = H * 0.44;
    const pos = (tt) => {
      const ph = ((tt % P) + P) % P / P;
      const h = 1 - Math.pow(2 * ph - 1, 2);
      return { x: W * (0.18 + 0.64 * clamp(tt / dur)), y: floorY - r - h * amp, ph, h };
    };
    // the motion path, dotted, with keyframe diamonds at each contact
    ctx.save();
    ctx.setLineDash([u * 0.6, u * 1.4]);
    ctx.lineWidth = Math.max(1.5, u * 0.3);
    for (let pass = 0; pass < 2; pass++) {
      ctx.strokeStyle = pass ? 'rgba(255,216,77,.85)' : 'rgba(247,242,255,.28)';
      ctx.beginPath();
      const end = pass ? lt : dur;
      for (let s = 0; s <= end; s += 0.02) { const p = pos(s); s === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y); }
      ctx.stroke();
    }
    ctx.restore();
    for (let k = 0; k <= dur; k += P) {
      const p = pos(k);
      ctx.save();
      ctx.translate(p.x, floorY + u * 2.4);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = k <= lt ? '#FFD84D' : 'rgba(247,242,255,.35)';
      ctx.fillRect(-u * 0.9, -u * 0.9, u * 1.8, u * 1.8);
      ctx.restore();
    }
    // onion skin: previous frames as outlines
    for (let k = 5; k >= 1; k--) {
      const p = pos(lt - k * 0.05);
      if (lt - k * 0.05 < 0) continue;
      ctx.save();
      ctx.strokeStyle = `rgba(255,143,216,${0.5 * (1 - k / 6)})`;
      ctx.lineWidth = Math.max(1.5, u * 0.35);
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
    const p = pos(lt);
    const c = clamp(1 - Math.min(p.ph, 1 - p.ph) / 0.07);
    const speed = Math.abs(2 * p.ph - 1);
    let sy = 1 - 0.4 * c + 0.2 * speed * (1 - c);
    let sx = 1 + 0.32 * c - 0.1 * speed * (1 - c);
    shadow(p.x, floorY + u * 0.5, r * (0.6 + 0.7 * (1 - p.h)), r * 0.28, 0.25 + 0.4 * (1 - p.h));
    const y = c > 0 ? floorY - r * sy : p.y;
    sphere(p.x, y, r, PAL.bubble, sx, sy);
  }

  /* ---------------- shot 2: logo build, a stack settling on a spring */
  function logo(lt) {
    bg('#FFD2F0', '#EE5BB8', 0.5, 0.25);
    const pals = [PAL.cobalt, PAL.milk, PAL.tangerine, PAL.butter];
    const widths = [42, 31, 21, 11].map((w) => w * u);
    const baseY = H * 0.74;
    let stackSquash = 0;
    const land = [0.15, 0.7, 1.2, 1.65];
    land.forEach((tl) => { stackSquash += wobble(lt - (tl + 0.32), 0.12, 18, 7); });
    shadow(W / 2, baseY + widths[0] * 0.22, widths[0] * 0.62, widths[0] * 0.1, 0.35);
    let y = baseY;
    for (let i = 0; i < 4; i++) {
      const w = widths[i], h = w / 2.5;
      const tStart = land[i], fall = 0.32;
      const k = lt - tStart;
      if (k < 0) break;
      const restY = y - (i ? h * 0.42 : 0);
      let py = restY, sx = 1, sy = 1;
      if (k < fall) { py = restY - (1 - easeIn(k / fall)) * H * 0.9; sy = 1.15; sx = 0.9; }
      else { const q = wobble(k - fall, 0.3, 20, 7); sx = 1 + q; sy = 1 - q; }
      const sq = i === 0 ? stackSquash : stackSquash * 0.6;
      ctx.save();
      ctx.translate(W / 2, py + h / 2);
      ctx.scale(sx * (1 + sq), sy * (1 - sq));
      ellipse(0, -h / 2, w / 2, h / 2, pals[i]);
      ctx.restore();
      y = restY - h * 0.5;
    }
    // sparkles once the stack is complete, then the wordmark bounces in
    const done = lt - 2.15;
    if (done > 0) {
      const s = spring(done, 0.3, 16);
      spark(W / 2 + widths[0] * 0.55, baseY - widths[0] * 0.42, u * 6 * s, MILK, done * 2);
      spark(W / 2 - widths[0] * 0.6, baseY - widths[0] * 0.2, u * 3.6 * spring(done - 0.15, 0.3, 16), MILK, -done * 2);
      const letters = 'pebble pay'.split('');
      const size = u * 8.5;
      ctx.save();
      ctx.font = `${size}px "Bagel Fat One", sans-serif`;
      const total = ctx.measureText('pebble pay').width;
      ctx.restore();
      let x = W / 2 - total / 2;
      letters.forEach((ch, i) => {
        ctx.save();
        ctx.font = `${size}px "Bagel Fat One", sans-serif`;
        const cw = ctx.measureText(ch).width;
        ctx.restore();
        const ls = spring(done - 0.25 - i * 0.05, 0.3, 18);
        if (ls > 0 && ch !== ' ') {
          ctx.save();
          ctx.translate(x + cw / 2, H * 0.27);
          ctx.scale(clamp(ls, 0, 1.15), clamp(ls, 0, 1.15));
          word(ch, 0, 0, size, INK);
          ctx.restore();
        }
        x += cw;
      });
    }
  }

  /* ---------------- shot 3: liquid */
  function liquid(lt, abs) {
    bg('#3B2DF0', '#0D0650', 0.4, 0.2);
    const cx = W / 2, cy = H * 0.56, R = u * 19;
    // floating beads in the back
    for (let i = 0; i < 6; i++) {
      const a = i * 1.7 + abs * 0.3;
      sphere(cx + Math.cos(a) * u * (34 + i * 3), cy + Math.sin(a * 1.3) * u * 22, u * (1.4 + (i % 3)), i % 2 ? PAL.butter : PAL.bubble);
    }
    const drops = [0.3, 1.5, 2.7].map((ts, i) => ({ ts, a: -Math.PI / 2 + (i - 1) * 0.7, hit: ts + 0.5 }));
    const bump = (th) => {
      let b = 0;
      for (const d of drops) {
        const k = lt - d.hit;
        if (k < 0) continue;
        let da = th - d.a; da = Math.atan2(Math.sin(da), Math.cos(da));
        b += 0.32 * Math.exp(-3.5 * k) * Math.cos(11 * k) * Math.exp(-(da * da) / 0.18);
        b += 0.06 * Math.exp(-2 * k) * Math.sin(6 * th + 9 * k);
      }
      return b;
    };
    const rr = (th) => R * (1 + 0.05 * Math.sin(3 * th + abs * 2) + 0.035 * Math.sin(5 * th - abs * 3) + bump(th));
    shadow(cx, cy + R * 1.25, R * 0.9, R * 0.14, 0.5);
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= 90; i++) {
      const th = (i / 90) * TAU;
      const r = rr(th);
      const x = cx + Math.cos(th) * r, y = cy + Math.sin(th) * r;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath();
    const g = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.45, R * 0.05, cx, cy, R * 1.3);
    g.addColorStop(0, '#fff');
    g.addColorStop(0.1, '#FFD2F0');
    g.addColorStop(0.5, '#FF8FD8');
    g.addColorStop(1, '#7A0F57');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.clip();
    // soft inner glow
    const ig = ctx.createRadialGradient(cx + R * 0.2, cy + R * 0.35, 0, cx + R * 0.2, cy + R * 0.35, R * 0.8);
    ig.addColorStop(0, "rgba(255,216,77,.35)");
    ig.addColorStop(1, "rgba(255,216,77,0)");
    ctx.fillStyle = ig;
    ctx.fillRect(cx - R * 2, cy - R * 2, R * 4, R * 4);
    ctx.restore();
    // highlight
    ctx.save();
    ctx.globalAlpha = 0.7;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(cx - R * 0.42, cy - R * 0.5, R * 0.22, R * 0.1, -0.6, 0, TAU);
    ctx.fill();
    ctx.restore();
    // falling droplets, stretched by their speed
    for (const d of drops) {
      const k = (lt - d.ts) / (d.hit - d.ts);
      if (k < 0 || k > 1) continue;
      const dist = R * (2.4 - 1.4 * easeIn(k));
      const x = cx + Math.cos(d.a) * dist, y = cy + Math.sin(d.a) * dist;
      sphere(x, y, u * 3.2, PAL.bubble, 1 - 0.25 * k, 1 + 0.45 * k, d.a + Math.PI / 2);
    }
  }

  /* ---------------- shot 4: product turn */
  function can(lt, abs) {
    bg('#FFF2B0', '#F2B300', 0.5, 0.3);
    const cx = W / 2, pillowY = H * 0.78;
    const cw = u * 22, ch = u * 38;
    const fallEnd = 0.42;
    const landK = lt - fallEnd;
    const pillowSq = wobble(landK, 0.22, 15, 6);
    // pillow
    shadow(cx, pillowY + u * 6, u * 34, u * 4, 0.3);
    ctx.save();
    ctx.translate(cx, pillowY);
    ctx.scale(1 + pillowSq * 0.6, 1 - pillowSq);
    ellipse(0, 0, u * 30, u * 9, PAL.milk);
    ctx.restore();
    // splash droplets
    if (landK > 0 && landK < 1.6) {
      for (let i = 0; i < 12; i++) {
        const a = -Math.PI / 2 + (i / 11 - 0.5) * 2.6;
        const v = u * (26 + (i % 4) * 9);
        const x = cx + Math.cos(a) * v * landK * 1.1;
        const y = pillowY - u * 6 + Math.sin(a) * v * landK + 0.5 * u * 160 * landK * landK;
        const s = 1 - landK / 1.6;
        if (y < H) sphere(x, y, u * (1.2 + (i % 3) * 0.6) * s + 0.5, PAL.milk);
      }
    }
    // the can
    let py, sx = 1, sy = 1;
    if (lt < fallEnd) { py = -ch + (pillowY - u * 4 - ch / 2 + ch) * easeIn(lt / fallEnd); sy = 1.12; sx = 0.92; }
    else { py = pillowY - u * 4 - ch / 2; const q = wobble(landK, 0.2, 16, 6); sx = 1 + q; sy = 1 - q; py += q * ch * 0.3; }
    const ang = Math.max(0, landK) * 2.2 + 0.4;
    const tilt = Math.sin(abs * 1.4) * 0.06;
    ctx.save();
    ctx.translate(cx, py + ch / 2);
    ctx.rotate(tilt);
    ctx.scale(sx, sy);
    ctx.translate(0, -ch / 2);
    const rr = cw * 0.16;
    const body = new Path2D();
    body.roundRect(-cw / 2, -ch / 2, cw, ch, rr);
    const g = ctx.createLinearGradient(-cw / 2, 0, cw / 2, 0);
    [['#7E5320', 0], ['#C99652', 0.12], ['#F3DCB0', 0.3], ['#FFF8EA', 0.38], ['#EBD3A6', 0.55], ['#C99652', 0.82], ['#6F4718', 1]].forEach(([c, o]) => g.addColorStop(o, c));
    ctx.fillStyle = g;
    ctx.fill(body);
    ctx.save();
    ctx.clip(body);
    // label wraps around the cylinder
    for (let side = 0; side < 2; side++) {
      const phi = ang + side * Math.PI;
      const cphi = Math.cos(phi);
      if (cphi <= 0.02) continue;
      const lx = Math.sin(phi) * cw * 0.5;
      ctx.save();
      ctx.translate(lx, 0);
      ctx.scale(cphi, 1);
      ctx.globalAlpha = clamp(cphi * 1.6);
      if (side === 0) {
        word('oddly', 0, -ch * 0.08, cw * 0.3, '#2A1BD8');
        word('oat', 0, ch * 0.14, cw * 0.38, '#2A1BD8');
      } else {
        ctx.fillStyle = '#2A1BD8';
        ctx.beginPath();
        ctx.arc(0, 0, cw * 0.2, 0, TAU);
        ctx.fill();
        sphere(0, 0, cw * 0.12, PAL.tangerine);
      }
      ctx.restore();
    }
    // band and specular stripe stay put while the label turns under them
    ctx.fillStyle = 'rgba(42,27,216,.9)';
    ctx.fillRect(-cw / 2, ch * 0.34, cw, ch * 0.05);
    const spec = ctx.createLinearGradient(-cw / 2, 0, cw / 2, 0);
    spec.addColorStop(0.18, 'rgba(255,255,255,0)');
    spec.addColorStop(0.26, 'rgba(255,255,255,.75)');
    spec.addColorStop(0.34, 'rgba(255,255,255,0)');
    ctx.fillStyle = spec;
    ctx.fillRect(-cw / 2, -ch / 2, cw, ch);
    ctx.restore();
    // lid
    const lid = ctx.createLinearGradient(-cw / 2, 0, cw / 2, 0);
    lid.addColorStop(0, '#8F93AD');
    lid.addColorStop(0.45, '#fff');
    lid.addColorStop(1, '#A9ACC4');
    ctx.fillStyle = lid;
    ctx.beginPath();
    ctx.ellipse(0, -ch / 2 + u * 0.8, cw * 0.47, cw * 0.11, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
    // sparkle on the turn
    spark(cx + cw * 0.9, py + ch * 0.1, u * 5 * (0.6 + 0.4 * Math.sin(abs * 5)), '#fff', abs);
  }

  /* ---------------- shot 5: character */
  function bop(lt, abs) {
    bg('#FFA06E', '#E2420C', 0.5, 0.25);
    const cx = W / 2, floorY = H * 0.8;
    const bw = u * 34, bh = u * 38;
    // jump choreography: anticipation, launch, land, settle
    let lift = 0, sx = 1, sy = 1 + 0.025 * Math.sin(abs * 4);
    const a0 = 0.9, a1 = 1.25, a2 = 1.75;
    if (lt > a0 && lt < a1) { const k = easeOut((lt - a0) / (a1 - a0)); sy = 1 - 0.2 * k; sx = 1 + 0.14 * k; }
    else if (lt >= a1 && lt < a2) { const k = (lt - a1) / (a2 - a1); lift = Math.sin(k * Math.PI) * H * 0.26; sy = 1.14 - 0.14 * k; sx = 0.9 + 0.1 * k; }
    else if (lt >= a2) { const q = wobble(lt - a2, 0.24, 17, 6); sx = 1 + q; sy = 1 - q; }
    const air = lt >= a1 && lt < a2;
    shadow(cx, floorY + u * 1.4, bw * (0.62 - lift / H), u * 3.2, 0.35 - lift / H);
    ctx.save();
    ctx.translate(cx, floorY - lift);
    ctx.scale(sx, sy);
    // body
    const g = ctx.createRadialGradient(-bw * 0.18, -bh * 0.78, u, 0, -bh * 0.45, bh * 0.95);
    g.addColorStop(0, '#fff');
    g.addColorStop(0.06, '#A9B1FF');
    g.addColorStop(0.36, '#5446FF');
    g.addColorStop(0.7, '#2A1BD8');
    g.addColorStop(1, '#120880');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-bw / 2, -bh * 0.3);
    ctx.bezierCurveTo(-bw / 2, -bh * 1.08, bw / 2, -bh * 1.08, bw / 2, -bh * 0.3);
    ctx.bezierCurveTo(bw / 2, 0, bw * 0.3, 0, 0, 0);
    ctx.bezierCurveTo(-bw * 0.3, 0, -bw / 2, 0, -bw / 2, -bh * 0.3);
    ctx.fill();
    // waving arm after landing
    const wave = lt > 2.1 ? Math.sin((lt - 2.1) * 13) * 0.5 * Math.min(1, (lt - 2.1) * 3) : 0;
    ctx.save();
    ctx.translate(bw * 0.46, -bh * 0.3);
    ctx.rotate(0.35 + (lt > 2.1 ? -1.5 + wave : 0));
    const ag = ctx.createLinearGradient(0, -u * 2, 0, u * 2);
    ag.addColorStop(0, '#6E66FF');
    ag.addColorStop(1, '#1A0E8F');
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.roundRect(-u * 2, -u * 2.2, u * 13, u * 4.4, u * 2.2);
    ctx.fill();
    sphere(u * 11.5, 0, u * 3, PAL.blue);
    ctx.restore();
    // face
    const blink = [0.55, 3.15].some((b) => lt > b && lt < b + 0.14) ? 0.12 : 1;
    const look = Math.sin(abs * 1.3) * 0.35;
    [-1, 1].forEach((s) => {
      const ex = s * bw * 0.18, ey = -bh * 0.6;
      ctx.save();
      ctx.translate(ex, ey);
      ctx.scale(1, blink);
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.ellipse(0, 0, u * 4.2, u * 5.2, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(look * u * 2.4, u * (air ? -1.4 : 0.6), u * 2.2, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(look * u * 2.4 - u * 0.7, u * (air ? -2.1 : -0.1), u * 0.7, 0, TAU);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = 'rgba(255,143,216,.85)';
      ctx.beginPath();
      ctx.ellipse(s * bw * 0.33, -bh * 0.43, u * 3, u * 1.8, 0, 0, TAU);
      ctx.fill();
    });
    ctx.fillStyle = '#0C0548';
    ctx.beginPath();
    if (air) ctx.ellipse(0, -bh * 0.38, u * 3.4, u * 4, 0, 0, TAU);
    else ctx.arc(0, -bh * 0.42, u * 4, 0.15, Math.PI - 0.15);
    ctx.fill();
    ctx.restore();
    // friends pop out after the landing
    [[-1, 2.0, PAL.butter], [1, 2.2, PAL.bubble], [-1, 2.5, PAL.milk]].forEach(([s, ts, pal], i) => {
      const k = lt - ts;
      if (k < 0) return;
      const sc = spring(k, 0.3, 14);
      const x = cx + s * (bw * 0.7 + i * u * 4) + s * k * u * 4;
      const y = floorY - bh * 0.9 - k * u * 10 - i * u * 4;
      sphere(x, y, u * (2.6 + (i % 2)) * sc, pal);
    });
  }

  const painters = { bounce, logo, liquid, can, bop };

  function paint(i, lt, abs) {
    const shot = reelShots[i];
    painters[shot.id](Math.max(0, lt), shot.dur, abs);
  }

  // iris wipe into the next shot over the last 0.45 s
  function draw(t) {
    if (canvas.width !== Math.round(Math.min(canvas.getBoundingClientRect().width, 1700) * dpr)) resize();
    t = ((t % REEL_T) + REEL_T) % REEL_T;
    const { i, lt, shot } = shotAt(t);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paint(i, lt, t);
    const wipe = 0.45, k = (lt - (shot.dur - wipe)) / wipe;
    if (k > 0) {
      const ni = (i + 1) % reelShots.length;
      const r = easeInOut(k) * Math.hypot(W, H) * 0.6;
      ctx.save();
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, r, 0, TAU);
      ctx.clip();
      paint(ni, 0, t);
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = MILK;
      ctx.lineWidth = u * 1.2 * (1 - k);
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, r, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
    return { i, lt, shot };
  }

  resize();
  new ResizeObserver(resize).observe(canvas);
  return { draw, resize, get fontReady() { return fontReady; } };
}
