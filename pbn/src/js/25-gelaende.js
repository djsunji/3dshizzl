// Gelände: erfundenes Alpental um Talheim. Berge aus Rauschen, darin ausgeschnitten: das Haupttal entlang des Endanflugs (060/240),
// das gewundene Seitental der RNP-AR-Bahn mit einem Sporn, um den die RF-Kurven führen, ein weites Becken mit See südwestlich
// der Piste (Fehlanflug) und offenes Hügelland im Nordosten (T-Anordnung der RNP Z). Gemalte Textur (Wiesen, Felder, Wald, Fels, Schnee),
// Piste mit Anflugbefeuerung, Dörfer, See. Abseits der Verfahren schärferes Hochgebirge; auf dem Gitter Erosionsrinnen
// (nur absenkend, die Freiheit über den Bahnen bleibt). Textur nach Höhenstufen: Talboden mit Feldern, Bergwald bis zur
// ausgefransten Waldgrenze mit Lawinenzügen, Alpweiden, Fels mit Bänderung, Geröll in Mulden, Schnee nach Höhe und Exposition.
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
// Linienzüge mit Talboden (km) und Breite: w0 = halbe Breite des flachen Bodens, w1 = ab hier volle Berge
const CARVE = (() => {
  const L = [], pY = buildPath('y', {}), thrEl = THR_FT * FTK;
  const poly = (pts, f, w0, w1) => { const P = pts.map(p => ({ x: p[0], z: p[1], f: p[2], w0: p[3] === undefined ? w0 : p[3], w1: p[4] === undefined ? w1 : p[4] })); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of P) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); } L.push({ P, box: [x0, x1, z0, z1], wmax: Math.max(...P.map(p => p.w1)) }); };
  // Seitental der RNP Y: Boden steigt nach Norden auf 0.95 km
  const ar = []; for (let s = -4; s <= pY.sThr; s += 0.25) { const q = sampleAt(pY, Math.max(0, s)), x = s < 0 ? q.x : q.x, z = s < 0 ? q.z + s : q.z, u = clamp(s / pY.sThr, 0, 1); ar.push([x, z, lerp(1.0, thrEl, Math.pow(u, 0.7)), lerp(0.55, 0.85, u), lerp(2.1, 2.7, u)]); }
  poly(ar);
  // Haupttal: von der Schwelle nach Nordosten, öffnet sich ins Hügelland
  const mv = []; for (let t = -3; t <= 26; t += 0.5) { const d = dirT(60); mv.push([d.x * t, d.z * t, thrEl - 0.04 * sstep(0, 16, t), 1.3 + Math.max(0, t) * 0.07, 3.5 + Math.max(0, t) * 0.1]); }
  poly(mv);
  return L;
})();
// Abstand zu einem Linienzug: kleinster Abstand und Boden, Breiten an der nächsten Stelle
function carveAt(c, x, z) {
  const b = c.box, m = c.wmax; if (x < b[0] - m || x > b[1] + m || z < b[2] - m || z > b[3] + m) return null;
  let bd = 1e9, bf = 0, b0 = 0, b1 = 0; const P = c.P;
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], q = P[i], dx = q.x - a.x, dz = q.z - a.z, L2 = dx * dx + dz * dz, u = L2 > 0 ? clamp(((x - a.x) * dx + (z - a.z) * dz) / L2, 0, 1) : 0;
    const ex = a.x + dx * u - x, ez = a.z + dz * u - z, d = ex * ex + ez * ez;
    if (d < bd) { bd = d; bf = lerp(a.f, q.f, u); b0 = lerp(a.w0, q.w0, u); b1 = lerp(a.w1, q.w1, u); }
  }
  return { d: Math.sqrt(bd), f: bf, w0: b0, w1: b1 };
}
// Höhe (km) des Geländes
const BASIN = { x: -4.5, z: 4.8, a: 7.5, b: 5.8, f: THR_FT * FTK - 0.02 };
const PLAIN = { x: 19.5, z: -11, r: 9.5 };
function mtnH(x, z) { return 1.15 + 0.55 * fbm(x * 0.03 + 4, z * 0.03 - 2, 3) + 1.55 * Math.pow(ridged(x * 0.14 + 3.1, z * 0.14 + 7.3), 1.45) + 0.28 * ridged(x * 0.45 + 1.7, z * 0.45 - 0.4) + 0.06 * fbm(x * 1.2, z * 1.2, 2); }
// Hochgebirge abseits der Verfahren: schärfere Grate, tiefere Mulden, Gipfel bis gut 3,500 m (nach aussen eingeblendet, siehe hT)
function mtnHigh(x, z) {
  const wx = x + 2.2 * (fbm(x * 0.05 + 9, z * 0.05, 2) - 0.5), wz = z + 2.2 * (fbm(x * 0.05, z * 0.05 + 4, 2) - 0.5);
  return 0.55 + 0.5 * fbm(x * 0.03 + 4, z * 0.03 - 2, 3) + 2.9 * Math.pow(ridged(wx * 0.12 + 3.1, wz * 0.12 + 7.3), 2.1) + 0.3 * ridged(x * 0.45 + 1.7, z * 0.45 - 0.4) + 0.06 * fbm(x * 1.2, z * 1.2, 2);
}
function hT(x, z) {
  const wig = 0.35 * (fbm(x * 0.25 + 5, z * 0.25, 3) - 0.5), rs = CARVE.map(c => carveAt(c, x, z));
  // Abstand (km) ausserhalb der Ränder von Tälern, Becken und Hügelland: nahe bei den Verfahren bleibt die ruhigere Form
  let dOut = Math.hypot(x - PLAIN.x, z - PLAIN.z) - PLAIN.r - 4.5;
  for (const r of rs) if (r) dOut = Math.min(dOut, r.d - r.w1);
  { const ex = (x - BASIN.x) / BASIN.a, ez = (z - BASIN.z) / BASIN.b; dOut = Math.min(dOut, (Math.sqrt(ex * ex + ez * ez) - 1) * Math.min(BASIN.a, BASIN.b) - 2.8); }
  const wh = sstep(1, 5, dOut), mt = wh <= 0 ? mtnH(x, z) : wh >= 1 ? mtnHigh(x, z) : lerp(mtnH(x, z), mtnHigh(x, z), wh);
  let h = mt;
  for (const r of rs) { if (!r) continue; const m = Math.pow(sstep(r.w0 + wig, r.w1 + wig, r.d), 1.5), fl = r.f + 0.02 * fbm(x * 0.6, z * 0.6, 3); h = Math.min(h, fl + (mt - fl) * m); }
  // Becken im Südwesten (Ellipse)
  { const ex = (x - BASIN.x) / BASIN.a, ez = (z - BASIN.z) / BASIN.b, e = Math.sqrt(ex * ex + ez * ez), d = (e - 1) * Math.min(BASIN.a, BASIN.b), m = Math.pow(sstep(0 + wig, 2.8 + wig, d), 1.15), fl = BASIN.f + 0.025 * fbm(x * 0.5, z * 0.5, 3); h = Math.min(h, fl + (mt - fl) * m); }
  // Hügelland im Nordosten
  { const d = Math.hypot(x - PLAIN.x, z - PLAIN.z) - PLAIN.r, hills = 0.38 + 0.22 * fbm(x * 0.12, z * 0.12, 4), m = Math.pow(sstep(0 + wig * 2, 4.5 + wig, d), 1.2); h = Math.min(h, hills + (mt - hills) * m); }
  return h;
}

/* ---------- Gitter (Höhen einmal rechnen) ---------- */
const COARSE = matchMedia('(pointer: coarse)').matches;
const TER = { cx: 5, cz: -5, L: 70, n: COARSE ? 320 : 440 };     // 70 km Kantenlänge, 160 m Raster (Handy 220 m)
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
const LAKE = { x: -7.6, z: 6.6, a: 2.4, b: 1.3, rot: 0.5, y: BASIN.f - 0.004 };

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
  const R = rnd(5), towns = [[1.2, 1.4, 1.6], [6, -4.8, 0.9], [-3.6, 6.4, 1.1], [-9.5, 3.5, 0.8], [13, -6.8, 1.0], [18, -13, 0.9], [21, -4, 1.1], [-1.8, -14, 0.6], [-3, 2.5, 0.7]];
  const inRwy = (x, z) => { const u = (x - THR.x) * dirT(RWY_TRK).x + (z - THR.z) * dirT(RWY_TRK).z, v = (x - THR.x) * dirT(RWY_TRK + 90).x + (z - THR.z) * dirT(RWY_TRK + 90).z; return u > -1.2 && u < RWY_LEN + 0.6 && Math.abs(v) < 0.42; };
  return towns.map(([x, z, s]) => {
    const a0 = R() * Math.PI, streets = [[a0, 0.75 * s], [a0 + 1.4 + R() * 0.4, 0.42 * s], [a0 - 1.2 - R() * 0.4, 0.32 * s]], houses = [];
    for (const [a, len] of streets) {
      const d = [Math.cos(a), Math.sin(a)];
      for (let t = 0.03; t < len; t += 0.024 + R() * 0.02) for (const side of [-1, 1]) {
        if (R() < 0.2) continue;
        const off = side * (0.016 + R() * 0.012), px = x + d[0] * t - d[1] * off, pz = z + d[1] * t + d[0] * off;
        if (inRwy(px, pz) || Math.abs(hAt(px + 0.03, pz) - hAt(px - 0.03, pz)) > 0.012) continue;
        houses.push([px, pz, a + (R() - 0.5) * 0.15, 0.8 + R() * 0.6, R()]);
      }
    }
    return { x, z, s, streets, houses };
  });
})();
let maskTex = null;
const groundTex = (() => {
  const N = matchMedia('(pointer: coarse)').matches || renderer.capabilities.maxTextureSize < 4096 ? 2048 : 3072, K = canvasTex(N, N), g = K.g, R = rnd(11);
  const img = g.createImageData(N, N), D = img.data, kmPx = TER.L / N;
  // Maske in halber Auflösung: R Wald, G Fels, B Schnee (für die Detailtextur im Shader)
  const NM = N / 2, MK = canvasTex(NM, NM), mImg = MK.g.createImageData(NM, NM), MD = mImg.data;
  const col = (r, gg, b) => [r / 255, gg / 255, b / 255];
  const cMead = col(98, 124, 66), cMead2 = col(124, 140, 78), cMead3 = col(150, 150, 96), cMead4 = col(80, 108, 58), cFor = col(32, 54, 36), cFor2 = col(48, 70, 42), cLeaf = col(66, 94, 50);
  const cRock = col(128, 122, 114), cRock2 = col(88, 84, 80), cLime = col(168, 162, 150), cSnow = col(240, 243, 247), cScree = col(158, 152, 140), cAlp = col(136, 140, 86), cAlp2 = col(158, 146, 98);
  const mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  // Felder: Streifen quer zum Tal (Achse 060), darin Parzellen verschiedener Länge; meist Wiesen, dazwischen Äcker, manche mit Hecke
  const dF = dirT(60), qF = dirT(150), fieldCols = [col(104, 132, 66), col(118, 142, 72), col(92, 120, 60), col(130, 146, 80), col(176, 164, 110), col(142, 124, 88), col(112, 138, 62), col(188, 176, 124), col(98, 126, 58), col(150, 152, 90)];
  for (let py = 0; py < N; py++) for (let px = 0; px < N; px++) {
    const x = TER.cx - TER.L / 2 + (px + 0.5) * kmPx, z = TER.cz - TER.L / 2 + (py + 0.5) * kmPx;
    const L = land(x, z), { h, gx, gz, sl, cv, n1, n2, n3, forest, rock, snow } = L;
    let c = mix(mix(cMead, cMead2, n1), cMead3, sstep(0.55, 0.8, vnoise(x * 0.9 + 5, z * 0.9)) * 0.5 * (1 - sstep(0.05, 0.15, sl)));
    c = mix(c, cMead4, sstep(0.45, 0.75, fbm(x * 0.35 - 3, z * 0.35 + 8, 3)) * 0.6);
    // Felder auf flachem Boden unter 1,100 m
    const fl = (1 - sstep(0.035, 0.07, sl)) * (1 - sstep(1.0, 1.15, h)) * sstep(0.3, 0.45, vnoise(x * 0.45 + 2, z * 0.45 - 6));
    if (fl > 0) {
      const u = x * dF.x + z * dF.z, v = x * qF.x + z * qF.z, iv = Math.floor(v / 0.13), sw = 0.2 + hsh(iv, 5) * 0.35, su = (u + hsh(iv, 3) * 2) / sw, iu = Math.floor(su), fu = su - iu, fv = v / 0.13 - iv;
      const r = hsh(iu, iv), fc = fieldCols[(r * fieldCols.length) | 0], hedge = hsh(iv, iu + 9) < 0.35 && (Math.min(fu, 1 - fu) * sw < 0.01 || Math.min(fv, 1 - fv) * 0.13 < 0.007);
      c = mix(c, hedge ? cFor2 : mix(fc, c, 0.25 + n2 * 0.2), fl * (hedge ? 0.8 : 0.6));
    }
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
  // See im Becken
  { const [X, Z] = px(LAKE.x, LAKE.z), s = 1 / kmPx; g.fillStyle = '#40688a'; g.beginPath();
    for (let i = 0; i <= 64; i++) { const t = i / 64 * TAU, r = 1 + 0.12 * Math.sin(t * 3 + 1) + 0.07 * Math.sin(t * 7), u = Math.cos(t) * LAKE.a * r, v = Math.sin(t) * LAKE.b * r; const xx = X + (u * Math.cos(LAKE.rot) - v * Math.sin(LAKE.rot)) * s, zz = Z + (u * Math.sin(LAKE.rot) + v * Math.cos(LAKE.rot)) * s; i ? g.lineTo(xx, zz) : g.moveTo(xx, zz); }
    g.fill(); }
  // Fluss durch das Haupttal in den See, gesäumt von Ufergehölz
  const river = () => { g.beginPath(); for (let t = 24; t >= -8; t -= 0.4) { const d = dirT(60), n = dirT(150), w = Math.sin(t * 0.45) * 0.5 + Math.sin(t * 1.3) * 0.15 + (t < 0 ? -t * 0.1 : 0) + 0.7; const [X, Z] = px(d.x * t + n.x * w, d.z * t + n.z * w); t === 24 ? g.moveTo(X, Z) : g.lineTo(X, Z); }
    const [X, Z] = px(LAKE.x + 1.6, LAKE.z - 0.9); g.lineTo(X, Z); g.stroke(); };
  g.lineJoin = 'round'; g.strokeStyle = 'rgba(46,72,42,.55)'; g.lineWidth = Math.max(3, 0.16 / kmPx); river();
  g.strokeStyle = '#4f80a8'; g.lineWidth = Math.max(1.5, 0.05 / kmPx); river();
  // Dörfer und Strasse durch das Tal
  g.strokeStyle = 'rgba(178,172,160,.8)'; g.lineWidth = Math.max(1, 0.02 / kmPx); g.beginPath();
  for (let t = 24; t >= -10; t -= 0.5) { const d = dirT(60), n = dirT(150), w = -0.9 + Math.sin(t * 0.3) * 0.3; const [X, Z] = px(d.x * t + n.x * w, d.z * t + n.z * w); t === 24 ? g.moveTo(X, Z) : g.lineTo(X, Z); } g.stroke();
  for (const v of VILLAGES) {
    const [X, Z] = px(v.x, v.z), gr = g.createRadialGradient(X, Z, 0, X, Z, v.s * 0.75 / kmPx);
    gr.addColorStop(0, 'rgba(150,146,132,.55)'); gr.addColorStop(1, 'rgba(150,146,132,0)'); g.fillStyle = gr; g.beginPath(); g.arc(X, Z, v.s * 0.75 / kmPx, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(205,198,184,.95)'; g.lineWidth = Math.max(1, 0.012 / kmPx);
    for (const [a, len] of v.streets) { g.beginPath(); g.moveTo(X, Z); g.lineTo(X + Math.cos(a) * len / kmPx, Z + Math.sin(a) * len / kmPx); g.stroke(); }
    for (const hh of v.houses) { const [hx, hz] = px(hh[0], hh[1]); g.fillStyle = 'rgba(120,112,98,.5)'; g.fillRect(hx - 0.6, hz - 0.6, 1.4, 1.4); }
  }
  // Flugplatz: helles Feld um die Piste
  { const [X, Z] = px((THR.x + RWY_END.x) / 2, (THR.z + RWY_END.z) / 2), d = dirT(RWY_TRK); g.save(); g.translate(X, Z); g.rotate(Math.atan2(d.z, d.x)); g.fillStyle = '#9fb08a'; g.fillRect(-1.7 / kmPx, -0.22 / kmPx, 3.4 / kmPx, 0.44 / kmPx); g.restore(); }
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
const groundMat = new T.MeshStandardMaterial({ map: groundTex, roughness: 1, metalness: 0, envMapIntensity: 0.15 });
groundMat.onBeforeCompile = sh => {
  sh.uniforms.tDet = { value: detailTex }; sh.uniforms.tMask = { value: maskTex };
  // Nah: Baumkronen im Wald, Klüfte im Fels, Flecken in der Wiese (zwei Massstäbe, 58 m und 410 m je Kachel)
  sh.fragmentShader = sh.fragmentShader.replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\nuniform sampler2D tDet; uniform sampler2D tMask;')
    .replace('#include <map_fragment>', `#include <map_fragment>
  vec3 mk = texture2D(tMask, vUv).rgb, d1 = texture2D(tDet, vUv * 1200.0).rgb, d2 = texture2D(tDet, vUv * 170.0).rgb;
  float dd = mix(mix(d1.r, d2.r, 0.45), mix(d1.g, d2.g, 0.35), mk.r);
  dd = mix(dd, mix(d1.b, d2.b, 0.5), mk.g); dd = mix(dd, 0.75, mk.b * 0.75);
  diffuseColor.rgb *= 0.5 + 0.667 * dd;`);
};
themeHooks.push(d => { groundMat.color.set(d ? '#59636f' : '#ffffff'); });
(function terrainMesh() {
  const n = TER.n, geo = new T.PlaneGeometry(TER.L, TER.L, n, n); geo.rotateX(-Math.PI / 2);
  const P = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < P.count; i++) { const ii = i % (n + 1), jj = Math.floor(i / (n + 1)); P.setY(i, TER.H[jj * (n + 1) + ii]); uv.setXY(i, ii / n, 1 - jj / n); }
  geo.computeVertexNormals();
  const m = mesh(geo, groundMat, ENV, [TER.cx, 0, TER.cz]); m.raycast = () => {};
})();
// Umland bis zum Horizont: grob, gleiche Höhenfunktion ohne Täler, Farben je Punkt; innen versenkt unter dem feinen Gitter
const farMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, envMapIntensity: 0.2 });
themeHooks.push(d => farMat.color.set(d ? '#56606d' : '#ffffff'));
(function farTerrain() {
  const L = 330, n = COARSE ? 90 : 140, geo = new T.PlaneGeometry(L, L, n, n); geo.rotateX(-Math.PI / 2);
  const P = geo.attributes.position, col = new Float32Array(P.count * 3), c = new T.Color(), cV = new T.Color('#6e8a56'), cF = new T.Color('#34503a'), cA = new T.Color('#8e9064'), cR = new T.Color('#86817a'), cS = new T.Color('#f0f3f7');
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i) + TER.cx, z = P.getZ(i) + TER.cz, inside = Math.abs(x - TER.cx) < TER.L / 2 - 0.1 && Math.abs(z - TER.cz) < TER.L / 2 - 0.1;
    const h = inside ? -0.6 : Math.abs(x - TER.cx) <= TER.L / 2 + 0.1 && Math.abs(z - TER.cz) <= TER.L / 2 + 0.1 ? hT(x, z) - 0.01 : mtnHigh(x, z) * (0.85 + 0.3 * fbm(x * 0.01, z * 0.01, 2));
    P.setY(i, h);
    const nz = fbm(x * 0.2, z * 0.2, 2) - 0.5;
    c.copy(cV).lerp(cF, sstep(0.7, 1.0, h)).lerp(cA, sstep(1.85, 2.05, h + nz * 0.3)).lerp(cR, sstep(2.2, 2.5, h + nz * 0.3)).lerp(cS, sstep(2.6, 2.8, h + nz * 0.4));
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const m = mesh(geo, farMat, ENV, [TER.cx, 0, TER.cz]); m.raycast = () => {};
})();
// See: glatte Fläche
(function lake() {
  const sh = new T.Shape(); for (let i = 0; i <= 64; i++) { const t = i / 64 * TAU, r = 1 + 0.12 * Math.sin(t * 3 + 1) + 0.07 * Math.sin(t * 7), u = Math.cos(t) * LAKE.a * r, v = Math.sin(t) * LAKE.b * r; const x = u * Math.cos(LAKE.rot) - v * Math.sin(LAKE.rot), z = u * Math.sin(LAKE.rot) + v * Math.cos(LAKE.rot); i ? sh.lineTo(x, -z) : sh.moveTo(x, -z); }
  const geo = new T.ShapeGeometry(sh, 2); geo.rotateX(-Math.PI / 2);
  const m = mesh(geo, new T.MeshStandardMaterial({ color: '#3a6280', roughness: 0.1, metalness: 0, envMapIntensity: 1.1 }), ENV, [LAKE.x, LAKE.y + 0.03, LAKE.z]);
  m.renderOrder = 1; m.material.polygonOffset = true; m.material.polygonOffsetFactor = -2;
})();

/* ---------- Piste 06/24, Anflugbefeuerung, PAPI, Dörfer ---------- */
const RWY = group(ENV, [THR.x, THR_FT * FTK, THR.z]);
RWY.rotation.y = -Math.atan2(dirT(RWY_TRK).z, dirT(RWY_TRK).x);   // +x des Halters = Pistenrichtung 240
(function runway() {
  const asph = mStd('#3b4048', { roughness: 0.9, envMapIntensity: 0.2 }), wht = new T.MeshBasicMaterial({ color: '#f4f4f4' });
  mesh(new T.BoxGeometry(RWY_LEN, 0.006, 0.045), asph, RWY, [RWY_LEN / 2, 0.001, 0]);
  mesh(new T.BoxGeometry(RWY_LEN + 0.1, 0.004, 0.09), mStd('#7e8a6e', { roughness: 1 }), RWY, [RWY_LEN / 2, -0.001, 0]);
  for (let u = 0.12; u < RWY_LEN - 0.1; u += 0.06) mesh(new T.BoxGeometry(0.03, 0.0008, 0.0009), wht, RWY, [u, 0.0045, 0]);
  for (const e of [0.012, RWY_LEN - 0.012]) for (let k = -7; k <= 7; k++) if (k) mesh(new T.BoxGeometry(0.03, 0.0008, 0.0018), wht, RWY, [e + (e > 1 ? -0.015 : 0.015), 0.0045, k * 0.0028]);
  for (const e of [0.3, RWY_LEN - 0.3]) for (const s of [-1, 1]) mesh(new T.BoxGeometry(0.045, 0.0008, 0.006), wht, RWY, [e, 0.0045, s * 0.011]);
  // Rollweg, Vorfeld, Halle
  mesh(new T.BoxGeometry(RWY_LEN * 0.8, 0.004, 0.018), asph, RWY, [RWY_LEN / 2, 0.0005, 0.12]);
  mesh(new T.BoxGeometry(0.4, 0.004, 0.09), mStd('#9aa0a6', { roughness: 0.9 }), RWY, [1.3, 0.0005, 0.19]);
  mesh(new T.BoxGeometry(0.09, 0.022, 0.05), mStd('#d9dde2', { roughness: 0.6 }), RWY, [1.1, 0.011, 0.26]);
  mesh(new T.BoxGeometry(0.06, 0.03, 0.03), mStd('#c4c9cf', { roughness: 0.6 }), RWY, [1.45, 0.015, 0.25]);
  // Abfertigungsgebäude mit Glasfront, Turm, Hallen mit Bogendach, Windsack
  const glass = mStd('#5f7a92', { roughness: 0.15, metalness: 0.4, envMapIntensity: 1 }), wallM = mStd('#e4e7ea', { roughness: 0.7 });
  mesh(new T.BoxGeometry(0.16, 0.012, 0.03), wallM, RWY, [1.3, 0.006, 0.25]); mesh(new T.BoxGeometry(0.15, 0.006, 0.0012), glass, RWY, [1.3, 0.007, 0.2345]);
  mesh(new T.CylinderGeometry(0.0028, 0.0034, 0.03, 10), wallM, RWY, [1.2, 0.015, 0.215]); mesh(new T.CylinderGeometry(0.0062, 0.005, 0.0055, 8), glass, RWY, [1.2, 0.0325, 0.215]); mesh(new T.CylinderGeometry(0.0068, 0.0068, 0.0012, 8), wallM, RWY, [1.2, 0.0358, 0.215]);
  for (const u of [1.62, 1.72]) { const hg = new T.CylinderGeometry(0.022, 0.022, 0.05, 16, 1, false, 0, Math.PI); hg.rotateX(Math.PI / 2); hg.scale(1, 0.55, 1); mesh(hg, mStd('#b9c0c7', { roughness: 0.5, metalness: 0.3 }), RWY, [u, 0, 0.24]); }
  mesh(new T.CylinderGeometry(0.0004, 0.0004, 0.008, 4), wallM, RWY, [0.25, 0.004, 0.06]); mesh(new T.ConeGeometry(0.0012, 0.005, 8, 1, true), mStd('#ff7a1a'), RWY, [0.2525, 0.0075, 0.06], [0, 0, Math.PI / 2]);
  // Anflugbefeuerung: 900 m Mittellinie mit Querbalken, PAPI links
  const L = new T.MeshBasicMaterial({ color: '#fff7d6' }), geoL = new T.BoxGeometry(0.006, 0.004, 0.006);
  for (let u = 0.03; u <= 0.9; u += 0.03) for (const k of [-1, 0, 1]) mesh(geoL, L, RWY, [-u, hAt(THR.x - dirT(RWY_TRK).x * u, THR.z - dirT(RWY_TRK).z * u) - THR_FT * FTK + 0.006, k * 0.003]);
  for (const u of [0.3, 0.6]) for (let k = -5; k <= 5; k++) mesh(geoL, L, RWY, [-u, 0.006, k * 0.004]);
  const papi = [new T.MeshBasicMaterial({ color: '#ff4040' }), new T.MeshBasicMaterial({ color: '#ffffff' })];
  for (let k = 0; k < 4; k++) mesh(new T.BoxGeometry(0.008, 0.005, 0.006), papi[k < 2 ? 0 : 1], RWY, [0.32, 0.004, -0.04 - k * 0.01]);
})();
// Häuser mit Satteldach, Kirchen mit Turm, als Instanzen (Farben je Haus)
(function houses() {
  const R = rnd(8), base = new T.BoxGeometry(0.012, 0.007, 0.009); base.translate(0, 0.0035 - 0.002, 0);
  const roof = (() => { const w = 0.0068, h = 0.0042, L = 0.0068, p = [-L, 0, -w, L, 0, -w, L, h, 0, -L, h, 0, -L, 0, w, L, 0, w], ix = [0, 2, 1, 0, 3, 2, 4, 5, 2, 4, 2, 3, 0, 4, 3, 1, 2, 5]; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); const n = g.toNonIndexed(); n.computeVertexNormals(); n.translate(0, 0.005, 0); return n; })();
  const pts = []; for (const v of VILLAGES) for (const h of v.houses) pts.push([h[0], hAt(h[0], h[1]), h[1], -h[2], h[3], h[4]]);
  const wall = ['#f1ebe0', '#e8dcc8', '#f6f3ee', '#d9cdb8', '#efe3cf'], rf = ['#8e3f2c', '#a24c33', '#6b6560', '#7a3a2a', '#57524e'];
  const mk = (geo, cols, k) => { const m = new T.InstancedMesh(geo, mStd('#ffffff', { roughness: 0.85, envMapIntensity: 0.3 }), pts.length), m4 = new T.Matrix4(), q = new T.Quaternion(), sc = V(1, 1, 1), c = new T.Color(); pts.forEach((p, i) => { q.setFromAxisAngle(V(0, 1, 0), p[3]); sc.set(p[4], 0.9 + 0.3 * ((p[5] * 7) % 1), 1); m4.compose(V(p[0], p[1], p[2]), q, sc); m.setMatrixAt(i, m4); m.setColorAt(i, c.set(cols[(p[5] * k * cols.length | 0) % cols.length])); }); m.raycast = () => {}; ENV.add(m); return m; };
  mk(base, wall, 1); mk(roof, rf, 3.7).material.side = T.DoubleSide;
  const st = mStd('#ece6da', { roughness: 0.8 }), sp = mStd('#3b4a45', { roughness: 0.6, metalness: 0.2 });
  for (const v of VILLAGES) { const y = hAt(v.x, v.z), ch = group(ENV, [v.x, y, v.z]); ch.rotation.y = -v.streets[0][0];
    mesh(new T.BoxGeometry(0.026, 0.011, 0.012), st, ch, [0, 0.0045, 0.02]); mesh(new T.BoxGeometry(0.007, 0.03, 0.007), st, ch, [0.016, 0.013, 0.02]); mesh(new T.ConeGeometry(0.0055, 0.016, 4), sp, ch, [0.016, 0.036, 0.02], [0, Math.PI / 4, 0]); }
})();
