// Lage in die Szene: Tageszeit, Nebelband (Auslöschung nach Koschmieder, wie nebel/), Nebelmeer von oben, Farben.
// Dazu die Durchgänge für Infrarot (EVS) und Synthetic Vision (SVS).
function sunAt(h) {
  const loc = 16 + h, utc = loc - 1, hr = ((utc % 24) + 24) % 24, N = 349, decl = -23.44 * Math.cos(TAU / 365 * (N + 10)) * DEG, lat = 47.46 * DEG;
  const H = ((hr + 8.55 / 15 + 5 / 60) - 12) * 15 * DEG, el = Math.asin(Math.sin(lat) * Math.sin(decl) + Math.cos(lat) * Math.cos(decl) * Math.cos(H));
  return { el, az: Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(lat) - Math.tan(decl) * Math.cos(lat)) + Math.PI };
}
const sunVec = (el, az) => V(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
const TOD = { day: 19.2, dusk: 16.6, night: 6 };       // Stunden ab 16:00
const VIS = { sigma: 0.2, top: 1, clear: false, night: 0 };
let DECK = null;
function applyLage() {
  const clear = S.rvr >= 5000, sun = sunAt(TOD[S.tod]), dayK = smooth(sun.el / DEG, -6, 4), low = 1 - smooth(sun.el / DEG, 3, 22), C = h => new T.Color(h);
  VIS.clear = clear; VIS.night = 1 - dayK; U.uSun.value.copy(sunVec(Math.max(sun.el, -0.3), sun.az)); U.uNight.value = VIS.night;
  // Sichtweite für dunkle Ziele = RVR / 1.5; Lichter verschwinden bei der RVR
  VIS.sigma = clear ? 3 / 30 : 3 / (S.rvr / 1500); VIS.top = clear ? ELEV + 0.6 : R14.e + S.top / 1000;
  U.uObsBot.value = -5; U.uObsTop.value = VIS.top; U.uLowS.value = VIS.sigma; U.uClrS.value = clear ? 3 / 60 : 3 / 90;
  if (!clear) {
    if (!DECK) DECK = addLayer({ base: 0, top: 0.1, cov: 1, kind: 0, sc: 1 / 16, ox: 0.31, oz: 0.67, dark: -0.85 });
    DECK.base = VIS.top - 0.03; DECK.top = VIS.top + 0.006;
    for (const m of DECK.slices) { m.position.y = DECK.base + (DECK.top - DECK.base) * m.userData.s; const u = m.material.uniforms; u.uLb.value.x = DECK.base; u.uLb.value.y = DECK.top; }
  }
  const nT = C('#03060d'), nH = C('#0f1726'), dT = C('#2f6fc4').lerp(C('#6f8fb8'), low * 0.5), dH = C('#c9ddf1').lerp(C('#f2c9a0'), low * 0.6);
  U.uSkyTop.value.copy(nT).lerp(dT, dayK); U.uSkyHor.value.copy(nH).lerp(dH, dayK);
  const fd = clear ? C('#c8d3df').lerp(dH, 0.4) : C('#c3c9cf'), fn = C('#1c2027').lerp(C('#3a3026'), clear ? 0.1 : 0.35);
  U.uFogC.value.copy(fn).lerp(fd, dayK);
  U.uSunC.value.copy(C('#fff4e2').lerp(C('#ffb56b'), low * 0.6)).multiplyScalar(dayK * (clear ? 1.05 : 0.7));
  U.uAmb.value.copy(C('#8ea2bb').lerp(C('#a5abb2'), clear ? 0 : 0.6)).multiplyScalar(0.62 * (0.13 + 0.87 * dayK)).add(C('#10141c').multiplyScalar(1 - dayK));
  hemiL.intensity = 0.1 + 0.6 * dayK; hemiL.color.copy(U.uSkyHor.value).lerp(C('#ffffff'), 0.4); sunL.intensity = dayK * 0.8; sunL.position.copy(U.uSun.value).multiplyScalar(100);
  scene.environment = dayK > 0.3 ? ENVT : null;
  cabHemi.intensity = 0.12 + 0.55 * dayK; cabSun.intensity = 0.05 + 0.4 * dayK; cabScene.environment = dayK > 0.3 ? ENVT : null;
  terrU.uSnow.value = 0; terrU.uWet.value = clear ? 0 : 0.5;
  lightU.uLed.value = 0; S.W = { wind: { dir: (R14.qfu + 270) % 360, spd: Math.abs(COND().wy) + 5 } };
  dirty = true;
}
/* ---------- Sensor- und Datenbankbild ---------- */
let rtE = null, rtS = null, rtP = null, rtW = null;
const RT = (w, h, o) => new T.WebGLRenderTarget(w, h, Object.assign({ minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false }, o));
function sized(rt, k) { const w = Math.max(2, Math.round(renderer.domElement.width * k)), h = Math.max(2, Math.round(renderer.domElement.height * k)); if (!rt) return RT(w, h); if (rt.width !== w || rt.height !== h) rt.setSize(w, h); return rt; }
const KEEP = ['uObsS', 'uLowS', 'uClrS', 'uObsTop', 'uMode', 'uHaz'], hideInPass = () => [SKY, WSOCK, own];
function pass(mode, rt, cam, opt) {
  const old = KEEP.map(k => U[k].value), fc = U.uFogC.value.clone(), lt = lightU.uLtTau.value, led = lightU.uLed.value, hid = hideInPass().map(o => [o, o.visible]);
  hid.forEach(([o]) => { o.visible = false; }); U.uMode.value = mode;
  if (mode === 1) {
    const r = HZ.evsRange(VIS.clear ? 8000 : S.rvr) / 1000; U.uObsS.value = 4.5 / r; U.uFogC.value.setRGB(0.27, 0.27, 0.27); lightU.uLtTau.value = 4.5; lightU.uLed.value = S.led ? 1 : 0;
  } else { U.uObsS.value = 0; U.uLowS.value = 0; U.uClrS.value = 0; U.uHaz.value = opt && opt.haz ? 1 : 0; U.uAcH.value = own.position.y; lightPts.visible = false; other.userData.v = other.visible; other.visible = false; }
  renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(null);
  if (mode === 2) { lightPts.visible = true; other.visible = other.userData.v; }
  KEEP.forEach((k, i) => { U[k].value = old[i]; }); U.uFogC.value.copy(fc); lightU.uLtTau.value = lt; lightU.uLed.value = led; hid.forEach(([o, v]) => { o.visible = v; });
}
// Vollbild-Rechteck: unscharfe Aussenwelt (Auge auf das Instrumentenbrett eingestellt), Mischbild für CVS
const quadS = new T.Scene(), quadC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quadU = { t: { value: null }, uP: { value: new T.Vector2() } };
quadS.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: quadU, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: 'uniform sampler2D t; uniform vec2 uP; varying vec2 vU; void main(){ vec3 c = vec3(0.0); float n = 0.0; for (int i = -4; i <= 4; i++) for (int j = -4; j <= 4; j++) { float w = exp(-float(i * i + j * j) * 0.12); c += texture2D(t, vU + vec2(float(i), float(j)) * uP).rgb * w; n += w; } gl_FragColor = vec4(c / n, 1.0); }' })));
quadS.children[0].frustumCulled = false;
function drawBlurred() { rtW = sized(rtW, 0.25); renderer.setRenderTarget(rtW); renderer.clear(); renderer.render(scene, camera); renderer.setRenderTarget(null); quadU.t.value = rtW.texture; quadU.uP.value.set(1.3 / rtW.width, 1.3 / rtW.height); renderer.render(quadS, quadC); }
