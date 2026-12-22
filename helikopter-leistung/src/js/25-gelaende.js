// Gelände: ein Netz aus Ringen um den Platz (nah fein, fern grob) bis zu den Bergen am Horizont. Die Farbe entsteht im Shader aus der Lage:
// Ackerland (NATUR_GLSL aus circling/), dazu je Schauplatz Flugplatz, Wald oder Stadt. Alles in Metern, scharf auch aus der Nähe.
// Raster der Stadt: Querstrassen bei x = 24 + 96·i, Längsstrassen bei z = 42 + 84·j; der Boulevard liegt vor dem Spital (x > 17, |z| < 35).
const STADT = { x0: 24, px: 96, z0: 42, pz: 84, hw: 7, bz: 34 };
const siteIx = () => ({ field: 0, pad: 1, deck: 2 })[S.site];
function hAt(x, z) {                              // Höhe des Geländes über der Ebene (m)
  const r = Math.hypot(x, z), side = Math.abs(z) / (1 + Math.max(0, x) * 0.00006);
  const hill = sstep(1900, 5200, side + Math.max(0, r - 11500) * 0.7), n = vnoise(x * 0.00042 + 11, z * 0.00042 + 4) * 0.65 + vnoise(x * 0.0011 + 3, z * 0.0011 + 9) * 0.25 + vnoise(x * 0.0032, z * 0.0032) * 0.1;
  const berg = sstep(9500, 17000, r) * sstep(3800, 9500, Math.abs(z) + Math.max(0, r - 14500)), k = 1 - Math.abs(2 * vnoise(x * 0.00021 + 31, z * 0.00021 + 7) - 1), k2 = 1 - Math.abs(2 * vnoise(x * 0.00055 + 5, z * 0.00055 + 17) - 1), k3 = 1 - Math.abs(2 * vnoise(x * 0.0017 + 8, z * 0.0017 + 2) - 1);
  return hill * (40 + 320 * n) + berg * (250 + 1500 * k * k + 620 * k2 * k2 * k + 210 * k3);
}
const BODU = { uSite: { value: 0 }, uPx: { value: 0.001 }, uNacht: { value: 0 }, uHell: { value: 0.92 }, uSchnitt: { value: 1e9 } };
const BODEN_GLSL = `
uniform float uSite; uniform float uSchnitt; uniform float uPx; uniform float uNacht; uniform float uHell; varying vec3 vWp; varying float vHo;
vec3 lin3(vec3 c){ return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
float kasten(vec2 p, vec2 c, vec2 h, float px){ vec2 d = abs(p - c) - h; float e = max(d.x, d.y); return 1.0 - smoothstep(-px * 0.5, px * 0.5, e); }
float linie(float d, float w, float px){ return (1.0 - smoothstep(w - px * 0.5, w + px * 0.5, abs(d))) * min(1.0, w / px * 1.6); }
vec3 asphalt(vec2 p, float px){ return vec3(0.325, 0.335, 0.345) * (0.93 + 0.1 * vn(p * 0.35) + 0.07 * (vn(p * 4.0) - 0.5) * (1.0 - smoothstep(0.05, 0.4, px))); }
vec3 gras(vec2 p, float px){ float f = 1.0 - smoothstep(0.03, 0.3, px); return mix(vec3(0.33, 0.45, 0.19), vec3(0.42, 0.52, 0.25), vn(p * 0.12)) * (0.94 + 0.1 * vn(p * 0.9) + 0.2 * (vn(p * 9.0) - 0.5) * f); }
vec3 flugplatz(vec3 col, vec2 p, float px){
  float n = vn(p * 0.02) * 14.0, inn = kasten(p, vec2(195.0, 0.0), vec2(470.0 + n, 165.0 + n), px + 3.0);
  vec3 g = gras(p, px) * (1.0 + 0.055 * (step(0.5, fract(p.y / 14.0)) * 2.0 - 1.0) * (1.0 - smoothstep(4.0, 9.0, px)));
  col = mix(col, g, inn);
  float vf = kasten(p, vec2(-62.0, -104.0), vec2(74.0, 33.0), px), rw = kasten(p, vec2(0.0, -44.0), vec2(6.0, 30.0), px), st = kasten(p, vec2(-150.0, -128.0), vec2(330.0, 3.4), px);
  col = mix(col, asphalt(p, px) * 1.12, max(vf, max(rw, st)));
  col = mix(col, vec3(0.86, 0.72, 0.2), linie(p.x, 0.12, px) * kasten(p, vec2(0.0, -52.0), vec2(1.0, 38.0), px));
  // FATO: Belag, Randlinien, Mittelstriche, Bodeneffekt der Reifen und Abgase
  vec2 f = p - vec2(180.0, 0.0); float a = kasten(p, vec2(180.0, 0.0), vec2(200.0, 13.0), px);
  vec3 b = asphalt(p + 40.0, px) * (0.95 + 0.08 * vn(vec2(p.x * 0.03, p.y * 0.5)));
  float rand = max(linie(abs(f.y) - 12.2, 0.22, px) * step(abs(f.x), 199.4), linie(abs(f.x) - 199.2, 0.22, px) * step(abs(f.y), 12.4));
  float fuge = max(linie(fract(p.x / 10.0 + 0.5) * 10.0 - 5.0, 0.03, px), linie(fract(p.y / 6.0 + 0.5) * 6.0 - 3.0, 0.03, px));
  b *= 1.0 - 0.3 * fuge; b = mix(b, vec3(0.93), rand);
  return mix(col, b, a);
}
vec3 waldboden(vec2 p, float px){ float f = 1.0 - smoothstep(0.05, 0.6, px); vec3 c = mix(vec3(0.2, 0.24, 0.12), vec3(0.29, 0.27, 0.16), vn(p * 0.16)); return c * (0.85 + 0.3 * vn(p * 1.7) * f + 0.15 * (1.0 - f)); }
float waldrand(vec2 p){ return length((p - vec2(420.0, 0.0)) * vec2(0.8, 1.0)) - 1300.0 - 500.0 * (vn(p * 0.0021 + 3.0) - 0.5) - 160.0 * (vn(p * 0.009) - 0.5); }
vec3 waldplatz(vec3 col, vec2 p, float px){
  float w = 1.0 - smoothstep(-6.0, 6.0, waldrand(p)), sch = 1.0 - smoothstep(13.0, 19.0, abs(p.x - 420.0 + 6.0 * (vn(p * 0.03) - 0.5))), r = length(p) + 5.0 * (vn(p * 0.09) - 0.5);
  vec3 b = waldboden(p, px); b = mix(b, vec3(0.16, 0.235, 0.115) * (0.8 + 0.45 * vn(p * 0.09)), smoothstep(0.5, 3.0, px));
  b = mix(b, gras(p, px) * 0.95, sch); b = mix(b, gras(p, px), 1.0 - smoothstep(27.0, 33.0, r));
  b = mix(b, gras(p, px) * 0.93, smoothstep(uSchnitt - 5.0, uSchnitt + 5.0, p.y + 9.0 * (vn(p * 0.06) - 0.5)));
  float weg = abs(p.y + 0.42 * (p.x + 30.0) - 9.0 * sin(p.x * 0.021)) ; b = mix(b, vec3(0.56, 0.52, 0.43) * (0.9 + 0.2 * vn(p * 0.8)), (1.0 - smoothstep(1.6, 2.3, weg)) * step(p.x, -12.0));
  return mix(col, b, w);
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
  vec2 p = w.xz; float px = max(0.004, length(cameraPosition - w) * uPx * 1.3 / max(0.12, abs(normalize(cameraPosition - w).y))); px = min(px, length(cameraPosition - w) * uPx * 6.0);
  vec3 c = acker(p * 0.001 + vec2(3.1, 7.7), px * 0.001);
  if (uSite < 0.5) c = flugplatz(c, p, px); else if (uSite < 1.5) c = waldplatz(c, p, px); else c = stadt(c, p, px);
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
  const b = new T.Mesh(g, m); b.receiveShadow = true; b.raycast = () => {}; scene.add(b); return b;
})();
themeHooks.push(d => { BODU.uNacht.value = d ? 1 : 0; });
