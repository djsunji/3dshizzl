// Die A321neo (Dejans Modell aus a321neo/src) im Reiseflug, die Druckwellen von der Nase (Unterschall, Schallgeschwindigkeit,
// Überschall mit Machkegel), die Farben der örtlichen Machzahl auf der Flügeloberseite und der Druckpunkt für den Mach Tuck.
const AC_G = group(scene);            // Halter: in jeder Ansicht anders gesetzt
const ACF = group(AC_G);              // Neigung (Mach Tuck, Steigflug) und Rütteln (Buffet)
let A321 = null;
const YC = 3.82;                     // Rumpfmitte über der Radunterkante: der Halter sitzt in der Rumpfmitte
try {
  A321 = window.makeA321(T, renderer);
  A321.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; });
  A321.ROOT.position.set(0, -YC, 0);
  ACF.add(A321.ROOT);
} catch (e) { console.error('A321 ' + (e && e.stack || e)); fail('The aircraft model could not be built. Please reload the page.'); }
// Fahrwerk eingefahren, Klappen null
if (A321) {
  for (const s of A321.surfs) s.piv.quaternion.identity();
  if (A321.gearN) A321.gearN.grp.rotation.z = 92 * DEG;
  for (const m of A321.gearM) { m.grp.rotation.x = m.sd * 88 * DEG; m.grp.position.set(m.pv.x, m.pv.y - 0.3, m.pv.z - m.sd * 0.6); }
  for (const b of A321.braces) b.visible = false;
}
const OX = A321 ? A321.OX : 21.0;
const NOSE = V(OX - 0.05, (A321 ? A321.DIM.noseY : 3.06) - YC, 0); // Nase im Halter
// Höhenruder für die Mach-Trimmung (Ausschlag in Grad, + = Nase hoch)
function setElev(deg) { if (!A321) return; for (const s of A321.surfs) if (s.type === 'elev') s.piv.quaternion.setFromAxisAngle(s.axis, s.sd * (-deg / 10) * 25 * DEG * 0.4); }

/* ---------- Druckwellen: Kreise in einer waagrechten und einer senkrechten Ebene durch die Nase ---------- */
// Im Flugzeug gesehen: alle dt Sekunden geht eine Welle von der Nase aus. Sie wächst mit der Schallgeschwindigkeit a und
// wandert mit der Fluggeschwindigkeit M·a nach hinten. Im Bild verlangsamt: a = 46 m/s.
const WAVE = { a: 46, dt: 0.3, n: 16 };
const waveU = { uT: { value: 0 }, uM: { value: 0.78 }, uA: { value: WAVE.a }, uDt: { value: WAVE.dt }, uDark: { value: 0 } };
const WAVE_FS = `uniform float uT; uniform float uM; uniform float uA; uniform float uDt; uniform float uDark; varying vec2 vQ;
void main(){
  float acc = 0.0, pile = 0.0;
  float ph = mod(uT, uDt);
  for (int k = 0; k < ${WAVE.n}; k++) {
    float age = ph + float(k) * uDt;
    float r = uA * age, cx = -uM * uA * age;
    float d = abs(length(vQ - vec2(cx, 0.0)) - r);
    float fade = 1.0 - age / (uDt * ${WAVE.n}.0);
    float w = 0.55 + 0.012 * r;
    acc += exp(-d * d / (w * w)) * fade * fade;
  }
  // Machkegel im Überschall: die Hüllkurve der Wellen
  if (uM > 1.0) { float mu = asin(1.0 / uM); float x = -vQ.x; float s = abs(vQ.y) * cos(mu) - x * sin(mu); float age = x / (uM * uA); if (x > 0.0) pile = exp(-s * s / 1.2) * (1.0 - smoothstep(0.6, 1.0, age / (uDt * ${WAVE.n}.0))); }
  float edge = 1.0 - smoothstep(0.55, 1.0, max(abs(vQ.x + 200.0) / 280.0, abs(vQ.y) / 190.0));
  float a = (clamp(acc * 0.42, 0.0, 0.8) + pile * 0.9) * edge;
  vec3 c = mix(vec3(0.07, 0.34, 0.78), vec3(0.55, 0.8, 1.0), uDark);
  c = mix(c, vec3(0.88, 0.16, 0.24), clamp(pile, 0.0, 1.0));
  if (a < 0.01) discard;
  gl_FragColor = vec4(c, a);
}`;
function wavePlane(rotX) {
  const m = new T.Mesh(new T.PlaneGeometry(560, 380, 1, 1), new T.ShaderMaterial({
    uniforms: waveU, transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: 'varying vec2 vQ; void main(){ vQ = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: WAVE_FS,
  }));
  m.geometry.translate(-200, 0, 0); m.rotation.x = rotX; m.position.copy(NOSE); m.renderOrder = 2; AC_G.add(m); return m;
}
const WAVE_H = wavePlane(-Math.PI / 2), WAVE_V = wavePlane(0);
WAVE_H.scale.y = -1; // in der waagrechten Ebene: y des Kreises = z der Welt
themeHooks.push(d => { waveU.uDark.value = d ? 1 : 0; });

/* ---------- Druckwellen als Kugelschalen (3D): jede Welle eine durchsichtige Blase, am Rand hell wie eine Seifenblase ---------- */
const SHELL = { n: 15, dt: 0.32 };
const shellGeo = new T.SphereGeometry(1, 72, 36);
const SHELL_VS = 'varying vec3 vN; varying vec3 vV; varying float vX; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * normal); vV = cameraPosition - w.xyz; vX = position.x; gl_Position = projectionMatrix * viewMatrix * w; }';
const SHELL_FS = `uniform float uF; uniform float uDark; uniform float uPile; varying vec3 vN; varying vec3 vV; varying float vX;
void main(){
  float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
  float rim = pow(f, 3.2), front = smoothstep(-0.2, 1.0, vX);
  vec3 c = mix(vec3(0.08, 0.38, 0.86), vec3(0.45, 0.82, 1.0), uDark);
  c = mix(c, mix(vec3(0.86, 0.12, 0.25), vec3(1.0, 0.45, 0.5), uDark), uPile * front * 0.8);
  float a = (rim * 0.5 + 0.01 + 0.12 * uPile * front * rim) * uF;
  gl_FragColor = vec4(c + vec3(0.25) * pow(f, 8.0), a);
}`;
const SHELLS = [...Array(SHELL.n)].map(() => {
  const u = { uF: { value: 0 }, uDark: waveU.uDark, uPile: { value: 0 } };
  const m = new T.Mesh(shellGeo, new T.ShaderMaterial({ uniforms: u, vertexShader: SHELL_VS, fragmentShader: SHELL_FS, transparent: true, depthWrite: false, side: T.DoubleSide }));
  m.renderOrder = 2; m.frustumCulled = false; AC_G.add(m); m.userData.u = u; return m;
});
// Machkegel über M 1: durchsichtiger Kegel, Spitze an der Nase
const coneU = { uDark: waveU.uDark, uA: { value: 0 } };
const machCone = new T.Mesh(new T.ConeGeometry(1, 1, 96, 1, true), new T.ShaderMaterial({ uniforms: coneU, transparent: true, depthWrite: false, side: T.DoubleSide,
  vertexShader: 'varying vec3 vN; varying vec3 vV; varying float vY; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * normal); vV = cameraPosition - w.xyz; vY = position.y; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: 'uniform float uDark; uniform float uA; varying vec3 vN; varying vec3 vV; varying float vY; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vV))); float a = (pow(f, 2.5) * 0.32 + 0.02) * uA * smoothstep(-0.5, 0.2, vY); gl_FragColor = vec4(mix(vec3(0.86, 0.12, 0.25), vec3(1.0, 0.5, 0.55), uDark), a); }' }));
machCone.rotation.z = Math.PI / 2; machCone.renderOrder = 2; AC_G.add(machCone);
function placeShells(t, M, show) {
  const ph = t % SHELL.dt, life = SHELL.dt * SHELL.n, pile = smooth(M, 0.9, 1.0);
  SHELLS.forEach((m, k) => {
    const age = ph + k * SHELL.dt, r = WAVE.a * age;
    m.visible = show; if (!show) return;
    m.position.set(NOSE.x - M * WAVE.a * age, NOSE.y, NOSE.z); m.scale.setScalar(Math.max(0.05, r));
    const fade = 1 - age / life; m.userData.u.uF.value = fade * fade * smooth(age, 0, 0.18); m.userData.u.uPile.value = pile;
  });
  // Kegel: Halbwinkel mu, Länge bis zur ältesten Welle
  const on = show && M > 1.0;
  machCone.visible = on;
  if (on) { const L = M * WAVE.a * life * 0.85, R = L * Math.tan(Math.asin(1 / M)); machCone.scale.set(R, L, R); machCone.position.set(NOSE.x - L / 2, NOSE.y, NOSE.z); coneU.uA.value = smooth(M, 1.0, 1.08); }
}

/* ---------- Kondensstreifen: nur in kalter Luft (etwa unter −40 °C), weiten sich hinter den Triebwerken auf ---------- */
const trailU = { uT: { value: 0 }, uSp: { value: 36 }, uDark: waveU.uDark, uA: { value: 0 } };
const TRAIL_L = 520;
const trailGeo = (() => { const g = new T.CylinderGeometry(1, 1, 1, 28, 120, true); g.rotateZ(Math.PI / 2); g.translate(-0.5, 0, 0); return g; })();
const TRAIL_VS = `varying vec2 vQ; varying vec3 vN; varying vec3 vV; void main(){
  vec3 p = position; float s = -p.x; float r = mix(0.3, 6.5, pow(s, 0.85));
  vec3 q = vec3(p.x * ${TRAIL_L}.0, p.y * r, p.z * r);
  vec4 w = modelMatrix * vec4(q, 1.0); vN = normalize(mat3(modelMatrix) * vec3(0.0, p.y, p.z)); vV = cameraPosition - w.xyz;
  vQ = vec2(s, atan(p.z, p.y)); gl_Position = projectionMatrix * viewMatrix * w; }`;
const TRAIL_FS = `uniform float uT; uniform float uSp; uniform float uDark; uniform float uA; varying vec2 vQ; varying vec3 vN; varying vec3 vV;
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
void main(){
  float s = vQ.x, x = s * ${TRAIL_L}.0 + uT * uSp;
  float n = n2(vec2(x * 0.09, vQ.y * 1.3)) * 0.6 + n2(vec2(x * 0.27, vQ.y * 3.1)) * 0.4;
  float edge = abs(dot(normalize(vN), normalize(vV)));
  float a = uA * smoothstep(0.02, 0.07, s) * (1.0 - smoothstep(0.45, 1.0, s)) * smoothstep(0.05, 0.6, edge) * (0.55 + 0.6 * n) * (1.0 - 0.55 * s);
  gl_FragColor = vec4(mix(vec3(1.0), vec3(0.78, 0.84, 0.95), uDark), a * 0.7);
}`;
const TRAILS = A321 ? [1, -1].map(sd => {
  const m = new T.Mesh(trailGeo, new T.ShaderMaterial({ uniforms: trailU, vertexShader: TRAIL_VS, fragmentShader: TRAIL_FS, transparent: true, depthWrite: false, side: T.DoubleSide }));
  m.position.set(OX - (A321.XL + 4.2), A321.YE - YC - 0.1, sd * A321.ZE); m.renderOrder = 1; m.frustumCulled = false; ACF.add(m); return m;
}) : [];
function placeTrails(t, M, sat, show) {
  const a = show ? smooth(-sat, 38, 46) : 0;
  trailU.uT.value = t; trailU.uSp.value = M * WAVE.a; trailU.uA.value = a;
  TRAILS.forEach(m => { m.visible = a > 0.01; });
}

/* ---------- Örtliche Machzahl auf der Oberseite der Flügel ---------- */
// Gitter über die Flügeloberseite (Spannweite × Sehne), Farben aus dem Profilschnitt (superkritisch), zur Spitze und zur Wurzel schwächer
const WDEC = { nu: 26, nv: 44, meshes: [] };
const FV = [...Array(WDEC.nv + 1)].map((_, j) => 0.5 - 0.5 * Math.cos(j / WDEC.nv * Math.PI));
if (A321) for (const sd of [1, -1]) {
  const Wg = A321.W[sd], pos = [], idx = [], s0 = 2.0, s1 = 16.5;
  for (let i = 0; i <= WDEC.nu; i++) { const s = lerp(s0, s1, i / WDEC.nu); for (let j = 0; j <= WDEC.nv; j++) { const p = Wg.pt(s, FV[j], 1); pos.push(p.x, p.y + 0.025, p.z); } }
  for (let i = 0; i < WDEC.nu; i++) for (let j = 0; j < WDEC.nv; j++) { const a = i * (WDEC.nv + 1) + j, b = a + 1, c = a + WDEC.nv + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(pos.length), 3)); g.setIndex(idx);
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.88, side: T.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.renderOrder = 3; A321.ROOT.add(m); WDEC.meshes.push(m);
}
const _rgb = [0, 0, 0];
function paintWing(sec) {
  for (const m of WDEC.meshes) {
    const col = m.geometry.attributes.color;
    for (let i = 0; i <= WDEC.nu; i++) {
      const u = i / WDEC.nu, k = smooth(u, 0, 0.12) * (1 - 0.35 * smooth(u, 0.75, 1)); // Wurzel und Spitze etwas schwächer
      for (let j = 0; j <= WDEC.nv; j++) {
        const f = FV[j], mlSurf = mlAt(sec.U, f), ml = sec.M + (mlSurf - sec.M) * k;
        machRGB(ml, _rgb); const o = (i * (WDEC.nv + 1) + j) * 3; col.array[o] = _rgb[0]; col.array[o + 1] = _rgb[1]; col.array[o + 2] = _rgb[2];
      }
    }
    col.needsUpdate = true;
  }
}
// örtliche Machzahl einer Seite an der Stelle f (0 … 1) aus der Tabelle
function mlAt(side, f) {
  const xs = XS_F, n = xs.length; let i = 1; while (i < n - 1 && xs[i] < f) i++;
  const a = xs[i - 1], b = xs[i], u = (f - a) / Math.max(1e-6, b - a);
  if (side.xs !== null && side.xs > a && side.xs <= b) return f <= side.xs ? side.ml[i - 1] : side.ml[i];
  return side.ml[i - 1] + (side.ml[i] - side.ml[i - 1]) * u;
}

/* ---------- Druckpunkt, Schwerpunkt und Höhenleitwerk für den Mach Tuck ---------- */
const TUCK = group(A321 ? A321.ROOT : ACF);
const MACS = (() => { if (!A321) return { s: 7, xle: 19.5 }; let s = 0; for (; s < 17; s += 0.01) if (A321.W[1].pl(s).c <= AC.MAC) break; return { s, xle: A321.W[1].pl(s).xle }; })();
const XCG = st => OX - (MACS.xle + st * AC.MAC);  // Station in Prozent MAC → x im Bild
const liftA = arrow(C.green, 0.22), tailA = arrow(C.orange, 0.16), wtA = arrow('#5a6b80', 0.2);
TUCK.add(liftA, tailA, wtA);
const cgBall = mesh(new T.SphereGeometry(0.45, 24, 16), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 }), TUCK);
{ const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#111'; g.fillRect(0, 0, 32, 32); g.fillRect(32, 32, 32, 32); cgBall.material.map = new T.CanvasTexture(c); }
const momArc = tubes(5); TUCK.add(momArc);
const XHT_ = OX - 41.0; // Höhenleitwerk etwa bei Station 41.0 (Druckpunkt Höhenleitwerk)
function placeTuck(sec, trimOn) {
  const xcp = sec.xcp, xc = XCG(xcp), yW = A321 ? A321.WY0 + MACS.s * A321.WDH + 0.4 : 3;
  const xg = XCG(0.25), Ltot = 7;
  // Momentengleichgewicht um den Schwerpunkt: Lw·(xcg−xcp) = Lt·(xht−xcg) (Abtrieb positiv nach unten)
  const arm = xg - xc, armT = xg - XHT_, Lt = Ltot * arm / Math.max(1, armT);
  liftA.set(V(xc, yW, 0), V(0, 1, 0), Ltot + Math.max(0, Lt));
  wtA.set(V(xg, 3.5, 0), V(0, -1, 0), 5.5);
  const tl = Math.abs(Lt) * 2.2; tailA.set(V(XHT_, Lt > 0 ? 6.0 : 4.9, 0), V(0, Lt > 0 ? -1 : 1, 0), Math.max(0.6, tl));
  cgBall.position.set(xg, 3.6, 0);
  // Pfeil für das Moment (rot: Nase senkt sich, wenn nicht getrimmt)
  const tuck = Math.max(0, xcp - (sec.foil === 'super' ? 0.34 : 0.27));
  const show = tuck > 0.005 && !trimOn, pts = [];
  if (show) { const r = 4.5, ang = Math.min(1.6, tuck * 9); for (let k = 0; k <= 24; k++) { const a = Math.PI * 0.5 + ang * (k / 24); pts.push(V(xg + Math.cos(a) * r * 1.4, 3.3 + Math.sin(a) * r, 2.2)); } }
  tubeGeo(show ? [{ p: pts, c: C.red, a: 0.95 }] : [], momArc.geometry); momArc.visible = show;
  return tuck;
}
