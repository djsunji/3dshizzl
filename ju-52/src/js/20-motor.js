/* Junkers Ju 52/3m, Teil 20: Propeller und Motor von aussen. BMW 132 A3: Neunzylinder-Sternmotor mit Lader, Weiterentwicklung der Pratt & Whitney Hornet.
   Alles hängt in ENG (mittlerer Motor) im Motorsystem: x nach vorn, Kurbelwelle auf y = z = 0, Zylinderebene bei x = 0. Die Flügelmotoren sind Kopien derselben Körper
   (60-bedienung), nicht gespiegelt, denn alle drei drehen gleich herum. Bohrung, Hub, Verdichtung, Untersetzungen und Leistung nach den Quellen; Gehäuse, Kanäle und Leitungen sind angenähert. */
const ENG = new T.Group(), ENGL = new T.Group(), ENGR = new T.Group(), TWINS = [ENGL, ENGR], ENGS = [ENGL, ENG, ENGR];
ENG.position.copy(at(0.55, 0, 0)); ENGL.position.copy(at(ED, EY, -EZ)); ENGR.position.copy(at(ED, EY, EZ)); ENGL.rotation.y = AC.toe * D2R; ENGR.rotation.y = -AC.toe * D2R; root.add(ENG, ENGL, ENGR);
const EXP = [];                                         // Knoten der Explosionsansicht: { o, ex }
function exNode(parent, ex) { const g = new T.Group(); parent.add(g); if (ex) EXP.push({ o: g, ex: V(ex[0], ex[1], ex[2]) }); return g; }
function epart(id, grp, o) { return part(id, grp, Object.assign({ parent: ENG }, o || {})); }
/* Knoten im System von Zylinder c: y nach aussen, x nach vorn. ex = Versatz in der Explosionsansicht */
function cylNode(p, c, ex) { const g = new T.Group(); g.rotation.x = cylA(c); p.g.add(g); return exNode(g, ex); }
const cyP = (c, x, y, z, da) => { const a = cylA(c) + (da || 0) * D2R; return V(x, y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)); };
/* Schnitt quer zur Kurbelwelle durch die Zylinderebene: alles vor x = 0 fällt weg */
const MC = { kase: cutMat(MAT.kase, 'kase'), barrel: cutMat(MAT.barrel, 'cyl'), head: cutMat(MAT.head, 'cyl'), cover: cutMat(MAT.kase, 'cyl') };
MAT.ignL = M(0xff8f1f, { roughness: 0.5, metalness: 0.1, envMapIntensity: 0.5 }); MAT.ignR = M(0xa6d936, { roughness: 0.5, metalness: 0.1, envMapIntensity: 0.5 });
const HD = { deck: 0.402, roof: 0.456, vz: 0.037, va: 24 * D2R, top: 0.545, bz: 0.082, by: 0.575 };          // Zylinderkopf: Dichtfläche, Brennraumdach, Lage und Neigung der Ventile, Kipphebelkasten
const COWLOFF = ['townend-ring', 'naca-cowls'], CUTHIDE = ['propeller', 'prop-hub', 'nose-case', 'pushrods', 'cam-drum', 'ignition-harness'];

/* ---------- Propeller: zwei feste Blätter aus Leichtmetall, direkt auf der Kurbelwelle ---------- */
const PROPX = 0.47, pProp = part('propeller', 'prop'), pHub = part('prop-hub', 'prop'), props = [];
(function () {
  const rs = [0.13, 0.19, 0.27, 0.36, 0.5, 0.66, 0.84, 1.02, 1.2, 1.32, 1.4, 1.44, 1.45], cs = [0.10, 0.12, 0.16, 0.20, 0.25, 0.285, 0.305, 0.30, 0.265, 0.21, 0.145, 0.085, 0.03], n = 10;
  const ring = (r, i) => { const c = cs[i], th = i === 0 ? 0.98 : i === 1 ? 0.62 : lerp(0.34, 0.06, Math.pow((r - 0.13) / 1.32, 0.6)), b = i ? Math.min(Math.atan(PR.pitch / (TAU * r)), 48 * D2R) : 46 * D2R, sb = Math.sin(b), cb = Math.cos(b), o = [];
    const P = (xc, up) => { const yc = i === 0 ? (up ? 1 : -1) * Math.sqrt(Math.max(0, xc - xc * xc)) : (up ? 1 : -0.12) * thk(xc) * th * 1.1, u = 0.42 - xc; return V(c * (u * sb + yc * cb), r, c * (u * cb - yc * sb)); };
    for (let k = 0; k <= n; k++) o.push(P((1 + Math.cos(k / n * PI)) / 2, true)); for (let k = 1; k < n; k++) o.push(P((1 - Math.cos(k / n * PI)) / 2, false)); return o; };
  const bg = loft(rs.map(ring), { capA: true, capB: true, solid: true }), tip = loft(rs.slice(8).map((r, i) => ring(r, i + 8)), { open: false }), front = M(0xaeb4b9, { roughness: 0.32, metalness: 0.9 }), yel = M(0xd8a51c, { roughness: 0.45, side: T.DoubleSide });
  const bt = canvasTex(256, 256, x => { const g = x.createRadialGradient(128, 128, 8, 128, 128, 127); g.addColorStop(0, 'rgba(70,74,78,0)'); g.addColorStop(0.16, 'rgba(70,74,78,.42)'); g.addColorStop(0.80, 'rgba(70,74,78,.26)'); g.addColorStop(0.83, 'rgba(216,165,28,.5)'); g.addColorStop(0.985, 'rgba(216,165,28,.38)'); g.addColorStop(1, 'rgba(216,165,28,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); });
  ENGS.forEach((e, k) => {
    const mk = p => { const o = new T.Group(), q = new T.Group(); o.position.copy(e.position); o.rotation.copy(e.rotation); p.g.add(o); q.position.x = PROPX; o.add(q); return q; }, a = mk(pProp), b = mk(pHub);
    [0, PI].forEach(w => { const r = new T.Group(); r.rotation.x = w; const m = mesh(bg, front), t = mesh(tip, yel); t.scale.set(1.06, 1.0005, 1.015); m.userData.keep = t.userData.keep = true; r.add(m, t); a.add(r); });
    b.add(mesh(revolve([[0, -0.085], [0.085, -0.085], [0.095, -0.07], [0.095, -0.05], [0.07, -0.04], [0.075, 0.05], [0.055, 0.065], [0.042, 0.11], [0, 0.12]], { axis: 'x', seg: 28 }), MAT.steel)); b.add(rod(V(0, 0.02, 0), V(0, 0.16, 0), 0.056, MAT.steel, 22), rod(V(0, -0.02, 0), V(0, -0.16, 0), 0.056, MAT.steel, 22)); for (let i = 0; i < 8; i++) { const w = i / 8 * TAU; b.add(rod(V(-0.05, Math.cos(w) * 0.08, Math.sin(w) * 0.08), V(-0.03, Math.cos(w) * 0.08, Math.sin(w) * 0.08), 0.008, MAT.dark, 6)); } [0.105, 0.14].forEach(y => [-1, 1].forEach(s => b.add(rod(V(0, s * (y - 0.01), 0), V(0, s * (y + 0.01), 0), 0.063, MAT.dark, 22))));
    const blur = new T.Mesh(new T.CircleGeometry(PR.R, 72), new T.MeshBasicMaterial({ map: bt, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide })); blur.rotation.y = PI / 2; blur.userData.keep = true; blur.raycast = function () {}; blur.renderOrder = 5; const o2 = new T.Group(); o2.position.copy(e.position); o2.rotation.copy(e.rotation); const o3 = new T.Group(); o3.position.x = PROPX; o3.add(blur); o2.add(o3); pProp.g.add(o2);
    props.push({ spin: [a, b], blur: blur });
  });
})();

/* ---------- Gehäuse: Mittelteil, vorderes Gehäuse mit Steuerung, Ladergehäuse, Gerätedeckel ---------- */
const pCase = epart('crankcase', 'engine'), pNoseC = epart('nose-case', 'engine', { ex: [0.22, 0, 0] }), pCyl = epart('cylinders', 'engine'), pHead = epart('cylinder-heads', 'engine'), pBox = epart('rocker-boxes', 'engine'), pBlow = epart('supercharger-case', 'air', { ex: [-0.2, 0, 0] }), pAcc = epart('accessory-case', 'engine', { ex: [-0.34, 0, 0] });
(function () {
  const add = (p, prof, mat, lvl, seg) => { const n = exNode(p.g, p.ex), m = mesh(revolve(prof, { axis: 'x', seg: seg || 54, crease: 28 }), mat); m.userData.keep = true; n.add(m); if (lvl) withCap(m, lvl); return n; };
  add(pCase, [[0.168, -0.095], [0.186, -0.095], [0.186, 0.095], [0.168, 0.095]], MC.kase, 'kase'); for (let c = 0; c < 9; c++) { const g = cylNode(pCase, c), f = mesh(revolve([[0.082, 0.17], [0.112, 0.17], [0.112, 0.192], [0.082, 0.192]], { axis: 'y', seg: 30 }), MC.kase); f.userData.keep = true; g.add(f); withCap(f, 'kase'); for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * TAU; if (Math.cos(a) > 0.03) continue; g.add(rod(V(Math.cos(a) * 0.101, 0.19, Math.sin(a) * 0.101), V(Math.cos(a) * 0.101, 0.203, Math.sin(a) * 0.101), 0.006, MAT.steel, 6)); } }
  const nn = add(pNoseC, [[0.168, 0.096], [0.192, 0.096], [0.198, 0.105], [0.198, 0.178], [0.188, 0.19], [0.16, 0.205], [0.12, 0.26], [0.09, 0.32], [0.075, 0.375], [0.05, 0.378], [0.05, 0.36], [0.07, 0.31], [0.10, 0.25], [0.145, 0.195], [0.168, 0.18]], MAT.kase);
  for (let i = 0; i < 18; i++) { const a = (i + 0.5) / 18 * TAU; nn.add(rod(V(0.178, Math.cos(a) * 0.186, Math.sin(a) * 0.186), V(0.2, Math.cos(a) * 0.182, Math.sin(a) * 0.182), 0.0065, MAT.steel, 6)); } nn.add(box(0.03, 0.05, 0.09, MAT.brass, 0.262, 0.115, 0));
  add(pBlow, [[0.168, -0.096], [0.20, -0.096], [0.262, -0.115], [0.275, -0.135], [0.275, -0.215], [0.262, -0.23], [0.17, -0.245], [0.17, -0.235], [0.25, -0.22], [0.262, -0.20], [0.262, -0.145], [0.25, -0.128], [0.168, -0.106]], MAT.kase);
  const an = add(pAcc, [[0, -0.246], [0.17, -0.246], [0.175, -0.26], [0.17, -0.34], [0.15, -0.37], [0.06, -0.385], [0, -0.385]], MAT.kase); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; an.add(rod(V(-0.262, Math.cos(a) * 0.18, Math.sin(a) * 0.18), V(-0.24, Math.cos(a) * 0.18, Math.sin(a) * 0.18), 0.0065, MAT.steel, 6)); }
  /* Zylinder: Stahlbüchse mit gedrehten Rippen, Leichtmetallkopf mit Rippen, zwei Kipphebelkästen nebeneinander */
  const bp = [[EN.R, 0.150], [0.0835, 0.150], [0.0835, 0.192]]; for (let i = 0; i < 17; i++) { const y = 0.202 + i * 0.0116; bp.push([0.0855, y], [0.108, y + 0.0012], [0.108, y + 0.0032], [0.0855, y + 0.0044]); } bp.push([0.0855, 0.402], [EN.R, 0.402]);
  const barG = revolve(bp, { axis: 'y', seg: 34, crease: 20 }), hp = [[0.0778, 0.396], [0.0778, 0.420], [0.068, 0.436], [0.05, 0.448], [0.026, 0.455], [0, 0.4565], [0, 0.532], [0.07, 0.530]]; for (let i = 0; i < 9; i++) { const y = 0.526 - i * 0.0135, r = 0.122 - 0.020 * Math.pow(Math.max(0, 3 - i) / 3, 1.5); hp.push([0.092, y], [r, y - 0.0015], [r, y - 0.0042], [0.092, y - 0.0058]); } hp.push([0.092, 0.396]);
  const headG = revolve(hp, { axis: 'y', seg: 36, crease: 20 }), finG = new T.BoxGeometry(0.15, 0.036, 0.0035);
  const bx = (s) => { const r = (x, k, y0) => [[-0.026, 0], [0.026, 0], [0.026, 0.034], [0.012, 0.048], [-0.012, 0.048], [-0.026, 0.034]].map(q => V(x, y0 + q[1] * k, s * HD.bz + q[0] * k)); return loft([r(-0.052, 0.55, 0.560), r(-0.04, 1, 0.552), r(0.115, 1, 0.552), r(0.13, 0.6, 0.560)], { capA: true, capB: true, solid: true }); }, boxG = [-1, 1].map(bx);
  for (let c = 0; c < 9; c++) {
    const n = cylNode(pCyl, c, [0, 0.10, 0]), h = cylNode(pHead, c, [0, 0.22, 0]), b = cylNode(pBox, c, [0, 0.34, 0]), a = mesh(barG, MC.barrel), d = mesh(headG, MC.head); a.userData.keep = d.userData.keep = true; n.add(a); h.add(d); withCap(a, 'cyl'); withCap(d, 'cyl');
    [-1, 0, 1].forEach(i => { const f = mesh(finG, MC.head, 0, 0.545, i * 0.026); f.userData.keep = true; h.add(f); }); [-1, 1].forEach((s, i) => { const nk = mesh(new T.CylinderGeometry(0.024, 0.03, 0.055, 16), MC.head); nk.position.set(0, 0.535, s * 0.074); nk.rotation.x = s * HD.va; nk.userData.keep = true; h.add(nk); withCap(nk, 'cyl'); const q = mesh(boxG[i], MC.cover); q.userData.keep = true; b.add(q); withCap(q, 'cyl');
      /* Stutzen: links Einlass, rechts Auslass, beide nach hinten */ const st = rod(V(-0.05, 0.478, s * 0.052), V(-0.135, 0.478, s * 0.062), 0.034, MAT.head, 18, 0.032); h.add(st, rod(V(-0.130, 0.478, s * 0.062), V(-0.140, 0.478, s * 0.062), 0.043, MAT.head, 18)); });
  }
})();

/* ---------- Ansaugrohre vom Lader zu den Zylindern, Vergaser, Luftkanal, Abgassammler ---------- */
const pInt = epart('intake-pipes', 'air', { ex: [-0.1, 0, 0] }), pCarb = epart('carburettor', 'air', { ex: [-0.24, -0.26, 0] }), pScoop = epart('air-intake', 'air', { ex: [0, -0.4, 0] }), pExh = epart('exhaust-collector', 'air', { ex: [-0.42, 0, 0] });
const intakeP = [];
let throttleFlap = null;
(function () {
  const nI = exNode(pInt.g, pInt.ex), nC = exNode(pCarb.g, pCarb.ex), nS = exNode(pScoop.g, pScoop.ex), nE = exNode(pExh.g, pExh.ex), hot = M(0x6d5a4c, { roughness: 0.55, metalness: 0.75 }), LV = c => e => e.running && valveLift('in', phaseOf(c, E.th)) > 0;
  for (let c = 0; c < 9; c++) {
    const P = [cyP(c, -0.175, 0.255, -0.02), cyP(c, -0.18, 0.33, -0.045), cyP(c, -0.185, 0.45, -0.066), cyP(c, -0.165, 0.478, -0.062), cyP(c, -0.138, 0.478, -0.062)]; pipe(nI, P, 0.027, MAT.alu, { rad: 0.06, seg: 14, n: 6 }); flow(rline(P, 0.06, 6), { part: pInt, col: SYS.air, size: 0.013, gap: 0.07, v: 0.7, on: LV(c) });
    const X = [cyP(c, -0.138, 0.478, 0.062), cyP(c, -0.20, 0.478, 0.066), cyP(c, -0.245, 0.49, 0.085), cyP(c, -0.25, 0.52, 0.12)]; pipe(nE, X, 0.031, hot, { rad: 0.05, seg: 14, n: 6 }); flow(rline(X, 0.05, 6), { part: pExh, col: SYS.exh, size: 0.014, gap: 0.07, v: 0.9, on: e => e.running && valveLift('ex', phaseOf(c, E.th)) > 0 });
  }
  /* Sammelring hinter den Zylindern, unten offen, mit Auspuffrohr nach hinten unten */
  const arcP = range(-152, 208, 72).map(a => { const w = a * D2R; return V(-0.25, Math.cos(w) * 0.535, Math.sin(w) * 0.535); }); nE.add(mesh(sweep(arcP, u => 0.042 + 0.014 * Math.abs(u - 0.5) * 2, 16), hot));
  const out = [V(-0.25, -0.49, 0.24), V(-0.30, -0.60, 0.29), V(-0.48, -0.70, 0.32), V(-1.0, -0.74, 0.33), V(-1.35, -0.78, 0.33)]; pipe(nE, out, 0.058, hot, { rad: 0.16, seg: 18, n: 8 }); const tk = arcP.slice(0, 63); void tk; flow(rline(out, 0.16, 8), { part: pExh, col: SYS.exh, size: 0.024, gap: 0.11, v: 1.6, on: e => e.running });
  /* Doppelvergaser unter dem Ladergehäuse, darunter der Luftkanal */
  nC.add(mesh(loft([[-0.30, 0.10, 0.09], [-0.36, 0.115, 0.10], [-0.44, 0.115, 0.10], [-0.47, 0.10, 0.085]].map(q => rectRing(q[0], -0.315, q[1], q[2])), { solid: true, capA: true, capB: true }), MAT.alu)); [-1, 1].forEach(s => { nC.add(rod(V(-0.39, -0.33, s * 0.10), V(-0.32, -0.33, s * 0.10), 0.045, MAT.alu, 18), rod(V(-0.315, -0.47, s * 0.045), V(-0.315, -0.30, s * 0.045), 0.044, MAT.kase, 20)); }); nC.add(rod(V(-0.315, -0.37, -0.12), V(-0.315, -0.37, 0.12), 0.006, MAT.steel, 8)); throttleFlap = new T.Group(); throttleFlap.position.set(-0.315, -0.37, 0); [-1, 1].forEach(s => throttleFlap.add(mesh(new T.CylinderGeometry(0.04, 0.04, 0.003, 22), MAT.brass, 0, 0, s * 0.045))); nC.add(throttleFlap); throttleFlap.userData.live = 1;
  pipe(nC, [V(-0.315, -0.31, 0), V(-0.315, -0.20, 0), V(-0.30, -0.10, 0), V(-0.255, -0.05, 0)], 0.058, MAT.kase, { rad: 0.08, seg: 18, n: 6 });
  const duct = [[0.02, -0.60, 0.13, 0.055], [-0.10, -0.60, 0.12, 0.05], [-0.22, -0.56, 0.11, 0.055], [-0.315, -0.48, 0.10, 0.05]]; nS.add(mesh(loft(duct.map((q, i) => { const a = i < 2 ? 0 : i === 2 ? 0.6 : PI / 2; return range(0, 1, 24).slice(0, -1).map(u => { const w = u * TAU, h = Math.sin(w) * q[3], z = Math.cos(w) * q[2]; return V(q[0] - Math.sin(a) * h * (i === 3 ? 1 : 1), q[1] + Math.cos(a) * h, z); }); })), MAT.cowl));
  const air = [V(0.25, -0.60, 0), V(0, -0.60, 0), V(-0.18, -0.58, 0), V(-0.315, -0.46, 0), V(-0.315, -0.2, 0), V(-0.30, -0.08, 0), V(-0.19, -0.04, 0)]; flow(rline(air, 0.1, 6), { part: pScoop, col: SYS.air, size: 0.018, gap: 0.085, v: 0.9, on: e => e.rpm > 60, rate: e => 0.4 + e.rpm / RPM_MAX });
})();
function rectRing(x, y, w, h) { return range(0, 1, 28).slice(0, -1).map(u => { const a = u * TAU, c = Math.cos(a), s = Math.sin(a), k = 0.45; return V(x, y + h * Math.sign(s) * Math.pow(Math.abs(s), k), w * Math.sign(c) * Math.pow(Math.abs(c), k)); }); }

/* ---------- Hauben: Townend-Ring am mittleren, lange NACA-Haube an den Flügelmotoren ---------- */
const pTown = epart('townend-ring', 'engine'), pNaca = part('naca-cowls', 'engine'), pBaf = epart('cooling-air', 'air');
(function () {
  const ring = pr => mesh(revolve(pr, { axis: 'x', seg: 96, crease: 40 }), MAT.cowl), t = ring([[0.695, 0.17], [0.705, 0.195], [0.725, 0.205], [0.748, 0.185], [0.765, 0.12], [0.768, 0.04], [0.757, -0.08], [0.735, -0.205], [0.733, -0.205], [0.750, -0.08], [0.755, 0.04], [0.728, 0.10], [0.705, 0.14]]); pTown.g.add(t); for (let i = 0; i < 9; i++) { const c = i; pTown.g.add(rod(cyP(c, 0.02, 0.62, 0), cyP(c, 0.0, 0.752, 0), 0.008, MAT.steel, 8)); }
  [ENGL, ENGR].forEach(e => { const g = new T.Group(); g.position.copy(e.position); g.rotation.copy(e.rotation); pNaca.g.add(g); g.add(ring([[0.565, 0.33], [0.572, 0.365], [0.60, 0.385], [0.645, 0.372], [0.70, 0.31], [0.742, 0.20], [0.762, 0.05], [0.765, -0.12], [0.752, -0.32], [0.715, -0.52], [0.672, -0.66], [0.669, -0.66], [0.71, -0.52], [0.745, -0.32], [0.755, -0.12], [0.735, 0.10], [0.66, 0.26], [0.60, 0.30]])); [-1, 1].forEach(s => g.add(box(0.95, 0.012, 0.014, MAT.frame, -0.13, 0, s * 0.763))); [0.18, -0.12, -0.42].forEach(x => [-1, 1].forEach(s => g.add(box(0.06, 0.05, 0.02, MAT.steel, x, 0, s * 0.758)))); });
  /* Kühlluft: vorn hinein, zwischen den Zylindern durch, hinten hinaus */
  for (let c = 0; c < 9; c++) [0.36, 0.52].forEach(r => { const P = [cyP(c, 0.55, r, 0, 20), cyP(c, 0.20, r, 0, 20), cyP(c, 0, r, 0, 20), cyP(c, -0.18, r + 0.06, 0, 20), cyP(c, -0.42, 0.67, 0, 20), cyP(c, -0.75, 0.70, 0, 20)]; flow(rline(P, 0.1, 5), { part: pBaf, col: '#9fdcff', size: 0.012, gap: 0.13, v: 1.5, on: e => e.rpm > 80, rate: e => 0.4 + e.rpm / RPM_MAX }); });
})();

/* ---------- Hilfsgeräte: Magnete, Anlasser, Generator, Pumpen; Motorträger mit vier Kugelverschraubungen und Sicherungsseilen ---------- */
const MAGPOS = { L: V(-0.40, 0.135, -0.10), R: V(-0.40, 0.135, 0.10) }, pMag = epart('magnetos', 'ign', { ex: [-0.5, 0.1, 0] }), pStart = epart('inertia-starter', 'ign', { ex: [-0.6, 0, 0] }), pGen = epart('generator', 'ign', { ex: [-0.5, 0, 0.15] }), pFP = epart('fuel-pump', 'fuel', { ex: [-0.5, -0.1, -0.1] }), pMount = epart('engine-mount', 'struct', { ex: [-0.8, 0, 0] }), pFire = epart('firewall', 'engine', { ex: [-0.95, 0, 0] });
let starterFly = null;
(function () {
  const n = exNode(pMag.g, pMag.ex); ['L', 'R'].forEach(k => { const p = MAGPOS[k]; n.add(box(0.12, 0.085, 0.085, MAT.dark, p.x - 0.03, p.y, p.z), rod(V(p.x - 0.09, p.y, p.z), V(p.x - 0.155, p.y, p.z), 0.05, MAT.black, 22), rod(V(p.x + 0.03, p.y, p.z), V(p.x + 0.055, p.y, p.z), 0.04, MAT.steel, 18), box(0.05, 0.006, 0.05, k === 'L' ? MAT.ignL : MAT.ignR, p.x - 0.03, p.y + 0.045, p.z)); });
  const s = exNode(pStart.g, pStart.ex); s.add(rod(V(-0.385, 0, 0), V(-0.42, 0, 0), 0.075, MAT.steel, 24)); const see = M(0xaab0b6, { roughness: 0.3, metalness: 0.6, transparent: true, opacity: 0.35, depthWrite: false, side: T.DoubleSide }), hs = mesh(revolve([[0.085, -0.42], [0.10, -0.43], [0.10, -0.52], [0.06, -0.535]], { axis: 'x', seg: 32, open: true }), see); hs.userData.keep = true; s.add(hs); starterFly = new T.Group(); starterFly.position.x = -0.478; starterFly.add(mesh(revolve([[0.02, -0.006], [0.07, -0.006], [0.07, -0.02], [0.092, -0.02], [0.092, 0.02], [0.07, 0.02], [0.07, 0.006], [0.02, 0.006]], { axis: 'x', seg: 36 }), MAT.gear)); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; starterFly.add(rod(V(-0.008, Math.cos(a) * 0.045, Math.sin(a) * 0.045), V(0.008, Math.cos(a) * 0.045, Math.sin(a) * 0.045), 0.009, MAT.dark, 10)); } s.add(starterFly, rod(V(-0.53, 0, 0), V(-0.70, 0, 0), 0.058, MAT.s_elec, 24));
  const g = exNode(pGen.g, pGen.ex); g.add(rod(V(-0.36, 0.02, 0.115), V(-0.52, 0.02, 0.135), 0.05, MAT.s_elec, 22)); const f = exNode(pFP.g, pFP.ex); f.add(rod(V(-0.375, -0.055, -0.11), V(-0.45, -0.055, -0.115), 0.038, MAT.s_fuel, 20), box(0.05, 0.05, 0.06, MAT.s_fuel, -0.43, -0.055, -0.115));
  const m = exNode(pMount.g, pMount.ex), rr = 0.33; m.add(mesh(new T.TorusGeometry(rr, 0.02, 10, 60).rotateY(PI / 2), MAT.dark, -0.27, 0, 0)); for (let i = 0; i < 9; i++) { const a = (i + 0.5) / 9 * TAU; m.add(rod(V(-0.27, Math.cos(a) * rr, Math.sin(a) * rr), V(-0.18, Math.cos(a) * 0.27, Math.sin(a) * 0.27), 0.011, MAT.dark, 8)); }
  const F = [[0.34, 0.36], [0.34, -0.36], [-0.36, -0.34], [-0.36, 0.34]]; F.forEach(([y, z], i) => { const b = V(-0.83, y, z); [-0.42, 0.42].forEach(d => { const a = Math.atan2(z, y) + d; m.add(rod(V(-0.27, Math.cos(a) * rr, Math.sin(a) * rr), b, 0.015, MAT.dark, 10)); }); m.add(ball(0.038, MAT.steel, b.x, b.y, b.z, 14), rod(b, b.clone().add(V(-0.05, 0, 0)), 0.045, MAT.brass, 6)); if (i === 0 || i === 2) m.add(mesh(sweep([V(-0.30, y * 0.6, z * 0.75), V(-0.55, y * 0.75, z * 0.72), V(-0.86, y * 0.9, z * 0.8)], 0.005, 5), MAT.steel)); });
  const w = exNode(pFire.g, pFire.ex); w.add(mesh(revolve([[0, -0.895], [0.58, -0.895], [0.585, -0.88], [0, -0.88]], { axis: 'x', seg: 48 }), MAT.firewall));
})();
