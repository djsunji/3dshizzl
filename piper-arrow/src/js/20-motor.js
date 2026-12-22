/* Piper Arrow, Teil 20 (aus der Cessna 172): Motor von aussen. Lycoming-Vierzylinder-Boxer: Kurbelgehäuse, Zylinder, Köpfe, Ölwanne, Hilfsgerätegehäuse,
   Anlasser, Generator, Magnete, Ansaug- und Abgasanlage, Kühlluftbleche, Motorträger. Lage und Masse wie in 00-rechnen.js.
   Jeder Zylinder hat ein eigenes Achssystem: z zeigt nach aussen, x bei der rechten Bank nach vorn. Die linke Bank ist um 180° gedreht,
   deshalb liegt ihr Einlassventil vorn und das der rechten Bank hinten: beide teilen sich einen Einlassnocken. */
const ENG = new T.Group(); root.add(ENG);
const EXP = [];                                         // Knoten der Explosionsansicht: { o, ex }
function exNode(parent, ex) { const g = new T.Group(); parent.add(g); if (ex) EXP.push({ o: g, ex: V(ex[0], ex[1], ex[2]) }); return g; }
function epart(id, grp, o) { return part(id, grp, Object.assign({ parent: ENG }, o || {})); }
/* Knoten im Achssystem von Zylinder c, mit Versatz für die Explosionsansicht */
function cylNode(p, c, ex) { const g = new T.Group(); g.position.set(EN.cx[c], 0, 0); g.rotation.y = EN.side[c] > 0 ? 0 : PI; p.g.add(g); return exNode(g, ex); }
function cylWorld(c, v) { return V(EN.cx[c] + EN.side[c] * v.x, v.y, EN.side[c] * v.z); }      // Punkt aus dem Zylindersystem ins Motorsystem
/* Körper mit rundem Rechteck als Querschnitt, entlang 'x' (Querschnitt z × y), 'y' (x × z) oder 'z' (x × y); secs: [Lage, u0, u1, v0, v1, Radius] */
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
const MC = { kase: cutMat(MAT.kase, 'kase'), barrel: cutMat(MAT.barrel, 'cyl'), head: cutMat(MAT.head, 'cyl'), cover: cutMat(M(0x767e87, { roughness: 0.5, metalness: 0.65 }), 'cyl'), tube: cutMat(MAT.dark, 'cyl') };
MAT.ignL = M(0xff8f1f, { roughness: 0.5, metalness: 0.1, envMapIntensity: 0.5 }); MAT.ignR = M(0xa6d936, { roughness: 0.5, metalness: 0.1, envMapIntensity: 0.5 });
const HEADZ = { roof: 0.282, top: 0.27, end: 0.325, box0: 0.322, box1: 0.388, cov: 0.398 };

/* ---------- Kurbelgehäuse, Hilfsgerätegehäuse, Ölwanne ---------- */
const P_CASE = epart('crankcase', 'engine'), P_ACC = epart('accessory-case', 'engine', { ex: [-0.14, 0, 0] }), P_SUMP = epart('sump', 'oil', { ex: [0, -0.17, 0] });
(function () {
  const o = prism('x', [[0.305, -0.114, 0.114, -0.114, 0.158, 0.045], [0.8, -0.114, 0.114, -0.114, 0.158, 0.045], [0.86, -0.085, 0.085, -0.085, 0.1, 0.06], [0.925, -0.056, 0.056, -0.056, 0.056, 0.056]], 5);
  const i = inward(prism('x', [[0.318, -0.1, 0.1, -0.1, 0.144, 0.04], [0.79, -0.1, 0.1, -0.1, 0.144, 0.04], [0.85, -0.07, 0.07, -0.07, 0.085, 0.05], [0.9, -0.04, 0.04, -0.04, 0.04, 0.04]], 5));
  P_CASE.g.add(withCap(mesh(o, MC.kase), 'kase'), withCap(mesh(i, MC.kase), 'kase'));
  /* Zylinderfüsse */
  for (let c = 0; c < 4; c++) { const m = mesh(revolve([[0.066, 0.1], [0.096, 0.1], [0.096, 0.118], [0.066, 0.118]], { axis: 'z', seg: 28 }), MC.kase); cylNode(P_CASE, c).add(withCap(m, 'kase')); }
  const g = exNode(P_ACC.g, P_ACC.ex);
  g.add(withCap(mesh(slab('x', 0.215, 0.305, -0.135, 0.135, -0.15, 0.172, 0.05), MC.kase), 'kase'), withCap(mesh(inward(slab('x', 0.23, 0.3, -0.122, 0.122, -0.137, 0.159, 0.042)), MC.kase), 'kase'));
  const s = exNode(P_SUMP.g, P_SUMP.ex);
  s.add(mesh(slab('x', 0.37, 0.74, -0.1, 0.1, -0.245, -0.112, 0.03), MAT.kase));
  s.add(rod(V(0.4, -0.245, 0), V(0.4, -0.258, 0), 0.012, MAT.brass, 8));                 // Ablassschraube
})();
const P_OIL = epart('oil', 'oil', { ex: [0, -0.17, 0] });
exNode(P_OIL.g, P_OIL.ex).add(mesh(slab('x', 0.384, 0.726, -0.088, 0.088, -0.234, -0.172, 0.02), MAT.oilLiq));

/* ---------- Zylinder, Köpfe, Kipphebelgehäuse ---------- */
const P_BARREL = epart('cylinders', 'engine'), P_HEAD = epart('heads', 'engine'), P_COVER = epart('rocker-covers', 'engine'), P_PTUBE = epart('pushrod-tubes', 'engine');
(function () {
  const R = EN.R, b = [[R, 0.085], [R, HEADZ.top], [0.0715, HEADZ.top], [0.0715, 0.262]];
  for (let k = 0; k < 11; k++) { const z = 0.257 - k * 0.0108, rf = 0.088 - k * 0.0007; b.push([0.0715, z + 0.0019], [rf, z + 0.0012], [rf, z - 0.0012], [0.0715, z - 0.0019]); }
  b.push([0.0715, 0.131], [0.094, 0.131], [0.094, 0.118], [0.0715, 0.118], [0.0715, 0.085]);
  const bg = revolve(b, { axis: 'z', seg: 40, crease: 30 });
  const h = [[0.0715, 0.262], [0.0715, HEADZ.top], [R, HEADZ.top], [R, 0.2745], [0.061, 0.2795], [0.052, HEADZ.roof], [0, HEADZ.roof], [0, HEADZ.end], [0.074, HEADZ.end]];
  for (let k = 0; k < 5; k++) { const z = 0.3165 - k * 0.0112; h.push([0.079, z + 0.0026], [0.099, z + 0.0015], [0.099, z - 0.0015], [0.079, z - 0.0026]); }
  h.push([0.079, 0.262]);
  const hg = revolve(h, { axis: 'z', seg: 40, crease: 30 });
  const box = slab('z', HEADZ.box0, HEADZ.box1, -0.076, 0.076, -0.034, 0.12, 0.022), cov = slab('z', HEADZ.box1, HEADZ.cov, -0.079, 0.079, -0.037, 0.123, 0.024);
  for (let c = 0; c < 4; c++) {
    cylNode(P_BARREL, c, [0, 0, 0.2]).add(withCap(mesh(bg, MC.barrel), 'cyl'));
    const hn = cylNode(P_HEAD, c, [0, 0, 0.36]); hn.add(withCap(mesh(hg, MC.head), 'cyl'), withCap(mesh(box, MC.head), 'cyl'));
    /* Stutzen für Ansaugrohr (hinten bei der rechten Bank) und Auspuff */
    [-1, 1].forEach(d => hn.add(withCap(mesh(revolve([[0.019, 0], [0.028, 0], [0.028, 0.05], [0.019, 0.05]], { seg: 16 }), MC.head, d * EN.vx, -0.105, 0.296), 'cyl')));
    cylNode(P_COVER, c, [0, 0, 0.46]).add(withCap(mesh(cov, MC.cover), 'cyl'));
    const tn = cylNode(P_PTUBE, c, [0, 0.1, 0.2]);
    [-1, 1].forEach(d => tn.add(mesh(sweep([V(d * EN.lx, EN.camY, 0.108), V(d * EN.vx, 0.085, HEADZ.box0 + 0.004)], 0.011, 10), MC.tube)));
  }
})();

/* ---------- Ansaugrohre und Auspuff ---------- */
const P_INTAKE = epart('intake-pipes', 'air'), P_STACK = epart('exhaust-stacks', 'air'), P_MUFF = epart('muffler', 'air', { ex: [0, -0.3, 0] }), P_SHROUD = epart('heat-shroud', 'air', { ex: [0, -0.3, 0] });
const INTAKE_PATH = [], STACK_PATH = [];
(function () {
  const im = M(0x9099a3, { roughness: 0.45, metalness: 0.7 });
  for (let c = 0; c < 4; c++) {
    const pl = [V(-EN.vx * 0.6, -0.17, 0.098), V(-EN.vx * 0.6, -0.185, 0.19), V(-EN.vx, -0.175, 0.296), V(-EN.vx, -0.105, 0.296)];
    cylNode(P_INTAKE, c, [0, -0.1, 0.12]).add(mesh(sweep(rline(pl, 0.05, 5), 0.021, 10), im));
    INTAKE_PATH.push(rline(pl.map(p => cylWorld(c, p)), 0.05, 5));
  }
  /* Auspuffkrümmer: von jedem Kopf nach unten zum querliegenden Schalldämpfer hinten unten */
  const mz = 0.25, mx = 0.4, my = -0.33, sn = exNode(P_STACK.g, [0, -0.22, 0]);
  for (let c = 0; c < 4; c++) {
    const s = EN.side[c], port = cylWorld(c, V(EN.vx, -0.105, 0.296)), front = c < 2;
    const pl = front ? [port, V(port.x, -0.25, s * 0.3), V(0.52, -0.3, s * 0.295), V(mx + 0.02, my + 0.02, s * mz)] : [port, V(port.x, -0.24, s * 0.31), V(mx + 0.03, my + 0.06, s * (mz + 0.02)), V(mx, my, s * (mz - 0.03))];
    const P = rline(pl, 0.06, 5); sn.add(mesh(sweep(P, 0.02, 10), MAT.rust)); STACK_PATH.push(P);
  }
  const mn = exNode(P_MUFF.g, P_MUFF.ex);
  mn.add(mesh(revolve([[0, -mz - 0.02], [0.05, -mz - 0.02], [0.062, -mz + 0.02], [0.062, mz - 0.02], [0.05, mz + 0.02], [0, mz + 0.02]], { axis: 'z', seg: 24 }), MAT.rust, mx, my, 0));
  const tail = rline([V(mx, my, 0.14), V(mx - 0.03, my - 0.07, 0.17), V(0.30, -0.47, 0.2), V(0.22, -0.60, 0.21), V(0.16, -0.715, 0.22)], 0.05, 5);          // Endrohr ragt unten aus der Haube
  mn.add(mesh(sweep(tail, 0.026, 12), MAT.rust)); P_MUFF.tail = tail;
  const sh = exNode(P_SHROUD.g, P_SHROUD.ex);
  sh.add(mesh(revolve([[0.08, -0.17], [0.08, 0.17]], { axis: 'z', seg: 24, open: true }), M(0xaab2bb, { roughness: 0.35, metalness: 0.9, transparent: true, opacity: 0.45, side: T.DoubleSide, depthWrite: false }), mx, my, 0));
})();

/* ---------- Schwungscheibe mit Anlasserzahnkranz, Anlasser, Generator, Riemen ---------- */
const P_RING = epart('ring-gear', 'engine', { ex: [0.08, 0, 0] }), P_START = epart('starter', 'elec', { ex: [0.02, -0.13, -0.1] }), P_ALT = epart('alternator', 'elec', { ex: [0.02, -0.11, 0.13] }), P_BELT = epart('belt', 'elec', { exHide: true });
const ringSpin = new T.Group(), altSpin = new T.Group(), startSpin = new T.Group();
(function () {
  exNode(P_RING.g, P_RING.ex).add(ringSpin);
  const pr = [[0.045, 0.925], [0.127, 0.925], [0.127, 0.93], [0.143, 0.93], [0.143, 0.94], [0.127, 0.94], [0.1, 0.946], [0.045, 0.946]];
  ringSpin.add(mesh(revolve(pr, { axis: 'x', seg: 48 }), MAT.dark));
  ringSpin.add(mesh(revolve([[0.045, 0.9], [0.08, 0.9], [0.086, 0.904], [0.078, 0.912], [0.086, 0.921], [0.08, 0.925], [0.045, 0.925]], { axis: 'x', seg: 32 }), MAT.alu));
  const teeth = new T.InstancedMesh(new T.BoxGeometry(0.01, 0.006, 0.006), MAT.steel, 60), tm = new T.Object3D();
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; tm.position.set(0.935, Math.sin(a) * 0.145, Math.cos(a) * 0.145); tm.rotation.x = -a; tm.updateMatrix(); teeth.setMatrixAt(i, tm.matrix); }
  ringSpin.add(teeth);
  const sy = -0.119, sz = -0.113, sn = exNode(P_START.g, P_START.ex);
  sn.add(mesh(revolve([[0, 0.7], [0.043, 0.7], [0.046, 0.71], [0.046, 0.86], [0.03, 0.875], [0.03, 0.905], [0, 0.905]], { axis: 'x', seg: 20 }), MAT.black, 0, sy, sz));
  startSpin.position.set(0.935, sy, sz); startSpin.add(mesh(revolve([[0, -0.012], [0.019, -0.012], [0.019, 0.012], [0, 0.012]], { axis: 'x', seg: 12 }), MAT.brass)); sn.add(startSpin);
  sn.add(box(0.07, 0.03, 0.04, MAT.dark, 0.78, sy + 0.055, sz));                      // Magnetschalter
  const ay = -0.135, az = 0.19, an = exNode(P_ALT.g, P_ALT.ex);
  an.add(mesh(revolve([[0, 0.775], [0.05, 0.775], [0.062, 0.79], [0.062, 0.87], [0.05, 0.885], [0.016, 0.885], [0.016, 0.9], [0, 0.9]], { axis: 'x', seg: 24 }), MAT.alu, 0, ay, az));
  altSpin.position.set(0.9125, ay, az); altSpin.add(mesh(revolve([[0.01, -0.0125], [0.034, -0.0125], [0.028, 0], [0.034, 0.0125], [0.01, 0.0125]], { axis: 'x', seg: 20 }), MAT.dark)); altSpin.add(box(0.027, 0.012, 0.03, MAT.steel, 0, 0, 0)); an.add(altSpin);
  /* Keilriemen: Hülle um beide Riemenscheiben */
  const pts = [], add = (cy, cz, r) => { for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; pts.push([cz + r * Math.cos(a), cy + r * Math.sin(a)]); } };
  add(0, 0, 0.081); add(ay, az, 0.03);
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  pts.forEach(p => { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); });
  pts.slice().reverse().forEach(p => { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); });
  const hull = lo.slice(0, -1).concat(up.slice(0, -1)).map(p => V(0.9125, p[1], p[0])); hull.push(hull[0].clone());
  P_BELT.g.add(mesh(sweep(hull, 0.005, 6), MAT.rubber)); P_BELT.path = hull;
})();

/* ---------- Magnete, Unterdruckpumpe, Ölfilter, Kraftstoffpumpe am Hilfsgerätegehäuse ---------- */
const MAGPOS = { L: V(0.215, 0.0925, -0.1103), R: V(0.215, 0.0925, 0.1103) };
const P_MAGL = epart('magneto-l', 'ign', { ex: [-0.26, 0, -0.03] }), P_MAGR = epart('magneto-r', 'ign', { ex: [-0.26, 0, 0.03] });
const P_VAC = epart('vacuum-pump', 'inst', { ex: [-0.26, 0.02, 0] }), P_OFILT = epart('oil-filter', 'oil', { ex: [-0.27, -0.03, 0] }), P_EPUMP = epart('engine-fuel-pump', 'fuel', { ex: [-0.24, -0.04, 0] });
(function () {
  [['L', P_MAGL, MAT.ignL], ['R', P_MAGR, MAT.ignR]].forEach(q => {
    const p = MAGPOS[q[0]], n = exNode(q[1].g, q[1].ex);
    n.add(mesh(revolve([[0, 0.215], [0.03, 0.215], [0.043, 0.2], [0.043, 0.13], [0, 0.13]], { axis: 'x', seg: 20 }), MAT.black, 0, p.y, p.z));
    n.add(mesh(revolve([[0, 0.13], [0.04, 0.13], [0.04, 0.1], [0.03, 0.085], [0, 0.085]], { axis: 'x', seg: 20 }), q[2], 0, p.y, p.z));
  });
  exNode(P_VAC.g, P_VAC.ex).add(mesh(revolve([[0, 0.215], [0.026, 0.215], [0.026, 0.2], [0.04, 0.195], [0.04, 0.135], [0.03, 0.125], [0, 0.125]], { axis: 'x', seg: 20 }), MAT.s_vac, 0, 0.012, 0));
  exNode(P_OFILT.g, P_OFILT.ex).add(mesh(revolve([[0, 0.215], [0.03, 0.215], [0.03, 0.2], [0.044, 0.195], [0.044, 0.1], [0.036, 0.088], [0, 0.088]], { axis: 'x', seg: 20 }), MAT.s_oil, 0, -0.082, 0.07));
  const fp = exNode(P_EPUMP.g, P_EPUMP.ex); fp.add(mesh(revolve([[0, 0.215], [0.028, 0.215], [0.034, 0.2], [0.034, 0.165], [0, 0.165]], { axis: 'x', seg: 16 }), MAT.s_fuel, 0, -0.09, -0.072));
})();
/* Öleinfüllrohr mit Peilstab, Ölkühler mit Schläuchen */
const P_FILL = epart('oil-filler', 'oil', { ex: [0, 0.12, 0.05] }), P_COOLER = epart('oil-cooler', 'oil', { exHide: true });
(function () {
  const n = exNode(P_FILL.g, P_FILL.ex);
  n.add(rod(V(0.5, 0.14, 0.075), V(0.515, 0.158, 0.14), 0.013, MAT.kase, 10)); n.add(rod(V(0.515, 0.158, 0.14), V(0.518, 0.163, 0.158), 0.02, M(0xf0c419, { roughness: 0.5 }), 12));
  const cx0 = 0.05, cz = 0.31;                                                       // Ölkühler rechts am Brandschott
  P_COOLER.g.add(box(0.04, 0.17, 0.18, MAT.dark, cx0, 0.09, cz));
  for (let i = 0; i < 9; i++) P_COOLER.g.add(box(0.044, 0.003, 0.17, MAT.alu, cx0, 0.02 + i * 0.0175, cz));
  const hot = () => E.rpm > 30 && E.oilT > 60;                                       // der Thermostat gibt den Weg über den Kühler erst bei warmem Öl frei
  pipe(P_COOLER, [V(0.25, 0.1, 0.135), V(0.2, 0.16, 0.2), V(0.1, 0.165, 0.27), V(0.072, 0.165, 0.28)], 0.009, MAT.s_oil, { rad: 0.05, flow: { col: SYS.oil, v: 0.35, on: hot } });
  pipe(P_COOLER, [V(0.072, 0.02, 0.28), V(0.11, 0.0, 0.25), V(0.2, -0.03, 0.18), V(0.25, -0.03, 0.135)], 0.009, MAT.s_oil, { rad: 0.05, flow: { col: SYS.oil, v: 0.35, on: hot } });
})();

/* ---------- Kühlluftbleche ---------- */
const P_BAFFLE = epart('baffles', 'air', { ex: [0, 0.32, 0] });
(function () {
  const n = exNode(P_BAFFLE.g, P_BAFFLE.ex), sheet = (pts) => { const g = new T.BufferGeometry(), a = []; pts.forEach(p => a.push(p.x, p.y, p.z)); g.setAttribute('position', new T.Float32BufferAttribute(a, 3)); g.setIndex(pts.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2, 0, 2, 3, 0, 3, 4]); g.computeVertexNormals(); return g; };
  const top = x => fusTop(x) - 0.035, W = x => fusHalf(x, 0.05) - 0.04, Wh = (x, y) => fusHalf(x, y) - 0.02, edge = x => fusAt(x)[7];          // die Bleche enden knapp unter der Haube
  [[1, 0.355], [-1, 0.305]].forEach(q => {
    const s = q[0], x = q[1];
    const r1 = V(x, -0.03, s * W(x)), r2 = V(x, edge(x), s * Wh(x, edge(x))), r3 = V(x, top(x) - 0.008, s * Wh(x, top(x) - 0.008)), r4 = V(x, top(x), 0);
    n.add(mesh(sheet([V(x, -0.03, s * 0.114), r1, r2, r3, r4]), MAT.baffle));       // Rückwand
    const xf = s > 0 ? 0.775 : 0.725;
    const zf = Math.min(0.418, Wh(xf, edge(xf)));
    n.add(mesh(sheet([V(x, -0.03, s * 0.418), V(xf, -0.03, s * Math.min(0.418, Wh(xf, -0.03))), V(xf, edge(xf), s * zf), r2]), MAT.baffle));                                     // Seitenwand aussen an den Köpfen
    n.add(mesh(sweep([r2, V(xf, edge(xf), s * zf)], 0.008, 5), MAT.seal));
    n.add(mesh(sweep(rline([r2, r3, r4], 0.03), 0.008, 5), MAT.seal));
    n.add(mesh(sheet([V(xf, -0.03, s * 0.418), V(xf, -0.03, s * 0.2), V(xf + 0.09, -0.1, s * 0.2), V(xf + 0.09, -0.1, s * 0.36)]), MAT.baffle));                               // Rampe unter dem Lufteinlass
  });
})();
const P_COOLAIR = epart('cooling-air', 'air');
[1, -1].forEach(s => {
  [0, 1].forEach(k => {
    const xc = k ? (s > 0 ? 0.46 : 0.41) : (s > 0 ? 0.66 : 0.61);
    flow(rline([V(1.2, COWLIN.y, s * COWLIN.z), V(0.95, COWLIN.y + 0.005, s * COWLIN.z), V(xc + 0.03, 0.17, s * 0.24), V(xc, 0.12, s * 0.25), V(xc - 0.01, -0.13, s * 0.26), V(0.3, -0.36, s * 0.3), V(0.14, -0.58, s * 0.24), V(0.0, -0.69, s * 0.22), V(-0.35, -0.74, s * 0.2)], 0.07, 5),
      { part: P_COOLAIR, col: SYS.air, size: 0.016, gap: 0.16, v: 1.3, on: () => E.rpm > 200, rate: () => 0.35 + E.rpm / 2700 });
  });
});

/* ---------- Motorträger ---------- */
const P_MOUNT = epart('engine-mount', 'engine', { exHide: true });
(function () {
  const mm = M(0xd9dde2, { roughness: 0.4, metalness: 0.5 }), F = [V(0.006, 0.2, 0.3), V(0.006, 0.2, -0.3), V(0.006, -0.3, 0.28), V(0.006, -0.3, -0.28)], Ep = [V(0.2, 0.135, 0.15), V(0.2, 0.135, -0.15), V(0.2, -0.125, 0.15), V(0.2, -0.125, -0.15)];
  [[0, 0], [1, 1], [2, 2], [3, 3], [0, 2], [1, 3], [2, 0], [3, 1], [0, 1], [2, 3]].forEach(q => P_MOUNT.g.add(rod(F[q[0]], Ep[q[1]], 0.0105, mm, 8)));
  Ep.forEach(p => P_MOUNT.g.add(rod(p, p.clone().add(V(0.02, 0, 0)), 0.024, MAT.rubber, 12)));
})();
