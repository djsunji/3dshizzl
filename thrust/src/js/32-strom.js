// Luft: eine Farbskala für alle Bilder (Geschwindigkeit gegenüber ruhender Luft) und Punktwolken, die der Prozessor bewegt.
const WSC = [[0, '#8fc6ff'], [40, '#35cfc0'], [120, '#ffd23a'], [320, '#ff8420'], [700, '#ff2f1c']].map(s => [s[0], lin(s[1])]);
function wCol(w, out) { let i = 0; while (i < WSC.length - 2 && w > WSC[i + 1][0]) i++; const a = WSC[i], b = WSC[i + 1]; return out.copy(a[1]).lerp(b[1], clamp((w - a[0]) / (b[0] - a[0]), 0, 1)); }
const PXS = { value: 1 }, DOTF = 'varying vec4 vC; void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.36, d) * vC.a; if (a < 0.02) discard; float s = 0.82 + 0.3 * smoothstep(0.34, 0.0, length(gl_PointCoord - vec2(0.4, 0.36))); gl_FragColor = linearToOutputTexel(vec4(vC.rgb * s, a)); }';
/* Punktwolke mit n Punkten: pos und col füllen, dann done(Anzahl) */
function dots(parent, n, size) {
  const g = new T.BufferGeometry(), pos = new Float32Array(n * 3), col = new Float32Array(n * 4); g.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('col', new T.BufferAttribute(col, 4).setUsage(T.DynamicDrawUsage));
  const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uS: PXS, uD: { value: size } }, vertexShader: 'attribute vec4 col; varying vec4 vC; uniform float uS, uD; void main(){ vC = col; vec4 m = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = clamp(uS * uD / -m.z, 2.0, 22.0); }', fragmentShader: DOTF })); m.frustumCulled = false; m.renderOrder = 5; parent.add(m);
  return { m, pos, col, n, done(k) { g.setDrawRange(0, k); g.attributes.position.needsUpdate = g.attributes.col.needsUpdate = true; } };
}
/* Kurve durch Stützpunkte [[x, y], …] */
const tab = (P, x) => { let i = 1; while (i < P.length - 1 && P[i][0] < x) i++; const a = P[i - 1], b = P[i]; return lerp(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0]), 0, 1)); };
/* Breiter Pfeil mit Namen für Kräfte: waagrecht, dir −1 nach vorn, +1 nach hinten */
function force(parent, col) {
  const g = group(parent), mat = mStd(col, { roughness: 0.35, metalness: 0.1, emissive: col, emissiveIntensity: 0.35 }), a = mesh(new T.CylinderGeometry(1, 1, 1, 28).rotateZ(Math.PI / 2), mat, g), b = mesh(new T.ConeGeometry(1, 1, 32).rotateZ(-Math.PI / 2), mat, g); g.L = 0;
  g.set = (x, y, z, L, dir, r) => { g.visible = L > 0.03; const h = Math.min(r * 3.2, L * 0.55), q = Math.min(r, h / 1.6); g.position.set(x, y, z); a.scale.set(Math.max(0.001, L - h), q * 0.52, q * 0.52); a.position.x = dir * (L - h) / 2; b.scale.set(h, q, q); b.position.x = dir * (L - h / 2); b.rotation.y = dir < 0 ? Math.PI : 0; g.L = L; g.dir = dir; }; g.mid = () => V(g.position.x + g.dir * g.L / 2, g.position.y, g.position.z); return g;
}
/* Schaufelkranz um die x-Achse; ch Sehne, tw Verdrehung innen und aussen in Grad, sweep Pfeilung an der Spitze */
function blades(parent, n, r0, r1, ch, tw, mat, o) {
  o = o || {}; const nr = 10, nc = 8, pos = [], idx = []; for (const s of [1, -1]) for (let i = 0; i <= nr; i++) for (let j = 0; j <= nc; j++) { const u = i / nr, v = j / nc, r = lerp(r0, r1, u), a = lerp(tw[0], tw[1], u) * DEG, c = (Array.isArray(ch) ? tab(ch, u) : ch), t = (o.t || 0.05) * c * Math.sqrt(Math.max(0, 4 * v * (1 - v))) * (1 - 0.7 * u) * s, k = (v - 0.5) * c, cam = (o.cam === undefined ? 0.08 : o.cam) * c * (1 - Math.pow(2 * v - 1, 2)); const x = k * Math.cos(a) - (cam + t) * Math.sin(a) + (o.sweep || 0) * u * u, z = k * Math.sin(a) + (cam + t) * Math.cos(a); pos.push(x, r, z); }
  const q = (nr + 1) * (nc + 1); for (let s = 0; s < 2; s++) for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) { const a = s * q + i * (nc + 1) + j, b = a + nc + 1; if (s) idx.push(a, b, a + 1, a + 1, b, b + 1); else idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const im = new T.InstancedMesh(g, mat, n), m = new T.Matrix4(); for (let i = 0; i < n; i++) im.setMatrixAt(i, m.makeRotationX(i / n * TAU)); im.frustumCulled = false; parent.add(im); return im;
}
/* Drehkörper um die x-Achse: prof [[r, x], …]; open: offener Ausschnitt zur Kamera (+z) in Grad */
function turn(parent, prof, mat, o) { o = o || {}; const w = (o.open || 0) * DEG, g = rev(prof, mat, Object.assign({ a0: w / 2, len: TAU - w, seg: 64 }, o)); g.rotation.z = -Math.PI / 2; parent.add(g); if (o.cap) { const sh = new T.ShapeGeometry(new T.Shape(prof.map(p => new T.Vector2(p[0], p[1])))); for (const a of [w / 2, TAU - w / 2]) mesh(sh, o.cap, g, [0, 0, 0], [0, a - Math.PI / 2, 0]); } return g; }
const gone = g => g.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
