// Umgebung des Vorfelds: Himmel mit Dunst, Gras mit Mähstreifen, Rollweg und Piste, Wald und Hügel am Horizont,
// Lichtmasten und ein zweiter A321neo am Nachbarstand mit eigener Brücke. Alles nur Kulisse, ohne Beschriftung.
const LINEUP = -1560;                              // Startpunkt auf der Piste (x)
const ENV = new T.Group(); APR.add(ENV);

/* ---------- Himmel und Dunst ---------- */
const skyMat = new T.ShaderMaterial({
  uniforms: { uTop: { value: new T.Color() }, uHor: { value: new T.Color() }, uLow: { value: new T.Color() }, uSun: { value: V(0.35, 1, 0.55).normalize() } },
  vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform vec3 uTop, uHor, uLow, uSun; varying vec3 vD;
    void main(){ float h = vD.y; vec3 c = h > 0.0 ? mix(uHor, uTop, pow(smoothstep(0.0, 0.6, h), 0.7)) : mix(uHor, uLow, smoothstep(0.0, -0.08, h));
      float s = max(dot(vD, uSun), 0.0); c += vec3(1.0, 0.92, 0.75) * (pow(s, 60.0) * 0.5 + pow(s, 6.0) * 0.08);
      gl_FragColor = linearToOutputTexel(vec4(c, 1.0)); }`,
  side: T.BackSide, depthWrite: false, fog: false,
});
const sky = new T.Mesh(new T.SphereGeometry(14500, 48, 24), skyMat); sky.renderOrder = -10; ENV.add(sky);
const apronFog = new T.Fog(0xdfe8f1, 500, 12000);

/* ---------- Gras mit Mähstreifen ---------- */
const grassTex = (() => {
  const t = canvasTex(512, 512), g = t.g; let sd = 11; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? 'rgba(0,0,0,.06)' : 'rgba(255,255,255,.05)'; g.fillRect(0, i * 128, 512, 128); }
  for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,255,230' : '20,40,10'},${0.04 + r() * 0.08})`; g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3); }
  t.t.wrapS = t.t.wrapT = T.RepeatWrapping; t.t.needsUpdate = true; return t.t;
})();
[grass, grassSq].forEach((m, i) => { const tx = grassTex.clone(); tx.needsUpdate = true; tx.repeat.set(i ? 6 : 560, i ? 6 : 560); m.material.map = tx; m.material.needsUpdate = true; });
// Ausserhalb des Flughafens Felder statt Rasen
const uFeld = { value: 1 };
grass.material.onBeforeCompile = s => {
  s.uniforms.uFeld = uFeld;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vKm;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvKm = vec2(position.x, -position.y) * 0.001;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vKm; uniform float uFeld;\n' + ACKER_GLSL)
    .replace('#include <map_fragment>', `#include <map_fragment>
      { vec2 e = abs(vKm - vec2(0.2, 0.12)) - vec2(2.25, 0.62); float px = max(fwidth(vKm.x), fwidth(vKm.y)), k = smoothstep(-0.004 - px, 0.004 + px, max(e.x, e.y));
        if (k > 0.0) { vec3 f = acker(vKm + 40.0, px); diffuseColor.rgb = mix(diffuseColor.rgb, f * uFeld, k); } }`);
};
// Bodenschichten sauber stapeln, auch von weit weg ohne Flackern
const layer = (m, k) => { m.material.polygonOffset = true; m.material.polygonOffsetFactor = m.material.polygonOffsetUnits = k; };
layer(grass, 10); layer(grassSq, 12);

/* ---------- Parallelrollweg und Piste hinter dem Vorfeld (z > 0) ---------- */
function stripTex(w, h, paint) { const t = canvasTex(w, h); paint(t.g, w, h); t.t.needsUpdate = true; return t.t; }
const rwyTex = stripTex(4096, 128, (g, w, h) => {
  g.fillStyle = '#4a4f57'; g.fillRect(0, 0, w, h);
  let sd = 5; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},${0.03 + r() * 0.05})`; g.fillRect(r() * w, r() * h, 2, 2); }
  const m = w / 3700;                                                  // Pixel pro Meter längs
  g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(0, 4, w, 2.4); g.fillRect(0, h - 6.4, w, 2.4);
  for (let x = 200; x < 3500; x += 50) g.fillRect(x * m, h / 2 - 1.2, 30 * m, 2.4);                  // Mittellinie
  [0, 1].forEach(e => { for (let k = 0; k < 8; k++) { const y = 14 + k * 13 + (k > 3 ? 4 : 0); g.fillRect(e ? w - 60 * m : 6 * m, y, 45 * m, 7); } });   // Schwellen
  [400, 3300].forEach(x => { g.fillRect(x * m, 22, 45 * m, 22); g.fillRect(x * m, h - 44, 45 * m, 22); });               // Zielpunkt
  g.fillStyle = 'rgba(20,20,20,.25)'; for (let i = 0; i < 40; i++) { const x = (r() < 0.5 ? 300 + r() * 500 : 2900 + r() * 500) * m; g.fillRect(x, h / 2 - 20 + r() * 40, 80 * m, 3); }   // Reifenabrieb
});
const rwy = new T.Mesh(new T.PlaneGeometry(3700, 60), new T.MeshStandardMaterial({ map: rwyTex, roughness: 0.9 })); rwy.rotation.x = -Math.PI / 2; rwy.position.set(200, -0.02, 330); rwy.receiveShadow = true; ENV.add(rwy);
const twyTex = stripTex(2048, 32, (g, w, h) => { g.fillStyle = '#5a5f66'; g.fillRect(0, 0, w, h); g.fillStyle = '#e3b021'; g.fillRect(0, h / 2 - 1, w, 2); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(0, 1, w, 1); g.fillRect(0, h - 2, w, 1); });
const twy = new T.Mesh(new T.PlaneGeometry(3900, 23), new T.MeshStandardMaterial({ map: twyTex, roughness: 0.9 })); twy.rotation.x = -Math.PI / 2; twy.position.set(50, -0.03, 190); twy.receiveShadow = true; ENV.add(twy);
// Verbindung vom Vorfeld zum Parallelrollweg
const link = new T.Mesh(new T.PlaneGeometry(23, 90), new T.MeshStandardMaterial({ map: stripTex(32, 512, (g, w, h) => { g.fillStyle = '#5a5f66'; g.fillRect(0, 0, w, h); g.fillStyle = '#e3b021'; g.fillRect(w / 2 - 1, 0, 2, h); }), roughness: 0.9 }));
link.rotation.x = -Math.PI / 2; link.position.set(-62, -0.035, 134); link.receiveShadow = true; ENV.add(link);

// Rollweg vom Parallelrollweg zum Pistenanfang
const link2 = link.clone(); link2.scale.set(1, 1.3, 1); link2.position.set(LINEUP - 10, -0.034, 252); ENV.add(link2);
layer(link, 6); layer(twy, 4); layer(rwy, 2); [rwyTex, twyTex, link.material.map].forEach(t => { t.anisotropy = renderer.capabilities.getMaxAnisotropy(); });

/* ---------- Wald und Hügel ---------- */
let sdE = 21; const rE = () => (sdE = (sdE * 16807) % 2147483647) / 2147483647;
const nz = a => Math.sin(a * 3.1 + 1.3) * 0.5 + Math.sin(a * 7.3 + 0.4) * 0.3 + Math.sin(a * 17.9 + 2.2) * 0.15 + Math.sin(a * 41 + 5) * 0.05;
function hillRing(R, h0, h1, col, ph) {
  const n = 256, pos = [], idx = [];
  for (let i = 0; i <= n; i++) { const a = i / n * TAU, h = h0 + (h1 - h0) * (0.5 + 0.5 * nz(a + ph)); pos.push(Math.cos(a) * R, -2, Math.sin(a) * R, Math.cos(a) * (R - 40), h, Math.sin(a) * (R - 40)); if (i < n) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new T.Mesh(g, new T.MeshLambertMaterial({ color: lin(col), side: T.DoubleSide })); ENV.add(m); return m;
}
const hillFar = hillRing(12500, 260, 1250, '#8ea3b4', 0.7), hillNear = hillRing(9500, 60, 460, '#6f8a6e', 2.1);
// Bäume als Gruppen von Kronen (instanziert), nicht auf Piste und Rollwegen
const treeG = new T.IcosahedronGeometry(1, 1); treeG.translate(0, 1, 0);
const TREES = 520, trees = new T.InstancedMesh(treeG, new T.MeshLambertMaterial({ color: 0xffffff }), TREES); trees.castShadow = false; ENV.add(trees);
{
  const m = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color(); let k = 0;
  while (k < TREES) {
    const cx = -900 + rE() * 1800, cz = -900 + rE() * 1800, rr = Math.hypot(cx - 2, cz);
    if (rr < 230 || rr > 1150 || (cz > 150 && cz < 400) || (Math.abs(cx - 46) < 60 && cz > -140 && cz < 140)) continue;
    const n = 4 + Math.floor(rE() * 10);
    for (let j = 0; j < n && k < TREES; j++, k++) {
      const s = 4 + rE() * 5; m.compose(V(cx + (rE() - 0.5) * 40, -0.5, cz + (rE() - 0.5) * 40), q, V(s, s * (1.1 + rE() * 0.5), s)); trees.setMatrixAt(k, m);
      c.copy(lin(['#4f6b45', '#5d7a4c', '#3f5a3d', '#6b8455'][Math.floor(rE() * 4)])); trees.setColorAt(k, c);
    }
  }
  trees.instanceMatrix.needsUpdate = true; if (trees.instanceColor) trees.instanceColor.needsUpdate = true;
}

/* ---------- Lichtmasten ---------- */
const MASTS = [], MASTG = [];                      // Masten nahe der Kamera blendet 70-start.js aus
[[-82, -70], [-82, 62], [8, -96], [8, 92]].forEach(([x, z]) => {
  const g = new T.Group(); g.position.set(x, 0, z); ENV.add(g); MASTG.push(g);
  cy(0.35, 30, GM.grey, 0, 15, 0, g); bx(4.2, 0.4, 0.6, GM.grey, 0, 30.2, 0, g);
  const lamp = mStd('#f4f2ea', { emissive: lin('#fff1cf'), emissiveIntensity: 0 });
  for (let i = 0; i < 4; i++) { const l = bx(0.8, 0.5, 0.5, lamp, -1.5 + i, 30.8, 0, g); l.castShadow = false; }
  g.rotation.y = Math.atan2(z, -x) * 0 + (Math.abs(z) > 80 ? 0 : Math.PI / 2);
  MASTS.push(lamp);
});

/* ---------- Nachbarstand: zweiter A321neo mit eigener Brücke ---------- */
let NB = null;
if (E) {
  NB = E.ROOT.clone(true); NB.position.set(0, 0, NBZ); APR.add(NB);
  NB.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const door = V(ST(5.33), SILL, NBZ - HW), cabC = V(door.x + 0.4, door.y + 1.4, door.z - 1.75), rot = V(30.5, 0, NBZ - 18);
  cy(2.2, 5.0, termM, rot.x, 4.0, rot.z, ENV); cy(0.45, 3.2, GM.grey, rot.x, 1.6, rot.z, ENV);
  const a = V(rot.x, 4.0, rot.z), b = V(cabC.x + 1.6, cabC.y, cabC.z - 0.3), d = b.clone().sub(a), L = d.length();
  const tun = bx(L, 2.9, 2.6, mStd('#c9cfd6', { roughness: 0.5, metalness: 0.3 }), 0, 0, 0, ENV); tun.position.copy(a).add(b).multiplyScalar(0.5); tun.rotation.y = -Math.atan2(d.z, d.x); tun.rotation.z = Math.atan2(d.y, Math.hypot(d.x, d.z));
  const cb = bx(3.2, 3.0, 3.4, mStd('#b9c0c8', { roughness: 0.5, metalness: 0.3 }), cabC.x, cabC.y, cabC.z, ENV); cb.rotation.y = 0;
  cy(0.18, cabC.y - 1.5, GM.grey, b.x - 0.4, (cabC.y - 1.5) / 2, b.z, ENV); cy(0.18, cabC.y - 1.5, GM.grey, b.x + 0.4, (cabC.y - 1.5) / 2, b.z, ENV);
  // Geräte am Nachbarn: Bandlader und Pylonen, damit der Stand belebt wirkt
  const bl = makeBelt(); bl.position.set(DOOR.CF.x - 0.1, 0, NBZ + HW + 5.4); bl.rotation.y = Math.PI / 2; ENV.add(bl); placeBags(bl, 0, false, true);
  [[ST(-0.5), NBZ], [ST(22) - 1, NBZ + 18.6], [ST(22) - 1, NBZ - 18.6]].forEach(p => { const c = new T.Mesh(new T.ConeGeometry(0.17, 0.75, 14), GM.orange); c.position.set(p[0], 0.38, p[1]); c.castShadow = true; ENV.add(c); });
}

/* ---------- Dach des Terminals: Technik und Vordach ---------- */
bx(3.2, 0.3, 132, termM, 30.6, 13.6, -5, ENV);                              // Vordach über der Glasfront
[[-50, 4], [-20, 6], [12, 5], [40, 3]].forEach(([z, w]) => { bx(w, 2.2, w * 1.4, GM.grey, 50, 15.9, z, ENV); bx(w * 0.6, 0.4, w * 0.6, GM.dark, 50, 17.2, z, ENV); });

/* ---------- Hell und dunkel ---------- */
themeHooks.push(d => {
  const u = skyMat.uniforms;
  u.uTop.value.copy(lin(d ? '#03081a' : '#5f97d6')); u.uHor.value.copy(lin(d ? '#16233f' : '#dbe7f2')); u.uLow.value.copy(lin(d ? '#0b1222' : '#c9d4dd'));
  apronFog.color.copy(lin(d ? '#16233f' : '#dbe7f2'));
  hillFar.material.color.copy(lin(d ? '#1a2438' : '#93a8bb')); hillNear.material.color.copy(lin(d ? '#17221f' : '#5f7f5a'));
  trees.material.color.copy(lin(d ? '#5a6a70' : '#ffffff'));
  uFeld.value = d ? 0.05 : 0.45;
  MASTS.forEach(m => { m.emissiveIntensity = d ? 2.2 : 0; });
  rwy.material.color.copy(lin(d ? '#7a808a' : '#ffffff')); twy.material.color.copy(rwy.material.color); link.material.color.copy(rwy.material.color);
});
