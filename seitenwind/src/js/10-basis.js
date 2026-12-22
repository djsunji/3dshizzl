// Grundlagen: Hilfen, Lageplan und Zustand. Die Rechnungen stehen in 05-rechnen.js (LW).
// Im Bild: 1 Einheit = 1 m. x = Landerichtung (Piste 27, x = 0 an der Schwelle), y = oben, z = rechts davon (Norden).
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

/* ---------- Lageplan (m ab der Schwelle 27) ---------- */
const PLAN = { RWY: { len: LW.RWY.len, w: LW.RWY.w }, TIP: { x: 500, z: -1750 }, LAKE: { x: 250, z: 7400 }, POND: { x: 2130, z: 190 }, ARP: { x: 1400, z: 0 } };
const RW = { L: PLAN.RWY.len, W: PLAN.RWY.w, H: PLAN.RWY.w / 2, thr: 0, stop: PLAN.RWY.len, clear: PLAN.RWY.len, resa: PLAN.RWY.len + 240, clW: 76, twZ: -190 };

/* ---------- Zustand ---------- */
// scene: wind Windkomponenten, land gerechnete Landung (abspielen), fly selber landen, geo Abstände von Heck, Triebwerk und Flügel
const STD = {
  cross: 25, gust: 0, surf: 'dry', tech: 'part', flare: 'ok', after: 'hold', fix: false, weather: true, from: 'start',   // Landung
  dir: 220, kt: 30,                                                                                                    // Wind (Grad, kt)
  pitch: 6, bank: 0, ext: 0,                                                                                           // Abstände
  lvl: 1,                                                                                                              // selber fliegen: 1 nur abfangen, 2 mit Pedalen, 3 alles
};
const S = Object.assign({ scene: 'land', play: true, t: 0, rate: 1, view: 'chase', labels: true }, STD);
const C = { own: '#d6246e', red: '#e0364b', amb: '#e8890c', ok: '#16a34a', blue: '#1d6fe0', navy: '#0b2350', sky: '#38b6ff' };
// Vorgaben für LW.land aus der Auswahl. bounce: spät abgefangen und Hebel erst nach dem Aufsetzen im Leerlauf; slow: 13 kt zu langsam
const landCfg = () => ({ cross: S.cross, head: 5, gust: S.gust, surf: S.surf, tech: S.tech, flare: S.flare === 'bounce' ? 'late' : S.flare === 'slow' ? 'ok' : S.flare, idle: S.flare === 'bounce' ? 'late' : 'ok', dv: S.flare === 'slow' ? -13 : 0, after: S.flare === 'bounce' ? S.after : 'hold', fix: S.fix, weather: S.weather ? undefined : false });
