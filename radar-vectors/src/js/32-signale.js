// Was man sonst nicht sieht: Radarstrahlen, Abdeckung des PAR, Sektoren mit Mindesthöhen, Achse und Gleitweg, Kurs- und Wegpfeile,
// Winkel beim Einfangen, zulässiger Fehler, Orte der letzten Radarbilder, Funkverbindung zum Lotsen.
const FVS = 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
const UT = { value: 0 }, UDK = { value: 0 }; themeHooks.push(d => { UDK.value = d ? 1 : 0; });
const sMat = (u, vs, fs, o) => new T.ShaderMaterial(Object.assign({ uniforms: Object.assign({ uT: UT, uDark: UDK }, u), vertexShader: vs || FVS, fragmentShader: 'uniform float uT; uniform float uDark; varying vec3 vW;\nfloat lnw(float d, float w){ return 1.0 - smoothstep(w * 0.6, w * 1.6, abs(d)); }\n' + fs, transparent: true, depthWrite: false, side: T.DoubleSide, extensions: { derivatives: true } }, o));
const add = (m, o, p) => { m.renderOrder = o; m.frustumCulled = false; m.raycast = () => {}; (p || scene).add(m); return m; };
const lin = (a, b, n) => [...Array(n + 1)].map((_, i) => a + (b - a) * i / n);
// Lange Linien fein unterteilt: die Strichbreite hängt am Kameraabstand jedes Punktes
const fine = (a, b, n) => lin(0, 1, n).map(u => a.clone().lerp(b, u));
const POS = r => V(r.x, Y(r.ft) + 0.004, r.z), PARP = V(PAR.x, THR_EL + 0.005, PAR.z), ASRP = V(ASR.x, THR_EL + 0.017, ASR.z);

/* ---------- Strahlen: aP = (Entfernung, Winkel quer zum Schwenk, Seite) ---------- */
function beamMesh(kind, R, q0, q1, bw, col, O) {
  const P = [], ix = [], nr = 24, nq = 16; for (const s of [-1, 1]) for (let i = 0; i <= nr; i++) for (let j = 0; j <= nq; j++) P.push(R * Math.pow(i / nr, 1.6), q0 + (q1 - q0) * j / nq, s);
  const N = (nr + 1) * (nq + 1), I = (s, i, j) => s * N + i * (nq + 1) + j; for (let s = 0; s < 2; s++) for (let i = 0; i < nr; i++) for (let j = 0; j < nq; j++) ix.push(I(s, i, j), I(s, i + 1, j), I(s, i, j + 1), I(s, i, j + 1), I(s, i + 1, j), I(s, i + 1, j + 1));
  for (const j of [0, nq]) for (let i = 0; i < nr; i++) ix.push(I(0, i, j), I(0, i + 1, j), I(1, i, j), I(1, i, j), I(0, i + 1, j), I(1, i + 1, j)); for (let j = 0; j < nq; j++) ix.push(I(0, nr, j), I(0, nr, j + 1), I(1, nr, j), I(1, nr, j), I(0, nr, j + 1), I(1, nr, j + 1));
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(ix);
  const vs = `uniform float uTh; uniform vec3 uO; varying vec3 vW; varying vec3 vP; const float D = 0.01745329; void main(){ vP = position; float r = position.x, th = (uTh + position.z * ${(bw / 2).toFixed(2)}) * D, q = position.y * D; vec3 w = ${kind === 'el' ? 'vec3(cos(q) * r, tan(th) * r, -sin(q) * r)' : 'vec3(cos(th) * r, tan(q) * r, -sin(th) * r)'}; w += uO; vW = w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`;
  return add(new T.Mesh(g, sMat({ uTh: { value: 0 }, uO: { value: O }, uC: { value: new T.Color(col) }, uR: { value: R }, uHit: { value: 0 }, uA: { value: 1 }, uQ: { value: new T.Vector2(q0, q1) } }, vs, `uniform vec3 uC; uniform float uR; uniform float uHit; uniform float uA; uniform vec2 uQ; varying vec3 vP;
void main(){ float r = vP.x / uR, k = r * 26.0; float w = pow(0.5 + 0.5 * cos(6.28318 * (k - uT * 2.6)), 3.0); w = mix(w, 0.35, smoothstep(0.25, 0.7, fwidth(k)));
  float ed = min(vP.y - uQ.x, uQ.y - vP.y), e = lnw(ed, fwidth(vP.y) * 1.3); float a = (0.2 + 0.24 * w + 0.35 * uHit) * smoothstep(1.0, 0.55, r) + e * 0.35 * smoothstep(1.0, 0.6, r); gl_FragColor = vec4(mix(uC, vec3(1.0), 0.18 * w + 0.35 * uHit), min(a, 0.85) * uA); }`)), 4);
}
const BM = { az: beamMesh('az', 17.5, PARC.e0 + 0.7, PARC.e1, 0.9, COL.az, PARP), el: beamMesh('el', 17.5, -PARC.az, PARC.az, 0.6, COL.el, PARP), asr: beamMesh('az', 40, 0.3, 13, 1.6, COL.asr, ASRP) };
const HIT = add(new T.Mesh(new T.RingGeometry(0.8, 1, 48), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, fog: false })), 9);
const BEAM = { az: 0, el: 3, hit: -9 }; const SWEEP = 2.4;                      // ein Schwenk in s, gegenüber der Wirklichkeit verlangsamt
const tri = u => { const v = ((u % 2) + 2) % 2; return v < 1 ? v : 2 - v; }, hdg2 = p => Math.atan2(-(p.z - ASR.z), p.x - ASR.x) / DEG;
function drawBeams() {
  const cab = inCab(S.view), b = S.beam, a = S.ac, t = S.clk; let h = 0;
  const turn = Math.floor(t / SWEEP) % 2, on = { az: b === 'az' || (b === 'both' && turn === 0), el: b === 'el' || (b === 'both' && turn === 1), asr: b === 'asr' };
  BEAM.az = lerp(-PARC.az, PARC.az, tri(t / SWEEP)); BEAM.el = lerp(PARC.e0 + 0.7, PARC.e1, tri(t / SWEEP)); BEAM.asr = -(t / SCAN.asr * 360) % 360;
  PARAZ.rotation.y = BEAM.az * DEG; PAREL.rotation.z = BEAM.el * DEG; ASRR.rotation.y = BEAM.asr * DEG;
  for (const k in BM) { const m = BM[k]; m.visible = on[k] && !cab; if (!m.visible) continue; m.material.uniforms.uTh.value = BEAM[k]; m.material.uniforms.uA.value = S.view === 'chase' ? 0.45 : 1; const d = k === 'asr' ? Math.abs(w180(BEAM.asr - hdg2(a))) / 3 : Math.abs(BEAM[k] - (k === 'az' ? parAz(a) : parEl(a))), ok = k === 'asr' || inPar(a), q = ok ? Math.max(0, 1 - d / 0.9) : 0; m.material.uniforms.uHit.value = q; if (q > 0.35) { BEAM.hit = t; BEAM.k = k; } }
  const u = (t - BEAM.hit) / 0.7; HIT.visible = u >= 0 && u < 1 && !cab && b !== 'none' && !near(S.view); if (HIT.visible) { HIT.position.copy(OWN.position); HIT.quaternion.copy(camera.quaternion); HIT.scale.setScalar(camera.position.distanceTo(OWN.position) * PX.k * (24 + 40 * u)); HIT.material.opacity = 1 - u; HIT.material.color.set(COL[BEAM.k] || '#fff').lerp(new T.Color('#fff'), 0.45); }
}

/* ---------- Abdeckung des PAR ---------- */
const COVB = (() => {
  const g = group(scene), R = PARC.nm * NMK, P = (r, a, e) => V(PAR.x + Math.cos(a * DEG) * r, THR_EL + 0.004 + r * Math.tan(e * DEG), PAR.z - Math.sin(a * DEG) * r), p = [], ix = [], L = [], e0 = 0.2, e1 = PARC.e1, A = lin(-10, 10, 12);
  const quad = (a, b, c, d) => { const n = p.length / 3; for (const q of [a, b, c, d]) p.push(q.x, q.y, q.z); ix.push(n, n + 1, n + 2, n, n + 2, n + 3); };
  for (let i = 0; i < 12; i++) { quad(P(0, 0, 0), P(R, A[i], e1), P(R, A[i + 1], e1), P(0, 0, 0)); quad(P(R, A[i], e0), P(R, A[i + 1], e0), P(R, A[i + 1], e1), P(R, A[i], e1)); }
  for (const s of [-10, 10]) { quad(P(0, 0, 0), P(R, s, e0), P(R, s, e1), P(0, 0, 0)); L.push({ p: fine(P(0, 0, 0), P(R, s, e0), 60), c: COL.az }, { p: fine(P(0, 0, 0), P(R, s, e1), 60), c: COL.az }, { p: [P(R, s, e0), P(R, s, e1)], c: COL.az }); }
  for (const e of [e0, e1]) L.push({ p: A.map(a => P(R, a, e)), c: COL.az });
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(p, 3)); geo.setIndex(ix); add(new T.Mesh(geo, new T.MeshBasicMaterial({ color: COL.az, transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide, fog: false })), 5, g); const t = tubes(2.4); tubeGeo(L, t.geometry); add(t, 5.1, g); return g;
})();

/* ---------- Mindesthöhen: Körper vom Boden bis zur Höhe, die der Lotse nicht unterschreitet ---------- */
const SCOL = ['#22c55e', '#eab308', '#f97316', '#ef4444'];
const MVAG = (() => {
  const g = group(scene);
  SECT.forEach((s, i) => { const y = Y(s.ft), c = SCOL[i], L = []; for (const [x0, x1, z0, z1] of s.r) {
    const top = new T.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, (z0 + z1) / 2);
    add(new T.Mesh(top, sMat({ uC: { value: new T.Color(c) } }, null, 'uniform vec3 uC; void main(){ vec2 q = abs(fract(vW.xz / 2.0 - 0.5) - 0.5), w = fwidth(vW.xz / 2.0); float l = max(lnw(q.x, w.x), lnw(q.y, w.y)) * (1.0 - smoothstep(0.1, 0.4, max(w.x, w.y))); gl_FragColor = vec4(uC, 0.2 + 0.22 * l); }')), 5 + i * 0.01, g);
    L.push({ p: [V(x0, y, z0), V(x1, y, z0), V(x1, y, z1), V(x0, y, z1)].flatMap((a, k, A) => fine(a, A[(k + 1) % 4], 24)), c }); }
  const t = tubes(2.2); tubeGeo(L, t.geometry); add(t, 5.2, g); });
  // Wände an den Stufen zwischen den Sektoren
  const wall = (x0, z0, x1, z1, a, b, c) => { const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute([x0, Y(a), z0, x1, Y(a), z1, x1, Y(b), z1, x0, Y(b), z0], 3)); G.setIndex([0, 1, 2, 0, 2, 3]); add(new T.Mesh(G, new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide, fog: false })), 4.9, g); };
  wall(-5, -34, -5, -5, 3500, 7500, SCOL[1]); wall(-14, -34, -14, -5, 7500, 12000, SCOL[2]); wall(3, 4, 38, 4, 3500, 13000, SCOL[3]); wall(-5, 2, 3, 2, 3500, 13000, SCOL[3]); wall(3, 2, 3, 4, 3500, 13000, SCOL[3]); wall(-5, -5, -5, 2, 3500, 13000, SCOL[3]); wall(-14, -5, -5, -5, 7500, 13000, SCOL[3]);
  return g;
})();

/* ---------- Achse und Gleitweg mit Marken je NM ---------- */
const PATHM = add(tubes(2.8), 6), PLANM = add(tubes(1.8), 5.8), MARK = add(tubes(2.6, { depthTest: false }), 8), LINKM = add(flowTubes(3.4, 1.6), 7.2), WINDM = add(flowTubes(2.6, 0.9), 6.4), BOXM = add(tubes(2.6, { depthTest: false }), 8.1); let pathK = '', planK = '';
const GPp = (nm, r) => V(xOf(nm), Y(pathFt(nm)), -(r || 0)), GND = nm => V(xOf(nm), Math.max(THR_EL, hAt(xOf(nm), 0)) + 0.012, 0);
function drawPath() {
  PATHM.visible = S.path && !near(S.view) && !(S.low && (inCab(S.view) || S.view === 'chase')); const far = S.scn === 'vec' || S.scn === 'thru' || S.scn === 'gv' ? 14 : 10.5, k = far + '|' + inCab(S.view); if (k !== pathK) { pathK = k; const L = [{ p: fine(GPp(0), GPp(far), 160), c: COL.path, a: 0.95, a1: 0.6 }]; if (!inCab(S.view)) { L.push({ p: fine(GND(0), GND(far), 160), c: COL.path, a: 0.8, a1: 0.5, dash: 60 }); for (let n = 1; n <= far; n++) L.push({ p: [GND(n), GPp(n)], c: COL.path, a: n % 5 ? 0.4 : 0.8 }); } tubeGeo(L, PATHM.geometry); }
  PLANM.visible = S.plan && !live() && !inCab(S.view) && !near(S.view); if (planK !== FL_KEY) { planK = FL_KEY; const p = []; if (!live()) for (let i = 0; i < FL.S.length; i += 6) { const q = FL.S[i]; if (q[8] === 'roll') break; p.push(V(q[0], Y(q[2]) + 0.004, q[1])); } tubeGeo(p.length > 1 ? [{ p, c: '#ffffff', a: 0.75, a1: 0.75, dash: 110 }] : [], PLANM.geometry); }
}
/* ---------- Pfeile: Kurs (weiss) und Weg über Grund (magenta), Winkel beim Einfangen, Orte der letzten Bilder ---------- */
const ARR = { p: null, q: null }; const wingR = (p, d, s, r) => { const n = V(-d.z, 0, d.x); return [p.clone().addScaledVector(d, -r * 2).addScaledVector(n, s * r), p.clone()]; };
function drawMarks() {
  const a = S.ac, L = [], cab = inCab(S.view), o = POS(a), sc = camera.position.distanceTo(o); ARR.p = ARR.q = null;
  if (S.arrows && !cab && !near(S.view)) { const l = sc * 0.2, r = sc * 0.009; for (const [h, c, k] of [[a.hdg, COL.cmd, 'p'], [a.trk, COL.trk, 'q']]) { const t = dirT(h), d = V(t.x, 0, t.z), e = o.clone().addScaledVector(d, l); ARR[k] = e; L.push({ p: [o, e], c }, { p: wingR(e, d, 1, r), c }, { p: wingR(e, d, -1, r), c }); } }
  const I = FL.s.int; if (S.angle && I && !cab && !near(S.view) && !live()) { const x = xOf(I.nm), c = V(x, Y(I.ft), -(FL.s.side || 1) * 0.0), h = 90 + 0, back = (270 - 180), aIn = (FL.s.side > 0 ? 90 - I.ang : 90 + I.ang), R = 4.2, P = (t, r) => { const d = dirT(t); return c.clone().add(V(d.x * r, 0, d.z * r)); }, col = I.ang <= 45.5 ? COL.ok : COL.bad; L.push({ p: fine(P(back, 0), P(back, R), 12), c: col }, { p: fine(P(aIn, 0), P(aIn, R), 12), c: col }, { p: lin(back, aIn, 24).map(t => P(t, R * 0.7)), c: col }); ARR.ang = P((back + aIn) / 2, R * 0.95); } else ARR.ang = null;
  if (S.pics !== 'none' && !cab && !near(S.view)) { const q = S.pics === 'asr' ? SCAN.asr : SCAN.par, t0 = Math.floor(S.t / q) * q, c = S.pics === 'asr' ? COL.asr : COL.az, r = 0.028; for (let i = 0; i < (q > 2 ? 4 : 9); i++) { const t = t0 - i * q; if (t < 0) break; const s = at(FL, t), m = POS(s), dd = dirT(s.trk), n = V(-dd.z, 0, dd.x); L.push({ p: lin(0, 360, 28).map(g => m.clone().addScaledVector(n, Math.cos(g * DEG) * r).add(V(0, Math.sin(g * DEG) * r, 0))), c, a: 1 - i / (q > 2 ? 5 : 11) }); } }
  MARK.visible = L.length > 0; if (L.length) tubeGeo(L, MARK.geometry);
  // Rahmen des zulässigen Fehlers am Flugzeug
  BOXM.visible = S.acc && !cab && !near(S.view); if (BOXM.visible) { const d = parD(a), w = errAz(d) / 1000, h = errEl(d) / 1000, z = -Math.max(-9, Math.min(9, 0)), y = Y(pathFt(a.nm)), P = (sz, sy) => V(a.x, y + sy * h, z + sz * w); tubeGeo([{ p: [P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)], closed: true, c: COL.az }, { p: [P(-1, 0), P(1, 0)], c: COL.az, a: 0.5 }, { p: [P(0, -1), P(0, 1)], c: COL.el, a: 0.6 }], BOXM.geometry); }
  // Funk: nur während der Lotse spricht
  const tk = S.link && callMsg && callMsg.s === 'Controller' && performance.now() < callT - 900 && !cab && !near(S.view) && S.view !== 'chase'; LINKM.visible = !!tk; if (tk) { const v = V(0.22, THR_EL + 0.045, -0.285); tubeGeo([{ p: fine(v, o, 40), c: '#ffffff', a: 0.9, a1: 0.9, dash: Math.max(3, v.distanceTo(o) * 0.7) }], LINKM.geometry); }
  WINDM.visible = S.scn === 'drift' && S.wk > 0 && !cab; if (WINDM.visible) { const w = dirT(S.wd + 180), R = []; for (let i = -3; i <= 3; i++) for (let j = -1; j <= 1; j++) { const c = V(10 + i * 4.4 + j * 0.8, Y(a.ft) - 0.05, -8 + j * 3.4); R.push({ p: fine(c, c.clone().add(V(w.x * 2, 0, w.z * 2)), 10), c: COL.wind, a: 0.75, a1: 0.75, dash: 3 }); } tubeGeo(R, WINDM.geometry); }
}
function showSignals() { UT.value = S.clk % 3600; const c = inCab(S.view) || near(S.view); drawPath(); drawBeams(); drawMarks(); COVB.visible = S.cov && !c; MVAG.visible = S.mva && !c; }
