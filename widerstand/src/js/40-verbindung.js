// Flügel und Rumpf im grossen Kanal: Ablösung in der Ecke, Wollfäden, Verkleidung (Fillet). Dazu der wirbelnde Nachlauf, den auch die Flugzeuge brauchen.
/* ---------- Nachlauf: Teilchen, die von einer Stelle aus nach hinten wirbeln ---------- */
function makeWake(parent, n) {
  const g = new T.BufferGeometry(), sd = new Float32Array(n * 4), P = new Float32Array(n * 3); for (let i = 0; i < n * 4; i++) sd[i] = rnd(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('aS', new T.BufferAttribute(sd, 4));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { uT: FL.t, uS: { value: 400 }, uA: { value: 1 }, uB: { value: new T.Vector3(0.1, 0.1, 0.1) }, uL: { value: 2 }, uD: { value: 0.03 }, uV: { value: 1 }, uG: { value: 1 }, uC: { value: new T.Color(1, 0.62, 0.25) } },
    vertexShader: `attribute vec4 aS; uniform float uT, uS, uL, uD, uV, uG, uA; uniform vec3 uB; varying float vA; void main(){ float l = fract(aS.x + uT * uV / uL), x = l * uL; vec3 h = aS.yzw * 2.0 - 1.0; float w = uG * (0.25 + 0.75 * sqrt(l)); float s = max(uB.y, uB.z);
  float a = aS.y * 6.283, b = x / s * 1.7 - uT * uV / s * 1.7; vec3 e = vec3(sin(b * 0.9 + aS.z * 5.0) * 0.6, sin(b + a) * 0.8, cos(b * 0.83 + a * 1.3) * 0.8); vec3 p = vec3(uB.x * h.x * 0.5 + x, uB.y * h.y * 0.5, uB.z * h.z * 0.5) + (e * 0.55 + h * 0.45) * s * w * smoothstep(0.0, 0.15, l);
  vA = uA * smoothstep(0.0, 0.05, l) * pow(1.0 - l, 1.3) * (0.5 + 0.5 * aS.w); vec4 q = modelViewMatrix * vec4(position + p, 1.0); gl_Position = projectionMatrix * q; gl_PointSize = max(1.5, uS * uD * length(modelMatrix[0].xyz) * (0.7 + 1.2 * l) / -q.z); if (uA <= 0.01) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: 'uniform vec3 uC; varying float vA; void main(){ vec2 q = gl_PointCoord * 2.0 - 1.0; float r = dot(q, q); if (r > 1.0) discard; gl_FragColor = vec4(uC, (1.0 - r) * vA * 0.55); }' });
  const p = new T.Points(g, m); p.frustumCulled = false; p.renderOrder = 9; parent.add(p); WAKES.push(m);
  // pos: Stelle, b: Ausdehnung der Quelle (x, y, z), len: Länge, dot: Grösse der Teilchen, gr: Aufweitung
  p.set = (pos, b, len, dot, v, gr) => { p.position.copy(pos); m.uniforms.uB.value.copy(b); m.uniforms.uL.value = len; m.uniforms.uD.value = dot; m.uniforms.uV.value = v; m.uniforms.uG.value = gr || 1; return p; }; p.str = a => { m.uniforms.uA.value = a; p.visible = a > 0.01; }; return p;
}
const WAKES = [];

/* ---------- Teile ---------- */
const JNT = group(BIG, [0, BIGY, 0]), J = R.JN, JM = { body: mStd('#b4c0cf', { roughness: 0.3, metalness: 0.2 }), wing: mStd('#8fa6c6', { roughness: 0.32, metalness: 0.25 }), fil: mStd('#8b5cf6', { roughness: 0.35, metalness: 0.1, side: T.DoubleSide }), post: mStd('#3a4653', { roughness: 0.35, metalness: 0.7 }) };
const JX = -1.85, rB = x => { const u = clamp((x - JX) / J.len, 0, 1); return J.r * Math.pow(smooth(u, -0.28, 0.24) * 1.0, 0.5) * Math.sqrt(clamp(u / 0.03, 0, 1) * (2 - clamp(u / 0.03, 0, 1)) * 0.25 + 0.75 * smooth(u, 0, 0.16)) * (1 - 0.93 * Math.pow(smooth(u, 0.52, 1.15) / smooth(1, 0.52, 1.15), 1.2)); };
const JBODY = group(JNT), JWING = group(JNT), JFIL = group(JNT), JLE = -0.4, TC = 0.135;
{ const pts = []; for (let i = 0; i <= 90; i++) { const u = Math.pow(i / 90, 1.4); pts.push(new T.Vector2(Math.max(0.0005, rB(JX + u * J.len)), u * J.len)); } const g = new T.LatheGeometry(pts, 72); g.rotateZ(-Math.PI / 2); g.translate(JX, 0, 0); const m = mesh(g, JM.body, JBODY); m.material.side = T.DoubleSide; m.castShadow = m.receiveShadow = true; }
const wY = (u, up) => { u = clamp(u, 0, 1); return (up ? 1 : -1) * R.half(u, 9) * TC * J.c + 0.05 * u * (1 - u) * J.c; };                                    // Ober- und Unterseite, leicht gewölbt
{ const n = 40, sh = []; for (let i = n; i >= 0; i--) { const u = (1 - Math.cos(i / n * Math.PI)) / 2; sh.push(new T.Vector2(u * J.c, wY(u, true))); } for (let i = 1; i < n; i++) { const u = (1 - Math.cos(i / n * Math.PI)) / 2; sh.push(new T.Vector2(u * J.c, wY(u, false))); }
  const g = new T.ExtrudeGeometry(new T.Shape(sh), { depth: 2 * J.s, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.02, bevelOffset: -0.02, bevelSegments: 4, curveSegments: 1 }); g.translate(JLE, 0, -J.s); const m = mesh(g, JM.wing, JWING); m.castShadow = m.receiveShadow = true; }
const jp = [box(0.16, BIGY - 0.2, 0.09, JM.post, JNT, [0.15, -(BIGY - 0.2) / 2 - 0.3, 0]), box(0.9, 0.12, 0.9, JM.post, JNT, [0.15, -BIGY + 0.06, 0])]; void jp;
const jy = () => J.pos[S.pos][0], zAt = (y, r) => Math.sqrt(Math.max(0, r * r - y * y));
// Verkleidung in der Ecke: aus jeder Station x ein Bogen von der Flügelhaut zur Rumpfhaut; wächst nach hinten und läuft hinter der Hinterkante aus
function buildFillet() {
  while (JFIL.children.length) { const c = JFIL.children[0]; JFIL.remove(c); c.geometry.dispose(); } if (S.fil < 0.02) return; const y0 = jy(), n = 44, m = 12;
  for (const up of [true, false]) { if (!up && S.pos === 'low' && false) continue; for (const sd of [1, -1]) { const P = [], I = [];
    for (let i = 0; i <= n; i++) { const u = lerp(0.02, 1.32, i / n), x = JLE + u * J.c, r = rB(x), yw = y0 + (u <= 1 ? wY(u, up) : wY(1, up) + 0.0), k = S.fil * 0.36 * smooth(u, 0.0, 0.95) * (1 - smooth(u, 1.0, 1.32)) + 0.012 * (1 - smooth(u, 1.0, 1.32)) + 0.001, zr = zAt(yw, r), a = Math.atan2(yw, zr), an = clamp(a + (up ? 1 : -1) * k * 1.0 / r, -1.5, 1.5), p0 = [yw, zr + k], p2 = [Math.sin(an) * r, Math.cos(an) * r], p1 = [yw + (up ? 0.12 : -0.12) * k, zr + 0.12 * k];
      for (let j = 0; j <= m; j++) { const t = j / m, A = (1 - t) * (1 - t), B = 2 * t * (1 - t), D2 = t * t; P.push(x, A * p0[0] + B * p1[0] + D2 * p2[0], sd * (A * p0[1] + B * p1[1] + D2 * p2[1])); } if (i < n) for (let j = 0; j < m; j++) { const o = i * (m + 1) + j; I.push(o, o + 1, o + m + 1, o + 1, o + m + 2, o + m + 1); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const q = mesh(g, JM.fil, JFIL); q.castShadow = q.receiveShadow = true; } }
}

/* Bogen im Winkel zwischen Flügel und Rumpfhaut, über dem Flügel */
const ARC = group(JNT), arcM = new T.MeshBasicMaterial({ color: lin('#ffc233'), side: T.DoubleSide }); let arcK = '';
const cornerAng = () => { const y = jy() + wY(0.35, true); return Math.acos(clamp(-y / J.r, -1, 1)) / DEG; };
function drawArc() { ARC.visible = S.cfg === 'both' && S.view === 'front'; if (!ARC.visible || arcK === S.pos) return; arcK = S.pos; while (ARC.children.length) { const c = ARC.children[0]; ARC.remove(c); c.geometry.dispose(); } const y = jy() + wY(0.3, true), a = cornerAng() * DEG, x = JLE - 0.02, z = zAt(y, J.r) + 0.004, g = mesh(new T.RingGeometry(0.2, 0.225, 40, 1, 0, a), arcM, ARC, [x, y, z], [0, -Math.PI / 2, 0]); void g; for (const q of [0, a]) { const b = mesh(new T.BoxGeometry(0.008, 0.36, 0.014), arcM, ARC, [x, y + Math.sin(q) * 0.18, z + Math.cos(q) * 0.18]); b.rotation.x = Math.PI / 2 - q; } }

/* ---------- Wollfäden auf Flügel und Rumpf ---------- */
const TUF = []; for (const sd of [1, -1]) { for (let i = 0; i < 9; i++) for (let j = 0; j < 13; j++) TUF.push({ w: 1, u: 0.1 + i * 0.105, d: 0.035 + j * 0.11, sd }); for (let i = 0; i < 13; i++) for (let j = 0; j < 4; j++) TUF.push({ w: 0, x: -0.75 + i * 0.16, d: 0.07 + j * 0.13, sd }); }
const tufM = new T.InstancedMesh(new T.CylinderGeometry(0.0012, 0.0042, 1, 6).rotateZ(-Math.PI / 2).translate(0.5, 0, 0), new T.MeshBasicMaterial({ color: 0xffffff }), TUF.length); tufM.frustumCulled = false; JNT.add(tufM);
{ const c = new T.Color(1, 1, 1); TUF.forEach((_, i) => tufM.setColorAt(i, c)); }
// Stärke der Ablösung an einer Stelle: u Anteil der Tiefe, d Abstand zur Ecke
const sepAt = (u, d, s) => { if (s < 0.02) return 0; const a = 0.95 - 0.55 * s, w = (0.10 + 0.55 * s) * smooth(u, a, 1.25); return u < a ? 0 : (1 - smooth(d, w * 0.65, w + 0.03)) * smooth(u, a, a + 0.12); };
const X1 = V(1, 0, 0), tM = new T.Matrix4(), tQ = new T.Quaternion(), tD = V(0, 0, 0), tN = V(0, 0, 0), tS = V(1, 1, 1), tP = V(0, 0, 0), cW = new T.Color('#0b2350').convertSRGBToLinear(), cR = new T.Color('#ff5a1f').convertSRGBToLinear(), cT = new T.Color();
function drawTufts(sep) {
  const y0 = jy(), wing = S.cfg !== 'body', body = S.cfg !== 'wing', t = FL.t.value; TUF.forEach((f, i) => {
    let on = true, u, d = f.d; if (f.w) { on = wing; u = f.u; const x = JLE + u * J.c, y = y0 + wY(u, true), zr = body ? zAt(y, rB(x)) : -0.02, z = zr + f.d; if (z > J.s - 0.05) on = false; tP.set(x, y + 0.004, f.sd * z); tN.set(0, 1, 0); } else { on = body; const x = f.x, r = rB(x), yw = y0 + 0.07 * (wing ? 1 : 0) * (x > JLE && x < JLE + J.c ? 1 : 0.4), a0 = Math.atan2(yw, zAt(yw, r)), a = a0 + f.d / r; u = (x - JLE) / J.c; if (a > 1.45) on = false; tP.set(x, Math.sin(a) * (r + 0.004), f.sd * Math.cos(a) * (r + 0.004)); tN.set(0, Math.sin(a), f.sd * Math.cos(a)); }
    if (!on || (S.fil > 0.1 && d < S.fil * 0.3 * smooth(u, 0, 0.95) * (1 - smooth(u, 1.0, 1.32)))) { tufM.setMatrixAt(i, tM.makeScale(0, 0, 0)); return; }
    const s = wing && body ? sepAt(u, d, sep) : 0, p = i * 2.399, j = 0.06 + 1.5 * s, a = Math.sin(t * (9 + s * 6) + p) * 0.6 + Math.sin(t * 13.7 + p * 1.7) * 0.4, b = Math.sin(t * 7.3 + p * 2.1) * 0.5 + Math.cos(t * 11.9 + p) * 0.5; tD.set(1 - 1.15 * s, 0, 0); tD.addScaledVector(tN, 0.05 + s * (0.55 + 0.35 * b)); tD.z += a * j * 0.8; if (!f.w) tD.y += a * j * 0.5; tD.normalize(); tQ.setFromUnitVectors(X1, tD); tufM.setMatrixAt(i, tM.compose(tP, tQ, tS.set(0.085, 1, 1))); tufM.setColorAt(i, cT.copy(cW).lerp(cR, smooth(s, 0.15, 0.6)));
  }); tufM.instanceMatrix.needsUpdate = true; tufM.instanceColor.needsUpdate = true;
}

/* ---------- Rauch um das Modell ---------- */
const JST = makeStrands(JNT, 0.0075), JWK = [1, -1].map(() => makeWake(JNT, LOW ? 700 : 1500)); let jKey = '';
function buildJoint() {
  const k = [S.cfg, S.pos, S.fil].join(); if (k === jKey) return; jKey = k; const wing = S.cfg !== 'body', body = S.cfg !== 'wing', y0 = jy(); JBODY.visible = body; JWING.visible = wing; JFIL.visible = wing && body; JWING.position.y = y0; buildFillet(); const L = [], xs = Array.from({ length: 70 }, (_, i) => -3.6 + i * 7.4 / 69);
  if (body) for (const [r0, n, a0] of [[0.05, 12, 0], [0.2, 14, 0.2]]) for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU, sy = Math.sin(a), sz = Math.cos(a); if (wing && Math.abs(sy * J.r - y0) < 0.13) continue; L.push({ c: '#cfe3ff', a: 0.75, p: xs.map(x => { const r = Math.sqrt(r0 * r0 + rB(x) * rB(x)) + 0.015; return V(x, sy * r, sz * r); }) }); }
  if (wing) for (let i = 0; i < 9; i++) for (const sd of [1, -1]) for (const up of [true, false]) { const z = 0.68 + i * 0.15; if (body ? false : i > 9) continue; const h = x => { const u = (x - JLE) / J.c; return u < 0 ? Math.exp(u * 3.2) * (up ? 0.045 : -0.03) : u > 1 ? Math.exp((1 - u) * 2.2) * wY(1, up) - 0.05 * (1 - Math.exp((1 - u) * 1.2)) : wY(u, up) + (up ? 0.02 : -0.02) + 0.02 * (1 - u) * (up ? 1 : -0.3); }; const pt = xs.map(x => V(x, y0 + h(x), sd * z)); for (let q = 0; q < 3; q++) for (let j = 1; j < pt.length - 1; j++) pt[j].y = Math[up ? 'max' : 'min'](pt[j].y, (pt[j - 1].y + pt[j + 1].y) / 2); L.push({ c: up ? '#9fd0ff' : '#cfe3ff', a: 0.7, p: pt }); }
  if (wing && !body) for (let i = 0; i < 5; i++) for (const up of [true, false]) { const z = -0.45 + i * 0.22; L.push({ c: '#9fd0ff', a: 0.7, p: xs.map(x => { const u = (x - JLE) / J.c; return V(x, y0 + (u < 0 ? Math.exp(u * 3.2) * (up ? 0.045 : -0.03) : u > 1 ? Math.exp((1 - u) * 2.2) * wY(1, up) : wY(u, up) + (up ? 0.02 : -0.02)), z); }) }); }
  JST.set(L, 0.9, 0.8); shadows();
}
const JA = { d: arrow(CC.form, 0.022), i: arrow(CC.inter, 0.022) }; JNT.add(JA.d, JA.i); const JSC = 0.016, jq = { s: 0 };
function placeJoint(dt) {
  buildJoint(); drawArc(); const r = R.joint({ cfg: S.cfg, pos: S.pos, fil: S.fil, v: JV }); jq.s += (r.sep - jq.s) * (dt ? Math.min(1, dt * 3) : 1); drawTufts(jq.s); tufM.visible = S.tuft; JST.visible = S.smoke; const s = r.sep, y0 = jy(), a = 0.95 - 0.55 * s;
  JWK.forEach((w, i) => { const sd = i ? -1 : 1, x = JLE + (a + 0.1) * J.c, wd = 0.06 + 0.26 * s; w.set(V(x, y0 + 0.07 + wd * 0.3, sd * (zAt(y0, J.r) + wd * 0.45)), V((1 - a) * J.c, wd * 0.8, wd), 2.6, 0.034, 0.75, 0.9); w.str(S.smoke && s > 0.03 ? Math.min(1, 0.02 + s * 1.25) : 0); });
  const x = S.cfg === 'wing' ? JLE + J.c + 0.08 : JX + J.len + 0.08, y = S.cfg === 'wing' ? y0 : 0; JA.d.set(V(x, y, 0), X1, Math.max(0.05, (r.wing + r.body) * JSC)); JA.i.set(V(x + (r.wing + r.body) * JSC + 0.03, y, 0), X1, Math.max(0.03, r.inter * JSC)); JA.d.visible = S.force; JA.i.visible = S.force && r.inter > 0.1;
}
