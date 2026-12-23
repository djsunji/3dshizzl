// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js (LS). 1 Einheit = 1 m, Nase nach +x, links = −z.
// Orte: sheet (Blatt über dem Flugzeug), flow (vom Gate bis zur Unterschrift), lmc (Änderungen), case (falsches Blatt, am Stand oder auf der Piste).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const { DEG, clamp, lerp, smooth, fmt, f1, sgn } = LS, TAU = Math.PI * 2, kg = n => fmt(n) + ' kg';
const mmss = s => { s = Math.max(0, Math.floor(s + 1e-6)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const V = (x, y, z) => new T.Vector3(x, y, z);
const TOUCH = matchMedia('(pointer: coarse)').matches;
let dirty = false, seed = 4711; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/* ---------- Zustand ---------- */
// pre: Beispiel, base: gedruckte Beladung, ed: Ausgabe, ops: Änderungen danach, hl: markierte Zeile, c: Fall, real: wie beladen statt wie auf dem Blatt, run: Startlauf, err: Lehrfehler auf dem Blatt
const DEFS = () => ({ play: false, t: 0, pre: 'typ', base: LS.PRE.typ, ed: 1, ops: [], hl: '', c: 'seat', real: 1, run: 0, err: null });
const S = Object.assign({ mode: 'sheet', view: '', tab: 'lessons', labels: true, night: false }, DEFS());
const C = { red: '#e0364b', green: '#16a34a', amber: '#f2a516', blue: '#1d6fe0', mag: '#d6246e', grey: '#7f8ea3', dark: '#0b2350', zA: '#2f7de1', zB: '#12a4b6', zC: '#7c5ce0', zD: '#e0791e', hold: '#a47148', fuel: '#e0a800', cg: '#e8590c' };
const ZC = [C.zA, C.zB, C.zC, C.zD];
