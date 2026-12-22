/* F-35B, Teil 55: Strahlen, Pfeile und Luft im 3D-Bild (S.ovr): lift (Kräfte von Hubgebläse, Düse und Roll Posts), jets (Weg der Strahlen bis zum Boden, Fontäne), share (Flügel gegen Strahlen),
   forces (Kräfte im Kurvenflug), mach (Verdichtungsstoss, Machkegel), intake (Beule und Stoss am Einlauf), radar (Keule in 30-systeme.js), das (Blickfelder der Infrarotkameras).
   Die schwachen Strahlen unter Gebläse, Düse und Roll Posts sind im Schwebebetrieb immer sichtbar. */
const OVR = new T.Group(), OV = {}; root.add(OVR);
const FORCE = new T.Group(); scene.add(FORCE);                                                // hängt an der Szene: Gewicht zeigt immer nach unten
const CG = V(0, 2.0, 0), GEARP = V(X(GP.m[0]), 0, 0);
const ovMat = (c, o) => new T.MeshBasicMaterial({ color: lin(c), toneMapped: false, transparent: true, opacity: o == null ? 0.95 : o, side: T.DoubleSide, depthWrite: o == null });
function arrow(col, r) { const g = new T.Group(), m = ovMat(col), s = mesh(new T.CylinderGeometry(r, r, 1, 12), m), h = mesh(new T.ConeGeometry(r * 2.8, r * 7, 16), m); g.add(s); g.add(h); g.set = (a, d, len) => { g.visible = len > 0.03; const L = Math.max(0.001, len - r * 7); g.position.copy(a); g.quaternion.setFromUnitVectors(_Y, d); s.scale.y = L; s.position.y = L / 2; h.position.y = L + Math.min(len, r * 7) / 2; h.scale.y = Math.min(1, len / (r * 7)); }; g.mat = m; return g; }
const JET = [], JN = 1500, JC = { fan: '#7cc9ff', noz: '#ff9a4a', rp: '#5fe0a8' };
let jetPts = null;
/* Austrittspunkte und Richtungen im Rumpfsystem: Gebläse, Düse, Roll Posts links und rechts */
function jetExits() {
  const n = nozExit(), v = E.vb * D2R, yb = 1.92; return [{ p: V(X(5.12), 1.05, 0), d: V(-Math.sin(v), -Math.cos(v), 0), r: 0.52, f: E.lf, k: 0 }, { p: n[0].clone(), d: n[1].clone(), r: 0.40, f: E.tn, k: 1 }, { p: V(X(RPOST.d), yb, -RPOST.z), d: V(0, -1, 0), r: 0.10, f: E.rp[0], k: 2 }, { p: V(X(RPOST.d), yb, RPOST.z), d: V(0, -1, 0), r: 0.10, f: E.rp[1], k: 2 }];
}
(function () {
  const mk = k => { const g = new T.Group(); OV[k] = g; g.visible = false; OVR.add(g); return g; }, top = o => o.traverse(m => { if (m.isMesh) { m.material.depthTest = false; m.renderOrder = 9; } });
  /* schwache Strahlen: Kegel mit Verlauf, hängen an der Szene, werden am Boden abgeschnitten */
  for (let i = 0; i < 4; i++) { const col = lin([0xdceeff, 0xffc48f, 0xdceeff, 0xdceeff][i]), geo = surf((u, v) => { const a = v * TAU, r = 1 + 0.55 * u; return V(Math.cos(a) * r, -u, Math.sin(a) * r); }, 24, 28, {}), n = geo.attributes.uv, c = new Float32Array(n.count * 4); for (let j = 0; j < n.count; j++) { const u = n.getX(j); c[j * 4] = col.r; c[j * 4 + 1] = col.g; c[j * 4 + 2] = col.b; c[j * 4 + 3] = Math.pow(1 - u, 1.4) * sstep(0, 0.04, u); } geo.setAttribute('color', new T.BufferAttribute(c, 4)); const g = new T.Group(); scene.add(g); [1, 0.62].forEach(k => { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, toneMapped: false })); m.scale.set(k, 1, k); m.raycast = function () {}; m.renderOrder = 5; g.add(m); }); JET.push(g); }
  /* Punkte, die den Strahlen folgen: hinunter, am Boden auseinander, zwischen Gebläse und Düse als Fontäne wieder hoch */
  { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(JN * 3), 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(JN * 3), 3).setUsage(T.DynamicDrawUsage)); jetPts = new T.Points(g, new T.PointsMaterial({ size: 0.20, map: glowTex, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, sizeAttenuation: true, fog: false })); jetPts.frustumCulled = false; jetPts.raycast = function () {}; jetPts.renderOrder = 6; jetPts.visible = false; scene.add(jetPts); const h = n => { const q = Math.sin(n * 127.1) * 43758.5453; return q - Math.floor(q); }; jetPts.s = []; for (let i = 0; i < JN; i++) { const f = i / JN; jetPts.s.push({ j: f < 0.40 ? 0 : f < 0.84 ? 1 : f < 0.92 ? 2 : 3, a: h(i + 1) * TAU, r: Math.sqrt(h(i + 77)), t: h(i + 311), w: 0.8 + 0.4 * h(i + 999) }); } }
  /* Hubkräfte: Pfeile an Gebläse, Düse, Roll Posts. Das Gewicht hängt an der Szene */
  const lf = mk('lift'); lf.a = [arrow(JC.fan, 0.09), arrow(JC.noz, 0.09), arrow(JC.rp, 0.06), arrow(JC.rp, 0.06)]; lf.a.forEach(a => lf.add(a)); top(lf);
  /* Einlauf: schräger Stoss vor der Beule, senkrechter Stoss an der Lippe; davor die langsame Grenzschicht, die zur Seite ausweicht */
  const it = mk('intake'); it.ob = []; it.no = []; [1, -1].forEach(s => { const m = new T.Mesh(surf((u, v) => { const j = lerp(0, LIPO.length - 1, u), i = Math.min(LIPO.length - 2, Math.floor(j)), q = cowlP(s, 0, i).lerp(cowlP(s, 0, i + 1), j - i), y = lerp(1.35, 2.10, 1 - u); const b = V(X(4.05), y, s * (sideAt(bodyC, 4.05, Math.min(y, 1.9)) + 0.01)); return b.lerp(q.add(V(0.06, 0, 0)), v); }, 40, 6), ovMat('#ffb27a', 0.35)); it.add(m); it.ob.push(m);
    const n = new T.Mesh(surf((u, v) => { const j = lerp(0, LIPO.length - 1, u), i = Math.min(LIPO.length - 2, Math.floor(j)), q = cowlP(s, 0, i).lerp(cowlP(s, 0, i + 1), j - i), y = lerp(2.10, 1.33, u); return V(X(4.66), y, s * (sideAt(bodyC, 4.66, Math.min(y, 1.9)) + 0.06)).lerp(q, v); }, 40, 6), ovMat('#ff4a3c', 0.42)); it.add(n); it.no.push(n);
    [[1.62, -1], [1.68, -1], [1.76, 1], [1.82, 1]].forEach(q => [0.012, 0.03].forEach(o => { const yt = q[1] > 0 ? 2.24 : 1.14, zb = (d, y) => { const c = bodyC(d); return (y < c[1] ? sideAt(bodyC, d, y) : c[3] * Math.pow(Math.max(0, 1 - Math.pow((y - c[1]) / (c[0] - c[1]), 1 / c[5])), 0.5)) + o + bumpZ(d, y); }; const L = [[2.4, q[0]], [3.2, q[0]], [3.9, q[0]], [4.25, lerp(q[0], yt, 0.25)], [4.6, lerp(q[0], yt, 0.75)], [4.9, yt], [5.5, yt + q[1] * 0.10]].map(p => V(X(p[0]), p[1], s * zb(p[0], p[1]))); flow(rline(L, 0.2, 6), { col: '#ffd23c', v: 1.1, gap: 0.10, size: 0.013, on: () => S.ovr === 'intake' }); })); });
  /* schallnah: senkrechter Verdichtungsstoss auf dem Flügel; über Mach 1 der Kegel */
  const mc = mk('mach'); mc.sh = [1, -1].map(s => { const m = new T.Mesh(new T.BufferGeometry(), ovMat('#ff8a4a', 0.55)); mc.add(m); return { m: m, s: s }; }); mc.key = '';
  mc.cone = new T.Mesh(new T.ConeGeometry(1, 1, 72, 1, true).translate(0, -0.5, 0).rotateZ(-PI / 2), ovMat('#ffffff', 0.10)); mc.cone.position.set(X(0.0), 1.757, 0); mc.add(mc.cone); mc.rings = [0.25, 0.5, 0.75, 1].map(f => { const m = mesh(new T.TorusGeometry(1, 0.006, 6, 90).rotateY(PI / 2), ovMat('#ffffff', 0.5)); m.f = f; mc.add(m); return m; });
  /* Blickfelder der sechs Kameras: zusammen eine Kugel um das Flugzeug */
  const ds = mk('das'), dc = ['#4fe08a', '#5fd6ff', '#5fd6ff', '#ffd23c', '#ff8a4a', '#e8558c']; DASC.forEach((q, i) => { const g = new T.ConeGeometry(4.0, 4.4, 4, 1, true).translate(0, -2.2, 0).rotateX(PI), m = new T.Mesh(g, ovMat(dc[i], 0.16)), e = new T.LineSegments(new T.EdgesGeometry(g), new T.LineBasicMaterial({ color: lin(dc[i]), transparent: true, opacity: 0.8, toneMapped: false })); [m, e].forEach(o => { o.position.copy(q[0]); o.quaternion.setFromUnitVectors(_Y, q[1]); ds.add(o); }); });
  OVR.traverse(o => { o.raycast = function () {}; o.userData.keep = true; });
  const F = {}; [['lift', '#4aa8ff', 0.1], ['weight', '#ffb224', 0.1], ['vert', '#9fd0ff', 0.05], ['hor', '#3fe08a', 0.07], ['jet', '#ff9a4a', 0.1]].forEach(q => { const a = arrow(q[1], q[2]); F[q[0]] = a; FORCE.add(a); }); FORCE.a = F; FORCE.visible = false; FORCE.traverse(o => { o.raycast = function () {}; }); top(FORCE);
})();
const _a = V(0, 0, 0), _d = V(0, 0, 0), _up = V(0, 1, 0), JS = 1 / 24;                         // Länge der Pfeile: 1 m für 24 kN
function updateOvr(dt) {
  const jet = E.jet || E.nf > 30; OV.lift.visible = S.ovr === 'lift' && jet; OV.intake.visible = S.ovr === 'intake' && E.fly && !E.jet; OV.mach.visible = S.ovr === 'mach' && E.fly && !E.jet; OV.das.visible = S.ovr === 'das';
  FORCE.visible = (S.ovr === 'forces' && E.fly && !E.jet) || (S.ovr === 'lift' && E.jet) || (S.ovr === 'share' && (E.jet || E.fly)); let live = false;
  const ex = jet ? jetExits() : null, gy = -(E.alt || 0), ship = SHIP.visible;
  JET.forEach((g, i) => { g.visible = !!ex && ex[i].f > 1 && E.dr > 0.5 && S.skin > 0.0; if (!g.visible) return; live = true; const q = ex[i], p = toWorld(q.p.clone()), d = q.d.clone().transformDirection(root.matrixWorld), full = [8, 9, 3.2, 3.2][i], toG = d.y < -0.05 ? (gy - p.y) / d.y : 99, L = Math.max(0.05, Math.min(full, toG)), o = clamp(q.f / [89, 80, 9, 9][i], 0, 1.1) * (ship || skyNow[0] !== '1' ? 0.16 : 0.24); g.position.copy(p); g.quaternion.setFromUnitVectors(V(0, -1, 0), d); g.scale.set(q.r, L, q.r); g.children.forEach((m, k) => { m.material.opacity = o * (i === 1 ? 1.5 : 1) * (k ? 1.2 : 0.8); }); });
  /* Punkte: Weg nach unten, Umlenkung am Boden, Fontäne */
  const strong = S.ovr === 'jets', pv = !!ex && E.dr > 0.8 && S.flows && (strong || (E.alt < 9 && S.ovr !== 'lift')) && E.pw > 0.1; jetPts.visible = pv;
  if (pv) {
    live = true; const pa = jetPts.geometry.attributes.position, ca = jetPts.geometry.attributes.color, W = ex.map(q => ({ p: toWorld(q.p.clone()), d: q.d.clone().transformDirection(root.matrixWorld), r: q.r, f: q.f, k: q.k })), cols = [lin(JC.fan), lin(JC.noz), lin(JC.rp)], sp = S.pause ? 0 : dt * (S.motion === 'slow' ? 0.25 : 1), mid = W[0].p.clone().add(W[1].p).multiplyScalar(0.5);
    W.forEach(w => { const e1 = Math.abs(w.d.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0); w.u = e1.clone().sub(w.d.clone().multiplyScalar(e1.dot(w.d))).normalize(); w.v = w.d.clone().cross(w.u); w.L = w.d.y < -0.05 ? Math.max(0.05, (gy + 0.12 - w.p.y) / w.d.y) : 99; });
    const long = strong ? 1 : 0.75, base = strong ? 0.75 : 0.30;
    for (let i = 0; i < JN; i++) {
      const q = jetPts.s[i], w = W[q.j]; q.t += sp * q.w * (q.j > 1 ? 0.9 : 0.75); if (q.t > 1) q.t -= 1; const D = q.t * 15 * long, on = w.f > 1.5, c = cols[w.k]; let x, y, z, a = on ? base : 0;
      const down = Math.min(D, w.L), rr = w.r * q.r * (1 + 0.07 * down), ca1 = Math.cos(q.a), sa1 = Math.sin(q.a); x = w.p.x + w.d.x * down + (w.u.x * ca1 + w.v.x * sa1) * rr; y = w.p.y + w.d.y * down + (w.u.y * ca1 + w.v.y * sa1) * rr; z = w.p.z + w.d.z * down + (w.u.z * ca1 + w.v.z * sa1) * rr;
      if (D > w.L) {                                                                             // am Boden nach allen Seiten; was zur Mitte strömt, steigt als Fontäne auf
        const o = D - w.L; let hx = Math.cos(q.a), hz = Math.sin(q.a); const tm = Math.sign(mid.x - w.p.x) || 1, inn = w.k < 2 && hx * tm > 0.72 && w.L < 14, gap = Math.abs(mid.x - w.p.x) * 0.92;
        if (inn && o > gap) { x = w.p.x + tm * gap; z = w.p.z + hz * gap * 0.8 + hz * (o - gap) * 0.1; y = gy + 0.12 + Math.min(o - gap, Math.max(0.2, 0.95 - gy)); if (o - gap > 0.95 - gy) a = 0; } else { x = w.p.x + hx * (rr + o); z = w.p.z + hz * (rr + o); y = gy + 0.12 + 0.05 * o + 0.10 * q.r * o * 0.6; } a *= Math.max(0, 1 - o / 11);
      } else if (w.L > 90) a *= Math.max(0, 1 - D / 11);
      a *= sstep(0, 0.05, q.t) * (1 - sstep(0.85, 1, q.t)); pa.setXYZ(i, x, y, z); ca.setXYZ(i, c.r * a, c.g * a, c.b * a);
    }
    pa.needsUpdate = true; ca.needsUpdate = true;
  }
  if (OV.lift.visible) { const g = OV.lift, on = q => _d.copy(q.d).negate(), P = [[X(FANG.d), 2.95], [ex[1].p.x, 2.55], [X(RPOST.d), 2.15], [X(RPOST.d), 2.15]]; ex.forEach((q, i) => { const v = on(q); g.a[i].set(_a.set(P[i][0], P[i][1], q.p.z), v, i > 1 ? Math.max(0.15, q.f * JS * 1.5) : q.f * JS); }); }
  if (OV.intake.visible) { const M = E.M; OV.intake.ob.forEach(m => { m.visible = M > 1.02; }); OV.intake.no.forEach(m => { m.visible = M > 1.02; }); }
  if (FORCE.visible) {
    const F = FORCE.a, c = toWorld(_a.copy(CG)).clone(), W = AC.m0 * G0 / 1000; F.lift.visible = F.vert.visible = F.hor.visible = F.jet.visible = F.weight.visible = false;
    if (S.ovr === 'lift') F.weight.set(c.clone().add(V(0, -0.9, 0)), _d.set(0, -1, 0), W * JS);
    else if (S.ovr === 'share') { const jt = E.jet ? (E.U || 0) : 0; F.weight.set(c.clone().add(V(0, -0.9, 0)), _d.set(0, -1, 0), W * JS * 0.6); F.lift.set(c.clone().add(V(-0.9, 0.9, 0)), _d.set(0, 1, 0), Math.max(0, (E.L || 0) / 1000 * JS * 0.6)); F.jet.set(c.clone().add(V(0.7, 0.9, 0)), _d.set(0, 1, 0), jt * JS * 0.6); }
    else { const u = 1.3, b = E.bank * D2R, L = u * E.gz; F.lift.set(c, _d.set(0, Math.cos(b), Math.sin(b)), L); F.weight.set(c, _d.set(0, -1, 0), u); if (Math.abs(b) > 0.1) { F.vert.set(c, _d.set(0, 1, 0), Math.max(0, L * Math.cos(b))); F.hor.set(c, _d.set(0, 0, Math.sign(b) || 1), Math.abs(L * Math.sin(b))); } }
  }
  if (OV.mach.visible) {
    const g = OV.mach, M = E.M, k = Math.round(M * 100); if (g.key !== k) {
      g.key = k; const on = M > 0.84 && M < 1.12, cs = lerp(0.42, 0.97, sstep(0.84, 1.0, M)), H = lerp(0.25, 1.2, sstep(0.84, 1.0, M));
      g.sh.forEach(q => { q.m.visible = on; if (!on) return; q.m.geometry.dispose(); q.m.geometry = surf((u, v) => { const z = lerp(2.4, 5.1, u), d = lerp(WING.le(z), WING.te(z), cs); return V(X(d), WING.y(z) + 0.03 + v * H * (1 - 0.35 * u), q.s * z); }, 20, 4); q.m.material.opacity = 0.2 + 0.4 * sstep(0.84, 0.95, M); });
      const c = M > 1.02, L = 24; g.cone.visible = c; g.rings.forEach(r => { r.visible = c; }); if (c) { const R = L * Math.tan(Math.asin(1 / M)); g.cone.scale.set(L, R, R); g.rings.forEach(r => { r.position.set(X(0) - L * r.f, 1.757, 0); r.scale.set(1, R * r.f, R * r.f); }); }
    }
  }
  return live;
}
