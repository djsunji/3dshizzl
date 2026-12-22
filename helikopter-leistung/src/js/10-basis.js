// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m, x in Startrichtung, z nach rechts, y nach oben; y = 0 ist die Startfläche (beim Dach liegt die Strasse bei −32).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, PI = Math.PI;
const clamp = clampR, lerp = lerpR, sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '\u2212');
const ftm = m => fmt(m / FTM) + ' ft', mtr = m => fmt(m) + ' m';
const V = (x, y, z) => new T.Vector3(x, y, z);
const COARSE = matchMedia('(pointer: coarse)').matches;
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const hsh = (i, j) => { let h = (Math.floor(i) * 374761393 + Math.floor(j) * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(hsh(i, j), hsh(i + 1, j), u), lerp(hsh(i, j + 1), hsh(i + 1, j + 1), u), v); };
let dirty = true;

/* ---------- Zustand ---------- */
const S = {
  view: 'over', play: true, rate: 1, labels: true, t: 0,
  site: 'field', op: 'to', cls: 1, heli: 'h145', mass: 3500, pa: 0, oat: 15, hw: 0, fail: 0, failT: null, act: 'auto',
  pN: true, pR: false, pG: false,              // Wege: normal, Abbruch oder Landung auf einem Triebwerk, Weiterflug
  gate: true, dist: true, clr: false, segs: false, risk: false, hv: false,
  zoom: 0, from: 0, to: null,                  // Bildgrösse (m, 0 = passend), Startzeit und Ende (Phase + Sekunden)
  quiz: null, tab: false, wx: 'sun',
  h: { x: 0, h: 0, u: 0, w: 0, nr: 100, q1: 50, q2: 50, pt: 0, ph: 'hover', rt: 'aeo' },
};
const flOpt = o => Object.assign({ heli: S.heli, site: S.site, op: S.op, cls: S.cls, mass: S.mass, pa: S.pa, oat: S.oat, hw: S.hw, fail: S.fail, failT: S.failT, act: S.act }, o || {});
let FL = null, FL_KEY = '';
const flHooks = [];
// Laufender Flug und seine Geschwister: N ohne Ausfall, R abgebrochen oder gelandet, G weitergeflogen
let FN = null, FR = null, FG = null;
function curFlight() {
  const o = flOpt(), k = JSON.stringify(o);
  if (k !== FL_KEY) {
    FL_KEY = k; FL = flight(o); FN = flight(flOpt({ fail: null, failT: null, act: 'auto' }));
    const two = HELI[S.heli].two && S.cls === 1, ld = S.op === 'ldg';
    FR = two ? flight(flOpt({ failT: null, fail: ld ? 0 : -1, act: 'reject' })) : null; FG = two ? flight(flOpt({ failT: null, fail: ld ? -1 : 0, act: 'go' })) : null;
    flHooks.forEach(f => f()); dirty = true;
  }
  return FL;
}
const flEnd = () => FL.T[FL.n - 1];
const phaseT = (R, p) => { const i = R.PH.indexOf(p); return i < 0 ? null : R.T[i]; };
// Luftdichte am Platz, Anzeigegeschwindigkeit
const siteAt = () => atmo(S.pa, S.oat), iasKt = h => (h.u + S.hw * KTM) * Math.sqrt(siteAt().sig) / KTM;
const groundY = () => -SITES[S.site].below;
