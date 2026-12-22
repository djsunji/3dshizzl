/* UH-60L, Teil 50: Reiter Run. Triebwerke und Steuerung bedienen, Anzeigen, Meldungen, Anzeige im Bild, Diagramme, Bildschirme im Cockpit.
   Der Zustand E kommt aus dem Rechenkern (00-rechnen.js). */
const E = newState();
let dirty = true;                       // das Bild muss neu gezeichnet werden
const S = { skin: 1, cowl: 'on', cut: false, labels: true, flows: true, motion: 'real', phi: 0.3, hud: false, ovr: '', pause: false, sel: null, lesson: -1, lblIds: [], hTo: null };
const f0 = v => String(Math.round(v)), f1 = v => v.toFixed(1);
const NOTES = {
  st1: 'Battery on: 24 volts. Beacon on, rotor brake released, collective fully down.',
  st2: 'APU start: hydraulic pressure from the accumulator spins the small turbine up.',
  st3: 'The APU gives compressed air for the starters and 115 volts AC.',
  st4: 'Starter 1: compressed air turns the gas generator. Then the lever goes to IDLE.',
  st5: 'Light-up: ignition and fuel are on. Watch the TGT.',
  st6: 'The starter has cut out, engine 1 runs by itself. The free turbine turns the rotor.',
  st7: 'Engine 2 follows in the same way.',
  st8: 'Both power control levers to FLY: the rotor accelerates to 100 %.',
  st9: 'NR 100 %. The generators on the main gearbox take over, the APU is switched off. Ready for take-off.',
  sd1: 'Collective down, both levers to IDLE so that the turbines cool evenly. The APU takes over the electrics.',
  sd2: 'Both levers OFF: the fuel is closed. The rotor runs down.',
  sd3: 'Below 40 % NR: rotor brake on.',
  sd4: 'The rotor stands still. APU and battery off.',
  oe1: 'Cruise at 80 kt with both engines.',
  oe2: 'Engine 1 has failed. Its freewheel releases at once, NR dips and engine 2 speeds up.',
  oe3: 'NR is back at 100 %. The whole power comes from engine 2: watch torque and TGT.',
  oe4: 'Around 80 kt the power required is lowest. Level flight is possible with one engine.',
  au1: 'Cruise at 80 kt with both engines.',
  au2: 'Both engines have failed. NR falls quickly while the pitch is still high.',
  au3: 'Collective down. The air now flows upward through the rotor and NR recovers.',
  au4: 'Steady autorotation: about 100 % NR. The collective holds the rotor speed, the cyclic the airspeed.',
  au5: 'Flare: the nose goes up, speed and rate of descent decrease, the rotor picks up energy.',
  au6: 'Touchdown: the last rotor energy was used for a soft landing.',
  fw1: 'Both engines drive the rotor: both freewheels are engaged.',
  fw2: 'Engine 1 is off. Its Np falls below the rotor speed and its freewheel releases.',
  fw3: 'The left input shaft slows down while the gearbox keeps turning. Engine 2 carries the whole load.',
  fi1: 'Both engines run normally.',
  fi2: 'Fire light 1. Fly first, then confirm which engine it is.',
  fi3: 'Lever 1 OFF, T-handle pulled: the fuel valve is closed, engine 1 runs down.',
  fi4: 'Main bottle discharged into the bay of engine 1.',
  fi5: 'The fire light is out. In flight: land as soon as possible.',
  sb1: 'Hover: the stabilator points 39° down and lets the downwash pass.',
  sb2: 'The airflow now comes from the front. The stabilator begins to move up.',
  sb3: 'It is almost flat and holds the fuselage level.',
  sb4: 'Cruise at 130 kt.',
  h1: 'Lift-off. Compare the torque close to the ground and higher up.', h5: 'Higher: the ground effect fades and the torque rises.', h0: 'Landing: collective down slowly.',
  af0: 'Autopilot off: nobody corrects the yaw now. Use the pedals.', af1: 'Autopilot on: it holds the heading.',
  sl: v => { const a = v.split(' '), i = +a[0], o = 3 - i, x = E.sel[i - 1] === 'XFD', y = E.sel[o - 1] === 'XFD'; return x && y ? 'Both engines draw from the tank of the other side.' : x ? 'Both engines now draw from tank ' + o + '. Tank ' + i + ' stays as it is.' : y ? 'Both engines now draw from tank ' + i + '. Tank ' + o + ' stays as it is.' : 'Each engine draws from its own tank.'; },
  hy0: v => 'System ' + v + ' off: the backup pump starts and takes over its part. The other system still works.', hy1: 'Both systems have pressure. The backup pump stops.',
  bk0: 'Backup pump off. If system 1 or 2 fails now, only one stage of the servos is left.', bk1: 'Backup pump on automatic: it starts when a system loses pressure.',
  ge0: v => 'Generator ' + v + ' off: the other one supplies both sides.', geb: 'Both generators off: no AC. The battery feeds the most important DC loads and discharges.', ge1: 'Both generators on. The battery is charged.',
  ap1: 'The APU starts. After a few seconds its generator supplies the AC system.', ap0: 'APU off.',
  sm: v => 'Automatic off: the pilot sets the stabilator by hand, now towards ' + v + '°.', sa1: 'Automatic mode: the stabilator follows the airspeed again.', sa0: 'Automatic off: the stabilator stays where it is, and the caution light is on.',
  ia: v => ['Hover: the speed is the same all round.', 'At ' + v + ' kt the tip meets ' + Math.round(bladeSpeed(ROT.R, 90, v)) + ' m/s on the right and ' + Math.round(bladeSpeed(ROT.R, 270, v)) + ' m/s on the left.'][v ? 1 : 0]
};
function noteText() { const n = E.note; if (!n) return ''; const t = NOTES[n.k]; return typeof t === 'function' ? t(n.v) : (t || ''); }

/* ---------- Betriebszustand einstellen ---------- */
function setRun(r, ias) {
  if (r == null) return;
  E.seq = null; S.hTo = null; E.holdNr = false; E.flare = 0; E.trimFly = false; E.cycX = E.cycY = E.ped = 0; E.afcs = true; E.sel = ['DIR', 'DIR']; E.hydOn = [true, true]; E.bkOn = true; E.apu = false; E.stabAuto = true; E.accTo = null; E.gen = [true, true]; E.fuelX = 20; E.rbrake = false;
  E.doorTo = { c: 0, s: 0 }; ['nav', 'strobe', 'land'].forEach(k => { E.sw[k] = false; }); E.tank = [470, 470]; E.note = null; E.noteN++;
  if (r === 'off') { coldState(E); return; }
  if (r === 'cruise') { flyDemo(E, ias == null ? 80 : ias, 0.55); E.agl = 1300; return; }
  if (E.fly || E.h > 0 || E.yaw) coldState(E);
  warmFlight(E); E.coll = 0; E.h = 0; E.ias = 0; E.charge = 0.9; E.volts = 28; E.stab = E.stabTo = 39;
  if (r === 'idle') { E.nr = IDLE_NR; E.e.forEach(g => { g.sw = 'IDLE'; g.n1 = 66; g.n2 = IDLE_NR; g.tot = 500; }); }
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
  seq(a) { if (a === 'flight' || a === 'cruise') return ACT.run(a); S.hTo = null; if (a === 'free' || a === 'fire') ready(); runSeq(E, a); }, run(a) { const v = E.ias; setRun(a, v > 30 ? v : 80); },
  doors(a) { E.doorTo = { c: +a, s: +a }; }, skin(a) { S.skin = +a; if (+a < 0.5 && S.cowl === 'on') S.cowl = 'glass'; if (+a > 0.9) S.cowl = 'on'; applyVis(); syncView(); }, cut(a) { S.cut = a === '1'; applyVis(); syncView(); },
  part(id, v) { byId[id].on = v === '1'; applyVis(); }, ghost(id, v) { byId[id].ghost = v === '1'; applyVis(); }, ovr(a) { S.ovr = a; syncView(); },
  coll(a) { S.hTo = null; collTo = +a; }, cyc(a, b) { cycTo = [+a, +b]; }, ped(a) { E.ped = +a; },
  ias(a) { E.accTo = null; if (E.seq) E.seq = null; if (!E.fly) setRun('cruise', +a); E.ias = +a; say(E, 'ia', +a); }, curve(a) { if (!E.fly) setRun('cruise', +a); E.ias = +a; },
  height(a) { if (E.fly) setRun('flight'); if (E.nr < 90) ready(); const v = +a; say(E, v <= 0 ? 'h0' : v > 3 ? 'h5' : 'h1'); S.hTo = v; collTo = null; }, afcs(a) { E.afcs = a === '1'; if (E.afcs) { E.ped = 0; E.hdg = E.yaw; } say(E, a === '1' ? 'af1' : 'af0'); },
  sel(i, v) { E.sel[+i - 1] = v; say(E, 'sl', i + ' ' + v); }, hyd(i, v) { E.hydOn = [true, true]; E.hydOn[+i - 1] = v === '1'; say(E, v === '1' ? 'hy1' : 'hy0', i); }, bk(a) { E.bkOn = a === '1'; say(E, a === '1' ? 'bk1' : 'bk0'); },
  apu(a) { E.apu = a === '1'; if (E.apu) E.bat = true; say(E, a === '1' ? 'ap1' : 'ap0'); }, staba(a) { E.stabAuto = a === '1'; if (!E.stabAuto) E.stabTo = E.stab; say(E, a === '1' ? 'sa1' : 'sa0'); }, stabm(a) { E.stabAuto = false; E.stabTo = +a; say(E, 'sm', +a); },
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
  ['nr', 'Rotor NR', '%', 0, 115, [95, 101], null, () => E.nr, f0], ['ias', 'Speed', 'kt', 0, 200, null, 193, () => E.ias, f0], ['hgt', 'Height', 'ft', 0, 1500, null, null, () => E.fly ? E.agl : E.h * 3.281, v => f0(v)],
  ['a1', 'Ng 1', '%', 0, 110, null, 102, eng(0, 'n1'), f0], ['a2', 'TGT 1', '°C', 0, 1000, null, 903, eng(0, 'tot'), v => f0(v / 5) * 5, 1], ['a3', 'TRQ 1', '%', 0, 150, null, 135, eng(0, 'tq'), f0],
  ['b1', 'Ng 2', '%', 0, 110, null, 102, eng(1, 'n1'), f0], ['b2', 'TGT 2', '°C', 0, 1000, null, 903, eng(1, 'tot'), v => f0(v / 5) * 5, 1], ['b3', 'TRQ 2', '%', 0, 150, null, 135, eng(1, 'tq'), f0]
];
const GAUGES2 = [
  ['ac', 'AC', 'V', 0, 130, [110, 120], null, () => E.ac, f0], ['volts', 'DC', 'V', 0, 32, [26, 29], null, () => E.volts, f1], ['stab', 'Stabilator', '°', -10, 40, null, null, () => E.stab, f0],
  ['h1', 'Hyd 1', 'bar', 0, 240, [195, 225], null, () => E.hyd[0], f0], ['h2', 'Hyd 2', 'bar', 0, 240, [195, 225], null, () => E.hyd[1], f0], ['h3', 'Backup', 'bar', 0, 240, null, null, () => E.hyd[2], f0],
  ['fs1', 'Tank 1', 'kg', 0, TANK.one, null, null, () => E.tank[0], f0], ['fs2', 'Tank 2', 'kg', 0, TANK.one, null, null, () => E.tank[1], f0], ['apu', 'APU', '%', 0, 110, null, null, () => E.apuN, f0]
];
const CHIPS = [['st1', 'Starter 1', 0, () => E.e[0].starter], ['st2', 'Starter 2', 0, () => E.e[1].starter], ['fw1', 'Freewheel 1 engaged', 0, () => E.e[0].drive], ['fw2', 'Freewheel 2 engaged', 0, () => E.e[1].drive], ['apu', 'APU ON', 0, () => E.apuN > 95], ['bk', 'BACKUP PUMP ON', 0, () => E.hyd[2] > 60], ['lnr', 'LOW ROTOR RPM', 1, () => E.warn.lowNr], ['hnr', 'HIGH ROTOR RPM', 1, () => E.warn.highNr], ['e1', '#1 ENG OUT', 1, () => E.warn.eng && E.warn.eng[0] && !E.e[0].fire], ['e2', '#2 ENG OUT', 1, () => E.warn.eng && E.warn.eng[1]], ['fi', 'FIRE 1', 1, () => E.e[0].fire], ['fl', 'FUEL LOW', 1, () => E.warn.fuel && (E.warn.fuel[0] || E.warn.fuel[1])], ['hy', 'HYD PUMP', 1, () => E.warn.hyd && (E.warn.hyd[0] || E.warn.hyd[1])], ['ge', 'GEN OFF', 1, () => E.warn.gen && (E.warn.gen[0] || E.warn.gen[1])], ['sb', 'STABILATOR', 1, () => E.warn.stab]];
const SWS = [
  ['Battery', () => E.bat, v => { E.bat = v; }], ['APU', () => E.apu, v => { E.apu = v; if (v) E.bat = true; }], ['Rotor brake', () => E.rbrake, v => { E.rbrake = v; }], ['Generator 1', () => E.gen[0], v => { E.gen[0] = v; }], ['Generator 2', () => E.gen[1], v => { E.gen[1] = v; }],
  ['Hydraulics 1', () => E.hydOn[0], v => { E.hydOn[0] = v; }], ['Hydraulics 2', () => E.hydOn[1], v => { E.hydOn[1] = v; }], ['Backup pump', () => E.bkOn, v => { E.bkOn = v; }], ['Stabilator automatic', () => E.stabAuto, v => { E.stabAuto = v; if (!v) E.stabTo = E.stab; }],
  ['Cross-feed engine 1', () => E.sel[0] === 'XFD', v => { E.sel[0] = v ? 'XFD' : 'DIR'; }], ['Cross-feed engine 2', () => E.sel[1] === 'XFD', v => { E.sel[1] = v ? 'XFD' : 'DIR'; }], ['Position lights', () => E.sw.nav, v => { E.sw.nav = v; }],
  ['Anti-collision lights', () => E.sw.beacon, v => { E.sw.beacon = v; }], ['Landing light', () => E.sw.land, v => { E.sw.land = v; }],
  ['Cockpit doors', () => !!E.doorTo.c, v => { E.doorTo.c = +v; }], ['Sliding doors', () => !!E.doorTo.s, v => { E.doorTo.s = +v; }]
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
  [0, 1].forEach(i => seg('sw' + (i + 1), 'k', v => { E.seq = null; const g = E.e[i]; if (g.fail || g.bottle) Object.assign(g, newEng(), { n2: g.n2 }); g.sw = v; if (v !== 'OFF') { E.bat = true; E.rbrake = false; if (!g.run && !E.e[1 - i].run) E.apu = true; } }));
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
  if (S.hud === 'eng') return [['Engine', '1', '2'], two('Ng %', 'n1', f0), two('TGT °C', 'tot', v => f0(v / 5) * 5), two('Torque %', 'tq', f0), two('Np %', 'n2', f0)];
  if (S.hud === 'fuel') return [['Side', '1', '2'], ['Tank kg', f0(E.tank[0]), f0(E.tank[1])], two('Flow kg/h', 'ff', f0), ['Selector', E.sel[0], E.sel[1]]];
  if (S.hud === 'hyd') return [['System', '1', '2'], ['Pressure bar', f0(E.hyd[0]), f0(E.hyd[1])], ['Backup bar', f0(E.hyd[2]), null]];
  if (S.hud === 'elec') { const g = E.genOn || []; return [['AC V', f0(E.ac), null], ['DC V', f1(E.volts), null], ['Battery A', (E.amps > 0.5 ? '+' : '') + f0(E.amps), null], ['Generators', g[0] ? 'on' : 'off', g[1] ? 'on' : 'off'], ['APU gen', g[2] ? 'on' : 'off', null]]; }
  if (S.hud === 'stab') return [['Speed kt', f0(E.ias), null], ['Stabilator °', f0(E.stab), null], ['Mode', E.stabAuto ? 'auto' : 'manual', null]];
  const r = [two('Torque %', 'tq', f0), ['Power kW', f0(e[0].p + e[1].p), null]]; if (E.fly) r.push(['Speed kt', f0(E.ias), null], ['Height ft', h, null]); else r.push(['Height ft', h, null]); if (E.fly && E.vs < -1) r.push(['Descent ft/min', f0(-E.vs * 196.85 / 50) * 50, null]); return r;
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
    const w = []; if (E.e[0].fire) w.push('FIRE 1'); else if (E.warn.eng && E.warn.eng[0]) w.push(E.warn.eng[1] ? 'Both engines failed' : 'Engine 1 failed'); if (E.warn.lowNr) w.push('Low rotor RPM'); if (S.hud === 'fuel' && E.warn.fuel && (E.warn.fuel[0] || E.warn.fuel[1])) w.push('Fuel low'); if (S.hud === 'hyd' && E.warn.hyd && E.warn.hyd.some(Boolean)) w.push('Hydraulic pressure low'); if (S.hud === 'elec' && E.amps < -1) w.push('Battery discharging');
    const html = '<h4><b>NR ' + f0(E.nr) + ' %</b></h4>' + hudRows().map(r => '<div class="hr"><span>' + r[0] + '</span><b' + (r[2] == null ? ' class="w2"' : '') + '>' + r[1] + '</b>' + (r[2] == null ? '' : '<b>' + r[2] + '</b>') + '</div>').join('') + '<p>' + w.join(' · ') + '</p>';
    if (html !== hudKey) { hud.innerHTML = html; hudKey = html; }
  }
}

/* ---------- Diagramme in den Lektionen ---------- */
function theme() { const s = getComputedStyle(document.documentElement), g = (n, d) => (s.getPropertyValue(n) || '').trim() || d; return { text: g('--ar-text', '#14213d'), muted: g('--ar-muted', '#5c6b8a'), border: g('--ar-border', '#d7dfec'), prim: g('--ar-primary', '#2456d6') }; }
function drawPower(cv) {
  const x = cv.getContext('2d'), W = cv.width, H = cv.height, k = W / 320, t = theme(), L = 38 * k, R = 10 * k, Tp = 14 * k, B = 32 * k, X = v => L + v / 170 * (W - L - R), Y = p => H - B - p / 2800 * (H - B - Tp);
  x.clearRect(0, 0, W, H); x.font = (10.5 * k) + 'px Inter, system-ui, sans-serif'; x.textBaseline = 'alphabetic'; x.lineWidth = k; x.strokeStyle = t.border; x.fillStyle = t.muted;
  [0, 700, 1400, 2100].forEach(p => { x.beginPath(); x.moveTo(L, Y(p)); x.lineTo(W - R, Y(p)); x.stroke(); x.textAlign = 'right'; x.fillText(p, L - 5 * k, Y(p) + 3.5 * k); }); x.textAlign = 'center'; [0, 50, 100, 150].forEach(v => x.fillText(v + (v === 150 ? ' kt' : ''), X(v), H - B + 15 * k));
  const line = (fn, col, w) => { x.strokeStyle = col; x.lineWidth = w * k; x.beginPath(); for (let v = 0; v <= 168; v += 3) { const y = Y(fn(powerCurve(v))); if (v) x.lineTo(X(v), y); else x.moveTo(X(v), y); } x.stroke(); };
  x.setLineDash([4 * k, 3 * k]); x.strokeStyle = '#d6362c'; x.beginPath(); x.moveTo(L, Y(PW.xTop)); x.lineTo(W - R, Y(PW.xTop)); x.stroke(); x.setLineDash([]); x.fillStyle = '#d6362c'; x.textAlign = 'right'; x.fillText('gearbox limit, both engines', W - R, Y(PW.xTop) - 4 * k);
  line(p => p.ind, '#3aa0f0', 1.8); line(p => p.prof, '#8c9cab', 1.8); line(p => p.par, '#f5a623', 1.8); line(p => p.sum, t.text, 2.8);
  let m = 0, mv = 1e9; for (let v = 20; v < 120; v++) { const p = powerCurve(v).sum; if (p < mv) { mv = p; m = v; } }
  x.fillStyle = t.muted; x.textAlign = 'center'; x.fillText('minimum power', X(m), Y(mv) + 15 * k);
  const v = E.fly ? E.ias : 0, p = powerCurve(v).sum; x.strokeStyle = t.prim; x.lineWidth = 1.6 * k; x.beginPath(); x.moveTo(X(v), Y(0)); x.lineTo(X(v), Y(p)); x.stroke(); x.fillStyle = t.prim; x.beginPath(); x.arc(X(v), Y(p), 4.6 * k, 0, TAU); x.fill();
  x.font = '600 ' + (11 * k) + 'px Inter, system-ui, sans-serif'; x.textAlign = v > 110 ? 'right' : 'left'; x.fillText(Math.round(p / 10) * 10 + ' kW', X(v) + (v > 110 ? -8 : 8) * k, Y(p) - 7 * k);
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

/* ---------- Brett der UH-60L: aussen runde Fluginstrumente, daneben die Lichtstreifen für Drehzahl und Drehmoment (PDU), in der Mitte die
   Zentralanzeige (CDU) mit Kraftstoff, Öl, TGT und Ng und das Feld mit den Warnlichtern ---------- */
const SCR = { cv: [], tex: [] };
(function () {
  const G = P_PANEL.pg, plane = (w, h, W, H, y, z) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, toneMapped: false })); m.rotation.y = -PI / 2; m.position.set(-0.009, y, z); m.userData.keep = true; G.add(box(0.012, h + 0.014, w + 0.014, MAT.panel2, -0.001, y, z)); G.add(m); SCR.cv.push(c); SCR.tex.push(t); };
  [0.575, -0.575].forEach(z => plane(0.42, 0.34, 840, 680, 0.012, z)); [0.305, -0.305].forEach(z => plane(0.082, 0.30, 164, 600, 0.018, z)); plane(0.245, 0.31, 490, 620, 0.018, -0.128); plane(0.20, 0.31, 400, 620, 0.018, 0.145);
})();
let panelT = 0, panelKey = '';
const G_ = '#49e06f', Y_ = '#ffc531', R_ = '#ff4336', W_ = '#eef1ec', D_ = '#1c2023';
const txt = (x, t, a, b, s, c, al, mw) => { x.font = '600 ' + s + 'px "Barlow Condensed", Arial, sans-serif'; x.fillStyle = c; x.textAlign = al || 'center'; if (mw) x.fillText(t, a, b, mw); else x.fillText(t, a, b); };
/* rundes Instrument: Zifferblatt mit Skala. a0/a1 in Grad ab oben, im Uhrzeigersinn */
function dial(x, cx, cy, r, lab, tk) {
  x.fillStyle = '#0b0d0e'; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); x.strokeStyle = '#4a4f50'; x.lineWidth = 5; x.stroke(); x.strokeStyle = W_;
  if (tk) for (let i = 0; i <= tk.n; i++) { const f = i / tk.n, a = (tk.a0 + (tk.a1 - tk.a0) * f - 90) * D2R, big = i % tk.m === 0, k = big ? 0.80 : 0.87; x.lineWidth = big ? 4 : 2; x.beginPath(); x.moveTo(cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k); x.lineTo(cx + Math.cos(a) * r * 0.95, cy + Math.sin(a) * r * 0.95); x.stroke(); if (big && tk.t) txt(x, tk.t(tk.v0 + (tk.v1 - tk.v0) * f), cx + Math.cos(a) * r * 0.63, cy + Math.sin(a) * r * 0.63 + r * 0.08, r * 0.24, W_); }
  if (lab) txt(x, lab, cx, cy + r * 0.38, r * 0.17, '#b9c0ba');
}
function hand(x, cx, cy, r, deg, c, w) { const a = (deg - 90) * D2R; x.strokeStyle = c || W_; x.lineWidth = w || 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx - Math.cos(a) * r * 0.15, cy - Math.sin(a) * r * 0.15); x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); x.stroke(); x.lineCap = 'butt'; x.fillStyle = '#33383a'; x.beginPath(); x.arc(cx, cy, 9, 0, TAU); x.fill(); }
function drawFlight(x, W, H) {
  x.fillStyle = '#17191b'; x.fillRect(0, 0, W, H); const on = E.volts > 18, r = 122, X0 = 138, X1 = 420, X2 = 702, Y0 = 190, Y1 = 500, alt = E.fly ? E.agl : E.h * 3.281, ias = E.ias > 25 ? E.ias : 0;
  dial(x, X0, Y0, r, 'KNOTS', { n: 25, m: 5, a0: 20, a1: 340, v0: 0, v1: 250, t: v => f0(v) }); hand(x, X0, Y0, r * 0.86, 20 + clamp(ias, 0, 250) * 1.28); { const a = (20 + 193 * 1.28 - 90) * D2R; x.strokeStyle = R_; x.lineWidth = 7; x.beginPath(); x.moveTo(X0 + Math.cos(a) * r * 0.78, Y0 + Math.sin(a) * r * 0.78); x.lineTo(X0 + Math.cos(a) * r, Y0 + Math.sin(a) * r); x.stroke(); }
  /* Lagekreisel (VSI) */
  x.save(); x.beginPath(); x.arc(X1, Y0 - 6, 140, 0, TAU); x.clip(); const hz = Y0 - 6 + (S.pit || 0) / D2R * 5; x.fillStyle = on ? '#6f98b4' : '#33424c'; x.fillRect(X1 - 140, Y0 - 160, 280, 320); x.fillStyle = on ? '#3a2d22' : '#211b16'; x.fillRect(X1 - 140, hz, 280, 340); x.strokeStyle = W_; x.lineWidth = 3; x.beginPath(); x.moveTo(X1 - 140, hz); x.lineTo(X1 + 140, hz); x.stroke(); for (let p = -20; p <= 20; p += 10) if (p) { x.beginPath(); x.moveTo(X1 - 34, hz - p * 5); x.lineTo(X1 + 34, hz - p * 5); x.stroke(); } x.restore();
  x.strokeStyle = '#4a4f50'; x.lineWidth = 6; x.beginPath(); x.arc(X1, Y0 - 6, 141, 0, TAU); x.stroke(); x.strokeStyle = Y_; x.lineWidth = 7; x.beginPath(); x.moveTo(X1 - 78, Y0 - 6); x.lineTo(X1 - 26, Y0 - 6); x.moveTo(X1 + 78, Y0 - 6); x.lineTo(X1 + 26, Y0 - 6); x.stroke(); x.fillStyle = Y_; x.beginPath(); x.arc(X1, Y0 - 6, 5, 0, TAU); x.fill();
  const qnh = 1416 + alt; dial(x, X2, Y0, r, 'ALT FT', { n: 50, m: 5, a0: 0, a1: 360, v0: 0, v1: 10, t: v => v < 9.9 ? f0(v) : '' }); x.fillStyle = '#000'; x.fillRect(X2 - 58, Y0 - 52, 116, 38); txt(x, f0(qnh / 10) * 10, X2, Y0 - 22, 34, W_); hand(x, X2, Y0, r * 0.86, mod(qnh, 1000) * 0.36);
  dial(x, X0, Y1, r, 'RADAR ALT', { n: 15, m: 3, a0: -150, a1: 90, v0: 0, v1: 1500, t: v => f0(v / 100) }); if (on) hand(x, X0, Y1, r * 0.82, -150 + clamp(alt, 0, 1500) * 0.16, W_, 6); x.fillStyle = '#000'; x.fillRect(X0 + 4, Y1 + 62, 76, 32); if (on) txt(x, f0(alt), X0 + 42, Y1 + 89, 30, G_);
  /* Kompassrose (HSI) */
  dial(x, X1, Y1, 140); const hd = mod(E.yaw / D2R + 280, 360); for (let a = 0; a < 360; a += 10) { const b = (a - hd - 90) * D2R, k = a % 30 ? 0.90 : 0.84; x.strokeStyle = W_; x.lineWidth = 2.5; x.beginPath(); x.moveTo(X1 + Math.cos(b) * 140 * k, Y1 + Math.sin(b) * 140 * k); x.lineTo(X1 + Math.cos(b) * 134, Y1 + Math.sin(b) * 134); x.stroke(); if (a % 30 === 0) txt(x, a % 90 ? a / 10 : 'NESW'[a / 90], X1 + Math.cos(b) * 98, Y1 + Math.sin(b) * 98 + 10, 30, W_); } x.strokeStyle = Y_; x.lineWidth = 5; x.beginPath(); x.moveTo(X1, Y1 - 134); x.lineTo(X1, Y1 - 104); x.moveTo(X1, Y1 - 26); x.lineTo(X1, Y1 + 34); x.moveTo(X1 - 26, Y1); x.lineTo(X1 + 26, Y1); x.stroke();
  /* Steiggeschwindigkeit, dazu die Stellung des Stabilators */
  dial(x, X2, Y1 - 34, 96, '1000 FT/MIN', { n: 12, m: 2, a0: -252, a1: 72, v0: -6, v1: 6, t: v => f0(Math.abs(v)) }); const vs = E.vs * 196.85; hand(x, X2, Y1 - 34, 76, -90 + clamp(vs / 1000, -6, 6) * 27, W_, 6);
  x.fillStyle = '#000'; x.fillRect(X2 - 98, Y1 + 80, 196, 56); txt(x, 'STAB', X2 - 48, Y1 + 118, 28, '#b9c0ba'); if (E.ac) txt(x, f0(E.stab) + '° ' + (E.stab > 0.5 ? 'DN' : E.stab < -0.5 ? 'UP' : ''), X2 + 42, Y1 + 120, 34, E.stabAuto ? G_ : Y_);
  /* Hauptwarnfeld oben */
  const w = [['#1 ENG OUT', E.warn.eng && E.warn.eng[0], R_], ['#2 ENG OUT', E.warn.eng && E.warn.eng[1], R_], ['FIRE', E.e[0].fire, R_], ['MASTER CAUTION', E.warn.stab || (E.warn.hyd || []).concat(E.warn.gen || [], E.warn.fuel || []).some(Boolean), Y_], ['LOW ROTOR RPM', E.warn.lowNr, R_]];
  w.forEach((q, i) => { const a = 14 + i * 163; x.fillStyle = on && q[1] ? q[2] : D_; x.fillRect(a, 8, 156, 34); txt(x, q[0], a + 78, 33, 23, on && q[1] ? '#120402' : '#555b58', 'center', 148); });
}
/* Lichtstreifen: v gegen eine Skala lo..hi, Farbbereiche [bis, Farbe] von unten. off: ab diesem Wert erlöschen die Lichter darunter */
function strip(x, a, y0, y1, w, v, lo, hi, zone, off) { const n = 30; for (let i = 0; i < n; i++) { const f = (i + 0.5) / n, q = lo + (hi - lo) * f, c = zone.find(z => q <= z[0]) || zone[zone.length - 1]; x.globalAlpha = E.volts > 18 && v >= q && !(off && v >= off && q < off) ? 1 : 0.14; x.fillStyle = c[1]; const h = (y1 - y0) / n; x.fillRect(a, y1 - (i + 1) * h + 1.5, w, h - 3); } x.globalAlpha = 1; }
const ZR = [[91, R_], [95, Y_], [101, G_], [107, Y_], [200, R_]], ZQ = [[100, G_], [120, Y_], [200, R_]], ZT = [[810, G_], [878, Y_], [2000, R_]], ZN = [[99, G_], [102, Y_], [200, R_]], ZF = [[78, Y_], [900, G_]], ZO = [[1e9, G_]];
function drawPdu(x, W, H) {
  x.fillStyle = '#0b0d0e'; x.fillRect(0, 0, W, H); const on = E.volts > 18, e = E.e; txt(x, '% RPM', 46, 26, 22, W_); txt(x, '% TRQ', 124, 26, 22, W_);
  [[e[0].n2, 8, '1'], [E.nr, 34, 'R'], [e[1].n2, 60, '2']].forEach(q => { strip(x, q[1], 40, 480, 20, q[0], 60, 115, ZR, 95); txt(x, q[2], q[1] + 10, 508, 24, W_); }); [[e[0].tq, 98, '1'], [e[1].tq, 128, '2']].forEach(q => { strip(x, q[1], 40, 480, 22, q[0], 0, 150, ZQ); txt(x, q[2], q[1] + 11, 508, 24, W_); });
  if (on) { txt(x, f0(E.nr), 46, 552, 40, G_); txt(x, f0(e[0].tq), 108, 552, 30, G_); txt(x, f0(e[1].tq), 142, 584, 30, G_); }
}
function drawCdu(x, W, H) {
  x.fillStyle = '#0b0d0e'; x.fillRect(0, 0, W, H); const e = E.e, on = E.volts > 18, oil = E.nr > 30 ? 52 : 0, c = [['FUEL', 'KG', E.tank, 0, 600, ZF], ['XMSN', 'PSI', [oil], 0, 100, ZO], ['ENG OIL', 'PSI', e.map(g => clamp(g.n1, 0, 90) * 0.72), 0, 120, ZO], ['TGT', '°C', e.map(g => g.tot), 100, 950, ZT], ['Ng', '%', e.map(g => g.n1), 30, 110, ZN]];
  c.forEach((q, i) => { const a = 14 + i * 95, two = q[2].length > 1; txt(x, q[0], a + 40, 30, 24, W_); txt(x, q[1], a + 40, 54, 20, '#b9c0ba'); q[2].forEach((v, k) => { strip(x, a + (two ? 12 + k * 32 : 28), 66, 470, 24, v, q[3], q[4], q[5]); if (on) txt(x, f0(v), a + (two ? 24 + k * 32 : 40), 520 + (two && k ? 40 : 0), 30, G_); }); if (two) { txt(x, '1', a + 24, 492, 20, W_); txt(x, '2', a + 56, 492, 20, W_); } });
  if (on) txt(x, 'TOTAL FUEL ' + f0(E.tank[0] + E.tank[1]) + ' KG', W / 2, 604, 30, G_);
}
function drawCaution(x, W, H) {
  x.fillStyle = '#17191b'; x.fillRect(0, 0, W, H); const w = E.warn, p = (k, i) => w[k] && w[k][i], on = E.volts > 18;
  const L = [['#1 FUEL LOW', p('fuel', 0)], ['#2 FUEL LOW', p('fuel', 1)], ['#1 GEN', p('gen', 0) || (on && E.nr < 88)], ['#2 GEN', p('gen', 1) || (on && E.nr < 88)], ['#1 HYD PUMP', p('hyd', 0) || (on && E.hyd[0] < 130)], ['#2 HYD PUMP', p('hyd', 1) || (on && E.hyd[1] < 130)], ['#1 ENG OIL', on && !E.e[0].run], ['#2 ENG OIL', on && !E.e[1].run], ['STABILATOR', w.stab], ['SAS OFF', !E.afcs], ['MAIN XMSN OIL', on && E.nr < 30], ['ROTOR BRAKE', E.rbrake], ['BACK-UP PUMP', E.hyd[2] > 60, 1], ['APU ON', E.apuN > 95, 1], ['APU GEN ON', E.genOn && E.genOn[2], 1], ['PRIME PUMP ON', E.apuN > 5 && E.apuN < 95, 1], ['#1 STARTER ON', E.e[0].starter, 1], ['#2 STARTER ON', E.e[1].starter, 1], ['PARKING BRAKE', !E.fly && E.h < 0.02 && E.nr < 5, 1], ['LDG LT ON', E.sw.land, 1]];
  L.forEach((q, i) => { const a = 10 + (i % 2) * 193, b = 10 + (i >> 1) * 60, o = on && q[1], c = q[2] ? G_ : Y_; x.fillStyle = o ? c : D_; x.fillRect(a, b, 187, 54); txt(x, q[0], a + 93, b + 37, 27, o ? '#0d0b02' : '#4f5552', 'center', 177); });
}
function drawPanel(force) {
  const now = performance.now(); if (!force && now - panelT < 160) return; if (!P_PANEL.g.visible || (!force && camera.position.distanceTo(controls.target) > 9)) return;
  const key = [E.nr, E.e[0].tq, E.e[0].tot / 4, E.e[0].n1 * 2, E.e[0].n2, E.e[1].tq, E.e[1].tot / 4, E.e[1].n1 * 2, E.e[1].n2, E.yaw * 60, E.h * 5, E.agl / 5, E.ias, E.vs * 4, E.tank[0], E.tank[1], E.hyd[0] / 5, E.hyd[1] / 5, E.hyd[2] / 5, E.volts * 5, E.apuN, E.stab * 2, (S.pit || 0) * 100].map(Math.round).join() + E.afcs + E.rbrake + E.sw.land + JSON.stringify(E.warn); if (!force && key === panelKey) return; panelKey = key; panelT = now;
  [drawFlight, drawFlight, drawPdu, drawPdu, drawCdu, drawCaution].forEach((f, i) => { const v = SCR.cv[i]; f(v.getContext('2d'), v.width, v.height); SCR.tex[i].needsUpdate = true; }); dirty = true;
}
