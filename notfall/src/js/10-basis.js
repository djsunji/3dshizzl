// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js (NF). Masse im Bild in Metern, y nach oben.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const { DEG, clamp, lerp, smooth, norm, diff } = NF, TAU = Math.PI * 2;
const fmt = n => Math.round(n).toLocaleString('en-US');
const hdg3 = a => String(Math.round(norm(a)) || 360).padStart(3, '0') + '°';
const mmss = s => { s = Math.max(0, Math.floor(s + 1e-6)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const V = (x, y, z) => new T.Vector3(x, y, z);
const TOUCH = matchMedia('(pointer: coarse)').matches;
let seed = 7331; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* ---------- Zustand ---------- */
// mode: 'smoke' Kabine im Reiseflug, 'evac' Räumung auf der Piste, 'ditch' Notwasserung
const S = {
  mode: 'smoke', play: false, t: 0, view: 'all', tab: 'lessons', labels: true, night: false,
  // Kabine
  src: 'lav', act: 'fast', recirc: true, div: 15, show: '', floor: false,
  // Räumung
  fire: 'engL', from: 90, kt: 12, gear: 'ok', open: null,
  // Notwasserung
  swFrom: 300, swH: 2.5, windFrom: 350, wind: 15, sec: false, hdg: 30,
};
const C = { red: '#e0364b', green: '#16a34a', amber: '#f2a516', blue: '#1d6fe0', mag: '#d6246e', grey: '#7f8ea3', smoke: '#4b4f56', swell: '#0e8fa8', wind: '#1d6fe0', fire: '#e8590c' };
