// Gegenstände im Bild: Dejans E195-E2, nach Bildschirmgrösse vergrössert, mit Schatten und Fahrwerk; ihr blauer Geist auf der Höhe, die der
// Höhenmesser zeigt; die Piste; die Bahnen (wahr rot oder grün, angezeigt blau gestrichelt).
const OWN = group(scene); OWN.rotation.order = 'YXZ'; const BODY = group(OWN); let E195 = null, OWNL = 0.0415, MGP = [], NGR = 0;
const headRot = t => (90 - t) * DEG;
(function makeOwn() {
  try {
    E195 = window.makeE195(T, renderer); const r = E195.ROOT; { const l = []; r.traverse(o => { if (o.isPointLight) l.push(o); }); l.forEach(o => o.parent.remove(o)); }   // das Kabinenlicht würde kilometerweit in den Wald leuchten
   
    r.traverse(o => { if (o.isSprite || o.userData && o.userData.kind) o.visible = false; if (o.isMesh) { o.castShadow = o.receiveShadow = false; for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (!m._e) { m._e = 1; if (m.envMapIntensity !== undefined) m.envMapIntensity *= 0.45; } } });
    r.scale.setScalar(0.001); r.position.set(-0.0007, 0, 0); BODY.add(r); MGP = E195.gearM.map(m => m.grp.position.clone());
  } catch (e) { console.error('E195', e); mesh(new T.CylinderGeometry(0.0015, 0.0015, 0.036, 12), mStd('#f2f4f7'), BODY, [0, 0.003, 0], [0, 0, Math.PI / 2]); mesh(new T.BoxGeometry(0.005, 0.0004, 0.034), mStd('#f2f4f7'), BODY, [0, 0.0025, 0]); }
})();
let cfgK = '';
function setCfg(gear, flap) {
  if (!E195) return; const k = gear.toFixed(2) + flap.toFixed(2); if (k === cfgK) return; cfgK = k; const g = gear;
  for (const u of E195.surfs) { let a = 0; if (u.type === 'flap') a = u.sd * 37 * flap; else if (u.type === 'slat') a = -u.sd * 25 * flap; else continue; u.piv.quaternion.setFromAxisAngle(u.axis, a * DEG); }
  E195.gearN.grp.rotation.z = (1 - g) * 92 * DEG; E195.gearM.forEach((m, i) => { m.grp.rotation.x = m.sd * (1 - g) * 88 * DEG; m.grp.position.set(MGP[i].x, MGP[i].y - (1 - g) * 0.04, MGP[i].z - m.sd * (1 - g) * 0.6); });
  for (const b of E195.braces) if (b && b.m) b.m.visible = g > 0.55; else if (b && b.isObject3D) b.visible = g > 0.55; E195.G.gear.visible = g > 0.01;
}
const SHADOW = (() => {
  const K = canvasTex(128, 128), g = K.g; g.filter = 'blur(2px)'; g.fillStyle = '#000'; g.fillRect(8, 59, 112, 10); g.beginPath(); g.moveTo(78, 62); g.lineTo(46, 6); g.lineTo(38, 6); g.lineTo(50, 64); g.lineTo(38, 122); g.lineTo(46, 122); g.lineTo(78, 66); g.fill(); g.fillRect(10, 44, 9, 40); K.t.needsUpdate = true;
  const geo = new T.PlaneGeometry(0.044, 0.04); geo.rotateX(-Math.PI / 2); const m = mesh(geo, new T.MeshBasicMaterial({ map: K.t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, color: '#0b1a12' }), scene); m.renderOrder = 2;
  return { update(hdg) { const p = OWN.position, a = p.y - hAt(p.x, p.z), t = Math.max(0, a) / SUN.y, x = p.x - SUN.x * t, z = p.z - SUN.z * t, o = 0.5 * (1 - sstep(0.15, 0.7, a)); m.visible = OWN.visible && o > 0.01; if (!m.visible) return; m.position.set(x, hAt(x, z) + 0.001, z); m.rotation.y = headRot(hdg); m.scale.setScalar(OWN.scale.x); m.material.opacity = o; } };
})();

// Der Geist: dasselbe Flugzeug, durchscheinend blau, auf der angezeigten Höhe
const GHOST = group(scene), GH_M = new T.ShaderMaterial({ uniforms: { uC: { value: new T.Color('#2f8dff') } }, transparent: true, depthWrite: false, vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * normal; vV = -p.xyz; gl_Position = projectionMatrix * p; }', fragmentShader: 'uniform vec3 uC; varying vec3 vN; varying vec3 vV; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(uC * (0.75 + 0.4 * f), 0.16 + 0.55 * f * f); }' });
GHOST.rotation.order = 'YXZ'; if (E195) { E195.ROOT.updateMatrixWorld(true); const g = BODY.clone(true), del = []; g.traverse(o => { if (o.isMesh) { o.material = GH_M; o.renderOrder = 6; } else if (o.isSprite || o.isLight || o.isPoints || o.isLine) del.push(o); }); del.forEach(o => o.parent && o.parent.remove(o)); GHOST.add(g); }

/* ---------- Piste: geräumter Asphalt mit Schneeresten, Zeichen und Lichter ---------- */
(function runway() {
  const w = 0.045, L = PR.rwy + 0.1, K = canvasTex(64, 4096), g = K.g, R = rng(5), y = m => (m + 0.1) / L * 4096; g.fillStyle = '#4a4c52'; g.fillRect(0, 0, 64, 4096);
  for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '235,240,248' : '30,32,38'},${R() * 0.12})`; g.fillRect(R() * 64, R() * 4096, 4 + R() * 26, 10 + R() * 160); }
  g.fillStyle = '#f4f6fa'; for (let m = 0.12; m < PR.rwy - 0.15; m += 0.06) g.fillRect(31, y(m), 2, 0.03 / L * 4096);
  for (const [m0, d] of [[0.006, 1], [PR.rwy - 0.036, 1]]) for (let i = 0; i < 12; i++) g.fillRect(6 + i * 4.5 + (i > 5 ? 2 : 0), y(m0), 2.6, 0.03 / L * 4096);
  for (const m of [0.4, PR.rwy - 0.46]) for (const x of [12, 44]) g.fillRect(x, y(m), 9, 0.06 / L * 4096);
  g.save(); g.translate(32, y(0.05)); g.scale(1, 0.02 / L * 4096 / 40 * 64 / 45 * 1.4); g.rotate(Math.PI); g.font = '700 34px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('28', 0, -10); g.restore(); K.t.needsUpdate = true;
  const n = 60, pos = [], uv = [], I = []; for (let i = 0; i <= n; i++) { const m = -0.1 + L * i / n, x = -R0.x * m, z = -R0.z * m; for (const k of [-1, 1]) { const px = x + RS.x * w / 2 * k, pz = z + RS.z * w / 2 * k; pos.push(px, Y(PR.el) + 0.0022, pz); uv.push(k < 0 ? 1 : 0, 1 - i / n); } if (i) { const q = i * 2; I.push(q - 2, q, q - 1, q - 1, q, q + 1); } }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(I);
  const m = mesh(geo, new T.MeshBasicMaterial({ map: K.t, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -8 }), scene); m.renderOrder = 1;
})();
const LIGHT = (() => {
  const P = [], C = [], add = (s, l, c) => { const x = R0.x * s + RS.x * l, z = R0.z * s + RS.z * l; P.push(x, Math.max(hAt(x, z), Y(PR.el)) + 0.003, z); C.push(...new T.Color(c).toArray()); }, W = '#fff0cf';
  for (let d = 0.03; d <= 0.72; d += 0.03) for (const l of [-0.0015, 0, 0.0015]) add(d, l, W); for (let l = -0.02; l <= 0.0201; l += 0.004) add(0.3, l, W);
  for (let l = -0.022; l <= 0.0221; l += 0.0034) { add(0, l, '#29ff7a'); add(-PR.rwy, l, '#ff3b30'); } for (let d = -0.06; d > -PR.rwy; d -= 0.06) for (const k of [-1, 1]) add(d, k * 0.0235, d < -PR.rwy + 0.6 ? '#ffd060' : W); for (let i = 0; i < 4; i++) add(-0.3, -0.036 - i * 0.009, i < 2 ? '#ff3b30' : '#ffffff');
  const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(P, 3)); b.setAttribute('aC', new T.Float32BufferAttribute(C, 3));
  const m = new T.Points(b, new T.ShaderMaterial({ uniforms: { uS: { value: 5 } }, transparent: true, depthWrite: false, vertexShader: 'attribute vec3 aC; varying vec3 vC; varying float vA; uniform float uS; void main(){ vC = aC; vec4 p = modelViewMatrix * vec4(position, 1.0); vA = 1.0 - smoothstep(8.0, 22.0, -p.z); gl_Position = projectionMatrix * p; gl_PointSize = clamp(uS * 1.1 / max(-p.z, 0.02), uS * 0.4, uS * 1.8); }', fragmentShader: 'varying vec3 vC; varying float vA; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.0, r); gl_FragColor = vec4(mix(vC, vec3(1.0), smoothstep(0.5, 0.0, r) * 0.7), a * vA); }' })); m.frustumCulled = false; m.renderOrder = 8; scene.add(m); return m;
})();

/* ---------- Bahnen ---------- */
const BLU = '#2f8dff', RED = '#ff3b4a', GRN = '#1fbf68', AMB = '#f2a516', VIO = '#8b5cf6', WHT = '#ffffff', INK = '#22324a';
const TRUEL = tubes(3.6), INDL = tubes(2.4), CURT = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.26, side: T.DoubleSide, depthWrite: false })), DROP = tubes(2); CURT.frustumCulled = false; TRUEL.renderOrder = 6; INDL.renderOrder = 6; CURT.renderOrder = 4; DROP.renderOrder = 7; scene.add(TRUEL, INDL, CURT, DROP);
// Farbe nach dem Abstand zum höchsten Boden: grün wie geplant, gelb knapp, rot zu nah
const mocAt = s => s > PR.ifx ? 984 : s > PR.faf ? 492 : 246;
const clrCol = (ft, s) => { if (s < 2.45) return ft >= Math.min(PR.mda, gpAlt(Math.max(0, s))) - 45 ? GRN : AMB; const c = ft - topAt(s), m = mocAt(s); return c >= m - 12 ? GRN : c >= m * 0.45 ? AMB : RED; };
flHooks.push(R => {
  const L = [], pos = [], col = [], I = [], P2 = []; let cur = null, last = ''; const c0 = new T.Color();
  for (let i = 0; i < R.X.length; i += 6) {
    const v = V(R.X[i], Math.max(Y(R.FT[i]), Y(PR.el) + 0.004), R.Z[i]), c = R.S[i] < -0.2 ? GRN : clrCol(R.FT[i], R.S[i]); if (c !== last) { if (cur) cur.p.push(v); cur = { p: [], c }; L.push(cur); last = c; } cur.p.push(v); if (R.S[i] > 0 || S.end === 'ga') P2.push(V(v.x, Y(R.IND[i]), v.z));
    c0.set(c); const n = pos.length / 3; pos.push(v.x, v.y, v.z, v.x, Math.max(v.y, Y(R.IND[i])), v.z); col.push(c0.r, c0.g, c0.b, c0.r, c0.g, c0.b); if (n) I.push(n - 2, n - 1, n, n, n - 1, n + 1);
  }
  tubeGeo(L.filter(l => l.p.length > 1), TRUEL.geometry); tubeGeo([{ p: P2, c: BLU, dash: 90 }], INDL.geometry); const g = CURT.geometry; g.dispose(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(I);
});
// Lot vom Flugzeug auf den Boden
let dropK = ''; function drawDrop() { const a = S.ac; DROP.visible = !follows(S.view) && S.view !== 'col' && a.ft - a.g > 60; if (!DROP.visible) return; const k = a.x.toFixed(2) + a.z.toFixed(2) + (a.ft | 0); if (k === dropK) return; dropK = k; tubeGeo([{ p: seg(V(a.x, Y(a.ft), a.z), V(a.x, Y(a.g), a.z), 8), c: INK, a: 0.75 }], DROP.geometry); }
