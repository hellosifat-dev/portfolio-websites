// Week-by-week availability computed from data.js
import { availability } from './data.js';

const day = 864e5;
const iso = d => d.toISOString().slice(0, 10);
const inRanges = (d, ranges) => ranges.some(([a, b]) => d >= a && d <= b);

export function weeks() {
  const start = new Date(availability.start + 'T00:00:00Z');
  return Array.from({ length: availability.weeks }, (_, i) => {
    const d = new Date(start.getTime() + i * 7 * day);
    const k = iso(d);
    const status = inRanges(k, availability.closed) ? 'closed' : inRanges(k, availability.booked) ? 'booked' : inRanges(k, availability.limited) ? 'limited' : 'open';
    return { iso: k, date: d, status, month: d.getUTCMonth(), year: d.getUTCFullYear() };
  });
}
export const firstOpen = () => weeks().find(w => w.status === 'open');
export const addWeeks = (isoDate, n) => iso(new Date(new Date(isoDate + 'T00:00:00Z').getTime() + n * 7 * day));
export const nice = (isoDate, o = { day: 'numeric', month: 'short', year: 'numeric' }) => new Date(isoDate + 'T12:00:00Z').toLocaleDateString('en-GB', { ...o, timeZone: 'UTC' });
