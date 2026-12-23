// Das Fahrtfenster: hinter dem Heck steht die Grenze des langsamen Schüttelns (gelb), vor der Nase die des schnellen (rot). Der Abstand
// ist die Reserve in Knoten. Steigt das Flugzeug, rücken beide Wände heran; bei Schräglage und Böen ebenso.
const WIN = (() => {
  const G = group(scene), KN = { a321: 1.15, u2: 5 }, W = 76, H = 58, N = 7;
  const mk = (col, dir) => {
    const g = group(G), U = { uC: { value: new T.Color(col) }, uT: { value: 0 }, uHot: { value: 0 }, uDir: { value: dir } }, geo = new T.PlaneGeometry(W, H, 1, 1); geo.rotateY(Math.PI / 2);
    for (let i = 0; i < N; i++) {
      const m = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: Object.assign({ uK: { value: i / (N - 1) } }, U), transparent: true, depthWrite: false, side: T.DoubleSide,
        vertexShader: 'varying vec2 vQ; void main(){ vQ = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `uniform vec3 uC; uniform float uT; uniform float uHot; uniform float uK; uniform float uDir; varying vec2 vQ;
void main(){
  vec2 p = (vQ - 0.5) * vec2(${W}.0, ${H}.0), q = abs(vQ - 0.5) * 2.0; float d = 1.0 - max(q.x, q.y);
  float edge = smoothstep(0.0, 0.02, d), rim = 1.0 - smoothstep(0.012, 0.03, d);
  float st = smoothstep(0.42, 0.5, abs(fract((p.x + p.y) / 9.0 - uT * 0.12) - 0.5) * 2.0);
  float a = uK < 0.01 ? (0.17 + 0.13 * st + 0.2 * uHot) * edge + rim * 0.75 : (0.10 + 0.08 * uHot) * (1.0 - uK) * edge;
  gl_FragColor = vec4(mix(uC, vec3(1.0), rim * 0.25 * step(uK, 0.01)), a);
}` }));
      m.position.x = dir * i * 3.2; m.renderOrder = 3; g.add(m);
    }
    return { g, U };
  };
  const lo = mk(CLO, -1), hi = mk(CHI, 1), dim = tubes(3.4), mmo = tubes(3); G.add(dim, mmo); dim.renderOrder = 5;
  const P = { lo: V(0, 0, 0), hi: V(0, 0, 0), dLo: V(0, 0, 0), dHi: V(0, 0, 0), mmo: V(0, 0, 0) }, X = { lo: -120, hi: 60, on: true, mmo: 0 }; let key = '';
  return { G, P, X, show(v) { G.visible = v; }, draw(s, now, dt) {
    const k = KN[s.ac], f = shape(), w = s.win || (() => { const m = casOf(s.a.top.M, s.h); return { klo: m, khi: m }; })(), e = dt ? 1 - Math.exp(-dt / 0.18) : 1;
    const xl = clamp(f.tail - (s.kt - w.klo) * k, -210, 60), xh = clamp(f.nose + (w.khi - s.kt) * k, -60, 150); X.lo += (xl - X.lo) * e; X.hi += (xh - X.hi) * e;
    lo.g.position.x = X.lo; hi.g.position.x = X.hi; lo.U.uT.value = hi.U.uT.value = calm() ? 0 : now / 1000; lo.U.uHot.value = 1 - clamp((s.kt - w.klo) / (s.ac === 'u2' ? 6 : 25), 0, 1); hi.U.uHot.value = 1 - clamp((w.khi - s.kt) / (s.ac === 'u2' ? 6 : 18), 0, 1);
    P.lo.set(X.lo - 4, H / 2 + 1, 0); P.hi.set(X.hi + 4, H / 2 + 1, 0);
    const kk = [X.lo.toFixed(1), X.hi.toFixed(1), S.show, s.M.toFixed(3)].join(); if (kk === key) return; key = kk;
    // Masslinien unter dem Flugzeug: Reserve bis zur gelben und bis zur roten Wand
    const y = -13, z = 0, L = [], arr = (a, b, c) => { const d = Math.sign(b - a) || 1, l = Math.abs(b - a); if (l < 1.5) return; L.push({ p: seg(V(a, y, z), V(b, y, z), 40), c, a: 1 }); const h = Math.min(3, l * 0.4); L.push({ p: seg(V(b - d * h, y + h * 0.7, z), V(b, y, z), 10), c, a: 1 }, { p: seg(V(b - d * h, y - h * 0.7, z), V(b, y, z), 10), c, a: 1 }); L.push({ p: seg(V(a, y - 2, z), V(a, y + 4, z), 10), c, a: 0.9 }); };
    if (xl < f.tail) arr(f.tail, X.lo, CLO); if (xh > f.nose) arr(f.nose, X.hi, CHI); tubeGeo(L, dim.geometry); P.dLo.set((f.tail + X.lo) / 2, y - 2, z); P.dHi.set((f.nose + X.hi) / 2, y - 2, z);
    // MMO: Rahmen zwischen Nase und roter Wand
    const a = s.a, mk_ = a.mmo && S.show === 'mmo'; mmo.visible = !!mk_; if (mk_) { X.mmo = clamp(f.nose + (casOf(a.mmo, s.h) - s.kt) * k, -60, 150); const c = [[-24, -20], [24, -20], [24, 20], [-24, 20]].map(q => V(X.mmo, q[1], q[0])), p = []; c.forEach((v, i) => p.push(...seg(v, c[(i + 1) % 4], 12).slice(0, -1))); tubeGeo([{ p, closed: true, c: '#ffffff', a: 1 }], mmo.geometry); P.mmo.set(X.mmo, 21, 0); }
  } };
})();
