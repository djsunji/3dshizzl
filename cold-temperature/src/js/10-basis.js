// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 km, x nach Osten, z nach Süden, y nach oben; Höhen 1.8-fach (VX), damit 200 ft auf 15 NM zu sehen sind.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US'), f10 = n => fmt(Math.round(n / 10) * 10);
const kt = v => Math.round(v) + ' kt', r3 = v => String(((Math.round(v) % 360) + 360) % 360 || 360).padStart(3, '0');
const COARSE = matchMedia('(pointer: coarse)').matches;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const VX = 1.8, Y = ft => ft * FTK * VX, hAt = (x, z) => kmAt(x, z) * VX;                       // ft → Bild (km)

/* ---------- Zustand ---------- */
const S = {
  view: 'side', play: true, rate: 4, labels: true, t: 0, quiz: null, night: false,
  oat: -30, tv: -30, app: 'lnav', corr: false, comp: false, inv: false, end: 'ga', adds: null, H: 5000, show: [], chart: 'card', prof: 'both',
  ac: { x: 0, z: 0, ft: 4000, ind: 4000, g: 300, trk: 282, gs: 180, vs: 0, ph: 'ini', s: 14, i: 0 },
};
let FL = null, FL_KEY = '';
const flHooks = [];
// S.oat ist die gewählte Temperatur, S.tv die gerade gezeigte (gleitet hin)
function flight() {
  const k = [S.app, S.corr, S.comp, S.inv, S.end, S.tv.toFixed(2), S.adds ? JSON.stringify(S.adds) : ''].join('|');
  if (k !== FL_KEY) { const s = FL && S.ac.s; FL_KEY = k; FL = fly({ app: S.app, t: S.tv, inv: S.inv, corr: S.corr, comp: S.comp, end: S.end, adds: S.adds }); if (s !== null && FL) S.t = tOfS(s); flHooks.forEach(f => f(FL)); dirty = true; }
  return FL;
}
const flEnd = () => FL.T[FL.T.length - 1];
function tOfS(s) { const i = clamp(Math.round((S0 - s) / DS), 0, FL.T.length - 1); return FL.T[i]; }
function acAt(t) {
  const R = FL; let a = 0, b = R.T.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (R.T[m] <= t) a = m; else b = m; } const u = clamp((t - R.T[a]) / (R.T[b] - R.T[a] || 1), 0, 1), m = A => lerp(A[a], A[b], u);
  return { x: m(R.X), z: m(R.Z), ft: m(R.FT), ind: m(R.IND), g: m(R.G), trk: R.TRK[a] + w180(R.TRK[b] - R.TRK[a]) * u, gs: m(R.GS), vs: m(R.VS), s: m(R.S), ph: R.PH[a], i: a };
}
