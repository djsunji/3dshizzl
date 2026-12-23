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
const CREF = '#3b82f6', CVAR = '#f59e0b', CBAD = '#ff4d6d', CGRN = '#22c55e';   // Bezug blau, umlaufendes Signal bernstein, Echo rot

/* ---------- Zustand ---------- */
// scn: Flug oder fester Ort (siehe place in 05-rechnen.js); type: cvor oder dvor; fld: Fläche um die Station (none, ref, var, both, phase,
// los); body: Feldstärke als Körper; cone: Kegel; rad: Radiale; waves: Wellen des bewegten Senders; aux: zweite Anzeige (none, scope, spec, err, dop)
const DEF = {
  scn: 'orbit', rate: 6, play: true, type: 'cvor',
  onm: 5, obrg: 40, oft: 8000, pbrg: 60, pnm: 6, pft: 6000, phdg: 0, spot: 0, t0: 0,
  fld: 'both', body: false, cone: false, rad: true, north: false, waves: false, dia: RING_D,
  obst: 'none', rpm: 0, fault: false, mon: true, vot: false, obs: 60, obsAuto: false, crs: false,
  aux: 'none', spin: 1, hold: '', clouds: true, low: false, ceil: 1500, inst: true, losFt: 5500,
};
const S = Object.assign({ view: 'over', labels: true, night: false, t: 0, quiz: null, meas: null, ac: null }, DEF);
const env = () => ({ type: S.type, obst: S.obst, rpm: S.rpm, fault: S.fault, mon: S.mon, vot: S.vot });
const isFlight = () => S.scn !== 'probe' && S.scn !== 'vot';
// Lauf der 30-Hz-Schwingung im Bild: eine Umdrehung in 6 s statt in 1/30 s
let WT = 0;
