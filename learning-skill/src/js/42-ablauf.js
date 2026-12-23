// Was im Cockpit geschieht: Phasen des Lernens, der Ausrutscher nach dem Abheben, das Mitdenken.
const PH = { t: 0, i: 0, wait: true }, SL = { t: 0, P: null, run: true, cap: '', cls: '', key: '' };
const _g = V(), _h = V(), LOOK = [null, null], AHEAD = [V(20, 4.6, -0.5), V(20, 4.6, 0.5)];
const ease = (cur, to, dt, k) => cur.lerp(to, Math.min(1, dt * (k || 10)));
/* ---------- Phasen des Lernens: der Kapitän übt den Ablauf ---------- */
function tickPhase(dt) {
  PH.t += dt; const s = R.skill(S.reps), q = flowAt(S.reps, PH.t, 3, _g); setPaths(S.reps); PH.i = q.i; PH.wait = q.wait; PH.done = q.done;
  GHOST.visible = S.mental; GHOST.position.copy(_g); if (S.mental) { ease(HAND[0][1], REST[0][1], dt); ease(HAND[0][0], V(18.5, 4.0, -0.86), dt); } else { ease(HAND[0][1], _g, dt, 14); ease(HAND[0][0], REST[0][0], dt); }
  R.FLOW.forEach((k, i) => { const now = i === q.i, done = i < q.done; setRing(k, now ? PCOL[s.phase] : done ? GRN2 : GREY2, now ? 0.35 : done ? 0.12 : 0); const b = BEADS[i], on = now && q.wait && !S.mental; b.visible = R.pauses(S.reps)[i] > 0.25; b.scale.setScalar(0.004 + 0.0088 * Math.sqrt(R.pauses(S.reps)[i]) * (on ? 1 + 0.18 * Math.sin(PH.t * 9) : 1)); b.material.color.copy(lin(on ? '#ffd23d' : AMB2)); b.material.opacity = on ? 0.95 : 0.42; });
  if (!S.mental) { const near = (k, i) => q.i === i && !q.wait && q.u > 0.92 || q.i === i + 1 && q.wait && q.u < 0.4; MOVT.flap = near('flap', 5) || q.i === 6 ? 1.04 : 0.52; MOVT.sb = near('sb', 2) ? 0.5 : 0; MOVT.gear = near('gear', 1) ? 1 : -1; }
  LOOK[0] = S.mental ? AHEAD[0] : s.phase === 2 ? AHEAD[0] : q.i < 6 ? TARGETS[R.FLOW[q.i]].p : AHEAD[0]; LOOK[1] = AHEAD[1]; setBrain(0, s.att, true, PH.t); setBrain(1, 0.5, false, 0); dirty = true;
}
/* ---------- Ausrutscher ---------- */
const slipOpt = () => ({ kind: S.slip, conf: S.conf, att: S.att / 100, cyc: S.cyc });
function slipStart() { SL.P = R.slipPlan(slipOpt()); SL.t = S.conf || S.slip === 'own' ? Math.max(0, SL.P.t0 - 2.5) : 0; SL.run = true; SL.key = ''; HAND.forEach((a, i) => a.forEach((p, k) => p.copy(REST[i][k]))); }
const pmOf = () => S.slip === 'eztz' ? 0 : 1;
function slipCaption(t, P) {
  const m = S.slip === 'majs', e = S.slip === 'eztz';
  if (P.pre && t < P.pre * 1.5) return ['On the ground', `Flap lever, movement ${Math.min(P.pre, Math.floor(t / 1.5) + 1)} of ${P.pre}`, 'amber'];
  if (t < P.call) return [P.pre ? 'Later, after take-off' : 'After take-off', '“Positive climb.”', 'blue']; if (t < P.go) return ['Pilot flying', '“Gear up.”', 'blue'];
  if (!P.wrong) return t < P.at ? ['Pilot monitoring', 'The hand goes to the gear lever', 'blue'] : t < P.move ? [P.conf ? 'Touch and look' : 'Pilot monitoring', P.conf ? 'A wheel. Gear. Correct.' : 'Gear lever', 'green'] : ['Gear lever up', t < P.gear + 4.6 ? 'The wheels are coming in' : 'Gear up, as planned', 'green'];
  if (t < P.at) return ['Pilot monitoring', 'The hand sets off …', 'blue'];
  if (P.caught) return t < P.see ? ['Touch and look', 'Is this the gear lever?', 'amber'] : t < P.re ? ['Slip caught', 'No, that is the flap lever', 'amber'] : t < P.gear ? ['Slip caught', 'Now to the wheel', 'blue'] : ['Gear lever up', 'Nothing has happened to the flaps', 'green'];
  if (t < P.see) return ['Action slip', m ? 'Flap lever to 0, and nobody notices yet' : 'Flap lever to 0 instead of gear up', 'red'];
  if (t < P.gear) return m ? ['Captain', 'Speed looks odd. “Gear up!” again', 'amber'] : ['Noticed', t < P.flapDn ? 'The gear is still down!' : 'Lever back to 1, tells the pilot flying', 'amber']; return ['Gear lever up', m ? 'Nose lower, speed builds up again' : e ? 'Nose lower, still climbing. No harm done' : 'Corrected', 'green'];
}
function tickSlip(dt) {
  if (!SL.P) slipStart(); const P = SL.P; if (SL.run) SL.t = Math.min(P.end + 1, SL.t + dt); const t = SL.t, pm = pmOf(), pf = 1 - pm, k = pm ? 0 : 1, air = t >= P.t0, tm = P.wrong ? 'flap' : 'gear';
  // Hände
  ease(HAND[pf][pf ? 1 : 0], REST[pf][pf ? 1 : 0], dt); ease(HAND[pf][pf ? 0 : 1], V(18.52, 4.02, pf ? 0.1 : -0.1), dt); ease(HAND[pm][pm ? 1 : 0], air ? V(18.5, 4.0, pm ? 0.86 : -0.86) : REST[pm][pm ? 1 : 0], dt);
  const rest = REST[pm][k], F = gripP('flap'), G = gripP('gear'); let to;
  if (P.pre && t < P.pre * 1.5 + 0.4) to = F; else if (t < P.go) to = rest; else if (t < P.at) to = gpath(rest, P.wrong ? F : G, (t - P.go) / (P.at - P.go), 2, 0, _g);
  else if (!P.wrong) to = t < P.move + 1.2 ? G : rest; else if (P.caught) to = t < P.re ? F : t < P.gear ? gpath(F, G, (t - P.re) / (P.gear - P.re), 2, 0, _g) : t < P.gear + 1.2 ? G : rest;
  else to = t < (P.flapDn ? P.flapDn + 0.7 : P.flapUp + 0.8) ? F : t < P.gear - 1 ? (P.flapDn ? F : rest) : t < P.gear + 1.2 ? G : rest;
  ease(HAND[pm][k], to, dt, P.pre && t < P.pre * 1.5 ? 8 : 16); LOOK[pf] = P.wrong && !P.caught && t > P.see && t < P.gear + 1 ? TARGETS.gear.p : AHEAD[pf];
  const lk = P.conf && t > P.at - 0.2 && t < P.move + 0.4 || P.pre && t < P.pre * 1.5 || !P.caught && P.wrong && t > P.see - 0.2 && t < P.gear + 0.6 || P.caught && t < P.gear + 0.4 && t > P.at; LOOK[pm] = lk ? TARGETS[P.pre && t < P.pre * 1.5 ? 'flap' : t < (P.re || P.see || 1e9) ? tm : 'gear'].p : AHEAD[pm];
  // Hebel, Klappen, Räder
  let fl = 0.52; if (P.pre && t < P.pre * 1.5) fl = (t % 1.5) < 0.75 ? 1.04 : 0.52; if (P.flapUp && t > P.flapUp && !(P.flapDn && t > P.flapDn)) fl = 1.04; MOVT.flap = fl; MOVT.gear = t > P.gear ? 1 : -1; MOVT.sb = 0;
  const lo = S.slip === 'majs' ? 0 : 1, cf = P.flapUp && t > P.flapUp ? lerp(2, lo, clamp((t - P.flapUp) / 6, 0, 1)) : 2; if (S.view === 'out') poseAc(1 - R.smooth(t, P.gear + 0.3, P.gear + 5), cf);
  // Programme im Wettlauf: die Gewohnheit wächst mit jeder Bewegung
  const cy = P.pre ? Math.min(P.pre, Math.floor(t / 1.5 + 0.5)) : 0, q = R.race(S.slip === 'ok' ? 1 : S.slip === 'own' ? S.att / 100 : 0.2, cy, S.slip === 'eztz' && t > P.call), show = t < P.at + 0.6; if (t < P.call + 0.6) { q.gear.want = 0; q.win = ''; } setRace(q, dt || 1); RACE.visible = S.view === 'back' && show;
  setBrain(pm, S.slip === 'ok' ? 0.75 : S.slip === 'own' ? clamp(S.att / 100, 0.1, 0.9) : P.conf && t > P.at ? 0.85 : t > (P.see || 1e9) ? 0.9 : 0.15, S.view === 'back', t); setBrain(pf, 0.5, false, 0);
  // Flug
  const a = Math.max(0, t - P.t0), spd = S.slip === 'majs' && P.flapUp ? (t < P.flapUp ? 176 : t < P.flapUp + 6 ? lerp(176, 166, (t - P.flapUp) / 6) : 166 + 3 * (t - P.flapUp - 6)) : 158 + a * 1.6, dip = P.flapUp && !P.caught ? R.smooth(t, P.see, P.see + 1.2) * 4 : 0, alt = 280 + a * 26;
  SL.spd = spd; SL.alt = alt; const pit = air ? 14 - dip : 0; if (air) placeWorld(-1100 - a * 75, 72 + a * 7, pit); else placeWorld(-250, EYEY, 0); setSl(air ? { spd, alt: alt + 1400, pitch: pit, fma: ['MAN TOGA', 'SRS', 'RWY'] } : { spd: 0, alt: 1400, pitch: 0, fma: ['', '', ''] }); SL.shake = S.slip === 'majs' && P.flapUp && (t > P.flapUp + 2 && t < P.flapUp + 2.9 || t > P.flapUp + 4 && t < P.flapUp + 4.9);
  const c = slipCaption(t, P), key = c.join() + SL.run + (t >= P.end); if (key !== SL.key) { SL.key = key; SL.c = c; xDraw(); } dirty = true;
}
let slN = 0; function setSl(p) { if (++slN % 4 === 0 || !p.spd) drawPFD(p); }
/* ---------- Mitdenken: der Erste Offizier greift, der Lernende passt auf ---------- */
function catchHand(to, dt, k) { ease(HAND[1][0], to, dt, k || 16); ease(HAND[1][1], V(18.5, 4.0, 0.86), dt); ease(HAND[0][0], REST[0][0], dt); ease(HAND[0][1], V(18.52, 4.02, -0.1), dt); }
