// Oberflächen: Flüssigkeit mit Tiefe, gefräste Schnittflächen mit Fase und Kante, Gusshaut, Werkbank, Ständer und Schautafel.
const UT = { value: 0 };
const NOISE = `
float oH(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float oN(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(oH(i), oH(i + vec3(1,0,0)), f.x), mix(oH(i + vec3(0,1,0)), oH(i + vec3(1,1,0)), f.x), f.y), mix(mix(oH(i + vec3(0,0,1)), oH(i + vec3(1,0,1)), f.x), mix(oH(i + vec3(0,1,1)), oH(i + vec3(1,1,1)), f.x), f.y), f.z); }
`;
const VHEAD = 'attribute vec2 aU; varying vec2 vU; varying vec3 vAx; varying vec3 vAy; varying vec3 vOp; varying vec3 vWp;\n';
const VBODY = '#include <begin_vertex>\n vU = aU; vAx = normalize(normalMatrix * vec3(1.0, 0.0, 0.0)); vAy = normalize(normalMatrix * vec3(0.0, 1.0, 0.0)); vOp = position; vWp = (modelMatrix * vec4(position, 1.0)).xyz;';
const FHEAD = 'varying vec2 vU; varying vec3 vAx; varying vec3 vAy; varying vec3 vOp; varying vec3 vWp; uniform float uT;\n' + NOISE;
function look(m, key, col, nor, extra, head) {
  m.onBeforeCompile = s => {
    s.uniforms.uT = UT; Object.assign(s.uniforms, extra || {});
    s.vertexShader = VHEAD + s.vertexShader.replace('#include <begin_vertex>', VBODY);
    s.fragmentShader = FHEAD + (head || '') + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + col).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + nor);
  };
  m.customProgramCacheKey = () => key; return m;
}
/* Flüssigkeit: Auf der Schnittfläche rechnet der Shader den halbrunden Kanal nach (aU.x = Lage quer, −1 bis 1). So wirkt der Ölraum tief und nicht flach */
const oilLook = m => look(m, 'oil', `
  if (vU.y > 0.5) {
    float ou = clamp(abs(vU.x), 0.0, 1.0), od = sqrt(1.0 - ou * ou);
    float oc = oN(vec3(vWp.xy * 2.6, uT * 0.35)) * 0.6 + oN(vec3(vWp.xy * 6.0 + 9.0, uT * 0.5)) * 0.4;
    diffuseColor.rgb *= mix(0.62, 1.12, od) * (0.86 + 0.28 * oc);
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * diffuseColor.rgb * 1.6, 0.35 * od);
    diffuseColor.rgb *= mix(0.4, 1.0, smoothstep(1.0, 0.84, ou));
  }`, `
  if (vU.y > 0.5) { float ou = clamp(vU.x, -1.0, 1.0); normal = normalize(mix(normal, normalize(-vAx * ou + normal * max(sqrt(1.0 - ou * ou), 0.22)), 0.72)); }`);
/* Gusshaut: feines Korn */
const castLook = (m, k) => look(m, 'cast' + (k || 1), '', `
  { vec3 q = vWp * 34.0; float e = 0.35, n0 = oN(q); vec3 g = vec3(oN(q + vec3(e,0,0)) - n0, oN(q + vec3(0,e,0)) - n0, oN(q + vec3(0,0,e)) - n0); normal = normalize(normal - (viewMatrix * vec4(g, 0.0)).xyz * ${(0.24 * (k || 1)).toFixed(2)}); }`);
/* Gefräste Schnittfläche: feine Schleifspuren */
const BRUSH = `
  { vec2 q = vWp.xy; float s = (q.x + q.y) * 0.7071, t = (q.x - q.y) * 0.7071; float b = oN(vec3(s * 46.0, t * 1.6, 3.0)) * 0.6 + oN(vec3(s * 110.0, t * 3.0, 7.0)) * 0.4; diffuseColor.rgb *= 0.9 + 0.2 * b; }`;
const CUTC = { color: lin('#c3b79f'), roughness: 0.44, metalness: 0.5, side: T.DoubleSide, envMapIntensity: 0.9 };
CUT2.setValues(CUTC); look(CUT2, 'cut', BRUSH, '');
/* Schnittfläche eines Gehäuses: Abstand zur Kante als Textur, daraus scharfe Ränder, Fase und dunkle Kante */
function sdfCut(tex, lo, size) {
  const m = new T.MeshStandardMaterial(CUTC);
  return look(m, 'cutS', `
  vec2 sq = (vOp.xy - uL) / uZ; float sd = (texture2D(uS, sq).r - 0.5) * 0.5; if (sd > 0.0) discard;` + BRUSH + `
  { float w = max(fwidth(vOp.x), fwidth(vOp.y)); diffuseColor.rgb *= mix(0.22, 1.0, smoothstep(0.4 * w, 2.2 * w, -sd)); diffuseColor.rgb *= mix(0.86, 1.0, smoothstep(0.0, 0.16, -sd)); }`, `
  { vec2 h = vec2(0.045) / uZ; vec2 g = vec2(texture2D(uS, sq + vec2(h.x, 0.0)).r - texture2D(uS, sq - vec2(h.x, 0.0)).r, texture2D(uS, sq + vec2(0.0, h.y)).r - texture2D(uS, sq - vec2(0.0, h.y)).r); float l = length(g); if (l > 0.001) { g /= l; normal = normalize(normal + (vAx * g.x + vAy * g.y) * 0.85 * (1.0 - smoothstep(0.02, 0.06, -sd))); } }`,
  { uS: { value: tex }, uL: { value: new T.Vector2(lo[0], lo[1]) }, uZ: { value: new T.Vector2(size[0], size[1]) } }, 'uniform sampler2D uS; uniform vec2 uL, uZ;\n');
}
function sdfCap(f, lo, hi, q) {
  const nx = Math.ceil((hi[0] - lo[0]) / q) + 1, ny = Math.ceil((hi[1] - lo[1]) / q) + 1, d = new Uint8Array(nx * ny * 4);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const v = Math.round(clamp(f(lo[0] + i * q, lo[1] + j * q, 0) * 2 + 0.5, 0, 1) * 255), k = (j * nx + i) * 4; d[k] = d[k + 1] = d[k + 2] = v; d[k + 3] = 255; }
  const t = new T.DataTexture(d, nx, ny); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true;
  // Die Mitte des ersten Bildpunkts liegt auf lo
  const w = (nx - 1) * q, h = (ny - 1) * q, m = new T.Mesh(new T.PlaneGeometry(w, h), sdfCut(t, [lo[0] - q / 2, lo[1] - q / 2], [nx * q, ny * q])); m.geometry.translate(lo[0] + w / 2, lo[1] + h / 2, 0); m.receiveShadow = true; return m;
}
const HOUSE = castLook(mStd('#4d6078', { metalness: 0.55, roughness: 0.46 }));
const EDGE = new T.LineBasicMaterial({ color: 0x1b2230, transparent: true, opacity: 0.6 });

/* ---------- Werkbank, Ständer, Schautafel ---------- */
const BENCH = (function () {
  const c = canvasTex(1024, 1024), draw = d => {
    const x = c.g; x.clearRect(0, 0, 1024, 1024); const g = x.createRadialGradient(512, 512, 20, 512, 512, 505); const rgb = d ? '70,92,128' : '178,194,214'; g.addColorStop(0, `rgba(${rgb},.62)`); g.addColorStop(0.5, `rgba(${rgb},.34)`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024);
    x.globalCompositeOperation = 'source-atop'; x.strokeStyle = d ? 'rgba(160,190,235,.13)' : 'rgba(235,244,255,.2)'; x.lineWidth = 1.5; for (let i = 0; i <= 32; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, 1024); x.moveTo(0, i * 32); x.lineTo(1024, i * 32); x.stroke(); } x.globalCompositeOperation = 'source-over'; c.t.needsUpdate = true;
  }; draw(false); themeHooks.push(draw);
  const m = new T.Mesh(new T.PlaneGeometry(44, 44), new T.MeshBasicMaterial({ map: c.t, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = -3; scene.add(m); return m;
})();
const STAND = mStd('#59626d', { metalness: 0.85, roughness: 0.35 }), BOARD = castLook(mStd('#4a586b', { metalness: 0.25, roughness: 0.62 }), 0.3);
/* Ständer: Stab mit Teller und Fuss. y0 Bank, y1 Unterkante des Bauteils */
function stand(parent, x, y0, y1, z) { const g = group(parent, [x, 0, z === undefined ? -0.42 : z]); fullRev(g, [[0, 0], [0.62, 0], [0.62, 0.07], [0.56, 0.12], [0.16, 0.14], [0.11, 0.26], [0.11, y1 - y0 - 0.1], [0.3, y1 - y0 - 0.04], [0.3, y1 - y0 + 0.03], [0, y1 - y0 + 0.03]], STAND, [0, y0], 90, { crease: 25 }); return g; }
/* Schautafel wie am Schulungsstand, mit Schrauben in den Ecken */
function board(parent, x0, y0, x1, y1, z) { const w = x1 - x0, h = y1 - y0, g = group(parent, [(x0 + x1) / 2, (y0 + y1) / 2, z]); const m = mesh(rgeo(w, h, 0.3, 0.5, 0.06), BOARD, g); m.receiveShadow = true; m.castShadow = true; const p = []; for (const a of [-1, 1]) for (const b of [-1, 1]) p.push([a * (w / 2 - 0.55), b * (h / 2 - 0.55), 0.2]); bolts(g, p, [0, 0, 1], 0.2, 0.14, MATS.bolt); return g; }
