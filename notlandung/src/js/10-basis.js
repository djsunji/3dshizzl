// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 km, x nach Osten, z nach Süden, y nach oben; Höhen in echtem Massstab (nicht überhöht).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US'), f10 = n => fmt(Math.round(n / 10) * 10), f50 = n => fmt(Math.round(n / 50) * 50);
const kt = v => Math.round(v) + ' kt', r3 = v => String(((Math.round(v) % 360) + 360) % 360 || 360).padStart(3, '0'), nm = km => (km / 1.852).toFixed(1) + ' NM';
const COARSE = matchMedia('(pointer: coarse)').matches;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const Y = ft => ft * FTK;                       // ft → Bild (km)

/* ---------- Zustand ---------- */
const S = {
  view: 'over', play: true, rate: 4, labels: true, t: 0, from: ['', 0], quiz: null, night: false, cloud: 'cu',
  mode: 'pfl',                                  // pfl (Reiseflug), glide (geradeaus), efato (nach dem Start 22), lake (Wasser), man (selber fliegen)
  field: 'meadow', dir: 'auto', ft: 4000, wd: 200, ws: 10, ias: 0, m: MTOW, bank: 30, aim: 1 / 3, err: '', fix: 'slip', agl: 500, choice: 'ahead', surf: '', wires: true,
  reach: false, keys: false, cmp: false, trail: true, smoke: true, fields: false, line: false, doors: false,
  ac: { x: 0, z: 0, ft: 4000, g: 1400, hdg: 180, trk: 180, bank: 0, ias: 85, tas: 95, gs: 95, vs: 0, flap: 0, pitch: 0, ph: 'cruise', on: 'air', i: 0 },
};
let FL = null, FL_KEY = '';
const flHooks = [];
const windNow = () => ({ wd: S.wd, ws: S.ws });
const flyKey = () => [S.mode, S.field, S.dir, S.ft, S.wd, S.ws, S.ias, S.m, S.bank, S.aim, S.err, S.fix, S.agl, S.choice, S.surf, S.wires].join('|');
function flight() {
  if (S.mode === 'man') return FL; const k = flyKey();
  if (k !== FL_KEY) {
    FL_KEY = k; const W = windNow();
    FL = S.mode === 'pfl' ? flyField({ field: S.field, dir: S.dir, ft: S.ft, W, m: S.m, bank: S.bank, aim: S.aim, err: S.err, fix: S.fix, ias: S.ias || undefined, surf: S.surf || undefined, wires: S.wires, ...(S.field === 'slope' ? { start: { x: -3.4, z: 5.6, hdg: 20 } } : {}) })
      : S.mode === 'glide' ? flyGlide({ ias: S.ias || vBest(S.m), W, m: S.m }) : S.mode === 'efato' ? flyEfato({ agl: S.agl, choice: S.choice, W, m: S.m }) : flyLake({ W, m: S.m });
    flHooks.forEach(f => f(FL)); dirty = true;
  }
  return FL;
}
const flEnd = () => FL.t[FL.t.length - 1];
function phaseT(id) { if (id === 'fail') return FL.fail >= 0 ? FL.t[FL.fail] : 0; const i = FL.ph.indexOf(id); return i < 0 ? 0 : FL.t[i]; }
function acAt(t) {
  const R = FL, f = clamp((t - R.t[0]) / DT, 0, R.t.length - 1), i = Math.max(0, Math.min(R.t.length - 2, Math.floor(f))), u = f - i, j = Math.min(R.t.length - 1, i + 1), m = A => lerp(A[i], A[j], u), g = A => A[i] + w180(A[j] - A[i]) * u;
  return { x: m(R.x), z: m(R.z), ft: m(R.ft), g: m(R.g), hdg: g(R.hdg), trk: g(R.trk), bank: m(R.bank), ias: m(R.ias), tas: m(R.tas), gs: m(R.gs), vs: m(R.vs), flap: m(R.flap), pitch: m(R.pitch), ph: R.ph[j], on: R.on[j], slip: R.slip[j], stall: R.stall[j], i };
}
const failed = () => S.mode === 'man' || FL.fail >= 0 && S.ac.i >= FL.fail;
const vGlide = () => S.ias || vBest(S.m);
// Zielpunkt des Flugs (Feld, Piste oder See) mit Landerichtung
const aimPt = () => FL && FL.E && FL.E.A ? FL.E.A : S.mode === 'glide' || S.mode === 'efato' ? { x: RWY.a.x, z: RWY.a.z, dir: RWY.hdg } : null;
