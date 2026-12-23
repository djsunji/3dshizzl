// Was die Flugsicherung tut: der Raum um den erwarteten Weg bleibt frei (durchscheinender Schlauch bis zur Landung), der übrige Verkehr
// weicht aus. Dazu das Flugzeug, das Meldungen weitergibt.
const PROT = mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: '#4f8dff', transparent: true, opacity: 0.17, side: T.DoubleSide, depthWrite: false }), scene), PROTE = tubes(2); PROT.frustumCulled = false; PROT.renderOrder = 8; PROTE.renderOrder = 9; scene.add(PROTE);
flHooks.push(F => {
  const pos = [], e = [[], [], [], []]; if (F.o.sc === 'arr') {
    const W = F.W.map(p => p.slice()), P = fillet(W, W.map((_, i) => i && i < W.length - 1 ? 14 : 0), 3), n = P.length, C = []; for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / l * 9.3, z = (b[0] - a[0]) / l * 9.3, y0 = Y(S.asg * 100 - 1000), y1 = Y(FILED + 1000), p = P[i]; C.push([V(p[0] + x, y0, p[1] + z), V(p[0] - x, y0, p[1] - z), V(p[0] - x, y1, p[1] - z), V(p[0] + x, y1, p[1] + z)]); C[i].forEach((q, k) => e[k].push(q)); }
    const q4 = (a, b, c, d) => { for (const p of [a, b, c, a, c, d]) pos.push(p.x, p.y, p.z); }; for (let i = 0; i < n - 1; i++) for (let k = 0; k < 4; k++) q4(C[i][k], C[i + 1][k], C[i + 1][(k + 1) % 4], C[i][(k + 1) % 4]); q4(...C[0]);
    // Warteraum über NUDOR: Säule vom Flugplan-Level bis 6,000 ft, dann der Endanflug
    const N = FIX.NUDOR, a = F.inb * DEG, m = [N.x - Math.sin(a) * 5 - Math.cos(a) * 4.6, N.z + Math.cos(a) * 5 - Math.sin(a) * 4.6], R = 17, y0 = Y(5500), y1 = Y(FILED + 1000), K = 40, c = i => [m[0] + Math.cos(i / K * TAU) * R, m[1] + Math.sin(i / K * TAU) * R]; for (let i = 0; i < K; i++) { const p = c(i), q = c(i + 1); q4(V(p[0], y0, p[1]), V(q[0], y0, q[1]), V(q[0], y1, q[1]), V(p[0], y1, p[1])); }
    e.push([...Array(K + 1)].map((_, i) => V(c(i)[0], y1, c(i)[1])), [...Array(K + 1)].map((_, i) => V(c(i)[0], y0, c(i)[1])));
    const g = [V(44, Y(6000), ZRH.z - 4), V(44, Y(6000), ZRH.z + 4), V(tdz[0], Y(ZRH.el), ZRH.z)]; for (const [p, q] of [[g[0], g[1]], [g[1], g[0]]]) { pos.push(p.x, p.y, p.z, q.x, q.y, q.z, g[2].x, g[2].y, g[2].z); } e.push(seg(g[0], g[2], 20), seg(g[1], g[2], 20));
  }
  PROT.geometry.dispose(); PROT.geometry = new T.BufferGeometry(); PROT.geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); tubeGeo(e.filter(l => l.length > 1).map(p => ({ p, c: '#8fb8ff', a: 0.8 })), PROTE.geometry);
});
// Verkehr, der dem Schlauch ausweicht: [Weg, Höhe in ft]
const TRW = [[[[-60, 60], [10, 66], [48, 40], [40, -40], [-20, -70]], 20000], [[[20, 10], [62, -8], [66, -46], [10, -70], [-40, -40]], 22000], [[[-20, 120], [22, 100], [40, 76], [16, 30], [-40, 20]], 16000]].map(([W, ft]) => ({ K: track(W, W.map((_, i) => i && i < W.length - 1 ? 9 : 0), 0.6), ft }));
const TRJ = [0, 1, 2].map(() => cloneOf(A321B)), TRP = tubes(1.8), REL = cloneOf(A321B); TRP.renderOrder = 11; scene.add(TRP);
tubeGeo(TRW.map(w => ({ p: w.K.Q.map(q => V(q[0], Y(w.ft), q[1])), c: '#ffffff', a: 0.55, dash: 40 })), TRP.geometry);
function stepTraffic() {
  PROT.visible = PROTE.visible = TRP.visible = S.prot; TRJ.forEach((o, i) => { o.visible = S.prot; if (!S.prot) return; const w = TRW[i], p = w.K.at((S.tt * 2.2 + w.K.L * (0.1 + i * 0.3)) % w.K.L); p.ft = w.ft; p.bank = clamp(p.turn * 3, -25, 25); putAc(o, p, OWNL, 34, 1); });
  const a = S.ac; Object.assign(relP, { x: a.x - 4, z: a.z - 34, ft: a.ft + 6000, hdg: a.hdg + 150 }); REL.visible = S.tr === 'rel' && S.sc !== 'vfr'; if (REL.visible) putAc(REL, relP, OWNL, 42, 2);
}
