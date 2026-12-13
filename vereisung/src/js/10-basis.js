// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Masse im Bild in Metern, y nach oben.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const sgn = n => (n < -0.05 ? '−' : n > 0.05 ? '+' : '') + Math.abs(Math.round(n));
const degC = n => (Math.round(n) < 0 ? '−' : Math.round(n) > 0 ? '+' : '') + Math.abs(Math.round(n)) + ' °C';
const dg = n => (n < -0.05 ? '−' : '') + Math.abs(n).toFixed(1) + '°';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
// Pseudozufall mit Startwert (gleiches Eis bei jedem Öffnen)
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
// glattes Rauschen in einer Richtung (für unregelmässiges Eis entlang der Spannweite)
function noise1(seed) { const r = rng(seed), k = []; for (let i = 0; i < 64; i++) k.push(r() * 2 - 1); return x => { const i = Math.floor(x), u = x - i, a = k[((i % 64) + 64) % 64], b = k[(((i + 1) % 64) + 64) % 64]; return a + (b - a) * u * u * (3 - 2 * u); }; }

/* ---------- Zustand ---------- */
const S = {
  mode: 'ice', play: true, t: 0,
  cloud: 'st', oat: -14, kt: 180, heat: false,          // Ice
  fx: 'stall', ice: 2,                                   // Effects
  prot: 'wing', on: true,                                // Protection
  wx: 'msn', band: 'a', proc: 'two', toMin: 30,          // Ground
  labels: true, flow: true, view: 'all',
};
