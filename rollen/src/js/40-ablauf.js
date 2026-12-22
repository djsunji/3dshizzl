// Ablauf: Weg aus Knoten, Tempo, Rollhalteorte und Haltebalken, Freigaben, Verkehr, Runway Incursion, Funk mit Readback.
const CALL = 'Alpina 543';
let PATH = X.pathOf(['TP', 'T2', 'T1', 'J1']), NODES = ['TP', 'T2', 'T1', 'J1'], HLD = [], TAIL = [];
const pushPath = X.pathOf(['TP', 'TS', 'G']);
function setPath(nodes) { NODES = nodes.slice(); PATH = X.pathOf(NODES); HLD = X.holdsOn(PATH).filter(o => o.toward && o.h.pat !== 'I' && (!o.h.lvp || S.tod === 'lvp')); wayDirty = true; }
let wayDirty = true;
const cleared = o => S.clr.has(o.h.id);
const nextHold = () => HLD.find(o => o.s > S.s - 0.6 && !cleared(o)) || null;
const nextNode = () => { const c = PATH.corners.find(c => c.s > S.s - 0.5); return c ? { k: c.i, n: NODES[c.i], s: c.s } : null; };

/* ---------- Abzweigungen: der nächste Knoten, an dem man wählen kann ---------- */
// Freies Rollen: der Weg wird immer um zwei Knoten voraus verlängert, ohne Wahl geradeaus (sonst die einzige Möglichkeit)
function junction() {
  if (S.mode !== 'taxi' || !S.free) return null;
  for (let i = 1; i < NODES.length - 1; i++) { const c = X.choices(NODES[i - 1], NODES[i]); if (Object.keys(c).length < 2) continue; const cs = cornerS(i); if (cs < S.s - 0.5) continue; return { i, c, s: cs, cur: X.turnOf(NODES[i - 1], NODES[i], NODES[i + 1]) }; }
  return null;
}
const cornerS = i => { const c = PATH.corners.find(c => c.i === i); return c ? c.s : 1e9; };
function extend() {
  while (NODES.length < 12) { const n = NODES.length, a = NODES[n - 2], b = NODES[n - 1]; if (b === 'RW' || b === 'RE') break; const c = X.choices(a, b), t = c.straight || c.left || c.right; if (!t) break; NODES.push(t); }
}
function choose(dir) {
  const j = junction(); if (!j || !j.c[dir] || j.s - S.s < 2) return;
  NODES = NODES.slice(0, j.i + 1).concat([j.c[dir]]); extend(); setPath(NODES); changed(); syncUi();
}
function startFree(nodes, s) { S.free = true; NODES = nodes.slice(); extend(); setPath(NODES); S.s = s || 0; }

/* ---------- Weg der grünen Lichter: bis zur Freigabegrenze ---------- */
function refreshWay() {
  wayDirty = false; const L = [], to = S.mode === 'taxi' ? wayEnd() : 0;
  if (S.mode === 'taxi') for (let s = Math.max(0, S.s + 8); s < to; s += 7.5) { const p = X.poseAt(PATH, s); L.push([p.nx, 0.06, p.nz, LC.g]); }
  setWay(L); GRN.all.visible = !S.greens; GRN.way.visible = S.greens;
}
function wayEnd() { const h = nextHold(); let e = h ? h.s - 2 : PATH.len; const w = S.goal; if (w && S.free) { const g = goalPath(); if (g !== null) e = Math.min(e, g); } return Math.min(e, S.s + 900); }
// So weit stimmt der Weg mit der Freigabe überein
function goalPath() { let i = 0; const G = S.goal; const k0 = G.indexOf(NODES[1]); if (k0 < 0) return null; for (i = 1; i < NODES.length; i++) if (NODES[i] !== G[k0 + i - 1]) break; return i >= NODES.length || G[k0 + i - 1] === undefined ? null : cornerS(i - 1); }

/* ---------- Verkehr ---------- */
// S.traffic: land (Landung auf 27), dash33 (Start auf 33), give (Dash 8 auf A), car (Fahrzeug auf der Piste), null
let trP = null;
function setTraffic(k, o) { S.traffic = k; S.tt = 0; S.tr = Object.assign({ d0: 2600, ga: null, v: 8 }, o || {}); trP = null; stepTraffic(0); }
function stepTraffic(dt) {
  S.tt += dt; TRF.a321.visible = false; if (TRF.dash) TRF.dash.visible = false; TRF.car.visible = false; trP = null;
  if (S.traffic === 'land') { trP = X.landing(S.tt, S.tr.d0, S.tr.ga); putTraffic(TRF.a321, trP); TRF.a321.userData.land.visible = trP.ph !== 'taxi'; }
  else if (S.traffic === 'dash33') { trP = X.dashTo(S.tt - 2); if (trP.s < 6000) putTraffic(dash(), trP); }
  else if (S.traffic === 'give') { trP = X.dashTaxi(S.tt, S.tr.v, S.tr.s0); putTraffic(dash(), trP); }
  else if (S.traffic === 'car') { const u = Math.min(S.tt * 9, 150); trP = { x: 1200, y: 0, z: 90 - u, dx: 0, dz: -1, v: u < 150 ? 9 : 0 }; putTraffic(TRF.car, trP); }
}
// Ist die Piste belegt? Landung: bis das Flugzeug den Rollhalteort passiert hat (A1) bzw. die Piste verlassen hat
const landPassed = () => S.traffic === 'land' && trP && trP.x > 120 && trP.ph !== 'go-around';
const dashGone = () => S.traffic !== 'dash33' || !trP || trP.s > 260;

/* ---------- Runway Incursion ---------- */
function incursion(o, why) {
  const prev = { nodes: NODES.slice(), s: Math.max(0, o.s - 25) };
  let dist = null; if (S.traffic === 'land' && trP && trP.x < 200) dist = Math.max(0, -trP.x); else if (S.traffic === 'dash33' && trP && trP.s < 200) dist = 800;
  S.inc = { hold: o.h, why, sev: X.severity(dist), prev }; S.vt = S.v = 0; G.err++; changed(); syncUi();
}
function backToHold() {
  const i = S.inc; if (!i) return; S.inc = null;
  // falsche Abzweigung: zurück vor N1, sonst zurück an die Linie
  if (S.free && i.hold.id === 'HB') { const k = NODES.indexOf('J1'); const n = NODES.slice(0, Math.max(2, k)); startFree(n[0] === 'TP' ? ['TP', 'TS', 'T2', 'T1', 'J1'] : n, 0); S.s = cornerS(NODES.indexOf('J1')) - 60; }
  else S.s = i.prev.s;
  if (i.why === 'cond') S.clr.add('H1');
  S.v = 0; S.vt = 0; S.stop = null; wayDirty = true; changed(); syncUi();
}

/* ---------- Rollen ---------- */
const autoStopAt = () => { let e = PATH.len - 0.5; const h = nextHold(); if (h && (S.auto || S.stop === 'line')) e = Math.min(e, h.s - 3); if (typeof S.stop === 'number') e = Math.min(e, S.stop); return e; };
let turnFast = 0;
function stepTaxi(dt) {
  if (S.to) { S.v += 2.1 * dt; S.s += S.v * dt; if (S.v > 95) S.v = 95; wayDirty = false; return; }
  // automatisch: Kurven mit 10 kt und Halt an der Linie; von Hand gilt das gewählte Tempo, auch zu schnell in die Kurve
  const e = autoStopAt(), want = Math.min(S.vt, S.auto ? X.vMax(PATH, S.s, e) : Math.sqrt(Math.max(0, 2 * X.DEC * 0.62 * (e - S.s))));
  S.v += clamp(want - S.v, -X.DEC * 1.6 * dt, X.ACC * dt); if (S.v < 0.02 && want < 0.02) S.v = 0;
  // an der Linie angekommen: stehen bleiben, auch wenn danach die Freigabe kommt (losrollen ist Sache des Piloten)
  if (S.stop === 'line' && S.v === 0 && e - S.s < 1) { S.stop = null; S.vt = 0; syncUi(); }
  const p0 = S.s; S.s = Math.min(PATH.len, S.s + S.v * dt);
  const i = X.poseAt(PATH, S.s); turnFast = Math.abs(i.c) > 0.004 && S.v > X.V_TURN * 1.35 ? 1 : 0;
  for (const o of HLD) if (o.s + 2 > p0 && o.s + 2 <= S.s) {
    if (!cleared(o)) { incursion(o, 'noclr'); break; }
    if (S.cond && o.h.id === 'H1' && !landPassed()) { S.clr.delete('H1'); incursion(o, 'cond'); break; }
  }
  if (S.v > 0.1) wayDirty = true;
}
let gunPose = null;
const SEVPOS = { A: 62, B: 24, C: 12, D: 8 };      // so weit (m) ist die Nase auf B über die Linie gerollt
function stepWorld(dt) {
  S.t += dt;
  let p, y = 0, pitch = 0, bank = 0, conf = 0, gear = 1;
  TRF.tug.visible = false; MAN.g.visible = false;
  if (S.mode === 'taxi') {
    if (S.play && !S.inc) stepTaxi(dt);
    p = X.poseAt(PATH, S.s); if (S.play && S.traffic && !S.inc) stepTraffic(dt);
    if (S.to) { const o = Math.max(0, S.s - S.toS); y = Math.max(0, o * o * 0.00012 < o * 0.14 ? o * o * 0.00012 : o * 0.14 - 40.8); pitch = Math.min(13, o / 16); gear = 1 - smooth(y, 15, 75); if (S.s > PATH.len - 60 || y > 170) endTakeoff(); }
    conf = S.conf ? 2 : 0;
  } else if (S.mode === 'push') {
    if (S.play) { const L = pushPath.len - 1; S.v = S.s > 0.5 && !S.pushHold ? Math.min(1.8, S.v + 0.4 * dt) : 0; S.s = Math.max(pushEnd, S.s - S.v * dt); if (S.s <= pushEnd) S.v = 0; }
    p = X.poseAt(pushPath, S.s);
    TRF.tug.visible = true; TRF.tug.position.set(p.nx + p.dx * 1.0, 0, p.nz + p.dz * 1.0); TRF.tug.rotation.y = Math.atan2(-p.dz, p.dx);
  } else if (S.mode === 'stand') {
    if (S.play) { const go = { ahead: 2.2, left: 0, right: 0, slow: 1.0, gate: 2.6 }[S.marsh] || 0; S.v += clamp(go - S.v, -1.2 * dt, 0.5 * dt); S.s = Math.min(pushPath.len - 2, S.s + S.v * dt); if (S.s >= pushPath.len - 2) S.v = 0; }
    p = X.poseAt(pushPath, S.s); MAN.g.visible = true; MAN.g.position.set(1545 - 3.5, 0, -426); MAN.g.rotation.y = 0; MAN.pose(S.marsh, S.t);
  } else if (S.mode === 'gun') {
    if (S.air) { p = { x: -900, z: 0, dx: 1, dz: 0, h: 270, nx: -883, nz: 0 }; y = 62; pitch = 3; conf = 5; const a = S.t - S.ack; if (a > 0 && a < 4 && U.uDark.value < 0.5) bank = Math.sin(a / 4 * TAU * 2) * 0.22; }
    else p = X.poseAt(gunPath, 330);
  } else if (S.mode === 'sev') {
    p = X.poseAt(sevPath, sevLine + SEVPOS[S.sev === 'E' ? 'D' : S.sev]); if (S.play && S.traffic) { stepTraffic(dt); const T0 = S.sev === 'A' ? 24 : 30; if (S.tt > T0) setTraffic('land', S.tr); }
  }
  // Bestätigung am Boden bei Tag: Ruder und Querruder bewegen
  const a = S.t - S.ack, wag = S.mode === 'gun' && !S.air && a > 0 && a < 4 && U.uDark.value < 0.5 ? Math.sin(a / 4 * TAU * 2) : 0;
  setCfg(conf, wag, wag, gear); LIT.flash = S.mode === 'gun' && a > 0 && U.uDark.value > 0.5 ? a : -9;
  LIT.taxi = S.mode === 'taxi' ? S.v > 0.05 || S.vt > 0 : S.mode === 'gun' || S.mode === 'sev'; if (S.mode === 'gun' && !(a > 0 && a < 2.4)) LIT.taxi = S.air;
  LIT.strobe = S.mode === 'taxi' ? onRunway(p) || S.to : S.air && S.mode === 'gun'; LIT.beacon = true;
  placeCraft(p, y, pitch, bank); cur = p; cur.y = y;
  GUN.step(S.mode === 'gun' ? S.sig : null, S.t, V(p.nx, y + 4, p.nz));
  // Haltebalken: an, solange der Rollhalteort nicht freigegeben ist
  for (const h of X.HOLDS) if (h.pat !== 'I') setBar(h.id, !S.barsOff && (h.pat === 'A' || S.tod === 'lvp') && !barFree(h));
  if (wayDirty) refreshWay();
}
let cur = null;
const barFree = h => S.mode === 'taxi' && S.clr.has(h.id) && !(S.cond && h.id === 'H1' && !landPassed());
const onRunway = p => Math.abs(p.nz) < RW.H + 4 && p.nx > -60 && p.nx < RW.L + 60 || X.distX2(p.nx, p.nz) < 19;
const pushEnd = 42, gunPath = X.pathOf(['T2', 'T1']), sevPath = X.pathOf(['J1', 'RB', 'RC']), sevLine = X.holdsOn(sevPath)[0].s;
function endTakeoff() { S.to = false; S.v = 0; S.play = false; S.done = true; G.ph = 'done'; changed(); syncUi(); }

/* ---------- Funk: die Rollfreigabe bis zum Start (Reiter Taxi) ---------- */
const G = { ph: 'req', err: 0, rb: 0, log: [], ask: null };
const say = (who, t) => { G.log.push([who, t]); if (G.log.length > 40) G.log.shift(); };
const ROUTE = ['TP', 'TS', 'T2', 'T1', 'J1', 'X', 'E1', 'R1', 'RB'];
function gameReset(at) {
  Object.assign(G, { ph: 'req', err: 0, rb: 0, log: [], ask: null }); Object.assign(S, { mode: 'taxi', free: true, clr: new Set(), cond: false, inc: null, to: false, done: false, conf: false, v: 0, vt: 0, stop: null, auto: false, goal: null, play: true, sig: S.sig });
  setTraffic(null); startFree(['TP', 'TS'], 40); wayDirty = true; changed(); syncUi();
}
// Fragen mit Antworten: ok = Index der richtigen Rücklesung, then = was danach gilt
const ASK = {
  taxi: { who: 'Ground', t: `${CALL}, taxi to holding point A1, runway 27, via N1 and A. Hold short of runway 33.`, a: ['Taxi to holding point A1, runway 27, via N1 and A, holding short of runway 33, ' + CALL, 'Taxi to runway 27 via N1 and A, ' + CALL, 'Roger, ' + CALL], again: 'Negative. I say again: hold short of runway 33.', why: 'The hold-short instruction and the runway must be read back.', then: () => { S.goal = ROUTE; S.greens = true; G.ph = 'toX'; } },
  cross: { who: 'Ground', t: `${CALL}, cross runway 33, report runway vacated.`, a: ['Crossing runway 33, wilco, ' + CALL, 'Roger, ' + CALL, 'Crossing, ' + CALL], again: 'Read back the runway: cross runway 33.', why: 'A clearance to cross needs the runway designator in the read-back.', then: () => { S.clr.add('HXW'); G.ph = 'crossing'; } },
  line: { who: 'Tower', t: `${CALL}, behind the landing A321, line up and wait runway 27, behind.`, a: ['Behind the landing A321, line up and wait runway 27, behind, ' + CALL, 'Line up and wait runway 27, ' + CALL, 'Behind the A321, taking off runway 27, ' + CALL], again: `${CALL}, negative. Behind the landing A321, line up and wait runway 27, behind.`, why: 'The condition must be read back, at the start and at the end.', then: () => { S.clr.add('H1'); S.clr.add('H1C'); S.cond = true; G.ph = 'lineup'; } },
  to: { who: 'Tower', t: `${CALL}, wind 280 degrees 6 knots, runway 27, cleared for take-off.`, a: ['Runway 27, cleared for take-off, ' + CALL, 'Taking off, ' + CALL, 'Roger, rolling, ' + CALL], again: 'Read back the clearance and the runway.', why: 'Take-off clearance and runway are read back in full.', then: () => { S.to = true; S.conf = true; S.toS = Math.max(S.s + 1300, 0); S.v = Math.max(S.v, 0.5); G.ph = 'takeoff'; S.play = true; if (S.view !== 'cockpit') go('chase'); } },
};
function ask(k) { const A = ASK[k]; say(A.who, A.t); const o = [0, 1, 2], r = (k.length + G.log.length) % 3; G.ask = { k, ord: [o[r], o[(r + 1) % 3], o[(r + 2) % 3]], bad: -1 }; changed(); syncUi(); }
function readback(i) { const q = G.ask; if (!q) return; const A = ASK[q.k], j = q.ord[i]; say('You', A.a[j]); if (j === 0) { G.ask = null; A.then(); wayDirty = true; } else { G.rb++; q.bad = i; say(A.who, A.again); } changed(); syncUi(); }
// Was der Pilot gerade funken kann
function radio() {
  if (G.ask || S.inc) return null;
  const h = nextHold(), at = h && h.s - S.s < 45 && S.v < 0.3 ? h.h.id : '';
  if (G.ph === 'req') return ['req', 'Request taxi'];
  if (G.ph === 'toX' && at === 'HXW') return ['cross', 'Holding short of runway 33'];
  if (G.ph === 'crossing' && cur && cur.x < 350 - 95 && cur.x > 0) return ['vac', 'Report runway vacated'];
  if (G.ph === 'toA1' && (at === 'H1' || at === 'H1C')) return ['ready', 'Ready for departure'];
  if (G.ph === 'lineup' && Math.abs(cur.nz) < 3 && S.v < 0.3 && cur.dx > 0.98) return ['lined', 'Lined up and waiting'];
  return null;
}
function doRadio(k) {
  if (k === 'req') { say('You', `Ground, ${CALL}, stand 21, request taxi.`); ask('taxi'); }
  else if (k === 'cross') { say('You', `${CALL}, holding short of runway 33.`); say('Ground', `${CALL}, hold position. Traffic is a Dash 8 departing runway 33.`); say('You', `Holding, ${CALL}`); setTraffic('dash33'); G.ph = 'waitX'; }
  else if (k === 'vac') { say('You', `${CALL}, runway 33 vacated.`); say('Ground', `${CALL}, continue to holding point A1, contact Tower 118.105.`); say('You', `Holding point A1, 118.105, ${CALL}`); G.ph = 'toA1'; }
  else if (k === 'ready') { say('You', `Tower, ${CALL}, ready for departure.`); setTraffic('land', { d0: 3300 }); ask('line'); }
  else if (k === 'lined') { say('You', `${CALL}, lined up runway 27.`); ask('to'); }
  changed(); syncUi();
}
function gameStep() {
  if (S.mode !== 'taxi' || !S.free) return;
  if (G.ph === 'waitX' && dashGone()) { G.ph = 'askX'; ask('cross'); }
  if (G.ph === 'crossing' && cur && cur.x < 250) S.clr.delete('HXW');
  if (G.ph === 'lineup' && cur && Math.abs(cur.nz) < 1 && S.s > cornerS(NODES.indexOf('R1')) + 70 && S.stop === null) { S.stop = S.s + 25; }
}
