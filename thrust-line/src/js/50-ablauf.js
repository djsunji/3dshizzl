// Ablauf: Flug aufstellen, wer fliegt (Pilot nach Lehrbuch oder mit Fehler, die Hand, oder nur der Schub), Schritte der Rechnung, Verlauf,
// Ansage für die Hand, Schlussblatt. Dazu das Gleichgewicht mit Reglern.
let SIMS = [], PIL = [], LOGS = [], res = null, COACH = { k: 0, t: '' };
const cur = () => SIMS[0], userFly = () => S.mode === 'fly' && S.who === 'user', canFly = () => S.mode === 'fly' && S.who !== 'run' && S.phase === 'fly', cmpRun = () => S.mode === 'cmp' && !!CMP[S.cmp].run;
const mark = s => { s.f = forces(s.A, { a: s.a, qr: 0, V: s.V, h: s.pos[1], tu: s.tu, de: s.de, T: s.thr, cg: s.cg, conf: s.conf, gear: s.gear, straight: s.straight }); s.f0 = s.f; s.de0 = s.de; s.tu0 = s.tu; s.hist = []; return s; };
function reset() {
  res = null; S.t = 0; Object.assign(ST, { lever: null, sw: 0, hy: 0, y: 0, drag: false }); uiDirty = true; lastPanel = 0; PATH.dirty(); COACH = { k: 0, t: '' };
  if (S.mode === 'lab') { SIMS = [labPlane()]; PIL = [newPilot('none')]; }
  else if (S.mode === 'cmp') { const C = CMP[S.cmp]; if (C.run) { S.scn = ''; SIMS = C.ac.map((a, i) => startRun(C.run, a, C.over ? C.over[i] : undefined)); PIL = C.ac.map(() => newPilot('ok')); } else { S.scn = C.scn; SIMS = C.t.map(() => startScn(C.scn)); PIL = C.t.map(t => newPilot(t)); } }
  else if (S.who === 'run') { S.scn = ''; SIMS = [startRun(S.run, S.ac, S.over || undefined)]; PIL = [newPilot('ok')]; }
  else { SIMS = [startScn(S.scn)]; PIL = [newPilot(S.tech)]; }
  SIMS.forEach(s => { if (S.mode !== 'lab') mark(s); }); LOGS = SIMS.map(newLog); SIMS.forEach(record); ST.y = S.mode === 'fly' ? yOf(cur()) : 0; ST.hy = toH(ST.y);
}
function record(s) { s.hist.push({ t: S.t, th: s.th / DEG, th0: s.th0 / DEG, kt: s.kt, g: s.gam / DEG, de: s.de, a: s.a / DEG, lv: clamp(s.thr / s.f.Tm, 0, 1), p: s.pos.slice(), R: s.R.slice(), w: s.sw }); if (s.hist.length > 1900) s.hist.shift(); }

/* ---------- Gleichgewicht ---------- */
const labKt = id => { const A = AC[id], c = LAB.conf; return [Math.ceil(vswAt(A, c, A.ft * FT) * (A.jet ? 1.02 : 1.06) / 5) * 5, id === 'a321' ? (c ? 180 : 330) : id === 'pc24' ? (c ? 170 : 270) : c ? 85 : 120]; };
function labPlane() {
  const A = AC[LAB.ac], [k0, k1] = labKt(LAB.ac), kt = clamp(LAB.kt || A.kt[LAB.conf], k0, k1), cg = LAB.cg || A.cg, h = A.ft * FT, o = { kt, conf: LAB.conf, cg, h, straight: LAB.straight }, b = solve(A, o), s = newPlane(LAB.ac, { kt, conf: LAB.conf, cg, straight: LAB.straight }), Ti = idleT(A, b.V, h), T_ = Ti + (b.f.Tm - Ti) * LAB.T;
  LAB.kt = kt; const tu = b.tu + (LAB.tr || 0), r = solve(A, Object.assign({ tu, T: T_ }, o)); s.f0 = b.f; s.de0 = 0; s.tu0 = b.tu; s.need = r.de; s.ok = r.ok; s.tu = tu; s.lever = LAB.T; s.thr = T_; s.de = clamp(r.de, -elDn(A, tu), elUp(A, tu)); s.dc = s.de; s.stop = r.ok ? 0 : r.de < 0 ? -1 : 1; s.a = r.a; s.gam = r.gam; s.th = r.gam + r.a; s.f = r.f; s.lvl = b; s.hist = []; fill(s); s.vv = 0; return s;
}
function labSet(o) { if (o.ac && o.ac !== LAB.ac) Object.assign(LAB, { kt: 0, cg: 0, tr: 0, straight: false }); if (o.conf !== undefined && o.conf !== LAB.conf) LAB.kt = 0; Object.assign(LAB, o); if (S.mode !== 'lab') return; const p = cur(), s = labPlane(); if (p && p.id === s.id) { s.pos = p.pos; s.from = { th: p.th, thr: p.thr, de: p.de }; s.to = { th: s.th, thr: s.thr, de: s.de }; s.k = 0; } SIMS = [s]; LOGS = [newLog(s)]; record(s); uiDirty = true; lastPanel = 0; }
function labStep(dt) { const s = cur(); if (S.play) s.pos[0] += s.V * dt; if (!s.from || s.k >= 1) return; s.k = Math.min(1, s.k + dt / 0.5); const u = s.k * s.k * (3 - 2 * s.k); for (const k of ['th', 'thr', 'de']) s[k] = lerp(s.from[k], s.to[k], u); const v = s.vv; fill(s); s.vv = v; }

/* ---------- Starten ---------- */
const go_ = o => { Object.assign(S, { phase: 'fly', play: true, over: null }, o); reset(); syncUi(); };
function demo(id, tech) { go_({ mode: 'fly', who: 'demo', scn: id, tech: tech || 'ok' }); }
function hand(id) { go_({ mode: 'fly', who: 'user', scn: id }); if (id === 'stall') ST.lever = 0; if (id === 'tot') ST.lever = cur().lever; }
function runScr(k, ac, over) { go_({ mode: 'fly', who: 'run', run: k, ac: ac || 'a321', over: over || null }); }
function compare(id) { S.q = CMP[id].q; go_({ mode: 'cmp', who: 'demo', cmp: id }); }
function lab(o) { Object.assign(LAB, { ac: 'a321', T: 1, kt: 0, cg: 0, conf: 0, tr: 0, straight: false }, o || {}); go_({ mode: 'lab', who: 'run', scn: '' }); }
function replay() { if (S.mode === 'lab') return; if (S.mode === 'cmp') compare(S.cmp); else if (S.who === 'user') hand(S.scn); else if (S.who === 'run') runScr(S.run, S.ac, S.over); else demo(S.scn, S.tech); }
// Mitten in der Vorführung übernehmen
function takeOver() { if (!canFly() || S.who === 'user') return; const s = cur(); S.who = 'user'; ST.lever = s.lever; ST.y = yOf(s); ST.hy = toH(ST.y); S.play = true; syncUi(); }

/* ---------- Schritte ---------- */
const HS = 1 / 120; let acc = 0, recT = 0;
function advance(dt) {
  if (S.play) propA = (propA + dt * 13) % (TAU * 50); if (S.mode === 'lab') { labStep(dt); stickStep(dt, yOf(cur())); return; }
  const man = userFly() && S.phase === 'fly'; if (man) stickStep(S.play ? dt : 0, lockStick() ? 0 : null); if (!S.play) return;
  acc = Math.min(0.25, acc + dt * S.slow);
  while (acc >= HS) {
    acc -= HS; S.t += HS; recT += HS;
    SIMS.forEach((s, i) => {
      if (s.dead) return; let u; if (man) u = { de: lockStick() ? 0 : deOf(s, ST.y), trim: ST.sw, lever: ST.lever === null ? undefined : ST.lever }; else if (S.who === 'run' || cmpRun()) { u = runInput(s, PIL[i], HS); PIL[i].o = u; } else u = flyPilot(s, PIL[i], HS);
      step(s, u, HS); if (!s.fin_) logStep(LOGS[i], s, HS); if (s.scn && !s.fin_) goal(s, LOGS[i], HS); if (tooFar(s)) { s.dead = true; if (!s.fin_) LOGS[i].crash = true; }
    });
    if (recT >= 0.1) { recT = 0; SIMS.forEach(s => { if (!s.dead) record(s); }); }
  }
  if (!man) stickStep(dt, yOf(cur())); if (man) coachStep(cur()); finish();
}
// Was die Hand als Nächstes tun soll, aus dem Zustand gelesen
function coachStep(s) {
  const C = SCN[S.scn], e = s.t - C.at, say = (k, t) => { COACH.k = k; COACH.t = t; }, th = s.th / DEG, id = S.scn, trimmed = Math.abs(s.de) < 1.5;
  if (id === 'ga' || id === 'galake') { if (e < 0) return say(0, 'Hold the approach path'); if (s.lever < 0.9) return say(1, 'Go around: full thrust'); const d = th + s.qr / DEG * 0.9 - C.th; if (d > 2) return say(2, `Push: stop at ${C.th}°`); if (d < -3) return say(3, `Pull gently to ${C.th}°`); return trimmed ? say(4, `Good. Hold ${C.th}°`) : say(3, 'Trim: nose ' + (s.de < 0 ? 'down' : 'up')); }
  if (id === 'trim') { if (e < 0) return say(0, 'Hold the altitude'); if (s.stop < 0 && s.lever > 0.75) return say(1, 'Thrust back a little, keep pushing'); if (s.tu > 1.5) return say(2, 'Push, and trim nose down'); if (s.lever < 0.5) return say(1, 'Add some thrust'); return s.kt < 138 ? say(3, 'Let the speed rise') : trimmed ? say(4, 'Good. Hold it') : say(3, 'Trim: nose ' + (s.de < 0 ? 'down' : 'up')); }
  if (id === 'stall') { const L = LOGS[0]; if (L.stall < 0.3) return say(0, 'Idle thrust: hold the altitude'); if (s.a > (s.A.st - 5) * DEG) return say(1, 'Push until the warning stops'); if (s.lever < 0.55 && s.kt < 185) return say(2, 'Now add thrust smoothly'); return s.gam < -1.2 * DEG ? say(3, s.a > (s.A.st - 5.5) * DEG ? 'Wait, speed first' : 'Level off gently') : say(4, 'Good. Hold it'); }
  const H = s.hist, r = s.gam / DEG - (H[H.length - 11] || H[0]).g, L = LOGS[0]; if (L.gOsc < 1.4 && s.t > 25) return say(4, 'Steady. Well done'); return r > 0.12 ? say(2, 'Nose is rising: thrust back') : r < -0.12 ? say(2, 'Nose is falling: thrust up') : say(3, 'Back to the middle, wait');
}
const tMax = () => S.mode === 'cmp' ? (CMP[S.cmp].end || SCN[CMP[S.cmp].scn].end) : S.who === 'run' ? RUNS[S.run].end : S.who === 'user' ? (S.scn === 'tot' ? 200 : 70) : SCN[S.scn].end;
function finish() {
  if (S.phase === 'done') return; const L = LOGS[0], end = () => { S.phase = 'done'; S.play = false; SIMS.forEach(q => { q.fin_ = true; }); };
  if (S.mode === 'cmp') { if (S.t > tMax() || SIMS.every(q => q.dead)) end(); else return; }
  else if (S.who === 'run') { if (S.t > tMax() || L.crash) end(); else return; }
  else if (L.crash || S.t > tMax() || S.who === 'user' && L.rec && S.t > L.rec + 2) end(); else return;
  if (S.who === 'user') res = judge(L, cur()); syncUi();
}
