// Start und Landung abspielen (LW.takeoff, LW.land), selber fliegen (LW.step mit Stick und Hebeln) und alles an seinen Platz im Bild stellen.
let RUN = null, cur = null; const JOBS = {};
function recompute() { const to = S.scene === 'to', c = to ? TOC[S.to].c : landCfg(), k = S.scene + JSON.stringify(c); RUN = JOBS[k]; if (!RUN) { RUN = JOBS[k] = to ? LW.takeoff(c) : LW.land(c); RUN.to = to; RUN.vr = LW.vrot((c && c.calc) || LW.MTO); } S.t = clamp(S.t, 0, RUN.T); buildMarks(RUN); }
const EV = k => { if (!RUN) return null; if (k === 'td') return RUN.td[0]; if (k === 'td2') return RUN.td[1]; return RUN.e(k); };
// Beginn: beim Start 4 s vor der Rotation, bei der Landung kurz vor dem Abfangen oder dem ersten Aufsetzen
const startT = () => { if (!RUN) return 0; const e = S.scene === 'to' ? RUN.e('rot') : LDC[S.ld].a ? EV('td') : RUN.e('flare'), d = S.scene === 'to' ? 4 : LDC[S.ld].a ? 3 : 2; return e ? Math.max(0, e.t - d) : 0; };

/* ---------- Selber fliegen ---------- */
// rot: ab 25 kt vor VR, ziehen von Hand. bounce: das erste Aufsetzen fliegt das Skript, danach gehören Stick und Hebel dir.
const FLY = { s: null, tr: [], res: null, idle: false, toga: false, acc: 0, n: 0, hop: 'light', mine: false, tEnd: 0 };
const flyCfg = () => LDC[FLY.hop].c;
function flyReset() {
  FLY.idle = FLY.toga = false; FLY.res = null; FLY.acc = FLY.n = 0; FLY.mine = S.mode === 'rot'; FLY.tEnd = 0; ST.x = ST.y = 0;
  if (S.mode === 'rot') { FLY.s = LW.newTakeoff({ kt0: 118 }); FLY.s.x = 1000; }
  else { FLY.hop = S.hop === 'any' ? Math.random() < 0.5 ? 'light' : 'high' : S.hop; FLY.s = LW.newPlane({ head: 5, h: 70 }); while (FLY.s.H > 14 && FLY.s.t < 60) LW.step(FLY.s, LW.pilot(FLY.s, Object.assign({ after: 'hold' }, flyCfg())), 0.01); }
  FLY.tr = [LW.snap(FLY.s, {})]; cur = FLY.tr[0]; FLY.mk = 0; flyMarks(); S.play = true; S.rate = S.mode === 'rot' ? 1 : 0.5;
}
const flyRun = () => ({ tr: FLY.tr, td: FLY.s.td, ev: FLY.s.ev }); function flyMarks() { buildMarks(flyRun()); FLY.mk = FLY.s.t; }
const keyOn = () => Object.values(ST.keys).some(Boolean);
function flyStep(dt) {
  const s = FLY.s; if (!s || FLY.res) return; FLY.acc += Math.min(dt, 0.1) * S.rate; let n = 0;
  while (FLY.acc >= 0.01 && n++ < 12) {
    FLY.acc -= 0.01; let u; const on = s.td.length > 0;
    if (S.mode === 'rot') { u = LW.rotator(s, { dv: 900 }); if (s.th > 0.4 * DEG && !s.ev.some(e => e.k === 'rot')) s.ev.push({ k: 'rot', t: s.t, x: s.x, kt: s.kt }); if (Math.abs(ST.y) > 0.02 || s.th > 0.2 * DEG) { delete u.th; u.y = ST.y; u.k = keyOn() ? 5.2 : 9; } if (s.air && s.H > 6) s.gear = Math.max(0, s.gear - 0.0012); }
    else { if (!FLY.mine && on && s.t > s.td[0].t + 0.12) { FLY.mine = true; FLY.y0 = s.th; }
      u = LW.pilot(s, Object.assign({ after: 'hold' }, flyCfg())); if (FLY.mine) { const down = s.td.length > 1 && !s.air && s.t > s.td[s.td.length - 1].t + 1.2 && s.spo > 0.5; if (!(down && !FLY.toga)) { delete u.th; u.y = ST.y; u.k = 5; u.brk = 0; u.rev = 0; } u.lev = FLY.toga ? 'toga' : FLY.idle ? 'idle' : 'app'; } }
    LW.step(s, u, 0.01); if (++FLY.n % 5 === 0) FLY.tr.push(LW.snap(s, u)); if (!isFinite(s.y + s.th)) { flyReset(); return; }
    const l = s.td[s.td.length - 1], up = s.H > (S.mode === 'rot' ? 32 : 24) && (S.mode === 'rot' || FLY.toga || on && s.t > s.td[0].t + 14), stop = S.mode === 'bounce' && on && !s.air && s.t > l.t + 4 && s.kt < 112, far = s.x > LW.RWY.len + 260, bad = s.H < -2 || s.t > 140;
    if (up || stop || far || bad) { FLY.res = LW.finish(s, FLY.tr, {}); FLY.res.how = up ? 'up' : stop ? 'stop' : far ? 'far' : 'lost'; S.play = false; uiDirty = true; lastPanel = 0; syncUi(); break; }
  }
  cur = LW.snap(s, {}); cur.sy = ST.y; if (s.t - FLY.mk > 0.6 && !s.air) flyMarks();
}

/* ---------- Alles hinstellen ---------- */
const PARK = { x: 420 };
const still = th => ({ t: 0, x: PARK.x, z: 0, h: LW.AC.EXT * S.ext, psi: 0, th, ph: 0, sx: 0, sy: 0, dr: 0, spo: 0, gear: 1, conf: 5, cL: LW.AC.EXT * (1 - S.ext), cR: LW.AC.EXT * (1 - S.ext), cN: 0, vz: 0, gs: 0, wx: 0, wz: 0, q: 0, kt: 0, lim: LW.pitchLimit(S.ext), tail: LW.clear(th / DEG, 0, S.ext).tail });
const running = () => S.scene === 'to' || S.scene === 'land';
function placeAll(dt) {
  const sc = S.scene; let R = null, t = 0;
  if (running()) { cur = LW.at(RUN.tr, S.t); R = RUN; t = S.t; } else if (sc === 'fly') { R = FLY.s ? flyRun() : null; t = FLY.s ? FLY.s.t : 0; } else cur = still(Math.min(S.pitch, LW.pitchLimit(S.ext)) * DEG);
  putAc(cur.x, cur.h, cur.z, cur.psi, cur.th, cur.ph); craft.updateMatrixWorld(true); setAc(cur); body.visible = !/^(pilot|seq)$/.test(S.view); inside(sc === 'geo' && S.view === 'inside'); fleet(sc === 'geo' && S.view === 'fleet'); seq(running() && S.view === 'seq', t);
  FANS.forEach(f => { f.target = sc === 'geo' ? 0 : 0.3 + 1.2 * (cur.thr || 0) + (cur.rev || 0) * 0.7; }); windsock(-5 * KT, 0); STRK.visible = false; HT.visible = false; windA.visible = false; for (const a of Object.values(AW)) a.visible = false; OV.visible = false;
  MARK.visible = !!R && S.view !== 'seq'; MARK.material.uniforms.uT.value = t; effects(S.view === 'seq' ? null : R, t);
  const near = cur.th > 3 * DEG && cur.h < 3; gaps(sc === 'geo' ? !/^(inside|fleet)$/.test(S.view) : R !== null && near && /^(tail|side|gear)$/.test(S.view)); for (const o of GEO) if (o.k !== 'tail') o.m.visible = false;
  // Schatten
  const f = sunL.target.position; f.copy(craft.position); sunL.position.copy(SUN).multiplyScalar(400).add(f); const c = sunL.shadow.camera, r = sc === 'geo' && S.view === 'fleet' ? 100 : 40; if (c.right !== r) { c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix(); }
  blob.visible = cur.h < 120 && body.visible; blob.position.set(cur.x + 3, 0.12, cur.z); blob.rotation.z = -cur.psi; blob.scale.setScalar(1 + cur.h / 90); blob.material.opacity = 0.85 * (1 - cur.h / 120); void dt;
}
