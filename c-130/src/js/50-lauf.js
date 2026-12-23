/* C-130H Hercules, Teil 50: Reiter Fly. Triebwerke und Flugzustand bedienen, Anzeigen, Meldungen, Anzeige im Bild, Diagramme, Instrumente im Flugdeck.
   Der Zustand E kommt aus dem Rechenkern (00-rechnen.js). */
const E = newState();
let dirty = true;                       // das Bild muss neu gezeichnet werden
const S = { skin: 1, cut: false, labels: true, flows: true, motion: 'real', hud: false, ovr: '', pause: false, sel: null, lesson: -1, lblIds: [], act: '', stick: null };
const f0 = v => String(Math.round(v)), f1 = v => v.toFixed(1), f2 = v => v.toFixed(2);
const NOTES = {
  st1: 'The APU starts. It gives compressed air and electrical power.', st2: 'Engine 3 turns on bleed air. Propeller, compressor and turbine move together.', st3: 'Fuel and ignition came on at about 16 % rpm. The engine lights, the starter helps up to about 60 %.', st4: 'Engine 3 runs at 100 %. Engine 4 follows.', st5: 'Engine 2.', st6: 'Engine 1.', st7: 'All four at ground idle. The APU is no longer needed.',
  s31: 'Bleed air on: engine 1 turns.', s32: 'Light-up: the TIT jumps up.', s33: 'About 60 %: the starter lets go. The engine now speeds up alone.', s34: 'Stable at 100 % rpm, with the blades nearly flat.',
  sd1: 'All engines at ground idle.', sd2: 'Condition levers to GROUND STOP, fuel off: the engines run down.', sd3: 'Propellers stopped, no hydraulic pressure any more.',
  fc1: 'Column back: elevators trailing edge up.', fc2: 'Column forward: trailing edge down.', fc3: 'Wheel left: left aileron up, right aileron down.', fc4: 'Wheel right: the other way round.', fc5: 'Left pedal: rudder to the left.', fc6: 'Right pedal: rudder to the right.', fc7: 'Check complete.',
  pw1: 'Flight idle: 100 % rpm, little torque.', pw2: 'More fuel: torque and TIT rise, the blades turn to a larger angle, the rpm stays.', pw3: 'Nearly take-off power. The rpm is still 100 %.', pw4: 'Back to ground idle.',
  rv1: 'Flight idle: the governor holds the rpm.', rv2: 'Over the gate to ground idle: about 4°, hardly any thrust.', rv3: 'Full reverse: about −7°. The thrust points forward, and the engine gives more power again.', rv4: 'Back to ground idle.',
  fe1: 'Four engines, straight flight.', fe2: 'Engine 1 fails. The wind now drives the propeller. NTS turns the blades coarser and limits the drag.', fe3: 'Condition lever to FEATHER: the blades go to 92.5° and the propeller stops.', fe4: 'Hardly any drag from the dead engine now. The rudder needs less travel.',
  ro1: 'Right turn, 25° of bank.', ro2: 'And to the left.', ro3: 'Wings level.',
  ge1: 'Four generators supply four AC buses.', ge2: 'Generator 1 off: a relay connects its bus to the others.', ge3: 'Generator 2 off as well. Two generators still supply everything.', ge4: 'All generators are back.',
  to1: 'Lined up, 67 tonnes, flaps 50 %, brakes on.', to2: 'Take-off power against the brakes.', to3: 'Brakes off.', to4: 'Rotation at 108 kt.', to5: v => 'Lift-off after about ' + f0(E.liftD / 10) * 10 + ' m.', to6: 'Gear up.', to7: 'Flaps up, the speed increases.', to8: 'Climb complete, throttles back.',
  sh1: 'Dirt strip, 45 tonnes, flaps 50 %, brakes on.', sh2: 'Brakes off. Early rotation at 84 kt.',
  la1: 'Touchdown at 104 kt on the dirt strip.', la2: 'Nose down, throttles over the gate.', la3: 'Full reverse on all four propellers.', la4: 'Brakes on.', la5: 'Below 25 kt: out of reverse, so that dust and stones do not come forward.', la6: v => 'Stopped after ' + f0(E.dist / 10) * 10 + ' m.', ln2: 'Nose down. This time without reverse.', ln3: 'Brakes only.',
  dr1: 'Six minutes before the drop the crew depressurises. Door up, ramp level with the floor.', dr2: 'Ramp open. The navigator counts down.', dr3: 'Green light. The lock opens and the pallet rolls aft, and the CG moves with it.', dr4: v => 'The pallet is out. The CG jumps forward, the nose comes down again.', dr5: 'The parachute carries it to the ground at about 9 m/s.', dr6: 'Ramp and door close.',
  gu: 'Gear up. The main wheels move straight up into the fairings.', gd: 'Gear down. Compare the drag.', gg: 'On the ground the landing gear stays down: weight on wheels.', gh: 'Without utility pressure the gear does not move.',
  s_p: 'Column back: elevators trailing edge up.', s_l: 'Wheel left: left aileron up, right aileron down.', s_r: 'Right pedal: the rudder goes to the right.', s_0: 'Centred: the surfaces return to neutral.', sk: 'Without hydraulic pressure the surfaces follow only slowly and with high forces.',
  rm1: 'The APU gives power for the electric pump. First the door goes up, then the ramp goes down.', rm2: 'In flight the ramp stops level with the floor.', rm0: 'First the ramp closes, then the door.', do1: 'Crew door open: its inside is the staircase.', do0: 'Crew door closed.', dof: 'In flight and on the runway the crew door stays closed.',
  lp: 'Pallets on the roller rails.', ls: '64 paratroopers on side seats.', pl: v => (v ? v + (v > 1 ? ' pallets' : ' pallet') + ', ' : 'Empty hold, ') + 'CG at ' + f1(E.cg * 100) + ' % MAC' + (E.cg > CGA ? ': too far aft.' : E.cg < CGF ? ': too far forward.' : ': inside the limits.'), bg: 'With this load the tail would tip onto the ramp: the CG is close to the main wheels.',
  th: v => v < 9 ? 'Reverse: blade angle below zero.' : v < 26 ? 'Ground idle: blades nearly flat.' : v < 40 ? 'Flight idle: 23° or more, little torque.' : 'The rpm stays at 100 %, torque and TIT follow the throttle.', thf: 'In flight the gate stops the throttle at flight idle. Reverse is possible only on the ground.',
  fa: v => 'Engine ' + v + ' has failed. The aircraft yaws towards it, the rudder holds against it.', fa1: 'Engine 1 has failed. The NTS limits the drag of the windmilling propeller.', fa0: 'NTS off: the blades stay at the low pitch stop. The drag is about five times as high. Now the safety coupling would have to separate.', fth: 'Feathered: 92.5°, the propeller stops, the drag is nearly gone.',
  kt: v => v + ' kt: the rudder needs ' + (Math.abs(E.rudN) > 35 ? 'more than its 35°.' : 'about ' + f0(Math.abs(rudFor(E.yawM, v * KT))) + '°.'), fl: v => 'Flaps to ' + f0(v * 100) + ' %.',
  hy1: 'All systems on: 3 000 psi.', hy0: v => ['Utility', 'Booster', 'Auxiliary'][v - 1] + ' system off. ' + (v === 1 ? 'Gear and flaps have no normal pressure, the boosters work with the other half.' : v === 2 ? 'The boosters work with utility pressure alone.' : 'Ramp and door do not move.'), hyb: 'Utility and booster off: the controls still move, but only slowly and with high forces.',
  g0: 'Generator 1 off. The others take over its bus.', ga: 'All four generators on.', gn: 'No generator: only the battery is left, for the most important instruments.',
  fx1: 'External tanks first, then the auxiliary tanks.', fx2: 'Each engine burns from its own main tank.', fx3: 'Engine 1 is feathered. Its tank stays full while the others get empty.', xf1: 'Crossfeed open: the engines draw from the fullest tank until the wings are balanced.', xf0: 'Crossfeed closed: each engine uses its own tank.',
  tk: v => 'Bending moment at the wing root: ' + f0(bendOf(E)) + ' kNm.', ic1: 'Hot air flows through the leading edges. For the same power the TIT rises.', ic0: 'Anti-icing off.', pr0: 'Outflow valve open: the cabin altitude goes up to the flight altitude. Oxygen masks on.', pr1: 'Outflow valve controls again.', al: v => 'Flight altitude ' + v / 1000 + ' 000 ft.', bk: v => +v ? v + '° of bank.' : 'Wings level.'
};
function noteText() { const n = E.note; if (!n) return ''; if (/^fc[1-6]/.test(n.k) && Math.max(E.hyd[0], E.hyd[1]) < 1000) return NOTES.sk; const t = NOTES[n.k]; return typeof t === 'function' ? t(n.v) : (t || ''); }

/* ---------- Betriebszustand einstellen ---------- */
const FLY = {
  level: { kt: 210, ft: 8000, fuel: 0.4 }, cruise: { kt: 200, ft: 24000, fuel: 0.5 }, slowlow: { kt: 120, ft: 1500, flap: 0.5, fuel: 0.3 }, drop: { kt: 130, ft: 1500, flap: 0.5, fuel: 0.3 }, gear: { kt: 140, ft: 1500, gear: 1, flap: 0.5, fuel: 0.3 },
  vmca: { kt: 130, ft: 2000, flap: 0.5, fuel: 0.12, pal: [0, 1, 0, 0, 0, 0], T: 90 }, blow: { kt: 112, ft: 3000, flap: 1, fuel: 0.12, pal: [0, 1, 0, 0, 0, 0], T: 60 }, aoa: { kt: 112, ft: 6000, man: 'alpha', alpha: 6, fuel: 0.2 }, approach: { kt: 125, ft: 900, man: 'approach', gear: 1, flap: 1, fuel: 0.2 }
};
const HOLDV = ['vmca', 'blow'];                                                          // hier bleibt die Fahrt, auch wenn der Schubhebel sich bewegt
function setRun(r) {
  if (r == null) return; S.stick = null; S.act = r; const n = E.noteN;
  if (r === 'off') coldState(E); else if (r === 'idle') idleState(E); else if (r === 'landed') rollState(E, 0, { fuel: 0.2, flap: 1, dirt: true, pal: [0, 1, 1, 0, 0, 0] }); else if (r === 'strip') rollState(E, 0, { fuel: 0.2, flap: 0.5, dirt: true, pal: [0, 1, 1, 0, 0, 0] }); else if (r === 'lineup') rollState(E, 0, { fuel: 0.72, flap: 0.5, pal: [1, 1, 1, 1, 1, 0] }); else flyState(E, FLY[r]);
  if (r === 'approach' || r === 'gear') E.sw.land = true; E.note = null; E.noteN = n + 1;
}
const need = k => { if (S.act !== k || !E.fly) setRun(k); };

/* ---------- Befehle für Knöpfe in Lektionen ---------- */
const reCam = () => { placeRoot(0); if (S.base && S.base.cam) goCam(S.base.cam, S.base.wide); };                    // nach dem Wechsel zwischen Boden und Flug wieder richtig hinsehen
const free = () => { E.seq = null; };
const ACT = {
  preset(a) { runPreset(a); }, motion(a) { S.motion = a; S.pause = false; syncRun(true); }, cam(a) { goView(a); }, view(a) { if (a === 'in') { applySet(S.base); return; } parts.forEach(p => { p.on = true; }); S.cut = false; applyVis(); syncView(); goCam(CAMS.home, true); }, tab(a) { Rahmen.show(a); }, run(a) { const was = E.fly; setRun(a); if (was !== E.fly) reCam(); },
  seq(a) {
    if (a === 'start' || a === 'start3') { if (E.fly || E.roll || E.e.some(e => e.run)) setRun('off'); } else if (a === 'stop') { if (E.fly || E.roll || !E.e.some(e => e.run)) setRun('idle'); } else if (a === 'check') { if (E.fly || E.roll || !E.e.every(e => e.run)) { const h = E.hydOn; setRun('idle'); E.hydOn = h; } } else if (a === 'power' || a === 'rev') { if (E.fly || E.roll || !E.e.every(e => e.run)) setRun('idle'); }
    else if (a === 'land' || a === 'norev') S.act = 'landed'; else if (a === 'takeoff') S.act = 'lineup'; else if (a === 'short') S.act = 'strip'; else if (a === 'drop') { need('drop'); if (!E.pal.slice(0, 5).some(Boolean) || E.load !== 'pal') { E.load = 'pal'; E.pal = [1, 1, 1, 0, 0, 0]; E.cg0 = null; } } else if (a === 'feather') setRun('level'); else if (!E.fly || E.e.some(e => e.fail)) setRun('level');
    S.stick = null; S.free = false; runSeq(E, a); S.run = { k: a }; if (a === 'land' || a === 'norev') TRACE[a] = []; if (a === 'takeoff' || a === 'short' || a === 'land' || a === 'norev') { if (inCockpit) placeRoot(0); else reCam(); }
  },
  skin(a) { S.skin = +a; applyVis(); syncView(); }, cut(a) { S.cut = a === '1'; applyVis(); syncView(); }, ovr(a) { S.ovr = a; applyVis(); syncView(); },
  door(a) { if (E.fly || E.roll) { say(E, 'dof'); return; } E.doorTo = +a; say(E, 'do' + a); },
  ramp(a) { free(); if (E.roll) setRun('idle'); if (E.fly && E.cas > 150 && +a) setRun('drop'); if (!E.fly && !E.e.some(e => e.run)) { E.apuOn = true; } E.rampTo = +a ? (E.fly ? 0.585 : 1) : 0; say(E, +a ? (E.fly ? 'rm2' : 'rm1') : 'rm0'); },
  load(a) { if (E.slideI != null) return; E.load = a; if (a === 'pal' && !E.pal.some(Boolean)) E.pal = [1, 1, 1, 0, 0, 0]; E.cg0 = null; say(E, a === 'pal' ? 'lp' : 'ls'); },
  pal(a) { free(); E.slideI = null; E.slide = 0; E.fall = 0; E.load = 'pal'; E.pal = a.split('').map(Number); E.cg = cgOf(E); E.cg0 = null; say(E, S.hud === 'bend' ? 'tk' : 'pl', E.pal.reduce((s, v) => s + v, 0)); },
  gear(a) { if (!E.fly) { say(E, 'gg'); return; } if (E.hyd[0] < 1500) { say(E, 'gh'); return; } if (E.cas > 165) setRun('gear'); E.gearTo = +a; say(E, a === '1' ? 'gd' : 'gu'); },
  flap(a) { free(); if (E.fly && +a && E.cas > 230 - 100 * +a) { E.kTo = Math.min(E.kTo || 999, 215 - 85 * +a); E.auto = true; if (HOLDV.indexOf(S.act) < 0) E.hold = null; } E.flapTo = +a; say(E, 'fl', +a); },
  alpha(a) { if (!E.fly || E.man !== 'alpha') setRun('aoa'); E.aCmd = +a; }, bank(a) { if (!E.fly) setRun('level'); free(); E.bankTo = +a; say(E, 'bk', a); },
  ias(a) { if (!E.fly) setRun('vmca'); free(); E.kTo = +a; E.auto = true; for (let i = 0; i < 900 && Math.abs(E.cas - a) > 1.5; i++) stepSim(E, 1 / 60); say(E, 'kt', +a); },
  alt(a) { const p = E.cabP, on = E.press; setRun('cruise'); flyState(E, { kt: 200, ft: +a, fuel: 0.5 }); E.cabP = Math.max(p, isaP(E.alt)); E.press = on; say(E, 'al', +a); },
  thr(a) { a = +a; free(); if (E.roll || !E.e.some(e => e.run)) setRun('idle'); if (E.fly) { E.hold = false; E.auto = HOLDV.indexOf(S.act) >= 0; if (a < QUAD.fi) { a = QUAD.fi; say(E, 'thf'); } else say(E, 'th', a); } else say(E, 'th', a); all4(E, a); },
  fail(i, n) { i = +i; free(); if (!E.fly || E.e.filter(e => e.fail).length) { setRun(HOLDV.indexOf(S.act) >= 0 ? S.act : 'level'); } if (S.act !== 'vmca') { E.auto = true; E.hold = true; } E.ntsOn = n !== '0'; E.e[i].fail = true; if (n) say(E, 'fa' + n); else say(E, 'fa', i + 1); },
  feather(i) { if (!E.fly || !E.e[+i].fail) ACT.fail(i); free(); E.e[+i].fth = true; E.ntsOn = true; say(E, 'fth'); },
  hyd(i, v) { free(); E.hydOn = [true, true, true]; if (i === '0') { if (v === '0') E.hydOn = [false, false, true]; } else if (v === '0') E.hydOn[+i - 1] = false; say(E, v === '1' ? 'hy1' : i === '0' ? 'hyb' : 'hy0', +i); },
  gen(i, v) { free(); if (i === 'a') E.gen = E.gen.map(() => v === '1'); else { E.gen = [true, true, true, true]; E.gen[+i] = v === '1'; } say(E, i === 'a' ? v === '1' ? 'ga' : 'gn' : 'g0'); },
  fuel(a) { setRun('level'); if (a === 'oei') { setFuel(E, 0.35); E.e[0].fail = E.e[0].fth = true; } else setFuel(E, a === 'aux' ? 0.97 : 0.5); E.fuelX = 300; say(E, a === 'aux' ? 'fx1' : a === 'main' ? 'fx2' : 'fx3'); }, xf(a) { E.xfeed = a === '1'; say(E, 'xf' + a); }, tanks(a) { setFuel(E, +a); say(E, 'tk'); },
  ice(a) { E.sw.ice = a === '1'; say(E, 'ic' + a); }, press(a) { E.press = a === '1'; say(E, 'pr' + a); },
  stick(x, y, p) { free(); if (E.fly || E.roll) return; if (!E.e.some(e => e.run)) setRun('idle'); say(E, Math.max(E.hyd[0], E.hyd[1]) < 1000 ? 'sk' : +y ? 's_p' : +x ? 's_l' : +p ? 's_r' : 's_0'); S.stick = [+x, +y, +(p || 0)]; }
};
/* Bewegungen, die nicht im Rechenkern stecken: Säule am Boden und die Spur der Landung */
const TRACE = { land: null, norev: null };
function moveExtra(dt) {
  if (S.stick) { const k = Math.min(1, dt * 5); E.stX += (S.stick[0] - E.stX) * k; E.stY += (S.stick[1] - E.stY) * k; E.ped += (S.stick[2] - E.ped) * k; }
  if (E.roll && S.run && E.seq && TRACE[S.run.k]) { const L = TRACE[S.run.k], l = L[L.length - 1]; if (!l || E.dist - l[0] > 15 || E.v < 0.1 && l[1] > 0.1) L.push([E.dist, E.v / KT]); }
}
function act(cmd) { const q = cmd.split(':'); if (ACT[q[0]]) ACT[q[0]](q[1], q[2], q[3]); dirty = true; syncRun(true); drawCharts(true); }

/* ---------- Anzeigen im Reiter Fly: [Schlüssel, Name, Einheit, von, bis, grüner Bereich, rote Marke, Wert, Text, warm] ---------- */
const eng = (i, k, f) => () => E.e[i][k] * (f || 1), r10 = v => f0(v / 10) * 10, r100 = v => f0(v / 100) * 100, r5 = v => f0(v / 5) * 5, avg = k => () => E.e.reduce((s, e) => s + e[k], 0) / 4;
const GAUGES = [
  ['kt', 'KCAS', 'kt', 0, 340, null, 318, () => E.cas || 0, f0], ['alt', 'Alt', 'ft', 0, 35000, null, 33000, () => E.alt / FT, r100], ['th', 'Thrust', 'kN', -120, 320, null, null, () => E.Th / 1000 || 0, f0], ['mass', 'Mass', 't', 30, 80, null, 70.4, () => massOf(E) / 1000, f1], ['cg', 'CG', '%', 0, 45, [15, 30], 30, () => E.cg * 100, f1], ['fu', 'Fuel', 'kg', 0, 28600, null, null, () => fuelOf(E), r100]
].concat([0, 1, 2, 3].map(i => ['t' + i, 'Torque ' + (i + 1), 'in lb', -6000, 21000, null, 19650, eng(i, 'tq'), r100])).concat([['tit', 'TIT max', '°C', 0, 1150, null, 1085, () => Math.max.apply(null, E.e.map(e => e.tit)), r5, 1], ['be', 'Blade 1', '°', -10, 95, null, null, eng(0, 'beta'), f0]]);
const GAUGES2 = [['volts', 'DC bus', 'V', 0, 32, [26, 29], null, () => E.volts, f1]].concat(['Utility', 'Booster', 'Auxiliary'].map((n, i) => ['h' + i, n, 'psi', 0, 3500, [2900, 3200], null, () => E.hyd[i], v => f0(v / 50) * 50])).concat([['cab', 'Cabin alt', 'ft', 0, 25000, null, 10000, () => altOfP(E.cabP) / FT, v => f0(Math.max(0, v) / 100) * 100], ['apu', 'APU', '%', 0, 110, [95, 105], null, () => E.apu * 100, f0]]);
const w1 = (k, i) => () => E.warn[k] && E.warn[k][i];
const CHIPS = [['APU', 0, () => E.apu > 0.95], ['Reverse', 0, () => !E.fly && E.e.some(e => e.run && e.beta < 0)], ['NTS', 0, () => E.e.some(e => e.nts)], ['Feathered', 0, () => E.fly && E.e.some(e => e.fth)], ['Crossfeed', 0, () => E.xfeed], ['Green light', 0, () => E.sw.green]].concat([0, 1, 2, 3].map(i => ['ENG ' + (i + 1) + ' FAIL', 1, () => E.e[i].fail]), ['UTILITY', 'BOOSTER', 'AUXILIARY'].map((n, i) => ['HYD ' + n, 1, w1('hyd', i)]), [0, 1, 2, 3].map(i => ['GEN ' + (i + 1), 1, w1('gen', i)]), [['TORQUE', 1, () => E.warn.tq], ['FUEL LOW', 1, () => E.fly && E.warn.fuel], ['CG LIMIT', 1, () => E.warn.cg], ['STALL', 1, () => E.fly && E.warn.stall], ['FLAP SPEED', 1, () => E.warn.flap], ['RAMP SPEED', 1, () => E.warn.ramp], ['BELOW VMCA', 1, () => E.fly && E.warn.vmca]]);
const SWS = [['Battery', () => E.bat, v => { E.bat = v; }], ['APU', () => E.apuOn, v => { E.apuOn = v; }]].concat([0, 1, 2, 3].map(i => ['Generator ' + (i + 1), () => E.gen[i], v => { E.gen[i] = v; }]), ['Utility hydraulics', 'Booster hydraulics', 'Auxiliary hydraulics'].map((n, i) => [n, () => E.hydOn[i], v => { E.hydOn[i] = v; }]), [
  ['Crossfeed open', () => E.xfeed, v => { ACT.xf(v ? '1' : '0'); }], ['Anti-icing', () => E.sw.ice, v => { ACT.ice(v ? '1' : '0'); }], ['Pressurisation', () => E.press, v => { ACT.press(v ? '1' : '0'); }], ['Landing gear down', () => !!E.gearTo, v => { ACT.gear(v ? '1' : '0'); }], ['Ramp open', () => E.rampTo > 0, v => { ACT.ramp(v ? '1' : '0'); }], ['Crew door open', () => !!E.doorTo, v => { ACT.door(v ? '1' : '0'); }], ['Position lights', () => E.sw.nav, v => { E.sw.nav = E.sw.bcn = v; }], ['Landing lights', () => E.sw.land, v => { E.sw.land = v; }]
]);
const gEl = [], cEl = [], swEl = [], running = () => E.e.some(e => e.run || e.crank) || (E.seq && E.seq.n === 'start');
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
  seg('flySeg', 'f', v => { setRun(v); S.hud = false; reCam(); }); seg('motSeg', 'm', v => { S.motion = v; S.pause = v === 'hold'; }); seg('flapSeg', 'p', v => { ACT.flap(v); }); seg('loadSeg', 'l', v => { if (v === 'seat') ACT.load(v); else ACT.pal(v); });
  const rng = (id, fn) => $(id).addEventListener('input', e => { E.seq = null; fn(+e.target.value); dirty = true; syncRun(true); });
  rng('thr', v => { ACT.thr(v); }); rng('stx', v => { S.stick = null; if (E.fly) E.bankTo = v * 0.4; else E.stX = v / 100; }); rng('sty', v => { S.stick = null; if (E.fly) E.aCmd = clamp(7 + v * 0.1, -3, 17); else E.stY = v / 100; }); rng('ped', v => { S.stick = null; E.ped = v / 100; });
  [['checkBtn', 'check'], ['toBtn', 'takeoff'], ['shBtn', 'short'], ['failBtn', 'feather'], ['dropBtn', 'drop'], ['landBtn', 'land']].forEach(q => $(q[0]).addEventListener('click', () => act('seq:' + q[1]))); $('startBtn').addEventListener('click', () => { if (running() && !E.fly && !E.roll) act('seq:stop'); else act('seq:start'); });
}
const pct = (el, f) => { el.style.width = clamp(f, 0, 1) * 100 + '%'; };
const setSeg = (id, key, val) => $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset[key] === String(val) ? 'true' : 'false'));
const setRange = (id, v) => { const el = $(id); if (document.activeElement !== el && +el.value !== v) el.value = v; };
const kN = v => f0((v || 0) / 1000), k50 = v => f0(v / 50) * 50;
/* Anzeige im Bild: Zeilen [Name, Wert, Wert 2] je nach Lektion */
function hudRows() {
  const e = E.e[0], one = (n, v) => [n, v, null], D = E.D, k = S.hud, onoff = v => v ? 'on' : 'off', bl = f0(e.beta) + '°', tq = r100(e.tq) + ' in lb', cab = Math.max(0, altOfP(E.cabP) / FT);
  if (k === 'eng') return [one('Throttle', f0(E.T[0]) + '°'), one('RPM', f0(e.rpm) + ' %'), one('TIT', r5(e.tit) + ' °C'), one('Torque', tq), one('Blade angle', bl), one('Fuel flow', r10(e.ff) + ' kg/h')];
  if (k === 'start') return [0, 1, 2, 3].map(i => one('Engine ' + (i + 1), f0(E.e[i].rpm) + ' %')).concat([one('Highest TIT', r5(Math.max.apply(null, E.e.map(q => q.tit))) + ' °C'), one('APU', f0(E.apu * 100) + ' %')]);
  if (k === 'prop') return [one('Throttle', f0(E.T[0]) + '°'), one('Blade angle', bl), one('RPM', f0(e.rpm) + ' %'), one('TAS', f0(E.tas / KT) + ' kt'), one('Thrust, eng 1', f0(e.thr) + ' kN')];
  if (k === 'nts') return [one('RPM', f0(e.rpm) + ' %'), one('Torque', tq), one('Blade angle', bl), one('Thrust, eng 1', f1(e.thr) + ' kN'), one('Rudder', f0(Math.abs(E.rud)) + '°')];
  if (k === 'yaw') return [one('KCAS', f0(E.cas) + ' kt'), one('Rudder need', f0(Math.abs(E.rudN || 0)) + '°'), one('Rudder limit', '35°'), one('VMCA', f0(vmcaNow()) + ' kt'), one('Bank', f0(E.bank) + '°')];
  if (k === 'lift') return [one('KCAS', f0(E.cas) + ' kt'), one('Flaps', f0(E.flap * 100) + ' %'), one('Slipstream lift', '+' + f0((E.blow - 1) * 100) + ' %'), one('Stall speed', f0(vStall(massOf(E), E.flap, E.blow)) + ' kt'), one('Power off', f0(vStall(massOf(E), E.flap, 1)) + ' kt'), one('AoA', f1(E.alpha) + '°')];
  if (k === 'load') return [one('Mass', f1(massOf(E) / 1000) + ' t'), one('CG station', f0(stOf(armOf(E))) + ' in'), one('CG', f1(E.cg * 100) + ' % MAC'), one('Limits', '15 to 30 %')];
  if (k === 'drop') return [one('Ramp', E.ramp > 0.57 ? 'level' : E.ramp < 0.01 ? 'closed' : 'moving'), one('CG', f1(E.cg * 100) + ' % MAC'), one('Pitch', f1(E.pit) + '°'), one('Mass', f1(massOf(E) / 1000) + ' t'), one('Green light', onoff(E.sw.green))];
  if (k === 'to') return [one('Mass', f1(massOf(E) / 1000) + ' t'), one('Speed', f0(E.cas) + ' kt'), one('Distance', r10(E.roll ? E.dist : E.liftD || 0) + ' m'), one('Thrust', kN(E.Th) + ' kN'), one('Height', r10(E.alt / FT) + ' ft')];
  if (k === 'stop') return [one('Distance', r10(E.dist) + ' m'), one('Reverse', kN(E.revF) + ' kN'), one('Brakes', E.brake && E.v > 0.2 ? kN(E.brakeF) + ' kN' : '0')];
  if (k === 'gear') return [one('Landing gear', E.gear > 0.999 ? 'down' : E.gear < 0.001 ? 'up' : 'moving'), one('Drag', D ? kN(D.sum) + ' kN' : '0'), one('Gear limit', '165 kt')];
  if (k === 'ctl' || k === 'hyd') return (k === 'hyd' ? [one('Utility', k50(E.hyd[0]) + ' psi'), one('Booster', k50(E.hyd[1]) + ' psi'), one('Auxiliary', k50(E.hyd[2]) + ' psi')] : [one('Flaps', f0(E.flap * 100) + ' %')]).concat([one('Aileron', f0(E.ail) + '°'), one('Elevator', f0(E.elv) + '°'), one('Rudder', f0(E.rud) + '°')]);
  if (k === 'fuel') return [one('Tank 1', r10(E.fuel[0]) + ' kg'), one('Tank 2', r10(E.fuel[1]) + ' kg'), one('Tank 3', r10(E.fuel[2]) + ' kg'), one('Tank 4', r10(E.fuel[3]) + ' kg'), one('Auxiliary', r10(E.fuel[4] + E.fuel[5]) + ' kg'), one('External', r10(E.fuel[6] + E.fuel[7]) + ' kg'), one('Crossfeed', E.xfeed ? 'open' : 'closed')];
  if (k === 'bend') return [one('Fuel', f1(fuelOf(E) / 1000) + ' t'), one('Load', f1(loadOf(E) / 1000) + ' t'), one('Bending, root', f0(bendOf(E)) + ' kNm'), one('Fuel in the hold', f0(bendOf(E, true)) + ' kNm')];
  if (k === 'elec') return [0, 1, 2, 3].map(i => one('Generator ' + (i + 1), E.gen[i] && E.e[i].rpm > 94 ? '40 kVA' : 'off')).concat([one('AC buses', acN() + ' of 4'), one('DC bus', f0(E.volts) + ' V')]);
  if (k === 'ice') return [one('Anti-icing', onoff(E.sw.ice)), one('Throttle', f0(E.T[0]) + '°'), one('TIT', f0(e.tit) + ' °C'), one('Fuel flow', f0(e.ff) + ' kg/h'), one('Outside air', f0(isaT(E.alt) - 273.15) + ' °C')];
  if (k === 'cab') return [one('Outside', f0(isaP(E.alt) / 100) + ' hPa'), one('Cabin', f0(E.cabP / 100) + ' hPa'), one('Cabin altitude', r100(cab) + ' ft'), one('Difference', f1((E.cabP - isaP(E.alt)) / 6894.8) + ' psi')]; return [];
}
/* wie viele der vier Wechselstromschienen versorgt sind: zwei Generatoren genügen für alle, einer für zwei */
const acN = () => { const n = E.e.filter((e, i) => E.gen[i] && e.rpm > 94).length; return n >= 2 ? 4 : n ? 2 : E.apu > 0.95 && E.apuGen ? 2 : 0; };
const dragOf = () => { const i = E.e.findIndex(e => e.fail); return [i < 0 ? 0 : i, i >= 0 && E.e[i].fth ? 800 : 3300]; };
let vmK = '', vmV = 0; function vmcaNow() { const q = dragOf(), k = q.join() + Math.round(E.alt / 50); if (k !== vmK) { vmK = k; vmV = vmcaOf(q[0], q[1], E.alt); } return vmV; }
let runT = 0, lastNote = -1, hudKey = '';
/* Anzeigen und Bedienelemente an den Zustand angleichen (höchstens zehnmal je Sekunde) */
function syncRun(force) {
  const now = performance.now(); if (!force && now - runT < 100) return; runT = now;
  gEl.forEach(q => { const g = q.g, v = g[7](); q.v.textContent = g[8](v); pct(q.i, (v - g[3]) / (g[4] - g[3])); q.d.classList.toggle('warn', g[6] != null && v > g[6]); });
  CHIPS.forEach((c, i) => { const on = !!c[2](); cEl[i].className = on ? (c[1] ? 'on w' : 'on') : ''; cEl[i].hidden = !!c[1] && !on; });
  const st = E.e.some(g => g.crank), rn = E.e.some(g => g.run), ph = $('phase'); ph.textContent = E.fly ? 'Flying' : E.roll ? 'On the runway' : st ? 'Starting' : rn ? 'Running' : E.e.some(g => g.rpm > 2) ? 'Running down' : 'Off'; ph.className = 'pill' + (st ? ' start' : rn ? ' run' : '');
  $('startBtn').textContent = running() && !E.fly && !E.roll ? 'Shut down' : 'Start engines';
  if (E.noteN !== lastNote) { lastNote = E.noteN; const t = noteText(); document.querySelectorAll('#runNote,[data-note]').forEach(n => { n.textContent = t; }); }
  setSeg('flySeg', 'f', S.act === 'off' ? 'idle' : S.act === 'strip' ? 'lineup' : S.act); setSeg('motSeg', 'm', S.pause ? 'hold' : S.motion); setSeg('flapSeg', 'p', E.flapTo); setSeg('loadSeg', 'l', E.load === 'seat' ? 'seat' : E.pal.join('')); setRange('thr', Math.round(E.T[1])); $('thrOut').textContent = f0(E.T[1]) + '°, ' + (E.T[1] < 9 ? 'reverse' : E.T[1] < 26 ? 'ground idle' : E.T[1] < 38 ? 'flight idle' : E.T[1] > 88 ? 'take-off' : 'power');
  const dir = (v, a, b) => Math.abs(v) < 0.02 ? 'centred' : Math.round(Math.abs(v) * 100) + ' % ' + (v > 0 ? a : b); $('sty').disabled = E.fly && E.man !== 'alpha' || E.roll; $('stx').disabled = $('ped').disabled = E.roll; if (E.fly) $('ped').disabled = true;
  if (E.fly) { setRange('stx', Math.round(E.bankTo / 0.4)); $('stxOut').textContent = f0(E.bank) + '° bank'; $('styOut').textContent = E.man === 'alpha' ? f0(E.alpha) + '° AoA' : 'altitude held'; setRange('sty', E.man === 'alpha' ? Math.round((E.aCmd - 7) / 0.1) : 0); } else { setRange('stx', Math.round(E.stX * 100)); setRange('sty', Math.round(E.stY * 100)); $('stxOut').textContent = dir(E.stX, 'right', 'left'); $('styOut').textContent = dir(E.stY, 'back', 'forward'); }
  setRange('ped', Math.round(E.ped * 100)); $('pedOut').textContent = E.fly ? 'held by the autopilot' : dir(E.ped, 'right', 'left'); SWS.forEach((w, i) => { swEl[i].checked = w[1](); });
  const hud = $('hud'); hud.hidden = !S.hud;
  if (S.hud) {
    const w = []; E.e.forEach((e, i) => { if (e.fail && S.hud !== 'nts') w.push('Engine ' + (i + 1) + (e.fth ? ' feathered' : ' failed')); }); if (S.hud === 'nts' && e0('nts')) w.push('NTS active'); if (E.fly && E.warn.vmca) w.push('Below VMCA: the rudder is not enough'); if (E.fly && E.warn.stall) w.push('Stall'); if (E.warn.cg && (S.hud === 'load' || S.hud === 'drop')) w.push('CG outside the limits'); if (S.hud === 'cab' && E.cabP < 69700) w.push('Cabin above 10 000 ft: oxygen'); if (E.warn.tq && S.hud === 'eng') w.push('Torque limit exceeded'); if (S.hud === 'hyd' && E.warn.hyd && E.warn.hyd.some(Boolean)) w.push('Hydraulic pressure low'); if (S.hud === 'fuel' && Math.abs(E.fuel[0] - E.fuel[3]) > 450) w.push('Wings out of balance');
    const html = '<h4><b>' + (E.fly || E.roll ? f0(E.roll ? E.v / KT : E.cas) + ' kt' : 'On the ground') + '</b><span>' + (E.fly ? r100(E.alt / FT) + ' ft' : '') + '</span></h4>' + hudRows().map(r => '<div class="hr"><span>' + r[0] + '</span><b class="w2">' + r[1] + '</b></div>').join('') + '<p>' + w.join(' · ') + '</p>';
    if (html !== hudKey) { hud.innerHTML = html; hudKey = html; }
  }
}
const e0 = k => E.e.some(e => e[k]);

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
const BLUE = '#3aa0f0', RED = '#e5532d', GREEN = '#1f8f5f', GOLD = '#d99a1b';
/* Schwerpunkt gegen Masse, mit den Grenzen */
function drawMac(cv) {
  const A = axes(cv, 5, 45, 30, 75, [10, 15, 20, 25, 30, 35, 40], [30, 40, 50, 60, 70], '% MAC', 't'); A.x.fillStyle = 'rgba(31,143,95,.16)'; A.x.fillRect(A.X(15), A.Y(70.3), A.X(30) - A.X(15), A.Y(34.7) - A.Y(70.3)); A.x.strokeStyle = RED; A.x.lineWidth = 2 * A.k; [15, 30].forEach(v => { A.x.beginPath(); A.x.moveTo(A.X(v), A.Y(70.3)); A.x.lineTo(A.X(v), A.Y(34.7)); A.x.stroke(); }); A.txt('allowed', 22.5, 36.5, GREEN, 'center'); A.txt('too far forward', 14.4, 72, RED, 'right'); A.txt('too far aft', 30.6, 72, RED); A.dot(E.cg * 100, massOf(E) / 1000, f1(E.cg * 100) + ' %');
}
/* Drehmoment und Temperatur über dem Schubhebel, dazu die feste Drehzahl; alles in Prozent des Höchstwerts */
function drawPower(cv) {
  const A = axes(cv, 34, 90, 0, 115, [34, 50, 70, 90], [0, 25, 50, 75, 100], 'throttle °', '% of maximum'), P = T => { const t = lerp(560, AC.tit, Math.pow(xOf(T), 0.9)); return [t / AC.tit * 100, pAvail(E.alt, E.M) / AC.pTq * (0.045 + 0.955 * Math.pow((t - 560) / (AC.tit - 560), 1.05)) * 100]; }; A.line(() => 100, GREEN, 2.6); A.line(T => P(T)[0], RED, 2.6); A.line(T => P(T)[1], BLUE, 2.8); A.txt('rpm', 36, 104, GREEN); A.txt('TIT', 37, 66, RED); A.txt('torque', 72, 40, BLUE); if (E.e[0].run && E.T[0] >= 34) A.dot(E.T[0], E.e[0].tq / AC.tqMax * 100, f0(E.e[0].tq / AC.tqMax * 100) + ' %', 1);
}
function drawBeta(cv) {
  const A = axes(cv, 0, 340, 0, 60, [0, 100, 200, 300], [0, 23, 40, 60], 'TAS kt', 'blade angle °'), b = p => v => { const r = isaRho(2000), q = propOf(p * 1e6, v * KT, r); return Math.max(LPS, betaOf(q.T, v * KT, q.vi, r)); }; A.line(b(0.8), '#8c9cab', 2.2); A.line(b(2.4), A.t.text, 2.8); A.line(() => LPS, RED, 1.6, 0, 340, 1); A.txt('low pitch stop in flight', 330, 18, RED, 'right'); A.txt('high power', 60, 46, A.t.text); A.txt('low power', 215, 28, '#8c9cab'); if (E.e[0].run) A.dot(E.tas / KT, E.e[0].beta, f0(E.e[0].beta) + '°', 1);
}
/* Ruder, das ein Triebwerksausfall braucht, über der Fahrt */
function rudNeed(i, kt, drag) { const m = kt * KT, r = isaRho(E.alt), T = propOf(Math.min(AC.pTq, pAvail(E.alt, 0.15)) * 1000, tasOf(m, E.alt), r).T; let N = 0; ENGZ.forEach((z, j) => { N -= (j === i ? -drag * Math.pow(m / 60, 2) : T) * (z + pfac(7)); }); return Math.abs(rudFor(N, m)); }
function drawVmca(cv) {
  const A = axes(cv, 70, 150, 0, 60, [80, 100, 120, 140], [0, 20, 35, 50], 'KCAS', 'rudder needed °'); A.x.fillStyle = 'rgba(229,83,45,.12)'; A.x.fillRect(A.X(70), A.Y(60), A.X(150) - A.X(70), A.Y(35) - A.Y(60)); A.txt('more than the rudder can do', 149, 54, RED, 'right'); const a = drawVmca.c || (drawVmca.c = [[3, 3300], [0, 3300], [0, 800]].map(q => span(70, 150, 20).map(k => [k, rudNeed(q[0], k, q[1])]))); A.line(v => tab(a[0], v), '#8c9cab', 2.2); A.line(v => tab(a[2], v), GREEN, 2.2, null, null, 1); A.line(v => tab(a[1], v), A.t.text, 2.8); A.txt('engine 1 failed', 112, 32, A.t.text); A.txt('engine 4', 84, 20, '#8c9cab', 'right'); A.txt('1, feathered', 118, 9, GREEN); if (E.fly && E.e.some(e => e.fail)) A.dot(E.cas, Math.abs(E.rudN), f0(E.cas) + ' kt');
}
function drawLift(cv) {
  const A = axes(cv, -4, 18, 0, 4.4, [0, 5, 10, 15], [0, 1, 2, 3, 4], 'angle of attack °', 'CL'); [[1, '#8c9cab', 2.2], [E.fly ? E.blow : 1.3, A.t.text, 2.8]].forEach(q => A.line(a => clAt(a, E.flap, q[0]), q[1], q[2])); A.txt('with slipstream', 17.6, clMax(E.flap) * (E.fly ? E.blow : 1.3) + 0.14, A.t.text, 'right'); A.txt('without', 17.6, clMax(E.flap) - 0.32, '#8c9cab', 'right'); if (E.fly) A.dot(E.alpha, E.cl, f1(E.alpha) + '°', 1);
}
function drawStop(cv) {
  const A = axes(cv, 0, 800, 0, 120, [0, 200, 400, 600, 800], [0, 40, 80, 120], 'distance m', 'kt'); if (!drawStop.ref) { const run = n => { const e = newState(), L = []; runSeq(e, n); for (let i = 0; i < 3600; i++) { stepSim(e, 1 / 60); if (i % 12 === 0) L.push([e.dist, e.v / KT]); if (e.v < 0.1) break; } L.push([e.dist, 0]); return L; }; drawStop.ref = [run('land'), run('norev')]; }
  drawStop.ref.forEach((L, i) => { const c = i ? '#8c9cab' : GREEN; A.x.strokeStyle = c; A.x.lineWidth = 2.4 * A.k; A.x.beginPath(); L.forEach(p => A.x.lineTo(A.X(p[0]), A.Y(p[1]))); A.x.stroke(); }); A.txt('with reverse', 130, 40, GREEN); A.txt('brakes only', 560, 78, '#8c9cab'); if (E.roll && E.dist > 5) A.dot(E.dist, E.v / KT, f0(E.v / KT) + ' kt');
}
/* Biegemoment über dem Kraftstoff bei der jetzigen Ladung */
function drawBend(cv) {
  const L = loadOf(E), at = k => { const o = { fuel: [], load: E.load, pal: E.pal, palM: E.palM }; setFuel(o, k * 1000 / FUELMAX); return bendOf(o); }, hi = 28.6, A = axes(cv, 0, 28.6, 0, 1000, [0, 7, 14, 21, 28], [0, 250, 500, 750, 1000], 'fuel t', 'kNm'); A.line(at, A.t.text, 2.8); A.txt('main tanks', 6, 60, A.t.muted, 'center'); A.txt('auxiliary', 17.8, 60, A.t.muted, 'center'); A.txt('external', 24.6, 60, A.t.muted, 'center'); A.txt('load ' + f1(L / 1000) + ' t', 0.6, 950, A.t.muted); A.dot(fuelOf(E) / 1000, bendOf(E), f0(bendOf(E)) + ' kNm');
}
function drawCab(cv) {
  const A = axes(cv, 0, 33, 0, 30, [0, 10, 20, 30], [0, 10, 20, 30], 'flight altitude 1000 ft', 'cabin 1000 ft'), c = h => Math.max(0, altOfP(Math.min(101325, isaP(h * 1000 * FT) + 51700)) / FT / 1000); A.x.fillStyle = 'rgba(229,83,45,.10)'; A.x.fillRect(A.X(0), A.Y(30), A.X(33) - A.X(0), A.Y(10) - A.Y(30)); A.line(h => h, '#8c9cab', 2.2); A.line(c, A.t.text, 2.8); A.txt('no pressurisation', 19, 23, '#8c9cab', 'right'); A.txt('7.5 psi difference', 14, 6.2, A.t.text, 'right'); if (E.fly) A.dot(E.alt / FT / 1000, Math.max(0, altOfP(E.cabP) / FT / 1000), r100(Math.max(0, altOfP(E.cabP) / FT)) + ' ft', 1);
}
let chartT = 0;
const CHART = { mac: drawMac, power: drawPower, beta: drawBeta, vmca: drawVmca, lift: drawLift, stop: drawStop, bend: drawBend, cab: drawCab };
function drawCharts(force) { const now = performance.now(); if (!force && now - chartT < 120) return; chartT = now; document.querySelectorAll('.chart').forEach(c => { if (c.offsetParent === null) return; for (const k in CHART) if (c.classList.contains(k)) CHART[k](c); }); }

/* ---------- Instrumente: Hauptbrett für beide Piloten mit vier Spalten für die Triebwerke in der Mitte, Dachtafel des Flight Engineers ---------- */
let panelT = 0, panelKey = '';
const TX = x => (t, a, b, s, c, al) => { x.font = '600 ' + s + 'px "Barlow Condensed", Arial, sans-serif'; x.fillStyle = c || '#e8ecee'; x.textAlign = al || 'center'; x.fillText(t, a, b); };
/* Zeigerinstrument: Mitte, Radius, Wert, von, bis, Schritt der Zahlen, Titel */
function needle(x, t, X0, Y0, R, v, a, b, step, name, div, red) {
  const an = q => (135 + 270 * clamp((q - a) / (b - a), 0, 1)) * D2R; x.fillStyle = '#07090a'; x.beginPath(); x.arc(X0, Y0, R, 0, TAU); x.fill(); x.strokeStyle = '#59626a'; x.lineWidth = 3; x.stroke(); x.strokeStyle = '#dfe5e8'; x.lineWidth = 2; for (let q = a; q <= b + 1e-6; q += step) { const c = Math.cos(an(q)), s = Math.sin(an(q)); x.beginPath(); x.moveTo(X0 + c * R * 0.80, Y0 + s * R * 0.80); x.lineTo(X0 + c * R * 0.93, Y0 + s * R * 0.93); x.stroke(); if (R > 40) t(f0(q / (div || 1)), X0 + c * R * 0.60, Y0 + s * R * 0.60 + 5, Math.max(13, R * 0.25)); }
  if (red != null) { x.strokeStyle = '#e8412c'; x.lineWidth = 4; x.beginPath(); x.arc(X0, Y0, R * 0.92, an(red), an(b)); x.stroke(); } t(name, X0, Y0 + R * 0.84, Math.max(12, R * 0.26), '#aeb7bc'); const c = Math.cos(an(v)), s = Math.sin(an(v)); x.strokeStyle = '#f6f8f8'; x.lineWidth = Math.max(3, R * 0.07); x.beginPath(); x.moveTo(X0 - c * R * 0.15, Y0 - s * R * 0.15); x.lineTo(X0 + c * R * 0.76, Y0 + s * R * 0.76); x.stroke(); x.fillStyle = '#4a5055'; x.beginPath(); x.arc(X0, Y0, R * 0.12, 0, TAU); x.fill();
}
function horizon(x, X0, Y0, R) { x.save(); x.beginPath(); x.arc(X0, Y0, R, 0, TAU); x.clip(); x.translate(X0, Y0); x.rotate(-E.bank * D2R); const py = E.pit * R / 25; x.fillStyle = '#4b86bd'; x.fillRect(-300, -500 + py, 600, 500); x.fillStyle = '#6a4d31'; x.fillRect(-300, py, 600, 500); x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.moveTo(-300, py); x.lineTo(300, py); x.stroke(); x.lineWidth = 2; for (let p = -20; p <= 20; p += 5) if (p) { const w = p % 10 ? 12 : 26; x.beginPath(); x.moveTo(-w, py - p * R / 25); x.lineTo(w, py - p * R / 25); x.stroke(); } x.restore(); x.strokeStyle = '#ffb224'; x.lineWidth = 5; x.beginPath(); x.moveTo(X0 - 44, Y0); x.lineTo(X0 - 14, Y0); x.lineTo(X0, Y0 + 9); x.lineTo(X0 + 14, Y0); x.lineTo(X0 + 44, Y0); x.stroke(); x.strokeStyle = '#59626a'; x.lineWidth = 4; x.beginPath(); x.arc(X0, Y0, R, 0, TAU); x.stroke(); }
function compass(x, t, X0, Y0, R) { x.fillStyle = '#07090a'; x.beginPath(); x.arc(X0, Y0, R, 0, TAU); x.fill(); const hd = S.hdg || 0; for (let q = 0; q < 360; q += 10) { const r = (q - hd - 90) * D2R, c = Math.cos(r), s = Math.sin(r), l = q % 30 ? 0.88 : 0.82; x.strokeStyle = '#dfe5e8'; x.lineWidth = 2; x.beginPath(); x.moveTo(X0 + c * R * l, Y0 + s * R * l); x.lineTo(X0 + c * R * 0.95, Y0 + s * R * 0.95); x.stroke(); if (q % 30 === 0) t(q % 90 ? q / 10 : 'NESW'[q / 90], X0 + c * R * 0.68, Y0 + s * R * 0.68 + 6, 18); } x.strokeStyle = '#ffb224'; x.lineWidth = 4; x.beginPath(); x.moveTo(X0, Y0 - R * 0.48); x.lineTo(X0, Y0 + R * 0.4); x.moveTo(X0 - R * 0.3, Y0); x.lineTo(X0 + R * 0.3, Y0); x.stroke(); }
function lamp(x, t, a, b, w, h, s, on, col) { x.fillStyle = on && E.volts > 18 ? col : '#2b3136'; x.fillRect(a, b, w, h); t(s, a + w / 2, b + h / 2 + h * 0.24, h * 0.72, on && E.volts > 18 ? '#11150f' : '#7b858c'); }
function drawMain(x, W, H) {
  const t = TX(x); x.fillStyle = '#24282b'; x.fillRect(0, 0, W, H); x.strokeStyle = '#3a4248'; x.lineWidth = 3; [236, 770, 1278, 1812].forEach(a => { x.beginPath(); x.moveTo(a, 0); x.lineTo(a, H); x.stroke(); });
  /* je Pilot sechs Instrumente in der üblichen Ordnung: Fahrt, Horizont, Höhe, darunter Marschtriebwerk, Kompass, Variometer */
  [0, 1].forEach(s => { const o = s ? 1290 : 248; horizon(x, o + 256, 132, 100); compass(x, t, o + 256, 368, 102); needle(x, t, o + 78, 130, 74, E.cas, 0, 350, 50, 'KNOTS', 10, 318); needle(x, t, o + 434, 130, 74, mod(E.alt / FT, 10000), 0, 10000, 1000, 'ALT 100', 1000); needle(x, t, o + 78, 340, 74, E.bank, -60, 60, 20, 'TURN'); needle(x, t, o + 434, 340, 74, E.fly ? E.tas * Math.sin(E.gam * D2R) / FT * 60 : 0, -3000, 3000, 1000, 'V/S', 1000); x.fillStyle = '#050607'; x.fillRect(o + 386, 160, 96, 28); if (E.volts > 18) t(r100(E.alt / FT), o + 434, 183, 26, '#ffcf7a'); lamp(x, t, o + 28, 446, 100, 30, 'STALL', E.warn.stall, '#ffb224'); lamp(x, t, o + 384, 446, 100, 30, 'RAD ALT', E.fly && E.alt < 100, '#ffb224'); });
  [0, 1, 2, 3].forEach(i => { const e = E.e[i], X0 = 840 + i * 123; needle(x, t, X0, 64, 56, e.tq, -5000, 25000, 5000, 'TORQUE', 1000, AC.tqMax); needle(x, t, X0, 184, 56, e.rpm, 0, 120, 20, 'RPM %', 1, 106); needle(x, t, X0, 304, 56, e.tit, 0, 1200, 200, 'TIT', 100, 1083); needle(x, t, X0, 418, 50, e.ff, 0, 1200, 400, 'FUEL', 100); lamp(x, t, X0 - 42, 472, 84, 24, 'NTS', e.nts, '#ffb224'); });
  needle(x, t, 118, 110, 84, Math.max(0, altOfP(E.cabP) / FT), 0, 30000, 5000, 'CABIN', 1000, 10000); needle(x, t, 118, 310, 84, (E.cabP - isaP(E.alt)) / 6894.8, 0, 10, 2, 'DIFF psi', 1, 7.7); lamp(x, t, 30, 430, 176, 36, 'MASTER FIRE', false, '#e8412c');
  needle(x, t, 1930, 104, 84, E.flap * 100, 0, 100, 20, 'FLAP %'); [0, 1, 2].forEach(i => { x.fillStyle = E.gear > 0.999 && E.volts > 18 ? '#35d06a' : E.gear > 0.001 && E.volts > 18 ? '#d6362c' : '#30363b'; x.beginPath(); x.arc(1870 + i * 60, i === 1 ? 236 : 276, 20, 0, TAU); x.fill(); }); t('GEAR', 1930, 326, 26, '#aeb7bc'); [0, 1, 2].forEach(i => needle(x, t, 1872 + i * 60 - (i - 1) * 2, 392, 28, E.hyd[i], 0, 4000, 4000, '')); t('UTIL   BOOST   AUX', 1930, 448, 22, '#aeb7bc');
}
function drawEngineer(x, W, H) {
  const t = TX(x), on = E.volts > 18; x.fillStyle = '#262b2f'; x.fillRect(0, 0, W, H); x.scale(1, 0.87); const box = (a, b, w, h, n) => { x.strokeStyle = '#4a535a'; x.lineWidth = 3; x.strokeRect(a, b, w, h); t(n, a + 12, b + 28, 26, '#b9c3c9', 'left'); }, sw = (X0, Y0, v, n) => { x.fillStyle = '#0c0f11'; x.beginPath(); x.arc(X0, Y0, 15, 0, TAU); x.fill(); x.strokeStyle = '#c8d0d5'; x.lineWidth = 8; x.lineCap = 'round'; x.beginPath(); x.moveTo(X0, Y0); x.lineTo(X0, Y0 + (v ? -22 : 22)); x.stroke(); x.lineCap = 'butt'; if (n) t(n, X0, Y0 + 50, 20, '#aeb7bc'); };
  box(12, 12, 740, 300, 'ELECTRICAL'); [0, 1, 2, 3].forEach(i => { const g = E.gen[i] && E.e[i].rpm > 94, X0 = 90 + i * 128; needle(x, t, X0, 110, 52, g ? 45 : 0, 0, 100, 50, 'LOAD %'); lamp(x, t, X0 - 50, 176, 100, 28, 'GEN OUT', !g, '#ffb224'); sw(X0, 242, E.gen[i], 'GEN ' + (i + 1)); }); needle(x, t, 668, 110, 60, E.volts, 0, 40, 10, 'DC V'); sw(630, 242, E.bat, 'BAT'); sw(710, 242, E.apuGen, 'APU GEN');
  /* Kraftstofftafel: Tanks von vorn nach der Lage im Flügel, mit Füllstand */
  box(12, 330, 740, 560, 'FUEL MANAGEMENT'); const P = [[36, 400], [192, 400], [456, 400], [612, 400], [270, 560], [378, 560], [110, 560], [538, 560]], nm = ['1', '2', '3', '4', 'AUX L', 'AUX R', 'EXT L', 'EXT R']; x.strokeStyle = E.xfeed && on ? '#7dffb0' : '#6f7a81'; x.lineWidth = 8; x.beginPath(); x.moveTo(60, 730); x.lineTo(704, 730); x.stroke(); t('CROSSFEED', 382, 772, 24, '#aeb7bc'); P.forEach((r, i) => { const w = i < 4 ? 116 : 92, f = clamp(E.fuel[i] / TANKS[i], 0, 1); x.fillStyle = '#0b0f12'; x.fillRect(r[0], r[1], w, 120); x.fillStyle = '#3b8cf0'; x.fillRect(r[0], r[1] + 120 * (1 - f), w, 120 * f); x.strokeStyle = '#79858d'; x.lineWidth = 3; x.strokeRect(r[0], r[1], w, 120); if (on) { t(nm[i], r[0] + 8, r[1] + 28, 24, '#fff', 'left'); t(r100(E.fuel[i]), r[0] + w - 8, r[1] + 108, 30, '#fff', 'right'); } }); [90, 250, 514, 670].forEach((a, i) => sw(a, 810, E.xfeed, 'X FEED ' + (i + 1))); t('TOTAL ' + r100(fuelOf(E)) + ' kg', 382, 836, 30, on ? '#ffcf7a' : '#4a535a');
  box(772, 12, 752, 270, 'ENGINE START'); [0, 1, 2, 3].forEach(i => { const e = E.e[i], X0 = 870 + i * 130; needle(x, t, X0, 120, 56, e.oil, 0, 100, 50, 'OIL psi'); lamp(x, t, X0 - 50, 200, 100, 34, 'START', e.crank, '#35d06a'); }); needle(x, t, 1430, 120, 66, E.apu * 100, 0, 120, 40, 'APU %'); lamp(x, t, 1364, 200, 132, 34, 'APU ON', E.apu > 0.95, '#35d06a');
  box(772, 300, 752, 270, 'HYDRAULICS'); ['UTILITY', 'BOOSTER', 'AUXILIARY'].forEach((n, i) => { needle(x, t, 900 + i * 240, 420, 74, E.hyd[i], 0, 4000, 1000, 'psi', 1000); t(n, 900 + i * 240, 540, 28, ['#35d06a', '#8a96ff', '#ecd23a'][i]); });
  box(772, 588, 752, 302, 'BLEED AIR   ANTI-ICING   PRESSURE'); needle(x, t, 870, 720, 72, E.e.some(e => e.run) || E.apu > 0.95 ? 95 : 0, 0, 150, 50, 'BLEED psi'); [0, 1, 2].forEach(i => sw(1010 + i * 90, 700, E.sw.ice, ['WING', 'TAIL', 'ENG'][i])); needle(x, t, 1400, 720, 80, Math.max(0, altOfP(E.cabP) / FT), 0, 30000, 10000, 'CABIN', 1000, 10000); lamp(x, t, 960, 806, 270, 38, 'ANTI-ICING ON', E.sw.ice, '#ffb224'); lamp(x, t, 1290, 826, 220, 38, 'NO PRESSURE', E.fly && !E.press, '#e8412c');
}
function drawPanel(force) {
  const now = performance.now(); if (!force && now - panelT < 200) return; if (!(P_PAN.g.visible || P_FE.g.visible) || (!force && camera.position.distanceTo(controls.target) > 14)) return;
  const key = [E.cas, E.alt / 10, E.bank * 2, E.pit * 4, E.gam * 5, E.e.map(e => [e.tq / 60, e.rpm, e.tit / 5, e.ff / 8, e.oil / 4, e.nts, e.crank].map(Number).map(Math.round)), fuelOf(E) / 50, E.volts, E.hyd[0] / 50, E.hyd[1] / 50, E.hyd[2] / 50, E.gear * 20, E.flap * 40, E.apu * 30, E.cabP / 300, E.xfeed, E.sw.ice, E.press, E.gen.join(), E.warn.stall, (S.hdg || 0) * 2].map(v => typeof v === 'number' ? Math.round(v) : v).join(); if (!force && key === panelKey) return; panelKey = key; panelT = now;
  [drawMain, drawEngineer].forEach((f, i) => { const c = SCR.cv[i], x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); f(x, c.width, c.height); SCR.tex[i].needsUpdate = true; }); dirty = true;
}
