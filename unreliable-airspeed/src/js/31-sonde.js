// Die Sonden: Schutzhüllen, Eis und Klebeband an den echten Stellen am Bug, die Leitungen von den Sonden zu den drei Luftdatenrechnern
// und Anzeigen, und das grosse aufgeschnittene Pitotrohr neben dem Bug mit Luftteilchen, Eis, Ablaufloch und Druckfarbe.
const PCOL = { ps: new T.Color('#2f7de1'), pt: new T.Color('#ff5a3c') };
const FOOT = (X, y, sd) => { const t = E.tAtY(X, E.CY + y, sd), p = E.fpt(X, t, 0), n = E.fnorm(X, t).normalize(); return { p: p.sub(CG), n }; };
// Stationen wie in a321neo/src/js/07-systems.js: Kapitän links, Copilot rechts, Standby rechts dahinter
const PITOT = [FOOT(2.50, -1.74, -1), FOOT(2.50, -1.74, 1), FOOT(2.92, -1.66, 1)];
const STATP = [[FOOT(1.84, -0.60, -1), FOOT(5.6, -0.2, 1)], [FOOT(1.84, -0.60, 1), FOOT(5.6, -0.2, -1)], [FOOT(2.0, -0.95, -1), FOOT(2.0, -0.95, 1)]];
const AOAV = [FOOT(3.15, -1.13, -1), FOOT(3.15, -1.13, 1), FOOT(3.52, -1.24, 1)];
const ICE_M = new T.MeshPhysicalMaterial({ color: lin('#eaf6ff'), roughness: 0.18, metalness: 0, transparent: true, opacity: 0.86, clearcoat: 0.6, emissive: lin('#5b86a8'), emissiveIntensity: 0.18 });
const RED_M = mStd('#d81e2c', { roughness: 0.75 }), TAPE_M = mStd('#c7ccd4', { roughness: 0.35, metalness: 0.6, side: T.DoubleSide }), MUD_M = mStd('#7a5a38', { roughness: 0.95 });
// Eisklumpen: Kugelnetz, mit Rauschen verformt
function iceGeo(r, sd, n) { const g = new T.IcosahedronGeometry(r, n || 3), p = g.attributes.position, v = V(0, 0, 0); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const u = v.clone().normalize(), k = 1 + 0.16 * Math.sin(u.x * 5 + sd) * Math.cos(u.y * 6 + sd * 2) + 0.12 * Math.sin(u.z * 9 + u.x * 4 + sd) + 0.06 * Math.sin(u.y * 17 + sd); p.setXYZ(i, v.x * k, v.y * k, v.z * k); } g.computeVertexNormals(); return g; }
const flagTex = (() => { const k = canvasTex(256, 64), g = k.g; g.fillStyle = '#d81e2c'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#fff'; g.font = '800 25px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('REMOVE BEFORE FLIGHT', 128, 33, 240); k.t.encoding = T.sRGBEncoding; return k.t; })();
const FLAG_M = new T.MeshStandardMaterial({ map: flagTex, side: T.DoubleSide, roughness: 0.8 });
// Schrift von beiden Seiten lesbar
FLAG_M.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'diffuseColor *= texture2D(map, vec2(gl_FrontFacing ? vUv.x : 1.0 - vUv.x, vUv.y));'); };
const FLAGS = [];
function flag(parent, pos, w, h) { const g = new T.PlaneGeometry(w, h, 14, 1); g.translate(-w / 2, 0, 0); const m = mesh(g, FLAG_M, parent, pos); m.userData.base = g.attributes.position.array.slice(); m.userData.w = w; FLAGS.push(m); return m; }

/* ---------- Am Bug: Hüllen, Eis, Klebeband ---------- */
const DECO = PITOT.map((q, i) => {
  const o = group(ACP), tip = q.p.clone().addScaledVector(q.n, 0.075), c = group(o), ic = group(o), tp = group(o); c.position.copy(tip); ic.position.copy(tip);
  mesh(new T.CylinderGeometry(0.03, 0.036, 0.26, 14), RED_M, c, [0.06, 0, 0], [0, 0, Math.PI / 2]); flag(c, [-0.06, -0.02, 0], 0.62, 0.11);
  mesh(iceGeo(0.055, i + 1), ICE_M, ic, [0.14, 0, 0]); mesh(iceGeo(0.045, i + 4), ICE_M, ic, [0.05, 0.02, 0]);
  STATP[i].forEach(s => { const m = mesh(new T.PlaneGeometry(0.4, 0.34), TAPE_M, tp); m.position.copy(s.p).addScaledVector(s.n, 0.012); m.lookAt(s.p.clone().addScaledVector(s.n, 3)); m.rotateZ(0.06); });
  return { cover: c, ice: ic, tape: tp };
});
function decoStep(A) { A.sys.forEach((y, i) => { const d = DECO[i]; d.cover.visible = y.pit === 'cover'; const k = y.pit === 'drain' || y.pit === 'all' ? 1 : y.ic; d.ice.visible = k > 0.04; if (d.ice.visible) d.ice.scale.setScalar(Math.min(1, 0.35 + 0.65 * k)); d.tape.visible = y.st === 'taped'; }); }

/* ---------- Leitungen im Bug: Sonde → ADR → Anzeige. Durch die Haut sichtbar (ohne Tiefentest) ---------- */
const NET = (() => {
  const G = group(ACP), L = flowTubes(5, 0.8); L.material.depthTest = false; L.renderOrder = 20; G.add(L); G.visible = false;
  const adr = [PW(6.6, 3.0, -0.75), PW(6.6, 3.0, 0.75), PW(6.6, 2.65, 0)], du = [PW(2.62, 4.35, -0.75), PW(2.62, 4.35, 0.75), PW(2.62, 4.42, 0.0)], boxM = SRC.map(q => new T.MeshBasicMaterial({ color: lin(q.c), depthTest: false, transparent: true, opacity: 0.95 }));
  adr.forEach((p, i) => { const m = mesh(new T.BoxGeometry(0.52, 0.24, 0.34), boxM[i], G, [p.x, p.y, p.z]); m.renderOrder = 21; const e = new T.LineSegments(new T.EdgesGeometry(m.geometry), new T.LineBasicMaterial({ color: '#ffffff', depthTest: false, transparent: true })); e.position.copy(p); e.renderOrder = 22; G.add(e); });
  const ringM = SRC.map(q => new T.MeshBasicMaterial({ color: lin(q.c), depthTest: false, transparent: true, side: T.DoubleSide }));
  const ring = (f, m, r) => { const o = mesh(new T.RingGeometry(r * 0.72, r, 32), m, G); o.position.copy(f.p).addScaledVector(f.n, 0.09); o.lookAt(ACP.localToWorld(f.p.clone().addScaledVector(f.n, 5))); o.renderOrder = 23; return o; };
  ACP.updateMatrixWorld(true); PITOT.forEach((q, i) => ring(q, ringM[i], 0.17)); STATP.forEach((a, i) => a.forEach(q => ring(q, ringM[i], 0.12)));
  const curve = (a, b, up) => { const m = a.clone().lerp(b, 0.5); m.y += up; return new T.QuadraticBezierCurve3(a, m, b).getPoints(24); };
  let key = '';
  return { G, adr, du, draw(A, now) {
    L.material.uniforms.uT.value = now / 1000; const bad = A.sys.map(y => [y.pit !== 'ok' || y.ic > 0.05, y.st !== 'ok']), k = JSON.stringify(bad) + A.vote.out; if (k === key) return; key = k; const list = [];
    SRC.forEach((q, i) => {
      list.push({ p: curve(PITOT[i].p.clone(), adr[i], 0.1), c: bad[i][0] ? '#ff2d3d' : q.c, a: 1 }); STATP[i].forEach(s => list.push({ p: curve(s.p.clone(), adr[i], -0.05), c: bad[i][1] ? '#ff2d3d' : '#9fd0ff', a: 0.85 }));
      list.push({ p: curve(adr[i], du[i], 0.75), c: bad[i][0] || bad[i][1] ? '#ff2d3d' : q.c, a: 1 });
    });
    tubeGeo(list, L.geometry); const al = L.geometry.attributes.aL, ps = L.geometry.attributes.position; let at = 0; list.forEach(l => { let d = 0; l.p.forEach((p, j) => { if (j) d += p.distanceTo(l.p[j - 1]); for (let s = 0; s < SIDES; s++) al.array[at++] = d / 0.55; }); }); al.needsUpdate = ps.needsUpdate = true;
  } };
})();

/* ---------- Grosses Pitotrohr, aufgeschnitten: Schnitt zeigt nach links (−z), Mündung nach vorn (+x) ---------- */
const BIG = (() => {
  const G = group(scene); G.visible = false; const RI = 0.3, RO = 0.42, L = 3.4, HX = 1.55;
  const steel = mStd('#c3cad3', { metalness: 0.75, roughness: 0.32, side: T.DoubleSide }), cutM = mStd('#b5452e', { roughness: 0.7, metalness: 0.1, side: T.DoubleSide }), heatM = new T.MeshStandardMaterial({ color: lin('#ff9a3d'), emissive: lin('#ff5a1f'), emissiveIntensity: 0.9, roughness: 0.5 });
  const glassM = o => new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide });
  // Halbrohr: hintere Hälfte (z > 0) stehen lassen; unten das Ablaufloch
  const half = (r, x0, x1, m, hole) => { const n = 60, k = 28, P = [], I = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= k; j++) { const x = lerp(x0, x1, i / n), a = Math.PI * j / k; P.push(x, Math.cos(a) * r, Math.sin(a) * r); } for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const xm = lerp(x0, x1, (i + 0.5) / n); if (hole && j >= k - 3 && Math.abs(xm - hole) < 0.09) continue; const a = i * (k + 1) + j; I.push(a, a + 1, a + k + 1, a + 1, a + k + 2, a + k + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return mesh(g, m, G); };
  const X0 = -L / 2, X1 = L / 2, DRX = 0.62; half(RO, X0, X1 - 0.12, steel, DRX); half(RI, X0 + 0.12, X1, steel, DRX);
  { const P = [], I = [], k = 28; for (let j = 0; j <= k; j++) { const a = Math.PI * j / k; P.push(X1 - 0.12, Math.cos(a) * RO, Math.sin(a) * RO, X1, Math.cos(a) * RI, Math.sin(a) * RI); } for (let j = 0; j < k; j++) I.push(j * 2, j * 2 + 1, j * 2 + 2, j * 2 + 1, j * 2 + 3, j * 2 + 2); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); mesh(g, steel, G); }
  const strip = (x0, x1, y0, y1) => mesh(new T.PlaneGeometry(x1 - x0, y1 - y0), cutM, G, [(x0 + x1) / 2, (y0 + y1) / 2, -0.001], [0, Math.PI, 0]);
  strip(X0, HX - 1.9 - 0.13, RI, RO); strip(HX - 1.9 + 0.13, X1 - 0.12, RI, RO); strip(X0, DRX - 0.09, -RO, -RI); strip(DRX + 0.09, X1 - 0.12, -RO, -RI); strip(X0, X0 + 0.12, -RI, RI);
  mesh(new T.CircleGeometry(RI, 28, 0, Math.PI), steel, G, [X0 + 0.12, 0, 0], [0, Math.PI / 2, Math.PI / 2]);
  // Heizung: Drahtringe in der Wand
  for (let x = X0 + 0.35; x < X1 - 0.2; x += 0.2) { if (Math.abs(x - DRX) < 0.12 || Math.abs(x - HX + 1.9) < 0.14) continue; const c = new T.CatmullRomCurve3([...Array(13)].map((_, i) => { const a = Math.PI * i / 12; return V(x, Math.cos(a) * (RI + 0.06), Math.sin(a) * (RI + 0.06)); })); mesh(new T.TubeGeometry(c, 20, 0.026, 6), heatM, G); }
  // Mast und Druckleitung nach oben zum Messwandler
  const MX = HX - 1.9; const mast = new T.Shape(); mast.moveTo(MX - 0.42, RO - 0.05); mast.lineTo(MX + 0.42, RO - 0.05); mast.lineTo(MX + 0.12, 1.75); mast.lineTo(MX - 0.62, 1.75); const mg = new T.ExtrudeGeometry(mast, { depth: 0.26, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }); mesh(mg, steel, G, [0, 0, 0.12]);
  const pipe = (a, b, r, m) => { const d = b.clone().sub(a), o = mesh(new T.CylinderGeometry(r, r, d.length(), 18), m, G); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return o; };
  const fillT = new T.MeshBasicMaterial({ color: '#ff5a3c' }), fillS = new T.MeshBasicMaterial({ color: '#2f7de1' });
  pipe(V(MX, RI - 0.04, 0), V(MX, 2.05, 0), 0.075, fillT);
  // Statische Öffnung: ein Stück Rumpfhaut mit drei Löchern, Leitung nach oben
  const SX = -2.75, skin = mStd('#eef1f5', { roughness: 0.4, metalness: 0.2 }); const plate = new T.Shape(); plate.absarc(0, 0, 0.62, 0, TAU); for (const [x, y] of [[0, 0.18], [-0.17, -0.12], [0.17, -0.12]]) { const h = new T.Path(); h.absarc(x, y, 0.07, 0, TAU); plate.holes.push(h); }
  mesh(new T.ExtrudeGeometry(plate, { depth: 0.12, bevelEnabled: false, curveSegments: 40 }), skin, G, [SX, 0.1, 0]); const ring = mesh(new T.TorusGeometry(0.62, 0.03, 8, 48), mStd('#d81e2c', { roughness: 0.6 }), G, [SX, 0.1, 0]); mesh(new T.CircleGeometry(0.45, 32), fillS, G, [SX, 0.1, 0.15], [0, Math.PI, 0]);
  pipe(V(SX, 0.1, 0.24), V(SX, 2.05, 0.24), 0.075, fillS); const tape = mesh(new T.PlaneGeometry(1.15, 0.72), TAPE_M, G, [SX, 0.1, -0.05], [0, Math.PI, 0.1]);
  // Rechner mit Bildschirm
  const K = canvasTex(1024, 400), scr = new T.MeshBasicMaterial({ map: K.t, toneMapped: false }); mesh(new T.BoxGeometry(3.7, 1.36, 0.6), mStd('#2a3342', { roughness: 0.6 }), G, [-1.35, 2.7, 0.24]); mesh(new T.PlaneGeometry(3.5, 1.367 * 3.5 / 3.5), scr, G, [-1.35, 2.7, -0.07], [0, Math.PI, 0]);
  // Innenluft: gefärbtes Volumen im Rohr
  const air = new T.Mesh(new T.CylinderGeometry(RI * 0.98, RI * 0.98, L - 0.3, 28, 1, false, -Math.PI / 2, Math.PI), new T.MeshBasicMaterial({ color: '#ff5a3c', transparent: true, opacity: 0.34, depthWrite: false, side: T.DoubleSide })); air.rotation.z = Math.PI / 2; air.rotation.y = 0; air.rotation.order = 'XYZ'; air.position.x = 0.05; G.add(air);
  // Verstopfungen
  const iceF_ = mesh(iceGeo(0.5, 2, 4), ICE_M, G, [X1 + 0.06, 0, 0.06]), iceD = mesh(iceGeo(0.24, 5, 4), ICE_M, G, [DRX, -RO - 0.02, 0.05]), cover = group(G);
  { const cg = new T.CylinderGeometry(RO + 0.08, RO + 0.14, 1.7, 32, 1, true); mesh(cg, new T.MeshStandardMaterial({ color: lin('#d81e2c'), roughness: 0.8, side: T.DoubleSide, transparent: true, opacity: 0.72 }), cover, [X1 - 0.6, 0, 0], [0, 0, Math.PI / 2]); mesh(new T.CircleGeometry(RO + 0.08, 32), RED_M, cover, [X1 + 0.25, 0, 0], [0, Math.PI / 2, 0]); flag(cover, [X1 - 1.4, -0.45, -0.1], 1.9, 0.4); }
  const crys = new T.InstancedMesh(iceGeo(0.05, 3, 1), ICE_M, 40), cm = new T.Matrix4(); { let sd = 5; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 40; i++) { const a = R() * Math.PI, r = Math.sqrt(R()) * RI * 0.85; crys.setMatrixAt(i, cm.compose(V(X1 - R() * 0.75, Math.cos(a) * r, Math.sin(a) * r), new T.Quaternion().setFromEuler(new T.Euler(R() * 6, R() * 6, 0)), V(1, 1, 1).multiplyScalar(0.7 + R() * 1.3))); } G.add(crys); }
  // Luftteilchen: aussen strömen sie vorbei, innen werden sie gebremst
  const N = 420, pos = new Float32Array(N * 3), pcol = new Float32Array(N * 3), part = []; let sd = 9; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < N; i++) part.push({ x: lerp(-3.8, 4.6, R()), a: R() * Math.PI, r0: Math.sqrt(R()) * 1.35, x1: lerp(X0 + 0.2, X1 - 0.1, R()), s: R() * TAU });
  const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pos, 3)); pg.setAttribute('color', new T.BufferAttribute(pcol, 3));
  const dot = (() => { const k = canvasTex(64, 64), g = k.g.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); k.g.fillStyle = g; k.g.fillRect(0, 0, 64, 64); return k.t; })();
  const pts = new T.Points(pg, new T.PointsMaterial({ size: 0.085, map: dot, vertexColors: true, transparent: true, depthWrite: false })); pts.frustumCulled = false; G.add(pts);
  const cA = new T.Color(), NIN = 110; let scrKey = '', scrT = 0;
  return { G, X1, DRX, MX, SX, tip: { mouth: V(X1 + 0.1, 0.62, 0), drain: V(DRX, -0.62, 0), heat: V(X1 - 0.75, RO + 0.05, 0), stat: V(SX, -0.62, 0) }, draw(s, now, dt) {
    const y = s.air.sys[0], A = s.air, f = clamp((y.pt - y.ps) / 11000, 0, 1), full = clamp((y.pt - A.ps) / Math.max(400, A.qc), -0.2, 1.6), tcol = cA.copy(PCOL.ps).lerp(PCOL.pt, clamp((y.pt - A.ps) / 11500, 0, 1)); fillT.color.copy(tcol); air.material.color.copy(tcol);
    iceF_.visible = y.pit === 'drain' || y.pit === 'all'; iceD.visible = y.pit === 'all'; cover.visible = y.pit === 'cover'; crys.visible = y.pit === 'ice' || y.ic > 0.05; crys.count = Math.round(40 * Math.max(y.ic, 0)); tape.visible = y.st === 'taped'; ring.visible = !tape.visible; heatM.emissiveIntensity = 0.75 + 0.2 * Math.sin(now / 500);
    const v = clamp(s.kt / 250, 0.05, 1.6) * 2.2, shut = y.pit === 'drain' || y.pit === 'all' || y.pit === 'cover', leak = y.pit === 'drain' ? clamp((y.pt - y.ps) / 6000, 0.05, 1) : y.pit === 'all' || y.pit === 'cover' ? 0 : 0.12;
    part.forEach((p, i) => {
      const o = i * 3; let X, r, c;
      if (i < NIN) {                                                     // Teilchen im Rohr: zittern, wandern langsam zum Ablauf
        p.x1 -= (p.x1 - DRX) * leak * dt * 0.7; const n = Math.abs(p.x1 - DRX) < 0.06 || i / NIN > 0.25 + 0.75 * clamp(full, 0, 1) && !shut; if (n && !shut) p.x1 = X1 - 0.05 - R() * 0.5; const vis = !shut || i / NIN < 0.12 + 0.88 * clamp(y.pt / A.ps - 1, 0, 0.13) / 0.13; X = p.x1 + Math.sin(now * 0.004 + p.s) * 0.05; r = RI * 0.86 * (0.35 + 0.65 * p.r0 / 1.35); if (!vis) { pos[o + 1] = -999; return; }
        pos[o] = X; pos[o + 1] = Math.cos(p.a) * r + Math.sin(now * 0.005 + p.s * 2) * 0.03; pos[o + 2] = Math.sin(p.a) * r * 0.8; c = tcol; pcol[o] = c.r; pcol[o + 1] = c.g; pcol[o + 2] = c.b; return;
      }
      p.x -= v * dt * (Math.abs(p.r0) < 0.5 && p.x > X1 && p.x < X1 + 0.7 ? 0.45 : 1); if (p.x < -3.8) { p.x = 4.6; p.a = R() * Math.PI; p.r0 = Math.sqrt(R()) * 1.35; }
      X = p.x; const b = y.pit === 'cover' ? 0.62 : iceF_.visible ? 0.56 : RO + 0.06, u = clamp((X1 + 0.75 - X) / 0.75, 0, 1), e = u * u * (3 - 2 * u); r = Math.sqrt(p.r0 * p.r0 + b * b * e); pos[o] = X; pos[o + 1] = Math.cos(p.a) * r; pos[o + 2] = Math.sin(p.a) * r * 0.9;
      const g = 0.55 + 0.45 * Math.min(1, r / 0.8); pcol[o] = 0.85 * g + 0.15; pcol[o + 1] = 0.93 * g + 0.07; pcol[o + 2] = 1;
    });
    pg.attributes.position.needsUpdate = pg.attributes.color.needsUpdate = true;
    if (now - scrT < 120) return; scrT = now; const key = [Math.round(y.pt / 50), Math.round(y.ps / 50), Math.round(y.kt), Math.round(s.kt), S.truth].join(); if (key === scrKey) return; scrKey = key; const g = K.g, hp = p => fmt(p / 100);
    g.fillStyle = '#0a0f18'; g.fillRect(0, 0, 1024, 400); g.textBaseline = 'middle'; const F = (w, z) => { g.font = `${w} ${z}px ${FONT}`; };
    g.textAlign = 'left'; F(700, 34); g.fillStyle = '#8fc1ff'; g.fillText('Static', 40, 46); F(800, 60); g.fillText(hp(y.ps) + ' hPa', 40, 104); g.textAlign = 'right'; F(700, 34); g.fillStyle = '#ff9a86'; g.fillText('Total', 984, 46); F(800, 60); g.fillText(hp(y.pt) + ' hPa', 984, 104);
    g.fillStyle = '#1b2433'; g.fillRect(40, 152, 944, 30); g.fillStyle = '#ffd43b'; g.fillRect(40, 152, 944 * clamp((y.pt - y.ps) / 18000, 0, 1), 30); F(600, 30); g.fillStyle = '#ffe58a'; g.textAlign = 'center'; g.fillText('Difference ' + neg(((y.pt - y.ps) / 100).toFixed(0)) + ' hPa', 512, 212);
    const bad = Math.abs(y.kt - s.kt) > 12; F(700, 32); g.textAlign = 'left'; g.fillStyle = '#b9c7da'; g.fillText('Shown', 40, 280); F(800, 86); g.fillStyle = bad ? '#ff6b6b' : '#42e283'; g.fillText(y.flag ? 'SPD' : Math.round(y.kt) + ' kt', 40, 346); if (S.truth) { g.textAlign = 'right'; F(700, 32); g.fillStyle = '#b9c7da'; g.fillText('Real', 984, 280); F(800, 86); g.fillStyle = '#ffffff'; g.fillText(Math.round(s.kt) + ' kt', 984, 346); } K.t.needsUpdate = true;
  } };
})();
let flagT = 0;
function flagStep(now) { if (now - flagT < 30) return; flagT = now; FLAGS.forEach((m, k) => { if (!m.parent.visible) return; const b = m.userData.base, p = m.geometry.attributes.position, w = m.userData.w; for (let i = 0; i < p.count; i++) { const u = -b[i * 3] / w; p.setZ(i, Math.sin(u * 9 - now * 0.022 + k) * 0.09 * u * w); p.setY(i, b[i * 3 + 1] - u * u * 0.1 * w + Math.sin(u * 7 - now * 0.017) * 0.03 * u * w); } p.needsUpdate = true; }); }

/* ---------- Cockpit: PFD links, PFD rechts und Notinstrument zeigen je ihre eigene Quelle ---------- */
let ckT = 0;
function liveCockpit(s, now) {
  const C_ = AK.COCKPIT; C_.thr.forEach(g => { g.rotation.z = -0.30 + clamp(s.lever, 0, 1) * 0.65; }); if (C_.sb) C_.sb.rotation.z = 0.30 - 0.55 * s.sb; if (C_.trim) C_.trim.forEach(g => { g.rotation.z = s.ih * 0.9; });
  if (now - ckT < 90) return; ckT = now; const W = '#f1f3f5', G_ = '#3ce46c', h = s.pos[1], thr = s.athr ? [['SPEED', G_]] : s.lever > 0.95 ? [['MAN', W, 1], ['TOGA', W, 1]] : [['MAN THR', W]], sp = speeds(s.conf, h, clamp(s.n, 0.8, 2.4)), C = SCN[s.scn];
  const ps = i => { const y = s.air.sys[i]; return { pwr: 1, roll: s.ph, pitch: s.th / DEG, slip: 0, fd: s.ap ? 1 : 0, fdp: 0, fdr: 0, ias: y.flag ? 0 : y.kt, iasT: s.ap && C.auto ? C.auto.v : null, spdMan: true, vmax: vmoAt(y.h), vls: sp.vls, trend: y.vd / KT * 10, mach: y.M, alt: y.h / FT, altT: 10000, altMan: true, gnd: !!s.roll, vs: y.vv / FT * 60, hdg: (270 + (s.psi || 0) / DEG + 720) % 360, trk: 270, fma: [thr, [], [], [], [[s.ap ? 'AP1' : '', W], [s.ap ? '1FD2' : '', W], [s.athr ? 'A/THR' : '', W]]], std: y.h > 1829, gs: s.V / KT, tas: s.V / KT, air: true, rng: 20 }; };
  const spdFlag = d => { d.x.fillStyle = '#05080c'; d.x.fillRect(20, 118, 84, 266); d.x.textBaseline = 'middle'; AK.tx(d.x, 'SPD', 62, 250, '#ff3a33', 34, 'center', 700); };
  [0, 1].forEach(i => { const src = i === 0 && s.src === 2 ? 2 : i, d = AK.DU.pfd[i]; AK.drawPFD(d, ps(src)); if (s.air.sys[src].flag) spdFlag(d); if (s.sw && now % 700 < 470) { d.x.fillStyle = 'rgba(0,0,0,.55)'; d.x.fillRect(183, 172, 110, 36); d.x.textBaseline = 'middle'; AK.tx(d.x, 'STALL', 238, 191, '#ff3a33', 28, 'center', 700); } AK.duEnd(d); });
  if (AK.drawISIS && AK.DU.isis) AK.drawISIS(AK.DU.isis, ps(2)); if (!liveCockpit.nd || now - liveCockpit.nd > 1500) { liveCockpit.nd = now; AK.drawND(AK.DU.nd[0], ps(0)); AK.drawND(AK.DU.nd[1], ps(1)); }
  const n = n1Of(s.lever) / 100, m = []; AK.drawEWD(AK.DU.ewd, { pwr: 1, n1: [n, n], n2: [0.62 + n * 0.36, 0.62 + n * 0.36], thr: s.lever, lim: s.lever > 0.95 ? ['TOGA', '94.0%'] : ['CLB', '84.7%'], fob: 9200, slat: s.confPos ? 18 : 0, flap: s.confPos ? 14 : 0, conf: s.confPos > 1 ? '2' : '0', memo: m }); AK.duEnd(AK.DU.ewd);
}
