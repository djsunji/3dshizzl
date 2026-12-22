// Zeichen im Bild: Drehmoment als Bogen, Schub am Heck, Schlitze, Flosse, Rotorschub mit Neigung, Druck um den Ausleger, Schilder.
const flach = c => new T.MeshBasicMaterial({ color: lin(c), toneMapped: false, depthTest: false, transparent: true });
const KR = group(scene), PF = {}; for (const [k, c, r] of [['tail', '#ffb400', 0.075], ['slot', '#ff7a1a', 0.075], ['fin', '#22b573', 0.06], ['thr', '#2f8bff', 0.075], ['wt', '#e0364b', 0.075]]) { const a = arrow(c, r); PF[k] = a; KR.add(a); const m = flach(c); a.traverse(o => { if (o.material) o.material = m; o.renderOrder = 8; o.raycast = () => {}; }); a.tip = V(0, 0, 0); }
// Bogenpfeile um die Hochachse: Drehsinn des Rotors und Rückwirkung auf den Rumpf
function bogen(c, R, r) { const g = group(KR), m = flach(c), k = new T.Mesh(new T.ConeGeometry(r * 2.8, r * 7, 16), m); let L = null, l0 = 0; g.add(k); k.renderOrder = 8; k.raycast = () => {}; g.set = (a) => { const s = Math.sign(a) || 1, A = Math.abs(a); if (Math.abs(A - l0) > 0.03 || !L) { l0 = A; if (L) { L.geometry.dispose(); g.remove(L); } const geo = new T.TorusGeometry(R, r, 8, 60, A); geo.rotateX(-PI / 2); L = new T.Mesh(geo, m); L.renderOrder = 8; L.raycast = () => {}; g.add(L); } g.scale.z = s; k.position.set(Math.cos(A) * R, 0, -Math.sin(A) * R); const t = V(-Math.sin(A), 0, -Math.cos(A)); k.quaternion.setFromUnitVectors(V(0, 1, 0), t); k.position.addScaledVector(t, r * 3); g.A = a; }; g.R = R; return g; }
const BR = bogen('#8fb7ff', 1.5, 0.045), BQ = bogen('#ff3d57', 1.85, 0.06);
const _z1 = V(0, 0, 0), _z2 = V(0, 0, 0), _z3 = V(0, 0, 0);
const kraefteDa = () => S.force && !S.fleet && S.view !== 'inside';
function kraftStep() {
  KR.visible = kraefteDa(); if (!KR.visible) return; const s = S.st, D = HDAT[S.k], H = H_(), Tr = bezug(S.k, RHO0), sc = (S.view === 'tail' ? 1.15 : 2.6) / Tr * lerp(1, 1.9, sstep(8, 35, s.V)), dick = S.view === 'tail' ? 0.5 : 1, d = H.dir, sl = S.view === 'slice';
  const pf = (k, p, f, dir) => { const L = Math.min(3, Math.abs(f) * sc), a = PF[k]; a.visible = L > 0.12; if (!a.visible) return; bodyDir(0, 0, Math.sign(f) * (dir || 1), _z2); a.set(p, _z2, L); a.scale.set(dick, 1, dick); a.tip.copy(p).addScaledVector(_z2, L); };
  if (sl) { for (const k in PF) PF[k].visible = false; BR.visible = BQ.visible = false; const L = S.slots ? 0.62 : 0; PF.slot.visible = L > 0; if (L) { const p = bodyPt([SX, MDG.boom.y, 0], _z1); bodyDir(0, 0, 1, _z2); p.addScaledVector(_z2, 0.62); PF.slot.set(p, _z2, L); PF.slot.scale.set(0.45, 1, 0.45); PF.slot.tip.copy(p).addScaledVector(_z2, L); } return; } for (const k in PF) PF[k].scale.set(1, 1, 1);
  pf('tail', bodyPt(D.tr, _z1), s.dev * d); pf('fin', bodyPt(D.fin, _z1), s.fin * d + sstep(0.08, 0.2, Math.abs(s.beta || 0)) * 0.5 * rhoNow() * s.V * s.V * H.Sb * Math.sin(s.beta || 0)); pf('slot', bodyPt([SX, MDG.boom.y, 0], _z1), S.k === 'md520' ? s.slot * H.lt / H.lb * 0.8 : 0);
  // Drehsinn und Drehmoment
  const c = hubP(_z1), nahD = S.view === 'tail'; BR.visible = S.drill && !nahD; BQ.visible = S.drill && !nahD && s.Q > 200; BR.position.copy(c).add(_z3.set(0, 0.55, 0)); BQ.position.copy(c).add(_z3.set(0, 0.25, 0)); BR.set(d * 2.2); BR.rotation.y = 0.9; const q = s.Q / (Tr * H.lt); if (BQ.visible) BQ.set(-d * clamp(q * 2.4, 0.25, 4.6)); BQ.rotation.y = -s.psi;
  // Rotorschub, Gewicht: nur wenn die Hängelage Thema ist
  const hg = S.hang; PF.thr.visible = PF.wt.visible = !!hg; if (hg) { const L = 2.5, n = _z2.set(0, Math.cos(s.b), Math.sin(s.b)); hubP(_z1); PF.thr.set(_z1, n, L); PF.thr.tip.copy(_z1).addScaledVector(n, L); const g = bodyPt([0, H.cg, 0], _z3); PF.wt.set(g, _z2.set(0, -1, 0), 2.0); PF.wt.tip.copy(g).add(_z2.set(0, -2.0, 0)); }
}
/* ---------- Schnitt durch den Ausleger: dunkle Scheibe dahinter, Ring mit Schlitzen, Druckverteilung ---------- */
const SCH = group(scene); let CPM = null, cpKey = '';
(() => {
  const hg = new T.Mesh(new T.CircleGeometry(3.4, 64), new T.ShaderMaterial({ uniforms: {}, vertexShader: 'varying vec2 vU; void main(){ vU = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 vU; void main(){ float r = length(vU); gl_FragColor = vec4(0.045, 0.085, 0.17, 0.88 * (1.0 - smoothstep(0.72, 1.0, r))); }', transparent: true, depthWrite: false, side: T.DoubleSide })); hg.rotation.y = -PI / 2; hg.position.x = 0.05; hg.renderOrder = 4; hg.raycast = () => {}; SCH.add(hg);
  const r1 = mdBr(SX), r0 = r1 - 0.026, mr = new T.MeshBasicMaterial({ color: lin('#f3f6fa'), side: T.DoubleSide, toneMapped: false }), seg = (a, b) => { const g = new T.RingGeometry(r0, r1, 48, 1, a, b - a); const m = new T.Mesh(g, mr); m.rotation.y = -PI / 2; m.renderOrder = 7; m.raycast = () => {}; m.position.x = -0.004; SCH.add(m); };
  // Winkel vom Scheitel nach rechts w → RingGeometry-Winkel in der Ansicht von hinten: 90° − w
  const w = MDG.slots.map(a => a * DEG), L = 0.05; seg(PI / 2 - w[0] + L, PI / 2 - w[1] + TAU - L); seg(PI / 2 - w[1] + L, PI / 2 - w[0] - L);
})();
const cpAt = (w, on) => { let a = ((w + 540) % 360) - 180; const cl = on ? CLMAX : 0, v = 2 * Math.sin(a * DEG) + cl / TAU; if (!on) return Math.abs(a) > 92 ? -1.0 : clamp(1 - v * v, -1.35, 1); if (a < -115) return -0.7; return Math.max(-5.2, 1 - v * v); };
function cpStep() {
  SCH.visible = S.view === 'slice' && S.k === 'md520'; if (!SCH.visible) return; bodyPt([SX, MDG.boom.y, 0], SCH.position); SCH.quaternion.copy(HELIS.md520.kipp.quaternion); const key = String(S.slots); if (key === cpKey) return; cpKey = key; if (CPM) { SCH.remove(CPM); CPM.geometry.dispose(); }
  const P = [], C = [], I = [], r = mdBr(SX) + 0.012, cs = new T.Color('#35c4ff'), cd = new T.Color('#ff5a6a'); for (let i = 0; i <= 120; i++) { const w = i * 3, cp = cpAt(w, S.slots), L = 0.012 + 0.052 * Math.abs(cp), c = cp < 0 ? cs : cd; for (const [q, al] of [[r, 0.95], [r + L, 0.35]]) { P.push(-0.006, Math.cos(w * DEG) * q, Math.sin(w * DEG) * q); C.push(c.r, c.g, c.b, al); } if (i < 120) { const a = i * 2; I.push(a, a + 1, a + 3, a, a + 3, a + 2); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 4)); g.setIndex(I); CPM = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false })); CPM.renderOrder = 6; CPM.raycast = () => {}; SCH.add(CPM);
}
/* ---------- Schilder ---------- */
const _t9 = V(0, 0, 0), tipO = k => S.view === 'top' ? _t9.copy(PF[k].tip).add(_t8.set(k === 'slot' || k === 'thr' || (k === 'tail') === (HDAT[S.k].fin[0] < HDAT[S.k].tr[0]) ? 0.35 : -1.0, 0, k === 'thr' ? 0 : 0.7 * (mir() ? -1 : 1))) : _t9.copy(PF[k].tip).add(_t8.set(0, S.view === 'slice' || S.view === 'tail' ? 0.09 : 0.28, 0)), _t8 = V(0, 0, 0);
const bp = (...a) => () => bodyPt(a, V(0, 0, 0)), ausser = () => !S.fleet;
label('Rotor turns', '', '#8fb7ff', () => BR.localToWorld(V(Math.cos(1.1) * 1.5, 0, -Math.sin(1.1) * 1.5)), () => KR.visible && BR.visible, 4);
label('Torque reaction', '', '#ff3d57', () => BQ.localToWorld(V(Math.cos(Math.abs(BQ.A) / 2 || 0) * 1.85, 0, -Math.sin(Math.abs(BQ.A) / 2 || 0) * 1.85)), () => KR.visible && BQ.visible, 2);
label('Tail thrust', '', '#ffb400', () => tipO('tail'), () => KR.visible && PF.tail.visible, 1);
label('Boom force', '', '#ff7a1a', () => tipO('slot'), () => KR.visible && PF.slot.visible, 1);
label('Fin force', '', '#22b573', () => tipO('fin'), () => KR.visible && PF.fin.visible, 2);
label('Rotor thrust', '', '#2f8bff', () => tipO('thr'), () => KR.visible && PF.thr.visible, 2);
label('Weight', '', '#e0364b', () => PF.wt.tip.clone().add(V(0, 0.25, 0)), () => KR.visible && PF.wt.visible, 3);
label('Tail rotor', '', '#ffb400', () => bodyPt(HDAT[S.k].tr, V(0, 0, 0)).add(V(0, S.view === 'inside' ? 0.42 : 0.8, 0)), () => ausser() && H_().kind === 'open' && nah(), 3);
label('Pitch slider', '', '#c9a24a', bp(-5.87, 1.93, -0.21), () => ausser() && S.k === 'r44' && S.view === 'inside', 2);
label('Teeter hinge', '', '#9fb2c8', bp(-5.87, 1.98, -0.34), () => ausser() && S.k === 'r44' && S.view === 'inside', 3);
label('Fan blades', '', '#cfd8e3', bp(-6.97, 2.78, 0.05), () => S.k === 'h145' && nah(), 3);
label('Stator', '', '#e0364b', bp(-6.62, 2.40, -0.1), () => S.k === 'h145' && S.stat && nah(), 3);
label('Duct lip', '', '#ff3d57', bp(-6.36, 2.42, 0.17), () => S.k === 'h145' && nah(), 2);
label('Gearbox', '', '#a4a893', bp(-6.97, 2.40, -0.18), () => S.k === 'h145' && S.view === 'inside', 4);
label('Air intake', '', '#ffb020', bp(-1.12, 2.12, 0), () => S.k === 'md520' && S.view === 'inside', 3);
label('Fan', '', '#ffb020', bp(MDG.fan.x, 1.95, 0), () => S.k === 'md520' && S.view === 'inside', 2);
label('Slots', '', '#ff7a1a', bp(-3.4, 1.80, 0.27), () => S.k === 'md520' && ['inside', 'tail'].includes(S.view), 2);
label('Rotating nozzle', '', '#ffb400', bp(-5.12, 1.92, 0), () => S.k === 'md520' && ['inside', 'tail'].includes(S.view), 2);
label('Vertical stabiliser', '', '#22b573', bp(-4.6, 2.62, 1.01), () => S.k === 'md520' && ['tail', 'inside'].includes(S.view), 4);
label('Upper slot', '', '#ffb020', bp(SX, 1.76, 0.29), () => S.view === 'slice', 3);
label('Lower slot', '', '#ffb020', bp(SX, 1.44, 0.19), () => S.view === 'slice', 3);
label('Low pressure', '', '#35c4ff', () => bodyPt(S.slots ? [SX, 2.02, 0.42] : [SX, 1.12, 0], V(0, 0, 0)), () => S.view === 'slice', 2);
label('Downwash', '', '#1f6fff', () => bodyPt([SX, 2.55, -0.7], V(0, 0, 0)), () => S.view === 'slice', 3);
label('Air leaves to the left', '', '#dfe9f7', () => bodyPt([SX, 0.95, -0.75], V(0, 0, 0)), () => S.view === 'slice' && S.slots, 3);
for (const [k, n, i] of [['r44', 'Tail rotor · Robinson R44', -1], ['h145', 'Fenestron · Airbus H145', 0], ['md520', 'NOTAR · MD 520N', 1]]) { const o = label(n, '', ['#ffb400', '#ff3d57', '#ff7a1a'][i + 1], () => HELIS[k].M.ROOT.localToWorld(V(...HDAT[k].name)), () => S.fleet && !!HELIS[k], 1); o.d.setAttribute('data-ar-keep', ''); }
