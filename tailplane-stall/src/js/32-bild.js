// Zeichen im Bild: Kräfte, Abwind von Flügel zu Leitwerk, Schnitt durch das Leitwerk mit gerechneter Umströmung (Panelverfahren) und
// Ablöseblase, Wollfäden an der Unterseite der Flosse, und die Wegansicht mit Geisterbildern.
const SC = { ok: '#19b35b', up: '#ffb020', warn: '#ff3b47' };
const marCol = m => m < 0.2 ? SC.warn : m < 3.5 ? SC.up : SC.ok, stateCol = h => h.w ? SC.warn : h.m < 3.5 ? SC.up : SC.ok;
const TIP = { lift: V(0, 0, 0), wgt: V(0, 0, 0), tail: V(0, 0, 0), air: V(0, 0, 0), lim: V(0, 0, 0), bub: V(0, 0, 0), elev: V(0, 0, 0), ice: V(0, 0, 0), suck: V(0, 0, 0), sec: V(0, 0, 0), dw: V(0, 0, 0), tuft: V(0, 0, 0), wing: V(0, 0, 0) };
const inP = v => v.applyQuaternion(ACP.quaternion).add(ACP.position);

/* ---------- Kräfte (Pfeile, Ursprung im Schwerpunkt) ---------- */
const aLift = arrow('#1d6fe0', 0.11), aWgt = arrow('#334155', 0.11), aTail = arrow('#d6246e', 0.09), trail = tubes(3.4); scene.add(aLift, aWgt, aTail, trail);
const cgBall = (() => { const k = canvasTex(64, 64), g = k.g; g.fillStyle = '#fff'; g.beginPath(); g.arc(32, 32, 30, 0, TAU); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.moveTo(32, 32); g.arc(32, 32, 26, 0, Math.PI / 2); g.moveTo(32, 32); g.arc(32, 32, 26, Math.PI, Math.PI * 1.5); g.fill(); g.lineWidth = 4; g.strokeStyle = '#111'; g.beginPath(); g.arc(32, 32, 28, 0, TAU); g.stroke(); const m = new T.Sprite(new T.SpriteMaterial({ map: k.t, depthTest: false })); m.scale.setScalar(0.55); m.renderOrder = 20; scene.add(m); return m; })();
const TAILK = 4;                                      // Pfeil am Leitwerk viermal so lang wie die anderen (sonst kaum zu sehen)
function drawForces(s, on) {
  aLift.visible = aWgt.visible = cgBall.visible = aTail.visible = on; if (!on) return; const up = V(-Math.sin(s.gam), Math.cos(s.gam), 0), W = 4.6, we = AC.m * G0, xc = (s.cg - AC.cg) * AC.c, cg = inP(PW(5.52 + xc, 2.0, 0)), xl = inP(PW(5.62 + s.f * 0.006, 2.95, 0));
  cgBall.position.copy(cg); const L = clamp((s.n * we - s.Lt) / we, -1.2, 2.2) * W; aLift.set(xl, up.clone().multiplyScalar(sgn_(L)), Math.max(0.2, Math.abs(L))); aWgt.set(cg.clone().add(V(0, -0.35, 0)), V(0, -1, 0), W); TIP.lift.copy(xl).addScaledVector(up, L + 0.35); TIP.wgt.copy(cg).add(V(0, -W - 1.3, 0));
  const f = s.Lt / we * W * TAILK, a = inP(PW(12.95, 2.78, 1.6)); aTail.set(a.clone().addScaledVector(up, f < 0 ? -0.12 : 0.12), up.clone().multiplyScalar(sgn_(f)), clamp(Math.abs(f), 0.15, 5)); TIP.tail.copy(a).addScaledVector(up, clamp(f, -5, 5) + (f < 0 ? -0.75 : 0.3));
}
// Spur der letzten Sekunden
function drawTrail(s, on) {
  const H = s.hist, pts = []; trail.visible = on; if (!on) return;
  for (let i = Math.max(0, H.length - 80); i < H.length; i += 2) { const p = H[i].p; pts.push(V(p[0] - s.pos[0], p[1] - s.pos[1], p[2] - s.pos[2])); }
  if (pts.length > 2) { pts.pop(); pts.push(V(0, 0, 0)); } trail.visible = pts.length > 2; if (trail.visible) tubeGeo([{ p: pts, c: '#ff4fa3', a: 0, a1: 0.85 }], trail.geometry);
}

/* ---------- Umströmung: Quellen und ein Wirbel auf dem Umriss (Hess und Smith), Koordinaten in Tiefen: x nach hinten, y nach oben ---------- */
function panelSolve(P, te, al) {
  const n = P.length, p = []; for (let j = 0; j < n; j++) { const a = P[j], b = P[(j + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1e-6; p.push([a[0], a[1], dx / l, dy / l, l]); }
  const ind = (q, x, y, o) => { const dx = x - q[0], dy = y - q[1], X = dx * q[2] + dy * q[3], Y = -dx * q[3] + dy * q[2], r1 = X * X + Y * Y, r2 = (X - q[4]) * (X - q[4]) + Y * Y, u = -0.0795775 * Math.log((r2 + 1e-9) / (r1 + 1e-9)), v = 0.1591549 * (Math.atan2(Y, X - q[4]) - Math.atan2(Y, X)); o[0] = u * q[2] - v * q[3]; o[1] = u * q[3] + v * q[2]; };
  const A = [], c = Math.cos(al), s = Math.sin(al), o = [0, 0], cp = p.map(q => [q[0] + q[2] * q[4] / 2 - q[3] * 1e-7, q[1] + q[3] * q[4] / 2 + q[2] * 1e-7]), K = new Float64Array(n + 2), U = te - 1, D = te;
  for (let i = 0; i < n; i++) { const R = new Float64Array(n + 2), t = p[i]; for (let j = 0; j < n; j++) { ind(p[j], cp[i][0], cp[i][1], o); R[j] = -o[0] * t[3] + o[1] * t[2]; const vx = o[1], vy = -o[0]; R[n] += -vx * t[3] + vy * t[2]; if (i === U || i === D) { K[j] += o[0] * t[2] + o[1] * t[3]; K[n] += vx * t[2] + vy * t[3]; } } R[n + 1] = c * t[3] - s * t[2]; if (i === U || i === D) K[n + 1] -= c * t[2] + s * t[3]; A.push(R); } A.push(K);
  const N = n + 1; for (let k = 0; k < N; k++) { let m = k; for (let i = k + 1; i < N; i++) if (Math.abs(A[i][k]) > Math.abs(A[m][k])) m = i; const t = A[k]; A[k] = A[m]; A[m] = t; const d = A[k][k] || 1e-12; for (let i = k + 1; i < N; i++) { const f = A[i][k] / d; if (f) for (let j = k; j <= N; j++) A[i][j] -= f * A[k][j]; } }
  const X = new Float64Array(N); for (let i = N - 1; i >= 0; i--) { let v = A[i][N]; for (let j = i + 1; j < N; j++) v -= A[i][j] * X[j]; X[i] = v / (A[i][i] || 1e-12); }
  const g = X[n]; return (x, y, r) => { let u = c, v = s; for (let j = 0; j < n; j++) { ind(p[j], x, y, o); u += X[j] * o[0] + g * o[1]; v += X[j] * o[1] - g * o[0]; } r[0] = u; r[1] = v; };
}
// Umriss des Leitwerks mit gelegtem Ruder und Ablösung an der Unterseite. Liefert Körper, Verdrängung und Index der Hinterkante
const HGU = TL.uh + 0.03;
function tailShape(de, bub, x, ice) {
  const c = Math.cos(de * DEG), s = Math.sin(de * DEG), hy = camb(HGU, TL.m), rot = (u, y) => { if (u <= HGU) return [u, y]; const a = u - HGU, b = y - hy, k = Math.min(1, a / 0.06), cc = lerp(1, c, k), ss = s * k; return [HGU + a * cc - b * ss, hy + a * ss + b * cc]; }, N = 21, uc = [], up = [], lo = [], sh = [];
  for (let i = 0; i <= N; i++) uc.push((1 - Math.cos(i / N * Math.PI)) / 2); uc[0] = 0;
  const ur = 0.1 + 0.42 * bub, bump = u => { const b = u < ur ? Math.sin(Math.PI * Math.pow(u / ur, 0.7)) * 0.048 * bub : 0, f = x * (0.03 + 0.17 * Math.sin(Math.min(1, u / 0.85) * Math.PI / 2)) * smooth(u, 0, 0.09); return Math.max(b * (1 - x), f); };
  for (const u of uc) { const h = thick(u, TL.t), m = camb(u, TL.m); up.push(rot(u, m + h)); const q = rot(u, m - h); lo.push(q); sh.push([q[0] + (u > HGU ? s * bump(u) * 0.6 : 0), q[1] - bump(u)]); }
  const P = up.slice(), te = up[N], wk = []; let ti = N; if (x > 0.03) { const L = 0.75 * x, b = sh[N], ex = te[0] + L, ey = (te[1] + b[1]) / 2 - 0.05 * x, M_ = 5; for (let i = 1; i <= M_; i++) { const k = i / M_; P.push([lerp(te[0], ex, k), lerp(te[1], ey, k) + 0.02 * x * Math.sin(k * Math.PI)]); } ti = P.length - 1; for (let i = M_ - 1; i >= 0; i--) { const k = i / M_, q = [lerp(b[0], ex, k), lerp(b[1], ey, k) - 0.03 * x * Math.sin(k * Math.PI)]; P.push(q); wk.push(q); } wk.reverse(); wk.push([ex, ey]); } else P[N] = te;
  for (let i = x > 0.03 ? N - 1 : N - 1; i > 0; i--) P.push(sh[i]); return { P, te: ti, up, lo, sh, wk, ur, TE: te };
}

/* ---------- Schnitt neben dem Leitwerk ---------- */
const SECC = 3.5, SEC = (() => {
  const g = group(ACP, PW(13.35, 2.95, 5.4).toArray()), X = u => (0.52 - u) * SECC, Y = y => y * SECC, ext = (r, d, mat, par) => { const s = new T.Shape(); r.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); const e = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); e.translate(0, 0, -d / 2); return mesh(crease(e, 30), mat, par); };
  const plate = mesh(new T.PlaneGeometry(9.5, 5.5), new T.MeshBasicMaterial({ color: '#0a1b34', transparent: true, opacity: 0.86, depthWrite: false, side: T.DoubleSide }), g, [0.05, 0, -0.55]); plate.renderOrder = 7;
  const stm = mStd('#eef2f7', { roughness: 0.45, emissive: lin('#ffffff'), emissiveIntensity: 0.1 }), elm = mStd('#12a05c', { roughness: 0.5, emissive: lin('#12a05c'), emissiveIntensity: 0.12 });
  const st = ext(foilRing(TL.t, TL.m, 0, TL.uh).map(([u, y]) => [X(u), Y(y)]), 0.5, stm, g), el = group(g, [X(HGU), Y(camb(HGU, TL.m)), 0]); ext(foilRing(TL.t * 0.97, TL.m, TL.uh + 0.035, 1, true).map(([u, y]) => [X(u) - X(HGU), Y(y - camb(HGU, TL.m))]), 0.5, elm, el); mesh(new T.CylinderGeometry(0.045, 0.045, 0.54, 16), OM.dark, g, [X(HGU), Y(camb(HGU, TL.m)), 0], [Math.PI / 2, 0, 0]);
  const icm = mStd('#7cc8ff', { roughness: 0.25, emissive: lin('#3f9fe8'), emissiveIntensity: 0.35 }), ice = {}; for (const k of ['inter', 'boot', 'horn']) { let a = 0; ice[k] = ext(iceRing(k, i => { a = a * 0.4 + jit() * 0.3; return a; }).map(([u, y]) => [X(u), Y(y)]), 0.56, icm, g); }
  const flow = flowTubes(2.8, 1.1), geo = tubes(3.2, { depthTest: false }), swirl = flowTubes(2.6, 1.6); flow.renderOrder = 8; swirl.renderOrder = 9; geo.renderOrder = 10; g.add(flow, geo, swirl);
  const fillG = new T.BufferGeometry(), fill = mesh(fillG, new T.MeshBasicMaterial({ color: '#ff5a4d', transparent: true, opacity: 0.55, depthWrite: false, side: T.DoubleSide }), g); fill.renderOrder = 8; fill.frustumCulled = false;
  const zone = mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: '#ff3b47', transparent: true, opacity: 0.28, depthWrite: false, side: T.DoubleSide }), g); zone.renderOrder = 8; zone.frustumCulled = false;
  const aAir = arrow('#5bb8ff', 0.05), aLoad = arrow('#ff4fa3', 0.075), aSuck = arrow('#ffb020', 0.055); g.add(aAir, aLoad, aSuck);
  // Rahmen: wo der Schnitt liegt
  const cut = tubes(2.2), q = foilRing(TL.t * 1.12, TL.m, 0, 1).map(([u, y]) => PW(TL.X - 0.03 + u * TL.c * 1.04, TL.h + y * TL.c, 2.2)); tubeGeo([{ p: q, c: '#ffd43b', a: 1, closed: true }, { p: seg(PW(TL.X, TL.h, 2.2), PW(11.2, 5.55, 4.85), 12), c: '#ffd43b', a: 0.55, dash: 9 }, { p: seg(PW(TL.X + TL.c, TL.h, 2.2), PW(15.7, 0.45, 4.85), 12), c: '#ffd43b', a: 0.55, dash: 9 }], cut.geometry); ACP.add(cut);
  g.visible = cut.visible = false; let key = '', t0 = -1e9;
  function redraw(s) {
    const ph = isPhone(), D = tailShape(s.de, s.bub, s.x, s.ice), vel = panelSolve(D.P, D.te, s.at * DEG), v = [0, 0], w = [0, 0], L = [], nl = ph ? 11 : 15, h = ph ? 0.036 : 0.028, z = 0.3, at = s.at * DEG;
    for (let i = 0; i < nl; i++) { const y0 = (i / (nl - 1) - 0.5) * 1.36, x0 = -0.86; let x = x0, y = y0 - 0.42 * Math.tan(at) * 1.0, p = []; for (let k = 0; k < 150; k++) { if (x > 1.86 || Math.abs(y) > 0.76) { if (p.length && x > 1.86 || p.length > 1 && Math.abs(y) > 0.76) break; } if (Math.abs(y) <= 0.76) p.push(V(X(x), Y(y), z)); vel(x, y, v); vel(x + v[0] * h * 0.5, y + v[1] * h * 0.5, w); x += w[0] * h; y += w[1] * h; } if (p.length > 4) { const a = p.length / 9; L.push({ p, c: '#cfe9ff', a: 1, dash: a }); } }
    tubeGeo(L, flow.geometry);
    // Gebiet der abgelösten Strömung
    const lo = D.lo, sh = D.sh, F = []; for (let i = 0; i < lo.length - 1; i++) for (const q of [lo[i], sh[i], lo[i + 1], lo[i + 1], sh[i], sh[i + 1]]) F.push(X(q[0]), Y(q[1]), 0.27); if (s.x > 0.03) { const k = D.wk; for (let i = 0; i < k.length - 1; i++) for (const q of [D.TE, k[i], k[i + 1]]) F.push(X(q[0]), Y(q[1]), 0.27); } fillG.setAttribute('position', new T.Float32BufferAttribute(F, 3)); fill.visible = s.bub > 0.08;
    const E = []; const ed = (cx, cy, a, b) => { const p = []; for (let k = 0; k <= 26; k++) { const t = -k / 26 * TAU; p.push(V(X(cx + Math.cos(t) * a), Y(cy + Math.sin(t) * b), 0.33)); } E.push({ p, c: '#ff7a6b', a: 0.95, dash: 3 }); };
    if (s.x > 0.2) { const k = s.x; for (const u of [0.24, 0.52, 0.8]) { const i = lo.findIndex((q, j) => j / (lo.length - 1) > 0.32 + (u - 0.24) * 0.75), a = lo[i], b = sh[i]; ed((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.11, Math.max(0.01, Math.hypot(a[0] - b[0], a[1] - b[1]) * 0.4)); } ed(D.TE[0] + 0.2 * k, D.TE[1] - 0.07 * k, 0.13 * k, 0.055 * k); }
    else if (s.bub > 0.15) { const u = D.ur * 0.45, m = camb(u, TL.m) - thick(u, TL.t); ed(u, m - 0.024 * s.bub, D.ur * 0.3, 0.019 * s.bub); } tubeGeo(E.length ? E : [{ p: [V(0, 0, 0), V(0.001, 0, 0)], c: '#ffffff', a: 0 }], swirl.geometry);
    // Anströmung und Grenze: Strahlen von der Nase nach vorn
    const R = 1.75, ray = (deg, r) => { const a = deg * DEG; return V(X(0) + Math.cos(a) * r, -Math.sin(a) * r, 0.36); }, Z = [], n = 10, c1 = s.cr - 11; for (let i = 0; i < n; i++) { const a = lerp(s.cr, c1, i / n), b = lerp(s.cr, c1, (i + 1) / n); for (const p of [ray(0, 0.12), ray(a, R), ray(b, R)]) Z.push(p.x, p.y, p.z); } zone.geometry.setAttribute('position', new T.Float32BufferAttribute(Z, 3)); zone.geometry.attributes.position.needsUpdate = true;
    const arc = []; for (let i = 0; i <= 16; i++) arc.push(ray(s.at * i / 16, R * 0.62)); tubeGeo([{ p: [ray(0, 0.12), ray(0, R)], c: '#ffffff', a: 0.85 }, { p: seg(ray(s.cr, 0.12), ray(s.cr, R), 20), c: '#ff5964', a: 1, dash: 8 }, { p: arc, c: '#8fd0ff', a: 1 }], geo.geometry);
    aAir.set(ray(s.at, R * 1.18), ray(s.at, 0).sub(ray(s.at, 1)), R * 1.06); 
  }
  return { g, X, Y, el, show(v) { g.visible = cut.visible = v; }, draw(s, now) {
    const T_ = now / 1000; flow.material.uniforms.uT.value = swirl.material.uniforms.uT.value = S.play && !calmMotion.matches ? T_ : 0; el.rotation.z = -s.de * DEG; for (const k in ice) ice[k].visible = k === s.ice;
    const k = [s.at.toFixed(1), (s.de * 2).toFixed(0), s.bub.toFixed(2), s.x.toFixed(2), s.cr.toFixed(1)].join(); if (k !== key && (now - t0 > (isPhone() ? 260 : 110) || now < t0)) { key = k; t0 = now; redraw(s); }
    const L = s.clt * 1.75, x0 = X(0.27), up = L > 0; aLoad.set(V(x0, up ? 0.3 : -0.3, 0.42), V(0, up ? 1 : -1, 0), clamp(Math.abs(L), 0.02, 2)); const F = sepF(s.bub, s.x) / 400, e = V(X(0.88) - X(HGU), -0.12, 0.42).applyAxisAngle(V(0, 0, 1), el.rotation.z).add(el.position); aSuck.visible = F > 0.12; if (F > 0.12) aSuck.set(e, V(0, -1, 0), 0.35 + 0.95 * F);
    ACP.updateMatrixWorld(true); const wl = v => g.localToWorld(v); wl(TIP.air); TIP.tail.copy(wl(V(x0, (up ? 1 : -1) * (0.3 + Math.abs(L)) - (up ? 0 : 0.5), 0.42))); TIP.suck.copy(wl(e.clone().add(V(0, -0.7 - 0.95 * F, 0)))); TIP.elev.copy(wl(V(X(0.86) - X(HGU), 0.12, 0.3).applyAxisAngle(V(0, 0, 1), el.rotation.z).add(el.position))); TIP.ice.copy(wl(V(X(0.02), Y(0.075), 0.3))); TIP.sec.copy(wl(V(3.3, -2.35, 0))); TIP.bub.copy(wl(V(X(s.x > 0.3 ? 0.55 : 0.2), Y(-0.1 - 0.17 * s.x), 0.4))); { const a = -(s.cr - 13) * DEG; TIP.lim.copy(wl(V(X(0) + Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0.36))); const b = -s.at * DEG; TIP.air.copy(wl(V(X(0) + Math.cos(b) * 2.1, Math.sin(b) * 2.1, 0.36))); }
  } };
})();

/* ---------- Abwind: Luftbänder vom Flügel zum Leitwerk, Neigung aus dem gerechneten Winkel am Flügel und am Leitwerk ---------- */
const AIR = (() => {
  const m = flowTubes(3.6, 1.2); m.material.uniforms.uB.value = 0.6; m.renderOrder = 5; ACP.add(m); m.visible = false; const aw = arrow('#ffd43b', 0.085); ACP.add(aw); let t0 = -1e9;
  return { show(v) { m.visible = v; aw.visible = v; }, draw(s, now) {
    m.material.uniforms.uT.value = S.play && !calmMotion.matches ? now / 1000 : 0; ACP.updateMatrixWorld(true); TIP.dw.copy(ACP.localToWorld(PW(11.1, TL.h + 0.95 + Math.tan(-s.at * DEG) * 1.6, 2.2))); if (now - t0 < 120 && now > t0) return; t0 = now;
    const a = s.a / RD, L = [], c = marCol(s.mar), e = a - s.at, sl = X => X < WG.X - 0.2 ? a + e * 0.12 * smooth(X, 1, WG.X) : lerp(a + e * 0.12, s.at, smooth(X, WG.X, WG.X + 3.4));
    for (const z of [-2.55, -1.55, 1.55, 2.55]) for (let i = 0; i < 5; i++) {
      const y1 = TL.h - 0.46 + i * 0.23, P = []; let y = y1; const A = []; for (let X = TL.X; X > 0.8; X -= 0.2) { A.push([X, y]); y -= Math.tan(sl(X - 0.1) * DEG) * 0.2; } A.reverse(); y = y1; const hs = s.x * (i < 2 ? -1 : 0.25); for (let X = TL.X + 0.15; X < 16.2; X += 0.15) { const u = (X - TL.X) / TL.c; y += Math.tan(s.at * (1 - 0.6 * smooth(u, 0, 1)) * DEG) * 0.15; A.push([X, y + (Math.abs(y - TL.h) < 0.12 && u < 1 ? (i < 2 ? -0.1 : 0.1) : 0) + hs * 0.35 * smooth(u, 0.1, 1.3) + (s.x > 0.3 && u > 0.5 ? jit() * 0.12 * s.x : 0)]); }
      // nicht durch den Flügel
      A.forEach(([X, Y]) => { const u = (X - WG.X) / WG.c, g = Math.exp(-(((u - 0.45) / 0.62) ** 2)), cy = WG.h + 0.05 - s.f * 0.004 * Math.max(0, u - 0.6), d = Y - cy, k = 0.27 * g; let yy = Y; if (Math.abs(d) < k) yy = cy + (i < 2 ? -k : k) * (0.9 + 0.1 * Math.abs(d) / k); P.push(PW(X, yy, z)); });
      for (let r = 0; r < 2; r++) for (let j = 1; j < P.length - 1; j++) P[j].y = (P[j - 1].y + 2 * P[j].y + P[j + 1].y) / 4; L.push({ p: P, c: i === 2 || i === 1 || i === 3 ? c : '#dff1ff', a: 1, dash: 9 });
    }
    tubeGeo(L, m.geometry); const b = -s.at * DEG; aw.set(PW(TL.X - 0.08 - Math.cos(b) * 1.5, TL.h + Math.sin(b) * 1.5, 3.5), V(-Math.cos(b), -Math.sin(b), 0), 1.5);
  } };
})();

/* ---------- Wollfäden an der Unterseite von Flosse und Ruder ---------- */
const TUFT = (() => {
  const NZ_ = 13, U = [0.09, 0.2, 0.31, 0.43, 0.55, 0.7, 0.84], n = NZ_ * U.length * 2, g = new T.CylinderGeometry(0.011, 0.006, 0.17, 5); g.translate(0, 0.085, 0); const m = new T.InstancedMesh(g, mStd('#d6246e', { roughness: 0.8, emissive: lin('#d6246e'), emissiveIntensity: 0.35 }), n); m.frustumCulled = false; ACP.add(m); m.visible = false; const M4 = new T.Matrix4(), q = new T.Quaternion(), p = V(0, 0, 0), d = V(0, 0, 0), y = V(0, 1, 0), one = V(1, 1, 1), c = new T.Color();
  return { show(v) { m.visible = v; }, draw(s, now) {
    let k = 0; const t = S.play && !calmMotion.matches ? now / 1000 : 0, cd = Math.cos(s.de * DEG), sd = Math.sin(s.de * DEG), ur = 0.1 + 0.42 * s.bub;
    for (const sg of [-1, 1]) for (let i = 0; i < NZ_; i++) for (let j = 0; j < U.length; j++) {
      const u = U[j], h = -(thick(u, TL.t) - camb(u, TL.m)) - 0.004, z = sg * (0.35 + 2.5 * i / (NZ_ - 1)), r = Math.sin(i * 12.9 + j * 78.2 + sg) * 0.5 + 0.5, sep = Math.max(s.x > 0.05 ? smooth(s.x * 1.5 - (1 - u) * 0.3 - r * 0.2, 0.05, 0.5) : 0, u < ur ? smooth(s.bub, 0.2, 0.7) * 0.9 : 0), w = Math.sin(t * (17 + 9 * r) + r * 40), w2 = Math.sin(t * (23 - 7 * r) + r * 17);
      let X = u * TL.c, Y = h * TL.c; const e = u > HGU; if (e) { const a = X - HGU * TL.c, b = Y - camb(HGU, TL.m) * TL.c; X = HGU * TL.c + a * cd - b * sd; Y = camb(HGU, TL.m) * TL.c + a * sd + b * cd; } p.copy(PW(TL.X + X, TL.h + Y, z));
      const back = Math.cos(w * 1.5 * sep + (sep > 0.5 ? 2.2 * (r - 0.3) : 0)), side = Math.sin((w * 1.5 + w2) * sep) + 0.06 * w; d.set(-back, (e ? sd * 0.9 : 0) - 0.05 - 0.55 * sep * (0.5 + 0.5 * w2), side).normalize(); q.setFromUnitVectors(y, d); m.setMatrixAt(k, M4.compose(p, q, one)); m.setColorAt(k, c.copy(lin(sep > 0.4 ? '#ff3b47' : '#12a05c'))); k++;
    } m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; m.material.color.set('#ffffff'); m.material.emissive.set('#222222'); ACP.updateMatrixWorld(true); TIP.tuft.copy(ACP.localToWorld(PW(13, 2.62, 2.6)));
  } };
})();
/* ---------- Wegansicht ---------- */
const PATH = (() => {
  const G = group(scene), rib = tubes(4.6), aux = tubes(1.8); G.add(rib, aux); GHOST.visible = false; GHOST.parent.remove(GHOST); G.add(GHOST);
  const c = V(0, 3000, 0), box = { x0: 0, x1: 1, y0: 0, y1: 1, z0: 0, z1: 1 }, m4 = new T.Matrix4(), q = new T.Quaternion(), sc = V(1, 1, 1), col = new T.Color(); let t0 = -1e9, dist = 2500, key = '';
  const start = V(0, 0, 0), low = V(0, 0, 0), end = [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)];
  // Kasten um alle Bahnen, daraus Mitte und Abstand der Kamera
  function bounds(dt) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9; const add = p => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); z0 = Math.min(z0, p[2]); z1 = Math.max(z1, p[2]); };
    SIMS.forEach(s => { s.hist.forEach(h => add(h.p)); add(s.pos); }); Object.assign(box, { x0, x1, y0, y1, z0, z1 });
    const k = dt ? 1 - Math.exp(-dt / 0.5) : 1, th = Math.tan(camera.fov * DEG / 2), w = Math.max(x1 - x0, 480), h = Math.max(y1 - y0, 150), d = Math.max(w * (isPhone() ? 0.74 : S.mode === 'cmp' ? 0.68 : 0.8) / (th * camera.aspect), h * 0.95 / th) * (isPhone() ? 1.15 : 1.08) + (z1 - z0) * 0.4;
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
