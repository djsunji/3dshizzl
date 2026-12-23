// Grundlagen: Hilfen, Lageplan und Zustand. Die Rechnungen stehen in 05-rechnen.js (LW, aus seitenwind/) und 06-rx.js (RX).
// Im Bild: 1 Einheit = 1 m. x = Pistenrichtung (Piste 27, x = 0 an der Schwelle, Ende bei 2100), y = oben, z = rechts davon (Norden).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, FT = 0.3048, KT = 0.514444, NM = 1852;
const { clamp, smooth, lerp } = LW;
const fmt = n => Math.round(n).toLocaleString('en-US'), r10 = n => fmt(Math.round(n / 10) * 10);
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const phone = () => matchMedia('(max-width:820px)').matches;

/* ---------- Lageplan (m ab der Schwelle 27), wie in seitenwind/, aber mit kürzerer Piste ---------- */
const PLAN = { RWY: { len: RX.L, w: LW.RWY.w }, TIP: { x: 500, z: -1750 }, LAKE: { x: 250, z: 7400 }, POND: { x: 2130, z: 190 }, ARP: { x: 1050, z: 0 } };
const RW = { L: PLAN.RWY.len, W: PLAN.RWY.w, H: PLAN.RWY.w / 2, thr: 0, stop: PLAN.RWY.len, clear: PLAN.RWY.len, resa: PLAN.RWY.len + 300, clW: 76, twZ: -190 };

/* ---------- Zustand ---------- */
// scene: over Landung mit Fehlerkette, veer seitlich hinaus, end hinter der Piste, cases echte Unfälle, dec Übung
const STD = { tail: 0, spd: 0, high: 0, flt: 0, wat: 0, rev: 0, brk: 0, end: 'r240', ga: '', rops: 0, vwind: 0, vslip: 0, vside: 0, vrev: 0, vlate: 0, fix: 0, ekt: 60, cs: 'mdw', hint: 0 };
const S = Object.assign({ scene: 'over', play: true, t: 0, rate: 1, view: 'side', labels: true }, STD);
const C = { own: '#d6246e', red: '#e0364b', amb: '#e8890c', ok: '#16a34a', blue: '#1d6fe0', navy: '#0b2350', sky: '#38b6ff', base: '#4d7ea8' };
const chainCfg = () => { const c = { end: S.end }; for (const k of RX.FK) if (S[k]) c[k] = 1; return c; };
const veerCfg = () => { const c = { fix: S.fix }; for (const k of RX.VK) if (S['v' + k]) c[k] = 1; return c; };
// Drei Unfälle nach den Berichten. Längen in Fuss: Piste ab der Schwelle, Aufsetzpunkt; v0 und v1: Fahrt über Grund beim Aufsetzen und am Pistenende; past: Halt hinter dem Ende
const CASES = {
  mdw: { n: 'Chicago Midway 2005', ac: 'Boeing 737-700', len: 5826, td: 1250, v0: 131, v1: 53, past: 500 },
  kin: { n: 'Kingston 2009', ac: 'Boeing 737-800', len: 8911, td: 4100, v0: 162, v1: 62, past: 175 },
  yyz: { n: 'Toronto 2005', ac: 'Airbus A340-300', len: 9000, td: 3800, v0: 150, v1: 80, past: 1000 },
};
for (const k in CASES) { const q = CASES[k]; for (const n of ['len', 'td', 'past']) q[n] *= FT; }
