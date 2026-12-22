// Flugzeuge im Bild: Cessna 172, A321neo und F/A-18C aus dem Repo, je Vergleich so viele Kopien wie nötig. Lage aus Bahn, Querlage,
// Anstellwinkel und Schiebewinkel. Dazu die sechs Instrumente im Brett der Cessna (Ansicht «Pilot»).
const EYE = V(0, 0, 0); let C2 = null;
const calm = (r, k) => r.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; o.raycast = () => {}; for (const m of o.material ? [].concat(o.material) : []) if (m.envMapIntensity !== undefined && !m._e) { m._e = 1; m.envMapIntensity *= k; } });
const MAKE = {
  c172() {
    C2 = makeC172(T); const r = C2.root; r.rotation.z = 0;
    // Die Cessna-Farben sind für sRGB-Ausgabe nach linear gerechnet; diese Bühne gibt linear aus: zurückrechnen
    r.traverse(o => { if (o.userData && o.userData.part) o.userData = {}; for (const m of o.material ? [].concat(o.material) : []) { if (m._lin) continue; m._lin = 1; if (m.envMapIntensity !== undefined) m.envMapIntensity *= 0.35; if (m.color) m.color.convertLinearToSRGB().multiplyScalar(0.9); if (m.emissive) m.emissive.convertLinearToSRGB(); } });
    r.scale.setScalar(0.001); r.updateMatrixWorld(true); const b = new T.Box3().setFromObject(r), c = b.getCenter(V(0, 0, 0)); r.position.sub(c); EYE.set(-0.00103, 0.00052, -0.00027).sub(c); const g = new T.Group(); g.add(r); return g;
  },
  a321() { const A = window.makeA321(T, renderer, { srgb: false }); calm(A.ROOT, 0.45); A.pose({ gear: 0, conf: 0 }); return mid(A.ROOT); },
  f18() { const H = window.makeFA18C(T, { srgb: false, low: COARSE }); calm(H.ROOT, 1); H.MAT.duct.color.multiplyScalar(0.16); ['g1', 'g2', 'missile', 'white'].forEach(m => H.MAT[m].color.multiplyScalar(0.8)); H.gear(0); H.surfaces({ lef: 6, tef: 6 }); return mid(H.ROOT); },
};
function mid(R) { R.scale.setScalar(0.001); const g = new T.Group(); g.add(R); g.updateMatrixWorld(true); const b = new T.Box3(), q = new T.Box3(); R.traverse(o => { if (o.isMesh && o.visible) b.union(q.setFromObject(o)); }); R.position.sub(b.getCenter(V(0, 0, 0))); return g; }
const SRC = {}, POOL = { c172: [], a321: [], f18: [] };
function body(type, i) {
  const P = POOL[type]; while (P.length <= i) {
    if (!SRC[type]) { try { SRC[type] = MAKE[type](); } catch (e) { console.error(type, e); const t = TYPES[type], g = SRC[type] = new T.Group(), L = t.len / 1000; mesh(new T.CylinderGeometry(L * 0.06, L * 0.06, L, 12), mStd('#f2f4f7'), g, [0, 0, 0], [0, 0, Math.PI / 2]); mesh(new T.BoxGeometry(L * 0.18, L * 0.02, t.span / 1000), mStd('#f2f4f7'), g); } }
    const g = P.length ? SRC[type].clone(true) : SRC[type]; const pr = g.getObjectByName('propeller'); g.userData.prop = pr ? pr.children[0] : null; g.visible = false; scene.add(g); P.push(g);
  } return P[i];
}
hooks.push(() => { for (const k in POOL) POOL[k].forEach(g => { g.visible = false; }); const n = { c172: 0, a321: 0, f18: 0 }; F.forEach(s => { s.g = body(s.type, n[s.type]++); s.g.visible = true; }); placeAll(); });
/* Lage: Bahn → Querlage → Anstellwinkel → Schiebewinkel. s.ax: Achsen der Bahn (f vorn, r rechts, u Auftrieb, h waagrecht rechts) */
const _m = new T.Matrix4();
function axes(s) {
  const p = s.hdg * DEG, g = s.gam * DEG, b = s.bank * DEG, f = V(Math.sin(p) * Math.cos(g), Math.sin(g), -Math.cos(p) * Math.cos(g)), h = V(Math.cos(p), 0, Math.sin(p)), u0 = h.clone().cross(f), u = u0.clone().multiplyScalar(Math.cos(b)).addScaledVector(h, Math.sin(b)), r = h.clone().multiplyScalar(Math.cos(b)).addScaledVector(u0, -Math.sin(b));
  return s.ax = { f, r, u, h, p: V(s.x, Y(s.ft), s.z) };
}
function placeAll() {
  for (const s of F) {
    const A = axes(s), a = s.a * DEG, l = s.sl * DEG, n = A.f.clone().multiplyScalar(Math.cos(a)).addScaledVector(A.u, Math.sin(a)), up = A.u.clone().multiplyScalar(Math.cos(a)).addScaledVector(A.f, -Math.sin(a)), nose = n.clone().multiplyScalar(Math.cos(l)).addScaledVector(A.r, Math.sin(l)), rt = A.r.clone().multiplyScalar(Math.cos(l)).addScaledVector(n, -Math.sin(l));
    A.nose = nose; A.up = up; A.rt = rt; s.pitch = Math.asin(clamp(nose.y, -1, 1)) / DEG; s.g.position.copy(A.p); s.g.quaternion.setFromRotationMatrix(_m.makeBasis(nose, up, rt));
  }
}
// Aus der Ferne grösser gezeichnet, nah in echter Grösse
function scaleAll() { const cab = inCab(S.view), px = near(S.view) ? 60 : { over: phone() ? 40 : 54, top: phone() ? 40 : 54 }[S.view] || 54; for (const s of F) { const w = Math.max(s.T.len, s.T.span) / 1000; s.k = cab && s === F[0] ? 1 : clamp(camera.position.distanceTo(s.g.position) * PX.k * px * (s.type === 'c172' ? 1 : 1.15) / w, 1, 600); s.g.scale.setScalar(s.k); } }
let surfK = '';
function moveParts(dt) {
  for (const s of F) if (s.g.userData.prop) s.g.userData.prop.rotation.x += dt * 34; const s = F[0]; if (!C2 || !s || s.type !== 'c172') return;
  const e = clamp((s.c.bank - s.bank) / 14, -1, 1), ro = s.stall ? 0 : e, up = clamp(0.05 + (s.n - 1) * 0.28 + (s.stall ? 0.4 : 0), -0.3, 0.9), yaw = clamp(s.sl / 11 + e * 0.35, -1, 1), k = [ro.toFixed(1), up.toFixed(1), yaw.toFixed(1)].join(); if (k === surfK) return; surfK = k; C2.setSurfaces({ flap: 0, roll: ro, pitch: up, yaw, trim: 0, doors: 0, brake: false });
}
/* ---------- Instrumente im Brett ---------- */
const TCI = (g, s, R) => {                       // Wendezeiger mit Kugel, Mitte 0/0, Radius R; auch für die Anzeige im Bild
  const k = R / 122, w = clamp(s.rate / 3, -1.9, 1.9) * 20 * DEG; g.save(); g.scale(k, k); g.fillStyle = '#0a0d11'; g.beginPath(); g.arc(0, 0, 122, 0, TAU); g.fill(); g.strokeStyle = g.fillStyle = '#eef2f6'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const at = (a, r0, r1, l) => { g.lineWidth = l; g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.stroke(); }; for (const a of [0, 20 * DEG]) { at(a, 98, 119, 7); at(Math.PI - a, 98, 119, 7); } g.font = '700 21px Inter,sans-serif'; g.fillText('L', -92, 66); g.fillText('R', 92, 66);
  g.save(); g.rotate(w); g.fillRect(-90, -4, 180, 8); g.fillRect(-4, -30, 8, 32); g.beginPath(); g.arc(0, 0, 12, 0, TAU); g.fill(); g.restore();
  const b = clamp(ballOf(s), -9, 9) / 9 * 34, yb = x => 66 - x * x / 190; g.strokeStyle = '#e8eef4'; g.lineCap = 'round'; g.lineWidth = 27; g.beginPath(); for (let x = -50; x <= 50; x += 5) g.lineTo(x, yb(x)); g.stroke(); g.lineCap = 'butt'; g.fillStyle = '#0a0d11'; g.fillRect(-15, 51, 2.5, 30); g.fillRect(12.5, 51, 2.5, 30); g.beginPath(); g.arc(b, yb(b), 11.5, 0, TAU); g.fill(); g.fillStyle = '#b9c6d6'; g.font = '700 15px Inter,sans-serif'; g.fillText('2 MIN', 0, 100); g.restore();
};
let DIALS = null;
function makeDials() {
  if (!C2) return { draw() {} }; const L = {}, R0 = 0.044; let n = 0;
  if (C2.PANEL) {
    const P = C2.PANEL, c = P.cv, g = c.getContext('2d'), W = c.width, H = c.height, X = z => (z / P.w + 0.5) * W, Q = y => (0.5 - (y - P.y) / P.h) * H, k = W / P.w, rr = (x, y, w, h, r, f, s) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fillStyle = f; g.fill(); if (s) { g.strokeStyle = s; g.lineWidth = 3; g.stroke(); } };
    const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#343a42'); q.addColorStop(0.35, '#4b525b'); q.addColorStop(1, '#3d434b'); g.fillStyle = q; g.fillRect(0, 0, W, H);
    for (const n of ['asi', 'ai', 'alt', 'tc', 'dg', 'vsi']) { const p = C2.GP[n]; g.beginPath(); g.arc(X(p.z), Q(p.y), 0.052 * k, 0, TAU); g.fillStyle = '#16191d'; g.fill(); g.strokeStyle = '#6a727c'; g.lineWidth = 3; g.stroke(); }
    for (let i = 0; i < 4; i++) { const y = Q(0.2) + i * 62; rr(X(0.0), y, 0.17 * k, 54, 7, '#15181c', '#646c76'); rr(X(0.012), y + 11, 0.146 * k, 30, 4, '#20352c'); }
    for (const z of [0.25, 0.33]) for (const y of [0.165, 0.08]) { g.beginPath(); g.arc(X(z), Q(y), 0.033 * k, 0, TAU); g.fillStyle = '#14171b'; g.fill(); g.strokeStyle = '#6a727c'; g.lineWidth = 3; g.stroke(); g.strokeStyle = '#3fbf6b'; g.lineWidth = 6; g.beginPath(); g.arc(X(z), Q(y), 0.025 * k, -2.4, -0.8); g.stroke(); }
    P.tex.encoding = T.LinearEncoding; P.tex.needsUpdate = true;
  }
  for (const k of ['asi', 'ai', 'alt', 'tc', 'dg', 'vsi']) { const p = C2.GP[k], c = canvasTex(256, 256), m = new T.Mesh(new T.CircleGeometry(R0, 40), new T.MeshBasicMaterial({ map: c.t })); m.position.set(-0.497, p.y, p.z); m.rotation.y = -Math.PI / 2; C2.root.add(m); L[k] = c; }
  const face = g => { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0a0d11'; g.fillRect(0, 0, 256, 256); g.translate(128, 128); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = g.strokeStyle = '#eef2f6'; }, at = (g, a, r0, r1, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(Math.sin(a) * r0, -Math.cos(a) * r0); g.lineTo(Math.sin(a) * r1, -Math.cos(a) * r1); g.stroke(); }, txt = (g, s, a, r, z) => { g.font = `700 ${z}px Inter,sans-serif`; g.fillText(s, Math.sin(a) * r, -Math.cos(a) * r); }, needle = (g, a, l, w) => { g.fillStyle = '#fff'; g.save(); g.rotate(a); g.beginPath(); g.moveTo(-w, 18); g.lineTo(0, -l); g.lineTo(w, 18); g.closePath(); g.fill(); g.restore(); g.beginPath(); g.arc(0, 0, 11, 0, TAU); g.fill(); };
  return { draw() {
    if (++n % 3 && !window.TURN_STOP) return; const s = F[0], ias = iasKt(s); let g;
    g = L.asi.g; face(g); { const A = v => (v - 40) / 125 * 5.2 + 0.35, arc = (u, v, r, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, A(u) - Math.PI / 2, A(v) - Math.PI / 2); g.stroke(); }; arc(48, 129, 112, 9, '#2fbf5b'); arc(129, 163, 112, 9, '#f2c14a'); arc(40, 85, 100, 6, '#ffffff'); g.strokeStyle = '#eef2f6'; for (let v = 40; v <= 160; v += 10) { at(g, A(v), 90, 118, v % 20 ? 3 : 5); if (v % 20 === 0) txt(g, v, A(v), 70, 23); } g.font = '600 17px Inter,sans-serif'; g.fillText('KNOTS', 0, 38); needle(g, A(clamp(ias, 33, 165)), 96, 6); }
    g = L.alt.g; face(g); for (let i = 0; i < 50; i++) at(g, i / 50 * TAU, i % 5 ? 108 : 98, 120, i % 5 ? 2 : 5); for (let i = 0; i < 10; i++) txt(g, i, i / 10 * TAU, 80, 27); g.font = '600 17px Inter,sans-serif'; g.fillText('ALT', 0, -36); needle(g, s.ft / 10000 * TAU, 58, 10); needle(g, s.ft / 1000 * TAU, 100, 6);
    g = L.vsi.g; face(g); { const A = v => -Math.PI / 2 + clamp(v, -2000, 2000) / 2000 * 2.9; for (let v = -2000; v <= 2000; v += 500) { at(g, A(v), 96, 118, 4); if (v % 1000 === 0 || Math.abs(v) === 500) txt(g, Math.abs(v / 100), A(v), 74, 22); } g.font = '600 15px Inter,sans-serif'; g.fillText('UP', -40, -34); g.fillText('DN', -40, 36); needle(g, A(s.vs), 98, 6); }
    g = L.ai.g; face(g); g.save(); g.beginPath(); g.arc(0, 0, 122, 0, TAU); g.clip(); g.rotate(-s.bank * DEG); g.save(); g.translate(0, s.pitch * 3.4); g.fillStyle = '#3c8fd6'; g.fillRect(-300, -400, 600, 400); g.fillStyle = '#8a5a34'; g.fillRect(-300, 0, 600, 400); g.fillStyle = '#fff'; g.fillRect(-300, -2, 600, 4); for (const d of [-20, -10, 10, 20]) g.fillRect(-26, -d * 3.4 - 1.5, 52, 3); g.restore(); g.fillStyle = g.strokeStyle = '#fff'; for (const b of [-60, -45, -30, -20, -10, 10, 20, 30, 45, 60]) at(g, b * DEG, b % 30 ? 108 : 100, 121, b % 30 ? 3 : 5); g.beginPath(); g.moveTo(0, -100); g.lineTo(-9, -120); g.lineTo(9, -120); g.fill(); g.restore(); g.fillStyle = '#ffb21e'; g.beginPath(); g.moveTo(0, -100); g.lineTo(-9, -82); g.lineTo(9, -82); g.fill(); g.fillRect(-70, -3, 42, 7); g.fillRect(28, -3, 42, 7); g.fillRect(-4, -4, 8, 8);
    g = L.dg.g; face(g); g.save(); g.rotate(-s.hdg * DEG); for (let i = 0; i < 36; i++) { at(g, i * TAU / 36, i % 3 ? 106 : 98, 118, 3); if (i % 3 === 0) { g.save(); g.rotate(i * TAU / 36); g.font = '700 23px Inter,sans-serif'; g.fillText({ 0: 'N', 9: 'E', 18: 'S', 27: 'W' }[i] || i, 0, -80); g.restore(); } } g.restore(); g.fillStyle = '#ffb21e'; g.beginPath(); g.moveTo(0, -56); g.lineTo(-13, 30); g.lineTo(13, 30); g.closePath(); g.fill();
    g = L.tc.g; face(g); TCI(g, s, 122); for (const k in L) L[k].t.needsUpdate = true;
  } };
}
