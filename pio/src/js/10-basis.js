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
// scene: run gerechneter Fall (abspielen), fly selber fliegen. cs Fall aus LW.CASE, o eigene Werte darüber (K, Td, G, R, gust),
// react Reaktion des Piloten ('fight' kämpft weiter, 'free' lässt los, 'soft' kleine Eingaben, 'ga' startet durch)
const STD = { cs: 'tight', react: 'fight', fly: 'pitch', ap: 'ok' };
const S = Object.assign({ scene: 'run', play: true, t: 0, rate: 1, view: 'side', labels: true, o: {}, pr: false }, STD);
const C = { own: '#1d8cff', red: '#e0364b', amb: '#e8890c', ok: '#16a34a', blue: '#1d6fe0', navy: '#0b2350', sky: '#38b6ff', st: '#ff8a00' };
const REACT = { fight: 'Keeps fighting', free: 'Releases the stick', soft: 'Small, slow inputs', ga: 'Goes around' };
// Selber fliegen: Aufgaben und Flugzeuge
const TASK = { pitch: { n: 'Hold the pitch', s: 'The green line moves', T: 40 }, roll: { n: 'Wings level', s: 'Gusts lift a wing', T: 40 }, land: { n: 'Land it', s: 'From 200 ft', T: 60 } };
const PLANE = { ok: { n: 'Good aircraft', s: 'Quick and gentle', c: {} }, delay: { n: 'Slow computer', s: '0.35 s of delay', c: { Td: 0.35 } }, sens: { n: 'Sensitive stick', s: 'Works three times as much', c: { G: 3 } }, rate: { n: 'Weak hydraulics', s: 'Slow control surfaces', c: { R: 0.45 } }, sw: { n: 'Surprise', s: 'Something changes on the way', c: { sw: 1 } } };
