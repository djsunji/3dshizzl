// Ablauf je Ort: Leute, Zustände, Weg der Meldung, Licht, Schatten.
const TMAX = () => ({ cap: OP.CAP.T, gate: OP.GT, rep: OP.REP[S.rep].T, sms: S.pil ? 5 : 0, org: OP.ORG[S.org].lev === 1 ? 4 : 0 }[S.mode] || 0);
// Der Boden ist ein riesiges Rechteck. Als ein einziges Feld wird seine Tiefe ungenau und er verschluckt Schatten und Füsse: feines Gitter am Stand, grob in der Ferne
LAND.traverse(o => { if (o.material !== groundM) return; const e = [-20000, -4000, -900, -250, -120, -60, -30, -15, 0, 15, 30, 45, 60, 80, 120, 250, 900, 4000, 20000], n = e.length - 1, g = new T.PlaneGeometry(1, 1, n, n), p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setXY(k, e[k % (n + 1)] - LAND.position.x, -e[Math.floor(k / (n + 1))] + LAND.position.z); g.computeBoundingSphere(); o.geometry = g; });
let shadowT = 0;
const seen = k => { const o = OP.ORG[S.org]; return S.mode !== 'org' || !o.off.includes(k); };
function applyMode() {
  const m = S.mode; LAND.visible = isAir(); HOUSE.visible = m === 'org' || m === 'rep' || m === 'cmd'; RAMP.visible = m === 'org' || m === 'cmd'; REPG.visible = m === 'rep'; STUD.visible = !isAir(); MAIL.visible = MAIL2.visible = false;
  GATEG.visible = m === 'gate'; CAPG.visible = m === 'cap'; OMG.visible = m === 'om'; RISKG.visible = m === 'risk'; SMSG.visible = m === 'sms'; ACF.visible = isAir() || m === 'gate' || m === 'cap'; ACF.rotation.z = 0;
  if (isAir()) { ACF.scale.setScalar(1); ACF.position.set(0, 0, 0); } if (m !== 'cap') setGear(1); setDoor(m === 'cmd' || m === 'org' ? 1 : 0); cabinOn(m === 'cmd');
  for (const k in SG) SG[k].visible = m === 'cmd' && S.sit === k;
  const o = OP.ORG[S.org], org = m === 'org'; for (const k in LINES) LINES[k].g.visible = org && !o.off.includes(k) && !o.off.includes('am') || org && k === 'cm' && S.org === 'cmm'; if (LINES.cm) { const c = S.org === 'cmm' ? C.red : '#ff3d8b'; LINES.cm.m.color.copy(lin(c)); LINES.cm.m.emissive.copy(lin(c)); }
  for (const k in ROOM) { const off = org && o.off.includes(k) && !(o.dup && o.dup[0] === k) && S.org !== 'small'; ROOM[k].lamp.emissiveIntensity = off ? 0.02 : 1.3; }
  shadowT = 0;
}
/* ---------- Leute: Platz, Blick, Haltung, Farben ---------- */
const FRONT = Math.PI / 2, HV = '#ff7a1a';
const CAST = [ // id, Hemd, Hose, Weste, Haare
  ['am', PCOL.am, '#0b1a38'], ['fo', '#f3f5f7', '#1c2433'], ['ct', PCOL.ct, '#26303d'], ['go', PCOL.go, '#26303d'], ['ca', PCOL.ca, '#2c2750'], ['sm', PCOL.sm, '#3a2230'], ['cm', PCOL.cm, '#26303d'],
  ['fo2', '#f3f5f7', '#1c2433'], ['am2', PCOL.am, '#0b1a38'], ['am3', PCOL.am, '#0b1a38'], ['au', '#46566c', '#232c3d'], ['cap', '#f3f5f7', '#1c2433'], ['cop', '#f3f5f7', '#1c2433'], ['d1', '#35507a', '#232c3d'], ['d2', '#35507a', '#232c3d'],
  ['p1', '#7c9a3b', '#4b4338'], ['p2', '#c95b4a', '#33415a'], ['p3', '#4d86b8', '#3a3a3a'], ['p4', '#d9b44a', '#2f3b52'], ['p5', '#8d6bb3', '#514536'], ['e1', '#1f2733', '#1f2733'], ['e2', '#1f2733', '#1f2733'], ['ag', '#26344d', '#232c3d', 1], ['mc', '#26344d', '#232c3d', 1], ['dr', '#26344d', '#232c3d', 1], ['gs', '#b8324a', '#1c2433'],
];
const PIX = {}; { const HA = ['#2a1c14', '#5a3d24', '#1a1512', '#8a6a42', '#b9b3aa', '#3a2a1e', '#a8602c'], q = new T.Color(), one = (k, i, h, two) => { q.copy(lin(h)); if (two) { HM.IM[k].setColorAt(2 * i, q); HM.IM[k].setColorAt(2 * i + 1, q); } else HM.IM[k].setColorAt(i, q); };
  CAST.forEach(([id, sh, tr], i) => { PIX[id] = i; one('torso', i, sh); one('arm', i, sh, 1); one('thigh', i, tr, 1); one('shin', i, tr, 1); one('hair', i, HA[i * 3 % 7]); one('vest', i, i % 2 ? HV : '#d4f02a'); }); }
function put1(id, x, y, z, yaw, p, o) { const i = PIX[id], sit = p === 'sit' || p === 'pilot0', q = p === 'pilot0' ? HM.POSE.pilot : HM.POSE[p] || p, v = CAST[i][3] ? 0.12 : 0; o = o || {}; HM.set(i, V(x, y + (sit ? 0.53 : p === 'kneel' ? 0.5 : HIP), z), yaw, o.lean !== undefined ? o.lean : p === 'write' ? 0.08 : p === 'kneel' ? 0.3 : 0, { ...q, vest: v }); }
function office(t) {
  const F1 = FY(1), F2 = FY(2), F0 = FY(0), S1 = k => rx(k) - 0.1;
  if (seen('am')) put1('am', S.mode === 'org' && S.org !== 'ok' && S.org !== 'small' ? 49.4 : 49.6, F2, 13.3, FRONT, 'stand');
  if (seen('fo')) put1('fo', S1('fo'), F1, 13.4, FRONT, 'stand'); if (seen('ct')) put1('ct', S1('ct'), F1, 13.4, FRONT, 'write'); if (seen('go')) put1('go', S1('go') + 0.6, F1, 13.4, FRONT, 'stand'); if (seen('ca')) put1('ca', S1('ca'), F1, 13.4, FRONT, 'write'); if (seen('sm')) put1('sm', S1('sm'), F1, 13.4, FRONT, 'stand'); if (seen('cm')) put1('cm', S1('cm'), F1, 13.4, FRONT, 'write');
  if (S.mode === 'org') { const o = S.org; if (o === 'cmm') put1('fo2', S1('cm'), F1, 13.4, FRONT, 'write'); if (o === 'small') { put1('fo2', S1('ct'), F1, 13.4, FRONT, 'write'); put1('am2', S1('sm'), F1, 13.4, FRONT, 'write'); put1('am3', S1('cm'), F1, 13.4, FRONT, 'write'); }
    if (OP.ORG[o].lev) put1('au', 62.6, 0, 10.6, Math.PI + 0.25, 'point'); else put1('au', 68.2, F0, 13.3, FRONT, 'stand'); put1('cap', 56.4, F0, 14.1, Math.PI + 0.3, 'point'); put1('cop', 54.6, F0, 14.0, 0.2, 'write'); }
  put1('d1', 44.2, F0, 16.0, FRONT, 'sit'); put1('d2', 48.6, F0, 16.0, FRONT, 'sit');
}
function people(t, now) {
  for (let i = 0; i < NP; i++) HM.hide(i); if (!isAir()) { HM.done(); return; } const m = S.mode;
  if (m === 'org') { office(t); put1('ag', 11.5, 0, -8.6, 0.8, 'point'); put1('p2', 15.67, 0, -11.6, -FRONT, 'stand'); put1('p3', 15.9, 0, -12.7, -FRONT, 'stand'); put1('p4', 15.5, 0, -13.8, -FRONT, 'stand'); }
  if (m === 'cmd') { office(t); const s = S.sit, top = () => put1('cap', 15.5, ST.y1 + 0.03, ST.z1 + 0.5, FRONT, s === 'drunk' || s === 'deport' ? 'point' : 'stand'), q = n => { for (let i = 0; i < n; i++) put1(['p2', 'p3', 'p4', 'p5'][i], 15.67 + [0.1, -0.15, 0.2, 0][i], 0, -11.6 - i * 1.05, -FRONT, 'stand'); };
    if (s === 'drunk') { top(); const w = Math.sin(now * 1.5), z = -6.6 + 0.12 * Math.sin(now * 0.9), a = [0.5 + 0.2 * w, 1.0]; put1('p1', 15.67 + 0.22 * w, stepY(z) + 0.03, z, -FRONT + 0.35 * w, { th: [0.15 * w, -0.2 * w], kn: [0.2, 0.3], ar: a }, { lean: 0.12 + 0.16 * Math.sin(now * 1.1) }); BOTTLE.position.set(15.67 + 0.22 * w - 0.2, stepY(z) + 0.03 + HIP + 0.36, z + 0.52); BOTTLE.rotation.set(0.6 + 0.3 * w, 0, 0); q(4); }
    if (s === 'parcel') { put1('cap', 7.0, 0, -11.5, -0.35, 'point'); put1('ag', 11.4, 0, -11.2, Math.PI - 0.2, 'stand'); put1('mc', 11.6, 0, -9.6, Math.PI + 0.3, 'write'); q(3); }
    if (s === 'deport') { put1('cap', 15.4, 0, -10.9, FRONT, 'point'); put1('e1', 14.75, 0, -13.1, -FRONT, 'stand'); put1('p5', 15.67, 0, -13.2, -FRONT, { th: [0, 0], kn: [0, 0], ar: [0.45, 0.45] }); put1('e2', 16.6, 0, -13.1, -FRONT, 'stand'); }
    if (s === 'rec') { put1('cap', -13.9, 0, -5.9, Math.PI, 'point'); put1('mc', -15.5, 0, -4.4, FRONT, 'write'); put1('ag', -17.1, 0, -5.6, 0, 'stand'); }
    if (s === 'defect') { put1('cap', 1.2, 0, -6.4, Math.PI + 0.75 - 1.5, 'write'); put1('mc', -2.0, 0, -5.4, -0.7, 'kneel'); q(2); }
    if (s === 'rush') { put1('cap', 16.6, 0, -11.7, 0, 'write'); put1('gs', 18.0, 0, -12.6, Math.PI - 0.5, 'point'); q(0); } }
  if (m === 'rep') runRepPeople(t, now); HM.done();
}
function runRepPeople(t, now) {
  office(t); const y = S.rep === 'yes', E = OP.evAt(S.rep, t), ey = OP.REP[S.rep].ev[E][1], ax = 9.4, az = -10.4;
  put1('ag', ax, 0, az, ey === 'Almost' || ey === 'Again' ? -0.75 : ey === 'Damage' ? -0.6 : FRONT + (ey === 'Silence' || ey === 'Nothing changes' ? 0.6 : 0), ey === 'Report' ? 'write' : ey === 'Almost' && t > 3.5 || ey === 'Damage' ? { th: [0, 0], kn: [0, 0], ar: [2.4, 2.5] } : 'stand');
  const tx = TUG.position.x; if (TUG.visible) put1('dr', tx + 0.52, 0.42, TUG.position.z, Math.PI, 'pilot0');
  if (y && ey === 'Analysis') { [['p2', 35.8], ['p3', 37.5], ['p4', 39.2]].forEach(([k, x]) => put1(k, x, FY(0), 16.8, FRONT, 'sit')); }
  if (y && ey === 'New stop line') put1('mc', INX + 8.2, 0, INZ - 3.6 + Math.min(6, (t - 38.5) * 1.7), Math.PI, 'write');
}
function runRep(t, now) {
  const y = S.rep === 'yes', set = g => { TUG.visible = true; TUG.position.set(INX + 1.55 + g, 0, INZ); };
  const t2 = y ? 48.4 : 23.4; if (t < 8) set(OP.gap1(t)); else if (t < t2) { const b = smooth(t, 8, 13); set(0.5 + 40 * b); TUG.position.z = INZ - 9 * smooth(b, 0.25, 1); TUG.visible = b < 1; } else set(OP.gap2(S.rep, t));
  const nl = y ? smooth(t, 38.9, 42) : 0; NEWL.visible = NEWT.visible = nl > 0; NEWL.scale.x = Math.max(0.001, nl); NEWL.material.opacity = 1; NEWT.material.opacity = smooth(nl, 0.7, 1); OLDL.visible = nl < 1; DMG.visible = !y && t > 28.55; const hit = !y && t > 28.55 ? Math.exp(-(t - 28.55) * 3) : 0; ACF.position.y = 0.03 * hit * Math.sin(t * 40);
  const fly = (M, a, b, t0, t1, h) => { if (t < t0 || t > t1 + 0.01) return false; const p = arc(a, b, smooth(t, t0, t1), h); M.position.copy(p); M.rotation.y = Math.PI + 0.2 * Math.sin(now * 2); M.visible = true; return true; }; MAIL.visible = MAIL2.visible = false;
  if (y) { if (t > 9.2 && t < 11) { fly(MAIL, PT.ag, PT.ag, 9.2, 11, 0); } else if (!fly(MAIL, PT.ag, PT.sm, 11, 15, 2.2) && t > 15 && t < 26) fly(MAIL, PT.sm, PT.sm, 15, 26, 0); fly(MAIL, PT.sm, PT.sag, 26, 28.5, 0.6); if (t > 28.5 && t < 34) fly(MAIL, PT.sag, PT.sag, 28.5, 34, 0); fly(MAIL, PT.sag, PT.go, 34, 36.5, 0.8); if (t > 36.5 && t < 38.5) fly(MAIL, PT.go, PT.go, 36.5, 42, 0); fly(MAIL, PT.go, PT.ag, 42, 46, 3); if (t > 46 && t < 48) fly(MAIL, PT.ag, PT.ag, 46, 48, 0);
    fly(MAIL2, PT.sm, PT.auth, 20, 23.5, 2.2); if (t > 23.5) fly(MAIL2, PT.auth, PT.auth, 23.5, 99, 0); }
  else if (t > 9.5 && t < 14.5) { fly(MAIL, PT.ag, V(PT.ag.x + 0.9, 0.5, PT.ag.z - 0.6), 9.5, 14.5, 0.1); MAIL.rotation.x = -1.4 * smooth(t, 11.5, 14.5); } if (!y || t > 14.4) MAIL.rotation.x = y ? 0 : MAIL.rotation.x;
  OMB.material.emissiveIntensity = y && t > 36 && t < 38.6 ? 1.2 + Math.sin(now * 5) : 0;
}
function rings(now) {
  RINGS.forEach(s => { s.visible = false; }); const on = (i, p, r, c) => { const s = RINGS[i]; s.visible = true; s.position.copy(p); s.scale.setScalar(r * 2 * (1 + 0.08 * Math.sin(now * 4))); s.material.color.copy(lin(c)).multiplyScalar(U.uNight.value > 0.5 ? 0.8 : 1.6); };
  if (S.mode === 'org') { const o = OP.ORG[S.org]; if (S.org === 'cmm') { on(0, V(rx('fo') - 0.1, FY(1) + 1.0, 13.3), 1.35, C.amber); on(1, V(rx('cm') - 0.1, FY(1) + 1.0, 13.3), 1.35, C.red); } else if (o.lev) on(0, V(o.off[0] === 'am' ? 49.6 : rx(o.off[0]) - 0.1, FY(o.off[0] === 'am' ? 2 : 1) + 1.1, 13.5), 1.45, C.red); }
  if (S.mode === 'cmd') { const p = SP[S.sit]; on(0, p, S.sit === 'drunk' ? 1.2 : S.sit === 'deport' ? 1.7 : S.sit === 'rec' ? 0.75 : S.sit === 'defect' ? 0.8 : 1.35, C.amber); if (S.sit === 'rush') RINGS[0].visible = false; }
  if (S.mode === 'rep') { const e = OP.REP[S.rep].ev[OP.evAt(S.rep, S.t)][1]; if (e === 'Almost' && S.t > 4.6 || e === 'Damage') on(0, V(INX + 0.2, 1.35, INZ), 1.5, e === 'Damage' ? C.red : C.amber); if (e === 'Nothing changes') on(0, V(INX + 5.6, 0.1, INZ), 2.0, C.amber); }
  if (S.mode === 'cap' && S.emg && S.t > OP.CAP.emg) on(0, ACF.position.clone().add(V(0, 0.4, 0)), 2.1, C.red);
}
function runAll(t, dt) {
  const now = performance.now() / 1000, m = S.mode; U.uT.value = now % 1000; VU.uClO.value.set(now * 6, now * 2);
  if (m === 'org') { runLines(now % 1000); const lev = OP.ORG[S.org].lev; AOCS.rotation.z = lev === 1 ? 1.38 * Math.pow(smooth(t, 1.2, 2.6), 1.6) : 0; AOCS.userData.face.color.setScalar(lev === 1 && t > 1.4 ? 0.45 : 0.6); } else AOCS.rotation.z = 0;
  if (m === 'gate') runGate(t, dt); if (m === 'cap') runCap(t); if (m === 'om') runBooks(dt); if (m === 'risk') runRisk(dt); if (m === 'sms') runSms(t); if (m === 'cmd' && S.sit === 'rush') drawClock(200 - (now % 180)); if (m === 'rep') runRep(t, now); else ACF.position.y = m === 'gate' || m === 'cap' ? ACF.position.y : 0;
  people(t, now); rings(now);
}
/* ---------- Licht ---------- */
const SUNS = V(-0.42, 0.74, 0.55).normalize();
function lightMode() {
  const air = isAir(), n = S.night ? 1 : 0; STU.value = air ? 0 : 1; U.uNight.value = air ? n : 0; U.uGrey.value = 0; VU.uCl.value.set(1300, 2100, 0.42, air ? 1 : 0);
  const Q = n ? ['#1d2a40', '#0a1220'] : ['#eaf1f9', '#c0cfe0']; STA.value = lin(Q[0]).multiplyScalar(n ? 1.6 : 2.1); STB.value = lin(Q[1]).multiplyScalar(n ? 1.6 : 2.1);
  if (air) { hemiL.intensity = n ? 0.5 : 0.75; keyL.intensity = n ? 0.4 : 2.4; keyL.color.set(n ? 0x9fb8ff : 0xfff1dc); makeEnv(); } else { hemiL.intensity = 0.4; keyL.intensity = 1.35; keyL.color.set(0xfff6ea); studioEnv(); }
  WINL.emissiveIntensity = air && n ? 1.6 : 0; STUD.fl.color.copy(lin(n ? '#33445e' : '#ffffff')); TXTM.forEach(([m]) => m.color.copy(lin(n ? '#dfe8f5' : '#13233d'))); if (PIPE) PIPE.CU.uExp.value = air && n ? 1.9 : 0.92;
  SCR.emissiveIntensity = n && air ? 0.5 : 0.9; const f = S.mode === 'org' ? V(38, 0, 6) : S.mode === 'rep' ? V(28, 0, 2) : V(8, 0, -3), k = air ? S.mode === 'cmd' ? 24 : 42 : 22; sunAt(air ? f : V(0, 0, 0), k, air ? SUN : SUNS); shadeP.position.set(f.x - LAND.position.x, 0.012, f.z - LAND.position.z);
}
function sunAt(f, k, d) { keyL.target.position.copy(f); keyL.position.copy(f).addScaledVector(d, 110); const c = keyL.shadow.camera; if (c.right !== k) { Object.assign(c, { left: -k, right: k, top: k, bottom: -k }); c.updateProjectionMatrix(); } keyL.target.updateMatrixWorld(); }
