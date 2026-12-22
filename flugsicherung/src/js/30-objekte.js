// Gegenstände auf der Karte: Dejans A321neo und Cessna 172 (nach Bildschirmgrösse vergrössert), Pisten, Türme und Zentralen,
// Flugweg in der Farbe der zuständigen Stelle, Lot zum Boden, Strahl von der Stelle zum Flugzeug.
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
const OWN = group(scene), CES = group(scene), OWNL = 0.0445; OWN.rotation.order = CES.rotation.order = 'YXZ'; let CESL = 0.0083, A321B = null, C172B = null, PROP = null;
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
const strips = [[ZRH, 270, 3.4], [MXP, 350, 3.9], [SMV, 25, 2.2], [ll(46.161, 8.879), 260, 1.4], [ll(47.4436, 8.2336), 260, 1.2]];
for (const [p, h, L] of strips) { const m = mesh(new T.PlaneGeometry(0.55, L * 1.3), new T.MeshBasicMaterial({ color: '#20262e', polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -30 }), scene, [p.x, hY(p.x, p.z) + 0.12, p.z], [-Math.PI / 2, 0, -h * DEG]); const w = mesh(new T.PlaneGeometry(0.09, L * 1.15), new T.MeshBasicMaterial({ color: '#ffffff', polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -60 }), m, [0, 0, 0.03]); w.renderOrder = 1; }

/* ---------- Türme und Zentralen: kleine Gebäude in fester Bildgrösse ---------- */
const HOUSE = {};
(function haeuser() {
  const wall = mStd('#e8edf3', { roughness: 0.7 }), dark = mStd('#1f2a3a', { roughness: 0.25, metalness: 0.3 }), roof = mStd('#5b6878', { roughness: 0.6 });
  const tower = c => { const g = group(scene), t = mStd(c, { roughness: 0.5 }); mesh(new T.CylinderGeometry(0.1, 0.14, 1.1, 20), wall, g, [0, 0.55, 0]); mesh(new T.CylinderGeometry(0.27, 0.19, 0.24, 8), dark, g, [0, 1.22, 0]); mesh(new T.CylinderGeometry(0.29, 0.29, 0.06, 8), t, g, [0, 1.37, 0]); mesh(new T.CylinderGeometry(0.012, 0.012, 0.35, 6), t, g, [0, 1.55, 0]); return g; };
  const centre = c => { const g = group(scene), t = mStd(c, { roughness: 0.5 }); mesh(new T.BoxGeometry(1.2, 0.42, 0.7), wall, g, [0, 0.21, 0]); mesh(new T.BoxGeometry(1.22, 0.12, 0.72), dark, g, [0, 0.24, 0]); mesh(new T.BoxGeometry(1.26, 0.06, 0.76), roof, g, [0, 0.45, 0]); mesh(new T.CylinderGeometry(0.03, 0.03, 0.34, 8), roof, g, [0.3, 0.6, 0]); const d = mesh(new T.LatheGeometry([...Array(9)].map((_, i) => new T.Vector2(i / 8 * 0.27, (i / 8) * (i / 8) * 0.13)), 28), t, g, [0.3, 0.76, 0], [0.7, 0, 0]); d.material.side = T.DoubleSide; return g; };
  const add = (k, g, p, px) => { g.position.set(p.x, hY(p.x, p.z), p.z); g.userData = { px, h: 1.5 }; HOUSE[k] = g; };
  add('zrh', tower(CU.twr), { x: ZRH.x + 0.6, z: ZRH.z - 2.2 }, 30); add('zac', centre(CU.acc), { x: SITE.zac.x + 2, z: SITE.zac.z }, 30); add('mxp', tower(CU.twr), { x: MXP.x + 2.4, z: MXP.z }, 30); add('mac', centre(CU.acc), SITE.mac, 30); add('smv', tower(CU.fis), { x: SMV.x + 1.6, z: SMV.z + 1 }, 28);
})();
const houseTop = k => { const h = HOUSE[k]; return V(h.position.x, h.position.y + (k === 'zac' || k === 'mac' ? 0.85 : 1.35) * h.scale.y, h.position.z); };
function scaleHouses() { for (const k in HOUSE) { const h = HOUSE[k]; h.scale.setScalar(clamp(camera.position.distanceTo(h.position) * PX.k * h.userData.px / 1.2, 0.4, 14)); } }

/* ---------- Flugweg in den Farben der Stellen, Weg der Cessna ---------- */
const PATHL = tubes(3.4), VFRL = tubes(2.6), DROP = tubes(1.5); PATHL.renderOrder = 12; VFRL.renderOrder = 12; DROP.renderOrder = 11; scene.add(PATHL, VFRL, DROP);
flHooks.push(F => { const P0 = [], cs = []; for (let i = 0; i < F.n; i += i > F.nTd ? 6 : 4) { P0.push(V(F.X[i], Y(F.FT[i]) + 0.05, F.Z[i])); cs.push(new T.Color(CU[UNITS[unitAt(F, i + TLIFT)].kind]).toArray()); } tubeGeo([{ p: P0, cs }], PATHL.geometry); });
{ const P0 = []; for (let d = 0; d <= VFR.L; d += 0.4) { const p = VFR.at(d); P0.push(V(p.x, Y(p.ft), p.z)); } tubeGeo([{ p: P0, c: CU.fis }], VFRL.geometry); }
let dropK = '';
function drawDrop() {
  const L = [], a = S.ac, v = S.v; if (OWN.visible && a.air) L.push([a, '#ffffff']); if (CES.visible) L.push([v, '#ffffff']);
  const k = L.map(([p]) => p.x.toFixed(1) + p.z.toFixed(1) + p.ft.toFixed(0)).join(); if (k === dropK) return; dropK = k; tubeGeo(L.map(([p, c]) => ({ p: seg(V(p.x, Y(p.ft), p.z), V(p.x, Math.min(Y(p.ft), hY(p.x, p.z)), p.z), 4), c, a: 0.75 })), DROP.geometry);
}

/* ---------- Strahl von der Stelle zum Flugzeug: wer führt; gestrichelt, wer schon oder noch am Funk ist ---------- */
const BEAM = flowTubes(4, 0.9), BEAM2 = tubes(2.2), VBEAM = flowTubes(3.4, 0.9); BEAM.renderOrder = VBEAM.renderOrder = 13; BEAM2.renderOrder = 13; BEAM.material.uniforms.uB.value = VBEAM.material.uniforms.uB.value = 0.45; scene.add(BEAM, BEAM2, VBEAM); let beamK = '';
const bow = (a, b, h) => { const m = a.clone().lerp(b, 0.5); m.y = Math.max(a.y, b.y) + a.distanceTo(b) * h; return new T.QuadraticBezierCurve3(a, m, b).getPoints(28); };
function drawBeam() {
  const a = S.ac, t = S.t, u = unitAt(FL, t), f = freqAt(FL, t), p = OWN.position, on = OWN.visible && S.beam !== false; BEAM.visible = on; BEAM2.visible = on && f !== u; VBEAM.visible = CES.visible && S.beam !== false && !S.alr;
  const k = [p.x.toFixed(2), p.y.toFixed(2), p.z.toFixed(2), CES.position.x.toFixed(2), CES.position.z.toFixed(2), u, f, HOUSE.zrh.scale.y.toFixed(1)].join(); if (k === beamK) return; beamK = k;
  const U0 = UNITS[u], U1 = UNITS[f], near = q => q === 'zrh' || q === 'mxp' ? 0.06 : 0.03;
  if (on) { tubeGeo([{ p: bow(houseTop(U0.at), p.clone(), near(U0.at)), c: CU[U0.kind], dash: 5 }], BEAM.geometry); if (f !== u) tubeGeo([{ p: bow(houseTop(U1.at), p.clone(), near(U1.at)), c: CU[U1.kind], dash: 26 }], BEAM2.geometry); }
  if (VBEAM.visible) tubeGeo([{ p: bow(houseTop('zac'), CES.position.clone(), 0.05), c: CU.fis, dash: 5 }], VBEAM.geometry);
}
