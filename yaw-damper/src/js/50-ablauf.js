// Ablauf: Flug aufstellen, Schritte der Rechnung (auch mit der Hand), Schalter im laufenden Flug, Böen von selbst, Ansage und Auswertung.
let SIMS = [], res = null, uiDirty = true, lastPanel = 0;
const cur = () => SIMS[0], userFly = () => S.who === 'user' && (S.mode === 'yd' || S.mode === 'mt');
const HAND = { whl: 0, ped: 0, y: 0, lever: null, keys: {}, drag: '' };
function record(s) { s.hist.push(s.k === 'yd' ? { t: s.t, ph: s.ph, ps: s.ps, th: s.th, b: (s.b + s.gust) / DEG, r: s.r / DEG, cm: -(s.cU + s.cL) / 2 / DEG, d: -(s.dU + s.dL) / 2 / DEG, ay: s.ayT, p: s.pos.slice() } : { t: s.t, M: s.M, th: s.th, F: s.F, mt: s.mt, kt: s.kt, p: s.pos.slice() }); if (s.hist.length > 1900) s.hist.shift(); }
function mk(ac, o) {
  let s; if (ac === 'yd') { s = newYaw({ fc: o.fc, up: o.up, lo: o.lo, wash: o.wash, dih: o.dih, fault: o.fault }); s.plan = o; s.psL = 0; } else { s = newMach({ M: o.M, mach: o.mach }); s.plan = o; } s.hist = []; s.last = -99; s.quiet = 0; record(s); return s;
}
function lvlPlane() { const s = newMach({ M: LV.M, mach: LV.mach }), t = LVC(LV.mach).t, r = level(LV.M, 33000 * FT, { tu: t, mt: s.mt }); s.tu = t; s.de = r.de; s.F = r.F; s.a = s.th = r.a; s.cp = cpOf(s.M, 0.45); s.hist = []; record(s); return s; }
function reset() {
  res = null; S.t = 0; S.over = ''; HAND.whl = HAND.ped = HAND.y = 0; HAND.lever = null; uiDirty = true; lastPanel = 0; PATH.dirty();
  if (S.mode === 'yd') SIMS = [mk('yd', YO)]; else if (S.mode === 'mt') SIMS = [mk('mt', MO)]; else if (S.mode === 'lvl') SIMS = [lvlPlane()];
  else { const C = CMP[S.cmp]; SIMS = C.o.map(o => mk(C.ac, Object.assign({}, C.ac === 'yd' ? Y0 : M0_, o))); if (S.cmp === 'on') SIMS.forEach(s => { s.gA = 7; }); }
}
/* ---------- Starten ---------- */
function start(mode) { S.mode = mode; S.play = true; if (mode === 'yd' || mode === 'mt') plane(mode); reset(); syncUi(); }
function yawFly(o) { YO = Object.assign({}, Y0, o); S.who = YO.who; S.q = ['ph', 'b', 'r', 'd', 'ay'].includes(S.q) ? S.q : 'ph'; start('yd'); }
function machFly(o) { MO = Object.assign({}, M0_, o); S.who = MO.who; S.q = ['M', 'h', 'F', 'mt', 'th'].includes(S.q) ? S.q : 'M'; start('mt'); }
function levelAt(o) { Object.assign(LV, o); S.who = 'none'; start('lvl'); }
function compare(k) { S.cmp = k; S.q = CMP[k].q; S.who = 'none'; plane(CMP[k].ac); start('cmp'); }
function hand(k) { S.slow = 1; if (k === 'mt') machFly({ mach: false, who: 'user' }); else yawFly({ up: false, lo: false, who: 'user' }); S.t0 = 0; }
function replay() { if (S.mode === 'cmp') compare(S.cmp); else if (S.mode === 'yd') yawFly(YO); else if (S.mode === 'mt') machFly(MO); }
// Schalter im laufenden Flug
function setLive(o) {
  if (S.mode === 'yd') { Object.assign(YO, o); const s = cur(); if ('up' in o) s.up = o.up; if ('lo' in o) s.lo = o.lo; if ('wash' in o) s.wash = o.wash; if ('fault' in o) s.fault = o.fault; if ('who' in o) { S.who = o.who; s.x = { hp: 0, hist: [] }; } }
  else if (S.mode === 'mt') { Object.assign(MO, o); if ('mach' in o) cur().mach = o.mach; if ('who' in o) S.who = o.who; } else if (S.mode === 'lvl') { Object.assign(LV, o); SIMS = [lvlPlane()]; } S.play = S.play || !S.over; syncUi();
}
function poke(d) { if (S.over) { replay(); return; } SIMS.forEach(s => { if (s.k === 'yd') { gust(s, d || (s.gD > 0 ? -1 : 1)); s.last = s.t; } else { nudge(s); s.last = s.t; } }); S.play = true; syncUi(); }

/* ---------- Schritte ---------- */
const HS = 1 / 120; let acc = 0, recT = 0;
function auto(s) {
  const o = s.plan; if (s.k === 'mt') { if (s.last < 0 && s.t > 2) { nudge(s); s.last = s.t; } return; }
  if (o.bank !== null && o.bank !== undefined && s.t > 2 && !s.bankOn) { s.bankOn = true; s.bank = o.bank; } if (!o.gust) return; const user = S.who === 'user';
  if (s.last < 0) { if (s.t > 1.5) { gust(s, 1); s.last = s.t; } return; } if (user || S.mode === 'cmp' || PR.on && S.over) return;
  s.quiet = Math.abs(s.ph) < 0.8 * DEG && Math.abs(s.b) < 0.15 * DEG && Math.abs(s.r) < 0.12 * DEG ? s.quiet + HS : 0; if (s.quiet > 3 && s.t - s.last > 16) { gust(s, s.gD > 0 ? -1 : 1); s.last = s.t; s.quiet = 0; }
}
function handStep(dt) {
  const K = HAND.keys, ax = (a, b) => (K[a] ? 1 : 0) - (K[b] ? 1 : 0), to = (k, d, v) => { if (HAND.drag === k) return; HAND[k] += (d - HAND[k]) * (1 - Math.exp(-dt / v)); if (Math.abs(HAND[k]) < 0.004) HAND[k] = 0; };
  if (S.mode === 'yd') { to('whl', ax('ArrowRight', 'ArrowLeft') * 0.5, 0.12); to('ped', ax('KeyD', 'KeyA') * 0.5, 0.12); } else { const d = ax('ArrowDown', 'ArrowUp'); if (d) HAND.y = clamp(HAND.y + d * 0.35 * dt, -1, 1); else if (HAND.drag !== 'y') to('y', 0, 0.25); }
}
function advance(dt) {
  if (userFly()) handStep(S.play ? dt : 0); if (!S.play) return; if (S.mode === 'lvl') { const s = cur(); s.t += dt; s.pos[0] += s.V * dt; return; }
  acc = Math.min(0.32, acc + dt * S.slow);
  while (acc >= HS) {
    acc -= HS; S.t += HS; recT += HS;
    SIMS.forEach((s, i) => {
      if (s.dead) return; auto(s); const who = S.mode === 'cmp' ? s.plan.who : S.who;
      if (s.k === 'yd') { stepYaw(s, who === 'user' ? { whl: HAND.whl, ped: HAND.ped } : pilotYaw(s, who, HS), HS); s.psL += (s.ps - s.psL) * HS / 5; } else stepMach(s, who === 'user' ? { y: Math.sign(HAND.y) * Math.abs(HAND.y) ** 1.5 * 0.45, lever: HAND.lever } : pilotMach(s, who, HS), HS); void i;
    });
    if (recT >= 0.1) { recT = 0; SIMS.forEach(s => { if (!s.dead) record(s); }); } judge();
    if (S.over) break;
  }
}
/* ---------- Ende und Auswertung ---------- */
const lost = s => Math.max(0, (s.h0 - Math.min(...s.hist.map(h => h.p[1]))) / FT);
function judge() {
  if (S.over) return; const s = cur(), stop = why => { S.over = why; S.play = false; syncUi(); };
  if (S.mode === 'cmp') { if (CMP[S.cmp].ac === 'yd' ? S.t > 60 : S.t > 125 || SIMS.every(q => q.dead)) stop('done'); return; }
  if (s.dead) { if (S.who === 'user') res = { ok: false, t: S.mode === 'yd' ? 'The aircraft went too far' : 'Too fast', L: S.mode === 'yd' ? ['Bank passed 58° or the slip 16°. Large rudder inputs do that quickly.', 'Try again with small aileron inputs only.'] : ['Speed ran far beyond the limit before you had the nose up.', 'Start with thrust idle at the first sign of acceleration.'] }; stop('dead'); return; }
  if (S.who !== 'user') { if (S.mode === 'mt' && S.t > 170) stop('done'); return; }
  if (S.mode === 'yd') {
    const calm = Math.abs(s.ph) < 2 * DEG && Math.abs(s.b) < 0.4 * DEG && Math.abs(s.r) < 0.35 * DEG && Math.abs(s.p) < 0.8 * DEG; s.calm = s.last > 0 && s.t - s.last > 3 && calm ? (s.calm || 0) + HS : 0; s.pedU = Math.max(s.pedU || 0, Math.abs(s.ped));
    if (s.calm > 3) { const T_ = s.t - s.last - 3; res = { ok: true, t: `Calm after ${Math.round(T_)} s`, L: ['Hands off it takes about 80 s, with both dampers about 13 s.', s.pedU > 0.15 ? 'You also used the pedals. Most airliner manuals warn against that: late rudder feeds the motion.' : 'You used the wheel only. That is the safe way.'] }; stop('done'); } else if (s.t > 100) { res = { ok: false, t: 'Still swinging after 100 s', L: ['Late or large inputs keep the motion alive.', 'Turn the wheel against the roll, small, and centre it before the wings are level.'] }; stop('done'); }
  } else {
    if (s.last < 0) return; s.nMax = Math.max(s.nMax || 1, s.n); s.mMax = Math.max(s.mMax || 0, s.M); const fine = s.M < 0.78 && Math.abs(s.gam) < 1.0 * DEG && s.t > 14 && (s.mMax > 0.785 || s.t > 45); s.calm = fine ? (s.calm || 0) + HS : 0;
    if (s.calm > 3) { const L = Math.round(lost(s) / 10) * 10, a = s.mMax <= AC7.MMO + 0.002; res = { ok: a && s.nMax < 1.8, t: `Level again, ${fmt(L)} ft lost`, L: [`Highest Mach ${s.mMax.toFixed(3).slice(1)}${a ? ', below MMO' : ', above MMO'}.`, `Highest load factor ${s.nMax.toFixed(1)} g${s.nMax < 1.8 ? '.' : '. Pull more gently at high Mach: buffet margin is small.'}`] }; stop('done'); } else if (s.t > 150) { res = { ok: false, t: 'Not back in level flight', L: ['Aim for level flight below M 0.78.', 'Thrust idle first, then a small steady pull.'] }; stop('done'); }
  }
}
function coach(s) {
  if (S.mode === 'yd') {
    if (s.last < 0) return ['green', 'Coach', 'Calm air. A gust is coming']; const p = s.p / DEG, b = s.ph / DEG; if (Math.abs(p) > 1.1) return ['amber', 'Coach', p > 0 ? 'Rolling right: a little left wheel' : 'Rolling left: a little right wheel']; if (Math.abs(b) > 5) return ['blue', 'Coach', b > 0 ? 'Bank right: ease it back to the left' : 'Bank left: ease it back to the right']; return ['green', 'Coach', 'Centre the wheel'];
  }
  if (s.last < 0) return ['green', 'Coach', 'Mach trim is off. Watch the Mach number']; const g = s.gam / DEG, dM = s.M - 0.77; if (dM < 0.012 && g > -0.8) return ['green', 'Coach', s.thr > 30000 || s.t < 15 ? 'Hold the nose level' : 'Speed is safe. Add thrust']; if (dM > 0.01 && s.lever > 0.15) return ['amber', 'Coach', 'Speed rising: thrust idle']; if (g < -1) return [s.M > 0.82 ? 'red' : 'amber', 'Coach', s.n > 1.45 ? 'Not so hard' : 'Pull gently']; if (s.M > 0.78) return ['blue', 'Coach', 'Hold the nose, let it slow down']; if (s.lever < 0.4 && s.M < 0.765) return ['blue', 'Coach', 'Speed is safe. Add thrust']; return ['green', 'Coach', g > 1 ? 'Ease the nose down to level' : 'Hold it level'];
}
