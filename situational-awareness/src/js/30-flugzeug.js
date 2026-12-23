// Der A321neo mit Cockpit (a321neo/src): von aussen in der Landschaft (Wirklichkeit), als blaues Geisterbild (Bild der Crew) und von innen
// in einer eigenen Szene in Metern. Im Cockpit sitzen zwei durchsichtige Menschen (gemeinsam/glasmensch.js) mit sichtbaren Blicken.
// Cockpitschnitt nach incapacitation/src/js/30-flugzeug.js.
const headRot = t => (90 - t) * DEG;
let E;
try { E = window.makeA321Kabine(T, renderer, { srgb: false }); } catch (e) { console.error('A321', e); fail('The aircraft could not be built. Please reload the page.'); throw e; }
const AK = E.ck, ACF = E.ROOT, P0 = E.PK, CG = P0(20.6, 3.6, 0), LEN = 0.0445, GH = 0.0036, FLOORY = E.CFY;
const ACP = new T.Group(); ACP.add(ACF); ACF.position.copy(CG).multiplyScalar(-1);
const PW = (X, y, z) => P0(X, y, z).sub(CG);
for (const k of ['cargo', 'fc', 'fuel', 'hyd', 'elec', 'pneu', 'ac', 'oxy', 'water', 'fire', 'lights', 'apu', 'doors', 'dims', 'glow', 'struct']) if (E.G[k]) E.G[k].visible = false;
ACF.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
{ const seen = new Set(); ACF.traverse(o => { for (const m of o.material ? [].concat(o.material) : []) if (m.envMapIntensity !== undefined && !seen.has(m)) { seen.add(m); m.envMapIntensity *= 0.45; } }); }
const CKBULK = E.pickables.filter(o => o.userData.pid === 'bulk' || o.userData.pid === 'pilotseat');
const OWN = group(scene), OWNM = group(OWN); OWN.rotation.order = 'YZX'; OWNM.scale.setScalar(0.001);

/* ---------- Geisterbild: dieselbe Hülle, blau und durchscheinend ---------- */
E.pose({ gear: 1, conf: 2 }); if (E.G.gear) E.G.gear.name = 'ghgear';
function cloneShell(keys, mat) {
  const was = {}; for (const k in E.G) { was[k] = E.G[k].visible; E.G[k].visible = keys.includes(k); }
  const ud = []; ACF.traverse(o => { ud.push([o, o.userData]); o.userData = {}; }); const c = ACF.clone(true); ud.forEach(([o, u]) => { o.userData = u; }); for (const k in E.G) E.G[k].visible = was[k];
  (function prune(o) { for (const ch of o.children.slice()) if (!ch.visible || ch.isSprite || ch.isLine) o.remove(ch); else prune(ch); })(c);
  c.traverse(o => { o.raycast = () => {}; if (o.isMesh && mat) { o.material = mat; o.renderOrder = 4; } }); return c;
}
const SHELL = ['skin', 'surf', 'eng', 'gear'], GHU = { uC: { value: new T.Color(CMIND) }, uO: { value: 0.85 } };
const ghostMat = new T.ShaderMaterial({ uniforms: GHU, transparent: true, depthWrite: true, side: T.FrontSide,
  vertexShader: 'varying vec3 vN; varying vec3 vP; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.0); vP = p.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * p; }',
  fragmentShader: 'uniform vec3 uC; uniform float uO; varying vec3 vN; varying vec3 vP; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(-vP))); vec3 c = mix(uC, vec3(0.86, 0.95, 1.0), 0.2 + 0.6 * pow(f, 2.0)); gl_FragColor = vec4(c, uO * (0.45 + 0.5 * pow(f, 1.4))); }' });
const GHOST = group(scene), GHM = group(GHOST); GHOST.rotation.order = 'YZX'; GHM.scale.setScalar(0.001); { const c = cloneShell(SHELL, ghostMat); GHM.add(c); GHOST.userData.gear = c.getObjectByName('ghgear'); }
// Andere Flugzeuge: Boeing 787-9 aus dem Repo und die A321neo, auf den Rädern stehend, Ursprung am Boden unter der Mitte
let B789 = null; function jet(k) {
  const g = new T.Group(); let c; if (k === 'b789') { if (!B789) { const b = window.makeB7879(T, renderer, { srgb: false, low: true, spin: false }); if (b.poseGear) b.poseGear(1); b.ROOT.updateMatrixWorld(true); const bx = new T.Box3().setFromObject(b.ROOT); B789 = { r: b.ROOT, bx }; B789.r.traverse(o => { for (const m of o.material ? [].concat(o.material) : []) if (m.envMapIntensity !== undefined) m.envMapIntensity = Math.min(m.envMapIntensity, 0.6); }); } c = B789.r.clone(true); c.position.set(-(B789.bx.min.x + B789.bx.max.x) / 2, -B789.bx.min.y, 0); }
  else { c = cloneShell(SHELL); c.position.copy(CG).multiplyScalar(-1); c.position.y += GH * 1000; } c.traverse(o => { o.raycast = () => {}; }); const s = group(g); s.scale.setScalar(0.001); s.add(c); return g;
}

/* ---------- Teile des Cockpits: für den Blick von vorn und von hinten aufgeschnitten ---------- */
const cabScene = new T.Scene(), cabCam = new T.PerspectiveCamera(52, 1, 0.04, 60);
{ const h = new T.HemisphereLight(0xeaf2ff, 0x6d7480, 0.8), k = new T.DirectionalLight(0xfff1dc, 0.6), r = new T.DirectionalLight(0xdfe9ff, 0.35); k.position.set(8, 8, -4); r.position.set(-3, 5, 6); cabScene.add(h, k, r); cabScene.userData = { h, k, r }; }
OWNM.add(ACP); ACP.updateMatrixWorld(true);
const CKR = ACF.getObjectByName('cockpit') || E.byId.cockpit.g, toRoot = new T.Matrix4(), parts = []; CKR.traverse(o => { if (o.isMesh) parts.push(o); });
// Sitze durchscheinend, damit man die Piloten von hinten sieht
for (const o of parts) if (/Pilot seats|Harnesses/.test(o.userData.sub || '')) { o.material = o.material.clone(); Object.assign(o.material, { transparent: true, opacity: 0.16, depthWrite: false }); o.renderOrder = 2; }
const TOPS = [], FRONTCUT = [], XR = X => P0(X, 0, 0).x;
const rootBox = o => { toRoot.copy(ACF.matrixWorld).invert().multiply(o.matrixWorld); o.geometry.computeBoundingBox(); return o.geometry.boundingBox.clone().applyMatrix4(toRoot); };
for (const o of parts) { const b = rootBox(o), sub = o.userData.sub || ''; if (b.min.x > XR(2.75) || b.min.y > 5.05 || sub === 'Overhead panel' || sub === 'Window frame' || sub === 'Eye position indicator' || sub === 'Glareshield with FCU and EFIS') FRONTCUT.push(o); }
function takeTris(o, keep) {
  toRoot.copy(ACF.matrixWorld).invert().multiply(o.matrixWorld); const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(toRoot), p = g.attributes.position, id = [];
  for (let i = 0; i < p.count; i += 3) { const z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3, x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3; if (keep(x, z, y)) id.push(i, i + 1, i + 2); }
  const n = new T.BufferGeometry(); for (const k of Object.keys(g.attributes)) { const a = g.attributes[k], s = a.itemSize, r = new Float32Array(id.length * s); id.forEach((q, j) => { for (let c = 0; c < s; c++) r[j * s + c] = a.array[q * s + c]; }); n.setAttribute(k, new T.BufferAttribute(r, s)); } return n;
}
for (const o of parts) { const b = rootBox(o); if (FRONTCUT.includes(o) || b.max.y < 4.8 || b.max.y - b.min.y < 1) continue; const up = (x, z, y) => (y > 4.72 && x > XR(3.7)) || (y > 4.44 && x > XR(2.35)), hi = mesh(takeTris(o, up), o.material, ACF), lo = mesh(takeTris(o, (x, z, y) => !up(x, z, y)), o.material, ACF); hi.raycast = lo.raycast = () => {}; o.visible = false; o.userData.gone = true; FRONTCUT.push(hi); TOPS.push(lo, hi); }
const SKINP = ['skin', 'surf', 'doorP', 'gear', 'eng'], PPL = group(ACF);
let inside = null, cutV = null;
// v: null = von aussen, 'front' = Blick von vorn auf die Crew (Tafel weg), 'back' = Blick von hinten auf die Tafel
function setInside(v) {
  const on = !!v, front = v === 'front';
  if (on !== inside) { inside = on; for (const k of ['cabin', 'interior']) E.G[k].visible = on; CKBULK.forEach(o => { if (!o.userData.gone) o.visible = !on || o.userData.pid === 'pilotseat'; }); (on ? cabScene : OWNM).add(ACP); for (const g of [PPL, ...TOPS]) g.visible = on; cutV = null; }
  if (cutV !== front) { cutV = front; FRONTCUT.forEach(o => { o.visible = !front && (on || !TOPS.includes(o)); }); for (const k of SKINP) if (E.G[k]) E.G[k].visible = !on || (!front && k !== 'gear'); }
}

/* ---------- Zwei durchsichtige Piloten ---------- */
const HIPY = 3.815, SX = 2.86, SZ = 0.56, GM = makeGlasmensch(T, { low: matchMedia('(pointer: coarse)').matches });
const CAP = GM.person({ tint: '#8fbcf2', stripes: 4, headset: true }), FOP = GM.person({ tint: '#9fd6c9', stripes: 3, headset: true }), CREW = [CAP, FOP];
PPL.add(CAP, FOP); CREW.forEach((p, i) => p.position.copy(P0(SX, HIPY, (i ? 1 : -1) * SZ)));
ACP.updateMatrixWorld(true);
const inAcf = o => { const v = V(0, 0, 0); if (o.geometry) { o.geometry.computeBoundingBox(); o.geometry.boundingBox.getCenter(v); } o.localToWorld(v); return ACF.worldToLocal(v); };
const STK = AK.COCKPIT.stick.map(g => { const v = V(0, 0.13, 0); g.localToWorld(v); return ACF.worldToLocal(v); }).sort((a, b) => a.z - b.z), LEV = (() => { const v = V(0, 0.36, 0); AK.COCKPIT.thr[0].localToWorld(v); return ACF.worldToLocal(v); })();
// Blickziele im Rahmen des Flugzeugs: eigene Anzeigen links und rechts, Fahrwerkslicht, Karte auf dem Schoss, nach draussen, zum Kollegen
const gl = AK.mov.gearLever && AK.mov.gearLever[0], BULB = gl ? inAcf(gl).add(V(-0.02, 0.09, -0.01)) : P0(1.95, 4.2, 0.12);
const LOOK = { pfd: i => inAcf(i ? AK.du.pfdR : AK.du.pfdL), nd: i => inAcf(i ? AK.du.ndR : AK.du.ndL), bulb: () => BULB, chart: i => P0(2.45, 4.08, (i ? 1 : -1) * (SZ - 0.02)), out: i => P0(-3, 4.9, (i ? 1 : -1) * 0.35), mate: i => headLoc(1 - i) };
const headLoc = i => { const h = CREW[i].userData.hd, v = V(0.05, 0.115, 0); h.localToWorld(v); return ACF.worldToLocal(v); };
const CHART = [-1, 1].map(s => { const K = canvasTex(256, 340), g = K.g; g.fillStyle = '#f7f5ee'; g.fillRect(0, 0, 256, 340); g.fillStyle = '#1f2a37'; g.font = '700 26px Inter, Arial, sans-serif'; g.fillText('VOR/DME 12', 18, 38); g.strokeStyle = '#1f2a37'; g.lineWidth = 3; g.strokeRect(12, 54, 232, 150); g.beginPath(); g.moveTo(20, 90); g.lineTo(120, 90); g.lineTo(120, 130); g.lineTo(190, 130); g.lineTo(236, 190); g.stroke(); g.fillStyle = '#c1121f'; g.fillText('3400', 40, 82); g.fillStyle = '#1f2a37'; g.fillText('1800', 126, 122); g.font = '500 18px Inter, Arial, sans-serif'; for (let i = 0; i < 5; i++) g.fillRect(18, 226 + i * 20, 210 - i * 22, 7); K.t.needsUpdate = true; const m = mesh(new T.PlaneGeometry(0.17, 0.225), new T.MeshStandardMaterial({ map: K.t, roughness: 0.8, side: T.DoubleSide }), PPL); m.position.copy(P0(2.45, 4.06, s * (SZ - 0.02))); m.rotation.set(-Math.PI / 2, 0, 0); m.rotation.order = 'YXZ'; m.rotation.y = -Math.PI / 2; m.rotation.x = -1.05; m.raycast = () => {}; return m; });

/* ---------- Blicke: Lichtkegel vom Auge zum Ziel, dazu Rahmen um das, was niemand anschaut ---------- */
const beamMat = c => new T.ShaderMaterial({ uniforms: { uC: { value: new T.Color(c) }, uO: { value: 1 } }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: 'varying float vL; void main(){ vL = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 uC; uniform float uO; varying float vL; void main(){ gl_FragColor = vec4(uC, uO * mix(0.07, 0.38, vL * vL)); }' });
const BEAM = [0, 1].map(i => { const g = new T.CylinderGeometry(1, 0.12, 1, 20, 1, true); g.translate(0, 0.5, 0); const m = mesh(g, beamMat(i ? '#69e0c2' : '#7fb8ff'), PPL); m.renderOrder = 6; m.raycast = () => {}; return m; });
const RING = [0, 1].map(() => { const g = new T.BufferGeometry(), a = 0.096, b = 0.108, v = [[-a, -a], [a, -a], [a, a], [-a, a], [-b, -b], [b, -b], [b, b], [-b, b]].flatMap(q => [0, q[1], q[0]]); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex([0, 4, 5, 0, 5, 1, 1, 5, 6, 1, 6, 2, 2, 6, 7, 2, 7, 3, 3, 7, 4, 3, 4, 0]); const m = mesh(g, new T.MeshBasicMaterial({ color: CREAL, side: T.DoubleSide, transparent: true, depthTest: false }), PPL); m.renderOrder = 8; m.raycast = () => {}; return m; });
const BULBM = mesh(new T.SphereGeometry(0.011, 20, 14), new T.MeshBasicMaterial({ color: '#ffb020' }), PPL); BULBM.position.copy(BULB); BULBM.renderOrder = 7; BULBM.raycast = () => {};
const eyeCur = [V(0, 0, 0), V(0, 0, 0)], eyeSet = [false, false], _e = V(0, 0, 0), _u = V(0, 1, 0), _d = V(0, 0, 0), _q = new T.Quaternion();
// g: { l: [Ziel links, Ziel rechts], watch: 'pfd'|'nd'|'chart'|null, ok: angeschaut }
function poseCrew(g, wall, dt) {
  CHART.forEach(c => { c.visible = S.mode === 'case' && S.c === 'ridge'; }); BULBM.visible = S.mode === 'case' && S.c === 'bulb'; ACP.updateMatrixWorld(true);
  CREW.forEach((p, i) => {
    const s = i ? 1 : -1, tg = LOOK[g.l[i]](i); if (!eyeSet[i]) { eyeCur[i].copy(tg); eyeSet[i] = true; } eyeCur[i].lerp(tg, dt < 0 ? 1 : 1 - Math.exp(-dt * 5));
    const loc = q => q && V(q.x, q.y, q.z).sub(p.position), chart = g.l[i] === 'chart', fly = i === 0, brea = 0.008 * Math.sin(wall * 1.3 + i * 2);
    const rest = z => V(0.34, 0.16, z * 0.12), hL = fly ? loc(STK[0]) : chart ? loc(P0(2.5, 4.05, s * SZ - 0.1)) : rest(-1), hR = !fly ? (chart ? loc(P0(2.5, 4.05, s * SZ + 0.1)) : g.l[i] === 'bulb' ? loc(BULB.clone().add(V(-0.07, -0.02, 0.0))) : loc(STK[1])) : g.l[i] === 'bulb' ? loc(LEV) : chart ? loc(P0(2.5, 4.05, s * SZ + 0.1)) : loc(LEV);
    const he = _e.copy(eyeCur[i]).sub(headLoc(i)), yaw = clamp(-Math.atan2(he.z, Math.max(0.01, he.x)), -1.25, 1.25), pit = clamp(Math.atan2(he.y, Math.hypot(he.x, he.z)), -0.75, 0.4);
    const reach = g.l[i] === 'bulb' && i === 1 ? 0.34 : g.l[i] === 'bulb' ? 0.14 : 0.03; GM.pose(p, { lean: reach + brea, hands: [hL, hR], feet: [V(0.86, -0.36, -0.1), V(0.86, -0.36, 0.1)] }); const hd = p.userData.hd; hd.rotation.order = 'YZX'; hd.rotation.set(0, yaw, pit * 0.8 + reach); p.userData.state({ shut: Math.sin(wall * 0.9 + i * 2) > 0.994 });
    p.updateMatrixWorld(true); const a = headLoc(i), b = eyeCur[i], L = Math.min(a.distanceTo(b), 1.9), m = BEAM[i]; _d.copy(b).sub(a).normalize(); a.addScaledVector(_d, 0.05); m.position.copy(a); m.quaternion.copy(_q.setFromUnitVectors(_u, _d)); const w = g.l[i] === 'out' ? 0.3 : 0.055; m.scale.set(w, L - 0.06, w); m.visible = !!g.show;
  });
  RING.forEach((r, i) => { r.visible = !!g.watch && !!g.show; if (!r.visible) return; const t = LOOK[g.watch](i); r.position.copy(t).add(V(-0.012, 0, 0)); r.scale.set(1, g.watch === 'chart' ? 0.9 : 1, g.watch === 'chart' ? 0.95 : 1); r.rotation.z = g.watch === 'chart' ? 0.9 : 0.2; r.material.color.set(g.ok ? COK : CREAL); r.material.opacity = g.ok ? 0.9 : 0.55 + 0.45 * Math.sin(wall * 5); });
}

/* ---------- Funken von Kopf zu Kopf, wenn einer etwas sagt ---------- */
const SPN = 60, SPG = new T.BufferGeometry(); SPG.setAttribute('position', new T.BufferAttribute(new Float32Array(SPN * 3), 3)); const SPARK = new T.Points(SPG, new T.PointsMaterial({ size: 0.034, color: '#ffd34d', transparent: true, blending: T.AdditiveBlending, depthWrite: false, map: (() => { const K = canvasTex(64, 64), q = K.g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#fff'); q.addColorStop(0.3, 'rgba(255,255,255,.7)'); q.addColorStop(1, 'rgba(255,255,255,0)'); K.g.fillStyle = q; K.g.fillRect(0, 0, 64, 64); K.t.needsUpdate = true; return K.t; })() })); SPARK.frustumCulled = false; SPARK.renderOrder = 9; SPARK.raycast = () => {}; PPL.add(SPARK);
let spark = null; const sparkle = from => { spark = { from, t: 0 }; };
function stepSpark(dt) { SPARK.visible = !!spark; if (!spark) return; spark.t += Math.max(0, dt) / 1.3; if (spark.t > 1.35) { spark = null; SPARK.visible = false; return; } const a = headLoc(spark.from), b = headLoc(1 - spark.from), P = SPG.attributes.position; for (let i = 0; i < SPN; i++) { const u = clamp(spark.t - i / SPN * 0.32, 0, 1), w = Math.sin(i * 7.1) * 0.03 * Math.sin(u * Math.PI); P.setXYZ(i, lerp(a.x, b.x, u) + 0.12 * Math.sin(u * Math.PI) + w, lerp(a.y, b.y, u) + 0.2 * Math.sin(u * Math.PI) + w, lerp(a.z, b.z, u)); } P.needsUpdate = true; }

/* ---------- Lage, Klappen, Räder, Triebwerke ---------- */
let pose0 = '', fanA = 0; const setAtt = (g, r, k, fl) => { g.position.set(r.x, Math.max(Y(r.ft), fl) + GH * k, r.z); g.rotation.set(r.bank * DEG, headRot(r.trk), (r.pitch || 0) * DEG); g.scale.setScalar(k); };
function poseAc(r) { const q = v => Math.round(v * 40) / 40, p = { gear: q(r.gear), conf: q(r.conf), roll: 0, pitch: 0.05, spoiler: 0 }, k = JSON.stringify(p); if (k !== pose0) { pose0 = k; E.pose(p); cutV = null; const i = inside; inside = null; setInside(i ? 'back' : null); } }
function spinFans(dt, r) { fanA += dt * (2 + 9 * (r.n1 || 0.4)); if (E.fans) E.fans.forEach(f => f.set(fanA)); }
