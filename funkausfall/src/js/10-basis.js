// Grundlagen: Hilfen, Massstab und Zustand. Flüge, Regeln und Lichtsignale stehen in 05-rechnen.js.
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
const altF = ft => ft >= TRANS ? 'FL' + String(Math.round(ft / 100)).padStart(3, '0') : f100(ft) + ' ft';

/* ---------- Zustand ---------- */
// Werte, die den Flug bestimmen (siehe fly in 05-rechnen.js)
const FK_ = ['sc', 'win', 'surv', 'eat', 'vec', 'dct', 'asg', 'pub'];
const S = {
  view: 'over', w: 'map', play: true, rate: 20, labels: true, t: 0, from: 0, to: 0, quiz: null, tt: 0, said: {},
  ...FDEF,
  imc: true,               // Wolken: Flug in IMC
  link: 'none',            // nach dem Ausfall: none (nichts geht), rx (Empfänger geht), tx (Sender geht)
  tr: '',                  // Versuch: ch (anderer Kanal), rel (über ein anderes Flugzeug), dl (Datenlink, Satellit)
  prot: false,             // geschützter Raum der Flugsicherung und umgeleiteter Verkehr
  filed: false,            // Weg des Flugplans gestrichelt zum Vergleich
  scn: '', night: false,   // Szene mit Lichtsignal am Flugplatz, Tag oder Nacht
  id: -99,                 // Zeit (tt), zu der IDENT gedrückt wurde
  ac: { x: 0, z: 0, ft: 0, hdg: 0, bank: 0, gs: 0 },
};
let FL = null, FL_KEY = ''; const flHooks = [];
function flight() { const o = {}; for (const k of FK_) o[k] = S[k]; const k = JSON.stringify(o); if (k !== FL_KEY) { FL_KEY = k; FL = fly(o); flHooks.forEach(f => f(FL)); dirty = true; } return FL; }
const flEnd = () => S.scn ? SCN[S.scn].end : FL.end;
function acAt(t) {
  const R = FL, f = clamp(t, 0, R.n - 1.001), i = Math.floor(f), u = f - i, m = A => lerp(A[i], A[i + 1], u);
  return { x: m(R.X), z: m(R.Z), ft: m(R.FT), hdg: R.HDG[i] + w180(R.HDG[i + 1] - R.HDG[i]) * u, bank: m(R.BANK), gs: m(R.GS), vs: (R.FT[i + 1] - R.FT[i]) * 60, ph: R.PH[i], i };
}
const lost = () => S.t >= FL.tF, own = () => S.sc === 'vfr' ? CES : OWN;
