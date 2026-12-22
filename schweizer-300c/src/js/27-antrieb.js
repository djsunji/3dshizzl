/* Schweizer 300C, Teil 27: Kühlgebläse, Riementrieb mit Spannrolle (Kupplung), Freilauf, Hauptgetriebe, Heckrotorwelle. */
const P_FAN = part('cooling-fan', 'air'), P_SCROLL = part('fan-shroud', 'air'), P_LPUL = part('lower-pulley', 'drive'), P_UPUL = part('upper-pulley', 'drive'), P_BELTS = part('belts', 'drive'), P_IDLER = part('idler', 'drive'), P_FREE = part('freewheel', 'drive');
const P_XMSN = part('main-gearbox', 'drive'), P_GEARS2 = part('bevel-gears', 'drive'), P_MSHAFT = part('main-shaft', 'drive'), P_TSHAFT = part('tail-shaft', 'drive'), P_BGUARD = part('belt-cover', 'drive');
const cosS = Math.cos(SLOPE), sinS = Math.sin(SLOPE);
/* Achssystem der Kurbelwelle am Helikopter: s = Abstand vom Nullpunkt des Motors nach hinten */
const crankP = (s, up, right) => V(EPOS.x - s * cosS + (up || 0) * sinS, EPOS.y + s * sinS + (up || 0) * cosS, right || 0);
const upperP = (x, up, right) => V(x + (up || 0) * sinS, LINE.at(x) + (up || 0) * cosS, right || 0);
/* Gruppe, deren x-Achse entlang der (geneigten) Welle nach vorn zeigt */
function shaftGroup(p, at) { const g = new T.Group(); g.position.copy(at); g.rotation.z = -SLOPE; p.g.add(g); const s = new T.Group(); g.add(s); return { g: g, spin: s }; }
const PX = 1.215, LOWC = crankP(PX), UPC = (() => { const x = LOWC.x + 0.047; return upperP(x); })(), RL = 0.093, RU = RL * PULLEY, BW = 0.0165, NB = 8;
const lowS = shaftGroup(P_LPUL, LOWC), fanS = shaftGroup(P_FAN, crankP(1.03)), upS = shaftGroup(P_UPUL, UPC), freeS = shaftGroup(P_FREE, UPC), msS = shaftGroup(P_MSHAFT, UPC), tsS = shaftGroup(P_TSHAFT, UPC);
function grooved(r, seg) { const p = [[0.03, -0.074]]; for (let i = 0; i < NB; i++) { const x = (i - (NB - 1) / 2) * BW; p.push([r, x - BW * 0.48], [r - 0.011, x - BW * 0.2], [r - 0.011, x + BW * 0.2], [r, x + BW * 0.48]); } p.push([0.03, 0.074]); return revolve(p, { axis: 'x', seg: seg || 44, crease: 20 }); }
(function () {
  lowS.spin.add(mesh(grooved(RL), MAT.alu), rod(V(0.2, 0, 0), V(-0.085, 0, 0), 0.03, MAT.steel, 18));
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; lowS.spin.add(rod(V(-0.076, Math.cos(a) * 0.055, Math.sin(a) * 0.055), V(-0.084, Math.cos(a) * 0.055, Math.sin(a) * 0.055), 0.007, MAT.steel, 6)); }
  upS.spin.add(mesh(grooved(RU, 56), MAT.alu)); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; upS.spin.add(box(0.012, 0.012, 0.09, MAT.dark, -0.078, Math.cos(a) * 0.088, Math.sin(a) * 0.088)); upS.spin.children[upS.spin.children.length - 1].rotation.x = -a + PI / 2; }
  /* Freilauf in der oberen Riemenscheibe: Innenring auf der Welle, Klemmkörper, Aussenring in der Scheibe */
  freeS.spin.add(mesh(revolve([[0.024, -0.082], [0.038, -0.082], [0.038, 0.10], [0.024, 0.10]], { axis: 'x', seg: 28 }), MAT.brass));
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, m = box(0.05, 0.013, 0.007, MAT.red, -0.083, Math.cos(a) * 0.046, Math.sin(a) * 0.046); m.rotation.x = -a + 0.5; freeS.spin.add(m); }
  /* Gebläse auf der Kurbelwelle: Radiallaufrad in einem weissen GFK-Gehäuse */
  fanS.spin.add(mesh(revolve([[0.03, -0.055], [0.235, -0.055], [0.235, -0.049], [0.06, -0.045], [0.05, 0.03], [0.03, 0.03]], { axis: 'x', seg: 48 }), MAT.shell));
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, m = box(0.088, 0.085, 0.0035, MAT.shell, -0.006, Math.cos(a) * 0.187, Math.sin(a) * 0.187); m.rotation.x = -a + 0.45; fanS.spin.add(m); }
  fanS.spin.add(mesh(revolve([[0.19, 0.036], [0.235, 0.036], [0.235, 0.042], [0.19, 0.042]], { axis: 'x', seg: 48 }), MAT.shell));
})();
(function () {
  /* Gebläsegehäuse (Spirale) und Kühlluftführung über den Zylindern */
  const sg = shaftGroup(P_SCROLL, crankP(1.03)).g, ring = (x, r) => { const o = []; for (let j = 0; j < 56; j++) { const a = j / 56 * TAU, grow = 0.012 + 0.05 * (0.5 + 0.5 * Math.sin(a)); o.push(V(x, Math.sin(a) * (r + grow), Math.cos(a) * (r + grow * 1.2))); } return o; };
  sg.add(mesh(loft([ring(-0.062, 0.165), ring(-0.078, 0.18), ring(-0.078, 0.235), ring(-0.06, 0.258), ring(0.055, 0.258), ring(0.075, 0.245), ring(0.075, 0.20)], {}), MAT.shell));
  [1, -1].forEach(s => {
    /* Kanal vom Gehäuse nach vorn über Zylinder und Köpfe: am Motor befestigt */
    const g = new T.Group(); g.position.copy(crankP(0)); g.rotation.z = -SLOPE; P_SCROLL.g.add(g);
    const pr = (x, t, w0, w1, h) => [V(-x, h, s * w0), V(-x, t, s * (w0 + 0.03)), V(-x, t, s * (w1 - 0.03)), V(-x, t - 0.03, s * w1), V(-x, 0.075, s * w1)];
    g.add(mesh(loft([pr(0.335, 0.165, 0.125, 0.385, 0.165), pr(0.55, 0.205, 0.125, 0.40, 0.17), pr(0.78, 0.225, 0.125, 0.40, 0.17), pr(0.90, 0.25, 0.125, 0.33, 0.16), pr(0.965, 0.255, 0.125, 0.27, 0.14)], { open: true }), MAT.shell));
    g.add(mesh(loft([pr(0.335, 0.165, 0.125, 0.385, 0.165), pr(0.334, 0.10, 0.125, 0.385, 0.10)], { open: true }), MAT.shell));
    flow(rline([crankP(1.13, 0.05, s * 0.05), crankP(1.05, 0.1, s * 0.12), crankP(0.98, 0.22, s * 0.2), crankP(0.7, 0.19, s * 0.27), crankP(s > 0 ? 0.5 : 0.62, 0.14, s * 0.28), crankP(s > 0 ? 0.48 : 0.6, -0.2, s * 0.3), crankP(0.5, -0.34, s * 0.4)], 0.07, 5), { part: P_SCROLL, col: SYS.air, size: 0.012, gap: 0.09, v: 1.0, on: () => E.rpm > 200, rate: () => 0.3 + E.ne });
  });
})();
(function () {
  /* Spannrolle an einem Hebel mit elektrischem Stellmotor */
  P_IDLER.arm = new T.Group(); P_IDLER.g.add(P_IDLER.arm);
  /* Riemenschutz: weisse Haube hinter den Riemen */
  const n = [], a = LOWC.clone().add(V(-0.105, 0, 0)), b = UPC.clone().add(V(-0.105, 0, 0));
  const prof = (o, d) => { const r = []; for (let i = 0; i <= 14; i++) { const t = i / 14 * PI; r.push(V(b.x - o, b.y + Math.sin(t) * (RU + d), Math.cos(t) * (RU + d))); } for (let i = 0; i <= 14; i++) { const t = PI + i / 14 * PI; r.push(V(a.x - o, a.y + Math.sin(t) * (RL + d + 0.02), Math.cos(t) * (RL + d + 0.02))); } return r; };
  P_BGUARD.g.add(mesh(loft([prof(-0.2, 0.034), prof(0.0, 0.034), prof(0.025, 0.02), prof(0.03, -0.04)], {}), MAT.shell)); for (let i = 0; i < 6; i++) P_BGUARD.g.add(box(0.03, 0.02, 0.2, MAT.shell, a.x - 0.022 + (b.x - a.x) * (i + 0.7) / 6, lerp(a.y, b.y, (i + 0.7) / 6), 0));
  /* Hauptgetriebe am Fuss des Masts */
  P_XMSN.g.add(mesh(revolve([[0, 1.125], [0.09, 1.125], [0.135, 1.16], [0.165, 1.2], [0.165, 1.25], [0.18, 1.25], [0.18, 1.272], [0.165, 1.272], [0.145, 1.32], [0.09, 1.355], [0.09, 1.38], [0, 1.38]], { seg: 36 }), MAT.kase));
  for (let i = 0; i < 12; i++) { const t = i / 12 * TAU; P_XMSN.g.add(rod(V(Math.cos(t) * 0.172, 1.272, Math.sin(t) * 0.172), V(Math.cos(t) * 0.172, 1.282, Math.sin(t) * 0.172), 0.006, MAT.steel, 6)); }
  for (let i = 0; i < 9; i++) { const t = i / 9 * TAU + 0.2; const m = box(0.05, 0.07, 0.004, MAT.kase, Math.cos(t) * 0.155, 1.17, Math.sin(t) * 0.155); m.rotation.y = -t; P_XMSN.g.add(m); }      // Kühlrippen
  P_XMSN.g.add(rod(upperP(-0.13), upperP(-0.25), 0.062, MAT.kase, 24, 0.045));
  [1, -1].forEach(s => P_XMSN.g.add(rod(V(0.02, 1.2, s * 0.15), V(0.09, 1.04, s * 0.41), 0.014, MAT.frame, 10)));
})();
/* Kegelräder: Ritzel auf der Antriebswelle, Tellerrad auf der Rotorwelle */
const bevSpin = new T.Group();
function toothRing(r, h, n, w, mat, tilt) { const g = new T.Group(), m = new T.InstancedMesh(new T.BoxGeometry(w, h, TAU * r / n * 0.5), mat, n), o = new T.Object3D(); for (let i = 0; i < n; i++) { const a = i / n * TAU; o.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); o.rotation.set(0, -a, tilt || 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } g.add(m); return g; }
(function () {
  bevSpin.position.y = 1.225; P_GEARS2.g.add(bevSpin);
  bevSpin.add(mesh(revolve([[0.035, -0.012], [0.128, -0.012], [0.135, 0.006], [0.105, 0.022], [0.035, 0.022]], { seg: 44 }), MAT.gear)); const t = toothRing(0.121, 0.012, 51, 0.036, MAT.gear, -0.55); t.position.y = 0.017; bevSpin.add(t);
  bevSpin.add(rod(V(0, -0.08, 0), V(0, 0.24, 0), 0.031, MAT.steel, 20));
  /* Antriebswelle von der oberen Scheibe nach vorn ins Getriebe, mit Ritzel */
  const L = (UPC.x) / -cosS; msS.spin.add(rod(V(0.10, 0, 0), V(L - 0.055, 0, 0), 0.0215, MAT.steel, 18), mesh(revolve([[0, L - 0.095], [0.024, L - 0.095], [0.034, L - 0.13], [0, L - 0.13]], { axis: 'x', seg: 24 }), MAT.gear));
  const p = new T.Group(); p.rotation.z = -PI / 2; p.position.x = L - 0.112; const tr = toothRing(0.03, 0.036, 12, 0.009, MAT.gear, 0.28); p.add(tr); msS.spin.add(p);
  msS.spin.add(box(0.05, 0.004, 0.012, MAT.red, 0.16, 0.0215, 0));                                         // Farbmarke, damit man die Drehung sieht
  /* Heckrotorwelle: ein Stück, durch den ganzen Ausleger */
  const Lt = (UPC.x - H3.tailX) / cosS; tsS.spin.add(rod(V(-0.08, 0, 0), V(-Lt + 0.02, 0, 0), 0.0165, MAT.steel, 14)); for (let i = 1; i < 12; i++) tsS.spin.add(box(0.09, 0.003, 0.01, MAT.red, -0.1 - i * Lt / 12.5, 0.0165, 0));
  P_TSHAFT.g.add(mesh(revolve([[0.017, -0.05], [0.055, -0.05], [0.055, 0.05], [0.017, 0.05]], { axis: 'x', seg: 20 }), MAT.dark, -2.55, LINE.at(-2.55), 0));       // Dämpfer in der Mitte des Auslegers
})();
/* ---------- Riemen: Hülle um untere Scheibe, Spannrolle und obere Scheibe ---------- */
const IDR = 0.042, beltMeshes = []; let beltK = -1, idlerZ = 0;
const idlerSpin = new T.Group();
function hullOf(cs) {                              // äussere Tangentenlinie um Kreise [y, z, r]
  const pts = []; cs.forEach(c => { for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; pts.push([c[1] + c[2] * Math.cos(a), c[0] + c[2] * Math.sin(a)]); } });
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  pts.forEach(p => { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }); pts.slice().reverse().forEach(p => { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); });
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
function setBelts(k) {
  if (Math.abs(k - beltK) < 0.004) return; beltK = k;
  const hy = 0.255, zs = 0.155 + 0.052 * k; idlerZ = zs;                                    // Rolle drückt die Riemen von innen nach aussen
  const h = hullOf([[0, 0, RL + 0.003], [UPC.y - LOWC.y, 0, RU + 0.003], [hy, zs - IDR + 0.0, IDR * (0.6 + 0.4 * k)]]), sag = (1 - k) * 0.03, n = 96;
  let P = h.map(p => V(0, p[1], p[0])); P.push(P[0].clone()); const path = mkPath(P), Q = []; for (let i = 0; i <= n; i++) { const q = path.at(i / n, V(0, 0, 0)); const m = Math.max(0, 1 - Math.pow((q.y - 0.25) / 0.16, 2)); if (q.z < 0) q.z += sag * m; Q.push(q); }
  const g = new T.BufferGeometry(), pos = [], idx = [], w = 0.0062, d = 0.0085, dx = (UPC.x - LOWC.x) / (UPC.y - LOWC.y);
  for (let b = 0; b < NB; b++) {
    const off = (b - (NB - 1) / 2) * BW, st = pos.length / 3;
    for (let i = 0; i <= n; i++) { const a = Q[(i + n - 1) % n], c = Q[(i + 1) % n], ty = c.y - a.y, tz = c.z - a.z, l = Math.hypot(ty, tz) || 1, ny = -tz / l, nz = ty / l, s = (ny * (Q[i].y - 0.24) + nz * Q[i].z) > 0 ? 1 : -1, x = Q[i].y * dx + off;
      [[w, 0.001], [w * 0.55, -d], [-w * 0.55, -d], [-w, 0.001]].forEach(e => pos.push(x + e[0], Q[i].y + ny * s * e[1], Q[i].z + nz * s * e[1])); }
    for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const a = st + i * 4 + j, c = st + i * 4 + (j + 1) % 4; idx.push(a, c, c + 4, a, c + 4, a + 4); }
  }
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  if (!beltMeshes.length) { const m = mesh(g, MAT.belt, LOWC.x, LOWC.y, LOWC.z); m.userData.keep = true; P_BELTS.g.add(m); beltMeshes.push(m); } else { beltMeshes[0].geometry.dispose(); beltMeshes[0].geometry = g; }
  P_BELTS.path = path;
  P_IDLER.arm.position.set(LOWC.x + hy * dx, LOWC.y + hy, zs - IDR);
}
/* Farbmarken auf den Riemen zeigen, dass sie laufen */
const beltDots = []; const BELTM = new T.MeshBasicMaterial({ color: lin(0xffc83d), toneMapped: false });
(function () {
  idlerSpin.add(rod(V(-0.068, 0, 0), V(0.068, 0, 0), IDR, MAT.alu, 26), rod(V(-0.076, 0, 0), V(0.076, 0, 0), 0.012, MAT.steel, 12), box(0.002, 0.05, 0.008, MAT.red, -0.0692, 0, 0));
  P_IDLER.arm.add(idlerSpin); [1, -1].forEach(s => P_IDLER.arm.add(rod(V(s * 0.082, 0, 0), V(s * 0.082, -0.03, 0.15), 0.011, MAT.steel, 8)));
  P_IDLER.g.add(rod(V(LOWC.x - 0.1, LOWC.y + 0.225, 0.27), V(LOWC.x + 0.12, LOWC.y + 0.225, 0.27), 0.012, MAT.steel, 10), rod(V(LOWC.x + 0.16, LOWC.y + 0.225, 0.27), V(LOWC.x + 0.31, LOWC.y + 0.225, 0.27), 0.024, MAT.dark, 16));
  for (let i = 0; i < 4; i++) { const m = box(NB * BW * 0.98, 0.004, 0.02, BELTM); m.userData.keep = true; m.raycast = function () {}; P_BELTS.g.add(m); beltDots.push(m); }
  setBelts(1);
})();
let lowAng = 0, beltPh = 0;
const _b1 = V(0, 0, 0), _b2 = V(0, 0, 0);
function moveDots(du) {
  const path = P_BELTS.path; beltPh = mod(beltPh + du / path.len, 1); const dx = (UPC.x - LOWC.x) / (UPC.y - LOWC.y);
  beltDots.forEach((m, i) => { const u = (beltPh + i / 4) % 1; path.at(u, _b1); path.at(Math.min(1, u + 0.004), _b2); const ty = _b2.y - _b1.y, tz = _b2.z - _b1.z; m.position.set(LOWC.x + _b1.y * dx, LOWC.y + _b1.y, _b1.z); const l = Math.hypot(ty, tz) || 1; m.position.y += -tz / l * -0.003 * 0; m.rotation.x = -Math.atan2(ty, tz); m.position.addScaledVector(_b2.set(0, _b1.y - 0.24, _b1.z).normalize(), 0.003); });
}
/* untere Riemenscheibe und Gebläse sitzen fest auf der Kurbelwelle; von hinten gesehen dreht sie im Motorsystem um +x, am Helikopter also umgekehrt */
function driveTurn(a) { lowS.spin.rotation.x = -a; fanS.spin.rotation.x = -a; }
/* Triebstrang: eng und rot = gedrehter Winkel (rad) von Motor und Rotor seit dem letzten Bild */
const DR = { up: 0, shaft: 0 };
function turnDrive(eng, rot) {
  const slack = E.clutch < 0.15, u = slack ? 0 : (E.locked ? eng / PULLEY : Math.min(eng / PULLEY, Math.max(rot * BEVEL, eng / PULLEY * E.clutch)));
  DR.up += u; DR.shaft += rot * BEVEL; upS.spin.rotation.x = -DR.up; msS.spin.rotation.x = -DR.shaft; tsS.spin.rotation.x = -DR.shaft; freeS.spin.rotation.x = -DR.shaft;
  bevSpin.rotation.y += rot; moveDots(u * RU); idlerSpin.rotation.x -= u * RU / IDR;
}
