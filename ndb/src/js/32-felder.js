// Was man sonst nicht sieht, bei Waldau: Wellenringe des NDB (Abstand = echte Wellenlänge), Abstrahlung als Körper, Kegel über der Station, Weg
// der Welle, Zeiger der Nadel, Echo vom Berg, Störwelle des Gewitters und die Peilrose um das Flugzeug (Rumpffehler, Querlage).
const FU = { uT: { value: 0 }, uDark: { value: 0 } }; themeHooks.push(d => { FU.uDark.value = d ? 1 : 0; });
const FVS = 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
const VY = THR_FT * FTK + 0.005, FTILT = Math.tan(1.6 * DEG), FRAD = 17;
const VFLD = new T.Mesh((() => { const na = 180, nr = 40, p = [], ix = []; for (let j = 0; j <= nr; j++) { const r = 0.02 * Math.pow(FRAD / 0.02, j / nr); for (let i = 0; i <= na; i++) { const a = TAU * i / na; p.push(STN.x + Math.sin(a) * r, VY + r * FTILT, STN.z - Math.cos(a) * r); } } for (let j = 0; j < nr; j++) for (let i = 0; i < na; i++) { const o = j * (na + 1) + i; ix.push(o, o + 1, o + na + 1, o + 1, o + na + 2, o + na + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); return g; })(),
  new T.ShaderMaterial({ uniforms: FU, vertexShader: FVS, transparent: true, depthWrite: false, side: T.DoubleSide, extensions: { derivatives: true }, fragmentShader: `uniform float uT; uniform float uDark; varying vec3 vW;
void main(){ vec2 p = vec2(vW.x - (${STN.x.toFixed(4)}), vW.z - (${STN.z.toFixed(4)})); float r = length(p), ph = r / ${STN.lam.toFixed(4)} * 6.2831853 - uT * 2.2, cr = pow(0.5 + 0.5 * cos(ph), 5.0);
  float str = clamp(1.25 / (0.7 + 0.22 * r), 0.25, 1.0), edge = smoothstep(${FRAD.toFixed(1)}, ${(FRAD * 0.55).toFixed(1)}, r) * smoothstep(0.02, 0.15, r); vec3 c = mix(vec3(0.16, 0.45, 0.98), vec3(0.75, 0.88, 1.0), 0.45 * cr);
  gl_FragColor = vec4(c, (0.08 + 0.66 * cr) * str * edge); }` })); VFLD.renderOrder = 3; VFLD.frustumCulled = false; VFLD.raycast = () => {}; scene.add(VFLD);
/* ---------- Abstrahlung: rundum gleich, nach oben fast nichts ---------- */
const lobMat = (c, o) => new T.ShaderMaterial({ uniforms: { uC: { value: new T.Color(c) }, uO: { value: o || 0.34 } }, transparent: true, depthWrite: false, side: T.DoubleSide, extensions: { derivatives: true },
  vertexShader: 'attribute vec2 aG; varying vec2 vG; varying vec3 vN; varying vec3 vE; void main(){ vG = aG; vec4 w = modelMatrix * vec4(position, 1.0); vN = mat3(modelMatrix) * normal; vE = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: 'uniform vec3 uC; uniform float uO; varying vec2 vG; varying vec3 vN; varying vec3 vE; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vE))); vec2 g = abs(fract(vG) - 0.5), w = fwidth(vG); float ln = max(smoothstep(0.5 - w.x * 1.4, 0.5, g.x) * smoothstep(0.6, 0.2, w.x), smoothstep(0.5 - w.y * 1.4, 0.5, g.y) * smoothstep(0.6, 0.2, w.y)); gl_FragColor = vec4(mix(uC, vec3(1.0), 0.25 * f + 0.25 * ln), uO * (0.5 + 0.9 * f * f) + 0.24 * ln); }' });
const BODYR = 5, BODY = mesh((() => { const p = [], g = [], ix = [], na = 96, ne = 40; for (let j = 0; j <= ne; j++) for (let i = 0; i <= na; i++) { const e = 89.5 * j / ne * DEG, a = i / na * TAU, r = BODYR * Math.cos(e); p.push(Math.sin(a) * Math.cos(e) * r, Math.sin(e) * r, -Math.cos(a) * Math.cos(e) * r); g.push(i / na * 24, e / DEG / 10); } for (let j = 0; j < ne; j++) for (let i = 0; i < na; i++) { const o = j * (na + 1) + i; ix.push(o, o + 1, o + na + 1, o + 1, o + na + 2, o + na + 1); } const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(p, 3)); G.setAttribute('aG', new T.Float32BufferAttribute(g, 2)); G.setIndex(ix); G.computeVertexNormals(); return G; })(), lobMat(CGW, 0.3), scene, [STN.x, VY, STN.z]); BODY.renderOrder = 4; BODY.raycast = () => {};
/* ---------- Kegel ---------- */
const CONEH = 3.6, CONEM = (() => { const R = CONEH * Math.tan(CONE * DEG), g = new T.CylinderGeometry(R, 0.001, CONEH, 72, 12, true); g.translate(0, CONEH / 2, 0); const u = g.attributes.uv, a = new Float32Array(u.count * 2); for (let i = 0; i < u.count; i++) { a[i * 2] = u.getX(i) * 24; a[i * 2 + 1] = u.getY(i) * 6; } g.setAttribute('aG', new T.BufferAttribute(a, 2)); return mesh(g, lobMat(CBAD, 0.3), scene, [STN.x, VY, STN.z]); })(); CONEM.renderOrder = 4.2; CONEM.raycast = () => {};
/* ---------- Linien ---------- */
const LINKM = tubes(3.2, { depthTest: false }), NDLM = tubes(3.4, { depthTest: false }), ECHM = tubes(2.6, { depthTest: false }), STOM = tubes(3, { depthTest: false }); [[LINKM, 8], [NDLM, 9], [ECHM, 7], [STOM, 7]].forEach(([m, o]) => { m.renderOrder = o; scene.add(m); });
const MTP = V(MTN.x, hAt(MTN.x, MTN.z) + 0.05, MTN.z);
/* ---------- Peilrose um das Flugzeug (Nahansicht) ---------- */
const ROSE = group(scene), ROSEL = tubes(2), ROSEW = tubes(3.4, { depthTest: false }), RR0 = 0.036; ROSE.add(ROSEL); scene.add(ROSEW); ROSEL.renderOrder = 6; ROSEW.renderOrder = 9;
{ const L = [{ p: [...Array(120)].map((_, i) => V(Math.cos(i * 3 * DEG) * RR0, 0, Math.sin(i * 3 * DEG) * RR0)), c: '#ffffff', closed: true, a: 0.9 }]; for (let a = 0; a < 360; a += 15) { const k = a % 45 ? 0.95 : 0.88; L.push({ p: [V(Math.cos(a * DEG) * RR0 * k, 0, Math.sin(a * DEG) * RR0 * k), V(Math.cos(a * DEG) * RR0, 0, Math.sin(a * DEG) * RR0)], c: a % 90 === 45 ? CAMB : '#ffffff' }); } tubeGeo(L, ROSEL.geometry); }
const roseP = (tb, k) => { const d = dirT(tb), p = OWN.position; return V(p.x + d.x * RR0 * k, p.y + 0.004, p.z + d.z * RR0 * k); };
const inQuiz = () => !!S.quiz || !!S.find && !S.find.done;
function drawLines() {
  const a = S.ac, reg = a.reg, far = !reg && !['stn', 'loop', 'ac'].includes(S.view), q = inQuiz(), p = OWN.position, A = V(STN.x, antY(), STN.z), sg = !RX.off, L0 = Math.max(2.5, hDist(a));
  LINKM.visible = far && !q && sg; if (LINKM.visible) tubeGeo([{ p: seg(A, p, 40), c: '#ffffff', a: 0.95 }], LINKM.geometry);
  NDLM.visible = far && !q; if (NDLM.visible) { const d = dirT(a.trk + ND.a); tubeGeo([{ p: seg(p, V(p.x + d.x * L0, lerp(p.y, A.y, 0.98), p.z + d.z * L0), 40), c: CNDL, a: 1, a1: 0.35 }], NDLM.geometry); }
  ECHM.visible = far && !q && S.echo; if (ECHM.visible) tubeGeo([{ p: seg(A, MTP, 40), c: CBAD }, { p: seg(MTP, p, 40), c: CBAD }], ECHM.geometry);
  const ac = S.view === 'ac' && !reg; ROSE.visible = ROSEW.visible = ac; if (ac) { ROSE.position.set(p.x, p.y + 0.004, p.z); ROSE.rotation.y = headRot(a.trk); const n = a.trk + ND.a; tubeGeo([{ p: seg(roseP(RX.tb, 2.1), roseP(RX.tb, 0.12), 10), c: '#ffffff', dash: 9 }, { p: seg(roseP(n, 0.05), roseP(n, 1.3), 10), c: CNDL }, { p: [roseP(n + 4, 1.16), roseP(n, 1.32), roseP(n - 4, 1.16)], c: CNDL }], ROSEW.geometry); }
}
const hDist = p => dKm(p, STN);
function showFields() {
  FU.uT.value = WT; const reg = isReg(), far = !reg && !['stn', 'loop', 'ac'].includes(S.view); ENV.visible = !reg; ADFA.position.set(TYPES.a321.len * 0.13, 0.00212, 0); ADFA.visible = S.view === 'ac' || S.view === 'chase';
  VFLD.visible = far && S.waves && !failed(); BODY.visible = far && S.pat && !failed(); CONEM.visible = far && S.cone;
}
