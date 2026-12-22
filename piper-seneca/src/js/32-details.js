/* Piper Seneca V, Teil 32: Aussendetails, die das Flugzeug wie das Vorbild aussehen lassen. Sie gehören zu bestehenden Bauteilen und bringen keine neuen Einträge in die Teileliste:
   Blechstösse und Nietreihen an Flügel und Gondeln, Trittfläche auf dem rechten Flügel, Tankdeckel, Klappen- und Querruderlager, Einstiegstritt, Rückenflosse mit Lufteinlass,
   Statikableiter an Querrudern, Höhenruder und Seitenruder, Erkennungslichter in den Randbögen (neu mit der Seneca V), Verzurrösen, Notsender- und Transponderantenne. */
(function () {
  MAT.seam = M(0x9aa1a9, { roughness: 0.6, metalness: 0.2, side: T.DoubleSide }); MAT.walk = M(0x1c1e21, { roughness: 0.92, side: T.DoubleSide });
  SKINS.push(MAT.seam, MAT.walk);                                                 // werden mit der Haut durchsichtig
  const wickM = M(0x17191b, { roughness: 0.7 });
  /* Band entlang eines Linienzugs: W Richtung der Breite, w Breite */
  function ribbon(P, W, w) {
    const pos = [], idx = [];
    P.forEach((p, i) => { const d = typeof W === 'function' ? W(i) : W, h = w / 2; pos.push(p.x - d.x * h, p.y - d.y * h, p.z - d.z * h, p.x + d.x * h, p.y + d.y * h, p.z + d.z * h); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k + 1, k - 2, k + 1, k); } });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  const lin01 = (a, b, n) => { const r = []; for (let i = 0; i <= n; i++) r.push(lerp(a, b, i / n)); return r; };
  const ZU = V(0, 0, 1), XU = V(1, 0, 0), YU = V(0, 1, 0), OFF = 0.0014;

  [1, -1].forEach(s => {
    /* ---------- Flügel: Rippen- und Holmstösse oben und unten ---------- */
    const cutAt = z => (z < WING.flap[1] + 0.01 ? WING.flap[2] : z < WING.ail[1] + 0.01 ? WING.ail[2] : 1) - 0.012;
    [1.12, 2.45, 3.2, 3.95, 4.7, 5.45].forEach(z => [true, false].forEach(up => P_WINGS.g.add(mesh(ribbon(lin01(0.012, cutAt(z), 22).map(x => wingPt(s * z, x, up, 1, up ? OFF : -OFF)), ZU, 0.005), MAT.seam))));
    [[0.66, 1.42], [2.40, 5.6]].forEach(q => [[0.38, true], [0.38, false], [0.12, true]].forEach(c => P_WINGS.g.add(mesh(ribbon(lin01(q[0], q[1], 8).map(z => wingPt(s * z, c[0], c[1], 1, c[1] ? OFF : -OFF)), XU, 0.005), MAT.seam))));
    /* Tankdeckel aussen neben der Gondel, über dem Tank */
    const nrm = V(0, Math.cos(WING.dih), -s * Math.sin(WING.dih)), cap = wingPt(s * 3.05, 0.2, true, 1, 0.001);
    P_WINGS.g.add(rod(cap.clone().addScaledVector(nrm, -0.004), cap.clone().addScaledVector(nrm, 0.004), 0.05, MAT.alu, 24), rod(cap.clone().addScaledVector(nrm, 0.004), cap.clone().addScaledVector(nrm, 0.007), 0.022, MAT.red, 16));
    /* Lagerböcke der Klappen und Querruder unter dem Flügel */
    const bracket = (z, cut, len) => { const a = wingPt(s * z, cut - len, false), b = wingPt(s * z, cut + 0.035, false), sh = new T.Shape(); sh.moveTo(a.x, a.y); sh.lineTo(b.x + 0.03, b.y - 0.04); sh.lineTo(b.x, b.y - 0.045); sh.lineTo(b.x - 0.012, b.y - 0.008); sh.lineTo(a.x, a.y); const g = new T.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: false }); g.translate(0, 0, s * z - 0.006); P_WINGS.g.add(mesh(g, MAT.white)); };
    [0.92, 2.62].forEach(z => bracket(z, WING.flap[2], 0.10)); [3.15, 4.25, 5.35].forEach(z => bracket(z, WING.ail[2], 0.06));
    /* Verzurröse unter dem Aussenflügel */
    const td = wingPt(s * 4.05, 0.38, false), ring = mesh(new T.TorusGeometry(0.016, 0.004, 8, 18), MAT.steel, td.x, td.y - 0.014, td.z); ring.rotation.y = PI / 2; P_WINGS.g.add(ring);
    /* Erkennungslicht in der Nase des Randbogens */
    const rl = wingPt(s * 5.80, 0.02, true, 0.1); rl.x = lerp(rl.x, -0.8, 0.05) - 0.004;
    P_LAND.g.add(ball(0.03, M(0xfdfdf6, { roughness: 0.15, metalness: 0.3, emissive: lin(0xfff4d6), emissiveIntensity: 0.12 }), rl.x, rl.y, rl.z, 14));
    /* Statikableiter: Querruder, Höhenruder, alle am beweglichen Ruder befestigt */
    const wick = (h, p, d) => { h.add(rod(p, p.clone().addScaledVector(d, 0.11), 0.0032, wickM, 6, 0.0016)); };
    [4.55, 5.40].forEach(z => wick(P_AILS.hinges[s], wingPt(s * z, 0.995, true, 0.2), V(-1, -0.06, 0).normalize()));
    wick(P_STAB.hinge, htPt(s * 2.02, 0.6)(0.985, true), V(-1, 0, s * 0.25).normalize()); wick(P_STAB.hinge, htPt(s * 2.065, 0.3)(0.62, true), V(-0.35, 0, s).normalize());
    /* ---------- Gondel: Trennfuge der Haubenhälften und Stoss am Brandschott ---------- */
    const z0 = s * NAC.z;
    [0, PI].forEach(a => P_COWL.g.add(mesh(ribbon(lin01(1.185, 0.03, 16).map(x => { const p = nacPt(x, a, 1.004); p.z += z0; return p; }), YU, 0.005), MAT.seam)));
    const fr = nacRing(0.03, 1.004, z0); fr.push(fr[0].clone()); P_COWL.g.add(mesh(ribbon(fr, XU, 0.006), MAT.seam));
    const dr = lin01(0.25, 0.75, 10).map(t => { const p = nacPt(0.62, t * PI, 1.004); p.z += z0; return p; }); P_COWL.g.add(mesh(ribbon(dr, XU, 0.004), MAT.seam));          // Stoss der oberen Haube
  });

  /* ---------- Trittfläche auf dem rechten Flügel (Einstieg zur vorderen Tür) und Tritt hinter dem Flügel ---------- */
  P_WINGS.g.add(mesh(loft([0.665, 0.85, 1.05, 1.24].map(z => lin01(0.17, 0.705, 12).map(x => wingPt(z, x, true, 1, 0.0022))), { open: true }), MAT.walk));
  (function () {
    const x = -1.80, hw = fusHalf(x, 0.74), top = V(x, 0.74, hw - 0.012), bot = V(x - 0.03, 0.47, hw + 0.05);
    P_FUS.g.add(rod(top, bot, 0.012, MAT.alu, 10), box(0.10, 0.014, 0.17, MAT.alu, bot.x, bot.y - 0.005, bot.z + 0.045), box(0.09, 0.004, 0.16, wickM, bot.x, bot.y + 0.004, bot.z + 0.045));
  })();

  /* ---------- Rückenflosse vor der Seitenflosse, mit dem Einlass der Kabinenbelüftung ---------- */
  (function () {
    const A = [-4.0, fusTop(-4.0) + 0.03], B = [-5.03, 1.95], top = x => A[1] + (B[1] - A[1]) * (A[0] - x) / (A[0] - B[0]);
    const rings = [-4.0, -4.1, -4.3, -4.6, -4.85, -5.03, -5.2].map(x => { const yb = fusTop(x) - 0.03, yt = top(x), ym = lerp(yb, yt, 0.45), t = 0.03; return [V(x, yb, t), V(x, ym, t * 0.8), V(x, yt, 0.005), V(x, yt, -0.005), V(x, ym, -t * 0.8), V(x, yb, -t)]; });
    P_FIN.g.add(mesh(loft(rings, { capA: true, capB: true, solid: true }), MAT.white));
    P_FIN.g.add(box(0.008, 0.04, 0.036, MAT.black, -3.998, fusTop(-4.0) + 0.006, 0));
  })();
  /* Statikableiter am Seitenruder */
  [2.45, 2.85].forEach(y => P_RUD.hinge.add(rod(P_FIN.pt(y)(0.995, true), P_FIN.pt(y)(0.995, true).add(V(-0.11, 0, 0)), 0.0032, wickM, 6, 0.0016)));

  /* ---------- Antennen: Notsender (Peitsche) hinten auf dem Rumpf, Transponder und DME unter dem Rumpf; Verzurröse am Heck ---------- */
  P_ANT.g.add(rod(V(-3.3, fusTop(-3.3) - 0.005, 0.06), V(-3.3, fusTop(-3.3) + 0.012, 0.06), 0.014, wickM, 10), rod(V(-3.3, fusTop(-3.3) + 0.01, 0.06), V(-3.72, fusTop(-3.3) + 0.36, 0.06), 0.003, MAT.steel, 6));
  P_ANT.g.add(box(0.07, 0.06, 0.005, M(0xf1f3f5, { roughness: 0.4 }), -1.25, fusBot(-1.25) - 0.028, -0.12));
  const tr = mesh(new T.TorusGeometry(0.018, 0.004, 8, 18), MAT.steel, -5.55, fusBot(-5.55) - 0.012, 0); P_FUS.g.add(tr);
})();
