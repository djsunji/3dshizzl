// Dejans Diamond DA42 (da42/src): das wirkliche Flugzeug, darüber als rosa Schatten die Lage, welche die AHRS meldet. Durchsichtig zeigt es die Geräte
// der AHRS mit ihren Leitungen. Dazu Pfeile für die Senkrechte und am Boden Schlepper und Lastwagen.
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
let DA; try { DA = window.makeDA42(T); } catch (e) { console.error('DA42', e); fail('The aircraft could not be built. Please reload the page.'); throw e; }
CU.list.forEach(c => { c.y += 700; });
const FLY = group(scene), ACP = group(FLY), CGD = V(-0.3, 1.25, 0); ACP.add(DA.ROOT); DA.ROOT.position.copy(CGD).multiplyScalar(-1);
const PD = (x, y, z) => V(x, y, z).sub(CGD);
const SKIN = ['fuselage', 'canopy', 'rear-door', 'wings', 'winglets', 'nacelles', 'stabilizer', 'fin', 'ventral-fin', 'flaps', 'ailerons', 'elevator', 'rudder', 'trim-tab', 'rudder-trim', 'spars', 'firewalls', 'gear-doors', 'propellers'];
/* ---------- Rosa Schatten ---------- */
const GHO = group(FLY), ghM = new T.ShaderMaterial({ uniforms: { uC: { value: lin(KC.shown) }, uA: { value: 0 } }, transparent: true, depthWrite: false, side: T.FrontSide, vertexShader: 'varying float vF; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * normal); vF = 1.0 - abs(dot(n, normalize(-p.xyz))); gl_Position = projectionMatrix * p; }', fragmentShader: 'uniform vec3 uC; uniform float uA; varying float vF; void main(){ gl_FragColor = vec4(mix(uC, vec3(1.0, 0.75, 0.9), vF * 0.5), uA * (0.34 + 0.6 * vF * vF)); }' });
DA.ROOT.updateMatrixWorld(true);
{ const g = group(GHO); g.position.copy(CGD).multiplyScalar(-1); for (const id of ['fuselage', 'canopy', 'rear-door', 'wings', 'winglets', 'nacelles', 'stabilizer', 'fin', 'ventral-fin', 'flaps', 'ailerons', 'elevator', 'rudder']) { const p = DA.byId[id]; if (!p) continue; p.g.traverse(o => { if (!o.isMesh || !o.visible) return; const m = new T.Mesh(o.geometry, ghM); m.matrixAutoUpdate = false; m.matrix.copy(DA.ROOT.matrixWorld).invert().multiply(o.matrixWorld); m.renderOrder = 9; g.add(m); }); } }
/* ---------- Durchsichtig ---------- */
const GLAS = new Map(), glasOf = m => { if (!GLAS.has(m)) { const c = m.clone(); c.transparent = true; c.opacity = Math.min(0.13, m.opacity); c.depthWrite = false; c.side = T.DoubleSide; GLAS.set(m, c); } return GLAS.get(m); };
let xrOn = -1; function setGlass(on) { if (on === xrOn) return; xrOn = on; for (const id of SKIN) { const p = DA.byId[id]; if (!p || id === 'propellers') continue; p.g.traverse(o => { if (!o.isMesh) return; if (!o.userData.fest) { o.userData.fest = o.material; o.userData.ro = o.renderOrder; } const F = o.userData.fest; o.material = on ? Array.isArray(F) ? F.map(glasOf) : glasOf(F) : F; o.renderOrder = on ? 6 : o.userData.ro; }); } UNITS.visible = !!on; }
/* ---------- Pilot aus Glas ---------- */
let PILOT = null; try { const GM = makeGlasmensch(T, { low: isPhone() }); PILOT = GM.sitz({ at: [-0.16, 1.13, -0.275], k: 0.86, lean: -0.14, headset: true, tint: '#8fc0ff', hands: [V(0.13, 1.19, -0.29), V(0.22, 1.12, -0.05)], feet: [V(0.6, 1.02, -0.36), V(0.6, 1.02, -0.19)] }); DA.ROOT.add(PILOT); } catch (e) { console.error('Pilot', e); }
/* ---------- Propellerkreise ---------- */
{ const K = canvasTex(256, 256), g = K.g, a = g.createRadialGradient(128, 128, 14, 128, 128, 127); a.addColorStop(0, 'rgba(40,44,50,0)'); a.addColorStop(0.2, 'rgba(40,44,50,.34)'); a.addColorStop(0.86, 'rgba(40,44,50,.2)'); a.addColorStop(0.92, 'rgba(240,242,245,.4)'); a.addColorStop(1, 'rgba(240,242,245,0)'); g.fillStyle = a; g.fillRect(0, 0, 256, 256); K.t.needsUpdate = true;
  DA.DISC = [-1, 1].map(s => { const m = mesh(new T.CircleGeometry(0.93, 64), new T.MeshBasicMaterial({ map: K.t, transparent: true, depthWrite: false, side: T.DoubleSide }), DA.ROOT, [1.12, 1.21, s * 1.72], [0, Math.PI / 2, 0]); m.renderOrder = 7; return m; }); }
/* ---------- Geräte der AHRS im Flugzeug (Lage schematisch) ---------- */
const UNITS = group(ACP); UNITS.visible = false;
const UP = { ahrs: PD(-1.75, 1.2, 0), mag: PD(-0.45, 1.1, 4.6), gps: PD(-1.35, 1.86, 0), air: PD(0.95, 1.22, 0.12), pitot: PD(0.05, 0.93, -3.1), pfd: PD(0.4, 1.3, -0.28) };
const uM = c => new T.MeshStandardMaterial({ color: lin(c), emissive: lin(c), emissiveIntensity: 0.35, roughness: 0.4, metalness: 0.2 }), UM = {};
{ const bx = (k, w, h, d, c) => { UM[k] = uM(c); const m = mesh(new T.BoxGeometry(w, h, d), UM[k], UNITS); m.position.copy(UP[k]); m.renderOrder = 8; return m; }; bx('ahrs', 0.34, 0.2, 0.26, KC.shown); bx('air', 0.22, 0.14, 0.2, KC.air); UM.mag = uM(KC.mag); const g = mesh(new T.CylinderGeometry(0.13, 0.13, 0.08, 28), UM.mag, UNITS); g.position.copy(UP.mag); UM.gps = uM(KC.gps); const a = mesh(new T.SphereGeometry(0.12, 24, 10, 0, TAU, 0, Math.PI / 2), UM.gps, UNITS); a.scale.y = 0.5; a.position.copy(UP.gps); const p = mesh(new T.CylinderGeometry(0.018, 0.018, 0.36, 10), UM.air, UNITS, null, [0, 0, Math.PI / 2]); p.position.copy(UP.pitot); UNITS.traverse(o => { o.renderOrder = 8; }); }
const WIRES = flowTubes(3.4, 1.2); UNITS.add(WIRES); WIRES.renderOrder = 9; WIRES.material.depthTest = false;
let wireK = ''; function wires(i, live) {
  const k = JSON.stringify([i, live]); if (k === wireK) return; wireK = k; const L = [], ln = (P, c, ok) => { const Q = new T.CatmullRomCurve3(P, false, 'catmullrom', 0.15).getPoints(60); L.push({ p: Q, c: ok ? c : KC.bad, a: ok ? 1 : 0.55, dash: ok ? Math.max(3, Math.round(new T.CatmullRomCurve3(P).getLength() * 1.6)) : 0 }); };
  ln([UP.mag, PD(-0.5, 1.05, 2.4), PD(-0.7, 1.0, 0.6), PD(-1.5, 1.05, 0.12), UP.ahrs], KC.mag, i.mag); ln([UP.gps, PD(-1.6, 1.7, 0), UP.ahrs], KC.gps, i.gps); ln([UP.pitot, PD(-0.4, 1.0, -2.2), PD(-0.2, 1.0, -0.6), PD(0.6, 1.08, -0.1), UP.air], KC.air, i.air); ln([UP.air, PD(0.4, 1.02, 0.3), PD(-0.9, 1.0, 0.25), UP.ahrs], KC.air, i.air); ln([UP.ahrs, PD(-1.2, 1.02, -0.3), PD(-0.1, 0.98, -0.45), PD(0.35, 1.1, -0.4), UP.pfd], KC.shown, live);
  tubeGeo(L, WIRES.geometry); for (const [q, c] of [['mag', KC.mag], ['gps', KC.gps], ['air', KC.air]]) { const b = lin(i[q] ? c : '#5b2a2e'); UM[q].color.copy(b); UM[q].emissive.copy(b); } const b = lin(live ? KC.shown : KC.bad); UM.ahrs.color.copy(b); UM.ahrs.emissive.copy(b);
}
/* ---------- Pfeile: wirkliche, gemessene und gemeldete Senkrechte ---------- */
const mkA = (c, r) => { const a = arrow(c, r), m = a.userData.mat; m.toneMapped = false; m.color.set('#000000'); m.emissive.copy(lin(c)); m.emissiveIntensity = 1; a.visible = false; return a; };
const aReal = mkA('#ffffff', 0.05), aAcc = mkA(KC.acc, 0.065), aFlt = mkA(KC.shown, 0.05); FLY.add(aReal, aAcc, aFlt);
/* ---------- Schlepper und Lastwagen auf dem Vorfeld ---------- */
const GRD = group(FLY), TUG = group(GRD), TRK = group(GRD);
{ const y = mStd('#f2b51d', { roughness: 0.45 }), k = mStd('#1d232b', { roughness: 0.8 }), w = mStd('#eef1f4', { roughness: 0.4 }), gl = mStd('#22364c', { roughness: 0.15, metalness: 0.4 }), wh = (g, x, z, r) => mesh(new T.CylinderGeometry(r, r, 0.22, 24), k, g, [x, r, z], [Math.PI / 2, 0, 0]);
  mesh(new T.BoxGeometry(2.1, 0.55, 1.25), y, TUG, [0, 0.6, 0]); mesh(new T.BoxGeometry(0.8, 0.35, 1.2), y, TUG, [0.6, 1.0, 0]); mesh(new T.BoxGeometry(0.5, 0.16, 1.0), k, TUG, [-0.35, 0.95, 0]); mesh(new T.BoxGeometry(0.14, 0.6, 1.0), k, TUG, [-0.62, 1.2, 0]); for (const x of [-0.65, 0.65]) for (const z of [-0.6, 0.6]) wh(TUG, x, z, 0.3); mesh(new T.CylinderGeometry(0.04, 0.04, 2.2, 10), y, TUG, [-2.1, 0.42, 0], [0, 0, Math.PI / 2]);
  mesh(new T.BoxGeometry(4.2, 2.2, 2.2), w, TRK, [-0.7, 1.9, 0]); mesh(new T.BoxGeometry(1.5, 1.7, 2.1), mStd('#1d6fe0', { roughness: 0.4 }), TRK, [2.25, 1.45, 0]); mesh(new T.BoxGeometry(0.1, 0.75, 1.8), gl, TRK, [3.0, 1.8, 0]); mesh(new T.BoxGeometry(5.8, 0.25, 1.8), k, TRK, [0, 0.65, 0]); for (const x of [-1.9, 2.1]) for (const z of [-0.95, 0.95]) wh(TRK, x, z, 0.45);
  const sh = canvasTex(128, 128), g = sh.g, q = g.createRadialGradient(64, 64, 8, 64, 64, 62); q.addColorStop(0, 'rgba(0,0,0,.42)'); q.addColorStop(0.45, 'rgba(0,0,0,.24)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); const bl = (p, a, b) => { const m = mesh(new T.PlaneGeometry(a, b), new T.MeshBasicMaterial({ map: sh.t, transparent: true, depthWrite: false }), p, [0, 0.03, 0], [-Math.PI / 2, 0, 0]); m.renderOrder = -1; return m; }; bl(TUG, 3.2, 2.4); bl(TRK, 7.6, 4); GRD.sh = bl(GRD, 9, 13); }
/* ---------- Stellen ---------- */
const qe = new T.Euler(), setE = (g, ph, th, ps) => { qe.set(ph, -ps, th, 'YZX'); g.quaternion.setFromEuler(qe); };
let gearK = '', surfK = '', propA = 0, ghA = 0; const DPOS = V(0, 900, 0), _u = V(0, 0, 0);
function placeFly(s, dt) {
  const D = s.D, gnd = !!D.gnd, rw = !!D.rwy; FLY.visible = true; setE(ACP, s.ph, s.th, s.psi); if (gnd) DPOS.set(1500, 1.25, 330); else if (rw) DPOS.set(s.pos[0], 1.25 + s.pos[1], 0); WPOS.copy(DPOS); RWX = rw ? -350 : 0;
  const gr = rw ? 1 - smooth(s.pos[1], 25, 70) : gnd ? 1 : 0, gk = gr.toFixed(2); if (gk !== gearK) { gearK = gk; DA.setGear(gr, 0, 0); }
  const c = { flap: rw ? 12 : 0, ail: clamp((s.w ? s.w[0] : 0) * 40, -12, 12), elev: rw ? -8 * smooth(s.t, 21, 23) : 0, rud: 0, canopy: 0, door: 0, lev: [gnd ? 0 : 0.7, gnd ? 0 : 0.7], sel: ['ON', 'ON'] }, k = JSON.stringify([Math.round(c.ail), Math.round(c.elev), gnd, rw]); if (k !== surfK) { surfK = k; DA.setSurfaces(c); }
  if (!gnd && S.play) propA += dt * 26; DA.spin(propA); DA.DISC.forEach(m => { m.visible = !gnd; });
  const e = AH.att(s), er = AH.err(s), full = s.inv > 0, d = Math.max(Math.abs(er.ph), Math.abs(er.th), Math.abs(er.ps) * 0.7), ga = e && !full && !(S.view === 'inside') ? smooth(d, 1.2, 4) : 0; ghA += (ga - ghA) * (dt ? 1 - Math.exp(-dt / 0.2) : 1); GHO.visible = ghA > 0.02; ghM.uniforms.uA.value = ghA; if (e) setE(GHO, e.ph, e.th, e.ps);
  setGlass(S.xray ? 1 : 0); if (S.xray) { wires(s.o.inp, !full && !!e); WIRES.material.uniforms.uT.value = performance.now() / 1000; }
  // Senkrechten: der Beschleunigungsmesser spürt f, im Bild als gemessenes «Oben»
  const on = S.up && !!e, L = 3.6; aReal.visible = aAcc.visible = aFlt.visible = false; if (on) { const at = V(0, 0.75, 0).applyQuaternion(ACP.quaternion); aReal.set(at, V(0, 1, 0), L * 1.06); const f = s.f; s.fs = s.fs || f.slice(); for (let i = 0; i < 3; i++) s.fs[i] += (f[i] - s.fs[i]) * (dt ? 1 - Math.exp(-dt / (D.rough ? 0.05 : 0.12)) : 1); _u.set(s.fs[0], s.fs[1], s.fs[2]).applyQuaternion(ACP.quaternion); aAcc.set(at, _u, L * clamp(Math.hypot(...s.fs) / AH.G, 0.4, 1.5)); }
  GRD.visible = gnd; if (gnd) { const a = s.psi, tw = s.o.ali === 'tow', st = s.o.ali === 'steel', out = tw ? smooth(s.t, 18, 34) : 1; GRD.position.y = -1.25; TUG.visible = tw && out < 1; TUG.rotation.y = -a; const r = 5.0 + out * 40; TUG.position.set(Math.cos(a) * r - 0.0, 0, Math.sin(a) * r); TRK.visible = st; const q = smooth(s.t, 10, 24) * (1 - smooth(s.t, 58, 72)); TRK.position.set(-1.2 + (1 - q) * (s.t < 40 ? -46 : 46), 0, 9.0); GRD.sh.rotation.z = -a; }
  placeWorld(rw || gnd);
}
const senkSpitze = a => { const h = a.userData.hd; return a.localToWorld(V(0, h.position.y + 0.1, 0)); };
