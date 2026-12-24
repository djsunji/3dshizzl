// Schatten der tiefen Sonne und Schein der Lampen. Für die Schatten wird jedes Dreieck entlang der Sonnenstrahlen auf die Ebene des Flugplatzes gelegt;
// die Karte merkt sich die Höhe des höchsten Hindernisses auf dem Strahl. So fallen Schatten auf Schnee, Hauswände und auf die Oberseite des Nebels.
const SCH = { rt: new T.WebGLRenderTarget(COARSE ? 1024 : 2048, COARSE ? 1024 : 2048, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false }), key: '', cam: new T.OrthographicCamera(-3e4, 3e4, 3e4, -3e4, 1, 2e4), hs: new T.Scene(), an: 0 };
terrU.tS.value = SCH.rt.texture; SCH.cam.position.set(0, 9000, 0); SCH.cam.rotation.x = -Math.PI / 2; SCH.cam.layers.set(2);
const werfer = (pre, pos) => new T.ShaderMaterial({ uniforms: { uSun: { value: SUN }, uS: terrU.uS }, side: T.DoubleSide, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendEquation: T.MaxEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor,
  vertexShader: `${pre} uniform vec3 uSun; uniform vec4 uS; varying float vH; void main(){ vec3 w = ${pos}; float y = w.y - ${GND}.0; vH = y / 90.0; vec2 u = (w.xz - uSun.xz / uSun.y * y - uS.xy) / uS.z; gl_Position = vec4(u.x, -u.y, 0.0, 1.0); }`, fragmentShader: 'varying float vH; void main(){ gl_FragColor = vec4(vH, 0.0, 0.0, 1.0); }' });
SCH.m = werfer('', '(modelMatrix * ' + '\n#ifdef USE_INSTANCING\n instanceMatrix *\n#endif\n vec4(position, 1.0)).xyz');
{ const h = new T.Mesh(HAUS.m.geometry, werfer('attribute vec4 aO; attribute vec2 aD;', '(vec3(position.x, aO.w > 4.5 ? min(position.y, 1.0) : position.y, position.z) * vec3(aD.x, aD.y, aD.x * 0.7) + aO.xyz)')); h.frustumCulled = false; h.layers.set(2); SCH.hs.add(h); }
const wirft = o => o.traverse(m => { if (m.isMesh && !m.isPoints) m.layers.enable(2); });
wirft(BAU); TREES.im.layers.enable(2);
function schattenKarte() {
  terrU.uS.value.w = SCH.an; if (!SCH.an) return; const v = S.view, R = S.mode === 'lab' ? 150 : v === 'front' ? 190 : v === 'trail' ? 1500 : v === 'over' ? 3400 : v === 'town' ? 1100 : 900;
  const f = _sf; if (go.l) { camera.getWorldDirection(f); f.y = 0; f.normalize().multiplyScalar(R * 0.55).add(camera.position); } else f.copy(controls.target); const q = R / 8, x = Math.round(f.x / q) * q, z = Math.round(f.z / q) * q, on = PLN.g && PLN.g.visible ? PLN.g.position : null;
  const key = [x, z, R, SUN.x.toFixed(3), TREES.n, on ? on.x.toFixed(1) + on.y.toFixed(1) + PLN.two.position.x.toFixed(1) + PLN.two.position.z.toFixed(1) : 0, PLN.park && PLN.park.visible].join(); if (key === SCH.key) return; SCH.key = key; terrU.uS.value.set(x, z, R, SCH.an);
  const tr = TREES.im.visible; TREES.im.visible = tr && S.mode === 'field'; const bg = sky.visible; sky.visible = false; scene.overrideMaterial = SCH.m; renderer.setRenderTarget(SCH.rt); renderer.setClearColor(0, 1); renderer.clear(); renderer.render(scene, SCH.cam); scene.overrideMaterial = null; if (R > 500) renderer.render(SCH.hs, SCH.cam); renderer.setRenderTarget(null); sky.visible = bg; TREES.im.visible = tr;
}
const _sf = V(0, 0, 0);
// Schein der Lampen: Stadt bei jedem vierten Haus, Vorfeld unter den Masten
(function scheinKarte() {
  const N = COARSE ? 1024 : 2048, K = canvasTex(N, N), g = K.g, u = N / GLOW.w, fl = (x, z, r, c) => { const a = (x - GLOW.x) * u + N / 2, b = (z - GLOW.z) * u + N / 2, q = r * u; if (a < -q || b < -q || a > N + q || b > N + q) return; const G = g.createRadialGradient(a, b, 0, a, b, q); G.addColorStop(0, `rgba(${c},.62)`); G.addColorStop(0.3, `rgba(${c},.24)`); G.addColorStop(1, `rgba(${c},0)`); g.fillStyle = G; g.fillRect(a - q, b - q, 2 * q, 2 * q); };
  g.fillStyle = '#000'; g.fillRect(0, 0, N, N); g.globalCompositeOperation = 'lighter'; const C5 = ['200,112,46', '190,150,110', '205,124,56', '140,165,200', '200,112,46'];
  HAUS.L.filter((h, i) => i % 4 === 0).slice(0, 800).forEach((h, i) => fl(h.x + 14, h.z + 14, h.big ? 120 : 85, C5[i % 5])); HAUS.L.forEach((h, i) => { if (i % 4 && h.big) fl(h.x, h.z, 75, '120,78,40'); });
  for (let s = -650; s <= 850; s += 75) { const p = rel(s, 455); fl(p[0], p[1], 110, '185,165,130'); } K.t.minFilter = T.LinearFilter; K.t.generateMipmaps = false; terrU.tG.value = K.t;
})();
