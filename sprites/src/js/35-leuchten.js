// Leuchterscheinungen über der Wolke. Kanäle (Streamer, Leader) sind Bänder, die zur Kamera zeigen und nach ihrer Ankunftszeit aufleuchten.
// Diffuses Leuchten sind weiche Verteilungen, deren Summe entlang des Sehstrahls gerechnet wird. Die Elve ist der Schnitt der Funkwelle (Lichtgeschwindigkeit) mit der Schicht bei 87 bis 97 km.
const BU = { uT: { value: 0 }, uPh: { value: 0 }, uTau: { value: 14 }, uI: { value: 1 }, uPx: { value: 0.001 }, uMode: { value: 0 }, uHold: { value: 0 }, uEnd: { value: 0 } };
const ADD = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, side: T.DoubleSide };
// dat = (Seite, Ankunft ms, Breite km, Helligkeit); uMode: 0 Sprite, 1 blauer Jet, 2 Riesenjet, 3 Blitz
const BANDM = new T.ShaderMaterial(Object.assign({ uniforms: BU, vertexShader: `attribute vec3 tan; attribute vec4 dat; uniform float uPx; varying vec4 vD; varying float vY, vK, vS;
void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vec3 tv = mat3(modelViewMatrix) * tan, pr = cross(tv, mv.xyz); float l = length(pr); pr = l > 1e-6 ? pr / l : vec3(0.0); float w0 = dat.z * 3.4, w = max(w0, 2.4 * uPx * -mv.z); vK = min(1.0, pow(w0 / w, 0.75)); mv.xyz += pr * dat.x * w; vD = dat; vY = position.y; vS = position.x * 1.7 + position.z * 2.3; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `uniform float uT, uPh, uTau, uI, uHold, uEnd; uniform int uMode; varying vec4 vD; varying float vY, vK, vS;
void main(){ float x = abs(vD.x), a = uT - vD.y, k; if (uPh > 0.5) k = 0.62; else { if (a < 0.0) discard; k = uHold > 0.0 ? (0.75 + 1.2 * exp(-a / uHold)) * exp(-max(uT - uEnd, 0.0) / uTau) : 1.5 * exp(-a / 1.6) + 0.95 * exp(-a / uTau); if (uMode == 0) k *= smoothstep(0.0, 0.05 + 0.9 * vD.z, a); }
  if (uMode > 0 && uMode < 3) k *= smoothstep(15.7, 17.6, vY) * 0.8 + 0.2; float core = exp(-pow(x / 0.20, 2.0)), hal = pow(1.0 - x, 2.4) * 0.34; vec3 c, h;
  if (uMode == 0) { float u = smoothstep(43.0, 58.0, vY); c = mix(vec3(0.46, 0.38, 1.0), vec3(1.0, 0.17, 0.20), u); h = mix(vec3(0.30, 0.24, 0.95), vec3(1.0, 0.07, 0.10), u); if (vY < 62.0) core *= 0.72 + 0.5 * pow(0.5 + 0.5 * sin(vY * 3.1 + vS), 4.0); }
  else if (uMode == 1) { c = vec3(0.42, 0.62, 1.0); h = vec3(0.10, 0.24, 1.0); }
  else if (uMode == 2) { float u = smoothstep(42.0, 68.0, vY); c = mix(vec3(0.55, 0.72, 1.0), vec3(1.0, 0.26, 0.34), u); h = mix(vec3(0.14, 0.28, 1.0), vec3(0.95, 0.08, 0.18), u); }
  else { c = vec3(0.92, 0.95, 1.0); h = vec3(0.55, 0.65, 1.0); }
  gl_FragColor = vec4((mix(c, vec3(1.0, 0.82, 0.78), core * 0.20 * vD.w) * core + h * hal) * vD.w * k * uI * vK, 0.0); }` }, ADD));
function bandGeo(L, g) {      // L: [{ p: [Vektor], t: [ms], w: [km], b: [Helligkeit] }]
  let n = 0, m = 0; for (const l of L) { n += l.p.length * 2; m += (l.p.length - 1) * 6; } const P = new Float32Array(n * 3), N = new Float32Array(n * 3), Q = new Float32Array(n * 4), I = new Uint32Array(m); let v = 0, k = 0;
  for (const l of L) l.p.forEach((p, i) => { const a = l.p[Math.max(0, i - 1)], c = l.p[Math.min(l.p.length - 1, i + 1)]; for (const s of [-1, 1]) { P.set([p.x, p.y, p.z], v * 3); N.set([c.x - a.x, c.y - a.y, c.z - a.z], v * 3); Q.set([s, l.t[i], l.w[i], l.b[i]], v * 4); v++; } if (i) { const j = v - 4; I.set([j, j + 1, j + 2, j + 1, j + 3, j + 2], k); k += 6; } });
  if (g) g.dispose(); else g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('tan', new T.BufferAttribute(N, 3)); g.setAttribute('dat', new T.BufferAttribute(Q, 4)); g.setIndex(new T.BufferAttribute(I, 1)); return g;
}
const BANDS = new T.Mesh(new T.BufferGeometry(), BANDM); BANDS.frustumCulled = false; ortT.add(BANDS);
const cgM = BANDM.clone(); cgM.uniforms = Object.assign({}, BU, { uMode: { value: 3 }, uI: { value: 0 }, uPh: { value: 1 } }); const BOLT = new T.Mesh(new T.BufferGeometry(), cgM); BOLT.frustumCulled = false; ortT.add(BOLT);

/* ---------- Formen ---------- */
// Ein Zug: Weg f(u) → [x, y, z] mit kleinem Zittern, Zeit aus der Höhe
function zug(r, f, n, amp, tf, w0, w1, b0, b1, o) { const p = [], t = [], w = [], b = [], q = [r() * TAU, r() * TAU, r() * TAU, r() * TAU]; for (let i = 0; i <= n; i++) { const u = i / n, a = f(u), z = amp * Math.min(1, u * 3); p.push(V(a[0] + z * (Math.sin(u * 9 + q[0]) + 0.5 * Math.sin(u * 23 + q[1])) * 0.6, a[1], a[2] + z * (Math.sin(u * 8 + q[2]) + 0.5 * Math.sin(u * 21 + q[3])) * 0.6)); t.push(tf(a[1], u)); w.push(lerp(w0, w1, u)); b.push((i ? 1 : 0) * lerp(b0, b1, Math.pow(u, 1.3)) * (o && o.fade ? 1 - smooth(u, 0.55, 1) : 1)); } return { p, t, w, b }; }
// Ein Sprite: k = 'jelly' (breite Glocke), 'carrot' (Rübe) oder 'column' (Säule); cx, cz Ort, s Grösse, t0 Beginn
function sprite(L, G, r, k, cx, cz, s, t0) {
  const Y = SP.Y0 + (r() - 0.5) * 3, dn = k === 'jelly' ? 40 : k === 'carrot' ? 20 : 5, up = k === 'jelly' ? 38 : k === 'carrot' ? 20 : 4, br = k === 'jelly' ? 10.5 : k === 'carrot' ? 2.2 : 0.9, td = y => t0 + Math.max(0, Y - y) / SP.V0.down, tu = y => t0 + 1.4 + Math.max(0, y - 69) / SP.V0.up;
  for (let i = 0; i < dn; i++) {
    const a = r() * TAU, q = Math.sqrt(r()), r0 = br * s * q, r1 = r0 * (1.25 + 0.5 * r()) + (k === 'column' ? 0.3 : 1.6 * s * r()), y1 = lerp(62, k === 'jelly' ? 42 : 47, Math.pow(1 - q * 0.75, 0.7) * (0.55 + 0.45 * r())), hell = lerp(1, 0.55, q) * (0.6 + 0.4 * r()), y0 = Y - (k === 'jelly' ? 6 * q * q : 1.5 * q) * (0.6 + 0.4 * r());
    const tj = 1.6 * r(), tz = y => td(y) + tj, f = u => { const rr = k === 'jelly' ? r0 * (0.55 + 0.75 * Math.pow(u, 0.42)) + (r1 - r0) * 0.35 * u * u : lerp(r0 * 0.75, r1, Math.pow(u, 1.2)); return [cx + Math.cos(a) * rr, lerp(y0, y1, u), cz + Math.sin(a) * rr]; }; L.push(zug(r, f, 26, 0.35, tz, 0.24 * s, 0.07, 0.85 * hell, 0.30 * hell));
    if (k !== 'column') for (let j = 0; j < 2; j++) { const u0 = 0.3 + 0.4 * r(), S0 = f(u0), a2 = a + (r() - 0.5) * 1.8, len = 5 + 8 * r(), sp = 0.22 + 0.2 * r(); L.push(zug(r, u => [S0[0] + Math.cos(a2) * len * sp * u, S0[1] - len * u, S0[2] + Math.sin(a2) * len * sp * u], 12, 0.2, tz, 0.14, 0.07, 0.5 * hell, 0.12)); }
  }
  for (let i = 0; i < up; i++) { const a = r() * TAU, q = Math.sqrt(r()), y0 = lerp(67, 74, r()), y1 = lerp(81, 89, 1 - q * 0.8 * r()), r0 = br * s * q * 0.8, sp = k === 'column' ? 0.7 : (2 + 7.5 * q) * s; L.push(zug(r, u => { const rr = r0 + sp * Math.pow(u, 1.6); return [cx + Math.cos(a) * rr, lerp(y0, y1, u), cz + Math.sin(a) * rr]; }, 16, 0.3, tu, 0.36 * s, 1.9 * s, 0.27, 0.09, { fade: true })); }
  if (k === 'column') for (let i = 0; i < 2; i++) L.push(zug(r, u => [cx + (r() - 0.5) * 0.1, lerp(Y, 63, u), cz], 16, 0.1, td, 0.42 * s, 0.2, 1.1, 0.5));
  const g = k === 'jelly' ? 1 : k === 'carrot' ? 0.75 : 0.42; G.push({ c: [cx, 81, cz], s: [br * s + 7.5 * s * g, 5.4, br * s + 7.5 * s * g], a: 0.62 * g, t: t0 + 1.5 }, { c: [cx, 72.5, cz], s: [br * s * 0.95 + 1.3, 5.6, br * s * 0.95 + 1.3], a: 0.60 * g, t: t0 + 0.3 }); if (k === 'jelly') G.push({ c: [cx, 62, cz], s: [br * 0.9, 9, br * 0.9], a: 0.16, t: t0 + 1.2 });
}
const WO = { sprite: [-18, 0], jet: [0, 0] };                                                              // Mitte der Sprites (über dem Schirm, neben den Türmen)
const FORM = {
  sprite() { const L = [], G = [], r = rng(77), [x, z] = WO.sprite; sprite(L, G, r, 'jelly', x, z, 1, 4); sprite(L, G, r, 'carrot', x + 21, z - 9, 0.9, 5.5); sprite(L, G, r, 'carrot', x - 22, z + 7, 0.8, 7.5); sprite(L, G, r, 'column', x + 32, z + 12, 1, 9); sprite(L, G, r, 'column', x - 32, z - 14, 1, 11); sprite(L, G, r, 'column', x - 12, z - 24, 0.9, 12); return { L, G, mode: 0, tau: 15, hold: 0, end: 0 }; },
  halo() { return { L: [], G: [], mode: 0, tau: 3, hold: 0, end: 0 }; }, elve() { return { L: [], G: [], mode: 0, tau: 1, hold: 0, end: 0 }; }, none() { return { L: [], G: [], mode: 0, tau: 1, hold: 0, end: 0 }; },
  jet() { const L = [], r = rng(31); for (let i = 0; i < 40; i++) { const a = r() * TAU, q = Math.sqrt(r()), y1 = lerp(46, 30, Math.pow(q, 1.4) * (0.5 + 0.5 * r())), rr = 0.5 * q, kk = 0.135 * q; L.push(zug(r, u => { const y = lerp(15.8, y1, u), R0 = rr + (y - 16) * kk; return [Math.cos(a) * R0, y, Math.sin(a) * R0]; }, 26, 0.10, SP.jetT, 0.20, 0.42, 0.50 - 0.2 * q, 0.05)); }
    return { L, G: [{ c: [0, 20, 0], s: [0.9, 3.6, 0.9], a: 0.55, blau: 1, t: 25 }, { c: [0, 27, 0], s: [1.7, 6, 1.7], a: 0.55, blau: 1, t: 110 }, { c: [0, 36, 0], s: [2.7, 6, 2.7], a: 0.28, blau: 1, t: 195 }], mode: 1, tau: 45, hold: 40, end: 290 }; },
  starter() { const L = [], r = rng(12); for (let i = 0; i < 16; i++) { const a = r() * TAU, q = Math.sqrt(r()), y1 = lerp(21.2, 18.4, q * r()), kk = 0.17 * q; L.push(zug(r, u => { const y = lerp(15.8, y1, u), R0 = 0.25 * q + (y - 16) * kk; return [Math.cos(a) * R0, y, Math.sin(a) * R0]; }, 16, 0.05, y => SP.jetT(y) * 1.2, 0.12, 0.13, 0.70 - 0.3 * q, 0.08)); } return { L, G: [{ c: [0, 17.8, 0], s: [0.42, 1.7, 0.42], a: 1.2, blau: 1, t: 12 }], mode: 1, tau: 30, hold: 25, end: 70 }; },
  gjet() { const L = [], r = rng(58), hs = [16, 19, 22, 26, 30, 34], st = hs.map((y, i) => V(i ? (r() - 0.5) * 1.6 : 0, y, i ? (r() - 0.5) * 1.6 : 0)), at = y => { let i = 0; while (i < hs.length - 2 && y > hs[i + 1]) i++; const u = clamp((y - hs[i]) / (hs[i + 1] - hs[i]), 0, 1); return [lerp(st[i].x, st[i + 1].x, u), lerp(st[i].z, st[i + 1].z, u)]; };
    for (let i = 0; i < 3; i++) L.push(zug(r, u => { const y = lerp(15.8, 35, u), q = at(y); return [q[0], y, q[1]]; }, 40, 0.16, SP.gjT, 0.34, 0.24, 1.5, 0.9));
    const ast = (P, a, y1, sp, w0, w1, b0, b1, n) => { const f = u => [P[0] + Math.cos(a) * sp * Math.pow(u, 1.25), lerp(P[1], y1, u), P[2] + Math.sin(a) * sp * Math.pow(u, 1.25)], j = 9 * r(); L.push(zug(r, f, n, 0.55, y => SP.gjT(y) + j, w0, w1, b0, b1, { fade: b1 < 0.2 })); return f; };
    for (let i = 0; i < 16; i++) { const y = 19 + 15 * r(), q = at(y); ast([q[0], y, q[1]], r() * TAU, y + 4 + 7 * r(), 1.5 + 2.5 * r(), 0.12, 0.05, 0.5, 0.05, 14); }                       // kurze Zweige am Stamm
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + r() * 0.7, y = 31 + 4 * r(), q = at(y), y1 = 60 + 9 * r(), f = ast([q[0], y, q[1]], a, y1, 4 + 6 * r(), 0.24, 0.20, 0.85, 0.42, 30);   // Äste, die sich oben verzweigen
      for (let j = 0; j < 11; j++) { const u = 0.35 + 0.63 * r(), o = r(), P = f(u); ast(P, a + (r() - 0.5) * 2.6, lerp(74, 88, r()), 3 + 11 * o, 0.16, 1.3, 0.42, 0.10, 20); } }
    return { L, G: [{ c: [0, 24, 0], s: [1.0, 7, 1.0], a: 0.9, blau: 1, t: 120 }, { c: [0, 40, 0], s: [3.4, 9, 3.4], a: 0.35, blau: 1, t: 250 }, { c: [0, 77, 0], s: [15, 8, 15], a: 0.62, t: 290 }, { c: [0, 62, 0], s: [8, 9, 8], a: 0.22, t: 285 }], mode: 2, tau: 80, hold: 60, end: 430 }; },
};
/* ---------- Leuchten: Summe weicher Verteilungen, Halo und Elve ---------- */
const NG = 12, GL = { uGc: { value: [...Array(NG)].map(() => new T.Vector4()) }, uGs: { value: [...Array(NG)].map(() => new T.Vector4(1, 1, 1, 0)) }, uE: { value: new T.Vector4(0, 0, 0, 0) } };
const GLOW = new T.ShaderMaterial(Object.assign({ uniforms: Object.assign(GL, GU), vertexShader: FULL_VS, depthTest: false, fragmentShader: STRAHL + `
uniform vec4 uGc[${NG}], uGs[${NG}], uE;
// Helligkeit der Elve an einem Ort: Front der Funkwelle (uE.x ms), Strahlung eines senkrechten Blitzes (über ihm dunkel)
float elve(vec3 p){ vec3 q = p + vec3(0.0, R, 0.0); float l = length(q.xz - uE.zw), h = length(q) - R - 5.0, d = sqrt(l * l + h * h), s = l / d, a = s * s * pow(95.0 / d, 1.15), x = 300.0 * uE.x - d; return a * (uE.y > 1.5 ? 0.30 : (x > 0.0 ? exp(-x / 26.0) : exp(-x * x / 60.0))) * exp(-pow((h - 87.0) / 3.6, 2.0)); }
void main(){ vec3 ro, rd; strahl(ro, rd); float b = radial(ro, rd), t = boden(b), tE = t > 0.0 ? t : 1e6; vec3 c = vec3(0.0);
  for (int i = 0; i < ${NG}; i++) { float am = uGc[i].w; if (am < 0.002) continue; vec3 s = uGs[i].xyz, o = (ro - uGc[i].xyz) / s, d = rd / s; float A = dot(d, d), B = dot(o, d), C = dot(o, o), tm = -B / A; if (tm > tE) continue; float g = am * exp(-max(C - B * B / A, 0.0)) * smoothstep(-0.8, 0.8, tm * sqrt(A)); c += mix(vec3(1.0, 0.10, 0.12), vec3(0.16, 0.30, 1.0), uGs[i].w) * g; }
  if (uE.y > 0.5) { float cO = uC - 97.0 * (2.0 * R + 97.0), cI = uC - 87.0 * (2.0 * R + 87.0), dO = b * b - cO, dI = b * b - cI; if (dO > 0.0) { float o0 = max(-b - sqrt(dO), 0.0), o1 = min(-b + sqrt(dO), tE), i0 = o1, i1 = o1; if (dI > 0.0) { i0 = clamp(-b - sqrt(dI), o0, o1); i1 = clamp(-b + sqrt(dI), o0, o1); } float s = 0.0, j = h13(vec3(gl_FragCoord.xy, 5.0));
      for (int k = 0; k < 2; k++) { float a0 = k == 0 ? o0 : i1, a1 = k == 0 ? i0 : o1, dt = (a1 - a0) / 14.0; if (dt > 0.001) for (int i = 0; i < 14; i++) s += elve(ro + rd * (a0 + (float(i) + j) * dt)) * dt; } float v = 1.0 - exp(-s * 0.052); c += vec3(1.0, 0.13, 0.24) * v; } }
  if (max(c.r, c.b) < 0.003) discard; gl_FragColor = vec4(c + (h13(vec3(gl_FragCoord.xy, 9.0)) - 0.5) / 255.0, 0.0); }` }, ADD));
const GLM = new T.Mesh(QUAD, GLOW); GLM.frustumCulled = false; GLM.renderOrder = -1; tleS.add(GLM);

/* ---------- Ablauf ---------- */
let FO = null, foK = '';
const boltAt = V(WO.sprite[0], 0, WO.sprite[1]);
function neuerBlitz(seed) { const r = rng(seed), L = [], ast = (x, y, z, y1, b, k) => { const p = [], t = [], w = [], bb = []; while (y > y1) { p.push(V(x, y + kr(x, z), z)); t.push(0); w.push(0.05 + 0.05 * k); bb.push(b); if (k && r() < 0.16) ast(x, y, z, Math.max(0.3, y - 1.5 - 2 * r()), b * 0.4, 0); y -= 0.22 + 0.1 * r(); x += (r() - 0.5) * (k ? 0.42 : 0.8); z += (r() - 0.5) * 0.42; } if (k) { p.push(V(x, kr(x, z) + 0.02, z)); t.push(0); w.push(0.1); bb.push(b); } if (p.length > 1) L.push({ p, t, w, b: bb }); }; ast(boltAt.x, 5.2, boltAt.z, 0.1, 1, 1); bandGeo(L, BOLT.geometry); }
neuerBlitz(19);
const IC = { n: 1, k: 0, p: V(0, 0, 0) };                                                                  // ruhiges Wetterleuchten zwischen den Ereignissen
function leuchten(dt) {
  const ev = evNow(), st = stormOf(), t = S.t, ph = S.sp === 'photo' ? 1 : 0; if (foK !== ev) { foK = ev; FO = FORM[ev](); bandGeo(FO.L, BANDS.geometry); } BANDS.visible = FO.L.length > 0;
  BU.uT.value = t; BU.uPh.value = ph; BU.uTau.value = FO.tau; BU.uMode.value = FO.mode; BU.uHold.value = FO.hold; BU.uEnd.value = FO.end; const sky = S.mode === 'spot' ? SP.SKY[S.sky].b : 1, bl = BU.uI.value = (S.mode === 'spot' ? 1.0 : 1) / Math.pow(sky, 0.85);
  let i = 0; const put = (c, s, a, blau) => { if (i < NG) { GL.uGc.value[i].set(c[0], c[1], c[2], a * bl); GL.uGs.value[i++].set(s[0], s[1], s[2], blau || 0); } };
  if (ev === 'halo' || ev === 'sprite') { const a = t - 0.9, k = ph ? (ev === 'halo' ? 0.5 : 0.10) : a < 0 ? 0 : smooth(a, 0, 0.5) * Math.exp(-Math.max(0, a - 0.5) / 1.8), y = 81 - 4.5 * smooth(t, 1, 4); put([boltAt.x, y, boltAt.z], [36, 3.6, 36], k * (ev === 'halo' ? 0.62 : 0.42)); }
  for (const g of FO.G) { const a = t - g.t; put(g.c, g.s, ph ? g.a * 0.6 : a < 0 ? 0 : FO.hold ? g.a * smooth(a, 0, 30) * Math.exp(-Math.max(0, t - FO.end) / FO.tau) : g.a * smooth(a, 0, 1.5) * (0.35 * Math.exp(-a / 3) + 0.8 * Math.exp(-a / (FO.tau * 0.8))), g.blau); }
  while (i < NG) GL.uGc.value[i++].w = 0; GL.uE.value.set(t, ev === 'elve' ? ph ? 2 : 1 : 0, boltAt.x, boltAt.z);
  // Blitz: Hauptschlag und Dauerstrom in der Schichtwolke, bei Jets Flackern oben im Turm
  const F = CU.uFl.value, Q = CU.uFs.value, cg = st === 'mcs' && S.mode !== 'none', live = !S.hold && !ph, a = cg ? live ? ev === 'elve' ? 1.3 * Math.exp(-t / 0.5) + 0.25 : (1.2 * Math.exp(-t / 1.4) + 1.0 * Math.exp(-t / 26)) * clamp(S.mode === 'trigger' ? Math.sqrt(S.M / 1200) : 1, 0.25, 1.25) : ph ? 0.55 : 0 : 0;
  F[0].set(boltAt.x, 6.3, boltAt.z, a * 0.95); Q[0].set(44, 8, 34); F[1].set(boltAt.x, 3.5, boltAt.z, a * 1.0); Q[1].set(9, 6, 9);
  const j = !cg ? live ? 0.8 * smooth(t, 0, 10) * Math.exp(-Math.max(0, t - FO.end) / 60) * (0.75 + 0.25 * Math.sin(t * 0.33)) : ph ? 0.6 : 0 : 0; if (!cg) { F[0].set(0, 15.2, 0, j); Q[0].set(5, 4, 5); F[1].w = 0; }
  IC.n -= dt; IC.k = Math.max(0, IC.k - dt); if (IC.n < 0) { IC.n = 0.9 + 2.6 * Math.random(); IC.k = 0.34; if (st === 'mcs') { const z = (Math.random() * 2 - 1) * 52; IC.p.set(58 - 34 * (z / 66) ** 2, 4 + 6 * Math.random(), z); } else IC.p.set((Math.random() - 0.5) * 8, 4 + 6 * Math.random(), (Math.random() - 0.5) * 8); } const q = IC.k > 0.24 ? 1 : IC.k > 0.17 ? 0.15 : IC.k > 0 ? 0.6 : 0; F[2].set(IC.p.x, IC.p.y, IC.p.z, window.TLE_STOP ? 0 : q * 0.42); Q[2].set(9, 7, 9);
  cgM.uniforms.uI.value = Math.min(1.6, a * 1.6); BOLT.visible = a > 0.05; GU.uLitE.value.set(cg ? boltAt.x : 0, 0, cg ? -boltAt.z : 0, cg ? a * 0.5 : j * 0.1); FLASH.v = a + j * 0.3; CU.uKind.value = st === 'mcs' ? 0 : 1;
}
const FLASH = { v: 0 };
