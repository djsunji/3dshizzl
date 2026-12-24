// Platte aus 16 gezeichneten Lagen, vorn aufgeschnitten. Alle Lagen sind ein Netz; Delle, Ablösung, Beulen und das Auseinanderziehen rechnet der Vertex-Shader.
// 1 Einheit = 10 mm, die Dicke ist fünffach gezeichnet (4 mm = 2 Einheiten). Schlagpunkt = Ursprung, Oberseite bei y = 0.
const LX = 7.5, LZ = 5, LT = 2, PL = LT / R.NP, MMU = 0.1;
function plyGeo(z0, z1) {
  const line = (a, b, n, c) => { const p = []; for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, w = Math.sign(u) * Math.pow(Math.abs(u), c); p.push(lerp(a, b, (w + 1) / 2)); } return p; };
  const X = line(-LX, LX, 84, 1.5), Z = []; for (let i = 0; i <= 34; i++) Z.push(lerp(z1, z0, Math.pow(i / 34, 1.35)));
  const pos = [], nor = [], ap = [], idx = [], quad = (P, U, W, n, i) => { const b = pos.length / 3; for (const w of W) for (const u of U) { pos.push(...P(u, w)); nor.push(...n); ap.push(i); } for (let r = 0; r < W.length - 1; r++) for (let c = 0; c < U.length - 1; c++) { const k = b + r * U.length + c, l = k + U.length; idx.push(k, k + 1, l + 1, k, l + 1, l); } };
  for (let i = 0; i < R.NP; i++) { const yt = -i * PL, yb = yt - PL; quad((x, z) => [x, yt, z], X, Z, [0, 1, 0], i); quad((x, z) => [x, yb, z], X.slice().reverse(), Z, [0, -1, 0], i); quad((x, y) => [x, y, z1], X, [yb, yt], [0, 0, 1], i); quad((x, y) => [x, y, z0], X.slice().reverse(), [yb, yt], [0, 0, -1], i); quad((z, y) => [LX, y, z], Z, [yb, yt], [1, 0, 0], i); quad((z, y) => [-LX, y, z], Z.slice().reverse(), [yb, yt], [-1, 0, 0], i); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('aP', new T.Float32BufferAttribute(ap, 1)); g.setIndex(idx); return g;
}
const LAMV = `
attribute float aP; varying float vP; varying vec3 vO; varying vec3 vN0;
uniform vec4 uE[15]; uniform float uOpen, uDent, uBend, uSpread, uBk, uBrk, uSh, uMetal, uBul, uDr, uMid;
float hE(int j, vec2 p){ vec4 e = uE[j]; if (e.x < 0.001) return 0.0; vec2 q = vec2(p.x * e.z + p.y * e.w, -p.x * e.w + p.y * e.z) / e.xy; float r = 1.0 - dot(q, q); return r > 0.0 ? r * r : 0.0; }
float dy(vec2 p, float k){
  float r2 = dot(p, p), y = -uBend * pow(max(0.0, 1.0 - r2 / 52.0), 2.0), dn = exp(-r2 / (uDr * uDr));
  y -= uDent * dn * mix(1.0 - 0.8 * smoothstep(0.0, 10.0, k), 1.0, uMetal);
  if (uMetal < 0.5) {
    y -= uBul * exp(-r2 / 1.7) * smoothstep(6.0, 15.0, k);
    float s = 0.0; for (int j = 0; j < 15; j++) { float o = hE(j, p) * uOpen; s += float(j) < k - 0.5 ? -(0.8 - 0.3 * uMid) * o : (0.2 + 0.3 * uMid) * o; } y += s;
    float q = (k - 7.5) / 7.5; float w = exp(-p.x * p.x / 5.0) * (0.35 + 0.65 * exp(-p.y * p.y / 9.0));
    y += -sign(q) * pow(abs(q), 2.4) * uBk * w;
    y += uBrk * (-q * 1.15 + 0.35 * sin(k * 2.4)) * max(0.0, 1.0 - abs(p.x) / 2.6) + uBrk * 0.16 * sin(k * 5.1 + p.y * 1.7) * max(0.0, 1.0 - abs(p.x) / 1.6);
    y += uSpread * (15.0 - k);
  }
  return y; }
`;
const LAMF = `
varying float vP; varying vec3 vO; varying vec3 vN0; uniform vec4 uE[15]; uniform float uT, uMetal, uShow, uCrk, uFib, uTint, uPaint, uSpread, uBrk, uAng[16];
float eE(int j, vec2 p){ vec4 e = uE[j]; if (e.x < 0.001) return 9.0; vec2 q = vec2(p.x * e.z + p.y * e.w, -p.x * e.w + p.y * e.z) / e.xy; return length(q); }
float eAt(float j, vec2 p){ for (int i = 0; i < 15; i++) if (abs(float(i) - j) < 0.5) return eE(i, p); return 9.0; }
float gRough = 0.5; vec3 gEm = vec3(0.0);
` + NOISE;
const LAMC = `
  { int pi = int(vP + 0.5); float an = 0.0; for (int i = 0; i < 16; i++) if (i == pi) an = uAng[i]; float ca = cos(an), sa = sin(an);
    vec2 p = vO.xz; float along = p.x * ca + p.y * sa, across = -p.x * sa + p.y * ca; bool topF = vN0.y > 0.5, botF = vN0.y < -0.5; vec3 c;
    if (uMetal > 0.5) { c = topF && uPaint > 0.5 ? vec3(0.40, 0.415, 0.435) : vec3(0.42, 0.44, 0.47); float b = oN(vec3((vO.x + vO.y * 1.4) * 26.0, (vO.y - vO.x * 0.2) * 5.0, vO.z * 9.0)); if (!topF) c *= 0.86 + 0.22 * b; gRough = topF ? 0.22 : 0.36; }
    else {
      float tow = oN(vec3(across * 9.0, along * 0.35, vP)) * 0.6 + oN(vec3(across * 38.0, along * 0.9, vP * 3.0)) * 0.4;
      vec3 tint = an > 1.2 ? vec3(0.36, 0.30, 0.52) : an > 0.3 ? vec3(0.20, 0.42, 0.46) : an < -0.3 ? vec3(0.50, 0.38, 0.22) : vec3(0.22, 0.34, 0.58);
      if (topF || botF) { c = mix(vec3(0.052, 0.056, 0.064), tint * 0.42, uTint) * (0.62 + 0.8 * tow); gRough = 0.34 + 0.25 * tow; }
      else { float en = abs(vN0.z) > 0.5 ? abs(sa) : abs(ca); float dots = oN(vec3((abs(vN0.z) > 0.5 ? vO.x : vO.z) * 34.0, vO.y * 60.0, vP)); float streak = oN(vec3((abs(vN0.z) > 0.5 ? vO.x : vO.z) * 1.2, vO.y * 90.0, vP));
        c = mix(vec3(0.085, 0.09, 0.1), vec3(0.026, 0.028, 0.033), en) * (0.65 + 0.7 * mix(streak, dots, en)); c = mix(c, c * 0.5 + tint * 0.30, uTint); float ly = fract(-vO.y / ${PL.toFixed(4)}); c *= 0.55 + 0.45 * smoothstep(0.0, 0.09, ly) * smoothstep(1.0, 0.91, ly); gRough = 0.55; }
      vec3 dc = vec3(0.55, 0.105, 0.004);
      if (topF && vP > 0.5) { float e = eAt(vP - 1.0, p); if (e < 1.0) { float h = 0.75 + 0.4 * oN(vec3(across * 22.0, along * 3.0, 2.0)); c = mix(c, dc * h, uShow * 0.92); gEm += dc * 0.04 * uShow; } }
      if (botF && vP < 14.5) { float e = eAt(vP, p); if (e < 1.0) { c = mix(c, dc * 0.5, uShow * 0.85); } }
      if (vN0.z > 0.5) {                                                       // Schnittfläche: Ablösung als heller Streifen, schräge Risse im Harz, Faserbruch
        float ly = fract(-vO.y / ${PL.toFixed(4)}), e1 = eAt(vP, p), e0 = eAt(vP - 1.0, p), w = 0.24;
        float m = max(e1 < 1.0 ? smoothstep(1.0 - w, 1.0 - w * 0.4, ly) : 0.0, e0 < 1.0 ? smoothstep(w, w * 0.4, ly) : 0.0); c = mix(c, dc * 0.85, m * uShow); gEm += dc * 0.12 * m * uShow;
        float ee = min(e0, e1); if (ee < 1.05 && uCrk > 0.0) { float s = p.x > 0.0 ? 1.0 : -1.0, q = fract((p.x * s + ly * 0.16) * 2.6 + vP * 0.37), f = smoothstep(0.045, 0.02, abs(q - 0.5)); c = mix(c, vec3(0.7, 0.2, 0.02), f * uCrk * uShow * step(0.12, ee)); }
      }
      if (uFib > 0.0) { float dep = smoothstep(14.0 - 9.0 * uFib, 15.5, vP), zig = 0.16 * (oN(vec3(p.y * 3.2, vP * 1.7, 1.0)) - 0.5) + 0.1 * (oN(vec3(vO.y * 26.0, p.y * 9.0, 4.0)) - 0.5); float ln = botF && vP > 14.5 ? abs(across + zig * 0.8) : abs(p.x + zig), len = 1.0 - smoothstep(1.5 * uFib, 1.7 * uFib + 0.05, length(p)); float f = smoothstep(0.075, 0.03, ln) * len * dep; c = mix(c, vec3(0.95, 0.06, 0.09), f * uShow); gEm += vec3(0.5, 0.02, 0.03) * f * uShow; }
      if (uBrk > 0.02) { float zz = 0.5 * (oN(vec3(p.y * 2.1, vP * 2.3, 7.0)) - 0.5) + 0.16 * (oN(vec3(p.y * 13.0, vP, 3.0)) - 0.5); if (abs(p.x + zz) < 0.10 * uBrk + 0.012) discard; if (abs(p.x + zz) < 0.32) c = mix(c, vec3(0.75, 0.10, 0.10), 0.6 * uBrk); }
      if (topF && vP < 0.5 && uPaint > 0.5) { c = vec3(0.40, 0.415, 0.435); gRough = 0.16; }
      if (vP < 0.5 && !topF && !botF && uPaint > 0.5 && vO.y > -0.018) { c = vec3(0.9); }
    }
    if (topF && vP < 0.5 && uPaint > 0.5) { float fz = fwidth(p.y); c = mix(c, vec3(0.03, 0.17, 0.55), smoothstep(-3.75 + fz, -3.75, p.y) * smoothstep(-4.55 - fz, -4.55, p.y)); }
    diffuseColor.rgb = c; }
`;
function makeLam(parent, mat0) {
  const u = { uE: { value: Array.from({ length: 15 }, () => new T.Vector4()) }, uOpen: { value: 0 }, uDent: { value: 0 }, uBend: { value: 0 }, uSpread: { value: 0 }, uBk: { value: 0 }, uBrk: { value: 0 }, uSh: { value: 0 }, uMetal: { value: 0 }, uBul: { value: 0 }, uDr: { value: 0.75 }, uMid: { value: 0 }, uShow: { value: 1 }, uCrk: { value: 0 }, uFib: { value: 0 }, uTint: { value: 0.0 }, uPaint: { value: 1 }, uAng: { value: R.ANG.map(a => a * DEG) }, uT: UT };
  const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, metalness: 0.0, side: T.DoubleSide, envMapIntensity: 1 });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u);
    s.vertexShader = LAMV + s.vertexShader.replace('#include <beginnormal_vertex>', `vP = aP; vO = position; vN0 = normal; vec2 lp = position.xz; float ly0 = dy(lp, aP); vec3 objectNormal = normal; if (abs(normal.y) > 0.5) { float e = 0.05, gx = (dy(lp + vec2(e, 0.0), aP) - ly0) / e, gz = (dy(lp + vec2(0.0, e), aP) - ly0) / e; objectNormal = normalize(vec3(-gx, 1.0, -gz)) * sign(normal.y); }`).replace('#include <begin_vertex>', 'vec3 transformed = vec3(position.x * (1.0 - uSh), position.y + ly0, position.z);');
    s.fragmentShader = LAMF + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + LAMC).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = gRough;').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n if (uMetal > 0.5 && !(vN0.y > 0.5 && uPaint > 0.5)) metalnessFactor = 0.85;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += gEm;'); };
  m.customProgramCacheKey = () => 'lam';
  const me = new T.Mesh(LAMG || (LAMG = plyGeo(-LZ, 0)), m); me.frustumCulled = false; parent.add(me);
  // Schaden setzen: J Energie, k Schlagkörper, f 0 … 1 wie weit gewachsen
  me.userData.u = u; me.dmg = (J, k, f, sc) => { for (let i = 0; i < 15; i++) { const d = R.delam(i, J, k), q = (sc || 1) * f * MMU, a = d.ang * DEG; u.uE.value[i].set(d.a * q, d.b * q, Math.cos(a), Math.sin(a)); } };
  return me;
}
let LAMG = null;

/* ---------- Schlagkörper ---------- */
const ICEM = new T.MeshPhysicalMaterial({ color: lin('#e6f3fb'), roughness: 0.2, transparent: true, opacity: 0.9, clearcoat: 1, envMapIntensity: 1.6 });
const WRM = new T.MeshStandardMaterial({ color: lin('#c9cdd1'), metalness: 1, roughness: 0.2, envMapIntensity: 1.15 });
function wrench(parent) {                                                      // Ringgabelschlüssel, Ring unten. 1 Einheit = 10 mm, Spitze unten bei y = 0
  const g = group(parent), s = new T.Shape(), w = 0.42; s.moveTo(-w, 2.0); s.lineTo(-w * 0.8, 11); s.absarc(0, 13.1, 1.75, Math.PI * 1.32, Math.PI * 0.72, true); s.lineTo(-0.72, 13.4); s.lineTo(-0.72, 12.5); s.lineTo(0.72, 12.5); s.lineTo(0.72, 13.4); s.absarc(0, 13.1, 1.75, Math.PI * 0.28, -Math.PI * 0.32, true); s.lineTo(w, 2.0); s.absarc(0, 1.25, 1.25, 0.9, Math.PI - 0.9, true);
  const h = new T.Path(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = i % 2 ? 0.7 : 0.8; i ? h.lineTo(r * Math.cos(a), 1.25 + r * Math.sin(a)) : h.moveTo(r, 1.25); } s.holes.push(h);
  const m = new T.Mesh(new T.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.1, bevelSegments: 3, curveSegments: 24 }), WRM); m.position.z = -0.25; m.castShadow = true; g.add(m); m.position.y = 0.08;
  { const c = canvasTex(64, 768), x = c.g; x.translate(32, 384); x.rotate(-Math.PI / 2); x.fillStyle = 'rgba(26,30,36,.82)'; x.font = '700 34px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('24    CHROME VANADIUM    24', 0, 2); c.t.needsUpdate = true; for (const s of [-1, 1]) { const p = new T.Mesh(new T.PlaneGeometry(0.56, 6.7), new T.MeshStandardMaterial({ map: c.t, transparent: true, roughness: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); p.position.set(0, 6.6, s * 0.362); if (s < 0) p.rotation.y = Math.PI; g.add(p); } }
  return g;
}
function rock(parent) { const g = new T.IcosahedronGeometry(1, 3), p = g.attributes.position, n = V(); for (let i = 0; i < p.count; i++) { n.fromBufferAttribute(p, i); const k = 1 + 0.16 * Math.sin(n.x * 4.1 + 1) * Math.cos(n.y * 3.3) + 0.12 * Math.sin(n.z * 5.7 + n.x * 2); n.multiplyScalar(k); p.setXYZ(i, n.x, n.y * 0.9, n.z); } g.computeVertexNormals(); const m = new T.Mesh(g, mStd('#8b8378', { roughness: 0.9, metalness: 0, flatShading: true })); m.castShadow = true; parent.add(m); return m; }

/* ---------- Wabenplatte: zwei dünne Häute, 20 mm Kern. Wahre Proportionen ---------- */
function makeSandwich(parent) {
  const g = group(parent), H = 2.0, TS = 0.1, u = { uCr: { value: 0 }, uR: { value: 2 }, uD: { value: 0 }, uUp: { value: 0 }, uShow: { value: 1 }, uT: UT }, U = { g, u };
  const cp = [new T.Plane(V(0, 0, -1), -0.06)], wall = new T.MeshStandardMaterial({ color: lin('#a87f35'), roughness: 0.62, metalness: 0.05, side: T.DoubleSide, clippingPlanes: cp });
  const chunk = 'uniform float uCr, uR, uD, uUp; varying vec3 vO; varying float vC;\n float bell(vec2 p){ float r = length(p) / uR; return r < 1.0 ? pow(1.0 - r * r, 1.3) : 0.0; }\n';
  wall.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = chunk + s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position; float cr = uCr * bell(position.xz), top = ${(-TS).toFixed(2)}, zone = 2.0 * cr + 0.0001, dd = top - position.y; vC = 0.0; vO = position;
    { float yy = dd < zone + 0.45 ? -0.45 + (0.45 - 0.45) : 0.0; float f = clamp(dd / 1.4, 0.0, 1.0); float amt = cr * (1.0 - f * f); transformed.y -= amt; vC = clamp(cr * 2.2, 0.0, 1.0) * (1.0 - smoothstep(0.25, 1.1, f)); float wv = sin(dd * 17.0) * 0.09 * vC; transformed.x += wv * normal.x; transformed.z += wv * normal.z; }`); s.fragmentShader = 'varying vec3 vO; varying float vC; uniform float uShow;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.6, 0.12, 0.01), vC * 0.75 * uShow);'); }; wall.customProgramCacheKey = () => 'wab';
  { // Zellwände: Sechsecke von 6 mm, nur drei der sechs Seiten je Zelle
    const a = 0.36, dx = a * 1.5, dz = a * Math.sqrt(3), pos = [], nor = [], idx = [], NY = 10; for (let i = -14; i <= 14; i++) for (let j = -9; j <= 1; j++) { const x = i * dx, z = j * dz + (i & 1 ? dz / 2 : 0); if (Math.abs(x) > LX - 0.2 || z < -LZ + 0.2) continue; for (let k = 0; k < 3; k++) { const A = k * 60 * DEG, B = (k + 1) * 60 * DEG, p = [x + a * Math.cos(A), z + a * Math.sin(A)], q = [x + a * Math.cos(B), z + a * Math.sin(B)], m = (A + B) / 2, b = pos.length / 3; for (let n = 0; n <= NY; n++) { const y = lerp(-TS, -TS - H, Math.pow(n / NY, 1.3)); pos.push(p[0], y, p[1], q[0], y, q[1]); nor.push(Math.cos(m), 0, Math.sin(m), Math.cos(m), 0, Math.sin(m)); if (n) { const e = b + n * 2; idx.push(e - 2, e - 1, e + 1, e - 2, e + 1, e); } } } }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); G.setIndex(idx); const me = new T.Mesh(G, wall); me.frustumCulled = false; g.add(me); }
  const skin = (top) => { const G = new T.BoxGeometry(2 * LX, TS, LZ, 90, 1, 36); G.translate(0, top ? -TS / 2 : -TS * 1.5 - H, -LZ / 2); const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, side: T.DoubleSide }); m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = chunk + 'varying vec3 vN0;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', `vO = position; vN0 = normal; vec3 objectNormal = normal; ${top ? 'if (abs(normal.y) > 0.5) { float e = 0.05, b0 = bell(position.xz); objectNormal = normalize(vec3(uD * (bell(position.xz + vec2(e, 0.0)) - b0) / e, 1.0, uD * (bell(position.xz + vec2(0.0, e)) - b0) / e)) * sign(normal.y); }' : ''}`).replace('#include <begin_vertex>', `vec3 transformed = position; vC = 0.0; ${top ? 'transformed.y += uUp - uD * bell(position.xz);' : ''}`); s.fragmentShader = 'varying vec3 vO, vN0;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n ${top ? 'if (vN0.y < 0.5)' : ''} diffuseColor.rgb = vec3(0.07, 0.075, 0.085) * (abs(vN0.y) > 0.5 ? 1.0 : 0.8 + 0.4 * step(0.5, fract(vO.y * 40.0))); ${top ? 'else diffuseColor.rgb = vec3(0.40, 0.415, 0.435);' : ''}`); }; m.customProgramCacheKey = () => 'wabh' + top; const me = new T.Mesh(G, m); me.frustumCulled = false; g.add(me); return me; };
  skin(true); skin(false); return U;
}

/* ---------- Schlagversuch ---------- */
function makeHit(parent) {
  const g = group(parent), U = { g }, tiltG = group(g), lam = U.lam = makeLam(tiltG), u = lam.userData.u, sw = U.sw = makeSandwich(tiltG); U.tilt = tiltG;
  const FR = group(g); U.fr = FR; { const m = MATS.head; for (const s of [-1, 1]) { rbox(FR, 1.0, 1.7, LZ + 1.2, m, [s * (LX - 0.1), -LT - 0.9, -LZ / 2], null, 0.12, 0.05); rbox(FR, 0.8, 0.14, LZ, MATS.rubber, [s * (LX - 0.1), -LT - 0.03, -LZ / 2], null, 0.04, 0.02); } rbox(FR, 2 * LX + 2.4, 0.5, LZ + 1.8, MATS.iron, [0, -LT - 1.95, -LZ / 2], null, 0.15, 0.06); }
  const TOOL = wrench(g), HAIL = mesh(new T.SphereGeometry(2.4, 48, 32), ICEM, g), ROCK = rock(g); HAIL.castShadow = true; ROCK.scale.setScalar(1.05); U.tip = V();
  let sp = 0, sy = 5, dy = 0; U.grown = () => smooth(S.ms, 0.4, 2.6);
  U.upd = dt => {
    const cf = S.mat === 'cf', al = S.mat === 'al', w = S.mat === 'sw', f = U.grown(), on = S.ms > 0, apart = S.view === 'apart'; lam.visible = !w; sw.g.visible = w; const k = dt ? 1 - Math.exp(-dt * 5) : 1;
    sp += ((apart && cf ? 0.52 : 0) - sp) * k; sy += ((S.true && !w ? 1 : 5) - sy) * k; dy += ((apart && w ? 1.9 : 0) - dy) * k; if (Math.abs(sp) < 0.002) sp = 0; tiltG.scale.y = w ? 1 : sy / 5; FR.position.y = w ? -0.2 : LT * (1 - sy / 5); FR.visible = !apart && S.view !== 'back'; U.sp = sp;
    const c = on ? Math.max(0, Math.sin(clamp(S.ms / 4.4, 0, 1) * Math.PI)) : 0, el = (al ? 0.35 : w ? 0.12 : 0.55) * Math.sqrt(S.J / 35) * c, h = S.day && cf ? R.relax(24) : 1, dd = (al ? R.alDent(S.J, S.k) : R.cfDent(S.J, S.k) * h) * 5 * MMU;
    u.uMetal.value = al ? 1 : 0; u.uBend.value = el; u.uDr.value = al ? 1.25 : 0.78; u.uDent.value = dd * f + (cf ? 0.25 * c : 0); lam.dmg(cf ? S.J : 0, S.k, f); u.uOpen.value = f * (0.05 + 0.02 * c) * clamp(S.J / 35, 0.4, 1.4) * (sp > 0.1 ? 0 : 1); u.uCrk.value = cf ? smooth(S.ms, 0.1, 0.9) * smooth(S.J, 4, 10) : 0; u.uFib.value = cf ? R.fibre(S.J, S.k) * smooth(S.ms, 1.4, 2.6) : 0; u.uBul.value = 0.12 * R.fibre(S.J, S.k) * f; u.uSpread.value = sp; u.uTint.value = clamp(sp * 2.2, 0, 1);
    const wd = R.swDent(S.J, S.k) * MMU, wc = R.swCrush(S.J, S.k) * MMU; sw.u.uR.value = Math.max(0.3, R.swR(S.J, S.k) * MMU); sw.u.uCr.value = w ? Math.max(wc * f, wc * c) : 0; sw.u.uD.value = w ? Math.max(wd * f, wc * c * 0.98) : 0; sw.u.uUp.value = dy;
    // Schlagkörper fällt, drückt, springt weg
    const at = w ? -sw.u.uD.value : (-u.uDent.value - el) * tiltG.scale.y + sp * 15, y = S.ms < 0 ? -S.ms * 2.6 : S.ms < 4.4 ? at : at + (S.ms - 4.4) * 2.0; const o = { tool: TOOL, hail: HAIL, stone: ROCK }; for (const q in o) o[q].visible = q === S.k && !apart && S.view !== 'back' && y < 11; const b = o[S.k], ry = { tool: 0, hail: 2.4, stone: 0.92 }[S.k]; b.position.set(0, y + ry, 0); if (S.k === 'tool') b.rotation.z = 0.12 + (S.ms > 4.4 ? (S.ms - 4.4) * 0.06 : 0); if (S.k === 'stone') b.rotation.set(0.4, S.ms * 0.12, 0.3); U.tip.set(0, y + ry + (S.k === 'tool' ? 4 : 0), 0);
  };
  // Punkt auf Lage i, Weltkoordinaten
  U.p = (x, i, z) => V(x, (-(i + 0.5) * PL + sp * (15 - i)) * tiltG.scale.y, z === undefined ? 0 : z); return U;
}

/* ---------- Druckversuch: die Platte zwischen zwei Backen ---------- */
function makeComp(parent) {
  const g = group(parent), U = { g }, lam = U.lam = makeLam(g), u = lam.userData.u; u.uMid.value = 1; const BED = group(g), JW = [-1, 1].map(s => { const j = group(g); rbox(j, 2.6, 1.7, LZ + 0.4, MATS.iron, [s * 1.12, -3.95, -LZ / 2], null, 0.12, 0.05); rbox(j, 2.2, 4.4, LZ + 1.2, MATS.head, [s * 1.12, -1, -LZ / 2], null, 0.15, 0.06); rbox(j, 0.5, 3.0, LZ + 0.5, MATS.iron, [s * 0.1, -1, -LZ / 2], null, 0.05, 0.03); bolts(j, [[s * 1.1, 0.5, 0.62], [s * 1.1, -2.5, 0.62]], [0, 0, 1], 0.24, 0.2); return j; }), _ = [rbox(BED, 27, 0.55, LZ + 2.4, HOUSE, [0, -5.02, -LZ / 2], null, 0.3, 0.1), [-1, 1].map(s => rod(BED, [-12.6, -4.45, -LZ / 2 + s * 1.9], [12.6, -4.45, -LZ / 2 + s * 1.9], 0.3, M.chrome, 24)), [-1, 1].map(s => rbox(BED, 0.9, 1.1, LZ + 1.6, HOUSE, [s * 12.8, -4.5, -LZ / 2], null, 0.15, 0.06))], AR = [-1, 1].map(() => { const a = arrow(KC.load, 0.16); g.add(a); return a; }); U.ar = AR; let br = 0; const vis = { none: [0, 0, 0], bvid: [35, 1, 0], vis: [60, 1.23, 0.6], big: [60, 1.75, 1] };
  U.brk = () => br; U.upd = dt => {
    const A = R.DMG[S.dm].A, lim = R.res(A), k = dt ? 1 - Math.exp(-dt * 9) : 1; if (S.P >= lim - 0.01) S.broke = true; br += ((S.broke ? 1 : 0) - br) * k; const [J, sc] = vis[S.dm], P = S.broke ? Math.min(S.P, 0.35 * lim) : S.P, b = S.broke ? 1 : R.buckle(S.P, A); U.P = P;
    lam.dmg(J, 'tool', 1, sc * (1 + (S.broke ? 1.3 : 0.12 * b))); u.uDent.value = R.DMG[S.dm].dent * 0.5; u.uDr.value = S.dm === 'big' ? 1.6 : 0.8; u.uOpen.value = J ? 0.045 + 0.05 * b : 0; u.uCrk.value = J ? 1 : 0; u.uFib.value = J ? R.fibre(R.DMG[S.dm].J) : 0; u.uBk.value = (S.broke ? 0.9 : 0.62 * b); u.uBrk.value = br; u.uSh.value = 0.012 * P / 150 + 0.05 * br;
    JW.forEach((j, i) => { const s = i ? 1 : -1; j.position.x = s * LX * (1 - u.uSh.value); AR[i].set(V(s * (LX + 2.6 + 0.5 + 2.6 * P / 150), -1, 0.2), V(-s, 0, 0), 0.4 + 2.6 * P / 150); });
  }; return U;
}
