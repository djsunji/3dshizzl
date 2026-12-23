// Ablauf: Situation aufstellen, wer fliegt (Pilot nach Lehrbuch, Pilot mit Fehler, die Hand, der Prüfstand), Schritte der Rechnung,
// Verlauf, Frage nach der richtigen Quelle, Schlussblatt.
let SIMS = [], PIL = [], LOGS = [], SHADOW = null, res = null, ppWas = false;
const cur = () => SIMS[0], userFly = () => S.mode === 'fly' && S.who === 'user', HS = 1 / 120;
const NEAR = s => s.kt < vAt(s.conf, 'sw', s.pos[1], 1) * 1.12 || s.kt > vmoAt(s.pos[1]) - 8;
function record(s) { s.hist.push({ t: S.t, a: s.a / DEG, th: s.th / DEG, kt: s.kt, n1: n1Of(s.lever), i: s.air.sys.map(y => y.kt), ih: s.air.sys[0].h, p: s.pos.slice(), R: s.R.slice(), w: s.a > s.cf.sw * DEG && !s.roll, o: s.kt - vmoAt(s.pos[1]) - 2, nr: !s.roll && !s.lift && NEAR(s) }); if (s.hist.length > 1700) s.hist.shift(); }
function reset() {
  if (ppWas && S.who !== 'pp' && S.slow === 3) S.slow = 1; ppWas = S.who === 'pp';
  res = null; S.t = 0; S.ans = ''; ST.lever = null; ST.sb = 0; camReset = true; uiDirty = true; lastPanel = 0; PATH.dirty(); acc = recT = 0; SHADOW = null; S.phase = 'fly'; S.play = true;
  if (S.mode === 'cmp') { const b = SCN[S.scn].bad; SIMS = [startScn(S.scn), startScn(S.scn)]; PIL = [newPilot(S.scn === 'covers' ? 'stop' : 'ok'), newPilot(b)]; }
  else if (S.mode === 'bench') { const s = startScn('free', { ft: 10000, kt: 250 }); s.ap = s.athr = false; SIMS = [s]; PIL = [newPilot('ok')]; }
  else if (S.who === 'pp') { const s = startScn('free', { ft: S.pp.ft, kt: S.pp.kt || vRef(S.pp.ft) }); s.ap = s.athr = false; s.air.sys.forEach(y => { y.pit = 'cover'; }); stepAir(s.air, s, 0); s.lever = S.pp.n; SIMS = [s]; PIL = [newPilot('ok')]; S.ppSt = 0; }
  else { SIMS = [startScn(S.scn)]; PIL = [newPilot(S.tech)]; if (userFly()) SHADOW = newPilot('ok'); }
  LOGS = SIMS.map(newLog); SIMS.forEach(s => { s.hist = []; s.trk = 0; record(s); });
}
const askAt = () => S.scn === 'covers' ? 1e9 : SCN[S.scn].t0 + 26;

/* ---------- Starten ---------- */
function demo(id, tech) { S.mode = 'fly'; S.who = 'demo'; S.scn = id; S.tech = tech || okOf(id); S.truth = true; reset(); syncUi(); }
function compare(id) { S.mode = 'cmp'; S.who = 'demo'; S.scn = id; S.truth = true; reset(); syncUi(); }
function hand(id) { S.mode = 'fly'; S.who = 'user'; S.scn = id; S.tech = 'ok'; S.truth = false; reset(); syncUi(); }
function bench(pit, st) { const was = S.mode === 'bench'; S.mode = 'bench'; S.who = 'demo'; S.scn = 'free'; S.truth = true; S.bench.pit = pit || 'ok'; S.bench.st = st || 'ok'; if (!was) { S.bench.vv = S.bench.acc = 0; reset(); } else cur().air = newAir(cur()); benchSet(); syncUi(); }
function benchSet() { cur().air.sys.forEach((y, i) => { y.pit = i === 0 ? S.bench.pit : 'ok'; y.st = i === 0 ? S.bench.st : 'ok'; }); cur().air.vote = { kt: 250, out: -1, dis: false }; }
function pp(th, n, ft) { S.mode = 'fly'; S.who = 'pp'; S.scn = 'free'; S.truth = false; Object.assign(S.pp, { th, n }); if (ft) S.pp.ft = ft; S.pp.kt = vRef(S.pp.ft); S.slow = 3; reset(); syncUi(); }
function replay() { if (S.mode === 'cmp') compare(S.scn); else if (S.mode === 'bench') { S.mode = 'x'; bench(S.bench.pit, S.bench.st); } else if (S.who === 'user') hand(S.scn); else if (S.who === 'pp') pp(S.pp.th, S.pp.n); else demo(S.scn, S.tech); }
// Frage mitten im Flug: das Bild steht still
const TRUST = [['capt', 'Captain'], ['fo+stby', 'First officer and standby'], ['fo', 'First officer only'], ['none', 'None of the three']];
function answer(k) { if (S.phase !== 'ask') return; const C = SCN[S.scn]; S.ans = k; S.phase = 'fly'; S.play = true; if (k === C.trust && C.src !== undefined) cur().src = C.src; syncUi(); }

/* ---------- Hand anlegen ---------- */
function takeOver() { if (S.mode !== 'fly' || S.who === 'pp' || cur() && cur().roll) return; if (S.who === 'demo' && S.phase === 'fly') { S.who = 'user'; SHADOW = newPilot('ok'); SHADOW.t = S.t; ST.lever = cur().lever; apOff(cur()); syncUi(); } else if (userFly() && S.phase === 'fly' && cur().ap) { apOff(cur()); syncUi(); } }
function apBtn() { if (S.who === 'demo') { takeOver(); return; } if (userFly() && cur().ap) { ST.lever = cur().lever; apOff(cur()); syncUi(); } }
function rollBtn(k) { const s = cur(); if (!s.roll || s.roll.st === 'stop' || S.phase === 'done') return; if (S.who === 'demo') { S.who = 'user'; S.truth = false; SHADOW = newPilot('go'); SHADOW.t = S.t; } if (k === 'stop') s.roll.st = 'stop'; else S.goOn = true; syncUi(); }

/* ---------- Schritte ---------- */
let acc = 0, recT = 0;
// Prüfstand: Fahrt und Höhe folgen den Knöpfen, ohne Flugrechnung
function benchStep(s, dt) {
  const B = S.bench, ft = s.pos[1] / FT; let vv = B.vv, ac = B.acc; if (vv > 0 && ft > 24000 || vv < 0 && ft < 3000) vv = 0; if (ac > 0 && s.kt > 330 || ac < 0 && s.kt < 170) ac = 0; if (vv !== B.vv || ac !== B.acc) { B.vv = vv; B.acc = ac; syncUi(); }
  s.vv += (vv * FT / 60 - s.vv) * (1 - Math.exp(-dt / 0.8)); s.bA = (s.bA || 0) + (ac - (s.bA || 0)) * (1 - Math.exp(-dt / 0.8)); s.kt += s.bA * dt; s.vd = s.bA * KT; s.pos[1] += s.vv * dt; const Vt = tasOf(s.kt, s.pos[1]); s.V = Vt; s.pos[0] += Vt * dt; s.gam = Math.asin(clamp(s.vv / Vt, -0.3, 0.3)); s.a = 3 * DEG * (250 / s.kt) ** 2; s.th = s.gam + s.a; s.R = matOf(0, s.th, 0); s.v = [Vt, s.vv, 0]; s.M = Vt / sndAt(s.pos[1]); s.cf = cfAt(0, s.M); s.n = 1; s.ph = 0; s.buf = 0; s.lever = clamp(levelFor(ft, clamp(s.kt, 180, 330)).lever + s.vv * 0.03 + s.bA * 0.05, 0, 1); s.t += dt; stepAir(s.air, s, dt);
}
function advance(dt) {
  const man = userFly() && S.phase === 'fly' && !cur().ap && !cur().roll, P0_ = PIL[0];
  stickStep(dt, man ? null : S.mode === 'fly' && P0_ && S.phase !== 'ask' && !cur().roll ? { x: P0_.x, y: P0_.y } : { x: 0, y: 0 });
  if (!S.play || S.phase === 'ask') return;
  acc = Math.min(0.4, acc + dt * S.slow);
  while (acc >= HS) {
    acc -= HS; S.t += HS; recT += HS;
    SIMS.forEach((s, i) => {
      if (s.dead) return; if (S.mode === 'bench') { benchStep(s, HS); return; } let st;
      if (s.scn !== 'free') scnEvent(s, s.scn, S.t);
      if (S.who === 'pp') { s.lever += clamp(S.pp.n - s.lever, -0.5 * HS, 0.5 * HS); const P = PIL[0], k = 1 - Math.exp(-HS / 0.16); P.y += (stickFor(s, holdPitch(s, S.pp.th)) - P.y) * k; P.x = clamp(-s.ph * 2 - s.p * 0.6, -1, 1); st = { x: P.x, y: P.y }; s.pos[1] = clamp(s.pos[1], 1500 * FT, 39000 * FT); }
      else if (userFly()) {
        if (s.roll) { const P = PIL[0]; P.tech = 'go'; if (S.goOn === undefined) S.goOn = false; st = flyPilot(s, P, HS); }
        else if (s.ap) { const P = PIL[0]; P.t = S.t; if (s.air.vote.dis) { ST.lever = s.lever; apOff(s); uiDirty = true; st = { x: 0, y: 0 }; } else { P.tech = 'auto'; st = flyPilot(s, P, HS); if (!s.ap) ST.lever = s.lever; } }
        else { if (ST.lever === null) ST.lever = s.lever; s.lever += clamp(ST.lever - s.lever, -1.2 * HS, 1.2 * HS); s.ped = 0; if (s.lift && s.t > s.lift + 5) s.gear = false; st = { x: ST.x, y: ST.y }; }
      } else st = flyPilot(s, PIL[i], HS);
      stepAll(s, st, HS); if (!s.fin_) logStep(LOGS[i], s, HS); s.dist += Math.hypot(s.v[0], s.v[2]) * HS;
      if (!s.roll && s.pos[1] < (s.lift && S.t < s.lift + 15 ? GH - 2 : 45)) { s.dead = true; LOGS[i].crash = true; }
    });
    if (recT >= 0.1) { recT = 0; SIMS.forEach(s => { if (!s.dead) record(s); }); }
  }
  coachStep(dt); finish();
}
// Schattenpilot: sagt der Hand den nächsten Schritt
function coachStep(dt) {
  if (!userFly() || !SHADOW || S.phase !== 'fly') return; const s = cur(), C = SCN[S.scn], tf = S.t - C.t0, ft = s.pos[1] / FT, K = (n, t) => { SHADOW.step = n; SHADOW.say = t; };
  if (s.roll) return K(s.roll.st === 'stop' ? 6 : s.kt > 60 ? 1 : 0, s.roll.st === 'stop' ? 'Stopping' : s.kt > V1 ? 'Too fast to stop: rotate to the usual pitch' : s.kt > 60 ? 'Check the speed: stop or go?' : 'Take-off run');
  if (tf < 5) return K(0, ''); if (s.ap) return K(tf < 12 ? 1 : 2, tf < 12 ? 'Compare the three speeds' : 'Automation off'); const M_ = C.hold || S.ans || tf > 40 || !C.roll && C.hTo && ft > C.hTo ? null : memItem(ft), v = s.conf ? 185 : vRef(ft), L = levelFor(ft, v, s.conf);
  if (M_) return K(3, `Pitch ${M_.th}°, thrust ${M_.n} (${Math.round(n1Of(M_.lever))} %)`); const vv = s.vv / FT * 60; K(Math.abs(vv) > 400 ? 4 : 5, `Level: about ${L.th.toFixed(1)}° and ${Math.round(n1Of(L.lever))} % N1`);
}
function finish() {
  if (S.mode === 'bench' || S.who === 'pp') return; const s = cur(), L = LOGS[0], C = SCN[S.scn];
  if (S.phase === 'done') return; const end = () => { S.phase = 'done'; S.play = false; SIMS.forEach(q => { q.fin_ = true; }); syncUi(); };
  if (S.mode === 'cmp') { if (S.t > (C.endBad || C.end) || LOGS[1].crash) end(); return; }
  if (userFly() && !S.ans && S.t > askAt() && !s.roll) { if (!s.ap) { S.phase = 'ask'; S.play = false; syncUi(); return; } }
  const stopped = s.roll && s.roll.st === 'stop' && s.roll.V < 0.05; if (L.crash || S.t > (userFly() ? Math.max(C.end, 75) : S.tech === C.bad && C.endBad || C.end) || stopped && S.t > (S.tSt = S.tSt && S.tSt <= S.t && S.tSt > S.t - 3 ? S.tSt : S.t) + 2) { end(); if (userFly()) { res = judge(L, S.scn, S.ans || (C.roll ? undefined : '-'), !!stopped); syncUi(); } }
}
