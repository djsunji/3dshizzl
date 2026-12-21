// Ablauf im Suchgebiet: Alarmfall (Cessna auf der Strecke, Stufen, wer wen informiert), Koppelort mit Abdrift, Suchmuster mit
// abgesuchten Streifen, Genauigkeitsringe, Zeichen für Schiffe. Linien liegen knapp über dem Meer.
const Y0 = 0.03;
const onW = (p, y) => V(p.x, y === undefined ? Y0 : y, p.z);
const L_PLAN = tubes(3), L_FLOWN = tubes(3.4), L_BOX = tubes(2.6), L_ROUTE = tubes(3), L_INFO = tubes(3), L_RING = tubes(2.6), L_LIVE = tubes(1.8);
for (const m of [L_PLAN, L_FLOWN, L_BOX, L_ROUTE, L_INFO, L_RING, L_LIVE]) AREAG.add(m);
const circleP = (c, r, y, n) => [...Array((n || 72) + 1)].map((_, i) => V(c.x + Math.cos(i / (n || 72) * TAU) * r, y === undefined ? Y0 : y, c.z + Math.sin(i / (n || 72) * TAU) * r));

// geschlossene Linie durch Ecken, in kurze Stücke geteilt, ohne doppelte Punkte (sonst fehlt die Richtung und das Stück verschwindet)
const loopP = (Q, n) => Q.reduce((a, q, i) => a.concat(seg(q, Q[(i + 1) % Q.length], n || 24).slice(i ? 1 : 0)), []);

/* ---------- Bahn des Suchmusters ---------- */
const SR = { t: null, cov: null, sight: Infinity, len: 0, key: '' };
// Höhenlinien-Suche: von oben nach unten um den Gipfel, je Runde 150 m (500 ft) tiefer, mit Abstand zum Hang
function contourPts() {
  const P = [], N = 40, lv = [1.25, 1.05, 0.85, 0.65]; let first = true;
  lv.forEach((y, r) => { for (let i = 0; i < N; i++) { const a = -Math.PI / 2 + i / N * TAU, dx = Math.cos(a), dz = Math.sin(a); let R = 0.4; for (let q = 0.3; q < 11; q += 0.12) if (hA(PEAK.x + dx * q, PEAK.z + dz * q) > y - 0.18) R = q; R = Math.max(R + 0.55, 1.5 + r * 0.55); P.push({ r: R, a, y: i > N - 5 && r < lv.length - 1 ? lerp(y, lv[r + 1], (i - (N - 5)) / 5) : y }); } });
  // Radius glätten (sonst Zacken)
  for (let k = 0; k < 3; k++) { const c = P.map(p => p.r); P.forEach((p, i) => { p.r = Math.max(c[i], (c[Math.max(0, i - 2)] + c[Math.max(0, i - 1)] + c[i] + c[Math.min(P.length - 1, i + 1)] + c[Math.min(P.length - 1, i + 2)]) / 5); }); }
  return P.map(p => ({ x: PEAK.x + Math.cos(p.a) * p.r, z: PEAK.z + Math.sin(p.a) * p.r, y: p.y }));
}
const ALT = 1000 * FTK;
function buildSearch() {
  const key = [S.pat, S.sp, S.sw, S.tgt && S.tgt.x, S.tgt && S.tgt.z].join(); if (key === SR.key) return; SR.key = key;
  const con = S.pat === 'contour', P = con ? contourPts() : patternPts(S.pat, S.sp, S.tgt || {});
  SR.t = makeTrack(P, con ? 0.35 : Math.min(0.9, S.sp * NMK * 0.49)); SR.len = SR.t.len;
  SR.cov = S.pat === 'parallel' || S.pat === 'creep' ? coverTable(SR.t, S.sw, BOX) : null;
  SR.sight = S.tgt && !con ? (S.pat === 'home' ? SR.len - 0.5 : sightAt(SR.t, S.sw, S.tgt)) : Infinity;
  const pt = []; for (let i = 0; i < SR.t.X.length; i += 1) pt.push(V(SR.t.X[i], con ? SR.t.Y[i] : Y0, SR.t.Z[i]));
  tubeGeo([{ p: pt, c: '#ffffff', a: 0.75 }], L_PLAN.geometry); L_PLAN.userData.con = con;
  S.d = Math.min(S.d, SR.len); drawSwath(true);
}
let swT = 0;
function drawSwath(force) {
  const n = performance.now(); if (!force && n - swT < 110) return; swT = n;
  const g = SW.g; g.clearRect(0, 0, 1024, 512); const t = SR.t; swU.uSwA.value = S.mode === 'search' && S.pat !== 'home' ? 1 : 0;
  if (t && swU.uSwA.value) {
    const X = x => (x - SW.x0) / SW.w * 1024, Z = z => (z - SW.z0) / SW.h * 512, e = trackAt(t, S.d);
    g.globalAlpha = 1; g.lineCap = 'butt'; g.lineJoin = 'round'; g.strokeStyle = 'rgba(255,226,110,.46)'; g.lineWidth = (S.pat === 'contour' ? 0.9 : S.sw * NMK) / SW.w * 1024;
    g.beginPath(); g.moveTo(X(t.X[0]), Z(t.Z[0])); for (let i = 1; i <= e.i; i++) g.lineTo(X(t.X[i]), Z(t.Z[i])); g.lineTo(X(e.x), Z(e.z)); g.stroke();
  }
  SW.t.needsUpdate = true;
  if (t) { const pt = [], e = trackAt(t, S.d), con = S.pat === 'contour'; for (let i = 0; i <= e.i; i++) pt.push(V(t.X[i], con ? t.Y[i] : Y0 + 0.004, t.Z[i])); pt.push(V(e.x, con ? e.y : Y0 + 0.004, e.z)); tubeGeo(pt.length > 1 ? [{ p: pt, c: '#ff8a1f', a: 1 }] : [], L_FLOWN.geometry); }
}
const elapsedH = () => S.d / NMK / SRCH_KT;                       // Suchzeit in Stunden
function raftPos() {
  if (S.mode === 'datum') return datumAt(S.hours);
  if (S.mode === 'alert') return LKP;
  if (S.mode === 'ship') return { x: SHP.c.x + 0.42, z: SHP.c.z + 1.7 };
  const t = S.tgt || { x: 0, z: 0 }, h = S.mode === 'search' ? elapsedH() : 0; return { x: t.x + DV.x * h * NMK, z: t.z + DV.z * h * NMK };
}
const raftShown = () => S.mode === 'rings' || S.mode === 'datum' || S.mode === 'ship' || (S.mode === 'alert' && CASES[S.sc].lost === T_LAST && S.t > T_LAST) || (S.mode === 'search' && S.pat !== 'contour' && (S.pat === 'home' || (!!S.tgt && (S.found || S.showT))));

/* ---------- Alarmfall: Strecke, Cessna, Meldewege ---------- */
const FLY = new T.Group(); FLY.rotation.order = 'YXZ'; AREAG.add(FLY); { const c = C172.clone(true); c.traverse(o => { o.castShadow = false; }); FLY.add(c); }
const GH = new T.Group(); AREAG.add(GH); { const m = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.45, depthWrite: false }), c = C172.clone(true); c.traverse(o => { if (o.isMesh) { o.material = m; o.castShadow = false; } }); GH.add(c); }
const arcP = (a, b, h) => [...Array(41)].map((_, i) => { const u = i / 40; return V(lerp(a.x, b.x, u), 0.12 + h * Math.sin(u * Math.PI), lerp(a.z, b.z, u)); });
const ACCP = { x: -50, z: 12 };
{ const g = group(AREAG, [ACCP.x, hA(ACCP.x, ACCP.z), ACCP.z]); mesh(new T.BoxGeometry(0.2, 0.05, 0.12), mStd('#d7dde5'), g, [0, 0.025, 0]); mesh(new T.CylinderGeometry(0.018, 0.022, 0.18, 12), mStd('#eef1f5'), g, [0.06, 0.09, 0]); mesh(new T.CylinderGeometry(0.04, 0.03, 0.035, 12), mStd('#1b2a3b', { metalness: 0.4, roughness: 0.2 }), g, [0.06, 0.195, 0]); }
function alertTick(tt) {
  const on = S.mode === 'alert' || S.mode === 'sar', cs = CASES[S.sc], L = [], I = [];
  L_ROUTE.visible = on || (S.mode === 'search' && S.pat === 'track') || S.mode === 'datum'; L_INFO.visible = on;
  if (L_ROUTE.visible) L.push({ p: seg(onW(ROUTE.A), onW(ROUTE.B), 120), c: '#d6246e', a: 0.9 });
  tubeGeo(L, L_ROUTE.geometry);
  FLY.visible = GH.visible = false;
  if (S.mode === 'alert') {
    const p = planePos(S.sc, S.t), gone = cs.lost !== null && S.t > cs.lost, y = 2500 * FTK * (cs.lost === null || S.sc === 'landing' ? sstep(1, 0.9, p.k) * sstep(0, 0.05, p.k) + 0.02 : sstep(0, 0.05, p.k));
    FLY.visible = !gone; FLY.position.set(p.x, y + 0.02, p.z); FLY.rotation.set(0, headRot(ROUTE.trk), 0);
    if (gone && S.t < T_ETA + 2) { const u = Math.min(1, S.t / T_ETA); GH.visible = true; GH.position.set(lerp(ROUTE.A.x, ROUTE.B.x, u), 2500 * FTK * sstep(1, 0.9, u) + 0.02, lerp(ROUTE.A.z, ROUTE.B.z, u)); GH.rotation.set(0, headRot(ROUTE.trk), 0); }
    const ph = phaseAt(S.sc, S.t), c = PHASES[ph].c, fl = i => 0.45 + 0.55 * Math.max(0, Math.sin(tt * 3 - i));
    if (ph !== 'none') { I.push({ p: arcP(ROUTE.B, ACCP, 9), c, a: 0.5, dash: 40 }, { p: arcP(ACCP, RCCP, 2.6), c, a: 0.95 }); }
    if (ph === 'inc') { I.push({ p: arcP(ACCP, ROUTE.A, 1.4), c, a: fl(0), dash: 14 }); }
    if (ph === 'ale') I.push({ p: arcP(RCCP, { x: ROUTE.A.x, z: ROUTE.A.z }, 1.7), c, a: fl(0) });
    if (ph === 'det' && gone) I.push({ p: arcP(RCCP, S.sc === 'landing' ? ROUTE.B : LKP, 7), c, a: 1 });
    if (gone) for (let i = 0; i < 2; i++) { const k = (tt * 0.35 + i / 2) % 1; I.push({ p: circleP(p, 0.6 + k * 4.5, Y0, 48), c: ph === 'none' ? '#ffffff' : c, a: 1 - k }); }
  }
  if (S.mode === 'sar') { I.push({ p: arcP(ACCP, RCCP, 2.6), c: '#1d6fe0', a: 0.95 }, { p: arcP(RCCP, ROUTE.A, 1.7), c: '#e0364b', a: 0.95 }, { p: arcP(RCCP, { x: 4, z: 15 }, 7), c: '#e0364b', a: 0.8 }, { p: arcP(RCCP, ROUTE.B, 11), c: '#e0364b', a: 0.8 }); I.push({ p: loopP([V(-58, 0.9, -26), V(63, Y0, -26), V(63, Y0, 24), V(-58, 0.9, 24)], 60), c: '#7c3aed', a: 0.95 }); }
  tubeGeo(I, L_INFO.geometry);
}
/* ---------- Koppelort und Ringe ---------- */
function ringTick(tt) {
  const L = [], B = [];
  if (S.mode === 'datum') {
    const d = datumAt(S.hours), r = radiusAt(S.hours) * NMK, h = S.hours, c = dirT(DRIFT.cur.to), w = dirT(DRIFT.wind.from + 180), a = { x: LKP.x + c.x * DRIFT.cur.kt * h * NMK, z: LKP.z + c.z * DRIFT.cur.kt * h * NMK };
    L.push({ p: circleP(LKP, radiusAt(0) * NMK), c: '#ffffff', a: 0.8, dash: 40 }, { p: circleP(d, r), c: '#e0364b', a: 1 });
    if (h > 0) L.push({ p: seg(onW(LKP), onW(a), 20), c: '#1d6fe0', a: 1 }, { p: seg(onW(a), onW(d), 20), c: '#e8590c', a: 1 }, { p: seg(onW(LKP), onW(d), 30), c: '#ffffff', a: 0.95 });
    const s = r; B.push({ p: [V(d.x - s, Y0, d.z - s), V(d.x + s, Y0, d.z - s), V(d.x + s, Y0, d.z + s), V(d.x - s, Y0, d.z + s)], c: '#ffd646', a: 1, closed: true });
  }
  if (S.mode === 'rings') { const p = raftPos(); L.push({ p: circleP(p, 5), c: '#ffb84d', a: 1 }, { p: circleP(p, 0.12, Y0, 40), c: '#42e283', a: 1 }); for (let i = 0; i < 3; i++) { const k = (tt * 0.4 + i / 3) % 1; L.push({ p: circleP(p, 0.02 + k * 1.2, Y0, 40), c: '#ff6b78', a: (1 - k) * 0.8 }); } }
  if (S.mode === 'search') {
    if (S.pat === 'parallel' || S.pat === 'creep') { const w = BOX.w * NMK / 2, h = BOX.h * NMK / 2; B.push({ p: loopP([V(-w, Y0, -h), V(w, Y0, -h), V(w, Y0, h), V(-w, Y0, h)]), c: '#ffd646', a: 1 }); }
    if (S.pat === 'home') { const p = raftPos(); for (let i = 0; i < 4; i++) { const k = (tt * 0.25 + i / 4) % 1; L.push({ p: circleP(p, 0.3 + k * 16), c: '#ff6b78', a: (1 - k) * 0.7 }); } }
    if (S.found && S.pat !== 'home') { const p = raftPos(); L.push({ p: circleP(p, 0.9 + 0.12 * Math.sin(tt * 5), Y0, 40), c: '#42e283', a: 1 }); }
  }
  tubeGeo(L, L_RING.geometry); tubeGeo(B, L_BOX.geometry);
}
/* ---------- Zeichen für ein Schiff (Annex 12): umkreisen, vor dem Bug kreuzen und wippen, in die Richtung fliegen ---------- */
// Lagen relativ zum Schiff (km): fährt nach Osten; das Ziel liegt im Süden
const SHP = { c: { x: -4, z: 9 }, direct: null, cancel: null };
(function () {
  const arc = (r, a0, a1, n) => [...Array(n + 1)].map((_, i) => { const a = lerp(a0, a1, i / n) * DEG; return { x: Math.cos(a) * r, z: Math.sin(a) * r }; });
  SHP.direct = makeTrack([{ x: -2.4, z: -1.9 }, ...arc(0.75, -120, 215, 26), { x: -0.1, z: -1.15 }, { x: 0.42, z: -0.7 }, { x: 0.42, z: 0.6 }, { x: 0.42, z: 3 }], 0.3);
  SHP.cancel = makeTrack([{ x: -0.55, z: -2.6 }, { x: -0.4, z: -0.8 }, { x: -0.4, z: 0.8 }, { x: -0.7, z: 2.8 }], 0.5);
})();
const shipDur = () => (S.ship === 'direct' ? 26 : 13);
function shipTick(dt, tt) {
  const on = S.mode === 'ship' || S.mode === 'sar'; SHIP.visible = WAKE.visible = on; if (!on) return;
  const m = S.mode === 'ship', K = m ? 2.2 : 6; if (m && S.play) S.shipT = (S.shipT + dt) % (shipDur() + 5);
  const u = m ? clamp(S.shipT / shipDur(), 0, 1) : 0, tr = SHP[S.ship], c = m ? SHP.c : { x: 4, z: 15 }, turn = m && S.ship === 'direct' ? sstep(0.8, 1.15, S.shipT / shipDur()) * 80 : 0, hd = 90 + turn;
  SHIP.position.set(c.x, Math.sin(tt * 0.8) * 0.0008, c.z); SHIP.rotation.set(Math.sin(tt * 0.7) * 0.012, headRot(hd), Math.sin(tt * 0.9) * 0.008); SHIP.scale.setScalar(0.001 * K);
  const f = dirT(hd), l = 0.36 * K; WAKE.position.set(c.x - f.x * (l / 2 - 0.02 * K), 0.006, c.z - f.z * (l / 2 - 0.02 * K)); WAKE.rotation.y = headRot(hd); WAKE.scale.set(l, 0.1 * K, 1);
  if (m) { const p = trackAt(tr, tr.len * u), low = S.ship === 'direct' ? sstep(0.62, 0.74, u) : 1 - Math.abs(u - 0.5) * 0.5, cross = S.ship === 'direct' ? sstep(0.7, 0.75, u) * sstep(0.95, 0.88, u) : sstep(0.3, 0.38, u) * sstep(0.7, 0.62, u); SHP.cross = cross > 0.3; SHP.u = u; PLANE.position.set(c.x + p.x, lerp(0.24, 0.1, low), c.z + p.z); { const n = Math.floor(p.i), Q = []; for (let i = 0; i <= n; i++) Q.push(V(c.x + tr.X[i], lerp(0.24, 0.1, S.ship === 'direct' ? sstep(0.62, 0.74, tr.D[i] / tr.len) : 0.8), c.z + tr.Z[i])); Q.push(PLANE.position.clone()); tubeGeo(Q.length > 2 ? [{ p: Q, c: '#ffffff', a: 0.15, a1: 0.9 }] : [], L_FLOWN.geometry); } PLANE.rotation.set((p.bank * 0.9 * (1 - cross) + Math.sin(S.shipT * 4.2) * 24 * cross) * DEG, headRot(p.hdg), 0); }
}
/* ---------- Ein Bild im Suchgebiet ---------- */
const CSP = marker2('#ffd646'), LKPM = marker2('#ffffff');
function marker2(c) { const K = canvasTex(64, 64), g = K.g; g.lineWidth = 7; g.strokeStyle = '#0e1b2c'; g.beginPath(); g.arc(32, 32, 21, 0, TAU); g.stroke(); g.lineWidth = 4; g.strokeStyle = c; g.beginPath(); g.arc(32, 32, 21, 0, TAU); g.stroke(); g.fillStyle = c; g.beginPath(); g.arc(32, 32, 7, 0, TAU); g.fill(); K.t.needsUpdate = true; const s = new T.Sprite(new T.SpriteMaterial({ map: K.t, depthTest: false, depthWrite: false, transparent: true, sizeAttenuation: false })); s.renderOrder = 9; AREAG.add(s); return s; }
const RATE = 60;                                                   // Grundtempo der Suche: 60-fach
function pxScale(o, L, px, min) { return clamp(camera.position.distanceTo(o.position) * PX.k * px / L, min || 0.001, 60); }
function areaTick(dt, now) {
  const tt = now / 1000, se = S.mode === 'search';
  if (S.play && S.mode === 'alert' && !S.quiz) { S.t += dt * 4; if (S.t >= T_MAX) { S.t = T_MAX; S.play = false; syncPlay(); } }
  if (se) {
    buildSearch();
    if (S.play && S.d < SR.len && !(S.found && S.stopF)) { S.d = Math.min(SR.len, S.d + SRCH_KT * NMK / 3600 * dt * RATE * S.rate); drawSwath(S.d >= SR.len); if (S.d >= SR.len) { S.play = false; syncPlay(); } }
    const f = S.d >= SR.sight; if (f !== S.found) { S.found = f; drawSwath(true); if (f && S.stopF) { S.play = false; syncPlay(); } }
  } else if (swU.uSwA.value) swU.uSwA.value = 0;
  L_PLAN.visible = se && S.view !== 'chase'; L_FLOWN.visible = se || S.mode === 'ship'; L_LIVE.visible = se && S.view !== 'chase'; L_PLAN.material.opacity = 1;
  alertTick(tt); ringTick(tt); shipTick(dt, tt);
  // Suchflugzeug
  const pl = se || S.mode === 'ship'; if (pl) { needPlane(); if (PLANE.parent !== AREAG) AREAG.add(PLANE); }
  if (PLANE.parent === AREAG) PLANE.visible = pl;
  PSH.visible = pl;
  if (pl) {
    if (se) { const p = trackAt(SR.t, S.d); SR.p = p; PLANE.position.set(p.x, S.pat === 'contour' ? p.y : S.pat === 'home' && S.d > SR.len - 3 ? ALT * 0.8 : ALT, p.z); PLANE.rotation.set(p.bank * DEG, headRot(p.hdg), 0); }
    const k = S.view === 'chase' ? 0.001 : S.mode === 'ship' ? 0.0042 : pxScale(PLANE, PLANE_L, 54); PLANE.scale.setScalar(k);
    const y = Math.max(0, hA(PLANE.position.x, PLANE.position.z)) + 0.008, hh = PLANE.position.y - y; PSH.position.set(PLANE.position.x - SUN.x / SUN.y * hh, y, PLANE.position.z - SUN.z / SUN.y * hh); PSH.rotation.y = PLANE.rotation.y - Math.PI / 2; PSH.scale.set(k * 36, k * 36, 1); PSH.visible = S.pat !== 'contour' || !se;
    PL.land.forEach(s => { s.visible = false; }); PL.strobe.visible = (tt % 1.2) < 0.07; PL.red.visible = PL.green.visible = S.night;
    if (se) { const a = PLANE.position; tubeGeo([{ p: [a, V(a.x, y, a.z)], c: '#ffffff', a: 0.5, dash: 6 }], L_LIVE.geometry); }
  }
  const p = raftPos(), rs = raftShown(); RAFT.visible = DYE.visible = rs;
  if (rs) { RAFT.position.set(p.x, 0.0002, p.z); const k = S.view === 'chase' ? 0.004 : pxScale(RAFT, 3.4, 20); RAFT.scale.setScalar(k); RAFT.rotation.y = tt * 0.15; RAFT.rotation.z = Math.sin(tt * 1.3) * 0.05; armPose(RAFT.userData.p, 150 + Math.sin(tt * 5) * 20, 130 - Math.sin(tt * 5) * 20); DYE.position.set(p.x + k * 6.5, 0.004, p.z); DYE.scale.setScalar(k * 20); }
  CSP.visible = se && S.pat !== 'home' && S.pat !== 'contour'; if (CSP.visible) CSP.position.set(SR.t.X[0], Y0, SR.t.Z[0]); CSP.scale.setScalar(0.03);
  LKPM.visible = S.mode === 'datum' || (S.mode === 'alert' && CASES[S.sc].lost === T_LAST && S.t > T_LAST); if (LKPM.visible) LKPM.position.copy(onW(S.mode === 'datum' ? LKP : planePos(S.sc, S.t))); LKPM.scale.setScalar(0.03);
  for (const o of [FLY, GH]) if (o.visible) o.scale.setScalar(pxScale(o, C172.userData.L, 46));
}
