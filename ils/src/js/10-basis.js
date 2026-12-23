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
const C90 = '#f59e0b', C150 = '#3b82f6';        // Farben der beiden Töne: 90 Hz bernstein, 150 Hz blau

/* ---------- Zustand ---------- */
// scn: Flug (ils, above, level, arc, back) oder probe (Messpunkt), user (selbst fliegen); fld: Felder im Raum (none, loc, gs, both);
// lob: Keulen (none, loc, locc, gs, gsc; c = CSB und SBO statt der Töne); wav: Wellen nahe der Antenne (csb, sbo)
const DEF = {
  scn: 'ils', rate: 4, play: true, from: ['go', 0],
  n: 20, clr: true, back: 0.002, h1: GH1, snow: 0, cat: 'I',
  fld: 'both', lob: 'none', wav: 'csb', path: true, cov: 'none', area: 'none', sens: true, graph: false, scope: false, bc: false,
  ob: 'none', at: 'loc', s: 0.65, mv: false, t0: 0, fault: null, shift: 0, disc: false, nm: 0,
  paz: 3, pel: 3, pnm: 6, clouds: true, low: false, ceil: 1500, inst: true,
};
const S = Object.assign({ view: 'over', labels: true, night: false, t: 0, evT: 0, quiz: null, ac: null, q: null }, DEF);
const env = () => ({ n: S.n, clr: S.clr, back: S.back, shift: 0, h1: S.h1, snow: S.snow, ob: null, locOn: true, gsOn: true });
let FL = null, FL_KEY = '';
const flHooks = [];
const isFlight = () => S.scn !== 'probe' && S.scn !== 'user';
function flight() {
  if (!isFlight()) return FL;
  const o = { env: env(), ob: S.ob, at: S.at, s: S.s, mv: S.mv, t0: S.t0, fault: S.fault, shift: S.shift, cat: S.cat, disc: S.disc, nm: S.nm }, k = S.scn + JSON.stringify(o);
  if (k !== FL_KEY) { FL_KEY = k; FL = fly(S.scn, o); flHooks.forEach(f => f(FL)); dirty = true; }
  return FL;
}
const flEnd = () => FL.end;
// Lage der Sonde: Winkel seitlich und in der Höhe, vom jeweiligen Sender aus; Entfernung ab Schwelle
function probePos() { const R = S.pnm * NMK + LOC_THR / 1000, a = S.paz * DEG, x = LOC.x + R * Math.cos(a), z = -R * Math.sin(a), d = Math.hypot(x - GS.x, z - GS.z); return { x, z, ft: THR_FT + d * Math.tan(S.pel * DEG) / FTK }; }
