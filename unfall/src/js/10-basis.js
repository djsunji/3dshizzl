// Grundlagen: Hilfen, Kartenprojektion und Zustand. Die Rechnungen stehen in 05-rechnen.js (UN).
// Orte, immer nur einer sichtbar: ac (A321neo am Boden, 1 Einheit = 1 m), rec (Recorder auf dem Tisch, 1 Einheit = 10 cm),
// sea (Meeresblock, 1 Einheit = 100 m), run (Landung und Unfallort, 1 m), map (Karte, 1 Einheit = 100 km).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const { DEG, clamp, lerp, smooth } = UN, TAU = Math.PI * 2;
const fmt = n => Math.round(n).toLocaleString('en-US');
const mmss = s => { s = Math.max(0, Math.floor(s + 1e-6)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const V = (x, y, z) => new T.Vector3(x, y, z);
const TOUCH = matchMedia('(pointer: coarse)').matches;
let seed = 7331; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* ---------- Karte (Relief und Höhen aus flugplan/, dort werkzeug/karte.py) ---------- */
const LON0 = 9, LAT0 = 45, KX = Math.cos(47 * DEG) * 1.112, KZ = 1.112, MAP = { lon0: -12.5, lon1: 11.0, lat0: 36.9, lat1: 50.0 };
const mx = lon => (lon - LON0) * KX, mz = lat => -(lat - LAT0) * KZ;
const MW = mx(MAP.lon1) - mx(MAP.lon0), MH = mz(MAP.lat0) - mz(MAP.lat1), MCX = (mx(MAP.lon1) + mx(MAP.lon0)) / 2, MCZ = (mz(MAP.lat0) + mz(MAP.lat1)) / 2;
const YM = m => m / 0.3048 / 36000 * 1.5;

/* ---------- Zustand ---------- */
const DEF = () => ({
  play: true, t: 0,
  show: 'both', phase: 'flight',            // ac: 'both', 'fdr', 'cvr'; phase: 'power', 'start', 'flight', 'down', 'off'
  rec: 'box', ex: 0, test: 'shock', cap: 25, after: 4,   // rec: 'box' aufklappen, 'test' Crashtest, 'loop' Endlosspeicher
  f: 37.5, dep: 3000, day: 5, bat: 90,      // Suche: Frequenz (kHz), Tiefe des Horchgeräts (m), Tag des Beginns, Batterie (Tage)
  fac: { ...UN.ACC }, off: UN.SHIFT, site: false,        // Unfallflug: Faktoren, Uhrabweichung des CVR (s), Unfallort nach dem Stillstand
  cas: 'abroad', role: '', rep: false,      // Karte: Fall, hervorgehobene Rolle, Ablauf des Berichts
});
const S = Object.assign({ mode: 'ac', view: '', tab: 'lessons', labels: true, night: false }, DEF());
const C = { fdr: '#1d6fe0', cvr: '#d6246e', red: '#e0364b', green: '#16a34a', amber: '#f2a516', blue: '#1d6fe0', mag: '#d6246e', grey: '#7f8ea3', orange: '#ff6a00' };
