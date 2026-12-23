// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 km, x nach Osten, z nach Süden. Höhen: von aussen zweifach (EX = 2), aus der Nähe und im Cockpit echt (EX = 1).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, COARSE = matchMedia('(pointer: coarse)').matches;
const clamp = _cl, lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US'), sgn = (v, n) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(n === undefined ? (v % 1 ? (v * 2 % 1 ? 2 : 1) : 0) : n);
const FLT = ft => 'FL' + String(Math.max(0, Math.round(ft / 1000) * 10)).padStart(3, '0');
let dirty = true, EX = 2;
const V = (x, y, z) => new T.Vector3(x, y, z);
const COWN = '#d6246e', CBEAM = '#2aa8ff', CSH = '#8b5cf6', COK = '#16a34a', CBAD = '#e0263c', CMID = '#f2a516';
const RCOL = ['#000000', '#1fd04a', '#ffe128', '#ff2a2a', '#ff3df0', '#ff3df0', '#17a53f', '#f0a01e'], RNAME = ['nothing', 'green', 'yellow', 'red', 'magenta'];

/* ---------- Zustand ---------- */
// scn Wetterlage, rt Flugweg (n = geradeaus, x0 Versatz in km), s geflogener Weg (km), fl Flugfläche in 100 ft, tilt, auto, gain, rng (NM), mode wx|wxt|map,
// bank/stab: Kurve und Lageausgleich der Antenne, xray: Wolken durchsichtig mit Radarkernen, fan: Strahl, shad: Schatten, frz: Nullgradgrenze, ring: 20 NM, lit: Bodenechos am Boden
const DEF = { scn: 'one', rt: 'n', x0: 0, s: 0, fl: 350, tilt: 0, auto: false, gain: 0, rng: 80, mode: 'wx', bank: 0, stab: true, xray: false, fan: true, shad: false, frz: false, ring: false, lit: false, path: false, play: false, rate: 10, gnd: false, foc: null, ph: null, wide: false };
const S = Object.assign({ view: 'over', labels: true, night: false, quiz: null, mode2: 'show', ac: null, hideWx: false }, DEF);
const AV = { cells: null, a: null, tgt: 0, done: false, min: 1e9, anv: false };
let RT = ROUTES.n(0), RTK = '';
function route() { const k = S.rt + (S.rt === 'n' ? S.x0 : ''); if (k !== RTK) { RTK = k; RT = S.rt === 'n' ? ROUTES.n(S.x0) : ROUTES[S.rt](); } return RT; }
let CELLS = SCN.one.cells;                                             // Zellen der aktuellen Lage (Übung: eigenes Feld)
const cells = () => (S.mode2 === 'avoid' && AV.cells ? AV.cells : SCN[S.scn].cells);
const focCell = () => { const L = cells(), id = S.foc || (S.mode2 === 'show' ? SCN[S.scn].foc : null); return L.find(c => c.id === id) || L[0] || null; };
function acUpdate() {
  CELLS = cells();
  if (S.mode2 === 'avoid') { const a = AV.a; S.ac = { x: a.x, z: a.z, ft: S.fl * 100, hdg: a.hdg, bank: a.bank, pitch: 2 }; return; }
  route(); S.s = clamp(S.s, 0, RT.L); const p = RT.at(S.s), ft = p.ft === null ? S.fl * 100 : p.ft, q = RT.at(Math.min(RT.L, S.s + 0.6)), p0 = RT.at(Math.max(0, S.s - 0.2)), gam = p.ft === null ? 0 : Math.atan((q.ft - p0.ft) * FTK / 0.8) / DEG;
  S.ac = { x: p.x, z: p.z, ft, hdg: p.hdg, bank: S.bank || p.bank, pitch: S.gnd ? 0 : gam + (S.rt === 'app' ? 5 : S.rt === 'to' && ft < THRFT + 5 ? 0 : 2.5) };
  if (S.gnd) { S.ac.x = RWY.x + RDIR.x * 1.5 - RDIR.z * 0.62; S.ac.z = RWY.z + RDIR.z * 1.5 + RDIR.x * 0.62; }   // auf dem Vorfeld
}
// Stellung des Radars für den Rechenkern
const radar = () => ({ x: S.ac.x, z: S.ac.z, ft: S.ac.ft + (S.ac.ft < THRFT + 60 ? 12 : 0), hdg: S.ac.hdg, bank: S.ac.bank, tilt: S.tilt, auto: S.auto, gain: S.gain, rng: S.rng, mode: S.mode, stab: S.stab, cells: CELLS });
const nmTo = c => Math.hypot(c.x - S.ac.x, c.z - S.ac.z) / NMK;
const hAt = (x, z) => hK(x, z);
