// Teil «film»: Blick wie durchs Mikroskop. Kugel (oben) und Laufbahn (unten) mit ihrer Rauheit, dazwischen der Ölfilm. Höhe 1/1000 mm = 0,62 Einheiten.
function makeFilm(parent) {
  const g = group(parent), U = { g, x: 0 }, NX = 170, NZ = 34, W = 13, DZ = 5, K = 0.62, z1 = 1.6, tab = new Float32Array(256 * 256), r = rng(41); for (let i = 0; i < tab.length; i++) tab[i] = r();
  const t2 = (x, z) => { x = ((x % 256) + 256) % 256; z = ((z % 256) + 256) % 256; const i = x | 0, k = z | 0, u = x - i, v = z - k, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), i1 = (i + 1) & 255, k1 = (k + 1) & 255; return lerp(lerp(tab[k * 256 + i], tab[k * 256 + i1], a), lerp(tab[k1 * 256 + i], tab[k1 * 256 + i1], a), b); }, rough = (x, z) => (t2(x * 1.7, z * 1.7) * 0.55 + t2(x * 4.1 + 9, z * 4.1) * 0.3 + t2(x * 9 + 3, z * 9) * 0.15 - 0.5) * 0.5;
  const mat = c => mStd(c, { metalness: 0.92, roughness: 0.34, side: T.DoubleSide }), mL = mat('#a4aeb9'), mU = mat('#c6ced6'), cutM = new T.MeshStandardMaterial(CUTC); look(cutM, 'cutf', BRUSH, '');
  const sheet = m => { const G = new T.PlaneGeometry(W, DZ, NX, NZ); G.rotateX(-Math.PI / 2); G.translate(0, 0, z1 - DZ / 2); const q = mesh(G, m, g); q.frustumCulled = false; q.receiveShadow = true; return q; };
  const strip = m => { const G = new T.BufferGeometry(), n = NX + 1; G.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 6), 3)); G.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * 6).fill(0).map((_, i) => i % 3 === 2 ? 1 : 0), 3)); const ix = []; for (let i = 0; i < NX; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); G.setIndex(ix); const q = mesh(G, m, g); q.frustumCulled = false; return q; };
  const lo = sheet(mL), up = sheet(mU), cl = strip(cutM), cu = strip(cutM), oilM = new T.MeshBasicMaterial({ color: lin('#f0a51e'), transparent: true, opacity: 0.78, side: T.DoubleSide, depthWrite: false }), co = strip(oilM), top = sheet(oilM); top.visible = false;
  const D = dots(g, 260, 0.1), PT = [], rr = rng(8); for (let i = 0; i < 260; i++) PT.push({ x: (rr() - 0.5) * W, u: 0.12 + rr() * 0.76, z: z1 + 0.03, k: 0.7 + rr() * 0.6 }); const oc = lin('#fff0b8'), hc = lin('#ff5a1a'); U.gap = 1.15; const SP = dots(g, 90, 0.14), HOT = [];
  const yU = (x, h) => h * K + x * x / 34;
  U.upd = (s, dt) => {
    const h = R.film(s.ot, s.n), v = s.n / 100 * 2.2; U.gap += (Math.min(h, 4.6) - U.gap) * (dt > 0.001 ? 1 - Math.exp(-dt * 5) : 1); U.x -= dt * v; const H = U.gap, bot = -2.4, tp = 4.2, pl = lo.geometry.attributes.position, pu = up.geometry.attributes.position; HOT.length = 0;
    for (let i = 0; i < pl.count; i++) { const x = pl.getX(i), z = pl.getZ(i), a = rough(x + U.x, z), b = yU(x, H) + 0.18 + rough(x + U.x + 77, z + 50) * 0.8; pl.setY(i, Math.min(a, b)); pu.setY(i, Math.max(a, b)); }
    for (const q of [lo, up]) { q.geometry.attributes.position.needsUpdate = true; q.geometry.computeVertexNormals(); }
    const A = cl.geometry.attributes.position, B = cu.geometry.attributes.position, C = co.geometry.attributes.position; for (let i = 0; i <= NX; i++) { const x = (i / NX - 0.5) * W, a = rough(x + U.x, z1), b = yU(x, H) + 0.18 + rough(x + U.x + 77, z1 + 50) * 0.8, y0 = Math.min(a, b), y1 = Math.max(a, b); A.setXYZ(i * 2, x, bot, z1); A.setXYZ(i * 2 + 1, x, y0, z1); B.setXYZ(i * 2, x, y1, z1); B.setXYZ(i * 2 + 1, x, tp, z1); C.setXYZ(i * 2, x, y0, z1 + 0.01); C.setXYZ(i * 2 + 1, x, y1, z1 + 0.01); if (b - a < 0.06) HOT.push([x, y0]); }
    A.needsUpdate = B.needsUpdate = C.needsUpdate = true; U.hot = HOT.length;
    PT.forEach((p, i) => { p.x += dt * v * p.k; if (p.x > W / 2) p.x -= W; const a = rough(p.x + U.x, z1), b = yU(p.x, H) + 0.18 + rough(p.x + U.x + 77, z1 + 50) * 0.8; D.put(i, p.x, lerp(a, b, p.u), p.z, oc, b - a > 0.12 ? 0.75 : 0, 0.8); }); D.done();
    for (let i = 0; i < 90; i++) { const q = HOT.length && i < HOT.length * 3 ? HOT[(i * 7) % HOT.length] : null; if (q) SP.put(i, q[0] + (Math.random() - 0.5) * 0.15, q[1] + (Math.random() - 0.3) * 0.12, z1 + 0.05, hc, 0.9, 1 + Math.random()); else SP.put(i, 0, -99, 0, hc, 0, 1); } SP.done();
  };
  return U;
}
