// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js (GYR). Achsen: x = Ost, y = oben, z = Süd.
// Orte, immer nur einer sichtbar: bench (Kreisel auf dem Ständer), earth (Erdkugel mit Kreiseln), inst (offenes Instrument), fly (Cessna 172 oder Spitfire im Flug).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const { DEG, clamp, lerp, smooth, n360, n180 } = GYR, TAU = Math.PI * 2;
const V = (x, y, z) => new T.Vector3(x, y, z), VA = a => new T.Vector3(a[0], a[1], a[2]);
const TOUCH = matchMedia('(pointer: coarse)').matches;
let seed = 4711; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const mmss = s => { s = Math.max(0, Math.floor(s + 1e-6)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }, p3 = v => String(Math.round(n360(v)) % 360).padStart(3, '0');
/* ---------- Zustand ---------- */
// bench: rpm 0…1, push '' | end | twist | real, base '' | turn | lock
// earth: kind dg (Kurskreisel, waagrecht geführt) | vg (freier, senkrecht) | hg (freier, waagrecht nach ax), many: Kreisel auf vielen Breiten, er: Erddrehung an,
//        lat, gs, trk, nut (Breite oder null), real, T Stunden; inst: dev di | air | elec, tilt '' | pitch | roll; fly: prog
const DEFS = () => ({ play: true, t: 0, rpm: 1, push: '', base: '', kind: 'dg', many: 0, er: 1, lat: 47, gs: 0, trk: 90, nut: null, real: 0, T: 6, ax: 0, crumbs: 0, dev: 'di', tilt: '', prog: 'loop', quiz: 0 });
const S = Object.assign({ mode: 'bench', view: '', tab: 'lessons', labels: true, night: false }, DEFS());
const C = { red: '#e0364b', green: '#16a34a', amber: '#f2a516', blue: '#1d6fe0', mag: '#d6246e', grey: '#7f8ea3', dark: '#0b2350', pur: '#7c3aed' };
