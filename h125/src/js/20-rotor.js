/* H125, Teil 20: Hauptrotor mit Starflex-Kopf, Taumelscheibe, Hauptgetriebe, Wellen, Heckrotor. Alles, was sich dreht, hat eigene Gruppen (MOV).
   Mastsystem MA: Ursprung in der Nabe, Mast 3° nach vorn geneigt. Azimut psi: 0 hinten, 90 links, 180 vorn, 270 rechts. Im Blattsystem zeigt x nach aussen, y nach oben, z in Drehrichtung (Vorderkante). */
const P_BL = part('main-blades', 'rotor'), P_STAR = part('star', 'rotor'), P_SLEEVE = part('sleeves', 'rotor'), P_BEAR = part('spherical-bearings', 'rotor'), P_FREQ = part('frequency-adapters', 'rotor'), P_DOME = part('vibration-absorber', 'rotor'), P_MAST = part('mast', 'rotor');
const P_SWN = part('swash-fixed', 'ctl'), P_SWR = part('swash-rotating', 'ctl'), P_LINK = part('pitch-links', 'ctl');
const P_MGB = part('mgb', 'trans'), P_MGI = part('mgb-gears', 'trans'), P_MSUS = part('mgb-suspension', 'trans'), P_ESH = part('engine-shaft', 'trans'), P_RBR = part('rotor-brake', 'trans'), P_OILC = part('oil-cooler', 'trans');
const P_TDS = part('tail-shaft', 'tail'), P_TGB = part('tail-gearbox', 'tail'), P_TBL = part('tail-blades', 'tail'), P_TSP = part('tail-pitch', 'tail');
const TILT = -3 * D2R;
const inMast = p => { p.g.position.set(0, H.hub, 0); p.g.rotation.z = TILT; return p.g; };
[P_BL, P_STAR, P_SLEEVE, P_BEAR, P_FREQ, P_DOME, P_MAST, P_SWN, P_SWR, P_LINK].forEach(inMast);
const RB = 0.20, HORN = { x: 0.13, z: 0.215 }, HAZ = Math.atan2(HORN.z, RB + HORN.x), SWY = -0.375, SWR = Math.hypot(RB + HORN.x, HORN.z) * 0.80;
const spinner = (p, f) => { const g = new T.Group(); p.g.add(g); (MOV[f] || (MOV[f] = [])).push(g); return g; };
(function () {
  /* ---------- Blätter ---------- */
  const { naca } = window.H125foil, N = 20;
  const chordAt = r => r < 0.80 ? 0.10 : r < 1.32 ? lerp(0.10, H.c, sstep(0.80, 1.32, r)) : H.c, thk = r => r < 0.80 ? 0.55 : r < 1.32 ? lerp(0.55, 0.12, sstep(0.80, 1.25, r)) : lerp(0.12, 0.09, (r - 1.32) / 4);
  const ring = r => { const c = chordAt(r), t = thk(r), a = -12 * (r / H.R - 0.75) * D2R * sstep(0.8, 1.4, r), out = [], le = c * 0.27, sn = Math.sin(a), cs = Math.cos(a); const pt = (x, h) => { const z = le - x * c, y = h * c; return V(r, y * cs + z * sn, z * cs - y * sn); };
    for (let i = 0; i <= N; i++) { const x = (1 - Math.cos(i / N * PI)) / 2; out.push(pt(1 - x, naca(1 - x, t))); } for (let i = 1; i < N; i++) { const x = (1 - Math.cos(i / N * PI)) / 2; out.push(pt(x, -naca(x, t))); } return out; };
  const st = []; for (let r = 0.72; r < 1.36; r += 0.06) st.push(r); for (let i = 0; i <= 26; i++) st.push(lerp(1.40, H.R - 0.05, i / 26)); st.push(H.R - 0.015, H.R);
  const R = st.map(ring); R[R.length - 1] = R[R.length - 1].map((p, i) => V(p.x, p.y * 0.4, p.z * 0.97 - 0.004));
  const le = j => Math.abs(j - N) <= 4;
  const bgeo = loft(R, { solid: true, capA: true, capB: true, mats: (i, j) => st[i] > H.R - 0.33 && st[i] < H.R - 0.02 ? 2 : le(j) && st[i] > 1.4 ? 1 : 0 });
  const bp = bgeo.attributes.position, bend = new Float32Array(bp.count * 3); for (let i = 0; i < bp.count; i++) { const k = Math.max(0, bp.getX(i) - 0.9) / (H.R - 0.9); bend[i * 3 + 1] = -0.46 * Math.pow(k, 1.9); bend[i * 3] = -0.03 * k * k; }
  bgeo.morphAttributes.position = [new T.BufferAttribute(bend, 3)]; bgeo.morphTargetsRelative = true;
  const marks = [MAT.redm, MAT.yel, MAT.blu];
  const sectors = (() => { const s = new T.Shape(); s.moveTo(0.06, -0.075); s.quadraticCurveTo(0.30, -0.05, 0.62, -0.062); s.lineTo(0.70, -0.055); s.lineTo(0.70, 0.055); s.lineTo(0.62, 0.062); s.quadraticCurveTo(0.30, 0.05, 0.06, 0.075); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: 0.020, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2, curveSegments: 10 }); g.rotateX(-PI / 2); g.translate(0, -0.010, 0); return g; })();
  const plate = (() => { const s = new T.Shape(); s.moveTo(0.02 - RB + 0.16, -0.055); s.lineTo(0.30, -0.075); s.lineTo(0.66, -0.050); s.quadraticCurveTo(0.70, 0, 0.66, 0.050); s.lineTo(0.30, 0.075); s.lineTo(0.02 - RB + 0.16, 0.055); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: 0.017, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1, curveSegments: 6 }); g.rotateX(-PI / 2); return g; })();
  const arms = [P_BL, P_STAR, P_SLEEVE, P_BEAR, P_FREQ].map(p => spinner(p, 'main'));
  for (let i = 0; i < 3; i++) {
    const base = o => { const g = new T.Group(); g.rotation.y = PI - i * TAU / 3; o.add(g); return g; }, chain = o => { const a = base(o), fl = new T.Group(), pi = new T.Group(); fl.position.x = RB; a.add(fl); fl.add(pi); return { fl, pi }; };
    const b = chain(arms[0]), s = chain(arms[2]), e = chain(arms[3]), f = chain(arms[4]), sa = base(arms[1]), sf = new T.Group(); sa.add(sf);
    const m = mesh(bgeo, [MAT.blade, MAT.edge, MAT.bladeY], -RB, 0, 0); m.updateMorphTargets(); m.morphTargetInfluences = [0]; m.frustumCulled = false; b.pi.add(m);
    b.pi.add(box(0.05, 0.062, 0.13, marks[i], 0.90, 0, 0.0)); [-0.03, 0.03].forEach(z => { s.pi.add(rod(V(0.605, -0.085, z), V(0.605, 0.085, z), 0.014, MAT.steel, 12)); s.pi.add(rod(V(0.605, 0.075, z), V(0.605, 0.095, z), 0.022, MAT.steel, 6)); });
    sf.add(mesh(sectors, MAT.star));
    [0.045, -0.062].forEach(y => { const p = mesh(plate, MAT.hub, 0, y, 0); s.pi.add(p); });
    /* Steuerhorn am unteren Hüllenblech, zur Vorderkante hin */
    s.pi.add(mesh(sweep(rline([[HORN.x - 0.02, -0.055, 0.05], [HORN.x, -0.05, 0.12], [HORN.x, -0.02, HORN.z]], 0.03), 0.021, 8), MAT.hub)); s.pi.add(ball(0.027, MAT.steel, HORN.x, -0.02, HORN.z)); [0.27, 0.42].forEach(x => [-0.045, 0.045].forEach(z => s.pi.add(rod(V(x, 0.055, z), V(x, 0.078, z), 0.010, MAT.steel, 6))));
    /* sphärisches Drucklager: Gummi und Stahl in Schichten */
    for (let k = 0; k < 7; k++) e.pi.add(rod(V(-0.040 + k * 0.012, 0, 0), V(-0.029 + k * 0.012, 0, 0), 0.043 - Math.abs(k - 3) * 0.002, k % 2 ? MAT.steel : MAT.rubber, 22)); e.pi.add(box(0.035, 0.085, 0.10, MAT.hub, 0.055, 0, 0));
    /* Frequenzadapter: Elastomerblöcke zwischen Sternarm und Hüllen */
    [0.033, -0.033].forEach(y => { for (let k = 0; k < 3; k++) f.pi.add(box(0.13, 0.0095, 0.115, k === 1 ? MAT.rubber : MAT.blue, 0.455, y + (k - 1) * 0.0105, 0)); });
    [-0.068, 0.068].forEach(z => f.pi.add(box(0.12, 0.088, 0.018, MAT.blue, 0.455, 0, z)));
    MOV.blades.push({ mesh: m, chains: [b, s, e, f], star: sf });
  }
  arms[1].add(rod(V(0, -0.030, 0), V(0, 0.030, 0), 0.125, MAT.star, 30)); arms[1].add(rod(V(0, 0.030, 0), V(0, 0.060, 0), 0.115, MAT.hub, 30)); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; arms[1].add(rod(V(0.092 * Math.cos(a), 0.06, 0.092 * Math.sin(a)), V(0.092 * Math.cos(a), 0.078, 0.092 * Math.sin(a)), 0.010, MAT.steel, 6)); }

  /* Schwingungsdämpfer auf dem Kopf: Haube, darunter die Masse auf drei Federn */
  const D = spinner(P_DOME, 'main');
  D.add(mesh(revolve([[0, 0.262], [0.05, 0.262], [0.052, 0.250], [0.20, 0.236], [0.318, 0.214], [0.332, 0.205], [0.332, 0.196], [0.30, 0.196], [0, 0.206]], { axis: 'y', seg: 56 }), MAT.dome)); D.add(mesh(revolve([[0.060, 0.078], [0.165, 0.085], [0.175, 0.10], [0.175, 0.20], [0.060, 0.20]], { axis: 'y', seg: 40 }), MAT.hub));
  for (let k = 0; k < 3; k++) { const a = (k + 0.5) / 3 * TAU; D.add(rod(V(0.21 * Math.cos(a), 0.10, 0.21 * Math.sin(a)), V(0.21 * Math.cos(a), 0.20, 0.21 * Math.sin(a)), 0.024, MAT.dark, 12)); D.add(box(0.07, 0.02, 0.05, MAT.hub, 0.20 * Math.cos(a), 0.10, 0.20 * Math.sin(a))); }

  /* Mast, konisches Gehäuse, Faltenbalg */
  const M1 = spinner(P_MAST, 'main'); M1.add(mesh(revolve([[0, -0.03], [0.075, -0.03], [0.062, -0.07], [0.052, -0.11], [0.052, -0.50], [0, -0.50]], { axis: 'y', seg: 32 }), MAT.steel)); M1.add(box(0.012, 0.10, 0.02, MAT.redm, 0.052, -0.13, 0));
  const G = P_MAST.g; G.add(mesh(revolve([[0.062, -0.44], [0.085, -0.45], [0.105, -0.58], [0.135, -0.66], [0.15, -0.67], [0.15, -0.70], [0.062, -0.70]], { axis: 'y', seg: 32 }), MAT.mgb));
  const bel = []; for (let k = 0; k <= 12; k++) bel.push([0.062 + (k % 2 ? 0.034 : 0.016) + k * 0.0012, -0.215 - k * 0.0095]); bel.push([0.058, -0.33], [0.058, -0.215]); const BO = spinner(P_SWR, 'main'); BO.add(mesh(revolve(bel, { axis: 'y', seg: 28, crease: 20 }), MAT.boot));

  /* ---------- Taumelscheibe: unten fest, oben drehend; beide kippen zusammen ---------- */
  const tN = new T.Group(), tR = new T.Group(); P_SWN.g.add(tN); P_SWR.g.add(tR); MOV.swN = tN; MOV.swR = tR; const spR = new T.Group(); tR.add(spR); MOV.swSpin = spR;
  tN.add(mesh(revolve([[0.075, -0.045], [0.165, -0.045], [0.175, -0.035], [0.175, -0.012], [0.075, -0.012]], { axis: 'y', seg: 40 }), MAT.casting));
  for (let k = 0; k < 3; k++) { const a = SERVO.az[k] * D2R, d = V(-Math.cos(a), 0, -Math.sin(a)); tN.add(rod(d.clone().multiplyScalar(0.14).setY(-0.028), d.clone().multiplyScalar(SERVO.r).setY(-0.028), 0.022, MAT.casting, 10, 0.016)); tN.add(ball(0.024, MAT.steel, d.x * SERVO.r, -0.028, d.z * SERVO.r)); }
  spR.add(mesh(revolve([[0.078, -0.010], [0.180, -0.010], [0.190, 0.0], [0.185, 0.022], [0.105, 0.030], [0.078, 0.030]], { axis: 'y', seg: 40 }), MAT.hub));
  for (let i = 0; i < 3; i++) { const a = PI - i * TAU / 3, x = Math.cos(HAZ) * SWR, z = Math.sin(HAZ) * SWR, w = V(x, 0.012, z).applyAxisAngle(_Y, a), u = w.clone().multiplyScalar(0.55).setY(0.012); spR.add(rod(u, w, 0.024, MAT.hub, 10, 0.017)); spR.add(ball(0.022, MAT.steel, w.x, 0.012, w.z)); }
  /* Mitnehmer (Schere) drehend und fest */
  [0.6, 0.6 + PI].forEach(a => { const c = Math.cos(a), s = Math.sin(a); BO.add(rod(V(0.055 * c, -0.20, 0.055 * s), V(0.17 * c, -0.27, 0.17 * s), 0.013, MAT.hub, 8)); BO.add(rod(V(0.17 * c, -0.27, 0.17 * s), V(0.135 * c, -0.35, 0.135 * s), 0.012, MAT.hub, 8)); });
  { const c = Math.cos(2.2), s = Math.sin(2.2); P_SWN.g.add(rod(V(0.17 * c, -0.41, 0.17 * s), V(0.24 * c, -0.52, 0.24 * s), 0.013, MAT.casting, 8)); P_SWN.g.add(rod(V(0.24 * c, -0.52, 0.24 * s), V(0.12 * c, -0.63, 0.12 * s), 0.013, MAT.casting, 8)); }
  /* Steuerstangen: unterer Punkt an der drehenden Taumelscheibe, oberer am Steuerhorn */
  for (let i = 0; i < 3; i++) { const g = new T.Group(), c = mesh(new T.CylinderGeometry(0.011, 0.011, 1, 10), MAT.dome); g.add(c); [-0.44, 0.44].forEach((y, k) => { const n = mesh(new T.CylinderGeometry(0.017, 0.017, 0.10, 8), k ? marks[i] : MAT.steel, 0, y, 0); g.add(n); }); P_LINK.g.add(g); MOV.links.push(g); }

  /* Unschärfescheiben bei Flugdrehzahl */
  const dt = canvasTex(512, 512, (g, W) => { const c = W / 2; g.clearRect(0, 0, W, W); const gr = g.createRadialGradient(c, c, c * 0.14, c, c, c); gr.addColorStop(0, 'rgba(120,126,132,0)'); gr.addColorStop(0.1, 'rgba(120,126,132,.55)'); gr.addColorStop(0.93, 'rgba(120,126,132,.34)'); gr.addColorStop(0.935, 'rgba(233,181,30,.6)'); gr.addColorStop(0.99, 'rgba(233,181,30,.6)'); gr.addColorStop(1, 'rgba(120,126,132,0)'); g.fillStyle = gr; g.beginPath(); g.arc(c, c, c, 0, TAU); g.fill(); });
  const cone = (() => { const g = new T.RingGeometry(0.5, H.R, 72, 6); g.rotateX(-PI / 2); return g; })();
  MOV.disc = noPick(mesh(cone, new T.MeshBasicMaterial({ map: dt, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide }))); MOV.disc.renderOrder = 4; MOV.discTilt = new T.Group(); MOV.discTilt.add(MOV.disc); MOV.disc.userData.keep = true; P_BL.g.add(MOV.discTilt);

  /* ---------- Hauptgetriebe ---------- */
  const B = P_MGB.g; B.position.set(-0.035, 0, 0); P_MGI.g.position.copy(B.position);
  B.add(mesh(revolve([[0.10, 1.965], [0.215, 1.965], [0.225, 1.985], [0.225, 2.13], [0.21, 2.155], [0.235, 2.165], [0.235, 2.185], [0.215, 2.195], [0.215, 2.315], [0.235, 2.325], [0.235, 2.345], [0.205, 2.355], [0.155, 2.43], [0.15, 2.47], [0.10, 2.47]], { axis: 'y', seg: 44 }), MAT.mgb));
  for (let k = 0; k < 20; k++) { const a = k / 20 * TAU; [2.175, 2.335].forEach(y => B.add(rod(V(0.226 * Math.cos(a), y - 0.018, 0.226 * Math.sin(a)), V(0.226 * Math.cos(a), y + 0.018, 0.226 * Math.sin(a)), 0.007, MAT.steel, 6))); if (k % 2) B.add(box(0.03, 0.11, 0.010, MAT.mgb, 0.228 * Math.cos(a), 2.06, 0.228 * Math.sin(a))).rotation; }
  B.add(rod(V(-0.18, MGBIN.y, 0), V(-0.29, MGBIN.y, 0), 0.085, MAT.mgb, 26, 0.062)); B.add(rod(V(0.10, 2.05, 0.2), V(0.13, 2.05, 0.26), 0.026, MAT.brass, 16)); B.add(rod(V(0.12, 2.12, -0.19), V(0.16, 2.12, -0.27), 0.035, MAT.alu, 16));
  /* Zahnräder innen: Kegelradstufe unten, Planetenstufe oben */
  const I = P_MGI.g, teeth = (r, n, h, d) => { const s = new T.Shape(); for (let i = 0; i < n * 4; i++) { const a = i / (n * 4) * TAU, R1 = (i % 4 < 2) ? r + h : r - h; i ? s.lineTo(R1 * Math.cos(a), R1 * Math.sin(a)) : s.moveTo(R1, 0); } s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.rotateX(-PI / 2); return g; };
  const pin = new T.Group(); pin.position.set(-0.15, MGBIN.y, 0); I.add(pin); MOV.pinion = pin; { const g = teeth(0.040, 14, 0.004, 0.05); g.rotateZ(PI / 2); pin.add(mesh(g, MAT.gear)); pin.add(rod(V(-0.14, 0, 0), V(0, 0, 0), 0.020, MAT.steel, 14)); }
  const cr = new T.Group(); cr.position.y = MGBIN.y + 0.036; I.add(cr); MOV.crown = cr; cr.add(mesh(teeth(0.165, 46, 0.004, 0.028), MAT.gear)); cr.add(rod(V(0, 0.02, 0), V(0, 0.27, 0), 0.030, MAT.steel, 20)); { const s = mesh(teeth(0.055, 18, 0.005, 0.06), MAT.brass, 0, 0.17, 0); cr.add(s); }
  const car = new T.Group(); car.position.y = MGBIN.y + 0.20; I.add(car); MOV.carrier = car; MOV.planets = []; car.add(rod(V(0, 0.075, 0), V(0, 0.095, 0), 0.145, MAT.steel, 36)); car.add(rod(V(0, 0.09, 0), V(0, 0.26, 0), 0.050, MAT.steel, 22));
  for (let k = 0; k < 5; k++) { const a = k / 5 * TAU, g = new T.Group(); g.position.set(0.113 * Math.cos(a), 0.005, 0.113 * Math.sin(a)); g.add(mesh(teeth(0.055, 18, 0.005, 0.055), MAT.gear)); g.add(rod(V(0, -0.01, 0), V(0, 0.085, 0), 0.018, MAT.steel, 12)); car.add(g); MOV.planets.push(g); }
  { const s = new T.Shape(); s.absarc(0, 0, 0.197, 0, TAU); const h = new T.Path(); for (let i = 0; i < 216; i++) { const a = i / 216 * TAU, r = i % 4 < 2 ? 0.172 : 0.164; i ? h.lineTo(r * Math.cos(a), r * Math.sin(a)) : h.moveTo(r, 0); } s.holes.push(h); const g = new T.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }); g.rotateX(-PI / 2); I.add(mesh(g, MAT.dark, 0, MGBIN.y + 0.205, 0)); }
  /* Aufhängung: vier starre Stangen und Schwingungsplatte */
  const U = P_MSUS.g; [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => { U.add(rod(V(-0.035 + a * 0.11, 2.45, b * 0.11), V(-0.035 + a * 0.29, 1.955, b * 0.31), 0.014, MAT.steel, 10)); U.add(box(0.07, 0.03, 0.07, MAT.dark, -0.035 + a * 0.29, 1.95, b * 0.31)); }); U.add(box(0.50, 0.012, 0.40, MAT.alu, -0.035, 1.957, 0));
  /* Welle vom Triebwerk zum Hauptgetriebe, in ihrem Schutzrohr */
  const E1 = spinner(P_ESH, 'input'); E1.position.y = MGBIN.y; E1.add(rod(V(-0.32, 0, 0), V(-0.60, 0, 0), 0.024, MAT.steel, 18)); [-0.335, -0.46].forEach(x => { E1.add(rod(V(x, 0, 0), V(x - 0.022, 0, 0), 0.050, MAT.steel, 24)); for (let k = 0; k < 3; k++) { const a = k / 3 * TAU; E1.add(rod(V(x + 0.012, 0.036 * Math.cos(a), 0.036 * Math.sin(a)), V(x - 0.034, 0.036 * Math.cos(a), 0.036 * Math.sin(a)), 0.007, MAT.brass, 6)); } });
  /* Rotorbremse an der Eingangsseite des Getriebes */
  const br = spinner(P_RBR, 'input'); br.position.y = MGBIN.y; br.add(rod(V(-0.375, 0, 0), V(-0.383, 0, 0), 0.095, MAT.steel, 36)); P_RBR.g.add(box(0.05, 0.06, 0.055, MAT.redm, -0.379, MGBIN.y + 0.085, 0.045)); P_RBR.g.add(mesh(sweep(rline([[-0.37, MGBIN.y + 0.11, 0.05], [-0.10, 2.52, 0.18], [0.45, 2.50, 0.18], [0.8, 2.36, 0.12]], 0.1), 0.005, 5), MAT.redm));
  /* Ölkühler mit Gebläse vor dem Getriebe, hinter den seitlichen Einläufen */
  const O = P_OILC.g; O.add(box(0.07, 0.26, 0.42, MAT.alu, 0.50, 2.38, 0)); for (let k = 0; k < 13; k++) O.add(box(0.075, 0.003, 0.40, MAT.dark, 0.50, 2.27 + k * 0.018, 0)); O.add(rod(V(0.46, 2.38, 0), V(0.36, 2.36, 0), 0.115, MAT.dark, 28, 0.10));
  const fan = new T.Group(); fan.position.set(0.545, 2.38, 0); O.add(fan); MOV.fan = fan; for (let k = 0; k < 9; k++) { const a = k / 9 * TAU, b = box(0.006, 0.09, 0.035, MAT.dark, 0, 0.062 * Math.cos(a), 0.062 * Math.sin(a)); b.rotation.x = a; b.rotateY(0.5); fan.add(b); }

  /* ---------- Heckrotorantrieb: Welle auf dem Ausleger mit fünf Lagern ---------- */
  const sh = spinner(P_TDS, 'tdrive'); sh.position.y = TDY; sh.add(rod(V(-1.36, 0, 0), V(-2.42, 0, 0), 0.022, MAT.steel, 16)); sh.add(rod(V(-2.46, 0, 0), V(-5.72, 0, 0), 0.036, MAT.alu, 20)); [-1.37, -2.44, -5.74].forEach(x => sh.add(rod(V(x + 0.03, 0, 0), V(x - 0.03, 0, 0), 0.050, MAT.steel, 20))); for (let k = 0; k < 9; k++) sh.add(box(0.05, 0.004, 0.02, MAT.yel, -2.7 - k * 0.34, 0.0355, 0));
  [-2.62, -3.30, -3.98, -4.66, -5.34].forEach(x => { P_TDS.g.add(rod(V(x + 0.022, TDY, 0), V(x - 0.022, TDY, 0), 0.056, MAT.rubber, 22)); P_TDS.g.add(box(0.045, TDY - BOOM.top(x), 0.10, MAT.alu, x, (TDY + BOOM.top(x)) / 2 - 0.03, 0)); });
  const tg = P_TGB.g; tg.add(rod(V(-5.80, TDY, 0), V(-5.92, TDY, 0), 0.055, MAT.mgb, 22, 0.075)); tg.add(ball(0.095, MAT.mgb, TRH.x, TRH.y, 0, 24)); tg.add(rod(V(TRH.x, TRH.y, 0.04), V(TRH.x, TRH.y, 0.23), 0.070, MAT.mgb, 24, 0.046)); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; tg.add(rod(V(TRH.x + 0.066 * Math.cos(a), TRH.y + 0.066 * Math.sin(a), 0.07), V(TRH.x + 0.066 * Math.cos(a), TRH.y + 0.066 * Math.sin(a), 0.10), 0.006, MAT.steel, 6)); }

  /* ---------- Heckrotor: zwei Blätter auf durchgehendem, biegsamem Holm ---------- */
  const at = p => { const g = new T.Group(); g.position.set(TRH.x, TRH.y, 0); p.g.add(g); return g; };
  const tb = at(P_TBL), ts = at(P_TSP), tr = new T.Group(), tsp = new T.Group(); tb.add(tr); ts.add(tsp); (MOV.tail = MOV.tail || []).push(tr, tsp); MOV.tpitch = []; const sl = new T.Group(); tsp.add(sl); MOV.tslide = sl;
  tr.add(rod(V(0, 0, 0.21), V(0, 0, TRH.z + 0.05), 0.026, MAT.steel, 18)); tr.add(box(0.10, 0.34, 0.012, MAT.star, 0, 0, TRH.z)); tr.add(box(0.13, 0.12, 0.030, MAT.dark, 0, 0, TRH.z + 0.021)); tr.add(box(0.13, 0.12, 0.030, MAT.dark, 0, 0, TRH.z - 0.021));
  const tc = 0.185, tring = r => { const c = r < 0.30 ? lerp(0.07, tc, sstep(0.17, 0.30, r)) : tc, t = r < 0.30 ? lerp(0.42, 0.12, sstep(0.17, 0.30, r)) : 0.10, o = []; for (let i = 0; i <= 14; i++) { const x = (1 - Math.cos(i / 14 * PI)) / 2; o.push(V(c * 0.3 - (1 - x) * c, r, naca(1 - x, t) * c)); } for (let i = 1; i < 14; i++) { const x = (1 - Math.cos(i / 14 * PI)) / 2; o.push(V(c * 0.3 - x * c, r, -naca(x, t) * c)); } return o; }, tst = [0.13, 0.17, 0.20, 0.23, 0.26, 0.30, 0.5, 0.72, 0.721, 0.80, 0.801, 0.88, 0.881, 0.925, H.Rt];
  const tgeo = loft(tst.map(tring), { solid: true, capA: true, capB: true, mats: (i, j) => Math.abs(j - 14) <= 3 && tst[i] > 0.3 ? 1 : (tst[i] >= 0.721 && tst[i] < 0.80) || tst[i] >= 0.881 ? 2 : 0 });
  [0, PI].forEach(a => { const g = new T.Group(), p = new T.Group(); g.rotation.z = a; p.position.z = TRH.z; g.add(p); tr.add(g); p.add(mesh(tgeo, [MAT.black, MAT.edge, MAT.dome])); p.add(rod(V(-0.02, 0.19, 0), V(-0.115, 0.19, 0), 0.012, MAT.steel, 8)); p.add(rod(V(-0.10, 0.17, 0), V(-0.10, 0.21, 0), 0.030, MAT.dark, 12)); MOV.tpitch.push(p); });
  /* Steuerspinne: gleitet auf der Welle und verstellt beide Blätter */
  sl.add(rod(V(0, 0, 0.27), V(0, 0, 0.305), 0.050, MAT.brass, 20)); [1, -1].forEach(s => { sl.add(rod(V(0, 0, 0.29), V(-s * 0.115, s * 0.19, 0.29), 0.011, MAT.steel, 8)); sl.add(rod(V(-s * 0.115, s * 0.19, 0.285), V(-s * 0.115, s * 0.19, TRH.z), 0.008, MAT.steel, 8)); });
  MOV.tdisc = noPick(mesh(new T.RingGeometry(0.12, H.Rt, 48, 1), new T.MeshBasicMaterial({ map: canvasTex(256, 256, (g, W) => { const c = W / 2, r = g.createRadialGradient(c, c, 10, c, c, c); r.addColorStop(0, 'rgba(60,64,68,0)'); r.addColorStop(0.2, 'rgba(60,64,68,.6)'); r.addColorStop(0.9, 'rgba(60,64,68,.5)'); r.addColorStop(0.92, 'rgba(235,235,235,.7)'); r.addColorStop(0.99, 'rgba(235,235,235,.7)'); r.addColorStop(1, 'rgba(60,64,68,0)'); g.fillStyle = r; g.beginPath(); g.arc(c, c, c, 0, TAU); g.fill(); }), transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide }), 0, 0, TRH.z)); MOV.tdisc.renderOrder = 4; MOV.tdisc.userData.keep = true; tb.add(MOV.tdisc);
})();
/* Stellt Rotor, Taumelscheibe, Steuerstangen und Wellen auf Azimut psi (Grad) und den Zustand E */
const _a = new T.Vector3(), _b = new T.Vector3(), _n = new T.Vector3(), _q = new T.Quaternion();
const gripPitch = (E, psi) => bladePitch(E.coll, E.lon, E.lat, psi) * D2R;
function swashPoint(E, az, r) {                               // Punkt der Taumelscheibe am Azimut az (rad, Drehrichtung) und Radius r, im Mastsystem
  const K = HORN.z * 1.02 * D2R, m = thOf(E.coll), h = SWY + K * (m - 6) + K * (bladePitch(E.coll, E.lon, E.lat, (az - HAZ) / D2R) - m) * r / SWR;
  return _a.clone().set(-Math.cos(az) * r, h, -Math.sin(az) * r);
}
function setRotor(E, psi) {
  const a = -psi * D2R; MOV.main.forEach(g => { g.rotation.y = a; });
  const hng = E.cone < 0 ? E.cone * 0.35 : E.cone;
  MOV.blades.forEach((b, i) => {
    const p = psi + i * 120, be = (hng + (E.cone > -1 ? E.a1 * Math.cos(p * D2R) + E.b1 * Math.sin(p * D2R) : 0)) * D2R, th = gripPitch(E, p);
    b.chains.forEach(c => { c.fl.rotation.z = be; c.pi.rotation.x = -th; }); b.star.rotation.z = be * 0.72;
    b.mesh.morphTargetInfluences[0] = E.cone < 0 ? -E.cone / 7.5 : -E.cone * 0.045;
  });
  /* Ebene der Taumelscheibe aus drei Punkten */
  const P0 = swashPoint(E, 0, SWR), P1 = swashPoint(E, TAU / 3, SWR), P2 = swashPoint(E, 2 * TAU / 3, SWR); _n.copy(P1).sub(P0).cross(_b.copy(P2).sub(P0)).normalize(); if (_n.y < 0) _n.negate();
  const c = P0.add(P1).add(P2).multiplyScalar(1 / 3); [MOV.swN, MOV.swR].forEach(g => { g.position.set(0, c.y, 0); g.quaternion.setFromUnitVectors(_Y, _n); }); MOV.swSpin.rotation.y = a;
  MOV.links.forEach((g, i) => {
    const p = (psi + i * 120) * D2R, lo = swashPoint(E, p + HAZ, SWR); lo.y += 0.012;
    const be = MOV.blades[i].chains[0].fl.rotation.z, th = gripPitch(E, psi + i * 120), y = -0.02 * Math.cos(th) + HORN.z * Math.sin(th), z = HORN.z * Math.cos(th) + 0.02 * Math.sin(th);
    _b.set(RB + HORN.x * Math.cos(be) - y * Math.sin(be), y * Math.cos(be) + HORN.x * Math.sin(be), z).applyAxisAngle(_Y, PI - p);
    const d = _b.sub(lo), L = d.length(); g.position.copy(lo).addScaledVector(d, 0.5); g.quaternion.setFromUnitVectors(_Y, d.normalize()); g.scale.set(1, L, 1);
  });
  MOV.input.forEach(g => { g.rotation.x = psi * D2R * 3; }); MOV.pinion.rotation.x = psi * D2R * 3; MOV.crown.rotation.y = a * 3; MOV.carrier.rotation.y = a; MOV.planets.forEach(g => { g.rotation.y = -a * 3; }); MOV.fan.rotation.x = psi * D2R * 4;
  MOV.tdrive.forEach(g => { g.rotation.x = psi * D2R * 3; }); MOV.tail.forEach(g => { g.rotation.z = -psi * D2R * H.tail; });
  const tp = clamp((E.Tt || 0) / 1650, -0.2, 1.3) * 15 * D2R + 0.02; MOV.tpitch.forEach((g, i) => { g.rotation.y = -tp; }); MOV.tslide.position.z = 0.02 - tp * 0.10;
  const v = S.pause ? 0 : sstep(180, 380, E.nr) * (S.blur ? 1 : 0); MOV.disc.material.opacity = 0.55 * v; MOV.disc.visible = v > 0.01; MOV.tdisc.material.opacity = 0.7 * v; MOV.tdisc.visible = v > 0.01;
  MOV.discTilt.rotation.set(E.b1 * D2R, 0, -(E.a1) * D2R); MOV.disc.position.y = 0.04 + E.cone * D2R * 2.4;
}
