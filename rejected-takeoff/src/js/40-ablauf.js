// Ablauf: aus Bedingungen und Handgriffen wird der Lauf (RJ.sim), dazu das blaue Vergleichsflugzeug; dann alles an die Stelle zur Zeit S.t.
const RUN = { a: null, b: null, T: 60, H: null }, cur = { a: null, b: null, h: null };
const TR = { on: false, done: false, c: null, R: null, tE: null, go: null, score: { n: 0, ok: 0, rt: [] } };   // Übung «Decide», siehe 65-uebung.js
const refO = () => Object.assign(RJ.opt(), { ev: S.o.ev === 'none' || RJ.EV[S.o.ev].jam ? 'fire' : S.o.ev, vE: null, react: 1, rev: S.o.rev, end: S.o.end, worn: S.o.worn, dryV1: false });
function recompute() {
  const c = S.c, o = S.o; P0 = RJ.plan(c, o);
  if (S.mode === 'decide') { RUN.a = TR.R || RJ.sim(c, Object.assign(RJ.opt(), { ev: 'none', dec: 'go' })); RUN.b = null; }
  else { RUN.a = RJ.sim(c, S.mode === 'heat' ? Object.assign({}, o, { dec: 'stop' }) : o); RUN.b = S.mode === 'heat' || S.cmp === 'off' ? null : S.cmp === 'ref' ? RJ.sim(c, refO()) : RJ.sim(c, Object.assign({}, o, { dec: o.dec === 'go' ? 'stop' : 'go' })); }
  RUN.H = RJ.heat(RUN.a.per, { T0: o.T0, worn: o.worn, fan: S.fan }); RUN.T = RUN.a.T; S.t = clamp(S.t, 0, RUN.T); EMS.visible = o.end === 'emas';
  setStrips(); buildMarks(); setSurface(); changed();
}
const RSF = { map: RM.rwy.map, color: RM.rwy.color.clone(), r: RM.rwy.roughness };
function setSurface() {
  const k = S.c.sfc, m = RM.rwy; if (m.userData.k === k) return; m.userData.k = k;
  m.map = k === 'snow' ? null : RSF.map; m.color.copy(k === 'snow' ? new T.Color(0xcfd8e2) : RSF.color); if (k === 'wet') m.color.multiplyScalar(0.55); m.roughness = k === 'wet' ? 0.16 : k === 'snow' ? 0.95 : RSF.r; m.envMapIntensity = k === 'wet' ? 1.3 : 0.45; m.needsUpdate = true;
}
/* Tore: V1, erste Handlung und Halt; beim Weiterstarten Abheben und 35 ft */
const stopTxt = R => R.stop === null ? 'Still rolling' : R.off ? 'Off the end' : 'Stopped';
function buildMarks() {
  for (const m of MARKS) m.on = false; const L = [], R = RUN.a; let i = 0; if (S.mode !== 'heat' && !(S.mode === 'decide' && !TR.done)) {
    const add = (x, h, col, txt, cls) => { if (i >= MARKS.length) return; const w = RW.H + 6, m = MARKS[i++]; m.on = true; m.p.set(x, h + 2, -w); L.push({ p: seg(V(x, 0.3, -w), V(x, h, -w), 6), c: col }, { p: seg(V(x, 0.3, w), V(x, h, w), 6), c: col }, { p: seg(V(x, h, -w), V(x, h, w), 12), c: col, a: 0.6 }); setLabel(m.o, txt, undefined, 'lbl v ' + cls); };
    const v1 = RJ.evOf(R, 'v1') || (() => { const q = R.tr.find(z => z.v >= R.p.v1); return q ? q : null; })(); const ref = v1 || (() => { const g = RUN.b && RUN.b.tr.find(z => z.v >= R.p.v1 - 0.2); return g || null; })();
    if (ref) add(ref.x, 9, '#0b2350', `V1 <small>${Math.round(R.p.v1)} kt</small>`, ''); const a = RJ.evOf(R, 'act'), e = R.tr[R.tr.length - 1]; if (a && (!ref || Math.abs(a.x - ref.x) > 12)) add(a.x, 14, C.a, `First action <small>${Math.round(a.v)} kt</small>`, 'pk');
    if (R.stop !== null) add(e.x, 14, R.off ? C.bad : C.ok, stopTxt(R), R.off ? 'red' : 'grn'); for (const [k, n] of [['lof', 'Lift-off'], ['scr', '35 ft']]) { const q = RJ.evOf(R, k); if (q) add(q.x, Math.max(14, q.h), C.ok, n, 'grn'); }
    if (RUN.b && RUN.b.stop !== null && S.cmp === 'ref' && Math.abs(RUN.b.stop - (R.stop || 0)) > 40) add(RUN.b.stop, 14, C.b, 'Blue stops', 'bl');
  }
  if (!L.length) L.push({ p: [V(0, -50, 0), V(1, -50, 0)], c: C.a }); tubeGeo(L, markL.geometry);
}

/* ---------- Flugzeuge an die Stelle ---------- */
const nameLb = label('ac own', () => craft.position.clone().add(V(0, 15 * craft.scale.x, 0)), () => /^(over|side|end|energy)$/.test(S.view), 0), ghostLb = label('ac two', () => ghost.position.clone().add(V(0, 15 * ghost.scale.x, 0)), () => ghost.visible && /^(over|side|end|chase)$/.test(S.view), 1);
function poseAt(g, s, k) { g.scale.setScalar(k || 1); g.position.set(s.x, s.h - sink(s), 0); g.rotation.set(0, 0, s.th * DEG); }
const sink = s => s.h > 0.1 || s.x < RW.L + 62 ? 0 : EMS.visible && s.x < RJ.EMAS[1] ? 0.12 : 0.16;
function bigK(p) { if (S.view !== 'over') return 1; const d = camera.position.distanceTo(p), px = phone() ? 40 : 50; return clamp(px * PX.k * d / 44.5, 1, 3.0); }   // Übersicht: höchstens dreifach vergrössert
function placeCraft() {
  const heat = S.mode === 'heat', s = cur.a = RT.at(RUN.a.tr, heat ? RUN.T : S.t), o = cur.b = RUN.b ? RT.at(RUN.b.tr, S.t) : null, h = cur.h = RJ.heatAt(RUN.H, heat ? S.hm : 0), T1 = heat ? h.T : s.T;
  poseAt(craft, s, bigK(V(s.x, s.h, 0))); const oei = RUN.a.o.ev === 'eng' && s.h > 0; setCfg(s.gear, RT.FLAP[S.c.flap].idx, heat ? 0 : s.sp, oei ? -0.35 : 0);
  const rv = heat ? 0 : s.rev, n = Math.min(RUN.a.o.rev, /eng|fire/.test(RUN.a.o.ev) ? 1 : 2); setRev(n > 0 ? rv : 0, n > 1 ? rv : 0); setGlow(T1);
  const near = o ? Math.hypot(o.x - s.x, o.h - s.h) : 0; ghost.visible = !!o && near > 34 * craft.scale.x && /^(over|side|chase|wing|end)$/.test(S.view);
  if (o) { poseAt(ghost, o, bigK(V(o.x, o.h, 0))); if (ghost.up) { const dn = o.gear > 0.4; ghost.dn.visible = dn; ghost.up.visible = !dn; } }
  [[s, craft, true], [o, ghost, ghost.visible]].forEach(([q, g, v], i) => { const b = blobs[i]; b.visible = v && !!q && q.h < 200; if (b.visible) { b.position.set(q.x + 5, 0.3, 0); b.scale.setScalar(g.scale.x); b.material.opacity = (i ? 0.45 : 0.85) * (1 - q.h / 200); } });
  const sc = sunL.shadow.camera, sr = S.view === 'wheel' ? 12 : 40 * Math.max(1, craft.scale.x); if (Math.abs(sc.right - sr) > 1) { sc.left = sc.bottom = -sr; sc.right = sc.top = sr; sc.updateProjectionMatrix(); } sunL.target.position.copy(craft.position); if (S.view === 'wheel') sunL.target.position.z += 6; sunL.position.copy(SUN).multiplyScalar(400).add(sunL.target.position);
  FANS.forEach((f, i) => { f.target = heat ? 0 : 0.25 + 1.5 * s.eng[i ? 1 : 0]; });
  setLabel(nameLb, heat ? 'Stopped' : S.mode === 'decide' ? `A321neo <small>${Math.round(s.v)} kt</small>` : `${RUN.a.o.dec === 'go' ? 'Continue' : 'Reject'} <small>${s.h > 3 ? fmt(Math.round(s.h / FT / 5) * 5) + ' ft' : Math.round(s.v) + ' kt'}</small>`); if (o) setLabel(ghostLb, S.cmp === 'ref' ? `Action at V1 <small>${Math.round(o.v)} kt</small>` : `${RUN.b.o.dec === 'go' ? 'Continue' : 'Reject'} <small>${o.h > 3 ? fmt(Math.round(o.h / FT / 5) * 5) + ' ft' : Math.round(o.v) + ' kt'}</small>`);
  OV.visible = !/cockpit|wheel|energy|wing/.test(S.view); markL.visible = laneOn(); resaL.visible = !/cockpit|wheel/.test(S.view); resaM.visible = resaL.visible && !EMS.visible;
  placeStrips(); placeTracks(s); placeFx(s, T1, heat ? S.hm : null); placeWheel(s.x, heat ? h : { T: s.T, W: 45, G: 30, psi: 220, melt: false }, heat ? (S.hm < 0.4 ? 1 : 0) : s.brk, RUN.a.o.worn); placeEnergy(s);
}
function spinFans(dt) { for (const f of FANS) { f.w = lerp(f.w, f.target, clamp(dt * 1.5, 0, 1)); f.a += f.w * TAU * dt; f.set(f.a); } if (S.view === 'wheel' && S.mode !== 'heat' && S.play) WX.a -= cur.a.gs * dt * S.rate / 0.6; }
