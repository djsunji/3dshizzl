// Planetensatz allein, von oben: Sonne 62, Planeten 83, Hohlrad 228 Zähne. Was steht, entscheidet, was am Abtrieb herauskommt.
function makeEpi(parent) {
  const g = group(parent), Z = R.Z, m = 0.0335, rs = Z.sun * m / 2, rp = Z.pl * m / 2, rr = Z.ring * m / 2, U = { g, sun: 0, car: 0, ring: 0 }, rc = rs + rp;
  const ring = group(g), sun = group(g), car = group(g); U.rg = ringGear(rr, Z.ring, 0.8, rr + 0.42, GM.fix, 0, TAU); ring.add(U.rg); mesh(new T.BoxGeometry(0.34, 0.03, 0.16), GM.mark, ring, [rr + 0.22, 0.41, 0]);
  sun.add(spur(rs, Z.sun, 0.9, GM.eng, { bore: 0.4 })); fullRev(sun, [[0.32, 0], [0.62, 0], [0.62, 1.1], [0.5, 1.2], [0.32, 1.2]], GM.eng, [0, 0.0], 90); mesh(new T.BoxGeometry(0.4, 0.03, 0.14), GM.mark, sun, [0.82, 0.46, 0]);
  U.pl = []; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, p = group(car, [rc * Math.cos(a), 0, -rc * Math.sin(a)]), s = spinIn(p); s.add(spur(rp, Z.pl, 0.8, GM.pl, { bore: 0.82 })); s.add(bearing(0.45, 0.82, 0.7, 13)); mesh(new T.BoxGeometry(0.34, 0.03, 0.14), GM.mark, s, [1.1, 0.41, 0]); const pin = rod(p, [0, -0.95, 0], [0, 0.55, 0], 0.45, GM.carr, 30); pin.castShadow = true; U.pl.push({ s, a }); }
  // Steg darunter: Stern mit fünf Armen, Abtrieb nach unten
  car.add(rev([[0.35, -1.15], [rc + 0.62, -1.15], [rc + 0.62, -0.8], [0.35, -0.8]], GM.carr, { seg: 90 })); mesh(new T.BoxGeometry(0.4, 0.04, 0.18), GM.mark, car, [rc, 0.57, 0]);
  /* fünf Kraftpfeile an den Zähnen der Sonne */
  U.arr = U.pl.map(() => { const a = arrow('#ff5b2e', 0.07); g.add(a); return a; }); U.lock = [0, 1, 2].map(i => { const a = (30 + i * 120) * DEG, b = group(g, [(rr + 0.75) * Math.cos(a), -0.1, -(rr + 0.75) * Math.sin(a)]); rbox(b, 0.8, 0.9, 0.7, GM.mag, [0, 0, 0], [0, a, 0], 0.1, 0.04); mesh(new T.CylinderGeometry(0.16, 0.16, 0.14, 6), MATS.bolt, b, [0, 0.5, 0]); return b; });
  U.clamp = group(g); for (const s of [0, 1]) { const b = rbox(U.clamp, 0.5, 0.34, 0.5, M.red, [0, 0, 0], null, 0.08, 0.04); const a = (s * 72 * 2 + 36) * DEG; b.position.set(rc * 1.0 * Math.cos(a), -0.45, -rc * Math.sin(a)); }
  U.pose = (ds, hold, live) => {
    const e = R.epi(hold), k = ds / 100; U.sun += k * e.sun; U.car += k * e.car;
    // Hohlrad und Planeten aus den Zähnen, damit alles kämmt
    sun.rotation.y = U.sun; car.rotation.y = U.car; let pr0 = 0; U.pl.forEach((q, i) => { const a = U.car + q.a, pr = a + Math.PI + (Z.sun * (a - U.sun) - Math.PI) / Z.pl; q.s.rotation.y = pr - U.car; if (!i) pr0 = pr; }); const a0 = U.car; ring.rotation.y = a0 - (Z.pl * (a0 - pr0) - Math.PI) / Z.ring;
    U.lock.forEach(b => { b.visible = hold === 'ring'; }); U.clamp.visible = hold === 'car'; U.pl.forEach((q, i) => { const a = U.car + q.a, r = rs + 0.02, o = U.arr[i]; if (live && hold !== 'free') o.set(V(r * Math.cos(a) + 0.5 * Math.sin(a), 0.62, -r * Math.sin(a) + 0.5 * Math.cos(a)), V(-Math.sin(a), 0, -Math.cos(a)), 1.0); else o.visible = false; });
  };
  U.rr = rr; U.rc = rc; U.rp = rp; return U;
}
