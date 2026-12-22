// Das Flugzeug: Dejans A321neo mit Kabine und Cockpit (a321neo/src). Das Cockpit lebt: Hauptwarnleuchten, Bildschirme, ECAM-Bedienfeld
// und Hebel folgen der Rechnung und lassen sich anklicken. Neu dazu: Anstellwinkelgeber, Warnrechner und Datenwege.
// Koordinaten im Flugzeug: P(X, y, z) mit X von der Nase nach hinten (m), y über Boden, z nach rechts. Das Bild hat die Nase in +x.
let E;
try { E = window.makeA321Kabine(T, renderer); } catch (e) { console.error('A321', e); fail('The aircraft could not be built. Please reload the page.'); throw e; }
const P = E.PK, ACF = E.ROOT, AK = E.ck, CG = P(20.6, 3.6, 0);
const ACP = new T.Group(); scene.add(ACP); ACP.add(ACF); ACF.position.copy(CG).multiplyScalar(-1);
const PW = (X, y, z) => P(X, y, z).sub(CG);                       // Punkt im Rahmen von ACP (Drehpunkt Schwerpunkt)
const SHOW = { skin: 1, surf: 1, doorP: 1, struct: 1, cabin: 1, interior: 1, cargo: 0, fc: 0, fuel: 0, hyd: 0, elec: 0, pneu: 0, ac: 0, oxy: 0, water: 0, fire: 0, gear: 1, lights: 0, nav: 1, apu: 0, doors: 0, eng: 1, dims: 0, glow: 0 };
for (const k in E.G) E.G[k].visible = !!SHOW[k];
E.G.struct.each(o => { if (o.isLineSegments) o.visible = false; });
ACF.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
const CKBULK = E.pickables.filter(o => o.userData.pid === 'bulk');
let skinOp = 1;
function setSkin(op) {
  if (Math.abs(op - skinOp) < 1e-3) return; skinOp = op;
  for (const m of E.skinMats) { m.transparent = op < 0.999; m.opacity = op; m.depthWrite = op >= 0.999; if (m.userData.at0 === undefined) m.userData.at0 = m.alphaTest; m.alphaTest = op >= 0.999 ? m.userData.at0 : m.userData.at0 * op; m.needsUpdate = true; }
  for (const m of E.decalMats) m.opacity = op;
}
// Durchsichtig für die Datenwege: Spanten, Sitze der Piloten und Bugfahrwerkschacht weg
const WELL = E.sub('Gear bay'), PSEAT = E.pickables.filter(o => o.userData.pid === 'pilotseat');
let xrayOn = null;
function xray(on) { if (on === xrayOn) return; xrayOn = on; E.G.struct.visible = !on; E.G.cabin.visible = !on; for (const o of WELL) o.visible = !on; for (const o of PSEAT) o.visible = !on; if (E.byId.bugfahrwerk) E.byId.bugfahrwerk.g.visible = !on; AVI.visible = on; }

/* ---------- Anker im Cockpit (im Rahmen von ACP): p Ort, n Richtung zum Piloten ---------- */
ACP.updateMatrixWorld(true);
function anchorOf(m) {
  const g = m.geometry; g.computeBoundingBox(); const c = g.boundingBox.getCenter(V(0, 0, 0)), n = V(0, 0, 0).fromBufferAttribute(g.attributes.normal, 0);
  m.updateMatrixWorld(true); c.applyMatrix4(m.matrixWorld); n.transformDirection(m.matrixWorld); return { p: c, n };
}
const AN = {}; for (const k of ['pfdL', 'ndL', 'ewd', 'sd', 'ndR', 'pfdR']) AN[k] = anchorOf(AK.du[k]);
const fromM = M => { const p = V(0, 0, 0).setFromMatrixPosition(M).sub(CG), n = V(0, 0, 1).transformDirection(M); return { p, n }; };
AN.fcu = fromM(AK.gsfMatrix(0, 72, 0)); AN.mwL = fromM(AK.gsfMatrix(-640, 63, 0)); AN.mwR = fromM(AK.gsfMatrix(640, 63, 0));
AN.ecp = fromM(AK.pedMatrix(250, 60, 0)); AN.lev = fromM(AK.pedMatrix(250, 300, 0)); AN.spk = fromM(AK.mipMatrix(110, 250, 0));
AN.flap = fromM(AK.pedMatrix(384, 260, 0.06)); AN.sbr = fromM(AK.pedMatrix(116, 260, 0.06)); AN.pbrk = fromM(AK.pedMatrix(93, 856, 0.03)); AN.trim = fromM(AK.pedMatrix(484, 260, 0.05)); AN.toc = fromM(AK.pedMatrix(104, 28, 0.004));

/* ---------- Hauptwarnleuchten: leuchtende Kappen mit Schrift ---------- */
const lens = (a, b, bg, ink) => { const c = canvasTex(160, 128), g = c.g; g.fillStyle = bg; g.fillRect(0, 0, 160, 128); const r = g.createRadialGradient(80, 64, 6, 80, 64, 96); r.addColorStop(0, 'rgba(255,255,255,.38)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 160, 128); g.fillStyle = ink; g.font = '700 36px "Barlow Condensed", Arial Narrow, sans-serif'; g.textAlign = 'center'; g.fillText(a, 80, 54); g.fillText(b, 80, 98); c.t.encoding = T.sRGBEncoding; return c.t; };
const LAMP = { mw: [], mc: [] };
{ const tw = lens('MASTER', 'WARN', '#ff2222', '#fff3f0'), tc = lens('MASTER', 'CAUT', '#ffae00', '#2c1800');
  for (const sd of [-1, 1]) for (const [k, y, t] of [['mw', 42, tw], ['mc', 84, tc]]) {
    const m = new T.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, toneMapped: false, depthWrite: false }), q = new T.Mesh(new T.PlaneGeometry(0.030, 0.024), m);
    AK.gsfMatrix(sd * 640, y, 0.0072).decompose(q.position, q.quaternion, q.scale); q.raycast = () => {}; q.renderOrder = 3; ACF.add(q); LAMP[k].push(m);
  } }
// Tasten des ECAM-Bedienfelds: Balken leuchtet (CLR, STS), kurzes Aufleuchten beim Drücken
const ECPK = { to: [104, 28], emer: [398, 28], clr: [104, 59], clr2: [398, 59], sts: [146, 90], rcl: [398, 90] }, KEYL = {};
for (const k in ECPK) {
  const [x, y] = ECPK[k], m = new T.MeshBasicMaterial({ color: lin('#eaf6ff'), transparent: true, opacity: 0, toneMapped: false, depthWrite: false }), q = new T.Mesh(new T.PlaneGeometry(0.030, 0.017), m);
  AK.pedMatrix(x, y, 0.0048).decompose(q.position, q.quaternion, q.scale); q.raycast = () => {}; ACF.add(q); KEYL[k] = { m, t: -9 };
}
const flashKey = k => { if (KEYL[k]) KEYL[k].t = performance.now(); if (k === 'clr') KEYL.clr2.t = performance.now(); };
const litK = (k, on) => (AK.lit[k] || []).forEach(m => AK.setLit(m, on ? 1 : 0));
let poseKey = '', fcuKey = '';
// Hebel, Lampen, Klappen und Fahrwerk nach dem Zustand
function placePlane(s, now) {
  const C_ = AK.COCKPIT; C_.thr.forEach(g => { g.rotation.z = -0.30 + clamp((s.thrC - 0.2) / 0.75, 0, 1) * 0.65; });
  const cs = Math.round(s.conf); if (C_.flap) C_.flap.rotation.z = 0.28 - [0, 1, 1, 2, 3, 4][cs] * 0.14; if (C_.sb) C_.sb.rotation.z = 0.30 - 0.55 * s.sb;
  if (C_.trim) C_.trim.forEach(g => { g.rotation.z = s.trim * 0.9; });
  (AK.mov.gearLever || []).forEach(g => { g.position.y = s.gear ? -0.045 : 0.045; }); (AK.mov.pbrk || []).forEach(g => { g.rotation.z = s.park ? -Math.PI / 2 : 0; });
  ['eng1', 'eng2'].forEach((k, i) => (AK.mov[k] || []).forEach(g => { g.rotation.x = s.eng[i] ? -0.45 : 0.45; }));
  litK('gearDown', s.gp > 0.98); litK('gearUnlk', s.gp > 0.02 && s.gp < 0.98);
  LAMP.mw.forEach(m => { m.opacity = FW.mw && now % 560 < 300 ? 0.97 : 0; }); LAMP.mc.forEach(m => { m.opacity = FW.mc ? 0.95 : 0; });
  const ew = ecamList(FW).length > 0 || FW.sts;
  for (const k in KEYL) { const a = Math.max(0, 0.75 - (now - KEYL[k].t) / 420); KEYL[k].m.opacity = Math.max(a, (k === 'clr' || k === 'clr2') && ew ? 0.3 : k === 'sts' && FW.sts ? 0.3 : 0); }
  const spd = s.vT && s.ap ? Math.round(s.vT) : Math.round(s.v), fk = [spd, s.sel, s.ap].join('|'); if (fk !== fcuKey) { fcuKey = fk; AK.drawFCU({ spd: Math.max(100, spd), hdg: 270, alt: s.sel, altMan: true, vs: null }); litK('ap1', s.ap); litK('ap2', 0); litK('athr', !!s.vT && s.ap); litK('fd', 1); }
  const conf = s.confV === undefined ? s.conf : s.confV, pk = [s.gp.toFixed(2), conf.toFixed(1), s.sb, s.trim, s.spl || 0].join('|');
  if (pk !== poseKey) { poseKey = pk; E.pose({ gear: s.gp, conf, speedbrake: s.sb, spoiler: s.spl || 0, ths: clamp(s.trim, -4, 10), pitch: 0, roll: 0, yaw: 0 }); }
  ACP.rotation.set(-(s.roll || 0) * DEG, 0, s.pitch * DEG, 'ZXY');
}

/* ---------- Treffer im Cockpit ---------- */
const ray = new T.Raycaster();
function pickAt(nx, ny) {
  ray.setFromCamera({ x: nx, y: ny }, camera); const h = ray.intersectObjects(AK.meshes, false).find(q => q.object.visible); if (!h) return '';
  const g = AK.panelHit(h); if (g && g.panel === 'GSF' && Math.abs(Math.abs(g.x) - 640) < 22) { if (Math.abs(g.y - 42) < 17) return 'mw'; if (Math.abs(g.y - 84) < 17) return 'mc'; }
  const q = AK.pedHit(h.point); if (!q) return '';
  for (const k in ECPK) if (Math.abs(q.x - ECPK[k][0]) < 17 && Math.abs(q.y - ECPK[k][1]) < 11) return k === 'clr2' ? 'clr' : k;
  if (q.y > 120 && q.y < 420) { if (Math.abs(q.x - 384) < 32) return 'flap'; if (Math.abs(q.x - 116) < 32) return 'sbr'; if (Math.abs(q.x - 250) < 70) return 'thr'; }
  if (Math.abs(q.x - 93) < 34 && Math.abs(q.y - 856) < 34) return 'park'; return '';
}

/* ---------- Anstellwinkelgeber an der linken Bugseite: Fahne, Rumpfachse, Warnwinkel, Strömung ---------- */
const VANE = (() => {
  const f = E.surfFrame(3.15, E.tAtY(3.15, 2.69, -1), 0), g = group(ACF), n = f.n.clone().normalize(); g.position.copy(f.p).addScaledVector(n, 0.03);
  const fin = group(g), sh = new T.Shape(); sh.moveTo(0.015, 0.012); sh.lineTo(-0.12, 0.022); sh.lineTo(-0.15, 0); sh.lineTo(-0.12, -0.022); sh.lineTo(0.015, -0.012); sh.lineTo(0.03, 0);
  const geo = new T.ExtrudeGeometry(sh, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2 }); geo.translate(0, 0, -0.036);
  mesh(geo, mStd('#ff8a1d', { roughness: 0.35, metalness: 0.3 }), fin); const ax = mesh(new T.CylinderGeometry(0.012, 0.012, 0.06, 16), mStd('#c9ced4', { metalness: 0.9, roughness: 0.3 }), fin, [0, 0, -0.012], [Math.PI / 2, 0, 0]); ax.renderOrder = 0;
  const base = mesh(new T.CylinderGeometry(0.05, 0.055, 0.012, 32), mStd('#8f989f', { metalness: 0.8, roughness: 0.35 }), g, [0, 0, 0.004]); base.quaternion.setFromUnitVectors(V(0, 1, 0), n);
  const ln = tubes(3), lim = tubes(4), flow = flowTubes(2.6, 1.4); g.add(ln, lim, flow); let k = '';
  const Z = -0.045, ray_ = (a, r0, r1) => [V(-Math.cos(a) * r0, Math.sin(a) * r0, Z), V(-Math.cos(a) * r1, Math.sin(a) * r1, Z)];
  return { g, tip: V(0, 0, 0), limP: V(0, 0, 0), axP: V(0, 0, 0), pos: g.position, set(a, aw, on) {
    fin.rotation.z = -a * DEG; ln.visible = lim.visible = flow.visible = on; if (!on) return;
    const q = a.toFixed(1) + aw.toFixed(1); this.tip.set(-Math.cos(a * DEG) * 0.17, Math.sin(a * DEG) * 0.17, Z).add(g.position).sub(CG); this.axP.set(-0.42, 0, Z).add(g.position).sub(CG); this.limP.set(-Math.cos(aw * DEG) * 0.36, Math.sin(aw * DEG) * 0.36, Z).add(g.position).sub(CG);
    if (q === k) return; k = q;
    ln.geometry = tubeGeo([{ p: seg(V(0.12, 0, Z), V(-0.42, 0, Z), 12), c: '#ffffff', a: 0.9, dash: 14 }, { p: ray_(a * DEG, 0.03, 0.34), c: '#ff9f1c', a: 1 }], ln.geometry);
    const arc = [...Array(13)].map((_, i) => { const b = i / 12 * aw * DEG; return V(-Math.cos(b) * 0.3, Math.sin(b) * 0.3, Z); });
    lim.geometry = tubeGeo([{ p: ray_(aw * DEG, 0.03, 0.36), c: '#ff3b47', a: 1 }, { p: arc, c: '#ff3b47', a: 0.5 }], lim.geometry);
    const L = []; for (let i = -4; i <= 4; i++) { const o = i * 0.075 - 0.02; if (Math.abs(i) < 1) continue; const ca = Math.cos(a * DEG), sa = Math.sin(a * DEG), A = V(sa * o + ca * 0.5, ca * o - sa * 0.5, Z - 0.01), B = V(sa * o - ca * 0.6, ca * o + sa * 0.6, Z - 0.01); L.push({ p: seg(A, B, 16), c: '#2f86e8', a: 0.95, a1: 0.7, dash: 4 }); }
    flow.geometry = tubeGeo(L, flow.geometry); flow.material.uniforms.uSp.value = 2.2;
  }, tick(dt) { flow.material.uniforms.uT.value += dt; } };
})();

/* ---------- Avionikraum: zwei Warnrechner (FWC), zwei Datensammler (SDAC); Datenwege zu Leuchten, Bildschirm und Lautsprecher ---------- */
const AVI = group(ACF), BOX = {};
{
  const mk = (id, X, y, z, c, lab) => { const b = mesh(new T.BoxGeometry(0.42, 0.30, 0.22), mStd(c, { roughness: 0.45, metalness: 0.3 }), AVI); b.position.copy(P(X, y, z)); const e = new T.LineSegments(new T.EdgesGeometry(b.geometry), new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 })); b.add(e);
    mesh(new T.BoxGeometry(0.05, 0.05, 0.24), mStd('#20262e'), b, [0.12, 0.06, 0]); BOX[id] = { m: b, p: P(X, y, z) }; };
  mk('fwc1', 5.55, 2.62, -0.50, '#c23a3a', 'FWC 1'); mk('fwc2', 5.55, 2.62, 0.50, '#c23a3a', 'FWC 2'); mk('sdac1', 7.1, 2.62, -0.50, '#c98a1b', 'SDAC 1'); mk('sdac2', 7.1, 2.62, 0.50, '#c98a1b', 'SDAC 2');
}
const WAYS = (() => {
  const cr = pts => new T.CatmullRomCurve3(pts, false, 'catmullrom', 0.25).getPoints(pts.length * 9), ac = a => a.p.clone().add(CG), L = (list, c) => list.map(p => { const q = cr(p); let d = 0; for (let i = 1; i < q.length; i++) d += q[i].distanceTo(q[i - 1]); return { p: q, c, a: 1, dash: d / 0.55 }; });
  const vp = VANE.pos.clone(), F1 = BOX.fwc1.p, F2 = BOX.fwc2.p, S1 = BOX.sdac1.p;
  const W = {
    red: L([[vp, P(3.6, 2.45, -0.8), P(4.6, 2.45, -0.62), F1], [P(12, 2.35, -0.75), P(9, 2.3, -0.8), P(6.6, 2.32, -0.72), F1]], '#ff4d55'),
    amber: L([[P(12, 2.9, -0.45), P(9.5, 2.85, -0.45), S1], [S1, P(6.3, 2.72, -0.5), F1]], '#ffb020'),
    out: L([[F1, P(4.9, 3.1, -0.7), P(3.6, 3.75, -0.95), ac(AN.mwL)], [F1, P(4.6, 3.0, -0.4), P(3.2, 3.6, -0.15), ac(AN.ewd)], [F1, P(5.0, 3.0, -0.8), P(3.7, 3.45, -1.0), ac(AN.spk)]], '#7fe3ff'),
    link: L([[F1, P(5.5, 2.75, 0), F2]], '#c9d6e6'),
  };
  const M_ = {}; for (const k in W) { const m = flowTubes(k === 'out' ? 4 : 4.4, k === 'red' ? 2.4 : 2); m.geometry = tubeGeo(W[k], m.geometry); m.material.depthTest = false; m.renderOrder = 6; AVI.add(m); M_[k] = m; }
  for (const k in BOX) BOX[k].m.renderOrder = 2;
  return { tick(dt, on) { for (const k in M_) { const u = M_[k].material.uniforms; u.uT.value += dt * (on[k] ? 1 : 0.12); u.uB.value = on[k] ? 0.5 : 0.12; } } };
})();
AVI.visible = false;
