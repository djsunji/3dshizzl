// Ablauf: Regler, Vorführung oder Handflug. SIM ist immer das Flugzeug, das gerade zu sehen ist.
let camReset = true, res = null;
const isTask = () => S.src === 'task', TD = { ft: 0, M: 0, m: 0, bank: 0, cg: 0, isa: 0 };
function targets() { return { ft: S.ft, M: S.M, m: S.m, bank: S.bank, cg: S.cg, isa: S.isa }; }
function setSim() { const o = { ac: S.ac, ft: D.ft, M: D.M, m: D.m, bank: D.bank, cg: D.cg, isa: D.isa }, t = SIM && S._t || 0; SIM = newSim(o); SIM.tB = S.bank; SIM.x = S._x || 0; const gz = S.gust >= 0 ? Math.sin(Math.PI * clamp(S.gust / 2.4, 0, 1)) * (S.gustW || 0.35) : 0; if (gz) { SIM.n += gz; refresh(SIM); SIM.nb = SIM.nb; } }
// Reglerwerte setzen: eased führt sie weich nach
function setPose(o, hard) {
  const was = S.src, ac = S.ac; Object.assign(S, o); S.src = 'set'; S.phase = 'fly'; res = null; if (was !== 'set' && SIM.ac === S.ac && !hard) D = { ft: SIM.ft, M: SIM.M, m: SIM.m, bank: SIM.bank, cg: SIM.cg, isa: SIM.isa }; else if (!D || hard || ac !== S.ac || was !== 'set') D = targets(); S.play = true; HISTORY.length = 0; setSim(); syncUi();
}
function startRun(id) { S.src = 'run'; S.run = id; S.phase = 'fly'; S.play = true; S.gust = -1; res = null; const r = RUN[id]; SIM = newSim(r.ini); SIM.boost = !!r.boost; S.ac = SIM.ac; HISTORY.length = 0; recT = 0; keepSet(); syncUi(); }
function startTask(id) { S.src = 'task'; S.task = id; S.phase = 'fly'; S.play = true; S.gust = -1; res = null; SIM = newTask(id); S.ac = SIM.ac; HISTORY.length = 0; recT = 0; keepSet(); syncUi(); }
function keepSet() { S.ft = SIM.ft; S.M = SIM.M; S.m = SIM.m; S.bank = SIM.bank; S.cg = SIM.cg; S.isa = SIM.isa; D = null; }
function replay() { if (S.src === 'run') startRun(S.run); else if (isTask()) startTask(S.task); else gust(); }
function gust(w) { S.gustW = w || 0.35; S.gust = 0; S.play = true; syncUi(); }
const HS = 1 / 60; let acc = 0, recT = 0;
const warp = () => S.src === 'run' ? RUN[S.run].warp || 1 : isTask() ? TASK[S.task].warp || 1 : 1;
function advance(dt) {
  if (S.view === 'chart') { const c = S.ch; if (c.u < 1) { c.u = calm() ? 1 : Math.min(1, c.u + dt / 3.2); BDK = ''; } return; }
  if (S.src === 'set') {
    if (S.gust >= 0 && S.play) { S.gust += dt; if (S.gust > 2.4) S.gust = -1; } const e = 1 - Math.exp(-dt / 0.28), T_ = targets(); let mv = S.gust >= 0 || S._g !== S.gust; S._g = S.gust; if (!D) D = T_; for (const k in T_) { const d = T_[k] - D[k]; if (Math.abs(d) > 1e-6) { D[k] = Math.abs(d) < Math.abs(T_[k]) * 1e-4 + 1e-6 ? T_[k] : D[k] + d * e; mv = true; } }
    if (S.play) { S._x = (S._x || 0) + SIM.V * dt; SIM.x = S._x; } if (mv) setSim(); return;
  }
  if (!S.play || S.phase === 'done') return; acc = Math.min(0.5, acc + dt * S.slow * warp());
  while (acc >= HS) {
    acc -= HS; recT += HS; if (S.src === 'run') { runStep(SIM, RUN[S.run], HS); if (SIM.t >= RUN[S.run].end) { S.phase = 'done'; S.play = false; syncUi(); break; } }
    else { taskStep(SIM, HS); if (SIM.task.done) { res = judge(SIM); S.phase = 'done'; S.play = false; syncUi(); break; } }
    if (recT > 0.25 * warp()) { recT = 0; HISTORY.push([SIM.M, SIM.ft, SIM.n]); if (HISTORY.length > 360) HISTORY.shift(); }
  }
}
/* ---------- Handgriffe im Reiter Fly ---------- */
function cmd(k, d) {
  if (!isTask() || S.phase === 'done') return; const s = SIM, u2 = s.ac === 'u2';
  if (k === 'M') { s.auto = true; s.tM = clamp(Math.round((s.tM + d * (u2 ? 0.005 : 0.01)) * 1000) / 1000, 0.5, 0.86); } if (k === 'ft') s.tFt = clamp(s.tFt + d * (u2 ? 500 : 1000), u2 ? 60000 : 25000, u2 ? 74000 : 41000); if (k === 'b') s.tB = clamp(s.tB + d * 5, -45, 45); syncUi();
}
