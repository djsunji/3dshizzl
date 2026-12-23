// Der Flügelschnitt: dieselbe Lage am Profil. Links von der Mitte des Fensters braucht es viel Anstellwinkel und die Strömung löst hinten ab,
// rechts davon beschleunigt die Luft oben auf Überschall und der Verdichtungsstoss löst sie ab. In der Coffin Corner steht beides kurz bevor.
// Die Stromlinien sind gezeichnet (Verdrängung und Abwind angenähert), keine Strömungsrechnung.
const SEC = (() => {
  const G = group(scene), C_ = 72, SP = 40, N = 72, geo = new T.BufferGeometry(); G.visible = false;
  const yu = c => 0.62 * C_ * 0.12 * (1.4845 * Math.sqrt(c) - 0.2 * c - 1.9 * c * c + 1.7 * c ** 3 - 1.0845 * c ** 4) * 1.55 + C_ * 0.012 * Math.sin(Math.PI * c), yl = c => -0.55 * C_ * 0.12 * (1.4845 * Math.sqrt(c) - 0.63 * c - 1.758 * c * c + 1.4215 * c ** 3 - 0.518 * c ** 4) * 1.25 + C_ * 0.016 * smooth(c, 0.55, 0.95) * (1 - smooth(c, 0.97, 1) * 0.6);
  { const p = [], ring = []; for (let i = 0; i <= N; i++) { const c = (1 - Math.cos(i / N * Math.PI)) / 2; ring.push([c, yu(c)]); } for (let i = N - 1; i > 0; i--) { const c = (1 - Math.cos(i / N * Math.PI)) / 2; ring.push([c, yl(c)]); }
    const sh = new T.Shape(ring.map(q => new T.Vector2(-(q[0] - 0.4) * C_, q[1]))), g = new T.ExtrudeGeometry(sh, { depth: SP, bevelEnabled: false, curveSegments: 1 }); g.translate(0, 0, -SP / 2); geo.copy(g); }
  const wing = new T.Mesh(geo, [M.cut, M.wing]); const rot = group(G); rot.add(wing);
  const flow = flowTubes(3.2, 1.1), turb = flowTubes(2.6, 2.2), chord = tubes(2.4); flow.material.uniforms.uB.value = 0.6; G.add(flow, turb, chord); flow.renderOrder = 3; turb.renderOrder = 4;
  const mShock = new T.ShaderMaterial({ uniforms: { uA: { value: 0 } }, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying vec2 vQ; void main(){ vQ = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float uA; varying vec2 vQ; void main(){ float e = smoothstep(0.0, 0.04, vQ.x) * (1.0 - smoothstep(0.96, 1.0, vQ.x)); gl_FragColor = vec4(vec3(0.93, 0.18, 0.28), uA * e * (1.0 - smoothstep(0.35, 1.0, vQ.y)) * 0.85); }' });
  const shock = new T.Mesh(new T.PlaneGeometry(SP, 1).translate(0, 0.5, 0).rotateY(Math.PI / 2), mShock); shock.renderOrder = 5; G.add(shock);
  const sup = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: '#ff7a3c', transparent: true, opacity: 0.3, depthWrite: false, side: T.DoubleSide, toneMapped: false })); sup.renderOrder = 2; G.add(sup);
  const P = { shock: V(0, 0, 0), sep: V(0, 0, 0), sup: V(0, 0, 0), aoa: V(0, 0, 0), cf: V(0, 0, 0) }, Q = { a: 2, str: 0, xs: 0.4, sep: 0, cs: 1, hot: '' }; let tL = -1e9, key = '';
  // Zustand des Schnitts aus Machzahl und Auftriebsbeiwert
  function state(s) { const cl = s.cl, mc = 0.755 - 0.16 * (cl - 0.5), str = clamp((s.M - mc) / 0.13, 0, 1.1), r = cl / s.clb; return { a: s.aoa, str, xs: clamp(0.24 + 0.5 * str - 0.12 * (cl - 0.55), 0.1, 0.68), sep: clamp((r - 0.93) / 0.17, 0, 1) + (s.stall ? 0.35 : 0), hi: s.M >= s.a.top.M }; }
  const toW = (c, y, a) => { const x = -(c - 0.4) * C_, co = Math.cos(a), si = Math.sin(a); return [x * co - y * si, x * si + y * co]; };   // Nase nach +x, a hebt sie an
  return { G, P, Q, state, show(v) { G.visible = v; }, draw(s, now, dt) {
    const q = state(s), e = dt ? 1 - Math.exp(-dt / 0.25) : 1; for (const k of ['a', 'str', 'xs', 'sep']) Q[k] += (q[k] - Q[k]) * e; Q.hi = q.hi; Q.cs = Q.hi ? Math.max(0.15, Q.xs) : clamp(1 - 0.62 * Q.sep, 0.25, 1);
    const a = Q.a * DEG * 1.25; rot.rotation.z = a; const sh = S.play && !calm() ? s.buf : 0; G.position.set(0, Math.sin(now * 0.083) * sh * 0.5, 0); flow.material.uniforms.uT.value = turb.material.uniforms.uT.value = calm() ? 0 : S.play ? now / 1000 : (tL > 0 ? tL / 1000 : 0);
    const hS = 34 * Math.min(1, Q.str + 0.12), up = c => yu(clamp(c, 0, 1)); const sp = toW(Q.xs, up(Q.xs) - 0.5, a); shock.position.set(sp[0], sp[1], 0); shock.rotation.z = a * 0.5; shock.scale.y = Math.max(0.1, hS); mShock.uniforms.uA.value = smooth(Q.str, 0.03, 0.3); P.shock.set(sp[0], sp[1] + hS * 0.75, SP / 2);
    if (now - tL < (Q.sep > 0.03 ? 90 : 160) && dt) return; tL = now;
    const sepT = c => Q.sep < 0.02 ? 0 : 9.5 * Math.min(1.2, Q.sep) * smooth(c, Q.cs, 1.05) * (1 + 0.25 * smooth(c, 1, 1.9)), te = toW(1, 0, a), le = toW(0, 0, a), L = [], n = isPhone() ? 9 : 12;
    // Höhe der Oberseite (mit Ablösung) und der Unterseite über x, ausserhalb des Profils laufen sie in Staulinie und Nachlauf aus
    const at = (c, side) => { if (c < 0) { const k = Math.exp(c * 2.6); return le[1] - (1 - k) * (4 + Q.a * 0.9) ; } if (c > 1) { const k = 1 - Math.exp(-(c - 1) * 2.2); return te[1] - k * (2 + s.cl * 4) + (side > 0 ? sepT(c) : 0); } return toW(c, side > 0 ? up(c) + sepT(c) : yl(c), a)[1]; };
    for (const side of [1, -1]) for (let j = 0; j < n; j++) {
      const eta = 0.8 + 38 * Math.pow(j / (n - 1), 1.35), p = []; for (let i = 0; i <= 84; i++) { const c = -0.75 + 2.7 * i / 84, far = Math.exp(-eta / 26), base = at(c, side), y = base * far + (1 - far) * (-1.5 * smooth(c, 0, 1.4) * s.cl * 2) + side * (eta + (side > 0 ? 0.6 : 0.3)); p.push(V(-(c - 0.4) * C_, y, SP / 2 + 0.3)); }
      // Farbe: oben schneller als unten, im Überschallgebiet orange
      const near = Math.exp(-eta / 16), col = '#' + new T.Color('#ffffff').lerp(new T.Color(side > 0 ? '#1668e0' : '#56718f'), 0.45 + 0.55 * near).getHexString(); L.push({ p, c: col, a: 0.6 + 0.35 * near, dash: 7 }); }
    tubeGeo(L, flow.geometry);
    // Überschallgebiet über der Oberseite
    { const v = [], c0 = 0.05, m = 24, hot = Q.str > 0.03; sup.visible = hot; if (hot) { const top = [], bot = []; for (let i = 0; i <= m; i++) { const c = lerp(c0, Q.xs, i / m), h = hS * 0.72 * Math.pow(Math.sin(Math.min(1, i / m * 0.62) * Math.PI * 0.8), 0.8), b = toW(c, up(c), a); bot.push([b[0], b[1]]); top.push([b[0], b[1] + h]); } for (let i = 0; i < m; i++) { const z = SP / 2 + 0.2; v.push(bot[i][0], bot[i][1], z, bot[i + 1][0], bot[i + 1][1], z, top[i][0], top[i][1], z, top[i][0], top[i][1], z, bot[i + 1][0], bot[i + 1][1], z, top[i + 1][0], top[i + 1][1], z); } sup.geometry.setAttribute('position', new T.Float32BufferAttribute(v, 3)); const k = Math.round(m * 0.55); P.sup.set(top[k][0], (top[k][1] + bot[k][1]) / 2, SP / 2); } }
    // Ablösung: kleine Wirbel, die nach hinten schwimmen
    const B = []; if (Q.sep > 0.03) { const cnt = Math.round(46 * Math.min(1, Q.sep + 0.25)), tt = calm() ? 0 : now / 1000; for (let i = 0; i < cnt; i++) { const r = (i * 0.618) % 1, u = (r + tt * 0.55) % 1, c = lerp(Q.cs, 1.75, u), h = sepT(c) + 0.8, b = c <= 1 ? toW(c, up(c), a)[1] : at(c, -1), z = ((i * 0.381) % 1 - 0.5) * SP, y0 = b + h * (0.15 + 0.7 * ((i * 0.271) % 1)), R = 0.5 + 1.9 * Math.min(1, h / 7) * (0.5 + 0.5 * ((i * 0.733) % 1)), p = []; for (let k = 0; k <= 11; k++) { const w = k / 11 * 5.2 + i + tt * 5; p.push(V(-(c - 0.4) * C_ + Math.cos(w) * R * (1 - k / 22), y0 + Math.sin(w) * R * (1 - k / 22), z)); } B.push({ p, c: Q.hi ? '#ff5468' : '#ffb020', a: 0.95 * smooth(u, 0, 0.08) * (1 - smooth(u, 0.75, 1)), dash: 1 }); } P.sep.set(-(lerp(Q.cs, 1.1, 0.7) - 0.4) * C_, toW(0.95, up(0.95), a)[1] + sepT(1) + 2, SP / 2); }
    turb.visible = B.length > 0; if (B.length) tubeGeo(B, turb.geometry);
    // Anstellwinkel: Sehne gegen Anströmung vor der Nase
    const o = toW(0, 0, a), r1 = 30, arc = [...Array(13)].map((_, i) => { const w = a * i / 12; return V(o[0] - 26 + Math.cos(w) * (r1 + 20), o[1] - Math.sin(a) * 26 + Math.sin(w) * (r1 + 20), SP / 2 + 0.6); }), base = V(o[0] - 26, o[1] - Math.sin(a) * 26, SP / 2 + 0.6);
    tubeGeo([{ p: seg(base, V(base.x + 58, base.y, base.z), 24), c: '#ffffff', a: 0.95, dash: 14 }, { p: seg(base, V(base.x + Math.cos(a) * 58, base.y + Math.sin(a) * 58, base.z), 24), c: '#ffd43b', a: 1 }, { p: arc, c: '#ffd43b', a: 1 }], chord.geometry); P.aoa.set(base.x + 54, base.y + Math.sin(a) * 58 + 1, base.z);
  } };
})();
themeHooks.push(d => { M.cut.color.copy(lin(d ? '#7f93b5' : '#2a3446')); });
