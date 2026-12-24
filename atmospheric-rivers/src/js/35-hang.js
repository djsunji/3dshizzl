// Reiter Mountains und Airport: ein wirkliches Stück Gelände (360 × 180 km, AWS Terrain Tiles), längs der Strömung gedreht. Regen und Wolken aus dem
// Hangmodell in 05-rechnen.js, Schnee über der Schneefallgrenze, Volumenwolken, Nullgradgrenze, Ortsmarken, Piste mit Windpfeilen in mehreren Höhen.
const BLK = group(scene), BLOCK = { H: {}, hs: {}, M: null, key: '', vol: null };
const FX = AR.BX, FY = AR.BY, fTex = (w, h) => { const t = new T.DataTexture(new Uint16Array(w * h * 4), w, h, T.RGBAFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; return t; }, hf = v => T.DataUtils.toHalfFloat(v);
const BFT = fTex(FX, FY), BHT = fTex(360, 180), MW = 360, MH = 180;
const BPU = { uCol: { value: null }, uF: { value: BFT }, uN: { value: N3 }, uDark: { value: 0 }, uLay: { value: 1 }, uHr: { value: 24 }, uSnow: { value: 2 }, uSnA: { value: 1 }, uSun: { value: SUN } };
const BUV = `vec2 fu(vec2 u){ return vec2(u.x * ${FX - 1}.0 + 0.5, (1.0 - u.y) * ${FY - 1}.0 + 0.5) / vec2(${FX}.0, ${FY}.0); }`;
const bGeo = new T.PlaneGeometry(2 * BHX, 2 * BHZ, MW - 1, MH - 1).rotateX(-Math.PI / 2);
const TOTC = ['#cfe6f7', '#7fb9ea', '#2f8fe0', '#2fb56a', '#f3cf3a', '#f0822b', '#d92a3c'], TOTV = [0, 40, 100, 200, 350, 550, 800];
const TOTG = 'vec3 tot(float v){ ' + `vec3 c = ${vec(TOTC[0])}; ` + TOTC.slice(1).map((q, i) => `c = mix(c, ${vec(q)}, clamp((v - ${TOTV[i]}.0) / ${TOTV[i + 1] - TOTV[i]}.0, 0.0, 1.0)); `).join('') + 'return c; }';
const bPlate = new T.Mesh(bGeo, new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: BPU,
  vertexShader: 'out vec2 vUv; out vec3 vN; out float vH; void main(){ vUv = uv; vN = normal; vH = position.y / ' + BK.toFixed(3) + '; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `precision highp float; precision highp sampler3D; uniform sampler2D uCol, uF; uniform sampler3D uN; uniform float uDark, uLay, uHr, uSnow, uSnA; uniform vec3 uSun; in vec2 vUv; in vec3 vN; in float vH; out vec4 o; ${BUV} ${TOTG}
void main(){ vec4 k = texture(uCol, vUv); vec3 c = pow(k.rgb, vec3(0.84)) * 1.05; float sea = step(vH, 0.0004) * step(c.r, c.b * 0.62); vec3 n = normalize(vN); vec4 f = texture(uF, fu(vUv)); float P = f.r;
  float nz = texture(uN, vec3(vUv * vec2(26.0, 13.0), 0.3)).r; float s = smoothstep(uSnow - 0.12, uSnow + 0.18, vH + (nz - 0.6) * 0.35) * smoothstep(0.35, 0.8, n.y) * uSnA * (1.0 - sea);
  if (uLay > 0.5) { float v = uLay < 1.5 ? P * uHr : P * 64.0; c = mix(c, tot(v), (1.0 - sea) * smoothstep(8.0, 40.0, v) * 0.58); }
  c = mix(c, vec3(0.93, 0.96, 1.0), s * (uLay > 0.5 ? 0.6 : 0.95)); float l = max(dot(n, normalize(uSun)), 0.0); c *= mix(0.52 + 0.66 * l, 1.0, sea); c *= mix(1.0, 0.72, uDark); o = vec4(c, 1.0); }` }));
BLK.add(bPlate); const sideM = new T.MeshBasicMaterial({ color: 0x6b5f52, side: T.DoubleSide }), sides = mesh(new T.BufferGeometry(), sideM, BLK);
themeHooks.push(d => { sideM.color.set(d ? 0x4a433c : 0x6b5f52); });
const mapB = {};
function loadBlk(k) {
  if (mapB[k]) return mapB[k]; const m = mapB[k] = { col: loadTex(`block-${k}.webp`) }, im = new Image();
  im.onload = () => { const p = pixels(im), h = new Float32Array(MW * MH), q = p.w / MW; for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) { let s = 0; for (let y = 0; y < q; y++) for (let x = 0; x < q; x++) { const o = ((j * q + y) * p.w + i * q + x) * 4; s += p.d[o] * 256 + p.d[o + 1]; } h[j * MW + i] = s / q / q / 2000; }
    const c = new Float32Array(FX * FY); for (let j = 0; j < FY; j++) for (let i = 0; i < FX; i++) { let s = 0, w = 0; for (let y = Math.floor(j * MH / FY); y < (j + 1) * MH / FY; y++) for (let x = Math.floor(i * MW / FX); x < (i + 1) * MW / FX; x++) { s += h[y * MW + x]; w++; } c[j * FX + i] = s / w; } m.h = h; BLOCK.H[k] = c; BLOCK.hs[k] = AR.smoothH(c, 2); BLOCK.key = ''; if (booted && k === S.cas && isBlk()) { go(S.view, true); syncUi(); } changed(); };
  im.onerror = () => setOut('#wait', 'The terrain did not load. Check the connection and pick the mountains again.'); im.src = `block-${k}.png`; return m;
}
let geoK = '';
function buildGeo(k) {
  if (geoK === k) return; geoK = k; const h = mapB[k].h, P = bGeo.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, h[i] * BK); P.needsUpdate = true; bGeo.computeVertexNormals(); bGeo.computeBoundingSphere(); BPU.uCol.value = mapB[k].col;
  const D = BHT.image.data; for (let i = 0; i < h.length; i++) D[i * 4] = hf(h[i]); BHT.needsUpdate = true;
  const E = [], I = [], add = L => { const b = E.length / 3; L.forEach(([x, y, z]) => E.push(x, y, z, x, -1.6, z)); for (let i = 0; i < L.length - 1; i++) { const a = b + i * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }, at = (i, j) => { const q = j * MW + i; return [P.getX(q), P.getY(q), P.getZ(q)]; };
  add([...Array(MW)].map((_, i) => at(i, 0))); add([...Array(MW)].map((_, i) => at(i, MH - 1))); add([...Array(MH)].map((_, j) => at(0, j))); add([...Array(MH)].map((_, j) => at(MW - 1, j))); sides.geometry.dispose(); const g = sides.geometry = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(E, 3)); g.setIndex(I);
}
/* ---------- Was über dem Block weht: im Reiter Mountains die Schieber, im Reiter Airport die Daten ---------- */
function blkNow() {
  if (S.mode === 'hill') return { iv: S.iv, ang: S.ang, fz: S.fz, hr: S.hr }; const q = AR.port(S.apt, S.t), a = AR.BLK[S.cas].a; let d = 0, s = 0, c = 0; for (const u of q.up.filter(u => u.z >= 1 && u.z <= 3)) { s += u.u * u.q; c += u.v * u.q; } d = Math.atan2(s, c) / DEG; const an = ((a - d + 540) % 360) - 180; return { iv: q.ivt * (Math.abs(an) > 70 ? 0.35 : 1), ang: clamp(an, -45, 45), fz: q.fz, hr: 1, q };
}
function updBlock() {
  BLK.visible = isBlk(); if (!isBlk()) return; loadBlk(S.cas); if (!ready()) { BLK.visible = false; return; } buildGeo(S.cas); const m = blkNow(), key = [S.cas, Math.round(m.iv), Math.round(m.ang)].join();
  if (key !== BLOCK.key) { BLOCK.key = key; const hs = BLOCK.hs[S.cas], o = AR.slope(BLOCK.H[S.cas], { ivt: Math.max(20, m.iv), ang: m.ang, fz: m.fz }), D = BFT.image.data; for (let i = 0; i < FX * FY; i++) { const cn = o.C[i] / Math.max(20, m.iv); D[i * 4] = hf(o.P[i]); D[i * 4 + 1] = hf(clamp(cn * 24, 0, 1)); D[i * 4 + 2] = hf(hs[i]); D[i * 4 + 3] = hf(clamp(1 - o.R[i] / Math.max(20, m.iv), 0, 1)); } BFT.needsUpdate = true; BLOCK.M = { o, hs, iv: Math.max(20, m.iv), ang: m.ang }; }
  BLOCK.now = m; const snow = m.fz - AR.SNOWD; BPU.uDark.value = BVU.uDark.value = isDark() ? 1 : 0; BPU.uLay.value = S.mode === 'port' ? 0 : { rt: 1, rr: 2, none: 0 }[S.hl]; BPU.uHr.value = S.hr; BPU.uSnow.value = snow; BPU.uSnA.value = smooth(S.mode === 'port' ? 24 : S.hr, 0, 10);
  BVU.uStr.value = smooth(m.iv, 60, 700); BVU.uFz.value = m.fz; BVU.uAng.value = m.ang * DEG; BVU.uCl.value = S.hc ? 1 : 0; BVU.uCut.value = S.view === 'map' ? -99 : S.view === 'lee' ? -3 : 1.5;
  const fk = m.fz.toFixed(2); if (fk !== frzK) { frzK = fk; const y = m.fz * BK, a = BHX, b = BHZ; tubeGeo([{ p: [V(-a, y, b), V(a, y, b), V(a, y, -b), V(-a, y, -b)].reduce((L, p, i, A) => L.concat(seg(p, A[(i + 1) % 4], 20)), []), c: '#58b4ff', dash: 90 }], FRZ.geometry); } FRZ.visible = S.view !== 'map';
  updSites();
}
const FRZ = tubes(3); FRZ.renderOrder = 7; BLK.add(FRZ); let frzK = '';
/* ---------- Wolken und Regen über dem Block ---------- */
// uF: R Regen mm/h, G Wolkenwasser 0…1, B geglättete Höhe km, A schon ausgeregneter Anteil
const BVU = { uF: { value: BFT }, uHm: { value: BHT }, u3: { value: N3 }, uSun: { value: SUN }, uEye: VU.uEye, uInv: VU.uInv, uDark: { value: 0 }, uSteps: { value: COARSE ? 54 : 90 }, uStr: { value: 0.7 }, uFz: { value: 2.5 }, uAng: { value: 0 }, uCl: { value: 1 }, uCut: { value: 0 }, uTime: clock };
BLOCK.vol = vMat(BVU, `uniform sampler2D uF, uHm; uniform sampler3D u3; uniform vec3 uSun, uEye; uniform mat4 uInv; uniform float uDark, uStr, uFz, uAng, uCl, uCut, uTime; uniform int uSteps; in vec2 vN; out vec4 outC; ${BUV} ${HASH}
const float BK = ${BK.toFixed(3)}; float RN;
vec2 uvOf(vec3 p){ return vec2(p.x / ${(2 * BHX).toFixed(1)}, -p.z / ${(2 * BHZ).toFixed(1)}) + 0.5; }
float gh(vec3 p){ vec2 u = uvOf(p); return texture(uHm, vec2(u.x, 1.0 - u.y)).r; }
vec2 dens(vec3 p, bool fine){
  float z = p.y / BK; vec2 u = uvOf(p), e = min(u, 1.0 - u); float ed = smoothstep(0.0, 0.025, min(e.x, e.y * 0.6)) * (1.0 - smoothstep(uCut - 0.8, uCut + 0.2, p.z)); RN = 0.0; if (ed < 0.01) return vec2(0.0);
  vec3 a = p - vec3(cos(uAng), 0.0, -sin(uAng)) * uTime * 0.35; vec2 n = texture(u3, vec3(a.x, a.y * 1.1, a.z) / 4.4).rg; float nb = texture(u3, vec3(a.x * 0.8, 3.0, a.z) / 17.0).r - 0.6, nf = fine ? texture(u3, a / 1.35 + 0.3).r : 0.55; vec4 f = texture(uF, fu(clamp(u + (n - 0.55) * 0.02, 0.0, 1.0)));
  float dry = smoothstep(0.10, 0.32, f.a) * (1.0 - smoothstep(0.05, 0.35, f.g)), base = 0.75 + 1.5 * dry + 0.35 * nb, cov = clamp(0.60 * uStr * (1.0 - 0.95 * dry) + f.g * mix(0.35, 0.85, uStr), 0.0, 1.0), top = 2.0 + 5.2 * smoothstep(0.1, 0.75, cov) + 1.3 * nb;
  float d = smoothstep(base - 0.15, base + 0.25, z) * (1.0 - smoothstep(top - 1.1, top + 0.2, z + 1.4 * (0.62 - n.r))) * smoothstep(0.40, 0.62, cov * 0.78 + 0.72 * (n.r - 0.58) + 0.45 * nb + 0.26 * (nf - 0.55));
  // tiefe Wolke am Hang: dort, wo die Luft gehoben wird
  float h = f.b, cap = smoothstep(0.18, 0.6, f.g) * uStr; d = max(d, cap * smoothstep(0.55, 0.8, z) * (1.0 - smoothstep(h + 1.2, h + 2.4, z + (0.6 - n.r))) * smoothstep(0.30, 0.55, 0.45 * cap + 0.7 * (n.r - 0.45) + 0.2 * (nf - 0.5)));
  float ci = uStr * (1.0 - smoothstep(0.0, 0.5, abs(z - 8.0))) * smoothstep(0.45, 0.9, 0.42 + 0.9 * (texture(u3, vec3(a.x * 0.5, 1.0, a.z * 1.5) / 9.0).r - 0.55) + 0.5 * nb) * 0.3; d = max(d, ci);
  RN = smoothstep(0.5, 7.0, f.r) * ed * (1.0 - smoothstep(base + 0.3, base + 1.5, z)); return vec2(d * ed * uCl, 0.2 + 0.8 * clamp(z / 7.0, 0.0, 1.0));
}
void main(){
  vec4 f = uInv * vec4(vN, 1.0, 1.0); vec3 rd = normalize(f.xyz / f.w - uEye), ro = uEye; rd = mix(rd, vec3(1e-4), vec3(lessThan(abs(rd), vec3(1e-5))));
  vec3 a = (vec3(${(-BHX).toFixed(1)}, 0.0, ${(-BHZ).toFixed(1)}) - ro) / rd, b = (vec3(${BHX.toFixed(1)}, ${(BTOP * BK).toFixed(2)}, min(${BHZ.toFixed(1)}, uCut + 0.3)) - ro) / rd, lo = min(a, b), hi = max(a, b); float tn = max(max(max(lo.x, lo.y), lo.z), 0.0), tf = min(min(hi.x, hi.y), hi.z); if (tf <= tn) { outC = vec4(0.0); return; }
  float L = tf - tn, st = clamp(L / float(uSteps), 0.06, 0.5), t = tn + st * hash(gl_FragCoord.xy), T = 1.0; vec3 col = vec3(0.0), sd = normalize(uSun), amb = vec3(0.50, 0.58, 0.72);
  for (int i = 0; i < 190; i++) {
    if (t > tf || T < 0.02) break; vec3 p = ro + rd * t; if (p.y < gh(p) * BK) break; vec2 d = dens(p, true); float rn = RN;
    if (d.x > 0.02) { float s1 = dens(p + sd * 0.25, true).x, s2 = dens(p + sd * 0.7, false).x, s3 = dens(p + sd * 1.6, false).x, sun = exp(-(s1 * 0.6 + s2 * 0.85 + s3 * 0.7)); vec3 c = amb * (0.34 + 0.5 * d.y) + vec3(1.0, 0.975, 0.93) * 0.70 * (sun * 0.92 + 0.08) * (0.45 + 0.55 * d.y); float al = 1.0 - exp(-d.x * st * 2.8); col += T * al * c; T *= 1.0 - al; }
    else if (rn > 0.03) { float sn = smoothstep(-0.35, 0.05, p.y / BK - uFz); float tx = texture(u3, vec3(p.x * 1.6, p.y * 0.22 + uTime * 0.9, p.z * 1.6)).r; float al = 1.0 - exp(-st * rn * (0.16 + 0.75 * smoothstep(0.45, 0.85, tx))); col += T * al * mix(vec3(0.36, 0.47, 0.64), vec3(0.93, 0.96, 1.0), sn); T *= 1.0 - al; }
    t += st * (d.x < 0.02 ? 1.1 : 0.85);
  }
  outC = vec4(col * mix(1.0, 0.76, uDark), 1.0 - T);
}`);
/* ---------- Orte auf dem Block, Piste, Windpfeile ---------- */
const bPos = (la, lo, up) => { const [s, t] = AR.toBlk(S.cas, la, lo), h = mapB[S.cas] && mapB[S.cas].h ? (() => { const i = Math.round(clamp((s / AR.BL + 0.5) * (MW - 1), 0, MW - 1)), j = Math.round(clamp((0.5 - t / AR.BW) * (MH - 1), 0, MH - 1)); return mapB[S.cas].h[j * MW + i]; })() : 0; return V(s / BU, h * BK + (up || 0), -t / BU); };
const SITES = group(BLK), siteM = [new T.MeshBasicMaterial({ color: '#ffffff' }), new T.MeshBasicMaterial({ color: COL.mk })], SITE = [...Array(5)].map(() => { const g = group(SITES); mesh(new T.CylinderGeometry(0.05, 0.05, 1.3, 8), siteM[0], g, [0, 0.65, 0]); mesh(new T.SphereGeometry(0.24, 20, 14), siteM[0], g, [0, 1.4, 0]); g.traverse(o => { o.renderOrder = 16; }); return g; });
const PORT = group(BLK), RWS = group(PORT), WA = [0, 0.5, 1, 1.5, 2, 3].map((z, i) => { const a = arrow('#ffd23f', i ? 0.07 : 0.1); a.z = z; PORT.add(a); return a; }), MAST = mesh(new T.CylinderGeometry(0.03, 0.03, 1, 8), new T.MeshBasicMaterial({ color: '#ffffff' }), PORT); let rwK = '';
const portPos = () => { const c = AR.city(S.apt); return bPos(c.lat, c.lon, 0.03); }, brgV = b => { const a = (b - AR.BLK[S.cas].a) * DEG; return V(Math.cos(a), 0, Math.sin(a)); };      // wahre Richtung → Richtung im Block
function buildRwy() { const k = S.apt; if (rwK === k) return; rwK = k; while (RWS.children.length) RWS.remove(RWS.children[0]); AR.PORTS[S.apt].rw.forEach((b, i) => { const c = canvasTex(64, 512), g = c.g; g.fillStyle = '#2b3038'; g.fillRect(0, 0, 64, 512); g.fillStyle = '#fff'; for (let y = 60; y < 460; y += 44) g.fillRect(29, y, 6, 26); for (const y of [12, 476]) for (let x = 6; x < 60; x += 9) g.fillRect(x, y, 5, 24); c.t.needsUpdate = true; const m = mesh(new T.PlaneGeometry(0.34, 3).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: c.t }), RWS), d = brgV(b); m.rotation.y = Math.atan2(-d.x, -d.z); m.position.y = 0.04 + i * 0.01; m.renderOrder = 6; }); }
const HSC = 1.7;                                                               // Einheiten je km Höhe für die Windpfeile (gestreckt, damit man sie einzeln sieht)
function updSites() {
  const hill = S.mode === 'hill'; SITES.visible = hill; PORT.visible = !hill; if (hill) { const L = AR.BLK[S.cas].pts; SITE.forEach((g, i) => { g.visible = i < L.length; if (g.visible) { g.position.copy(bPos(L[i][1], L[i][2])); g.children.forEach(m => { m.material = siteM[L[i][0] === S.pt ? 1 : 0]; }); g.scale.setScalar(phone() ? 1.5 : 1); } }); return; }
  const q = BLOCK.now.q, p = portPos(); PORT.position.copy(p); buildRwy(); const far = S.view === 'map'; RWS.scale.setScalar(far ? 2 : 1); MAST.scale.y = far ? 0.001 : 3 * HSC; MAST.position.y = 1.5 * HSC;
  for (const a of WA) { const u = q.up.find(x => x.z === a.z), kt = a.z ? u.kt : q.ff, dd = a.z ? u.dd : q.dd, L = 0.5 + kt / 14 * (far ? 1.6 : 1), d = brgV(dd + 180); a.visible = kt > 2 && (!far || a.z === 0 || a.z === 1); a.set(V(0, 0.35 + a.z * (far ? 0.4 : HSC), 0).addScaledVector(d, far ? 0 : -L / 2 * 0), d, L); a.userData.col(ktCol(kt, _fc).getStyle()); }
}
