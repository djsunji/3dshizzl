// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 km, x nach Osten, z nach Süden, y nach oben; Höhen EX-fach überhöht, damit die Flächen Abstand haben.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, EX = 4;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const sstep = (a, b, v) => { const u = clamp((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const fmt = n => Math.round(n).toLocaleString('en-US'), f10 = n => fmt(Math.round(n / 10) * 10), f100 = n => fmt(Math.round(n / 100) * 100);
const r3 = v => String(((Math.round(v) % 360) + 360) % 360 || 360).padStart(3, '0');
const COARSE = matchMedia('(pointer: coarse)').matches;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const Y = ft => ft * FTM / 1000 * EX;             // ft → Bild
const hY = (x, z) => hM(x, z) / 1000 * EX;       // Gelände → Bild

/* ---------- Zustand ---------- */
const S = {
  view: 'over', play: true, rate: 10, labels: true, t: 0, from: 0, quiz: null,
  mode: 'cruise',                                 // cruise (W12), climb (W12, steigt), dep (Druckverlust), direct (LOM – RHO), w47
  alt: 13000, fl: false, qnh: 1013, dT: 0, ws: 0, grad: 250, hold: false, at: 30, use: 'route',
  L: '',                                          // sichtbare Flächen: moca mea mora grid msa (durch Leerzeichen getrennt)
  sel: '',                                        // gewähltes Stück: s:W12:2, c:46:8, m:ALB:1
  tune: '', taws: false, cloud: false, fly: true,
  ac: { x: 0, z: 0, ind: 0, ft: 0, g: 0, hdg: 170, bank: 0, i: 0, d: 0, ph: '', vs: 0 },
};
const has = k => (' ' + S.L + ' ').includes(' ' + k + ' ');
let FL = null, FL_KEY = '';
const flHooks = [];
const VNM = 420 / 3600;                          // NM je Sekunde
function flight() {
  const k = [S.mode, S.alt, S.fl, S.qnh, S.dT, S.ws, S.grad, S.hold, S.at, S.use].join('|');
  if (k !== FL_KEY) { FL_KEY = k; FL = fly({ mode: S.mode, alt: S.alt, fl: S.fl, qnh: S.qnh, dT: S.dT, ws: S.ws, grad: S.grad, hold: S.hold, at: S.at, use: S.use }); flHooks.forEach(f => f(FL)); dirty = true; }
  return FL;
}
const flEnd = () => (FL.n - 1) * DS / VNM;
function acAt(t) {
  const R = FL, f = clamp(t * VNM / DS, 0, R.n - 1), i = Math.max(0, Math.min(R.n - 2, Math.floor(f))), u = f - i, m = A => lerp(A[i], A[i + 1], u);
  return { x: m(R.X), z: m(R.Z), ind: m(R.IND), ft: m(R.TRUE), g: m(R.G), d: m(R.D), hdg: R.HDG[i] + w180(R.HDG[i + 1] - R.HDG[i]) * u, bank: m(R.BANK), ph: R.PH[i], seg: R.SEG[i], i, vs: (R.IND[i + 1] - R.IND[i]) / DS * VNM * 60 };
}
// Zeit, zu der der Flug den Punkt d (NM auf der Strecke) erreicht
function tAt(d) { let i = 0; while (i < FL.n - 1 && FL.D[i] < d) i++; return i * DS / VNM; }
// Auswahl auflösen: höchster Punkt, Höhe der Fläche, Umriss
function selInfo(k) {
  if (!k) return null; const p = k.split(':');
  if (p[0] === 's') { const s = RT[p[1]].seg[+p[2]], w = p[3] === '10'; return { k: 's', s, wide: w, hi: w ? s.lo : s.hi, alt: w ? s.mora : s.moca, name: s.a.id + ' – ' + s.b.id }; }
  if (p[0] === 'c') { const c = CELLS.find(q => q.la === +p[1] && q.lo === +p[2]); return { k: 'c', c, hi: c.hi, alt: c.alt, name: `Grid ${c.la}°N ${c.lo}°E` }; }
  const m = MSA[p[1]][+p[2]]; return { k: 'm', m, hi: m.hi, alt: m.alt, name: 'MSA ' + p[1] };
}
