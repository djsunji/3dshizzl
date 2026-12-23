/* CH-47F, Teil 55: Pfeile und Luftströmung im 3D-Bild (S.ovr): speed (Anströmung der Blattspitzen beider Rotoren), torque (Drehsinn und Drehmomente, die sich aufheben),
   overlap (Bereich, durch den beide Rotoren laufen), lift (Neigung und Auftrieb jedes Rotors, Gewicht), wash (Abwind), auto (Autorotation: Luft von unten, Bereiche der Scheiben). */
const OVR = new T.Group(), OV = {}; root.add(OVR);
const ovMat = (c, o) => new T.MeshBasicMaterial({ color: lin(c), toneMapped: false, transparent: true, opacity: o == null ? 0.95 : o, side: T.DoubleSide, depthWrite: o == null });
function arrow(col, r) { const g = new T.Group(), m = ovMat(col), s = mesh(new T.CylinderGeometry(r, r, 1, 10), m), h = mesh(new T.ConeGeometry(r * 2.8, r * 7, 14), m); s.userData.keep = h.userData.keep = true; g.add(s); g.add(h); g.set = (a, d, len) => { g.visible = len > 0.03; const L = Math.max(0.001, len - r * 7); g.position.copy(a); g.quaternion.setFromUnitVectors(_Y, d); s.scale.y = L; s.position.y = L / 2; h.position.y = L + Math.min(len, r * 7) / 2; }; g.mat = m; return g; }
/* Bogenpfeil um die Hochachse: von a0 aus um da (Vorzeichen = Drehsinn, + gegen den Uhrzeigersinn von oben) */
function arcArrow(col, R, y, r) {
  const m = ovMat(col), g = new T.Group(), tb = new T.Mesh(new T.BufferGeometry(), m), h = mesh(new T.ConeGeometry(r * 2.8, r * 7, 14), m); tb.userData.keep = h.userData.keep = true; g.add(tb); g.add(h); let last = 1e9;
  g.set = (a0, da) => { g.visible = Math.abs(da) > 0.05; if (Math.abs(da - last) < 0.02) return; last = da; const P = [], q = a => V(R * Math.cos(a), y, -R * Math.sin(a)), n = 40; for (let i = 0; i <= n; i++) P.push(q(a0 + da * i / n)); tb.geometry.dispose(); tb.geometry = sweep(P, r, 8); const e = a0 + da, s = Math.sign(da), d = V(-Math.sin(e) * s, 0, -Math.cos(e) * s); h.position.copy(q(e)).addScaledVector(d, r * 3); h.quaternion.setFromUnitVectors(_Y, d); }; return g;
}
/* je Rotor eine Gruppe am Mast: geneigt wie die Rotorwelle, hinten gespiegelt */
const OVM = {}; ['speed', 'torque', 'lift', 'auto'].forEach(k => { OVM[k] = MASTS.map(m => { const g = new T.Group(); g.visible = false; m.add(g); return g; }); });
(function () {
  const mk = k => { const g = new T.Group(); OV[k] = g; g.visible = false; OVR.add(g); return g; };
  OVM.speed.forEach(g => { g.ar = []; for (let i = 0; i < 12; i++) { const a = arrow('#ffffff', 0.075); a.a = i / 12 * TAU; g.ar.push(a); g.add(a); } g.rev = mesh(new T.CircleGeometry(1, 48).rotateX(-PI / 2), ovMat('#b04ae8', 0.5), 0, 0.30, 0); g.add(g.rev); });
  OVM.torque.forEach(g => { g.rot = arcArrow(SYS.drive, 4.6, 0.75, 0.10); g.rea = arcArrow('#ff5b4a', 3.0, 1.9, 0.13); g.add(g.rot); g.add(g.rea); });
  OVM.lift.forEach(g => { const d = new T.Group(); d.add(mesh(new T.CircleGeometry(ROT.R * 0.98, 72).rotateX(-PI / 2), ovMat('#5fb8ff', 0.20), 0, 0.12, 0)); d.add(mesh(new T.TorusGeometry(ROT.R * 0.98, 0.045, 8, 96).rotateX(PI / 2), ovMat('#8fd0ff'), 0, 0.12, 0)); g.add(d); g.d = d; g.up = arrow('#3fcf7a', 0.14); d.add(g.up); });
  OVM.auto.forEach(g => { [[0.10, 0.25, '#9aa3ad'], [0.25, 0.70, '#3fcf7a'], [0.70, 1, '#ff6a4a']].forEach(q => { const m = mesh(new T.RingGeometry(q[0] * ROT.R, q[1] * ROT.R, 72).rotateX(-PI / 2), ovMat(q[2], 0.3), 0, 0.1, 0); m.renderOrder = 3; g.add(m); }); });
  const li = mk('lift'); li.w = arrow('#ffc531', 0.14); li.add(li.w);
  /* Überdeckung: Linse aus den beiden Kreisen, dazu die Kreise selbst */
  const ol = mk('overlap'), R = ROT.R, xf = HUBF.x, xa = HUBA.x, h = (xf - xa) / 2, mx = (xf + xa) / 2, w = Math.acos(h / R), sh = new T.Shape(), n = 40, yM = 5.05;
  for (let i = 0; i <= n; i++) { const a = PI - w + 2 * w * i / n, X = xf + R * Math.cos(a), Z = R * Math.sin(a); if (i) sh.lineTo(X, Z); else sh.moveTo(X, Z); } for (let i = 0; i <= n; i++) { const a = -w + 2 * w * i / n; sh.lineTo(xa + R * Math.cos(a), R * Math.sin(a)); }
  const lens = mesh(new T.ShapeGeometry(sh).rotateX(PI / 2), ovMat('#ff9a2e', 0.42), 0, yM, 0); lens.renderOrder = 3; ol.add(lens); ol.mx = mx;
  [[xf, '#8fd0ff'], [xa, '#ffc98a']].forEach(q => ol.add(mesh(new T.TorusGeometry(R, 0.05, 8, 110).rotateX(PI / 2), ovMat(q[1]), q[0], yM, 0)));
  [OVR].concat(...Object.keys(OVM).map(k => OVM[k])).forEach(g => g.traverse(o => { o.raycast = function () {}; }));
  /* Luft durch die Rotoren: im Schwebeflug nach unten und am Boden nach aussen (drei Höhen über dem Platz), in der Autorotation von unten nach oben */
  const pow = () => E.lift > 0.25 && (E.e[0].run || E.e[1].run), band = [[-1, 1, 0], [1, 3.4, -1.9], [3.4, 99, -6]];
  [[xf, HUBF.y, 1], [xa, HUBA.y, -1]].forEach(q => { for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) {
    const a = (i + j * 0.5) / 12 * TAU, r = j ? 7.6 : 4.8, c = Math.cos(a) * q[2], s = Math.sin(a), P = (k, y) => V(q[0] + k * c, y, k * s), in0 = c < -0.35;       // zur Mitte hin träfe die Luft den anderen Rotor
    if (!in0) band.forEach(b => { const g = b[2]; flow(rline([P(r * 1.12, q[1] + 3.4), P(r, q[1]), P(r * 0.86, lerp(q[1], g, 0.5)), P(r * 0.96, g + 0.5), P(r * 1.25 + 1.4, g + 0.18), P(r * 1.25 + 5, g + 0.45)], 0.9, 5), { col: '#8fdcff', v: 5.2, size: 0.024, gap: 1.15, on: () => S.ovr === 'wash' && pow() && !E.fly && E.h > b[0] && E.h <= b[1], rate: () => 0.4 + 0.6 * E.lift }); });
    if (i % 2 || in0) continue;
    flow([P(r * 1.1, q[1] + 3.2), P(r, q[1]), P(r * 0.9, q[1] - 2.4), P(r * 0.86, q[1] - 6)], { col: '#8fdcff', v: 3.8, size: 0.022, gap: 0.8, on: () => (S.ovr === 'auto' || S.ovr === 'wash') && E.fly && pow() });
    flow([P(r * 0.92, q[1] - 4.6), P(r * 0.96, q[1] - 1.6), P(r, q[1]), P(r * 1.1, q[1] + 3.4)], { col: '#7dffb0', v: 4.2, size: 0.026, gap: 0.7, on: () => S.ovr === 'auto' && E.fly && !pow(), rate: () => clamp(-E.vs / 10, 0, 1.4) });
  } });
})();
const _o = V(0, 0, 0), _d = V(0, 0, 0), _c1 = lin('#0f9bf0'), _c2 = lin('#ff7a12');
function updateOvr() {
  for (const k in OV) OV[k].visible = S.ovr === k; for (const k in OVM) OVM[k].forEach(g => { g.visible = S.ovr === k && (k !== 'auto' || (E.fly && !E.e[0].run && !E.e[1].run)); });
  if (S.ovr === 'speed') OVM.speed.forEach(g => { g.ar.forEach(a => { const v = bladeSpeed(ROT.R, a.a / D2R - 180, E.ias, E.nr), r = ROT.R * 0.98; _o.set(r * Math.cos(a.a), 0.45, -r * Math.sin(a.a)); _d.set(-Math.sin(a.a), 0, -Math.cos(a.a)); a.set(_o, _d, v / 215 * 2.9); a.mat.color.copy(_c2).lerp(_c1, clamp((v - 150) / 130, 0, 1)); }); const d = reverseD(E.ias) / 2; g.rev.visible = d > 0.1; g.rev.scale.setScalar(Math.max(d, 0.01)); g.rev.position.z = -d; });
  if (S.ovr === 'torque') OVM.torque.forEach(g => { g.rot.set(-0.9, E.nr > 5 ? 4.2 : 0); g.rea.set(2.6, -clamp(E.mq * 2.8, 0, 4.8)); });
  if (S.ovr === 'lift') { const m = mix(E), q = share(E); OVM.lift.forEach((g, i) => { const l = i ? -m.la : m.lf; g.d.rotation.set(l * 14 * D2R, 0, -m.fwd * 9 * D2R); g.up.set(_o.set(0, 0.2, 0), _Y, E.nr > 40 ? 7.2 * E.lift * (i ? 1 - q : q) : 0); }); OV.lift.w.set(_o.set((q - 0.5) * 2 * 5.97, 1.9, 1.95), _d.set(0, -1, 0), E.h > 0.3 || E.fly ? 3.4 : 0); }
}
