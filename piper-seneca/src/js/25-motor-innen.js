/* Piper Seneca V, Teil 25: Innenleben des linken Motors (aufgebaut wie bei der Cessna 172, hier mit sechs Zylindern und unten liegender Nockenwelle). Kurbelwelle, Pleuel, Kolben, Nockenwelle, Stössel, Stossstangen, Kipphebel, Ventile,
   Steuerräder, Zündkerzen und Zündkabel, Gas im Zylinder. setCrank(th) stellt alles auf den Kurbelwinkel th (Grad). */
const P_CRANK = epart('crankshaft', 'inside'), P_ROD = epart('conrods', 'inside'), P_PISTON = epart('pistons', 'inside'), P_CAM = epart('camshaft', 'inside');
const P_GEARS = epart('timing-gears', 'inside', { ex: [-0.06, 0, 0] }), P_TAPPET = epart('tappets', 'inside'), P_PUSH = epart('pushrods', 'inside'), P_ROCKER = epart('rockers', 'inside');
const P_VIN = epart('valves-in', 'inside'), P_VEX = epart('valves-ex', 'inside'), P_SPRING = epart('valve-springs', 'inside'), P_GAS = epart('gas', 'inside');
const P_PLUG = epart('spark-plugs', 'ign'), P_LEAD = epart('ignition-leads', 'ign', { exHide: true }), P_OPUMP = epart('oil-pump', 'oil', { ex: [-0.06, -0.05, 0] });
const crankRot = new T.Group(), camRot = new T.Group(), gearCrank = new T.Group(), gearCam = new T.Group(), magGears = [], pumpGears = [];
const MOV = { piston: [], rod: [], vin: [], vex: [], spr: [], tap: [], push: [], rock: [], gas: [], spark: [] };
const CAM = { rb: 0.015, h: EN.lift / EN.ratio, tapLen: 0.042, pivotY: -0.045, pivotZ: 0.344, sockY: -0.0825, seatZ: 0.306, sprLen: 0.028 };          // Kipphebel und Stossstangen unten

/* ---------- Kurbelwelle ---------- */
(function () {
  P_CRANK.g.add(crankRot);
  const r = EN.r, J = (x0, x1, rr) => crankRot.add(rod(V(x0, 0, 0), V(x1, 0, 0), rr, MAT.crank, 22));
  J(0.29, 0.362, 0.028); J(0.4525, 0.5425, 0.028); J(0.6325, 0.7225, 0.028); J(0.8125, 0.95, 0.028); J(0.95, 1.10, 0.030);
  crankRot.add(mesh(revolve([[0, 1.07], [0.066, 1.07], [0.066, 1.09], [0, 1.09]], { axis: 'x', seg: 28 }), MAT.crank));
  for (let c = 0; c < EN.n; c++) { const p = pinYZ(c, 0); crankRot.add(rod(V(EN.cx[c] - 0.0175, p[0], p[1]), V(EN.cx[c] + 0.0175, p[0], p[1]), 0.0255, MAT.crank, 22)); }
  /* Kurbelwangen: aussen mit Gegengewicht, in der Mitte verbinden sie die beiden Hubzapfen eines Zylinderpaars (180° versetzt) */
  const web = (x, c, z0, z1) => { const g = new T.Group(); g.rotation.x = (EN.pin[c]) * D2R; g.add(mesh(slab('x', x - 0.005, x + 0.005, z0, z1, -0.035, 0.035, 0.033), MAT.crank)); crankRot.add(g); };
  [[1, 0], [3, 2], [5, 4]].forEach(q => { web(EN.cx[q[0]] - 0.0225, q[0], -0.058, r + 0.034); web((EN.cx[q[0]] + EN.cx[q[1]]) / 2, q[0], -r - 0.034, r + 0.034); web(EN.cx[q[1]] + 0.0225, q[1], -0.058, r + 0.034); });
})();

/* ---------- Pleuel und Kolben ---------- */
(function () {
  const L = EN.L;
  for (let c = 0; c < EN.n; c++) {
    const g = new T.Group(); P_ROD.g.add(g); MOV.rod.push(g);
    g.add(rod(V(-0.0155, 0, 0), V(0.0155, 0, 0), 0.038, MAT.rod, 24)); g.add(box(0.015, 0.027, L - 0.058, MAT.rod, 0, 0, L / 2 + 0.008)); g.add(rod(V(-0.014, 0, L), V(0.014, 0, L), 0.022, MAT.rod, 18));
    [1, -1].forEach(s => g.add(rod(V(-0.012, s * 0.046, -0.012), V(-0.012, s * 0.046, 0.016), 0.006, MAT.dark, 6)));            // Pleuelschrauben
    const n = cylNode(P_PISTON, c, [0, 0, 0.075]), pm = new T.Group(); n.add(pm); MOV.piston.push(pm);
    pm.add(mesh(revolve([[0, 0.04], [0.0555, 0.04], [0.0555, -0.040], [0.045, -0.040], [0.045, 0.02], [0, 0.02]], { axis: 'z', seg: 36 }), MAT.piston));
    [0.031, 0.022, 0.011].forEach((z, i) => pm.add(mesh(revolve([[0.0560, z - 0.0018], [0.0560, z + 0.0018]], { axis: 'z', seg: 36, open: true }), i === 2 ? MAT.brass : MAT.dark)));
    pm.add(rod(V(-0.045, 0, 0), V(0.045, 0, 0), 0.012, MAT.steel, 14));
  }
})();

/* ---------- Nockenwelle ---------- */
function lobeGeo(psi, dur, x) {
  const w = dur / 2, ring = xx => { const r = []; for (let i = 0; i < 48; i++) { const a = i / 48 * 360, d = mod(a - psi + 180, 360) - 180, rho = CAM.rb + (Math.abs(d) < w / 2 ? CAM.h * Math.pow(Math.sin(PI * (d + w / 2) / w), 2) : 0), t = a * D2R; r.push(V(xx, -rho * Math.sin(t), rho * Math.cos(t))); } return r; };
  return loft([ring(x - 0.0075), ring(x + 0.0075)], { capA: true, capB: true, solid: true });
}
const LOBES = [];
(function () {
  camRot.position.set(0, EN.camY, 0); P_CAM.g.add(camRot);
  camRot.add(rod(V(0.29, 0, 0), V(0.88, 0, 0), 0.0115, MAT.cam, 16));
  [0.335, 0.4975, 0.6775, 0.855].forEach(x => camRot.add(rod(V(x - 0.014, 0, 0), V(x + 0.014, 0, 0), 0.019, MAT.cam, 18)));     // Lagerstellen
  [[0, 1], [2, 3], [4, 5]].forEach(pr => {
    const a = pr[0], b = pr[1];
    LOBES.push({ x: EN.cx[a] + EN.lx, psi: lobePsi(a, 'ex'), dur: EN.evc - EN.evo, kind: 'ex' }, { x: (EN.cx[a] + EN.cx[b]) / 2, psi: lobePsi(a, 'in'), dur: EN.ivc - EN.ivo, kind: 'in' }, { x: EN.cx[b] - EN.lx, psi: lobePsi(b, 'ex'), dur: EN.evc - EN.evo, kind: 'ex' });
  });
  LOBES.forEach(l => camRot.add(mesh(lobeGeo(l.psi, l.dur, l.x), l.kind === 'in' ? MAT.vin : MAT.vex)));
})();

/* ---------- Steuerräder und Ölpumpe ---------- */
function gearGeo(r, teeth, thick) {
  const m = 0.0018, p = 360 / teeth, ring = x => { const o = []; for (let i = 0; i < teeth; i++) [[-0.5, r - m * 1.2], [-0.32, r - m * 1.2], [-0.14, r + m], [0.14, r + m], [0.32, r - m * 1.2]].forEach(q => { const t = (i + q[0]) * p * D2R; o.push(V(x, -q[1] * Math.sin(t), q[1] * Math.cos(t))); }); return o; };
  return loft([ring(-thick / 2), ring(thick / 2)], { capA: true, capB: true, solid: true });
}
(function () {
  const n = exNode(P_GEARS.g, P_GEARS.ex), gx = 0.2925, r1 = -EN.camY / 3, D = Math.SQRT1_2;
  gearCrank.position.set(gx, 0, 0); gearCrank.add(mesh(gearGeo(r1, 18, 0.014), MAT.gear)); gearCrank.add(rod(V(-0.012, 0, 0), V(0.012, 0, 0), 0.02, MAT.crank, 16)); n.add(gearCrank);
  gearCam.position.set(gx, EN.camY, 0); gearCam.add(mesh(gearGeo(r1 * 2, 36, 0.014), MAT.gear)); n.add(gearCam);
  /* Zwischenräder zu den Magneten: der Magnet eines Sechszylinders dreht 1,5-mal so schnell wie die Kurbelwelle */
  [-1, 1].forEach(s => { const id = new T.Group(), p = s < 0 ? MAGPOS.L : MAGPOS.R; id.position.set(gx, 2 * r1 * D, s * 2 * r1 * D); id.add(mesh(gearGeo(r1, 18, 0.012), MAT.gear)); id.userData.k = -1; n.add(id); magGears.push(id); const g = new T.Group(); g.position.set(gx, p.y, p.z); g.add(mesh(gearGeo(r1 / 1.5, 12, 0.012), MAT.gear), rod(V(-0.07, 0, 0), V(0.006, 0, 0), 0.008, MAT.steel, 10)); g.userData.k = 1.5; n.add(g); magGears.push(g); });
  /* Zahnradpumpe unten im Hilfsgerätegehäuse, mit Saugrohr und Sieb in der Ölwanne */
  const on = exNode(P_OPUMP.g, P_OPUMP.ex);
  [-1, 1].forEach(s => { const g = new T.Group(); g.position.set(0.262, -0.145, s * 0.0185); g.add(mesh(gearGeo(0.0185, 9, 0.02), MAT.brass)); g.userData.dir = s; on.add(g); pumpGears.push(g); });
  on.add(mesh(inward(slab('x', 0.249, 0.275, -0.043, 0.043, -0.169, -0.121, 0.02)), M(0x8c949c, { roughness: 0.5, metalness: 0.6, transparent: true, opacity: 0.35, depthWrite: false, side: T.DoubleSide })));
  pipe(on, [V(0.262, -0.169, 0), V(0.275, -0.215, 0), V(0.34, -0.25, 0), V(0.43, -0.262, 0)], 0.008, MAT.s_oil, { rad: 0.03 });
  on.add(rod(V(0.43, -0.262, 0), V(0.47, -0.262, 0), 0.016, MAT.brass, 12));
})();

/* ---------- Innenleben der Magnete: drehender Dauermagnet, Spule, Verteiler (halbe Kurbelwellendrehzahl). Sichtbar, wenn das Gehäuse durchsichtig ist. ---------- */
const P_MAGIN = epart('magneto-inside', 'ign'), magRot = [], distRot = [];
(function () {
  const north = M(0xd6362c, { roughness: 0.5 }), south = M(0x2f6fd6, { roughness: 0.5 });
  [['L', P_MAGL.ex], ['R', P_MAGR.ex]].forEach(q => {
    const p = MAGPOS[q[0]], n = exNode(P_MAGIN.g, q[1]);
    const r = new T.Group(); r.position.set(0.172, p.y, p.z); r.add(box(0.046, 0.016, 0.02, north, 0, 0.008, 0), box(0.046, 0.016, 0.02, south, 0, -0.008, 0)); n.add(r); magRot.push(r);
    n.add(mesh(revolve([[0.005, -0.024], [0.0115, -0.024], [0.0115, 0.024], [0.005, 0.024]], { axis: 'x', seg: 14 }), MAT.copper, 0.172, p.y + 0.03, p.z));
    n.add(rod(V(0.13, p.y, p.z), V(0.215, p.y, p.z), 0.004, MAT.steel, 8));
    const d = new T.Group(); d.position.set(0.112, p.y, p.z); d.add(rod(V(0, 0, 0), V(0, 0.024, 0), 0.0035, MAT.brass, 6), rod(V(-0.006, 0, 0), V(0.006, 0, 0), 0.008, MAT.brass, 10)); n.add(d); distRot.push(d);
    for (let i = 0; i < 6; i++) { const a = (i + 0.5) * PI / 3; n.add(rod(V(0.096, p.y + 0.029 * Math.cos(a), p.z + 0.029 * Math.sin(a)), V(0.116, p.y + 0.029 * Math.cos(a), p.z + 0.029 * Math.sin(a)), 0.0035, MAT.brass, 6)); }
  });
})();

/* ---------- Ventiltrieb je Zylinder ---------- */
(function () {
  const helix = []; for (let i = 0; i <= 66; i++) { const t = i / 66, a = t * 5.5 * TAU; helix.push(V(0.0155 * Math.cos(a), 0.0155 * Math.sin(a), t * CAM.sprLen)); }
  const sprG = sweep(helix, 0.0021, 5);
  const valveG = rH => revolve([[0, 0.2695], [rH, 0.2695], [rH, 0.2718], [0.0075, 0.284], [0.0055, 0.290], [0.0055, 0.334], [0.0165, 0.334], [0.0165, 0.3375], [0.0055, 0.3375], [0.0055, 0.3425], [0, 0.3425]], { axis: 'z', seg: 22 });
  const vinG = valveG(0.0235), vexG = valveG(0.0205);
  for (let c = 0; c < EN.n; c++) {
    const tn = cylNode(P_TAPPET, c, [0, 0, 0.03]), pn = cylNode(P_PUSH, c, [0, 0.1, 0.2]), rn = cylNode(P_ROCKER, c, [0, 0, 0.36]), sn = cylNode(P_SPRING, c, [0, 0, 0.36]);
    const vn = { in: cylNode(P_VIN, c, [0, 0, 0.36]), ex: cylNode(P_VEX, c, [0, 0, 0.36]) };
    rn.add(rod(V(-0.06, CAM.pivotY, CAM.pivotZ), V(0.06, CAM.pivotY, CAM.pivotZ), 0.0065, MAT.steel, 10));           // Kipphebelachse
    MOV.tap.push({}); MOV.push.push({}); MOV.rock.push({}); MOV.spr.push({});
    [['ex', 1], ['in', -1]].forEach(q => {
      const k = q[0], d = q[1], lx = d * EN.lx, vx = d * EN.vx;
      const t = new T.Group(); t.add(rod(V(lx, EN.camY, CAM.rb), V(lx, EN.camY, CAM.rb + CAM.tapLen), 0.0115, MAT.steel, 14)); tn.add(t); MOV.tap[c][k] = t;
      const A = V(lx, EN.camY, CAM.rb + CAM.tapLen), B = V(vx, CAM.sockY, CAM.pivotZ - 0.006), pg = new T.Group(); pg.add(rod(A, B, 0.0045, MAT.chrome, 8)); pn.add(pg); MOV.push[c][k] = { g: pg, d: B.clone().sub(A).normalize() };
      const rk = new T.Group(); rk.position.set(vx, CAM.pivotY, CAM.pivotZ); rk.add(box(0.014, CAM.pivotY - CAM.sockY + 0.045 + 0.012, 0.015, MAT.rod, 0, (CAM.sockY - CAM.pivotY + 0.045) / 2, 0)); rk.add(rod(V(-0.009, 0, 0), V(0.009, 0, 0), 0.0125, MAT.rod, 12)); rn.add(rk); MOV.rock[c][k] = rk;
      const vg = new T.Group(); vg.add(mesh(k === 'in' ? vinG : vexG, k === 'in' ? MAT.vin : MAT.vex, vx, 0, 0)); vn[k].add(vg); (k === 'in' ? MOV.vin : MOV.vex).push(vg);
      const sp = mesh(sprG, MAT.spring, vx, 0, CAM.seatZ); sp.userData.keep = true; sn.add(sp); MOV.spr[c][k] = sp;
    });
  }
})();

/* ---------- Zündkerzen, Funken, Zündkabel ---------- */
const PLUGS = [];
(function () {
  const body = revolve([[0, 0], [0.0035, 0], [0.007, 0.01], [0.011, 0.012], [0.011, 0.03], [0.008, 0.034], [0, 0.034]], { seg: 6 }), cer = revolve([[0, 0.034], [0.0078, 0.034], [0.0065, 0.062], [0.0045, 0.066], [0.0045, 0.082], [0, 0.082]], { seg: 12 });
  const ang = 0.6435;
  for (let c = 0; c < EN.n; c++) [true, false].forEach(top => {
    const s = top ? 1 : -1, n = cylNode(P_PLUG, c, [0, s * 0.11, 0.36]), g = new T.Group();
    g.position.set(0, s * 0.045, 0.256); g.rotation.x = top ? ang : PI - ang; g.add(mesh(body, MAT.steel), mesh(cer, MAT.ceramic)); n.add(g);
    const sp = glow(0xe8f4ff, 0.1); sp.position.set(0, s * 0.041, 0.254); sp.visible = false; n.add(sp);
    const term = cylWorld(c, V(0, s * (0.045 + 0.082 * Math.cos(ang)), 0.256 + 0.082 * Math.sin(ang))), mag = plugMag(c, top);
    PLUGS.push({ c: c, top: top, mag: mag, sp: sp, term: term });
    const S = MAGPOS[mag].clone().add(V(-0.132, 0, 0)), sd = EN.side[c], ms = Math.sign(S.z);
    const pts = top ? [S, V(0.07, 0.125, S.z * 0.9), V(0.18, 0.145, ms * 0.05), V(term.x + 0.012, 0.15, sd * 0.09), V(term.x, 0.17, sd * 0.25), term]
      : [S, V(0.05, 0.02, S.z * 1.5), V(0.17, -0.10, ms * 0.17), V(0.31, -0.20, sd * 0.135), V(term.x, -0.205, sd * 0.24), term];
    pipe(P_LEAD, pts, 0.0048, mag === 'L' ? MAT.ignL : MAT.ignR, { rad: 0.05, n: 4 });
  });
})();

/* ---------- Gas im Zylinder ---------- */
(function () {
  const g = new T.CylinderGeometry(EN.R - 0.0012, EN.R - 0.0012, 1, 28); g.rotateX(PI / 2); g.translate(0, 0, 0.5);
  for (let c = 0; c < EN.n; c++) {
    const m = mesh(g, new T.MeshBasicMaterial({ color: 0x6fc3ff, transparent: true, opacity: 0.3, depthWrite: false, toneMapped: false })); m.userData.keep = true; m.renderOrder = 4; m.raycast = function () {};
    cylNode(P_GAS, c, [0, 0, 0.075]).add(m); MOV.gas.push(m);
  }
})();

/* Stellt alle bewegten Teile auf den Kurbelwinkel th in Grad */
function setCrank(th) {
  const a = th * D2R;
  crankRot.rotation.x = a; gearCrank.rotation.x = a; camRot.rotation.x = -a / 2; gearCam.rotation.x = -a / 2;
  magGears.forEach(g => { g.rotation.x = a * g.userData.k; }); magRot.forEach(g => { g.rotation.x = a * 1.5; }); distRot.forEach(g => { g.rotation.x = a / 2; }); pumpGears.forEach(g => { g.rotation.x = g.userData.dir * a * 1.5; }); altSpin.rotation.x = a * 2.6;
  for (let c = 0; c < EN.n; c++) {
    const d = pistonD(c, th), p = pinYZ(c, th), ph = phaseOf(c, th);
    MOV.piston[c].position.z = d;
    MOV.rod[c].position.set(EN.cx[c], p[0], p[1]); MOV.rod[c].rotation.x = rodAngle(c, th);
    ['in', 'ex'].forEach(k => {
      const lv = valveLift(k, ph), lt = lv / EN.ratio;
      (k === 'in' ? MOV.vin : MOV.vex)[c].position.z = -lv;
      MOV.tap[c][k].position.z = lt; MOV.push[c][k].g.position.copy(MOV.push[c][k].d).multiplyScalar(lt);
      MOV.rock[c][k].rotation.x = lt / (CAM.sockY - CAM.pivotY);
      MOV.spr[c][k].scale.z = (CAM.sprLen - lv) / CAM.sprLen;
    });
    const top = d + EN.crown; MOV.gas[c].position.z = top; MOV.gas[c].scale.z = Math.max(HEADZ.roof - top, 0.001);
  }
}
/* Farbe des Gases und Funken: fire 0 bis 1 = Stärke der Verbrennung, magL und magR = Magnete eingeschaltet, show = Gas anzeigen */
const _gc = new T.Color();
function gasLook(ph, fire) {
  const a = mod(ph - EN.ign, 720);                       // Grad seit dem Zündfunken
  if (ph >= 360 + 15 && ph < EN.ivc) return [0.3, 0.68, 1.0, 0.34 + 0.16 * sstep(375, 540, ph)];                                        // Ansaugen: frisches Gemisch
  if (ph >= EN.ivc && ph < EN.ign) { const t = (ph - EN.ivc) / (EN.ign - EN.ivc); return [lerp(0.3, 0.5, t), lerp(0.68, 0.3, t), lerp(1.0, 0.95, t), lerp(0.5, 0.8, t)]; }   // Verdichten
  if (a < 25 + EN.evo) {                                 // Verbrennen und Entspannen
    if (fire <= 0.02) { const t = sstep(0, 25 + EN.evo, a); return [0.5, 0.3, 0.95, lerp(0.8, 0.4, t)]; }
    const f = sstep(0, 22, a), e = sstep(22, 25 + EN.evo, a);
    const hot = [lerp(1.0, 0.62, e), lerp(0.93, 0.2, Math.pow(e, 0.6)), lerp(0.6, 0.08, Math.pow(e, 0.4))];                              // gelbweiss, orange, dunkelrot
    return [lerp(0.5, hot[0], f), lerp(0.3, hot[1], f), lerp(0.95, hot[2], f), lerp(0.8, lerp(0.95, 0.7, e), f) * (0.75 + 0.25 * fire)];
  }
  const t = sstep(EN.evo, 375, ph);                                                                            // Ausstossen: Abgas
  return fire > 0.02 ? [0.34, 0.3, 0.28, lerp(0.7, 0.3, t)] : [0.4, 0.55, 0.8, lerp(0.4, 0.2, t)];
}
function setGas(th, fire, magL, magR, show, turning) {
  for (let c = 0; c < EN.n; c++) {
    const ph = phaseOf(c, th), m = MOV.gas[c];
    m.visible = show;
    if (show) { const q = gasLook(ph, fire); m.material.color.setRGB(q[0], q[1], q[2]); m.material.opacity = q[3]; }
  }
  PLUGS.forEach(p => {
    const a = mod(phaseOf(p.c, th) - EN.ign, 720), on = a < 16 && (p.mag === 'L' ? magL : magR) && turning;
    p.sp.visible = on; if (on) p.sp.scale.setScalar(0.085 + 0.07 * Math.random());
  });
}
