// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 km, x nach Osten, z nach Süden, y nach oben; Höhen in echtem Massstab (nicht überhöht).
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
const Y = ft => ft * FTK;                       // ft → Bild (km)

/* ---------- Zustand ---------- */
const S = {
  view: 'over', foc: '', play: true, rate: 4, labels: true, t: 0, quiz: null, night: false,
  app: 'ils', route: 'arc', end: 'land', tech: 'cdfa', grad: 10, wd: 140, ws: 0, oat: 15, base: 0, cat: 'C',
  item: '', show: [], chart: 'card', gs: 140,
  ac: { x: 0, z: 0, ft: 6000, ind: 6000, g: 1700, hdg: 140, trk: 140, bank: 0, ias: 180, gs: 180, vs: 0, ph: 'start', s: 12, i: 0 },
};
let FL = null, FL_KEY = '';
const flHooks = [];
const decNow = () => S.app === 'ils' ? MIN.C.da : MIN.C.mda;
function flight() {
  const k = [S.app, S.route, S.end, S.tech, S.grad, S.wd, S.ws, S.oat].join('|');
  if (k !== FL_KEY) { FL_KEY = k; FL = fly({ app: S.app, route: S.route, end: S.end, tech: S.tech, grad: S.grad, dec: decNow(), W: { wd: S.wd, ws: S.ws }, oat: S.oat }); flHooks.forEach(f => f(FL)); dirty = true; }
  return FL;
}
const flEnd = () => FL.T[FL.T.length - 1];
// Zeit, wenn das Flugzeug s NM vor der Schwelle ist (im Endanflug), oder zu einer Marke
function timeAt(m) { flight(); if (typeof m === 'string' && FL.mark[m] !== undefined) return FL.T[FL.mark[m]]; const s = +m, i0 = FL.mark.nebar || 0; for (let i = i0; i < FL.S.length; i++) if (FL.S[i] <= s) return FL.T[i]; return FL.T[i0]; }
function acAt(t) {
  const R = FL, f = clamp(t / DT, 0, R.T.length - 1), i = Math.min(R.T.length - 2, Math.floor(f)), u = f - i, m = A => lerp(A[i], A[i + 1], u), g = A => A[i] + w180(A[i + 1] - A[i]) * u;
  return { x: m(R.X), z: m(R.Z), ft: m(R.FT), ind: m(R.IND), g: m(R.G), hdg: g(R.HDG), trk: g(R.TRK), bank: m(R.BANK), ias: m(R.IAS), gs: m(R.GS), vs: m(R.VS), s: m(R.S), ph: R.PH[i], i };
}
