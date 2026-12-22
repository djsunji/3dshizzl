// Ablauf: aus Bedingungen und Schub wird der Startplan, daraus die beiden Flüge; dann Flugzeuge, Streifen, Säulen und Marken an die Stelle zur Zeit S.t.
const RUN = { a: null, b: null, T: 60 }, cur = { a: null, b: null };
let calcK = '';
const calcs = new Map();
function planOf(c) { const k = JSON.stringify(c); let r = calcs.get(k); if (!r) { r = RT.plan(c); if (calcs.size > 60) calcs.clear(); calcs.set(k, r); } return r; }
function recompute() {
  const c = S.c; P0 = planOf(c); const Tt = setT(); PL = Tt === P0.T ? P0 : RT.plan(c, Tt); LM0 = RT.limits(c, Tt);
  const wrong = S.sc === 'wrong';
  RUN.a = RT.flight(c, { Tt, fail: S.sc === 'go' ? 'go' : S.sc === 'stop' ? 'stop' : 'none', v1: PL.v1, fr: wrong ? S.fr : 1, togaV: S.tg || 0 });
  RUN.b = S.cmp === 'off' ? null : S.cmp === 'calc' ? RT.flight(c, { Tt, Ta: Tt, fail: S.sc === 'go' ? 'go' : S.sc === 'stop' ? 'stop' : 'none', v1: PL.v1 }) : (Tt > c.oat || wrong || c.der) ? RT.flight(Object.assign({}, c, { der: 0 }), { Tt: c.oat, sp: wrong ? undefined : PL.sp, fail: 'none', v1: PL.v1 }) : null;
  RUN.T = RUN.a.T; S.t = clamp(S.t, 0, RUN.T);
  setLanes(); setMast(); setPaths(); setBars(); buildMarks(); setSurface(); changed();
}
const RSF = { map: RM.rwy.map, color: RM.rwy.color.clone(), r: RM.rwy.roughness };
function setSurface() {
  const k = S.c.sfc, m = RM.rwy; if (m.userData.k === k) return; m.userData.k = k;
  m.map = k === 'snow' ? null : RSF.map; m.color.copy(k === 'snow' ? new T.Color(0xcfd8e2) : RSF.color); if (k === 'wet') m.color.multiplyScalar(0.55); m.roughness = k === 'wet' ? 0.16 : k === 'snow' ? 0.95 : RSF.r; m.envMapIntensity = k === 'wet' ? 1.3 : 0.45; m.needsUpdate = true;
}
/* Marken: Tore quer zur Piste beim Drehen, Abheben und in 35 ft; die Flugwege als Linien */
const EN = { v1: 'V1', vr: 'VR', lof: 'Lift-off', scr: '35 ft', fail: 'Engine fails', stopped: 'Stopped', toga: 'TOGA set' };
function buildMarks() {
  for (const m of MARKS) m.on = false; const L = [], P = []; let i = 0;
  for (const k of ['b', 'a']) {
    const R = RUN[k]; if (!R) continue; const col = C[k], want = k === 'a' ? (S.sc === 'stop' ? ['fail', 'stopped'] : S.sc === 'go' ? ['fail', 'lof', 'scr'] : ['toga', 'v1', 'lof', 'scr']) : S.sc === 'stop' ? ['stopped'] : ['lof'];
    for (const e of R.ev) { if (!want.includes(e.k) || i >= MARKS.length || e.x > 5200) continue; const h = Math.max(e.h, e.k === 'v1' ? 9 : 14), w = RW.H + 6, m = MARKS[i++]; m.on = true; m.p.set(e.x, h + 2, -w); m.k = e.k;
      L.push({ p: [V(e.x, 0.3, -w), V(e.x, h, -w)], c: col }, { p: [V(e.x, 0.3, w), V(e.x, h, w)], c: col }, { p: [V(e.x, h, -w), V(e.x, h, w)], c: col, a: 0.55 });
      setLabel(m.o, `${EN[e.k]}${/lof|scr|stopped/.test(e.k) ? ` <small>${fmt(Math.round((e.x - RT.startX(S.c)) / 10) * 10)} m</small>` : ''}`, undefined, 'lbl v ' + (k === 'a' ? 'pk' : 'bl')); }
    const p = []; let q = null; for (const o of R.tr) { if (o.h <= 0) { q = o; continue; } if (!p.length && q) p.push(V(q.x, 0.4, 0)); if (p.length && o.x - p[p.length - 1].x < 60) continue; p.push(V(o.x, o.h, zOf(o.x))); } if (p.length > 1) P.push({ p, c: col, a: k === 'a' ? 0.9 : 0.55 });
  }
  if (!L.length) L.push({ p: [V(0, -50, 0), V(1, -50, 0)], c: C.a }); if (!P.length) P.push({ p: [V(0, -50, 0), V(1, -50, 0)], c: C.a });
  tubeGeo(L, markL.geometry); tubeGeo(P, pathL.geometry);
}
const zOf = x => lerp(0, HILL.z, smooth(x, 3000, 5200));   // der Weg führt leicht rechts über den Mast

/* ---------- Flugzeuge an die Stelle ---------- */
const nameLb = label('ac own', () => craft.position.clone().add(V(0, 15 * craft.scale.x, 0)), () => /^(over|side|end|mast)$/.test(S.view), 0), ghostLb = label('ac two', () => ghost.position.clone().add(V(0, 15 * ghost.scale.x, 0)), () => ghost.visible && /^(over|side|end|mast|chase)$/.test(S.view), 1);
const confOf = (s, c) => RT.FLAP[c.flap].idx;
function poseAt(g, s, k) {
  g.scale.setScalar(k || 1); const dz = (zOf(s.x + 30) - zOf(s.x - 30)) / 60; g.position.set(s.x, s.h, zOf(s.x)); g.rotation.set(0, -Math.atan(dz), s.th * DEG);
}
function bigK(p) { if (S.view !== 'over') return 1; const d = camera.position.distanceTo(p), px = phone() ? 40 : 50; return clamp(px * PX.k * d / 44.5, 1, 3.4); }   // Übersicht: höchstens 3,4-fach vergrössert
const _mo = new T.Matrix4();
function placeCraft() {
  const s = cur.a = RT.at(RUN.a.tr, S.t), o = cur.b = RUN.b ? RT.at(RUN.b.tr, S.t) : null;
  _mo.set(1, 0, 0, s.x, 0, 1, 0, s.h, 0, 0, 1, zOf(s.x), 0, 0, 0, 1); poseAt(craft, s, bigK(V(s.x, s.h, 0)));
  const yaw = S.sc === 'go' && s.h > 0 ? 0.35 : 0; setCfg(s.gear, confOf(s, S.c), s.brk > 0.2 ? 1 : 0, yaw);
  const near = o ? Math.hypot(o.x - s.x, o.h - s.h) : 0; ghost.visible = !!o && near > 34 * craft.scale.x && S.view !== 'cockpit' && S.view !== 'engine' && S.view !== 'limits';
  if (o) { poseAt(ghost, o, bigK(V(o.x, o.h, 0))); if (ghost.up) { const dn = o.gear > 0.4; ghost.dn.visible = dn; ghost.up.visible = !dn; } }
  [[s, craft, true], [o, ghost, ghost.visible]].forEach(([q, g, v], i) => { const b = blobs[i]; b.visible = v && !!q && q.h < 200 && S.view !== 'engine'; if (b.visible) { b.position.set(q.x + 5, 0.3, g.position.z); b.scale.setScalar(g.scale.x); b.material.opacity = (i ? 0.45 : 0.85) * (1 - q.h / 200); } });
  const bars = S.view === 'limits', sc = sunL.shadow.camera, sr = bars ? 170 : 40 * Math.max(1, craft.scale.x); if (Math.abs(sc.right - sr) > 1) { sc.left = sc.bottom = -sr; sc.right = sc.top = sr; sc.updateProjectionMatrix(); }
  if (bars) sunL.target.position.set(BAR.x0 + BAR.step * 3, 20, BAR.z); else sunL.target.position.copy(craft.position); sunL.position.copy(SUN).multiplyScalar(400).add(sunL.target.position);
  FANS.forEach((f, i) => { f.target = 0.25 + 1.5 * s.eng[i ? 1 : 0]; });
  const nm = isFlex() ? `Flex ${Math.round(PL.T)}°` : S.c.der ? `Derate ${S.c.der} %` : 'Full thrust';
  setLabel(nameLb, `${S.sc === 'wrong' ? 'Wrong entry' : nm} <small>${s.h > 3 ? fmt(Math.round(s.h / FT / 10) * 10) + ' ft' : Math.round(s.v) + ' kt'}</small>`); if (o) setLabel(ghostLb, S.cmp === 'calc' ? `As calculated <small>air at ${Math.round(PL.T)} °C</small>` : 'Full thrust');
  OV.visible = S.view !== 'engine' && S.view !== 'cockpit'; for (const k in LANE) { const l = LANE[k], v = laneOn(), wd = S.view === 'over' ? 2.3 : 1, z = wd > 1 ? 52 + (l.z - 47) * 2.1 : l.z; for (const m of [l.av, l.nd, l.ov]) { m.scale.z = 7 * wd; m.position.z = z; } l.zz = z; l.av.visible = l.nd.visible = v; l.ov.visible = v && l.bad; } markL.visible = pathL.visible = /^(over|side|end|mast)$/.test(S.view); obL.visible = /^(mast|over)$/.test(S.view);
  BG.visible = S.view === 'limits' || S.view === 'over' && S.bars && !S.quiz;
}
function spinFans(dt) { for (const f of FANS) { f.w = lerp(f.w, f.target, clamp(dt * 1.5, 0, 1)); f.a += f.w * TAU * dt; f.set(f.a); } }
