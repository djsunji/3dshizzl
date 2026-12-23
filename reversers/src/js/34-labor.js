// Halle für alles, was man auf der Piste nicht sieht: Flügelschnitt im Luftstrom, LEAP-1A aufgeschnitten, Boeing 737-200 mit Schalenumkehrern.
renderer.localClippingEnabled = true;
const lab = new T.Scene();
const LG = { air: new T.Group(), eng: new T.Group(), tgt: new T.Group() }; for (const k in LG) { LG[k].visible = false; lab.add(LG[k]); }
const labU = { uTop: { value: lin('#1a2b45') }, uBot: { value: lin('#0b1424') } }; {
  const sky = new T.Mesh(new T.SphereGeometry(900, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, toneMapped: false, uniforms: labU, vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 uTop, uBot; varying vec3 p; void main(){ gl_FragColor = linearToOutputTexel(vec4(mix(uBot, uTop, smoothstep(-0.05, 0.55, p.y)), 1.0)); }' })); lab.add(sky);
  const fl = cnvT(1024, 1024, (x, w) => { x.fillStyle = '#2a3a52'; x.fillRect(0, 0, w, w); x.strokeStyle = 'rgba(160,190,230,.14)'; x.lineWidth = 2; for (let i = 0; i <= 16; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, w); x.moveTo(0, i * 64); x.lineTo(w, i * 64); x.stroke(); } }), al = cnvT(256, 256, x => { const g = x.createRadialGradient(128, 128, 10, 128, 128, 128); g.addColorStop(0, '#fff'); g.addColorStop(0.55, '#bbb'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }, false);
  const f = new T.Mesh(new T.PlaneGeometry(110, 110), new T.MeshStandardMaterial({ map: fl, alphaMap: al, transparent: true, roughness: 0.72, metalness: 0.1, envMapIntensity: 0.4 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; lab.add(f);
}
const labSun = new T.DirectionalLight(0xffffff, 1.5), labHemi = new T.HemisphereLight(0xdce8ff, 0x33415a, 0.55); labSun.position.set(-7, 16, 13); labSun.castShadow = true; labSun.shadow.mapSize.set(2048, 2048); labSun.shadow.bias = -0.0004; labSun.shadow.normalBias = 0.03; { const c = labSun.shadow.camera; c.left = c.bottom = -20; c.right = c.top = 20; c.far = 70; } lab.add(labSun, labSun.target, labHemi);
{ // Spiegelungen: Studio mit Lichtbändern
  const es = new T.Scene(), g = new T.SphereGeometry(40, 32, 16), p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const h = Math.max(0, p.getY(i) / 40); c.set([0.10 + 0.24 * h, 0.12 + 0.28 * h, 0.16 + 0.34 * h], i * 3); } g.setAttribute('color', new T.BufferAttribute(c, 3)); es.add(new T.Mesh(g, new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true })));
  const pane = (x, y, z, w, h, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(i, i, i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); }; pane(0, 24, 0, 34, 10, 6); pane(-14, 20, 14, 6, 18, 4); pane(14, 18, 14, 6, 18, 3.4); pane(-24, 6, 9, 10, 13, 2); pane(24, 7, 7, 10, 15, 1.8); pane(0, 5, 28, 20, 8, 2);
  const pm = new T.PMREMGenerator(renderer), rt = pm.fromScene(es, 0.02); lab.environment = rt.texture; pm.dispose();
}
themeHooks.push(d => { labU.uTop.value.copy(lin(d ? '#0d1729' : '#2d4568')); labU.uBot.value.copy(lin(d ? '#060b15' : '#101d33')); });

/* ---------- Flügelschnitt mit Rauch ---------- */
const AC0 = { x: -SEC.CH * 0.62, y: 2.35 }, ax = x => x * SEC.CH, SPOM = { m: null, a: -1, shown: 0 };
const PMAT = { wing: new T.MeshStandardMaterial({ color: lin('#e9edf2'), roughness: 0.38, metalness: 0.15 }), face: new T.MeshStandardMaterial({ color: lin('#9fb2ca'), roughness: 0.6, emissive: lin('#6f86a6'), emissiveIntensity: 0.25 }), spo: new T.MeshStandardMaterial({ color: lin('#ffb02e'), roughness: 0.45, emissive: lin('#ff9f1c'), emissiveIntensity: 0.18 }) };
const slab = (P, m, z0, d) => { const g = new T.ExtrudeGeometry(new T.Shape(P.map(p => new T.Vector2(ax(p[0]), ax(p[1])))), { depth: d, bevelEnabled: false, curveSegments: 1 }); g.translate(0, 0, z0 - d); const o = new T.Mesh(g, [m.f, m.s]); o.castShadow = o.receiveShadow = true; return o; };
const WG = new T.Group(); WG.position.set(AC0.x, AC0.y, 0); LG.air.add(WG);
for (const P of [SEC.slat, SEC.main, SEC.flap]) WG.add(slab(P, { f: PMAT.face, s: PMAT.wing }, 0, 3.6));
function setSpoiler(a) { if (Math.abs(a - SPOM.a) < 0.05) return; const jump = Math.abs(a - SPOM.a) > 1; SPOM.a = a; if (SPOM.m) { WG.remove(SPOM.m); SPOM.m.geometry.dispose(); } SPOM.m = slab(SEC.spo(a), { f: PMAT.spo, s: PMAT.spo }, 0.004, 3.6); WG.add(SPOM.m); void jump; }
let airKey = null; function airSet(a) { const k = Math.round(a); if (k === airKey) return; airKey = k; AIR.set(airBodies(k)); }
const LINES = LOW ? 26 : 34, PER = Math.round(AIR.NX * 0.85), NS = LINES * PER, SX = new Float32Array(NS), SY = new Float32Array(NS), SO = new Float32Array(NS * 3), SA = new Float32Array(NS), nextOf = new Int32Array(LINES); let emT = 0;
const lineY = l => 3 + (l + 0.5) / LINES * (AIR.NY - 6); for (let i = 0; i < NS; i++) { SX[i] = 2 + (PER - 1 - i % PER) / PER * (AIR.NX + 6); SY[i] = lineY(Math.floor(i / PER)); }
const smG = new T.BufferGeometry(); smG.setAttribute('position', new T.BufferAttribute(SO, 3).setUsage(T.DynamicDrawUsage)); smG.setAttribute('aA', new T.BufferAttribute(SA, 1).setUsage(T.DynamicDrawUsage));
const smM = [[0.06, 1], [-1.8, 0.4]].map(([z, a]) => { const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { uS: { value: 400 }, uA: { value: a }, uD: { value: SEC.CH / AIR.xs * 1.75 } }, vertexShader: 'attribute float aA; uniform float uS, uD; varying float vA; void main(){ vA = aA; vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; gl_PointSize = max(1.5, uS * uD / -p.z); if (aA == 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }', fragmentShader: 'uniform float uA; varying float vA; void main(){ vec2 q = gl_PointCoord * 2.0 - 1.0; float r = dot(q, q); if (r > 1.0) discard; vec3 c = vA > 0.0 ? vec3(0.80, 0.91, 1.0) : vec3(1.0, 0.62, 0.36); gl_FragColor = vec4(c, (1.0 - r) * abs(vA) * uA * 0.5); }' }); const p = new T.Points(smG, m); p.position.z = z; p.frustumCulled = false; p.renderOrder = 8; WG.add(p); return m; });
const vO = [0, 0]; let budget = 5;
function airStep(n) {
  const t = performance.now(); for (let i = 0; i < n; i++) AIR.step(); const ms = performance.now() - t; if (n) budget = clamp(budget + (ms > 11 ? -1 : ms < 7 ? 0.25 : 0), 2, 7);
  const hx = (SEC.hinge[0] - 0.02) * AIR.xs + AIR.OX, on = SPOM.a > 6; for (let i = 0; i < NS; i++) { const x = SX[i]; if (x > AIR.NX) continue; AIR.vel(x, SY[i], vO); SX[i] = x + vO[0] * n; SY[i] += vO[1] * n; }
  emT += AIR.U * n; const gap = AIR.NX * 1.02 / PER; while (emT > gap) { emT -= gap; for (let l = 0; l < LINES; l++) { const i = l * PER + nextOf[l]; nextOf[l] = (nextOf[l] + 1) % PER; SX[i] = 2 + emT; SY[i] = lineY(l); } }
  for (let i = 0; i < NS; i++) { const x = SX[i], k = (Math.round(SY[i]) * AIR.NX + (x | 0)) | 0; let a = x > AIR.NX - 2 ? 0 : smooth(x, 1, 6) * (1 - smooth(x, AIR.NX * 0.9, AIR.NX - 2)); if (a > 0) { if (AIR.e[k] > 0.6) a = 0; else { AIR.vel(x, SY[i], vO); if (on && x > hx && vO[0] < AIR.U * 0.55) a = -a; } } SA[i] = a; SO[i * 3] = ax((x - AIR.OX) / AIR.xs); SO[i * 3 + 1] = ax((SY[i] - AIR.OY) / AIR.xs); }   // langsame, wirbelnde Luft hinter dem Spoiler: orange
  smG.attributes.position.needsUpdate = smG.attributes.aA.needsUpdate = true;
}
const airUp = arrow3(C.lift, 0.2, lab), airBk = arrow3(C.aero, 0.2, lab);

/* ---------- LEAP-1A im Schnitt ---------- */
const CUTP = [new T.Plane(V(0, 0, -1), 0)], EY = 2.3; let LEAP = null, leapCut = null;
const eHold = new T.Group(); eHold.position.set(-0.8, EY, 0); LG.eng.add(eHold); const EFL = streams(3.2, eHold, 12); let eKey = '';
const HRS_CUT = [0.12, 0.75, 1.4, 2.1, 2.8, 3.5, 4.2, 4.9, 5.5, 5.88];
function engInit() {
  if (LEAP) return; LEAP = window.buildLEAP1A(Math.min(2, devicePixelRatio || 1)); eHold.add(LEAP.root); LEAP.root.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; if (o.isSprite) o.visible = false; });
  LEAP.comps.forEach(c => { if (/^(agb|start|eec|oil|fuel|acc|sens|fire|bleed)$/.test(c.id)) c.g.visible = false; });
  // Ständer
  const st = new T.MeshStandardMaterial({ color: lin('#3a4c66'), roughness: 0.5, metalness: 0.5 }); for (const x of [-0.35, 1.0]) { const p = new T.Mesh(new T.CylinderGeometry(0.045, 0.06, EY - 1.28, 16), st); p.position.set(x, -EY + (EY - 1.28) / 2, 0); p.castShadow = true; eHold.add(p); const b = new T.Mesh(new T.CylinderGeometry(0.3, 0.34, 0.05, 32), st); b.position.set(x, -EY + 0.03, 0); eHold.add(b); }
}
function setCut(on) { if (leapCut === on) return; leapCut = on; LEAP.comps.forEach(c => c.mats.forEach(m => { if (!m.userData.clip) return; m.clippingPlanes = on ? CUTP : null; m.side = on ? T.DoubleSide : m.side; m.needsUpdate = true; })); }
let kShow = 0, engA = 0;
function engStep(dt, inst) {
  engInit(); const cut = S.view !== 'whole', open = S.k; kShow = inst ? open : kShow + clamp(open - kShow, -dt / 1.9, dt / 1.9); setCut(cut); LEAP.setReverser(kShow); engA += dt * (S.n ? 9 : 4); LEAP.SPIN.forEach(o => { o.g.rotation.x = -(o.spool === 1 ? engA : engA * 2.3); });
  const r = S.n ? 1 : BR.ENG.ri, k = [kShow.toFixed(2), S.kt, S.n, cut].join(); if (k !== eKey) { eKey = k; streamGeo(engineFlow({ k: kShow, V: S.kt * KT, r, hrs: cut ? HRS_CUT : HRS_AC, core: cut ? [0.3, 1.7, 3.0, 4.3, 5.7] : [2, 5, 8, 11], far: 6.5 }), EFL); } EFL.material.uniforms.uT.value += dt * (0.8 + 1.4 * r);
}

/* ---------- Boeing 737-200: Schalen hinter der Düse ---------- */
let B732 = null, TFL = null, tKey = '', kT = 0, tgtY = 0;
function tgtInit() {
  if (B732) return; B732 = window.makeB732(T, renderer); LG.tgt.add(B732.ROOT); if (B732.poseGear) B732.poseGear(1); B732.ROOT.updateMatrixWorld(true);
  const bx = new T.Box3(); B732.ROOT.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; if (o.visible) bx.expandByObject(o); } if (o.isSprite) o.visible = false; }); tgtY = -bx.min.y; B732.ROOT.position.y = tgtY; B732.ROOT.position.x = 14.5; B732.ROOT.updateMatrixWorld(true);
  const h = new T.Group(); h.position.set(14.5 - 11.55, tgtY - 1.81, 4.83); h.rotation.y = Math.PI; LG.tgt.add(h); TFL = streams(5.5, h, 14);   // rechtes Triebwerk: s nach hinten ist −x
}
// Der ganze Strahl trifft auf die Schalen und läuft nach oben und unten nach vorn; die Teilung ist 35° gekippt
function tgtFlow(k, V0, r) {
  const L = [], tl = 35 * DEG, n = 16; for (let i = 0; i < n; i++) { const a = i / n * TAU, ph = PH[i], y = 0.3 * Math.sin(a), z = 0.3 * Math.cos(a), p = [V(3.6, y * 0.8, z * 0.8), V(5.0, y, z)], c = i % 3 ? '#1787ff' : '#ff6a1a', len = 2.2;
    if (k < 0.35) { L.push({ p: smoothPath(p.concat([V(7, y * 1.15, z * 1.15), V(11, y * 1.7, z * 1.7)]), 30), c, a: 0.95, a1: 0.05, ph, len }); continue; }
    const u = Math.sin(a) >= 0 ? 1 : -1, sp = (z / 0.3) * 0.55, dir = (d, w) => V(0, d * Math.cos(tl) - w * Math.sin(tl), d * Math.sin(tl) + w * Math.cos(tl)), q = (x, d, w) => dir(u * d, w).add(V(x, 0, 0)); const K = clamp((V0 - 12) / 60, 0, 1), f = r * (1 - 0.55 * K);
    L.push({ p: smoothPath(p.concat([V(6.0, y * 1.1, z * 1.1), q(6.45, 0.55, sp * 0.8), q(6.1, 1.05, sp), q(6.1 - 1.7 * f, 1.75, sp * 1.7), q(6.1 - 2.5 * f + 0.6 * K, 2.4, sp * 2.3), q(6.1 - 2.3 * f + 2.4 * K, 3.0, sp * 2.9)]), 46), c, a: 1, a1: 0.25, ph, len }); }
  return L;
}
function tgtStep(dt, inst) { tgtInit(); kT = inst ? S.k : kT + clamp(S.k - kT, -dt / 1.9, dt / 1.9); B732.ENG.forEach(E => E.setReverser(kT)); const r = S.n ? 1 : 0.4, k = [kT.toFixed(2), S.kt, S.n].join(); if (k !== tKey) { tKey = k; streamGeo(tgtFlow(kT, S.kt * KT, r), TFL); } TFL.material.uniforms.uT.value += dt * (0.8 + 1.4 * r); }
const labOn = () => /^(air|eng|tgt)$/.test(S.scene);
