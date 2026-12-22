/* A109S, Teil 50: Reiter Run. Triebwerke und Steuerung bedienen, Anzeigen, Meldungen, Anzeige im Bild, Diagramme, Bildschirme im Cockpit.
   Der Zustand E kommt aus dem Rechenkern (00-rechnen.js). */
const E = newState();
let dirty = true;                       // das Bild muss neu gezeichnet werden
const S = { skin: 1, cowl: 'on', cut: false, labels: true, flows: true, motion: 'real', phi: 0.3, hud: false, ovr: '', pause: false, sel: null, lesson: -1, lblIds: [], hTo: null };
const f0 = v => String(Math.round(v)), f1 = v => v.toFixed(1);
const NOTES = {
  st1: 'Battery on: 24 volts on the bus. Beacon on, rotor brake released, collective fully down.',
  st2: 'Engine 1 to IDLE: the FADEC switches the starter on and the gas generator begins to turn.',
  st3: 'Light-up: ignition and fuel are on. Watch the TOT.',
  st4: 'The starter has cut out, engine 1 runs by itself. The free turbine turns the rotor.',
  st5: 'Engine 2 to IDLE. Generator 1 now helps the battery.',
  st6: 'Both switches to FLIGHT: the rotor accelerates to 100 %.',
  st7: 'NR 100 %, both freewheels engaged. Ready for take-off.',
  sd1: 'Collective down, both engines to IDLE so that the turbines cool evenly.',
  sd2: 'Both engines OFF: the FADEC closes the fuel. The rotor runs down.',
  sd3: 'Below the permitted speed: rotor brake on.',
  sd4: 'The rotor stands still. Battery off.',
  oe1: 'Cruise at 75 kt with both engines, each well below the torque limit.',
  oe2: 'Engine 1 has failed. Its freewheel releases at once, NR dips and engine 2 speeds up.',
  oe3: 'NR is back at 100 %. The whole power comes from engine 2: watch torque and TOT.',
  oe4: 'Around 60 to 70 kt the power required is lowest. Level flight is possible within the continuous OEI rating.',
  au1: 'Cruise at 70 kt with both engines.',
  au2: 'Both engines have failed. NR falls quickly while the pitch is still high.',
  au3: 'Collective down. The air now flows upward through the rotor and NR recovers.',
  au4: 'Steady autorotation: about 100 % NR. The collective holds the rotor speed, the cyclic the airspeed. The landing gear comes down.',
  au5: 'Flare: the nose goes up, speed and rate of descent decrease, the rotor picks up energy.',
  au6: 'Touchdown: the last rotor energy was used for a soft landing.',
  fw1: 'Both engines drive the rotor: both freewheels are engaged.',
  fw2: 'Engine 1 is off. Its N2 falls below the rotor speed and its freewheel releases.',
  fw3: 'The left input shaft slows down while the gearbox keeps turning. Engine 2 carries the whole load.',
  fi1: 'Both engines run normally.',
  fi2: 'FIRE 1: red warning and gong. Fly first, then confirm which engine it is.',
  fi3: 'Emergency-off switch 1: the fuel valve is closed, engine 1 runs down.',
  fi4: 'Bottle discharged into the bay of engine 1.',
  fi5: 'The fire light is out. In flight: land as soon as possible.',
  h1: 'Lift-off. Compare the torque close to the ground and higher up.', h5: 'Higher: the ground effect fades and the torque rises.', h0: 'Landing: collective down slowly.',
  af0: 'Autopilot off: nobody corrects the yaw now. Use the pedals.', af1: 'Autopilot on: it holds the heading.',
  pu0: v => 'Boost pump ' + v + ' off: the fuel pressure of engine ' + v + ' drops, the caution comes on. The engine pump now has to suck the fuel up.', pu1: 'Both boost pumps on: normal pressure on both sides.',
  xf0: 'Crossfeed closed: each engine is fed from its own cell again.', xf1: 'Crossfeed open: one pump can feed both engines.',
  ge_up: 'Landing gear up: the doors open, the legs swing in, less drag.', ge_dn: 'Landing gear down: wait for three green lights.', ge_no: 'On the ground the gear stays down: the weight on the wheels blocks the lever.',
  hy0: v => 'System ' + v + ' off: the pressure is gone. The other system moves the actuators alone.', hy1: 'Both systems have pressure.',
  ge0: v => 'Generator ' + v + ' off: the other one supplies both sides.', geb: 'Both generators off: the battery discharges.', ge1: 'Both generators on, 28 volts. The battery is charged.',
  ia: v => ['Hover: the speed is the same all round.', 'At ' + v + ' kt the tip meets ' + Math.round(bladeSpeed(ROT.R, 90, v)) + ' m/s on the right and ' + Math.round(bladeSpeed(ROT.R, 270, v)) + ' m/s on the left.'][v ? 1 : 0]
};
function noteText() { const n = E.note; if (!n) return ''; const t = NOTES[n.k]; return typeof t === 'function' ? t(n.v) : (t || ''); }

/* ---------- Betriebszustand einstellen ---------- */
function setRun(r, ias) {
  if (r == null) return;
  E.seq = null; S.hTo = null; E.holdNr = false; E.flare = 0; E.trimFly = false; E.cycX = E.cycY = E.ped = 0; E.afcs = true; E.pump = [true, true]; E.xfeed = false; E.hydOn = [true, true]; E.gen = [true, true]; E.fuelX = 20; E.rbrake = false;
  E.doorTo = { c: 0, s: 0, r: 0 }; ['nav', 'strobe', 'land'].forEach(k => { E.sw[k] = false; }); E.main = TANK.main * 0.75; E.sup = [TANK.sup, TANK.sup]; E.note = null; E.noteN++;
  if (r === 'off') { coldState(E); return; }
  if (r === 'cruise') { flyDemo(E, ias == null ? 70 : ias, 0.55); E.agl = 1300; return; }
  if (E.fly || E.h > 0 || E.yaw) coldState(E);
  warmFlight(E); E.coll = 0; E.h = 0; E.ias = 0; E.charge = 0.9; E.volts = 28;
  if (r === 'idle') { E.nr = 76; E.e.forEach(g => { g.sw = 'IDLE'; g.n1 = 70; g.n2 = 76; g.tot = 500; }); }
}
/* hält im Schwebeflug die gewünschte Höhe über dem Platz (das macht sonst der Pilot mit dem Pitch) */
function holdHeight(dt) {
  if (S.hTo == null || E.fly || E.seq) return;
  if (S.hTo <= 0 && E.h <= 0) { E.coll = Math.max(0, E.coll - dt * 0.4); return; }
  const w = (1 / Math.pow(Math.max(E.nr, 80) / 100, 2) / Math.pow(1 / groundEff(E.h), 0.45) - 0.06) / 1.62, v = clamp((S.hTo - E.h) * 0.8, -0.7, 1.0);
  E.coll += (clamp(w + (v - E.vs) * 0.12, 0, 0.8) - E.coll) * Math.min(1, dt * 2.2);
}

/* ---------- Befehle für Knöpfe in Lektionen ---------- */
const ready = () => { if (E.fly || E.nr < 90 || !E.e[0].run || !E.e[1].run) setRun('flight'); };
const ACT = {
  preset(a) { runPreset(a); }, motion(a) { S.motion = a; S.pause = false; syncView(); }, view(a) { goView(a); }, tab(a) { Rahmen.show(a); },
  seq(a) { if (a === 'flight' || a === 'cruise') return ACT.run(a); S.hTo = null; if (a === 'free' || a === 'fire') ready(); runSeq(E, a); }, run(a) { const v = E.ias; setRun(a, v > 30 ? v : 70); },
  doors(a) { if (E.fly) return; E.doorTo = { c: +a, s: +a, r: +a }; }, skin(a) { S.skin = +a; if (+a < 0.5 && S.cowl === 'on') S.cowl = 'glass'; if (+a > 0.9) S.cowl = 'on'; applyVis(); syncView(); }, cut(a) { S.cut = a === '1'; applyVis(); syncView(); },
  part(id, v) { byId[id].on = v === '1'; applyVis(); }, ghost(id, v) { byId[id].ghost = v === '1'; applyVis(); }, ovr(a) { S.ovr = a; syncView(); },
  coll(a) { S.hTo = null; collTo = +a; }, cyc(a, b) { cycTo = [+a, +b]; }, ped(a) { E.ped = +a; },
  ias(a) { if (!E.fly) setRun('cruise', +a); E.ias = +a; say(E, 'ia', +a); }, curve(a) { if (!E.fly) setRun('cruise', +a); E.ias = +a; },
  height(a) { if (E.fly) setRun('flight'); if (E.nr < 90) ready(); const v = +a; say(E, v <= 0 ? 'h0' : v > 3 ? 'h5' : 'h1'); S.hTo = v; collTo = null; }, afcs(a) { E.afcs = a === '1'; if (E.afcs) { E.ped = 0; E.hdg = E.yaw; } say(E, a === '1' ? 'af1' : 'af0'); },
  pump(i, v) { E.pump = [true, true]; E.pump[+i - 1] = v === '1'; say(E, v === '1' ? 'pu1' : 'pu0', i); }, xfeed(a) { E.xfeed = a === '1'; say(E, a === '1' ? 'xf1' : 'xf0'); },
  gear(a) { if (!E.fly && E.h < 0.9 && a === '0') { say(E, 'ge_no'); return; } E.gearTo = +a; say(E, a === '1' ? 'ge_dn' : 'ge_up'); }, hyd(i, v) { E.hydOn = [true, true]; E.hydOn[+i - 1] = v === '1'; say(E, v === '1' ? 'hy1' : 'hy0', i); },
  gen(i, v) { if (i === '0') E.gen = [v === '1', v === '1']; else { E.gen = [true, true]; E.gen[+i - 1] = v === '1'; } say(E, v === '1' ? 'ge1' : i === '0' ? 'geb' : 'ge0', i); },
  lights(a) { ['nav', 'strobe', 'land'].forEach(k => { E.sw[k] = a === '1'; }); }
};
let collTo = null, cycTo = null;                                                        // Steuerwege laufen weich an ihr Ziel
function moveSticks(dt) {
  const k = Math.min(1, dt * 3.2);
  if (collTo != null) { E.coll += (collTo - E.coll) * k; if (Math.abs(collTo - E.coll) < 0.003) { E.coll = collTo; collTo = null; } }
  if (cycTo) { E.cycX += (cycTo[0] - E.cycX) * k; E.cycY += (cycTo[1] - E.cycY) * k; if (Math.abs(cycTo[0] - E.cycX) + Math.abs(cycTo[1] - E.cycY) < 0.004) { E.cycX = cycTo[0]; E.cycY = cycTo[1]; cycTo = null; } }
}
function act(cmd) { const q = cmd.split(':'); if (ACT[q[0]]) ACT[q[0]](q[1], q[2]); dirty = true; syncRun(true); drawCharts(true); }

/* ---------- Anzeigen im Reiter Run: [Schlüssel, Name, Einheit, von, bis, grüner Bereich, rote Marke, Wert, Text, warm] ---------- */
const eng = (i, k) => () => E.e[i][k];
const GAUGES = [
  ['nr', 'Rotor NR', '%', 0, 115, [96, 107], null, () => E.nr, f0], ['ias', 'Speed', 'kt', 0, 170, null, 168, () => E.ias, f0], ['hgt', 'Height', 'ft', 0, 1500, null, null, () => E.fly ? E.agl : E.h * 3.281, v => f0(v)],
  ['a1', 'N1 1', '%', 0, 110, null, null, eng(0, 'n1'), f0], ['a2', 'TOT 1', '°C', 0, 1000, null, null, eng(0, 'tot'), v => f0(v / 5) * 5, 1], ['a3', 'TRQ 1', '%', 0, 160, null, null, eng(0, 'tq'), f0],
  ['b1', 'N1 2', '%', 0, 110, null, null, eng(1, 'n1'), f0], ['b2', 'TOT 2', '°C', 0, 1000, null, null, eng(1, 'tot'), v => f0(v / 5) * 5, 1], ['b3', 'TRQ 2', '%', 0, 160, null, null, eng(1, 'tq'), f0]
];
const GAUGES2 = [
  ['volts', 'Bus', 'V', 0, 32, [26, 29], null, () => E.volts, f1], ['h1', 'Hyd 1', 'bar', 0, 130, [97, 110], null, () => E.hyd[0], f0], ['h2', 'Hyd 2', 'bar', 0, 130, [97, 110], null, () => E.hyd[1], f0],
  ['fs1', 'Cell 1', 'kg', 0, TANK.sup, null, null, () => E.sup[0], f0], ['fs2', 'Cell 2', 'kg', 0, TANK.sup, null, null, () => E.sup[1], f0], ['fm', 'Cell 3', 'kg', 0, TANK.main, null, null, () => E.main, f0],
  ['p1', 'Fuel 1', 'bar', 0, 2, [0.55, 1.7], null, () => E.fp[0], f1], ['p2', 'Fuel 2', 'bar', 0, 2, [0.55, 1.7], null, () => E.fp[1], f1], ['gr', 'Gear', '%', 0, 100, null, null, () => E.gear * 100, f0]
];
const CHIPS = [['st1', 'Starter 1', 0, () => E.e[0].starter], ['st2', 'Starter 2', 0, () => E.e[1].starter], ['fw1', 'Freewheel 1 engaged', 0, () => E.e[0].drive], ['fw2', 'Freewheel 2 engaged', 0, () => E.e[1].drive], ['lnr', 'LOW NR', 1, () => E.warn.lowNr], ['hnr', 'HIGH NR', 1, () => E.warn.highNr], ['e1', 'ENG 1 FAIL', 1, () => E.warn.eng && E.warn.eng[0] && !E.e[0].fire], ['e2', 'ENG 2 FAIL', 1, () => E.warn.eng && E.warn.eng[1]], ['fi', 'FIRE 1', 1, () => E.e[0].fire], ['fl', 'FUEL LOW', 1, () => E.warn.fuel && (E.warn.fuel[0] || E.warn.fuel[1])], ['fp', 'FUEL PRESS', 1, () => E.warn.fp && (E.warn.fp[0] || E.warn.fp[1])], ['gd', 'LANDING GEAR', 1, () => E.warn.gear], ['gv', 'GEAR SPEED 140 KT', 1, () => E.warn.gearV], ['hy', 'HYD PRESS', 1, () => E.warn.hyd && (E.warn.hyd[0] || E.warn.hyd[1])], ['ge', 'GEN OFF', 1, () => E.warn.gen && (E.warn.gen[0] || E.warn.gen[1])]];
const SWS = [
  ['Battery', () => E.bat, v => { E.bat = v; }], ['Rotor brake', () => E.rbrake, v => { E.rbrake = v; }], ['Generator 1', () => E.gen[0], v => { E.gen[0] = v; }], ['Generator 2', () => E.gen[1], v => { E.gen[1] = v; }],
  ['Hydraulics 1', () => E.hydOn[0], v => { E.hydOn[0] = v; }], ['Hydraulics 2', () => E.hydOn[1], v => { E.hydOn[1] = v; }], ['Boost pump 1', () => E.pump[0], v => { E.pump[0] = v; }], ['Boost pump 2', () => E.pump[1], v => { E.pump[1] = v; }], ['Crossfeed', () => E.xfeed, v => { E.xfeed = v; }], ['Landing gear down', () => !!E.gearTo, v => { ACT.gear(v ? '1' : '0'); }], ['Position lights', () => E.sw.nav, v => { E.sw.nav = v; }],
  ['Beacon', () => E.sw.beacon, v => { E.sw.beacon = v; }], ['Strobe', () => E.sw.strobe, v => { E.sw.strobe = v; }], ['Landing light', () => E.sw.land, v => { E.sw.land = v; }],
  ['Cockpit doors', () => !!E.doorTo.c, v => { E.doorTo.c = +v; }], ['Cabin doors', () => !!E.doorTo.s, v => { E.doorTo.s = +v; }], ['Baggage door', () => !!E.doorTo.r, v => { E.doorTo.r = +v; }]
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
  [0, 1].forEach(i => seg('sw' + (i + 1), 'k', v => { E.seq = null; const g = E.e[i]; if (g.fail || g.bottle) Object.assign(g, newEng(), { n2: g.n2 }); g.sw = v; if (v !== 'OFF') { E.bat = true; E.rbrake = false; } }));
  seg('motSeg', 'm', v => { S.motion = v; S.pause = false; });
  const rng = (id, fn) => $(id).addEventListener('input', e => { fn(+e.target.value); dirty = true; syncRun(true); });
  rng('coll', v => { S.hTo = null; collTo = null; E.seq = null; E.trimFly = false; E.coll = v / 100; }); rng('cycx', v => { cycTo = null; E.cycX = v / 100; }); rng('cycy', v => { cycTo = null; E.cycY = v / 100; }); rng('ped', v => { E.ped = v / 100; }); rng('phi', v => { if (S.motion === 'hand') S.phi = v * D2R; });
  $('afcs').addEventListener('change', e => { act('afcs:' + (e.target.checked ? 1 : 0)); });
  $('startBtn').addEventListener('click', () => { S.hTo = null; if (running()) { if (E.fly) setRun('flight'); runSeq(E, 'stop'); } else runSeq(E, 'start'); dirty = true; syncRun(true); });
  $('hovBtn').addEventListener('click', () => act(E.h > 0.1 && S.hTo > 0 ? 'height:0' : 'height:1.5')); $('oeiBtn').addEventListener('click', () => act('seq:oei')); $('autoBtn').addEventListener('click', () => act('seq:auto'));
}
const pct = (el, f) => { el.style.width = clamp(f, 0, 1) * 100 + '%'; };
const setSeg = (id, key, val) => $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset[key] === String(val) ? 'true' : 'false'));
const setRange = (id, v) => { const el = $(id); if (document.activeElement !== el && +el.value !== v) el.value = v; };
/* Anzeige im Bild: Zeilen [Name, Wert, Wert 2, Farbe] je nach Lektion */
function hudRows() {
  const e = E.e, two = (n, k, f) => [n, f(e[0][k]), f(e[1][k])], h = E.fly ? f0(E.agl / 10) * 10 : f0(E.h * 3.281);
  if (S.hud === 'eng') return [['Engine', '1', '2'], two('N1 %', 'n1', f0), two('TOT °C', 'tot', v => f0(v / 5) * 5), two('Torque %', 'tq', f0), two('N2 %', 'n2', f0)];
  if (S.hud === 'fuel') return [['Engine', '1', '2'], ['Pressure bar', f1(E.fp[0]), f1(E.fp[1])], ['Own cell kg', f0(E.sup[0]), f0(E.sup[1])], two('Flow kg/h', 'ff', f0), ['Cell 3 kg', f0(E.main), null], ['Crossfeed', E.xfeed ? 'open' : 'closed', null]];
  if (S.hud === 'hyd') return [['System', '1', '2'], ['Pressure bar', f0(E.hyd[0]), f0(E.hyd[1])]];
  if (S.hud === 'elec') return [['Bus V', f1(E.volts), null], ['Battery A', (E.amps > 0.5 ? '+' : '') + f0(E.amps), null], ['Generators', E.e[0].run && E.gen[0] ? 'on' : 'off', E.e[1].run && E.gen[1] ? 'on' : 'off']];
  if (S.hud === 'gear') return [['Landing gear', E.gear > 0.999 ? 'down' : E.gear < 0.001 ? 'up' : 'moving', null], ['Speed kt', f0(E.ias), null], ['Power kW', f0(e[0].p + e[1].p), null]];
  const r = [two('Torque %', 'tq', f0), ['Power kW', f0(e[0].p + e[1].p), null]]; if (E.fly) r.push(['Speed kt', f0(E.ias), null], ['Height ft', h, null]); else r.push(['Height ft', h, null]); if (E.fly && E.vs < -1) r.push(['Descent fpm', f0(-E.vs * 196.85 / 50) * 50, null]); return r;
}
let runT = 0, lastNote = -1, hudKey = '';
/* Anzeigen und Bedienelemente an den Zustand angleichen (höchstens zehnmal je Sekunde) */
function syncRun(force) {
  const now = performance.now(); if (!force && now - runT < 100) return; runT = now;
  gEl.forEach(q => { const g = q.g, v = g[7](); q.v.textContent = g[8](v); pct(q.i, (v - g[3]) / (g[4] - g[3])); q.d.classList.toggle('warn', g[0] === 'nr' && !!(E.warn.lowNr || E.warn.highNr)); });
  CHIPS.forEach((c, i) => { const on = !!c[3](); cEl[i].className = on ? (c[2] ? 'on w' : 'on') : ''; cEl[i].hidden = !!c[2] && !on; });
  const ph = $('phase'), st = E.e.some(g => g.starter), rn = E.e.some(g => g.run); ph.textContent = st ? 'Starting' : rn ? (E.fly || E.h > 0.05 ? 'Flying' : 'Running') : E.fly ? 'Autorotation' : E.nr > 1 ? 'Running down' : 'Off'; ph.className = 'pill' + (st ? ' start' : rn ? ' run' : E.fly ? ' bad' : '');
  $('startBtn').textContent = running() ? 'Shut down' : 'Start engines'; $('hovBtn').textContent = E.h > 0.1 && S.hTo > 0 ? 'Land' : 'Hover';
  if (E.noteN !== lastNote) { lastNote = E.noteN; const t = noteText(); document.querySelectorAll('#runNote,[data-note]').forEach(n => { n.textContent = t; }); }
  [0, 1].forEach(i => setSeg('sw' + (i + 1), 'k', E.e[i].sw)); setSeg('motSeg', 'm', S.motion);
  setRange('coll', Math.round(E.coll * 100)); setRange('cycx', Math.round(E.cycX * 100)); setRange('cycy', Math.round(E.cycY * 100)); setRange('ped', Math.round(E.ped * 100));
  const dir = (v, a, b) => Math.abs(v) < 0.02 ? 'centred' : Math.round(Math.abs(v) * 100) + ' % ' + (v > 0 ? a : b);
  $('collOut').textContent = E.coll < 0.01 ? 'down' : Math.round(E.coll * 100) + ' %'; $('cycxOut').textContent = dir(E.cycX, 'forward', 'back'); $('cycyOut').textContent = dir(E.cycY, 'right', 'left'); $('pedOut').textContent = dir(E.ped, 'right', 'left');
  $('afcs').checked = E.afcs; SWS.forEach((w, i) => { swEl[i].checked = w[1](); });
  const cr = $('phi'), deg = Math.round(mod(S.phi, TAU) / D2R); cr.disabled = S.motion !== 'hand'; if (document.activeElement !== cr) cr.value = deg; $('phiOut').textContent = deg + '°';
  const hud = $('hud'); hud.hidden = !S.hud;
  if (S.hud) {
    const w = []; if (E.e[0].fire) w.push('FIRE 1'); else if (E.warn.eng && E.warn.eng[0]) w.push(E.warn.eng[1] ? 'Both engines failed' : 'Engine 1 failed'); if (E.warn.lowNr) w.push('Low rotor RPM'); if (S.hud === 'fuel' && E.warn.fuel && (E.warn.fuel[0] || E.warn.fuel[1])) w.push('Fuel low'); if (S.hud === 'fuel' && E.warn.fp && E.warn.fp.some(Boolean)) w.push('Fuel pressure low'); if (E.warn.gearV) w.push('Gear out above 140 kt'); else if (E.warn.gear) w.push('Landing gear not down'); if (S.hud === 'hyd' && E.warn.hyd && E.warn.hyd.some(Boolean)) w.push('Hydraulic pressure low'); if (S.hud === 'elec' && E.amps < -1) w.push('Battery discharging');
    const html = '<h4><b>NR ' + f0(E.nr) + ' %</b></h4>' + hudRows().map(r => '<div class="hr"><span>' + r[0] + '</span><b' + (r[2] == null ? ' class="w2"' : '') + '>' + r[1] + '</b>' + (r[2] == null ? '' : '<b>' + r[2] + '</b>') + '</div>').join('') + '<p>' + w.join(' · ') + '</p>';
    if (html !== hudKey) { hud.innerHTML = html; hudKey = html; }
  }
}

/* ---------- Diagramme in den Lektionen ---------- */
function theme() { const s = getComputedStyle(document.documentElement), g = (n, d) => (s.getPropertyValue(n) || '').trim() || d; return { text: g('--ar-text', '#14213d'), muted: g('--ar-muted', '#5c6b8a'), border: g('--ar-border', '#d7dfec'), prim: g('--ar-primary', '#2456d6') }; }
function drawPower(cv) {
  const x = cv.getContext('2d'), W = cv.width, H = cv.height, k = W / 320, t = theme(), L = 34 * k, R = 10 * k, Tp = 14 * k, B = 32 * k, X = v => L + v / 165 * (W - L - R), Y = p => H - B - p / 900 * (H - B - Tp), gr = E.fly ? E.gear : 0;
  x.clearRect(0, 0, W, H); x.font = (10.5 * k) + 'px Inter, system-ui, sans-serif'; x.textBaseline = 'alphabetic'; x.lineWidth = k; x.strokeStyle = t.border; x.fillStyle = t.muted;
  [0, 300, 600, 900].forEach(p => { x.beginPath(); x.moveTo(L, Y(p)); x.lineTo(W - R, Y(p)); x.stroke(); x.textAlign = 'right'; x.fillText(p, L - 5 * k, Y(p) + 3.5 * k); }); x.textAlign = 'center'; [0, 50, 100, 150].forEach(v => x.fillText(v + (v === 150 ? ' kt' : ''), Math.min(X(v), W - 18 * k), H - B + 15 * k));
  const line = (fn, col, w) => { x.strokeStyle = col; x.lineWidth = w * k; x.beginPath(); for (let v = 0; v <= 162; v += 3) { const y = Y(fn(powerCurve(v, gr))); if (v) x.lineTo(X(v), y); else x.moveTo(X(v), y); } x.stroke(); };
  x.setLineDash([4 * k, 3 * k]); x.strokeStyle = '#d6362c'; x.beginPath(); x.moveTo(L, Y(PW.xTop)); x.lineTo(W - R, Y(PW.xTop)); x.stroke(); x.setLineDash([]); x.fillStyle = '#d6362c'; x.textAlign = 'right'; x.fillText('gearbox limit, both engines', W - R, Y(PW.xTop) - 4 * k);
  line(p => p.ind, '#3aa0f0', 1.8); line(p => p.prof, '#8c9cab', 1.8); line(p => p.par, '#f5a623', 1.8); line(p => p.sum, t.text, 2.8);
  let m = 0, mv = 1e9; for (let v = 20; v < 120; v++) { const p = powerCurve(v, gr).sum; if (p < mv) { mv = p; m = v; } }
  x.fillStyle = t.muted; x.textAlign = 'center'; x.fillText('minimum power', X(m), Y(mv) + 15 * k);
  const v = E.fly ? E.ias : 0, p = powerCurve(v, gr).sum; x.strokeStyle = t.prim; x.lineWidth = 1.6 * k; x.beginPath(); x.moveTo(X(v), Y(0)); x.lineTo(X(v), Y(p)); x.stroke(); x.fillStyle = t.prim; x.beginPath(); x.arc(X(v), Y(p), 4.6 * k, 0, TAU); x.fill();
  x.font = '600 ' + (11 * k) + 'px Inter, system-ui, sans-serif'; x.textAlign = v > 110 ? 'right' : 'left'; x.fillText(Math.round(p / 5) * 5 + ' kW', X(v) + (v > 110 ? -8 : 8) * k, Y(p) - 7 * k);
  x.font = (10.5 * k) + 'px Inter, system-ui, sans-serif'; x.textAlign = 'left'; [['total', t.text], ['induced', '#3aa0f0'], ['profile', '#8c9cab'], ['parasite', '#f5a623']].forEach((q, i) => { x.fillStyle = q[1]; x.fillText(q[0], L + i * 68 * k, H - 5 * k); });
}
/* Geschwindigkeit senkrecht zum Blatt über der Rotorscheibe, von oben gesehen, Flugrichtung nach oben */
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

/* ---------- Bildschirme im Cockpit: links und rechts Fluglage und Kurs, in der Mitte Triebwerke und Systeme; Reserveinstrument, zwei Navigationsgeräte ---------- */
const SCR = { cv: [], tex: [] };
(function () {
  const plane = (w, h, W, H, P, x, y, z, rot) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, toneMapped: false })); m.position.set(x, y, z); rot(m); m.userData.keep = true; P.add(m); SCR.cv.push(c); SCR.tex.push(t); return m; };
  const back = m => { m.rotation.y = -PI / 2; }, G = P_PANEL.pg;
  [-0.33, 0.055, 0.33].forEach(z => { G.add(box(0.022, 0.215, 0.268, MAT.panel2, 0.004, 0.022, z)); plane(0.235, 0.176, 512, 384, G, -0.0085, 0.03, z, back); for (let i = 0; i < 8; i++) G.add(box(0.006, 0.010, 0.017, MAT.kase, -0.009, -0.072, z - 0.098 + i * 0.028)); });
  G.add(box(0.03, 0.10, 0.10, MAT.panel2, 0.0, 0.05, -0.138)); plane(0.076, 0.076, 256, 256, G, -0.0165, 0.052, -0.138, back);
  [2.64, 2.49].forEach((x, i) => { const y = 1.00 - (2.70 - x) * 0.5 + 0.004, g = new T.Group(); g.position.set(x, y, 0); g.rotation.z = 0.464; P_CONS.g.add(g); g.add(box(0.125, 0.012, 0.17, MAT.panel2, 0, 0.004, 0)); plane(0.13, 0.082, 384, 240, g, 0.012, 0.0125, 0, m => { m.rotation.set(-PI / 2, 0, -PI / 2, 'YXZ'); m.rotation.order = 'YXZ'; m.rotation.set(-PI / 2, -PI / 2, 0); }); for (let k = 0; k < 6; k++) g.add(box(0.012, 0.004, 0.018, MAT.kase, -0.047, 0.012, -0.065 + k * 0.026)); });
})();
let panelT = 0, panelKey = '';
const G_ = '#3fe06a', C_ = '#5fd6ff', Y_ = '#ffd23c', R_ = '#ff4a3c', W_ = '#f2f5f8';
function drawPfd(x, W, H) {
  const on = E.volts > 18; x.fillStyle = '#05070a'; x.fillRect(0, 0, W, H); if (!on) return;
  const cx = W * 0.5, cy = H * 0.40, T_ = (t, a, b, s, c, al) => { x.font = '600 ' + s + 'px "Barlow Condensed", Arial, sans-serif'; x.fillStyle = c; x.textAlign = al || 'center'; x.fillText(t, a, b); };
  const pit = (S.pit || 0) / D2R, hz = cy + pit * 5; x.save(); x.beginPath(); x.rect(0, 0, W, H * 0.72); x.clip(); x.fillStyle = '#2f7fd8'; x.fillRect(0, 0, W, hz); x.fillStyle = '#7b5226'; x.fillRect(0, hz, W, H); x.strokeStyle = W_; x.lineWidth = 2; x.beginPath(); x.moveTo(0, hz); x.lineTo(W, hz); x.stroke();
  for (let p = -20; p <= 20; p += 5) if (p) { const w = p % 10 ? 22 : 44; x.beginPath(); x.moveTo(cx - w, hz - p * 5); x.lineTo(cx + w, hz - p * 5); x.stroke(); } x.restore();
  x.strokeStyle = Y_; x.lineWidth = 6; x.beginPath(); x.moveTo(cx - 80, cy); x.lineTo(cx - 34, cy); x.lineTo(cx - 34, cy + 12); x.moveTo(cx + 80, cy); x.lineTo(cx + 34, cy); x.lineTo(cx + 34, cy + 12); x.stroke();
  const tape = (x0, v, st, lab) => { x.fillStyle = 'rgba(10,14,20,.72)'; x.fillRect(x0, 40, 66, 210); x.save(); x.beginPath(); x.rect(x0, 40, 66, 210); x.clip(); const b = Math.floor(v / st) * st; for (let i = -4; i < 5; i++) { const q = b + i * st; if (q >= 0) T_(q, x0 + 33, cy + 7 - (q - v) / st * 34, 22, '#c9d3dc'); } x.restore(); x.fillStyle = '#000'; x.fillRect(x0 - 2, cy - 18, 72, 36); x.strokeStyle = W_; x.lineWidth = 2; x.strokeRect(x0 - 2, cy - 18, 72, 36); T_(f0(v), x0 + 33, cy + 10, 30, G_); T_(lab, x0 + 33, 32, 20, C_); };
  const alt = E.fly ? E.agl : E.h * 3.281; tape(14, E.ias > 25 ? E.ias : 0, 10, 'KT'); tape(W - 80, alt, E.fly ? 100 : 5, 'FT RA');
  x.fillStyle = '#05070a'; x.fillRect(0, H * 0.72, W, H); const hd = mod(E.yaw / D2R + 280, 360), hy = H * 1.02; x.strokeStyle = W_; x.lineWidth = 2; x.beginPath(); x.arc(cx, hy, 84, PI, TAU); x.stroke();
  for (let a = 0; a < 360; a += 30) { const r = (a - hd - 90) * D2R; if (Math.sin(r) < -0.05) T_(a % 90 ? a / 10 : 'NESW'[a / 90], cx + Math.cos(r) * 66, hy + Math.sin(r) * 66 + 7, 20, W_); }
  T_(String(Math.round(hd) || 360).padStart(3, '0') + '°', cx, H * 0.79, 24, G_); T_(E.afcs ? 'ATT' : 'AP OFF', 66, H * 0.80, 26, E.afcs ? G_ : Y_); T_(E.fly ? 'IAS · ALT' : '', 72, H * 0.89, 22, G_);
  trq(x, W - 78, H * 0.86, 44, T_);
}
function trq(x, cx, cy, r, T_) {
  const q = i => { const g = E.e[i]; return [g.tq / (E.oei ? 162 : 107), 'TRQ']; }, A = f => (135 + 27 * clamp(f, 0, 1.1) * 9) * D2R;
  x.strokeStyle = '#c9d3dc'; x.lineWidth = 3; x.beginPath(); x.arc(cx, cy, r, A(0), A(1)); x.stroke(); x.strokeStyle = Y_; x.lineWidth = 6; x.beginPath(); x.arc(cx, cy, r, A(0.88), A(0.98)); x.stroke(); x.strokeStyle = R_; x.beginPath(); x.moveTo(cx + Math.cos(A(1)) * r * 0.8, cy + Math.sin(A(1)) * r * 0.8); x.lineTo(cx + Math.cos(A(1)) * r * 1.15, cy + Math.sin(A(1)) * r * 1.15); x.stroke();
  [0, 1].forEach(i => { const f = q(i), a = A(f[0]); x.strokeStyle = E.e[i].fail ? Y_ : i ? C_ : W_; x.lineWidth = 4; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * r * 0.92, cy + Math.sin(a) * r * 0.92); x.stroke(); }); T_(q(E.e[0].run ? 0 : 1)[1], cx, cy + r * 0.72, r * 0.42, G_);
}
function drawVms(x, W, H) {
  x.fillStyle = '#05070a'; x.fillRect(0, 0, W, H); if (E.volts <= 18) return;
  const T_ = (t, a, b, s, c, al) => { x.font = '600 ' + s + 'px "Barlow Condensed", Arial, sans-serif'; x.fillStyle = c; x.textAlign = al || 'center'; x.fillText(t, a, b); };
  trq(x, 128, 112, 84, T_); T_('TRQ', 128, 24, 24, C_);
  T_('NR', 280, 40, 26, C_); T_(f0(E.nr) + ' %', 280, 84, 46, E.warn.lowNr ? R_ : G_); T_('N2', 400, 40, 26, C_); T_(f0(E.e[0].n2) + '  ' + f0(E.e[1].n2), 420, 84, 34, W_);
  [['TRQ %', 'tq', f0], ['TOT °C', 'tot', f0], ['N1 %', 'n1', f1]].forEach((q, i) => { const y = 126 + i * 34; T_(q[0], 262, y, 25, C_, 'left'); T_(q[2](E.e[0][q[1]]), 410, y, 28, G_, 'right'); T_(q[2](E.e[1][q[1]]), 492, y, 28, G_, 'right'); });
  x.strokeStyle = '#3b4652'; x.lineWidth = 2; x.beginPath(); x.moveTo(10, 222); x.lineTo(W - 10, 222); x.stroke();
  T_('FUEL kg', 60, 254, 24, C_); T_(f0(E.main + E.sup[0] + E.sup[1]), 60, 292, 36, W_); x.fillStyle = '#2f7fe6'; const bar = (a, w, f) => { x.strokeStyle = '#8c9cab'; x.strokeRect(a, 246, w, 62); x.fillStyle = f < 0.19 ? Y_ : '#2f7fe6'; x.fillRect(a + 2, 306 - 58 * clamp(f, 0, 1), w - 4, 58 * clamp(f, 0, 1)); }; bar(124, 44, E.sup[0] / TANK.sup); bar(176, 44, E.sup[1] / TANK.sup); bar(228, 44, E.main / TANK.main);
  T_('HYD bar', 336, 254, 24, C_); T_(f0(E.hyd[0]) + '  ' + f0(E.hyd[1]), 336, 290, 30, E.warn.hyd && E.warn.hyd.some(Boolean) ? Y_ : G_); T_('DC V', 456, 254, 24, C_); T_(f1(E.volts), 456, 290, 30, E.volts > 26 ? G_ : Y_);
  const m = []; if (E.e[0].fire) m.push(['FIRE 1', R_]); if (E.warn.lowNr) m.push(['ROTOR RPM', R_]); [0, 1].forEach(i => { if (E.warn.eng && E.warn.eng[i]) m.push(['ENG ' + (i + 1) + ' FAIL', R_]); if (E.warn.gen && E.warn.gen[i]) m.push(['GEN ' + (i + 1), Y_]); if (E.warn.hyd && E.warn.hyd[i]) m.push(['HYD ' + (i + 1), Y_]); if (E.warn.fuel && E.warn.fuel[i]) m.push(['FUEL ' + (i + 1), Y_]); if (E.warn.fp && E.warn.fp[i]) m.push(['F PRESS ' + (i + 1), Y_]); });
  if (E.warn.gear) m.push(['GEAR', R_]);
  m.slice(0, 4).forEach((q, i) => T_(q[0], 68 + i * 126, 352, 27, q[1]));
}
function drawPanel(force) {
  const now = performance.now(); if (!force && now - panelT < 160) return; if (!P_PANEL.g.visible || (!force && camera.position.distanceTo(controls.target) > 9)) return;
  const key = [E.nr, E.e[0].tq, E.e[0].tot / 4, E.e[0].n1 * 5, E.e[1].tq, E.e[1].tot / 4, E.e[1].n1 * 5, E.yaw * 60, E.h * 5, E.agl / 5, E.ias, E.main, E.sup[0], E.sup[1], E.hyd[0], E.hyd[1], E.fp[0] * 10, E.fp[1] * 10, E.volts * 5, (S.pit || 0) * 100].map(Math.round).join() + E.afcs + JSON.stringify(E.warn); if (!force && key === panelKey) return; panelKey = key; panelT = now;
  const c = i => { const v = SCR.cv[i]; return [v.getContext('2d'), v.width, v.height]; };
  drawPfd.apply(null, c(0)); drawVms.apply(null, c(1)); drawPfd.apply(null, c(2));
  { const q = c(3), x = q[0], W = q[1]; x.fillStyle = '#05070a'; x.fillRect(0, 0, W, W); if (E.bat || E.volts) { const y = W / 2 + (S.pit || 0) / D2R * 3; x.fillStyle = '#2f7fd8'; x.fillRect(0, 0, W, y); x.fillStyle = '#7b5226'; x.fillRect(0, y, W, W); x.strokeStyle = Y_; x.lineWidth = 8; x.beginPath(); x.moveTo(60, W / 2); x.lineTo(105, W / 2); x.moveTo(151, W / 2); x.lineTo(196, W / 2); x.stroke(); } }
  [4, 5].forEach(i => { const q = c(i), x = q[0], W = q[1], H = q[2]; x.fillStyle = '#04070b'; x.fillRect(0, 0, W, H); if (E.volts > 18) { x.font = '700 40px "Barlow Condensed", Arial'; x.textAlign = 'left'; x.fillStyle = G_; x.fillText(i === 4 ? '118.100' : '121.750', 16, 48); x.fillStyle = '#8fa0bc'; x.fillText(i === 4 ? '121.500' : '119.700', 16, 96); x.strokeStyle = '#2c6fbf'; x.lineWidth = 3; x.strokeRect(170, 14, 200, 210); x.strokeStyle = '#d65cff'; x.beginPath(); x.moveTo(200, 200); x.lineTo(270, 118); x.lineTo(320, 40); x.stroke(); x.fillStyle = W_; x.beginPath(); x.moveTo(270, 104); x.lineTo(280, 130); x.lineTo(260, 130); x.fill(); x.font = '600 30px "Barlow Condensed", Arial'; x.fillStyle = C_; x.fillText('COM ' + (i - 3), 16, 216); } });
  SCR.tex.forEach(t => { t.needsUpdate = true; }); dirty = true;
}
