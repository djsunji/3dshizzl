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
  view: 'over', play: true, rate: 6, labels: true, t: 0, from: ['', 0], quiz: null, night: false,
  mode: 'pass',                                 // pass (Gotthard), dead (Unteralp), ambri (Start in Ambrì), leve (Talwind)
  alt: 8000, dT: 10, wd: 180, ws: 0, breeze: '', side: 'right', angle: 45, turn: 'early', ias: 70, bank: 30, direct: false,
  taws: false, ring: false, gate: false, air: false, trail: true, cloud: 'cu', both: false,
  ac: { x: 0, z: 0, ft: 8000, g: 5000, hdg: 180, trk: 180, bank: 0, ias: 85, tas: 95, gs: 95, vs: 0, w: 0, wu: 0, wv: 0, ph: 'basin', i: 0 },
};
let FL = null, FL_KEY = '';
const flHooks = [];
const windNow = () => S.mode === 'leve' ? { wd: 0, ws: 0, breeze: S.breeze || 'day' } : { wd: S.wd, ws: S.ws, breeze: '' };
function flight() {
  const k = [S.mode, S.alt, S.dT, S.wd, S.ws, S.breeze, S.side, S.angle, S.turn, S.ias, S.bank, S.direct, S.mode === 'pass' && S.cloud === 'shut'].join('|');
  if (k !== FL_KEY) {
    FL_KEY = k; const W = windNow(), o = { alt: S.alt, dT: S.dT, W, side: S.side };
    FL = S.mode === 'pass' ? flyPass({ ...o, angle: S.angle, shut: S.cloud === 'shut' }) : S.mode === 'dead' ? flyDead({ ...o, turn: S.turn, ias: S.ias, bank: S.bank }) : S.mode === 'ambri' ? flyAmbri({ dT: S.dT, W, ...(S.direct ? { loops: 0 } : {}) }) : flyValley(o);
    flHooks.forEach(f => f(FL)); dirty = true;
  }
  return FL;
}
const flEnd = () => FL.T[FL.T.length - 1];
const hitNow = () => FL.hit >= 0 && S.t >= flEnd() - 0.6;
function phaseT(id) { const i = FL.PH.indexOf(id); return i < 0 ? 0 : FL.T[i]; }
function acAt(t) {
  const R = FL, f = clamp(t / DT, 0, R.T.length - 1), i = Math.min(R.T.length - 2, Math.floor(f)), u = f - i, m = A => lerp(A[i], A[i + 1], u), g = A => A[i] + w180(A[i + 1] - A[i]) * u;
  return { x: m(R.X), z: m(R.Z), ft: m(R.FT), g: m(R.G), hdg: g(R.HDG), trk: g(R.TRK), bank: m(R.BANK), ias: m(R.IAS), tas: m(R.TAS), gs: m(R.GS), vs: m(R.VS), w: m(R.W), wu: m(R.WU), wv: m(R.WV), ph: R.PH[i], i };
}
