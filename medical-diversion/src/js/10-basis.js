// Grundlagen: Hilfen, Kartenprojektion und Zustand. Die Rechnungen stehen in 05-rechnen.js (MD). Kabine, Cockpit und Patient in Metern,
// Karte: Plattkarte um 9° O / 45° N, x nach Osten, z nach Süden, 1 Einheit = 100 km (wie in alternates/).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const { clamp, lerp, smooth } = MD, DEG = Math.PI / 180, TAU = Math.PI * 2;
const fmt = n => Math.round(n).toLocaleString('en-US');
const mmss = s => { s = Math.max(0, Math.floor(s + 1e-6)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const hmm = m => Math.floor(m / 60) + ' h ' + String(Math.floor(m % 60)).padStart(2, '0');
const V = (x, y, z) => new T.Vector3(x, y, z);
const TOUCH = matchMedia('(pointer: coarse)').matches;
const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const LON0 = 9, LAT0 = 45, KX = Math.cos(47 * DEG) * 1.112, KZ = 1.112;
const MAP = { lon0: -12.5, lon1: 11.0, lat0: 36.9, lat1: 50.0 };           // wie in flugplan/werkzeug/karte.py
const mx = lon => (lon - LON0) * KX, mz = lat => -(lat - LAT0) * KZ;
const MW = mx(MAP.lon1) - mx(MAP.lon0), MH = mz(MAP.lat0) - mz(MAP.lat1), MCX = (mx(MAP.lon1) + mx(MAP.lon0)) / 2, MCZ = (mz(MAP.lat0) + mz(MAP.lat1)) / 2;
const YFL = fl => fl / 360 * 1.7, YM = m => m / 0.3048 / 36000 * 1.1;

/* ---------- Zustand ---------- */
// mode: 'pat' Patient, 'cab' Kabine, 'deck' Cockpit, 'map' Karte
// pat: cs, fix (Behandlung an); cab: cs, auto, skip, late, st; map: m (Minute des Notfalls), day, sel (gewählter Platz), cs auch 'dead'
const DEF = { mode: 'pat', cs: 'faint', fix: false, auto: true, skip: '', late: 0, rate: 1, m: 60, day: 'clear', sel: '', bars: true };
const S = Object.assign({ view: 'body', play: true, t: 0, labels: true, night: false, quiz: null, st: {} }, DEF);
const C = { red: '#e0364b', green: '#16a34a', amber: '#f2a516', blue: '#1d6fe0', mag: '#d6246e', grey: '#7f8ea3', orange: '#e8590c', cyan: '#0e8fa8' };
