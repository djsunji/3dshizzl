// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Masse im Bild in Metern, y nach oben, x zur Nase.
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
const k100 = n => fmt(Math.round(n / 100) * 100);
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const LOW = matchMedia('(pointer: coarse)').matches;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* ---------- Zustand ---------- */
// place: 'ac' ganzes Flugzeug, 'bench' Prüfstäbe, 'box' Flügelkasten, 'fus' Rumpftonne, 'con' drei Auslegungen, 'mat' Werkstoffe
const DEF = () => ({
  heat: true, arrows: true, play: true,
  air: 'fly', n: 1, zfm: 75.6, fuel: 21.4,                          // air: 'fly', 'gust', 'ground'; Massen in t
  bench: 'all', eps: 0.3, mat: 'al', sn: 250, u: 0,                  // bench: 'all', 'pull' (Zugversuch), 'fat' (Wechsellast); u 0..1 Fortschritt
  box: 'bend', load: 60, stri: true, cover: true,                    // Belastung in % der sicheren Last, Stringer, Aussenhaut oben
  fus: 'press', dp: 8.1, win: 'oval', strap: true, corr: false, t: 0, N: 0, insp: 'visual',   // fus: 'press', 'flight', 'crack', 'msd', 'win'
  cN: 0, con: 'all',
});
const S = Object.assign({ place: 'ac', view: 'all', labels: true }, DEF());
