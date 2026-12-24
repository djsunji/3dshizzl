// Grundlagen: Hilfen, Lageplan und Zustand. Die Rechnungen stehen in 05-rechnen.js (LW, aus seitenwind/), 06-ag.js (AG) und 07-bein.js (LG).
// Im Bild: 1 Einheit = 1 m. x = Pistenrichtung (Piste 27, x = 0 an der Schwelle, Ende bei 2800), y = oben, z = rechts davon (Norden).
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

/* ---------- Lageplan (m ab der Schwelle 27), wie in seitenwind/ ---------- */
const PLAN = { RWY: { len: LW.RWY.len, w: LW.RWY.w }, TIP: { x: 500, z: -1750 }, LAKE: { x: 250, z: 7400 }, POND: { x: 2130, z: 190 }, ARP: { x: 1400, z: 0 } };
const RW = { L: PLAN.RWY.len, W: PLAN.RWY.w, H: PLAN.RWY.w / 2, thr: 0, stop: PLAN.RWY.len, clear: PLAN.RWY.len, resa: PLAN.RWY.len + 240, clW: 76, twZ: -190 };

/* ---------- Zustand ---------- */
// scene: gear Ausfahren in der Luft, pass tiefer Vorbeiflug am Turm, land Landung, rest Stillstand mit Notrutschen, live Übung
const STD = { fault: 'none', mode: 'lever', lock: 0, gear: 'left', spo: 0, rev: 0, off: 'ok', hold: 'ok', wind: 0, fuel: 3, aft: 0, brk: 'ok', evac: 'ok', smoke: 0 };
const S = Object.assign({ scene: 'land', play: true, t: 0, rate: 1, view: 'front', labels: true }, STD);
const C = { own: '#d6246e', red: '#e0364b', amb: '#e8890c', ok: '#16a34a', blue: '#1d6fe0', navy: '#0b2350', sky: '#38b6ff' };
const cfg = () => ({ gear: S.gear, spo: S.spo, rev: S.rev, off: S.off, hold: S.hold, wind: S.wind, fuel: S.fuel, aft: S.aft, brk: S.brk });
// Türen: Station hinter dem Bug (m) und Schwelle über dem Nullpunkt, aus a321neo/src/js/02-fuselage.js
const DOOR = [{ n: 1, s: 5.33 }, { n: 2, s: 14.11 }, { n: 3, s: 24.5 }, { n: 4, s: 36.13 }].map(d => Object.assign(d, { x: 21.97 - d.s, y: SILL + (d.n === 2 || d.n === 3 ? 0.11 : 0) }));
/* Fahren die Beine noch? Danach zeigt die Anzeige das Ergebnis. */
const moving = () => S.t < (S.mode === 'lever' ? 10.6 : S.fault === 'left' || S.fault === 'nose' ? 13 : 16.2);
