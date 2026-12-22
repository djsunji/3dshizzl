// Abläufe: aus Zustand und Zeit wird das Bild gestellt. Kabine (sieben Szenen), Luftraum (mit und ohne Verbindung), Flugplatz.
let R = {}; const SPD = { cabin: 1, flight: 1, ground: 1 }, FTM = SEC.FT;
const CT = { CALL: 10, LOOK: 20, OPEN: 30, IN: 36, SHUT: 42, LOCK: 47, FOUND: 6, TELL: 14, CLEAR: 22, CLR2: 40, MOVE: 46, MV2: 62, COVER: 68, READY: 80, STEP: 6 };
function recompute() {
  if (S.mode === 'cabin') { const rs = S.sc === 'article' ? SEC.reseat(S.mv === 'lrbl' ? [[SEC.SEATS[SEC.ART].X, SEC.CLEAR], [36.1, 4.4]] : [[SEC.SEATS[SEC.ART].X, SEC.CLEAR]]) : S.sc === 'unruly' && S.lvl >= 2 ? SEC.reseat([[SEC.SEATS[SEC.UNR].X, 1.2]], i => i !== SEC.UNR) : {};
    const list = SEC.searchList(S.srch); R = { rs, list, T: S.sc === 'door' ? 58 : S.sc === 'article' ? 92 : S.sc === 'search' ? list.length * CT.STEP + 4 : S.sc === 'unruly' ? 30 : 0 }; R.E = cabinEvents(); }
  else if (S.mode === 'flight') { R = { T: SEC.FT_.END, min: SEC.minSep(S) }; R.E = flightEvents(); }
  else { R = { T: S.gsc === 'zones' ? 0 : SEC.GT.END, chk: SEC.padCheck(S.pad), pax: SEC.disembark(), as: SEC.assembly(S.pad, S.wf) }; R.E = groundEvents(); }
  S.t = Math.min(S.t, R.T);
}
/* ---------- Ereignisse: [Sekunde, Titel, Text, Farbe] ---------- */
function cabinEvents() {
  const t = CT;
  if (S.sc === 'door') return S.dcase === 'ok' ? [[0, 'Door closed and locked', 'From engine start until the engines are shut down.', 'green'], [t.CALL, 'Cabin crew call', 'A crew member calls on the interphone and asks to come in.', 'blue'], [t.LOOK, 'Check outside the door', 'The pilots look at the area in front of the door from their seats.', 'amber'], [t.OPEN, 'Identified: door released', 'Only for authorised persons and only as long as necessary.', 'amber'], [t.SHUT, 'Door closed again', 'At once behind the crew member.', 'blue'], [t.LOCK, 'Locked', 'The door is a barrier again.', 'green']]
    : [[0, 'Door closed and locked', 'From engine start until the engines are shut down.', 'green'], [t.CALL, 'Somebody wants to come in', 'No call that the crew agreed on.', 'amber'], [t.LOOK, 'Check outside the door', 'The person in front of the door is not a crew member.', 'red'], [t.OPEN, 'Door stays locked', 'Whatever happens in the cabin. The cabin crew are asked for a report.', 'red'], [t.LOCK, 'Plan: land as soon as practicable', 'Inform ATS, code 7500 if it is unlawful interference.', 'red']];
  if (S.sc === 'article') { const L = [[0, 'Normal flight', 'Nobody has noticed anything yet.', 'green'], [t.FOUND, 'Suspicious article found', 'Nobody knows whose it is. Do not touch it, do not open it.', 'red'], [t.TELL, 'Flight deck informed', 'Where, what does it look like, who found it. ATS is informed, diversion starts.', 'red'], [t.CLEAR, 'Passengers moved away', 'Calmly, as far from the article as possible.', 'amber']];
    if (S.mv === 'lrbl') L.push([t.MOVE, 'To the least-risk location', 'Only when the checklist allows it to be moved.', 'red'], [t.COVER, 'Protected with soft, wet material', 'Blankets and cushions soaked with water, as the checklist describes.', 'blue']); else L.push([t.MOVE, 'It stays where it is', 'The article may not be moved. The space around it stays empty.', 'red'], [t.COVER, 'Protected with soft, wet material', 'Blankets and cushions soaked with water, as the checklist describes.', 'blue']);
    L.push([t.READY, 'Ready for landing', 'Nearest suitable aerodrome, isolated parking position, leave the aircraft quickly.', 'green']); return L; }
  if (S.sc === 'unruly') { const l = SEC.LEVELS[S.lvl]; return [[0, 'Level ' + S.lvl + ': ' + l.n, l.d, S.lvl > 2 ? 'red' : 'amber']]; }
  if (S.sc === 'search') return R.list.map((a, i) => [i * t.STEP, a.n, i + 1 + ' of ' + R.list.length + ' areas', 'amber']).concat([[R.list.length * t.STEP, S.srch === 'search' ? 'Security search complete' : 'Security check complete', 'Nothing found. From now on the aircraft is guarded.', 'green']]);
  if (S.sc === 'special') return [[0, 'Known before departure', 'The commander knows who is on board and where they sit.', 'blue']];
  if (S.sc === 'press') { const d = SEC.dp(S.alt, S.cab), l = SEC.dpLevel(d); return [[0, 'Differential pressure ' + d.toFixed(1) + ' psi', { high: 'High stress in the skin: any hole can tear open further.', mid: 'Less stress, still more than about 1 psi.', low: 'Almost no difference between inside and outside.' }[l], { high: 'red', mid: 'amber', low: 'green' }[l]]]; }
  return [[0, 'Cruise, all normal', 'Security is prepared on the ground, so that this stays a normal flight.', 'green']];
}
function flightEvents() {
  const F = SEC.FT_;
  if (S.fsc === 'sq') return [[0, 'Cruise at FL350', 'Assigned code 2341, everything normal.', 'green'], [F.SEIZE, 'Unlawful interference on board', 'The crew fly the aircraft first.', 'red'], [F.CODE, 'Code 7500', 'ATS sees the code at once, without a word on the radio.', 'red'], [F.CONF, 'ATC asks to confirm the code', 'The pilot confirms or does not answer. No answer means: it is not a mistake.', 'amber'], [F.CLEAR, 'ATC moves the other traffic', 'All requests of the aircraft get priority.', 'blue'], [F.TURN, 'To the nearest suitable aerodrome', 'Or to the aerodrome assigned by the authority. Land as soon as practicable.', 'blue'], [F.END - 12, 'Descending for landing', 'Everything that helps a safe landing is speeded up.', 'green']];
  const L = [[0, 'Cruise at FL350', 'On the assigned track.', 'green'], [F.SEIZE, 'Unlawful interference on board', 'No contact with ATS, no radar or ADS-B coverage.', 'red'], [F.CODE, 'Track and level maintained', 'As long as possible, until ATS can be notified or sees the aircraft.', 'amber'], [F.OFF - 3, 'Forced to leave the track', 'Warnings on the VHF channel in use and on 121.5 MHz, code 7500.', 'red']];
  L.push(S.off ? [F.OFF + 3, 'Level changed by ' + fmt(SEC.offsetFt(S.vsm)) + ' ft', 'Half of the vertical separation: between the levels that others use.', 'blue'] : [F.OFF + 3, 'Level not changed', 'Off track, but still on a level that others use.', 'red']);
  L.push([F.PASS - 5, S.off ? 'Traffic passes above and below' : 'Conflict at the same level', S.off ? fmt(SEC.offsetFt(S.vsm)) + ' ft to each neighbouring level.' : 'Nobody knows where you are, so nobody can move away.', S.off ? 'green' : 'red'], [F.END - 6, 'Next: contact or surveillance', 'Inform ATS as soon as it is possible again.', 'blue']); return L;
}
function groundEvents() {
  const G = SEC.GT, c = R.chk, n = SEC.PADS[S.pad].n; if (S.gsc === 'zones') return [[0, 'Landside and airside', 'The security restricted area is the most sensitive part of the airside.', 'blue']];
  const L = [[0, 'Landed', S.gcase === 'bomb' ? 'Bomb threat against this flight. Fire services are ready.' : 'Unlawful interference on board.', 'red'], [16, 'Taxi to ' + n, 'A route that keeps the risk for others small.', 'amber'], [G.STOP, 'Parked on ' + n, c.ok ? 'Away from everything else.' : c.pipe ? 'Fuel runs below the aircraft.' : 'Only ' + Math.round(c.d) + ' m to ' + c.near.n + '.', c.ok ? 'green' : 'red']];
  if (S.gcase === 'bomb') L.push([G.STAIR - 6, 'Stairs in position', 'Stairs if there is time, slides if there is none.', 'blue'], [G.OUT, 'Passengers leave quickly', 'All hand baggage stays on board.', 'amber'], [G.OUT + R.pax.length / 2 / G.RATE + 8, 'Aircraft empty', 'Now the specialists of the authority take over.', 'blue'], [G.END - 16, 'Assembled, 200 m upwind', 'Passengers and crew stay together and are counted.', 'green']);
  else L.push([G.STAIR, 'Aircraft kept on the ground', 'The State where it landed prevents a new departure, unless human life requires it.', 'red'], [G.STAIR + 40, 'The authority negotiates', 'State of Registry and State of the Operator are informed by the quickest means.', 'amber'], [G.STAIR + 80, 'Report', 'The commander reports to the local authority without delay.', 'blue']); return L;
}
const evAt = t => { let e = R.E[0]; for (const x of R.E) if (t >= x[0] - 1e-6) e = x; return e; };

/* ---------- Welt je Ort ---------- */
function applyMode() {
  const c = S.mode; LAND.visible = c === 'ground'; AIR.visible = c === 'flight'; U.uGrey.value = c === 'ground' ? 0.1 : 0;
  VU.uCl.value.set(...(c === 'ground' ? [1000, 1900, 0.40, 1] : [-2600, -1500, 0.62, 1])); VU.uClO.value.set(0, 0);
  const g = c === 'ground' ? 1 : 0; E.pose({ gear: g, conf: c === 'ground' ? 1 : 0, spoiler: 0 }); E.gearSep(g ? 0 : 1, g ? 0 : 1, 0);
  for (const k in HM.IM) HM.IM[k].visible = c !== 'flight'; HM.IM.vest.visible = false; ACF.scale.setScalar(c === 'flight' ? ZOOM : 1);
  for (const k in FLEET) if (FLEET[k].g) FLEET[k].g.visible = false;
  for (const a of ARE) a.g.visible = false; PRS.im.visible = false; BAG.visible = PILE.visible = LRM.visible = false; MK.forEach(m => { m.visible = false; }); STAIR.forEach(s => { s.g.visible = false; }); for (const d of DOORS) setDoor(d.id, 0);
  FD.set(0, true); const q = c === 'flight' ? ZOOM : 1, sc = keyL.shadow.camera; Object.assign(sc, { left: -42 * q, right: 42 * q, top: 42 * q, bottom: -42 * q, far: 260 * q }); sc.updateProjectionMatrix(); lightMode(); shadowT = 0;
}
function lightMode() {
  const n = S.night ? 1 : 0; U.uNight.value = n; hemiL.intensity = n ? 0.11 : 0.42; keyL.intensity = n ? 0.22 : 2.4; keyL.color.set(n ? 0x9fb8ff : 0xfff1dc); WINL.emissiveIntensity = n ? 1.6 : 0; if (PIPE) PIPE.CU.uExp.value = n ? 1.5 : 0.92; makeEnv();
  if (S.mode === 'cabin') { hemiL.intensity = n ? 0.42 : 0.62; keyL.intensity = n ? 0.5 : 1.15; } else if (S.mode === 'flight' && n) { hemiL.intensity = 0.4; keyL.intensity = 0.8; }
}
let shadowT = 0;
const F0 = V(0, 0, 0), _yaw = (dx, dz) => Math.atan2(-dz, dx);

/* ---------- Kabine ---------- */
const PH = { th: [0, 0], kn: [0, 0], ar: [0.1, 2.2], vest: 0 }, TALK = { th: [0, 0], kn: [0, 0], ar: [0.5, 1.1], vest: 0 }, CARRY = { th: [0, 0], kn: [0, 0], ar: [1.1, 1.1], vest: 0 }, ANGRY = { th: [0, 0], kn: [0, 0], ar: [2.1, 1.4], vest: 0 }, HELD = { th: [1.45, 1.45], kn: [1.4, 1.4], ar: [0.75, 0.75], vest: 0 };
const sit = (i, j) => { const s = SEC.SEATS[j === undefined ? i : j]; HM.set(i, F0.set(OX - s.X, FLY + 0.5, s.z), 0, -0.1, HM.POSE.sit); };
// Von einem Sitz zum andern: hinaus in den Gang, entlang, hinein
function reseatWalk(i, j, d) {
  const a = SEC.SEATS[i], b = SEC.SEATS[j], l1 = Math.abs(a.z), l2 = Math.abs(b.X - a.X), l3 = Math.abs(b.z); if (d <= 0) return sit(i); if (d >= l1 + l2 + l3) return sit(i, j);
  let X, z, yw; if (d < l1) { X = a.X; z = Math.sign(a.z) * (l1 - d); yw = Math.sign(a.z) * Math.PI / 2; } else if (d < l1 + l2) { const s = Math.sign(b.X - a.X); X = a.X + s * (d - l1); z = 0; yw = s > 0 ? Math.PI : 0; } else { X = b.X; z = Math.sign(b.z) * (d - l1 - l2); yw = -Math.sign(b.z) * Math.PI / 2; }
  HM.set(i, F0.set(OX - X, FLY + HIP, z), yw, 0.06, HM.walk(d * 4.2, 0.4));
}
function runCabin(t) {
  ACF.position.set(0, 0, 0); ACF.rotation.set(0, 0, 0); VU.uClO.value.set(performance.now() / 1000 * 60 % 90000, 0); mkN = 0; MK.forEach(m => { m.visible = false; });
  const sc = S.sc, art = SEC.SEATS[SEC.ART], un = SEC.SEATS[SEC.UNR]; let c = SEC.NPAX;
  const st = (X, z, yaw, lean, o) => { if (c < NP - 2) HM.set(c++, F0.set(OX - X, FLY + HIP, z), yaw, lean, o); };
  for (let i = 0; i < SEC.NPAX; i++) { if (!SEC.taken[i] || sc === 'search') { HM.hide(i); continue; } const j = R.rs[i];
    if (sc === 'article' && j !== undefined) reseatWalk(i, j, (t - CT.CLEAR - (i * 0.37 % 1) * 8) * 1.1); else if (sc === 'unruly' && i === SEC.UNR) continue; else sit(i, sc === 'unruly' ? j : undefined); }
  BAG.visible = PILE.visible = LRM.visible = false; PRS.im.visible = sc === 'press';
  const fwd = 0, aft = Math.PI, fdX = FD.X; let open = 0, lock = true;
  if (sc === 'door') {
    const ok = S.dcase === 'ok', w = smooth(t, 2, CT.CALL - 1); open = ok ? smooth(t, CT.OPEN, CT.OPEN + 3) * (1 - smooth(t, CT.SHUT, CT.SHUT + 3)) : 0; lock = ok ? t < CT.OPEN || t > CT.LOCK : true; const X = ok ? lerp(fdX + 0.95, fdX - 0.42, smooth(t, CT.IN - 2, CT.IN + 3)) : fdX + 0.95;
    if (ok) st(lerp(6.4, X, w), 0, fwd, 0.03, w < 0.99 ? HM.walk(t * 6, 0.3) : t > CT.CALL && t < CT.LOOK ? PH : HM.POSE.stand);
    else { HM.set(SEC.UNR, F0.set(OX - lerp(8.5, X, w), FLY + HIP, 0), fwd, 0.05, w < 0.99 ? HM.walk(t * 6, 0.35) : TALK); if (t > CT.OPEN) { st(lerp(12.5, 6.1, smooth(t, CT.OPEN, CT.OPEN + 9)), 0, fwd, 0.05, t < CT.OPEN + 9 ? HM.walk(t * 7, 0.35) : TALK); } }
    if (!ok && t > CT.LOOK) mark(OX - fdX - 0.95, FLY + 1.95, 0, 'red'); st(35.2, 0, fwd, 0, HM.POSE.stand); }
  else if (sc === 'unruly') { const l = S.lvl, sw = Math.sin(t * 2.4) * 0.12, X = l === 4 ? fdX + 0.62 : un.X;
    if (l === 1) { HM.set(SEC.UNR, F0.set(OX - X + 0.05, FLY + HIP, un.z * 0.75), -Math.PI / 2, 0.03, Object.assign({}, ANGRY, { ar: [1.9 + sw, 0.5] })); st(X + 0.15, 0.42, Math.PI / 2, 0.05, TALK); st(12.9, 0, aft, 0, HM.POSE.stand); }
    if (l === 2) { HM.set(SEC.UNR, F0.set(OX - X, FLY + HIP, 0), fwd, 0.12, Object.assign({}, ANGRY, { ar: [1.5 + sw, 1.35 - sw] })); st(X - 1.0, 0, aft, -0.03, CARRY); st(X + 1.3, 0, fwd, 0, HM.POSE.stand); }
    if (l === 3) { HM.set(SEC.UNR, F0.set(OX - X, FLY + 0.5, un.z), 0, 0.05, HELD); st(X - 0.72, 0, aft, 0.12, CARRY); st(X + 0.62, 0, fwd, 0.12, CARRY); st(5.6, -0.3, 0, 0.05, PH); }
    if (l === 4) { HM.set(SEC.UNR, F0.set(OX - X, FLY + HIP, 0), fwd, 0.14, Object.assign({}, ANGRY, { ar: [1.55 + sw, 1.6 - sw] })); st(X + 1.05, -0.12, fwd, 0.08, CARRY); st(X + 1.9, 0.12, fwd, 0.05, HM.POSE.stand); st(35.2, -0.3, aft, 0.05, PH); }
    mark(OX - X, FLY + (l === 3 ? 1.55 : 1.98), l === 1 ? un.z * 0.75 : l === 3 ? un.z : 0, l > 2 ? 'red' : 'amber'); st(23.6, 0, fwd, 0, HM.POSE.stand); }
  else if (sc === 'special') { SEC.DEP.forEach((i, k) => { const s = SEC.SEATS[i]; mark(OX - s.X, FLY + 1.45, s.z, k ? 'green' : 'amber'); }); { const s = SEC.SEATS[SEC.ARMED]; mark(OX - s.X, FLY + 1.45, s.z, 'blue'); } st(5.75, -0.3, 0, 0.05, PH); st(12.9, 0, 0, 0, HM.POSE.stand); st(35.2, 0, 0, 0, HM.POSE.stand); }
  else if (sc === 'article') {
    const mv = S.mv === 'lrbl', u = mv ? smooth(t, CT.MOVE + 2, CT.MV2) : 0, X = lerp(art.X, LRX, u), carry = mv && t > CT.MOVE + 2 && t < CT.MV2, near = smooth(t, CT.MOVE - 4, CT.MOVE);
    BAG.visible = t >= CT.FOUND - 2 || S.view === 'fund'; if (carry) BAG.position.set(OX - X - 0.42, FLY + 0.95, 0); else if (u >= 1) BAG.position.set(OX - LRX, FLY, LRZ); else BAG.position.set(OX - art.X + 0.05, FLY, 0.34);
    LRM.visible = mv; PILE.visible = t >= CT.COVER; if (PILE.visible) { PILE.position.copy(BAG.position); PILE.scale.setScalar(0.35 + 0.65 * smooth(t, CT.COVER, CT.COVER + 5)); }
    if (t >= CT.FOUND) mark(BAG.position.x, BAG.position.y + (carry ? 1.05 : 0.62) + (t > CT.COVER ? 0.2 : 0), BAG.position.z, 'red');
    if (mv && t > CT.MOVE - 4) { if (u >= 1) st(LRX - 1.1, 0.1, aft, t < CT.COVER + 5 ? 0.35 : 0, t < CT.COVER + 5 ? CARRY : HM.POSE.stand); else st(X, 0, u > 0 ? aft : fwd, carry ? 0 : 0.2, u > 0 ? Object.assign({}, HM.walk(t * 6, 0.3), { ar: [1.1, 1.1] }) : TALK); } else st(lerp(art.X - 1.2, art.X - (t > CT.CLEAR && !mv ? 1.5 : 1.2), 1), 0, t < CT.FOUND ? 0 : aft, t > CT.FOUND && t < CT.TELL ? 0.4 : !mv && t > CT.MOVE && t < CT.COVER + 5 ? 0.35 : 0, TALK);
    st(5.75, -0.3, 0, 0.05, t > CT.TELL ? PH : HM.POSE.stand); st(t > CT.CLEAR ? lerp(12.9, 14.6, near) : 12.9, 0, aft, 0, t > CT.CLEAR && t < CT.CLR2 ? TALK : HM.POSE.stand); }
  else if (sc === 'search') { const k = Math.min(R.list.length, Math.floor(t / CT.STEP)), a = R.list[k]; const X = a && !a.ext && a.b[2] > 3 && a.b[0] > 4 ? lerp(a.b[0] + 0.6, a.b[1] - 0.6, (t % CT.STEP) / CT.STEP) : 13.6; st(X, 0, aft, 0.25, Object.assign({}, HM.walk(t * 5, 0.25), { ar: [1.0, 0.5] })); st(X - 1.2 < 4.6 ? X + 1.2 : X - 1.2, 0.05, aft, 0.1, HM.walk(t * 5 + 2, 0.25)); }
  else { st(5.75, -0.2, aft, 0, HM.POSE.stand); st(12.9, 0, aft, 0, HM.POSE.stand); st(23.6, 0, fwd, 0, HM.POSE.stand); st(35.2, 0, fwd, 0, HM.POSE.stand); }
  while (c < NP - 2) HM.hide(c++);
  FD.set(open, lock);
  for (let i = 0; i < 2; i++) if (sc === 'search') HM.hide(NP - 2 + i); else HM.set(NP - 2 + i, F0.set(OX - 3.52, E.CY + 0.13, i ? 0.56 : -0.56), 0, -0.12, HM.POSE.pilot);
  ARE.forEach(a => { const i = sc === 'search' ? R.list.indexOf(a.a) : -1; a.g.visible = i >= 0; if (i < 0) return; const d = t >= (i + 1) * CT.STEP, n = !d && t >= i * CT.STEP, col = lin(d ? C.green : n ? C.amber : '#aab6c4'); a.m.color.copy(col); a.lm.color.copy(col); a.m.opacity = n ? 0.32 : d ? 0.2 : 0.07; });
  if (PRS.im.visible) { const d = SEC.dp(S.alt, S.cab); PRS.set(d, SEC.dpLevel(d)); }
}

/* ---------- Luftraum ---------- */
function runFlight(t) {
  const a = SEC.own(S, t), a2 = SEC.own(S, t + 0.3), y = a.ft * FTM; ACF.rotation.set(clamp((a2.hdg - a.hdg) * 5.5, -24, 24) * DEG, -a.hdg * DEG, clamp((a2.ft - a.ft) * 0.045, -4, 4) * DEG, 'YZX'); ACF.position.set(a.x, y - E.CY * ZOOM, a.z);
  SEC.traffic(S, t).forEach((q, i) => { const f = poseFleet(q.k, 0), far = Math.hypot(q.x - a.x, q.z - a.z), on = !f.bad && far < 3200; f.g.visible = on; if (!on) return; f.g.scale.setScalar(ZOOM); f.g.position.set(q.x, q.ft * FTM, q.z); f.g.rotation.y = -q.hdg * DEG; const q2 = SEC.traffic(S, t + 0.3)[i]; f.bk.rotation.x = clamp((q2.hdg - q.hdg) * 5.5, -24, 24) * DEG;
    RIB[i + 1](u => SEC.traffic(S, u)[i], t);
    const b = VSEP[i], sh = S.fsc === 'lost' && far < 420; b.visible = sh; if (sh) { const h = Math.abs(q.ft - a.ft) * FTM; b.position.set((q.x + a.x) / 2, (q.ft * FTM + y) / 2, (q.z + a.z) / 2); b.bar.scale.y = Math.max(1, h); b.v = Math.abs(q.ft - a.ft); b.m.color.copy(lin(h < 100 ? C.red : C.green)); } });
  RIB[0](u => SEC.own(S, Math.max(0, u)).x > 0 || u > 0 ? SEC.own(S, u) : { x: u * SEC.V0, z: 0, ft: 0, hdg: 0 }, t);
  const L = SEC.levels(S); LVL.forEach((l, i) => { l.g.position.set(a.x, L[i] * FTM, a.z); const w = i === 1; l.m.opacity = w ? 0.42 : 0.28; }); gridT.offset.set((a.x / 200) % 1, (-a.z / 200) % 1); TRK.position.y = -14;
}

/* ---------- Flugplatz ---------- */
function runGround(t) {
  const z = S.gsc === 'zones', pd = SEC.PADS[S.pad], G = SEC.GT; ZONES.visible = z; UPIPE.visible = !z;
  const q = z ? { x: -30, z: -258, yaw: Math.PI / 2 } : SEC.taxiAt(S.pad, t); ACF.position.set(q.x, 0, q.z); ACF.rotation.set(0, q.yaw, 0, 'YZX'); ACF.updateMatrixWorld(true); shadeP.position.set(q.x, 0.012, q.z);
  [['a359', -210], ['b789', -120]].forEach(([k, x]) => { const f = poseFleet(k, 1); f.g.visible = !f.bad; if (f.bad) return; f.g.scale.setScalar(1); f.g.position.set(x, -f.y0, -256); f.g.rotation.y = Math.PI / 2; f.bk.rotation.x = 0; f.sh.position.y = f.y0 + 0.05; });
  const c = R.chk, nk = S.night ? 0.12 : 1, col = lin(c.ok ? C.green : C.red).multiplyScalar(nk); ASM.material.color.setScalar(nk); ZONES.children.forEach(m => { m.material.opacity = (m.userData.op || (m.userData.op = m.material.opacity)) * (S.night ? 0.3 : 1); }); RING.visible = RINGF.visible = !z; RING.position.x = RINGF.position.x = pd.x; RING.position.z = RINGF.position.z = pd.z; RING.material.color.copy(col); RINGF.material.color.copy(col);
  const bomb = !z && S.gcase === 'bomb'; ASM.visible = WARR.visible = bomb; ASM.position.x = R.as.x; ASM.position.z = R.as.z; const wx = S.wf === 'w' ? 1 : -1; WARR.position.set(pd.x - wx * 130, 0.5, pd.z + 62); WARR.rotation.y = wx > 0 ? 0 : Math.PI; WARR.scale.setScalar(52);
  const su = bomb ? smooth(t, G.STOP + 2, G.STAIR) : 0; STAIR.forEach(s => { s.g.visible = su > 0.01; s.g.position.z = -42 * (1 - su); setDoor(s.id, bomb ? smooth(t, G.STAIR, G.STAIR + 4) : 0); });
  // Fluggäste: im Flugzeug sitzen, durch den Gang, über die Treppe, zum Sammelplatz
  const D = new Set(); if (bomb) for (const p of R.pax) { const e = SEC.EXITS.find(x => x.id === p.e), sr = STAIR[p.e === '1L' ? 0 : 1], dx = Math.abs(e.X - p.s.X), l0 = Math.abs(p.s.z) + dx + 1.6, r = (p.out - t) * 1.5; D.add(p.i);
    if (t < G.OUT - 2 || r > l0) { HM.set(p.i, F0.set(OX - p.s.X, FLY + 0.5, p.s.z), 0, -0.1, HM.POSE.sit, ACF.matrixWorld); continue; }
    if (r > 0) { let x, zz, yw; if (r < 1.6) { x = e.x; zz = -(1.6 - r); yw = Math.PI / 2; } else if (r < 1.6 + dx) { const s = Math.sign(e.X - p.s.X); x = e.x + s * (r - 1.6); zz = 0; yw = s > 0 ? Math.PI : 0; } else { x = OX - p.s.X; zz = Math.sign(p.s.z) * (r - 1.6 - dx); yw = Math.sign(p.s.z) * Math.PI / 2; } HM.set(p.i, F0.set(x, FLY + HIP, zz), yw, 0.06, HM.walk(t * 6 + p.i, 0.35), ACF.matrixWorld); continue; }
    let d = (t - p.out) * 1.9; const ls = 8.6 - 1.6; if (d < ls) { const zz = -1.6 - d, y = zz > sr.z0 ? sr.h : sr.h * (1 - (sr.z0 - zz) / (sr.z0 - sr.z1)); HM.set(p.i, F0.set(e.x + ((p.k % 2) - 0.5) * 0.4, y + HIP, zz), Math.PI / 2, 0.02, HM.walk(t * 7 + p.i, 0.4), ACF.matrixWorld); continue; }
    d = (d - ls) * 2.6; const a0 = F0.set(e.x, 0, -8.8).applyMatrix4(ACF.matrixWorld), an = p.i * 2.399, rr = 1.15 * Math.sqrt((p.i % 130) + 1), Q = [[a0.x, a0.z]]; if (S.wf === 'e') { const s = p.e === '1L' ? -1 : 1; Q.push([pd.x - 9, pd.z + s * 33], [pd.x + 12, pd.z + s * 35]); } Q.push([R.as.x + Math.cos(an) * rr, R.as.z + Math.sin(an) * rr]);
    let i = 0, L = 0; for (; i < Q.length - 1; i++) { L = Math.hypot(Q[i + 1][0] - Q[i][0], Q[i + 1][1] - Q[i][1]); if (d < L) break; d -= L; }
    if (i >= Q.length - 1) { const w = Q[Q.length - 1]; HM.set(p.i, F0.set(w[0], HIP, w[1]), _yaw(pd.x - w[0], pd.z - w[1]) + Math.sin(p.i) * 0.6, 0, HM.POSE.stand); } else { const k = d / L; HM.set(p.i, F0.set(lerp(Q[i][0], Q[i + 1][0], k), HIP - 0.02, lerp(Q[i][1], Q[i + 1][1], k)), _yaw(Q[i + 1][0] - Q[i][0], Q[i + 1][1] - Q[i][1]), 0.12, HM.walk(t * 9 + p.i, 0.65)); } }
  for (let i = 0; i < SEC.NPAX; i++) if (!D.has(i)) { if (SEC.taken[i] && !z) { const s = SEC.SEATS[i]; HM.set(i, F0.set(OX - s.X, FLY + 0.5, s.z), 0, -0.1, HM.POSE.sit, ACF.matrixWorld); } else HM.hide(i); }
  let n = SEC.NPAX; if (bomb && t > G.STAIR) for (const s of STAIR) HM.set(n++, F0.set(s.e.x + 0.62, FLY + HIP, -1.25), Math.PI / 2, 0, TALK, ACF.matrixWorld); while (n < NP) HM.hide(n++);
  // Feuerwehr wartet mit Abstand
  TRUCKS.forEach((k, i) => { const u = smooth(t, 30 + i * 4, G.STOP + 8 + i * 4); k.g.visible = !z; k.g.position.set(pd.x + 118 + i * 14, 0, lerp(-172, pd.z + 26, u)); k.g.rotation.y = Math.PI / 2 * (1 - 0.0); k.bl.forEach((b, j) => { b.visible = Math.sin(t * 11 + j * Math.PI + i) > 0; }); });
}
function runAll(t) {
  U.uT.value = performance.now() / 1000 % 4000; if (S.mode === 'cabin') runCabin(t); else if (S.mode === 'flight') runFlight(t); else runGround(t);
  HM.done(); const q = S.mode === 'flight' ? 460 : 120; keyL.position.copy(ACF.position).addScaledVector(SUN, q); keyL.target.position.copy(ACF.position);
}
