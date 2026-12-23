// Ablauf: aus Aufgabe, Schritt und Ansicht werden Ziele für alle Teile; die Bildschleife gleicht an. Dazu Schrittfolge, Flug und Pfeile auf der Windseite.
const isWind = () => S.ms ? !!(STEP && STEP.flip) : !!task().wind;
const HANDS = { th: 0, line: 0, ring: 0, y: -12, sd: 'L', dot: null, drag: null };       // Reiter By hand: das stellt die Person selbst
function focus() { if (S.mode === 'hand') return HANDS.line; if (!STEP || !STEP.m || !STEP.m.length) return null; return STEP.m[STEP.m.length - 1]; }
const focA = () => { const f = focus(); return f === null ? 0 : typeof f === 'number' ? f : f.a; }, focW = () => { const f = focus(); return f && f.w ? WIN[f.w] : null; };
function goals() {
  const w = isWind(), h = S.mode === 'hand', st = STEP || { th: 0 }; GOAL.flip = S.ms && st.flip !== undefined ? st.flip : w ? 1 : 0; GOAL.park = w ? 0 : 1; GOAL.ex = S.ms && st.ex || 0;
  if (w) { GOAL.ring = h ? HANDS.ring : st.th || 0; const sd = h ? HANDS.sd : st.sd || 'L'; setSlide(sd); GOAL.s = h ? HANDS.y : sd === 'G' ? -GRID0 : -(st.s || 120) * SL[sd].k; GOAL.hand = 0; GOAL.strip = 0; }
  else { GOAL.th = h ? HANDS.th : st.th || 0; GOAL.strip = S.view === 'strip' ? 1 : 0; if (!(h && HANDS.drag)) GOAL.hand = S.view === 'read' ? -focA() : S.view === 'strip' ? 180 : 0; }
}
const RATE = { th: 3.4, ring: 3.4, hand: 3.4, flip: 3.2, s: 3.6, park: 3.4, strip: 1.7, ex: 3 }, CIRC = { th: 1, ring: 1, hand: 1 };
let settled = true;
function approach(dt, jump) {
  let m = 0; for (const k in RATE) { const d = CIRC[k] ? w180(GOAL[k] - NOW[k]) : GOAL[k] - NOW[k], big = CIRC[k] ? 1 : 57; if (jump || Math.abs(d) * big < 0.02) { NOW[k] = GOAL[k]; continue; } m = 1; const fast = S.mode === 'hand' && (k === 'th' || k === 'ring' || k === 's') ? 30 : RATE[k]; let q = d * (1 - Math.exp(-dt * fast)); const mn = k === 'strip' ? dt * 0.28 : CIRC[k] ? dt * 6 : dt * 0.25; if (Math.abs(q) < mn) q = Math.sign(d) * Math.min(Math.abs(d), mn); NOW[k] += q; } if (m) dirty = true; settled = !m; return m;
}
function poseDevice() {
  const lift = Math.sin(clamp(NOW.flip, 0, 1) * Math.PI); DEV.position.y = 0.38 + lift * 9 + NOW.ex * 2; HAND.rotation.z = -NOW.hand * D2R; FLIP.rotation.y = Math.PI * NOW.flip; DISC.rotation.z = -NOW.th * D2R; ROSE.rotation.z = NOW.ring * D2R;
  DISC.position.z = ZA + 0.01 + NOW.ex * 2.4; hub.position.z = ZA + ZD + 0.05 + NOW.ex * 3.4; PB.position.z = ZA - 0.18 + NOW.ex * 1.4; ROSE.position.z = NOW.ex * 2.2; grom.position.z = ZA - 0.02 + NOW.ex * 2.2;
  SLIDE.visible = NOW.park < 0.5; SLIDE.position.y = NOW.s + smooth(NOW.park * 2) * 26; PARK.visible = !SLIDE.visible; PARK.position.x = 18.5 + (1 - NOW.park) * 24;
  const w = isWind(), st = STEP || {}, M = !w && STEP && STEP.m ? STEP.m : [];
  MARKS.forEach((k, i) => { k.on = false; const c = M.filter(m => (m.c === 'read') === !!i)[0]; if (S.mode === 'hand') { if (!i && !w) { k.on = true; k.a = HANDS.line; k.r0 = 4.7; k.r1 = 7.05; } } else if (c && (!S.hide || S.st === 0 && !i) && NOW.ex < 0.02) { k.on = true; k.a = c.a; const W = c.w && WIN[c.w]; k.r0 = W ? W.r0 - 0.12 : 5.25; k.r1 = W ? W.r1 + (c.w === 'as' || c.w === 'alt' ? 0.4 : 0.26) : 7.05; if (i && S.view === 'fly' && S.flying && task().fly) { const f = task().fly(S.v), o = f.fuel !== undefined ? f.fuel : f.d; k.a = A(Math.max(0.001, o * S.u)); } } placeMark(k); });
  drawWind(w ? st : null);
}
/* ---------- Windseite ---------- */
let WL = [];                                                                        // Schilder der Windseite: [Text, x, y, Klasse]
const curDot = () => S.mode === 'hand' ? HANDS.dot : STEP && STEP.dot;
function drawWind(st) {
  const dot = st && (S.mode !== 'hand' ? st.dot : HANDS.dot), k = cmKt(); DOT.visible = !!dot && !(S.hide && S.mode === 'quiz'); WL = []; for (const a in ARW) ARW[a].visible = false; LINES.forEach(l => { l.visible = false; }); if (!st) return; const z = ZA + 0.12;
  if (dot) DOT.position.set(dot.d * k * sind(dot.ang), dot.d * k * cosd(dot.ang), ZA - 0.01);
  if (S.hide || S.mode === 'hand') return;
  (st.ln || []).forEach(([h, d], i) => { const l = LINES[i], t = h + d, px = -st.s * k * sind(h), py = -st.s * k * cosd(h), b = -(px * sind(t) + py * cosd(t)), q = [px + sind(t) * b, py + cosd(t) * b], h2 = Math.sqrt(Math.max(0, 4.8 * 4.8 - q[0] * q[0] - q[1] * q[1])); l.visible = h2 > 0; l.scale.y = h2 * 2; l.position.set(q[0], q[1], ZA - 0.012); l.rotation.z = -t * D2R; });
  if (!dot) return; const a = dot.ang - NOW.ring, D = [dot.d * k * sind(a), dot.d * k * cosd(a)], O_ = [0, NOW.s], sh = st.sh || {}, V0 = -NOW.s, tri = sh.d || sh.g;
  if (sh.w || tri && !sh.x) { ARW.wind.set([0, 0], D, z + 0.04); WL.push([`Wind ${Math.round(dot.d)} kt`, D[0] / 2, D[1] / 2, 'wind']); }
  if (tri && !sh.x && st.sd !== 'G') { ARW.tas.set(O_, [0, 0], z); ARW.gs.set(O_, D, z + 0.02); const r = { drift: atan2d(D[0], D[1] + V0), gs: Math.hypot(D[0], D[1] + V0) / k }; WL.push([S.view === 'tri' ? `TAS ${Math.round(V0 / k)} kt` : '', 0, S.view === 'tri' ? NOW.s * 0.45 : -4.2, 'tas']); WL.push([(sh.g ? `GS ${Math.round(r.gs)} kt` : '') + (sh.d ? (sh.g ? ', d' : 'D') + `rift ${lr(r.drift)}` : ''), D[0], D[1], 'gs', 1]); }
  if (sh.x) { ARW.h.set([0, 0], [0, D[1]], z); ARW.x.set([0, D[1]], D, z + 0.02); WL.push([`${Math.round(Math.abs(D[1]) / k)} kt ${D[1] <= 0 ? 'headwind' : 'tailwind'}`, 0, D[1] / 2, 'tas', D[0] > 0 ? -1 : 1]); WL.push([`${Math.round(Math.abs(D[0]) / k)} kt crosswind`, D[0], D[1], 'own', 1]); }
}
/* ---------- Schritte ---------- */
const HOLD = 3.6;
function setStep(i, user) { S.st = clamp(i, 0, Math.max(0, STEPS.length - 1)); STEP = STEPS[S.st] || null; S.wait = 0; S.u = 0; S.flying = false; if (user) S.play = false; if (S.view === 'fly' && S.st === STEPS.length - 1 && canFly()) S.flying = true; goals(); go(S.view, false); syncUi(); }
const canFly = () => !S.ms && !!task().fly && !S.hide && task().fly(S.v).d < 126;
function restart() { S.play = true; setStep(0); }
function advance(dt) {
  if (S.hide || S.mode === 'hand') return; const end = S.st >= STEPS.length - 1;
  if (S.flying && end) { if (S.u < 1 && S.play && NOW.flip < 0.01) { S.u = Math.min(1, S.u + dt / 11); dirty = true; if (S.u >= 1) { S.play = false; syncUi(); } } return; }
  if (!S.play || !settled) return; S.wait += dt; if (S.wait < HOLD) return; if (!end) setStep(S.st + 1); else { S.play = false; syncUi(); }
}
function load(id, v, view, st) { S.ms = null; S.task = id; S.v = { ...defs(id), ...v }; S.hide = false; solve(); S.view = VIEWOK(view) ? view : 'face'; S.st = 0; S.play = true; setStep(st === undefined ? 0 : st < 0 ? STEPS.length + st : st); if (st !== undefined) { S.play = S.flying; syncUi(); } }
function show(ms, view) { S.ms = ms; S.hide = false; solve(); S.view = view; S.play = ms.length > 1; setStep(0); }
const VIEWOK = v => v === 'face' || v === 'read' || v === 'tri' && isWind() && !S.ms && S.task !== 'xw' && S.task !== 'multi' || v === 'strip' && !S.ms && !!task().strip || v === 'fly' && canFly();
