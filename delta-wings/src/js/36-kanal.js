// Dreiecksflügel im Windkanal: Pfeilung, Anstellwinkel, Schiebewinkel, scharfe oder runde Vorderkante, frei rollend; Saugdruck auf der Haut, Kräfte.
const TUN = group(scene, [0, 2.9, 0]); TUN.visible = false;
const TW = group(TUN), TWB = group(TW), TL = 1.7, TX0 = 0.62; TW.rotation.order = 'YZX';     // TW dreht um die Waage, TWB liegt mit der Spitze vorn
TWB.position.x = TX0 * TL;
const TM = { post: mStd('#3a4653', { metalness: 0.7, roughness: 0.35 }), ring: mStd('#1f4f8f', { metalness: 0.25, roughness: 0.45, side: T.DoubleSide }), in: mStd('#c8d1db', { roughness: 0.6, side: T.DoubleSide }) };
/*WINGLETS-TEILE*/
/*DREHPFEIL*/
const SN = 64, sucD = new Float32Array(SN * SN * 4), sucT = new T.DataTexture(sucD, SN, SN, T.RGBAFormat, T.FloatType); sucT.minFilter = sucT.magFilter = T.NearestFilter;
const SKU = { uSuc: { value: sucT }, uOn: { value: 1 } }, skinM = mStd('#cfd8e2', { metalness: 0.1, roughness: 0.42, side: T.DoubleSide });
skinM.onBeforeCompile = sh => {
  Object.assign(sh.uniforms, SKU); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aW; varying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = aW;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vW; uniform sampler2D uSuc; uniform float uOn;
float sq(vec2 i){ return texture2D(uSuc, (clamp(i, 0.0, ${SN - 1}.0) + 0.5) / ${SN}.0).r; }
float su(vec2 p){ p = p * ${SN - 1}.0; vec2 i = floor(p), f = p - i; return mix(mix(sq(i), sq(i + vec2(1, 0)), f.x), mix(sq(i + vec2(0, 1)), sq(i + vec2(1, 1)), f.x), f.y); }`)
    .replace('#include <color_fragment>', `#include <color_fragment>
if (uOn > 0.5 && vW.z > 0.5) { float s = su(vec2(vW.x, vW.y * 0.5 + 0.5)); vec3 c = mix(vec3(0.62, 0.70, 0.78), vec3(0.20, 0.62, 0.95), smoothstep(0.15, 1.0, s)); c = mix(c, vec3(0.03, 0.16, 0.75), smoothstep(0.9, 2.1, s)); c = mix(c, vec3(0.16, 0.0, 0.42), smoothstep(2.1, 3.6, s)); float l = abs(fract(s / 0.4 + 0.5) - 0.5) / max(fwidth(s / 0.4), 1e-4); diffuseColor.rgb = mix(c, c * 0.72, (1.0 - smoothstep(0.4, 1.3, l)) * step(0.2, s) * step(fwidth(s / 0.4), 0.5)); }`);
};
const TB = { key: '', al: 20, beta: 0, z: { p: 0, q: 0 }, busy: 0 }, sT = x => Math.max(0, x) * Math.tan((90 - S.sw) * DEG);
let wingMesh = null;
function buildDelta(sw, round) {
  if (wingMesh) { TWB.remove(wingMesh); wingMesh.geometry.dispose(); } const NU = 40, NE = 48, P = [], W = [], I = [], t = Math.tan((90 - sw) * DEG), H = round ? 0.044 : 0.030;
  for (const up of [1, 0]) { const o = P.length / 3; for (let i = 0; i <= NU; i++) { const u = 0.002 + 0.998 * Math.pow(i / NU, 0.8), x = u * TL, s = x * t; for (let j = 0; j <= NE; j++) { const e = Math.sin((j / NE - 0.5) * Math.PI), d = (1 - Math.abs(e)) * s, k = round ? Math.sqrt(clamp(d / 0.075, 0, 1) * (2 - clamp(d / 0.075, 0, 1))) : clamp(d / 0.10, 0, 1), y = H * k * clamp((1 - u) / 0.10, 0.02, 1) * clamp(u / 0.05, 0, 1); P.push(-x, (up ? 0.35 : -0.65) * y, e * s); W.push(u, e, up); } } for (let i = 0; i < NU; i++) for (let j = 0; j < NE; j++) { const a = o + i * (NE + 1) + j, b = a + NE + 1; if (up) I.push(a, a + 1, b, a + 1, b + 1, b); else I.push(a, b, a + 1, a + 1, b, b + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aW', new T.Float32BufferAttribute(W, 3)); g.setIndex(I); g.computeVertexNormals(); wingMesh = mesh(g, skinM, TWB); wingMesh.castShadow = true; TB.zt = H * 0.35;
}
const TLN = makeLines(TWB, LOW ? 30 : 42, LOW ? 260 : 420, 0.0042), TSL = makeSlice(TWB, 1), TVP = makeVapour(TWB), TRG = makeRidges(TWB, 3), mapT = (x, y, z) => [-x, z, y];
const AT = {}; for (const [k, c] of [['L', CC.lift], ['D', CC.drag], ['N', '#dfe6ee']]) { AT[k] = arrow(c, 0.02); TUN.add(AT[k]); }
{ const a = arrow('#9fd3ff', 0.018); TUN.add(a); AT.w = a; }
// Rolldrehung: Bogen mit Spitze
const TRO = turnArrow('#e0364b', 0.62, 0.016, 'x'); TUN.add(TRO); TRO.position.set(-0.75, 0, 0);
const PLAY = 15; let playT = 0;
function placeTun(dt) {
  if (S.play) { playT += dt; const p = (playT % PLAY) / PLAY; S.al = Math.round(lerp(3, Math.min(50, DL.tab(DL.BD[0], S.sw) + 4), DL.sm(p, 0.05, 0.85)) * 4) / 4; if (playT > PLAY * 0.9) { S.play = false; uiDirty = true; } }
  const wk = [S.sw, S.round].join(); if (TB.key !== wk) { TB.key = wk; buildDelta(S.sw, S.round); TB.st = ''; shadows(); }
  const q = dt ? 1 - Math.exp(-dt * 7) : 1; TB.al += (S.al - TB.al) * q; TB.beta += (S.beta - TB.beta) * q; if (Math.abs(S.al - TB.al) < 0.04) TB.al = S.al; if (Math.abs(S.beta - TB.beta) < 0.04) TB.beta = S.beta;
  if (S.free) { if (Math.abs(TB.z.p) < 0.01 && Math.abs(TB.z.q) < 0.01) TB.z.p = 0.07; DL.rockStep(TB.z, dt, S.sw, TB.al); } else { TB.z.p *= 1 - q; TB.z.q = 0; if (Math.abs(TB.z.p) < 0.002) TB.z.p = 0; }
  const ph = TB.z.p; TW.rotation.set(ph, TB.beta * DEG, TB.al * DEG); if (TB.lastPh !== ph.toFixed(2)) { TB.lastPh = ph.toFixed(2); shadows(); }
  const st = [wk, TB.al.toFixed(2), TB.beta.toFixed(2), ph.toFixed(3), S.cut, S.vap].join('|'), moving = dt > 0 && (TB.al !== S.al || TB.beta !== S.beta || ph !== 0);
  if (TB.st !== st || (TB.coarse && !moving)) {
    TB.st = st; TB.coarse = moving; const a = TB.al * DEG, se = Math.asin(clamp(Math.sin(a) * Math.sin(ph) + Math.sin(TB.beta * DEG) * 0.999, -0.9, 0.9)), be = se / DEG, ae = Math.asin(clamp(Math.sin(a) * Math.cos(ph) / Math.cos(se), -1, 1)) / DEG, d = DL.slip(S.sw, TB.al, S.free ? be * 0.6 : TB.beta, S.round); TB.d = d; TB.r = DL.delta(S.sw, TB.al, S.round);
    const F = TB.F = DL.field({ s: sT, len: TL, al: Math.max(0.3, ae), beta: be, xb: [d.l.xb, d.r.xb], xo: S.round ? d.r.xo : 0, tail: 1.9 }), N = TLN.N, n = Math.floor((N - 4) / 2);
    drawLines(TLN, F, seedsOf(F, sT, { n, u0: 0.03, u1: 0.95, mid: 4 }), { lead: 1.1, z1: 0.016, K: moving ? 1 : 2, map: mapT, puls: 0.8, v: 1.15, amp: 0.05 + 0.10 * Math.tan((90 - S.sw) * DEG) });
    TB.sq = DL.suc({ p: TB.r.p, v0: TB.r.v0, vl: d.l.v * 1.15, vr: d.r.v * 1.15, xbs: [d.l.xb, d.r.xb], xo: S.round ? d.r.xo : 0 }, clamp(Math.abs(F.at(TL * 0.6).W[0][0]) / F.at(TL * 0.6).s, 0.6, 0.86)); TB.suc = (u, e) => DL.suction(TB.sq, e > 0 ? 1 : 0, u, e);
    for (let i = 0; i < SN; i++) for (let j = 0; j < SN; j++) sucD[(j * SN + i) * 4] = TB.suc(i / (SN - 1), (j / (SN - 1)) * 2 - 1); sucT.needsUpdate = true;
    TSL.set(F, S.cut * TL); TRG.set([0.35, 0.6, 0.85], TB.suc, u => ({ x: u * TL, s: sT(u * TL) }), 0.014, 0.135); TVP.set(F, S.vap, { x0: 0.06, x1: TL + 1.0, gk: 0.42, size: 1, zLo: 0.01, rk: 0.7 });
  }
  SKU.uOn.value = S.suc ? 1 : 0; TLN.visible = S.smoke; TLN.U.uOp.value = S.slice ? 0.35 : 1; TSL.visible = S.slice; if (S.slice) TSL.step(dt); TVP.visible = S.vap > 0.01; TRG.forEach(m => { m.visible = S.suc && !S.slice && !S.forces && S.view !== 'top'; });
  // Kräfte im Druckpunkt: Auftrieb senkrecht zur Strömung, Widerstand mit der Strömung, zusammen senkrecht zum Flügel
  const f = S.forces; for (const k of ['L', 'D', 'N']) AT[k].visible = f; if (f) { TW.updateMatrixWorld(true); const c = TUN.worldToLocal(TWB.localToWorld(V(-TL * TB.r.cp, 0.03, 0))), K = 0.85; AT.L.set(c, V(0, 1, 0), K * TB.r.CL); AT.D.set(c, V(-1, 0, 0), K * TB.r.CD); AT.N.set(c, V(-TB.r.CD, TB.r.CL, 0), K * Math.hypot(TB.r.CL, TB.r.CD)); TB.cpP = c; }
  AT.w.visible = Math.abs(S.beta) > 0.5; if (AT.w.visible) AT.w.set(V(1.85, 0.05, 0), V(-1, 0, 0), 0.6);
  TRO.set(S.beta && !S.free ? clamp(TB.d.roll * 9, -1, 1) : 0); TRO.visible = TRO.visible && !!S.beta && !S.free;
}
