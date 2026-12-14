// 404: Minu sits in the hole where the page used to be.
import './core.js';
import './minu.js';
import { C, at, cut, circle, rect, star, addGrain } from './paper.js';
const c = document.getElementById('minu').getContext('2d');
cut(c, circle(450, 470, 400), '#4648b4', 14); cut(c, circle(450, 470, 320), '#5f60c9', 10); cut(c, circle(450, 470, 240), C.cream, 12);
[[150, 180], [740, 160], [810, 420], [120, 520], [300, 90]].forEach(([x, y], i) => at(c, x, y, 1.6 + (i % 2) * 0.6, (k) => star(k)));
cut(c, rect(40, 846, 820, 60, 6), C.pink, 12); addGrain(c, 900, 1000);
