/* A109S, Teil 55: Pfeile und Luftströmung im 3D-Bild (S.ovr): speed (Anströmung der Blätter), pitch (Einstellwinkel über dem Umlauf), torque (Drehmoment und
   Heckrotor), wash (Abwind), fan (Luft durch den Heckrotor), auto (Autorotation: Luft von unten, Bereiche der Rotorscheibe). */
const OVR = new T.Group(), OV = {}; root.add(OVR);
const ovMat = (c, o) => new T.MeshBasicMaterial({ color: lin(c), toneMapped: false, transparent: true, opacity: o == null ? 0.95 : o, side: T.DoubleSide, depthWrite: o == null });
function arrow(col, r) { const g = new T.Group(), m = ovMat(col), s = mesh(new T.CylinderGeometry(r, r, 1, 10), m), h = mesh(new T.ConeGeometry(r * 2.8, r * 7, 14), m); g.add(s); g.add(h); g.set = (a, d, len) => { g.visible = len > 0.03; const L = Math.max(0.001, len - r * 7); g.position.copy(a); g.quaternion.setFromUnitVectors(_Y, d); s.scale.y = L; s.position.y = L / 2; h.position.y = L + Math.min(len, r * 7) / 2; }; g.mat = m; return g; }
/* Bogenpfeil um die Hochachse: von a0 aus um da (Vorzeichen = Drehsinn, + gegen den Uhrzeigersinn von oben) */
function arcArrow(col, R, y, r) {
  const m = ovMat(col), g = new T.Group(), tb = new T.Mesh(new T.BufferGeometry(), m), h = mesh(new T.ConeGeometry(r * 2.8, r * 7, 14), m); g.add(tb); g.add(h); let last = 1e9;
  g.set = (a0, da) => { g.visible = Math.abs(da) > 0.05; if (Math.abs(da - last) < 0.02) return; last = da; const P = [], q = a => V(R * Math.cos(a), y, -R * Math.sin(a)), n = 40; for (let i = 0; i <= n; i++) P.push(q(a0 + da * i / n)); tb.geometry.dispose(); tb.geometry = sweep(P, r, 8); const e = a0 + da, s = Math.sign(da), d = V(-Math.sin(e) * s, 0, -Math.cos(e) * s); h.position.copy(q(e)).addScaledVector(d, r * 3); h.quaternion.setFromUnitVectors(_Y, d); }; return g;
}
(function () {
  const mk = k => { const g = new T.Group(); OV[k] = g; g.visible = false; OVR.add(g); return g; };
  const sp = mk('speed'); sp.ar = []; for (let i = 0; i < 16; i++) { const a = arrow('#ffffff', 0.035); a.a = i / 16 * TAU; sp.ar.push(a); sp.add(a); }
  sp.rev = mesh(new T.CircleGeometry(1, 48).rotateX(-PI / 2), ovMat('#b04ae8', 0.45), 0, HUB.y + 0.12, 0); sp.add(sp.rev);
  const pi = mk('pitch'); pi.b = []; for (let i = 0; i < 36; i++) { const a = i / 36 * TAU, m = mesh(new T.BoxGeometry(0.05, 1, 0.09), ovMat('#ffffff'), 1.22 * Math.cos(a), 0, -1.22 * Math.sin(a)); m.rotation.y = a; m.a = a; pi.b.push(m); pi.add(m); }
  const tq = mk('torque'); tq.rot = arcArrow(SYS.drive, 1.9, HUB.y + 0.45, 0.045); tq.rea = arcArrow('#ff6a4a', 2.7, 2.45, 0.06); tq.fan = arrow('#5fc6ff', 0.06); [tq.rot, tq.rea, tq.fan].forEach(o => tq.add(o));
  const au = mk('auto'); [[0.10, 0.25, '#9aa3ad'], [0.25, 0.70, '#3fcf7a'], [0.70, 1, '#ff6a4a']].forEach(q => { const m = mesh(new T.RingGeometry(q[0] * ROT.R, q[1] * ROT.R, 72).rotateX(-PI / 2), ovMat(q[2], 0.3), 0, HUB.y + 0.1, 0); m.renderOrder = 3; au.add(m); });
  mk('wash'); mk('fan');
  OVR.traverse(o => { o.raycast = function () {}; });
  /* Luft durch die Rotorscheibe: nach unten im Schwebeflug, mit Bodennähe nach aussen; in der Autorotation von unten nach oben */
  const pow = () => E.lift > 0.25 && (E.e[0].run || E.e[1].run);
  for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) {
    const a = (i + j * 0.5) / 12 * TAU, r = j ? 4.7 : 2.9, c = Math.cos(a), s = Math.sin(a), P = (R, y) => V(R * c, y, R * s);
    flow(rline([P(r * 1.12, 5.9), P(r, 3.4), P(r * 0.86, 1.6), P(r * 0.98, 0.25), P(r * 1.35 + 1.4, 0.12), P(r * 1.35 + 3.4, 0.3)], 0.7, 5), { col: '#8fdcff', v: 3.4, size: 0.018, gap: 0.75, on: () => S.ovr === 'wash' && pow(), rate: () => 0.4 + 0.6 * E.lift });
    if (!(i % 2)) flow([P(r * 1.1, 6), P(r, 3.6), P(r * 0.9, 1.8), P(r * 0.86, -1.5)], { col: '#8fdcff', v: 3.4, size: 0.02, gap: 0.62, on: () => S.ovr === 'auto' && E.fly && pow() });
    if (!(i % 2)) flow([P(r * 0.92, 0.2), P(r * 0.96, 2.6), P(r, 3.6), P(r * 1.1, 6)], { col: '#7dffb0', v: 3.6, size: 0.022, gap: 0.55, on: () => S.ovr === 'auto' && E.fly && !pow(), rate: () => clamp(-E.vs / 10, 0, 1.4) });
  }
  for (let i = 0; i < 14; i++) for (let j = 0; j < 2; j++) { const a = i / 14 * TAU + j * 0.2, r = j ? 0.82 : 0.52, P = (R, z) => V(FAN.x + R * Math.cos(a), FAN.y + R * Math.sin(a), z + FAN.z);
    const go = d => () => (S.ovr === 'fan' || S.ovr === 'torque') && E.nr > 30 && E.fan * d > 0.03, pts = [P(r * 1.35, 1.1), P(r * 1.1, 0.4), P(r, 0), P(r * 0.92, -0.4), P(r * 0.88, -1.8)];       // Schub des Hecks nach rechts: die Luft geht nach links
    flow(rline(pts, 0.2), { col: '#8fdcff', v: 1.6, size: 0.011, gap: 0.22, on: go(1), rate: () => 0.3 + E.fan }); if (!(i % 2)) flow(rline(pts.slice().reverse(), 0.2), { col: '#ffc98a', v: 1.2, size: 0.011, gap: 0.26, on: go(-1) }); }
})();
const _o = V(0, 0, 0), _d = V(0, 0, 0), _c1 = lin('#0f9bf0'), _c2 = lin('#ff7a12');
function updateOvr() {
  for (const k in OV) OV[k].visible = S.ovr === k && (k !== 'auto' || (E.fly && !E.e[0].run && !E.e[1].run));
  if (S.ovr === 'speed') { OV.speed.ar.forEach(a => { const v = bladeSpeed(ROT.R, a.a / D2R - 180, E.ias), r = ROT.R * 0.98; _o.set(r * Math.cos(a.a), HUB.y + 0.32, -r * Math.sin(a.a)); _d.set(-Math.sin(a.a), 0, -Math.cos(a.a)); a.set(_o, _d, v / 217 * 1.55); a.mat.color.copy(_c2).lerp(_c1, clamp((v - 170) / 95, 0, 1)); }); const d = reverseD(E.ias) / 2, m = OV.speed.rev; m.visible = d > 0.1; m.scale.setScalar(Math.max(d, 0.01)); m.position.z = -d; }
  if (S.ovr === 'pitch') OV.pitch.b.forEach(m => { const p = 3 + 13 * E.coll + 1.6 * 6 * (E.cycX * Math.sin(m.a) + E.cycY * Math.cos(m.a)), h = clamp(p * 0.034, 0.02, 1.2); m.scale.y = h; m.position.y = HUB.y + 0.3 + h / 2; m.material.color.copy(_c1).lerp(_c2, clamp(p / 18, 0, 1)); });
  if (S.ovr === 'torque') { OV.torque.rot.set(0.6, E.nr > 5 ? 1.5 : 0); OV.torque.rea.set(2.2, -clamp(E.mq * 1.6, 0, 2.6)); const f = (E.fan * 2) * Math.pow(E.nr / 100, 2); OV.torque.fan.set(V(FAN.x, FAN.y, 0.18), V(0, 0, 1), clamp(f * 1.7, 0, 3)); }
}
