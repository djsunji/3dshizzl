// Rechnung: Himmel, Höhe und Azimut, Kreise gleicher Höhe, Standlinien, Standort, Fehler, der Flug nach Hawaii. Läuft auch in Node (pruefen.js).
// Winkel in Grad, Strecken in NM, Zeit in Stunden seit 15. Januar 2027, 0000 UTC. Länge Ost positiv, Azimut rechtweisend.
const RAD = Math.PI / 180, mod = (a, n) => ((a % n) + n) % n, n360 = a => mod(a, 360), n180 = a => mod(a + 180, 360) - 180;
const sinD = a => Math.sin(a * RAD), cosD = a => Math.cos(a * RAD), tanD = a => Math.tan(a * RAD), asinD = x => Math.asin(Math.max(-1, Math.min(1, x))) / RAD, acosD = x => Math.acos(Math.max(-1, Math.min(1, x))) / RAD, atan2D = (y, x) => Math.atan2(y, x) / RAD;
const cl = (x, a, b) => Math.min(b, Math.max(a, x)), sm = (x, a, b) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
/* ---------- Himmel ---------- */
const JD0 = 2461420.5;                                            // 15.1.2027, 0000 UTC
const gst = t => n360(280.46061837 + 360.98564736629 * (JD0 + t / 24 - 2451545));      // GHA Aries
const ghaOf = (ra, t) => n360(gst(t) - ra), shaOf = ra => n360(360 - ra), lhaOf = (gha, lon) => n360(gha + lon);
const gpOf = (s, t) => [s[1], n180(s[0] - gst(t))];                // Bildpunkt: der Ort, über dem der Stern im Zenit steht
// Sonne, einfache Formel (Fehler unter 0.02°), als [Rektaszension, Deklination]
function sunEq(t) { const n = JD0 + t / 24 - 2451545, g = 357.529 + 0.98560028 * n, l = 280.459 + 0.98564736 * n + 1.915 * sinD(g) + 0.02 * sinD(2 * g), e = 23.4367; return [n360(atan2D(cosD(e) * sinD(l), cosD(l))), asinD(sinD(e) * sinD(l))]; }
// Höhe und Azimut eines Bildpunkts gp, gesehen von ll
function altAz(ll, gp) { const d = gp[1] - ll[1], s = sinD(ll[0]) * sinD(gp[0]) + cosD(ll[0]) * cosD(gp[0]) * cosD(d); return { h: asinD(s), z: n360(atan2D(cosD(gp[0]) * sinD(d), cosD(ll[0]) * sinD(gp[0]) - sinD(ll[0]) * cosD(gp[0]) * cosD(d))) }; }
/* ---------- Kugel ---------- */
const vOf = ll => [cosD(ll[0]) * cosD(ll[1]), sinD(ll[0]), -cosD(ll[0]) * sinD(ll[1])], llOf = v => [asinD(v[1] / Math.hypot(...v)), atan2D(-v[2], v[0])];
const distNM = (a, b) => (90 - altAz(a, b).h) * 60, brg = (a, b) => altAz(a, b).z;
function dest(ll, tc, nm) { const d = nm / 60, la = asinD(sinD(ll[0]) * cosD(d) + cosD(ll[0]) * sinD(d) * cosD(tc)); return [la, n180(ll[1] + atan2D(sinD(tc) * sinD(d) * cosD(ll[0]), cosD(d) - sinD(ll[0]) * sinD(la)))]; }
function slerp(a, b, u) { const p = vOf(a), q = vOf(b), w = Math.acos(cl(p[0] * q[0] + p[1] * q[1] + p[2] * q[2], -1, 1)); if (w < 1e-9) return a; const k = Math.sin((1 - u) * w) / Math.sin(w), m = Math.sin(u * w) / Math.sin(w); return llOf(p.map((x, i) => x * k + q[i] * m)); }
const circle = (c, nm, n) => Array.from({ length: (n || 180) + 1 }, (_, i) => dest(c, i * 360 / (n || 180), nm));
/* ---------- Berichtigungen der Höhe ---------- */
// Strahlenbrechung in Bogenminuten (Bennett), h: gemessene Höhe, ft: Flughöhe, nach Luftdruck und Temperatur der ISA
function refr(h, ft) { const m = (ft || 0) * 0.3048, T = 288.15 - 0.0065 * m, p = Math.pow(T / 288.15, 5.2559); return 1 / tanD(h + 7.31 / (h + 4.4)) * p * 283 / T; }
const coriolis = (gs, lat) => 0.02625 * gs * sinD(lat);            // NM nach rechts vom Kurs auf der Nordhalbkugel, Blasenhorizont
const accTilt = g => Math.atan(g) / RAD * 60;                     // Bogenminuten, um die das Lot bei g Querbeschleunigung kippt
const bankTilt = b => b;                                           // sauber geflogene Kurve: das scheinbare Lot kippt um die Querneigung
/* ---------- Standlinien in der Ebene um den angenommenen Ort: x Ost, y Nord in NM ---------- */
// Linie { z: Azimut, a: Versatz zum Stern hin }: x sin z + y cos z = a
const lineAt = (L, s) => [L.a * sinD(L.z) + s * cosD(L.z), L.a * cosD(L.z) - s * sinD(L.z)];
function cross(A, B) { const d = sinD(A.z) * cosD(B.z) - sinD(B.z) * cosD(A.z); return Math.abs(d) < 1e-6 ? null : [(A.a * cosD(B.z) - B.a * cosD(A.z)) / d, (sinD(A.z) * B.a - sinD(B.z) * A.a) / d]; }
// Punkt mit der kleinsten Quadratsumme der Abstände zu allen Linien
function fixOf(L) { let a = 0, b = 0, c = 0, p = 0, q = 0; for (const l of L) { const s = sinD(l.z), k = cosD(l.z); a += s * s; b += s * k; c += k * k; p += s * l.a; q += k * l.a; } const d = a * c - b * b; return d < 1e-6 ? null : [(p * c - q * b) / d, (a * q - b * p) / d]; }
const triOf = L => L.length < 3 ? [] : [cross(L[0], L[1]), cross(L[1], L[2]), cross(L[2], L[0])];
// Inkreis des Dreiecks: Mittelpunkt des Fehlerdreiecks
function inC(t) { const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), a = d(t[1], t[2]), b = d(t[2], t[0]), c = d(t[0], t[1]), s = a + b + c; return s < 1e-6 ? t[0] : [(a * t[0][0] + b * t[1][0] + c * t[2][0]) / s, (a * t[0][1] + b * t[1][1] + c * t[2][1]) / s]; }
// Uhr geht um s Sekunden vor: die Bildpunkte werden zu weit westlich gerechnet, der Standort liegt um 1′ je 4 s zu weit westlich
const watchShift = (s, lat) => -s / 4 * cosD(lat);
// Drei Peilungen mit ihren Fehlern. o: { P: wahrer Ort zur Zeit des Standorts, st: [{ z, h }], err: [′ je Stern], bias ′, watch s, lat, gs, trk, move: Fahrt berichtigt, cor: Coriolis berichtigt, dt: [min vor dem Standort] }
function shots(o) {
  return o.st.map((s, i) => {
    let a = o.P[0] * sinD(s.z) + o.P[1] * cosD(s.z) + (o.err ? o.err[i] : 0) + (o.bias || 0);
    a += watchShift(o.watch || 0, o.lat) * sinD(s.z);
    if (!o.move) a -= (o.dt[i] || 0) / 60 * o.gs * cosD(s.z - o.trk);
    if (!o.cor) a -= coriolis(o.gs, o.lat) * cosD(s.z - o.trk - 90);
    return { z: s.z, a };
  });
}
/* ---------- Zappeln der Blase ---------- */
// Scheinbarer Fehler in Bogenminuten nach s Sekunden: langsames Gieren und Nicken des Flugzeugs, Böen
const WOB = [[21, 96, 0.4], [16, 41, 2.1], [9, 17.3, 4.0], [5, 7.1, 1.2], [2.5, 3.1, 3.3]];
const wobble = (s, k) => WOB.reduce((a, w, i) => a + w[0] * Math.sin(s / w[1] * 2 * Math.PI + w[2] + (k || 0) * (i + 1) * 1.7), 0);
function wobMean(s0, s1, k) { const n = Math.max(1, Math.round((s1 - s0) * 2)); let a = 0; for (let i = 0; i < n; i++) a += wobble(s0 + (i + 0.5) * (s1 - s0) / n, k); return a / n; }
/* ---------- Der Flug: Travis AFB, Kalifornien, nach Honolulu ---------- */
const FLT = { A: { n: 'California', ll: [38.26, -121.93] }, B: { n: 'Honolulu', ll: [21.32, -157.92] }, t0: 4.5, tas: 290, ft: 20000, wf: [250, 20], we: [345, 15] };       // wf: Vorhersage [aus, kt], we: Fehler der Vorhersage
const windV = w => [-w[1] * sinD(w[0]), -w[1] * cosD(w[0])];        // Vektor, in den der Wind weht: [Ost, Nord]
// Steuerkurs für den Kurs über Grund tc mit dem geglaubten Wind w
function steer(tc, w, tas) { const x = w[0] * cosD(tc) - w[1] * sinD(tc), hd = n360(tc - asinD(x / tas)); return { hd, gs: tas * cosD(hd - tc) + w[0] * sinD(tc) + w[1] * cosD(tc) }; }
const FERR = [[4, -3], [-5, 2], [2, 6], [-3, -5], [6, 1], [-2, 4], [3, -4], [-4, 1], [1, 3]];       // Fehler der Standorte in NM
function fly(fixes) {
  const dt = 1 / 60, wt = [0, 1].map(i => windV(FLT.wf)[i] + windV(FLT.we)[i]); let P = FLT.A.ll, E = P, wb = windV(FLT.wf), h = 0, last = 0, k = 0; const R = [], F = [], go = (ll, vx, vy) => { const v = Math.hypot(vx, vy); return dest(ll, atan2D(vx, vy), v * dt); };
  for (let i = 0; i < 900; i++) {
    const left = distNM(E, FLT.B.ll), s = steer(brg(E, FLT.B.ll), wb, FLT.tas); R.push({ h, P, E, off: distNM(P, E), hd: s.hd, gs: s.gs, left, r: 4 + (h - last) * 15 }); if (left < 5) break;
    P = go(P, FLT.tas * sinD(s.hd) + wt[0], FLT.tas * cosD(s.hd) + wt[1]); E = go(E, FLT.tas * sinD(s.hd) + wb[0], FLT.tas * cosD(s.hd) + wb[1]); h += dt;
    if (fixes && h - last >= 1 - 1e-6 && left > 180) { const e = FERR[k % FERR.length], f = dest(P, atan2D(e[0], e[1]), Math.hypot(...e)), d = distNM(E, f), z = brg(E, f), g = 0.75 / (h - last); F.push({ h, ll: f, d, E }); wb = [wb[0] + d * sinD(z) * g, wb[1] + d * cosD(z) * g]; E = f; last = h; k++; }
  }
  return { R, F, T: h, end: R[R.length - 1] };
}
const at = (r, h) => { const u = cl(h * 60, 0, r.R.length - 1), i = Math.min(r.R.length - 2, Math.floor(u)), a = r.R[i], b = r.R[i + 1], k = u - i; return { h, P: slerp(a.P, b.P, k), E: slerp(a.E, b.E, k), off: a.off + (b.off - a.off) * k, hd: a.hd, gs: a.gs, left: a.left + (b.left - a.left) * k, r: a.r + (b.r > a.r ? (b.r - a.r) * k : 0) }; };
/* ---------- Texte ---------- */
const nmT = x => Math.round(x).toString().replace(/\B(?=(\d{3})+$)/g, ' ') + ' NM', p3 = a => String(Math.round(n360(a)) % 360).padStart(3, '0') + '°';
const dmT = x => { const m = Math.round(Math.abs(x) * 60), d = Math.floor(m / 60); return (x < 0 ? '−' : '') + d + '°' + String(m % 60).padStart(2, '0') + '′'; };
const latT = x => { const m = Math.round(Math.abs(x) * 60); return Math.floor(m / 60) + '°' + String(m % 60).padStart(2, '0') + '′ ' + (x < 0 ? 'S' : 'N'); }, lonT = x => { const m = Math.round(Math.abs(n180(x)) * 60); return Math.floor(m / 60) + '°' + String(m % 60).padStart(2, '0') + '′ ' + (n180(x) < 0 ? 'W' : 'E'); };
const hhmm = t => { const m = mod(Math.round(t * 60), 1440); return String(Math.floor(m / 60)).padStart(2, '0') + String(m % 60).padStart(2, '0'); }, hmT = h => { const m = Math.round(h * 60); return Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') + ' min'; };
if (typeof module !== 'undefined') module.exports = { gst, ghaOf, shaOf, lhaOf, gpOf, sunEq, altAz, vOf, llOf, distNM, brg, dest, slerp, circle, refr, coriolis, accTilt, bankTilt, lineAt, cross, fixOf, triOf, inC, shots, watchShift, wobble, wobMean, FLT, fly, at, steer, windV, n360, n180, sinD, cosD, dmT, latT, lonT, hhmm, nmT, mod };
