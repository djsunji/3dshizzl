// Grundlagen: Hilfen und Zustand. Die Rechnung steht in 05-rechnen.js. Masse im Bild in Metern, x zur Nase, y nach oben, z nach rechts; Nullpunkt im Schwerpunkt auf der Propellerachse.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '−'), f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z), LOW = matchMedia('(pointer: coarse)').matches;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// Flügelumriss der Spitfire (Ellipse), wie in fluegelformen/src/js/05-rechnen.js
const PL = { AC: { spit: { w: Array.from({ length: 21 }, (_, i) => { const t = Math.sin(i / 20 * Math.PI / 2) * 0.999, k = Math.sqrt(1 - t * t); return [t * 5.62, 2.67 - 0.91 * k, 2.53 * k, -0.72 + 0.53 * clamp((t * 5.62 - 0.55) / 5.07, 0, 1)]; }) } } };

/* ---------- Zustand ---------- */
// place: 'air' Flug im Gleichgewicht, 'run' Startlauf mit Zeitleiste, 'four' vier Starts nebeneinander, 'fly' von Hand
// show: 'y' Summe, 't' Drehmoment, 's' Propellerstrahl, 'p' ungleiche Blätter, 'g' Kreisel
const DEF = () => ({ ac: 'c172', show: 'y', kt: 74, pw: 100, ped: 0, move: '', hands: true, foot: 'none', only: '', ghost: false, fin: false, auto: null, autoT: 0 });
const S = Object.assign({ place: 'air', view: 'rear', labels: true, t: 0, play: true, rate: 1 }, DEF());
const isRun = () => S.place === 'run' || S.place === 'four';
const FXC = { y: '#d6246e', t: '#7c3aed', s: '#1d6fe0', p: '#e8590c', g: '#16a34a', f: '#7f8ea3', r: '#0e9aa7' };
const FXN = { t: 'Torque', s: 'Slipstream', p: 'P-factor', g: 'Precession', f: 'Fin offset', r: 'Rudder' };
