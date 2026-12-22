/* SR-71A, Teil 55: Pfeile, Luft und Farben im 3D-Bild (S.ovr): mach (Machkegel), vortex (Wirbel an den Kanten), balance (Druckpunkt, Schwerpunkt, Trimmkraft), forces (Kräfte im Kurvenflug),
   share (Schubanteile), star (Sternpeilung), heat (Hautwärme), inlet (Stösse im Einlauf, in 20-einlauf.js). Dazu tropfender Kraftstoff am Boden. */
const OVR = new T.Group(), OV = {}; root.add(OVR);
const FORCE = new T.Group(); scene.add(FORCE);                                                // hängt an der Szene: Gewicht zeigt immer nach unten
const CG = V(X(21.7), 2.35, 0), WHEEL = V(X(22.13), 0, 0);
const ovMat = (c, o) => new T.MeshBasicMaterial({ color: lin(c), toneMapped: false, transparent: true, opacity: o == null ? 0.95 : o, side: T.DoubleSide, depthWrite: o == null });
function arrow(col, r) { const g = new T.Group(), m = ovMat(col), s = mesh(new T.CylinderGeometry(r, r, 1, 14), m), h = mesh(new T.ConeGeometry(r * 2.8, r * 7, 20), m); g.add(s); g.add(h); g.set = (a, d, len) => { g.visible = len > 0.05; const L = Math.max(0.001, len - r * 7); g.position.copy(a); g.quaternion.setFromUnitVectors(_Y, d); s.scale.y = L; s.position.y = L / 2; h.position.y = L + Math.min(len, r * 7) / 2; h.scale.y = Math.min(1, len / (r * 7)); }; g.mat = m; return g; }
const LEAKP = [];
(function () {
  const mk = k => { const g = new T.Group(); OV[k] = g; g.visible = false; OVR.add(g); return g; };
  /* Machkegel des Bugs und, kleiner, der beiden Einlaufkegel */
  const mc = mk('mach'); mc.key = ''; mc.c = [[X(0.1), 2.14, 0, 40], [X(15.9), 2.36, -4.15, 21], [X(15.9), 2.36, 4.15, 21]].map((q, i) => { const g = new T.Group(); g.position.set(q[0], q[1], q[2]); mc.add(g); const m = new T.Mesh(new T.ConeGeometry(1, 1, 96, 1, true).translate(0, -0.5, 0).rotateZ(-PI / 2), ovMat('#ffffff', i ? 0.05 : 0.10)); g.add(m); const rings = (i ? [0.5, 1] : [0.2, 0.4, 0.6, 0.8, 1]).map(f => { const r = mesh(new T.TorusGeometry(1, i ? 0.004 : 0.003, 6, 110).rotateY(PI / 2), ovMat('#ffffff', i ? 0.25 : 0.5)); r.f = f; g.add(r); return r; }); return { g: g, m: m, rings: rings, L: q[3] }; });
  mc.wall = [-1, 1].map(s => { const m = rod(V(0, 0, 0), V(0, 1, 0), 0.05, ovMat('#ffd27a', 0.95), 8); mc.add(m); return { m: m, s: s }; });
  /* Wirbel: Schraubenlinien entlang der Kanten, dann über den Innenflügel nach hinten; ein zweiter vom Aussenflügel */
  const vx = () => S.ovr === 'vortex' && E.fly, kv = () => 0.35 + E.alpha / 14, ax = (s, d) => { const c = fusC(Math.min(d, 26)), f = clamp((d - 2) / 27, 0, 1), z = d < 18 ? c[1] * 0.86 : lerp(c[1] * 0.86, 2.4, clamp((d - 18) / 12, 0, 1)); return V(X(d), lerp(2.25, 3.0, Math.pow(f, 0.7)) + 0.35 * f, s * z); };
  [1, -1].forEach(s => {
    const helix = (axis, d0, d1, r0, r1, ph, w) => { const p = []; for (let i = 0; i <= 150; i++) { const u = i / 150, d = lerp(d0, d1, u), c = axis(s, d), a = ph + w * (d - d0) * TAU, r = lerp(r0, r1, Math.pow(u, 0.8)); p.push(V(c.x, c.y + r * Math.sin(a), c.z - s * r * Math.cos(a))); } return p; };
    for (let k = 0; k < 6; k++) { flow(helix(ax, 2.2, 36, 0.04, 0.85, k / 6 * TAU, 0.17), { col: '#bfeaff', v: 11, size: 0.028, gap: 0.42, on: () => vx() && E.alpha > 4, rate: kv }); flow(helix((q, d) => V(X(d), 2.55 + 0.04 * (d - 24), q * lerp(6.3, 7.9, clamp((d - 23.6) / 5, 0, 1))), 23.8, 37, 0.04, 0.6, k / 6 * TAU, 0.2), { col: '#bfeaff', v: 11, size: 0.026, gap: 0.42, on: () => vx() && E.alpha > 4, rate: kv }); }
    [4, 6.5, 9, 11.5, 14, 16.5].forEach(d => { const e = fusC(d)[1], c = ax(s, d + 1.6); flow(rline([V(X(d - 2), 1.5, s * (e + 0.1)), V(X(d), 2.05, s * (e + 0.25)), V(X(d + 0.7), 2.75, s * (e + 0.05)), V(X(d + 1.6), c.y + 0.35, s * (Math.abs(c.z) - 0.25))], 0.4, 8), { col: '#8fdcff', v: 5, size: 0.024, gap: 0.30, on: () => vx() && E.alpha > 4 }); });
  });
  [1, -1].forEach(s => [2.6, 6.2, 7.4].forEach(z => { const le = WG.le(z), te = WG.te(z), y = WG.y(z); flow(rline([V(X(le - 5), y - 0.1, s * z), V(X(le - 0.3), y + 0.05, s * z), V(X(lerp(le, te, 0.3)), y + 0.38, s * z), V(X(te), y + 0.16, s * z), V(X(te + 6), y - 0.4, s * z)], 0.6, 6), { col: '#8fdcff', v: 10, size: 0.022, gap: 0.6, on: vx })}));
  /* Gleichgewicht um die Querachse */
  const ba = mk('balance'); ba.cp = arrow('#4aa8ff', 0.13); ba.cg = arrow('#ffb224', 0.13); ba.tr = arrow('#ff5a4a', 0.10); [ba.cp, ba.cg, ba.tr].forEach(a => ba.add(a)); ba.dot = [['#4aa8ff', 0.26], ['#ffb224', 0.26]].map(q => { const m = mesh(new T.SphereGeometry(q[1], 28, 18), ovMat(q[0])); ba.add(m); return m; });
  /* Schubanteile an der linken Gondel: Pfeile nach vorn */
  const sh = mk('share'); sh.a = [['inlet', '#4aa8ff', -2.2, 0.0], ['engine', '#ff7a4a', -8.2, 0.0], ['ejector', '#f0b429', -12.2, 0.0]].map(q => { const a = arrow(q[1], 0.12); sh.add(a); return { a: a, k: q[0], x: q[2] }; });
  /* Sterne: drei Peilstrahlen vom Fenster aus */
  const st = mk('star'); [[0.62, 0.74, 0.3], [0.2, 0.86, -0.5], [-0.5, 0.8, 0.38]].forEach((d, i) => { const v = V(d[0], d[1], d[2]).normalize(), a = V(X(10.15), topAt(10.15, 0) + 0.03, 0), b = a.clone().addScaledVector(v, 60); st.add(rod(a, b, 0.008, ovMat(SYS.star, 0.6), 6)); const g = glow('#ffffff', 2.4); g.position.copy(b); st.add(g); }); for (let i = 0; i < 150; i++) { const a = erand() * TAU, e = 0.06 + 1.4 * erand(), g = glow('#dfe9ff', 0.5 + 1.0 * Math.pow(erand(), 3)); g.position.set(160 * Math.cos(e) * Math.cos(a), 160 * Math.sin(e), 160 * Math.cos(e) * Math.sin(a)); st.add(g); }
  OVR.traverse(o => { o.raycast = function () {}; o.userData.keep = true; if (o.isMesh && (o.parent === ba || o.parent && (o.parent.parent === ba || o.parent.parent === sh))) { o.material.depthTest = false; o.renderOrder = 9; } });
  const F = {}; [['lift', '#4aa8ff', 0.16], ['weight', '#ffb224', 0.16], ['vert', '#9fd0ff', 0.08], ['hor', '#3fe08a', 0.12]].forEach(q => { const a = arrow(q[1], q[2]); F[q[0]] = a; FORCE.add(a); }); FORCE.a = F; FORCE.visible = false; FORCE.traverse(o => { o.raycast = function () {}; if (o.isMesh) { o.material.depthTest = false; o.renderOrder = 9; } });

  /* Tropfen unter den kalten Tanks und Pfützen darunter */
  const pud = ovMat('#0e1216', 0.5); pud.toneMapped = true; pud.depthWrite = false; for (let i = 0; i < 22; i++) { const d = lerp(10.5, 28, i / 21) + (erand() - 0.5) * 0.5, z = (erand() * 2 - 1) * Math.min(1.1, fusC(d)[1] * 0.7), y = botAt(d, z); flow([V(X(d), y, z), V(X(d), y - 0.05, z), V(X(d), y * 0.55, z), V(X(d), 0.02, z)], { col: '#ffcf8a', v: 1.5 + erand(), size: 0.018, gap: 0.7 + erand() * 0.8, on: () => !E.fly && !E.roll && E.leak > 0.4 && S.skin > 0.05 }); const p = mesh(new T.CircleGeometry(0.18 + 0.30 * erand(), 24).rotateX(-PI / 2), pud, X(d), 0.012 + i * 0.0002, z); p.scale.x = 1.5; p.userData.keep = true; p.raycast = function () {}; scene.add(p); LEAKP.push(p); }
})();

/* ---------- Hautwärme: eigener Werkstoff mit Farbskala. aK = Anteil der Stautemperatur, aN = Heizung durch den Nachbrenner ---------- */
const HEAT = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { uA: { value: 0 }, uB: { value: 0 }, uC: { value: 0 } }, vertexShader: 'attribute vec2 aHeat; varying vec2 vH; varying vec3 vN; void main(){ vH=aHeat; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: 'uniform float uA,uB,uC; varying vec2 vH; varying vec3 vN; vec3 ramp(float t){ vec3 c=mix(vec3(.10,.16,.42),vec3(.12,.50,.78),smoothstep(-60.,20.,t)); c=mix(c,vec3(.20,.66,.42),smoothstep(20.,120.,t)); c=mix(c,vec3(.93,.80,.22),smoothstep(120.,240.,t)); c=mix(c,vec3(.93,.45,.13),smoothstep(240.,330.,t)); c=mix(c,vec3(.80,.13,.10),smoothstep(330.,430.,t)); return mix(c,vec3(1.,.72,.62),smoothstep(430.,580.,t)); } void main(){ vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; float l=.62+.38*clamp(dot(n,normalize(vec3(.35,.85,-.4)))*.5+.5,0.,1.)+.06*n.y; gl_FragColor=vec4(ramp(uA+(uB-uA)*vH.x+uC*vH.y)*l,1.0); }' });
HEAT.userData = {};
const _h1 = V(0, 0, 0), _inv = new T.Matrix4();
function heatAt(p) {                                                                          // Punkt im Rumpfsystem
  const d = NX - p.x, z = Math.abs(p.z), rn = Math.hypot(p.y - ENG.y, z - ENG.z); if (rn < 1.02 && d > 18.2) return [lerp(0.99, 0.80, sstep(18.3, 20.5, d)), sstep(23.2, 28.5, d)];
  let q; if (p.y > 3.6 && d > 25.5 && z > 3.4) q = d - FIN.le(clamp((p.y - FIN.y0) / (FIN.y1 - FIN.y0), 0, 1)); else if (d < 16.6) q = Math.min((d - 0.9) * 0.4, Math.max(0, fusC(d)[1] - z) * 1.1); else q = z < 1.88 ? 1.2 + (1.88 - z) : d - WG.le(Math.min(z, 8.47)); return [lerp(HOT.mid, HOT.nose, Math.exp(-Math.max(0, q) / 0.55)), 0];
}
function heatGeo(m) { const g = m.geometry; if (g.attributes.aHeat) return; const p = g.attributes.position, a = new Float32Array(p.count * 2); m.updateWorldMatrix(true, false); _inv.copy(root.matrixWorld).invert().multiply(m.matrixWorld); for (let i = 0; i < p.count; i++) { const h = heatAt(_h1.fromBufferAttribute(p, i).applyMatrix4(_inv)); a[i * 2] = h[0]; a[i * 2 + 1] = h[1]; } g.setAttribute('aHeat', new T.BufferAttribute(a, 2)); }

const _a = V(0, 0, 0), _d = V(0, 0, 0), _b = V(0, 0, 0);
function updateOvr() {
  for (const k in OV) OV[k].visible = S.ovr === k && E.fly; FORCE.visible = S.ovr === 'forces' && E.fly; LEAKP.forEach(p => { p.visible = !E.fly && !E.roll && E.leak > 0.4; });
  if (S.ovr === 'heat') { HEAT.uniforms.uA.value = isaT(E.alt) - 273.15; HEAT.uniforms.uB.value = E.fly ? E.skin : 15; if (!E.fly) HEAT.uniforms.uA.value = 15; HEAT.uniforms.uC.value = E.fly ? nacT(E) - skinOf(E, 0.85) : E.e[0].run ? 60 : 0; }
  if (OV.balance.visible) {
    const B = OV.balance, dCg = AC.lemac + E.cg * AC.mac, dCp = AC.lemac + E.ac * AC.mac, tr = clamp(-E.trim * 0.35, 0, 4), y = 3.9; B.cg.set(_a.set(X(dCg), 2.4, 0), _d.set(0, -1, 0), 5.2); B.cp.set(_a.set(X(dCp), 2.4, 0), _d.set(0, 1, 0), 5.2 + tr * 0.6); B.tr.set(_a.set(X(30.4), 2.4, 0), _d.set(0, -1, 0), tr); B.dot[0].position.set(X(dCp), 2.4, 0); B.dot[1].position.set(X(dCg), 2.4, 0);
  }
  if (OV.share.visible) OV.share.a.forEach(q => { q.a.set(_a.set(q.x, ENG.y, -ENG.z), _d.set(1, 0, 0), tab(SHARE[q.k], E.M) * 0.075); });
  if (FORCE.visible) {
    const F = FORCE.a, u = 7, b = E.bank * D2R, c = toWorld(_b.copy(CG)), L = u * E.gz; F.lift.set(c, _d.set(0, Math.cos(b), Math.sin(b)), L); F.weight.set(c, _d.set(0, -1, 0), u); F.vert.set(c, _d.set(0, 1, 0), Math.max(0, L * Math.cos(b))); F.vert.visible = Math.abs(b) > 0.05; F.hor.set(c, _d.set(0, 0, Math.sign(b) || 1), Math.abs(L * Math.sin(b)));
  }
  if (OV.mach.visible) {
    const g = OV.mach, M = E.M, k = Math.round(M * 100); if (g.key !== k) { g.key = k; const on = M > 1.02, ta = on ? Math.tan(Math.asin(1 / M)) : 1; g.c.forEach((c, i) => { c.g.visible = on && (!i || M > 1.2); if (!on) return; const L = Math.min(c.L, 34 / ta), R = L * ta; c.m.scale.set(L, R, R); c.rings.forEach(r => { r.position.set(-L * r.f, 0, 0); r.scale.set(L * 0.8, R * r.f, R * r.f); }); }); const L = Math.min(40, 34 / ta); g.wall.forEach(w => { w.m.visible = on; if (!on) return; const a = V(X(0.1), 2.14, 0), b = V(X(0.1) - L, 2.14, w.s * L * ta), d = b.clone().sub(a), l = d.length(); w.m.position.copy(a).addScaledVector(d, 0.5); w.m.scale.set(1, l, 1); w.m.quaternion.setFromUnitVectors(_Y, d.normalize()); }); }
  }
}
