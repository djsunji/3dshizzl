// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js (HM). Welt in Metern, y nach oben, +x = Pistenrichtung 050°.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const { DEG, clamp, lerp, smooth, FT, HALF, ELEV } = HM, TAU = Math.PI * 2;
const fmt = n => Math.round(n).toLocaleString('en-US'), sgn = (v, d) => { const s = Math.abs(v).toFixed(d || 0); return (v < 0 && +s !== 0 ? '−' : '') + s; }, degT = (v, d) => sgn(v, d === undefined ? 0 : d) + ' °C', gkg = v => v.toFixed(v < 1 ? 2 : 1) + ' g/kg';
const hhmm = h => { const m = Math.round(((h % 24) + 24) % 24 * 60) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const V = (x, y, z) => new T.Vector3(x, y, z);
const TOUCH = matchMedia('(pointer: coarse)').matches;
let seed = 7331; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* ---------- Zustand ---------- */
// mode: 'box' 1 kg Luft, 'ice' Zustandsänderungen, 'meas' Messgeräte, 'day' ein Tag am Flugplatz, 'up' aufsteigende Luft
const S = {
  mode: 'box', play: false, t: 0, view: 'all', tab: 'lessons', labels: true,
  T: 20, w: 7.5, p: 1013, pan: false, can: false,                 // Kasten: Temperatur, Wasser in g/kg, Druck, Wasserschale, kalte Flasche
  proc: 'evap',                                                    // Zustandsänderung
  mT: 25, mrh: 40,                                                 // Messgeräte: Luft
  day: 'fair',                                                     // Tag
  uT: 22, uTd: 12,                                                 // aufsteigende Luft
};
const C = { red: '#e0364b', green: '#16a34a', amber: '#f2a516', blue: '#1d6fe0', mag: '#d6246e', grey: '#7f8ea3', cyan: '#0ea5b7', vio: '#7c5ce0', orange: '#e8590c', navy: '#0b2350' };
const CANT = 5;                                                    // Temperatur der kalten Flasche
