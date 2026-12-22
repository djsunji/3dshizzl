// Pazifik: Santiago de Chile – Osterinsel. Küste aus den Umrissen des Navigationsglobus, Anden und Insel gerechnet (Insel stark vergrössert).
const ISLG = new T.Group(); ISLG.visible = false; scene.add(ISLG);
const IW = MW, IH = MH, noise = (() => { const h = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }, n = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i, 0, 1), v = smooth(y - j, 0, 1); return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), v); }; return (x, y, o) => { let s = 0, a = 0.5; for (let k = 0; k < (o || 4); k++) { s += a * n(x, y); x *= 2.03; y *= 2.03; a *= 0.5; } return s; }; })();
function decodeLand(s) {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', TB = new Uint8Array(128); for (let i = 0; i < 64; i++) TB[A.charCodeAt(i)] = i;
  let i = 0, x = 0, y = 0; const rings = [], num = () => { let r = 0, sh = 0, b; do { b = TB[s.charCodeAt(i++) & 127]; r |= (b & 31) << sh; sh += 5; } while (b & 32 && i < s.length); return r; }, zz = () => { const v = num(); return v & 1 ? -((v + 1) >> 1) : v >> 1; };
  while (i < s.length) { const n = num(), r = []; for (let k = 0; k < n; k++) { x += zz(); y += zz(); r.push([x / 50, y / 50]); } if (r.length > 2) rings.push(r); } return rings;
}
const ilon = x => (x - OX - MCX) / IKX + ILON, ilat = z => ILAT - (z - MCZ) / IK, islMat = new T.MeshStandardMaterial({ roughness: 0.92, metalness: 0 });
{
  const W = 1536, H = Math.round(W * IH / IW), x0 = OX + MCX - IW / 2, z0 = MCZ - IH / 2, px = lo => (ix(lo) - x0) / IW * W, pz = la => (iz(la) - z0) / IH * H;
  const mask = b => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; if (b) g.filter = `blur(${b}px)`; g.beginPath(); decodeLand(window.LAND || '').forEach(r => { r.forEach((p, i) => i ? g.lineTo(px(p[0]), pz(p[1])) : g.moveTo(px(p[0]), pz(p[1]))); g.closePath(); }); g.fill(); return g.getImageData(0, 0, W, H).data; };
  const m0 = mask(1), m1 = mask(16), m2 = mask(46), t = canvasTex(W, H), d = t.g.createImageData(W, H), hgt = new Float32Array(W * H), c = [0, 0, 0], mixc = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i, l = m0[k * 4] / 255, s = m1[k * 4] / 255, w = m2[k * 4] / 255, la = ilat(z0 + j / H * IH), n = noise(i * 0.02, j * 0.02, 5), n2 = noise(i * 0.09 + 9, j * 0.09, 3); let q;
    const sea = mixc(mixc([24, 58, 104], [34, 78, 124], n), [58, 138, 160], clamp(s * 1.5 + w * 0.35, 0, 0.8));
    const ridge = smooth(w, 0.5, 0.78) * (1 - smooth(w, 0.93, 1.0) * 0.6), h = l * (0.05 + 0.5 * ridge * (0.45 + 1.1 * Math.abs(n2 - 0.45) + 0.4 * n)); hgt[k] = h;
    let land = mixc([176, 146, 104], [92, 116, 66], smooth(-la, 30, 37)); land = mixc(land, [126, 104, 84], ridge * 0.7); land = mixc(land, [240, 243, 247], smooth(h, 0.4 - smooth(-la, 27, 40) * 0.12, 0.52)); land = land.map(v => v * (0.86 + 0.28 * n2));
    q = mixc(sea, land, l); d.data[k * 4] = q[0]; d.data[k * 4 + 1] = q[1]; d.data[k * 4 + 2] = q[2]; d.data[k * 4 + 3] = 255;
  }
  t.g.putImageData(d, 0, 0); t.t.needsUpdate = true; islMat.map = t.t;
  const g = new T.PlaneGeometry(IW, IH, 420, 300).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = clamp((p.getX(i) / IW + 0.5) * W, 0, W - 1) | 0, v = clamp((p.getZ(i) / IH + 0.5) * H, 0, H - 1) | 0; p.setY(i, hgt[v * W + u]); } g.computeVertexNormals();
  const m = new T.Mesh(g, islMat); m.position.set(OX + MCX, 0, MCZ); m.receiveShadow = true; ISLG.add(m);
}
plateFor(ISLG, IW, IH, OX + MCX, MCZ);
themeHooks.push(d => islMat.color.copy(lin(d ? '#7f8ba6' : '#ffffff')));
const I3 = (lat, lon, fl) => V(ix(lon), YFL(fl), iz(lat)), ISLP = I3(AD.SCIP[0], AD.SCIP[1], 0);
// Rapa Nui: Dreieck mit drei Vulkanen, Brandung am Ufer
{
  const K = 0.6, cones = [[-0.62, 0.42, 0.34, 0.2], [0.72, 0.05, 0.3, 0.2], [0.02, -0.38, 0.46, 0.27]], tri = [[-0.95, 0.62], [1.02, 0.12], [0.02, -0.72]];
  const inside = (x, z) => { let m = 9; for (let i = 0; i < 3; i++) { const a = tri[i], b = tri[(i + 1) % 3], e = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(e[0], e[1]); m = Math.min(m, (e[1] * (x - a[0]) - e[0] * (z - a[1])) / L); } return m; }, sg = inside(0, 0) > 0 ? 1 : -1;
  const N = 130, g = new T.PlaneGeometry(2.9, 2.4, N, N).rotateX(-Math.PI / 2), p = g.attributes.position, col = new Float32Array(p.count * 4);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), n = noise(x * 5 + 7, z * 5 + 3, 4) - 0.45, e = inside(x, z) * sg + n * 0.16 + 0.04, l = smooth(e, 0, 0.05); let h = l * (0.05 + 0.05 * smooth(e, 0.03, 0.3) + n * 0.03), cr = 0;
    cones.forEach(c => { const r = Math.hypot(x - c[0], z - c[1]), q = Math.max(0, 1 - r / c[2]); h += l * c[3] * q * 0.8 * (1 + n * 0.5); const k = smooth(0.085 - r, 0, 0.05); h -= l * c[3] * k * 0.42; cr = Math.max(cr, k); });
    p.setY(i, h * 0.9 - (1 - l) * 0.012 + 0.01); const gr = [lerp(0.2, 0.4, noise(x * 9, z * 9, 3)), 0.36, 0.16], rock = smooth(h, 0.02, 0.05), foam = smooth(e, -0.09, -0.02) * (1 - l);
    const c = foam > 0.02 ? [0.8, 0.92, 0.95] : [lerp(0.36, gr[0], rock), lerp(0.3, gr[1], rock), lerp(0.22, gr[2], rock)].map((v, j) => lerp(v, [0.12, 0.2, 0.2][j], cr)); { const f = foam > 0.02 ? 1 : 0.42; c.forEach((v, j) => { c[j] = v * f; }); } col.set([c[0], c[1], c[2], Math.max(l, foam * 0.75)], i * 4);
  }
  g.setAttribute('color', new T.BufferAttribute(col, 4)); g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, transparent: true, roughness: 0.95, metalness: 0 })); m.scale.setScalar(K); m.position.copy(ISLP).add(V(0.36, 0.012, -0.24)); m.renderOrder = 1; m.receiveShadow = true; m.castShadow = true; ISLG.add(m);
}
const PINI = { SCEL: pin(ISLG, I3(AD.SCEL[0], AD.SCEL[1], 0), 0.1, '#2f7de1'), SCIP: pin(ISLG, ISLP, 0.05, '#2f7de1') };
label('ap', 'Santiago de Chile', '#2f7de1', PINI.SCEL.top, () => S.scene === 'isl', 2); label('ap', 'Easter Island', '#2f7de1', PINI.SCIP.top, () => S.scene === 'isl', 1);
{ const pts = [], F0 = flyIsland(B787.wind, false); for (let d = 0; d <= DI; d += DI / 80) { const q = posAt('isl', d), s = d <= B787.clD ? F0.seg[1] : d <= DI - B787.deD ? F0.seg[2] : F0.seg[3], fl = atI(F0, s.t0 + (s.t1 - s.t0) * clamp((d - s.d0) / (s.d1 - s.d0), 0.0001, 1)).fl; pts.push(I3(q[0], q[1], Math.max(8, fl))); } PATH.isl = makePath(ISLG, pts, LAY.trip[1], () => 0); }
makeHold('two', ISLG, ISLP.clone().add(V(0.5, YFL(70), 0.1)), Math.PI + 0.2, LAY.add[1], 1.25); makeHold('isf', ISLG, ISLP.clone().add(V(0.5, YFL(36), 0.1)), Math.PI + 0.2, LAY.frf[1], 1.25);
/* ---------- PNR ---------- */
const PNRG = new T.Group(); ISLG.add(PNRG);
{ const m = new T.MeshBasicMaterial({ color: lin('#f97316'), transparent: true, opacity: 0.45, side: T.DoubleSide, depthWrite: false, toneMapped: false }), pl = new T.Mesh(new T.PlaneGeometry(2.4, 2.3), m); pl.position.y = 1.15; pl.renderOrder = 5; PNRG.add(pl); const f = mStd('#f97316', { emissive: lin('#f97316'), emissiveIntensity: 0.5 }); [[-1.2, 1.15, 0.045, 2.3], [1.2, 1.15, 0.045, 2.3], [0, 2.3, 2.44, 0.045]].forEach(q => { const b = new T.Mesh(new T.BoxGeometry(q[2], q[3], 0.045), f); b.position.set(q[0], q[1], 0); PNRG.add(b); }); }
const pnrL = label('tag', 'PNR', '#f97316', () => PNRG.position.clone().add(V(0, 2.42, 0)), () => S.scene === 'isl' && PNRG.visible, 1);
function placePnr() { const a = posAt('isl', I.I.pnr), b = posAt('isl', I.I.pnr + 5); PNRG.position.set(ix(a[1]), 0, iz(a[0])); PNRG.rotation.y = Math.atan2(ix(b[1]) - ix(a[1]), iz(b[0]) - iz(a[0])); setLabel(pnrL, `PNR<small>${fmt(I.I.pnr)} NM, ${hmin(I.I.pnrMin)}</small>`); }
const JET7 = new T.Group(); ISLG.add(JET7);
function need787() { if (E7) return; try { E7 = window.makeB7879(T, renderer, {}); mount(E7.ROOT, 62.8, JET7, 1.0); JET7.children[0].children[0].position.z = 0.5 * 62.8; } catch (e) { console.error(e); E7 = {}; } }
function posI(Fl, t) { const q = atI(Fl, t), a = posAt('isl', q.d), v = I3(a[0], a[1], Math.max(8, q.fl)); if (q.back) v.z += 0.28 * smooth(Math.min(I.I.pnr - q.d, q.d), 0, 60); return v; }
