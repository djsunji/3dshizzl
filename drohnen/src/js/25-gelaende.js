// Gelände (Höhen hAt in 05-rechnen.js): ein Netz aus Ringen bis zu den Bergen am Horizont, dazu ein feines Netz für den Hügel.
// Die Farbe entsteht im Shader aus der Lage: Ackerland (NATUR_GLSL aus circling/), Stadt (aus helikopter-leistung/) und Flughafen. Alles in Metern, scharf auch aus der Nähe.
// Raster der Stadt: Querstrassen bei x = 24 + 96·i, Längsstrassen bei z = 42 + 84·j; der Boulevard liegt vor dem Spital (x > 17, |z| < 35).
const STADT = { x0: 24, px: 96, z0: 42, pz: 84, hw: 7, bz: 34 };
const BODU = { uPx: { value: 0.001 }, uNacht: { value: 0 }, uHell: { value: 0.92 } };
const BODEN_GLSL = `
uniform float uPx; uniform float uNacht; uniform float uHell; varying vec3 vWp; varying float vHo;
vec3 lin3(vec3 c){ return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
float kasten(vec2 p, vec2 c, vec2 h, float px){ vec2 d = abs(p - c) - h; float e = max(d.x, d.y); return 1.0 - smoothstep(-px * 0.5, px * 0.5, e); }
float linie(float d, float w, float px){ return (1.0 - smoothstep(w - px * 0.5, w + px * 0.5, abs(d))) * min(1.0, w / px * 1.6); }
vec3 asphalt(vec2 p, float px){ return vec3(0.325, 0.335, 0.345) * (0.93 + 0.1 * vn(p * 0.35) + 0.07 * (vn(p * 4.0) - 0.5) * (1.0 - smoothstep(0.05, 0.4, px))); }
vec3 gras(vec2 p, float px){ float f = 1.0 - smoothstep(0.03, 0.3, px); return mix(vec3(0.33, 0.45, 0.19), vec3(0.42, 0.52, 0.25), vn(p * 0.12)) * (0.94 + 0.1 * vn(p * 0.9) + 0.2 * (vn(p * 9.0) - 0.5) * f); }
vec3 flughafen(vec3 col, vec2 p, float px){                 // Piste 09/27 (x −5300 … −2700, z 1700), Rollweg z 1870, Vorfeld
  vec2 m = vec2(-4000.0, 1970.0); if (abs(p.x - m.x) > 1850.0 || abs(p.y - m.y) > 620.0) return col;
  float n = vn(p * 0.02) * 14.0, inn = kasten(p, m, vec2(1650.0 + n, 450.0 + n), px + 3.0);
  vec3 g = gras(p, px) * (1.0 + 0.05 * (step(0.5, fract(p.y / 18.0)) * 2.0 - 1.0) * (1.0 - smoothstep(4.0, 9.0, px))); col = mix(col, g, inn);
  float tw = kasten(p, vec2(-4000.0, 1870.0), vec2(1300.0, 11.5), px); vec2 cl = vec2(0.0, 1e4);
  for (int i = 0; i < 5; i++) { float cx = -5288.0 + 644.0 * float(i); tw = max(tw, kasten(p, vec2(cx, 1785.0), vec2(11.5, 86.0), px)); cl.y = min(cl.y, abs(p.x - cx) + 1e3 * step(86.0, abs(p.y - 1785.0))); }
  for (int i = 0; i < 3; i++) { float cx = -4400.0 + 380.0 * float(i); tw = max(tw, kasten(p, vec2(cx, 1910.0), vec2(11.5, 45.0), px)); cl.y = min(cl.y, abs(p.x - cx) + 1e3 * step(45.0, abs(p.y - 1910.0))); }
  float af = kasten(p, vec2(-4020.0, 2010.0), vec2(520.0, 68.0), px); vec3 as = asphalt(p, px);
  col = mix(col, as * 1.05, tw); vec3 be = vec3(0.6, 0.605, 0.6) * (0.94 + 0.08 * vn(floor(p / 7.5) * 3.7)); be *= 1.0 - 0.18 * max(linie(fract(p.x / 7.5) * 7.5 - 3.75, 0.05, px), linie(fract(p.y / 7.5) * 7.5 - 3.75, 0.05, px)); col = mix(col, be, af);
  cl.y = min(cl.y, abs(p.y - 1870.0) + 1e3 * step(1300.0, abs(p.x + 4000.0))); cl.y = min(cl.y, abs(p.y - 1975.0) + 1e3 * step(500.0, abs(p.x + 4020.0))); col = mix(col, vec3(0.86, 0.7, 0.18), linie(cl.y, 0.12, px));
  col = mix(col, asphalt(p, px) * 1.1, kasten(p, vec2(-4000.0, 2190.0), vec2(700.0, 24.0), px));
  // Piste mit Markierungen: beide Enden gleich
  float rw = kasten(p, vec2(-4000.0, 1700.0), vec2(1300.0, 22.5), px); vec2 q = vec2(1300.0 - abs(p.x + 4000.0), p.y - 1700.0); float az = abs(q.y);
  vec3 b = asphalt(p + 40.0, px) * (0.82 + 0.1 * vn(vec2(p.x * 0.02, p.y * 0.6))); b *= 1.0 - 0.34 * exp(-pow((q.x - 420.0) / 190.0, 2.0)) * exp(-pow(az / 9.0, 2.0)) * (0.6 + 0.5 * vn(vec2(p.x * 0.05, p.y * 2.0)));
  float w = linie(az - 21.6, 0.45, px); w = max(w, linie(q.y, 0.45, px) * step(0.4, fract(p.x / 50.0)) * step(165.0, q.x));
  w = max(w, kasten(vec2(q.x, mod(az, 3.6)), vec2(21.0, 1.8), vec2(15.0, 0.9), px) * step(1.8, az) * step(az, 20.5)); w = max(w, kasten(vec2(q.x, az), vec2(400.0, 9.5), vec2(27.0, 4.0), px));
  w = max(w, kasten(vec2(q.x, mod(az - 6.0, 4.5)), vec2(170.0, 1.5), vec2(11.0, 1.5), px) * step(6.0, az) * step(az, 19.5)); w = max(w, kasten(vec2(q.x, mod(az - 6.0, 4.5)), vec2(550.0, 1.5), vec2(11.0, 1.5), px) * step(6.0, az) * step(az, 14.5));
  b = mix(b, vec3(0.9), w * 0.92); return mix(col, b, rw);
}
float stadtrand(vec2 p){ return length((p - vec2(330.0, 0.0)) * vec2(0.62, 0.9)) - 860.0 - 380.0 * (vn(p * 0.0026 + 8.0) - 0.5); }
vec3 stadt(vec3 col, vec2 p, float px){
  float w = 1.0 - smoothstep(-3.0, 3.0, stadtrand(p)); vec2 q = vec2((p.x - 24.0) / 96.0, (p.y - 42.0) / 84.0), id = floor(q), f = fract(q) - 0.5; vec2 d = vec2(48.0, 42.0) - abs(f) * vec2(96.0, 84.0);   // Abstand zur Strassenmitte
  float bv = step(17.0, p.x) * step(abs(p.y), 41.9) * step(p.x, 319.0); d.x = mix(d.x, abs(p.x - 24.0 - 96.0 * floor((p.x - 24.0) / 96.0 + 0.5)), 1.0);
  float h = h21(id + 3.7); vec3 hof = mix(vec3(0.55, 0.54, 0.51), gras(p, px), step(0.35, h) * step(0.25, vn(p * 0.045 + id)));
  vec3 b = hof; float e = min(d.x, d.y), strasse = 1.0 - smoothstep(4.6 - px * 0.5, 4.6 + px * 0.5, e), geh = 1.0 - smoothstep(7.2 - px * 0.5, 7.2 + px * 0.5, e);
  b = mix(b, vec3(0.63, 0.625, 0.61) * (0.96 + 0.06 * vn(p * 0.6)), geh); b = mix(b, asphalt(p, px), strasse);
  float lx = linie(d.y, 0.09, px) * step(0.5, fract(p.x / 9.0)) * step(8.0, d.x), lz = linie(d.x, 0.09, px) * step(0.5, fract(p.y / 9.0)) * step(8.0, d.y); b = mix(b, vec3(0.86), max(lx, lz));
  float zb = step(5.4, max(d.x, d.y)) * step(max(d.x, d.y), 8.4) * strasse * step(0.5, fract((d.x < d.y ? p.x : p.y) / 1.1)); b = mix(b, vec3(0.88, 0.78, 0.25), zb * 0.85 * (1.0 - smoothstep(0.5, 1.5, px)));   // Zebrastreifen, in der Schweiz gelb
  // Boulevard: Tram in der Mitte auf Rasen, je zwei Spuren, Baumreihen, breite Gehsteige
  float az = abs(p.y); vec3 v = vec3(0.67, 0.655, 0.63) * (0.95 + 0.07 * vn(p * 0.5)); v = mix(v, gras(p, px), smoothstep(px, -px, abs(az - 21.0) - 2.4)); v = mix(v, asphalt(p, px), 1.0 - smoothstep(13.0 - px * 0.5, 13.0 + px * 0.5, az));
  v = mix(v, vec3(0.88), max(linie(az - 8.7, 0.08, px) * step(0.5, fract(p.x / 9.0)), linie(az - 12.7, 0.1, px))); v = mix(v, gras(p, px) * 0.93, 1.0 - smoothstep(4.4 - px * 0.5, 4.4 + px * 0.5, az));
  v = mix(v, vec3(0.5, 0.48, 0.46), max(linie(az - 1.35, 0.06, px), linie(az - 2.79, 0.06, px)));
  float quer = 1.0 - smoothstep(4.6 - px * 0.5, 4.6 + px * 0.5, d.x); v = mix(v, asphalt(p, px), quer); v = mix(v, vec3(0.5, 0.48, 0.46), quer * max(linie(az - 1.35, 0.06, px), linie(az - 2.79, 0.06, px)));
  b = mix(b, v, bv * step(e, 60.0) * step(az, 36.0));
  // Lichter in der Nacht
  float lampe = exp(-pow(e / 5.0, 2.0)) * (0.35 + 0.65 * exp(-pow((fract((d.x < d.y ? p.y : p.x) / 28.0) - 0.5) * 28.0 / 6.0, 2.0)));
  b += uNacht * vec3(1.5, 0.95, 0.42) * (lampe * 0.55 + bv * 0.2 * exp(-pow((az - 15.0) / 8.0, 2.0)));
  return mix(col, b, w);
}
vec3 boden(vec3 w, vec3 n){
  vec2 p = w.xz; float px = max(0.004, length(cameraPosition - w) * uPx * 0.9 / max(0.12, abs(normalize(cameraPosition - w).y))); px = min(px, length(cameraPosition - w) * uPx * 3.5);
  vec3 c = acker(p * 0.001 + vec2(3.1, 7.7), px * 0.001);
  if (length(p - vec2(330.0, 0.0)) < 2600.0) c = stadt(c, p, px); c = flughafen(c, p, px);
  c = mix(c, gras(p, px) * 1.02, 1.0 - smoothstep(130.0, 175.0, length(p - vec2(3630.0, 2905.0)) + 30.0 * (vn(p * 0.03) - 0.5)));   // Wiese des Piloten
  // Hügel mit Wald, Berge mit Fels und Schnee
  float h = vHo, wa = smoothstep(25.0, 110.0, h) * smoothstep(0.42, 0.56, fb(p * 0.0011) + 0.0006 * h); vec3 wald = mix(vec3(0.17, 0.25, 0.13), vec3(0.235, 0.325, 0.165), vn(p * 0.02)) * (0.86 + 0.28 * vn(p * 0.06));
  c = mix(c, wald, wa * (1.0 - smoothstep(1050.0, 1350.0, h))); c = mix(c, vec3(0.42, 0.45, 0.29) * (0.85 + 0.3 * vn(p * 0.003)), smoothstep(1050.0, 1350.0, h));
  c = mix(c, vec3(0.47, 0.465, 0.46) * (0.78 + 0.4 * vn(p * 0.006)), smoothstep(1250.0, 1550.0, h + 260.0 * (0.82 - n.y) + 120.0 * vn(p * 0.004))); c = mix(c, vec3(0.93, 0.95, 0.98), smoothstep(1480.0, 1640.0, h + 200.0 * (vn(p * 0.0035) - 0.5)) * smoothstep(0.45, 0.66, n.y));
  return c * wolkenschatten(p * 0.001);
}`;
const BODEN = (() => {
  const nr = COARSE ? 96 : 130, ns = COARSE ? 128 : 192, R = [0]; for (let i = 1; i <= nr; i++) R.push(30 * (Math.pow(1.0, i) * i / 3) * Math.pow(1.0545 + (COARSE ? 0.0195 : 0), i));
  const k = 34000 / R[nr]; for (let i = 1; i <= nr; i++) R[i] *= Math.pow(k, i / nr);
  const pos = new Float32Array((nr + 1) * ns * 3), ix = []; for (let i = 0; i <= nr; i++) for (let j = 0; j < ns; j++) { const a = (j + (i % 2) * 0.5) / ns * TAU, o = (i * ns + j) * 3, x = Math.cos(a) * R[i], z = Math.sin(a) * R[i]; pos[o] = x; pos[o + 1] = hAt(x, z); pos[o + 2] = z; if (i < nr) { const b = i * ns + j, c = i * ns + (j + 1) % ns, d = b + ns, e = c + ns; if (i % 2) ix.push(b, c, e, b, e, d); else ix.push(b, c, d, c, e, d); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals();
  const m = new T.MeshLambertMaterial({ toneMapped: false });
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, BODU); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying float vHo;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vWp = (modelMatrix * vec4(position, 1.0)).xyz; vHo = position.y;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + NATUR_GLSL + BODEN_GLSL).replace('#include <color_fragment>', '#include <color_fragment>\n vec3 bN = normalize(cross(dFdx(vWp), dFdy(vWp))); if (bN.y < 0.0) bN = -bN; diffuseColor.rgb = lin3(clamp(boden(vWp, bN), 0.0, 1.0)) * uHell;'); };
  // Feines Netz über dem Hügel, das grobe liegt dort etwas tiefer
  { const n = 150, hw = 1150, q = new T.PlaneGeometry(2 * hw, 2 * hw, n, n); q.rotateX(-PI / 2); q.translate(HUEGEL.x, 0, HUEGEL.z); const P = q.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), r = Math.max(Math.abs(x - HUEGEL.x), Math.abs(z - HUEGEL.z)) / hw; P.setY(i, hAt(x, z) + 0.02 - 5 * sstep(0.97, 1, r)); } q.computeVertexNormals(); const h = new T.Mesh(q, m); h.receiveShadow = true; h.raycast = () => {}; scene.add(h);
    const G = g.attributes.position; for (let i = 0; i < G.count; i++) if (Math.max(Math.abs(G.getX(i) - HUEGEL.x), Math.abs(G.getZ(i) - HUEGEL.z)) < hw * 0.9) G.setY(i, G.getY(i) - 4 - 0.35 * hAt(G.getX(i), G.getZ(i))); }
  const b = new T.Mesh(g, m); b.receiveShadow = true; b.raycast = () => {}; scene.add(b); return b;
})();
themeHooks.push(d => { BODU.uNacht.value = d ? 1 : 0; });
