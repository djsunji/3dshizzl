// Gegenstände auf der Karte: Dejans A321neo und Cessna 172 (nach Bildschirmgrösse vergrössert), Pisten, Zentralen,
// Flugweg in der Farbe der geltenden Regel, Lot zum Boden, Wegpunkte, Funkstrecken in beide Richtungen.
const headRot = t => (90 - t) * DEG;
// Ein Modell mit vielen Teilen zu einem Netz je Werkstoff zusammenbacken (für den Verkehr; aus rollen/)
function bake(root) {
  root.updateMatrixWorld(true); const inv = root.parent ? new T.Matrix4().copy(root.parent.matrixWorld).invert() : new T.Matrix4(), rel = new T.Matrix4(), by = new Map();
  const vis = o => { for (let p = o; p && p !== root.parent; p = p.parent) if (!p.visible) return false; return true; };
  root.traverse(o => {
    if (!o.isMesh || Array.isArray(o.material) || !vis(o)) return; const m = o.material; if (m.blending === T.AdditiveBlending || (m.transparent && m.opacity < 0.05)) return;
    let g = o.geometry; if (!g.attributes.position) return; g = g.index ? g.toNonIndexed() : g.clone(); if (!g.attributes.normal) g.computeVertexNormals(); rel.multiplyMatrices(inv, o.matrixWorld); g.applyMatrix4(rel); if (!by.has(m)) by.set(m, []); by.get(m).push(g);
  });
  const out = new T.Group();
  for (const [m, list] of by) {
    let n = 0; for (const g of list) n += g.attributes.position.count; const P = new Float32Array(n * 3), N = new Float32Array(n * 3), UV = new Float32Array(n * 2); let a = 0, b = 0;
    for (const g of list) { const c = g.attributes.position.count; P.set(g.attributes.position.array.subarray(0, c * 3), a); N.set(g.attributes.normal.array.subarray(0, c * 3), a); if (g.attributes.uv) UV.set(g.attributes.uv.array.subarray(0, c * 2), b); a += c * 3; b += c * 2; g.dispose(); }
    const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(P, 3)); bg.setAttribute('normal', new T.BufferAttribute(N, 3)); bg.setAttribute('uv', new T.BufferAttribute(UV, 2)); out.add(new T.Mesh(bg, m));
  }
  return out;
}
const OWN = group(scene), CES = group(scene), OWNL = 0.0445; OWN.rotation.order = CES.rotation.order = 'YXZ'; let CESL = 0.0083, A321B = null, C172B = null;
(function build() {
  try {
    const A = window.makeA321(T, renderer, { srgb: false }); A.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; });
    const k = 0.001; A.pose({ gear: 0, conf: 0 }); A.ROOT.scale.setScalar(k); A.ROOT.position.set(-(A.OX - 21.5) * k, -A.CY * k, 0); const h = new T.Group(); h.add(A.ROOT); A321B = bake(h); OWN.add(A321B);
  } catch (e) { console.error('A321', e); fail('The aircraft could not be built. Please reload the page.'); }
  try {
    const r = makeC172(T).root; r.rotation.z = 0;
    // Die Cessna-Farben sind für sRGB-Ausgabe nach linear gerechnet; diese Bühne gibt linear aus: zurückrechnen (wie in sichtnavigation/)
    r.traverse(o => { if (o.userData && o.userData.part) o.userData = {}; for (const m of o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []) { if (m._lin) continue; m._lin = 1; if (m.envMapIntensity !== undefined) m.envMapIntensity *= 0.35; if (m.color) m.color.convertLinearToSRGB().multiplyScalar(0.9); if (m.emissive) m.emissive.convertLinearToSRGB(); } });
    r.scale.setScalar(0.001); r.updateMatrixWorld(true); const b = new T.Box3().setFromObject(r), c = b.getCenter(V(0, 0, 0)); r.position.sub(c); CESL = b.max.x - b.min.x; const h = new T.Group(); h.add(r); C172B = bake(h); CES.add(C172B);
  } catch (e) { console.error('C172', e); }
})();
const cloneOf = b => { const g = group(scene); g.rotation.order = 'YXZ'; if (b) b.children.forEach(m => g.add(new T.Mesh(m.geometry, m.material))); g.visible = false; return g; };
// Ein Flugzeug hinstellen: p = { x, z, ft, hdg, bank, vs, gs }, px = Länge im Bild in Pixeln
function putAc(o, p, len, px, pitch) { o.position.set(p.x, Y(p.ft), p.z); o.rotation.set(-(p.bank || 0) * DEG, headRot(p.hdg), (pitch || 0) * DEG); o.scale.setScalar(clamp(camera.position.distanceTo(o.position) * PX.k * px / len, 1, 1800)); }

/* ---------- Pisten auf der Karte ---------- */
const strips = [[ZRH, 270, 3.4], [MXP, 350, 3.9], [LUZ, LUZ.hdg, 1.0], [BIR, 260, 1.0]];
for (const [p, h, L] of strips) { const m = mesh(new T.PlaneGeometry(0.55, L * 1.3), new T.MeshBasicMaterial({ color: '#20262e', polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), scene, [p.x, hY(p.x, p.z) + 0.12, p.z], [-Math.PI / 2, 0, -h * DEG]); const w = mesh(new T.PlaneGeometry(0.09, L * 1.15), new T.MeshBasicMaterial({ color: '#ffffff', polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -8 }), m, [0, 0, 0.03]); w.renderOrder = 1; }

/* ---------- Zentralen der Flugsicherung, Turm in Mailand, Satellit: feste Bildgrösse ---------- */
const COL = { ok: '#ff4fa0', try: '#ff5a66', keep: '#ffb020', mfa: '#ff8a2a', filed: '#5b9bff', hold: '#b48bff', des: '#2fd07f', app: '#2fd07f', gnd: '#2fd07f', vmc: '#2fd07f', vfr: '#2fd07f', chart: '#ffb020', chart1: '#5b9bff', acc: '#2f6fe4', good: '#39e08a', bad: '#ff3b4a' };
const HOUSE = {};
(function haeuser() {
  const wall = mStd('#e8edf3', { roughness: 0.7 }), dark = mStd('#1f2a3a', { roughness: 0.25, metalness: 0.3 }), roof = mStd('#5b6878', { roughness: 0.6 });
  const tower = c => { const g = group(scene), t = mStd(c, { roughness: 0.5 }); mesh(new T.CylinderGeometry(0.1, 0.14, 1.1, 20), wall, g, [0, 0.55, 0]); mesh(new T.CylinderGeometry(0.27, 0.19, 0.24, 8), dark, g, [0, 1.22, 0]); mesh(new T.CylinderGeometry(0.29, 0.29, 0.06, 8), t, g, [0, 1.37, 0]); mesh(new T.CylinderGeometry(0.012, 0.012, 0.35, 6), t, g, [0, 1.55, 0]); return g; };
  const centre = c => { const g = group(scene), t = mStd(c, { roughness: 0.5 }); mesh(new T.BoxGeometry(1.2, 0.42, 0.7), wall, g, [0, 0.21, 0]); mesh(new T.BoxGeometry(1.22, 0.12, 0.72), dark, g, [0, 0.24, 0]); mesh(new T.BoxGeometry(1.26, 0.06, 0.76), roof, g, [0, 0.45, 0]); mesh(new T.CylinderGeometry(0.03, 0.03, 0.34, 8), roof, g, [0.3, 0.6, 0]); const d = mesh(new T.LatheGeometry([...Array(9)].map((_, i) => new T.Vector2(i / 8 * 0.27, (i / 8) * (i / 8) * 0.13)), 28), t, g, [0.3, 0.76, 0], [0.7, 0, 0]); d.material.side = T.DoubleSide; return g; };
  const sat = () => { const g = group(scene), b = mStd('#d9c07a', { metalness: 0.5, roughness: 0.35 }), p = mStd('#24468f', { metalness: 0.4, roughness: 0.3 }); mesh(new T.BoxGeometry(0.34, 0.34, 0.4), b, g); for (const s of [-1, 1]) { mesh(new T.BoxGeometry(0.72, 0.02, 0.3), p, g, [s * 0.58, 0, 0]); mesh(new T.BoxGeometry(0.1, 0.03, 0.03), roofM, g, [s * 0.2, 0, 0]); } const d = mesh(new T.LatheGeometry([...Array(9)].map((_, i) => new T.Vector2(i / 8 * 0.2, (i / 8) * (i / 8) * 0.1)), 24), mStd('#f1f4f8', { side: T.DoubleSide }), g, [0, -0.2, 0], [Math.PI, 0, 0]); d.position.y = -0.28; return g; }, roofM = roof;
  const add = (k, g, p, px) => { g.position.set(p.x, p.y !== undefined ? p.y : hY(p.x, p.z), p.z); g.userData = { px, h: 1.5 }; HOUSE[k] = g; };
  add('zac', centre(COL.acc), { x: SITE.zac.x + 2, z: SITE.zac.z }, 32); add('mac', centre(COL.acc), SITE.mac, 32); add('mxp', tower('#7d8ea6'), { x: MXP.x + 2.4, z: MXP.z }, 30); add('sat', sat(), { x: 30, y: 62, z: 90 }, 46);
})();
const houseTop = k => { const h = HOUSE[k]; return V(h.position.x, h.position.y + (k === 'sat' ? -0.35 : k === 'mxp' ? 1.35 : 0.85) * h.scale.y, h.position.z); };
function scaleHouses() { for (const k in HOUSE) { const h = HOUSE[k]; h.scale.setScalar(clamp(camera.position.distanceTo(h.position) * PX.k * h.userData.px / 1.2, 0.4, 14)); h.visible = k === 'sat' ? S.tr === 'dl' : !S.dunst && (k !== 'mxp' || S.sc !== 'vfr'); } }   // S.dunst: mitten in der Wolke

/* ---------- Flugweg: Farbe nach der Regel, die gilt; dahinter blass, was noch kommt; Vorhang bis zum Boden ---------- */
const PATHL = tubes(4), FUT = tubes(3), DROP = tubes(1.5), FILE = tubes(2.4); PATHL.renderOrder = 13; FUT.renderOrder = 12; DROP.renderOrder = 11; FILE.renderOrder = 11; scene.add(PATHL, FUT, DROP, FILE);
const CS = Object.fromEntries(Object.entries(COL).map(([k, c]) => [k, new T.Color(c).toArray()])), pP = i => V(FL.X[i], Y(FL.FT[i]) + 0.05, FL.Z[i]);
const pathPts = (a, b, st) => { const p = [], cs = []; for (let i = a; i < b; i += st) { p.push(pP(i)); cs.push(CS[FL.PH[i]]); } p.push(pP(b)); cs.push(CS[FL.PH[b]]); return p.length > 1 ? [{ p, cs }] : []; };
let pastK = -1;
flHooks.push(F => {
  tubeGeo(pathPts(0, F.n - 1, S.sc === 'vfr' ? 2 : 4).map(l => ({ ...l, a: 0.42 })), FUT.geometry); pastK = -1;
  const f = S.sc === 'arr' || S.sc === 'vmc' ? [FIX.ENTRY, FIX.ADRIL, FIX.BREMI, FIX.CORVU, FIX.NUDOR] : []; const L = [];
  if (f.length) { const Q = []; for (let i = 1; i < f.length; i++) seg(V(f[i - 1].x, 0, f[i - 1].z), V(f[i].x, 0, f[i].z), 30).forEach(p => Q.push(p)); const h = S.asg * 100; Q.forEach(p => { p.y = Y(h) + 0.1; }); L.push({ p: Q, c: '#ffffff', a: 0.9, dash: 46 }); } tubeGeo(L, FILE.geometry);
});
function drawPast() { const i = Math.floor(clamp(S.t, 0, FL.n - 1)); if (Math.abs(i - pastK) < (S.rate > 9 ? 8 : 2) && i >= pastK && pastK >= 0) return; pastK = i; tubeGeo(pathPts(0, Math.max(1, i), S.sc === 'vfr' ? 2 : 5), PATHL.geometry); }
let dropK = '';
function drawDrop() { const a = S.ac, k = a.x.toFixed(1) + a.z.toFixed(1) + a.ft.toFixed(0); if (k === dropK) return; dropK = k; tubeGeo([{ p: seg(V(a.x, Y(a.ft), a.z), V(a.x, Math.min(Y(a.ft), hY(a.x, a.z)), a.z), 8), c: '#ffffff', a: 0.75 }], DROP.geometry); }
// Wegpunkte: kleine Dreiecke am Boden mit Stab bis zur Höhe des Fluges
const WPT = group(scene), wpM = {};
for (const k of ['ADRIL', 'BREMI', 'CORVU', 'NUDOR', 'DOLVI', 'GOTAR', 'LIMOR']) { const p = FIX[k], m = mesh(new T.CylinderGeometry(1, 1, 0.12, 3), new T.MeshBasicMaterial({ color: k === 'NUDOR' ? '#b48bff' : '#ffffff' }), WPT, [p.x, hY(p.x, p.z) + 0.5, p.z]); wpM[k] = m; }
const wpOn = k => FL.names.includes(k) || S.filed && (S.sc === 'arr') && ['ADRIL', 'BREMI', 'CORVU'].includes(k);
function stepWpt() { for (const k in wpM) { const m = wpM[k]; m.visible = wpOn(k) && !S.dunst; if (m.visible) m.scale.setScalar(clamp(camera.position.distanceTo(m.position) * PX.k * 7, 0.3, 4)); } }
// Mindesthöhen je Strecke: durchscheinende Stufen über dem Gelände, 5 NM breit nach jeder Seite
const MFAG = mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: '#ff8a2a', transparent: true, opacity: 0.3, side: T.DoubleSide, depthWrite: false }), scene), MFAE = tubes(1.8); MFAG.frustumCulled = false; MFAG.renderOrder = 6; MFAE.renderOrder = 7; scene.add(MFAE);
flHooks.push(F => {
  const pos = [], L = []; if (S.sc === 'arr' || S.sc === 'dep') { const Q = []; for (let i = 1; i < F.W.length; i++) { const a = F.W[i - 1], b = F.W[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / 45)); for (let k = 0; k < n; k++) Q.push([[a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n], [a[0] + (b[0] - a[0]) * (k + 1) / n, a[1] + (b[1] - a[1]) * (k + 1) / n]]); }
    for (const [a, b] of Q) { const m = mfaLeg(a, b); if (m < 5000) continue; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / l * 9.3, z = (b[0] - a[0]) / l * 9.3, y = Y(m), c = [[a[0] + x, a[1] + z], [b[0] + x, b[1] + z], [b[0] - x, b[1] - z], [a[0] - x, a[1] - z]].map(p => V(p[0], y, p[1])); for (const i of [0, 1, 2, 0, 2, 3]) pos.push(c[i].x, c[i].y, c[i].z); const E = []; for (let i = 0; i < 4; i++) E.push(...seg(c[i], c[(i + 1) % 4], 10)); L.push({ p: E, c: '#ff8a2a', a: 0.9 }); } }
  MFAG.geometry.dispose(); MFAG.geometry = new T.BufferGeometry(); MFAG.geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); tubeGeo(L, MFAE.geometry);
});

/* ---------- Funk: ein Bogen vom Flugzeug zur Stelle, einer zurück; grün und bewegt = geht, rot gestrichelt mit Kreuz = geht nicht ---------- */
const LNK = flowTubes(4.2, 1.1), LNKX = tubes(3), LNKB = flowTubes(4.6, 1.3); for (const m of [LNK, LNKX, LNKB]) { m.renderOrder = 14; scene.add(m); } LNK.material.uniforms.uB.value = LNKB.material.uniforms.uB.value = 0.45; let lnkK = '';
const bow = (a, b, h, side) => { const m = a.clone().lerp(b, 0.5), d = b.clone().sub(a), n = V(-d.z, 0, d.x).normalize(); m.y = Math.max(a.y, b.y) + a.distanceTo(b) * h; m.addScaledVector(n, a.distanceTo(b) * (side || 0)); return new T.QuadraticBezierCurve3(a, m, b).getPoints(40); };
// Zuständige Zentrale: südlich des Alpenkamms Mailand, nördlich Zürich
const acc = () => S.sc === 'vfr' || S.sc === 'dep' || S.ac.z < 2 ? 'zac' : 'mac';
const relP = { x: 0, z: 0, ft: 0, hdg: 0 };
function drawLinks() {
  const on = S.link !== '' && S.ac.ph !== 'gnd'; LNK.visible = LNKX.visible = LNKB.visible = on; if (!on) return;
  const p = own().position, h = houseTop(acc()), k = [p.x.toFixed(2), p.y.toFixed(2), p.z.toFixed(2), h.x, HOUSE.mac.scale.x.toFixed(1), S.link, S.tr, lost(), relP.x.toFixed(1)].join(); if (k === lnkK) return; lnkK = k;
  const l = lost(), up = !l || S.link === 'rx', dn = !l || S.link === 'tx', A = [], B = [], C0 = [], a = p.clone();
  const dead = (P, c) => { B.push({ p: P, c, dash: 22, a: 0.95 }); const q = P[20], s = camera.position.distanceTo(q) * PX.k * 9, e = V(1, 0, 0).applyQuaternion(camera.quaternion).multiplyScalar(s), u = V(0, 1, 0).applyQuaternion(camera.quaternion).multiplyScalar(s); B.push({ p: seg(q.clone().sub(e).sub(u), q.clone().add(e).add(u), 4), c }, { p: seg(q.clone().sub(e).add(u), q.clone().add(e).sub(u), 4), c }); };
  const go = bow(a, h, 0.05, 0.05), re = bow(h, a, 0.05, 0.05);
  if (dn) A.push({ p: go, c: COL.good, dash: 5 }); else dead(go, COL.bad); if (up) A.push({ p: re, c: '#8fd0ff', dash: 5 }); else dead(re, COL.bad);
  if (l && S.tr === 'ch') C0.push({ p: bow(a, houseTop('mxp'), 0.05, 0.05), c: COL.good, dash: 5 }, { p: bow(houseTop('mxp'), a, 0.05, 0.05), c: '#8fd0ff', dash: 5 });
  if (l && S.tr === 'rel') { const r = V(relP.x, Y(relP.ft), relP.z); C0.push({ p: bow(a, r, 0.1), c: COL.good, dash: 4 }, { p: bow(r, h, 0.06), c: COL.good, dash: 5 }); }
  if (l && S.tr === 'dl') { const s = houseTop('sat'); C0.push({ p: seg(a, s, 40), c: COL.good, dash: 5 }, { p: seg(s, h, 40), c: COL.good, dash: 5 }); }
  tubeGeo(A, LNK.geometry); tubeGeo(B, LNKX.geometry); tubeGeo(C0, LNKB.geometry);
}
// IDENT: Ring um das Flugzeug
const IDR = tubes(4, { depthTest: false }); IDR.renderOrder = 15; scene.add(IDR);
function drawIdent() { const u = S.tt - S.id; IDR.visible = u >= 0 && u < 6; if (!IDR.visible) return; const p = own().position, d = camera.position.distanceTo(p) * PX.k, L = []; for (let i = 0; i < 2; i++) { const q = (u * 0.7 + i * 0.5) % 1, r = d * (26 + q * 60), e = V(1, 0, 0).applyQuaternion(camera.quaternion), n = V(0, 1, 0).applyQuaternion(camera.quaternion); L.push({ p: [...Array(48)].map((_, k) => p.clone().addScaledVector(e, Math.cos(k / 48 * TAU) * r).addScaledVector(n, Math.sin(k / 48 * TAU) * r)), c: '#ffffff', a: 1 - q, closed: true }); } tubeGeo(L, IDR.geometry); }
