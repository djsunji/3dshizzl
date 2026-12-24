// Kreisel mit zwei Ringen (Form wie in instrumente/), Pfeile, und der Kreisel auf dem Ständer (Ort bench).
const M = { brass: mStd('#c9a24a', { metalness: 1, roughness: 0.26 }), steel: mStd('#aeb6bf', { metalness: 1, roughness: 0.25 }), ring2: mStd('#b9c1c9', { metalness: 1, roughness: 0.22 }), rotor: mStd('#d5dbe1', { metalness: 1, roughness: 0.17 }), black: mStd('#1b1f25', { roughness: 0.6 }), mag: mStd(C.mag, { roughness: 0.4 }), dark: mStd('#2a2e34', { metalness: 0.5, roughness: 0.55 }) };
const _q = new T.Quaternion(), _a = V(0, 0, 0), _y = V(0, 1, 0);
// Runder Pfeil: o.set(Ort, Richtung, Länge)
function arrow(c, r, par) {
  const g = group(par), m = new T.MeshStandardMaterial({ color: lin(c), emissive: lin(c), emissiveIntensity: 0.5, roughness: 0.45 }), s = mesh(new T.CylinderGeometry(r, r, 1, 14).translate(0, 0.5, 0), m, g), h = mesh(new T.ConeGeometry(r * 2.7, r * 7, 20).translate(0, r * 3.5, 0), m, g); s.castShadow = h.castShadow = true;
  g.set3 = (o, d, L) => { g.visible = L > r * 2; if (!g.visible) return; g.position.copy(o); g.quaternion.setFromUnitVectors(_y, _a.copy(d).normalize()); const hl = Math.min(r * 7, L * 0.45), k = hl / (r * 7); h.scale.setScalar(k); h.position.y = L - hl; s.scale.y = L - hl * 0.9; g.tip = o.clone().addScaledVector(_a, L); }; g.mat = m; g.tip = V(0, 0, 0); return g;
}
function ringGeo(R, w, t, seg) { return new T.LatheGeometry([[R - t / 2, -w / 2], [R + t / 2, -w / 2], [R + t / 2, w / 2], [R - t / 2, w / 2], [R - t / 2, -w / 2]].map(p => new T.Vector2(p[0], p[1])), seg || 96); }
function rotorGeo(R, seg) { const P = [[0.001, -0.17], [0.12, -0.17], [0.12, -0.05], [0.42, -0.04], [0.43, -0.12], [0.55, -0.12], [0.56, -0.1], [0.56, 0.1], [0.55, 0.12], [0.43, 0.12], [0.42, 0.04], [0.12, 0.05], [0.12, 0.17], [0.001, 0.17]]; const g = new T.LatheGeometry(P.map(p => new T.Vector2(p[0] * R, p[1] * R)), seg || 72); g.rotateZ(-Math.PI / 2); return g; }
function bearing(parent, pos, axis, r, l) { const g = group(parent, pos); if (axis === 'x') g.rotation.z = Math.PI / 2; if (axis === 'z') g.rotation.x = Math.PI / 2; mesh(new T.CylinderGeometry(r, r, l, 20), M.brass, g); mesh(new T.CylinderGeometry(r * 0.55, r * 0.55, l * 1.25, 6), M.steel, g); return g; }
// root: fest am Gehäuse; outer dreht um root-y, inner um outer-z, Läuferachse = inner-x
function makeGyro(parent, R, o) {
  o = o || {}; const root = group(parent), outer = group(root), inner = group(outer), rotor = group(inner), sg = o.low ? 40 : 96;
  mesh(ringGeo(R, 0.09 * R, 0.07 * R, sg).rotateZ(Math.PI / 2), M.brass, outer); mesh(ringGeo(R * 0.8, 0.08 * R, 0.06 * R, sg), M.ring2, inner);
  for (const s of [1, -1]) { bearing(root, [0, s * R * 1.07, 0], 'y', 0.06 * R, 0.16 * R); bearing(outer, [0, 0, s * R * 0.86], 'z', 0.055 * R, 0.14 * R); bearing(inner, [s * R * 0.8, 0, 0], 'x', 0.05 * R, 0.1 * R); }
  mesh(new T.CylinderGeometry(0.03 * R, 0.03 * R, R * 1.6, 12), M.steel, inner, null, [0, 0, Math.PI / 2]); mesh(rotorGeo(R, o.low ? 36 : 72), M.rotor, rotor);
  for (let k = 0; k < 4; k++) { const a = k / 4 * TAU; mesh(new T.BoxGeometry(R * 0.245, R * 0.05, R * 0.1), k % 2 ? M.black : M.mag, rotor, [0, Math.cos(a) * R * 0.565, Math.sin(a) * R * 0.565], [a, 0, 0]); }
  root.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = !o.low; });
  return { root, outer, inner, rotor, R, w: 0,
    axis(aW) { root.updateWorldMatrix(true, false); root.getWorldQuaternion(_q); _a.copy(aW).applyQuaternion(_q.invert()).normalize(); inner.rotation.z = Math.asin(clamp(_a.y, -1, 1)); outer.rotation.y = Math.atan2(-_a.z, _a.x); },
    spin(dt, k) { this.w += (dt * 9 * (k === undefined ? 1 : k)); rotor.rotation.x = this.w; } };
}

/* ---------- Ständer ---------- */
const BEN = group(scene), RB = group(BEN); let BG = null;
{ const base = new T.LatheGeometry([[0.001, -3.45], [2.3, -3.45], [2.4, -3.35], [2.3, -3.15], [1.6, -3.05], [0.45, -2.9], [0.3, -2.4], [0.001, -2.4]].map(p => new T.Vector2(p[0], p[1])), 72);
  const foot = mesh(base, M.dark, BEN); foot.castShadow = foot.receiveShadow = true; mesh(new T.TorusGeometry(2.3, 0.04, 8, 72), M.brass, BEN, [0, -3.15, 0], [Math.PI / 2, 0, 0]);
  mesh(new T.SphereGeometry(0.34, 32, 20), M.brass, BEN, [0, -2.62, 0]); const fork = mesh(ringGeo(2.45, 0.2, 0.12, 80).rotateZ(Math.PI / 2), M.brass, RB); fork.castShadow = true;
  mesh(new T.CylinderGeometry(0.12, 0.16, 0.3, 20), M.brass, RB, [0, -2.55, 0]); BG = makeGyro(RB, 2.2); }
// Fahne an der Gabel zeigt, wie der Ständer steht
mesh(new T.BoxGeometry(0.5, 0.16, 0.05), M.dark, RB, [0.3, 2.58, 0]);
const FLOOR = mesh(new T.CircleGeometry(30, 72), new T.ShadowMaterial({ opacity: 0.22 }), BEN, [0, -3.45, 0], [-Math.PI / 2, 0, 0]); FLOOR.receiveShadow = true;
const bAx = arrow(C.mag, 0.055, BEN), bRef = arrow('#8c9cab', 0.035, BEN), bF = arrow(C.red, 0.085, BEN), bP = arrow(C.green, 0.07, BEN);
const bW = group(BEN); mesh(new T.CylinderGeometry(0.025, 0.025, 0.5, 8), M.steel, bW, [0, -0.25, 0]); mesh(new T.CylinderGeometry(0.2, 0.24, 0.42, 28), mStd(C.red, { roughness: 0.35, metalness: 0.2 }), bW, [0, -0.7, 0]).castShadow = true;
// Spur der Achsspitze
const TRN = 1201, trG = new T.BufferGeometry(), trP = new Float32Array(TRN * 3); trG.setAttribute('position', new T.BufferAttribute(trP, 3)); const TRL = new T.Line(trG, new T.LineBasicMaterial({ color: lin(C.mag), transparent: true, opacity: 0.9 })); TRL.frustumCulled = false; BEN.add(TRL);
// Drift- und Kippwinkel als Sektoren
const sect = (c, par) => { const m = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: lin(c), transparent: true, opacity: 0.42, side: T.DoubleSide, depthWrite: false })); m.frustumCulled = false; par.add(m); return m; };
function setSect(m, o, a, b, r) { const n = 40, P = []; const w = a.angleTo(b); m.visible = w > 0.012; if (!m.visible) return; const ax = V(0, 0, 0).crossVectors(a, b).normalize(); let q0 = a.clone().multiplyScalar(r).add(o); for (let i = 1; i <= n; i++) { const q1 = a.clone().applyAxisAngle(ax, w * i / n).multiplyScalar(r).add(o); P.push(o.x, o.y, o.z, q0.x, q0.y, q0.z, q1.x, q1.y, q1.z); q0 = q1; } m.geometry.dispose(); m.geometry = new T.BufferGeometry(); m.geometry.setAttribute('position', new T.Float32BufferAttribute(P, 3)); }
const bDr = sect(C.blue, BEN), bTo = sect(C.amber, BEN);
let BDAT = null, bK = ''; const bNow = { drift: 0, top: 0, a: [1, 0, 0], on: 0 };
function runBench(t, dt) {
  const k = S.rpm + S.push; if (k !== bK) { bK = k; BDAT = GYR.bench({ rpm: S.rpm, push: S.push }); } const u = clamp(t * 60, 0, BDAT.length - 1), i = Math.min(BDAT.length - 2, Math.floor(u)), a = GYR.norm(GYR.add(GYR.mul(BDAT[i], 1 - u + i), GYR.mul(BDAT[i + 1], u - i))), A = VA(a);
  const b = GYR.base(S.base, t); RB.rotation.order = 'YZX'; RB.rotation.set(b[2] * DEG, b[0] * DEG, b[1] * DEG); BG.axis(A); BG.spin(S.play ? dt : 0, S.rpm);
  bNow.a = a; bNow.top = Math.asin(clamp(a[1], -1, 1)) / DEG; bNow.drift = Math.atan2(a[2], a[0]) / DEG; const on = bNow.on = S.push && S.push !== 'real' ? smooth(t, 1.5, 1.7) * (1 - smooth(t, 14, 14.2)) : 0, O = V(0, 0, 0);
  bAx.set3(A.clone().multiplyScalar(-3.0), A, 6.0); bRef.set3(V(-3, 0, 0), V(1, 0, 0), 6.0); bRef.visible = A.x < 0.9995;
  const h = V(A.x, 0, A.z); if (h.lengthSq() < 1e-4) h.set(1, 0, 0); h.normalize(); setSect(bDr, O, V(1, 0, 0), h, 2.9); setSect(bTo, O, h, A, 2.9);
  bW.visible = S.push === 'end' && on > 0.02; const e = A.clone().multiplyScalar(1.86); bW.position.copy(e); bF.visible = bP.visible = false;
  if (on > 0.02) { const j = Math.min(BDAT.length - 1, i + 30), dv = VA(BDAT[j]).sub(VA(BDAT[i])); if (S.push === 'end') { bF.set3(e.clone().add(V(0, -1.0, 0)), V(0, -1, 0), 1.1); } else { const s = V(0, 1, 0).cross(A).normalize(); bF.set3(A.clone().multiplyScalar(2.2).addScaledVector(s, -0.1), s, 1.2); } if (dv.length() > 0.004) bP.set3(A.clone().multiplyScalar(2.95), dv, 1.25); }
  const n = Math.min(TRN, Math.floor(u) + 1); for (let q = 0; q < n; q++) { trP[q * 3] = BDAT[q][0] * 3.02; trP[q * 3 + 1] = BDAT[q][1] * 3.02; trP[q * 3 + 2] = BDAT[q][2] * 3.02; } trG.setDrawRange(0, n); trG.attributes.position.needsUpdate = true; TRL.visible = !!S.push;
}
