// Hydromechanischer Regler: Fliehgewichte gegen eine Feder, dazu das Zumessventil, der Anschlag für die kleinste Menge und der bewegliche
// Anschlag gegen Pumpen, den eine Druckdose mit Ps3 verstellt. Alles in z = 0 aufgeschnitten, Stange auf x = 0, Hub 0.9 = ganz offen.
function makeGov(parent) {
  const g = group(parent), U = { g }, H = 0.9;
  block(g, 'gov', { h: 0.08, mat: CASEB, boxes: [[-2.75, 0.95, 2.75, 5.75, 2.5], [-2.75, -3.95, 2.75, 0.98, 1.5]], cyls: [], bores: [[[0, 1.3], [0, 5.35], 2.15], [[0, 5.2], [0, 6.2], 0.85], [[0, 1.5], [0, -4.4], 0.56], [[-3.2, -1.1], [0, -1.1], 0.38], [[0, -2.4], [3.2, -2.4], 0.42]] });
  for (const x of [-2.1, 2.1]) stand(g, x, -7.6, -3.95, -0.6);
  // Treibstoff: Zulauf links, zugemessen rechts hinaus
  stub(g, [-2.75, -1.1], 180, 1.9, 0.38, FU.hi); seg(g, [-2.75, -1.1], [-0.3, -1.1], 0.38, FU.hi); seg(g, [0.3, -2.4], [2.75, -2.4], 0.42, FU.me); const mid = seg(g, [0, -0.5], [0, -2], 0.56, FU.hi), win = seg(g, [0.3, -2], [0.56, -2], 0.4, FU.me, 0.004); win.visible = false;
  stub(g, [2.75, -2.4], 0, 0.9, 0.34, FU.me); halfRev(g, [[0.34, 0], [0.42, 0], [0.42, 2.75], [0.34, 2.75]], MATS.shaft, [3.98, -2.4], 90); seg(g, [3.98, -2.4], [3.98, 0.35], 0.34, FU.me); seg(g, [3.6, -2.4], [3.98, -2.4], 0.34, FU.me); mesh(new T.SphereGeometry(0.42, 24, 16, Math.PI, Math.PI), MATS.shaft, g, [3.98, -2.4, 0]); mesh(new T.SphereGeometry(0.42, 24, 16, Math.PI, Math.PI), MATS.shaft, g, [3.98, 0.35, 0]);
  halfRev(g, [[0.34, 0], [0.42, 0], [0.42, 2.1], [0.34, 2.1]], MATS.shaft, [3.98, 0.35], 0); seg(g, [3.98, 0.35], [6.05, 0.35], 0.34, FU.me); fullRev(g, [[0, 0], [0.62, 0], [0.62, 0.34], [0.42, 0.6], [0.34, 1.1], [0.16, 1.35], [0, 1.35]], STEEL, [6.05, 0.35], 0); U.mist = volume(g, [7.35, 0.35, 0], [0, 0, 0], 2.6, 1.9, 3, { r0: 0.07, sp: 3 });
  // Ventilschieber mit Stange
  const st = group(g); fullRev(st, [[0, -3.2], [0.545, -3.2], [0.545, -1.95], [0.2, -1.95], [0.2, 0.35], [0.545, 0.35], [0.545, 1.12], [0.17, 1.12], [0.17, 3.36], [0.62, 3.36], [0.62, 3.5], [0, 3.5]], MATS.shaft, [0, 0], 90, { crease: 25 });
  fullRev(st, [[0, -4.85], [0.2, -4.85], [0.2, -3.2], [0, -3.2]], MATS.shaft, [0, 0], 90); U.col = fullRev(st, [[0.2, -4.5], [0.48, -4.5], [0.48, -4.2], [0.2, -4.2]], MATS.gold, [0, 0], 90); U.st = st;
  // Anschlag für die kleinste Menge: Ring unter dem Gehäuse
  U.min = fullRev(g, [[0.3, 0], [0.72, 0], [0.72, 0.16], [0.3, 0.16]], glow('#2f7fd6', 0.1), [0, -4.11], 90);
  // Fliehgewichte auf einer Scheibe, angetrieben vom Getriebe (N2)
  const hd = group(g, [0, 1.75, 0]), whl = gear(1.18, 22, 0.24, MATS.nickel); whl.rotation.x = Math.PI / 2; hd.add(whl); fullRev(hd, [[0.22, 0.1], [0.55, 0.1], [0.55, 0.42], [0.22, 0.42]], MATS.shaft, [0, 0], 90); U.hd = hd; U.w = [0, 1].map(i => {
    const s = group(hd); s.rotation.y = i * Math.PI; for (const z of [-0.24, 0.24]) rbox(s, 0.24, 0.78, 0.08, MATS.shaft, [0.86, 0.44, z], null, 0.04, 0.01); const p = group(s, [0.86, 0.72, 0]); rod(p, [0, 0, -0.32], [0, 0, 0.32], 0.07, MATS.gold); rbox(p, 0.14, 1.15, 0.3, STEEL, [0.02, 0.52, 0], null, 0.05, 0.02); const b = mesh(new T.SphereGeometry(0.42, 30, 22), REDP, p, [0.02, 1.2, 0]); shadow(b); rbox(p, 0.66, 0.13, 0.26, STEEL, [-0.32, 0.03, 0], null, 0.05, 0.02); return p; });
  const pin = gear(0.42, 8, 0.3, MATS.gold); pin.rotation.x = Math.PI / 2; const pg = group(g, [0, 1.75, -1.66]); pg.add(pin); rod(pg, [0, -8.0, 0], [0, 0.2, 0], 0.13, MATS.shaft); U.pg = pg;
  // Drehzahlfeder, Teller, Nocken und Hebel
  U.sp = spring(g, 0.5, 0.075, 6, 90, MATS.gold); U.pl = fullRev(g, [[0, 0], [0.72, 0], [0.72, 0.16], [0.2, 0.18], [0.2, 1.35], [0.3, 1.42], [0, 1.5]], MATS.shaft, [0, 5], 90, { crease: 25 });
  const cam = group(g, [0, 7.35, 0]), cs = new T.Shape(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, r = 0.5 + 0.95 * (0.5 - 0.5 * Math.cos(a)); i ? cs.lineTo(r * Math.cos(a), r * Math.sin(a)) : cs.moveTo(r * Math.cos(a), r * Math.sin(a)); } const cg = new T.ExtrudeGeometry(cs, { depth: 0.3, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, curveSegments: 30 }); cg.translate(0, 0, -0.15); const cm = mesh(cg, MATS.gold, cam); shadow(cm); U.cam = cam; rod(g, [0, 7.35, -1.4], [0, 7.35, 0.3], 0.16, MATS.shaft);
  const lv = group(g, [0, 7.35, -0.6]); rbox(lv, 0.2, 2.1, 0.16, STEEL, [0, 1.0, 0], null, 0.06, 0.02); rod(lv, [0, 2.1, -0.4], [0, 2.1, 0.4], 0.2, M.black); U.lv = lv;
  // Druckdose mit Ps3, Schwinge und Drehpunkt
  const bx = 4.75; halfRev(g, [[0.95, 0], [1.08, 0], [1.08, 2.55], [0.16, 2.55], [0.16, 2.43], [0.95, 2.43]], CASEB, [bx, -4.35], 90); seg(g, [bx, -4.3], [bx, -1.92], 0.95, FU.pl, -0.02); halfRev(g, [[0.16, 0], [0.23, 0], [0.23, 0.55], [0.16, 0.55]], MATS.shaft, [bx, -1.8], 90); const psP = [[bx, -1.35, 0], [bx, -0.95, 0], [5.6, -0.6, 0], [8.3, -0.6, 0]]; hose(g, psP, 0.17, MATS.shaft, 0.3); U.fp = stream(g, psP.slice().reverse().map(p => [p[0], p[1], 0.2]), { size: 0.12, v: 1.4, col: '#bfe3ff' });
  U.bel = group(g, [bx, -1.95, 0]); const BN = 7; U.br = []; for (let i = 0; i < BN; i++) { const r = halfRev(U.bel, [[0.52, 0], [0.82, 0.5], [0.52, 1], [0.47, 1], [0.76, 0.5], [0.47, 0]], M.brass, [0, 0], 90); U.br.push(r); } U.bi = seg(g, [bx, -2], [bx, -3], 0.5, FU.ps, -0.012); U.bp = group(g); fullRev(U.bp, [[0, 0], [0.6, 0], [0.6, 0.14], [0, 0.14]], MATS.shaft, [bx, 0], 90); fullRev(U.bp, [[0, -1.9], [0.15, -1.9], [0.15, 0], [0, 0]], MATS.shaft, [bx, 0], 90);
  const PX = 7.7, PY = -5.35; U.rk = group(g, [PX, PY, 0]); rbox(U.rk, PX + 0.35, 0.24, 0.42, STEEL, [-PX / 2 - 0.02, 0, 0], null, 0.1, 0.03); U.tip = mesh(new T.CylinderGeometry(0.2, 0.2, 0.5, 24), glow('#e23a2c', 0.1), U.rk, [-PX, 0.14, 0], [Math.PI / 2, 0, 0]); rod(U.rk, [0, 0, -0.45], [0, 0, 0.45], 0.16, MATS.gold); stand(g, PX, -7.6, PY - 0.14, -0.1);
  U.f = { i: stream(g, [[-4.4, -1.1], [-0.4, -1.1], [0, -1.5]]), o: stream(g, [[0.5, -2.4], [3.98, -2.4], [3.98, 0.35], [6.0, 0.35]]) };
  let a = 0, t = 0;
  U.upd = (e, c, dt) => {
    t += dt; const FM = 4600, u = clamp(e.wf / FM, 0.02, 1.08), ws = R.wss(e.n2) * (1 + (c.load || 0)), mx = clamp(ws * R.accQ(e.n2) / FM, 0.05, 1.12), mn = clamp(Math.max(R.L.wmin, ws * R.decQ) / FM, 0.02, 1), y = -H * u; st.position.y = y;
    a += dt * (0.8 + e.n2 / 100 * 5.2); hd.rotation.y = a; U.pg.rotation.y = -a * 22 / 8; const th = clamp(0.62 - 0.72 * u, -0.16, 0.6); U.w.forEach(p => { p.rotation.z = -th; });
    const s = c.set, ca = 0.05 + s * Math.PI * 0.98, pyy = 5.35 - 0.95 * (0.5 - 0.5 * Math.cos(ca)); U.pl.position.y = pyy; U.sp.set([0, 3.5 + y], pyy - 3.5 - y); U.cam.rotation.z = -Math.PI / 2 - ca; lv.rotation.z = 0.7 - 1.4 * s;
    mid.span([0, 0.35 + y], [0, -1.95 + y]); U.min.traverse(o => { if (o.material && o.material.set) o.material.set(e.lim === 'dec' ? 1.1 : 0.05); });
    const tipY = -4.85 - H * mx - 0.34, an = Math.atan2(tipY - PY, PX); U.rk.rotation.z = -an; U.tip.material.set(e.lim === 'acc' ? 1.3 : 0.05);
    const k = (PX - bx) / PX, by = PY + (tipY - PY) * k + 0.14 + 1.9, L = -1.95 - by; U.br.forEach((r, i) => { r.scale.set(1, L / BN, 1); r.position.y = -L + i * L / BN; }); U.bi.span([bx, -1.95], [bx, by + 0.02]); U.bp.position.y = by - 0.14;
    U.f.i.v = 0.25 + 1.5 * u; U.f.o.v = 0.25 + 1.5 * u; U.fp.v = 0.12 + 0.3 * e.ps / 40; U.mist.set(e.wf > 30 ? 0.35 + 0.6 * u : 0); U.y = y; U.tipY = tipY;
  };
  return U;
}
