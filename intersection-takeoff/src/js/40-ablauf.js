// Ablauf: aus Tag, Ort und Zahlen wird der Start (IS.sim) oder das Aufrollen (IS.lineup), dazu das blaue Vergleichsflugzeug; dann alles
// an die Stelle zur Zeit S.t.
const RUN = { a: null, b: null, U: null, Ub: null, W: null, T: 60 }, cur = { a: null, b: null, u: null };
const TR = { done: false, id: null, O: null, res: null, score: { n: 0, ok: 0 } };   // Übung «Decide», siehe 65-uebung.js
const numQ = () => S.num === 'own' ? S.q : Object.assign({}, S.q, { pos: S.num }), wrongNum = () => S.num !== 'own' && S.num !== S.q.pos;
function recompute() {
  if (S.mode === 'offer') { const O = TR.O; P0 = TR.done && TR.res.nums ? TR.res.nums : O.num.A; RUN.a = TR.done ? TR.res.run : IS.sim(O.q, O.use); RUN.b = null; RUN.T = RUN.a.T; }
  else if (S.mode === 'wake') { const q = Object.assign(IS.DAY(), { pos: S.w.pos }); S.q = q; P0 = IS.calc(q); RUN.W = IS.wake(S.w.pos, S.w.sep); RUN.a = RUN.W.F; RUN.b = null; RUN.T = S.w.sep + 62; buildWakePaths(RUN.a); heavy(); }
  else {
    P0 = IS.calc(numQ(), S.al); RUN.a = IS.sim(S.q, P0, { ev: S.ev, toga: S.toga });
    if (S.cmp === 'A') { const q = Object.assign({}, S.q, { pos: 'A', man: 'tight' }); RUN.b = S.q.pos === 'A' && S.num === 'own' ? null : IS.sim(q, IS.calc(q), { ev: S.ev }); }
    else if (S.cmp === 'right') { const r = IS.calc(S.q); RUN.b = r.ok ? IS.sim(S.q, r, { ev: S.ev }) : null; } else RUN.b = null;
    RUN.T = RUN.a.T; if (S.mode === 'line') { const l = S.lu, std = IS.AC[l.ac]; RUN.U = IS.luOf(l.ac, l.man, l.st, l.X); RUN.Ub = l.cmp ? IS.luOf(l.ac, 'tight', std.st, std.X) : null; RUN.T = RUN.U.T; if (l.ac === 'a350') heavy(); const b = RT.RWY[S.q.pos] || 0; buildTracks(RUN.U, RUN.Ub, b); buildDims(RUN.U, b); }
  }
  S.t = clamp(S.t, 0, RUN.T); setStrips(); buildMarks(); setSurface(); changed();
}
const RSF = { map: RM.rwy.map, color: RM.rwy.color.clone(), r: RM.rwy.roughness };
function setSurface() { const k = S.q.sfc, m = RM.rwy; if (m.userData.k === k) return; m.userData.k = k; m.color.copy(RSF.color); if (k === 'wet') m.color.multiplyScalar(0.55); m.roughness = k === 'wet' ? 0.16 : RSF.r; m.envMapIntensity = k === 'wet' ? 1.3 : 0.45; m.needsUpdate = true; }
/* Vorhänge: Beginn der Strecken, V1, Abheben, 35 ft oder Halt */
function buildMarks() {
  for (const m of MARKS) m.on = false; for (const m of CURT) m.visible = false; const R = RUN.a; let i = 0; if (S.mode === 'line' || S.mode === 'wake' || S.mode === 'offer' && !TR.done) return;
  const add = (x, h, col, txt, cls) => { if (i >= MARKS.length) return; const w = RW.H + 6, m = MARKS[i++]; m.on = true; m.p.set(x, h + 2, -w); const q = CURT[i - 1]; q.visible = true; q.position.set(x, 0.1, 0); q.scale.set(1, h, 2 * w); q.material.uniforms.uC.value.set(col); setLabel(m.o, txt, undefined, 'lbl v ' + cls); };
  const g = k => R.get(k), v1 = g('v1'), l = g('lof'), s = g('scr'), st = g('stopped'), e = g('end'), n = wrongNum() ? 'pk' : ''; if (v1) add(v1.x, 11, '#3f7dff', `V1 <small>${Math.round(R.v1)} kt</small>`, n);
  if (S.ev !== 'stop' || S.mode === 'offer') { if (l) add(l.x, 14, l.x > RW.L ? C.bad : C.ok, 'Lift-off', l.x > RW.L ? 'red' : 'grn'); if (s && s.x < RW.clear + 700) add(s.x, 16, s.x > RW.clear ? C.bad : C.ok, '35 ft', s.x > RW.clear ? 'red' : 'grn'); }
  if (st) add(st.x, 14, st.x > RW.L ? C.bad : C.ok, st.x > RW.L ? 'Off the end' : 'Stopped', st.x > RW.L ? 'red' : 'grn'); else if (g('out')) add(g('out').x, 14, C.bad, 'Off the end', 'red');
}

/* ---------- Flugzeuge an die Stelle ---------- */
const nameLb = label('ac own', () => actor().position.clone().add(V(0, 15 * actor().scale.x, 0)), () => /^(over|side|end|wside|wover|top)$/.test(S.view) && !(S.mode === 'line' && settled()), 0), ghostLb = label('ac two', () => ghost.position.clone().add(V(0, 15 * ghost.scale.x, 0)), () => ghost.visible && /^(over|side|end|chase|top|near)$/.test(S.view), 1), hvLb = label('ac two', () => HVY.g.position.clone().add(V(0, 20, 0)), () => S.mode === 'wake' && HVY.g.visible && /^(wside|wover)$/.test(S.view), 1), wkLb = label('tag', () => wkP, () => S.mode === 'wake' && wkP.on && /^(wside|wchase)$/.test(S.view), 1), wkP = V();
const actor = () => S.mode === 'line' && S.lu.ac === 'a350' ? HVY.g : craft;
function poseAt(g, s, k) { g.scale.setScalar(k || 1); g.position.set(s.x, s.h - (s.h < 0.1 && s.x > RW.L + 62 ? 0.16 : 0), s.z || 0); g.rotation.set(0, -(s.a0 || 0) * DEG, s.th * DEG); }
function bigK(p) { if (S.view === 'wside' || S.view === 'wover') return S.view === 'wside' ? 1.6 : 2.4; if (S.view !== 'over') return 1; const d = camera.position.distanceTo(p), px = phone() ? 40 : 54; return clamp(px * PX.k * d / 44.5, 1, 5.5); }   // Übersicht: höchstens rund fünffach vergrössert
const GND = o => Object.assign({ t: 0, x: 0, z: 0, h: 0, v: 0, gs: 0, gam: 0, th: 0, gear: 1, brk: 0, sp: 0, rev: 0, a: 0, lev: 0, eng: [0.05, 0.05], a0: 0 }, o);
const luState = (U, t, base) => { const p = RT.at(U.tr, t); return GND({ x: base + p.x, z: p.z, a0: p.a, d: p.d, v: p.v / KT, gs: p.v, t }); };
const holdState = p => GND({ x: IS.cx(p), z: -RW.H - 72 - WB, a0: 90 });
let steerNow = 0;
function placeCraft() {
  const md = S.mode, base = RT.RWY[S.q.pos] || 0; let s, o = null, st = 0; cur.u = null;
  if (md === 'line') { s = luState(RUN.U, S.t, base); cur.u = RT.at(RUN.U.tr, S.t); st = cur.u.d; if (RUN.Ub) { o = luState(RUN.Ub, Math.min(RUN.Ub.T, S.t), base); } }
  else if (md === 'wake') { const u = S.t - S.w.sep; s = u <= 0 ? RUN.a.tr[0] : RT.at(RUN.a.tr, u); if (u <= 0) s = GND({ x: s.x }); }
  else if (md === 'offer' && !TR.done) s = holdState('A'); else if (S.view === 'sign') s = holdState(S.q.pos); else { s = RT.at(RUN.a.tr, S.t); o = RUN.b ? RT.at(RUN.b.tr, S.t) : null; }
  if (md === 'offer' && !TR.done) s = holdState(TR.O.q.pos);
  cur.a = s; cur.b = o; const hv = md === 'line' && S.lu.ac === 'a350'; craft.visible = !hv; poseAt(craft, s, bigK(V(s.x, s.h, 0)));
  if (STEER && !hv) STEER.rotation.y = st * DEG; HVY.g.visible = hv || md === 'wake';
  if (hv) { poseAt(HVY.g, s, 1); heavyGear(1); if (HVY.steer) HVY.steer.rotation.y = st * DEG; }
  else if (md === 'wake') { const x = hvX(S.t), h = IS.hvPath(x), u = smooth(x, IS.HV.x - 260, IS.HV.x + 40); HVY.g.position.set(x, h, 0); HVY.g.rotation.set(0, 0, 11 * u * DEG); if (HVY.steer) HVY.steer.rotation.y = 0; heavyGear(1 - smooth(h, 20, 90)); HVY.g.visible = x < 9000; }
  setCfg(s.gear, RT.FLAP[S.q.flap].idx, s.sp || 0, S.ev === 'go' && s.h > 0 || md === 'offer' && s.h > 0 && RUN.a.o.ev === 'go' ? 0.35 : 0); setRev(0, s.rev || 0);
  const near = o ? Math.hypot(o.x - s.x, o.h - s.h, (o.z || 0) - (s.z || 0)) : 0; ghost.visible = !!o && near > (md === 'line' ? 1.2 : 34 * craft.scale.x) && /^(over|side|chase|end|top|near)$/.test(S.view);
  if (o) { poseAt(ghost, o, bigK(V(o.x, o.h, 0))); if (ghost.up) { const dn = o.gear > 0.4; ghost.dn.visible = dn; ghost.up.visible = !dn; } }
  const A = actor(); [[s, A, true], [md === 'wake' ? { x: HVY.g.position.x, h: HVY.g.position.y } : o, md === 'wake' ? HVY.g : ghost, md === 'wake' ? HVY.g.visible : ghost.visible]].forEach(([q, g, v], i) => { const b = blobs[i]; b.visible = v && !!q && q.h < 200; if (b.visible) { const a = (q.a0 || 0) * DEG; b.position.set(q.x + 5 * Math.cos(a), 0.3, (q.z || 0) + 5 * Math.sin(a)); b.rotation.z = -a; b.scale.setScalar(g.scale.x * (g === HVY.g ? 1.5 : 1)); b.material.opacity = (i && md !== 'wake' ? 0.45 : 0.85) * (1 - q.h / 200); } });
  const sc = sunL.shadow.camera, sr = (hv ? 52 : 40) * Math.max(1, craft.scale.x); if (Math.abs(sc.right - sr) > 1) { sc.left = sc.bottom = -sr; sc.right = sc.top = sr; sc.updateProjectionMatrix(); } sunL.target.position.copy(A.position); sunL.position.copy(SUN).multiplyScalar(400).add(sunL.target.position);
  FANS.forEach((f, i) => { f.target = 0.25 + 1.5 * s.eng[i ? 1 : 0]; });
  const kt = z => z.h > 3 ? fmt(Math.round(z.h / FT / 5) * 5) + ' ft' : Math.round(z.v) + ' kt';
  setLabel(nameLb, md === 'line' ? (hv ? 'A350-900' : 'A321neo') : md === 'wake' ? `A321neo <small>${S.t < S.w.sep ? 'waiting at ' + S.w.pos : kt(s)}</small>` : md === 'offer' && !TR.done ? 'Your aircraft' : `From ${RUN.a.q.pos} <small>${kt(s)}</small>`);
  if (o) setLabel(ghostLb, md === 'line' ? 'Tight turn' : S.cmp === 'right' ? `Right numbers <small>${kt(o)}</small>` : `From A <small>${kt(o)}</small>`); setLabel(hvLb, 'A350-900 <small>HEAVY</small>');
  LG.visible = lineOn(); DIM.visible = lineOn(); WG.visible = md === 'wake'; WPATH.visible = md === 'wake' && S.view !== 'cockpit'; OV.visible = S.view !== 'cockpit' && md !== 'wake' && md !== 'line'; markL.visible = laneOn() && S.view !== 'sign';
  if (md === 'line') showTracks(Math.round(S.t / 0.05), true);
  if (md === 'wake') { placeWake(S.t); const t0 = S.t - hvTime(IS.HV.x + 450); wkP.on = t0 > 4; wkP.set(IS.HV.x + 450, Math.max(IS.wakeH(IS.HV.x + 450, Math.max(0, t0)), 8) + 9, 20); setLabel(wkLb, `Wake <small>${mmss(Math.max(0, S.t - HVT))} old, ${Math.round(IS.wakeK(Math.max(0, S.t - HVT)) * 100)} %</small>`, '#ff2f4e'); }
  placeStrips(); placeFx(s);
}
function spinFans(dt) { for (const f of FANS) { f.w = lerp(f.w, f.target, clamp(dt * 1.5, 0, 1)); f.a += f.w * TAU * dt; f.set(f.a); } }
