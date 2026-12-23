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
// place: 'tun' Prüfflügel im Windkanal, 'sky' ein echtes Flugzeug, 'cmp' acht Flugzeuge nebeneinander
// mode (nur im Flug): was am Flugzeug gezeigt wird
const DEF = () => ({
  shape: 'rect', fix: 'none', al: 6, play: false, smoke: true, wake: true, moment: false,          // Windkanal
  ac: 'a321', mode: 'dim', mach: 0.78, sw: 20, beta: 0, aoa: 4, cg: 0.5, elev: 0, demo: '', yawr: 0,  // Flug: aoa Anstellwinkel, cg 0 vorn … 1 hinten, yawr Bremsklappen der B-2
  scale: 'area', pick: '',                                                                       // Vergleich
});
const S = Object.assign({ place: 'tun', view: 'all', labels: true }, DEF());
