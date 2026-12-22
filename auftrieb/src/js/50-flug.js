// Cessna 172 im Horizontalflug dicht über einem Nebelmeer: der Abwind drückt eine Furche in die Obergrenze. Himmel, Nebel und Berge zeichnet ein einziger Schattierer
// (echtes Volumen: der Strahl läuft durch die Dichte des Nebels). Ringe zeigen die Luft, die der Flügel erfasst und nach unten ablenkt.
const FLG = group(scene), ACG = group(FLG); let C1 = null, LV = null;                  // ACG dreht mit dem Anstellwinkel, Nase nach −x
const DECK = 6.4;                                                                     // Nebel so viele Meter unter dem Flügel
const nzTex = (() => { const N = 256, g = k => { const a = new Float32Array(k * k); for (let i = 0; i < k * k; i++) a[i] = hash(i * 1.37 + k * 91.7); return a; }, D = new Uint8Array(N * N * 4), L = [8, 16, 32, 64].map(k => ({ k, a: g(k) })), at = (l, u, v) => { const x = u * l.k, y = v * l.k, i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, s = t => t * t * (3 - 2 * t), q = (a, b) => l.a[((b % l.k) + l.k) % l.k * l.k + ((a % l.k) + l.k) % l.k]; return lerp(lerp(q(i, j), q(i + 1, j), s(fx)), lerp(q(i, j + 1), q(i + 1, j + 1), s(fx)), s(fy)); };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let v = 0, w = 0; L.forEach((l, m) => { const p = 0.5 ** (m + 1); v += p * at(l, i / N, j / N); w += p; }); const o = (j * N + i) * 4; D[o] = D[o + 1] = D[o + 2] = v / w * 255; D[o + 3] = 255; }
  const t = new T.DataTexture(D, N, N, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; })();
const fogU = { uN: { value: nzTex }, uInv: { value: new T.Matrix4() }, uCam: { value: V(0, 0, 0) }, uOff: { value: 0 }, uD: { value: DECK }, uEps: { value: 0.03 }, uSun: { value: SUN }, uDark: { value: 0 } };
const FOG = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: fogU, depthTest: false, depthWrite: false, extensions: { shaderTextureLOD: true },
  vertexShader: 'uniform mat4 uInv; varying vec3 vR; void main(){ vec4 f = uInv * vec4(position.xy, 1.0, 1.0); vec4 n = uInv * vec4(position.xy, -1.0, 1.0); vR = f.xyz / f.w - n.xyz / n.w; gl_Position = vec4(position.xy, 1.0, 1.0); }',
  fragmentShader: `uniform sampler2D uN; uniform vec3 uCam; uniform float uOff; uniform float uD; uniform float uEps; uniform vec3 uSun; uniform float uDark; varying vec3 vR;
float nz(vec2 p, float l){ return texture2DLodEXT(uN, p, l).r; }
// Furche hinter dem Flügel: Tiefe wächst mit dem Weg des Abwinds, Ränder rollen auf
float trench(vec2 p){ float y = 5.5 + uEps * 1.6 * max(p.x, 0.0) - (uD - 0.6); float d = max(0.0, y), z = abs(p.y), w = 5.2 + 0.012 * max(p.x, 0.0); d = min(d, 7.0) * smoothstep(620.0, 260.0, p.x);
  return -d * (1.0 - smoothstep(w * 0.45, w * 1.12, z)) + min(d * 0.42, 1.6) * exp(-pow((z - w * 1.32) / (w * 0.26), 2.0)); }
float hgt(vec2 p, float l){ vec2 q = vec2(p.x + uOff, p.y); float n = (nz(q / 900.0, l - 5.0) - 0.5) * 5.0 + (nz(q / 210.0 + 0.31, l - 2.0) - 0.5) * 3.6 + (nz(q / 52.0 + 0.7, l) - 0.5) * 2.0 + (nz(q.yx / 17.0 + 0.2, l + 1.6) - 0.5) * 0.8; return -uD + n * smoothstep(3.0, 26.0, abs(p.y) + max(-p.x - 6.0, 0.0) * 0.4) * 0.9 + n * 0.1 + trench(p); }
// Gipfel: gefaltetes Rauschen, scharf an den Graten
float mt(float x, float s){ float v = 0.0, k = 0.21, w = 0.56; for (int i = 0; i < 5; i++) { float n = 1.0 - abs(nz(vec2(x * k + s * 0.37, 0.13 + s * 0.41 + k * 0.29), 0.0) * 2.0 - 1.0) * 1.7; v += w * max(n, 0.0); k *= 2.07; w *= 0.48; } return v; }
void main(){
  vec3 d = normalize(vR); float sd = max(dot(d, uSun), 0.0), up = max(d.y, 0.0);
  vec3 hor = vec3(0.80, 0.87, 0.94), top = vec3(0.13, 0.33, 0.68); vec3 sky = mix(hor, top, 1.0 - exp(-up * 3.6));
  float ci = nz(d.xz / (d.y + 0.16) * vec2(0.10, 0.22), 1.0) * 0.6 + nz(d.xz / (d.y + 0.16) * vec2(0.31, 0.52) + 0.4, 1.0) * 0.4; sky = mix(sky, vec3(0.95, 0.97, 1.0), smoothstep(0.55, 0.78, ci) * 0.42 * smoothstep(0.04, 0.3, d.y));
  sky += vec3(1.0, 0.88, 0.66) * (pow(sd, 1400.0) * 2.2 + pow(sd, 18.0) * 0.12);
  vec3 c = sky; float a = atan(d.z, d.x), el = d.y / max(length(d.xz), 0.001);
  // Bergketten, die aus dem Nebel ragen
  for (int i = 0; i < 2; i++) { float f = float(i), b = a * (1.7 - 0.5 * f) + f * 2.3, r = mt(b, f) * (0.115 - 0.035 * f) * (0.62 + 0.38 * sin(a * 2.0 + 0.9 + f * 1.7)) - 0.004;
    if (el < r) { float w = el * 9.0 * (nz(vec2(b * 0.9, 0.7), 0.0) - 0.5) * 0.9, s1 = mt(b + w, f), s2 = mt(b + w + 0.012, f), sl = clamp(0.5 + (s1 - s2) * 5.0 + (nz(vec2(b * 1.1, el * 7.0), 0.0) - 0.5) * 1.5, 0.0, 1.0), n = nz(vec2(b * 1.9 + w * 0.2, el * 13.0), 0.5), sn = smoothstep(0.36, 0.60, n * 0.62 + el * 5.5 + sl * 0.16);
      vec3 m = mix(vec3(0.27, 0.33, 0.42), mix(vec3(0.60, 0.70, 0.86), vec3(1.0, 0.98, 0.95), sl), sn); c = mix(m, hor, mix(0.66, 0.42, f) + 0.35 * smoothstep(0.035, 0.0, el)); } }
  if (d.y < 0.02) {
    float yT = -uD + 6.2, tt = (uCam.y - yT) / max(-d.y, 0.0008); float hz = smoothstep(300.0, 3000.0, tt); vec3 f = hor;
    if (d.y < -0.0008) {
      // Volumen: bis knapp über die Obergrenze in grossen Schritten, dann Dichte in kleinen Schritten aufsummieren (Beer-Lambert)
      float t = max(tt, 0.0), lod = 0.0, g = 9.0; vec3 p = uCam + d * t;
      for (int i = 0; i < 26; i++) { p = uCam + d * t; lod = clamp(log2(t / 34.0 + 0.6), 0.0, 8.0); g = p.y - hgt(p.xz, lod) - 1.1; if (g < 0.05 + t * 0.002) break; t += max(g * 0.62 / max(-d.y + 0.16, 0.2), 0.08 + t * 0.005); if (t > 6000.0) break; }
      float T = 1.0, st = 0.20 + t * 0.0105, jit = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453); vec3 acc = vec3(0.0); t += st * jit * 0.7;
      for (int i = 0; i < 18; i++) {
        p = uCam + d * t; float h = hgt(p.xz, lod), de = h - p.y, fl = nz((p.xz + vec2(uOff, 0.0) + p.y * vec2(0.9, -0.7)) / 11.0, lod + 1.6) * 0.65 + nz((p.zx + vec2(p.y * 1.3, uOff + p.y)) / 4.1, lod + 2.6) * 0.35;
        float den = smoothstep(-1.1, 1.5, de + (fl - 0.5) * 3.0 * smoothstep(400.0, 60.0, t)) * 0.95;
        if (den > 0.004) {
          vec2 sx = uSun.xz * 2.2; float dl = hgt(p.xz + sx, lod) - (p.y + uSun.y * 2.2), li = exp(-max(dl + 1.6, 0.0) * 0.62) , amb = 0.60 + 0.40 * exp(-max(de, 0.0) * 0.55);
          vec3 q = p + uSun * (-p.y / uSun.y); float sh = max(smoothstep(1.5, 0.3, abs(q.x - 0.1)) * smoothstep(6.4, 5.0, abs(q.z)), max(smoothstep(1.1, 0.25, abs(q.z)) * smoothstep(-2.9, -1.7, q.x) * smoothstep(6.6, 5.2, q.x), smoothstep(1.0, 0.2, abs(q.x - 5.3)) * smoothstep(2.3, 1.3, abs(q.z))));
          amb *= mix(0.52, 1.0, smoothstep(-uD - 4.6, -uD + 0.8, p.y)); vec3 col = vec3(0.56, 0.67, 0.86) * amb * 0.80 + vec3(1.0, 0.93, 0.82) * li * 0.40 * (1.0 - 0.75 * sh); float al = 1.0 - exp(-den * st * 1.5); acc += T * al * col; T *= 1.0 - al; if (T < 0.03) break;
        }
        t += st;
      }
      vec3 fb = vec3(0.68, 0.75, 0.86) + (nz((uCam.xz + d.xz * tt + vec2(uOff, 0.0)) / 160.0, lod - 1.0) - 0.5) * 0.22; f = acc / max(1.0 - T, 0.02); f = mix(fb, f, smoothstep(0.0, 0.7, 1.0 - T) * smoothstep(420.0, 90.0, tt));
    }
    f = mix(f, hor * 1.01, hz); c = mix(c, f, smoothstep(0.004, -0.004, d.y - 0.0));
  }
  c = mix(c, c * vec3(0.30, 0.36, 0.50), uDark); gl_FragColor = vec4(c, 1.0);
}` }));
FOG.frustumCulled = false; FOG.renderOrder = -9; FLG.add(FOG); themeHooks.push(d => { fogU.uDark.value = d ? 0.62 : 0; });

/* ---------- Ringe: Luft in einem Kreis mit der Spannweite als Durchmesser ---------- */
const NRG = 12, RSP = 7.5, rgGeo = tubeGeo([{ p: [...Array(72)].map((_, i) => V(0, 5.5 * Math.cos(i / 72 * TAU), 5.5 * Math.sin(i / 72 * TAU))), c: '#ffffff', closed: true }]);
const RGS = [...Array(NRG)].map(() => { const mt = new T.ShaderMaterial({ uniforms: { uPx: { value: PX.k }, uW: { value: 2.6 }, uC: { value: new T.Color('#fff') }, uF: { value: 1 } }, vertexShader: LINE_VS, fragmentShader: 'uniform vec3 uC; uniform float uF; void main(){ gl_FragColor = vec4(uC, uF); }', transparent: true, depthWrite: false }); lineMats.push(mt); const m = new T.Mesh(rgGeo, mt); m.frustumCulled = false; m.renderOrder = 5; FLG.add(m); return m; });
const rgA = new T.Color('#2b6fd6'), rgB = new T.Color('#0aa5b5'), SLOW = 0.16; let rgT = 0;
const sinkAt = x => LV ? LV.eps * (x > 0 ? x * 0.92 + 2 * (1 - Math.exp(-x / 2)) * 0.1 : 0) : 0;
// Kräfte und Abwindpfeile
const fL = arrow(C.green, 0.075), fW = arrow(C.red, 0.075), dwA = [-4.2, -2.1, 0, 2.1, 4.2].map(() => arrow('#0a8fd8', 0.06)); FLG.add(fL, fW, ...dwA); [fL, fW, ...dwA].forEach(a => { const m = a.userData.mat; m.color.convertSRGBToLinear(); m.emissive.convertSRGBToLinear(); });          // im Flug rechnet der Renderer sRGB
const WFL = flowTubes(2.2, 1.2); WFL.renderOrder = 6; WFL.material.uniforms.uB.value = 0.35; FLG.add(WFL);
const FP = { lift: V(0, 3, 0), w: V(0, -3, 0), dw: V(12, -2, 0), wing: V(0, 1, 0) };
function buildPlane() {
  if (C1) return; C1 = makeC172(T); C1.root.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = false; }); const g = group(ACG); g.rotation.y = Math.PI; g.add(C1.root); const b = C1.wingPt(1.5, 0.3, true); FP.y0 = b.y; g.position.y = -b.y;       // Flügel in der Bildmitte
}
const wingW = (z, f) => { const a = C1.wingPt(Math.abs(z), f, true), b = C1.wingPt(Math.abs(z), f, false); return V(-(a.x + b.x) / 2, (a.y + b.y) / 2 - FP.y0, z); };
let wfKey = '';
function flightRebuild() {
  buildPlane(); LV = AU.level(S); const th = -(LV.aoa - 1.5) * DEG; ACG.rotation.z = th; fogU.uEps.value = LV.eps; ACG.updateMatrix();
  const k = LV.W / 11000; fL.set(V(0, 0.25, 0), V(0, 1, 0), S.forces ? 3.1 * k : 0); fW.set(V(0.1, -0.9, 0), V(0, -1, 0), S.forces ? 3.1 * k : 0); FP.lift.set(0, 0.35 + 3.1 * k, 0); FP.w.set(0.1, -0.9 - 3.1 * k, 0);
  dwA.forEach((a, i) => { const z = -4.2 + 2.1 * i, x = 9.5; a.set(V(x, -sinkAt(x) + 0.4, z), V(0, -1, 0), S.rings ? LV.w * 0.85 * (1 - 0.12 * Math.abs(z) / 2.1) : 0); }); FP.dw.set(9.5, 0.7, 0);
  WFL.visible = S.flow; const key = LV.cl.toFixed(3) + S.flow; if (S.flow && key !== wfKey) {
    wfKey = key; const s = AU.liftLine('c2'), ae = clamp(LV.cl / s.s + s.a0, -2, 12), F = AU.flow({ foil: 'c2', aoa: ae }), yd = AU.divide(F.sol, F.body, -1.1), c = 1.5, L = [];
    const Q = [0.015, 0.06, 0.13, 0.24, -0.015, -0.06, -0.13, -0.24].map(o => AU.path(F.sol, -1.1, yd + o, 2.4, 0.025, 260, 3));
    for (const z of [-4.8, -3.6, -2.4, 2.4, 3.6, 4.8]) { const p0 = wingW(z, AU.PIV).applyMatrix4(ACG.matrix); Q.forEach((q, i) => { L.push({ p: q.map(a => V(p0.x + (a[0] - AU.PIV) * c, p0.y + a[1] * c, z)), tm: q.map((_, k) => k * 0.025 / 0.3), c: i < 4 ? '#0b63d8' : '#e8590c', a: 0.95, a1: 0.3 }); }); }
    tubeGeo(L, WFL.geometry);
  }
}
function flightPlace(dt) {
  if (!LV) return; const v = LV.V * SLOW; fogU.uOff.value = (fogU.uOff.value + 0) % 1e6; rgT += dt * v; fogU.uOff.value = -rgT % 189000; C1.propSpin.rotation.x += dt * 17;
  RGS.forEach((m, i) => { const span = NRG * RSP, x = -26 + ((rgT + i * RSP) % span), e = smooth(x, -26, -14) * (1 - smooth(x, 44, 62)); m.visible = S.rings; m.position.set(x, -sinkAt(x), 0); m.rotation.z = -LV.eps * smooth(x, -2, 6); m.material.uniforms.uF.value = e * 0.9; m.material.uniforms.uC.value.copy(rgA).lerp(rgB, smooth(x, -1, 8)); });
}
function fogCam() { camera.updateMatrixWorld(); fogU.uInv.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse); fogU.uCam.value.setFromMatrixPosition(camera.matrixWorld); }
const inFl = () => S.mode === 'flight' && LV;
label('Lift', '', C.green, () => FP.lift, () => inFl() && S.forces, 1);
const lbW = label('Weight', '', C.red, () => FP.w, () => inFl() && S.forces, 2);
const lbDw = label('Downwash', '', '#0a8fd8', () => FP.dw, () => inFl() && S.rings, 1);
label('Air the wing works on', 'a tube as wide as the span', '#2b6fd6', () => _lv.set(-9, 5.6, 0), () => inFl() && S.rings, 3);
label('Trench in the fog', 'pressed in by the downwash', '#8796ab', () => _lv.set(75, -DECK, 0), () => inFl() && S.view !== 'front', 4);
