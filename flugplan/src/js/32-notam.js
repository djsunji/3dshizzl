// NOTAM auf der Karte: aus der Q-Zeile (Ort, Radius, Unter- und Obergrenze) wird ein Zylinder. Farbe nach dem Urteil aus judge().
const NOTG = new T.Group(); MAPG.add(NOTG);
const NCOL = { conflict: '#e5262b', near: '#f2a516', hit: '#f0641e', time: '#8b98ab', level: '#8b98ab', place: '#8b98ab', purpose: '#8b98ab' };
const NOBJ = NOTAMS.map(n => {
  const c = coordOf(n.c), hi = Math.min(n.hi, 430), y0 = Math.max(YFL(n.lo), 0.005), y1 = YFL(hi), fir = n.sc === 'E', r = Math.max(n.r * NMU, 0.09), h = fir ? 0.05 : Math.max(0.08, y1 - y0), g = new T.Group();
  g.position.set(mx(c[1]), fir ? 0.42 : y0, mz(c[0]));
  const u = { uC: { value: new T.Color() }, uOp: { value: 1 }, uH: { value: h }, uT: { value: 0 }, uSel: { value: 0 } };
  const wall = new T.Mesh(new T.CylinderGeometry(r, r, h, 64, 1, true), new T.ShaderMaterial({ uniforms: u, side: T.DoubleSide, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 uC; uniform float uOp, uH, uT, uSel; varying vec2 vUv;
      void main(){ float s = step(0.5, fract(vUv.x * 40.0 + vUv.y * uH * 5.0 + uT * 0.25)); float e = smoothstep(0.03, 0.0, min(vUv.y, 1.0 - vUv.y) * uH);
        gl_FragColor = linearToOutputTexel(vec4(mix(uC, vec3(1.0), 0.35 * uSel * e), clamp((0.26 + 0.14 * s + 0.6 * e + 0.12 * uSel) * uOp, 0.0, 1.0))); }` }));
  wall.position.y = h / 2; wall.renderOrder = 8; wall.userData.id = n.id; g.add(wall);
  const cap = new T.Mesh(new T.CircleGeometry(r, 64), new T.MeshBasicMaterial({ transparent: true, opacity: 0.3, side: T.DoubleSide, depthWrite: false })); cap.rotation.x = -Math.PI / 2; cap.position.y = h; cap.renderOrder = 8; cap.userData.id = n.id; g.add(cap);
  NOTG.add(g); const o = { n, g, u, cap, top: V(g.position.x, g.position.y + h + 0.06, g.position.z), j: null };
  o.lb = label('tag', n.id, '#8b98ab', () => o.top, () => S.scene === 'map' && S.mode === 'notam' && S.sel === n.id, 1); return o;
});
function updNotams(now) {
  const off = ETOT;
  NOBJ.forEach(o => {
    const j = o.j = judge(o.n, S.path, off), c = NCOL[j.by], sel = S.sel === o.n.id, act = S.t >= minOf(o.n.b) && S.t <= minOf(o.n.e), col = lin(c);
    o.g.visible = !(S.only && !j.ok); o.u.uC.value.copy(col); o.cap.material.color.copy(col); o.u.uT.value = now / 1000; o.u.uSel.value = sel ? 1 : 0;
    const k = (act ? 1 : 0.4) * (sel ? 1 : j.ok ? 0.8 : 0.55) * (j.by === 'conflict' ? 0.85 + 0.15 * Math.sin(now / 260) : 1); o.u.uOp.value = k; o.cap.material.opacity = 0.32 * k; setLabel(o.lb, o.n.id, c);
  });
}
