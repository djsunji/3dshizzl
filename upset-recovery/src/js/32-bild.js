// Zeichen im Bild: Auftrieb und Gewicht, Anstellwinkel zwischen Nase und Bahn, Grenzen für Pitch und Querlage, Spur, und die Wegansicht
// mit Geisterbildern: der ganze Flug von der Seite, eingefärbt nach Zustand, mit Anfangshöhe und tiefstem Punkt.
const SC = { ok: '#19b35b', up: '#ffb020', warn: '#ff3b47' };
const stateCol = h => h.w ? SC.warn : Math.abs(h.ph) > 45 || h.th > 25 || h.th < -10 ? SC.up : SC.ok;

/* ---------- Pfeile und Winkel am Flugzeug (Weltachsen, Ursprung im Schwerpunkt) ---------- */
const aLift = arrow('#1d6fe0', 0.32), aWgt = arrow('#334155', 0.32), aFin = arrow('#e0364b', 0.3); scene.add(aLift, aWgt, aFin); aFin.visible = false;
const wedge = tubes(3.2), limArc = tubes(4), trail = tubes(3.4); scene.add(wedge, limArc, trail);
const wedgeF = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.32, side: T.DoubleSide, depthWrite: false })); wedgeF.frustumCulled = false; scene.add(wedgeF);
const TIP = { lift: V(0, 0, 0), wgt: V(0, 0, 0), nose: V(0, 0, 0), path: V(0, 0, 0), aoa: V(0, 0, 0), fin: V(0, 0, 0), limU: V(0, 0, 0), limD: V(0, 0, 0) };
const vF = V(0, 0, 0), vU = V(0, 0, 0), vR = V(0, 0, 0), vP = V(0, 0, 0);
function drawAero(s, on) {
  vF.set(1, 0, 0).applyQuaternion(ACP.quaternion); vU.set(0, 1, 0).applyQuaternion(ACP.quaternion); vR.set(0, 0, 1).applyQuaternion(ACP.quaternion);
  aLift.visible = aWgt.visible = on && S.show !== 'limits' && S.show !== 'fin'; wedge.visible = wedgeF.visible = on && S.show !== 'limits' && S.show !== 'fin';
  const c = ACP.position;
  if (aLift.visible) {
    const L = clamp(s.n, -1.2, 3) * 11; vP.copy(vF).multiplyScalar(-Math.sin(s.a)).addScaledVector(vU, Math.cos(s.a)); aLift.set(c.clone().addScaledVector(vU, 1), vP.clone().multiplyScalar(L < 0 ? -1 : 1), Math.max(0.5, Math.abs(L))); aWgt.set(c.clone().add(V(0, -1, 0)), V(0, -1, 0), 11);
    TIP.lift.copy(c).addScaledVector(vP, L + (L < 0 ? -2 : 2.5)); TIP.wgt.copy(c).add(V(0, -14.2, 0));
    // Anstellwinkel: Rumpfachse (weiss) gegen Bahn (magenta), ab dem Schwerpunkt nach vorn, mit gefülltem Fächer
    const r0 = 22, r1 = 41, col = s.a > s.cf.sw * DEG ? SC.warn : s.a > s.cf.sw * 0.8 * DEG ? SC.up : SC.ok, at = (a, r) => c.clone().addScaledVector(vF, Math.cos(a) * r).addScaledVector(vU, -Math.sin(a) * r);
    const arc = [...Array(17)].map((_, i) => at(s.a * i / 16, 36));
    tubeGeo([{ p: seg(at(0, r0), at(0, r1), 14), c: '#ffffff', a: 0.95, dash: 9 }, { p: seg(at(s.a, 4), at(s.a, r1 + 3), 14), c: '#ff4fa3', a: 1 }, { p: arc, c: col, a: 1 }], wedge.geometry);
    const Q = []; for (let i = 0; i < 16; i++) { const o = c, a = arc[i], b = arc[i + 1]; Q.push(o.x, o.y, o.z, a.x, a.y, a.z, b.x, b.y, b.z); }
    wedgeF.geometry.setAttribute('position', new T.Float32BufferAttribute(Q, 3)); wedgeF.material.color.set(col);
    TIP.nose.copy(at(0, r1 + 1)); TIP.path.copy(at(s.a, r1 + 4)); TIP.aoa.copy(at(s.a / 2, 38));
  }
  // Kraft am Seitenleitwerk
  aFin.visible = S.show === 'fin' && S.view !== 'seat' && S.view !== 'path'; const fp = PW(39.5, 8.6, 0).applyQuaternion(ACP.quaternion).add(c);
  if (aFin.visible) { const f = s.fin; aFin.set(fp, vR.clone().multiplyScalar(f > 0 ? -1 : 1), Math.max(0.4, Math.min(1.6, Math.abs(f)) * 14)); const k = Math.abs(f) > 1 ? SC.warn : Math.abs(f) > 0.67 ? SC.up : SC.ok; aFin.userData.mat.color.copy(lin(k)); aFin.userData.mat.emissive.copy(lin(k)); }
  TIP.fin.copy(fp).add(V(0, 4, 0));
}
// Grenzen: im Seitenblick Pitch +25°/−10°, von hinten Querlage 45°. Der Bogen steht zum Horizont, das Flugzeug dreht darin.
function drawLimits(s) {
  const on = S.show === 'limits' && (S.view === 'side' || S.view === 'behind' || S.view === 'ahead') && S.mode === 'fly'; limArc.visible = on; if (!on) return;
  const trk = s.trk || 0, f = V(Math.cos(trk), 0, Math.sin(trk)), r = V(-Math.sin(trk), 0, Math.cos(trk)), L = [], up = V(0, 1, 0);
  if (S.view === 'side') {
    const p = (a, d) => f.clone().multiplyScalar(Math.cos(a * DEG) * d).addScaledVector(up, Math.sin(a * DEG) * d), arc = (a, b, c, d) => L.push({ p: [...Array(25)].map((_, i) => p(lerp(a, b, i / 24), d || 32)), c, a: 1 });
    arc(-10, 25, SC.ok); arc(25, 55, SC.warn); arc(-40, -10, SC.warn); for (const a of [25, -10]) L.push({ p: [p(a, 24), p(a, 35)], c: '#ffffff', a: 1 }); L.push({ p: seg(p(0, 23), p(0, 34), 10), c: '#ffffff', a: 0.8, dash: 5 });
    const th = s.th / DEG; L.push({ p: [p(th, 22), p(th, 33.5)], c: '#ffd43b', a: 1 }); TIP.limU.copy(p(25, 38)); TIP.limD.copy(p(-10, 38));
  } else {
    const p = (a, d) => r.clone().multiplyScalar(Math.sin(a * DEG) * d).addScaledVector(up, Math.cos(a * DEG) * d), arc = (a, b, c) => L.push({ p: [...Array(25)].map((_, i) => p(lerp(a, b, i / 24), 25)), c, a: 1 });
    arc(-45, 45, SC.ok); arc(45, 100, SC.warn); arc(-100, -45, SC.warn); for (const a of [-45, 45]) L.push({ p: [p(a, 22), p(a, 28)], c: '#ffffff', a: 1 });
    const b = s.ph / DEG; L.push({ p: [p(b, 9), p(b, 24.5)], c: '#ffd43b', a: 1 }); TIP.limU.copy(p(45, 30)); TIP.limD.copy(p(-45, 30));
  }
  tubeGeo(L, limArc.geometry);
}
// Spur der letzten Sekunden
function drawTrail(s, on) {
  const H = s.hist, pts = []; trail.visible = on; if (!on) return;
  for (let i = Math.max(0, H.length - 80); i < H.length; i += 2) { const p = H[i].p; pts.push(V(p[0] - s.pos[0], p[1] - s.pos[1], p[2] - s.pos[2])); }
  if (pts.length > 2) { pts.pop(); pts.push(V(0, 0, 0)); } trail.visible = pts.length > 2; if (trail.visible) tubeGeo([{ p: pts, c: '#ff4fa3', a: 0, a1: 0.85 }], trail.geometry);
}

/* ---------- Wegansicht ---------- */
const PATH = (() => {
  const G = group(scene), rib = tubes(4.6), aux = tubes(1.8); G.add(rib, aux); GHOST.visible = false; GHOST.parent.remove(GHOST); G.add(GHOST);
  const c = V(0, 3000, 0), box = { x0: 0, x1: 1, y0: 0, y1: 1, z0: 0, z1: 1 }, m4 = new T.Matrix4(), q = new T.Quaternion(), sc = V(1, 1, 1), col = new T.Color(); let t0 = -1e9, dist = 2500, key = '';
  const start = V(0, 0, 0), low = V(0, 0, 0), end = [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)];
  // Kasten um alle Bahnen, daraus Mitte und Abstand der Kamera
  function bounds(dt) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9; const add = p => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); z0 = Math.min(z0, p[2]); z1 = Math.max(z1, p[2]); };
    SIMS.forEach(s => { s.hist.forEach(h => add(h.p)); add(s.pos); }); Object.assign(box, { x0, x1, y0, y1, z0, z1 });
    const k = dt ? 1 - Math.exp(-dt / 0.5) : 1, th = Math.tan(camera.fov * DEG / 2), w = Math.max(x1 - x0, 900), h = Math.max(y1 - y0, 260), d = Math.max(w * (isPhone() ? 0.6 : S.mode === 'cmp' ? 0.68 : 0.8) / (th * camera.aspect), h * 0.95 / th) * (isPhone() ? 1.15 : 1.08) + (z1 - z0) * 0.4;
    c.x += ((x0 + x1) / 2 - c.x) * k; c.y += ((y0 + y1) / 2 - c.y) * k; c.z += ((z0 + z1) / 2 - c.z) * k; const d1 = dist; dist += (d - dist) * k; return dist / d1;
  }
  return { G, c, start, low, end, bounds, get dist() { return dist; }, show(v) { G.visible = v; GHOST.visible = v; }, dirty() { t0 = -1e9; }, draw(now) {
    G.position.set(-c.x, -c.y, -c.z); if (now - t0 < 180) return; t0 = now; const one = SIMS.length === 1, L = [], A = []; let n = 0;
    const k = dist * Math.tan(camera.fov * DEG / 2) * 2 * camera.aspect * (isPhone() ? 0.095 : 0.066) / 44.5, put = (R, p, cc) => { if (n >= GHOST_N) return; quatOf(R, q); m4.compose(V(p[0], p[1], p[2]), q, sc.setScalar(k)); GHOST.setMatrixAt(n, m4); GHOST.setColorAt(n, col.copy(lin(cc))); n++; };
    SIMS.forEach((s, i) => {
      const H = s.hist; if (H.length < 2) return; let run = [], cc = '';
      H.forEach((h, j) => { const cj = one ? stateCol(h) : TCOL[i], p = V(...h.p); if (cj !== cc && run.length) { run.push(p); L.push({ p: run, c: cc, a: 0.95 }); run = []; } cc = cj; run.push(p); }); run.push(V(...s.pos)); if (run.length > 1) L.push({ p: run, c: cc, a: 0.95 });
      const T_ = H[H.length - 1].t - H[0].t, gap = Math.max(one ? 2 : 4, T_ / (one ? 9 : 5)); let nx = H[0].t; H.forEach(h => { if (h.t >= nx && H[H.length - 1].t - h.t > gap * 0.7) { put(h.R, h.p, one ? stateCol(h) : TCOL[i]); if (one) A.push({ p: [V(...h.p), V(h.p[0], box.y0 - (box.y1 - box.y0) * 0.06, h.p[2])], c: '#ffffff', a: 0.4 }); nx = h.t + gap; } });
      put(s.R, s.pos, one ? stateCol(H[H.length - 1]) : TCOL[i]); end[i].set(...s.pos).sub(c).add(V(0, k * 9, 0));
    });
    const a = SIMS[0].hist[0].p; let lo = null; SIMS[0].hist.forEach(h => { if (!lo || h.p[1] < lo[1]) lo = h.p; });
    A.push({ p: seg(V(box.x0 - 60, a[1], a[2]), V(box.x1 + 60, a[1], a[2]), 20), c: '#ffffff', a: 0.75, dash: 46 }); if (one && lo && a[1] - lo[1] > 25) A.push({ p: seg(V(box.x0 - 60, lo[1], lo[2]), V(box.x1 + 60, lo[1], lo[2]), 20), c: '#ffd43b', a: 0.9, dash: 46 });
    start.set(a[0], a[1], a[2]).sub(c); if (lo) low.set(lo[0], lo[1], lo[2]).sub(c);
    GHOST.count = n; GHOST.instanceMatrix.needsUpdate = true; if (GHOST.instanceColor) GHOST.instanceColor.needsUpdate = true; tubeGeo(L, rib.geometry); tubeGeo(A, aux.geometry);
  } };
})();
