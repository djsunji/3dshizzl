// Prüftisch: fünf Stäbe für die fünf Beanspruchungen, Zugversuch und Wechsellast am einzelnen Stab; Werkstoffe.
const BEN = group(scene), MAT = group(scene);
const BARS = [], BH = 1.5, BW = 0.17, BY = 1.12;
{
  const gc = canvasTex(256, 1024), g = gc.g; g.fillStyle = '#d9dee4'; g.fillRect(0, 0, 256, 1024); g.strokeStyle = '#3b4756'; g.lineWidth = 5; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 1024); g.stroke(); } for (let i = 0; i <= 16; i++) { g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); }
  const flex = `
    float v = clamp((p.y - uB0.y) / 1.5, 0.0, 1.0); vec2 q = p.xz - uB0.xz; float y = v * 1.5, A = uAmp; h.z = 0.8;
    if (uTy < 0.5) { float nk = 1.0 - uNk * exp(-pow((v - 0.5) / 0.10, 2.0)); q *= (1.0 - 0.10 * A) * nk; y *= 1.0 + 0.22 * A; h.x = uSig / max(nk, 0.4); if (uBr > 0.5) y += v > 0.5 ? 0.09 : 0.0; }
    else if (uTy < 1.5) { q *= 1.0 + 0.10 * A + 0.14 * A * sin(3.14159 * v); y *= 1.0 - 0.18 * A; h.x = -A; }
    else if (uTy < 2.5) { q.x += 0.42 * A * v; h.y = A; }
    else if (uTy < 3.5) { h.x = -q.x / 0.17 * A * (1.0 - 0.75 * v); float a = 0.75 * A * v; float cx = 0.55 * A * v * v; y -= 0.13 * A * A * v * v; y -= q.x * sin(a); q.x = cx + q.x * cos(a); }
    else { float a = 1.25 * A * v; q = mat2(cos(a), sin(a), -sin(a), cos(a)) * q; h.y = A * clamp(length(q) / 0.17, 0.0, 1.0); }
    p = vec3(uB0.x + q.x, uB0.y + y, uB0.z + q.y);`;
  const NAMES = ['Tension', 'Compression', 'Shear', 'Bending', 'Torsion'];
  const steel = mStd('#39424d', { metalness: 0.7, roughness: 0.4 }), blue = mStd('#2f5fa8', { roughness: 0.45, metalness: 0.3 });
  const table = mesh(new T.BoxGeometry(7.6, 0.14, 1.3), blue, BEN, [0, 0.86, 0]); table.castShadow = table.receiveShadow = true;
  for (const x of [-3.5, 0, 3.5]) mesh(new T.BoxGeometry(0.2, 0.8, 1.1), steel, BEN, [x, 0.4, 0]).castShadow = true;
  NAMES.forEach((n, i) => {
    const x = -2.9 + i * 1.45, u = { uB0: { value: V(x, BY, 0) }, uTy: { value: i }, uAmp: { value: 0 }, uSig: { value: 0 }, uNk: { value: 0 }, uBr: { value: 0 } }, gr = group(BEN);
    const geo = i === 4 ? new T.CylinderGeometry(BW * 0.95, BW * 0.95, BH, 48, 60) : new T.BoxGeometry(BW * 2, BH, BW * 2, 10, 60, 10); geo.translate(x, BY + BH / 2, 0);
    const mat = patch(new T.MeshStandardMaterial({ map: gc.t, roughness: 0.5, metalness: 0.1, side: T.DoubleSide }), { key: 'bar', u, vdecl: 'uniform vec3 uB0; uniform float uTy, uAmp, uSig, uNk, uBr;', flex, uv: true, fdecl: 'uniform float uBr;', frag: 'if (uBr > 0.5) { float e = vS.y - 0.5 + 0.012 * sin(vS.x * 40.0) + 0.006 * sin(vS.x * 97.0); if (abs(e) < 0.018) discard; }' });
    // Linien statt Bild einfärben: das Gitter bleibt unter der Farbe sichtbar
    const b = mesh(geo, mat, gr); b.castShadow = true; b.frustumCulled = false;
    const base = mesh(new T.BoxGeometry(0.56, 0.2, 0.56), steel, gr, [x, 1.02, 0]); base.castShadow = true;
    const jaw = group(gr); mesh(new T.BoxGeometry(0.5, 0.14, 0.5), steel, jaw, [0, 0.07, 0]).castShadow = true;
    const ar = [0, 1].map(() => { const a = arrow(['#d62828', '#1d6fe0', '#7c3aed', '#e8590c', '#7c3aed'][i], 0.03); gr.add(a); return a; });
    const ring = i === 4 ? mesh(new T.TorusGeometry(0.42, 0.022, 10, 40, 4.6), ar[0].userData.mat, jaw, [0, 0.32, 0], [Math.PI / 2, 0, 0]) : null; if (ring) { const tip = mesh(new T.ConeGeometry(0.065, 0.16, 16), ar[0].userData.mat, ring, [Math.cos(4.6) * 0.42, Math.sin(4.6) * 0.42, 0]); tip.rotation.z = 4.6; }
    BARS.push({ i, n, x, u, gr, jaw, ar, b, home: x });
  });
}
const SNX = { al: 0, st: 0 };
function placeBench(dt) {
  const one = S.bench !== 'all'; HEAT.value = S.heat ? 1 : 0;
  BARS.forEach(o => { o.gr.visible = !one || o.i === 0; o.gr.position.x = one ? -o.x : 0; o.u.uB0.value.x = one ? 0 : o.x; });
  BEN.children.forEach(c => { if (c.isMesh) c.visible = true; });
  const w = S.play && !one ? 0.55 - 0.45 * Math.cos(simT * 1.6) : 1;
  for (const o of BARS) {
    let A = w, sig = w, nk = 0, br = 0;
    if (o.i === 0 && S.bench === 'pull') { const e = S.eps, s = R.sigma(e); A = 0.04 * Math.min(1, e / 0.47) + e / 18; sig = s / R.ST.sy * 0.95; nk = e > R.ST.eu ? 0.42 * smooth(e, R.ST.eu, R.ST.ef) : 0; br = e >= R.ST.ef ? 1 : 0; if (br) { sig = 0; nk = 0.42; } }
    if (o.i === 0 && S.bench === 'fat') { const n = snNow(), nf = R.snN(S.sn, S.mat); br = n >= nf ? 1 : 0; const c = br ? 0 : S.play && S.u < 1 ? 0.5 - 0.5 * Math.cos(simT * 14) : 1; A = 0.35 * c * S.sn / R.MATS[S.mat].ult; sig = br ? 0 : c * S.sn / R.MATS[S.mat].ult * 1.1; }
    Object.assign(o, { A, br }); o.u.uAmp.value = A; o.u.uSig.value = sig; o.u.uNk.value = nk; o.u.uBr.value = br;
    const x = o.u.uB0.value.x - (one ? -o.x : 0), j = o.jaw; j.position.set(x, BY + BH, 0); j.rotation.set(0, 0, 0);
    const on = S.arrows; o.ar.forEach(a => { a.visible = false; });
    if (o.i === 0) { j.position.y = BY + BH * (1 + 0.22 * A) + (br ? 0.09 : 0); if (on && !br) o.ar[0].set(V(x, j.position.y + 0.15, 0), up, 0.12 + 0.5 * (one ? sig : A)); }
    if (o.i === 1) { j.position.y = BY + BH * (1 - 0.18 * A); if (on) o.ar[0].set(V(x, j.position.y + 0.3 + 0.5 * A, 0), dn, 0.12 + 0.5 * A); }
    if (o.i === 2) { j.position.x = x + 0.42 * A; if (on) { o.ar[0].set(V(j.position.x + 0.27, j.position.y + 0.07, 0), V(1, 0, 0), 0.1 + 0.3 * A); o.ar[1].set(V(x - 0.3, BY - 0.08, 0), V(-1, 0, 0), 0.1 + 0.3 * A); } }
    if (o.i === 3) { const a = 0.75 * A; j.position.set(x + 0.55 * A, BY + BH - 0.13 * A * A, 0); j.rotation.z = -a; if (on) o.ar[0].set(V(j.position.x + 0.32, j.position.y + 0.0, 0), V(1, 0, 0), 0.1 + 0.3 * A); }
    if (o.i === 4) { j.rotation.y = -1.25 * A; j.children.forEach(c => { if (c.geometry.type === 'TorusGeometry') c.visible = on; }); }
  }
}
// Wechsellast: der Regler läuft logarithmisch von 100 bis 100 Millionen Lastwechsel
const snNow = () => Math.pow(10, 2 + 6 * S.u);

/* ---------- Werkstoffe: Aluminium, Faserverbund (aufgefächert), Wabensandwich ---------- */
{
  const blue = mStd('#2f5fa8', { roughness: 0.45, metalness: 0.3 }), steel = mStd('#39424d', { metalness: 0.7, roughness: 0.4 });
  const tb = mesh(new T.BoxGeometry(7, 0.14, 2), blue, MAT, [0, 0.86, 0]); tb.castShadow = tb.receiveShadow = true; for (const x of [-3, 0, 3]) mesh(new T.BoxGeometry(0.2, 0.8, 1.6), steel, MAT, [x, 0.4, 0]).castShadow = true;
  // Aluminium: Blech mit Stringer und Korrosion in einer Ecke
  const ac = canvasTex(512, 512), ag = ac.g; ag.fillStyle = '#c3c9cf'; ag.fillRect(0, 0, 512, 512); for (let i = 0; i < 900; i++) { ag.fillStyle = `rgba(255,255,255,${0.05 + rnd() * 0.07})`; ag.fillRect(0, rnd() * 512, 512, 1); }
  for (let i = 0; i < 900; i++) { const r = Math.pow(rnd(), 1.5) * 190, a = rnd() * Math.PI / 2; ag.fillStyle = rnd() < 0.7 ? 'rgba(236,238,232,.55)' : 'rgba(110,82,52,.5)'; ag.beginPath(); ag.arc(512 - Math.cos(a) * r, 512 - Math.sin(a) * r, 2 + rnd() * 7, 0, TAU); ag.fill(); }
  const al = group(MAT, [-2.35, 1.35, 0]); al.rotation.x = 0.42; mesh(new T.BoxGeometry(1.5, 0.03, 1.2), new T.MeshStandardMaterial({ map: ac.t, metalness: 0.55, roughness: 0.4 }), al).castShadow = true;
  for (const z of [-0.35, 0.35]) mesh(mergeG([boxG(1.5, 0.02, 0.14, 0, -0.03, z), boxG(1.5, 0.14, 0.02, 0, -0.09, z)]), mStd('#9fa84e'), al).castShadow = true;
  // Faserverbund: acht Lagen mit Faserrichtung, 0/+45/−45/90 und gespiegelt
  const plyT = ang => { const c = canvasTex(256, 256), g = c.g; g.fillStyle = '#20242a'; g.fillRect(0, 0, 256, 256); g.translate(128, 128); g.rotate(ang * DEG); for (let i = -200; i < 200; i += 5) { g.fillStyle = `rgba(${150 + rnd() * 60 | 0},${160 + rnd() * 60 | 0},${175 + rnd() * 60 | 0},.55)`; g.fillRect(-200, i, 400, 1.6); } c.t.needsUpdate = true; return c.t; };
  const PL = [0, 45, -45, 90, 90, -45, 45, 0], cf = group(MAT, [0, 1.08, 0]); MAT.userData.ply = [];
  PL.forEach((a, i) => { const w = 1.5 - i * 0.16, m = mesh(new T.BoxGeometry(w, 0.022, 1.2), new T.MeshStandardMaterial({ map: plyT(a), roughness: 0.35, metalness: 0.2 }), cf, [-0.75 + w / 2, i * 0.11, 0]); m.castShadow = true; MAT.userData.ply.push(m); });
  // Wabensandwich
  const hs = group(MAT, [2.35, 1.12, 0]), r = 0.06, cells = [], sh = new T.Shape(), ho = new T.Path(); for (let k = 0; k <= 6; k++) { const a = k / 6 * TAU + Math.PI / 6; k ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); } for (let k = 6; k >= 0; k--) { const a = k / 6 * TAU + Math.PI / 6; k < 6 ? ho.lineTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9) : ho.moveTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9); } sh.holes.push(ho);
  const hg = new T.ExtrudeGeometry(sh, { depth: 0.22, bevelEnabled: false }); hg.rotateX(-Math.PI / 2); for (let j = 0; j < 13; j++) for (let i = 0; i < 14; i++) cells.push([(i - 6.75 + (j % 2) * 0.5) * r * 1.732, (j - 6) * r * 1.5]);
  const im = new T.InstancedMesh(hg, mStd('#d9b463', { roughness: 0.6, metalness: 0.2, side: T.DoubleSide }), cells.length), m4 = new T.Matrix4(); cells.forEach((c, i) => { m4.makeTranslation(c[0], 0.03, c[1]); im.setMatrixAt(i, m4); }); im.castShadow = true; hs.add(im);
  mesh(new T.BoxGeometry(1.5, 0.03, 1.2), M.dark, hs, [0, 0.012, 0]).castShadow = true; const tp = group(hs, [-0.75, 0.27, 0]); tp.rotation.z = 0.5; mesh(new T.BoxGeometry(1.5, 0.03, 1.2), M.dark, tp, [0.75, 0, 0]).castShadow = true;
}
