// Der Endanflug mit den Augen beider Piloten: abspielen, zeigen, was gesehen und was bemerkt wurde.
const PL = { P: null, t: 0, run: true, c: null, key: '' }, LOOK = [null, null], AHEAD = [V(20, 4.6, -0.5), V(20, 4.6, 0.5)];
const ease = (cur, to, dt, k) => cur.lerp(to, Math.min(1, dt * (k || 10)));
function planStart() { PL.t = 0; PL.run = true; PL.key = ''; if (S.mode === 'gaze') PL.P = R.run(S.kind, S.every); }
const endOf = () => S.mode === 'sfo' ? R.SFE : R.TEND;
function seek(t) { PL.t = clamp(t, 0, endOf()); PL.key = ''; if (S.mode === 'gaze') tickGaze(0.4); }
/* ---------- Anflug: Welt, Bildschirme ---------- */
const altAt = d => 15 + d * Math.tan(3 * DEG);
function placeApp(t, o) { const d = 4700 - 72 * t; placeWorld(d, altAt(d), 2.5); poseAc(1, 4); drawMon(Object.assign({ spd: R.VT, alt: altAt(d) / 0.3048 + 1386, vs: -700, gs: 0, pitch: 2.5, fma: ['', 'G/S', 'LOC'] }, o)); }
let gzN = 0;
function gazeCap(t, P) {
  const v = R.speed(t, P.tn), f = R.at(P.F[1], t), dn = Math.round(R.VT - v), pm = f.k; if (t < R.T0) return pm === 'mcdu' ? ['Pilot monitoring', 'Head down, typing into the flight computer', 'amber'] : ['Final approach', 'On speed, on path', 'green'];
  if (P.tn !== null && t >= P.tn) { const w = P.by ? 'Pilot monitoring' : 'Pilot flying', slow = Math.round(R.VT - R.speed(P.tn, null)); return t < P.tn + 2.4 ? [w, P.by ? `“Speed, ${slow} slow!”` : `“I'm ${slow} slow, correcting.”`, 'blue'] : v < R.VT - 0.5 ? ['Correcting', `Thrust up, speed ${Math.round(v)} and rising`, 'blue'] : ['Back on speed', `Largest loss: ${Math.round(P.low)} knots`, P.low > 10 ? 'amber' : 'green']; }
  if (t < P.over) return ['Thrust a little too low', `Speed ${Math.round(v)}, target 140`, 'blue'];
  if (pm === 'spd') return ['Eyes on the speed', `It shows ${Math.round(v)}. No reaction`, 'red']; return [`${dn} knots too slow`, pm === 'mcdu' ? (P.kind === 'both' ? 'Nobody is looking' : 'The pilot monitoring is head down') : 'Not noticed yet', 'red'];
}
function tickGaze(dt) {
  if (!PL.P) planStart(); const P = PL.P; if (PL.run) PL.t = Math.min(P.end, PL.t + dt); const t = PL.t, v = R.speed(t, P.tn), bad = R.VT - v >= R.LIMIT - 0.01, back = S.view === 'back';
  if (++gzN % 3 === 0 || dt > 0.2) placeApp(t, { spd: Math.round(v * 5) / 5 }); else { const d = 4700 - 72 * t; placeWorld(d, altAt(d), 2.5); } MOVT.thr = t < R.T0 ? 0.42 : P.tn !== null && t > P.tn + R.REACT ? (v < R.VT - 0.5 ? 0.62 : 0.42) : 0.3;
  if (P.tn !== null && t > P.tn && t < P.tn + 3) { LOOK[P.by] = AT[P.by].spd[0]; } for (const i of [0, 1]) { const f = R.at(P.F[i], t); LOOK[i] = f.k === 'out' ? AHEAD[i] : AT[i][f.k][0]; }
  // Hände: der Fliegende an Sidestick und Schub, der Überwachende tippt, wenn der Kopf unten ist
  HAND[0][0].lerp(REST[0][0], Math.min(1, dt * 8)); ease(HAND[0][1], V(18.53, 4.02, -0.05), dt); ease(HAND[1][1], V(18.5, 4.0, 0.86), dt); ease(HAND[1][0], R.at(P.F[1], t).k === 'mcdu' ? AT[1].mcdu[0].clone().add(V(-0.07, 0.02 + 0.006 * Math.sin(t * 9), 0)) : V(18.5, 4.0, 0.3), dt, 6); if (S.kind === 'both' && R.at(P.F[0], t).k === 'mcdu') ease(HAND[0][1], AT[0].mcdu[0].clone().add(V(-0.07, 0.02 + 0.006 * Math.sin(t * 8), 0)), dt, 6);
  if (back && CREW[0].visible) poseCrew(LOOK); showGaze(1, P.F[1], t, true); showGaze(0, P.F[0], t, back); showDwell(back ? R.dwell(P.F[1], t) : null, P.end); FRM[1].visible = bad; FRM[0].visible = bad && back; speak(P.by < 0 ? 1 : P.by, P.tn !== null && back ? t - P.tn : -1);
  PL.c = gazeCap(t, P); const key = PL.c.join() + PL.run + (t >= P.end); if (key !== PL.key) { PL.key = key; xDraw(); uiDirty = true; } const r = $('#plSl'); if (r && document.activeElement !== r) r.value = t; dirty = true;
}
