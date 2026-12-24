// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Karte: Plattkarte wie in flugplan/, x nach Osten, z nach Süden, 1 Einheit = 100 km. Höhen stark überhöht: FL 360 = 1,5 Einheiten,
// Gelände und Flugflächen im selben Massstab, damit Sicherheitshöhe und Berge zusammenpassen.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, sstep = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const fmt = n => Math.round(n).toLocaleString('en-US'), p3 = v => String(Math.round(v)).padStart(3, '0'), sgn = v => (v < 0 ? '−' : '+') + fmt(Math.abs(v));
const COARSE = matchMedia('(pointer: coarse)').matches;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const LON0 = 9, LAT0 = 45, KX = Math.cos(47 * DEG) * 1.112, KZ = 1.112, NMU = 0.01852;           // NMU: 1 NM in Einheiten
const MAP = { lon0: -12.5, lon1: 11.0, lat0: 36.9, lat1: 50.0 };                                   // wie in flugplan/werkzeug/karte.py
const mx = lon => (lon - LON0) * KX, mz = lat => -(lat - LAT0) * KZ, YFL = fl => fl / 360 * 1.5, YM = m => m / 0.3048 / 36000 * 1.5;
const P3 = (lat, lon, fl) => V(mx(lon), YFL(fl), mz(lat));
const MAG = '#e0257a', BLU = '#2f7de1', RED = '#e0364b', GRN = '#16a34a', AMB = '#f2a516', VIO = '#8b5cf6', ORA = '#f97316', TEA = '#0d9488', WHT = '#ffffff';
// Farben der Treibstoffmengen (wie in treibstoffplanung/)
const LAY = { frf: ['Final reserve', '#e0364b'], alt: ['Alternate', '#f97316'], cont: ['Contingency', '#f2c316'], extra: ['Extra', '#22a55a'], trip: ['Trip', '#2f7de1'], taxi: ['Taxi', '#8796ab'] };

/* ---------- Zustand ---------- */
const S = { view: 'over', foc: '', item: '', row: -1, show: [], play: true, rate: 1, labels: true, t: 0, day: 'plan', quiz: null, chart: 'card', capOn: false, night: false, foe: null };
const rowI = n => P0.rows.findIndex(r => r.n === n);
const RUN = () => dayRun(S.day), tEnd = () => RUN().end;
const nowRow = () => { const x = RUN().x; let i = 0; while (i < x.length - 1 && S.t >= x[i + 1].t - 1e-6) i++; return i; };   // letzter überflogener Punkt
