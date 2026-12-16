// Rechenkern ohne Bild: Ionosphäre bei Tag und Nacht, Strahlen der Raumwelle (Spiegelung an der scheinbaren Höhe
// auf der runden Erde), Sprungdistanz, tote Zone, MUF und LUF, Bodenwelle, VHF-Sichtweite. Läuft auch mit node (../pruefen.js).
// Längen in km, Frequenzen in MHz, Winkel im Bogenmass. dayK: 1 = Tag, 0 = Nacht (dazwischen Übergang).
const DEG = Math.PI / 180, R_E = 6371, NM = 1.852, FT = 0.0003048, C_KMS = 299792.458;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, k) => a + (b - a) * k;

/* ---------- Schichten ---------- */
// Lehrbuchwerte (Winter, mittlere Sonnenaktivität): h = scheinbare Spiegelhöhe, fc = kritische Frequenz (senkrechter Einfall).
// D nur am Tag (dämpft, spiegelt nicht). E am Tag 3 MHz, nachts fast weg. F1 und F2 am Tag getrennt, nachts eine F-Schicht, höher, schwächer.
function layers(dayK) {
  const k = clamp(dayK, 0, 1);
  return [
    { id: 'D', lo: 50, hi: 90, h: 75, fc: 0, on: k * k, absorb: true },
    { id: 'E', lo: 90, hi: 140, h: 110, fc: mix(0.5, 2.6, k), on: mix(0.3, 1, k) },
    { id: 'F1', lo: 160, hi: 230, h: 200, fc: 4.0, on: k, gone: k < 0.5 },
    { id: 'F2', lo: mix(250, 230, k), hi: mix(450, 400, k), h: mix(350, 300, k), fc: mix(5, 9, k), on: 1 },
  ];
}
// Einfallswinkel (zum Lot) in der Höhe h für einen Strahl mit Erhebung beta am Boden; Bogen am Boden bis dorthin
const incAt = (beta, h) => Math.asin(clamp(R_E * Math.cos(beta) / (R_E + h), -1, 1));
const arcTo = (beta, h) => Math.PI / 2 - beta - incAt(beta, h);
const hopKm = (beta, h) => 2 * R_E * arcTo(beta, h);
// Dämpfung in der D-Schicht für einen Sprung (hinauf und hinunter); 1 = ganz geschluckt
const F_D = 2.2;
function absorb(f, beta, dayK) { const d = clamp(dayK, 0, 1) ** 2; if (d <= 0) return 0; /* D baut sich schnell ab */ return d * 2 * (F_D / f) * (F_D / f) / Math.cos(incAt(beta, 75)); }

// Ein Strahl: an welcher Schicht wird er gespiegelt, wie weit kommt er, wie viel bleibt übrig?
function ray(f, beta, dayK) {
  const L = layers(dayK), a = absorb(f, beta, dayK);
  for (const l of L) {
    if (l.absorb || l.gone || l.fc <= 0) continue;
    if (f <= l.fc / Math.cos(incAt(beta, l.h))) return { kind: a >= 1 ? 'absorbed' : 'reflected', layer: l.id, h: l.h, hop: hopKm(beta, l.h), a: Math.min(1, a) };
  }
  return { kind: a >= 1 ? 'absorbed' : 'escaped', layer: null, h: 0, hop: 0, a: Math.min(1, a) };
}

// Ganze Ausbreitung für eine Frequenz: Bodenwelle, Sprungdistanz, Bereich der Raumwelle, tote Zone
function groundKm(f, land) { return 1300 * Math.pow(0.3 / f, 0.62) * (land ? 0.35 : 1); }
function propagate(f, dayK, land) {
  const g = groundKm(f, land); let skip = Infinity, far = 0, skipBeta = null, skipLayer = null, nRef = 0, nEsc = 0, nAbs = 0;
  const spans = {}; // je Schicht der Bereich der Landepunkte eines Sprungs
  for (let b = 0.2; b <= 89.9; b += 0.1) {
    const r = ray(f, b * DEG, dayK);
    if (r.kind === 'reflected') {
      nRef++; const s = spans[r.layer] || (spans[r.layer] = [Infinity, 0]); s[0] = Math.min(s[0], r.hop); s[1] = Math.max(s[1], r.hop);
      if (r.hop < skip) { skip = r.hop; skipBeta = b; skipLayer = r.layer; } far = Math.max(far, r.hop);
    } else if (r.kind === 'escaped') nEsc++; else nAbs++;
  }
  const sky = isFinite(skip);
  const dead = sky && skip > g ? [g, skip] : null;
  return { f, dayK, land: !!land, ground: g, sky, skip: sky ? skip : null, far: sky ? far : null, skipBeta, skipLayer, dead, spans, nRef, nEsc, nAbs };
}
// Empfang in der Entfernung d (km): Bodenwelle, Raumwelle mit n Sprüngen (bis 3) oder tote Zone
function reception(P, d) {
  if (d <= P.ground) return { how: 'ground' };
  for (let n = 1; n <= 3; n++) for (const id in P.spans) { const s = P.spans[id]; if (d >= n * s[0] - 1 && d <= n * s[1] + 1) return { how: 'sky', hops: n, layer: id }; }
  if (P.dead && d < P.skip) return { how: 'dead' };
  return { how: P.sky ? 'beyond' : 'none' };
}
// Höchste brauchbare Frequenz (MUF) für einen Sprung über d km an der F-Schicht; tiefste (LUF) wegen der D-Schicht
function betaFor(d, h) { // Erhebung, die über h in d km landet (Bisektion; hopKm fällt mit beta)
  if (d >= hopKm(0, h)) return null; let a = 0, b = Math.PI / 2;
  for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (hopKm(m, h) > d) a = m; else b = m; }
  return (a + b) / 2;
}
function muf(d, dayK) { const F = layers(dayK)[3], b = betaFor(d, F.h); return b === null ? null : F.fc / Math.cos(incAt(b, F.h)); }
function luf(d, dayK) { if (dayK <= 0) return 0; const b = betaFor(d, layers(dayK)[3].h); if (b === null) return null; return F_D * Math.sqrt(2 * clamp(dayK, 0, 1) ** 2 / Math.cos(incAt(b, 75))); }

/* ---------- VHF: Sicht ---------- */
const vhfNm = (ft1, ft2) => 1.23 * (Math.sqrt(Math.max(0, ft1)) + Math.sqrt(Math.max(0, ft2)));
// Höhe (km) der geraden Linie zwischen zwei Punkten über der runden Erde, an der Stelle u (0..1)
// Die Luft biegt VHF leicht zur Erde: gerechnet wird wie üblich mit 4/3 des Erdradius (daher 1.23 statt 1.06 × √h)
const R_EFF = R_E * 4 / 3;
function losPoint(d, h1, h2, u) { // d km am Boden, h1 h2 in km
  const a = d / R_EFF, p1 = [0, R_EFF + h1], p2 = [(R_EFF + h2) * Math.sin(a), (R_EFF + h2) * Math.cos(a)];
  const x = mix(p1[0], p2[0], u), y = mix(p1[1], p2[1], u);
  return { s: Math.atan2(x, y) * R_EFF, h: Math.hypot(x, y) - R_EFF };
}
const horizonKm = hft => 1.23 * Math.sqrt(Math.max(0, hft)) * NM; // Funkhorizont einer Antenne
const lambdaM = f => C_KMS / 1000 / f; // Wellenlänge in m für f in MHz (300 / f)
const BANDS = [
  { id: 'VLF', lo: 0.003, hi: 0.03 }, { id: 'LF', lo: 0.03, hi: 0.3 }, { id: 'MF', lo: 0.3, hi: 3 }, { id: 'HF', lo: 3, hi: 30 },
  { id: 'VHF', lo: 30, hi: 300 }, { id: 'UHF', lo: 300, hi: 3000 }, { id: 'SHF', lo: 3000, hi: 30000 }];
const bandOf = f => (BANDS.find(b => f >= b.lo && f < b.hi) || BANDS[BANDS.length - 1]).id;
