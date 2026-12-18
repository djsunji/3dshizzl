// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 km, x nach Osten, z nach Süden, y nach oben; Höhen in echtem Massstab (nicht überhöht).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const nm2 = v => Math.abs(v).toFixed(2) + ' NM';
const kt = v => Math.round(v) + ' kt';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const Y = ft => ft * FTK;                       // ft → Bild (km)

/* ---------- Zustand ---------- */
// proc: 'z' (RNP Z, gerader Endanflug) oder 'y' (RNP Y AR, RF durch das Tal); mode für RNP Z: lpv, lnavvnav, lnav
const S = {
  view: 'over', play: true, rate: 3, labels: true,
  proc: 'y', mode: 'lpv', arRnp: 0.3,
  s: 0, t: 0, ga: false, landed: 0, done: false,
  // Anzeigen
  tube1: true, tube2: true, minima: false, vpath: false, gtrack: true, clouds: true, trail: true, err: false, ghost: false, specs: false,
  // Kurven: fly-over am IF, RF als Fly-by-Kurven (zum Vergleich)
  flyover: false, rfFlyBy: false,
  // Wind und Temperatur (Abweichung von ISA am Flugplatz)
  wd: 240, ws: 0, isa: 0,
  // Fehler (NM, + = rechts): PDE fest, FTE schwingt mit Amplitude fte, NSE fest plus Wanderung; GNSS-Ausfall lässt EPU und NSE wachsen
  pde: 0, fte: 0, nse: 0, gnssLost: false, lostAt: 0,
  // Flugzeug (abgeleitet, jedes Bild neu)
  ac: { x: 0, z: 0, ft: 5000, trk: 0, hdg: 0, bank: 0, gs: 180, ias: 210, tas: 220, vs: 0, xt: 0, est: 0, epu: 0.05, rnp: 1 },
  quiz: null,
};
const MODES = { lpv: 'LPV', lnavvnav: 'LNAV/VNAV', lnav: 'LNAV' };
let PATH = null, PATH_KEY = '';
function pathOpts() { const fo = {}; if (S.flyover) fo.OBRAL = true; return { flyover: fo, gs: 180, gsMa: 180, rfAsFlyBy: S.rfFlyBy && S.proc === 'y' }; }
function curPath() {
  const k = [S.proc, S.flyover, S.rfFlyBy && S.proc === 'y'].join('|');
  if (k !== PATH_KEY) { PATH_KEY = k; PATH = buildPath(S.proc, pathOpts()); pathChanged(); }
  return PATH;
}
const pathHooks = [];
function pathChanged() { pathHooks.forEach(f => f(PATH)); dirty = true; }
const procName = () => S.proc === 'y' ? PROCS.y.name : PROCS.z.name + ' · ' + MODES[S.mode];
// Minimum der gewählten Linie
function curMin() { return S.proc === 'y' ? MINIMA[arMinKey(S.arRnp)] : MINIMA[S.mode]; }
// baro-VNAV? (LNAV/VNAV, LNAV als CDFA mit Baro-Pfad, RNP AR); LPV hat im Endanflug einen geometrischen Pfad
const baroVert = () => S.proc === 'y' || S.mode !== 'lpv';
