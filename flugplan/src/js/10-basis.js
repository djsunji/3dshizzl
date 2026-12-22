// Grundlagen: Hilfen, Kartenprojektion und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Karte: Plattkarte um 9° O / 45° N, x nach Osten, z nach Süden, 1 Einheit = 100 km, Höhen stark überhöht (FL 360 = 1,5 Einheiten).
// Vorfeld: Meter, eigener Ort weit weg (VX).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1);
const hhmm = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const mmss = m => { const s = Math.max(0, Math.round(m * 60)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const hmin = m => { const r = Math.round(m); return r >= 60 ? Math.floor(r / 60) + ' h ' + String(r % 60).padStart(2, '0') + ' min' : r + ' min'; };
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Karte ---------- */
const LON0 = 9, LAT0 = 45, KX = Math.cos(47 * DEG) * 1.112, KZ = 1.112;
const MAP = { lon0: -12.5, lon1: 11.0, lat0: 36.9, lat1: 50.0 };           // wie in werkzeug/karte.py
const mx = lon => (lon - LON0) * KX, mz = lat => -(lat - LAT0) * KZ;
const MW = mx(MAP.lon1) - mx(MAP.lon0), MH = mz(MAP.lat0) - mz(MAP.lat1), MCX = (mx(MAP.lon1) + mx(MAP.lon0)) / 2, MCZ = (mz(MAP.lat0) + mz(MAP.lat1)) / 2;
const YFL = fl => fl / 360 * 1.5, YM = m => m / 0.3048 / 36000 * 1.5, NMU = 1.852 / 100;      // Flugfläche, Meter und Seemeilen → Einheiten

/* ---------- Zustand ---------- */
const S = {
  tab: 'lessons', mode: 'form',            // form = Flugplan, notam, slot, day = Flugablauf
  scene: 'map', play: true, t: 595, k: 1, view: 'route', labels: true,
  item: '15', path: 'filed', sel: 'E0555/27', only: false, cap: SECTOR.cap, drop: 0, reg: true, way: 'wait', quiz: -1, quizSel: '',
};
