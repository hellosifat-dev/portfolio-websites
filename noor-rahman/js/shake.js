// Shake the phone and something happens. iPhones ask first, and only after a tap.
import { reduced } from './core.js';
export function shaker(fn) {
  let on = false, last = 0; const hear = (e) => { const a = e.accelerationIncludingGravity; if (!a || a.x == null) return; const g = Math.hypot(a.x, a.y, a.z); if (Math.abs(g - 9.8) > 9 && performance.now() - last > 900) { last = performance.now(); fn(); } };
  const start = () => { if (!on && !reduced) { on = true; addEventListener('devicemotion', hear); } }; const ask = window.DeviceMotionEvent?.requestPermission; if (window.DeviceMotionEvent && !ask) start();
  return async () => { if (ask && !on) { try { if ((await ask.call(DeviceMotionEvent)) === 'granted') start(); } catch { /* said no: the button still works */ } } };
}
