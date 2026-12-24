// Vorderkantenwirbel sichtbar gemacht: Rauchfäden aus der gerechneten Strömung, Lichtschnitt quer zum Flügel, Saugdruck als Farbe und als Berge,
// Wasserdampf im Wirbelkern als echtes Volumen. Alles im System des Flügels: (x nach hinten, y rechts, z oben) → Bild (−x, z, y).

/* ---------- Rauchfäden: N Bänder mit je M Punkten, Puffer werden wiederverwendet; geplatzter Wirbel wirbelt im Schattierer ---------- */
function makeLines(parent, N, M, w) {
  const nv = N * M * 2, P = new Float32Array(nv * 3), Dd = new Float32Array(nv * 3), U1 = new Float32Array(nv * 4), C1 = new Float32Array(nv * 4), I = new Uint32Array(N * (M - 1) * 6); let k = 0;
  for (let i = 0; i < N; i++) for (let j = 0; j < M - 1; j++) { const o = (i * M + j) * 2; I.set([o, o + 1, o + 2, o + 1, o + 3, o + 2], k); k += 6; }
  const g = new T.BufferGeometry(), at = (n, a, s) => { const b = new T.BufferAttribute(a, s); b.setUsage(T.DynamicDrawUsage); g.setAttribute(n, b); }; at('position', P, 3); at('aD', Dd, 3); at('aU', U1, 4); at('aC', C1, 4); g.setIndex(new T.BufferAttribute(I, 1));
  const U = { uT: FL.t, uW: { value: w }, uPx: FL.px, uL: { value: 1 }, uV: { value: 1 }, uAmp: { value: 0.05 }, uOp: { value: 1 } };
  const m = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false,
    vertexShader: `attribute vec3 aD; attribute vec4 aU; attribute vec4 aC; uniform float uT, uW, uPx, uAmp, uL, uV; varying vec4 vU; varying vec4 vC;
void main(){ vU = aU; vC = aC; float b = aC.w, s = aU.z * 40.0, q = aU.y / uL * 5.0 - uT * uV * 5.0; vec3 j = uAmp * b * vec3(sin(q * 1.1 + s) * 0.7, sin(q * 1.6 + s * 1.7) + 0.6 * sin(q * 3.1 + s * 3.0), sin(q * 1.35 + s * 2.3) + 0.6 * sin(q * 2.7 + s));
  vec4 p = modelViewMatrix * vec4(position + j, 1.0); vec3 d = mat3(modelViewMatrix) * aD, n = cross(d, p.xyz); float l = length(n); n = l > 1e-9 ? n / l : vec3(0.0, 1.0, 0.0);
  p.xyz += n * max(uW * length(modelMatrix[0].xyz) * (1.0 + 0.5 * b), -p.z * uPx) * aU.x; gl_Position = projectionMatrix * p; }`,
    fragmentShader: `varying vec4 vU; varying vec4 vC; uniform float uT, uL, uV, uOp; void main(){ if (vU.w < 0.01) discard; float r = 1.0 - vU.x * vU.x, q = fract(vU.y / uL - uT * uV + vU.z), k = smoothstep(0.0, 0.55, q) * (1.0 - smoothstep(0.86, 1.0, q)); vec3 c = mix(vC.rgb, vec3(1.0), (0.10 + 0.35 * k) * r); c = mix(c, vec3(1.0, 0.30, 0.24), 0.80 * vC.w); gl_FragColor = vec4(c, (0.34 + 0.6 * k) * smoothstep(0.0, 0.6, r) * vU.w * (1.0 - 0.35 * vC.w) * uOp); }` });
  const me = new T.Mesh(g, m), col = {}; me.frustumCulled = false; me.renderOrder = 7; parent.add(me); const cOf = c => col[c] || (col[c] = lin(c).convertLinearToSRGB());
  // Faden i: Punkte Q (x, y, z, Platzgrad) ab Stelle o; map(x, y, z) → [X, Y, Z] im Bild
  me.put = (i, Q, o, n, c, a, map, fade) => {
    const cc = cOf(c), ph = (i * 0.381) % 1; let u = 0, px = 0, py = 0, pz = 0; for (let j = 0; j < M; j++) { const q = o + Math.min(j, n - 1) * 4, p = map(Q[q], Q[q + 1], Q[q + 2]); if (j) u += Math.hypot(p[0] - px, p[1] - py, p[2] - pz); const v = (i * M + j) * 2; const al = j >= n ? 0 : a * smooth(j, -0.5, 6) * smooth(n - 1 - j, 0, n * (fade || 0.25));
      for (let e = 0; e < 2; e++) { const w3 = (v + e) * 3, w4 = (v + e) * 4; P[w3] = p[0]; P[w3 + 1] = p[1]; P[w3 + 2] = p[2]; U1[w4] = e ? -1 : 1; U1[w4 + 1] = u; U1[w4 + 2] = ph; U1[w4 + 3] = al; C1[w4] = cc.r; C1[w4 + 1] = cc.g; C1[w4 + 2] = cc.b; C1[w4 + 3] = Q[q + 3]; } px = p[0]; py = p[1]; pz = p[2]; }
    for (let j = 0; j < M; j++) { const a0 = (i * M + Math.max(0, j - 1)) * 6, b0 = (i * M + Math.min(M - 1, j + 1)) * 6, v = (i * M + j) * 6; for (let e = 0; e < 2; e++) for (let k = 0; k < 3; k++) Dd[v + e * 3 + k] = P[b0 + k] - P[a0 + k]; }
  };
  me.off = i => { for (let j = 0; j < M * 2; j++) U1[(i * M * 2 + j) * 4 + 3] = 0; };
  me.done = (puls, v, amp) => { for (const n of ['position', 'aD', 'aU', 'aC']) g.attributes[n].needsUpdate = true; U.uL.value = puls; U.uV.value = v; U.uAmp.value = amp; };
  me.N = N; me.M = M; me.U = U; return me;
}
const LINE = { edge: '#2f9bff', low: '#ff8a1f', mid: '#dfe8f2' };
// Startpunkte an den Vorderkanten (blau), unter dem Flügel (orange) und in der Mitte (weiss)
function seedsOf(F, sOf, o) {
  const L = [], n = o.n; for (const sd of [1, -1]) for (let i = 0; i < n; i++) { const u = lerp(o.u0, o.u1, Math.pow((i + 0.5) / n, 0.9)), x = u * F.L, s = sOf(x); if (i % 5 !== 2) L.push([x, sd * s * 1.012, -0.012 * s, LINE.edge]); else L.push([x, sd * s * 0.93, -0.03 * s, LINE.low]); }
  for (let i = 0; i < (o.mid || 0); i++) { const x = 0.3 * F.L, s = sOf(x); L.push([x, (i / Math.max(1, o.mid - 1) - 0.5) * 0.9 * s, o.midZ || 0.02 * F.L, LINE.mid]); } return L;
}
const LQ = new Float32Array(640 * 4);
function drawLines(me, F, seeds, o) { for (let i = 0; i < me.N; i++) { const q = seeds[i]; if (!q) { me.off(i); continue; } DL.line(F, q[0], q[1], q[2], o.lead, me.M, LQ, 0, o.z1, o.K); me.put(i, LQ, 0, me.M, q[3], q[4] || 0.95, o.map, 0.22); } me.done(o.puls, o.v, o.amp); }

/* ---------- Lichtschnitt: Ebene quer zum Flügel mit bewegten Teilchen; Farbe zeigt den tiefen Druck im Kern ---------- */
function makeSlice(parent, size) {
  const g = group(parent), W1 = 96, H1 = 56, dat = new Uint8Array(W1 * H1 * 4), tx = new T.DataTexture(dat, W1, H1, T.RGBAFormat); tx.minFilter = tx.magFilter = T.LinearFilter;
  const pm = new T.ShaderMaterial({ uniforms: { t: { value: tx }, uDark: FL.dark }, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 u; uniform sampler2D t; uniform float uDark; void main(){ vec4 q = texture2D(t, u); vec3 c = mix(vec3(0.10, 0.17, 0.27), vec3(0.16, 0.55, 1.0), q.r); c = mix(c, vec3(0.72, 0.95, 1.0), smoothstep(0.65, 1.0, q.r)); vec2 e = smoothstep(vec2(0.0), vec2(0.05, 0.08), u) * (1.0 - smoothstep(vec2(0.95, 0.92), vec2(1.0), u)); gl_FragColor = vec4(c, (0.50 + 0.34 * q.r) * e.x * e.y); }' });
  const pl = new T.Mesh(new T.PlaneGeometry(1, 1).rotateY(Math.PI / 2), pm); pl.renderOrder = 6; g.add(pl);
  const N = LOW ? 150 : 260, M = 9, L = makeLines(g, N, M, size * 0.0022), P = Array.from({ length: N }, () => ({ h: new Float32Array(M * 4), life: 0 })); L.renderOrder = 8; let F = null, x = 0, s = 1; const map = (a, y, z) => [0.004 * size, z, y];
  const born = p => { const sd = rnd() < 0.5 ? 1 : -1, m = rnd(); let y, z; if (m < 0.55) { y = sd * s * (0.55 + 0.75 * rnd()); z = -s * (0.05 + 0.45 * rnd()); } else { y = sd * s * 1.4 * rnd(); z = s * (0.05 + 0.75 * rnd()); } p.c = z < 0 ? LINE.low : LINE.edge; p.life = 0.5 + 1.1 * rnd(); p.t = 0; for (let j = 0; j < M; j++) { p.h[j * 4 + 1] = y; p.h[j * 4 + 2] = z; } };
  g.set = (F1, x1) => { F = F1; x = x1; const q = F.at(x); s = q.s; g.position.set(-x, 0, 0); g.w = 3.2 * s; g.h = 1.75 * s; pl.scale.set(1, g.h, g.w); pl.position.y = 0.34 * s; const W = q.W; for (let j = 0; j < H1; j++) for (let i = 0; i < W1; i++) { const y = (0.5 - (i + 0.5) / W1) * g.w, z = ((j + 0.5) / H1 - 0.5) * g.h + 0.34 * s; let k = 0; for (const c of W) { const r2 = (y - c[0]) ** 2 + (z - c[1]) ** 2; k += Math.exp(-r2 / (2.6 * c[3] * c[3])) * clamp(Math.abs(c[2]) / (3.2 * s) * 0.075 * s / c[3] * 2.2, 0, 1.2); } if (Math.abs(y) < s * 0.98 && z > 0 && z < 0.12 * s) k += 0.12; dat[(j * W1 + i) * 4] = clamp(k, 0, 1) * 255; } tx.needsUpdate = true; };
  g.step = dt => { if (!F || !dt) return; const h = Math.min(dt, 0.05) * 1.3 * s / 0.7; P.forEach((p, i) => { if (!(p.life > 0)) born(p); p.life -= dt; p.t += dt; const o = (M - 1) * 4; let y = p.h[o + 1], z = p.h[o + 2]; for (let k = 0; k < 2; k++) { const v = F.vel(x, y, z), w = F.vel(x, y + v[0] * h / 4, z + v[1] * h / 4); y += w[0] * h / 2 - y * 0.10 * h; z += w[1] * h / 2; } p.h.copyWithin(0, 4); p.h[o + 1] = y; p.h[o + 2] = z; if (Math.abs(y) > g.w * 0.49 || z > 0.34 * s + g.h * 0.48 || z < 0.34 * s - g.h * 0.48) { p.life = 0; L.off(i); return; } L.put(i, p.h, 0, M, p.c, Math.min(1, p.t * 4, p.life * 4), map, 0.01); }); L.U.uW.value = s * 0.0065; L.done(0.4 * s, 0, 0); };
  return g;
}

/* ---------- Dampf im Wirbelkern: zwei Volumen, links und rechts, Kernlinie aus einer Textur ---------- */
function makeVapour(parent) {
  const NT = 128, dat = [0, 1].map(() => new Float32Array(NT * 4)), tex = dat.map(d => { const t = new T.DataTexture(d, NT, 1, T.RGBAFormat, T.FloatType); t.minFilter = t.magFilter = T.NearestFilter; return t; }), g = group(parent), V1 = [];
  const mk = sd => { const U = { uC: { value: tex[sd] }, uX: { value: V(0, 1, 0) }, uLo: { value: V(0, 0, 0) }, uHi: { value: V(1, 1, 1) }, uCam: { value: V(0, 0, 0) }, uT: FL.t, uK: { value: 1 }, uS: { value: 1 }, uDark: FL.dark }; const m = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: T.FrontSide, toneMapped: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vP; uniform sampler2D uC; uniform vec3 uX, uLo, uHi, uCam; uniform float uT, uK, uS, uDark;
float h3(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
vec4 core(float x, out float st){   // w: Stärke (ganzer Teil) und Platzgrad (Rest), erst trennen, dann mischen
 float u = clamp((x - uX.x) / (uX.y - uX.x), 0.0, 1.0) * ${NT - 1}.0, i = floor(u); vec4 a = texture2D(uC, vec2((i + 0.5) / ${NT}.0, 0.5)), b = texture2D(uC, vec2((min(i + 1.0, ${NT - 1}.0) + 0.5) / ${NT}.0, 0.5)); st = mix(floor(a.w), floor(b.w), u - i) / 40.0; a.w = fract(a.w); b.w = fract(b.w); return mix(a, b, u - i); }
void main(){ vec3 rd = normalize(vP - uCam), iv = 1.0 / (rd + vec3(1e-6)), a = (uLo - uCam) * iv, b = (uHi - uCam) * iv, mi = min(a, b), ma = max(a, b); float t0 = max(max(mi.x, mi.y), max(mi.z, 0.0)), t1 = min(ma.x, min(ma.y, ma.z)); if (t1 <= t0) discard;
  float n = ${LOW ? 30 : 48}.0, dt = (t1 - t0) / n, al = 0.0, li = 0.0, t = t0 + dt * h3(vec3(gl_FragCoord.xy, 1.0));
  for (int i = 0; i < ${LOW ? 30 : 48}; i++) { vec3 p = uCam + rd * t; float x = -p.x; float st; vec4 c = core(x, st); float r = abs(c.z), bu = c.w * 1.25; vec2 d = vec2(p.z - c.x, p.y - c.y); float q = length(d) / max(r, 1e-4);
    if (q < 2.6 && r > 1e-4) { float an = atan(d.y, d.x), tw = n3(vec3(cos(an) * 1.6 + 7.0, sin(an) * 1.6 + 3.0, x / uS * 5.0 - uT * 5.0)), fi = n3(vec3(p.z, p.y, x - uT * uS * 1.6) / uS * 26.0); float e = exp(-q * q * 1.15) * (0.62 + 0.5 * tw) * mix(1.0, 0.25 + 1.5 * fi, clamp(bu * 1.2 + 0.25, 0.0, 1.0)) * st * uK * (1.0 - 0.8 * bu); float k = 1.0 - exp(-e * dt / max(r, 1e-4) * 2.4); li += (1.0 - al) * k * (0.80 + 0.20 * clamp(0.5 + d.y / r * 0.5, 0.0, 1.0)); al += (1.0 - al) * k; } t += dt; }
  if (al < 0.004) discard; vec3 c = vec3(li / al) * mix(vec3(1.0, 1.0, 1.0), vec3(0.62, 0.70, 0.84), uDark); gl_FragColor = vec4(c, al * 0.94); }` });
    const me = new T.Mesh(new T.BoxGeometry(1, 1, 1), m); me.frustumCulled = false; me.renderOrder = 8; g.add(me); const inv = new T.Matrix4(); me.onBeforeRender = (r, s, cam) => { U.uCam.value.copy(cam.position).applyMatrix4(inv.copy(me.matrixWorld).invert()); }; return { me, U }; };
  V1.push(mk(0), mk(1));
  // k: Stärke 0 … 1 (feuchte Luft), yIn: innerer Rand (Rumpf), h0: Höhe der Flügelebene über dem Ursprung
  g.set = (F, k, o) => { g.visible = k > 0.01; if (!g.visible) return; const x0 = o.x0, x1 = o.x1; [1, -1].forEach((sd, i) => { const d = dat[i]; let ym = 0, zm = 0; for (let j = 0; j < NT; j++) { const x = lerp(x0, x1, j / (NT - 1)), q = F.at(x), c = q.W[i], r = c[3] * (o.rk || 1.5), h = o.hy ? o.hy(Math.abs(c[0])) : 0, bu = clamp(q.bu[1 - i], 0, 1), st = clamp(Math.abs(c[2]) / Math.max(q.s, 1e-3) * o.gk, 0, 1) * smooth(x, x0, x0 + 0.10 * (x1 - x0)) * (1 - smooth(x, lerp(x0, x1, 0.62), x1)); d[j * 4] = c[0]; d[j * 4 + 1] = c[1] + h; d[j * 4 + 2] = r; d[j * 4 + 3] = Math.floor(st * 40) + bu * 0.79; ym = Math.max(ym, Math.abs(c[0]) + 2.4 * r); zm = Math.max(zm, c[1] + h + 2.4 * r); } tex[i].needsUpdate = true;
      const yi = o.yIn || 0.001, a = V(-x1, o.zLo || 0, sd > 0 ? yi : -ym), b = V(-x0, zm, sd > 0 ? ym : -yi), v = V1[i], q = new T.BoxGeometry(b.x - a.x, b.y - a.y, b.z - a.z).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); v.me.geometry.dispose(); v.me.geometry = q; v.U.uLo.value.copy(a); v.U.uHi.value.copy(b); v.U.uX.value.set(x0, x1, 0); v.U.uK.value = k; v.U.uS.value = o.size; }); };
  return g;
}

/* ---------- Saugberge: Vorhang über dem Flügel an festen Schnitten, Höhe = Unterdruck ---------- */
function makeRidges(parent, n) {
  const NP = 96, L = [], m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, vertexShader: 'attribute vec2 aV; varying vec2 v; void main(){ v = aV; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 v; void main(){ vec3 c = mix(vec3(0.35, 0.72, 1.0), vec3(0.10, 0.28, 0.92), clamp(v.y / 3.0, 0.0, 1.0)); float e = smoothstep(0.93, 0.97, v.x); gl_FragColor = vec4(mix(c, vec3(0.93, 0.98, 1.0), e), mix(0.30 + 0.30 * v.x, 0.98, e) * smoothstep(0.02, 0.2, v.y)); }' });
  for (let i = 0; i < n; i++) { const g = new T.BufferGeometry(), I = []; for (let j = 0; j < NP - 1; j++) I.push(2 * j, 2 * j + 1, 2 * j + 2, 2 * j + 1, 2 * j + 3, 2 * j + 2); g.setAttribute('position', new T.BufferAttribute(new Float32Array(NP * 6), 3)); g.setAttribute('aV', new T.BufferAttribute(new Float32Array(NP * 4), 2)); g.setIndex(I); const me = new T.Mesh(g, m); me.frustumCulled = false; me.renderOrder = 5; parent.add(me); L.push(me); }
  L.set = (us, fn, s, y0, k) => L.forEach((me, i) => { const u = us[i], p = me.geometry.attributes.position, a = me.geometry.attributes.aV; me.visible = u !== undefined; if (!me.visible) return; for (let j = 0; j < NP; j++) { const e = Math.sin((j / (NP - 1) - 0.5) * Math.PI) * 0.995, v = fn(u, e), q = s(u); p.setXYZ(2 * j, -q.x, y0, e * q.s); p.setXYZ(2 * j + 1, -q.x, y0 + v * k, e * q.s); a.setXY(2 * j, 0, v); a.setXY(2 * j + 1, 1, v); } p.needsUpdate = a.needsUpdate = true; });
  return L;
}
/* Kielwasser: flatternde Bänder aus einer abgerissenen Zone */
/*WAKE*/
