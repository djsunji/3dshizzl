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
  { vec3 q = vWp * 34.0; float e = 0.35, n0 = oN(q); vec3 g = vec3(oN(q + vec3(e,0,0)) - n0, oN(q + vec3(0,e,0)) - n0, oN(q + vec3(0,0,e)) - n0); normal = normalize(normal - (viewMatrix * vec4(g, 0.0)).xyz * ${(0.13 * (k || 1)).toFixed(2)}); }`);
/* Gefräste Schnittfläche: feine Schleifspuren */
const BRUSH = `
  { vec2 q = vWp.xy; float s = (q.x + q.y) * 0.7071, t = (q.x - q.y) * 0.7071; float b = oN(vec3(s * 46.0, t * 1.6, 3.0)) * 0.6 + oN(vec3(s * 110.0, t * 3.0, 7.0)) * 0.4; diffuseColor.rgb *= 0.95 + 0.1 * b; }`;
const CUTC = { color: lin('#b8332a'), roughness: 0.42, metalness: 0.12, side: T.DoubleSide, envMapIntensity: 0.9 };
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

/* ---------- Werkstatt: unscharfer Hintergrund, Boden mit Spiegelung ---------- */
const ROOM = (function () {
  const R0 = 190, H0 = 120, W = 2048, H = 256, g = group(scene), c = canvasTex(W, H), a = document.createElement('canvas'), b = document.createElement('canvas'), xa = a.getContext('2d'), xb = b.getContext('2d'); a.width = W; a.height = H;
  c.t.encoding = T.LinearEncoding; c.t.wrapS = T.RepeatWrapping; c.t.generateMipmaps = false; c.t.minFilter = T.LinearFilter; c.t.anisotropy = 1;
  // u: Lage rundum in Bildpunkten, v: Höhe über dem Boden 0 bis 1
  const draw = d => {
    const x = xa, r = (u, v, w, h, col) => { x.fillStyle = col; const k = W / 1536; for (const o of [0, W, -W]) x.fillRect(u * k + o, H * (1 - v - h), w * k, H * h); }, rnd = rng(31), pick = l => l[Math.floor(rnd() * l.length)];
    const gr = x.createLinearGradient(0, 0, 0, H); (d ? [[0, '#070d18'], [0.45, '#111c30'], [0.86, '#1b2942'], [1, '#141f34']] : [[0, '#f4f8fc'], [0.4, '#dde7f1'], [0.84, '#c3d0de'], [1, '#aebdcd']]).forEach(q => gr.addColorStop(q[0], q[1])); x.fillStyle = gr; x.fillRect(0, 0, W, H);
    r(0, 0, 1536, 0.16, d ? 'rgba(20,32,54,.9)' : 'rgba(152,170,190,.75)'); r(0, 0.16, 1536, 0.012, d ? '#2c4064' : '#eef3f8');
    for (let i = 0; i < 6; i++) { // sechs Felder: Fenster, dazwischen Regal, Werkzeugwand oder Schrank
      const u = i * 256 + 24; for (let k = 0; k < 2; k++) { const q = u + k * 62; r(q, 0.27, 52, 0.42, d ? '#24426e' : '#fbfdff'); for (let m = 1; m < 3; m++) r(q + m * 17.3, 0.27, 2, 0.42, d ? '#16263f' : '#b9c8d8'); r(q, 0.47, 52, 0.012, d ? '#16263f' : '#b9c8d8'); }
      r(u + 134, 0, 9, 0.8, d ? '#0d1728' : '#a5b5c6'); const s = u + 152, P = d ? ['#3a5078', '#4b3a35', '#2d4a5c', '#55627a'] : ['#6f8fb8', '#c98a6a', '#8fa9a0', '#e2c27a', '#93a4b8'];
      if (i % 3 === 0) { r(s, 0, 78, 0.42, d ? '#16233a' : '#9fb0c2'); for (let l = 0; l < 4; l++) { r(s, 0.02 + l * 0.1, 78, 0.012, d ? '#33496d' : '#6d7f93'); let w = s + 3; while (w < s + 70) { const e = 6 + rnd() * 12; r(w, 0.032 + l * 0.1, e, 0.03 + rnd() * 0.045, pick(P)); w += e + 2; } } }
      else if (i % 3 === 1) { r(s, 0.2, 78, 0.26, d ? '#22334f' : '#d8c3a4'); for (let k = 0; k < 11; k++) r(s + 5 + k * 6.6, 0.3 - rnd() * 0.06, 2.4, 0.08 + rnd() * 0.07, d ? '#5b6f92' : '#5e6f83'); r(s - 4, 0, 86, 0.13, d ? '#2c3f60' : '#7d90a5'); r(s - 6, 0.13, 90, 0.015, d ? '#4a5f86' : '#c99d6d'); }
      else { r(s + 6, 0, 56, 0.3, d ? '#2b456f' : '#8ba6c6'); for (let l = 0; l < 6; l++) r(s + 10, 0.03 + l * 0.045, 48, 0.006, d ? '#4d6a99' : '#dbe6f2'); }
    }
    for (let i = 0; i < 12; i++) r(i * 128 + 20, 0.86, 74, 0.022, d ? '#ffe3b4' : '#ffffff');
    // Unschärfe wie bei offener Blende: mehrfach verkleinern und wieder vergrössern (geht in jedem Browser)
    x.imageSmoothingEnabled = xb.imageSmoothingEnabled = true; x.imageSmoothingQuality = xb.imageSmoothingQuality = 'high'; for (const k of [2, 4, 5, 4, 3]) { b.width = Math.round(W / k); b.height = Math.round(H / k); xb.drawImage(a, 0, 0, b.width, b.height); x.drawImage(b, 0, 0, W, H); }
    c.g.drawImage(a, 0, 0); c.t.needsUpdate = true; U.uD.value = d ? 1 : 0;
  };
  const U = { uM: { value: c.t }, uD: { value: 0 }, uR: { value: R0 }, uH: { value: H0 }, uO: { value: V() } };
  const pr = [[R0, -0.1], [R0, H0], [R0 * 0.97, H0 * 1.06], [0, H0 * 1.1]], wall = new T.Mesh(new T.LatheGeometry(pr.map(p => new T.Vector2(...p)), 72), new T.ShaderMaterial({ uniforms: U, side: T.DoubleSide, depthWrite: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform sampler2D uM; uniform float uH; varying vec3 vP; float hs(vec2 p){ return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); } void main(){ float u = atan(vP.x, vP.z) / 6.2831853; vec3 c = texture2D(uM, vec2(u, clamp(vP.y / uH, .004, .99))).rgb; gl_FragColor = vec4(c + (hs(gl_FragCoord.xy) - .5) / 200., 1.); }' }));
  wall.renderOrder = -10; wall.frustumCulled = false; g.add(wall);
  // Boden: Gussbeton mit Fugen; Fenster und Lampen spiegeln sich weich darin
  const floor = new T.Mesh(new T.CircleGeometry(R0, 72), new T.ShaderMaterial({ uniforms: U, depthWrite: false, extensions: { derivatives: true },
    vertexShader: 'varying vec3 vP, vW; void main(){ vP = vec3(position.x, 0., -position.y); vW = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D uM; uniform float uD, uR, uH; varying vec3 vP, vW; ${NOISE}
    vec3 wl(vec3 p){ float a = atan(p.x, p.z) / 6.2831853; return texture2D(uM, vec2(a, clamp(p.y / uH, .004, .99))).rgb; }
    void main(){
      vec3 V0 = normalize(vW - cameraPosition), D = vec3(V0.x, -V0.y, V0.z); float r = length(vP.xz);
      float n = oN(vec3(vP.xz * .16, 1.)) * .5 + oN(vec3(vP.xz * .55, 4.)) * .3 + oN(vec3(vP.xz * 2.3, 9.)) * .2;
      vec3 c = mix(vec3(.70, .75, .81), vec3(.075, .115, .19), uD) * (.93 + .14 * n);
      vec2 q = abs(fract(vP.xz / 26. + .5) - .5) * 26., w = fwidth(vP.xz); vec2 j = smoothstep(.07 + w, vec2(.02), q); c *= 1. - .2 * max(j.x, j.y) * smoothstep(120., 40., r);
      c = mix(c, c * (uD > .5 ? 1.75 : 1.16), exp(-r * r / 1600.));
      // Strahl gespiegelt bis zur Wand
      vec2 d = D.xz; float A = max(dot(d, d), 1e-5), B = dot(vP.xz, d), C = r * r - uR * uR, t = (-B + sqrt(max(0., B * B - A * C))) / A; vec3 hp = vP + D * t; hp.y *= .9 + .2 * oN(vec3(vP.xz * .7, 2.));
      vec3 s = vec3(0.); float sp = .10; for (int i = 0; i < 5; i++) { float k = float(i) - 2.; vec3 o = hp; o.y = abs(o.y + k * 5.); o.xz += vec2(-d.y, d.x) * k * 4.; s += wl(o); } s /= 5.;
      float f = .10 + .62 * pow(1. - abs(V0.y), 4.); c = mix(c, s, f);
      c = mix(c, texture2D(uM, vec2(atan(vP.x, vP.z) / 6.2831853, .012)).rgb, smoothstep(uR * .72, uR * .995, r) * .8);
      gl_FragColor = vec4(c + (oH(vec3(gl_FragCoord.xy, 1.)) - .5) / 200., 1.);
    }` }));
  floor.rotation.x = -Math.PI / 2; floor.renderOrder = -9; g.add(floor); draw(false); themeHooks.push(draw);
  return { g, put(x, y, z) { g.position.set(x, y, z); } };
})();
/* Sockel für die Schnittmodelle: dunkler Lack mit Leiste aus Aluminium. y: Oberkante */
const PLINTH = new T.MeshPhysicalMaterial({ color: lin('#20262e'), roughness: 0.38, metalness: 0.1, clearcoat: 0.7, clearcoatRoughness: 0.25 });
function plinth(parent, x, y, z, w, d) { const g = group(parent, [x, y, z]), s = (W, D, h, m, py, b) => { const q = rgeo(W, D, h, 0.8, b); q.rotateX(Math.PI / 2); const o = new T.Mesh(q, m); shadow(o); add(g, o, [0, py, 0]); }; s(w, d, 1.0, PLINTH, -0.5, 0.12); s(w + 0.14, d + 0.14, 0.14, M.alu, -0.78, 0.04); s(w - 1.4, d - 1.4, 0.5, M.black, -1.2, 0); return g; }
/* Stütze auf dem Sockel mit Gabel */
function post(parent, x, y0, y1, z, r) { r = r || 0.22; add(parent, rev([[0, 0], [r * 3, 0], [r * 3, 0.12], [r * 1.5, 0.22], [r, 0.5], [r, y1 - y0 - 0.5], [r * 1.7, y1 - y0 - 0.12], [r * 1.7, y1 - y0], [0, y1 - y0]], M.steel, { seg: 28 }), [x, y0, z]); }
/* Edelstahl mit Anlassfarben: von a an über die Länge L gelb, violett, blau, dann blank; an den Nähten dunkle Schweissraupen */
const heatLook = (m, key, a, L, seams) => look(m, 'heat' + key, `
  { float t = clamp((vOp.y - ${a.toFixed(3)}) / ${L.toFixed(3)}, 0.0, 1.0) + (oN(vOp * 1.2) - 0.5) * 0.08; vec3 h = mix(vec3(0.42, 0.55, 0.95), vec3(0.78, 0.5, 0.85), smoothstep(0.1, 0.32, t)); h = mix(h, vec3(1.1, 0.82, 0.45), smoothstep(0.3, 0.55, t)); h = mix(h, vec3(1.0), smoothstep(0.55, 1.0, t)); diffuseColor.rgb *= h;
    float s = 1e3; ${seams.map(v => `s = min(s, abs(vOp.y - ${v.toFixed(3)}));`).join(' ')} float w = smoothstep(0.045, 0.03, s); diffuseColor.rgb *= 1.0 - 0.45 * w * (0.6 + 0.4 * sin(atan(vOp.x, vOp.z) * 90.0)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.0, 0.82, 0.6), smoothstep(0.22, 0.05, s) * 0.6); }`, '');
const STAND = mStd('#59626d', { metalness: 0.85, roughness: 0.35 }), BOARD = castLook(mStd('#4a586b', { metalness: 0.25, roughness: 0.62 }), 0.3);
/* Ständer: Stab mit Teller und Fuss. y0 Bank, y1 Unterkante des Bauteils */
function stand(parent, x, y0, y1, z) { const g = group(parent, [x, 0, z === undefined ? -0.42 : z]); fullRev(g, [[0, 0], [0.62, 0], [0.62, 0.07], [0.56, 0.12], [0.16, 0.14], [0.11, 0.26], [0.11, y1 - y0 - 0.1], [0.3, y1 - y0 - 0.04], [0.3, y1 - y0 + 0.03], [0, y1 - y0 + 0.03]], STAND, [0, y0], 90, { crease: 25 }); return g; }
/* Schautafel wie am Schulungsstand, mit Schrauben in den Ecken */
function board(parent, x0, y0, x1, y1, z) { const w = x1 - x0, h = y1 - y0, g = group(parent, [(x0 + x1) / 2, (y0 + y1) / 2, z]); const m = mesh(rgeo(w, h, 0.3, 0.5, 0.06), BOARD, g); m.receiveShadow = true; m.castShadow = true; const p = []; for (const a of [-1, 1]) for (const b of [-1, 1]) p.push([a * (w / 2 - 0.55), b * (h / 2 - 0.55), 0.2]); bolts(g, p, [0, 0, 1], 0.2, 0.14, MATS.bolt); return g; }
