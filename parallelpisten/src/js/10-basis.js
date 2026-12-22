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

/* ---------- Zustand ---------- */
const S = {
  view: 'pair', play: true, rate: 3, labels: true,
  mode: 'ind',                                  // ind (unabhängige Anflüge), dep (abhängige), to (Starts), seg (getrennt), mix (halb gemischt, gemischt)
  t: 0, from: ['vec', 0], foc: 'A',
  sp: 1035, stg: 0,                             // Abstand der Pistenachsen und Versatz der 27R (m)
  dev: 0, devNm: 7, react: 8, brk: true, brkT: null, wob: false, over: false, gaBoth: false,
  tight: false, ga: false, div: 15, mixed: false,
  ntz: true, noz: true, sepL: true, trail: true, radar: true, clouds: true, low: false, ceil: 900,
  quiz: null, game: null,
  ac: [],                                       // Stand aller Flugzeuge zur Zeit t
};
const NAME = { A321: 'A321neo', A359: 'A350-900' };
const MODE = { ind: 'Independent approaches', dep: 'Dependent approaches', to: 'Independent departures', seg: 'Segregated operations', mix: 'Semi-mixed operations' };
const modeName = () => (S.mode === 'mix' && S.mixed ? 'Mixed operations' : MODE[S.mode]);
let FL = null, FL_KEY = '';
const flHooks = [];
function flight() {
  const o = { sp: S.sp, stg: S.stg, dev: S.dev, devNm: S.devNm, react: S.react, brk: S.brk, brkT: S.brkT, wob: S.wob, over: S.over, gaBoth: S.gaBoth, gap: S.tight ? 0.7 : 1, ga: S.ga, div: S.div, mixed: S.mixed }, k = S.mode + JSON.stringify(o);
  if (k !== FL_KEY) { FL_KEY = k; FL = fly(S.mode, o); flHooks.forEach(f => f(FL)); dirty = true; }
  return FL;
}
const flEnd = () => FL.end;
const acById = id => S.ac.find(a => a.id === id);
// die beiden Flugzeuge, um die es gerade geht: die ersten zwei, die noch da sind
function duo() { const on = S.ac.filter(a => a.on); return S.mode === 'ind' || S.mode === 'to' || (S.mode === 'seg' && S.ac.length) ? S.ac.filter(a => a.id === 'A' || a.id === 'B') : on.length > 1 ? on.slice().sort((a, b) => a.nm - b.nm).slice(0, 2) : S.ac.slice(0, 2); }
