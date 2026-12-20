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
const groundU = {
  uSea: { value: new T.Color() }, uSea2: { value: new T.Color() }, uFog: { value: new T.Color() }, uFogN: { value: 300 }, uFogF: { value: 3000 },
  uSun: { value: SUN }, uLight: { value: 1 }, uDark: { value: 0 }, uCov: { value: 0.5 }, uCY: { value: CLOUD_Y },
};
const ground = new T.Mesh(new T.PlaneGeometry(16000, 12000, 1, 1).rotateX(-Math.PI / 2).translate(1400, 0, 0), new T.ShaderMaterial({
  uniforms: groundU, depthWrite: false, extensions: { derivatives: true },
  vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform vec3 uSea; uniform vec3 uSea2; uniform vec3 uFog; uniform float uFogN; uniform float uFogF; uniform float uLight; uniform vec3 uSun; uniform float uDark; uniform float uCY;
varying vec3 vW;
${NOISE_GLSL}
${CLOUD_GLSL}
// Kontinente: > 0.5 ist Land; rund um die Flugplätze (x −40 … 140) immer Land
float cont(vec2 p){ return fb6(p / 420.0 + vec2(3.1, 8.7)) + 0.24 * smoothstep(260.0, 60.0, length(vec2(max(0.0, abs(p.x - 50.0) - 90.0), p.y))); }
// Gebirge: Grate (ridged noise) in Bergregionen, sonst sanfte Hügel; Höhe 0..1, rund um die Pisten flach
float mtn(vec2 p){ return smoothstep(0.56, 0.74, fb(p / 340.0 + vec2(5.2, 1.7))) * smoothstep(20.0, 120.0, length(vec2(max(0.0, abs(p.x - 45.0) - 95.0), p.y))); }
float hgt(vec2 p, float m){ return m * rg(p / 16.0) * 0.9 + 0.07 * fb(p / 9.0); }
void main(){
  vec2 p = vW.xz;
  float d = length(cameraPosition - vW);
  float px = length(fwidth(p));                       // NM pro Pixel
  float c = cont(p);
  float land = smoothstep(0.485, 0.5, c);
  // Relief und Licht: Höhe aus Rauschen, Normale aus Differenzen
  float m = mtn(p), e = 0.25 + px;
  float h0 = hgt(p, m), hx = hgt(p + vec2(e, 0.0), m), hz = hgt(p + vec2(0.0, e), m);
  vec3 N = normalize(vec3(-(hx - h0) / e * 14.0, 1.0, -(hz - h0) / e * 14.0));
  float lit = 0.55 + 0.6 * max(dot(N, uSun), 0.0);
  // Tiefland: Felder (gedrehte Raster, je Feld eine Frucht), aus der Ferne ihr Mittelwert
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
  float fl = 1.0 - smoothstep(0.07, 0.28, px);       // Felder nur, wo ein Feld mehrere Pixel gross ist
  float rgA = fb(p / 22.0 + 4.0), rgB = fb(p / 5.0 + 9.0);
  vec3 avg = mix(mix(vec3(0.40, 0.52, 0.23), vec3(0.60, 0.60, 0.33), smoothstep(0.4, 0.7, rgA)), vec3(0.52, 0.47, 0.30), smoothstep(0.55, 0.8, rgB) * 0.6);
  vec3 lowc = mix(avg, mix(fc, avg, 0.35), fl) * (0.9 + 0.2 * fb(p / 25.0));
  // Wald
  float fo = smoothstep(0.6, 0.7, fb(p / 9.0 + 11.0) * 0.7 + fb(p / 1.6) * 0.3) + m * 0.35 * smoothstep(0.2, 0.5, h0);
  vec3 wood = mix(vec3(0.18, 0.29, 0.13), vec3(0.29, 0.40, 0.19), fb(p / 0.9 + 3.0) * mix(0.5, 1.0, fl));
  vec3 lc = mix(lowc, wood, clamp(fo, 0.0, 1.0) * 0.8);
  // Dörfer und Städte
  vec2 tc = floor(p / 6.0); vec2 to = (vec2(h21(tc + 1.3), h21(tc + 7.9)) - 0.5) * 4.0;
  float town = (1.0 - smoothstep(0.15, 0.55 + h21(tc) * 0.6, length(p - (tc + 0.5) * 6.0 - to))) * step(0.82, h21(tc + 3.3)) * (1.0 - m) * fl;
  vec3 tcol = mix(vec3(0.56, 0.53, 0.50), vec3(0.70, 0.48, 0.40), step(0.5, vn(p * 18.0))) * (0.85 + 0.3 * vn(p * 40.0));
  lc = mix(lc, mix(vec3(0.55, 0.55, 0.52), tcol, fl), town * 0.85);
  // Gebirge: Fels und Schnee nach Höhe und Steilheit
  float steep = 1.0 - N.y;
  vec3 rock = mix(vec3(0.48, 0.44, 0.39), vec3(0.62, 0.58, 0.52), fb(p / 0.8));
  lc = mix(lc, rock, smoothstep(0.25, 0.55, h0) * m + smoothstep(0.35, 0.6, steep) * m * 0.6);
  float snow = smoothstep(0.55, 0.7, h0 + (fb(p / 3.0) - 0.5) * 0.18) * smoothstep(0.75, 0.2, steep);
  lc = mix(lc, vec3(0.94, 0.96, 0.99), snow);
  // Flüsse im Tiefland
  float rv = abs(fb(p / 45.0 + 9.0) - 0.5);
  float rw = 0.0035 + px * 0.6;
  lc = mix(lc, uSea * 1.1, (1.0 - smoothstep(rw * 0.6, rw, rv)) * (1.0 - m) * smoothstep(0.52, 0.56, c) * (1.0 - smoothstep(0.006, 0.03, px)));
  lc *= lit;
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
  float fg = smoothstep(uFogN, uFogF, d);
  gl_FragColor = vec4(mix(col, uFog, fg * 0.92), 1.0);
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
(function clouds() {
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, P = [];
  const cu = (x, z, ft, w) => { const y = Y(ft), n = 4 + Math.floor(r() * 5); for (let k = 0; k < n; k++) { const a = r() * TAU, q = r() * w; P.push([x + Math.cos(a) * q, y + r() * w * 0.45 + (k === 0 ? w * 0.3 : 0), z + Math.sin(a) * q * 0.8, w * (0.45 + r() * 0.4), 0.75 + r() * 0.25]); } };
  for (let i = 0; i < 90; i++) { const x = -15 + r() * 150, z = (r() - 0.5) * 70; if ((Math.abs(z) < 30 && x < 34) || (Math.abs(z) < 14 && x < 120)) continue; cu(x, z, 3000 + r() * 3500, 0.9 + r() * 1.3); }
  CLOUD.set(P);
})();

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

/* ---------- Flugplatz mit zwei Parallelpisten und Hügelkette (Steigflug) ---------- */
const AIRP = group(WORLD);
const RWY_Z = 0.85, RWY_L = 1.75;
// Flugplatz: Graspiste rundherum, Asphaltpisten mit Schwellenbalken und Mittellinie, Rollweg, Vorfeld, Terminal mit
// Glasband, Turm und Hangars. Flächen leicht übereinander (gegen Flimmern), matt (keine Spiegelung des Himmels).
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
// Hügelkette quer über beide Steigflugbahnen: Höhe (ft über dem Platz) aus dem Regler, Lage OBX NM nach dem Pistenende
airport(AIRP, -RWY_L, 0, [-RWY_Z, RWY_Z], 0.07, 1);
const OBX = 6;
const ridge = new T.Mesh(new T.BufferGeometry(), mStd('#ffffff', { roughness: 0.95, vertexColors: true, envMapIntensity: 0.4 }));
AIRP.add(ridge);
// Bergkette quer zur Steigflugbahn: Grat mit Gipfeln links und rechts, über den Pisten ein Sattel genau in Reglerhöhe.
// Farben nach Höhe und Steilheit: Wald unten, Wiese, Fels, Schnee oben.
// Rauschen in JS (für die Farben der Bergkette)
const hJ = (i, j) => { const s2 = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s2 - Math.floor(s2); };
const vnJ = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hJ(i, j) * (1 - a) + hJ(i + 1, j) * a) * (1 - b) + (hJ(i, j + 1) * (1 - a) + hJ(i + 1, j + 1) * a) * b; };
const fbmJ = (x, z) => (vnJ(x, z) * 0.5 + vnJ(x * 2.03 + 7, z * 2.03) * 0.25 + vnJ(x * 4.1, z * 4.1 + 3) * 0.125 + vnJ(x * 8.3 + 1, z * 8.3) * 0.0625) / 0.9375;
let ridgeH = null;
function buildRidge(hft) {
  const nx = 120, nz = 260, pos = [], idx = [], H = Y(hft), W = 3.6, ZL = 3.9;
  let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const ph = [r() * 6, r() * 6, r() * 6, r() * 6];
  const crest = z => { const a = Math.abs(z); const pass = a < 1.4 ? 0 : 1 - Math.exp(-Math.pow((a - 1.4) / 2.2, 2)); return H * (1 + pass * (0.22 + 0.13 * Math.sin(z * 0.9 + ph[0]) + 0.08 * Math.sin(z * 2.3 + ph[1]))); };
  const hf = (x, z) => {
    const u = (x - OBX) / W, a = Math.abs(z), fade = 1 - Math.pow(Math.min(1, a / ZL), 4);
    const off = 0.25 * Math.sin(z * 0.7 + ph[2]);
    const w = u - off, prof = Math.pow(Math.max(0, 1 - Math.abs(w) * (0.9 + 0.2 * Math.sin(z * 1.3 + ph[1]) * Math.sign(w))), 1.6);
    const rk = smooth(Math.abs(z), 1.4, 2.6), rough = 1 + rk * 0.07 * Math.sin(x * 3.1 + z * 1.9 + ph[3]) * Math.cos(z * 2.7 - x * 1.3) + rk * 0.03 * Math.sin(z * 6.1 + x * 4.3) + 0.025 * Math.sin(x * 9 + z * 5) * Math.cos(z * 8 - x * 7);
    return Math.max(0, crest(z) * prof * fade * rough);
  };
  ridgeH = (x, z) => (Math.abs(x - OBX) > W * 1.25 || Math.abs(z) > ZL ? 0 : hf(x, z));
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = OBX + (i / nx * 2 - 1) * W * 1.25, z = (j / nz * 2 - 1) * ZL; pos.push(x, hf(x, z), z); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, d = a + nx + 1, e = d + 1; idx.push(a, d, b, b, d, e); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const nor = g.getAttribute('normal'), col = [], c = new T.Color(), cF = new T.Color('#2f4a24'), cG = new T.Color('#6f8a45'), cR = new T.Color('#857a6b'), cR2 = new T.Color('#a59b8c'), cS = new T.Color('#f3f6fa'), cM = new T.Color('#9aa05a');
  const snowL = H * 1.12;
  for (let k = 0; k < pos.length / 3; k++) {
    const y = pos[3 * k + 1], ny = nor.getY(k), x = pos[3 * k], z = pos[3 * k + 2], n = 0.5 + 0.5 * Math.sin(x * 23 + z * 17) * Math.cos(z * 9 - x * 31);
    const hr = y / Math.max(0.01, H), n2 = fbmJ(x * 9, z * 9);
    const wood = smooth(fbmJ(x * 2.2 + 5, z * 2.2) + (1 - hr) * 0.25, 0.5, 0.6) * (1 - smooth(hr, 0.45, 0.6));
    c.copy(cG).lerp(cM, smooth(fbmJ(x * 1.3, z * 1.3 + 9), 0.45, 0.65) * 0.7);
    c.lerp(cF, wood * 0.92);
    c.lerp(n2 > 0.5 ? cR : cR2, Math.min(1, smooth(hr + (n2 - 0.5) * 0.3, 0.5, 0.75) + smooth(1 - ny + (n2 - 0.5) * 0.3, 0.3, 0.5) * 0.8 * smooth(hr, 0.2, 0.4)));
    c.lerp(cS, smooth(y + (n - 0.5) * 0.25, snowL - 0.1, snowL + 0.15) * smooth(ny, 0.55, 0.8));
    c.multiplyScalar(0.8 + 0.4 * fbmJ(x * 22, z * 22)); col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  ridge.geometry.dispose(); ridge.geometry = g;
}
// Ridge-Spitze (Bild) für das Schild
const ridgeTop = () => V(OBX, Y(S.climb.ob) + 0.15, -2.2);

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
});
// Nebel nach Entfernung der Kamera zum Ziel: nahe Bilder klar, weite Bilder mit Dunst am Horizont
function setFog() {
  const d = camera.position.distanceTo(controls.target);
  groundU.uFogN.value = Math.max(40, d * 1.6); groundU.uFogF.value = Math.max(260, d * 11);
  CLOUDL.visible = (!SC || SC.kind !== 'climb') && camera.position.y > CLOUD_Y + 0.4;
  CLOUD.uniforms.uFogD.value = 0.9 / Math.max(60, d * 5);
}
