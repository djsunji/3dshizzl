// Grundlagen: Hilfen, Gelände, die Verfahren in Zürich (Funkfeuer, Wegpunkte, Pisten), Schutzbereiche und der Zustand.
// Koordinaten wie im Luftraum- und TCAS-Modell: x = Ost, n = Nord in km ab dem Flugplatzbezugspunkt LSZH (LV95 2683650 / 1256970),
// Höhen h in km über Meer. Im Bild: X = x, Z = -n, Y = h × EX (Höhen 3-fach, damit Hindernisfreiheit und Gleitweg zu sehen sind).
// Die Verfahren sind erfunden (Namen, Lage, Höhen); Pisten und Gelände sind echt.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const Z = window.ZH;
if (!Z) { fail('The terrain data could not be loaded. Please reload the page.'); throw new Error('zh-data.js missing'); }
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const fmt = n => Math.round(n).toLocaleString('en-US');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1);
const ftTxt = km => fmt(Math.round(ftOf(km) / 10) * 10) + ' ft';
const altTxt = km => { const f = ftOf(km); return f >= 10050 ? 'FL' + String(Math.round(f / 100)).padStart(3, '0') : fmt(Math.round(f / 100) * 100) + ' ft'; };
const mmss = s => { s = Math.max(0, Math.floor(s + 1e-6)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const EX = 3;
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
const inData = (x, n) => x >= X0 && x <= X1 && n >= N0 && n <= N1;

/* ---------- Pisten (Enden aus OurAirports, km ab dem Bezugspunkt) ---------- */
function rwyOf(a, b, id) {
  const dx = b[0] - a[0], dn = b[1] - a[1], L = Math.hypot(dx, dn);
  return { id, x: a[0], n: a[1], x1: b[0], n1: b[1], ux: dx / L, un: dn / L, c: Math.atan2(dx, dn), L, e: terrKm(a[0], a[1]), e1: terrKm(b[0], b[1]) };
}
const R14 = rwyOf([-1.09, 2.05], [1.15, -0.38], '14'); // Landung auf 14, Anflug von Nordwesten
const R28 = rwyOf([1.6, -0.9], [-0.88, -0.65], '28'); // Start auf 28 nach Westen; Pistenende (DER) bei x1/n1
const RWYS = [[1.6, -0.9, -0.88, -0.65], [-1.09, 2.05, 1.15, -0.38], [-1.0, 1.21, 0.57, -2.15]];
const at14 = d => [R14.x - R14.ux * d, R14.n - R14.un * d]; // d km vor der Schwelle 14 auf der verlängerten Achse

/* ---------- Funkfeuer und Wegpunkte (erfunden) ---------- */
const GP = 3 * DEG, TCH = ft(50);
const gpH = d => R14.e + TCH + d * Math.tan(GP); // Höhe auf dem Gleitweg d km vor der Schwelle
const H_FAP = ft(4000), D_FAP = (H_FAP - R14.e - TCH) / Math.tan(GP), D_IF = D_FAP + 6 * NM;
const C_INI = R14.c + 85 * DEG; // Anfangsanflug: von RDY nach ROSEL, 85° zum Endanflugkurs
const FIX = {};
function fix(id, x, n, o) { FIX[id] = Object.assign({ id, x, n }, o); return FIX[id]; }
{ const [x, n] = at14(D_IF); fix('ROSEL', x, n, { kind: 'wpt', role: 'IF' });
  fix('RDY', x - Math.sin(C_INI) * 11 * NM, n - Math.cos(C_INI) * 11 * NM, { kind: 'vor', role: 'IAF', name: 'RDY VOR/DME', freq: '113.75' }); }
{ const [x, n] = at14(D_FAP); fix('FAP', x, n, { kind: 'faf', role: 'FAP' }); }
fix('THR', R14.x, R14.n, { kind: 'thr' });
fix('KOPIT', 32, 31, { kind: 'wpt' });
fix('LUNOR', 66, 24, { kind: 'wpt' });
fix('TOLVA', -24, -21.5, { kind: 'wpt' });
fix('DER', R28.x1, R28.n1, { kind: 'der' });
const HOLD = { fix: FIX.RDY, inb: C_INI, alt: ft(7000), ias: 220 }; // Warteschleife über RDY, Anflugkurs = Anfangsanflug

/* ---------- Schutzbereiche: höchstes Gelände plus Hindernisfreiheit ---------- */
// Mittellinie P (Liste [x, n]); Breite halbe Hauptzone hp(u) und ganzer Bereich ht(u) in km, u = 0 … 1 entlang der Linie.
// In der Hauptzone gilt die ganze Hindernisfreiheit (moc), in der Nebenzone nimmt sie bis zum Rand auf null ab.
// Ergebnis: die tiefste Höhe, die überall reicht (km), und das massgebende Gelände.
function lineLen(P) { let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return L; }
function alongLine(P, cb, step) {
  const L = lineLen(P); let s = 0;
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1e-9) continue;
    const ux = (b[0] - a[0]) / l, un = (b[1] - a[1]) / l;
    for (let q = 0; q < l; q += step) cb(a[0] + ux * q, a[1] + un * q, ux, un, (s + q) / L, s + q);
    s += l;
  }
  const b = P[P.length - 1], a = P[P.length - 2], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  cb(b[0], b[1], (b[0] - a[0]) / l, (b[1] - a[1]) / l, 1, L);
}
function areaMin(P, hp, ht, moc) {
  let req = 0, at = null;
  alongLine(P, (x, n, ux, un, u) => {
    const p = hp(u), t = ht(u);
    for (let y = -t; y <= t + 1e-6; y += 0.25) {
      const X = x + un * y, N = n - ux * y; if (!inData(X, N)) continue;
      const g = terrKm(X, N), ay = Math.abs(y), f = ay <= p ? 1 : Math.max(0, 1 - (ay - p) / (t - p)), r = g + moc * f;
      if (r > req) { req = r; at = { x: X, n: N, h: g, f }; }
    }
  }, 0.25);
  return { req, at };
}

/* ---------- Zustand ---------- */
const S = {
  play: true, t: 0, sc: 'hold', speed: 8,
  // Warteschleife: Kurs beim Ankommen, Rechts- oder Linkskurven, Wind, Windkorrektur, Höhe
  arr: 280, turn: 'R', wdir: 300, wkt: 0, corr: true, lvl: 'low',
  // Abflug und Ankunft: SID mit Kurve oder gerade hinaus, minimaler oder normaler Steiggradient
  dep: 'sid', climb: 'min',
  // Anflug: ILS oder LOC (Nichtpräzision mit CDFA), Piste in Sicht oder Durchstarten
  app: 'ils', vis: 'land',
  labels: true, paths: true, areas: true, msa: false, sectors: true,
  view: 'all', notes: {},
};
let RUN = null; // die gerechnete Lage, siehe 40-flug.js
