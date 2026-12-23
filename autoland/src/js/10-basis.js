// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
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
// Farben der Phasen: ILS, LAND, FLARE, Ausrollen, Durchstarten, ohne Führung; eigenes Flugzeug, Vergleich
const CP = { ils: '#3d97ff', land: '#22c55e', flare: '#f59e0b', roll: '#a855f7', ga: '#06b6d4', lost: '#ff3b5c' }, COWN = '#d6246e', CGO = '#8fc1ff';

/* ---------- Zustand ---------- */
// arch, f, fh, act, hw, cw, rvr: siehe DEF_A in 05-rechnen.js; cmp: zweites Flugzeug (norm = gleicher Flug ohne Ausfall, nob = niemand
// handelt, dual = mit zwei überwachten Autopiloten, calm = ohne Seitenwind); box: Aufsetzzone mit gestreuten Landungen; mon: Grenzen der
// AUTOLAND-Warnung; beam: Leitstrahlen; ah, dh: Alert height und DH 50 ft; ra: Radiohöhe unter dem Rumpf
const DEF = { arch: 'dual', f: 'none', fh: null, act: true, hw: 8, cw: 6, rvr: 200, cmp: 'none', rate: 2, play: true, from: ['go', 0], box: false, mon: false, beam: true, ah: false, dh: false, ra: false, marks: true, clouds: true, inst: true };
const S = Object.assign({ view: 'over', labels: true, night: false, t: 0, evT: 0, quiz: null, mode: 'show', ac: null, gh: null, low: false, ceil: 1500 }, DEF);
const oOf = () => ({ arch: S.arch, f: S.f, fh: S.fh, act: S.act, hw: S.hw, cw: S.cw, rvr: S.rvr });
let FL = null, FG = null, FL_KEY = '', FL_N = 0;
const flHooks = [];
function setFlight(f, g, key) { FL = f; FG = g; FL_KEY = key; FL_N++; flHooks.forEach(h => h()); dirty = true; }
const CMP = { norm: o => Object.assign({}, o, { f: 'none', arch: 'dual' }), nob: o => Object.assign({}, o, { act: false }), dual: o => Object.assign({}, o, { arch: 'dual' }), calm: o => Object.assign({}, o, { cw: 0 }) };
function flight() {
  if (S.mode !== 'show') return FL; const o = oOf(), k = JSON.stringify([o, S.cmp]); if (k === FL_KEY) return FL;
  setFlight(fly(o), CMP[S.cmp] ? fly(CMP[S.cmp](o)) : null, k); return FL;
}
const flEnd = () => FL.end;
