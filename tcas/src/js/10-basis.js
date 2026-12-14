// Grundlagen: Hilfen, Gelände, die Lagen (TCAS-Begegnung, Berg voraus, Anflug und Start in Zürich) und der Zustand.
// Koordinaten wie im Luftraum- und Radar-Modell: x = Ost, n = Nord in km ab dem Flugplatzbezugspunkt LSZH (LV95 2683650 / 1256970),
// Höhen h in km über Meer. Im Bild: X = x, Z = -n, Y = h × EX (Höhen fest 2-fach wie im Radar-Modell; 4-fach war Dejan zu steil, 13.12.2026).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const Z = window.ZH;
if (!Z) { fail('The terrain data could not be loaded. Please reload the page.'); throw new Error('zh-data.js missing'); }
const DEG = Math.PI / 180, FT = 0.0003048, NM = 1.852, KT = NM / 3600, FPM = FT / 60, G0 = 0.00980665; // G0 in km/s²
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const fmt = n => Math.round(n).toLocaleString('en-US');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1);
const ftOf = km => km / FT;
const ft = f => f * FT;
const lvl = km => { const f = ftOf(km); return f >= 10000 ? 'FL' + String(Math.round(f / 100)).padStart(3, '0') : fmt(Math.round(f / 10) * 10) + ' ft'; };
const fpmOf = v => v / FPM;
const EX = 2;
let dirty = true;
const Y = h => h * EX;

/* ---------- Gelände (Meter, 250-m-Raster, Zeilen Nord → Süd) ---------- */
const TER = Z.ter, NX = TER.nx, NY = TER.ny, ST = TER.step, X0 = TER.x0, N1 = TER.n1, X1 = X0 + (NX - 1) * ST, N0 = N1 - (NY - 1) * ST;
const HM = (() => { const b = atob(TER.data), a = new Float32Array(b.length >> 1); for (let i = 0; i < a.length; i++) a[i] = (b.charCodeAt(2 * i) | b.charCodeAt(2 * i + 1) << 8) / 10; return a; })();
function terrM(x, n) {
  const fi = Math.min(NX - 1.0001, Math.max(0, (x - X0) / ST)), fj = Math.min(NY - 1.0001, Math.max(0, (N1 - n) / ST));
  const i = fi | 0, j = fj | 0, u = fi - i, v = fj - j, k = j * NX + i;
  return (HM[k] * (1 - u) + HM[k + 1] * u) * (1 - v) + (HM[k + NX] * (1 - u) + HM[k + NX + 1] * u) * v;
}
const terrKm = (x, n) => terrM(x, n) * 0.001;
// Pisten in Zürich (Enden aus OurAirports, km ab dem Bezugspunkt): 10/28, 14/32, 16/34
const RWY = { r28: [1.6, -0.9, -0.88, -0.65], r14: [-1.09, 2.05, 1.15, -0.38], r16: [-1.0, 1.21, 0.57, -2.15] };
const SAENTIS = { x: 60.3, n: -21.7, m: 2502 }; // Gipfel im 250-m-Raster etwa 2400 m

/* ---------- TCAS II 7.1: Empfindlichkeitsstufen (FAA, Introduction to TCAS II Version 7.1, Tabelle 3) ---------- */
// [Stufe, Tau TA s, Tau RA s, DMOD TA NM, DMOD RA NM, ZTHR TA ft, ZTHR RA ft, ALIM ft]
const SLT = [
  [2, 20, 0, 0.30, 0, 850, 0, 0],
  [3, 25, 15, 0.33, 0.20, 850, 600, 300],
  [4, 30, 20, 0.48, 0.35, 850, 600, 300],
  [5, 40, 25, 0.75, 0.55, 850, 600, 350],
  [6, 45, 30, 1.00, 0.80, 850, 600, 400],
  [7, 48, 35, 1.30, 1.10, 850, 700, 600],
];
function slOf(hFt, aglFt) {
  if (aglFt < 1000) return SLT[0];
  if (aglFt < 2350) return SLT[1];
  return hFt < 5000 ? SLT[2] : hFt < 10000 ? SLT[3] : hFt < 20000 ? SLT[4] : SLT[5];
}

/* ---------- Die Begegnung: Gegenverkehr auf gleicher Höhe über dem Zürcher Oberland ---------- */
// Unsere E195-E2 fliegt nach Osten auf 7000 ft, der andere kommt von Osten auf derselben Höhe, 0.15 NM seitlich versetzt.
// Am nächsten kommen sie sich nach tC Sekunden (CPA). Tau hängt von der Annäherung ab: gleiche Sekunden, andere Abstände.
const ENC = { x: 17, n: -8, h: ft(7000), off: 0.15 * NM, tC: 50, T: 92, kt: 280 };
const INTR = {
  a320: { name: 'Airbus A320neo', short: 'A320', kind: 'jet', kt: 280, xp: 'Mode S', alt: true, tcas: true, c: '#2f6fe4' },
  c172c: { name: 'Cessna 172', short: 'Cessna', kind: 'cessna', kt: 110, xp: 'Mode C', alt: true, tcas: false, c: '#e8590c' },
  c172a: { name: 'Cessna 172', short: 'Cessna', kind: 'cessna', kt: 110, xp: 'Mode A', alt: false, tcas: false, c: '#e8590c' },
  glider: { name: 'Glider', short: 'Glider', kind: 'glider', kt: 60, xp: null, alt: false, tcas: false, c: '#6b7c8f' },
};

/* ---------- Berg voraus: Sinkflug in den Wolken gegen den Säntis ---------- */
// Die Besatzung glaubt, der Säntis liege schon hinter ihr, und sinkt auf 6000 ft. Kurs gerade auf den Nordgrat des Säntis.
const MTN = { x: 49.3, n: -16.2, hd: 115, kt: 250, h0: ft(8000), hL: ft(6000), vs: -1500, T: 100 };

/* ---------- Anflug und Start in Zürich: Grund-GPWS Mode 1, 3, 4, 5 ---------- */
const GPWS = { sink: 'Mode 1', dontsink: 'Mode 3', gear: 'Mode 4', gs: 'Mode 5' };

/* ---------- Zustand ---------- */
const S = {
  play: true, t: 0, sc: 'tcas', intr: 'a320', resp: 'follow', mtn: 'now', gv: 'gs',
  labels: true, paths: true, vol: true, taws: false, env: true, speak: false,
  view: 'all', notes: {},
};
let RUN = null; // die gerechnete Lage, siehe 40-tcas.js und 45-gpws.js
