// Ablauf: Vorführung aufstellen, wer fliegt (Pilot richtig oder falsch, die Hand oder ein fester Ablauf), Schritte der Rechnung, Verlauf,
// Ansage für die Hand, Schlussblatt. Dazu der stetige Flug mit Reglern.
let SIMS = [], PIL = [], LOGS = [], REF = {}, res = null, COACH = { k: 0, t: '' };
const cur = () => SIMS[0], userFly = () => S.mode === 'fly' && S.who === 'user', canFly = () => S.mode === 'fly' && S.who !== 'run' && S.phase === 'fly' && !PR.on;
const isWing = () => S.mode !== 'lab' && S.who !== 'run' && SCN[S.scn].kind === 'wing', blindTail = () => S.hidden && S.phase === 'fly' || PR.on && PR.kind === 'which' && !PR.a2;
const refLost = id => { if (REF[id] === undefined) { const r = flyScn(id, 'ok', 60); REF[id] = r.L.rec ? lostFt(r.L) : 300; } return REF[id]; };
function reset() {
  res = null; S.t = 0; Object.assign(ST, { lever: null, f: null, hy: 0, y: 0, drag: false, touched: false, snatch: 0, free: false, hit: false }); uiDirty = true; lastPanel = 0; PATH.dirty(); COACH = { k: 0, t: '' };
  if (S.mode === 'lab') { SIMS = [labPlane()]; PIL = [newPilot('none')]; }
  else if (S.mode === 'cmp') { const C = CMP[S.cmp]; S.scn = C.scn; SIMS = C.t.map((t, i) => startScn(C.scn, C.over && C.over[i])); PIL = C.t.map(t => newPilot(t)); }
  else if (S.who === 'run') { SIMS = [startRun(S.run)]; PIL = [newPilot('ok')]; }
  else { SIMS = [startScn(S.scn, S.over)]; PIL = [newPilot(S.who === 'user' ? 'none' : S.tech)]; }
  LOGS = SIMS.map(newLog); SIMS.forEach(s => { s.buf = s.buf || 0; s.hist = []; record(s); }); ST.y = yOf(cur().de); ST.hy = toH(ST.y);
}
function record(s) { s.hist.push({ t: S.t, th: s.th / DEG, kt: s.kt, F: s.F - (s.buf || 0) * s.q / AC.QR, m: s.mar, p: s.pos.slice(), R: s.R.slice(), w: s.x > 0.3 || s.xw > 0.35 }); if (s.hist.length > 1700) s.hist.shift(); }

/* ---------- Regler: stetiger Flug ---------- */
function labPlane() { const r = solve({ kt: LAB.kt, f: LAB.f, CT: LAB.CT, ice: LAB.ice, cg: LAB.cg / 100 }), s = newPlane({ kt: LAB.kt, f: LAB.f, CT: LAB.CT, ice: LAB.ice, cg: LAB.cg / 100, ft: 2950 }); s.r = r; s.Lw = r.Lw; s.gam = clamp(r.gam, -8, 14) * DEG; s.th = s.gam + s.a; fill(s); s.F = 0; s.buf = 0; s.hist = []; s.sw = r.wmar < 2.5; return s; }
const LK = ['at', 'cr', 'de', 'bub', 'x', 'a', 'gam', 'f', 'clt', 'lever', 'kt', 'Lw'];
function labSet(o) { Object.assign(LAB, o); if (S.mode !== 'lab') return; const p = cur(), s = labPlane(); if (p && p.r) { s.from = {}; s.to = {}; LK.forEach(k => { s.from[k] = p[k]; s.to[k] = s[k]; }); s.pos = [p.pos[0], s.pos[1], 0]; s.k = 0; } SIMS = [s]; LOGS = [newLog(s)]; record(s); uiDirty = true; }
function labStep(dt) {
  const s = cur(); if (S.play) s.pos[0] += s.V * dt; s.t += dt; if (!s.from || s.k >= 1) return; s.k = Math.min(1, s.k + dt / 0.9); const u = s.k * s.k * (3 - 2 * s.k); for (const k of LK) s[k] = lerp(s.from[k], s.to[k], u); s.th = s.gam + s.a; fill(s);
}

/* ---------- Starten ---------- */
const go0 = o => { Object.assign(S, { hidden: false, phase: 'fly', play: true, over: undefined, stopAt: 0 }, o); reset(); syncUi(); };
function demo(id, tech, over) { go0({ mode: 'fly', who: 'demo', scn: id, tech: tech || 'ok', over }); }
function compare(id) { S.q = CMP[id].q; go0({ mode: 'cmp', who: 'demo', cmp: id }); }
function hand(id) { const rnd = id === 'rnd', L = ['flap', 'power', 'ap', 'wing', 'wing']; go0({ mode: 'fly', who: 'user', hidden: rnd, pick: id, scn: rnd ? L[Math.floor(Math.random() * L.length)] : id }); refLost(S.scn); }
function runScr(k) { go0({ mode: 'fly', who: 'run', run: k }); }
function lab(o) { Object.assign(LAB, LAB0, o || {}); go0({ mode: 'lab', who: 'run', run: '' }); }
function replay() { if (S.mode === 'lab') return; if (S.mode === 'cmp') compare(S.cmp); else if (S.who === 'user') hand(S.pick || S.scn); else if (S.who === 'run') runScr(S.run); else demo(S.scn, S.tech, S.over); }
// Mitten in der Vorführung übernehmen
function takeOver() { if (!canFly() || S.who === 'user') return; const s = cur(); S.who = 'user'; S.pick = S.scn; ST.lever = s.lever; ST.touched = true; ST.y = yOf(s.de); ST.hy = toH(ST.y); refLost(S.scn); S.play = true; syncUi(); }

/* ---------- Schritte ---------- */
const HS = 1 / 120; let acc = 0, recT = 0;
// Die Hand: bis zum Griff fliegt der Kollege; beim Abriss reisst es das Horn weg, danach zählt nur noch die Hand
function handInput(s, P, dt) {
  const L = LOGS[0], u = {}; if (!ST.touched && !L.st) return flyPilot(s, P, dt); const C = SCN[s.scn], o = {}; if (!L.st) C.ev(s, o);
  if (s.ap && ST.touched) { s.ap = false; s.apOff = s.t; }
  if (L.st && !ST.hit) { ST.hit = true; if (C.kind === 'tail') { ST.snatch = 0.45; ST.free = !ST.drag && !ST.keys.ArrowDown && !ST.keys.ArrowUp; } else if (!ST.touched) ST.free = true; }
  if (ST.snatch > 0) { ST.snatch -= dt; if (ST.snatch <= 0 && !ST.free) { ST.y = yOf(s.de); ST.hy = ST.h0 = toH(ST.y); ST.oy = ST.py; } }
  const loose = ST.free || ST.snatch > 0 || !ST.touched; u.de = loose ? s.de : deOf(ST.y); u.F = loose ? (ST.snatch > 0 ? 60 : 15) : L.st ? AC.FMAX : 460; if (loose) { u.de = s.tr; ST.y = yOf(s.de); ST.hy = toH(ST.y); }
  u.lever = ST.lever !== null ? ST.lever : o.CT !== undefined ? leverFor(s, o.CT) : L.st ? undefined : onSpeed(s, P, C.ini.kt); u.f = ST.f !== null ? ST.f : o.f; P.say = o.say || ''; return u;
}
function advance(dt) {
  if (S.mode === 'lab') { labStep(dt * S.slow); stickStep(dt, yOf(cur().de)); return; }
  const man = userFly() && S.phase === 'fly'; if (man && S.play && !(ST.snatch > 0) && !ST.free && ST.touched) stickStep(dt, null);
  if (!S.play) return;
  acc = Math.min(0.25, acc + dt * S.slow);
  while (acc >= HS) {
    acc -= HS; S.t += HS; recT += HS;
    SIMS.forEach((s, i) => {
      if (s.dead) return; const u = man ? handInput(s, PIL[i], HS) : S.who === 'run' ? runInput(s, PIL[i], HS) : flyPilot(s, PIL[i], HS); s.u = u;
      step(s, u, HS); if (!s.fin_) logStep(LOGS[i], s, u, HS); if (S.who !== 'run' && tooFar(s)) { s.dead = true; if (!s.fin_) LOGS[i].crash = true; }
    });
    if (recT >= 0.1) { recT = 0; SIMS.forEach(s => { if (!s.dead) record(s); }); }
  }
  if (!man) stickStep(dt, yOf(cur().de)); else coachStep(cur());
  if (PR.on && PR.kind === 'which' && !PR.a2 && LOGS[0].st && S.t > LOGS[0].st + 1.5) { S.play = false; syncUi(); prDraw(); }
  finish();
}
// Was die Hand als Nächstes tun soll, aus dem Zustand gelesen
function coachStep(s) {
  const L = LOGS[0], C = SCN[s.scn], w = C.kind === 'wing', say = (k, t) => { COACH.k = k; COACH.t = t; }; if (!L.st) { say(0, PIL[0].say || 'Fly the approach'); return; } const te = s.t - L.st;
  if (w) { if (s.a / RD > alphaSt(s.f, s.wi) - 2) { if (s.de > s.tr - 1) say(2, 'Push: lower the nose'); else if (s.lever < 0.7) say(3, 'Full power'); else say(2, 'Keep the nose down'); } else if (s.lever < 0.7) say(3, 'Full power'); else if (s.gam < -4 * RD) say(5, s.kt > 74 ? 'Raise the nose gently' : 'Let the speed build up'); else say(6, 'Level. Well flown'); return; }
  if (ST.free || !ST.touched) { say(2, 'Grab the yoke and pull'); return; } const st = s.x > 0.3;
  if (st && s.de < 12) { say(2, 'Pull hard, all the way'); return; } if (s.lever > 0.25 && s.th < -0.1) { say(3, 'Power back'); return; } if (s.fT > C.back) { say(4, 'Flaps back to ' + C.back); return; }
  if (st) { say(2, 'Hold the pull, the flaps are moving'); return; } if (s.a / RD > alphaSt(s.f, s.wi) - 2.5) { say(5, 'Ease the pull: the wing is near its stall'); return; }
  say(s.gam < -4 * RD ? 5 : 6, s.gam < -4 * RD ? 'Bring the nose up gently' : s.lever < 0.12 && s.kt < 90 ? 'Level: add some power' : 'Level. Keep these flaps');
}
function finish() {
  if (S.phase === 'done') { if (S.t > (S.tDone || 0) + 10) { S.play = false; syncUi(); } return; }
  const end = () => { S.phase = 'done'; S.tDone = S.t; SIMS.forEach(q => { q.fin_ = true; }); };
  if (S.who === 'run') { if (S.t > RUNS[S.run].end) { S.play = false; S.phase = 'done'; syncUi(); } return; }
  if (S.mode === 'cmp') { const e = CMP[S.cmp].end; if (e ? S.t > e || LOGS.every(L => L.rec || L.crash) : LOGS.every(L => L.rec || L.crash) && S.t > Math.max(...LOGS.map(L => L.rec || 0)) + 1.5 || S.t > 60) { end(); S.play = false; syncUi(); } return; }
  const L = LOGS[0], lim = L.st ? L.st + (S.who === 'user' ? 60 : 40) : 45; if (L.crash) { S.play = false; end(); } else if (L.rec || S.t > lim) { if (!L.rec) S.play = false; end(); } else return;
  if (S.who === 'user') { res = L.st ? judge(L, cur(), refLost(S.scn)) : { ok: true, rec: true, none: true, list: [[true, 'The tail never reached its limit']] }; } syncUi();
}
