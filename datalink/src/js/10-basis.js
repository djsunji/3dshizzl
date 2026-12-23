// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Erde: 1 Einheit = 100 km, Kugel mit Radius RG. Flugzeug (eigene Szene): 1 Einheit = 1 m, Nase in +x.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, RG = 63.71;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const COARSE = matchMedia('(pointer: coarse)').matches, phone = () => matchMedia('(max-width:820px)').matches;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
// Farben, überall gleich: vom Lotsen (up), vom Cockpit (dn), Verwaltung der Verbindung (svc)
const COL = { up: '#ffab2e', dn: '#35c8ff', svc: '#d5deea', aoc: '#7be08a', bad: '#ff4656', ok: '#3ddc7f' };
const colOf = m => m.net === 'AOC' ? COL.aoc : m.svc ? COL.svc : COL[m.dir];

/* ---------- Zustand ---------- */
const S = { view: 'route', play: true, rate: 4, labels: true, quiz: null, scn: 'climb', cov: '', mp: 'conn', end: 0, xr: '' };
let se = null;            // laufender Dialog (newSes aus 05-rechnen.js)
const CK_V = ['board', 'seat', 'dcdu', 'mcdu'], inAc = () => CK_V.includes(S.view);
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
