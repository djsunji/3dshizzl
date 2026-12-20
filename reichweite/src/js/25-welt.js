// Welt: grosser Boden mit Land und Meer (Shader, weit bis zum Horizont), weiche Wolken, Entfernungsmarken, Startlinie,
// zwei Pisten mit Hügelkette für den Steigflug, der Flugplatz für den Gleitflug und die Funkfeuer der Warteschleifen.
const WORLD = group(scene);

/* ---------- Boden: Kontinente, Meer, Hügel und Gebirge, Felder, Wald, Dörfer, Flüsse, Wolkenschatten ----------
   Alles im Shader aus Rauschen in Weltkoordinaten (1 Einheit = 1 NM). Feine Teile (Felder, Dörfer, Flüsse) werden nach
   Pixelgrösse ausgeblendet, damit nichts flimmert. Die Wolkendecke (CLOUD_GLSL) wirft Schatten auf den Boden. */
const NOISE_GLSL = `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), u.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), u.x), u.y); }
float fb(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ s += a * vn(p); p = p * 2.03 + 11.7; a *= 0.5; } return s / 0.9375; }
float fb6(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 6; i++){ s += a * vn(p); p = p * 2.03 + vec2(7.3, 1.9); a *= 0.5; } return s / 0.984; }
float rg(vec2 p){ float s = 0.0, a = 0.55; for (int i = 0; i < 4; i++){ float n = 1.0 - abs(vn(p) * 2.0 - 1.0); s += a * n * n; p = p * 2.1 + 3.1; a *= 0.5; } return s; }`;
// Haufenwolken (Cumulus) auf einer Ebene: Dichte 0..1; frei rund um die Pisten für Steig- und Gleitflug
const CLOUD_GLSL = `
uniform float uCov;
float cloudD(vec2 p){
  float reg = fb(p / 70.0 + vec2(2.3, 5.1));
  float cov = uCov * (0.35 + 0.65 * smoothstep(0.2, 0.55, reg)) * smoothstep(0.0, 40.0, length(vec2(max(0.0, abs(p.x - 45.0) - 95.0), max(0.0, abs(p.y) - 30.0))));
  float n = fb(p / 6.5 + vec2(3.7, 1.3)) * 0.7 + fb(p / 24.0 - 2.3) * 0.3 + (fb(p / 1.4 + 5.0) - 0.5) * 0.12;
  float d = smoothstep(1.0 - cov, 1.0 - cov + 0.2, n);
  return clamp(d * (0.75 + 0.35 * fb(p / 1.1 + 7.1)), 0.0, 1.0);
}`;
const CLOUD_Y = Y(5500);
const LAND_GLSL = `
// Kontinente: > 0.5 ist Land; rund um die Flugplätze (x −40 … 140) immer Land
float cont(vec2 p){ return fb6(p / 420.0 + vec2(3.1, 8.7)) + 0.24 * smoothstep(260.0, 60.0, length(vec2(max(0.0, abs(p.x - 50.0) - 90.0), p.y))); }
// Gebirge: Grate (ridged noise) in Bergregionen, sonst sanfte Hügel; Höhe 0..1, rund um die Pisten flach
float mtn(vec2 p){ return smoothstep(0.56, 0.74, fb(p / 340.0 + vec2(5.2, 1.7))) * smoothstep(20.0, 120.0, length(vec2(max(0.0, abs(p.x - 45.0) - 95.0), p.y))); }
float hgt(vec2 p, float m){ return m * rg(p / 16.0) * 0.9 + 0.07 * fb(p / 9.0); }
// Tiefland (vor dem Licht): Felder (gedrehte Raster, je Feld eine Frucht; nah kleinere Felder mit Hecken), Wald, Dörfer,
// Flüsse. m Gebirge 0..1, h0 Relief 0..1, c Kontinent (> 0.5 Land)
vec3 lowland(vec2 p, float px, float m, float h0, float c){
  // aus der Ferne der Mittelwert der Felder
  float ang = 0.35 + 0.6 * (vn(p / 60.0) - 0.5);
  mat2 R = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
  vec2 q = R * p, cs = vec2(0.95, 0.6);
  vec2 cell = floor(q / cs); q.x += h21(vec2(cell.y, 3.1)) * cs.x; cell = floor(q / cs);
  vec2 f = fract(q / cs); float k = h21(cell);
  vec3 fc;
  if (k < 0.32) fc = vec3(0.38, 0.52, 0.22); else if (k < 0.5) fc = vec3(0.49, 0.58, 0.26); else if (k < 0.64) fc = vec3(0.72, 0.66, 0.40);
  else if (k < 0.76) fc = vec3(0.50, 0.41, 0.29); else if (k < 0.9) fc = vec3(0.33, 0.47, 0.20); else fc = vec3(0.62, 0.62, 0.32);
  float edge = min(min(f.x, 1.0 - f.x) * cs.x, min(f.y, 1.0 - f.y) * cs.y);
  fc *= 1.0 - 0.16 * (1.0 - smoothstep(0.0, 0.03, edge));
  // Nahbereich: kleinere Felder mit Fahrgassen, Hecken und Feldwegen
  float nearF = 1.0 - smoothstep(0.0012, 0.005, px);
  if (nearF > 0.0) {
    vec2 sub = vec2(4.0, 3.0), sq = f * sub, sc2 = floor(sq), sf = fract(sq);
    float k2 = h21(cell * 3.7 + sc2);
    vec3 s2 = fc * (0.82 + 0.36 * k2);
    if (k2 > 0.82) s2 = mix(s2, vec3(0.50, 0.42, 0.30), 0.65);
    float dir = step(0.5, h21(cell + sc2 * 1.3 + 9.0));
    float rows = sin(mix(sq.y, sq.x, dir) * 6.2832 * 24.0);
    s2 *= 1.0 + 0.07 * rows * (1.0 - smoothstep(0.00025, 0.0009, px));
    float e2 = min(min(sf.x, 1.0 - sf.x) * cs.x / sub.x, min(sf.y, 1.0 - sf.y) * cs.y / sub.y);
    float hedge = (1.0 - smoothstep(0.0022, 0.0042, e2)) * step(0.5, h21(cell * 1.9 + sc2 + 4.0));
    s2 = mix(s2, vec3(0.16, 0.25, 0.11) * (0.8 + 0.4 * vn(p * 300.0)), hedge * 0.9);
    float track = (1.0 - smoothstep(0.0011, 0.002, e2)) * (1.0 - hedge) * step(0.72, h21(cell * 2.3 + sc2));
    s2 = mix(s2, vec3(0.62, 0.58, 0.47), track * 0.75);
    fc = mix(fc, s2, nearF);
  }
  float fl = 1.0 - smoothstep(0.07, 0.28, px);       // Felder nur, wo ein Feld mehrere Pixel gross ist
  float rgA = fb(p / 22.0 + 4.0), rgB = fb(p / 5.0 + 9.0);
  vec3 avg = mix(mix(vec3(0.40, 0.52, 0.23), vec3(0.60, 0.60, 0.33), smoothstep(0.4, 0.7, rgA)), vec3(0.52, 0.47, 0.30), smoothstep(0.55, 0.8, rgB) * 0.6);
  vec3 lowc = mix(avg, mix(fc, avg, 0.35), fl) * (0.9 + 0.2 * fb(p / 25.0));
  // Wald
  float fo = smoothstep(0.6, 0.7, fb(p / 9.0 + 11.0) * 0.7 + fb(p / 1.6) * 0.3) + m * 0.35 * smoothstep(0.2, 0.5, h0);
  vec3 wood = mix(vec3(0.18, 0.29, 0.13), vec3(0.29, 0.40, 0.19), fb(p / 0.9 + 3.0) * mix(0.5, 1.0, fl));
  wood *= 1.0 + (vn(p * 280.0) - 0.5) * 0.5 * (1.0 - smoothstep(0.0008, 0.004, px));   // Baumkronen aus der Nähe
  vec3 lc = mix(lowc, wood, clamp(fo, 0.0, 1.0) * 0.8);
  // Dörfer und Städte
  vec2 tc = floor(p / 6.0); vec2 to = (vec2(h21(tc + 1.3), h21(tc + 7.9)) - 0.5) * 4.0;
  float town = (1.0 - smoothstep(0.15, 0.55 + h21(tc) * 0.6, length(p - (tc + 0.5) * 6.0 - to))) * step(0.82, h21(tc + 3.3)) * (1.0 - m) * fl;
  vec3 tcol = mix(vec3(0.56, 0.53, 0.50), vec3(0.70, 0.48, 0.40), step(0.5, vn(p * 18.0))) * (0.85 + 0.3 * vn(p * 40.0));
  lc = mix(lc, mix(vec3(0.55, 0.55, 0.52), tcol, fl), town * 0.85);
  // Flüsse im Tiefland
  float rv = abs(fb(p / 45.0 + 9.0) - 0.5);
  float rw = 0.0035 + px * 0.6;
  lc = mix(lc, uSea * 1.1, (1.0 - smoothstep(rw * 0.6, rw, rv)) * (1.0 - m) * smoothstep(0.52, 0.56, c) * (1.0 - smoothstep(0.006, 0.03, px)));
  return lc;
}
`;
// Talboden im Steigflug (in Metern, nah gesehen): Felder in Streifen (Wiese, Getreide, Stoppeln, Acker, Mais), Ränder,
// Hecken und Feldwege, Waldstücke mit scharfem Rand, Dörfer mit Dächern und Gärten, Fluss mit Ufergehölz, Hauptstrasse.
// Alles nach Pixelgrösse gefiltert (pm = Meter je Pixel): feine Linien werden schwächer statt zu flimmern.
const FARM_GLSL = `
float gVil;
float lin(float d, float w, float pm){ return clamp((w - d) / pm + 0.5, 0.0, 1.0) * min(1.0, 2.0 * w / pm); }
vec3 crop(float k){
  if (k < 0.28) return vec3(0.30, 0.44, 0.17);
  if (k < 0.42) return vec3(0.41, 0.52, 0.21);
  if (k < 0.54) return vec3(0.71, 0.63, 0.35);
  if (k < 0.63) return vec3(0.62, 0.57, 0.40);
  if (k < 0.73) return vec3(0.45, 0.36, 0.25);
  if (k < 0.86) return vec3(0.21, 0.35, 0.12);
  return vec3(0.53, 0.56, 0.27);
}
vec3 farm(vec2 p, float px){
  vec2 q = p * 1852.0; float pm = max(px * 1852.0, 0.05);
  vec3 avg = vec3(0.43, 0.48, 0.23);
  // Blöcke zwischen Wegen (leicht gedreht, Reihen versetzt), darin Streifen quer oder längs
  vec2 r = mat2(0.958, 0.287, -0.287, 0.958) * q;
  vec2 bs = vec2(560.0, 340.0);
  float row = floor(r.y / bs.y); r.x += h21(vec2(row, 7.1)) * bs.x;
  vec2 bc = floor(r / bs), bf = fract(r / bs);
  float dir = step(0.5, h21(bc + 5.3)), n = floor(mix(3.0, 9.0, h21(bc + 2.9)));
  float ac = mix(bf.y, bf.x, dir) * n, si = floor(ac), sf = fract(ac), sw = mix(bs.y, bs.x, dir) / n;
  vec3 c = crop(h21(bc * 1.7 + vec2(si * 3.1, si * 0.7) + 0.5));
  float near = 1.0 - smoothstep(2.0, 9.0, pm);
  c *= 0.93 + 0.14 * vn(q / 40.0 + si * 7.0) * (1.0 - smoothstep(10.0, 40.0, pm)) + 0.04 * sin(mix(r.y, r.x, 1.0 - dir) * 0.35) * near;
  c = mix(c, c * 0.72, lin(min(sf, 1.0 - sf) * sw, 0.9, pm) * 0.7);                          // Feldränder
  // Ränder der Blöcke: Hecken (dunkel) oder Feldwege (hell), je Kante zufällig
  float ex = min(bf.x, 1.0 - bf.x) * bs.x, ez = min(bf.y, 1.0 - bf.y) * bs.y;
  vec2 ix = vec2(bc.x + step(0.5, bf.x), bc.y), iz = vec2(bc.x, bc.y + step(0.5, bf.y));
  float hedge = max(lin(ex, 4.0, pm) * step(0.55, h21(ix + 9.3)), lin(ez, 4.0, pm) * step(0.6, h21(iz + 4.1)));
  float track = max(lin(ex, 1.8, pm) * step(h21(ix + 9.3), 0.55) * step(0.45, h21(ix + 2.2)), lin(ez, 1.8, pm) * step(h21(iz + 4.1), 0.6) * step(0.3, h21(iz + 8.8)));
  c = mix(c, vec3(0.63, 0.60, 0.50), track * 0.85);
  c = mix(c, vec3(0.13, 0.22, 0.09) * (0.8 + 0.4 * vn(q / 5.0)), hedge * 0.9);
  // aus der Ferne: Mittelwert der Streifen, dann der Blöcke
  c = mix(avg * (0.88 + 0.24 * h21(bc)), c, 1.0 - smoothstep(sw * 0.3, sw * 1.2, pm));
  c = mix(avg, c, 1.0 - smoothstep(180.0, 600.0, pm));
  // Wald: grosse Stücke mit scharfem Rand, am Rand Laubbäume, aus der Nähe Baumkronen
  float fn = fb(p * 1.25 + vec2(4.2, 1.3)) * 0.86 + fb(p * 4.6 + 1.1) * 0.14, aa = fwidth(fn) + 1e-4;
  float fo = smoothstep(0.585 - aa, 0.585 + aa, fn);
  vec3 wood = mix(vec3(0.085, 0.15, 0.07), vec3(0.15, 0.24, 0.10), vn(q / 70.0));
  wood = mix(vec3(0.20, 0.31, 0.12), wood, smoothstep(0.585, 0.595, fn));
  wood *= 1.0 + (vn(q / 6.0) - 0.5) * 0.7 * (1.0 - smoothstep(1.5, 6.0, pm));
  // Dörfer: Häuser mit roten und grauen Dächern, Gärten, Strassen; aus der Ferne ein Mittelwert
  vec2 vc = floor(q / 2600.0), vo = (vec2(h21(vc + 1.3), h21(vc + 7.9)) - 0.5) * 1300.0, vp = q - (vc + 0.5) * 2600.0 - vo;
  float vr = 170.0 + 260.0 * h21(vc + 4.4);
  float vil = step(0.42, h21(vc + 3.3)) * (1.0 - smoothstep(vr * 0.7, vr, length(vp) + (vn(q / 90.0) - 0.5) * 140.0));
  vec2 ls = vec2(30.0, 24.0), lc = floor(r / ls), lf = fract(r / ls) - 0.5;
  float hk = h21(lc + 2.2), street = step(mod(lc.y, 4.0), 0.5);
  vec2 hs = vec2(0.2 + 0.14 * h21(lc + 5.1), 0.18 + 0.12 * h21(lc + 6.7));
  float house = step(abs(lf.x), hs.x) * step(abs(lf.y), hs.y) * step(0.22, hk) * (1.0 - street);
  vec3 roof = hk < 0.5 ? vec3(0.58, 0.31, 0.22) : hk < 0.7 ? vec3(0.66, 0.40, 0.28) : hk < 0.85 ? vec3(0.40, 0.40, 0.42) : vec3(0.64, 0.62, 0.60);
  vec3 vcol = mix(vec3(0.34, 0.46, 0.20) * (0.85 + 0.3 * vn(q / 9.0)), roof, house);
  vcol = mix(vcol, vec3(0.52, 0.52, 0.52), street * 0.9);
  vcol = mix(vec3(0.50, 0.45, 0.37), vcol, 1.0 - smoothstep(3.0, 9.0, pm));
  gVil = vil;
  // Fluss mit Ufergehölz (südlich des Flughafens), Hauptstrasse (nördlich)
  float zr = (0.95 + 0.22 * sin(p.x * 0.8 + 0.6) + 0.10 * sin(p.x * 2.1 + 1.7) + 0.04 * sin(p.x * 5.3)) * 1852.0, dr = abs(q.y - zr);
  float riv = lin(dr, 20.0, pm), bank = lin(dr, 60.0, pm) * (1.0 - riv) * (0.6 + 0.4 * step(0.35, vn(q / 50.0)));
  float zs = (-1.25 + 0.06 * sin(p.x * 0.7 + 2.0)) * 1852.0, road = lin(abs(q.y - zs), 4.0, pm);
  vec3 col = mix(c, wood, fo);
  col = mix(col, vcol, vil);
  col = mix(col, vec3(0.12, 0.21, 0.09) * (0.8 + 0.4 * vn(q / 6.0)), bank);
  col = mix(col, vec3(0.33, 0.50, 0.53) * (0.9 + 0.15 * vn(q / 30.0)), riv);
  col = mix(col, vec3(0.38, 0.38, 0.40), road);
  return col;
}`;
const groundU = {
  uSea: { value: new T.Color() }, uSea2: { value: new T.Color() }, uFog: { value: new T.Color() }, uFogN: { value: 300 }, uFogF: { value: 3000 },
  uSun: { value: SUN }, uLight: { value: 1 }, uDark: { value: 0 }, uCov: { value: 0.5 }, uCY: { value: CLOUD_Y }, uHaze: { value: 0 },
};
// Netz des Bodens: um den Ursprung (Pisten des Steigflugs) feine Dreiecke, nach aussen immer gröbere. Zwei riesige
// Dreiecke werden nah an der Kamera falsch abgeschnitten (Löcher im Boden, durch die der Himmel scheint).
function groundGeo(x0, x1, z0, z1) {
  const ax = (a, b) => { const v = [0]; let x = 0, st = 0.5; while (x < 12000) { x += st; if (x > 6) st *= 1.25; v.push(x, -x); } return [a, b, ...v.filter(u => u > a && u < b)].sort((p, q) => p - q); };
  const xs = ax(x0, x1), zs = ax(z0, z1), nx = xs.length, pos = new Float32Array(nx * zs.length * 3), idx = [];
  zs.forEach((z, j) => xs.forEach((x, i) => { const o = (j * nx + i) * 3; pos[o] = x; pos[o + 2] = z; }));
  for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i; idx.push(a, a + nx, a + 1, a + 1, a + nx, a + nx + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(idx); return g;
}
const ground = new T.Mesh(groundGeo(-6600, 9400, -6000, 6000), new T.ShaderMaterial({
  uniforms: groundU, depthWrite: false, extensions: { derivatives: true },
  vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform vec3 uSea; uniform vec3 uSea2; uniform vec3 uFog; uniform float uFogN; uniform float uFogF; uniform float uLight; uniform vec3 uSun; uniform float uDark; uniform float uCY; uniform float uHaze;
varying vec3 vW;
${NOISE_GLSL}
${CLOUD_GLSL}
${LAND_GLSL}
${FARM_GLSL}
void main(){
  vec2 p = vW.xz; gVil = 0.0;
  float d = length(cameraPosition - vW);
  float px = length(fwidth(p));                       // NM pro Pixel
  float c = cont(p);
  float land = smoothstep(0.485, 0.5, c);
  // Relief und Licht: Höhe aus Rauschen, Normale aus Differenzen
  float m = mtn(p), e = 0.25 + px;
  float h0 = hgt(p, m), hx = hgt(p + vec2(e, 0.0), m), hz = hgt(p + vec2(0.0, e), m);
  vec3 N = normalize(vec3(-(hx - h0) / e * 14.0, 1.0, -(hz - h0) / e * 14.0));
  float lit = 0.55 + 0.6 * max(dot(N, uSun), 0.0);
  vec3 lc = lowland(p, px, m, h0, c);
  // Steigflug: rund um das Tal ein Talboden wie aus der Nähe gesehen
  float wF = uHaze * (1.0 - smoothstep(18.0, 30.0, length(p - vec2(4.0, 0.0))));
  if (wF > 0.0) { lc = mix(lc, farm(p, px), wF); lit = mix(lit, 0.55 + 0.6 * uSun.y, wF); }
  // Gebirge: Fels und Schnee nach Höhe und Steilheit
  float steep = 1.0 - N.y;
  vec3 rock = mix(vec3(0.48, 0.44, 0.39), vec3(0.62, 0.58, 0.52), fb(p / 0.8));
  lc = mix(lc, rock, smoothstep(0.25, 0.55, h0) * m + smoothstep(0.35, 0.6, steep) * m * 0.6);
  float snow = smoothstep(0.55, 0.7, h0 + (fb(p / 3.0) - 0.5) * 0.18) * smoothstep(0.75, 0.2, steep);
  lc = mix(lc, vec3(0.94, 0.96, 0.99), snow);
  lc *= lit;
  vec2 tc = floor(p / 6.0); vec2 to = (vec2(h21(tc + 1.3), h21(tc + 7.9)) - 0.5) * 4.0;
  // Meer: flach nahe der Küste heller, Sonnenglanz
  float shal = smoothstep(0.42, 0.485, c);
  vec3 sc = mix(uSea, uSea2, shal) * (0.94 + 0.1 * fb(p / 4.0));
  vec3 V3 = normalize(cameraPosition - vW), H = normalize(V3 + uSun);
  sc += vec3(1.0, 0.95, 0.85) * pow(max(H.y, 0.0), 160.0) * 0.6 * (1.0 - uDark);
  float beach = (smoothstep(0.485, 0.495, c) - smoothstep(0.497, 0.51, c)) * (1.0 - m);
  vec3 col = mix(sc, lc, land) + vec3(0.25, 0.22, 0.12) * beach * 0.5;
  // Wolkenschatten
  vec2 sp = p + uSun.xz / max(uSun.y, 0.3) * uCY;
  col *= 1.0 - 0.38 * cloudD(sp) * (1.0 - uDark);
  col *= uLight;
  // Nacht: kühler, Lichter der Dörfer und Städte
  col = mix(col, col * vec3(0.55, 0.65, 1.0), uDark);
  float tl = (1.0 - smoothstep(0.1, 0.5 + h21(tc) * 0.6, length(p - (tc + 0.5) * 6.0 - to))) * step(0.82, h21(tc + 3.3)) * (1.0 - m) * land;
  col += vec3(1.0, 0.72, 0.38) * tl * uDark * (0.25 + 0.55 * step(0.55, vn(p * 22.0)) * (1.0 - smoothstep(0.05, 0.3, px)) + 0.2 * smoothstep(0.05, 0.3, px));
  col += vec3(1.0, 0.74, 0.42) * gVil * uDark * (0.3 + 0.5 * step(0.6, vn(p * 1852.0 / 14.0)));
  float fg = smoothstep(uFogN, uFogF, d), hzz = (1.0 - exp(-d * 0.05)) * 0.7 * uHaze * (1.0 - uDark * 0.5);
  gl_FragColor = vec4(mix(col, uFog, max(fg * 0.92, hzz)), 1.0);
}`,
}));
ground.renderOrder = -5; WORLD.add(ground);

/* ---------- Wolkendecke: Haufenwolken auf einer Ebene unter den Reiseflughöhen (von oben gesehen) ---------- */
const CLOUDL = new T.Mesh(new T.PlaneGeometry(16000, 12000, 1, 1).rotateX(-Math.PI / 2).translate(1400, CLOUD_Y, 0), new T.ShaderMaterial({
  uniforms: groundU, transparent: true, depthWrite: false, extensions: { derivatives: true },
  vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform vec3 uFog; uniform float uFogN; uniform float uFogF; uniform float uLight; uniform vec3 uSun; uniform float uDark;
varying vec3 vW;
${NOISE_GLSL}
${CLOUD_GLSL}
void main(){
  vec2 p = vW.xz; float d = length(cameraPosition - vW), px = length(fwidth(p));
  float cd = cloudD(p);
  if (cd < 0.01) discard;
  float ts = cloudD(p - uSun.xz * 0.9);              // Richtung Sonne: dünner = heller
  float sh = clamp(0.8 + (cd - ts) * 1.1 + 0.25 * (fb(p / 0.6) - 0.5), 0.0, 1.0);
  vec3 c = mix(vec3(0.70, 0.74, 0.81), vec3(1.0, 0.99, 0.97), sh);
  c = mix(c, vec3(0.42, 0.48, 0.62), uDark * 0.75) * uLight;
  float a = smoothstep(0.02, 0.5, cd) * mix(0.97, 0.7, smoothstep(0.05, 0.3, px));
  if (cameraPosition.y < vW.y) a *= 0.6;
  float fg = smoothstep(uFogN, uFogF, d);
  gl_FragColor = vec4(mix(c, uFog, fg), a * (1.0 - fg * 0.6));
}`,
}));
CLOUDL.renderOrder = -4; WORLD.add(CLOUDL);

/* ---------- Wolken: Haufenwolken unter den Reiseflughöhen, dichter rund um die Flugplätze ---------- */
const CLOUD = makePuffWolken(T, { top: '#ffffff', bottom: '#93a1b4', fogColor: '#c9d6e4', fogDensity: 0.0009, opacity: 0.95 });
WORLD.add(CLOUD.mesh);
// Zwei Sätze: überhöht für Reise- und Gleitflug, in echter Grösse für den Steigflug (neben den Bahnen und über den Bergen)
const CLOUD_SETS = { def: [], climb: [] };
(function clouds() {
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const cu = (P, yOf, x, z, ft, w, n0, vs) => { const y = yOf(ft), n = n0 + Math.floor(r() * 5); for (let k = 0; k < n; k++) { const a = r() * TAU, q = r() * w; P.push([x + Math.cos(a) * q, y + r() * w * vs + (k === 0 ? w * 0.3 : 0), z + Math.sin(a) * q * 0.8, w * (0.45 + r() * 0.4), 0.75 + r() * 0.25]); } };
  for (let i = 0; i < 90; i++) { const x = -15 + r() * 150, z = (r() - 0.5) * 70; if ((Math.abs(z) < 30 && x < 34) || (Math.abs(z) < 14 && x < 120)) continue; cu(CLOUD_SETS.def, Y, x, z, 3000 + r() * 3500, 0.9 + r() * 1.3, 4, 0.45); }
  for (let i = 0; i < 70; i++) {
    const x = -12 + r() * 44, z = (r() - 0.5) * 40;
    if (Math.abs(z) < 2.6 && x < 18) continue;                       // Bahnen frei
    if (x > -2 && x < 6.5 && z > 1.2 && z < 7) continue;               // Blick der Kamera auf den Sattel frei
    cu(CLOUD_SETS.climb, Yc, x, z, 4600 + r() * 1600, 0.22 + r() * 0.3, 6, 1.1);
  }
  CLOUD.set(CLOUD_SETS.def); CLOUD.cur = 'def';
})();
function useClouds(k) {
  if (CLOUD.cur === k) return; CLOUD.cur = k;
  // Steigflug: keine Bäusche im Berg
  CLOUD.set(k === 'climb' && ridgeH ? CLOUD_SETS.climb.filter(q => q[1] - q[3] * 0.5 > ridgeH(q[0], q[2]) + 0.12) : CLOUD_SETS[k]);
}

/* ---------- Marken für den Reiseflug: Startlinie und alle 100 NM eine Linie quer über die Bahnen ---------- */
const TICKS = group(WORLD), tickMesh = tubes(1.6), tickBig = tubes(3);
TICKS.add(tickMesh); TICKS.add(tickBig);
const tickLabels = [];
function buildTicks(maxD, zw, every, y) {
  const a = [], b = [];
  for (let d = 0; d <= maxD + 1e-6; d += every) (d % (every * 5) === 0 ? b : a).push({ p: seg(V(d, y, -zw), V(d, y, zw), 12), c: d === 0 ? '#ffffff' : '#ffffff', a: d % (every * 5) === 0 ? 0.85 : 0.45 });
  // Mittellinien der Bahnen am Boden
  tickMesh.geometry = tubeGeo(a, tickMesh.geometry); tickBig.geometry = tubeGeo(b, tickBig.geometry);
  tickLabels.forEach((o, k) => { o.d0 = k * every * 5; o.on = o.d0 <= maxD + 1e-6; });
}
for (let k = 0; k <= 8; k++) tickLabels.push(label(k ? fmt(k * 500) + ' NM' : 'Start', '', '#ffffff', () => V(tickLabels[k].d0, TICKS.userData.y || 0, laneSpan() + 5), () => TICKS.visible && tickLabels[k].on, 8));

/* ---------- Flugplätze: einfache Bauweise (Gleitflug, aus der Ferne gesehen) ---------- */
// Graspiste rundherum, Asphaltpisten mit Schwellenbalken und Mittellinie, Rollweg, Vorfeld, Terminal mit Glasband, Turm und
// Hangars. Flächen leicht übereinander (gegen Flimmern), matt (keine Spiegelung des Himmels).
const matte = c => mStd(c, { roughness: 1, metalness: 0, envMapIntensity: 0.15 });
const aptMats = { grass: matte('#5c7a3a'), asph: matte('#3b4047'), taxi: matte('#555b63'), apron: matte('#7a8088'), white: new T.MeshBasicMaterial({ color: '#eef1f4' }), yel: new T.MeshBasicMaterial({ color: '#e3b23c' }),
  bld: mStd('#e4e7eb', { roughness: 0.7, envMapIntensity: 0.4 }), roof: matte('#9ca3ad'), glass: mStd('#3d5a78', { roughness: 0.15, metalness: 0.6 }), hang: mStd('#a3abb5', { roughness: 0.6, metalness: 0.15, envMapIntensity: 0.3 }) };
function runway(parent, x0, x1, z, w) {
  const g = group(parent), L = x1 - x0, cx = (x0 + x1) / 2;
  mesh(new T.BoxGeometry(L, 0.004, w), aptMats.asph, g, [cx, 0.008, z]);
  for (let k = 0; k < 24; k++) { const x = x0 + L * (0.08 + k / 24 * 0.84); mesh(new T.BoxGeometry(L * 0.018, 0.004, w * 0.05), aptMats.white, g, [x, 0.0105, z]); }
  for (const e of [x0, x1]) {
    const sg = e === x0 ? 1 : -1;
    for (let k = -3; k <= 3; k++) if (k) mesh(new T.BoxGeometry(L * 0.025, 0.004, w * 0.07), aptMats.white, g, [e + sg * L * 0.022, 0.0105, z + k * w * 0.12]);
    for (const s2 of [-1, 1]) mesh(new T.BoxGeometry(L * 0.05, 0.004, w * 0.1), aptMats.white, g, [e + sg * L * 0.1, 0.0105, z + s2 * w * 0.22]);
  }
  for (const s2 of [-1, 1]) mesh(new T.BoxGeometry(L * 0.99, 0.004, w * 0.025), aptMats.white, g, [cx, 0.0105, z + s2 * w * 0.46]);
  return g;
}
// x0 … x1 Pisten, zs Lage der Pisten, w Breite; side: Seite (±1) für Rollweg und Gebäude
function airport(parent, x0, x1, zs, w, side) {
  const g = group(parent), L = x1 - x0, cx = (x0 + x1) / 2, zMin = Math.min(...zs), zMax = Math.max(...zs);
  const zb = side > 0 ? zMax + w * 3.5 : zMin - w * 3.5;          // Gebäudereihe
  const z0 = Math.min(zMin, zb) - w * 4, z1 = Math.max(zMax, zb) + w * 4;
  mesh(new T.BoxGeometry(L * 1.18, 0.004, z1 - z0), aptMats.grass, g, [cx, 0.004, (z0 + z1) / 2]);
  zs.forEach(z => runway(g, x0, x1, z, w));
  const zt = side > 0 ? zMax + w * 1.6 : zMin - w * 1.6;          // Rollweg
  mesh(new T.BoxGeometry(L * 0.96, 0.004, w * 0.45), aptMats.taxi, g, [cx, 0.0075, zt]);
  for (const f of [0.02, 0.35, 0.65, 0.98]) mesh(new T.BoxGeometry(w * 0.45, 0.004, Math.abs(zt - (side > 0 ? zMax : zMin)) + w * 0.2), aptMats.taxi, g, [x0 + L * f, 0.0075, (zt + (side > 0 ? zMax : zMin)) / 2]);
  const ap = mesh(new T.BoxGeometry(L * 0.42, 0.004, w * 2.2), aptMats.apron, g, [cx, 0.0075, zb]);
  const zh = zb + side * w * 1.6;
  const term = mesh(new T.BoxGeometry(L * 0.3, w * 0.55, w * 0.9), aptMats.bld, g, [cx, 0.004 + w * 0.275, zh]);
  mesh(new T.BoxGeometry(L * 0.302, w * 0.16, w * 0.92), aptMats.glass, g, [cx, 0.004 + w * 0.3, zh]);
  mesh(new T.BoxGeometry(L * 0.31, w * 0.05, w * 0.95), aptMats.roof, g, [cx, 0.004 + w * 0.57, zh]);
  const tx = cx - L * 0.22;
  mesh(new T.CylinderGeometry(w * 0.13, w * 0.17, w * 1.5, 12), aptMats.bld, g, [tx, w * 0.75, zh]);
  mesh(new T.CylinderGeometry(w * 0.3, w * 0.22, w * 0.3, 12), aptMats.glass, g, [tx, w * 1.62, zh]);
  mesh(new T.CylinderGeometry(w * 0.32, w * 0.32, w * 0.06, 12), aptMats.roof, g, [tx, w * 1.8, zh]);
  for (const f of [0.25, 0.36]) { const hg = new T.CylinderGeometry(w * 0.6, w * 0.6, w * 1.4, 20, 1, false, 0, Math.PI); hg.rotateX(Math.PI / 2); hg.rotateZ(Math.PI / 2); mesh(hg, aptMats.hang, g, [cx + L * f, 0.004, zh]); }
  return g;
}


/* ---------- Flughafen für den Start (Steigflug): zwei Parallelpisten in echter Grösse ----------
   Alle flachen Teile (Gras, Pisten mit Markierungen nach ICAO, Rollwege mit Haltelinien, Vorfeld) zeichnet ein Shader in
   Metern; die Pistenbezeichnungen kommen aus einer Bildtafel. Schwelle 09 bei x = 0 der Gruppe; die Gruppe wird so
   verschoben, dass die Flugzeuge an der Schwelle stehen und am Ende des Startlaufs bei x = 0 abheben (dort beginnt die
   Rechnung des Steigflugs). Pisten in z = ∓RWY_Z: Nord 09L/27R (Vx), Süd 09R/27L (Vy). Flach gezeichnet ohne Tiefe
   (zuerst nach dem Boden), darum flimmert nichts; Gebäude, Flugzeuge und Berg stehen normal darauf. */
const AIRP = group(WORLD);
const RWY_Z = 0.3, RWY_L = 1.75;                                   // Abstand der Pisten 1,1 km (unabhängige Starts ab 760 m)
const AIRM = group(AIRP); AIRM.scale.setScalar(KM);                 // Inhalt in Metern
const RL = Math.round(RWY_L / KM), RZ = Math.round(RWY_Z / KM), TWZ = RZ - 190;
const TC = 2450, TLEN = 900;                                       // Terminal (Mitte x, Länge): östlich des Abhebepunkts, damit es die Flugzeuge beim Startlauf nicht verdeckt
const APX = [TC - 600, TC + 600], APZ = 300;                       // Vorfeld (x von … bis, z ±) um das Terminal in der Mitte
const TB0 = TC - TLEN / 2 + 40, NB = 10;                           // erste Fluggastbrücke, Anzahl je Seite (85 m Abstand)
const ABX = [-980, RL + 980], ABZ = RZ + 430;                      // Flughafengelände
// Bildtafel der Pistenbezeichnungen: je Kachel 12 m × 24 m (Buchstabe näher an der Schwelle, Zahl dahinter)
const numTex = (() => {
  const { c, g, t } = canvasTex(1024, 512);
  const draw = () => {
    g.clearRect(0, 0, 1024, 512);
    ['09L', '27R', '09R', '27L'].forEach((d, i) => {
      g.save(); g.translate(i * 256 + 128, 0); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      g.font = '700 250px ' + FONT; g.save(); g.scale(0.5, 1); g.fillText(d.slice(0, 2), 0, 214); g.restore();
      g.save(); g.scale(0.62, 1); g.fillText(d[2], 0, 470); g.restore(); g.restore();
    });
    t.needsUpdate = true; dirty = true;
  };
  draw(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 8; return t;
})();
const airU = Object.assign({}, groundU, { uNum: { value: numTex } });
const AIR_GLSL = `
uniform sampler2D uNum;
// Rechteck [a, b] mit Breite w (Pixel in Metern) gefiltert: kein Flimmern bei feinen Linien
float cv(float x, float w, float a, float b){ return clamp((min(x + 0.5 * w, b) - max(x - 0.5 * w, a)) / w, 0.0, 1.0); }
float bx(vec2 p, vec2 w, vec2 a, vec2 b){ return cv(p.x, w.x, a.x, b.x) * cv(p.y, w.y, a.y, b.y); }
// Streifen mit Periode P, je D lang an (ab Phase 0), gefiltert
float pF(float x, float P, float D){ return floor(x / P) * D + min(mod(x, P), D); }
float pr(float x, float w, float P, float D){ return clamp((pF(x + 0.5 * w, P, D) - pF(x - 0.5 * w, P, D)) / w, 0.0, 1.0); }
// Markierungen einer Piste: q = (Weg ab Schwelle 09, Abstand von der Mittellinie) in m; t09, t27 = Kachel der Bezeichnung
float rwyPaint(vec2 q, vec2 w, float t09, float t27){
  float far = step(${(RL / 2).toFixed(1)}, q.x);
  float s = mix(q.x, ${RL.toFixed(1)} - q.x, far), d = mix(q.y, -q.y, far), ad = abs(d), tile = mix(t09, t27, far);
  float m = cv(ad, w.y, 21.6, 22.5) * cv(q.x, w.x, 0.0, ${RL.toFixed(1)});                         // Seitenstreifen
  m = max(m, pr(ad - 1.8, w.y, 3.6, 1.8) * cv(ad, w.y, 1.8, 21.6) * cv(s, w.x, 6.0, 36.0));          // Schwellenbalken
  m = max(m, cv(q.y, w.y, -0.45, 0.45) * pr(q.x - 84.0, w.x, 50.0, 30.0) * cv(q.x, w.x, 84.0, ${(RL - 84).toFixed(1)}));   // Mittellinie 30 m / 20 m
  m = max(m, cv(ad, w.y, 9.5, 17.5) * cv(s, w.x, 400.0, 460.0));                                     // Zielpunkt
  // Aufsetzzone: Gruppen bei 150, 300 (3 Streifen), 600, 750 (2), 900 (1)
  float tz = 0.0;
  for (int k = 0; k < 5; k++){
    float s0 = k == 0 ? 150.0 : k == 1 ? 300.0 : k == 2 ? 600.0 : k == 3 ? 750.0 : 900.0, n = k < 2 ? 3.0 : k < 4 ? 2.0 : 1.0;
    tz = max(tz, cv(s, w.x, s0, s0 + 22.5) * pr(ad - 9.0, w.y, 3.3, 1.8) * cv(ad, w.y, 9.0, 9.0 + n * 3.3 - 1.5));
  }
  m = max(m, tz);
  // Bezeichnung: 12 m breit, 24 m lang, ab 48 m hinter der Schwelle; links des Piloten u = 0
  vec2 uv = vec2((d + 6.0) / 12.0, (s - 48.0) / 24.0);
  if (uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0) m = max(m, texture2D(uNum, vec2((tile + uv.x) * 0.25, uv.y)).a);
  return m;
}`;
const airMat = new T.ShaderMaterial({
  uniforms: airU, depthWrite: false, extensions: { derivatives: true },
  vertexShader: 'varying vec3 vW; varying vec2 vL; void main(){ vL = position.xz; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform vec3 uFog; uniform float uFogN; uniform float uFogF; uniform float uLight; uniform vec3 uSun; uniform float uDark; uniform float uHaze;
varying vec3 vW; varying vec2 vL;
${NOISE_GLSL}
${AIR_GLSL}
void main(){
  vec2 p = vL; vec2 w = max(fwidth(p), vec2(1e-3)); float px = max(w.x, w.y);
  float fine = 1.0 - smoothstep(0.4, 2.5, px);                     // feine Körnung nur aus der Nähe
  // Gras: Mähstreifen längs der Pisten, Flecken
  float mow = pr(p.y, w.y, 28.0, 14.0);
  vec3 col = mix(vec3(0.34, 0.47, 0.20), vec3(0.42, 0.55, 0.24), mow * (1.0 - smoothstep(4.0, 14.0, px)) * 0.8 + 0.1);
  col *= 0.86 + 0.2 * fb(p / 90.0) + 0.1 * (fb(p / 9.0) - 0.5) * (1.0 - smoothstep(1.0, 6.0, px));
  col = mix(col, vec3(0.55, 0.56, 0.33), smoothstep(0.62, 0.8, fb(p / 160.0 + 3.0)) * 0.5);
  // Rollwege: parallel zu jeder Piste (innen), Verbindungen zur Piste, Querrollwege zum Vorfeld
  float tw = 0.0, tws = 0.0, tc = 0.0, hold = 0.0;
  for (int r = 0; r < 2; r++){
    float sg = r == 0 ? -1.0 : 1.0, zt = sg * ${TWZ.toFixed(1)}, zr = sg * ${RZ.toFixed(1)};
    tw = max(tw, bx(p, w, vec2(-90.0, zt - 11.5), vec2(${(RL + 90).toFixed(1)}, zt + 11.5)));
    tws = max(tws, bx(p, w, vec2(-95.0, zt - 17.0), vec2(${(RL + 95).toFixed(1)}, zt + 17.0)));
    tc = max(tc, cv(p.y, w.y, zt - 0.2, zt + 0.2) * cv(p.x, w.x, -78.0, ${(RL + 78).toFixed(1)}));
    for (int k = 0; k < 5; k++){
      float xc = k == 0 ? 22.0 : k == 1 ? 880.0 : k == 2 ? 1690.0 : k == 3 ? 2480.0 : ${(RL - 22).toFixed(1)};
      float z0 = min(zt, zr), z1 = max(zt, zr);
      tw = max(tw, bx(p, w, vec2(xc - 11.5, z0), vec2(xc + 11.5, z1)));
      tws = max(tws, bx(p, w, vec2(xc - 17.0, z0), vec2(xc + 17.0, z1)));
      tc = max(tc, cv(p.x, w.x, xc - 0.2, xc + 0.2) * cv(p.y, w.y, z0 + 12.0, z1 - 30.0));
      // Haltelinie 90 m vor der Pistenmitte: zwei durchgezogene, zwei gestrichelte Linien (gestrichelt zur Piste)
      float zh = zr - sg * 90.0, dd = (p.y - zh) * sg;            // dd > 0 Richtung Piste
      float across = cv(p.x, w.x, xc - 11.5, xc + 11.5);
      float solid = cv(dd, w.y, -1.05, -0.75) + cv(dd, w.y, -0.45, -0.15);
      float dash = (cv(dd, w.y, 0.15, 0.45) + cv(dd, w.y, 0.75, 1.05)) * pr(p.x - xc + 11.5, w.x, 1.8, 0.9);
      hold = max(hold, (solid + dash) * across);
    }
    for (int k = 0; k < 2; k++){
      float xc = k == 0 ? ${(APX[0] + 150).toFixed(1)} : ${(APX[1] - 150).toFixed(1)}, z0 = min(zt, sg * ${APZ.toFixed(1)}), z1 = max(zt, sg * ${APZ.toFixed(1)});
      tw = max(tw, bx(p, w, vec2(xc - 11.5, z0), vec2(xc + 11.5, z1)));
      tws = max(tws, bx(p, w, vec2(xc - 17.0, z0), vec2(xc + 17.0, z1)));
      tc = max(tc, cv(p.x, w.x, xc - 0.2, xc + 0.2) * cv(p.y, w.y, z0 + 12.0, z1 - 12.0));
    }
  }
  // Vorfeld (Beton in Platten) mit Rollgasse und Einfahrlinien zu den Standplätzen
  float ap = bx(p, w, vec2(${APX[0].toFixed(1)}, -${APZ.toFixed(1)}), vec2(${APX[1].toFixed(1)}, ${APZ.toFixed(1)}));
  float jt = (1.0 - min(1.0, pr(p.x, w.x, 7.5, 7.35) * pr(p.y, w.y, 7.5, 7.35))) * fine * 0.5;
  vec3 conc = vec3(0.66, 0.66, 0.63) * (0.92 + 0.1 * fb(p / 30.0)) * (1.0 - 0.18 * jt) * (1.0 - 0.12 * smoothstep(0.7, 0.85, fb(p / 6.0 + 2.0)) * fine);
  float lane = 0.0, stand = 0.0;
  for (int r = 0; r < 2; r++){
    float sg = r == 0 ? -1.0 : 1.0;
    lane = max(lane, cv(p.y, w.y, sg * 215.0 - 0.2, sg * 215.0 + 0.2) * cv(p.x, w.x, ${APX[0] + 40}.0, ${APX[1] - 40}.0));
    float sx = mod(p.x - ${TB0.toFixed(1)}, 85.0), inS = cv(p.x, w.x, ${(TB0 - 20).toFixed(1)}, ${(TB0 + (NB - 1) * 85 + 20).toFixed(1)});
    stand = max(stand, cv(sx, w.x, -0.2, 0.2) * cv(p.y * sg, w.y, 48.0, 215.0) * inS);
    stand = max(stand, cv(sx, w.x, -3.0, 3.0) * cv(p.y * sg, w.y, 70.0, 70.4) * inS);
  }
  // Pisten: Asphalt mit Körnung, Längsfugen, Gummiabrieb in den Aufsetzzonen, hellere Schultern
  float rw = 0.0, rs = 0.0, paint = 0.0;
  vec3 asph = vec3(0.235, 0.245, 0.26);
  float rub = 0.0;
  for (int r = 0; r < 2; r++){
    float sg = r == 0 ? -1.0 : 1.0, zr = sg * ${RZ.toFixed(1)};
    vec2 q = vec2(p.x, p.y - zr);
    rw = max(rw, bx(q, w, vec2(0.0, -22.5), vec2(${RL.toFixed(1)}, 22.5)));
    rs = max(rs, bx(q, w, vec2(-60.0, -30.0), vec2(${(RL + 60).toFixed(1)}, 30.0)));
    float s2 = min(q.x, ${RL.toFixed(1)} - q.x);
    rub = max(rub, smoothstep(200.0, 450.0, s2) * (1.0 - smoothstep(900.0, 1500.0, s2)) * (1.0 - smoothstep(4.0, 13.0, abs(q.y))) * (0.55 + 0.45 * vn(vec2(q.x / 40.0, q.y / 1.5))));
    paint = max(paint, rwyPaint(q, w, r == 0 ? 0.0 : 2.0, r == 0 ? 1.0 : 3.0));
  }
  float grain = (h21(floor(p * 4.0)) - 0.5) * 0.12 * fine;
  vec3 rcol = asph * (0.93 + 0.12 * fb(p / 25.0) + grain) * (1.0 - 0.35 * rub);
  rcol *= 1.0 - 0.1 * cv(mod(p.y + 3.75, 7.5), w.y, 0.0, 0.25) * fine;            // Fugen der Belagsbahnen
  vec3 scol = vec3(0.36, 0.37, 0.37) * (0.92 + 0.12 * fb(p / 18.0) + grain);
  vec3 tcol = vec3(0.30, 0.31, 0.32) * (0.93 + 0.12 * fb(p / 20.0) + grain);
  // Umfahrungsstrasse und Zaun am Rand des Geländes
  vec2 ab = vec2(${((ABX[1] - ABX[0]) / 2).toFixed(1)}, ${ABZ.toFixed(1)}), ac = vec2(${((ABX[0] + ABX[1]) / 2).toFixed(1)}, 0.0);
  vec2 e = abs(p - ac) - ab; float edge = max(e.x, e.y);
  if (edge > 0.0) discard;
  float road = cv(edge, max(w.x, w.y), -14.0, -7.0), fence = cv(edge, max(w.x, w.y), -3.4, -2.8);
  col = mix(col, vec3(0.30, 0.31, 0.32), road);
  col = mix(col, scol, tws * (1.0 - ap));
  col = mix(col, tcol, tw);
  col = mix(col, conc, ap);
  col = mix(col, scol, rs);
  col = mix(col, rcol, rw);
  vec3 yel = vec3(0.92, 0.72, 0.18);
  col = mix(col, yel, clamp(tc * (1.0 - rw) + lane * ap + stand * ap, 0.0, 1.0) * 0.95);
  col = mix(col, yel, hold * (1.0 - rw));
  col = mix(col, vec3(0.93, 0.94, 0.95), paint * 0.94);
  col = mix(col, vec3(0.2, 0.22, 0.2), fence * 0.7);
  // Licht wie der Boden, Nacht, Dunst
  col *= (0.55 + 0.6 * max(uSun.y, 0.0)) * uLight;
  col = mix(col, col * vec3(0.55, 0.65, 1.0), uDark);
  float dc = length(cameraPosition - vW), fg = smoothstep(uFogN, uFogF, dc), hzz = (1.0 - exp(-dc * 0.05)) * 0.7 * uHaze * (1.0 - uDark * 0.5);
  gl_FragColor = vec4(mix(col, uFog, max(fg * 0.92, hzz)), 1.0);
}`,
});
const airfield = mesh(new T.PlaneGeometry(ABX[1] - ABX[0], 2 * ABZ, 1, 1).rotateX(-Math.PI / 2).translate((ABX[0] + ABX[1]) / 2, 0.05, 0), airMat, AIRM);
airfield.renderOrder = -3;
// Gebäude in der Mitte zwischen den Pisten: Terminal mit Glasfront und Fluggastbrücken, Turm, Hangars, Feuerwehr, Parkhaus
const bldM = { wall: mStd('#e6e8eb', { roughness: 0.75, envMapIntensity: 0.35 }), glass: mStd('#5b7896', { roughness: 0.12, metalness: 0.65 }), roof: matte('#a5acb5'), dark: matte('#59606a'),
  hang: mStd('#b9c0c8', { roughness: 0.55, metalness: 0.2, envMapIntensity: 0.35 }), red: matte('#b6423a'), bridge: mStd('#cfd5dc', { roughness: 0.5, metalness: 0.3 }) };
(function buildings() {
  const B = (w, h, d, m, x, y, z) => mesh(new T.BoxGeometry(w, h, d), m, AIRM, [x, y + h / 2, z]);
  // Terminal: lang, zweigeschossig mit Glasband, darüber flaches Dach mit Technik
  B(TLEN, 9, 92, bldM.wall, TC, 0, 0); B(TLEN + 1, 10, 93, bldM.glass, TC, 9, 0); B(TLEN + 10, 1.6, 98, bldM.roof, TC, 19, 0);
  for (let k = 0; k < 5; k++) B(60, 4, 30, bldM.dark, TC - 360 + k * 180, 20.6, (k % 2 ? 1 : -1) * 18);
  // Fluggastbrücken zu den Standplätzen auf beiden Seiten
  for (let k = 0; k < NB; k++) for (const sg of [-1, 1]) { const x = TB0 + k * 85 + 20; B(4, 4, 26, bldM.bridge, x, 4, sg * 59); B(5, 5, 5, bldM.bridge, x, 3.5, sg * 73); }
  // Turm am südlichen Vorfeld
  const tw = group(AIRM, [APX[0] - 120, 0, 230]);
  mesh(new T.CylinderGeometry(3.6, 4.6, 54, 16), bldM.wall, tw, [0, 27, 0]);
  mesh(new T.CylinderGeometry(9.5, 7.5, 7, 16), bldM.glass, tw, [0, 57.5, 0]);
  mesh(new T.CylinderGeometry(10, 10, 1.4, 16), bldM.roof, tw, [0, 61.7, 0]);
  mesh(new T.CylinderGeometry(0.3, 0.3, 9, 6), bldM.dark, tw, [0, 66, 0]);
  // Hangars im Westen (gewölbtes Dach), Feuerwehr, Parkhaus
  for (const [x, z] of [[480, -RZ - 260], [600, -RZ - 260], [720, -RZ - 260]]) {
    B(100, 14, 70, bldM.hang, x, 0, z);
    const rg = new T.CylinderGeometry(35, 35, 100, 24, 1, false, -Math.PI / 2, Math.PI); rg.rotateZ(Math.PI / 2); rg.scale(1, 0.32, 1);
    mesh(rg, bldM.hang, AIRM, [x, 14, z]);
  }
  B(60, 9, 26, bldM.red, 1100, 0, -RZ - 230); B(40, 6, 30, bldM.wall, 1160, 0, -RZ - 250);
})();
// Lichter für die Nacht: Pistenrand weiss, Mittellinie, Schwelle grün, Ende rot, Anflug, Rollwege grün
const airLights = (() => {
  const P = [], Cc = [], add = (x, z, c, s) => { P.push(x, 1.2, z); Cc.push(c[0], c[1], c[2], s); };
  const W = [1, 0.92, 0.75], G = [0.3, 1, 0.45], R = [1, 0.25, 0.2], Bl = [0.35, 0.55, 1];
  for (const sg of [-1, 1]) {
    const zr = sg * RZ, zt = sg * TWZ;
    for (let x = 0; x <= RL; x += 60) { add(x, zr - 31, W, 1.2); add(x, zr + 31, W, 1.2); }
    for (let x = 15; x < RL; x += 30) add(x, zr, W, 0.8);
    for (let z = -21; z <= 21; z += 3) { add(-3, zr + z, G, 1.1); add(RL + 3, zr + z, R, 1.1); }
    for (const e of [0, 1]) for (let k = 1; k <= 30; k++) {
      const x = e ? RL + k * 30 : -k * 30; add(x, zr, W, 1.4);
      if (k % 10 === 0) for (let z = -15; z <= 15; z += 2.5) if (z) add(x, zr + z, W, 1.2);
    }
    for (let x = -60; x <= RL + 60; x += 30) add(x, zt, G, 0.7);
    for (let x = -60; x <= RL + 60; x += 60) { add(x, zt - 16, Bl, 0.7); add(x, zt + 16, Bl, 0.7); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aC', new T.Float32BufferAttribute(Cc, 4));
  const m = new T.ShaderMaterial({ uniforms: { uS: { value: 1 }, uA: { value: 0 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: 'attribute vec4 aC; uniform float uS; varying vec3 vC; void main(){ vC = aC.rgb; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = clamp(uS * aC.a * 2.6 / -mv.z, 1.5, 14.0); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform float uA; varying vec3 vC; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard; gl_FragColor = vec4(vC * uA * (smoothstep(1.0, 0.0, r) * 0.7 + smoothstep(0.35, 0.0, r)), 1.0); }' });
  const pts = new T.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 6; AIRM.add(pts); return pts;
})();

/* ---------- Gebirge um die Steigflugbahn (Steigflug) ---------- */
// Eine Bergkette quer zur Bahn, OBX NM nach dem Abheben: über den Pisten ein Sattel genau in Reglerhöhe (ft über dem Platz),
// im Norden ein Massiv mit Gipfeln, im Süden ein tieferer Ausläufer und Hügel (die Kamera schaut von Süden darüber), hinter
// dem Sattel ein Tal und weiter östlich eine zweite Kette. Ein Netz (dicht um den Sattel), Farben im Shader: Wald, Wiesen,
// Fels mit Bändern, Geröll, Schnee nach Höhe über Meer und Steilheit, feine Unebenheiten aus Rauschen.
const OBX = 6;
const RIDGE = group(WORLD);
const terU = Object.assign({}, groundU, { uBase: { value: 0 }, uH0: { value: 0 } });
const ridge = new T.Mesh(new T.BufferGeometry(), new T.ShaderMaterial({
  uniforms: terU, extensions: { derivatives: true },
  vertexShader: 'attribute float aCav; varying vec3 vW; varying vec3 vN; varying float vCav; void main(){ vCav = aCav; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform vec3 uSea; uniform vec3 uFog; uniform float uFogN; uniform float uFogF; uniform float uLight; uniform vec3 uSun; uniform float uDark; uniform float uBase; uniform float uH0; uniform float uHaze;
varying vec3 vW; varying vec3 vN; varying float vCav;
${NOISE_GLSL}
${LAND_GLSL}
${FARM_GLSL}
void main(){
  float hN = vW.y - uBase;                                        // NM über dem Platz
  if (hN < 0.0006) discard;                                       // flach: dort zeichnet der Boden (und der Flughafen)
  vec2 p = vW.xz; float px = length(fwidth(p)), d = length(cameraPosition - vW);
  float alt = uH0 + hN * 6076.12;                                 // Höhe über Meer (ft)
  vec3 Ng = normalize(vN);
  float sl = 1.0 - Ng.y;                                          // Steilheit: 0 flach, 0.13 = 30°, 0.29 = 45°
  float cv = clamp(vCav, -1.0, 1.0);                              // Form: + Grat und Rippe, − Rinne und Mulde
  // Rauschen in drei Grössen; feines nur so weit, wie man es sieht (sonst flimmert es)
  float fd2 = 1.0 - smoothstep(0.02, 0.07, px), fd3 = 1.0 - smoothstep(0.003, 0.012, px);
  float n1 = fb(p * 2.2 + 3.0), n2 = mix(0.5, fb(p * 9.0 + 9.0), fd2), n3 = mix(0.5, vn(p * 60.0), fd3);
  // mittlere Unebenheiten in der Normale
  float e = 0.004, b0 = fb(p * 14.0), bx = fb((p + vec2(e, 0.0)) * 14.0), bz = fb((p + vec2(0.0, e)) * 14.0);
  vec3 N = normalize(Ng + vec3(b0 - bx, 0.0, b0 - bz) * 3.0 * fd2);
  // Waldgrenze um 5400 ft, an Sonnenhängen höher; Wald in grossen Flächen mit Lichtungen, nicht in steilem Fels
  float tl = 5400.0 + (n1 - 0.5) * 1100.0 + Ng.z * 500.0;
  float below = 1.0 - smoothstep(tl - 250.0, tl + 150.0, alt);
  float wood = smoothstep(0.31, 0.37, n1 * 0.7 + n2 * 0.2 + n3 * 0.1 + cv * 0.12) * below * (1.0 - smoothstep(0.20, 0.30, sl));
  // Farben: Wiese im Tal, Alpweide (bräunlich) über der Waldgrenze, Wald, Fels mit Schichten, Geröll, Schnee
  float up = smoothstep(tl - 300.0, tl + 900.0, alt);
  vec3 grass = mix(mix(vec3(0.33, 0.44, 0.18), vec3(0.44, 0.51, 0.23), n2), mix(vec3(0.46, 0.47, 0.27), vec3(0.57, 0.53, 0.37), n2), up);
  vec3 forest = mix(vec3(0.09, 0.15, 0.08), vec3(0.17, 0.25, 0.10), smoothstep(0.42, 0.68, n2) * (1.0 - up * 0.7)) * (0.8 + 0.4 * n3);
  float strata = sin(alt * 0.010 + n2 * 4.0) * 0.5 + 0.5;
  vec3 rock = mix(vec3(0.39, 0.375, 0.35), vec3(0.58, 0.555, 0.51), n2 * 0.55 + strata * 0.45) * (0.9 + 0.2 * n3);
  vec3 scree = mix(vec3(0.54, 0.52, 0.49), vec3(0.66, 0.64, 0.60), n3);
  float rk = clamp(smoothstep(0.17, 0.30, sl + (n2 - 0.5) * 0.12 + cv * 0.05) + smoothstep(6900.0, 8000.0, alt + (n1 - 0.5) * 1400.0 + cv * 600.0) * 0.85, 0.0, 1.0);
  float sc = smoothstep(6100.0, 6900.0, alt + n1 * 600.0) * smoothstep(0.15, -0.5, cv) * (1.0 - rk) * 0.85;
  float snow = smoothstep(7800.0, 8400.0, alt + (n1 - 0.5) * 1500.0 + (n2 - 0.5) * 500.0 - cv * 350.0) * (1.0 - smoothstep(0.33, 0.48, sl));
  // aus der Nähe: Gras in Flecken, Viehwege, einzelne Felsbrocken
  float nf = 1.0 - smoothstep(0.0015, 0.006, px);
  grass *= 1.0 + nf * ((vn(p * 240.0) - 0.5) * 0.22 + (vn(p * 700.0) - 0.5) * 0.12);
  float bl = smoothstep(0.80, 0.86, vn(p * 160.0 + 3.0)) * nf * up;
  grass = mix(grass, rock * 1.1, bl);
  vec3 col = mix(grass, forest, wood);
  col = mix(col, scree, sc); col = mix(col, rock, rk);
  col = mix(col, vec3(0.93, 0.95, 0.99), snow);
  // Licht: Sonne, Himmel (oben bläulich), Rinnen dunkler und Grate heller (Umgebungsverdeckung aus der Form)
  float dif = max(dot(N, uSun), 0.0), ao = clamp(0.8 + cv * 0.32, 0.45, 1.1);
  vec3 sky = mix(vec3(0.30, 0.32, 0.31), vec3(0.52, 0.62, 0.80), N.y * 0.5 + 0.5);
  col *= sky * 0.62 * ao + vec3(1.0, 0.95, 0.86) * dif * 0.95 * mix(1.0, ao, 0.4);
  // am Fuss der Hänge in die Felder des Bodens übergehen (gleiche Farben und gleiches Licht wie der Boden)
  vec3 low = farm(p, px) * (0.55 + 0.6 * max(dot(Ng, uSun), 0.0));
  col = mix(low, col, smoothstep(0.004, 0.05, hN));
  col *= uLight;
  col = mix(col, col * vec3(0.55, 0.65, 1.0), uDark);
  // Dunst (Luftperspektive): ferne Hänge heller und bläulicher
  float fg = smoothstep(uFogN, uFogF, d), ap = (1.0 - exp(-d * 0.05)) * 0.7 * uHaze * (1.0 - uDark * 0.5);
  gl_FragColor = vec4(mix(col, uFog, max(fg * 0.92, ap)), 1.0);
}`,
}));
RIDGE.add(ridge);
// Rauschen in JS (Form)
const hJ = (i, j) => { const s2 = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s2 - Math.floor(s2); };
const vnJ = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hJ(i, j) * (1 - a) + hJ(i + 1, j) * a) * (1 - b) + (hJ(i, j + 1) * (1 - a) + hJ(i + 1, j + 1) * a) * b; };
const fbmJ = (x, z) => (vnJ(x, z) * 0.5 + vnJ(x * 2.03 + 7, z * 2.03) * 0.25 + vnJ(x * 4.1, z * 4.1 + 3) * 0.125 + vnJ(x * 8.3 + 1, z * 8.3) * 0.0625) / 0.9375;
const rgJ = (x, z) => { let s = 0, a = 0.55; for (let k = 0; k < 5; k++) { const n = 1 - Math.abs(vnJ(x, z) * 2 - 1); s += a * n * n; x = x * 2.1 + 3.1; z = z * 2.1 + 1.7; a *= 0.5; } return s; };
let ridgeH = null;
const TX = [[-10, 1.5, 85], [1.5, 10.5, 170], [10.5, 24, 90]], TZ = [[-13, -5, 70], [-5, 5, 190], [5, 13, 40]];
// Höhe (NM über dem Platz) für eine Satteldhöhe H (NM)
function terrainFn(H) {
  let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const ph = [r() * 6, r() * 6, r() * 6, r() * 6], W = 3.4;
  const crest = z => {
    const a = Math.abs(z);
    if (z <= 0) { const pass = a < 1.4 ? 0 : 1 - Math.exp(-Math.pow((a - 1.4) / 2.0, 2)); return H * (1 + pass * (0.36 + 0.16 * Math.sin(z * 0.9 + ph[0]) + 0.09 * Math.sin(z * 2.3 + ph[1]))); }
    const dn = smooth(z, 1.4, 4.8); return H * (1 - 0.55 * dn + 0.07 * dn * Math.sin(z * 1.7 + ph[3]));
  };
  const main = (x, z) => {
    const u = (x - OBX) / W, a = Math.abs(z);
    const off = 0.2 * Math.sin(z * 0.7 + ph[2]) * smooth(a, 1.2, 3.0);                 // Kamm über den Pisten genau bei OBX
    const w = u - off, prof = Math.pow(Math.max(0, 1 - Math.abs(w) * (0.9 + 0.2 * Math.sin(z * 1.3 + ph[1]) * Math.sign(w))), 1.5);
    if (prof <= 0) return 0;
    const rk = smooth(a, 1.3, 2.6);                                                     // Sattel glatt, daneben zerklüftet
    const rough = 1 + rk * (0.18 * (rgJ(x * 1.6 + 3, z * 1.6) - 0.5) + 0.05 * (fbmJ(x * 5, z * 5) - 0.5)) + (1 - rk) * 0.02 * (fbmJ(x * 6, z * 6) - 0.5) * smooth(Math.abs(w), 0.04, 0.15);
    const gul = 1 - 0.12 * smooth(Math.abs(u), 0.15, 0.6) * Math.pow(Math.abs(Math.sin(z * 3.1 + Math.sin(x * 1.7) * 0.8)), 3);
    return crest(z) * prof * rough * gul;
  };
  const edge = (x, z) => smooth(x, -10, -8.5) * (1 - smooth(x, 20, 24)) * (1 - smooth(Math.abs(z), 10, 13));
  return (x, z) => {
    if (x < -10 || x > 24 || Math.abs(z) > 13) return 0;
    let h = main(x, z);
    const R = (x2, z2) => rgJ(x2, z2) - 0.5;
    // Massiv im Norden, Hügel im Süden, Kette im Osten hinter dem Tal
    // Massiv im Norden: die ganze Talseite entlang (auch hinter dem Flughafen), mit Graten und Gipfeln
    const nm = smooth(-z, 1.8, 4.8) * smooth(x, -10, -7.5);
    if (nm > 0) h = Math.max(h, H * nm * (0.95 + 0.75 * R(x * 0.42 + 2, z * 0.42 + 5)) * (0.8 + 0.25 * smooth(-z, 4, 9)) * (0.85 + 0.15 * smooth(x, -2, 3)));
    const sh = smooth(z, 3.2, 6.5) * smooth(x, -10, -7.5);
    if (sh > 0) h = Math.max(h, H * sh * (0.42 + 0.5 * R(x * 0.5 + 9, z * 0.5)));
    const er = smooth(x, 11.5, 15.5) * (1 - smooth(Math.abs(z), 9, 12)) * smooth(Math.abs(z), 2.2, 4.8);   // Tal entlang der Bahnen offen
    if (er > 0) h = Math.max(h, H * er * (0.95 + 0.7 * R(x * 0.38, z * 0.38 + 3)));
    // sanfte Vorberge und Talboden
    h += H * 0.05 * smooth(x, 1.6, 4.5) * fbmJ(x * 0.9, z * 0.9);
    return Math.max(0, h * edge(x, z));
  };
}
let terKey = '';
function buildRidge(hft) {
  terU.uBase.value = RIDGE.position.y; terU.uH0.value = P().h0 || 0;
  const key = String(hft); if (terKey === key) return; terKey = key; CLOUD.cur = '';
  const hf = terrainFn(Yc(hft)), axis = A => { const out = []; A.forEach(([a, b, n], k) => { for (let i = k ? 1 : 0; i <= n; i++) out.push(a + (b - a) * i / n); }); return out; };
  const xs = axis(TX), zs = axis(TZ), nx = xs.length, nz = zs.length, pos = new Float32Array(nx * nz * 3), idx = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const o = (j * nx + i) * 3; pos[o] = xs[i]; pos[o + 1] = hf(xs[i], zs[j]); pos[o + 2] = zs[j]; }
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, d = a + nx, e = d + 1; idx.push(a, d, b, b, d, e); }
  // Form je Punkt (für Licht und Farben): Höhe gegen den Mittelwert der Umgebung, + Grat, − Rinne
  const cav = new Float32Array(nx * nz), Hg = (i, j) => pos[(Math.min(nz - 1, Math.max(0, j)) * nx + Math.min(nx - 1, Math.max(0, i))) * 3 + 1];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    let sm = 0; for (const [di, dj] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-2, -2], [2, 2], [-2, 2], [2, -2]]) sm += Hg(i + di, j + dj);
    cav[j * nx + i] = Math.max(-1.5, Math.min(1.5, (Hg(i, j) - sm / 8) / 0.012));
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('aCav', new T.BufferAttribute(cav, 1)); g.setIndex(idx); g.computeVertexNormals();
  ridge.geometry.dispose(); ridge.geometry = g;
  // Höhe an einem beliebigen Punkt: wie das Netz (Dreiecke) zwischen den Gitterpunkten
  const find = (A, v) => { let lo = 0, hi = A.length - 1; if (v <= A[0]) return 0; if (v >= A[hi]) return hi - 1e-9; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (A[m] <= v) lo = m; else hi = m; } return lo + (v - A[lo]) / (A[lo + 1] - A[lo]); };
  ridgeH = (x, z) => {
    if (x <= xs[0] || x >= xs[nx - 1] || z <= zs[0] || z >= zs[nz - 1]) return 0;
    const fi = find(xs, x), fj = find(zs, z), i = Math.floor(fi), j = Math.floor(fj), u = fi - i, v = fj - j, H = (ii, jj) => pos[(jj * nx + ii) * 3 + 1];
    return u + v < 1 ? H(i, j) + (H(i + 1, j) - H(i, j)) * u + (H(i, j + 1) - H(i, j)) * v : H(i + 1, j + 1) + (H(i, j + 1) - H(i + 1, j + 1)) * (1 - u) + (H(i + 1, j) - H(i + 1, j + 1)) * (1 - v);
  };
}
// Ridge-Spitze (Bild) für das Schild
const ridgeTop = () => V(OBX, RIDGE.position.y + Yc(S.climb.ob) + 0.03, 0);
// Gelände unter einem Punkt (Steigflug, Welt)
const terrainY = (x, z) => RIDGE.position.y + (ridgeH ? ridgeH(x, z) : 0);

/* ---------- Flugplatz für den Gleitflug ---------- */
const GLX = 92;
const GLAP = group(WORLD);
airport(GLAP, GLX, GLX + 2.2, [0], 0.09, 1);

/* ---------- Funkfeuer der Warteschleifen (VOR-Häuschen mit Ring am Boden) ---------- */
const FIXES = group(WORLD), fixList = [];
function fixAt(x, z) {
  let f = fixList.find(o => !o.used); if (!f) {
    const g = group(FIXES); mesh(new T.CylinderGeometry(0.12, 0.12, 0.05, 20), mStd('#f2f4f7'), g, [0, 0.025, 0]);
    mesh(new T.CylinderGeometry(0.018, 0.018, 0.16, 8), mStd('#c5ccd6'), g, [0, 0.11, 0]);
    const ring = mesh(new T.TorusGeometry(0.6, 0.03, 6, 48), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6 }), g, [0, 0.02, 0], [Math.PI / 2, 0, 0]);
    f = { g, ring, used: false }; fixList.push(f);
  }
  f.used = true; f.g.visible = true; f.g.position.set(x, 0, z); return f;
}
function clearFixes() { fixList.forEach(f => { f.used = false; f.g.visible = false; }); }

/* ---------- Hell und dunkel ---------- */
themeHooks.push(d => {
  groundU.uSea.value.set(d ? '#0b1a30' : '#1f5a8c'); groundU.uSea2.value.set(d ? '#12304a' : '#3f93b5');
  groundU.uFog.value.set(TH.hor); groundU.uLight.value = d ? 0.42 : 1; groundU.uDark.value = d ? 1 : 0;
  CLOUD.uniforms.uTop.value.set(d ? '#9aa8bd' : '#ffffff'); CLOUD.uniforms.uBot.value.set(d ? '#334058' : '#93a1b4'); CLOUD.uniforms.uFog.value.set(TH.fog);
  if (CLOUD.uniforms.uTop.value.convertSRGBToLinear) { CLOUD.uniforms.uTop.value.convertSRGBToLinear(); CLOUD.uniforms.uBot.value.convertSRGBToLinear(); CLOUD.uniforms.uFog.value.convertSRGBToLinear(); }
  aptMats.grass.color.set(d ? '#2c3a24' : '#5c7a3a');
  airLights.visible = d; airLights.material.uniforms.uA.value = d ? 1 : 0;
});
// Nebel nach Entfernung der Kamera zum Ziel: nahe Bilder klar, weite Bilder mit Dunst am Horizont
function setFog() {
  const d = camera.position.distanceTo(controls.target);
  groundU.uFogN.value = Math.max(40, d * 1.6); groundU.uFogF.value = Math.max(260, d * 11);
  CLOUDL.visible = (!SC || SC.kind !== 'climb') && camera.position.y > CLOUD_Y + 0.4;
  airLights.material.uniforms.uS.value = KM / PX.k * renderer.getPixelRatio();
  CLOUD.uniforms.uFogD.value = 0.9 / Math.max(60, d * 5);
}
