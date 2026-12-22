// Dampfkälteanlage (Vapour cycle), Dezimeter: geschlossener Kreis aus Verdichter, Verflüssiger, Sammler, Expansionsventil und Verdampfer.
// Oben der Kanal mit Aussenluft, unten der Kanal mit Kabinenluft.
const VAP = group(scene), VP = {}; {
  const g = VAP, L = VP.L = {}, coil = (y, tag) => {
    const c = group(g, [0, y, 0]), fin = new T.InstancedMesh(new T.BoxGeometry(0.035, 2.5, 2.3), mStd('#cdd6de', { metalness: 0.75, roughness: 0.35 }), 34), o = new T.Object3D(); for (let i = 0; i < 34; i++) { o.position.set(-1.9 + i * 0.115, 0, 0); o.updateMatrix(); fin.setMatrixAt(i, o.matrix); } fin.castShadow = fin.receiveShadow = true; c.add(fin); VP[tag + 'Fin'] = fin.material;
    for (const x of [-2.02, 2.02]) rbox(c, 0.1, 2.7, 2.4, steelM, [x, 0, 0], null, 0.03, 0.02); return c;
  };
  coil(4.6, 'con'); coil(-4.4, 'eva');
  // Schlange vor den Lamellen (Serpentinen)
  const serp = (y0, dir) => { const P = [], n = 5; for (let i = 0; i < n; i++) { const y = y0 + dir * (1.0 - i * 0.5), a = i % 2 ? 2.3 : -2.3; P.push([a, y, 1.28], [-a, y, 1.28]); } return P; };
  const cs = serp(4.6, 1), es = serp(-4.4, -1);
  L.con = line(g, [[-6.2, 1.5, 0], [-6.2, 5.6, 0], [-4.4, 5.6, 0], [-3.4, 5.6, 1.28], ...cs, [3.4, 3.6, 1.28], [4.4, 3.6, 0], [6.2, 3.6, 0], [6.2, 2.5, 0]], 0.17, { rad: 0.25, v: 2.4, size: 0.12, bands: [0.01, 0.99] });
  L.liq = line(g, [[6.2, 0.5, 0], [6.2, -1.2, 0]], 0.17, { v: 1.4, size: 0.12, bands: [0.01] }); L.eva = line(g, [[6.2, -1.9, 0], [6.2, -5.4, 0], [4.4, -5.4, 0], [3.4, -5.4, 1.28], ...es.map(p => [-p[0], p[1], p[2]]), [-3.4, -3.4, 1.28], [-4.4, -3.4, 0], [-6.2, -3.4, 0], [-6.2, -1.7, 0]], 0.17, { rad: 0.25, v: 2.4, size: 0.12, bands: [0.01, 0.99] });
  // Verdichter mit Motor: Hubkolben im Glaszylinder
  const c = group(g, [-6.2, -0.1, 0]); mesh(new T.CylinderGeometry(0.8, 0.8, 2.0, 44, 1, true), glassP('#cfe0ef', 0.22), c, [0, 0.5, 0]).renderOrder = 5; for (const y of [-0.5, 1.5]) add(c, rev([[0.16, -0.08], [0.98, -0.08], [0.98, 0.08], [0.16, 0.08]], steelM, { seg: 44 }), [0, y, 0]); VP.pist = group(c); add(VP.pist, rev([[0, -0.22], [0.76, -0.22], [0.76, 0.22], [0, 0.22]], MATS.head, { seg: 44 })); rod(VP.pist, [0, 0, 0], [0, -1.3, 0], 0.12, MATS.shaft);
  rbox(c, 1.7, 1.1, 1.5, actM, [0, -1.15, 0], null, 0.2, 0.08); const mo = add(c, rev([[0, 0], [0.62, 0], [0.62, 1.9], [0.5, 2.0], [0, 2.0]], mStd('#3a6ea8', { metalness: 0.4, roughness: 0.4 }), { seg: 40 }), [-0.8, -1.15, 0], [0, 0, Math.PI / 2]); void mo; VP.mot = group(c, [-2.85, -1.15, 0]); for (let i = 0; i < 5; i++) { const b = rbox(VP.mot, 0.04, 0.5, 0.2, MATS.bolt, [0, 0, 0], null, 0.02, 0.01); b.rotation.x = i / 5 * TAU; b.position.set(0, Math.cos(i / 5 * TAU) * 0.3, Math.sin(i / 5 * TAU) * 0.3); }
  // Sammler und Trockner mit Schauglas
  mesh(new T.CylinderGeometry(0.62, 0.62, 2.0, 44, 1, true), glassP('#cfe0ef', 0.24), g, [6.2, 1.5, 0]).renderOrder = 5; for (const y of [0.5, 2.5]) add(g, rev([[0.16, -0.08], [0.74, -0.08], [0.74, 0.08], [0.16, 0.08]], steelM, { seg: 44 }), [6.2, y, 0]); VP.pool = mesh(new T.CylinderGeometry(0.58, 0.58, 1.1, 44), new T.MeshPhysicalMaterial({ color: lin('#e0a234'), roughness: 0.05, transparent: true, opacity: 0.75, depthWrite: false }), g, [6.2, 1.1, 0]);
  VP.xv = valve(g, [6.2, -1.55, 0], [0, -1, 0], 0.3);
  // Luftkanäle
  const du = (y, w) => { for (const z of [-1.35, 1.75]) { const m = mesh(new T.PlaneGeometry(w, 3.1), z < 0 ? mStd('#cfd6dc', { metalness: 0.5, roughness: 0.45, side: T.DoubleSide }) : glassP('#cfe0ef', 0.1), g, [0, y, z]); if (z > 0) m.renderOrder = 5; else m.receiveShadow = true; } for (const s of [-1, 1]) rbox(g, w, 0.08, 3.1, mStd('#cfd6dc', { metalness: 0.5, roughness: 0.45 }), [0, y + s * 1.55, 0.2], null, 0.02, 0.01); };
  du(4.6, 9.0); du(-4.4, 9.0); const fan = (x, y) => { const f = group(g, [x, y, 0.1]); for (let i = 0; i < 6; i++) { const h = group(f); h.rotation.x = i / 6 * TAU; const b = rbox(h, 0.06, 1.05, 0.42, mStd('#4a5866', { metalness: 0.4, roughness: 0.4 }), [0, 0.72, 0], [0, 0.6, 0], 0.1, 0.02); void b; } rod(f, [-0.3, 0, 0], [0.3, 0, 0], 0.22, MATS.shaft); return f; }; VP.f1 = fan(-3.6, 4.6); VP.f2 = fan(-3.6, -4.4);
  const air = (y, w) => [-1.1, -0.4, 0.4, 1.1].flatMap(d => [-0.7, 0.7].map(z => curve([[-w, y + d, z], [-3, y + d, z], [3, y + d, z], [w, y + d, z]]))); L.a1 = flow(g, air(4.6, 7.4), { n: 96, size: 0.17, v: 3 }); L.a2 = flow(g, air(-4.4, 7.4), { n: 96, size: 0.17, v: 3 }); VAP.visible = false;
}
let vpT = 0;
function placeVap(s, dt, u) {
  vpT += dt * 7 * (0.35 + 0.65 * u); const L = VP.L; VP.pist.position.y = 0.55 + 0.6 * Math.cos(vpT); VP.mot.rotation.x = vpT; VP.f1.rotation.x -= dt * 9; VP.f2.rotation.x -= dt * 9; VP.xv.set(u); const v = 0.35 + 0.65 * u;
  L.con.upd([s.Th, s.Tl], v); L.con.f.set([[0, hx(s.Th)], [0.35, hx(60)], [1, hx(s.Tl)]]); L.liq.upd(s.Tl, v); L.eva.upd([s.Tc, s.Te], v, 0.4 + 0.6 * u); L.a1.set([[0, hx(35)], [0.4, hx(35)], [0.6, hx(50)], [1, hx(50)]]); L.a2.set([[0, hx(s.Tair)], [0.4, hx(s.Tair)], [0.6, hx(s.Tout)], [1, hx(s.Tout)]]); heat(VP.conFin, 65, 0.25); heat(VP.evaFin, s.Tc, 0.3);
}
