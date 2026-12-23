// Der Boden: das echte Ostlondon. Drei Bilder (fern Sentinel-2, stadt und nah gemalt aus OpenStreetMap-Flächen über Sentinel-2, mit
// Schatten der echten Gebäude), dazu Wassermasken für Themse und Docks. Gebaut mit src/daten/. Das Gelände ist flach gezeichnet.
const themeHooks0 = [];
const U = { uSun: { value: SUN }, uFogC: { value: new T.Color() }, uFogD: { value: 0.00006 }, uDark: { value: 0 }, uCov: { value: 0.36 }, uCB: { value: 2300 } };
const NOISE_GLSL = `
float h21(vec2 p){ vec3 q = fract(p.xyx * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), u.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), u.x), u.y); }
float fb(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ s += a * vn(p); p = p * 2.03 + 11.7; a *= 0.5; } return s / 0.9375; }`;
// Wolkenschatten: Dichte an einem Punkt der Wolkenebene (m)
const CLOUD_GLSL = `
uniform float uCov; uniform float uCB;
float cloudD(vec2 p){
  float n = fb(p / 1300.0 + vec2(3.7, 1.3)) * 0.8 + fb(p / 5200.0 - 2.3) * 0.2;
  float d = smoothstep(1.0 - uCov, 1.0 - uCov + 0.1, n);
  d *= 0.55 + 0.6 * fb(p / 260.0 + 7.1);
  return clamp(d, 0.0, 1.0);
}`;

const plain = (r, g, b, a) => { const t = new T.DataTexture(new Uint8Array([r, g, b, a === undefined ? 255 : a]), 1, 1, T.RGBAFormat); t.needsUpdate = true; return t; };
let texLeft = 5; const texDone = () => { texLeft--; dirty = true; if (texLeft <= 0) $('#load').classList.add('done'); };
const terrU = { uSun: U.uSun, uFogC: U.uFogC, uFogD: U.uFogD, uDark: U.uDark, uHor: { value: new T.Color() }, uTop: { value: new T.Color() }, uNT: { value: 0 } };
function photo(name, key, col) { terrU[key] = { value: plain(...col) }; new T.TextureLoader().load(name, t => {
    if (key === 'tMid' && COARSE) { const c = document.createElement('canvas'); c.width = 4096; c.height = 1638; c.getContext('2d').drawImage(t.image, 0, 0, 4096, 1638); t = new T.CanvasTexture(c); }   // am Telefon Speicher sparen
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.flipY = false; t.minFilter = T.LinearMipmapLinearFilter; t.needsUpdate = true; terrU[key].value = t; texDone(); }, undefined, texDone); }
photo('fern.webp', 'tFar', [112, 112, 96]); photo('stadt.webp', 'tMid', [112, 112, 96]); photo('nah.webp', 'tNear', [112, 112, 96]); photo('stadt-wasser.webp', 'tWatM', [0, 0, 0]); photo('nah-wasser.webp', 'tWatN', [0, 0, 0]);
// Dunst, gleich für Boden und Gebäude
const HAZE_GLSL = `
uniform vec3 uFogC; uniform float uFogD; uniform vec3 uHor; uniform float uDark;
vec3 haze(vec3 c, float dist, float edge){ float fog = 1.0 - exp(-dist * uFogD * 1.5 * mix(0.3, 1.0, exp(-max(cameraPosition.y - 1200.0, 0.0) / 6000.0))); fog = max(fog, edge);
  return mix(c, mix(uFogC, uHor, smoothstep(9000.0, 34000.0, dist)), clamp(fog, 0.0, 1.0)); }`;
const terrMat = new T.ShaderMaterial({
  uniforms: terrU, toneMapped: false,
  vertexShader: 'varying vec3 vW;\nvoid main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform sampler2D tNear; uniform sampler2D tMid; uniform sampler2D tFar; uniform sampler2D tWatM; uniform sampler2D tWatN; uniform vec3 uSun; uniform vec3 uTop; uniform float uNT;
varying vec3 vW;
${HAZE_GLSL}
${NOISE_GLSL}
float inside(vec2 u, float e){ vec2 d = min(u, 1.0 - u); return smoothstep(0.0, e, min(d.x, d.y)); }
void main(){
  vec2 p = vW.xz; float dist = length(cameraPosition - vW), px = max(length(dFdx(p)), length(dFdy(p)));
  vec2 uF = (p + 32000.0) / 64000.0, uM = (p + vec2(7680.0, 3072.0)) / vec2(15360.0, 6144.0), uN = (p + vec2(900.0, 819.2)) / vec2(3276.8, 1638.4);
  float iM = inside(uM, 0.02), iN = inside(uN, 0.02);
  vec3 c = mix(mix(texture2D(tFar, uF).rgb, texture2D(tMid, uM).rgb, iM), texture2D(tNear, uN).rgb, iN);
  c *= 1.1;
  float wat = smoothstep(0.35, 0.65, mix(texture2D(tWatM, uM).r * iM, texture2D(tWatN, uN).r, iN));
  // von nahem: feine Struktur, damit das Bild nicht verschwimmt; Gras bekommt mehr davon
  float gr = smoothstep(0.02, 0.10, c.g - max(c.r, c.b)), nr = 1.0 - smoothstep(60.0, 900.0, dist);
  c *= 1.0 + nr * (1.0 - wat) * ((0.22 + 0.25 * gr) * (fb(p / 1.7) - 0.5) * (1.0 - smoothstep(0.4, 2.0, px)) + 0.22 * (fb(p / 14.0) - 0.5));
  c *= 1.0 + 0.10 * (vn(p / 90.0) - 0.5) * (1.0 - wat);
  // Vorfeld: Betonplatten
  if (p.y > 105.0 && p.y < 178.0 && p.x > -110.0 && p.x < 640.0) { vec2 g = abs(fract(p / 7.5) - 0.5); float a = px / 7.5; c *= 1.0 - 0.22 * (1.0 - gr) * (1.0 - smoothstep(0.02, 0.25, a)) * (1.0 - smoothstep(0.010, 0.014 + a, 0.5 - max(g.x, g.y))); }
  if (wat > 0.0) { vec3 E = normalize(cameraPosition - vW); float rp = 1.0 - smoothstep(1.5, 40.0, px);
    vec2 rn = (vec2(vn(p / 5.0 + uNT * 0.35), vn(p / 5.0 + 19.0 - uNT * 0.35)) - 0.5) * 0.16 * rp + (vec2(vn(p / 60.0), vn(p / 60.0 + 7.0)) - 0.5) * 0.05;
    vec3 Nw = normalize(vec3(rn.x, 1.0, rn.y)); float fr = 0.03 + 0.97 * pow(1.0 - max(dot(E, Nw), 0.0), 5.0); vec3 rf = reflect(-E, Nw);
    vec3 wc = mix(c * (0.9 + 0.2 * vn(p / 220.0)), mix(uHor, uTop, pow(clamp(rf.y, 0.0, 1.0), 0.5)), clamp(fr * 0.85 + 0.05, 0.0, 1.0));
    wc += vec3(1.0, 0.9, 0.7) * (pow(max(dot(rf, uSun), 0.0), 240.0) * 0.8 + pow(max(dot(rf, uSun), 0.0), 22.0) * 0.10) * (1.0 - uDark); c = mix(c, wc, wat); }
  c = mix(c, c * mix(vec3(0.20, 0.24, 0.38), vec3(0.75), wat * 0.6) + vec3(0.004, 0.006, 0.014), uDark);
  // nachts: Strassenlampen der Stadt
  if (uDark > 0.5) { vec2 lc = floor(p / 42.0); float pt = 1.0 - smoothstep(0.03, 0.10 + min(px / 60.0, 0.4), length(fract(p / 42.0) - 0.3 - 0.4 * vec2(h21(lc), h21(lc + 9.0)))); c += vec3(1.0, 0.70, 0.38) * (1.0 - wat) * (1.0 - gr * 0.8) * (step(0.45, h21(lc + 2.0)) * pt * 0.8 + 0.03) * step(178.0, max(abs(p.y), 178.0 * step(1.0, max(-260.0 - p.x, p.x - 1560.0)))); }
  float ed = 1.0 - smoothstep(0.0, 0.08, min(min(uF.x, uF.y), min(1.0 - uF.x, 1.0 - uF.y)));
  gl_FragColor = vec4(haze(c, dist, ed), 1.0);
}`,
});
{ const g = new T.PlaneGeometry(64000, 64000, 32, 32); g.rotateX(-Math.PI / 2); const m = new T.Mesh(g, terrMat); m.position.y = -0.08; m.frustumCulled = false; m.renderOrder = -5; world.add(m); }
