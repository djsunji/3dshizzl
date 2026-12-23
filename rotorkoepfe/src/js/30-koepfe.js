// Die fünf Rotorköpfe: ausgeschnitten aus den Vollmodellen des Repos (kopf-auszug.js) und hier Blatt für Blatt gestellt.
// Jeder Kopf bekommt je Blatt Schlagwinkel, Schwenkwinkel und Einstellwinkel und dazu die Stellung der Taumelscheibe. Alle Teile folgen über ihre echten Gelenke.
const HG = group(scene), KOPFE = {};
// tilt: Mast nach vorn geneigt; hub: Nabe im Modell; s: Grösse des Kopfs für die Kamera; L: Winkel zwischen Blatt und Steuerstange; arm: Hebelarm des Steuerhorns; ring: Radius der Stangenköpfe unten
const GEO = {
  h300: { hub: 2.658, tilt: 0, s: 0.5, L: 40 * DEG, arm: 0.095, ring: 0.13, rp: 'hinges' }, r44: { hub: 3.15, tilt: 0, s: 0.5, L: Math.atan2(0.205, 0.19), arm: 0.205, ring: 0.28 },
  h125: { hub: 3.14, tilt: -3 * DEG, s: 0.82, L: 0, arm: 0.215, ring: 0.3 }, h145: { hub: 3.33, tilt: 0, s: 0.85, L: 0.56, arm: 0.19, ring: 0.225 }, uh60: { hub: 3.51, tilt: -3 * DEG, s: 1.05, L: 0.42, arm: 0.245, ring: 0.31 },
};
const _Y3 = V(0, 1, 0), _p1 = V(0, 0, 0), _p2 = V(0, 0, 0), _p3 = V(0, 0, 0), _qa = new T.Quaternion(), _na = V(0, 0, 0);
/* ---------- Schnitt um den Kopf: alles ausserhalb eines Zylinders um den Mast fällt weg, die Schnittfläche der Blätter wird orange ---------- */
function cutPatch(M, U, k) {
  const seen = new Set(), innen = k === 'r44' ? 'length(vCw - uCC) > uCut - 0.012' : '!gl_FrontFacing';   // R44: die Flächen der Blätter sind andersherum gewickelt, dort nur der Rand
  M.root.traverse(o => { if (!o.isMesh) return; for (const m of [].concat(o.material)) { if (seen.has(m) || !(m.isMeshStandardMaterial || m.isMeshBasicMaterial)) continue; seen.add(m); const old = m.onBeforeCompile;
    m.onBeforeCompile = function (sh, r) { if (old) old.call(this, sh, r); Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCw;').replace('#include <project_vertex>', '#include <project_vertex>\n vCw = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCw; uniform float uCut; uniform vec3 uCC; uniform vec3 uCN;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n { vec3 q = vCw - uCC; if (length(q - uCN * dot(q, uCN)) > uCut) discard; }').replace('#include <output_fragment>', '#include <output_fragment>\n if (uCut < 50.0 && ' + (m.transparent ? 'false' : innen) + ') gl_FragColor = vec4(0.62, 0.16, 0.03, 1.0);'); };
    m.customProgramCacheKey = () => 'schnitt' + (k === 'r44') + (m.transparent ? 1 : 0) + (old ? old.toString().length : ''); m.needsUpdate = true; } });
  U.mats = seen;
}
const stab = (r, mat, n) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, 1, n || 14), mat); m.castShadow = true; m.raycast = () => {}; return m; };
const leg = (m, a, b, f0, f1) => { _p3.copy(b).sub(a); const L = _p3.length(); m.position.copy(a).addScaledVector(_p3, ((f0 || 0) + (f1 === undefined ? 1 : f1)) / 2); m.scale.y = L * ((f1 === undefined ? 1 : f1) - (f0 || 0)); m.quaternion.setFromUnitVectors(_Y3, _p3.normalize()); };
// Punkt a (im System von g) in das System von h
const von = (a, g, h, out) => h.worldToLocal(g.localToWorld(out.set(a[0], a[1], a[2])));
const hermite = (x, x0, x1, y1, m1) => { const w = x1 - x0, t = clamp((x - x0) / w, 0, 1); return t * t * (3 - 2 * t) * y1 + t * t * (t - 1) * m1 * w; };
/* Netz biegen und verdrehen: base = Ausgangspunkte im Blattsystem ab Mastmitte */
function biegen(m, x0, x1, xf, b, z, th, dir) {
  const p = m.geometry.attributes.position, B = m.userData.base, y1 = b * (x1 - xf), z1 = z * (x1 - xf);
  for (let i = 0; i < p.count; i++) {
    const x = B[i * 3], y = B[i * 3 + 1], q = B[i * 3 + 2], u = sst(x0, x1, x), a = th * u, c = Math.cos(a), s = Math.sin(a), Y = y * c - q * s, Z = y * s + q * c;
    p.setXYZ(i, x, Y + hermite(x, x0, x1, y1, b), Z + dir * hermite(x, x0, x1, z1, z));
  }
  p.needsUpdate = true; m.geometry.computeVertexNormals();
}
function makeKopf(k) {
  if (KOPFE[k]) return KOPFE[k];
  const M = window.KOPF[HD[k].id](T, { low: COARSE }), g = group(HG), kipp = group(g), K = M.K, U = { uCut: { value: 99 }, uCC: { value: V(0, 0, 0) }, uCN: { value: V(0, 1, 0) } }, o = { k, M, g, kipp, K, U, H: HD[k], G: GEO[k], body: [], rotor: [] };
  kipp.rotation.order = 'YZX'; kipp.add(M.ROOT);
  M.root.traverse(m => { if (m.isMesh && m.material.transparent && /^(Circle|Ring|Buffer)Geometry$/.test(m.geometry.type) && m.material.isMeshBasicMaterial && m.renderOrder >= 4) m.visible = false; });   // Unschärfescheiben: hier läuft alles in Zeitlupe
  for (const p of M.parts) (p.grp === 'rotor' || ['swashplate', 'pitch-links', 'swash-fixed', 'swash-rotating', 'push-pull-tubes', 'mast'].includes(p.id) ? o.rotor : o.body).push(p.g);
  // Gruppen von Blatt 1 für Achsen, Pfeile und Schilder: hub (dreht mit), flap, pitch, lag; der Ursprung liegt im Gelenk
  if (k === 'h300') { const c = K.BL.map(b => b.chains.find(q => q.lag.children.length) || b.chains[0]); o.ref = { hub: c[0].top, flap: c[0].flap, pitch: c[0].pitch, lag: c[0].lag, xf: 0.06, xl: 0.235, base: 0 };
    o.damp = K.BL.map(b => { const q = b.chains[0], par = q.top, a = stab(0.0195, M.MAT.dark, 16), r = stab(0.008, M.MAT.chrome, 10); par.add(a, r); return { q, a, r, par }; }); o.rotor.push(...[]); }
  if (k === 'r44') o.ref = { hub: K.hubTeeter, flap: K.grips[0].cone, pitch: K.grips[0].fea, lag: null, xf: 0.17, xl: 0.17 };
  if (k === 'h125') { const b = K.MOV.blades[0]; o.ref = { hub: b.star.parent, flap: b.chains[0].fl, pitch: b.chains[0].pi, lag: b.chains[0].fl, xf: 0.2, xl: 0.2 }; o.star = K.MOV.blades.map(q => { const m = q.star.children[0]; m.geometry = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); m.userData.base = Float32Array.from(m.geometry.attributes.position.array); m.frustumCulled = false; return m; }); }
  if (k === 'h145') { const b = K.SPIN.blades[0]; o.ref = { hub: b.spin, flap: b.flap, pitch: b.feather, lag: b.flap, xf: 0.34, xl: 0.34 };
    const mat = new T.MeshStandardMaterial({ color: lin('#e3c56a'), roughness: 0.55, side: T.DoubleSide }); o.neck = K.SPIN.necks.map(m => { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + 0.34); m.userData.base = Float32Array.from(p.array); m.material = mat; m.frustumCulled = false; return m; }); }
  if (k === 'uh60') { const b = K.SPIN.spin[0]; o.ref = { hub: b.spin, flap: b.flap, pitch: b.feather, lag: b.flap, xf: 0.381, xl: 0.381 }; }
  for (const L of [K.SPIN && [...K.SPIN.blades, ...K.SPIN.spin || [], ...K.SPIN.cuffs || [], ...K.SPIN.damp || []]]) if (L) for (const b of L) if (b && b.flap) b.flap.rotation.order = 'ZYX';
  if (k === 'h125') K.MOV.blades.forEach(b => b.chains.forEach(c => { c.fl.rotation.order = 'ZYX'; }));
  cutPatch(M, U, k); M.root.traverse(m => { if (m.isMesh) m.userData.cs = m.castShadow; });
  KOPFE[k] = o; stellen(o, ruhe(o.H)); return o;
}
const ruhe = H => ({ psi: 0.6, b: Array(H.N).fill(0), z: Array(H.N).fill(0), th: Array(H.N).fill(0.12), t0: 0.12, tc: 0, ts: 0, droop: 0 });
// Drehwinkel des Blatts i um die Hochachse des Modells
const rotOf = (H, psi, i) => H.dir > 0 ? psi + PI + i * TAU / H.N : PI - psi - i * TAU / H.N;
/* ---------- Kopf stellen. w: { psi, b[], z[], th[] (je Blatt, rad), t0, tc, ts (Taumelscheibe), droop 0…1 } ---------- */
function stellen(o, w) {
  const { K, H, G: g, k } = o, n = H.N, L = g.L, kk = g.arm / g.ring, a = -(w.tc * Math.cos(L) - w.ts * Math.sin(L)) * kk, b = H.dir * (w.tc * Math.sin(L) + w.ts * Math.cos(L)) * kk, dy = g.arm * Math.sin(w.t0 - 0.12), a0 = rotOf(H, w.psi, 0);
  _qa.setFromUnitVectors(_Y3, _na.set(-a, 1, -b).normalize());                                // Ebene der Taumelscheibe
  if (k === 'h300') {
    K.hub.rotation.y = a0; K.swRot.rotation.y = a0; K.swTilt.quaternion.copy(_qa); K.swSlide.position.y = 2.385 + dy;
    K.BL.forEach((B, i) => B.chains.forEach(c => { c.top.rotation.y = a0; c.flap.rotation.z = w.b[i]; c.pitch.rotation.x = w.th[i]; c.lag.rotation.y = -w.z[i]; }));
    K.blade.forEach(m => { m.morphTargetInfluences[0] = w.droop; }); upd(o);
    K.links.forEach((m, i) => { const A = i * TAU / 3 + 40 * DEG; von([Math.cos(A) * 0.13, 0.008, -Math.sin(A) * 0.13], K.swRot, m.parent, _p1); von([0.05, -0.012, -0.095], K.BL[i].chains[0].pitch, m.parent, _p2); m.position.copy(_p1); const d = _p2.clone().sub(_p1), l = d.length(); m.quaternion.setFromUnitVectors(_Y3, d.multiplyScalar(1 / l)); m.children[0].scale.y = l; m.children[0].position.y = l / 2; m.children[2].position.y = l; });
    o.damp.forEach(d => { von([0.055, 0, 0.083], d.q.pitch, d.par, _p1); von([0.075, 0, 0.062], d.q.lag, d.par, _p2); leg(d.a, _p1, _p2, 0, 0.62); leg(d.r, _p1, _p2, 0.5, 1); });
  } else if (k === 'r44') {
    const te = (w.b[0] - w.b[1]) / 2, co = (w.b[0] + w.b[1]) / 2; [K.mastSpin, K.hubSpin, K.bladeSpin].forEach(x => { x.rotation.y = a0; }); K.hubTeeter.rotation.z = K.bladeTeeter.rotation.z = te;
    [K.grips, K.blades].forEach(A => A.forEach((c, i) => { c.cone.rotation.z = co; c.fea.rotation.x = w.th[i]; }));
    K.swStat.position.y = K.SWY + dy; K.swStat.quaternion.copy(_qa); K.swStat.spin.rotation.y = a0; upd(o);
    K.links.forEach((m, i) => { const s = i ? -1 : 1, h = K.grips[i].horn; von([s * 0.19, 0.014, s * -0.205], K.swStat.spin, m.parent, _p1); von([h.x, h.y, h.z], K.grips[i].fea, m.parent, _p2); leg(m, _p1, _p2); });
    K.tubes.forEach((m, i) => { const q = K.TUBEP[i]; von([q[0], -0.018, q[1]], K.swStat, m.parent, _p2); _p1.set(q[0], K.tubeY + _p2.y - K.SWY, q[1]); leg(m, _p1, _p2); });
  } else if (k === 'h125') {
    const Mo = K.MOV; Mo.main.forEach(x => { x.rotation.y = -w.psi; }); Mo.blades.forEach((B, i) => { B.chains.forEach(c => { c.fl.rotation.z = w.b[i]; c.fl.rotation.y = w.z[i]; c.pi.rotation.x = -w.th[i]; }); B.mesh.morphTargetInfluences[0] = w.droop; biegen(o.star[i], 0.10, 0.66, 0.2, w.b[i], 0, 0, 1); });
    [Mo.swN, Mo.swR].forEach(x => { x.position.set(0, K.SWY + dy, 0); }); const LL = K.HAZ, c1 = Math.cos(LL), s1 = Math.sin(LL), q = K.HORN.z / K.SWR; _qa.setFromUnitVectors(_Y3, _na.set((w.tc * c1 - w.ts * s1) * q, 1, (w.tc * s1 + w.ts * c1) * q).normalize()); [Mo.swN, Mo.swR].forEach(x => x.quaternion.copy(_qa)); Mo.swSpin.rotation.y = -w.psi; upd(o);
    Mo.links.forEach((m, i) => { const A = PI - i * TAU / 3, x = Math.cos(LL) * K.SWR, z = Math.sin(LL) * K.SWR; _p1.set(x, 0.012, z).applyAxisAngle(_Y3, A); von([_p1.x, _p1.y, _p1.z], Mo.swSpin, m.parent, _p1); von([K.HORN.x, -0.02, K.HORN.z], Mo.blades[i].chains[1].pi, m.parent, _p2); leg(m, _p1, _p2); });
  } else {
    const P = K.SPIN, uh = k === 'uh60'; [P.hub, P.cap, P.bif].forEach(x => { if (x) x.rotation.y = a0; }); P.rs.rotation.y = uh ? a0 : a0 + 0.56; K.SW.tilt.position.y = K.SW.y + dy; K.SW.tilt.quaternion.copy(_qa);
    for (let i = 0; i < n; i++) for (const A of [P.blades, uh ? P.spin : P.cuffs, uh ? null : P.damp]) if (A) { const c = A[i]; c.spin.rotation.y = rotOf(H, w.psi, i); c.flap.rotation.z = w.b[i]; c.flap.rotation.y = -w.z[i]; c.feather.rotation.x = w.th[i]; }
    if (o.neck) o.neck.forEach((m, i) => biegen(m, 0.26, 1.18, 0.34, w.b[i], w.z[i], w.th[i], 1)); upd(o);
    for (let i = 0; i < n; i++) {
      const l = P.links[i], A = i * TAU / n + (uh ? 0.42 : 0), par = l[0].parent, r = g.ring; von([Math.cos(A) * r, uh ? 0.03 : 0.023, -Math.sin(A) * r], P.rs, par, _p1); if (uh) von([K.HORN.x, K.HORN.y, K.HORN.z], P.spin[i].feather, par, _p2); else von([0.02, -0.03, -0.19], P.cuffs[i].feather, par, _p2); leg(l[0], _p1, _p2); l[1].position.copy(_p1); l[2].position.copy(_p2);
      if (uh) { const D = P.damp[i], q = D[0].parent; von([0.17, 0, 0.33], P.blades[i].spin, q, _p1); von([0.30, 0.02, 0.09], P.spin[i].flap, q, _p2); leg(D[0], _p1, _p2, 0.04, 0.62); leg(D[1], _p1, _p2, 0.5, 1); D[2].position.copy(_p1); D[3].position.copy(_p2); }
    }
  }
}
function upd(o) { o.g.updateWorldMatrix(true, false); for (const x of o.rotor) x.updateWorldMatrix(true, true); }
/* Nabe und Wellenrichtung in der Welt */
const nabe = (o, out) => { o.M.ROOT.updateWorldMatrix(true, false); return o.M.ROOT.localToWorld(out.set(0, o.G.hub, 0)); };
const welle = (o, out) => { o.M.ROOT.updateWorldMatrix(true, false); return out.set(-Math.sin(o.G.tilt), Math.cos(o.G.tilt), 0).transformDirection(o.M.ROOT.matrixWorld); };
function schneiden(o, r) { o.U.uCut.value = r || 99; if (r) { nabe(o, o.U.uCC.value); welle(o, o.U.uCN.value); } const c = !!r; if (o._c !== c) { o._c = c; o.M.root.traverse(m => { if (m.isMesh) m.castShadow = c ? false : m.userData.cs; }); } }
function nurKopf(o, on) { if (o._nk === on) return; o._nk = on; o.body.forEach(g => { g.visible = !on; }); }
/* Kopf offen: ohne Schwingungstilger (H125), ohne Haube und mit durchsichtiger Steuertüte (H145), damit Stern und Blatthals zu sehen sind */
function durchsicht(o, on) {
  if (o._ds === on) return; o._ds = on; if (o.k === 'h125') o.M.byId['vibration-absorber'].g.visible = !on;
  if (o.k === 'h145') { const m = o.M.MAT.cuff; m.transparent = on; m.opacity = on ? 0.22 : 1; m.depthWrite = !on; m.needsUpdate = true; o.K.SPIN.cap.visible = !on; }
}
