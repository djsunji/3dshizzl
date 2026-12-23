// Ablauf: Lage aufstellen, wer fliegt (Pilot nach Lehrbuch, Pilot mit Fehler, die Hand oder feste Eingaben), Schritte der Rechnung,
// Verlauf, Ansage vor dem Flug, Schlussblatt.
const RUNS = {
  // [t, Knüppel x, y, Pedal]
  rud1: { n: 'One pedal input', ini: { kt: 250, ft: 10000 }, p: [[0, 0, 0, 0], [2, 0, 0, 0], [2.3, 0, 0, 1], [6, 0, 0, 1], [6.4, 0, 0, 0]], end: 14 },
  rud2: { n: 'Pedal left and right', ini: { kt: 250, ft: 10000 }, p: [[0, 0, 0, 0], [1.5, 0, 0, 0], [1.8, 0, 0, 1], [3.9, 0, 0, 1], [4.3, 0, 0, -1], [6.5, 0, 0, -1], [6.9, 0, 0, 1], [9.1, 0, 0, 1], [9.5, 0, 0, -1], [11.4, 0, 0, -1], [11.8, 0, 0, 0]], end: 16 },
  ail: { n: 'Sidestick only', ini: { kt: 250, ft: 10000, bank: 50, gam: -3 }, p: [[0, 0, 0, 0], [1.5, 0, 0, 0], [1.8, -0.8, 0, 0], [3.2, -0.8, 0, 0], [3.8, 0, 0, 0]], end: 12 },
  push: { n: 'Push to zero g', ini: { kt: 190, ft: 14000, gam: 20, aoa: 7 }, lever: 0.6, p: [[0, 0, 0, 0], [2, 0, 0, 0], [2.5, 0, -0.5, 0], [8, 0, -0.5, 0], [8.6, 0, 0, 0]], end: 14 },
  normal: { n: 'Full stick in normal law', ini: { kt: 260, ft: 12000, law: 'normal' }, thr: 'auto', p: [[0, 0, 0, 0], [1, 0, 0, 0], [1.4, 1, 0, 0], [8, 1, 0, 0], [8.6, 0, 0, 0]], end: 16 },
};
let SIMS = [], PIL = [], LOGS = [], REF = {}, SHADOW = null, res = null, msg = '';
const cur = () => SIMS[0], userFly = () => S.mode === 'fly' && S.who === 'user';
const refLost = id => { if (REF[id] === undefined) { const r = flyScn(id, 'ok', 60); REF[id] = r.L.rec ? Math.max(0, lostFt(r.L)) : 0; } return REF[id]; };
function reset() {
  res = null; msg = ''; S.t = 0; S.eMax = 0; S.fMax = 0; ST.lever = null; ST.sb = 0; ST.trim = 0; camReset = true; uiDirty = true; lastPanel = 0; PATH.dirty(); let L;
  if (S.mode === 'cmp') { const C = CMP[S.cmp]; L = C.t; S.scn = C.scn; SIMS = L.map(() => startScn(C.scn)); PIL = L.map(t => newPilot(t)); }
  else if (S.who === 'pose') { const o = Object.assign({ ft: 15000, law: 'altnp', thr: 'man' }, POSES[S.pose]), s = newPlane(o); s.scn = 'free'; s.lever = 0.4; s.athr = true; s.asym = 0; s.dist = 0; s.act = {}; s.sw = s.a > s.cf.sw * DEG; SIMS = [s]; PIL = [newPilot('none')]; }
  else if (S.who === 'run') { const r = RUNS[S.run], s = newPlane(Object.assign({ law: 'altnp', thr: r.thr || 'auto' }, r.ini)); if (r.lever) { s.thrMode = 'man'; s.lever = r.lever; } s.scn = 'free'; s.athr = !r.lever; s.asym = 0; s.dist = 0; s.act = {}; SIMS = [s]; PIL = [newPilot('none')]; }
  else { if (S.scn === 'free' && S.ini) SCN.free.ini = S.ini; SIMS = [startScn(S.scn)]; PIL = [newPilot(S.tech)]; }
  // Bis die Hand Autothrust trennt, hält er die alte Fahrt (Falle: Schub geht mit der Nase hoch auf voll)
  if (userFly()) { const s = cur(); s.thrMode = 'auto'; s.vt = SCN[S.scn].level ? s.kt : Math.max(210, s.kt); if (S.scn === 'decay' || S.scn === 'hightrim') s.thrMode = 'man'; SHADOW = newPilot('ok'); }
  LOGS = SIMS.map(newLog); SIMS.forEach(s => { s.hist = []; s.trk = 0; record(s); });
}
function record(s) { s.hist.push({ t: S.t, n: s.n, a: s.a / DEG, th: s.th / DEG, ph: s.ph / DEG, kt: s.kt, p: s.pos.slice(), R: s.R.slice(), w: s.a > s.cf.sw * DEG }); if (s.hist.length > 1400) s.hist.shift(); }
const runAt = (r, t) => { const P = r.p; let a = P[0], b = P[P.length - 1]; if (t <= a[0]) b = a; else if (t >= b[0]) a = b; else for (let i = 1; i < P.length; i++) if (t < P[i][0]) { a = P[i - 1]; b = P[i]; break; } const u = b[0] > a[0] ? (t - a[0]) / (b[0] - a[0]) : 0; return { x: lerp(a[1], b[1], u), y: lerp(a[2], b[2], u), ped: lerp(a[3], b[3], u) }; };

/* ---------- Starten ---------- */
function demo(id, tech) { S.mode = 'fly'; S.who = 'demo'; S.scn = id; S.tech = tech || 'ok'; S.phase = 'fly'; S.play = true; reset(); syncUi(); }
function compare(id) { S.mode = 'cmp'; S.who = 'demo'; S.cmp = id; S.q = CMP[id].q; S.phase = 'fly'; S.play = true; reset(); syncUi(); }
function hand(id) { S.mode = 'fly'; S.who = 'user'; S.scn = id; S.tries = 0; S.play = true; reset(); refLost(id); S.phase = id === 'wake' || id === 'free' ? 'fly' : 'ask'; askMsg = ''; syncUi(); }
function pose(k) { S.mode = 'fly'; S.who = 'pose'; S.pose = k; S.phase = 'fly'; S.play = false; reset(); syncUi(); }
function runScr(k) { S.mode = 'fly'; S.who = 'run'; S.run = k; S.phase = 'fly'; S.play = true; reset(); syncUi(); }
function replay() { if (S.mode === 'cmp') compare(S.cmp); else if (S.who === 'user') hand(S.scn); else if (S.who === 'pose') pose(S.pose); else if (S.who === 'run') runScr(S.run); else demo(S.scn, S.tech); }
// Ansage vor dem Flug: die Lage steht still, bis sie richtig benannt ist
const CALLS = [['high', 'Nose high'], ['low', 'Nose low'], ['stall', 'Stall'], ['none', 'No upset yet']];
let askMsg = '';
const WHY = { high: 'Pitch is above 25° nose up.', low: 'Pitch is below 10° nose down, or bank is above 45°.', stall: 'The stall warning is on. The stall comes first.', none: 'Pitch and bank are inside the limits.' };
function answer(k) {
  const c = SCN[S.scn].call; S.tries++;
  if (k === c || (k === 'stall' && SCN[S.scn].stalled)) { S.phase = 'fly'; askMsg = ''; S.play = true; } else askMsg = { high: 'Look at the pitch scale again.', low: 'Look at the horizon and the bank pointer again.', stall: 'Look for a red warning on the PFD.', none: 'Something is outside the limits here.' }[c === 'none' ? 'none' : c] || '';
  if (c === 'none' && k !== c) askMsg = 'Attitude is still normal. Look at the speed trend.'; syncUi();
}
// Die Hand greift ein: nur wenn von Hand geflogen wird
function takeOver() { if (S.mode !== 'fly' || S.who === 'user') return; if (S.who === 'demo' && S.phase === 'fly') { hand2(); } }
// Mitten in der Vorführung übernehmen
function hand2() { const s = cur(); S.who = 'user'; S.tries = 0; ST.lever = s.lever; ST.sb = s.sb; s.athr = false; s.thrMode = 'man'; SHADOW = newPilot('ok'); SHADOW.t = 9; if (SCN[S.scn].call) refLost(S.scn); S.play = true; syncUi(); }

/* ---------- Schritte ---------- */
const HS = 1 / 120; let acc = 0, recT = 0;
function advance(dt) {
  const man = userFly() && S.phase !== 'ask', r = S.who === 'run' && S.mode === 'fly' ? runAt(RUNS[S.run], S.t) : null, P0_ = PIL[0];
  stickStep(dt, man ? null : r ? r : S.mode === 'fly' && P0_ && S.phase !== 'ask' && S.who === 'demo' ? { x: P0_.x, y: P0_.y } : { x: 0, y: 0 });
  if (!S.play || S.phase === 'ask') return;
  acc = Math.min(0.25, acc + dt * S.slow);
  while (acc >= HS) {
    acc -= HS; S.t += HS; recT += HS;
    SIMS.forEach((s, i) => {
      if (s.dead) return; let st; if (s.scn !== 'free') scnEvent(s, s.scn, S.t);
      if (man) {
        if (ST.lever !== null) { if (s.athr) { s.athr = false; s.thrMode = 'man'; } s.lever += clamp(ST.lever - s.lever, -1.5 * HS, 1.5 * HS); } else if (s.thrMode === 'auto') s.lever = clamp((s.thr - idleT(s)) / (thrMax(s) - idleT(s)), 0, 1);
        s.sb += clamp(ST.sb - s.sb, -0.8 * HS, 0.6 * HS); s.ped = 0; st = { x: ST.x, y: ST.y, trim: ST.trim };
      } else if (r) { s.ped = r.ped; if (s.thrMode === 'auto') s.lever = clamp((s.thr - idleT(s)) / (thrMax(s) - idleT(s)), 0, 1); st = { x: r.x, y: r.y }; }
      else st = flyPilot(s, PIL[i], HS);
      step(s, st, HS); if (!s.fin_) logStep(LOGS[i], s, HS); s.dist += Math.hypot(s.v[0], s.v[2]) * HS;
      if (s.pos[1] < 3600 * FT) { s.dead = true; LOGS[i].crash = true; }
    });
    if (recT >= 0.1) { recT = 0; SIMS.forEach(s => { if (!s.dead) record(s); }); }
  }
  coachStep(dt); finish();
}
// Schattenpilot: sagt der Hand, was als Nächstes dran ist
function coachStep(dt) {
  if (!userFly() || !SHADOW || S.phase !== 'fly') return; const s = cur(), a = s.athr; SHADOW.t = a ? 1.6 : Math.max(SHADOW.t, 9); const o = pilotStep(s, SHADOW, dt); s.athr = a;
  if (S.scn === 'decay') { SHADOW.say = 'Thrust up, then watch the speed'; SHADOW.step = 5; } else if (a && S.t > 0.4) { SHADOW.say = 'Autothrust off'; SHADOW.step = 2; } else { SHADOW.say = o.say; SHADOW.step = o.step; }
}
function finish() {
  if (S.phase === 'done') { if (S.t > (S.tDone || 0) + 14) { S.play = false; syncUi(); } return; }
  const end = () => { S.phase = 'done'; S.tDone = S.t; SIMS.forEach(q => { q.fin_ = true; }); syncUi(); };
  if (S.who === 'run' && S.mode === 'fly') { if (S.t > RUNS[S.run].end) { S.play = false; S.phase = 'done'; syncUi(); } return; }
  if (S.mode === 'cmp') { if (LOGS.every(L => L.rec || L.crash) && S.t > Math.max(...LOGS.map(L => L.rec || 0)) + 1.5 || S.t > 62) { end(); S.play = false; syncUi(); } return; }
  const L = LOGS[0], none = S.who === 'demo' && ['none', 'back', 'thrust'].includes(S.tech), lim = none ? 45 : 90;
  if (L.crash) { S.play = false; end(); } else if (L.rec || S.t > lim) { if (!L.rec) S.play = false; end(); } else return;
  if (S.who === 'user' && S.scn !== 'free') res = judge(L, S.scn, refLost(S.scn), S.tries); syncUi();
}
