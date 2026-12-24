// Zeichen im Bild: Kraftpfeile, Drehrichtung, Spitzengeschwindigkeit, Abrissgebiet, Rotorkreise, Flugweg, Schilder.
const basicM = (c, op, o) => new T.MeshBasicMaterial(Object.assign({ color: lin(c), transparent: true, opacity: op === undefined ? 1 : op, depthWrite: false, side: T.DoubleSide, toneMapped: false }, o));
const FARB = { rotor: '#ff8a1f', wing: '#22c065', drag: '#e0364b', w: '#5b6f8c', prop: '#2f8bff', dreh: '#a05cf6', lay: '#e0364b' };
const pfeil = (c, r) => { const a = arrow(c, r), m = basicM(c, 0.96); a.traverse(o => { if (o.material) o.material = m; o.raycast = () => {}; o.renderOrder = 8; }); a.userData.m = m; a.userData.L = 0; a.visible = false; scene.add(a); return a; };
// Kraft F (N) als Pfeil: ganzes Gewicht = 7 m
const KL = 7, setK = (a, p, d, F, W) => { const L = Math.min(8, Math.abs(F) / W * KL); a.userData.F = F; if (L < 0.12) { a.visible = false; return; } a.set(p, F < 0 ? _w3.copy(d).negate() : d, L); a.userData.L = L; a.userData.e = a.position.clone().addScaledVector(F < 0 ? _w3 : d, L); a.visible = true; };
const KR = { r0: pfeil(FARB.rotor, 0.12), r1: pfeil(FARB.rotor, 0.12), w0: pfeil(FARB.wing, 0.12), w1: pfeil(FARB.wing, 0.12), g: pfeil(FARB.w, 0.12), d: pfeil(FARB.drag, 0.12), p0: pfeil(FARB.prop, 0.11), p1: pfeil(FARB.prop, 0.11), dl0: pfeil(FARB.lay, 0.11), dl1: pfeil(FARB.lay, 0.11), v: pfeil(FARB.prop, 0.12) };
const _d = V(0, 0, 0), _p = V(0, 0, 0), UP = V(0, 1, 0);
const nase = (id, out) => out.set(1, 0, 0).transformDirection(flz(id).ROOT.matrixWorld);
function kraefte() {
  for (const k in KR) KR[k].visible = false; const id = S.id; if (trio()) return; const c = CN, W = c.W, o = flz(id), k = CTL, hub = id === 'tilt' && c.nac > 45, gam = c.gam || (H0 ? Math.atan2(H0.w, Math.max(4, H0.u)) : 0), auf = _w1.set(-Math.sin(gam), Math.cos(gam), 0);
  if (S.kraft) {
    if (id === 'tilt') { let f = [1, 1], w = [1, 1]; if (S.ctl === 'roll') hub ? f = [1 - 0.3 * k, 1 + 0.3 * k] : w = [1 - 0.3 * k, 1 + 0.3 * k]; if (S.ctl === 'yaw' && !hub) f = [1 - 0.9 * k, 1 + 0.9 * k]; if (S.out === 1 && !1) f = [1, 1]; for (const i of [0, 1]) { setK(KR['r' + i], _p.copy(NAB[i]).addScaledVector(ACH[i], 0.45), ACH[i], c.T / 2 * f[i], W); setK(KR['w' + i], amFz(id, 0.35, 3.25, i ? -2.7 : 2.7, _p), auf, c.L / 2 * w[i], W); } }
    else if (id === 'comp') { setK(KR.r0, _p.copy(NAB[0]).addScaledVector(ACH[0], 0.4), ACH[0], c.T, W); for (const i of [0, 1]) { const s = i ? -1 : 1; setK(KR['w' + i], amFz(id, 0.65, 2.75, s * 2.6, _p), UP, c.L / 2, W); const F = (i ? c.TL : c.TR) * 2.2; setK(KR['p' + i], F < 0 ? amFz(id, -0.3, 2.25, s * 4.35, _p) : amFz(id, 1.9, 2.25, s * 4.35, _p), nase(id, _d), F, W); } }
    else setK(KR.r0, _p.copy(NAB[0]).addScaledVector(ACH[0], 0.3), ACH[0], c.T, W);
    if (S.view === 'top') for (const n of ['r0', 'r1', 'w0', 'w1']) KR[n].visible = false; else setK(KR.g, amFz(id, 0.05, id === 'tilt' ? 0.55 : 0.8, 0, _p), _d.set(0, -1, 0), W * (S.kt < 1 && disc() && !S.fall ? 0.6 : 1), W); KR.g.userData.F = W; if (c.D > W * 0.02 && S.view !== 'behind' && !S.fall) setK(KR.d, amFz(id, -7.6, id === 'tilt' ? 2.4 : 1.6, 0, _p), _d.set(-Math.cos(gam), -Math.sin(gam), 0), c.D, W);
  }
  if (S.fall === 'glide' || S.fall === 'auto') setK(KR.v, amFz(id, 6.4, 1.3, 0, _p), _d.set(Math.cos(gam), Math.sin(gam), 0), W * 0.55, W);
  if (S.lay && id === 'tilt') { const F = c.W * (S.klappe === false ? 0.17 : 0.11) / 2; for (const i of [0, 1]) { setK(KR['dl' + i], amFz(id, 0.15, 4.75, i ? -3.0 : 3.0, _p), _d.set(0, -1, 0), 0.245 * W, W); KR['dl' + i].scale.x = KR['dl' + i].scale.z = S.klappe === false ? 1.5 : 1; KR['dl' + i].userData.F = F; } }
}
/* ---------- Drehrichtung: Bogen mit Spitze über dem Rotor, dir 1 = gegen den Uhrzeigersinn von oben ---------- */
function bogen(col, tube) { const g = group(scene), h = group(g), t = new T.TorusGeometry(1, tube, 8, 60, 4.4); t.rotateX(-PI / 2); const m = basicM(col, 0.95), a = mesh(t, m, h); const e = mesh(new T.ConeGeometry(tube * 3.4, tube * 9, 16), m, h); e.position.set(Math.cos(4.4), 0, -Math.sin(4.4)); e.quaternion.setFromUnitVectors(V(0, 1, 0), V(-Math.sin(4.4), 0, -Math.cos(4.4)).normalize()); g.traverse(o => { o.raycast = () => {}; o.renderOrder = 7; }); g.userData.h = h; g.visible = false; return g; }
const BO = [bogen(FARB.dreh, 0.022), bogen(FARB.dreh, 0.022), bogen(FARB.drag, 0.03)];
const setB = (b, p, ax, dir, r) => { b.position.copy(p); b.quaternion.setFromUnitVectors(UP, ax); b.scale.setScalar(r); b.userData.h.scale.z = dir; b.visible = true; };
function drehung() {
  BO.forEach(b => { b.visible = false; }); if (!S.dreh || trio()) return; const id = S.id;
  if (id === 'tilt') [0, 1].forEach(i => setB(BO[i], _p.copy(NAB[i]).addScaledVector(ACH[i], 0.75), ACH[i], i ? -1 : 1, 2.4)); else setB(BO[0], _p.copy(NAB[0]).addScaledVector(ACH[0], 0.7), ACH[0], id === 'comp' ? -1 : 1, id === 'comp' ? 4.2 : 3);
  if (id === 'comp' && S.moment !== false) setB(BO[2], amFz(id, 0, 0.35, 0, _p), UP, 1, 3.1);
}
/* ---------- Rotorkreis, Abrissgebiet, Spitzengeschwindigkeiten ---------- */
const RKR = [0, 1, 2, 3].map(() => { const g = group(scene), m = basicM('#7fb4ff', 0.2), d = mesh((() => { const q = new T.CircleGeometry(1, 72); q.rotateX(-PI / 2); return q; })(), m, g), mr = basicM('#ffffff', 0.9), r = mesh((() => { const q = new T.TorusGeometry(1, 0.007, 6, 96); q.rotateX(PI / 2); return q; })(), mr, g); g.traverse(o => { o.raycast = () => {}; o.renderOrder = 4; }); g.userData = { m, mr }; g.visible = false; return g; });
const kreis = (i, p, ax, r, c, op, cr) => { const g = RKR[i]; g.position.copy(p); g.quaternion.setFromUnitVectors(UP, ax); g.scale.setScalar(r); g.userData.m.color.copy(lin(c)); g.userData.m.opacity = op; g.userData.mr.color.copy(lin(cr || '#ffffff')); g.visible = true; };
const ABR = (() => { const s = new T.CircleGeometry(1, 40, -0.62, 1.24); s.rotateX(-PI / 2); const m = mesh(s, basicM('#e0364b', 0.6), scene); m.renderOrder = 5; m.raycast = () => {}; m.visible = false; return m; })();
const TP = [pfeil('#ff8a1f', 0.1), pfeil('#2f8bff', 0.1)], _nb = V(0, 0, 0), _ax = V(0, 0, 0);
function kreise() {
  RKR.forEach(g => { g.visible = false; }); ABR.visible = false; TP.forEach(a => { a.visible = false; });
  if (trio()) { if (S.scheibe) { let n = 0; for (const [id] of REIHE) for (let i = 0; i < HD[id].nR; i++) { flz(id).nabe(i, _nb); flz(id).achse(i, _ax); kreis(n++, _nb, _ax, HD[id].R, { heli: '#2f8bff', comp: '#22c065', tilt: '#ff8a1f' }[id], 0.42); } } return; }
  const H = HD[S.id];
  if (S.gnd) { const y = i => NAB[i].y - H.R * Math.sqrt(Math.max(0, 1 - ACH[i].y * ACH[i].y)); for (const i of [0, 1]) { const z = y(i) < 0; kreis(i, NAB[i], ACH[i], H.R, z ? '#e0364b' : '#7fb4ff', z ? 0.45 : 0.2, z ? '#ff3b4f' : '#ffffff'); } }
  else if (S.scheibe) for (let i = 0; i < H.nR; i++) kreis(i, NAB[i], ACH[i], H.R, '#7fb4ff', 0.22);
  if (S.spitze && S.id !== 'tilt') {
    const s = S.id === 'comp' ? -1 : 1, t = tipsJ(), sc = 3.6 / 250, n = NAB[0]; kreis(0, n, ACH[0], H.R, '#7fb4ff', 0.14); nase(S.id, _d); TP[0].set(_p.copy(n).add(_w1.set(-1.6, 0.15, s * H.R)), _d, t.adv * sc); TP[1].set(_p.copy(n).add(_w1.set(1.6 * 0.6, 0.15, -s * H.R)), _w2.copy(_d).negate(), Math.max(0.2, t.ret * sc));
    if (S.id === 'heli' && S.kt > 115) { const u = sstep(110, 165, S.kt); ABR.visible = true; ABR.position.copy(n).add(_w1.set(0, 0.08, 0)); ABR.scale.set(H.R, 1, H.R); ABR.quaternion.setFromUnitVectors(UP, ACH[0]); ABR.rotateY(PI / 2); ABR.material.opacity = 0.15 + 0.6 * u; }
  }
}
const nJ = () => S.id === 'comp' ? (S.slow ? slowOf(S.kt) : 1) : S.id === 'tilt' ? (CN.rpm || 1) : 1, tipsJ = () => tips(S.id === 'trio' ? 'heli' : S.id, CN.kt, CN.nac === undefined ? 90 : CN.nac, nJ());
/* ---------- Flugweg, gefärbt nach dem Anteil des Flügels ---------- */
const WEG = tubes(5); scene.add(WEG); let wegK = null;
function weg() { const on = !!H0 && S.kind !== 'hand' && S.trace; WEG.visible = on; if (!on || wegK === FL) return; wegK = FL; const L = []; let p = [], f = null; for (let i = 0; i < FL.n; i += 3) { const s = FL.share[i], c = FL.ko[i] ? FARB.drag : s < 0.2 ? FARB.rotor : s < 0.8 ? '#ffd23f' : FARB.wing, q = V(FL.x[i], FL.h[i] + 3, 0); p.push(q); if (f !== null && c !== f) { if (p.length > 1) L.push({ p, c: f, a: 0.9 }); p = [q]; } f = c; } if (p.length > 1) L.push({ p, c: f, a: 0.9 }); tubeGeo(L, WEG.geometry); }
/* ---------- Schraubenlinie der Blattspitzen im Flugzeugmodus ---------- */
const HEL = [1, -1].map(s => { const g = group(scene), m = tubes(2.6); g.add(m); m.renderOrder = 6; m.raycast = () => {}; g.userData = { m, s, k: '' }; return g; });
function helix() { HEL.forEach((g, i) => { const on = disc() && S.id === 'tilt' && S.air && !S.fall && CN.nac < 3; g.visible = on; if (!on) return; const H = HD.tilt, k = CN.kt + '|' + CN.rpm; if (g.userData.k !== k) { g.userData.k = k; const w = H.vt * CN.rpm / H.R / CN.V, L = []; for (let b = 0; b < 3; b++) L.push({ p: [...Array(70)].map((_, j) => { const x = j / 69 * 22, a = b * TAU / 3 - x * w; return V(-x, Math.cos(a) * H.R, g.userData.s * Math.sin(a) * H.R); }), c: FRISCH, a: 0.95, a1: 0.05 }); tubeGeo(L, g.userData.m.geometry); } g.position.copy(NAB[i]); flz('tilt').rot[i].rg.getWorldQuaternion(g.quaternion); g.quaternion.multiply(_qh.setFromAxisAngle(_w1.set(1, 0, 0), g.userData.s * PSI)); }); }
const _qh = new T.Quaternion();
function zeichenStep() { kraefte(); helix(); drehung(); kreise(); weg(); }
/* ---------- Schilder ---------- */
const WP = V(0, 0, 0), kn = F => fmt(rund(Math.abs(F) / 1000, 1)) + ' kN', spitzeP = a => () => WP.copy(a.userData.e || a.position), an = a => () => a.visible, LBK = {};
const kl_ = (k, n, c, a, pr) => { LBK[k] = label(n, '', c, spitzeP(a), an(a), pr); };
kl_('r0', 'Rotor thrust', FARB.rotor, KR.r0, 1); label('Rotor thrust', '', FARB.rotor, spitzeP(KR.r1), () => false, 3); kl_('w0', 'Wing lift', FARB.wing, KR.w0, 1); kl_('g', 'Weight', FARB.w, KR.g, 3); kl_('d', 'Drag', FARB.drag, KR.d, 3); kl_('p1', 'Left propeller', FARB.prop, KR.p1, 1); kl_('p0', 'Right propeller', FARB.prop, KR.p0, 1); LBK.dl = label('Download', '', FARB.lay, () => WP.copy(KR.dl0.position).setY(KR.dl0.position.y + 0.3), an(KR.dl0), 1); label('Flight path', '', FARB.prop, spitzeP(KR.v), an(KR.v), 1);
function schilder() {
  const c = CN; if (trio()) { if (S.scheibe) for (const [id] of REIHE) setLabel(LBT[id], HD[id].kurz, Math.round(HD[id].m / scheibe1(HD[id])) + ' kg/m²'); else for (const [id] of REIHE) setLabel(LBT[id], HD[id].kurz, S.kt > HD[id].vne ? 'stops at ' + HD[id].vne + ' kt' : Math.round(ktOf(id)) + ' kt'); return; }
  setLabel(LBK.r0, S.id === 'tilt' ? 'Rotor thrust' : 'Rotor thrust', kn(c.T) + (S.id === 'tilt' ? ' from both rotors' : '')); setLabel(LBK.w0, 'Wing lift', kn(c.L || 0) + ', ' + Math.round((c.share || 0) * 100) + '%'); setLabel(LBK.g, 'Weight', kn(c.W)); setLabel(LBK.d, 'Drag', kn(c.D || 0)); const pr = F => F < 0 ? 'reversed, ' + f1(-F / 1000) + ' kN back' : f1(F / 1000) + ' kN forward'; if (S.id === 'comp') { setLabel(LBK.p1, 'Left propeller', pr(c.TL)); setLabel(LBK.p0, 'Right propeller', pr(c.TR)); }
  if (S.lay) setLabel(LBK.dl, 'Download', 'about ' + fmt(rund(KR.dl0.userData.F * 2 / G, 10)) + ' kg'); if (S.spitze && S.id !== 'tilt') { const t = tipsJ(); setLabel(LBA, 'Advancing tip', `${Math.round(t.adv)} m/s, Mach ${t.M.toFixed(2)}`); setLabel(LBR, 'Retreating tip', `${Math.round(t.ret)} m/s`); }
}
const LBT = {}; for (const [id] of REIHE) LBT[id] = label(HD[id].kurz, '', { heli: '#2f8bff', comp: '#22c065', tilt: '#ff8a1f' }[id], () => { flz(id).ROOT.getWorldPosition(WP); WP.y += id === 'tilt' ? 7.4 : id === 'comp' ? 5.6 : 4.8; return WP; }, trio, 0);
const LBA = label('Advancing tip', '', '#ff8a1f', () => WP.copy(TP[0].position), () => TP[0].visible, 1), LBR = label('Retreating tip', '', '#2f8bff', () => WP.copy(TP[1].position), () => TP[1].visible, 1);
label('Stalled area', 'too slow, too much angle', '#e0364b', () => { const s = 1; return WP.copy(NAB[0]).add(_w1.set(0, 0.2, -s * HD.heli.R * 0.62)); }, () => ABR.visible && S.kt > 135, 2);
const nurT = () => S.id === 'tilt' && disc(), schl = (n, sm, x, y, z, show, c, pr) => label(n, sm, c || '#8c9cab', () => amFz(S.id, x, y, z, WP), show, pr || 3);
schl('Proprotor', 'propeller and rotor in one', 0, 5.4, 5, () => S.teile && nurT() && nacJ() > 60, FARB.rotor, 1); schl('Nacelle', 'tilts with engine and rotor', 0, 2.0, 5.6, () => S.teile && nurT(), FARB.prop, 2); schl('Flaperons', 'flap and aileron in one', -0.9, 2.9, -2.8, () => (S.teile || S.lay) && nurT(), FARB.wing, 2); schl('Elevator', '', -7.3, 4.7, 0, () => (S.teile || (S.ctl === 'pitch' && nacJ() < 45)) && nurT(), '#8c9cab', 4);
schl('Main rotor', '', 1.5, 4.7, 3, () => S.teile && S.id === 'comp', FARB.rotor, 1); schl('Joined wing', 'two wings meet at the propeller', 0.9, 2.6, 2.4, () => S.teile && S.id === 'comp', FARB.wing, 2); schl('Pusher propeller', '', -0.5, 2.3, 4.4, () => S.teile && S.id === 'comp', FARB.prop, 1); schl('No tail rotor', 'fins with rudders', -7.6, 3.2, 1.9, () => S.teile && S.id === 'comp', '#8c9cab', 3);
schl('Interconnect shaft', 'links both rotors', 0, 3.0, 2.2, () => S.glas && nurT(), '#f08a1a', 1); schl('Engine off', '', -1.0, 2.2, 5, () => S.glas && nurT() && S.out > 0, '#e0364b', 0); label('Engine running', '', '#2fae5b', () => amFz('tilt', 0, 2.2, -5, WP), () => S.glas && nurT() && S.out < 2, 1);
label('Counter-clockwise', 'right rotor from above', FARB.dreh, () => WP.copy(NAB[0]).addScaledVector(ACH[0], 0.9), () => BO[0].visible && S.id === 'tilt', 1); label('Clockwise', 'left rotor from above', FARB.dreh, () => WP.copy(NAB[1]).addScaledVector(ACH[1], 0.9), () => BO[1].visible, 1); label('Rotor turns clockwise', '', FARB.dreh, () => WP.copy(NAB[0]).add(_w1.set(0, 0.8, 0)), () => BO[0].visible && S.id === 'comp', 1); label('Torque on the fuselage', '', FARB.drag, () => amFz('comp', 2.6, 0.4, 1.8, WP), () => BO[2].visible, 1);
label('Blades hit the ground', '', '#e0364b', () => WP.copy(NAB[0]).setY(0.6), () => !!S.gnd && NAB[0].y - HD.tilt.R * Math.sqrt(1 - ACH[0].y * ACH[0].y) < 0, 0);
label('Vortex ring', 'thrust is gone here', '#ff6a00', () => WP.copy(NAB[0]).add(_w1.set(0, 0.6, 1)), () => VR !== null && VR.I > 0.5, 0); label('Normal thrust', '', AIRC.down, () => WP.copy(NAB[1]).add(_w1.set(0, 0.6, -1)), () => VR !== null && VR.I > 0.5, 1);
label('Blade root', 'steep', '#ffd23f', () => bladeP(0.25), () => S.dreiB, 1); label('Blade tip', 'flat', '#ffd23f', () => bladeP(0.97), () => S.dreiB, 1);
function bladeP(r) { const b = flz('tilt').rot[0].bl[0]; return b.localToWorld(WP.set(0, r * HD.tilt.R, 0)); }
