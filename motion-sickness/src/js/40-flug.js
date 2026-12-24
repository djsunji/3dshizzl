// Flugstunde in der Cessna 172: Schüler links, Fluglehrerin rechts, beide durchsichtig; Land und Quellwolken; Frischluft aus den Düsen.
const FLYG = group(scene); let C2 = null, C2R = null;
try { C2 = makeC172(T); } catch (e) { console.error('C172', e); fail('The training aircraft could not be built.'); throw e; }
C2R = C2.root; C2R.rotation.z = 0; const CESS = group(FLYG); CESS.rotation.order = 'YZX'; CESS.add(C2R); C2R.position.set(1.1, 0, 0);
C2R.traverse(o => { if (o.userData && o.userData.part) o.userData = {}; if (o.isMesh) { const t = Array.isArray(o.material) ? o.material[0] : o.material; o.castShadow = !t.transparent; } });
C2.setSurfaces({ flap: 0, roll: 0, pitch: 0, yaw: 0, trim: 0, doors: 0, brake: false }); const CSEAT = C2R.getObjectByName('seats'); if (CSEAT) CSEAT.visible = true;
// Schnitt in der Ansicht «Crew»: Haut auf der Seite des Schülers weg, die andere Seite bleibt als dunkler Hintergrund
const SK0 = [], GHM = new Map(), CUTL = new T.Plane(V(0, 0, 1), 0.05), CUTW = new T.Plane(), CUTA = [CUTW]; ['fuselage', 'doors', 'firewall', 'cowl', 'wings', 'flaps', 'ailerons', 'struts'].forEach(id => { const g = C2R.getObjectByName(id); if (g) g.traverse(o => { if (o.isMesh) SK0.push([o, o.material]); }); });
const cutM = m => { if (!GHM.has(m)) { const g = m.clone(); g.clippingPlanes = CUTA; g.side = T.DoubleSide; if (!(m.transparent && !m.map) && g.color) g.color.multiplyScalar(0.16); GHM.set(m, g); } return GHM.get(m); };
let xrK = -1; function setXray(x) { if (xrK === x) return; xrK = x; for (const [o, m] of SK0) { o.material = x ? Array.isArray(m) ? m.map(cutM) : cutM(m) : m; o.castShadow = false; } }
const cutPlane = () => { C2R.updateWorldMatrix(true, false); CUTW.copy(CUTL).applyMatrix4(C2R.matrixWorld); };
if (C2.MAT.panel) C2.MAT.panel.color.set('#4d4f52').convertSRGBToLinear(); if (C2.MAT.black) C2.MAT.black.color.set('#30363e').convertSRGBToLinear();
const PROP = C2R.getObjectByName('propeller'); { const c = canvasTex(256, 256, g => { const q = g.createRadialGradient(128, 128, 10, 128, 128, 126); q.addColorStop(0, 'rgba(60,66,76,.2)'); q.addColorStop(0.75, 'rgba(70,76,86,.10)'); q.addColorStop(0.92, 'rgba(235,238,242,.16)'); q.addColorStop(1, 'rgba(235,238,242,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); });
  C2R.updateMatrixWorld(true); const b = new T.Box3().setFromObject(PROP), m = b.getCenter(V(0, 0, 0)), r = Math.max(b.max.y - b.min.y, b.max.z - b.min.z) / 2; const d = mesh(new T.CircleGeometry(r, 48), new T.MeshBasicMaterial({ map: c.t, transparent: true, depthWrite: false, side: T.DoubleSide }), CESS, [m.x, m.y, m.z], [0, Math.PI / 2, 0]); d.renderOrder = 12; PROP.visible = false; }
const CREW2 = [['#8fbcf2', -0.27], ['#7fd6ae', 0.27]].map(([tint, z]) => { const p = hdrGlass(GM.person({ tint, headset: 1 })); C2R.add(p); p.scale.setScalar(0.9); p.position.set(-1.02, -0.2, z); return p; });
// Sichtblende (view limiting device) und Karte
const VISOR = group(CREW2[0].userData.hd, [0.075, 0.15, 0]); { const m = mStd('#20262e', { roughness: 0.7 }); m.side = T.DoubleSide; mesh(new T.CylinderGeometry(0.075, 0.1, 0.13, 24, 1, true, 0.35, Math.PI - 0.7), m, VISOR, [0.02, 0.0, 0], [0, 0, -Math.PI / 2 + 0.15]); mesh(roundBox(0.15, 0.006, 0.15, 0.002), m, VISOR, [0.05, 0.035, 0], [0, 0, 0.1]); }
const CHART = group(C2R, [-0.66, 0.16, -0.27]); { const c = canvasTex(256, 200, g => { g.fillStyle = '#eef3e4'; g.fillRect(0, 0, 256, 200); const r = rng(4); g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.strokeStyle = ['#b9cf9f', '#9cc0dc', '#d9b38a'][i % 3]; g.beginPath(); g.moveTo(r() * 256, 0); g.bezierCurveTo(r() * 256, 70, r() * 256, 130, r() * 256, 200); g.stroke(); } g.strokeStyle = '#c23b8a'; g.lineWidth = 4; g.beginPath(); g.moveTo(30, 170); g.lineTo(110, 90); g.lineTo(225, 40); g.stroke(); g.strokeStyle = '#1d4fa0'; for (const [x, y, q] of [[110, 90, 26], [205, 130, 34]]) { g.beginPath(); g.arc(x, y, q, 0, TAU); g.stroke(); } }); const p = mesh(new T.PlaneGeometry(0.28, 0.21), new T.MeshStandardMaterial({ map: c.t, side: T.DoubleSide, roughness: 0.9 }), CHART); p.rotation.set(0, -Math.PI / 2, 0); CHART.rotation.z = -0.75; }
// Frischluft: Teilchen aus der Düse zum Gesicht
const AIRN = 70, AIRP = new T.InstancedMesh(new T.CapsuleGeometry(0.004, 0.035, 3, 6).rotateZ(Math.PI / 2), flat('#3aa0ff', 0.75), AIRN); AIRP.frustumCulled = false; C2R.add(AIRP); const AR0 = (() => { const r = rng(21); return Array.from({ length: AIRN }, () => [r(), r() - 0.5, r() - 0.5]); })();
function runAir(on) { AIRP.visible = on; if (!on) return; const o = new T.Object3D(), a = V(-0.55, 0.4, -0.42), b = V(-0.92, 0.5, -0.27); AR0.forEach((q, i) => { const u = (q[0] + S.wall * 1.1) % 1, s = 0.02 + u * 0.13; o.position.copy(a).lerp(b, u * 1.15).add(V(0, q[1] * s, q[2] * s)); o.rotation.set(0, 0.6, 0.0); o.scale.setScalar(u < 0.9 ? 1 : (1 - u) * 10); o.updateMatrix(); AIRP.setMatrixAt(i, o.matrix); }); AIRP.instanceMatrix.needsUpdate = true; }
/* ---------- Land: Wald und Wiesen aus Rauschen, ohne harte Feldgrenzen, im Dunst ---------- */
const LANDU = { uSun: U.uSun, uNight: U.uNight, uHaze: U.uHaze, uGrey: U.uGrey, uO: { value: new T.Vector2() } };
const LAND = mesh(new T.PlaneGeometry(70000, 70000), new T.ShaderMaterial({ uniforms: LANDU, vertexShader: 'varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: SKY_GLSL + NOISE_GLSL + `varying vec3 vP; uniform vec2 uO;
void main(){ vec2 p = (vP.xz + uO) * 0.001; vec3 v = vP - cameraPosition; float d = length(v); float a = fb(p * 0.7), b = fb(p * 2.6 + 7.0), c = fb(p * 11.0 + 3.0), e = vn(p * 60.0);
  vec3 col = mix(vec3(0.095, 0.155, 0.055), vec3(0.20, 0.235, 0.085), smoothstep(0.35, 0.65, b)); float f = smoothstep(0.50, 0.56, a * 0.6 + b * 0.25 + c * 0.18); col = mix(col, vec3(0.028, 0.062, 0.026) * (0.75 + 0.5 * e), f); float w = smoothstep(0.012, 0.006, abs(fb(p * 0.45 + 31.0) - 0.5)); col = mix(col, vec3(0.07, 0.13, 0.18), w); float tr = fb(p * 46.0); col *= mix(1.0, 0.62 + 0.8 * tr, f * exp(-d / 5000.0)); col *= 0.8 + 0.4 * c; float sh = smoothstep(0.52, 0.66, fb((vP.xz + uO + uSun.xz / uSun.y * 1200.0) * 0.00055 + 3.0)); col *= 1.0 - 0.42 * sh; col *= mix(1.42, 0.06, uNight);
  vec3 n = normalize(v); col = mix(col, skyCol(normalize(vec3(n.x, 0.02, n.z))), 1.0 - exp(-d / 21000.0)); gl_FragColor = vec4(col, 1.0); }` }), FLYG, [0, -900, 0], [-Math.PI / 2, 0, 0]); LAND.frustumCulled = false;

/* ---------- Ablauf ---------- */
let LSN = MS.lesson([]);
const legNow = () => { const o = LSN.out; return o.find(q => S.t >= q.t0 && S.t < q.t1) || o[o.length - 1] || null; };
const steepAt = q => q && MS.LEG[q.leg].n === 'Steep turns' && !['calm', 'land', 'look'].includes(q.k);
let BANK = 0, HDG = 0;
const FST = { ias: 95, ft: 3500, vs: 0, bank: 0, pitch: 0, hdg: 0 };
function runFly(dt) {
  const q = legNow(), a = q ? q.a : 0.02, ph = S.wall * TAU * 0.25, L = MS.levAt(LSN, S.t), st = LSN.sick && S.t >= LSN.t - 0.05 ? 4 : MS.levStage(L), sit = q ? q.sit : 'pilot', lk = q && q.k === 'look', hood = !lk && q && q.leg === 4 && sit === 'read', chart = !lk && q && q.leg === 2 && sit === 'read';
  const bt = steepAt(q) ? 45 * DEG : S.play && q ? MS.wave(ph * 0.6) * a * 0.9 : MS.wave(ph * 0.6) * 0.03; BANK += (bt - BANK) * clamp(dt * 1.2, 0, 1); HDG -= Math.tan(BANK) * 0.19 * dt * 1.0;
  CESS.rotation.set(BANK, HDG, MS.wave(ph + 0.9) * a * 0.35 + (Math.abs(BANK) > 0.4 ? 0.05 : 0)); CESS.position.y = MS.wave(ph) * a * 1.6; LANDU.uO.value.x += Math.cos(HDG) * 50 * dt; LANDU.uO.value.y -= Math.sin(HDG) * 50 * dt; VU.uClO.value.copy(LANDU.uO.value);
  C2.setSurfaces({ flap: 0, roll: MS.wave(ph + 0.4) * 0.25 * (a * 7), pitch: MS.wave(ph + 1.3) * 0.3 * (a * 6), yaw: 0, trim: 0, doors: 0, brake: false }); VISOR.visible = !!hood; CHART.visible = !!chart;
  const [stu, ins] = CREW2, flying = sit === 'pilot', yk = z => [V(-0.70, 0.07, z - 0.13), V(-0.70, 0.07, z + 0.13)].map(v => v.sub(V(-1.02, -0.2, z)).multiplyScalar(1 / 0.9)), lap = [V(0.31, 0.13, -0.1), V(0.31, 0.13, 0.1)], ch = [V(0.36, 0.36, -0.14), V(0.36, 0.36, 0.14)], ft = [V(0.62, -0.2, -0.09), V(0.62, -0.2, 0.09)];
  stu.userData.state({ sick: [0, 0.3, 0.75, 1, 1][st], shut: st === 4 || Math.sin(S.wall * 0.9) > 0.992, op: 1 }); ins.userData.state({ sick: 0, shut: Math.sin(S.wall * 0.8 + 2) > 0.992, op: 1 });
  GM.pose(stu, { hands: chart ? ch : flying || (hood && st < 4) ? yk(-0.27) : lap, feet: ft, lean: st === 4 ? 0.5 : st === 3 ? 0.14 : 0, head: [0, 0, st === 4 ? -0.5 : chart || hood ? -0.35 : 0], out: 0.25 });
  GM.pose(ins, { hands: flying || (hood && st < 4) ? lap : yk(0.27), feet: ft, lean: 0, head: [0, q && q.k !== 'go' && Math.sin(S.wall * 0.5) > 0 ? 0.55 : 0.05, 0], out: 0.25 });
  Object.assign(FST, { bank: -BANK / DEG, pitch: CESS.rotation.z / DEG + 1, hdg: ((HDG / DEG * -1) % 360 + 360) % 360, vs: MS.wave(ph) * a * 5000, ias: 95 + MS.wave(ph * 0.4) * a * 30, ft: 3500 + MS.wave(ph * 0.5) * a * 300 }); if (S.view === 'eyes') DIALS.draw(); cutPlane();
  runAir(!!q && q.k === 'air'); return { L, st, q };
}
