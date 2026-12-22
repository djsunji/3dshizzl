// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 km, x nach Osten, z nach Süden, y nach oben; Höhen in echtem Massstab (nicht überhöht).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US'), f1 = n => (Math.round(n * 10) / 10).toFixed(1), f100 = n => fmt(Math.round(n / 100) * 100);
const kt = v => Math.round(v) + ' kt', r3 = v => String(((Math.round(v) % 360) + 360) % 360 || 360).padStart(3, '0'), nm = v => f1(v) + ' NM';
const mmss = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }, side = (q, e) => Math.abs(q) < (e || 0.15) ? 'on the line' : nm(Math.abs(q)) + (q > 0 ? ' right' : ' left');
const COARSE = matchMedia('(pointer: coarse)').matches;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z), Y = ft => ft * FTK;

/* ---------- Zustand ---------- */
const S = {
  view: 'over', play: true, rate: 10, labels: true, t: 0, from: ['s', 0], quiz: null, night: false, look: 0, tilt: 0,
  mode: 'leg',                                  // leg, gyro, aim, divert, lost, man (selber fliegen)
  wind: 'fc', fix: 'none', check: false, ft: 5500, cmp: false,                // wind: fc (wie Vorhersage), real (2 NM rechts nach 20 NM), slow (Zeit)
  chart: 0, wipe: false, line: true, fan: false, ring: false, tma: false, high: false, lines: '', cps: true, spot: '', seg: null, vis: 0, cloud: 'cu', knee: true, pos: true, trail: true,
  ac: { x: 0, z: 0, ft: 5500, hdg: 41, trk: 51, bank: 0, gs: 115, t: 0, err: 0, s: 0, q: 0, ph: 'leg', i: 0 },
};
let FL = null, FL_KEY = '';
const flHooks = [], WINDS = { fc: FC, real: WREAL, slow: windFor(0, 96) };
const windNow = () => S.mode === 'man' ? MANW : WINDS[S.wind];
let MANW = FC;
const flOpt = () => ({ W: windNow(), ft: S.ft, fix: S.fix, err: S.mode === 'gyro' ? 10 : 0, check: S.check });
function flight() {
  if (S.mode === 'man') return FL;
  const k = [S.mode, S.wind, S.fix, S.check, S.ft].join('|');
  if (k !== FL_KEY) { FL_KEY = k; FL = fly(S.mode, flOpt()); flHooks.forEach(f => f(FL)); dirty = true; }
  return FL;
}
const flEnd = () => FL.t[FL.t.length - 1];
// Zeitpunkt aus einer Angabe: ['s', NM] entlang der Strecke, ['min', Minuten], ['ev', Name, Sekunden]
function timeOf(f) {
  if (f[0] === 'min') return f[1] * 60; if (f[0] === 'ev') { const e = evOf(FL, f[1]); return e ? e.t + (f[2] || 0) : 0; }
  let i = FL.s.findIndex(s => s >= f[1]); return i < 0 ? flEnd() : FL.t[i];
}
function acAt(t) {
  const R = FL, f = clamp((t - R.t[0]) / DT, 0, R.t.length - 1), i = Math.min(Math.max(0, R.t.length - 2), Math.floor(f)), u = f - i, j = Math.min(R.t.length - 1, i + 1), m = k => lerp(R[k][i], R[k][j], u), g = k => w360(R[k][i] + w180(R[k][j] - R[k][i]) * u);
  return { x: m('x'), z: m('z'), ft: m('ft'), hdg: g('hdg'), trk: g('trk'), bank: m('bank'), gs: m('gs'), err: m('err'), s: m('s'), q: m('q'), t, ph: R.ph[i], i };
}
// gekoppelter Ort: wo man nach Plan jetzt wäre
const drS = t => Math.min(LEG, PLAN.gs * t / 3600), drPos = t => pt(drS(t), 0);
