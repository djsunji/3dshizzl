// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js (WGH). 1 Einheit = 1 m. Nase der Flugzeuge = +x.
// Orte, immer nur einer sichtbar: c172 (Halle, drei Waagen), a321 (Halle, Böcke), fleet (Tafel mit der Flotte), pax, stat, group, bags (Raum am Gate).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const { DEG, clamp, lerp, smooth, f0, f1, f2 } = WGH, TAU = Math.PI * 2;
const V = (x, y, z) => new T.Vector3(x, y, z);
const TOUCH = matchMedia('(pointer: coarse)').matches;
let seed = 4711; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/* ---------- Zustand ---------- */
// st: Zustand der Cessna auf den Waagen; prog: ganzer Ablauf; xray, mods: Umbau; pax4: vier Personen vor der Cessna; jk: Flugzeug auf Böcken; crew: Besatzung
// n: Flugzeuge der Flotte, yrs: Jahre seit der Wägung, sel: gewogene zeigen; seats: Fluggäste je Flug; grp: Gruppe; reg: Strecke der Koffer
const DEFS = () => ({ play: false, t: 0, st: WGH.CLEAN(), prog: 0, xray: 0, mods: [], arms: 0, cg: 1, pax4: 0, jk: 1, crew: 0, n: 12, yrs: 0, sel: 0, seats: 4, grp: 'mix', reg: 'eur', quiz: 0, quizDone: 0 });
const S = Object.assign({ mode: 'c172', view: '', tab: 'lessons', labels: true, night: false }, DEFS());
const C = { red: '#e0364b', green: '#16a34a', amber: '#f2a516', blue: '#1d6fe0', mag: '#d6246e', grey: '#7f8ea3', dark: '#0b2350', pur: '#7c3aed', cyan: '#0891b2' };
const isHall = () => S.mode === 'c172' || S.mode === 'a321', isGate = () => S.mode === 'pax' || S.mode === 'stat' || S.mode === 'group' || S.mode === 'bags';
