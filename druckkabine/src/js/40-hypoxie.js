// Hypoxie: zwei Luftproben in Glaszylindern auf Sockeln (Meereshöhe und gewählte Höhe), Moleküle O₂ (rot) und N₂ (blau),
// Anzahl nach Druck; im zweiten Zylinder bei «100 % oxygen» nur O₂. Daneben eine am Boden verschlossene Chips-Packung,
// die sich mit der Höhe aufbläht (Boyle). Alles auf einer runden Bühne.
const HYP = new T.Group(); HYP.position.set(0, -2000, 0); scene.add(HYP); HYP.visible = false;
const JR = 0.78, JH = 1.5, NSEA = 300;        // Zylinder: Radius, Höhe; Moleküle auf Meereshöhe
const BOXES = [];
// Bühne: runde Scheibe mit weichem Rand, Sockel
const STAGE = (function () {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.62, 'rgba(255,255,255,0.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const tex = new T.CanvasTexture(c);
  const floor = new T.Mesh(new T.CircleGeometry(7.5, 64), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, color: 0xffffff }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(1.2, -1.07, 0); floor.renderOrder = -1; HYP.add(floor);
  const ped = mStd('#eef2f6', { roughness: 0.35 }), rim = mStd('#c3ccd6', { metalness: 0.8, roughness: 0.25 });
  for (const x of [-1.25, 1.25, 3.55]) {
    mesh(new T.CylinderGeometry(x > 3 ? 0.62 : 0.95, x > 3 ? 0.66 : 1.0, 0.24, 64), ped, HYP, [x, -0.95, 0]);
    mesh(new T.TorusGeometry(x > 3 ? 0.62 : 0.95, 0.012, 8, 64), rim, HYP, [x, -0.83, 0], [Math.PI / 2, 0, 0]);
  }
  return { floor };
})();
{
  const glassM = new T.MeshPhysicalMaterial({ color: lin('#eaf3ff'), roughness: 0.04, transparent: true, opacity: 0.13, depthWrite: false, side: T.DoubleSide, clearcoat: 1, clearcoatRoughness: 0.05 });
  const shineM = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false });
  const capM = mStd('#9aa6b2', { metalness: 0.85, roughness: 0.28 });
  const oM = mStd('#e5384f', { roughness: 0.22, metalness: 0.05 }), nM = mStd('#3b78e0', { roughness: 0.22, metalness: 0.05 });
  const sph = new T.SphereGeometry(0.036, 16, 12);
  for (const x of [-1.25, 1.25]) {
    const g = new T.Group(); g.position.set(x, 0, 0); HYP.add(g);
    mesh(new T.CylinderGeometry(JR, JR, JH, 64, 1, true), glassM, g);
    // Lichtkante auf dem Glas
    mesh(new T.CylinderGeometry(JR * 1.002, JR * 1.002, JH * 0.92, 24, 1, true, -0.95, 0.09), shineM, g);
    mesh(new T.CylinderGeometry(JR * 1.002, JR * 1.002, JH * 0.8, 24, 1, true, -0.72, 0.03), shineM, g);
    mesh(new T.CylinderGeometry(JR + 0.035, JR + 0.035, 0.09, 64), capM, g, [0, JH / 2 + 0.04, 0]);
    mesh(new T.CylinderGeometry(JR + 0.035, JR + 0.035, 0.07, 64), capM, g, [0, -JH / 2 - 0.03, 0]);
    const o = new T.InstancedMesh(sph, oM, NSEA * 2 + 40), n = new T.InstancedMesh(sph, nM, NSEA * 2);
    for (const im of [o, n]) { im.instanceMatrix.setUsage(T.DynamicDrawUsage); g.add(im); }
    const mol = [];
    for (let i = 0; i < NSEA + 20; i++) {
      const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * (JR - 0.07);
      mol.push({ p: V(Math.cos(a) * r, (Math.random() - 0.5) * (JH - 0.12), Math.sin(a) * r), v: V(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(0.25 + Math.random() * 0.3), s: Math.random() * TAU });
    }
    BOXES.push({ g, o, n, mol, nO: 0, nN: 0 });
  }
}
// Chips-Packung: Kissenform aus einem fein unterteilten Kasten, oben und unten flach verschweisst, Aufdruck aus Canvas
const BAG = new T.Group(); BAG.position.set(3.55, -0.83, 0); HYP.add(BAG);
{
  const W = 0.62, H = 0.86, g = new T.BoxGeometry(W, H, 0.02, 28, 36, 1);
  const base = g.attributes.position.array.slice(); BAG.base = base; BAG.geo = g; BAG.W = W; BAG.H = H;
  const c = document.createElement('canvas'); c.width = 256; c.height = 360; const x = c.getContext('2d');
  const bg = x.createLinearGradient(0, 0, 0, 360); bg.addColorStop(0, '#f2b705'); bg.addColorStop(1, '#e07a10'); x.fillStyle = bg; x.fillRect(0, 0, 256, 360);
  x.fillStyle = '#c2410c'; for (let i = 0; i < 12; i++) x.fillRect(0, 18 + i * 2.6, 256, 1); for (let i = 0; i < 12; i++) x.fillRect(0, 312 + i * 2.6, 256, 1);
  x.fillStyle = '#fff8e6'; x.beginPath(); x.ellipse(128, 168, 92, 64, -0.08, 0, TAU); x.fill();
  x.fillStyle = '#b4232a'; x.font = '800 40px Inter, sans-serif'; x.textAlign = 'center'; x.fillText('SNACK', 128, 160);
  x.font = '600 20px Inter, sans-serif'; x.fillStyle = '#7c2d12'; x.fillText('sealed at sea level', 128, 192);
  x.fillStyle = '#ffd25a'; for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(70 + i * 30, 262 + (i % 2) * 10, 16, 10, i, 0, TAU); x.fill(); }
  const tex = new T.CanvasTexture(c); tex.encoding = T.sRGBEncoding;
  BAG.body = mesh(g, new T.MeshPhysicalMaterial({ map: tex, roughness: 0.32, metalness: 0.35, clearcoat: 0.9, clearcoatRoughness: 0.2 }), BAG, [0, H / 2 + 0.02, 0]);
}
function shapeBag(k) {
  const a = BAG.geo.attributes.position, b = BAG.base, W = BAG.W, H = BAG.H;
  for (let i = 0; i < a.count; i++) {
    const x = b[i * 3], y = b[i * 3 + 1], z = b[i * 3 + 2], u = Math.abs(x) / (W / 2), v = Math.abs(y) / (H / 2);
    const seam = v > 0.88 ? 0 : 1;                                   // verschweisster Rand oben und unten
    const puff = seam * Math.sqrt(Math.max(0, 1 - u * u)) * Math.sqrt(Math.max(0, 1 - Math.pow(v / 0.88, 2)));
    const pinch = 1 - 0.12 * k * puff;                                // aufgeblasen: Seiten ziehen sich etwas ein
    const wr = 0.012 * Math.sin(y * 40) * (1 - k) * seam;             // schlaff: leichte Falten
    a.setXYZ(i, x * (v > 0.88 ? 1 : pinch), y, Math.sign(z) * (0.01 + puff * (0.05 + 0.2 * k)) + wr);
  }
  a.needsUpdate = true; BAG.geo.computeVertexNormals();
}
shapeBag(0);
// h: Höhe in ft, o2: atmet 100 % Sauerstoff
let bagK = -1;
function placeHyp(dt, h, o2) {
  const ratio = R.pAt(h) / 1013.25;
  BOXES.forEach((B, bi) => {
    const r = bi === 0 ? 1 : ratio, total = Math.round(NSEA * r), pure = bi === 1 && o2;
    const nO = pure ? total : Math.round(total * 0.21), nN = pure ? 0 : total - nO;
    let io = 0, in_ = 0; const Lr = JR - 0.06, Ly = JH / 2 - 0.06;
    for (let i = 0; i < B.mol.length && i < total; i++) {
      const m = B.mol[i]; m.p.addScaledVector(m.v, dt);
      if (Math.abs(m.p.y) > Ly) { m.p.y = Math.sign(m.p.y) * Ly; m.v.y *= -1; }
      const rr = Math.hypot(m.p.x, m.p.z);
      if (rr > Lr) { const nx = m.p.x / rr, nz = m.p.z / rr, d = m.v.x * nx + m.v.z * nz; m.v.x -= 2 * d * nx; m.v.z -= 2 * d * nz; m.p.x = nx * Lr; m.p.z = nz * Lr; }
      m.s += dt * 2; const ax = V(Math.cos(m.s), Math.sin(m.s * 0.7), Math.sin(m.s)).normalize().multiplyScalar(0.033);
      const isO = i < nO, im = isO ? B.o : B.n;
      for (const sg of [1, -1]) { _v.copy(m.p).addScaledVector(ax, sg); _sc.set(1, 1, 1); _m4.compose(_v, _q.identity(), _sc); im.setMatrixAt(isO ? io++ : in_++, _m4); }
    }
    B.o.count = io; B.n.count = in_; B.o.instanceMatrix.needsUpdate = B.n.instanceMatrix.needsUpdate = true;
    B.nO = nO; B.nN = nN;
  });
  // Packung: k 0 (Meereshöhe, schlaff) … 1 (prall); darüber wird sie noch etwas grösser
  const x = R.gasX(h), k = clamp((x - 1) / 1.2, 0, 1), s = 1 + clamp((x - 2.2) * 0.08, 0, 0.12);
  if (Math.abs(k - bagK) > 0.004) { bagK = k; shapeBag(k); }
  BAG.body.scale.set(s, s, s); BAG.body.position.y = BAG.H / 2 * s + 0.02;
  STAGE.floor.material.color.set(isDark() ? '#1a2a44' : '#ffffff');
}
