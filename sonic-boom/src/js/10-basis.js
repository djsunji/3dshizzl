// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. x zur Nase, y nach oben, z nach rechts.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const f2 = n => (Math.round(n * 100) / 100).toFixed(2).replace('-', '−');
const f0 = n => String(Math.round(n)).replace('-', '−');
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const LOW = matchMedia('(pointer: coarse)').matches;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* ---------- Zustand ---------- */
// place: 'gnd' Knall über Land (Bild in km), 'near' Druckwelle unter dem Flugzeug, 'area' Querschnittsfläche
const DEF = () => ({
  ac: 'conc', M: 2.0, ft: 52, kind: 'steady', rays: false, cone: true, carpet: true, play: true, t: 0,       // gnd: ft in 1000 ft
  nac: 'conc', d: 0.15, scan: false,                                                                         // near: d = 0 am Flugzeug … 1 am Boden
  mode: 'slice', w: 0, x: 0.5, sweep: false, am: 1.0, tilt: false, hump: true, ideal: false,                               // area: w Taille 0…1, x Schnitt 0…1, am Machzahl
});
const S = Object.assign({ place: 'gnd', view: 'all', labels: true }, DEF());
