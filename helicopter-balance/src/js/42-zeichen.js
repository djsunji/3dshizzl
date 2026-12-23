// Zeichen im Bild: Schwerpunkt, Schwerpunkt ohne Treibstoff, Lot und Mast mit Winkel, Kräfte, Bezugsebene mit Hebelarmen, Grenzen in wahrer Grösse
// auf der Höhe des Schwerpunkts, Weg beim Verbrauch, Kreis zum Schweben, Wind, Schilder.
const oben = (m, ro) => { m.traverse(o => { if (o.isMesh) { o.renderOrder = ro; o.raycast = () => {}; o.castShadow = false; } }); return m; };
const flach = (c, o) => new T.MeshBasicMaterial(Object.assign({ color: lin(c), toneMapped: false, transparent: true, depthTest: false, depthWrite: false }, o));
const FC = { ok: '#ffd23f', bad: '#ff3b4e', leer: '#ffffff', T: '#2f8bff', W: '#e0364b', H: '#ffb400', arm: '#17b8c9', zone: '#22c55e', lot: '#ffd23f', mast: '#c084fc' };
/* ---------- Schwerpunkt: Kugel in vier Feldern, wie auf Zeichnungen ---------- */
function cgKugel(farbe, op) { const g = group(scene), a = flach(farbe, { opacity: op }), b = flach('#0b1220', { opacity: op }); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) mesh(new T.SphereGeometry(1, 10, 12, i * PI / 2, PI / 2, j * PI / 2, PI / 2), (i + j) % 2 ? a : b, g); g.userData.a = a; return oben(g, 24); }
const KG = cgKugel(FC.ok, 1), KL = cgKugel(FC.leer, 0.75);
const pxAt = p => camera.position.distanceTo(p) * PX.k;                              // Grösse eines Bildpunkts am Ort p (m)
/* ---------- Lot, Mast, Winkel ---------- */
const LOT = tubes(3.4, { depthTest: false }), ZONE = tubes(2.6, { depthTest: false }), ARM = tubes(2.6, { depthTest: false }), WEGL = tubes(4, { depthTest: false }), KREIS = tubes(3); for (const m of [LOT, ZONE, ARM, WEGL, KREIS]) { m.raycast = () => {}; m.renderOrder = 20; scene.add(m); } KREIS.renderOrder = 3; WEGL.renderOrder = 23;
{ const kr = r => [...Array(72)].map((_, i) => V(Math.cos(i / 72 * TAU) * r, 0.06, Math.sin(i / 72 * TAU) * r)); tubeGeo([{ p: kr(1.5), c: '#ffd23f', closed: true }, { p: [V(-0.35, 0.06, 0), V(0.35, 0.06, 0)], c: '#ffd23f' }, { p: [V(0, 0.06, -0.35), V(0, 0.06, 0.35)], c: '#ffd23f' }], KREIS.geometry); }
const ZF = new T.Mesh(new T.BufferGeometry(), flach(FC.zone, { opacity: 0.22, side: T.DoubleSide })); ZF.renderOrder = 19; ZF.raycast = () => {}; ZF.frustumCulled = false; scene.add(ZF);
const EBENE = new T.Mesh(new T.PlaneGeometry(1, 1), flach(FC.arm, { opacity: 0.2, side: T.DoubleSide, depthTest: true })); EBENE.renderOrder = 8; EBENE.raycast = () => {}; scene.add(EBENE);
/* ---------- Kräfte ---------- */
const KR = group(scene), KF = { T: arrow(FC.T, 0.07), W: arrow(FC.W, 0.07), H: arrow(FC.H, 0.055) }, KTIP = { T: V(0, 0, 0), W: V(0, 0, 0), H: V(0, 0, 0) }; for (const k in KF) { KR.add(KF[k]); const b = flach(FC[k]); KF[k].traverse(o => { if (o.material) o.material = b; }); oben(KF[k], 21); }
const PFW = arrow('#39b6ff', 0.13); scene.add(PFW); { const b = new T.MeshBasicMaterial({ color: lin('#39b6ff'), toneMapped: false }); PFW.traverse(o => { if (o.material) o.material = b; o.raycast = () => {}; }); }
const _k1 = V(0, 0, 0), _k2 = V(0, 0, 0), _k3 = V(0, 0, 0), _k4 = V(0, 0, 0), _k5 = V(0, 0, 0), _q = new T.Quaternion();
let ARML = [], ANG = [V(0, 0, 0), 0];
const bodyDir = (x, y, z) => V(x, y, z).applyQuaternion(KIPP.quaternion);
// Grenzen als Fläche: vorn, hinten und seitlich bei der jetzigen Masse
function zonePts(c) { const t = T_(), P = [], y = t.cg, f = c.lim.fwd, a = c.lim.aft, n = 12, q = (x, s) => V((t.xm - x) / 1000, y, s * t.lat(x, c.m) / 1000); for (let i = 0; i <= n; i++) P.push(q(lerp(f, a, i / n), 1)); for (let i = n; i >= 0; i--) P.push(q(lerp(f, a, i / n), -1)); return P; }
function zeichenStep() {
  const c = curCG(), t = T_(), pil = S.view === 'pilot', hid = pil || S.verdeckt, cp = cgP(), hp = hubP(_k1), bad = !c.ok, M = AC.H.ROOT.matrixWorld;
  KG.visible = !hid; KG.position.copy(cp); KG.quaternion.copy(KIPP.quaternion); KG.scale.setScalar(clamp(pxAt(cp) * (phone() ? 8 : 10), 0.008, 0.4)); KG.userData.a.color.set(bad ? FC.bad : FC.ok).convertSRGBToLinear();
  const cl = cgBody(CG0), zeigL = !hid && S.trail; KL.visible = zeigL && Math.hypot(CG0.x - c.x, CG0.y - c.y) > 3; bodyPt(cl, KL.position); KL.quaternion.copy(KIPP.quaternion); KL.scale.setScalar(clamp(pxAt(cp) * 7, 0.006, 0.3));
  WEGL.visible = zeigL && S.f0 > 1; if (WEGL.visible) tubeGeo([{ p: fuelPath().map(q => bodyPt(cgBody(q))), c: '#ff8a1f' }], WEGL.geometry);
  // Lot unter der Rotornabe und Achse des Masts
  LOT.visible = !hid && S.line; if (LOT.visible) { const L = 3.2, d = bodyDir(0, -1, 0), a = hp.clone(), w = V(0, -1, 0), ang = Math.acos(clamp(d.dot(w), -1, 1)), ax = d.clone().cross(w); const B = []; if (ang > 0.006) { ax.normalize(); for (let i = 0; i <= 16; i++) B.push(a.clone().addScaledVector(d.clone().applyAxisAngle(ax, ang * i / 16), L * 0.94)); } tubeGeo([{ p: [a, a.clone().addScaledVector(d, L)], c: FC.mast }, { p: seg(a, a.clone().addScaledVector(w, L), 40), c: FC.lot, dash: 16 }].concat(B.length ? [{ p: B, c: '#ffffff' }] : []), LOT.geometry); ANG = [a.clone().addScaledVector(d.clone().lerp(w, 0.5).normalize(), L * 0.94), ang / DEG]; }
  // Grenzen
  ZF.visible = ZONE.visible = !hid && S.plate; if (ZF.visible) { const P = zonePts(c).map(p => p.applyMatrix4(M)), g = ZF.geometry, A = []; for (let i = 1; i < P.length - 1; i++) A.push(P[0].x, P[0].y, P[0].z, P[i].x, P[i].y, P[i].z, P[i + 1].x, P[i + 1].y, P[i + 1].z); g.setAttribute('position', new T.Float32BufferAttribute(A, 3)); ZF.material.color.set(bad ? FC.bad : FC.zone).convertSRGBToLinear(); const mi = [t.fwd, 0].length && [V((t.xm - c.lim.fwd) / 1000, t.cg, 0), V((t.xm - c.lim.aft) / 1000, t.cg, 0)].map(p => p.applyMatrix4(M)); tubeGeo([{ p: P, c: bad ? FC.bad : FC.zone, closed: true }, { p: mi, c: '#ffffff', a: 0.6 }], ZONE.geometry); ZONE.userData.v = mi[0]; ZONE.userData.h = mi[1]; }
  // Hebelarme: jede Masse mit ihrer Linie zur Bezugsebene, dazu der gemeinsame Schwerpunkt
  const ar = hid ? '' : S.arms; ARM.visible = EBENE.visible = !!ar; ARML = []; if (ar) {
    const R = rows(S.ty, S.L, S.fuel), L = [], q = ar === 'x', bx = t.xm / 1000; EBENE.quaternion.copy(KIPP.quaternion); if (q) EBENE.quaternion.multiply(_q.setFromAxisAngle(V(0, 1, 0), PI / 2)); EBENE.scale.set(q ? 2.4 : 8.5, 2.7, 1); EBENE.scale.y = q ? 3.1 : 2.7; bodyPt(q ? [bx, 1.6, 0] : [-1.4, 1.55, 0], EBENE.position);
    let k = 0; const HH = (i, y0) => q ? 0.15 + Math.min(0.42, 2.7 / R.length) * i : y0; for (const r of R.slice().sort((a, b) => q ? a.x - b.x : 0)) { if (r.id === 'dl') continue; const at = ORTE(r, t); const y = HH(k, at[1]), a = bodyPt(q ? [bx, y, at[2]] : [at[0], y, 0]), e = bodyPt([at[0], y, at[2]]), b = bodyPt(at); L.push({ p: [a, e, b].slice(0, q ? 3 : 2), c: r.id === 'bem' ? '#94a3b8' : r.k === 'f' ? '#5aa2ff' : FC.arm }); ARML.push({ r, s: q ? bodyPt([bx + (R.length > 6 && k % 2 ? 1.75 : 0.72), y - 0.14, 0]) : bodyPt([at[0], y, at[2] + (at[2] < -0.02 ? -1.05 : at[2] > 0.02 ? 1.05 : 0.6)]) }); k++; }
    const g = cgBody(c); L.push({ p: [bodyPt(q ? [bx, g[1], g[2]] : [g[0], g[1], 0]), cp.clone()], c: bad ? FC.bad : FC.ok }); tubeGeo(L, ARM.geometry); }
  // Kräfte: Rotorschub an der Nabe, Gewicht am Schwerpunkt, Heckrotor nach rechts
  KR.visible = !hid && S.force && !nahV(S.view); if (KR.visible) { const s = SIM, Lt = clamp(s.T / (c.m * G), 0, 1.6) * 2.3; discN(_k2); KF.T.visible = Lt > 0.05; if (Lt > 0.05) KF.T.set(hp, _k2, Lt); KTIP.T.copy(hp).addScaledVector(_k2, Lt); KF.W.set(cp, _k4.set(0, -1, 0), 2.3); KTIP.W.copy(cp).add(_k4.set(0, -2.3, 0)); const tr = bodyPt(AC.tr, _k5), L = clamp(s.T / (c.m * G), 0, 1) * 1.25 * Ttr(t, s.u) / Ttr(t, 0); KF.H.visible = L > 0.1; if (KF.H.visible) { _k4.copy(bodyDir(0, 0, 1)); KF.H.set(tr, _k4, L); KTIP.H.copy(tr).addScaledVector(_k4, L); } }
  KREIS.visible = S.mode === 'hover' && (S.hand || S.wind > 0); const w = windXZ(), ws = Math.hypot(...w); PFW.visible = ws > 0.5 && S.mode !== 'fwd' && !pil; if (PFW.visible) { _k2.set(w[0], 0, w[1]).normalize(); const o = hubP(_k3); o.y += 1.6; PFW.set(o.addScaledVector(_k2, -1.5), _k2, 3); }
}
// Ort einer Zeile des Ladeblatts am Hubschrauber (m)
function ORTE(r, t) { const x = (t.xm - r.x) / 1000, z = r.y / 1000, h = r.id === 'bem' ? t.cg : r.k === 'f' ? (S.ty === 'r44' ? 1.45 : 0.75) : r.k === 'h' ? AC.I.ho.at.y : AC.I[r.id] ? AC.I[r.id].at.y : t.cg; return [x, h, z]; }
/* ---------- Schilder ---------- */
const mm = n => fmt(n) + ' mm', cgL = label('Centre of gravity', '', FC.ok, () => KG.position.clone().add(V(0, KG.scale.x * 1.2, 0)), () => KG.visible && !S.arms, 1);
const lotL = label('Mast tilt', '', FC.mast, () => ANG[0], () => LOT.visible && ANG[1] > 0.4 && ['side', 'rear'].includes(S.view), 3);
label('Rotor thrust', '', FC.T, () => KTIP.T, () => KR.visible && KF.T.visible, 2); label('Weight', '', FC.W, () => KTIP.W.clone().add(V(0, 0.2, 0)), () => KR.visible, 3); label('Tail rotor thrust', '', FC.H, () => KTIP.H, () => KR.visible && KF.H.visible, 2);
label('Wind', '', '#39b6ff', () => PFW.position.clone().add(V(0, 0.2, 0)), () => PFW.visible, 3); label('Forward limit', '', FC.zone, () => ZONE.userData.v, () => ZONE.visible && ['cg', 'top', 'load'].includes(S.view), 2); label('Aft limit', '', FC.zone, () => ZONE.userData.h, () => ZONE.visible && ['cg', 'top', 'load'].includes(S.view), 2);
label('Empty tanks', '', '#ffffff', () => KL.position.clone().add(V(0, KL.scale.x * 1.3, 0)), () => KL.visible && S.fuel > 5 && S.view === 'cg', 2); label('Datum', '', FC.arm, () => EBENE.localToWorld(V(0, 0.5, 0)), () => EBENE.visible && S.arms === 'x', 2); label('Centre line', '', FC.arm, () => EBENE.localToWorld(V(-0.3, 0.5, 0)), () => EBENE.visible && S.arms === 'y', 4);
const ARN = [...new Set(['Empty', ...Object.values(TYP).flatMap(t => t.items.map(q => q.s).concat(t.tanks.map(q => q.n)))])], armL = {}; ARN.forEach((n, i) => { const f = () => ARML.find(a => a.r.s === n); armL[n] = label(n, '', FC.arm, () => f().s, () => !!f(), 3 + i * 0.1); });   // je Zeile des Ladeblatts ein festes Schild
label('Lower skid', '', '#ffffff', () => { const t = T_(), s = SIM.rol > 0 ? 1 : -1; return bodyPt([0.4, 0.05, t.sk[2] * s]); }, () => S.view === 'rear' && luft() && SIM.h < 3 && Math.abs(SIM.rol) > 0.02 && !S.verdeckt, 4);
function schilderText() {
  const c = curCG(), t = T_(), d = Math.round(t.xm - c.x), y = Math.round(c.y); setLabel(cgL, 'Centre of gravity', S.view === 'rear' ? (Math.abs(y) < 1 ? 'in the middle' : Math.abs(y) + ' mm to the ' + (y > 0 ? 'right' : 'left')) : Math.abs(d) < 1 ? 'under the mast' : Math.abs(d) + ' mm ' + (d > 0 ? 'forward of' : 'aft of') + ' the mast'); cgL.d.style.setProperty('--c', c.ok ? FC.ok : FC.bad); setLabel(lotL, 'Mast tilt', Math.abs((S.view === 'rear' ? SIM.rol : SIM.pit) / DEG).toFixed(1) + '°');
  ARML.forEach(a => { const r = a.r; setLabel(armL[r.s], r.s, fmt(r.m) + ' kg · ' + (S.arms === 'x' ? mm(r.x) : vz(r.y) + ' mm')); });
}
