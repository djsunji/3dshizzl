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
const CSIG = '#2f7fe6', CBRG = '#ff5fa2', CWNT = '#22c55e', CVAR = '#f59e0b', CBAD = '#ff4d6d', CWIND = '#38bdf8';   // Funkwelle, Peilung, gewünschter Weg, zweite Welle, Echo, Wind

/* ---------- Zustand ---------- */
// scn: Flug oder fester Ort (siehe place in 05-rechnen.js); ant: Peilantenne ring (Doppler) oder adc (Adcock); q: angezeigter Q-Code;
// tx: Sendetaste (auto: bei Flügen alle 20 s); arc: Winkel der vier Codes; cls: gezeichnete Genauigkeit; fix: Zahl der Peiler;
// aux: zweite Anzeige (none, ring, adc, hist, err); fld los: Funkschatten
const DEF = {
  scn: 'probe', rate: 12, play: true, ant: 'ring', q: 'qdm', tx: true, waves: true, arc: false, cls: '',
  pbrg: 87, pnm: 6, pft: 5500, phdg: 267, pbank: 0,
  hb: 87, hn: 10, hft: 5500, wd: 0, wk: 0, tout: 200, t0: 0, plan: false, rep: false,
  obst: 'none', oth: false, ob: 200, on: 6, oft: 8000, fix: 1, sense: true,
  fld: 'none', losFt: 5500, cone: false, rad: false, north: false,
  aux: 'none', hold: false, clouds: true, low: false, ceil: 900, inst: true,
};
const S = Object.assign({ view: 'over', labels: true, night: false, t: 0, quiz: null, game: null, ac: null }, DEF);
const isFlight = () => S.scn === 'low' || FLIGHTS.includes(S.scn);
const moving = () => isFlight() || S.scn === 'game';
// Umlauf der Abfrage im Bild: einmal rund um den Antennenkreis in 6 s
let WT = 0;
