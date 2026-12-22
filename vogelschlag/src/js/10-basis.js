// Grundlagen: Hilfen, Lageplan und Zustand. Die Rechnungen stehen in 05-rechnen.js (BS).
// Im Bild: 1 Einheit = 1 m. x = Start- und Landerichtung (Piste 27, x = 0 an der Schwelle), y = oben, z = rechts davon.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, FT = 0.3048, KT = 0.514444, NM = 1852;
const { clamp, smooth, lerp } = BS;
const fmt = n => Math.round(n).toLocaleString('en-US');
const ft = m => fmt(Math.round(m / FT / 10) * 10) + ' ft';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* ---------- Lageplan (m ab der Schwelle 27) ---------- */
// VIL: Dörfer mit Kirche; TIP: Deponie; LAKE: See im Süden; POND: Teich neben der Piste; ARP: Flughafenbezugspunkt
const PLAN = { RWY: { len: BS.RWY.len, w: BS.RWY.w }, VIL: { birch: { x: 6500, z: 500, big: 60 }, hof: { x: 2700, z: 1250, big: 34 } }, TIP: { x: -1500, z: -5200 }, LAKE: { x: 5000, z: 7450 }, POND: { x: 2130, z: 190 }, ARP: { x: 1400, z: 0 } };
const RW = { L: PLAN.RWY.len, W: PLAN.RWY.w, H: PLAN.RWY.w / 2, thr: 0, stop: PLAN.RWY.len, clear: PLAN.RWY.len, resa: PLAN.RWY.len + 240, clW: 76, twZ: -190 };
const camAt = v => [v.x + v.big * 2.2 + 62, v.z + 128];           // freier Platz am Dorfrand

/* ---------- Zustand ---------- */
// scene: apt Flughafen, fly Flug, imp Einschlag
const S = {
  scene: 'apt', play: true, t: 0, rate: 1, view: 'over', labels: true,
  grass: 'short', tip: 'open', pond: true, dusk: false, target: 'gull', lineup: false, show: '',   // Flughafen
  run: 'climb', hit: 'low', act: 'stop',                                                       // Flug
  part: 'wind', bird: 'gull', kt: 250, n1: 90, core: true,                                          // Einschlag
};
const STD = { grass: 'short', tip: 'open', pond: true, dusk: false, target: 'gull', lineup: false, show: '', run: 'climb', hit: 'low', act: 'stop', part: 'wind', bird: 'gull', kt: 250, n1: 90, core: true };
const C = { own: '#d6246e', red: '#e0364b', amb: '#e8890c', ok: '#16a34a', blue: '#1d6fe0', navy: '#0b2350' };
// Triebwerkseinschlag: wie viele Vögel auf einmal
const NBIRD = { star: 30, gull: 2, buzz: 1, goose: 1 };
