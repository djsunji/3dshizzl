// Ablauf: Vorführung aufstellen, wer fliegt (Pilot richtig oder falsch oder die Hand), Schritte der Rechnung, Verlauf, Ansage für die Hand,
// Schlussblatt. Dazu das Flugzeug mit festem Anstellwinkel und Reglern.
let SIMS = [], PIL = [], LOGS = [], REF = {}, res = null, COACH = { k: 0, t: '' };
const cur = () => SIMS[0], userFly = () => S.mode === 'fly' && S.who === 'user', canFly = () => S.mode === 'fly' && S.phase === 'fly' && !PR.on;
const blindAoa = () => S.hidden && S.phase === 'fly' || PR.on && PR.kind === 'which' && !PR.a2;
const refLost = id => { if (REF[id] === undefined) { const r = flyScn(id === 'tab' ? 'chute' : id, 'ok', 120); REF[id] = r.L.rec ? lostFt(r.L) : 4000; } return REF[id]; };
function reset() {
  res = null; S.t = 0; Object.assign(ST, { lever: null, st: 0, chute: '', hy: 0, y: 0, drag: false, touched: false, free: false }); uiDirty = true; lastPanel = 0; PATH.dirty(); CHUTE.reset(); COACH = { k: 0, t: '' };
  if (S.mode === 'lab') { SIMS = [labPlane()]; PIL = [newPilot('none')]; }
  else if (S.mode === 'cmp') { const C = CMP[S.cmp]; SIMS = C.t.map((t, i) => { const v = C.over && C.over[i] || {}, s = startScn(C.scn[i], v); s.noTrim = v.noTrim; return s; }); PIL = C.t.map(t => newPilot(t)); }
  else { SIMS = [startScn(S.scn, S.over)]; PIL = [newPilot(S.who === 'user' ? 'ok' : S.tech)]; }
  LOGS = SIMS.map(newLog); SIMS.forEach(s => { s.hist = []; record(s); }); ST.y = yOf(cur().de); ST.hy = toH(ST.y); if (S.mode !== 'lab') skipAhead();
}
// Den langen langsamen Ausflug überspringen: jedes Flugzeug beginnt LEAD Sekunden vor seinem Ereignis (Rüttler, Drücker oder Abriss)
const LEAD = 9, clone = o => JSON.parse(JSON.stringify(o));
function skipAhead() {
  SIMS = SIMS.map((s0, i) => { const P0 = s0.P, h = 1 / 60, fly = (s, P, T_) => { for (let n = 0; n < T_ / h; n++) { step(s, flyPilot(s, P, h), h); if (EV(s)) return s.t; } return s.t; }, cp = s => { const c = clone(s); c.P = P0; return c; }, te = fly(cp(s0), clone(PIL[i]), 90); fly(s0, PIL[i], Math.max(0, te - LEAD)); s0.t = 0; s0.hist = []; s0.pos[0] = 0; return s0; }); LOGS = SIMS.map(newLog); SIMS.forEach(record);
}
function record(s) { s.hist.push({ t: S.t, th: s.th / DEG, kt: s.kt, a: s.a / DEG, de: s.de, p: s.pos.slice(), vs: s.vv }); if (s.hist.length > 1900) s.hist.shift(); }

/* ---------- Regler: fester Anstellwinkel, stetiger Gleitflug ohne Schub ---------- */
function labPlane() {
  const h = 14000 * FT, r = glide(LAB.pl, LAB.a, h), s = newPlane({ pl: LAB.pl, ft: 14000, kt: 160, cg: LAB.cg / 100, st: LAB.st, drv: LAB.drv, pus: false }); s.a = LAB.a * DEG; s.gam = r.gam; s.th = r.th; s.V = r.V; s.kt = r.kt; s.de = Math.max(LAB.de, -pushMax(s.P, LAB.drv, LAB.a)); s.want = LAB.de; s.st = LAB.st; fill(s); s.cmS = cmOf(s.pl, LAB.a, s.de, s.st, s.cg); s.hist = []; return s;
}
const LK = ['a', 'gam', 'th', 'V', 'kt', 'de', 'want', 'st', 'cmS', 'cg'];
function labSet(o) { Object.assign(LAB, o); if (S.mode !== 'lab') return; const p = cur(), s = labPlane(); if (p && p.pl === s.pl) { s.from = {}; s.to = {}; LK.forEach(k => { s.from[k] = p[k]; s.to[k] = s[k]; }); s.pos = p.pos.slice(); s.k = 0; } SIMS = [s]; LOGS = [newLog(s)]; record(s); uiDirty = true; }
function labStep(dt) {
  const s = cur(); if (S.play) s.pos[0] += s.V * dt; s.t += dt; if (s.from && s.k < 1) { s.k = Math.min(1, s.k + dt / 1.1); const u = s.k * s.k * (3 - 2 * s.k); for (const k of LK) s[k] = lerp(s.from[k], s.to[k], u); } fill(s);
}

/* ---------- Starten ---------- */
const go0 = o => { Object.assign(S, { hidden: false, phase: 'fly', play: true, over: undefined }, o); reset(); syncUi(); };
function demo(id, tech, over) { go0({ mode: 'fly', who: 'demo', scn: id, tech: tech || 'ok', over }); }
function compare(id) { S.q = CMP[id].q; go0({ mode: 'cmp', who: 'demo', cmp: id }); }
function hand(id) { const rnd = id === 'rnd', L = ['shaker', 'pusher', 'deep', 'trim', 'low']; go0({ mode: 'fly', who: 'user', hidden: rnd, pick: id, scn: rnd ? L[Math.floor(Math.random() * L.length)] : id }); refLost(S.scn); }
function lab(o) { Object.assign(LAB, LAB0, o || {}); go0({ mode: 'lab', who: 'demo' }); }
function replay() { if (S.mode === 'lab') return; if (S.mode === 'cmp') compare(S.cmp); else if (S.who === 'user') hand(S.pick || S.scn); else demo(S.scn, S.tech, S.over); }
// Mitten in der Vorführung übernehmen
function takeOver() { if (!canFly() || S.who === 'user') return; const s = cur(); S.who = 'user'; S.pick = S.scn; ST.lever = s.lever; ST.touched = true; ST.y = yOf(s.want === undefined ? s.de : s.want); ST.hy = toH(ST.y); refLost(S.scn); S.play = true; syncUi(); }

/* ---------- Schritte ---------- */
const HS = 1 / 60; let acc = 0, recT = 0;
// Die Hand: bis zum Griff fliegt der Kollege, nach dem Abriss lässt er los und nur noch die Hand zählt
function handInput(s, P, dt) {
  const L = LOGS[0], u = {}; if (!ST.touched && !L.ev) return flyPilot(s, P, dt); u.lever = ST.lever !== null ? ST.lever : L.ev ? undefined : 0; u.st = ST.st; if (ST.chute) u.chute = ST.chute; if (SCN[s.scn].back === 'trim' && !L.ev) u.st = 1;
  if (s.pu && ST.touched && !ST.drag) { u.de = -14; ST.y = yOf(-14); ST.hy = toH(ST.y); } else if (!ST.touched) { u.de = s.de * (1 - Math.min(1, dt * 1.5)); ST.y = yOf(u.de); ST.hy = toH(ST.y); } else { u.de = deOf(ST.y); if (s.pu && ST.y > 0.1) u.fight = true; } P.say = ''; return u;
}
function advance(dt) {
  if (S.mode === 'lab') { labStep(dt * S.slow); stickStep(dt, yOf(cur().want)); return; }
  const man = userFly() && S.phase === 'fly'; if (man && S.play && ST.touched) stickStep(dt, null); if (!S.play) return; acc = Math.min(0.25, acc + dt * S.slow);
  while (acc >= HS) {
    acc -= HS; S.t += HS; recT += HS;
    SIMS.forEach((s, i) => { if (s.dead) return; const u = man ? handInput(s, PIL[i], HS) : flyPilot(s, PIL[i], HS); s.u = u; step(s, u, HS); if (!s.fin_) logStep(LOGS[i], s, u, HS); if (tooFar(s)) { s.dead = true; if (!s.fin_) LOGS[i].crash = true; } });
    if (recT >= 0.15) { recT = 0; SIMS.forEach(s => { if (!s.dead) record(s); }); }
  }
  if (!man) stickStep(dt, yOf(cur().want === undefined ? cur().de : cur().want)); else coachStep(cur());
  if (PR.on && PR.kind === 'which' && !PR.a2 && LOGS[0].ev && S.t > LOGS[0].ev + PR.st.stop) { S.play = false; syncUi(); prDraw(); } finish();
}
// Was die Hand als Nächstes tun soll, aus dem Zustand gelesen
function coachStep(s) {
  const L = LOGS[0], a = s.a / DEG, say = (k, t) => { COACH.k = k; COACH.t = t; }; if (!L.ev) { say(0, PIL[0].say || 'Speed falls'); return; }
  // Einmal unter 9°: der Flügel trägt wieder, danach heisst ein grosser Winkel nur noch «weniger ziehen»
  if (a < 9) COACH.low = true; else if (a > 17) COACH.low = false; if (COACH.low && a > 11 && a <= 17 && !s.pu) { say(6, 'Ease the pull: too close to the shaker'); return; }
  if (!COACH.low && a > 9) {
    if (s.pu) { say(2, ST.drag && ST.y > 0.1 ? 'Do not pull: let the pusher work' : 'The pusher works: let it push'); return; } if (s.want > -15) { say(2, a > 20 ? 'Full push' : 'Push: lower the nose'); return; }
    if (s.st > 4 && a > 18) { say(3, 'Hold the push and trim nose-down'); return; } if (a > 22 && s.t - L.ev > 14 && (s.drv === 'tab' || L.deep > 12) && !s.chute) { say(4, 'No answer? Release the tail parachute'); return; } say(2, a > 20 ? 'Hold the full push, be patient' : 'Hold it until the wing flies'); return;
  }
  if (s.chute === 1) { say(4, s.kt > 130 ? 'Cut the parachute' : 'Parachute holds the nose down'); return; } const v = vsOf(s.P) * 1.2; if (s.kt < v && s.gam < -4 * DEG) { say(5, s.lever < 0.6 ? 'Thrust up, let the speed build' : 'Let the speed build up'); return; } if (s.gam < -4 * DEG) { say(6, 'Raise the nose gently, stay below 12°'); return; } say(7, s.kt < v ? 'Level: add thrust' : 'Level. Well flown');
}
function finish() {
  if (S.phase === 'done') { if (S.t > (S.tDone || 0) + 8) { S.play = false; syncUi(); } return; } const end = () => { S.phase = 'done'; S.tDone = S.t; SIMS.forEach(q => { q.fin_ = true; }); };
  if (S.mode === 'cmp') { if (LOGS.every(L => L.rec || L.crash) || S.t > CMP[S.cmp].end) { end(); S.play = false; syncUi(); } return; }
  const L = LOGS[0], lim = L.ev ? L.ev + (S.who === 'user' ? 100 : 55) : 70; if (L.crash) { S.play = false; end(); } else if (L.rec || S.t > lim) { if (!L.rec) S.play = false; end(); } else return;
  if (S.who === 'user') res = L.ev ? judge(L, cur(), refLost(S.scn)) : { ok: true, rec: true, none: true, list: [[true, 'The wing never stalled']] }; syncUi();
}
