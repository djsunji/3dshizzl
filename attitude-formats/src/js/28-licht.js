// Licht und Umgebung für dieses Modell: tief stehende warme Sonne, Himmel und Felder als Spiegelbild auf dem Flugzeug, Schatten, Leuchtpunkte für die Nacht.
Object.assign(THEME.light, { top: '#1f66c4', hor: '#d3e3ee', bot: '#a9bfcd', hemi: 0.16, key: 1.55 });
Object.assign(THEME.dark, { top: '#060d22', hor: '#33456f', bot: '#10192e', hemi: 0.16, key: 0.75 });
const NIGHT = { top: '#040a1c', hor: '#2f3f6a', bot: '#0d1528', hemi: 0.12, key: 0.55 };
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
keyL.castShadow = true; keyL.position.copy(SUN).multiplyScalar(60); keyL.shadow.mapSize.setScalar(isPhone() ? 1024 : 2048); keyL.shadow.bias = -0.0006; keyL.shadow.normalBias = 0.025; keyL.shadow.radius = 2.5;
Object.assign(keyL.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 20, far: 100 });
// Spiegelbild des Himmels: oben blau, am Horizont hell, unten Felder, dazu die Sonne
function skyEnv(top, hor, gnd, sun, k) {
  const es = new T.Scene(), g = new T.SphereGeometry(40, 48, 32), p = g.attributes.position, c = new Float32Array(p.count * 3), a = lin(top), b = lin(hor), d = lin(gnd), q = new T.Color();
  for (let i = 0; i < p.count; i++) { const h = p.getY(i) / 40; q.copy(b).lerp(h > 0 ? a : d, h > 0 ? Math.pow(h, 0.55) : smooth(-h, 0, 0.16)).multiplyScalar(k); c.set([q.r, q.g, q.b], i * 3); }
  g.setAttribute('color', new T.BufferAttribute(c, 3)); es.add(new T.Mesh(g, new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true })));
  const s = new T.Mesh(new T.CircleGeometry(5, 24), new T.MeshBasicMaterial({ color: lin(sun).multiplyScalar(k * 14), side: T.DoubleSide })); s.position.copy(SUN).multiplyScalar(36); s.lookAt(0, 0, 0); es.add(s);
  const pm = new T.PMREMGenerator(renderer), t = pm.fromScene(es, 0.02).texture; pm.dispose(); return t;
}
const ENVS = { lab: scene.environment }; function makeEnvs() { ENVS.lab = scene.environment; ENVS.day = skyEnv('#2f6fc0', '#dfe9ee', '#5d6b34', '#ffe9c4', 0.8); ENVS.night = skyEnv('#0b1738', '#41568a', '#0a0f16', '#9fb8ff', 0.5); }
makeEnvs(); cv.addEventListener('webglcontextrestored', () => { makeEnvs(); nightOn = null; if (SIM) lights(); });
// Weicher Lichtschein (Positionslichter, Blitzlicht)
const GLOWT = (() => { const K = canvasTex(128, 128), g = K.g, a = g.createRadialGradient(64, 64, 0, 64, 64, 64); a.addColorStop(0, 'rgba(255,255,255,1)'); a.addColorStop(0.09, 'rgba(255,255,255,.85)'); a.addColorStop(0.2, 'rgba(255,255,255,.2)'); a.addColorStop(0.45, 'rgba(255,255,255,.045)'); a.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = a; g.fillRect(0, 0, 128, 128); K.t.needsUpdate = true; return K.t; })();
const glow = (c, s, p, pos) => { const m = new T.Sprite(new T.SpriteMaterial({ map: GLOWT, color: c, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); m.scale.setScalar(s); m.position.set(...pos); m.renderOrder = 8; p.add(m); return m; };
