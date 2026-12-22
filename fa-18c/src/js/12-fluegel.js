/* F/A-18C, Teil 12: Flügel mit Vorder- und Hinterklappen, Querrudern und klappbarem Aussenflügel, Höhenleitwerk als Ganzes beweglich, Seitenruder, Bremsklappe,
   dazu die Aussenlasten für den Luftpolizeidienst. Ausschläge nach NASA: Höhenleitwerk 24° nach oben und 10,5° nach unten (Hinterkante), Querruder 25° und 45°,
   Seitenruder 30°, Hinterklappe 45°, Vorderklappe 33°, Bremsklappe 60°. setSurfaces(E) stellt alle Flächen ein. */
const P_WING = part('wings', 'airframe'), P_FOLD = part('wing-fold', 'airframe'), P_LEF = part('leading-edge-flaps', 'ctl'), P_TEF = part('trailing-edge-flaps', 'ctl'), P_AIL = part('ailerons', 'ctl'), P_STAB = part('stabilators', 'ctl'), P_RUD = part('rudders', 'ctl'), P_SBK = part('speedbrake', 'ctl');
const P_RAIL = part('wingtip-launchers', 'stores'), P_IR = part('short-range-missiles', 'stores'), P_RF = part('medium-range-missiles', 'stores'), P_TANK = part('drop-tank', 'stores'), P_PYL = part('pylons', 'stores');
const FOLDG = [[], []], HINGE = { lef: [], tef: [], ail: [], stab: [], rud: [], sbk: null };
/* Gruppe, die mit dem Aussenflügel hochklappt. Punkte werden in Rumpfkoordinaten angegeben */
function foldGroup(p, i) { const s = i ? 1 : -1, a = new T.Group(), b = new T.Group(); a.position.set(0, WING.y(WING.zf) + 0.03, s * WING.zf); b.position.copy(a.position).negate(); a.add(b); a.userData.s = s; FOLDG[i].push(a); p.g.add(a); return b; }
const wingP = (s, z, d, side) => { const le = WING.le(z), te = WING.te(z); return V(X(d), WING.y(z) + side * wingT(z, (d - le) / (te - le)), s * z); };
/* Flügelstück zwischen zwei Tiefenlinien da(z) und db(z) */
function wingSeg(s, z0, z1, da, db, nz, round) {
  const R = [], N = 12, off = side => side; for (let i = 0; i <= (nz || 10); i++) {
    const z = lerp(z0, z1, i / (nz || 10)), a = da(z), b = db(z), r = []; for (let k = 0; k <= N; k++) { const f = k / N; r.push(wingP(s, z, lerp(a, b, round ? f * f : f), 1)); } for (let k = N; k >= 0; k--) { const f = k / N; r.push(wingP(s, z, lerp(a, b, round ? f * f : f), -1)); }
    if (!round) { const t = wingT(z, (a - WING.le(z)) / (WING.te(z) - WING.le(z))); r.push(V(X(a) + t * 0.6, WING.y(z) - t * 0.55, s * z)); r.push(V(X(a) + t * 0.8, WING.y(z), s * z)); r.push(V(X(a) + t * 0.6, WING.y(z) + t * 0.55, s * z)); }                      // runde Nase der Ruder
    R.push(r);
  } return loft(R, { solid: true, capA: true, capB: true, uvf: planUV });
}
const sfc = (host, geo, h) => { const m = new T.Mesh(geo, MAT.plan); if (h) h.add(m); else host.add(m); return m; };
[0, 1].forEach(i => {
  const s = i ? 1 : -1, W = WING, fo = foldGroup(P_WING, i), g = 0.012;
  /* Kasten innen und aussen */
  sfc(P_WING.g, wingSeg(s, W.z0, W.zf - g, W.h1, z => W.h2(z) - 0.02, 12)); sfc(fo, wingSeg(s, W.zf + g, W.z1, W.h1, z => W.h2(z) - 0.02, 10));
  /* Klappgelenk mit Verkleidung */
  P_FOLD.g.add(new T.Mesh(sweep(span(W.le(W.zf) + 0.75, W.h2(W.zf) - 0.05, 12).map(d => V(X(d), W.y(W.zf) + 0.035, s * W.zf)), 0.03, 8), MAT.g2)); [0.9, 1.25, 1.6, 1.95].forEach(q => P_FOLD.g.add(mesh(new T.CylinderGeometry(0.038, 0.038, 0.1, 14).rotateZ(PI / 2), MAT.alu, X(W.le(W.zf) + q), W.y(W.zf) + 0.032, s * W.zf)));
  P_FOLD.g.add(box(1.5, 0.055, 0.012, MAT.yel, X(W.le(W.zf) + 1.45), W.y(W.zf), s * (W.zf - 0.01)));
  /* Vorderklappe: innen und aussen, Gelenk an der Unterseite */
  [[W.z0 + 0.02, W.zf - g, P_LEF.g, 0], [W.zf + g, W.z1 - 0.02, foldGroup(P_LEF, i), 1]].forEach(q => { const h = hinge(V(X(W.h1(q[0])), W.y(q[0]) - 0.05, s * q[0]), V(X(W.h1(q[1])), W.y(q[1]) - 0.04, s * q[1]), V(1, 0, 0)); sfc(null, wingSeg(s, q[0], q[1], z => W.le(z), z => W.h1(z) - 0.006, 10, true), h); 
    h.add(new T.Mesh(surf((u, v) => { const z = lerp(q[0], q[1], v), d = W.h1(z), y = W.y(z) - lerp(0.05, 0.04, v), r = W.y(z) + wingT(z, (d - W.le(z)) / (W.te(z) - W.le(z))) - y - 0.003, a = u * 38 * D2R; return V(X(d - 0.006 + r * Math.sin(a)), y + r * Math.cos(a), s * z); }, 10, 12, { out: V(0, 1, 0), uv: (u, v) => [0.5, 0.5] }), MAT.g2));          // gewölbte Dichtfläche: füllt oben den Spalt, wenn die Klappe nach unten geht
    q[2].add(h.g); HINGE.lef.push([h.pivot, -s]); });
  /* Hinterklappe innen, Querruder aussen; beide mit Spalt */
  const te = (z0, z1, host, key, P) => { const h = hinge(V(X(W.h2(z0) + 0.03), W.y(z0) - 0.09, s * z0), V(X(W.h2(z1) + 0.03), W.y(z1) - 0.07, s * z1), V(1, 0, 0)); sfc(null, wingSeg(s, z0, z1, z => W.h2(z) + 0.03, W.te, 8), h); host.add(h.g); HINGE[key].push([h.pivot, s, i]); };
  te(W.z0 + 0.02, W.zf - g, P_TEF.g, 'tef'); te(W.zf + g, W.z1 - 0.03, foldGroup(P_AIL, i), 'ail');
  /* Höhenleitwerk: dreht als Ganzes um einen Zapfen im Träger */
  const S = { y: 1.90, p: 15.0 }, st = new T.Group(); st.position.set(X(S.p), S.y, s * 0.98); st.rotation.x = s * 2 * D2R; P_STAB.g.add(st); const piv = new T.Group(); st.add(piv);
  const le0 = z => 13.42 + (z - 0.98) * 1.080, te0 = z => 15.98 + (z - 0.98) * 0.472, rd = z => 0.05 * Math.pow(clamp((z - 3.19) / 0.1, 0, 1), 2.5), LE = z => [le0(z) + rd(z)], TE = z => [te0(z) - rd(z)], zs = [0.98, 1.2, 1.5, 1.8, 2.1, 2.4, 2.7, 2.95, 3.12, 3.19, 3.23, 3.26, 3.28, 3.29];          // Pfeilung 47,2°, Spitze gerade abgeschnitten, Ecken leicht gerundet
  const R = zs.map(z => { const a = LE(z)[0], c = TE(z)[0] - a, r = [], t = lerp(0.055, 0.03, (z - 0.98) / 2.31) * Math.sqrt(clamp((3.30 - z) / 0.07, 0.2, 1)); for (let k = 0; k <= 14; k++) { const f = k / 14 * k / 14; r.push(V(X(a + c * f), airfoil(f) * t * c, s * z)); } for (let k = 14; k >= 0; k--) { const f = k / 14 * k / 14; r.push(V(X(a + c * f), -airfoil(f) * t * c, s * z)); } return r; });
  const sg = loft(R, { solid: true, capA: true, capB: true, uvf: p => [(NX - p.x - 3.2) / 14, Math.abs(p.z) / 5.9] }); sg.translate(-X(S.p), 0, -s * 0.98); piv.add(new T.Mesh(sg, MAT.stab = MAT.stab || texMat(canvasTex(1024, 512, (c, w, h) => { const x = d => (d - 3.2) / 14 * w, y = z => h - z / 5.9 * h, fr = (f, z) => lerp(le0(z), te0(z), f), ln = (p, a) => { c.strokeStyle = 'rgba(38,44,50,' + a + ')'; c.lineWidth = 1.3; c.beginPath(); p.forEach((q, k) => k ? c.lineTo(x(q[0]), y(q[1])) : c.moveTo(x(q[0]), y(q[1]))); c.stroke(); }; c.fillStyle = hexOf(COL.g2); c.fillRect(0, 0, w, h); weather(c, w, h, 30);
    [0.14, 0.52, 0.86].forEach(f => ln([[fr(f, 1.0), 1.0], [fr(f, 3.27), 3.27]], 0.32)); [1.45, 2.25, 3.0].forEach(z => ln([[fr(0.14, z), z], [fr(0.86, z), z]], 0.24)); ln([[14.5, 0.98], [14.5, 1.3], [15.5, 1.3], [15.5, 0.98]], 0.35); })) /* Blechstösse: Vorderkante, Holm, Hinterkante, drei Rippen, Feld über dem Drehzapfen */)); piv.add(mesh(new T.CylinderGeometry(0.12, 0.12, 0.3, 24).rotateX(PI / 2), MAT.dark, 0, 0, -s * 0.12));
  HINGE.stab.push([piv, 1, i]);
  /* Seitenruder */
  const ha = finP(s, 0.12, 0.665, 0), hb = finP(s, 0.735, 0.665, 0), hr = hinge(ha, hb, V(1, 0, 0)); hr.add(new T.Mesh(finSeg(s, 0, 0.13, 0.735, 0.672, 1), MAT.finM)); P_RUD.g.add(hr.g); HINGE.rud.push([hr.pivot, i]);
  const pf = [finP(s, 0.0, 0.665, 0), finP(s, 0.125, 0.665, 0)]; P_FIN.g.add(new T.Mesh(finSeg(s, 0, 0, 0.12, 0.66, 1), MAT.finM));

  /* Hoheitszeichen auf und unter dem Aussenflügel */
  const zc = 4.9, dc = 11.44; [1, -1].forEach(side => { const m = new T.Mesh(surf((u, v) => { const r = 0.40 * u, a = v * TAU, z = zc + r * Math.sin(a), p = wingP(s, z, dc + r * Math.cos(a), side); p.y += side * 0.005; return p; }, 10, 40, { out: V(0, side, 0), uv: (u, v) => [0.5 + 0.5 * u * Math.cos(v * TAU), 0.5 + 0.5 * u * Math.sin(v * TAU)] }), ROUND); m.renderOrder = 1; m.raycast = function () {}; fo.add(m); });

  /* Startschiene an der Flügelspitze */
  const rg = foldGroup(P_RAIL, i), yt = W.y(5.64); rg.add(box(2.72, 0.085, 0.09, MAT.g1, X(11.32), yt, s * 5.685)); const nose = mesh(new T.ConeGeometry(0.062, 0.26, 4, 1).rotateY(PI / 4).rotateZ(-PI / 2), MAT.g1, X(9.83), yt, s * 5.685); nose.scale.z = 0.72; rg.add(nose);
  rg.add(box(1.5, 0.05, 0.05, MAT.g2, X(11.6), yt, s * 5.635)); [10.6, 11.9].forEach(d => rg.add(box(0.09, 0.05, 0.04, MAT.dark, X(d), yt - 0.005, s * 5.745)));
  /* Kurzstreckenlenkwaffe (Infrarot) an der Spitze, Mittelstreckenlenkwaffe (Radar) an der Gondel */
  const body = (host, x, y, z, L, r, fins, seek, ir) => { const m = new T.Group(); m.position.set(x, y, z); host.add(m); const og = []; for (let k = ir ? 2 : 0; k <= 10; k++) { const f = k / 10; og.push([r * Math.pow(1 - Math.pow(1 - f, ir ? 1.5 : 1.75), ir ? 0.8 : 0.72), seek * f]); }          // Spitzbogen; beim Infrarotsucher vorn stumpf mit Glaskuppel
    m.add(new T.Mesh(revolve(og.concat([[r, L - 0.03], [r * 0.85, L], [0, L]]), { axis: 'x', seg: 28 }).rotateY(PI), MAT.missile)); if (ir) m.add(mesh(new T.SphereGeometry(og[0][0] * 1.02, 18, 12), MAT.black, -og[0][1] - 0.004, 0, 0)); else m.add(new T.Mesh(revolve(og.map(q => [q[0] * 1.004, q[1]]).concat([[0, seek]]), { axis: 'x', seg: 28 }).rotateY(PI), MAT.white));
    fins.forEach(f => { for (let k = 0; k < 4; k++) { const b = bladeP([[-f[0], r * 0.6], [-f[0] - f[3], r + f[2]], [-f[0] - f[1], r + f[2]], [-f[0] - f[1], r * 0.6]], 0.008, MAT.missile), q = new T.Group(); q.rotation.x = PI / 4 + k * PI / 2; q.add(b); m.add(q); } }); [[0.28, '#b98a2a'], [0.52, '#6b5a34']].forEach(c => m.add(mesh(new T.CylinderGeometry(r * 1.012, r * 1.012, 0.05, 24, 1, true).rotateZ(PI / 2), M(c[1], { roughness: 0.6 }), -L * c[0], 0, 0))); return m; };
  body(foldGroup(P_IR, i), X(9.66), yt, s * 5.83, 3.02, 0.0635, [[0.50, 0.17, 0.075, 0.13], [2.70, 0.29, 0.158, 0.15]], 0.26, true);          // AIM-9X: 3,02 m lang, 127 mm dick, Flossen 0,44 m
  body(P_RF.g, X(9.95), 1.235, s * 1.26, 3.66, 0.089, [[1.74, 0.36, 0.135, 0.30], [3.32, 0.31, 0.135, 0.17]], 0.56, false);                   // AIM-120C: 3,66 m lang, 178 mm dick, gestutzte Flügel 0,45 m
  P_PYL.g.add(box(2.2, 0.13, 0.09, MAT.g1, X(11.75), 1.36, s * 1.13)); P_PYL.g.add(box(0.12, 0.1, 0.05, MAT.dark, X(11.1), 1.315, s * 1.2)); P_PYL.g.add(box(0.12, 0.1, 0.05, MAT.dark, X(12.4), 1.315, s * 1.2));
  /* Träger unter dem Flügel innen */
  const py = bladeP([[X(9.75), 0.0], [X(9.95), -0.33], [X(12.0), -0.33], [X(12.25), 0.02]], 0.11, MAT.g1); py.position.set(0, W.y(2.24) - 0.03, s * 2.24); P_PYL.g.add(py);
});
/* Zusatztank unter dem Rumpf, 330 US-Gallonen */
P_TANK.g.add(new T.Mesh(revolve([[0, 0], [0.09, 0.08], [0.2, 0.36], [0.29, 0.85], [0.33, 1.5], [0.33, 3.0], [0.29, 3.75], [0.18, 4.4], [0.06, 4.75], [0, 4.8]], { axis: 'x', seg: 48 }).rotateY(PI).translate(X(7.9), 0.80, 0), MAT.g1)); P_PYL.g.add(bladeP([[X(8.9), 1.34], [X(9.2), 1.05], [X(11.6), 1.05], [X(11.9), 1.28]], 0.12, MAT.g1));
[9.4, 10.9].forEach(d => { const m = mesh(new T.TorusGeometry(0.331, 0.004, 6, 48).rotateY(PI / 2), MAT.dark, X(d), 0.80, 0); P_TANK.g.add(m); });
/* Bremsklappe auf dem Rücken zwischen den Seitenflossen, vorn angeschlagen; darunter die Mulde */
(function () {
  const d0 = 12.3, d1 = 13.95, hw = d => lerp(0.33, 0.27, (d - d0) / (d1 - d0)), yT = (d, z) => Math.max(topAt(spineC, d, Math.min(Math.abs(z), spineC(d)[2] * 0.999)), topAt(coreC, d, z), topAt(nacC, d, Math.abs(z) - nacC(d)[6])), P = o => (u, v) => { const d = lerp(d0, d1, u), z = lerp(-1, 1, v) * hw(d); return V(X(d), yT(d, z) + o, z); };
  const h = hinge(V(X(d0), yT(d0, 0) - 0.03, -0.4), V(X(d0), yT(d0, 0) - 0.03, 0.4), V(-1, 0, 0)); h.add(new T.Mesh(surf(P(0.014), 20, 26, { out: V(0, 1, 0), uv: (u, v) => sideUV(P(0)(u, v)) }), MAT.body)); h.add(new T.Mesh(surf(P(-0.02), 20, 26, { out: V(0, -1, 0) }), MAT.white)); P_SBK.g.add(h.g); HINGE.sbk = h.pivot;
  P_FUS.g.add(new T.Mesh(surf(P(0.003), 20, 26, { out: V(0, 1, 0) }), MAT.liner)); const c = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 1, 12), MAT.s_hyd2), r = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 1, 10), MAT.chrome); [c, r].forEach(m => { m.userData.keep = true; P_SBK.g.add(m); }); HINGE.sbkA = { c: c, r: r, a: V(X(13.35), yT(13.35, 0) - 0.12, 0), h: h, b: V(X(12.95), yT(12.95, 0) - 0.03, 0).applyMatrix4(h.inv) };
})();
SPAR.forEach(q => foldGroup(P_STRUC, q[2] > 0 ? 1 : 0).add(rod(q[0], q[1], 0.018, MAT.titan, 8, 0.01)));
const _s1 = V(0, 0, 0), _s2 = V(0, 0, 0);
function setSurfaces(E, fold) {
  const o = fold > 0.02 ? 0 : 1;
  HINGE.lef.forEach(q => { q[0].rotation.z = q[1] * E.lef * D2R; }); HINGE.tef.forEach(q => { q[0].rotation.z = -q[1] * E.tef * D2R * -1; }); HINGE.ail.forEach(q => { q[0].rotation.z = q[1] * E.ail[q[2]] * D2R * o; });
  HINGE.stab.forEach(q => { q[0].rotation.z = E.stab[q[2]] * D2R; });                                 // Hinterkante nach unten = positiv = Nase der Flosse nach oben
  HINGE.rud.forEach(q => { q[0].rotation.z = E.rud[q[1]] * D2R; });
  HINGE.sbk.rotation.z = -E.sbk * 60 * D2R; const A = HINGE.sbkA; A.h.pivot.updateMatrix(); A.h.g.updateMatrix(); _s1.copy(A.b).applyMatrix4(A.h.pivot.matrix).applyMatrix4(A.h.g.matrix).sub(A.a); const L = _s1.length(); _s1.normalize(); [A.c, A.r].forEach(m => { m.quaternion.setFromUnitVectors(_Y, _s1); m.visible = E.sbk > 0.03; }); A.c.scale.y = 0.42; A.c.position.copy(A.a).addScaledVector(_s1, 0.1); A.r.scale.y = Math.max(0.05, L); A.r.position.copy(A.a).addScaledVector(_s1, L / 2);
  FOLDG.forEach((l, i) => l.forEach(g => { g.rotation.x = (i ? -1 : 1) * fold * 100 * D2R; }));
}
