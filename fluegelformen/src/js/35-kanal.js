// Prüfflügel im Windkanal: Grundrisse mit gleicher Fläche, abgerissene Zone auf der Oberseite, Wollfäden, Kielwasser, Auftrieb im Druckpunkt; Delta mit Vorderkantenwirbeln.
const TUN = group(scene, [0, 2.9, 0]); TUN.visible = false;
const TW = group(TUN), TB = { key: '' };
const SEPN = 64, sepD = new Uint8Array(SEPN * 4), sepT = new T.DataTexture(sepD, SEPN, 1, T.RGBAFormat); sepT.minFilter = sepT.magFilter = T.LinearFilter; sepT.needsUpdate = true;
const SU = { uSep: { value: sepT }, uTime: { value: 0 }, uDel: { value: 0 }, uSuc: { value: 0 } };
const skinM = mStd('#cfd8e2', { metalness: 0.15, roughness: 0.4 });
skinM.onBeforeCompile = sh => {
  Object.assign(sh.uniforms, SU); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aW; varying vec3 vW; varying vec3 vOp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = aW; vOp = position;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vW; varying vec3 vOp; uniform sampler2D uSep; uniform float uTime, uDel, uSuc;
float wh(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float wn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(wh(i), wh(i + vec2(1, 0)), f.x), mix(wh(i + vec2(0, 1)), wh(i + vec2(1, 1)), f.x), f.y); }`)
    .replace('#include <color_fragment>', `#include <color_fragment>
{ float up = step(0.5, vW.z); float grid = max(1.0 - smoothstep(0.0, 1.5 * fwidth(vOp.z * 4.0), abs(fract(vOp.z * 4.0 + 0.5) - 0.5)), 1.0 - smoothstep(0.0, 1.5 * fwidth(vW.x * 4.0), abs(fract(vW.x * 4.0 + 0.5) - 0.5))); diffuseColor.rgb *= 1.0 - 0.16 * grid * up;
  if (uDel < 0.5) { float s = texture2D(uSep, vec2(clamp(vW.y, 0.008, 0.992), 0.5)).r; float e = 1.0 - s * 1.06 + 0.07 * (wn(vec2(vOp.z * 7.0, uTime * 2.2)) - 0.5) * step(0.01, s); float k = smoothstep(e - 0.03, e + 0.03, vW.x) * step(0.012, s) * up; vec3 r = mix(vec3(0.86, 0.13, 0.10), vec3(0.98, 0.42, 0.18), wn(vOp.xz * 16.0 + vec2(uTime * 3.0, 0.0))); diffuseColor.rgb = mix(diffuseColor.rgb, r, 0.86 * k); }
  else { float x = -vOp.x + 0.60, y = abs(vOp.z) / max(0.04, x * 0.4663); float k = exp(-pow((y - 0.72) / 0.13, 2.0)) * smoothstep(0.05, 0.4, x) * uSuc * up; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.05, 0.30, 0.88), clamp(k, 0.0, 0.85)); } }`);
};
const TM = { skin: skinM, flap: mStd('#e8a13a', { metalness: 0.1, roughness: 0.42 }), dev: mStd('#d6246e', { metalness: 0.1, roughness: 0.36 }), post: mStd('#3a4653', { metalness: 0.7, roughness: 0.35 }), ring: mStd('#1f4f8f', { metalness: 0.25, roughness: 0.45, side: T.DoubleSide }), in: mStd('#c8d1db', { roughness: 0.6, side: T.DoubleSide }) };
/*WINGLETS-TEILE*/
const PN = 45, addW = (me, C, h, x0, x1) => { const g = me.geometry, n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const c = Math.floor(i / PN), k = i % PN, body = c < C.length, q = body ? C[c] : C[i - C.length * PN < PN ? 0 : C.length - 1], p = prof[body ? k : 0]; a[i * 3] = lerp(x0, x1, p[0]); a[i * 3 + 1] = q.s / h; a[i * 3 + 2] = body && p[1] > 0 ? 1 : 0; } g.setAttribute('aW', new T.BufferAttribute(a, 3)); };
const TWB = group(TW);                                                  // Flügel mit Zusatzteilen, wird bei jeder Form neu gebaut
function buildTest(w) {
  for (const c of TWB.children.slice()) { TWB.remove(c); if (c.geometry) c.geometry.dispose(); } const M0 = w.chains[0], h = w.h, th = w.id === 'delta' ? 0.045 : 0.12;
  for (const sd of [1, -1]) {
    addW(loftWing(M0, sd, 0, 1, 0, TM.skin, TWB, th), M0, h, 0, 1);
    if (w.fix === 'fence') { const q = cutC(M0, PL.TF, PL.TF + 0.01, h)[0], n = 24, sh = new T.Shape(); for (let i = 0; i <= n; i++) { const x = lerp(-0.05, 0.86, i / n), y = 0.10 * Math.pow(Math.sin(Math.PI * clamp((x + 0.05) / 0.91, 0, 1)), 0.5) + (x > 0 ? hC(x) + hT(x) * 0.12 : 0); i ? sh.lineTo(-(q.le + x * q.c), y * q.c) : sh.moveTo(-(q.le + x * q.c), y * q.c); } for (let i = n; i >= 0; i--) { const x = lerp(-0.05, 0.86, i / n); sh.lineTo(-(q.le + x * q.c), (x > 0 ? hC(x) + hT(x) * 0.1 : -0.03) * q.c); } const g = new T.ExtrudeGeometry(sh, { depth: 0.008, bevelEnabled: false }); const m = mesh(g, TM.dev, TWB, [0, 0, sd * q.s - 0.004]); m.castShadow = true; }
    if (w.fix === 'slat') { const C = cutC(M0, 0.42, 0.985, h).map(q => Object.assign({}, q, { le: q.le - 0.085 * q.c, z: -0.045 * q.c })); loftWing(C, sd, 0, 0.16, 0, TM.dev, TWB, 0.1); }
  }
}
TM.dev.side = TM.flap.side = TM.skin.side = T.DoubleSide;

/* Wollfäden auf der Oberseite */
const TUF = (() => { const NS = 13, NC = 6, n = NS * NC * 2, g = new T.CylinderGeometry(0.0038, 0.0022, 1, 5).translate(0, 0.5, 0), im = new T.InstancedMesh(g, mStd('#16181c', { roughness: 0.9 }), n); im.frustumCulled = false; im.castShadow = false; TW.parent.add(im);
  const m4 = new T.Matrix4(), q = new T.Quaternion(), p = V(0, 0, 0), s = V(1, 1, 1), up = V(0, 1, 0), d = V(0, 0, 0), wm = new T.Matrix4();
  im.step = (t, st, w) => { let k = 0; const M0 = w.chains[0], del = w.id === 'delta', sw = PL.SH[w.id].sw, th = del ? 0.045 : 0.12; TW.updateMatrix(); wm.copy(TW.matrix); im.visible = true;
    for (const sd of [1, -1]) for (let i = 0; i < NS; i++) for (let j = 0; j < NC; j++) { const u = (i + 0.6) / NS, Q = cutC(M0, u * 0.985, u * 0.985 + 0.004, w.h)[0], x = 0.12 + 0.80 * (j + 0.5) / NC, sep = del ? 0 : PL.sepAt(st, Q.s), off = x > 1 - sep * 1.02 && sep > 0.02, ph = i * 7.3 + j * 13.7 + (sd > 0 ? 0 : 5), L = Math.min(0.085, Q.c * 0.17);
      p.set(-(Q.le + x * Q.c), (hC(x) + hT(x) * th) * Q.c + 0.004, sd * Q.s); let dz = 0.04 * Math.sin(t * 17 + ph), dy = 0.05, dx = -1;
      if (off) { dx = Math.sin(t * 11 + ph) * 0.9 + 0.25; dy = 0.45 + 0.4 * Math.sin(t * 14.3 + ph * 2); dz = Math.sin(t * 9.1 + ph * 1.7); }
      else if (sw) dz += sd * Math.sign(sw) * 0.5 * PL.sm(S.al, 2, 14) * x; else if (del) { const loc = Q.s / Math.max(0.05, (Q.le + x * Q.c + 0.6) * 0.4663), v = clamp(S.al / 22, 0, 1.2) * PL.sm(loc, 0.2, 0.62); dz += sd * v * 1.1 * (loc < 0.9 ? 1 : -0.4); }
      d.set(dx, dy, dz).normalize(); q.setFromUnitVectors(up, d); s.set(1, L, 1); m4.compose(p, q, s); im.setMatrixAt(k++, m4.premultiply(wm)); }
    im.count = k; im.instanceMatrix.needsUpdate = true; }; return im; })();

/* Kielwasser: flatternde Bänder, die von einer abgerissenen Zone ausgehen. set(L): [[x, y, z, Stärke]], dir und Länge im System des Elternteils */
function makeWake(parent, N, w) {
  const MM = LOW ? 22 : 30, U = { uT: FL.t, uW: { value: w }, uPx: FL.px, uDir: { value: V(-1, 0, 0) }, uL: { value: 3 }, uAmp: { value: 0.12 }, uC: { value: new T.Color('#ffb08a') }, uV: { value: 1 } }, P = [], A = [], B = [], I = [];
  for (let i = 0; i < N; i++) for (let k = 0; k < MM; k++) { const o = (i * MM + k) * 2; for (const e of [1, -1]) { P.push(0, 0, 0); A.push(k / (MM - 1), (i * 0.618034) % 1 * 40, e); B.push(0); } if (k < MM - 1) I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aA', new T.Float32BufferAttribute(A, 3)); g.setAttribute('aB', new T.Float32BufferAttribute(B, 1)); g.setIndex(I);
  const m = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, vertexShader: `attribute vec3 aA; attribute float aB; uniform float uT, uW, uPx, uL, uAmp, uV; uniform vec3 uDir; varying vec4 v;
vec3 off(float t){ float s = aA.y, q = t * 7.0 - uT * 5.0 * uV, a = uAmp * pow(t, 0.65); return uDir * uL * t + a * vec3(sin(q * 1.1 + s * 3.0) * 0.6, sin(q * 1.7 + s * 5.0) + 0.6 * sin(q * 3.1 + s), sin(q * 1.4 + s * 7.0) + 0.6 * sin(q * 2.7 + s * 2.0)); }
void main(){ vec4 p = modelViewMatrix * vec4(position + off(aA.x), 1.0), p2 = modelViewMatrix * vec4(position + off(aA.x + 0.02), 1.0); vec3 d = p2.xyz - p.xyz, s = cross(d, p.xyz); float l = length(s); s = l > 1e-7 ? s / l : vec3(0.0, 1.0, 0.0); p.xyz += s * max(uW * (0.6 + 1.4 * aA.x), -p.z * uPx) * aA.z; v = vec4(aA.xyz, aB); gl_Position = projectionMatrix * p; }`,
    fragmentShader: 'varying vec4 v; uniform float uT, uV; uniform vec3 uC; void main(){ float r = 1.0 - v.z * v.z, q = fract(v.x * 2.0 - uT * 0.9 * uV + v.y), k = 0.45 + 0.55 * smoothstep(0.0, 0.5, q) * (1.0 - smoothstep(0.8, 1.0, q)); gl_FragColor = vec4(mix(uC, vec3(1.0), 0.35 * v.x), v.w * k * smoothstep(0.0, 0.5, r) * smoothstep(0.0, 0.05, v.x) * (1.0 - smoothstep(0.55, 1.0, v.x))); }' });
  const me = new T.Mesh(g, m); me.frustumCulled = false; me.renderOrder = 7; parent.add(me);
  me.set = L => { const p = g.attributes.position, b = g.attributes.aB; for (let i = 0; i < N; i++) { const q = L[i]; for (let k = 0; k < MM * 2; k++) { const o = i * MM * 2 + k; if (q) { p.setXYZ(o, q[0], q[1], q[2]); b.setX(o, q[3]); } else b.setX(o, 0); } } p.needsUpdate = b.needsUpdate = true; }; me.U = U; return me;
}
/* Wirbel über einer stark gepfeilten Vorderkante. le(z) → [x, y] im System des Flügels (x nach hinten), al in Grad → Fäden für makeStrands */
function vortexLines(o) {
  const L = [], n = o.n || 9, N = 46, st = clamp(o.al / 24, 0, 1.25), z = u => o.z0 + (o.z1 - o.z0) * u; if (st < 0.12) return L;
  const xe = u => o.le(z(u)), xEnd = o.te, core = x => { let a = 0, b = 1; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (xe(m)[0] < x) a = m; else b = m; } const u = Math.min(a, 1), zz = z(u); return [zz * 0.74, zz * (0.10 + 0.16 * st) + xe(u)[1]]; };
  const x0 = xe(0.02)[0], X1 = xEnd + o.tail, brk = lerp(X1 * 1.2, lerp(x0, xEnd, 0.45), PL.sm(o.al, 27, 38));
  for (let i = 0; i < n; i++) { const u0 = 0.04 + 0.86 * Math.pow((i + 0.3) / n, 1.15), zs = z(u0), [xs, ys] = xe(u0), p = [], c0 = core(xs), r0 = Math.hypot(zs - c0[0], ys - c0[1]), a0 = Math.atan2(ys - c0[1], zs - c0[0]); let a = a0;
    for (let k = 1; k <= 6; k++) p.push([xs - o.b * 0.16 * (1 - k / 6), ys - o.b * 0.012 * (1 - k / 6), zs]);
    let x = xs; const dx = (X1 - xs) / (N * (o.fine || 2.4)); for (let k = 0; k < N * (o.fine || 2.4); k++) { x += dx; const c = core(Math.min(x, xEnd)), rl = c[0] * 0.30 * (0.35 + 0.65 * ((i * 0.618) % 1)), f = PL.sm(x, xs, xs + r0 * 5), bu = PL.sm(x, brk, brk + o.b * 0.22), r = lerp(r0, rl, f) * (1 + 1.4 * bu); a += dx / Math.max(o.b * 0.012, r) * (0.55 + 0.5 * st) * (1 - 0.8 * bu); p.push([x, c[1] + r * Math.sin(a) * 0.85 + o.b * 0.022 * bu * Math.sin(x / o.b * 23 + i * 2.1), c[0] + r * Math.cos(a) + o.b * 0.022 * bu * Math.cos(x / o.b * 19 + i * 3.7)]); }
    for (const sd of [1, -1]) L.push({ p: p.map(q => V(-q[0], q[1], sd * q[2])), c: i % 3 === 0 ? '#ffffff' : i % 2 ? CC.lo : CC.up, a: 0.95 * PL.sm(st, 0.1, 0.4) }); }
  return L;
}
const TST = makeStrands(TUN, 0.008), TVX = makeStrands(TW, 0.008), TWK = makeWake(TUN, LOW ? 70 : 130, 0.0075);
const TLF = arrow(CC.lift, 0.022), TPIN = group(TW), MOM = group(TUN); TUN.add(TLF);
{ const m = mStd('#8796ab', { emissive: '#8796ab', emissiveIntensity: 0.3 }); mesh(new T.CylinderGeometry(0.012, 0.012, 0.34, 10).translate(0, 0.17, 0), m, TPIN); mesh(new T.ConeGeometry(0.04, 0.08, 14).rotateX(Math.PI).translate(0, 0.04, 0), m, TPIN); }
// gebogener Pfeil: zeigt, wohin die Nase will
const arcArrow = (R0, r, col, a0, a1, par) => { const g = group(par), n = 40, m = mStd(col, { emissive: col, emissiveIntensity: 0.35 }), P = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); P.push(V(Math.cos(a) * R0, Math.sin(a) * R0, 0)); } mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P), 40, r, 8), m, g); const h = mesh(new T.ConeGeometry(r * 3, r * 7, 16), m, g); h.position.copy(P[n]); const s = Math.sign(a1 - a0); h.quaternion.setFromUnitVectors(V(0, 1, 0), V(-Math.sin(a1) * s, Math.cos(a1) * s, 0)); return g; };
MOM.up = arcArrow(1.15, 0.022, '#e0364b', -0.25, 0.75, MOM); MOM.dn = arcArrow(1.15, 0.022, '#16a34a', 0.45, -0.55, MOM);
let playT = 0;
function placeTun(dt) {
  if (S.play) { playT += dt; const p = playT % 13; S.al = S.shape === 'delta' ? lerp(4, 38, PL.sm(p, 0.8, 11)) : lerp(4, 23, PL.sm(p, 0.8, 11)); } SU.uTime.value = FL.t.value;
  const del = S.shape === 'delta', fix = S.shape === 'swept' ? S.fix : 'none', k = S.shape + fix; if (k !== TB.key) { TB.key = k; TB.w = PL.wingT(S.shape, fix).w; buildTest(TB.w); TB.al = null; } const w = TB.w;
  if (TB.al !== S.al) {
    TB.al = S.al; const st = TB.st = PL.stall(S.shape, S.al, fix), al = S.al * DEG; TW.rotation.z = al; TB.sa = Math.sin(al); TB.ca = Math.cos(al);
    for (let i = 0; i < SEPN; i++) sepD[i * 4] = Math.round(255 * PL.sepAt(st, (i + 0.5) / SEPN * w.h)); sepT.needsUpdate = true; SU.uDel.value = del ? 1 : 0; if (del) SU.uSuc.value = clamp(S.al / 22, 0, 1.1) * (1 - 0.7 * PL.delta(S.al).burst);
    const L = [], M0 = w.chains[0], n = LOW ? 70 : 130; if (!del) for (let i = 0; i < n; i++) { const t = ((i * 0.618034) % 1) * 0.99, sd = i % 2 ? 1 : -1, q = cutC(M0, t, t + 0.004, w.h)[0], sp = PL.sepAt(st, q.s); if (sp < 0.04) continue; const x = 1 - sp * ((i * 0.381) % 1), X = q.le + x * q.c, Y = (hC(x) + hT(x) * 0.12 + 0.02) * q.c; L.push([-X * TB.ca - Y * TB.sa, Y * TB.ca - X * TB.sa, sd * q.s, 0.85 * PL.sm(sp, 0.02, 0.3)]); } TWK.set(L); TWK.U.uAmp.value = 0.13; TWK.U.uL.value = 3.4;
    if (!del) { const vis = 1 - 0.85 * PL.sm(st.sep, 0.02, 0.35), f = flowOf(st.sol, st.sol.at(Math.min(st.CL, st.CLl)), { X: 6.5, k: 1.4, up: LOW ? 6 : 8, tip: LOW ? 5 : 7, th: 0.12, lead: 2.4, gap: 0.035, rt: 0.02, pitch: S.al }); f.L.forEach(q => { q.a *= vis; }); TST.set(f.L, 1.5, 0.9); }
    else { TVX.set(vortexLines({ le: z => [Math.tan(65 * DEG) * z - 0.6, 0.012], te: M0[0].le + M0[0].c, z0: 0, z1: w.h, al: S.al, tail: 1.5, b: w.b, n: LOW ? 9 : 13, fine: 9 }), 0.8, 1.1); const f = flowOf(st.sol, st.sol.at(0.3), { X: 5, k: 1, up: 0, tip: 0, th: 0.04, lead: 2, gap: 0.03, rt: 0.02, pitch: S.al }); void f; }
    // Auftrieb im Druckpunkt; graue Nadel: Druckpunkt ohne Abriss
    const CL = del ? PL.delta(S.al).CL : st.CL, cp = del ? 0.35 : st.cp, cp0 = del ? 0.35 : st.cp0; TB.CL = CL; TB.cp = V(-cp * TB.ca, -cp * TB.sa + 0.07, 0); TLF.set(TB.cp, V(0, 1, 0), 0.12 + 0.75 * Math.max(0.02, CL)); TPIN.position.set(-cp0, 0.05, 0.0); TB.dcp = del ? 0 : st.dcp; shadows();
  }
  TUF.step(FL.t.value, TB.st, w); TST.visible = S.smoke && !del; TVX.visible = S.smoke && del; TWK.visible = S.wake && !del; TLF.visible = S.moment; TPIN.visible = S.moment && !del;
  MOM.visible = S.moment && !del; MOM.position.set(-0.25, 0, 0); MOM.up.visible = TB.dcp > 0.025; MOM.dn.visible = TB.dcp < -0.025;
}
