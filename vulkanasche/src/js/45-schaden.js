// Schäden aus der Nähe: Dejans LEAP-1A aufgeschnitten (Asche schmilzt in der Brennkammer und erstarrt als Glas auf dem Leitrad der
// Hochdruckturbine), ein aufgeschnittenes Staurohr mit Fahrtmesser und die zerkratzte Frontscheibe im Endanflug bei Nacht.
const DMGG = new T.Group(); scene.add(DMGG); DMGG.visible = false;
const PT = { engine: new T.Group(), pitot: new T.Group(), glass: new T.Group() }; Object.values(PT).forEach(g => DMGG.add(g));
const DBG0 = new T.Mesh(new T.SphereGeometry(60, 32, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() } }, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 a, b; varying vec3 vP; void main(){ gl_FragColor = vec4(mix(b, a, smoothstep(-0.5, 0.7, normalize(vP).y)), 1.0);\n#include <encodings_fragment>\n}' }));
DBG0.renderOrder = -10; DMGG.add(DBG0); themeHooks.push(d => { DBG0.material.uniforms.a.value.copy(lin(d ? '#1a2942' : '#e9f0f8')); DBG0.material.uniforms.b.value.copy(lin(d ? '#0a1222' : '#b9c6d6')); });

/* ================= Triebwerk ================= */
let LEAP = null, DE = VA.E0(), GLASSI = null, FLOWP = null, SHARD = null;
const hotMats = [], CUTP = [new T.Plane(V(0, 0, -1), 0), new T.Plane(V(0, -1, 0), 0)];
// Kernstrom: Achse s → [innen, aussen]
const DUCT = [[-0.75, 0.05, 0.42], [-0.1, 0.27, 0.45], [0.35, 0.35, 0.44], [0.7, 0.368, 0.428], [0.92, 0.255, 0.33], [1.085, 0.108, 0.24], [1.38, 0.153, 0.22], [1.78, 0.187, 0.204], [1.93, 0.19, 0.275], [2.03, 0.2, 0.27], [2.08, 0.226, 0.254], [2.24, 0.222, 0.266], [2.44, 0.352, 0.394], [2.76, 0.424, 0.497], [3.03, 0.465, 0.575], [3.2, 0.44, 0.555], [3.62, 0.27, 0.40], [4.4, 0.05, 0.38]];
const BYP = [[-0.75, 0.42, 0.9], [-0.1, 0.45, 0.97], [0.36, 0.46, 0.98], [0.85, 0.59, 0.98], [1.5, 0.675, 0.98], [2.45, 0.7, 0.94], [3.0, 0.65, 0.92], [4.4, 0.55, 0.9]];
const ductR = (D, s, u) => { let i = 1; while (i < D.length - 1 && D[i][0] < s) i++; const a = D[i - 1], b = D[i], k = clamp((s - a[0]) / (b[0] - a[0]), 0, 1); return lerp(lerp(a[1], b[1], k), lerp(a[2], b[2], k), u); };
function buildEngine() {
  if (LEAP) return; LEAP = window.buildLEAP1A(Math.min(2, devicePixelRatio || 1)); PT.engine.add(LEAP.root); LEAP.byId.pylon.g.visible = false; ['agb', 'start', 'eec', 'oil', 'fuel', 'acc', 'sens', 'fire', 'mounts', 'bleed', 'ign'].forEach(id => { LEAP.byId[id].g.visible = false; });
  LEAP.comps.forEach(c => c.mats.forEach(m => { if (m.userData.clip) { m.clippingPlanes = CUTP; m.clipIntersection = true; } if (c.id === 'comb' || c.id === 'hpt') hotMats.push(m); }));
  LEAP.byId.hpt.mats[1].clippingPlanes = null; LEAP.byId.hpt.mats[1].color.copy(lin('#aeb6c0'));   // hellgrau und die Leiträder bleiben ganz: auf ihnen sitzt das Glas
  LEAP.getFlame().clippingPlanes = CUTP; LEAP.getFlame().clipIntersection = true;
  // Glas auf den 38 Leitschaufeln: unregelmässige Klumpen, die mit der Ablagerung wachsen
  const g0 = new T.SphereGeometry(1, 26, 18), p = g0.attributes.position, h3 = (x, y, z) => Math.sin(x * 5.1 + y * 3.3) * Math.sin(y * 6.7 + z * 4.1) * Math.sin(z * 5.9 + x * 2.7); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.34 * h3(x, y, z) + 0.10 * h3(x * 2.2, y * 2.2, z * 2.2); p.setXYZ(i, x * k, y * k, z * k); } g0.computeVertexNormals();
  GLASSI = new T.InstancedMesh(g0, new T.MeshPhysicalMaterial({ color: lin('#3b281a'), roughness: 0.16, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08, emissive: lin('#ff6a1c'), emissiveIntensity: 0 }), 38 * 3); GLASSI.frustumCulled = false; PT.engine.add(GLASSI);
  // Ascheteilchen im Kernstrom (im Ausschnitt sichtbar) und im Nebenstrom
  const N = 1500, r = rng(12), P = []; for (let i = 0; i < N; i++) P.push({ s: -0.75 + r() * 5.1, u: 0.06 + r() * 0.88, a: r() * Math.PI / 2, by: i % 3 === 0, st: r(), sp: 0.85 + r() * 0.3 });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('col', new T.BufferAttribute(new Float32Array(N * 4), 4).setUsage(T.DynamicDrawUsage));
  const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uS: { value: 1 } }, vertexShader: 'attribute vec4 col; varying vec4 vC; uniform float uS; void main(){ vC = col; vec4 m = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = clamp((col.r > 1.0 ? 1.7 : 1.0) * uS / -m.z, 1.5, 16.0); }', fragmentShader: 'varying vec4 vC; void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.22, d) * vC.a; if (a < 0.01) discard; gl_FragColor = linearToOutputTexel(vec4(min(vC.rgb, vec3(1.0)), a)); }' })); m.frustumCulled = false; m.renderOrder = 5; PT.engine.add(m); FLOWP = { N, P, m };
  // Splitter, wenn das Glas nach dem Abstellen abplatzt
  SHARD = new T.InstancedMesh(new T.TetrahedronGeometry(0.0045), new T.MeshStandardMaterial({ color: lin('#5a4130'), roughness: 0.15 }), 90); SHARD.frustumCulled = false; SHARD.userData.P = Array.from({ length: 90 }, () => ({ s: 2.1 + r() * 2, a: r() * Math.PI / 2, u: r(), r: r() * 6 })); PT.engine.add(SHARD);
}
const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _s = new T.Vector3(), _p = new T.Vector3();
let a1 = 0, a2 = 0;
function placeEngine(now, dt) {
  buildEngine(); const run = S.play ? dt * S.k : 0, w = now / 1000;
  DE.lit = S.lit; for (let q = run * 2; q > 0; q -= 0.25) VA.engStep(DE, S.thr, S.ash ? 1 : 0, Math.min(q, 0.25), false);
  if (DE.lit && DE.sm < 0) { S.lit = false; DE.lit = false; DE.out = true; syncUi(); }
  a1 -= run * (0.4 + DE.n1 * 4.5); a2 -= run * (0.6 + DE.n1 * 7); LEAP.comps.forEach(c => { if (c.spool) c.rot.rotation.x = c.spool === 1 ? a1 : a2; }); LEAP.SPIN.forEach(o => { o.g.rotation.x = o.spool === 1 ? a1 : a2; });
  LEAP.getFlame().opacity = DE.lit ? (0.35 + 0.5 * DE.n1) * (0.9 + 0.1 * Math.sin(w * 31)) : 0;
  const hot = DE.lit ? smooth(DE.t4, 700, 1500) : 0; hotMats.forEach(m => { m.emissive.setRGB(1, 0.22, 0.03); m.emissiveIntensity = hot * 0.32; });
  const g = clamp(DE.g, 0, 1), r = rng(77); GLASSI.material.emissiveIntensity = DE.lit ? 0.15 + 1.1 * smooth(DE.t4, 950, 1450) : 0; GLASSI.visible = g > 0.01;
  for (let i = 0; i < 38 * 3; i++) { const v = Math.floor(i / 3), j = i % 3, a = -(v / 38) * TAU, rr1 = 0.2315 + j * 0.0088, k = Math.sqrt(g) * (0.65 + 0.7 * r()), s0 = 2.083 + r() * 0.004 - k * 0.003; _p.set(s0, rr1 * Math.cos(a + 0.012), rr1 * Math.sin(a + 0.012)); _e.set(a + r() * 0.4, r() * 0.5, r() * 0.5); _s.set(0.0125 * k, 0.0062 * (0.55 + 0.6 * k), 0.0135 * k); _m.compose(_p, _q.setFromEuler(_e), _s); GLASSI.setMatrixAt(i, _m); } GLASSI.instanceMatrix.needsUpdate = true;
  const F = FLOWP, pa = F.m.geometry.attributes.position, ca = F.m.geometry.attributes.col, melt = DE.lit && DE.t4 > VA.MELT, spd = 0.35 + DE.n1 * 0.75; F.m.material.uniforms.uS.value = renderer.getPixelRatio() * stage.clientHeight * 0.0085; F.m.visible = S.ash;
  F.P.forEach((p, i) => { p.s += run * spd * p.sp * (p.by ? 1.2 : 1); if (p.s > 4.35) { p.s = -0.75; p.st = (p.st * 7.13 + 0.37) % 1; }
    const R = ductR(p.by ? BYP : DUCT, p.s, p.u), a = p.a; pa.setXYZ(i, p.s, R * Math.cos(a), R * Math.sin(a));
    let c = [0.30, 0.25, 0.20, 0.85]; if (!p.by) { const mk = melt ? smooth(p.s, 1.9, 1.97) : 0, cool = smooth(p.s, 2.3, 3.3); if (mk > 0) c = [lerp(0.3, 1.6, mk) * (1 - 0.5 * cool), lerp(0.25, 0.55, mk) * (1 - 0.75 * cool), lerp(0.2, 0.08, mk), 0.95]; if (melt && p.s > 2.085 && p.st < 0.6) c[3] = 0; }
    ca.setXYZW(i, c[0], c[1], c[2], c[3] * smooth(p.s, -0.75, -0.55) * (1 - smooth(p.s, 4.0, 4.35))); }); pa.needsUpdate = ca.needsUpdate = true;
  SHARD.visible = !DE.lit && DE.g > 0.23; if (SHARD.visible) { SHARD.userData.P.forEach((p, i) => { p.s += run * 0.7; if (p.s > 4.3) p.s = 2.09; const R = ductR(DUCT, p.s, p.u); _p.set(p.s, R * Math.cos(p.a), R * Math.sin(p.a)); _e.set(p.r + w * 4, p.r * 2 + w * 3, 0); _m.compose(_p, _q.setFromEuler(_e), _s.set(1, 1.6, 0.7)); SHARD.setMatrixAt(i, _m); }); SHARD.instanceMatrix.needsUpdate = true; }
}
const inPart = p => S.scene === 'dmg' && S.part === p;
[['Combustor', '#f08a24', V(1.95, 0.30, 0.02)], ['Turbine guide vanes', '#e0364b', V(2.095, 0.262, 0.0)], ['Compressor', '#39a9b4', V(1.4, 0.235, 0)], ['Fan', '#2f7de1', V(0.05, 0.95, 0.05)]].forEach(([n, c, p], i) => label('tag', n, c, () => p, () => inPart('engine') && (i !== 3 || S.view === 'cut'), i + 1));

/* ================= Staurohr und Fahrtmesser ================= */
let PIT = null;
const PF = { t: 0, ft: 30000, ft0: 30000, ias: 270 };
function pitotAlt(t) { t %= 44; return 30000 + (t < 6 ? 0 : t < 20 ? (t - 6) / 14 * 5000 : t < 26 ? 5000 : t < 40 ? 5000 - (t - 26) / 14 * 5000 : 0); }
function buildPitot() {
  if (PIT) return; const G = PT.pitot, half = (pts, m, seg) => { const g = new T.LatheGeometry(pts.map(p => new T.Vector2(p[1], p[0])), seg || 48, Math.PI / 2, Math.PI); g.rotateZ(-Math.PI / 2); const o = new T.Mesh(g, m); G.add(o); return o; };
  const steel = mStd('#c3cad2', { metalness: 0.95, roughness: 0.24, side: T.DoubleSide, envMapIntensity: 1.2 }), cut = mStd('#c8622f', { roughness: 0.6, metalness: 0.1, side: T.DoubleSide }), cop = mStd('#c27a48', { metalness: 1, roughness: 0.3 });
  // Rohr entlang x, Öffnung vorn bei x = 1.2; hintere Hälfte stehen gelassen, Schnittflächen orange
  half([[1.2, 0.085], [1.19, 0.115], [1.1, 0.15], [0.9, 0.17], [-0.9, 0.17]], steel); half([[1.2, 0.085], [0.6, 0.085], [0.5, 0.06], [-0.9, 0.06]], steel);
  const sh = new T.Shape(); [[1.2, 0.085], [1.19, 0.115], [1.1, 0.15], [0.9, 0.17], [-0.9, 0.17], [-0.9, 0.06], [0.5, 0.06], [0.6, 0.085]].forEach((p, i) => i ? sh.lineTo(p[0], p[1]) : sh.moveTo(p[0], p[1])); const cg = new T.ShapeGeometry(sh);
  const c1 = new T.Mesh(cg, cut); c1.position.z = 0.0005; G.add(c1);
  // untere Schnittfläche mit Ablaufbohrung bei x = 0.72
  [[[1.2, -0.085], [1.19, -0.115], [1.1, -0.15], [0.9, -0.17], [0.76, -0.17], [0.76, -0.085]], [[0.68, -0.085], [0.68, -0.17], [-0.9, -0.17], [-0.9, -0.06], [0.5, -0.06], [0.6, -0.085]]].forEach(L => { const s = new T.Shape(); L.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); const m = new T.Mesh(new T.ShapeGeometry(s), cut); m.position.z = 0.0005; G.add(m); });
  for (let i = 0; i < 9; i++) [1, -1].forEach(sd => { const m = new T.Mesh(new T.CircleGeometry(0.014, 16), cop); m.position.set(0.95 - i * 0.2, sd * 0.13, 0.002); if (!(sd < 0 && Math.abs(m.position.x - 0.72) < 0.07)) G.add(m); });
  const mast = new T.Mesh(new T.CylinderGeometry(0.11, 0.16, 0.7, 32), steel); mast.scale.x = 2.2; mast.position.set(-0.55, 0.5, -0.05); G.add(mast);
  // Pfropfen aus Asche: raue Oberfläche, wächst in die Öffnung
  const plug = (r0, L) => { const g = new T.CylinderGeometry(r0, r0 * 0.92, L, 40, 14); g.rotateZ(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = Math.sin(x * 61 + y * 47) * Math.sin(y * 83 + z * 59) * Math.sin(z * 71 + x * 37); p.setXYZ(i, x + n * 0.02, y * (1 + n * 0.06), Math.min(z, 0.02 + n * 0.015)); } g.computeVertexNormals(); return new T.Mesh(g, mStd('#8b7d6c', { roughness: 1, metalness: 0, side: T.DoubleSide })); };
  const ram = plug(0.084, 0.42); ram.position.set(0.98, 0, 0); G.add(ram); const drn = plug(0.036, 0.13); drn.rotation.z = Math.PI / 2; drn.position.set(0.72, -0.13, 0.01); G.add(drn);
  // statische Öffnung: Hautstück mit Löchern dahinter
  const sk = new T.Mesh(new T.BoxGeometry(0.7, 0.7, 0.03), mStd('#eef1f5', { roughness: 0.4 })); sk.position.set(-0.45, -0.72, -0.1); G.add(sk); const ring = new T.Mesh(new T.RingGeometry(0.17, 0.19, 48), mStd('#c8282c')); ring.position.set(-0.45, -0.72, -0.083); G.add(ring);
  const holes = [], hm = mStd('#141619'), am = mStd('#8b7d6c', { roughness: 1 }); for (let i = 0; i < 7; i++) { const a = i / 6 * TAU, h = new T.Mesh(new T.CircleGeometry(0.02, 20), hm); h.position.set(-0.45 + (i < 6 ? Math.cos(a) * 0.09 : 0), -0.72 + (i < 6 ? Math.sin(a) * 0.09 : 0), -0.083); G.add(h); holes.push(h); }
  // Fahrtmesser
  const D = canvasTex(512, 512), dial = new T.Mesh(new T.CircleGeometry(0.62, 64), new T.MeshBasicMaterial({ map: D.t, toneMapped: false })); dial.position.set(0.95, -0.98, 0.05); G.add(dial); const bez = new T.Mesh(new T.TorusGeometry(0.635, 0.035, 16, 64), mStd('#22272e', { metalness: 0.5, roughness: 0.4 })); bez.position.copy(dial.position); G.add(bez);
  // Strömung: Körnchen
  const N = 420, r = rng(3), P = Array.from({ length: N }, () => ({ x: 0.2 + r() * 3, y: (r() - 0.5) * 0.75, z: (r() - 0.5) * 0.5, v: 0.8 + r() * 0.5 })), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3).setUsage(T.DynamicDrawUsage)); const fl = new T.Points(g, new T.PointsMaterial({ map: dotTex, size: 0.03, color: lin('#6b5a48'), transparent: true, depthWrite: false })); fl.frustumCulled = false; G.add(fl);
  PIT = { ram, drn, holes, hm, am, D, P, fl, N, last: '' };
}
function drawDial(ind, tru) {
  const { g, t } = PIT.D, W = 512, c = 256, ang = v => (clamp(v, 0, 460) / 460 * 320 - 90) * DEG; g.clearRect(0, 0, W, W); g.fillStyle = '#0b1119'; g.beginPath(); g.arc(c, c, 256, 0, TAU); g.fill();
  g.strokeStyle = '#e8eef7'; g.fillStyle = '#e8eef7'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 32px ${FONT}`; for (let v = 0; v <= 440; v += 20) { const a = ang(v), L = v % 100 ? 16 : 28; g.lineWidth = v % 100 ? 3 : 6; g.beginPath(); g.moveTo(c + Math.cos(a) * 236, c + Math.sin(a) * 236); g.lineTo(c + Math.cos(a) * (236 - L), c + Math.sin(a) * (236 - L)); g.stroke(); if (v % 100 === 0) g.fillText(v, c + Math.cos(a) * 182, c + Math.sin(a) * 182); }
  g.strokeStyle = '#42e283'; g.lineWidth = 10; const b = ang(tru); g.beginPath(); g.moveTo(c + Math.cos(b) * 214, c + Math.sin(b) * 214); g.lineTo(c + Math.cos(b) * 246, c + Math.sin(b) * 246); g.stroke();
  g.font = `700 26px ${FONT}`; g.fillStyle = '#a8b6ca'; g.fillText('KNOTS', c, 168); g.font = `800 56px ${FONT}`; g.fillStyle = Math.abs(ind - tru) > 12 ? '#ff7a85' : '#fff'; g.fillText(Math.round(ind), c, 356);
  const a = ang(ind); g.strokeStyle = '#fff'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(c - Math.cos(a) * 40, c - Math.sin(a) * 40); g.lineTo(c + Math.cos(a) * 205, c + Math.sin(a) * 205); g.stroke(); g.lineCap = 'butt'; g.beginPath(); g.arc(c, c, 20, 0, TAU); g.fillStyle = '#39424e'; g.fill(); t.needsUpdate = true;
}
function placePitot(now, dt) {
  buildPitot(); const run = S.play ? dt * S.k : 0; PF.t += run; PF.ft = pitotAlt(PF.t); PF.ind = VA.iasBlocked(S.pit, PF.ias, PF.ft, PF.ft0); PF.show = PF.show === undefined ? PF.ind : PF.show + (PF.ind - PF.show) * Math.min(1, dt * 2.2);
  const ram = S.pit === 'ram' || S.pit === 'both'; PIT.ram.visible = ram; PIT.drn.visible = S.pit === 'both'; PIT.holes.forEach(h => { h.material = S.pit === 'stat' ? PIT.am : PIT.hm; });
  const k = Math.round(PF.show); if (k !== PIT.last) { PIT.last = k; drawDial(PF.show, PF.ias); }
  const a = PIT.fl.geometry.attributes.position; PIT.P.forEach((p, i) => { p.x -= run * p.v; const inT = Math.hypot(p.y, p.z) < 0.09, stop = ram ? 1.24 : 0.62; if (p.x < (inT ? stop : -1.3)) { p.x = 2.4 + (i % 7) * 0.12; } let y = p.y, z = p.z; const rr1 = Math.hypot(y, z), q = p.x < 1.5 && !inT ? Math.max(rr1, lerp(rr1, 0.2, smooth(1.5 - p.x, 0, 0.45))) / (rr1 || 1) : 1; a.setXYZ(i, p.x, y * q, z * q); }); a.needsUpdate = true;
}
label('tag', 'Pitot inlet', '#2f7de1', () => V(1.2, 0.12, 0), () => inPart('pitot'), 1); label('tag', 'Drain hole', '#16a34a', () => V(0.72, -0.17, 0), () => inPart('pitot'), 2); label('tag', 'Static ports', '#7c3aed', () => V(-0.45, -0.5, 0), () => inPart('pitot'), 3); label('tag', 'Airspeed indicator', '#5a6b80', () => V(0.95, -0.32, 0.1), () => inPart('pitot'), 4);

/* ================= Frontscheibe im Endanflug ================= */
let WIN = null;
function buildGlass() {
  if (WIN) return; const G = PT.glass, out = new T.Scene(), r = rng(21), L = [], add = (x, y, z, c, s) => L.push([x, y, z, c, s]);
  // Aussenbild: Lichter der Piste (Schwelle bei x = 0, Landerichtung +x), eigenes kleines Bild, das durch die Scheibe gezeigt wird
  for (let x = 0; x <= 3000; x += 60) [-23, 23].forEach(z => add(x, 0.4, z, x > 2400 ? [1, 0.75, 0.3] : [1, 0.95, 0.85], 1.0)); for (let x = 0; x <= 3000; x += 30) add(x, 0.2, 0, x > 2700 ? [1, 0.12, 0.08] : [1, 0.97, 0.9], 0.55);
  for (let z = -23; z <= 23; z += 3) { add(0, 0.4, z, [0.15, 1, 0.4], 0.9); add(3000, 0.4, z, [1, 0.1, 0.06], 0.9); } for (let x = -900; x < 0; x += 30) for (let z = -1.5; z <= 1.6; z += 1) add(x, 0.5, z, [1, 0.97, 0.9], 0.75); [-300, -150].forEach(x => { for (let z = -15; z <= 15; z += 2) add(x, 0.5, z, [1, 0.97, 0.9], 0.75); });
  for (let x = 30; x < 900; x += 30) [-9, -7.5, -6, 6, 7.5, 9].forEach(z => add(x, 0.2, z, [1, 0.97, 0.9], 0.45)); [0, 1, 2, 3].forEach(i => add(320, 1, -38 - i * 9, i < 2 ? [1, 0.1, 0.08] : [1, 1, 1], 1.6));
  for (let i = 0; i < 700; i++) { const a = r() * 9000 - 1500, z = (r() < 0.5 ? -1 : 1) * (260 + Math.pow(r(), 1.6) * 5000); add(a, 4 + r() * 8, z, r() < 0.7 ? [1, 0.72, 0.38] : [0.9, 0.95, 1], 0.5 + r() * 0.6); }
  for (let i = 0; i < 620; i++) { const st = Math.floor(r() * 16), u = r(), al = i % 2; add(al ? 200 + u * 3600 : 250 + st * 230, 5 + r() * 14, -(al ? 700 + st * 150 : 650 + u * 2500), r() < 0.75 ? [1, 0.74, 0.40] : [0.9, 0.95, 1], 4.0 + r() * 3.5); }   // Stadt links: Strassenraster, durch das Seitenfenster scharf zu sehen
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(L.flatMap(l => l.slice(0, 3)), 3)); g.setAttribute('col', new T.Float32BufferAttribute(L.flatMap(l => [...l[3], l[4]]), 4));
  const pm = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uH: { value: 500 } }, vertexShader: 'attribute vec4 col; varying vec3 vC; uniform float uH; void main(){ vec4 m = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * m; float d = -m.z, s = col.a * uH * 1.9 / d; gl_PointSize = clamp(s, 2.4, 26.0); vC = col.rgb * clamp(s / 2.4, 0.22, 1.0) * 1.7; }', fragmentShader: 'varying vec3 vC; void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vC * smoothstep(0.5, 0.05, d), 1.0); }' });
  const W = new T.Group(); out.add(W); const pts = new T.Points(g, pm); pts.frustumCulled = false; W.add(pts);
  const gm = new T.Mesh(new T.PlaneGeometry(40000, 40000), new T.ShaderMaterial({ vertexShader: 'varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec3 vP; void main(){ float d = length(vP.xz) / 14000.0; gl_FragColor = vec4(mix(vec3(0.006, 0.009, 0.011), vec3(0.03, 0.045, 0.08), clamp(d, 0.0, 1.0)), 1.0); }' })); gm.rotation.x = -Math.PI / 2; gm.renderOrder = -2; W.add(gm);
  const rw = new T.Mesh(new T.PlaneGeometry(3000, 45), new T.MeshBasicMaterial({ color: new T.Color(0.018, 0.02, 0.023), toneMapped: false, depthTest: false, depthWrite: false })); rw.rotation.x = -Math.PI / 2; rw.position.set(1500, 0.05, 0); rw.renderOrder = -1; W.add(rw);
  const sk = new T.Mesh(new T.SphereGeometry(30000, 32, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec3 vP; void main(){ float h = normalize(vP).y; gl_FragColor = vec4(mix(vec3(0.05, 0.07, 0.12), vec3(0.008, 0.013, 0.035), pow(clamp(h * 2.2, 0.0, 1.0), 0.6)), 1.0); }' })); sk.renderOrder = -3; out.add(sk);
  const rt = new T.WebGLRenderTarget(512, 512, { minFilter: T.LinearFilter, magFilter: T.LinearFilter });
  // Scheiben: zeigen das Aussenbild, verschmiert nach Abrieb
  const pane = (pts, wearK) => { const s = new T.BufferGeometry(); s.setAttribute('position', new T.Float32BufferAttribute(pts.flat(), 3)); s.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); s.setIndex([0, 1, 2, 0, 2, 3]);
    const m = new T.Mesh(s, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { tO: { value: rt.texture }, uR: { value: new T.Vector2(1, 1) }, uW: { value: 0 } }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform sampler2D tO; uniform vec2 uR; uniform float uW; varying vec2 vU; float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      void main(){ vec2 c = gl_FragCoord.xy / uR; float ed = smoothstep(0.0, 0.16, min(min(vU.x, 1.0 - vU.x), min(vU.y, 1.0 - vU.y))), pt = 0.72 + 0.28 * (n(vU * 7.0) * 0.6 + n(vU * 23.0) * 0.4), w = uW * mix(0.45, 1.0, ed) * pt; vec3 s = vec3(0.0); float a0 = h(gl_FragCoord.xy) * 6.283, tw = 0.0; vec2 as = vec2(uR.y / uR.x, 1.0);
        for (int i = 0; i < 40; i++) { float f = (float(i) + 0.5) / 40.0, r = pow(f, 1.6) * 0.26 * w, a = a0 + float(i) * 2.39996, k = 1.0 / (mix(0.2, 1.6, w * w) + f * 2.0); s += texture2D(tO, c + vec2(cos(a), sin(a)) * r * as).rgb * k; tw += k; } s /= tw; vec3 cl = texture2D(tO, c).rgb; vec3 o = mix(cl, s * (1.0 + w * 1.8), smoothstep(0.0, 0.10, w)); float scr = step(0.985, n(vec2(vU.x * 260.0 + vU.y * 40.0, vU.y * 18.0))) * w; o += vec3(0.12, 0.112, 0.10) * w * w * (0.8 + 0.4 * n(vU * 60.0)) + scr * 0.03; gl_FragColor = linearToOutputTexel(vec4(min(o, vec3(1.0)), 1.0)); }` })); m.userData.k = wearK; G.add(m); return m; };
  // Geometrie um das Auge des Kapitäns (0, 0, 0): Blick nach +x, links ist −z
  const P0 = [[1.02, -0.27, -0.52], [1.02, -0.27, 0.40], [0.72, 0.36, 0.36], [0.72, 0.36, -0.44]], P1 = [[1.02, -0.27, 0.50], [1.02, -0.27, 1.42], [0.72, 0.36, 1.30], [0.72, 0.36, 0.45]], P2 = [[0.95, -0.27, -0.62], [0.12, -0.27, -0.86], [0.10, 0.36, -0.72], [0.65, 0.36, -0.54]], P3 = [[0.02, -0.27, -0.87], [-0.75, -0.27, -0.90], [-0.72, 0.36, -0.75], [0.0, 0.36, -0.73]];
  const panes = [pane(P0, 1), pane(P1, 0.96), pane(P2, 0.12), pane(P3, 0.03)];
  // Rahmen: Bänder um die Scheiben; Blendschutz mit Bedienzeile
  const fr = mStd('#39424d', { roughness: 0.75, metalness: 0.1, side: T.DoubleSide, emissive: lin('#1b222b'), emissiveIntensity: 1 }), bar = (a, b, w) => { const A = V(...a), B = V(...b), d = B.clone().sub(A), m = new T.Mesh(new T.CylinderGeometry(w, w, d.length() + w * 0.8, 12), fr); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); G.add(m); };
  [P0, P1, P2, P3].forEach(P => P.forEach((p, i) => bar(p, P[(i + 1) % 4], 0.032)));
  const wall = (pts, c) => { const s = new T.BufferGeometry(); s.setAttribute('position', new T.Float32BufferAttribute(pts.flat(), 3)); s.setIndex([0, 1, 2, 0, 2, 3]); s.computeVertexNormals(); G.add(new T.Mesh(s, c)); };
  const inn = mStd('#59636f', { roughness: 0.9, metalness: 0, side: T.DoubleSide, emissive: lin('#161b22'), emissiveIntensity: 1 });
  wall([[0.72, 0.36, -0.46], [0.72, 0.36, 1.32], [-0.9, 0.66, 1.3], [-0.9, 0.66, -0.6]], inn); wall([[0.72, 0.36, -0.46], [-0.9, 0.66, -0.6], [-0.9, 0.36, -0.78], [0.65, 0.36, -0.54]], inn); wall([[1.05, -0.27, -0.6], [-0.9, -0.27, -0.92], [-0.9, -1.2, -0.95], [1.05, -1.2, -0.7]], inn); wall([[1.05, -0.27, -0.62], [1.05, -0.27, 1.45], [1.05, -0.34, 1.45], [1.05, -0.34, -0.62]], inn);
  wall([[1.03, -0.27, -0.5], [0.94, -0.27, -0.63], [0.64, 0.36, -0.55], [0.73, 0.36, -0.42]], inn);
  const gs = new T.Mesh(new T.BoxGeometry(0.42, 0.05, 1.96), mStd('#23282f', { roughness: 0.95, metalness: 0, emissive: lin('#0c0f13'), emissiveIntensity: 1 })); gs.position.set(0.86, -0.31, 0.44); G.add(gs); const fcu = canvasTex(1024, 96); { const q = fcu.g; q.fillStyle = '#2f363f'; q.fillRect(0, 0, 1024, 96); q.font = `700 44px ${FONT}`; q.fillStyle = '#ffc561'; q.textAlign = 'center'; [['SPD 137', 150], ['HDG 274', 390], ['ALT 3000', 640], ['V/S −700', 890]].forEach(([s, x]) => { q.fillStyle = '#0b0f14'; q.fillRect(x - 108, 20, 216, 56); q.fillStyle = '#ffc561'; q.fillText(s, x, 64); }); fcu.t.needsUpdate = true; }
  const fc = new T.Mesh(new T.PlaneGeometry(0.78, 0.073), new T.MeshBasicMaterial({ map: fcu.t, toneMapped: false })); fc.rotation.y = -Math.PI / 2; fc.position.set(0.645, -0.34, 0.45); G.add(fc);
  WIN = { out, W, rt, panes, pm, sk, D: 0 };
}
function placeGlass(now, dt) {
  buildGlass(); if (S.play) WIN.D = (WIN.D + dt * S.k) % 24; const d = 1900 - WIN.D * 66, h = Math.max(12, (d + 300) * Math.tan(3 * DEG)); WIN.W.position.set(d, -h, 0); WIN.dist = d;
  WIN.panes.forEach(p => { p.material.uniforms.uW.value = S.wear * p.userData.k; });
}
// Aussenbild vor dem Hauptbild zeichnen
function renderGlass() {
  const pr = renderer.getPixelRatio(), w = Math.round(stage.clientWidth * pr), h = Math.round(stage.clientHeight * pr); if (WIN.rt.width !== w || WIN.rt.height !== h) WIN.rt.setSize(w, h);
  WIN.panes.forEach(p => p.material.uniforms.uR.value.set(w, h)); WIN.pm.uniforms.uH.value = h; const n = camera.near, f = camera.far; camera.near = 0.5; camera.far = 60000; camera.updateProjectionMatrix(); WIN.sk.position.copy(camera.position);
  renderer.setRenderTarget(WIN.rt); renderer.render(WIN.out, camera); renderer.setRenderTarget(null); camera.near = n; camera.far = f; camera.updateProjectionMatrix();
}
label('tag', 'Front windscreen', '#e0364b', () => V(0.86, 0.2, -0.05), () => inPart('glass'), 1); label('tag', 'Side window', '#16a34a', () => V(0.4, 0.25, -0.68), () => inPart('glass'), 2);

function placeDmg(now, dt) {
  Object.keys(PT).forEach(k => { PT[k].visible = k === S.part; }); DBG0.visible = S.part !== 'glass'; DBG0.position.copy(camera.position);
  if (S.part === 'engine') placeEngine(now, dt); else if (S.part === 'pitot') placePitot(now, dt); else placeGlass(now, dt);
}
