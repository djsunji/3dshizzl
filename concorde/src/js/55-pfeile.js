/* Concorde, Teil 55: Pfeile, Luft und Farben im 3D-Bild (S.ovr): mach (Machkegel), vortex (Wirbel an der Vorderkante), balance (Druckpunkt, Schwerpunkt, Trimmkraft),
   forces (Kräfte im Anflug), share (Schubanteile), heat (Hautwärme). */
const OVR = new T.Group(), OV = {}; root.add(OVR);
const FORCE = new T.Group(); scene.add(FORCE);                                                // hängt an der Szene: Gewicht zeigt immer nach unten
const dOfCg = c => AC.lemac + c * AC.mac, CG = V(X(dOfCg(0.55)), 4.7, 0), WHEEL = V(X(GEAR.md), 0, 0);
const ovMat = (c, o) => new T.MeshBasicMaterial({ color: lin(c), toneMapped: false, transparent: true, opacity: o == null ? 0.95 : o, side: T.DoubleSide, depthWrite: o == null });
function arrow(col, r) { const g = new T.Group(), m = ovMat(col), s = mesh(new T.CylinderGeometry(r, r, 1, 14), m), h = mesh(new T.ConeGeometry(r * 2.8, r * 7, 20), m); g.add(s); g.add(h); g.set = (a, d, len) => { g.visible = len > 0.05; const L = Math.max(0.001, len - r * 7); g.position.copy(a); g.quaternion.setFromUnitVectors(_Y, d); s.scale.y = L; s.position.y = L / 2; h.position.y = L + Math.min(len, r * 7) / 2; h.scale.y = Math.min(1, len / (r * 7)); }; g.mat = m; return g; }
(function () {
  const mk = k => { const g = new T.Group(); OV[k] = g; g.visible = false; OVR.add(g); return g; };
  /* Machkegel vom Bug und, schwächer, von den Einläufen */
  const mc = mk('mach'); mc.key = ''; mc.c = [[X(0.1), 4.5, 0, 95], [X(35.5), 3.4, -5.55, 45], [X(35.5), 3.4, 5.55, 45]].map((q, i) => { const g = new T.Group(); g.position.set(q[0], q[1], q[2]); mc.add(g); const m = new T.Mesh(new T.ConeGeometry(1, 1, 96, 1, true).translate(0, -0.5, 0).rotateZ(-PI / 2), ovMat('#ffffff', i ? 0.04 : 0.10)); g.add(m); const rings = (i ? [0.5, 1] : [0.2, 0.4, 0.6, 0.8, 1]).map(f => { const r = mesh(new T.TorusGeometry(1, i ? 0.004 : 0.003, 6, 110).rotateY(PI / 2), ovMat('#ffffff', i ? 0.2 : 0.5)); r.f = f; g.add(r); return r; }); return { g: g, m: m, rings: rings, L: q[3] }; });
  mc.wall = [-1, 1].map(s => { const m = rod(V(0, 0, 0), V(0, 1, 0), 0.10, ovMat('#ffd27a', 0.95), 8); mc.add(m); return { m: m, s: s }; });
  /* Wirbel: Schraubenlinien über der Vorderkante, dann frei nach hinten */
  const vx = () => S.ovr === 'vortex' && E.fly, kv = () => 0.35 + E.alpha / 14, zl = curve(span(1.3, 12.6, 40).map(z => [WG.le(z), z]));
  const ax = (s, d) => { const z = d < 46 ? zl(d)[0] : 12.6, u = clamp((d - 17) / 29, 0, 1), c = d < 46 ? wingY(z * 0.8, clamp(d, WG.le(z * 0.8), 46), 1) : 3.7; return V(X(d), c + 0.12 + 1.15 * u + Math.max(0, d - 46) * 0.03, s * lerp(z * 0.86, z * 0.76, u)); };
  [1, -1].forEach(s => {
    for (let k = 0; k < 8; k++) { const p = []; for (let i = 0; i <= 220; i++) { const u = i / 220, d = lerp(17.5, 72, u), c = ax(s, d), a = k / 8 * TAU + 0.13 * (d - 17) * TAU, r = lerp(0.05, 1.5, Math.pow(u, 0.75)) * (0.55 + 0.45 * (k % 2)); p.push(V(c.x, c.y + r * Math.sin(a), c.z - s * r * Math.cos(a))); } flow(p, { col: k % 2 ? '#bfeaff' : '#7fd4ff', v: 22, size: 0.055, gap: 0.75, on: () => vx() && E.alpha > 4, rate: kv }); }
    [18, 21, 24, 27, 30, 33, 36, 39, 42].forEach(d => { const z = zl(d)[0], c = ax(s, d + 2.2); flow(rline([V(X(d - 3), wingY(z, d, 0) - 0.9, s * (z + 0.1)), V(X(d - 0.1), wingY(z, d, 0) - 0.15, s * (z + 0.25)), V(X(d + 0.9), c.y + 0.75, s * (z + 0.05)), V(X(d + 2.0), c.y + 0.7, s * (z * 0.78)), V(X(d + 2.8), c.y - 0.1, s * (z * 0.68))], 0.6, 8), { col: '#8fdcff', v: 10, size: 0.045, gap: 0.55, on: () => vx() && E.alpha > 4 }); });
  });
  /* Gleichgewicht um die Querachse */
  const ba = mk('balance'); ba.cp = arrow('#4aa8ff', 0.24); ba.cg = arrow('#ffb224', 0.24); ba.tr = arrow('#ff5a4a', 0.18); [ba.cp, ba.cg, ba.tr].forEach(a => ba.add(a)); ba.dot = [['#4aa8ff', 0.42], ['#ffb224', 0.42]].map(q => { const m = mesh(new T.SphereGeometry(q[1], 28, 18), ovMat(q[0])); ba.add(m); return m; });
  /* Schubanteile an der linken Gondel: Pfeile nach vorn */
  const sh = mk('share'); sh.a = [['inlet', '#4aa8ff', 38.4], ['engine', '#ff7a4a', 43.4], ['nozzle', '#f0b429', 48.4]].map(q => { const a = arrow(q[1], 0.20); sh.add(a); return { a: a, k: q[0], x: X(q[2]) }; });
  OVR.traverse(o => { o.raycast = function () {}; o.userData.keep = true; if (o.isMesh && (o.parent === ba || o.parent && (o.parent.parent === ba || o.parent.parent === sh))) { o.material.depthTest = false; o.renderOrder = 9; } });
  const F = {}; [['lift', '#4aa8ff', 0.28], ['weight', '#ffb224', 0.28], ['drag', '#ff5a4a', 0.2], ['thrust', '#3fe08a', 0.2]].forEach(q => { const a = arrow(q[1], q[2]); F[q[0]] = a; FORCE.add(a); }); FORCE.a = F; FORCE.visible = false; FORCE.traverse(o => { o.raycast = function () {}; if (o.isMesh) { o.material.depthTest = false; o.renderOrder = 9; } });
})();

/* ---------- Hautwärme: eigener Werkstoff mit Farbskala. aHeat = Anteil der Stautemperatur ---------- */
const HEAT = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { uA: { value: 0 }, uB: { value: 0 } }, vertexShader: 'attribute float aHeat; varying float vH; varying vec3 vN; void main(){ vH=aHeat; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: 'uniform float uA,uB; varying float vH; varying vec3 vN; vec3 ramp(float t){ vec3 c=mix(vec3(.08,.12,.40),vec3(.10,.42,.75),smoothstep(-60.,0.,t)); c=mix(c,vec3(.18,.65,.42),smoothstep(0.,60.,t)); c=mix(c,vec3(.92,.80,.20),smoothstep(70.,97.,t)); c=mix(c,vec3(.94,.45,.12),smoothstep(97.,110.,t)); return mix(c,vec3(.80,.10,.10),smoothstep(110.,122.,t)); } void main(){ vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; float l=.62+.38*clamp(dot(n,normalize(vec3(.35,.85,-.4)))*.5+.5,0.,1.)+.06*n.y; gl_FragColor=vec4(ramp(uA+(uB-uA)*vH)*l,1.0); }' });
HEAT.userData = {};
const _h1 = V(0, 0, 0), _inv = new T.Matrix4();
function heatAt(p) {                                                                          // Punkt im Rumpfsystem: Bug und Vorderkanten am heissesten, nach hinten kühler
  const d = NX - p.x, z = Math.abs(p.z); let q; if (p.y > 6.75 && d > 43) q = (d - FIN.le(clamp(p.y, FIN.y0, FIN.y1))) * 0.8; else if (z > 4 && p.y < 4.0 && d > 35.4 && d < 38) q = (d - inFront(p.y)) * 1.5; else if (z < 1.6 || d < 16) q = d * 0.42; else q = (d - WG.le(Math.min(z, 12.75))) * 0.9; q = Math.max(0, q); return HOT.nose - 0.075 * (1 - Math.exp(-q / 1.3)) - 0.075 * clamp(d / 58, 0, 1);
}
function heatGeo(m) { const g = m.geometry; if (g.attributes.aHeat) return; const p = g.attributes.position, a = new Float32Array(p.count); m.updateWorldMatrix(true, false); _inv.copy(root.matrixWorld).invert().multiply(m.matrixWorld); for (let i = 0; i < p.count; i++) a[i] = heatAt(_h1.fromBufferAttribute(p, i).applyMatrix4(_inv)); g.setAttribute('aHeat', new T.BufferAttribute(a, 1)); }

const _a = V(0, 0, 0), _d = V(0, 0, 0), _b = V(0, 0, 0);
function updateOvr() {
  for (const k in OV) OV[k].visible = S.ovr === k && E.fly; FORCE.visible = S.ovr === 'forces' && E.fly;
  if (S.ovr === 'heat') { HEAT.uniforms.uA.value = E.fly ? isaT(E.alt) - 273.15 : 15; HEAT.uniforms.uB.value = E.fly ? E.skin : 15; }
  if (OV.balance.visible) {                                                                    // Abstände um die Mitte vergrössert, sonst fallen die Pfeile zusammen
    const B = OV.balance, mid = 0.56, k = 2.2, dCg = dOfCg(mid + (E.cg - mid) * k), dCp = dOfCg(mid + (E.ac - mid) * k), tr = clamp(-(E.trim - 0.5) * 0.9, 0, 6); B.cg.set(_a.set(X(dCg), 4.7, 0), _d.set(0, -1, 0), 9); B.cp.set(_a.set(X(dCp), 4.7, 0), _d.set(0, 1, 0), 9 + tr * 0.6); B.tr.set(_a.set(X(45.8), 4.3, 0), _d.set(0, -1, 0), tr); B.dot[0].position.set(X(dCp), 4.7, 0); B.dot[1].position.set(X(dCg), 4.7, 0);
  }
  if (OV.share.visible) OV.share.a.forEach(q => { q.a.set(_a.set(q.x, ENG.y - 0.1, ENG.z[0] - 1.6), _d.set(1, 0, 0), tab(SHARE[q.k], E.M) * 0.16); });
  if (FORCE.visible && E.D) { const F = FORCE.a, c = toWorld(_b.copy(CG)), g = E.gam * D2R, u = 11, W = massOf(E) * G0, n = 5; F.lift.set(c, _d.set(-Math.sin(g), Math.cos(g), 0), u * E.gz); F.weight.set(c, _d.set(0, -1, 0), u); F.drag.set(c, _d.set(-Math.cos(g), -Math.sin(g), 0), u * n * E.D.sum / W); F.thrust.set(c, _d.set(Math.cos(E.pit * D2R), Math.sin(E.pit * D2R), 0), u * n * E.Th / W); }
  if (OV.mach.visible) {
    const g = OV.mach, M = E.M, k = Math.round(M * 100); if (g.key !== k) { g.key = k; const on = M > 1.02, ta = on ? Math.tan(Math.asin(1 / M)) : 1; g.c.forEach((c, i) => { c.g.visible = on && (!i || M > 1.2); if (!on) return; const L = Math.min(c.L, 60 / ta), R = L * ta; c.m.scale.set(L, R, R); c.rings.forEach(r => { r.position.set(-L * r.f, 0, 0); r.scale.set(L * 0.5, R * r.f, R * r.f); }); }); const L = Math.min(95, 60 / ta); g.wall.forEach(w => { w.m.visible = on; if (!on) return; const a = V(X(0.1), 4.5, 0), b = V(X(0.1) - L, 4.5, w.s * L * ta), d = b.clone().sub(a), l = d.length(); w.m.position.copy(a).addScaledVector(d, 0.5); w.m.scale.set(1, l, 1); w.m.quaternion.setFromUnitVectors(_Y, d.normalize()); }); }
  }
}
