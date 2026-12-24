// Feste Teile der beiden ganzen Motoren mit gleichem Werkstoff zu einem Netz verbinden: viel weniger Zeichenaufrufe, gleiches Bild.
// Alles, was bewegt, ein- und ausgeblendet oder umgefärbt wird (die Teile in refs), bleibt einzeln.
function fuse(root, refs) {
  const keep = new Set(), mark = v => { if (!v || typeof v !== 'object') return; if (v.isObject3D) { if (v !== root) keep.add(v); } else if (Array.isArray(v)) v.forEach(mark); else if (v.im) keep.add(v.im); };
  Object.values(refs).forEach(v => { mark(v); if (v && !v.isObject3D && !Array.isArray(v) && v.constructor === Object) Object.values(v).forEach(mark); });
  root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), by = new Map(), old = [];
  (function walk(o) {
    for (const c of o.children) { if (keep.has(c) || !c.visible || c.isInstancedMesh || c.isSprite) continue; const m = c.material; if (c.isMesh && !c.children.length && !Array.isArray(m) && !m.transparent && !(m.customProgramCacheKey && /^heat/.test(m.customProgramCacheKey()))) { const k = m.uuid + c.castShadow; if (!by.has(k)) by.set(k, []); by.get(k).push(c); } walk(c); }
  })(root);
  for (const L of by.values()) if (L.length > 1) {
    let nv = 0, ni = 0; for (const c of L) { const n = c.geometry.attributes.position.count; nv += n; ni += c.geometry.index ? c.geometry.index.count : n; }
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), idx = new Uint32Array(ni), M4 = new T.Matrix4(), N3 = new T.Matrix3(), p = V(); let v = 0, i = 0;
    for (const c of L) { const g = c.geometry, P = g.attributes.position, N = g.attributes.normal, n = P.count; M4.multiplyMatrices(inv, c.matrixWorld); N3.getNormalMatrix(M4); for (let k = 0; k < n; k++) { p.fromBufferAttribute(P, k).applyMatrix4(M4).toArray(pos, (v + k) * 3); p.fromBufferAttribute(N, k).applyMatrix3(N3).normalize().toArray(nor, (v + k) * 3); } if (g.index) for (let k = 0; k < g.index.count; k++) idx[i++] = g.index.getX(k) + v; else for (let k = 0; k < n; k++) idx[i++] = k + v; v += n; old.push(c); }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(pos, 3)); G.setAttribute('normal', new T.BufferAttribute(nor, 3)); G.setIndex(new T.BufferAttribute(idx, 1)); const q = new T.Mesh(G, L[0].material); q.castShadow = L[0].castShadow; q.receiveShadow = L[0].receiveShadow; root.add(q);
  }
  old.forEach(c => { c.parent.remove(c); c.geometry.dispose(); });
}
fuse(E5.spin, {}); fuse(E5G, E5); fuse(N9.spin, {}); fuse(N9.rib, {}); fuse(N9.near, N9); N9.carb.forEach(c => fuse(c, {})); fuse(N9G, N9);
