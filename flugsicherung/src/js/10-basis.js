// Grundlagen: Hilfen, Massstab und Zustand. Lufträume, Flüge und Zuständigkeiten stehen in 05-rechnen.js.
// Zwei Szenen: die Karte (1 Einheit = 1 km, x Osten, z Süden, Höhen EX-fach) und der Flugplatz (Teile aus rollen/, 1 Einheit = 1 m).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, EX = 1.8;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const sstep = (a, b, v) => { const u = clamp((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const fmt = n => Math.round(n).toLocaleString('en-US'), f100 = n => fmt(Math.round(n / 100) * 100);
const COARSE = matchMedia('(pointer: coarse)').matches;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const Y = ft => ft * FTM / 1000 * EX;             // ft → Bild
// Nur fürs Bild leicht geglättet: die einzeln eingesetzten Gipfelpunkte stehen sonst wie Nadeln da. Gerechnet wird mit dem vollen Raster.
const HB = (() => {
  const nx = HG.nx, nz = HG.nz, A = new Float32Array(nx * nz), B = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) A[j * nx + i] = (HG.H[j * nx + Math.max(0, i - 1)] + 2 * HG.H[j * nx + i] + HG.H[j * nx + Math.min(nx - 1, i + 1)]) / 4;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) B[j * nx + i] = (A[Math.max(0, j - 1) * nx + i] + 2 * A[j * nx + i] + A[Math.min(nz - 1, j + 1) * nx + i]) / 4;
  return B;
})();
function hY(x, z) {                               // Gelände → Bild, passend zum gezeichneten Netz
  const f = clamp((x - HG.x0) / HG.d, 0, HG.nx - 1.001), g = clamp((z - HG.z0) / HG.d, 0, HG.nz - 1.001), i = Math.floor(f), j = Math.floor(g), k = j * HG.nx + i;
  return lerp(lerp(HB[k], HB[k + 1], f - i), lerp(HB[k + HG.nx], HB[k + HG.nx + 1], f - i), g - j) / 1000 * EX;
}
const TRANS = 7000;                              // ab hier zeigt das Bild Flugflächen
const alt = ft => ft >= TRANS ? 'FL' + String(Math.round(ft / 1000) * 10).padStart(3, '0') : f100(ft) + ' ft';

/* ---------- Zustand ---------- */
const S = {
  view: 'over', w: 'map', play: true, rate: 10, labels: true, t: 0, from: 0, to: 0, quiz: null,
  who: 'ifr',              // wem Kamera, Werte und Kette folgen: ifr (A321neo) oder vfr (Cessna 172)
  L: 'auto',               // Lufträume: auto = Raum der zuständigen Stelle hervorgehoben, sonst Liste von Gruppen (zctr ztma zcta …) oder ''
  hot: '',                 // einzeln hervorgehobene Gruppe
  dep: 'lvl', hold: false, // Übergabe Tower → Anflug; Mailand nimmt den Flug noch nicht an
  fir: false,              // FIR-Grenze und Tönung der beiden Gebiete
  tr: '',                  // Verkehr: app (Anflüge Zürich), acc (Überflüge), afis (Platzrunde Samedan)
  sect: 0,                 // Sektoren der Bezirkskontrolle: 1 oder 2
  fis: '',                 // Hinweise des Fluginformationsdienstes: wx, nav, bal, trf, all
  alr: 0,                  // Alarmdienst: 0 aus, 1 INCERFA, 2 ALERFA, 3 DETRESFA
  rb: false, clr: false,   // Strahl zur Stelle immer; Weg bis zur Freigabegrenze
  area: '', field: '',     // Flugplatz: Färbung man | mov | apr; Lage: '' | clear | car | atis
  ac: { x: 0, z: 0, ft: 0, hdg: 0, bank: 0, gs: 0, u: 0, air: false }, v: { x: 0, z: 0, ft: 0, hdg: 0 },
};
let FL = null, FL_KEY = ''; const flHooks = [];
function flight() { const k = S.dep + S.hold; if (k !== FL_KEY) { FL_KEY = k; FL = fly({ dep: S.dep, hold: S.hold }); flHooks.forEach(f => f(FL)); dirty = true; } return FL; }
const flEnd = () => FL.end;
// Lage des A321 zur Zeit t in der Karte (km, ft); am Boden steht er auf der Piste
function acAt(t) {
  const R = FL, f = clamp(t - TLIFT, 0, R.n - 1.001), i = Math.floor(f), u = f - i, m = A => lerp(A[i], A[i + 1], u);
  return { x: m(R.X), z: m(R.Z), ft: m(R.FT), hdg: R.HDG[i] + w180(R.HDG[i + 1] - R.HDG[i]) * u, bank: m(R.BANK), gs: t < TLIFT ? gndAt(t).v / 0.5144 : m(R.GS), air: t >= TLIFT && i < R.nTd, vs: (R.FT[i + 1] - R.FT[i]) * 60, i };
}
function gndAt(t) { const L = GROUND.L, f = clamp(t, 0, L.length - 1.001), i = Math.floor(f), a = L[i], b = L[i + 1]; return { m: a.m, s: a.m === b.m ? lerp(a.s, b.s, f - i) : b.s, v: lerp(a.v, b.v, f - i) }; }
