// Welt: grosser Boden mit Land und Meer (Shader, weit bis zum Horizont), weiche Wolken, Entfernungsmarken, Startlinie,
// zwei Pisten mit Hügelkette für den Steigflug, der Flugplatz für den Gleitflug und die Funkfeuer der Warteschleifen.
const WORLD = group(scene);

/* ---------- Boden: Land, Felder und Meer aus Rauschen in Weltkoordinaten ---------- */
const groundU = {
  uLand: { value: new T.Color() }, uLand2: { value: new T.Color() }, uForest: { value: new T.Color() }, uSea: { value: new T.Color() }, uSea2: { value: new T.Color() },
  uFog: { value: new T.Color() }, uFogN: { value: 300 }, uFogF: { value: 3000 }, uSun: { value: SUN }, uLight: { value: 1 },
};
const ground = new T.Mesh(new T.PlaneGeometry(9000, 6000, 1, 1).rotateX(-Math.PI / 2).translate(1400, 0, 0), new T.ShaderMaterial({
  uniforms: groundU, depthWrite: true,
  vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform vec3 uLand; uniform vec3 uLand2; uniform vec3 uForest; uniform vec3 uSea; uniform vec3 uSea2; uniform vec3 uFog; uniform float uFogN; uniform float uFogF; uniform float uLight;
varying vec3 vW;
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), u.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), u.x), u.y); }
float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 6; i++) { s += a * vn(p); p = p * 2.03 + vec2(7.3, 1.9); a *= 0.5; } return s; }
void main(){
  vec2 p = vW.xz;
  float d = length(cameraPosition - vW);
  // Kontinente: grosses Rauschen; in der Nähe der Flugplätze (x −40 … 140) immer Land
  float c = fbm(p / 420.0 + vec2(3.1, 8.7)) + 0.22 * smoothstep(260.0, 60.0, length(vec2(max(0.0, abs(p.x - 50.0) - 90.0), p.y)));
  float land = smoothstep(0.47, 0.5, c);
  // Felder, Wald und Dörfer: kleines Rauschen, mit der Entfernung ausgeblendet (sonst flimmert es)
  float near = 1.0 - smoothstep(30.0, 160.0, d);
  float fl = vn(floor(p * 2.2) + 0.5), fo = smoothstep(0.55, 0.7, fbm(p / 6.0 + 11.0));
  vec3 lc = mix(uLand, uLand2, mix(0.5, fl, near) * 0.7 + 0.3 * fbm(p / 60.0));
  lc = mix(lc, uForest, fo * 0.8);
  vec3 sc = mix(uSea2, uSea, smoothstep(0.47, 0.3, c));
  float shore = smoothstep(0.47, 0.5, c) - smoothstep(0.5, 0.52, c);
  vec3 col = mix(sc, lc, land) + vec3(0.12, 0.1, 0.05) * shore * uLight;
  col *= 0.86 + 0.14 * vn(p / 25.0);
  col *= uLight;
  float f = smoothstep(uFogN, uFogF, d);
  gl_FragColor = vec4(mix(col, uFog, f), 1.0);
}`,
}));
ground.renderOrder = -5; WORLD.add(ground);

/* ---------- Wolken: Haufenwolken unter den Reiseflughöhen, dichter rund um die Flugplätze ---------- */
const CLOUD = makePuffWolken(T, { top: '#ffffff', bottom: '#93a1b4', fogColor: '#c9d6e4', fogDensity: 0.0009, opacity: 0.95 });
WORLD.add(CLOUD.mesh);
(function clouds() {
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, P = [];
  const cu = (x, z, ft, w) => { const y = Y(ft), n = 4 + Math.floor(r() * 5); for (let k = 0; k < n; k++) { const a = r() * TAU, q = r() * w; P.push([x + Math.cos(a) * q, y + r() * w * 0.45 + (k === 0 ? w * 0.3 : 0), z + Math.sin(a) * q * 0.8, w * (0.45 + r() * 0.4), 0.75 + r() * 0.25]); } };
  for (let i = 0; i < 260; i++) { const x = -60 + r() * 3000, z = (r() - 0.5) * 260; if ((Math.abs(z) < 34 && r() < 0.6) || (x < 130 && Math.abs(z) < 40)) continue; cu(x, z, 3500 + r() * 4500, 2.2 + r() * 3.2); }
  for (let i = 0; i < 90; i++) { const x = -15 + r() * 150, z = (r() - 0.5) * 70; if ((Math.abs(z) < 30 && x < 34) || (Math.abs(z) < 14 && x < 120)) continue; cu(x, z, 3000 + r() * 3500, 0.9 + r() * 1.3); }
  CLOUD.set(P);
})();

/* ---------- Marken für den Reiseflug: Startlinie und alle 100 NM eine Linie quer über die Bahnen ---------- */
const TICKS = group(WORLD), tickMesh = tubes(1.6), tickBig = tubes(3);
TICKS.add(tickMesh); TICKS.add(tickBig);
const tickLabels = [];
function buildTicks(maxD, zw, every, y) {
  const a = [], b = [];
  for (let d = 0; d <= maxD + 1e-6; d += every) (d % (every * 5) === 0 ? b : a).push({ p: seg(V(d, y, -zw), V(d, y, zw), 12), c: d === 0 ? '#ffffff' : '#ffffff', a: d % (every * 5) === 0 ? 0.85 : 0.45 });
  // Mittellinien der Bahnen am Boden
  tickMesh.geometry = tubeGeo(a, tickMesh.geometry); tickBig.geometry = tubeGeo(b, tickBig.geometry);
  tickLabels.forEach((o, k) => { o.d0 = k * every * 5; o.on = o.d0 <= maxD + 1e-6; });
}
for (let k = 0; k <= 8; k++) tickLabels.push(label(k ? fmt(k * 500) + ' NM' : 'Start', '', '#ffffff', () => V(tickLabels[k].d0, TICKS.userData.y || 0, laneSpan() + 5), () => TICKS.visible && tickLabels[k].on, 8));

/* ---------- Flugplatz mit zwei Parallelpisten und Hügelkette (Steigflug) ---------- */
const AIRP = group(WORLD);
const RWY_Z = 0.85, RWY_L = 1.75;
function runway(parent, x0, x1, z, w) {
  const g = group(parent), L = x1 - x0;
  mesh(new T.BoxGeometry(L, 0.004, w), mStd('#2c3138', { roughness: 0.85 }), g, [(x0 + x1) / 2, 0.003, z]);
  mesh(new T.BoxGeometry(L * 0.94, 0.0046, w * 0.06), new T.MeshBasicMaterial({ color: '#f1f3f5' }), g, [(x0 + x1) / 2, 0.004, z]);
  for (const e of [x0, x1]) for (let k = -3; k <= 3; k++) mesh(new T.BoxGeometry(L * 0.025, 0.0046, w * 0.08), new T.MeshBasicMaterial({ color: '#f1f3f5' }), g, [e + (e === x0 ? 1 : -1) * L * 0.03, 0.004, z + k * w * 0.12]);
  return g;
}
const apronMat = mStd('#7f8a7a', { roughness: 1 });
mesh(new T.BoxGeometry(RWY_L + 0.8, 0.002, RWY_Z * 2 + 0.7), apronMat, AIRP, [-RWY_L / 2, 0.001, 0]);
runway(AIRP, -RWY_L, 0, -RWY_Z, 0.07); runway(AIRP, -RWY_L, 0, RWY_Z, 0.07);
mesh(new T.BoxGeometry(0.5, 0.06, 0.16), mStd('#d9dde3'), AIRP, [-RWY_L / 2, 0.03, 0]);                    // Terminal
mesh(new T.CylinderGeometry(0.02, 0.026, 0.14, 10), mStd('#e7eaee'), AIRP, [-RWY_L * 0.3, 0.07, 0.08]);     // Turm
mesh(new T.CylinderGeometry(0.05, 0.05, 0.03, 10), mStd('#9fb3c8', { metalness: 0.3 }), AIRP, [-RWY_L * 0.3, 0.15, 0.08]);
// Hügelkette quer über beide Steigflugbahnen: Höhe (ft über dem Platz) aus dem Regler, Lage OBX NM nach dem Pistenende
const OBX = 6;
const ridge = new T.Mesh(new T.BufferGeometry(), mStd('#ffffff', { roughness: 0.95, vertexColors: true, envMapIntensity: 0.4 }));
AIRP.add(ridge);
function buildRidge(hft) {
  const nx = 26, nz = 40, pos = [], col = [], idx = [], H = Y(hft), c = new T.Color(), cg = new T.Color('#7d9a55'), cr = new T.Color('#9c9385'), cs = new T.Color('#f4f6f8');
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const u = i / nx * 2 - 1, v = j / nz * 2 - 1, x = OBX + u * 2.2, z = v * 6;
    const prof = Math.pow(Math.max(0, 1 - u * u), 1.6) * (0.82 + 0.18 * Math.cos(v * 5.1 + 1) * Math.cos(v * 2.3)) * (1 - Math.pow(Math.abs(v), 6));
    const h = H * prof * (0.9 + 0.1 * Math.sin(x * 9.1 + z * 3.7) * Math.cos(z * 5.3)); pos.push(x, h, z);
    c.copy(cg).lerp(cr, smooth(prof, 0.45, 0.8)).lerp(cs, smooth(prof, 0.9, 0.98) * 0.8); col.push(c.r, c.g, c.b);
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, d = a + nx + 1, e = d + 1; idx.push(a, d, b, b, d, e); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  ridge.geometry.dispose(); ridge.geometry = g;
}
// Ridge-Spitze (Bild) für das Schild
const ridgeTop = () => V(OBX, Y(S.climb.ob) + 0.15, -4.6);

/* ---------- Flugplatz für den Gleitflug ---------- */
const GLX = 92;
const GLAP = group(WORLD);
mesh(new T.BoxGeometry(3.2, 0.002, 1.2), apronMat, GLAP, [GLX + 1.2, 0.001, 0]);
runway(GLAP, GLX, GLX + 2.2, 0, 0.12);
mesh(new T.BoxGeometry(0.5, 0.06, 0.16), mStd('#d9dde3'), GLAP, [GLX + 1.1, 0.03, 0.45]);

/* ---------- Funkfeuer der Warteschleifen (VOR-Häuschen mit Ring am Boden) ---------- */
const FIXES = group(WORLD), fixList = [];
function fixAt(x, z) {
  let f = fixList.find(o => !o.used); if (!f) {
    const g = group(FIXES); mesh(new T.CylinderGeometry(0.12, 0.12, 0.05, 20), mStd('#f2f4f7'), g, [0, 0.025, 0]);
    mesh(new T.CylinderGeometry(0.018, 0.018, 0.16, 8), mStd('#c5ccd6'), g, [0, 0.11, 0]);
    const ring = mesh(new T.TorusGeometry(0.6, 0.03, 6, 48), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6 }), g, [0, 0.02, 0], [Math.PI / 2, 0, 0]);
    f = { g, ring, used: false }; fixList.push(f);
  }
  f.used = true; f.g.visible = true; f.g.position.set(x, 0, z); return f;
}
function clearFixes() { fixList.forEach(f => { f.used = false; f.g.visible = false; }); }

/* ---------- Hell und dunkel ---------- */
themeHooks.push(d => {
  groundU.uLand.value.set(d ? '#2b3b2b' : '#7f9a58'); groundU.uLand2.value.set(d ? '#3a4330' : '#a6a868'); groundU.uForest.value.set(d ? '#1d2b1f' : '#47663a');
  groundU.uSea.value.set(d ? '#0c1d33' : '#2e6a9c'); groundU.uSea2.value.set(d ? '#14304e' : '#4d8fbd');
  groundU.uFog.value.set(TH.fog); groundU.uLight.value = d ? 0.75 : 1;
  CLOUD.uniforms.uTop.value.set(d ? '#9aa8bd' : '#ffffff'); CLOUD.uniforms.uBot.value.set(d ? '#334058' : '#93a1b4'); CLOUD.uniforms.uFog.value.set(TH.fog);
  if (CLOUD.uniforms.uTop.value.convertSRGBToLinear) { CLOUD.uniforms.uTop.value.convertSRGBToLinear(); CLOUD.uniforms.uBot.value.convertSRGBToLinear(); CLOUD.uniforms.uFog.value.convertSRGBToLinear(); }
  apronMat.color.set(d ? '#3c4438' : '#7f8a7a');
});
// Nebel nach Entfernung der Kamera zum Ziel: nahe Bilder klar, weite Bilder mit Dunst am Horizont
function setFog() {
  const d = camera.position.distanceTo(controls.target);
  groundU.uFogN.value = Math.max(40, d * 1.4); groundU.uFogF.value = Math.max(200, d * 7);
  CLOUD.uniforms.uFogD.value = 0.9 / Math.max(60, d * 5);
}
