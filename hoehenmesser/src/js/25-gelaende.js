// Gelände: ein Streifen der Alpen von Zürich nach Turin als Block (314 × 104 km), frei modelliert (aus dem Modell «Driftdown»).
// Höhen dreifach gezeichnet. Farben nach Höhe und Steilheit, Schatten der Berge, Seen, die beiden Flughäfen, Seitenwände mit ruhigem Erdverlauf.
// Schnitt: in «Settings» und «Errors» ist der Block entlang der Strecke (z = 0) aufgeschnitten. Die Schnittwand zeigt das
// Gelände unter dem Flugzeug, die Meereshöhe und die Fläche 1013.25 hPa (sie liegen im Block, unter dem Boden).
const GX0 = GEO.x0, GX1 = GEO.x1, GZ0 = GEO.z0, GZ1 = GEO.z1;
const TERR = group(scene);
function grainTex() {
  const N = 256, { c, g, t } = canvasTex(N, N), im = g.createImageData(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const v = 0.55 * vnoise(x / 9, y / 9) + 0.3 * vnoise(x / 3.5 + 40, y / 3.5) + 0.15 * hash2(x, y), q = Math.round(255 * (0.8 + 0.24 * v)), i = (y * N + x) * 4;
    im.data[i] = im.data[i + 1] = im.data[i + 2] = Math.min(255, q); im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(60, 20); t.needsUpdate = true; return t;
}
const CLIP = new T.Plane(V(0, 0, -1), 0.02), CLIPS = [];
const clipMat = m => { CLIPS.push(m); return m; };
function setCut(on) { for (const m of CLIPS) { m.clippingPlanes = on ? [CLIP] : []; m.needsUpdate = true; } SECT.visible = on; dirty = true; }
const terrMat = clipMat(new T.MeshStandardMaterial({ vertexColors: true, map: grainTex(), roughness: 0.95, metalness: 0, envMapIntensity: 0.22 }));
let SECT = null;
(function buildTerrain() {
  const nx = 520, nz = 172, geo = new T.PlaneGeometry(GX1 - GX0, GZ1 - GZ0, nx, nz); geo.rotateX(-Math.PI / 2); geo.translate((GX0 + GX1) / 2, 0, (GZ0 + GZ1) / 2);
  const p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new T.Color();
  const cGrass = new T.Color('#5f8a3e'), cField = new T.Color('#8f9d50'), cForest = new T.Color('#33552c'), cRock = new T.Color('#7d776e'), cRock2 = new T.Color('#5c574f'), cSnow = new T.Color('#e6ebf2'), cShore = new T.Color('#9c9473'), cPlain = new T.Color('#9aa55a');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), h = hGrid(x, z); p.setY(i, Y(h));
    const sl = Math.abs(hGrid(x + 0.6, z) - hGrid(x - 0.6, z)) + Math.abs(hGrid(x, z + 0.6) - hGrid(x, z - 0.6)), n = fbm(x * 0.3, z * 0.3, 3);
    if (h > 11400 + (n - 0.5) * 3000 && sl < 4200) c.copy(cSnow).lerp(cRock, clamp(sl / 6000, 0, 0.5));
    else if (h > 7000 + (n - 0.5) * 1600 || sl > 2600) c.copy(cRock).lerp(cRock2, n);
    else if (h > 3800 + n * 900) c.copy(cForest).lerp(cRock, smooth(h, 5200, 7000) * 0.7);
    else c.copy(n > 0.55 ? cField : cGrass).lerp(cForest, smooth(fbm(x * 0.7 + 5, z * 0.7, 3), 0.52, 0.66)).lerp(cPlain, smooth(x, 215, 250) * 0.5);
    for (const L of LAKES) { const q = lakeIn(L, x, z); if (q < 1.6) c.lerp(cShore, 0.4); }
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const tm = mesh(geo, terrMat, TERR); tm.castShadow = tm.receiveShadow = true;
  const BOT = -2.2;
  const side = (pts, mat, span) => {
    const pos = [], uv = [], idx = []; let run = 0;
    pts.forEach(([x, z], k) => {
      if (k) run += Math.hypot(x - pts[k - 1][0], z - pts[k - 1][1]);
      const top = Y(hGrid(x, z)) - 0.02; pos.push(x, top, z, x, BOT, z); if (span) uv.push(run / 30, 1, run / 30, 1 - (top - BOT) / span); else uv.push(run / 30, 1 - (top - BOT) / 14, run / 30, 1);
      if (k) { const a = (k - 1) * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
    });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return mesh(g, mat, TERR);
  };
  // Schnitt wie in einer Schulbuch-Zeichnung: ruhiger Verlauf von Erdbraun (oben) zu hellem Sand (tief), feine Schichtlinien
  const sectTex = (() => {
    const { c, g, t } = canvasTex(256, 2048), gr = g.createLinearGradient(0, 0, 0, 2048);
    gr.addColorStop(0, '#5e4b39'); gr.addColorStop(0.012, '#7c654e'); gr.addColorStop(0.05, '#9c8569'); gr.addColorStop(0.16, '#bba78b'); gr.addColorStop(0.4, '#d0c2aa'); gr.addColorStop(1, '#dcd1bf');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 2048);
    let q = 0; for (let y = 30; y < 2048; y += 26 + 40 * hash2(q++ * 0.37, 2.1)) { g.fillStyle = 'rgba(70,50,30,' + (0.03 + 0.04 * hash2(q, 7.7)) + ')'; g.fillRect(0, y, 256, 2 + 5 * hash2(q, 1.3)); }
    t.wrapS = T.RepeatWrapping; t.wrapT = T.ClampToEdgeWrapping; t.needsUpdate = true; return t;
  })();
  const L = (a, b, N) => [...Array(N + 1)].map((_, k) => [a[0] + (b[0] - a[0]) * k / N, a[1] + (b[1] - a[1]) * k / N]);
  const wallS = new T.MeshStandardMaterial({ map: sectTex, roughness: 1, envMapIntensity: 0.3, side: T.DoubleSide, emissive: new T.Color('#ffffff'), emissiveMap: sectTex, emissiveIntensity: 0.32 }); clipMat(wallS);
  side(L([GX0, GZ1], [GX1, GZ1], 520), wallS, 16); side(L([GX0, GZ0], [GX1, GZ0], 520), wallS, 16); side(L([GX0, GZ0], [GX0, GZ1], 172), wallS, 16); side(L([GX1, GZ0], [GX1, GZ1], 172), wallS, 16);
  mesh(new T.BoxGeometry(GX1 - GX0, 0.05, GZ1 - GZ0), clipMat(mStd('#4b3b2d', { roughness: 1 })), TERR, [(GX0 + GX1) / 2, BOT, (GZ0 + GZ1) / 2]);
  // Schnittwand entlang der Strecke (nicht abgeschnitten), etwas heller, damit die Linien darauf gut lesbar sind
  SECT = side(L([GX0, 0], [GX1, 0], 628), new T.MeshStandardMaterial({ map: sectTex, roughness: 1, envMapIntensity: 0.3, side: T.DoubleSide, emissive: new T.Color('#ffffff'), emissiveMap: sectTex, emissiveIntensity: 0.42 }), 16);
  SECT.visible = false;
  // in der Nacht leuchtet der Schnitt nur schwach
  themeHooks.push(d => { SECT.material.emissiveIntensity = d ? 0.08 : 0.42; wallS.emissiveIntensity = d ? 0.05 : 0.32; });
  // Seen
  const water = clipMat(new T.MeshStandardMaterial({ color: new T.Color('#2f5f8f'), roughness: 0.45, metalness: 0.05, envMapIntensity: 0.5 }));
  for (const Lk of LAKES) { const g = new T.CircleGeometry(1, 64); g.rotateX(-Math.PI / 2); const m = mesh(g, water, TERR, [Lk.x, Y(Lk.ft) + 0.01, Lk.z]); m.scale.set(Lk.a * 1.08, 1, Lk.b * 1.08); m.rotation.y = -Lk.r; }
  // Städte (helle Flecken) und Pisten, beide grösser gezeichnet
  const town = (x, z, r) => { const g = new T.CircleGeometry(r, 40); g.rotateX(-Math.PI / 2); mesh(g, clipMat(new T.MeshStandardMaterial({ color: '#cfc7b8', roughness: 0.9, transparent: true, opacity: 0.85, depthWrite: false })), TERR, [x, Y(hGrid(x, z)) + 0.03, z]); };
  const rwy = (x, z, rot) => { const g = group(TERR, [x, Y(hGrid(x, z)) + 0.05, z]); g.rotation.y = rot; mesh(new T.BoxGeometry(4.2, 0.04, 0.35), mStd('#2c3036', { roughness: 0.8 }), g); mesh(new T.BoxGeometry(4.0, 0.045, 0.03), mStd('#f4f4f4'), g); return g; };
  rwy(GEO.zrh.x, GEO.zrh.z, 0); rwy(GEO.dest.x, GEO.dest.z, -0.5);
})();
