/* H125, Teil 35: Was man sonst nicht sieht: Pfeile für Kräfte und Anströmung, Abwind mit Bodeneffekt, Steuerpunkte am Rotorkreis, Zonen der Autorotation.
   Alles hängt am Rumpf (root), TAGS sind kurze Schilder dazu. show3 der Lektion wählt aus, was sichtbar ist. */
const SHOW = {}, TAGS = [];
function arrow(col, r) { const g = new T.Group(), m = new T.MeshBasicMaterial({ color: lin(col), toneMapped: false }), s = mesh(new T.CylinderGeometry(1, 1, 1, 14), m), h = mesh(new T.ConeGeometry(1, 1, 18), m); g.add(s, h); g.userData = { s, h, r: r || 0.05 }; [s, h].forEach(o => { o.raycast = function () {}; o.userData.keep = true; }); return g; }
function setArrow(g, a, b) { const u = g.userData, d = b.clone().sub(a), L = d.length(); g.visible = L > 0.02; if (!g.visible) return; const hl = Math.min(u.r * 5, L * 0.5); u.s.scale.set(u.r, L - hl, u.r); u.s.position.y = (L - hl) / 2; u.h.scale.set(u.r * 2.4, hl, u.r * 2.4); u.h.position.y = L - hl / 2; g.position.copy(a); g.quaternion.setFromUnitVectors(_Y, d.normalize()); }
const layer = id => { const g = new T.Group(); g.visible = false; root.add(g); SHOW[id] = g; return g; };
const tag = (lay, txt, pos, col) => { const t = { lay, txt, pos, col }; TAGS.push(t); return t; };
const discPt = (psi, r, up) => { const p = psi * D2R, l = (E.cone + E.a1 * Math.cos(p) + E.b1 * Math.sin(p)) * D2R; return V(-Math.cos(p) * r, r * Math.sin(l) + (up || 0), -Math.sin(p) * r).applyAxisAngle(V(0, 0, 1), TILT).add(V(0, H.hub, 0)); };
const lineOf = (n, col, op) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(n * 3), 3)); const l = new T.Line(g, new T.LineBasicMaterial({ color: lin(col), transparent: true, opacity: op || 0.9, toneMapped: false })); l.frustumCulled = false; l.raycast = function () {}; return l; };
(function () {
  /* Abwind: Punkte, die durch die Rotorscheibe fallen, sich einschnüren und am Boden zur Seite laufen */
  const W = layer('wake'), N = 620, wm = new T.InstancedMesh(new T.SphereGeometry(1, 6, 5), new T.MeshBasicMaterial({ color: lin(SYS.air), transparent: true, opacity: 0.85, toneMapped: false, depthWrite: false }), N); wm.frustumCulled = false; wm.raycast = function () {}; wm.userData.keep = true; W.add(wm); SHOW.wm = wm; SHOW.wp = []; for (let i = 0; i < N; i++) SHOW.wp.push({ a: i * 2.39996, r: Math.sqrt((i + 0.5) / N), u: erand() });
  W.L = arrow('#7fd36b', 0.07); W.G = arrow('#ffb224', 0.07); W.add(W.L, W.G); tag('wake', 'Lift', () => V(0, H.hub + 2.55, 0), '#7fd36b'); tag('wake', 'Weight', () => V(-0.2, 1.0, -1.35), '#ffb224');
  /* Anströmung der Blätter */
  const S1 = layer('speed'); S1.ar = []; [90, 270].forEach(p => { for (let k = 0; k < 7; k++) { const a = arrow(p === 90 ? '#7fd36b' : '#ff8f4a', 0.035); S1.add(a); S1.ar.push([a, p, 0.14 + k * 0.143]); } }); S1.rim = [lineOf(60, '#7fd36b'), lineOf(60, '#ff8f4a')]; S1.rim.forEach(l => S1.add(l)); S1.rev = lineOf(49, '#ff4a4a'); S1.add(S1.rev); S1.fly = arrow('#63c8f2', 0.06); S1.add(S1.fly);
  tag('speed', () => 'Advancing blade: ' + Math.round(bladeSpeed(E.nr, E.V, 1, 90)) + ' m/s at the tip', () => discPt(90, H.R + 0.2), '#7fd36b'); tag('speed', () => 'Retreating blade: ' + Math.round(bladeSpeed(E.nr, E.V, 1, 270)) + ' m/s', () => discPt(270, H.R + 0.2), '#ff8f4a'); tag('speed', () => E.V > 25 ? 'Reverse flow' : '', () => discPt(270, E.V / (E.nr * TAU / 60) * 0.5, 0.05), '#ff4a4a');
  /* Drehmoment und Heckrotorschub */
  const Q = layer('torque'); const ringArrow = (r, y, a0, a1, col) => { const P = []; for (let i = 0; i <= 40; i++) { const a = lerp(a0, a1, i / 40) * D2R; P.push(V(-Math.cos(a) * r, y, -Math.sin(a) * r)); } const m = new T.MeshBasicMaterial({ color: lin(col), toneMapped: false }), g = new T.Group(); g.add(noPick(mesh(sweep(P, 0.045, 8), m))); const e = P[40], d = e.clone().sub(P[39]).normalize(), c = noPick(mesh(new T.ConeGeometry(0.13, 0.36, 16), m)); c.position.copy(e).addScaledVector(d, 0.12); c.quaternion.setFromUnitVectors(_Y, d); g.add(c); g.children.forEach(o => { o.userData.keep = true; }); return g; };
  Q.add(ringArrow(1.9, 3.75, 20, 160, '#63c8f2')); Q.re = ringArrow(2.35, 1.3, 160, 20, '#ff6a5a'); Q.add(Q.re); Q.th = arrow('#ffb224', 0.06); Q.add(Q.th);
  tag('torque', 'Rotor: clockwise', () => V(0.2, 3.8, -1.95), '#63c8f2'); tag('torque', 'Torque reaction', () => V(0.6, 1.3, -2.3), '#ff6a5a'); tag('torque', () => E.trFail ? 'No thrust' : 'Tail rotor thrust', () => V(TRH.x, TRH.y + 0.1, -1.0), '#ffb224');
  /* Steuerpunkte: grösster Blattwinkel und höchster Punkt */
  const F = layer('phase'); F.c = lineOf(121, '#dfe6ee', 0.8); F.add(F.c); F.m = [ball(0.13, new T.MeshBasicMaterial({ color: lin('#ffb224'), toneMapped: false })), ball(0.13, new T.MeshBasicMaterial({ color: lin('#7fd36b'), toneMapped: false }))]; F.m.forEach(m => { noPick(m); m.userData.keep = true; F.add(m); }); F.arc = lineOf(31, '#ffb224'); F.add(F.arc);
  const pk = () => { const n = Math.hypot(E.lon, E.lat); if (n < 0.05) return null; let b = -1e9, p = 0; for (let a = 0; a < 360; a += 3) { const v = bladePitch(0, E.lon, E.lat, a); if (v > b) { b = v; p = a; } } return p; }; SHOW.pk = pk;
  tag('phase', () => pk() == null ? '' : 'Largest pitch', () => discPt(pk() || 0, H.R + 0.25), '#ffb224'); tag('phase', () => pk() == null ? '' : 'Highest point, 90° later', () => discPt((pk() || 0) + 90, H.R + 0.25), '#7fd36b');
  /* Zonen der Autorotation auf der Rotorscheibe */
  const A = layer('auto'), z = (r0, r1, col) => { const g = new T.RingGeometry(r0 * H.R, r1 * H.R, 72, 1); g.rotateX(-PI / 2); const m = noPick(mesh(g, new T.MeshBasicMaterial({ color: lin(col), transparent: true, opacity: 0.38, side: T.DoubleSide, depthWrite: false, toneMapped: false }))); m.userData.keep = true; m.renderOrder = 5; return m; };
  A.d = new T.Group(); A.d.add(z(0.06, 0.25, '#ff4a4a'), z(0.25, 0.70, '#7fd36b'), z(0.70, 1.0, '#ffb224')); A.d.position.y = H.hub; A.add(A.d); A.up = []; for (let i = 0; i < 14; i++) { const a = arrow('#63c8f2', 0.04); A.add(a); A.up.push([a, i / 14 * TAU, i % 2 ? 0.45 : 0.85]); }
  tag('auto', () => A.d.visible ? 'Driving region' : '', () => discPt(140, H.R * 0.48), '#7fd36b'); tag('auto', () => A.d.visible ? 'Driven region' : '', () => discPt(65, H.R * 0.86), '#ffb224'); tag('auto', () => A.d.visible ? 'Stall region' : '', () => discPt(230, H.R * 0.18), '#ff4a4a'); tag('auto', () => E.vc < -2 ? 'Air from below' : '', () => V(1.8, 0.3, 0), '#63c8f2');
})();
const _wm = new T.Matrix4();
function updateShow(dt, id) {
  ['wake', 'speed', 'torque', 'phase', 'auto'].forEach(k => { SHOW[k].visible = id === k; }); if (!id) return false;
  const on = E.nr > 150;
  if (id === 'wake') {
    const vi = E.R ? E.R.vi : 0, gy = -E.agl, hz = H.hub; SHOW.wp.forEach((p, i) => {
      p.u = (p.u + dt * (0.12 + vi * 0.028)) % 1; const s = p.u * 13, y0 = hz + 2.2; let y = y0 - s, r = p.r * H.R * (y > hz ? 1 + 0.10 * (y - hz) : lerp(1, 0.74, sstep(0, 5, hz - y)));
      const floor = gy + 0.12 + 0.45 * (1 - p.r) + 0.15; if (y < floor + 1.4) { const q = floor + 1.4 - y; r += Math.max(0, q) * 0.95; y = floor + 1.4 * Math.exp(-q / 1.4); }
      const k = on ? Math.sin(PI * Math.min(1, p.u * 1.02)) * 0.030 + 0.012 : 0, a = p.a - s * 0.06; _wm.makeScale(k, k * (y > floor + 1 ? 3.2 : 1.2), k).setPosition(r * Math.cos(a), y, r * Math.sin(a)); SHOW.wm.setMatrixAt(i, _wm); }); SHOW.wm.instanceMatrix.needsUpdate = true;
    const L = E.R ? E.R.T / (H.mass * H.g) : 0; setArrow(SHOW.wake.L, V(0, H.hub + 0.32, 0), V(0.05 * L, H.hub + 0.32 + 2.0 * L, 0)); setArrow(SHOW.wake.G, V(-0.2, 1.75, -1.2), V(-0.2, 0.25, -1.2)); SHOW.wake.G.visible = true;
  }
  if (id === 'speed') {
    const S1 = SHOW.speed, k = 1.9 / 218, f = V(1, 0, 0); S1.ar.forEach(([a, p, r]) => { const v = bladeSpeed(E.nr, E.V, r, p) * k * 1.25, d = p === 90 ? 1 : -1, o = discPt(p, r * H.R, 0.06); setArrow(a, o, o.clone().addScaledVector(f, d * v)); });
    S1.rim.forEach((l, q) => { const P = l.geometry.attributes.position; for (let i = 0; i < 60; i++) { const r = lerp(0.03, 1, i / 59), p = q ? 270 : 90, v = bladeSpeed(E.nr, E.V, r, p) * k * 1.25, o = discPt(p, r * H.R, 0.06); P.setXYZ(i, o.x + (q ? -v : v), o.y, o.z); } P.needsUpdate = true; });
    { const d = E.V / Math.max(20, E.nr * TAU / 60), P = S1.rev.geometry.attributes.position; for (let i = 0; i < 49; i++) { const a = i / 48 * TAU, x = d / 2 * Math.sin(a), z = d / 2 + d / 2 * Math.cos(a), o = V(x, 0.10 + z * Math.sin((E.cone - E.b1) * D2R), z).applyAxisAngle(V(0, 0, 1), TILT); P.setXYZ(i, o.x, o.y + H.hub, o.z); } P.needsUpdate = true; S1.rev.visible = d > 0.3; }
    const L = E.V * 0.032; setArrow(S1.fly, V(4.0 + L, 1.5, 0), V(4.0, 1.5, 0));
  }
  if (id === 'torque') { const k = clamp(E.tq / 65, 0, 1.5); SHOW.torque.re.scale.setScalar(0.75 + 0.25 * k); const t = (E.Tt || 0) / 1400 * 1.6; setArrow(SHOW.torque.th, V(TRH.x, TRH.y, -0.12), V(TRH.x, TRH.y, -0.12 - t)); }
  if (id === 'phase') { const F = SHOW.phase, P = F.c.geometry.attributes.position; for (let i = 0; i <= 120; i++) { const o = discPt(i * 3, H.R + 0.08); P.setXYZ(i, o.x, o.y, o.z); } P.needsUpdate = true; const p = SHOW.pk(); F.m.forEach((m, i) => { m.visible = p != null; if (p != null) m.position.copy(discPt(p + i * 90, H.R + 0.08)); }); F.arc.visible = p != null; if (p != null) { const Q = F.arc.geometry.attributes.position; for (let i = 0; i <= 30; i++) { const o = discPt(p + i * 3, H.R + 0.32); Q.setXYZ(i, o.x, o.y, o.z); } Q.needsUpdate = true; } }
  if (id === 'auto') { const A = SHOW.auto, d = -E.vc; A.d.visible = E.engFail && d > 3; A.d.rotation.z = TILT - E.a1 * D2R; A.up.forEach(([a, w, r]) => { const x = r * H.R * Math.cos(w), z = r * H.R * Math.sin(w), up = d > 1; setArrow(a, up ? V(x, H.hub - 1.9 - d * 0.02, z) : V(x, H.hub + 1.5, z), up ? V(x, H.hub - 1.9 + d * 0.13, z) : V(x, H.hub + 0.7, z)); }); }
  return true;
}
