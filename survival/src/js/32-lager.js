// Lager: Schattendach und Sonnendestille in der Wüste, Schneehäuser in der Arktis (aufgeschnitten), Rettungsinsel mit Treibanker, Schlafplattform im Dschungel, dazu Signalmittel.
const LAG = {}, bau = bauer(), M_ = {
  holz: mStd('#8a6a45', { roughness: 0.95 }), bambus: mStd('#b09a55', { roughness: 0.7 }), metall: mStd('#b9c0c7', { roughness: 0.35, metalness: 0.75, envMapIntensity: 0.9 }), leine: mStd('#e9e2cf'), schwarz: mStd('#23262a', { roughness: 0.7 }), polster: mStd('#4a4a52', { roughness: 0.8 }), gelb: mStd('#f2c200', { roughness: 0.5 }), orange: mStd('#ff5a12', { roughness: 0.6, side: T.DoubleSide }), rot: mStd('#c8281f', { roughness: 0.6 }), weiss: mStd('#f3f3ee', { roughness: 0.75 }), wasser: mStd('#8fc7e0', { roughness: 0.08, transparent: true, opacity: 0.55, envMapIntensity: 1.1 }), sand: mStd('#a9713a', { roughness: 1 }), erde: mStd('#5b3d22', { roughness: 1 }), innen: mStd('#a9c3de', { roughness: 0.95, side: T.DoubleSide, envMapIntensity: 0.3 }), schnee: mStd('#dfe8f2', { roughness: 0.9, side: T.DoubleSide, envMapIntensity: 0.55 }), schnitt: mStd('#b4cfe9', { roughness: 0.95, side: T.DoubleSide, envMapIntensity: 0.5 }),
};
// Tuch zwischen vier Ecken, hängt durch und wirft Falten
function tuch(A, B, Cc, D, sag, mat, parent, n, s) { n = n || 22; const g = new T.PlaneGeometry(1, 1, n, n), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, v = p.getY(i) + 0.5, q = A.clone().lerp(B, u).lerp(D.clone().lerp(Cc, u), v); q.y -= sag * 4 * (u * (1 - u) + v * (1 - v)) * 0.5; q.y += 0.035 * Math.sin(u * 23 + v * 9 + (s || 0)) * Math.sin(v * PI) + 0.05 * (vnoise(u * 6 + (s || 0), v * 6) - 0.5); p.setXYZ(i, q.x, q.y, q.z); } g.computeVertexNormals(); const m = mesh(g, mat, parent); m.castShadow = m.receiveShadow = true; m.raycast = () => {}; return m; }

/* ---------- Wüste ---------- */
(() => {
  const G = ORT.desert, sh = LAG.dach = group(G), y1 = 1.95, x0 = -7, x1 = -1.9, z0 = 2.1, z1 = 6.6, y = (x, z) => HOEHE.desert(x, z);
  const oben = mStd('#efe9dc', { side: T.DoubleSide, roughness: 0.9 }), unten = mStd('#c98a4a', { side: T.DoubleSide, roughness: 0.95 });
  tuch(V(x0, y1, z1), V(x1, y1, z1), V(x1, y1 + 0.12, z0), V(x0, y1 + 0.12, z0), 0.13, oben, sh); tuch(V(x0 + 0.1, y1 - 0.42, z1 - 0.1), V(x1 - 0.1, y1 - 0.42, z1 - 0.1), V(x1 - 0.1, y1 - 0.3, z0 + 0.1), V(x0 + 0.1, y1 - 0.3, z0 + 0.1), 0.1, unten, sh, 22, 4);
  for (const x of [x0, x1]) for (const z of [z0, z1]) { bau.cyl(M_.metall, 0.028, 0.028, y1 + 0.35, x, y1 / 2 - 0.1, z, 8); const ox = x + (x < -4 ? -1.5 : 1.5) * (z === z0 && x > -4 ? 0.2 : 1), oz = z + (z > 4 ? 1.4 : -0.6); bau.beam(M_.leine, [x, y1, z], [ox, y(ox, oz) + 0.03, oz], 0.01, 4); bau.cyl(M_.metall, 0.02, 0.02, 0.3, ox, 0.06, oz, 6, [0, 0, 0.3]); }
  for (let i = 0; i < 8; i++) { const x = -6.45 + (i % 4) * 1.28, z = i < 4 ? 3 : 5.3; bau.add(rbox(0.52, 0.14, 1.75, 0.05), M_.polster, [x, 0.09, z]); }   // Sitzpolster aus dem Flugzeug als Unterlage
  bau.end(sh);
  // Wasser und Bordausrüstung
  const w = LAG.wasser = group(G); for (let i = 0; i < 8; i++) { bau.cyl(M_.wasser, 0.05, 0.05, 0.24, -1.3 + (i % 4) * 0.13, 0.15, 3.3 + (i >> 2) * 0.14, 10); bau.cyl(M_.gelb, 0.024, 0.024, 0.04, -1.3 + (i % 4) * 0.13, 0.285, 3.3 + (i >> 2) * 0.14, 8); } bau.box(M_.rot, 0.42, 0.24, 0.3, -1.15, 0.13, 3.95); bau.box(M_.weiss, 0.16, 0.05, 0.302, -1.15, 0.14, 3.952); bau.box(M_.weiss, 0.05, 0.16, 0.303, -1.15, 0.14, 3.953); bau.end(w);
  // Sonnendestille: Grube mit Folie, Stein in der Mitte, Becher darunter; vorne aufgeschnitten
  const D = LAG.still = group(G, [5.2, 0, 11.5]), R0 = 0.62, RA = 1.3, TI = -0.72, a0 = 1.21, a1 = TAU - 1.5, vec = L => L.map(p => new T.Vector2(...p)), prof = [[0, -0.5], [0.24, -0.5], [0.42, -0.36], [R0, 0.04], [0.8, 0.11], [1.0, 0.03], [RA, 0.005]], sa = mStd('#b08355', { side: T.DoubleSide, roughness: 1 }), feucht = mStd('#6b4526', { side: T.DoubleSide, roughness: 1 });
  mesh(new T.LatheGeometry(vec(prof), 48, a0, a1), sa, D).receiveShadow = true; mesh(new T.CylinderGeometry(RA, RA, -TI, 24, 1, true, a0 + a1, TAU - a1), sa, D, [0, TI / 2, 0]).receiveShadow = true; mesh(new T.CircleGeometry(RA, 40), feucht, D, [0, TI, 0], [-PI / 2, 0, 0]).receiveShadow = true;
  for (const a of [a0, a0 + a1]) { const f = new T.Shape(); f.moveTo(0, TI); prof.forEach(p => f.lineTo(p[0], p[1])); f.lineTo(RA, TI); const m = mesh(new T.ShapeGeometry(f), feucht, D, null, [0, a - PI / 2, 0]); m.receiveShadow = true; }
  mesh(new T.LatheGeometry(vec([[0, -0.24], [0.12, -0.2], [0.4, -0.05], [R0, 0.075], [0.86, 0.135]]), 48, a0, a1), new T.MeshStandardMaterial({ color: lin('#cfe6f2'), transparent: true, opacity: 0.3, roughness: 0.08, side: T.DoubleSide, envMapIntensity: 1.4, depthWrite: false }), D);
  mesh(new T.IcosahedronGeometry(0.075, 1), mStd('#5d5048', { flatShading: true }), D, [0, -0.175, 0]); mesh(new T.CylinderGeometry(0.095, 0.075, 0.16, 22, 1, true), mStd('#d5dade', { metalness: 0.55, roughness: 0.35, side: T.DoubleSide }), D, [0, -0.415, 0]); mesh(new T.CircleGeometry(0.086, 22), M_.wasser, D, [0, -0.39, 0], [-PI / 2, 0, 0]);
  for (let i = 0; i < 13; i++) { const a = a0 + 0.12 + i / 12 * (a1 - 0.24); mesh(new T.IcosahedronGeometry(0.06 + 0.025 * hsh(i, 3), 0), mStd('#7a624a', { flatShading: true }), D, [Math.sin(a) * 0.82, 0.15, Math.cos(a) * 0.82], [i, i * 2, 0]).castShadow = true; }
  const TR = LAG.tropf = mesh(new T.SphereGeometry(0.011, 8, 8), M_.wasser, D, [0, -0.3, 0]); TR.scale.y = 1.5;
  LAG.spaten = group(G); bau.beam(M_.holz, [-0.4, 1.0, 9.1], [-0.15, 0.1, 9.4], 0.02, 7); bau.box(M_.metall, 0.2, 0.28, 0.02, -0.12, 0.05, 9.43, [0.2, 0, 0.2]); bau.end(LAG.spaten);
})();

/* ---------- Arktis: zwei Schneehäuser für je vier Personen ---------- */
const DOM = [[-5.4, 7.2, 0.05], [-10.6, 8.4, -0.05]], DOMR = 1.75, DOMY = 0.44;
(() => {
  const G = ORT.arctic; LAG.domG = group(G); LAG.domCut = [];
  // Hülle: halbe Kugel mit Wand 35 cm, cutA = weggelassener Winkel (zur Kamera hin), Schnittflächen als eigene Ringstücke
  const huelle = (cut, mitte) => { const g = group(null), ri = DOMR, ra = DOMR + 0.35, st = mitte + cut / 2, len = TAU - cut, prof = r => { const L = []; for (let i = 0; i <= 18; i++) { const a = i / 18 * PI / 2; L.push(new T.Vector2(Math.max(0.0001, Math.cos(a) * r), Math.sin(a) * r * (r > ri ? 1.02 : 1))); } return L; };
    for (const r of [ri, ra]) { const mw = r === ri ? M_.innen : M_.schnee; const q = new T.LatheGeometry(prof(r), 60, st, len), p = q.attributes.position; if (r === ra) for (let i = 0; i < p.count; i++) { const k = 1 + 0.045 * (fbm(p.getX(i) * 1.7 + 5, p.getZ(i) * 1.7 + p.getY(i) * 1.5, 3) - 0.47); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } q.computeVertexNormals(); const m = mesh(q, mw, g); m.castShadow = m.receiveShadow = true; }
    if (cut) for (const a of [st, st + len]) { const s = new T.Shape(); s.absarc(0, 0, ra, 0, PI / 2, false); s.absarc(0, 0, ri, PI / 2, 0, true); mesh(new T.ShapeGeometry(s, 20), M_.schnitt, g, null, [0, a - PI / 2, 0]).receiveShadow = true; }
    return g; };
  DOM.forEach(([x, z], n) => { const D = group(LAG.domG, [x, HOEHE.arctic(x, z), z]), mit = -0.18, zu = huelle(0, 0), auf = huelle(2.25, mit); D.add(zu, auf); LAG.domCut.push([zu, auf]);
    // Kältegraben und Schlafpodest: das Podest liegt höher als der Eingang
    const pod = new T.CylinderGeometry(DOMR + 0.02, DOMR + 0.06, DOMY, 48, 1, false, 2.05, TAU - 1.6), p = mesh(pod, M_.schnee, D, [0, DOMY / 2, 0]); p.castShadow = p.receiveShadow = true; for (const a of [2.05, 2.05 + TAU - 1.6]) mesh(new T.PlaneGeometry(DOMR, DOMY), M_.schnitt, D, [Math.sin(a) * DOMR / 2, DOMY / 2, Math.cos(a) * DOMR / 2], [0, a - PI / 2, 0]).receiveShadow = true;
    mesh(new T.CircleGeometry(DOMR + 0.3, 40), M_.schnee, D, [0, 0.03, 0], [-PI / 2, 0, 0]).receiveShadow = true;
    // Eingangstunnel, tief und quer zum Wind
    const a = 1.18, tu = new T.CylinderGeometry(0.62, 0.62, 1.5, 24, 1, true, PI / 2, PI).rotateX(PI / 2), t = mesh(tu, M_.schnee, D, null), h = group(D, [Math.sin(a) * (DOMR + 0.85), 0.02, Math.cos(a) * (DOMR + 0.85)]); h.rotation.y = a; h.add(t); t.castShadow = t.receiveShadow = true; const tor = mesh(new T.RingGeometry(0.42, 0.66, 24, 1, 0, PI), M_.schnitt, h, [0, 0, 0.752]); tor.receiveShadow = true; mesh(new T.CylinderGeometry(0.42, 0.42, 1.5, 20, 1, true, PI / 2, PI).rotateX(PI / 2), mStd('#7f9cbd', { side: T.DoubleSide }), h); mesh(new T.CircleGeometry(0.42, 20), mStd('#2c4260'), h, [0, 0, -0.7]);
    // Lüftungsloch mit Stock, Kerze, Matten
    const vx = 0.45, vy = Math.sqrt(1 - Math.pow(0.55 / DOMR, 2)) * DOMR; LAG['luft' + n] = group(D); mesh(new T.CylinderGeometry(0.055, 0.055, 0.6, 14, 1, true), mStd('#7d9cc0', { side: T.DoubleSide }), LAG['luft' + n], [-0.45, vy + 0.16, -0.35]); mesh(new T.CylinderGeometry(0.012, 0.012, 1.1, 6), M_.holz, LAG['luft' + n], [-0.45, vy + 0.35, -0.35], [0, 0, 0.06]);
    LAG['matte' + n] = group(D); for (let i = 0; i < 4; i++) { const z = -1.05 + i * 0.62; bau.add(rbox(Math.min(1.8, 2 * Math.sqrt(DOMR * DOMR - z * z) - 0.55), 0.07, 0.52, 0.03), M_.polster, [-0.25, DOMY + 0.05, z * 0.98 - 0.1]); } bau.end(LAG['matte' + n]);
    mesh(new T.CylinderGeometry(0.025, 0.028, 0.12, 10), mStd('#f4ead0'), D, [0.75, DOMY + 0.07, -1.2]); const f = mesh(new T.SphereGeometry(0.02, 8, 8), new T.MeshBasicMaterial({ color: 0xffc766 }), D, [0.75, DOMY + 0.16, -1.2]); f.scale.y = 1.8; const l = new T.PointLight(0xffb060, 0.9, 5, 1.6); l.position.set(0.6, DOMY + 0.5, -0.9); D.add(l); LAG['kerze' + n] = l;
    // Schneewehe im Windschatten
    const w = mesh(new T.SphereGeometry(1, 28, 12, 0, TAU, 0, PI / 2), M_.schnee, D, [1.7, -0.05, -0.7]); w.scale.set(2.1, 0.55, 1.25); w.receiveShadow = true; });
  // Schneeblöcke als Windschutz am Flugzeug, Kocher mit Topf, Schaufel und Säge
  LAG.koch = group(G, [3.6, 0, 8.8]); bau.box(M_.schnee, 0.9, 0.42, 0.28, 0, 0.2, -0.6); bau.box(M_.schnee, 0.28, 0.42, 0.9, -0.6, 0.2, -0.15); bau.cyl(M_.metall, 0.11, 0.13, 0.1, 0, 0.07, 0); bau.cyl(M_.metall, 0.14, 0.14, 0.2, 0, 0.24, 0, 20); bau.cyl(M_.schnee, 0.13, 0.05, 0.1, 0, 0.36, 0, 14); bau.beam(M_.metall, [0.14, 0.3, 0], [0.36, 0.33, 0.05], 0.012); bau.end(LAG.koch);
  LAG.geraet = group(G); bau.beam(M_.holz, [-1.6, 1.25, 8.0], [-1.5, 0.2, 8.1], 0.02, 7); bau.add(rbox(0.3, 0.36, 0.03, 0.05), M_.rot, [-1.48, 0.1, 8.12], [0.08, 0, 0.1]); bau.box(M_.metall, 0.03, 0.75, 0.09, -1.05, 0.42, 7.9, [0, 0.4, 0.12]); bau.end(LAG.geraet);
})();

/* ---------- Rettungsinsel: zwei Schläuche, Boden, Bogen, Dach, Ballasttaschen, Halteleine, Licht, Treibanker ---------- */
const INS = { p: V(-6, 0, 8.5), R: 1.38, r: 0.19 };
(() => {
  const G = LAG.insel = group(ORT.sea), gu = mStd('#20262d', { roughness: 0.55 }), ge = mStd('#f0b81a', { roughness: 0.5 }), da = mStd('#ff5f14', { roughness: 0.65, side: T.DoubleSide });
  for (const [y, m] of [[0.12, gu], [0.46, ge]]) mesh(new T.TorusGeometry(INS.R, INS.r, 16, 48), m, G, [0, y, 0], [PI / 2, 0, 0]).castShadow = true; const bo = mesh(new T.CylinderGeometry(INS.R, INS.R, 0.05, 40), mStd('#2f4152', { roughness: 0.8 }), G, [0, 0.04, 0]); bo.receiveShadow = true;
  const lauf = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, k = Math.abs(Math.sin(a * 6)); lauf.push(V(Math.cos(a) * (INS.R + 0.2 + 0.05 * (1 - k)), 0.46 - 0.16 * k, Math.sin(a) * (INS.R + 0.2 + 0.05 * (1 - k)))); } mesh(new T.TubeGeometry(new T.CatmullRomCurve3(lauf), 90, 0.012, 5), M_.leine, G);
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.4, b = mesh(new T.CylinderGeometry(0.19, 0.14, 0.42, 12, 1, true), mStd('#2a3139', { side: T.DoubleSide }), G, [Math.cos(a) * 1.05, -0.2, Math.sin(a) * 1.05]); b.castShadow = false; }
  // Bogen und Dach (hinten fest, vorne abnehmbar)
  const bog = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * PI; bog.push(V(Math.cos(a) * 1.36, 0.56 + Math.sin(a) * 1.13, 0)); } LAG.bogen = mesh(new T.TubeGeometry(new T.CatmullRomCurve3(bog), 40, 0.075, 10), ge, G); LAG.bogen.castShadow = true;
  const dach = (v0, v1) => { const N = 26, Mm = 12, g = new T.PlaneGeometry(1, 1, N, Mm), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = lerp(v0, v1, p.getX(i) + 0.5), t = p.getY(i) + 0.5, x = Math.cos(a) * 1.4, z0 = Math.sin(a) * 1.4, z = z0 * (1 - t), rr = Math.min(1, Math.hypot(x, z) / 1.4), b = 1 + 0.02 * Math.sin(a * 22) * Math.sin(t * PI); p.setXYZ(i, x * b, 0.56 + 1.11 * Math.pow(1 - rr * rr, 0.5) * b, z * b); } g.computeVertexNormals(); const m = mesh(g, da, null); m.castShadow = true; return m; };
  LAG.dachH = dach(PI, TAU); G.add(LAG.dachH); LAG.dachV = dach(0.0, PI); G.add(LAG.dachV); LAG.dachOff = group(G); { const m = mesh(new T.TorusGeometry(INS.R - 0.02, 0.07, 8, 40), da, LAG.dachOff, [0, 0.66, 0], [PI / 2, 0, 0]); m.castShadow = true; }
  LAG.lampe = mesh(new T.SphereGeometry(0.045, 10, 8), new T.MeshBasicMaterial({ color: 0xfff3c4 }), G, [0, 1.65, 0]);
  // Ausrüstung in der Insel
  LAG.kit = group(G); bau.add(rbox(0.36, 0.22, 0.26, 0.05), M_.gelb, [0.05, 0.19, -0.1]); for (let i = 0; i < 5; i++) bau.box(M_.wasser, 0.1, 0.02, 0.15, -0.28 + (i % 3) * 0.12, 0.09 + (i > 2 ? 0.03 : 0), 0.2, [0, i, 0]); bau.cyl(M_.rot, 0.022, 0.022, 0.24, 0.32, 0.1, 0.18, 8, [PI / 2, 0, 0.5]); bau.cyl(M_.orange, 0.03, 0.03, 0.2, 0.25, 0.1, 0.3, 8, [PI / 2, 0, 0.2]); bau.end(LAG.kit);
  // Treibanker: kleiner Fallschirm an 9 m Leine, luvwärts (Wind weht nach +x)
  const A = LAG.anker = group(ORT.sea), sch = new T.LatheGeometry([[0.06, 0.75], [0.16, 0.62], [0.3, 0.36], [0.4, 0]].map(p => new T.Vector2(...p)), 22), s = mesh(sch, mStd('#ff7a2a', { side: T.DoubleSide, roughness: 0.8 }), A); s.rotation.z = PI / 2 - 0.12; LAG.ankS = s; LAG.ankL = tubes(2.2); ORT.sea.add(LAG.ankL);
})();
function inselSync(t) {
  const G = LAG.insel, on = S.raft; G.visible = on; LAG.anker.visible = LAG.ankL.visible = on && S.anchor; if (!on) return; const x = INS.p.x, z = INS.p.z, d = 1.2, h = seaH(x, z), hx = (seaH(x + d, z) - seaH(x - d, z)) / (2 * d), hz = (seaH(x, z + d) - seaH(x, z - d)) / (2 * d); G.position.set(x, h - 0.02, z); G.rotation.set(Math.atan(hz) * 0.8, 0.25 + 0.06 * Math.sin(t * 0.3), Math.atan(hx) * 0.8);
  LAG.dachH.visible = LAG.bogen.visible = S.canopy; LAG.dachV.visible = S.canopy && !S.cut && S.view !== 'in'; LAG.dachOff.visible = !S.canopy; LAG.lampe.visible = S.canopy && LI.day < 0.6;
  if (S.anchor) { const a = V(x - 9.2, -2.1 + 0.2 * Math.sin(t * 0.8), z - 0.6); LAG.anker.position.copy(a); G.updateMatrixWorld(); const b = G.localToWorld(V(-INS.R - 0.15, 0.1, 0)), P = [], e = a.clone().add(V(0.35, 0.05, 0)); for (let i = 0; i <= 16; i++) { const u = i / 16, q = b.clone().lerp(e, u); q.y -= 0.5 * Math.sin(u * PI) * (1 - u * 0.5); P.push(q); } const F = [0, 1, 2, 3].map(k => { const w = k * PI / 2 + 0.4; return { p: [a.clone().add(V(0.0, Math.cos(w) * 0.39, Math.sin(w) * 0.39)), e], c: '#f3ead0' }; }); LAG.ankL.geometry = tubeGeo([{ p: P, c: '#f3ead0' }, ...F], LAG.ankL.geometry); }
}
INS.F = () => { LAG.insel.updateMatrixWorld(); return LAG.insel.matrixWorld; };

/* ---------- Dschungel: Schlafplattform mit Dach aus Palmwedeln und Moskitonetz, Wasserstelle ---------- */
const PLA = { x: -7.6, z: 7.4, L: 5.4, B: 2.05, h: 0.75 };
(() => {
  const G = LAG.platt = group(ORT.jungle), { x, z, L, B, h } = PLA; for (const sx of [-1, 0, 1]) for (const sz of [-1, 1]) bau.beam(M_.bambus, [x + sx * L / 2, -0.25, z + sz * B / 2], [x + sx * L / 2, 2.05 , z + sz * B / 2], 0.045, 8);
  for (const sz of [-1, 1]) { bau.beam(M_.bambus, [x - L / 2 - 0.2, h - 0.07, z + sz * B / 2], [x + L / 2 + 0.2, h - 0.07, z + sz * B / 2], 0.045, 8); bau.beam(M_.bambus, [x - L / 2 - 0.3, 2.0, z + sz * B / 2], [x + L / 2 + 0.3, 2.0, z + sz * B / 2], 0.04, 8); } for (let i = 0; i <= 44; i++) bau.beam(M_.bambus, [x - L / 2 + i / 44 * L, h, z - B / 2 - 0.1], [x - L / 2 + i / 44 * L, h, z + B / 2 + 0.1], 0.042, 6);
  const yf = 2.95; bau.beam(M_.bambus, [x - L / 2 - 0.5, yf, z], [x + L / 2 + 0.5, yf, z], 0.045, 8); for (const sx of [-1, 0, 1]) for (const s of [-1, 1]) bau.beam(M_.bambus, [x + sx * L / 2, yf, z], [x + sx * L / 2, 1.78, z + s * (B / 2 + 0.55)], 0.035, 7); bau.end(G);
  // Dachdeckung: überlappende Wedel
  const k = canvasTex(256, 256), g = k.g, Rr = rnd(77); for (let i = 0; i < 900; i++) { const X = Rr() * 256, Y = Rr() * 190; g.strokeStyle = `hsl(${38 + Rr() * 30},${28 + Rr() * 22}%,${24 + Rr() * 26}%)`; g.lineWidth = 1.5 + Rr() * 2.5; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + (Rr() - 0.5) * 26, Y + 50 + Rr() * 66); g.stroke(); } k.t.needsUpdate = true; const mt = new T.MeshStandardMaterial({ map: k.t, alphaTest: 0.3, side: T.DoubleSide, roughness: 1, envMapIntensity: 0.3 }); LAG.dachJ = [group(G), group(G)];
  for (const s of [0, 1]) for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) { const q = s ? 1 : -1, u = (r + 0.5) / 4, m = mesh(new T.PlaneGeometry(1.42, 0.78), mt, LAG.dachJ[s], [x - L / 2 - 0.05 + i * 1.36, lerp(yf + 0.08, 1.8, u) + r * -0.004, z + q * lerp(0, B / 2 + 0.6, u)]); m.rotation.set(q > 0 ? -PI / 2 + 0.68 + 0.05 : -(-PI / 2 + 0.68 + 0.05), (i % 2 - 0.5) * 0.05, 0); m.castShadow = m.receiveShadow = true; if (q < 0) m.rotation.x = PI / 2 - 0.73 + PI; }
  // Moskitonetz
  const nt = canvasTex(64, 64); nt.g.strokeStyle = 'rgba(255,255,255,.85)'; nt.g.lineWidth = 2; for (let i = 0; i < 64; i += 8) { nt.g.beginPath(); nt.g.moveTo(i, 0); nt.g.lineTo(i, 64); nt.g.moveTo(0, i); nt.g.lineTo(64, i); nt.g.stroke(); } nt.t.wrapS = nt.t.wrapT = T.RepeatWrapping; nt.t.needsUpdate = true;
  const nm = new T.MeshStandardMaterial({ map: nt.t, transparent: true, opacity: 0.38, side: T.DoubleSide, depthWrite: false, roughness: 1 }), N = LAG.netz = group(G), H = 1.12, wand = (w, px, pz, ry) => { const q = new T.PlaneGeometry(w, H, 24, 4), p = q.attributes.position, uv = q.attributes.uv; for (let i = 0; i < p.count; i++) { p.setZ(i, 0.04 * Math.sin(p.getX(i) * 9)); uv.setXY(i, uv.getX(i) * w * 5, uv.getY(i) * H * 5); } mesh(q, nm, N, [px, h + 0.08 + H / 2, pz], [0, ry, 0]).renderOrder = 3; }; wand(L, x, z + B / 2, 0); wand(L, x, z - B / 2, 0); wand(B, x - L / 2, z, PI / 2); wand(B, x + L / 2, z, PI / 2);
  // Kochstelle mit Topf, Wasserbeutel als Filter
  LAG.topf = group(ORT.jungle, [0.8, 0, 9.6]); const y0 = HOEHE.jungle(0.8, 9.6); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; bau.beam(M_.bambus, [Math.cos(a) * 0.55, y0, Math.sin(a) * 0.55], [0, y0 + 1.25, 0], 0.022, 6); } bau.beam(M_.schwarz, [0, y0 + 1.22, 0], [0, y0 + 0.68, 0], 0.008, 4); bau.cyl(M_.metall, 0.15, 0.17, 0.24, 0, y0 + 0.5, 0, 20); bau.cyl(M_.wasser, 0.155, 0.155, 0.01, 0, y0 + 0.615, 0, 20); for (let i = 0; i < 7; i++) { const a = i * 0.9; bau.beam(M_.holz, [Math.cos(a) * 0.34, y0 + 0.03, Math.sin(a) * 0.34], [Math.cos(a) * 0.03, y0 + 0.14, Math.sin(a) * 0.03], 0.028, 6); } bau.end(LAG.topf);
})();

/* ---------- Signalmittel: Holzstösse im Dreieck, Tuchstreifen, Notsender, Spiegel ---------- */
const FEU = { desert: [[11, -13], [3, -26], [19, -26]], arctic: [[11, -13], [3, -26], [19, -26]], jungle: [[3, 14.5], [-3.6, 21], [9.6, 20]] }, ELTP = { desert: [3.4, 6.2], arctic: [8.2, 4.4], jungle: [5.6, 13.5] }, PAN = { desert: [12, 9], arctic: [12, 9], jungle: [13.5, 12] };
LAG.holz = {}; LAG.tuch = {}; LAG.elt = {};
for (const k of ['desert', 'arctic', 'jungle']) {
  const G = ORT[k], hy = (x, z) => HOEHE[k](x, z), H = LAG.holz[k] = group(G), R = rnd(9); for (const [x, z] of FEU[k]) for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, l = 0.75 + R() * 0.3; bau.beam(M_.holz, [x + Math.cos(a) * l, hy(x, z), z + Math.sin(a) * l], [x + Math.cos(a) * 0.1, hy(x, z) + 1.05 + R() * 0.3, z + Math.sin(a) * 0.1], 0.045 + R() * 0.03, 6); } bau.end(H);
  // Zwei Streifen 5.4 × 0.9 m (6 : 1) als V
  const P = LAG.tuch[k] = group(G), [px, pz] = PAN[k]; for (const s of [-1, 1]) { const g = new T.PlaneGeometry(0.9, 5.4, 4, 24), p = g.attributes.position, w = s * 0.42; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + s * 1.28, v = p.getY(i), x = px + u * Math.cos(w) + v * Math.sin(w), z = pz - v * Math.cos(w) + u * Math.sin(w); p.setXYZ(i, x, hy(x, z) + 0.07 + 0.03 * Math.sin(v * 5 + s), z); } g.computeVertexNormals(); mesh(g, M_.orange, P).receiveShadow = true; }
  const E = LAG.elt[k] = group(G, [ELTP[k][0], hy(...ELTP[k]), ELTP[k][1]]); bau.add(rbox(0.13, 0.24, 0.09, 0.02), M_.gelb, [0, 0.13, 0]); bau.cyl(M_.schwarz, 0.006, 0.004, 0.62, 0.04, 0.55, 0, 6); bau.cyl(M_.rot, 0.016, 0.016, 0.02, -0.03, 0.26, 0, 8); bau.end(E); E.scale.setScalar(2);
}
{ const E = LAG.elt.sea = group(LAG.insel, [0.95, 0.66, -0.95]); bau.cyl(M_.gelb, 0.05, 0.06, 0.24, 0, 0.12, 0, 12); bau.cyl(M_.schwarz, 0.006, 0.004, 0.55, 0, 0.5, 0, 6); bau.end(E); E.scale.setScalar(1.5); }
// Funkwellen des Notsenders: Kreise, die aufsteigen und verblassen
const WELL = tubes(2.4), STRAHL = tubes(3, { blending: T.AdditiveBlending }); scene.add(WELL, STRAHL);
const eltPos = () => { const E = LAG.elt[S.place]; E.updateWorldMatrix(true, false); return E.localToWorld(V(0, 0.8, 0)); };
const spieg = { p: V(0, 0, 0) };
function signalSync(t) {
  const k = S.place; for (const q in LAG.holz) { LAG.holz[q].visible = (S.fires || S.smoke) && q === k; LAG.tuch[q].visible = S.panel && q === k; } for (const q in LAG.elt) LAG.elt[q].visible = S.elt && q === k;
  WELL.visible = S.elt && S.view !== 'in'; if (WELL.visible) { const e = eltPos(), L = []; for (let i = 0; i < 4; i++) { const u = ((t * 0.45 + i / 4) % 1), r = 0.3 + u * 4.2; L.push({ p: kreis(e.x, e.z, r, e.y + u * 3.4, 40), c: '#ffb300', a: (1 - u) * 0.95, closed: true }); } WELL.geometry = tubeGeo(L, WELL.geometry); }
  STRAHL.visible = S.mirror && LI.el > 0; if (STRAHL.visible) { const b = Math.pow(Math.max(0, Math.sin(t * 5.2)), 2), h = spieg.p, z = S.place === 'sea' ? V(-0.75, 0.24, 0.62) : V(0.96, 0.24, 0.1); STRAHL.geometry = tubeGeo([{ p: [h, h.clone().addScaledVector(z.normalize(), 420)], c: '#fff3b8', a: 0.18 + 0.75 * b }], STRAHL.geometry); }
}
function lagerSync(t) {
  const b = S.shel === 'built'; LAG.dach.visible = b; LAG.domG.visible = b; LAG.platt.visible = b; LAG.still.visible = S.still; BU.uLoch.value.z = S.still ? 1.3 : 0; LAG.tropf.position.y = -0.26 - 0.13 * Math.pow((t * 0.45) % 1, 2); LAG.spaten.visible = S.act === 'work' || S.still; LAG.domCut.forEach(([z, a], n) => { const c = S.cut || S.view === 'in'; z.visible = !c; a.visible = c; LAG['luft' + n].visible = S.vent; LAG['matte' + n].visible = S.mat; const l = LAG['kerze' + n]; l.intensity = b ? (0.55 + 0.05 * Math.sin(t * 9 + n * 2)) * lerp(1.7, 0.6, LI.day) : 0; });
  LAG.dachJ[1].visible = !(S.cut || S.view === 'in'); LAG.topf.visible = isP('jungle') && !S.walk; LAG.wasser.visible = true; if (isP('sea')) inselSync(t); signalSync(t);
}

/* ---------- Aufgeschobener Boden rings um den Bauch und vor der Nase ---------- */
for (const [k, c] of [['desert', '#92683f'], ['arctic', '#d5dfea'], ['jungle', '#4a3320']]) {
  const NU = 90, NV = 8, P = [], I = []; for (let i = 0; i <= NU; i++) { const a = i / NU * TAU, ca = Math.cos(a), sa = Math.sin(a), ex = ca > 0 ? 3.1 : 4.6, ez = 0.62; for (let j = 0; j <= NV; j++) { const u = j / NV, b = 0.55 + 1.05 * fbm(i * 0.35 % 31 + 3, 2, 2), w = 0.62 * b * (ca > 0.6 ? 1.35 : 1), x = 0.4 + ca * (ex + u * w), z = sa * (ez + u * w); P.push(x, HOEHE[k](x, z) - 0.04 + (k === 'arctic' ? 0.34 : 0.26) * b * Math.sin(Math.pow(1 - u, 0.7) * PI * 0.62) * (1 + 0.25 * vnoise(i * 0.9, j * 0.9)), z); if (i && j) { const q = i * (NV + 1) + j, r = q - NV - 1; I.push(r - 1, r, q - 1, r, q, q - 1); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const m = mesh(g, mStd(c, { roughness: 1, side: T.DoubleSide }), ORT[k]); m.castShadow = m.receiveShadow = true;
}
