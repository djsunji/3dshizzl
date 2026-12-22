// Windfeld im Bild: windAt(x, y, z) setzt alle Winde zusammen (allgemeiner Wind mit Reibung, Seewindzelle, Hang- und Talwind, Thermik,
// Wirbel hinter den Hallen). Darin treiben Luftteilchen mit kurzen Spuren: blau kühle Luft, orange erwärmte Luft, weiss der übrige Wind.
// Dazu der Schnitt durch die Seewindzirkulation, Druckflächen, die Front am Boden und das Windprofil über dem Flugplatz.
const FU = FTK * VX;                                       // Bildhöhe je ft
// Nächster Punkt der Talachse, als Raster vorgerechnet
const VG = (() => {
  const P = TRUNK.P.map((p, i, A) => { const q = unwarp(p.x, p.z), a = A[Math.max(0, i - 1)], b = A[Math.min(A.length - 1, i + 1)], L = Math.hypot(a.x - b.x, a.z - b.z) || 1; return { x: q[0], z: q[1], ux: (a.x - b.x) / L, uz: (a.z - b.z) / L, w0: p.w0, f: p.f }; }).filter(p => p.x < 4);
  const c = 0.4, x0 = -38, z0 = -6, nx = 120, nz = 105, I = new Uint16Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { let b = 1e9, k = 0; const x = x0 + (i + 0.5) * c, z = z0 + (j + 0.5) * c; P.forEach((p, n) => { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < b) { b = d; k = n; } }); I[j * nx + i] = k; }
  return { P, at(x, z) { const i = Math.floor((x - x0) / c), j = Math.floor((z - z0) / c); return i < 0 || j < 0 || i >= nx || j >= nz ? null : P[I[j * nx + i]]; } };
})();
const NARROW = VG.P.reduce((a, b) => b.w0 < a.w0 && b.x < -10 && b.x > -22 ? b : a, { w0: 9 });
function gradAt(x, z) { const e = 0.16; return [(hAt(x + e, z) - hAt(x - e, z)) / (2 * e), (hAt(x, z + e) - hAt(x, z - e)) / (2 * e)]; }
let CELL = null, CELLK = '';
function cellNow() { const k = S.h.toFixed(3) + '|' + S.wd + '|' + S.ws; if (k !== CELLK) { CELLK = k; CELL = seaCell(S.h, offshore(S.wd, S.ws), S.ws); } return CELL; }
let simT = 0;
function windAt(x, y, z) {
  const g = hAt(x, z), h = S.h, ag = Math.max(0, y - g), aft = ag / FU, ft = Math.max(0, (y - Y0) / FU), sea = x > coastX(z), C = cellNow(), d = coastX(z) - x;
  const c = cellAt(C, d, Math.max(30, sea ? ft : Math.min(ft, aft + 60))), hi = ss(0.75, 1.35, g);
  const G = genWind(Math.max(20, aft), h, S.wd, S.ws * (1 - 0.75 * c.cool), sea), gv = vec(G.wd, G.ws), q = cellVec(C, c.u * (1 - hi));
  let u = q.x + gv.x, v = q.z + gv.z, w = c.w * (1 - hi), warm = 0, cool = c.cool * (C.on === 'sea' ? 1 : 0);
  if (C.on === 'land' && ft < C.Z / 3 && c.u < -0.4) cool = 0.7;
  if (C.on === 'sea' && c.u < -0.2) warm = 0.35;
  if (!sea && x < 6) {
    // Talwind entlang der Talachse, in der Enge schneller
    const p = VG.at(x, z), V0 = valleyU(h); if (p && x < -5.5) { const e = Math.hypot(p.x - x, p.z - z), k = (1 - ss(p.w0 + 0.25, p.w0 + 1.7, e)) * (1 - ss(0.45, 1.2, y - p.f)) * ss(-5.5, -10, x), s = V0 * narrows(p.w0 + 0.12, 1.05) * (0.55 + 0.45 * ss(0, 0.12, ag)); u = u * (1 - k) + p.ux * s * k; v = v * (1 - k) + p.uz * s * k; w *= 1 - k; if (V0 > 0) warm = Math.max(warm, 0.55 * k * Math.min(1, V0 / 6)); else cool = Math.max(cool, k * Math.min(1, -V0 / 4)); if (V0 > 0) cool *= 1 - k; }
    const gr = gradAt(x, z), sl = Math.hypot(gr[0], gr[1]);
    if (sl > 0.12) { const k = ss(0.12, 0.4, sl) * Math.exp(-ag / 0.16), a = slopeUp(h) * (0.6 + 0.5 * clamp((gr[0] * -SUN.x + gr[1] * -SUN.z) / sl, -0.4, 1)), b = slopeDn(h), s = (a - b) * k; u = u * (1 - 0.7 * k) + gr[0] / sl * s; v = v * (1 - 0.7 * k) + gr[1] / sl * s; if (s > 0) warm = Math.max(warm, Math.min(1, s / 3)); else cool = Math.max(cool, Math.min(1, -s / 1.5)); }
    w += (u * gr[0] + v * gr[1]) / VX * Math.exp(-ag / 0.7);
    // Thermik mit Einströmen am Boden
    const th = thermW(h) > 5 && x > -13 && z < 1 ? thermAt(x, z, aft, h, offshore(S.wd, S.ws), S.ws) : 0; if (th) { w += th / 101.27; if (th > 40) warm = Math.max(warm, Math.min(1, th / 260)); let b = 9, T0 = null; for (const t of THERMALS) { const r = Math.hypot(t[0] - x, t[1] - z); if (r < b) { b = r; T0 = t; } } if (T0 && b < T0[2] * 2.6 && b > 0.02) { const s = 3.4 * (thermW(h) / 650) * (1 - c.cool) * (1 - 2.0 * ss(0.2, 0.95, aft / thermTop(h))) * Math.min(1, b / 0.3); u += (T0[0] - x) / b * s; v += (T0[1] - z) / b * s; const sw = 1.6 * (1 - ss(T0[2], T0[2] * 2, b)); u += (T0[1] - z) / b * sw; v -= (T0[0] - x) / b * sw; } }
  }
  // Wirbel im Lee der drei Hallen (wahrer Massstab, ohne Überhöhung)
  let tu = 0;
  if (S.wakeOn && ag < 0.09 && Math.abs(z) < 0.8 && Math.abs(x) < 2) {
    const n = Math.hypot(u, v); if (n > 1.5) { const ex = u / n, ez = v / n, cx = (HANGAR.x0 + HANGAR.x1) / 2, rx = x - cx, rz = z - HANGAR.z, al = rx * ex + rz * ez, ac = rx * -ez + rz * ex, W = wake(al, ag, ac, HANGAR.h, Math.abs(ez) * (HANGAR.x1 - HANGAR.x0) + Math.abs(ex) * 0.06); tu = W.tu;
      if (tu > 0.02) { const L = HANGAR.h * 2.6, ph = al / L * TAU * 0.5 - simT * n * 0.13, k = n * tu; u = u * (1 - W.def) + ex * k * 0.75 * Math.cos(ph + ag * 60) - ez * k * 0.55 * Math.sin(ph * 0.7 + ac * 50); v = v * (1 - W.def) + ez * k * 0.75 * Math.cos(ph + ag * 60) + ex * k * 0.55 * Math.sin(ph * 0.7 + ac * 50); w += k * 0.8 * Math.sin(ph + ac * 22 + 1) * Math.min(1, ag / 0.006); } }
  }
  return { u, v, w, cool: clamp(cool, 0, 1), warm: clamp(warm, 0, 1), tu };
}

/* ---------- Luftteilchen mit Spuren ---------- */
const CUT_Z = -5.2;                                        // Lage des Schnitts durch die Seewindzirkulation
const REGS = {
  over: { r: () => [-15 + 32 * Math.random(), 0, -16 + 25 * Math.random(), 0.05 + 0.35 * Math.random()], v: 0.115, life: 5, n: 1 },
  coast: { r: () => [-6 + 25 * Math.random(), Y0 + 0.02 + 2.5 * Math.pow(Math.random(), 1.35), CUT_Z + 0.5 * Math.random() - 0.1, -1], v: 0.075, life: 5.5, n: 0.75, flat: true },
  valley: { r: () => { const p = VG.P[(Math.random() * VG.P.length) | 0]; if (p.x > -8.5 || p.x < -27) return null; const a = Math.random() * TAU, d = (p.w0 + 1.9) * Math.pow(Math.random(), 0.7); return [p.x + Math.cos(a) * d, 0, p.z + Math.sin(a) * d, 0.02 + 0.3 * Math.random() * Math.random()]; }, v: 0.05, life: 4.5, n: 1 },
  narrow: { r: () => { const p = VG.P[(Math.random() * VG.P.length) | 0]; if (Math.abs(p.x - NARROW.x) > 5.5) return null; const a = Math.random() * TAU, d = (p.w0 + 0.1) * Math.sqrt(Math.random()); return [p.x + Math.cos(a) * d, 0, p.z + Math.sin(a) * d, 0.02 + 0.22 * Math.random()]; }, v: 0.035, life: 3.6, n: 0.9 },
  plain: { r: () => { if (Math.random() < 0.72 && thermW(S.h) > 160) { const t = THERMALS[(Math.random() * THERMALS.length) | 0], a = Math.random() * TAU, d = t[2] * 1.5 * Math.sqrt(Math.random()); return [t[0] + Math.cos(a) * d, 0, t[1] + Math.sin(a) * d, 0.02 + 1.5 * Math.random() ** 2.4]; } return [-10 + 17 * Math.random(), 0, -16 + 15 * Math.random(), 0.03 + 0.5 * Math.random()]; }, v: 0.055, life: 7, n: 1, lean: 0.3 },
  field: { r: () => Math.random() < 0.45 && S.ws > 5 ? [-1.12 + 0.6 * Math.random(), 0, HANGAR.z + (Math.random() - 0.2) * Math.sign(vec(S.wd, 1).z || 1) * 0.34, 0.002 + 0.028 * Math.random()] : [-2.0 + 2.7 * Math.random(), 0, -0.62 + 0.95 * Math.random(), 0.002 + 0.05 * Math.random() ** 1.5], v: 0.0075, life: 5, n: 1 },
  prof: { r: () => [-1.6 + 3.4 * Math.random(), 0, -2.4 + 2.4 * Math.random(), 0.02 + 1.35 * Math.random()], v: 0.018, life: 4.5, n: 0.22 },
  ride: { r: () => [S.ac.x + (Math.random() - 0.5) * 4, S.ac.yd + (Math.random() - 0.5) * 0.9, S.ac.z + (Math.random() - 0.5) * 4, -1], v: 0.018, life: 4, n: 0.26 },
};
const FLOW = (() => {
  const N = COARSE ? 480 : 1100, K = 14, NV = N * K * 2, pos = new Float32Array(NV * 3), dir = new Float32Array(NV * 3), side = new Float32Array(NV), col = new Float32Array(NV * 4), H = new Float32Array(N * K * 3), P = [], ix = new Uint32Array(N * (K - 1) * 6);
  for (let i = 0; i < N; i++) { P.push({ a: 1, L: 0, c: 0, m: 0, x: 0, y: -9, z: 0, s: 0, tu: 0 }); for (let k = 0; k < K; k++) { const v = (i * K + k) * 2; side[v] = -1; side[v + 1] = 1; if (k < K - 1) { const o = (i * (K - 1) + k) * 6; ix.set([v, v + 2, v + 1, v + 1, v + 2, v + 3], o); } } }
  const g = new T.BufferGeometry(), A = (a, n) => { const b = new T.BufferAttribute(a, n); b.setUsage(T.DynamicDrawUsage); return b; };
  g.setAttribute('position', A(pos, 3)); g.setAttribute('aN', A(dir, 3)); g.setAttribute('aS', new T.BufferAttribute(side, 1)); g.setAttribute('aCol', A(col, 4)); g.setIndex(new T.BufferAttribute(ix, 1));
  const U = { uPx: { value: PX.k }, uW: { value: 2.6 }, uE: { value: 0 } };
  const VSH = 'attribute vec3 aN; attribute float aS; attribute vec4 aCol; uniform float uPx, uW, uE; varying vec4 vCol; varying float vS; void main(){ vec3 e = cameraPosition - position; float d = length(e); vec3 n = cross(normalize(e), aN); float l = length(n); n = l > 0.001 ? n / l : vec3(0.0); vec3 w = position + n * aS * (uW + uE) * 0.5 * uPx * d * (0.35 + 0.65 * aCol.a); vCol = aCol; vS = aS; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }';
  // dunkler Saum darunter: auch vor hellen Wolken und Strand lesbar
  const edge = new T.ShaderMaterial({ uniforms: { ...U, uE: { value: 2.4 } }, vertexShader: VSH, fragmentShader: 'varying vec4 vCol; varying float vS; void main(){ gl_FragColor = vec4(0.03, 0.08, 0.16, vCol.a * 0.38 * (1.0 - vS * vS)); }', transparent: true, depthWrite: false, side: T.DoubleSide });
  const line = new T.ShaderMaterial({ uniforms: U, vertexShader: VSH, fragmentShader: 'varying vec4 vCol; varying float vS; void main(){ gl_FragColor = vec4(vCol.rgb, vCol.a * (1.0 - smoothstep(0.6, 1.0, abs(vS)))); }', transparent: true, depthWrite: false, side: T.DoubleSide });
  lineMats.push(edge, line); const m0 = new T.Mesh(g, edge), m1 = new T.Mesh(g, line); m0.renderOrder = 10; m1.renderOrder = 10.1; for (const m of [m0, m1]) { m.frustumCulled = false; m.raycast = () => {}; scene.add(m); }
  const cW = [0.95, 0.97, 1.0], cC = [0.13, 0.62, 1.0], cH = [1.0, 0.55, 0.1], cT = [1.0, 0.26, 0.3];
  let reg = '', acc = 0; const DS = 0.075;
  const spawn = (i, R, fresh) => { const p = P[i], q = R.r(); if (!q) { p.L = 0; p.a = 1; return; } p.x = q[0]; p.z = q[2]; p.y = q[3] < 0 ? q[1] : hAt(q[0], q[2]) + q[3]; if (x0(p)) { p.L = 0; p.a = 1; return; } p.L = R.life * (0.6 + 0.8 * Math.random()); p.a = fresh ? Math.random() * p.L * 0.7 : 0; for (let k = 0; k < K; k++) { const o = (i * K + k) * 3; H[o] = p.x; H[o + 1] = p.y; H[o + 2] = p.z; } };
  const x0 = p => p.y < Math.max(Y0, hAt(p.x, p.z)) + 0.0005;
  function step(dt) {
    const key = S.ride ? (S.ride === 'app' ? 'field' : 'ride') : REGS[S.view] ? S.view : 'over', R = REGS[key], n = Math.round(N * R.n), on = S.flow; m0.visible = m1.visible = on; if (!on) { reg = ''; return; }
    if (key !== reg) { reg = key; for (let i = 0; i < N; i++) { if (i < n) spawn(i, R, true); else P[i].L = 0; } }
    acc += dt; let shift = false; if (acc >= DS) { acc = Math.min(DS, acc - DS); shift = true; }
    U.uW.value = key === 'field' ? 2.4 : key === 'over' ? 2.9 : 3.4;
    for (let i = 0; i < N; i++) {
      const p = P[i]; let vis = p.L > 0; if (i < n) { p.a += dt; if (!vis || p.a > p.L) { spawn(i, R); vis = p.L > 0; } }
      if (vis) {
        const w = windAt(p.x, p.y, p.z), sp = Math.hypot(w.u, w.v, w.w * 1.4), kv = R.v * (key === 'field' ? 1 : (6 + sp) / (sp + 0.5) * 0.45 + 0.4);   // schwache Winde etwas schneller zeigen, sonst sieht man sie nicht
        { const q = R.lean && w.w > 0.6 ? R.lean : 1; p.x += w.u * kv * q * dt; p.z += R.flat ? 0 : w.v * kv * q * dt; } p.y += w.w * (key === 'field' ? 1 : VX) * kv * dt; const g0 = Math.max(Y0, hAt(p.x, p.z)) + (key === 'field' ? 0.0012 : 0.015); if (p.y < g0) p.y = g0;
        p.s += (sp - p.s) * 0.2; p.c += (w.cool - p.c) * (p.a < 0.1 ? 1 : 0.12); p.m += (w.warm - p.m) * (p.a < 0.1 ? 1 : 0.12); p.tu += (w.tu - p.tu) * (p.a < 0.1 ? 1 : 0.2);
        if (key === 'coast' && p.y > Y0 + 2.75) p.a = p.L;
      }
      const b = i * K * 3; if (shift) H.copyWithin(b + 3, b, b + (K - 1) * 3); H[b] = p.x; H[b + 1] = p.y; H[b + 2] = p.z;
      const fade = vis ? Math.min(1, p.a / 0.5, (p.L - p.a) / 0.7) * clamp((p.s - 0.5) / 2, 0, 1) : 0, c0 = p.c > p.m ? cC : cH, cu = Math.max(p.c, p.m), t0 = key === 'field' ? clamp(p.tu * 1.5, 0, 1) : 0;
      const r = lerp(lerp(cW[0], c0[0], cu), cT[0], t0), gg = lerp(lerp(cW[1], c0[1], cu), cT[1], t0), bb = lerp(lerp(cW[2], c0[2], cu), cT[2], t0);
      for (let k = 0; k < K; k++) {
        const o = b + k * 3, v = (i * K + k) * 2, f = k < K - 1 ? 3 : 0, e = k > 0 ? 3 : 0; let dx = H[o - e] - H[o + f], dy = H[o - e + 1] - H[o + f + 1], dz = H[o - e + 2] - H[o + f + 2]; const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
        const al = Math.max(0, fade * (1 - k / (K - 1)));
        for (let s = 0; s < 2; s++) { const q = (v + s) * 3; pos[q] = H[o]; pos[q + 1] = H[o + 1]; pos[q + 2] = H[o + 2]; dir[q] = dx; dir[q + 1] = dy; dir[q + 2] = dz; const c = (v + s) * 4; col[c] = r; col[c + 1] = gg; col[c + 2] = bb; col[c + 3] = al; }
      }
    }
    for (const k of ['position', 'aN', 'aCol']) g.attributes[k].needsUpdate = true;
  }
  return { step, P, reset() { reg = ''; }, warm(n) { for (let i = 0; i < (n || 30); i++) { simT += 0.05; step(0.05); } } };
})();

/* ---------- Schnitt durch die Zirkulation: kühle Meeresluft blau, warme Landluft orange ---------- */
const WALL = (() => {
  const xa = -14.5, xb = 24, n = 240, top = Y(4600), pos = [], ix = []; for (let i = 0; i <= n; i++) { const x = lerp(xa, xb, i / n), g = Math.max(Y0, hAt(x, CUT_Z)); pos.push(x, g, CUT_Z, x, top, CUT_Z); if (i) { const o = i * 2; ix.push(o - 2, o, o - 1, o - 1, o, o + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix);
  const U = { uCo: { value: coastX(CUT_Z) }, uD: { value: 0 }, uZ: { value: 1 }, uSea: { value: 0 }, uLand: { value: 0 }, uHot: { value: 0 }, uTop: { value: top }, uY0: { value: Y0 } };
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: T.DoubleSide, extensions: { derivatives: true }, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uCo, uD, uZ, uSea, uLand, uHot, uTop, uY0; varying vec3 vP;
void main(){
  float d = uCo - vP.x, y = vP.y - uY0, t = y / (uTop - uY0), hd = uD - 1.1 - d, top = uZ * (1.0 + 0.45 * exp(-hd * hd / 0.81));
  float cool = uSea * (1.0 - smoothstep(top * 0.86, top * 1.06, y)) * (1.0 - smoothstep(-0.16, 0.16, d - uD + 0.55 * y / uZ * 0.6));
  float night = uLand * (1.0 - smoothstep(uZ * 0.8, uZ * 1.1, y)) * smoothstep(-11.0, -8.0, -abs(d - 0.0));
  vec3 c = mix(vec3(0.80, 0.90, 1.0), vec3(1.0, 0.56, 0.16), uHot * smoothstep(-1.0, 1.5, d) * (1.0 - 0.75 * t)); float a = 0.10 + 0.24 * uHot * smoothstep(-1.0, 1.5, d) * (1.0 - t);
  c = mix(c, vec3(0.10, 0.50, 1.0), cool); a = mix(a, 0.44, cool); c = mix(c, vec3(0.30, 0.38, 0.95), night); a = mix(a, 0.40, night);
  float ln = max(fwidth(cool), fwidth(night)); a += 0.4 * smoothstep(0.02, 0.2, ln) * smoothstep(0.2, 0.5, max(cool, night)) * (1.0 - smoothstep(0.5, 0.8, max(cool, night)));
  float e = min(1.0 - t, min((vP.x + 14.5) / 2.0, (24.0 - vP.x) / 3.0)); a *= smoothstep(0.0, 0.12, e);
  gl_FragColor = vec4(c, a);
}` })); m.renderOrder = 7; m.raycast = () => {}; m.visible = false; scene.add(m); return { m, U };
})();
/* ---------- Druckflächen im Schnitt: über dem warmen Land liegen sie oben höher, unten tiefer ---------- */
const ISO = tubes(2.6); ISO.renderOrder = 8; scene.add(ISO); let isoK = '';
const isoAmp = () => { const C = cellNow(); return clamp((tLand(S.h) - tSea(S.h)) / 7, -0.6, 1) * (C.on || Math.abs(S.h - 9.5) < 1.5 ? 1 : 0.6); };
const ISO_FT = [[450, 1000], [1500, 960], [2550, 925], [3600, 890]];
const isoY = (x, f) => { const d = coastX(CUT_Z) - x, L = ss(-3, 3, d); return Y(f + isoAmp() * L * ((f - 450) / 3150 * 1700 - 400)); };
function drawIso() { ISO.visible = S.iso; if (!S.iso) return; const k = isoAmp().toFixed(2); if (k === isoK) return; isoK = k; tubeGeo(ISO_FT.map(([f]) => ({ p: [...Array(90)].map((_, i) => { const x = lerp(-13.5, 22, i / 89); return V(x, Math.max(isoY(x, f), hAt(x, CUT_Z) + 0.02), CUT_Z + 0.02); }), c: '#ffe14d', a: 0.95 })), ISO.geometry); }
/* ---------- Front am Boden ---------- */
const FRONT = tubes(4); FRONT.renderOrder = 5; scene.add(FRONT); let frK = '';
const frontOn = () => { const C = cellNow(); return C.on === 'sea' && C.D > -1 && C.U > 1; };
function drawFront() { FRONT.visible = frontOn() && S.view !== 'field' && S.view !== 'valley' && S.view !== 'narrow'; if (!FRONT.visible) return; const C = cellNow(), k = C.D.toFixed(2); if (k === frK) return; frK = k; const p = []; for (let z = -17; z <= 1.5; z += 0.25) { const x = coastX(z) - C.D; if (hAt(x, z) > 0.75) continue; p.push(V(x, Math.max(Y0, hAt(x, z)) + 0.03, z)); } tubeGeo([{ p, c: '#1d8bff', a: 0.95 }], FRONT.geometry); }
/* ---------- Windprofil über dem Flugplatz: Pfeile vom Boden bis 2,500 ft, dazu blass die andere Tageszeit ---------- */
const PROF = (() => {
  const G = group(scene, [0.4, FIELD_Y, -0.62]), LV = [40, 300, 600, 900, 1200, 1500, 2000, 2500], mk = (c, o) => LV.map(() => { const a = arrow(c, 0.016, o); G.add(a); a.traverse(q => { q.raycast = () => {}; q.renderOrder = 11; }); return a; }), A = mk('#ffb21e'), B = mk('#8fc2ff', 0.42), mast = tubes(2); mast.renderOrder = 6; G.add(mast); tubeGeo([{ p: seg(V(0, 0, 0), V(0, 2600 * FU, 0), 20), c: '#ffffff', a: 0.9 }], mast.geometry);
  const inv = tubes(2.2); inv.renderOrder = 6; G.add(inv); let ik = '';
  return { G, LV, step() {
    G.visible = S.prof && !S.ride; if (!G.visible) return; const o = mixing(S.h) > 0.5 ? 4 : 14, day = mixing(S.h) > 0.5;
    for (const [L, h] of [[A, S.h], [B, o]]) L.forEach((a, i) => { const w = genWind(LV[i], h, S.wd, S.ws), v = vec(w.wd, w.ws), l = Math.hypot(v.x, v.z) * 0.052; a.set(V(0, LV[i] * FU, 0), V(v.x, 0, v.z), Math.max(0.02, l)); });
    A.forEach(a => { a.userData.mat.color.set(day ? '#ff9f1c' : '#3f8cff'); a.userData.mat.emissive.set(day ? '#ff9f1c' : '#3f8cff'); }); B.forEach(a => { a.userData.mat.color.set(day ? '#8fb8ff' : '#ffc26b'); a.userData.mat.emissive.set(day ? '#8fb8ff' : '#ffc26b'); });
    const t = inversionTop(S.h), k = t.toFixed(0); inv.visible = t > 250; if (k !== ik) { ik = k; const c = []; for (let i = 0; i < 80; i++) c.push(V(Math.cos(i / 80 * TAU) * 1.5, t * FU, Math.sin(i / 80 * TAU) * 1.5)); tubeGeo([{ p: c, c: '#7fb2ff', a: 0.9, closed: true, dash: 60 }], inv.geometry); }
  } };
})();
// Ringe um die Thermiken am Boden
const THR_R = tubes(2.4); THR_R.renderOrder = 4; scene.add(THR_R); tubeGeo(THERMALS.map(t => ({ p: [...Array(40)].map((_, i) => { const a = i / 40 * TAU, x = t[0] + Math.cos(a) * t[2], z = t[1] + Math.sin(a) * t[2]; return V(x, hAt(x, z) + 0.012, z); }), c: '#ff8a1c', a: 0.85, closed: true })), THR_R.geometry);
const heatC = new T.Color();
function windStep(dt) {
  simT += dt; const C = cellNow(), sunny = ss(7.5, 12, S.h) * (1 - ss(17, 20, S.h)); FLOW.step(dt); drawIso(); drawFront(); PROF.step();
  WALL.m.visible = S.wall; const u = WALL.U; u.uD.value = C.D; u.uZ.value = C.Z / 3 * FU; u.uSea.value = C.on === 'sea' ? clamp(C.U / 4, 0, 1) : 0; u.uLand.value = C.on === 'land' ? clamp(-C.U / 2, 0, 1) : 0; u.uHot.value = sunny;
  THR_R.visible = S.therm && thermW(S.h) > 20;
  const dT = tLand(S.h) - 20, k = S.heat ? clamp(Math.abs(dT) / 8, 0.1, 1) * 0.55 : 0; ZONE.uHeat.value = k; ZONE.uHC.value.copy(heatC.set(dT > 0 ? '#ff6a14' : '#3f6fe8')); seaMat.uniforms.uSH.value = S.heat ? 0.35 : 0; seaMat.uniforms.uSC.value.set(dT > 0 ? '#2f8cf0' : '#3fb0a8');
  const w = windAt(11, Y0 + 0.02, -4), n = Math.hypot(w.u, w.v) || 1; waterU.uWx.value.set(w.u / n, w.v / n); seaMat.uniforms.uWs.value = waterU.uWs.value = clamp(n / 16, 0.12, 1); seaMat.uniforms.uT.value = waterU.uT.value = simT;
}
