// Flotte: Dejans A321neo, 777-9, A380, Dash 8-400 und DA42 aus ihren Seiten. Jedes Muster wird einmal ganz gebaut und daraus eine leichte Fassung
// gerechnet; nur das gewählte Flugzeug zeigt in der Ansicht «Behind» das volle Modell. Grösse nach Bildschirm, nicht nach Massstab (wie adsb/).
const calm = r => r.traverse(c => { for (const m of c.material ? [].concat(c.material) : []) if (m.envMapIntensity !== undefined && !m._e) { m._e = 1; m.envMapIntensity *= 0.45; } });
const centre = r => { r.updateMatrixWorld(true); const c = new T.Box3().setFromObject(r).getCenter(V(0, 0, 0)); r.position.sub(c); };
const unlin = r => r.traverse(o => { for (const m of o.material ? [].concat(o.material) : []) { if (m._lin) continue; m._lin = 1; if (m.envMapIntensity !== undefined) { m._e = 1; m.envMapIntensity *= 0.35; } if (m.color) m.color.convertLinearToSRGB().multiplyScalar(0.9); if (m.emissive) m.emissive.convertLinearToSRGB(); } });
const jet = fn => () => { const A = window[fn](T, renderer, { srgb: false, low: true, spin: false }); calm(A.ROOT); centre(A.ROOT); const g = new T.Group(); g.add(A.ROOT); return { g, spin: a => A.spin && A.spin(a) }; };
const MAKE = {
  a321() { const A = window.makeA321(T, renderer, { srgb: false }); A.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; }); calm(A.ROOT); A.pose({ gear: 0, conf: 0 }); centre(A.ROOT); const g = new T.Group(); g.add(A.ROOT); return { g, spin: a => { if (A.fans) for (const f of A.fans) f.set(a); } }; },
  b779: jet('makeB7779'), a380: jet('makeA380'), dash: jet('makeDash8'),
  da42() { const A = window.makeDA42(T); if (A.setGear) A.setGear(0); unlin(A.ROOT); centre(A.ROOT); const g = new T.Group(); g.add(A.ROOT); return { g, spin: a => A.spin(a * 2) }; },
};
const LEN = { a321: 44.5, b779: 76.7, a380: 72.7, dash: 32.8, da42: 13.4 }, PXA = { a321: 40, b779: 54, a380: 58, dash: 34, da42: 27 };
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
const TYP = {}, FLG = group(ALP), POOL = [];
function build(k) {
  if (TYP[k]) return TYP[k]; const f = TYP[k] = {}; try { const m = MAKE[k](); m.g.scale.setScalar(0.001); f.geo = bake(m.g, LEN[k] / 95); f.full = m; m.g.visible = false; FLG.add(m.g); m.g.rotation.order = 'YXZ'; }
  catch (e) { console.error(k, e); if (k === 'a321') fail('The aircraft could not be built. Please reload the page.'); f.geo = new T.ConeGeometry(4, 30, 8); f.geo.rotateZ(-Math.PI / 2); }
  dirty = true; return f;
}
build('a321'); let queue = ['dash', 'b779', 'a380', 'da42'], qn = 0, spinA = 0;
const headRot = t => (90 - t) * DEG, camF = (p, px, L) => clamp(camera.position.distanceTo(p) * PX.k * px / L, 1, 5000);
const near3 = () => S.view === 'chase';
function placeFleet(dt) {
  const need = new Set(FL.map(p => p.ty)); if (queue.length && qn++ > 3) { const i = queue.findIndex(k => need.has(k)); if (i >= 0) { build(queue.splice(i, 1)[0]); qn = 0; } } spinA += dt * 7; const ph = phone() ? 0.8 : clamp(stage.clientHeight / 620, 1, 1.6); for (const k in TYP) if (TYP[k].full) TYP[k].full.g.visible = false;
  FL.forEach((p, i) => {
    let m = POOL[i]; if (!m) { m = POOL[i] = mesh(TYP.a321.geo, lowM, FLG); m.rotation.order = 'YXZ'; m.frustumCulled = false; } const f = TYP[p.ty] || TYP.a321, foc = p.id === S.foc, full = foc && near3() && TYP[p.ty] && f.full; m.geometry = f.geo; m.visible = !full; const o = full ? f.full.g : m;
    o.position.set(p.x, Y(p.ft), p.z); o.rotation.set(-p.bank * DEG, headRot(p.hdg), (clamp(p.vs / 500, -5, 9) + 2) * DEG); const px = full ? 170 : PXA[p.ty] * (S.view === 'hold' ? 1.1 : S.view === 'final' ? 1.15 : 1) * (foc ? 1.15 : 1); o.scale.setScalar(camF(o.position, px * ph, LEN[p.ty] / 1000) * 0.001); if (full) { o.visible = true; if (f.full.spin) f.full.spin(spinA); } p.w = o.position; p.sc = o.scale.x * 1000;
  });
  for (let i = FL.length; i < POOL.length; i++) POOL[i].visible = false;
}
