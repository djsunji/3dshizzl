// Hypoxie: zwei Luftproben als Würfel (Meereshöhe und gewählte Höhe), Moleküle O₂ (rot) und N₂ (blau), Anzahl nach
// Druck; im zweiten Würfel bei «100 % oxygen» nur O₂. Dazu ein am Boden verschlossener Beutel, der mit der Höhe wächst (Boyle).
const HYP = new T.Group(); HYP.position.set(0, -2000, 0); scene.add(HYP); HYP.visible = false;
const CUBE = 1.6, NSEA = 300;
const BOXES = [];
{
  const glassM = new T.MeshPhysicalMaterial({ color: lin('#e8f1fa'), roughness: 0.05, transparent: true, opacity: 0.1, depthWrite: false, side: T.DoubleSide, clearcoat: 1 });
  const edgeM = new T.LineBasicMaterial({ color: lin('#8aa0c4'), transparent: true, opacity: 0.8 });
  const oM = mStd('#e0364b', { roughness: 0.35, metalness: 0.05 }), nM = mStd('#3d7be0', { roughness: 0.35, metalness: 0.05 });
  const sph = new T.SphereGeometry(0.034, 14, 10);
  for (const x of [-1.25, 1.25]) {
    const g = new T.Group(); g.position.set(x, 0, 0); HYP.add(g);
    const box = new T.Mesh(new T.BoxGeometry(CUBE, CUBE, CUBE), glassM); g.add(box);
    g.add(new T.LineSegments(new T.EdgesGeometry(box.geometry), edgeM));
    // je Molekül zwei Atome
    const o = new T.InstancedMesh(sph, oM, NSEA * 2 + 40), n = new T.InstancedMesh(sph, nM, NSEA * 2);
    for (const im of [o, n]) { im.instanceMatrix.setUsage(T.DynamicDrawUsage); g.add(im); }
    const mol = []; for (let i = 0; i < NSEA + 20; i++) mol.push({ p: V((Math.random() - 0.5) * CUBE * 0.92, (Math.random() - 0.5) * CUBE * 0.92, (Math.random() - 0.5) * CUBE * 0.92), v: V(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(0.25 + Math.random() * 0.3), a: V(Math.random(), Math.random(), Math.random()).normalize(), s: Math.random() * TAU });
    BOXES.push({ g, o, n, mol, nO: 0, nN: 0 });
  }
}
// Beutel (Chips-Packung) aus Meereshöhe, verschlossen
const BAG = new T.Group(); BAG.position.set(3.55, -0.5, 0); HYP.add(BAG);
{
  const g = new T.SphereGeometry(0.3, 32, 20); g.scale(1, 0.62, 0.45);
  BAG.body = mesh(g, new T.MeshPhysicalMaterial({ color: lin('#d6246e'), roughness: 0.25, metalness: 0.5, clearcoat: 0.8 }), BAG, [0, 0.3, 0]);
  BAG.seam = mesh(new T.BoxGeometry(0.62, 0.025, 0.05), mStd('#b81d5c', { roughness: 0.4 }), BAG, [0, 0.3, 0]);
  BAG.ref = new T.LineSegments(new T.EdgesGeometry(new T.SphereGeometry(0.3, 16, 6).scale(1, 0.62, 0.45)), new T.LineBasicMaterial({ color: 0x8aa0c4, transparent: true, opacity: 0.45 }));
  BAG.ref.position.y = 0.3; BAG.add(BAG.ref);
  mesh(new T.CylinderGeometry(0.42, 0.46, 0.06, 40), mStd('#c4cbd3', { metalness: 0.9, roughness: 0.3 }), BAG, [0, -0.03, 0]);
}
// h: Höhe in ft, o2: atmet 100 % Sauerstoff
function placeHyp(dt, h, o2) {
  const ratio = R.pAt(h) / 1013.25;
  BOXES.forEach((B, bi) => {
    const r = bi === 0 ? 1 : ratio, total = Math.round(NSEA * r), pure = bi === 1 && o2;
    const nO = pure ? total : Math.round(total * 0.21), nN = pure ? 0 : total - nO;
    let io = 0, in_ = 0;
    for (let i = 0; i < B.mol.length && i < total; i++) {
      const m = B.mol[i]; m.p.addScaledVector(m.v, dt); const L = CUBE / 2 - 0.05;
      for (const k of ['x', 'y', 'z']) if (Math.abs(m.p[k]) > L) { m.p[k] = Math.sign(m.p[k]) * L; m.v[k] *= -1; }
      m.s += dt * 2; const ax = V(Math.cos(m.s), Math.sin(m.s * 0.7), Math.sin(m.s)).normalize().multiplyScalar(0.032);
      const isO = i < nO, im = isO ? B.o : B.n;
      for (const sg of [1, -1]) { _v.copy(m.p).addScaledVector(ax, sg); _sc.set(1, 1, 1); _m4.compose(_v, _q.identity(), _sc); im.setMatrixAt(isO ? io++ : in_++, _m4); }
    }
    B.o.count = io; B.n.count = in_; B.o.instanceMatrix.needsUpdate = B.n.instanceMatrix.needsUpdate = true;
    B.nO = nO; B.nN = nN;
  });
  const x = R.gasX(h), s = Math.cbrt(x);
  BAG.body.scale.set(Math.min(s, 1.9), Math.min(s, 1.9), Math.min(Math.pow(x, 0.5), 2.4)); BAG.body.position.y = 0.3 * Math.min(s, 1.9);
  BAG.seam.scale.x = Math.min(s, 1.9); BAG.seam.position.y = BAG.body.position.y;
}
