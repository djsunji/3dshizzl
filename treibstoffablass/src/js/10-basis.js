// Grundlagen: Hilfen, Lageplan und Zustand. Die Rechnungen stehen in 05-rechnen.js (JM).
// Im Bild: 1 Einheit = 1 m. x = Landerichtung (Piste 27, x = 0 an der Schwelle, nach Westen), y = oben, z = Norden.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, FT = 0.3048, KT = 0.514444, NM = 1852;
const { clamp, smooth, lerp } = JM;
const fmt = n => Math.round(n).toLocaleString('en-US'), t1 = v => v.toFixed(1), neg = s => String(s).replace('-', '−');
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const phone = () => matchMedia('(max-width:820px)').matches;

/* ---------- Lageplan (m ab der Schwelle 27) ---------- */
const PLAN = { RWY: { len: JM.RWY.len, w: JM.RWY.w }, TIP: { x: 500, z: -1750 }, LAKE: { x: 250, z: 7400 }, POND: { x: 2130, z: 190 }, ARP: { x: 1400, z: 0 } };
const RW = { L: PLAN.RWY.len, W: PLAN.RWY.w, H: PLAN.RWY.w / 2, thr: 0, stop: PLAN.RWY.len, clear: PLAN.RWY.len, resa: PLAN.RWY.len + 240, clW: 76, twZ: -190 };

/* ---------- Zustand ---------- */
// scene: flight ganzer Flug, sys Ablass-System, fall Verdunsten, sep Staffelung, climb Steiggradient, land Landung mit Übergewicht
const STD = {
  tow: 345, plan: 'jett', at: 'start',                                             // Flug: Startgewicht, Weg zurück, Beginn
  arm: 0, noz: '0', rem: 'mlw', from: 'full',                                      // System: Schalter, Düsen, Fuel to remain, Tankstand am Anfang
  h: 6000, temp: 10, place: 'lake',                                                // Verdunsten: Höhe (ft), Temperatur, Ort
  tr: 'side12',                                                                    // Staffelung: Lage des anderen Flugzeugs
  cfg: 'app', cw: 340, hot: 0,                                                     // Steiggradient
  lw: 340, sink: 180, flap: 25, brk: 'ab', wet: 0, rev: 1, lat: 'start',           // Landung
};
const S = Object.assign({ scene: 'flight', play: true, t: 0, rate: 0, view: 'chase', labels: true }, STD);
const C = { own: '#d6246e', red: '#e0364b', amb: '#e8890c', ok: '#16a34a', blue: '#1d6fe0', navy: '#0b2350', sky: '#38b6ff', fuel: '#f2a413' };
