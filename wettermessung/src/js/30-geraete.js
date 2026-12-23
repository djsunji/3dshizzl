// Messgarten und Messgeräte: Windmast, Wetterhütte, belüfteter Fühler, Barometer, Niederschlag, Wolkenhöhenmesser, Transmissometer, Streulichtsensor.
const M = {
  wh: mStd('#eef1f3', { roughness: 0.55 }), ow: mStd('#dfe3e4', { roughness: 0.7 }), zn: mStd('#aab2ba', { roughness: 0.42, metalness: 0.65 }), al: mStd('#c8ced4', { roughness: 0.3, metalness: 0.8 }), dk: mStd('#23282e', { roughness: 0.6 }), gr: mStd('#7e8890', { roughness: 0.6 }),
  red: mStd('#d0262d', { roughness: 0.5 }), con: mStd('#b9b7b0', { roughness: 0.95 }), wood: mStd('#f1f2ee', { roughness: 0.8 }), glass: new T.MeshStandardMaterial({ color: lin('#dcecf5'), roughness: 0.05, metalness: 0, transparent: true, opacity: 0.32, depthWrite: false }), lens: mStd('#28415c', { roughness: 0.08, metalness: 0.5 }),
  cloth: mStd('#f7f7f4', { roughness: 1 }), water: new T.MeshStandardMaterial({ color: lin('#8fc1e6'), roughness: 0.05, transparent: true, opacity: 0.6 }), merc: mStd('#d3242b', { roughness: 0.35 }), brass: mStd('#b9954e', { roughness: 0.35, metalness: 0.8 }), blk: mStd('#101316', { roughness: 0.4 }), orange: mStd('#ef6a1a', { roughness: 0.8, side: T.DoubleSide }), pcb: mStd('#1f6b46', { roughness: 0.5 }),
};
for (const k in M) if (!M[k].transparent) NDIM.push([M[k], 0.5]);
const GRD = group(LAND, [GARD.x, 0, GARD.z]);
const bx = (p, l, h, w, m, x, y, z, r) => mesh(new T.BoxGeometry(l, h, w), m, p, [x, y, z], r), cy = (p, r, h, m, x, y, z, rot, r2) => mesh(new T.CylinderGeometry(r2 === undefined ? r : r2, r, h, 20), m, p, [x, y, z], rot);
function rod(p, a, b, r, m) { const A = V(...a), B = V(...b), d = B.clone().sub(A), o = mesh(new T.CylinderGeometry(r, r, d.length(), 10), m, p); o.position.copy(A).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return o; }
function rbx(l, h, w, r) { const s = new T.Shape(), a = l / 2 - r, b = h / 2 - r; s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); s.absarc(a, -b, r, Math.PI * 1.5, TAU); const g = new T.ExtrudeGeometry(s, { depth: w - 2 * r * 0.5, bevelEnabled: true, bevelSize: r * 0.3, bevelThickness: r * 0.5, bevelSegments: 2, curveSegments: 6 }); g.translate(0, 0, -(w - r) / 2); return g; }
const lathe = (pts, m, p, pos, a0, a1, n) => mesh(new T.LatheGeometry(pts.map(q => new T.Vector2(q[0], q[1])), n || 40, a0 || 0, a1 || TAU), m, p, pos);
const foot = (p, x, z, l) => bx(p, l || 0.7, 0.14, l || 0.7, M.con, x, 0.03, z);
const shadows = g => { g.traverse(o => { if (o.isMesh && !o.material.transparent) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
// Anzeige eines Geräts: kleines Bild, das nur bei neuem Text neu gemalt wird
function lcd(p, w, h, pos, rot) { const k = canvasTex(256, Math.round(256 * h / w)), m = new T.MeshStandardMaterial({ map: k.t, roughness: 0.3, emissive: 0xffffff, emissiveMap: k.t, emissiveIntensity: 0.25 }), o = mesh(new T.PlaneGeometry(w, h), m, p, pos, rot); let last = ''; return { o, set(a, b) { const s = a + '|' + b; if (s === last) return; last = s; const g = k.g, W = k.c.width, H = k.c.height; g.fillStyle = '#b9cbb4'; g.fillRect(0, 0, W, H); g.fillStyle = '#13201a'; g.textAlign = 'center'; g.font = `700 ${Math.round(H * 0.46)}px ` + FONT; g.fillText(a, W / 2, H * 0.52); g.font = `600 ${Math.round(H * 0.24)}px ` + FONT; g.fillText(b, W / 2, H * 0.86); k.t.needsUpdate = true; } }; }

/* ---------- Windmast 10 m: Gittermast, Schalenkreuz, Windfahne, Ultraschall ---------- */
const MAST = (() => {
  const g = group(GRD, [-16, 0, 5]), fix = group(g), H = 9.6, w = y => lerp(0.24, 0.11, y / H), L = []; bx(fix, 1.1, 0.2, 1.1, M.con, 0, 0.05, 0);
  const cr = (i, y) => { const a = i * TAU / 3; return [Math.cos(a) * w(y), y, Math.sin(a) * w(y)]; };
  for (let k = 0; k < 16; k++) { const y0 = 0.1 + k * (H - 0.1) / 16, y1 = 0.1 + (k + 1) * (H - 0.1) / 16, m = Math.floor(k / 2.29) % 2 ? M.wh : M.red; for (let i = 0; i < 3; i++) { rod(fix, cr(i, y0), cr(i, y1), 0.022, m); rod(fix, cr(i, y0), cr((i + 1) % 3, y1), 0.009, m); rod(fix, cr(i, y1), cr((i + 1) % 3, y1), 0.009, m); } }
  rod(fix, [0, H - 0.1, 0], [0, H + 0.22, 0], 0.03, M.zn); rod(fix, [-1.05, H + 0.1, 0], [1.05, H + 0.1, 0], 0.024, M.zn); for (const x of [-0.95, 0, 0.95]) rod(fix, [x, H + 0.1, 0], [x, H + 0.24, 0], 0.02, M.zn);
  bx(fix, 0.34, 0.46, 0.2, M.ow, 0, 1.3, -0.32); rod(fix, [0.05, 0.2, -0.24], [0.05, 9.5, -0.13], 0.008, M.blk); rod(fix, [0.12, 9.7, 0.12], [0.12, 10.6, 0.12], 0.008, M.zn);
  // Schalenkreuz links
  lathe([[0, 0], [0.045, 0], [0.045, 0.12], [0.028, 0.17], [0.014, 0.18], [0.014, 0.24]], M.blk, fix, [-0.95, H + 0.2, 0]); const cups = group(g, [-0.95, H + 0.45, 0]); lathe([[0, 0.03], [0.03, 0.02], [0.034, -0.02], [0, -0.03]], M.blk, cups);
  const hs = new T.MeshStandardMaterial({ color: lin('#1b1f24'), roughness: 0.45, side: T.DoubleSide }); for (let i = 0; i < 3; i++) { const a = group(cups); a.rotation.y = i * TAU / 3; rod(a, [0, 0, 0], [0.15, 0, 0], 0.006, M.al); const c = mesh(new T.SphereGeometry(0.052, 24, 12, 0, TAU, 0, Math.PI / 2), hs, a, [0.185, 0, 0], [Math.PI / 2, 0, 0]); c.scale.y = 1.15; mesh(new T.TorusGeometry(0.052, 0.003, 6, 24), hs, a, [0.185, 0, 0]); }
  // Windfahne rechts: Spitze zeigt dorthin, wo der Wind herkommt
  lathe([[0, 0], [0.045, 0], [0.045, 0.12], [0.028, 0.17], [0.014, 0.18], [0.014, 0.24]], M.blk, fix, [0.95, H + 0.2, 0]); const vane = group(g, [0.95, H + 0.46, 0]); rod(vane, [-0.34, 0, 0], [0.3, 0, 0], 0.008, M.al); mesh(new T.ConeGeometry(0.022, 0.09, 12), M.blk, vane, [0.33, 0, 0], [0, 0, -Math.PI / 2]); { const s = new T.Shape(); s.moveTo(-0.18, -0.03); s.lineTo(-0.40, -0.12); s.lineTo(-0.44, -0.12); s.lineTo(-0.40, 0.12); s.lineTo(-0.36, 0.12); s.lineTo(-0.18, 0.03); mesh(new T.ExtrudeGeometry(s, { depth: 0.005, bevelEnabled: false }), M.blk, vane, [0, 0, -0.0025]); } lathe([[0, 0.02], [0.02, 0.015], [0.02, -0.02], [0, -0.02]], M.blk, vane);
  // Ultraschall in der Mitte: drei Arme mit Wandlern
  lathe([[0, 0], [0.06, 0], [0.06, 0.2], [0.05, 0.24], [0, 0.25]], M.ow, fix, [0, H + 0.2, 0], 0, 0, 32); for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + 0.5, c = Math.cos(a), s = Math.sin(a), p = [[0.05 * c, H + 0.40, 0.05 * s], [0.13 * c, H + 0.43, 0.13 * s], [0.145 * c, H + 0.58, 0.145 * s]]; rod(fix, p[0], p[1], 0.011, M.ow); rod(fix, p[1], p[2], 0.011, M.ow); const q = mesh(new T.CylinderGeometry(0.013, 0.013, 0.03, 12), M.blk, fix, [0.137 * c, H + 0.585, 0.137 * s]); q.rotation.set(0, -a, Math.PI / 2 - 0.2, 'YXZ'); }
  bake(fix); shadows(g); return { g, cups, vane, y: H + 0.45 };
})();

/* ---------- Wetterhütte mit offener Tür: trockenes und feuchtes Thermometer ---------- */
const RED = new T.MeshBasicMaterial({ color: new T.Color('#d3122c').convertSRGBToLinear() });
const HUT = (() => {
  const g = group(GRD, [3, 0, -5]), f = group(g), w = 0.86, d = 0.56, y0 = 1.32, h = 0.62; for (const x of [-1, 1]) for (const z of [-1, 1]) { rod(f, [x * 0.46, 0, z * 0.32], [x * 0.38, y0, z * 0.24], 0.032, M.wood); bx(f, 0.24, 0.08, 0.24, M.con, x * 0.46, 0.02, z * 0.32); } for (const z of [-1, 1]) rod(f, [-0.43, 0.5, z * 0.29], [0.43, 0.5, z * 0.29], 0.02, M.wood);
  for (let i = 0; i < 5; i++) bx(f, w, 0.018, 0.09, M.wood, 0, y0 + (i % 2) * 0.03, -0.22 + i * 0.11);
  for (const x of [-1, 1]) for (const z of [-1, 1]) bx(f, 0.05, h, 0.05, M.wood, x * w / 2, y0 + h / 2, z * d / 2);
  // Lamellen: Rückwand, Seiten; vorn (Norden) offen, Tür nach unten geklappt
  const slat = (l, x, y, z, ry, p) => { const s = mesh(new T.BoxGeometry(l, 0.012, 0.075), M.wood, p || f, [x, y, z]); s.rotation.set(0.72, ry, 0, 'YXZ'); return s; };
  for (let i = 0; i < 11; i++) { const y = y0 + 0.05 + i * 0.054; slat(w, 0, y, d / 2, 0); slat(w, 0, y + 0.0, d / 2 - 0.05, Math.PI); for (const x of [-1, 1]) { slat(d, x * w / 2, y, 0, x * Math.PI / 2); slat(d, x * (w / 2 - 0.05), y, 0, -x * Math.PI / 2); } }
  const door = group(f, [0, y0 - 0.0, -d / 2 - 0.02]); door.rotation.x = -2.62; for (const x of [-1, 1]) bx(door, 0.05, h, 0.03, M.wood, x * (w / 2 - 0.02), h / 2, 0); for (const y of [0.02, h - 0.02]) bx(door, w, 0.05, 0.03, M.wood, 0, y, 0); for (let i = 0; i < 10; i++) slat(w - 0.06, 0, 0.07 + i * 0.054, 0, Math.PI, door);
  bx(f, w + 0.16, 0.025, d + 0.16, M.wood, 0, y0 + h + 0.03, 0); const rf = bx(f, w + 0.24, 0.03, d + 0.24, M.wood, 0, y0 + h + 0.13, 0); rf.rotation.x = -0.07; for (const x of [-1, 1]) for (const z of [-1, 1]) bx(f, 0.03, 0.09, 0.03, M.wood, x * 0.38, y0 + h + 0.08, z * 0.24);
  // Thermometer: Träger, Glasrohr, Kugel; am feuchten ein Strumpf in Wasser
  bx(f, 0.44, 0.02, 0.03, M.wood, 0, y0 + 0.50, 0.06); bx(f, 0.44, 0.02, 0.03, M.wood, 0, y0 + 0.14, 0.06); for (const x of [-0.2, 0.2]) bx(f, 0.02, 0.38, 0.03, M.wood, x, y0 + 0.32, 0.06);
  const th = (x, wetB) => { const c = canvasTex(96, 512, (q, W, H) => { q.fillStyle = '#fbfbf8'; q.fillRect(0, 0, W, H); q.fillStyle = '#1b2430'; q.textAlign = 'left'; q.font = '700 24px ' + FONT; for (let T0 = -20; T0 <= 40; T0++) { const y = H * (0.94 - (T0 + 20) / 60 * 0.88), L = T0 % 10 === 0 ? 24 : T0 % 5 === 0 ? 16 : 9; q.fillRect(W * 0.42 - L, y - 1, L, T0 % 10 === 0 ? 3 : 1.5); if (T0 % 10 === 0) q.fillText((T0 < 0 ? '−' : '') + Math.abs(T0), W * 0.58, y + 9); } });
    const pl = mesh(new T.PlaneGeometry(0.075, 0.36), new T.MeshStandardMaterial({ map: c.t, roughness: 0.6 }), g, [x + 0.006, y0 + 0.33, 0.042], [0, Math.PI, 0]); NDIM.push([pl.material, 0.5]); cy(g, 0.007, 0.40, M.glass, x, y0 + 0.31, 0.034); const col = cy(g, 0.0052, 1, RED, x, 0, 0.022), b = mesh(new T.SphereGeometry(0.0105, 16, 12), M.merc, f, [x, y0 + 0.105, 0.032]);
    if (wetB) { lathe([[0.004, 0.018], [0.0145, 0.012], [0.016, -0.004], [0.012, -0.016], [0.006, -0.05]], M.cloth, f, [x, y0 + 0.108, 0.032]); lathe([[0, 0], [0.026, 0], [0.026, 0.045], [0.010, 0.058], [0.010, 0.068]], M.glass, f, [x, y0 + 0.012, 0.032]); cy(f, 0.023, 0.032, M.water, x, y0 + 0.030, 0.032); }
    const bot = y0 + 0.33 - 0.18 + 0.36 * 0.06; return T0 => { const top = bot + (clamp(T0, -20, 40) + 20) / 60 * 0.36 * 0.88, lo = y0 + 0.108; col.scale.y = top - lo; col.position.y = (top + lo) / 2; }; };
  const dry = th(0.10, false), wetT = th(-0.10, true); bake(f); shadows(g); return { g, dry, wet: wetT, y: y0 };
})();

/* ---------- Belüfteter Strahlenschutz mit Fühler, aufgeschnitten ---------- */
const VENT = (() => {
  const g = group(GRD, [6.2, 0, -5]), f = group(g); foot(f, 0, 0, 0.5); cy(f, 0.035, 2.35, M.zn, 0, 1.17, 0); rod(f, [0, 2.2, 0], [0, 2.2, -0.42], 0.022, M.zn); bx(f, 0.26, 0.36, 0.16, M.ow, 0, 1.45, 0.12);
  const s = group(f, [0, 1.92, -0.42]), a0 = Math.PI * 1.18, a1 = TAU * 0.76; for (let i = 0; i < 8; i++) { const y = -0.13 + i * 0.038; mesh(new T.LatheGeometry([[0.036, y + 0.020], [0.060, y + 0.018], [0.105, y - 0.010], [0.108, y - 0.012], [0.105, y - 0.006], [0.060, y + 0.022], [0.036, y + 0.024]].map(q => new T.Vector2(...q)), 40, a0, a1), new T.MeshStandardMaterial({ color: lin('#f4f6f7'), roughness: 0.5, side: T.DoubleSide }), s); }
  lathe([[0, 0.21], [0.07, 0.205], [0.112, 0.17], [0.114, 0.165], [0.07, 0.19], [0, 0.195]], M.wh, s); cy(s, 0.008, 0.20, M.al, 0, 0.0, 0); mesh(new T.SphereGeometry(0.0085, 12, 8), M.al, s, [0, -0.10, 0]); cy(s, 0.014, 0.07, M.blk, 0, 0.13, 0); cy(s, 0.012, 0.09, M.gr, 0.024, 0.02, 0); lathe([[0.034, -0.15], [0.052, -0.15], [0.052, -0.21], [0.034, -0.21]], M.gr, s, null, 0, 0, 30);
  bake(f); const fan = group(g, [0, 1.92 - 0.185, -0.42]); for (let i = 0; i < 5; i++) { const b = bx(fan, 0.03, 0.003, 0.014, M.blk, 0, 0, 0); b.position.set(Math.cos(i * TAU / 5) * 0.018, 0, Math.sin(i * TAU / 5) * 0.018); b.rotation.set(0.5, -i * TAU / 5, 0, 'YXZ'); } shadows(g); return { g, fan };
})();

/* ---------- Barometer im Schrank, Druckkopf auf dem Dach ---------- */
const BARO = (() => {
  const g = group(GRD, [12, 0, 4.6]), f = group(g); foot(f, 0, 0, 1.0); for (const [l, h, w, x, y, z] of [[0.9, 0.04, 0.5, 0, 0.30, 0], [0.9, 0.04, 0.5, 0, 1.58, 0], [0.04, 1.3, 0.5, -0.45, 0.94, 0], [0.04, 1.3, 0.5, 0.45, 0.94, 0], [0.9, 1.3, 0.03, 0, 0.94, 0.24]]) bx(f, l, h, w, M.ow, x, y, z); bx(f, 0.96, 0.05, 0.56, M.gr, 0, 1.62, 0); bx(f, 0.8, 0.2, 0.42, M.gr, 0, 0.18, 0);
  const dr = group(f, [0.47, 0.94, -0.25]); dr.rotation.y = 1.95; bx(dr, 0.9, 1.26, 0.03, M.ow, -0.45, 0, 0); bx(dr, 0.03, 0.16, 0.03, M.blk, -0.84, 0, -0.03);
  bx(f, 0.8, 1.15, 0.01, M.zn, 0, 0.94, 0.21); const u = group(f, [-0.1, 1.17, 0.10]); mesh(rbx(0.34, 0.24, 0.14, 0.02), M.wh, u); bx(u, 0.24, 0.02, 0.01, M.gr, 0, -0.085, -0.078); cy(u, 0.012, 0.03, M.brass, 0.12, -0.13, 0.0);
  for (let i = 0; i < 4; i++) { bx(f, 0.12, 0.2, 0.09, i === 1 ? M.pcb : M.gr, -0.27 + i * 0.17, 0.68, 0.15); cy(f, 0.004, 0.012, i === 2 ? M.merc : mStd('#22c55e', { emissive: '#22c55e', emissiveIntensity: 1.2 }), -0.27 + i * 0.17, 0.75, 0.098, [Math.PI / 2, 0, 0]); }
  // Schlauch vom Barometer durchs Dach zum Druckkopf (zwei Platten, der Wind verfälscht den Druck nicht)
  { const c = new T.CatmullRomCurve3([V(0.02, 1.04, 0.10), V(0.06, 0.94, 0.09), V(0.26, 0.98, 0.09), V(0.30, 1.25, 0.10), V(0.28, 1.70, 0.05), V(0.28, 2.18, 0.0)]); mesh(new T.TubeGeometry(c, 40, 0.010, 10), mStd('#e6d9a8', { roughness: 0.4 }), f); } cy(f, 0.016, 0.62, M.zn, 0.28, 1.94, 0); for (const y of [2.24, 2.34]) lathe([[0, 0.012], [0.05, 0.012], [0.15, y < 2.3 ? 0.03 : -0.006], [0.15, y < 2.3 ? 0.024 : -0.012], [0.05, 0], [0, 0]], M.al, f, [0.28, y, 0]); for (let i = 0; i < 3; i++) cy(f, 0.005, 0.1, M.al, 0.28 + 0.09 * Math.cos(i * 2.1), 2.30, 0.09 * Math.sin(i * 2.1));
  bake(f); const d = lcd(g, 0.25, 0.13, [-0.1, 1.19, 0.022], [0, Math.PI, 0]); shadows(g); d.o.castShadow = false; return { g, d };
})();

/* ---------- Regenmesser mit Wippe, aufgeschnitten ---------- */
const RAIN = (() => {
  const g = group(GRD, [13.6, 0, -6]), f = group(g); foot(f, 0, 0, 0.6); cy(f, 0.05, 0.55, M.zn, 0, 0.3, 0); const a0 = Math.PI * 1.22, a1 = TAU * 0.70, ds = new T.MeshStandardMaterial({ color: lin('#dfe5e8'), roughness: 0.45, side: T.DoubleSide });
  mesh(new T.LatheGeometry([[0.10, 0.58], [0.115, 0.58], [0.115, 1.0], [0.10, 1.0]].map(q => new T.Vector2(...q)), 44, a0, a1), ds, f); mesh(new T.LatheGeometry([[0.10, 0.99], [0.10, 0.94], [0.012, 0.85], [0.010, 0.81]].map(q => new T.Vector2(...q)), 44, a0, a1), new T.MeshStandardMaterial({ color: lin('#9aa6af'), roughness: 0.3, metalness: 0.6, side: T.DoubleSide }), f); lathe([[0, 0.575], [0.115, 0.575], [0.115, 0.59], [0, 0.59]], M.gr, f);
  for (const z of [-0.035, 0.035]) bx(f, 0.02, 0.11, 0.006, M.brass, 0, 0.645, z); bake(f); const tip = group(g, [0, 0.69, 0]); { const s = new T.Shape(); s.moveTo(-0.07, 0.028); s.lineTo(0, -0.012); s.lineTo(0.07, 0.028); s.lineTo(0.072, 0.024); s.lineTo(0.004, -0.02); s.lineTo(-0.004, -0.02); s.lineTo(-0.072, 0.024); for (const z of [-0.026, 0.024]) mesh(new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-0.07, 0.03), new T.Vector2(0, -0.016), new T.Vector2(0.07, 0.03)]), { depth: 0.002, bevelEnabled: false }), M.brass, tip, [0, 0, z]); mesh(new T.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }), M.brass, tip, [0, 0, -0.025]); bx(tip, 0.003, 0.05, 0.05, M.brass, 0, 0.012, 0); } shadows(g); return { g, tip };
})();

/* ---------- Wolkenhöhenmesser: Gehäuse mit schrägem Fenster, Gebläse, Sockel ---------- */
const CEIL = (() => {
  const g = group(GRD, [-6.5, 0, 3]), f = group(g); foot(f, 0, 0, 0.9); bx(f, 0.5, 0.05, 0.5, M.zn, 0, 0.13, 0);
  const s = new T.Shape(); s.moveTo(-0.20, 0); s.lineTo(0.20, 0); s.lineTo(0.22, 0.95); s.lineTo(0.17, 1.16); s.lineTo(-0.17, 1.28); s.lineTo(-0.22, 1.1); mesh(new T.ExtrudeGeometry(s, { depth: 0.40, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3 }), M.wh, f, [0, 0.16, -0.20]);
  bx(f, 0.012, 0.62, 0.30, M.gr, 0.226, 0.72, 0); bx(f, 0.02, 0.10, 0.03, M.blk, 0.24, 0.72, -0.10); const win = group(f, [0, 1.405, 0]); win.rotation.z = -0.34; bx(win, 0.27, 0.02, 0.30, M.blk, 0, -0.006, 0); mesh(new T.CylinderGeometry(0.105, 0.105, 0.012, 40), M.lens, win, [0, 0.008, 0]); mesh(new T.TorusGeometry(0.107, 0.007, 10, 40), M.al, win, [0, 0.012, 0], [Math.PI / 2, 0, 0]); for (let i = 0; i < 9; i++) bx(win, 0.02, 0.012, 0.012, M.gr, -0.125, 0.012, -0.12 + i * 0.03);
  for (let i = 0; i < 6; i++) bx(f, 0.24, 0.008, 0.012, M.gr, 0, 0.36 + i * 0.035, -0.222); rod(f, [0.24, 0.2, 0.1], [0.5, 0.05, 0.4], 0.014, M.blk); bake(f); shadows(g); return { g, top: V(GARD.x - 6.5, 1.42, GARD.z + 3) };
})();

/* ---------- Streulichtsensor: Sender und Empfänger schauen schräg in denselben Luftraum ---------- */
function scatter(p, x, z) {
  const g = group(p, [x, 0, z]), f = group(g); foot(f, 0, 0, 0.6); cy(f, 0.045, 2.5, M.zn, 0, 1.25, 0); bx(f, 0.30, 0.42, 0.18, M.ow, 0, 1.35, -0.14);
  mesh(rbx(0.24, 0.13, 0.13, 0.03), M.wh, f, [0, 2.52, 0]); const V0 = V(0, 2.42, -0.44); for (const s of [-1, 1]) { rod(f, [s * 0.1, 2.52, 0], [s * 0.47, 2.62, -0.12], 0.026, M.wh); const h = group(f, [s * 0.47, 2.62, -0.12]); h.lookAt(V0); mesh(rbx(0.12, 0.12, 0.17, 0.03), M.wh, h, [0, 0, 0.02]); mesh(new T.CylinderGeometry(0.066, 0.055, 0.15, 28, 1, true), new T.MeshStandardMaterial({ color: lin('#2a3036'), roughness: 0.6, side: T.DoubleSide }), h, [0, 0, 0.16], [Math.PI / 2, 0, 0]); mesh(new T.CircleGeometry(0.04, 28), M.lens, h, [0, 0, 0.112]); }
  bake(f); shadows(g); return { g, v: V0.clone().add(g.position).add(p === GRD ? V(GARD.x, 0, GARD.z) : V(0, 0, 0)), l: V(-0.47, 2.62, -0.12), r: V(0.47, 2.62, -0.12) };
}
const FSG = scatter(GRD, -13, -7);

/* ---------- Transmissometer: Sender und Empfänger 50 m auseinander, 2.5 m über dem Boden ---------- */
const TBASE = 50, TZ = -100, TRM = {};
for (const k in SITES) {
  const x0 = SITES[k], g = group(LAND, [x0, 0, TZ]), f = group(g); for (const s of [-1, 1]) { const h = group(f, [s * TBASE / 2, 0, 0]); foot(h, 0, 0, 0.9); for (const a of [0, 1, 2]) rod(h, [Math.cos(a * 2.094) * 0.3, 0.1, Math.sin(a * 2.094) * 0.3], [Math.cos(a * 2.094) * 0.12, 2.25, Math.sin(a * 2.094) * 0.12], 0.03, a === 1 ? M.red : M.wh); bx(h, 0.34, 0.06, 0.34, M.zn, 0, 2.27, 0); mesh(rbx(0.5, 0.34, 0.34, 0.05), M.wh, h, [s * 0.05, 2.5, 0]); mesh(new T.CylinderGeometry(0.11, 0.125, 0.42, 32, 1, true), new T.MeshStandardMaterial({ color: lin('#eef1f3'), roughness: 0.5, side: T.DoubleSide }), h, [-s * 0.38, 2.5, 0], [0, 0, Math.PI / 2]); mesh(new T.CircleGeometry(0.095, 32), M.lens, h, [-s * 0.21, 2.5, 0], [0, -s * Math.PI / 2, 0]); bx(h, 0.4, 0.55, 0.22, M.ow, 0, 1.2, 0.2); }
  bake(f); shadows(g); TRM[k] = { g, fs: scatter(LAND, x0 + 33, TZ - 4) };
}
/* ---------- Zaun und Weg ---------- */
{ const g = group(GRD), X = 22, Z = 14, P = []; for (let x = -X; x <= X; x += 4) { P.push([x, -Z], [x, Z]); } for (let z = -Z + 4; z < Z; z += 4) { P.push([-X, z]); if (z > 1 || z < -2.1) P.push([X, z]); } for (const [x, z] of P) cy(g, 0.03, 1.2, M.zn, x, 0.6, z); for (const y of [0.25, 0.7, 1.15]) { rod(g, [-X, y, -Z], [X, y, -Z], 0.008, M.zn); rod(g, [-X, y, Z], [X, y, Z], 0.008, M.zn); rod(g, [-X, y, -Z], [-X, y, Z], 0.008, M.zn); rod(g, [X, y, -Z], [X, y, -2], 0.008, M.zn); rod(g, [X, y, 2], [X, y, Z], 0.008, M.zn); } bake(g); shadows(g); }

/* ---------- Regen: Streifen in einem Kasten, der mit der Kamera geht ---------- */
const DROPS = (() => { const n = TOUCH ? 2600 : 6000, P = new Float32Array(n * 6), K = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const x = rnd(), y = rnd(), z = rnd(); P.set([x, y, z, x, y, z], i * 6); K[2 * i] = 0; K[2 * i + 1] = 1; } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('k', new T.BufferAttribute(K, 1));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: U.uT, uNight: U.uNight, uL: { value: 0.34 } }, vertexShader: 'attribute float k; uniform float uT; uniform float uL; varying float vA; void main(){ vec3 b = vec3(26.0, 18.0, 26.0), p = fract(position + vec3(uT * 0.10, -uT * 0.46, uT * 0.04) - cameraPosition / b) * b - b * 0.5 + cameraPosition; p += vec3(-0.28, 1.0, -0.1) * uL * k; vec4 q = viewMatrix * vec4(p, 1.0); vA = smoothstep(13.0, 5.0, -q.z) * smoothstep(0.4, 1.2, -q.z) * step(0.0, p.y); gl_Position = projectionMatrix * q; }', fragmentShader: 'uniform float uNight; varying float vA; void main(){ gl_FragColor = vec4(vec3(0.72, 0.78, 0.86) * (1.0 - 0.85 * uNight), vA * 0.34); }' });
  const o = new T.LineSegments(g, m); o.frustumCulled = false; o.visible = false; scene.add(o); return o; })();
