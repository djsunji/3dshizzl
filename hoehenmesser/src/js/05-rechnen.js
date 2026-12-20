// Rechnungen (auch mit node prüfbar, siehe ../pruefen.js): ISA-Druckhöhe, die drei Einstellungen QFE, QNH und Standard,
// Übergangshöhe und Übergangsfläche, Fehler durch Druck und Temperatur, dazu das Gelände der Alpen von Zürich nach Turin
// (aus dem Modell «Driftdown», driftdown/src/js/05-rechnen.js).
// Einheiten: ft und hPa wie in der Prüfung. Druckhöhe nach ISA (Troposphäre), Temperaturfehler nach der Faustregel
// 4 % je 10 °C Abweichung von der ISA (ICAO PANS-OPS), gerechnet ab Meereshöhe bzw. ab dem Platz, von dem die Einstellung stammt.
const P0 = 1013.25, FT = 0.3048;

/* ---------- ISA: Druck und Druckhöhe ---------- */
// Druckhöhe (ft) zum Druck p (hPa) und umgekehrt
const paOf = p => 145442.16 * (1 - Math.pow(p / P0, 0.190263));
const pOf = h => P0 * Math.pow(1 - h / 145442.16, 1 / 0.190263);
// Höhenmesser mit Einstellung s (hPa) in der Druckhöhe pa zeigt pa − paOf(s); 1 hPa ≈ 27 ft in Bodennähe
const indOf = (pa, s) => pa - paOf(s);
const ftPerHpa = p => paOf(p - 0.5) - paOf(p + 0.5);
// QFE eines Platzes auf elev ft bei QNH q (QNH = QFE mit der ISA auf Meereshöhe umgerechnet)
const qfeOf = (q, elev) => pOf(paOf(q) + elev);
// Temperaturfehler: wahre Höhe über dem Bezug = angezeigte Höhe über dem Bezug × (1 + 0,4 % je °C Abweichung)
const trueOf = (ind, dev, ref) => (ref || 0) + (ind - (ref || 0)) * (1 + 0.004 * (dev || 0));
// Kältekorrektur für eine Mindesthöhe (ft) über dem Platz auf ref ft: was man dazuzählt
const coldCorr = (alt, dev, ref) => dev >= 0 ? 0 : (alt - (ref || 0)) * 0.004 * -dev;

/* ---------- Übergang ---------- */
// Übergangsfläche: im Modell die tiefste Flugfläche (in Schritten von 10), die rund 1,000 ft (mindestens 950 ft) über der Übergangshöhe liegt; so gilt FL80 in Zürich ab QNH 1012
const altOfFL = (fl, q) => fl * 100 - paOf(q);
function transLevel(q, ta) { for (let fl = 10; fl < 400; fl += 10) if (altOfFL(fl, q) >= ta + 950) return fl; return 400; }
const TA = 7000;
// tiefste brauchbare Flugfläche über einer Mindesthöhe (ft): erste Flugfläche (Schritte 10), deren Höhe darüber liegt
function lowestFL(minAlt, q) { for (let fl = 10; fl < 400; fl += 10) if (altOfFL(fl, q) >= minAlt) return fl; return 400; }

/* ---------- Gelände: ein Streifen der Alpen, frei erfunden ---------- */
// x: km entlang der Airway von Zürich (x = 0) nach Südwesten über die Alpen bis Turin (x = 270), z: km quer (+ = rechts der Flugrichtung).
// Mittelland 1,500 ft, Voralpen, lange Hochalpen mit Gipfeln bis etwa 14,500 ft (x 75 bis 210), Südhang, Poebene 1,000 ft.
const GEO = { x0: -22, x1: 292, z0: -52, z1: 52, zrh: { x: 0, z: 0, ft: 1416, n: 'Zürich' }, dest: { x: 270, z: 0, ft: 989, n: 'Turin' } };
function hash2(x, z) { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  const a = hash2(xi, zi), b = hash2(xi + 1, zi), c = hash2(xi, zi + 1), d = hash2(xi + 1, zi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, z, n) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < (n || 5); i++) { s += a * vnoise(x * f, z * f); f *= 2.03; a *= 0.5; } return s; }
const sm = (x, a, b) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
// Gebirgsanteil 0 … 1 und Grundhöhe (ft) entlang x
function mtnOf(x) { return sm(x, 22, 62) * (1 - sm(x, 212, 244)); }
function baseFt(x) {
  const crest = sm(x, 50, 92) * (1 - sm(x, 196, 232)), plain = sm(x, 214, 246);
  return 1500 * (1 - plain) + 950 * plain + 2600 * mtnOf(x) + 6600 * crest;
}
// Tal für die Ausweichroute (Polylinie in km): vom Punkt ESKAP über ein langes Tal nach Südwesten in die Poebene
const VALLEY = [[75, 0], [90, -16], [115, -28], [150, -32], [185, -28], [215, -17], [242, -6]];
function distPoly(P, x, z) {
  let best = 1e9;
  for (let i = 0; i < P.length - 1; i++) {
    const ax = P[i][0], az = P[i][1], bx = P[i + 1][0], bz = P[i + 1][1], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz;
    const u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2)), ex = ax + dx * u - x, ez = az + dz * u - z;
    best = Math.min(best, ex * ex + ez * ez);
  }
  return Math.sqrt(best);
}
const LAKES = [{ x: 22, z: 6, a: 13, b: 1.6, r: -0.35, ft: 1340, n: 'Lake Zürich' }, { x: 40, z: -14, a: 10, b: 1.5, r: 0.6, ft: 1420, n: 'Lake Lucerne' }, { x: 238, z: 24, a: 9, b: 1.3, r: 1.2, ft: 950, n: 'Lago Maggiore' }];
function lakeIn(L, x, z) { const c = Math.cos(L.r), s = Math.sin(L.r), dx = x - L.x, dz = z - L.z, u = (dx * c + dz * s) / L.a, v = (-dx * s + dz * c) / L.b; return u * u + v * v; }
function hFt(x, z) {
  const m = mtnOf(x), b = baseFt(x);
  const peaks = (fbm(x * 0.075 + 3.1, z * 0.075 - 1.7, 5) - 0.42) * 8200 * m;
  const ridges = (0.32 - Math.abs(fbm(x * 0.11 - 9, z * 0.11 + 4, 4) - 0.5)) * 3800 * m;
  const hills = (fbm(x * 0.2 + 11, z * 0.2 + 7, 4) - 0.5) * 700 * (1 - m);
  let h = b + peaks + ridges + hills;
  // Tal der Ausweichroute: Talboden 2,500 bis 4,500 ft, Flanken steigen bis 12 km Abstand
  const d = distPoly(VALLEY, x, z);
  if (d < 16 && x > 73 && x < 246) {
    const floor = 1800 + 2600 * sm(x, 78, 115) * (1 - sm(x, 190, 240)), cap = floor + (8800 - floor) * Math.pow(Math.min(1, d / 13), 1.4) + (fbm(x * 0.2, z * 0.2, 3) - 0.5) * 900;
    const w = 1 - sm(d, 12, 16); h = h * (1 - w) + Math.min(h, cap) * w;
  }
  for (const L of LAKES) { const q = lakeIn(L, x, z); if (q < 1) h = L.ft - 60; else if (q < 1.8) h = Math.min(h, L.ft + (q - 1) * 1600); }
  return Math.max(h, 450);
}

// Höhen einmal auf ein Gitter (0.5 km) rechnen; Korridor und Gelände lesen dann nur noch nach
const HG = { d: 0.5, nx: 0, nz: 0, h: null };
function hGrid(x, z) {
  if (!HG.h) { HG.nx = Math.round((GEO.x1 - GEO.x0) / HG.d) + 1; HG.nz = Math.round((GEO.z1 - GEO.z0) / HG.d) + 1; HG.h = new Float32Array(HG.nx * HG.nz); for (let j = 0; j < HG.nz; j++) for (let i = 0; i < HG.nx; i++) HG.h[j * HG.nx + i] = hFt(GEO.x0 + i * HG.d, GEO.z0 + j * HG.d); }
  const u = Math.max(0, Math.min(HG.nx - 1.001, (x - GEO.x0) / HG.d)), v = Math.max(0, Math.min(HG.nz - 1.001, (z - GEO.z0) / HG.d)), i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, H = HG.h, n = HG.nx;
  return (H[j * n + i] * (1 - fu) + H[j * n + i + 1] * fu) * (1 - fv) + (H[(j + 1) * n + i] * (1 - fu) + H[(j + 1) * n + i + 1] * fu) * fv;
}


/* ---------- Höhenmesser-Fehler über den Alpen ---------- */
// Strecke Zürich (x = 0) nach Süden bis x = 255. QNH von qN im Norden auf qS im Süden (Übergang x 40 … 200), Temperatur
// überall dev °C neben der ISA. Einstellung 'std' (Flugfläche), 'qzh' (QNH Zürich, nicht nachgeführt) oder 'loc' (QNH
// laufend nachgeführt). lvl = gewählte Flugfläche bzw. Höhe (ft). Zurück: Punkte alle 1 km mit wahrer Höhe und Gelände.
const QFIELD = (o, x) => o.qN + (o.qS - o.qN) * sm(x, 40, 200);
const ERX0 = -6, ERX1 = 255;
function terrTrack(x) { let m = 0; for (let z = -1.5; z <= 1.5; z += 0.75) m = Math.max(m, hGrid(x, z)); return m; }
function errFlight(o) {
  const pts = []; let minClr = 1e9, minAt = null, hit = null;
  for (let x = ERX0; x <= ERX1 + 1e-6; x += 1) {
    const q = QFIELD(o, x);
    const pa = o.set === 'std' ? o.lvl : o.set === 'qzh' ? o.lvl + paOf(o.qN) : o.lvl + paOf(q);
    const set = o.set === 'std' ? P0 : o.set === 'qzh' ? o.qN : q;
    const isa = pa - paOf(q), tru = trueOf(isa, o.dev, 0), terr = terrTrack(x), clr = tru - terr;
    pts.push({ x, q, pa, set, ind: indOf(pa, set), isa, tru, terr, clr });
    if (x >= 0 && clr < minClr) { minClr = clr; minAt = x; }
    if (hit == null && x >= 0 && clr < 0) hit = x;
  }
  return { pts, minClr, minAt, hit, o };
}

if (typeof module !== 'undefined') module.exports = { P0, paOf, pOf, indOf, ftPerHpa, qfeOf, trueOf, coldCorr, altOfFL, transLevel, TA, lowestFL, hGrid, hFt, GEO, LAKES, lakeIn, fbm, hash2, vnoise, QFIELD, errFlight, terrTrack, ERX0, ERX1 };
