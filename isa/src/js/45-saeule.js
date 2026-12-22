// Luftsäule über dem Engadin: Glasprisma 11 × 5 km bis 82,000 ft in echtem Massstab. Farbe = Temperatur, Punkte = Luft (Anzahl nach
// der Dichte), Kurven für Temperatur, Druck und Dichte auf der Rückwand, Tropopause, Druckflächen, Ballon, Flugzeuge in ihrer Höhe.
const CX = 3.2, CZ = -2.6, CW = 5.5, CD = 2.5, CTOP = Y(82000);
const COL = group(scene), RCOL = { T: '#ff5a3c', p: '#2f8cff', r: '#19b36b' };
const tCol = (() => { const st = [[-80, '#5b3fd0'], [-56, '#3565e0'], [-30, '#4fb3f0'], [0, '#8fe0c8'], [15, '#ffd166'], [40, '#ff5a3c']].map(([t, c]) => [t, new T.Color(c)]); return (t, o) => { let i = 0; while (i < st.length - 2 && t > st[i + 1][0]) i++; return o.lerpColors(st[i][1], st[i + 1][1], clamp((t - st[i][0]) / (st[i + 1][0] - st[i][0]), 0, 1)); }; })();
const TN = 256, tData = new Uint8Array(TN * 4), tTex = new T.DataTexture(tData, 1, TN, T.RGBAFormat); tTex.magFilter = tTex.minFilter = T.LinearFilter;
const wallM = new T.ShaderMaterial({ uniforms: { tT: { value: tTex }, uTop: { value: CTOP }, uA: { value: 1 } }, transparent: true, depthWrite: false, side: T.DoubleSide,
  vertexShader: 'varying float vH; varying vec2 vU; void main(){ vH = position.y; vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform sampler2D tT; uniform float uTop, uA; varying float vH; varying vec2 vU; void main(){ float u = clamp(vH / uTop, 0.0, 1.0); vec3 c = texture2D(tT, vec2(0.5, u)).rgb; float e = smoothstep(0.97, 1.0, abs(vU.x * 2.0 - 1.0)); gl_FragColor = vec4(mix(c, vec3(1.0), e * 0.6), (0.36 + 0.32 * e) * uA * (1.0 - 0.75 * smoothstep(0.9, 1.0, u))); }' });
{ const w = (l, x, z, r) => { const g = new T.PlaneGeometry(l, CTOP); g.translate(0, CTOP / 2, 0); const m = mesh(g, wallM, COL, [x, 0, z], [0, r, 0]); m.renderOrder = 1; return m; }; w(CW * 2, CX, CZ - CD, 0); w(CD * 2, CX - CW, CZ, Math.PI / 2); w(CD * 2, CX + CW, CZ, Math.PI / 2); }
/* Punkte: feste Zufallszahl u je Punkt → Höhe über die Summe der Dichte: so liegt oben weniger Luft */
const DN = COARSE ? 5000 : 9000, dotU = new Float32Array(DN), dotG = new T.BufferGeometry(), dotM = new T.ShaderMaterial({ uniforms: { uT: { value: 0 }, uS: { value: 1 } }, transparent: true, depthWrite: false,
  vertexShader: 'attribute float aR; uniform float uT, uS; varying float vA; void main(){ vec3 p = position; float k = aR * 40.0; p += 0.09 * vec3(sin(uT * 1.7 + k), sin(uT * 1.3 + k * 1.7), cos(uT * 1.5 + k * 2.3)); vec4 m = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = uS * (1.7 + 1.3 * aR) * clamp(42.0 / -m.z, 0.8, 1.35); vA = 0.55 + 0.4 * aR; }',
  fragmentShader: 'varying float vA; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; if (d > 1.0) discard; gl_FragColor = vec4(vec3(1.0), vA * (1.0 - smoothstep(0.6, 1.0, d))); }' });
{ const R = rng(4711), p = new Float32Array(DN * 3), a = new Float32Array(DN); for (let i = 0; i < DN; i++) { dotU[i] = R(); p[i * 3] = CX + (R() * 2 - 1) * CW * 0.985; p[i * 3 + 2] = CZ + (R() * 2 - 1) * CD * 0.97; a[i] = R(); } dotG.setAttribute('position', new T.BufferAttribute(p, 3)); dotG.setAttribute('aR', new T.BufferAttribute(a, 1)); }
const DOTS = new T.Points(dotG, dotM); DOTS.frustumCulled = false; DOTS.renderOrder = 2; COL.add(DOTS);
/* Kurven: x-Lage aus dem Wert */
const CVX = { T: v => CX - CW + 0.5 + (v + 85) / 125 * (CW * 2 - 1), p: v => CX - CW + 0.5 + v / 1080 * (CW * 2 - 1), r: v => CX - CW + 0.5 + v / 1.4 * (CW * 2 - 1) };
const CZP = CZ + CD, over = { depthTest: false };
const CURV = {}; for (const k of ['T', 'p', 'r']) { const m = tubes(5, over), d = tubes(2.6, over); m.renderOrder = 8; d.renderOrder = 7; COL.add(m, d); CURV[k] = { m, d }; }
const FRAME = tubes(1.8), PLINE = tubes(2.4, over), LEVL = tubes(2, over), TROL = tubes(2.6), DAL = tubes(3, over), CEILL = tubes(2.6, over); FRAME.renderOrder = 3; PLINE.renderOrder = 9; LEVL.renderOrder = 6; TROL.renderOrder = 4; DAL.renderOrder = 10; CEILL.renderOrder = 10; COL.add(FRAME, PLINE, LEVL, TROL, DAL, CEILL);
const rect = y => [V(CX - CW, y, CZ - CD), V(CX + CW, y, CZ - CD), V(CX + CW, y, CZ + CD), V(CX - CW, y, CZ + CD)];
{ const L = []; for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) L.push({ p: [V(CX + x * CW, 0, CZ + z * CD), V(CX + x * CW, CTOP, CZ + z * CD)], c: '#ffffff', a: 0.75, a1: 0.1 }); for (let h = 10000; h <= 80000; h += 10000) L.push({ p: rect(Y(h)), closed: true, c: '#ffffff', a: 0.38 }); tubeGeo(L, FRAME.geometry); }
const TROP_P = mesh(new T.PlaneGeometry(CW * 2, CD * 2).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#dfe9ff', transparent: true, opacity: 0.3, side: T.DoubleSide, depthWrite: false }), COL); TROP_P.renderOrder = 4;
const BEAD = {}; for (const k of ['T', 'p', 'r']) { const m = mesh(new T.SphereGeometry(1, 20, 14), new T.MeshBasicMaterial({ color: RCOL[k], depthTest: false }), COL), o = mesh(new T.SphereGeometry(1.45, 20, 14), new T.MeshBasicMaterial({ color: '#ffffff', depthTest: false }), COL); m.renderOrder = 12; o.renderOrder = 11; BEAD[k] = { m, o }; }
const val = (k, a) => k === 'T' ? a.t : k === 'p' ? a.p : a.r, cvPt = (k, A, ft) => V(CVX[k](val(k, A.at(ft))), Y(ft), CZP);
let colK = '';
function drawColumn() {
  const A = air(), k = [AIR_KEY, S.cT, S.cP, S.cR, S.lev, S.tro, S.da, S.pa, S.ceil, S.crh].join('|'); if (k === colK) return; const airNew = colK.split('|').slice(0, 4).join('|') !== AIR_KEY; colK = k;
  if (airNew) {
    const c = new T.Color(); for (let i = 0; i < TN; i++) { tCol(A.at(82000 * i / (TN - 1)).t, c); tData.set([c.r * 255, c.g * 255, c.b * 255, 255], i * 4); } tTex.needsUpdate = true;
    const N = 400, cum = [0]; for (let i = 1; i <= N; i++) cum.push(cum[i - 1] + A.at(82000 * (i - 0.5) / N).r); const pos = dotG.attributes.position, full = 190; const tot = cum[N];
    for (let i = 0; i < DN; i++) { const u = dotU[i] * Math.max(tot, full); if (u > tot) { pos.setY(i, -50); continue; } let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; cum[m] <= u ? a = m : b = m; } pos.setY(i, CTOP * (a + (u - cum[a]) / (cum[b] - cum[a])) / N); } pos.needsUpdate = true;
  }
  const std = isStd(), P = (q, X, n) => { const L = []; for (let i = 0; i <= n; i++) L.push(cvPt(q, X, 82000 * i / n)); return L; };
  for (const [q, on] of [['T', S.cT], ['p', S.cP], ['r', S.cR]]) { CURV[q].m.visible = on; CURV[q].d.visible = on && (!std || S.da || S.pa); if (on) { tubeGeo([{ p: P(q, A, 160), c: RCOL[q] }], CURV[q].m.geometry); if (CURV[q].d.visible) tubeGeo([{ p: P(q, ISA, 160), c: '#ffffff', a: 0.95, dash: 46 }], CURV[q].d.geometry); } }
  TROP_P.visible = TROL.visible = S.tro; TROP_P.position.set(CX, Y(A.trop), CZ); tubeGeo([{ p: rect(Y(A.trop)), closed: true, c: '#ffffff', a: 0.95 }], TROL.geometry);
  LEVL.visible = S.lev; if (S.lev) tubeGeo(LEVS.map(p => ({ p: rect(Y(A.hOf(p))), closed: true, c: '#9fd0ff', a: 0.95 })), LEVL.geometry);
  DAL.visible = S.da || S.pa; if (S.da || S.pa) { const d = daNow(), x = S.da ? CVX.r(d.r) : CVX.p(ISA.at(d.pa).p), y0 = Y(RW.ft), y1 = Y(S.da ? d.da : d.pa), L = [{ p: [V(CX - CW, y0, CZP), V(CX + CW, y0, CZP)], c: MAG }, { p: [V(CX - CW, y1, CZP), V(CX + CW, y1, CZP)], c: AMB }]; if (Math.abs(y1 - y0) > 0.02) L.push({ p: [V(x, y0, CZP), V(x, y1, CZP)], c: '#ffffff', dash: 9 }); tubeGeo(L, DAL.geometry); }
  CEILL.visible = S.ceil; if (S.ceil) tubeGeo(CEILS.map(([r, c]) => { const y = Y(ceilOf(r, S.dT)); return { p: rect(y), closed: true, c }; }), CEILL.geometry);
}
const LEVS = [850, 700, 500, 300, 200, 100], CEILS = [[500, GRN], [300, AMB], [100, RED]];
// Dichte am Platz (Druckhöhe 5,600 ft bei QNH 1013) in der Säule von heute und Höhe derselben Dichte in ISA
const daNow = () => { const pa = ISA.hOf(air().at(RW.ft).p), t = air().at(RW.ft).t; return { pa, t, r: rhoOf(pa, t, S.crh), da: daOf(pa, t, S.crh) }; };
/* ---------- Wetterballon: wächst mit T ÷ p; Schnur und Sonde ---------- */
const BAL = group(COL), BSKIN = mesh(new T.SphereGeometry(1, 40, 28), new T.MeshStandardMaterial({ color: '#fbfaf5', roughness: 0.35, transparent: true, opacity: 0.93 }), BAL), BSTR = mesh(new T.CylinderGeometry(0.018, 0.018, 1, 6), new T.MeshBasicMaterial({ color: '#f4f6fa' }), BAL), BSON = mesh(new T.BoxGeometry(0.26, 0.34, 0.26), mStd('#f7f7f4'), BAL), BPAR = mesh(new T.ConeGeometry(0.24, 0.42, 14, 1, true), mStd('#e8590c', { side: T.DoubleSide }), BAL);
{ const p = BSKIN.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < 0) { const k = 1 + y * 0.28; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); p.setY(i, y * 1.18); } } BSKIN.geometry.computeVertexNormals(); }
const balK = ft => { const a = air().at(ft), b = air().at(0); return Math.cbrt((a.t + KELV) / a.p * b.p / (b.t + KELV)); };
function placeBal() { const r = 0.42 * balK(S.h), y = Y(S.h); BAL.position.set(CX - CW - 2.6, y, CZ + 1); BSKIN.scale.setScalar(r); BSKIN.position.y = r * 1.18 + 1.35; BSTR.scale.y = 1.35; BSTR.position.y = 0.675; BPAR.position.y = 1.0; }
/* ---------- Flugzeuge in ihrer Höhe (vergrössert): Dejans Modelle ---------- */
const FLEET = [], FLG = group(COL); let fleetTry = false;
function buildFleet() {   // erst bauen, wenn sie gebraucht werden
  if (fleetTry) return; fleetTry = true;
  const put = (name, small, ft, make, len, dx, yaw) => { const g = group(FLG), it = { g, name, small, ft, dx }; try { const o = make(), b = new T.Box3().setFromObject(o), c = b.getCenter(V(0, 0, 0)), L = Math.max(b.max.x - b.min.x, b.max.z - b.min.z), h = group(g); o.position.sub(c); h.add(o); h.scale.setScalar(len / L); g.rotation.set(0, yaw, 0); } catch (e) { console.error(name, e); return; } g.position.set(CX + CW + dx, Y(ft), CZ + 1.5); FLEET.push(it); };
  put('Cessna 172', '8,000 ft', 8000, () => C172.clone(true), 3.3, 2.6, -0.35);
  put('A321neo', '37,000 ft', 37000, () => { const a = window.makeA321(T, renderer, { srgb: false }); a.ROOT.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; }); return a.ROOT; }, 4, 2.9, -0.5);
  put('Concorde', '56,000 ft', 56000, () => window.makeConcorde(T).root, 4.4, 3, -0.5);
  put('U-2', '70,000 ft', 70000, () => window.makeU2A(T).root, 3.6, 2.7, -0.5);
}
function stepColumn(now) {
  const on = S.place === 'col'; COL.visible = on; if (!on) return; drawColumn(); placeBal();
  BAL.visible = S.probe === 'balloon'; DOTS.visible = S.dots;
  if (S.view === 'box') { COL.visible = false; return; } dotM.uniforms.uT.value = now / 1000 % 1000; dotM.uniforms.uS.value = renderer.getPixelRatio() * clamp(stage.clientHeight / 700, 0.7, 1.3);
  if (S.planes) buildFleet(); FLG.visible = S.planes;
  const pr = S.probe !== 'none', A = air(), px = camera.position.distanceTo(V(CX, Y(S.h), CZP)) * PX.k; PLINE.visible = pr; if (pr) { if (PLINE._h !== S.h) { PLINE._h = S.h; tubeGeo([{ p: rect(Y(S.h)), closed: true, c: '#ffffff' }], PLINE.geometry); } }
  for (const [q, o] of [['T', S.cT], ['p', S.cP], ['r', S.cR]]) { const B = BEAD[q]; B.m.visible = B.o.visible = o && pr; if (o && pr) { const p = cvPt(q, A, S.h); B.m.position.copy(p); B.o.position.copy(p); B.m.scale.setScalar(px * 6); B.o.scale.setScalar(px * 6); } }
}
