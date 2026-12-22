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
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const LOW = matchMedia('(pointer: coarse)').matches;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* ---------- Zustand ---------- */
// place: 'c172' Cessna 172, 'bench' Windkanal mit Prüfstück, 'jet' Boeing 747-8
const DEF = () => ({
  tint: true, arrows: true,
  cm: 'fly', type: 'diff', ckt: 80, demo: '', a: 0, e: 0, r: 0, trim: 0, co: false,          // cm: 'fly', 'flut' (Querruderflattern), 'div' (Divergenz)
  fkt: 100, bal: 1, play: false, ice: false, dkt: 160,
  kind: 'plain', kt: 100, el: 10, tab: 0, back: 0.14,                                          // Windkanal
  jm: 'roll', jkt: 300, ja: 0, jdemo: true, lock: 'auto', spo: true, inn: true,                // jm: 'roll', 'flut', 'tail'
  wkt: 300, stiff: 0.5, cg: 0, tail: 'stab',
});
const S = Object.assign({ place: 'c172', view: 'all', labels: true }, DEF());
