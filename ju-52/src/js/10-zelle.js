/* Junkers Ju 52/3m, Teil 10: Zelle. Rumpf aus Wellblech mit glattem Fensterband, Führerraumverglasung, Türen, Tragflügel mit Rohrholmen, Hilfsflügel (Klappen und
   Querruder als Junkers-Doppelflügel), Leitwerk und Motorgondeln der Flügelmotoren.
   Stationen: d = Meter hinter der Rumpfnase, h = Meter über der Achse des mittleren Motors. at(d, h, z) rechnet in das Modell um: Schwerpunktnähe bei x = 0, Räder bei y = 0. */
const D0 = 5.4, H0 = 3.13;
const at = (d, h, z) => V(D0 - d, h + H0, z || 0);
const PETROL = '#16506a';

/* ---------- Attribut für das Wellblech: fn(Punkt, Nummer) -> [Lage quer zur Welle in m, Stärke] ---------- */
function wave(g, fn) { const p = g.attributes.position, a = new Float32Array(p.count * 2), v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const q = fn(v, i); a[i * 2] = q[0]; a[i * 2 + 1] = q[1]; } g.setAttribute('cw', new T.BufferAttribute(a, 2)); return g; }

/* ---------- Rumpfquerschnitte: [d, Oberkante, Schulter, halbe Breite, Unterkante, Eckradius unten, Wölbung n, m] ---------- */
const FUS = [
  [0.92, 0.46, 0, 0.46, -0.46, 0.46, 2, 2], [1.08, 0.55, 0, 0.56, -0.58, 0.55, 2.05, 2.02], [1.43, 0.63, 0.02, 0.67, -0.79, 0.6, 2.2, 2.05], [2.02, 0.70, 0.16, 0.77, -1.0, 0.5, 2.5, 2.1], [2.44, 0.95, 0.40, 0.83, -1.16, 0.4, 2.9, 2.25],
  [3.24, 1.29, 0.70, 0.865, -1.38, 0.3, 3.2, 2.4], [3.47, 1.33, 0.72, 0.87, -1.40, 0.28, 3.2, 2.4], [4.39, 1.39, 0.72, 0.87, -1.45, 0.26, 3.2, 2.4], [6.13, 1.38, 0.72, 0.87, -1.46, 0.26, 3.2, 2.4], [7.95, 1.34, 0.72, 0.87, -1.38, 0.26, 3.2, 2.4],
  [10.17, 1.25, 0.72, 0.86, -1.14, 0.24, 3.1, 2.35], [12.2, 1.14, 0.72, 0.76, -0.82, 0.2, 2.9, 2.3], [15.03, 1.03, 0.72, 0.47, -0.37, 0.14, 2.6, 2.2], [17.2, 0.94, 0.70, 0.2, 0.0, 0.08, 2.3, 2.1], [17.86, 0.9, 0.70, 0.075, 0.12, 0.04, 2, 2]
];
function fusAt(d) {
  let i = 0; while (i < FUS.length - 2 && d > FUS[i + 1][0]) i++; const a = FUS[Math.max(0, i - 1)], b = FUS[i], c = FUS[i + 1], e = FUS[Math.min(FUS.length - 1, i + 2)], t = clamp((d - b[0]) / (c[0] - b[0]), 0, 1), h = c[0] - b[0];
  return b.map((v, k) => { if (!k) return d; const m0 = i ? (c[k] - a[k]) / (c[0] - a[0]) : (c[k] - b[k]) / h, m1 = i < FUS.length - 2 ? (e[k] - b[k]) / (e[0] - b[0]) : (c[k] - b[k]) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * v + (t3 - 2 * t2 + t) * m0 * h + (3 * t2 - 2 * t3) * c[k] + (t3 - t2) * m1 * h; });
}
/* Halbe Breite des Rumpfs auf der Höhe h, vom Eckradius bis zur Wölbung des Dachs */
function hullZ(d, h) {
  const q = fusAt(d); if (h > q[2]) return q[3] * Math.pow(Math.max(0, 1 - Math.pow(clamp((h - q[2]) / (q[1] - q[2]), 0, 1), q[7])), 1 / q[6]);
  const c = q[4] + q[5]; if (h < c) return q[3] - q[5] + Math.sqrt(Math.max(0, q[5] * q[5] - (c - h) * (c - h))); return q[3];
}
/* Halber Ring von unten nach oben: Punkte [z, h, Wellenlage, Stärke] */
const BAND = [0.13, 0.15, 0.42, 0.70];
function halfRing(d, plain) {
  const q = fusAt(d), o = [], w = q[3], yb = q[4], rc = q[5], c = yb + rc, bd = d > 3.2 && d < 8.35 ? 0 : 1, st = plain ? 0 : 1;
  for (let k = 0; k < 4; k++) o.push([(w - rc) * k / 4, yb, 0, 0]);
  for (let k = 0; k <= 6; k++) { const a = PI / 2 * k / 6; o.push([w - rc + rc * Math.sin(a), c - rc * Math.cos(a), 0, k > 4 ? st : 0]); }
  const lo = Math.min(BAND[0], q[2] - 0.06); for (let k = 1; k < 6; k++) o.push([w, lerp(c, Math.max(lo, c + 0.01), k / 6), 0, st]);
  BAND.forEach((h, k) => o.push([w, clamp(h, c + 0.012 + k * 0.004, q[2] - 0.002), 0, k === 0 ? st : st * bd]));
  for (let k = 0; k <= 20; k++) { const a = PI / 2 * k / 20, s = Math.sin(a), x = Math.cos(a); o.push([w * Math.pow(x, 2 / q[6]), q[2] + (q[1] - q[2]) * Math.pow(s, 2 / q[7]), 0, k ? st : st * bd]); }
  let s = 0; const ref = 4 + 7 + 5 + 3; o[ref][2] = 0.70; for (let k = ref - 1; k >= 0; k--) { s += Math.hypot(o[k + 1][0] - o[k][0], o[k + 1][1] - o[k][1]); o[k][2] = 0.70 - s; } s = 0; for (let k = ref + 1; k < o.length; k++) { s += Math.hypot(o[k][0] - o[k - 1][0], o[k][1] - o[k - 1][1]); o[k][2] = 0.70 + s; }
  return o;
}
/* Rumpfschale einer Seite: s = -1 links, +1 rechts */
function shell(ds, s, plain, off, uv) {
  const meta = [], rings = ds.map(d => halfRing(d, plain).map(p => { meta.push(p); return at(d, p[1] - (off || 0) * (p[1] > 0.7 ? (p[1] - 0.7) / 0.6 : p[1] < -0.9 ? -1 : 0), s * Math.max(0, p[0] - (off || 0) * (p[0] > 0.02 ? 1 : 0))); }));
  const g = loft(rings, { open: true, uvf: uv }); if (s < 0) flipG(g); return wave(g, (v, i) => [meta[i][2], meta[i][3]]);
}
function flipG(g) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } g.computeVertexNormals(); return g; }

/* ---------- Seitentextur: Fenster und Türen als Löcher, Zierstreifen, Kennzeichen (frei erfunden) ---------- */
const TX = { d0: 3.2, dl: 14.8, h0: -1.6, hl: 3.1 };
const hullUV = p => { const d = D0 - p.x, h = p.y - H0; return [(d - TX.d0) / TX.dl, (p.z > 0 ? 0 : 0.5) + 0.5 * clamp((h - TX.h0) / TX.hl, 0.001, 0.999)]; };
/* Fenster: [d vorn oben, d vorn unten, d hinten unten, d hinten oben, h unten, h oben] */
const WINS = { l: [[3.72, 3.56, 4.30, 4.30, 0.20, 0.69], [4.42, 4.42, 5.16, 5.16, 0.20, 0.69], [5.28, 5.28, 6.02, 6.02, 0.20, 0.69], [6.14, 6.14, 6.88, 6.88, 0.20, 0.69], [7.00, 7.00, 7.90, 7.74, 0.20, 0.69]], r: [[4.42, 4.42, 5.16, 5.16, 0.20, 0.69], [5.28, 5.28, 6.02, 6.02, 0.20, 0.69], [6.14, 6.14, 6.88, 6.88, 0.20, 0.69], [7.00, 7.00, 7.90, 7.74, 0.20, 0.69]] };
const DOORS = { pax: { s: -1, d0: 9.02, d1: 9.88, h0: -0.72, h1: 0.69 }, cargo: { s: 1, d0: 8.30, d1: 10.17, h0: -0.74, h1: 0.69 }, crew: { s: 1, d0: 3.56, d1: 4.20, h0: -0.57, h1: 0.69 } };
const RWIN = { l: [[8.24, 8.24, 8.78, 8.78, 0.24, 0.66]], r: [] };                      // Waschraum- und Heckfenster
function holes(x, X, Y, s) {
  x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000';
  WINS[s].concat(RWIN[s]).forEach(w => { const P = [[w[0], w[5]], [w[1], w[4]], [w[2], w[4]], [w[3], w[5]]].map(p => [X(p[0]), Y(p[1])]), r = 9; x.beginPath(); P.forEach((p, i) => { const a = P[(i + 3) % 4], b = P[(i + 1) % 4], m = [(a[0] + p[0]) / 2, (a[1] + p[1]) / 2]; if (!i) x.moveTo(m[0], m[1]); x.arcTo(p[0], p[1], b[0], b[1], r); }); x.closePath(); x.fill(); });
  Object.values(DOORS).forEach(q => { if ((q.s < 0) !== (s === 'l')) return; x.fillRect(X(q.d0), Y(q.h1), X(q.d1) - X(q.d0), Y(q.h0) - Y(q.h1)); });
  x.globalCompositeOperation = 'source-over';
}
const REG = ['HB', 'JXU'];
function hullCanvas(W, H, kind) {
  return canvasTex(W, H, x => {
    ['l', 'r'].forEach((s, i) => {
      const X = d => (d - TX.d0) / TX.dl * W, Y = h => H * (i ? 1 : 0.5) - (h - TX.h0) / TX.hl * H / 2, m = W / TX.dl, mv = H / 2 / TX.hl;
      x.save(); x.beginPath(); x.rect(0, i ? H / 2 : 0, W, H / 2); x.clip(); x.fillStyle = kind === 'col' ? '#ffffff' : kind === 'pbr' ? 'rgb(0,108,200)' : '#d9d2c1'; x.fillRect(0, i ? H / 2 : 0, W, H / 2);
      const ink = kind === 'col' ? PETROL : 'rgb(0,110,20)';
      if (kind !== 'lin') {
        x.fillStyle = ink; x.fillRect(X(3.2), Y(0.12), X(10.4) - X(3.2), 0.055 * mv); x.fillRect(X(3.2), Y(0.80), X(10.4) - X(3.2), 0.055 * mv);
        x.beginPath(); x.moveTo(X(10.39), Y(0.80)); x.lineTo(X(10.95), Y(0.43)); x.lineTo(X(10.39), Y(0.065)); x.lineTo(X(10.39), Y(0.12)); x.lineTo(X(10.80), Y(0.43)); x.lineTo(X(10.39), Y(0.745)); x.fill();
        /* Kennzeichen hinter dem Fensterband, auf beiden Seiten von aussen lesbar */
        x.save(); x.translate(X(12.85), Y(0.34)); x.scale(s === 'r' ? -1 : 1, mv / m); x.font = '700 ' + 0.78 * m + 'px "Arial Narrow", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(REG.join('-'), 0, 0); x.restore();
        if (kind === 'col') { x.fillStyle = 'rgba(20,24,28,.5)'; for (let d = 4.39; d < 17; d += 1.74) x.fillRect(X(d), i ? H / 2 : 0, 2, H / 2); x.fillStyle = 'rgba(30,34,38,.10)'; x.fillRect(X(3.2), Y(-1.0), W, H); }          // Blechstösse und Schmutz an der Unterseite
      } else { x.fillStyle = '#7c5a3a'; x.fillRect(0, Y(0.06), W, H); x.fillStyle = '#5d4128'; x.fillRect(0, Y(0.09), W, 0.03 * mv); x.fillStyle = 'rgba(0,0,0,.10)'; for (let d = 3.4; d < 11; d += 0.86) x.fillRect(X(d), Y(0.06), 2, H); }
      holes(x, X, Y, s); x.restore();
    });
  });
}
const HULLTEX = hullCanvas(4096, 1024, 'col'); HULLTEX.hole = true; HULLTEX.anisotropy = 8;
const PBRTEX = hullCanvas(2048, 512, 'pbr'); PBRTEX.encoding = T.LinearEncoding;
MAT.hull = corrugate(M(0x9a9fa5, { roughness: 1, metalness: 1, map: HULLTEX, metalnessMap: PBRTEX, roughnessMap: PBRTEX, side: T.FrontSide, alphaTest: 0.5 })); MAT.hull.userData.at = 0.5;
MAT.liningH = M(0xffffff, { roughness: 0.92, map: hullCanvas(2048, 512, 'lin'), side: T.DoubleSide, alphaTest: 0.5 }); MAT.liningH.userData.at = 0.5; MAT.liningH.map.hole = true;
const SKIN = [MAT.hull, MAT.liningH];
function skinHole(map, uv) { const c = map.image, k = c._c || (c._c = c.getContext('2d', { willReadFrequently: true })); return k.getImageData(clamp(Math.floor(uv.x * c.width), 0, c.width - 1), clamp(Math.floor((1 - uv.y) * c.height), 0, c.height - 1), 1, 1).data[3] < 128; }

/* ---------- Rumpf ---------- */
const range = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
const pFus = part('fuselage', 'airframe'), pNose = part('nose-section', 'airframe'), pGlass = part('windows', 'airframe');
(function () {
  const ds = range(3.24, 10.4, 26).concat(range(10.7, 17.86, 22));
  [-1, 1].forEach(s => { pFus.g.add(mesh(shell(ds, s, false, 0, hullUV), MAT.hull)); });
  pFus.g.add(mesh(shell([17.86, 17.9], -1, true, 0), MAT.plain), mesh(shell([17.86, 17.9], 1, true, 0), MAT.plain));
  const end = halfRing(17.88, true), sh = []; end.forEach(p => sh.push(at(17.88, p[1], -p[0]))); end.slice(1, -1).reverse().forEach(p => sh.push(at(17.88, p[1], p[0]))); const cg = loft([sh, sh.map(p => p.clone().add(V(-0.02, 0, 0)))], { capB: true, solid: true }); pFus.g.add(mesh(cg, MAT.plain));
  /* Fensterrahmen und Türrahmen */
  [['l', -1], ['r', 1]].forEach(([k, s]) => WINS[k].concat(RWIN[k]).forEach(w => {
    const P = [[w[0], w[5]], [w[1], w[4]], [w[2], w[4]], [w[3], w[5]], [w[0], w[5]]], q = []; for (let i = 0; i < 4; i++) for (let t = 0; t < 4; t++) { const d = lerp(P[i][0], P[i + 1][0], t / 4), h = lerp(P[i][1], P[i + 1][1], t / 4); q.push(at(d, h, s * (hullZ(d, h) + 0.002))); } q.push(q[0].clone());
    pFus.g.add(mesh(sweep(q, 0.011, 5), MAT.frame));
    const gl = loft([[at(w[0], w[5], s * (hullZ(w[0], w[5]) - 0.012)), at(w[3], w[5], s * (hullZ(w[3], w[5]) - 0.012))], [at(w[1], w[4], s * (hullZ(w[1], w[4]) - 0.012)), at(w[2], w[4], s * (hullZ(w[2], w[4]) - 0.012))]], { open: true }); pGlass.g.add(mesh(gl, MAT.glass));
  }));
  /* Rippen im Rumpf: Spante, sichtbar bei durchsichtiger Haut */
  const pFr = part('frames', 'struct'), D = [3.24, 3.47, 4.39, 5.26, 6.13, 7.04, 7.95, 9.06, 10.17, 11.2, 12.2, 13.6, 15.03, 16.13, 17.2];
  D.forEach(d => { const r = halfRing(d, true), P = r.map(p => at(d, p[1], -(p[0] - (p[0] > 0.03 ? 0.02 : 0)))).concat(r.slice().reverse().map(p => at(d, p[1], p[0] - (p[0] > 0.03 ? 0.02 : 0)))); pFr.g.add(mesh(sweep(P, 0.014, 4), MAT.frame)); });
  [[0.70, 1], [-0.95, 1]].forEach(q => [-1, 1].forEach(s => { pFr.g.add(mesh(sweep(range(3.24, 17.2, 26).map(d => { const f = fusAt(d), h = q[0] > 0 ? q[0] : f[4] + f[5] * 0.4; return at(d, h, s * (hullZ(d, h) - 0.03)); }), 0.018, 5), MAT.frame)); }));
})();

/* ---------- Bugteil und Führerraum: glattes Blech, ebene Scheiben zwischen Stahlrohren ---------- */
/* Pfosten der Verglasung (linke Seite wird gespiegelt): Fuss und Kopf als [d, h, z] */
const POST = [[[2.08, 0.72, 0], [2.36, 1.10, 0]], [[2.12, 0.70, 0.38], [2.39, 1.09, 0.42]], [[2.24, 0.42, 0.70], [2.43, 1.00, 0.60]], [[2.42, 0.45, 0.785], [2.60, 0.89, 0.78]]];
const SILL = d => tab([[2.08, 0.72], [2.12, 0.70], [2.24, 0.42], [2.42, 0.45], [3.24, 0.67]], d), SILLZ = d => tab([[2.08, 0], [2.12, 0.38], [2.24, 0.70], [2.42, 0.785], [3.24, 0.862]], d);
const ROOF1 = [[3.24, 1.29, 0], [3.24, 1.285, 0.24], [3.24, 1.255, 0.46], [3.24, 1.17, 0.64], [3.24, 1.07, 0.745]].map(p => { p[1] = 1.29; let lo = 0.7, hi = 1.29; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (hullZ(3.24, m) > p[2]) lo = m; else hi = m; } p[1] = p[2] ? lo : 1.29; return p; });
const ROOF0 = [[2.36, 1.10, 0], [2.375, 1.10, 0.22], [2.39, 1.09, 0.42], [2.43, 1.00, 0.60], [2.60, 0.89, 0.78]];
(function () {
  const g = pNose.g, ds = range(0.92, 2.08, 14).concat([2.10, 2.12, 2.15, 2.18, 2.21, 2.24, 2.30, 2.36, 2.42], range(2.55, 3.24, 6)), N = 44;
  [-1, 1].forEach(s => {
    const rings = ds.map(d => {
      let P = halfRing(d, true).map(p => [p[0], p[1]]);
      if (d > 2.081) { const zs = SILLZ(d), hs = SILL(d), k = P.findIndex(p => p[1] >= hs - 0.03); P = P.slice(0, Math.max(4, k)); P = P.filter(p => p[1] < hs - 0.02); P.push([zs, hs]); }
      const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const o = [];
      for (let k = 0; k < N; k++) { const u = L[L.length - 1] * k / (N - 1); let i = 1; while (i < L.length - 1 && L[i] < u) i++; const t = clamp((u - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]), 0, 1); o.push(at(d, lerp(P[i - 1][1], P[i][1], t), s * lerp(P[i - 1][0], P[i][0], t))); } return o;
    });
    const geo = loft(rings, { open: true }); if (s < 0) flipG(geo); g.add(mesh(geo, MAT.plain));
    const bar = (a, b, r) => g.add(rod(at(a[0], a[1], s * a[2]), at(b[0], b[1], s * b[2]), r || 0.013, MAT.frame, 6)), quad = (a, b, c, d) => pGlass.g.add(mesh(loft([[a, b], [d, c]].map(r => r.map(p => at(p[0], p[1], s * p[2]))), { open: true }), MAT.glass));
    for (let i = 0; i < 3; i++) quad(POST[i][0], POST[i][1], POST[i + 1][1], POST[i + 1][0]);
    POST.forEach((p, i) => { if (i || s < 0) bar(p[0], p[1], 0.015); if (i) { bar(POST[i - 1][0], p[0], 0.013); bar(POST[i - 1][1], p[1], 0.013); } });
    /* Schiebefenster an der Seite und verglastes Dach */
    const S1 = [3.24, 0.67, 0.862], T1 = ROOF1[4]; quad(POST[3][0], POST[3][1], T1, S1); bar(POST[3][0], S1); bar(POST[3][1], T1); const m0 = [2.86, lerp(0.45, 0.67, 0.54), lerp(0.785, 0.862, 0.54)], m1 = [2.94, lerp(0.89, T1[1], 0.53), lerp(0.78, T1[2], 0.53)]; bar(m0, m1, 0.012); bar(S1, T1);
    for (let i = 0; i < 4; i++) { const a = ROOF0[i], b = ROOF0[i + 1], c = ROOF1[i + 1], d = ROOF1[i], pan = i === 3 ? 0 : 1; const geo = loft([[a, b], [d, c]].map(r => r.map(p => at(p[0], p[1], s * p[2]))), { open: true }); if (pan) pGlass.g.add(mesh(geo, MAT.glass)); else g.add(mesh(geo, MAT.plain)); if (i || s < 0) bar(a, d, 0.012); bar(b, c, 0.012); bar(d, c, 0.014); const ma = a.map((v, k) => (v + d[k]) / 2), mb = b.map((v, k) => (v + c[k]) / 2); bar(ma, mb, 0.009); }
  });
})();

/* ---------- Türen ---------- */
/* Blechfeld auf der Rumpfseite */
function patch(d0, d1, h0, h1, s, off, mat, nd, nh) { nd = nd || 6; nh = nh || 10; const g = loft(range(d0, d1, nd).map(d => range(h0, h1, nh).map(h => at(d, h, s * (hullZ(d, h) + (off || 0))))), { open: true }); if (s < 0) flipG(g); wave(g, p => [p.y - H0, p.y - H0 > 0.13 ? 0 : 1]); return mesh(g, mat); }
const pDoor = part('passenger-door', 'airframe'), pCargo = part('freight-doors', 'airframe');
const doorL = (function () {
  const q = DOORS.pax, z = -hullZ(q.d0, 0), j = hinge(at(q.d0, q.h0, z), at(q.d0, q.h1, z), V(-1, 0, 0)), a = m => j.add(m), o = 0.004, w = [9.20, 9.70, 0.20, 0.62];
  [[q.d0 + 0.01, q.d1 - 0.01, q.h0 + 0.01, w[2]], [q.d0 + 0.01, w[0], w[2], w[3]], [w[1], q.d1 - 0.01, w[2], w[3]], [q.d0 + 0.01, q.d1 - 0.01, w[3], q.h1 - 0.01]].forEach(r => { a(patch(r[0], r[1], r[2], r[3], -1, o, MAT.skin)); a(patch(r[0], r[1], r[2], r[3], -1, -0.035, MAT.lining)); });
  const gl = loft([[at(w[0], w[2], z), at(w[1], w[2], z)], [at(w[0], w[3], z), at(w[1], w[3], z)]], { open: true }); a(mesh(gl, MAT.glass)); a(rod(at(9.76, -0.02, z - 0.03), at(9.64, -0.02, z - 0.03), 0.011, MAT.chrome, 8)); pDoor.g.add(j.g); return j.pivot;
})();
(function () { const g = pCargo.g; [['cargo', 9.24], ['crew', 0]].forEach(([k, mid]) => { const q = DOORS[k]; (mid ? [[q.d0, mid], [mid, q.d1]] : [[q.d0, q.d1]]).forEach(r => { g.add(patch(r[0] + 0.008, r[1] - 0.008, q.h0 + 0.01, q.h1 - 0.01, q.s, 0.004, MAT.skin, 8, 12)); g.add(patch(r[0] + 0.008, r[1] - 0.008, q.h0 + 0.01, q.h1 - 0.01, q.s, -0.035, MAT.lining)); const z = hullZ(r[1], 0) + 0.025; g.add(rod(at(r[1] - 0.06, 0, z), at(r[1] - 0.2, 0, z), 0.011, MAT.chrome, 8)); }); }); })();
/* Trittleiter an der offenen Tür */
const ladder = new T.Group(); pDoor.g.add(ladder);
(function () { const a = at(9.2, -0.76, -0.86), b = at(9.2, -2.05, -1.22), sh = V(-0.5, 0, 0); [V(0, 0, 0), sh].forEach(o => ladder.add(rod(a.clone().add(o), b.clone().add(o), 0.017, MAT.alu, 8))); for (let i = 1; i < 6; i++) { const p = a.clone().lerp(b, i / 5.6); ladder.add(box(0.5, 0.02, 0.09, MAT.alu, p.x - 0.25, p.y, p.z)); } fuse(ladder); ladder.visible = false; })();

/* ---------- Tragflügel ---------- */
/* Stationen: [z, d Nase, d Hinterkante des Hauptflügels, h Nase, h Hinterkante, Dicke] */
const WING = [[0.0, 3.42, 7.90, -0.985, -1.33, 0.80], [1.58, 3.42, 7.88, -0.93, -1.28, 0.84], [3.40, 3.76, 7.71, -0.735, -1.04, 0.76], [6.35, 4.29, 7.43, -0.43, -0.66, 0.62], [14.25, 5.34, 6.64, 0.25, 0.17, 0.25], [14.5, 5.48, 6.60, 0.275, 0.205, 0.17], [14.62, 5.80, 6.50, 0.27, 0.245, 0.06]];
const wingAt = z => { z = Math.abs(z); let i = 0; while (i < WING.length - 2 && z > WING[i + 1][0]) i++; const t = clamp((z - WING[i][0]) / (WING[i + 1][0] - WING[i][0]), 0, 1); return WING[i].map((v, k) => lerp(v, WING[i + 1][k], t)); };
/* Profil: dick und gewölbt; u läuft 0 bis 1 von der Hinterkante oben um die Nase zur Hinterkante unten. Gibt [Tiefe 0..1, Höhe in Dicken] */
const thk = c => 5 * (0.2969 * Math.sqrt(c) - 0.1260 * c - 0.3516 * c * c + 0.2843 * c * c * c - 0.1015 * c * c * c * c);
const camb = c => 0.16 * (c < 0.38 ? 1 - Math.pow((0.38 - c) / 0.38, 2) : 1 - Math.pow((c - 0.38) / 0.62, 2));
const profile = u => { const a = u * TAU, c = 0.5 + 0.5 * Math.cos(a), top = u < 0.5; return [c, camb(c) + (top ? 1 : -1) * thk(c)]; };
function wingPt(z, c, up) { const w = wingAt(z), L = w[2] - w[1]; return at(w[1] + L * c, lerp(w[3], w[4], c) + w[5] * (camb(c) + up * thk(c)), z); }
const wingRing = (z, n) => range(0, 1, n || 56).slice(0, -1).map(u => { const q = profile(u), w = wingAt(z); return at(w[1] + (w[2] - w[1]) * q[0], lerp(w[3], w[4], q[0]) + w[5] * q[1], z); });
const pCW = part('centre-wing', 'airframe'), pOW = part('outer-wings', 'airframe'), pSpars = part('spars', 'struct'), pJoint = part('wing-joints', 'struct'), pRib = part('wing-ribs', 'struct');
(function () {
  const wv = g => wave(g, p => { const c = clamp((D0 - p.x - wingAt(p.z)[1]) / 0.25, 0, 1); return [p.z, 0.35 + 0.65 * c]; });
  /* Mittelflügel als Teil des Rumpfs */
  pCW.g.add(mesh(wv(loft([-1.56, -1.2, -0.84, 0.84, 1.2, 1.56].map(z => wingRing(z)), { solid: true, capA: true, capB: true })), MAT.skin));
  const zs = [1.60, 2.2, 2.9, 3.40, 4.2, 5.2, 6.35, 8, 9.8, 11.6, 13.2, 14.25, 14.42, 14.56, 14.62];
  [-1, 1].forEach(s => { pOW.g.add(mesh(wv(loft(zs.map(z => wingRing(s * z)), { solid: true, capA: true, capB: true })), MAT.skin)); });
  /* Holme I bis III als Rohre oben und unten mit Diagonalen, Hilfsholm IV für die Hilfsflügel */
  const SP = [0.12, 0.36, 0.62], inset = 0.05;
  [-1, 1].forEach(s => {
    const Z = [0.0, 1.58, 2.5, 3.4, 4.4, 5.4, 6.35, 7.4, 8.4, 9.4, 10.4, 11.4, 12.4, 13.3, 14.1];
    SP.concat([0.90]).forEach((c, k) => {
      const pt = (z, up) => { const p = wingPt(z, c, up); p.y -= up * inset * Math.min(1, wingAt(z)[5] / 0.5); p.z = s * z; return p; }, r = k === 3 ? 0.012 : 0.026;
      [1, -1].forEach(up => { for (let i = 0; i < Z.length - 1; i++) pSpars.g.add(rod(pt(Z[i], up), pt(Z[i + 1], up), r * (1 - i * 0.04), MAT.alu, 8, r * (1 - (i + 1) * 0.04))); });
      if (k < 3) for (let i = 1; i < Z.length - 1; i++) { pSpars.g.add(rod(pt(Z[i], -1), pt(Z[i + 1], 1), 0.011, MAT.alu, 6), rod(pt(Z[i], -1), pt(Z[i], 1), 0.010, MAT.alu, 6)); }
      /* Kugelverschraubungen an der Trennstelle */ [1, -1].forEach(up => { const p = pt(1.58, up); pJoint.g.add(ball(0.045, MAT.steel, p.x, p.y, p.z, 14), rod(p.clone().add(V(0, 0, -s * 0.03)), p.clone().add(V(0, 0, s * 0.07)), 0.058, MAT.brass, 6)); }); 
    });
    /* Querverband: Rohre zwischen den Holmen */
    Z.slice(1).forEach((z, i) => { [1, -1].forEach(up => { for (let k = 0; k < 2; k++) { const a = wingPt(z, SP[k], up), zz = Z[Math.min(i + 2, Z.length - 1)], b = wingPt(zz, SP[k + 1], up); [a, b].forEach((p, q) => { p.y -= up * inset * Math.min(1, wingAt(q ? zz : z)[5] / 0.5); p.z *= s; }); pRib.g.add(rod(a, b, 0.009, MAT.frame, 5)); } }); const P = []; for (let u = 0.03; u <= 0.98; u += 0.05) { const q = profile(u), w = wingAt(z); P.push(at(w[1] + (w[2] - w[1]) * (0.02 + 0.95 * q[0]), lerp(w[3], w[4], q[0]) + w[5] * q[1] * 0.93, s * z)); } pRib.g.add(mesh(sweep(P, 0.008, 4), MAT.frame)); });
  });
  /* Kennzeichen unter dem linken Flügel, Trittbereich neben dem Rumpf */
  const tx = canvasTex(1024, 256, (x, W, H) => { x.clearRect(0, 0, W, H); x.fillStyle = PETROL; x.font = '700 250px "Arial Narrow", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('HB-JXU', W / 2, H / 2 + 10); });
  const lay = (z0, z1, c0, c1, up, off, s, mat, flip) => { const a = range(z0, z1, 24).map(z => range(c0, c1, 12).map(c => { const p = wingPt(z, c, up); p.y += up * off; p.z *= s; return p; })), g = loft(a, { open: true }), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) { const zz = (i / 13 | 0) / 24, cc = (i % 13) / 12; uv.setXY(i, flip ? 1 - zz : zz, cc); } return mesh(g, mat); };
  MAT.reg = M(0xffffff, { map: tx, transparent: true, roughness: 0.5, side: T.DoubleSide, depthWrite: false }); pOW.g.add(lay(7.3, 12.2, 0.18, 0.72, -1, 0.008, -1, MAT.reg, false)); pOW.g.children[pOW.g.children.length - 1].userData.keep = 1;
  const ma = M(0x24272a, { roughness: 0.95, side: T.DoubleSide }); pOW.g.add(lay(1.62, 2.05, 0.14, 0.86, 1, 0.006, -1, ma), lay(1.62, 2.05, 0.14, 0.86, 1, 0.006, 1, ma));
})();

/* ---------- Hilfsflügel: innen Landeklappen, aussen Querruder. Eigenes Profil hinter und unter dem Hauptflügel, dazwischen ein Spalt ---------- */
/* [z, d Nase, d Hinterkante, h Nase, h Hinterkante] */
const AUX = [[1.64, 7.87, 8.78, -1.36, -1.42], [6.39, 7.45, 8.24, -0.76, -0.80], [6.45, 7.44, 8.23, -0.75, -0.79], [14.05, 6.74, 7.24, 0.12, 0.09], [14.56, 6.70, 7.20, 0.165, 0.135]];
const auxAt = z => { z = Math.abs(z); let i = 0; while (i < AUX.length - 2 && z > AUX[i + 1][0]) i++; const t = clamp((z - AUX[i][0]) / (AUX[i + 1][0] - AUX[i][0]), 0, 1); return AUX[i].map((v, k) => lerp(v, AUX[i + 1][k], t)); };
function auxRing(z, s) { const a = auxAt(z), L = a[2] - a[1]; return range(0, 1, 32).slice(0, -1).map(u => { const q = profile(u); return at(a[1] + L * q[0], lerp(a[3], a[4], q[0]) + L * 0.15 * q[1], s * z); }); }
const auxAxis = z => { const a = auxAt(z), L = a[2] - a[1]; return [a[1] + L * 0.22, lerp(a[3], a[4], 0.22) - 0.075]; };
const pFlap = part('flaps', 'ctl'), pAil = part('ailerons', 'ctl'), pHng = part('hinge-arms', 'ctl');
const flapP = [], ailP = [];
(function () {
  [-1, 1].forEach(s => {
    [[1.64, 6.39, pFlap, flapP, 8], [6.45, 14.56, pAil, ailP, 12]].forEach(([z0, z1, p, list, n], k) => {
      const A = auxAxis(z0), B = auxAxis(z1), j = hinge(at(A[0], A[1], -z0 * (s < 0 ? 1 : -1)), at(B[0], B[1], s * z1), V(1, 0, 0)); j.s = s;
      j.pivot.add(mesh(j.add(loft(range(z0, z1, n).map(z => auxRing(z, s)), { solid: true, capA: true, capB: true })), MAT.surf));
      /* Hornausgleich: an der Flügelspitze reicht das Querruder vor sein Scharnier */
      if (k) { const zz = [14.0, 14.3, 14.5]; j.pivot.add(mesh(j.add(loft(zz.map((z, i) => { const a = auxAt(z), L = 0.30; return range(0, 1, 20).slice(0, -1).map(u => { const q = profile(u); return at(a[1] - 0.16 + L * q[0], a[3] - 0.012 + 0.05 * (i > 1 ? 0.5 : 1) * q[1], s * z); }); }), { solid: true, capA: true, capB: true })), MAT.surf)); }
      const Z = k ? [6.9, 8.7, 10.5, 12.3, 14.0] : [1.9, 3.05, 4.4, 5.9];
      Z.forEach(z => { const h = auxAxis(z), a = auxAt(z), w = wingAt(z), up = at(w[2] - 0.62 * (w[2] - w[1]) * 0.35, lerp(w[3], w[4], 0.78) - w[5] * 0.16, s * z), hp = at(h[0], h[1], s * z); pHng.g.add(rod(up, hp, 0.016, MAT.frame, 8)); const u2 = at(w[2] - 0.05, w[4] + 0.004, s * z); pHng.g.add(rod(u2, hp, 0.012, MAT.frame, 8)); pHng.g.add(rod(hp.clone().add(V(0, 0, -0.022)), hp.clone().add(V(0, 0, 0.022)), 0.022, MAT.steel, 10)); j.add(rod(hp, at(a[1] + 0.3 * (a[2] - a[1]), lerp(a[3], a[4], 0.3) - 0.01, s * z), 0.013, MAT.frame, 8)); });
      p.g.add(j.g); list.push(j);
    });
  });
})();

/* ---------- Leitwerk: Höhenflosse im Flug verstellbar, am Spant 8 gelagert ---------- */
const pStab = part('stabiliser', 'airframe'), pFin = part('fin', 'airframe'), pRud = part('rudder', 'ctl'), pStrut = part('stabiliser-struts', 'struct');
const symRing = (L, T0, z, d0, h) => range(0, 1, 28).slice(0, -1).map(u => { const a = u * TAU, c = 0.5 + 0.5 * Math.cos(a), t = thk(c); return at(d0 + L * c, h + (u < 0.5 ? 1 : -1) * T0 * t, z); });
const stabJ = hinge(at(16.13, 0.84, -4), at(16.13, 0.84, 4), V(1, 0, 0)), elevJ = hinge(at(16.66, 0.84, -4.2), at(16.66, 0.84, 4.2), V(1, 0, 0)), pElev = part('elevator', 'ctl', { parent: stabJ.pivot }), rudJ = hinge(at(17.60, 0.36, 0), at(17.60, 3.16, 0), V(1, 0, 0));
(function () {
  const wz = (g, k) => wave(g, p => [k ? p.y : p.z, 1]);
  [-1, 1].forEach(s => {
    /* Flosse: Hinterkante stumpf auf der Scharnierlinie */
    const st = [[0.06, 15.19], [0.45, 15.23], [2.3, 15.44], [4.0, 15.63], [4.28, 15.74], [4.36, 15.95]];
    const rg = st.map(([z, d0], i) => { const L = 16.62 - d0, t = i > 4 ? 0.05 : 0.11; return range(0, 1, 28).slice(0, -1).map(u => { const a = u * TAU, c = 0.5 + 0.5 * Math.cos(a), y = Math.min(thk(c * 0.55) * 1.0, 0.5) * t * 1.05; return at(d0 + L * c, 0.84 + (u < 0.5 ? 1 : -1) * y, s * z); }); });
    const m = mesh(wz(loft(rg, { solid: true, capA: true, capB: true })), MAT.skin); m.geometry.computeVertexNormals(); stabJ.add(m);
    const er = [[0.32, 16.68, 17.46], [2.3, 16.68, 17.42], [4.2, 16.68, 17.36], [4.38, 16.68, 17.30]].map(([z, a, b]) => range(0, 1, 24).slice(0, -1).map(u => { const q = u * TAU, c = 0.5 + 0.5 * Math.cos(q); return at(a - 0.03 + (b - a + 0.03) * c, 0.84 + (u < 0.5 ? 1 : -1) * 0.105 * thk(c), s * z); }));
    const em = mesh(wz(loft(er, { solid: true, capA: true, capB: true })), MAT.surfW); elevJ.add(em);
    const hr = [[4.41, 16.43, 17.30], [4.62, 16.43, 17.26], [4.73, 16.52, 17.1]].map(([z, a, b], i) => range(0, 1, 24).slice(0, -1).map(u => { const q = u * TAU, c = 0.5 + 0.5 * Math.cos(q); return at(a + (b - a) * c, 0.84 + (u < 0.5 ? 1 : -1) * (i > 1 ? 0.03 : 0.1) * thk(c), s * z); })); elevJ.add(mesh(wz(loft(hr, { solid: true, capA: true, capB: true })), MAT.surfW)); elevJ.add(rod(at(16.7, 0.84, s * 4.36), at(16.7, 0.84, s * 4.44), 0.02, MAT.frame, 8));
    pStrut.g.add(rod(at(16.13, 0.10, s * 0.33), at(16.13, 0.79, s * 2.03), 0.022, MAT.frame, 8), ball(0.03, MAT.steel, at(16.13, 0.79, 0).x, 0.79 + H0, s * 2.03, 10));
  });
  /* Höhenruder an der Höhenflosse: dreht mit ihr */
  elevJ.add(rod(at(16.70, 0.84, -0.34), at(16.70, 0.84, 0.34), 0.02, MAT.frame, 8)); elevJ.g.applyMatrix4(stabJ.inv); pElev.g.add(elevJ.g); pStab.g.add(stabJ.g);
  /* Seitenflosse und Seitenruder */
  const fr = [[0.90, 15.50], [1.09, 15.62], [2.2, 16.36], [2.95, 16.86], [3.10, 17.0], [3.18, 17.22]].map(([h, d0], i) => { const L = 17.55 - d0; return range(0, 1, 28).slice(0, -1).map(u => { const a = u * TAU, c = 0.5 + 0.5 * Math.cos(a), y = thk(c * 0.55) * lerp(0.13, 0.08, i / 5) * (i > 4 ? 0.5 : 1); return at(d0 + L * c, h, (u < 0.5 ? 1 : -1) * y); }); });
  pFin.g.add(mesh(wz(loft(fr, { solid: true, capA: true, capB: true }), 1), MAT.tail));
  const rr = [[0.37, 17.72, 18.30], [0.42, 17.60, 18.56], [0.60, 17.58, 18.76], [0.9, 17.58, 18.83], [2.5, 17.58, 18.83], [2.95, 17.58, 18.74], [3.12, 17.60, 18.56], [3.18, 17.70, 18.28]].map(([h, a, b], i) => range(0, 1, 24).slice(0, -1).map(u => { const q = u * TAU, c = 0.5 + 0.5 * Math.cos(q); return at(a + (b - a) * c, h, (u < 0.5 ? 1 : -1) * (i === 0 || i === 7 ? 0.02 : 0.062) * thk(c)); }));
  const m = mesh(wz(loft(rr, { solid: true, capA: true, capB: true }), 1), MAT.surfT); rudJ.add(m); pRud.g.add(rudJ.g);
})();

/* ---------- Gondeln der Flügelmotoren: gehen in den Flügel über, Achse 8° nach aussen gedreht ---------- */
const EY = -0.771, EZ = 3.673, ED = 2.90;                                                // Zylinderebene der Flügelmotoren
const pNac = part('nacelles', 'airframe');
(function () {
  [-1, 1].forEach(s => {
    const st = [[3.44, 0.60, 0.60, 3.60, -0.771], [3.62, 0.615, 0.615, 3.585, -0.771], [3.95, 0.60, 0.60, 3.54, -0.78], [4.5, 0.575, 0.56, 3.48, -0.80], [5.1, 0.50, 0.50, 3.44, -0.83], [5.6, 0.40, 0.42, 3.41, -0.87], [6.05, 0.29, 0.32, 3.40, -0.92], [6.4, 0.16, 0.2, 3.40, -0.95]];
    const rg = st.map(q => range(0, 1, 40).slice(0, -1).map(u => { const a = u * TAU; return at(q[0], q[4] + q[2] * Math.sin(a), s * (q[3] + q[1] * Math.cos(a))); }));
    pNac.g.add(mesh(loft(rg, { solid: true, capB: true }), MAT.plain));
  });
})();
