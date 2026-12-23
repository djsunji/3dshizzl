// Querschnittsfläche: Schnittebene fährt durch das Flugzeug, darunter der Drehkörper mit derselben Flächenverteilung.
// Alles, was die Ebene schneidet, leuchtet orange: dieselbe Geometrie ein zweites Mal, zwischen zwei eng stehenden Schnittebenen.
renderer.localClippingEnabled = true;
// Dachbinder und Lampen stehen der Kamera im Weg, das Dach selbst ist von aussen unsichtbar
HALL.children.forEach(o => { if (o.isInstancedMesh || o.material === HM.lamp) o.visible = false; });
const AREA = group(scene), YB = 1.75, YP = 5.9, F102 = make102(), PAIR = [], EQ = { g: group(AREA), n: 160 }, AC2 = { sec: '#ff7a1a', body: '#5b86c4', ideal: '#22c55e', drag: '#e0364b' };
const cpF = new T.Plane(), cpR = new T.Plane(), cpA = new T.Plane(), cpB = new T.Plane(), cpX = new T.Plane(), cpY = new T.Plane();                 // vor dem Schnitt, dahinter, Band
const ghostM = new T.MeshStandardMaterial({ color: lin('#dbe7f5'), transparent: true, opacity: 0.17, depthWrite: false, roughness: 0.5, side: T.DoubleSide, clippingPlanes: [cpR] });
const bandM = new T.MeshBasicMaterial({ color: lin(AC2.sec), side: T.DoubleSide, clippingPlanes: [cpA, cpB], toneMapped: false, depthTest: true }), capM = new T.MeshBasicMaterial({ color: lin(AC2.sec), side: T.DoubleSide, toneMapped: false });
const overlay = (root, mat) => { const g = []; root.updateMatrixWorld(true); root.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.userData.ov && o.geometry) g.push(o); }); return g.map(o => { const m = new T.Mesh(o.geometry, mat); m.userData.ov = 1; m.renderOrder = mat === ghostM ? 3 : 2; m.raycast = () => {}; o.add(m); return m; }); };
const setPlane = (p, n, at, s) => p.setFromNormalAndCoplanarPoint(n.clone().multiplyScalar(s), at);

/* ---------- Drehkörper gleicher Fläche und Idealform nach Sears und Haack ---------- */
const lathe = mat => { const g = new T.BufferGeometry(), NR = 48, N = EQ.n, I = []; g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * (NR + 1) * 3), 3)); for (let j = 0; j + 1 < N; j++) for (let i = 0; i < NR; i++) { const a = j * (NR + 1) + i; I.push(a, a + 1, a + NR + 1, a + 1, a + NR + 2, a + NR + 1); } g.setIndex(I); const m = new T.Mesh(g, mat); m.frustumCulled = false; m.set = (L, r) => { const p = g.attributes.position; for (let j = 0; j < N; j++) { const x = j / (N - 1), q = r(x); for (let i = 0; i <= NR; i++) { const a = i / NR * TAU; p.setXYZ(j * (NR + 1) + i, L / 2 - x * L, Math.cos(a) * q, Math.sin(a) * q); } } p.needsUpdate = true; g.computeVertexNormals(); }; return m; };
EQ.m = lathe(mStd(AC2.body, { roughness: 0.38, metalness: 0.25, side: T.DoubleSide, clippingPlanes: [cpF] })); EQ.gh = lathe(ghostM.clone()); EQ.gh.renderOrder = 3; EQ.id = lathe(new T.MeshStandardMaterial({ color: lin(AC2.ideal), transparent: true, opacity: 0.42, depthWrite: false, depthTest: false, side: T.FrontSide, roughness: 0.5 })); EQ.id.renderOrder = 4; EQ.m.castShadow = true; EQ.g.add(EQ.m, EQ.gh, EQ.id); EQ.g.position.y = YB; EQ.cap = mesh(new T.CircleGeometry(1, 48).rotateY(-Math.PI / 2), capM, EQ.g);
for (const x of [-5.4, 4.2]) { mesh(new T.CylinderGeometry(0.06, 0.06, YB, 12), M.steel, EQ.g, [x, -YB / 2 - 0.3, 0]); mesh(new T.CylinderGeometry(0.4, 0.45, 0.08, 24), M.dark, EQ.g, [x, -YB + 0.04, 0]); }
// Stütze vom Boden zum Flugzeug (hinter dem Drehkörper, damit nichts durchläuft)
const STING = group(AREA); mesh(new T.CylinderGeometry(0.09, 0.12, YP - 0.6, 16), M.steel, STING, [-2.2, (YP - 0.6) / 2, -2.4]); mesh(new T.CylinderGeometry(0.09, 0.09, 1.9, 16).rotateX(Math.PI / 2), M.steel, STING, [-2.2, YP - 0.75, -1.55]); mesh(new T.CylinderGeometry(0.5, 0.6, 0.1, 24), M.dark, STING, [-2.2, 0.05, -2.4]);

/* ---------- Schnitt durch die F-102 als gefüllte Fläche ---------- */
const CAP = group(AREA); let capK = '';
function buildCap(w, s) {
  while (CAP.children.length) { CAP.children[0].geometry.dispose(); CAP.remove(CAP.children[0]); } const add = P => { const sh = new T.Shape(); P.forEach(([z, y], i) => i ? sh.lineTo(z, y) : sh.moveTo(z, y)); const g = new T.ShapeGeometry(sh); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, 0, p.getY(i), p.getX(i)); const m = new T.Mesh(g, capM); CAP.add(m); };
  if (s < 1.85 * IN) return; const q = sec102(w, s), P = []; for (let i = 0; i < 48; i++) { const [y, z] = secPt(q, i / 48 * TAU); P.push([z, y]); } add(P);
  const G = BM.WG(w), y0 = -3.2 * IN, st = []; for (let i = 0; i <= 60; i++) { const z = lerp(q.w * 0.9, G.h, i / 60), k = BM.chord(G, z); if (!k) continue; const t = BM.thick((s - k[0]) / k[1]) * k[1]; if (t > 0.002) st.push([z, t]); } if (st.length > 2) for (const sd of [1, -1]) add(st.map(([z, t]) => [sd * z, y0 + t / 2]).concat(st.slice().reverse().map(([z, t]) => [sd * z, y0 - t / 2])));
  { const s0 = lerp(P102[0].fin, P102[1].fin, w), cr = 37.8 * IN, h = 20.8 * IN, F = []; for (let i = 0; i <= 24; i++) { const z = h * i / 24, l = s0 + z * Math.tan(60 * DEG), t = s0 + cr - z * Math.tan(5 * DEG), th = BM.thick((s - l) / (t - l)) * (t - l) * 1.1; if (th > 0.002) F.push([th / 2, 6.4 * IN + z]); } if (F.length > 2) add(F.concat(F.slice().reverse().map(p => [-p[0], p[1]]))); }
}

/* ---------- Schnittebene ---------- */
const CUT = group(AREA), cutM = new T.MeshBasicMaterial({ color: lin(AC2.sec), transparent: true, opacity: 0.13, side: T.DoubleSide, depthWrite: false }), cutE = new T.LineBasicMaterial({ color: lin(AC2.sec), transparent: true, opacity: 0.95 }); { const p = mesh(new T.PlaneGeometry(1, 1).rotateY(Math.PI / 2), cutM, CUT); p.renderOrder = 6; const e = new T.LineSegments(new T.EdgesGeometry(p.geometry), cutE); CUT.add(e); }

/* ---------- Widerstand als Pfeil hinter dem Flugzeug ---------- */
const DR = [0, 1].map(() => { const a = arrow(AC2.drag, 0.22); AREA.add(a); return a; }), BIG = group(AREA), HMP = {};
const area747 = (() => { const f = BM.cub([[0, 0], [0.03, 9], [0.07, 24], [0.1, 38], [0.15, 44], [0.2, 46], [0.28, 46], [0.33, 53], [0.37, 60], [0.41, 64], [0.45, 60], [0.5, 53], [0.55, 41], [0.6, 36], [0.7, 29], [0.8, 20], [0.85, 14], [0.9, 12.5], [0.95, 6], [1, 0]]), d = BM.cub([[0, 0], [0.03, 0.5], [0.07, 3.5], [0.1, 5.5], [0.15, 8], [0.2, 9.5], [0.3, 9.5], [0.36, 7], [0.42, 1.5], [0.46, 0], [1, 0]]); return (x, hump) => f(x) - (hump ? 0 : d(x)); })();
// Fläche an der Stelle x (0…1): quer oder, über Mach 1, mit Ebenen im Machwinkel über den Umfang gemittelt
const beta = () => S.tilt ? Math.sqrt(Math.max(0, S.am ** 2 - 1)) : 0, wCache = {};
function areaAt(w, x, b) { const q = BM.area(w, x); if (!b) return q.all; const k = w.toFixed(2) + b.toFixed(2); let c = wCache[k]; if (!c) { const L = BM.len102(w), sm = f => { let s = 0; for (let i = 0; i < 80; i++) s += f((i + 0.5) / 80); return s / 80; }, a0 = sm(u => BM.area(w, u).wing), a1 = sm(u => BM.wingCut(w, u * L * 1.3, b)) * 1.3, r = a0 / (a1 || 1); c = wCache[k] = Array.from({ length: 101 }, (_, i) => BM.wingCut(w, i / 100 * L, b) * r); } const i = clamp(x, 0, 1) * 100, j = Math.min(99, Math.floor(i)); return q.body + q.tail + lerp(c[j], c[j + 1], i - j); }
const A0 = { w: 0, k: '', max: 0, xm: 0, vol: 0 }; let wNow = null, rollT = 0;
const areaOK = () => S.mode === 'slice' || S.mode === 'body';
const cutX = () => BM.len102(wNow) * (0.5 - S.x);
function placeArea(dt) {
  if (S.sweep) { S.x = S.x + dt / 9; if (S.x >= 1) { S.x = 1; S.sweep = false; } uiDirty = true; } const m = S.mode, hall = areaOK(); if (wNow === null || Math.abs(wNow - S.w) < 0.012 || !dt) wNow = S.w; else wNow += clamp(S.w - wNow, -dt * 0.55, dt * 0.55);
  F102.g.visible = EQ.g.visible = STING.visible = hall; CUT.visible = (hall && (m === 'slice')) || m === 'real'; BIG.visible = m === 'real'; DR.forEach(a => { a.visible = m === 'both'; }); PAIR.forEach(p => { p.g.visible = m === 'both'; }); CAP.visible = m === 'slice' && !S.tilt;
  if (hall) {
    const wq = Math.round(wNow * 50) / 50, k = wq + '|' + S.tilt + (S.tilt ? S.am.toFixed(2) : ''); if (F102.g.parent !== AREA) { AREA.add(F102.g); F102.g.position.y = YP; } const L = BM.len102(wq);
    if (F102.key !== wq) { F102.key = wq; F102.set(wq); F102.gh = overlay(F102.g, ghostM); F102.bd = overlay(F102.g, bandM); capK = ''; shadows(); }
    if (A0.k !== k) { A0.k = k; const b = beta(), N = 200; let mx = 0, xm = 0, v = 0; for (let i = 0; i <= N; i++) { const a = areaAt(wq, i / N, b); v += a * L / N; if (a > mx) { mx = a; xm = i / N; } } Object.assign(A0, { w: wq, max: mx, xm, vol: v, ideal: v * 16 / (3 * Math.PI * L) }); EQ.m.set(L, x => Math.sqrt(areaAt(wq, x, b) / Math.PI)); EQ.gh.set(L, x => Math.sqrt(areaAt(wq, x, b) / Math.PI)); EQ.id.set(L, x => Math.sqrt(BM.sears(A0.ideal, x) / Math.PI)); shadows(); }
    const sl = m === 'slice', x = L * (0.5 - S.x), at = V(x, YP, 0), n = V(1, 0, 0); rollT += dt * 0.5; if (sl && S.tilt) { const u = Math.PI / 2 - BM.mu(Math.max(1.001, S.am)) * DEG; n.set(Math.cos(u), Math.sin(u) * Math.cos(rollT), Math.sin(u) * Math.sin(rollT)); }
    setPlane(cpF, n, at, 1); setPlane(cpR, n, at, -1); setPlane(cpA, n, at.clone().addScaledVector(n, -0.07), 1); setPlane(cpB, n, at.clone().addScaledVector(n, 0.07), -1);
    for (const q of [M102.skin, M102.wing, M102.dark, M102.noz, M102.glass, M102.line, M102.lip]) q.clippingPlanes = sl ? [cpF] : null; F102.gh.forEach(o => { o.visible = sl; }); F102.bd.forEach(o => { o.visible = sl && S.tilt; });
    EQ.m.material.clippingPlanes = sl ? [cpX] : null; EQ.gh.material.clippingPlanes = [cpY]; EQ.gh.visible = sl; if (sl) { cpX.set(V(1, 0, 0), -x); cpY.set(V(-1, 0, 0), x); EQ.cap.position.x = x - 0.004; EQ.cap.scale.setScalar(Math.max(0.001, Math.sqrt(areaAt(wq, S.x, beta()) / Math.PI))); } EQ.cap.visible = sl; EQ.id.visible = m === 'body' && S.ideal; EQ.g.visible = S.view !== 'top';
    CUT.position.copy(at); CUT.quaternion.setFromUnitVectors(V(1, 0, 0), n); CUT.scale.set(1, 5.4, 12.4); if (sl && !S.tilt) { const ck = wq + '|' + S.x.toFixed(4); if (capK !== ck) { capK = ck; buildCap(wq, S.x * L); } CAP.position.set(x - 0.004, YP, 0); }
  } else for (const q of Object.values(M102)) q.clippingPlanes = null;
  if (m === 'both') { if (!PAIR.length) for (const w of [0, 1]) { const f = make102(w); AREA.add(f.g); f.g.position.set(0, 0, w ? 7.4 : -7.4); PAIR.push(f); } [0, 1].forEach(w => DR[w].set(V(-BM.len102(w) / 2 - 0.9, 0, w ? 7.4 : -7.4), V(-1, 0, 0), (BM.CDF + BM.cdp(w, S.am)) * 320)); }
  if (m === 'real') { const a = craft('b748'); if (a.parent !== BIG) { BIG.add(a); a.position.set(0, 0, 0); a.rotation.set(0, 0, 0); HMP.bd = overlay(a, bandM); } const x = 76.25 * (0.5 - S.x), n = V(1, 0, 0), at = V(x, 0, 0); setPlane(cpA, n, at.clone().addScaledVector(n, -0.35), 1); setPlane(cpB, n, at.clone().addScaledVector(n, 0.35), -1); CUT.position.set(x, 2.5, 0); CUT.quaternion.identity(); CUT.scale.set(1, 24, 71); }
}
