// The portrait in dots. Rub it and the dots split into smaller ones until the photograph is there.
import { REDUCE, clamp, onFrame, onScreen, kick } from './core.js';
import { E } from './engine.js';

export function halftone(img) {
  const c = document.createElement('canvas'), gl = c.getContext('webgl2', { alpha: false, antialias: false }); if (!gl) return; c.className = 'half'; c.setAttribute('aria-hidden', 'true');
  const sh = (t, s) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); return h; }, p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, `#version 300 es
layout(location=0) in vec2 a; void main(){ gl_Position=vec4(a,0.,1.); }`));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `#version 300 es
precision highp float; uniform sampler2D uT,uM; uniform vec2 uR,uF; uniform float uC,uK,uTime; out vec4 o;
float lum(vec2 q){ vec2 u=q/uR; u=(u-.5)*uF+.5; float l=dot(texture(uT,u).rgb,vec3(.3,.59,.11)); return clamp((l-.1)*1.32,0.,1.); }
float mask(vec2 q){ return texture(uM,q/uR).r; }
void main(){ vec2 q=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y); float s=uC; vec2 c=(floor(q/s)+.5)*s; float m=mask(c); if(m>.22){ s*=.5; c=(floor(q/s)+.5)*s; m=mask(c); if(m>.5){ s*=.5; c=(floor(q/s)+.5)*s; m=mask(c); } }
 vec3 Y=vec3(1.,.882,.29), I=vec3(0.,.22,.169); float l=lum(c), r=sqrt(1.-l)*.74*s*(1.+uK*.16*sin(c.y*.02-uTime*5.)), d=length(q-c); vec3 dots=mix(Y,I,1.-smoothstep(r-1.,r+1.,d)); float pic=smoothstep(.72,.95,mask(q)); o=vec4(mix(dots,mix(I,Y,lum(q)),pic),1.); }`));
  gl.linkProgram(p); gl.useProgram(p); const u = n => gl.getUniformLocation(p, n), b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  const MW = 48, MH = 56, M = new Float32Array(MW * MH), M8 = new Uint8Array(MW * MH), photo = tex(), rub = tex(); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  let seen = false, last = 0, dirty = 3, ratio = 1, live = 0;
  const size = () => { const r = Math.min(1.75, devicePixelRatio || 1), w = img.clientWidth, h = img.clientHeight; if (!w) return; c.width = w * r; c.height = h * r; c.r = r; const a = w / h; gl.viewport(0, 0, c.width, c.height); gl.uniform2f(u('uR'), c.width, c.height); gl.uniform2f(u('uF'), Math.min(1, a / ratio), Math.min(1, ratio / a)); gl.uniform1f(u('uC'), Math.max(11, w / 50) * r); dirty = 3; kick(); };
  const go = () => { try { gl.bindTexture(gl.TEXTURE_2D, photo); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); } catch { return; } ratio = img.naturalWidth / img.naturalHeight; img.after(c); gl.uniform1i(u('uT'), 0); gl.uniform1i(u('uM'), 1); size(); new ResizeObserver(size).observe(img); onScreen(c, v => { seen = v; kick(); }, '0px'); };
  img.complete && img.naturalWidth ? go() : img.addEventListener('load', go, { once: true });
  const wipe = e => { const b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * MW, y = (e.clientY - b.top) / b.height * MH; for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) { const d = Math.hypot(i - x, j - y); if (d < 11) M[j * MW + i] = Math.min(1.35, M[j * MW + i] + (1 - d / 11) * .13); } live = 1; kick(); };
  c.addEventListener('pointermove', wipe, { passive: true }); c.addEventListener('pointerdown', e => { for (let i = 0; i < 4; i++) wipe(e); });
  onFrame(t => {
    const dt = Math.min(.05, (t - last) / 1000); last = t; if (!seen || !c.isConnected) return false; const k = REDUCE ? 0 : E.env[0];
    if (live) { live = 0; for (let i = 0; i < M.length; i++) { M[i] = Math.max(0, M[i] - dt * .07); if (M[i]) live = 1; M8[i] = clamp(M[i]) * 255; } }
    if (!live && dirty-- <= 0 && k < .01) return false;
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, rub); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, MW, MH, 0, gl.RED, gl.UNSIGNED_BYTE, M8); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, photo); gl.uniform1f(u('uK'), k); gl.uniform1f(u('uTime'), t / 1000); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); return true;
  });
  return { done: () => M.reduce((a, v) => a + (v > .6), 0) / M.length };
}
