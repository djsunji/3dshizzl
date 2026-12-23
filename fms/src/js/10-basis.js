// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Karte: 1 Einheit = 1 km, x nach Osten, z nach Süden, Höhen ×1,8 (Gelände und Strecke gleich). Cockpit: 1 Einheit = 1 m. Erdkugel: 1 Einheit = 100 km.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, RG = 63.71, VX = 1.8, FTKM = 0.0003048;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, w180 = a => ((a + 540) % 360 + 360) % 360 - 180;
const fmt = n => Math.round(n).toLocaleString('en-US');
const COARSE = matchMedia('(pointer: coarse)').matches, phone = () => matchMedia('(max-width:820px)').matches, calm = matchMedia('(prefers-reduced-motion: reduce)');
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const yh = ft => ft * FTKM * VX, W3 = (p, ft) => { const q = map(p); return V(q.x, yh(ft), q.z); };
// Farben der Strecke, überall gleich (Karte, Navigationsbildschirm, MCDU)
const COL = { act: '#2ee66b', tmp: '#ffd21f', ofp: '#ffffff', disc: '#ff4656', cst: '#ff5cf0', past: '#ff9a3d', dup: '#35c8ff' };

/* ---------- Zustand ---------- */
const S = { view: 'map', mode: 'lessons', play: true, rate: 60, labels: true, ins: 'nd', f: newF(), ofp: true, find: null, quiz: null, seq: null, last: '', step: 0 };
let fl = null;   // laufender Flug (50-ablauf.js)
let LES = null;
const CK_V = ['seat', 'mcdu'], inAc = () => CK_V.includes(S.view);
