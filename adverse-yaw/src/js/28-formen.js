// Kleine Bausteine: Ruder färben, Bogen mit Spitze, Linien aus Strichen, Fläche zwischen Nase und Flugbahn.
function paintCtl(list, col, k) { for (const g of list) g.traverse(o => { if (!o.isMesh || o.userData.noTint) return; const one = m => { const n = m.clone(); if (m.onBeforeCompile) { n.onBeforeCompile = m.onBeforeCompile; n.customProgramCacheKey = m.customProgramCacheKey; } n.map = null; n.color.copy(lin(col)).multiplyScalar(k || 0.8); n.metalness = 0; n.envMapIntensity = 0.35; return n; }; o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material); }); }
const calm = (r, k) => r.traverse(c => { for (const m of c.material ? [].concat(c.material) : []) if (m.envMapIntensity !== undefined && !m._e) { m._e = 1; m.envMapIntensity *= k; } });
// Drehung um eine Achse (x: Rollen, y: Gieren); set(Anteil −1 … 1), y: + heisst Nase nach rechts
function turnArrow(color, r, w, axis, a0) {
  const g = new T.Group(), mat = mStd(color, { roughness: 0.4, emissive: color, emissiveIntensity: 0.35 }), body = mesh(new T.BufferGeometry(), mat, g), tip = mesh(new T.ConeGeometry(w * 2.8, w * 6.5, 16), mat, g), s0 = a0 || 0; let key = '';
  g.set = k => {
    g.visible = Math.abs(k) > 0.04; const q = Math.round(clamp(k, -1, 1) * 40) / 40; if (!g.visible || key === q) return; key = q; const a1 = q * 1.5, P = u => axis === 'x' ? V(0, Math.cos(u) * r, Math.sin(u) * r) : V(Math.cos(u + s0) * r, 0, Math.sin(u + s0) * r), pts = [];
    for (let i = 0; i <= 28; i++) pts.push(P(a1 * i / 28)); body.geometry.dispose(); body.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, w, 8, false); const t = P(a1), d = P(a1 + Math.sign(q) * 0.02).sub(t).normalize(); tip.position.copy(t).addScaledVector(d, w * 3); tip.quaternion.setFromUnitVectors(V(0, 1, 0), d); g.userData.tip = tip.position;
  };
  return g;
}
const flatMat = (c, o) => new T.MeshBasicMaterial(Object.assign({ color: lin(c), transparent: true, opacity: 0.95, depthWrite: false, toneMapped: false }, o));
// Gestrichelte Linie von 0 bis L auf der x-Achse
function dashes(L, w, n, c, op) { const g = new T.InstancedMesh(new T.BoxGeometry(L / n * 0.6, w, w), flatMat(c, { opacity: op || 0.95 }), n), m = new T.Matrix4(); for (let i = 0; i < n; i++) g.setMatrixAt(i, m.makeTranslation((i + 0.4) * L / n, 0, 0)); g.frustumCulled = false; return g; }
// Winkel zwischen Flugbahn (x-Achse) und Nase: Fächer in der Ebene y = 0
function fan(r0, r1, c) { const n = 20, g = new T.BufferGeometry(), P = new Float32Array((n + 1) * 6), ix = []; for (let i = 0; i < n; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setIndex(ix); const m = new T.Mesh(g, flatMat(c, { opacity: 0.34, side: T.DoubleSide })); m.frustumCulled = false; m.set = b => { for (let i = 0; i <= n; i++) { const a = b * i / n; P.set([Math.cos(a) * r0, 0, -Math.sin(a) * r0, Math.cos(a) * r1, 0, -Math.sin(a) * r1], i * 6); } g.attributes.position.needsUpdate = true; }; return m; }
