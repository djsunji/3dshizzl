// Dejans A321neo mit Cockpit (a321neo/src). Neu dazu: zwei Anzeigen für Datalink-Nachrichten (DCDU) mit Tasten, «ATC MSG» im Blendschutz,
// SATCOM-Antenne, Datalink-Rechner und Funkgeräte und die Leitungen dazwischen für die Ansicht «On board».
let E;
try { E = window.makeA321Kabine(T, renderer); } catch (e) { console.error('A321', e); fail('The aircraft could not be built. Please reload the page.'); throw e; }
const P = E.PK, ACF = E.ROOT, AK = E.ck, CG = P(20.6, 3.6, 0), ACP = new T.Group(); ckS.add(ACP); ACP.add(ACF); ACF.position.copy(CG).multiplyScalar(-1);
const PW = (X, y, z) => P(X, y, z).sub(CG), lin = c => new T.Color(c).convertSRGBToLinear();
const SHOWA = { skin: 1, surf: 1, doorP: 1, struct: 1, cabin: 0, interior: 1, cargo: 0, fc: 0, fuel: 0, hyd: 0, elec: 0, pneu: 0, ac: 0, oxy: 0, water: 0, fire: 0, gear: 0, lights: 0, nav: 1, apu: 0, doors: 0, eng: 1, dims: 0, glow: 0 };
E.pose({ gear: 0, conf: 0 }); for (const k in E.G) E.G[k].visible = !!SHOWA[k];
E.G.struct.each(o => { if (o.isLineSegments) o.visible = false; }); ACF.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
ACP.updateMatrixWorld(true);
const CKB = E.pickables.filter(o => o.userData.pid === 'bulk' || o.userData.pid === 'pilotseat');
/* ---------- Leichte Fassung für die Erdkugel: alle Teile in ein Netz, Punkte auf ein Gitter gerundet ---------- */
function bake(root, cell) {
  root.updateMatrixWorld(true); const iv = root.matrixWorld.clone().invert(), map = new Map(), nor = [], nv = V(0, 0, 0), n3 = new T.Matrix3(), pos = [], col = [], idx = [], v = V(0, 0, 0), m4 = new T.Matrix4(), s = V(0, 0, 0), seen = new Set();
  root.traverse(o => {
    if (!o.isMesh || !o.geometry.attributes.position) return; for (let q = o; q && q !== root; q = q.parent) if (!q.visible) return;
    const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m.transparent && m.opacity < 0.5 || m.side === T.BackSide || m.color && ['b6b2a6', '3d4a59', '000000', '050709', '030404', '25292f', '07090b', '020304', '020407', 'dcdee0'].includes(m.color.getHexString())) return;   // ohne Innenseite und Fensterrahmen, die beim Runden auf die Haut fallen
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); m4.multiplyMatrices(iv, o.matrixWorld); o.geometry.boundingBox.getSize(s); if (Math.max(s.x, s.y, s.z) < cell * 2.2) return;
    const c = m.map || !m.color ? new T.Color('#eef1f5') : m.color.clone().convertLinearToSRGB(), ck = c.getHexString(), p = o.geometry.attributes.position, nn = o.geometry.attributes.normal, ix = o.geometry.index, n = ix ? ix.count : p.count, tri = [0, 0, 0]; n3.getNormalMatrix(m4);
    for (let i = 0; i + 2 < n; i += 3) {
      for (let k = 0; k < 3; k++) { v.fromBufferAttribute(p, ix ? ix.getX(i + k) : i + k).applyMatrix4(m4); const a = Math.round(v.x / cell), b = Math.round(v.y / cell * 1.6), d = Math.round(v.z / cell), q = a + ',' + b + ',' + d + ck; let e = map.get(q); if (e === undefined) { e = pos.length / 3; map.set(q, e); pos.push(a * cell, b * cell / 1.6, d * cell); col.push(c.r, c.g, c.b); nor.push(0, 0, 0); } if (nn) { nv.fromBufferAttribute(nn, ix ? ix.getX(i + k) : i + k).applyMatrix3(n3).normalize(); nor[e * 3] += nv.x; nor[e * 3 + 1] += nv.y; nor[e * 3 + 2] += nv.z; } tri[k] = e; }
      if (tri[0] === tri[1] || tri[1] === tri[2] || tri[0] === tri[2]) continue; const k = tri.slice().sort((a, b) => a - b).join(); if (seen.has(k)) continue; seen.add(k); idx.push(tri[0], tri[1], tri[2]);
    }
  });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.normalizeNormals(); g.setIndex(idx); return g;
}
{ const was = {}; for (const k in E.G) { was[k] = E.G[k].visible; E.G[k].visible = ['skin', 'surf', 'eng'].includes(k); } const low = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0, side: T.DoubleSide, envMapIntensity: 0.5 }); low.onBeforeCompile = q => { q.fragmentShader = q.fragmentShader.replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')); };   // Dreiecke kippen beim Runden: es gilt die Normale des Modells
  mesh(bake(ACP, 44.5 / 150), low, OAC).renderOrder = 14; for (const k in E.G) E.G[k].visible = was[k]; }

/* ---------- DCDU: zwei Anzeigen auf dem Mittelsockel ---------- */
// Im Flugzeug sitzt je eine vor jedem Piloten über dem MCDU. Im Modell ist dort kein Platz: beide liegen zwischen den MCDU, oben Captain,
// unten First Officer. Bild 640 × 440, Tasten links und rechts der unteren Zeilen.
ACP.updateMatrixWorld(true);
function anchorOf(m) { const g = m.geometry; g.computeBoundingBox(); const c = g.boundingBox.getCenter(V(0, 0, 0)), n = V(0, 0, 0).fromBufferAttribute(g.attributes.normal, 0); m.updateMatrixWorld(true); return { p: c.applyMatrix4(m.matrixWorld), n: n.transformDirection(m.matrixWorld) }; }
const DCW = 0.148, DCH = 0.104, DCP = { w: 640, h: 440 };
const DCD = { c: canvasTex(DCP.w, DCP.h), g: [], keys: [], hot: [] }; DCD.c.t.encoding = T.sRGBEncoding;
const mB = (c, r, m) => new T.MeshStandardMaterial({ color: lin(c), roughness: r === undefined ? 0.6 : r, metalness: m || 0.1 });
const KEYT = {}; const keyTex = t => KEYT[t] || (KEYT[t] = (() => { const c = canvasTex(64, 48); c.g.fillStyle = '#9aa1a8'; c.g.fillRect(0, 0, 64, 48); c.g.fillStyle = '#15191e'; c.g.font = `700 ${t.length > 2 ? 17 : 30}px ${FONT}`; c.g.textAlign = 'center'; c.g.textBaseline = 'middle'; c.g.fillText(t, 32, 25); c.t.encoding = T.sRGBEncoding; return new T.MeshStandardMaterial({ map: c.t, roughness: 0.6 }); })());
const _mc = AK.du.mcdu.map(anchorOf), _mn = _mc[0].n.clone(), _mu = V(_mn.y, -_mn.x, 0).normalize(), _mz = _mu.clone().cross(_mn), _m0 = _mc[0].p.clone().add(_mc[1].p).multiplyScalar(0.5).add(CG).addScaledVector(_mu, -0.06).addScaledVector(_mn, -0.004);
for (const sd of [-1, 1]) {   // −1 = oben, Captain; 1 = unten, First Officer
  const g = new T.Group(); g.matrix.makeBasis(_mz, _mu, _mn).setPosition(_m0.clone().addScaledVector(_mu, sd * -0.0555)); g.matrix.decompose(g.position, g.quaternion, g.scale); ACF.add(g); DCD.g.push(g);
  const fr = new T.Shape(), a = DCW / 2, b = DCH / 2, r = 0.006; fr.moveTo(-a + r, -b); fr.lineTo(a - r, -b); fr.quadraticCurveTo(a, -b, a, -b + r); fr.lineTo(a, b - r); fr.quadraticCurveTo(a, b, a - r, b); fr.lineTo(-a + r, b); fr.quadraticCurveTo(-a, b, -a, b - r); fr.lineTo(-a, -b + r); fr.quadraticCurveTo(-a, -b, -a + r, -b);
  const sw = 0.106, sh = sw * DCP.h / DCP.w, h = new T.Path(), sy = 0.006; h.moveTo(-sw / 2, sy - sh / 2); h.lineTo(-sw / 2, sy + sh / 2); h.lineTo(sw / 2, sy + sh / 2); h.lineTo(sw / 2, sy - sh / 2); fr.holes.push(h);
  mesh(new T.ExtrudeGeometry(fr, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0012, bevelSegments: 2 }), mB('#3a4148', 0.8), g); mesh(new T.PlaneGeometry(DCW, DCH), mB('#07090c'), g, [0, 0, 0.0006]);
  const scr = mesh(new T.PlaneGeometry(sw, sh), new T.MeshBasicMaterial({ map: DCD.c.t, toneMapped: false }), g, [0, sy, 0.003]); scr.userData.scr = 1; DCD.keys.push(scr);
  const key = (x, y, t, id, w) => { const k = mesh(new T.BoxGeometry(w || 0.0125, 0.0085, 0.005), mB('#7d858d'), g, [x, y, 0.0115]); k.userData.key = id; DCD.keys.push(k); if (t) { const q = mesh(new T.PlaneGeometry((w || 0.0125) * 0.94, 0.0078), keyTex(t), g, [x, y, 0.0141]); q.userData.key = id; } return k; };
  for (const s of [-1, 1]) { const x = s * (DCW / 2 - 0.0105); key(x, sy - sh * 0.225, s < 0 ? '–' : '–', s < 0 ? 'L1' : 'R1'); key(x, sy - sh * 0.40, '–', s < 0 ? 'L2' : 'R2'); }
  key(-DCW / 2 + 0.0105, sy + sh * 0.38, 'BRT', ''); key(-DCW / 2 + 0.0105, sy + sh * 0.12, 'DIM', ''); key(DCW / 2 - 0.0105, sy + sh * 0.38, 'PAGE', 'PG'); key(DCW / 2 - 0.0105, sy + sh * 0.12, 'PRNT', '');
  key(-0.018, -DCH / 2 + 0.0085, 'MSG−', 'M-', 0.017); key(0.018, -DCH / 2 + 0.0085, 'MSG+', 'M+', 0.017);
}
/* ---------- «ATC MSG» im Blendschutz: blinkt bei jeder neuen Nachricht ---------- */
const LAMP = []; { const c = canvasTex(160, 112), g = c.g; g.fillStyle = '#5cc8ff'; g.fillRect(0, 0, 160, 112); g.fillStyle = '#03202f'; g.font = '700 42px "Barlow Condensed", sans-serif'; g.textAlign = 'center'; g.fillText('ATC', 80, 50); g.fillText('MSG', 80, 94); c.t.encoding = T.sRGBEncoding;
  for (const sd of [-1, 1]) { const b = new T.Mesh(new T.BoxGeometry(0.034, 0.026, 0.006), mB('#1b2027')); AK.gsfMatrix(sd * 588, 63, 0.003).decompose(b.position, b.quaternion, b.scale); ACF.add(b); const m = new T.MeshBasicMaterial({ map: c.t, transparent: true, opacity: 0.16, toneMapped: false }), q = new T.Mesh(new T.PlaneGeometry(0.030, 0.022), m); AK.gsfMatrix(sd * 588, 63, 0.0065).decompose(q.position, q.quaternion, q.scale); ACF.add(q); q.userData.key = b.userData.key = 'ATC'; DCD.keys.push(q, b); LAMP.push({ m, q }); } }
/* ---------- Anker ---------- */
ACP.updateMatrixWorld(true);
const AN = { sd: anchorOf(AK.du.sd), ewd: anchorOf(AK.du.ewd), pfd: anchorOf(AK.du.pfdL), mcdu: AK.du.mcdu.map(anchorOf).sort((a, b) => a.p.z - b.p.z)[0], dcdu: { p: DCD.g[0].getWorldPosition(V(0, 0, 0)), n: _mn.clone() }, atc: { p: LAMP[0].q.getWorldPosition(V(0, 0, 0)), n: V(0, 0, 1) } };

/* ---------- Ansicht «On board»: Geräte und Leitungen ---------- */
const BRD = new T.Group(); ACF.add(BRD); BRD.visible = false; const BOX = {}, bc = { atsu: '#7be08a', vdr: '#35c8ff', sdu: '#ffd23f', hfr: '#c79bff', fms: '#ff9ad0', prt: '#d5deea' };
const box = (id, X, y, z, w, h, d, c) => { const m = mesh(new T.BoxGeometry(d, h, w), new T.MeshStandardMaterial({ color: lin(c), roughness: 0.4, metalness: 0.2, emissive: lin(c), emissiveIntensity: 0.5 }), BRD); m.position.copy(P(X, y, z)); BOX[id] = P(X, y, z); return m; };
box('atsu', 6.2, 2.5, 0, 0.5, 0.42, 0.5, bc.atsu); box('vdr', 7.7, 2.45, 0.35, 0.3, 0.36, 0.45, bc.vdr); box('hfr', 9.0, 2.45, -0.35, 0.3, 0.36, 0.45, bc.hfr); box('sdu', 22.4, 5.45, 0.5, 0.35, 0.3, 0.5, bc.sdu); box('fms', 5.2, 2.9, 0.55, 0.25, 0.25, 0.4, bc.fms);
{ const top = E.fpt(21.2, 0, 0), d = mesh(new T.SphereGeometry(1, 32, 16, 0, TAU, 0, Math.PI / 2), mB('#f3f5f7', 0.35), ACF, [top.x, top.y - 0.03, 0]); d.scale.set(1.0, 0.26, 0.42); BOX.sat = top.clone().add(V(0, 0.12, 0)); }
BOX.vhf = E.fpt(12.2, Math.PI, 0).add(V(0, -0.2, 0)); BOX.hf = P(37.4, 8.2, 0); BOX.dcdu = AN.dcdu.p.clone().add(CG); BOX.mcdu = AN.mcdu.p.clone().add(CG); BOX.prt = AN.mcdu.p.clone().add(CG).add(V(-0.75, -0.1, 0.1));
{ const m = mesh(new T.SphereGeometry(0.12, 16, 12), new T.MeshBasicMaterial({ color: lin(bc.vdr) }), BRD); m.position.copy(BOX.vhf); const h = mesh(new T.CapsuleGeometry(0.09, 1.7, 6, 14), new T.MeshBasicMaterial({ color: lin(bc.hfr) }), BRD); h.position.copy(BOX.hf); h.rotation.z = 0.62; }
const WIRE = { cab: tubes(3.4, { depthTest: false }), vhf: tubes(3.8, { depthTest: false }), sat: tubes(3.8, { depthTest: false }), hf: tubes(3.8, { depthTest: false }) }; for (const k in WIRE) { WIRE[k].renderOrder = 30; BRD.add(WIRE[k]); }
{ const cur = (...p) => new T.CatmullRomCurve3(p, false, 'catmullrom', 0.2).getPoints(40), ln = (p, c) => { let L = 0; for (let i = 1; i < p.length; i++) L += p[i].distanceTo(p[i - 1]); return { p, c, dash: Math.max(4, L / 0.45) }; }, q = (X, y, z) => P(X, y, z);
  tubeGeo([ln(cur(BOX.dcdu, q(3.4, 3.4, 0), q(4.6, 2.6, 0), BOX.atsu), '#ffffff'), ln(cur(BOX.mcdu, q(3.9, 3.3, -0.2), q(5, 2.4, -0.2), BOX.atsu), '#ffffff'), ln(cur(BOX.fms, BOX.atsu), bc.fms)], WIRE.cab.geometry);
  tubeGeo([ln(cur(BOX.atsu, BOX.vdr, q(10, 2.2, 0.2), BOX.vhf), bc.vdr)], WIRE.vhf.geometry); tubeGeo([ln(cur(BOX.atsu, q(7.4, 4, 0.9), q(9, 5.2, 1), q(16, 5.4, 0.8), BOX.sdu, BOX.sat), bc.sdu)], WIRE.sat.geometry); tubeGeo([ln(cur(BOX.atsu, BOX.hfr, q(16, 2.4, -0.9), q(30, 3.9, -0.7), q(36, 5.4, 0), BOX.hf), bc.hfr)], WIRE.hf.geometry); }
// Haut durchsichtig: jede Farbe einmal kopiert, damit das Zurückschalten nichts verändert
let xr = false;
function setXray(on) { if (on === xr) return; xr = on; for (const m of E.skinMats) { m.transparent = on; m.opacity = on ? 0.16 : 1; m.depthWrite = !on; m.needsUpdate = true; } for (const m of E.decalMats) m.opacity = on ? 0.25 : 1; E.G.struct.visible = !on; BRD.visible = on; if (E.G.eng) E.G.eng.visible = true; }
function setCkView(v) { setXray(v === 'board'); CKB.forEach(o => { o.visible = v === 'board'; }); }
let wT = 0;
function stepBoard(dt) { if (!BRD.visible) return; wT += dt; const a = se.pm, k = a ? a.k === 'geo' || a.k === 'iri' ? 'sat' : a.k === 'hf' ? 'hf' : 'vhf' : '', m = se.M[se.M.length - 1], dir = m && m.dir === 'up' ? -1 : 1; for (const q in WIRE) { const u = WIRE[q].material.uniforms; u.uT.value = q === 'cab' || q === k ? wT * 1.6 * dir : 0; u.uW.value = q === k ? 5.5 : q === 'cab' ? 3.4 : 2; WIRE[q].material.opacity = 1; } }

/* ---------- Tasten im Bild antippen ---------- */
const ray = new T.Raycaster();
function pickKey(nx, ny) { ray.setFromCamera({ x: nx, y: ny }, camera); const h = ray.intersectObjects(DCD.keys, false)[0], b = ray.intersectObjects(AK.meshes, false).find(q => q.object.visible); if (h && (!b || h.distance < b.distance + 0.02)) { const u = h.object.userData; if (u.scr) { const x = h.uv.x * DCP.w, y = (1 - h.uv.y) * DCP.h, k = DCD.hot.find(q => x > q[0] && x < q[2] && y > q[1] && y < q[3]); return k ? k[4] : 'SCR'; } return u.key || ''; } return b && AK.du.mcdu.includes(b.object) ? 'MCDU' : ''; }
