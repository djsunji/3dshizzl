// Zeichen im Bild: Schubpfeile, Drehsinn und Drehmomente als Bögen, Rotorkreise, Blattspitzen, Abstände der Blätter, Schilder.
const basicM = (c, op, o) => new T.MeshBasicMaterial(Object.assign({ color: lin(c), transparent: true, opacity: op === undefined ? 1 : op, depthWrite: false, side: T.DoubleSide, toneMapped: false }, o));
// Rotor 0 orange, Rotor 1 blau (wie in 30-modelle.js), Heckrotor grün
const FARB = { r0: '#ff8a1f', r1: '#2f8bff', heck: '#22c065', w: '#5b6f8c', weg: '#e0364b', wahl: '#a05cf6' };
const TYPF = { single: '#8a94a3', tandem: '#22c065', coax: '#ff8a1f', mesh: '#a05cf6' };
const pfeil = (c, r) => { const a = arrow(c, r), m = basicM(c, 0.96); a.traverse(o => { if (o.material) o.material = m; o.raycast = () => {}; o.renderOrder = 8; }); a.userData.m = m; a.visible = false; scene.add(a); return a; };
// Pfeil der Länge L (m) ab p in Richtung d
const setP = (a, p, d, L) => { if (Math.abs(L) < 0.15) { a.visible = false; return; } const q = L < 0 ? _w3.copy(d).negate() : d; a.set(p, q, Math.abs(L)); a.userData.e = a.position.clone().addScaledVector(q, Math.abs(L)); a.visible = true; };
const KR = { r0: pfeil(FARB.r0, 0.13), r1: pfeil(FARB.r1, 0.13), g: pfeil(FARB.w, 0.13), t: pfeil(FARB.heck, 0.12), h0: pfeil(FARB.heck, 0.1), h1: pfeil(FARB.heck, 0.1), s0: pfeil(FARB.weg, 0.1), s1: pfeil(FARB.weg, 0.1), d: pfeil(FARB.weg, 0.12) };
const QP = {}; for (const id of IDS) QP[id] = HD[id].dr.map((_, i) => pfeil(i ? FARB.r1 : FARB.r0, 0.16));
const _d = V(0, 0, 0), _p = V(0, 0, 0), UP = V(0, 1, 0), RUNTER = V(0, -1, 0);
const quer = (id, out) => out.set(0, 0, 1).transformDirection(flz(id).ROOT.matrixWorld);
const KLEN = 6.5;                                                                     // ganzes Gewicht = 6.5 m
function kraefte() {
  for (const k in KR) KR[k].visible = false; for (const k in QP) QP[k].forEach(a => { a.visible = false; });
  if (quad()) { if (S.kraft) for (const id of IDS) { const o = flz(id); QP[id].forEach((a, i) => { o.nabe(i, _p); o.achse(i, _d); setP(a, _p.addScaledVector(_d, 0.5).addScaledVector(quer(id, _w1), id === 'coax' ? (i ? -0.9 : 0.9) : 0), _w1.copy(_d), KLEN / QP[id].length * 1.25 * (1 + 0.45 * o.q.r[i][0])); }); } return; }
  const c = CN, id = S.id, W = c.W;
  if (S.kraft) for (let i = 0; i < c.H.nR; i++) setP(KR['r' + i], _p.copy(NAB[i]).addScaledVector(ACH[i], id === 'coax' && !i ? 0.12 : 0.45).addScaledVector(quer(id, _w1), id === 'coax' ? (i ? -0.9 : 0.9) : 0), ACH[i], c.T1[i] / W * KLEN * (id === 'coax' ? 1.1 : 1));
  if (S.kraft && !S.teil && S.view !== 'top') setP(KR.g, amFz(id, 0, 0.35, 0, _p), RUNTER, S.gnd ? 0 : KLEN * 0.6);
  if ((S.kraft || S.mom) && c.H.heck) { const h = c.H.heck; setP(KR.t, amFz(id, h.x, h.y, h.z + 0.25, _p), quer(id, _d), c.Tt / W * KLEN * 7); }
  // Schub der geneigten Rotoren zerlegt: hoch und seitlich (Seitenteil doppelt so lang gezeichnet)
  if (S.teil && id === 'mesh') for (const i of [0, 1]) { const L = c.T1[i] / W * KLEN * 1.6, a = _w2.copy(ACH[i]), p = _p.copy(NAB[i]).addScaledVector(a, 0.45); setP(KR['r' + i], p, a, L); setP(KR['h' + i], p.clone(), UP, L * a.y); setP(KR['s' + i], p.clone().addScaledVector(UP, L * a.y), _d.set(0, 0, Math.sign(a.z)), L * Math.abs(a.z)); }
}
/* ---------- Bögen: Drehsinn der Rotoren (über der Nabe) und Drehmomente auf den Rumpf (um den Rumpf). dir 1 = gegen den Uhrzeigersinn von oben ---------- */
function bogen(col, tube) { const g = group(scene), h = group(g), W = 4.4, t = new T.TorusGeometry(1, tube, 8, 60, W); t.rotateX(-PI / 2); const m = basicM(col, 0.95), a = mesh(t, m, h); const e = mesh(new T.ConeGeometry(tube * 3.4, tube * 9, 16), m, h); e.position.set(Math.cos(W), 0, -Math.sin(W)); e.quaternion.setFromUnitVectors(V(0, 1, 0), V(-Math.sin(W), 0, -Math.cos(W)).normalize()); g.traverse(o => { o.raycast = () => {}; o.renderOrder = 7; }); g.userData = { h, m }; g.visible = false; return g; }
const BD = {}; for (const id of IDS) BD[id] = HD[id].dr.map((_, i) => bogen(i ? FARB.r1 : FARB.r0, 0.024)); const BM = [bogen(FARB.r0, 0.03), bogen(FARB.r1, 0.03), bogen(FARB.heck, 0.03)];
const setB = (b, p, ax, dir, r) => { b.position.copy(p); b.quaternion.setFromUnitVectors(UP, ax); b.scale.setScalar(r); b.userData.h.scale.z = dir; b.visible = true; };
const BDR = { single: [3.2], tandem: [3.4, 3.4], coax: [3.5, 2.6], mesh: [2.0, 2.0] }, BDH = { single: [0.75], tandem: [0.75, 0.75], coax: [-0.42, 0.55], mesh: [0.8, 0.8] }, BDZ = { mesh: [2.4, -2.4] };
const MOP = { single: [[0, 1.2, 0, 3.6]], tandem: [[5.97, 1.4, 0, 3.0], [-5.97, 1.4, 0, 3.0]], coax: [[0, 0.95, 0, 3.0], [0, 1.95, 0, 3.0]], mesh: [[0.4, 0.8, 0, 2.5], [0.4, 1.7, 0, 2.5]] };
const bogR = (id, i) => BDR[id][i] * (quad() ? 1.7 : S.view === 'rotor' && id !== 'tandem' ? 0.36 : 1);
function drehung() {
  for (const id of IDS) BD[id].forEach((b, i) => { b.visible = false; if (!S.dreh || (!quad() && id !== S.id)) return; const o = flz(id); o.nabe(i, _p); o.achse(i, _d); _p.addScaledVector(_d, BDH[id][i]); if (BDZ[id]) _p.addScaledVector(quer(id, _w1), BDZ[id][i]); setB(b, _p, _d, HD[id].dr[i], bogR(id, i)); });
  BM.forEach(b => { b.visible = false; }); if (!S.mom || quad()) return; const c = CN, id = S.id, f = _w2.set(0, 1, 0).transformDirection(flz(id).ROOT.matrixWorld), q0 = zustand(id, S.kt, S.cg).Q;
  // Der Rumpf spürt die Gegenwirkung: ein Rotor gegen den Uhrzeigersinn dreht ihn im Uhrzeigersinn
  c.Q.forEach((q, i) => { const [x, y, z, r] = MOP[id][i], g = q / q0[i]; if (Math.abs(g) < 0.03) return; setB(BM[i], amFz(id, x, y, z, _p), f, -c.H.dr[i] * Math.sign(g), r * (S.kt > 20 ? 1.35 : 1) * (0.7 + 0.3 * Math.min(1.8, Math.abs(g)))); });
  if (c.H.heck) setB(BM[2], amFz(id, 0, 2.3, 0, _p), f, 1, 1.9 * (0.45 + 0.55 * c.Tt / Math.max(1, zustand(id, S.kt).Tt)));
}
/* ---------- Rotorkreise, Blattspitzen im Vorwärtsflug ---------- */
const RKR = [...Array(8)].map(() => { const g = group(scene), m = basicM('#7fb4ff', 0.2), d = mesh((() => { const q = new T.CircleGeometry(1, 72); q.rotateX(-PI / 2); return q; })(), m, g), mr = basicM('#ffffff', 0.9), r = mesh((() => { const q = new T.TorusGeometry(1, 0.006, 6, 96); q.rotateX(PI / 2); return q; })(), mr, g); g.traverse(o => { o.raycast = () => {}; o.renderOrder = 4; }); g.userData = { m, mr }; g.visible = false; return g; });
const kreis = (i, p, ax, r, c, op, cr) => { const g = RKR[i]; g.position.copy(p); g.quaternion.setFromUnitVectors(UP, ax); g.scale.setScalar(r); g.userData.m.color.copy(lin(c)); g.userData.m.opacity = op; g.userData.mr.color.copy(lin(cr || c)); g.visible = true; };
const TP = [pfeil(FARB.r0, 0.1), pfeil(FARB.r1, 0.1)];
function kreise() {
  RKR.forEach(g => { g.visible = false; }); TP.forEach(a => { a.visible = false; }); let n = 0;
  if (S.scheibe) for (const id of quad() ? IDS : [S.id]) { const o = flz(id); for (let i = 0; i < HD[id].nR; i++) { o.nabe(i, _p); o.achse(i, _d); kreis(n++, _p.addScaledVector(_d, HD[id].R * Math.sin(KONG + (id === 'coax' ? (i ? -1 : 1) * (1.4 - spalt(ktOf(id))) / 2 / HD[id].R : 0))), _d, HD[id].R, i ? FARB.r1 : FARB.r0, 0.26); } }
  // Vorlaufende Seite jedes Rotors: Pfeil der Anströmung an der Blattspitze
  if (S.spitze && !quad()) { const c = CN, H = c.H, o = flz(S.id); _d.set(1, 0, 0).transformDirection(o.ROOT.matrixWorld); for (let i = 0; i < H.nR; i++) { const s = H.dr[i]; setP(TP[i], _p.copy(NAB[i]).add(_w1.set(-1.5, 0.12, s * H.R)), _d, (H.vt + c.V) / 260 * 4.2); if (!S.scheibe) kreis(n++, NAB[i], ACH[i], H.R, i ? FARB.r1 : FARB.r0, 0.16); } }
}
/* ---------- Abstände: Ka-32 zwischen den Scheiben, K-MAX zwischen den nächsten Blättern, Höhe der Blattspitze über dem Boden ---------- */
const MASS = [0, 1].map(() => { const g = tubes(3.4); g.raycast = () => {}; g.renderOrder = 9; scene.add(g); g.visible = false; return g; });
const masslinie = (m, a, b, c) => { const L = [{ p: [a.clone(), b.clone()], c, a: 1 }], q = V(0, 0, 0.28); for (const e of [a, b]) L.push({ p: [e.clone().sub(q), e.clone().add(q)], c, a: 1 }); tubeGeo(L, m.geometry); m.visible = true; m.userData.m = a.clone().add(b).multiplyScalar(0.5); };
const TREFF = (() => { const m = mesh(new T.SphereGeometry(1, 20, 14), basicM('#ff3b4f', 0.75), scene); m.visible = false; m.renderOrder = 9; m.raycast = () => {}; return m; })();
let NAHT = { d: 9 };
function abstaende() {
  MASS.forEach(m => { m.visible = false; }); TREFF.visible = false; if (quad()) return; const o = flz(S.id);
  if (S.gap && S.id === 'coax') { const s = S.kt < 80 ? -1 : 1, H = HD.coax, d = spalt(S.kt), m = (NAB[0].y + NAB[1].y) / 2 + H.R * Math.sin(KONG); masslinie(MASS[0], V(NAB[0].x, m - d / 2, s * H.R), V(NAB[0].x, m + d / 2, s * H.R), d < 1.2 ? FARB.weg : '#ffd23f'); }
  if (S.naht && S.id === 'mesh') { const H = HD.mesh, q = NAHT = meshD(PS.mesh, S.ph), ro = o.ROOT, pt = (i, s, a) => { const u = blattR(a, H.dr[i], H.nei[i][1] * RAD, KON), h = H.hub[i]; return ro.localToWorld(V(h[0] + u[0] * s, h[1] + u[1] * s, h[2] + u[2] * s)); }, A = pt(0, q.s, PS.mesh + q.i * PI), B = pt(1, q.t, PS.mesh + S.ph * DEG + q.j * PI); q.p = A.clone().add(B).multiplyScalar(0.5); q.ok = q.d >= MESHOK; if (q.ok) masslinie(MASS[0], A, B, q.d < 0.5 ? '#ffd23f' : FARB.heck); else { TREFF.visible = true; TREFF.position.copy(q.p); TREFF.scale.setScalar(0.22 + 0.1 * Math.sin(performance.now() / 90)); } }
  if (S.man) { const z = S.man === 'side', y = z ? spitzeH() : HD.mesh.hub[0][1] + 0.1, p = z ? V(HC.x, 0, 0.645 + HD.mesh.R * Math.cos(12.5 * DEG)) : V(HC.x + HD.mesh.R, 0, 0); masslinie(MASS[0], p, p.clone().setY(y), z ? FARB.weg : FARB.heck); }
}
function zeichenStep() { kraefte(); drehung(); kreise(); abstaende(); mannStep(); }
/* ---------- Schilder ---------- */
const WP = V(0, 0, 0), kn = F => fmt(rund(Math.abs(F) / 1000, 1)) + ' kN', spitzeP = a => () => WP.copy(a.userData.e || a.position), an = a => () => a.visible, LBK = {};
const kl_ = (k, n, c, a, pr) => { LBK[k] = label(n, '', c, spitzeP(a), an(a), pr); };
for (const i of [0, 1]) LBK['r' + i] = label('Rotor thrust', '', i ? FARB.r1 : FARB.r0, spitzeP(KR['r' + i]), () => KR['r' + i].visible && !S.teil, 1); kl_('g', 'Weight', FARB.w, KR.g, 3); kl_('t', 'Tail rotor thrust', FARB.heck, KR.t, 1); kl_('s0', 'Side part', FARB.weg, KR.s0, 2); LBK.h0 = label('Upward part', '', FARB.heck, () => WP.copy(KR.h1.position).lerp(KR.h1.userData.e || KR.h1.position, 0.45), an(KR.h1), 2);
// Namen der Rotoren
const RN = { single: ['Main rotor'], tandem: ['Front rotor', 'Rear rotor'], coax: ['Lower rotor', 'Upper rotor'], mesh: ['Right rotor', 'Left rotor'] };
const uhr = d => d > 0 ? 'counter-clockwise' : 'clockwise', rRand = (id, i, f) => { const o = flz(id); o.nabe(i, WP); o.achse(i, _w1); const s = id === 'coax' ? (i ? -1 : 1) : id === 'mesh' ? (i ? -1 : 1) : 0; quer(id, _w2); WP.addScaledVector(_w1, BDH[id][i]); return WP.addScaledVector(_w2, s * bogR(id, i) * (f || 1)); };
const LBR = {}; for (const id of IDS) LBR[id] = RN[id].map((n, i) => label(n, uhr(HD[id].dr[i]), i ? FARB.r1 : FARB.r0, () => rRand(id, i), () => (S.dreh || (S.air && id === 'tandem')) && S.id === id && !S.kraft, 1));
const LBT = {}; for (const id of IDS) LBT[id] = label(HD[id].kurz, '', TYPF[id], () => { flz(id).ROOT.getWorldPosition(WP); WP.y += { single: 6.0, tandem: 8.2, coax: 7.6, mesh: 6.8 }[id]; return WP; }, quad, 0);
const LBM = BM.map((b, i) => label('Torque on the fuselage', '', [FARB.r0, FARB.r1, FARB.heck][i], () => { WP.copy(b.position); return WP.addScaledVector(quer(S.id, _w1), (i === 1 ? -1 : 1) * b.scale.x); }, an(b), 2));
const LBS = TP.map((a, i) => label('Advancing side', '', i ? FARB.r1 : FARB.r0, spitzeP(a), an(a), 1));
const LBG = label('Gap', '', '#ffd23f', () => WP.copy(MASS[0].userData.m).setY(MASS[0].userData.m.y + 1.0), () => MASS[0].visible && S.gap, 0), LBN = label('Blade clearance', '', FARB.heck, () => WP.copy(NAHT.p || HC), () => S.naht && !quad(), 0), LBH = label('Blade tip', '', FARB.weg, () => WP.copy(MASS[0].userData.m).setY(MASS[0].userData.m.y * 2 + 0.1), () => !!S.man && MASS[0].visible, 0);
label('Fresh air from outside', 'only the lower rotor gets it', GRUEN, () => WP.copy(NAB[0]).add(S.view === 'side' ? _w1.set(6.9, -0.5, 0) : _w1.set(0, -0.5, 6.9)), () => S.air && S.id === 'coax' && S.kt < 30, 2);
label('Overlap', '', '#ffffff', () => WP.copy(NAB[0]).add(NAB[1]).multiplyScalar(0.5).setY(NAB[1].y + 0.4), () => S.scheibe && S.id === 'tandem', 1); label('Cargo hook', '', '#8c9cab', () => amFz('mesh', 0, 0.25, 0, WP), () => S.id === 'mesh' && S.haken, 3);
label('Servo flap', 'moves the blade pitch', '#ffd23f', () => { const q = flz('mesh').rot[0].bl[KLB].q; return q.localToWorld(WP.set(0.75 * HD.mesh.R, 0.05, -q.userData.vh * 0.4)); }, () => S.id === 'mesh' && !!S.klappe, 1);
label('Centre of gravity', '', '#e0364b', () => amFz('tandem', S.cg * 0.9, 1.1, 0, WP), () => S.id === 'tandem' && !!S.zeigCg, 2);
let KLB = 0;
const CGK = (() => { const m = mesh(new T.SphereGeometry(0.24, 20, 14), basicM('#e0364b', 0.95, { depthTest: false }), scene); m.renderOrder = 9; m.visible = false; m.raycast = () => {}; return m; })();
function schilder() {
  CGK.visible = S.id === 'tandem' && !!S.zeigCg; if (CGK.visible) amFz('tandem', S.cg * 0.9, 1.9, 0, CGK.position);
  if (quad()) { for (const id of IDS) setLabel(LBT[id], HD[id].kurz, S.kt > 0 ? (S.kt > HD[id].vne ? 'stops at ' + HD[id].vne + ' kt' : S.kt + ' kt') : S.groesse ? HD[id].L.toFixed(1) + ' × ' + HD[id].B.toFixed(1) + ' m' : S.scheibe ? Math.round(dichteP(HD[id])) + ' kg/m²' : HD[id].art); return; }
  const c = CN, id = S.id; c.T1.forEach((t, i) => setLabel(LBK['r' + i], c.H.nR > 1 ? RN[id][i] : 'Rotor thrust', kn(t))); setLabel(LBK.g, 'Weight', kn(c.W)); if (c.Tt) setLabel(LBK.t, 'Tail rotor thrust', kn(c.Tt));
  LBM.forEach((l, i) => setLabel(l, i === 2 ? 'Tail rotor holds against it' : c.H.nR > 1 ? 'From the ' + RN[id][i].toLowerCase() : 'Torque on the fuselage', '')); LBS.forEach((l, i) => { if (i < c.H.nR) setLabel(l, 'Advancing side', c.H.nR > 1 ? RN[id][i].toLowerCase() : ''); });
  if (id === 'tandem') LBR.tandem.forEach((l, i) => setLabel(l, RN.tandem[i], S.air ? (i ? 'meets used air' : 'meets fresh air') : uhr(HD.tandem.dr[i])));
  if (S.gap) setLabel(LBG, 'Gap ' + spalt(S.kt).toFixed(2) + ' m', S.kt < 80 ? 'left side' : 'right side'); if (S.naht) setLabel(LBN, 'Blade clearance ' + (NAHT.ok ? NAHT.d.toFixed(2) + ' m' : 'none'), NAHT.ok ? '' : 'the blades collide'); if (S.man) setLabel(LBH, 'Blade tip ' + (S.man === 'side' ? spitzeH().toFixed(1) : HD.mesh.hub[0][1].toFixed(1)) + ' m', S.man === 'side' ? 'at the side' : 'in front of the nose'); if (S.teil) { setLabel(LBK.h0, 'Upward part', '97.6%'); setLabel(LBK.s0, 'Side part', 'cancels with the other rotor'); }
}
