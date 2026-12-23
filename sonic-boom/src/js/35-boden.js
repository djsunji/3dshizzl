// Knall über Land. Bild in km, Höhen doppelt so gross gezeichnet (VZ). Das Flugzeug ist stark vergrössert, Kegel, Strahlen und Knallteppich sind gerechnet.
const GND = group(scene), VZ = 2, CG = { boom: '#ff5a3c', mild: '#ffc233', soft: '#38d6a0', cone: '#8fd0ff', ray: '#ffe27a' };
const gU = { uSea: { value: 0 }, uDark: { value: 0 }, uSun: { value: SUN } };
const GROUND = mesh(new T.PlaneGeometry(1400, 1400, 1, 1).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: gU, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `varying vec3 vP; uniform float uSea, uDark; uniform vec3 uSun;
float h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 6; i++) { s += a * vn(p); p = p * 2.03 + 7.1; a *= 0.5; } return s; }
void main(){
  vec2 g = vP.xz; float px = length(fwidth(g));
  float hill = fb(g * 0.035 + 3.0), e = 0.6, hx = fb((g + vec2(e, 0.0)) * 0.035 + 3.0), hz = fb((g + vec2(0.0, e)) * 0.035 + 3.0);
  vec3 n = normalize(vec3((hill - hx) * 9.0, 1.0, (hill - hz) * 9.0)); float li = 0.72 + 0.42 * (dot(n, uSun) - uSun.y);
  vec2 c = floor(g * vec2(0.62, 0.8) + vn(g * 0.5) * 0.8); float r = mix(h2(c), 0.5, smoothstep(0.35, 1.3, px));
  vec3 f = mix(vec3(0.17, 0.27, 0.10), vec3(0.42, 0.40, 0.19), r); f = mix(f, vec3(0.25, 0.33, 0.12), smoothstep(0.3, 0.7, vn(g * 0.21)) * 0.55);
  float wood = smoothstep(0.50, 0.56, fb(g * 0.07 + 4.0)); f = mix(f, vec3(0.05, 0.115, 0.055), wood * 0.92);
  float town = smoothstep(0.74, 0.86, vn(g * 0.075 + 21.0)) * smoothstep(0.40, 0.62, fb(g * 0.8)); f = mix(f, vec3(0.40, 0.38, 0.35), town * 0.6);
  float river = abs(fb(g * 0.012 + 11.0) - 0.47); f = mix(f, vec3(0.13, 0.25, 0.36), smoothstep(0.0036, 0.0022, river)); f *= li;
  float coast = 74.0 + 9.0 * (fb(vec2(g.y * 0.03, 2.0)) - 0.5) + 3.0 * (vn(vec2(g.y * 0.35, 8.0)) - 0.5) - g.x, sea = uSea * smoothstep(-0.25, 0.25, coast);
  vec3 w = mix(vec3(0.10, 0.36, 0.44), vec3(0.025, 0.12, 0.24), smoothstep(0.0, 14.0, coast)); w += 0.02 * (vn(g * 1.7) - 0.5) + 0.018 * (fb(g * 0.05) - 0.5); f = mix(f, mix(vec3(0.72, 0.68, 0.52), w, smoothstep(0.15, 0.9, coast)), sea);
  vec3 hor = vec3(0.70, 0.81, 0.92); float d = length(g); vec3 col = mix(f, hor, smoothstep(150.0, 640.0, d) * 0.96);
  col = mix(col, col * vec3(0.18, 0.23, 0.36), uDark); gl_FragColor = vec4(col, 1.0);
  #include <encodings_fragment>
}` }), GND); GROUND.renderOrder = -9;
themeHooks.push(d => { gU.uDark.value = d ? 0.72 : 0; });

/* ---------- Strahlen, nach Machzahl und Winkel gemerkt: gleichmässig in der Zeit abgetastet ---------- */
const RAYS = {}, NPH = 73, PHS = Array.from({ length: NPH }, (_, i) => { const u = i / (NPH - 1) * 2 - 1; return u * 172; });
function rayT(M, h, ph) {                                                 // [x, y, z] (km) je Sekunde Alter; end: Alter am Ende
  const k = M.toFixed(2) + '|' + h.toFixed(0) + '|' + Math.abs(ph).toFixed(2); let r = RAYS[k]; if (r) return r; const q = BM.ray(+M.toFixed(2), h, Math.abs(ph), { dz: 120, top: h + 6500, ymax: 95000 }), P = q.P, end = P[P.length - 1][3], n = Math.max(2, Math.ceil(end) + 1), A = new Float32Array(n * 3); let j = 1; for (let i = 0; i < n; i++) { const t = i / (n - 1) * end; while (j < P.length - 1 && P[j][3] < t) j++; const a = P[j - 1], b = P[j], u = clamp((t - a[3]) / Math.max(1e-6, b[3] - a[3]), 0, 1); for (let c = 0; c < 3; c++) A[i * 3 + c] = lerp(a[c], b[c], u) / 1000; }
  return RAYS[k] = { A, n, end, hit: q.hit };
}
const rayAt = (r, a, out) => { const u = clamp(a / r.end, 0, 1) * (r.n - 1), i = Math.min(r.n - 2, Math.floor(u)), f = u - i, A = r.A; for (let c = 0; c < 3; c++) out[c] = lerp(A[i * 3 + c], A[i * 3 + 3 + c], f); return out; };

/* ---------- Kegel: Fläche aller Wellenfronten, die jetzt unterwegs sind. Endet am Boden oder verblasst oben und seitlich ---------- */
const KA = 34, CONE = (() => {
  const g = new T.BufferGeometry(), n = KA * NPH, idx = []; g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('aA', new T.BufferAttribute(new Float32Array(n * 2), 2).setUsage(T.DynamicDrawUsage)); for (let i = 0; i + 1 < KA; i++) for (let j = 0; j + 1 < NPH; j++) { const a = i * NPH + j; idx.push(a, a + 1, a + NPH, a + 1, a + NPH + 1, a + NPH); } g.setIndex(idx);
  const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uC: { value: lin(CG.cone) } }, vertexShader: 'attribute vec2 aA; varying vec2 vA; varying vec3 vN, vV; void main(){ vA = aA; vec4 p = modelViewMatrix * vec4(position, 1.0); vV = p.xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'varying vec2 vA; varying vec3 vV; uniform vec3 uC; void main(){ vec3 n = normalize(cross(dFdx(vV), dFdy(vV))); float f = 1.0 - abs(dot(n, normalize(vV))); float r = abs(fract(vA.y) - 0.5) * 2.0; float w = fwidth(vA.y) * 1.6; float l = smoothstep(1.0 - w - 0.05, 1.0, r); gl_FragColor = vec4(mix(uC, vec3(1.0), 0.35 * l), vA.x * (0.15 + 0.38 * f * f + 0.22 * l)); \n#include <encodings_fragment>\n}' })); m.frustumCulled = false; m.renderOrder = 5; GND.add(m); return m;
})();
const HITL = (() => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(NPH * 2 * 3), 3).setUsage(T.DynamicDrawUsage)); const I = []; for (let i = 0; i + 1 < NPH; i++) I.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); g.setIndex(I); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide, transparent: true, opacity: 0.95, depthTest: false, depthWrite: false, toneMapped: false })); m.frustumCulled = false; m.renderOrder = 7; GND.add(m); return m; })();
const fr = { hit: [], any: false }, q3 = [0, 0, 0];
function setCone(fl, t) {
  const P = CONE.geometry.attributes.position, Q = CONE.geometry.attributes.aA, H = HITL.geometry.attributes.position; fr.hit = []; fr.any = false; let n = 0, first = null;
  for (let j = 0; j < NPH; j++) {
    const ph = PHS[j], sg = Math.sign(ph) || 1; let end = 0, r = null, tm = 110; for (let a = 0; a <= tm; a += 1) { const te = t - a; if (te < 0) break; const f = fl.at(te); if (f.M < 1.02) break; r = rayT(f.M, fl.h, ph); if (r.end <= a) break; end = a; }
    let hit = false; if (end > 0) { const f = fl.at(t - end); r = rayT(f.M, fl.h, ph); const lo = end; if (r.hit && r.end < lo + 1.2) { let a0 = lo, a1 = lo + 1; for (let i = 0; i < 9; i++) { const m = (a0 + a1) / 2; if (t - m < 0) { a1 = m; continue; } const g1 = rayT(fl.at(t - m).M, fl.h, ph); if (g1.end > m) a0 = m; else a1 = m; } end = a0; hit = true; } }
    for (let i = 0; i < KA; i++) { const a = end * Math.pow(i / (KA - 1), 1.15), f = fl.at(Math.max(0, t - a)), k = i * NPH + j; if (end > 0) { rayAt(rayT(f.M, fl.h, ph), a, q3); P.setXYZ(k, f.X / 1000 + q3[0], q3[2] * VZ, q3[1] * sg); } else P.setXYZ(k, f.X / 1000, fl.h / 1000 * VZ, 0); const up = Math.abs(ph) > 90 ? smooth(180 - Math.abs(ph), 8, 90) : 1, far = hit ? 1 : 1 - smooth(i / (KA - 1), 0.45, 1); Q.setXY(k, end > 0 ? up * far * smooth(i, 0, 2) : 0, a / 6); }
    const k = (KA - 1) * NPH + j, x = P.getX(k), z = P.getZ(k), w = 0.55; if (hit && Math.abs(ph) < 80) { if (first === null) first = j; for (let i = n; i <= j; i++) if (!fr.any || i === j) { H.setXYZ(2 * i, x - w, 0.06, z); H.setXYZ(2 * i + 1, x + w, 0.06, z); } n = j + 1; fr.any = true; fr.hit.push([x, z]); } else if (fr.any) { const l = fr.hit[fr.hit.length - 1]; for (const c of [0, 1]) H.setXYZ(2 * j + c, l[0], 0.06, l[1]); }
  }
  P.needsUpdate = Q.needsUpdate = H.needsUpdate = true; HITL.visible = fr.any; CONE.visible = S.cone;
}

/* ---------- Knallteppich: Auftrefforte aller Sendezeitpunkte, erscheint, sobald der Knall da ist ---------- */
const cU = { uT: { value: 0 }, uOn: { value: 1 } }; let CARP = null;
const heat = p => { const s = [['#38d6a0', 0], ['#ffd84a', 0.8], ['#ff9a2e', 1.5], ['#ff4a35', 2.3], ['#c4123a', 4.5]]; let i = 1; while (i < s.length - 1 && p > s[i][1]) i++; return new T.Color(s[i - 1][0]).lerp(new T.Color(s[i][0]), clamp((p - s[i - 1][1]) / (s[i][1] - s[i - 1][1]), 0, 1)); };
function buildCarpet(fl) {
  if (CARP) { GND.remove(CARP); CARP.geometry.dispose(); CARP = null; } const NJ = 25, cache = {}, rows = [], soft = S.ac === 'x59';
  for (const p of fl.L) { if (p.M < fl.Mc * 1.0008) { rows.push(null); continue; } const k = p.M.toFixed(3); let r = cache[k]; if (!r) { const e = BM.edge(p.M, fl.h); r = []; for (let j = 0; j < NJ; j++) { const u = Math.abs(j / (NJ - 1) * 2 - 1), sg = j < (NJ - 1) / 2 ? -1 : 1; if (u > 0.999) r.push([e.x, sg * e.y, e.t]); else { const q = BM.ray(p.M, fl.h, e.ph * Math.sin(u * Math.PI / 2) * 0.9995, { dz: 150, ymax: 4e5 }); r.push([q.x, sg * q.y, q.t]); } } const c = Math.max(e.y, 1); const b = soft ? null : BM.boom(S.ac, p.M, fl.h, 0); for (const q of r) q.push(soft ? 0.05 : b.dp / BM.PSF * (1 - 0.38 * (q[1] / c) ** 2)); cache[k] = r; } rows.push(r.map(q => [(p.X + q[0]) / 1000, q[1] / 1000, p.t + q[2], q[3]])); }
  const pos = [], col = [], tH = [], I = []; let prev = -1, base = 0; const fo = BM.focus(fl);
  rows.forEach((r, i) => { if (!r) { prev = -1; return; } for (let j = 0; j < NJ; j++) { const q = r[j]; let f = 1; if (fo && rows[i - 1] && rows[i + 1]) { const st = Math.abs(rows[i + 1][j][0] - rows[i - 1][j][0]) / 2 / (fl.L[i].V * fl.dt / 1000); f = clamp(Math.pow(Math.max(st, 0.03), -0.42), 0.8, 3); } pos.push(q[0], 0.03, q[1]); const c = heat(q[3] * f).convertSRGBToLinear(); col.push(c.r, c.g, c.b); tH.push(q[2]); } if (prev === i - 1 && i > 0 && base >= NJ) for (let j = 0; j + 1 < NJ; j++) { const a = base - NJ + j; I.push(a, a + 1, a + NJ, a + 1, a + NJ + 1, a + NJ); } prev = i; base += NJ; });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('aT', new T.Float32BufferAttribute(tH, 1)); g.setIndex(I); fl.rows = rows; fl.fo = fo;
  CARP = new T.Mesh(g, new T.ShaderMaterial({ uniforms: cU, transparent: true, depthWrite: false, depthTest: false, side: T.DoubleSide, vertexColors: true, vertexShader: 'attribute float aT; varying float vT; varying vec3 vC; void main(){ vT = aT; vC = color; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying float vT; varying vec3 vC; uniform float uT, uOn; void main(){ float a = uT - vT; if (a < 0.0) discard; float n = exp(-a / 7.0); gl_FragColor = vec4(mix(vC, vec3(1.0, 0.95, 0.85), n * 0.45), (0.50 + 0.35 * n) * uOn); \n#include <encodings_fragment>\n}' })); CARP.frustumCulled = false; CARP.renderOrder = 1; GND.add(CARP);
}

/* ---------- Schallstrahlen eines Senders: wachsen mit dem Alter ---------- */
const RAYL = { g: group(GND), U: { uT: { value: 0 } }, key: '' }, rayMat = new T.ShaderMaterial({ uniforms: RAYL.U, transparent: true, depthWrite: false, vertexShader: 'attribute float aT; varying float vT; attribute vec3 color; varying vec3 vC; void main(){ vT = aT; vC = color; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying float vT; varying vec3 vC; uniform float uT; void main(){ float a = uT - vT; if (a < 0.0) discard; gl_FragColor = vec4(mix(vC, vec3(1.0), exp(-a / 3.0)), 0.92); \n#include <encodings_fragment>\n}' });
function buildRays(fl) {
  const g = RAYL.g; while (g.children.length) { g.children[0].geometry.dispose(); g.remove(g.children[0]); } if (!S.rays) return; const list = [], hitC = lin(CG.ray), up = lin('#7fb8ff');
  if (fl.kind === 'acc') { for (let i = 0; i < fl.L.length; i += 5) { const p = fl.L[i]; if (p.M > 1.02 && p.t < 330) list.push([p, 0]); } } else { const i = Math.round((-20000 - fl.x0) / Math.max(1, fl.L[1].X - fl.L[0].X)), p = fl.L[clamp(i, 2, fl.L.length - 1)], e = BM.edge(p.M, fl.h), pe = e ? e.ph : 0; for (let k = -4; k <= 4; k++) if (e || k === 0) list.push([p, k / 4 * pe * 0.998]); for (const d of e ? [5, 12, 20, 30] : [15, 30, 45, 60]) for (const s of [1, -1]) list.push([p, s * (pe + d)]); }
  for (const [p, ph] of list) { const q = BM.ray(p.M, fl.h, ph, { dz: 100, top: fl.h + 4000, ymax: 95000 }), P = q.P.filter((_, i) => i % 3 === 0 || i === q.P.length - 1).map(a => V((p.X + a[0]) / 1000, a[2] / 1000 * VZ + 0.05, a[1] / 1000)); if (P.length < 3) continue; const n = Math.min(90, P.length * 2), cu = new T.CatmullRomCurve3(P, false, 'catmullrom', 0.1), tg1 = new T.TubeGeometry(cu, n, fl.kind === 'acc' ? 0.20 : 0.34, 5), A = [], C = [], tt = q.P[q.P.length - 1][3]; const c = q.hit ? hitC : up; for (let i = 0; i <= n; i++) for (let j = 0; j <= 5; j++) { A.push(p.t + tt * i / n); C.push(c.r, c.g, c.b); } tg1.setAttribute('aT', new T.Float32BufferAttribute(A, 1)); tg1.setAttribute('color', new T.Float32BufferAttribute(C, 3)); const m = new T.Mesh(tg1, rayMat); m.renderOrder = 6; m.frustumCulled = false; g.add(m); }
}

/* ---------- Beobachter: Häuser mit Mast und Ring ---------- */
const PIN = ['A', 'B', 'C'].map(n => { const g = group(GND), wall = mStd('#f1ece2', { roughness: 0.9 }), roof = mStd('#a8482f', { roughness: 0.8 }), house = group(g), boat = group(g); for (const [x, z, r] of [[0, 0, 0.3], [1.5, 1.0, 1.2], [-1.2, 1.3, 0.8], [0.6, -1.5, 2.1], [-1.6, -0.7, 0.1]]) { const h = group(house, [x, 0, z]); h.rotation.y = r; mesh(new T.BoxGeometry(1.0, 0.7, 0.75), wall, h, [0, 0.35, 0]); const s = new T.Shape(); s.moveTo(-0.45, 0); s.lineTo(0.45, 0); s.lineTo(0, 0.45); s.closePath(); const d = mesh(new T.ExtrudeGeometry(s, { depth: 1.1, bevelEnabled: false }).rotateY(Math.PI / 2), roof, h, [-0.55, 0.7, 0]); void d; }
  { const s = new T.Shape(); s.moveTo(-2, 0.5); s.lineTo(-1.7, 0); s.lineTo(1.6, 0); s.lineTo(2.3, 0.55); s.closePath(); mesh(new T.ExtrudeGeometry(s, { depth: 0.8, bevelEnabled: false }).translate(0, 0, -0.4), mStd('#1f3d66', { roughness: 0.6 }), boat); mesh(new T.BoxGeometry(0.8, 0.8, 0.6), wall, boat, [-1.1, 0.9, 0]); boat.rotation.y = 0.6; }
  const ring = mesh(new T.RingGeometry(0.90, 1, 64).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, depthTest: false, toneMapped: false }), g, [0, 0.08, 0]); ring.renderOrder = 8; const disc = mesh(new T.CircleGeometry(3.8, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: lin('#ffffff'), transparent: true, opacity: 0.32, depthWrite: false, depthTest: false }), g, [0, 0.05, 0]); disc.renderOrder = 2; house.scale.setScalar(1.7); boat.scale.setScalar(1.6); return { n, g, house, boat, ring, disc, x: 0, z: 0, th: null, on: true, dp: 0 }; });
// Zeitpunkt des Knalls an einem Ort: früheste Zelle des Teppichs, die ihn enthält
function hitAt(fl, x, z) {
  let b = null; const R = fl.rows; for (let i = 1; i < R.length; i++) { const p = R[i - 1], q = R[i]; if (!p || !q) continue; const row = (r, zz) => { const n = r.length - 1; if (Math.abs(zz) > r[n][1]) return null; let j = 1; while (r[j][1] < zz) j++; const u = (zz - r[j - 1][1]) / Math.max(1e-9, r[j][1] - r[j - 1][1]); return [0, 2, 3].map(k => lerp(r[j - 1][k], r[j][k], u)); }, a = row(p, z), c = row(q, z); if (!a || !c || (a[0] - x) * (c[0] - x) > 0) continue; const u = (x - a[0]) / ((c[0] - a[0]) || 1e-9), t = lerp(a[1], c[1], u), k = Math.abs(c[0] - a[0]) / (fl.L[i].V * fl.dt / 1000); if (!b || t < b.t) b = { t, dp: lerp(a[2], c[2], u) * (fl.kind === 'acc' ? clamp(Math.pow(Math.max(k, 0.03), -0.42), 1, 3) : 1), i }; }
  return b;
}
const FL = { px: { value: 1 }, t: { value: 0 }, f: null, key: '' };
function plan() {                                                         // Flug neu rechnen, wenn sich etwas ändert
  const k = [S.ac, S.kind, S.M, S.ft].join('|'), rk = k + S.rays; if (FL.key !== k) {
    FL.key = k; const h = S.ft * 1000 * BM.FT, fl = BM.flight(S.kind, S.M, h), Mc = fl.Mc, on = S.kind === 'steady' ? S.M > Mc * 1.0005 : true; buildCarpet(fl); FL.f = fl; fl.on = on; fl.e = BM.edge(S.M, h); fl.b = S.ac === 'x59' ? null : BM.boom(S.ac, S.M, h, 0); fl.u = on && S.M > Mc ? BM.ray(S.M, h, 0) : null; if (S.t > fl.T) S.t = 0; gU.uSea.value = S.kind === 'dec' ? 1 : 0;
    const pos = S.kind === 'steady' ? [[25, 0], [25, 28], [25, 62]] : S.kind === 'acc' ? [[fl.fo ? fl.fo.x / 1000 + 0.25 : 0, 0], [45, 0], null] : [[-35, 0], [88, 0], null]; PIN.forEach((p, i) => { const q = pos[i]; p.on = !!q; p.g.visible = p.on; if (!q) return; p.x = q[0]; p.z = q[1]; p.g.position.set(p.x, 0, p.z); p.hit = hitAt(fl, p.x, p.z); p.boat.visible = S.kind === 'dec' && i === 0; p.house.visible = !p.boat.visible; });
  }
  if (RAYL.key !== rk) { RAYL.key = rk; buildRays(FL.f); }
}
const PLANE = group(GND), DROP = mesh(new T.CylinderGeometry(0.10, 0.10, 1, 6).translate(0, 0.5, 0), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, toneMapped: false }), GND), PSH = mesh(new T.CircleGeometry(1.1, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0x0b1220, transparent: true, opacity: 0.55, depthTest: false }), GND); PSH.renderOrder = 3;
const FOC = mesh(new T.PlaneGeometry(0.9, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: lin('#ffffff'), transparent: true, opacity: 0.85, depthTest: false, depthWrite: false, toneMapped: false }), GND); FOC.renderOrder = 4; FOC.visible = false;
const SPD = 20;                                                           // Zeitraffer
function planePos() { const f = FL.f.at(S.t); return V(f.X / 1000, FL.f.h / 1000 * VZ, 0); }
function placeGnd(dt) {
  plan(); const fl = FL.f; if (S.play) { S.t += dt * SPD; if (S.t > fl.T) S.t = fl.T, FL.wait = (FL.wait || 0) + dt; if (FL.wait > 2.2) { S.t = 0; FL.wait = 0; } } S.t = clamp(S.t, 0, fl.T);
  const a = craft(S.ac); if (a.parent !== PLANE) { while (PLANE.children.length) PLANE.remove(PLANE.children[0]); PLANE.add(a); } a.position.set(0, 0, 0); a.rotation.set(0, 0, 0); const len = BM.AC[S.ac].len; PLANE.scale.setScalar((S.ac === 'conc' ? 11 : 8.5) / len); const p = planePos(); PLANE.position.copy(p); PLANE.rotation.z = 0.02;
  DROP.position.set(p.x, 0, 0); DROP.scale.y = p.y - 0.5; PSH.position.set(p.x, 0.04, 0); setCone(fl, S.t); cU.uT.value = S.t; cU.uOn.value = S.carpet ? 1 : 0.0; RAYL.U.uT.value = S.t; RAYL.g.visible = S.rays; FOC.visible = false;
  for (const q of PIN) { if (!q.on) continue; q.g.visible = S.view !== 'house' || q === PIN[0]; const a1 = q.hit ? S.t - q.hit.t : -1, on = a1 >= 0; q.ago = a1; q.ring.visible = on && a1 < 26; if (q.ring.visible) { q.ring.scale.setScalar(3.8 + a1 * 0.34); q.ring.material.opacity = 1 - a1 / 26; } q.disc.material.color.copy(lin(on ? S.ac === 'x59' ? CG.soft : CG.boom : '#ffffff')); q.disc.material.opacity = on ? 0.6 : 0.32; }
}

/* ---------- Anhören: Druckverlauf am Boden als Ton ---------- */
let AU = null, auT = 0;
function listen() {
  try { AU = AU || new (window.AudioContext || window.webkitAudioContext)(); AU.resume(); } catch (e) { return; }
  const soft = S.ac === 'x59', b = soft ? null : BM.boom(S.ac, Math.max(S.M, BM.cutoff(S.ft * 304.8) + 0.02), S.ft * 304.8, 0), dur = soft ? 0.16 : b.dt * 1.0, sr = AU.sampleRate, u = BM.aged(S.ac, 1), n = Math.round(sr * 1.6), buf = AU.createBuffer(1, n, sr), d = buf.getChannelData(0), L = BM.X1 - BM.X0, x0 = -0.55, len = 2.2, amp = soft ? 0.5 : clamp(b.dp / 95, 0.3, 1.3); let lp = 0, lp2 = 0, hp = 0, pv = 0; const k = 1 - Math.exp(-TAU * (soft ? 45 : 900) / sr);
  for (let i = 0; i < n; i++) { const x = x0 + (i / sr - 0.05) / dur * len, j = (x - BM.X0) / L * (BM.NX - 1), v = j > 0 && j < BM.NX - 1 ? lerp(u[Math.floor(j)], u[Math.floor(j) + 1], j % 1) * 3 : 0; lp += (v - lp) * k; lp2 += (lp - lp2) * k; hp = 0.9965 * (hp + lp2 - pv); pv = lp2; d[i] = Math.tanh(hp * amp * 1.4) * 0.9; }
  const s = AU.createBufferSource(); s.buffer = buf; s.connect(AU.destination); s.start(); auT = performance.now();
}
