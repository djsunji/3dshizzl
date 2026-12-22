// Seneca V: Continental TSIO-360-RB. Sechszylinder-Boxer (Bohrung 112.7 mm, Hub 98.4 mm, 5.9 l) mit Turbolader, Wastegate mit
// Öldruck-Steller, Regler, Ladeluftkühler und Drosselklappe. Der Lader steht zum Zeigen frei hinter dem Motor und ist vergrössert.
const PET = new T.Group(), GT = new T.Group(), GF = new T.Group(), GN = new T.Group(), GA = new T.Group(), GAUTO = new T.Group(), GCOOL = new T.Group(), GNOCOOL = new T.Group(); PET.add(GT, GF, GN, GA); GT.add(GAUTO, GCOOL, GNOCOOL); scene.add(PET);
const OILC = MATS.oilG.clone(); OILC.side = T.DoubleSide;
const PE = { spin: new T.Group(), flows: {} };
const CX = [[2.25, 1], [1.9, -1], [0.65, 1], [0.3, -1], [-0.95, 1], [-1.3, -1]], FLOORY = -5.2;
(function engine() {
  const g = PET;
  // Kurbelgehäuse, goldfarben wie ab Werk
  const case0 = rgeo(2.55, 2.5, 5.4, 0.55, 0.08); case0.rotateY(Math.PI / 2); const cm = new T.Mesh(case0, MATS.gold); shadow(cm); add(g, cm, [0.45, 0, 0]);
  for (const x of [-1.9, -0.35, 1.25, 2.75]) { const r = rgeo(2.72, 2.66, 0.14, 0.6, 0.03); r.rotateY(Math.PI / 2); const m = new T.Mesh(r, MATS.gold); shadow(m); add(g, m, [x, 0, 0]); }
  rbox(g, 5.3, 0.1, 0.5, MATS.gold, [0.45, 1.27, 0], null, 0.04, 0.02); const bp = []; for (let i = 0; i < 9; i++) bp.push([-1.9 + i * 0.6, 1.36, 0]); bolts(g, bp, [0, 1, 0], 0.07, 0.1);
  add(g, rev([[0, 0], [1.05, 0], [1.02, 0.25], [0.72, 0.55], [0.55, 0.95], [0.5, 1.25], [0, 1.25]], MATS.gold, { seg: 48 }), [3.1, 0, 0], [0, 0, -Math.PI / 2]);
  // Propellerflansch
  PE.spin.position.set(4.35, 0, 0); g.add(PE.spin); add(PE.spin, rev([[0, 0], [0.32, 0], [0.36, 0.2], [0.72, 0.26], [0.72, 0.42], [0.3, 0.42], [0.3, 0.55], [0, 0.55]], MATS.shaft, { seg: 48 }), null, [0, 0, -Math.PI / 2]); bolts(PE.spin, [0, 1, 2, 3, 4, 5].map(i => [0.46, 0.54 * Math.cos(i * 60 * DEG), 0.54 * Math.sin(i * 60 * DEG)]), [1, 0, 0], 0.075, 0.2);
  // Ölwanne, Hilfsgeräte hinten
  rbox(g, 4.3, 0.85, 1.9, MATS.gold, [-0.1, -1.6, 0], null, 0.2, 0.08); rbox(g, 4.5, 0.1, 2.1, MATS.cast, [-0.1, -1.2, 0], null, 0.03, 0.02); rod(g, [-0.8, -2.0, 0], [-0.8, -2.16, 0], 0.13, MATS.bolt, 6);
  const ac = rgeo(2.3, 2.3, 0.55, 0.5, 0.06); ac.rotateY(Math.PI / 2); const am = new T.Mesh(ac, MATS.cast); shadow(am); add(g, am, [-2.5, 0, 0]);
  for (const z of [-0.62, 0.62]) { add(g, rev([[0, 0], [0.36, 0], [0.36, 0.12], [0.3, 0.16], [0.3, 0.62], [0.34, 0.66], [0.34, 0.9], [0.2, 0.98], [0, 0.98]], MATS.plastic, { seg: 32 }), [-2.75, 0.5, z], [0, 0, Math.PI / 2]); add(g, rev([[0.345, 0], [0.37, 0], [0.37, 0.08], [0.345, 0.08]], MATS.bolt, { seg: 32 }), [-3.35, 0.5, z], [0, 0, Math.PI / 2]); }
  add(g, rev([[0, 0], [0.3, 0], [0.34, 0.06], [0.34, 1.0], [0.26, 1.08], [0, 1.08]], M.white, { seg: 32 }), [-2.72, -0.55, 0.62], [0, 0, Math.PI / 2]);
  add(g, rev([[0, 0], [0.26, 0], [0.26, 0.4], [0.2, 0.46], [0, 0.46]], MATS.cast, { seg: 28 }), [-2.72, -0.5, -0.6], [0, 0, Math.PI / 2]);
  // Generator vorne rechts unten, Anlasser
  add(g, rev([[0, 0], [0.55, 0], [0.62, 0.1], [0.62, 0.8], [0.5, 0.95], [0.16, 0.95], [0.16, 1.1], [0, 1.1]], MATS.cast, { seg: 36 }), [2.15, -1.5, 1.75], [0, 0, -Math.PI / 2]); for (let i = 0; i < 10; i++) { const a = i * 36 * DEG; rbox(g, 0.5, 0.05, 0.09, MATS.plastic, [2.65, -1.5 + 0.63 * Math.sin(a), 1.75 + 0.63 * Math.cos(a)], [-a, 0, 0], 0.02, 0.01); }
  // Ständer
  for (const x of [-1.4, 2.2]) for (const z of [-0.75, 0.75]) rod(g, [x, -1.15, z * 0.9], [x, FLOORY + 0.1, z * 1.9], 0.09, M.dark, 14); for (const x of [-1.4, 2.2]) rbox(g, 0.28, 0.12, 3.6, M.dark, [x, FLOORY + 0.07, 0], null, 0.04, 0.02); for (const z of [-1.42, 1.42]) rod(g, [-1.4, FLOORY + 0.14, z], [2.2, FLOORY + 0.14, z], 0.06, M.dark, 12);
  // Ein Zylinder: Achse nach aussen = y im eigenen System
  const mk = () => {
    const c = new T.Group(), pr = [[0.5, 1.2], [0.66, 1.2], [0.66, 1.5]]; for (let i = 0; i < 12; i++) { const y = 1.52 + i * 0.083; pr.push([0.655, y], [0.86 - (i % 12) * 0.002, y + 0.012], [0.86 - (i % 12) * 0.002, y + 0.03], [0.655, y + 0.042]); } pr.push([0.655, 2.54], [0.5, 2.54]); add(c, rev(pr, MATS.nickel, { seg: 44, crease: 20 }));
    const fl = rgeo(1.5, 1.5, 0.13, 0.35, 0.03); fl.rotateX(Math.PI / 2); add(c, new T.Mesh(fl, MATS.cast), [0, 1.36, 0]); bolts(c, [[0.6, 0.6], [-0.6, 0.6], [0.6, -0.6], [-0.6, -0.6], [0.7, 0], [-0.7, 0]].map(q => [q[0] * 0.96, 1.46, q[1] * 0.96]), [0, 1, 0], 0.075, 0.14);
    add(c, rev([[0, 2.5], [0.72, 2.5], [0.74, 3.4], [0, 3.4]], MATS.head, { seg: 36 }));
    const fg = rgeo(1.86, 1.62, 0.034, 0.5, 0.008), im = new T.InstancedMesh(fg, MATS.head, 11), o = new T.Object3D(); o.rotation.x = Math.PI / 2; for (let i = 0; i < 11; i++) { o.position.set(0, 2.52 + i * 0.083, 0); o.scale.set(1 - Math.max(0, i - 7) * 0.02, 1, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.castShadow = im.receiveShadow = true; c.add(im);
    const rb = rgeo(1.62, 1.26, 0.2, 0.28, 0.03); rb.rotateX(Math.PI / 2); const rm = new T.Mesh(rb, MATS.head); shadow(rm); add(c, rm, [0, 3.5, 0]); const rc = rgeo(1.52, 1.16, 0.3, 0.26, 0.09); rc.rotateX(Math.PI / 2); const rx = new T.Mesh(rc, MATS.gold); shadow(rx); add(c, rx, [0, 3.7, 0]);
    bolts(c, [[0.68, 0.5], [-0.68, 0.5], [0.68, -0.5], [-0.68, -0.5], [0, 0.54], [0, -0.54]].map(q => [q[0], 3.63, q[1]]), [0, 1, 0], 0.05, 0.12); return c;
  };
  const proto = mk();
  CX.forEach(([x, s], i) => {
    const c = i ? proto.clone() : proto; c.rotation.x = s * Math.PI / 2; c.position.set(x, 0, 0); g.add(c);
    // Stossstangenrohre unten, Einlassstutzen oben, Auslass unten
    for (const d of [-0.28, 0.28]) rod(g, [x + d, -0.72, s * 1.25], [x + d, -0.62, s * 3.35], 0.075, MATS.bolt, 12);
    rod(g, [x + 0.3, 0.5, s * 3.0], [x + 0.3, 1.02, s * 3.0], 0.25, MATS.cast, 24); rod(g, [x - 0.3, -0.5, s * 3.0], [x - 0.3, -1.02, s * 3.0], 0.25, MATS.cast, 24);
    hose(g, [[x - 0.3, -0.95, s * 3.0], [x - 0.3, -1.6, s * 3.0], [x - 0.55, -2.5, s * 2.72]], 0.2, MATS.inox, 0.5); for (const y of [-1.02]) add(g, rev([[0.2, -0.05], [0.33, -0.05], [0.33, 0.05], [0.2, 0.05]], MATS.bolt, { seg: 28 }), [x - 0.3, y, s * 3.0]);
    // Zündkerzen und Leitungen
    for (const u of [1, -1]) { const p = [x - 0.52 * u, u * 0.72, s * 2.72], q = [x - 0.62 * u, u * 1.22, s * 2.72]; rod(g, p, [lerp(p[0], q[0], 0.35), lerp(p[1], q[1], 0.35), p[2]], 0.1, MATS.bolt, 6); rod(g, [lerp(p[0], q[0], 0.35), lerp(p[1], q[1], 0.35), p[2]], q, 0.06, M.white, 12); hose(g, [q, [q[0] - 0.1, q[1] + 0.3 * u, s * 2.5], [x - 0.7, u * 1.62, s * (1.0 + 0.09 * (i >> 1))], [-2.3, u * 1.62, s * (0.95 + 0.09 * (i >> 1))], [-3.55, 0.55 + u * 0.25, s * 0.62]], 0.045, u > 0 ? MATS.leadB : MATS.lead, 0.35); }
    // Einspritzleitung
    hose(g, [[0.4, 1.55, 0], [x, 1.6, s * 0.7], [x + 0.55, 1.25, s * 2.6], [x + 0.42, 0.78, s * 2.95]], 0.03, MATS.bolt, 0.3);
  });
  add(g, rev([[0, 0], [0.3, 0], [0.34, 0.08], [0.34, 0.2], [0.2, 0.3], [0, 0.3]], M.brass, { seg: 28 }), [0.4, 1.38, 0]);
  // Ansaugsammler oben und Rohre zu den Zylindern
  duct(g, [[-3.0, 3.5, 0], [-2.3, 2.75, 0], [2.9, 2.75, 0]], 0.36, '#bfe0ff', { solid: MATS.cast, rad: 0.7 }); add(g, rev([[0, 0], [0.37, 0], [0.37, 0.05], [0, 0.18]], MATS.cast, { seg: 32 }), [2.9, 2.75, 0], [0, 0, -Math.PI / 2]);
  PE.runC = CX.map(([x, s]) => { const p = way([[x + 0.3, 2.75, s * 0.2], [x + 0.3, 2.75, s * 2.2], [x + 0.3, 2.2, s * 3.0], [x + 0.3, 0.98, s * 3.0]], 0.6); duct(g, p, 0.21, '#bfe0ff', { solid: MATS.cast, bands: [0.14, 0.985] }); return p; });
  // Abgassammler
  PE.colL = way([[2.3, -2.55, -2.7], [-3.4, -2.55, -2.7], [-4.0, -3.1, -2.7], [-4.7, -3.1, -2.7]], 0.6); duct(g, PE.colL, 0.36, '#ff9d6b', { bands: [0.003, 0.45, 0.74, 0.997] });
  PE.colR = way([[2.65, -2.55, 2.7], [-2.7, -2.55, 2.7], [-3.3, -3.0, 1.9], [-3.9, -3.1, -2.1], [-4.4, -3.1, -2.7]], 0.7); duct(g, PE.colR, 0.36, '#ff9d6b', { bands: [0.003, 0.4, 0.62, 0.9] });
  for (const [x, z] of [[2.3, -2.7], [2.65, 2.7]]) add(g, rev([[0, 0], [0.37, 0], [0.37, 0.05], [0, 0.12]], MATS.inox, { seg: 28 }), [x, -2.55, z], [0, 0, -Math.PI / 2]);
})();

/* ---------- Turbolader ---------- */
const TS = 0.62, TP = V(-6.4, -0.6, 0), TB = makeTurbo(); TB.g.scale.setScalar(TS); TB.g.position.copy(TP); GT.add(TB.g);
const EX = TP.x + EXIT * TS, ZC = 1.14 * TS, JP = [-4.7, -3.1, -2.7];
const WG = { P: V(-5.75, -3.1, -4.1) };
(function turboSystem() {
  const g = GT;
  // Abgas: zur Turbine, am Wastegate vorbei, Auspuff
  PE.toT = way([JP, [EX, -3.1, -2.2], [EX, -3.1, -ZC], [EX, -2.1, -ZC]], 0.55); duct(g, PE.toT, 0.35, '#ff9d6b');
  PE.byp = way([JP, [-4.7, -3.1, -4.1], [-6.7, -3.1, -4.1], [-7.4, -3.1, -3.5], [-7.4, -3.7, -3.0]], 0.5); duct(g, PE.byp, 0.33, '#ff9d6b', { bands: [0.12, 0.5, 0.96] });
  PE.out = way([[TP.x, TP.y, -1.78], [TP.x, TP.y, -3.0], [-7.4, -0.9, -3.0], [-7.4, FLOORY + 0.5, -3.0]], 0.75); duct(g, PE.out, 0.48, '#d9a184');
  // Kugelverbinder am Abzweig
  add(g, new T.Mesh(new T.SphereGeometry(0.4, 28, 20), DUCTS[DUCTS.length - 1].glass), JP);
  // Luftfilter und Rohr zum Verdichter
  PE.inl = way([[TP.x, TP.y, 4.1], [TP.x, TP.y, 1.86]], 0.3); duct(g, PE.inl, 0.53, '#bfe0ff', { bands: [0.35, 0.99] });
  const flt = new T.Group(); add(g, flt, [TP.x, TP.y, 3.2], [Math.PI / 2, 0, 0]); const fp = []; for (let i = 0; i < 96; i++) { const a = i / 96 * TAU, r = i % 2 ? 0.98 : 0.84; fp.push(new T.Vector2(r * Math.cos(a), r * Math.sin(a))); } const fs = new T.Shape(fp), fh = new T.Path(); fh.absarc(0, 0, 0.6, 0, TAU, true); fs.holes.push(fh); const fg = new T.ExtrudeGeometry(fs, { depth: 0.9, bevelEnabled: false }); fg.rotateX(-Math.PI / 2); const fm = new T.Mesh(fg, mStd('#d9b56a', { roughness: 0.9, metalness: 0 })); shadow(fm); flt.add(fm); for (const y of [0, 0.9]) add(flt, rev([[y ? 0 : 0.55, -0.05], [1.03, -0.05], [1.03, 0.05], [y ? 0 : 0.55, 0.05]], MATS.plastic, { seg: 48 }), [0, y, 0]);
  // Verdichter → Kühler → Drosselklappe → Sammler
  PE.up1 = way([[EX, TP.y + 1.55, ZC], [EX, 2.15, ZC]], 0.2); duct(g, PE.up1, 0.32, '#ffb59a');
  PE.up2 = way([[EX, 3.95, ZC], [EX, 4.75, ZC], [-4.3, 4.75, 0], [-3.5, 4.75, 0], [-3.0, 3.5, 0]], 0.6); duct(PET, PE.up2, 0.32, '#bfe0ff', { bands: [0.004, 0.42, 0.66, 0.99] });
  PE.mid = way([[EX, 2.15, ZC], [EX, 3.95, ZC]], 0.2); duct(GNOCOOL, PE.mid, 0.32, '#ffb59a');
  // Ladeluftkühler: Kästen unten und oben, dazwischen Röhrchen und Lamellen, Kühlluft quer
  rbox(GCOOL, 0.95, 0.36, 2.0, MATS.comp, [EX, 2.33, ZC], null, 0.1, 0.05); rbox(GCOOL, 0.95, 0.36, 2.0, MATS.comp, [EX, 3.77, ZC], null, 0.1, 0.05);
  const tube = rgeo(0.8, 1.1, 0.06, 0.02, 0.012), im = new T.InstancedMesh(tube, MATS.comp, 9), o = new T.Object3D(), ph = 12, fin = new T.BoxGeometry(0.74, 0.012, 0.16), fi = new T.InstancedMesh(fin, MATS.cast, 8 * ph); let k = 0; for (let i = 0; i < 9; i++) { o.rotation.set(0, 0, 0); o.position.set(EX, 3.05, ZC - 0.9 + i * 0.225); o.updateMatrix(); im.setMatrixAt(i, o.matrix); if (i < 8) for (let j = 0; j < ph; j++) { o.position.set(EX, 2.56 + j * 0.089, ZC - 0.79 + i * 0.225); o.rotation.x = j % 2 ? 0.45 : -0.45; o.updateMatrix(); fi.setMatrixAt(k++, o.matrix); } } im.castShadow = fi.castShadow = true; GCOOL.add(im, fi);
  for (const z of [-0.98, 0.98]) rbox(GCOOL, 0.95, 1.2, 0.06, MATS.comp, [EX, 3.05, ZC + z], null, 0.02, 0.01);
  // Überdruckventil am Druckrohr
  const rv = PE.rv = new T.Group(); add(g, rv, [EX, 1.6, ZC + 0.32], [Math.PI / 2, 0, 0]); add(rv, rev([[0.14, 0], [0.24, 0], [0.24, 0.32], [0.3, 0.34], [0.3, 0.42], [0.16, 0.42], [0.16, 0.34], [0.14, 0.3]], M.brass, { seg: 28 })); PE.rvD = new T.Group(); rv.add(PE.rvD); add(PE.rvD, rev([[0, 0.44], [0.29, 0.44], [0.29, 0.5], [0.06, 0.52], [0.05, 0.62], [0, 0.62]], MATS.cut, { seg: 28 })); add(rv, helix(0.13, 0.3, 5, 0.018), [0, 0.54, 0]);
  /* ---------- Wastegate: Klappe, Hebel, Steller ---------- */
  WG.disc = new T.Group(); WG.disc.position.copy(WG.P); g.add(WG.disc); add(WG.disc, rev([[0, -0.03], [0.3, -0.018], [0.315, 0], [0.3, 0.018], [0, 0.03]], M.bronze, { seg: 40 }), null, [0, 0, Math.PI / 2]); rod(WG.disc, [0, -0.42, 0], [0, 0.95, 0], 0.05, MATS.shaft, 16);
  rod(g, [WG.P.x, WG.P.y + 0.3, WG.P.z], [WG.P.x, WG.P.y + 0.62, WG.P.z], 0.13, MATS.inox, 20); rod(g, [WG.P.x, WG.P.y - 0.3, WG.P.z], [WG.P.x, WG.P.y - 0.48, WG.P.z], 0.13, MATS.inox, 20);
  WG.lev = new T.Group(); WG.lev.position.set(WG.P.x, WG.P.y + 0.9, WG.P.z); GAUTO.add(WG.lev); rbox(WG.lev, 0.62, 0.17, 0.08, MATS.bolt, [0.24, 0, 0], [Math.PI / 2, 0, 0], 0.08, 0.02); rod(WG.lev, [0.46, -0.08, 0], [0.46, 0.14, 0], 0.05, MATS.shaft, 14);
  const fx = new T.Group(); GF.add(fx); rbox(fx, 0.5, 0.14, 0.08, MATS.bolt, [WG.P.x + 0.2, WG.P.y + 0.72, WG.P.z], [Math.PI / 2, 0, 0], 0.06, 0.02); rod(fx, [WG.P.x + 0.4, WG.P.y + 0.72, WG.P.z - 0.5], [WG.P.x + 0.4, WG.P.y + 0.72, WG.P.z - 0.05], 0.05, M.brass, 8); rbox(fx, 0.22, 0.3, 0.08, MATS.inox, [WG.P.x + 0.4, WG.P.y + 0.6, WG.P.z - 0.34], null, 0.03, 0.01);
  // Steller: Achse x, vorne aufgeschnitten; Öl kommt bei +x und schiebt den Kolben nach −x (Klappe zu), die Feder schiebt zurück (Klappe auf)
  WG.A = V(-4.05, WG.P.y + 0.98, WG.P.z - 0.38); const A = new T.Group(); A.position.copy(WG.A); GAUTO.add(A); WG.act = A; const cyl = (pr, mat) => { const m = rev(pr, mat, { seg: 48, a0: Math.PI * 0.06, len: Math.PI * 1.02 }); m.rotation.set(0, 0, -Math.PI / 2); return m; };
  A.add(cyl([[0.1, -0.85], [0.52, -0.85], [0.52, 0.85], [0, 0.85], [0, 0.74], [0.42, 0.74], [0.42, -0.74], [0.1, -0.74]], MATS.comp));
  WG.pis = new T.Group(); A.add(WG.pis); add(WG.pis, rev([[0, -0.09], [0.4, -0.09], [0.4, -0.04], [0.41, -0.03], [0.41, 0.03], [0.4, 0.04], [0.4, 0.09], [0, 0.09]], MATS.bolt, { seg: 36 }), null, [0, 0, -Math.PI / 2]); WG.rod = new T.Mesh(new T.CylinderGeometry(0.055, 0.055, 1, 14), MATS.shaft); GAUTO.add(WG.rod); WG.spr = helix(0.28, 1, 7, 0.03, MATS.cut); WG.spr.rotation.z = Math.PI / 2; A.add(WG.spr);
  WG.oil = new T.Mesh(new T.CylinderGeometry(0.415, 0.415, 1, 32), MATS.oilG); WG.oil.rotation.z = Math.PI / 2; A.add(WG.oil);
  /* ---------- Regler: Dose aus Balg und Ventil ---------- */
  const C = new T.Group(); C.position.set(-6.3, 1.9, -3.1); GAUTO.add(C); WG.C = C; const ho = o => rev(o, MATS.comp, { seg: 48, a0: Math.PI * -0.28, len: Math.PI * 1.02 });
  C.add(ho([[0, 1.0], [0.6, 1.0], [0.6, -0.95], [0, -0.95], [0, -0.83], [0.48, -0.83], [0.48, -0.42], [0.12, -0.42], [0.12, -0.3], [0.48, -0.3], [0.48, 0.88], [0, 0.88]]));
  WG.bel = new T.Group(); WG.bel.position.y = 0.86; C.add(WG.bel); const bp = [[0, 0]]; for (let i = 0; i < 7; i++) bp.push([0.24, -i / 7 - 0.01], [0.38, -(i + 0.5) / 7]); bp.push([0.24, -1], [0, -1]); WG.belM = rev(bp, M.brass, { seg: 40, crease: 60 }); WG.bel.add(WG.belM);
  WG.pop = new T.Group(); C.add(WG.pop); rod(WG.pop, [0, 0.0, 0], [0, -0.3, 0], 0.035, MATS.shaft, 12); add(WG.pop, rev([[0, -0.4], [0.08, -0.38], [0.2, -0.27], [0.2, -0.22], [0, -0.22]], MATS.cut, { seg: 28 })); add(C, rev([[0.04, -0.06], [0.48, -0.06], [0.48, -0.02], [0.04, -0.02]], MATS.rubber, { seg: 40, a0: Math.PI * -0.28, len: Math.PI * 1.02 }));
  WG.cOil = [[-0.8, 0.36], [-0.29, 0.22]].map(([y, h]) => { const m = rev([[0, 0], [0.47, 0], [0.47, h], [0, h]], MATS.oilG, { seg: 40, a0: Math.PI * -0.28, len: Math.PI * 1.02, cut: OILC }); m.position.y = y; C.add(m); return m; });
  // Leitungen: Öl vom Motor zum Steller, weiter zum Regler, zurück in die Wanne; Messleitung vom Druckrohr
  const eOil = way([[-2.7, -0.6, -1.0], [-3.1, -0.9, -2.0], [-3.0, -1.8, -4.4], [-3.02, -2.12, -4.48], [-3.2, -2.12, -4.48]], 0.35), aOil = way([[-3.2, -2.12, -4.6], [-2.9, -2.0, -4.75], [-2.9, -0.2, -4.75], [-4.4, 0.2, -4.7], [-6.3, 0.2, -4.0], [-6.3, 0.2, -3.1], [-6.3, 1.02, -3.1]], 0.4), rOil = way([[-5.86, 1.74, -2.95], [-5.2, 1.74, -2.8], [-4.3, 0.2, -2.4], [-3.4, -1.4, -1.4], [-2.25, -1.6, -0.6]], 0.45);
  PE.oilL = [eOil, aOil, rOil].map((w, i) => duct(GAUTO, w, 0.085, '#f0a83a', { bands: false, solid: MATS.rubber })); PE.sense = way([[EX, 1.75, ZC - 0.3], [EX - 0.2, 1.75, -0.6], [EX - 0.3, 2.5, -2.2], [-5.72, 2.5, -3.1]], 0.4); duct(GAUTO, PE.sense, 0.07, '#ff8f5c', { bands: false, solid: MATS.bolt });
  // Öl zum Lager des Laders und zurück
  const tb1 = way([[-2.7, -0.75, -0.85], [-3.6, 0.4, -0.7], [-5.2, 0.95, -0.3], [TP.x, 0.95, -0.02], [TP.x, 0.2, -0.02]], 0.4), tb2 = way([[TP.x, -1.25, -0.02], [TP.x, -1.9, -0.02], [-4.4, -1.95, 0.0], [-2.2, -1.7, 0.1]], 0.4); for (const w of [tb1, tb2]) duct(g, w, 0.08, '#f0a83a', { bands: false, solid: MATS.rubber });
  // Drosselklappe
  PE.thr = new T.Group(); PE.thr.position.set(-4.0, 4.75, 0); PET.add(PE.thr); add(PE.thr, rev([[0, -0.02], [0.3, -0.012], [0.3, 0.012], [0, 0.02]], M.bronze, { seg: 36 }), null, [0, 0, Math.PI / 2]); rod(PE.thr, [0, 0, -0.55], [0, 0, 0.45], 0.04, MATS.shaft, 12); rbox(PE.thr, 0.08, 0.5, 0.06, MATS.bolt, [0, -0.2, -0.56], null, 0.03, 0.01);
  add(PET, rev([[0.33, -0.3], [0.42, -0.3], [0.42, 0.3], [0.33, 0.3]], MATS.cast, { seg: 36, len: Math.PI * 1.25, a0: -Math.PI * 0.35, cut: MATS.cut }), [-4.0, 4.75, 0], [0, 0, Math.PI / 2]);
  /* ---------- Saugmotor zum Vergleich ---------- */
  PE.naI = way([[-6.6, 4.75, 0], [-3.6, 4.75, 0]], 0.3); duct(GN, PE.naI, 0.32, '#bfe0ff'); PE.naO = way([JP, [-5.6, -3.1, -2.7], [-6.4, FLOORY + 0.6, -2.7]], 0.6); duct(GN, PE.naO, 0.42, '#d9a184'); const f2 = flt.clone(); f2.position.set(-6.6, 4.75, 0); f2.rotation.set(0, 0, Math.PI / 2); GN.add(f2);
  /* ---------- Strömung ---------- */
  const F = PE.flows, hub = c => new T.CatmullRomCurve3(c.getSpacedPoints(60), false, 'centripetal'), join = (...c) => new T.CatmullRomCurve3([].concat(...c.map((q, i) => q.getSpacedPoints(Math.max(6, Math.round(q.getLength() / 0.18))).slice(i ? 1 : 0))), false, 'centripetal');
  const mani = way([[-3.0, 3.5, 0], [-2.3, 2.75, 0], [2.7, 2.75, 0]], 0.7);
  F.up1 = flow(g, PE.up1, { n: 12, size: 0.1, v: 2.4, rad: 0.17 }); F.cool = flow(GCOOL, [-0.68, -0.23, 0.22, 0.66].map(z => way([[EX, 2.2, ZC], [EX, 2.4, ZC + z], [EX, 3.7, ZC + z], [EX, 3.95, ZC]], 0.1)), { n: 28, size: 0.085, v: 1.8, rad: 0.06 }); F.mid = flow(GNOCOOL, PE.mid, { n: 14, size: 0.1, v: 2.4, rad: 0.17 });
  F.up2 = flow(PET, join(PE.up2, mani), { n: 64, size: 0.1, v: 2.4, rad: 0.2 }); F.run = flow(PET, PE.runC, { n: 48, size: 0.08, v: 1.8, rad: 0.09 }); F.inl = flow(g, PE.inl, { n: 22, size: 0.1, v: 2, rad: 0.36 });
  F.ram = flow(GCOOL, [-0.7, -0.35, 0, 0.35, 0.7].flatMap(z => [2.75, 3.3].map(y => way([[EX + 2.0, y, ZC + z], [EX - 1.9, y, ZC + z]], 0.1))), { n: 40, size: 0.07, v: 1.8, a: 0.6, stops: [[0, '#8fd4ff'], [0.45, '#8fd4ff'], [0.6, '#ffc2a3'], [1, '#ffc2a3']] });
  F.eL = flow(PET, PE.colL, { n: 40, size: 0.1, v: 3, rad: 0.2, col: FL.ex }); F.eR = flow(PET, PE.colR, { n: 60, size: 0.1, v: 3, rad: 0.2, col: FL.ex, seed: 3 }); F.toT = flow(g, PE.toT, { n: 26, size: 0.1, v: 3.2, rad: 0.2, col: FL.ex }); F.byp = flow(g, PE.byp, { n: 40, size: 0.1, v: 3.2, rad: 0.18, col: FL.ex }); F.out = flow(g, PE.out, { n: 40, size: 0.11, v: 3, rad: 0.28, col: FL.exLow });
  F.oilA = flow(GAUTO, [eOil], { n: 16, size: 0.07, v: 1, col: FL.oil }); F.oilB = flow(GAUTO, [aOil], { n: 26, size: 0.07, v: 1, col: FL.oil }); F.oilC = flow(GAUTO, [rOil], { n: 20, size: 0.07, v: 1, col: FL.oil }); F.oilT = flow(g, [tb1, tb2], { n: 40, size: 0.065, v: 1.2, col: FL.oil }); F.sen = flow(GAUTO, PE.sense, { n: 14, size: 0.06, v: 0.7, col: FL.hot });
  F.naI = flow(GN, PE.naI, { n: 24, size: 0.1, v: 2, rad: 0.2, col: FL.air }); F.naO = flow(GN, PE.naO, { n: 24, size: 0.11, v: 3, rad: 0.24, col: FL.exLow });
  F.rel = flow(g, [0.5, -0.5, 0, 0.9, -0.9].map(a => way([[EX, 1.6, ZC + 0.4], [EX, 1.6, ZC + 0.95], [EX + a * 0.7, 1.6 + (1 - Math.abs(a)) * 0.5, ZC + 1.6]], 0.2)), { n: 30, size: 0.08, v: 3, col: FL.hot });
})();

/* ---------- Luftwürfel: gleich viel Raum, verschieden viele Moleküle ---------- */
const CUBES = [];
const DOT = (function () { const c = canvasTex(64, 64), g = c.g.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.55, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.g.fillStyle = g; c.g.fillRect(0, 0, 64, 64); return c.t; })();
(function () {
  const L = 1.9, N = 300, rnd = rng(31); GA.position.set(-8.2, 6.4, 0);
  for (let k = 0; k < 3; k++) { const G = new T.Group(); G.position.z = (k - 1) * 2.75; GA.add(G); const box = new T.Mesh(new T.BoxGeometry(L, L, L), M.glass); box.renderOrder = 5; G.add(box); G.add(new T.LineSegments(new T.EdgesGeometry(box.geometry), edgeMat));
    const p = new Float32Array(N * 3), v = []; for (let i = 0; i < N * 3; i++) { p[i] = (rnd() - 0.5) * (L - 0.14); v.push((rnd() - 0.5) * 2); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); const mat = new T.PointsMaterial({ size: 0.21, map: DOT, transparent: true, alphaTest: 0.3, color: 0x49b2ff, toneMapped: false }), pt = new T.Points(g, mat); G.add(pt); CUBES.push({ G, p, v, g, mat, L: (L - 0.14) / 2, N }); }
})();
const tempCol = (t, c) => { const S0 = [[-55, '#3b6fe0'], [-10, '#3fa4f2'], [25, '#62bdf0'], [60, '#ffa35c'], [100, '#ff6a3a'], [180, '#ff3d1f']]; let i = 0; while (i < S0.length - 2 && t > S0[i + 1][0]) i++; return (c || new T.Color()).copy(lin(S0[i][1])).lerp(lin(S0[i + 1][1]), clamp((t - S0[i][0]) / (S0[i + 1][0] - S0[i][0]), 0, 1)); };
function setCube(k, rho, t, dt) { const c = CUBES[k], n = Math.min(c.N, Math.round(200 * rho)), sp = 0.55 * Math.sqrt((t + 273) / 288); c.g.setDrawRange(0, n); for (let i = 0; i < c.N * 3; i++) { c.p[i] += c.v[i] * sp * dt; if (Math.abs(c.p[i]) > c.L) { c.p[i] = clamp(c.p[i], -c.L, c.L); c.v[i] *= -1; } } c.g.attributes.position.needsUpdate = true; tempCol(t, c.mat.color); }

/* Stellung aller Teile der Seneca-Anlage. g: Öffnung des Wastegates 0…1, r: Ergebnis von R.turbo */
function setGate(g, r) {
  const ph = lerp(135, 45, g) * DEG, px = 0.46 * Math.cos(ph), pz = -0.46 * Math.sin(ph); WG.disc.rotation.y = ph - 135 * DEG; WG.lev.rotation.y = ph;
  const L = 1.72, xp = WG.P.x + px + L - WG.A.x; WG.pis.position.x = xp; WG.spr.position.x = xp - 0.09; WG.spr.scale.y = Math.max(0.05, xp - 0.09 + 0.74); const ol = Math.max(0.01, 0.74 - xp - 0.09); WG.oil.scale.y = ol; WG.oil.position.x = xp + 0.09 + ol / 2;
  const a = V(WG.A.x + xp, WG.A.y, WG.A.z), b = V(WG.P.x + px, WG.P.y + 0.93, WG.P.z + pz), d = b.clone().sub(a); WG.rod.position.copy(a).addScaledVector(d, 0.5); WG.rod.scale.y = d.length(); WG.rod.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  const lift = 0.13 * smooth(g, 0.0, 0.7); WG.bel.scale.y = 0.86 - lift; WG.pop.position.y = lift; if (r) { PE.rvD.position.y = r.relief ? 0.15 : 0; }
}
function setFixed() { WG.disc.rotation.y = -52 * DEG; }
function setSys(sys, cooler) { GT.visible = sys !== 'na'; GN.visible = sys === 'na'; GAUTO.visible = sys === 'auto'; GF.visible = sys === 'fix'; GCOOL.visible = cooler; GNOCOOL.visible = !cooler; }
// Verkokung am turbinenseitigen Lager
const COKE = zrev(TB.g, [[0.205, -0.86], [0.262, -0.86], [0.262, -0.18], [0.205, -0.18]], new T.MeshStandardMaterial({ color: 0x0b0a09, roughness: 1, transparent: true, opacity: 0 }), { seg: 32 }); COKE.children[0].castShadow = false;

/* ---------- Mechanischer Lader ---------- */
const SUP = new T.Group(); scene.add(SUP); const SU = {};
(function () {
  const u = makeTurbo('c'); SU.u = u; add(SUP, u.g, [0, 0, 0]); u.g.scale.setScalar(0.9); const s = 0.9;
  zrev(u.spin, [[0, -2.0], [0.11, -2.0], [0.11, 1.0], [0, 1.0]], MATS.shaft, { seg: 24 }); const pin = gear(0.36, 14, 0.42, MATS.bolt); pin.position.z = -1.1; u.spin.add(pin);
  SU.idl = new T.Group(); SU.idl.position.set(0, -1.62, 0); SUP.add(SU.idl); const b = gear(1.29, 50, 0.34, MATS.shaft, { holes: 6 }); b.position.z = -0.99; SU.idl.add(b); const p2 = gear(0.45, 16, 0.4, MATS.bolt); p2.position.z = -1.7; SU.idl.add(p2); rod(SU.idl, [0, 0, -2.2], [0, 0, 0.8], 0.13, MATS.shaft);
  SU.crk = new T.Group(); SU.crk.position.set(0, -3.6, 0); SUP.add(SU.crk); const c = gear(1.52, 54, 0.4, MATS.shaft, { holes: 6 }); c.position.z = -1.7; SU.crk.add(c); rod(SU.crk, [0, 0, -4.2], [0, 0, -1.3], 0.3, MATS.shaft, 28); for (const z of [-2.5, -3.5]) { rbox(SU.crk, 0.75, 1.7, 0.2, MATS.iron, [0, 0.35, z], null, 0.3, 0.04); } rod(SU.crk, [0, 0.95, -3.5], [0, 0.95, -2.5], 0.28, MATS.shaft, 24);
  // Rückwand und Lagerstege
  const f = (x, y, z) => { const r = Math.hypot(x, y); return Math.max(smin(Math.max(r - 1.45, 0.72 - z, z - 0.86), smin(Math.max(Math.hypot(x, y) - 0.34, -0.45 - z, z - 0.86), Math.max(sBox(x, y, z, [0, -0.85, 0.62], [0.24, 0.95, 0.1], 0.05)), 0.12), 0.12), -Math.max(r - 0.125, -1)); }; SUP.add(cast(f, [-0.1, -1.95, -0.6], [1.6, 1.6, 1.0], 0.05, MATS.iron, 0, 0, 1, MATS.cutB)); add(SUP, rev([[0.14, -0.14], [0.36, -0.14], [0.36, 0.14], [0.14, 0.14]], MATS.iron, { seg: 28 }), [0, -1.62, 0.62], [Math.PI / 2, 0, 0]);
  // Drosselklappe vor dem Lader
  const inl = way([[0, 0, 5.4], [0, 0, 2.74]], 0.3); duct(SUP, inl, 0.78, '#bfe0ff'); SU.thr = new T.Group(); SU.thr.position.set(0, 0, 4.2); SUP.add(SU.thr); add(SU.thr, rev([[0, -0.03], [0.74, -0.02], [0.74, 0.02], [0, 0.03]], M.bronze, { seg: 40 }), null, [Math.PI / 2, 0, 0]); rod(SU.thr, [0, -1.0, 0], [0, 1.0, 0], 0.05, MATS.shaft, 12);
  const out = way([[EXIT * s, 2.25, 1.03], [EXIT * s, 3.6, 1.03]], 0.2); duct(SUP, out, 0.45, '#ffb59a'); SU.fi = flow(SUP, inl, { n: 26, size: 0.12, v: 2, rad: 0.5, col: FL.air }); SU.fo = flow(SUP, out, { n: 18, size: 0.12, v: 2.4, rad: 0.24, col: FL.hot });
  for (const z of [-3.9, 0.62]) rod(SUP, [0, -3.6, z], [0, -5.1, z], 0.1, M.dark, 14); add(SUP, rev([[0.31, -0.16], [0.5, -0.16], [0.5, 0.16], [0.31, 0.16]], MATS.iron, { seg: 32 }), [0, -3.6, -3.9], [Math.PI / 2, 0, 0]); rod(SUP, [0, -3.6, 0.62], [0, -1.98, 0.62], 0.1, M.dark, 14); rbox(SUP, 1.6, 0.14, 5.4, M.dark, [0, -5.13, -1.6], null, 0.05, 0.02);
})();
