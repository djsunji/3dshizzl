// Zeichen im Bild: Auftrieb, Gewicht und Last am Höhenleitwerk, Winkel von Flosse und Höhenruder, Spur, und die Wegansicht mit
// Geisterbildern: der ganze Flug von der Seite, eingefärbt nach Zustand, mit Anfangshöhe und tiefstem Punkt.
const SC = { ok: '#19b35b', up: '#ffb020', warn: '#ff3b47' };
const stateCol = h => h.w ? SC.warn : Math.abs(h.F) > 222 || Math.abs(h.g) > 6 ? SC.up : SC.ok;

/* ---------- Kräfte (Pfeile, Ursprung im Schwerpunkt) ---------- */
const aLift = arrow('#1d6fe0', 0.2), aWgt = arrow('#334155', 0.2), aTail = arrow('#e0364b', 0.13); scene.add(aLift, aWgt, aTail);
const angL = tubes(3), trail = tubes(3.4); scene.add(angL, trail);
const cgBall = (() => { const k = canvasTex(64, 64), g = k.g; g.fillStyle = '#fff'; g.beginPath(); g.arc(32, 32, 30, 0, TAU); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.moveTo(32, 32); g.arc(32, 32, 26, 0, Math.PI / 2); g.moveTo(32, 32); g.arc(32, 32, 26, Math.PI, Math.PI * 1.5); g.fill(); g.lineWidth = 4; g.strokeStyle = '#111'; g.beginPath(); g.arc(32, 32, 28, 0, TAU); g.stroke(); const m = new T.Sprite(new T.SpriteMaterial({ map: k.t, depthTest: false })); m.scale.setScalar(1.3); m.renderOrder = 20; scene.add(m); return m; })();
const TIP = { lift: V(0, 0, 0), wgt: V(0, 0, 0), tail: V(0, 0, 0), stab: V(0, 0, 0), elev: V(0, 0, 0), sec: V(0, 0, 0) };
const inP = v => v.applyQuaternion(ACP.quaternion).add(ACP.position);
const TAILK = 5;                                      // Pfeil am Leitwerk fünfmal so lang wie die am Flügel (sonst kaum zu sehen)
function drawForces(s, on) {
  const bal = on && (S.show === 'forces') && s.id === 'b732', tl = on && (bal || S.view === 'tail' && S.show !== 'none');
  aLift.visible = aWgt.visible = cgBall.visible = bal; aTail.visible = tl; const c = ACP.position, up = V(-Math.sin(s.gam), Math.cos(s.gam), 0), W = 9;
  if (bal) {
    // Schwerpunkt in % der mittleren Tiefe, Auftrieb des Flügels greift dahinter an (Neutralpunkt mit Klappenmoment)
    const xc = (s.cg - AC.b732.cg) * AC.b732.c, cg = inP(V(xc * -1, -0.2, 0)), xl = inP(V(-0.9 - (s.conf ? 0.5 : 0), 0.6, 0)); cgBall.position.copy(cg); const L = clamp(s.Lw / s.W, -1.4, 2.4) * W;
    aLift.set(xl, up.clone().multiplyScalar(sgn_(L)), Math.max(0.3, Math.abs(L))); aWgt.set(cg.clone().add(V(0, -1.2, 0)), V(0, -1, 0), W); TIP.lift.copy(xl).addScaledVector(up, L + 0.8); TIP.wgt.copy(cg).add(V(0, -W - 2.4, 0));
  }
  if (tl) { const f = s.Lt / s.W * W * (bal ? TAILK : 4), a = inP(S.view !== 'tail' ? PW(27.3, 0.55, 0) : s.id === 'a321' ? V(-18.9, -2.6, 8) : PW(27.6, -1.75, 6.3)); aTail.set(a.clone().addScaledVector(up, f < 0 ? -0.35 : 0.35), up.clone().multiplyScalar(f < 0 ? -1 : 1), clamp(Math.abs(f), 0.25, bal ? 9 : 2.6)); TIP.tail.copy(a).addScaledVector(up, clamp(f, bal ? -9 : -4, bal ? 9 : 2.6) + (f < 0 ? (bal ? -0.9 : -0.75) : 0.6)); }
}
// Schnitt durch das Leitwerk, neben dem Heck: Flosse (orange) und Höhenruder (grün) mit dreifach gezeichneten Winkeln, Rumpfachse weiss
const ANGK = 3, SEC = (() => {
  const g = group(ACP), st = group(g), el = group(st, [-0.5, 0, 0]), mat = c => new T.MeshStandardMaterial({ color: lin(c), roughness: 0.5, emissive: lin(c), emissiveIntensity: 0.05 }), ext = (P, m, par) => { const s = new T.Shape(); P.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); const x = new T.ExtrudeGeometry(s, { depth: 0.8, bevelEnabled: false }); x.translate(0, 0, -0.4); return mesh(x, m, par); };
  // halbe Dicke eines symmetrischen Profils, u von der Nase (0) bis hinten (1), Tiefe 4.3 m
  const th = u => 4.3 * 0.6 * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u ** 3 - 0.1015 * u ** 4) * 1.05, X = u => 2.45 - 4.3 * u, up = [], dn = []; for (let i = 0; i <= 24; i++) { const u = 0.68 * (i / 24) ** 1.8; up.push([X(u), th(u)]); dn.push([X(u), -th(u)]); } ext(up.concat(dn.reverse()), mat('#c95f00'), st);
  const r = th(0.7) * 0.9, e = []; for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + Math.PI * i / 10; e.push([Math.cos(a) * r, Math.sin(a) * r]); } e.push([-1.35, 0.02], [-1.35, -0.02]); ext(e, mat('#067a45'), el); mesh(new T.CylinderGeometry(0.07, 0.07, 0.84, 18), mStd('#1a2230'), st, null, [Math.PI / 2, 0, 0]); g.visible = false; return { g, st, el, th0: V(0, 0, 0) };
})();
function drawAngles(s, on) {
  angL.visible = SEC.g.visible = on; if (!on) return; const bus = s.id === 'a321'; SEC.g.position.copy(bus ? V(-19.6, -2.6, 8) : PW(28.2, -1.75, 6.3)); SEC.g.scale.setScalar(bus ? 1.15 : 0.95);
  SEC.st.rotation.z = -s.tu * DEG * ANGK; SEC.el.rotation.z = -s.de * DEG * Math.min(ANGK, 60 / Math.max(1, Math.abs(s.de))); ACP.updateMatrixWorld(true);
  const k = SEC.g.scale.x, at = (x, y) => SEC.g.localToWorld(V(x, y, 0.45)); tubeGeo([{ p: seg(at(-2.6, 0), at(3.2, 0), 40), c: '#ffffff', a: 0.95, dash: 13 }], angL.geometry); TIP.sec.copy(at(3.3, 0)); TIP.stab.copy(SEC.st.localToWorld(V(2.2, 0.5, 0.45))); TIP.elev.copy(SEC.el.localToWorld(V(-1.3, 0.25, 0.45)));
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
    const k = dist * Math.tan(camera.fov * DEG / 2) * 2 * camera.aspect * (isPhone() ? 0.095 : 0.066) / SPAN, put = (R, p, cc) => { if (n >= GHOST_N) return; quatOf(R, q); m4.compose(V(p[0], p[1], p[2]), q, sc.setScalar(k)); GHOST.setMatrixAt(n, m4); GHOST.setColorAt(n, col.copy(lin(cc))); n++; };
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
