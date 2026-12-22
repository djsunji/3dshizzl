// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js (AW). 1 Einheit = 1 m, Nase nach +x, links = −z.
// Orte, immer nur einer sichtbar: ramp (A321neo am Stand mit Defekt), docs (Papiere vor der Nase), cal (Kalender im Studio), push (Zurückstossen und Rollen).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const { DEG, clamp, lerp, smooth } = AW, TAU = Math.PI * 2;
const fmt = n => Math.round(n).toLocaleString('en-US');
const mmss = s => { s = Math.max(0, Math.floor(s + 1e-6)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const V = (x, y, z) => new T.Vector3(x, y, z);
const TOUCH = matchMedia('(pointer: coarse)').matches;
let seed = 4711; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/* ---------- Zustand ---------- */
const FL0 = () => ({ night: 0, ice: 0, storm: 0, rain: 0, edto: 0, short: 0 });
const DEFS = () => ({ play: true, t: 0, def: 'rev', def2: '', fix: 0, fl: FL0(), cas: 'ok', set: 'chain', cat: 'C', ext: 0, late: 0, pfail: 0 });
const S = Object.assign({ mode: 'ramp', view: '', tab: 'lessons', labels: true, night: false }, DEFS());
const C = { red: '#e0364b', green: '#16a34a', amber: '#f2a516', blue: '#1d6fe0', mag: '#d6246e', grey: '#7f8ea3', dark: '#0b2350' };
