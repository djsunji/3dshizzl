// Was man sonst nicht sieht: Satelliten und ihre Signale, VHF-Datenfunk, Anflugwege aus dem FAS-Datenblock, geortete Position,
// die schwenkenden Strahlen des MLS, Abdeckungen, Ionosphärenfront, Störsender und zum Vergleich das Feld des ILS.
const FVS = 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
const UT = { value: 0 }, UDK = { value: 0 }; themeHooks.push(d => { UDK.value = d ? 1 : 0; });
const sMat = (u, vs, fs, o) => new T.ShaderMaterial(Object.assign({ uniforms: Object.assign({ uT: UT, uDark: UDK }, u), vertexShader: vs || FVS, fragmentShader: 'uniform float uT; uniform float uDark; varying vec3 vW;\nfloat lnw(float d, float w){ return 1.0 - smoothstep(w * 0.6, w * 1.6, abs(d)); }\n' + fs, transparent: true, depthWrite: false, side: T.DoubleSide, extensions: { derivatives: true } }, o));
const add = (m, o, p) => { m.renderOrder = o; m.frustumCulled = false; m.raycast = () => {}; (p || scene).add(m); return m; };
const lin = (a, b, n) => [...Array(n + 1)].map((_, i) => a + (b - a) * i / n);
const MAIN = V(GCEN.x, THR_EL + 0.004, GCEN.z), VTOP = V(VDB.x, THR_EL + VDBH / 1000, VDB.z), AZP = V(MAZ.x, THR_EL + 0.002, 0), ELP = V(MEL.x, THR_EL + 0.003, MEL.z), BZP = V(MBZ.x, THR_EL + 0.002, 0);
const nose = () => OWN.position.clone().add((() => { const d = dirT(S.ac.trk), k = TYPES.a321.len * 0.42 * OWN.scale.x; return V(d.x * k, 0.001 * OWN.scale.x, d.z * k); })());

/* ---------- Satelliten: weit weg in echter Richtung, im Bild nur 10 km entfernt ---------- */
const SATR = 10, satDir = s => V(s.e, s.u, -s.nn);
const SATG = SATS.map(s => {
  const g = group(scene, satDir(s).multiplyScalar(SATR).add(MAIN).toArray()), gold = mStd('#d9a441', { metalness: 0.6, roughness: 0.35, envMapIntensity: 0.8 }), pan = mStd('#1f3f86', { metalness: 0.4, roughness: 0.25, envMapIntensity: 0.9 }), si = mStd('#dfe5ec', { metalness: 0.5, roughness: 0.4 });
  mesh(new T.BoxGeometry(0.9, 0.9, 1.1), gold, g); mesh(new T.CylinderGeometry(0.42, 0.42, 0.25, 20).rotateX(Math.PI / 2), si, g, [0, 0, 0.66]); for (let i = 0; i < 6; i++) mesh(new T.CylinderGeometry(0.05, 0.07, 0.4, 8).rotateX(Math.PI / 2), si, g, [Math.cos(i * TAU / 6) * 0.27, Math.sin(i * TAU / 6) * 0.27, 0.95]);
  for (const k of [-1, 1]) { mesh(new T.CylinderGeometry(0.04, 0.04, 0.6, 6).rotateZ(Math.PI / 2), si, g, [k * 0.7, 0, 0]); for (let i = 0; i < 3; i++) mesh(new T.BoxGeometry(0.92, 1.05, 0.04), pan, g, [k * (1.45 + i * 0.97), 0, 0]); }
  g.lookAt(MAIN); g.scale.setScalar(0.2); g.traverse(o => { o.frustumCulled = false; }); g.userData = { mats: [gold, pan, si] }; return g;
});
const RAYS = add(flowTubes(2.6, 0.9), 7), RAYA = add(flowTubes(2.6, 0.9), 7.1), VLINK = add(flowTubes(4.2, 1.6), 7.2), DLINK = add(flowTubes(3, 1.4), 7.2);
const satCol = i => (S.bad === i ? COL.bad : COL.raw);
function drawRays() {
  const near4 = S.view === 'sta', L = [], M2 = [], n = nose(), on = i => !(S.off & (1 << i));
  SATG.forEach((g, i) => { g.visible = !inCab(S.view) && !near4 && (S.rays !== 'none' || S.view === 'sky'); g.scale.setScalar((phone() ? 0.26 : 0.2) * (on(i) ? 1 : 0.75)); g.userData.mats.forEach(m => { m.transparent = !on(i); m.opacity = on(i) ? 1 : 0.25; }); });
  const cab = inCab(S.view); RAYS.visible = !cab && (S.rays === 'sta' || S.rays === 'both'); RAYA.visible = !cab && !near4 && (S.rays === 'ac' || S.rays === 'both');
  if (RAYS.visible) { SATS.forEach((s, i) => { if (!on(i)) return; if (near4) GREF.forEach(p => { const a = V(p.x, THR_EL + 0.0042, p.z); L.push({ p: [satDir(s).multiplyScalar(0.7).add(a), a], c: satCol(i), a: 0.25, a1: 0.9, dash: 7 }); }); else L.push({ p: [SATG[i].position, MAIN], c: satCol(i), a: 0.9, a1: 0.9, dash: 9 }); }); tubeGeo(L, RAYS.geometry); }
  if (RAYA.visible) { SATS.forEach((s, i) => { if (on(i)) M2.push({ p: fine(SATG[i].position, n, 40), c: satCol(i), a: 0.9, a1: 0.9, dash: 9 }); }); tubeGeo(M2, RAYA.geometry); }
  VLINK.visible = S.vdb && S.sys === 'gls' && !cab && !stnOff() && !jam() && !near4 && S.view !== 'top'; if (VLINK.visible) tubeGeo([{ p: [VTOP, n], c: COL.gb, a: 1, a1: 1, dash: Math.max(3, VTOP.distanceTo(n) * 0.9) }], VLINK.geometry);
  DLINK.visible = S.dme && S.sys === 'mls' && S.scan !== 'bz' && !cab && !near(S.view) && isFlight() && (S.scn === 'seg' || S.scn === 'curve'); if (DLINK.visible) tubeGeo([{ p: [n, AZP], c: '#38bdf8', a: 0.8, a1: 0.8, dash: 14 }], DLINK.geometry);
}

/* ---------- Funkwellen: Ringe am Boden und wachsende Halbkugeln ---------- */
function waves(p, col, R, per) {
  const g = group(scene), ring = add(new T.Mesh(new T.CircleGeometry(R, 96).rotateX(-Math.PI / 2).translate(p.x, THR_EL + 0.02, p.z), sMat({ uC: { value: new T.Color(col) }, uO: { value: V(p.x, 0, p.z) }, uR: { value: R }, uP: { value: per } }, null, `uniform vec3 uC; uniform vec3 uO; uniform float uR; uniform float uP;
void main(){ float r = length(vW.xz - uO.xz), f = fract(r / uR * 3.0 - uT / uP), a = pow(f, 5.0) * step(0.0, f); float fine = 0.6 + 0.4 * sin(r / uR * 420.0); fine = mix(fine, 0.7, smoothstep(0.5, 2.0, fwidth(r / uR * 420.0))); gl_FragColor = vec4(uC, a * fine * 0.55 * smoothstep(1.0, 0.45, r / uR)); }`)), 3, g);
  const sh = [0, 1, 2].map(() => add(new T.Mesh(new T.SphereGeometry(1, 48, 20, 0, TAU, 0, Math.PI / 2), sMat({ uC: { value: new T.Color(col) }, uA: { value: 0 } }, 'varying vec3 vW; varying vec3 vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normal; gl_Position = projectionMatrix * viewMatrix * w; }', 'uniform vec3 uC; uniform float uA; varying vec3 vN; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(cameraPosition - vW))); gl_FragColor = vec4(uC, uA * (0.05 + 0.75 * pow(f, 3.0))); }')), 3.1, g));
  return { g, step() { sh.forEach((m, i) => { const u = (UT.value / per / 3 + i / 3) % 1; m.position.set(p.x, THR_EL, p.z); m.scale.setScalar(Math.max(0.001, u * R)); m.material.uniforms.uA.value = 0.8 * (1 - u) * sst(0, 0.08, u); }); } };
}
const VWAVE = waves(VDB, COL.gb, 8, 1.5), VWN = waves(VDB, COL.gb, 0.32, 1.5), JWAVE = waves(VAN, COL.bad, 1.6, 0.9);

/* ---------- Anflugwege: Mittellinie und Tore im Abstand von 1 NM, so breit wie der volle Zeigerausschlag ---------- */
const TUN = add(tubes(3), 6), TUN2 = add(tubes(2), 5.9), PLAN = add(tubes(3.4), 6.1); let tunK = '';
// Lange Linien fein unterteilt: die Strichbreite hängt am Kameraabstand jedes Punktes
const fine = (a, b, n) => lin(0, 1, n).map(u => a.clone().lerp(b, u));
function fas(A, full, g) {
  const L = [], P = (u, r, h) => V(ltpX(A) + A.s * u, THR_EL + h, -A.s * r), tg = Math.tan(g * DEG), hh = (u, k) => Math.max(0.001, (u + gpip(A)) * Math.tan(g * k * DEG)); L.push({ p: fine(P(-gpip(A), 0, 0.001), P(full ? 14.8 : 11, 0, (full ? 14.8 : 11) * tg), 160), c: COL.path, a: full ? 1 : 0.75, a1: full ? 0.6 : 0.2, dash: full ? 0 : 50 });
  if (full) { const D = garpD(A), w = u => FSL / 1000 * (u + D) / D; for (let n = 1; n <= 8; n++) { const u = n * NMK; L.push({ p: [P(u, -w(u), hh(u, 0.75)), P(u, w(u), hh(u, 0.75)), P(u, w(u), hh(u, 1.25)), P(u, -w(u), hh(u, 1.25))], closed: true, c: COL.path, a: 0.85 - n * 0.05 }); } const e = 8 * NMK; for (const s of [-1, 1]) for (const k of [0.75, 1.25]) L.push({ p: fine(P(0, s * w(0), hh(0, k)), P(e, s * w(e), hh(e, k)), 120), c: COL.path, a: 0.45, a1: 0.2 }); }
  return L;
}
function drawPaths() {
  const cab = inCab(S.view), nah = near(S.view), curved = S.scn === 'seg' || S.scn === 'curve' || S.scn === 'mis'; TUN.visible = S.tun && !nah && !curved; TUN2.visible = S.tun && S.all && !nah && !cab; PLAN.visible = S.tun && curved && !nah;
  const g = S.sys === 'mls' ? S.sel : APP().gpa, k = [S.app, S.all, g, S.sys, S.ob, S.s, S.snow, curved ? FL_KEY : ''].join(); if (k === tunK) return; tunK = k;
  if (S.sys === 'ils') { const E = ilsEnv(), n = 150, th = Math.tan(ILSR.gsAngle(E) * DEG), p = []; for (let i = 0; i <= n; i++) { const km = -0.28 + 12 * Math.pow(i / n, 1.3), x = THR27.x + km, d = Math.hypot(x - GS.x, GS.z); p.push(V(x, THR_EL + d * th, S.ob === 'none' ? 0 : clamp(-ILSR.courseOff(E, km), -0.2, 0.2) * 10 * sstep(-0.3, 0.6, km + 0.3))); } tubeGeo([{ p, c: S.ob === 'none' ? '#ffffff' : COL.bad, a: 1, a1: 0.4 }], TUN.geometry); }
  else tubeGeo(fas(APP(), true, g), TUN.geometry);
  tubeGeo(Object.keys(APPS).filter(a => a !== S.app).flatMap(a => fas(APPS[a], false, APPS[a].gpa)), TUN2.geometry);
  if (curved) { const p = []; for (let i = 0; i < FL.S.length; i += 3) { const q = FL.S[i]; p.push(V(q[0], Y(q[2]) + 0.004, q[1])); } tubeGeo([{ p, c: COL.path, a: 0.9, a1: 0.9, dash: 160 }], PLAN.geometry); }
}

/* ---------- Geortete Position: roh und korrigiert, Fehler zehnfach gezeichnet ---------- */
const EX = 10, TRC = add(tubes(4, { depthTest: false }), 8), ERR = add(tubes(3, { depthTest: false }), 8.1);
function drawTrace() {
  const on = S.trace && S.sys === 'gls' && !inCab(S.view) && !near(S.view); TRC.visible = ERR.visible = on; if (!on || !RX.gls) return; const a = [], b = [], E = envG(), A = APP(), pos = (q, e) => V(q.x + e.e * EX / 1000, Y(q.ft) + e.u * EX / 1000, q.z - e.n * EX / 1000);
  for (let d = -14; d <= 0.01; d += 0.5) { const q = isFlight() ? at(FL, clamp(S.t + d, 0, flEnd())) : { x: S.ac.x - A.s * d * 0.07, z: S.ac.z, ft: S.ac.ft }, G = gps(E, q, A, S.clk * 6 + d * 2); if (G.raw) a.push(pos(q, G.raw)); if (G.cor) b.push(pos(q, G.cor)); }
  tubeGeo([{ p: a, c: COL.raw, a: 0.1, a1: 1 }, ...(S.cor && !RX.gls.flag ? [{ p: b, c: '#22c55e', a: 0.1, a1: 1 }] : [])], TRC.geometry); const n = V(S.ac.x, Y(S.ac.ft), S.ac.z); tubeGeo(a.length ? [{ p: [n, a[a.length - 1]], c: COL.raw, a: 0.9, dash: 7 }] : [], ERR.geometry); TRC.userData = { a: a[a.length - 1], b: b[b.length - 1] };
}

/* ---------- MLS: schwenkende Strahlen ---------- */
// aP = (Entfernung, Winkel quer zum Schwenk in Grad, Seite −1…1); der Shader dreht sie in die Strahlrichtung
function beamMesh(kind, R, q0, q1, col, O, dir) {
  const P = [], ix = [], nr = 24, nq = kind === 'el' ? 40 : 12; for (const s of [-1, 1]) for (let i = 0; i <= nr; i++) for (let j = 0; j <= nq; j++) P.push(R * Math.pow(i / nr, 1.6), q0 + (q1 - q0) * j / nq, s);
  const N = (nr + 1) * (nq + 1), I = (s, i, j) => s * N + i * (nq + 1) + j; for (let s = 0; s < 2; s++) for (let i = 0; i < nr; i++) for (let j = 0; j < nq; j++) ix.push(I(s, i, j), I(s, i + 1, j), I(s, i, j + 1), I(s, i, j + 1), I(s, i + 1, j), I(s, i + 1, j + 1));
  for (const j of [0, nq]) for (let i = 0; i < nr; i++) ix.push(I(0, i, j), I(0, i + 1, j), I(1, i, j), I(1, i, j), I(0, i + 1, j), I(1, i + 1, j));
  for (let j = 0; j < nq; j++) ix.push(I(0, nr, j), I(0, nr, j + 1), I(1, nr, j), I(1, nr, j), I(0, nr, j + 1), I(1, nr, j + 1));
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(ix); const bw = SC[kind === 'el' ? 'el' : 'az'].bw;
  const vs = `uniform float uTh; uniform vec3 uO; uniform float uDir; varying vec3 vW; varying vec3 vP; const float D = 0.01745329; void main(){ vP = position; float r = position.x, th = (uTh + position.z * ${(bw / 2).toFixed(2)}) * D, q = position.y * D; vec3 w; ` + (kind === 'el' ? 'w = vec3(cos(q) * r, tan(th) * r, sin(q) * r);' : 'w = vec3(cos(th) * r, tan(q) * r, sin(th) * r);') + ' w.x *= uDir; w.z *= uDir; w += uO; vW = w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }';
  return add(new T.Mesh(g, sMat({ uTh: { value: 0 }, uO: { value: O }, uDir: { value: dir }, uC: { value: new T.Color(col) }, uR: { value: R }, uHit: { value: 0 }, uQ: { value: new T.Vector2(q0, q1) } }, vs, `uniform vec3 uC; uniform float uR; uniform float uHit; uniform vec2 uQ; varying vec3 vP;
void main(){ float r = vP.x / uR, k = r * 34.0; float w = pow(0.5 + 0.5 * cos(6.28318 * (k - uT * 2.6)), 3.0); w = mix(w, 0.35, smoothstep(0.25, 0.7, fwidth(k)));
  float ed = min(vP.y - uQ.x, uQ.y - vP.y), e = lnw(ed, fwidth(vP.y) * 1.3); float a = (0.2 + 0.26 * w + 0.35 * uHit) * smoothstep(1.0, 0.55, r) + e * 0.35 * smoothstep(1.0, 0.6, r); gl_FragColor = vec4(mix(uC, vec3(1.0), 0.18 * w + 0.35 * uHit), min(a, 0.85)); }`)), 4);
}
const BM = { az: beamMesh('az', 17, 0.05, 15, COL.az, AZP, 1), el: beamMesh('el', 13, -40, 40, COL.el, ELP, 1), bz: beamMesh('az', 13, 0.05, 15, COL.bz, BZP, -1) };
let SCN = { k: 'az', T: 0, on: false, ph: '', th: 0 };
const usT = () => S.clk * 1e6 / S.slow;
const scanning = () => S.sys === 'mls' && S.scan !== 'none';
function drawBeams() {
  if (scanning()) SCN = scanAt(S.scan, usT()); const cab = inCab(S.view); for (const k in BM) { const m = BM[k]; m.visible = scanning() && SCN.on && SCN.k === k && !cab; if (m.visible) { m.material.uniforms.uTh.value = SCN.th; m.material.uniforms.uHit.value = pulse(k, SCN.th - mlsTh(k, S.ac)); } }
}
// Winkel am Boden und in der Höhe: Achse, Linie zum Flugzeug, Bogen; Umweg über den Jumbo
const ANG = add(tubes(3), 6.3), REFL = add(tubes(3, { depthTest: false }), 8.2);
function drawAngles() {
  const show = scanning() && !inCab(S.view) && !near(S.view) && S.ob === 'none' && S.scn === 'probe'; ANG.visible = show; if (show) {
    const a = S.ac, L = [], q = S.scan; if (q !== 'el') { const d = Math.hypot(a.x - MAZ.x, a.z), az = mlsAz(a), y = THR_EL + 0.03, P = (r, t) => V(MAZ.x + r * Math.cos(t * DEG), y + r * 0.006, -r * Math.sin(t * DEG)); L.push({ p: [P(0, 0), P(d, 0)], c: '#ffffff', a: 0.9, dash: 26 }, { p: [P(0, az), P(d, az)], c: COL.az, a: 1 }, { p: [P(d, az), V(a.x, Y(a.ft), a.z)], c: COL.az, a: 0.5, dash: 8 }); if (Math.abs(az) > 0.3) L.push({ p: lin(0, az, 24).map(t => P(d * 0.62, t)), c: COL.az }); }
    if (q !== 'az') { const d = Math.hypot(a.x - MEL.x, a.z - MEL.z), el = mlsEl(a), u = V((a.x - MEL.x) / d, 0, (a.z - MEL.z) / d), P = (r, e) => ELP.clone().addScaledVector(u, r * Math.cos(e * DEG)).add(V(0, r * Math.sin(e * DEG), 0)); L.push({ p: [P(0, 0), P(d, 0)], c: '#ffffff', a: 0.8, dash: 26 }, { p: [P(0, el), P(d / Math.cos(el * DEG), el)], c: COL.el }, { p: lin(0, el, 20).map(e => P(d * 0.6, e)), c: COL.el }); }
    tubeGeo(L, ANG.geometry); }
  const o = obNow(), r = !!o && !inCab(S.view) && S.sys !== 'gls'; REFL.visible = r; if (r) { const d = dirT(o.trk), t = V(o.x - d.x * 0.031, FLOOR + 0.0143, o.z - d.z * 0.031), n = nose(); tubeGeo([{ p: [AZP, n], c: '#ffffff', a: 0.7, dash: 50 }, { p: [AZP, t], c: COL.bad }, { p: [t, n], c: COL.bad, a: 0.9 }], REFL.geometry); }
}

/* ---------- Abdeckungen als Körper ---------- */
function covBody(O, dir, seg, e0, e1, cap, col) {
  const g = group(scene), p = [], ix = [], L = [], P = (r, a, e, c) => V(O.x + dir * Math.cos(a * DEG) * r, O.y + (c ? Math.min(cap, r * Math.tan(e * DEG)) : r * Math.tan(e * DEG)), -dir * Math.sin(a * DEG) * r + O.z), quad = (a, b, c, d) => { const n = p.length / 3; for (const q of [a, b, c, d]) p.push(q.x, q.y, q.z); ix.push(n, n + 1, n + 2, n, n + 2, n + 3); };
  const rc = cap / Math.tan(e1 * DEG);
  seg.forEach(([a0, a1, R]) => { const A = lin(a0, a1, Math.max(4, Math.round((a1 - a0) / 2.5))), rs = [0, Math.min(R, rc), R]; for (let i = 0; i < A.length - 1; i++) { const a = A[i], b = A[i + 1]; for (let k = 0; k < 2; k++) if (rs[k + 1] > rs[k]) quad(P(rs[k], a, e1, 1), P(rs[k + 1], a, e1, 1), P(rs[k + 1], b, e1, 1), P(rs[k], b, e1, 1)); quad(P(R, a, e0), P(R, b, e0), P(R, b, e1, 1), P(R, a, e1, 1)); }
    L.push({ p: A.map(a => P(R, a, e0)), c: col }, { p: A.map(a => P(R, a, e1, 1)), c: col }); if (rc < R) L.push({ p: A.map(a => P(rc, a, e1, 1)), c: col, a: 0.4 }); });
  const wall = (a, R0, R1, ed) => { for (const r of [[R0, Math.min(R1, Math.max(R0, rc))], [Math.max(R0, Math.min(R1, rc)), R1]]) if (r[1] > r[0] + 1e-6) quad(P(r[0], a, e0), P(r[1], a, e0), P(r[1], a, e1, 1), P(r[0], a, e1, 1)); if (ed) L.push({ p: [P(R0, a, e0), P(R1, a, e0)], c: col }, { p: lin(R0, R1, 30).map(r => P(r, a, e1, 1)), c: col }); L.push({ p: [P(R1, a, e0), P(R1, a, e1, 1)], c: col }); };
  wall(seg[0][0], 0, seg[0][2], 1); wall(seg[seg.length - 1][1], 0, seg[seg.length - 1][2], 1); for (let i = 1; i < seg.length; i++) { const a = seg[i][0], r = [seg[i - 1][2], seg[i][2]].sort((x, y) => x - y); wall(a, r[0], r[1], 1); }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(p, 3)); geo.setIndex(ix); add(new T.Mesh(geo, new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.13, depthWrite: false, side: T.DoubleSide, fog: false })), 5, g); const t = tubes(2.4); tubeGeo(L, t.geometry); add(t, 5.1, g); return g;
}
const N15 = 15 * NMK, N20 = 20 * NMK, COV = {
  gbas: covBody(V(THR27.x - gpip(APPS.A), THR_EL, 0), 1, [[-35, -10, N15], [-10, 10, N20], [10, 35, N15]], 0.9, 7, 10000 * FTK, COL.gb),
  mls: covBody(V(MAZ.x, THR_EL, 0), 1, [[-40, 40, N20 + 2.9]], 0.9, 15, 20000 * FTK, COL.az), back: covBody(V(MBZ.x, THR_EL, 0), -1, [[-20, 20, 10 * NMK + 2.9]], 0.9, 15, 10000 * FTK, COL.bz),
};
const DOME = add(tubes(2.6, { depthTest: false }), 5.2); tubeGeo([{ p: lin(0, 360, 120).map(a => V(GCEN.x + Math.cos(a * DEG) * DMAX, THR_EL + 0.9, GCEN.z + Math.sin(a * DEG) * DMAX)), c: '#ffffff', dash: 90 }], DOME.geometry);

/* ---------- Ionosphäre: dichte Front zwischen Station und Flugzeug (nicht massstäblich: in Wahrheit rund 350 km hoch) ---------- */
const IONOM = add(new T.Mesh(new T.PlaneGeometry(26, 20, 1, 1).rotateX(-Math.PI / 2).translate(4, THR_EL + 5.6, 0), sMat({}, null, `float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.0), f.x), f.y); }
void main(){ vec2 p = vW.xz; float fr = p.x - 2.6 + 1.6 * n(p * 0.35 + uT * 0.02) + 0.5 * n(p * 1.3 - uT * 0.05), d = smoothstep(-0.4, 3.2, fr); float s = 0.6 + 0.4 * n(vec2(p.x * 0.8 - uT * 0.1, p.y * 2.4)); vec3 c = mix(vec3(0.35, 0.65, 0.95), vec3(1.0, 0.52, 0.12), d); float e = max(abs(p.x - 4.0) / 13.0, abs(p.y) / 10.0); gl_FragColor = vec4(c, (0.12 + 0.5 * d * s) * smoothstep(1.0, 0.72, e)); }`)), 6.5);

/* ---------- ILS zum Vergleich: 90 und 150 Hz als Farben ---------- */
const ILSF = add(new T.Mesh((() => { const P = [], ix = [], na = 60; for (let i = 0; i <= na; i++) { const a = (-36 + 72 * i / na) * DEG; P.push(LOC.x, THR_EL + 0.004, 0, LOC.x + 24 * Math.cos(a), THR_EL + 0.35, -24 * Math.sin(a)); } for (let i = 0; i < na; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 3); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(ix); return g; })(), sMat({}, null, `void main(){ vec2 p = vec2(vW.x - (${LOC.x.toFixed(3)}), -vW.z); float r = length(p), a = atan(p.y, p.x) * 57.29578; vec3 c = a > 0.0 ? vec3(0.16, 0.45, 0.98) : vec3(0.98, 0.60, 0.05); c = mix(vec3(1.0), c, smoothstep(0.0, 1.8, abs(a))); float w = pow(0.5 + 0.5 * cos(6.28318 * (r / 0.9 - uT * 0.5)), 6.0); w = mix(w, 0.3, smoothstep(0.2, 1.0, fwidth(r / 0.9))); gl_FragColor = vec4(c, (0.22 + 0.25 * w) * smoothstep(36.0, 33.0, abs(a)) * smoothstep(22.0, 13.0, r) * smoothstep(0.02, 0.2, r) * mix(1.0, 0.45, smoothstep(6.0, 12.0, abs(a)))); }`)), 3);

function showSignals() {
  const cab = inCab(S.view), nah = near(S.view), g = S.sys === 'gls'; UT.value = S.clk % 3600; drawRays(); drawPaths(); drawTrace(); drawBeams(); drawAngles();
  VWAVE.g.visible = g && S.vdb && !cab && !nah && !stnOff() && !jam(); VWN.g.visible = g && S.vdb && S.view === 'sta'; JWAVE.g.visible = S.failE === 'jam' && S.ac.nm < 3.02 && !cab; for (const w of [VWAVE, VWN, JWAVE]) if (w.g.visible) w.step();
  COV.gbas.visible = S.cov === 'gbas' && !cab; COV.mls.visible = (S.cov === 'mls' || S.cov === 'both') && !cab; COV.back.visible = (S.cov === 'back' || S.cov === 'both') && !cab; DOME.visible = S.dome && !cab; IONOM.visible = S.iono === 'storm' && !cab && !nah && S.view !== 'top'; ILSF.visible = S.sys === 'ils' && !cab && !nah;
}
