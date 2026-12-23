/* Junkers Ju 52/3m, Teil 25: Innenleben des Sternmotors. Kurbelwelle mit einer Kröpfung, Hauptpleuel (Zylinder 1) mit acht Anlenkpleueln, Kolben, Nockentrommel mit 1/8 Drehzahl,
   Stössel, Stossstangen, Kipphebel, Ventile, Laderrad mit zehnfacher Drehzahl, Zündkerzen und Gas im Zylinder. setCrank(th) stellt alles auf den Kurbelwinkel th in Grad. */
const pCrank = epart('crankshaft', 'inside'), pMRod = epart('master-rod', 'inside'), pLRod = epart('link-rods', 'inside'), pPis = epart('pistons', 'inside'), pCam = epart('cam-drum', 'inside', { ex: [0.12, 0, 0] }), pPush = epart('pushrods', 'inside'), pRock = epart('rockers', 'inside'), pVin = epart('valves-in', 'inside'), pVex = epart('valves-ex', 'inside'), pSpr = epart('valve-springs', 'inside'), pGas = epart('gas', 'inside'), pImp = epart('impeller', 'inside', { ex: [-0.28, 0, 0] }), pPlug = epart('spark-plugs', 'ign'), pHarn = epart('ignition-harness', 'ign', { exHide: true });
const crankRot = new T.Group(), crankFront = new T.Group(), camRot = new T.Group(), idlerRot = new T.Group(), impRot = new T.Group(), MOV = { piston: [], rod: [], vin: [], vex: [], spr: [], tap: [], push: [], rock: [], gas: [] };
const CD = { x: { in: 0.125, ex: 0.158 }, r: 0.128, da: { in: -7, ex: 7 }, tap: 0.060, rx: 0.104, ry: 0.585, pv: 0.05 };          // Nockentrommel, Versatz der Stösselreihen, Kipphebel
(function () {
  /* Kurbelwelle: vorn der Propellerzapfen, hinten der Antrieb von Lader und Hilfsgeräten */
  pCrank.g.add(crankRot); crankRot.add(crankFront); const A = (g, m) => { m.userData.keep = true; g.add(m); };
  const web = (x0, x1) => { const s = new T.Shape(); s.absarc(EN.r, 0, 0.047, -PI / 2, PI / 2, false); s.lineTo(0, 0.060); s.lineTo(-0.02, 0.098); s.absarc(0, 0, 0.142, PI * 0.72, PI * 1.28, false); s.lineTo(-0.02, -0.098); s.lineTo(0, -0.060); const g = new T.ExtrudeGeometry(s, { depth: x1 - x0, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 1, curveSegments: 20 }); /* Form liegt in (radial, quer): nach (y, z) drehen, Tiefe nach x */ g.applyMatrix4(new T.Matrix4().makeBasis(V(0, 1, 0), V(0, 0, 1), V(1, 0, 0))); g.translate(x0, 0, 0); return g; };
  A(crankRot, rod(V(-0.034, EN.r, 0), V(0.034, EN.r, 0), 0.038, MAT.crank, 30)); A(crankRot, mesh(web(-0.080, -0.040), MAT.crank)); A(crankFront, mesh(web(0.040, 0.080), MAT.crank)); A(crankRot, rod(V(-0.078, 0, 0), V(-0.25, 0, 0), 0.033, MAT.crank, 26)); A(crankFront, rod(V(0.078, 0, 0), V(0.40, 0, 0), 0.040, MAT.crank, 28)); A(crankFront, mesh(gearGeo(0.044, 24, 0.018), MAT.gear, 0.215, 0, 0));
  [[-0.095, crankRot], [0.095, crankFront]].forEach(([x, g]) => A(g, mesh(revolve([[0.05, x - 0.012], [0.09, x - 0.012], [0.09, x + 0.012], [0.05, x + 0.012]], { axis: 'x', seg: 36 }), MAT.steel)));
  /* Hauptpleuel: grosses Auge mit den acht Anlenkbolzen */
  const I = (g, y0, y1, w, t, mat) => { A(g, box(t * 0.45, y1 - y0, w, mat, 0, (y0 + y1) / 2, 0)); [-1, 1].forEach(s => A(g, box(t, y1 - y0, w * 0.22, mat, 0, (y0 + y1) / 2, s * w * 0.42))); };
  const mr = new T.Group(); pMRod.g.add(mr); MOV.rod.push(mr); const G = MAT.gear, big = [[0.040, -0.032], [0.076, -0.032], [0.076, -0.020], [0.046, -0.016], [0.046, 0.016], [0.076, 0.020], [0.076, 0.032], [0.040, 0.032]]; A(mr, mesh(revolve(big, { axis: 'x', seg: 48 }), G)); I(mr, 0.066, EN.L - 0.02, 0.040, 0.030, G); A(mr, rod(V(-0.02, EN.L, 0), V(0.02, EN.L, 0), 0.027, G, 24)); for (let c = 1; c < 9; c++) { const a = cylA(c); A(mr, rod(V(-0.036, EN.kr * Math.cos(a), EN.kr * Math.sin(a)), V(0.036, EN.kr * Math.cos(a), EN.kr * Math.sin(a)), 0.0095, MAT.steel, 14)); }
  for (let c = 1; c < 9; c++) { const g = new T.Group(); pLRod.g.add(g); MOV.rod.push(g); A(g, rod(V(-0.0145, 0, 0), V(0.0145, 0, 0), 0.0165, MAT.rod, 20)); I(g, 0.012, EN.La - 0.018, 0.030, 0.024, MAT.rod); A(g, rod(V(-0.018, EN.La, 0), V(0.018, EN.La, 0), 0.025, MAT.rod, 22)); }
  /* Kolben */
  const pg = revolve([[0, 0.052], [0.0768, 0.052], [0.0768, -0.050], [0.066, -0.050], [0.066, 0.030], [0, 0.038]], { axis: 'y', seg: 36 });
  for (let c = 0; c < 9; c++) { const n = cylNode(pPis, c), p = new T.Group(); n.add(p); MOV.piston.push(p); const m = mesh(pg, cutMatOf('piston')); A(p, m); withCap(m, 'cyl'); [0.042, 0.033, 0.024].forEach((y, i) => A(p, mesh(revolve([[0.0775, y - 0.0018], [0.0775, y + 0.0018]], { axis: 'y', seg: 36, open: true }), i === 2 ? MAT.brass : MAT.dark))); A(p, rod(V(-0.06, 0, 0), V(0.06, 0, 0), 0.0155, MAT.steel, 18)); }
})();
function cutMatOf(k) { return MC[k] || (MC[k] = cutMat(MAT[k], 'cyl')); }
function gearGeo(r, teeth, thick, inner) {
  const m = r / teeth * 1.0, p = 360 / teeth, s = inner ? -1 : 1, ring = x => { const o = []; for (let i = 0; i < teeth; i++) [[-0.5, r - s * m * 1.2], [-0.32, r - s * m * 1.2], [-0.14, r + s * m], [0.14, r + s * m], [0.32, r - s * m * 1.2]].forEach(q => { const t = (i + q[0]) * p * D2R; o.push(V(x, q[1] * Math.cos(t), q[1] * Math.sin(t))); }); return o; };
  if (!inner) return loft([ring(-thick / 2), ring(thick / 2)], { capA: true, capB: true, solid: true });
  const R = x => ring(x).map(q => q.clone().multiplyScalar(1)), O = x => ring(x).map(q => { const l = Math.hypot(q.y, q.z), k = inner / l; return V(x, q.y * k, q.z * k); }); const g = loft([R(-thick / 2), R(thick / 2), O(thick / 2), O(-thick / 2), R(-thick / 2)]); outward(g); g.computeVertexNormals(); return g;
}
/* ---------- Nockentrommel mit vier Nocken je Reihe, angetrieben über ein Zwischenrad: 1/8 der Kurbelwellendrehzahl, gegenläufig ---------- */
(function () {
  const n = exNode(pCam.g, pCam.ex); n.add(camRot, idlerRot);
  ['in', 'ex'].forEach(k => { const w = 0.008, ring = x => range(0, 360, 180).slice(0, -1).map(a => { const r = CD.r + EN.lift * lobeH(k, a - CD.da[k]), t = a * D2R; return V(x, r * Math.cos(t), r * Math.sin(t)); }), inn = x => range(0, 360, 180).slice(0, -1).map(a => V(x, 0.112 * Math.cos(a * D2R), 0.112 * Math.sin(a * D2R))), x = CD.x[k], g = loft([inn(x - w), ring(x - w), ring(x + w), inn(x + w), inn(x - w)]); outward(g); const h = g.toNonIndexed(); h.computeVertexNormals(); const m = mesh(h, k === 'in' ? MAT.vin : MAT.vex); m.userData.keep = true; camRot.add(m); });
  const b = mesh(revolve([[0.100, 0.110], [0.118, 0.110], [0.118, 0.172], [0.100, 0.172]], { axis: 'x', seg: 60 }), MAT.cam); b.userData.keep = true; camRot.add(b); const rg = mesh(gearGeo(0.104, 80, 0.018, 0.118), MAT.gear, 0.190, 0, 0); rg.userData.keep = true; camRot.add(rg);
  /* Zwischenrad: 24 auf 45 Zähne, Ritzel auf Innenverzahnung */
  const r2 = 0.0385, dx = 0.044 + r2; idlerRot.position.set(0, dx * Math.cos(2.4), dx * Math.sin(2.4)); const a = mesh(gearGeo(r2, 21, 0.018), MAT.gear, 0.215, 0, 0), c = mesh(gearGeo(0.104 - dx, 12, 0.02), MAT.gear, 0.190, 0, 0); a.userData.keep = c.userData.keep = true; idlerRot.add(a, c, rod(V(0.175, 0, 0), V(0.232, 0, 0), 0.008, MAT.steel, 12));
})();
/* ---------- Ventiltrieb je Zylinder ---------- */
const VDIR = { in: V(0, Math.cos(HD.va), -Math.sin(HD.va)), ex: V(0, Math.cos(HD.va), Math.sin(HD.va)) }, SPL = 0.044;
(function () {
  const hx = []; for (let i = 0; i <= 60; i++) { const t = i / 60, a = t * 5 * TAU; hx.push(V(0.017 * Math.cos(a), t * SPL, 0.017 * Math.sin(a))); } const sg = sweep(hx, 0.0026, 5), vg = r => revolve([[0, 0], [r, 0], [r, 0.003], [0.010, 0.016], [0.0062, 0.026], [0.0062, 0.108], [0.021, 0.108], [0.021, 0.113], [0.0062, 0.113], [0.0062, 0.122], [0, 0.122]], { axis: 'y', seg: 24 }), G = { in: vg(0.034), ex: vg(0.031) };
  for (let c = 0; c < 9; c++) {
    const vn = { in: cylNode(pVin, c, [0, 0.42, 0]), ex: cylNode(pVex, c, [0, 0.42, 0]) }, sn = cylNode(pSpr, c, [0, 0.42, 0]), rn = cylNode(pRock, c, [0, 0.42, 0]), pn = cylNode(pPush, c, [0.12, 0.1, 0]); MOV.tap.push({}); MOV.push.push({}); MOV.rock.push({}); MOV.spr.push({});
    ['in', 'ex'].forEach(k => {
      const s = k === 'in' ? -1 : 1, d = VDIR[k], seat = V(0, 0.4435, s * HD.vz), q = new T.Quaternion().setFromUnitVectors(_Y, d);
      const o = new T.Group(); o.position.copy(seat); o.quaternion.copy(q); const v = new T.Group(), m = mesh(G[k], k === 'in' ? MAT.vin : MAT.vex); m.userData.keep = true; v.add(m); o.add(v); vn[k].add(o); (k === 'in' ? MOV.vin : MOV.vex).push(v);
      const so = new T.Group(); so.position.copy(seat); so.quaternion.copy(q); const sp = mesh(sg, MAT.spring, 0, 0.108 - SPL, 0); sp.userData.keep = true; so.add(sp); sn.add(so); MOV.spr[c][k] = sp;
      /* Kipphebel liegt längs: hinten auf dem Ventilschaft, vorn auf der Stossstange */
      const tip = seat.clone().addScaledVector(d, 0.122), rk = new T.Group(); rk.position.set(CD.pv, tip.y + 0.004, tip.z); rk.add(box(0.112, 0.013, 0.013, MAT.rod, 0.0, 0.002, 0), rod(V(0, 0, -0.012), V(0, 0, 0.012), 0.014, MAT.rod, 14), ball(0.008, MAT.steel, 0.052, -0.003, 0, 10), ball(0.008, MAT.steel, -0.052, -0.003, 0, 10)); rn.add(rk, rod(V(CD.pv, tip.y + 0.004, tip.z - 0.024), V(CD.pv, tip.y + 0.004, tip.z + 0.024), 0.006, MAT.steel, 10)); MOV.rock[c][k] = rk;
      /* Stössel im vorderen Gehäuse, Stossstange im Schutzrohr */
      const da = CD.da[k] * D2R, dir = V(0, Math.cos(da), Math.sin(da)), t0 = dir.clone().multiplyScalar(CD.r).setX(CD.x[k]), t1 = dir.clone().multiplyScalar(CD.r + CD.tap).setX(CD.x[k]), top = V(CD.rx, tip.y - 0.003, tip.z), t = new T.Group(); t.add(rod(t0, t1, 0.0095, MAT.steel, 14)); pn.add(t); MOV.tap[c][k] = { g: t, d: dir }; const p = new T.Group(); p.add(rod(t1, top, 0.0055, MAT.chrome, 10)); pn.add(p); MOV.push[c][k] = { g: p, d: top.clone().sub(t1).normalize() }; const tb = rod(t1.clone().lerp(top, 0.06), t1.clone().lerp(top, 0.91), 0.0125, MAT.tubeG, 14, null, true); tb.userData.keep = true; pn.add(tb);
    });
  }
})();
/* ---------- Lader: Laufrad, Leitschaufeln ---------- */
(function () {
  const n = exNode(pImp.g, pImp.ex); impRot.position.x = -0.18; n.add(impRot); const A = m => { m.userData.keep = true; impRot.add(m); }; A(mesh(revolve([[0, -0.030], [0.02, -0.030], [0.035, -0.012], [0.12, 0.020], [0.12, 0.024], [0, 0.026]], { axis: 'x', seg: 40 }), MAT.alu)); for (let i = 0; i < 16; i++) { const g = new T.Group(); g.rotation.x = i / 16 * TAU; const s = new T.Shape(); s.moveTo(0.022, -0.030); s.lineTo(0.055, -0.036); s.lineTo(0.12, 0.004); s.lineTo(0.12, 0.021); s.lineTo(0.035, -0.010); const m = mesh(new T.ExtrudeGeometry(s, { depth: 0.0025, bevelEnabled: false }).applyMatrix4(new T.Matrix4().makeBasis(V(0, 1, 0), V(1, 0, 0), V(0, 0, 1))), MAT.steel); m.userData.keep = true; g.add(m); impRot.add(g); }
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, b = a + 0.32; const p = V(0, Math.cos(a) * 0.135, Math.sin(a) * 0.135), q = V(0, Math.cos(b) * 0.215, Math.sin(b) * 0.215); n.add(mesh(loft([[p.clone().setX(-0.175), p.clone().setX(-0.150)], [q.clone().setX(-0.175), q.clone().setX(-0.150)]], { open: true }), MAT.baffle)); }
  for (let i = 0; i < 9; i++) { const P = range(0, 1, 16).map(t => { const a = i / 9 * TAU + t * 1.5, r = lerp(0.03, 0.25, t); return V(lerp(-0.23, -0.17, Math.min(1, t * 3)), Math.cos(a) * r, Math.sin(a) * r); }); flow(P, { part: pImp, col: SYS.air, size: 0.009, gap: 0.05, v: 0.9, on: e => e.rpm > 60, rate: e => 0.4 + 1.6 * e.rpm / RPM_MAX }); }
})();
/* ---------- Zündkerzen, Funken, Kabelring ---------- */
const PLUGS = [];
(function () {
  const body = revolve([[0, 0], [0.0045, 0], [0.008, 0.012], [0.013, 0.014], [0.013, 0.036], [0.009, 0.041], [0, 0.041]], { seg: 6 }), cer = revolve([[0, 0.041], [0.0085, 0.041], [0.007, 0.07], [0.005, 0.088], [0, 0.088]], { seg: 12 });
  const h = 0.150, ringP = range(0, 360, 60).map(a => V(0.168, Math.cos(a * D2R) * 0.245, Math.sin(a * D2R) * 0.245)); pHarn.g.add(mesh(sweep(ringP, 0.0135, 8), MAT.brass)); [['L', -1], ['R', 1]].forEach(([k, s]) => pipe(pHarn, [MAGPOS[k].clone().add(V(-0.12, 0.05, 0)), V(-0.36, 0.30, s * 0.10), V(-0.06, 0.40, s * 0.14), V(0.10, 0.32, s * 0.12), V(0.168, 0.24, s * 0.06)], 0.010, k === 'L' ? MAT.ignL : MAT.ignR, { rad: 0.07 })); void h;
  for (let c = 0; c < 9; c++) [1, -1].forEach(s => { const n = cylNode(pPlug, c, [s * 0.10, 0.22, 0]), g = new T.Group(); g.position.set(s * 0.062, 0.437, 0); g.rotation.z = -s * 72 * D2R; g.add(mesh(body, MAT.steel), mesh(cer, MAT.ceramic)); n.add(g); const sp = glow(0xe8f4ff, 0.12); sp.position.set(s * 0.05, 0.438, 0); sp.visible = false; n.add(sp); PLUGS.push({ c: c, mag: s > 0 ? 'R' : 'L', sp: sp });
    const te = cyP(c, s * 0.146, 0.464, 0); pipe(pHarn, s > 0 ? [cyP(c, 0.168, 0.245, 0), cyP(c, 0.178, 0.33, 0), cyP(c, 0.182, 0.44, 0), te] : [cyP(c, 0.168, 0.245, 0, 20), cyP(c, 0.10, 0.34, 0, 20), cyP(c, -0.10, 0.36, 0, 20), cyP(c, -0.17, 0.42, 0, 8), te], 0.0055, s > 0 ? MAT.ignR : MAT.ignL, { rad: 0.05, n: 4 }); });
  const g = revolve([[0, 0], [EN.R - 0.001, 0], [EN.R - 0.001, 1], [0, 1]], { axis: 'y', seg: 30 }), dome = revolve([[EN.R - 0.001, 0], [0.067, 0.016], [0.049, 0.028], [0.026, 0.035], [0, 0.0365]], { axis: 'y', seg: 30, open: true });
  for (let c = 0; c < 9; c++) { const mt = new T.MeshBasicMaterial({ color: 0x6fc3ff, transparent: true, opacity: 0.3, depthWrite: false, toneMapped: false, side: T.DoubleSide }), m = mesh(g, mt), d = mesh(dome, mt, 0, 0.42, 0); [m, d].forEach(q => { q.userData.keep = true; q.renderOrder = 4; q.raycast = function () {}; }); m.userData.dome = d; cylNode(pGas, c).add(m, d); MOV.gas.push(m); }
})();
/* Stellt alle bewegten Teile auf den Kurbelwinkel th in Grad */
function setCrank(th) {
  const a = th * D2R; crankRot.rotation.x = a; camRot.rotation.x = -a / 8; idlerRot.rotation.x = -a * 0.044 / 0.0385; impRot.rotation.x = a * EN.imp;
  for (let c = 0; c < 9; c++) {
    const d = pistonD(c, th), k = knuckle(c, th), ph = phaseOf(c, th); MOV.piston[c].position.y = d; MOV.rod[c].position.set(0, k[0], k[1]); MOV.rod[c].rotation.x = rodA(c, th);
    ['in', 'ex'].forEach(q => { const l = valveLift(q, ph), T1 = MOV.tap[c][q], P = MOV.push[c][q]; (q === 'in' ? MOV.vin : MOV.vex)[c].position.y = -l; T1.g.position.copy(T1.d).multiplyScalar(l); P.g.position.copy(P.d).multiplyScalar(l); MOV.rock[c][q].rotation.z = l / 0.052; MOV.spr[c][q].scale.y = (SPL - l) / SPL; });
    const top = d + EN.crown; MOV.gas[c].position.y = top; MOV.gas[c].scale.y = Math.max(0.42 - top, 0.001);
  }
}
/* Farbe des Gases und Funken: fire 0 bis 1 = Stärke der Verbrennung, magL und magR = Magnete eingeschaltet, show = Gas anzeigen */
function gasLook(ph, fire) {
  const a = mod(ph - EN.ign, 720);
  if (ph >= 375 && ph < EN.ivc) return [0.3, 0.68, 1.0, 0.34 + 0.16 * sstep(375, 540, ph)];
  if (ph >= EN.ivc && ph < EN.ign) { const t = (ph - EN.ivc) / (EN.ign - EN.ivc); return [lerp(0.3, 0.5, t), lerp(0.68, 0.3, t), lerp(1.0, 0.95, t), lerp(0.5, 0.8, t)]; }
  if (a < 28 + EN.evo) { if (fire <= 0.02) return [0.5, 0.3, 0.95, lerp(0.8, 0.4, sstep(0, 28 + EN.evo, a))]; const f = sstep(0, 22, a), e = sstep(22, 28 + EN.evo, a), hot = [lerp(1.0, 0.62, e), lerp(0.93, 0.2, Math.pow(e, 0.6)), lerp(0.6, 0.08, Math.pow(e, 0.4))]; return [lerp(0.5, hot[0], f), lerp(0.3, hot[1], f), lerp(0.95, hot[2], f), lerp(0.8, lerp(0.95, 0.7, e), f) * (0.75 + 0.25 * fire)]; }
  const t = sstep(EN.evo, 375, ph); return fire > 0.02 ? [0.34, 0.3, 0.28, lerp(0.7, 0.3, t)] : [0.4, 0.55, 0.8, lerp(0.4, 0.2, t)];
}
function setGas(th, fire, magL, magR, show, turning) {
  for (let c = 0; c < 9; c++) { const m = MOV.gas[c]; m.visible = m.userData.dome.visible = show; if (show) { const q = gasLook(phaseOf(c, th), fire); m.material.color.setRGB(q[0], q[1], q[2]); m.material.opacity = q[3]; } }
  PLUGS.forEach(p => { const a = mod(phaseOf(p.c, th) - EN.ign, 720), on = a < 16 && (p.mag === 'L' ? magL : magR) && turning; p.sp.visible = on; if (on) p.sp.scale.setScalar(0.11 + 0.08 * Math.random()); });
}
