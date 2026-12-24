// Rechenkern der Himmelslichter (auch mit node prüfbar): Brechung in Tropfen und Eiskristall, Strahlenverfolgung durch das Sechseckprisma,
// Ringgrössen, Schatten des Flugzeugs, Vereisung. Winkel in Grad, Höhen in m. In den Kristall- und Himmelsachsen zeigt y nach oben.
const HA = (() => {
  const D = Math.PI / 180, cl = (x, a, b) => Math.min(b, Math.max(a, x)), sm = (x, a, b) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;
  const FT = 0.3048, GND = 425;
  // Brechzahl nach Wellenlänge (nm): Wasser nach IAPWS, Eis nach Warren (Stützwerte gerundet)
  const NW = [[405, 1.3427], [486, 1.3371], [589, 1.3330], [656, 1.3312], [706, 1.3300]], NI = [[405, 1.3185], [486, 1.3130], [589, 1.3098], [656, 1.3079], [706, 1.3068]];
  const tab = (T, l) => { let i = 0; while (i < T.length - 2 && l > T[i + 1][0]) i++; return mix(T[i][1], T[i + 1][1], (l - T[i][0]) / (T[i + 1][0] - T[i][0])); };
  const nWater = l => tab(NW, l), nIce = l => tab(NI, l);
  const COL = [['red', 660, '#ff4a3d'], ['yellow', 580, '#ffd23a'], ['green', 530, '#45d66a'], ['blue', 470, '#4b8dff'], ['violet', 420, '#a35bff']];
  // Tropfen: Strahl trifft im Abstand b (0 Mitte … 1 Rand); k = 1 Hauptbogen, 2 Nebenbogen. Ergebnis: Winkel um den Gegenpunkt der Sonne
  function dropOut(b, n, k) { const i = Math.asin(b), r = Math.asin(b / n), dev = 2 * (i - r) + k * (Math.PI - 2 * r); return k === 1 ? 180 - dev / D : dev / D - 180; }
  function bow(n, k) { const p = k + 1, b = Math.sqrt(1 - (n * n - 1) / (p * p - 1)); return { b, a: dropOut(b, n, k) }; }
  // Prisma: Ablenkung beim Einfallswinkel i (Grad) und brechendem Winkel A; NaN = Totalreflexion
  function prism(i, n, A) { const r1 = Math.asin(Math.sin(i * D) / n), r2 = A * D - r1, s = n * Math.sin(r2); return Math.abs(s) > 1 ? NaN : i + Math.asin(s) / D - A; }
  const minDev = (n, A) => 2 * Math.asin(n * Math.sin(A / 2 * D)) / D - A;
  const dog = el => { const n = nIce(589), h = el * D, m = Math.sqrt(Math.max(0, n * n - Math.sin(h) ** 2)) / Math.cos(h), s = m * Math.sin(30 * D); return s >= 1 ? NaN : 2 * Math.asin(s) / D - 60; };   // Azimut-Abstand der Nebensonne (Bravais)
  const dogDist = el => { const a = dog(el); return Math.acos(cl(Math.sin(el * D) ** 2 + Math.cos(el * D) ** 2 * Math.cos(a * D), -1, 1)) / D; };
  const cza = el => { const s = Math.sqrt(Math.max(0, nIce(589) ** 2 - Math.cos(el * D) ** 2)); return s >= 1 ? NaN : Math.asin(s) / D; };                          // Höhe des Zirkumzenitalbogens über dem Horizont
  const bowTop = (el, k) => (k === 2 ? 51 : 42) - el;
  // Glorie: Radius des ersten roten Rings, Durchmesser = 1,98 λ / d bei 645 nm (npj Clim. Atmos. Sci. 2022); Hof: erster dunkler Ring der Beugung
  const glory = r => 0.99 * 0.645 / (2 * r) / D, corona = r => 1.22 * 0.65 / (2 * r) / D, dropOf = a => 0.99 * 0.645 / (2 * a * D);
  // Schatten: Sonne 0,53° breit. Kernschatten einer w m breiten Fläche endet nach w / 0,0093
  const SUNW = 0.53, umbra = w => w / (SUNW * D), shadowAng = (L, d) => 2 * Math.atan(L / 2 / d) / D;

  /* ---------- Strahl durch ein Sechseckprisma: Radius 1 (Ecke), halbe Länge h, Achse = y ---------- */
  const F = [...Array(6)].map((_, k) => { const a = (k * 60 + 30) * D; return [Math.cos(a), 0, Math.sin(a), Math.cos(30 * D)]; }); F.push([0, 1, 0, 1], [0, -1, 0, 1]);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  function hitOut(p, d, h) { let t = 1e9, f = -1; for (let k = 0; k < 8; k++) { const N = F[k], v = d[0] * N[0] + d[1] * N[1] + d[2] * N[2]; if (v <= 1e-9) continue; const q = ((k > 5 ? h : N[3]) - (p[0] * N[0] + p[1] * N[1] + p[2] * N[2])) / v; if (q < t) { t = q; f = k; } } return [t, f]; }
  function hitIn(p, d, h) { let a = -1e9, b = 1e9, f = -1; for (let k = 0; k < 8; k++) { const N = F[k], v = dot(d, N), e = (k > 5 ? h : N[3]) - dot(p, N); if (Math.abs(v) < 1e-9) { if (e < 0) return null; continue; } const t = e / v; if (v < 0) { if (t > a) { a = t; f = k; } } else if (t < b) b = t; } return a < b && a > -1e8 ? [a, f] : null; }
  // Brechung an der Fläche mit Normale N (nach aussen); in: Strahl tritt ein. Ergebnis null = Totalreflexion
  function refr(d, N, n, inn) { const s = inn ? -1 : 1, c = Math.abs(dot(d, N)), e = inn ? 1 / n : n, k = 1 - e * e * (1 - c * c); if (k < 0) return null; const q = Math.sqrt(k) - e * c; return [e * d[0] + s * q * N[0], e * d[1] + s * q * N[1], e * d[2] + s * q * N[2]]; }
  const refl = (d, N) => { const c = 2 * dot(d, N); return [d[0] - c * N[0], d[1] - c * N[1], d[2] - c * N[2]]; };
  function fres(d, N, n, inn) { const c1 = Math.abs(dot(d, N)), s2 = (1 - c1 * c1) * (inn ? 1 / (n * n) : n * n); if (s2 >= 1) return 1; const c2 = Math.sqrt(1 - s2), a = inn ? 1 : n, b = inn ? n : 1, rs = (a * c1 - b * c2) / (a * c1 + b * c2), rp = (a * c2 - b * c1) / (a * c2 + b * c1); return (rs * rs + rp * rp) / 2; }
  // Verfolgt einen Strahl (p ausserhalb, d Richtung). rnd wählt zwischen Spiegelung und Brechung. Ergebnis { seq: Folge der Flächen, d, pts } oder null
  function trace(p, d, h, n, rnd, pts) {
    const a = hitIn(p, d, h); if (!a) return null; let q = [p[0] + d[0] * a[0], p[1] + d[1] * a[0], p[2] + d[2] * a[0]], f = a[1]; if (pts) pts.push(q);
    if (rnd() < fres(d, F[f], n, true)) return { seq: [f], d: refl(d, F[f]) }; let v = refr(d, F[f], n, true); const seq = [f];
    for (let k = 0; k < 7; k++) { const o = hitOut(q, v, h); if (o[1] < 0) return null; q = [q[0] + v[0] * o[0], q[1] + v[1] * o[0], q[2] + v[2] * o[0]]; f = o[1]; seq.push(f); if (pts) pts.push(q); if (rnd() >= fres(v, F[f], n, false)) { const e = refr(v, F[f], n, false); return e && { seq, d: e }; } v = refl(v, F[f]); }
    return null;
  }
  // dieselbe Flächenfolge für eine andere Farbe
  function replay(seq, d, n) { if (seq.length < 2) return refl(d, F[seq[0]]); let v = refr(d, F[seq[0]], n, true); for (let k = 1; k < seq.length - 1; k++) v = refl(v, F[seq[k]]); return refr(v, F[seq[seq.length - 1]], n, false); }
  function lcg(s) { let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  // Lage eines Kristalls: drei Achsen (Zeilen) aus Achse c, Drehung um die Achse a. kind: plate (Achse fast senkrecht), column (Achse fast waagrecht), random
  function pose(kind, wob, r) {
    let c; const g = () => Math.sqrt(-2 * Math.log(1 - r() * 0.9999)) * Math.cos(2 * Math.PI * r()) * wob * D;
    if (kind === 'plate') { const x = g(), z = g(), L = Math.hypot(x, 1, z); c = [x / L, 1 / L, z / L]; } else if (kind === 'column') { const a = r() * 2 * Math.PI, e = g(); c = [Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)]; } else { const y = 2 * r() - 1, a = r() * 2 * Math.PI, s = Math.sqrt(1 - y * y); c = [s * Math.cos(a), y, s * Math.sin(a)]; }
    const q = Math.abs(c[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]; let u = [q[1] * c[2] - q[2] * c[1], q[2] * c[0] - q[0] * c[2], q[0] * c[1] - q[1] * c[0]]; const L = Math.hypot(...u); u = u.map(v => v / L); const w = [u[1] * c[2] - u[2] * c[1], u[2] * c[0] - u[0] * c[2], u[0] * c[1] - u[1] * c[0]], a = r() * 2 * Math.PI, ca = Math.cos(a), sa = Math.sin(a);
    return [[u[0] * ca + w[0] * sa, u[1] * ca + w[1] * sa, u[2] * ca + w[2] * sa], c, [w[0] * ca - u[0] * sa, w[1] * ca - u[1] * sa, w[2] * ca - u[2] * sa]];
  }
  const toC = (R, d) => [dot(R[0], d), dot(R[1], d), dot(R[2], d)], toW = (R, d) => [R[0][0] * d[0] + R[1][0] * d[1] + R[2][0] * d[2], R[0][1] * d[0] + R[1][1] * d[1] + R[2][1] * d[2], R[0][2] * d[0] + R[1][2] * d[1] + R[2][2] * d[2]];
  // Ein Zufallsstrahl auf einen Kristall; Startpunkt auf einer Scheibe quer zum Licht
  function shoot(kind, wob, h, sun, r) {
    const R = pose(kind, wob, r), d = toC(R, [-sun[0], -sun[1], -sun[2]]), B = Math.hypot(1, h), q = Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]; let u = [q[1] * d[2] - q[2] * d[1], q[2] * d[0] - q[0] * d[2], q[0] * d[1] - q[1] * d[0]]; const L = Math.hypot(...u); u = u.map(v => v / L); const w = [u[1] * d[2] - u[2] * d[1], u[2] * d[0] - u[0] * d[2], u[0] * d[1] - u[1] * d[0]], a = r() * 2 * Math.PI, s = Math.sqrt(r()) * B, x = Math.cos(a) * s, y = Math.sin(a) * s;
    const o = trace([u[0] * x + w[0] * y - d[0] * 9, u[1] * x + w[1] * y - d[1] * 9, u[2] * x + w[2] * y - d[2] * 9], d, h, 1.3098, r); return o ? { R, d, o } : null;
  }

  /* ---------- Atmosphäre und Vereisung ---------- */
  const isaT = (m, d) => Math.max(-56.5, 15 - 0.0065 * m) + (d || 0), kft = m => Math.round(m / FT / 100) * 100, ICE = ['none', 'light', 'moderate', 'severe'];
  const icing = (water, t, inC) => !inC || !water || t > 0 || t < -40 ? 0 : t < -20 ? 1 : 2;

  /* ---------- Die neun Erscheinungen ---------- */
  // from: ground/air; at: sun/anti (wohin man schaut); el: Sonnenhöhe Anfang, Bereich; r: Tropfenradius µm Anfang, Bereich; mix: Anteile regellos, Plättchen, Säulen
  const P = {
    halo: { n: '22° halo', wat: 0, at: 'sun', from: 'ground', el: [38, 4, 60], cloud: 'Cirrostratus', part: 'Ice crystals, tilted every way', where: '22° around the sun', look: 'A thin bright ring, red on the inside', mean: 'Ice cloud above you. If the veil thickens, a warm front may be on its way', mix: [1, 0, 0] },
    dogs: { n: 'Sun dogs', wat: 0, at: 'sun', from: 'ground', el: [18, 4, 60], cloud: 'Cirrostratus, cirrus', part: 'Flat ice plates, floating level', where: 'Left and right of the sun, 22° or a little more', look: 'Two bright spots, red towards the sun', mean: 'Ice crystals in calm air. The sky above is ice, not water', mix: [0.45, 1, 0] },
    cza: { n: 'Circumzenithal arc', wat: 0, at: 'sun', from: 'ground', el: [22, 4, 60], cloud: 'Cirrostratus, cirrus', part: 'Flat ice plates, floating level', where: 'High up, about 46° above the sun or more', look: 'A curved smile of pure colours, red towards the sun', mean: 'Ice crystals. Only when the sun is lower than 32°', mix: [0.2, 1, 0] },
    pillar: { n: 'Sun pillar', wat: 0, at: 'sun', from: 'ground', el: [5, 3, 20], cloud: 'Cirrostratus, diamond dust', part: 'Ice plates that rock while they fall', where: 'A column above the low sun', look: 'A vertical streak in the colour of the sun', mean: 'Ice crystals mirror the light. Near the ground: very cold air', mix: [0, 1, 0] },
    subsun: { n: 'Subsun', wat: 0, at: 'sub', from: 'air', el: [28, 6, 60], cloud: 'Top of an ice cloud', part: 'Flat ice plates, floating level', where: 'As far below the horizon as the sun is above it', look: 'A bright white spot that flies along below you', mean: 'The cloud below is ice. Little icing to expect at its top', mix: [0, 1, 0] },
    corona: { n: 'Corona', wat: 1, at: 'sun', from: 'ground', el: [38, 10, 60], r: [8, 4, 25], cloud: 'Thin altocumulus, altostratus', part: 'Small droplets of equal size', where: 'Close around the sun or moon, a few degrees', look: 'A bright disc with a red-brown rim, sometimes more rings', mean: 'A thin cloud of small droplets, not a halo' },
    rainbow: { n: 'Rainbow', wat: 1, at: 'anti', from: 'ground', el: [20, 5, 60], r: [400, 30, 500], cloud: 'Rain, in sunshine', part: 'Raindrops', where: '42° around the point opposite the sun', look: 'Red outside, violet inside. The second bow at 51° is reversed', mean: 'A shower lies opposite the sun, and the sun can reach it' },
    fogbow: { n: 'Fogbow', wat: 1, at: 'anti', from: 'ground', el: [20, 5, 38], r: [12, 5, 60], cloud: 'Fog, or a cloud deck below', part: 'Tiny droplets', where: 'About 40° around the point opposite the sun', look: 'A broad, almost white bow', mean: 'Fog of liquid droplets, and thin enough for the sun' },
    glory: { n: 'Glory', wat: 1, at: 'anti', from: 'air', el: [42, 10, 60], r: [9, 4, 25], cloud: 'Top of a water cloud', part: 'Small droplets of equal size', where: 'Around the shadow of your own eye', look: 'Small coloured rings, red on the outside', mean: 'The cloud below is liquid. Below 0 °C: expect icing' },
  };
  const ORDER = Object.keys(P);
  return { D, cl, sm, mix, FT, GND, nWater, nIce, COL, dropOut, bow, prism, minDev, dog, dogDist, cza, bowTop, glory, corona, dropOf, SUNW, umbra, shadowAng, F, dot, hitIn, hitOut, refr, refl, fres, trace, replay, lcg, pose, toC, toW, shoot, isaT, kft, ICE, icing, P, ORDER };
})();
if (typeof module !== 'undefined') module.exports = HA;
