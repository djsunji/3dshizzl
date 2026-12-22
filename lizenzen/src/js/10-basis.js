// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js (LX). 1 Einheit = 1 m.
// Orte, immer nur einer sichtbar: career (Laufbahn auf dem Vorfeld, Zeit nach +x), cards (Karten vor dem Flugzeug),
// lanes (Gültigkeiten als Bahnen), hours (1500 Stunden), duty (24-Stunden-Uhr) und roster (Dienstplan), die letzten vier im Studio.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const { DEG, clamp, lerp, smooth, hm, clk } = LX, TAU = Math.PI * 2;
const fmt = n => Math.round(n).toLocaleString('en-US');
const V = (x, y, z) => new T.Vector3(x, y, z);
const TOUCH = matchMedia('(pointer: coarse)').matches;
let seed = 4711; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/* ---------- Zustand ---------- */
const DEFS = () => ({ play: false, t: 0, pil: 'ok', flt: 'pic', lane: 'med', age: 30, sp: 0, skip: '', ros: 'norm', add: 0, yr: '', d: Object.assign({}, LX.D0) });
const S = Object.assign({ mode: 'career', view: '', tab: 'lessons', labels: true, night: false }, DEFS());
const C = { red: '#e0364b', green: '#16a34a', amber: '#f2a516', blue: '#1d6fe0', mag: '#d6246e', grey: '#7f8ea3', dark: '#0b2350', teal: '#0f8f86', violet: '#8a4bd0' };
