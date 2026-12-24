// Welt N: Ostküste von Norfolk bis Boston als Satellitenbild, darin ein schärferer Ausschnitt um New York. Abendlicht: der Unfall war um 21:34.
// Und die Piste 22L in New York. Karte: werkzeug/karte.py.
const NYG = group(scene); NYG.visible = false; const KBB = { 'ny-weit': [-77.0, 36.4, -70.2, 42.8], 'ny-nah': [-74.35, 40.2, -73.05, 41.1] };
let nyT = null;
function loadNy() {
  if (nyT) return; nyT = {}; let n = 0; const box = $('#load'); box.textContent = 'Loading the US east coast …'; box.classList.remove('done');
  Object.entries(KBB).forEach(([name, b], i) => new T.TextureLoader().load(name + '.webp', t => {
    t.anisotropy = 8; const a = ny(b[3], b[0]), c = ny(b[1], b[2]), w = c.x - a.x, h = c.z - a.z;
    const m = mesh(new T.PlaneGeometry(w, h).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: !i, uniforms: { tM: { value: t }, uR: reachU.uR, uI: { value: i }, uFog: terrU.uFog }, vertexShader: 'varying vec2 vU; varying vec3 vP; void main(){ vU = uv; vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: `uniform sampler2D tM; uniform vec4 uR; uniform float uI; uniform vec3 uFog; varying vec2 vU; varying vec3 vP;
void main(){ vec3 c = texture2D(tM, vU).rgb; float l = dot(c, vec3(0.3, 0.55, 0.15)); c = mix(vec3(l), c, 0.85) * vec3(0.80, 0.86, 1.02); float city = smoothstep(0.42, 0.62, l) * step(c.b, c.r * 1.35); c += vec3(0.20, 0.13, 0.02) * city; ${REACH} vec2 e = min(vU, 1.0 - vU); float f = smoothstep(0.0, uI > 0.5 ? 0.07 : 0.10, min(e.x, e.y)); gl_FragColor = uI > 0.5 ? vec4(c, f) : vec4(mix(uFog, c, f), 1.0); }` }), NYG, [(a.x + c.x) / 2, i ? 0.02 : 0, (a.z + c.z) / 2]); m.renderOrder = i; dirty = true; if (++n === 2) box.classList.add('done');
  }, undefined, () => fail('The map could not be loaded. Please reload the page.')));
}
const rwyN = mesh(new T.PlaneGeometry(0.16, 2.56).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffffff' }), NYG); { const a = 211 * DEG; rwyN.position.set(PN.JFK.x + Math.sin(a) * 1.28, 0.06, PN.JFK.z - Math.cos(a) * 1.28); rwyN.rotation.y = -31 * DEG; rwyN.renderOrder = 3; }
const NFIX = [['Norfolk', ORF, 'first hold, 19 min'], ['BOTON', BOT, 'second hold, 29 min'], ['CAMRN', CAM, 'third hold, 29 min']];
NFIX.forEach(([n, p, s]) => label(n, s, '#8c9cab', () => V(p.x, 0.5, p.z), () => S.w === 'N' && ['over', 'hold'].includes(S.view), 2).d.classList.add('dn'));
label('Cove Neck', 'crash site', COL.may, () => V(COVE.x, 0.3, COVE.z), () => S.w === 'N' && S.t >= 153.4 && S.view !== 'over', 1).d.classList.add('dn');
const nyMark = mesh(new T.RingGeometry(0.75, 1.05, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: COL.may, side: T.DoubleSide }), NYG, [COVE.x, 0.08, COVE.z]); nyMark.renderOrder = 4;
let wK = '';
function setWorld() {
  if (wK === S.w) return; wK = S.w; const n = S.w === 'N'; ALP.visible = !n; NYG.visible = n; if (n) loadNy(); ptK = rk = '';
  // Abend an der Ostküste, Tag in den Alpen
  const C = n ? ['#1c3568', '#6f83a8', '#5b6f93'] : [TH.top, '#c6d6e6', '#c6d6e6']; skyU.uTop.value.set(C[0]); skyU.uHor.value.set(C[1]); skyU.uBot.value.set(C[2]); terrU.uFog.value.set(C[1]); hemiL.intensity = n ? 0.42 : 0.43; keyL.intensity = n ? 0.7 : 0.98; try { buildEnv(); } catch (e) { console.warn(e); }
}
