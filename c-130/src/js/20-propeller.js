/* C-130H Hercules, Teil 20: Propeller Hamilton Standard 54H60 mit vier Verstellblättern (Durchmesser 13 ft 6 in), Haube, Nabe mit Verstellzylinder und die Triebwerksgondeln.
   Alle vier Propeller drehen von hinten gesehen im Uhrzeigersinn. setProps(E, w): Blattwinkel je Triebwerk, w = Drehwinkel im Bild */
const P_BLD = part('propeller-blades', 'prop'), P_HUB = part('propeller-hub', 'prop'), P_SPI = part('spinners', 'prop'), P_NAC = part('nacelles', 'engine');
const PROP = [], DISCS = [];
/* Blatt entlang +y: r0 bis Spitze; Vorderkante zeigt bei Blattwinkel 0 in Drehrichtung (+z), Verwindung bezogen auf 75 % des Halbmessers */
const BL = { r: AC.R, tw: r => tab([[0.2, 25], [0.35, 19], [0.5, 11.5], [0.75, 0], [0.9, -5], [1, -7.5]], r), c: r => tab([[0.17, 0.17], [0.24, 0.23], [0.34, 0.36], [0.46, 0.44], [0.6, 0.47], [0.8, 0.46], [0.93, 0.42], [0.975, 0.40], [1, 0.31]], r), t: r => tab([[0.17, 0.95], [0.24, 0.62], [0.34, 0.30], [0.5, 0.15], [0.75, 0.085], [1, 0.05]], r) };
function bladeGeo(low) {
  const n = low ? 10 : 16, rs = [0.17, 0.2, 0.24, 0.29, 0.34, 0.4, 0.46, 0.53, 0.6, 0.68, 0.76, 0.84, 0.9, 0.94, 0.965, 0.985, 0.995, 1.0], R = rs.map(r => { const a = BL.tw(r) * D2R, c = BL.c(r), t = BL.t(r) * c / 2, p = [], q = lerp(1, 0, sstep(0.24, 0.42, r)); const f = (u, sg) => { const x = 0.5 - 0.5 * Math.cos(PI * u), ch = (0.42 - x) * c, th = t * lerp(airfoil(x), Math.sin(PI * u), q) * (sg > 0 ? 1.25 : 0.75) + 0.0015; const o = sg * th; return V(ch * Math.sin(a) + o * Math.cos(a), r * BL.r, ch * Math.cos(a) - o * Math.sin(a)); }; for (let k = 0; k <= n; k++) p.push(f(k / n, 1)); for (let k = n - 1; k > 0; k--) p.push(f(k / n, -1)); return p; });
  return loft(R, { solid: true, capA: true, capB: true });
}
/* Gondel: [d, halbe Breite, Oberkante, Unterkante] relativ zur Propellerachse */
const _nac = curve([[9.40, 0.475, 0.475, -0.72], [9.6, 0.515, 0.515, -0.88], [10.1, 0.565, 0.57, -1.03], [10.8, 0.60, 0.62, -1.08], [11.6, 0.62, 0.68, -1.06], [12.2, 0.62, 0.73, -1.0], [12.7, 0.60, 0.70, -0.92], [13.2, 0.57, 0.52, -0.82], [14.0, 0.50, 0.30, -0.66], [14.7, 0.41, 0.15, -0.53], [15.1, 0.34, 0.06, -0.45]]);
const EXY = -0.20, EX = { y: EXY, r: 0.275 };                                                // Achse des Triebwerks unter der Propellerachse
function nacP(d, a, o) { const q = _nac(d), w = q[0] + (o || 0), co = Math.cos(a), si = Math.sin(a), up = co >= 0, m = lerp(0, -0.18, sstep(9.4, 10.6, d)), e = up ? 0.92 : 0.70; return V(X(d), ENG.y + m + (up ? spow(co, e) * (q[1] - m + (o || 0)) : -Math.pow(-co, e) * (m - q[2] + (o || 0))), spow(si, up ? 0.95 : 0.88) * w * (up ? 1 : lerp(1, 0.86, Math.pow(-co, 2)))); }
(function () {
  const bl = bladeGeo(false), dark = MAT.propD = M(0x2b2e32, { roughness: 0.55, metalness: 0.25, side: T.DoubleSide }), bm = MAT.blade = M(0x5c6369, { roughness: 0.5, metalness: 0.25 }), cuff = mesh(new T.CylinderGeometry(0.115, 0.125, 0.16, 22), dark, 0, 0.42, 0).geometry;
  const spin = revolve([[0, 0.66], [0.07, 0.65], [0.15, 0.605], [0.25, 0.50], [0.34, 0.35], [0.41, 0.17], [0.452, -0.02], [0.468, -0.18], [0.462, -0.22]], { axis: 'x', seg: 48, open: true, crease: 60 });
  ENG.z.forEach((z, i) => {
    const rot = [P_BLD, P_HUB, P_SPI].map(p => { const g = new T.Group(); g.position.set(X(ENG.prop), ENG.y, z); g.userData.keep = true; p.g.add(g); return g; }), pitch = [];
    for (let k = 0; k < 4; k++) { const arm = new T.Group(); arm.rotation.x = k * PI / 2; const pv = new T.Group(); pv.add(new T.Mesh(bl, bm)); const c = new T.Mesh(cuff, dark); c.position.y = 0.42; pv.add(c); pv.add(mesh(new T.BoxGeometry(0.012, 0.42, 0.03), dark, 0, 0.6, 0.075)); arm.add(pv); rot[0].add(arm); pitch.push(pv); }
    rot[2].add(new T.Mesh(spin, cutMat(dark, i))); if (!i) withCap(rot[2].children[0], 0);
    /* Nabe: Trommel, vorn der Zylinder mit dem Kolben, hinten der Drehteil der Regelung */
    rot[1].add(mesh(new T.CylinderGeometry(0.21, 0.21, 0.32, 36).rotateZ(PI / 2), MAT.kase, 0, 0, 0)); for (let k = 0; k < 4; k++) { const a = k * PI / 2; rot[1].add(rod(V(0, 0, 0), V(0, 0.36 * Math.cos(a), 0.36 * Math.sin(a)), 0.135, MAT.kase, 26, 0.12)); } rot[1].add(mesh(new T.CylinderGeometry(0.155, 0.175, 0.30, 32).rotateZ(-PI / 2), MAT.alu, 0.29, 0, 0)); rot[1].add(mesh(new T.SphereGeometry(0.155, 28, 12, 0, TAU, 0, PI / 2).rotateZ(-PI / 2).scale(0.5, 1, 1), MAT.alu, 0.44, 0, 0)); rot[1].add(mesh(new T.CylinderGeometry(0.33, 0.33, 0.12, 36).rotateZ(PI / 2), MAT.mag, -0.235, 0, 0));
    const disc = new T.Mesh(new T.RingGeometry(0.45, AC.R, 72, 1).rotateY(PI / 2), new T.MeshBasicMaterial({ color: lin(0x59626a), transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false })); disc.position.copy(rot[0].position); disc.raycast = function () {}; disc.userData.keep = true; disc.renderOrder = 6; P_BLD.g.add(disc); DISCS.push(disc); PROP.push({ rot: rot, pitch: pitch });

    /* Gondel: Haut mit Einlauf unter der Haube, dunkler Schacht, darunter der Einlauf des Ölkühlers */
    const G = P_NAC.g, at = (d, a, o) => { const p = nacP(d, a, o); p.z += z; return p; }, N = 64, ds = [9.40, 9.42, 9.47, 9.55, 9.7].concat(span(9.95, 12.7, 14), span(12.95, 15.1, 10)), sk = new T.Mesh(loft(ds.map(d => span(0, N - 1, N - 1).map(j => at(d, j / N * TAU, d < 9.41 ? -0.03 : 0))), { solid: true }), cutMat(MAT.grey, i)); G.add(withCap(sk, i));
    G.add(new T.Mesh(loft([9.41, 9.5, 9.7, 9.95].map(d => span(0, N - 1, N - 1).map(j => at(d, j / N * TAU, -0.05))), {}), cutMat(MAT.duct2 || (MAT.duct2 = M(0x3a3f44, { roughness: 0.7, side: T.DoubleSide })), i)));
    G.add(new T.Mesh(loft([9.93, 9.95].map(d => span(0, N - 1, N - 1).map(j => at(d, j / N * TAU, -0.045))), { capA: true, capB: true, solid: true }), cutMat(MAT.duct2, i)));
    /* Frontplatte hinter der Haube mit zwei Öffnungen */
    const yS = -0.56, plate = (y0, y1, dx) => surf((u, v) => { const t = lerp(-1, 1, u), y = lerp(y0, y1, v), a = Math.acos(clamp(y / 0.70, -1, 1)); return V(X(9.46 + (dx || 0)), ENG.y + y, z + t * Math.max(0.05, (y > 0 ? Math.sqrt(Math.max(0, 0.44 * 0.44 - y * y)) : lerp(0.44, 0.33, clamp(-y / 0.7, 0, 1))))); }, 12, 6, { out: V(1, 0, 0) });
    G.add(new T.Mesh(plate(yS - 0.02, yS + 0.02, -0.04), cutMat(MAT.grey, i))); G.add(new T.Mesh(new T.BoxGeometry(0.42, 0.035, 0.80).translate(X(9.62), ENG.y - 0.50, z), cutMat(MAT.grey, i))); G.add(new T.Mesh(new T.CircleGeometry(0.46, 40).rotateY(PI / 2).translate(X(9.40), ENG.y, z), cutMat(MAT.linerD, i))); G.add(new T.Mesh(plate(-0.70, 0.44, 0.45), cutMat(MAT.mesh, i)));
    /* Kiemenklappe des Ölkühlers, Zugangsklappen, Auspuff */
    G.add(new T.Mesh(surf((u, v) => at(lerp(11.0, 11.5, u), PI + lerp(-0.55, 0.55, v), 0.01 + 0.10 * u), 6, 8, { out: V(0, -1, 0) }), MAT.grey)); [[9.9, 0.5, 11.2, 1.75], [9.9, -0.5, 11.2, -1.75]].forEach(q => G.add(new T.Mesh(sweep([[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]], [q[0], q[1]]].reduce((l, c, k, A) => { if (!k) return [at(c[0], c[1], 0.002)]; const b = A[k - 1]; for (let n = 1; n <= 8; n++) l.push(at(lerp(b[0], c[0], n / 8), lerp(b[1], c[1], n / 8), 0.002)); return l; }, []), 0.006, 4), cutMat(MAT.dark, i))));
    G.add(new T.Mesh(surf((u, v) => at(lerp(10.75, 11.0, u), (i % 2 ? 1 : -1) * lerp(1.45, 1.62, v), 0.004), 4, 4, {}), MAT.dark));
  });
})();
function setProps(E, w) { PROP.forEach((p, i) => { p.rot.forEach(g => { g.rotation.x = w[i]; }); p.pitch.forEach(v => { v.rotation.y = E.e[i].beta * D2R; }); DISCS[i].material.opacity = S.motion === 'real' ? 0.16 * sstep(20, 90, E.e[i].rpm) : 0; }); }
