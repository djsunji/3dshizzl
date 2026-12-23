// Ganzen Flug und Landung abspielen und alles an seinen Platz im Bild stellen.
let RUN = null, LAN = null, cur = null; const JOBS = {};
const landCfg = () => ({ W: S.lw, sink: S.sink, flap: S.flap, brk: S.brk, wet: !!S.wet, rev: !!S.rev });
function recompute() {
  if (S.scene === 'flight') { const c = { tow: S.tow, plan: S.plan }, k = JSON.stringify(c); RUN = JOBS[k] || (JOBS[k] = JM.flight(c)); S.t = clamp(S.t, 0, RUN.T); buildPath(RUN); }
  if (S.scene === 'land') { const c = landCfg(), k = JSON.stringify(c); LAN = JOBS[k] || (JOBS[k] = JM.land(c)); S.t = clamp(S.t, 0, LAN.T); }
}
const tMax = () => S.scene === 'flight' ? RUN.T : S.scene === 'land' ? LAN.T : S.scene === 'fall' ? (JM.fallTime(S.h * FT) * 1.04 + 1) * 60 : 1;
function startT() {
  if (S.scene === 'flight') { const e = { fault: RUN.e('fault'), on: RUN.e('on') || RUN.e('hold') || RUN.e('app'), mid: RUN.e('on') || RUN.e('hold') || RUN.e('app'), mlw: RUN.e('mlw') || RUN.e('app'), app: RUN.e('app'), td: RUN.e('td') }[S.at]; if (S.at === 'mid' && e.k !== 'app') return lerp(e.t, RUN.done, 0.4); return e ? Math.max(0, e.t - ({ td: 14, on: 5, fault: 6, mlw: 8 }[S.at] || 0)) : 0; }
  if (S.scene === 'land') { const td = LAN.td.t, st = LAN.stop ? LAN.stop.t : LAN.T; return S.lat === 'td' ? td - 4 : S.lat === 'roll' ? td + 3 : S.lat === 'stop' ? st - 6 : 0; }
  return 0;
}
// Zeitraffer von selbst: am Boden langsam, in der Warterunde schnell, damit der ganze Flug rund zwei Minuten dauert
function autoRate(t) {
  if (S.scene === 'land') return 1; if (S.scene === 'fall') return t < 66 ? 9 : Math.max(20, tMax() / 26);
  const R = RUN, off = R.e('off').t, td = R.e('td').t, fl = R.e('fault').t, on = R.e('on') || R.e('hold'), end = R.done, near = (e, a, b) => e && t > e - a && t < e + b;
  if (t < off - 8) return 5; if (t < off + 14) return 1.5; if (near(fl, 4, 8)) return 3; if (t > td - 22) return t > td + 14 ? 3 : 1.2; if (on && near(on.t, 3, 14)) return 3; if (near(end, 4, 8)) return 3; if (on && end && t > on.t && t < end) return S.plan === 'burn' ? Math.max(60, (end - on.t) / 34) : 48; return t > td - 90 ? 6 : 20;
}
const rateNow = () => S.rate || autoRate(S.t);

/* ---------- System-, Staffelungs- und Steigszene: Ort des Flugzeugs ---------- */
let sysS = 0, clS = 0;
function racePos(s) { const H = JM.HOLD, L = 15000, A = Math.PI * H.R, per = 2 * (L + A); s = ((s % per) + per) % per; let p = { x: H.ax, z: H.az, psi: H.psi }, ph = 0; for (const [l, turn] of [[L, 0], [A, 1], [L, 0], [A, 1]]) { if (s <= l) { p = JM.move(p, s, turn, H.R); if (turn) ph = Math.min(1, s / 700, (l - s) / 700); break; } p = JM.move(p, l, turn, H.R); s -= l; } const psi = Math.atan2(Math.sin(p.psi), Math.cos(p.psi)); return { x: p.x, z: p.z, psi, ph: ph * 25 * DEG }; }
let lastPsi = 0;
function placeAll(dt) {
  const sc = S.scene; let ql = 0, qr = 0, gam = 0, L = null, t0 = 0, tS = 1; dt = dt || 0; ghost(sc === 'sys');
  if (sc === 'flight') { cur = JM.at(RUN.tr, S.t); ql = qr = cur.jet || 0; L = RUN.LD; t0 = RUN.T - RUN.LD.T; gam = Math.max(0, cur.th - cur.vs * JM.FPM / Math.max(60, cur.kt * KT)); if (S.view === 'over') tS = clamp(15 * PX.k * camera.position.distanceTo(craft.position) / 20, 1, 60); cur.el = 0; }
  else if (sc === 'land') { cur = JM.at(LAN.tr, S.t); L = LAN; }
  else if (sc === 'sys') { sysStep(dt); sysS += dt * 144; const p = racePos(sysS), n = nozOpen(), on = SM.q.q > 0.01 ? 1 : 0; cur = Object.assign(p, { h: 8000 * FT, th: 3 * DEG, kt: 250, vs: 0, gear: 0, flap: 0, flex: 1, thr: 0.4, W: JM.AC.ZFW + JM.sum(SM.k) }); ql = n.l * on; qr = n.r * on; gam = 3 * DEG; drawSys(dt); }
  else if (sc === 'fall') { cur = { h: 0, x: 0, z: 0, psi: 0, th: 2 * DEG, ph: 0, kt: 250, gear: 0, flap: 0, flex: 1, thr: 0.4, W: 0, fall: drawFall(S.t / 60), m: S.t / 60 }; const P = FL[S.place], x = P.x - FL.L / 2 + S.t * 144; cur.x = x; cur.h = S.h * FT; cur.z = P.z; tS = 7; ql = qr = x < P.x + FL.L / 2 ? 1 : 0; body.visible = x < P.x + FL.L / 2 + 4500; if (!body.visible) ql = qr = 0; }
  else if (sc === 'sep') { drawSep(); cur = { x: SX.x, z: SX.z, h: sepY(0), psi: 0, th: 0, ph: 0, kt: 250, gear: 0, flap: 0, flex: 1, thr: 0.4, W: 300 }; tS = 95; }
  else { drawClimb(); const r = clCfg(); clS = (clS + dt * 105) % (CL.L + 500); const d = Math.min(clS, CL.L), g = Math.atan(r.g / 100); cur = { x: CL.x0 + d, z: 0, h: CL.h0 + d * CL.k * r.g / 100 - 5, psi: 0, th: g + 7 * DEG, ph: 0, kt: JM.vref(S.cw, S.cfg === 'app' ? 20 : 30), gear: S.cfg === 'app' ? 0 : 1, flap: S.cfg === 'app' ? 20 : 30, flex: 1, thr: 1, W: S.cw, one: S.cfg === 'app' }; if (S.view === 'cside') { tS = 5; cur.h -= 22; } }
  if (sc !== 'fall') body.visible = S.view !== 'pilot';
  putAc(cur.x, cur.h, cur.z, cur.psi, cur.th, cur.ph); craft.scale.setScalar(tS); craft.updateMatrixWorld(true); setAc(Object.assign(cur, { roll: clamp(cur.ph * 0.35, -1, 1) }));
  SYS.visible = sc === 'sys'; fallG.visible = sc === 'fall'; SEPG.visible = sc === 'sep'; CLG.visible = sc === 'climb'; OV.visible = sc === 'flight' && S.view === 'over'; if (OV.visible) drawDone(RUN, S.t);
  const hideP = S.view === 'pilot' || (sc === 'flight' && S.view === 'over'); plume(hideP ? 0 : ql, hideP ? 0 : qr, dt, gam); for (const m of PLUME) m.userData.pipe.visible = body.visible;
  brakes(cur.Tb || 0, cur.gear || 0); touch(L, t0, S.t);
  fanA += dt * (2 + 9 * (cur.thr || 0.3)); B.ENG.forEach((E, i) => (E.SPIN || []).forEach(o => { const a = cur.one && i ? fanA * 0.12 : fanA; o.g.rotation.x = -(o.spool === 1 ? a : a * 2.3); }));
  const f = sunL.target.position; f.copy(craft.position); sunL.position.copy(SUN).multiplyScalar(400).add(f); blob.visible = cur.h < 160 && S.view !== 'pilot' && tS === 1; blob.position.set(cur.x + 3, 0.12, cur.z); blob.rotation.z = -cur.psi; blob.scale.setScalar(1 + cur.h / 120); blob.material.opacity = 0.85 * (1 - cur.h / 160);
}
