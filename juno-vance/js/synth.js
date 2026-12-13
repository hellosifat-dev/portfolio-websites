// Every sound on the site is made here, from oscillators and noise. No samples.
export const hz = m => 440 * 2 ** ((m - 69) / 12);
const SCALES = { minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], major: [0, 2, 4, 5, 7, 9, 11], phrygian: [0, 1, 3, 5, 7, 8, 10] };
export const degree = (root, scale, d) => root + SCALES[scale][((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);

export class Rig {
  constructor(ctx, bpm = 120) {
    this.ctx = ctx;
    const g = v => { const n = ctx.createGain(); n.gain.value = v; return n; };
    this.master = g(.68);
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -12; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .16;
    this.filter = ctx.createBiquadFilter(); this.filter.type = 'lowpass'; this.filter.frequency.value = 19000; this.filter.Q.value = 1.2;
    this.filter.connect(comp); comp.connect(this.master);
    this.duck = g(1); this.duck.connect(this.filter);
    this.bus = { drums: g(.95), bass: g(.6), chords: g(.5), lead: g(.5) };
    this.bus.drums.connect(this.filter); for (const k of ['bass', 'chords', 'lead']) this.bus[k].connect(this.duck);
    // room
    const len = ctx.sampleRate * 2.4 | 0, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let s = 7 + c * 91; for (let i = 0; i < len; i++) { s = (s * 16807) % 2147483647; d[i] = (s / 1073741823 - 1) * (1 - i / len) ** 3.4; } }
    const rev = ctx.createConvolver(); rev.buffer = ir; this.room = g(1); this.room.connect(rev); const rg = g(.34); rev.connect(rg); rg.connect(this.duck);
    // echo, three sixteenths long
    this.echo = g(1); this.delay = ctx.createDelay(2); this.delay.delayTime.value = 45 / bpm; const fb = g(.42), dl = ctx.createBiquadFilter(); dl.type = 'lowpass'; dl.frequency.value = 2600;
    this.echo.connect(this.delay); this.delay.connect(dl); dl.connect(fb); fb.connect(this.delay); dl.connect(this.duck);
    // each channel has its own way into both, so mute silences the tail as well
    this.wet = { room: {}, echo: {} }; for (const k in this.bus) for (const w in this.wet) { this.wet[w][k] = g(1); this.wet[w][k].connect(this[w]); }
    // two seconds of noise for drums
    this.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const nd = this.noise.getChannelData(0); let s = 1234; for (let i = 0; i < nd.length; i++) { s = (s * 16807) % 2147483647; nd[i] = s / 1073741823 - 1; }
  }
  tempo(bpm) { this.delay.delayTime.value = 45 / bpm; }
  env(t, a, peak, d, to) { const g = this.ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, peak), t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(to); return g; }
  osc(type, f, t, end, to, detune = 0) { const o = this.ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = detune; o.connect(to); o.start(t); o.stop(end); return o; }
  hiss(t, dur, type, f, q, to) { const n = this.ctx.createBufferSource(), b = this.ctx.createBiquadFilter(); n.buffer = this.noise; b.type = type; b.frequency.value = f; b.Q.value = q; n.connect(b); b.connect(to); n.start(t, (t * 7.13) % 1.4); n.stop(t + dur); return b; }
  low(f, q, to) { const b = this.ctx.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; }

  // v: voice, t: seconds, n: midi note or list of notes, a: loudness, len: seconds, c: colour of the sound 0..1
  hit(v, t, n, a = 1, len = .2, c = .5) {
    const D = this.bus.drums;
    if (v === 'kick') {
      const o = this.osc('sine', 165, t, t + .5, this.env(t, .002, .95 * a, .36, D)); o.frequency.exponentialRampToValueAtTime(47, t + .1);
      this.hiss(t, .02, 'highpass', 2200, .5, this.env(t, .001, .22 * a, .014, D));
      const d = this.duck.gain; d.cancelScheduledValues(t); d.setValueAtTime(.32, t); d.linearRampToValueAtTime(1, t + .22);
    } else if (v === 'clap') {
      for (const k of [0, .011, .023]) this.hiss(t + k, .05, 'bandpass', 1500, .9, this.env(t + k, .001, .34 * a, .03, D));
      const g = this.env(t + .03, .002, .42 * a, .16, D); this.hiss(t + .03, .22, 'bandpass', 1750, .7, g); const s = this.ctx.createGain(); s.gain.value = .3; g.connect(s); s.connect(this.wet.room[BUS[v]]);
    } else if (v === 'hat') this.hiss(t, .08, 'highpass', 8200, .8, this.env(t, .001, .24 * a, .04, D));
    else if (v === 'open') this.hiss(t, .34, 'highpass', 7200, .8, this.env(t, .002, .2 * a, .24, D));
    else if (v === 'rim') { const g = this.env(t, .001, .3 * a, .045, D); this.osc('triangle', 820, t, t + .08, g); this.osc('sine', 1260, t, t + .08, g); g.connect(this.wet.echo[BUS[v]]); }
    else if (v === 'bass') {
      const g = this.env(t, .006, .62 * a, len * 1.15, this.bus.bass), f = this.low(180, 7, g), top = 320 + c * 1500; f.frequency.setValueAtTime(top, t); f.frequency.exponentialRampToValueAtTime(120, t + len);
      this.osc('sawtooth', hz(n), t, t + len + .3, f, -5); this.osc('square', hz(n), t, t + len + .3, f, 5); this.osc('sine', hz(n), t, t + len + .3, g);
    } else if (v === 'chords') {
      const g = this.ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.15 * a, t + Math.min(.02 + len * .12, .5)); g.gain.setValueAtTime(.15 * a, t + len * .6); g.gain.exponentialRampToValueAtTime(.0001, t + len + .3); g.connect(this.bus.chords); g.connect(this.wet.room[BUS[v]]);
      const f = this.low(500 + c * 1900, 2.5, g); f.frequency.linearRampToValueAtTime(380 + c * 900, t + len);
      for (const m of n) for (const d of [-9, 8]) this.osc('sawtooth', hz(m), t, t + len + .35, f, d);
    } else if (v === 'lead') {
      const g = this.env(t, .003, .3 * a, .16 + len, this.bus.lead), f = this.low(900 + c * 3800, 3, g); f.frequency.exponentialRampToValueAtTime(500, t + len + .1);
      this.osc('square', hz(n), t, t + len + .25, f); this.osc('triangle', hz(n), t, t + len + .25, f, 7); const s = this.ctx.createGain(); s.gain.value = .45; g.connect(s); s.connect(this.wet.echo[BUS[v]]);
    } else if (v === 'bell') {
      const g = this.env(t, .002, .3 * a, .5 + len, this.bus.lead), o = this.osc('sine', hz(n), t, t + len + .7, g), m = this.ctx.createGain(); m.gain.setValueAtTime(hz(n) * (1 + c * 2), t); m.gain.exponentialRampToValueAtTime(1, t + .3); m.connect(o.frequency); this.osc('sine', hz(n) * 3.01, t, t + len + .7, m); const s = this.ctx.createGain(); s.gain.value = .5; g.connect(s); s.connect(this.wet.echo[BUS[v]]); s.connect(this.wet.room[BUS[v]]);
    }
  }
}

// Which mixer channel and which part of the disc a voice belongs to
export const BUS = { kick: 'drums', clap: 'drums', hat: 'drums', open: 'drums', rim: 'drums', bass: 'bass', chords: 'chords', lead: 'lead', bell: 'lead' };

// Render a loop to a stereo WAV file
export async function wav(src, steps, tail = 1.6) {
  const sd = 15 / src.bpm, rate = 44100, ctx = new OfflineAudioContext(2, Math.ceil((steps * sd + tail) * rate), rate), rig = new Rig(ctx, src.bpm); rig.master.connect(ctx.destination);
  for (let s = 0; s < steps; s++) { const t = .01 + (s + (s % 2 ? src.swing || 0 : 0)) * sd; for (const e of src.at(s)) rig.hit(e.v, t, e.n, e.a, (e.len || 1) * sd, e.c); }
  const b = await ctx.startRendering(), n = b.length, L = b.getChannelData(0), R = b.getChannelData(1), v = new DataView(new ArrayBuffer(44 + n * 4));
  const w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 4, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, rate, true); v.setUint32(28, rate * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 4, true);
  let peak = .001; for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  const k = 31000 / peak; for (let i = 0; i < n; i++) { v.setInt16(44 + i * 4, L[i] * k, true); v.setInt16(46 + i * 4, R[i] * k, true); }
  return new Blob([v], { type: 'audio/wav' });
}
