// Lufträume als durchscheinende Körper: Kontrollzone (CTR) vom Boden, Nahkontrollbezirk (TMA) in Stufen, Kontrollbezirk (CTA) oben.
// Der Raum der zuständigen Stelle leuchtet. Dazu die Grenze der Fluginformationsgebiete als Vorhang und die Sektorwand.
const COLA = { ctr: '#ffb020', tma: '#2fd07f', cta: '#5b9bff' }, GRP = {};
const airMat = c => new T.ShaderMaterial({
  uniforms: { uC: { value: new T.Color(c) }, uA: { value: 0 } }, transparent: true, depthWrite: false, side: T.DoubleSide,
  vertexShader: 'attribute vec2 aE; varying vec2 vE; void main(){ vE = aE; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform vec3 uC; uniform float uA; varying vec2 vE; void main(){ float e = vE.y > 0.5 ? 0.34 : 0.16 + 0.5 * pow(abs(vE.x * 2.0 - 1.0), 5.0); gl_FragColor = vec4(uC, e * uA); }',
});
const airGrp = id => id.replace(/\d$/, '');
for (const a of AIR) {
  const k = airGrp(a.id), G = GRP[k] || (GRP[k] = { k, list: [], g: 0, want: 0, kind: a.k, at: a.at }), R = [], pos = [], e = [], n0 = a.ring.length, gnd = a.lo === 0;
  for (let i = 0; i < n0; i++) { const p = a.ring[i], q = a.ring[(i + 1) % n0], m = gnd ? Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.8)) : 1; for (let s = 0; s < m; s++) R.push([lerp(p[0], q[0], s / m), lerp(p[1], q[1], s / m)]); }
  const y1 = Y(a.hi), y0 = p => gnd ? Math.min(y1, hY(p[0], p[1])) : Y(a.lo), v = (x, y, z, u, f) => { pos.push(x, y, z); e.push(u, f); };
  for (let i = 0; i < R.length; i++) { const p = R[i], q = R[(i + 1) % R.length], a0 = y0(p), b0 = y0(q); v(p[0], a0, p[1], 0, 0); v(q[0], b0, q[1], 0, 0); v(p[0], y1, p[1], 1, 0); v(q[0], b0, q[1], 0, 0); v(q[0], y1, q[1], 1, 0); v(p[0], y1, p[1], 1, 0); }
  for (const f of T.ShapeUtils.triangulateShape(a.ring.map(p => new T.Vector2(p[0], p[1])), [])) { for (const i of f) v(a.ring[i][0], y1, a.ring[i][1], 0, 1); if (!gnd) for (const i of f) v(a.ring[i][0], Y(a.lo), a.ring[i][1], 0, 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aE', new T.Float32BufferAttribute(e, 2));
  const m = mesh(g, airMat(COLA[a.k]), scene), l = tubes(2); m.renderOrder = a.k === 'cta' ? 6 : 5; l.renderOrder = 7; m.frustumCulled = false; scene.add(l);
  tubeGeo([{ p: R.map(p => V(p[0], y1, p[1])), c: COLA[a.k], closed: true }, { p: R.map(p => V(p[0], y0(p) + (gnd ? 0.12 : 0), p[1])), c: COLA[a.k], closed: true }], l.geometry); l.material.uniforms.uO = { value: 1 }; l.material.fragmentShader = LINE_FS.replace('varying vec4 vCol;', 'uniform float uO; varying vec4 vCol;').replace('gl_FragColor = vCol;', 'gl_FragColor = vec4(vCol.rgb, vCol.a * uO);');
  G.list.push({ m, l, a });
}
// Welche Gruppen sichtbar sind und welche leuchtet
function areaNow() { if (S.who === 'vfr') return ''; const u = UNITS[unitAt(FL, S.t)]; return airGrp(AREA[u.id][0]); }
function drawAir(dt) {
  const hot = S.hot || (S.L === 'auto' ? areaNow() : ''), sh = S.L === 'auto' || S.L === 'all' ? Object.keys(GRP) : S.L.split(' ');
  for (const k in GRP) {
    const G = GRP[k], w = !sh.includes(k) ? 0 : hot ? (k === hot ? 1 : 0.26) : 0.62; G.g += (w - G.g) * (dt === undefined ? 1 : 1 - Math.exp(-dt * 6)); if (Math.abs(w - G.g) < 0.004) G.g = w;
    for (const o of G.list) { o.m.visible = o.l.visible = G.g > 0.01; o.m.material.uniforms.uA.value = (S.view === 'chase' ? 0.22 : 0.72) * G.g; o.l.material.uniforms.uO.value = 0.12 + 0.88 * Math.pow(G.g, 0.8); }
  }
  const f = S.fir ? 1 : 0; terrU.uFir.value += (f - terrU.uFir.value) * (dt === undefined ? 1 : 1 - Math.exp(-dt * 5)); FIRW.visible = FIRLN.visible = S.fir; SECT.visible = SECL.visible = S.sect === 2;
}
/* ---------- Vorhang auf der FIR-Grenze, Wand zwischen zwei Sektoren ---------- */
function curtain(P0, lo, hi, c, a, ro) {   // P0: [[x, z] …], lo/hi in ft oder 'gnd'
  const pos = [], e = [], Q = []; for (let i = 0; i < P0.length - 1; i++) { const n = Math.ceil(Math.hypot(P0[i + 1][0] - P0[i][0], P0[i + 1][1] - P0[i][1]) / 1); for (let s = 0; s < n; s++) Q.push([lerp(P0[i][0], P0[i + 1][0], s / n), lerp(P0[i][1], P0[i + 1][1], s / n)]); } Q.push(P0[P0.length - 1]);
  const y0 = p => lo === 'gnd' ? hY(p[0], p[1]) : Y(lo), v = (p, y, u) => { pos.push(p[0], y, p[1]); e.push(u, 0); };
  for (let i = 0; i < Q.length - 1; i++) { const p = Q[i], q = Q[i + 1]; v(p, y0(p), 0); v(q, y0(q), 0); v(p, Y(hi), 1); v(q, y0(q), 0); v(q, Y(hi), 1); v(p, Y(hi), 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aE', new T.Float32BufferAttribute(e, 2)); const m = mesh(g, airMat(c), scene); m.material.uniforms.uA.value = a; m.renderOrder = ro; m.frustumCulled = false;
  const l = tubes(3); l.renderOrder = ro + 0.5; scene.add(l); tubeGeo([{ p: Q.map(p => V(p[0], Y(hi), p[1])), c }, { p: Q.map(p => V(p[0], y0(p) + 0.25, p[1])), c }], l.geometry); return [m, l];
}
const [FIRW, FIRLN] = curtain(FIRL.map(p => [p.x, p.z]), 'gnd', 27000, '#ff5fa2', 0.42, 8), SECZ = -16, [SECT, SECL] = curtain([[X0, SECZ], [X1, SECZ]], FLOORC, TOPC, '#ffffff', 1, 8);
const firP = x => V(x, Y(27000), firZ(x));
