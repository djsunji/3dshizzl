// Mit den Augen des Piloten: Cockpit der Cessna 172 und Welt in cd/m², danach rechnet ein Bildfilter nach, was die Netzhaut davon
// meldet: scharf nur im Blickpunkt, Zapfen und Stäbchen mit eigener Schwelle, keine Stäbchen in der Mitte, Blendung, Fernpunkt.
const CAB = new T.Scene(), ccam = new T.PerspectiveCamera(58, 1, 0.05, 60);
const PEYE = V(-1.03, 0.52, -0.27), FX = new T.Quaternion().setFromEuler(new T.Euler(0, -Math.PI / 2, 0));
S.ac = { ias: 105, ft: 4500, vs: 0, bank: 0, pitch: 1, hdg: OWNP.hdg, slip: 0 };
if (C2) CAB.add(C2.root);
/*DIALS*/
const dayTex = [];
if (C2) { if (C2.PANEL) { C2.PANEL.tex.encoding = T.sRGBEncoding; C2.PANEL.tex.needsUpdate = true; } DIALS.draw(); DIALS.draw(); DIALS.draw(); C2.root.traverse(o => { if (o.isMesh && o.material && o.material.isMeshBasicMaterial && o.material.map) dayTex.push(o.material); }); const p = C2.root.getObjectByName('propeller'); if (p) p.visible = false; }
const cabH = new T.HemisphereLight(0xdfe9f6, 0x5a5650, 1), cabS = new T.DirectionalLight(0xfff2dd, 1), cabP = new T.PointLight(0xffffff, 0, 3, 1.4); cabS.position.set(4, 6, 3); cabP.position.copy(PEYE).add(V(0.15, 0.32, 0.25)); CAB.add(cabH, cabS, cabP);
// Propellerscheibe: ein Hauch vor der Haube
const PDISC = new T.Mesh(new T.CircleGeometry(0.96, 48), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.05, depthWrite: false, side: T.DoubleSide })); PDISC.position.set(1.35, 0.02, 0); PDISC.rotation.y = Math.PI / 2; CAB.add(PDISC);

/* ---------- Bildfilter ---------- */
const HF = T.HalfFloatType; let RT = null;
const EYU = { tS: { value: null }, uRes: { value: new T.Vector2(1, 1) }, uTan: { value: new T.Vector2(1, 1) }, uG: { value: V(0, 0, -1) }, uCone: { value: -1.35 }, uRod: { value: -4 }, uAd: { value: 4000 }, uDay: { value: 1 }, uBl: { value: 0.16 }, uDef: { value: 0 }, uMove: { value: 0 }, uT: { value: 0 }, uGl: { value: 0 }, uGlC: { value: new T.Color(1, 1, 1) }, uGlD: { value: V(0, 0, -1) }, uAf: { value: 0 }, uAfC: { value: new T.Color(0.4, 1, 0.5) }, uTint: { value: new T.Color(1, 1, 1) }, uSunD: { value: V(0, 0, -1) }, uSunG: { value: 0 }, uFade: { value: 0 } };
const EYM = new T.ShaderMaterial({ uniforms: EYU, depthTest: false, depthWrite: false, glslVersion: T.GLSL3, vertexShader: 'out vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `precision highp float; uniform sampler2D tS; uniform vec2 uRes, uTan; uniform vec3 uG, uGlC, uGlD, uAfC, uTint, uSunD; uniform float uCone, uRod, uAd, uDay, uBl, uDef, uMove, uT, uGl, uAf, uSunG, uFade; in vec2 vU; out vec4 oC;
float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main(){
  vec3 d = normalize(vec3((vU * 2.0 - 1.0) * uTan, -1.0)); float e = degrees(acos(clamp(dot(d, normalize(uG)), -1.0, 1.0)));
  float pxDeg = uRes.y / (2.0 * degrees(atan(uTan.y)));                          // Bildpunkte je Grad
  float r = uBl * max(0.0, e - 1.5) * pxDeg / 15.0 + uDef * pxDeg / 15.0 + uMove * pxDeg * 0.10;   // Radius der Unschärfe in Bildpunkten
  float rn = r + (1.0 - uDay) * (0.10 + 0.012 * e) * pxDeg; vec3 c = vec3(0.0), n = vec3(0.0); float w = 0.0;
  float l1 = log2(max(1.0, r * 0.55)), l2 = log2(max(1.0, rn * 0.55));
  for (int i = 0; i < 16; i++) { float k = sqrt((float(i) + 0.5) / 16.0), a = float(i) * 2.39996 + (1.0 - uDay) * h12(gl_FragCoord.xy) * 6.283; vec2 o = vec2(cos(a), sin(a)) * k / uRes; c += textureLod(tS, vU + o * r, l1).rgb; if (uDay < 0.99) n += textureLod(tS, vU + o * rn, l2).rgb; w += 1.0; }
  c = c / w * uTint; n = n / w * uTint;
  if (uSunG > 0.0) { float s = degrees(acos(clamp(dot(d, uSunD), -1.0, 1.0))); c += uTint * vec3(1.0, 0.95, 0.85) * uSunG * (2.2e4 / (1.0 + s * s * 0.35)); }
  if (uGl > 0.0) { float s = degrees(acos(clamp(dot(d, uGlD), -1.0, 1.0))); vec3 g = uGlC * uGl / (1.0 + s * s * 0.012); c += g; n += g; }
  float Y = dot(c, vec3(0.2126, 0.7152, 0.0722)); vec3 o;
  if (uDay > 0.99) { o = c * 1.32 / (Y + uAd * 0.85 + 1.0); }
  else {
    float tc = pow(10.0, uCone), vis = smoothstep(tc * 0.7, tc * 5.0, Y); vec3 cc = c / max(Y, 1e-6), con = mix(vec3(1.0), cc, smoothstep(tc * 1.5, tc * 14.0, Y)) * pow(Y / (Y + tc * 45.0), 0.72) * vis;
    float dens = smoothstep(0.7, 5.5, e) * (1.0 - 0.45 * smoothstep(20.0, 60.0, e)), tr = pow(10.0, uRod) / max(dens, 1e-3), Q = dot(n, vec3(0.05, 0.55, 0.48));
    float ro = smoothstep(tr * 0.6, tr * 3.0, Q) * pow(Q / (Q + tr * 160.0), 0.62) * smoothstep(0.0, 0.15, dens); vec3 rc = vec3(0.60, 0.76, 0.98) * 0.34 * ro;
    o = con + rc * (1.0 - 0.75 * vis); float nz = h12(gl_FragCoord.xy + fract(uT) * 517.0); o += vec3(0.0045, 0.005, 0.0062) * (0.6 + nz) + (nz - 0.5) * 0.02 * sqrt(ro) * (1.0 - vis);
  }
  if (uAf > 0.0) { float a = uAf * exp(-e * e / 70.0), q = clamp(a * 1.35, 0.0, 1.0); o = mix(o, uAfC * (0.05 + 0.10 * uAf), q); }
  o *= 1.0 - uFade; o = clamp(o, 0.0, 1.0); o = mix(o * 12.92, 1.055 * pow(o, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, o)); oC = vec4(o + (h12(gl_FragCoord.xy + 3.0) - 0.5) / 255.0, 1.0);
}` });
const EYQ = new T.Scene(), qcam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); { const m = new T.Mesh(new T.PlaneGeometry(2, 2), EYM); m.frustumCulled = false; EYQ.add(m); }
function sizeRT() { const v = renderer.getDrawingBufferSize(new T.Vector2()), w = Math.max(2, v.x), h = Math.max(2, v.y); if (RT && RT.width === w && RT.height === h) return; if (RT) RT.dispose(); RT = new T.WebGLRenderTarget(w, h, { type: HF, format: T.RGBAFormat, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, samples: COARSE ? 2 : 4 }); EYU.tS.value = RT.texture; EYU.uRes.value.set(w, h); PTM.uniforms.uPx.value = Math.max(1, h / 700); }

/* ---------- Blick: Azimut und Höhe in Grad zur Nase; springt wie das Auge ---------- */
const GZ = { a: 0, e: -2, ta: 0, te: -2, speed: 0, auto: false };
let headA = 0, pit = -5; const wantPit = () => S.aim === 'in' ? -19 : S.mode === 'look' ? -5 : -9;                                                                         // Kopfdrehung (Grad) für Blicke weit zur Seite
const wantHead = () => S.mode === 'look' && Math.abs(S.brg) > 30 ? Math.sign(S.brg) * 24 : S.mode === 'look' && S.look === 'post' ? -38 : 0;
function setGaze(a, e, now) { GZ.ta = clamp(a, -75, 75); GZ.te = clamp(e, -40, 28); if (now) { GZ.a = GZ.ta; GZ.e = GZ.te; GZ.speed = 0; } dirty = true; }
function stepGaze(dt) { const da = GZ.ta - GZ.a, de = GZ.te - GZ.e, d = Math.hypot(da, de), m = Math.min(d, 420 * dt); if (d > 1e-4) { GZ.a += da / d * m; GZ.e += de / d * m; } const v = dt > 0 ? m / dt : 0; GZ.speed = lerp(GZ.speed, v > 12 ? 1 : 0, 0.5); }
const headOff = V(), qH = new T.Quaternion(), qP = new T.Quaternion();
function camSet() {
  headOff.set(0, 0, 0); if (S.head === 'left') headOff.z = -0.032; if (S.head === 'right') headOff.z = 0.032; if (S.head === 'lean') headOff.set(0.17, -0.01, 0.05);
  qH.setFromAxisAngle(V(0, 1, 0), -headA * DEG); qP.setFromAxisAngle(V(1, 0, 0), pit * DEG);
  ccam.position.copy(PEYE).add(headOff); ccam.quaternion.copy(qH).multiply(FX).multiply(qP); ccam.updateMatrixWorld();
  const ry = (90 - OWNP.hdg) * DEG, qO = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), ry); wcam.position.set(own.x, OWNP.y, own.z).addScaledVector(headOff.clone().applyQuaternion(qO), 0.001); wcam.quaternion.copy(qO).multiply(ccam.quaternion); wcam.updateMatrixWorld();
}
const own = { x: OWNP.x, z: OWNP.z };
// Richtung (Azimut, Höhe zur Nase) in Kamerakoordinaten und zurück
const _d = V(), _q = new T.Quaternion();
const toCam = (a, e, out) => { const A = a * DEG, E = e * DEG; (out || _d).set(Math.cos(A) * Math.cos(E), Math.sin(E), Math.sin(A) * Math.cos(E)); return (out || _d).applyQuaternion(_q.copy(ccam.quaternion).invert()); };
function toAng(nx, ny) { const t = Math.tan(ccam.fov * DEG / 2), v = V(nx * t * ccam.aspect, ny * t, -1).normalize().applyQuaternion(ccam.quaternion); return [Math.atan2(v.z, v.x) / DEG, Math.asin(clamp(v.y, -1, 1)) / DEG]; }
// Umriss der echten Cessna 172 aus einer Richtung (für Versuche und kleines Bild): einmal gezeichnet, dann als Bild
const SIL = {}; function outline(view, color) {
  const k = view + color; if (SIL[k] || !C2) return SIL[k]; const n = 512, rt = new T.WebGLRenderTarget(n, n), sc = new T.Scene(), c = C2.root.clone(true); sc.add(c); sc.overrideMaterial = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, side: T.DoubleSide }); c.traverse(o => { if (o.isMesh && o.material && o.material.transparent && o.material.opacity < 0.2) o.visible = false; });
  const b = new T.Box3().setFromObject(c), m = b.getCenter(V()), q = 5.7, cam = new T.OrthographicCamera(-q, q, q, -q, 0.1, 60); if (view === 'top') { cam.up.set(1, 0, 0); cam.position.set(m.x, m.y + 30, m.z); } else cam.position.set(m.x + 30, m.y, m.z); cam.lookAt(m); const px = new Uint8Array(n * n * 4), a = renderer.getClearAlpha(); renderer.setClearColor(0, 0); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(sc, cam); renderer.readRenderTargetPixels(rt, 0, 0, n, n, px); renderer.setRenderTarget(null); renderer.setClearColor(0, a); rt.dispose();
  const K = document.createElement('canvas'); K.width = K.height = n; const g = K.getContext('2d'), I = g.createImageData(n, n), r = parseInt(color.slice(1), 16); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const s = ((n - 1 - y) * n + x) * 4, d = (y * n + x) * 4; I.data[d] = r >> 16; I.data[d + 1] = r >> 8 & 255; I.data[d + 2] = r & 255; I.data[d + 3] = px[s] > 60 ? 255 : 0; } g.putImageData(I, 0, 0); return SIL[k] = K;
}
const angPx = (a, e) => { const v = toCam(a, e, V()); if (v.z > -0.05) return null; const t = Math.tan(ccam.fov * DEG / 2); return [(v.x / -v.z / t / ccam.aspect + 1) / 2 * stage.clientWidth, (1 - v.y / -v.z / t) / 2 * stage.clientHeight]; };

/* ---------- Zustand der Szene je nach Teil ---------- */
let nt = null, tr = null, det = null, detK = '';
const lookO = () => S.look === 'cross' ? { b: 14, kind: 'cross' } : S.look === 'post' ? { b: POSTB, kind: 'conv' } : { b: S.brg, kind: 'conv' };
const POSTB = -46, DIMP = V();
function detFor() { const k = [S.look, S.brg, S.how].join(); if (k !== detK) { detK = k; det = ['conv'].includes(S.look) && S.how !== 'self' ? R.detect(S.how, lookO()) : null; } return det; }
const GLASS = { none: [1, 1, 1], grey: [0.2, 0.2, 0.2], dark: [0.035, 0.035, 0.035], yellow: [0.62, 0.5, 0.05] };
const flashT = () => S.t;
function lightCab(level, col, lamp, dial) {
  cabH.intensity = level; cabS.intensity = S.mode === 'look' ? level * 1.4 : 0; cabH.color.copy(lin(col)); cabP.intensity = lamp; cabP.color.copy(lin(S.lamp === 'red' ? '#ff1a08' : '#ffffff'));
  dayTex.forEach(m => { m.color.copy(lin(S.mode === 'look' ? '#ffffff' : S.lamp === 'red' && lamp ? '#ff2a14' : '#ffd9a8')).multiplyScalar(dial); });
}
function placePilot(dt, time) {
  const night = S.mode !== 'look', U = EYU; headA = lerp(headA, wantHead(), 1 - Math.exp(-dt * 8)); if (Math.abs(headA - wantHead()) < 0.05) headA = wantHead(); pit = lerp(pit, wantPit(), 1 - Math.exp(-dt * 6));
  if (S.mode === 'look') { const a = OWNP.hdg * DEG, q = S.t * 110 * 0.514444 / 1000; own.x = OWNP.x + Math.sin(a) * q; own.z = OWNP.z - Math.cos(a) * q; } else { own.x = OWNP.x; own.z = OWNP.z; }
  if (night) {                                                                          // Viertelmond, sonst dunkel
    WU.uNight.value = 1; WU.uE.value = 0.016; WU.uAmb.value = 0.012; WU.uFogC.value.setRGB(0.0006, 0.0008, 0.0012); WU.uFogD.value = 0.014; WU.uZen.value.setRGB(0.0001, 0.00014, 0.00024); WU.uGlow.value = 0.35; WU.uEmpty.value = 0; WU.uSunL.value = 0; NLIGHT.visible = true; CLG.visible = false; TRAF.visible = false; U.uDay.value = 0; U.uTint.value.setRGB(1, 1, 1); U.uSunG.value = 0; U.uDef.value = 0;
    const fl = S.mode === 'flash', t = fl ? 40 : S.t, L = R.adapt(t, S.lamp), P = R.adapt(t, S.lamp, true); nt = { open: L, cov: P, use: S.eye === 'covered' && t > R.LAMP + R.LEN ? P : L }; const loss = Math.log10(1 / (1 - R.nightLoss(S.ft, S.smoke, S.oxy) / 100)) * 3;
    let g = 0, on = 0; if (fl) { const s = flashT(); on = s >= R.FLASH_T && s < R.FLASH_T + (S.flash === 'laser' ? 1.6 : 0.35) ? 1 : 0; g = R.glare(s, S.flash); } nt.gl = g; nt.on = on;
    const lamp = !fl && nt.open.lampOn ? (S.lamp === 'white' ? 90 : 26) : 0;
    U.uCone.value = lamp ? -0.9 : nt.use.cone + g * 1.9; U.uRod.value = nt.use.rod + loss + g * 3.6; U.uAf.value = on ? 0 : g; U.uAfC.value.setRGB(...(S.flash === 'laser' ? [0.75, 0.25, 0.7] : [0.55, 0.62, 0.35]));
    U.uGl.value = on * (S.flash === 'laser' ? 260 : 700); U.uGlC.value.setRGB(...(S.flash === 'laser' ? [0.03, 1, 0.12] : [0.85, 0.9, 1])); if (on) U.uGlD.value.copy(S.flash === 'laser' ? toCam(9, -9, V()) : toCam(-6, 8, V()));
    lightCab(0.0025, '#cfe0ff', lamp, lamp ? (S.lamp === 'white' ? 40 : 22) : 0.16);
    const d = dirOf(DIMAZ, -1.6); DIM.position.copy(wcam.position).addScaledVector(d, 9); DIM.scale.setScalar(9 * Math.tan(0.32 * DEG)); DIM.quaternion.copy(wcam.quaternion); DIM.visible = true;
  } else {
    const sun = S.look === 'sun', em = S.look === 'empty', k = sun ? 1.8 : 1; WU.uNight.value = 0; WU.uE.value = 15000 * k; WU.uAmb.value = 6500 * k; WU.uFogC.value.setRGB(...(em ? [7600, 8000, 8300] : [6400 * k, 7600 * k, 9200 * k])); WU.uFogD.value = 0.03; WU.uZen.value.setRGB(1500 * k, 2900 * k, 6600 * k); WU.uGlow.value = 0; WU.uEmpty.value = em ? 1 : 0; WU.uSunL.value = sun ? 1 : 0; NLIGHT.visible = DIM.visible = false; CLG.visible = !em; U.uDay.value = 1; U.uGl.value = U.uAf.value = 0;
    const gl = GLASS[S.glass]; U.uTint.value.setRGB(...gl); const tr0 = gl[1]; U.uAd.value = clamp((sun ? 9000 : 5200) * tr0, 700, 4600); U.uSunG.value = sun ? 1 : 0; if (sun) U.uSunD.value.copy(SUNL.clone().applyQuaternion(_q.copy(wcam.quaternion).invert())); lightCab(sun ? 900 : 1800, '#eef4fb', 0, sun ? 1100 : 2400);
    U.uDef.value = (S.focus === 'near' && em) ? 3.2 : 0;
    const o = lookO(), tt = Math.min(S.t, R.TC - 0.7); tr = R.traffic(tt, o); TRAF.visible = S.look !== 'sun'; TRAF.scale.setScalar(1 + 1.8 * smooth(tr.d, 100, 1500)); const dv = dirOf(tr.b, 0), h = S.look === 'post' ? 0.001 * tr.d * 0.03 : 0; TRAF.position.set(own.x, OWNP.y + h, own.z).addScaledVector(dv, tr.d / 1000);
    // Flugrichtung des anderen: eigene Geschwindigkeit minus Annäherung entlang der Peilung
    const vc = R.closing(o.b), a0 = o.b * DEG; let vx = -Math.sin(a0) * vc, vy = 56.6 - Math.cos(a0) * vc; if (o.kind === 'cross') vx += 14; TRAF.rotation.y = (90 - OWNP.hdg - Math.atan2(vx, vy) / DEG) * DEG; detFor();
    if (S.how !== 'self' && S.look === 'conv') { const g = R.gazeAt(S.t, S.how), seen = det && S.t >= det.t; setGaze(seen ? tr.b : g.g, seen ? 0.2 : S.how === 'stare' ? 0 : 0.2, true); GZ.speed = S.how === 'sweep' && !seen ? 0.9 : g.still < 0.02 && !seen && S.how === 'steps' ? 1 : 0; }
  }
  camSet(); if (S.how === 'self' || S.look !== 'conv' || night) stepGaze(dt); U.uMove.value = GZ.speed; U.uG.value.copy(toCam(GZ.a, GZ.e, V())); U.uT.value = time;
}
function renderPilot() {
  sizeRT(); const f = ccam.aspect < 1.25 ? 64 : 56; if (ccam.fov !== f || wcam.aspect !== ccam.aspect || wcam.fov !== f) { ccam.fov = wcam.fov = f; wcam.aspect = ccam.aspect; ccam.updateProjectionMatrix(); wcam.updateProjectionMatrix(); } const t = Math.tan(f * DEG / 2); EYU.uTan.value.set(t * ccam.aspect, t);
  const tm = renderer.toneMapping; renderer.toneMapping = T.NoToneMapping; renderer.autoClear = false; renderer.setRenderTarget(RT); renderer.setClearColor(0, 1); renderer.clear(); renderer.render(PIL, wcam); renderer.clearDepth(); renderer.render(CAB, ccam); renderer.setRenderTarget(null); renderer.clear(); renderer.render(EYQ, qcam); renderer.toneMapping = tm; renderer.autoClear = true; renderer.setClearColor(0, 0);
}
