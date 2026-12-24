// Kabine des A321neo mit Fluggästen: jeder hat eine eigene Empfindlichkeit, eine Scheibe über dem Kopf zeigt die Stufe, eine Tüte das Ende.
// Säulen über dem Rumpf: Anteil, der an diesem Ort erbricht. Dazu das Cockpit als Simulator mit Bildschirm.
const SIGNL = { visible: true };                                              // von setCut (turbulence-cabin) verlangt, hier ohne Zeichen
const STC = MS.STAGE.map(q => lin(q.c));
const calmPose = (i, q) => { const p = person(outfit(i, q)); legSit(p, 1); armRest(p, 1); return p; };
const flatten = p => { p.updateMatrixWorld(true); const L = []; p.traverse(o => { if (o.isMesh) L.push({ geo: o.geometry, m: o.matrixWorld, c: o.material.color }); }); return mergeC(L); };
const BAGG = (() => { const g = new T.CylinderGeometry(0.055, 0.045, 0.16, 4, 1); g.rotateY(Math.PI / 4); g.scale(0.7, 1, 1.1); return g; })(), DISG = new T.CylinderGeometry(0.12, 0.12, 0.05, 28), RING = new T.TorusGeometry(0.1, 0.02, 10, 32).rotateX(Math.PI / 2);
// Gruppe sitzender Menschen als Instanzen; list: [{ x, y, z, ry? }], stageOf(i) -> 0 … 4
function crowd(list, parent, k, q) {
  const K = 10, z0 = new T.Matrix4().makeScale(0, 0, 0), o3 = new T.Object3D(), A = [], B = [];
  for (let v = 0; v < Math.min(K, list.length); v++) for (const sick of [0, 1]) { const p = calmPose(v, q); if (sick) { p.userData.up.rotation.z = -0.42; p.userData.hd.rotation.z = -0.35; p.userData.arms.forEach(a => { a.sh.rotation.set(0, -a.s * 0.35, 0.55); a.el.rotation.set(0, 0, 0.95); }); } else p.userData.hd.rotation.z = -0.12; const sub = list.map((s, i) => i).filter(i => i % K === v), m = new T.InstancedMesh(flatten(p), PM, sub.length); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; parent.add(m); (sick ? B : A).push({ m, sub }); }
  const dm = new T.MeshStandardMaterial({ roughness: 0.5, emissive: 0x000000 }), D = new T.InstancedMesh(DISG, dm, list.length); dm.onBeforeCompile = h => { h.fragmentShader = h.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * 0.75;'); }; const G = new T.InstancedMesh(BAGG, mStd('#f4f4ee', { roughness: 0.8 }), list.length); for (const m of [D, G]) { m.frustumCulled = false; m.castShadow = true; parent.add(m); } let key = '';
  return { n: list.length, D, show(st, dy) {
    const kk = st.join('') + (dy || 0); if (kk === key) return; key = kk; D.geometry = (dy || 1) > 1 ? DISG : RING;
    for (const [L, s] of [[A, 0], [B, 1]]) for (const { m, sub } of L) { sub.forEach((i, j) => { const a = list[i]; if ((st[i] >= 3 ? 1 : 0) !== s) { m.setMatrixAt(j, z0); return; } o3.position.set(a.x, a.y, a.z); o3.rotation.set(0, ((i * 0.37) % 1 - 0.5) * 0.12, 0); o3.scale.setScalar(k); o3.updateMatrix(); m.setMatrixAt(j, o3.matrix); }); m.instanceMatrix.needsUpdate = true; }
    list.forEach((a, i) => { const s = st[i]; o3.rotation.set(0, 0, 0); o3.scale.setScalar((s ? 1 : 0.55) * (dy || 1)); o3.position.set(a.x + (s >= 3 ? 0.3 : 0.05), a.y + (s >= 3 ? 0.97 : 1.03) * k, a.z); o3.updateMatrix(); D.setMatrixAt(i, o3.matrix); D.setColorAt(i, STC[s]); if (s === 4) { o3.position.set(a.x + 0.47 * k, a.y + 0.62 * k, a.z); o3.rotation.set(0, 0, -0.35); o3.scale.setScalar(1); o3.updateMatrix(); G.setMatrixAt(i, o3.matrix); } else G.setMatrixAt(i, z0); });
    D.instanceMatrix.needsUpdate = G.instanceMatrix.needsUpdate = true; D.instanceColor.needsUpdate = true;
  } };
}

/* ---------- Fluggäste ---------- */
// rank: Empfindlichkeit 0 … 100, in jedem Bereich gleich verteilt, damit nur der Platz den Unterschied macht
const PAXL = (() => { const r = rng(77), L = SEATS.filter(() => r() < 0.9).map(s => { const p = P(s.X, FLY + 0.5, s.z); return { X: s.X, zs: s.z, x: p.x, y: p.y, z: p.z, win: Math.abs(s.z) > 1.2 }; }); const q = rng(5), Z = {}; L.forEach((p, i) => { const k = (p.X < 14 ? 0 : p.X < 27 ? 2 : 4) + (p.win ? 1 : 0); (Z[k] = Z[k] || []).push(i); }); for (const k in Z) { const o = Z[k]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(q() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } o.forEach((i, n) => { L[i].rank = (n + 0.5) / o.length * 100; }); } return L; })();
const PAX = crowd(PAXL, ACF, MK, 0.12);
const gazeOf = p => S.gaze === 'mix' ? (p.win ? 'window' : 'read') : S.gaze;
// Bereiche für die Zahlen: vorn, am Flügel, hinten
const ZONES = [['Front', 0, 14], ['Near the wing', 14, 27], ['Back', 27, 50]];
const stageFor = (m, rank) => { const v = m / rank; return v >= 1 ? 4 : v >= 0.62 ? 3 : v >= 0.36 ? 2 : v >= 0.18 ? 1 : 0; };
function cabState() { const st = PAXL.map(p => stageFor(MS.seatMsi(S.f, S.a, S.t, p.X, MS.conflict(gazeOf(p), S.ad ? 1 : 0)), p.rank)), z = ZONES.map(([n, a, b]) => { const I = PAXL.map((p, i) => i).filter(i => PAXL[i].X >= a && PAXL[i].X < b); return { n, k: I.filter(i => st[i] === 4).length, t: I.length, p: I.reduce((s, i) => s + MS.seatMsi(S.f, S.a, S.t, PAXL[i].X, MS.conflict(gazeOf(PAXL[i]), S.ad ? 1 : 0)), 0) / I.length }; }); return { st, z, k: st.filter(s => s === 4).length, u: st.filter(s => s > 0).length, t: st.length }; }

/* ---------- Säulen je Reihe über dem Rumpf ---------- */
const BARX = []; for (let X = 5.5; X <= 37; X += 1.05) BARX.push(X);
const BARS = new T.InstancedMesh(new T.CylinderGeometry(0.34, 0.34, 1, 28).translate(0, 0.5, 0), new T.MeshStandardMaterial({ roughness: 0.25, metalness: 0.1 }), BARX.length); BARS.frustumCulled = false; ACF.add(BARS); const BY = FLY + 2.62;
function showBars() { const o = new T.Object3D(), c = new T.Color(); BARX.forEach((X, i) => { const v = MS.seatMsi(S.f, S.a, S.t, X, MS.conflict(S.gaze === 'mix' ? 'read' : S.gaze, S.ad ? 1 : 0)); o.position.copy(P(X, BY, 0)); o.scale.set(1, 0.04 + v * 0.075, 1); o.updateMatrix(); BARS.setMatrixAt(i, o.matrix); const s = MS.stage(v); BARS.setColorAt(i, c.copy(STC[s])); }); BARS.instanceMatrix.needsUpdate = true; BARS.instanceColor.needsUpdate = true; }
// Ruhelinie in der Luft und Achse durch den Schwerpunkt
const REST = group(scene); { const m = flat('#2f6fd6', 1), a = P(-6, FLY - 1.9, -7), b = P(48, FLY - 1.9, -7), n = 40; for (let i = 0; i < n; i++) { const q = mesh(new T.BoxGeometry(Math.abs(b.x - a.x) / n * 0.55, 0.15, 0.08), m, REST); q.position.copy(a).lerp(b, (i + 0.5) / n); } }
const CGM = group(ACF, P(MS.XCG, FLY + 0.35, -2.3).toArray()); { const t = canvasTex(128, 128, g => { g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 64, 62, 0, TAU); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.moveTo(64, 64); g.arc(64, 64, 56, 0, Math.PI / 2); g.fill(); g.beginPath(); g.moveTo(64, 64); g.arc(64, 64, 56, Math.PI, Math.PI * 1.5); g.fill(); g.lineWidth = 6; g.strokeStyle = '#111'; g.beginPath(); g.arc(64, 64, 57, 0, TAU); g.stroke(); }); const m = mesh(new T.CircleGeometry(0.62, 40), new T.MeshBasicMaterial({ map: t.t, side: T.DoubleSide, depthTest: false, transparent: true }), CGM, null, [0, Math.PI, 0]); m.renderOrder = 20; }

/* ---------- Sitzplan von oben: Dach und Fächer mit einer Ebene weg, die mit dem Flugzeug geht ---------- */
const TOPL = new T.Plane(V(0, -1, 0), 0), TOPW = new T.Plane(), TOPA = [TOPW]; let planOn = false;
function setPlan(on) { if (planOn === on) return; planOn = on; if (on) { cutNow = null; setCut(''); const L = new Set([...FUSM, ...E.decalMats, E.M.ckWall, ...KABM, ...WINC, ...CONC, ...PAN].filter(Boolean)); for (const m of L) { m.clippingPlanes = TOPA; m.needsUpdate = true; } } else { cutNow = null; } }
function planPlane() { TOPL.constant = FLY + 1.18; TOPW.copy(TOPL).applyMatrix4(ACF.matrixWorld); }

/* ---------- Cockpit als Simulator: Piloten, gewölbter Bildschirm ---------- */
const PIL = [-1, 1].map(s => { const p = hdrGlass(GM.person({ stripes: s < 0 ? 4 : 3, headset: 1 })); ACF.add(p); p.position.copy(P(2.86, 3.815, s * 0.56)); return p; });
ACF.updateMatrixWorld(true);
const locOf = (o, y) => { const v = V(0, y || 0, 0); o.localToWorld(v); return ACF.worldToLocal(v); };
const STK = E.ck.COCKPIT.stick.map(g => locOf(g, 0.13)).sort((a, b) => a.z - b.z), LEV = locOf(E.ck.COCKPIT.thr[0], 0.36);
const SCRU = { uY: { value: 0 }, uR: { value: 0 }, uT: U.uT, uNight: { value: 0 } }, SCR = (() => { const r = 5.2, g = new T.CylinderGeometry(r, r, 4.6, 64, 1, true, Math.PI / 2 - 1.15, 2.3), m = mesh(g, new T.ShaderMaterial({ uniforms: SCRU, side: T.DoubleSide, vertexShader: PICM.vertexShader, fragmentShader: PIC_FS.replace('(vU - 0.5) * vec2(1.5, 1.0)', 'vec2(vU.x - 0.5, vU.y - 0.5) * vec2(2.6, 1.0)') }), ACF); m.position.copy(P(3.4, 4.75, 0)); return m; })();
const SIMB = group(ACF); { const m = mStd('#2a313a', { roughness: 0.6, metalness: 0.3 }), y = 0; const s = mesh(new T.CylinderGeometry(5.3, 5.3, 0.16, 64, 1, true, Math.PI / 2 - 1.17, 2.34), m, SIMB, P(3.4, 7.1, 0).toArray()); m.side = T.DoubleSide; mesh(s.geometry, m, SIMB, P(3.4, 2.42, 0).toArray()); }
const FEET = s => [V(0.62, -0.28, -0.1), V(0.62, -0.28, 0.1)];
function runSim() {
  const ph = PH(), w = MS.wave(ph), ad = S.ad ? 1 : 0; SCRU.uY.value = -w * 0.16; SCRU.uR.value = MS.wave(ph * 0.9 + 0.7) * 0.32;
  PIL.forEach((p, i) => { const L = MS.msi(S.f, S.a * MS.conflict('sim', ad) * (i ? 0.45 : 1), S.t), st = MS.stage(L), u = p.userData, l = q => q.clone().sub(p.position), roll = MS.wave(ph * 0.9 + 0.7) * 0.06; u.state({ sick: [0, 0.25, 0.75, 1, 1][st], shut: Math.sin(S.wall * 0.9 + i) > 0.992, op: 1 }); GM.pose(p, { hands: i ? [l(LEV), l(STK[1])] : [l(STK[0]), l(LEV)], lean: st > 2 ? 0.1 : 0.03, head: [roll, i ? 0.06 : -0.06, st > 2 ? -0.18 : 0], out: 0.35 }); });
}

/* ---------- Alles stellen ---------- */
const AY0 = ACF.position.y; let CAB = null;
const farView = v => ['side', 'plan'].includes(v);
function runCab() {
  const sim = S.mode === 'sim', w = S.wall * TAU * S.f, k = sim ? 0 : farView(S.view) ? 1 : 0.1, A = MS.amp(S.f, S.a) * k, pit = S.a * 0.06 * 9.81 / Math.max(0.35, (TAU * S.f) ** 2) * 0.62 * (farView(S.view) ? 1 : 0.12) * (sim ? 0 : 1);
  ACF.rotation.z = Math.sin(w + 1.2) * pit; const c = P(MS.XCG, FLY, 0); ACF.position.set(c.x - (c.x * Math.cos(ACF.rotation.z) - c.y * Math.sin(ACF.rotation.z)), AY0 + A * MS.wave(w) + c.y - (c.x * Math.sin(ACF.rotation.z) + c.y * Math.cos(ACF.rotation.z)), 0); ACF.updateMatrixWorld(true);
  PIL.forEach(p => { p.visible = sim; }); SCR.visible = SIMB.visible = sim; REST.visible = !sim && S.view === 'side'; CGM.visible = BARS.visible = !sim && farView(S.view) && !S.quiz; for (const m of [PAX.D]) m.visible = !sim && !S.quiz;
  if (sim) { runSim(); return; } if (S.view === 'plan') planPlane(); CAB = cabState(); PAX.show(S.quiz ? PAXL.map(() => 0) : CAB.st, S.view === 'plan' ? 1.5 : 1); if (S.view === 'plan') BARS.visible = false; if (BARS.visible) showBars();
}
