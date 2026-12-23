/* PC-12, Teil 20: Fünfblattpropeller Hartzell HC-E5A-31A/NC10245B: Durchmesser 2,67 m, Blätter aus Verbundwerkstoff mit gebogenem Umriss, Nabe aus Aluminium, polierte Haube.
   Blattwinkel an der Messstelle 42 Zoll: Segelstellung 80°, kleinster Winkel im Flug rund 6°, volle Umkehr -17,5°. Öldruck schiebt den Kolben zu kleiner Steigung, Feder und Fliehgewichte zur Segelstellung.
   Blattform nach Fotos angenähert, Mechanik vereinfacht. setProp(E, dt): stellt Blätter und Kolben, dreht den Propeller. */
const P_SPIN = part('spinner', 'prop'), P_BLADE = part('propeller-blades', 'prop'), P_HUB = part('propeller-hub', 'prop'), P_PITCH = part('pitch-mechanism', 'prop'), P_PHEAT = part('propeller-deice', 'ice');
const PX = X(0.42), PROPG = [P_SPIN, P_BLADE, P_HUB, P_PITCH, P_PHEAT].map(p => { const g = new T.Group(); g.position.set(PX, AXIS, 0); p.g.add(g); p.rot = g; return g; });
const BLADES = [], CWS = [], bladeMat = M(0x24272a, { roughness: 0.48, metalness: 0.1, side: T.DoubleSide }), bladeEdge = M(0xaeb4ba, { roughness: 0.3, metalness: 0.95, side: T.DoubleSide }), bladeTip = M(0xe7e9ea, { roughness: 0.45, side: T.DoubleSide });
let DISC = null, PISTON = null, SPRING = null;
/* Blatt entlang +y, Sehne bei Blattwinkel 0 in der Drehebene (z), Dicke nach vorn (x) */
const bladeC = curve([[0.15, 0.11, 0.11, 0], [0.24, 0.12, 0.10, 0], [0.36, 0.185, 0.062, 0.004], [0.55, 0.25, 0.034, 0.018], [0.8, 0.272, 0.022, 0.026], [1.0, 0.25, 0.0165, 0.016], [1.18, 0.205, 0.0125, -0.014], [1.29, 0.135, 0.0085, -0.055], [1.335, 0.055, 0.005, -0.095]]);
const twist = r => (Math.atan(0.85 / Math.max(0.3, r)) - Math.atan(0.85 / 1.067)) * 0.92;
function bladePt(r, u, off) { const q = bladeC(r), c = q[0], f = Math.abs(u), side = u > 0 ? 1 : -1, x0 = r < 0.3 ? 1 : 0, ro = sstep(0.36, 0.22, r), ta = airfoil(f) * q[1] + 0.012 * c * f * (1 - f) * 4 * side * 0, tr = Math.sqrt(Math.max(0, 0.25 - (f - 0.5) * (f - 0.5))) * q[1], t = lerp(ta, tr, ro) + (off || 0), z = q[2] + c * (0.42 - f), cb = 0.03 * c * 4 * f * (1 - f) * (1 - ro), x = side * t + cb, a = twist(r), ca = Math.cos(a), sa = Math.sin(a); return V(x * ca + z * sa, r, z * ca - x * sa); }
function bladeStrip(r0, r1, u0, u1, nr, nu, off) { const R = []; for (let i = 0; i <= nr; i++) { const r = lerp(r0, r1, i / nr), L = []; for (let k = 0; k <= nu; k++) { const v = lerp(u0, u1, k / nu); L.push(bladePt(r, v * Math.abs(v), off)); } R.push(L); } const g = loft(R, { open: true }); return g; }
(function () {
  const [gs, gb, gh, gp, gi] = PROPG;
  /* Haube: spitz zulaufend, am Fuss 0,5 m Durchmesser; Ausschnitte für die Blätter dunkel */
  gs.add(mesh(revolve([[0.001, 0.42], [0.012, 0.413], [0.034, 0.385], [0.075, 0.315], [0.118, 0.23], [0.158, 0.13], [0.195, 0.02], [0.224, -0.085], [0.243, -0.17], [0.25, -0.215], [0.246, -0.222]], { axis: 'x', seg: 72, open: true, crease: 50 }), MAT.polish)); gs.add(mesh(revolve([[0.246, -0.222], [0.2, -0.222], [0.2, -0.214], [0.246, -0.214]], { axis: 'x', seg: 60 }), MAT.alu));
  gh.add(mesh(revolve([[0, -0.15], [0.095, -0.15], [0.135, -0.1], [0.14, 0.02], [0.12, 0.075], [0.06, 0.09], [0, 0.09]], { axis: 'x', seg: 48 }), MAT.alu)); gh.add(mesh(revolve([[0, -0.3], [0.09, -0.3], [0.09, -0.275], [0.06, -0.26], [0.06, -0.15], [0, -0.15]], { axis: 'x', seg: 40 }), MAT.steel));
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * TAU, h = new T.Group(); h.rotation.x = a; gb.add(h); const p = new T.Group(); h.add(p); p.userData.keep = true; BLADES.push(p);
    const m = new T.Mesh(bladeStrip(0.15, 1.335, -1, 1, 34, 26), bladeMat); p.add(m); p.add(new T.Mesh(bladeStrip(0.42, 1.33, -0.24, 0.24, 26, 6, 0.0012), bladeEdge)); p.add(new T.Mesh(bladeStrip(1.262, 1.334, -1, 1, 5, 18, 0.0008), bladeTip));
    const c = new T.Group(); c.rotation.x = a; gh.add(c); c.add(rod(V(0, 0.09, 0), V(0, 0.17, 0), 0.075, MAT.alu, 26, 0.066)); c.add(mesh(new T.TorusGeometry(0.066, 0.009, 8, 26).rotateX(PI / 2), MAT.steel, 0, 0.168, 0));
    const q = new T.Group(); q.rotation.x = a; gp.add(q); const cw = new T.Group(); q.add(cw); cw.add(rod(V(0, 0.12, 0.05), V(0.0, 0.12, 0.085), 0.01, MAT.steel, 8)); cw.add(mesh(new T.CylinderGeometry(0.02, 0.02, 0.04, 18), MAT.gear, 0, 0.12, 0.092)); CWS.push(cw);                             // Fliehgewicht am Blattfuss
    const d = new T.Group(); d.rotation.x = a; gi.add(d); const e = new T.Group(); d.add(e); e.add(new T.Mesh(bladeStrip(0.30, 0.72, -0.33, 0.33, 14, 8, 0.0028), MAT.boot)); CWS.push(e);
  }
  /* Kolben, Feder und Ölzufuhr in der Haube */
  gp.add(mesh(revolve([[0.052, 0.09], [0.085, 0.09], [0.085, 0.27], [0.07, 0.285], [0, 0.285], [0, 0.275], [0.066, 0.275], [0.077, 0.262], [0.077, 0.1], [0.052, 0.1]], { axis: 'x', seg: 44 }), M(0xb9c4cf, { transparent: true, opacity: 0.32, roughness: 0.1, depthWrite: false, side: T.DoubleSide }))); PISTON = new T.Group(); gp.add(PISTON); PISTON.add(mesh(new T.CylinderGeometry(0.076, 0.076, 0.03, 36).rotateZ(PI / 2), MAT.gear, 0, 0, 0)); PISTON.add(rod(V(0, 0, 0), V(-0.2, 0, 0), 0.018, MAT.steel, 14)); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; PISTON.add(rod(V(-0.02, 0.05 * Math.cos(a), 0.05 * Math.sin(a)), V(-0.14, 0.13 * Math.cos(a), 0.13 * Math.sin(a)), 0.006, MAT.steel, 6)); }
  { const P = []; for (let i = 0; i <= 180; i++) { const a = i / 180 * TAU * 7; P.push(V(i / 180, 0.047 * Math.cos(a), 0.047 * Math.sin(a))); } SPRING = new T.Mesh(sweep(P, 0.006, 6), MAT.cold); SPRING.userData.keep = true; gp.add(SPRING); }
  /* Drehscheibe: verwischter Propeller */
  const t = canvasTex(512, 512, (g, W) => { const c = W / 2, id = g.createImageData(W, W); for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const r = Math.hypot(x - c + 0.5, y - c + 0.5) / c * 1.36, k = (y * W + x) * 4, a = Math.atan2(y - c, x - c), s = 0.8 + 0.2 * Math.cos(a * 5); let v = r < 1.335 && r > 0.22 ? bladeC(r)[0] * 5 / (TAU * r) : 0; const tip = r > 1.262; id.data[k] = tip ? 235 : 38; id.data[k + 1] = tip ? 238 : 42; id.data[k + 2] = tip ? 240 : 46; id.data[k + 3] = 255 * clamp(v * 1.15 * s, 0, 0.75) * sstep(1.335, 1.32, r); } g.putImageData(id, 0, 0); });
  DISC = new T.Mesh(new T.PlaneGeometry(2.72, 2.72).rotateY(PI / 2), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: T.DoubleSide, opacity: 0 })); DISC.userData.keep = true; DISC.renderOrder = 6; DISC.raycast = function () {}; PROPG[1].add(DISC); DISC.visible = false;
  [bladeMat, bladeEdge, bladeTip].forEach(m => { m.transparent = false; });
})();
let propA = 0.32;
function setProp(E, dt) {
  const n = E.e.np, f = sstep(150, 900, n); propA = (propA + (n < 60 ? n / 60 * TAU : lerp(TAU, 17, sstep(60, 1000, n))) * dt * (S.slow || 1)) % TAU; PROPG.forEach(g => { g.rotation.x = propA; });          // Drehrichtung: von hinten gesehen im Uhrzeigersinn; im Bild langsamer als in Wirklichkeit
  const b = E.e.beta * D2R; BLADES.forEach(p => { p.rotation.y = b; }); CWS.forEach(p => { p.rotation.y = b; }); const k = (80 - E.e.beta) / 97.5; PISTON.position.x = lerp(0.118, 0.245, k); SPRING.position.x = PISTON.position.x + 0.015; SPRING.scale.x = Math.max(0.01, 0.272 - PISTON.position.x - 0.015);
  const bl = S.sharp ? 0 : f; DISC.visible = bl > 0.02; DISC.material.opacity = bl * 0.85; [bladeMat, bladeEdge, bladeTip].forEach(m => { const o = 1 - 0.72 * bl; if (Math.abs(o - m.opacity) > 0.01 || (o > 0.999) === m.transparent) { m.opacity = o; const tr = o < 0.999; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.depthWrite = !tr; } });
}
