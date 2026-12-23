// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js (aus winglets/) und 06-bodenflug.js. Masse im Bild in Metern, y nach oben, x zur Nase, z nach rechts.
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
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const LOW = matchMedia('(pointer: coarse)').matches;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* ---------- Zustand ---------- */
// place: 'hov' Flug in fester Höhe, 'land' Landung und 'to' Start nach Skript (mit Zeitleiste), 'fly' von Hand
const DEF = () => ({
  sheet: true, strands: true, flow: false, mirror: false, force: false, tail: false, zone: false, ghost: true,   // was im Bild gezeichnet wird
  ac: 'c172', hw: 3,                                                                                            // hw: Räder über der Piste in m
  dv: 0, push: 0,                                                                                               // Landung: kt über VREF, hinunterdrücken
  how: 'normal', hot: 0, soft: 0,                                                                               // Start
  mode: 'land', fdv: 5,                                                                                         // von Hand: 'land' | 'to'
});
const S = Object.assign({ place: 'hov', view: 'all', labels: true, t: 0, play: true, rate: 1 }, DEF());
const isRun = () => S.place === 'land' || S.place === 'to';
