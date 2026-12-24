// Tal mit See: Licht und Farben der Tageszeit, Verlauf des Sees, Höhe der Berge, Karte für den Bodenshader (R = Wald, G = Abstand vom Ufer) und dessen Ergänzungen.
// build.js setzt die Stücke in 25-gelaende.js und 27-baeume.js aus helikopter-leistung ein.
SUN.set(-0.5, 0.46, 0.62).normalize();
Object.assign(THEME.light, { top: '#2f78cf', hor: '#d9e8f5', bot: '#8d9a80', fog: '#b9cee4' });
themeHooks.push(d => { if (d) { scene.fog.density = 0.00005; keyL.intensity = 0.62; hemiL.intensity = 0.3; return; } scene.fog.density = 0.00004; keyL.color.set('#ffe6bf'); keyL.intensity = 1.95; hemiL.color.set('#c4dbff'); hemiL.groundColor.set('#8b8a5e'); hemiL.intensity = 0.42; });
/* See: Achse mit halber Breite [x, z, w]; seeT = Abstand vom Ufer (m), im Wasser negativ */
const SEE = [[-8500, -3500, 350], [-4200, -2950, 780], [300, -2750, 900], [4600, -2550, 720], [8300, -1700, 460], [10800, -900, 160]];
function seeT(x, z) {
  let d = 1e9; for (let i = 1; i < SEE.length; i++) { const [ax, az, aw] = SEE[i - 1], [bx, bz, bw] = SEE[i], ux = bx - ax, uz = bz - az, t = clamp(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz), 0, 1); d = Math.min(d, Math.hypot(x - ax - ux * t, z - az - uz * t) - lerp(aw, bw, t)); }
  return d > 900 ? d : d + 420 * (vnoise(x * 0.0013 + 3, z * 0.0013 + 8) - 0.5) + 90 * (vnoise(x * 0.006, z * 0.006 + 5) - 0.5);
}
/* Berge: Grate in mehreren Stufen, jede feinere sitzt auf der gröberen, darum bleiben die Täler glatt */
function grat(x, z) {
  const wx = x + 1500 * (vnoise(x * 0.0002 + 9, z * 0.0002) - 0.5), wz = z + 1500 * (vnoise(x * 0.0002, z * 0.0002 + 6) - 0.5); let s = 0, a = 1, w = 1, f = 0.00019;
  for (let i = 0; i < 6; i++) { let n = 1 - Math.abs(2 * vnoise(wx * f + 31 + i * 7.3, wz * f + 7 + i * 3.1) - 1); n *= n; s += n * a * w; w = clamp(n * 1.7, 0, 1); a *= 0.5; f *= 2.07; } return s;
}
function talHoehe(x, z) {
  const r = Math.hypot(x, z), side = z < 0 ? Math.max(0, -z - 1900) : z, hill = sstep(1900, 5400, side + Math.max(0, r - 12000) * 0.7), n = vnoise(x * 0.00042 + 11, z * 0.00042 + 4) * 0.65 + vnoise(x * 0.0011 + 3, z * 0.0011 + 9) * 0.25 + vnoise(x * 0.0032, z * 0.0032) * 0.1;
  const berg = sstep(6500, 14500, r) * sstep(3600, 9500, Math.abs(z) + Math.max(0, r - 14000)); let h = hill * (30 + 330 * n); if (berg > 0) h += berg * (180 + 1500 * grat(x, z)); return h ? h * sstep(0, 500, seeT(x, z)) : 0;
}
const wald01 = (x, z) => sstep(0.57, 0.65, vnoise(x * 0.0024 + 20, z * 0.0024 + 5)) * (1 - sstep(3000, 3500, Math.hypot(x - 300, z)));
const KARTE = (() => {
  const W = 768, H = 352, D = new Uint8Array(W * H * 4); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = -9000 + (i + 0.5) / W * 21000, z = -5200 + (j + 0.5) / H * 9200, o = (j * W + i) * 4; D[o] = 255 * wald01(x, z); D[o + 1] = clamp(128 + seeT(x, z) / 2.5, 0, 255); D[o + 3] = 255; }
  const t = new T.DataTexture(D, W, H, T.RGBAFormat); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t;
})();
const SEEU = { uKarte: { value: KARTE }, uHimO: skyU.uTop, uHimH: skyU.uHor, uSonne: skyU.uSun };
const SEE_GLSL = `
uniform sampler2D uKarte; uniform vec3 uHimO; uniform vec3 uHimH; uniform vec3 uSonne;
float gSee = 0.0;
vec2 karte(vec2 p){ vec2 u = (p - vec2(-9000.0, -5200.0)) / vec2(21000.0, 9200.0); if (u.x < 0.0 || u.y < 0.0 || u.x > 1.0 || u.y > 1.0) return vec2(0.0, 300.0); vec4 k = texture2D(uKarte, u); return vec2(k.r, (k.g * 255.0 - 128.0) * 2.5); }
// Wald am Boden, Ufer mit Kies und Schilf, wärmere Farben
vec3 tal(vec3 c, vec2 p, float px, float h){
  vec2 k = karte(p); float d = k.y + 16.0 * (vn(p * 0.045) - 0.5) + 5.0 * (vn(p * 0.2) - 0.5);
  c = mix(c, vec3(0.15, 0.215, 0.1) * (0.8 + 0.4 * vn(p * 0.11)), 0.88 * k.x);
  c = mix(c, vec3(0.3, 0.4, 0.17) * (0.85 + 0.3 * vn(p * 0.05)), (1.0 - smoothstep(25.0, 70.0, d)) * (1.0 - k.x));
  c = mix(c, vec3(0.66, 0.63, 0.53) * (0.9 + 0.2 * vn(p * 0.4)), 1.0 - smoothstep(4.0, 9.0 + px, d));
  gSee = 1.0 - smoothstep(-px, px, d);
  float g = dot(c, vec3(0.3, 0.59, 0.11)); c = mix(vec3(g), c, 1.14) * vec3(1.16, 1.14, 1.02);
  return c;
}
// Relief aus Rauschen: Rinnen im Fels, Baumkronen im Bergwald
float rauh(vec2 p, float h){ float f = smoothstep(700.0, 1300.0, h); return mix(9.0 * vn(p * 0.045) + 14.0 * vn(p * 0.02), 70.0 * abs(vn(p * 0.0062) - 0.5) + 34.0 * abs(vn(p * 0.015 + 4.0) - 0.5) + 14.0 * vn(p * 0.04), f); }
vec3 relief(vec3 n, vec3 w, float h){
  float d = length(cameraPosition - w), e = max(6.0, d * 0.0016), k = smoothstep(20.0, 120.0, h); if (k <= 0.0) return n;
  float a = rauh(w.xz, h), b = rauh(w.xz + vec2(e, 0.0), h), c = rauh(w.xz + vec2(0.0, e), h); return normalize(n - k * (viewMatrix * vec4((b - a) / e, 0.0, (c - a) / e, 0.0)).xyz);
}
// Wasser in fertigen Bildschirmfarben: Himmel und Berge gespiegelt, darunter grünblaue Tiefe, Windstreifen, Glanz der Sonne
vec3 wasser(vec3 w){
  vec3 v = w - cameraPosition; float d = length(v); v /= d; vec2 p = w.xz; float s = 1.0 / (1.0 + d * 0.0007);
  vec2 g = (vec2(vn(p * 0.21), vn(p * 0.21 + 31.0)) - 0.5) * 0.12 * s + (vec2(vn(p * 0.013), vn(p * 0.013 + 11.0)) - 0.5) * 0.05; vec3 n = normalize(vec3(g.x, 1.0, g.y)), r = reflect(v, n); r.y = abs(r.y);
  vec3 him = mix(uHimH, uHimO, pow(clamp(r.y, 0.0, 1.0), 0.5)); him = mix(him, uHimH * vec3(0.3, 0.5, 0.54), 0.7 * (1.0 - smoothstep(0.08, 0.17, r.y + 0.05 * (vn(p * 0.0016) - 0.5))));
  float fr = 0.05 + 0.95 * pow(1.0 - clamp(-dot(v, n), 0.0, 1.0), 4.0), wi = smoothstep(0.45, 0.7, vn(p * vec2(0.0011, 0.0042) + 2.0)); vec3 tief = mix(vec3(0.03, 0.31, 0.42), vec3(0.07, 0.43, 0.5), vn(p * 0.0012)) * (1.0 - 0.85 * uNacht);
  vec3 c = mix(tief, him, clamp(fr * 0.95, 0.0, 0.85)); c = mix(c, uHimH * 0.86, 0.14 * wi); return c + vec3(1.0, 0.9, 0.7) * (1.0 - uNacht) * (pow(max(dot(r, uSonne), 0.0), 260.0) * 1.2 + pow(max(dot(r, uSonne), 0.0), 24.0) * 0.12);
}
`;
