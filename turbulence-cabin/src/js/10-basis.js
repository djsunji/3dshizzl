// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js (TC). Masse im Bild in Metern, y nach oben.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const { clamp, lerp, smooth } = TC, DEG = Math.PI / 180, TAU = Math.PI * 2;
const fmt = n => Math.round(n).toLocaleString('en-US');
const mmss = s => { s = Math.max(0, Math.floor(s + 1e-6)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const V = (x, y, z) => new T.Vector3(x, y, z);
const TOUCH = matchMedia('(pointer: coarse)').matches;
const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const rnd = rng(7331);

/* ---------- Zustand ---------- */
// mode: 'ride' Böe in der hinteren Kabine, 'crew' Vorbereitung durch die Besatzung, 'num' Zahlen am Flugzeug
// prof: Böe (TC.PROF oder 'custom' mit lo und hold); share: Anteil der Fluggäste mit Gurt; sit: Besatzung angeschnallt; belts: Gurte der drei am Gang (tight, loose, open)
// frame: 'air' Bild steht zur Luft statt zum Flugzeug; warn, list, wait: Ablauf der Besatzung
const DEF = { mode: 'ride', prof: 'severe', lo: -0.7, hold: 0.6, share: 60, sit: false, belts: ['open', 'loose', 'tight'], frame: 'cabin', sign: true, kid: '', warn: 'lit', list: [], wait: false, auto: false, slow: true, rate: 1 };
const S = Object.assign({ view: 'rear', play: true, t: 0, labels: true, night: false, quiz: null }, DEF, { belts: DEF.belts.slice() });
const C = { red: '#e0364b', green: '#16a34a', amber: '#f2a516', blue: '#1d6fe0', mag: '#d6246e', grey: '#7f8ea3', cyan: '#0e8fa8' };
