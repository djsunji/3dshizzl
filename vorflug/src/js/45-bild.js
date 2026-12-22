// Zeichnungen im Bild: geflogene und geplante Bahnen, Treffpunkt, Peillinie, 70°-Sektor des Überholten, Lichtsektoren, Lichter der Dörfer
// und der Piste bei Nacht, Spur am Boden.
const MAG = '#d6246e', NAVY = '#12408f', AMB = '#f2a516';
const PTH = tubes(4), PLAN = tubes(2.2), BRL = tubes(2.4), GRD = tubes(2); for (const m of [PTH, PLAN, BRL, GRD]) { m.renderOrder = 4; m.raycast = () => {}; scene.add(m); }
const MEET = (() => { const g = group(scene), m = tubes(2.4); tubeGeo([{ p: [...Array(48)].map((_, i) => V(Math.cos(i / 48 * TAU) * 0.13, 0, Math.sin(i / 48 * TAU) * 0.13)), c: '#e0364b', closed: true }], m.geometry); g.add(m); m.renderOrder = 4; return g; })();
const serP = (R, a, b) => { const o = [], n = Math.max(1, Math.ceil((b - a) / 1.0)); for (let i = 0; i <= n; i++) { const p = RA.at(R, lerp(a, b, i / n)); o.push(V(p.x, Y(p.ft), p.z)); } return o; };
let pk = '';
function drawPaths() {
  const R = run(), on = S.paths && S.mode !== 'light' && S.view !== 'pilot' && S.view !== 'close', big = S.mode === 'int' && S.view !== 'field' && S.view !== 'top'; PTH.visible = PLAN.visible = GRD.visible = on && !big; const t = Math.round(S.t * 4) / 4;
  MEET.visible = on && S.mode === 'enc' && !!R.A0; if (MEET.visible) MEET.position.set(RA.EC.x, Y(RA.EC.ft), RA.EC.z);
  const k = R.k0 + '|' + t; if (!PTH.visible || k === pk) return; pk = k; const L = [], P = [], E = runEnd();
  const add = (r, c, r0) => { if (t > 0.5) L.push({ p: serP(r, 0, t), c, a: 0.95 }); if (R.end - t > 1) P.push({ p: serP(r, t, R.end), c, a: 0.75, dash: Math.max(4, Math.round((R.end - t) / 2.2)) }); if (r0 && r0 !== r) P.push({ p: serP(r0, Math.max(t, R.manT || 0), Math.min(R.end, R.T + 6)), c: '#e0364b', a: 0.5, dash: 26 }); };
  add(R.A, MAG, R.A0); add(R.B, NAVY, R.B0); if (R.C && S.view === 'top') add(R.C, '#64748b');
  tubeGeo(L.length ? L : [{ p: [V(0, -9, 0), V(0, -9.1, 0)], c: MAG }], PTH.geometry); tubeGeo(P.length ? P : [{ p: [V(0, -9, 0), V(0, -9.1, 0)], c: MAG }], PLAN.geometry);
  GRD.visible = false;
}
function drawBearing() {
  const R = run(); BRL.visible = S.mode === 'enc' && S.paths && S.view !== 'pilot' && S.view !== 'close' && POS.A && POS.B && S.t < R.T + 3; if (!BRL.visible) return;
  const a = POS.A.v, b = POS.B.v; tubeGeo([{ p: [a, b], c: steady() ? '#e0364b' : '#22a35a', a: 0.8, dash: 18 }], BRL.geometry);
}
// Peilung ab eigener Nase und ob sie steht (Vergleich der wahren Peilung über 3 s)
function relB() { const a = POS.A.p, b = POS.B.p; return RA.w1(RA.brg(a, b) - a.trk); }
function steady() { const R = run(); if (!R.A || !R.B) return false; const t = S.t, u = Math.max(0, t - 2), v = t < 2 ? t + 2 : t, q = x => RA.brg(RA.at(R.A, x), RA.at(R.B, x)), d = x => Math.hypot(RA.at(R.A, x).x - RA.at(R.B, x).x, RA.at(R.A, x).z - RA.at(R.B, x).z); return Math.abs(RA.w1(q(v) - q(u))) < 0.7 && d(v) < d(u) - 0.004; }

/* ---------- Sektoren als flache Fächer ---------- */
function faecher(a0, a1, c, op) {
  const n = Math.max(6, Math.round((a1 - a0) / 3)), pos = [0, 0, 0], r = [0], ix = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n) * DEG; pos.push(Math.cos(a), 0, Math.sin(a)); r.push(1); if (i) ix.push(0, i, i + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aR', new T.Float32BufferAttribute(r, 1)); g.setIndex(ix);
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { uC: { value: new T.Color(c) }, uO: { value: op } }, vertexShader: 'attribute float aR; varying float r; void main(){ r = aR; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 uC; uniform float uO; varying float r; void main(){ gl_FragColor = vec4(uC, uO * (1.0 - 0.75 * smoothstep(0.35, 1.0, r)) + 0.35 * uO * step(0.985, r)); }', transparent: true, depthWrite: false, side: T.DoubleSide })); m.renderOrder = 3; m.raycast = () => {}; m.frustumCulled = false; return m;
}
const ARCS = group(scene); ARCS.add(faecher(-110, 0, '#ff2a22', 0.62), faecher(0, 110, '#14c853', 0.55), faecher(110, 250, '#ffffff', 0.55));
const SEC70 = group(scene); SEC70.add(faecher(110, 250, '#f2a516', 0.6));
function drawSectors() {
  const R = run(); ARCS.visible = S.mode === 'light' && S.arcs && S.view !== 'eye' && !!POS.B; if (ARCS.visible) { ARCS.position.copy(POS.B.v); ARCS.rotation.y = headRot(POS.B.p.trk); ARCS.scale.setScalar(NOW.B.L * 0.001 * 1.75); }
  const who = R.rule === 'over' ? (R.give === 'own' ? 'B' : 'A') : null; SEC70.visible = S.mode === 'enc' && !!who && S.view !== 'pilot' && S.view !== 'close' && S.paths; if (SEC70.visible) { SEC70.position.copy(POS[who].v); SEC70.rotation.y = headRot(POS[who].p.trk); SEC70.scale.setScalar(1.0); }
}
/* ---------- Nacht: Fenster der Dörfer, Lichter der Piste ---------- */
const NLI = (() => {
  const pos = [], col = [], c = new T.Color(), R = rnd(23); for (const v of VILLAGES) for (const h of v.houses) if (R() < 0.75) { pos.push(h[0], hAt(h[0], h[1]) + 0.004, h[1]); c.set(R() < 0.8 ? '#ffc477' : '#fff0d0'); const k = 0.35 + 0.5 * R(); col.push(c.r * k, c.g * k, c.b * k); } for (const f of FARMS) { pos.push(f[0], hAt(f[0], f[1]) + 0.004, f[1]); col.push(0.55, 0.42, 0.25); }
  const y = Y(THR_FT) + 0.0015; for (let x = -1.3; x <= 1.301; x += 0.06) for (const s of [-1, 1]) { pos.push(x, y, s * 0.024); col.push(1, 0.95, 0.8); } for (let z = -0.022; z <= 0.023; z += 0.0055) { pos.push(1.302, y, z); col.push(0.1, 1, 0.35); pos.push(-1.302, y, z); col.push(1, 0.1, 0.08); } for (let i = 1; i <= 15; i++) for (const z of [-0.004, 0, 0.004]) { pos.push(1.3 + i * 0.06, y, z); col.push(1, 0.97, 0.88); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); const m = new T.Points(g, new T.PointsMaterial({ map: GLOW, size: 5, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: true })); m.visible = false; m.raycast = () => {}; m.renderOrder = 2; scene.add(m); themeHooks.push(d => { m.visible = d; }); return m;
})();
const RWYL = [['#f4f6f8', 6.5], ['#2b3038', 4]].map(([c, w], i) => { const m = tubes(w, { depthTest: false }); m.renderOrder = 3 + i * 0.1; tubeGeo([{ p: [V(THR09.x, Y(THR_FT) + 0.003, 0), V(THR27.x, Y(THR_FT) + 0.003, 0)], c }], m.geometry); m.visible = false; m.raycast = () => {}; scene.add(m); return m; });
