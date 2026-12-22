// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Masse im Bild in Metern.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const neg = s => String(s).replace('-', '−');
const fmt = n => neg(Math.round(n).toLocaleString('en-US'));
const f1 = n => neg((Math.round(n * 10) / 10).toFixed(1));
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Zustand ---------- */
// mode: 'fly' (Szenario gerechnet) · 'phase' (ganzer Flug mit Flugphasen) · 'bench' (Prüfstand: Fühler am Flügel, Stick shaker)
const S = { mode: 'fly', scn: 'hyd', opt: {}, view: 'seat', play: true, slow: 1, labels: true, sound: false, t: 0, al: 6, alT: 6, chart: 'cl', inj: null };
let st = null, FW = newFwc();       // Flugzustand und Warnrechner
