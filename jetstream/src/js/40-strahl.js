// Reiter Jet (und der Schnitt im Reiter Ride): Der Strahlstrom als Volumen über der Erdkarte, dazu CAT, Cirrus, Tropopause und der Schnitt als Wand.
// 1 Einheit = 10 km, Höhe YK Einheiten je km. Der Wind läuft nach +x, Kaltluft bei −z.
const jS = new T.Scene(), jO = new T.Scene(), YK = 2.4, XE = 92; jS.add(new T.HemisphereLight(0xe6efff, 0x707a70, 0.6)); { const l = new T.DirectionalLight(0xfff1dc, 0.95); l.position.set(-30, 70, 60); jS.add(l); }
const offX = x => 17 * S.bend * Math.cos(x * Math.PI / 90), dOff = x => -17 * S.bend * Math.PI / 90 * Math.sin(x * Math.PI / 90);   // Achse: bei x = 0 am weitesten in der Warmluft (Trog)
const jP = (x, s, z) => V(x, z * YK, offX(x) - s / 10);
// Karte: Satellitenbild der Erde (../navigationsglobus/earth.webp), im Schattierer winkeltreu um den gezeigten Ort gelegt
const mapU = { tE: { value: null }, uOn: { value: 0 }, uC: { value: new T.Vector2(50 * DEG, -18 * DEG) }, uD: { value: 1 }, uHor: skyU.uHor };
new T.TextureLoader().load('../navigationsglobus/earth.webp', t => { t.anisotropy = 8; mapU.tE.value = t; mapU.uOn.value = 1; });
mesh(new T.PlaneGeometry(14000, 14000).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: mapU, vertexShader: 'varying vec3 vW; void main(){ vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }',
  fragmentShader: `uniform sampler2D tE; uniform float uOn, uD; uniform vec2 uC; uniform vec3 uHor; varying vec3 vW;
void main(){ vec2 p = vec2(vW.x, -vW.z) * uD / 637.1; float r = length(p), c = 2.0 * atan(r * 0.5), sc = sin(c), cc = cos(c); float la = asin(clamp(cc * sin(uC.x) + (r > 1e-5 ? p.y * sc * cos(uC.x) / r : 0.0), -1.0, 1.0)), lo = uC.y + atan(p.x * sc, r * cos(uC.x) * cc - p.y * sin(uC.x) * sc);
  vec3 k = vec3(0.16, 0.3, 0.45); if (uOn > 0.5 && r < 1.0) k = pow(textureLod(tE, vec2(fract(lo / 6.2831853 + 0.5), la / 3.14159265 + 0.5), 0.0).rgb, vec3(0.72)); k = mix(k, vec3(0.52, 0.66, 0.80), 0.16); gl_FragColor = vec4(mix(k, uHor, smoothstep(130.0, 400.0, length(vW.xz))), 1.0); }` }), jS, [0, -0.2, 0]).renderOrder = -5;
/* ---------- Feld als Textur: R Wind (kt / 200), G CAT-Mass / 4, B Cirrus ---------- */
const fT = new T.DataTexture(new Uint8Array(JS.NS * JS.NZ * 4), JS.NS, JS.NZ, T.RGBAFormat, T.UnsignedByteType); fT.minFilter = fT.magFilter = T.LinearFilter;
const tropZ = (F, s) => F.zt(s);
function fillField(F) { const D = fT.image.data; for (let k = 0; k < JS.NZ; k++) for (let i = 0; i < JS.NS; i++) { const c = k * JS.NS + i, s = -JS.SX + i * JS.DS, z = k * JS.DZ, top = tropZ(F, s) - 0.25, ci = smooth(s, -400, -250) * (1 - smooth(s, -70, -10)) * smooth(z, top - 2, top - 1.3) * (1 - smooth(z, top - 0.45, top)); D[c * 4] = clamp(F.U[c] * JS.KTS / 200, 0, 1) * 255; D[c * 4 + 1] = clamp(F.C[c] / 4, 0, 1) * 255; D[c * 4 + 2] = ci * 255; D[c * 4 + 3] = 255; } fT.needsUpdate = true; }
const JET = volume(`
uniform sampler2D tS; uniform float uBend, uCut, uTm; uniform vec3 uShow; uniform int uSteps;
float achse(float x){ return 17.0 * uBend * cos(x * 0.0349066); }
vec3 heiss(float k){ vec3 c = mix(vec3(0.16, 0.66, 0.80), vec3(0.98, 0.78, 0.22), smoothstep(66.0, 96.0, k)); c = mix(c, vec3(0.97, 0.40, 0.12), smoothstep(98.0, 126.0, k)); return mix(c, vec3(0.80, 0.08, 0.26), smoothstep(130.0, 172.0, k)); }
void main(){
  vec3 ro, rd; float tD; strahl(ro, rd, tD); vec3 iv = 1.0 / (rd + vec3(1e-7)), a = (vec3(uCut, 0.0, -76.0) - ro) * iv, b = (vec3(${XE}.0, ${(18 * YK).toFixed(1)}, 76.0) - ro) * iv, t0 = min(a, b), t1 = max(a, b);
  float tn = max(max(t0.x, max(t0.y, t0.z)), 0.0), tf = min(min(t1.x, min(t1.y, t1.z)), tD); if (tf <= tn) discard;
  float dt = (tf - tn) / float(uSteps), t = tn + dt * h12(gl_FragCoord.xy), Tr = 1.0; vec3 C = vec3(0.0), L = normalize(vec3(-0.35, 0.75, 0.5));
  for (int i = 0; i < 150; i++) { if (i >= uSteps || Tr < 0.02) break; vec3 p = ro + rd * t; t += dt; float zz = p.z - achse(p.x), s = -zz * 10.0; vec4 f = textureLod(tS, vec2((s + 800.0) / 1600.0, p.y / ${(18 * YK).toFixed(1)}), 0.0);
    float k = f.r * 200.0, c = f.g * 4.0 * (1.0 + 0.75 * uBend * pow(cos(p.x * 0.0349066), 2.0)), en = smoothstep(${XE}.0, ${XE - 22}.0, p.x) * mix(1.0, smoothstep(uCut, uCut + 16.0, p.x), step(uCut, -80.0)); vec3 e = vec3(0.0); float x = 0.0;
    if (uShow.x > 0.01 && k > 50.0) { vec3 q = vec3(p.x * 0.011, p.y * 0.085, zz * 0.05); float f1 = fract(uTm * 0.25), f2 = fract(uTm * 0.25 + 0.5), v = k * 0.0032; float n = mix(nz(q - vec3(v * f1, 0.0, 0.0)), nz(q + 0.41 - vec3(v * f2, 0.0, 0.0)), abs(f1 * 2.0 - 1.0));
      float d = uShow.x * smoothstep(52.0, 66.0, k) * (0.018 + 0.12 * smoothstep(78.0, 170.0, k)) * (0.22 + 2.1 * smoothstep(0.42, 0.68, n)); e += heiss(k) * d; x += d; }
    if (uShow.y > 0.01 && c > 0.5) { float n = nz(p * vec3(0.035, 0.16, 0.075) + vec3(-uTm * 0.012, 0.0, 0.0)) * 0.6 + nz(p * vec3(0.11, 0.42, 0.2) + 0.3) * 0.4, d = uShow.y * 0.42 * smoothstep(0.72, 1.7, c) * smoothstep(0.34, 0.62, n + 0.12 * smoothstep(1.0, 2.5, c)); e += mix(vec3(1.0, 0.42, 0.30), vec3(0.78, 0.05, 0.22), smoothstep(1.2, 2.6, c)) * d; x += d; }
    if (uShow.z > 0.01 && f.b > 0.02) { float wz = zz + (nz(vec3(p.x * 0.009, 0.4, zz * 0.012)) - 0.5) * 9.0, fl = smoothstep(0.46, 0.66, nz(vec3(p.x * 0.014, 0.7, zz * 0.02))); vec3 q = vec3(p.x * 0.013, p.y * 0.10, wz * 0.07); float n = nz(q) * 0.55 + nz(q * vec3(1.6, 2.4, 2.7) + 0.2) * 0.45, quer = mix(0.5, nz(vec3((p.x + wz * 0.4) * 0.085, 0.2, wz * 0.012)), fl), d = uShow.z * 1.1 * f.b * smoothstep(0.42, 0.66, n + (quer - 0.5) * 0.34); float li = exp(-1.6 * f.b * smoothstep(0.42, 0.66, nz(q + L * 0.05))); e += mix(vec3(0.66, 0.74, 0.86), vec3(1.0), li) * d; x += d; }
    if (x > 1e-4) { x *= en; e *= en; float al = 1.0 - exp(-x * dt); C += Tr * al * e / max(x, 1e-5); Tr *= 1.0 - al; } }
  float al = 1.0 - Tr; if (al < 0.003) discard; gl_FragColor = vec4(C, al); }`, { tS: { value: fT }, uBend: { value: 0 }, uCut: { value: -45 }, uTm: { value: 0 }, uShow: { value: V(1, 0, 0) }, uSteps: { value: COARSE ? 72 : 120 } });
/* ---------- Schnitt als Wand, Tropopause, Achse, Marke, Weg ---------- */
const secT = canvasTex(1500, 900), WALL = mesh(new T.PlaneGeometry(2 * SEW / 10, (ZL1 - ZL0) * YK), new T.MeshBasicMaterial({ map: secT.t, transparent: true, opacity: 0.94, side: T.DoubleSide }), jS); WALL.rotation.y = -Math.PI / 2; WALL.renderOrder = 2;
const RAHM = tubes(2.2); jO.add(RAHM); const TROP = mesh(new T.BufferGeometry(), new T.MeshStandardMaterial({ color: '#8b5cf6', transparent: true, opacity: 0.36, side: T.DoubleSide, roughness: 0.6, depthWrite: false }), jS); TROP.layers.set(1); TROP.renderOrder = 3;
const TRL = tubes(2, {}), AX = flowTubes(4.5, 0.5), AXH = mesh(new T.ConeGeometry(1.5, 5, 24), new T.MeshBasicMaterial({ color: '#ffffff' }), jO), WEG = tubes(4), PIN = tubes(2.4); jO.add(TRL, AX, WEG, PIN); [AX, WEG, PIN, RAHM].forEach(m => { m.material.depthTest = false; m.renderOrder = 6; }); AXH.rotation.z = -Math.PI / 2; AXH.material.depthTest = false; AXH.renderOrder = 7;
const ORT = mesh(new T.SphereGeometry(0.9, 24, 16), new T.MeshBasicMaterial({ color: C.mag, depthTest: false }), jO); ORT.renderOrder = 9;
let jKey = '', wKey = '', tKey = '', fKey = '', rKey = '';
const wallOn = () => !(S.mode === 'ride' && JS.CASES[S.rc].kind === 'along');
const cutNow = () => S.mode === 'ride' ? (wallOn() ? -40 : -90) : S.cut;
function catK(x) { return JS.bendK(S.bend, x / 90); }
function placeJet(dt, now) {
  calc(); const R = S.mode === 'ride', F = R ? RD.F : FJ, o = F.o, cut = cutNow(), bend = R ? 0 : S.bend; for (const m of VOLS) m.visible = false; JET.m.visible = true; SUN.copy(SUN0); setDay(1, 0);
  if (fKey !== F.type + Math.round(F.core)) { fKey = F.type + Math.round(F.core); fillField(F); } mapU.uC.value.set(o.lat * DEG, o.lon * DEG); mapU.uD.value = o.dir;
  const U = JET.U; U.uBend.value = bend; U.uCut.value = cut + (wallOn() ? 0.4 : 0); if (S.play || !R) U.uTm.value = (U.uTm.value + dt) % 4000; const show = R ? [0.55, asking() || S.way !== 'ask' ? 1 : 0, 0] : [S.river ? 1 : 0, S.cat ? 1 : 0, S.cir ? 1 : 0]; U.uShow.value.set(...show);
  WALL.visible = wallOn(); RAHM.visible = WALL.visible;
  { const k = [F.type, Math.round(F.core), R ? 'kt' : S.sec, R ? show[1] : S.cat, bend, cut].join(); if (WALL.visible && k !== wKey) { wKey = k; drawSec(secT.c, F, { fs: 34, kind: R ? 'kt' : S.sec, cat: show[1] === 1, bend: bend ? catK(cut) : 1, isoT: false, core: true }); secT.t.needsUpdate = true; const q = (s, z) => jP(cut - 0.1, s, z); tubeGeo([{ p: [q(SEW, ZL0), q(-SEW, ZL0), q(-SEW, ZL1), q(SEW, ZL1)], closed: true, c: '#ffffff', a: 0.9 }], RAHM.geometry); } }
  WALL.position.set(cut, (ZL0 + ZL1) / 2 * YK, offX(cut) * (bend ? 1 : 0));
  TROP.visible = !R && S.trop; if (TROP.visible) { const k = [F.type, bend, cut].join(); if (k !== tKey) { tKey = k; const L = tropLine(o).filter(p => Math.abs(p[0]) <= SEW), nx = 40, P = [], I = []; for (let i = 0; i <= nx; i++) { const x = lerp(cut, XE - 8, i / nx); for (const [s, z] of L) { const v = jP(x, s, z); P.push(v.x, v.y, v.z); } } const m = L.length; for (let i = 0; i < nx; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j; I.push(a, a + 1, a + m, a + 1, a + m + 1, a + m); } TROP.geometry.dispose(); const g = TROP.geometry = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); TROP.frustumCulled = false; } }
  AX.visible = AXH.visible = !R && S.river; if (AX.visible) { const k = [F.type, bend, cut].join(); if (k !== jKey) { jKey = k; const P = []; for (let i = 0; i <= 50; i++) P.push(jP(lerp(cut + 1, XE - 10, i / 50), 0, F.cz)); tubeGeo([{ p: P, c: '#ffffff', dash: 7, a: 0.9 }], AX.geometry); AXH.position.copy(jP(XE - 8, 0, F.cz)); AXH.rotation.y = -Math.atan(dOff(XE - 8)); } }
  const pr = !R && S.probe && WALL.visible; ORT.visible = !!pr; if (pr) ORT.position.copy(jP(cut - 0.3, S.probe[0], S.probe[1])); PIN.visible = false;
  // Weg und Flugzeug im Reiter Ride
  WEG.visible = R; const P = PL.a321; if (P.g) P.g.visible = false; if (R) {
    const al = RD.o.kind === 'along', at = p => al ? jP(-88 + p.u * 176, p.s, p.z) : jP(cut - 1.6, p.s, p.z), k = [S.rc, S.way].join(); if (k !== rKey) { rKey = k; const Q = RD.P.filter((p, i) => i % 6 === 0), hold = S.way === 'ask' ? Q.filter(p => p.u <= RD.dec.u + 0.02) : Q; tubeGeo([{ p: hold.map(at), cs: hold.map(p => p.edr >= 0.45 ? [0.85, 0.05, 0.2] : p.edr >= 0.2 ? [1, 0.45, 0.15] : [0.1, 0.35, 0.75]) }], WEG.geometry); }
    const A = plane('a321'), p = rNow(), q = JS.rideAt(RD, Math.min(1, S.tt.ride / 100 + 0.004)), pos = at(p); if (A.g.parent !== jS) jS.add(A.g); A.g.visible = true; A.g.scale.setScalar(0.17); A.g.position.copy(pos); const cl2 = clamp((q.z - p.z) * 9, -0.16, 0.16); A.g.rotation.set(0, al ? 0 : RD.o.kind === 'n' ? Math.PI / 2 : -Math.PI / 2, cl2); planeLife(A, dt, now); }
}
