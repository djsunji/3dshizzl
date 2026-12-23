// Der Pazifik als Block, am Äquator aufgeschnitten: Oberfläche mit gemessener Temperatur, Schnitt durch die obersten 320 m, Wolken als
// Volumen aus Regen und Bewölkung, Passat, Walker-Zirkulation und Thermokline. Blick von Süden, Osten ist rechts.
const LO0 = 108, LO1 = 288, LAM = 30, AK = 2.5, DK = 0.125, DMAX = 320, HSC = 8;
const PAC = group(scene), bx = lon => lon - 198, bz = lat => -lat, by = km => km * AK;
// Meereshöhe, 8 Einheiten je Meter: im Bild rund 100 000-fach überhöht
const lift = (lon, o) => (NK.height(clamp(lon, 122, 279), o) - 0.5) * HSC, seaY = (lon, m, o) => lift(lon, o) * (1 - m / DMAX) - m * DK;
let bxNow = null; const bo = () => bxNow || (bxNow = now());

/* ---------- Oberfläche ---------- */
const sfC = canvasTex(181, 31), sfI = sfC.g.createImageData(181, 31); sfC.t.generateMipmaps = false; sfC.t.minFilter = T.LinearFilter;
const sfU = { tDay: earthU.tDay, tWater: earthU.tWater, tSst: { value: sfC.t }, uT: { value: 0 }, uSun: { value: V(-0.35, 0.8, 0.5).normalize() }, uK: { value: 1 } };
const SFN = [90, 15], sfG = new T.PlaneGeometry(LO1 - LO0, LAM, ...SFN); sfG.rotateX(-Math.PI / 2); sfG.translate(0, 0, -LAM / 2);
const SURF = new T.Mesh(sfG, new T.ShaderMaterial({ uniforms: sfU,
  vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform sampler2D tDay; uniform sampler2D tWater; uniform sampler2D tSst; uniform float uT; uniform vec3 uSun; uniform float uK; varying vec3 vW;
float h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
void main(){
  float lon = vW.x + 198.0, lat = -vW.z; vec2 uv = vec2(fract((lon + 180.0) / 360.0), lat / 180.0 + 0.5);
  vec3 land = pow(texture2D(tDay, uv).rgb, vec3(0.8)) * 1.35; float w = smoothstep(0.35, 0.65, texture2D(tWater, uv).r);
  vec3 c = texture2D(tSst, vec2((vW.x + 90.5) / 181.0, (lat + 0.5) / 31.0)).rgb;
  // feine Dünung, nach Westen laufend
  vec2 q = vec2(vW.x * 1.6 + uT * 0.55, vW.z * 2.6); float a = n2(q) + 0.5 * n2(q * 2.3 + 4.0), b = n2(q + vec2(0.35, 0.0)) + 0.5 * n2((q + vec2(0.35, 0.0)) * 2.3 + 4.0), d = n2(q + vec2(0.0, 0.35)) + 0.5 * n2((q + vec2(0.0, 0.35)) * 2.3 + 4.0);
  vec3 N = normalize(vec3((a - b) * 0.36, 1.0, (a - d) * 0.36)), Vw = normalize(cameraPosition - vW), H = normalize(uSun + Vw);
  vec3 sea = c * (0.80 + 0.26 * dot(N, uSun)) + vec3(1.0, 0.97, 0.9) * pow(max(dot(N, H), 0.0), 90.0) * 0.30 + vec3(0.55, 0.72, 0.95) * pow(1.0 - max(dot(N, Vw), 0.0), 4.0) * 0.22;
  gl_FragColor = vec4(mix(land, sea, w), 1.0);
}` })); SURF.renderOrder = 1; PAC.add(SURF);

/* ---------- Schnitt durch das Meer ---------- */
const TRAMP = [[8, hx('#141a52', 1)], [11, hx('#1f3a94', 1)], [14, hx('#2a5fc4', 1)], [17, hx('#2f8ed8', 1)], [20, hx('#5cc6c4', 1)], [23, hx('#b7dd7c', 1)], [26, hx('#f6c945', 1)], [28, hx('#f28a2e', 1)], [30, hx('#d63a1e', 1)]];
const DRAMP = [[-6, hx('#1a2f9c', 1)], [-3, hx('#2f74e0', 1)], [-1, hx('#8fc0ee', 1)], [0, hx('#eef3f8', 1)], [1, hx('#fbc890', 1)], [3, hx('#f07a22', 1)], [6, hx('#c2261c', 1)], [10, hx('#7c0f3a', 1)]];
const seC = canvasTex(324, 108), seI = seC.g.createImageData(324, 108); seC.t.generateMipmaps = false; seC.t.minFilter = T.LinearFilter;
const SX0 = 118, SX1 = 280, SN = [54, 12], secG = new T.PlaneGeometry(1, 1, ...SN), SEC = new T.Mesh(secG, new T.MeshBasicMaterial({ map: seC.t })); SEC.renderOrder = 1; PAC.add(SEC);
const SECB = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: '#141a52', side: T.BackSide })); SECB.position.set(0, -DMAX * DK / 2, -LAM); SECB.scale.set(180, DMAX * DK + 4, 1); PAC.add(SECB);
// Land an beiden Enden: Borneo und Sulawesi im Westen, Ecuador im Osten
const landM = (() => { const { c, g, t } = canvasTex(256, 256); g.fillStyle = '#6d543c'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 26; i++) { g.fillStyle = ['#5b4531', '#7d624a', '#64503b', '#8a6e52'][i % 4]; g.globalAlpha = 0.5; g.beginPath(); const y = i * 10; g.moveTo(0, y); for (let x = 0; x <= 256; x += 16) g.lineTo(x, y + 4 * Math.sin(x / 40 + i)); g.lineTo(256, y + 6); g.lineTo(0, y + 6); g.fill(); } g.globalAlpha = 1; for (let i = 0; i < 900; i++) { g.fillStyle = srnd() < 0.5 ? 'rgba(0,0,0,.12)' : 'rgba(255,240,215,.1)'; g.fillRect(srnd() * 256, srnd() * 256, 2, 2); } return new T.MeshStandardMaterial({ map: t, roughness: 1, metalness: 0, side: T.DoubleSide, envMapIntensity: 0.4 }); })();
const LW = new T.Mesh(new T.BufferGeometry(), landM), LE = new T.Mesh(new T.BufferGeometry(), landM); PAC.add(LW, LE);
function landGeo(x0, xTop, xBot, edge, y0) {   // Querschnitt in der Ebene z = 0 und die Seite
  const s = new T.Shape(); s.moveTo(x0, -DMAX * DK); s.lineTo(xBot, -DMAX * DK); s.quadraticCurveTo((xTop + xBot) / 2 + (xTop - xBot) * 0.3, -DMAX * DK * 0.42, xTop, y0); s.lineTo(edge, y0 + 0.5); s.lineTo(x0, y0 + 0.5); s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: LAM - 0.1, bevelEnabled: false, curveSegments: 12 }); g.translate(0, 0, -LAM + 0.12); const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 14 + p.getZ(i) / 14, p.getY(i) / 14); return g;
}
const FLOOR = mesh(new T.BoxGeometry(184, 1.4, LAM + 4), mStd('#26334a', { roughness: 0.8 }), PAC, [0, -DMAX * DK - 0.7, -LAM / 2]);

/* ---------- Linien ---------- */
const D20 = tubes(4.2), D20B = tubes(2.2), SEAL = tubes(2.4), PW = flowTubes(3.4, 0.5), WALK = flowTubes(4.4, 0.36), NBOX = tubes(3), EQL = tubes(1.4); [D20, D20B, SEAL, PW, WALK, NBOX, EQL].forEach((m, i) => { m.renderOrder = [21, 20, 20, 8, 22, 9, 7][i]; PAC.add(m); });
D20.material.depthTest = D20B.material.depthTest = SEAL.material.depthTest = false; PW.material.uniforms.uB.value = 0.4; WALK.material.uniforms.uB.value = 0.55;
const WHEAD = group(PAC), whG = new T.ConeGeometry(1.15, 3.2, 14), whM = { n: new T.MeshBasicMaterial({ color: '#ffd45a', transparent: true, depthWrite: false }), r: new T.MeshBasicMaterial({ color: '#ff6fae', transparent: true, depthWrite: false }) };
const TRA = [145, 172, 199, 226, 253].map(lon => { const a = arrow('#ffffff', 0.75); PAC.add(a); a.traverse(c => { c.renderOrder = 24; }); return { a, lon }; });
const UPW = [262, 270].map(lon => { const a = arrow('#7fe3ff', 0.7); PAC.add(a); a.traverse(c => { c.renderOrder = 24; if (c.material) c.material.depthTest = false; }); return { a, lon }; });

/* ---------- Wolken: Volumen über dem Block ---------- */
const BH = by(17.4), bcC = new T.DataTexture(new Uint8Array(91 * 16 * 4), 91, 16, T.RGBAFormat); bcC.magFilter = bcC.minFilter = T.LinearFilter;
const bcRT = new T.WebGLRenderTarget(4, 4, rtOpt), bcU = { tF: { value: bcC }, tN: { value: nz3 }, uInv: { value: new T.Matrix4() }, uCam: { value: V(0, 0, 0) }, uSun: { value: V(-0.42, 0.78, 0.46).normalize() }, uT: { value: 0 }, uN: { value: COARSE ? 44 : 72 } };
const bcMat = HI3D ? new T.ShaderMaterial({ uniforms: bcU, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: NOISE_GL + `
uniform sampler2D tF; uniform mat4 uInv; uniform vec3 uCam; uniform vec3 uSun; uniform float uT; uniform int uN; varying vec2 vP;
const vec3 B0 = vec3(-90.0, 0.6, -30.0), B1 = vec3(90.0, ${BH.toFixed(1)}, -0.2); const float H = ${BH.toFixed(1)};
// tF: r = Schauerwolken und Cb (aus dem Regen), g = flache Bewölkung, b = Obergrenze der Cb
float dens(vec3 p, out float rain){
  rain = 0.0; if (p.x < B0.x || p.x > B1.x || p.z < B0.z || p.z > B1.z) return 0.0;
  vec4 f = textureLod(tF, vec2((p.x + 91.0) / 182.0, (-p.z + 1.0) / 32.0), 0.0); float h = p.y / H, edge = smoothstep(0.0, 2.0, p.x - B0.x) * smoothstep(0.0, 2.0, B1.x - p.x) * smoothstep(0.0, 1.0, p.z - B0.z) * smoothstep(0.0, 0.7, B1.z - p.z);
  vec2 g = p.xz + vec2(uT * 0.05, 0.0);
  // Schauergebiete: das Rauschen verschiebt die Grundfläche mit der Höhe, damit die Türme quellen statt glatte Wände zu haben.
  // Mitte hoch, Rand niedriger; darüber ein flacher, breiter Amboss
  float fine = n3(p * vec3(0.040, 0.052, 0.040) + vec3(uT * 0.003, -uT * 0.002, 0.0)) * 0.46 + n3(p * 0.11 + 0.4) * 0.33 + n3(p * 0.31 + 0.2) * 0.21;
  vec2 q = g + vec2(n3(p * vec3(0.021, 0.030, 0.021) + 0.6) - 0.5, n3(p * vec3(0.021, 0.030, 0.021) + 0.1) - 0.5) * 10.0;
  float n = n3(vec3(q.x * 0.0095, uT * 0.0011, q.y * 0.013) + 0.13) * 0.58 + n3(vec3(q.x * 0.027, 0.3 + uT * 0.0018, q.y * 0.031)) * 0.42, th = 0.83 - 0.58 * f.r, wet = smoothstep(0.08, 0.34, f.r) * smoothstep(0.0, 4.5, B1.z - p.z) * smoothstep(0.0, 3.0, p.z - B0.z);
  float area = clamp((n - th) / 0.30, 0.0, 1.0) * wet, u = h / f.b, base = 0.04;
  float tw = clamp((area * 1.95 - 0.08 - 0.78 * u * u - (1.0 - fine) * 0.60) * 4.0, 0.0, 1.0) * smoothstep(base, base + 0.02, h) * (1.0 - smoothstep(0.92, 1.0, u));
  float am = smoothstep(th + 0.02, th + 0.16, n) * wet * smoothstep(0.30, 0.6, f.r) * smoothstep(0.78, 0.87, u) * (1.0 - smoothstep(0.93, 1.0, u)); tw = max(tw, clamp(am * 1.4 - (1.0 - fine) * 0.85, 0.0, 1.0) * 0.7);
  float cell = smoothstep(0.1, 0.5, area), mid = n;
  // flache Wolken unter der Passatinversion
  float lc = smoothstep(0.92 - 0.62 * f.g, 1.12 - 0.62 * f.g, n3(vec3(g.x * 0.045, 0.7, g.y * 0.06)) * 0.7 + fine * 0.42), lt = 0.115 + 0.02 * mid, lo = clamp((lc - (1.0 - fine) * 0.55) * 2.0, 0.0, 1.0) * smoothstep(0.05, 0.065, h) * (1.0 - smoothstep(lt - 0.03, lt, h));
  rain = cell * smoothstep(0.25, 0.8, f.r) * smoothstep(0.42, 0.75, n3(vec3(p.x * 0.33, p.y * 0.012 + uT * 0.05, p.z * 0.33))) * (1.0 - smoothstep(base, base + 0.03, h)) * edge;
  return max(tw, lo * 0.8) * edge;
}
void main(){
  vec4 f = uInv * vec4(vP, 1.0, 1.0); vec3 rd = normalize(f.xyz / f.w - uCam), ro = uCam, iv = 1.0 / rd, a = (B0 - ro) * iv, b = (B1 - ro) * iv, mn = min(a, b), mx = max(a, b); float t0 = max(max(mn.x, mn.y), max(mn.z, 0.0)), t1 = min(mx.x, min(mx.y, mx.z)); if (t1 <= t0) { gl_FragColor = vec4(0.0); return; }
  float dt = clamp((t1 - t0) / float(uN), 0.35, 1.6), t = t0 + dt * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), Tr = 1.0, r, r2; vec3 col = vec3(0.0);
  for (int i = 0; i < 110; i++) {
    if (t > t1 || Tr < 0.03) break; vec3 p = ro + rd * t; float d = dens(p, r);
    if (d > 0.006) { float s1 = dens(p + uSun * 1.3, r2), s2 = dens(p + uSun * 4.2, r2), s3 = dens(p + vec3(0.0, 5.5, 0.0), r2), sh = exp(-(s1 * 1.1 + s2 * 1.7 + s3 * 1.0) * 0.85), h = p.y / H;
      vec3 c = mix(vec3(0.36, 0.43, 0.56), vec3(1.0, 0.985, 0.96), clamp(-0.02 + 1.0 * sh + 0.14 * h, 0.0, 1.0)); float al = 1.0 - exp(-d * dt * 1.25); col += Tr * al * c; Tr *= 1.0 - al; }
    if (r > 0.02) { float al = 1.0 - exp(-r * dt * 0.16); col += Tr * al * vec3(0.44, 0.55, 0.70); Tr *= 1.0 - al; }
    t += dt * (d > 0.006 || r > 0.02 ? 1.0 : 1.5);
  }
  gl_FragColor = vec4(col, 1.0 - Tr);
}` }) : null;
const bcScene = new T.Scene(); if (bcMat) { const m = new T.Mesh(quadG, bcMat); m.frustumCulled = false; bcScene.add(m); }
const bcQuad = new T.Mesh(quadG, clQuad.material.clone()); bcQuad.material.uniforms.tC.value = bcRT.texture; bcQuad.material.uniforms.uD.value = new T.Vector2(); bcQuad.frustumCulled = false; bcQuad.renderOrder = 12; PAC.add(bcQuad);
let bcKey = '';
function drawBoxClouds() {
  const on = HI3D && S.clouds && inBox(); bcQuad.visible = on; if (!on) return; const w = Math.max(2, Math.round(cv.width * (COARSE ? 0.42 : 0.55))), h = Math.max(2, Math.round(cv.height * (COARSE ? 0.42 : 0.55))), rt0 = renderer.getRenderTarget();
  if (bcRT.width !== w || bcRT.height !== h) { bcRT.setSize(w, h); bcQuad.material.uniforms.uD.value.set(0.5 / w, 0.5 / h); bcKey = ''; }
  camera.updateMatrixWorld(); _pv.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); const key = _pv.elements.map(x => x.toFixed(4)).join() + bcU.uT.value.toFixed(1) + pacKey; if (key === bcKey) return; bcKey = key;
  bcU.uInv.value.copy(_pv).invert(); bcU.uCam.value.copy(camera.position); renderer.setRenderTarget(bcRT); renderer.render(bcScene, orthoC); renderer.setRenderTarget(rt0);
}

/* ---------- Himmel hinter dem Block ---------- */
const boxSky = (() => { const q = canvasTex(4, 256), g = q.g.createLinearGradient(0, 0, 0, 256); [[0, '#12305a'], [0.38, '#3f78ad'], [0.52, '#5f97c6'], [0.62, '#2c5580'], [1, '#0b1a30']].forEach(([a, c]) => g.addColorStop(a, c)); q.g.fillStyle = g; q.g.fillRect(0, 0, 4, 256); return q.t; })();

/* ---------- Neu aufbauen ---------- */
let pacKey = '', landOk = '';
const box0 = { src: 'enso', p: 0, s: 'djf' };
function updPac() {
  PAC.visible = inBox(); GLOBE.visible = skyG.visible = !PAC.visible; scene.background = PAC.visible ? boxSky : null; if (!PAC.visible) return; bxNow = now(); const o = bxNow, key = [o.src, S.mode === 'ev' ? S.m.toFixed(1) : S.p.toFixed(2), S.sec, S.col].join();
  WALK.visible = WHEAD.visible = S.walk; PW.visible = S.wind; TRA.forEach(t => { t.a.visible = S.wind && t.on !== false; }); UPW.forEach(t => { t.a.visible = S.wind; }); NBOX.visible = S.box; D20B.visible = S.base; if (key === pacKey) return; pacKey = key;
  // Oberfläche: Temperatur oder Abweichung
  const an = S.sec === 'anom', R = LUT[an ? 'sstA' : 'sst'], q = 255 / (R.b - R.a), D = sfI.data, W0 = an ? [226, 234, 242] : null;
  for (let y = 0; y < 31; y++) for (let x = 0; x < 181; x++) { const v = an ? NK.pacA('sst', LO0 + x, 30 - y, o) : NK.pac('sst', LO0 + x, 30 - y, o), c = R.L[clamp(Math.round((v - R.a) * q), 0, 255)], i = (y * 181 + x) * 4, a = an ? c[3] / 255 : 1; for (let k = 0; k < 3; k++) D[i + k] = an ? W0[k] + (c[k] - W0[k]) * a : c[k]; D[i + 3] = 255; }
  sfC.g.putImageData(sfI, 0, 0); sfC.t.needsUpdate = true;
  const li = []; for (let x = LO0; x <= LO1; x++) li.push(lift(x, o)); const P = sfG.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, li[clamp(Math.round(P.getX(i) + 90), 0, 180)]); P.needsUpdate = true;
  // Schnitt
  const F = an ? NK.seaA(o) : NK.sea(o), G = an ? DRAMP : TRAMP, E = seI.data; for (let y = 0; y < 108; y++) for (let x = 0; x < 324; x++) { const c = ramp(G, NK.seaAt(F, SX0 + x / 323 * (SX1 - SX0), (y + 0.5) / 108 * DMAX)), i = (y * 324 + x) * 4; E[i] = c[0]; E[i + 1] = c[1]; E[i + 2] = c[2]; E[i + 3] = 255; } seC.g.putImageData(seI, 0, 0); seC.t.needsUpdate = true;
  const Q = secG.attributes.position, uv = secG.attributes.uv; for (let i = 0; i < Q.count; i++) { const lon = lerp(SX0, SX1, uv.getX(i)), m = DMAX * (1 - uv.getY(i)); Q.setXYZ(i, bx(lon), seaY(lon, m, o), 0); } Q.needsUpdate = true; secG.computeBoundingSphere();
  { const a = lift(120, o), b = lift(279, o), k = a.toFixed(1) + b.toFixed(1); if (k !== landOk) { landOk = k; LW.geometry.dispose(); LE.geometry.dispose(); LW.geometry = landGeo(-90, bx(119.6), bx(127), bx(118.5), a); LE.geometry = landGeo(90, bx(279.6), bx(271), bx(280.6), b); } }
  // Thermokline (20 °C), dazu gestrichelt die mittlere Lage; Meeresspiegel
  const iso = L => { const p = []; for (let lon = 122; lon <= 279; lon += 1.5) p.push(V(bx(lon), seaY(lon, (NK.d20(lon - 1.5, L) + 2 * NK.d20(lon, L) + NK.d20(lon + 1.5, L)) / 4, o), 0.3)); return p; };
  D20.geometry = tubeGeo([{ p: iso(o), c: '#ffffff' }], D20.geometry); D20B.geometry = tubeGeo([{ p: iso(box0), c: '#10203a', dash: 46 }], D20B.geometry);
  SEAL.geometry = tubeGeo([{ p: [...Array(80)].map((_, i) => V(bx(120 + i * 2), li[12 + i * 2] + 0.1, 0.2)), c: '#d7f1ff', a: 0.9 }], SEAL.geometry);
  NBOX.geometry = tubeGeo([{ p: [[190, 0.1], [190, 5], [215, 5], [240, 5], [240, 0.1], [215, 0.1]].flatMap(([a, b], i, L) => { const n = L[(i + 1) % L.length]; return [0, 0.25, 0.5, 0.75].map(u => { const lo = lerp(a, n[0], u); return V(bx(lo), li[Math.round(lo - LO0)] + 0.4, bz(lerp(b, n[1], u))); }); }), c: '#ffffff', closed: true }], NBOX.geometry);
  // Wind über dem Wasser
  const w = (lo, la) => ({ u: NK.pac('u', lo, la, o), v: NK.pac('v', lo, la, o) }), L = []; for (let i = 0; i < 150; i++) { let lo = 118 + (i * 0.618034 % 1) * 160, la = 1.5 + (i * 0.7548777 % 1) * 27; const c0 = w(lo, la), s = Math.hypot(c0.u, c0.v); if (s < 1.2) continue; const p = [], y = x => li[clamp(Math.round(x - LO0), 0, 180)] + 1.3; for (let k = 0; k < 10; k++) { if (lo < 110 || lo > 286 || la < 0.4 || la > 29.5) break; p.push(V(bx(lo), y(lo), bz(la))); const c = w(lo, la); lo += c.u * 0.22; la += c.v * 0.22; } if (p.length < 4) continue; L.push({ p, c: c0.u > 0.6 ? '#ff8cc0' : '#ffffff', a: 0.04, a1: clamp(0.3 + s / 9, 0.4, 1), al: p.map((_, k) => k / p.length * 0.9 + (i * 0.37) % 1) }); } PW.geometry = tubeGeo(L, PW.geometry);
  TRA.forEach(t => { const u = (NK.pac('u', t.lon - 4, 0, o) + NK.pac('u', t.lon, 0, o) + NK.pac('u', t.lon + 4, 0, o)) / 3, l = clamp(Math.abs(u) * 2.6, 0, 22); t.on = l > 1.6; t.u = u; t.a.set(V(bx(t.lon) - Math.sign(u) * l / 2, li[t.lon - LO0] + 2.6, 1.6), V(Math.sign(u), 0, 0), Math.max(l, 0.1)); t.a.userData.col(u > 0 ? '#ff6fae' : '#ffffff'); t.a.visible = S.wind && t.on; });
  // Aufquellen: stärker, wenn der Ostwind stark und die Thermokline flach ist
  UPW.forEach(t => { const z = NK.d20(t.lon, o), e = clamp(-NK.pac('u', 245, 0, o) / 6, 0.15, 1.2) * clamp(1.5 - z / 80, 0.12, 1.2), l = 3 + 11 * e; t.e = e; const y1 = li[t.lon - LO0] - 1.2; t.a.set(V(bx(t.lon), y1 - l, 1), V(0, 1, 0), l); });
  // Walker-Zirkulation: Linien gleicher Stromfunktion
  { const Y = NK.psi(o), W1 = 91, G1 = new Float32Array(W1 * NK.PZ), T1 = [], g = (x, y) => V(bx(108 + 2 * x), by(y * 0.5) + 1.2, 1.2); for (let j = 0; j < NK.PZ; j++) for (let i = 0; i < W1; i++) G1[j * W1 + i] = Y[j * NK.PX + 54 + i] * 10; WHEAD.clear();
    for (const s of [1, -1]) for (const l of [4, 8, 12, 16, 20]) for (const c of contours(G1, s * l, W1, NK.PZ, g)) { let p = c.map(a => [a[0], a[1]]); if (p.length < 12) continue;
      // Richtung: um ein Minimum von ψ steigt die Luft links und sinkt rechts (Uhrzeigersinn), um ein Maximum umgekehrt
      const i = Math.floor(p.length / 2), a = p[i], b = p[i + 1] || p[i - 1], dx = b[0] - a[0], dy = b[1] - a[1], v = (x, y) => G1[clamp(Math.round(y), 0, NK.PZ - 1) * W1 + clamp(Math.round(x), 0, W1 - 1)], n = Math.hypot(dx, dy) || 1, r = v(a[0] + dy / n * 2.5, a[1] - dx / n * 2.5) - v(a[0] - dy / n * 2.5, a[1] + dx / n * 2.5); if ((p[i + 1] ? r : -r) > 0) p = p.reverse();
      const q = p.map(z => g(z[0], z[1])), k = s < 0 ? 'n' : 'r', m = q.length; T1.push({ p: q, c: s < 0 ? '#ffd45a' : '#ff6fae', a: clamp(0.4 + l / 26, 0.5, 1), closed: c.closed, al: q.map((_, u) => u / m * Math.max(1, Math.round(m / 26))) });
      if (l === 4 || l === 12 || l === 20) for (const u of [0.15, 0.4, 0.65, 0.9]) { const e = Math.floor(u * (m - 1)), h = new T.Mesh(whG, whM[k]); h.position.copy(q[e]); h.quaternion.setFromUnitVectors(V(0, 1, 0), q[Math.min(m - 1, e + 1)].clone().sub(q[Math.max(0, e - 1)]).normalize()); h.renderOrder = 23; WHEAD.add(h); } }
    WALK.geometry = tubeGeo(T1, WALK.geometry); }
  // Karte für die Wolken
  { const M = bcC.image.data; for (let j = 0; j < 16; j++) for (let i = 0; i < 91; i++) { const lo = LO0 + 2 * i, la = 2 * j, r = NK.pac('rain', lo, la, o), c = NK.pac('cloud', lo, la, o), k = (j * 91 + i) * 4, a = clamp((r - 1.8) / 9.5, 0, 1); M[k] = a * 255; M[k + 1] = clamp((c - 25) / 60, 0.05, 0.85) * (1 - 0.5 * a) * 255; M[k + 2] = clamp(0.22 + 0.76 * smooth(r, 2, 8.5), 0, 0.98) * 255; M[k + 3] = 255; } bcC.needsUpdate = true; }
}
