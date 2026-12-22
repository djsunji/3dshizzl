/* F-22A, Teil 12: Flügel mit Vorderklappen, Flaperons und Querrudern, Höhenleitwerk als Ganzes beweglich, Seitenruder, dazu die Waffenschächte mit Klappen und Lenkwaffen.
   Eine Bremsklappe gibt es nicht: Zum Bremsen gehen die Querruder hoch, die Flaperons ab und beide Seitenruder nach aussen. Grösste Ausschläge sind Lehrwerte, die Klappenstellung 35° stammt
   aus dem Flugversuchsbericht von 1999. setSurfaces(E) stellt alle Flächen ein, setBays(E) die Schächte. */
const P_WING = part('wings', 'airframe'), P_LEF = part('leading-edge-flaps', 'ctl'), P_TEF = part('flaperons', 'ctl'), P_AIL = part('ailerons', 'ctl'), P_STAB = part('stabilators', 'ctl'), P_RUD = part('rudders', 'ctl');
const P_MB = part('main-weapon-bays', 'stores'), P_SB = part('side-weapon-bays', 'stores'), P_RF = part('medium-range-missiles', 'stores'), P_IR = part('short-range-missiles', 'stores'), P_XT = part('external-tanks', 'stores');
const XTANK = new T.Group(); P_XT.g.add(XTANK);
const HINGE = { lef: [], fla: [], ail: [], stab: [], rud: [] }, BAY = { main: [], side: [], rail: [], room: null };
const wingP = (s, z, d, side) => { const le = WING.le(z), te = WING.te(z); return V(X(d), WING.y(z) + side * wingT(z, (d - le) / (te - le)), s * z); };
/* Flügelstück zwischen zwei Tiefenlinien da(z) und db(z) */
function wingSeg(s, z0, z1, da, db, nz, round) {
  const R = [], N = 12; for (let i = 0; i <= (nz || 10); i++) {
    const z = lerp(z0, z1, i / (nz || 10)), a = da(z), b = Math.max(a + 0.01, db(z)), r = []; for (let k = 0; k <= N; k++) { const f = k / N; r.push(wingP(s, z, lerp(a, b, round ? f * f : f), 1)); } for (let k = N; k >= 0; k--) { const f = k / N; r.push(wingP(s, z, lerp(a, b, round ? f * f : f), -1)); }
    if (!round) { const t = wingT(z, (a - WING.le(z)) / (WING.te(z) - WING.le(z))); r.push(V(X(a) + t * 0.6, WING.y(z) - t * 0.55, s * z)); r.push(V(X(a) + t * 0.8, WING.y(z), s * z)); r.push(V(X(a) + t * 0.6, WING.y(z) + t * 0.55, s * z)); }                      // runde Nase der Ruder
    R.push(r);
  } return loft(R, { solid: true, capA: true, capB: true, uvf: planUV });
}
const sfc = (host, geo) => { const m = new T.Mesh(geo, MAT.plan); host.add(m); return m; };
[0, 1].forEach(i => {
  const s = i ? 1 : -1, W = WING, g = 0.012;
  /* Kasten, vorne an der Wurzel und an der Spitze bis zur Kante durchgezogen */
  sfc(P_WING.g, wingSeg(s, W.z0, W.z1 - 0.12, W.h1, z => Math.min(W.h2(z) - 0.02, W.te(z)), 24)); sfc(P_WING.g, wingSeg(s, W.z0, W.zr + 0.02, W.le, z => W.h1(z) + 0.01, 4, true)); sfc(P_WING.g, wingSeg(s, W.z0, W.zr, z => W.h2(z) - 0.03, W.te, 4)); sfc(P_WING.g, wingSeg(s, W.za + g, W.z1 - 0.12, z => Math.min(W.h2(z) - 0.03, W.te(z) - 0.02), W.te, 6)); sfc(P_WING.g, wingSeg(s, W.z1 - 0.12, W.z1, W.le, W.te, 3, true));
  /* Vorderklappe */
  { const q = [W.zr + 0.04, W.z1 - 0.14], h = hinge(V(X(W.h1(q[0])), W.y(q[0]) - 0.09, s * q[0]), V(X(W.h1(q[1])), W.y(q[1]) - 0.03, s * q[1]), V(1, 0, 0)); sfc(h, wingSeg(s, q[0], q[1], W.le, z => W.h1(z) - 0.006, 16, true)); P_LEF.g.add(h.g); HINGE.lef.push([h.pivot, -s]); }
  /* Flaperon innen, Querruder aussen; beide mit Spalt */
  const te = (z0, z1, host, key) => { const h = hinge(V(X(W.h2(z0) + 0.03), W.y(z0) - 0.06, s * z0), V(X(W.h2(z1) + 0.03), W.y(z1) - 0.04, s * z1), V(1, 0, 0)); sfc(h, wingSeg(s, z0, z1, z => W.h2(z) + 0.03, W.te, 10)); host.add(h.g); HINGE[key].push([h.pivot, s, i]); };
  te(W.zr + 0.02, W.zs - g, P_TEF.g, 'fla'); te(W.zs + g, W.za, P_AIL.g, 'ail');
  /* Hoheitszeichen: oben links, unten rechts */
  { const side = i ? -1 : 1, zc = 4.55, dc = W.h1(zc) + 0.95; decal(P_WING.g, (u, v) => { const z = zc + lerp(-0.62, 0.62, u), d = dc + lerp(-0.31, 0.31, v), p = wingP(s, z, d + (z - zc) * 0.0, side); p.y += side * 0.006; return p; }, V(0, side, 0), STAR); }
  /* Höhenleitwerk: dreht als Ganzes um einen Zapfen im Träger. Die Vorderkante ist innen ausgeschnitten, damit sie an der Flügelhinterkante vorbeikommt */
  const S = { y: 2.22, p: 16.75 }, st = new T.Group(); st.position.set(X(S.p), S.y, s * 1.95); P_STAB.g.add(st); const piv = new T.Group(); st.add(piv); HINGE.stab.push([piv, s, i]);
  const le = z => z < 4.36 ? Math.max(14.95 + (z - 1.95) * 0.917, z < 2.75 ? W.te(z) + 0.09 : 0) : lerp(17.16, 17.45, (z - 4.36) / 0.06), ten = z => z < 3.2 ? lerp(18.55, 18.92, (z - 1.95) / 1.25) : lerp(18.92, 17.72, (z - 3.2) / 1.22), zs = [1.86, 2.0, 2.2, 2.4, 2.6, 2.7, 2.8, 3.0, 3.18, 3.22, 3.5, 3.8, 4.1, 4.3, 4.36, 4.42], R = zs.map(z => { const a = le(Math.max(1.95, z)), b = ten(Math.max(1.95, z)), t = lerp(0.052, 0.035, (z - 1.86) / 2.56), r = []; for (let k = 0; k <= 14; k++) { const f = Math.pow(k / 14, 1.7); r.push(V(X(lerp(a, b, f)), S.y + airfoil(f) * (b - a) * t, s * z)); } for (let k = 14; k >= 0; k--) { const f = Math.pow(k / 14, 1.7); r.push(V(X(lerp(a, b, f)), S.y - airfoil(f) * (b - a) * t, s * z)); } return r; });
  const geo = loft(R, { solid: true, capA: true, capB: true, uvf: planUV }); geo.translate(-X(S.p), -S.y, -s * 1.95); piv.add(new T.Mesh(geo, MAT.plan)); st.add(mesh(new T.CylinderGeometry(0.075, 0.075, 0.5, 20).rotateX(PI / 2), MAT.titan, 0, 0, -s * 0.2));
  /* Seitenruder */
  { const u0 = 0.085, u1 = 0.945, h = hinge(finP(s, u0, FIN.cr + 0.01, 0), finP(s, u1, FIN.cr + 0.01, 0), V(1, 0, 0)); h.add(new T.Mesh(finSeg(s, u0, u1, FIN.cr + 0.006, 1), MAT.finM)); P_RUD.g.add(h.g); HINGE.rud.push([h.pivot, i]); }
});

/* ---------- Waffenschächte: zwei grosse im Bauch mit je drei Mittelstreckenlenkwaffen, je ein kleiner in der Seite des Einlaufs mit einer Kurzstreckenlenkwaffe ---------- */
(function () {
  const body = (host, x, y, z, L, r, fins, seek) => { const m = new T.Group(); m.position.set(x, y, z); host.add(m); m.add(new T.Mesh(revolve([[0, 0], [r * 0.55, 0.05], [r, seek], [r, L - 0.03], [r * 0.85, L], [0, L]], { axis: 'x', seg: 28 }).rotateY(PI), MAT.missile)); m.add(mesh(new T.SphereGeometry(r * 0.62, 18, 12), MAT.black, -0.045, 0, 0));
    fins.forEach(f => { for (let k = 0; k < 4; k++) { const b = bladeP([[-f[0], r * 0.6], [-f[0] - f[3], r + f[2]], [-f[0] - f[1], r + f[2]], [-f[0] - f[1], r * 0.6]], 0.008, MAT.missile), q = new T.Group(); q.rotation.x = PI / 4 + k * PI / 2; q.add(b); m.add(q); } }); [[0.28, 0xb98a2a], [0.52, 0x6b5a34]].forEach(c => m.add(mesh(new T.CylinderGeometry(r * 1.012, r * 1.012, 0.05, 24, 1, true).rotateZ(PI / 2), M(c[1], { roughness: 0.6 }), -L * c[0], 0, 0))); return m; };
  const d0 = 7.5, d1 = 11.33, zi = 0.045, zo = 1.262, yR = 1.47, nD = 24, yb = d => bellyY(d);
  BAY.white = M(0xd9dcda, { roughness: 0.6, side: T.DoubleSide }); const W = BAY.white, wall = (a, b, c, e) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([a, b, c, e].flatMap(p => [p.x, p.y, p.z]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); return new T.Mesh(g, W); };
  [1, -1].forEach(s => {
    /* Schacht: Decke, Wände, Rippen, Leitungen */
    const q = (d, y, z) => V(X(d), y, s * z); P_MB.g.add(wall(q(d0, yR, zi), q(d1, yR, zi), q(d1, yR, zo), q(d0, yR, zo))); [zi, zo].forEach(z => P_MB.g.add(wall(q(d0, yb(d0), z), q(d1, yb(d1), z), q(d1, yR, z), q(d0, yR, z)))); [d0, d1].forEach(d => P_MB.g.add(wall(q(d, yb(d), zi), q(d, yb(d), zo), q(d, yR, zo), q(d, yR, zi))));
    for (let k = 1; k < 8; k++) P_MB.g.add(box(0.03, 0.05, zo - zi, MAT.alu, X(lerp(d0, d1, k / 8)), yR - 0.025, s * (zi + zo) / 2)); [0.1, 0.62, 1.2].forEach((z, k) => P_MB.g.add(rod(q(d0 + 0.05, yR - 0.06, z), q(d1 - 0.05, yR - 0.06, z), 0.014, [MAT.s_hyd1, MAT.s_elec, MAT.alu][k], 8)));
    /* Klappen: je Schacht zwei, aussen angeschlagen */
    [[zi, 0.65, 1], [zo, 0.66, -1]].forEach(p => { const h = hinge(V(X(d0), yb(d0) - 0.004, s * p[0]), V(X(d1), yb(d1) - 0.004, s * p[0]), V(0, 0, 1)), Pf = o => (u, v) => { const d = lerp(d0 - 0.05, d1 + 0.05, u), z = lerp(p[0], p[1], v), zig = v > 0.999 ? 0 : 0; return V(X(d), yb(d) - 0.004 + o, s * (z + zig)); };
      h.add(new T.Mesh(surf(Pf(0), nD, 4, { out: V(0, -1, 0), uv: (u, v) => planUV(Pf(0)(u, v)) }), MAT.body)); h.add(new T.Mesh(surf(Pf(0.022), nD, 4, { out: V(0, 1, 0) }), W)); P_MB.g.add(h.g); BAY.main.push([h.pivot, s * p[2]]); });
    /* drei Lenkwaffen je Seite an ausfahrbaren Werfern, versetzt */
    [0.25, 0.64, 1.03].forEach((z, k) => { const r = new T.Group(); P_RF.g.add(r); const y = 1.27, dx = k === 1 ? 7.56 : 7.64; body(r, X(dx), y, s * z, 3.66, 0.089, [[1.7, 0.34, 0.10, 0.30], [3.3, 0.28, 0.105, 0.18]], 0.42); [8.7, 10.0].forEach(d => r.add(box(0.2, 0.05, 0.07, MAT.dark, X(d), y + 0.115, s * z))); BAY.rail.push({ g: r, v: V(0, -1, 0), k: 0.30, main: true }); });
    /* Seitenschacht: dunkles Feld auf der Haut, zwei Klappen, eine Lenkwaffe an einem Ausleger */
    const e0 = 8.2, e1 = 11.42, Q = (o) => (d, t) => { const y = lerp(2.02, 1.42, t); return V(X(d), y - o * 0.75, s * (sideAt(wideC, d, y) + o * 0.65)); }, K = Q(0.004); P_SB.g.add(BAY['room' + s] = new T.Mesh(surf((u, v) => K(lerp(e0, e1, u), v), 20, 3, { out: V(0, -0.5, s) }), MAT.bay));
    [[0, 0.5, 1], [1, 0.5, -1]].forEach(p => { const h = hinge(Q(0.008)(e0, p[0]), Q(0.008)(e1, p[0]), V(0, 0, 1)), f = o => (u, v) => Q(o)(lerp(e0, e1, u), lerp(p[0], p[1], v)); h.add(new T.Mesh(surf(f(0.010), 20, 3, { out: V(0, -0.5, s), uv: (u, v) => planUV(f(0)(u, v)) }), MAT.body)); h.add(new T.Mesh(surf(f(0.002), 20, 3, { out: V(0, 0.5, -s) }), W)); P_SB.g.add(h.g); BAY.side.push([h.pivot, s * p[2]]); });
    const r = new T.Group(); P_IR.g.add(r); const c = Q(0)(9.8, 0.5); body(r, X(8.3), c.y + 0.02, c.z - s * 0.12, 3.02, 0.0635, [[0.62, 0.14, 0.09, 0.08], [2.62, 0.34, 0.11, 0.2]], 0.12); [9.2, 10.3].forEach(d => r.add(rod(V(X(d), c.y + 0.06, c.z - s * 0.14), V(X(d) + 0.12, c.y + 0.32, c.z - s * 0.5), 0.022, MAT.alu, 10))); r.add(box(1.5, 0.05, 0.05, MAT.dark, X(9.75), c.y + 0.10, c.z - s * 0.15)); BAY.rail.push({ g: r, v: V(0, -0.5, s * 0.86).normalize(), k: 0.52, main: false });
  });
  P_MB.g.add(new T.Mesh(surf((u, v) => { const d = lerp(d0 - 0.06, d1 + 0.06, u); return V(X(d), yb(d), lerp(-zi, zi, v)); }, 20, 2, { out: V(0, -1, 0), uv: () => [0.4, 0.2] }), MAT.body));
})();
/* Zwei Aussentanks mit je 600 US gal an Trägern unter dem Flügel, nur zum Vergleich sichtbar (E.ext) */
[1, -1].forEach(s => {
  const L = 6.3, r = 0.42, z = 3.35, y = 1.42, d = 9.6, g = new T.Mesh(revolve([[0, 0], [0.10, 0.12], [0.24, 0.55], [0.36, 1.15], [r, 1.9], [r, 3.9], [0.35, 4.9], [0.2, 5.75], [0.05, L], [0, L]], { axis: 'x', seg: 36 }).rotateY(PI), MAT.missile); g.position.set(X(d), y, s * z); XTANK.add(g);
  const p = bladeP([[X(10.9), y + 0.38], [X(14.0), y + 0.36], [X(14.3), WING.y(z) - 0.05], [X(10.5), WING.y(z) - 0.05]], 0.13, MAT.missile); p.position.z = s * z; XTANK.add(p);
  [1, -1].forEach(q => { const f = bladeP([[X(d + 5.0), 0.28], [X(d + 5.6), 0.62], [X(d + 6.1), 0.62], [X(d + 6.0), 0.1]], 0.02, MAT.missile), h = new T.Group(); h.position.set(0, y, s * z); h.rotation.x = q * 1.9; h.add(f); XTANK.add(h); });
});
function setSurfaces(E) {
  HINGE.lef.forEach(q => { q[0].rotation.z = q[1] * E.lef * D2R; }); HINGE.fla.forEach(q => { q[0].rotation.z = q[1] * E.fla[q[2]] * D2R; }); HINGE.ail.forEach(q => { q[0].rotation.z = q[1] * E.ail[q[2]] * D2R; });
  HINGE.stab.forEach(q => { q[0].rotation.z = E.stab[q[2]] * D2R; });                                 // Hinterkante nach unten = positiv = Nase der Flosse nach oben
  HINGE.rud.forEach(q => { q[0].rotation.z = E.rud[q[1]] * D2R; });
}
function setBays(E) {
  XTANK.visible = !!E.ext;
  BAY.main.forEach(q => { q[0].rotation.z = -q[1] * sstep(0, 0.75, E.bay) * 96 * D2R; }); BAY.side.forEach(q => { q[0].rotation.z = q[1] * sstep(0, 0.6, E.side) * 100 * D2R; });
  BAY.rail.forEach(q => { q.g.position.copy(q.v).multiplyScalar(q.k * sstep(0.6, 1, q.main ? E.bay : E.side)); if (!q.main) q.g.visible = E.side > 0.05 || S.skin < 0.6; }); [1, -1].forEach(s => { BAY['room' + s].visible = E.side > 0.01; });
}
