// Teil «eng»: Dejans LEAP-1A (../../a321neo/leap1a-geo.js), vordere Hälfte weggeschnitten. Sechs Lager in drei Kammern, Ölleitungen mit Strömung.
const KE = 6, H2 = Math.PI / 6;
const BRG = [['1', 'R', 0.435, 0.121, 'A', 1], ['2', 'B', 0.79, 0.0955, 'A', 1], ['3', 'B', 0.998, 0.099, 'A', 2], ['3R', 'R', 1.035, 0.099, 'A', 2], ['4', 'R', 2.345, 0.093, 'B', 2], ['5', 'R', 3.09, 0.0735, 'C', 1]];
const SUMP = { A: [[0.36, 0.06], [0.36, 0.17], [0.52, 0.2], [0.72, 0.235], [0.9, 0.175], [1.09, 0.125], [1.09, 0.07]], B: [[2.27, 0.066], [2.27, 0.155], [2.42, 0.165], [2.42, 0.066]], C: [[3.0, 0.052], [3.0, 0.145], [3.17, 0.145], [3.17, 0.0], [3.15, 0.0], [3.15, 0.052]] };
function makeEng(parent) {
  const g = group(parent), U = { g }, e = group(g); e.scale.setScalar(KE); const LEAP = window.buildLEAP1A(Math.min(2, devicePixelRatio || 1)), BY = LEAP.byId; e.add(LEAP.root); const CUT = [new T.Plane(V(0, 0, -1), 0)];
  for (const c of LEAP.comps) { const keep = ['oil', 'agb'].includes(c.id); c.mats.forEach(m => { if (m.userData.clip && !keep) m.clippingPlanes = CUT; }); }
  LEAP.getFlame().clippingPlanes = CUT; for (const k of ['fire', 'start', 'mounts', 'pylon', 'eec', 'fuel', 'acc', 'sens', 'bleed', 'ign', 'fancowl', 'reverser', 'corecowl', 'inlet']) if (BY[k]) BY[k].g.visible = false;
  // Lager kräftig, damit man sie im Schnitt sofort findet
  BY.brg.mats.forEach(m => { if (m.emissive) { m.emissive = lin('#ff9a1a'); m.emissiveIntensity = 0.55; } });
  // die drei Kammern als goldene Hülle hinter dem Schnitt
  U.room = {}; for (const k in SUMP) { const m = new T.MeshBasicMaterial({ color: lin('#ffb52e'), transparent: true, opacity: 0.3, depthWrite: false, side: T.DoubleSide }), s = new T.Shape(SUMP[k].map(p => new T.Vector2(p[0], p[1]))), G = new T.ShapeGeometry(s); U.room[k] = m; for (const y of [1, -1]) { const q = mesh(G, m, e, [0, 0, 0.004]); q.scale.y = y; q.renderOrder = 5; } }
  // Leitungen: Punkte [s, r, Uhrzeit] wie in leap1a-geo.js
  const P = a => a.map(([s, r, h]) => [s, r * Math.cos(h * H2), -r * Math.sin(h * H2)]), F = { size: 0.03, rad: 0.006, v: 0.32 }, mk = (pts, n, col, o) => flow(e, crv(P(pts)), Object.assign({ n, col }, F, o));
  const mP = new T.MeshStandardMaterial({ color: lin('#e0891b'), metalness: 0.4, roughness: 0.45, transparent: true, opacity: 0.5, depthWrite: false }), tube = (pts, r, m) => { const q = new T.Mesh(new T.TubeGeometry(crv(P(pts)), 90, r, 10, false), m || mP); q.renderOrder = 3; e.add(q); };
  const LU = [0.93, 1.075, 7.05], IA = [LU, [0.90, 1.06, 6.5], [0.865, 1.0, 6.0], [0.85, 0.80, 6.0], [0.845, 0.62, 6.0], [0.85, 0.50, 6.0], [0.86, 0.36, 6.0], [0.87, 0.2, 6.0]], IB = [LU, [1.0, 1.05, 6.3], [1.005, 0.98, 6.0], [0.99, 0.80, 6.0], [0.985, 0.64, 6.0], [1.02, 0.56, 6.05], [1.15, 0.47, 6.15], [1.40, 0.37, 6.2], [1.80, 0.41, 6.2], [2.10, 0.385, 6.2], [2.30, 0.385, 6.2], [2.35, 0.27, 6.1], [2.345, 0.13, 6.0]], IC = [[2.26, 0.386, 6.2], [2.55, 0.50, 6.2], [2.85, 0.60, 6.2], [3.04, 0.625, 6.2], [3.108, 0.56, 6.1], [3.1, 0.3, 6.0], [3.09, 0.11, 6.0]];
  const back = (pts, d) => pts.slice().reverse().map(([s, r, h]) => [s + d, r + (r > 0.3 ? 0.03 : 0), h - 0.12]), OA = back(IA, -0.05), OB = back(IB, 0.03), OC = back(IC, 0.03); tube(IA, 0.011); tube(IB, 0.011); tube(IC, 0.011); const mB = mP.clone(); mB.color = lin('#c2441a'); tube(OA, 0.013, mB); tube(OB, 0.013, mB); tube(OC, 0.013, mB);
  U.in = [mk(IA, 34, '#ffd35a'), mk(IB, 64, '#ffd35a'), mk(IC, 30, '#ffd35a')]; U.out = [mk(OA, 30, '#ff6a2e'), mk(OB, 56, '#ff6a2e'), mk(OC, 28, '#ff6a2e')];
  const TK = []; for (let h = 3.5; h <= 6.7; h += 0.4) TK.push([0.69, 1.09, h]); U.in.push(mk([[0.6, 1.08, 3.42], ...TK, [0.87, 1.1, 6.9], [0.92, 1.12, 7.0]], 40, '#ffd35a', { rad: 0.004 })); U.out.push(mk([[0.92, 1.12, 6.6], ...TK.map(p => [0.725, 1.11, p[2]]).reverse(), [0.67, 1.11, 3.42]], 40, '#ff6a2e', { rad: 0.004 }));
  // Entlüftung: Luft aus den Kammern durch die hohle Welle nach hinten
  U.vent = [flow(e, [crv([[0.45, 0.1, 0.02], [0.6, 0.05, 0.02], [0.9, 0.0, 0.02], [2, 0, 0.02], [3.3, 0, 0.02], [4.15, 0, 0.02]]), crv([[2.345, 0.08, 0.02], [2.45, 0.03, 0.02], [2.7, 0, 0.02], [3.4, 0, 0.02], [4.15, 0, 0.02]]), crv([[3.12, 0.1, 0.02], [3.16, 0.03, 0.02], [3.3, 0, 0.02], [4.15, 0, 0.02]])], { n: 84, size: 0.034, rad: 0.012, v: 0.6, col: '#9fe3ff' })];
  // Spritzer an jedem Lager
  const D = dots(e, 210, 0.11), DR = [], rr = rng(5), gc = lin('#ffbf3a'); for (let i = 0; i < 210; i++) DR.push({ b: BRG[i % 6], a: (i & 2 ? 1 : -1), u: rr(), k: 0.6 + rr() * 0.8, q: rr() - 0.5 });
  let a1 = 0, a2 = 0; U.pt = { tank: P([[0.52, 1.19, 3]])[0].map(v => v * KE), lu: P([LU])[0].map(v => v * KE) };
  // Kammer A: Getriebekasten weg und Niederdrucktrommel aufgeschnitten, sonst verdecken sie das Lager 1
  let shut = false; const drum = BY.booster.mats.filter(m => m.userData.rotor); U.open = on => { if (on === shut) return; shut = on; BY.agb.g.visible = !on; drum.forEach(m => { m.clippingPlanes = on ? CUT : null; m.side = T.DoubleSide; m.needsUpdate = true; }); };
  U.upd = (s, dt) => { U.open(s.view === 'a'); const n = s.n / 100; a1 -= dt * n * 2.4; a2 -= dt * n * 5; LEAP.comps.forEach(q => { if (q.spool) q.rot.rotation.x = q.spool === 1 ? a1 : a2; }); LEAP.SPIN.forEach(x => { x.g.rotation.x = x.spool === 1 ? a1 : a2; }); LEAP.getFlame().opacity = 0.35 * n; const w = s.way; for (const f of U.in) { f.on = w === 'all' || w === 'in'; f.v = n; } for (const f of U.out) { f.on = w === 'all' || w === 'out'; f.v = n; } U.vent[0].on = w === 'vent'; U.vent[0].v = n;
    for (const k in U.room) U.room[k].opacity = 0.24 + 0.08 * Math.sin(UT.value * 2.2); DR.forEach((d, i) => { d.u = (d.u + dt * 0.9 * d.k * n) % 1; const [, , x, r] = d.b; D.put(i, x + d.q * 0.05 + d.q * 0.04 * d.u, d.a * r + (d.a > 0 ? 1 : -1) * 0.045 * d.u - 0.03 * d.u * d.u, 0.012, gc, w === 'vent' ? 0.15 : 0.9 * (1 - d.u), 0.55); }); D.done(); };
  return U;
}
