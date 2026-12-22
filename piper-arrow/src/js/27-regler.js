/* Piper Arrow, Teil 27: Propellerregler (constant speed unit) vorn links am Kurbelgehäuse, Ölleitung zur hohlen Kurbelwelle, Bedienzug des blauen Hebels.
   Durchsichtiges Gehäuse: innen Fliehgewichte, Reglerfeder, Steuerschieber und Zahnradpumpe. Lage am Motor und Innenleben vereinfacht. */
const P_GOV = epart('governor', 'prop', { ex: [0.05, 0.05, -0.2] }), P_GOIL = epart('prop-oil', 'prop', { exHide: true }), P_PCAB = epart('prop-control', 'prop', { exHide: true });
const GOV = { fly: [], valve: new T.Group(), spring: null, lever: new T.Group(), rot: new T.Group(), c: V(0.80, 0.045, -0.118) };
(function () {
  const n = exNode(P_GOV.g, P_GOV.ex), g = new T.Group(); n.add(g); g.position.copy(GOV.c);          // eigene Achse: nach links aussen (-z)
  const see = M(0xc9ced4, { roughness: 0.3, metalness: 0.8, transparent: true, opacity: 0.3, depthWrite: false, side: T.DoubleSide });
  g.add(mesh(revolve([[0.026, 0], [0.036, 0], [0.036, 0.035], [0.041, 0.04], [0.041, 0.08], [0.03, 0.092], [0.03, 0.128], [0.02, 0.138]], { axis: 'z', seg: 28, open: true }).rotateY(PI), see));
  g.add(rod(V(0, 0, 0.004), V(0, 0, -0.006), 0.045, MAT.steel, 6));
  /* Zahnradpumpe im Fuss: erhöht den Motoröldruck */
  [[-0.012, 1], [0.012, -1]].forEach(q => { const w = mesh(revolve([[0.003, -0.007], [0.012, -0.007], [0.012, 0.007], [0.003, 0.007]], { axis: 'z', seg: 10, crease: 5 }), MAT.gear, q[0], 0, -0.017); w.userData.keep = true; g.add(w); });
  /* Fliehgewichte auf dem Drehteller: schwenken nach aussen, wenn die Drehzahl steigt */
  GOV.rot.position.z = -0.045; g.add(GOV.rot); GOV.rot.add(rod(V(0, 0, 0.004), V(0, 0, -0.002), 0.03, MAT.steel, 20));
  [1, -1].forEach(s => { const p = new T.Group(); p.position.set(s * 0.017, 0, -0.004); const a = box(0.008, 0.018, 0.026, MAT.brass, s * 0.003, 0, -0.013), b = box(0.016, 0.006, 0.005, MAT.brass, -s * 0.006, 0, -0.002); p.add(a, b); GOV.rot.add(p); GOV.fly.push({ g: p, s: s }); });
  GOV.valve.add(rod(V(0, 0, 0.03), V(0, 0, -0.022), 0.004, MAT.chrome, 10), rod(V(0, 0, 0.012), V(0, 0, 0.004), 0.0075, MAT.s_oil, 12), rod(V(0, 0, 0.032), V(0, 0, 0.025), 0.0075, MAT.s_oil, 12), rod(V(0, 0, -0.022), V(0, 0, -0.026), 0.014, MAT.steel, 14)); GOV.valve.position.z = -0.045; g.add(GOV.valve);
  const coil = []; for (let k = 0; k <= 80; k++) { const a = k / 80 * TAU * 5; coil.push(V(Math.cos(a) * 0.011, Math.sin(a) * 0.011, -k / 80)); }
  const sp = mesh(sweep(coil, 0.0022, 5), MAT.spring); sp.userData.keep = true; g.add(sp); GOV.spring = sp;
  GOV.cap = new T.Group(); GOV.cap.add(rod(V(0, 0, 0), V(0, 0, -0.004), 0.014, MAT.steel, 14), rod(V(0, 0, 0), V(0, 0, -0.05), 0.004, MAT.steel, 8)); g.add(GOV.cap);
  GOV.lever.position.set(0, 0, -0.142); GOV.lever.add(box(0.012, 0.058, 0.005, MAT.s_prop, 0, 0.022, 0), rod(V(0, 0, 0.004), V(0, 0, -0.006), 0.012, MAT.s_prop, 12)); g.add(GOV.lever);
  /* Leitungen: Druck- und Rückweg zur hohlen Kurbelwelle und von dort zum Kolben in der Nabe */
  const F = o => Object.assign({ col: SYS.oil, size: 0.0075, gap: 0.045, v: 0.35, on: () => E.rpm > 30 && Math.abs(E.oilFlow) > 0.05, rate: () => clamp(E.oilFlow * 2.2, -2.2, 2.2) }, o || {});
  const a = GOV.c.clone().add(V(0.03, 0, -0.012)), P = [a, V(0.872, 0.045, -0.135), V(0.885, 0.04, -0.07), V(0.885, 0.004, -0.01), V(0.89, 0, 0)];
  pipe(P_GOIL, P, 0.0065, MAT.s_oil, { rad: 0.025, n: 5, seg: 8, flow: F() });
  pipe(P_GOIL, [V(0.89, 0, 0), V(PROPX + 0.05, 0, 0)], 0.0045, MAT.s_oil, { flow: F() });
  pipe(P_GOIL, [V(0.745, 0.137, -0.082), V(0.79, 0.12, -0.112), V(0.795, 0.08, -0.13)], 0.005, MAT.s_oil, { rad: 0.02, flow: { col: SYS.oil, size: 0.007, gap: 0.05, v: 0.3, on: () => E.rpm > 30 && E.oilP > 5 } });
  pipe(P_PCAB, [V(QUAD.x + 0.05, QUAD.y - 0.05, QUAD.z.prop), V(-0.2, -0.2, -0.05), V(0.02, -0.16, -0.24), V(0.3, -0.24, -0.33), V(0.68, -0.2, -0.36), V(0.80, 0.0, -0.33), V(0.80, 0.092, -0.262)], 0.004, MAT.s_prop, { rad: 0.08 });
})();
/* Regler dem Zustand nachführen: lever 0..1, x Auslenkung -1..1 (positiv = zu schnell), a Drehwinkel */
function setGovernor(lever, x, a) {
  const z = -0.071 - 0.006 * x;                                       // die Fliehgewichte heben den Schieber gegen die Feder
  GOV.fly.forEach(f => { f.g.rotation.y = f.s * (0.12 + 0.42 * x) * -1; }); GOV.valve.position.z = -0.045 - 0.006 * x; GOV.rot.rotation.z = a;
  const top = -0.112 + 0.016 * lever; GOV.cap.position.z = top; GOV.spring.position.z = z; GOV.spring.scale.z = Math.max(z - top, 0.004); GOV.lever.rotation.z = lerp(0.7, -0.7, lever);
}
setGovernor(1, 0, 0);
