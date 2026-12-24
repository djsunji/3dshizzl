// Zeichen im Bild: Nachlauf von Flügel und Triebwerksgondeln als Rauch (Schichten mit wanderndem Rauschen, keine Kugeln), Rauchlinien, Winkel
// zwischen Nase und Flugweg, Nickmoment, Kräfte, Wollfäden am Leitwerk, Bremsschirm und die Wegansicht mit Geisterbildern.
// Alles im Wind liegt in WIND: x zeigt in Flugrichtung, die Luft strömt nach −x.
const SC = { ok: '#19b35b', up: '#ffb020', warn: '#ff3b47' };
const aCol = a => a > ASTALL ? SC.warn : a > ASHAKE ? SC.up : SC.ok, stateCol = h => aCol(h.a);
const TIP = {}; for (const k of ['alpha', 'nose', 'path', 'wake', 'nac', 'tail', 'mom', 'lift', 'wgt', 'drag', 'vane', 'chute', 'wing', 'tf']) TIP[k] = V(0, 0, 0);
const WIND = group(scene), wv = v => WIND.localToWorld(v);
// Punkt des Flugzeugs (Station X, Höhe, Seite) im Windrahmen beim Anstellwinkel a
const inW = (P, a, X, y) => { const bx = P.x0 - X, c = Math.cos(a), s = Math.sin(a); return [bx * c - y * s, bx * s + y * c]; };

/* ---------- Rauch ---------- */
const smokeU = { value: 0 };
function smokeMat(op, scale, col) {
  return new T.ShaderMaterial({ uniforms: { uT: smokeU, uA: { value: op }, uK: { value: scale }, uC: { value: new T.Color(col) } }, transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: 'attribute float aV; attribute float aF; attribute vec3 aNn; varying vec3 vP; varying float vV; varying float vF; varying float vE; void main(){ vP = position; vV = aV; vF = aF; vec4 w = modelMatrix * vec4(position, 1.0); vE = abs(dot(normalize(mat3(modelMatrix) * aNn), normalize(cameraPosition - w.xyz))); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float uT; uniform float uA; uniform float uK; uniform vec3 uC; varying vec3 vP; varying float vV; varying float vF; varying float vE;
float h3(vec3 p){ p = fract(p * 0.3183099 + vec3(0.71, 0.113, 0.419)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
void main(){
  vec3 p = vP * uK; float t = uT;
  vec3 q = vec3(p.x * 0.8 + t * 1.5, p.y * 1.4, p.z * 1.1 + 40.0);
  float a = n3(q * 1.3), b = n3(q * 1.3 + vec3(5.2, 1.3, 2.8));
  vec3 w = q + vec3(a - 0.5, b - 0.5, 0.0) * 2.4;
  float n = 0.55 * n3(w * 1.7 + vec3(0.0, 0.0, t * 0.5)) + 0.30 * n3(w * 3.6) + 0.15 * n3(w * 7.5);
  float d = smoothstep(0.32, 0.68, n), e = smoothstep(0.0, 0.16, vV + (n - 0.5) * 0.2) * (1.0 - smoothstep(0.78, 1.0, vV + (n - 0.5) * 0.25));
  vec3 c = mix(uC * 0.62, mix(uC, vec3(1.0), 0.55), d);
  gl_FragColor = vec4(c, uA * (0.2 + 0.8 * d) * max(e, 0.0) * vF * smoothstep(0.08, 0.6, vE));
}` });
}
// sheets: { n, m, at(i, k) → [x, y, z], f(i, k) → Deckkraft, v(i, k) → 0…1 quer zum Nachlauf, nn: Normale }
function smokeGeo(sheets, geo) {
  const pos = [], v = [], f = [], nn = [], idx = []; let base = 0;
  for (const s of sheets) { for (let i = 0; i < s.n; i++) for (let k = 0; k < s.m; k++) { const a = i / (s.n - 1), b = k / (s.m - 1); pos.push(...s.at(a, b)); v.push(s.v ? s.v(a, b) : b); f.push(s.f(a, b)); nn.push(...s.nn); } for (let i = 0; i < s.n - 1; i++) for (let k = 0; k < s.m - 1; k++) { const a = base + i * s.m + k, b = a + s.m; idx.push(a, b, a + 1, b, b + 1, a + 1); } base += s.n * s.m; }
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('aV', new T.Float32BufferAttribute(v, 1)); geo.setAttribute('aF', new T.Float32BufferAttribute(f, 1)); geo.setAttribute('aNn', new T.Float32BufferAttribute(nn, 3)); geo.setIndex(idx);
}
// Nachlauf des Flügels hinter der Hinterkante: Unter- und Oberkante bei Abstand d; Grösse im Verhältnis zur Flügeltiefe
function wakeEdge(P, a, z, d) {
  const s = Math.abs(z), l = inW(P, a, P.le(s), P.y(s)), t = inW(P, a, P.te(s), P.y(s)), k = sepOf(a / DEG), g = 1 - 0.35 * smooth(s / P.semi, 0.6, 1), lo = t[1] - (0.05 + 0.11 * k) * d * g, hi = lerp(t[1] + 0.12, Math.max(t[1] + 0.12, l[1] + 0.25), k) + (k * 0.045 - 0.05 * (1 - k)) * d; return { x: t[0], lo, hi: Math.max(hi, lo + 0.15) };
}
const WAKE = (() => {
  const wing = new T.Mesh(new T.BufferGeometry(), smokeMat(0.36, 0.42, '#ff4b58')), nac = new T.Mesh(new T.BufferGeometry(), smokeMat(0.4, 0.55, '#ff9a3c')), flow = flowTubes(2.4, 1.3); for (const m of [wing, nac]) { m.frustumCulled = false; m.renderOrder = 6; WIND.add(m); } flow.renderOrder = 5; flow.material.uniforms.uB.value = 0.4; WIND.add(flow); let key = '', t0 = -1e9;
  function build(s) {
    const P = GEO[s.pl], a = s.a, ad = a / DEG, k = sepOf(ad), LEN = P.semi * 2.1; wing.visible = k > 0.03; nac.visible = !!P.nac && ad > 14;
    if (wing.visible) {
      const sh = [], half = P.semi * 0.95, N = isPhone() ? 11 : 15; for (let q = 0; q < N; q++) { const z = half * (2 * q / (N - 1) - 1), pz = 1 - 0.55 * Math.abs(z) / half; sh.push({ n: 26, m: 8, nn: [0, 0, 1], at: (i, j) => { const d = i * LEN, e = wakeEdge(P, a, z, d), up = Math.max(0, 1 - d / 1.8), c = P.te(Math.abs(z)) - P.le(Math.abs(z)); return [e.x - d + up * j * c * 0.8 * Math.cos(a), lerp(e.lo, e.hi, j), z]; }, f: i => k * pz * smooth(i, 0, 0.04) * (1 - smooth(i, 0.6, 1)) }); }
      for (let q = 1; q <= 9; q++) { const d = LEN * q / 10; sh.push({ n: 23, m: 8, nn: [1, 0, 0], v: (i, j) => j, at: (i, j) => { const z = half * 1.04 * (2 * i - 1), e = wakeEdge(P, a, z, d); return [e.x - d, lerp(e.lo, e.hi, j), z]; }, f: i => 0.75 * k * smooth(1 - Math.abs(2 * i - 1), 0, 0.16) * (1 - 0.45 * Math.abs(2 * i - 1)) * (1 - smooth(q / 10, 0.6, 1)) }); }
      smokeGeo(sh, wing.geometry);
    }
    if (nac.visible) {
      const [X, y, z0, r] = P.nac, kn = smooth(ad, 15, 28), sh = []; for (const sd of [-1, 1]) { for (let q = 0; q < 5; q++) { const o = r * 1.0 * (q / 2 - 1); sh.push({ n: 20, m: 7, nn: [0, 0, 1], at: (i, j) => { const p = inW(P, a, X, y), d = i * 15, w = r * (1.05 + 0.055 * d); return [p[0] - d, p[1] + r * 0.2 * Math.cos(a) + w * (2 * j - 1) - 0.06 * d, sd * z0 + o * (1 + 0.05 * d)]; }, f: i => kn * (1 - 0.3 * Math.abs(o) / r) * smooth(i, 0, 0.08) * (1 - smooth(i, 0.6, 1)) }); }
        for (let q = 1; q <= 6; q++) { const d = 15 * q / 7; sh.push({ n: 9, m: 7, nn: [1, 0, 0], at: (i, j) => { const p = inW(P, a, X, y), w = r * (1.05 + 0.055 * d); return [p[0] - d, p[1] + w * (2 * j - 1) - 0.06 * d, sd * z0 + w * (2 * i - 1)]; }, f: i => 0.8 * kn * smooth(1 - Math.abs(2 * i - 1), 0, 0.4) * (1 - smooth(q / 7, 0.6, 1)) }); } } smokeGeo(sh, nac.geometry);
    }
    // Rauchlinien: vorn gerade, um den Flügel und seinen Nachlauf herum ausgelenkt
    const L = []; for (const e of [-0.72, -0.38, 0.38, 0.72]) { const z = e * P.semi, l = inW(P, a, P.le(Math.abs(z)), P.y(Math.abs(z))), t = inW(P, a, P.te(Math.abs(z)), P.y(Math.abs(z))); for (let j = 0; j < 9; j++) { const y0 = l[1] - 8 + 14 * j / 8, Q = []; for (let i = 0; i <= 60; i++) { const x = lerp(P.semi * 1.7, -P.semi * 2.5, i / 60); let lo, hi; if (x > l[0]) { lo = l[1] - 0.05; hi = l[1] + 0.05; } else if (x > t[0]) { const u = (l[0] - x) / (l[0] - t[0]), y = lerp(l[1], t[1], u); lo = y - 0.05; hi = lerp(y + 0.2, l[1] + 0.35, k); } else { const w = wakeEdge(P, a, z, t[0] - x); const m = (w.lo + w.hi) / 2, h = (w.hi - w.lo) / 2 * lerp(0.15, 1, k); lo = m - h; hi = m + h; } const c = (lo + hi) / 2, h = (hi - lo) / 2, r = y0 - l[1] - 0.02, sg = r >= 0 ? 1 : -1, pr = smooth(x, l[0] + 9, l[0] - 1), off = c + sg * Math.sqrt(h * h + r * r), g = Math.exp(-(r * r) / 60); Q.push(V(x, lerp(y0, off, pr * g), z)); } L.push({ p: Q, c: '#ffffff', a: Math.abs(e) > 0.5 ? 0.3 : 0.5, a1: 0.14, dash: 15 }); } } tubeGeo(L, flow.geometry);
  }
  return { show(v, f, close) { wing.material.uniforms.uA.value = close ? 0.1 : 0.36; nac.material.uniforms.uA.value = close ? 0.18 : 0.4; flow.visible = v && f; if (!v) wing.visible = nac.visible = false; }, draw(s, now) { if (S.play && !calmMotion.matches) { smokeU.value = now / 1000 * 1.6 % 900; flow.material.uniforms.uT.value = now / 1000; } const k = s.pl + (s.a / DEG).toFixed(1); if (k !== key && (now - t0 > (isPhone() ? 160 : 90) || now < t0)) { key = k; t0 = now; build(s); } else { wing.visible = sepOf(s.a / DEG) > 0.03; nac.visible = s.pl === 'T' && s.a / DEG > 14; }
    const P = GEO[s.pl], e = wakeEdge(P, s.a, 2, P.semi * 0.45); TIP.wake.copy(wv(V(e.x - P.semi * 0.45, e.hi, 2))); if (P.nac) { const p = inW(P, s.a, P.nac[0], P.nac[1]); TIP.nac.copy(wv(V(p[0] - 11, p[1] - 1.6, 2.3))); } } };
})();

/* ---------- Winkel zwischen Nase und Flugweg, Nickmoment, Kräfte ---------- */
const GEOL = tubes(3.4, { depthTest: false }), ARC = tubes(7), aTipM = mesh(new T.ConeGeometry(0.62, 1.7, 20), new T.MeshBasicMaterial({ color: '#ff3b47' }), scene), aAir = arrow('#5bb8ff', 0.13); GEOL.renderOrder = 12; ARC.renderOrder = 9; scene.add(GEOL, ARC, aAir);
const aLift = arrow('#1d6fe0', 0.17), aWgt = arrow('#334155', 0.17), aDrag = arrow('#8b5cf6', 0.17); scene.add(aLift, aWgt, aDrag);
function drawAngle(s, on) {
  GEOL.visible = aAir.visible = on; if (!on) return; const P = GEO[s.pl], R = P.nose, dir = (a, r) => V(Math.cos(a) * r, Math.sin(a) * r, 0), c = aCol(s.a / DEG), arc = []; for (let i = 0; i <= 18; i++) arc.push(dir(lerp(s.gam, s.th, i / 18), R * 0.86));
  tubeGeo([{ p: seg(dir(s.th, P.x0 + 0.6), dir(s.th, R * 1.06), 12), c: '#ffffff', a: 0.95, dash: 5 }, { p: seg(dir(s.gam, R * 0.2), dir(s.gam, R * 0.92), 20), c: '#8fd0ff', a: 0.9, dash: 11 }, { p: arc, c, a: 1 }], GEOL.geometry); aAir.set(dir(s.gam, R * 1.12), dir(s.gam, -1), R * 0.24);
  TIP.alpha.copy(dir((s.gam + s.th) / 2, R * 0.9)); TIP.nose.copy(dir(s.th, R * 1.06)); TIP.path.copy(dir(s.gam, R * 1.1));
}
function drawMom(s, on) {
  const cm = s.cmS === undefined ? cmOf(s.pl, s.a / DEG, s.de, s.st, s.cg) : s.cmS, k = clamp(Math.abs(cm) / 0.35, 0, 1), vis = on && Math.abs(cm) > 0.03; ARC.visible = aTipM.visible = vis; if (!vis) return; const P = GEO[s.pl], R = P.x0 * 1.06, arc = [], L = 0.22 + 0.75 * k;
  // Nase hoch (cm > 0): das Heck geht nach unten, der Pfeil am Heck läuft gegen die Uhr
  for (let i = 0; i <= 24; i++) { const q = Math.PI + s.th + (cm > 0 ? 1 : -1) * L * i / 24; arc.push(V(R * Math.cos(q), R * Math.sin(q), 0)); } const c = cm > 0 ? SC.warn : SC.ok; tubeGeo([{ p: arc, c }], ARC.geometry); aTipM.material.color.set(c); aTipM.position.copy(arc[24]); aTipM.quaternion.setFromUnitVectors(V(0, 1, 0), arc[24].clone().sub(arc[23]).normalize()); TIP.mom.copy(arc[24]).add(V(-0.5, cm > 0 ? -2.2 : 1.6, 0));
}
function drawForces(s, on) {
  aLift.visible = aWgt.visible = aDrag.visible = on; if (!on) return; const W = 11, up = V(-Math.sin(s.gam), Math.cos(s.gam), 0), bk = V(-Math.cos(s.gam), -Math.sin(s.gam), 0), q = 0.5 * rhoAt(s.pos[1]) * s.V * s.V * s.P.S / (s.P.m * G0), l = clOf(s.a / DEG) * q * W, d = cdOf(s.a / DEG, clOf(s.a / DEG)) * q * W, o = V(0, 1.2, 0);
  aLift.set(o, up, clamp(l, 0.3, 20)); aDrag.set(o, bk, clamp(d, 0.3, 20)); aWgt.set(V(0, -1.4, 0), V(0, -1, 0), W); TIP.lift.copy(o).addScaledVector(up, clamp(l, 0.3, 20) + 0.6); TIP.drag.copy(o).addScaledVector(bk, clamp(d, 0.3, 20) + 0.6); TIP.wgt.set(0, -W - 3.4, 0);
}

/* ---------- Wollfäden auf dem Höhenleitwerk: ruhig in der Strömung, wild im Nachlauf ---------- */
const TUFT = (() => {
  const g = new T.CylinderGeometry(0.02, 0.012, 0.55, 5); g.translate(0, 0.275, 0); const NZ = 9, U = [0.14, 0.4, 0.66], n = NZ * U.length * 2, m = new T.InstancedMesh(g, new T.MeshBasicMaterial({ color: '#ffffff' }), n); m.frustumCulled = false; m.visible = false; m.setColorAt(0, new T.Color('#fff')); scene.add(m);
  const M4 = new T.Matrix4(), q = new T.Quaternion(), p = V(0, 0, 0), d = V(0, 0, 0), y = V(0, 1, 0), one = V(1, 1, 1), c = new T.Color();
  return { show(v) { m.visible = v; }, draw(s, now) {
    const A = plane(s.pl), P = A.geo, t = S.play && !calmMotion.matches ? now / 1000 : 0, w = s.wk, bw = -s.a; if (m.parent !== A.G) A.G.add(m); let k = 0;
    for (const sg of [-1, 1]) for (let i = 0; i < NZ; i++) for (const u of U) { const st = P.hs * (0.1 + 0.84 * i / (NZ - 1)), r = Math.abs(Math.sin(k * 12.9898) * 43758.5) % 1, hx = P.hx(st) + u * P.hc(st), hy = P.hy(st) + 0.06 * P.hc(st) + 0.03; p.copy(A.at(hx, hy, sg * st)); const a = Math.sin(t * (7 + 5 * r) + r * 40), b = Math.sin(t * (10 - 4 * r) + r * 17);
      if (w > 0.25) d.set(-0.5 - 0.9 * a * w, 0.35 + 0.5 * b * w, 0.9 * Math.sin(t * 6 + r * 30) * w); else d.set(-Math.cos(bw * 0.5), 0.05 - 0.3 * Math.sin(bw * 0.5), 0.05 * a); q.setFromUnitVectors(y, d.normalize()); m.setMatrixAt(k, M4.compose(p, q, one)); m.setColorAt(k, c.copy(lin(w > 0.5 ? '#ff2b3a' : w > 0.25 ? '#ff9f1c' : '#0f9d58'))); k++; } m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } };
})();

/* ---------- Bremsschirm am Heck: Bänderschirm mit Lücken, Fangleinen und Seil ---------- */
const CHUTE = (() => {
  const G = group(WIND), R = 2.6, can = group(G), line = tubes(2.2); G.add(line); G.visible = false; const stripe = [mStd('#ff6a13', { side: T.DoubleSide, roughness: 0.85, metalness: 0 }), mStd('#f7f8fa', { side: T.DoubleSide, roughness: 0.85, metalness: 0 })];
  // Ringe des Schirms: gewölbte Bänder, Öffnung nach vorn (+x)
  for (let i = 0; i < 6; i++) { const a0 = (0.12 + i * 0.145) * Math.PI / 2 * 1.02, a1 = a0 + 0.118 * Math.PI / 2; const pts = [...Array(5)].map((_, k) => { const a = lerp(a0, a1, k / 4); return new T.Vector2(Math.sin(a) * R, Math.cos(a) * R * 0.72); }); const g = new T.LatheGeometry(pts, 40); g.rotateZ(Math.PI / 2); mesh(g, stripe[i % 2], can); }
  const rim = [...Array(16)].map((_, i) => { const t = i / 16 * TAU; return [Math.sin(TAU / 4 * 0.98) * R * Math.cos(t), Math.sin(TAU / 4 * 0.98) * R * Math.sin(t)]; }); let fall = 0;
  return { G, reset() { fall = 0; }, draw(s, on, dt) {
    const st = s.chute, k = st === 1 ? clamp(s.ch, 0, 1) : 1; if (st === 2) fall += dt * (S.play ? S.slow : 0); else fall = 0; G.visible = on && st > 0 && fall < 2.2; if (!G.visible) return; const P = GEO[s.pl], e = inW(P, s.a, P.end[0], P.end[1]), D = 17, d = 4 + (D - 4) * Math.min(1, (s.t - s.chT) / 0.7) + fall * 30, x = e[0] - d, y = e[1] + fall * 4, w = 0.25 + 0.75 * k; can.position.set(x, y, 0); can.scale.set(1.2 - 0.2 * k, w, w);
    const L = rim.map(([a, b]) => ({ p: [V(x, y + a * w, b * w), V(x + 6, y, 0)], c: '#ffffff', a: 0.9 })); if (st === 1) L.push({ p: [V(x + 6, y, 0), V(e[0], e[1], 0)], c: '#ffd43b', a: 1 }); tubeGeo(L, line.geometry); TIP.chute.copy(wv(V(x, y + 3.2 * w, 0))); } };
})();

/* ---------- Wegansicht: ganzer Flug von der Seite mit Geisterbildern ---------- */
const GHOST_N = 44, GHOST = { T: null, L: null };
function makeGhost(pl) {
  if (GHOST[pl]) return; const A = plane(pl), P = [], N = [], v = V(0, 0, 0), n3 = new T.Matrix3(), vis = A.G.visible; A.G.position.set(0, 0, 0); A.G.quaternion.identity(); A.G.updateMatrixWorld(true);
  for (const id of ['rumpf', 'radom', 'verkleidung', 'fluegel', 'sharklet', 'klappen', 'vorfluegel', 'querruder', 'hoehenleitwerk', 'hoehenruder', 'seitenleitwerk', 'seitenruder', 'gondel', 'pylone']) {
    const c = A.B.byId[id]; if (!c) continue; c.g.traverse(o => { if (!o.isMesh || o.isInstancedMesh || !o.geometry.attributes.normal) return; const ms = Array.isArray(o.material) ? o.material[0] : o.material; if (ms.transparent && ms.map) return; const g = o.geometry, p = g.attributes.position, q = g.attributes.normal, ix = g.index, cnt = ix ? ix.count : p.count; n3.getNormalMatrix(o.matrixWorld);
      for (let i = 0; i < cnt; i++) { const k = ix ? ix.getX(i) : i; v.fromBufferAttribute(p, k).applyMatrix4(o.matrixWorld); P.push(v.x, v.y, v.z); v.fromBufferAttribute(q, k).applyMatrix3(n3).normalize(); N.push(v.x, v.y, v.z); } });
  }
  A.G.visible = vis; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); const m = GHOST[pl] = new T.InstancedMesh(g, new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, metalness: 0.05, side: T.DoubleSide }), GHOST_N); m.frustumCulled = false; m.count = 0; m.setColorAt(0, new T.Color('#fff')); PATH.G.add(m);
}
const PATH = (() => {
  const G = group(scene), rib = tubes(4.6), aux = tubes(1.8); G.add(rib, aux); G.visible = false; const c = V(0, 3000, 0), box = { x0: 0, x1: 1, y0: 0, y1: 1 }, m4 = new T.Matrix4(), q = new T.Quaternion(), sc = V(1, 1, 1), col = new T.Color(), start = V(0, 0, 0), low = V(0, 0, 0), end = [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)]; let t0 = -1e9, dist = 2500;
  // Erst ab kurz vor dem Abriss zeigen: der lange Anflug davor sagt nichts und machte die Bahn klein
  const from = i => { const L = LOGS[i], H = SIMS[i].hist; if (!L || !L.ev) return 0; let k = 0; while (k < H.length - 2 && H[k].t < L.ev - 8) k++; return k; };
  function bounds(dt) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const x00 = SIMS.map((s, i) => s.hist[from(i)].p[0]); SIMS.forEach((s, i) => { s.off = x00[i]; const add = p => { x0 = Math.min(x0, p[0] - s.off); x1 = Math.max(x1, p[0] - s.off); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }; for (let k = from(i); k < s.hist.length; k++) add(s.hist[k].p); add(s.pos); }); Object.assign(box, { x0, x1, y0, y1 });
    const k = dt ? 1 - Math.exp(-dt / 0.5) : 1, th = Math.tan(camera.fov * DEG / 2), w = Math.max(x1 - x0, 1100), h = Math.max(y1 - y0, 420), d = Math.max(w * (isPhone() ? 0.68 : SIMS.length === 1 ? 1.12 : 0.74) / (th * camera.aspect), h * (isPhone() ? 0.95 : 0.8) / th) * 1.12; c.x += ((x0 + x1) / 2 - c.x) * k; c.y += ((y0 + y1) / 2 - c.y) * k; const d1 = dist; dist += (d - dist) * k; return dist / d1;
  }
  return { G, c, start, low, end, bounds, get dist() { return dist; }, show(v) { if (v) SIMS.forEach(s => makeGhost(s.pl)); G.visible = v; }, dirty() { t0 = -1e9; }, draw(now) {
    G.position.set(-c.x, -c.y, 0); if (now - t0 < 180 && now >= t0) return; t0 = now; const one = SIMS.length === 1, L = [], A = [], n = { T: 0, L: 0 }, W = dist * Math.tan(camera.fov * DEG / 2) * 2 * camera.aspect * (isPhone() ? 0.1 : 0.062);
    const put = (pl, p, th, cc) => { makeGhost(pl); if (n[pl] >= GHOST_N) return; const k = W / 36.5 * (pl === 'L' ? 0.85 : 1); m4.compose(V(...p), quatOf(th, q), sc.setScalar(k)); GHOST[pl].setMatrixAt(n[pl], m4); GHOST[pl].setColorAt(n[pl], col.copy(lin(cc))); n[pl]++; };
    SIMS.forEach((s, i) => { const f = from(i), H = s.hist.slice(f), sh = p => [p[0] - (s.off || 0), p[1], 0]; if (H.length < 2) return; let run = [], cc = ''; H.forEach(h => { const cj = one ? stateCol(h) : TCOL[i], p = V(...sh(h.p)); if (cj !== cc && run.length) { run.push(p); L.push({ p: run, c: cc, a: 0.95 }); run = []; } cc = cj; run.push(p); }); run.push(V(...sh(s.pos))); if (run.length > 1) L.push({ p: run, c: cc, a: 0.95 });
      // Geister in gleichen Abständen auf dem Weg
      const gap = W * 1.15; let lp = null; const e = V(...sh(s.pos)); H.forEach(h => { const p = V(...sh(h.p)); if ((!lp || p.distanceTo(lp) > gap) && p.distanceTo(e) > gap * 0.8) { put(s.pl, sh(h.p), h.th * DEG, one ? stateCol(h) : TCOL[i]); lp = p; } }); put(s.pl, sh(s.pos), s.th, one ? stateCol(H[H.length - 1]) : TCOL[i]); end[i].copy(e).sub(c).add(V(0, W * 0.28, 0)); end[i].z = 0; });
    const a = SIMS[0].hist[from(0)].p; let lo = null; SIMS[0].hist.forEach(h => { if (!lo || h.p[1] < lo) lo = h.p[1]; }); A.push({ p: seg(V(box.x0 - 60, a[1], 0), V(box.x1 + 60, a[1], 0), 20), c: '#ffffff', a: 0.75, dash: 46 }); if (one && a[1] - lo > 40) A.push({ p: seg(V(box.x0 - 60, lo, 0), V(box.x1 + 60, lo, 0), 20), c: '#ffd43b', a: 0.9, dash: 46 });
    start.set(box.x0 - c.x, a[1] - c.y, 0); low.set(box.x0 + (box.x1 - box.x0) * 0.2 - c.x, lo - c.y, 0); for (const k in GHOST) if (GHOST[k]) { GHOST[k].count = n[k]; GHOST[k].instanceMatrix.needsUpdate = true; GHOST[k].instanceColor.needsUpdate = true; } tubeGeo(L, rib.geometry); tubeGeo(A, aux.geometry);
  } };
})();
