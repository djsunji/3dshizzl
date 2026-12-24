// Reiter Pair: Nordatlantik entlang des Grosskreises Paris – New York. Der Vordermann fliegt seinen Weg, der Hintermann biegt zu ihm ab, surft bis zur Trennung
// und fliegt weiter zu seinem Ziel. 1 Einheit = rund 20 NM, Flugzeuge viel zu gross.
const rtS = new T.Scene(); { const s2 = new T.Mesh(sky.geometry, sky.material); s2.frustumCulled = false; s2.renderOrder = -10; s2.layers.set(1); rtS.add(s2, new T.HemisphereLight(0xe6efff, 0x8a8f7c, 0.62)); const l = new T.DirectionalLight(0xfff1dc, 0.9); l.position.set(-40, 80, 70); rtS.add(l); }
const OMG = FF.dist(FF.LA, FF.LB) / 60 * DEG, XK = 160 / FF.LD, TN = FF.LB.map((b, i) => (b - FF.LA[i] * Math.cos(OMG)) / Math.sin(OMG)), HY = 4.2;
// Kugel → Karte: Weg entlang und Abstand quer zum Grosskreis. Nord liegt hinten (−z), Europa rechts
function onMap3(v, y) { const a = Math.atan2(FF.dot(v, TN), FF.dot(v, FF.LA)), c = Math.asin(clamp(FF.dot(v, FF.NRM), -1, 1)), x = 80 - a / OMG * 160, z = c / OMG * 160; return V(x, (y || 0) - (x * x + z * z) * 0.00035, z); }
{
  const U = { t: { value: null }, uA: { value: V(...FF.LA) }, uT: { value: V(...TN) }, uN: { value: V(...FF.NRM) }, uHor: skyU.uHor, uOn: { value: 0 } }, om = OMG.toFixed(6);
  new T.TextureLoader().load('../navigationsglobus/earth.webp', t => { t.anisotropy = 8; t.wrapS = T.RepeatWrapping; U.t.value = t; U.uOn.value = 1; $('#load').classList.add('done'); uiDirty = true; }, undefined, () => $('#load').classList.add('done'));
  const m = mesh(new T.PlaneGeometry(460, 300, 140, 90).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 vP; void main(){ vP = position; vec3 p = position; p.y -= dot(p.xz, p.xz) * 0.00035; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
    fragmentShader: `uniform sampler2D t; uniform vec3 uA, uT, uN, uHor; uniform float uOn; varying vec3 vP;
void main(){ float a = (80.0 - vP.x) / 160.0 * ${om}, f = vP.z / 160.0 * ${om}; vec3 d = (uA * cos(a) + uT * sin(a)) * cos(f) + uN * sin(f); vec2 uv = vec2(atan(d.y, d.x) / 6.2831853 + 0.5, asin(clamp(d.z, -1.0, 1.0)) / 3.14159265 + 0.5);
  vec3 c = uOn > 0.5 ? texture2D(t, uv).rgb : vec3(0.08, 0.2, 0.35); float w = smoothstep(0.02, 0.10, c.b - max(c.r, c.g * 0.85)); c = pow(c, vec3(0.78)); c = mix(c * 1.05, mix(c, vec3(0.07, 0.25, 0.42), 0.55), w); float r = length(vP.xz / vec2(205.0, 132.0)); gl_FragColor = vec4(mix(c, uHor, smoothstep(0.4, 0.95, r) * 0.8), 1.0 - smoothstep(0.66, 1.0, r)); }`, transparent: true }), rtS); m.position.y = -0.15; m.renderOrder = -2; m.layers.set(1);
}
const PC = { lead: '#ffffff', dir: '#c7d2e0', fol: '#ff4fa0', joint: '#28e07f' }, L1 = tubes(3.2), L2 = tubes(3), L3 = tubes(4), GND = tubes(1.6); [GND, L1, L2, L3].forEach((m, i) => { m.renderOrder = 4 + i; rtS.add(m); });
const DOTS = [...Array(6)].map((_, i) => { const m = mesh(new T.SphereGeometry(i < 4 ? 0.75 : 1.0, 20, 14), new T.MeshBasicMaterial({ color: i < 4 ? '#ffffff' : '#ffe23d' }), rtS); m.renderOrder = 9; return m; });
const PLN = () => FF.plan({ pair: S.pair, save: S.save, late: S.late }), TMAX = 8.6, hour = () => S.tt.pair / 100 * TMAX, arc = (a, b, y, n) => [...Array((n || 60) + 1)].map((_, i) => onMap3(FF.slerp(a, b, i / (n || 60)), y)); let pKey = '', MAPAT = null;
function placePair(dt, now) {
  const p = PLN(), w = FF.where(p, hour()), k = [S.pair, S.save, S.late].join(), A = plane('lead'), B = plane('a350'); if (PL.a321.g) PL.a321.g.visible = false;
  if (k !== pKey) { pKey = k; tubeGeo([{ p: arc(FF.LA, FF.LB, HY, 90), c: PC.lead, a: 0.95 }], L1.geometry); const good = !!p.J; tubeGeo([{ p: arc(p.A, p.B, HY - 0.5, 90), c: PC.dir, a: 0.9, dash: 60 }], L2.geometry);
    tubeGeo(good ? [{ p: arc(p.A, p.J, HY + 0.5, 50), c: PC.fol }, { p: arc(p.J, p.K, HY + 0.35, 60), c: PC.joint }, { p: arc(p.K, p.B, HY + 0.5, 50), c: PC.fol }] : [], L3.geometry); [p.A, p.B, FF.LA, FF.LB].forEach((v, i) => DOTS[i].position.copy(onMap3(v, 0.2))); [p.J, p.K].forEach((v, i) => { DOTS[4 + i].visible = !!v; if (v) DOTS[4 + i].position.copy(onMap3(v, HY + 0.35)); });
    tubeGeo([p.A, p.B, FF.LA, FF.LB].map(v => ({ p: seg(onMap3(v, 0), onMap3(v, HY), 4), c: '#ffffff', a: 0.6 })), GND.geometry); }
  const sc = phone() ? 0.13 : 0.105, face = (g, v, to, y) => { const a = onMap3(v, y), b = onMap3(to, y); g.position.copy(a); const d = b.sub(a); if (d.lengthSq() > 1e-7) g.rotation.set(0, Math.atan2(-d.z, d.x), 0); g.scale.setScalar(sc); }, w2 = FF.where(p, hour() + 0.03);
  for (const q of [A, B]) { if (q.g.parent !== rtS) rtS.add(q.g); q.g.visible = true; planeLife(q, dt, now); } face(A.g, w.L, w2.L, HY); face(B.g, w.F, w2.F, HY + 0.5); if (w.st === 'end' || w.x >= FF.LD) { const e = onMap3(FF.LB, HY); if (w.x >= FF.LD) A.g.position.copy(e); }
  if (w.st === 'pair') { const f = V(1, 0, 0).applyQuaternion(A.g.quaternion); B.g.quaternion.copy(A.g.quaternion); B.g.position.copy(A.g.position).addScaledVector(f, -sc * 78).add(V(-f.z, 0, f.x).multiplyScalar(sc * 58)); } MAPAT = { A: A.g.position, B: B.g.position, w, p };
}
