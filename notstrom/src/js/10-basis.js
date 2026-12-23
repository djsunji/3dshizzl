// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '−');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const V = (x, y, z) => new T.Vector3(x, y, z);
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
let dirty = true;

/* ---------- Zustand ---------- */
const S = {
  mode: 'net', view: 'board', labels: true, play: false, k: 1, t: 0,           // net: Netz und Ausfälle, rat: Stauturbine, bat: Batterien, c172: Kleinflugzeug
  sc: 'norm', ev: [],                                                         // Ablauf und eigene Eingriffe
  kt: 220, rt: 'new', gear: false,                                            // Stauturbine: Fahrt, Bauart, Fahrwerk
  cap: 1, chg: 1, st: 0, inv: true, m: 0,                                     // Batterien: Zustand, Ladung, Startversuche der APU, Umformer, Minute
  alt: true, cm: 0, on: Object.fromEntries(R.CL.map(l => [l[0], true])),      // Cessna: Generator, Minute seit dem Ausfall, Verbraucher
};
// Jede Quelle hat ihre Farbe; Kabel, Schienen und Lampen nehmen die Farbe der Quelle an, die sie gerade speist
const SRC = { g1: ['#38a8ff', 'GEN 1'], g2: ['#ffb020', 'GEN 2'], ga: ['#b98bff', 'APU GEN'], ext: ['#7fd6c8', 'EXT PWR'], eg: ['#ff5a7a', 'EMER GEN'], b1: ['#3ddc84', 'BAT 1'], b2: ['#3ddc84', 'BAT 2'] }, DEAD = '#5b6675';
const srcCol = k => k ? SRC[k][0] : DEAD;
