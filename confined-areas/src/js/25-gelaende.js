// Gelände: je ein Netz aus Ringen um die Lichtung und um den Gipfel (nah fein, fern grob), Höhe aus hAt() in 05-rechnen.js. Gezeigt wird das Netz des Orts.
// Farbe und feines Relief entstehen im Shader: Waldboden, Lichtung mit hohem Gras, Schneise der Leitung, Wiesen, Bach, Matten, Geröll, Fels und Schnee.
/* ---------- Wald: Dichte 0 … 1, dieselbe Karte färbt den Boden und setzt die Bäume ---------- */
function wald(x, z, h) {
  const s = -z, l = x, R0 = Math.hypot(x, z), n = vnoise(x * 0.0036 + 20, z * 0.0036 + 5) * 0.68 + vnoise(x * 0.013 + 3, z * 0.013 + 9) * 0.32; let w = lerp(1, sst(0.34, 0.46, n), sst(210, 420, R0));
  if (R0 < 260) w *= sst(0.4, 3.2, clrD(s, l)); w *= sst(8, 11, Math.abs(s - LEIT)) * sst(24, 42, Math.abs(x - RIVER(z)));
  return w * (1 - sst(470, 610, h + 100 * (n - 0.5)));
}
const karte = (n, w, cx, cz, f) => { const d = new Uint8Array(n * n * 4); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = cx + ((i + 0.5) / n - 0.5) * w, z = cz + ((j + 0.5) / n - 0.5) * w, c = f(x, z), o = (j * n + i) * 4; for (let k = 0; k < 3; k++) d[o + k] = 255 * (c[k] || 0); d[o + 3] = 255; } const t = new T.DataTexture(d, n, n, T.RGBAFormat); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t; };
const WK = { x: 800, z: -1300, w: 6600 }, NK = { x: 0, z: -20, w: 256 };
const WALDT = karte(COARSE ? 256 : 400, WK.w, WK.x, WK.z, (x, z) => [wald(x, z, hAt(x, z))]), NAHT = karte(256, NK.w, NK.x, NK.z, (x, z) => { const d = clrD(-z, x); return [wald(x, z, 0), sst(2.4, -2.5, d), sst(12, 8, Math.abs(-z - LEIT))]; });
const BODU = { uPx: { value: 0.001 }, uZeit: { value: 0 }, uAuge: { value: camera.position }, uWald: { value: WALDT }, uNah: { value: NAHT }, uCut: { value: 0 } };   // MeshLambert bekommt cameraPosition nicht
const BODEN_GLSL = `${COARSE ? '#define GROB\n' : ''}uniform float uPx; uniform vec3 uAuge; uniform float uZeit; uniform sampler2D uWald; uniform sampler2D uNah; uniform float uCut; varying vec3 vWp;
${RAUSCH}
// Rauschen mit Ableitung (x: Wert, yz: Gefälle), für das feine Relief
vec3 nd(vec2 p){ vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f), d = 6.0 * f * (1.0 - f); float a = h21(i), b = h21(i + vec2(1.0, 0.0)), c = h21(i + vec2(0.0, 1.0)), e = h21(i + vec2(1.0, 1.0)), k = a - b - c + e; return vec3(a + (b - a) * u.x + (c - a) * u.y + k * u.x * u.y, d * (vec2(b - a, c - a) + k * u.yx)); }
vec3 lin3(vec3 c){ return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
float fein(float px, float w){ return 1.0 - smoothstep(w * 0.25, w * 0.9, px); }
float river(float z){ return -760.0 + 70.0 * sin(z * 0.0031) + 30.0 * sin(z * 0.0083 + 1.0); }
vec2 gB; float gW;                                                   // Gefälle des feinen Reliefs, Wasser
void beule(vec2 p, float f, float hoch, float px){ float k = fein(px, 0.6 / f); if (k > 0.0) gB += nd(p * f).yz * (f * hoch * k); }
// Zellen: x Abstand zur Fuge, yz Zufallsneigung, w Zufallsfarbe
vec4 zell(vec2 p){ vec2 i = floor(p), f = p - i, b = vec2(0.0); float d1 = 9.0, d2 = 9.0; for (int a = -1; a <= 1; a++) for (int c = -1; c <= 1; c++) { vec2 g = vec2(float(a), float(c)), o = g + 0.1 + 0.8 * vec2(h21(i + g), h21(i + g + 37.0)) - f; float d = dot(o, o); if (d < d1) { d2 = d1; d1 = d; b = i + g; } else if (d < d2) d2 = d; } return vec4(sqrt(d2) - sqrt(d1), h21(b + 5.0), h21(b + 71.0), h21(b + 13.0)); }
vec3 kies(vec2 p, float px){ vec3 c = mix(vec3(0.50, 0.485, 0.46), vec3(0.635, 0.615, 0.58), fb(p * 0.55)); float g = h21(floor(p * 9.0)), k = h21(floor(p * 23.0 + 3.0)); c *= 1.0 + (g - 0.5) * 0.26 * fein(px, 0.11) + (k - 0.5) * 0.34 * fein(px, 0.045) + (vn(p * 3.1) - 0.5) * 0.16 * fein(px, 0.4); return c; }
vec3 grund(vec2 p, float h, vec3 n, float px){
  gB = vec2(0.0); gW = 0.0; float a = fb(p * 0.011), b = fb(p * 0.06 + 11.0), st = 1.0 - n.y, tuff = vn(p * 0.9), nahe = fein(px, 0.7);
  // Wiese: frisches und trockenes Gras, Büschel, Blumen
  vec3 c = mix(vec3(0.315, 0.445, 0.175), vec3(0.475, 0.545, 0.255), smoothstep(0.3, 0.72, a)); c = mix(c, vec3(0.555, 0.56, 0.305), smoothstep(0.55, 0.8, b) * 0.5); c *= 0.92 + 0.16 * vn(p * 0.21); float gras = 1.0;
  c *= 1.0 + (tuff - 0.5) * 0.17 * nahe + (vn(p * 1.9 + 6.0) - 0.5) * 0.22 * fein(px, 0.5) + (vn(p * 3.7) - 0.5) * 0.36 * fein(px, 0.27) + (vn(p * 14.0) - 0.5) * 0.34 * fein(px, 0.08);
  vec2 nu = (p - vec2(${NK.x}.0, ${NK.z}.0)) / ${NK.w}.0 + 0.5; float dn = max(abs(nu.x - 0.5), abs(nu.y - 0.5)), nk = 1.0 - smoothstep(0.44, 0.495, dn); vec3 nt = dn < 0.5 ? texture2D(uNah, nu).rgb : vec3(0.0);
  // Lichtung: hohes Gras, trockene Halme, feuchte Mulde, Streu am Rand
  float cl = nt.g * nk; if (cl > 0.0) { vec2 q = p + 3.5 * vec2(vn(p * 0.17), vn(p * 0.17 + 40.0)); vec3 g1 = mix(vec3(0.335, 0.455, 0.185), vec3(0.485, 0.545, 0.265), smoothstep(0.25, 0.75, fb(q * 0.13 + 2.0)));
    g1 = mix(g1, vec3(0.60, 0.565, 0.345), 0.42 * smoothstep(0.5, 0.78, fb(q * 0.31 + 9.0))); g1 = mix(g1, vec3(0.225, 0.345, 0.135), 0.6 * smoothstep(0.56, 0.74, fb(q * 0.08 + 5.0)));   // trockene Halme, feuchte Mulden
    float hz = fb(q * vec2(0.42, 0.55) + 17.0); g1 = mix(g1, vec3(0.255, 0.365, 0.15), 0.5 * smoothstep(0.55, 0.68, hz)); g1 = mix(g1, vec3(0.44, 0.40, 0.25), 0.4 * smoothstep(0.66, 0.78, fb(q * 0.19 + 31.0)));   // Heidelbeerkraut, blühendes Heidekraut
    float hl = vn(vec2(p.x * 6.0 + p.y * 2.2, p.y * 1.7 - p.x * 0.6)); g1 *= 1.0 + (hl - 0.5) * 0.3 * fein(px, 0.22) + (vn(p * 2.3 + 8.0) - 0.5) * 0.3 * fein(px, 0.42) + (vn(p * 9.0) - 0.5) * 0.34 * fein(px, 0.1) + (vn(p * 23.0) - 0.5) * 0.34 * fein(px, 0.045);
    vec2 bz = floor(p * 3.0); float bl = h21(bz + 0.5), bd2 = length(fract(p * 3.0) - 0.3 - 0.4 * vec2(h21(bz + 4.0), h21(bz + 9.0))); g1 = mix(g1, bl > 0.985 ? vec3(0.96, 0.80, 0.24) : vec3(0.95, 0.94, 0.90), step(0.955, bl) * smoothstep(0.55, 0.7, vn(p * 0.12 + 3.0) + 0.1) * smoothstep(0.17, 0.12, bd2) * fein(px, 0.2) * 0.85); c = mix(c, g1, cl * 0.92); }
  // Waldboden: von weitem ein geschlossenes dunkles Kronendach
  vec2 wj = 46.0 * (vec2(vn(p * 0.027), vn(p * 0.027 + 60.0)) - 0.5) + 22.0 * (vec2(vn(p * 0.09), vn(p * 0.09 + 60.0)) - 0.5), wu = (p + wj * (1.0 - nk) - vec2(${WK.x}.0, ${WK.z}.0)) / ${WK.w}.0 + 0.5; float dw = max(abs(wu.x - 0.5), abs(wu.y - 0.5)), wl = dw < 0.5 ? texture2D(uWald, wu).r : 0.0;
  if (dw > 0.42) { float fw = smoothstep(0.34, 0.46, 0.68 * vn(p * 0.0036) + 0.32 * vn(p * 0.013)) * (1.0 - smoothstep(470.0, 650.0, h)); wl = mix(wl, fw, smoothstep(0.42, 0.5, dw)); }
  wl = mix(wl, nt.r, nk); wl = smoothstep(0.12, 0.7, wl + (0.34 * (vn(p * 0.07) - 0.5) + 0.42 * (vn(p * 0.021 + 6.0) - 0.5)) * (1.0 - nk)); { vec3 wb = mix(vec3(0.225, 0.20, 0.125), vec3(0.32, 0.275, 0.175), vn(p * 0.5) * nahe); wb = mix(wb, vec3(0.20, 0.285, 0.115), smoothstep(0.5, 0.72, fb(p * 0.35 + 7.0)) * 0.8); wb *= 1.0 + (vn(p * 7.0) - 0.5) * 0.35 * fein(px, 0.15); float kr = vn(p * 0.13 + 4.0), al = fb(p * 0.009 + 21.0); wb = mix(wb, mix(vec3(0.165, 0.245, 0.135), vec3(0.275, 0.325, 0.15), smoothstep(0.42, 0.7, al)) * (0.62 + 0.72 * mix(0.5, kr, fein(px, 14.0)) + 0.2 * (vn(p * 0.034) - 0.5)), smoothstep(0.25, 1.2, px)); c = mix(c, wb, wl * 0.94); gras *= 1.0 - wl; gB += (nd(p * 0.12).yz * 0.6 * fein(px, 12.0) + nd(p * 0.031 + 5.0).yz * 0.4 * fein(px, 40.0)) * wl * smoothstep(0.4, 1.6, px); }
  // Höher oben: Matten, Geröll, Fels mit Schichten und Runsen, Schneeflecken in den Rinnen
  float gr = vn(p * 0.0041), hoch = smoothstep(430.0, 700.0, h + 160.0 * (gr - 0.5)); c = mix(c, mix(vec3(0.44, 0.455, 0.255), vec3(0.56, 0.52, 0.35), b), hoch * 0.85);
  if (h > 60.0) {
    vec3 r1 = nd(p * 0.013), r2 = nd(p * 0.037 + 7.0), r3 = nd(p * 0.11 + 3.0), r4 = nd(p * 0.33); float s1 = fein(px, 40.0), s2 = fein(px, 15.0), s3 = fein(px, 5.0), s4 = fein(px, 1.7), run = r1.x * 0.45 + r2.x * 0.3 + r3.x * 0.16 + r4.x * 0.09;
    float fe = max(smoothstep(0.215, 0.32, st + 0.17 * (run - 0.5)) * smoothstep(120.0, 330.0, h), smoothstep(790.0, 880.0, h + 120.0 * (run - 0.5)) * 0.96);
    float schutt = smoothstep(0.13, 0.22, st + 0.1 * (r2.x - 0.5)) * smoothstep(420.0, 600.0, h) * (1.0 - fe); c = mix(c, vec3(0.56, 0.545, 0.51) * (0.8 + 0.4 * r3.x), schutt * smoothstep(0.35, 0.6, r1.x + 0.3 * (r4.x - 0.5)) * 0.85);
    float band = 0.5 + 0.5 * sin(h * 0.105 + 9.0 * gr + 5.0 * r1.x), sch = 0.5 + 0.5 * sin(h * 0.43 + 4.0 * r2.x + 14.0 * gr); vec3 fels = mix(vec3(0.40, 0.385, 0.375), vec3(0.605, 0.585, 0.55), 0.55 * run + 0.3 * band * s2 + 0.15 * sch * s3); fels = mix(fels, vec3(0.53, 0.46, 0.385), smoothstep(0.55, 0.8, r1.x) * 0.45); fels *= 0.76 + 0.5 * smoothstep(0.2, 0.62, run); fels *= 1.0 + (vn(p * 1.4) - 0.5) * 0.24 * fein(px, 0.5) + (vn(p * 5.0) - 0.5) * 0.28 * fein(px, 0.15) + (vn(p * 19.0) - 0.5) * 0.26 * fein(px, 0.05);
    float w1 = nd(p * 0.21 + 3.0).x; vec2 kw = (p + 2.6 * vec2(w1, vn(p * 0.19 + 50.0)) + 0.5 * vec2(vn(p * 1.1), vn(p * 1.1 + 20.0))) * mat2(0.8, -0.6, 0.6, 0.8); vec4 v1 = zell(kw * vec2(0.12, 0.23)), v2 = zell(kw * vec2(0.62, 0.40) + 9.0); float z1 = fein(px, 2.4), z2 = fein(px, 0.7);   // Klüfte: Blöcke in zwei Grössen, jeder leicht anders geneigt und gefärbt
    fels *= 1.0 + (v1.w - 0.5) * 0.26 * z1 + (v2.w - 0.5) * 0.2 * z2; fels *= 1.0 - 0.16 * z1 * smoothstep(0.10, 0.0, v1.x) * smoothstep(0.25, 0.6, vn(p * 0.3 + 2.0)) - 0.15 * z2 * smoothstep(0.09, 0.0, v2.x);
    float bh = h * 0.75 + 0.22 * p.x - 0.1 * p.y + 1.1 * w1, bf = fract(bh), bi = h21(vec2(floor(bh), 7.0)); fels *= 1.0 + ((bi - 0.5) * 0.16 - 0.15 * smoothstep(0.22, 0.0, bf) * smoothstep(0.35, 0.65, vn(p * 0.23 + 8.0))) * fein(px, 0.8) * smoothstep(0.14, 0.34, st);   // Bänke
    fels = mix(fels, vec3(0.66, 0.655, 0.62), 0.42 * smoothstep(0.6, 0.72, fb(p * 1.7 + 3.0)) * fein(px, 0.6)); fels = mix(fels, vec3(0.60, 0.50, 0.24), 0.22 * smoothstep(0.68, 0.76, fb(p * 2.9 + 13.0)) * fein(px, 0.35));   // Flechten
    float mt = smoothstep(0.42, 0.24, st + 0.16 * (w1 - 0.5)) * smoothstep(0.46, 0.62, mix(0.52, fb(p * 0.16 + 2.0), fein(px, 6.0)) + 0.1 * (r1.x - 0.5)) * (1.0 - smoothstep(925.0, 1010.0, h)); fels = mix(fels, mix(vec3(0.345, 0.40, 0.20), vec3(0.50, 0.485, 0.28), fb(p * 0.7)) * (0.86 + 0.28 * vn(p * 6.0) * fein(px, 0.16)), mt * 0.85);   // Rasen auf den Absätzen
    gB += fe * ((v1.yz - 0.5) * 0.4 * z1 + (v2.yz - 0.5) * 0.4 * z2) * (1.0 - mt) * smoothstep(0.03, 0.12, st);
    float pl = (1.0 - smoothstep(0.02, 0.09, st)) * smoothstep(700.0, 780.0, h); fels = mix(fels, kies(p, px), pl * 0.8); fels = mix(fels, vec3(0.42, 0.45, 0.255), pl * 0.6 * smoothstep(0.56, 0.7, vn(p * 0.55 + 4.0))); c = mix(c, fels, fe); gras *= 1.0 - max(fe, schutt);
    gB += fe * (1.0 - 0.8 * pl) * (r1.yz * 0.013 * 26.0 * s1 + r2.yz * 0.037 * 11.0 * s2 + r3.yz * 0.11 * 4.2 * s3 + r4.yz * 0.33 * 1.3 * s4); beule(p, 1.3, 0.09 * fe, px); beule(p, 5.2, 0.02 * fe, px);
    float sn = smoothstep(-30.0, 40.0, h - 1010.0 + 330.0 * (gr - 0.5) + 240.0 * (run - 0.5) - 560.0 * max(0.0, st - 0.12)) * smoothstep(905.0, 1000.0, h); c = mix(c, mix(vec3(0.80, 0.865, 0.95), vec3(0.95, 0.965, 0.985), smoothstep(0.25, 0.65, 0.5 * r2.x + 0.3 * r3.x * s3 + 0.35 * r1.x)), sn); gB *= mix(1.0, 0.62, sn); gras *= 1.0 - sn;
  }
  // Bach: Kiesbänke, Steine, klares Wasser mit Strömung
  float rx = p.x - river(p.y), r = abs(rx);
  if (abs(p.y) < 5200.0 && r < 40.0) {
    float uf = r + 7.0 * vn(p * 0.07) + 1.6 * vn(p * 0.6), bk = 1.0 - smoothstep(16.5, 18.5 + px, uf); c = mix(c, kies(p * 0.45, px * 0.45) * 1.08, bk); gras *= 1.0 - bk;
    float w0 = r + 3.4 * vn(p * 0.09 + 2.0) + 0.7 * vn(p * 0.9), wa = 1.0 - smoothstep(9.0, 9.7 + px, w0), tief = smoothstep(9.5, 3.0, w0); vec3 wc = mix(vec3(0.40, 0.50, 0.44), vec3(0.11, 0.33, 0.38), tief); vec2 fl = vec2(rx, p.y + uZeit * 1.9); wc = mix(wc, vec3(0.88, 0.94, 0.95), smoothstep(0.62, 0.82, fb(fl * vec2(1.1, 0.32))) * 0.5); c = mix(c, wc, wa); gW = wa;
  }
  // feines Relief im Gras und im Wald
  beule(p, 0.3, 0.2 * wl, px); beule(p, 1.4, 0.1 * wl, px); if (gras > 0.0) { beule(p, 0.085, 0.8 * gras * smoothstep(0.02, 0.1, st), px); beule(p, 0.3, 0.24 * gras, px); beule(p, 1.1, 0.12 * gras, px);
#ifndef GROB
    beule(p, 4.6, 0.032 * gras, px);
#endif
  }
  return c; }`;
function bodenNetz(cx, cz, r0, loch) {
  const fein = COARSE ? 84 : 132, nr = COARSE ? 168 : 262, ns = COARSE ? 264 : 432, R = [0]; for (let i = 1; i <= nr; i++) R.push(i <= fein ? r0 * i / fein : r0 * Math.pow(26000 / r0, Math.pow((i - fein) / (nr - fein), 1.12)));
  const pos = new Float32Array((nr + 1) * ns * 3), ix = []; for (let i = 0; i <= nr; i++) for (let j = 0; j < ns; j++) { const a = (j + (i % 2) * 0.5) / ns * TAU, o = (i * ns + j) * 3, x = cx + Math.cos(a) * R[i], z = cz + Math.sin(a) * R[i]; pos[o] = x; pos[o + 1] = hAt(x, z); pos[o + 2] = z; if (i < nr && !(loch && loch.some(o => Math.hypot(x - o.x, z - o.z) < 60))) { const b = i * ns + j, c = i * ns + (j + 1) % ns, d = b + ns, e = c + ns; if (i % 2) ix.push(b, c, e, b, e, d); else ix.push(b, c, d, c, e, d); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
// Gebankter, zerklüfteter Fels rund um die Landeplätze: Blöcke in zwei Grössen, jeder versetzt und gekippt (nur Aussehen, der Platz selbst bleibt eben)
function bloecke(x, z, f, hoch, k) {
  const X = x * f, Z = z * f, I = Math.floor(X), J = Math.floor(Z), b = [9, 0], b2 = [9, 0]; for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) { const i = I + a, j = J + c, dx = X - i - 0.1 - 0.8 * hsh(i, j + k), dz = Z - j - 0.1 - 0.8 * hsh(i + 37, j + k), d = Math.hypot(dx, dz), v = hoch * (hsh(i + 5, j + k) - 0.5 + 0.55 * dx * (hsh(i + 71, j + k) - 0.5) + 0.55 * dz * (hsh(i + 13, j + k) - 0.5)); if (d < b[0]) { b2[0] = b[0]; b2[1] = b[1]; b[0] = d; b[1] = v; } else if (d < b2[0]) { b2[0] = d; b2[1] = v; } }
  return lerp((b[1] + b2[1]) / 2, b[1], sst(0, 0.16, b2[0] - b[0]));
}
function relief(x, z) { const d = Math.min(Math.hypot(x - PK.x, z - PK.z), Math.hypot(x - GR.x, z - GR.z)), m = sst(9.5, 17, d) * sst(67, 55, d) * sst(0.3, 0.55, vnoise(x * 0.055 + 2, z * 0.055 + 6)); if (m <= 0) return 0; const wx = x + 2.2 * vnoise(x * 0.21, z * 0.21), wz = z + 2.2 * vnoise(x * 0.21 + 30, z * 0.21), u = 0.8 * wx - 0.6 * wz, v = 0.6 * wx + 0.8 * wz; return m * (bloecke(u, v * 1.7, 0.13, 3.4, 0) + bloecke(u * 1.3, v, 0.36, 1.1, 90)); }
// Feines Netz über den Landeplätzen auf Gipfel und Grat; das grobe hat dort ein Loch
function feinNetz(c) {
  const nr = COARSE ? 76 : 150, ns = COARSE ? 150 : 330, r = 68, pos = [], nor = [], ix = [], e = 0.3, H = (x, z) => hAt(x, z) + relief(x, z); for (let i = 0; i <= nr; i++) for (let j = 0; j < ns; j++) { const a = (j + (i % 2) * 0.5) / ns * TAU, q = r * Math.pow(i / nr, 1.15), x = c.x + Math.cos(a) * q, z = c.z + Math.sin(a) * q, n = V(H(x - e, z) - H(x + e, z), 2 * e, H(x, z - e) - H(x, z + e)).normalize(); pos.push(x, H(x, z) - (i === nr ? 2.5 : 0), z); nor.push(n.x, n.y, n.z); if (i < nr) { const b = i * ns + j, k = i * ns + (j + 1) % ns, d = b + ns, f = k + ns; if (i % 2) ix.push(b, k, f, b, f, d); else ix.push(b, k, d, k, f, d); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(ix); return g;
}
const BODEN = (() => {
  const m = new T.MeshLambertMaterial({ toneMapped: false });
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, BODU, { uHimmel: skyU.uHor, uOben: skyU.uTop, uSonne: { value: SUN } }); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vNo;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vWp = position; vNo = normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vNo; uniform vec3 uHimmel; uniform vec3 uOben; uniform vec3 uSonne;\n' + BODEN_GLSL).replace('#include <color_fragment>', `#include <color_fragment>
 if (uCut > 0.5 && vWp.x < -6.0) discard;
 float bd = length(uAuge - vWp), bpx; vec3 bn = normalize(vNo); bpx = clamp(bd * uPx * 0.8 / pow(max(0.05, abs(dot(uAuge - vWp, bn)) / bd), 0.3), 0.003, bd * uPx * 6.0); diffuseColor.rgb = lin3(clamp(grund(vWp.xz, vWp.y, bn, bpx), 0.0, 1.0)) * 0.62;
 diffuseColor.rgb *= mix(1.0, 0.7 + 0.3 * smoothstep(0.38, 0.6, fb(vWp.xz * 0.00055 + vec2(uZeit * 0.0009, 3.0))), smoothstep(500.0, 1500.0, bd));   // Wolkenschatten in der Ferne
 vec3 bw = normalize(bn - vec3(gB.x, 0.0, gB.y));`).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = normalize((viewMatrix * vec4(bw, 0.0)).xyz);').replace('#include <output_fragment>', `if (gW > 0.0) { vec3 vv = normalize(uAuge - vWp), rf = reflect(-vv, bw); float fr = 0.03 + 0.97 * pow(1.0 - max(dot(vv, bw), 0.0), 5.0); outgoingLight = mix(outgoingLight, lin3(mix(uHimmel, uOben, clamp(rf.y * 1.3, 0.0, 1.0))), clamp(fr * 1.2, 0.0, 0.6) * gW); }
#include <output_fragment>`); };
  const mk = (x, z, r, loch) => { const b = new T.Mesh(bodenNetz(x, z, r, loch), m); if (loch) for (const o of loch) { const f = new T.Mesh(feinNetz(o), m); f.receiveShadow = f.castShadow = true; f.raycast = () => {}; b.add(f); } b.receiveShadow = true; b.raycast = () => {}; b.visible = false; scene.add(b); return b; }; return { clr: mk(0, -20, 210), berg: mk(PK.x + 165, PK.z, 430, [PK, GR]) };
})();
// Schnittfläche in der Seitenansicht: Waldboden im Schnitt, dort wo der Boden vor der Bildebene weggeschnitten ist. Humus, Wurzeln, Lehm, Schotter und Fels aus dem Shader
const ERDE = (() => {
  const n = 700, w = 1400, p = [], u = [], I = []; for (let i = 0; i <= n; i++) { const z = -20 + (i / n - 0.5) * w, y = hAt(-6, z); for (const d of [0, 140]) { p.push(-6, y - d, z); u.push(z, d); } if (i) { const a = i * 2 - 2; I.push(a, a + 2, a + 1, a + 2, a + 3, a + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(I);
  const m = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { uPx: BODU.uPx, uAuge: BODU.uAuge }, vertexShader: 'varying vec2 vU; varying vec3 vP; void main(){ vU = uv; vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }', fragmentShader: `uniform float uPx; uniform vec3 uAuge; varying vec2 vU; varying vec3 vP;
${RAUSCH}
float fein(float px, float w){ return 1.0 - smoothstep(w * 0.25, w * 0.9, px); }
// Steine: je Zelle ein runder Brocken (x: Deckung, y: Licht von oben, z: Farbe)
vec3 brocken(vec2 p, float f, float viel){ vec2 q = p * f, i = floor(q); vec3 r = vec3(0.0); for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++) { vec2 c = i + vec2(float(a), float(b)); float s = h21(c + 3.7); if (s > viel) continue; vec2 o = q - c - 0.2 - 0.6 * vec2(h21(c), h21(c + 11.0)); float w = h21(c + 5.0) * 3.0; o = mat2(cos(w), sin(w), -sin(w), cos(w)) * o; o.x *= 0.7; float R = 0.2 + 0.26 * h21(c + 21.0), d = length(o) + 0.09 * (vn(q * 4.0) - 0.5); float k = smoothstep(R, R - 0.05, d); if (k > r.x) r = vec3(k, (q.y - c.y - 0.5) / R, h21(c + 8.0)); } return r; }
void main(){
  float px = length(uAuge - vP) * uPx, w = vn(vec2(vU.x * 0.16, 2.0)), w2 = fb(vU * vec2(0.45, 0.8)), d = vU.y + 0.5 * (w2 - 0.5) * smoothstep(0.1, 1.2, vU.y); vec2 p = vec2(vU.x, vU.y);
  vec3 humus = mix(vec3(0.150, 0.110, 0.070), vec3(0.235, 0.170, 0.105), fb(p * 3.0)), braun = mix(vec3(0.400, 0.285, 0.175), vec3(0.500, 0.365, 0.225), fb(p * vec2(0.6, 1.4) + 4.0)), schotter = mix(vec3(0.470, 0.405, 0.310), vec3(0.560, 0.500, 0.400), fb(p * vec2(0.4, 1.0) + 9.0));
  float t1 = 0.28 + 0.34 * w, t2 = 1.5 + 1.1 * vn(vec2(vU.x * 0.11, 6.0)), t3 = 3.8 + 2.2 * vn(vec2(vU.x * 0.06, 9.0));
  vec3 c = mix(humus, braun, smoothstep(t1 - 0.08, t1 + 0.18, d)); c = mix(c, schotter, smoothstep(t2 - 0.25, t2 + 0.35, d));
  c *= 1.0 + (vn(p * 5.0) - 0.5) * 0.24 * fein(px, 0.2) + (vn(p * 17.0) - 0.5) * 0.26 * fein(px, 0.06); c *= 1.0 - 0.10 * smoothstep(0.45, 0.62, vn(vec2(p.x * 0.35, p.y * 4.2 + 2.0 * w)));
  vec3 s1 = brocken(p, 2.6, 0.22 + 0.5 * smoothstep(t1, t2, d)), s2 = brocken(p + 31.0, 1.0, 0.45 * smoothstep(t2 * 0.6, t3, d)); s1.x *= smoothstep(t1, t1 + 0.3, d) * fein(px, 0.5); s2.x *= smoothstep(t1 + 0.5, t2, d);
  for (int k = 0; k < 2; k++) { vec3 s = k == 0 ? s1 : s2; c = mix(c, mix(vec3(0.430, 0.415, 0.395), vec3(0.640, 0.610, 0.560), s.z) * (1.0 - 0.24 * clamp(s.y, -1.0, 1.0)) * (0.92 + 0.16 * vn(p * 9.0)), s.x); }
  // Fels darunter: Bänke und Klüfte
  float ff = smoothstep(t3 - 0.12, t3 + 0.12, vU.y + 0.8 * (vn(p * 0.7) - 0.5)), bh = vU.y * 0.7 + 0.13 * vU.x + 2.2 * vn(p * vec2(0.07, 0.12)) + 0.35 * vn(p * 0.8), bi = h21(vec2(floor(bh), 3.0)), kf = abs(vn(vec2(p.x * 0.42 + p.y * 0.16, p.y * 0.05 - p.x * 0.03 + 7.0)) - 0.5);
  vec3 fe = mix(vec3(0.380, 0.370, 0.360), vec3(0.530, 0.510, 0.475), 0.3 * bi + 0.7 * fb(p * vec2(0.5, 1.3))); fe *= 1.0 - 0.3 * smoothstep(0.12, 0.0, fract(bh)) * fein(px, 0.5) * smoothstep(0.3, 0.65, vn(p * 0.45 + 5.0)) - 0.2 * smoothstep(0.02, 0.0, kf) * fein(px, 0.5) * smoothstep(0.35, 0.6, vn(p * 0.3 + 15.0)); fe *= 1.0 + (vn(p * 7.0) - 0.5) * 0.16 * fein(px, 0.14); c = mix(c, fe, ff);
  // Wurzeln unter dem Rasen
  float wz = abs(vn(vec2(p.x * 1.3 + 0.7 * p.y, p.y * 0.55 + 3.0)) - 0.5), wu = smoothstep(0.022, 0.0, wz) * smoothstep(2.3, 0.3, vU.y) * fein(px, 0.14); c = mix(c, vec3(0.310, 0.205, 0.120), wu * 0.8);
  c = mix(c, vec3(0.300, 0.390, 0.160), smoothstep(0.13 + px, 0.05, vU.y - 0.07 * vn(vec2(p.x * 9.0, 1.0))));   // Rasenkante
  c *= 0.90 + 0.12 * smoothstep(0.0, 1.0, vU.y); c *= 1.0 - 0.3 * smoothstep(5.0, 26.0, vU.y); gl_FragColor = vec4(c, 1.0);
}` })); m.visible = false; m.frustumCulled = false; m.raycast = () => {}; scene.add(m); return m;
})();
