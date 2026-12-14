// The clock. It plays a source step by step. With sound off it still runs, silently,
// so the disc can show the music before anybody has pressed anything.
import { Rig, BUS } from './synth.js';

// How much each voice moves the disc: low ring, petals, fine teeth
const PUSH = { kick: [1, 0, 0], clap: [.12, .5, .5], hat: [0, 0, .45], open: [0, .1, .8], rim: [0, .35, .3], bass: [.3, .28, 0], chords: [.1, .62, .1], lead: [0, .75, .15], bell: [0, .7, .35] };

class Engine {
  constructor() { this.on = this.playing = false; this.step = 0; this.next = 0; this.q = []; this.env = [0, 0, 0]; this.muted = new Set(); this.subs = new Set(); this.heard = []; this.now = 0; this.hits = 0; }
  clock() { return this.on ? this.ctx.currentTime : performance.now() / 1000; }
  sub(fn) { this.subs.add(fn); fn(this); return () => this.subs.delete(fn); }
  tell() { for (const f of this.subs) f(this); }
  load(src, step = 0) { this.src = src; this.seek(step); if (this.rig) { this.rig.tempo(src.bpm); } }
  seek(step) { this.step = this.now = Math.max(0, step | 0); this.q = []; this.next = this.clock() + .07; this.tell(); }
  play() { if (!this.src) return; this.playing = true; this.next = this.clock() + .07; this.q = []; if (this.rig) this.fade(.68); clearInterval(this.timer); this.timer = setInterval(() => this.tick(), 25); this.tick(); this.tell(); }
  pause() { this.playing = false; clearInterval(this.timer); this.q = []; if (this.rig) this.fade(0); this.tell(); }
  fade(v) { const g = this.rig.master.gain, t = this.ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + .06); }
  async sound(on) {
    if (on) {
      if (!this.ctx) {
        const A = window.AudioContext || window.webkitAudioContext; if (!A) throw new Error('no audio');
        this.ctx = new A({ latencyHint: 'interactive' }); this.rig = new Rig(this.ctx, this.src ? this.src.bpm : 120); this.an = this.ctx.createAnalyser(); this.an.fftSize = 2048; this.an.smoothingTimeConstant = .5; this.rig.master.connect(this.an); this.an.connect(this.ctx.destination);
        this.freq = new Uint8Array(this.an.frequencyBinCount); this.wave = new Uint8Array(1024); this.mix();
      }
      await this.ctx.resume(); this.on = true; this.fade(.68);
    } else { if (this.rig) this.fade(0); this.on = false; }
    this.q = []; this.next = this.clock() + .07; this.tell();
  }
  mix() { if (this.rig) for (const k in this.rig.bus) { for (const w of ['room', 'echo']) this.rig.wet[w][k].gain.setTargetAtTime(this.muted.has(k) ? 0 : 1, this.ctx.currentTime, .02); this.rig.bus[k].gain.setTargetAtTime(this.muted.has(k) ? 0 : { drums: .95, bass: .6, chords: .5, lead: .5 }[k], this.ctx.currentTime, .02); } this.tell(); }
  mute(bus, v) { v ? this.muted.add(bus) : this.muted.delete(bus); this.mix(); }
  cutoff(x) { if (this.rig) this.rig.filter.frequency.setTargetAtTime(160 * (19000 / 160) ** x, this.ctx.currentTime, .04); }
  tick() {
    if (this.hand) return; // somebody is turning the plate
    const ahead = document.hidden ? 1.4 : .13, now = this.clock(); if (this.next < now - .5) this.next = now + .03;
    while (this.next < now + ahead) {
      const s = this.step % this.src.steps, d = 15 / this.src.bpm, t = this.next + (s % 2 ? (this.src.swing || 0) * d : 0);
      for (const e of this.src.at(s)) { if (this.on) this.rig.hit(e.v, t, e.n, e.a, (e.len || 1) * d, e.c); this.q.push({ t, e }); }
      this.q.push({ t, s }); this.next += d; this.step = (s + 1) % this.src.steps;
    }
  }
  // Turned by hand: play the next step in either direction at once
  nudge(dir) {
    const n = this.src.steps, s = this.now = ((this.now + dir) % n + n) % n, t = this.clock(), d = 15 / this.src.bpm; this.step = (s + 1) % n; this.at = t;
    for (const e of this.src.at(s)) { if (this.on && this.playing) this.rig.hit(e.v, t + .005, e.n, (e.a ?? 1) * .8, Math.min(1, e.len || 1) * d, e.c); this.q.push({ t, e }); }
  }
  // Called once per frame by the page. Returns [low, mid, high] between 0 and about 1.
  levels(dt) {
    const now = this.clock(); this.heard = [];
    while (this.q.length && this.q[0].t <= now) {
      const x = this.q.shift(); if (x.s !== undefined) { this.now = x.s; this.at = x.t; continue; }
      if (this.muted.has(BUS[x.e.v])) continue;
      this.heard.push(x.e); const p = PUSH[x.e.v], a = x.e.a ?? 1; for (let i = 0; i < 3; i++) this.env[i] = Math.min(1.25, Math.max(this.env[i], p[i] * a));
    }
    const f = [5.5, 3.4, 11]; for (let i = 0; i < 3; i++) this.env[i] *= Math.exp(-dt * f[i]);
    if (!this.on || !this.playing) return this.env;
    // With sound on, the disc follows what really comes out of the speakers
    this.an.getByteFrequencyData(this.freq); const b = this.ctx.sampleRate / 2048, av = (a, z) => { let s = 0, n = 0; for (let i = a / b | 0; i <= z / b; i++) { s += this.freq[i]; n++; } return s / n / 255; };
    const r = [Math.max(0, av(35, 110) - .55) * 2.6, Math.max(0, av(220, 2200) - .3) * 1.9, Math.max(0, av(6500, 13000) - .14) * 2.4];
    return this.env.map((e, i) => Math.min(1.25, e * .35 + r[i] * .8));
  }
  // Position in steps, smooth between the ticks
  pos() { return this.now + (this.playing && this.at ? Math.min(1, (this.clock() - this.at) / (15 / this.src.bpm)) : 0); }
}
export const E = new Engine();
