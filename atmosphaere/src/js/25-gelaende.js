// Gelände: ein Schnitt durch die Alpen von Süd nach Nord als Block (52 × 32 km). Links das Tessin mit dem Luganersee (1,000 ft),
// in der Mitte der Alpenkamm mit einem Pass bei z = 0 (10,000 ft, über den das Luftpaket zieht) und höheren Gipfeln daneben,
// rechts das Mittelland mit dem Zürichsee (1,500 ft). Höhen doppelt gezeichnet. Alles prozedural, Farben nach Höhe und Steilheit.
const GX0 = -26, GX1 = 26, GZ0 = -16, GZ1 = 16;
// Rauschen (Wert-Rauschen mit glatter Interpolation) für Gipfel, Täler und Flecken
function hash2(x, z) { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  const a = hash2(xi, zi), b = hash2(xi + 1, zi), c = hash2(xi, zi + 1), d = hash2(xi + 1, zi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, z, n) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < (n || 5); i++) { s += a * vnoise(x * f, z * f); f *= 2.03; a *= 0.5; } return s; }
// Profil entlang des Wegs (ft): glatt vom Tessin zum Kamm und hinunter ins Mittelland
function profFt(x) {
  if (x <= -13) return GEO.south;
  if (x < 0) { const u = (x + 13) / 13; return GEO.south + (GEO.crest - GEO.south) * Math.pow(Math.sin(u * Math.PI / 2), 1.6); }
  if (x < 12) { const u = 1 - x / 12; return GEO.north + (GEO.crest - GEO.north) * Math.pow(Math.sin(u * Math.PI / 2), 1.6); }
  return GEO.north;
}
// Berg-Anteil 0 (Ebene) bis 1 (Kamm)
const mtn = x => x <= -13 || x >= 12 ? 0 : x < 0 ? (x + 13) / 13 : 1 - x / 12;
// Seen: Lage, Halbachsen, Drehung, Höhe (ft)
const LAKES = [{ x: -19.5, z: 5, a: 4.2, b: 0.75, r: 0.5, ft: 900, n: 'Lake Lugano' }, { x: 18.5, z: -4, a: 5.5, b: 0.8, r: -0.45, ft: 1360, n: 'Lake Zürich' }];
function lakeIn(L, x, z) { const c = Math.cos(L.r), s = Math.sin(L.r), dx = x - L.x, dz = z - L.z, u = (dx * c + dz * s) / L.a, v = (-dx * s + dz * c) / L.b; return u * u + v * v; }
function hFt(x, z) {
  const m = mtn(x), base = profFt(x);
  // Kamm: Gipfel und Pässe quer zum Weg (bei z = 0 ein Pass), Täler zur Ebene hin
  const pass = smooth(Math.abs(z), 0.6, 4.5);
  const peaks = (fbm(x * 0.22 + 3.1, z * 0.22 - 1.7, 5) - 0.42) * 7000 * m * (0.35 + 0.65 * pass);
  const ridges = (Math.abs(fbm(x * 0.35 - 9, z * 0.35 + 4, 4) - 0.5) - 0.18) * 3500 * m * pass;
  const hills = (fbm(x * 0.5 + 11, z * 0.5 + 7, 4) - 0.5) * 420 * (1 - m);
  let h = base + peaks + ridges + hills + Math.max(0, m - 0.7) * pass * 1800;
  for (const L of LAKES) { const q = lakeIn(L, x, z); if (q < 1) h = L.ft - 80; else if (q < 1.6) h = Math.min(h, L.ft + (q - 1) * 900); }
  return Math.max(h, 700);
}
// Höhe des Luftpakets über dem Gelände (folgt dem glatten Profil, ein wenig darüber)
const pathFt = x => profFt(x) + 300;

/* ---------- Gelände-Netz ---------- */
const TERR = group(scene);
// feine Körnung als Bild (wiederholt), damit Wiesen, Wald und Fels nicht flächig wirken
function grainTex() {
  const N = 256, { c, g, t } = canvasTex(N, N), im = g.createImageData(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const v = 0.55 * vnoise(x / 9, y / 9) + 0.3 * vnoise(x / 3.5 + 40, y / 3.5) + 0.15 * hash2(x, y), q = Math.round(255 * (0.8 + 0.24 * v)), i = (y * N + x) * 4;
    im.data[i] = im.data[i + 1] = im.data[i + 2] = Math.min(255, q); im.data[i + 3] = 255;
  }
  // nahtlos: Ränder weich überblenden
  g.putImageData(im, 0, 0); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(22, 14); t.needsUpdate = true; return t;
}
const terrMat = new T.MeshStandardMaterial({ vertexColors: true, map: grainTex(), roughness: 0.95, metalness: 0, envMapIntensity: 0.22 });
(function buildTerrain() {
  const nx = 260, nz = 160, geo = new T.PlaneGeometry(GX1 - GX0, GZ1 - GZ0, nx, nz); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new T.Color();
  const cGrass = new T.Color('#5f8a3e'), cField = new T.Color('#8a9a4c'), cForest = new T.Color('#33552c'), cRock = new T.Color('#7d776e'), cRock2 = new T.Color('#5c574f'), cSnow = new T.Color('#eef2f7'), cShore = new T.Color('#9c9473');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), h = hFt(x, z); p.setY(i, Y(h));
    const sl = Math.abs(hFt(x + 0.15, z) - hFt(x - 0.15, z)) + Math.abs(hFt(x, z + 0.15) - hFt(x, z - 0.15)), n = fbm(x * 0.9, z * 0.9, 3);
    if (h > 8600 + (n - 0.5) * 1600) c.copy(cSnow).lerp(cRock, clamp(sl / 2600, 0, 0.6));
    else if (h > 6200 + (n - 0.5) * 1400 || sl > 1500) c.copy(cRock).lerp(cRock2, n);
    else if (h > 3600 + n * 900) c.copy(cForest).lerp(cRock, smooth(h, 4800, 6600) * 0.7);
    else c.copy(n > 0.55 ? cField : cGrass).lerp(cForest, smooth(fbm(x * 1.7 + 5, z * 1.7, 3), 0.52, 0.66));
    for (const L of LAKES) { const q = lakeIn(L, x, z); if (q < 1.5) c.lerp(cShore, 0.4); }
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.computeVertexNormals();
  mesh(geo, terrMat, TERR);
  // Seitenwände des Blocks: Gesteinsschichten (im Gebirge verfaltet), oben eine dunkle Bodenschicht
  const strata = (() => {
    const { c, g, t } = canvasTex(512, 1024); let q = 0; const rr = (a, b) => a + (b - a) * hash2(q++ * 0.731, 5.3), rnd = { r: () => hash2(q++ * 0.913, 8.1) };
    const cols = ['#8b7a66', '#a8957a', '#7a6a5a', '#b9a888', '#6c5f55', '#9c8670', '#82786f', '#a99a86', '#5f564f', '#8f8276', '#6f6661', '#7d756f'];
    let y = 0, k = 0; while (y < 1024) { const h = rr(26, 90); g.fillStyle = cols[k++ % cols.length]; g.fillRect(0, y, 512, h + 1); y += h; }
    for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${rnd.r() < 0.5 ? '255,255,255' : '0,0,0'},${rr(0.03, 0.09)})`; g.fillRect(rr(0, 512), rr(0, 1024), rr(6, 40), rr(1, 3)); }
    t.wrapS = t.wrapT = T.RepeatWrapping; t.needsUpdate = true; return t;
  })();
  const wall = new T.MeshStandardMaterial({ map: strata, color: new T.Color('#ffffff'), roughness: 1, envMapIntensity: 0.2, side: T.DoubleSide });
  const soil = new T.MeshStandardMaterial({ color: new T.Color('#4b3b2d'), roughness: 1, envMapIntensity: 0.15, side: T.DoubleSide });
  const side = (pts) => {
    const pos = [], uv = [], idx = [], sp = [], si = []; let run = 0;
    pts.forEach(([x, z], k) => {
      if (k) run += Math.hypot(x - pts[k - 1][0], z - pts[k - 1][1]);
      const top = Y(hFt(x, z)), fold = 0.06 * Math.sin(run * 0.5) * (0.3 + mtn(x)) + 0.12 * mtn(x) * mtn(x);
      pos.push(x, top - 0.05, z, x, -0.25, z); uv.push(run / 9, 1 - (top - 0.05 + 0.25) / 7 + fold, run / 9, 1 + 0.25 / 7 - 0.25 / 7 + fold);
      sp.push(x, top + 0.002, z, x, top - 0.06, z);
      if (k) { const a = (k - 1) * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); si.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
    });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); mesh(g, wall, TERR);
    const g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); g2.setIndex(si); g2.computeVertexNormals(); mesh(g2, soil, TERR);
  };
  const N = 260; const L = (a, b) => [...Array(N + 1)].map((_, k) => [a[0] + (b[0] - a[0]) * k / N, a[1] + (b[1] - a[1]) * k / N]);
  side(L([GX0, GZ1], [GX1, GZ1])); side(L([GX0, GZ0], [GX1, GZ0])); side(L([GX0, GZ0], [GX0, GZ1])); side(L([GX1, GZ0], [GX1, GZ1]));
  mesh(new T.BoxGeometry(GX1 - GX0, 0.02, GZ1 - GZ0), soil, TERR, [0, -0.25, 0]);
  // Seen
  const water = new T.MeshStandardMaterial({ color: new T.Color('#2f5f8f'), roughness: 0.5, metalness: 0.05, envMapIntensity: 0.45 });
  for (const Lk of LAKES) { const g = new T.CircleGeometry(1, 64); g.rotateX(-Math.PI / 2); const m = mesh(g, water, TERR, [Lk.x, Y(Lk.ft) + 0.004, Lk.z]); m.scale.set(Lk.a * 1.12, 1, Lk.b * 1.12); m.rotation.y = -Lk.r; }
  // Städte: Lugano am See, Zürich am unteren Ende des Sees (weisse Häuschen)
  const houses = (cx, cz, n, rr) => {
    const im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ color: '#d9d2c6', roughness: 0.8, envMapIntensity: 0.3 }), n), o = new T.Object3D(); let k = 0, tries = 0;
    while (k < n && tries++ < n * 20) {
      const a = hash2(k * 1.3 + cx, tries * 0.7) * TAU, r = Math.sqrt(hash2(tries * 2.1, k + cz)) * rr, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
      if (LAKES.some(L => lakeIn(L, x, z) < 1.25)) continue;
      const s = 0.035 + hash2(k, 3.3) * 0.045; o.position.set(x, Y(hFt(x, z)) + s * 0.4, z); o.scale.set(s, s * (0.8 + hash2(k, 9) * 1.6), s * 1.3); o.rotation.y = hash2(k, 5) * 3; o.updateMatrix(); im.setMatrixAt(k++, o.matrix);
    }
    im.count = k; TERR.add(im);
  };
  houses(-17.2, 6.4, 160, 1.4); houses(14.2, -0.6, 320, 2);
  // Wald: kleine Nadelbäume (Kegel) im Waldgürtel am Hang und in Waldstücken der Ebenen
  const treeGeo = new T.ConeGeometry(1, 1, 6); treeGeo.translate(0, 0.5, 0);
  const NT = 5200, trees = new T.InstancedMesh(treeGeo, new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, envMapIntensity: 0.15 }), NT), o = new T.Object3D(), tc = new T.Color();
  let k = 0;
  for (let i = 0; i < 60000 && k < NT; i++) {
    const x = GX0 + 0.3 + hash2(i * 0.37, 1.1) * (GX1 - GX0 - 0.6), z = GZ0 + 0.3 + hash2(2.3, i * 0.53) * (GZ1 - GZ0 - 0.6), h = hFt(x, z), n = fbm(x * 0.9, z * 0.9, 3);
    if (LAKES.some(Lk => lakeIn(Lk, x, z) < 1.6) || Math.hypot(x - 14.2, z + 0.6) < 2.2 || Math.hypot(x + 17.2, z - 6.4) < 1.6) continue;
    const sl = Math.abs(hFt(x + 0.15, z) - hFt(x - 0.15, z)) + Math.abs(hFt(x, z + 0.15) - hFt(x, z - 0.15));
    const belt = h > 3600 + n * 900 && h < 6000 + (n - 0.5) * 1200 && sl < 1500, patch = h < 3600 && smooth(fbm(x * 1.7 + 5, z * 1.7, 3), 0.52, 0.66) > 0.5;
    if (!belt && !patch) continue;
    const s = 0.045 + hash2(i, 7.7) * 0.035; o.position.set(x, Y(h) - 0.01, z); o.scale.set(s, s * (2.6 + hash2(i, 3.1)), s); o.updateMatrix(); trees.setMatrixAt(k, o.matrix);
    tc.set('#2c4a26').lerp(new T.Color('#46682f'), hash2(i, 9.9)).multiplyScalar(belt ? 0.9 : 1); trees.setColorAt(k, tc); k++;
  }
  trees.count = k; trees.instanceColor.needsUpdate = true; TERR.add(trees);
})();

/* ---------- Beschriftungen der Landschaft ---------- */
const lblSouth = label('Ticino · south', '1,000 ft · Lugano', '#2b8a3e', () => V(-19, Y(1000) + 0.3, 9), () => S.mode !== 'clouds', 6);
const lblCrest = label('Alpine crest', 'pass 10,000 ft', '#6f6a63', () => V(0, Y(10000) + 0.5, 0.5), () => S.mode === 'oro' || S.mode === 'clouds', 4);
const lblNorth = label('Zürich · north', '1,500 ft · Swiss Plateau', '#2b8a3e', () => V(15, Y(1500) + 0.3, -0.5), () => S.mode !== 'clouds', 6);
