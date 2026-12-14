// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 km waagrecht; Höhen doppelt so hoch gezeichnet (EX = 2), y nach oben. Der Wind weht nach +x:
// links (−x) das Tessin im Süden, bei x = 0 der Alpenkamm, rechts (+x) das Mittelland mit Zürich im Norden.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const ftS = n => fmt(Math.round(n / 50) * 50) + ' ft';
const tC1 = c => (c < -0.05 ? '−' : '') + Math.abs(c).toFixed(1) + ' °C';
const tC = c => (Math.round(c) < 0 ? '−' : '') + Math.abs(Math.round(c)) + ' °C';
const lr = v => (v < -0.005 ? '−' : '') + Math.abs(v).toFixed(1) + ' °C/1000 ft';
const sgnC = d => (d > 0.05 ? '+' : d < -0.05 ? '−' : '±') + Math.abs(d).toFixed(1) + ' °C';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Massstab ---------- */
const EX = 2;                                   // Höhen doppelt
const Y = ft => ft * 0.0003048 * EX;            // ft → Bild
const FTof = y => y / (0.0003048 * EX);         // Bild → ft
// Gelände entlang des Wegs: Tessin 1,000 ft, Kamm 10,000 ft, Mittelland 1,500 ft
const GEO = { xa: -24, xb: 24, xc: 0, south: 1000, crest: 10000, north: 1500, xTh: 15, zTh: 3 };

/* ---------- Zustand ---------- */
const S = {
  mode: 'oro', play: true, t: 0, view: 'all', labels: true, board: true,
  // Luftpaket: Temperatur und Taupunkt am Start (Tessin bei «Over the Alps», Zürich bei «Thermal»), Erwärmung durch die Sonne
  T0: 20, Td0: 12, heat: 2,
  // Umgebung: Gradient der unteren Schicht (bis top), Inversion
  elr: 1.98, top: 18000, inv: 'off', invBase: 6000, invDepth: 1000, invDT: 4,
  // Auslenkung: Starthöhe, trocken oder in der Wolke (gesättigt)
  h1: 6000, pSat: false, pDir: 1,
  // Wolkenarten
  genus: 'cu',
};
// Abläufe mit Zeitleiste (Dauer in s)
const RUNS = { oro: 26, conv: 22, push: 30 };
