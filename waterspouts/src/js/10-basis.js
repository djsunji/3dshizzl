// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js (WD). Welt in Metern, y nach oben, +x = Osten, +z = Süden.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const { DEG, clamp, lerp, smooth, FT, KT } = WD, TAU = Math.PI * 2;
const fmt = n => Math.round(n).toLocaleString('en-US'), sgn = (v, d) => (v < 0 ? '−' : '') + Math.abs(v).toFixed(d || 0);
const mmss = s => { s = Math.max(0, Math.floor(s + 1e-6)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const V = (x, y, z) => new T.Vector3(x, y, z);
const TOUCH = matchMedia('(pointer: coarse)').matches;
let seed = 7331; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* ---------- Zustand ---------- */
// mode: 'dd' Staubteufel, 'da' Tagesgang, 'sp' Luftsäule strecken, 'ws' Wasserhose, 'lk' Wetterlage über dem See, 'cm' Vergleich, 'fl' Landung, 'pk' abgestellt
const S = {
  mode: 'dd', play: false, t: 0, view: 'far', tab: 'lessons', labels: true,
  size: 'typ', dust: true, rot: 'ccw',                    // Staubteufel: Grösse, Staub sichtbar, Drehsinn von oben
  h: 13.5, wind: 5, surf: 'sand', cloud: 0,               // Tagesgang: Ortszeit, Wind (kt), Boden, Bewölkung in Achteln
  str: 1,                                                 // Streckung der Luftsäule
  route: false,                                           // Flugwege am Wolkenzug
  tw: 20, ta: 2, w8: 10, conv: true,                      // See: Wasser (°C), 850 hPa (°C), Wind dort (kt), zusammenströmender Wind
  meet: 'flare', fsz: 'typ', dec: 'none',                 // Landung: Ort der Begegnung, Grösse, Entscheid
  tie: false,                                             // abgestellt: angebunden
};
const C = { red: '#e0364b', green: '#16a34a', amber: '#f2a516', blue: '#1d6fe0', mag: '#d6246e', grey: '#7f8ea3', cyan: '#0ea5b7', vio: '#7c5ce0', orange: '#e8590c', sand: '#b97a2c' };
