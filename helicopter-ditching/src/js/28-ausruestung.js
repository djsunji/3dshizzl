// Ausrüstung: Notschwimmer an den Kufen (gepackt, beim Aufblasen, voll, eine Kammer geplatzt), Zusatzschwimmer oben an der Zelle, Rettungsinseln mit Dach
// und Treibanker, Schwimmweste und Atemgerät für die gläsernen Menschen. Grösse und Lage der Schwimmer kommen aus FLT und HIF in 05-rechnen.js.
const MATS = { blk: mStd('#1a1d21', { roughness: 0.7 }), gry: mStd('#8a939b', { roughness: 0.5, metalness: 0.4 }), wht: mStd('#eef1f3', { roughness: 0.4 }), org: mStd('#f2660f', { roughness: 0.6 }), gelb: mStd('#f4b80c', { roughness: 0.5, envMapIntensity: 0.6 }), naht: mStd('#c98a06', { roughness: 0.7 }), rot: mStd('#d8262c', { roughness: 0.6 }), leine: mStd('#f3ead0', { roughness: 0.8 }), pack: mStd('#c9ccc4', { roughness: 0.8 }) };
const bag = (len, r, mat) => { const g = group(null), n = 3, l = len / n; for (let i = 0; i < n; i++) mesh(new T.CapsuleGeometry(r * 0.985, Math.max(0.02, l - r * 0.9), 8, 26), mat, g, [(i - 1) * l, 0, 0], [0, 0, PI / 2]).castShadow = true; for (const s of [-0.5, 0.5]) { const t = mesh(new T.TorusGeometry(r * 0.9, r * 0.07, 8, 30), MATS.naht, g, [s * l, 0, 0], [0, PI / 2, 0]); t.castShadow = false; } g.traverse(o => { o.raycast = () => {}; }); return g; };
/* ---------- Schwimmer an den Kufen: vier Doppelschläuche, je zwei Kammern (vorn und hinten) ---------- */
const FLO = group(null), FLK = [], PACK = group(null);          // werden in 30-heli.js an die Zelle gehängt
for (const z of [-FLT.z, FLT.z]) for (const x of FLT.x) for (const k of [0.5, -0.5]) { const g = bag(FLT.len / 2 + 0.06, FLT.r, MATS.gelb); g.position.set(x + k * FLT.len / 2, FLT.y, z); FLO.add(g); FLK.push({ g, x: x + k * FLT.len / 2, z, bad: z > 0 && x === FLT.x[1] && k < 0 }); }
{ const B = bauer(); for (const z of [-1.24, 1.24]) for (const x of [-1.0, 1.3]) { B.add(new T.CapsuleGeometry(0.115, 1.3, 6, 14), MATS.pack, [x, 0.17, z], [0, 0, PI / 2]); for (const d of [-0.5, 0, 0.5]) B.add(new T.TorusGeometry(0.118, 0.014, 6, 18), MATS.blk, [x + d, 0.17, z], [0, PI / 2, 0]); } B.end(PACK); }
// Verpackte Inseln aussen an der Kufe, zwischen den Schwimmern; Druckflasche für das Gas
const IPACK = [-1, 1].map(s => { const g = group(null), B = bauer(); B.add(new T.CapsuleGeometry(0.13, 0.42, 6, 16), MATS.org, [0.16, 0.24, s * 1.32], [0, 0, PI / 2]); B.end(g); return g; });
/* ---------- Zusatzschwimmer hoch an der Zelle, damit der gekenterte Hubschrauber auf der Seite schwimmt ---------- */
const HOCH = group(null); for (const s of [-1, 1]) { const g = bag(HIF.len, HIF.r, MATS.org); g.position.set(HIF.x, HIF.y, s * HIF.z); HOCH.add(g); }
function floatSync(fl, cfg) {
  const none = cfg === 'none', k = none ? 0 : fl; PACK.visible = k < 0.05; FLO.visible = k >= 0.05;
  FLK.forEach(({ g, x, z, bad }, i) => { const w = clamp(k * 1.25 - (i % 4) * 0.06, 0.05, 1), b = bad && cfg === 'fail', e = b ? 0.3 : 0.32 + 0.68 * w; g.scale.set(0.6 + 0.4 * w, e * (b ? 0.55 : 1), e * (b ? 1.5 : 1)); const s = Math.sign(z); g.position.set(x, lerp(0.17, FLT.y, w) - (b ? 0.28 : 0), s * lerp(1.24, FLT.z, w)); g.rotation.x = b ? 0.3 * Math.sin(S.t * 1.7) : 0; });
  HOCH.visible = cfg === 'high' && k > 0.05; HOCH.children.forEach(g => { const w = clamp(k * 1.2, 0.05, 1); g.scale.set(0.5 + 0.5 * w, 0.25 + 0.75 * w, 0.25 + 0.75 * w); });
}

/* ---------- Rettungsinseln (wie in survival/src/js/32-lager.js): zwei Schläuche, Boden, Bogen, halbes Dach, Wassertaschen, Halteleine, Treibanker ---------- */
const INS = { R: 1.42, r: 0.2 };
function insel(sd) {
  const G = group(scene), gu = mStd('#20262d', { roughness: 0.55 }), ge = MATS.gelb, da = mStd('#ff5f14', { roughness: 0.65, side: T.DoubleSide, transparent: true, opacity: 0.6, depthWrite: false }), dn = o => { o.traverse(m => { m.raycast = () => {}; }); };
  for (const [y, m] of [[0.12, gu], [0.47, ge]]) mesh(new T.TorusGeometry(INS.R, INS.r, 16, 48), m, G, [0, y, 0], [PI / 2, 0, 0]).castShadow = true; mesh(new T.CylinderGeometry(INS.R, INS.R, 0.06, 40), mStd('#2f4152', { roughness: 0.8 }), G, [0, 0.05, 0]).receiveShadow = true;
  const lauf = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, k = Math.abs(Math.sin(a * 6)); lauf.push(V(Math.cos(a) * (INS.R + 0.21 + 0.05 * (1 - k)), 0.47 - 0.16 * k, Math.sin(a) * (INS.R + 0.21 + 0.05 * (1 - k)))); } mesh(new T.TubeGeometry(new T.CatmullRomCurve3(lauf), 90, 0.012, 5), MATS.leine, G);
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.4; mesh(new T.CylinderGeometry(0.19, 0.14, 0.45, 12, 1, true), mStd('#2a3139', { side: T.DoubleSide }), G, [Math.cos(a) * 1.05, -0.2, Math.sin(a) * 1.05]); }
  // Bogen und Dach auf der Seite weg vom Hubschrauber: der Einstieg bleibt offen
  const dach = group(G), bog = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * PI; bog.push(V(Math.cos(a) * 1.4, 0.58 + Math.sin(a) * 1.05, 0)); } mesh(new T.TubeGeometry(new T.CatmullRomCurve3(bog), 40, 0.075, 10), ge, dach).castShadow = true;
  const N = 26, M = 12, g = new T.PlaneGeometry(1, 1, N, M), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = (sd > 0 ? 0 : PI) + (p.getX(i) + 0.5) * PI, t = p.getY(i) + 0.5, x = Math.cos(a) * 1.44, z = Math.sin(a) * 1.44 * (1 - t), rr = Math.min(1, Math.hypot(x, z) / 1.44), b = 1 + 0.02 * Math.sin(a * 22) * Math.sin(t * PI); p.setXYZ(i, x * b, 0.58 + 1.04 * Math.pow(1 - rr * rr, 0.5) * b, z * b); } g.computeVertexNormals(); mesh(g, da, dach).castShadow = true;
  const elt = group(G, [0.95, 0.62, sd * 0.95]), B = bauer(); B.cyl(MATS.gelb, 0.05, 0.06, 0.24, 0, 0.12, 0, 12); B.cyl(MATS.blk, 0.006, 0.004, 0.55, 0, 0.5, 0, 6); B.end(elt); elt.scale.setScalar(1.5); dn(G); G.visible = false; return { G, dach, elt, sd, k: 0, p: V(0, 0, 0) };
}
const RAFT = { 1: insel(1), '-1': insel(-1) }, LEINE = tubes(2.4); LEINE.renderOrder = 6; scene.add(LEINE);
const ankerSchirm = () => { const s = mesh(new T.LatheGeometry([[0.08, 0.95], [0.2, 0.78], [0.38, 0.45], [0.5, 0]].map(p => new T.Vector2(...p)), 22), mStd('#ff7a2a', { side: T.DoubleSide, roughness: 0.8 }), scene); s.raycast = () => {}; s.visible = false; return s; }, ANK = [ankerSchirm(), ankerSchirm(), ankerSchirm()];

/* ---------- Schwimmweste (gepackt am Kragen, voll) und Atemgerät ---------- */
const WESTE = { g: mStd('#ffb703', { roughness: 0.55, emissive: lin('#7a4a00'), emissiveIntensity: 0.25 }), s: mStd('#2a2f36', { roughness: 0.8 }) };
function weste(p) {
  const g = group(p.userData.up), v = [-1, 1].map(s => { const m = mesh(new T.CapsuleGeometry(0.062, 0.26, 6, 14), WESTE.g, g, [0.128, 0.47, s * 0.075], [0, 0, 0.1]); m.scale.set(0.8, 1, 1); return m; }), k = mesh(new T.TorusGeometry(0.105, 0.056, 10, 24, 4.4), WESTE.g, g, [-0.005, 0.67, 0], [PI / 2, 0, 0.94]); k.scale.set(1, 1.05, 0.9);
  const b = mesh(new T.TorusGeometry(0.15, 0.014, 6, 26), WESTE.s, g, [0, 0.3, 0], [PI / 2, 0, 0]); b.scale.set(0.86, 1.12, 1.6); g.traverse(m => { m.raycast = () => {}; });
  return f => { v.forEach((m, i) => { const s = i ? 1 : -1; m.scale.set(lerp(0.38, 1.18, f), lerp(0.75, 1.08, f), lerp(0.55, 1.12, f)); m.position.set(lerp(0.112, 0.165, f), 0.47, s * lerp(0.068, 0.085, f)); }); k.scale.set(lerp(0.98, 1.18, f), lerp(1, 1.2, f), lerp(0.3, 1.25, f)); };
}
function atemgeraet(p) {   // Mundstück, Schlauch, kleine Flasche an der Brust
  const u = p.userData, h = group(u.hd), m = mesh(new T.SphereGeometry(0.026, 16, 12), WESTE.s, h, [0.112, 0.036, 0]); m.scale.set(0.8, 0.9, 1.3); mesh(new T.TorusGeometry(0.012, 0.006, 6, 14), MATS.rot, h, [0.107, 0.078, 0], [0, 0, 0]); const pts = [[0.13, 0.03, 0], [0.17, -0.04, -0.03], [0.15, -0.16, -0.08], [0.125, -0.26, -0.1]].map(q => V(...q)); mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 20, 0.0085, 6), WESTE.s, h);
  const f = mesh(new T.CapsuleGeometry(0.026, 0.13, 6, 12), MATS.rot, u.up, [0.14, 0.33, -0.1]); for (const o of [h, f]) o.traverse(q => { q.raycast = () => {}; }); return on => { h.visible = on; f.visible = on || p.userData._ebs; };
}
