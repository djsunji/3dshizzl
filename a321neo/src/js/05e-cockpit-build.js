/* ====================== COCKPIT: GRUNDKÖRPER, HEBEL, SITZE, LICHT ====================== */
const COCKPIT = { thr: [], sb: null, flap: null, trim: [], stick: [], ped: [] };
(function () {
  const S = [], SD = [], G = [], BK = [], ME = [], GR = [], DK = [];
  const quad = (a, b, c3, d) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([a, b, c3, a, c3, d].flatMap(p => [p.x, p.y, p.z]), 3)); g.computeVertexNormals(); return g; };
  const fan = pts => { const g = new T.BufferGeometry(), a = []; for (let i = 1; i < pts.length - 1; i++) a.push(pts[0], pts[i], pts[i + 1]); g.setAttribute('position', new T.Float32BufferAttribute(a.flatMap(p => [p.x, p.y, p.z]), 3)); g.computeVertexNormals(); return g; };
  const shapeXY = (pts, z) => { const sh = new T.Shape(); pts.forEach((p, i) => i ? sh.lineTo(p[0], p[1]) : sh.moveTo(p[0], p[1])); return new T.ShapeGeometry(sh).translate(0, 0, z); };
  const beam = (a, b, w, t) => { const d = b.clone().sub(a), L = d.length(), g = new T.BoxGeometry(t, L, w); g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()))); const m = a.clone().add(b).multiplyScalar(0.5); return g.translate(m.x, m.y, m.z); };

  /* Boden mit Teppich, Fussraum, Knieverkleidung */
  const CARPET = (function () { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d'); x.fillStyle = '#2b323a'; x.fillRect(0, 0, 256, 256); let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 12000; i++) { const v = 26 + (r() * 34 | 0); x.fillStyle = 'rgba(' + v + ',' + (v + 5) + ',' + (v + 12) + ',0.6)'; x.fillRect(r() * 256, r() * 256, 1.4, 1.4); } const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; })();
  c.add(gridGeo(stepsBy(2.50, 3.95 + RW, 0.1), range(-1, 1, 12), (x, u) => [x, CFL + 0.003, u * ckW(x, CFL, 0.072)], { uv: (x, u) => [x * 2.4, u * ckW(x, CFL) * 2.4], flip: true }), c.m(0xffffff, { map: CARPET, metal: 0, rough: 0.96 }), null, 'Floor', { cast: false });
  SD.push(gridGeo(range(CFL, -0.24, 4), range(-1, 1, 12), (y, u) => [2.52, y, u * Math.min(1.0, ckW(2.52, y, 0.07))]));
  [[1, 2], [3, 4]].forEach(q => { const b0 = MIPB[q[0]], b1 = MIPB[q[1]]; SD.push(quad(b0, b1, V(2.52, -0.24, b1.z), V(2.52, -0.24, b0.z))); });
  SIDES.forEach(s => SD.push(shapeXY([[2.52, CFL], [MIPB[1].x, CFL], [MIPB[1].x, MIP_YB], [2.52, -0.24]], 0.995 * s)));

  /* Mittelsockel: Seitenwände, Front, Rückseite, Kantenleisten */
  const pedSide = [[2.758, CFL], [2.758, MIP_YB], [PED_X0, PED_Y0], [PED_X1, PED_Y], [PED_X2, PED_Y], [PED_X2, CFL]];
  SIDES.forEach(s => { S.push(shapeXY(pedSide, PED_Z * s)); DK.push(rbox(PED_X2 - PED_X1, 0.012, 0.014, 0.005, (PED_X1 + PED_X2) / 2, PED_Y + 0.002, (PED_Z - 0.002) * s)); DK.push(beam(V(PED_X0, PED_Y0 + 0.002, (PED_Z - 0.002) * s), V(PED_X1, PED_Y + 0.002, (PED_Z - 0.002) * s), 0.014, 0.012)); });
  S.push(box(0.004, MIP_YB - CFL, PED_Z * 2, 2.758, (MIP_YB + CFL) / 2, 0), box(0.004, PED_Y - CFL, PED_Z * 2, PED_X2, (PED_Y + CFL) / 2, 0));
  /* MCDU-Gehäuse auf der Schräge */
  const mcdF = [];
  SIDES.forEach(s => { const P = MCF, X = s > 0 ? 0.092 : 0.408, Y = P.H / 2 + 0.002, M = P.frameAt(X, Y); const g = box(0.152, 0.234, 0.012, X, Y, 0.006).applyMatrix4(M); BK.push(g); mcdF.push(M.clone().multiply(new T.Matrix4().makeTranslation(X - 0.073, Y - 0.114, 0.0125))); });

  /* Seitenkonsolen */
  const Y18 = (0.18 - MIP_YB) / MIP_CA;
  CON.forEach(P => {
    const s = P.side, front = [];
    for (let X = 0; X <= MIP.s[2]; X += 0.02) { const p = MIP.pt(s > 0 ? X : MIP.W - X, Y18); if (Math.abs(p.z) >= CON_Z && Math.abs(p.z) <= ckW(p.x, 0.18, 0.072)) front.push(p); }
    front.sort((a, b) => Math.abs(a.z) - Math.abs(b.z)); front.forEach(p => { p.x += 0.004; });
    const end = front[front.length - 1], wall = []; for (let x = end.x; x < 3.95; x += 0.05) wall.push(V(x, 0.18, s * ckW(x, 0.18, 0.072)));
    wall.push(V(3.95, 0.18, s * ckW(3.95, 0.18, 0.072)));
    const poly = [V(3.95, 0.18, CON_Z * s), V(front[0].x, 0.18, CON_Z * s)].concat(front, wall);
    const loc = poly.map(p => [s > 0 ? CON_Z + CON_W - p.z : -CON_Z - p.z, 3.95 - p.x]);
    if (s < 0) loc.reverse();
    const sg = uvLoc(shapeXY(loc, 0), P); P.plateG = () => sg.clone().applyMatrix4(P.frameAt(0.3, 0.5));
    S.push(quad(V(front[0].x, CFL, CON_Z * s), V(3.95, CFL, CON_Z * s), V(3.95, 0.18, CON_Z * s), V(front[0].x, 0.18, CON_Z * s)));
    /* hintere Stirnseite: die Konsole endet hinter dem Sitz, dahinter bleibt der Boden bis zur Rückwand frei */
    S.push(gridGeo(range(CFL, 0.18, 5), [0, 1], (y, f) => [3.95, y, s * lerp(CON_Z, ckW(3.95, y, 0.072), f)]));
    DK.push(rbox(3.95 - front[0].x, 0.014, 0.016, 0.006, (3.95 + front[0].x) / 2, 0.181, CON_Z * s));
  });

  /* Blendschutz: Abdeckung fällt von der Vorderkante zur Unterkante der Frontscheibe ab (so bleibt die Sicht über die Nase frei),
     Kantenwülste, Unterseite und Stirnseiten */
  const H0 = offPoly(GSP, 0, MIP_YT);
  const topPt = X => GSF.pt(X, GSF.H);
  /* vorderste Station, an der die Schürze noch 5 cm unter der Haut und 3 cm innerhalb der Seitenwand liegt */
  const GS_YF = 0.48, gsFront = z => { const az = Math.max(0.03, Math.abs(z)); let a = 1.0, b = 2.8; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (halfW(m, GS_YF) >= az + 0.03 && yOfZ(m, az, true) >= GS_YF + 0.05) b = m; else a = m; } return b + RW; };
  /* Schürze unter der Vorderkante bis zur Haut, damit man von aussen durch den unteren Scheibenrand nicht ins Leere sieht */
  G.push(gridGeo(uniq(GSF.s.concat(range(0, GSF.W, 48))), [0, 1], (X, f) => { const p = topPt(X), xf = Math.min(p.x - 0.05, gsFront(p.z)), xb = xf; return [lerp(xf, xb, f), lerp(GS_YF, 0.30, f), p.z]; }));
  G.push(gridGeo(uniq(GSF.s.concat(range(0, GSF.W, 48))), range(0, 1, 8), (X, f) => { const p = topPt(X), xf = Math.min(p.x - 0.05, gsFront(p.z)), g = f < 0.06 ? f * f / 0.12 : f - 0.03; return [lerp(p.x, xf, f), 0.605 - (0.605 - GS_YF) * g / 0.97, p.z]; }));
  G.push(tube(GST.map(p => p.clone().add(V(0.004, -0.004, 0))), 0.008, { dens: 30, rs: 8, tension: 0.02 }), tube(GSB.map(p => p.clone().add(V(-0.002, 0.002, 0))), 0.0045, { dens: 30, rs: 6, tension: 0.02 }));
  G.push(gridGeo(range(0, GSB.length - 1, (GSB.length - 1) * 6), [0, 1], (t, f) => { const i = Math.min(GSB.length - 2, Math.floor(t)), k = t - i, a = H0[i].clone().lerp(H0[i + 1], k), b = GSB[i].clone().lerp(GSB[i + 1], k); return a.lerp(b, f).toArray(); }));
  [0, GSB.length - 1].forEach(i => { const b = GSB[i], t = GST[i], h = H0[i], xf = Math.min(t.x - 0.05, gsFront(t.z)); G.push(fan([h, b, t, V(xf, GS_YF, t.z)])); });

  /* Überkopfkasten */
  const oy = x => OVH_O.y + (x - OVH_O.x) * OVH_V.y / OVH_V.x, x1 = OVH_O.x + OVH.H * OVH_V.x;
  SIDES.forEach(s => S.push(gridGeo(stepsBy(OVH_O.x, x1, 0.06), [0, 1], (x, f) => [x, lerp(oy(x) - 0.002, ckY(x, 0.40) - 0.06, f), 0.40 * s])));
  [OVH_O.x, x1].forEach(x => S.push(gridGeo(range(-0.40, 0.40, 10), [0, 1], (z, f) => [x, lerp(oy(x), ckY(x, z) - 0.06, f), z])));
  SIDES.forEach(s => DK.push(rod(V(OVH_O.x, OVH_O.y - 0.004, 0.40 * s), V(x1, oy(x1) - 0.004, 0.40 * s), 0.008, 10)));
  [OVH_O.x, x1].forEach(x => DK.push(rod(V(x, oy(x) - 0.004, 0.40), V(x, oy(x) - 0.004, -0.40), 0.008, 10)));
  /* Mittelpfosten: Kompass und Augenpunktanzeige */
  const EYX = (function () { let a = 1.3, b = 2.3; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (FT(m) - 0.07 < 0.90) a = m; else b = m; } return b + RW + 0.02; })();
  BK.push(box(0.05, 0.05, 0.06, 2.06 + RW, 1.045, 0), box(0.012, 0.03, 0.03, EYX, 0.885, 0)); ME.push(sph(0.007, EYX + 0.01, 0.865, 0.013, 1, 1, 1, 10, 8));
  c.add(sph(0.007, EYX + 0.01, 0.865, -0.013, 1, 1, 1, 10, 8), CKM.RED, null, 'Eye position indicator', { cast: false });

  /* Rückwand mit Tür, Beobachtersitz, Feuerlöscher */
  const xb = 3.95 + RW, wall = new T.Shape(); wall.moveTo(-ckW(xb, CFL, 0.06), CFL);
  for (let i = 0; i <= 24; i++) { const y = lerp(CFL, FT(3.95) - 0.06, i / 24); wall.lineTo(-ckW(xb, y, 0.06), y); }
  for (let i = 24; i >= 0; i--) { const y = lerp(CFL, FT(3.95) - 0.06, i / 24); wall.lineTo(ckW(xb, y, 0.06), y); }
  const door = new T.Path(); door.moveTo(-0.41, CFL); door.lineTo(-0.41, CFL + 1.96); door.lineTo(0.41, CFL + 1.96); door.lineTo(0.41, CFL); wall.holes.push(door);
  const wg = new T.ShapeGeometry(wall); wg.rotateY(PI / 2); wg.translate(xb, 0, 0);
  c.add(wg, c.m(0x8a96a1, { metal: 0.05, rough: 0.8 }), null, 'Rear wall', { cast: false });
  const mDoor = c.m(0x6d7a86, { metal: 0.1, rough: 0.6 });
  c.add(merge([box(0.045, 1.95, 0.80, xb + 0.03, CFL + 0.975, 0), box(0.006, 0.62, 0.60, xb + 0.005, CFL + 1.42, 0), box(0.006, 0.70, 0.60, xb + 0.005, CFL + 0.52, 0)]), mDoor, null, 'Cockpit door');
  DK.push(box(0.05, 0.03, 0.86, xb + 0.01, CFL + 1.975, 0), box(0.05, 1.98, 0.03, xb + 0.01, CFL + 0.99, 0.425), box(0.05, 1.98, 0.03, xb + 0.01, CFL + 0.99, -0.425));
  ME.push(box(0.03, 0.025, 0.14, xb - 0.005, CFL + 1.02, -0.27), cyl(0.012, 0.012, 0.02, 'x', xb - 0.002, CFL + 1.55, 0, 12));
  const FAB = (function () { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'); x.fillStyle = '#39465a'; x.fillRect(0, 0, 128, 128); for (let i = 0; i < 128; i += 2) { x.fillStyle = i % 4 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.12)'; x.fillRect(i, 0, 1, 128); x.fillRect(0, i, 128, 1); } let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 3000; i++) { x.fillStyle = 'rgba(0,0,0,' + (r() * 0.2) + ')'; x.fillRect(r() * 128, r() * 128, 1, 1); } const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(3, 3); t.anisotropy = 4; return t; })();
  const mFab = c.m(0xffffff, { map: FAB, metal: 0, rough: 0.95 }), mLeath = c.m(0x1d2127, { metal: 0.05, rough: 0.55 });
  const FB = [], LE = [];
  FB.push(rbox(0.06, 0.42, 0.44, 0.03, 3.91 + RW, 0.06, 0.80), rbox(0.06, 0.52, 0.44, 0.03, 3.915 + RW, 0.62, 0.80), rbox(0.06, 0.18, 0.30, 0.03, 3.915 + RW, 0.98, 0.80));
  ME.push(box(0.03, 0.03, 0.5, 3.925 + RW, -0.20, 0.80));
  c.add(merge([cyl(0.055, 0.055, 0.34, 'y', 3.86 + RW, -0.21, 1.20, 18), sph(0.055, 3.86 + RW, -0.04, 1.20, 1, 0.45, 1, 16, 8)]), CKM.RED, null, 'Fire extinguisher');
  BK.push(cyl(0.02, 0.025, 0.06, 'y', 3.86 + RW, 0.02, 1.20, 10), box(0.06, 0.025, 0.02, 3.835 + RW, 0.05, 1.20)); ME.push(box(0.02, 0.03, 0.14, 3.92 + RW, -0.12, 1.20), box(0.02, 0.03, 0.14, 3.92 + RW, -0.30, 1.20));

  /* Pilotensitze: Gestell auf Schienen, Sitzfläche, Lehne mit Wangen, Kopfstütze, Armlehnen, Gurte */
  SIDES.forEach(s => {
    const zc = 0.56 * s;
    [-1, 1].forEach(q => ME.push(box(0.80, 0.022, 0.04, 3.48, CFL + 0.011, zc + q * 0.17)));
    BK.push(rbox(0.38, 0.34, 0.36, 0.03, 3.52, CFL + 0.19, zc), rbox(0.46, 0.05, 0.44, 0.02, 3.47, -0.04, zc));
    FB.push(rbox(0.50, 0.10, 0.46, 0.04, 3.44, 0.01, zc, { rz: -0.05 }));
    [-1, 1].forEach(q => FB.push(rbox(0.46, 0.06, 0.07, 0.03, 3.44, 0.065, zc + q * 0.215, { rz: -0.05 })));
    const bk = (w, h, d, x, y, z, rz) => rbox(w, h, d, Math.min(0.045, w / 2.2), x, y, z, { rz: rz == null ? -0.2 : rz });
    FB.push(bk(0.13, 0.78, 0.44, 3.745, 0.47, zc), bk(0.11, 0.62, 0.08, 3.705, 0.44, zc + 0.225), bk(0.11, 0.62, 0.08, 3.705, 0.44, zc - 0.225), bk(0.12, 0.20, 0.30, 3.85, 0.97, zc));
    LE.push(bk(0.06, 0.70, 0.46, 3.815, 0.47, zc));
    [-1, 1].forEach(q => { LE.push(rbox(0.34, 0.055, 0.075, 0.025, 3.52, 0.24, zc + q * 0.285)); BK.push(box(0.05, 0.18, 0.03, 3.69, 0.16, zc + q * 0.285)); });
    [-1, 1].forEach(q => { GR.push(beam(V(3.72, 0.86, zc + q * 0.09), V(3.63, 0.13, zc + q * 0.065), 0.045, 0.006), beam(V(3.62, 0.075, zc + q * 0.21), V(3.36, 0.075, zc + q * 0.02), 0.04, 0.006)); });
    GR.push(beam(V(3.22, 0.07, zc), V(3.33, 0.075, zc), 0.04, 0.006)); BK.push(cyl(0.028, 0.028, 0.012, 'y', 3.34, 0.082, zc, 20)); ME.push(cyl(0.011, 0.011, 0.004, 'y', 3.34, 0.09, zc, 14));
  });
  c.add(merge(FB), mFab, null, 'Pilot seats'); c.add(merge(LE), mLeath, null, 'Pilot seats');
  c.add(merge(GR), c.m(0x1f2a36, { metal: 0, rough: 0.85 }), null, 'Harnesses', { cast: false });

  /* Seitenruderpedale */
  SIDES.forEach(s => { const g = new T.Group(); c.g.add(g); COCKPIT.ped.push(g); [-1, 1].forEach(q => { const p = new T.Group(); p.position.set(2.62, -0.30, 0.56 * s + q * 0.09); g.add(p); c.add(rbox(0.024, 0.20, 0.085, 0.01, 0, 0, 0, { rz: 0.35 }), CKM.BLK, p, 'Rudder pedals'); c.add(rod(V(0, 0.02, 0), V(-0.10, 0.04, 0), 0.008, 8), CKM.MET, p, 'Rudder pedals'); p.userData.q = q * s; }); });

  /* Schubhebel, Störklappen- und Klappenhebel, Trimmräder */
  [0.035, -0.035].forEach((z, k) => {
    const g = new T.Group(); g.position.set(TL_PX, PED_Y - TL_D, z); c.g.add(g); COCKPIT.thr.push(g);
    const o = k ? -1 : 1;
    c.add(box(0.016, 0.33, 0.012, 0, 0.165, 0), CKM.MET, g, 'Thrust levers ' + (k + 1));
    c.add(merge([rbox(0.05, 0.08, 0.042, 0.013, 0, 0.35, 0), rbox(0.028, 0.03, 0.044, 0.008, 0.012, 0.395, 0)]), CKM.GRIP, g, 'Thrust levers ' + (k + 1));
    c.add(rbox(0.012, 0.05, 0.034, 0.005, -0.032, 0.334, 0), CKM.BLK, g, 'Reverser latch');
    c.add(cyl(0.0065, 0.0065, 0.006, 'z', 0.004, 0.362, o * 0.0225, 14), CKM.RED, g, 'A/THR disconnect button');
    c.add(box(0.018, 0.003, 0.02, 0, 0.3905, 0), CKM.WH, g, 'Thrust levers ' + (k + 1));
  });
  { const g = new T.Group(); g.position.set(SB_PX, PED_Y - SB_D, 0.134); c.g.add(g); COCKPIT.sb = g; c.add(box(0.012, 0.21, 0.01, 0, 0.105, 0), CKM.MET, g, 'Speed brake lever'); c.add(merge([rbox(0.03, 0.022, 0.066, 0.008, 0, 0.215, 0)]), CKM.GRIP, g, 'Speed brake lever'); }
  { const g = new T.Group(); g.position.set(SB_PX, PED_Y - SB_D, -0.134); c.g.add(g); COCKPIT.flap = g; c.add(box(0.012, 0.21, 0.01, 0, 0.105, 0), CKM.MET, g, 'Flap lever'); c.add(rbox(0.052, 0.028, 0.036, 0.009, 0, 0.215, 0), CKM.WH, g, 'Flap lever'); c.add(box(0.054, 0.006, 0.037, 0, 0.21, 0), CKM.BLK, g, 'Flap lever'); }
  SIDES.forEach(s => {
    const g = new T.Group(); g.position.set(3.21, PED_Y - 0.07, 0.234 * s); c.g.add(g); COCKPIT.trim.push(g);
    const rim = []; for (let i = 0; i < 36; i++) { const a = i / 36 * TAU; rim.push(box(0.012, 0.006, 0.026, Math.cos(a) * 0.12, Math.sin(a) * 0.12, 0, { rz: a })); }
    c.add(merge([cyl(0.117, 0.117, 0.022, 'z', 0, 0, 0, 48)].concat(rim)), CKM.GRIP, g, 'Trim wheel');
    c.add(box(0.03, 0.007, 0.027, 0, 0.121, 0), CKM.WH, g, 'Trim wheel');
  });

  /* Sidesticks, Bugradlenkung, Sauerstoffmasken-Kästen */
  SIDES.forEach(s => {
    const g = new T.Group(); g.position.set(3.29, 0.18, 1.04 * s); c.g.add(g); COCKPIT.stick.push(g);
    c.add(lathe([[0.046, 0], [0.044, 0.008], [0.036, 0.014], [0.038, 0.02], [0.029, 0.027], [0.031, 0.033], [0.022, 0.04], [0.016, 0.05], [0.0001, 0.052]], 24), CKM.BLK, g, 'Sidestick ' + (s > 0 ? 'Captain' : 'Copilot'));
    c.add(cyl(0.011, 0.013, 0.05, 'y', 0, 0.065, 0, 12), CKM.BLK, g, 'Sidestick');
    const grip = new T.Group(); grip.position.set(0, 0.12, 0); grip.rotation.z = 0.2; g.add(grip);
    c.add(merge([sph(0.026, 0, 0, 0, 1.1, 2.6, 1.0, 18, 14), sph(0.024, 0.004, 0.055, 0, 1.15, 0.7, 1.05, 16, 10)]), CKM.GRIP, grip, 'Sidestick');
    c.add(cyl(0.0085, 0.0085, 0.008, 'y', -0.006, 0.072, -0.008 * s, 14), CKM.RED, grip, 'Priority button');
    c.add(rbox(0.012, 0.028, 0.02, 0.004, -0.028, 0.02, 0), CKM.BLK, grip, 'Radio button');
    const t = new T.Group(); t.position.set(TIL_X, 0.18, TIL_Z * s); c.g.add(t);
    c.add(merge([cyl(0.03, 0.036, 0.02, 'y', 0, 0.01, 0, 18), cyl(0.066, 0.066, 0.012, 'y', 0, 0.028, 0, 32), cyl(0.009, 0.009, 0.03, 'y', 0.05, 0.048, 0, 10)]), CKM.BLK, t, 'Nose wheel steering (tiller)');
    BK.push(box(0.12, 0.075, 0.155, 3.62, 0.218, OXB_Z * s)); c.add(merge([box(0.03, 0.004, 0.05, 3.60, 0.257, OXB_Z * s + 0.03), box(0.03, 0.004, 0.05, 3.64, 0.257, OXB_Z * s - 0.03)]), CKM.WH, null, 'Oxygen mask box', { cast: false });
  });

  /* Fensterrahmen: Laibung zwischen Haut und Verkleidung */
  const RV = [];
  SIDES.forEach(side => CWIN.forEach(W => {
    const ring = cwRing(W, side, 0.008, 24).map(q => ({ x: q.x, t: tOfP(q.x, q.y, q.z) }));
    ring.push(ring[0]);
    RV.push(gridGeo(range(0, ring.length - 1, ring.length - 1), [0, 1], (i, f) => { const r = ring[Math.round(i)], q = fpt(r.x, r.t, lerp(-0.004, -0.085, f)); q[0] += RW; return q; }));
  }));
  c.add(merge(RV), c.m(0x2f363e, { metal: 0.1, rough: 0.7 }), null, 'Window frame', { cast: false });

  /* Flächen aufbauen */
  buildPanel(MIP, 'Instrument panel'); buildPanel(GSF, 'Glareshield with FCU and EFIS', { rough: 0.8 }); buildPanel(PED, 'Centre pedestal'); buildPanel(MCF, 'Centre pedestal');
  mcdF.forEach(M => { MCD.frameAt = () => M; MCD.plateG = () => uvLoc(new T.PlaneGeometry(MCD.W, MCD.H).translate(MCD.W / 2, MCD.H / 2, 0), MCD).applyMatrix4(M); buildPanel(MCD, 'MCDU', { noCast: true }); });
  buildPanel(OVH, 'Overhead panel'); CON.forEach(P => buildPanel(P, 'Side console')); buildPanel(CBP, 'Circuit breaker panel', { noCast: true });
  c.add(merge(S), CKM.S, null, 'Instrument panel, pedestal, consoles'); c.add(merge(SD), CKM.SD, null, 'Footwell'); c.add(merge(G), CKM.G, null, 'Glareshield with FCU and EFIS');
  c.add(merge(BK), CKM.BLK, null, 'Cockpit'); c.add(merge(ME), CKM.MET, null, 'Cockpit'); c.add(merge(DK), CKM.SD, null, 'Cockpit');
  /* Raumlicht im Cockpit (immer vorhanden, damit sich die Zahl der Lichter nie ändert) */
  const L = new T.PointLight(0xfff0dc, 0.85, 3.4, 2); L.position.set(3.55 + CKDX, 1.05, 0); scene.add(L); COCKPIT.light = L;
})();

/* Innenraumlicht: Im geschlossenen Cockpit kommt das indirekte Licht (Himmel, Umgebung) nur durch die Scheiben.
   Ein Verdeckungsfeld über der Lage im Cockpit dunkelt Fussraum, Boden und Oberseiten ab; Sonne und Lampen bleiben.
   OCC.value = 1 bei geschlossenem Rumpf, 0 bei Schnitt oder durchsichtigem Rumpf. */
const OCC = { value: 1 };
const OCC_GLSL = `
uniform float uOcc; varying vec3 vOccP; varying vec3 vOccN;
float ckOcc(vec3 p, vec3 n) {
  float h = smoothstep(-0.45, 1.0, p.y), o = mix(0.20, 0.46, h);
  o *= mix(0.50, 1.0, clamp(smoothstep(1.81, 2.41, p.x) + smoothstep(-0.05, 0.30, p.y), 0.0, 1.0));
  o *= 1.0 - 0.38 * max(n.y, 0.0);
  float sz = p.z >= 0.0 ? 1.0 : -1.0;
  o += 0.24 * max(-n.x, 0.0) * smoothstep(0.20, 0.90, p.y);
  o += 0.20 * max(n.z * sz, 0.0) * smoothstep(0.30, 0.95, p.y) * smoothstep(2.00, 2.50, p.x);
  o += 0.12 * max(-n.y, 0.0) * smoothstep(0.90, 1.30, p.y);
  return clamp(o, 0.08, 1.0);
}`;
/* Lichtschleife: Richtungslichter ohne Schatten (Gegenlicht) wirken im geschlossenen Cockpit nur gedämpft */
const OCC_LFB = (function () {
  const s = T.ShaderChunk.lights_fragment_begin, i = s.indexOf('i < NUM_DIR_LIGHTS'), j = s.indexOf('RE_Direct( directLight', i);
  return s.slice(0, j) + '#if ( UNROLLED_LOOP_INDEX >= NUM_DIR_LIGHT_SHADOWS )\n\t\tdirectLight.color *= ckK;\n\t\t#endif\n\t\t' + s.slice(j);
})();
function occCompile(sh) {
  sh.uniforms.uOcc = OCC;
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOccP; varying vec3 vOccN;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOccP = (modelMatrix * vec4(transformed, 1.0)).xyz; vOccN = mat3(modelMatrix) * objectNormal;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + OCC_GLSL)
    .replace('#include <lights_fragment_begin>', 'float ckK = mix(1.0, ckOcc(vOccP, normalize(vOccN) * faceDirection), uOcc);\n' + OCC_LFB)
    .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= ckK; reflectedLight.indirectSpecular *= ckK;');
}
function occPatch(m) { if (m && m.isMeshStandardMaterial && m.onBeforeCompile !== occCompile) { m.onBeforeCompile = occCompile; m.needsUpdate = true; } }
byId.cockpit.g.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(occPatch); });
byId.rumpf.g.traverse(o => { if (o.isMesh && o.userData.sub === 'Cockpit lining') occPatch(o.material); });

/* ---------- Zustand auf Hebel, Schalter und Leuchttasten übertragen ---------- */
COCKPIT.anim = function (A) {
  const run = k => A.n2[k] > 0.5, pwr = A.apuN > 0.95 || A.ext || run(0) || run(1);
  const th = A.rev > 0.05 ? -0.30 - 0.22 * sstep(0, 1, A.rev) : -0.30 + A.thr * 0.65;
  COCKPIT.thr.forEach(g => { g.rotation.z = th; });
  if (COCKPIT.sb) { COCKPIT.sb.rotation.z = 0.30 - 0.55 * A.sb; COCKPIT.sb.position.y = PED_Y - SB_D + (A.gsCmd ? 0.012 : 0); }
  if (COCKPIT.flap) COCKPIT.flap.rotation.z = 0.28 - [0, 1, 1, 2, 3, 4][A.conf] * 0.14;
  COCKPIT.trim.forEach(g => { g.rotation.z = A.ths * 0.9; });
  if (COCKPIT.stick[0]) { COCKPIT.stick[0].rotation.x = -A.roll * 0.28; COCKPIT.stick[0].rotation.z = -A.pitch * 0.28; }
  COCKPIT.ped.forEach(g => g.children.forEach(p => { p.position.x = 2.62 - p.userData.q * A.yaw * 0.03; }));
  const mv = (k, f) => (CK.mov[k] || []).forEach(f);
  mv('gearLever', g => { g.position.y = A.gearCmd ? -0.045 : 0.045; });
  mv('eng1', g => { g.rotation.x = A.eng[0] ? -0.45 : 0.45; }); mv('eng2', g => { g.rotation.x = A.eng[1] ? -0.45 : 0.45; });
  mv('pbrk', g => { g.rotation.z = !A.air && A.ias < 1 && A.thr < 0.05 ? -PI / 2 : 0; });
  const tg = (k, p) => mv(k, g => { g.rotation.x = -p * 0.5; });
  const any = run(0) || run(1);
  tg('tStrobe', A.air ? 1 : 0); tg('tBeacon', any || A.lights ? 1 : -1); tg('tNav', pwr ? 1 : 0); tg('tRwy', A.lights ? 1 : -1); tg('tLand', A.lights ? 1 : -1); tg('tNose', A.lights ? 1 : -1);
  tg('tSeat', any || A.air ? 1 : -1); tg('tSmoke', 0); tg('tExit', any || A.air ? 0 : -1);
  const appr = A.air && A.gearCmd, door = !A.air && A.door > 0.5;
  const LT = {
    apuOn: A.apu, apuStart: A.apu && A.apuN < 0.95, apuAvail: A.apuN > 0.95, apuBleed: A.apuN > 0.95 && !any, extOn: A.ext, extAvail: false, yElec: A.yelec,
    hydF1: !run(0), hydF2: !run(1), genF1: !run(0), genF2: !run(1), gearUnlk: A.gear > 0.01 && A.gear < 0.99, gearDown: A.gear >= 0.99,
    abMAX: !A.air && A.thr > 0.5, abMED: appr, abLO: false, ap1: A.air, ap2: appr, athr: any, fd: true, fcuLoc: appr, appr, ecpHyd: !door, ecpDoor: door
  };
  Object.keys(CK.lit).forEach(k => { const on = pwr && !!LT[k]; CK.lit[k].forEach(m => setLit(m, on)); });
};
