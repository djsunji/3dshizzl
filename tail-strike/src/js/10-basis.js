// Grundlagen: Hilfen, Lageplan und Zustand. Die Rechnungen stehen in 05-rechnen.js (LW).
// Im Bild: 1 Einheit = 1 m. x = Pistenrichtung (Piste 27, x = 0 an der Schwelle), y = oben, z = rechts davon (Norden).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, FT = 0.3048, KT = 0.514444, NM = 1852;
const { clamp, smooth, lerp } = LW;
const fmt = n => Math.round(n).toLocaleString('en-US');
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const phone = () => matchMedia('(max-width:820px)').matches;

/* ---------- Lageplan (m ab der Schwelle 27), wie in seitenwind/ ---------- */
const PLAN = { RWY: { len: LW.RWY.len, w: LW.RWY.w }, TIP: { x: 500, z: -1750 }, LAKE: { x: 250, z: 7400 }, POND: { x: 2130, z: 190 }, ARP: { x: 1400, z: 0 } };
const RW = { L: PLAN.RWY.len, W: PLAN.RWY.w, H: PLAN.RWY.w / 2, thr: 0, stop: PLAN.RWY.len, clear: PLAN.RWY.len, resa: PLAN.RWY.len + 240, clW: 76, twZ: -190 };

/* ---------- Zustand ---------- */
// scene: to gerechneter Start, land gerechnete Landung (beide abspielen), fly selber fliegen, geo Heck und Pitchgrenze
const STD = {
  to: 'ok', ld: 'ok', after: 'hold',          // Fall beim Start und bei der Landung, Reaktion nach dem Hüpfer
  pitch: 6, bank: 0, ext: 0,                   // Heck: Pitch in Grad, Federbein 0 eingefedert, 1 ausgefedert
  mode: 'rot', hop: 'any',                     // selber: rot Rotation, bounce Hüpfer (light, high oder any = zufällig)
};
const S = Object.assign({ scene: 'land', play: true, t: 0, rate: 1, view: 'side', labels: true }, STD);
const C = { own: '#d6246e', red: '#e0364b', amb: '#e8890c', ok: '#16a34a', blue: '#1d6fe0', navy: '#0b2350', sky: '#38b6ff' };
// Fälle beim Start (LW.takeoff) und bei der Landung (LW.land)
const TOC = {
  ok: { n: 'Normal rotation', c: {} }, fast: { n: 'Rotated too fast', c: { rate: 9 } }, slow: { n: 'Rotated too slowly', c: { rate: 1.2 } }, early: { n: 'Rotated too early', c: { dv: -14 } },
  weight: { n: 'Wrong weight entered', c: { calc: 69000, flex: 0.72 } }, trim: { n: 'Trimmed too far nose up', c: { trim: true } }, shear: { n: 'Headwind drops', c: { shear: 18 } },
};
const LDC = {
  ok: { n: 'Normal landing', c: {} }, slow: { n: 'Too slow', c: { dv: -13 } }, held: { n: 'Held off', c: { flare: 'high', hold: 1, after: 'back' } }, back: { n: 'Stick kept back', c: { dv: -4, after: 'back' } },
  light: { n: 'Light bounce', c: { flare: 'firm', idle: 'late' }, a: ['hold', 'ga', 'pull', 'push'] }, high: { n: 'High bounce', c: { flare: 'yank', idle: 'late' }, a: ['ga', 'hold', 'pull', 'push'] },
  roll: { n: 'Go-around from the runway', c: { dv: -10, roll: 1 }, a: ['ga', 'gapull'] },
};
const AFTER = { hold: 'Hold the pitch, land', ga: 'Hold the pitch, go around', pull: 'Pull', push: 'Push', gapull: 'Go around, pull at once' };
const landCfg = () => { const q = LDC[S.ld]; return Object.assign({}, q.c, q.a ? { after: S.after } : {}); };
