// Grundlagen: Hilfen und Zustand. Regeln und Bahnen stehen in 06-regeln.js (RA), Flugplatz und Gelände kommen aus circling/.
// Im Bild: 1 Einheit = 1 km, x nach Osten, z nach Süden, y nach oben; Höhen in echtem Massstab.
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
const Y = ft => ft * FTK;
const headRot = t => (90 - t) * DEG;

/* ---------- Zustand ---------- */
// mode: enc (Begegnung), land (Vorflug bei der Landung), light (Lichtsektoren), int (Abfangen)
const S = {
  mode: 'enc', own: 'c172', oth: 'c172', chi: 180, act: 'rule', land: 'lower', int: 's1', lt: 'c172', asp: -60, night: false,
  view: 'over', play: true, rate: 2, t: 0, hold: 0, labels: true, paths: true, strobe: true, arcs: true,
  clouds: true, low: false, ceil: 1500, quiz: null, from: 0,
};
const DEF = { mode: 'enc', own: 'c172', oth: 'c172', chi: 180, act: 'rule', land: 'lower', int: 's1', lt: 'c172', asp: -60, night: false, rate: 2, from: 0, paths: true, strobe: true, arcs: true };
// laufender Flug: { key, own, oth, A, B, C?, end, … }
let RUN = null;
function lightRun() { const s = { x: -1, z: -12, ft: 4500, trk: 60, kt: RA.TYPES[S.lt].kt }; return { key: 'light' + S.lt, light: 1, own: null, oth: S.lt, end: 170, B: RA.flyLegs(s, [], 170), T: 1e9 }; }
let LRUN = null;
function run() {
  const k = S.mode === 'enc' ? 'e' + [S.own, S.oth, S.chi, S.act] : S.mode === 'land' ? 'l' + S.land + S.act : S.mode === 'int' ? 'i' + S.int : 'x' + S.lt;
  if (!RUN || RUN.k0 !== k) {
    RUN = S.mode === 'enc' ? RA.encounter(S.own, S.oth, S.chi, S.act) : S.mode === 'land' ? RA.landing(S.land, S.act) : S.mode === 'int' ? RA.intercept(S.int) : (LRUN && LRUN.oth === S.lt ? LRUN : (LRUN = lightRun()));
    RUN.k0 = k; dirty = true;
  }
  return RUN;
}
// Ende der Vorführung: ohne Ausweichen bleibt das Bild kurz vor dem Treffpunkt stehen
function runEnd() { const R = run(); return R.hit ? Math.max(1, R.cpa.t - (R.close ? 0.09 / R.close : 1.5)) : R.end; }
