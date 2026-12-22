// Grundlagen: Hilfen, Kartenprojektionen und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Europa: Plattkarte um 9° O / 45° N, x nach Osten, z nach Süden, 1 Einheit = 100 km, Höhen stark überhöht (FL 360 = 1,5 Einheiten).
// Pazifik: eigene Plattkarte bei x = OX, 1 Einheit = 260 km. Der Tank steht jeweils links neben der Karte, wo die Flüge enden.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const kg10 = n => (Math.round(n / 10) * 10).toLocaleString('en-US');       // auf 10 kg gerundet, wie im Flugplan
const hmin = m => { const r = Math.round(m); return r >= 60 ? Math.floor(r / 60) + ' h ' + String(r % 60).padStart(2, '0') : r + ' min'; };
const clock = m => { const r = Math.round(m); return Math.floor(r / 60) + ':' + String(r % 60).padStart(2, '0'); };
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

const LON0 = 9, LAT0 = 45, KX = Math.cos(47 * DEG) * 1.112, KZ = 1.112;
const MAP = { lon0: -12.5, lon1: 11.0, lat0: 36.9, lat1: 50.0 };           // wie in flugplan/werkzeug/karte.py
const mx = lon => (lon - LON0) * KX, mz = lat => -(lat - LAT0) * KZ;
const MW = mx(MAP.lon1) - mx(MAP.lon0), MH = mz(MAP.lat0) - mz(MAP.lat1), MCX = (mx(MAP.lon1) + mx(MAP.lon0)) / 2, MCZ = (mz(MAP.lat0) + mz(MAP.lat1)) / 2;
const YFL = fl => fl / 360 * 1.5, YM = m => m / 0.3048 / 36000 * 1.5;
const OX = 300, IK = 111.2 / 260, IKX = IK * Math.cos(30 * DEG), ILON = -90.5, ILAT = -30;
const ix = lon => OX + (lon - ILON) * IKX + MCX, iz = lat => -(lat - ILAT) * IK + MCZ;

/* ---------- Zustand ---------- */
const S = {
  tab: 'lessons', mode: 'plan', scene: 'eu',                              // plan = Schichten, fly = unterwegs, isl = Insel, quiz = Übung
  play: true, t: 0, k: 1, view: 'both', labels: true, focus: '',
  plan: Object.assign({}, PLAN0), act: Object.assign({}, ACT0), com: false, fog: false, layers: '',
  iw: B787.wind, home: false, xf: 0, case: -1, pick: -1, task: -1, seed: 1, tp: -1,
};
let P = plan(S.plan), F = null, I = null;
