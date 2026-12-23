// Ablauf je Ort: Aufzeichnung im Flugzeug, Prüfstand, Suche, Unfallflug nach den Zahlen aus 05-rechnen.js, Unfallort und Karte.
let R = UN.fly(S.fac), facK = '';
const PX = OX - MLG, WP = (X, y, z) => P(X, y, z).applyMatrix4(ACF.matrixWorld);
const recompute = () => { const k = JSON.stringify(S.fac); if (k !== facK) { facK = k; R = UN.fly(S.fac); } };
const accNow = () => Object.values(S.fac).every(Boolean);
const TMAX = () => S.mode === 'run' ? (S.site ? 0 : R.T) : S.mode === 'sea' ? UN.SHIPT : S.mode === 'rec' && S.rec === 'test' ? TD : 0;
const SPD = () => S.mode === 'sea' ? 0.55 : 1;
/* ---------- Wann zeichnen die Recorder auf? ---------- */
const PHASE = {
  power: ['Power on, at the gate', 'Energised for 5 minutes for the checks, then off again', false], start: ['First engine running', 'Recording: well before the aircraft moves', true], flight: ['In flight', 'Recording, whatever the crew do', true],
  down: ['After engine shutdown', 'Recording goes on for 5 minutes', true], off: ['5 minutes after shutdown', 'Stopped automatically', false],
};
const recOn = k => PHASE[S.phase][2] && (S.show === 'both' || S.show === k);

/* ---------- Unfallort am Tag danach ---------- */
const SITE = group(scene), SREL = [];                                    // Ursprung: Hauptfahrwerk nach dem Stillstand
{
  const wh = mStd('#f2f4f6', { roughness: 0.7, side: T.DoubleSide }), bl = mStd('#1d4f9c', { roughness: 0.5 }), dk = mStd('#22262c', { roughness: 0.6 }), ye = mStd('#ffd21a', { roughness: 0.5 }), tape = new T.MeshStandardMaterial({ map: canvasTex(128, 16, g => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fff' : '#d9202c'; g.beginPath(); g.moveTo(i * 16, 16); g.lineTo(i * 16 + 16, 16); g.lineTo(i * 16 + 24, 0); g.lineTo(i * 16 + 8, 0); g.fill(); } }).t, side: T.DoubleSide, roughness: 0.6 });
  tape.map.wrapS = T.RepeatWrapping; const poly = [[-46, -34], [-14, -38], [20, -36], [44, -24], [47, 6], [40, 30], [6, 38], [-30, 36], [-48, 22]];
  for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 9); for (let k = 0; k < n; k++) { const x0 = lerp(a[0], b[0], k / n), z0 = lerp(a[1], b[1], k / n), x1 = lerp(a[0], b[0], (k + 1) / n), z1 = lerp(a[1], b[1], (k + 1) / n), l = Math.hypot(x1 - x0, z1 - z0); mesh(new T.CylinderGeometry(0.025, 0.025, 1.15, 6), dk, SITE, [x0, 0.57, z0]);
    const p = [], uv = [], ix = []; for (let q = 0; q <= 8; q++) { const u = q / 8, y = 1.02 - 0.5 * u * (1 - u); p.push(lerp(x0, x1, u), y, lerp(z0, z1, u), lerp(x0, x1, u), y - 0.09, lerp(z0, z1, u)); uv.push(u * l / 0.8, 1, u * l / 0.8, 0); if (q) { const j = q * 2; ix.push(j - 2, j - 1, j, j, j - 1, j + 1); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); mesh(g, tape, SITE); } }
  // Nummerntafeln an den Spuren
  const MK = [[-32, 4.8], [-24, -5.2], [-13, 1.9], [-6, -7.5], [8, 3.4], [14, -3.6], [21, 2.8], [-19, 7.4]]; MK.forEach(([x, z], i) => { const g = group(SITE, [x, 0, z]); const s = new T.Shape(); s.moveTo(-0.24, 0); s.lineTo(0.24, 0); s.lineTo(0.16, 0.5); s.lineTo(-0.16, 0.5); const ge = new T.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: false }); ge.translate(0, 0, -0.1); mesh(ge, ye, g); for (const f of [0, Math.PI]) mesh(new T.PlaneGeometry(0.3, 0.3), textM([[String(i + 1), 210, 0.54]], 256, 256, { color: 0x111111 }), g, [0, 0.27, f ? -0.112 : 0.112], [0, f, 0]); });
  // Zelt, Lieferwagen, Laserscanner
  { const g = group(SITE, [-27, 0, -22]); for (const x of [-1.9, 1.9]) for (const z of [-1.4, 1.4]) mesh(new T.CylinderGeometry(0.04, 0.04, 2.3, 8), dk, g, [x, 1.15, z]); const r = new T.ConeGeometry(2.85, 1.1, 4, 1); r.rotateY(Math.PI / 4); const m = mesh(r, wh, g, [0, 2.8, 0]); m.scale.z = 0.76; mesh(new T.BoxGeometry(2.4, 0.05, 1.0), wh, g, [0, 0.95, 0]); for (const x of [-1, 1]) mesh(new T.BoxGeometry(0.05, 0.92, 0.9), dk, g, [x, 0.47, 0]); mesh(new T.BoxGeometry(0.42, 0.03, 0.3), dk, g, [-0.4, 0.99, 0]); mesh(new T.BoxGeometry(0.42, 0.28, 0.02), dk, g, [-0.4, 1.13, 0.15], [0.2, 0, 0]); }
  { const g = group(SITE, [-36, 0, -21]); g.rotation.y = 0.3; const s = new T.Shape(); s.moveTo(-2.7, 0.45); s.lineTo(-2.7, 2.35); s.quadraticCurveTo(-2.65, 2.55, -2.4, 2.56); s.lineTo(1.0, 2.52); s.quadraticCurveTo(1.35, 2.5, 1.7, 1.75); s.lineTo(2.55, 1.32); s.quadraticCurveTo(2.8, 1.2, 2.8, 0.9); s.lineTo(2.8, 0.45); s.closePath(); const ge = new T.ExtrudeGeometry(s, { depth: 1.8, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 3 }); ge.translate(0, 0, -0.9); mesh(ge, wh, g); mesh(new T.BoxGeometry(3.6, 0.3, 2.0), bl, g, [-0.8, 1.15, 0]); const gls = mStd('#1b2733', { roughness: 0.1, metalness: 0.6 }); mesh(new T.PlaneGeometry(1.55, 0.95), gls, g, [1.6, 2.09, 0], [0, Math.PI / 2, 0]).rotation.set(0, Math.PI / 2, 0); for (const z of [-0.992, 0.992]) mesh(new T.PlaneGeometry(0.95, 0.6), gls, g, [0.85, 1.95, z], [0, z < 0 ? Math.PI : 0, 0]); for (const x of [-1.7, 1.85]) for (const z of [-0.85, 0.85]) mesh(new T.CylinderGeometry(0.36, 0.36, 0.26, 24), dk, g, [x, 0.36, z], [Math.PI / 2, 0, 0]); }
  { const g = group(SITE, [6, 0, -15]); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; const l = mesh(new T.CylinderGeometry(0.025, 0.025, 1.6, 6), ye, g, [Math.cos(a) * 0.28, 0.72, Math.sin(a) * 0.28]); l.rotation.set(Math.sin(a) * 0.36, 0, -Math.cos(a) * -0.36); } SITE.scan = group(g, [0, 1.62, 0]); mesh(rbox(0.22, 0.36, 0.2, 0.03), dk, SITE.scan); mesh(new T.CylinderGeometry(0.06, 0.06, 0.24, 14), mStd('#2fd0a0', { emissive: '#2fd0a0', emissiveIntensity: 0.6 }), SITE.scan, [0, 0.02, 0], [Math.PI / 2, 0, 0]); }
  for (const [k, x] of [['fdr', -21], ['cvr', -19.6]]) { const r = makeRecorder(k); r.scale.setScalar(0.12); r.position.set(x, 0.06, -8); r.rotation.y = 0.3; SITE.add(r); SREL.push(r); } mesh(new T.BoxGeometry(3.4, 0.05, 1.6), mStd('#2f6fb0', { roughness: 0.9 }), SITE, [-20.3, 0.03, -8]);
  SITE.traverse(o => { if (o.isMesh) o.castShadow = true; }); SITE.visible = false;
}
const TEAM = [[-21.4, -9.3, Math.PI * -0.42, 'kneel'], [-18.7, -9.2, -Math.PI * 0.55, 'write'], [5.0, -15.8, -0.6, 'point'], [-26.4, -20.6, 1.4, 'write'], [-28.2, -20.7, 1.7, 'stand'], [14.2, -4.6, -1.5, 'kneel'], [15.6, -5.6, 2.4, 'write'], [-5.2, -8.6, 0.6, 'point'], [-33, 5.6, 0.3, 'kneel'], [9, 4.6, 1.2, 'write'], [26, 5, 3.4, 'point'], [-40, -16, 0.4, 'vis']];
const CREWG = glasBesatzung(T, HM, { [0]: { tint: '#8fc0ff', stripes: 4, headset: true }, [1]: { tint: '#74dcc6', stripes: 3, headset: true } }, { low: TOUCH, linear: true, hdr: !!PIPE, parent: scene });   // Piloten durchsichtig, siehe gemeinsam/glas-besatzung.js
function people() {
  for (let i = 0; i < NP; i++) HM.hide(i);
  if (S.mode === 'run' && S.site) { const x0 = R.xStop; TEAM.forEach(([x, z, a, p], i) => { const o = HM.POSE[p], k = p === 'kneel'; HM.set(i + 2, V(x0 + x, k ? 0.5 : HIP, z), a, k ? 0.35 : p === 'write' ? 0.1 : 0, o); }); }
  if (S.mode === 'ac') { for (let i = 0; i < 2; i++) HM.set(i, P(2.86, 3.875, i ? 0.56 : -0.56), 0, 0, { th: [1.57, 1.57], kn: [1.45, 1.45], ar: [0.9, 0.9], vest: 0 }, ACF.matrixWorld); }
  HM.done();
}

/* ---------- Licht und Ort umschalten ---------- */
let shadowT = 0; const isAir = () => S.mode === 'ac' || S.mode === 'run';
function lightMode() {
  const n = S.night ? 1 : 0, air = isAir(), g = U.uGrey.value; STU.value = air ? 0 : 1; U.uNight.value = air ? n : 0; const Q = S.mode === 'rec' ? (n || S.rec === 'test' && S.test === 'fire' ? ['#26344c', '#0a1222'] : ['#f3f7fb', '#c3d1e2']) : S.mode === 'sea' ? (n ? ['#1b2c46', '#0a1322'] : ['#e6eff8', '#b4c8dd']) : (n ? ['#1d2a40', '#0a1220'] : ['#eaf1f9', '#c0cfe0']); const qk = n || S.mode === 'rec' && S.rec === 'test' && S.test === 'fire' ? 1.6 : 2.1; STA.value = lin(Q[0]).multiplyScalar(qk); STB.value = lin(Q[1]).multiplyScalar(qk);
  if (air) { hemiL.intensity = n ? 0.11 : S.mode === 'ac' ? 0.62 : 0.42; keyL.intensity = n ? 0.22 : S.mode === 'ac' ? 1.5 : 2.5 * (1 - 0.6 * g); keyL.color.set(n ? 0x9fb8ff : 0xfff1dc); makeEnv(); }
  else { hemiL.intensity = S.mode === 'sea' ? 1.1 : 0.45; keyL.intensity = S.mode === 'rec' ? 1.9 : 2.2; keyL.color.set(0xfff6ea); studioEnv(); }
  WINL.emissiveIntensity = air && n ? 1.6 : 0; floorM.color.set(n ? '#33445e' : '#ffffff').convertSRGBToLinear(); floorM.opacity = n ? 0.55 : 0.75; if (S.mode === 'rec' && S.rec === 'test' && S.test === 'fire') floorM.color.set('#33445e').convertSRGBToLinear(); if (PIPE) PIPE.CU.uExp.value = air && n ? 2.1 : 0.92;
}
// Unter Wasser: dunkler Hintergrund und Trübung, sobald die Kamera beim Wrack oder beim Horchgerät ist; Feuer auch im hellen Modus vor dunklem Grund
const FOGW = new T.FogExp2(0x000000, 0.03); FOGW.color.setRGB(0.010, 0.050, 0.085);
function viewLight() { const w = S.mode === 'sea' && (S.view === 'wreck' || S.view === 'fish'); scene.fog = w ? FOGW : null; if (w) { STA.value.setRGB(0.02, 0.10, 0.16); STB.value.setRGB(0.006, 0.03, 0.055); } keyL.intensity = S.mode === 'sea' ? w ? 1.0 : 2.2 : keyL.intensity; if (S.mode === 'sea') { hemiL.intensity = w ? 0.7 : 1.1; keyL.color.set(w ? 0x6fb4e0 : 0xfff6ea); hemiL.color.set(w ? 0x5fa8d0 : 0xdcebf8); } else hemiL.color.set(0xdcebf8); }
function applyMode() {
  const m = S.mode; LAND.visible = ACF.visible = isAir(); REC.visible = m === 'rec'; SEAG.visible = m === 'sea'; MAPG.visible = m === 'map'; SITE.visible = m === 'run' && S.site; ACR.visible = m === 'ac'; for (const k in HM.IM) HM.IM[k].visible = isAir();
  U.uGrey.value = m === 'run' ? (S.site ? 0.15 : 0.6) : 0.05; groundM.uniforms.uWet.value = m === 'run' ? (S.site ? 0.25 : 1) : 0; VU.uCl.value.set(m === 'run' ? 700 : 900, m === 'run' ? 1150 : 1700, m === 'run' ? (S.site ? 0.45 : 0.68) : 0.52, isAir() ? 1 : 0); VU.uPl.value = 0; fireL.intensity = 0;
  if (m === 'rec') { TABLE.visible = BOXR.visible = S.rec === 'box'; for (const k in RIG) RIG[k].g.visible = S.rec === 'test' && S.test === k; LOOP.visible = S.rec === 'loop'; recSh.position.y = S.rec === 'box' ? -0.6 : -0.62; BOXR.explode(S.ex); }
  if (m === 'ac') { const fl = S.phase === 'flight'; gearNow = ''; E.gearSep(null); E.pose({ gear: fl ? 0 : 1, conf: 0, spoiler: 0 }); placeAc(-120 - PX, fl ? 2600 : 0, fl ? 2.4 : 0, 0); ACF.position.z = fl ? 0 : -240; ACF.updateMatrixWorld(true); FDG.visible = S.show !== 'cvr'; CVG.visible = S.show !== 'fdr'; }
  if (m === 'run') { ACF.position.z = 0; gearNow = ''; }
  const sc = keyL.shadow.camera, e = m === 'rec' ? 11 : m === 'map' ? 14 : 42; Object.assign(sc, { left: -e, right: e, top: e, bottom: -e }); sc.updateProjectionMatrix(); keyL.castShadow = m !== 'sea'; keyL.shadow.normalBias = m === 'rec' ? 0.015 : 0.05;
  SPR.clear(); lightMode(); viewLight(); people(); shadowT = 0;
}
/* ---------- Flug und Landung ---------- */
const _v = V(0, 0, 0), spW = new T.Color(0.80, 0.86, 0.90), spE = new T.Color(0.20, 0.13, 0.08); let acK = '';
function runFlight(t, dt) {
  const s = S.site ? R.D[R.D.length - 1] : R.at(t), over = s.x - UN.RWY.x1, col = smooth(over, 42, 54), rough = s.off && s.gs > 1 ? 0.35 * Math.sin(t * 23) * Math.min(1, s.gs / 30) : 0;
  setGear(col > 0.5 ? 'nose' : 'ok'); placeAc(s.x - PX, s.h, lerp(s.pit, -5.4, col) + rough, s.off ? 0.6 * Math.sin(t * 9) * Math.min(1, s.gs / 40) : 0.5 * Math.sin(t * 0.6) * (s.h > 1 ? 1 : 0));
  const k = [s.sp.toFixed(2), s.rv.toFixed(1)].join(); if (k !== acK) { acK = k; E.pose({ conf: 5, spoiler: s.sp }); }
  const u = groundM.uniforms.uRut.value; u.set(R.spT < t || S.site ? R.at(R.spT + 0.8).x : 1e6, s.x, UN.RWY.x1 + 50 , 1); if (!(R.over > 0)) u.z = 1e6;
  SITE.position.x = R.xStop; if (S.site) SITE.scan.rotation.y = performance.now() / 1400;
  if (dt > 0 && s.h < 0.05 && s.gs > 25) { SPR.m.uniforms.uCol.value.copy(s.off ? spE : spW); const n = Math.min(24, Math.ceil(dt * (s.off ? 420 : 300))), v = s.gs * 0.5144; for (let i = 0; i < n; i++) { const sd = rnd() < 0.5 ? -1 : 1, back = rnd() * v * dt, nose = s.off && col > 0.3 && rnd() < 0.5; const x = s.x + (nose ? 16 : 0) - 1 - back; SPR.emit(_v.set(x, 0.3, nose ? (rnd() - 0.5) * 2 : sd * (3.8 + (rnd() - 0.5))), V(v * (s.off ? 0.45 : 0.25) * rnd(), (s.off ? 5 : 3.2) * rnd() * v / 60 + 1, sd * (2 + 5 * rnd()) * v / 60), s.off ? 0.7 + rnd() * 0.8 : 0.9 + rnd(), 0.5 + 0.7 * rnd()); } }
  const tr = S.site ? 0 : t - (R.tStop || 1e9) + 6; TRUCKS.forEach((q, i) => { q.g.visible = !S.site; const g = R.over > 0 ? 1 : 0; q.g.position.set(lerp(1130 + i * 16, R.xStop - 48 - i * 15, g * smooth(tr, 0, 17 + i)), 0, lerp(70, 13 + i * 9, g * smooth(tr, 0, 9 + i))); q.g.rotation.y = g * tr > 0 && tr < 9 ? 0.35 : 0; q.bl.forEach((b, j) => { b.visible = g && tr > 0 && Math.sin(performance.now() / 90 + j * Math.PI + i) > 0; }); });
}
function runAc(dt) { const f = recOn('fdr'), c = recOn('cvr'); FDG.children.forEach(o => { if (o.material.uniforms) o.material.uniforms.uOn.value = f ? 1 : 0; }); CVG.children.forEach(o => { if (o.material.uniforms) o.material.uniforms.uOn.value = c ? 1 : 0; }); RF.led.visible = f; RC.led.visible = c; }
function runRec(t) {
  if (S.rec === 'test') { const u = clamp(t / TD, 0, 1); RIG[S.test].set(u, t); const f = S.test === 'fire' ? smooth(u, 0, 0.06) * (1 - smooth(u, 0.82, 0.88)) : 0; VU.uPl.value = f; if (f) { VU.uPS.value.set(0, 0.7, 0); VU.uPW.value.set(1, 0, 0.35); VU.uPR.value = 1.05; VU.uPA.value.set(-3, 0.3, -3); VU.uPB.value.set(5, 9.5, 3); } fireL.position.set(0, 1.4, 1.2); fireL.intensity = 26 * f * (0.85 + 0.15 * Math.sin(t * 19)); fireL.distance = 20; }
  if (S.rec === 'loop') { loopU.uEv.value = (S.after + 1 / 6) / S.cap; loopU.uW.value = Math.max(1 / 6 / S.cap, 0.012); loopU.uN.value = S.cap >= 25 ? 25 : S.cap >= 2 ? 24 : 30; loopU.uNow.value = (performance.now() / 1000 * 0.012) % 1; }
}
function runAll(t, dt) {
  const now = performance.now() / 1000; U.uT.value = now; for (const m of flowMs) m.uniforms.uT.value = now;
  if (S.mode === 'run') { runFlight(t, dt); SPR.step(dt); } else if (S.mode === 'ac') runAc(dt); else if (S.mode === 'rec') runRec(t); else if (S.mode === 'sea') runSea(t, dt); else runMap(t);
  // Schatten und Bodenschatten folgen
  if (isAir()) { const c = ACF.position; keyL.target.position.set(c.x, c.y + 2, c.z); shadeP.position.x = c.x; shadeP.position.z = c.z; } else keyL.target.position.set(S.mode === 'map' ? MCX : 0, 0, S.mode === 'map' ? MCZ : 0);
  keyL.target.updateMatrixWorld(); keyL.position.copy(keyL.target.position).addScaledVector(SUN, 120);
}
/* ---------- Untertitel: was der Stimmenrekorder hört, mit der gerade eingestellten Uhrabweichung ---------- */
const sayAt = t => { if (!accNow()) return null; const L = UN.transcript(R), d = S.off - UN.SHIFT; let r = null; for (const e of L) if (t >= e[0] + d && t < e[0] + d + 4.6) r = e; return r; };
