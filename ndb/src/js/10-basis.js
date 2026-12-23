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
const CGW = '#3b82f6', CSKY = '#a855f7', CNDL = '#ff5fa2', CBAD = '#ff4d6d', CGRN = '#22c55e', CAMB = '#f59e0b';   // Bodenwelle blau, Raumwelle violett, Nadel rosa

/* ---------- Zustand ---------- */
// scn: Flug oder fester Ort (place in 05-rechnen.js), «reg» ist die Region an der Küste; tod: day, dusk, night; P: Leistung (W); site: Standort des
// NDB in der Region; oth: zweite Station; lt: Winkel des Prüfrahmens zur Station; sense: Hilfsantenne an; qe: Rumpffehler (Grad); aux: zweite Anzeige
const DEF = {
  scn: 'orbit', rate: 6, play: true, t0: 0, onm: 5, obrg: 100, oft: 8000, pbrg: 60, pnm: 4, pft: 6000, phdg: 0, pbank: 0, bk: 25,
  rbrg: 80, rnm: 60, rft: 9000, rhdg: 30, site: 'pin', tod: 'day', P: 400, oth: false, cov: true, sky: false, cst: false,
  waves: true, pat: false, cone: false, storm: false, echo: false, qe: 0, lt: 0, sense: false, comp: false, em: 'a2a', aux: 'none', clouds: true, low: false, ceil: 1500, inst: true,
};
const S = Object.assign({ view: 'over', labels: true, night: false, t: 0, quiz: null, find: null, ac: null }, DEF);
const isReg = () => S.scn === 'reg', isFlight = () => !['probe', 'reg'].includes(S.scn), failed = () => S.scn === 'out' && S.t >= TFAIL;
const env = () => ({ reg: isReg(), tod: S.tod, P: S.P, site: S.site, oth: S.oth, qe: S.qe, storm: S.storm, echo: S.echo, off: failed() });
const magB = b => w360(b - VARM(isReg()));                    // rechtweisend → missweisend am Flugzeug
let WT = 0;                                                  // Lauf der Wellen im Bild (s)
