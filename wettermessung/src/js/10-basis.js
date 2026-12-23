// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js (WM). Welt in Metern, y nach oben, +x = Pistenrichtung 050°.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const { DEG, clamp, lerp, smooth, FT, KT, SITES, GARD, HALF, ELEV } = WM, TAU = Math.PI * 2;
const fmt = n => Math.round(n).toLocaleString('en-US'), sgn = (v, d) => (v < 0 ? '−' : '') + Math.abs(v).toFixed(d || 0);
const mmss = s => { s = Math.max(0, Math.floor(s + 1e-6)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const V = (x, y, z) => new T.Vector3(x, y, z);
const TOUCH = matchMedia('(pointer: coarse)').matches;
let seed = 7331; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* ---------- Zustand ---------- */
// mode: 'st' Messgarten, 'cl' Wolkenhöhenmesser, 'vs' Sicht und RVR, 'up' Wetterballon, 'ac' Flugzeug als Messstation
const S = {
  mode: 'st', play: false, t: 0, view: 'all', tab: 'lessons', labels: true,
  wx: 'fair', temp: 18, rh: 55, qfe: 960,                         // Messgarten
  base: 2500, ok: 5, two: false, ob: 'none',                       // Wolken: Untergrenze in ft, Achtel, zweite Schicht, 'none' | 'rain' | 'fog'
  mor: 300, pat: 'even', lum: 'day', li: 100, pos: -1050,          // Sicht
  sea: 'sum', jet: 'jet', gas: 'norm',                             // Aufstieg
};
const C = { red: '#e0364b', green: '#16a34a', amber: '#f2a516', blue: '#1d6fe0', mag: '#d6246e', grey: '#7f8ea3', cyan: '#0ea5b7', vio: '#7c5ce0', orange: '#e8590c' };
