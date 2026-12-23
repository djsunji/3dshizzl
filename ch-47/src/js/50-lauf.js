/* CH-47F, Teil 50: Reiter Run. Triebwerke und Steuerung bedienen, Anzeigen, Meldungen, Anzeige im Bild, Diagramme, Bildschirme im Cockpit.
   Der Zustand E kommt aus dem Rechenkern (00-rechnen.js). */
const E = newState();
let dirty = true;                       // das Bild muss neu gezeichnet werden
const S = { skin: 1, cowl: 'on', cut: false, labels: true, flows: true, motion: 'real', phi: 0.3, hud: false, ovr: '', pause: false, sel: null, lesson: -1, lblIds: [], hTo: null };
const f0 = v => String(Math.round(v)), f1 = v => v.toFixed(1);
const NOTES = {
  st1: 'Battery on: 24 volts. Beacon on, thrust lever fully down.',
  st2: 'APU start: hydraulic pressure from the accumulator spins the small turbine up.',
  st3: 'The APU supplies current and 207 bar in the utility system. The engine starters need this pressure.',
  st4: 'Engine 1 to GND: the hydraulic starter turns the compressor.',
  st5: 'Light-up: ignition and fuel are on. Watch PTIT.',
  st6: 'The starter has cut out, engine 1 runs by itself. Its power turbine begins to turn both rotors.',
  st7: 'Engine 2 follows in the same way.',
  st8: 'Both engine controls to FLT: the rotors accelerate to 100 %.',
  st9: 'NR 100 %. The generators on the aft transmission take over, the APU is switched off. Ready for take-off.',
  sd1: 'Lever down, both engines to GND so that the turbines cool evenly. The APU takes over the supply.',
  sd2: 'Both engines to STOP: the fuel is closed. The rotors run down.',
  sd3: 'Below 40 % NR. Slow blades can flap far down in gusty wind: nobody walks under the discs now.',
  sd4: 'The rotors stand still on their droop stops. APU and battery off.',
  oe1: 'Cruise at 80 kt with both engines.',
  oe2: 'Engine 1 has failed. Its freewheel releases at once, NR dips and engine 2 speeds up.',
  oe3: 'NR is back at 100 %. Engine 2 drives both rotors: watch torque and PTIT.',
  oe4: 'Around 80 kt the power required is lowest. Level flight is possible with one engine.',
  au1: 'Cruise at 80 kt with both engines.',
  au2: 'Both engines have failed. NR falls quickly while the pitch is still high.',
  au3: 'Lever down. The air now flows upward through both rotors and NR recovers.',
  au4: 'Steady autorotation: about 100 % NR. The lever holds the rotor speed, the stick the airspeed.',
  au5: 'Flare: the nose goes up, speed and rate of descent decrease, the rotors pick up energy.',
  au6: 'Touchdown on the aft wheels: the last rotor energy was used for a soft landing.',
  fw1: 'Both engines drive the rotors: both freewheels are engaged.',
  fw2: 'Engine 1 is off. Its N2 falls below the rotor speed and its freewheel releases.',
  fw3: 'The inner ring slows down while the green drum keeps turning. Engine 2 carries the whole load.',
  fi1: 'Both engines run normally.',
  fi2: 'Fire light 1. Fly first, then confirm which engine it is.',
  fi3: 'Engine 1 to STOP, fire handle pulled: the fuel valve is closed.',
  fi4: 'Bottle 1 discharged into nacelle 1.',
  fi5: 'The fire light is out. In flight: land as soon as possible.',
  lc1: 'Hover: the LCT is retracted. The rotor shafts are tilted forward, so the nose stands a little high.',
  lc2: 'Above 60 kt the LCT begins to tilt both discs forward.',
  lc3: 'The discs lean forward, the fuselage follows only a little.',
  lc4: '140 kt: the LCT is almost fully extended and the fuselage is nearly level.',
  l0: 'LCT retracted by hand. The fuselage must hang nose-down to keep the speed.', la: 'LCT automatic: it follows the airspeed again.', lm: v => 'LCT by hand, now towards ' + Math.round(v * 100) + ' %.',
  h1: 'Lift-off. Compare the torque close to the ground and higher up.', h5: 'Higher: the ground effect fades and the torque rises.', h0: 'Landing: lever down slowly.',
  af0: 'AFCS off: small disturbances are no longer corrected. The helicopter drifts in yaw and roll.', af1: 'AFCS on: it damps the movements and holds the heading.',
  xf1: 'Cross-feed open: both engines draw from the fuller side.', xf0: 'Cross-feed closed: each engine draws from its own side.', xl: 'Both main tanks are level. The cross-feed can be closed again.',
  tp1: 'Transfer pumps on: the auxiliary tanks fill up the main tanks.', tp0: 'Transfer pumps off: the fuel in the auxiliary tanks stays there and cannot be used.', un: 'The left side holds much less fuel than the right side.',
  hy0: v => 'System ' + v + ' off: one half of every rotor actuator is without pressure. The other half still moves the swashplates.', hy1: 'Both flight systems have pressure.',
  ge0: v => 'Generator ' + v + ' off: the other one supplies everything.', geb: 'Both generators off: no AC. The battery feeds the most important DC loads and discharges.', ge1: 'Both generators on. The battery is charged.',
  ap1: 'The APU starts. After a few seconds its generator can supply the AC system.', ap0: 'APU off.',
  cg1: 'Load forward: the forward rotor carries more, its pitch is higher.', cg0: 'Load in the middle: both rotors carry the same.', cg2: 'Load aft: the aft rotor carries more, its pitch is higher.',
  ld1: 'Centre hook: the load can swing and turn.', ld2: 'Forward and aft hook: the load is held in line.', ld0: 'Released: the container stands on the ground.', ldw: 'The load is set down first, then released.', ldu: 'The slings become tight. The torque rises with the mass of the load.',
  ia: v => ['Hover: the tip speed is the same all round.', 'At ' + v + ' kt an advancing tip meets ' + Math.round(bladeSpeed(ROT.R, 90, v)) + ' m/s, a retreating tip ' + Math.round(bladeSpeed(ROT.R, 270, v)) + ' m/s.'][v ? 1 : 0]
};
function noteText() { const n = E.note; if (!n) return ''; const t = NOTES[n.k]; return typeof t === 'function' ? t(n.v) : (t || ''); }

/* ---------- Betriebszustand einstellen ---------- */
function setRun(r, ias) {
  if (r == null) return;
  E.seq = null; S.hTo = null; S.drop = false; E.holdNr = false; E.flare = 0; E.trimFly = false; E.accTo = null; E.note = null; E.noteN++;
  Object.assign(E, { cycX: 0, cycY: 0, ped: 0, afcs: true, xf: false, auxOn: true, hydOn: [true, true], apu: false, gen: [true, true], fuelX: 20, lctAuto: true, steer: 0, mass: MASS, cg: 0, load: 0, lifted: 0, left: false, ly: 0, lyR: 0, lsw: 0, tank: fullTanks() });
  E.doorTo = { d: 0, r: 0 }; ['nav', 'strobe', 'land'].forEach(k => { E.sw[k] = false; });
  if (r === 'off') { coldState(E); return; }
  if (r === 'cruise') { flyDemo(E, ias == null ? 80 : ias); E.agl = 1300; return; }
  if (E.fly || E.h > 0 || E.yaw) coldState(E);
  warmFlight(E); E.coll = 0; E.h = 0; E.ias = 0; E.lct = E.lctTo = 0; E.charge = 0.9; E.volts = 28; E.ac = 115; E.hyd = [207, 207, 207];
  if (r === 'idle') { E.nr = IDLE_NR; E.e.forEach(g => { g.sw = 'IDLE'; g.n1 = 60; g.n2 = IDLE_NR; g.tot = 500; }); }
}
/* hält im Schwebeflug die gewünschte Höhe über dem Platz (das macht sonst der Pilot mit dem Hebel) */
function holdHeight(dt) {
  if (S.hTo == null || E.fly || E.seq) return;
  if (S.hTo <= 0 && E.h <= 0) { E.coll = Math.max(0, E.coll - dt * 0.4); return; }
  const w = collFor(Math.pow(groundEff(E.h), 0.45), Math.max(E.nr, 80), gross(E)), v = clamp((S.hTo - E.h) * 0.8, -0.7, 1.0);
  E.coll += (clamp(w + (v - E.vs) * 0.12, 0, 0.9) - E.coll) * Math.min(1, dt * 2.2);
}

/* ---------- Befehle für Knöpfe in Lektionen ---------- */
const ready = () => { if (E.fly || E.nr < 90 || !E.e[0].run || !E.e[1].run) setRun('flight'); };
const cruiseAt = a => { E.accTo = null; if (E.seq || !E.fly || E.flare || E.holdNr) setRun('cruise', a); E.ias = a; };
const ACT = {
  preset(a) { runPreset(a); }, motion(a) { S.motion = a; S.pause = false; syncView(); }, view(a) { goView(a); }, tab(a) { Rahmen.show(a); }, again() { const l = LESSONS[S.lesson]; if (l && l.set) applySet(l.set); },
  seq(a) { if (a === 'flight' || a === 'cruise') return ACT.run(a); S.hTo = null; if (a === 'free' || a === 'fire') ready(); runSeq(E, a); }, run(a) { const v = E.ias; setRun(a, v > 30 ? v : 80); },
  doors(a) { E.doorTo = { d: +a, r: +a }; E.handR = true; }, ramp(a) { E.doorTo.r = +a; E.handR = true; }, steer(a) { E.steer = +a; }, pal(a) { byId.pallets.on = a === '1'; applyVis(); },
  skin(a) { S.skin = +a; if (+a < 0.5 && S.cowl === 'on') S.cowl = 'glass'; if (+a > 0.9) S.cowl = 'on'; applyVis(); syncView(); }, cut(a) { S.cut = a === '1'; applyVis(); syncView(); },
  part(id, v) { byId[id].on = v === '1'; applyVis(); }, ghost(id, v) { byId[id].ghost = v === '1'; applyVis(); }, ovr(a) { S.ovr = a; syncView(); },
  coll(a) { S.hTo = null; collTo = +a; }, cyc(a, b) { cycTo = [+a, +b]; pedTo = 0; }, ped(a) { pedTo = +a; cycTo = [0, 0]; }, centre() { cycTo = [0, 0]; pedTo = 0; if (S.hTo == null && !E.fly && E.h <= 0) collTo = 0; }, phi(a) { S.motion = 'hand'; S.phi += +a * D2R; syncView(); },
  ias(a) { cruiseAt(+a); if (S.hud !== 'lct') say(E, 'ia', +a); }, curve(a) { cruiseAt(+a); }, mass(a) { E.mass = +a; },
  height(a) { if (E.fly) setRun('flight'); if (E.nr < 90) ready(); const v = +a; if (v <= 0) { E.load = 0; E.left = false; S.drop = false; } say(E, E.load && v > 7 ? 'ldu' : E.load ? 'ld' + E.load : v <= 0 ? 'h0' : v > 3 ? 'h5' : 'h1'); S.hTo = v; collTo = null; },
  load(a) { const v = +a; if (E.fly || E.nr < 90) setRun('flight'); if (!v) { if (!E.load) return; if (E.lifted > 0.02) { S.hTo = 6; S.drop = true; say(E, 'ldw'); } else { E.load = 0; E.left = true; say(E, 'ld0'); } return; }
    if (E.h < 5.5) { E.h = 6; E.vs = 0; E.coll = collFor(1, 100, E.mass); } if (S.hTo == null || S.hTo < 6) S.hTo = 6; S.drop = false; E.left = false; if (E.load !== v && E.lifted > 0.5) { E.lsw = v === 1 ? 0.10 : E.lsw; } E.load = v; say(E, 'ld' + v); },
  lct(a) { E.lctAuto = a === 'auto'; if (!E.lctAuto) { E.lctTo = +a; say(E, +a ? 'lm' : 'l0', +a); } else say(E, 'la'); }, cg(a) { cgTo = +a; say(E, +a > 0.05 ? 'cg1' : +a < -0.05 ? 'cg2' : 'cg0'); },
  afcs(a) { E.afcs = a === '1'; if (E.afcs) { pedTo = 0; E.hdg = E.yaw; } say(E, a === '1' ? 'af1' : 'af0'); },
  xf(a) { E.xf = a === '1'; E.fuelX = E.xf ? 150 : 20; say(E, a === '1' ? 'xf1' : 'xf0'); }, aux(a) { E.auxOn = a === '1'; say(E, a === '1' ? 'tp1' : 'tp0'); }, uneven() { E.tank = [[60, 420, 60], [300, 800, 300]]; E.xf = false; E.fuelX = 20; say(E, 'un'); },
  hyd(i, v) { E.hydOn = [true, true]; E.hydOn[+i - 1] = v === '1'; say(E, v === '1' ? 'hy1' : 'hy0', i); },
  apu(a) { E.apu = a === '1'; if (E.apu) E.bat = true; say(E, a === '1' ? 'ap1' : 'ap0'); },
  gen(i, v) { if (i === '0') E.gen = [v === '1', v === '1']; else { E.gen = [true, true]; E.gen[+i - 1] = v === '1'; } say(E, v === '1' ? 'ge1' : i === '0' ? 'geb' : 'ge0', i); },
  lights(a) { ['nav', 'strobe', 'land'].forEach(k => { E.sw[k] = a === '1'; }); }
};
let collTo = null, cycTo = null, pedTo = null, cgTo = null;                                                        // Steuerwege laufen weich an ihr Ziel
function moveSticks(dt) {
  const k = Math.min(1, dt * 3.2);
  if (collTo != null) { E.coll += (collTo - E.coll) * k; if (Math.abs(collTo - E.coll) < 0.003) { E.coll = collTo; collTo = null; } }
  if (cycTo) { E.cycX += (cycTo[0] - E.cycX) * k; E.cycY += (cycTo[1] - E.cycY) * k; if (Math.abs(cycTo[0] - E.cycX) + Math.abs(cycTo[1] - E.cycY) < 0.004) { E.cycX = cycTo[0]; E.cycY = cycTo[1]; cycTo = null; } }
  if (pedTo != null) { E.ped += (pedTo - E.ped) * k; if (Math.abs(pedTo - E.ped) < 0.004) { E.ped = pedTo; pedTo = null; } }
  if (cgTo != null) { E.cg += clamp(cgTo - E.cg, -dt * 0.7, dt * 0.7); if (E.cg === cgTo) cgTo = null; }
  if (S.drop && E.lifted < 0.02) { S.drop = false; E.load = 0; E.left = true; E.ly0 = E.ly; say(E, 'ld0'); }
  if (E.xf && E.fuelX > 20 && Math.abs(E.tank[0][1] - E.tank[1][1]) < 6) { E.fuelX = 20; say(E, 'xl'); }
}
function act(cmd) { const q = cmd.split(':'); if (ACT[q[0]]) ACT[q[0]](q[1], q[2]); else console.warn('Befehl fehlt', cmd); dirty = true; syncRun(true); drawCharts(true); }

/* ---------- Anzeigen im Reiter Run: [Schlüssel, Name, Einheit, von, bis, grüner Bereich, rote Marke, Wert, Text, warm] ---------- */
const eng = (i, k) => () => E.e[i][k];
const sideFuel = i => () => E.tank[i][0] + E.tank[i][1] + E.tank[i][2];
const GAUGES = [
  ['nr', 'Rotor NR', '%', 0, 115, [97, 101], 108, () => E.nr, f0], ['ias', 'Speed', 'kt', 0, 200, null, 170, () => E.ias, f0], ['hgt', 'Height', 'ft', 0, 1700, null, null, () => E.fly ? E.agl : E.h * 3.281, v => f0(v)],
  ['a1', 'N1 1', '%', 0, 115, null, 110, eng(0, 'n1'), f0], ['a2', 'PTIT 1', '°C', 0, 1000, null, 900, eng(0, 'tot'), v => f0(v / 5) * 5, 1], ['a3', 'TRQ 1', '%', 0, 140, null, 123, eng(0, 'tq'), f0],
  ['b1', 'N1 2', '%', 0, 115, null, 110, eng(1, 'n1'), f0], ['b2', 'PTIT 2', '°C', 0, 1000, null, 900, eng(1, 'tot'), v => f0(v / 5) * 5, 1], ['b3', 'TRQ 2', '%', 0, 140, null, 123, eng(1, 'tq'), f0]
];
const GAUGES2 = [
  ['ac', 'AC', 'V', 0, 130, [110, 120], null, () => E.ac, f0], ['volts', 'DC', 'V', 0, 32, [26, 29], null, () => E.volts, f1], ['lct', 'LCT', '%', 0, 100, null, null, () => E.lct * 100, f0],
  ['h1', 'Hyd 1', 'bar', 0, 240, [195, 225], null, () => E.hyd[0], f0], ['h2', 'Hyd 2', 'bar', 0, 240, [195, 225], null, () => E.hyd[1], f0], ['h3', 'Utility', 'bar', 0, 240, [195, 225], null, () => E.hyd[2], f0],
  ['fs1', 'Fuel left', 'kg', 0, 1565, null, null, sideFuel(0), f0], ['fs2', 'Fuel right', 'kg', 0, 1565, null, null, sideFuel(1), f0], ['apu', 'APU', '%', 0, 110, null, null, () => E.apuN, f0]
];
const wp = (k, i) => !!(E.warn[k] && E.warn[k][i]);
const CHIPS = [['st1', 'Starter 1', 0, () => E.e[0].starter], ['st2', 'Starter 2', 0, () => E.e[1].starter], ['fw1', 'Freewheel 1 engaged', 0, () => E.e[0].drive], ['fw2', 'Freewheel 2 engaged', 0, () => E.e[1].drive], ['apu', 'APU ON', 0, () => E.apuN > 95], ['xf', 'CROSS-FEED OPEN', 0, () => E.xf], ['lnr', 'LOW ROTOR RPM', 1, () => E.warn.lowNr], ['hnr', 'HIGH ROTOR RPM', 1, () => E.warn.highNr], ['ovt', 'TORQUE LIMIT', 1, () => E.warn.over], ['e1', 'ENG 1 FAIL', 1, () => wp('eng', 0) && !E.e[0].fire], ['e2', 'ENG 2 FAIL', 1, () => wp('eng', 1)], ['fi', 'FIRE 1', 1, () => E.e[0].fire], ['fl', 'FUEL LOW', 1, () => wp('fuel', 0) || wp('fuel', 1)], ['hy', 'HYD PRESS LOW', 1, () => wp('hyd', 0) || wp('hyd', 1)], ['ge', 'GEN OFF', 1, () => wp('gen', 0) || wp('gen', 1)], ['lc', 'LCT MANUAL', 1, () => E.warn.lct]];
const SWS = [
  ['Battery', () => E.bat, v => { E.bat = v; }], ['APU', () => E.apu, v => { E.apu = v; if (v) E.bat = true; }], ['Generator 1', () => E.gen[0], v => { E.gen[0] = v; }], ['Generator 2', () => E.gen[1], v => { E.gen[1] = v; }],
  ['Flight hydraulics 1', () => E.hydOn[0], v => { E.hydOn[0] = v; }], ['Flight hydraulics 2', () => E.hydOn[1], v => { E.hydOn[1] = v; }], ['LCT automatic', () => E.lctAuto, v => { E.lctAuto = v; if (!v) E.lctTo = E.lct; }],
  ['Cross-feed', () => E.xf, v => { E.xf = v; }], ['Auxiliary tank pumps', () => E.auxOn, v => { E.auxOn = v; }], ['Position lights', () => E.sw.nav, v => { E.sw.nav = v; }],
  ['Anti-collision lights', () => E.sw.beacon, v => { E.sw.beacon = v; }], ['Searchlights', () => E.sw.land, v => { E.sw.land = v; }],
  ['Cabin door', () => !!E.doorTo.d, v => { E.doorTo.d = +v; }], ['Cargo ramp', () => !!E.doorTo.r, v => { E.doorTo.r = +v; E.handR = true; }]
];
const gEl = [], cEl = [], swEl = [];
const running = () => E.e[0].run || E.e[1].run || E.e[0].starter || (E.seq && E.seq.n === 'start');
function buildRun() {
  const mk = (host, list) => list.forEach(g => {
    const d = document.createElement('div'), span = g[4] - g[3]; d.className = 'gz' + (g[9] ? ' hotg' : '');
    d.innerHTML = '<span class="gl">' + g[1] + '<small>' + g[2] + '</small></span><b class="gv">0</b><div class="gb">' + (g[5] ? '<s style="left:' + ((g[5][0] - g[3]) / span * 100) + '%;width:' + ((g[5][1] - g[5][0]) / span * 100) + '%"></s>' : '') + '<i></i>' + (g[6] ? '<u style="left:' + ((g[6] - g[3]) / span * 100) + '%"></u>' : '') + '</div>';
    host.appendChild(d); gEl.push({ d: d, v: d.querySelector('.gv'), i: d.querySelector('i'), g: g });
  });
  mk($('gauges'), GAUGES); mk($('gauges2'), GAUGES2);
  CHIPS.forEach(c => { const s = document.createElement('span'); s.textContent = c[1]; $('chips').appendChild(s); cEl.push(s); });
  SWS.forEach(w => { const l = document.createElement('label'); l.className = 'opt'; l.innerHTML = '<span><b>' + w[0] + '</b></span><input type="checkbox" class="ar-sw">'; const i = l.querySelector('input'); i.addEventListener('change', () => { E.seq = null; w[2](i.checked); dirty = true; syncRun(true); }); $('sws').appendChild(l); swEl.push(i); });
  const seg = (id, key, fn) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; fn(b.dataset[key]); dirty = true; syncRun(true); });
  [0, 1].forEach(i => seg('sw' + (i + 1), 'k', v => { E.seq = null; const g = E.e[i]; if (g.fail || g.bottle) Object.assign(g, newEng(), { n2: g.n2 }); g.sw = v; if (v !== 'OFF') { E.bat = true; if (!g.run && !E.e[1 - i].run) E.apu = true; } }));
  seg('motSeg', 'm', v => { S.motion = v; S.pause = false; });
  const rng = (id, fn) => $(id).addEventListener('input', e => { fn(+e.target.value); dirty = true; syncRun(true); });
  rng('coll', v => { S.hTo = null; collTo = null; E.seq = null; E.trimFly = false; E.coll = v / 100; }); rng('cycx', v => { cycTo = null; E.cycX = v / 100; }); rng('cycy', v => { cycTo = null; E.cycY = v / 100; }); rng('ped', v => { pedTo = null; E.ped = v / 100; }); rng('phi', v => { if (S.motion === 'hand') S.phi = v * D2R; });
  rng('cg', v => { cgTo = null; E.cg = v / 100; }); seg('massSeg', 'k', v => act('mass:' + v)); seg('loadSeg', 'k', v => act('load:' + v));
  $('liftBtn').addEventListener('click', () => { if (!E.load) act('load:1'); act(S.hTo > 7 ? 'height:6' : 'height:10'); });
  $('afcs').addEventListener('change', e => { act('afcs:' + (e.target.checked ? 1 : 0)); });
  $('startBtn').addEventListener('click', () => { S.hTo = null; if (running()) { if (E.fly) setRun('flight'); runSeq(E, 'stop'); } else runSeq(E, 'start'); dirty = true; syncRun(true); });
  $('hovBtn').addEventListener('click', () => act(E.h > 0.1 && S.hTo > 0 ? 'height:0' : 'height:2')); $('oeiBtn').addEventListener('click', () => act('seq:oei')); $('autoBtn').addEventListener('click', () => act('seq:auto'));
}
const pct = (el, f) => { el.style.width = clamp(f, 0, 1) * 100 + '%'; };
const setSeg = (id, key, val) => $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset[key] === String(val) ? 'true' : 'false'));
const setRange = (id, v) => { const el = $(id); if (document.activeElement !== el && +el.value !== v) el.value = v; };
/* Anzeige im Bild: Zeilen [Name, Wert, Wert 2, Farbe] je nach Lektion */
function hudRows() {
  const e = E.e, two = (n, k, f) => [n, f(e[0][k]), f(e[1][k])], h = E.fly ? f0(E.agl / 10) * 10 : f0(E.h * 3.281);
  if (S.hud === 'eng') return [['Engine', '1', '2'], two('N1 %', 'n1', f0), two('PTIT °C', 'tot', v => f0(v / 5) * 5), two('Torque %', 'tq', f0), two('N2 %', 'n2', f0)];
  if (S.hud === 'fuel') return [['Side', 'left', 'right'], ['Main tank kg', f0(E.tank[0][1]), f0(E.tank[1][1])], ['Aux tanks kg', f0(E.tank[0][0] + E.tank[0][2]), f0(E.tank[1][0] + E.tank[1][2])], two('Flow kg/h', 'ff', f0), ['Cross-feed', E.xf ? 'open' : 'closed', null]];
  if (S.hud === 'hyd') return [['Flight system', '1', '2'], ['Pressure bar', f0(E.hyd[0]), f0(E.hyd[1])], ['Utility bar', f0(E.hyd[2]), null]];
  if (S.hud === 'elec') { const g = E.genOn || []; return [['AC V', f0(E.ac), null], ['DC V', f1(E.volts), null], ['Battery A', (E.amps > 0.5 ? '+' : '') + f0(E.amps), null], ['Generators', g[0] ? 'on' : 'off', g[1] ? 'on' : 'off'], ['APU gen', g[2] ? 'on' : 'off', null]]; }
  if (S.hud === 'lct') return [['Speed kt', f0(E.ias), null], ['LCT %', f0(E.lct * 100), null], ['Fuselage', Math.abs(S.pit / D2R) < 0.5 ? 'level' : f0(Math.abs(S.pit / D2R)) + '° nose ' + (S.pit > 0 ? 'up' : 'down'), null], ['Mode', E.lctAuto ? 'auto' : 'manual', null]];
  if (S.hud === 'ctl') { const m = mix(E), t = l => Math.abs(l) < 0.05 ? '0' : f0(Math.abs(l) * 6) + '° ' + (l > 0 ? 'R' : 'L'), w = gross(E) / 1000 * E.lift, q = share(E); return [['Rotor', 'fwd', 'aft'], ['Pitch °', f1(pitchDeg(m.cf)), f1(pitchDeg(m.ca))], ['Lift t', f1(w * q), f1(w * (1 - q))], ['Disc tilt', t(m.lf), t(m.la)]]; }
  if (S.hud === 'load') return [['Hook load kg', f0(E.lifted * E.loadM / 100) * 100, null], ['Mass kg', f0(gross(E) / 100) * 100, null], two('Torque %', 'tq', f0), ['Height ft', h, null]];
  const r = [two('Torque %', 'tq', f0), ['Power kW', f0(e[0].p + e[1].p), null]]; if (E.fly) r.push(['Speed kt', f0(E.ias), null], ['Height ft', h, null]); else r.push(['Height ft', h, null]); if (E.fly && E.vs < -1) r.push(['Sink ft/min', f0(-E.vs * 196.85 / 50) * 50, null]); return r;
}
let runT = 0, lastNote = -1, hudKey = '';
/* Anzeigen und Bedienelemente an den Zustand angleichen (höchstens zehnmal je Sekunde) */
function syncRun(force) {
  const now = performance.now(); if (!force && now - runT < 100) return; runT = now;
  gEl.forEach(q => { const g = q.g, v = g[7](); q.v.textContent = g[8](v); pct(q.i, (v - g[3]) / (g[4] - g[3])); q.d.classList.toggle('warn', g[0] === 'nr' && !!(E.warn.lowNr || E.warn.highNr)); });
  CHIPS.forEach((c, i) => { const on = !!c[3](); cEl[i].className = on ? (c[2] ? 'on w' : 'on') : ''; cEl[i].hidden = !!c[2] && !on; });
  const ph = $('phase'), st = E.e.some(g => g.starter), rn = E.e.some(g => g.run); ph.textContent = st ? 'Starting' : rn ? (E.fly || E.h > 0.05 ? 'Flying' : 'Running') : E.fly ? 'Autorotation' : E.nr > 1 ? 'Running down' : 'Off'; ph.className = 'pill' + (st ? ' start' : rn ? ' run' : E.fly ? ' bad' : '');
  $('startBtn').textContent = running() ? 'Shut down' : 'Start engines'; $('liftBtn').textContent = E.load && S.hTo > 7 ? 'Set it down' : 'Lift the load'; $('hovBtn').textContent = E.h > 0.1 && S.hTo > 0 ? 'Land' : 'Hover';
  if (E.noteN !== lastNote) { lastNote = E.noteN; const t = noteText(); document.querySelectorAll('#runNote,[data-note]').forEach(n => { n.textContent = t; }); }
  [0, 1].forEach(i => setSeg('sw' + (i + 1), 'k', E.e[i].sw)); setSeg('motSeg', 'm', S.motion);
  setRange('coll', Math.round(E.coll * 100)); setRange('cycx', Math.round(E.cycX * 100)); setRange('cycy', Math.round(E.cycY * 100)); setRange('ped', Math.round(E.ped * 100)); setRange('cg', Math.round(E.cg * 100)); setSeg('massSeg', 'k', E.mass); setSeg('loadSeg', 'k', E.load);
  const dir = (v, a, b) => Math.abs(v) < 0.02 ? 'centred' : Math.round(Math.abs(v) * 100) + ' % ' + (v > 0 ? a : b);
  $('collOut').textContent = E.coll < 0.01 ? 'down' : Math.round(E.coll * 100) + ' %'; $('cycxOut').textContent = dir(E.cycX, 'forward', 'back'); $('cycyOut').textContent = dir(E.cycY, 'right', 'left'); $('pedOut').textContent = dir(E.ped, 'right', 'left'); $('cgOut').textContent = Math.abs(E.cg) < 0.03 ? 'middle' : E.cg > 0 ? 'forward' : 'aft';
  $('afcs').checked = E.afcs; SWS.forEach((w, i) => { swEl[i].checked = w[1](); });
  const cr = $('phi'), deg = Math.round(mod(S.phi, TAU) / D2R); cr.disabled = S.motion !== 'hand'; if (document.activeElement !== cr) cr.value = deg; $('phiOut').textContent = deg + '°';
  const hud = $('hud'); hud.hidden = !S.hud;
  if (S.hud) {
    const w = []; if (E.e[0].fire) w.push('FIRE 1'); else if (E.warn.eng && E.warn.eng[0]) w.push(E.warn.eng[1] ? 'Both engines failed' : 'Engine 1 failed'); if (E.warn.lowNr) w.push('Low rotor RPM'); if (E.warn.over) w.push('Transmission limit'); if (S.hud === 'fuel' && E.warn.fuel && (E.warn.fuel[0] || E.warn.fuel[1])) w.push('Fuel low'); if (S.hud === 'hyd' && E.warn.hyd && E.warn.hyd.some(Boolean)) w.push('Hydraulic pressure low'); if (S.hud === 'elec' && E.amps < -1) w.push('Battery discharging');
    const html = '<h4><b>NR ' + f0(E.nr) + ' %</b></h4>' + hudRows().map(r => '<div class="hr"><span>' + r[0] + '</span><b' + (r[2] == null ? ' class="w2"' : '') + '>' + r[1] + '</b>' + (r[2] == null ? '' : '<b>' + r[2] + '</b>') + '</div>').join('') + '<p>' + w.join(' · ') + '</p>';
    if (html !== hudKey) { hud.innerHTML = html; hudKey = html; }
  }
}

/* ---------- Diagramme in den Lektionen ---------- */
function theme() { const s = getComputedStyle(document.documentElement), g = (n, d) => (s.getPropertyValue(n) || '').trim() || d; return { text: g('--ar-text', '#14213d'), muted: g('--ar-muted', '#5c6b8a'), border: g('--ar-border', '#d7dfec'), prim: g('--ar-primary', '#2456d6') }; }
function drawPower(cv) {
  const x = cv.getContext('2d'), W = cv.width, H = cv.height, k = W / 320, t = theme(), L = 38 * k, R = 10 * k, Tp = 14 * k, B = 32 * k, X = v => L + v / 170 * (W - L - R), Y = p => H - B - p / 6200 * (H - B - Tp);
  x.clearRect(0, 0, W, H); x.font = (10.5 * k) + 'px Inter, system-ui, sans-serif'; x.textBaseline = 'alphabetic'; x.lineWidth = k; x.strokeStyle = t.border; x.fillStyle = t.muted;
  [0, 1500, 3000, 4500, 6000].forEach(p => { x.beginPath(); x.moveTo(L, Y(p)); x.lineTo(W - R, Y(p)); x.stroke(); x.textAlign = 'right'; x.fillText(p, L - 5 * k, Y(p) + 3.5 * k); }); x.textAlign = 'center'; [0, 50, 100, 150].forEach(v => x.fillText(v + (v === 150 ? ' kt' : ''), X(v), H - B + 15 * k));
  const line = (fn, col, w) => { x.strokeStyle = col; x.lineWidth = w * k; x.beginPath(); for (let v = 0; v <= 168; v += 3) { const y = Y(fn(powerCurve(v, E.mass))); if (v) x.lineTo(X(v), y); else x.moveTo(X(v), y); } x.stroke(); };
  [[PW.xTop, 'transmission limit, both engines'], [PW.xOne, 'one engine']].forEach(q => { x.setLineDash([4 * k, 3 * k]); x.strokeStyle = '#d6362c'; x.beginPath(); x.moveTo(L, Y(q[0])); x.lineTo(W - R, Y(q[0])); x.stroke(); x.setLineDash([]); x.fillStyle = '#d6362c'; x.textAlign = 'right'; x.fillText(q[1], W - R, Y(q[0]) - 4 * k); });
  line(p => p.ind, '#3aa0f0', 1.8); line(p => p.prof, '#8c9cab', 1.8); line(p => p.par, '#f5a623', 1.8); line(p => p.sum, t.text, 2.8);
  let m = 0, mv = 1e9; for (let v = 20; v < 150; v++) { const p = powerCurve(v, E.mass).sum; if (p < mv) { mv = p; m = v; } }
  x.fillStyle = t.muted; x.textAlign = 'center'; x.fillText('minimum power', X(m), Y(mv) + 15 * k);
  const v = E.fly ? E.ias : 0, p = powerCurve(v, E.mass).sum; x.strokeStyle = t.prim; x.lineWidth = 1.6 * k; x.beginPath(); x.moveTo(X(v), Y(0)); x.lineTo(X(v), Y(p)); x.stroke(); x.fillStyle = t.prim; x.beginPath(); x.arc(X(v), Y(p), 4.6 * k, 0, TAU); x.fill();
  x.font = '600 ' + (11 * k) + 'px Inter, system-ui, sans-serif'; x.textAlign = v > 110 ? 'right' : 'left'; x.fillText(Math.round(p / 10) * 10 + ' kW', X(v) + (v > 110 ? -8 : 8) * k, Y(p) - 7 * k);
  x.font = (10.5 * k) + 'px Inter, system-ui, sans-serif'; x.textAlign = 'left'; [['total', t.text], ['induced', '#3aa0f0'], ['profile', '#8c9cab'], ['parasite', '#f5a623']].forEach((q, i) => { x.fillStyle = q[1]; x.fillText(q[0], L + i * 68 * k, H - 5 * k); });
}
/* Geschwindigkeit senkrecht zum Blatt über der vorderen Rotorscheibe, von oben gesehen, Flugrichtung nach oben */
function drawDisc(cv) {
  const x = cv.getContext('2d'), W = cv.width, H = cv.height, k = W / 320, t = theme(), cx = W / 2, cy = H / 2 + 6 * k, R = 88 * k, kt = E.fly ? E.ias : 0, V0 = kt * 0.5144, n = 64;
  x.clearRect(0, 0, W, H);
  const mix = v => { const f = clamp((v - 0) / 290, 0, 1); return v < 0 ? '#8d2fbf' : 'hsl(' + (28 + 180 * f) + ',78%,' + (54 - 8 * Math.abs(f - 0.5)) + '%)'; };
  for (let i = 0; i < n; i++) for (let j = 0; j < 12; j++) { const a0 = i / n * TAU, a1 = (i + 1.04) / n * TAU, r0 = j / 12, r1 = (j + 1.05) / 12, am = (a0 + a1) / 2, rm = (j + 0.5) / 12, v = OM0 * rm * ROT.R + V0 * Math.cos(am); x.fillStyle = mix(v); x.beginPath(); x.arc(cx, cy, r1 * R, a0, a1); x.arc(cx, cy, r0 * R, a1, a0, true); x.fill(); }
  x.strokeStyle = t.text; x.lineWidth = 1.2 * k; x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.stroke();
  const d = reverseD(kt) / ROT.R * R; if (d > 2) { x.strokeStyle = '#fff'; x.setLineDash([3 * k, 2 * k]); x.beginPath(); x.arc(cx - d / 2, cy, d / 2, 0, TAU); x.stroke(); x.setLineDash([]); }
  x.fillStyle = t.muted; x.font = (10.5 * k) + 'px Inter, system-ui, sans-serif'; x.textAlign = 'center'; x.fillText('direction of flight', cx, 12 * k); x.strokeStyle = t.muted; x.lineWidth = 1.6 * k; x.beginPath(); x.moveTo(cx, cy - R - 3 * k); x.lineTo(cx, 17 * k); x.moveTo(cx - 4 * k, 21 * k); x.lineTo(cx, 16 * k); x.lineTo(cx + 4 * k, 21 * k); x.stroke();
  x.font = '600 ' + (12 * k) + 'px Inter, system-ui, sans-serif'; x.fillStyle = t.text; const s = 58 * k;
  x.fillText(f0(OM0 * ROT.R + V0) + ' m/s', cx + R + s / 2 + 4 * k, cy); x.fillText(f0(OM0 * ROT.R - V0) + ' m/s', cx - R - s / 2 - 4 * k, cy);
  x.font = (10 * k) + 'px Inter, system-ui, sans-serif'; x.fillStyle = t.muted; x.fillText('advancing', cx + R + s / 2 + 4 * k, cy + 14 * k); x.fillText('retreating', cx - R - s / 2 - 4 * k, cy + 14 * k); if (d > 6 * k) x.fillText('white circle: reverse flow', cx, H - 5 * k);
}
let chartT = 0;
function drawCharts(force) {
  const now = performance.now(); if (!force && now - chartT < 120) return; chartT = now;
  document.querySelectorAll('.chart').forEach(c => { if (c.offsetParent === null) return; if (c.classList.contains('pow')) drawPower(c); else if (c.classList.contains('disc')) drawDisc(c); });
}

/* ---------- Brett der CH-47F (CAAS-Cockpit): fünf hochkant stehende Farbbildschirme. Aussen die Fluglage mit Fahrt, Höhe und Kurs, daneben die Karte mit der
   Rotorstellung und die Systeme, in der Mitte Triebwerke, Rotoren, Kraftstoff und Meldungen ---------- */
const SCR = { cv: [], tex: [] };
(function () {
  const G = P_PANEL.pg; [-0.56, -0.28, 0, 0.28, 0.56].forEach(z => {
    const c = document.createElement('canvas'), w = 0.232, h = 0.31; c.width = 480; c.height = 640; const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4;
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, toneMapped: false })); m.rotation.y = -PI / 2; m.position.set(-0.0165, 0, z); m.userData.keep = true; G.add(m); SCR.cv.push(c); SCR.tex.push(t);
    G.add(box(0.016, h + 0.05, w + 0.036, MAT.panel2, -0.007, 0, z));
    for (let i = 0; i < 6; i++) { G.add(box(0.006, 0.013, 0.022, MAT.black, -0.017, h / 2 + 0.012, z + (i - 2.5) * 0.035)); G.add(box(0.006, 0.013, 0.022, MAT.black, -0.017, -h / 2 - 0.012, z + (i - 2.5) * 0.035)); }
  });
})();
let panelT = 0, panelKey = '';
const G_ = '#49e06f', Y_ = '#ffc531', R_ = '#ff4336', W_ = '#eef1ec', C_ = '#4fd2f0';
const txt = (x, t, a, b, s, c, al, mw) => { x.font = '600 ' + s + 'px "Barlow Condensed", Arial, sans-serif'; x.fillStyle = c; x.textAlign = al || 'center'; if (mw) x.fillText(t, a, b, mw); else x.fillText(t, a, b); };
const seg2 = (x, a, b, c, d, col, w) => { x.strokeStyle = col; x.lineWidth = w || 3; x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); };
/* Kompassrose, Kurs hd oben */
function rose(x, cx, cy, r, hd) { x.strokeStyle = W_; x.lineWidth = 2.5; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.stroke(); for (let a = 0; a < 360; a += 10) { const b = (a - hd - 90) * D2R, k = a % 30 ? 0.94 : 0.89; seg2(x, cx + Math.cos(b) * r * k, cy + Math.sin(b) * r * k, cx + Math.cos(b) * r, cy + Math.sin(b) * r, W_, 2); if (a % 30 === 0) txt(x, a % 90 ? a / 10 : 'NESW'[a / 90], cx + Math.cos(b) * r * 0.77, cy + Math.sin(b) * r * 0.77 + r * 0.06, r * 0.18, W_); } }
const HDG = () => mod(E.yaw / D2R + 280, 360);
function drawPfd(x, W, H) {
  const alt = E.fly ? E.agl : E.h * 3.281, ias = E.ias > 25 ? E.ias : 0, cx = 240, cy = 215, k = 7;
  x.save(); x.beginPath(); x.rect(92, 60, 296, 310); x.clip(); x.translate(cx, cy); x.rotate(-(E.rol || 0)); const hz = (S.pit || 0) / D2R * k; x.fillStyle = '#2b78c9'; x.fillRect(-400, -500 + hz, 800, 500); x.fillStyle = '#7a5230'; x.fillRect(-400, hz, 800, 500); seg2(x, -400, hz, 400, hz, W_, 3);
  for (let p = -20; p <= 20; p += 5) if (p) { const l = p % 10 ? 24 : 46; seg2(x, -l, hz - p * k, l, hz - p * k, W_, 2); if (p % 10 === 0) txt(x, Math.abs(p), l + 18, hz - p * k + 7, 20, W_); } x.restore();
  seg2(x, cx - 90, cy, cx - 32, cy, Y_, 7); seg2(x, cx + 90, cy, cx + 32, cy, Y_, 7); x.fillStyle = Y_; x.fillRect(cx - 4, cy - 4, 8, 8);
  const tape = (a, w, v, st, px, al) => { x.save(); x.beginPath(); x.rect(a, 60, w, 310); x.clip(); x.fillStyle = 'rgba(30,36,42,.9)'; x.fillRect(a, 60, w, 310); for (let q = Math.ceil((v - 160 / px) / st) * st; q < v + 160 / px; q += st) if (q >= 0) { const y = cy - (q - v) * px; seg2(x, al ? a : a + w, y, al ? a + 12 : a + w - 12, y, W_, 2); txt(x, q, al ? a + w - 6 : a + 6, y + 8, 22, W_, al ? 'right' : 'left', w - 22); } x.restore(); x.fillStyle = '#000'; x.fillRect(a, cy - 24, w, 48); x.strokeStyle = W_; x.lineWidth = 2; x.strokeRect(a, cy - 24, w, 48); };
  tape(8, 80, ias, 20, 2.4); txt(x, f0(ias), 48, cy + 12, 36, W_); tape(392, 80, 1416 + alt, 100, 0.55, 1); txt(x, f0((1416 + alt) / 10) * 10, 432, cy + 11, 32, W_);
  txt(x, 'KT', 48, 48, 22, C_); txt(x, 'FT', 432, 48, 22, C_); txt(x, E.afcs ? 'AFCS 1+2   ATT   HDG' : 'AFCS OFF', cx, 40, 24, E.afcs ? G_ : Y_);
  txt(x, 'RA ' + f0(alt), cx, 356, 28, G_); const vs = f0(E.vs * 196.85 / 50) * 50; txt(x, (vs > 0 ? '+' : '') + vs + ' FPM', 432, 398, 22, W_, 'center', 90);
  x.save(); x.beginPath(); x.rect(0, 408, W, 232); x.clip(); rose(x, cx, 580, 158, HDG()); x.restore(); x.fillStyle = Y_; x.beginPath(); x.moveTo(cx, 424); x.lineTo(cx - 10, 408); x.lineTo(cx + 10, 408); x.fill(); txt(x, String(f0(HDG())).padStart(3, '0') + '°', cx, 560, 34, G_);
}
function drawMap(x, W, H) {
  txt(x, 'HSI', 20, 34, 26, C_, 'left'); txt(x, 'GS ' + f0(E.ias) + ' KT', 460, 34, 26, W_, 'right'); rose(x, 240, 270, 200, HDG()); x.fillStyle = Y_; x.fillRect(237, 200, 6, 110); x.fillRect(205, 238, 70, 6); x.fillRect(222, 296, 36, 5);
  const a = (120 - HDG() - 90) * D2R; seg2(x, 240 - Math.cos(a) * 140, 270 - Math.sin(a) * 140, 240 + Math.cos(a) * 140, 270 + Math.sin(a) * 140, '#e15cf0', 4);
  txt(x, 'LCT', 60, 530, 24, C_); txt(x, 'FWD', 180, 522, 20, W_); txt(x, 'AFT', 180, 562, 20, W_); [510, 550].forEach(y => { x.strokeStyle = W_; x.lineWidth = 2; x.strokeRect(210, y - 4, 200, 18); x.fillStyle = E.lctAuto ? G_ : Y_; x.fillRect(212, y - 2, 196 * E.lct, 14); }); txt(x, E.lctAuto ? 'AUTO' : 'MANUAL', 60, 562, 26, E.lctAuto ? G_ : Y_); txt(x, 'GND', 212, 600, 18, W_); txt(x, 'EXT', 408, 600, 18, W_);
}
function drawEicas(x, W, H) {
  const e = E.e, w = E.warn; txt(x, 'NR', 240, 34, 26, C_); txt(x, f0(E.nr), 240, 84, 52, w.lowNr || w.highNr ? R_ : G_);
  const bar = (cx, name, v, mx, lim, y) => { x.strokeStyle = '#59636b'; x.lineWidth = 2; x.strokeRect(cx - 15, y, 30, 176); const h = clamp(v / mx, 0, 1) * 172; x.fillStyle = v > lim ? R_ : G_; x.fillRect(cx - 13, y + 174 - h, 26, h); const l = y + 174 - lim / mx * 172; seg2(x, cx - 21, l, cx + 21, l, R_, 4); txt(x, f0(v), cx, y + 204, 28, v > lim ? R_ : W_); };
  [['TRQ', 'tq', 140, 123, 82], ['PTIT', 'tot', 1000, 900, 240], ['N1', 'n1', 115, 110, 398]].forEach(q => { txt(x, q[0], q[4], 124, 26, C_); bar(q[4] - 30, q[0], e[0][q[1]], q[2], q[3], 134); bar(q[4] + 30, q[0], e[1][q[1]], q[2], q[3], 134); });
  txt(x, 'FUEL KG', 90, 384, 24, C_); [0, 1].forEach(i => { const t = E.tank[i], a = 48 + i * 86; [0, 1, 2].forEach(k => { x.strokeStyle = '#59636b'; x.strokeRect(a - 30, 396 + k * 34, 60, 30); x.fillStyle = k === 1 ? '#2f7fe0' : '#2ba6a0'; x.fillRect(a - 29, 397 + k * 34, 58 * clamp(t[k] / TANK[k], 0, 1), 28); txt(x, f0(t[k]), a, 419 + k * 34, 22, W_); }); }); txt(x, 'TOTAL ' + f0(sideFuel(0)() + sideFuel(1)()), 90, 528, 26, G_); if (E.xf) txt(x, 'XFEED OPEN', 90, 558, 24, C_);
  const L = [['ENG 1 FIRE', e[0].fire, R_], ['ENG 1 FAIL', wp('eng', 0), R_], ['ENG 2 FAIL', wp('eng', 1), R_], ['ROTOR RPM', w.lowNr || w.highNr, R_], ['L FUEL LOW', wp('fuel', 0), Y_], ['R FUEL LOW', wp('fuel', 1), Y_], ['NO 1 FLT HYD', E.hyd[0] < 125, Y_], ['NO 2 FLT HYD', E.hyd[1] < 125, Y_], ['UTIL HYD', E.hyd[2] < 125, Y_], ['GEN 1 OFF', !(E.genOn && E.genOn[0]), Y_], ['GEN 2 OFF', !(E.genOn && E.genOn[1]), Y_], ['AFCS OFF', !E.afcs, Y_], ['LCT MANUAL', w.lct, Y_], ['RAMP OPEN', E.doorR > 0.02, W_], ['DOOR OPEN', E.doorD > 0.02, W_], ['APU ON', E.apuN > 95, G_], ['STARTER 1', e[0].starter, G_], ['STARTER 2', e[1].starter, G_]].filter(q => q[1]);
  x.strokeStyle = '#59636b'; x.lineWidth = 2; x.strokeRect(200, 366, 270, 262); L.slice(0, 8).forEach((q, i) => txt(x, q[0], 214, 396 + i * 31, 27, q[2], 'left')); if (!L.length) txt(x, 'NO MESSAGES', 335, 500, 26, '#59636b');
}
function drawSys(x, W, H) {
  txt(x, 'SYSTEMS', 20, 34, 26, C_, 'left'); const row = (y, n, v, u, ok) => { txt(x, n, 24, y, 26, W_, 'left'); txt(x, v, 380, y, 32, ok ? G_ : Y_, 'right'); txt(x, u, 392, y, 22, C_, 'left'); };
  row(90, 'FLT HYD 1', f0(E.hyd[0] * 14.5 / 50) * 50, 'PSI', E.hyd[0] > 125); row(130, 'FLT HYD 2', f0(E.hyd[1] * 14.5 / 50) * 50, 'PSI', E.hyd[1] > 125); row(170, 'UTIL HYD', f0(E.hyd[2] * 14.5 / 50) * 50, 'PSI', E.hyd[2] > 125);
  row(230, 'AC BUS', f0(E.ac), 'V', E.ac > 100); row(270, 'DC BUS', f1(E.volts), 'V', E.volts > 26); const o = E.nr > 20;
  [['FWD XMSN', 52, 88], ['AFT XMSN', 50, 91], ['COMB XMSN', 55, 84], ['ENG 1 XMSN', 48, 80], ['ENG 2 XMSN', 48, 81]].forEach((q, i) => { const k = clamp(E.nr / 60, 0, 1); txt(x, q[0], 24, 340 + i * 40, 26, W_, 'left'); txt(x, f0(q[1] * k), 270, 340 + i * 40, 30, o ? G_ : Y_, 'right'); txt(x, 'PSI', 278, 340 + i * 40, 20, C_, 'left'); txt(x, f0(15 + (q[2] - 15) * k), 400, 340 + i * 40, 30, G_, 'right'); txt(x, '°C', 408, 340 + i * 40, 20, C_, 'left'); });
  row(570, 'HOOK LOAD', f0(E.lifted * E.loadM / 100) * 100, 'KG', true); row(610, 'GROSS MASS', f0(gross(E) / 100) * 100, 'KG', gross(E) <= MMAX);
}
function drawPanel(force) {
  const now = performance.now(); if (!force && now - panelT < 160) return; if (!P_PANEL.g.visible || (!force && camera.position.distanceTo(controls.target) > 9)) return;
  const key = [E.nr, E.e[0].tq, E.e[0].tot / 4, E.e[0].n1, E.e[1].tq, E.e[1].tot / 4, E.e[1].n1, E.yaw * 60, E.rol * 100, E.h * 5, E.agl / 5, E.ias, E.vs * 4, E.hyd[0] / 5, E.hyd[1] / 5, E.hyd[2] / 5, E.volts * 5, E.apuN, E.lct * 100, E.doorR * 20, E.doorD * 20, gross(E) / 50, (S.pit || 0) * 200].concat(E.tank[0], E.tank[1]).map(Math.round).join() + E.afcs + E.xf + E.lctAuto + JSON.stringify(E.warn); if (!force && key === panelKey) return; panelKey = key; panelT = now;
  [drawPfd, drawMap, drawEicas, drawSys, drawPfd].forEach((f, i) => { const v = SCR.cv[i], x = v.getContext('2d'); x.fillStyle = '#05080a'; x.fillRect(0, 0, 480, 640); if (E.volts > 18) f(x, 480, 640); SCR.tex[i].needsUpdate = true; }); dirty = true;
}
