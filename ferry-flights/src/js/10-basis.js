// Grundlagen: Hilfen, Lageplan und Zustand. Die Rechnungen stehen in 06-ferry.js (FY), die Bühne rechnet mit LW aus seitenwind/.
// Am Flugplatz: 1 Einheit = 1 m, x = Startrichtung (Piste 27, x = 0 am Anfang, Ende bei 2800), y = oben, z = rechts.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, FT = 0.3048, KT = 0.514444;
const { clamp, smooth, lerp } = LW;
const fmt = n => Math.round(n).toLocaleString('en-US'), r10 = n => fmt(Math.round(n / 10) * 10), r100 = n => fmt(Math.round(n / 100) * 100);
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const phone = () => matchMedia('(max-width:820px)').matches;

/* ---------- Lageplan (m ab der Schwelle 27), wie in seitenwind/ ---------- */
const PLAN = { RWY: { len: LW.RWY.len, w: LW.RWY.w }, TIP: { x: 500, z: -1750 }, LAKE: { x: 250, z: 7400 }, POND: { x: 2130, z: 190 }, ARP: { x: 1400, z: 0 } };
const RW = { L: PLAN.RWY.len, W: PLAN.RWY.w, H: PLAN.RWY.w / 2, thr: 0, stop: PLAN.RWY.len, clear: PLAN.RWY.len, resa: PLAN.RWY.len + 240, clW: 76, twZ: -190 };

/* ---------- Zustand ---------- */
// scene: to Start der 747-8 mit drei Triebwerken, gd Start des A321neo mit Fahrwerk unten, prep Nahaufnahme am Boden, map Karte, live Übung
const STD = { tech: 'book', dead: 1, off: 0, wind: 0, m7: 260, f2: 0, m3: 72, down: 1, fail: 1, what: 'eng', from: 'CHQ', way: 'd', ac: 'down', out: 0, perm: 0, show: 'route' };
const S = Object.assign({ scene: 'map', play: true, t: 0, rate: 1, view: 'over', labels: true }, STD);
const C = { own: '#d6246e', red: '#e0364b', amb: '#e8890c', ok: '#16a34a', blue: '#1d6fe0', navy: '#0b2350', sky: '#38b6ff' };
const cfg7 = () => ({ m: S.m7, tech: S.tech, dead: S.dead, off: S.off, wind: S.wind, f2: S.f2 });
const jet3 = () => S.scene === 'gd' || (S.scene === 'prep' && S.what === 'pins');
