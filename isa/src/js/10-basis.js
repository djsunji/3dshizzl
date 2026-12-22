// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 km, x nach Osten, z nach Süden, y nach oben; Höhen in echtem Massstab (nicht überhöht).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '−'), f10 = n => fmt(Math.round(n / 10) * 10 || 0), sgn = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v);
const deg1 = v => { const r = Math.round(v * 10) / 10; return (r < 0 ? '−' : '') + Math.abs(r).toFixed(1); }, deg0 = v => { const r = Math.round(v); return (r < 0 ? '−' : '') + Math.abs(r); };
const isaTxt = d => Math.abs(d) < 0.5 ? 'ISA' : 'ISA ' + (d > 0 ? '+' : '−') + Math.abs(Math.round(d));
const kt = v => Math.round(v) + ' kt';
const COARSE = matchMedia('(pointer: coarse)').matches;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const Y = ft => ft * FTK;                       // ft → Bild (km)

/* ---------- Zustand ---------- */
// place «col»: Luftsäule über dem Engadin; place «sam»: Start der Cessna 172 in Samedan
const DEF = {
  place: 'col', view: 'col', play: true, rate: 4,
  h: 18000, asc: false, dT: 0, cq: 1013, lat: 'std', crh: 0,                              // Säule: Höhe der Sonde, Abweichung, QNH, Breite, Feuchte
  cT: true, cP: false, cR: false, lev: false, tro: true, planes: false, probe: 'balloon', da: false, pa: false, ceil: false, dots: true,
  oat: 25, qnh: 1013, rh: 0, lb: 2550, hw: 0, dir: '21', ref: 'sl', chart: 'prof', marks: true, boxes: false,   // Samedan: das Wetter von heute und die Vergleichs-Cessna
};
const S = Object.assign({}, DEF, { labels: true, t: 0, quiz: null });
/* ---------- Säule ---------- */
const LATS = { std: null, pole: { t0: -20, trop: 8.5, tT: -52 }, tropics: { t0: 28, trop: 16.5, tT: -78 } };
let AIRC = ISA, AIR_KEY = '';
function air() {
  const an = S.da || S.pa || S.cq !== 1013, k = [S.dT, S.cq, S.lat, an].join('|');
  if (k !== AIR_KEY) { AIR_KEY = k; const l = LATS[S.lat]; AIRC = l ? column(l) : S.dT || S.cq !== 1013 ? column({ t0: 15 + S.dT }) : ISA;
    // QNH gilt am Platz: der Druck in Samedan passt zur Druckhöhe aus Höhe und QNH
    if (an && !l && AIRC !== ISA) AIRC = column({ t0: 15 + S.dT, p0: P0 * ISA.at(paOf(RW.ft, S.cq === 1013 ? P0 : S.cq)).p / AIRC.at(RW.ft).p }); }
  return AIRC;
}
const isStd = () => S.lat === 'std' && !S.dT && S.cq === 1013;
/* ---------- Flüge: heute (OW) und Vergleich (RE) ---------- */
let OW = null, RE = null, FL_KEY = '';
const flHooks = [];
const today = () => ({ pa0: paOf(RW.ft, S.qnh === 1013 ? P0 : S.qnh), t: S.oat, rh: S.rh, lb: S.lb, hw: S.hw, dir: S.dir });
const REFS = { sl: { n: 'Sea level, ISA', s: 'Sea level', pa0: 0, t: 15 }, cool: { n: 'Samedan, 4 °C', s: 'Cool day', pa0: RW.ft, t: 4 } };
function flight() {
  const k = [S.oat, S.qnh, S.rh, S.lb, S.hw, S.dir, S.ref].join('|');
  if (k !== FL_KEY) { FL_KEY = k; const r = REFS[S.ref]; OW = takeoff(today()); RE = takeoff({ pa0: r.pa0, t: r.t, rh: 0, lb: MTOM, hw: 0, dir: S.dir }); OW.da = daOf(today().pa0, S.oat, S.rh); RE.da = daOf(r.pa0, r.t, 0); flHooks.forEach(f => f()); dirty = true; }
  return OW;
}
const flEnd = () => (OW.X.length - 1) * DT;
function acAt(R, t) {
  const n = R.X.length, f = clamp(t / DT, 0, n - 1.001), i = Math.floor(f), u = f - i, m = A => lerp(A[i], A[i + 1], u);
  return { x: m(R.X), z: m(R.Z), ft: m(R.FT), g: m(R.G), s: m(R.S), hdg: R.HDG[i] + w180(R.HDG[i + 1] - R.HDG[i]) * u, bank: m(R.BANK), ias: m(R.IAS), tas: m(R.TAS), gs: m(R.GS), vs: m(R.VS), ph: R.PH[i], i, end: t / DT >= n - 1 };
}
const AC = { a: null, r: null };
const gLvl = () => S.ref === 'sl' ? 'Sea level' : 'Cool day';
