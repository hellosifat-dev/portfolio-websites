// The display typeface is made of dots, and a browser needs a few milliseconds for every letter in every size.
// A page full of it would stand still for a moment. So sections start cold, in the spare typeface, and each one
// changes over when its letters have been prepared, a few at a time, between frames.
const FAMILY = 'Handjet', rest = () => new Promise(r => setTimeout(r, 24));
export async function warm(extra = {}, done) {
  const cold = [...document.querySelectorAll('.cold:not(.menu)'), ...document.querySelectorAll('.menu.cold')], probe = document.createElement('div'); probe.setAttribute('aria-hidden', 'true'); probe.style.cssText = 'position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;contain:strict;width:10px;height:10px;overflow:hidden;white-space:pre'; document.body.append(probe);
  const set = new Set(), ready = async (box, more = {}) => {
    const jobs = new Map(); for (const e of [box, ...box.querySelectorAll('*')]) { const t = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.data.trim()).join(''); if (!t) continue; const c = getComputedStyle(e); if (!/^"?Courier/.test(c.fontFamily)) continue; const k = `${c.fontWeight} ${c.fontSize} ${FAMILY}|${c.fontVariationSettings}`; jobs.set(k, (jobs.get(k) || '') + t + (more[e.id] || '')); }
    for (const [k, text] of jobs) { const [font, v] = k.split('|'); await document.fonts.load(font).catch(() => {}); const todo = [...new Set(text.replace(/\s/g, ''))].filter(ch => !set.has(k + ch) && set.add(k + ch)); probe.style.font = font; probe.style.fontVariationSettings = v; for (let i = 0; i < todo.length; i += 2) { probe.textContent = todo.slice(i, i + 2).join(' '); probe.offsetWidth; await rest(); } }
  };
  for (const s of cold) { try { await ready(s); } catch { /* the spare typeface is fine too */ } s.classList.remove('cold'); done?.(); await rest(); }
  for (const id in extra) { const e = document.getElementById(id); if (!e) continue; const c = getComputedStyle(e); probe.style.font = `${c.fontWeight} ${c.fontSize} ${FAMILY}`; probe.style.fontVariationSettings = c.fontVariationSettings; const todo = [...new Set(extra[id].replace(/\s/g, ''))]; for (let i = 0; i < todo.length; i += 2) { probe.textContent = todo.slice(i, i + 2).join(' '); probe.offsetWidth; await rest(); } }
  probe.remove();
}
