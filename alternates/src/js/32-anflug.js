// Anflugszene: Piste in Feldern, darüber die Wolkenschicht auf der vorhergesagten Untergrenze, blau die Betriebsminima, gelb der Zuschlag für die Planung.
// Am Boden dasselbe für die Sicht: blauer und gelber Teppich ab der Schwelle, dahinter beginnt die Nebelbank bei der vorhergesagten Sicht.
const APP = new T.Group(); APP.position.x = OX; scene.add(APP);
const SL = { x0: -34, x1: 45, z: 12 }, SW = SL.x1 - SL.x0, SCX = (SL.x0 + SL.x1) / 2, RWL = 35;
const COL = { op: '#2f7de1', pl: '#f5a60b', ok: '#16a34a', bad: '#e11d2e', fc: '#64748b' };
/* ---------- Boden ---------- */
const fieldMat = new T.MeshStandardMaterial({ roughness: 0.95, metalness: 0, color: 0xffffff }), uFeld = { value: 1 };
fieldMat.onBeforeCompile = s => {
  s.uniforms.uFeld = uFeld;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vKm;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvKm = vec2(position.x, -position.y) * 0.1;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vKm; uniform float uFeld;\n' + ACKER_GLSL).replace('#include <map_fragment>', `
    { float px = max(fwidth(vKm.x), fwidth(vKm.y)); vec2 e = abs(vKm - vec2(1.75, -0.12)) - vec2(2.05, 0.42); float k = smoothstep(-0.01, 0.01, max(e.x, e.y));
      vec3 f = mix(vec3(0.40, 0.50, 0.24) * (0.95 + 0.1 * vn(vKm * 40.0)) * (0.97 + 0.06 * step(0.5, fract(vKm.y * 16.0))), acker(vKm + 40.0, px), k); diffuseColor.rgb = pow(f, vec3(2.2)) * uFeld; }`);
};
fieldMat.extensions = { derivatives: true };
const slab = new T.Mesh(new T.PlaneGeometry(SW, SL.z * 2), fieldMat); slab.geometry.translate(SCX, 0, 0); slab.rotation.x = -Math.PI / 2; slab.receiveShadow = true; APP.add(slab);
const WIDE = new T.Mesh(new T.PlaneGeometry(1600, 1600), fieldMat); WIDE.rotation.x = -Math.PI / 2; WIDE.position.y = -0.03; WIDE.visible = false; APP.add(WIDE);
const SLABB = new T.Group(); APP.add(SLABB); plateFor(SLABB, SW, SL.z * 2, SCX, 0);
const flat = (w, h, m, x, y, z, o) => { m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = -2 - 2 * (o || 1); const p = new T.Mesh(new T.PlaneGeometry(w, h), m); p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); p.receiveShadow = true; p.renderOrder = o || 1; APP.add(p); return p; };
{
  const t = canvasTex(4096, 128), g = t.g, w = 4096, h = 128, m = w / 3500, R = rndS(5); g.fillStyle = '#4a4f57'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${R() > 0.5 ? '255,255,255' : '0,0,0'},${0.03 + R() * 0.05})`; g.fillRect(R() * w, R() * h, 2, 2); }
  g.fillStyle = 'rgba(255,255,255,.92)'; g.fillRect(0, 4, w, 3); g.fillRect(0, h - 7, w, 3); for (let x = 200; x < 3300; x += 50) g.fillRect(x * m, h / 2 - 1.5, 30 * m, 3);
  [0, 1].forEach(e => { for (let k = 0; k < 8; k++) g.fillRect(e ? w - 45 * m : 6 * m, 14 + k * 13 + (k > 3 ? 4 : 0), 38 * m, 7); }); [400, 3050].forEach(x => { g.fillRect(x * m, 22, 50 * m, 20); g.fillRect(x * m, h - 42, 50 * m, 20); });
  g.fillStyle = 'rgba(18,20,22,.2)'; for (let i = 0; i < 60; i++) g.fillRect((R() < 0.5 ? 300 + R() * 500 : 2700 + R() * 500) * m, h / 2 - 20 + R() * 40, 80 * m, 3); t.t.needsUpdate = true;
  flat(RWL, 0.95, new T.MeshStandardMaterial({ map: t.t, roughness: 0.9 }), RWL / 2, 0.02, 0, 2);
  const tw = mStd('#5b6067', { roughness: 0.95 }); flat(RWL, 0.42, tw, RWL / 2, 0.012, -2.2); [0.3, 9, 17, 26, RWL - 0.3].forEach(x => flat(0.42, 2.2, tw, x, 0.011, -1.1)); flat(9, 1.6, mStd('#8b8f94', { roughness: 0.95 }), 15, 0.013, -3.2);
  const wall = mStd('#c3c9d0', { roughness: 0.7 }), glass = mStd('#33485a', { roughness: 0.15, metalness: 0.5 }), box = (l, hh, b, mt, x, y, z) => { const q = new T.Mesh(new T.BoxGeometry(l, hh, b), mt); q.position.set(x, y + hh / 2, z); q.castShadow = q.receiveShadow = true; APP.add(q); };
  box(6, 0.42, 0.6, wall, 15, 0, -4.4); box(5.8, 0.22, 0.02, glass, 15, 0.1, -4.09); box(6.2, 0.06, 0.75, mStd('#e2e6ea'), 15, 0.42, -4.4); box(1.1, 0.5, 0.8, mStd('#a9b1b8'), 20.4, 0, -4.4); box(1.1, 0.5, 0.8, mStd('#a9b1b8'), 21.8, 0, -4.4);
  const cy = (a, b, hh, mt, x, y, z) => { const q = new T.Mesh(new T.CylinderGeometry(a, b, hh, 16), mt); q.position.set(x, y + hh / 2, z); q.castShadow = true; APP.add(q); }; cy(0.09, 0.13, 1.1, wall, 10.8, 0, -4.4); cy(0.24, 0.17, 0.2, glass, 10.8, 1.1, -4.4); cy(0.25, 0.25, 0.05, wall, 10.8, 1.3, -4.4);
}
// Bäume: zwei verformte Kronenstufen auf Stamm, als Instanzen
{
  const R = rndS(19), n = 420, geo = new T.IcosahedronGeometry(0.13, 1), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const k = 0.82 + 0.3 * Math.abs(Math.sin(p.getX(i) * 71 + p.getY(i) * 47 + p.getZ(i) * 59)); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 1.35 + 0.17, p.getZ(i) * k); } geo.computeVertexNormals();
  const im = new T.InstancedMesh(geo, mStd('#ffffff', { roughness: 1, metalness: 0 }), n), m4 = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color(); let i = 0;
  while (i < n) { const cx = SL.x0 + 1 + R() * (SW - 2), cz = (R() * 2 - 1) * (SL.z - 0.8), line = 4 + (R() * 9 | 0), a = R() * TAU; if (Math.abs(cz) < 6.5) continue; for (let k = 0; k < line && i < n; k++) { const x = cx + Math.cos(a) * k * 0.28 + R() * 0.12, z = cz + Math.sin(a) * k * 0.28 + R() * 0.12; if (Math.abs(z) > SL.z - 0.3 || Math.abs(z) < 5.8 || x < SL.x0 + 0.3 || x > SL.x1 - 0.3) continue; const s = 0.7 + R() * 0.8; m4.compose(V(x, 0, z), q.setFromAxisAngle(V(0, 1, 0), R() * TAU), V(s, s * (0.9 + R() * 0.4), s)); im.setMatrixAt(i, m4); im.setColorAt(i, c.copy(lin('#3f5f2c')).lerp(lin('#6f8a3c'), R())); i++; } }
  im.castShadow = true; im.raycast = () => {}; im.frustumCulled = false; APP.add(im);
}
// Befeuerung: Anflug, Schwelle, Rand, PAPI
const LIT = [];
{
  const RT = (() => { const K = canvasTex(32, 32), q = K.g.createRadialGradient(16, 16, 2, 16, 16, 15); q.addColorStop(0, '#fff'); q.addColorStop(0.5, 'rgba(255,255,255,.95)'); q.addColorStop(1, 'rgba(255,255,255,0)'); K.g.fillStyle = q; K.g.fillRect(0, 0, 32, 32); K.t.needsUpdate = true; return K.t; })(), pr = renderer.getPixelRatio();
  const dots = (L, c, s) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(L.flatMap(q => [q[0], 0.05, q[1]]), 3)); const m = new T.Points(g, new T.PointsMaterial({ color: lin(c), size: s * pr, sizeAttenuation: false, map: RT, transparent: true, depthWrite: false, toneMapped: false })); m.raycast = () => {}; m.renderOrder = 3; m.userData.s = s * pr; APP.add(m); LIT.push(m); };
  const A = []; for (let x = 0.3; x <= 9; x += 0.3) [-0.06, 0, 0.06].forEach(z => A.push([-x, z])); [3, 6].forEach(x => { for (let k = -5; k <= 5; k++) A.push([-x, k * 0.16]); }); dots(A, '#fff3c4', 2.6);
  const Ed = []; for (let x = 0; x <= RWL; x += 0.6) [-0.52, 0.52].forEach(z => Ed.push([x, z])); dots(Ed, '#fff3cf', 2.2); dots([...Array(11)].map((_, k) => [-0.05, (k - 5) * 0.1]), '#38d07a', 3); dots([[4, -0.85], [4, -1.0]], '#ffffff', 4); dots([[4, -1.15], [4, -1.3]], '#ff3b3b', 4);
}
/* ---------- Höhen: Ebenen und Massstab ---------- */
const DIM = new T.Group(); APP.add(DIM);
const PLX = [-31, -1.4], PLZ = 2.7, XD = ft => -(ft - 50) * 0.3048 / 100 / Math.tan(3 * DEG);      // Ort auf dem Gleitweg in der Höhe ft
function level(col, op) {
  const g = new T.Group(), w = PLX[1] - PLX[0], a = new T.Mesh(new T.PlaneGeometry(w, PLZ * 2), new T.MeshBasicMaterial({ color: lin(col), transparent: true, opacity: op, side: T.DoubleSide, depthWrite: false })); a.rotation.x = -Math.PI / 2; a.position.x = (PLX[0] + PLX[1]) / 2; a.renderOrder = 5; g.add(a);
  const em = new T.MeshBasicMaterial({ color: lin(col) }), rod = (l, x, z, ry) => { const r = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, l, 8), em); r.rotation.z = Math.PI / 2; if (ry) { r.rotation.set(Math.PI / 2, 0, 0); } r.position.set(x, 0, z); r.renderOrder = 5; g.add(r); };
  [-1, 1].forEach(s => rod(w, a.position.x, s * PLZ)); PLX.forEach(x => rod(PLZ * 2, x, 0, true)); DIM.add(g); return g;
}
const LVO = level(COL.op, 0.2), LVP = level(COL.pl, 0.18);
const RULER = (() => {
  const t = canvasTex(256, 2048), g = t.g, H = 2500; g.clearRect(0, 0, 256, 2048); g.fillStyle = 'rgba(255,255,255,.94)'; g.fillRect(150, 0, 106, 2048); g.fillStyle = '#0e1b2c'; g.textAlign = 'right'; g.textBaseline = 'middle';
  for (let f = 0; f <= H; f += 50) { const y = 2048 - f / H * 2048, L = f % 500 === 0 ? 106 : f % 100 === 0 ? 60 : 30; g.fillRect(256 - L, y - (f % 500 ? 1.5 : 3), L, f % 500 ? 3 : 6); if (f % 500 === 0 && f && f < H) { g.font = '700 56px ' + FONT; g.lineWidth = 12; g.strokeStyle = 'rgba(255,255,255,.9)'; g.strokeText(fmt(f), 146, y); g.fillText(fmt(f), 146, y); } }
  t.t.needsUpdate = true; const h = YF(H), m = new T.Mesh(new T.PlaneGeometry(h / 8, h), new T.MeshBasicMaterial({ map: t.t, transparent: true, side: T.DoubleSide, depthWrite: false })); m.position.set(-20.5, h / 2, -PLZ - 0.6); m.renderOrder = 4; DIM.add(m); return m;
})();
/* ---------- Sicht: Teppich und Tor ---------- */
const CZ = 2.1, carp = (c, o) => { const m = new T.Mesh(new T.BoxGeometry(1, 0.1, 0.9), new T.MeshStandardMaterial({ color: lin(c), roughness: 0.8, transparent: true, opacity: o })); m.position.set(0, 0.07, CZ); m.renderOrder = 4; DIM.add(m); return m; };
const CPO = carp(COL.op, 0.92), CPP = carp(COL.pl, 0.92), setC = (m, a, b) => { m.visible = b - a > 0.02; m.scale.x = Math.max(0.01, b - a); m.position.x = (a + b) / 2; };
{ const W = 4096, H = 128, L = 44, t = canvasTex(W, H), g = t.g, k = W / L; g.fillStyle = 'rgba(255,255,255,.92)'; g.fillRect(0, 0, W, H); g.fillStyle = '#0e1b2c'; g.textBaseline = 'middle'; g.textAlign = 'center'; for (let m = 0; m <= 4300; m += 100) { const x = m / 100 * k; g.fillRect(x - 1.5, 0, 3, m % 500 ? 20 : 40); if (m % 1000 === 0 && m) { g.font = '700 78px ' + FONT; g.fillText(m / 1000 + ' km', x, 86); } } t.t.needsUpdate = true; const m = new T.Mesh(new T.PlaneGeometry(L, L * H / W), new T.MeshBasicMaterial({ map: t.t, transparent: true })); m.rotation.x = -Math.PI / 2; m.position.set(L / 2, 0.05, CZ + 1.25); m.renderOrder = 3; DIM.add(m); }
const GATE = new T.Group(); DIM.add(GATE);
{ const m = mStd('#ffffff', { emissive: 0xffffff, emissiveIntensity: 0.35 }); GATE.userData.m = m; [[-0.9, 0], [3.3, 0]].forEach(([z]) => { const r = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 1.5, 10), m); r.position.set(0, 0.75, z); r.castShadow = true; GATE.add(r); }); const b = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 4.2, 10), m); b.rotation.x = Math.PI / 2; b.position.set(0, 1.5, 1.2); GATE.add(b); }

/* ---------- Wolkenschicht und Nebelbank: echte Volumenwolken ---------- */
const DKU = { uOp: { value: 0.93 }, uDark: { value: 0 }, uSun: { value: V(0.35, 1, 0.55).normalize() } }, FGU = { uOp: { value: 0.95 }, uDark: { value: 0 }, uSun: { value: V(0.35, 1, 0.55).normalize() } };
const DECK = new T.Group(), BANK = new T.Group(), SCT = new T.Group(); APP.add(DECK, BANK, SCT);
{
  // Schicht mit ebener Unterseite: 0 ist die Untergrenze
  const R = rndS(404), form = () => { const L = []; for (let k = 0; k < 34; k++) { const a = R() * TAU, d = Math.sqrt(R()), r = 1.5 + R() * 1.1, h = 0.45 + R() * 0.4; L.push([Math.cos(a) * d * 5.2, h * 0.92 + 0.05, Math.sin(a) * d * 4.0, r * 1.25, h, r, 0.3 + R() * 0.55, 0]); } return L; };
  const f = [0, 1, 2].map(() => volume(form(), DKU, { density: 3.2, noise: 0.62 })).filter(Boolean);
  if (f.length) [[-28.5, -0.6], [-20, 0.8], [-11.5, -0.7], [-3.5, 0.6]].forEach((q, i) => { const m = f[i % f.length].mesh.clone(); m.position.x += q[0]; m.position.z += q[1]; m.onBeforeRender = innen(m); DECK.add(m); });
  // FEW und SCT: einzelne kleine Wolken, keine Untergrenze
  const cu = []; for (let k = 0; k < 16; k++) { const u = k / 15, a = R() * TAU, d = 0.8 * (1 - 0.5 * u) * Math.sqrt(R()), r = 0.36 - 0.14 * u; cu.push([Math.cos(a) * d * 1.4, 0.2 + 0.55 * u, Math.sin(a) * d, r * 1.4, r * 0.8, r * 1.1, 0.4 + 0.5 * u, 0]); }
  const c = volume(cu, DKU, { density: 7, noise: 1.3 }); if (c) [[-24, 1.5, 0], [-15, -2, 0], [-6, 1.2, 0], [-19.5, -1, 1], [-10.5, 0.8, 1], [-2, -1.6, 1]].forEach(q => { const m = c.mesh.clone(); m.position.x += q[0]; m.position.z += q[1]; m.userData.hi = q[2]; m.onBeforeRender = innen(m); SCT.add(m); });
  const L = []; for (let k = 0; k < 60; k++) { const u = R(), r = 1.0 + R() * 0.9; L.push([0.9 + u * 10, 0.5 + R() * 0.9, (R() - 0.5) * 8.4, r * 1.2, 0.7 + R() * 0.7, r, 0.55 + R() * 0.35, 0]); }
  const b = volume(L, FGU, { density: 1.5, noise: 0.5 }); if (b) { b.mesh.onBeforeRender = innen(b.mesh); BANK.add(b.mesh); }
}
themeHooks.push(d => { DKU.uDark.value = FGU.uDark.value = d ? 1 : 0; uFeld.value = d ? 0.4 : 1; });

/* ---------- Flugzeug im Anflug ---------- */
const AJ = new T.Group(); APP.add(AJ);
try { E2 = window.makeA321(T, renderer); mount(E2.ROOT, 44.5, AJ, 2.2); } catch (e) { console.error(e); }
const XTD = 3, GS = VX * Math.tan(3 * DEG), yGS = x => Math.max(0, (XTD - x) * GS);
// s: Weg in Einheiten ab x = -31; ga: Höhe, in der durchgestartet wird (0 = Landung). Liefert Ort und Nase
function apPos(s, ga) {
  const x = -31 + s; if (ga) { const xg = XTD - YF(ga) / GS, d = x - xg; if (d > 0) { const y = YF(ga) - 0.05 + 0.28 * Math.max(0, d - 1.2) - 0.1 * Math.min(d, 1.2) * (1.2 - Math.min(d, 1.2)); return [x, y, 0.16 * smooth(d, 0, 2)]; } }
  return [x, x < XTD ? yGS(x) : 0, x < XTD - 1.5 ? 0.02 : x < XTD + 1 ? 0.09 : 0];
}
const AJH = 0.19;                                                          // Rumpfmitte über dem Boden im Massstab des Flugzeugs
function setAJ(s, ga) { const [x, y, p] = apPos(s, ga); AJ.position.set(x, y + AJH, 0); AJ.rotation.set(0, Math.PI / 2, 0); AJ.rotateX(-p); }
const trail = (() => { const pts = []; for (let i = 0; i <= 40; i++) { const x = lerp(-33, XTD, i / 40); pts.push(V(x, yGS(x) + 0.06, 0)); } return makePath(DIM, pts, '#ffffff', null, 0.035); })();

/* ---------- Beschriftung ---------- */
const NOW = { ceil: 700, vis: 2000, n: { c: 400, v: 1350, dc: 200, dv: 800 }, ap: APPR.ils };
const inApp = () => S.scene === 'app' && S.view !== 'pilot', AP3 = (x, y, z) => V(OX + x, y, z);
const L_OP = label('mk', 'DH', COL.op, () => AP3(PLX[1], YF(NOW.ap.dh), PLZ), inApp, 2);
const L_PL = label('mk', 'Needed', COL.pl, () => AP3(PLX[1], YF(NOW.n.c), PLZ), () => inApp() && LVP.visible, 1);
const L_FC = label('tag', 'Forecast ceiling', COL.fc, () => AP3(-10, YF(Math.min(2600, NOW.ceil)), 4.4), () => inApp() && DECK.visible, 2);
const L_VO = label('tag', 'RVR', COL.op, () => AP3(CPO.position.x, 0.3, CZ), () => inApp() && CPO.visible, 4);
const L_VP = label('tag', 'Needed', COL.pl, () => AP3(CPP.position.x + CPP.scale.x * 0.25, 0.3, CZ), () => inApp() && CPP.visible, 3);
const L_FV = label('tag', 'Forecast visibility', COL.fc, () => AP3(GATE.position.x, 1.75, 1.2), () => inApp() && GATE.visible, 2);
// Szene stellen: w = { ceil, vis } am Himmel, n = nötig, ap = Anflug
function setScene(w, n, ap, dim) {
  Object.assign(NOW, { ceil: w.ceil, vis: w.vis, n, ap }); const pil = S.view === 'pilot', cx = w.vis / 100;
  LVO.position.y = YF(ap.dh); LVP.visible = n.c > 0 && n.c !== ap.dh; LVP.position.y = YF(n.c); setC(CPO, 0, Math.min(44, Math.min(ap.v, n.v) / 100)); setC(CPP, ap.v / 100, Math.min(44, n.v / 100)); if (n.v <= ap.v) CPP.visible = false;
  DECK.visible = w.ceil < 4500; DECK.position.y = YF(w.ceil); SCT.visible = !!S.few && S.mode === 'app' && !pil; SCT.position.y = YF(300); SCT.children.forEach(m => { if (m.userData.y0 === undefined) m.userData.y0 = m.position.y; m.position.y = m.userData.y0 + (m.userData.hi ? YF(300) : 0); m.visible = !m.userData.hi || w.ceil > 4500; }); GATE.visible = cx < 44; GATE.position.x = cx;
  BANK.visible = !pil && cx < 40; BANK.position.x = cx; FGU.uOp.value = 0.95 * (1 - smooth(cx, 30, 40)); BANK.scale.x = clamp((44 - cx) / 11.5, 0.2, 1);
  const okC = w.ceil >= n.c, okV = w.vis >= n.v, cc = okC ? COL.ok : COL.bad, cvv = okV ? COL.ok : COL.bad; GATE.userData.m.color.copy(lin(cvv)); GATE.userData.m.emissive.copy(lin(cvv));
  const noalt = dim === 'noalt'; LVO.visible = !noalt; CPO.visible = !noalt && CPO.visible; if (noalt) setC(CPP, 0, 44);
  setLabel(L_OP, `${ap.h}<small>${fmt(ap.dh)} ft</small>`); L_OP.show = () => inApp() && LVO.visible; setLabel(L_PL, `Needed<small>${fmt(n.c)} ft</small>`); setLabel(L_FC, `Forecast ceiling<small>${cTxt(Math.round(w.ceil / 10) * 10)}</small>`, cc); setLabel(L_VO, `Minimum<small>${fmt(ap.v)} m</small>`); setLabel(L_VP, `Needed<small>${fmt(n.v)} m</small>`); setLabel(L_FV, `Forecast visibility<small>${vTxt(Math.round(w.vis / 10) * 10)}</small>`, cvv);
  // Blick des Piloten: echter Höhenmassstab, Nebel mit der Sicht der Vorhersage
  APP.scale.y = pil ? 1 / VX : 1; DIM.visible = !pil; AJ.visible = !pil; WIDE.visible = pil; SLABB.visible = !pil; slab.visible = !pil;
  if (pil) { const blind = w.ceil < ap.dh, d = isDark(), c = lin(d ? '#38445a' : '#f2f5f8'); scene.fog = scene.fog || new T.Fog(0xffffff, 0.1, 10); scene.fog.color.copy(c); scene.background = c.clone(); const far = blind ? 0.8 : Math.min(cx * 1.15, 220); scene.fog.near = far * 0.12; scene.fog.far = far; DECK.visible = !blind && DECK.visible && cx > 30; } else { scene.fog = null; scene.background = null; }
  LIT.forEach(m => { m.material.size = m.userData.s * (pil ? 2.3 : 1); });
}
