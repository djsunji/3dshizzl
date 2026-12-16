// Flughafen: Pisten- und Anflugbefeuerung (sichtbar bis zur RVR), PAPI, Windsack, RVR-Messgeräte, A321neo, Höhenmassstab, Gleitweg.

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
const lightU = share({ uLtTau: { value: 99 }, uPR: { value: renderer.getPixelRatio() }, uOn: { value: 1 }, uAls: { value: 1 } }, ...ALL_U);
const lightMat = new T.ShaderMaterial({ uniforms: lightU, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  vertexShader: `${ATMO_GL}
  uniform float uLtTau; uniform float uPR; uniform float uOn; attribute vec3 color; attribute vec4 aK; varying vec3 vC; varying float vA; varying float vHalo;
  void main(){
    vec3 c = color; float a = uOn;
    if (aK.y > 1.5) { vec3 d = cameraPosition - position; float el = degrees(atan(d.y, length(d.xz))); c = el > aK.z ? vec3(1.0, 0.97, 0.92) : vec3(1.0, 0.16, 0.12); }
    if (aK.y > 0.5 && aK.y < 1.5) { float ph = fract(uT * 2.0 - aK.z); a *= (1.0 - smoothstep(0.0, 0.06, ph)) + smoothstep(0.94, 1.0, ph); }
    float tau = tauAB(cameraPosition, position);
    a *= (1.0 - smoothstep(uLtTau * 0.8, uLtTau * 1.25, tau)) * exp(-tau * 0.25);
    float d = length(cameraPosition - position);
    vC = c; vA = a; vHalo = uNight;
    gl_PointSize = clamp(aK.x * (2.2 + 0.035 / d) * (1.0 + uNight * 0.9), 1.5, 22.0) * uPR;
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

/* ---------- RVR-Messgeräte (Transmissometer) bei Aufsetzzone, Mitte und Ende ---------- */
const RVRS = [['TDZ', -0.3], ['MID', -R14.L / 2], ['END', -R14.L + 0.3]].map(([k, d]) => {
  const [x, n] = on14(d, R14.w / 2 + 0.11), g = new T.Group(); g.position.set(x, terrKm(x, n), -n);
  const mt = new T.MeshStandardMaterial({ color: '#e7ebef', roughness: 0.6, metalness: 0.3 }), dk = new T.MeshStandardMaterial({ color: '#2b3442', roughness: 0.5 });
  for (const o of [-0.0075, 0.0075]) { const p = new T.Mesh(new T.CylinderGeometry(0.0001, 0.0001, 0.0028, 6), mt); p.position.set(o * R14.un, 0.0014, o * R14.ux); g.add(p);
    const b = new T.Mesh(new T.BoxGeometry(0.0007, 0.0005, 0.0005), dk); b.position.set(o * R14.un, 0.0029, o * R14.ux); g.add(b); }
  scene.add(g); return { k, g, d };
});

/* ---------- A321neo (Dejans Modell aus a321neo/src) ---------- */
let A321 = null;
const ownM = new T.Group(); ownM.rotation.order = 'YZX'; scene.add(ownM);
try {
  A321 = window.makeA321(T, renderer, { srgb: false });
  A321.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; });
  A321.ROOT.scale.setScalar(0.001); A321.ROOT.position.set(-(A321.OX - 22.0) * 0.001, -A321.CY * 0.001, 0);
  ownM.add(A321.ROOT);
} catch (e) { console.error('A321', e); const b = new T.Mesh(new T.BoxGeometry(0.044, 0.004, 0.004), new T.MeshStandardMaterial({ color: '#d6246e' })); ownM.add(b); }
const GEAR_Y = 0.0042;  // Rumpfmitte über den Rädern (km)
function setCfg(g, f) {
  if (!A321) return; const key = g.toFixed(2) + '/' + f; if (setCfg.k === key) return; setCfg.k = key;
  const fl = A321.FLAPS[f] || A321.FLAPS[0], e = g < 0.5 ? 4 * g ** 3 : 1 - Math.pow(-2 * g + 2, 3) / 2;
  for (const s of A321.surfs) { let a = 0; if (s.type === 'flap') a = s.sd * fl[1] * DEG; else if (s.type === 'slat') a = -s.sd * fl[2] * DEG; s.piv.quaternion.setFromAxisAngle(s.axis, a); }
  if (A321.gearN) A321.gearN.grp.rotation.z = (1 - e) * 92 * DEG;
  for (const m of A321.gearM) { m.grp.rotation.x = m.sd * (1 - e) * 88 * DEG; m.grp.position.set(m.pv.x, m.pv.y - (1 - e) * 0.3, m.pv.z - m.sd * (1 - e) * 0.6); }
  for (const b of A321.braces) b.visible = g > 0.55;
}

/* ---------- Höhenmassstab an der Schwelle (ft über dem Flugplatz) und Gleitweg ---------- */
const RULER = new T.Group(); scene.add(RULER);
{
  const [x, n] = on14(0.05, -0.42), y0 = ELEV, top = 5000;
  const lines = [{ p: [V(x, y0, -n), V(x, y0 + top * FT, -n)], c: '#0e1b2c', a: 0.9 }];
  for (let f = 500; f <= top; f += 500) { const w = f % 1000 ? 0.05 : 0.11; lines.push({ p: [V(x - w * R14.un, y0 + f * FT, -n - w * R14.ux), V(x + w * R14.un, y0 + f * FT, -n + w * R14.ux)], c: '#0e1b2c', a: 0.9 }); }
  const m = tubes(2.2, 1); m.geometry = tubeGeo(lines); RULER.add(m);
  RULER.base = V(x, y0, -n);
  for (let f = 1000; f <= top; f += 1000) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 48; const g = c.getContext('2d');
    g.font = '700 30px Inter, system-ui, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,0.9)'; g.strokeText(fmt(f), 6, 24); g.fillStyle = '#0e1b2c'; g.fillText(fmt(f), 6, 24);
    const t = new T.CanvasTexture(c), sp = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, sizeAttenuation: false, transparent: true }));
    sp.center.set(-0.1, 0.5); sp.scale.set(0.05, 0.019, 1); sp.position.set(x + 0.13 * R14.un, y0 + f * FT, -n + 0.13 * R14.ux); sp.renderOrder = 80; RULER.add(sp);
  }
}
const GPATH = tubes(2.4, 0.5); GPATH.renderOrder = 12; scene.add(GPATH);
{
  const p = []; for (let d = 0; d <= D0 + 2; d += 0.25) { const [x, n] = on14(d, 0); p.push(V(x, R14.e + TCH + d * Math.tan(GP), -n)); }
  GPATH.geometry = tubeGeo([{ p, c: '#d6246e', a: 0.85, dash: 60 }]);
}
