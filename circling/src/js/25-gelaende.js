// Gelände um Waldau (erfunden): Flachland mit Hügeln im Norden und Osten, Berge im Süden und Westen, dazwischen ein Fluss.
// Verfahren wie im PBN-Modell (pbn/src/js/25-gelaende.js): Gewässernetz mit Wänden, Vorland-Fächer, Erosionsrinnen, gemalte Textur
// nach Landbedeckung, Felder, Dörfer mit Strassen, Piste. Neu: Kappe nach den Ringen der Circling-Kategorien (nördlich der Piste
// liegt das Gelände überall unter dem höchsten Hindernis des Rings), die vier Hindernisse stehen in 32-schutz.js.
const ENV = group(scene);
scene.fog = new T.FogExp2(new T.Color('#c6d6e6'), 0.0115);   // Dunst: Grate in 60 km Entfernung schon blau
themeHooks.push(d => { scene.fog.color.set(TH.fog); });

/* ---------- Rauschen ---------- */
function rnd(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
const hsh = (i, j) => { let h = (i * 374761393 + j * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function vnoise(x, y) { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v); return lerp(lerp(hsh(i, j), hsh(i + 1, j), su), lerp(hsh(i, j + 1), hsh(i + 1, j + 1), su), sv); }
function fbm(x, y, o) { let s = 0, a = 0.5, f = 1; for (let k = 0; k < (o || 5); k++, a *= 0.5, f *= 2.03) s += a * vnoise(x * f + k * 17.3, y * f - k * 9.1); return s; }
function ridged(x, y) { let s = 0, a = 0.55, f = 1; for (let k = 0; k < 6; k++, a *= 0.5, f *= 2.1) s += a * (1 - Math.abs(vnoise(x * f + k * 7.7, y * f + k * 3.1) * 2 - 1)) ** 2; return s; }
const sstep = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

/* ---------- Täler ---------- */
// Das Gelände entsteht aus einem Gewässernetz, nicht aus Bändern entlang der Flugbahn: jedes Tal hat eine eigene, geglättete
// Achse; die Höhe eines Punkts ist der Talboden des nächsten Tals plus eine Wand, die mit dem Abstand wächst. Wo sich die Wände
// zweier Täler treffen, steht der Grat. Stützpunkt: [x, z, Boden (km), halbe Bodenbreite, Form g, Wandhöhe k], Punkte in
// Fliessrichtung. g = 0: Trogtal (steile Wand am Talboden, darüber flachere Schulter), g = 1: Kerbtal mit sanftem Hangfuss.
const THR_EL = THR_FT * FTK, VALLEYS = [], ALLUV = [];
function valley(pts, o) {
  o = o || {}; const g0 = o.g === undefined ? 0.5 : o.g, P = [], at = i => pts[clamp(i, 0, pts.length - 1)];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / (o.step || 0.5)));
    for (let k = 0; k < n + (i === pts.length - 2 ? 1 : 0); k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t, cr = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3), u = t * t * (3 - 2 * t), df = (q, j, def) => q[j] === undefined ? def : q[j];
      P.push({ x: cr(0), z: cr(1), f: lerp(b[2], c[2], u), w0: lerp(b[3], c[3], u), g: lerp(df(b, 4, g0), df(c, 4, g0), u), k: lerp(df(b, 5, 1), df(c, 5, 1), u) });
    }
  }
  // Schlängeln: Achse seitlich versetzen (an beiden Enden nicht, damit Mündungen bleiben)
  if (o.wob) {
    const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z));
    const sd = pts[0][0] * 7.31 + pts[0][1] * 3.17, Q = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], L = Math.hypot(b.x - a.x, b.z - a.z) || 1, s = S[i], off = o.wob * (vnoise(s * 0.2 + sd, sd) * 2 - 1 + 0.5 * (vnoise(s * 0.55 + sd, 9.1) * 2 - 1)) * sstep(0, 2.5, s) * sstep(0, 2.5, S[S.length - 1] - s); return [p.x - (b.z - a.z) / L * off, p.z + (b.x - a.x) / L * off]; });
    P.forEach((p, i) => { p.x = Q[i][0]; p.z = Q[i][1]; });
  }
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, w = 0, fm = 1e9;
  for (const p of P) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); w = Math.max(w, p.w0); fm = Math.min(fm, p.f); }
  const v = { P, box: [x0, x1, z0, z1], reach: w + (o.fore ? 8.5 : clamp((3.7 - fm) * 2.2, 2.5, 5.6)), hill: o.hill || 0, fore: !!o.fore, lvl: o.lvl || 0 };
  VALLEYS.push(v); return v;
}
// nächste Stelle eines Tals: Abstand zur Achse, dort Boden, Breite, Form
function valAt(v, x, z) {
  const b = v.box, m = v.reach; if (x < b[0] - m || x > b[1] + m || z < b[2] - m || z > b[3] + m) return null;
  let bd = 1e18, bi = 1, bu = 0; const P = v.P;
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], q = P[i], dx = q.x - a.x, dz = q.z - a.z, L2 = dx * dx + dz * dz, u = L2 > 0 ? clamp(((x - a.x) * dx + (z - a.z) * dz) / L2, 0, 1) : 0;
    const ex = a.x + dx * u - x, ez = a.z + dz * u - z, d = ex * ex + ez * ez;
    if (d < bd) { bd = d; bi = i; bu = u; }
  }
  const a = P[bi - 1], q = P[bi];
  return { d: Math.sqrt(bd), f: lerp(a.f, q.f, bu), w0: lerp(a.w0, q.w0, bu), g: lerp(a.g, q.g, bu), k: lerp(a.k, q.k, bu) };
}
// Wandhöhe (km) im Abstand t vom Talbodenrand
function wallH(t, g, fore, a) {
  if (fore) return 0.18 * (1 - Math.exp(-t / 1.2)) + 0.24 * t;
  const v = 0.26 * t + 0.075 * t * t; if (g >= 0.999) return v;
  return lerp(a * (t > 2.4 ? 1 : 1 - Math.exp(-t / 0.3)) + 0.27 * t, v, g);
}
// Vorland: tiefster Wert eines Fächers an einem Punkt (Hügelland, am Rand steigen die Voralpen an)
let VF = 0, VT = 0;
function foreC(v, x, z, eF) {
  const b = v.box, m = v.reach; if (x < b[0] - m || x > b[1] + m || z < b[2] - m || z > b[3] + m) return 1e9;
  const P = v.P; let best = 1e9;
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], q = P[i], dx = q.x - a.x, dz = q.z - a.z, L2 = dx * dx + dz * dz, u = L2 > 0 ? clamp(((x - a.x) * dx + (z - a.z) * dz) / L2, 0, 1) : 0;
    const ex = a.x + dx * u - x, ez = a.z + dz * u - z, f = a.f + (q.f - a.f) * u, t = Math.sqrt(ex * ex + ez * ez) - (a.w0 + (q.w0 - a.w0) * u) - eF;
    if (t <= 0) { if (f < best) { best = f; VF = f; VT = t; } continue; }
    const far = t - 6, c = f + wallH(t, 0, true, 0) + (far > 0 ? 2 * far * far : 0);
    if (c < best) { best = c; VF = f; VT = t; }
  }
  return best;
}
// Vorland: um den Flugplatz nach Osten und nach Norden
valley([[-7.5, -0.4, 0.425, 2.0], [0, -1.0, 0.422, 3.2], [9, -2, 0.415, 5.6], [22, -4, 0.41, 8.6], [45, -6, 0.40, 14], [85, -8, 0.40, 24]], { hill: 0.24, fore: true, step: 2 });
valley([[-3, -3, 0.425, 4.2], [-1, -10, 0.43, 8], [2, -22, 0.44, 13], [5, -40, 0.45, 20], [8, -80, 0.46, 40]], { hill: 0.3, fore: true, step: 2.5 });
valley([[6, -6, 0.42, 7], [20, -18, 0.43, 14], [40, -34, 0.44, 22], [80, -65, 0.45, 44]], { hill: 0.34, fore: true, step: 3 });
// Haupttal: aus den Bergen im Südwesten, südlich am Flugplatz vorbei, nach Osten ins Flachland
const TRUNK = valley([[-34, 31, 0.66, 0.6], [-29, 26, 0.61, 0.8], [-24.5, 21, 0.56, 0.7], [-20, 16.5, 0.52, 0.9], [-16.5, 11.5, 0.485, 0.8], [-13, 7.2, 0.455, 1.0], [-9, 3.6, 0.435, 1.2],
  [-4.5, 1.95, 0.418, 1.0], [0, 1.75, 0.412, 0.9], [5, 1.9, 0.408, 1.0], [13, 1.6, 0.402, 1.4, 0, 0.6], [24, 0.6, 0.396, 1.8, 0, 0.3], [40, -1, 0.39, 2.2, 0, 0.1], [58, -2.5, 0.385, 2.4, 0, 0.1]], { g: 0.2, lvl: 0 });
const BIG = [
  [[2.5, 27, 2.0, 0.15], [1.2, 20, 1.35, 0.3], [2.6, 13.5, 0.85, 0.4], [1.8, 8, 0.58, 0.5], [2.4, 4.6, 0.45, 0.5], [2.8, 2.4, 0.42, 0.5]],      // Südtal, mündet gegenüber dem Flugplatz
  [[13, 26, 2.0, 0.15], [11.6, 18.5, 1.3, 0.3], [12.8, 12, 0.8, 0.4], [11.6, 6.8, 0.52, 0.5], [12.2, 2.6, 0.41, 0.6]],
  [[23, 27, 2.0, 0.15], [23.8, 19, 1.3, 0.3], [22, 12.5, 0.78, 0.4], [23.2, 7.2, 0.5, 0.5], [23.4, 2.0, 0.40, 0.6]],
  [[33.5, 27, 1.9, 0.15], [32.4, 18, 1.2, 0.3], [33.8, 11, 0.7, 0.45], [34.2, 5, 0.46, 0.6]],
  [[-7, 28, 2.0, 0.15], [-6.4, 21.5, 1.45, 0.3], [-8.2, 15.4, 0.92, 0.4], [-8.4, 10, 0.62, 0.45], [-10.2, 6.2, 0.47, 0.5]],
  [[-31, -3.5, 1.9, 0.15], [-25.5, -2.6, 1.3, 0.3], [-20.4, 0.6, 0.85, 0.4], [-16.4, 3.4, 0.6, 0.45], [-13.8, 6.6, 0.48, 0.5]],
  [[-29, -13.5, 1.9, 0.15], [-23, -12.4, 1.3, 0.3], [-17, -11.2, 0.8, 0.4], [-11.6, -10.6, 0.5, 0.6], [-8, -10.4, 0.44, 0.6]],
  [[-28, -26, 1.8, 0.15], [-22, -24, 1.2, 0.3], [-16, -22.6, 0.74, 0.45], [-10, -21.6, 0.47, 0.6]],
  [[-33, 12, 1.9, 0.15], [-29.5, 15, 1.25, 0.3], [-26, 19.2, 0.62, 0.45]],
  [[-19, 34, 1.9, 0.15], [-17.4, 28, 1.3, 0.3], [-18.8, 22, 0.8, 0.4], [-18.6, 16.2, 0.53, 0.5]],
].map(p => valley(p, { g: 0.6, lvl: 0, wob: 0.75 }));
// Nebentäler und ihre Zweige: entlang der Täler abwechselnd links und rechts, talaufwärts angewinkelt, als Hängetäler mit Kar am
// Ende. Sie wachsen, bis sie einem anderen Tal nahe kommen.
(function sideValleys() {
  const R = rnd(77);
  const blocked = (x, z, self, gap) => {
    if (Math.abs(x - 3) > 39 || Math.abs(z) > 39) return true;
    for (const v of VALLEYS) { if (v === self) continue; const r = valAt(v, x, z); if (r && r.d < r.w0 + (v.fore ? 0.4 : gap)) return true; }
    return false;
  };
  const grow = (v, lvl) => {
    const P = v.P, big = v === TRUNK ? 1 : lvl === 1 ? 0.75 : 0.5; let side = R() < 0.5 ? 1 : -1, next = 0.8 + R() * 2, acc = 0; const made = [];
    for (let i = 1; i < P.length - 1; i++) {
      acc += Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z); if (acc < next) continue;
      acc = 0; next = lvl === 1 ? 1.5 + R() * 1.5 : 1.0 + R() * 1.0; side = R() < 0.85 ? -side : side;
      const p = P[i]; if (p.f > (lvl === 1 ? 1.7 : 2.0) || p.k < 0.9) continue;
      const dx = P[i + 1].x - P[i - 1].x, dz = P[i + 1].z - P[i - 1].z, L = Math.hypot(dx, dz), tx = dx / L, tz = dz / L, nx = -tz * side, nz = tx * side;
      // Richtung: quer zum Tal, 15–45° talaufwärts
      const a = 0.25 + R() * 0.55; let dxn = nx * Math.cos(a) - tx * Math.sin(a), dzn = nz * Math.cos(a) - tz * Math.sin(a), ang = Math.atan2(dzn, dxn);
      const off = p.w0 + (lvl === 1 ? 0.5 : 0.25); let x = p.x + nx * off, z = p.z + nz * off;
      const len = lvl === 1 ? (3.5 + R() * 6.5) * big : 1.4 + R() * 2.6, stepL = lvl === 1 ? 1.0 : 0.7, f0 = p.f + (lvl === 1 ? 0.06 + R() * 0.2 : 0.06 + R() * 0.08), grad = lvl === 1 ? 0.1 + R() * 0.06 : 0.2 + R() * 0.1, w0 = lvl === 1 ? (0.12 + R() * 0.16) * (0.6 + big * 0.5) : 0.05;
      const pts = []; let s = 0, turn = (R() - 0.5) * 0.4;
      while (s <= len) {
        if (blocked(x, z, v, lvl === 1 ? 1.5 : 1.0) && s > 0) break; if (s === 0 && blocked(x, z, v, 0.4)) break;
        const u = s / len; pts.push([x, z, Math.min(2.3, f0 + s * grad * (0.6 + 0.4 * u + 1.2 * u * u * u)), lerp(w0, 0.04, u), lvl === 1 ? 0.8 : 1]);
        turn = turn * 0.6 + (R() - 0.5) * 0.7; ang += turn * 0.4; x += Math.cos(ang) * stepL; z += Math.sin(ang) * stepL; s += stepL;
      }
      if (pts.length < 3) continue;
      made.push(valley(pts.reverse(), { g: 0.9, lvl, step: 0.4 }));
      if (lvl === 1 && p.w0 > 0.55) ALLUV.push([p.x + nx * (p.w0 + 0.25), p.z + nz * (p.w0 + 0.25), p.f + 0.05 + R() * 0.05, 0.07 + R() * 0.05, Math.min(p.w0 * 0.8, 0.7 + R() * 0.8)]);
    }
    return made;
  };
  const l1 = []; for (const v of VALLEYS.filter(v => !v.fore)) l1.push(...grow(v, 1));
  for (const v of l1) grow(v, 2);
})();
// Alle Abschnitte der Täler (ohne Vorland) als flache Felder, dazu ein Raster (2.5 km), das je Zelle die Abschnitte in Reichweite
// nennt: so rechnet ein Geländepunkt nur mit den rund hundert Abschnitten in seiner Nähe statt mit allen.
const SEG = (() => {
  const A = []; for (const v of VALLEYS) { if (v.fore) continue; const P = v.P; for (let i = 1; i < P.length; i++) { const a = P[i - 1], q = P[i], dx = q.x - a.x, dz = q.z - a.z, L2 = dx * dx + dz * dz; A.push(a.x, a.z, dx, dz, L2 > 0 ? 1 / L2 : 0, a.w0, q.w0 - a.w0, a.f, q.f - a.f, a.k, q.k - a.k, a.g, q.g - a.g); } }
  const D = new Float32Array(A), n = D.length / 13, C = 2.5; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (let o = 0; o < D.length; o += 13) { x0 = Math.min(x0, D[o], D[o] + D[o + 2]); x1 = Math.max(x1, D[o], D[o] + D[o + 2]); z0 = Math.min(z0, D[o + 1], D[o + 1] + D[o + 3]); z1 = Math.max(z1, D[o + 1], D[o + 1] + D[o + 3]); }
  x0 -= 10; z0 -= 10; const nx = Math.ceil((x1 + 10 - x0) / C), nz = Math.ceil((z1 + 10 - z0) / C), lists = Array.from({ length: nx * nz }, () => []);
  for (let o = 0; o < D.length; o += 13) {
    const ax = D[o], az = D[o + 1], bx = ax + D[o + 2], bz = az + D[o + 3], r = 1.34 * Math.max(D[o + 5], D[o + 5] + D[o + 6]) + 0.2 + 5.2 + C * 0.71;
    const i0 = clamp(Math.floor((Math.min(ax, bx) - r - x0) / C), 0, nx - 1), i1 = clamp(Math.floor((Math.max(ax, bx) + r - x0) / C), 0, nx - 1), j0 = clamp(Math.floor((Math.min(az, bz) - r - z0) / C), 0, nz - 1), j1 = clamp(Math.floor((Math.max(az, bz) + r - z0) / C), 0, nz - 1);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const cx = x0 + (i + 0.5) * C, cz = z0 + (j + 0.5) * C, u = clamp(((cx - ax) * D[o + 2] + (cz - az) * D[o + 3]) * D[o + 4], 0, 1), ex = ax + D[o + 2] * u - cx, ez = az + D[o + 3] * u - cz; if (ex * ex + ez * ez <= r * r) lists[j * nx + i].push(o); }
  }
  return { D, C, x0, z0, nx, nz, cells: lists.map(l => Int32Array.from(l)) };
})();
// Tiefster Wert aller Täler (ohne Vorland) an einem Punkt: Minimum über die Abschnitte von Boden + Wand. Stetig, auch an
// Talbiegungen. Ein Tal wirkt bis gut 5 km neben seinem Boden, danach übernimmt das nächste oder die Gipfelflur.
function segMin(x, z, e1, e2, up, cliff) {
  const S = SEG, ci = Math.floor((x - S.x0) / S.C), cj = Math.floor((z - S.z0) / S.C); if (ci < 0 || cj < 0 || ci >= S.nx || cj >= S.nz) return 1e9;
  const L = S.cells[cj * S.nx + ci], D = S.D, ke = 1 + 0.9 * e1, k2 = 0.45 * e2; let best = 1e9;
  for (let n = 0; n < L.length; n++) {
    const o = L[n], u0 = ((x - D[o]) * D[o + 2] + (z - D[o + 1]) * D[o + 3]) * D[o + 4], u = u0 < 0 ? 0 : u0 > 1 ? 1 : u0, ex = D[o] + D[o + 2] * u - x, ez = D[o + 1] + D[o + 3] * u - z;
    const w0 = D[o + 5] + D[o + 6] * u, f = D[o + 7] + D[o + 8] * u, t = Math.sqrt(ex * ex + ez * ez) - w0 * ke - k2 * (w0 < 0.625 ? w0 * 1.6 : 1);
    if (t <= 0) { if (f < best) { best = f; VF = f; } continue; }
    if (t > 5.2) continue;
    const k = D[o + 9] + D[o + 10] * u; if (f + 0.17 * t * k >= best) continue;
    const far = t - 4, c = f + wallH(t, D[o + 11] + D[o + 12] * u, false, cliff) * k * up + (far > 0 ? 4 * far * far : 0);
    if (c < best) { best = c; VF = f; }
  }
  return best;
}
const FORE = VALLEYS.filter(v => v.fore);
// Leichtes Verziehen der Lage: Talränder und Voralpenrand werden unregelmässig (am Flugplatz weniger)
function warpXZ(x, z) {
  const k = 1.5 * (0.3 + 0.7 * sstep(3, 10, Math.hypot(x, z)));
  return [x + k * (fbm(x * 0.065 + 3.3, z * 0.065 - 1.1, 3) - 0.44), z + k * (fbm(x * 0.065 - 7.7, z * 0.065 + 5.2, 3) - 0.44)];
}
function unwarp(px, pz) { let x = px, z = pz; for (let i = 0; i < 5; i++) { const w = warpXZ(x, z); x += px - w[0]; z += pz - w[1]; } return [x, z]; }
// Hochgebirge weit ausserhalb des Gitters und als Gipfelflur, wo kein Tal in der Nähe ist
function mtnHigh(x, z) {
  const wx = x + 2.2 * (fbm(x * 0.05 + 9, z * 0.05, 2) - 0.5), wz = z + 2.2 * (fbm(x * 0.05, z * 0.05 + 4, 2) - 0.5);
  return 0.55 + 0.5 * fbm(x * 0.03 + 4, z * 0.03 - 2, 3) + 2.9 * Math.pow(ridged(wx * 0.12 + 3.1, wz * 0.12 + 7.3), 2.1) + 0.3 * ridged(x * 0.45 + 1.7, z * 0.45 - 0.4) + 0.06 * fbm(x * 1.2, z * 1.2, 2);
}
// Rauschen ohne Gitterrichtung (Gradienten), etwa −1 … 1
function gnoise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, su = u * u * u * (u * (u * 6 - 15) + 10), sv = v * v * v * (v * (v * 6 - 15) + 10);
  const g = (a, b, dx, dy) => { const t = hsh(a, b) * TAU; return Math.cos(t) * dx + Math.sin(t) * dy; };
  return 1.41 * lerp(lerp(g(i, j, u, v), g(i + 1, j, u - 1, v), su), lerp(g(i, j + 1, u, v - 1), g(i + 1, j + 1, u - 1, v - 1), su), sv);
}
// See im Flachland nordöstlich des Flugplatzes. e < 1 liegt im See; das Gelände fällt dort unter den Wasserspiegel (echtes Ufer)
const LAKE = { x: 9.2, z: -5.6, a: 1.9, b: 0.75, rot: 0.5, y: 0.402 };
function lakeE(x, z) { const c = Math.cos(LAKE.rot), s = Math.sin(LAKE.rot), dx = x - LAKE.x, dz = z - LAKE.z, u = (dx * c + dz * s) / LAKE.a, v = (-dx * s + dz * c) / LAKE.b, t = Math.atan2(v, u); return Math.hypot(u, v) / (1 + 0.12 * Math.sin(t * 3 + 1) + 0.07 * Math.sin(t * 7)); }
// Kappe: nördlich der Piste bleibt das Gelände unter dem höchsten Hindernis des Rings (A, B, C, D), samt Bäumen (100 ft Reserve).
// Im Süden steigt der Bergfuss ab 2 km neben der Piste. Unter dem Endanflug 27 bleibt der 3°-Weg frei.
const RING_CAP = [[0, OBST[0].ft - 100]].concat(CATK.map((k, i) => [CAT_R[k] * NMK, OBST[i].ft - 100])).map(p => [p[0], p[1] * FTK]);
function capAt(x, z) {
  const d = rwyDist(x, z); let n = 1e9;
  for (let i = 1; i < RING_CAP.length; i++) if (d <= RING_CAP[i][0]) { const a = RING_CAP[i - 1], b = RING_CAP[i]; n = lerp(a[1], b[1], (d - a[0]) / (b[0] - a[0])); break; }
  if (n > 1e8) { const l = RING_CAP[RING_CAP.length - 1], q = d - l[0]; n = l[1] + 0.35 * q + 0.35 * q * q; }
  let c = n;
  if (z > 0) { const q = Math.max(0, d - 1.9); c = Math.min(n + 1.0 * z + 0.4 * z * z, (THR_FT + 60) * FTK + 0.42 * q + 0.05 * q * q); }
  if (x > THR27.x) { const u = x - THR27.x, q = Math.max(0, Math.abs(z) - 0.9); c = Math.min(c, THR_EL + 0.012 + Math.max(0, u - 1) * 0.034 + 0.5 * q + 0.3 * q * q); }
  return c;
}
// Kuppen unter Turm, Mast und Windrad
const KNOLLS = [[OBST[1].x, OBST[1].z, 0.09, 0.55], [OBST[2].x, OBST[2].z, 0.15, 0.7], [OBST[3].x, OBST[3].z, 0.2, 0.9], [-7.8, -4.4, 0.1, 0.8], [6.4, -7.4, 0.1, 0.9], [-1.8, -8.6, 0.12, 0.8]];
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
// Höhe (km) des Geländes, gültig auch weit ausserhalb des feinen Gitters (Umland)
function hT(x, z) {
  const w = warpXZ(x, z), wx = w[0], wz = w[1], calm = 0.4 + 0.6 * sstep(2, 6.5, Math.hypot(x, z));
  // Talränder: mal weiter, mal enger (grosse und kleine Buchten); am Flugplatz ruhiger
  const e1 = (fbm(x * 0.1 + 5, z * 0.1 - 3, 2) - 0.375) * calm, e2 = (fbm(x * 0.33 + 5, z * 0.33, 3) - 0.44) * calm, eF = 3.2 * (fbm(x * 0.06 - 2, z * 0.06 + 7, 3) - 0.44);
  // Hebung: Massive mit höheren Graten; entlang der Grate Gipfel und Scharten. Trogwand: mal Felswand, mal sanfter Hang
  const up = (0.78 + 0.6 * fbm(x * 0.04 + 1.7, z * 0.04 - 6.2, 2)) * (1 + 0.14 * gnoise(x * 0.33 + 4.1, z * 0.33 - 2.7)), cliff = Math.max(0.02, 0.95 * fbm(x * 0.17 + 2.2, z * 0.17 + 9.4, 2) - 0.14);
  const nV = 0.02 * fbm(x * 0.6, z * 0.6, 3), nH = fbm(x * 0.085, z * 0.085, 4) - 0.28, nH2 = 0.07 * (fbm(x * 0.4 + 9, z * 0.4, 3) - 0.35);
  let h = segMin(wx, wz, e1, e2, up, cliff), fl0 = 1e9, tF = 1e9;
  if (h < 1e8) { h += nV; fl0 = VF + nV; }
  for (let i = 0; i < FORE.length; i++) {
    const v = FORE[i], c0 = foreC(v, wx, wz, eF); if (c0 > 1e8) continue;
    const nf = v.hill * nH + nH2, c = c0 + nf; if (VT < tF) tF = VT;
    if (c < h + 0.06) { h = h > 1e8 ? c : smin(h, c, 0.06); if (VF + nf < fl0) fl0 = VF + nf; }
  }
  // Schwemmfächer: flache Kegel vor den Mündungen der Nebentäler, nur auf dem Talboden
  for (let i = 0; i < ALLUV.length; i++) { const f = ALLUV[i], dx = wx - f[0], dz = wz - f[1]; if (Math.abs(dx) > f[4] || Math.abs(dz) > f[4]) continue; const d = Math.hypot(dx, dz), c = f[2] - f[3] * d - 0.3 * sstep(0.75, 1, d / f[4]); if (c > h) h = c; }
  // Gipfelflur, wo kein Tal in der Nähe ist; weit draussen nur noch das Rauschgebirge
  const far = Math.max(Math.abs(x - 3), Math.abs(z)), top = 2.05 + 0.3 * mtnHigh(x, z);
  h = h > 1e8 ? top : smin(h, top, 0.3);
  // Feinform an den Hängen: Rippen und Mulden, auf den Talböden nichts
  { const a = sstep(0.04, 0.5, h - fl0); if (a > 0) h += a * (0.1 * (0.5 - Math.abs(gnoise(x * 0.6 + 8.3, z * 0.6 + 1.9))) + 0.045 * (0.5 - Math.abs(gnoise(x * 1.5 - 3.3, z * 1.5 + 6.1)))); }
  if (far > 36 && tF > 0) h = lerp(h, mtnHigh(x, z) * (0.85 + 0.3 * fbm(x * 0.01, z * 0.01, 2)), sstep(36, 48, far) * sstep(0, 6, tF));   // im Vorland nicht: das läuft flach bis zum Horizont
  for (const k of KNOLLS) { const dx = x - k[0], dz = z - k[1], q = (dx * dx + dz * dz) / (k[3] * k[3]); if (q < 9) h += k[2] * Math.exp(-q); }
  h = smin(h, capAt(x, z), 0.03);
  // Flugplatz: ebene Fläche knapp unter der Piste
  { const d = dirT(RWY_TRK), q = dirT(RWY_TRK + 90), u = (x - THR.x) * d.x + (z - THR.z) * d.z, v = (x - THR.x) * q.x + (z - THR.z) * q.z, k = 1 - sstep(0, 0.6, Math.hypot(Math.max(-1.1 - u, u - RWY_LEN - 0.5, 0), Math.max(0, Math.abs(v) - 0.4)));
    if (k > 0) h = lerp(h, THR_EL - 0.003, k); }
  // Seebecken
  { const e = lakeE(x, z); if (e < 1.4) { const b = LAKE.y + 0.05 * (e - 1.12); h = e < 1.12 ? Math.min(h, b) : Math.min(h, lerp(b, h, sstep(1.12, 1.4, e))); } }
  return h;
}

/* ---------- Gitter (Höhen einmal rechnen) ---------- */
const COARSE = matchMedia('(pointer: coarse)').matches;
const TER = { cx: 3, cz: 0, L: 70, n: COARSE ? 320 : 440 };     // 70 km Kantenlänge, 160 m Raster (Handy 220 m)
TER.H = (() => {
  const n = TER.n, H = new Float32Array((n + 1) * (n + 1));
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) H[j * (n + 1) + i] = hT(TER.cx - TER.L / 2 + i / n * TER.L, TER.cz - TER.L / 2 + j / n * TER.L);
  gullies(H, n);
  return H;
})();
// Gefälle (km/km) und Krümmung (1/km, > 0 Mulde) je Gitterpunkt: einmal rechnen, in land() nur noch bilinear lesen
TER.G = (() => {
  const n = TER.n, w = n + 1, c = TER.L / n, H = TER.H, G = new Float32Array(w * w * 3), at = (i, j) => H[Math.min(n, Math.max(0, j)) * w + Math.min(n, Math.max(0, i))];
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
    const h = at(i, j), a = at(i + 1, j), b = at(i - 1, j), d = at(i, j + 1), e = at(i, j - 1), k = (j * w + i) * 3;
    G[k] = (a - b) / (2 * c); G[k + 1] = (d - e) / (2 * c); G[k + 2] = (a + b + d + e - 4 * h) / (c * c);
  }
  return G;
})();
// Erosionsrinnen (nach R. S. Johansen, «Phacelle»-Rauschen): Streifen quer zum Gefälle, drei Oktaven; jede kleinere Rinne folgt
// den Wänden der grösseren, so verzweigen sie sich. Nur an Hängen, nur absenkend, nicht an der Piste und nicht am Gitterrand.
function phacelle(px, pz, dx, dz) {
  const ix = Math.floor(px), iz = Math.floor(pz), fx = px - ix, fz = pz - iz;
  let v = 0, gx = 0, gz = 0, wt = 0;
  for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) {
    const ox = fx - i - (hsh(ix + i, iz + j) - 0.5) * 0.8, oz = fz - j - (hsh(iz + j + 71, ix + i - 13) - 0.5) * 0.8;
    const d2 = ox * ox + oz * oz; if (d2 >= 2.4) continue;
    const w = (1 - d2 / 2.4) ** 3, m = (ox * dx + oz * dz) * TAU, sn = -Math.sin(m) * w * TAU;
    v += Math.cos(m) * w; gx += sn * dx; gz += sn * dz; wt += w;
  }
  return [v / wt, gx / wt, gz / wt];
}
function gullies(H, n) {
  const w = n + 1, c = TER.L / n, H0 = H.slice(), x0 = TER.cx - TER.L / 2, z0 = TER.cz - TER.L / 2, d = dirT(RWY_TRK), q = dirT(RWY_TRK + 90);
  const at = (i, j) => H0[Math.min(n, Math.max(0, j)) * w + Math.min(n, Math.max(0, i))];
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
    const gx0 = (at(i + 2, j) - at(i - 2, j)) / (4 * c), gz0 = (at(i, j + 2) - at(i, j - 2)) / (4 * c), sl = Math.hypot(gx0, gz0);
    const x = x0 + i * c, z = z0 + j * c, u = (x - THR.x) * d.x + (z - THR.z) * d.z, v = (x - THR.x) * q.x + (z - THR.z) * q.z;
    const out = Math.max(-1 - u, u - RWY_LEN - 1, 0) + Math.max(0, Math.abs(v) - 0.8), keep = Math.max(1 - sstep(0.5, 1.5, out), 1 - sstep(0, 2.5, Math.min(i, j, n - i, n - j) * c));
    const m = sstep(0.12, 0.5, sl) * (1 - keep); if (m <= 0) continue;
    let h = 0, ax = 0, az = 0, f = 0.55, amp = 1;
    for (let k = 0; k < (COARSE ? 2 : 3); k++, f *= 2, amp *= 0.55) {
      let gx = gx0 + ax * 0.6, gz = gz0 + az * 0.6; const gl = Math.hypot(gx, gz) || 1; gx /= gl; gz /= gl;
      const p = phacelle(x * f, z * f, -gz, gx), dp = 0.22 / f * amp * Math.min(sl, 1.2);
      h += dp * (p[0] - 1) * 0.5; ax += dp * 0.5 * p[1] * f; az += dp * 0.5 * p[2] * f;
    }
    H[j * w + i] = H0[j * w + i] + h * m;
  }
}
// Höhe aus dem Gitter (bilinear), schnell genug für Linien am Boden
function hAt(x, z) {
  const n = TER.n, u = clamp((x - TER.cx + TER.L / 2) / TER.L * n, 0, n - 1e-6), v = clamp((z - TER.cz + TER.L / 2) / TER.L * n, 0, n - 1e-6), i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, H = TER.H, w = n + 1;
  return lerp(lerp(H[j * w + i], H[j * w + i + 1], fu), lerp(H[(j + 1) * w + i], H[(j + 1) * w + i + 1], fu), fv);
}

/* ---------- Textur: Wiesen und Felder im Tal, Wald an den Hängen, Fels, Schnee ---------- */
// Landbedeckung an einem Punkt: auch für Bäume und Maske gebraucht. cv: Krümmung (> 0 Mulde oder Rinne, < 0 Grat),
// north: wie stark der Hang nach Norden schaut (dort liegt der Schnee tiefer, der Wald steigt weniger hoch).
function land(x, z) {
  const n = TER.n, w = n + 1, u = clamp((x - TER.cx + TER.L / 2) / TER.L * n, 0, n - 1e-6), v = clamp((z - TER.cz + TER.L / 2) / TER.L * n, 0, n - 1e-6), i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j;
  const k0 = j * w + i, w00 = (1 - fu) * (1 - fv), w10 = fu * (1 - fv), w01 = (1 - fu) * fv, w11 = fu * fv, H = TER.H, G = TER.G, k1 = k0 + 1, k2 = k0 + w, k3 = k0 + w + 1;
  const h = H[k0] * w00 + H[k1] * w10 + H[k2] * w01 + H[k3] * w11, gx = G[k0 * 3] * w00 + G[k1 * 3] * w10 + G[k2 * 3] * w01 + G[k3 * 3] * w11;
  const gz = G[k0 * 3 + 1] * w00 + G[k1 * 3 + 1] * w10 + G[k2 * 3 + 1] * w01 + G[k3 * 3 + 1] * w11, cv = G[k0 * 3 + 2] * w00 + G[k1 * 3 + 2] * w10 + G[k2 * 3 + 2] * w01 + G[k3 * 3 + 2] * w11;
  const sl = Math.hypot(gx, gz);
  const north = sl > 0.05 ? clamp(gz / sl, -1, 1) : 0;
  const n1 = vnoise(x * 2.2, z * 2.2), n2 = vnoise(x * 9, z * 9), n3 = fbm(x * 0.7, z * 0.7, 3);
  // Waldgrenze um 1,950 m, ausgefranst; in Rinnen an steilen Hängen Lawinenzüge ohne Wald
  const tl = 1.95 + (n1 - 0.5) * 0.22 + (n3 - 0.5) * 0.2 - north * 0.06 - sstep(0.4, 2, cv) * 0.12;
  const aval = sstep(0.6, 2.2, cv + (n2 - 0.5) * 0.6) * sstep(0.3, 0.55, sl) * sstep(1.0, 1.4, h);
  const forest = clamp((sstep(0.1, 0.22, sl + (n3 - 0.5) * 0.25) * (1 - aval * 0.9) + sstep(0.6, 0.7, n3) * (1 - sstep(0.1, 0.2, sl)) * 0.9) * (1 - sstep(tl - 0.12, tl + 0.04, h)), 0, 1);
  const alp = sstep(tl - 0.1, tl + 0.08, h) * (1 - sstep(0.7, 0.95, sl));
  const rs = lerp(1.25, 0.66, sstep(tl - 0.35, tl + 0.1, h));   // unter der Waldgrenze nur an steilen Wänden Fels
  const ledge = sstep(0.55, 0.75, n1) * (1 - sstep(tl - 0.25, tl, h));   // bewaldete Bänder in Wänden
  const rock = clamp((sstep(rs, rs + 0.28, sl + (n2 - 0.5) * 0.25 - cv * 0.04) * (1 - ledge * 0.75)) + sstep(0.3, 0.6, -cv) * sstep(0.45, 0.7, sl) * sstep(tl, tl + 0.3, h) + sstep(2.45, 2.75, h + (n1 - 0.5) * 0.3) * sstep(0.35, 0.55, sl), 0, 1);
  const scree = sstep(tl - 0.1, tl + 0.2, h) * sstep(0.3, 0.5, sl) * (1 - sstep(0.75, 0.95, sl)) * sstep(0.1, 1.2, cv + (n1 - 0.5));
  const snowLine = 2.55 - north * 0.22 - sstep(0.3, 2.5, cv) * 0.2 + (n3 - 0.5) * 0.3;
  const snow = sstep(snowLine, snowLine + 0.1, h) * (1 - sstep(1.0, 1.4, sl - sstep(0.5, 2, cv) * 0.3));
  return { h, gx, gz, sl, cv, north, n1, n2, n3, forest, alp, rock, scree, snow };
}
// Dörfer: Hauptstrasse und Querstrassen, Häuser beidseits; Kirche in der Mitte. Auch in die Textur gemalt.
const VILLAGES = (() => {
  const R = rnd(5), towns = [[3.9, -3.3, 1.2], [-6.3, -1.8, 0.9], [-0.9, -4.7, 1.0], [8.4, -2.4, 1.1], [13.4, 3.0, 1.0], [-5.0, -5.8, 0.8], [5.4, -10.0, 1.1], [-2.8, -12.4, 1.0], [18.2, -4.6, 1.2], [15.4, -11.4, 1.0], [-3.6, 2.9, 0.7], [6.4, 3.1, 0.8]];
  const inRwy = (x, z) => { const u = (x - THR.x) * dirT(RWY_TRK).x + (z - THR.z) * dirT(RWY_TRK).z, v = (x - THR.x) * dirT(RWY_TRK + 90).x + (z - THR.z) * dirT(RWY_TRK + 90).z; return u > -1.2 && u < RWY_LEN + 0.6 && Math.abs(v) < 0.42; };
  // Strassen gehen gebogen vom Platz aus; Häuser stehen lose daneben, aussen seltener, und halten Abstand
  return towns.map(([x, z, s]) => {
    const a0 = R() * TAU, n = 5, streets = [], houses = [];
    for (let k = 0; k < n; k++) { const a = a0 + (k + (R() - 0.5) * 0.5) / n * TAU, len = (k < 2 ? 0.5 : 0.3) * s * (0.8 + 0.5 * R()), bow = (R() - 0.5) * 0.7, pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8, w = a + bow * u; pts.push([x + Math.cos(w) * len * u, z + Math.sin(w) * len * u]); } streets.push(pts); }
    const put = (px, pz, ang, k) => { if (inRwy(px, pz) || lakeE(px, pz) < 1.15 || Math.abs(hAt(px + 0.03, pz) - hAt(px - 0.03, pz)) > 0.012 || Math.hypot(px - x, pz - z) < 0.028 || houses.some(h => (h[0] - px) ** 2 + (h[1] - pz) ** 2 < 0.00034)) return; houses.push([px, pz, ang, k, R()]); };
    for (const st of streets) for (let i = 0; i < 8; i++) { const a = st[i], b = st[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, ang = Math.atan2(dz, dx);
      for (let t = 0; t < L; t += 0.021) for (const side of [-1, 1]) for (const row of [0, 1, 2]) { if (R() < 0.14 + 0.24 * row + 0.05 * i) continue; const off = side * (0.0145 + row * 0.027 + R() * 0.009), u = t + R() * 0.012; put(a[0] + dx * u - dz * off, a[1] + dz * u + dx * off, ang + (R() < 0.3 ? Math.PI / 2 : 0) + (R() - 0.5) * 0.25, 0.7 + R() * R() * 1.1); } }
    return { x, z, s, streets, houses };
  });
})();
// Bauernhöfe ausserhalb der Dörfer: Haus und Scheune
const FARMS = (() => { const R = rnd(19), L = []; for (let i = 0; i < 260; i++) { const x = -8 + R() * 30, z = 4 - R() * 21; if (rwyDist(x, z) < 0.6 || lakeE(x, z) < 1.25 || VILLAGES.some(v => Math.hypot(v.x - x, v.z - z) < v.s * 0.7)) continue; if (Math.abs(hAt(x + 0.05, z) - hAt(x - 0.05, z)) > 0.008) continue; L.push([x, z, R() * TAU, 1, R()]); } return L; })();
let maskTex = null;
const RIVERS = [], ROADS = [];
const groundTex = (() => {
  const N = matchMedia('(pointer: coarse)').matches || renderer.capabilities.maxTextureSize < 4096 ? 2048 : 3072, K = canvasTex(N, N), g = K.g, R = rnd(11);
  const img = g.createImageData(N, N), D = img.data, kmPx = TER.L / N;
  // Maske in halber Auflösung: R Wald, G Fels, B Schnee (für die Detailtextur im Shader)
  const NM = N / 2, MK = canvasTex(NM, NM), mImg = MK.g.createImageData(NM, NM), MD = mImg.data;
  const col = (r, gg, b) => [r / 255, gg / 255, b / 255];
  const cMead = col(98, 124, 66), cMead2 = col(124, 140, 78), cMead3 = col(150, 150, 96), cMead4 = col(80, 108, 58), cFor = col(32, 54, 36), cFor2 = col(48, 70, 42), cLeaf = col(66, 94, 50);
  const cRock = col(128, 122, 114), cRock2 = col(88, 84, 80), cLime = col(168, 162, 150), cSnow = col(240, 243, 247), cScree = col(158, 152, 140), cAlp = col(136, 140, 86), cAlp2 = col(158, 146, 98);
  const mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  for (let py = 0; py < N; py++) for (let px = 0; px < N; px++) {
    const x = TER.cx - TER.L / 2 + (px + 0.5) * kmPx, z = TER.cz - TER.L / 2 + (py + 0.5) * kmPx;
    const L = land(x, z), { h, gx, gz, sl, cv, n1, n2, n3, forest, rock, snow } = L;
    let c = mix(mix(cMead, cMead2, n1), cMead3, sstep(0.55, 0.8, vnoise(x * 0.9 + 5, z * 0.9)) * 0.5 * (1 - sstep(0.05, 0.15, sl)));
    c = mix(c, cMead4, sstep(0.45, 0.75, fbm(x * 0.35 - 3, z * 0.35 + 8, 3)) * 0.6);
    c = mix(c, mix(cFor, cFor2, n2), forest);
    c = mix(c, mix(cLeaf, cFor2, n2), forest * (1 - sstep(0.75, 1.0, h)) * 0.6);
    c = mix(c, mix(mix(cAlp, cAlp2, n1), cMead2, n2 * 0.4), L.alp);
    c = mix(c, cScree, L.scree * 0.85);
    // Fels: grau, an manchen Stöcken heller Kalk, waagrechte Bänder
    const band = 0.5 + 0.5 * Math.sin(h * 32 + n3 * 4 + vnoise(x * 0.6, z * 0.6) * 3), lime = sstep(0.55, 0.7, fbm(x * 0.08 + 11, z * 0.08 - 3, 2));
    c = mix(c, mix(mix(mix(cRock, cRock2, n2 * 0.5 + band * 0.5), cLime, lime * 0.8), cScree, sstep(0.6, 0.85, n3) * 0.3), rock);
    c = mix(c, cSnow, snow);
    // Licht aus Nordwesten (gemalt, damit die Form auch von oben lesbar ist), Rinnen etwas dunkler
    const sh = clamp(1 - (gx * 0.62 + gz * 0.78) * 0.42, 0.66, 1.22) * clamp(1 - cv * 0.03, 0.82, 1.08);
    const k = (py * N + px) * 4, v = 0.92 + n2 * 0.16;
    D[k] = clamp(c[0] * sh * v * 255, 0, 255); D[k + 1] = clamp(c[1] * sh * v * 255, 0, 255); D[k + 2] = clamp(c[2] * sh * v * 255, 0, 255); D[k + 3] = 255;
    if (!(px & 1) && !(py & 1)) { const m = ((py >> 1) * NM + (px >> 1)) * 4; MD[m] = forest * (1 - rock) * (1 - snow) * 255; MD[m + 1] = rock * (1 - snow) * 255; MD[m + 2] = snow * 255; MD[m + 3] = 255; }
  }
  MK.g.putImageData(mImg, 0, 0); MK.t.needsUpdate = true; maskTex = MK.t;
  g.putImageData(img, 0, 0);
  const px = (x, z) => [(x - TER.cx + TER.L / 2) / kmPx, (z - TER.cz + TER.L / 2) / kmPx];
  // Linie entlang einer Talachse (im Gitter), seitlich versetzt und leicht pendelnd; das Verziehen des Geländes wird mitgemacht
  const along = (v, off, mAmp, keep, f = 1) => { const P = v.P, pts = []; let sa = 0;
    for (let i = 0; i < P.length; i++) { const q = P[i]; if (i) sa += Math.hypot(q.x - P[i - 1].x, q.z - P[i - 1].z); if (Math.abs(q.x - TER.cx) > TER.L / 2 + 2 || Math.abs(q.z - TER.cz) > TER.L / 2 + 2 || (keep && !keep(q))) continue;
      const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], L = Math.hypot(b.x - a.x, b.z - a.z) || 1, o = off(q) + Math.min(mAmp, 0.25 * q.w0) * (Math.sin(sa * 0.55 * f) + 0.45 * Math.sin(sa * 1.7 * f + 1));
      pts.push(unwarp(q.x - (b.z - a.z) / L * o, q.z + (b.x - a.x) / L * o)); }
    return pts; };
  const joinTo = (pts, to) => { const e = pts[pts.length - 1]; if (!e) return pts; let b = to[0], bd = 1e9; for (const q of to) { const d = Math.hypot(q[0] - e[0], q[1] - e[1]); if (d < bd) { bd = d; b = q; } } if (bd < 2.5) pts.push(b); return pts; };
  const stroke = pts => { g.beginPath(); pts.forEach((q, i) => { const [X, Z] = px(q[0], q[1]); i ? g.lineTo(X, Z) : g.moveTo(X, Z); }); g.stroke(); };
  // Fluss im Haupttal südlich der Piste; Bäche der grossen Täler münden in den Fluss
  const river = along(TRUNK, () => 0, 0.4);
  const creeks = BIG.map(v => joinTo(along(v, () => 0, 0.12), river)).filter(c => c.length > 2);
  g.lineJoin = g.lineCap = 'round';
  g.strokeStyle = 'rgba(52,78,44,.5)'; g.lineWidth = 0.13 / kmPx; stroke(river);
  RIVERS.push({ p: kurve(river, 0.05), w: 0.026 }); creeks.forEach((c, i) => RIVERS.push({ p: kurve(c, 0.06), w: i ? 0.005 : 0.009 }));
  // Strassen: im Haupttal südlich des Flusses, eine ins Südtal, Landstrassen von Dorf zu Dorf, Zufahrt zum Flugplatz
  const road = along(TRUNK, q => 0.75 * q.w0, 0);
  ROADS.push({ p: kurve(road, 0.05), w: 0.006 }, { p: kurve(joinTo(along(BIG[0], q => 0.3 * q.w0, 0), road), 0.05), w: 0.004 });
  const link = (A, B, sd) => { const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8, k = Math.sin(u * Math.PI) * (0.1 * Math.sin(sd * 3.1) + 0.05 * Math.sin(sd + u * 7)); pts.push([lerp(A.x, B.x, u) - (B.z - A.z) * k, lerp(A.z, B.z, u) + (B.x - A.x) * k]); } ROADS.push({ p: kurve(pts, 0.04), w: 0.0045 }); };
  for (const [a, b] of [[0, 2], [0, 3], [2, 5], [5, 1], [2, 7], [3, 8], [8, 9], [9, 6], [6, 0], [6, 7], [10, 11], [11, 4]]) link(VILLAGES[a], VILLAGES[b], a * 3 + b);
  link({ x: 0.0, z: -0.315 }, VILLAGES[0], 2);
  for (const v of VILLAGES) { for (const st of v.streets) ROADS.push({ p: kurve(st, 0.03), w: 0.0032 });
    const [X, Z] = px(v.x, v.z), gr = g.createRadialGradient(X, Z, 0, X, Z, v.s * 0.5 / kmPx); gr.addColorStop(0, 'rgba(120,132,92,.5)'); gr.addColorStop(1, 'rgba(120,132,92,0)'); g.fillStyle = gr; g.beginPath(); g.arc(X, Z, v.s * 0.5 / kmPx, 0, TAU); g.fill(); }
  K.t.anisotropy = renderer.capabilities.getMaxAnisotropy(); K.t.needsUpdate = true;
  return K.t;
})();
// Detail in drei Kanälen, Mittel je um 0.75: R Gras und Wiese, G Baumkronen, B Fels mit Klüften. Kachel 512 px.
const detailTex = (() => {
  const N = 512, R = rnd(31), ch = [0, 1, 2].map(() => { const K = canvasTex(N, N); return K; });
  const wrap = (g, f) => { for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { g.save(); g.translate(ox, oy); f(g); g.restore(); } };
  { const g = ch[0].g; g.fillStyle = 'rgb(190,190,190)'; g.fillRect(0, 0, N, N);
    for (let i = 0; i < 260; i++) { const x = R() * N, y = R() * N, r = 10 + R() * 40, v = 165 + (R() * 55) | 0; wrap(g, q => { q.fillStyle = `rgba(${v},${v},${v},.35)`; q.beginPath(); q.ellipse(x, y, r, r * (0.5 + R() * 0.5), R() * 3, 0, TAU); q.fill(); }); }
    for (let i = 0; i < 9000; i++) { const v = 140 + (R() * 110) | 0; g.fillStyle = `rgba(${v},${v},${v},.5)`; g.fillRect(R() * N, R() * N, 1, 1 + R() * 3); } }
  { const g = ch[1].g; g.fillStyle = 'rgb(120,120,120)'; g.fillRect(0, 0, N, N);
    for (let i = 0; i < 520; i++) { const x = R() * N, y = R() * N, r = 9 + R() * 13; wrap(g, q => { const gr = q.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r); gr.addColorStop(0, 'rgb(255,255,255)'); gr.addColorStop(0.6, 'rgb(205,205,205)'); gr.addColorStop(1, 'rgba(110,110,110,0)'); q.fillStyle = gr; q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill(); }); } }
  { const g = ch[2].g; g.fillStyle = 'rgb(195,195,195)'; g.fillRect(0, 0, N, N);
    for (let i = 0; i < 700; i++) { const v = 150 + (R() * 100) | 0, x = R() * N, y = R() * N, w = 20 + R() * 70, hh = 3 + R() * 10; wrap(g, q => { q.fillStyle = `rgba(${v},${v},${v},.55)`; q.save(); q.translate(x, y); q.rotate(-0.3 + R() * 0.25); q.fillRect(0, 0, w, hh); q.restore(); }); }
    g.strokeStyle = 'rgba(70,70,70,.6)'; for (let i = 0; i < 90; i++) { let x = R() * N, y = R() * N; g.lineWidth = 0.6 + R() * 1.4; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (R() - 0.3) * 18; y += (R() - 0.5) * 22; g.lineTo(x, y); } g.stroke(); } }
  const out = canvasTex(N, N), o = out.g.createImageData(N, N), d = [0, 1, 2].map(i => ch[i].g.getImageData(0, 0, N, N).data);
  for (let k = 0; k < N * N * 4; k += 4) { o.data[k] = d[0][k]; o.data[k + 1] = d[1][k]; o.data[k + 2] = d[2][k]; o.data[k + 3] = 255; }
  out.g.putImageData(o, 0, 0);
  out.t.wrapS = out.t.wrapT = T.RepeatWrapping; out.t.anisotropy = renderer.capabilities.getMaxAnisotropy(); out.t.needsUpdate = true; return out.t;
})();
// Schutzbereich direkt im Boden gezeichnet (kein Flackern): Ringe der Kategorien, gesperrter Südteil schraffiert, Korridor der VPT
const ZONE = {
  uRing: { value: new T.Vector4(0, 0, 0, 0) }, uRingR: { value: new T.Vector4(...CATK.map(k => CAT_R[k] * NMK)) }, uSel: { value: 0 }, uSelC: { value: new T.Color('#7c3aed') },
  uC0: { value: new T.Color(CATS.A.c) }, uC1: { value: new T.Color(CATS.B.c) }, uC2: { value: new T.Color(CATS.C.c) }, uC3: { value: new T.Color(CATS.D.c) },
  uSouth: { value: 0 }, uHalfRwy: { value: RWY_LEN / 2 }, uVpt: { value: 0 }, uVptW: { value: VPT_HALF }, uVptP: { value: [...Array(28)].map(() => new T.Vector2()) },
};
const ZONE_GLSL = `varying vec2 vXZ; uniform vec4 uRing; uniform vec4 uRingR; uniform float uSel; uniform vec3 uSelC; uniform vec3 uC0; uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uC3;
uniform float uSouth; uniform float uHalfRwy; uniform float uVpt; uniform float uVptW; uniform vec2 uVptP[28];
float ln(float e, float w, float px){ return 1.0 - smoothstep(w * px, (w + 1.0) * px, abs(e)); }
vec3 zone(vec3 c){
  float d = length(vec2(vXZ.x - clamp(vXZ.x, -uHalfRwy, uHalfRwy), vXZ.y)), px = max(fwidth(d), 0.0005), south = smoothstep(0.0, 0.02, vXZ.y);
  float keep = uSouth > 0.5 ? 1.0 - south : 1.0;
  if (uSel > 0.0) {
    float inn = 1.0 - smoothstep(uSel - px, uSel, d);
    c = mix(c, uSelC, keep * inn * (0.05 + 0.3 * exp(-max(uSel - d, 0.0) / 0.35)));   // aussen ein weicher Saum, innen bleibt die Landschaft
    if (uSouth > 0.5 && d < uSel) { float st = abs(fract((vXZ.x + vXZ.y) / 0.95) - 0.5) * 2.0; c = mix(c, vec3(0.86, 0.16, 0.2), south * (0.17 + (0.27 + 0.2 * smoothstep(0.008, 0.03, px)) * smoothstep(0.58 - 0.5 * fwidth(st), 0.58 + 0.5 * fwidth(st), st))); }
    if (uSouth > 0.5) c = mix(c, vec3(0.86, 0.16, 0.2), 0.95 * step(d, uSel) * ln(vXZ.y, 1.2, max(fwidth(vXZ.y), 0.0005)));
  }
  vec4 L = uRing * vec4(ln(d - uRingR.x, 1.3, px), ln(d - uRingR.y, 1.3, px), ln(d - uRingR.z, 1.3, px), ln(d - uRingR.w, 1.3, px));
  c = mix(c, uC0, L.x); c = mix(c, uC1, L.y); c = mix(c, uC2, L.z); c = mix(c, uC3, L.w);
  if (uVpt > 0.5) {
    float m = 1e3; for (int i = 0; i < 27; i++) { vec2 a = uVptP[i], b = uVptP[i + 1] - a, p = vXZ - a; float u = clamp(dot(p, b) / max(dot(b, b), 1e-6), 0.0, 1.0); m = min(m, length(p - b * u)); }
    float q = max(fwidth(m), 0.0005);
    c = mix(c, vec3(0.05, 0.65, 0.9), 0.24 * (1.0 - smoothstep(uVptW - q, uVptW, m))); c = mix(c, vec3(0.02, 0.5, 0.8), ln(m - uVptW, 1.2, q)); c = mix(c, vec3(1.0), ln(m, 1.0, q));
  }
  return c;
}
`;
const groundMat = new T.MeshStandardMaterial({ map: groundTex, roughness: 1, metalness: 0, envMapIntensity: 0.15 });
groundMat.onBeforeCompile = sh => {
  Object.assign(sh.uniforms, ZONE);
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vXZ; varying vec3 vNw; varying float vH;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  vXZ = (modelMatrix * vec4(position, 1.0)).xz; vNw = normal; vH = position.y;');
  sh.uniforms.tDet = { value: detailTex }; sh.uniforms.uDorf = { value: VILLAGES.map(v => V(v.x, v.z, v.s)) }; sh.uniforms.tMask = { value: maskTex };
  // Nah: Felder, Baumkronen im Wald, Klüfte im Fels, Flecken in der Wiese (zwei Massstäbe, 58 m und 410 m je Kachel)
  sh.fragmentShader = sh.fragmentShader.replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\nuniform sampler2D tDet; uniform sampler2D tMask; uniform vec3 uDorf[12]; varying vec3 vNw; varying float vH;\n' + ZONE_GLSL + NATUR_GLSL)
    .replace('#include <fog_fragment>', 'gl_FragColor.rgb = zone(gl_FragColor.rgb);\n#include <fog_fragment>')
    .replace('#include <map_fragment>', `
  vec3 g = texture2D(map, vUv).rgb, mk = texture2D(tMask, vUv).rgb, d1 = texture2D(tDet, vUv * 1200.0).rgb, d2 = texture2D(tDet, vUv * 170.0).rgb;
  float px = max(length(fwidth(vXZ)) * 0.7, 0.0002), slo = length(vNw.xz) / max(vNw.y, 0.1);
  float wald = smoothstep(0.36, 0.62, mk.r + (vn(vXZ * 21.0) - 0.5) * 0.42 + (vn(vXZ * 63.0) - 0.5) * 0.25);
  float flach = (1.0 - smoothstep(0.13, 0.2, slo)) * (1.0 - smoothstep(0.85, 1.0, vH));
  float platz = 1.0 - smoothstep(0.0, 0.004, max(abs(vXZ.x) - 1.75, abs(vXZ.y + 0.06) - 0.33));
  g = mix(g, mix(vec3(0.33, 0.44, 0.19), vec3(0.44, 0.52, 0.26), vn(vXZ * 3.1)) * (0.9 + 0.2 * vn(vXZ * 17.0)), 0.65 * (1.0 - smoothstep(0.05, 0.16, slo)) * (1.0 - smoothstep(0.85, 1.0, vH)));
  if (flach > 0.01 && px < 0.25) { float dorf = 0.0; for (int i = 0; i < 12; i++) dorf = max(dorf, 1.0 - smoothstep(0.28, 0.46, length(vXZ - uDorf[i].xy) / uDorf[i].z + 0.12 * (vn(vXZ * 14.0) - 0.5)));
    g = mix(g, mix(acker(vXZ, px), mix(vec3(0.33, 0.43, 0.20), vec3(0.45, 0.49, 0.29), vn(vXZ * 48.0)), dorf), flach * 0.95); }
  { float mb = step(0.5, fract(vXZ.y / 0.022)) * 2.0 - 1.0; g = mix(g, vec3(0.40, 0.505, 0.25) * (1.0 + 0.035 * mb * (1.0 - smoothstep(0.004, 0.012, px))) * (0.94 + 0.12 * vn(vXZ * 24.0)), platz); }
  vec3 wc = mix(vec3(0.115, 0.205, 0.11), vec3(0.205, 0.30, 0.13), 0.55 * vn(vXZ * 40.0) + 0.45 * vn(vXZ * 4.0));
  g = mix(g, wc, wald * (1.0 - platz) * 0.9);
  g = mix(g, vec3(0.47, 0.455, 0.41) * (0.62 + 0.6 * d2.b), mk.g * 0.6);
  float dd = mix(mix(d1.r, d2.r, 0.45), mix(d1.g, d2.g, 0.35), wald);
  dd = mix(dd, mix(d1.b, d2.b, 0.5), mk.g); dd = mix(dd, 0.75, mk.b * 0.75);
  diffuseColor.rgb *= g * (0.5 + 0.667 * dd) * wolkenschatten(vXZ);`);
};
themeHooks.push(d => { groundMat.color.set(d ? '#7a8594' : '#ffffff'); });
(function terrainMesh() {
  const n = TER.n, geo = new T.PlaneGeometry(TER.L, TER.L, n, n); geo.rotateX(-Math.PI / 2);
  const P = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < P.count; i++) { const ii = i % (n + 1), jj = Math.floor(i / (n + 1)); P.setY(i, TER.H[jj * (n + 1) + ii]); uv.setXY(i, ii / n, 1 - jj / n); }
  geo.computeVertexNormals();
  const m = mesh(geo, groundMat, ENV, [TER.cx, 0, TER.cz]); m.raycast = () => {};
})();
// Umland bis zum Horizont: grob, gleiche Höhenfunktion wie das Gitter (Täler und Vorland laufen weiter), Farben je Punkt; innen versenkt
const farMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, envMapIntensity: 0.2 });
farMat.onBeforeCompile = sh => {
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vXZ; varying vec3 vNw; varying float vH;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  vXZ = (modelMatrix * vec4(position, 1.0)).xz; vNw = normal; vH = position.y;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vXZ; varying vec3 vNw; varying float vH;\n' + NATUR_GLSL).replace('#include <color_fragment>', `#include <color_fragment>
  { float px = max(length(fwidth(vXZ)) * 0.7, 0.0002), fl = (1.0 - smoothstep(0.05, 0.1, length(vNw.xz) / max(vNw.y, 0.1))) * (1.0 - smoothstep(0.85, 1.0, vH)); vec3 g = vColor;
    if (px < 0.25) g = mix(g, acker(vXZ, px) * 0.87, fl * 0.95); g = mix(g, vec3(0.15, 0.24, 0.12), fl * 0.85 * smoothstep(0.6, 0.64, fb(vXZ * 0.62 + 40.0)));
    diffuseColor.rgb = diffuse * g * wolkenschatten(vXZ); }`);
};
themeHooks.push(d => farMat.color.set(d ? '#768190' : '#ffffff'));
(function farTerrain() {
  const L = 330, n = COARSE ? 66 : 132, geo = new T.PlaneGeometry(L, L, n, n); geo.rotateX(-Math.PI / 2);
  const P = geo.attributes.position, col = new Float32Array(P.count * 3), c = new T.Color(), cV = new T.Color('#62743f'), cF = new T.Color('#34503a'), cA = new T.Color('#8e9064'), cR = new T.Color('#86817a'), cS = new T.Color('#f0f3f7');
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i) + TER.cx, z = P.getZ(i) + TER.cz, inside = Math.max(Math.abs(x - TER.cx), Math.abs(z - TER.cz)) < TER.L / 2 - 5.1, ring = Math.max(Math.abs(x - TER.cx), Math.abs(z - TER.cz)) < TER.L / 2 - 0.1;
    const h = inside ? -0.6 : hT(x, z) - (ring ? 0.05 : 0.01);
    P.setY(i, h);
    const nz = fbm(x * 0.2, z * 0.2, 2) - 0.5;
    c.copy(cV).lerp(cF, sstep(0.7, 1.0, h)).lerp(cA, sstep(1.85, 2.05, h + nz * 0.3)).lerp(cR, sstep(2.2, 2.5, h + nz * 0.3)).lerp(cS, sstep(2.6, 2.8, h + nz * 0.4));
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const m = mesh(geo, farMat, ENV, [TER.cx, 0, TER.cz]); m.raycast = () => {};
})();
// Häuser mit Satteldach, Kirchen mit Turm, als Instanzen (Farben je Haus)
(function houses() {
  const R = rnd(8), base = new T.BoxGeometry(0.012, 0.007, 0.009); base.translate(0, 0.0035 - 0.002, 0);
  const roof = (() => { const w = 0.0068, h = 0.0042, L = 0.0068, p = [-L, 0, -w, L, 0, -w, L, h, 0, -L, h, 0, -L, 0, w, L, 0, w], ix = [0, 2, 1, 0, 3, 2, 4, 5, 2, 4, 2, 3, 0, 4, 3, 1, 2, 5]; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); const n = g.toNonIndexed(); n.computeVertexNormals(); n.translate(0, 0.005, 0); return n; })();
  const pts = []; for (const v of VILLAGES) for (const h of v.houses) pts.push([h[0], hAt(h[0], h[1]), h[1], -h[2], h[3], h[4]]);
  for (const f of FARMS) { const c = Math.cos(f[2]), n = Math.sin(f[2]); pts.push([f[0], hAt(f[0], f[1]), f[1], -f[2], 1.1, f[4]], [f[0] - n * 0.024, hAt(f[0] - n * 0.024, f[1] + c * 0.024), f[1] + c * 0.024, -f[2] - 1.57, 2.1, (f[4] * 3.3) % 1]); }
  const wall = ['#cfc9bd', '#c6b9a3', '#d3d0c9', '#b5a78f', '#c9bca6'], rf = ['#73402f', '#7f4c38', '#5f5a55', '#633829', '#4d4945', '#85593f'];
  const mk = (geo, cols, k) => { const m = new T.InstancedMesh(geo, mStd('#ffffff', { roughness: 0.9, envMapIntensity: 0.15 }), pts.length), m4 = new T.Matrix4(), q = new T.Quaternion(), sc = V(1, 1, 1), c = new T.Color(); pts.forEach((p, i) => { q.setFromAxisAngle(V(0, 1, 0), p[3]); sc.set(p[4], 0.9 + 0.3 * ((p[5] * 7) % 1), 1); m4.compose(V(p[0], p[1], p[2]), q, sc); m.setMatrixAt(i, m4); m.setColorAt(i, c.set(cols[(p[5] * k * cols.length | 0) % cols.length])); }); m.raycast = () => {}; ENV.add(m); return m; };
  mk(base, wall, 1); mk(roof, rf, 3.7).material.side = T.DoubleSide;
  const st = mStd('#cdc8bc', { roughness: 0.9, envMapIntensity: 0.12 }), sp = mStd('#4a5550', { roughness: 0.6, metalness: 0.2, envMapIntensity: 0.3 });
  for (const v of VILLAGES) { const y = hAt(v.x, v.z), ch = group(ENV, [v.x, y, v.z]); ch.rotation.y = -Math.atan2(v.streets[0][1][1] - v.z, v.streets[0][1][0] - v.x) + 0.6;
    mesh(new T.BoxGeometry(0.026, 0.011, 0.012), st, ch, [0, 0.0045, 0.02]); mesh(new T.BoxGeometry(0.007, 0.03, 0.007), st, ch, [0.016, 0.013, 0.02]); mesh(new T.ConeGeometry(0.0055, 0.016, 4), sp, ch, [0.016, 0.036, 0.02], [0, Math.PI / 4, 0]); }
})();
// höchste Stelle des Geländes im Südteil je Kategorie (für die OCA ohne gesperrten Sektor), aus dem Gitter
(function southTops() {
  const n = TER.n; for (const k of CATK) SOUTH[k] = 0;
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = TER.cx - TER.L / 2 + i / n * TER.L, z = TER.cz - TER.L / 2 + j / n * TER.L; if (z <= 0) continue; const d = rwyDist(x, z), ft = TER.H[j * (n + 1) + i] / FTK; for (const k of CATK) if (d <= CAT_R[k] * NMK && ft > SOUTH[k]) SOUTH[k] = ft; }
  for (const k of CATK) SOUTH[k] = up10(SOUTH[k]);
})();
