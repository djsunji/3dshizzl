/* F-35B, Teil 50: Reiter Fly. Triebwerk, Umbau, Schweben und Flug bedienen, Anzeigen, Meldungen, Anzeige im Bild, Diagramme, Bildschirme im Cockpit und Bild im Helmvisier.
   Der Zustand E kommt aus dem Rechenkern (00-rechnen.js). */
const E = newState();
let dirty = true;                       // das Bild muss neu gezeichnet werden
const S = { skin: 1, cut: false, labels: true, flows: true, motion: 'real', hud: false, ovr: '', pause: false, sel: null, lesson: -1, lblIds: [], pull: 0, off: V(0, 0, 0), act: '', refuel: false, site: 'pad', mass: 16800, oat: 15, elev: 0, lid: true, vlSink: null };
const f0 = v => String(Math.round(v) || 0), f1 = v => v.toFixed(1), f2 = v => v.toFixed(2);
const NOTES = {
  st1: 'Battery on. The integrated power package starts: a small gas turbine with its own generator.', st2: 'The power package now drives the starter-generators, and they turn the engine.', st3: 'More than 12 % N2: throttle to idle, fuel and ignition on. Watch the EGT.', st4: 'The engine runs by itself. Its starter-generators now produce the electric power.', st5: 'Idle, 270 volts. The power package changes over to cooling.',
  sd1: 'Idle for a while so that the turbine cools evenly.', sd2: 'Throttle off: the fuel is shut, the engine runs down.', sd3: 'Engine off.',
  fc1: 'Stick back: both stabilators go trailing edge up.', fc2: 'Stick forward: trailing edge down.', fc3: 'Stick left: left flaperon up, right one down, the stabilators move against each other.', fc4: 'Stick right: the other way round.', fc5: 'Left pedal: both rudders to the left.', fc6: 'Right pedal: both rudders to the right.', fc7: 'Back to neutral. Check complete.',
  ab1: 'Medium power: the nozzle has started to close.', ab2: 'MIL: maximum thrust without afterburner, 120 kN.', ab3: 'First stage of the afterburner. The nozzle opens at once.', ab4: 'Full afterburner: 182 kN, nozzle wide open.', ab5: 'Afterburner off, the nozzle closes again.',
  tu1: '60° of bank, 2 g: the weight in the seat doubles.', tu2: '75° of bank, 4 g.', tu3: '82° of bank, 7 g: the limit of the F-35B.', tu4: 'Wings level again, 1 g.',
  ac1: 'Mach 0.85 at 36 000 ft.', ac2: 'Full afterburner. From Mach 0.9 the drag climbs steeply.', ac3: v => 'Mach ' + f1(E.M) + ': thrust and drag are close to balance.',
  ba1: 'The bay doors open.', ba2: 'The missile hangs at the inner door and moves out into the free airflow. The bomb is dropped straight down.', ba3: 'Doors shut again: no extra drag, no extra radar echo.',
  cv1: 'One button starts the conversion. First the doors open: above and below the lift fan, behind it, under the nozzle and under the wings.', cv2: 'All doors open. The clutch presses its carbon discs together and brings the lift fan up to speed.', cv3: 'The fan is almost as fast as the shaft. The discs are hot now.', cv4: 'Locked: steel teeth carry the full power, the clutch can rest. The jets now carry the aircraft.',
  cb1: 'Back to normal flight: the nozzle swings up, the wing carries everything.', cb2: 'The clutch has released, the fan runs down.', cb3: 'All doors shut. A normal fighter again.',
  vt1: 'Thrust up. The fan and the nozzle push the air straight down.', vt2: v => 'Lift is greater than weight: airborne.', vt3: 'Hover at 15 m. All forces are in balance.',
  vl1: 'Descent at about 500 ft per minute.', vl2: 'Close to the ground: the nose goes up a little, the sink rate is reduced.', vl3: 'Touchdown. The throttle is cut at once so that the jets do not lift it again.', vl4: 'Down and safe.',
  so1: 'Full thrust. Nozzle and vanes point aft and push the aircraft forward.', so2: 'Acceleration of about half a g.', so3: v => 'At ' + f0(E.vx / KT) + ' kt the nozzle swings down to about 60° and the nose rises.', so4: v => 'Airborne after ' + f0((E.lo ? E.lo.x : 0) / 5) * 5 + ' m at ' + f0((E.lo ? E.lo.v : 0) / KT) + ' kt.', so5: 'Landing gear up. The faster it flies, the more the wing carries.', so6: 'The wing carries all of the weight: conversion back to normal flight.', so7: 'Doors shut. Climb away.',
  de1: v => f0(E.vx / KT) + ' kt: the wing still carries most of the weight. Time runs twice as fast here.', de2: v => f0(E.vx / KT) + ' kt: the jets take over more and more.', de3: v => 'Below ' + f0(E.vx / KT / 5) * 5 + ' kt nearly all of the lift comes from the jets.', de4: 'Slow now. The nozzle points slightly forward and brakes.', de5: 'Hover over the pad.',
  sh1: 'Approach along the port side of the ship. The aircraft slows down to the speed of the ship.', sh2: 'Alongside, same speed as the ship. Now it slides sideways over the deck.', sh3: 'Over the landing spot. Descent.', sh4: 'Close to the deck: slower.', sh5: 'On deck. Thrust to idle.',
  rv1: 'Rolling vertical landing: 70 kt, 6° descent. The wing still helps.', rv2: 'Flare: the sink rate gets smaller.', rv3: 'Touchdown, wheel brakes on.', rv4: v => 'Stopped after ' + f0(Math.max(0, E.dist - S.d0) / 10) * 10 + ' m.',
  pt1: 'Pedal turn: the nozzle swings a few degrees to the side and pushes the tail around.', pt2: 'Nozzle to the other side: it stops the turn.', pt3: 'Heading back where it was.',
  tr1: 'Forward: nozzle and vanes tilt aft by a few degrees.', tr2: 'Backward: they tilt the other way.', tr3: 'To the right: the aircraft banks a little, the lift pulls it sideways.', tr4: 'To the left.', tr5: 'Bank to the other side stops it. Hover.',
  gu: 'Landing gear up.', gd: 'Landing gear down.', gg: 'On the ground the landing gear stays down: weight on wheels.', by1: 'Bays open.', by0: 'Bays shut.', ca1: 'The canopy opens forward, it is hinged at the front.', ca0: 'Canopy closed and locked.',
  pr1: 'The probe swings out of its bay on the right side of the nose.', pr0: 'Probe back in its bay.', re1: 'Fuel flows through the probe into all tanks.', re2: 'All tanks full: 5940 kg.', du1: 'Fuel is dumped: the aircraft gets lighter until it can hover.', du0: 'Dump stopped.',
  ma: v => { const m = +v / 1000, h = hoverMass(E.elev, E.oat, 0) / 1000; return f1(m) + ' t at ' + f0(E.oat) + ' °C: ' + (m <= h ? 'the jets can carry it with ' + f0((h / m - 1) * 100) + ' % to spare.' : 'too heavy to hover. The limit here is ' + f1(h) + ' t.'); },
  ho: v => 'Hover with ' + f1(AC.m0 / 1000) + ' t. The jets push with ' + f0(E.U || 0) + ' kN.', hs: 'Full thrust is not enough: the aircraft sinks.', cg: v => +v ? 'Weight ' + (+v > 0 ? 'forward' : 'aft') + ': the ' + (+v > 0 ? 'fan' : 'nozzle') + ' takes a larger share so that the nose stays level.' : 'Weight in the normal place.',
  li1: 'Bay doors open as a fence: the rising fountain is caught and pushes up.', li0: 'Without the fence, more lift is lost close to the ground.', al: v => f0(+v) + ' m: ' + f1(groundLoss(+v, S.lid) * 100) + ' % of the lift is lost.',
  nz: v => 'Nozzle at ' + f0(v) + '°.', bk: v => +v ? v + '° of bank need ' + f2(1 / Math.cos(v * D2R)) + ' g to stay level.' : 'Level flight, 1 g.', pl: v => v + ' kt: ' + (E.gz > 6.8 ? 'the computers stop at 7 g.' : 'the wing gives no more than ' + f1(E.gz) + ' g.'), p0: 'Stick released, 1 g.',
  mc: v => +v < 0.88 ? 'Mach ' + v + ': subsonic flow almost everywhere.' : +v < 1 ? 'Mach ' + v + ': a supersonic area over the wing ends in a shock wave.' : 'Mach ' + v + ': the pressure waves pile up to a cone with a half angle of ' + f0(Math.asin(1 / +v) / D2R) + '°.',
  ge0: v => 'Channel ' + v + ' off: the other one supplies the whole aircraft.', geb: 'No generator. The battery keeps the flight controls alive for a short time.', ge1: 'Both channels on, 270 volts.', of1: 'One actuator of the left flaperon has failed: it stays neutral, the other surfaces do more.', of0: 'All actuators work.',
  mt: v => f1(+v / 1000) + ' t: ' + (+v <= hoverMass(E.elev, E.oat, 0) ? 'it could even take off vertically.' : 'too heavy for a vertical take-off, so it needs a ground roll.'), hv: '19 t with fuel and weapons: too heavy to hover. The limit is 17.6 t.', th: v => +v < 10 ? 'Idle.' : +v < 101 ? 'MIL: 120 kN, the nozzle is almost closed.' : 'Afterburner: 182 kN, the nozzle opens wide and the fuel flow is three times as high.',
  s_p: 'Stick back: both stabilators go trailing edge up.', s_l: 'Stick left: left flaperon up, right one down, the stabilators help.', s_0: 'Stick centred.', sk: 'The actuators need electric power: start the engine first.', nj: 'In STOVL mode the afterburner is locked out.'
};
function noteText() { const n = E.note; if (!n) return ''; if (/^fc[1-6]/.test(n.k) && E.volts < 200) return 'The stick moves, but without electric power the surfaces do not follow.'; const t = NOTES[n.k]; return typeof t === 'function' ? t(n.v) : (t || ''); }

/* ---------- Betriebszustand einstellen ---------- */
const FLY = {
  cruise: { kt: 350, ft: 15000, thr: 72 }, fast: { kt: 420, ft: 5000, thr: 85 }, gear: { kt: 210, ft: 3000, flap: 'HALF', gear: 1, thr: 70 }, slow: { kt: 200, ft: 1500, flap: 'HALF', thr: 60 }, trans: { mach: 0.85, ft: 36000, thr: 85 }
};
const JETS = {          // Ausgangslagen im Schwebebetrieb: Ort, Masse in kg und Zustand
  pad: ['pad', 16800, { on: 1 }], hover: ['pad', 16800, { alt: 15 }], low: ['pad', 16800, { alt: 3 }], decel: ['pad', 16800, { alt: 45, vx: 88, x: -2400, stop: 0 }], takeoff: ['takeoff', 21000, { on: 1 }], rvl: ['runway', 19000, { alt: 52, vx: 36, x: -560 }], ship: ['ship', 16800, { alt: 32, vx: 50, x: -760, z: -32, stop: 0, ship: 1 }], deck: ['ship', 16800, { on: 1, ship: 1 }]
};
function setRun(r) {
  if (r == null) return; S.pull = 0; S.refuel = false; S.off.set(0, 0, 0); S.stick = null; S.act = r; S.vlSink = null; S.nz = null; S.d0 = 1e9; S.lid = true;
  const n = E.noteN, J = JETS[r]; if (J) { S.site = J[0]; AC.m0 = J[1]; jetState(E, Object.assign({ oat: 15, elev: 0 }, J[2])); S.wx = J[1]; }
  else { AC.m0 = 19000; S.site = r === 'off' || r === 'idle' ? 'pad' : 'high'; if (r === 'off') coldState(E); else if (r === 'idle') idleState(E); else { if (r === 'slow') AC.m0 = 16800; flyState(E, FLY[r]); } }
  S.mass = AC.m0; if (S.hud === 'fuel') E.fuelX = 60; if (J && r !== 'pad' || r === 'gear') E.sw.land = true; E.note = null; E.noteN = n + 1;
}
const need = k => { const f = FLY[k]; if (S.act !== k || (f && !E.fly)) setRun(k); }, hovering = () => E.jet && !E.on && Math.abs(E.vx) < 8;

/* ---------- Befehle für Knöpfe in Lektionen ---------- */
const ACT = {
  preset(a) { runPreset(a); }, motion(a) { S.motion = a; S.pause = false; syncRun(true); }, cam(a) { goView(a); }, tab(a) { Rahmen.show(a); },
  run(a) { setRun(a); },
  seq(a) {
    if (a === 'start') { if (E.fly || E.jet || E.e.run) setRun('off'); } else if (a === 'stop') { if (E.fly || E.jet || !E.e.run) setRun('idle'); } else if (a === 'check' || a === 'ab') { if (E.fly || E.jet || !E.e.run) setRun('idle'); } else if (a === 'turn') setRun('fast'); else if (a === 'accel') setRun('trans'); else if (a === 'bays') { if (!E.fly || E.jet) setRun('cruise'); }
    else if (a === 'conv') { if (E.stv && !E.seq) { if (S.act === 'slow') setRun('slow'); else setRun('idle'); } else if (E.fly && (E.cas > 250 || E.alt > 3000)) setRun('slow'); else if (!E.fly && !E.e.run) setRun('idle'); }
    else if (a === 'back') { if (E.jet && E.vx < 80) { setRun('slow'); toJet(E); Object.assign(E, { stv: 1, dr: 1, nf: 100, lock: true, nz: 40, vb: 35 }); } }
    else if (a === 'vto') { if (!(E.jet && E.on && S.act !== 'takeoff')) setRun(S.site === 'ship' && E.jet ? 'deck' : 'pad'); } else if (a === 'vl') { if (!hovering()) setRun('hover'); } else if (a === 'spin' || a === 'slide') { if (!hovering() || E.alt < 6) setRun('hover'); } else if (a === 'sto') { const m = S.act === 'takeoff' ? AC.m0 : 0; setRun('takeoff'); if (m) AC.m0 = S.mass = m; if (S.lesson < 0) goView('side'); } else if (a === 'decel' || a === 'rvl' || a === 'ship') setRun(a);
    S.stick = null; S.d0 = 1e9; runSeq(E, a); if (S.vlSink && a === 'vl') E.c.vy = -S.vlSink;
  },
  skin(a) { S.skin = +a; applyVis(); syncView(); }, cut(a) { S.cut = a === '1'; applyVis(); syncView(); }, part(id, v) { byId[id].on = v === '1'; applyVis(); }, ovr(a) { S.ovr = a; syncView(); if (S.lesson >= 0 && (a === 'radar' || a === 'das')) goView(a === 'das' ? 'home' : 'radar'); },
  can(a) { if (E.fly) return; E.canTo = +a; say(E, 'ca' + a); if (a === '1' && S.lesson >= 0) goView('nose'); },
  gear(a) { if (!E.fly) { say(E, 'gg'); return; } E.gearTo = +a; say(E, a === '1' ? 'gd' : 'gu'); }, bay(a) { E.seq = null; E.bayTo = +a; say(E, 'by' + a); }, sbk(a) { E.sbkTo = +a; },
  prb(a) { E.prbTo = +a; if (a === '0') S.refuel = false; say(E, 'pr' + a); }, fill() { if (!E.prbTo) ACT.prb('1'); S.refuel = true; say(E, 're1'); },
  /* Schwebemasse, Temperatur und Höhe des Platzes */
  mass(a) { E.seq = null; AC.m0 = S.mass = +a; if (S.act === 'takeoff') { setRun('takeoff'); AC.m0 = S.mass = +a; say(E, 'mt', a); return; } if (!hovering()) { const t = E.oat, h = E.elev; setRun('hover'); AC.m0 = S.mass = +a; E.oat = t; E.elev = h; } E.c.hold = 15; E.c.vy = 0; say(E, 'ma', a); },
  wx(t, h, m) { if (!hovering() || E.alt < 14) setRun('hover'); AC.m0 = S.mass = +(m || 17000); E.oat = +t; E.elev = +h; E.c.hold = 15; say(E, 'ma', AC.m0); }, cg(a) { if (!hovering()) setRun('hover'); E.cg = +a; say(E, 'cg', a); },
  lid(a) { if (!hovering()) setRun('low'); S.lid = E.lid = a === '1'; say(E, 'li' + a); }, alt(a) { if (!hovering()) setRun('low'); E.seq = null; E.c.hold = +a; E.c.vy = 0; say(E, 'al', a); },
  heavy() { setRun('slow'); AC.m0 = S.mass = 19000; E.wpn = 19000 - AC.empty - total(); say(E, 'hv'); },
  dump(a) { E.dump = a === '1'; E.live = true; say(E, 'du' + a); },
  /* Düse am Boden bei stehendem Triebwerk von Hand schwenken */
  nz(a) { if (S.act !== 'off') setRun('off'); S.nz = +a; E.stv = 1; say(E, 'nz', a); },
  mach(a) { need('trans'); E.seq = null; E.holdV = true; E.man = 'level'; E.tas = +a * sound(E.alt); E.thr = +a > 1 ? 150 : 90; say(E, 'mc', a); },
  bank(a) { need('fast'); E.seq = null; E.bankTo = +a; E.gCmd = 1 / Math.cos(+a * D2R); E.thr = 85; say(E, 'bk', a); },
  stick(x, y) { E.seq = null; if (E.fly) return; if (E.volts < 200) say(E, 'sk'); else say(E, +y ? 's_p' : +x ? 's_l' : 's_0'); S.stick = [+x, +y]; },
  pull(a) { if (!+a) { S.pull = 0; E.gCmd = 1; E.bankTo = 0; say(E, 'p0'); return; } need('fast'); S.pull = +a; E.seq = null; E.tas = tasOfCas(+a * KT, E.alt); E.gCmd = 10; E.thr = 150; for (let i = 0; i < 240; i++) stepSim(E, 1 / 60); say(E, 'pl', a); },
  thr(a) { E.seq = null; if (!E.e.run || E.jet) setRun('idle'); E.thr = +a; say(E, 'th', a); }, gen(i, v) { if (i === '0') E.gen = [v === '1', v === '1']; else { E.gen = [true, true]; E.gen[+i - 1] = v === '1'; } say(E, v === '1' ? 'ge1' : i === '0' ? 'geb' : 'ge0', i); }, off(a) { E.off = a === '1' ? 'fla' : ''; say(E, 'of' + a); },
  fuel(a) { const f = +a / AC_FUEL; E.fuel = TANKS.map(t => t * f); E.live = true; }
};
const AC_FUEL = 5942;
/* Bewegungen, die nicht im Rechenkern stecken: Knüppel am Boden, Schräglage zum Ziehen, Betankung, Düse von Hand */
function moveExtra(dt) {
  if (S.stick) { const k = Math.min(1, dt * 5); E.stX += (S.stick[0] - E.stX) * k; E.stY += (S.stick[1] - E.stY) * k; }
  if (S.pull) E.bankTo = Math.acos(1 / Math.max(1.02, E.gz)) / D2R;
  if (S.nz != null && !E.jet && !E.fly && !E.e.run) { E.dr = Math.min(1, E.dr + dt / 3.5); if (E.dr > 0.6) E.nz += clamp(S.nz - E.nz, -LIFT.swiv * dt * 0.7, LIFT.swiv * dt * 0.7); }
  if (E.on && E.jet && S.d0 > 1e8 && E.vx > 5 && S.act === 'rvl') S.d0 = E.dist;
  if (E.jet && E.sink && !E.on && E.vy < -0.4 && (!E.note || !/^(hs|ma)$/.test(E.note.k)) && !E.seq) say(E, 'hs');
  if (E.dump && AC.m0 <= hoverMass(E.elev, E.oat, 0) * 0.985) { E.dump = false; say(E, 'ma', AC.m0); }
  if (S.refuel && E.prb > 0.95) { let full = true; E.fuel.forEach((v, i) => { E.fuel[i] = Math.min(TANKS[i], v + TANKS[i] * dt / 12); if (E.fuel[i] < TANKS[i] - 12) full = false; }); if (full) { S.refuel = false; say(E, 're2'); } }
}
function act(cmd) { const q = cmd.split(':'); if (ACT[q[0]]) ACT[q[0]](q[1], q[2], q[3]); dirty = true; syncRun(true); drawCharts(true); }

/* ---------- Anzeigen im Reiter Fly: [Schlüssel, Name, Einheit, von, bis, grüner Bereich, rote Marke, Wert, Text, warm] ---------- */
const total = () => E.fuel.reduce((a, b) => a + b, 0);
const GAUGES = [
  ['kt', 'Speed', 'kt', 0, 700, null, null, () => E.jet ? Math.abs(E.vx) / KT : E.cas || 0, f0], ['alt', 'Alt', 'ft', 0, 50000, null, null, () => E.alt / FT, v => v < 1000 ? f0(v) : f0(v / 50) * 50], ['g', 'Load', 'g', 0, 8, null, 7, () => E.gz, f1],
  ['n2', 'N2', '%', 0, 105, null, null, () => E.e.n2, f0], ['egt', 'EGT', '°C', 0, 950, null, null, () => E.e.egt, v => f0(v / 5) * 5, 1], ['fu', 'Fuel', 'kg', 0, 5942, null, null, total, f0]
];
const GAUGES2 = [['lf', 'Lift fan', 'kN', 0, 100, null, 89, () => E.lf, f0], ['tn', 'Nozzle', 'kN', 0, 100, null, null, () => E.jet || E.nf > 30 ? E.tn : 0, f0], ['rp', 'Posts', 'kN', 0, 20, null, null, () => E.rp[0] + E.rp[1], f0], ['nf', 'Fan', '%', 0, 105, null, null, () => E.nf, f0], ['nz', 'Nozzle', '°', 0, 95, null, null, () => E.nz, f0], ['v', 'Bus', 'V', 0, 300, [260, 280], null, () => E.volts, f0]];
const CHIPS = [['Power package', 0, () => E.ipp > 0.05], ['Afterburner', 0, () => E.e.ab > 0.02], ['STOVL doors open', 0, () => E.dr > 0.02], ['Fan locked', 0, () => E.lock], ['Hover', 0, () => E.jet && !E.on && Math.abs(E.vx) < 1], ['Bays open', 0, () => E.bay > 0.02], ['G LIMIT', 1, () => E.lim && E.gz > 6.8], ['TOO HEAVY', 1, () => E.jet && E.sink && !E.on], ['ENGINE FAIL', 1, () => E.e.fail], ['GEN', 1, () => E.warn.gen && (E.warn.gen[0] || E.warn.gen[1])], ['FUEL LOW', 1, () => E.warn.fuel], ['GEAR SPEED', 1, () => E.warn.gearV]];
const SWS = [
  ['Battery', () => E.bat, v => { E.bat = v; }], ['Generator channel 1', () => E.gen[0], v => { E.gen[0] = v; }], ['Generator channel 2', () => E.gen[1], v => { E.gen[1] = v; }],
  ['Landing gear down', () => !!E.gearTo, v => { ACT.gear(v ? '1' : '0'); }], ['Brake with the surfaces', () => !!E.sbkTo, v => { E.sbkTo = +v; }], ['Weapon bays', () => !!E.bayTo, v => { E.bayTo = +v; }], ['Refuelling probe', () => !!E.prbTo, v => { E.prbTo = +v; if (!v) S.refuel = false; }], ['Dump fuel', () => !!E.dump, v => { ACT.dump(v ? '1' : '0'); }],
  ['Canopy open', () => !!E.canTo, v => { if (!E.fly) E.canTo = +v; }], ['Position lights', () => E.sw.nav, v => { E.sw.nav = v; }], ['Anti-collision lights', () => E.sw.strobe, v => { E.sw.strobe = v; }], ['Formation lights', () => E.sw.form, v => { E.sw.form = v; }], ['Landing light', () => E.sw.land, v => { E.sw.land = v; }]
];
const gEl = [], cEl = [], swEl = [], running = () => E.e.run || E.e.crank || (E.seq && E.seq.n === 'start');
function buildRun() {
  const mk = (host, list) => list.forEach(g => {
    const d = document.createElement('div'), sp = g[4] - g[3]; d.className = 'gz' + (g[9] ? ' hotg' : '');
    d.innerHTML = '<span class="gl">' + g[1] + '<small>' + g[2] + '</small></span><b class="gv">0</b><div class="gb">' + (g[5] ? '<s style="left:' + ((g[5][0] - g[3]) / sp * 100) + '%;width:' + ((g[5][1] - g[5][0]) / sp * 100) + '%"></s>' : '') + '<i></i>' + (g[6] ? '<u style="left:' + ((g[6] - g[3]) / sp * 100) + '%"></u>' : '') + '</div>';
    host.appendChild(d); gEl.push({ d: d, v: d.querySelector('.gv'), i: d.querySelector('i'), g: g });
  });
  mk($('gauges'), GAUGES); mk($('gauges2'), GAUGES2);
  CHIPS.forEach(c => { const s = document.createElement('span'); s.textContent = c[0]; $('chips').appendChild(s); cEl.push(s); });
  SWS.forEach(w => { const l = document.createElement('label'); l.className = 'opt'; l.innerHTML = '<span><b>' + w[0] + '</b></span><input type="checkbox" class="ar-sw">'; const i = l.querySelector('input'); i.addEventListener('change', () => { E.seq = null; w[2](i.checked); dirty = true; syncRun(true); }); $('sws').appendChild(l); swEl.push(i); });
  const seg = (id, key, fn) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; fn(b.dataset[key]); dirty = true; syncRun(true); });
  seg('flySeg', 'f', v => { setRun(v); }); seg('flapSeg', 'k', v => { E.flap = v; }); seg('motSeg', 'm', v => { S.motion = v; S.pause = v === 'hold'; });
  const rng = (id, fn) => $(id).addEventListener('input', e => { E.seq = null; fn(+e.target.value); dirty = true; syncRun(true); });
  rng('thr', v => { if (E.jet) return; if (E.e.run) E.thr = Math.max(5, v); if (E.fly) { E.holdV = false; E.man = 'level'; } }); rng('stx', v => { S.stick = null; if (E.jet) { if (!E.on) { E.c.slide = null; E.c.vz = Math.abs(v) < 8 ? 0 : v / 100 * 6; } } else if (E.fly) { E.bankTo = v * 0.75; E.gCmd = Math.min(7, 1 / Math.cos(E.bankTo * D2R)); } else E.stX = v / 100; }); rng('sty', v => { S.stick = null; S.pull = 0; if (E.jet) { E.c.hold = null; E.c.vy = Math.abs(v) < 8 ? 0 : v / 100 * (v > 0 ? 3 : 4); if (!E.c.vy) E.c.hold = E.alt; } else if (E.fly) E.gCmd = v >= 0 ? 1 + v / 100 * 6 : 1 + v / 100 * 2; else E.stY = v / 100; }); rng('fwd', v => { if (E.jet && !E.on) { E.c.stop = null; E.c.vx = Math.abs(v) < 6 ? 0 : v > 0 ? v / 100 * 40 : v / 100 * 8; } }); rng('ped', v => { if (E.jet) { if (E.c.stop != null || E.c.slide != null) free(E); E.c.yr = Math.abs(v) < 6 ? 0 : v / 100 * 25; } else E.ped = v / 100; });
  $('startBtn').addEventListener('click', () => { if (running() && !E.fly) act('seq:stop'); else act('seq:start'); }); $('checkBtn').addEventListener('click', () => act('seq:check')); $('accBtn').addEventListener('click', () => act('seq:accel')); $('convBtn').addEventListener('click', () => act(E.stv ? 'seq:back' : 'seq:conv')); [['vtoBtn', 'seq:vto'], ['stoBtn', 'seq:sto'], ['vlBtn', 'seq:vl'], ['shipBtn', 'seq:ship']].forEach(q => $(q[0]).addEventListener('click', () => act(q[1])));
}
const pct = (el, f) => { el.style.width = clamp(f, 0, 1) * 100 + '%'; };
const setSeg = (id, key, val) => $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset[key] === String(val) ? 'true' : 'false'));
const setRange = (id, v) => { const el = $(id); if (document.activeElement !== el && +el.value !== v) el.value = v; };
const kN = v => f0((v || 0) / 1000), k50 = v => f0(v / 50) * 50;
const agl = () => E.alt < 300 ? f0(E.alt / FT / 5) * 5 + ' ft' : f0(E.alt / FT / 100) * 100 + ' ft';
/* Anzeige im Bild: Zeilen [Name, Wert, Wert 2] je nach Lektion */
function hudRows() {
  const e = E.e, W = AC.m0 * G0 / 1000, tot = E.lf + (E.nf > 30 ? E.tn : 0) + E.rp[0] + E.rp[1];
  if (S.hud === 'eng') return [['N2 %', f0(e.n2), null], ['EGT °C', f0(e.egt / 5) * 5, null], ['Nozzle %', f0(e.noz), null], ['Thrust kN', f0(e.thr), null], ['Fuel kg/h', k50(e.ff), null]];
  if (S.hud === 'lift') return [['Lift fan', f0(E.lf) + ' kN', null], ['Nozzle', f0(E.nf > 30 ? E.tn : 0) + ' kN', null], ['Roll posts', f1(E.rp[0]) , f1(E.rp[1])], ['Total', f0(tot) + ' kN', null], ['Weight', f0(W) + ' kN', null]];
  if (S.hud === 'ctl') return [['Lift fan', f0(E.lf) + ' kN', null], ['Nozzle', f0(E.tn) + ' kN', null], ['Posts L / R', f1(E.rp[0]), f1(E.rp[1])], ['Nozzle down', f0(E.nz) + '°', null], ['Nozzle to side', f1(Math.abs(E.ny)) + '°', null]];
  if (S.hud === 'conv') return [['Doors', E.dr > 0.99 ? 'open' : E.dr < 0.01 ? 'shut' : f0(E.dr * 100) + ' %', null], ['Fan speed', f0(E.nf) + ' %', null], ['Clutch', f0(E.clT / 10) * 10 + ' °C', null], ['Lock', E.lock ? 'engaged' : 'open', null], ['Nozzle', f0(E.nz) + '°', null]];
  if (S.hud === 'mass') { const h = hoverMass(E.elev, E.oat, 0); return [['Mass', f1(AC.m0 / 1000) + ' t', null], ['Hover limit', f1(h / 1000) + ' t', null], ['Air', f0(E.oat) + ' °C', null], ['Elevation', f0(E.elev) + ' ft', null], ['Thrust used', f0(clamp(E.need, 0, 1.2) * 100) + ' %', null]]; }
  if (S.hud === 'ge') return [['Height', f1(E.alt) + ' m', null], ['Lift lost', f1(groundLoss(E.alt, S.lid) * 100) + ' %', null], ['Thrust used', f0(clamp(E.need, 0, 1.2) * 100) + ' %', null]];
  if (S.hud === 'sto') return [['Speed', f0(E.vx / KT) + ' kt', null], ['Distance', f0(E.lo ? E.lo.x : E.dist) + ' m', null], ['Mass', f1(AC.m0 / 1000) + ' t', null], ['Nozzle', f0(E.nz) + '°', null], ['Wing carries', f0(clamp(E.L / (W * 1000), 0, 1) * 100) + ' %', null]];
  if (S.hud === 'share') { const w = clamp(E.L / (W * 1000), 0, 1); return [['Speed', f0(E.vx / KT) + ' kt', null], ['Wing carries', f0(w * 100) + ' %', null], ['Jets carry', f0((1 - w) * 100) + ' %', null], ['Nozzle', f0(E.nz) + '°', null]]; }
  if (S.hud === 'land') return [['Height', f1(E.alt) + ' m', null], ['Sink rate', f0(Math.max(0, -E.vy) / FT * 60 / 10) * 10 + ' ft/min', null], ['Thrust used', f0(clamp(E.need, 0, 1.2) * 100) + ' %', null]];
  if (S.hud === 'fuel') return [['Fuselage', f0(E.fuel[0] + E.fuel[1] + E.fuel[2]) + ' kg', null], ['Wings', f0(E.fuel[3] + E.fuel[4]) + ' kg', null], ['Total fuel', f0(total()) + ' kg', null], ['Aircraft', f1(AC.m0 / 1000) + ' t', null], ['Hover limit', f1(hoverMass(0, 15, 0) / 1000) + ' t', null]];
  if (S.hud === 'elec') return [['Channels', e.n2 > 55 && E.gen[0] ? 'on' : 'off', e.n2 > 55 && E.gen[1] ? 'on' : 'off'], ['Bus volts', f0(E.volts), null], ['Flaperons', f0(E.fla[0]) + '°', f0(E.fla[1]) + '°'], ['Stabilators', f0(E.stab[0]) + '°', f0(E.stab[1]) + '°']];
  if (S.hud === 'bays') return [['Weapon bays', E.bay > 0.99 ? 'open' : E.bay < 0.01 ? 'shut' : 'moving', null], ['Drag kN', E.D ? f1(E.D.sum / 1000) : '0', null]];
  const r = [['AoA', f1(E.alpha) + '°', null], ['Load factor', f1(E.gz) + ' g', null]], a = S.act; if (a === 'trans') r.push(['Thrust kN', kN(E.Th), null], ['Drag kN', kN(E.D && E.D.sum), null]); if (a === 'fast') r.push(['Bank', f0(E.bank) + '°', null], ['Radius', E.rad ? f0(E.rad / 50) * 50 + ' m' : 'straight', null], ['Turn rate', f1(E.om) + '°/s', null]); return r;
}
let runT = 0, lastNote = -1, hudKey = '';
/* Anzeigen und Bedienelemente an den Zustand angleichen (höchstens zehnmal je Sekunde) */
function syncRun(force) {
  const now = performance.now(); if (!force && now - runT < 100) return; runT = now;
  gEl.forEach(q => { const g = q.g, v = g[7](); q.v.textContent = g[8](v); pct(q.i, (v - g[3]) / (g[4] - g[3])); });
  CHIPS.forEach((c, i) => { const on = !!c[2](); cEl[i].className = on ? (c[1] ? 'on w' : 'on') : ''; cEl[i].hidden = !!c[1] && !on; });
  const st = E.e.crank, rn = E.e.run, ph = $('phase'); ph.textContent = E.jet ? (E.on ? (Math.abs(E.vx) > 1 ? 'Rolling' : 'STOVL, on the ground') : Math.abs(E.vx) < 1 ? 'Hovering' : 'Jet-borne') : E.fly ? 'Flying' : st ? 'Starting' : rn ? 'Running' : E.e.n2 > 1 ? 'Running down' : 'Off'; ph.className = 'pill' + (st ? ' start' : rn ? ' run' : '');
  $('startBtn').textContent = running() && !E.fly && !E.jet ? 'Shut down' : E.fly || E.jet ? 'Start on the ground' : 'Start engine'; $('convBtn').textContent = E.stv ? 'Back to normal flight' : 'Convert to STOVL';
  if (E.noteN !== lastNote) { lastNote = E.noteN; const t = noteText(); document.querySelectorAll('#runNote,[data-note]').forEach(n => { n.textContent = t; }); }
  setSeg('flySeg', 'f', S.act); setSeg('flapSeg', 'k', E.flap); setSeg('motSeg', 'm', S.pause ? 'hold' : S.motion);
  setRange('thr', Math.round(E.thr)); $('thr').disabled = E.jet; $('thrOut').textContent = E.jet ? 'automatic, ' + f0(E.pw * 100) + ' %' : E.thr < 1 ? 'off' : E.thr < 8 ? 'idle' : E.thr > 100.5 ? 'afterburner' : E.thr > 99 ? 'MIL' : f0(E.thr) + ' %';
  const dir = (v, a, b) => Math.abs(v) < 0.02 ? 'centred' : Math.round(Math.abs(v) * 100) + ' % ' + (v > 0 ? a : b); $('fwdRow').hidden = !E.jet;
  if (E.jet) { setRange('stx', Math.round(clamp(E.c.vz / 6 * 100, -100, 100))); setRange('sty', Math.round(E.c.hold != null ? 0 : clamp(E.c.vy / 3 * 100, -100, 100))); setRange('fwd', Math.round(clamp(E.c.vx > 0 ? E.c.vx / 40 * 100 : E.c.vx / 8 * 100, -100, 100))); $('stxOut').textContent = Math.abs(E.vz) < 0.15 ? 'steady' : f1(Math.abs(E.vz)) + ' m/s ' + (E.vz > 0 ? 'right' : 'left'); $('styOut').textContent = Math.abs(E.vy) < 0.1 ? 'height held' : f1(Math.abs(E.vy)) + ' m/s ' + (E.vy > 0 ? 'up' : 'down'); $('fwdOut').textContent = Math.abs(E.vx) < 0.2 ? 'steady' : f0(Math.abs(E.vx) / KT) + ' kt ' + (E.vx > 0 ? 'forward' : 'back'); }
  else if (E.fly) { setRange('stx', Math.round(E.bankTo / 0.75)); $('stxOut').textContent = f0(E.bank) + '° bank'; $('styOut').textContent = f1(E.gz) + ' g'; setRange('sty', Math.round(E.gCmd >= 1 ? Math.min(100, (E.gCmd - 1) / 6 * 100) : (E.gCmd - 1) * 50)); } else { setRange('stx', Math.round(E.stX * 100)); setRange('sty', Math.round(E.stY * 100)); $('stxOut').textContent = dir(E.stX, 'right', 'left'); $('styOut').textContent = dir(E.stY, 'back', 'forward'); }
  setRange('ped', Math.round(E.jet ? E.c.yr * 4 : E.ped * 100)); $('pedOut').textContent = E.jet ? (Math.abs(E.wy) < 0.01 ? 'steady' : f0(Math.abs(E.wy / D2R)) + '°/s ' + (E.wy > 0 ? 'right' : 'left')) : dir(E.ped, 'right', 'left'); SWS.forEach((w, i) => { swEl[i].checked = w[1](); });
  const hud = $('hud'); hud.hidden = !S.hud;
  if (S.hud) {
    const w = []; if (E.e.fail) w.push('Engine failed'); if (E.lim && E.gz > 6.8) w.push('Load factor limit'); if (S.hud === 'elec' && E.volts < 250) w.push('On battery'); if (E.warn.fuel) w.push('Fuel low'); if (E.jet && E.sink && !E.on) w.push('Not enough thrust');
    const head = E.jet ? (E.on ? 'On the ground' : Math.abs(E.vx) < 1 ? 'Hover' : f0(Math.abs(E.vx) / KT) + ' kt') : E.fly ? (S.act === 'trans' ? 'Mach ' + f2(E.M) : f0(E.cas) + ' kt') : 'On the ground', html = '<h4><b>' + head + '</b><span>' + (E.fly ? agl() : '') + '</span></h4>' + hudRows().map(r => '<div class="hr"><span>' + r[0] + '</span><b' + (r[2] == null ? ' class="w2"' : '') + '>' + r[1] + '</b>' + (r[2] == null ? '' : '<b>' + r[2] + '</b>') + '</div>').join('') + '<p>' + w.join(' · ') + '</p>';
    if (html !== hudKey) { hud.innerHTML = html; hudKey = html; }
  }
}

/* ---------- Diagramme in den Lektionen ---------- */
function theme() { const s = getComputedStyle(document.documentElement), g = (n, d) => (s.getPropertyValue(n) || '').trim() || d; return { text: g('--ar-text', '#14213d'), muted: g('--ar-muted', '#5c6b8a'), border: g('--ar-border', '#d7dfec'), prim: g('--ar-primary', '#2456d6') }; }
/* Achsenkreuz: gibt { x, k, t, X, Y, line, dot } zurück */
function axes(cv, x0, x1, y0, y1, xt, yt, xl, yl) {
  const x = cv.getContext('2d'), W = cv.width, H = cv.height, k = W / 320, t = theme(), L = 34 * k, R = 12 * k, Tp = 20 * k, B = 32 * k, X = v => L + (v - x0) / (x1 - x0) * (W - L - R), Y = v => H - B - (v - y0) / (y1 - y0) * (H - B - Tp);
  x.clearRect(0, 0, W, H); x.font = (10.5 * k) + 'px Inter, system-ui, sans-serif'; x.textBaseline = 'alphabetic'; x.lineWidth = k; x.strokeStyle = t.border; x.fillStyle = t.muted;
  yt.forEach(v => { x.beginPath(); x.moveTo(L, Y(v)); x.lineTo(W - R, Y(v)); x.stroke(); x.textAlign = 'right'; x.fillText(v, L - 5 * k, Y(v) + 3.5 * k); }); x.textAlign = 'center'; xt.forEach(v => x.fillText(v, X(v), H - B + 14 * k)); x.textAlign = 'right'; x.fillText(xl, W - R, H - 5 * k); x.textAlign = 'left'; x.fillText(yl, 5 * k, 12 * k);
  const line = (fn, col, w, a, b, dash) => { x.strokeStyle = col; x.lineWidth = w * k; x.setLineDash(dash ? [4 * k, 3 * k] : []); x.beginPath(); a = a == null ? x0 : a; b = b == null ? x1 : b; for (let i = 0; i <= 90; i++) { const v = lerp(a, b, i / 90), y = clamp(Y(fn(v)), Tp - 6 * k, H - B); if (i) x.lineTo(X(v), y); else x.moveTo(X(v), y); } x.stroke(); x.setLineDash([]); };
  const dot = (a, b, txt, low) => { const px = clamp(X(a), L, W - R), py = clamp(Y(b), Tp, H - B); x.fillStyle = t.prim; x.beginPath(); x.arc(px, py, 4.8 * k, 0, TAU); x.fill(); x.font = '600 ' + (11 * k) + 'px Inter, system-ui, sans-serif'; const r = px > W * 0.62; x.textAlign = r ? 'right' : 'left'; x.fillText(txt, px + (r ? -8 : 8) * k, py + (low ? 15 : -7) * k); x.font = (10.5 * k) + 'px Inter, system-ui, sans-serif'; };
  const txt = (s, a, b, c, al) => { x.fillStyle = c; x.textAlign = al || 'left'; x.fillText(s, X(a), Y(b)); };
  return { x: x, k: k, t: t, X: X, Y: Y, line: line, dot: dot, txt: txt };
}
function drawTurn(cv) {
  const A = axes(cv, 0, 86, 0, 8, [0, 20, 40, 60, 80], [0, 2, 4, 6, 8], 'bank °', 'n'); A.line(b => Math.min(8, 1 / Math.cos(b * D2R)), A.t.text, 2.8, 0, 82.8); A.x.setLineDash([4 * A.k, 3 * A.k]); A.x.strokeStyle = '#d6362c'; A.x.beginPath(); A.x.moveTo(A.X(0), A.Y(7)); A.x.lineTo(A.X(86), A.Y(7)); A.x.stroke(); A.x.setLineDash([]); A.txt('limit 7 g', 2, 6.3, '#d6362c');
  const b = E.fly ? Math.abs(E.bank) : 0; A.dot(b, Math.min(8, 1 / Math.cos(Math.min(b, 82) * D2R)), f1(1 / Math.cos(Math.min(b, 82) * D2R)) + ' g');
}
function drawVn(cv) {
  const h = E.fly ? E.alt : 1524, lim = kt => 0.5 * isaRho(h) * Math.pow(tasOfCas(Math.max(20, kt) * KT, h), 2) * AC.S * CLMAX.AUTO / (AC.m0 * G0), A = axes(cv, 50, 600, 0, 8, [100, 200, 300, 400, 500], [0, 2, 4, 6, 8], 'kt', 'g'); let vc = 100; while (lim(vc) < 7) vc += 2;
  A.x.fillStyle = 'rgba(31,143,95,.13)'; A.x.beginPath(); A.x.moveTo(A.X(50), A.Y(0)); for (let v = 50; v <= vc; v += 5) A.x.lineTo(A.X(v), A.Y(lim(v))); A.x.lineTo(A.X(vc), A.Y(7)); A.x.lineTo(A.X(600), A.Y(7)); A.x.lineTo(A.X(600), A.Y(0)); A.x.fill();
  A.line(lim, A.t.text, 2.8, 50, vc); A.line(() => 7, '#d6362c', 2.6, vc, 600); A.x.setLineDash([3 * A.k, 3 * A.k]); A.x.strokeStyle = A.t.muted; A.x.beginPath(); A.x.moveTo(A.X(vc), A.Y(7)); A.x.lineTo(A.X(vc), A.Y(0)); A.x.stroke(); A.x.setLineDash([]); A.txt('corner speed ' + f0(vc / 5) * 5, vc + 6, 0.5, A.t.muted); A.txt('stall', 110, 3.4, A.t.text); A.txt('structural limit', 595, 6.3, '#d6362c', 'right'); if (E.fly) A.dot(E.cas, E.gz, f1(E.gz) + ' g', E.gz < 6.5);
}
function drawDrag(cv) {
  const h = E.fly && E.alt > 5000 ? E.alt : 10973, W = AC.m0 * G0, F = { clean: 1, gear: 0, sbk: 0, flap: 'AUTO', dr: 0 }, D = M => { const q = 0.5 * isaRho(h) * Math.pow(M * sound(h), 2), cl = W / (q * AC.S), c = cdParts(F, cl, M); return { t: q * AC.S * (c.zero + c.par + c.ind + c.add) / 1000, i: q * AC.S * c.ind / 1000 }; };
  const A = axes(cv, 0.6, 1.7, 0, 120, [0.8, 1, 1.2, 1.4, 1.6], [0, 40, 80, 120], 'Mach', 'kN'); A.x.fillStyle = 'rgba(245,166,35,.13)'; A.x.fillRect(A.X(0.88), A.Y(120), A.X(1.12) - A.X(0.88), A.Y(0) - A.Y(120));
  A.line(M => abThr(h, M), '#e5532d', 2.2); A.line(M => milThr(h, M), '#e5532d', 1.8, null, null, 1); A.line(M => D(M).i, '#3aa0f0', 1.8); A.line(M => D(M).t, A.t.text, 2.8);
  A.txt('thrust, afterburner', 1.3, abThr(h, 1.3) + 7, '#e5532d', 'right'); A.txt('thrust without', 1.68, milThr(h, 1.7) + 4, '#e5532d', 'right'); A.txt('drag', 1.22, D(1.2).t - 16, A.t.text); A.txt('induced', 1.68, D(1.7).i + 4, '#3aa0f0', 'right'); if (E.fly) A.dot(E.M, D(E.M).t, 'Mach ' + f2(E.M), E.M > 1.05);
}
/* Hub: Anteil des Flügels über der Fahrt bei der jetzigen Masse und dem Anstellwinkel des Reglers */
function drawShare(cv) {
  const W = AC.m0 * G0, sh = kt => clamp(0.5 * 1.225 * Math.pow(kt * KT, 2) * AC.S * clOf(8.3, 'HALF') / W, 0, 1) * 100, A = axes(cv, 0, 180, 0, 100, [0, 40, 80, 120, 160], [0, 25, 50, 75, 100], 'speed kt', '% of the weight'), x = A.x;
  const fill = (lo, hi, c) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i <= 60; i++) { const v = i * 3; x.lineTo(A.X(v), A.Y(lo(v))); } for (let i = 60; i >= 0; i--) { const v = i * 3; x.lineTo(A.X(v), A.Y(hi(v))); } x.fill(); }; fill(() => 0, sh, 'rgba(58,160,240,.35)'); fill(sh, () => 100, 'rgba(240,130,60,.28)'); A.line(sh, A.t.text, 2.6);
  A.txt('jets', 30, 55, A.t.text); A.txt('wing', 140, 38, A.t.text); const v = E.jet ? Math.abs(E.vx) / KT : E.fly ? E.tas / KT : 0; if (E.jet && !E.on) A.dot(v, clamp(E.L / W, 0, 1) * 100, f0(clamp(E.L / W, 0, 1) * 100) + ' % wing', v > 100);
}
/* grösste Schwebemasse über der Temperatur für drei Platzhöhen */
function drawHov(cv) {
  const A = axes(cv, -10, 45, 12, 20, [0, 10, 20, 30, 40], [12, 14, 16, 18, 20], 'air temperature °C', 't'); [[0, 'sea level'], [2000, '2000 ft'], [5000, '5000 ft']].forEach((q, i) => { A.line(t => hoverMass(q[0], t, 0) / 1000, i ? '#8c9cab' : A.t.text, i ? 2 : 2.8, null, null, i); A.txt(q[1], 44, hoverMass(q[0], 44, 0) / 1000 + (i ? 0.45 : 0.65), i ? '#8c9cab' : A.t.text, 'right'); }); A.dot(E.oat, AC.m0 / 1000, f1(AC.m0 / 1000) + ' t', AC.m0 < hoverMass(0, E.oat, 0));
}
/* Ideale Leistung für 89 kN Schub über dem Luftdurchsatz: P = T² / (2 m) */
function drawMom(cv) {
  const P = m => 89 * 89 / (2 * m), A = axes(cv, 40, 340, 0, 80, [50, 100, 150, 200, 250, 300], [0, 20, 40, 60, 80], 'air moved, kg per second', 'MW'); A.line(P, A.t.text, 2.8, 50); A.txt('small hot jet', 72, 66, '#e5532d'); A.x.fillStyle = '#e5532d'; A.x.beginPath(); A.x.arc(A.X(65), A.Y(P(65)), 4.6 * A.k, 0, TAU); A.x.fill(); A.dot(220, P(220), 'lift fan');
}
/* Hubverlust über der Höhe mit und ohne Fang unter dem Rumpf */
function drawGe(cv) {
  const A = axes(cv, 0, 10, 0, 8, [0, 2, 4, 6, 8, 10], [0, 2, 4, 6, 8], 'wheel height m', '% lift lost'); A.line(h => groundLoss(h, false) * 100, '#e5532d', 2.4); A.line(h => groundLoss(h, true) * 100, A.t.text, 2.8); A.txt('without the fence', 2.0, 4.6, '#e5532d'); A.txt('with the fence', 0.2, 0.45, A.t.text); if (E.jet) A.dot(Math.min(10, E.alt), groundLoss(E.alt, S.lid) * 100, f1(groundLoss(E.alt, S.lid) * 100) + ' %');
}
/* Rollstrecke bis zum Abheben über der Masse, mit demselben Rechenkern gerechnet */
let stoTab = null;
function stoDist() { if (stoTab) return stoTab; const m0 = AC.m0; stoTab = [15, 17, 19, 21, 23, 25, 27].map(m => { const q = newState(); AC.m0 = m * 1000; jetState(q, { on: 1 }); runSeq(q, 'sto'); for (let i = 0; i < 3000 && !q.lo; i++) stepSim(q, 1 / 60); return [m, q.lo ? q.lo.x : 999]; }); AC.m0 = m0; return stoTab; }
function drawSto(cv) {
  const t = stoDist(), f = m => { let i = 0; while (i < t.length - 2 && m > t[i + 1][0]) i++; return lerp(t[i][1], t[i + 1][1], clamp((m - t[i][0]) / 2, 0, 1)); }, A = axes(cv, 14, 28, 0, 700, [16, 18, 20, 22, 24, 26], [0, 200, 400, 600], 'take-off mass t', 'ground roll m'); A.x.fillStyle = 'rgba(31,143,95,.14)'; A.x.fillRect(A.X(14), A.Y(700), A.X(17.6) - A.X(14), A.Y(0) - A.Y(700)); A.txt('can also', 14.2, 560, A.t.muted); A.txt('hover', 14.2, 500, A.t.muted); A.line(f, A.t.text, 2.8, 15, 27); A.dot(AC.m0 / 1000, f(AC.m0 / 1000), f0(f(AC.m0 / 1000) / 10) * 10 + ' m', true);
}
let chartT = 0;
function drawCharts(force) { const now = performance.now(); if (!force && now - chartT < 120) return; chartT = now; const F = { drag: drawDrag, turn: drawTurn, vn: drawVn, share: drawShare, hov: drawHov, mom: drawMom, ge: drawGe, sto: drawSto }; document.querySelectorAll('.chart').forEach(c => { if (c.offsetParent === null) return; for (const k in F) if (c.classList.contains(k)) F[k](c); }); }

/* ---------- Bildschirme im Cockpit: links Triebwerk und Hubsystem, rechts Lage und Waffen, unten Ersatzanzeige; dazu das Bild im Helmvisier ---------- */
let panelT = 0, panelKey = '';
const G_ = '#46f07a', Y_ = '#ffd23c', R_ = '#ff4a3c', C_ = '#5fd6ff', W_ = '#dfeaf0';
const TX = x => (t, a, b, s, c, al) => { x.font = '600 ' + s + 'px "Barlow Condensed", Arial, sans-serif'; x.fillStyle = c || G_; x.textAlign = al || 'center'; x.fillText(t, a, b); };
const TGT = [[-0.3, 0.55], [0.25, 0.8], [0.5, 0.35]];
const strip = (x, W) => { x.fillStyle = '#0d1a22'; x.fillRect(0, 0, W, 54); x.strokeStyle = '#24414f'; x.lineWidth = 2; x.strokeRect(4, 60, W / 2 - 6, 516); x.strokeRect(W / 2 + 2, 60, W / 2 - 6, 516); };
const plan = (x, cx, cy, k) => { const p = [[8.75, 0], [6, .6], [4.6, .9], [4.4, 1.5], [1.2, 1.78], [.8, 2.35], [-1.2, 5.34], [-2.77, 5.34], [-3.7, 1.8], [-4.1, 1.7], [-5.3, 3.63], [-6.2, 3.63], [-6.85, 1], [-5, .7]]; x.beginPath(); p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](cx + q[1] * k, cy - q[0] * k)); p.slice().reverse().forEach(q => x.lineTo(cx - q[1] * k, cy - q[0] * k)); x.closePath(); };
function drawL(x, W) {
  const t = TX(x), e = E.e; strip(x, W); t('FUEL ' + f0(total() / 10) * 10, 100, 38, 32, W_); t('GEAR ' + (E.gear > 0.99 ? 'DN' : E.gear < 0.01 ? 'UP' : '--'), 300, 38, 32, E.gear > 0.99 ? G_ : W_); t(E.stv ? 'STOVL' : 'CTOL', 480, 38, 32, E.stv ? C_ : W_); t(f0(E.volts) + ' V', 660, 38, 32, E.volts > 250 ? W_ : Y_);
  t('ENGINE', 192, 100, 32, C_); [['N1', f0(e.n1)], ['N2', f0(e.n2)], ['EGT', f0(e.egt)], ['NOZ', f0(e.noz)], ['THR', f0(e.thr)], ['FF', f0(e.ff / 10) * 10]].forEach((q, i) => { const y = 160 + i * 66; t(q[0], 70, y, 34, '#8fb0c4', 'left'); t(q[1], 320, y, 46, W_, 'right'); });
  t('LIFT SYSTEM', 576, 100, 32, C_); x.strokeStyle = '#4b6b7a'; x.lineWidth = 3; plan(x, 576, 330, 21); x.stroke(); const on = E.nf > 30, b = (cx, cy, r, v, m) => { x.strokeStyle = on ? G_ : '#4b6b7a'; x.lineWidth = 4; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.stroke(); if (on) { x.fillStyle = 'rgba(70,240,122,.45)'; x.beginPath(); x.arc(cx, cy, r * Math.sqrt(clamp(v / m, 0, 1)), 0, TAU); x.fill(); } };
  b(576, 330 - 3.65 * 21, 30, E.lf, 95); b(576, 330 + 4.2 * 21, 28, E.tn, 95); b(576 - 2.62 * 21, 330 + 23, 13, E.rp[0], 9.7); b(576 + 2.62 * 21, 330 + 23, 13, E.rp[1], 9.7); t(on ? f0(E.lf) : '--', 650, 262, 34, W_); t(on ? f0(E.tn) : '--', 650, 430, 34, W_); t('NOZZLE ' + f0(E.nz) + '°', 576, 552, 36, W_);
}
function drawR(x, W, tm) {
  const t = TX(x); strip(x, W); t(f0(E.cas > 30 ? E.cas : 0) + ' KT', 110, 38, 32, W_); t(f0(E.alt / FT / 10) * 10 + ' FT', 320, 38, 32, W_); t('M ' + f2(E.M || 0), 520, 38, 32, W_); t('G ' + f1(E.gz), 670, 38, 32, W_);
  x.save(); x.beginPath(); x.rect(6, 62, W / 2 - 10, 512); x.clip(); x.fillStyle = '#071019'; x.fillRect(0, 60, W / 2, 520); x.strokeStyle = 'rgba(120,160,190,.55)'; x.lineWidth = 2; [80, 160, 240].forEach(r => { x.beginPath(); x.arc(192, 390, r, 0, TAU); x.stroke(); }); const sw = Math.sin(tm * 0.9) * 0.9; x.fillStyle = 'rgba(70,240,122,.12)'; x.beginPath(); x.moveTo(192, 390); x.arc(192, 390, 240, -PI / 2 - 1.05, -PI / 2 + 1.05); x.fill(); x.strokeStyle = 'rgba(70,240,122,.7)'; x.beginPath(); x.moveTo(192, 390); x.lineTo(192 + Math.sin(sw) * 240, 390 - Math.cos(sw) * 240); x.stroke();
  if (E.fly) TGT.forEach((q, i) => { const r = q[1] * 240, a = -PI / 2 + q[0] * 1.2, px = 192 + Math.cos(a) * r, py = 390 + Math.sin(a) * r; x.fillStyle = i === 1 ? C_ : Y_; x.beginPath(); if (i === 1) x.arc(px, py, 10, 0, TAU); else { x.moveTo(px, py + 13); x.lineTo(px - 12, py - 9); x.lineTo(px + 12, py - 9); } x.fill(); }); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(192, 368); x.lineTo(208, 408); x.lineTo(192, 400); x.lineTo(176, 408); x.fill(); x.restore(); t('SITUATION', 192, 100, 32, C_);
  t('STORES', 576, 100, 32, C_); x.strokeStyle = '#4b6b7a'; x.lineWidth = 3; plan(x, 576, 330, 21); x.stroke(); [-1, 1].forEach(s => { x.fillStyle = E.bay > 0.9 ? Y_ : G_; x.fillRect(576 + s * 14 - 3, 286, 6, 74); x.fillRect(576 + s * 28 - 6, 292, 12, 62); }); t('BAYS ' + (E.bay > 0.02 ? 'OPEN' : 'SHUT'), 576, 552, 36, E.bay > 0.02 ? Y_ : W_);
}
function drawAtt(x, W) { const t = TX(x); x.save(); x.beginPath(); x.rect(38, 28, 180, 200); x.clip(); x.translate(128, 128); x.rotate(-E.bank * D2R); const y = clamp(E.pit * 3.2, -95, 95); x.fillStyle = '#2f74c0'; x.fillRect(-200, -300, 400, 300 + y); x.fillStyle = '#7a5532'; x.fillRect(-200, y, 400, 300); x.fillStyle = '#fff'; x.fillRect(-200, y - 1.5, 400, 3); x.restore(); x.fillStyle = Y_; x.fillRect(70, 126, 38, 5); x.fillRect(148, 126, 38, 5); x.fillRect(125, 125, 6, 6); }
/* Helmvisier: Fahrt, Höhe, Lage; im Schweben zusätzlich der Punkt, wohin das Flugzeug driftet */
function drawVis(x, W, H) {
  if (E.volts < 150 || !E.e.run) return; const t = TX(x), cx = 384, cy = 270; x.lineWidth = 4; x.strokeStyle = G_; const sp = E.jet ? Math.abs(E.vx) / KT : E.cas > 30 ? E.cas : 0;
  t(f0(sp), 110, 280, 54); x.strokeRect(48, 232, 124, 64); t(f0(E.alt / FT / (E.alt < 300 ? 1 : 10)) * (E.alt < 300 ? 1 : 10), 652, 280, 54); x.strokeRect(570, 232, 164, 64); if (!E.jet) { t('M ' + f2(E.M || 0), 110, 344, 38); t('G ' + f1(E.gz), 110, 388, 38); t('α ' + f1(E.alpha), 110, 432, 38); } else { t('NOZ ' + f0(E.nz), 110, 344, 38); t(f0(E.vy / FT * 60 / 10) * 10, 652, 344, 38); t(f0(E.need * 100) + ' %', 110, 388, 38, E.need > 1 ? Y_ : G_); }
  const pp = 9; x.save(); x.beginPath(); x.rect(200, 70, 368, 430); x.clip(); x.translate(cx, cy); x.rotate(-E.bank * D2R); for (let p = -20; p <= 20; p += 5) { const y = -(p - E.pit) * pp * 1.3; x.setLineDash(p < 0 ? [12, 9] : []); x.beginPath(); const w = p ? 90 : 170; x.moveTo(-w, y); x.lineTo(-32, y); x.moveTo(32, y); x.lineTo(w, y); x.stroke(); if (p) t(Math.abs(p), w + 20, y + 10, 26); } x.setLineDash([]); x.restore();
  if (E.jet) { const dx = clamp(E.vz * 22, -140, 140), dy = clamp(-E.vx * 6, -140, 140); x.beginPath(); x.arc(cx, cy, 7, 0, TAU); x.moveTo(cx, cy); x.lineTo(cx + dx, cy + dy); x.stroke(); x.beginPath(); x.arc(cx + dx, cy + dy, 13, 0, TAU); x.stroke(); } else { const vy = cy + clamp((E.pit - E.gam / D2R) * pp * 1.3, -150, 190); x.beginPath(); x.arc(cx, vy, 13, 0, TAU); x.moveTo(cx - 40, vy); x.lineTo(cx - 13, vy); x.moveTo(cx + 13, vy); x.lineTo(cx + 40, vy); x.moveTo(cx, vy - 13); x.lineTo(cx, vy - 30); x.stroke(); }
  x.beginPath(); for (let i = -3; i < 4; i++) { x.moveTo(cx + i * 40, 46); x.lineTo(cx + i * 40, 62); } x.stroke(); t(String(Math.round(mod(E.yaw, 360)) || 360).padStart(3, '0'), cx, 36, 36);
}
function drawPanel(force) {
  const now = performance.now(); if (!force && now - panelT < 160) return; if (!P_PAN.g.visible || (!force && camera.position.distanceTo(controls.target) > 12)) return;
  const key = [E.cas, E.alt / (E.alt < 300 ? 0.3 : 5), E.gz * 10, E.bank * 2, E.pit * 4, E.yaw, E.vx * 4, E.vz * 4, E.vy * 4, E.e.n2, E.e.egt / 4, E.e.noz, E.lf, E.tn, E.nz, total() / 5, E.volts, E.bay * 9, E.gear * 9, E.fly ? tAnim * 5 : 0].map(v => Math.round(v || 0)).join() + JSON.stringify(E.warn); if (!force && key === panelKey) return; panelKey = key; panelT = now;
  const on = E.volts > 150, F = [drawL, drawR, drawAtt, drawVis]; SCR.cv.forEach((c, i) => { const x = c.getContext('2d'), W = c.width, H = c.height; x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = i === 3 ? '#000' : '#04090a'; x.fillRect(0, 0, W, H); if (on) F[i](x, W, i === 3 ? H : tAnim); SCR.tex[i].needsUpdate = true; }); dirty = true;
}
