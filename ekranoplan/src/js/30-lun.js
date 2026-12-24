// Das Lun (MD-160): Rumpf mit Stufe, acht Triebwerke auf dem vorderen Träger, Flügel mit Klappen und Endplatten, T-Leitwerk, Hydroski.
// Länge, Spannweite, Höhe und Flügelfläche sind Quellenwerte, die übrigen Formen nach Fotos geschätzt. Bauachsen: x nach hinten vom Bug, s nach rechts, z über dem Kiel.
const SHIP = group(scene), LUNG = group(SHIP), BODY = group(LUNG, [LUN.cg, 0, 0]);
SHIP.rotation.order = 'YZX';
const P3 = (x, s, z) => V(-x, z, s);                                      // Bauachsen → Bild (Bug nach +x); BODY verschiebt den Schwerpunkt in die Mitte
const PAINT = { up: '#939d98', low: '#4d7167', dk: '#454d50', wing: '#89938f' };
// Blechhaut: Spanten- und Plattenfugen, Nietreihen, ausgeblichener Lack, Salz- und Rostläufer, Russ hinter den Rohren. Arbeitet in den Koordinaten des Netzes.
// art 0 = Rumpf, 1 = Tragflächen, 2 = Rohre und Gondeln, 3 = Frachtschiff
const HAUT_GL = 'varying vec3 vHp;\nfloat hh(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }\nfloat hn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hh(i), hh(i + vec2(1, 0)), f.x), mix(hh(i + vec2(0, 1)), hh(i + vec2(1, 1)), f.x), f.y); }\nfloat hf(vec2 p){ return hn(p) * 0.5 + hn(p * 2.1 + 3.7) * 0.3 + hn(p * 4.3 + 9.1) * 0.2; }\nfloat fuge(float v, float b){ float w = fwidth(v), a = abs(fract(v - 0.5) - 0.5); return (1.0 - smoothstep(b, b + w * 1.4, a)) * clamp(1.4 - w * 5.0, 0.0, 1.0); }\n';
const HAUT_ART = [
  `float x = -vHp.x, z = vHp.y, fu = max(fuge(x / 2.6, 0.0022), 0.75 * fuge(z / 1.32 + 0.2 + 0.5 * mod(floor(x / 7.8), 2.0), 0.0045)), feld = hh(vec2(floor(x / 2.6 + 0.5), floor(z / 1.32 + 0.7))), al = hf(vec2(x * 0.32, z * 0.7)), lf = hn(vec2(x * 4.2, z * 0.22)) * hn(vec2(x * 1.1, 3.0));
float russ = smoothstep(24.0, 30.0, x) * (1.0 - smoothstep(58.0, 66.0, x)) * smoothstep(7.0, 7.9, z) * (1.0 - smoothstep(8.4, 10.0, z)) * (0.35 + 0.65 * hf(vec2(x * 0.5, vHp.z * 1.4))), nass = 1.0 - smoothstep(2.3, 3.4, z);
diffuseColor.rgb *= (0.93 + 0.11 * feld) * (0.80 + 0.36 * al) * (1.0 - 0.27 * fu); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.26, 0.15, 0.085), smoothstep(0.36, 0.62, lf) * smoothstep(7.6, 4.0, z) * 0.34); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.11, 0.10, 0.09), russ * 0.6); diffuseColor.rgb *= 1.0 - 0.14 * nass; hRau = -0.16 * nass + 0.14 * al;`,
  `float x = -vHp.x, y = vHp.z, fu = max(fuge(y / 2.2, 0.0026), 0.8 * fuge(x / 1.55 + abs(y) * 0.08, 0.0036)), al = hf(vec2(x * 0.5, y * 0.35)), feld = hh(floor(vec2(x / 1.55 + abs(y) * 0.08 + 0.5, y / 2.2 + 0.5))), st = hn(vec2(y * 3.1, x * 0.2));
diffuseColor.rgb *= (0.94 + 0.10 * feld) * (0.80 + 0.34 * al) * (1.0 - 0.27 * fu) * (0.92 + 0.12 * st); hRau = 0.12 * al;`,
  `float x = vHp.x, w = atan(vHp.z, vHp.y), fu = max(fuge(x / 1.15 + 0.3, 0.007), 0.6 * fuge(w / 1.0472, 0.003)), al = hf(vec2(x * 0.7, w * 1.6)), un = smoothstep(-0.2, -1.0, vHp.y);
diffuseColor.rgb *= (0.78 + 0.38 * al) * (1.0 - 0.2 * fu) * (1.0 - 0.16 * un * hn(vec2(x * 3.0, w * 2.0))); hRau = 0.12 * al;`,
  `float x = vHp.x, z = vHp.y, al = hf(vec2(x * 0.3, z * 0.6)), lf = hn(vec2(x * 2.6, z * 0.16)) * hn(vec2(x * 0.7, 5.0)), fu = max(fuge(x / 3.1, 0.006), fuge(z / 1.9, 0.01));
diffuseColor.rgb *= (0.80 + 0.36 * al) * (1.0 - 0.22 * fu); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.30, 0.13, 0.06), smoothstep(0.34, 0.6, lf) * 0.42); hRau = 0.1 * al;`];
function haut(m, art) { m.extensions = { derivatives: true }; m.customProgramCacheKey = () => 'haut' + art; m.onBeforeCompile = s => {
  s.vertexShader = 'varying vec3 vHp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvHp = position;');
  s.fragmentShader = HAUT_GL + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat hRau = 0.0;\n{ ' + HAUT_ART[art] + ' }').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + hRau, 0.08, 1.0);'); }; return m; }
const M_UP = mStd('#ffffff', { vertexColors: true, roughness: 0.62, metalness: 0.05, envMapIntensity: 0.42, side: T.DoubleSide }), M_GREY = mStd(PAINT.wing, { roughness: 0.6, metalness: 0.08, envMapIntensity: 0.42, side: T.DoubleSide }), M_DK = mStd(PAINT.dk, { roughness: 0.6, metalness: 0.25 }), M_GLASS = mStd('#0c151d', { roughness: 0.12, metalness: 0.35, envMapIntensity: 1.3, side: T.DoubleSide }), M_METAL = mStd('#8d9294', { roughness: 0.38, metalness: 0.75, envMapIntensity: 1, side: T.DoubleSide }), M_WIN = mStd('#0c151d', { roughness: 0.12, metalness: 0.35, envMapIntensity: 1.3, side: T.DoubleSide, emissive: lin('#ffc873'), emissiveIntensity: 0 }), M_HOLE = mStd('#0a0d10', { roughness: 0.95, side: T.DoubleSide }), M_TUBE = mStd('#b4bbb5', { roughness: 0.55, metalness: 0.08 }), M_SCORCH = mStd('#57524b', { roughness: 0.9, side: T.DoubleSide }), M_RADOME = mStd('#8f8a78', { roughness: 0.7 });
for (const [m, a] of [[M_UP, 0], [M_GREY, 1], [M_TUBE, 2], [M_RADOME, 2]]) haut(m, a);
const M_BRU = M_WIN.clone(); M_BRU.emissive = lin('#7fc7a0');
const poly = (K, x) => { let i = 0; while (i < K.length - 2 && x > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], u = clamp((x - a[0]) / (b[0] - a[0]), 0, 1), w = u * u * (3 - 2 * u); return a[1] + (b[1] - a[1]) * (a[2] ? u : w); };
const HU = {
  keel: [[0, 4.1], [2.5, 2.2], [7, 0.7], [13, 0], [40, 0], [73.8, 5.0]], deck: [[0, 4.5], [2.5, 6.5], [6, 7.7], [11, 8.1], [55, 7.8], [66, 7.4], [73.8, 6.7]], half: [[0, 0.12], [2.5, 1.5], [7, 2.5], [14, 3.05], [48, 3.05], [62, 2.1], [73.8, 0.75]], chine: [[0, 4.2], [4, 3.0], [12, 1.75], [40, 1.35], [73.8, 5.3]], step: 40.2,
};
// Punkt auf der Rumpfhaut: v 0 = Kiel … 0.3 = Kimm … 1 = Deckmitte
function hull(x, v, off) {
  // Bug: runde Nase statt Schnabel, geht bei 8 m in die Spantrisse über
  const nb = x < 8, e = nb ? Math.sqrt(1 - Math.pow(1 - clamp(x, 0, 8) / 8, 2)) : 1, H8 = nb ? [poly(HU.keel, 8), poly(HU.deck, 8), poly(HU.half, 8), poly(HU.chine, 8)] : null;
  const k = nb ? lerp(4.7, H8[0], Math.pow(e, 1.7)) : poly(HU.keel, x) + (x > HU.step ? 0.42 * (1 - sstep(HU.step + 12, HU.step + 24, x)) : 0), d = nb ? lerp(4.95, H8[1], Math.pow(e, 1.15)) : poly(HU.deck, x), w = nb ? lerp(0.05, H8[2], Math.pow(e, 1.1)) : poly(HU.half, x), c = Math.max(k + 0.06, nb ? lerp(4.75, H8[3], Math.pow(e, 1.35)) : poly(HU.chine, x)), wc = w * 0.93; let s, z;
  if (v < 0.3) { const u = v / 0.3; s = wc * u; z = lerp(k, c, Math.pow(u, 1.25)); } else { const a = (v - 0.3) / 0.7 * PI / 2, e = 0.62, ca = Math.pow(Math.max(0, Math.cos(a)), e), sa = Math.pow(Math.sin(a), e); s = lerp(wc, w, sstep(0, 0.5, sa)) * ca; z = c + (d - c) * sa; }
  return off ? [s + off * Math.cos((v - 0.3) / 0.7 * PI / 2), z + off * Math.sin(Math.max(-0.4, (v - 0.3) / 0.7) * PI / 2)] : [s, z];
}
const cUp = lin(PAINT.up), cLow = lin(PAINT.low), cMix = new T.Color();
// Netz aus Ringen gleicher Punktzahl; col(p) gibt die Farbe
function loft(rings, mat, parent, col, closed) {
  const n = rings.length, m = rings[0].length, P = [], C = [], I = []; for (const r of rings) for (const p of r) { P.push(p.x, p.y, p.z); if (col) { const c = col(p); C.push(c.r, c.g, c.b); } }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < (closed ? m : m - 1); j++) { const a = i * m + j, b = i * m + (j + 1) % m; I.push(a, b, a + m, b, b + m, a + m); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); if (col) g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); const q = new T.Mesh(g, mat); q.castShadow = q.receiveShadow = true; if (parent) parent.add(q); return q;
}
const hullCol = p => { const u = sstep(2.75, 2.95, p.y - 0.018 * Math.max(0, -p.x - 40)); return cMix.copy(cLow).lerp(cUp, u); };
(() => {
  const ring = x => { const r = [], N = 34; for (let i = 0; i <= N; i++) { const [s, z] = hull(x, i / N); r.push(P3(x, s, z)); } for (let i = N - 1; i > 0; i--) { const [s, z] = hull(x, i / N); r.push(P3(x, -s, z)); } r.push(r[0].clone()); return r; };
  const X1 = [], X2 = []; for (let i = 0; i <= 46; i++) X1.push(HU.step * Math.pow(i / 46, 1.7)); for (let i = 0; i <= 40; i++) X2.push(lerp(HU.step + 0.02, 73.8, i / 40)); loft(X1.map(ring), M_UP, BODY, hullCol); loft(X2.map(ring), M_UP, BODY, hullCol);
  const st = ring(HU.step), s2 = ring(HU.step + 0.02); loft([st, s2], M_DK, BODY); const end = ring(73.8); loft([end, end.map(() => P3(74, 0, 5.85))], M_GLASS, BODY);
})();
// Fläche auf der Rumpfhaut: x von … bis, Höhe z von … bis, beide Seiten
const vAt = (x, z) => { let a = 0.3, b = 1; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (hull(x, m)[1] < z) a = m; else b = m; } return (a + b) / 2; };
function patch(x0, x1, z0, z1, mat, off, sides) { for (const sd of sides || [1, -1]) { const R_ = []; for (let i = 0; i <= 6; i++) { const x = lerp(x0, x1, i / 6), va = vAt(x, typeof z0 === 'function' ? z0(x) : z0), vb = vAt(x, typeof z1 === 'function' ? z1(x) : z1), r = []; for (let j = 0; j <= 6; j++) { const [s, z] = hull(x, lerp(va, vb, j / 6), off || 0.03); r.push(P3(x, sd * s, z)); } R_.push(r); } loft(R_, mat, BODY); } }
// Brücke: Aufbau über dem Bug mit Scheibenband
(() => {
  const K = [[4.4, 0.25, 7.0], [5.6, 1.55, 8.1], [7.0, 1.95, 9.15], [9.6, 1.95, 9.3], [13, 1.6, 8.9], [18, 0.9, 8.1]], sec = (x, w, top) => { const b = hull(x, 0.86)[1] - 0.5, r = []; for (let i = 0; i <= 24; i++) { const a = PI * i / 24, c = Math.cos(a), s = Math.sin(a); r.push(P3(x, w * Math.sign(c) * Math.pow(Math.abs(c), 0.6), b + (top - b) * Math.pow(s, 0.6))); } return r; }, at = x => { let i = 0; while (i < K.length - 2 && x > K[i + 1][0]) i++; const u = clamp((x - K[i][0]) / (K[i + 1][0] - K[i][0]), 0, 1); const h = n => { const p = K[i][n], q = K[i + 1][n], dx = K[i + 1][0] - K[i][0], m = j => j <= 0 || j >= K.length - 1 ? 0 : (K[j + 1][n] - K[j - 1][n]) / (K[j + 1][0] - K[j - 1][0]), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * p + (u3 - 2 * u2 + u) * dx * m(i) + (3 * u2 - 2 * u3) * q + (u3 - u2) * dx * m(i + 1); }; return [h(1), h(2)]; };
  const X = []; for (let x = 4.4; x <= 18; x += 0.4) X.push(x); loft(X.map(x => sec(x, ...at(x))), M_UP, BODY, hullCol);
  const pane = (x0, x1, a0, a1) => { const R_ = []; for (let i = 0; i <= 4; i++) { const x = lerp(x0, x1, i / 4), [w, top] = at(x), b = hull(x, 0.86)[1] - 0.5, r = []; for (let j = 0; j <= 6; j++) { const a = lerp(a0, a1, j / 6), c = Math.cos(a), s = Math.sin(a); r.push(P3(x - 0.02, (w + 0.03) * Math.sign(c) * Math.pow(Math.abs(c), 0.6), b + (top + 0.035 - b) * Math.pow(s, 0.6))); } R_.push(r); } loft(R_, M_BRU, BODY); };
  for (const m of [0, 1]) { const f = a => m ? PI - a : a; pane(5.72, 6.85, f(1.16), f(1.53)); pane(5.72, 6.85, f(0.72), f(1.1)); pane(6.1, 7.2, f(0.4), f(0.66)); pane(7.4, 8.5, f(0.4), f(0.64)); pane(8.75, 9.7, f(0.4), f(0.62)); }
})();
for (const x of [21, 24, 27, 34, 37, 41, 46, 49, 53, 56]) patch(x - 0.19, x + 0.19, 5.05, 5.45, M_WIN, 0.02); patch(18.6, 19.5, 3.9, 5.7, M_DK, 0.012); patch(58.4, 59.3, 4.9, 6.5, M_DK, 0.012);
// Spritzleisten am Bug
for (const sd of [1, -1]) { const a = [], b = []; for (let x = 2.4; x <= 21; x += 0.8) { const [s, z] = hull(x, 0.3); a.push(P3(x, sd * s, z)); b.push(P3(x, sd * (s + 0.34 * sstep(2.4, 5, x) * (1 - sstep(17, 21, x))), z - 0.1)); } loft([a, b], M_UP, BODY, hullCol); }

themeHooks.push(d => { M_WIN.emissiveIntensity = d ? 1.6 : 0; M_BRU.emissiveIntensity = d ? 0.22 : 0; });
const STAB = group(BODY), PLATES = group(BODY);                             // Höhenleitwerk und Endplatten, einzeln abnehmbar
/* ---------- Profilflächen ---------- */
const foil = (u, t) => t * 5 * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u * u * u - 0.1036 * u ** 4);
function profil(f, u0, u1, th, n) { const r = []; for (let i = 0; i <= n; i++) { const u = u1 + (u0 - u1) * (0.5 - 0.5 * Math.cos(PI * i / n)); r.push(f(u, foil(u, th))); } for (let i = 1; i <= n; i++) { const u = u0 + (u1 - u0) * (0.5 - 0.5 * Math.cos(PI * i / n)); r.push(f(u, -foil(u, th))); } r.push(r[0].clone()); return r; }
// Flügel: gleiche Lage wie im Rechennetz (Einstellwinkel, Wölbung, Drehpunkt der Klappen bei 75 % der Tiefe)
const wLE = t => lerp(LUN.xLE[0], LUN.xLE[1], t), wC = R.cAt, camb = (u, c) => LUN.zW + (0.35 - u) * c * Math.tan(LUN.inc * DEG) + 0.08 * u * (1 - u) * c;
const FLAPS = [];
for (const sd of [1, -1]) {
  const w = (t, u0, u1, n) => profil((u, h) => P3(wLE(t) + u * wC(t), sd * t * LUN.b / 2, camb(u, wC(t)) + h * wC(t)), u0, u1, lerp(0.13, 0.11, t), n), t0 = 2.4 / 22;
  loft([0, 0.25, 0.5, 0.75, 1].map(q => w(lerp(t0, 0.985, q), 0, 0.752, 22)), M_GREY, BODY);
  for (let k = 0; k < 6; k++) { const a = lerp(0.15, 0.975, k / 6) + 0.003, b = lerp(0.15, 0.975, (k + 1) / 6) - 0.003, H = P3(wLE(a) + 0.75 * wC(a), sd * a * 22, camb(0.75, wC(a))), H2 = P3(wLE(b) + 0.75 * wC(b), sd * b * 22, camb(0.75, wC(b))), g = group(BODY, H.toArray()), ax = H2.clone().sub(H).normalize().multiplyScalar(sd), rg = [a, b].map(t => w(t, 0.757, 1, 10).map(p => p.sub(H))); loft(rg, M_GREY, g); for (const r of rg) loft([r, r.map(() => r[Math.floor(r.length / 4)].clone())], M_GREY, g); FLAPS.push({ g, ax }); }
  // Endplatte mit Schwimmer
  const e = [0, 0.12, 0.3, 0.55, 0.8, 1].map(q => { const z0 = 0.15, r = []; const xl = 32.6, xr = 45.2, m = 26; for (let i = 0; i <= m; i++) { const u = i / m, x = lerp(xl, xr, u), up = camb(clamp((x - wLE(1)) / wC(1), 0, 1), wC(1)) + 1.05 * Math.sin(PI * clamp(u * 1.05, 0, 1)), lo = z0 + 1.7 * Math.pow(1 - sstep(0, 0.32, u), 1.6) + 0.5 * sstep(0.7, 1, u); r.push(P3(x, sd * (22 + (q === 0 ? -0.28 : q === 1 ? 0.28 : lerp(-0.42, 0.42, q)) * Math.sin(PI * clamp(u, 0.02, 0.98)) ** 0.5), q === 0 || q === 1 ? up : lerp(up, lo, 1) + 0)); } return r; });
  const N = 26, ringP = i => { const a = e[0][i], b = e[5][i], lo = e[2][i], r = []; const t = Math.sin(PI * clamp(i / N, 0.015, 0.985)) ** 0.5; for (let k = 0; k < 16; k++) { const w_ = k / 16 * TAU, s = Math.sin(w_), y = (a.y + lo.y) / 2 + (a.y - lo.y) / 2 * Math.sign(Math.cos(w_)) * Math.pow(Math.abs(Math.cos(w_)), 0.5), low = clamp((lo.y + 1.7 - y) / 1.7, 0, 1); r.push(V(a.x, y, sd * 22 + s * (0.2 + 0.4 * low) * t)); } r.push(r[0].clone()); return r; }; loft([...Array(N + 1)].map((_, i) => ringP(i)), M_UP, PLATES, hullCol);
}
/* ---------- Triebwerke auf dem vorderen Träger ---------- */
const NOZ = [], FANS = [], M_BRAND = mStd('#4a4541', { roughness: 0.55, metalness: 0.55, side: T.DoubleSide });
const LATHE = (P, n) => new T.LatheGeometry(P.map(([x, r]) => new T.Vector2(r, x)), n || 36).rotateZ(PI / 2);        // Achse nach −x (hinten)
const fanTex = (() => { const k = canvasTex(256, 256), g = k.g; g.fillStyle = '#15191c'; g.fillRect(0, 0, 256, 256); g.translate(128, 128); for (let i = 0; i < 30; i++) { g.rotate(TAU / 30); g.fillStyle = i % 2 ? '#4d565c' : '#69737a'; g.beginPath(); g.moveTo(24, -2); g.quadraticCurveTo(80, 8, 126, -4); g.lineTo(126, 15); g.quadraticCurveTo(80, 18, 24, 5); g.fill(); } g.fillStyle = '#9aa3a8'; g.beginPath(); g.arc(0, 0, 26, 0, TAU); g.fill(); g.fillStyle = '#e8edf0'; g.fillRect(4, -3, 20, 6); k.t.needsUpdate = true; return k.t; })();
for (const sd of [1, -1]) {
  loft([0.02, 0.3, 0.6, 1].map(q => profil((u, h) => P3(lerp(14.0, 14.8, q) + u * lerp(5.4, 4.4, q), sd * lerp(1.6, 10.9, q), lerp(7.05, 7.75, q) + h * 5), 0, 1, 0.2, 14)), M_GREY, BODY);
  for (let k = 0; k < 4; k++) {
    const s = sd * (3.65 + 2.02 * k), z = 8.05 + 0.13 * k, x = 12.9 + 0.12 * k, g = group(BODY, P3(x, s, z).toArray()); g.rotation.z = 2.5 * DEG;
    const c = mesh(LATHE([[-0.62, 0.7], [-0.78, 0.78], [-0.72, 0.87], [-0.4, 0.94], [0.9, 1.0], [3.2, 0.98], [4.7, 0.86], [4.95, 0.8]]), M_TUBE, g); c.castShadow = true; mesh(LATHE([[-0.6, 0.695], [-0.79, 0.775], [-0.735, 0.88], [-0.5, 0.945]]), M_METAL, g); const nk = mesh(new T.ConeGeometry(0.19, 0.42, 20), M_DK, g, [0.1, 0, 0], [0, 0, -PI / 2]); nk.castShadow = false; mesh(LATHE([[4.3, 0.905], [4.7, 0.872], [4.98, 0.812]]), M_BRAND, g); mesh(LATHE([[-0.62, 0.7], [0.1, 0.72], [0.16, 0]]), M_HOLE, g); const f = mesh(new T.CircleGeometry(0.71, 36), new T.MeshStandardMaterial({ map: fanTex, roughness: 0.5, metalness: 0.4 }), g, [-0.08, 0, 0], [0, PI / 2, 0]); FANS.push(f);
    const n = group(g, [-4.9, 0, 0]), q = mesh(LATHE([[-0.12, 0.82], [0.3, 0.8], [1.15, 0.62], [1.2, 0.58], [0.5, 0.55]]), M_METAL, n); q.castShadow = true; mesh(LATHE([[0.4, 0.56], [0.45, 0]]), M_HOLE, n); NOZ.push(n);
  }
}
/* ---------- Leitwerk ---------- */
const TL = LUN.tail, ELEV = [], fin = (z, u0, u1) => { const q = clamp((z - 7) / (TL.z - 7), 0, 1.1), xl = lerp(55.2, 63.4, q), c = lerp(13.6, 7.6, q); return profil((u, h) => P3(xl + u * c, h * c, z), u0, u1, 0.11, 16); };
loft([6.6, 8.5, 10.5, 12.5, 14.5, TL.z + 0.2].map(z => fin(z, 0, 0.72)), M_UP, BODY, hullCol); loft([54.2, 56, 58, 60, 62].map((x, i) => [-0.02 - 0.12 * i, 0.02 + 0.12 * i].flatMap(s => [P3(x, s, 7.2)]).concat([P3(x + 1.2, 0, 7.6 + i * 0.9)])), M_UP, BODY, hullCol);
const RUD = group(BODY, P3(66.5, 0, 0).toArray()); loft([8.3, 10, 12.2].map(z => fin(z, 0.735, 1).map(p => p.sub(RUD.position))), M_GREY, RUD); loft([12.35, 14, 15.6].map(z => fin(z, 0.735, 1).map(p => p.sub(RUD.position))), M_GREY, RUD);
for (const sd of [1, -1]) {
  const st = (t, u0, u1) => profil((u, h) => P3(lerp(TL.xLE[0], TL.xLE[1], t) + u * lerp(TL.c[0], TL.c[1], t), sd * t * TL.b / 2, TL.z + h * lerp(TL.c[0], TL.c[1], t)), u0, u1, 0.1, 14), B = (t, u) => P3(lerp(TL.xLE[0], TL.xLE[1], t) + u * lerp(TL.c[0], TL.c[1], t), sd * t * TL.b / 2, TL.z);
  loft([0, 0.35, 0.7, 1].map(t => st(t, 0, 0.7)), M_GREY, STAB); for (const [a, b] of [[0.09, 0.52], [0.53, 0.985]]) { const H = B(a, 0.71), g = group(STAB, H.toArray()), ax = B(b, 0.71).sub(H).normalize().multiplyScalar(sd); loft([a, b].map(t => st(t, 0.712, 1).map(p => p.sub(H))), M_GREY, g); ELEV.push({ g, ax }); }
}
const blob = (x, z, l, r, mat, k) => { const m = mesh(new T.SphereGeometry(1, 32, 20), mat, BODY, P3(x, 0, z).toArray()); m.scale.set(l, r, r * (k || 1)); m.castShadow = true; return m; };
// Gehäuse am Leitwerk: runde Radarnase, zylindrischer Mantel, schlankes Ende (x der Nase, Höhe, Halbmesser, Länge)
const pod = (x, z, r, l) => { const g = group(BODY, P3(x, 0, z).toArray()), N = 9, n = [...Array(N + 1)].map((_, i) => { const a = i / N * PI / 2; return [r * 1.25 * (1 - Math.cos(a)), r * Math.sin(a)]; }); for (const [q, m] of [[n.concat([[r * 1.9, r]]), M_RADOME], [[[r * 1.9, r * 1.02], [r * 1.95, r * 1.02], [l * 0.62, r * 0.98], [l * 0.82, r * 0.74], [l, r * 0.2], [l + 0.02, 0]], M_TUBE]]) mesh(LATHE(q), m, g).castShadow = true; };
pod(60.9, 14.55, 1.12, 9.2); pod(59.0, 12.0, 0.78, 5.2);
{ const r = []; for (let i = 0; i <= 26; i++) { const u = i / 26, h = Math.pow(Math.sin(PI * Math.pow(u, 0.72)), 0.55), l = []; for (let j = 0; j <= 18; j++) { const a = PI * j / 18, c = Math.cos(a), q = Math.sin(a); l.push(P3(64.4 + 7.4 * u, 1.0 * h * Math.sign(c) * Math.pow(Math.abs(c), 0.75), 16.55 + 2.15 * h * Math.pow(q, 0.7))); } r.push(l); } loft(r, M_RADOME, BODY); } blob(72.6, 6.4, 1.7, 1.05, M_TUBE);
/* ---------- Startrohre auf dem Rücken, Ausrüstung ---------- */
{ const B = bauer(), up = 9.5 * DEG; for (const x of [27.5, 38.2, 48.9]) { for (const s of [-1.02, 1.02]) { const cx = x, cz = 9.9; const rot = [0, 0, PI / 2 + up]; const p = P3(cx, s, cz); B.add(new T.CylinderGeometry(0.88, 0.88, 9.6, 28), M_TUBE, p.toArray(), [0, 0, -PI / 2 + up]); for (const d of [-4.6, -1.6, 1.6, 4.6]) B.add(new T.CylinderGeometry(0.94, 0.94, 0.22, 28), M_DK, [p.x + d * Math.cos(up), p.y + d * Math.sin(up), s], [0, 0, -PI / 2 + up]); void rot; } for (const [d, h] of [[3.2, 1.9], [-0.2, 1.3], [-3.2, 0.8]]) B.box(M_DK, 0.35, h, 3.1, -x + d, 7.75 + h / 2, 0); }
  for (const [x, s, h] of [[56, 0.3, 1.4], [66.5, 0, 3.4]]) B.cyl(M_DK, 0.035, 0.06, h, -x, (x > 60 ? 18 : 8.4) + h / 2, s, 8); B.cyl(M_TUBE, 0.55, 0.55, 0.5, -11.8, 9.5, 0, 24); B.box(M_DK, 0.35, 0.22, 2.4, -11.8, 9.9, 0); B.end(BODY); }
for (const x of [34.4, 45.1, 55.8]) { const r = []; for (let i = 0; i <= 8; i++) { const u = i / 8, l = []; for (let j = 0; j <= 10; j++) { const s = lerp(-1.9, 1.9, j / 10); l.push(P3(x - 1.6 + u * 3.3, s, 7.65 + 1.0 * Math.pow(u, 1.8) * (1 - 0.18 * Math.pow(s / 1.9, 2)))); } r.push(l); } loft(r, M_SCORCH, BODY); }
/* ---------- Hydroski unter dem Rumpf ---------- */
const SKI = group(BODY, P3(34.5, 0, 0.1).toArray()); { const m = mesh(new T.BoxGeometry(9.5, 0.22, 2.3), M_DK, SKI, [-4.8, 0, 0]); m.castShadow = true; for (const d of [-3.2, -6.8]) mesh(new T.CylinderGeometry(0.12, 0.12, 2.6, 10), M_METAL, SKI, [d, 1.2, 0]); }
/* ---------- Lichter ---------- */
const LAMP = {}; { const li = (n, x, s, z, c, r) => { const m = new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([0, 0, 0], 3)), new T.PointsMaterial({ size: r, map: GLOWT, color: c, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, fog: false })); m.position.copy(P3(x, s, z)); m.renderOrder = 6; BODY.add(m); LAMP[n] = m; }; li('red', 66.5, 0, 19.35, '#ff2a1a', 13); li('port', 39, -22.5, 4.4, '#ff3322', 3.4); li('stbd', 39, 22.5, 4.4, '#28ff5a', 3.4); li('mast', 11.8, 0, 10.4, '#fff4d8', 4); li('stern', 73.9, 0, 6.4, '#fff4d8', 3.4); }
BODY.traverse(m => { m.raycast = () => {}; });

/* ---------- Stellung je Bild ---------- */
const _qa = new T.Quaternion();
function poseLun(s, now, dt) {
  SHIP.position.set(0, s.y, 0); SHIP.rotation.set(s.phi || 0, -(s.psi || 0), s.th || 0);
  const f = clamp(s.fl, 0, 1) * 20 * DEG; for (const p of FLAPS) p.g.quaternion.setFromAxisAngle(p.ax, f); for (const p of ELEV) p.g.quaternion.setFromAxisAngle(p.ax, -clamp(s.de, -16, 16) * 1.3 * DEG); for (const n of NOZ) n.rotation.z = 24 * DEG * clamp(s.bl, 0, 1); RUD.rotation.y = clamp((s.phi || 0) * 0.6, -0.2, 0.2);
  SKI.rotation.z = lerp(0.0, 0.19, S.skiU || 0); SKI.position.y = 0.1 - 0.9 * (S.skiU || 0); S.skiU = clamp((S.skiU || 0) + (s.ski > 0.5 ? 1 : -1) * dt * 0.7, 0, 1); SKI.visible = S.skiU > 0.01; for (const q of FANS) q.rotation.x -= dt * (4 + 22 * s.lev);
  const n = S.night ? 1 : 0.55, bl = (now * 1.6) % 1 < 0.22 && s.V > 8; LAMP.red.visible = bl; LAMP.red.material.size = S.night ? 30 : 9; for (const k of ['port', 'stbd', 'mast', 'stern']) { LAMP[k].visible = S.night; LAMP[k].material.size = 8.5; LAMP[k].material.opacity = n; }
}
