// Läufe rechnen und abspielen: Start der 747-8 (FY.fly747), Start des A321neo (FY.flyA), Flug auf der Karte und die Übung von Hand.
let RUN = null, cur = null, MAP = null; const JOBS = {}, job = (k, f) => JOBS[k] || (JOBS[k] = f());
const run7 = c => job('7' + JSON.stringify(c), () => FY.fly747(c)), runA = c => job('A' + JSON.stringify(c), () => FY.flyA(c));
const MID = new T.Object3D(), pathH = (down, x) => FY.hAtX(runA({ m: S.m3, down, fail: S.fail }), x);   // Mitte zwischen beiden Wegen, ihr folgt die Ansicht «Both paths»
const LV = { s: null, acc: 0, hv: 0.08, n: 0, ok: 0, done: false, j: null };
const MAPT = 26, NOEV = { ev: [], e: () => null };
function recompute() {
  const sc = S.scene;
  if (sc === 'to') RUN = run7(cfg7()); else if (sc === 'gd') { RUN = runA({ m: S.m3, down: S.down, fail: S.fail }); buildPaths(runA({ m: S.m3, down: 0, fail: S.fail }), runA({ m: S.m3, down: 1, fail: S.fail })); mkGhost(); }
  else if (sc === 'map') { MAP = mapRun(); if (S.out) MAP.xf = failAt(MAP.R, MAP.tp); RUN = Object.assign({ T: MAPT, tr: null }, NOEV); MAP.end = S.show === 'story' ? FY.story().dry : MAP.R.nm; }
  else if (sc === 'prep') RUN = Object.assign({ T: 1e9, tr: null }, NOEV); else if (!LV.s) newLive();
  S.t = clamp(S.t, 0, RUN.T);
}
const startT = () => S.scene === 'gd' ? Math.max(0, (RUN.e('fail') || RUN.e('vr')).t - 5) : 0;
const mapD = t => MAP.end * clamp(t / (MAPT - 2), 0, 1);

/* ---------- Übung: der Regler ist der Schubhebel des Aussentriebwerks gegenüber dem toten ---------- */
function newLive(d) {
  let k = d || (Math.random() < 0.5 ? 1 : 4); if (!d && k === LV.last && Math.random() < 0.6) k = 5 - k; LV.last = k; const c = { m: [250, 260, 280, 300][Math.floor(Math.random() * 4)], dead: k, tech: 'book', wind: Math.floor(Math.random() * 3) * 5, off: 0, f2: 0 };
  LV.s = FY.new747(c); LV.s.hand = 0; LV.c = c; LV.acc = 0; LV.hv = 0; LV.done = false; LV.j = null; LV.k = 0; RUN = { tr: [FY.snap7(LV.s)], ev: LV.s.ev, e: q => LV.s.ev.find(x => x.k === q), T: 1e9, c, live: true }; S.dead = k; S.t = 0; setHold(0);
}
function stepLive(dt) {
  const s = LV.s; if (LV.done) return; LV.acc += dt; let n = 0; while (LV.acc > 0.01 && n++ < 60) { LV.acc -= 0.01; s.hand = LV.hv; FY.step747(s, 0.01); if (++LV.k % 10 === 0) RUN.tr.push(FY.snap7(s)); if (s.done || s.t > 100 || (s.ph === 'air' && s.t > s.tl + 9)) { finishLive(); break; } } S.t = s.t;
}
function finishLive() { const s = LV.s; RUN.tr.push(FY.snap7(s)); LV.j = liveJudge(s); LV.done = true; LV.n++; if (LV.j[0] === 'ok') LV.ok++; syncUi(); }
// Vergleich mit der Vorgabe: Strecke bis zum Abheben bei gleicher Masse
function liveJudge(s) {
  const e = k => s.ev.find(x => x.k === k), lo = e('lo'), ref = run7({ m: s.c.m, tech: 'book', dead: 1, off: 0, wind: 0, f2: 0 }).e('lo').x;
  if (e('off')) return ['bad', 'Off the runway', 'The lever moved ahead of the speed. Rudder and nose wheels could not hold the push.']; if (e('abort')) return ['bad', 'Take-off stopped', `The aircraft swung ${Math.round(s.zx)} m. Move the lever more slowly.`];
  if (!lo) return ['bad', 'No take-off', 'Without the fourth lever there is too little thrust in time.']; if (lo.x > FY.B.L) return ['bad', 'Runway too short', 'The lever came far too late.'];
  if (s.zx > 4) return ['warn', 'Airborne, but it swung', `${s.zx.toFixed(1)} m from the centre line. Keep a margin on the rudder bar.`]; if (lo.x > ref + 130) return ['warn', 'Safe, but long', `${r10(lo.x - ref)} m more runway than planned. Use the rudder margin earlier.`];
  return ['ok', 'Well done', `Only ${s.zx.toFixed(1)} m from the centre line, airborne after ${r10(lo.x)} m.`];
}

/* ---------- Alles hinstellen ---------- */
const IDLE7 = { x: 620, z: 0, h: 0, u: 0, psi: 0, th: 0, dr: 0, st: 0, n4: 0, n: 0, need: 0, can: 0, gear: 1, grad: 0, w: 0, N: [0, 0, 0, 0], ph: 'roll', t: 0 };
const eng7 = () => S.scene === 'prep' && S.what === 'eng', isLive = () => S.scene === 'live', dead = () => isLive() ? LV.c.dead : S.dead, off_ = () => isLive() ? 0 : S.off;
function placeAll(dt) {
  const sc = S.scene, t = S.t; if (sc === 'map') { placeMap(t); return; }
  stageJets(''); const a = jet3(), j = !a; craft.visible = a; jumbo.visible = j; GHOST.visible = sc === 'gd' && S.down === 1 && t > (RUN.e('lo') || { t: 0 }).t + 5; PTH.visible = PSTM.visible = sc === 'gd'; PINS.visible = sc === 'prep' && a;
  if (a) {
    cur = sc === 'gd' ? FY.at(RUN.tr, t) : { x: 620, z: 0, h: 0, u: 0, th: 0, psi: 0, gear: 1, e2: 0, n: 0, grad: 0 }; const o = cur, air = clamp(o.h / 1.2, 0, 1), sq = lerp(0.2, 0, air); putAc(o.x, o.h, o.z, 0, o.th, 0); setAc(Object.assign({}, AC0, { gear: o.gear, cL: sq, cR: sq, cN: lerp(0.15, 0, clamp(o.th / 0.05, 0, 1)), dr: (1 - o.e2) * (o.u > 20 ? 0.45 : 0) * (o.n ? 1 : 0), sy: o.th > 0.01 && o.h < 3 ? 0.5 : 0 })); craft.updateMatrixWorld(true);
    FANS.forEach((f, i) => { f.target = 1.7 * o.n * ((i === 0) === !!A321.fans[0].left ? o.e2 : 1); });
    MID.position.set(o.x, (pathH(0, o.x) + pathH(1, o.x)) / 2, 0);
    if (GHOST.visible) { const g = FY.at(runA({ m: S.m3, down: 0, fail: S.fail }).tr, t); GHOST.position.set(g.x, g.h, 0); GHOST.rotation.set(0, 0, g.th); }
  } else {
    cur = sc === 'to' ? FY.at(RUN.tr, t) : sc === 'live' ? Object.assign({}, LV.s, { h: LV.s.h }) : IDLE7; const o = cur, D = dead(); jumbo.position.set(o.x, o.h, o.z); jumbo.rotation.set(0, -o.psi, o.th); const V0 = o.u || 0; pose7({ gear: o.gear, dr: o.dr || 0, el: V0 > 5 ? (o.h < 2 && o.th < 0.005 && V0 < 100 * KT ? -8 : o.th > 0.005 && o.h < 4 ? 12 : 0) : 0 }); jumbo.updateMatrixWorld(true);
    J7.forEach((e, i) => { const d = i + 1 === D, bare = d && off_(); e.bl.forEach(m => { m.visible = !bare; }); e.to = bare ? 0 : d ? (eng7() ? 1.6 : V0 * 0.05) : sc === 'prep' ? 0 : 2 + 13 * (o.N ? o.N[i] : 0); });
    const N = o.N || [0, 0, 0, 0], show = sc !== 'prep' && S.view !== 'pilot'; THR.forEach((p, i) => { const e = J7[i]; if (!e) return; if (!show) { p.visible = false; return; } p.set(i + 1 === D ? 0 : N[i] * 26, e.x + 5.2, e.y, e.z, i === 4 - D ? '#ff9f1c' : '#22c55e'); });
    const e = J7[D - 1]; if (e) { const l = eng7() ? (S.off ? 2.6 : 5.4) : show ? FY.dragDead(V0, off_()) / 5200 : 0; DRG.set(-l, e.x - (eng7() ? 5 : 6), e.y, e.z); if (!eng7() && l < 0.8) DRG.visible = false; }
    const gd = show && o.h < 1 && V0 > 4 && /^(top|front|chase)$/.test(S.view), mx = 1.25 / 11.5e6, nd = (o.need || 0) * mx; ARCE.set(gd ? -nd : 0, 33, 17); ARCR.set(gd ? clamp(o.need * (o.ph === 'roll' ? 1 : 0.55), -o.can * 1.4 - 1.5e6, o.can * 1.4 + 1.5e6) * mx : 0, 27, 17);
  }
  { const N = cur.N || [0, 0, 0, 0], v = S.view !== 'pilot' && sc !== 'prep'; J7.forEach((e, i) => PL7[i].set(v && j ? N[i] : 0, e.x - 5.2, e.y - 0.1, e.z)); FANS.forEach((f, i) => { const z = (A321.fans[i].left ? -1 : 1) * DIM.eng.z; PL3[i].set(v && a ? (cur.n || 0) * (A321.fans[i].left === A321.fans[0].left ? cur.e2 : 1) : 0, DIM.eng.x - 4.6, DIM.eng.y, z); }); }
  HOLE.value.set(cur.x + (j ? 2 : 4), cur.h + 4, cur.z || 0); HOLEG.value.copy(GHOST.visible ? GHOST.position : HOLE.value);
  FILL.intensity = sc === 'prep' && a && S.view !== 'whole' ? (isDark() ? 0.5 : 0.7) : 0; if (FILL.intensity) { FILL.position.copy(camera.position); FILL.target.position.set(620, 1.2, 0); FILL.target.updateMatrixWorld(); } waveFlags(performance.now() / 1000); const trk = sc === 'to' || sc === 'live'; TRK.visible = TR0.visible = trk; if (trk) drawTrack(RUN.tr, t);
  const wk = sc === 'to' ? S.wind : sc === 'live' ? LV.c.wind : 0, wz = wk * KT * (dead() === 4 ? -1 : 1), o = cur; windsock(0, wz); streaks(_pt.set(o.x, o.h + 3, o.z).clone(), 0, wz, S.play ? dt * S.rate : 0, !!wk && S.view !== 'pilot', false); STRK.visible = STRK.visible && !!wk; windA.visible = false; if (wk && o.h < 3 && S.view !== 'pilot') windA.set(V(o.x + 12, 0.5, o.z - Math.sign(wz) * 66), 0, Math.sign(wz) * 24);
  const f = sunL.target.position; f.set(o.x, o.h, o.z); sunL.position.copy(SUN).multiplyScalar(400).add(f); const h = Math.max(0, o.h); blob.visible = h < 60; blob.position.set(o.x + 3, 0.12, o.z); blob.rotation.z = -(o.psi || 0); blob.scale.setScalar((j ? 1.75 : 1) + h / 90); blob.material.opacity = 0.85 * (1 - h / 60);
}
function placeMap(t) {
  const M = MAP, st = S.show === 'story'; stageJets(st ? 's' : M.ac === 'b3' || M.ac === 'b4' ? 'b' : 'a'); buildMap(M); buildRings(); drawInk(M.R); const d = mapD(t), fl = flAt(M, d), p = mapPt(M.R, d, fl, 0.15), q = FY.ptAt(M.R, d); cur = { map: 1, d, fl, x: 0, h: 0, z: 0, u: 0, low: hitAt(M, d), dry: st && d >= M.end - 0.5 };
  MJET.scale.setScalar(S.view === 'alps' ? 0.5 : S.view === 'over' ? 1.25 : 1); MJET.position.copy(p); MJET.rotation.set(0, q.dir, 0); MJET.visible = S.show !== 'range'; MSHD.visible = MJET.visible; MSHD.scale.setScalar(MJET.scale.x); MSHD.rotation.y = q.dir; MSHD.position.set(p.x + p.y * 0.45, yFt(FY.top(p.x * UK, -p.z * UK)) * 0.35 + 0.06, p.z + p.y * 0.4); if (!st && A321 && M.ac !== 'b3') A321.pose({ gear: M.ac === 'down' ? 1 : 0, conf: 0 }); if (B7 && M.ac === 'b3') { pose7({ gear: 0, dr: 0 }); J7.forEach((e, i) => { e.bl.forEach(m => { m.visible = true; }); e.to = i ? 9 : 2; }); }
  const L = mapAps(); for (const k in APD) APD[k].m.visible = APD[k].r.visible = L.includes(k);
}
