// Läufe rechnen und abspielen: Ausfahren (LG), Vorbeiflug, Landung (AG.land), Stillstand und die Übung von Hand (AG.step im Takt der Uhr).
let RUN = null, cur = null; const JOBS = {}, job = (k, f) => JOBS[k] || (JOBS[k] = f());
const landRun = c => job(JSON.stringify(AG.full(c)), () => AG.land(c));
const LV = { s: null, acc: 0, hv: 1, off: 0, n: 0, ok: 0, done: false, c: null, seen: '' };
const PASST = 26;
function recompute() {
  const sc = S.scene;
  if (sc === 'gear') { const m = LG.MODE[S.mode]; RUN = { T: m.T, ev: [], td: [], e: () => null, evg: LG.events(S.fault, S.mode) }; }
  else if (sc === 'pass') RUN = { T: PASST, ev: [], td: [], e: () => null };
  else if (sc === 'live') { if (!LV.s) newLive(); }
  else RUN = landRun(cfg());
  if (RUN.tr && sc !== 'live') { buildAll(RUN); } S.t = clamp(S.t, 0, RUN.T);
}
const trMarks = R => { const L = AG.GEAR[R.c.gear]; return { tr: R.tr.map(o => Object.assign({}, o, { cL: L.l ? o.cL : 0, cR: L.r ? o.cR : 0 })), td: R.td, ev: [] }; };
function buildAll(R) { buildMarks(trMarks(R)); buildScratch(R); buildSkew(R); }
const startT = () => S.scene === 'land' && RUN.td[0] ? Math.max(0, RUN.td[0].t - 5) : 0;

/* ---------- Übung: eine zufällige Störung, der Regler hält Flügel oder Nase, ein Knopf schaltet die Triebwerke ab ---------- */
function newLive(g) {
  const L = ['left', 'right', 'nose']; let k = g || L[Math.floor(Math.random() * 3)]; if (!g && k === LV.last && Math.random() < 0.7) k = L[(L.indexOf(k) + 1) % 3]; LV.last = k;
  const c = AG.full({ gear: k, off: 'hand', hold: 'live', fuel: 2 + Math.round(Math.random() * 6), wind: 0 }); S.gear = k; LV.c = c; LV.s = AG.start(c); LV.s.hv = 1; LV.hv = 1; LV.off = 0; LV.acc = 0; LV.done = false; LV.j = null;
  // Anflug abkürzen: Beginn 7 s vor dem Aufsetzen
  while (LV.s.t < LV.s.T - 7) AG.step(LV.s, AG.pilot(LV.s), 1 / 400);
  const tr = [AG.snap(LV.s)]; RUN = { tr, ev: LV.s.ev, td: LV.s.td, e: q => LV.s.ev.find(x => x.k === q), T: 1e9, c, stop: 1900, live: true }; LV.nb = 0; S.t = LV.s.t; buildAll(RUN); setHold(100);
}
function stepLive(dt) {
  const s = LV.s; if (LV.done) return; LV.acc += dt; let n = 0; while (LV.acc > 1 / 400 && n++ < 160) { LV.acc -= 1 / 400; s.hv = LV.hv; const i = AG.pilot(s); if (LV.off) i.offL = i.offR = 1; AG.step(s, i, 1 / 400); LV.k = (LV.k || 0) + 1; if (LV.k % 20 === 0) RUN.tr.push(AG.snap(s)); if (s.u < 0.05 && s.td.length) { finishLive(); break; } }
  S.t = s.t; if (s.t - LV.nb > 0.25) { LV.nb = s.t; buildAll(RUN); }
}
function finishLive() { const s = LV.s; if (!s.ev.some(e => e.k === 'stop')) s.ev.push({ k: 'stop', t: s.t, x: s.x, kt: 0 }); for (let i = 0; i < 1200; i++) { AG.step(s, AG.pilot(s), 1 / 400); } RUN.tr.push(AG.snap(s)); const R = AG.pack(s, RUN.tr); LV.R = R; LV.j = liveJudge(R); LV.done = true; LV.n++; if (LV.j[0] === 'ok') LV.ok++; S.t = s.t; buildAll(RUN); syncUi(); }
function liveJudge(R) {
  const nose = R.c.gear === 'nose', off = R.e('offB'), td = R.td[0]; if (off && td && td.t - off.t > 4) return ['warn', 'Engines off too early', 'Keep them until just before the metal touches. They feed the hydraulics.'];
  const j = AG.judge(R); if (j[0] === 'ok' && R.vm > (nose ? 100 : 122)) return ['warn', 'Lowered too early', `Metal contact at ${Math.round(R.vm)} kt. Hold it up longer, the speed falls by itself.`]; return j;
}
function liveOff() { if (S.scene !== 'live' || LV.done || LV.off) return; LV.off = 1; syncUi(); }

/* ---------- Alles hinstellen ---------- */
const IDLE = { x: 0, z: 0, h: 0, psi: 0, th: 0, ph: 0, gs: 0, cL: 0, cR: 0, cN: 0, el: 0, sx: 0, dr: 0, spo: 0, rev: 0, nL: 0.5, nR: 0.5, onL: 1, onR: 1, fire: 0, met: 0, metal: 0, alt: 900, air: 1 };
for (const k of AG.KS) IDLE['N' + k] = 0;
function placeAll(dt) {
  const t = S.t, sc = S.scene, R = RUN; let use = null; const land = sc === 'land' || sc === 'rest' || sc === 'live';
  if (land) {
    cur = sc === 'rest' ? Object.assign({}, R.tr[R.tr.length - 1]) : sc === 'live' ? (LV.done ? R.tr[R.tr.length - 1] : AG.snap(LV.s)) : LW.at(R.tr, t); if (sc === 'rest') cur.fire = S.evac === 'fire' ? 1 : 0;
    const o = cur; putAc(o.x, o.h, o.z, o.psi, o.th, o.ph); poseAc(Object.assign({}, landLegs(S.gear), { cL: o.cL, cR: o.cR, cN: o.cN, spo: o.spo, sx: o.gs > 2 ? o.sx : 0, el: o.gs > 2 ? o.el : 0, dr2: o.gs > 2 ? o.dr : 0 })); setRev(o.air ? 0 : o.rev);
    if (sc === 'rest') use = slideUse(o);
  } else {
    const p = sc === 'pass', st = p ? { l: S.lock ? 1 : 0.985, r: 1, n: 1, dl: 0, dr: 0, dn: 0, tri: { l: S.lock ? ['g', 'g'] : ['r', 'r'], n: ['g', 'g'], r: ['g', 'g'] } } : LG.at(S.fault, S.mode, t); cur = Object.assign({}, IDLE, { g: st });
    if (p) { cur.x = PX0 + PV * t; cur.h = 34; cur.th = 4.2 * DEG; cur.gs = PV / KT; cur.alt = 34; } else { cur.x = 1400 + 72 * t; cur.z = -3400; cur.h = 1150; cur.th = 3.4 * DEG; cur.gs = 140; cur.psi = 0; }
    putAc(cur.x, cur.h, cur.z, cur.psi, cur.th, 0); poseAc(Object.assign({ conf: p ? 4 : 3, cL: 0, cR: 0, cN: 0 }, st)); setRev(0);
  }
  craft.updateMatrixWorld(true); body.visible = S.view !== 'pilot'; openDoors(use); placeSlides(cur, use); FILL.intensity = sc === 'gear' ? 1.15 : 0;
  const o = cur; FANS.forEach((f, i) => { const on = i === 0 === !!(A321.fans[0].left) ? o.nL : o.nR; f.target = 1.7 * on; });
  const wz = land ? -(S.scene === 'live' ? 0 : S.wind) * 15 * KT * (AG.side(S.gear) || 1) : 0; windsock(land && !wz ? -2 : 0, wz); streaks(_pt.set(o.x, o.h + 3, o.z).clone(), 0, wz, S.play ? dt * S.rate : 0, land && !!wz && /^(front|chase|side|top)$/.test(S.view), false);
  HT.visible = OV.visible = windA.visible = false; for (const a of Object.values(AW)) a.visible = false; gaps(false); effects(null, 0);
  if (wz && o.gs > 3 && /^(front|chase|side|top)$/.test(S.view)) { windA.set(V(o.x + 20, 3, o.z - Math.sign(wz) * 34), 0, Math.sign(wz) * 20); }
  MARK.visible = SCR.visible = SKM.visible = land; MARK.material.uniforms.uT.value = SCR.material.uniforms.uT.value = SKM.material.uniforms.uT.value = sc === 'rest' ? 1e9 : t;
  const show = land && !/^(pilot|map)$/.test(S.view); sparks(o, t, show && sc !== 'rest'); placeFx(o, land && sc !== 'rest' ? R : sc === 'rest' ? { c: R.c, td: [] } : null, t, show || sc === 'rest'); placeTrucks(o, R, t, sc === 'rest' ? 2 : land ? 1 : 0);
  const f = sunL.target.position; f.copy(craft.position); sunL.position.copy(SUN).multiplyScalar(400).add(f); blob.visible = land && o.h < 60 && body.visible; blob.position.set(o.x + 3, 0.12, o.z); blob.rotation.z = -o.psi; blob.scale.setScalar(1 + Math.max(0, o.h) / 90); blob.material.opacity = 0.85 * (1 - Math.max(0, o.h) / 60);
  LPT = null; if (land && sc !== 'rest') { const M = metalOf(o).filter(q => q[0] !== 'flap'); if (M.length && o.gs > 2) LPT = M.find(q => q[0] === 'noseB') || M[0]; }
}
let LPT = null; const PV = 72, PX0 = 1640 - PV * 13;
// Welche Türen: ohne Brand die Rutschen mit gutem Winkel, bei Brand nichts auf der brennenden Seite
const fireSide = () => S.gear === 'right' ? 1 : -1;
function slideUse(o) { if (S.evac === 'ok') return null; return (d, sd) => { const a = slideAng(sillAt(d, sd, o)); return !(S.evac === 'fire' && sd === fireSide() && d.n !== 1 && d.n !== 4) && !(S.evac === 'fire' && sd === fireSide() && d.n === 4) && a < 52 && a > 4; }; }
