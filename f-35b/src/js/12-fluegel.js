/* F-35B, Teil 12: Flügel mit Vorderklappen und Flaperons, Höhenleitwerk als Ganzes beweglich, Seitenruder, dazu zwei Waffenschächte mit je einer Bombe und einer Lenkwaffe.
   Eine Bremsklappe gibt es nicht: Zum Bremsen gehen die Seitenruder nach aussen und die Flaperons gegeneinander. Grösste Ausschläge sind Lehrwerte. setSurfaces(E) stellt alle Flächen ein, setBays(E) die Schächte. */
const P_WING = part('wings', 'airframe'), P_LEF = part('leading-edge-flaps', 'ctl'), P_TEF = part('flaperons', 'ctl'), P_STAB = part('stabilators', 'ctl'), P_RUD = part('rudders', 'ctl');
const P_MB = part('weapon-bays', 'stores'), P_BOMB = part('guided-bombs', 'stores'), P_RF = part('medium-range-missiles', 'stores');
const HINGE = { lef: [], fla: [], stab: [], rud: [] }, BAY = { main: [], rail: [] };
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
/* Die Düsen der Roll Posts treten unten aus dem Flügel aus */
const RPOST = { d: 9.85, z: 2.62 };
[0, 1].forEach(i => {
  const s = i ? 1 : -1, W = WING, g = 0.012;
  /* Kasten; innen das Stück bis zum Rumpf mit der vorgezogenen Wurzel, aussen die Spitze */
  sfc(P_WING.g, wingSeg(s, W.z0, W.z1, z => Math.max(W.h1(z), W.le(z) + 0.05), z => W.h2(z) - 0.02, 28)); sfc(P_WING.g, wingSeg(s, 1.775, W.zr, W.le, z => Math.max(W.h1(z), W.le(z) + 0.05) + 0.01, 12, true)); sfc(P_WING.g, wingSeg(s, W.z0, W.zf - g, z => W.h2(z) - 0.03, W.te, 3)); sfc(P_WING.g, wingSeg(s, W.za + g, W.z1, z => W.h2(z) - 0.03, W.te, 6)); sfc(P_WING.g, wingSeg(s, W.z1 - 0.06, W.z1, W.le, z => W.h1(z) + 0.01, 2, true));
  /* Vorderklappe */
  { const q = [W.zr + 0.02, W.z1 - 0.07], h = hinge(V(X(W.h1(q[0])), W.y(q[0]) - 0.08, s * q[0]), V(X(W.h1(q[1])), W.y(q[1]) - 0.03, s * q[1]), V(1, 0, 0)); sfc(h, wingSeg(s, q[0], q[1], W.le, z => W.h1(z) - 0.006, 16, true)); P_LEF.g.add(h.g); HINGE.lef.push([h.pivot, -s]); }
  /* Flaperon mit Spalt */
  { const h = hinge(V(X(W.h2(W.zf) + 0.03), W.y(2) - 0.05, s * W.zf), V(X(W.h2(W.za) + 0.03), W.y(4.7) - 0.035, s * W.za), V(1, 0, 0)); sfc(h, wingSeg(s, W.zf, W.za, z => W.h2(z) + 0.03, W.te, 12)); P_TEF.g.add(h.g); HINGE.fla.push([h.pivot, s, i]); }
  /* Hoheitszeichen: oben links, unten rechts */
  { const side = i ? -1 : 1, zc = 4.35, dc = 10.15; decal(P_WING.g, (u, v) => { const z = zc + lerp(-0.42, 0.42, u), d = dc + lerp(-0.21, 0.21, v), p = wingP(s, z, d, side); p.y += side * 0.006; return p; }, V(0, side, 0), STAR); }
  /* Höhenleitwerk: dreht als Ganzes um einen Zapfen im Träger */
  const S = { y: 2.0, p: 13.95, z: 1.5 }, st = new T.Group(); st.position.set(X(S.p), S.y, s * S.z); P_STAB.g.add(st); const piv = new T.Group(); st.add(piv); HINGE.stab.push([piv, s, i]);
  const le = z => z >= 1.72 ? lerp(12.78, 14.05, (z - 1.72) / 1.91) : lerp(14.27, 14.02, (z - 0.86) / 0.86), ten = z => lerp(15.6, 14.95, (z - 1.0) / 2.63) + (z < 1.0 ? (z - 1.0) * 4.5 : 0), zs = [0.87, 0.95, 1.0, 1.2, 1.4, 1.6, 1.715, 1.725, 1.9, 2.2, 2.6, 3.0, 3.3, 3.5, 3.6, 3.63], y = z => 0.18 * clamp((z - 1.72) / 1.91, 0, 1);
  const R = zs.map(z => { const a = le(z), b = ten(z), t = lerp(0.055, 0.04, (z - 0.87) / 2.76), r = []; for (let k = 0; k <= 14; k++) { const f = Math.pow(k / 14, 1.7); r.push(V(X(lerp(a, b, f)), S.y + y(z) + airfoil(f) * (b - a) * t, s * z)); } for (let k = 14; k >= 0; k--) { const f = Math.pow(k / 14, 1.7); r.push(V(X(lerp(a, b, f)), S.y + y(z) - airfoil(f) * (b - a) * t, s * z)); } return r; });
  const geo = loft(R, { solid: true, capA: true, capB: true, uvf: planUV }); geo.translate(-X(S.p), -S.y, -s * S.z); piv.add(new T.Mesh(geo, MAT.plan)); st.add(mesh(new T.CylinderGeometry(0.065, 0.065, 0.5, 20).rotateX(PI / 2), MAT.titan, 0, 0.02, -s * 0.02));
  /* Seitenruder */
  { const u0 = 0.11, u1 = 0.995, h = hinge(finP(s, u0, finCr(u0) + 0.01, 0), finP(s, u1, finCr(u1) + 0.01, 0), V(1, 0, 0)); h.add(new T.Mesh(finSeg(s, u0, u1, u => finCr(u) + 0.008, 1), MAT.finM)); P_RUD.g.add(h.g); HINGE.rud.push([h.pivot, i]); }
});

/* ---------- Waffenschächte: zwei im Bauch, je zwei Klappen, darin eine gelenkte 1000-Pfund-Bombe und an der inneren Klappe eine Mittelstreckenlenkwaffe ---------- */
(function () {
  const body = (host, x, y, z, L, r, fins, seek, mat) => { const m = new T.Group(); m.position.set(x, y, z); host.add(m); m.add(new T.Mesh(revolve([[0, 0], [r * 0.55, 0.05], [r, seek], [r, L - 0.03], [r * 0.85, L], [0, L]], { axis: 'x', seg: 28 }).rotateY(PI), mat)); m.add(mesh(new T.SphereGeometry(r * 0.62, 18, 12), MAT.black, -0.045, 0, 0));
    fins.forEach(f => { for (let k = 0; k < 4; k++) { const b = bladeP([[-f[0], r * 0.6], [-f[0] - f[3], r + f[2]], [-f[0] - f[1], r + f[2]], [-f[0] - f[1], r * 0.6]], 0.008, mat), q = new T.Group(); q.rotation.x = PI / 4 + k * PI / 2; q.add(b); m.add(q); } }); [[0.28, 0xb98a2a], [0.52, 0x6b5a34]].forEach(c => m.add(mesh(new T.CylinderGeometry(r * 1.012, r * 1.012, 0.05, 24, 1, true).rotateZ(PI / 2), M(c[1], { roughness: 0.6 }), -L * c[0], 0, 0))); return m; };
  const d0 = HOLE.bay[0], d1 = HOLE.bay[1], zi = HOLE.bay[2], zo = HOLE.bay[3], yR = 1.46, nD = 24, yb = d => bellyY(d), zm = 0.96;
  BAY.white = M(0xd9dcda, { roughness: 0.6, side: T.DoubleSide }); const W = BAY.white, BM = M(0x6d7468, { roughness: 0.6 }), wall = (a, b, c, e) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([a, b, c, e].flatMap(p => [p.x, p.y, p.z]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); return new T.Mesh(g, W); };
  [1, -1].forEach(s => {
    const q = (d, y, z) => V(X(d), y, s * z); P_MB.g.add(wall(q(d0, yR, zi), q(d1, yR, zi), q(d1, yR, zo), q(d0, yR, zo))); [zi, zo].forEach(z => P_MB.g.add(wall(q(d0, yb(d0), z), q(d1, yb(d1), z), q(d1, yR, z), q(d0, yR, z)))); [d0, d1].forEach(d => P_MB.g.add(wall(q(d, yb(d), zi), q(d, yb(d), zo), q(d, yR, zo), q(d, yR, zi))));
    for (let k = 1; k < 8; k++) P_MB.g.add(box(0.03, 0.04, zo - zi, MAT.alu, X(lerp(d0, d1, k / 8)), yR - 0.02, s * (zi + zo) / 2)); [0.70, 0.76, 1.26].forEach((z, k) => P_MB.g.add(rod(q(d0 + 0.05, yR - 0.05, z), q(d1 - 0.05, yR - 0.05, z), 0.012, [MAT.s_hyd1, MAT.s_elec, MAT.alu][k], 8)));
    /* Klappen: innen eine schmale, aussen eine breite. Die Lenkwaffe hängt an der inneren und schwenkt mit nach unten */
    [[zi, zm - 0.001, 1], [zo, zm + 0.001, -1]].forEach(p => { const h = hinge(V(X(d0), yb(d0) - 0.004, s * p[0]), V(X(d1), yb(d1) - 0.004, s * p[0]), V(0, 0, 1)), Pf = o => (u, v) => { const d = lerp(d0 - 0.05, d1 + 0.05, u), z = lerp(p[0] - (o ? 0 : p[2] * 0.06), p[1], v); return V(X(d), yb(d) - 0.004 + o, s * z); };
      h.add(new T.Mesh(surf(Pf(0), nD, 4, { out: V(0, -1, 0), uv: (u, v) => planUV(Pf(0)(u, v)) }), MAT.body)); h.add(new T.Mesh(surf(Pf(0.05), nD, 4, { out: V(0, 1, 0) }), W)); const Pe = o => (u, v) => { const q = Pf(0.05)(u, v); q.y -= 0.054 * (1 - o); return q; }; [0, 1].forEach(e => { h.add(new T.Mesh(surf((a, b) => Pe(b)(a, e), nD, 1), W)); h.add(new T.Mesh(surf((a, b) => Pe(b)(e, a), 4, 1), W)); }); for (let k = 1; k < 8; k++) { const d = lerp(d0, d1, k / 8); h.add(box(0.035, 0.03, Math.abs(p[1] - p[0]) - 0.05, W, X(d), yb(d) + 0.061, s * (p[0] + p[1]) / 2)); } [0.25, 0.75].forEach(f => h.add(box(d1 - d0 - 0.1, 0.03, 0.03, W, X((d0 + d1) / 2), yb((d0 + d1) / 2) + 0.061, s * lerp(p[0], p[1], f)))); P_MB.g.add(h.g); BAY.main.push([h.pivot, s * p[2]]); });
    { const r = new T.Group(); P_RF.g.add(r); body(r, X(6.92), 1.13, s * 0.80, 3.65, 0.089, [[1.7, 0.34, 0.09, 0.30], [3.3, 0.28, 0.095, 0.18]], 0.42, MAT.missile); [7.9, 9.4].forEach(d => r.add(box(0.2, 0.06, 0.05, MAT.dark, X(d), 1.23, s * 0.80))); BAY.rail.push({ g: r, v: V(0, -1, 0), k: 0.42 }); }
    { const r = new T.Group(); P_BOMB.g.add(r); const b = body(r, X(7.1), 1.21, s * 1.09, 3.04, 0.18, [[2.62, 0.38, 0.10, 0.14]], 0.75, BM); b.add(mesh(new T.CylinderGeometry(0.11, 0.17, 0.5, 24).rotateZ(PI / 2), MAT.missile, -2.8, 0, 0)); [8.3, 9.1].forEach(d => r.add(box(0.24, 0.06, 0.06, MAT.dark, X(d), 1.41, s * 1.09))); }
  });
})();
function setSurfaces(E) {
  HINGE.lef.forEach(q => { q[0].rotation.z = q[1] * E.lef * D2R; }); HINGE.fla.forEach(q => { q[0].rotation.z = q[1] * E.fla[q[2]] * D2R; });
  HINGE.stab.forEach(q => { q[0].rotation.z = E.stab[q[2]] * D2R; });                                 // Hinterkante nach unten = positiv = Nase der Flosse nach oben
  HINGE.rud.forEach(q => { q[0].rotation.z = E.rud[q[1]] * D2R; });
}
function setBays(E) { BAY.main.forEach(q => { q[0].rotation.z = -q[1] * sstep(0, 0.8, E.bay) * 96 * D2R; }); BAY.rail.forEach(q => { q.g.position.copy(q.v).multiplyScalar(q.k * sstep(0.5, 1, E.bay)); }); }
