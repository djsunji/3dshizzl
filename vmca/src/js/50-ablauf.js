// Ablauf: Vorführung durch den Piloten, Flug von Hand (Pedal, Knüppel, Schubhebel, Segelstellung), Gleichgewicht mit den Reglern, Hinweise und Urteil.
let SIM = null, PIL = null, res = null, U = null;
const cur = () => SIM, userFly = () => S.mode === 'fly' && S.who === 'user';
// Hand am Steuer erst nach der Anfangsphase, die der Pilot fliegt (Startlauf bis zum Ausfall)
const inHand = () => userFly() && U && U.on && S.phase === 'fly';
function reset() {
  res = null; S.t = 0; S.phase = 'fly'; S.guess = ''; ST.lever = null; ST.pv = 0; ST.pk = 0; camReset = true; uiDirty = true; lastPanel = 0; acc = 0; recT = 0; windT = 0;
  SIM = startScn(S.scn, S.tech, S.side); PIL = newPilot(S.tech); SIM.hist = []; SIM.trk = 0; if (S.scn === 'high' || S.scn === 'heavy') SIM.prot = false;
  U = { on: false, t: 0, t0: 0, off: 0, vMin: 999, bd: 0, z: 0, h0: 0, bt: null, ix: 0, below: 0, wrong: false, stable: 0 }; record(SIM);
}
function record(s) { s.hist.push({ t: S.t, kt: s.kt, psi: s.psi / DEG, ph: s.ph / DEG, ped: s.dr / s.A.drMax * 100, h: (s.pos[1] - s.A.ha) / FT, p: s.pos.slice() }); if (s.hist.length > 1400) s.hist.shift(); }
function demo(id, tech, side) { S.mode = 'fly'; S.who = 'demo'; S.scn = id; S.tech = tech || 'ok'; S.side = side ? 1 : 0; S.play = true; reset(); syncUi(); }
function hand(id, side) { S.mode = 'fly'; S.who = 'user'; S.scn = id; S.tech = 'ok'; S.side = side === undefined ? (Math.random() < 0.5 ? 0 : 1) : side; S.play = true; reset(); syncUi(); }
function replay() { if (S.mode === 'bal') { S.play = true; syncUi(); } else if (S.who === 'user') hand(S.scn); else demo(S.scn, S.tech, S.side); }
function takeOver() {}

/* ---------- Gleichgewicht: die Regler führen, das Bild folgt weich ---------- */
const BS = { v: null, loss: 0 };
const balCfg = () => ({ ac: BAL.ac, side: BAL.side, lv: BAL.lv, feath: BAL.ac === 'da42' ? BAL.feath : 0, cg: BAL.cg, bank: BAL.bank, m: BAL.m, h: BAL.h, conf: 'to' });
function balSet(o) { if (o.ac && o.ac !== BAL.ac) { const c = std(o.ac); Object.assign(BAL, { ac: o.ac, side: 0, lv: 1, feath: 0, cg: 1, bank: 5, m: c.m, h: 0, kt: o.ac === 'da42' ? 90 : 130 }); BS.v = null; } for (const k in o) if (k !== 'ac') BAL[k] = k === 'x' ? o[k] : +o[k]; }
function balStr(t) { const o = {}; t.split(';').forEach(p => { const [k, v] = p.split('='); o[k] = v; }); return o; }
function balShow(o) { const nu = S.mode !== 'bal'; S.mode = 'bal'; S.phase = 'fly'; S.play = true; res = null; if (o) { const a = BAL.ac; balSet(o); if (a !== BAL.ac) camReset = true; } if (nu) { camReset = true; BS.v = null; S.t = 0; } syncUi(); }
// Regler auf die Ausgangslage: VMCA nach Zulassung
const balStd = ac => { BAL.ac = ''; balSet({ ac }); };
function balStep(dt) {
  const T_ = balCfg(); if (!BS.v || BS.v.ac !== T_.ac) { BS.v = Object.assign({}, T_, { kt: BAL.kt, sd: T_.side }); BS.loss = 0; SIM = newPlane({ ac: T_.ac, kt: BAL.kt, ft: Math.max(1700, BAL.h), side: T_.side, m: T_.m }); SIM.hist = []; BS.sd = T_.side; }
  if (BS.sd !== T_.side) { BS.sd = T_.side; BS.v.bank = 0; } const v = BS.v, k = dt ? 1 - Math.exp(-dt / 0.28) : 0; for (const q of ['lv', 'feath', 'cg', 'bank', 'm', 'h', 'kt']) v[q] += ((q === 'kt' ? BAL.kt : T_[q]) - v[q]) * k; v.side = T_.side;
  const s = SIM, A = s.A, e = balance(v, v.kt), sg = e.s, vm = vmc(v), def = Math.max(0, vm - v.kt); BS.loss += ((def > 0.4 ? clamp(4 + def * 1.7, 0, 32) : 0) - BS.loss) * (dt ? 1 - Math.exp(-dt / 0.7) : 0);
  const f = A.cf.to, a = clamp((e.cl - f.CL0) / A.CLa, -0.1, f.st * DEG), ph = sg * v.bank * DEG, psi = -e.b - sg * BS.loss * DEG; s.side = T_.side; s.dead = [T_.side === 0, T_.side === 1]; s.lv = [0, 0]; s.lv[1 - T_.side] = v.lv; s.lever = v.lv; s.thr = e.thr.slice(); s.dArea = e.dead.slice(); s.feath = [0, 0]; s.feath[T_.side] = v.feath; s.R = matOf(psi, a, ph); s.psi = psi; s.th = a; s.ph = ph; s.a = a; s.b = -psi; s.kt = v.kt; s.V = e.V; s.q = e.q; s.v = [e.V, 0, 0]; s.vv = 0; s.vd = 0; s.dr = e.dr; s.da = clamp(e.da, -1, 1); s.cg = v.cg; s.m = v.m; s.Nt = e.Nt; s.Yf = -e.q * A.S * finLin(A, e.b + A.tau * e.dr); s.beta0 = -Math.sin(ph); s.vs = vStall(A, 'to', v.m, 1 / Math.cos(ph)); s.stalled = e.stall; s.buf = e.stall ? 0.6 : 0; s.gear = s.gearTo = 0; s.ground = false; s.w = [0, 0, 0]; s.p = s.r = 0; s.vmc = vm; s.use = e.use; s.slip = e.b; s.ok = e.ok;
  s.pos[0] += S.play ? e.V * dt * S.slow : 0; s.pos[1] = Math.max(BAL.ac === 'a321' ? 700 : 520, v.h * FT); s.pos[2] = 0; s.trk = 0;
}

/* ---------- Schritte ---------- */
const HS = 1 / 120; let acc = 0, recT = 0;
function advance(dt) {
  if (S.mode === 'bal') { stickStep(dt, { x: 0, y: 0 }); if (S.play) S.t += dt * S.slow; balStep(dt); return; }
  const s = SIM, hd = inHand(); stickStep(dt, hd ? null : { x: PIL.x, y: PIL.y }); const kd = (ST.pk || 0); if (hd && kd) { ST.pv = clamp(ST.pv + kd * dt * 0.9, -1, 1); }
  if (!S.play) return; acc = Math.min(0.25, acc + dt * S.slow);
  while (acc >= HS) {
    acc -= HS; S.t += HS; recT += HS; let st; const hd = inHand();
    if (hd) st = userStep(s); else { SCN[S.scn].run(s, PIL, S.t, s.d); st = fly(s, PIL, HS); if (userFly() && S.phase === 'fly') handOver(s); }
    step(s, st, HS); if (hd) watch(s, HS); if (s.hit) { S.play = false; break; }
  }
  if (recT >= 0.1) { recT = 0; record(s); } finish(s);
}
// Die Hand übernimmt: beim Langsamfliegen nach einer Sekunde, sonst kurz nach dem Ausfall
function handOver(s) {
  const id = S.scn, go_ = id === 'slow' ? S.t > 1 : id === 'ga' ? S.t > 3.9 : id === 'cut' ? s.dead[S.side] : !!PIL.tf; if (!go_) return;
  U.on = true; U.h0 = s.pos[1]; U.psi0 = s.psi; ST.pv = s.ped; ST.lever = id === 'ga' ? 1 : s.lever; U.tg = id === 'cut' ? 90 : id === 'ga' ? 134 : id === 'slow' ? 60 : SCN[id].v2 || 0; ST.x = ST.y = 0; uiDirty = true; syncUi();
}
function userStep(s) {
  const jet = s.A.jet, gnd = S.scn === 'gnd'; s.lever += clamp(ST.lever - s.lever, -1.6 * HS, 1.6 * HS); for (let i = 0; i < 2; i++) if (!s.dead[i]) s.lv[i] = s.lever; let x = gnd ? 0 : ST.x, y = gnd ? 0 : ST.y;
  if (gnd && s.lever < 0.1) { s.brk = 1; s.spo = Math.min(1, s.spo + HS * 2); }
  // DA42: losgelassen hält eine Hilfe die Querlage, sonst wäre der Knüppel am Bildschirm kaum zu führen
  if (!jet && !gnd) { if (Math.abs(x) < 0.05) { if (U.bt === null) U.bt = Math.abs(s.ph) < 1 * DEG ? 0 : s.ph; const e = U.bt - s.ph; U.ix = clamp(U.ix + e * HS * 1.6, -0.9, 0.9); x = clamp(e * 2.6 + U.ix - (s.p || 0) * 0.9, -1, 1); } else { U.bt = null; x = clamp(x * 0.8 + U.ix, -1, 1); } }
  return { x, y: y * (jet ? 0.8 : 0.6), ped: ST.pv };
}
function watch(s, dt) {
  U.t += dt; const w = Math.atan2(Math.sin(s.psi), Math.cos(s.psi)) / DEG; U.off = Math.max(U.off, Math.abs(w)); U.vMin = Math.min(U.vMin, s.kt); U.z = Math.max(U.z, Math.abs(s.pos[2])); U.bd = Math.max(U.bd, -liveBank(s)); U.hMin = Math.min(U.hMin === undefined ? 1e9 : U.hMin, s.pos[1]);
  if (Math.abs(s.dr) > 0.97 * s.A.drMax) U.stop = true; if (s.kt < PUB[s.ac] + 1.5) U.below += dt; const good = S.scn === 'slow' ? U.stop && s.kt > 85 && s.lever > 0.95 && Math.abs(w) < 25 : false; U.stable = good ? U.stable + dt : 0; if (S.guess === '' && U.t > 14) S.guess = '-';
}
function feather(i) { const s = SIM; if (!inHand() || s.ac !== 'da42' || s.featherTo[i]) return; s.featherTo[i] = 1; if (!s.dead[i]) { s.dead[i] = true; s.lv[i] = 0; U.wrong = true; } syncUi(); }
function gearUp() { const s = SIM; if (!inHand() || s.ground) return; s.gearTo = s.gearTo ? 0 : 1; syncUi(); }
function answer(i) { S.guess = String(i); syncUi(); }

/* ---------- Hinweise für die Hand ---------- */
function coach(s) {
  const d = S.side, R_ = ['Left', 'Right'], live = 1 - d, w = Math.atan2(Math.sin(s.psi), Math.cos(s.psi)) / DEG, sg = d ? -1 : 1, use = sg * s.dr / s.A.drMax;
  if (U.wrong) return ['red', 'Wrong propeller feathered: no thrust left']; if (S.scn === 'gnd') return s.lever > 0.1 && s.d.kf < 100 && U.t < 2 ? ['red', 'Too slow to go on: thrust off'] : Math.abs(s.pos[2]) > 7 || Math.abs(w) > 3 ? ['amber', (s.pos[2] > 0 ? 'Left' : 'Right') + ' rudder, back to the centreline'] : ['green', 'Straight: hold it'];
  const e = balance(cfgOf(s, clamp(liveBank(s), -6, 8)), Math.max(40, s.kt)), need = e.use, turn = -sg * w;
  if (S.scn === 'slow') { if (!U.stop) return use < need - 0.15 || turn > 6 ? ['amber', 'More ' + R_[live].toLowerCase() + ' rudder'] : ['blue', s.kt > 82 ? 'Stick back a little: slow down' : 'Slower, until the rudder is at the stop']; return s.kt < 85 ? s.lever > 0.3 && turn > 8 ? ['red', 'Thrust back, nose down!'] : ['amber', 'Nose down, gain speed'] : s.lever < 0.95 ? ['blue', 'Full power again, with rudder'] : ['green', 'Recovered: hold it']; }
  if (s.kt < PUB[s.ac] + 2 && turn > 8) return ['red', 'Thrust back, nose down!']; if (use < -0.05) return ['red', 'Wrong foot: ' + R_[live].toLowerCase() + ' rudder!']; if (use < need - 0.14 || turn > 9 && use < 0.97) return ['red', 'More ' + R_[live].toLowerCase() + ' rudder']; if (use > need + 0.2 && turn < 2) return ['amber', 'Less rudder'];
  if (s.kt < U.tg - 5) return ['amber', 'Nose down: hold ' + U.tg + ' kt']; if (s.lever < 0.95) return ['amber', 'Full thrust']; const b = liveBank(s); if (b < 1) return ['amber', 'Bank a little to the ' + R_[live].toLowerCase()]; if (b > 8) return ['amber', 'Too much bank'];
  if (s.gearTo && s.vv > 0.3 && U.t > 3) return ['blue', 'Climbing: gear up']; if (s.ac === 'da42' && !s.featherTo[d] && U.t > 6) return ['blue', 'Which engine is dead? Feather it']; if (s.kt > U.tg + 9) return ['blue', 'Nose up: hold ' + U.tg + ' kt']; return ['green', 'Good. Hold ' + U.tg + ' kt'];
}

/* ---------- Ende und Urteil ---------- */
function done(s) { S.phase = 'done'; S.tDone = S.t; if (userFly()) res = judge(s); syncUi(); }
function finish(s) {
  if (S.phase === 'done') { if (S.play && (S.t > S.tDone + (userFly() || PIL.halt ? 0.25 : 7) || s.hit)) { S.play = false; syncUi(); } return; }
  if (s.hit) { done(s); return; }
  if (!userFly()) { if (PIL.end || S.t > SCN[S.scn].end) done(s); return; }
  if (!U.on) return; const id = S.scn, w = Math.abs(s.psi / DEG); if (id === 'gnd' ? Math.abs(s.pos[2]) > 34 || (s.lever < 0.1 ? s.V < 3 : U.t > 8) : id === 'slow' ? U.stable > 4 || U.t > 80 || w > 120 : U.t > (id === 'tod' ? 40 : id === 'ga' ? 28 : 34) || w > 120) done(s);
}
function judge(s) {
  const id = S.scn, L = [], add = (ok, y, n) => L.push([ok, ok ? y : n]), up = (s.pos[1] - U.h0) / FT, vp = PUB[s.ac];
  if (s.hit) add(false, '', 'You flew into the ground');
  if (id === 'gnd') { add(U.z <= 9.14, `Stayed within ${Math.round(U.z / FT)} ft of the centreline`, `${Math.round(U.z / FT)} ft off the centreline, limit 30 ft`); add(s.lever > 0.1 === s.d.kf > 100, s.d.kf > 100 ? 'Take-off continued above VMCG' : 'Take-off rejected below VMCG', s.d.kf > 100 ? 'Above VMCG you could have kept it straight with rudder' : 'Below VMCG only reducing thrust helps'); }
  else {
    add(U.off <= 20, `Heading held within ${Math.round(U.off)}°`, `Heading ran off by ${Math.round(Math.min(180, U.off))}°, limit 20°`);
    if (id === 'slow') { add(!!U.stop, 'Rudder reached the stop', 'You never reached full rudder'); add(U.stable > 3.9, 'Speed and power restored', 'Not recovered to 85 kt with full power'); const l = (U.h0 - s.pos[1]) / FT; add(l < 400, `Height lost: ${fmt(Math.max(0, l))} ft`, `${fmt(l)} ft lost`); }
    else { add(U.vMin >= vp, `Never below VMCA (lowest ${Math.round(U.vMin)} kt)`, `Slowest speed ${Math.round(U.vMin)} kt, VMCA is ${vp} kt`); add(U.bd < 10, 'No steep bank to the dead engine', `Banked ${Math.round(U.bd)}° to the dead engine`); add(up > 0 && !s.hit, `Climbed ${fmt(up)} ft`, `Lost ${fmt(-up)} ft`); if (id !== 'cut') add(s.gear < 0.5, 'Gear up', 'Gear still down'); }
    if (s.ac === 'da42' && id !== 'slow') add(!U.wrong && s.featherTo[S.side], 'Dead propeller feathered', U.wrong ? 'You feathered the good engine' : 'Dead propeller not feathered');
    if (id !== 'slow') add(S.guess === String(S.side), 'Dead engine identified', S.guess === '-' || S.guess === '' ? 'Dead engine not named' : `It was the ${sideN(S.side)} engine`);
  }
  return { ok: L.every(q => q[0]), some: L.filter(q => !q[0]).length <= 2 && !s.hit && !U.wrong, list: L };
}
