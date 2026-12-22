/* Piper Seneca V, Teil 20: Propeller und Motor von aussen. Continental TSIO-360-RB: Sechszylinder-Boxer mit Turbolader und Ladeluftkühler, links am Flugzeug.
   Alles hängt in ENG im Motorsystem: x nach vorn, Kurbelwelle auf y = 0, z nach rechts. Der rechte Motor (LTSIO-360-RB) dreht andersherum: er ist das Spiegelbild
   und wird in 60-bedienung aus denselben Körpern aufgebaut (ENG2). Zylinder nach Continental: 1 hinten rechts, 2 hinten links, … 6 vorn links; Nockenwelle unter der Kurbelwelle.
   Bohrung, Hub, Verdichtung und Leistung nach Datenblatt; Lage von Turbolader, Ladeluftkühler und Leitungen in der Gondel schematisch. */
const ENG = new T.Group(), ENG2 = new T.Group(); ENG.position.set(0.15, NAC.y, -NAC.z); ENG2.position.set(0.15, NAC.y, NAC.z); ENG2.scale.z = -1; root.add(ENG, ENG2);
const EXP = [];                                         // Knoten der Explosionsansicht: { o, ex }
function exNode(parent, ex) { const g = new T.Group(); parent.add(g); if (ex) EXP.push({ o: g, ex: V(ex[0], ex[1], ex[2]) }); return g; }
function epart(id, grp, o) { return part(id, grp, Object.assign({ parent: ENG }, o || {})); }
/* Knoten im Achssystem von Zylinder c (z nach aussen), mit Versatz für die Explosionsansicht */
function cylNode(p, c, ex) { const g = new T.Group(); g.position.set(EN.cx[c], 0, 0); g.rotation.y = EN.side[c] > 0 ? 0 : PI; p.g.add(g); return exNode(g, ex); }
function cylWorld(c, v) { return V(EN.cx[c] + EN.side[c] * v.x, v.y, EN.side[c] * v.z); }
/* Körper mit rundem Rechteck als Querschnitt, entlang 'x' (z × y), 'y' (x × z) oder 'z' (x × y); secs: [Lage, u0, u1, v0, v1, Radius] */
function prism(axis, secs, seg) {
  const n = seg || 4, ring = s => {
    const r = [], hw = (s[2] - s[1]) / 2, hh = (s[4] - s[3]) / 2, cu = (s[1] + s[2]) / 2, cv2 = (s[3] + s[4]) / 2, rr = Math.min(s[5] == null ? 0.01 : s[5], hw, hh);
    [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach((q, k) => { for (let i = 0; i <= n; i++) { const t = (k + i / n) * PI / 2, u = cu + q[0] * (hw - rr) + rr * Math.cos(t), v = cv2 + q[1] * (hh - rr) + rr * Math.sin(t); r.push(axis === 'x' ? V(s[0], v, u) : axis === 'y' ? V(u, s[0], v) : V(u, v, s[0])); } });
    return r;
  };
  return loft(secs.map(ring), { capA: true, capB: true, solid: true });
}
function slab(axis, a0, a1, u0, u1, v0, v1, rad) { return prism(axis, [[a0, u0, u1, v0, v1, rad], [a1, u0, u1, v0, v1, rad]]); }
function inward(g) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } g.computeVertexNormals(); return g; }
const MC = { kase: cutMat(MAT.kase, 'kase'), barrel: cutMat(MAT.barrel, 'cyl'), head: cutMat(MAT.head, 'cyl'), cover: cutMat(M(0x8d2f2a, { roughness: 0.45, metalness: 0.35 }), 'cyl'), tube: cutMat(MAT.dark, 'cyl') };
MAT.ignL = M(0xff8f1f, { roughness: 0.5, metalness: 0.1, envMapIntensity: 0.5 }); MAT.ignR = M(0xa6d936, { roughness: 0.5, metalness: 0.1, envMapIntensity: 0.5 });
const HEADZ = { roof: 0.270, top: 0.258, end: 0.313, box0: 0.310, box1: 0.376, cov: 0.386 };

/* ---------- Propeller: zwei Blätter, Verstellung über Öldruck; jeder Motor hat seinen eigenen ---------- */
const PROPX = 1.14, P_PROP = part('propeller', 'prop'), P_SPIN = part('spinner', 'prop'), P_HUB = part('prop-hub', 'prop'), props = [];
(function () {
  const F = { m: 0.03, p: 0.4 }, rs = [0.13, 0.17, 0.24, 0.34, 0.48, 0.62, 0.74, 0.84, 0.915, 0.95, 0.965], b75 = Math.atan(1.45 / (TAU * 0.72));
  const ring = (r, i) => {
    const t = (r - 0.13) / 0.835, c = i === 0 ? 0.075 : i === 1 ? 0.10 : [0, 0, 0.145, 0.165, 0.172, 0.166, 0.152, 0.134, 0.112, 0.085, 0.04][i], th = i === 0 ? 0.95 : i === 1 ? 0.6 : lerp(0.28, 0.07, Math.pow(t, 0.55)), be = Math.min(Math.atan(1.45 / (TAU * r)), 52 * D2R) - b75, f = { m: i ? F.m : 0.0001, p: F.p, t: th }, sb = Math.sin(be), cb = Math.cos(be), out = [], n = 8;
    const P = (xc, up) => { const yc = i === 0 ? (up ? 1 : -1) * Math.sqrt(Math.max(0, xc - xc * xc)) : foilY(f, xc, up), u = (i === 0 ? 0.5 : 0.40) - xc; return V(c * (u * sb + yc * cb), r, c * (u * cb - yc * sb)); };
    for (let k = 0; k <= n; k++) out.push(P((1 + Math.cos(k / n * PI)) / 2, true)); for (let k = 1; k < n; k++) out.push(P((1 - Math.cos(k / n * PI)) / 2, false)); return out;
  };
  const bg = loft(rs.map(ring), { capA: true, capB: true, solid: true }), tip = loft(rs.slice(7).map((r, i) => ring(r, i + 7)), { capB: true }), bm = M(0x22262a, { roughness: 0.42, metalness: 0.35 }), pw = M(0xf1f3f5, { roughness: 0.3, side: T.DoubleSide });
  const sp = [[0, -0.075], [0.158, -0.075]]; for (let i = 0; i <= 16; i++) { const s = i / 16; sp.push([0.158 * Math.pow(1 - Math.pow(s, 1.9), 0.62), -0.03 + s * 0.31]); }
  const see = M(0xc9ced4, { roughness: 0.3, metalness: 0.8, transparent: true, opacity: 0.32, depthWrite: false, side: T.DoubleSide }), blurTex = canvasTex(256, 256, (x) => { const g = x.createRadialGradient(128, 128, 10, 128, 128, 127); g.addColorStop(0, 'rgba(60,66,72,0)'); g.addColorStop(0.18, 'rgba(60,66,72,.55)'); g.addColorStop(0.84, 'rgba(60,66,72,.38)'); g.addColorStop(0.87, 'rgba(240,242,244,.5)'); g.addColorStop(0.985, 'rgba(240,242,244,.4)'); g.addColorStop(1, 'rgba(240,242,244,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); });
  [-1, 1].forEach((s, k) => {
    const mk = p => { const o = new T.Group(), q = new T.Group(); o.position.set(ENG.position.x + PROPX, NAC.y, s * NAC.z); o.scale.z = -s; p.g.add(o); o.add(q); return q; };          // links Original, rechts gespiegelt
    const a = mk(P_PROP), b = mk(P_SPIN), c = mk(P_HUB), blades = [];
    [0, PI].forEach(w => { const r = new T.Group(), bl = new T.Group(); r.rotation.x = w; const m = mesh(bg, bm), tp = mesh(tip, pw); tp.scale.set(1.05, 1.001, 1.03); m.userData.keep = tp.userData.keep = true; bl.add(m, tp); r.add(bl); a.add(r); blades.push(bl); });
    b.add(mesh(revolve(sp, { axis: 'x', seg: 40, crease: 60 }), MAT.chrome));
    /* Nabe: Gehäuse, Zylinder mit Kolben, Feder, Fliehgewichte. Öldruck schiebt den Kolben gegen Feder, Stickstoff und Gewichte Richtung kleiner Blattwinkel. */
    c.add(mesh(revolve([[0, -0.07], [0.06, -0.07], [0.075, -0.04], [0.075, 0.045], [0.05, 0.06], [0, 0.06]], { axis: 'x', seg: 28 }), MAT.alu), rod(V(0, 0.06, 0), V(0, 0.135, 0), 0.048, MAT.alu, 20), rod(V(0, -0.06, 0), V(0, -0.135, 0), 0.048, MAT.alu, 20));
    const cy = mesh(revolve([[0.055, 0.06], [0.055, 0.21], [0.03, 0.225], [0, 0.225]], { axis: 'x', seg: 28, open: true }), see); cy.userData.keep = true; c.add(cy); const pis = new T.Group(); pis.add(rod(V(0, 0, 0), V(0.016, 0, 0), 0.052, MAT.s_oil, 28), rod(V(-0.07, 0, 0), V(0, 0, 0), 0.012, MAT.steel, 10)); c.add(pis);
    const hx = []; for (let i = 0; i <= 90; i++) { const t = i / 90, w = t * 7 * TAU; hx.push(V(t, 0.034 * Math.cos(w), 0.034 * Math.sin(w))); } const spr = mesh(sweep(hx, 0.0032, 6), MAT.spring); spr.userData.keep = true; c.add(spr);
    const cw = [0, PI].map(w => { const r = new T.Group(), q = new T.Group(); r.rotation.x = w; q.add(box(0.02, 0.03, 0.05, MAT.dark, 0, 0.10, 0.065), rod(V(0, 0.10, 0.03), V(0, 0.10, 0.06), 0.009, MAT.dark, 8)); r.add(q); c.add(r); return q; });
    const blur = new T.Mesh(new T.CircleGeometry(0.965, 64), new T.MeshBasicMaterial({ map: blurTex, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide })); blur.rotation.y = PI / 2; blur.position.copy(a.parent.position); blur.userData.keep = true; blur.raycast = function () {}; blur.renderOrder = 5; P_PROP.g.add(blur);
    props.push({ spin: [a, b, c], blades: blades, piston: pis, spring: spr, cw: cw, blur: blur });
  });
})();
/* Blattwinkel in Grad (75 % Radius) einstellen: Blätter, Kolben, Feder und Fliehgewichte bewegen sich zusammen */
function setPitch(i, beta) { const p = props[i], a = beta * D2R, t = clamp((beta - PR.lo) / (PR.hi - PR.lo), 0, 1), x = lerp(0.175, 0.078, t); p.blades.forEach(b => { b.rotation.y = a; }); p.cw.forEach(b => { b.rotation.y = a - 0.5; }); p.piston.position.x = x; p.spring.position.x = x + 0.016; p.spring.scale.x = 0.212 - x - 0.016; }

/* ---------- Kurbelgehäuse, Hilfsgerätegehäuse, Ölwanne ---------- */
const P_CASE = epart('crankcase', 'engine'), P_ACC = epart('accessory-case', 'engine', { ex: [-0.14, 0, 0] }), P_SUMP = epart('sump', 'oil', { ex: [0, -0.17, 0] });
(function () {
  const o = prism('x', [[0.305, -0.108, 0.108, -0.152, 0.108, 0.045], [0.88, -0.108, 0.108, -0.152, 0.108, 0.045], [0.95, -0.085, 0.085, -0.10, 0.085, 0.06], [1.07, -0.055, 0.055, -0.055, 0.055, 0.055]], 5);
  const i = inward(prism('x', [[0.318, -0.094, 0.094, -0.138, 0.094, 0.04], [0.87, -0.094, 0.094, -0.138, 0.094, 0.04], [0.94, -0.07, 0.07, -0.085, 0.07, 0.05], [1.05, -0.04, 0.04, -0.04, 0.04, 0.04]], 5));
  P_CASE.g.add(withCap(mesh(o, MC.kase), 'kase'), withCap(mesh(i, MC.kase), 'kase'));
  for (let c = 0; c < EN.n; c++) { const m = mesh(revolve([[0.061, 0.094], [0.088, 0.094], [0.088, 0.110], [0.061, 0.110]], { axis: 'z', seg: 28 }), MC.kase); cylNode(P_CASE, c).add(withCap(m, 'kase')); }
  const g = exNode(P_ACC.g, P_ACC.ex);
  g.add(withCap(mesh(slab('x', 0.215, 0.305, -0.132, 0.132, -0.185, 0.132, 0.05), MC.kase), 'kase'), withCap(mesh(inward(slab('x', 0.23, 0.3, -0.12, 0.12, -0.172, 0.12, 0.042)), MC.kase), 'kase'));
  const s = exNode(P_SUMP.g, P_SUMP.ex); s.add(mesh(slab('x', 0.37, 0.84, -0.1, 0.1, -0.285, -0.154, 0.03), MAT.kase), rod(V(0.4, -0.285, 0), V(0.4, -0.298, 0), 0.012, MAT.brass, 8));
})();
const P_OIL = epart('oil', 'oil', { ex: [0, -0.17, 0] });
exNode(P_OIL.g, P_OIL.ex).add(mesh(slab('x', 0.384, 0.826, -0.088, 0.088, -0.274, -0.205, 0.02), MAT.oilLiq));

/* ---------- Zylinder, Köpfe, Kipphebelgehäuse, Stossstangenrohre ---------- */
const P_BARREL = epart('cylinders', 'engine'), P_HEAD = epart('heads', 'engine'), P_COVER = epart('rocker-covers', 'engine'), P_PTUBE = epart('pushrod-tubes', 'engine');
const PORTX = 0.056;                                    // Einlass- und Auslassstutzen vor und hinter den Stossstangen
(function () {
  const R = EN.R, w = 0.0632, b = [[R, 0.079], [R, HEADZ.top], [w, HEADZ.top], [w, 0.250]];
  for (let k = 0; k < 11; k++) { const z = 0.245 - k * 0.0108, rf = 0.081 - k * 0.0007; b.push([w, z + 0.0019], [rf, z + 0.0012], [rf, z - 0.0012], [w, z - 0.0019]); }
  b.push([w, 0.121], [0.086, 0.121], [0.086, 0.110], [w, 0.110], [w, 0.079]);
  const bg = revolve(b, { axis: 'z', seg: 40, crease: 30 }), h = [[w, 0.250], [w, HEADZ.top], [R, HEADZ.top], [R, 0.2622], [0.054, 0.2670], [0.046, HEADZ.roof], [0, HEADZ.roof], [0, HEADZ.end], [0.068, HEADZ.end]];
  for (let k = 0; k < 5; k++) { const z = 0.3045 - k * 0.0112; h.push([0.072, z + 0.0026], [0.087, z + 0.0015], [0.087, z - 0.0015], [0.072, z - 0.0026]); }
  h.push([0.072, 0.250]);
  const hg = revolve(h, { axis: 'z', seg: 40, crease: 30 }), bx = slab('z', HEADZ.box0, HEADZ.box1, -0.068, 0.068, -0.115, 0.034, 0.022), cov = slab('z', HEADZ.box1, HEADZ.cov, -0.071, 0.071, -0.118, 0.037, 0.024);
  for (let c = 0; c < EN.n; c++) {
    cylNode(P_BARREL, c, [0, 0, 0.2]).add(withCap(mesh(bg, MC.barrel), 'cyl'));
    const hn = cylNode(P_HEAD, c, [0, 0, 0.36]); hn.add(withCap(mesh(hg, MC.head), 'cyl'), withCap(mesh(bx, MC.head), 'cyl'));
    [-1, 1].forEach(d => hn.add(withCap(mesh(revolve([[0.017, 0], [0.025, 0], [0.025, 0.05], [0.017, 0.05]], { seg: 16 }), MC.head, d * PORTX, -0.112, 0.284), 'cyl')));
    cylNode(P_COVER, c, [0, 0, 0.46]).add(withCap(mesh(cov, MC.cover), 'cyl'));
    const tn = cylNode(P_PTUBE, c, [0, -0.1, 0.2]); [-1, 1].forEach(d => tn.add(mesh(sweep([V(d * EN.lx, EN.camY, 0.10), V(d * EN.vx, -0.085, HEADZ.box0 + 0.004)], 0.010, 10), MC.tube)));
  }
})();

/* ---------- Ansaugung und Abgas mit Turbolader. TB = Mitte des Laders, Welle quer: Turbine aussen (+z), Verdichter (−z) ---------- */
const TB = V(0.055, -0.245, 0), MIX0 = V(0.165, -0.165, 0.17), IC = V(0.055, 0.195, 0);
const P_FILT = epart('air-filter', 'air', { exHide: true }), P_TURBO = epart('turbocharger', 'air', { ex: [-0.12, -0.34, 0] }), P_WASTE = epart('wastegate', 'air', { ex: [-0.12, -0.34, 0.1] }), P_IC = epart('intercooler', 'air', { ex: [-0.12, 0.26, 0] }), P_CDUCT = epart('charge-air-ducts', 'air', { exHide: true });
const P_INTAKE = epart('intake-pipes', 'air'), P_STACK = epart('exhaust-stacks', 'air'), P_MUFF = epart('tailpipe', 'air', { exHide: true });
const INTAKE_PATH = [], STACK_PATH = [], turboSpin = new T.Group(), wasteFlap = new T.Group();
(function () {
  const im = M(0x9099a3, { roughness: 0.45, metalness: 0.7 }), sn = exNode(P_INTAKE.g, [0, -0.16, 0]), en = exNode(P_STACK.g, [0, -0.30, 0]);
  /* zwei Sammelrohre unter den Zylindern, vom Drosselklappengehäuse gespeist; das linke über ein Verbindungsrohr */
  const my = -0.165, cross = rline([V(0.26, my, 0.17), V(0.275, -0.215, 0.10), V(0.275, -0.215, -0.10), V(0.30, my, -0.17), V(0.36, my, -0.17)], 0.05, 5);
  sn.add(mesh(sweep([V(MIX0.x + 0.05, my, 0.17), V(0.86, my, 0.17)], 0.021, 12), im), mesh(sweep(cross, 0.021, 12), im), mesh(sweep([V(0.34, my, -0.17), V(0.815, my, -0.17)], 0.021, 12), im));
  const ey = -0.235, ez = 0.305;
  for (let c = 0; c < EN.n; c++) {
    const s = EN.side[c], ip = cylWorld(c, V(-PORTX, -0.112, 0.284)), ep = cylWorld(c, V(PORTX, -0.112, 0.284)), a = V(ip.x, my, s * 0.17), P = rline([a, V(ip.x, my - 0.004, s * 0.25), V(ip.x, -0.15, s * 0.284), ip], 0.03, 5); sn.add(mesh(sweep(P, 0.0175, 10), im));
    INTAKE_PATH.push(s > 0 ? [MIX0.clone(), a].concat(P.slice(1)) : [MIX0.clone()].concat(cross, [a], P.slice(1)));
    const Q = rline([ep, V(ep.x, -0.19, s * 0.297), V(ep.x - 0.04, ey, s * ez)], 0.04, 5); en.add(mesh(sweep(Q, 0.018, 10), MAT.rust));
    const tail = s > 0 ? [V(0.24, ey, ez), V(0.12, -0.27, 0.22), TB.clone().add(V(0.02, 0, 0.095))] : [V(0.24, ey, -ez), V(0.15, -0.325, -0.18), V(0.13, -0.33, 0.04), TB.clone().add(V(0.05, -0.03, 0.085))]; STACK_PATH.push(Q.concat(rline([Q[Q.length - 1]].concat(tail), 0.06, 5)));
  }
  [1, -1].forEach(s => { const x1 = s > 0 ? EN.cx[4] : EN.cx[5]; en.add(mesh(sweep([V(x1 + 0.02, ey, s * ez), V(0.24, ey, s * ez)], 0.0225, 12), MAT.rust)); });
  en.add(mesh(sweep(rline([V(0.24, ey, ez), V(0.12, -0.27, 0.22), TB.clone().add(V(0.02, 0, 0.095))], 0.06, 5), 0.0225, 12), MAT.rust), mesh(sweep(rline([V(0.24, ey, -ez), V(0.15, -0.325, -0.18), V(0.13, -0.33, 0.04), TB.clone().add(V(0.05, -0.03, 0.085))], 0.06, 5), 0.0225, 12), MAT.rust));
  /* Turbolader: durchsichtige Schnecken, damit die Räder zu sehen sind */
  const tn = exNode(P_TURBO.g, P_TURBO.ex), sh = c => M(c, { roughness: 0.4, metalness: 0.7, transparent: true, opacity: 0.45, depthWrite: false, side: T.DoubleSide }), vol = (z, r, m) => { const g = new T.TorusGeometry(r, 0.024, 12, 30); const q = mesh(g, m, TB.x, TB.y, z); return q; };
  tn.add(vol(0.075, 0.048, sh(0xa06a4c)), vol(-0.075, 0.050, sh(0x9fb4c6)), rod(TB.clone().add(V(0, 0, -0.03)), TB.clone().add(V(0, 0, 0.03)), 0.030, MAT.kase, 20));
  turboSpin.position.copy(TB); tn.add(turboSpin); turboSpin.add(rod(V(0, 0, -0.10), V(0, 0, 0.10), 0.006, MAT.steel, 10));
  [[0.075, MAT.vex, -1], [-0.075, MAT.alu, 1]].forEach(q => { turboSpin.add(rod(V(0, 0, q[0] - q[2] * 0.012), V(0, 0, q[0] - q[2] * 0.008), 0.040, q[1], 24)); for (let i = 0; i < 10; i++) { const f = box(0.032, 0.003, 0.026, q[1], 0.020, 0, q[0] + q[2] * 0.004), g = new T.Group(); f.rotation.x = 0.5 * q[2]; g.rotation.z = i / 10 * TAU; g.add(f); f.userData.keep = true; turboSpin.add(g); } });
  /* Wastegate: Umgehung der Turbine mit Klappe, vom Regler mit Öldruck gestellt */
  const wn = exNode(P_WASTE.g, P_WASTE.ex), W1 = V(0.10, -0.30, 0.20), W2 = V(0.03, -0.335, 0.185);
  wn.add(mesh(sweep(rline([V(0.19, -0.25, 0.28), W1, W2, V(-0.02, -0.36, 0.17)], 0.03, 5), 0.0165, 12), sh(0xa06a4c)), box(0.05, 0.035, 0.035, MAT.s_oil, 0.065, -0.265, 0.225), rod(V(0.065, -0.28, 0.22), V(0.065, -0.315, 0.193), 0.005, MAT.steel, 8));
  wasteFlap.position.set(0.065, -0.3175, 0.1925); const wf = mesh(new T.CylinderGeometry(0.015, 0.015, 0.003, 20), MAT.brass); wf.rotation.z = PI / 2; wasteFlap.add(wf); wasteFlap.userData.d = W2.clone().sub(W1).normalize(); wn.add(wasteFlap); P_WASTE.path = rline([V(0.24, ey, ez), V(0.19, -0.25, 0.28), W1, W2, V(-0.02, -0.36, 0.17), V(-0.06, -0.42, 0.16)], 0.03, 5);
  const tail = rline([TB.clone().add(V(0, 0, 0.10)), TB.clone().add(V(-0.01, -0.02, 0.155)), V(-0.02, -0.36, 0.165), V(-0.06, -0.43, 0.16), V(-0.13, -0.51, 0.16)], 0.05, 5); P_MUFF.g.add(mesh(sweep(tail, 0.032, 14), MAT.rust)); P_MUFF.tail = tail;
  /* Luft: Filter, Verdichter, Ladeluftkühler, Drosselklappe */
  P_FILT.g.add(rod(V(0.03, -0.06, -0.33), V(0.17, -0.06, -0.33), 0.052, MAT.filt, 24), rod(V(0.17, -0.06, -0.33), V(0.18, -0.06, -0.33), 0.056, MAT.dark, 24), rod(V(0.02, -0.06, -0.33), V(0.03, -0.06, -0.33), 0.056, MAT.dark, 24));
  const duct = M(0x2b3138, { roughness: 0.6, metalness: 0.2 }), D = (p, r, m) => { const P = rline(p, 0.05, 5); P_CDUCT.g.add(mesh(sweep(P, r, 14), m || duct)); return P; };
  P_CDUCT.a = D([V(0.02, -0.06, -0.33), V(-0.03, -0.12, -0.31), V(0.0, -0.245, -0.22), TB.clone().add(V(0, 0, -0.10))], 0.028); P_CDUCT.b = D([TB.clone().add(V(-0.05, 0.03, -0.075)), V(-0.06, -0.08, -0.14), V(-0.05, 0.12, -0.21), IC.clone().add(V(0, 0, -0.155))], 0.026, im); P_CDUCT.c = D([IC.clone().add(V(0, 0, 0.155)), V(0.0, 0.14, 0.25), V(-0.02, -0.06, 0.27), V(0.03, -0.165, 0.21), V(0.12, -0.165, 0.17)], 0.026, im);
  const icn = exNode(P_IC.g, P_IC.ex); [-1, 1].forEach(s => icn.add(mesh(slab('z', s > 0 ? 0.115 : -0.155, s > 0 ? 0.155 : -0.115, IC.x - 0.062, IC.x + 0.062, IC.y - 0.036, IC.y + 0.036, 0.02), MAT.alu))); for (let i = 0; i < 24; i++) icn.add(box(0.118, 0.066, 0.0035, MAT.alu, IC.x, IC.y, -0.11 + i * 0.00957)); [-0.025, 0, 0.025].forEach(y => icn.add(box(0.12, 0.005, 0.23, MAT.dark, IC.x, IC.y + y, 0)));
})();

/* ---------- Anlasser, Generator, Riemen ---------- */
const P_START = epart('starter', 'elec', { ex: [0, 0, -0.2] }), P_ALT = epart('alternator', 'elec', { ex: [0.08, -0.12, 0.10] }), P_BELT = epart('belt', 'elec', { exHide: true });
const altSpin = new T.Group(), startSpin = new T.Group();
(function () {
  const sn = exNode(P_START.g, P_START.ex), sy = -0.02, sz = -0.195; sn.add(mesh(revolve([[0, 0.06], [0.040, 0.06], [0.043, 0.07], [0.043, 0.20], [0.030, 0.215], [0.030, 0.25], [0, 0.25]], { axis: 'x', seg: 20 }), MAT.black, 0, sy, sz), box(0.06, 0.07, 0.07, MAT.kase, 0.255, sy, -0.155), box(0.07, 0.03, 0.04, MAT.dark, 0.13, sy + 0.055, sz)); startSpin.position.set(0.05, sy, sz); startSpin.add(rod(V(-0.012, 0, 0), V(0.012, 0, 0), 0.016, MAT.brass, 12), box(0.02, 0.006, 0.03, MAT.dark, 0, 0, 0)); sn.add(startSpin);
  const ay = -0.165, az = 0.165, an = exNode(P_ALT.g, P_ALT.ex); an.add(mesh(revolve([[0, 0.915], [0.045, 0.915], [0.056, 0.93], [0.056, 1.0], [0.045, 1.015], [0.016, 1.015], [0.016, 1.045], [0, 1.045]], { axis: 'x', seg: 24 }), MAT.alu, 0, ay, az), box(0.05, 0.10, 0.02, MAT.dark, 0.95, -0.105, 0.11));
  altSpin.position.set(1.032, ay, az); altSpin.add(mesh(revolve([[0.01, -0.012], [0.034, -0.012], [0.028, 0], [0.034, 0.012], [0.01, 0.012]], { axis: 'x', seg: 20 }), MAT.dark), box(0.026, 0.012, 0.03, MAT.steel, 0, 0, 0)); an.add(altSpin);
  const pts = [], add = (cy, cz, r) => { for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; pts.push([cz + r * Math.cos(a), cy + r * Math.sin(a)]); } }; add(0, 0, 0.082); add(ay, az, 0.03); pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = []; pts.forEach(p => { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }); pts.slice().reverse().forEach(p => { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); });
  const hull = lo.slice(0, -1).concat(up.slice(0, -1)).map(p => V(1.032, p[1], p[0])); hull.push(hull[0].clone()); P_BELT.g.add(mesh(sweep(hull, 0.005, 6), MAT.rubber), mesh(revolve([[0.045, 1.02], [0.083, 1.02], [0.077, 1.032], [0.083, 1.044], [0.045, 1.044]], { axis: 'x', seg: 32 }), MAT.dark));
})();

/* ---------- Hilfsgeräte hinten: Magnete, Unterdruckpumpe, Ölfilter, Kraftstoffpumpe, Propellerregler vorn ---------- */
const MAGPOS = { L: V(0.215, 0.0907, -0.0907), R: V(0.215, 0.0907, 0.0907) };
const P_MAGL = epart('magneto-l', 'ign', { ex: [-0.26, 0.03, -0.03] }), P_MAGR = epart('magneto-r', 'ign', { ex: [-0.26, 0.03, 0.03] }), P_VAC = epart('vacuum-pump', 'inst', { ex: [-0.26, 0.02, 0] }), P_OFILT = epart('oil-filter', 'oil', { ex: [-0.27, -0.03, 0] }), P_EPUMP = epart('engine-fuel-pump', 'fuel', { ex: [-0.24, -0.04, 0] }), P_GOV = epart('prop-governor', 'prop', { ex: [0.05, 0.16, -0.05] });
(function () {
  [['L', P_MAGL, MAT.ignL], ['R', P_MAGR, MAT.ignR]].forEach(q => { const p = MAGPOS[q[0]], n = exNode(q[1].g, q[1].ex); n.add(mesh(revolve([[0, 0.215], [0.028, 0.215], [0.040, 0.2], [0.040, 0.13], [0, 0.13]], { axis: 'x', seg: 20 }), MAT.black, 0, p.y, p.z), mesh(revolve([[0, 0.13], [0.038, 0.13], [0.038, 0.1], [0.03, 0.085], [0, 0.085]], { axis: 'x', seg: 20 }), q[2], 0, p.y, p.z)); });
  exNode(P_VAC.g, P_VAC.ex).add(mesh(revolve([[0, 0.215], [0.026, 0.215], [0.026, 0.2], [0.038, 0.195], [0.038, 0.135], [0.03, 0.125], [0, 0.125]], { axis: 'x', seg: 20 }), MAT.s_vac, 0, -0.01, 0));
  exNode(P_OFILT.g, P_OFILT.ex).add(mesh(revolve([[0, 0.215], [0.03, 0.215], [0.03, 0.2], [0.042, 0.195], [0.042, 0.1], [0.036, 0.088], [0, 0.088]], { axis: 'x', seg: 20 }), MAT.s_oil, 0, -0.105, 0.075));
  exNode(P_EPUMP.g, P_EPUMP.ex).add(mesh(revolve([[0, 0.215], [0.028, 0.215], [0.034, 0.2], [0.034, 0.165], [0, 0.165]], { axis: 'x', seg: 16 }), MAT.s_fuel, 0, -0.11, -0.072));
  const g = exNode(P_GOV.g, P_GOV.ex); g.add(rod(V(0.985, 0.045, -0.06), V(0.985, 0.075, -0.10), 0.030, MAT.kase, 16), rod(V(0.985, 0.075, -0.10), V(0.985, 0.13, -0.165), 0.026, MAT.s_oil, 16), box(0.05, 0.008, 0.014, MAT.steel, 0.965, 0.136, -0.170));
})();
const P_FILL = epart('oil-filler', 'oil', { ex: [0, 0.12, 0.05] }), P_COOLER = epart('oil-cooler', 'oil', { exHide: true });
(function () {
  const n = exNode(P_FILL.g, P_FILL.ex); n.add(rod(V(0.675, 0.10, 0.06), V(0.68, 0.205, 0.10), 0.013, MAT.kase, 10), rod(V(0.68, 0.205, 0.10), V(0.681, 0.224, 0.107), 0.02, M(0xf0c419, { roughness: 0.5 }), 12));
  P_COOLER.g.add(box(0.04, 0.14, 0.12, MAT.dark, 0.88, 0.05, 0.29)); for (let i = 0; i < 9; i++) P_COOLER.g.add(box(0.044, 0.003, 0.11, MAT.alu, 0.88, -0.008 + i * 0.0155, 0.30));
  const hot = e => e.rpm > 30 && e.oilT > 140; pipe(P_COOLER, [V(0.90, 0.09, 0.07), V(0.90, 0.16, 0.14), V(0.89, 0.12, 0.24)], 0.009, MAT.s_oil, { rad: 0.04, flow: { col: SYS.oil, v: 0.35, on: hot } }); pipe(P_COOLER, [V(0.89, -0.01, 0.24), V(0.90, -0.03, 0.16), V(0.90, 0.03, 0.09)], 0.009, MAT.s_oil, { rad: 0.04, flow: { col: SYS.oil, v: 0.35, on: hot } });
})();

/* ---------- Kühlluftbleche, Kühlluft, Motorträger ---------- */
const P_BAFFLE = epart('baffles', 'air', { ex: [0, 0.32, 0] }), P_COOLAIR = epart('cooling-air', 'air'), P_MOUNT = epart('engine-mount', 'engine', { exHide: true });
(function () {
  const n = exNode(P_BAFFLE.g, P_BAFFLE.ex), sheet = pts => { const g = new T.BufferGeometry(), a = []; pts.forEach(p => a.push(p.x, p.y, p.z)); g.setAttribute('position', new T.Float32BufferAttribute(a, 3)); const ix = []; for (let i = 1; i < pts.length - 1; i++) ix.push(0, i, i + 1); g.setIndex(ix); g.computeVertexNormals(); return g; };
  const cw = (x, y) => { const r = nacRing(x + ENG.position.x, 0.935); let best = 0; r.forEach(p => { if (Math.abs(p.y - NAC.y - y) < 0.03) best = Math.max(best, Math.abs(p.z)); }); return best || 0.2; };
  const back = [1, -1].map(s => { const q = [V(0.30, -0.03, s * 0.12), V(0.30, -0.03, s * cw(0.3, -0.03))]; [0.05, 0.10, 0.15, 0.19, 0.215].forEach(y => q.push(V(0.30, y, s * cw(0.3, y)))); q.push(V(0.30, 0.232, 0)); q.push(V(0.30, 0.12, 0)); n.add(mesh(sheet(q), MAT.baffle)); n.add(mesh(sweep(q.slice(1, 8), 0.007, 5), MAT.seal)); return q; });
  [1, -1].forEach(s => { const x1 = s > 0 ? 0.88 : 0.835; n.add(mesh(sheet([V(0.30, -0.03, s * 0.415), V(x1, -0.03, s * 0.415), V(x1, 0.12, s * 0.40), V(0.30, 0.13, s * 0.40)]), MAT.baffle)); n.add(mesh(sheet([V(x1, -0.03, s * 0.40), V(x1, -0.03, s * 0.12), V(1.03, -0.11, s * 0.12), V(1.03, -0.11, s * 0.31)]), MAT.baffle)); });
  [1, -1].forEach(s => [0, 1, 2].forEach(k => { const xc = (s > 0 ? [0.70, 0.52, 0.355] : [0.655, 0.475, 0.32])[k]; flow(rline([V(1.35, COWLIN.y, s * COWLIN.z), V(1.03, COWLIN.y + 0.01, s * COWLIN.z), V(xc + 0.03, 0.15, s * 0.22), V(xc, 0.11, s * 0.24), V(xc - 0.01, -0.13, s * 0.23), V(0.22, -0.34, s * 0.12), V(0.02, -0.43, s * 0.08), V(-0.12, -0.50, s * 0.07), V(-0.5, -0.53, s * 0.06)], 0.07, 5), { part: P_COOLAIR, col: SYS.air, size: 0.014, gap: 0.17, v: 1.3, on: e => e.rpm > 200, rate: e => (0.35 + e.rpm / 2700) * (0.7 + 0.6 * e.cowl) }); }));
  flow([IC.clone().add(V(0.35, 0.03, 0.05)), IC.clone().add(V(0.07, 0, 0.05)), IC.clone().add(V(-0.08, 0, 0.05)), V(-0.08, 0.05, 0.12), V(-0.05, -0.4, 0.05)], { part: P_IC, col: SYS.air, size: 0.010, gap: 0.09, v: 0.9, on: e => e.rpm > 200 });
  const mm = M(0xd9dde2, { roughness: 0.4, metalness: 0.5 }); [1, -1].forEach(s => { [[0.33, -0.10], [0.83, -0.10]].forEach(q => { const p = V(q[0], q[1], s * 0.115); P_MOUNT.g.add(rod(p, p.clone().add(V(0, -0.035, s * 0.02)), 0.022, MAT.rubber, 14)); }); const A = V(0.83, -0.14, s * 0.135), B = V(0.33, -0.14, s * 0.135), C = V(-0.125, -0.20, s * 0.30), D = V(-0.125, 0.14, s * 0.33); [[A, B], [B, C], [B, D], [A, C]].forEach(q => P_MOUNT.g.add(rod(q[0], q[1], 0.010, mm, 8))); }); P_MOUNT.g.add(rod(V(0.33, -0.14, -0.135), V(0.33, -0.14, 0.135), 0.010, mm, 8));
})();
