// Schaufeln für alle Teile: Profil wie in leap1a-geo.js, aber fein und mit Schäden an der Kante. Dazu die Werkstoffe mit Kühllöchern, Rissen, Russ.
const LV = V();
const cmP = (s, r, a) => V(s, r * Math.cos(a), -r * Math.sin(a));                // Achse, Radius, Winkel (rad)
const yThick = (x, t) => t / 0.2 * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x * x * x - 0.1015 * x * x * x * x) + 0.0015;
const pv = (p, v) => typeof p === 'function' ? p(v) : Array.isArray(p) ? lerp(p[0], p[1], v) : p;
/* o: s, chord, stag, camber, thick, rh(s), rt(s), embed, gap, nu, vs (Höhen), sweep, lean, flat: gerade Schaufel (y = Höhe) statt im Ring
   le(v), te(v): Anteil der Sehne, der fehlt; top(x): Anteil der Höhe, der bleibt; bend(x, v) → Versatz quer zur Sehne, in Sehnen */
function foil(o) {
  const nu = o.nu || 14, vs = o.vs || Array.from({ length: (o.nv || 12) + 1 }, (_, i) => i / (o.nv || 12)), nv = vs.length - 1, M = 2 * nu, pos = [], q = [], ix = [];
  const loop = []; for (let k = 0; k <= nu; k++) loop.push([0.5 * (1 + Math.cos(Math.PI * k / nu)), 1]); for (let k = 1; k <= nu; k++) loop.push([0.5 * (1 - Math.cos(Math.PI * k / nu)), -1]); // Hinterkante → Nase → Hinterkante
  const pt = (x0, sd, v0) => {
    const l = o.le ? o.le(v0) : 0, e = o.te ? o.te(v0) : 0, x = l + x0 * (1 - l - e), v = o.top ? v0 * o.top(x) : v0, c = pv(o.chord, v), g = pv(o.stag || 0, v), m = pv(o.camber || 0, v), t = pv(o.thick, v);
    const X = (x - 0.5) * c, Y = (4 * m * x * (1 - x) + sd * yThick(x, t) + (o.bend ? o.bend(x, v) : 0)) * c, ax = X * Math.cos(g) - Y * Math.sin(g), tg = X * Math.sin(g) + Y * Math.cos(g), s = o.s + ax + (o.sweep ? o.sweep(v) : 0), TT = tg + (o.lean ? o.lean(v) : 0);
    q.push(x, v, sd, x0); if (o.flat) { pos.push(s, v * o.flat, -TT); return; }
    const rh = o.rh(s) - (o.embed || 0), rt = o.rt(s) - (o.gap || 0), r = rh + (rt - rh) * v, p = cmP(s, r, TT / r); pos.push(p.x, p.y, p.z);
  };
  const W = M + 1; for (const v of vs) for (const [x, sd] of loop) pt(x, sd, v);
  for (let j = 0; j < nv; j++) for (let i = 0; i < M; i++) { const a = j * W + i, b = a + 1, c = a + W, d = c + 1; ix.push(a, b, d, a, d, c); }
  // Deckel an der Spitze (und am Fuss bei gerader Schaufel)
  for (const v of o.flat ? [1] : [1]) { const b = pos.length / 3; for (const [x, sd] of loop) pt(x, sd, v); for (let k = 0; k < nu; k++) { const u0 = b + k, u1 = u0 + 1, l0 = b + M - k, l1 = l0 - 1; ix.push(u0, u1, l1, u0, l1, l0); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aB', new T.Float32BufferAttribute(q, 4)); g.setIndex(ix); g.computeVertexNormals();
  // Naht an der Hinterkante bleibt scharf. Umlaufsinn prüfen: Volumen muss positiv sein
  let vol = 0; const P = g.attributes.position, A = V(), B0 = V(), C0 = V(), O = V(pos[0], pos[1], pos[2]); for (let i = 0; i < ix.length; i += 3) { A.fromBufferAttribute(P, ix[i]).sub(O); B0.fromBufferAttribute(P, ix[i + 1]).sub(O); C0.fromBufferAttribute(P, ix[i + 2]).sub(O); vol += A.dot(B0.cross(C0)); }
  if (vol < 0) { for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } g.setIndex(ix); g.computeVertexNormals(); } return g;
}
/* Höhen mit feinem Raster um v0 ± w */
const fineV = (v0, w, n, m) => { const L = new Set(); for (let i = 0; i <= (m || 24); i++) L.add(i / (m || 24)); for (let i = 0; i <= n; i++) L.add(clamp(v0 - w + 2 * w * i / n, 0, 1)); return [...L].sort((a, b) => a - b); };
/* Schadensformen: Tiefe d und Lage v0 als Anteile von Sehne und Höhe; hw: halbe Breite als Anteil der Höhe */
const jag = (v, s) => Math.sin(v * 311 + s) * 0.5 + Math.sin(v * 743 + s * 3) * 0.3 + Math.sin(v * 1511 + s * 7) * 0.2;
const DMG = {
  nick: (v0, d, hw) => ({ le: v => { const u = Math.abs(v - v0) / hw; return u >= 1 ? 0 : d * Math.pow(1 - u, 0.85) * (1 + 0.16 * jag(v, 1)); }, bend: (x, v) => { const u = (v - v0) / hw / 1.8, k = d * 0.35 * Math.exp(-u * u) * Math.exp(-x / (d * 1.5 + 0.01)); return k; } }),
  blend: (v0, d, hw) => ({ le: v => { const u = Math.abs(v - v0) / hw; return u >= 1 ? 0 : d * Math.pow(Math.cos(u * Math.PI / 2), 2); } }),
  dent: (v0, d, hw) => ({ le: v => { const u = Math.abs(v - v0) / hw; return u >= 1 ? 0 : d * 0.45 * Math.pow(Math.cos(u * Math.PI / 2), 1.5); }, bend: (x, v) => { const u = (v - v0) / hw; return d * 1.5 * Math.exp(-u * u * 1.6) * Math.exp(-x * x / (d * d * 6 + 0.002)); } }),
  curl: (d) => ({ bend: (x, v) => { const u = Math.max(0, (v - 0.80) * 3.2 + (0.42 - x) * 1.1); return -d * u * u * 2.6; }, top: x => 1 - 0.10 * d * 3 * Math.pow(Math.max(0, 0.42 - x), 1.2) }),
  burn: (d) => ({ top: x => 1 - d * (0.35 + 0.65 * smooth(x, 0.2, 0.95)) * (1 + 0.10 * Math.sin(x * 23) + 0.07 * Math.sin(x * 61 + 1)), te: v => 0.10 * smooth(v, 0.72, 1) * (1 + 0.3 * Math.sin(v * 70)) }),
  erosion: (d) => ({ le: v => d * smooth(v, 0.12, 0.75) * (0.75 + 0.25 * jag(v * 0.7, 2)) }),
};

/* ---------- Werkstoff im Inneren ----------
   uKind: 0 heil, 1 frische Kerbe, 2 Keramik weg, 3 verbrannt, 4 Glas und zu, 5 Spritzer, 6 Schmutz, 7 geglättet, 8 Riss, 9 Erosion.  uQ: Lage x, v und halbe Grösse x, v (Anteile) */
const GN = NOISE + `
float fb(vec3 p){ return oN(p) * 0.55 + oN(p * 2.1 + 3.1) * 0.28 + oN(p * 4.3 + 7.7) * 0.17; }
vec3 bumpN(vec3 vp, vec3 n, float h, float f){ vec3 sx = dFdx(vp), sy = dFdy(vp), r1 = cross(sy, n), r2 = cross(n, sx); float d = dot(sx, r1) * f; vec3 g = sign(d) * (dFdx(h) * r1 + dFdy(h) * r2); return normalize(abs(d) * n - g); }
`;
function bladeMat(type, o) {
  o = o || {}; const U = { uKind: { value: o.kind || 0 }, uQ: { value: new T.Vector4(...(o.q || [0, 0.5, 0.05, 0.05])) }, uSz: { value: new T.Vector2(...o.size) }, uSeed: { value: o.seed || 0 }, uStress: { value: 0 }, uPk: { value: 1 }, uCrk: { value: 0 } };
  const base = { comp: ['#a4aab0', 0.72, 0.42], hot: ['#b3a48d', 0.12, 0.78], lpt: ['#8e8478', 0.6, 0.5] }[type], m = new T.MeshStandardMaterial({ color: lin(base[0]), metalness: base[1], roughness: base[2], side: T.DoubleSide, envMapIntensity: o.env === undefined ? 0.45 : o.env });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); s.vertexShader = 'attribute vec4 aB; varying vec4 vB; varying float vSd;\nuniform float uSeed;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vB = aB; vSd = uSeed;
      #ifdef USE_INSTANCING
        vSd = fract(sin(dot(instanceMatrix[1].yz, vec2(12.9898, 78.233))) * 437.58) * 40.0;
      #endif`);
    s.fragmentShader = 'varying vec4 vB; varying float vSd; uniform float uKind, uStress, uPk, uCrk; uniform vec4 uQ; uniform vec2 uSz; float gH = 0.0, gR = 0.0, gM = 0.0;\n' + GN + `
float holeRow(vec2 p, float x0, float pit, float ph, float rad){ vec2 q = vec2(p.x - x0, mod(p.y + ph, pit) - pit * 0.5); return length(q * vec2(0.62, 1.0)) - rad; }
vec3 stressC(float t){ vec3 a = vec3(0.02, 0.09, 0.55), b = vec3(0.02, 0.45, 0.55), c = vec3(0.10, 0.55, 0.12), d = vec3(0.90, 0.62, 0.03), e = vec3(0.75, 0.03, 0.02); return t < 0.25 ? mix(a, b, t * 4.0) : t < 0.5 ? mix(b, c, t * 4.0 - 1.0) : t < 0.75 ? mix(c, d, t * 4.0 - 2.0) : mix(d, e, clamp(t * 4.0 - 3.0, 0.0, 1.0)); }
` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  { vec2 P = vB.xy * uSz; float sd = vB.z, x = vB.x, v = vB.y; vec3 c = diffuseColor.rgb; vec3 N3 = vec3(P * 3.0, vSd + sd); float n1 = fb(N3), n2 = fb(vec3(P * vec2(2.0, 14.0), vSd * 2.0 + sd * 5.0));
  ` + ({
    comp: `c *= 0.86 + 0.26 * n2; float gr = smoothstep(0.35, 0.8, fb(vec3(P * vec2(0.9, 3.5), vSd + 9.0))) ; c = mix(c, vec3(0.17, 0.13, 0.095), 0.42 * gr * (0.35 + 0.65 * smoothstep(0.5, 0.0, x))); c = mix(c, vec3(0.50, 0.50, 0.50), 0.5 * smoothstep(0.035, 0.0, x)); gR += 0.12 * gr;`,
    lpt: `c *= 0.8 + 0.35 * n2; c = mix(c, vec3(0.16, 0.10, 0.075), 0.5 * smoothstep(0.35, 0.75, n1)); c = mix(c, vec3(0.13, 0.13, 0.19), 0.25 * smoothstep(0.3, 0.9, x));`,
    hot: `c *= 0.82 + 0.34 * n1; c = mix(c, vec3(0.33, 0.17, 0.075), 0.55 * smoothstep(0.42, 0.75, fb(vec3(P * vec2(0.8, 2.2), vSd)))); c = mix(c, vec3(0.62, 0.55, 0.44), 0.35 * smoothstep(0.5, 0.2, abs(v - 0.55)));
      float hd = 1.0, tr = 0.0; vec2 pp = P;
      for (int i = 0; i < 5; i++) { float x0 = i == 0 ? 0.004 : i == 1 ? 0.045 : i == 2 ? 0.10 : i == 3 ? 0.34 : 0.60; if (i == 3 && sd > 0.0) x0 = 0.26; x0 *= uSz.x; float hh = holeRow(pp, x0, 0.19, float(i) * 0.095, 0.036); if (v < 0.05 || v > 0.95) hh = 1.0; hd = min(hd, hh); float sy = abs(mod(pp.y + float(i) * 0.095, 0.19) - 0.095); tr += smoothstep(0.05, 0.0, sy) * smoothstep(0.55, 0.03, pp.x - x0) * step(x0, pp.x); }
      c = mix(c, vec3(0.66, 0.62, 0.55), 0.35 * min(1.0, tr)); float blk = 0.0; if (uKind > 3.5 && uKind < 4.5) { vec2 e = (vec2(x, v) - uQ.xy) / uQ.zw; blk = smoothstep(1.15, 0.7, length(e) + 0.5 * (n1 - 0.5)); } float hm = smoothstep(0.008, -0.008, hd) * (1.0 - blk); c = mix(c, vec3(0.006), hm); gH -= 0.05 * smoothstep(0.012, -0.012, hd) * (1.0 - blk);
      if (blk > 0.0) { float bl = fb(vec3(P * 9.0, 3.0)); c = mix(c, vec3(0.055, 0.032, 0.016) * (0.7 + 0.8 * bl), blk * 0.93); gH += 0.06 * blk * bl; gR -= 0.55 * blk; }`,
  }[type]) + `
    vec2 e = (vec2(x, v) - uQ.xy) / uQ.zw; float el = length(e);
    if (uKind > 0.5 && uKind < 1.5) { float k = smoothstep(1.5, 0.75, el + 0.35 * (n1 - 0.5)); c = mix(c, vec3(0.80, 0.80, 0.78), k * 0.9); gR -= 0.12 * k; gM += 0.2 * k; gH += 0.006 * k * oN(vec3(P * 30.0, 1.0)) * (1.0 - smoothstep(0.12, 0.4, fwidth(P.y * 30.0))); }
    if (uKind > 1.5 && uKind < 2.5) { float a = el + 0.7 * (fb(vec3(P * 4.0, 5.0)) - 0.5), k = smoothstep(1.03, 0.97, a); c = mix(c, mix(vec3(0.13, 0.115, 0.115), vec3(0.23, 0.12, 0.07), n1), k); gH -= 0.03 * k; gR -= 0.25 * k; gM += 0.5 * k; c = mix(c, vec3(0.72, 0.68, 0.58), smoothstep(0.10, 0.0, abs(a - 1.05)) * 0.7); }
    if (uKind > 2.5 && uKind < 3.5) { float a = (1.0 - v) / 0.42 + 0.5 * (fb(vec3(P * 2.6, 2.0)) - 0.5) - 0.35 * x, k = smoothstep(1.0, 0.1, a); c = mix(c, vec3(0.10, 0.065, 0.075), k * 0.85); c = mix(c, vec3(0.34, 0.13, 0.05), smoothstep(0.25, 0.0, abs(a - 0.75)) * 0.7); gH += 0.05 * k * fb(vec3(P * 12.0, 4.0)); gR += 0.1 * k; }
    if (uKind > 4.5 && uKind < 5.5) { for (int i = 0; i < 2; i++) { float sc = i == 0 ? 3.2 : 7.0; vec2 g = P * sc, id = floor(g); vec2 of = vec2(oH(vec3(id, 1.0)), oH(vec3(id, 2.0))); float r = 0.10 + 0.26 * oH(vec3(id, 3.0)); if (oH(vec3(id, 4.0)) > 0.35 + 0.5 * x) { float d = length((fract(g) - 0.25 - 0.5 * of) * vec2(0.6, 1.0)); float k = smoothstep(r, r * 0.75, d); c = mix(c, vec3(0.83, 0.84, 0.86), k); gH += 0.05 / sc * 3.0 * sqrt(max(0.0, 1.0 - d * d / (r * r))); gR -= 0.2 * k; gM += 0.35 * k; } } }
    if (uKind > 5.5 && uKind < 6.5) { float k = smoothstep(1.1, 0.3, el + 1.1 * (fb(vec3(P * 5.0, 8.0)) - 0.5)); c = mix(c, vec3(0.035, 0.026, 0.02), k * 0.9); gR += 0.4 * k; gM -= 0.6 * k; }
    if (uKind > 6.5 && uKind < 7.5) { float k = smoothstep(1.25, 0.95, el); c = mix(c, vec3(0.80, 0.81, 0.82), k); gR -= 0.2 * k; gM += 0.2 * k; }
    if (uKind > 8.5) { float k = smoothstep(0.16, 0.0, x - 0.02 * n1) * smoothstep(0.08, 0.5, v); c = mix(c, vec3(0.62, 0.62, 0.61), k * 0.85); gH += 0.016 * k * oN(vec3(P * 16.0, 2.0)) * (1.0 - smoothstep(0.12, 0.4, fwidth(P.y * 16.0))); gR += 0.2 * k; }
    if (uCrk > 0.0) { float w = (P.y - uQ.y * uSz.y) - 0.045 * sin(P.x * 7.0) - 0.05 * (fb(vec3(P.x * 6.0, 1.0, 2.0)) - 0.5) ; float L = P.x - uQ.x * uSz.x, hw = 0.016 * (1.0 - 0.75 * L / uCrk); float k = smoothstep(hw + 0.007, hw, abs(w)) * step(L, uCrk) * step(-0.05, L); c = mix(c, vec3(0.004), k); gH -= 0.03 * k; gM -= 0.5 * k; }
    if (uStress > 0.5) { float nm = 0.06 + 0.94 * pow(1.0 - v, 1.5); vec2 dq = vec2(max(0.0, x - uQ.x) * uSz.x, (v - uQ.y) * uSz.y); float rr = max(0.12, uQ.w * uSz.y * 0.8); float kt = 1.0 + (uPk - 1.0) * exp(-length(dq * vec2(1.0, 0.8)) / rr); float t = nm * kt / 2.4; float xb = 1.0 - 0.25 * smoothstep(0.0, 0.5, x) * smoothstep(1.0, 0.5, x); c = stressC(clamp(t * xb, 0.0, 1.0)); gM = -2.0; gR = 0.2; gH = 0.0; }
    diffuseColor.rgb = c; }`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = clamp(roughnessFactor + gR, 0.08, 1.0);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor = clamp(metalnessFactor + gM, 0.0, 1.0);').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = bumpN(-vViewPosition, normal, gH, gl_FrontFacing ? 1.0 : -1.0);');
  };
  m.customProgramCacheKey = () => 'foil' + type; m.userData.U = U; return m;
}
