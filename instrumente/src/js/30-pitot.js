// Pitot-statisches System: Rumpfspitze mit Pitotrohr, Wasserloch und statischer Öffnung, offene Leitungen zu Fahrtmesser,
// Höhenmesser und Variometer (vergrössert über dem Rumpf), Dosen bewegen sich mit, Luft fliesst in den Leitungen.
const GP = group(scene);              // ganzes Bild dieses Teils
const AC = group(GP, [0, -1.2, 0]);   // Flugzeug (neigt sich im Steig- und Sinkflug)
const IX = { asi: -3.3, alt: 0, vsi: 3.3 }, IY = 4.3, IR = 1.25;

/* ---------- Rumpf ---------- */
{
  const body = mesh(new T.CylinderGeometry(1.7, 1.7, 8.5, 48, 1, true), M.shell, AC, [-1.25, 0, 0], [0, 0, Math.PI / 2]); edges(body, 40);
  const ng = new T.SphereGeometry(1.7, 48, 24, 0, TAU, 0, Math.PI / 2); ng.scale(1, 1.75, 1); ng.rotateZ(-Math.PI / 2);
  const nose = mesh(ng, M.shell, AC, [3, 0, 0]); edges(nose, 50);
  // Frontscheibe als Andeutung
  const ws = mesh(new T.CylinderGeometry(1.705, 1.705, 1.2, 32, 1, true, -0.55, 1.1), new T.MeshStandardMaterial({ color: 0x5b7fa8, transparent: true, opacity: 0.28, depthWrite: false, side: T.DoubleSide }), AC, [2.4, 0, 0], [0, 0, Math.PI / 2]);
  ws.rotation.set(Math.PI / 2 - 0.0, 0, Math.PI / 2); ws.visible = false;
}
/* ---------- Pitotrohr mit Wasserloch ---------- */
const PITOT_TIP = new T.Vector3(4.7, -2.35, 0.7), DRAIN = new T.Vector3(3.05, -2.47, 0.7);
{
  const strut = mesh(new T.BoxGeometry(0.22, 1.05, 0.12), M.metal, AC, [2.75, -1.85, 0.7]); strut.rotation.z = -0.25;
  const tube = mesh(new T.CylinderGeometry(0.13, 0.15, 2.3, 24), M.metal, AC, [3.55, -2.35, 0.7], [0, 0, Math.PI / 2]);
  mesh(new T.CylinderGeometry(0.075, 0.075, 0.05, 20), M.dark, AC, [4.71, -2.35, 0.7], [0, 0, Math.PI / 2]); // Öffnung vorne
  mesh(new T.CylinderGeometry(0.05, 0.05, 0.08, 12), M.dark, AC, [3.05, -2.47, 0.7]);                       // Wasserloch unten
}
const iceTip = mesh(new T.IcosahedronGeometry(0.3, 1), M.ice, AC, [4.78, -2.35, 0.7]); iceTip.scale.set(1.3, 0.95, 0.95);
const iceDrain = mesh(new T.IcosahedronGeometry(0.13, 1), M.ice, AC, [3.05, -2.55, 0.7]);
/* ---------- Statische Öffnung (auf beiden Seiten; hier die rechte, zum Betrachter) ---------- */
const STATIC_P = new T.Vector3(0.4, -0.35, 1.7);
{
  const plate = mesh(new T.CylinderGeometry(0.32, 0.32, 0.04, 32), M.metal, AC, [0.4, -0.35, 1.69], [Math.PI / 2, 0, 0]);
  for (const [dx, dy] of [[0, 0], [0.12, 0.07], [-0.12, 0.07], [0.12, -0.07], [-0.12, -0.07], [0, 0.14], [0, -0.14]]) mesh(new T.CircleGeometry(0.035, 12), M.dark, AC, [0.4 + dx, -0.35 + dy, 1.715]);
}
const iceStatic = mesh(new T.CylinderGeometry(0.36, 0.36, 0.07, 32), M.ice, AC, [0.4, -0.35, 1.74], [Math.PI / 2, 0, 0]);
/* ---------- Alternative statische Quelle in der Kabine ---------- */
const ALT_V = new T.Vector3(2.0, 0.85, 0.35);
const altValve = mesh(new T.BoxGeometry(0.42, 0.3, 0.3), M.dark, AC, ALT_V.toArray());
const altLever = mesh(new T.BoxGeometry(0.08, 0.5, 0.08), M.red, altValve, [0, 0.3, 0.12]);
const altOpen = mesh(new T.CircleGeometry(0.09, 16), M.green, altValve, [0.22, 0, 0], [0, Math.PI / 2, 0]);

/* ---------- Leitungen ---------- */
const PP = { // Bildkoordinaten im Flugzeug (AC)
  pitot: [[2.62, -1.45, 0.7], [2.2, -1.15, 0.55], [-2.2, -1.0, 0.1], [-3.3, -0.3, -0.1], [-3.3, 1.6, -0.15], [-3.3, IY - 1.2 - 0.01, -0.15]],
  trunk: [[0.4, -0.35, 1.66], [0.4, -0.3, 1.2], [0.9, 0.3, 0.8], [1.0, 1.3, 0.55], [1.0, 2.35, 0.5]],
  header: [[-2.65, 2.35, 0.5], [1.0, 2.35, 0.5], [3.95, 2.35, 0.5]],
  asiCase: [[-2.65, 2.35, 0.5], [-2.65, 2.9, 0.35], [-2.65, IY - 1.07, 0.3]],
  altCase: [[0.65, 2.35, 0.5], [0.65, 2.9, 0.35], [0.65, IY - 1.07, 0.3]],
  vsiCap: [[3.3, 2.35, 0.5], [3.3, 2.75, 0.1], [3.3, IY - 1.2 - 0.01, -0.15]],
  vsiCase: [[3.95, 2.35, 0.5], [3.95, 2.9, 0.35], [3.95, IY - 1.07, 0.3]],
  alt: [[ALT_V.x - 0.2, ALT_V.y, ALT_V.z], [1.4, 1.0, 0.45], [1.0, 1.3, 0.55]],
};
const pipeMat = { pitot: mStd(C.pitot, { roughness: 0.45 }), stat: mStd(C.stat, { roughness: 0.45 }) };
const PIPES = {};
for (const [k, pts] of Object.entries(PP)) PIPES[k] = pipe(pts, 0.065, k === 'pitot' ? pipeMat.pitot : pipeMat.stat, AC);
// Drossel (kalibriertes Leck) am Eingang des Variometer-Gehäuses
const meter = mesh(new T.CylinderGeometry(0.15, 0.15, 0.36, 20), M.brass, AC, [3.95, IY - 1.32, 0.3]);

/* ---------- Instrumente ---------- */
// Dose (Membrandose): gewellte Linse, Achse senkrecht; scale.y zeigt die Ausdehnung
function capsuleGeo(r, th) {
  const P = [];
  for (let i = 0; i <= 24; i++) { const u = i / 24, x = r * u, w = Math.sqrt(Math.max(0, 1 - u * u)) * th / 2 + (u < 0.95 ? Math.sin(u * 18) * 0.012 : 0); P.push(new T.Vector2(Math.max(0.001, x), w)); }
  for (let i = 24; i >= 0; i--) { const u = i / 24, x = r * u, w = -(Math.sqrt(Math.max(0, 1 - u * u)) * th / 2 + (u < 0.95 ? Math.sin(u * 18) * 0.012 : 0)); P.push(new T.Vector2(Math.max(0.001, x), w)); }
  return new T.LatheGeometry(P, 40);
}
function faceTex() { const f = canvasTex(512, 512); f.t.needsUpdate = true; return f; }
const INST = {};
function instrument(k, x, capCol, nCap) {
  const g = group(AC, [x, IY, 0]);
  const cs = mesh(new T.CylinderGeometry(IR, IR, 1.4, 56, 1, true), M.glass, g, [0, 0, -0.05], [Math.PI / 2, 0, 0]);
  for (const z of [-0.75, 0.65]) mesh(new T.TorusGeometry(IR, 0.04, 8, 64), M.metal, g, [0, 0, z]);
  mesh(new T.TorusGeometry(IR + 0.02, 0.09, 12, 64), M.dark, g, [0, 0, 0.7]);
  mesh(new T.CircleGeometry(IR, 56), M.dark, g, [0, 0, -0.75]);
  const f = faceTex();
  const face = mesh(new T.PlaneGeometry(2 * IR, 2 * IR), new T.MeshBasicMaterial({ map: f.t, transparent: true, depthWrite: false }), g, [0, 0, 0.62]);
  face.renderOrder = 3;
  const capMat = mStd(capCol, { metalness: 0.55, roughness: 0.3 });
  const caps = [];
  for (let i = 0; i < nCap; i++) caps.push(mesh(capsuleGeo(0.55, 0.2), capMat, g, [0, -0.55 + i * 0.28, -0.15]));
  const rod = mesh(new T.CylinderGeometry(0.025, 0.025, 1, 8), M.brass, g, [0, 0, -0.15]);
  const shaft = mesh(new T.CylinderGeometry(0.05, 0.05, 0.75, 12), M.brass, g, [0, 0.08, 0.2], [Math.PI / 2, 0, 0]);
  const arm = mesh(new T.BoxGeometry(0.42, 0.04, 0.04), M.brass, shaft, [0.21, 0, -0.3]);
  INST[k] = { g, f, caps, rod, shaft, arm, v: 0 };
}
instrument('asi', IX.asi, C.pitot, 1);
instrument('alt', IX.alt, '#9aa7b8', 2);
instrument('vsi', IX.vsi, C.stat, 1);
// Rohrstutzen in die Dose (ASI: Staudruck, VSI: statischer Druck), Höhenmesserdosen sind verschlossen
mesh(new T.CylinderGeometry(0.06, 0.06, 0.6, 10), pipeMat.pitot, INST.asi.g, [0, -0.95, -0.15]);
mesh(new T.CylinderGeometry(0.06, 0.06, 0.6, 10), pipeMat.stat, INST.vsi.g, [0, -0.95, -0.15]);
mesh(new T.CylinderGeometry(0.03, 0.03, 0.5, 8), M.brass, INST.alt.g, [0, -0.8, -0.15]); // Feder der Dosen

/* ---------- Zifferblätter ---------- */
function ring(g, r0, r1) { g.beginPath(); g.arc(256, 256, r1, 0, TAU); g.arc(256, 256, r0, 0, TAU, true); g.fill(); }
function arcBand(g, a0, a1, r0, r1, col) { g.fillStyle = col; g.beginPath(); g.arc(256, 256, r1, a0 - Math.PI / 2, a1 - Math.PI / 2); g.arc(256, 256, r0, a1 - Math.PI / 2, a0 - Math.PI / 2, true); g.closePath(); g.fill(); }
function dTick(g, a, r0, r1, w) { g.lineWidth = w; g.beginPath(); g.moveTo(256 + Math.sin(a) * r0, 256 - Math.cos(a) * r0); g.lineTo(256 + Math.sin(a) * r1, 256 - Math.cos(a) * r1); g.stroke(); }
function num(g, a, r, s, size) { g.font = `700 ${size || 34}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 256 + Math.sin(a) * r, 256 - Math.cos(a) * r); }
function hand(g, a, len, w, col, tail) {
  g.save(); g.translate(256, 256); g.rotate(a); g.fillStyle = col; g.beginPath();
  g.moveTo(-w / 2, tail || 24); g.lineTo(-w / 2, -len + w); g.lineTo(0, -len); g.lineTo(w / 2, -len + w); g.lineTo(w / 2, tail || 24); g.closePath(); g.fill(); g.restore();
}
function hub(g) { g.fillStyle = '#2a313c'; g.beginPath(); g.arc(256, 256, 18, 0, TAU); g.fill(); g.fillStyle = '#c9d1dc'; g.beginPath(); g.arc(256, 256, 7, 0, TAU); g.fill(); }
const asiA = kt => kt < 40 ? -2.75 + Math.max(0, kt) / 40 * 0.2 : (-150 + (Math.min(kt, 210) - 40) / 170 * 300) * DEG;
function drawASI(f, kt) {
  const g = f.g; g.clearRect(0, 0, 512, 512); g.fillStyle = 'rgba(14,18,24,.94)'; ring(g, 150, 252);
  arcBand(g, asiA(50), asiA(100), 214, 236, '#f4f6fa'); arcBand(g, asiA(55), asiA(150), 190, 210, '#22c55e'); arcBand(g, asiA(150), asiA(185), 190, 210, '#facc15');
  g.strokeStyle = '#ef4444'; dTick(g, asiA(185), 182, 240, 8);
  g.strokeStyle = '#f4f6fa'; g.fillStyle = '#f4f6fa';
  for (let v = 40; v <= 210; v += 10) dTick(g, asiA(v), v % 20 ? 222 : 206, 246, v % 20 ? 3 : 5);
  for (let v = 40; v <= 200; v += 40) num(g, asiA(v), 165, String(v), 32);
  g.font = `700 22px ${FONT}`; g.fillText('AIRSPEED', 256, 330); g.fillText('KNOTS', 256, 356);
  hand(g, asiA(kt), 232, 16, '#ffffff'); hub(g); f.t.needsUpdate = true;
}
function drawALT(f, ft) {
  const g = f.g; g.clearRect(0, 0, 512, 512); g.fillStyle = 'rgba(14,18,24,.94)'; ring(g, 150, 252);
  g.strokeStyle = '#f4f6fa'; g.fillStyle = '#f4f6fa';
  for (let i = 0; i < 50; i++) dTick(g, i / 50 * TAU, i % 5 ? 226 : 206, 246, i % 5 ? 3 : 5);
  for (let i = 0; i < 10; i++) num(g, i / 10 * TAU, 172, String(i), 38);
  g.font = `700 20px ${FONT}`; g.fillText('ALT', 256, 186); g.fillText('100 FEET', 256, 336);
  // Druckfenster (Kollsman)
  g.fillStyle = '#05070a'; g.fillRect(352, 236, 86, 40); g.fillStyle = '#f4f6fa'; g.font = `700 24px ${FONT}`; g.fillText('1013', 395, 257);
  hand(g, (ft / 10000) * TAU, 120, 24, '#f4f6fa', 18); hand(g, (ft / 1000) * TAU, 236, 14, '#ffffff', 30); hub(g); f.t.needsUpdate = true;
}
const vsiA = fpm => (-90 + clamp(fpm, -2100, 2100) / 2000 * 165) * DEG;
function drawVSI(f, fpm) {
  const g = f.g; g.clearRect(0, 0, 512, 512); g.fillStyle = 'rgba(14,18,24,.94)'; ring(g, 150, 252);
  g.strokeStyle = '#f4f6fa'; g.fillStyle = '#f4f6fa';
  for (let v = -2000; v <= 2000; v += 100) dTick(g, vsiA(v), v % 500 ? 226 : 204, 246, v % 500 ? 3 : 5);
  for (const v of [0, 500, 1000, 1500, 2000]) { num(g, vsiA(v), 172, String(v / 100), 34); if (v) num(g, vsiA(-v), 172, String(v / 100), 34); }
  g.font = `700 22px ${FONT}`; g.fillText('UP', 220, 200); g.fillText('DOWN', 222, 318); g.font = `600 16px ${FONT}`; g.fillText('100 FT/MIN', 330, 256);
  hand(g, vsiA(fpm), 232, 16, '#ffffff'); hub(g); f.t.needsUpdate = true;
}

/* ---------- Luft in den Leitungen ---------- */
const flowGeo = new T.SphereGeometry(0.055, 10, 8);
const FLOW = [];
function flowLine(curve, col, n) {
  const m = new T.InstancedMesh(flowGeo, new T.MeshBasicMaterial({ color: col }), n); m.frustumCulled = false; AC.add(m);
  const o = { curve, m, n, u: 0, v: 0, on: false }; FLOW.push(o); return o;
}
const FL = {
  pitot: flowLine(PIPES.pitot.userData.curve, '#ffd2b5', 22), trunk: flowLine(PIPES.trunk.userData.curve, '#cfe2ff', 10), header: flowLine(PIPES.header.userData.curve, '#cfe2ff', 18),
  asiCase: flowLine(PIPES.asiCase.userData.curve, '#cfe2ff', 4), altCase: flowLine(PIPES.altCase.userData.curve, '#cfe2ff', 4), vsiCap: flowLine(PIPES.vsiCap.userData.curve, '#cfe2ff', 4),
  vsiCase: flowLine(PIPES.vsiCase.userData.curve, '#cfe2ff', 4), alt: flowLine(PIPES.alt.userData.curve, '#cfe2ff', 5),
};
// Luft, die aus dem Wasserloch entweicht
const drainCurve = new T.CatmullRomCurve3([DRAIN.clone(), DRAIN.clone().add(new T.Vector3(-0.1, -0.5, 0)), DRAIN.clone().add(new T.Vector3(-0.6, -0.9, 0))]);
FL.drain = flowLine(drainCurve, '#ffd2b5', 5);
const _mx = new T.Matrix4(), _p = new T.Vector3();
function updFlow(dt) {
  for (const o of FLOW) {
    o.m.visible = S.flow && o.on && Math.abs(o.v) > 0.004;
    if (!o.m.visible) continue;
    o.u = (o.u + o.v * dt + 10) % 1;
    for (let i = 0; i < o.n; i++) { o.curve.getPointAt(((i / o.n + o.u) % 1 + 1) % 1, _p); _mx.makeTranslation(_p.x, _p.y, _p.z); o.m.setMatrixAt(i, _mx); }
    o.m.instanceMatrix.needsUpdate = true;
  }
}

/* ---------- Fahrtwind ---------- */
const STREAK = new T.InstancedMesh(new T.BoxGeometry(0.9, 0.025, 0.025), new T.MeshBasicMaterial({ color: 0x9fb6d6, transparent: true, opacity: 0.55, depthWrite: false }), 46);
STREAK.frustumCulled = false; GP.add(STREAK);
const STR = [...Array(46)].map((_, i) => { const a = Math.random() * TAU, r = 2.3 + Math.random() * 2.2; return { x: Math.random() * 18 - 9, y: Math.sin(a) * r - 1.2, z: Math.cos(a) * r }; });
function updStreaks(dt, kt) {
  for (let i = 0; i < STR.length; i++) { const s = STR[i]; s.x -= dt * kt * 0.06; if (s.x < -9) s.x += 18; _mx.makeTranslation(s.x, s.y, s.z); STREAK.setMatrixAt(i, _mx); }
  STREAK.instanceMatrix.needsUpdate = true;
}

/* ---------- Beschriftungen ---------- */
const inPS = () => S.mode === 'pitot';
const wp = (o, v) => () => o.localToWorld(v.clone());
label('Pitot tube', 'Total pressure: static + dynamic', C.pitot, wp(AC, PITOT_TIP.clone().add(new T.Vector3(-0.6, -0.25, 0))), inPS, 1);
label('Drain hole', 'Lets water out', C.pitot, wp(AC, DRAIN.clone().add(new T.Vector3(-0.3, -0.35, 0))), inPS, 4);
label('Static port', 'Static pressure only', C.stat, wp(AC, STATIC_P.clone().add(new T.Vector3(0, -0.45, 0.05))), inPS, 1);
label('Airspeed indicator', 'Capsule: pitot · Case: static', C.pitot, wp(AC, new T.Vector3(IX.asi, IY + IR + 0.15, 0.5)), inPS, 2);
label('Altimeter', 'Sealed capsules · Case: static', '#7a8a99', wp(AC, new T.Vector3(IX.alt, IY + IR + 0.15, 0.5)), inPS, 2);
label('Vertical speed indicator', 'Capsule: static · Case: through a leak', C.stat, wp(AC, new T.Vector3(IX.vsi, IY + IR + 0.15, 0.5)), inPS, 2);
label('Metering unit', 'Calibrated leak into the case', C.brass, wp(AC, new T.Vector3(3.95 + 0.45, IY - 1.35, 0.4)), () => inPS() && S.view !== 'all', 6);
const lbAlt = label('Alternate static', 'Opens to the cabin', C.green, wp(AC, ALT_V.clone().add(new T.Vector3(0.3, 0.55, 0))), () => inPS() && S.fault === 'alt', 3);

/* ---------- Lauf ---------- */
let PSR = null;
const psAt = t => { const R = PSR.R, k = clamp(t / PS.DT, 0, R.length - 1), i = Math.floor(k), j = Math.min(i + 1, R.length - 1), u = k - i, a = R[i], b = R[j], o = {};
  for (const n in a) o[n] = typeof a[n] === 'number' ? a[n] + (b[n] - a[n]) * u : a[n]; return o; };
function psRecompute() { PSR = psRun(S.fault); }
let psLast = null;
function psPlace(dt) {
  const r = psAt(S.t); psLast = r;
  const on = S.t >= PS.tF, f = S.fault;
  AC.rotation.z = clamp(r.vs / 1500, -1, 1) * (r.vs > 0 ? 5 : 3) * DEG;
  const grow = smooth(S.t, PS.tF - 1.5, PS.tF + 1.5);
  iceTip.visible = /pitot/.test(f) && S.t > PS.tF - 1.5; iceTip.scale.set(1.3 * grow + 0.01, 0.95 * grow + 0.01, 0.95 * grow + 0.01);
  iceDrain.visible = f === 'pitotAll' && S.t > PS.tF - 1.5; iceDrain.scale.setScalar(grow + 0.01);
  iceStatic.visible = (f === 'static' || f === 'alt') && S.t > PS.tF - 1.5; iceStatic.scale.set(grow + 0.01, 1, grow + 0.01);
  const altOn = f === 'alt' && on; altLever.rotation.z = altOn ? -1.2 : 0; altLever.position.x = altOn ? 0.2 : 0; altOpen.visible = altOn;
  PIPES.alt.visible = FL.alt.on = f === 'alt';
  // Dosen und Gestänge
  const cap = (I, e, base) => { I.caps.forEach((c, i) => { c.scale.y = clamp(1 + e * 1.6, 0.25, 3); }); const top = I.caps[I.caps.length - 1].position.y + 0.1 * I.caps[I.caps.length - 1].scale.y; I.rod.scale.y = Math.max(0.01, 0.08 - top + 0.02); I.rod.position.y = (top + 0.08) / 2; };
  cap(INST.asi, r.eAsi * 1.2 - 0.3); cap(INST.alt, (r.eAlt - 1.2) * 0.9); cap(INST.vsi, clamp(r.eVsi, -0.5, 0.5));
  INST.asi.shaft.rotation.y = asiA(r.ias); INST.alt.shaft.rotation.y = r.hInd / 1000 * TAU; INST.vsi.shaft.rotation.y = vsiA(r.vsInd);
  // Luft fliesst, wo der Druck sich ändert (zum Instrument hin, wenn er steigt)
  const k = 0.35;
  FL.pitot.on = true; FL.pitot.v = clamp(r.dPt * k, -0.5, 0.5);
  const stat = r.dPs * k, staticBlocked = (f === 'static' || f === 'alt') && on;
  FL.trunk.on = !staticBlocked; FL.trunk.v = clamp(stat, -0.5, 0.5);
  FL.header.on = FL.asiCase.on = FL.altCase.on = FL.vsiCap.on = true; FL.header.v = FL.asiCase.v = FL.altCase.v = FL.vsiCap.v = clamp(stat * 1.4, -0.5, 0.5);
  FL.vsiCase.on = true; FL.vsiCase.v = clamp(r.dPc * k * 1.4, -0.5, 0.5);
  FL.alt.on = f === 'alt' && on; FL.alt.v = clamp(stat * 1.5, -0.5, 0.5);
  FL.drain.on = f === 'pitotDrain' && on; FL.drain.v = clamp(-r.dPt * 0.5, 0, 0.6) + (FL.drain.on ? 0.15 : 0);
  if (FL.pitot.v === 0 && f === 'pitotDrain' && on) FL.pitot.v = -0.02;
  updFlow(dt); updStreaks(dt, r.kt);
}
let psFaceT = -1;
function psFaces() {
  if (psFaceT === S.t || !psLast) return; psFaceT = S.t;
  drawASI(INST.asi.f, psLast.ias); drawALT(INST.alt.f, psLast.hInd); drawVSI(INST.vsi.f, psLast.vsInd);
}
