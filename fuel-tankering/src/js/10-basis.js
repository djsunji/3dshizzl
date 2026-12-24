// Grundlagen: Hilfen, Kartenprojektion und Zustand. Die Rechnungen stehen in 05-rechnen.js. Drei Orte, immer nur einer sichtbar:
// Karte (1 Einheit = 100 km, Höhen stark überhöht), Modelltisch bei x = 300 (Grenzen, Waage, Jahr), Vorfeld in Metern um den Ursprung.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => { const r = Math.round(n); return (r < 0 ? '−' : '') + Math.abs(r).toLocaleString('en-US'); };
const kg10 = n => fmt(Math.round(n / 10) * 10);                             // auf 10 kg gerundet, wie im Flugplan
const eur = n => fmt(Math.round(n / 5) * 5) + ' €';
const hmin = m => { const r = Math.round(m); return r >= 60 ? Math.floor(r / 60) + ' h ' + String(r % 60).padStart(2, '0') : r + ' min'; };
const clock = m => { const r = Math.floor(m + 1e-6); return Math.floor(r / 60) + ':' + String(r % 60).padStart(2, '0'); };
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const phone = () => matchMedia('(max-width:820px)').matches;

const LON0 = 9, LAT0 = 45, KX = Math.cos(47 * DEG) * 1.112, KZ = 1.112;
const MAP = { lon0: -12.5, lon1: 11.0, lat0: 36.9, lat1: 50.0 };           // wie in flugplan/werkzeug/karte.py
const mx = lon => (lon - LON0) * KX, mz = lat => -(lat - LAT0) * KZ;
const MW = mx(MAP.lon1) - mx(MAP.lon0), MH = mz(MAP.lat0) - mz(MAP.lat1), MCX = (mx(MAP.lon1) + mx(MAP.lon0)) / 2, MCZ = (mz(MAP.lat0) + mz(MAP.lat1)) / 2;
const YFL = fl => fl / 360 * 1.5, YM = m => m / 0.3048 / 36000 * 1.5;

/* ---------- Zustand ---------- */
// mode: fly (Karte) · turn, frost, co2, day (Vorfeld) · lim, bal, year (Modelltisch)
const PLACE = { fly: 'eu', turn: 'ap', frost: 'ap', co2: 'ap', day: 'ap', lim: 'lab', bal: 'lab', year: 'lab' };
const S = { tab: 'lessons', mode: 'fly', view: 'both', labels: true, play: true, t: 0, k: 1, p: Object.assign({}, R.S0), share: 10, frost: 0, case: -1, pick: -1, task: 0, seed: 1, tp: -1, les: -1 };
let P = R.plan(S.p), F = R.fly(P);
const place = () => PLACE[S.mode], COL = { rsv: '#8794a8', trip: '#2f7de1', back: '#16a34a', burn: '#f97316', buy: '#8b5cf6', co2: '#64748b', save: '#f5b301', ice: '#38bdf8', bad: '#e11d2e' };
