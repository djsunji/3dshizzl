/* SR-71A, Teil 12: Steuerflächen und Bremsschirm. Vier Elevons (Höhen- und Querruder in einem), zwei ganz bewegliche Seitenflossen, um 15° nach innen geneigt.
   Ausschläge der Flossen 20° je Seite; Elevons bis 35° nach oben und 20° nach unten (Lehrwerte). setSurfaces(E) stellt alles ein. */
const P_ELI = part('inboard-elevons', 'ctl'), P_ELO = part('outboard-elevons', 'ctl'), P_FIN = part('fins', 'ctl'), P_CHU = part('drag-chute', 'gear');
const HINGE = { elv: [], fin: [] };
const FIN = { y0: 3.26, y1: 5.60, cant: 15 * D2R, z0: 4.33, le: u => u < 0.12 ? lerp(25.75, 26.25, u / 0.12) : lerp(26.25, 28.0, (u - 0.12) / 0.88), te: u => u < 0.12 ? lerp(30.3, 30.88, u / 0.12) : lerp(30.88, 30.38, (u - 0.12) / 0.88) };
const finN = s => V(0, Math.sin(FIN.cant), s * Math.cos(FIN.cant));                       // nach aussen
function finP(s, u, c, side) { const h = (FIN.y1 - FIN.y0) * u, a = FIN.le(u), b = FIN.te(u), p = V(X(lerp(a, b, c)), FIN.y0 + h, s * (FIN.z0 - h * Math.tan(FIN.cant))); if (side) p.addScaledVector(finN(s), side * (airfoil(c) * (b - a) * 0.03 + 0.006)); return p; }
function finSeg(s, us) { const N = 16; return loft(us.map(u => { const r = []; for (let k = 0; k <= N; k++) r.push(finP(s, u, 0.5 - 0.5 * Math.cos(PI * k / N), 1)); for (let k = N; k >= 0; k--) r.push(finP(s, u, 0.5 - 0.5 * Math.cos(PI * k / N), -1)); return r; }), { solid: true, capA: true, capB: true, uvf: p => [(NX - p.x - 25.7) / 5.3, (p.y - 3.2) / 2.45] }); }
MAT.finM = texMat(canvasTex(1024, 512, (g, W, H) => {
  const x = d => (d - 25.7) / 5.3 * W, y = v => H - (v - 3.2) / 2.45 * H; g.fillStyle = hexOf(COL.g1); g.fillRect(0, 0, W, H); weather(g, W, H, 50);
  const L = (a, b, c, d) => { g.strokeStyle = 'rgba(6,7,9,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x(a), y(b)); g.lineTo(x(c), y(d)); g.stroke(); }; L(26.9, 3.6, 28.5, 5.5); L(28.6, 3.6, 28.9, 5.5); L(30.2, 3.6, 29.9, 5.5); L(26.8, 4.2, 30.8, 4.2); L(27.5, 4.9, 30.6, 4.9); for (let i = 0; i < 9; i++) { L(26.35 + i * 0.19, 3.62 + i * 0.22, 26.75 + i * 0.19, 3.66 + i * 0.22); }
}));
(function () {
  [1, -1].forEach((s, si) => {
    /* Elevons: Drehachse an der Vorderkante, Achse quer von links nach rechts, damit das Vorzeichen auf beiden Seiten gleich ist */
    [[P_ELI, 0.9, 3.16, WG.hi, si ? 1 : 2], [P_ELO, 5.26, 7.39, WG.ho, si ? 0 : 3]].forEach(q => {
      const y = z => WG.y(z), a = V(X(q[3](q[1])), y(q[1]), s * q[1]), b = V(X(q[3](q[2])), y(q[2]), s * q[2]), h = s > 0 ? hinge(a, b, V(1, 0, 0)) : hinge(b, a, V(1, 0, 0)), m = wingSeg(s, span(q[1], q[2], 10), q[3], WG.te); m.geometry.applyMatrix4(h.inv); h.pivot.add(m); q[0].g.add(h.g); HINGE.elv.push([h.pivot, q[4]]);
      const r = rod(a, b, 0.06, MAT.g2, 14); r.applyMatrix4(h.inv); h.pivot.add(r);
    });
    /* Flosse: fester Fuss, darüber dreht die ganze Flosse um einen Zapfen */
    P_FINB.g.add(new T.Mesh(finSeg(s, [0, 0.04, 0.08, 0.117]), MAT.finM));
    const h = hinge(finP(s, 0.12, 0.56, 0), finP(s, 1, 0.56, 0), V(1, 0, 0)), g = finSeg(s, [0.124].concat(span(0.15, 0.97, 12), [0.985, 1])); g.applyMatrix4(h.inv); h.pivot.add(new T.Mesh(g, MAT.finM)); P_FIN.g.add(h.g); HINGE.fin.push([h.pivot, s > 0 ? 1 : 0]);
    const num = new T.Mesh(new T.PlaneGeometry(1.5, 0.34), MAT.numM = MAT.numM || textMat('17962', 512, 116)), n = finN(s), up = V(0, Math.cos(FIN.cant), -s * Math.sin(FIN.cant)), mt = new T.Matrix4().makeBasis(up.clone().cross(n), up, n); num.applyMatrix4(mt.setPosition(finP(s, 0.55, 0.53, 1).addScaledVector(n, 0.03))); num.applyMatrix4(h.inv); num.renderOrder = 1; num.raycast = function () {}; h.pivot.add(num);
    P_FIN.g.add(rod(finP(s, 0.03, 0.56, 0), finP(s, 0.2, 0.56, 0), 0.06, MAT.steel, 16));
  });
  /* Bremsschirm: Fach auf dem Rücken, drei Klappen, Schirm mit Leinen. Die Kuppel ist eine Schale aus 24 Bahnen */
  const cy = d => topAt(d, 0); P_CHU.lid = [1, -1].map(s => { const h = hinge(V(X(24.6), topAt(24.6, 0.33) + 0.004, s * 0.33), V(X(25.7), topAt(25.7, 0.33) + 0.004, s * 0.33), V(0, 0, -s)); h.add(new T.Mesh(surf((u, v) => { const d = lerp(24.6, 25.7, u), z = lerp(0.005, 0.33, v); return V(X(d), topAt(d, z) + 0.012, s * z); }, 10, 6, { out: V(0, 1, 0), uv: (u, v) => planUV(V(X(lerp(24.6, 25.7, u)), 0, 0.3 * v)) }), MAT.top)); P_CHU.g.add(h.g); return [h.pivot, s]; });
  P_CHU.g.add(new T.Mesh(surf((u, v) => { const d = lerp(24.62, 25.68, u), z = lerp(-0.32, 0.32, v); return V(X(d), topAt(d, z) + 0.006, z); }, 8, 8, { out: V(0, 1, 0) }), MAT.bay));
  const C = new T.Group(); C.position.set(X(25.2), cy(25.2), 0); P_CHU.g.add(C); P_CHU.c = C; const R = 5.2, can = canvasTex(768, 64, (g, W, H) => { for (let i = 0; i < 24; i++) { g.fillStyle = i % 2 ? '#e8762a' : '#d9641c'; g.fillRect(i * W / 24, 0, W / 24 + 1, H); g.fillStyle = 'rgba(80,30,10,.5)'; g.fillRect(i * W / 24, 0, 2, H); } for (let j = 1; j < 6; j++) { g.fillStyle = 'rgba(80,30,10,.28)'; g.fillRect(0, j * H / 6, W, 2); } });
  const cm = new T.MeshStandardMaterial({ map: can, roughness: 0.85, side: T.DoubleSide, envMapIntensity: 0.4 }), dome = new T.Mesh(surf((u, v) => { const a = v * TAU, r = R * Math.sin(lerp(0.10, 1.62, u)) * (1 - 0.035 * Math.pow(Math.abs(Math.sin(a * 12)), 0.6) * u); return V(-20 - R * 0.62 * Math.cos(lerp(0.10, 1.62, u)), r * Math.cos(a), r * Math.sin(a)); }, 14, 192, {}), cm); C.add(dome);
  for (let i = 0; i < 24; i++) { const a = (i + 0.5) / 24 * TAU; C.add(rod(V(-6.5, 0, 0), V(-19.8, R * 0.985 * Math.cos(a), R * 0.985 * Math.sin(a)), 0.011, MAT.white, 5)); } C.add(rod(V(0, 0, 0), V(-6.5, 0, 0), 0.03, MAT.white, 8)); C.visible = false;
})();
function setSurfaces(E) {
  HINGE.elv.forEach(q => { q[0].rotation.z = E.elv[q[1]] * D2R; });                         // plus = Hinterkante nach unten
  HINGE.fin.forEach(q => { q[0].rotation.z = E.rud[q[1]] * D2R; });
  const k = E.chute; P_CHU.lid.forEach(l => { l[0].rotation.z = -l[1] * sstep(0, 0.2, E.chuteTo ? Math.max(k, 0.2) : k) * 110 * D2R; }); P_CHU.c.visible = k > 0.03; const q = sstep(0.1, 1, k); P_CHU.c.scale.set(0.35 + 0.65 * sstep(0, 0.6, k), 0.12 + 0.88 * q, 0.12 + 0.88 * q); P_CHU.c.rotation.z = -E.pit * D2R - 0.02;
}
