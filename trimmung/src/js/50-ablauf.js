// Ablauf: Störung aufstellen, wer fliegt (Pilot nach Lehrbuch, Pilot mit Fehler, die Hand oder ein fester Ablauf), Schritte der Rechnung,
// Verlauf, Ansage für die Hand, Schlussblatt. Dazu das Gleichgewicht im Horizontalflug mit Reglern.
let SIMS = [], PIL = [], LOGS = [], REF = {}, res = null, COACH = { k: 0, t: '' };
const cur = () => SIMS[0], userFly = () => S.mode === 'fly' && S.who === 'user', canFly = () => S.mode === 'fly' && S.who !== 'run' && S.phase === 'fly';
const refLost = id => { if (REF[id] === undefined) { const r = flyScn(id, 'ok', 90); REF[id] = r.L.rec ? Math.max(0, lostFt(r.L)) : 0; } return REF[id]; };
function reset() {
  res = null; S.t = 0; Object.assign(ST, { lever: null, sw: 0, crank: 0, grab: false, hy: 0, y: 0, drag: false }); uiDirty = true; lastPanel = 0; needT = -1; PATH.dirty(); COACH = { k: 0, t: '' };
  if (S.mode === 'bal') { SIMS = [balPlane()]; PIL = [newPilot('none')]; }
  else if (S.mode === 'cmp') { const C = CMP[S.cmp]; S.scn = C.scn; SIMS = C.t.map((t, i) => startScn(C.scn, C.kt ? { kt: C.kt[i], ft: 14000 } : undefined)); PIL = C.t.map(t => newPilot(t)); }
  else if (S.who === 'run') { S_ROT.dir = S.dir || 1; SIMS = [startRun(S.run)]; PIL = [newPilot('ok')]; }
  else { SIMS = [startScn(S.scn)]; PIL = [newPilot(S.tech)]; if (S.scn === 'nu') SIMS[0].cg = 0.22; }
  LOGS = SIMS.map(newLog); SIMS.forEach(s => { s.hist = []; record(s); }); if (S.mode === 'fly' && S.who !== 'run') ST.y = clamp(cur().de / (cur().de > 0 ? 20 : 15), -1, 1);
}
function record(s) { s.hist.push({ t: S.t, n: s.n, th: s.th / DEG, g: s.gam / DEG, kt: s.kt, F: s.F, tu: s.tu, p: s.pos.slice(), R: s.R.slice(), w: s.sw || s.kt > vmoAt(s) + 3 }); if (s.hist.length > 1700) s.hist.shift(); }

/* ---------- Gleichgewicht ---------- */
function balPlane() {
  const o = { kt: BAL.kt, ft: BAL.conf ? 3000 : 10000, conf: BAL.conf, cg: BAL.cg / 100 }, r = solve(AC.b732, { kt: o.kt, h: o.ft * FT, conf: o.conf, cg: o.cg, tu: BAL.by === 'elev' ? BAL.tu : undefined }), s = newPlane('b732', Object.assign({ tu: r.tu }, o));
  s.de = BAL.by === 'elev' ? r.de : 0; s.F = s.de * kF(r.q); s.Lt = r.Lt; s.Lw = r.Lw; s.W = r.W; s.CDt = r.CDt; s.lim = Math.abs(s.F) > 600 || r.de > s.A.UP || r.de < -s.A.DN || s.tu > s.A.TMAX || s.tu < s.A.TMIN; s.hist = []; return s;
}
function balSet(o) { Object.assign(BAL, o); if (S.mode !== 'bal') return; const p = cur(), s = balPlane(); s.from = p && p.id === 'b732' && p.tu !== undefined ? { tu: p.tu, de: p.de, th: p.th, F: p.F, wheel: p.wheel } : null; s.to = { tu: s.tu, de: s.de, th: s.th, F: s.F }; s.pos = p ? [p.pos[0], s.pos[1], 0] : s.pos; s.k = s.from ? 0 : 1; if (s.from) s.wheel = s.from.wheel; SIMS = [s]; LOGS = [newLog(s)]; record(s); needT = -1; uiDirty = true; }
function balStep(dt) {
  const s = cur(); s.pos[0] += s.V * dt * (S.play ? 1 : 0); if (!s.from || s.k >= 1) return; s.k = Math.min(1, s.k + dt / 0.6); const u = s.k * s.k * (3 - 2 * s.k), t0 = s.tu; for (const k of ['tu', 'de', 'th', 'F']) s[k] = lerp(s.from[k], s.to[k], u); s.wheel += (s.tu - t0) * RATE.turns; fill(s);
}

/* ---------- Starten ---------- */
function demo(id, tech) { S.mode = 'fly'; S.who = 'demo'; S.scn = id; S.hidden = false; S.tech = tech || 'ok'; S.phase = 'fly'; S.play = true; reset(); syncUi(); }
function compare(id) { S.mode = 'cmp'; S.who = 'demo'; S.cmp = id; S.hidden = false; S.q = CMP[id].q; S.phase = 'fly'; S.play = true; reset(); syncUi(); }
function hand(id) { S.mode = 'fly'; S.who = 'user'; S.hidden = id === 'rnd'; S.pick = id; S.scn = id === 'rnd' ? ['nd', 'nu', 'apnd', 'stuck', 'fast'][Math.floor(Math.random() * 5)] : id; S.phase = 'fly'; S.play = true; reset(); const s = cur(); if (S.hidden) s.ft0 = 4 + Math.random() * 9; refLost(S.scn); syncUi(); }
function runScr(k, dir) { S.mode = 'fly'; S.who = 'run'; S.run = k; S.dir = dir || 1; S.hidden = false; S.phase = 'fly'; S.play = true; reset(); syncUi(); }
function balance(o) { Object.assign(BAL, { kt: 250, cg: 22, conf: 0, by: 'trim', tu: 0 }, o || {}); S.mode = 'bal'; S.who = 'run'; S.run = ''; S.phase = 'fly'; S.play = true; reset(); syncUi(); }
function replay() { if (S.mode === 'bal') return; if (S.mode === 'cmp') compare(S.cmp); else if (S.who === 'user') hand(S.pick || S.scn); else if (S.who === 'run') runScr(S.run, S.dir); else demo(S.scn, S.tech); }
// Mitten in der Vorführung übernehmen
function takeOver() { if (!canFly() || S.who === 'user') return; const s = cur(); S.who = 'user'; S.pick = S.scn; ST.lever = s.lever; ST.hy = toH(ST.y); refLost(S.scn); S.play = true; syncUi(); }

/* ---------- Schritte ---------- */
const HS = 1 / 120; let acc = 0, recT = 0;
function advance(dt) {
  if (S.mode === 'bal') { balStep(dt * S.slow); stickStep(dt, clamp(cur().de / (cur().de > 0 ? 20 : 15), -1, 1)); return; }
  const man = userFly() && S.phase === 'fly'; if (man) stickStep(S.play ? dt : 0, cur().ap ? clamp(cur().de / (cur().de > 0 ? 20 : 15), -1, 1) : null);
  if (!S.play) return;
  acc = Math.min(0.25, acc + dt * S.slow);
  while (acc >= HS) {
    acc -= HS; S.t += HS; recT += HS;
    SIMS.forEach((s, i) => {
      if (s.dead) return; let u;
      if (man) { if (s.t > s.ft0 + 3) s.two = true; if (s.ap && Math.abs(ST.y - s.de / 20) > 0.5 && ST.drag) dropAp(s, 'force'); u = { y: ST.y, sw: ST.sw, crank: ST.crank, grab: ST.grab, lever: ST.lever === null ? undefined : ST.lever }; }
      else if (S.who === 'run') { u = runInput(s, PIL[i], HS); PIL[i].o = u; if (i === 0) PIL[i].y = u.y; } else u = flyPilot(s, PIL[i], HS);
      step(s, u, HS); if (!s.fin_) logStep(LOGS[i], s, HS); if (S.who !== 'run' && tooFar(s)) { s.dead = true; if (!s.fin_) LOGS[i].crash = true; }
    });
    if (recT >= 0.1) { recT = 0; SIMS.forEach(s => { if (!s.dead) record(s); }); }
  }
  if (!man) stickStep(dt, S.who === 'run' && cur().id === 'a321' ? clamp(PIL[0].y, -1, 1) : clamp(cur().de / (cur().de > 0 ? 20 : 15), -1, 1));
  if (man) coachStep(cur()); finish();
}
// Was die Hand als Nächstes tun soll: aus dem Zustand gelesen, in der Reihenfolge der Checkliste
function coachStep(s) {
  const on = s.t > s.ft0, F = Math.abs(s.F), up = s.fdir > 0, say = (k, t) => { COACH.k = k; COACH.t = t; };
  if (!on) { say(0, s.ap ? 'Autopilot on. Watch the trim wheel' : 'Hold the altitude. Watch the trim wheel'); return; }
  if (s.ap) { say(3, 'Autopilot off'); return; }
  if (Math.abs(s.gam) > 4 * RD && Math.abs(s.n - 1) < 0.35 && Math.abs(s.gam + s.vd * 0) > 5 * RD && !(s.gam * (s.n - Math.cos(s.gam)) < -0.01)) { say(2, s.gam < 0 ? 'Pull: hold the nose with the column' : 'Push: hold the nose with the column'); return; }
  if (!up && s.kt > 285 && s.lever > 0.15) { say(4, 'Thrust back'); return; } if (up && s.kt < 190 && s.lever < 0.6) { say(4, 'Add thrust, watch the speed'); return; }
  if (!(s.cutMain && s.cutAp)) { say(5, 'Stab trim switches: CUTOUT'); return; }
  if (s.who === 'fault') { say(6, 'Still turning! Hold the wheel'); return; }
  if (F > 45) { const d = s.F > 0 ? 'nose up' : 'nose down', ok = ST.crank === sgn_(s.F); say(7, s.effort > (s.two ? 1.05 : 0.8) ? (s.kt > 250 ? 'Wheel too heavy: slow down or relax' : 'Wheel too heavy: relax the column') : ok ? 'Turning. Relax the column slowly' : 'Crank the wheel ' + d); return; }
  if (ST.crank) { say(7, 'In trim: stop the wheel'); return; } say(8, Math.abs(s.gam) > 3 * RD ? 'Now bring the nose back to level' : 'In trim. Leave the switches at CUTOUT');
}
function finish() {
  if (S.phase === 'done') { if (S.t > (S.tDone || 0) + 12) { S.play = false; syncUi(); } return; }
  const end = () => { S.phase = 'done'; S.tDone = S.t; SIMS.forEach(q => { q.fin_ = true; }); };
  if (S.who === 'run') { const s = cur(); if (S.t > RUNS[S.run].end || s.pos[1] < 3000 * FT) { S.play = false; S.phase = 'done'; syncUi(); } return; }
  if (S.mode === 'cmp') { if (LOGS.every(L => L.rec || L.crash) && S.t > Math.max(...LOGS.map(L => L.rec || 0)) + 1.5 || S.t > 100) { end(); S.play = false; syncUi(); } return; }
  const L = LOGS[0], none = S.who === 'demo' && ['none', 'hold'].includes(S.tech), lim = none ? 60 : 150;
  if (L.crash) { S.play = false; end(); } else if (L.rec || S.t > lim) { if (!L.rec) S.play = false; end(); } else return;
  if (S.who === 'user') res = judge(L, cur(), refLost(S.scn)); syncUi();
}
