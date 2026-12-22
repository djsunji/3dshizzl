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
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const LOW = matchMedia('(pointer: coarse)').matches;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* ---------- Zustand ---------- */
// place: 'tun' Prüfflügel im Windkanal, 'sky' ein echtes Flugzeug mit Wirbelschicht, 'cmp' vier Flugzeuge mit gleicher Flügelfläche, 'gnd' über der Piste
const DEF = () => ({
  sheet: true, strands: true, lift: false, down: false, force: false,                          // was im Bild gezeichnet wird
  shape: 'tap', ar: 9, tw: 0, flap: false, dev: 'none', dh: 0.14, cl: 0.8,                      // Windkanal
  ac: 'a321', kt: 220, mk: 1, bank: 0,                                                         // Flug: mk Masse als Vielfaches der Normalmasse
  gac: 'a321', hw: 4, gdemo: '',                                                               // Boden: hw Räder über der Piste in m
});
const S = Object.assign({ place: 'tun', view: 'all', labels: true }, DEF());
