// Nachstrahl: Das Flugzeug fliegt durch ruhende Luft. Hinter ihm bleibt Luft in Bewegung zurück, das ist die verlorene Energie. Zeitlupe 1 : 25.
const WK = {
  a321: { e: 'leap', name: 'A321neo', make() { const A = window.makeA321(T, renderer, {}); A.pose({ gear: 0, conf: 0 }); return { r: A.ROOT, spin: a => { if (A.fans) for (const f of A.fans) f.set(a); } }; }, eng: [[4.2, -2.2, 5.75]] },
  b732: { e: 'jt8d', name: '737-200', make() { const A = window.makeB732(T, renderer, {}); if (A.poseGear) A.poseGear(0); return { r: A.ROOT }; }, eng: [[-3, -1.6, 4.8]] },
  dash: { e: 'prop', name: 'Dash 8-400', make() { const D = window.makeDash8(T, renderer, {}), w = group(null), hid = ['fahrwerk', 'hauptfahrwerk', 'bugfahrwerk']; D.root.rotation.y = Math.PI; w.add(D.root); D.comps.forEach(c => { if (hid.includes(c.id) || /gear/i.test(c.name) && !/nacelle/i.test(c.name)) c.g.visible = false; }); const x = D.LEN / 2 - D.XP; WK.dash.eng = [[x, D.YP, D.ZN]]; return { r: w, spin: a => D.ANIM.props.forEach(p => { p.hub.rotation.x = -a; }) }; }, eng: [[5.2, 0.99, 4.4]] },
  conc: { e: 'oly', name: 'Concorde', make() { const A = window.makeConcorde(T, renderer, { low: LOWP }); A.poseGear(0); A.ROOT.traverse(q => { if (q.name === 'ramps') q.traverse(o => { if (o.isMesh && [].concat(o.material)[0].isMeshBasicMaterial) o.visible = false; }); }); return { r: A.ROOT }; }, eng: [[-15.5, 0, 6.23], [-15.5, 0, 4.88]] },
};
function makeWake(parent) {
  const g = group(parent), KM = 0.3, SL = 25, U = { g, P: {}, KM }, rr = rng(77), X0 = -24, X1 = 24;                 // KM: Bildeinheiten je Meter
  const lanes = [0, 1].map(() => { const D = dots(g, LOWP ? 5000 : 9000, 0.085), q = []; for (let i = 0; i < D.n; i++) q.push([X0 + (X1 - X0) * rr(), Math.sqrt(rr()), rr() * TAU, rr()]); return { D, q }; });
  const plane = k => { if (U.P[k]) return U.P[k]; const w = WK[k], p = group(g), b = w.make(), f = group(p); f.rotation.y = Math.PI; f.scale.setScalar(KM); f.add(b.r); gone(b.r); b.r.updateMatrixWorld(true); const box = new T.Box3(), t = new T.Box3(); const inv = new T.Matrix4().copy(f.matrixWorld).invert(); f.updateMatrixWorld(true); inv.copy(f.matrixWorld).invert(); b.r.traverse(o => { if (!o.isMesh || !o.geometry) return; let v = o; while (v) { if (!v.visible) return; v = v.parent === g ? null : v.parent; } if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); t.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).applyMatrix4(inv); if (isFinite(t.min.x)) box.union(t); }); b.r.position.x -= (box.min.x + box.max.x) / 2; if (k === 'conc') { b.r.position.y -= 3.1; } if (k === 'a321') { b.r.position.y -= 3.82; } b.len = box.max.x - box.min.x; b.r.traverse(o => { if (o.isMesh) o.castShadow = false; }); return U.P[k] = Object.assign(b, { p, k }); };
  const c = new T.Color(); let t = 0, a = 0;
  const lane = (i, k, z, y) => {
    const w = WK[k], P = plane(k), e = R.ENG[w.e], q = R.perf(w.e, e.V, e.h), L = lanes[i], v = q.V * KM / SL, wr = q.rel * KM / SL, per = (X1 - X0 + 26) / v; let x = X1 + 9 - ((t % per) * v); if (!S.still) x = -7; P.p.visible = true; P.p.position.set(x, y, z);
    const G = GEO[w.e], rj = (w.e === 'prop' ? 2.0 : Math.sqrt(q.m / (q.A.rho * G.cool * q.Vj * Math.PI))), rc = Math.min(rj * 1.6, Math.sqrt(q.m / (q.A.rho * q.V * Math.PI))), E = []; for (const n of w.eng) E.push(n, [n[0], n[1], -n[2]]); const n = Math.min(L.D.n, L.q.length), TM = 1.7;
    for (let j = 0; j < n; j++) {
      const h = L.q[j], N = E[j % E.length], xe = x - N[0] * KM; let xs = h[0]; if (!S.still) { xs = X0 + (((h[0] - X0 + t * v) % (X1 - X0)) + X1 - X0) % (X1 - X0); } const tau = (xs - xe) / v; let px = xs, r = rc, al = 0.6, w1 = 0;
      if (tau > 0) { const d = Math.exp(-tau / TM); if (S.still) px = xs + wr * TM * (1 - d); else px = xs + wr * TM * (1 - d); w1 = q.rel * d; r = lerp(rc, rj, smooth(tau, 0, 0.12)) * (1 + 0.55 * (1 - d)); al = 0.95; } const R0 = r * KM * h[1]; L.D.pos[j * 3] = px; L.D.pos[j * 3 + 1] = y + N[1] * KM + R0 * Math.cos(h[2]); L.D.pos[j * 3 + 2] = z + N[2] * KM + R0 * Math.sin(h[2]); wCol(w1, c); const o = j * 4; L.D.col[o] = c.r; L.D.col[o + 1] = c.g; L.D.col[o + 2] = c.b; L.D.col[o + 3] = al * smooth(px, X0, X0 + 3) * (1 - smooth(px, X1 - 4, X1));
    } L.D.done(n); L.D.m.visible = true; return { q, x };
  };
  U.reset = () => { const e = R.ENG[WK[S.wk === 'two' ? 'a321' : S.wk].e]; t = 24 / (e.V * KM / SL); };
  U.upd = dt => { t += dt; a += dt * 6; for (const k in U.P) { U.P[k].p.visible = false; if (U.P[k].spin) U.P[k].spin(a); } if (S.wk === 'two') { U.r = [lane(0, 'a321', 5.2, -2.4), lane(1, 'b732', -5.2, 2.6)]; } else { U.r = [lane(0, S.wk, 0, 0)]; lanes[1].D.m.visible = false; } };
  U.at = (k, dx, dy) => { const P = U.P[k]; return P ? V(P.p.position.x + dx, P.p.position.y + dy, P.p.position.z) : V(0, 0, 0); };
  return U;
}
