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
vec3 kies(vec2 p, float px){ vec3 c = mix(vec3(0.50, 0.485, 0.46), vec3(0.635, 0.615, 0.58), fb(p * 0.55)); float g = h21(floor(p * 9.0)), k = h21(floor(p * 23.0 + 3.0)); c *= 1.0 + (g - 0.5) * 0.26 * fein(px, 0.11) + (k - 0.5) * 0.34 * fein(px, 0.045) + (vn(p * 3.1) - 0.5) * 0.16 * fein(px, 0.4); return c; }
vec3 grund(vec2 p, float h, vec3 n, float px){
  gB = vec2(0.0); gW = 0.0; float a = fb(p * 0.011), b = fb(p * 0.06 + 11.0), st = 1.0 - n.y, tuff = vn(p * 0.9), nahe = fein(px, 0.7);
  // Wiese: frisches und trockenes Gras, Büschel, Blumen
  vec3 c = mix(vec3(0.315, 0.445, 0.175), vec3(0.475, 0.545, 0.255), smoothstep(0.3, 0.72, a)); c = mix(c, vec3(0.555, 0.56, 0.305), smoothstep(0.55, 0.8, b) * 0.5); c *= 0.92 + 0.16 * vn(p * 0.21); float gras = 1.0;
  c *= 1.0 + (tuff - 0.5) * 0.17 * nahe + (vn(p * 1.9 + 6.0) - 0.5) * 0.22 * fein(px, 0.5) + (vn(p * 3.7) - 0.5) * 0.36 * fein(px, 0.27) + (vn(p * 14.0) - 0.5) * 0.34 * fein(px, 0.08);
  vec2 nu = (p - vec2(${NK.x}.0, ${NK.z}.0)) / ${NK.w}.0 + 0.5; float dn = max(abs(nu.x - 0.5), abs(nu.y - 0.5)), nk = 1.0 - smoothstep(0.44, 0.495, dn); vec3 nt = dn < 0.5 ? texture2D(uNah, nu).rgb : vec3(0.0);
  // Lichtung: hohes Gras, trockene Halme, feuchte Mulde, Streu am Rand
  float cl = nt.g * nk; if (cl > 0.0) { vec3 g1 = mix(vec3(0.375, 0.465, 0.20), vec3(0.57, 0.555, 0.315), smoothstep(0.3, 0.7, fb(p * 0.09 + 2.0))); g1 = mix(g1, vec3(0.46, 0.40, 0.27), 0.55 * smoothstep(0.58, 0.75, fb(p * 0.21 + 9.0))); g1 = mix(g1, vec3(0.27, 0.37, 0.15), 0.6 * smoothstep(0.62, 0.8, fb(p * 0.05 + 5.0))); g1 *= 1.0 + (vn(p * 5.0) - 0.5) * 0.3 * fein(px, 0.2) + (vn(p * 17.0) - 0.5) * 0.36 * fein(px, 0.06); c = mix(c, g1, cl * 0.85); }
  // Waldboden: von weitem ein geschlossenes dunkles Kronendach
  vec2 wu = (p - vec2(${WK.x}.0, ${WK.z}.0)) / ${WK.w}.0 + 0.5; float dw = max(abs(wu.x - 0.5), abs(wu.y - 0.5)), wl = dw < 0.5 ? texture2D(uWald, wu).r : 0.0;
  if (dw > 0.42) { float fw = smoothstep(0.34, 0.46, 0.68 * vn(p * 0.0036) + 0.32 * vn(p * 0.013)) * (1.0 - smoothstep(470.0, 650.0, h)); wl = mix(wl, fw, smoothstep(0.42, 0.5, dw)); }
  wl = mix(wl, nt.r, nk); wl = smoothstep(0.15, 0.6, wl + 0.3 * (vn(p * 0.07) - 0.5) * (1.0 - nk)); { vec3 wb = mix(vec3(0.225, 0.20, 0.125), vec3(0.32, 0.275, 0.175), vn(p * 0.5) * nahe); wb = mix(wb, vec3(0.20, 0.285, 0.115), smoothstep(0.5, 0.72, fb(p * 0.35 + 7.0)) * 0.8); wb *= 1.0 + (vn(p * 7.0) - 0.5) * 0.35 * fein(px, 0.15); wb = mix(wb, vec3(0.165, 0.215, 0.10) * (0.72 + 0.6 * vn(p * 0.13 + 4.0)), smoothstep(0.25, 1.2, px)); c = mix(c, wb, wl * 0.94); gras *= 1.0 - wl; gB += nd(p * 0.12).yz * 0.55 * wl * smoothstep(0.4, 1.6, px); }
  // Höher oben: Matten, Geröll, Fels mit Schichten und Runsen, Schneeflecken in den Rinnen
  float gr = vn(p * 0.0041), hoch = smoothstep(430.0, 700.0, h + 160.0 * (gr - 0.5)); c = mix(c, mix(vec3(0.44, 0.455, 0.255), vec3(0.56, 0.52, 0.35), b), hoch * 0.85);
  if (h > 60.0) {
    vec3 r1 = nd(p * 0.013), r2 = nd(p * 0.037 + 7.0), r3 = nd(p * 0.11 + 3.0), r4 = nd(p * 0.33); float s1 = fein(px, 40.0), s2 = fein(px, 15.0), s3 = fein(px, 5.0), s4 = fein(px, 1.7), run = r1.x * 0.45 + r2.x * 0.3 + r3.x * 0.16 + r4.x * 0.09;
    float fe = max(smoothstep(0.215, 0.32, st + 0.17 * (run - 0.5)) * smoothstep(120.0, 330.0, h), smoothstep(790.0, 880.0, h + 120.0 * (run - 0.5)) * 0.96);
    float schutt = smoothstep(0.13, 0.22, st + 0.1 * (r2.x - 0.5)) * smoothstep(420.0, 600.0, h) * (1.0 - fe); c = mix(c, vec3(0.56, 0.545, 0.51) * (0.8 + 0.4 * r3.x), schutt * smoothstep(0.35, 0.6, r1.x + 0.3 * (r4.x - 0.5)) * 0.85);
    float band = 0.5 + 0.5 * sin(h * 0.105 + 9.0 * gr + 5.0 * r1.x), sch = 0.5 + 0.5 * sin(h * 0.43 + 4.0 * r2.x + 14.0 * gr); vec3 fels = mix(vec3(0.40, 0.385, 0.375), vec3(0.605, 0.585, 0.55), 0.55 * run + 0.3 * band * s2 + 0.15 * sch * s3); fels = mix(fels, vec3(0.53, 0.46, 0.385), smoothstep(0.55, 0.8, r1.x) * 0.45); fels *= 0.76 + 0.5 * smoothstep(0.2, 0.62, run); fels *= 1.0 + (vn(p * 1.4) - 0.5) * 0.24 * fein(px, 0.5) + (vn(p * 5.0) - 0.5) * 0.28 * fein(px, 0.15) + (vn(p * 19.0) - 0.5) * 0.26 * fein(px, 0.05);
    float pl = (1.0 - smoothstep(0.02, 0.09, st)) * smoothstep(700.0, 780.0, h); fels = mix(fels, kies(p, px), pl * 0.8); fels = mix(fels, vec3(0.42, 0.45, 0.255), pl * 0.6 * smoothstep(0.56, 0.7, vn(p * 0.55 + 4.0))); c = mix(c, fels, fe); gras *= 1.0 - max(fe, schutt);
    gB += fe * (1.0 - 0.8 * pl) * (r1.yz * 0.013 * 26.0 * s1 + r2.yz * 0.037 * 11.0 * s2 + r3.yz * 0.11 * 4.2 * s3 + r4.yz * 0.33 * 1.3 * s4); beule(p, 1.3, 0.09 * fe, px); beule(p, 5.2, 0.02 * fe, px);
    float sn = smoothstep(-30.0, 40.0, h - 1010.0 + 330.0 * (gr - 0.5) + 240.0 * (run - 0.5) - 560.0 * max(0.0, st - 0.12)) * smoothstep(905.0, 1000.0, h); c = mix(c, vec3(0.915, 0.94, 0.975) * (0.95 + 0.07 * r2.x), sn); gB *= mix(1.0, 0.42, sn); gras *= 1.0 - sn;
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
function bodenNetz(cx, cz, r0) {
  const fein = COARSE ? 84 : 132, nr = COARSE ? 168 : 262, ns = COARSE ? 264 : 432, R = [0]; for (let i = 1; i <= nr; i++) R.push(i <= fein ? r0 * i / fein : r0 * Math.pow(26000 / r0, Math.pow((i - fein) / (nr - fein), 1.12)));
  const pos = new Float32Array((nr + 1) * ns * 3), ix = []; for (let i = 0; i <= nr; i++) for (let j = 0; j < ns; j++) { const a = (j + (i % 2) * 0.5) / ns * TAU, o = (i * ns + j) * 3, x = cx + Math.cos(a) * R[i], z = cz + Math.sin(a) * R[i]; pos[o] = x; pos[o + 1] = hAt(x, z); pos[o + 2] = z; if (i < nr) { const b = i * ns + j, c = i * ns + (j + 1) % ns, d = b + ns, e = c + ns; if (i % 2) ix.push(b, c, e, b, e, d); else ix.push(b, c, d, c, e, d); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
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
  const mk = (x, z, r) => { const b = new T.Mesh(bodenNetz(x, z, r), m); b.receiveShadow = true; b.raycast = () => {}; b.visible = false; scene.add(b); return b; }; return { clr: mk(0, -20, 210), berg: mk(PK.x + 165, PK.z, 430) };
})();
// Schnittfläche in der Seitenansicht: Erde unter Lichtung und Wald, dort wo der Boden vor der Bildebene weggeschnitten ist
const ERDE = (() => {
  const n = 700, w = 1400, p = [], c = [], I = [], L = [[0, [0.30, 0.25, 0.14]], [0.35, [0.27, 0.19, 0.115]], [1.6, [0.36, 0.265, 0.165]], [6, [0.43, 0.375, 0.30]], [26, [0.40, 0.375, 0.345]], [140, [0.30, 0.29, 0.28]]]; for (let i = 0; i <= n; i++) { const z = -20 + (i / n - 0.5) * w, y = hAt(-6, z), k = 0.88 + 0.24 * vnoise(z * 0.25, 4); for (const [d, f] of L) { p.push(-6, y - d * (d > 1 ? 0.8 + 0.4 * vnoise(z * 0.05, d) : 1), z); const q = lin('#fff'); q.setRGB(...f).convertSRGBToLinear().multiplyScalar(k); c.push(q.r, q.g, q.b); } if (i) for (let j = 0; j < 5; j++) { const a = (i - 1) * 6 + j, b = i * 6 + j; I.push(a, b, a + 1, b, b + 1, a + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(I); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })); m.visible = false; m.raycast = () => {}; scene.add(m); return m;
})();
