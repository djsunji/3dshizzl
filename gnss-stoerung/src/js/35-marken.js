// Marken im Raum (Rahmen TRG = Welt, um WPOS verschoben): Strecke, wirkliche Spur (orange), GPS-Spur (magenta), IRS- und FMS-Marke, Sender mit
// Wellen, Funkfeuer, Signale am Flugzeug und die Systeme, die GNSS brauchen.
const TRG = group(scene), trR = tubes(5), trG = tubes(5), trRt = tubes(3.5), trE = tubes(3), trDm = tubes(2.5); [trRt, trE, trDm, trG, trR].forEach((m, i) => { m.renderOrder = 3 + i * 0.1; TRG.add(m); });
const yH = h => h * FT, dense = (P, st) => { const o = [P[0]]; for (let i = 1; i < P.length; i++) { const n = Math.min(400, Math.ceil(P[i].distanceTo(P[i - 1]) / st)); for (let k = 1; k <= n; k++) o.push(P[i - 1].clone().lerp(P[i], k / n)); } return o; };
// Neben dem Flugzeug dichter teilen: die Linienbreite wird je Punkt aus dem Abstand zur Kamera gerechnet
const fine = P => { const o = [P[0]], c = V(fl.x, yH(fl.h), fl.z); for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], L = a.distanceTo(b); if (L > 30) { const u = c.clone().sub(a).dot(b.clone().sub(a)) / L; [-2600, -1100, -450, -180, -80, -30, 0, 30, 80, 180, 450, 1100, 2600].forEach(q => { const s = u + q; if (s > 1 && s < L - 1) o.push(a.clone().lerp(b, s / L)); }); } o.push(b); } return o; };
let KSC = 1, lastTr = 0;
const ghostOn = () => S.gh && fl && fl.gps.st === 'spoof' && !(S.mode === 'game' && !S.shown) && S.mode !== 'reach' && S.mode !== 'sys' && S.view !== 'sig';
const farGhost = () => Math.hypot(fl.gps.x - fl.x, fl.gps.z - fl.z) > 200;
function updTrails(force) {
  const now = performance.now(); if (!force && now - lastTr < 200) return; lastTr = now; const C = fl, fly = S.mode === 'fly' || S.mode === 'game', R_ = C.tr.map(p => V(p[0], yH(p[1]), p[2])).concat([V(C.x, yH(C.h), C.z)]);
  trR.visible = fly; trR.geometry = tubeGeo(R_.length > 1 ? [{ p: fine(R_), c: COL.real, a: 0.4, a1: 1 }] : [], trR.geometry);
  const G = []; if (ghostOn()) { let q = []; C.tr.forEach(p => { if (p[6] === 'spoof') q.push(V(p[3], yH(C.D.kind === 'drag' ? p[4] : Math.max(p[4], 3000)), p[5])); else if (q.length) { q = []; } }); q.push(gpsPt()); if (q.length > 1) G.push({ p: fine(q), c: COL.gps, a: 0.5, a1: 1 }); } trG.geometry = tubeGeo(G, trG.geometry); trG.visible = G.length > 0;
  const L = []; if (C.D.rte && S.mode !== 'reach' && S.mode !== 'sys') L.push({ p: fine(dense(C.D.rte.map(p => V(p.x, yH(35000), p.z)), 3000)), c: COL.fms, a: 0.95 }); if (C.D.app) { const a = (RWYH - 90) * DEG, d = 17000; L.push({ p: dense([V(T22.x - d * Math.cos(a), yH(50 + d * Math.tan(3 * DEG) / FT), T22.z - d * Math.sin(a)), V(T22.x + 300 * Math.cos(a), 3, T22.z + 300 * Math.sin(a))], 120), c: C.D.app === 'ils' ? '#d7b8ff' : COL.fms, a: 0.85 }); } trRt.geometry = tubeGeo(L, trRt.geometry);
  // Abstand zwischen Wirklichkeit und GPS
  const e = []; if (ghostOn() && farGhost()) e.push({ p: fine(dense([V(C.x, yH(C.h), C.z), gpsPt()], 4000)), c: COL.gps, a: 0.8, dash: 26 }); trE.geometry = tubeGeo(e, trE.geometry);
  const dm = []; if (C.pair && C.fms.src === 'DME' && far() && !(S.mode === 'game')) C.pair.forEach(p => dm.push({ p: dense([V(p.x, p.h + 50, p.z), V(C.x, yH(C.h), C.z)], 4000), c: '#8fe3ff', a: 0.85, dash: 40 })); trDm.geometry = tubeGeo(dm, trDm.geometry);
}
const far = () => S.view === 'map' || S.view === 'over', gpsPt = () => V(fl.gps.x, yH(fl.D.kind === 'drag' ? fl.gps.h : Math.max(fl.gps.h, 200)), fl.gps.z);
/* Sender: kleines Schiff mit Mast bzw. Lieferwagen, dazu laufende Ringe */
const TX = (() => {
  const g = group(TRG), sh = group(g), va = group(g), hull = mStd('#5b6673', { roughness: 0.6 }), wh = mStd('#e6e9ec', { roughness: 0.5 }), rd = new T.MeshBasicMaterial({ color: COL.bad });
  const s = new T.Shape(); s.moveTo(-22, -4.5); s.lineTo(12, -4.5); s.quadraticCurveTo(22, -3, 27, 0); s.quadraticCurveTo(22, 3, 12, 4.5); s.lineTo(-22, 4.5); s.closePath(); const h = new T.ExtrudeGeometry(s, { depth: 4, bevelEnabled: false }); h.rotateX(-Math.PI / 2); mesh(h, hull, sh); mesh(new T.BoxGeometry(11, 6, 7), wh, sh, [-10, 7, 0]); mesh(new T.BoxGeometry(7, 3, 6), wh, sh, [-9, 11.5, 0]); mesh(new T.CylinderGeometry(0.25, 0.4, 12, 10), hull, sh, [-6, 18, 0]); mesh(new T.CylinderGeometry(1.1, 1.1, 2.4, 14), rd, sh, [-6, 24, 0]);
  const w = mStd('#f2f3f4', { roughness: 0.4 }), dk = mStd('#22272e', { roughness: 0.5 }); mesh(new T.BoxGeometry(3.9, 1.9, 2), w, va, [-0.6, 1.5, 0]); mesh(new T.BoxGeometry(1.5, 1.05, 1.96), w, va, [2.0, 1.05, 0]); mesh(new T.BoxGeometry(0.75, 0.75, 1.8), dk, va, [1.6, 1.85, 0], [0, 0, 0.5]); for (const x of [-1.6, 1.9]) for (const z of [-0.95, 0.95]) mesh(new T.CylinderGeometry(0.37, 0.37, 0.24, 18), dk, va, [x, 0.37, z], [Math.PI / 2, 0, 0]); mesh(new T.SphereGeometry(0.16, 14, 10), rd, va, [1.7, 2.45, 0]);
  const wm = [0, 1, 2].map(i => { const m = new T.Mesh(new T.RingGeometry(0.965, 1, 96).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: COL.bad, transparent: true, depthWrite: false, depthTest: false, side: T.DoubleSide })); m.renderOrder = 2; g.add(m); return m; });
  return { g, sh, va, wm };
})();
/* Funkfeuer: kleine sechseckige Marke am Boden */
const BEAC = DMES.map(d => { const m = mesh(new T.TorusGeometry(1, 0.22, 6, 6).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: '#8fe3ff', depthTest: false, transparent: true }), TRG, [d.x, d.h + 30, d.z]); m.renderOrder = 3; m.userData.d = d; return m; });
const MK = {}; for (const [k, c] of [['fms', COL.fms], ['irs', COL.irs]]) { MK[k] = mesh(new T.TorusGeometry(1, 0.13, 8, 40).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: c, depthTest: false, transparent: true }), TRG); MK[k].renderOrder = 6; }
/* ---------- Signale am Flugzeug (Rahmen SIG = Flugzeug, ohne Lage) ---------- */
const SIG = group(scene), satT = flowTubes(2.2, 0.5), jamT = flowTubes(7, 1.5); SIG.add(satT, jamT); satT.renderOrder = 5; jamT.renderOrder = 5; let sigK = '';
const satDir = s => { const e = s[0] * DEG, a = s[1] * DEG; return V(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)); };
const ANT = () => PW(15.3, 6.0, 0).applyQuaternion(ACP.quaternion);
function updSig(now) {
  SIG.visible = S.view === 'sig'; if (!SIG.visible) return; satT.material.uniforms.uT.value = jamT.material.uniforms.uT.value = now / 1000; const st = fl.gps.st, k = st + Math.round(fl.psi); if (k === sigK) return; sigK = k;
  const a = ANT(), rb = (fl.psi - 90) * DEG, dr = V(Math.cos(rb + 0.75), -0.16, Math.sin(rb + 0.75)).normalize(), side = V(-dr.z, 0, dr.x);
  satT.geometry = tubeGeo(SATS.map(s => ({ p: seg(a.clone().addScaledVector(satDir(s), 230), a, 30), c: st === 'spoof' ? '#9fb0c4' : '#35d07f', a: st === 'ok' ? 0.95 : 0.35, dash: 7 })), satT.geometry);
  jamT.geometry = tubeGeo(st === 'ok' ? [] : [...Array(st === 'jam' ? 7 : 8)].map((_, i) => { const o = (i - (st === 'jam' ? 3 : 3.5)); return { p: seg(a.clone().addScaledVector(dr, 240).addScaledVector(side, o * (st === 'jam' ? 16 : 5)).add(V(0, st === 'jam' ? Math.sin(i * 2.4) * 14 : 0, 0)), a, 30), c: st === 'jam' ? COL.bad : COL.gps, a: st === 'jam' ? 0.8 : 0.95, dash: st === 'jam' ? 12 : 7 }; }), jamT.geometry); jamT.material.uniforms.uW.value = st === 'jam' ? 9 : 3.5;
}
/* ---------- Systeme im durchsichtigen Flugzeug (Orte vereinfacht und auseinandergezogen) ---------- */
// [Schlüssel, Name, X, y, z, Zustand bei jam, bei spoof]: 0 gut, 1 schlechter, 2 weg oder falsch
const SYS = [
  ['ant', 'GPS antennas', 15.3, 6.05, 0, 1, 2, 'hear only noise', 'hear false satellites'], ['mmr', 'GPS receivers', 12.2, 3.1, 0.3, 2, 2, 'no position, no time', 'false position and time'],
  ['fms', 'FMS', 8.6, 4.5, 0.4, 1, 1, 'uses IRS and DME', 'may follow the false position'], ['irs', 'IRS', 8.4, 2.5, -0.4, 0, 1, 'works alone, drifts', 'hybrid types can be misled'], ['clk', 'Clock', 3.0, 5.35, 0.3, 0, 2, 'runs on by itself', 'wrong time and date'],
  ['nd', 'Displays, HUD, SVS', 2.5, 3.9, 0, 1, 2, 'some functions lost', 'map or terrain shifted'], ['ads', 'ADS-B Out', 18.4, 3.0, 0.4, 2, 2, 'no position to send', 'sends a false position'], ['taws', 'Terrain system', 5.6, 3.0, 0.5, 1, 2, 'look-ahead lost', 'false «Pull up!»'],
  ['dl', 'CPDLC', 21.6, 4.8, 0, 0, 2, 'usually works', 'messages with wrong time rejected'], ['vor', 'VOR, DME, ILS', 13.6, 5.0, -0.7, 0, 0, 'not affected', 'not affected'], ['ra', 'Radio altimeter', 26, 1.9, 0, 0, 0, 'not affected', 'not affected'],
];
const SYG = group(ACP), SYN = {}, syT = flowTubes(3.5, 0.6); SYG.add(syT); syT.material.depthTest = false; syT.renderOrder = 8; const SCOL = [COL.ok, '#f0a21e', COL.bad];
SYS.forEach(q => { const m = mesh(q[0] === 'ant' ? new T.CylinderGeometry(0.42, 0.42, 0.2, 24) : new T.BoxGeometry(0.85, 0.6, 0.6), new T.MeshBasicMaterial({ color: COL.ok, depthTest: false, transparent: true, opacity: 0.95 }), SYG); m.position.copy(PW(q[2], q[3], q[4])); m.renderOrder = 9; m.userData.k = q[0]; SYN[q[0]] = m; });
const LINKS = [['ant', 'mmr'], ['mmr', 'fms'], ['mmr', 'ads'], ['mmr', 'taws'], ['mmr', 'clk'], ['mmr', 'nd'], ['mmr', 'irs'], ['clk', 'dl'], ['vor', 'fms'], ['irs', 'fms'], ['ra', 'taws']]; let syK = '';
const sysSt = k => { const q = SYS.find(s => s[0] === k); return S.sig === 'ok' ? 0 : S.sig === 'jam' ? q[5] : q[6]; };
function updSys(now) {
  const on = S.mode === 'sys' && S.view === 'sys'; SYG.visible = on; ACF.visible = !on; if (!on) return; syT.material.uniforms.uT.value = now / 1000; const k = S.sig + (S.sel || ''); if (k === syK) return; syK = k;
  SYS.forEach(q => { SYN[q[0]].material.color.set(SCOL[sysSt(q[0])]); SYN[q[0]].scale.setScalar(S.sel === q[0] ? 1.45 : 1); });
  syT.geometry = tubeGeo(LINKS.map(([a, b]) => { const p = SYN[a].position, r = SYN[b].position, m = V(p.x, r.y, p.z), own = ['vor', 'irs', 'ra'].includes(a), c = own ? SCOL[sysSt(a)] : a === 'clk' ? SCOL[sysSt('clk')] : S.sig === 'ok' ? COL.ok : S.sig === 'jam' ? COL.bad : COL.gps, L = seg(p, m, 8).concat(seg(m, r, 12).slice(1)), dim = S.sel && S.sel !== a && S.sel !== b; return { p: L, c, a: dim ? 0.18 : own || S.sig !== 'jam' ? 0.95 : 0.4, dash: Math.max(2, p.distanceTo(r) * 0.8) }; }), syT.geometry);
}
function placeMarks(now) {
  TRG.position.copy(WPOS).negate(); TRG.visible = !isFix() && S.view !== 'sys' && S.view !== 'sig'; const cd = camera.position.distanceTo(controls.target), fr = far();
  const rx = S.mode === 'reach', t = rx ? TXS[S.rx.tx] : fl.tx && !(S.mode === 'game' && !S.shown) && S.scn !== 'norm' ? fl.tx : null; TX.g.visible = !!t;
  if (t) { const van = t === TXS.van || rx && S.rx.tx === 'van'; TX.g.position.set(t.x, van ? hgt(t.x, t.z) : 0, t.z); TX.sh.visible = !van; TX.va.visible = van; const k = Math.max(1, camera.position.distanceTo(_w.copy(TX.g.position).sub(WPOS)) / (van ? 90 : 900)); TX.sh.scale.setScalar(k * (t === TXS.near || fl.D.tx === 'near' && !rx ? 0.55 : 1)); TX.va.scale.setScalar(k); TX.sh.rotation.y = 0.5; const w = rx ? S.rx.w : t.w, R = Math.min(jamRange(w), 460000); TX.wm.forEach((m, i) => { const u = ((now / 5200 + i / 3) % 1); m.scale.setScalar(Math.max(1, u * R)); m.position.y = 30; m.material.opacity = fr ? 0.5 * (1 - u) : 0; }); if ((rx ? S.rx.kind : t && fl.D.kind) !== 'jam') TX.wm.forEach(m => m.material.color.set(COL.gps)); else TX.wm.forEach(m => m.material.color.set(COL.bad)); }
  BEAC.forEach(m => { m.visible = fr && !rx; const d = camera.position.distanceTo(_w.copy(m.position).sub(WPOS)); m.scale.setScalar(d * 0.008); m.material.opacity = fl.pair && fl.pair.includes(m.userData.d) ? 1 : 0.45; });
  const gmx = S.mode === 'game' && !S.shown, ip = irsPos(fl), sc = cd * 0.02, sh = (m, x, z, on) => { m.visible = on; m.position.set(x, yH(fl.h) + 30, z); m.scale.setScalar(sc); }; const e = Math.hypot(fl.fms.ex, fl.fms.ez); sh(MK.fms, fl.fms.x, fl.fms.z, fr && !rx && !gmx && fl.id === 'drag' && e > cd * 0.02); sh(MK.irs, ip.x, ip.z, false);
}
