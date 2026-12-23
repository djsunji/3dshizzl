/* PC-12, Teil 50: Reiter Fly. Triebwerk und Flugzustand bedienen, Anzeigen, Meldungen, Anzeige im Bild, Diagramme. Der Zustand E kommt aus dem Rechenkern (00-rechnen.js). */
const E = newState();
let dirty = true;                       // das Bild muss neu gezeichnet werden
const S = { skin: 1, cut: false, labels: true, flows: true, motion: 'real', hud: false, ovr: '', pause: false, sel: null, lesson: -1, lblIds: [], act: '', slow: 1, sharp: false, wsh: false };
const f0 = v => String(Math.round(v)), f1 = v => v.toFixed(1), f2 = v => v.toFixed(2), k100 = v => f0(v / 100) * 100, k10 = v => f0(v / 10) * 10;
const LOADN = { empty: 'One pilot and 380 kg of fuel per wing.', four: 'Four passengers and 80 kg of baggage: well inside the envelope.', eight: 'Eight passengers without baggage: just ahead of the aft limit.', bags: 'The same eight passengers with 150 kg of baggage at the very back: behind the aft limit.', front: 'Two passengers in the first row and full tanks: slightly ahead of the forward limit.', heavy: 'Six passengers, 180 kg of baggage and full tanks: too heavy for take-off.', door: 'All 900 kg still stand at the cargo door. The nose wheel carries very little now. A tail stand makes this safe.' };
const NOTES = {
  st1: 'Battery on. The propeller is feathered, the engine is cold.', st2: 'Starter on. The generator now works as a motor and turns the gas generator.', st3: 'Above 13 % Ng: fuel and ignition come on. The ITT jumps up.', st4: 'The engine helps the starter. The propeller begins to turn and leaves the feather position.', st5: 'Ground idle: the starter becomes a generator again.',
  sd1: 'Ground idle, so that the turbine cools evenly.', sd2: 'Fuel off. The oil pressure drops and the propeller feathers.', sd3: 'Engine off.',
  fc1: 'Wheel back: elevator up.', fc2: 'Wheel forward: elevator down.', fc3: 'Wheel left: left aileron up, right aileron down.', fc4: 'Wheel right: the other way round.', fc5: 'Left pedal: rudder and nose wheel to the left.', fc6: 'Right pedal: rudder and nose wheel to the right.', fc7: 'Everything moves by cables and rods. No hydraulics are needed.',
  to1: 'Lined up, flaps 15°, brakes on.', to2: 'Power lever forward: 1200 shp and 1700 rpm.', to3: '82 kt: rotate.', to4: 'Climbing. Landing gear up.', to5: 'Flaps up, climb at 125 kt or more.', to6: 'Take-off complete.',
  la1: 'Final approach at 85 kt, flaps 40°, three green lights.', la2: 'Steady descent on the glide path with a little power.', la3: 'Flare: power lever to idle, nose slightly up.', la4: v => 'Touchdown at ' + v + ' kt on the soft trailing link main gear.', la5: 'Power lever behind idle: the blades turn to a negative angle and push air forward. Brakes on.', la6: v => 'Stopped after about ' + v + ' m of ground roll.', la7: 'Landing complete.',
  sl1: 'Power to idle, height held. The speed bleeds off and the nose rises.', sl2: v => v + ' kt: the stick shaker rattles both control wheels.', sl3: v => v + ' kt: the stick pusher moves the wheel forward before the wing can stall.', sl4: v => v + ' kt: without a pusher the wing stalls and drops.', sl5: 'Speed is back, the wing flies normally again.',
  gl1: 'Cruise with the engine running.', gl2: 'Engine failure. Torque falls to zero, the windmilling propeller brakes.', gl3: 'Propeller feathered: the drag drops at once. Slow down to the best glide speed.', gl4: 'Best glide. Time now runs 40 times faster.', gl5: 'Close to the ground. Glide distance and time are on the card.',
  dc1: 'The cabin is far lower than the aircraft.', dc2: 'The pressure is gone. The cabin climbs to the height of the aircraft within seconds.', dc3: 'Masks on, power lever to idle, nose down to the maximum speed. Time runs 6 times faster.', dc4: '10 000 ft: everybody can breathe without a mask.',
  ff1: 'No electrical power: the gear motors stand still.', ff2: 'Pull the emergency handle. Cables open the locks and the legs fall by their own weight.', ff3: 'Three green. Springs lock the legs over centre.',
  al: v => k100(v) + ' ft: up to ' + f0(pMax(v * FT)) + ' shp are possible here.', lv: v => +v < 0 ? 'Behind idle: the blades go to a negative angle.' : +v < 1 ? 'Power lever at idle.' : 'Power lever at ' + v + ' %.', lo1: 'Low speed mode: the propeller turns with 1550 rpm. The blades take a bigger bite for the same power.', lo0: 'Normal: 1700 rpm.', sp: v => 'New speed ' + v + ' kt. Watch the blade angle.',
  bt: v => ({ 80: 'Feather, 80°: the blades stand edge on to the airflow.', 40: 'About 40°: cruise.', 15: 'About 15°: take-off, fine pitch.', '-17.5': 'Reverse, minus 17.5°: the propeller pushes air forward.' })[v] || '',
  se1: 'Inertial separator open. Ice, sand and stones fly past the bend and leave through the bypass.', se0: 'Separator closed: all the air goes to the engine.', ic1: 'In cloud below 10 °C: ice grows on every leading edge.', ic0: 'Out of the cloud.', bo1: 'Boots on. They inflate one after the other and crack the ice off.', bo0: 'Boots off.', pd1: 'Propeller heat on: the blade roots are heated in turns.', pd0: 'Propeller heat off.', ws1: 'Windshield heat on: the bleed colour shows the warm panes.', ws0: 'Windshield heat off.',
  fl: v => +v ? 'Flaps ' + v + '°. Maximum speed now ' + (+v > 15 ? 130 : 165) + ' kt.' : 'Flaps up.', ov: 'Too fast for this flap setting.', gu: 'Landing gear up. Three electric motors pull the legs in.', gd: 'Landing gear down. Three electric motors push the legs out.', gg: 'On the ground the landing gear stays down.', em: 'Emergency handle pulled.',
  im: 'Left wing 100 kg heavier: the electric pump on the left starts by itself.', im0: 'Automatic balancing off: the difference stays.', im1: 'Both wings are equal again.', bu: 'Fuel flow is shown 150 times faster.', fw: 'Low fuel caution: less than 75 litres in one wing.',
  g1: v => 'Generator ' + v + ' off. The other one carries everything.', g2: 'Both generators off: only the batteries are left.', g0: 'Both generators on line.', nt: 'Lights on.',
  cb: 'Cabin pressure restored.', ld: v => LOADN[v], do1: 'The passenger door folds down and becomes the stairs.', do0: 'Passenger door closed.', cd1: 'The cargo door swings up. A standard pallet fits through.', cd0: 'Cargo door closed.', dz: 'Both doors closed and locked.',
  yd1: 'Yaw damper on: the rudder keeps the ball centred.', yd0: 'Yaw damper off: the nose drifts to the left.', yp: 'Full power at low speed: the nose wants to go left. Right rudder holds it.', ypL: 'Fast and with cruise power almost nothing is left of it.', tr: v => 'Trim ' + (v > 0 ? 'nose up' : v < 0 ? 'nose down' : 'neutral') + ': the whole tailplane turns.', sr: 'Nose wheel steering with the pedals: 12° to each side. Differential braking turns it up to 60°.',
  sx: 'Pusher switched off for this demonstration.', si: 'Ice mode: shaker and pusher work at higher speeds.', cr: 'New cruise height.'
};
function noteText() { const n = E.note; if (!n) return ''; const t = NOTES[n.k]; return typeof t === 'function' ? t(n.v) : (t || ''); }

/* ---------- Betriebszustand einstellen ---------- */
const FLY = {
  cruise: { ft: 28000, kt: 170 }, fast: { ft: 22000, kt: 205 }, low: { ft: 8000, kt: 150 }, climb: { ft: 3000, kt: 130, man: 'climb', pax: 6, fuel: 500 }, slow: { ft: 4000, kt: 95, flap: 15 }, stall: { ft: 9000, kt: 120, pax: 6, fuel: 390 }, glide: { ft: 28000, kt: 165, pax: 6, fuel: 390 }, high: { ft: 30000, kt: 160, pax: 8, fuel: 380 },
  gear: { ft: 5000, kt: 108 }, flaps: { ft: 5000, kt: 125 }, ice: { ft: 12000, kt: 160, icing: 1 }, power: { ft: 5000, kt: 150 }
};
function setRun(r) {
  if (r == null) return; S.stick = null; S.act = r; S.wsh = false; S.beta = null; const n = E.noteN;
  if (r === 'off') coldState(E); else if (r === 'idle') idleState(E); else if (r === 'takeoff' || r === 'land') runwayState(E, r); else flyState(E, FLY[r]);
  if (r === 'power') { E.auto = false; E.lev = 100; for (let i = 0; i < 240; i++) stepSim(E, 1 / 60); }
  E.note = null; E.noteN = n + 1;
}
const need = (...k) => { if (k.indexOf(S.act) < 0) setRun(k[0]); }, ground = () => { if (E.fly) setRun('off'); };

/* ---------- Befehle für Knöpfe in Lektionen ---------- */
const SEQRUN = { start: 'off', stop: 'idle', check: 'idle', takeoff: 'takeoff', landing: 'land', stall: 'stall', glide: 'glide', decomp: 'high', freefall: 'gear' };
const LOADS = { empty: [0, 0, 380], four: [4, 80, 400], eight: [8, 0, 380], bags: [8, 150, 380], front: [2, 0, 613.5], heavy: [6, 180, 613.5], door: [0, 900, 100] };
const ACT = {
  preset(a) { runPreset(a); }, motion(a) { S.motion = a; S.pause = false; syncRun(true); }, cam(a) { goView(a); }, tab(a) { Rahmen.show(a); }, run(a) { setRun(a); },
  seq(a) { if (!(a === 'stop' && !E.fly && E.e.run) && !(a === 'check' && !E.fly)) setRun(SEQRUN[a]); S.stick = null; S.pause = false; runSeq(E, a); },
  skin(a) { S.skin = +a; applyVis(); syncView(); }, cut(a) { S.cut = a === '1'; applyVis(); syncView(); }, ovr(a) { S.ovr = a; syncView(); },
  door(a) { ground(); E.doorTo = +a; say(E, 'do' + a); }, cdoor(a) { ground(); E.cdoorTo = +a; say(E, 'cd' + a); },
  doors(a) { ground(); E.doorTo = E.cdoorTo = +a; if (!+a) say(E, 'dz'); },
  gear(a) { if (!E.fly || E.scene === 'runway') { say(E, 'gg'); return; } E.emer = 0; E.gearTo = +a; say(E, a === '1' ? 'gd' : 'gu'); }, flap(a) { E.flapTo = +a; say(E, 'fl', a); },
  alt(a) { need('power', 'cruise'); E.seq = null; E.alt = E.altTo = +a * FT; E.vTo = Math.min(150, vmo(E.alt) - 6); if (S.act === 'cruise') { E.vTo = vCruise(E.alt); E.auto = true; } else { E.auto = false; E.lev = 100; } E.tas = tasOfCas(E.vTo * KT, E.alt); settle(); say(E, S.act === 'cruise' ? 'cr' : 'al', a); },
  lev(a) { if (!E.e.run) setRun('idle'); E.seq = null; E.betaX = null; if (E.fly) { E.auto = false; } E.lev = +a; say(E, 'lv', a); }, low(a) { need('low', 'cruise', 'fast'); E.low = a === '1'; say(E, 'lo' + a); }, speed(a) { need('low', 'cruise', 'fast'); E.seq = null; E.auto = true; E.vRate = 7; E.vTo = +a; say(E, 'sp', a); },
  beta(a) { need('off'); E.betaX = +a; S.sharp = true; say(E, 'bt', a); },
  sep(a) { E.sepTo = +a; say(E, 'se' + a); }, ice(a) { need('ice'); E.icing = a === '1'; say(E, 'ic' + a); }, boots(a) { need('ice'); E.boots = a === '1'; E.bootT = 0; say(E, 'bo' + a); }, pheat(a) { need('ice'); E.prop = a === '1'; say(E, 'pd' + a); },
  raw() { setRun('stall'); E.pushOn = false; runSeq(E, 'stall'); say(E, 'sx'); }, icestall() { setRun('stall'); E.iceMode = true; E.ice = 0.75; runSeq(E, 'stall'); say(E, 'si'); },
  imb() { need('low'); E.fuel = [420, 320]; E.fuelX = 150; E.bal = true; S.im = 1; say(E, 'im'); }, bal(a) { need('low'); if (Math.abs(E.fuel[0] - E.fuel[1]) < 40) E.fuel = [420, 320]; E.bal = a === '1'; E.fuelX = E.bal ? 150 : 1; S.im = +a; say(E, a === '1' ? 'im' : 'im0'); }, burn() { need('low'); E.fuel = [130, 130]; E.fuelX = 150; S.im = 0; S.lowf = 1; say(E, 'bu'); },
  gen(a) { need('low'); E.gen1 = a !== '1' && a !== '12'; E.gen2 = a !== '2' && a !== '12'; say(E, a === '0' ? 'g0' : a === '12' ? 'g2' : 'g1', a); }, cabin() { E.cabOk = true; E.seq = null; if (E.scene === 'air') { E.warp = 1; E.man = 'level'; E.altTo = E.alt; E.vTo = 180; E.auto = true; } say(E, 'cb'); },
  load(a) { ground(); const q = LOADS[a]; E.pax = q[0]; E.cargo = q[1]; E.fuel = [q[2], q[2]]; E.cgoAft = a === 'door'; E.cdoorTo = E.cgoAft ? 1 : 0; say(E, 'ld', a); },
  yd(a) { need('climb'); E.yd = a === '1'; say(E, 'yd' + a); }, yaw(a) { if (a === 'slow') { setRun('climb'); E.vTo = 90; E.vRate = 6; E.flap = E.flapTo = 15; E.yd = true; for (let i = 0; i < 400; i++) stepSim(E, 1 / 60); say(E, 'yp'); } else { setRun('fast'); say(E, 'ypL'); } },
  trim(a) { E.trimTo = +a; say(E, 'tr', +a); }, steer(a) { ground(); E.ped = +a; say(E, 'sr'); }, stick(x, y) { E.seq = null; if (E.fly) return; S.stick = [+x, +y]; say(E, +y ? 'fc1' : +x < 0 ? 'fc3' : +x ? 'fc4' : 'fc7'); },
  bank(a) { E.bankTo = +a; }, lights(a) { E.sw.land = E.sw.nav = E.sw.strobe = a === '1'; if (a === '1') say(E, 'nt'); }, wsh(a) { S.wsh = a === '1'; say(E, 'ws' + a); }
};
/* Fahrt für den Reiseflug mit voller Dauerleistung in einer Höhe, höchstens VMO */
function vCruise(h) { let a = 90, b = vmo(h) - 2; const W = 4245 * G0, rho = isaRho(h); for (let i = 0; i < 24; i++) { const v = (a + b) / 2, t = tasOfCas(v * KT, h), M = machOf(t, h), q = 0.7 * isaP(h) * M * M, D = q * AC.S * drag({ flap: 0, gear: 0, ice: 0 }, W / (q * AC.S)).sum; if (hpFor(D, t, rho) + 30 > pCruise(h)) b = v; else a = v; } return (a + b) / 2; }
function settle() { for (let i = 0; i < 240; i++) stepSim(E, 1 / 60); }
function moveExtra(dt) {
  if (E.fuelX === 150) { if (S.im && Math.abs(E.fuel[0] - E.fuel[1]) < 4) { S.im = 0; E.fuelX = 1; say(E, 'im1'); } if (S.lowf && E.warn.low) { S.lowf = 0; E.fuelX = 1; say(E, 'fw'); } }
  if (S.stick) { const k = Math.min(1, dt * 5); E.stX += (S.stick[0] - E.stX) * k; E.stY += (S.stick[1] - E.stY) * k; }
}
function act(cmd) { const q = cmd.split(':'); if (ACT[q[0]]) ACT[q[0]](q[1], q[2]); dirty = true; syncRun(true); drawCharts(true); }

/* ---------- Anzeigen im Reiter Fly: [Schlüssel, Name, Einheit, von, bis, grüner Bereich, rote Marke, Wert, Text, warm] ---------- */
const GAUGES = [
  ['kt', 'IAS', 'kt', 0, 260, null, 240, () => E.cas || 0, f0], ['tas', 'TAS', 'kt', 0, 320, null, null, () => E.tas / KT, f0], ['alt', 'Alt', 'ft', 0, 31000, null, null, () => E.alt / FT, k10],
  ['tq', 'Torque', 'psi', 0, 50, [0, 44.84], 44.84, () => E.e.tq, f1], ['itt', 'ITT', '°C', 0, 1050, null, 850, () => E.e.itt, v => f0(v / 5) * 5, 1], ['ng', 'Ng', '%', 0, 110, null, 104, () => E.e.ng, f0],
  ['np', 'Prop', 'rpm', 0, 1900, null, 1700, () => E.e.np, k10], ['sh', 'Power', 'shp', 0, 1300, null, 1200, () => Math.max(0, E.e.p), k10], ['be', 'Blade', '°', -20, 85, null, null, () => E.e.beta, f0],
  ['aoa', 'AoA', '°', -4, 20, null, null, () => E.alpha, f1], ['fu', 'Fuel', 'kg', 0, 1227, null, null, () => fuelSum(E), k10], ['cab', 'Cabin', 'ft', 0, 31000, null, 10000, () => E.cab / FT, k100]
];
const GAUGES2 = [['volts', 'Bus', 'V', 0, 32, [26, 29], null, () => E.volts, f1], ['ff', 'Fuel flow', 'kg/h', 0, 320, null, null, () => E.e.ff, v => f0(v / 5) * 5], ['dp', 'Cabin ΔP', 'psi', 0, 6.5, null, 5.75, () => E.dp, f1]];
const CHIPS = [['Yaw damper', 0, () => E.fly && E.yd], ['Boots', 0, () => E.boots], ['Separator open', 0, () => E.sep > 0.5], ['Balancing', 0, () => E.pump[0] || E.pump[1]], ['STALL', 1, () => E.shake || E.push > 0.2], ['ENGINE OUT', 1, () => E.fly && !E.e.run], ['CABIN ALTITUDE', 1, () => E.warn.cab], ['OVERSPEED', 1, () => E.warn.over], ['FLAP SPEED', 1, () => E.warn.flap], ['GEAR SPEED', 1, () => E.warn.gear], ['GEAR UP', 1, () => E.warn.horn], ['FUEL LOW', 1, () => E.warn.low], ['FUEL IMBALANCE', 1, () => E.warn.imb], ['DOOR OPEN', 1, () => E.door > 0.02 || E.cdoor > 0.02]];
const SWS = [
  ['Battery', () => E.bat, v => { E.bat = v; }], ['Generator 1', () => E.gen1, v => { E.gen1 = v; }], ['Generator 2', () => E.gen2, v => { E.gen2 = v; }], ['Landing gear down', () => !!E.gearTo, v => { ACT.gear(v ? '1' : '0'); }], ['Yaw damper', () => E.yd, v => { E.yd = v; }], ['Low propeller speed', () => E.low, v => { E.low = v; }],
  ['Automatic fuel balancing', () => E.bal, v => { E.bal = v; }], ['Inertial separator', () => !!E.sepTo, v => { E.sepTo = +v; }], ['Icing cloud', () => E.icing, v => { if (E.scene === 'air') E.icing = v; }], ['De-ice boots', () => E.boots, v => { E.boots = v; }], ['Propeller heat', () => E.prop, v => { E.prop = v; }], ['Stick pusher', () => E.pushOn, v => { E.pushOn = v; }], ['Cabin pressure', () => E.cabOk, v => { E.cabOk = v; }],
  ['Passenger door', () => !!E.doorTo, v => { if (!E.fly) E.doorTo = +v; }], ['Cargo door', () => !!E.cdoorTo, v => { if (!E.fly) E.cdoorTo = +v; }], ['Position lights', () => E.sw.nav, v => { E.sw.nav = v; }], ['Strobe lights', () => E.sw.strobe, v => { E.sw.strobe = v; }], ['Landing lights', () => E.sw.land, v => { E.sw.land = v; }]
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
  seg('flySeg', 'f', v => { setRun(v); }); seg('flapSeg', 'k', v => { ACT.flap(v); }); seg('motSeg', 'm', v => { S.motion = v === 'hold' ? S.motion : v; S.pause = v === 'hold'; });
  const rng = (id, fn) => $(id).addEventListener('input', e => { E.seq = null; fn(+e.target.value); dirty = true; syncRun(true); });
  rng('thr', v => { if (E.e.run) { E.auto = false; E.lev = E.fly && E.h > 0.05 ? Math.max(0, v) : v; if (E.scene === 'runway' && v > 5) E.brake = 0; if (E.scene === 'air') { E.vTo = null; if (E.man === 'climb') E.man = 'level'; } } }); rng('stx', v => { S.stick = null; if (E.scene === 'air') E.bankTo = v * 0.45; else E.stX = v / 100; });
  rng('sty', v => { S.stick = null; if (E.scene === 'air') { E.auto = E.e.run; E.vTo = v >= 0 ? lerp(S.vMid || (S.vMid = E.cas), 85, v / 100) : lerp(S.vMid || (S.vMid = E.cas), vmo(E.alt), -v / 100); E.vRate = 5; } else E.stY = v / 100; }); $('sty').addEventListener('pointerdown', () => { S.vMid = null; }); rng('ped', v => { E.ped = v / 100; });
  $('startBtn').addEventListener('click', () => act(running() && !E.fly ? 'seq:stop' : 'seq:start')); $('checkBtn').addEventListener('click', () => act('seq:check')); $('accBtn').addEventListener('click', () => act('seq:takeoff')); $('failBtn').addEventListener('click', () => act('seq:landing'));
}
const pct = (el, f) => { el.style.width = clamp(f, 0, 1) * 100 + '%'; };
const setSeg = (id, key, val) => $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset[key] === String(val) ? 'true' : 'false'));
const setRange = (id, v) => { const el = $(id); if (document.activeElement !== el && +el.value !== v) el.value = v; };

/* Anzeige im Bild: Zeilen [Name, Wert, Wert 2] je nach Lektion */
function hudRows() {
  const h = S.hud, e = E.e, kn = v => f1((v || 0) / 1000), beta = f0(e.beta) + '°';
  if (h === 'eng') return [['Ng', f0(e.ng) + ' %'], ['ITT', f0(e.itt / 5) * 5 + ' °C'], ['Torque', f1(e.tq) + ' psi'], ['Propeller', k10(e.np) + ' rpm'], ['Fuel flow', f0(e.ff / 5) * 5 + ' kg/h']];
  if (h === 'power') return [['Power', k10(Math.max(0, e.p)) + ' shp'], ['ITT', f0(e.itt / 5) * 5 + ' °C'], ['Ng', f0(e.ng) + ' %'], ['Torque', f1(e.tq) + ' psi']];
  if (h === 'prop') return [['Blade angle', beta], ['Propeller', k10(e.np) + ' rpm'], ['Power', k10(Math.max(0, e.p)) + ' shp'], [e.thr < -50 ? 'Braking force' : 'Thrust', kn(Math.abs(e.thr)) + ' kN']];
  if (h === 'blade') return [['Blade angle', beta], ['Propeller', k10(e.np) + ' rpm'], ['Engine', e.run ? 'running' : 'stopped']];
  if (h === 'yaw') return [['Power', k10(Math.max(0, e.p)) + ' shp'], ['Rudder', f0(Math.abs(E.rud)) + '°' + (E.rud > 0.5 ? ' right' : E.rud < -0.5 ? ' left' : '')], ['Nose', Math.abs(E.yaw) < 0.6 ? 'centred' : f0(Math.abs(E.yaw)) + '° ' + (E.yaw < 0 ? 'left' : 'right')], ['Yaw damper', E.yd ? 'on' : 'off']];
  if (h === 'climb') return [['Vertical speed', k10(E.vs / FT * 60) + ' ft/min'], ['Power', k10(Math.max(0, e.p)) + ' shp'], ['Mass', k10(massOf(E)) + ' kg']];
  if (h === 'cruise') return [['True airspeed', f0(E.tas / KT) + ' kt'], ['Fuel flow', f0(e.ff / 5) * 5 + ' kg/h'], ['Per 100 NM', f0(e.ff / Math.max(1, E.tas / KT) * 100) + ' kg'], ['Power', k10(e.p) + ' shp'], ['Outside', f0(isaT(E.alt) - 273.15) + ' °C']];
  if (h === 'rwy') return [['Height', E.h > 0.1 ? f0(E.h / FT) + ' ft' : 'on ground'], ['Distance', E.man === 'land' && E.h > 0 ? 'in the air' : f0(Math.max(0, E.rwx - (E.rw0 || 0)) / 10) * 10 + ' m'], ['Blade angle', beta], ['Flaps', f0(E.flap) + '°']];
  if (h === 'stall') return [['Stall speed', f0(vStall(massOf(E), E.flap, E.ice, E.gz)) + ' kt'], ['Pusher at', E.pushOn && E.vPush ? f0(E.vPush) + ' kt' : 'off'], ['AoA', f0(E.alpha) + '°'], ['Load factor', f1(E.gz) + ' g']];
  if (h === 'flap') return [['Flaps', f0(E.flap) + '°'], ['Max speed', (E.flapTo > 15 ? 130 : E.flapTo ? 165 : f0(vmo(E.alt))) + ' kt'], ['Stall speed', f0(vStall(massOf(E), E.flap, 0)) + ' kt'], ['Drag', kn(E.D) + ' kN']];
  if (h === 'glide') return [['L/D', f0(E.L / Math.max(1, E.D - Math.min(0, e.thr)))], ['Distance', f0(E.dist / NM) + ' NM'], ['Time', f0(E.hours * 60) + ' min'], ['Descent', k10(Math.max(0, -E.vs / FT * 60)) + ' ft/min'], ['Blade angle', beta]];
  if (h === 'fuel') return [['Tanks', 'Left', 'Right'], ['Fuel kg', f0(E.fuel[0]), f0(E.fuel[1])], ['El. pump', E.pump[0] ? 'on' : 'off', E.pump[1] ? 'on' : 'off'], ['Difference', f0(Math.abs(E.fuel[0] - E.fuel[1])) + ' kg'], ['Fuel flow', f0(e.ff / 5) * 5 + ' kg/h']];
  if (h === 'elec') { const on = e.ng > 55, n = (on && E.gen1 ? 1 : 0) + (on && E.gen2 ? 1 : 0), l = E.load || 95; return [['Bus', f1(E.volts) + ' V'], ['Generator 1', on && E.gen1 ? f0(l / n) + ' A' : 'off'], ['Generator 2', on && E.gen2 ? f0(l / n) + ' A' : 'off'], ['Batteries', n ? 'charging' : E.bat ? 'supply' : 'off']]; }
  if (h === 'ice') return [['Outside', f0(isaT(E.alt) - 273.15) + ' °C'], ['Wing ice', f0(E.ice * 100) + ' %'], ['Prop ice', f0(E.ice2 * 100) + ' %'], ['Drag', kn(E.D) + ' kN']];
  if (h === 'cabin') return [['Cabin altitude', k100(E.cab / FT) + ' ft'], ['Difference', f1(Math.abs(E.dp)) + ' psi'], ['Outside', f0(isaP(E.alt) / 100) + ' hPa'], ['Masks', E.mask > 0.5 ? 'out' : 'stowed']];
  if (h === 'mass') { const c = cgState(E); return [['Mass', k10(c.m) + ' kg'], ['ZFM', k10(c.zfw) + ' kg'], ['CG', f2(c.x) + ' m'], ['Limits', f2(c.a) + ' to ' + f2(c.b)], ['Nose load', f0(c.nose * 100) + ' %']]; }
  if (h === 'gear') return [['Landing gear', E.gear > 0.999 ? 'down, 3 green' : E.gear < 0.001 ? 'up' : 'moving'], ['Bus', f0(E.volts) + ' V'], ['Drag', kn(E.D) + ' kN']];
  if (h === 'sep') return [['Separator', E.sep > 0.98 ? 'open' : E.sep < 0.02 ? 'closed' : 'moving'], ['Outside', f0(isaT(E.alt) - 273.15) + ' °C'], ['Power', k10(Math.max(0, e.p)) + ' shp']];
  return [['Load factor', f1(E.gz) + ' g']];
}
let runT = 0, lastNote = -1, hudKey = '';
/* Anzeigen und Bedienelemente an den Zustand angleichen (höchstens zehnmal je Sekunde) */
function syncRun(force) {
  const now = performance.now(); if (!force && now - runT < 100) return; runT = now;
  gEl.forEach(q => { const g = q.g, v = g[7](); q.v.textContent = g[8](v); pct(q.i, (v - g[3]) / (g[4] - g[3])); });
  CHIPS.forEach((c, i) => { const on = !!c[2](); cEl[i].className = on ? (c[1] ? 'on w' : 'on') : ''; cEl[i].hidden = !!c[1] && !on; });
  const st = E.e.crank, ph = $('phase'), rn = E.e.run; ph.textContent = E.scene === 'runway' ? 'On the runway' : E.fly ? 'Flying' : st ? 'Starting' : rn ? 'Running' : E.e.ng > 1 ? 'Running down' : 'Off'; ph.className = 'pill' + (st ? ' start' : rn ? ' run' : '');
  $('startBtn').textContent = running() && !E.fly ? 'Shut down' : 'Start engine';
  if (E.noteN !== lastNote) { lastNote = E.noteN; const t = noteText(); document.querySelectorAll('#runNote,[data-note]').forEach(n => { n.textContent = t; }); }
  setSeg('flySeg', 'f', S.act); setSeg('flapSeg', 'k', E.flapTo); setSeg('motSeg', 'm', S.pause ? 'hold' : S.motion);
  setRange('thr', Math.round(E.lev)); $('thrOut').textContent = !E.e.run ? 'off' : E.lev < -1 ? 'reverse' : E.lev < 1 ? 'idle' : f0(E.lev) + ' %'; $('thr').disabled = !E.e.run;
  const dir = (v, a, b) => Math.abs(v) < 0.02 ? 'centred' : Math.round(Math.abs(v) * 100) + ' % ' + (v > 0 ? a : b), air = E.scene === 'air';
  setRange('stx', Math.round(air ? E.bankTo / 0.45 : E.stX * 100)); $('stxOut').textContent = air ? f0(E.bank) + '° bank' : dir(E.stX, 'right', 'left'); if (!air) setRange('sty', Math.round(E.stY * 100)); else if (E.vTo == null) setRange('sty', 0); $('styOut').textContent = air ? f0(E.cas) + ' kt' : dir(E.stY, 'back', 'forward');
  setRange('ped', Math.round(E.ped * 100)); $('pedOut').textContent = dir(E.ped, 'right', 'left'); SWS.forEach((w, i) => { swEl[i].checked = !!w[1](); });
  const hud = $('hud'); hud.hidden = !S.hud;
  if (S.hud) {
    const w = []; CHIPS.forEach(c => { if (c[1] && c[2]()) w.push({ STALL: E.push > 0.2 ? 'Stick pusher' : 'Stick shaker', 'ENGINE OUT': 'Engine out', 'CABIN ALTITUDE': 'Cabin altitude', OVERSPEED: 'Overspeed', 'FLAP SPEED': 'Too fast for the flaps', 'GEAR SPEED': 'Too fast for the gear', 'GEAR UP': 'Gear warning', 'FUEL LOW': 'Low fuel', 'FUEL IMBALANCE': 'Fuel imbalance' }[c[0]]); }); if (E.stall) w.push('Stall');
    if (S.hud === 'mass') { const c = cgState(E); w.length = 0; if (c.m > AC.mtow) w.push('Above the maximum take-off mass'); else if (c.x > c.b) w.push('Behind the aft limit'); else if (c.x < c.a) w.push('Ahead of the forward limit'); }
    const html = '<h4><b>' + (E.fly ? f0(E.cas) + ' kt' : 'On the ground') + '</b><span>' + (E.scene === 'air' ? k100(E.alt / FT) + ' ft' : '') + '</span></h4>' + hudRows().map(r => '<div class="hr"><span>' + r[0] + '</span><b' + (r[2] == null ? ' class="w2"' : '') + '>' + r[1] + '</b>' + (r[2] == null ? '' : '<b>' + r[2] + '</b>') + '</div>').join('') + '<p>' + w.filter(Boolean).join(' · ') + '</p>';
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
  const dot = (a, b, txt, low, col) => { const px = clamp(X(a), L, W - R), py = clamp(Y(b), Tp, H - B); x.fillStyle = col || t.prim; x.beginPath(); x.arc(px, py, 4.8 * k, 0, TAU); x.fill(); x.font = '600 ' + (11 * k) + 'px Inter, system-ui, sans-serif'; const r = px > W * 0.62; x.textAlign = r ? 'right' : 'left'; x.fillText(txt, px + (r ? -8 : 8) * k, py + (low ? 15 : -7) * k); x.font = (10.5 * k) + 'px Inter, system-ui, sans-serif'; };
  const txt = (s, a, b, c, al) => { x.fillStyle = c; x.textAlign = al || 'left'; x.fillText(s, X(a), Y(b)); };
  return { x: x, k: k, t: t, X: X, Y: Y, line: line, dot: dot, txt: txt };
}
const CB = '#3aa0f0', CO = '#e08a2a', CR = '#dc4a34';
/* begrenzte Leistung: was die Turbine könnte und was die Regelung zulässt */
function drawFlat(cv) { const A = axes(cv, 0, 30, 600, 2000, [0, 5, 10, 15, 20, 25, 30], [800, 1200, 1600, 2000], '1000 ft', 'shp'); A.line(h => thermo(h * 1000 * FT), CR, 2, null, null, true); A.line(h => pMax(h * 1000 * FT), A.t.text, 2.8); A.txt('what the turbine could give', 5.6, 1800, CR); A.txt('flat rated 1200 shp', 0.8, 1080, A.t.text); if (E.scene === 'air') A.dot(E.alt / FT / 1000, Math.max(600, E.e.p), k10(E.e.p) + ' shp', true); }
/* Blattwinkel über der wahren Fahrt bei fester Drehzahl */
function drawBlade(cv) { const b = (v, n, p) => { const V = v * KT, w = induced(p * HP, V, 0.96); return Math.atan((V + w) / (n / 60 * TAU * PROP.r42)) / D2R + 2 + 6 * p / 1200 * 1.13 * 1700 / n; }, A = axes(cv, 60, 300, 0, 60, [100, 150, 200, 250, 300], [0, 20, 40, 60], 'TAS kt', 'blade angle °'); A.line(v => b(v, 1550, 500), CO, 2, null, null, true); A.line(v => b(v, 1700, 500), A.t.text, 2.8); A.txt('1550 rpm', 185, 45, CO, 'right'); A.txt('1700 rpm', 205, 26, A.t.text); if (E.fly) A.dot(E.tas / KT, E.e.beta, f0(E.e.beta) + '°'); }
const dragAt = (v, h, W, f, g) => { const t = tasOfCas(v * KT, h), M = machOf(t, h), q = 0.7 * isaP(h) * M * M, cl = W / (q * AC.S), c = drag({ flap: f || 0, gear: g || 0, ice: 0 }, cl); return { t: q * AC.S * c.sum / 1000, i: q * AC.S * c.ind / 1000, z: q * AC.S * c.zero / 1000 }; };
function drawDrag(cv) {
  const h = E.scene === 'air' ? E.alt : 3000, W = massOf(E) * G0, D = v => dragAt(v, h, W), A = axes(cv, 80, 220, 0, 8, [80, 100, 120, 140, 160, 180, 200, 220], [0, 2, 4, 6, 8], 'KIAS', 'kN'), g = bestGlide(massOf(E));
  A.line(v => D(v).i, CB, 2); A.line(v => D(v).z, CO, 2); A.line(v => D(v).t, A.t.text, 2.8); A.txt('total', 176, D(176).t + 0.7, A.t.text, 'right'); A.txt('induced', 88, D(88).i + 0.9 > 2.2 ? 0.5 : 1, CB); A.txt('parasite', 190, D(190).z - 1.5, CO); A.x.strokeStyle = A.t.muted; A.x.setLineDash([3 * A.k, 3 * A.k]); A.x.lineWidth = A.k; A.x.beginPath(); A.x.moveTo(A.X(g), A.Y(0)); A.x.lineTo(A.X(g), A.Y(5.2)); A.x.stroke(); A.x.setLineDash([]); A.txt('best glide ' + f0(g) + ' kt', g, 5.5, A.t.muted, 'center'); if (E.scene === 'air') A.dot(clamp(E.cas, 80, 220), D(clamp(E.cas, 80, 220)).t, f0(E.cas) + ' kt');
}
/* Reise: wahre Fahrt und Verbrauch über der Höhe bei höchster Reiseleistung */
let cruiseP = null;
function drawCruise(cv) {
  if (!cruiseP) { cruiseP = []; for (let f = 6; f <= 30; f += 2) { const h = f * 1000 * FT, v = vCruise(h), t = tasOfCas(v * KT, h), W = 4245 * G0, D = dragAt(v, h, W).t * 1000, ff = ffOf(hpFor(D, t, isaRho(h)) + 30); cruiseP.push([f, t / KT, ff]); } }
  const P = cruiseP, at = (x, k) => { const i = clamp((x - 6) / 2, 0, P.length - 1.001), a = Math.floor(i); return lerp(P[a][k], P[a + 1][k], i - a); }, A = axes(cv, 6, 30, 150, 300, [10, 15, 20, 25, 30], [150, 200, 250, 300], '1000 ft', 'kt, kg/h'); A.line(h => at(h, 1), A.t.prim, 2.8); A.line(h => at(h, 2), CO, 2.4); A.txt('true airspeed kt', 7, at(7, 1) + 16, A.t.prim); A.txt('fuel flow kg/h', 7, at(7, 2) - 24, CO); if (E.scene === 'air' && E.alt / FT >= 6000) { const f = E.alt / FT / 1000; A.dot(f, E.tas / KT, f0(E.tas / KT) + ' kt', E.tas / KT > 285); A.dot(f, E.e.ff, f0(E.e.ff) + ' kg/h', true, CO); }
}
/* Überziehfahrt über der Klappenstellung */
function drawStall(cv) { const m = massOf(E), A = axes(cv, 0, 40, 50, 180, [0, 15, 30, 40], [60, 80, 100, 120, 140, 160, 180], 'flaps °', 'KIAS'), x = A.x; x.fillStyle = 'rgba(31,143,95,.14)'; x.beginPath(); x.moveTo(A.X(1), A.Y(165)); x.lineTo(A.X(15.5), A.Y(165)); x.lineTo(A.X(15.5), A.Y(130)); x.lineTo(A.X(40), A.Y(130)); for (let f = 40; f >= 1; f--) x.lineTo(A.X(f), A.Y(vStall(m, f, 0))); x.fill(); x.strokeStyle = CR; x.lineWidth = 2.6 * A.k; x.beginPath(); x.moveTo(A.X(1), A.Y(165)); x.lineTo(A.X(15.5), A.Y(165)); x.lineTo(A.X(15.5), A.Y(130)); x.lineTo(A.X(40), A.Y(130)); x.stroke(); A.line(f => vStall(m, f, 0), CB, 2.8); A.txt('maximum flap speed', 17, 140, CR); A.txt('stall speed', 1, 72, CB); if (E.scene === 'air') A.dot(E.flap, E.cas, f0(E.cas) + ' kt'); }
/* Gleitflug: Höhe über der Strecke */
function drawGlide(cv) { const A = axes(cv, 0, 90, 0, 30, [0, 20, 40, 60, 80], [0, 10, 20, 30], 'NM', '1000 ft'), h0 = 28, sl = 1000 * FT * 16 / NM; A.line(d => Math.max(0, h0 - d / sl), A.t.text, 2.8, 0, h0 * sl); A.line(d => Math.max(0, h0 - d / (sl * 0.72)), CO, 2, 0, h0 * sl * 0.72, true); A.txt('feathered, 16 to 1', 40, 19.5, A.t.text); A.txt('windmilling', 6, 9, CO); if (E.scene === 'air') A.dot(E.dist / NM, E.alt / FT / 1000, f0(E.dist / NM) + ' NM'); }
/* Kabinenhöhe über der Flughöhe */
function drawCabin(cv) { const c = h => altOfP(Math.min(isaP(h) + DPMAX * PSI, isaP(h / 3))) / FT / 1000, A = axes(cv, 0, 30, 0, 30, [0, 10, 20, 30], [0, 10, 20, 30], 'aircraft 1000 ft', 'cabin 1000 ft'); A.line(h => h, CR, 2, null, null, true); A.line(h => c(h * 1000 * FT), A.t.text, 2.8); A.line(() => 10, A.t.muted, 1, null, null, true); A.txt('without pressure', 17, 25.5, CR, 'right'); A.txt('pressure cabin', 29.5, 5.6, A.t.text, 'right'); if (E.scene === 'air') A.dot(E.alt / FT / 1000, E.cab / FT / 1000, k100(E.cab / FT) + ' ft'); }
/* Schwerpunktgrenzen: Masse über Lage */
function drawCg(cv) {
  const A = axes(cv, 5.5, 6.5, 2600, 5100, [5.6, 5.8, 6, 6.2, 6.4], [3000, 3500, 4000, 4500, 5000], 'm behind datum', 'kg'), x = A.x, P = ENVL.fwd.concat(ENVL.aft.slice().reverse()), c = cgState(E); x.fillStyle = 'rgba(31,143,95,.15)'; x.strokeStyle = '#1f8f5f'; x.lineWidth = 2.2 * A.k; x.beginPath(); P.forEach((p, i) => { const a = A.X(p[1]), b = A.Y(p[0]); if (i) x.lineTo(a, b); else x.moveTo(a, b); }); x.closePath(); x.fill(); x.stroke();
  A.txt('MTOM 4740 kg', 5.52, 4790, A.t.muted); x.strokeStyle = A.t.muted; x.setLineDash([3 * A.k, 3 * A.k]); x.lineWidth = A.k; const z = Object.assign({}, E, { fuel: [0, 0] }); x.beginPath(); x.moveTo(A.X(cgOf(z)), A.Y(c.zfw)); x.lineTo(A.X(c.x), A.Y(c.m)); x.stroke(); x.setLineDash([]); x.beginPath(); x.arc(A.X(cgOf(z)), A.Y(c.zfw), 3.4 * A.k, 0, TAU); x.stroke(); A.dot(c.x, c.m, k10(c.m) + ' kg', false, c.ok ? null : CR); A.txt('without fuel', cgOf(z) > 6.1 ? cgOf(z) - 0.03 : cgOf(z) + 0.03, c.zfw - 40, A.t.muted, cgOf(z) > 6.1 ? 'right' : 'left');
}
let chartT = 0;
function drawCharts(force) { const now = performance.now(); if (!force && now - chartT < 120) return; chartT = now; const F = { flat: drawFlat, blade: drawBlade, drag: drawDrag, cruise: drawCruise, stallc: drawStall, glidec: drawGlide, cabinc: drawCabin, cg: drawCg }; document.querySelectorAll('.chart').forEach(c => { if (c.offsetParent === null) return; for (const k in F) if (c.classList.contains(k)) F[k](c); }); }
