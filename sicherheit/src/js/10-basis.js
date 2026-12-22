// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js (SEC). Masse im Bild in Metern, y nach oben.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const { DEG, clamp, lerp, smooth, norm, diff } = SEC, TAU = Math.PI * 2;
const fmt = n => Math.round(n).toLocaleString('en-US');
const hdg3 = a => String(Math.round(norm(a)) || 360).padStart(3, '0') + '°';
const mmss = s => { s = Math.max(0, Math.floor(s + 1e-6)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const V = (x, y, z) => new T.Vector3(x, y, z);
const TOUCH = matchMedia('(pointer: coarse)').matches;
let seed = 7331; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* ---------- Zustand ---------- */
// mode: 'cabin' Kabine im Schnitt, 'flight' Luftraum, 'ground' Flugplatz
const S = {
  mode: 'cabin', play: false, t: 0, view: 'all', tab: 'lessons', labels: true, night: false,
  // Kabine. sc: calm | door | search | special | unruly | article | press
  sc: 'calm', dcase: 'ok', srch: 'check', lvl: 1, mv: 'lrbl', alt: 35000, cab: 7000,
  // Flug. fsc: sq (mit Verbindung) | lost (ohne); vsm: Staffelung in Fuss; off: Versatz geflogen
  fsc: 'sq', vsm: 1000, off: true,
  // Flugplatz. gsc: iso | zones; gcase: bomb | hijack; wf: Wind aus West oder Ost
  gsc: 'iso', pad: 'd', gcase: 'bomb', wf: 'w',
};
const C = { red: '#e0364b', green: '#16a34a', amber: '#f2a516', blue: '#1d6fe0', mag: '#d6246e', grey: '#7f8ea3', land: '#e08a00', air: '#1d6fe0', sra: '#d6246e' };
