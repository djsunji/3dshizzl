// Luftfahrzeuge: Dejans A321neo, 777-9, Dash 8-400, Cessna 172 und H145 aus ihren Seiten, die ASK 21 aus vorflug/. Jedes wird einmal ganz
// gebaut und daraus eine leichte Fassung gerechnet; nur das gewählte zeigt in der Nähe das volle Modell. Grösse nach Bildschirm, nicht nach Massstab.
const calm = r => r.traverse(c => { for (const m of c.material ? [].concat(c.material) : []) if (m.envMapIntensity !== undefined && !m._e) { m._e = 1; m.envMapIntensity *= 0.45; } });
const centre = r => { r.updateMatrixWorld(true); const c = new T.Box3().setFromObject(r).getCenter(V(0, 0, 0)); r.position.sub(c); };
// Farben, die für sRGB-Ausgabe gerechnet sind, zurückrechnen (diese Bühne gibt linear aus)
const unlin = r => r.traverse(o => { for (const m of o.material ? [].concat(o.material) : []) { if (m._lin) continue; m._lin = 1; if (m.envMapIntensity !== undefined) { m._e = 1; m.envMapIntensity *= 0.35; } if (m.color) m.color.convertLinearToSRGB().multiplyScalar(0.9); if (m.emissive) m.emissive.convertLinearToSRGB(); } });
const jet = fn => () => { const A = window[fn](T, renderer, { srgb: false, low: true, spin: false }); calm(A.ROOT); centre(A.ROOT); const g = new T.Group(); g.add(A.ROOT); return { g, spin: a => A.spin && A.spin(a) }; };
const MAKE = {
  a321() { const A = window.makeA321(T, renderer, { srgb: false }); A.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; }); calm(A.ROOT); A.pose({ gear: 0, conf: 0 }); centre(A.ROOT); const g = new T.Group(); g.add(A.ROOT); return { g, spin: a => { if (A.fans) for (const f of A.fans) f.set(a); } }; },
  b779: jet('makeB7779'), dash: jet('makeDash8'),
  h145() { const M = window.makeH145(T, { low: true }); unlin(M.ROOT); M.rotor(0, { nr: 100, lift: 1, coll: 0.5, lon: 0.1 }); centre(M.ROOT); const g = new T.Group(); g.add(M.ROOT); return { g, spin: a => M.rotor(a * 1.2, { nr: 100, lift: 1, coll: 0.5, lon: 0.15 }) }; },
  c172() { const C2 = makeC172(T), r = C2.root; r.rotation.z = 0; unlin(r); centre(r); const g = new T.Group(); g.add(r); const pr = r.getObjectByName('propeller'), sp = pr ? pr.children[0] : null; return { g, spin: a => { if (sp) sp.rotation.x = a * 2; } }; },
  ask21() { return { g: makeASK21().root }; },
};
const LEN = { a321: 44.5, b779: 76.7, dash: 32.8, h145: 13.6, c172: 11, ask21: 17 }, PXA = { a321: 54, b779: 64, dash: 48, h145: 42, c172: 40, ask21: 44 };
// Leichte Fassung: alle Teile in ein Netz, Punkte auf ein Gitter gerundet, Farbe je Werkstoff
function bake(root, cell) {
  root.updateMatrixWorld(true); const iv = root.matrixWorld.clone().invert(), map = new Map(), pos = [], col = [], idx = [], v = V(0, 0, 0), m4 = new T.Matrix4(), s = V(0, 0, 0), seen = new Set();
  root.traverse(o => {
    if (!o.isMesh || !o.geometry.attributes.position) return; for (let q = o; q && q !== root; q = q.parent) if (!q.visible) return;
    const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m.transparent && m.opacity < 0.5) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); m4.multiplyMatrices(iv, o.matrixWorld); o.geometry.boundingBox.getSize(s); if (Math.max(s.x, s.y, s.z) < cell * 2.2) return;
    const c = m.map || !m.color ? new T.Color('#eef1f5') : m.color, ck = c.getHexString(), p = o.geometry.attributes.position, ix = o.geometry.index, n = ix ? ix.count : p.count, tri = [0, 0, 0];
    for (let i = 0; i + 2 < n; i += 3) {
      for (let k = 0; k < 3; k++) { v.fromBufferAttribute(p, ix ? ix.getX(i + k) : i + k).applyMatrix4(m4); const a = Math.round(v.x / cell), b = Math.round(v.y / cell * 1.6), d = Math.round(v.z / cell), q = a + ',' + b + ',' + d + ck; let e = map.get(q); if (e === undefined) { e = pos.length / 3; map.set(q, e); pos.push(a * cell, b * cell / 1.6, d * cell); col.push(c.r, c.g, c.b); } tri[k] = e; }
      if (tri[0] === tri[1] || tri[1] === tri[2] || tri[0] === tri[2]) continue; const k = tri.slice().sort((a, b) => a - b).join(); if (seen.has(k)) continue; seen.add(k); idx.push(tri[0], tri[1], tri[2]);
    }
  });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const lowM = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.6, metalness: 0, side: T.DoubleSide, envMapIntensity: 0.5 });
const ghostM = new T.MeshBasicMaterial({ color: COL.bad, transparent: true, opacity: 0.55, depthWrite: false });
const FLT = {}, FLG = group(ALP);
for (const k of KN) { const g = group(FLG); g.rotation.order = 'YXZ'; g.visible = false; FLT[k] = { k, g, full: null, low: null, a: null }; }
const GHOST = group(ALP); GHOST.rotation.order = 'YXZ'; GHOST.visible = false;
function build(k) {
  const f = FLT[k]; if (f.low) return f; try {
    const m = MAKE[k](); f.full = m; m.g.scale.setScalar(0.001); f.low = mesh(bake(m.g, LEN[k] / 95), lowM, f.g); f.low.scale.setScalar(0.001); f.g.add(m.g); if (k === 'a321') { const h = mesh(f.low.geometry, ghostM, GHOST); h.scale.setScalar(0.001); }
  } catch (e) { console.error(k, e); if (k === 'a321') fail('The aircraft could not be built. Please reload the page.'); f.low = mesh(new T.ConeGeometry(0.004, 0.03, 8), lowM, f.g, null, [0, 0, -Math.PI / 2]); }
  dirty = true; return f;
}
let queue = ['b779', 'dash', 'h145', 'c172', 'ask21'];
build('a321');
const headRot = t => (90 - t) * DEG; let spinA = 0;
const camF = (p, px, L) => clamp(camera.position.distanceTo(p) * PX.k * px / L, 1, 5000);
function placeFleet(dt) {
  if (queue.length && placeFleet.n++ > 3) { const i = queue.indexOf(S.foc); if (i > 0) queue.unshift(queue.splice(i, 1)[0]); build(queue.shift()); placeFleet.n = 0; } spinA += dt * 7; const lowS = S.view === 'side' && LOW(S.foc), near = S.view === 'chase' || lowS, ph = phone() ? 0.82 : 1;
  for (const k of KN) {
    const f = FLT[k], a = f.a = acAt(k, S.t), g = f.g; if (!f.low) continue; g.visible = true; g.position.set(a.x, Y(a.ft), a.z); g.rotation.set(-a.bank * DEG, headRot(a.hdg), clamp(a.vs / 500, -8, 8) * DEG + (a.kt > 200 ? 2 : 0) * DEG);
    const full = near && k === S.foc; if (f.full) f.full.g.visible = full; f.low.visible = !full; if (full && f.full.spin) f.full.spin(spinA); g.scale.setScalar(camF(g.position, (full ? (lowS ? 120 : 170) : PXA[k] * (k === S.foc ? 1.2 : 1)) * ph, LEN[k] / 1000));
  }
  const r = S.gnss === 'spoof' ? reported('a321', S.t, 'spoof') : null, a = FLT.a321.a; GHOST.visible = !!r && r.off > 1; if (GHOST.visible) { GHOST.position.set(r.x, Y(a.ft), r.z); GHOST.rotation.copy(FLT.a321.g.rotation); GHOST.scale.setScalar(camF(GHOST.position, 60 * ph, LEN.a321 / 1000)); }
}
placeFleet.n = 0;
const acP = k => { const a = acAt(k || S.foc, S.t); return V(a.x, Y(a.ft), a.z); };
