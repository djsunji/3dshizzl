// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 km, x nach Osten, z nach Süden, y nach oben; Höhen in echtem Massstab (nicht überhöht).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US'), f10 = n => fmt(Math.round(n / 10) * 10), f50 = n => fmt(Math.round(n / 50) * 50), f100 = n => fmt(Math.round(n / 100) * 100);
const kt = v => Math.round(v) + ' kt', r3 = v => String(((Math.round(v / 10) * 10 % 360) + 360) % 360 || 360).padStart(3, '0');
const clock = h => { const m = Math.round(((h % 24) + 24) % 24 * 60) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const degC = t => { const r = Math.round(t); return (r < 0 ? '−' + -r : r) + ' °C'; };
const COARSE = matchMedia('(pointer: coarse)').matches;
const phone = () => matchMedia('(max-width:820px)').matches;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const dirT = t => V(Math.sin(t * DEG), 0, -Math.cos(t * DEG));
const YG = ft => FIELD_Y + ft * FTK;                       // ft über dem Flugplatz → Bild (km)

/* ---------- Zustand ---------- */
// h: Uhrzeit von Mittag zu Mittag (12 … 36); ws, wd: Wind über der Reibungsschicht; cloud 0 | 1; kind: Schichtung (KINDS)
// wall: '' | 't' Temperatur | 'w' Wind im Schnitt; chart: prof | hodo | time; ride: '' | dep | app | perf
const DEF = { h: 30, ws: 25, wd: 280, cloud: 0, kind: 'night', flow: true, wall: 't', arrows: false, smoke: true, haze: true, bill: false, chart: 'prof', ride: '', rwy: '27', dT: 10, run: false, rate: 0.6, vis: 0 };
const S = Object.assign({ view: 'col', play: true, labels: true, quiz: null, t: 0, ac: { x: 0, z: 0, ft: 0, v: 0, vs: 0, hw: 0, n: 1, pit: 0, grd: false, ph: '', i: 0 } }, DEF);
const air = (ft, x) => airAt(S, ft, x);
// Werte der Säule, neu nur wenn sich etwas ändert
const stKey = () => [S.kind, S.h.toFixed(2), S.ws, S.wd, S.cloud].join('|');
let ST = null, ST_KEY = '';
function state() { const k = stKey(); if (k !== ST_KEY) { ST_KEY = k; ST = { inv: invInfo(S, 0.4), jet: S.kind === 'night' ? jetInfo(S) : { on: false, ft: 0, ws: 0, wd: 0 }, sh: S.kind === 'night' ? maxShear(S) : { k: 0, ft: 0 }, pl: plume(S), sfc: air(33, 0.4) }; } return ST; }
let RD = null, RD_KEY = '';
const rdHooks = [];
function flight() {
  if (!S.ride) { RD = null; RD_KEY = ''; return null; }
  const k = S.ride === 'perf' ? 'perf' + S.dT : S.ride + S.rwy + stKey();
  if (k !== RD_KEY) { RD_KEY = k; RD = S.ride === 'perf' ? perfRide(S.dT) : fly(S.ride, S); rdHooks.forEach(f => f(RD)); dirty = true; }
  return RD;
}
function perfRide(dT) {   // gleiche Form wie fly(): Steigen mit einem Triebwerk Richtung Westen, daneben der Weg ohne Inversion
  const R = { kind: 'perf', rwy: '27', T: [], X: [], FT: [], V: [], VS: [], HW: [], GRD: [], PH: [], PIT: [], N: [], DEV: [], P0: [], vt: 150 }, A = climbPath(dT), B = climbPath(0), x0 = -RWY_LEN / 2 + 0.35;
  A.forEach(([d, ft], i) => { R.T.push(i * 0.65); R.X.push(x0 - d); R.FT.push(ft); R.P0.push(B[i][1]); R.V.push(150); R.VS.push(perfGrad(perfT(dT, ft)) / 100 * 150 * 101.3); R.HW.push(0); R.GRD.push(false); R.PH.push('perf'); R.PIT.push(9); R.N.push(1); R.DEV.push(ft - B[i][1]); }); R.vmin = R.vmax = 150; return R;
}
const rdEnd = () => RD ? RD.T[RD.T.length - 1] : 0;
function acAt(t) {
  const R = RD, dt = R.T[1] - R.T[0], f = clamp(t / dt, 0, R.T.length - 1.001), i = Math.floor(f), u = f - i, m = A => lerp(A[i], A[i + 1], u);
  return { x: m(R.X), z: 0, ft: m(R.FT), v: m(R.V), vs: m(R.VS), hw: m(R.HW), n: m(R.N), pit: m(R.PIT), dev: m(R.DEV), p0: m(R.P0), grd: R.GRD[i], ph: R.PH[i], i };
}
