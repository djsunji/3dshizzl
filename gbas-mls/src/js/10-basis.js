// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js, der Vergleich mit dem ILS in ILSR (Kern von ils/).
// Im Bild: 1 Einheit = 1 km, x nach Osten, z nach Süden, y nach oben; Höhen in echtem Massstab (nicht überhöht).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const Y = ft => ft * FTK;                       // ft → Bild (km)
// Farben: Satelliten weiss, unkorrigiert bernstein, GBAS türkis, MLS violett (Azimut) und rosa (Höhenwinkel), Störung rot
const COL = { raw: '#f59e0b', gb: '#14b8a6', az: '#8b5cf6', el: '#ec4899', bz: '#0ea5e9', bad: '#ff4d6d', path: '#22d3ee', c90: '#f59e0b', c150: '#3b82f6' };

/* ---------- Zustand ---------- */
// scn: Flug (ils = Vektor, line, seg, curve, mis) oder probe (Messpunkt); sys: Anlage im Bild und an der Nadel (gls, mls, ils)
const DEF = {
  scn: 'line', sys: 'gls', rate: 4, play: true, from: ['go', 0], app: 'A', nm: 0, failE: 'none',
  rays: 'none', vdb: false, tun: true, all: false, trace: false, cor: true, off: 0, bad: -1, iono: 'calm', cov: 'none', dome: false,
  scan: 'none', slow: 700, saz: 0, sel: 3, dme: true, ob: 'none', s: 0.65, snow: 0, aux: 'none', cmp: false,
  paz: 3, pel: 3, pnm: 6, clouds: true, low: false, ceil: 1500, inst: true,
};
const S = Object.assign({ view: 'over', labels: true, night: false, t: 0, evT: 0, clk: 0, quiz: null, ac: null }, DEF);
const APP = () => APPS[S.app];
const jam = () => !!(S.ac && S.ac.failed && S.failE === 'jam'), stnOff = () => !!(S.ac && S.ac.failed && S.failE === 'stn');
const envG = () => ({ off: S.off, bad: S.bad, iono: S.iono, jam: jam(), stn: !stnOff() });
let FL = null, FL_KEY = '';
const isFlight = () => S.scn !== 'probe';
function flight() {
  if (!isFlight()) return FL;
  const o = { app: S.app, nm: S.nm, gpa: S.sys === 'mls' && S.sel !== 3 ? S.sel : 0, fail: S.failE === 'none' ? null : S.failE }, k = S.scn + JSON.stringify(o);
  if (k !== FL_KEY) { FL_KEY = k; FL = fly(S.scn, o); dirty = true; }
  return FL;
}
const flEnd = () => FL.end;
// Messpunkt: seitlicher Winkel (rechts +) vom Azimut-Sender oder GARP aus, Höhenwinkel, Entfernung vor der Schwelle
function probePos() {
  const A = APP(), D = S.sys === 'mls' ? 2.9 : garpD(A), R = S.pnm * NMK + D, a = S.paz * DEG, x = ltpX(A) + A.s * (R * Math.cos(a) - D), z = -A.s * R * Math.sin(a);
  const d = S.sys === 'mls' ? Math.hypot(x - MEL.x, z - MEL.z) : Math.max(0.03, along(A, { x, z }).u + gpip(A)); return { x, z, ft: THR_FT + d * Math.tan(S.pel * DEG) / FTK };
}
