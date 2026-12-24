// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Masse im Bild in Metern, y nach oben, x zur Nase, z nach rechts.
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
// place: 'tun' Dreiecksflügel im Windkanal, 'sky' Flugzeug am Himmel, 'rwy' Concorde über der Piste
// mode (Himmel): 'plan' Grundriss, 'slow' Langsamflug, 'lex' F/A-18C, 'strake' A321neo, 'cmp' Concorde neben A321neo
const DEF = () => ({
  sw: 65, al: 18, beta: 0, round: false, free: false, play: false,                             // Windkanal
  smoke: true, suc: true, slice: false, cut: 0.6, forces: false, vap: 0,
  ac: 'conc', mode: 'slow', kt: 165, mass: 105, gear: true, aoa: 25, strk: 1,                  // Flug
  h: 40, land: false, chart: '',                                                                         // Piste
});
const S = Object.assign({ place: 'tun', view: 'all', labels: true, task: '', fb: '', fbt: '' }, DEF());
