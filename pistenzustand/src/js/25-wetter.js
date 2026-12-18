// Wetter an der Piste: der Belag je Drittel (nass, Pfützen, Schneematsch, Schnee, festgefahrener Schnee, Eis, Reif) als eigene
// Schicht über Belag und Markierungen, Schneewälle nach dem Räumen, Regen und Schnee um die Kamera, graue tiefe Wolken als
// Volumenwolken (gemeinsam/volumenwolken.js; Dejan: Wolken nie aus Kugeln) und Himmel, Licht, Sicht und Gelände nach dem Wetter.

/* ---------- Belag ---------- */
const CU = {
  uA0: { value: new T.Vector4() }, uA1: { value: new T.Vector4() }, uA2: { value: new T.Vector4() },
  uB0: { value: new T.Vector4() }, uB1: { value: new T.Vector4() }, uB2: { value: new T.Vector4() },
  uL3: { value: L3 }, uHW: { value: RW.H }, uTime: { value: 0 }, uRain: { value: 0 }, uLit: { value: 1 }, uTrk: { value: 1 },
  uSkyT: { value: new T.Color() }, uSkyH: { value: new T.Color() }, uLK: { value: 1 }, uCov: U.uCov, uSun: U.uSun, uDark: U.uDark, uFogC: U.uFogC, uFogD: U.uFogD, uAq: { value: new T.Vector2(-1, -1) },
};
const contGeo = new T.PlaneGeometry(RW.L + 160, RW.W + 22, 1, 1); contGeo.rotateX(-Math.PI / 2); contGeo.translate(RW.L / 2, 0.03, 0);
const contMat = new T.ShaderMaterial({
  uniforms: CU, transparent: true, depthWrite: false, toneMapped: false,
  polygonOffset: true, polygonOffsetFactor: -7, polygonOffsetUnits: -28,
  vertexShader: 'varying vec3 vW;\nvoid main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; w.xyz += (cameraPosition - w.xyz) * 0.002; gl_Position = projectionMatrix * viewMatrix * w; }', // ein wenig zur Kamera hin: kein Flimmern gegen den Belag aus der Ferne
  fragmentShader: `uniform vec4 uA0; uniform vec4 uA1; uniform vec4 uA2; uniform vec4 uB0; uniform vec4 uB1; uniform vec4 uB2;
uniform float uL3; uniform float uHW; uniform float uTime; uniform float uRain; uniform float uLit; uniform float uTrk; uniform vec2 uAq;
uniform vec3 uSkyT; uniform vec3 uSkyH; uniform float uLK; uniform float uCov; uniform vec3 uSun; uniform float uDark; uniform vec3 uFogC; uniform float uFogD;
varying vec3 vW;
${NOISE_GLSL}
vec3 P; float A;
void over(vec3 c, float a){ a = clamp(a, 0.0, 1.0); P = c * a + P * (1.0 - a); A = a + A * (1.0 - a); }
vec3 env(vec3 r){ float y = max(r.y, 0.0); vec3 c = mix(uSkyH, uSkyT, pow(y, 0.45));
  // Wolkendecke im Spiegelbild: hellere und dunklere Flecken
  vec2 q = r.xz / max(y, 0.06) * 2.0; c *= 1.0 - 0.22 * smoothstep(0.5, 1.0, uCov) * (fb(q * 0.7 + 4.0) - 0.4);
  return c; }
// Spiegelbild der Randfeuer (0.35 m hoch, alle 60 m, beidseits): Strahl vom Belag weiter verfolgen bis zur Reihe;
// je rauer der Belag, desto länger der Strich zur Kamera hin
vec3 edgeRefl(vec3 r, vec2 p, float rough){
  vec3 o = vec3(0.0);
  for (int s = 0; s < 2; s++) {
    float z0 = (s == 0 ? 1.0 : -1.0) * (uHW + 1.0);
    if (abs(r.z) < 1e-4) continue;
    float t = (z0 - p.y) / r.z; if (t <= 0.5) continue;
    float y = r.y * t, x = p.x + r.x * t;
    float xl = clamp(floor(x / 60.0 + 0.5) * 60.0, 0.0, uL3 * 3.0);
    float sy = 0.05 + rough * t * 0.07, sx = 0.35 + 0.004 * t;
    float k = exp(-pow((y - 0.35) / sy, 2.0) - pow((x - xl) / sx, 2.0)) * (0.35 / (0.35 + rough * t * 0.12));
    vec3 lc = xl < 1.0 ? vec3(1.0, 0.25, 0.12) : xl > uL3 * 3.0 - 600.0 ? vec3(1.0, 0.72, 0.2) : vec3(1.0, 0.93, 0.78);
    o += lc * k;
  }
  return o * uLK * (1.0 + 0.8 * uDark); }
// Achsfeuer (im Belag, alle 15 m): auf nassem Belag ein Lichtstrich zur Kamera hin
vec3 clRefl(vec2 p, float rough){
  vec2 vd = normalize(cameraPosition.xz - p + vec2(1e-3)); vec3 o = vec3(0.0); float L = uL3 * 3.0;
  for (int k = -2; k <= 2; k++) {
    float xl = floor(p.x / 15.0) * 15.0 + 7.5 + float(k) * 15.0; if (xl < 0.0 || xl > L) continue;
    vec2 dd = p - vec2(xl, 0.6); float al = dot(dd, vd), ac = dd.x * vd.y - dd.y * vd.x;
    float kk = exp(-pow(ac / (0.18 + 0.1 * rough), 2.0)) * exp(-max(al, 0.0) / (0.6 + 9.0 * rough)) * smoothstep(-0.5, 0.0, al);
    o += (L - xl < 300.0 ? vec3(1.0, 0.22, 0.12) : vec3(1.0, 0.94, 0.82)) * kk;
  }
  return o * uLK * (0.5 + uDark); }
void main(){
  vec2 p = vW.xz; float x = p.x, z = p.y, az = abs(z);
  // Drittel weich ineinander
  float w1 = smoothstep(uL3 - 25.0, uL3 + 25.0, x), w2 = smoothstep(2.0 * uL3 - 25.0, 2.0 * uL3 + 25.0, x);
  vec4 La = mix(mix(uA0, uA1, w1), uA2, w2), Lb = mix(mix(uB0, uB1, w1), uB2, w2);
  float onR = 1.0 - smoothstep(uHW - 0.3, uHW + 0.3, az);                 // auf dem Belag
  float edge = 1.0 - smoothstep(uHW + 7.0, uHW + 11.0, az);               // bis über die Schultern
  edge *= smoothstep(-80.0, -40.0, x) * (1.0 - smoothstep(uL3 * 3.0 + 40.0, uL3 * 3.0 + 80.0, x));
  // Wasser läuft von der Mitte (Wölbung) nach aussen: Pfützen eher am Rand und in den Spurrinnen
  float n1 = fb(p * vec2(0.055, 0.16) + 3.1), n2 = fb(p * vec2(0.21, 0.5) - 7.3), n3 = vn(p * 3.1);
  float wander = (vn(vec2(x / 140.0, 2.0)) - 0.5) * 1.6;
  float tz = abs(az - 3.6 - wander * sign(z) * 0.4);
  float trk = (1.0 - smoothstep(0.35, 0.75, tz)) + (1.0 - smoothstep(0.18, 0.4, abs(z - wander * 0.4))) * 0.6;
  trk *= uTrk * smoothstep(250.0, 420.0, x);
  vec3 V = normalize(cameraPosition - vW), N = vec3(0.0, 1.0, 0.0);
  float F = 0.02 + 0.98 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
  vec3 sunR = vec3(1.0, 0.97, 0.9) * pow(max(dot(reflect(-V, N), uSun), 0.0), 220.0) * (1.0 - uDark) * 3.0;
  P = vec3(0.0); A = 0.0;
  float lit = uLit;
  // nass: dunkler, spiegelt den Himmel
  float wet = La.x * onR;
  over(vec3(0.02), wet * 0.36);
  over(env(reflect(-V, N)) + sunR + edgeRefl(reflect(-V, N), p, 0.6) * 1.4, wet * (F * 0.95 + 0.04));
  { vec3 cl = clRefl(p, 0.6); over(min(cl, vec3(1.6)), wet * 0.6 * clamp(length(cl), 0.0, 1.0)); }
  // Eis: glasig, mit Rissen
  float ice = Lb.y * onR * smoothstep(0.0, 0.08, Lb.y - n2 * 0.05 * (1.0 - Lb.y));
  float crack = (1.0 - smoothstep(0.0, 0.012, abs(vn(p * 0.22) - 0.5))) * step(0.62, vn(p * 0.05 + 4.0));
  over(vec3(0.66, 0.73, 0.80) * lit * (0.85 + 0.15 * n3) + crack * 0.1, ice * 0.5);
  over(env(reflect(-V, N)) * 1.05 + sunR * 1.4 + edgeRefl(reflect(-V, N), p, 0.3) * 1.2, ice * (F * 0.9 + 0.08));
  // festgefahrener Schnee: weissgrau, Spuren dunkler und glatt
  float cmp = Lb.x * edge * smoothstep(0.0, 0.1, Lb.x - (1.0 - Lb.x) * n1);
  vec3 cc = vec3(0.80, 0.82, 0.86) * (0.9 + 0.1 * n2) * (0.96 + 0.04 * n3);
  cc = mix(cc, vec3(0.60, 0.62, 0.66), trk * 0.55 * onR);
  over(cc * lit, cmp * 0.94);
  over(env(reflect(-V, N)), cmp * F * 0.35 * (0.5 + trk));
  // Pfützen: Spiegel, bei Regen mit Ringen
  float pn = fb(p * vec2(0.07, 0.22) + 11.0) + az / uHW * 0.18 + trk * 0.08;
  float pool = smoothstep(1.0 - La.y - 0.05, 1.0 - La.y + 0.05, pn) * onR * step(0.001, La.y);
  vec2 cell = floor(p / 1.7), fr = fract(p / 1.7) - 0.5; float rp = 0.0;
  float ph = fract(uTime * 0.9 + h21(cell) * 7.0); rp = (1.0 - smoothstep(0.0, 0.06, abs(length(fr - (vec2(h21(cell + 3.0), h21(cell + 5.0)) - 0.5) * 0.5) - ph * 0.45))) * (1.0 - ph) * uRain;
  vec3 Nw = normalize(vec3(rp * 0.35 * (n3 - 0.5), 1.0, rp * 0.35 * (vn(p * 3.1 + 9.0) - 0.5)));
  float Fw = 0.02 + 0.98 * pow(1.0 - max(dot(Nw, V), 0.0), 5.0);
  over(vec3(0.04, 0.05, 0.06), pool * 0.55);
  over(env(reflect(-V, Nw)) + sunR + edgeRefl(reflect(-V, Nw), p, 0.12) * 1.6 + clRefl(p, 0.15) * 1.2, pool * (0.25 + Fw * 0.75));
  // Schneematsch: grau-braun, nass glänzend, in den Spuren weggedrückt
  float sl = La.z * edge * smoothstep(0.0, 0.12, La.z * 1.15 - n1 * 0.6 - n2 * 0.25);
  vec3 sc = mix(vec3(0.80, 0.79, 0.75), vec3(0.60, 0.59, 0.55), n2) * (0.82 + 0.18 * vn(p * 1.7)) * (0.92 + 0.08 * n3);
  float slT = sl * (1.0 - trk * 0.6 * onR);
  over(sc * mix(1.0, lit, 0.6), slT * 0.9);
  over(env(reflect(-V, N)), (sl * 0.18 + trk * sl * 0.5) * (0.3 + F));
  // Schnee: weiss, locker, glitzert; in den Spuren dünner
  float sn = La.w * edge * smoothstep(0.0, 0.12, La.w * 1.2 - n1 * 0.55 - n3 * 0.1);
  sn = max(sn, La.w * (1.0 - onR) * edge * 0.9);
  vec3 snc = mix(vec3(0.98, 0.985, 1.0), vec3(0.88, 0.89, 0.91), Lb.w) * (0.9 + 0.1 * n2) * (0.96 + 0.04 * n3);
  float spark = step(0.995, h21(floor(p * 9.0))) * (1.0 - Lb.w) * (1.0 - uDark) * 0.6;
  over(snc * mix(1.0, lit, 0.5) + spark, sn * (1.0 - trk * 0.45 * onR) * 0.98);
  // Reif: feiner weisser Hauch
  over(vec3(0.88, 0.90, 0.94) * lit, Lb.z * edge * (0.25 + 0.25 * n3));
  // Strecke mit Aquaplaning (rot schraffiert, schwach)
  if (uAq.y > uAq.x && x > uAq.x && x < uAq.y) { float band = 1.0 - smoothstep(5.2, 6.2, az); float st = step(0.55, fract((x - z * 0.6) / 5.0)); over(vec3(0.90, 0.15, 0.22), band * (0.07 + 0.15 * st)); }
  if (A < 0.004) discard;
  vec3 col = P / A;
  float d = length(cameraPosition - vW), fog = 1.0 - exp(-d * uFogD);
  col = mix(col, uFogC, clamp(fog, 0.0, 1.0));
  gl_FragColor = vec4(col, A);
}`,
});
const contM = new T.Mesh(contGeo, contMat); contM.renderOrder = 7; contM.frustumCulled = false; airport.add(contM);

/* ---------- Schneewälle neben der Piste (nach dem Räumen) ---------- */
const bankM = new T.MeshStandardMaterial({ color: 0xeef2f8, roughness: 0.95, metalness: 0 });
const BANKS = [1, -1].map(sd => {
  const nx = 220, prof = [[-2.6, 0], [-1.6, 0.45], [-0.7, 0.95], [0, 1.15], [0.8, 0.9], [1.7, 0.35], [2.7, 0]], P2 = [], I = [];
  for (let i = 0; i <= nx; i++) { const x = -60 + (RW.L + 120) * i / nx; for (let j = 0; j < prof.length; j++) { const [w, h] = prof[j], nz = fbm(x / 40 + sd * 9, j * 0.7, 3); P2.push(x, h * (0.65 + 0.7 * nz) * (0.6 + 0.4 * fbm(x / 300 + sd, 4, 3)), sd * (RW.H + 12) + w * (0.9 + 0.4 * nz)); }
    if (i) for (let j = 0; j < prof.length - 1; j++) { const a = (i - 1) * prof.length + j, b = a + prof.length; if (sd > 0) I.push(a, b, a + 1, a + 1, b, b + 1); else I.push(a, a + 1, b, a + 1, b + 1, b); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P2, 3)); g.setIndex(I); g.computeVertexNormals();
  const m = new T.Mesh(g, bankM); m.receiveShadow = true; m.castShadow = true; m.visible = false; airport.add(m); return m;
});

/* ---------- Niederschlag um die Kamera ---------- */
const PR = { box: 260, n: 7000 };
const precipU = { uT: { value: 0 }, uO: { value: new T.Vector3() }, uB: { value: PR.box }, uI: { value: 0 }, uFall: { value: 1.2 }, uDrift: { value: new T.Vector2(0.6, 0.3) }, uCol: { value: new T.Color('#ffffff') }, uPx: { value: 1 }, uLen: { value: 0 } };
function precipGeo(n, line) {
  const p = new Float32Array(n * 3 * (line ? 2 : 1)), r = new Float32Array(n * (line ? 2 : 1)), e = new Float32Array(n * (line ? 2 : 1));
  for (let i = 0; i < n; i++) { const x = rnd() * PR.box, y = rnd() * PR.box, z = rnd() * PR.box, k = rnd();
    for (let j = 0; j < (line ? 2 : 1); j++) { const o = i * (line ? 2 : 1) + j; p.set([x, y, z], o * 3); r[o] = k; e[o] = j; } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('aR', new T.BufferAttribute(r, 1)); g.setAttribute('aE', new T.BufferAttribute(e, 1));
  g.boundingSphere = new T.Sphere(V(0, 0, 0), 1e6); return g;
}
const PRE_VS = `attribute float aR; attribute float aE; uniform float uT; uniform vec3 uO; uniform float uB; uniform float uFall; uniform vec2 uDrift; uniform float uPx; uniform float uLen; varying float vA; varying float vK;
void main(){
  vec3 q = position + vec3(uDrift.x * uT + sin(uT * (0.7 + aR) + aR * 40.0) * 0.8 * (1.0 - uLen), -uFall * (0.8 + 0.4 * aR) * uT, uDrift.y * uT + cos(uT * 0.9 + aR * 20.0) * 0.8 * (1.0 - uLen));
  q.y -= aE * uLen * (0.8 + 0.4 * aR);
  vec3 w = mod(q - uO, uB) + uO;
  if (aE > 0.5) w.y = mod(q.y + aE * uLen * (0.8 + 0.4 * aR) - uO.y, uB) + uO.y - uLen * (0.8 + 0.4 * aR);
  vec4 mv = viewMatrix * vec4(w, 1.0); gl_Position = projectionMatrix * mv;
  float d = -mv.z; vA = smoothstep(uB * 0.5, uB * 0.2, length(w - (uO + uB * 0.5))) * smoothstep(0.5, 3.0, d); vK = aR;
  gl_PointSize = clamp(0.14 / (d * uPx), 1.2, 9.0);
}`;
const snowMat = new T.ShaderMaterial({ uniforms: precipU, transparent: true, depthWrite: false, toneMapped: false, vertexShader: PRE_VS,
  fragmentShader: 'uniform float uI; uniform vec3 uCol; varying float vA; varying float vK; void main(){ vec2 c = gl_PointCoord - 0.5; float r = length(c); if (r > 0.5) discard; gl_FragColor = vec4(uCol, (1.0 - smoothstep(0.15, 0.5, r)) * vA * uI * (0.55 + 0.45 * vK)); }' });
const rainMat = new T.ShaderMaterial({ uniforms: precipU, transparent: true, depthWrite: false, toneMapped: false, vertexShader: PRE_VS,
  fragmentShader: 'uniform float uI; uniform vec3 uCol; varying float vA; varying float vK; void main(){ gl_FragColor = vec4(uCol, vA * uI * (0.22 + 0.2 * vK)); }' });
const snowP = new T.Points(precipGeo(PR.n), snowMat); snowP.frustumCulled = false; snowP.renderOrder = 30; scene.add(snowP);
const rainL = new T.LineSegments(precipGeo(5000, true), rainMat); rainL.frustumCulled = false; rainL.renderOrder = 30; scene.add(rainL);

/* ---------- Tiefe graue Wolken: Volumen (Raymarching), sonst nichts ---------- */
const VOLU = { uOp: { value: 0 }, uDark: U.uDark, uSun: { value: SUN.clone() }, uTint: { value: new T.Color('#d7dce4') } };
const STRAT = (() => {
  const R = (() => { let s = 911; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(), forms = [], list = [];
  for (let f = 0; f < 4; f++) {
    const L = [], n = 14 + f * 2;
    for (let k = 0; k < n; k++) { const a = R() * TAU, d = Math.sqrt(R()) * 700, r = 180 + R() * 220; L.push([Math.cos(a) * d * 1.3, 40 + R() * 70 - d * 0.03, Math.sin(a) * d, r * 1.4, 55 + R() * 55, r, 0.25 + R() * 0.6, 0]); }
    let v = null; try { v = makeVolumenWolke(T, L, { renderer, uniforms: VOLU, steps: matchMedia('(pointer: coarse)').matches ? 40 : 60, res: 48 }); } catch (e) { console.warn(e); }
    if (!v) break; v.mesh.raycast = () => {}; v.mesh.renderOrder = 2; forms.push(v);
  }
  if (forms.length < 4) return [];
  for (let i = 0; i < 26; i++) {
    const a = R() * TAU, r = i < 6 ? 900 + R() * 1800 : 2500 + R() * 11000, m = forms[i % 4].mesh.clone(); m.onBeforeRender = forms[i % 4].mesh.onBeforeRender;
    m.position.set(1400 + Math.cos(a) * r, 0, Math.sin(a) * r); m.userData.k = i / 26 + R() * 0.04; scene.add(m); list.push(m);
  }
  return list;
})();
const CLOUD_BASE = { value: 700 };

/* ---------- Wetter anwenden ---------- */
// Rollwege, Vorfeld und Schultern werden mit dem Schnee heller (die Textur ist dunkel, darum Farbe über 1)
WINTER.mats.push([RM.twy, 0.6, new T.Color(2.5, 2.6, 2.85)], [RM.apron, 0.5, new T.Color(2.9, 3.0, 3.3)], [RM.sh, 0.55, new T.Color(2.4, 2.5, 2.7)]);
const GREY = { top: new T.Color('#8d97a6'), hor: new T.Color('#c6ccd4'), topD: new T.Color('#161b26'), horD: new T.Color('#2b3040'), fog: new T.Color('#bcc3cc'), fogD: new T.Color('#262a36') };
const WX = { sky: -1, g: -1, pr: '', pi: 0, bank: 0, wet: 0 };
const _c = new T.Color();
function applyWeather(force) {
  const d = U.uDark.value > 0.5, sky = S.sky, k = WX;
  // Belag je Drittel
  const LY = LO || S.th.map(layers);
  precipIntensity();
  [CU.uA0, CU.uA1, CU.uA2].forEach((u, i) => u.value.fromArray(LY[i].A)); [CU.uB0, CU.uB1, CU.uB2].forEach((u, i) => u.value.fromArray(LY[i].B));
  if (!force && k.sky === sky && k.g === S.g && k.pr === S.pr && k.pi === S.pi && k.bank === S.bank && k.wet === S.wetG) { dirty = true; return; }
  Object.assign(k, { sky, g: S.g, pr: S.pr, pi: S.pi, bank: S.bank, wet: S.wetG });
  skyU.uTop.value.set(TH.top).lerp(d ? GREY.topD : GREY.top, sky); skyU.uHor.value.set(TH.hor).lerp(d ? GREY.horD : GREY.hor, sky * 0.9);
  skyU.uBot.value.set(TH.bot).lerp(d ? GREY.horD : GREY.hor, sky * 0.6);
  U.uCov.value = 0.3 + 0.7 * sky; U.uCB.value = lerp(2300, 900, sky);
  U.uFogC.value.set(TH.fog).lerp(d ? GREY.fogD : GREY.fog, sky);
  const vis = S.pr === 'snow' ? 7 : S.pr === 'sleet' ? 3.5 : S.pr ? 2 : 0;
  U.uFogD.value = TH.fogD * (1 + 1.6 * sky + vis * S.pi);
  sunL.intensity = TH.sun * (1 - 0.72 * sky); hemiL.intensity = TH.hemi * (1 + 0.15 * sky);
  CU.uSkyT.value.copy(skyU.uTop.value); CU.uSkyH.value.copy(skyU.uHor.value);
  CU.uLit.value = (d ? 0.32 : 1) * (1 - 0.18 * sky);
  terrU.uSnowG.value = S.g; terrU.uWetG.value = S.wetG;
  LIGHTK.value = TH.light * (d ? 1 : 1 + 1.5 * sky + 0.2 * vis * S.pi); CU.uLK.value = LIGHTK.value;
  for (const [m, w, tc] of WINTER.mats) { if (!m.userData.c0) m.userData.c0 = m.color.clone(); m.color.copy(m.userData.c0).lerp(tc || _c.set(0xdfe6ef), S.g * w); }
  BANKS.forEach(b => { b.visible = S.bank > 0.02; b.scale.y = Math.max(0.02, S.bank); });
  VOLU.uOp.value = 0.95; VOLU.uTint.value.set(d ? '#9aa3b4' : '#e4e8ee').lerp(_c.set(d ? '#596273' : '#9ea6b2'), sky);
  STRAT.forEach(m => { m.visible = m.userData.k < 0.12 + sky * 0.95; m.position.y = lerp(1400, 620, sky); });
  dirty = true;
}
themeHooks.push(() => applyWeather(true));
function stepPrecip(dt) {
  const on = !!S.pr && S.pi > 0.01, snow = S.pr === 'snow' || S.pr === 'sleet', rain = S.pr === 'rain' || S.pr === 'sleet' || S.pr === 'frz';
  snowP.visible = on && snow; rainL.visible = on && rain;
  if (!on) return;
  precipU.uT.value += dt; CU.uTime.value += dt;
  // Kasten vor der Kamera
  const dir = V(0, 0, -1).applyQuaternion(camera.quaternion), c = camera.position.clone().addScaledVector(dir, PR.box * 0.3);
  precipU.uO.value.set(c.x - PR.box / 2, Math.max(-20, c.y - PR.box / 2), c.z - PR.box / 2);
  precipU.uPx.value = PX.k;
  precipU.uCol.value.set(U.uDark.value > 0.5 ? '#9aa6bb' : '#ffffff');
  dirty = true;
}
// eigener Uniform-Satz für den Regen (schneller, Striche)
rainMat.uniforms = Object.assign({}, precipU, { uFall: { value: 9 }, uLen: { value: 1.7 }, uI: { value: 0 } });
snowMat.uniforms = Object.assign({}, precipU, { uFall: { value: 1.1 }, uLen: { value: 0 }, uI: { value: 0 } });
function precipIntensity() {
  const snow = S.pr === 'snow' ? 1 : S.pr === 'sleet' ? 0.7 : 0, rain = S.pr === 'rain' || S.pr === 'frz' ? 1 : S.pr === 'sleet' ? 0.6 : 0;
  snowMat.uniforms.uI.value = S.pi * snow; rainMat.uniforms.uI.value = S.pi * rain * (U.uDark.value > 0.5 ? 0.8 : 1);
  snowMat.uniforms.uFall.value = S.pr === 'sleet' ? 2.6 : 1.1;
  CU.uRain.value = S.pr === 'rain' || S.pr === 'sleet' ? S.pi : 0;
}
