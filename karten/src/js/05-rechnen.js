// Rechnungen (auch mit node prüfbar): Grosskreis und Loxodrome auf der Kugel, Konvergenz und Konversionswinkel,
// die drei Projektionen (Mercator, Lambert mit zwei Standardparallelen, polarstereografisch) mit Hin- und Rückrechnung
// und dem Massstabsfaktor. Kugel mit Radius 1 (Karte in Erdradien), Winkel im Bogenmass, wo nicht anders gesagt.
const RAD = Math.PI / 180, R_NM = 3440.065;   // mittlerer Erdradius in NM (6371 km)
const wrap180 = d => ((d + 540) % 360) - 180;
const wrap360 = d => ((d % 360) + 360) % 360;

/* ---------- Punkte auf der Kugel ---------- */
// Einheitsvektor zu Breite und Länge in Grad: λ = 0 schaut nach +z (zur Kamera), Osten nach +x, Norden nach +y
function llVec(lat, lon) { const f = lat * RAD, l = lon * RAD; return [Math.cos(f) * Math.sin(l), Math.sin(f), Math.cos(f) * Math.cos(l)]; }
function vecLL(v) { const n = Math.hypot(v[0], v[1], v[2]); return [Math.asin(v[1] / n) / RAD, Math.atan2(v[0], v[2]) / RAD]; }

/* ---------- Grosskreis (orthodrome) ---------- */
// Entfernung (NM), Kurs am Start und am Ziel (° rechtweisend), Punkte entlang des Bogens
function greatCircle(a, b, n) {
  const f1 = a[0] * RAD, f2 = b[0] * RAD, dl = (b[1] - a[1]) * RAD;
  const c = Math.sin(f1) * Math.sin(f2) + Math.cos(f1) * Math.cos(f2) * Math.cos(dl);
  const d = Math.acos(Math.max(-1, Math.min(1, c)));
  const trk = (p, q, dl) => wrap360(Math.atan2(Math.sin(dl) * Math.cos(q), Math.cos(p) * Math.sin(q) - Math.sin(p) * Math.cos(q) * Math.cos(dl)) / RAD);
  const t0 = trk(f1, f2, dl), t1 = wrap360(trk(f2, f1, -dl) + 180);
  const A = llVec(a[0], a[1]), B = llVec(b[0], b[1]), pts = [];
  n = n || 96;
  for (let i = 0; i <= n; i++) {
    const u = i / n, s = Math.sin(d) || 1, ka = Math.sin((1 - u) * d) / s, kb = Math.sin(u * d) / s;
    const ll = vecLL([A[0] * ka + B[0] * kb, A[1] * ka + B[1] * kb, A[2] * ka + B[2] * kb]);
    if (pts.length) ll[1] = pts[pts.length - 1][1] + wrap180(ll[1] - pts[pts.length - 1][1]);   // ohne Sprung bei ±180°
    pts.push(ll);
  }
  return { nm: d * R_NM, ang: d, t0, t1, pts };
}
// Kurs an einem Punkt des Grosskreises (für das Flugzeug): vom Punkt i zum nächsten
function trackAt(p, q) {
  const f1 = p[0] * RAD, f2 = q[0] * RAD, dl = (q[1] - p[1]) * RAD;
  return wrap360(Math.atan2(Math.sin(dl) * Math.cos(f2), Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl)) / RAD);
}

/* ---------- Loxodrome (rhumb line) ---------- */
// Gleicher Kurs zu allen Meridianen: auf der Mercatorkarte eine Gerade. Entfernung (NM), Kurs, Punkte
const mercY = f => Math.log(Math.tan(Math.PI / 4 + f / 2));
function rhumbLine(a, b, n) {
  const f1 = a[0] * RAD, f2 = b[0] * RAD, dl = wrap180(b[1] - a[1]) * RAD, dpsi = mercY(f2) - mercY(f1);
  const q = Math.abs(dpsi) > 1e-9 ? (f2 - f1) / dpsi : Math.cos(f1);
  const tc = wrap360(Math.atan2(dl, dpsi) / RAD), nm = Math.hypot(f2 - f1, q * dl) * R_NM;
  const pts = []; n = n || 96;
  for (let i = 0; i <= n; i++) {
    const u = i / n, y = mercY(f1) + dpsi * u, lat = (2 * Math.atan(Math.exp(y)) - Math.PI / 2) / RAD;
    pts.push([Math.abs(dpsi) > 1e-9 ? lat : a[0] + (b[0] - a[0]) * u, a[1] + dl / RAD * u]);
  }
  return { nm, t: tc, pts };
}

/* ---------- Konvergenz ---------- */
// Erdkonvergenz zwischen zwei Meridianen: Δλ · sin(mittlere Breite); Konversionswinkel: die Hälfte davon
function convergency(a, b) {
  const dl = wrap180(b[1] - a[1]), fm = (a[0] + b[0]) / 2, ec = Math.abs(dl) * Math.sin(fm * RAD);
  return { dl, fm, earth: ec, ca: ec / 2 };
}

/* ---------- Projektionen ---------- */
// xy(lat, lon) → [X, Y] in Erdradien, Norden nach oben; inv(X, Y) → [lat, lon]; k(lat) Massstabsfaktor (1 = längentreu);
// n: Kegelkonstante (Kartenkonvergenz = n · Δλ); lat0/lat1: dargestellte Breiten
function makeProj(kind, s1, s2) {
  if (kind === 'merc') {
    return { kind, n: 0, lat0: -80, lat1: 80, std: [0],
      xy: (lat, lon) => [lon * RAD, mercY(lat * RAD)],
      inv: (X, Y) => [(2 * Math.atan(Math.exp(Y)) - Math.PI / 2) / RAD, X / RAD],
      k: lat => 1 / Math.cos(lat * RAD) };
  }
  if (kind === 'lamb') {
    // Lambert konform mit zwei Standardparallelen: n = sin(φ0), φ0 = Bezugsbreite (parallel of origin)
    const f1 = s1 * RAD, f2 = s2 * RAD, tq = f => Math.tan(Math.PI / 4 + f / 2);
    const n = Math.abs(f2 - f1) < 1e-6 ? Math.sin(f1) : Math.log(Math.cos(f1) / Math.cos(f2)) / Math.log(tq(f2) / tq(f1));
    const F = Math.cos(f1) * Math.pow(tq(f1), n) / n, rho = lat => F / Math.pow(tq(lat * RAD), n);
    return { kind, n, F, rho, lat0: 0, lat1: 90, std: [s1, s2], phi0: Math.asin(n) / RAD,
      xy: (lat, lon) => { const r = rho(lat), a = n * lon * RAD; return [r * Math.sin(a), -r * Math.cos(a)]; },
      inv: (X, Y) => { const r = Math.hypot(X, Y), a = Math.atan2(X, -Y); return [(2 * Math.atan(Math.pow(F / Math.max(r, 1e-12), 1 / n)) - Math.PI / 2) / RAD, a / n / RAD]; },
      k: lat => n * rho(lat) / Math.cos(lat * RAD) };
  }
  // polarstereografisch, Ebene berührt den Nordpol, Licht vom Südpol: r = 2 tan(Poldistanz / 2)
  return { kind: 'polar', n: 1, lat0: 10, lat1: 90, std: [90],
    xy: (lat, lon) => { const r = 2 * Math.tan((90 - lat) * RAD / 2), a = lon * RAD; return [r * Math.sin(a), -r * Math.cos(a)]; },
    inv: (X, Y) => [90 - 2 * Math.atan(Math.hypot(X, Y) / 2) / RAD, Math.atan2(X, -Y) / RAD],
    k: lat => 2 / (1 + Math.sin(lat * RAD)) };
}
// Breiten der Standardparallelen nach der Faustregel «ein Sechstel» für ein Kartenband von a bis b
const sixthRule = (a, b) => [a + (b - a) / 6, b - (b - a) / 6];
// Massstab 1 : m auf der Bezugsbreite wird anderswo 1 : m ÷ k
const scaleAt = (m, k) => m / k;

if (typeof module !== 'undefined') module.exports = { RAD, R_NM, wrap180, wrap360, llVec, vecLL, greatCircle, trackAt, rhumbLine, convergency, makeProj, mercY, sixthRule, scaleAt };
