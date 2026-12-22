// Der überlastete Sektor im Bordeaux ACC als Glaskörper und sein Verkehr: vereinfachte A321neo, jeder zur geplanten Zeit (ohne
// Regulierung) oder zum zugeteilten Slot. Die Nachfrage steht in 05-rechnen.js.
const SECG = new T.Group(); MAPG.add(SECG);
const secMat = new T.MeshBasicMaterial({ color: lin('#2f7de1'), transparent: true, opacity: 0.2, side: T.DoubleSide, depthWrite: false }), secEdge = new T.MeshBasicMaterial({ color: lin('#9cc4ff'), transparent: true, opacity: 0.95 });
{
  const P = SECTOR.poly.map(p => V(mx(p[1]), 0, mz(p[0]))), y0 = YFL(SECTOR.lo), y1 = YFL(SECTOR.hi), sh = new T.Shape(P.map(p => new T.Vector2(p.x, -p.z)));
  [y0, y1].forEach(y => { const m = new T.Mesh(new T.ShapeGeometry(sh), secMat); m.rotation.x = -Math.PI / 2; m.position.y = y; m.renderOrder = 7; SECG.add(m); });
  const rod = (a, b) => { const d = b.clone().sub(a), m = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, d.length(), 6), secEdge); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); m.renderOrder = 7; SECG.add(m); };
  P.forEach((p, i) => { const q = P[(i + 1) % P.length], w = new T.Mesh(new T.PlaneGeometry(p.distanceTo(q), y1 - y0), secMat); w.position.set((p.x + q.x) / 2, (y0 + y1) / 2, (p.z + q.z) / 2); w.rotation.y = -Math.atan2(q.z - p.z, q.x - p.x); w.renderOrder = 7; SECG.add(w);
    rod(p.clone().setY(y0), q.clone().setY(y0)); rod(p.clone().setY(y1), q.clone().setY(y1)); rod(p.clone().setY(y0), p.clone().setY(y1)); });
  const c = P.reduce((a, p) => a.add(p), V(0, 0, 0)).multiplyScalar(1 / P.length).setY(y1 + 0.1);
  label('tag', 'Regulated sector', '#2f7de1', () => c, () => S.scene === 'map' && S.mode === 'slot', 1);
}
// Vereinfachte A321neo: Ecken auf ein Gitter runden, zusammenfallende Dreiecke weglassen (aus dem ganzen Modell, daher echte Form). Farbe nach Ort
function lowJet(root, cell) {
  root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), map = new Map(), pos = [], col = [], idx = [], v = V(0, 0, 0), m4 = new T.Matrix4(), s = V(0, 0, 0);
  root.traverse(o => {
    if (!o.isMesh || !o.visible || !o.geometry.attributes.position) return; const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m.transparent && m.opacity < 0.6) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); m4.multiplyMatrices(inv, o.matrixWorld); o.geometry.boundingBox.getSize(s); if (Math.max(s.x, s.y, s.z) < 1.6) return;
    const p = o.geometry.attributes.position, ix = o.geometry.index, n = ix ? ix.count : p.count, tri = [0, 0, 0];
    for (let i = 0; i < n; i += 3) {
      for (let k = 0; k < 3; k++) { v.fromBufferAttribute(p, ix ? ix.getX(i + k) : i + k).applyMatrix4(m4); const a = Math.round(v.x / cell), b = Math.round(v.y / cell * 1.6), d = Math.round(v.z / cell), q = '' + a + ',' + b + ',' + d; let e = map.get(q); if (e === undefined) { e = pos.length / 3; map.set(q, e); pos.push(a * cell, b * cell / 1.6, d * cell);  } tri[k] = e; }
      if (tri[0] !== tri[1] && tri[1] !== tri[2] && tri[0] !== tri[2]) idx.push(tri[0], tri[1], tri[2]);
    }
  });
  const x0 = pos.reduce((q, x, i) => i % 3 ? q : Math.min(q, x), 1e9), navy = lin('#1c2c66'), white = lin('#ffffff');
  for (let i = 0; i < pos.length; i += 3) { const x = pos[i] - x0, y = pos[i + 1], z = Math.abs(pos[i + 2]), c = (x < 10 && y > CYF + 2.2 && z < 0.7) || (z > 4.4 && z < 7.4 && y < CYF - 1 && x > 20) ? navy : white; col.push(c.r, c.g, c.b); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  const seen = new Set(), out = []; for (let i = 0; i < idx.length; i += 3) { const k = [idx[i], idx[i + 1], idx[i + 2]].sort((a, b) => a - b).join(); if (seen.has(k)) continue; seen.add(k); out.push(idx[i], idx[i + 1], idx[i + 2]); } g.setIndex(out); g.computeVertexNormals(); return g;
}
let TRF = null; const TRN = TRAFFIC.length;
// Eintritt jedes Stroms in den Sektor als Seemeilen ab dem Anfang der Linie, seitlich versetzt
const TRP = TRAFFIC.map(f => { if (f.us) return null; const F = FLOWS[f.flow], o = f.off, a = [F[0][0] + o, F[0][1] + o], b = [F[1][0] + o, F[1][1] + o], L = nm(a, b); let i = 0; for (let d = 0; d < L; d += 4) { const u = d / L; if (inPoly(SECTOR.poly, lerp(a[0], b[0], u), lerp(a[1], b[1], u))) { i = d; break; } } return { a, b, L, i: i || L * 0.4 }; });
function buildTraffic(root) { const g = lowJet(root, 0.62); g.rotateY(-Math.PI / 2); TRF = new T.InstancedMesh(g, new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.55, metalness: 0, side: T.DoubleSide }), TRN); TRF.castShadow = true; TRF.frustumCulled = false; for (let i = 0; i < TRN; i++) TRF.setColorAt(i, new T.Color(1, 1, 1)); SECG.add(TRF); }
let ALLOC = allocate(S.cap, S.drop, S.reg), SEC_N = 0;
const _tm = new T.Matrix4(), _to = new T.Object3D(), C_IN = lin('#ffd24a'), C_OUT = lin('#f4f7fb');
function placeTraffic(t) {
  let n = 0, inside = 0; if (!TRF) return;
  ALLOC.list.forEach((o, i) => {
    if (o.f.us || o.gone) return; const p = TRP[i], d = p.i + (t - o.cto) * GS; if (d < 0 || d > p.L) return;
    const u = d / p.L, la = lerp(p.a[0], p.b[0], u), lo = lerp(p.a[1], p.b[1], u); if (la > MAP.lat1 - 0.3 || lo < MAP.lon0 + 0.3) return;
    const e = Math.min(1, u / 0.08, (1 - u) / 0.08), isIn = inPoly(SECTOR.poly, la, lo); if (isIn) inside++;
    _to.position.set(mx(lo), YFL(o.f.fl), mz(la)); _to.scale.setScalar(0.42 / 44.5 * Math.max(0.01, e)); _to.lookAt(mx(p.b[1]), YFL(o.f.fl), mz(p.b[0])); _to.updateMatrix(); TRF.setMatrixAt(n, _to.matrix); TRF.setColorAt(n++, isIn ? C_IN : C_OUT);
  });
  TRF.count = n; TRF.instanceMatrix.needsUpdate = true; if (TRF.instanceColor) TRF.instanceColor.needsUpdate = true; SEC_N = inside;
}
// Einflüge je Stunde um die Zeit t (Fenster ±10 min)
const entryRate = t => 3 * ALLOC.list.filter(o => !o.gone && Math.abs(o.cto - t) < 10 && !(o.f.us && S.way !== 'wait')).length;
function sectorColour(t) { const over = entryRate(t) > S.cap * 1.12; secMat.color.copy(lin(over ? '#e5262b' : '#2f7de1')); secMat.opacity = over ? 0.26 : 0.17; secEdge.color.copy(lin(over ? '#ff9a9a' : '#9cc4ff')); return over; }
