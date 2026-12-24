// Gelände: ein Netz aus Ringen um See und Brand (nah fein, fern grob), Höhe aus hAt() in 05-rechnen.js. Farbe und feines Relief entstehen im
// Shader: Wiesen und Felder, Strasse, Bach, Seeufer, Waldboden, Geröll, Fels und Schnee, dazu Asche, Glut und nasser Boden aus der Feuerkarte.
/* ---------- Wald: Dichte 0 … 1, dieselbe Karte färbt den Boden und setzt die Bäume ---------- */
const imGitter = (x, z) => sst(236, 262, x) * (1 - sst(730, 800, x)) * (1 - sst(250, 300, Math.abs(z)));
const lichtung = (x, z) => Math.min(sst(246, 262, x + 34 * (vnoise(z * 0.03 + 2, 5) - 0.42) * sst(14, 40, Math.abs(z))) + sst(560, 596, -x), 1) * sst(17, 27, Math.hypot(x - HAUS.x, z - HAUS.z)) * sst(GLADE.r - 6, GLADE.r + 5, Math.hypot((x - GLADE.x) * 0.6, z - GLADE.z)) * sst(26, 40, Math.abs(x - RIVER(z)));
function wald(x, z, h) {
  const l = lichtung(x, z); if (l <= 0) return 0; const n = vnoise(x * 0.0042 + 20, z * 0.0042 + 5) * 0.68 + vnoise(x * 0.014 + 3, z * 0.014 + 9) * 0.32;
  return l * sst(0.33, 0.47, n + 0.1 * sst(60, 260, h) - 0.16 * sst(420, 640, h) + 0.3 * imGitter(x, z)) * sst(3, 9, h) * (1 - sst(560, 690, h + 90 * (n - 0.5)));
}
const WALDK = { n: COARSE ? 256 : 384, w: 6200, x: 200 }, WALDT = (() => {
  const { n, w, x: cx } = WALDK, d = new Uint8Array(n * n * 4); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = cx + ((i + 0.5) / n - 0.5) * w, z = ((j + 0.5) / n - 0.5) * w; d[(j * n + i) * 4] = 255 * wald(x, z, hAt(x, z)); d[(j * n + i) * 4 + 3] = 255; }
  const t = new T.DataTexture(d, n, n, T.RGBAFormat); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t;
})();
const BODU = { uPx: { value: 0.001 }, uZeit: { value: 0 }, uAuge: { value: camera.position },   // MeshLambert bekommt cameraPosition nicht
  uWald: { value: WALDT }, uFeu: { value: null } };
const FT = (() => { const d = new Uint8Array(FN * 4), t = new T.DataTexture(d, FG.n, FG.n, T.RGBAFormat); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; BODU.uFeu.value = t; return { d, t }; })();   // Feuerkarte: verbrannt, Hitze, nass
const RAUSCH = `float h21(vec2 p){ vec3 a = fract(vec3(p.xyx) * 0.1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y) * a.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
float fb(vec2 p){ return 0.55 * vn(p) + 0.3 * vn(p * 2.1 + 5.3) + 0.15 * vn(p * 4.3 - 2.7); }
`;
const BODEN_GLSL = `${COARSE ? '#define GROB\n' : ''}uniform float uPx; uniform vec3 uAuge; uniform float uZeit; uniform sampler2D uFeu; uniform sampler2D uWald; varying vec3 vWp;
${RAUSCH}
// Rauschen mit Ableitung (x: Wert, yz: Gefälle), für das feine Relief
vec3 nd(vec2 p){ vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f), d = 6.0 * f * (1.0 - f); float a = h21(i), b = h21(i + vec2(1.0, 0.0)), c = h21(i + vec2(0.0, 1.0)), e = h21(i + vec2(1.0, 1.0)), k = a - b - c + e; return vec3(a + (b - a) * u.x + (c - a) * u.y + k * u.x * u.y, d * (vec2(b - a, c - a) + k * u.yx)); }
vec3 lin3(vec3 c){ return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
float fein(float px, float w){ return 1.0 - smoothstep(w * 0.25, w * 0.9, px); }
float river(float z){ return -355.0 + 46.0 * sin(z * 0.0042) + 22.0 * sin(z * 0.0113 + 1.0); }
float road(float z){ return 34.0 + 16.0 * sin(z * 0.006); }
vec2 gB; float gW, gNass, gGlut;                                             // Gefälle des feinen Reliefs, Wasser, nasser Glanz
void beule(vec2 p, float f, float hoch, float px){ float k = fein(px, 0.6 / f); if (k > 0.0) gB += nd(p * f).yz * (f * hoch * k); }
vec3 kies(vec2 p, float px){
  vec3 c = mix(vec3(0.545, 0.53, 0.50), vec3(0.655, 0.64, 0.605), fb(p * 0.55)); float g = h21(floor(p * 9.0)), k = h21(floor(p * 23.0 + 3.0));
  c *= 1.0 + (g - 0.5) * 0.26 * fein(px, 0.11) + (k - 0.5) * 0.34 * fein(px, 0.045) + (vn(p * 3.1) - 0.5) * 0.16 * fein(px, 0.4); c = mix(c, vec3(0.78, 0.765, 0.73), step(0.965, g) * 0.6 * fein(px, 0.11)); c = mix(c, vec3(0.33, 0.325, 0.32), step(g, 0.05) * 0.55 * fein(px, 0.11)); return c; }
vec3 grund(vec2 p, float h, vec3 n, float px){
  gB = vec2(0.0); gW = 0.0; gNass = 0.0; gGlut = 0.0; float a = fb(p * 0.011), b = fb(p * 0.06 + 11.0), st = 1.0 - n.y, tuff = vn(p * 0.9), nahe = fein(px, 0.7);
  // Bergwiese: frisches und trockenes Gras, Büschel, Blumen
  vec3 c = mix(vec3(0.315, 0.445, 0.175), vec3(0.475, 0.545, 0.255), smoothstep(0.3, 0.72, a)); c = mix(c, vec3(0.555, 0.56, 0.305), smoothstep(0.55, 0.8, b) * 0.5); c *= 0.92 + 0.16 * vn(p * 0.21);
  { float gz = smoothstep(0.02, 0.07, st) * (1.0 - smoothstep(0.16, 0.24, st)) * fein(px, 1.3), li = abs(fract(h * 0.62 + 1.6 * vn(p * 0.045) + 0.35 * vn(p * 0.4)) - 0.5); c *= 1.0 - 0.17 * gz * smoothstep(0.32, 0.47, li) * smoothstep(0.3, 0.6, vn(p * 0.06 + 3.0)); }   // Viehwege am Hang
  // Felder am Talboden: unregelmässige Ränder, Feldrain, bei einigen Mähspuren
  float tal = (1.0 - smoothstep(5.0, 14.0, abs(h))) * step(abs(p.y), 4200.0);
  if (tal > 0.0) {
    vec2 q = vec2(p.x * 0.985 + p.y * 0.17, p.y * 0.985 - p.x * 0.17) + 7.0 * vec2(vn(p * 0.021), vn(p * 0.019 + 9.0)), z = vec2(92.0, 164.0), f = floor(q / z), o = abs(fract(q / z) - 0.5) * z; float id = h21(f + 3.0), id2 = h21(f + 17.0), rand = min(z.x * 0.5 - o.x, z.y * 0.5 - o.y);
    vec3 feld = id < 0.3 ? vec3(0.355, 0.49, 0.185) : id < 0.55 ? vec3(0.435, 0.545, 0.225) : id < 0.78 ? vec3(0.325, 0.45, 0.17) : id < 0.92 ? vec3(0.505, 0.565, 0.265) : vec3(0.645, 0.60, 0.36);
    float sp = id2 > 0.5 ? q.x : q.y * 0.94, s = 0.5 + 0.5 * sin(sp * 1.25 + 0.5 * vn(p * 0.1)); feld *= 1.0 + (smoothstep(0.25, 0.75, s) - 0.5) * 0.085 * step(0.45, h21(f + 41.0)) * fein(px, 1.0); feld *= 0.86 + 0.28 * fb(p * 0.045 + id * 40.0); feld = mix(feld, vec3(0.50, 0.53, 0.27), 0.35 * smoothstep(0.62, 0.8, fb(p * 0.13)));
    feld = mix(feld, vec3(0.30, 0.40, 0.16), (1.0 - smoothstep(0.6, 1.8 + px, rand)) * 0.55 * fein(px, 3.0)); c = mix(c, feld, tal * 0.92);
  }
  float gras = 1.0;
  c *= 1.0 + (tuff - 0.5) * 0.17 * nahe + (vn(p * 1.9 + 6.0) - 0.5) * 0.22 * fein(px, 0.5) + (vn(p * 3.7) - 0.5) * 0.36 * fein(px, 0.27) + (vn(p * 14.0) - 0.5) * 0.34 * fein(px, 0.08);
  { vec2 zl = floor(p * 3.0); float bl = h21(zl + 9.0), nest = smoothstep(0.5, 0.75, vn(p * 0.11 + 31.0)); vec3 bf = h21(zl) < 0.5 ? vec3(0.95, 0.94, 0.9) : h21(zl + 5.0) < 0.7 ? vec3(0.95, 0.80, 0.15) : vec3(0.66, 0.42, 0.72); c = mix(c, bf, step(1.0 - 0.07 * nest, bl) * (1.0 - smoothstep(0.1, 0.2, length(fract(p * 3.0) - 0.5))) * fein(px, 0.2)); }
  // Waldboden: von weitem ein geschlossenes dunkles Kronendach
  float wl = 0.0; vec2 wu = (p - vec2(${WALDK.x}.0, 0.0)) / ${WALDK.w}.0 + 0.5; if (abs(p.y) < 3050.0 && abs(p.x - ${WALDK.x}.0) < 3050.0) wl = texture2D(uWald, wu).r * smoothstep(3050.0, 2500.0, abs(p.y)) * smoothstep(3050.0, 2700.0, abs(p.x - ${WALDK.x}.0));
  if (abs(p.y) > 2300.0) { float fw = smoothstep(0.36, 0.5, 0.68 * vn(p * 0.0042) + 0.32 * vn(p * 0.014)) * smoothstep(10.0, 40.0, h) * (1.0 - smoothstep(520.0, 680.0, h)); wl = max(wl, fw * smoothstep(2300.0, 2900.0, abs(p.y))); }
  wl = smoothstep(0.15, 0.6, wl + 0.35 * (vn(p * 0.07) - 0.5)); { vec3 wb = mix(vec3(0.175, 0.215, 0.10), vec3(0.265, 0.27, 0.15), vn(p * 0.5) * nahe); wb *= 0.72 + 0.6 * vn(p * 0.13 + 4.0); c = mix(c, wb, wl * 0.92); gras *= 1.0 - wl; gB += nd(p * 0.12).yz * 0.55 * wl * smoothstep(0.4, 1.6, px); }
  // Höher oben: Matten, Geröll, Fels mit Schichten und Runsen, Schnee
  float gr = vn(p * 0.0041), hoch = smoothstep(430.0, 720.0, h + 160.0 * (gr - 0.5)); c = mix(c, mix(vec3(0.44, 0.455, 0.255), vec3(0.56, 0.52, 0.35), b), hoch * 0.85);
  if (h > 60.0) {
    vec3 r1 = nd(p * 0.013), r2 = nd(p * 0.037 + 7.0), r3 = nd(p * 0.11 + 3.0), r4 = nd(p * 0.33); float s1 = fein(px, 40.0), s2 = fein(px, 15.0), s3 = fein(px, 5.0), s4 = fein(px, 1.7), run = r1.x * 0.45 + r2.x * 0.3 + r3.x * 0.16 + r4.x * 0.09;
    float fe = max(smoothstep(0.235, 0.33, st + 0.17 * (run - 0.5)) * smoothstep(70.0, 230.0, h), smoothstep(800.0, 1050.0, h + 260.0 * (run - 0.5)) * 0.95);
    float schutt = smoothstep(0.15, 0.24, st + 0.1 * (r2.x - 0.5)) * smoothstep(260.0, 520.0, h) * (1.0 - fe); c = mix(c, vec3(0.56, 0.545, 0.51) * (0.8 + 0.4 * r3.x), schutt * smoothstep(0.35, 0.6, r1.x + 0.3 * (r4.x - 0.5)) * 0.85);
    float band = 0.5 + 0.5 * sin(h * 0.105 + 9.0 * gr + 5.0 * r1.x), sch = 0.5 + 0.5 * sin(h * 0.43 + 4.0 * r2.x + 14.0 * gr); vec3 fels = mix(vec3(0.40, 0.385, 0.375), vec3(0.605, 0.585, 0.55), 0.55 * run + 0.3 * band * s2 + 0.15 * sch * s3); fels = mix(fels, vec3(0.53, 0.46, 0.385), smoothstep(0.55, 0.8, r1.x) * 0.45); fels *= 0.76 + 0.5 * smoothstep(0.2, 0.62, run); c = mix(c, fels, fe); gras *= 1.0 - max(fe, schutt);
    gB += fe * (r1.yz * 0.013 * 26.0 * s1 + r2.yz * 0.037 * 11.0 * s2 + r3.yz * 0.11 * 4.2 * s3 + r4.yz * 0.33 * 1.3 * s4);
    float sn = smoothstep(-30.0, 40.0, h - 985.0 + 330.0 * (gr - 0.5) + 240.0 * (run - 0.5) - 560.0 * max(0.0, st - 0.12)); c = mix(c, vec3(0.915, 0.94, 0.975) * (0.95 + 0.07 * r2.x), sn); gB *= mix(1.0, 0.42, sn); gras *= 1.0 - sn;
  }
  // Bach: Kiesbänke, Steine, klares Wasser mit Strömung
  float rx = p.x - river(p.y), r = abs(rx);
  if (abs(p.y) < 5200.0 && r < 40.0) {
    float uf = r + 7.0 * vn(p * 0.07) + 1.6 * vn(p * 0.6), bk = 1.0 - smoothstep(16.5, 18.5 + px, uf); vec3 st1 = kies(p * 0.45, px * 0.45) * 1.08; c = mix(c, vec3(0.27, 0.36, 0.15), (1.0 - smoothstep(18.0, 24.0, uf)) * 0.6); c = mix(c, st1, bk); gras *= 1.0 - bk;
    float w0 = r + 3.4 * vn(p * 0.09 + 2.0) + 0.7 * vn(p * 0.9), wa = 1.0 - smoothstep(9.0, 9.7 + px, w0), tief = smoothstep(9.5, 3.0, w0); vec3 wc = mix(vec3(0.40, 0.50, 0.44), vec3(0.11, 0.33, 0.38), tief); vec2 fl = vec2(rx, p.y + uZeit * 1.9); float sch = fb(fl * vec2(1.1, 0.32)); wc = mix(wc, vec3(0.88, 0.94, 0.95), smoothstep(0.62, 0.82, sch) * 0.5 * smoothstep(0.35, 0.65, vn(p * 0.045)) ); c = mix(c, wc, wa); gW = wa; if (wa > 0.0) gB = mix(gB, nd(fl * vec2(1.4, 0.8)).yz * 0.05 * fein(px, 1.5), wa);
  }
  // Talstrasse mit Mittellinie und Rand, Zufahrt zum Ladeplatz mit Fahrspuren
  float w = abs(p.x - road(p.y) - 42.0); if (abs(p.y) < 4200.0 && w < 9.0) { float ba = 1.0 - smoothstep(3.7, 4.5, w + 0.7 * vn(p * 1.3)); c = mix(c, kies(p, px) * 0.96, ba); float as = 1.0 - smoothstep(2.95, 3.05 + px, w); c = mix(c, vec3(0.345, 0.35, 0.36) * (0.9 + 0.12 * vn(p * 0.8) + 0.12 * vn(p * 9.0) * fein(px, 0.12)), as); c = mix(c, vec3(0.86), ((1.0 - smoothstep(0.06, 0.1 + px * 0.5, w)) * step(0.5, fract(p.y / 9.0)) + (1.0 - smoothstep(0.05, 0.08 + px * 0.5, abs(w - 2.72)))) * fein(px, 0.6) * 0.85); gras *= 1.0 - ba; }
  float zq = p.y - 0.06 * (p.x - 268.0), zu = abs(zq + 3.0 * (vn(vec2(p.x * 0.03, 2.0)) - 0.5)), zk = (1.0 - smoothstep(1.7, 2.1 + px, zu + 0.9 * vn(p * 0.8))) * step(78.0, p.x) * (1.0 - step(262.0, p.x));
  float pk = 1.0 - smoothstep(9.0, 10.0 + px, length(p - vec2(256.0, 2.0)) + 3.4 * vn(p * 0.21) + 1.5 * vn(p * 1.1)), k = max(zk, pk);
  if (k > 0.0) { vec3 kp = kies(p, px) * (0.84 + 0.2 * fb(p * 0.09)); float spur = 1.0 - smoothstep(0.16, 0.42, abs(zu - 0.85)); kp *= 1.0 - 0.2 * spur * (0.5 + vn(p * 0.6)); kp = mix(kp, vec3(0.42, 0.47, 0.25), 0.55 * smoothstep(0.55, 0.75, vn(p * 0.5 + 8.0)) * (1.0 - spur)); c = mix(c, kp, k); gras *= 1.0 - k; beule(p, 1.3, 0.05 * k, px); beule(p, 6.5, 0.014 * k, px); }
  // Seeufer: Kies und Schlamm, unter Wasser dunkel
  { vec2 lq = (p - vec2(${LAKE.x.toFixed(1)}, ${LAKE.z.toFixed(1)})) / vec2(${LAKE.rx.toFixed(1)}, ${LAKE.rz.toFixed(1)}); if (dot(lq, lq) < 2.6) { float hu = h + 0.7 * (vn(p * 0.35) - 0.5) + 0.25 * (vn(p * 1.7) - 0.5), uf = 1.0 - smoothstep(-0.75, -0.35, hu); vec3 sa = kies(p * 0.6, px * 0.6) * mix(vec3(0.95, 0.9, 0.8), vec3(0.45, 0.43, 0.36), 1.0 - smoothstep(-1.5, -1.0, hu)); c = mix(c, vec3(0.29, 0.38, 0.15), (1.0 - smoothstep(-0.5, 0.0, hu)) * 0.6); c = mix(c, sa, uf); gras *= 1.0 - uf; } }
  // Brandfläche: Asche, verkohlte Streu, Glut am Rand, nasser Boden nach dem Abwurf
  { vec2 fu = (p - vec2(${FG.x0}.0, ${FG.z0}.0)) / ${FG.n * FG.d}.0; if (fu.x > 0.0 && fu.x < 1.0 && fu.y > 0.0 && fu.y < 1.0) {
    vec2 zq2 = (vec2(vn(p * 0.19), vn(p * 0.19 + 7.0)) - 0.5) * 9.0 + (vec2(vn(p * 0.7), vn(p * 0.7 + 3.0)) - 0.5) * 3.0; vec4 F = texture2D(uFeu, fu + zq2 / ${FG.n * FG.d}.0);
    float b1 = smoothstep(0.18, 0.42, F.r), gr2 = fb(p * 0.17 + 5.0); vec3 asche = mix(vec3(0.17, 0.155, 0.14), vec3(0.52, 0.50, 0.475), smoothstep(0.32, 0.72, gr2) * smoothstep(0.35, 0.95, F.r)); asche *= 0.8 + 0.4 * vn(p * 1.7); c = mix(c, vec3(0.34, 0.25, 0.13), smoothstep(0.05, 0.2, F.r) * (1.0 - b1) * 0.8); c = mix(c, asche, b1); gras *= 1.0 - b1;
    float gl = smoothstep(0.12, 0.6, F.g) * (0.35 + 0.65 * smoothstep(0.42, 0.7, vn(p * 0.8 + vec2(0.0, uZeit * 0.05)) * 0.6 + vn(p * 2.9) * 0.4)); gGlut = gl * (0.75 + 0.25 * sin(uZeit * 5.0 + 20.0 * vn(p * 0.3)));
    float na = smoothstep(0.08, 0.5, F.b); c *= 1.0 - 0.5 * na; gGlut *= 1.0 - na; gNass = na; } }
  // feines Relief im Gras
  if (gras > 0.0) { beule(p, 0.085, 0.8 * gras * smoothstep(0.02, 0.1, st), px); beule(p, 0.3, 0.24 * gras, px); beule(p, 1.1, 0.095 * gras, px);
#ifndef GROB
    beule(p, 4.6, 0.026 * gras, px);
#endif
  }
  return c; }`;
const BODEN = (() => {
  const cx = 200, fein = COARSE ? 84 : 128, nr = COARSE ? 168 : 256, ns = COARSE ? 264 : 416, R = [0], r0 = 660; for (let i = 1; i <= nr; i++) R.push(i <= fein ? r0 * i / fein : r0 * Math.pow(26000 / r0, Math.pow((i - fein) / (nr - fein), 1.12)));
  const pos = new Float32Array((nr + 1) * ns * 3), ix = []; for (let i = 0; i <= nr; i++) for (let j = 0; j < ns; j++) { const a = (j + (i % 2) * 0.5) / ns * TAU, o = (i * ns + j) * 3, x = cx + Math.cos(a) * R[i], z = Math.sin(a) * R[i]; pos[o] = x; pos[o + 1] = hAt(x, z); pos[o + 2] = z; if (i < nr) { const b = i * ns + j, c = i * ns + (j + 1) % ns, d = b + ns, e = c + ns; if (i % 2) ix.push(b, c, e, b, e, d); else ix.push(b, c, d, c, e, d); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = new T.MeshLambertMaterial({ toneMapped: false });
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, BODU, { uHimmel: skyU.uHor, uOben: skyU.uTop, uSonne: { value: SUN } }); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vNo;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vWp = position; vNo = normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vNo; uniform vec3 uHimmel; uniform vec3 uOben; uniform vec3 uSonne;\n' + BODEN_GLSL).replace('#include <color_fragment>', `#include <color_fragment>
 float bd = length(uAuge - vWp), bpx; vec3 bn = normalize(vNo); bpx = clamp(bd * uPx * 0.8 / pow(max(0.05, abs(dot(uAuge - vWp, bn)) / bd), 0.3), 0.003, bd * uPx * 6.0); diffuseColor.rgb = lin3(clamp(grund(vWp.xz, vWp.y, bn, bpx), 0.0, 1.0)) * 0.62;
 diffuseColor.rgb *= mix(1.0, 0.7 + 0.3 * smoothstep(0.38, 0.6, fb(vWp.xz * 0.00055 + vec2(uZeit * 0.0009, 3.0))), smoothstep(500.0, 1500.0, length(vWp.xz)));   // Wolkenschatten im weiten Tal
 vec3 bw = normalize(bn - vec3(gB.x, 0.0, gB.y));`).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = normalize((viewMatrix * vec4(bw, 0.0)).xyz);').replace('#include <output_fragment>', `if (gW > 0.0) { vec3 vv = normalize(uAuge - vWp), rf = reflect(-vv, bw); float fr = 0.03 + 0.97 * pow(1.0 - max(dot(vv, bw), 0.0), 5.0); outgoingLight = mix(outgoingLight, lin3(mix(uHimmel, uOben, clamp(rf.y * 1.3, 0.0, 1.0))), clamp(fr * 1.2, 0.0, 0.6) * gW) + vec3(1.0, 0.95, 0.85) * pow(max(dot(rf, uSonne), 0.0), 220.0) * 1.2 * gW; }
 outgoingLight += vec3(1.0, 0.22, 0.025) * gGlut * 1.5; if (gNass > 0.0) { vec3 vv = normalize(uAuge - vWp), rf = reflect(-vv, bw); outgoingLight += lin3(uHimmel) * gNass * 0.16 * pow(1.0 - max(dot(vv, bw), 0.0), 3.0) + vec3(1.0, 0.95, 0.85) * gNass * 0.25 * pow(max(dot(rf, uSonne), 0.0), 40.0); }
#include <output_fragment>`); };
  const b = new T.Mesh(g, m); b.receiveShadow = true; b.raycast = () => {}; scene.add(b); return b;
})();
