// Luft im Bild: Raster aus Temperatur und Wind (aus 05-rechnen.js), daraus der farbige Schnitt, treibende Luftteilchen, die Pfeilsäule über
// dem Platz, die Linien der Inversion und gefrierender Regen unter einer Warmfront.
const WCOL = [[0, 0.60, 0.68, 0.78], [10, 0.22, 0.55, 0.98], [18, 0.16, 0.78, 0.52], [28, 1.0, 0.76, 0.16], [40, 0.95, 0.24, 0.26]];
function windCol(k, o) { let i = 0; while (i < WCOL.length - 2 && k > WCOL[i + 1][0]) i++; const a = WCOL[i], b = WCOL[i + 1], u = clamp((k - a[0]) / (b[0] - a[0]), 0, 1); o = o || [0, 0, 0]; for (let j = 0; j < 3; j++) o[j] = lerp(a[j + 1], b[j + 1], u); return o; }
const cssW = k => 'rgb(' + windCol(k).map(v => Math.round(v * 255)).join() + ')';
// Schnittebene je Szene: Mitte, Richtung, halbe Länge, gezeigte Höhe
const VAL = { x: -13.6, z: 8.0, ux: 0.8, uz: 0.6 };
function cutNow() {
  const top = KINDS[S.kind].ht; if (S.kind === 'valley' && !S.ride) return { x: VAL.x, z: VAL.z, ux: VAL.ux, uz: VAL.uz, L: 3.4, top };
  if (S.ride === 'dep') return { x: S.rwy === '27' ? -3.6 : 3.6, z: -0.9, ux: 1, uz: 0, L: 5.6, top: 3000 }; if (S.ride === 'app') return { x: S.rwy === '27' ? 6.4 : -6.4, z: -0.9, ux: 1, uz: 0, L: 8.2, top: 3000 };
  if (S.ride === 'perf') return { x: -5.4, z: -0.9, ux: 1, uz: 0, L: 5.6, top: 2600 }; if (S.kind === 'front') return { x: 1.2, z: -1.9, ux: 1, uz: 0, L: 5.6, top: 4600 };
  return { x: 0.2, z: -1.9, ux: 1, uz: 0, L: S.kind === 'night' ? 3.2 : 4.4, top };
}
const NGX = 56, NGY = 128, gT = new Float32Array(NGX * NGY), gU = new Float32Array(NGX * NGY), gW = new Float32Array(NGX * NGY), gridHalf = new Uint16Array(NGX * NGY * 4);
const gridTex = new T.DataTexture(gridHalf, NGX, NGY, T.RGBAFormat, T.HalfFloatType); gridTex.magFilter = gridTex.minFilter = T.LinearFilter;
let CUT = cutNow(), gridK = '', gMin = 0, gMax = 1;
const airPerf = f => ({ t: perfT(S.dT, f), ws: 0, wd: 270, K: 0 });
function gridStep() {
  const k = stKey() + '|' + S.ride + S.rwy + (S.ride === 'perf' ? S.dT : ''); if (k === gridK) return; gridK = k; CUT = cutNow(); gMin = 99; gMax = -99; const one = S.kind !== 'front' || S.ride;
  for (let j = 0; j < NGY; j++) for (let i = 0; i < NGX; i++) {
    const o = j * NGX + i; if (one && i) { gT[o] = gT[o - 1]; gU[o] = gU[o - 1]; gW[o] = gW[o - 1]; } else { const f = Math.max(6, j / (NGY - 1) * CUT.top), x = CUT.x + (i / (NGX - 1) * 2 - 1) * CUT.L, a = S.ride === 'perf' ? airPerf(f) : air(f, x), v = vec(a.wd, a.ws); gT[o] = a.t; gU[o] = v.x; gW[o] = v.z; gMin = Math.min(gMin, a.t); gMax = Math.max(gMax, a.t); }
    const h = T.DataUtils.toHalfFloat; gridHalf[o * 4] = h(gT[o]); gridHalf[o * 4 + 1] = h(Math.hypot(gU[o], gW[o])); gridHalf[o * 4 + 2] = 0; gridHalf[o * 4 + 3] = h(1);
  }
  gridTex.needsUpdate = true; dirty = true;
}
const _w = { u: 0, v: 0, ws: 0, up: 0 };
function windAt(x, y, z) {   // Wind im Bild (kt), schnell aus dem Raster
  const f = (y - YB()) / FTK, q = clamp(f / CUT.top, 0, 1) * (NGY - 1.001), j = Math.floor(q), g = q - j, c = clamp(((x - CUT.x) * CUT.ux + (z - CUT.z) * CUT.uz) / CUT.L * 0.5 + 0.5, 0, 0.9999) * (NGX - 1), i = Math.floor(c), a = j * NGX + i, b = a + NGX;
  _w.u = lerp(gU[a], gU[b], g); _w.v = lerp(gW[a], gW[b], g); _w.ws = Math.hypot(_w.u, _w.v); _w.up = 0; if (S.kind === 'front' && !S.ride && x > FRONT.x0 && f > frontFt(x)) _w.up = _w.u * FRONT.k; return _w;
}
const YB = () => S.kind === 'valley' && !S.ride ? VALY : FIELD_Y;
const VALY = Math.min(...[...Array(40)].map((_, i) => { const s = (i / 39 * 2 - 1) * 2; return hAt(VAL.x + VAL.ux * s, VAL.z + VAL.uz * s); }));

/* ---------- Farbiger Schnitt ---------- */
const WALL = (() => {
  const U = { tG: { value: gridTex }, uMode: { value: 0 }, uR: { value: new T.Vector2(0, 1) }, uA: { value: 0.62 } }, geo = new T.PlaneGeometry(1, 1); geo.translate(0, 0.5, 0);
  const m = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: T.DoubleSide, extensions: { derivatives: true }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tG; uniform float uMode, uA; uniform vec2 uR; varying vec2 vUv;
vec3 rampT(float u){ vec3 c = mix(vec3(0.13, 0.25, 0.80), vec3(0.16, 0.62, 0.98), smoothstep(0.0, 0.28, u)); c = mix(c, vec3(0.55, 0.88, 0.86), smoothstep(0.25, 0.48, u)); c = mix(c, vec3(1.0, 0.84, 0.32), smoothstep(0.45, 0.70, u)); return mix(c, vec3(0.96, 0.40, 0.16), smoothstep(0.68, 1.0, u)); }
vec3 rampW(float k){ vec3 c = mix(vec3(0.60, 0.68, 0.78), vec3(0.22, 0.55, 0.98), clamp(k / 10.0, 0.0, 1.0)); c = mix(c, vec3(0.16, 0.78, 0.52), clamp((k - 10.0) / 8.0, 0.0, 1.0)); c = mix(c, vec3(1.0, 0.76, 0.16), clamp((k - 18.0) / 10.0, 0.0, 1.0)); return mix(c, vec3(0.95, 0.24, 0.26), clamp((k - 28.0) / 12.0, 0.0, 1.0)); }
void main(){ vec4 g = texture2D(tG, vec2(vUv.x, vUv.y)); float t = clamp((g.r - uR.x) / (uR.y - uR.x), 0.0, 1.0); vec3 c = uMode < 0.5 ? rampT(t) : rampW(g.g);
  float q = uMode < 0.5 ? g.r : g.g / 5.0, w = fwidth(q), l = 1.0 - smoothstep(0.6, 1.6, abs(fract(q + 0.5) - 0.5) / max(w, 1e-5)); l *= 1.0 - smoothstep(0.12, 0.4, w);
  float e = min(vUv.x, 1.0 - vUv.x), a = uA * smoothstep(0.0, 0.05, e) * smoothstep(1.0, 0.86, vUv.y); c = mix(c, vec3(1.0), l * 0.55); gl_FragColor = vec4(c, a * (1.0 + 0.35 * l)); }` }));
  m.renderOrder = 4; m.raycast = () => {}; m.visible = false; scene.add(m); return { m, U };
})();
/* ---------- Linien im Schnitt: Unter- und Obergrenze der Inversion, Nase des Jets ---------- */
const INVL = tubes(2.6); INVL.renderOrder = 7; scene.add(INVL); let invK = '';
const cutP = (s, f, off) => V(CUT.x + CUT.ux * s - CUT.uz * (off || 0), YB() + f * FTK, CUT.z + CUT.uz * s + CUT.ux * (off || 0));
function drawInv() {
  INVL.visible = !!S.wall && S.ride !== 'perf'; if (!INVL.visible) return; const s = state(), k = gridK + s.inv.top + S.wall; if (k === invK) return; invK = k; const L = [], ln = (f, c, dash, a) => L.push({ p: [...Array(70)].map((_, i) => { const x = (i / 69 * 2 - 1) * CUT.L * 0.96; return cutP(x, typeof f === 'function' ? f(CUT.x + x * CUT.ux) : f, 0.012); }), c, a: a || 0.95, dash });
  if (S.kind === 'front' && !S.ride) { const p = []; for (let i = 0; i < 70; i++) { const x = FRONT.x0 + i / 69 * (CUT.x + CUT.L * 0.96 - FRONT.x0); if (frontFt(x) < CUT.top * 0.96) p.push(V(x, FIELD_Y + frontFt(x) * FTK, CUT.z + 0.012)); } L.push({ p, c: '#ffffff', a: 0.95 }); }
  else if (s.inv.on) { ln(s.inv.top, '#ffffff', 60); if (s.inv.base > 60) ln(s.inv.base, '#ffffff', 60, 0.8); }
  tubeGeo(L.filter(l => l.p.length > 1), INVL.geometry);
}
/* ---------- Luftteilchen mit Spuren, Farbe nach der Windstärke ---------- */
const REGS = {
  over: { r: () => [-9 + 17 * Math.random(), FIELD_Y + (30 + 2600 * Math.random()) * FTK, -7 + 10 * Math.random()], v: 0.02, life: 5, w: 2.6 },
  col: { r: () => [CUT.x + (Math.random() * 2 - 1) * CUT.L, YB() + (15 + CUT.top * 0.95 * Math.pow(Math.random(), 1.2)) * FTK, CUT.z + 0.1 + 1.7 * Math.random()], v: 0.0115, life: 5, w: 2.8 },
  valley: { r: () => { const s = (Math.random() * 2 - 1) * 3.2, o = (Math.random() - 0.35) * 2.4; return [VAL.x + VAL.ux * s + VAL.uz * o, VALY + (20 + 2900 * Math.random()) * FTK, VAL.z + VAL.uz * s - VAL.ux * o]; }, v: 0.0115, life: 5, w: 2.8 },
  field: { r: () => [-1.6 + 3.0 * Math.random(), FIELD_Y + (4 + 420 * Math.random() ** 1.7) * FTK, -1.0 + 1.4 * Math.random()], v: 0.004, life: 5, w: 2.4 },
  ride: { r: () => [S.ac.x + (Math.random() - 0.5) * 2.8, Math.max(FIELD_Y + 0.006, YG(S.ac.ft) + (Math.random() - 0.5) * 0.9), (Math.random() - 0.75) * 1.0], v: 0.008, life: 3.6, w: 2.4 },
};
REGS.smoke = REGS.bill = REGS.col;
const FLOW = (() => {
  const N = COARSE ? 420 : 900, K = 14, NV = N * K * 2, pos = new Float32Array(NV * 3), dir = new Float32Array(NV * 3), side = new Float32Array(NV), col = new Float32Array(NV * 4), H = new Float32Array(N * K * 3), P = [], ix = new Uint32Array(N * (K - 1) * 6);
  for (let i = 0; i < N; i++) { P.push({ a: 1, L: 0, x: 0, y: -9, z: 0, c: [0, 0, 0], s: 0 }); for (let k = 0; k < K; k++) { const v = (i * K + k) * 2; side[v] = -1; side[v + 1] = 1; if (k < K - 1) { const o = (i * (K - 1) + k) * 6; ix.set([v, v + 2, v + 1, v + 1, v + 2, v + 3], o); } } }
  const g = new T.BufferGeometry(), A = (a, n) => { const b = new T.BufferAttribute(a, n); b.setUsage(T.DynamicDrawUsage); return b; };
  g.setAttribute('position', A(pos, 3)); g.setAttribute('aN', A(dir, 3)); g.setAttribute('aS', new T.BufferAttribute(side, 1)); g.setAttribute('aCol', A(col, 4)); g.setIndex(new T.BufferAttribute(ix, 1));
  const U = { uPx: { value: PX.k }, uW: { value: 2.6 }, uE: { value: 0 } };
  const VSH = 'attribute vec3 aN; attribute float aS; attribute vec4 aCol; uniform float uPx, uW, uE; varying vec4 vCol; varying float vS; void main(){ vec3 e = cameraPosition - position; float d = length(e); vec3 n = cross(normalize(e), aN); float l = length(n); n = l > 0.001 ? n / l : vec3(0.0); vec3 w = position + n * aS * (uW + uE) * 0.5 * uPx * d * (0.35 + 0.65 * aCol.a); vCol = aCol; vS = aS; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }';
  // dunkler Saum darunter: auch vor hellen Wolken lesbar
  const edge = new T.ShaderMaterial({ uniforms: { ...U, uE: { value: 2.4 } }, vertexShader: VSH, fragmentShader: 'varying vec4 vCol; varying float vS; void main(){ gl_FragColor = vec4(0.03, 0.08, 0.16, vCol.a * 0.34 * (1.0 - vS * vS)); }', transparent: true, depthWrite: false, side: T.DoubleSide });
  const line = new T.ShaderMaterial({ uniforms: U, vertexShader: VSH, fragmentShader: 'varying vec4 vCol; varying float vS; void main(){ gl_FragColor = vec4(vCol.rgb, vCol.a * (1.0 - smoothstep(0.6, 1.0, abs(vS)))); }', transparent: true, depthWrite: false, side: T.DoubleSide });
  lineMats.push(edge, line); const m0 = new T.Mesh(g, edge), m1 = new T.Mesh(g, line); m0.renderOrder = 10; m1.renderOrder = 10.1; for (const m of [m0, m1]) { m.frustumCulled = false; m.raycast = () => {}; scene.add(m); }
  let reg = '', acc = 0; const DS = 0.07;
  const spawn = (i, R, fresh) => { const p = P[i], q = R.r(); if (q[1] < hAt(q[0], q[2]) + 0.003) { p.L = 0; p.a = 1; return; } p.x = q[0]; p.y = q[1]; p.z = q[2]; p.L = R.life * (0.6 + 0.8 * Math.random()); p.a = fresh ? Math.random() * p.L * 0.7 : 0; for (let k = 0; k < K; k++) { const o = (i * K + k) * 3; H[o] = p.x; H[o + 1] = p.y; H[o + 2] = p.z; } };
  function step(dt) {
    const key = S.ride ? 'ride' : S.kind === 'valley' ? 'valley' : REGS[S.view] ? S.view : 'col', R = REGS[key], n = Math.round(N * (key === 'ride' ? 0.35 : key === 'col' ? 0.8 : 1)), on = S.flow && S.ride !== 'perf'; m0.visible = m1.visible = on; if (!on) { reg = ''; return; }
    if (key !== reg) { reg = key; for (let i = 0; i < N; i++) { if (i < n) spawn(i, R, true); else P[i].L = 0; } }
    acc += dt; let shift = false; if (acc >= DS) { acc = Math.min(DS, acc - DS); shift = true; } U.uW.value = R.w;
    for (let i = 0; i < N; i++) {
      const p = P[i]; let vis = p.L > 0; if (i < n) { p.a += dt; if (!vis || p.a > p.L) { spawn(i, R); vis = p.L > 0; } }
      if (vis) { const w = windAt(p.x, p.y, p.z); p.x += w.u * R.v * dt; p.z += w.v * R.v * dt; p.y += w.up * R.v * dt; if (key === 'valley' || key === 'over') { const y = hAt(p.x, p.z) + 0.004; if (p.y < y) p.y = y; } p.s = w.ws; windCol(w.ws, p.c); }
      const b = i * K * 3; if (shift) H.copyWithin(b + 3, b, b + (K - 1) * 3); H[b] = p.x; H[b + 1] = p.y; H[b + 2] = p.z;
      const fade = vis ? Math.min(1, p.a / 0.5, (p.L - p.a) / 0.7) * clamp(p.s / 3, 0.25, 1) : 0;
      for (let k = 0; k < K; k++) {
        const o = b + k * 3, v = (i * K + k) * 2, f = k < K - 1 ? 3 : 0, e = k > 0 ? 3 : 0; let dx = H[o - e] - H[o + f], dy = H[o - e + 1] - H[o + f + 1], dz = H[o - e + 2] - H[o + f + 2]; const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l; const al = Math.max(0, fade * (1 - k / (K - 1)));
        for (let s = 0; s < 2; s++) { const q = (v + s) * 3; pos[q] = H[o]; pos[q + 1] = H[o + 1]; pos[q + 2] = H[o + 2]; dir[q] = dx; dir[q + 1] = dy; dir[q + 2] = dz; const c = (v + s) * 4; col[c] = p.c[0]; col[c + 1] = p.c[1]; col[c + 2] = p.c[2]; col[c + 3] = al; }
      }
    }
    for (const k of ['position', 'aN', 'aCol']) g.attributes[k].needsUpdate = true;
  }
  return { step, P, reset() { reg = ''; } };
})();
/* ---------- Pfeilsäule: Wind in festen Höhen über dem Platz ---------- */
const COLM = (() => {
  const G = group(scene, [0.5, FIELD_Y, -0.7]), LV = [33, 200, 400, 600, 800, 1000, 1300, 1600, 2000, 2400, 2900], A = LV.map(() => { const a = arrow('#ffb21e', 0.013); G.add(a); a.traverse(q => { q.raycast = () => {}; }); return a; }), mast = tubes(2); mast.renderOrder = 7; G.add(mast); tubeGeo([{ p: seg(V(0, 0, 0), V(0, 3000 * FTK, 0), 60), c: '#ffffff', a: 0.85 }], mast.geometry); let k0 = '';
  return { G, LV, step() { G.visible = S.arrows && !S.ride && S.kind !== 'valley' && S.view !== 'smoke' && S.view !== 'field'; if (!G.visible || k0 === gridK) return; k0 = gridK; LV.forEach((f, i) => { const w = air(f, 0.5), v = vec(w.wd, 1), a = A[i], c = windCol(w.ws); a.set(V(0, f * FTK, 0), V(v.x, 0, v.z), Math.max(0.03, w.ws * 0.021)); a.userData.mat.color.setRGB(...c).multiplyScalar(0.55); a.userData.mat.emissive.setRGB(...c); a.userData.mat.emissiveIntensity = 0.55; }); } };
})();
/* ---------- Regen aus der warmen Luft; in der kalten Luft darunter unterkühlt (gefrierender Regen) ---------- */
const RAIN = (() => {
  const N = COARSE ? 1600 : 3200, R = rnd(41), p = [], s = []; for (let i = 0; i < N; i++) { const x = 0.2 + R() * 6.2, z = -2.2 + R() * 2.9, q = R(); p.push(x, 0, z, x, 1, z); s.push(q, q); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('aS', new T.Float32BufferAttribute(s, 1)); const U = { uT: { value: 0 }, uG: { value: FIELD_Y }, uF: { value: new T.Vector2(FRONT.k, FRONT.x0) }, uD: { value: 1 } };
  const m = new T.LineSegments(g, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: 'attribute float aS; uniform float uT, uG; uniform vec2 uF; varying float vA; varying float vC; void main(){ vec3 q = position; float yf = uF.x * (q.x - uF.y), H = yf + 0.16, y = H * fract(aS - uT * 0.42 / H) ; float e = position.y; q.y = uG + y + e * 0.034; q.x += e * 0.006; vC = smoothstep(-0.02, 0.05, y - yf); vA = 0.75 * smoothstep(0.0, 0.03, y); gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.0); }', fragmentShader: 'uniform float uD; varying float vA; varying float vC; void main(){ gl_FragColor = vec4(mix(vec3(0.86, 0.36, 0.98), vec3(0.25, 0.55, 1.0), vC), vA); }' }));
  m.frustumCulled = false; m.renderOrder = 9; m.raycast = () => {}; m.visible = false; scene.add(m); return { m, U };
})();
let simT = 0;
function windStep(dt) {
  simT += dt; gridStep(); const w = WALL.m; w.visible = !!S.wall; if (w.visible) { w.position.set(CUT.x, YB(), CUT.z); w.rotation.y = -Math.atan2(CUT.uz, CUT.ux); w.scale.set(CUT.L * 2, CUT.top * FTK, 1); WALL.U.uMode.value = S.wall === 'w' ? 1 : 0; WALL.U.uR.value.set(gMin, Math.max(gMin + 4, gMax)); WALL.U.uA.value = S.view === 'chase' ? 0.3 : S.ride ? 0.5 : DECK.m.visible && S.view !== 'over' ? 0.44 : 0.62; }
  drawInv(); COLM.step(); FLOW.step(dt); RAIN.m.visible = S.kind === 'front' && !S.ride && S.view !== 'over'; RAIN.U.uT.value = simT; waterU.uT.value = simT; hazeStep();
}
// Dunst: Sicht am Boden (km) und Obergrenze der Schicht
function visNow() { if (S.vis) return S.vis; if (!S.haze) return 80; if (S.ride === 'perf') return 45; if (S.kind !== 'night') return { valley: 14, subs: 9, front: 12, turb: 25 }[S.kind]; const i = state().inv; return i.on ? clamp(46 - 5.5 * i.dT - 30 * (1 - LIGHT.night) * ss(2, 5, i.dT), 9, 60) : 60; }
const HV = { v: 40, y: 1 };
function hazeStep() { const i = state().inv, v = visNow(), y = YB() + (S.kind === 'night' ? (i.on ? Math.max(250, i.top) : 3000) : S.kind === 'front' ? 1200 : i.base || 3000) * FTK; HV.v = v; HV.y = y; HZ[0] = 3.912 / v; HZ[1] = y; HZ[2] = 1; }
