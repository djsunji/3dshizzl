// Ablauf: Moden wechseln, Flüge starten (Vorführung, eigene Hand, Vergleich), Knöpfe im Flug.
let SIMS = [], PIL = [], res = null; const cur = () => SIMS[0], userFly = () => S.mode === 'fly' && S.who === 'user' && !!SIMS[0] && !SIMS[0].done;
const HAND = { y: 0, lev: 0.5, trim: 0 };
function setMode(m) { if (m === S.mode) return; S.mode = m; uiDirty = true; }
function demo(id, tech) { res = null; S.mode = 'fly'; S.who = 'demo'; S.scn = id; S.tech = tech || SCN[id].ok; SIMS = [newSim(id, S.tech)]; PIL = [{}]; S.play = true; sideReset(); syncUi(); }
function hand(id) { res = null; S.mode = 'fly'; S.who = 'user'; S.scn = id; S.tech = id === 'mcas' ? 'cutout' : SCN[id].ok; SIMS = [newSim(id, S.tech)]; PIL = [{}]; HAND.y = 0; HAND.trim = 0; HAND.lev = SIMS[0].lev; S.play = true; sideReset(); syncUi(); }
function compare(id) { res = null; const C = SCN[id]; S.mode = 'cmp'; S.who = 'demo'; S.scn = id; S.tech = C.ok; SIMS = [newSim(id, C.ok), newSim(id, C.bad)]; PIL = [{}, {}]; S.play = true; sideReset(); syncUi(); }
function replay() { S.mode === 'cmp' ? compare(S.scn) : S.who === 'user' ? hand(S.scn) : demo(S.scn, S.tech); }
// Die Hand übernimmt mitten in der Vorführung
function takeOver() { if (S.mode !== 'fly' || S.who === 'user' || cur().done) return; const s = cur(); S.who = 'user'; S.flyTab = 'user'; HAND.lev = s.lev; HAND.y = s.y; s.ap = false; syncUi(); }
function press(k) { if (S.mode !== 'fly' || cur().done) return; takeOver(); const s = cur(); if (k === 'adr') { if (!s.off.length) doBtn(s, 'adr'); } else if (k === 'cut') doBtn(s, 'cut'); else if (k === 'toga') HAND.lev = HAND.lev > 0.9 ? s.lev0 : 1; else if (k === 'idle') HAND.lev = 0; uiDirty = true; }
let acc = 0;
function advance(dt) {
  if (!S.play || S.mode !== 'fly' && S.mode !== 'cmp' || !SIMS.length) return; acc += Math.min(dt, 0.12) * S.slow; const h = 0.025;
  while (acc >= h) { acc -= h; SIMS.forEach((s, i) => { if (s.done) return; if (S.who === 'user') { s.ap = s.ap && HAND.y === 0 && !s.prot; const auto = s.ap ? clamp(((s.C.vv || 0) * FT_ / 60 / s.V / RAD - s.gam) * 0.25, -1, 1) : 0; step(s, { y: s.ap ? auto : HAND.y, lev: s.ap ? s.lev : HAND.lev, trim: HAND.trim }, h); if (s.ap) HAND.lev = s.lev; } else advanceDemo(s, PIL[i], h); }); }
  if (SIMS.every(s => s.done) && S.play) { S.play = false; if (S.who === 'user') res = verdict(cur()); syncUi(); }
}
const ENDING = { ok: ['green', 'Safe'], stall: ['red', 'Stalled'], lost: ['red', 'More than 1,500 ft lost'], ground: ['red', 'Reached the ground'], dive: ['red', 'Steep dive, no way back'] };
const endOf = s => { const e = ENDING[s.ending] || ['blue', '']; return s.ending === 'lost' ? [e[0], `${fmt(Math.round(s.lost / 100) * 100)} ft lost`] : s.ending === 'stall' ? [e[0], `Stalled for ${Math.round(s.stallT)} s`] : e; };

/* ---------- Ansage oben links ---------- */
const TRIG = { vane: 'Points into the wind like a weather vane', cone: 'Seeks equal pressure in both slots', mfp: 'No moving part: it compares pressures' };
function callOf() {
  if (S.mode === 'fly') { const s = cur(); if (s.done) return [endOf(s)[0], 'End', endOf(s)[1]]; if (S.who === 'user' && !S.coach) return null; const y = S.who === 'user' ? coachSay(s) : s.say; return y ? [y[0], S.who === 'user' ? 'Coach' : '', y[1]] : null; }
  if (S.mode === 'cmp') return SIMS.every(s => s.done) && !isPhone() ? ['blue', 'Result', SIMS.map((s, i) => TECH[s.tech] + ': ' + endOf(s)[1].toLowerCase()).join(' · ')] : null;
  if (S.mode === 'nose') { const a = NO.b ? [localAoA(NO.a, NO.b, -1), localAoA(NO.a, NO.b, 1)] : null; return a ? ['amber', 'Sideslip', `Left ${d1(a[0])}, right ${d1(a[1])}, average ${d1((a[0] + a[1]) / 2)}`] : ['blue', 'At the skin', `Angle of attack ${d1(NO.a)}, at the vane ${d1(localAoA(NO.a, 0, 1))}`]; }
  if (S.mode === 'bench') { if (BE.type === 'tab' || BE.type === 'reed') return LAB.warn ? ['red', 'Stall warning', BE.type === 'tab' ? 'The tab is pushed up' : 'Air is sucked through the reed'] : ['green', 'Quiet', BE.type === 'tab' ? 'The tab is held back' : 'No suction at the hole']; const F = BE.fault; if (BE.type === 'vane' && F !== 'ok') return ['red', FAULT[F], { stuck: 'Frozen inside: keeps its last value', bent: 'Always 5° too high', snap: 'Only the counterweight is left', cal: 'Moves well, but 21° too high' }[F]]; if (BE.type === 'vane' && LAB.frozen) return ['red', 'Iced up', 'The vane no longer moves']; if (!BE.heat) return ['amber', 'Heater off', 'Ice is growing']; return ['blue', TYPES[BE.type], TRIG[BE.type]]; }
  if (S.mode === 'vote') { if (VO.quiz) return null; const R = VOTE.res; if (!R) return null; return R.out === null ? ['amber', 'Two sensors', 'Two values disagree: function off'] : Math.abs(R.out - VO.a) > 1.5 ? ['red', 'Wrong value', VO.des === 'one' ? 'Nobody compares: wrong value used' : 'The wrong vanes win the vote'] : R.rej.length ? ['green', 'Voted out', SRC[R.rej[0]].n + ' is ignored'] : ['green', 'Healthy', 'All values agree']; } return null;
}
// Rat für die eigene Hand
function coachSay(s) {
  if (s.id === 'fast') return s.off.length ? s.gam < -0.7 ? ['amber', 'Pull gently back to level'] : ['green', 'Alternate law. Hold it level'] : s.prot ? ['red', 'Nose drops: hold with the stick, two ADRs off'] : ['amber', 'Watch the amber strip climb'];
  if (s.id === 'slow') return s.a > s.as ? ['red', 'Stalled. Push, then thrust'] : s.kt > CARD + 1 && !s._rec ? ['amber', `Slow down to ${CARD} kt, then recover`] : (s._rec = 1, s.kt < 128 ? ['red', 'Recover now: TOGA, nose down a little'] : ['green', 'Good. Hold it there']);
  if (s.id === 'mcas') return s.cut ? s.y > 0.4 ? ['amber', 'Trim is off now and still nose down. Keep pulling'] : ['green', 'Trim is cut out. Hold it level'] : s.dih > 0.15 ? s.mc.on || s.dih > 0.3 ? ['red', 'Hold «Nose up» until the column is light'] : ['amber', 'Now cut out the trim'] : s.first.drop === null ? ['amber', 'Shaker on the left. Keep climbing gently'] : ['amber', 'Now cut out the trim'];
  if (s.id === 'prot') return s.y > 0.9 ? ['green', 'It does not go past alpha max'] : ['blue', 'Thrust idle and pull all the way']; return ['green', 'Vane 1 is stuck. Nothing to do but report it'];
}
