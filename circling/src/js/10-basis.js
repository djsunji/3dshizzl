// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 km, x nach Osten, z nach Süden, y nach oben; Höhen in echtem Massstab (nicht überhöht).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const kt = v => Math.round(v) + ' kt';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const Y = ft => ft * FTK;                       // ft → Bild (km)

/* ---------- Zustand ---------- */
const S = {
  view: 'over', play: true, rate: 3, labels: true,
  mode: 'circ',                                 // circ (ILS 27, Circling, Landung 09), vis (Visual Approach 27), vfr (Platzrunde 09)
  t: 0, done: false, from: ['app', 0],
  cat: 'C', rings: 'one', excl: true,           // rings: none, one (gewählte Kategorie), all
  wall: true, moc: false, obst: true, sight: true, vpt: false, legs: true, ils: false, traffic: false, trail: true, clouds: true, visRing: false,
  wd: 90, ws: 15, corr: true, fast: false, ga: null, hot: false,
  vis: 10, low: false, ceil: 1500,              // Sicht in km, tiefe Wolken, Untergrenze über dem Platz (ft)
  quiz: null, tab: false,
  ac: { x: 0, z: 0, ft: 3000, trk: 270, hdg: 270, bank: 0, gs: 150, ias: 150, vs: 0, ph: 'app', since: 0 },
};
let FL = null, FL_KEY = '';
const flHooks = [];
const windNow = () => ({ wd: S.wd, ws: S.ws });
function flight() {
  const k = [S.mode, S.wd, S.ws, S.corr, S.fast, JSON.stringify(S.ga), S.hot, S.mode === 'circ' ? S.vis : 0, S.vpt].join('|');
  if (k !== FL_KEY) {
    FL_KEY = k;
    FL = S.mode === 'vfr' ? flyCircuit(windNow()) : S.mode === 'vis' ? flyVisual({ ...windNow(), hot: S.hot }) :
      flyCircling({ ...windNow(), corr: S.corr, ga: S.ga, vis: S.vis, level: S.vpt ? VPT_MDA : mda('C'), ...(S.fast ? { fast: true, ias: 195, bank: 18, brk: 30, tAb: 32 } : {}) });
    flHooks.forEach(f => f(FL)); dirty = true;
  }
  return FL;
}
const flEnd = () => FL.T[FL.T.length - 1];
// Zeit einer Phase im laufenden Flug (für Startpunkte): Name der Phase oder Sekunden
function phaseT(id) { const i = FL.PH.indexOf(id); return i < 0 ? 0 : FL.T[i]; }
const curMda = () => S.vpt ? VPT_MDA : mda(S.cat, S.excl);
