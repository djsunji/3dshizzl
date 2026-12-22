// Gegenstände im Bild: Dejans Cessna 172 (cessna-172/src) mit Klappen, Rudern und Instrumenten, ihr Schatten, Bahn und Spur, Volte-Marken
// (High Key, Low Key, Zielpunkt), Vergleichsbahnen für das Gleiten.
const OWN = group(scene); OWN.rotation.order = 'YXZ'; let PROP = null, OWNL = 0.0083, C2 = null, GEARH = 0.0013; const EYE = V(0, 0, 0);
(function makeOwn() {
  try {
    C2 = makeC172(T); const r = C2.root; r.rotation.z = 0;
    // Die Cessna-Farben sind für sRGB-Ausgabe nach linear gerechnet; diese Bühne gibt linear aus: zurückrechnen
    r.traverse(o => { if (o.userData && o.userData.part) o.userData = {}; for (const m of o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []) { if (m._lin) continue; m._lin = 1; if (m.envMapIntensity !== undefined) m.envMapIntensity *= 0.35; if (m.color) m.color.convertLinearToSRGB().multiplyScalar(0.9); if (m.emissive) m.emissive.convertLinearToSRGB(); } });
    const pr = r.getObjectByName('propeller'); PROP = pr ? pr.children[0] : null;
    r.scale.setScalar(0.001); r.updateMatrixWorld(true); const b = new T.Box3().setFromObject(r), c = b.getCenter(V(0, 0, 0)); r.position.sub(c); OWNL = b.max.x - b.min.x; GEARH = (b.max.y - b.min.y) / 2; OWN.add(r);
    EYE.set(-0.00103, 0.00052, -0.00027).sub(c);
  } catch (e) { console.error('C172', e); mesh(new T.CylinderGeometry(0.0005, 0.0005, 0.008, 12), mStd('#f2f4f7'), OWN, [0, 0, 0], [0, 0, Math.PI / 2]); mesh(new T.BoxGeometry(0.0015, 0.0002, 0.011), mStd('#f2f4f7'), OWN, [0.001, 0.0005, 0]); }
})();
const SHADOW = (() => {
  const K = canvasTex(128, 128), g = K.g, X = q => 64 + q * 9; g.filter = 'blur(2px)'; g.fillStyle = '#000'; g.fillRect(X(-4), 64 - 5, 72, 10); g.fillRect(X(0.6), X(-5.5), 14, 99); g.fillRect(X(-4), X(-1.7), 9, 31); K.t.needsUpdate = true;
  const geo = new T.PlaneGeometry(0.0142, 0.0142); geo.rotateX(-Math.PI / 2); const m = mesh(geo, new T.MeshBasicMaterial({ map: K.t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, color: '#0b1a12' }), scene); m.renderOrder = 2;
  return { update(hdg) { const p = OWN.position, a = p.y - hAt(p.x, p.z), t = Math.max(0, a - GEARH) / SUN.y, x = p.x - SUN.x * t, z = p.z - SUN.z * t, o = 0.5 * (1 - sstep(0.12, 0.6, a)); m.visible = OWN.visible && o > 0.01; if (!m.visible) return; m.position.set(x, hAt(x, z) + 0.0004, z); m.rotation.y = headRot(hdg); m.scale.setScalar(Math.min(3, OWN.scale.x)); m.material.opacity = o; } };
})();
const headRot = t => (90 - t) * DEG;
let surfK = '';
function moveParts(dt) {   // Propeller, Klappen, Ruder, Türen
  const a = S.ac, run = !failed(), rpm = run ? 40 : a.on === 'ground' || a.on === undefined ? clamp(a.gs / 60, 0, 1) * 4 : clamp(a.ias / 68, 0.4, 1.4) * 13; if (PROP) PROP.rotation.x += dt * rpm;
  if (!C2) return; const i = a.i, db = clamp(((FL.bank[Math.min(FL.bank.length - 1, i + 2)] || 0) - (FL.bank[i] || 0)) / 8, -1, 1), door = S.doors && (a.on === 'ground' && a.gs < 2 || a.ph === 'final' && a.ft - a.g < 500) ? (a.on === 'ground' ? 1 : 0.06) : 0, up = a.on === 'flare' ? 0.55 : a.on === 'ground' && failed() ? 0.8 * clamp(a.gs / 30, 0, 1) : 0.12, k = [a.flap.toFixed(0), db.toFixed(1), up.toFixed(1), door, a.slip].join(); if (k === surfK) return; surfK = k;
  C2.setSurfaces({ flap: a.flap, roll: a.slip ? 0.5 : db, pitch: up, yaw: a.slip ? -1 : db * 0.4, trim: 0.2, doors: door, brake: false });
}
/* ---------- Instrumente im Brett: Fahrt, Horizont, Höhe, Vario, Kurs, Wendezeiger, auf Leinwand gezeichnet ---------- */
const DIALS = (() => {
  if (!C2) return { draw() {} }; const L = {}, R0 = 0.044; let n = 0;
  if (C2.PANEL) {                                      // Brett: grau, mit Fassungen, Funkstapel und Motorinstrumenten
    const P = C2.PANEL, c = P.cv, g = c.getContext('2d'), W = c.width, H = c.height, X = z => (z / P.w + 0.5) * W, Q = y => (0.5 - (y - P.y) / P.h) * H, k = W / P.w, rr = (x, y, w, h, r, f, s) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fillStyle = f; g.fill(); if (s) { g.strokeStyle = s; g.lineWidth = 3; g.stroke(); } };
    const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#343a42'); q.addColorStop(0.35, '#4b525b'); q.addColorStop(1, '#3d434b'); g.fillStyle = q; g.fillRect(0, 0, W, H);
    for (const n of ['asi', 'ai', 'alt', 'tc', 'dg', 'vsi']) { const p = C2.GP[n]; g.beginPath(); g.arc(X(p.z), Q(p.y), 0.052 * k, 0, TAU); g.fillStyle = '#16191d'; g.fill(); g.strokeStyle = '#6a727c'; g.lineWidth = 3; g.stroke(); }
    for (let i = 0; i < 4; i++) { const y = Q(0.2) + i * 62; rr(X(0.0), y, 0.17 * k, 54, 7, '#15181c', '#646c76'); rr(X(0.012), y + 11, 0.146 * k, 30, 4, '#20352c'); g.fillStyle = '#ffb54a'; g.font = '700 24px Inter,sans-serif'; g.textBaseline = 'middle'; g.fillText(['121.500  118.255', '7700  ALT', '113.00  247°', 'GPS  ' + 'LSGY'][i], X(0.02), y + 27); }
    for (const z of [0.25, 0.33]) for (const y of [0.165, 0.08]) { g.beginPath(); g.arc(X(z), Q(y), 0.033 * k, 0, TAU); g.fillStyle = '#14171b'; g.fill(); g.strokeStyle = '#6a727c'; g.lineWidth = 3; g.stroke(); g.strokeStyle = '#3fbf6b'; g.lineWidth = 6; g.beginPath(); g.arc(X(z), Q(y), 0.025 * k, -2.4, -0.8); g.stroke(); g.strokeStyle = '#f2f4f7'; g.lineWidth = 4; g.beginPath(); g.moveTo(X(z), Q(y)); g.lineTo(X(z) - 0.022 * k, Q(y) + 0.008 * k); g.stroke(); }
    P.tex.encoding = T.LinearEncoding; P.tex.needsUpdate = true;
  }
  for (const k of ['asi', 'ai', 'alt', 'tc', 'dg', 'vsi']) { const p = C2.GP[k], c = canvasTex(256, 256), m = new T.Mesh(new T.CircleGeometry(R0, 40), new T.MeshBasicMaterial({ map: c.t })); m.position.set(-0.497, p.y, p.z); m.rotation.y = -Math.PI / 2; C2.root.add(m); L[k] = c; }
  const face = g => { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0a0d11'; g.fillRect(0, 0, 256, 256); g.translate(128, 128); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = g.strokeStyle = '#eef2f6'; }, at = (g, a, r0, r1, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(Math.sin(a) * r0, -Math.cos(a) * r0); g.lineTo(Math.sin(a) * r1, -Math.cos(a) * r1); g.stroke(); }, txt = (g, s, a, r, z) => { g.font = `700 ${z}px Inter,sans-serif`; g.fillText(s, Math.sin(a) * r, -Math.cos(a) * r); }, needle = (g, a, l, w) => { g.fillStyle = '#fff'; g.save(); g.rotate(a); g.beginPath(); g.moveTo(-w, 18); g.lineTo(0, -l); g.lineTo(w, 18); g.closePath(); g.fill(); g.restore(); g.beginPath(); g.arc(0, 0, 11, 0, TAU); g.fill(); };
  return { draw() {
    if (++n % 3) return; const a = S.ac; let g;
    g = L.asi.g; face(g); { const A = v => (v - 40) / 125 * 5.2 + 0.35, arc = (u, v, r, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, A(u) - Math.PI / 2, A(v) - Math.PI / 2); g.stroke(); }; arc(48, 129, 112, 9, '#2fbf5b'); arc(129, 163, 112, 9, '#f2c14a'); arc(40, 85, 100, 6, '#ffffff'); g.strokeStyle = '#eef2f6'; for (let v = 40; v <= 160; v += 10) { at(g, A(v), 90, 118, v % 20 ? 3 : 5); if (v % 20 === 0) txt(g, v, A(v), 70, 23); } g.font = '600 17px Inter,sans-serif'; g.fillText('KNOTS', 0, 38); needle(g, A(Math.max(33, a.ias)), 96, 6); }
    g = L.alt.g; face(g); for (let i = 0; i < 50; i++) at(g, i / 50 * TAU, i % 5 ? 108 : 98, 120, i % 5 ? 2 : 5); for (let i = 0; i < 10; i++) txt(g, i, i / 10 * TAU, 80, 27); g.font = '600 17px Inter,sans-serif'; g.fillText('ALT', 0, -36); needle(g, a.ft / 10000 * TAU, 58, 10); needle(g, a.ft / 1000 * TAU, 100, 6);
    g = L.vsi.g; face(g); { const A = v => -Math.PI / 2 + clamp(v, -2000, 2000) / 2000 * 2.9; for (let v = -2000; v <= 2000; v += 500) { at(g, A(v), 96, 118, 4); if (v % 1000 === 0 || Math.abs(v) === 500) txt(g, Math.abs(v / 100), A(v), 74, 22); } g.font = '600 15px Inter,sans-serif'; g.fillText('UP', -40, -34); g.fillText('DN', -40, 36); needle(g, A(a.vs), 98, 6); }
    g = L.ai.g; face(g); g.save(); g.beginPath(); g.arc(0, 0, 122, 0, TAU); g.clip(); g.rotate(-a.bank * DEG); g.translate(0, a.pitch * 3.4); g.fillStyle = '#3c8fd6'; g.fillRect(-300, -400, 600, 400); g.fillStyle = '#8a5a34'; g.fillRect(-300, 0, 600, 400); g.fillStyle = '#fff'; g.fillRect(-300, -2, 600, 4); for (const d of [-20, -10, 10, 20]) g.fillRect(-26, -d * 3.4 - 1.5, 52, 3); g.restore(); g.fillStyle = '#ffb21e'; g.fillRect(-70, -3, 42, 7); g.fillRect(28, -3, 42, 7); g.fillRect(-4, -4, 8, 8);
    g = L.dg.g; face(g); g.save(); g.rotate(-a.hdg * DEG); for (let i = 0; i < 36; i++) { at(g, i * TAU / 36, i % 3 ? 106 : 98, 118, 3); if (i % 3 === 0) { g.save(); g.rotate(i * TAU / 36); g.font = '700 23px Inter,sans-serif'; g.fillText({ 0: 'N', 9: 'E', 18: 'S', 27: 'W' }[i] || i, 0, -80); g.restore(); } } g.restore(); g.fillStyle = '#ffb21e'; g.beginPath(); g.moveTo(0, -56); g.lineTo(-13, 30); g.lineTo(13, 30); g.closePath(); g.fill();
    g = L.tc.g; face(g); for (const q of [-1.2, 0, 1.2]) { at(g, Math.PI / 2 + q * 0.3, 98, 118, 6); at(g, -Math.PI / 2 + q * 0.3, 98, 118, 6); } g.save(); g.rotate(clamp(a.bank, -40, 40) * DEG * 0.9); g.fillRect(-88, -4, 176, 8); g.fillRect(-4, -28, 8, 30); g.restore(); g.fillStyle = '#e8eef4'; g.fillRect(-46, 58, 92, 22); g.fillStyle = '#0a0d11'; g.beginPath(); g.arc(a.slip ? 26 : 0, 69, 9, 0, TAU); g.fill();
    for (const k in L) L[k].t.needsUpdate = true;
  } };
})();

/* ---------- Bahn und geflogener Weg ---------- */
const MAG = '#e0257a', AMB = '#ffb21e', RED = '#ff3b4a', GRN = '#3ddc7f', BLU = '#38a3ff';
const PATHL = tubes(3.2), DROP = tubes(1.4), TRAIL = { mesh: tubes(3.6), pts: [] }; PATHL.renderOrder = 6; DROP.renderOrder = 4; TRAIL.mesh.renderOrder = 7; scene.add(PATHL, DROP, TRAIL.mesh);
const badEnd = R => R.res && !['ok'].includes(R.res.k);
flHooks.push(R => {
  const L = []; let cur = null, last = '';
  for (let i = 0; i < R.x.length; i += R.ft[i] - R.g[i] < 250 ? 1 : Math.abs(R.bank[i]) > 8 ? 3 : 6) {
    const v = V(R.x[i], Y(R.ft[i]) + 0.0012, R.z[i]), c = i < R.fail ? '#b9c6d6' : MAG;
    if (c !== last) { if (cur) cur.p.push(v); cur = { p: [], c }; L.push(cur); last = c; } cur.p.push(v);
  }
  const n = R.x.length - 1; cur.p.push(V(R.x[n], Y(R.ft[n]) + 0.0012, R.z[n]));
  if (S.mode !== 'glide' && badEnd(R)) for (const s of [-1, 1]) L.push({ p: [V(R.x[n] - 0.03, Y(R.ft[n]) + 0.045 - s * 0.03, R.z[n]), V(R.x[n] + 0.03, Y(R.ft[n]) + 0.045 + s * 0.03, R.z[n])], c: RED });
  tubeGeo(L.filter(l => l.p.length > 1), PATHL.geometry); trailClear();
});
function trailClear() { TRAIL.pts = []; tubeGeo([], TRAIL.mesh.geometry); }
function trailAdd() {
  const a = S.ac, p = V(a.x, Y(a.ft) + 0.0012, a.z), l = TRAIL.pts[TRAIL.pts.length - 1]; if (l && l.distanceTo(p) < 0.03) return;
  TRAIL.pts.push(p); if (TRAIL.pts.length > 900) TRAIL.pts.shift(); if (TRAIL.pts.length > 1) tubeGeo([{ p: TRAIL.pts, c: '#28b4ff', a: 0.25, a1: 0.95 }], TRAIL.mesh.geometry);
}
/* ---------- Volte: High Key, Low Key, Zielpunkt, Drittel im Feld ---------- */
const KEYL = tubes(2.4), AIML = tubes(3), KP = { hi: V(0, 0, 0), lo: V(0, 0, 0), aim: V(0, 0, 0), third: V(0, 0, 0), on: false, hiFt: 0, loFt: 0 }; KEYL.renderOrder = AIML.renderOrder = 6; scene.add(KEYL, AIML);
const ringAt = (x, y, z, r, c) => ({ p: [...Array(28)].map((_, i) => V(x + Math.cos(i / 28 * TAU) * r, y === null ? hAt(x + Math.cos(i / 28 * TAU) * r, z + Math.sin(i / 28 * TAU) * r) + 0.003 : y, z + Math.sin(i / 28 * TAU) * r)), c, closed: true });
flHooks.push(R => {
  const L = [], A = aimPt(), M = []; KP.on = false; if (R.plan && R.plan.kind !== 'base') {
    const find = p => R.ph.indexOf(p), near = (t, q) => { let b = -1, m = 9; const P = frF(A, t, q); for (let i = Math.max(0, R.fail); i < R.x.length; i++) { const d = Math.hypot(R.x[i] - P[0], R.z[i] - P[1]); if (d < m) { m = d; b = i; } } return b; }, qs = R.plan.q * R.plan.side, h = R.plan.kind === 'hk' ? find('down') - 1 : -1, l = near(0, qs);
    const pole = (i, r, c, k) => { const v = V(R.x[i], Y(R.ft[i]), R.z[i]); KP[k].copy(v); KP[k + 'Ft'] = R.ft[i] - gFt(A.x, A.z); L.push({ p: seg(V(v.x, hAt(v.x, v.z), v.z), v, 10), c: '#ffffff', a: 0.75 }, ringAt(v.x, v.y, v.z, r, c)); };
    if (h > 0) pole(h, 0.07, '#7cc4ff', 'hi'); else KP.hi.set(0, -99, 0); pole(l, 0.07, GRN, 'lo'); KP.on = true;
  }
  if (A) { KP.aim.set(A.x, hAt(A.x, A.z), A.z); const u = Math.sin(A.dir * DEG), v = -Math.cos(A.dir * DEG); if (R.E && R.E.F) { M.push(ringAt(A.x, null, A.z, 0.022, '#fff04a')); const w = 0.09, P = s => { const x = A.x - v * s, z = A.z + u * s; return V(x, hAt(x, z) + 0.003, z); }; M.push({ p: [...Array(9)].map((_, i) => P(lerp(-w, w, i / 8))), c: '#fff04a' }); } }
  tubeGeo(L, KEYL.geometry); tubeGeo(M, AIML.geometry);
});
/* ---------- Vergleich: drei Geschwindigkeiten aus derselben Höhe ---------- */
const CMPL = tubes(2.6), CMP = []; CMPL.renderOrder = 6; scene.add(CMPL); let cmpK = '';
function drawCmp() {
  const on = S.cmp && S.mode === 'glide', k = on ? [S.wd, S.ws, S.m, S.ias].join() : ''; if (k === cmpK) return; cmpK = k; CMP.length = 0; if (!on) { tubeGeo([], CMPL.geometry); return; }
  const L = []; for (const [v, c] of [[55, '#ffb21e'], [68, '#3ddc7f'], [90, '#38a3ff']]) { const R = flyGlide({ ias: v, W: windNow(), m: S.m }), p = []; let e = R.on.findIndex(o => o !== 'air'); if (e < 0) e = R.x.length - 1; for (let i = 0; i < e; i += 8) p.push(V(R.x[i], Y(R.ft[i]), R.z[i])); p.push(V(R.x[e], Y(R.ft[e]), R.z[e])); L.push({ p, c }, ringAt(R.x[e], null, R.z[e], 0.11, c)); const at = V(R.x[e], hAt(R.x[e], R.z[e]) + { 55: 0.95, 68: 0.3, 90: 1.6 }[v], R.z[e]); L.push({ p: seg(V(at.x, at.y - { 55: 0.95, 68: 0.3, 90: 1.6 }[v], at.z), at, 10), c, a: 0.9 }); CMP.push({ v, c, d: R.dist, at }); } tubeGeo(L, CMPL.geometry);
}
// Senkrechte Linie zum Boden: Höhe über Grund
let dropK = ''; function drawDrop() { const a = S.ac; DROP.visible = !inCab(S.view) && a.ft - a.g > 200; if (!DROP.visible) return; const k = a.x.toFixed(2) + a.z.toFixed(2); if (k === dropK) return; dropK = k; tubeGeo([{ p: seg(V(a.x, Y(a.ft), a.z), V(a.x, Y(a.g), a.z), 12), c: '#ffffff', a: 0.8 }], DROP.geometry); }
