// Flughafen: Pisten- und Anflugbefeuerung (sichtbar bis zur RVR), PAPI, Windsack, Piste 14 mit Markierungen (aus nebel/, Lichter auch für den Infrarotsensor).

/* ---------- Lichter ---------- */
const LIGHTS = []; // [x, y, z, r, g, b, Grösse, Art] Art: 0 fest, 1 Blitz (Lauffeuer, Phase), 2 PAPI (Übergangswinkel in Grad)
function light(x, n, c, size, kind, k2) { const col = new T.Color(c); LIGHTS.push([x, terrKm(x, n) + 0.0006, -n, col.r, col.g, col.b, size || 1, kind || 0, k2 || 0]); }
{
  const R = R14, W2 = R.w / 2;
  // Schwelle grün, Ende rot
  for (let s = -W2; s <= W2 + 1e-6; s += 0.003) { const [x, n] = on14(0.002, s); light(x, n, '#3dff7a', 1.1); const [x2, n2] = on14(-R.L - 0.002, s); light(x2, n2, '#ff3b30', 0.9); }
  // Randfeuer alle 60 m (die letzten 600 m gelb), Mittellinie alle 15 m (letzte 900 m rot/weiss, letzte 300 m rot)
  for (let d = 0.06; d < R.L - 0.01; d += 0.06) for (const s of [-W2 - 0.003, W2 + 0.003]) { const [x, n] = on14(-d, s); light(x, n, R.L - d < 0.6 ? '#ffd257' : '#fff6e0', 1); }
  for (let d = 0.015, i = 0; d < R.L - 0.005; d += 0.015, i++) { const rest = R.L - d, c = rest < 0.3 ? '#ff4b3e' : rest < 0.9 && i % 2 ? '#ff4b3e' : '#ffffff'; const [x, n] = on14(-d, 0); light(x, n, c, 0.75); }
  // Aufsetzzone: Querbalken aus je 3 Lichtern beidseits, 900 m lang
  for (let d = 0.06; d <= 0.9; d += 0.03) for (const sd of [-1, 1]) for (const k of [0, 1, 2]) { const [x, n] = on14(-d, sd * (0.009 + k * 0.0015)); light(x, n, '#ffffff', 0.7); }
  // Anflugbefeuerung CAT II/III: Mittelreihe 900 m (Querbalken aus 5 Lichtern), Querbalken bei 150 und 300 m, rote Seitenreihen innen 270 m
  for (let d = 0.03; d <= 0.9 + 1e-6; d += 0.03) for (const k of [-2, -1, 0, 1, 2]) { const [x, n] = on14(d, k * 0.00105); light(x, n, '#fff8ea', 1.15); }
  for (const [d, w] of [[0.15, 0.012], [0.3, 0.015]]) for (let s = 0.004; s <= w + 1e-6; s += 0.0015) for (const sd of [-1, 1]) { const [x, n] = on14(d, sd * s); light(x, n, '#fff8ea', 1.1); }
  for (let d = 0.03; d <= 0.27 + 1e-6; d += 0.03) for (const sd of [-1, 1]) for (const k of [0, 1, 2]) { const [x, n] = on14(d, sd * (0.009 + k * 0.0015)); light(x, n, '#ff3b30', 0.95); }
  // Lauffeuer (zweimal pro Sekunde zur Schwelle hin)
  for (let d = 0.9, i = 0; d >= 0.3; d -= 0.03, i++) { const [x, n] = on14(d, 0); LIGHTS.push([x, terrKm(x, n) + 0.002, -n, 1, 1, 1, 2.2, 1, i / 21]); }
  // PAPI links, 300 m hinter der Schwelle: 3.5°, 3.17°, 2.83°, 2.5° (von aussen nach innen)
  [3.5, 3.17, 2.83, 2.5].forEach((a, i) => { const [x, n] = on14(-0.3, -W2 - 0.015 - (3 - i) * 0.009); LIGHTS.push([x, terrKm(x, n) + 0.0008, -n, 1, 1, 1, 1.5, 2, a]); });
  // Randfeuer der anderen Pisten
  for (const Q of [R28, R16]) for (let d = 0; d <= Q.L + 1e-6; d += 0.06) for (const sd of [-1, 1]) { const x = Q.x + Q.ux * d + Q.un * sd * 0.032, n = Q.n + Q.un * d - Q.ux * sd * 0.032; light(x, n, '#fff1d6', 0.8); }
}
const lightGeo = new T.BufferGeometry();
{
  const n = LIGHTS.length, p = new Float32Array(n * 3), c = new Float32Array(n * 3), a = new Float32Array(n * 4);
  LIGHTS.forEach((l, i) => { p.set(l.slice(0, 3), i * 3); c.set(l.slice(3, 6), i * 3); a.set([l[6], l[7], l[8], 0], i * 4); });
  lightGeo.setAttribute('position', new T.BufferAttribute(p, 3)); lightGeo.setAttribute('color', new T.BufferAttribute(c, 3)); lightGeo.setAttribute('aK', new T.BufferAttribute(a, 4));
}
const lightU = share({ uLtTau: { value: 99 }, uPR: { value: renderer.getPixelRatio() }, uOn: { value: 1 }, uLed: { value: 0 } }, ...ALL_U);
const lightMat = new T.ShaderMaterial({ uniforms: lightU, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  vertexShader: `${ATMO_GL}
  uniform float uLtTau; uniform float uPR; uniform float uOn; uniform float uLed; attribute vec3 color; attribute vec4 aK; varying vec3 vC; varying float vA; varying float vHalo;
  void main(){
    vec3 c = color; float a = uOn;
    if (aK.y > 1.5) { vec3 d = cameraPosition - position; float el = degrees(atan(d.y, length(d.xz))); c = el > aK.z ? vec3(1.0, 0.97, 0.92) : vec3(1.0, 0.16, 0.12); }
    if (aK.y > 0.5 && aK.y < 1.5) { float ph = fract(uT * 2.0 - aK.z); a *= (1.0 - smoothstep(0.0, 0.06, ph)) + smoothstep(0.94, 1.0, ph); }
    if (uMode > 0.5) { if (aK.y > 0.5 && aK.y < 1.5) a *= 0.8; c = vec3(1.0); a *= uLed > 0.5 ? 0.0 : 0.85; if (uMode > 1.5) a = 0.0; }
    float tau = tauAB(cameraPosition, position);
    a *= (1.0 - smoothstep(uLtTau * 0.8, uLtTau * 1.25, tau)) * exp(-tau * mix(0.12, 0.25, uNight));
    float d = length(cameraPosition - position);
    vC = c; vA = a; vHalo = max(uNight, step(0.5, uMode));
    gl_PointSize = clamp(aK.x * (2.4 + 0.07 / d) * (1.0 + uNight * 0.9 + (1.0 - uNight) * step(uMode, 0.5) * smoothstep(0.4, 1.5, tau) * 0.9), 1.5, 26.0) * uPR;
    gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
    if (a < 0.01) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  }`,
  fragmentShader: `varying vec3 vC; varying float vA; varying float vHalo;
  void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard;
    float core = (1.0 - smoothstep(0.15, 0.55, r)), halo = (1.0 - r) * (1.0 - r) * (0.25 + 0.45 * vHalo);
    gl_FragColor = vec4(mix(vC, vec3(1.0), core * 0.55) * (core + halo) * vA, 1.0); }` });
const lightPts = new T.Points(lightGeo, lightMat); lightPts.frustumCulled = false; lightPts.renderOrder = 10; scene.add(lightPts);

/* ---------- Windsack (ICAO: 5 Streifen, voll gestreckt ab etwa 15 kt) ---------- */
const WSOCK = new T.Group();
{
  const [x, n] = on14(-0.3, -0.12); WSOCK.position.set(x, terrKm(x, n), -n);
  const m = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: new T.Color(c), roughness: 0.75 }, o));
  const pole = new T.Mesh(new T.CylinderGeometry(0.00006, 0.00009, 0.0065, 8), m('#d8dde4', { metalness: 0.4 })); pole.position.y = 0.00325; WSOCK.add(pole);
  const ring = new T.Mesh(new T.TorusGeometry(0.00045, 0.00004, 6, 20), m('#9aa3ad', { metalness: 0.6 })); ring.rotation.y = Math.PI / 2;
  WSOCK.yaw = new T.Group(); WSOCK.yaw.position.y = 0.0064; WSOCK.add(WSOCK.yaw); WSOCK.yaw.add(ring);
  WSOCK.segs = []; let parent = WSOCK.yaw; const L = 0.0036 / 5;
  for (let i = 0; i < 5; i++) {
    const r0 = 0.00045 - i * 0.00006, r1 = r0 - 0.00006, g = new T.CylinderGeometry(r1, r0, L, 16, 1, true); g.rotateZ(-Math.PI / 2); g.translate(L / 2, 0, 0);
    const piv = new T.Group(); piv.position.x = i ? L : 0; parent.add(piv);
    const s = new T.Mesh(g, m(i % 2 ? '#f6f6f2' : '#ff5a1f', { side: T.DoubleSide })); piv.add(s); WSOCK.segs.push(piv); parent = piv;
  }
  scene.add(WSOCK);
}
let wsDir = 0, wsLift = 0, wsGust = 0, wsNext = 0;
function windsockTick(dt, now) {
  const w = S.W && S.W.wind; if (!w) return;
  let spd = w.spd, dir = w.dir === null ? 0 : w.dir;
  if (w.gust) { if (now > wsNext) { wsGust = Math.random() < 0.45 ? 1 : 0; wsNext = now + 900 + Math.random() * 2400; } spd = lerp(w.spd, w.gust, wsGust * (0.7 + 0.3 * Math.sin(now / 300))); }
  if (w.vrb) dir = (now / 90) % 360 + 40 * Math.sin(now / 2300);
  else if (w.from !== null && w.from !== undefined) { const span = ((w.to - w.from + 360) % 360); dir = (w.from + span / 2 + span / 2 * Math.sin(now / 3100)) % 360; }
  const want = (dir + 180) * DEG, cur = wsDir;
  let d = ((want - cur + Math.PI * 3) % TAU) - Math.PI; wsDir += d * Math.min(1, dt * 1.6);
  wsLift += (clamp(spd / 15, 0, 1) - wsLift) * Math.min(1, dt * 2.2);
  WSOCK.yaw.rotation.y = Math.PI / 2 - wsDir;   // Spitze in Windrichtung abwärts
  const droop = (1 - wsLift) * 78 * DEG, fl = w.calm ? 0 : (0.02 + 0.06 * (w.gust ? 1 : 0)) * wsLift;
  WSOCK.segs.forEach((p, i) => { p.rotation.z = -(i ? droop * 0.14 : droop * 0.42) + Math.sin(now / 140 + i * 1.3) * fl; p.rotation.y = Math.sin(now / 190 + i) * fl * 0.8; });
}


/* ---------- Piste 14 als eigene Fläche: Asphalt, Schwelle, Zahlen, Mittellinie, Aufsetz- und Zielmarken ---------- */
const RWY_FS = `${ATMO_GL}
${LIT_GL}
varying vec3 vW; varying vec4 vC; uniform float uK;
float hh(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
void main(){
  vec3 c = vC.rgb; float mark = step(0.6, c.r);
  if (uMode > 1.5) { c = mark > 0.5 ? vec3(1.0) : vec3(0.2, 0.21, 0.24); gl_FragColor = vec4(c, vC.a); return; }
  if (uMode > 0.5) { gl_FragColor = vec4(fogged(vec3(mark > 0.5 ? 0.32 : 0.4), vW), vC.a); return; }
  float g = texture2D(tN, vW.xz * 21.0).r * 0.6 + texture2D(tN, vW.xz * 90.0).g * 0.4;
  c *= 0.82 + 0.3 * g;
  c *= lightAt(vW, vec3(0.0, 1.0, 0.0)) * 1.1;
  c = fogged(c, vW);
  gl_FragColor = vec4(c, vC.a);
}`;
const RWYM = new T.Group(); scene.add(RWYM);
{
  // Feld zwischen d0 und d1 (m hinter der Schwelle), y0 … y1 (m rechts), alle 25 m dem Gelände nach
  const make = (list, lift, order) => {
    const pos = [], col = [], idx = [];
    for (const [d0, d1, y0, y1, c, a] of list) {
      const n = Math.max(1, Math.ceil((d1 - d0) / 25)), cc = new T.Color(c), m = Math.max(1, Math.ceil((y1 - y0) / 15));
      const base = pos.length / 3;
      for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const p = posOf(-(d0 + (d1 - d0) * i / n), y0 + (y1 - y0) * j / m, 0), [x, z] = [p.x, p.z]; pos.push(x, terrKm(x, -z) + lift, z); col.push(cc.r, cc.g, cc.b, a === undefined ? 1 : a); }
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = base + i * (m + 1) + j; idx.push(q, q + m + 1, q + 1, q + 1, q + m + 1, q + m + 2); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aC', new T.Float32BufferAttribute(col, 4)); g.setIndex(idx);
    // Im undurchsichtigen Durchgang, nach dem Gelände und vor den Flugzeugen: der Tiefenversatz soll nichts überdecken, was auf der Piste steht
    const me = new T.Mesh(g, new T.ShaderMaterial({ uniforms: share({ uK: { value: 1 } }, ...ALL_U), blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4 * order, polygonOffsetUnits: -8 * order,
      vertexShader: 'attribute vec4 aC; varying vec4 vC; varying vec3 vW; void main(){ vC = aC; vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }', fragmentShader: RWY_FS }));
    me.frustumCulled = false; me.renderOrder = order; RWYM.add(me);
  };
  const L = R14.L * 1000, W = '#f2f2ee', A = '#4b4d50';
  make([[-60, L + 60, -37.5, 37.5, '#55584f'], [-55, L + 55, -30, 30, A], [330, 900, -10, 10, '#3e4043', 0.6]], 0.0001, 1);
  const q = [];
  for (const s of [-1, 1]) {
    q.push([0, L, s < 0 ? -29.6 : 28.7, s < 0 ? -28.7 : 29.6, W]);                        // Randlinien
    for (let k = 0; k < 8; k++) { const y = 2.6 + k * 3.3; q.push([6, 36, s < 0 ? -y - 1.8 : y, s < 0 ? -y : y + 1.8, W]); }   // Schwellenbalken
    q.push([400, 460, s < 0 ? -16 : 6, s < 0 ? -6 : 16, W]);                              // Zielmarken
    for (const [d, n] of [[150, 3], [300, 3], [600, 2], [750, 2], [900, 1]]) for (let k = 0; k < n; k++) { const y = 9 + k * 4.5; q.push([d, d + 22.5, s < 0 ? -y - 3 : y, s < 0 ? -y : y + 3, W]); }
  }
  for (let d = 90; d < L - 40; d += 50) q.push([d, d + 30, -0.45, 0.45, W]);              // Mittellinie
  // Zahl «14» (9 m hoch, von vorne zu lesen)
  q.push([48, 57, -4.2, -3.2, W], [54.6, 56, -5.2, -4.2, W]);
  q.push([48, 57, 3.6, 4.6, W], [50.2, 51.4, 1.0, 5.4, W], [51.4, 57, 1.0, 2.0, W]);
  make(q, 0.00013, 2);
}
