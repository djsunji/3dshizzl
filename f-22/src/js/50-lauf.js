/* F-22A, Teil 50: Reiter Fly. Triebwerke und Flugzustand bedienen, Anzeigen, Meldungen, Anzeige im Bild, Diagramme, Bildschirme im Cockpit.
   Der Zustand E kommt aus dem Rechenkern (00-rechnen.js). */
const E = newState();
let dirty = true;                       // das Bild muss neu gezeichnet werden
const S = { skin: 1, cut: false, labels: true, flows: true, motion: 'real', hud: false, ovr: '', pause: false, sel: null, lesson: -1, lblIds: [], pull: 0, off: V(0, 0, 0), act: '', refuel: false, rcs: 5 };
const f0 = v => String(Math.round(v)), f1 = v => v.toFixed(1), f2 = v => v.toFixed(2);
const NOTES = {
  st1: 'Battery on, APU starting. It takes a few seconds to come up to speed.',
  st2: 'APU ready. It turns engine 2 through the accessory gearbox.',
  st3: 'More than 12 % N2: throttle 2 to idle, fuel and ignition on. Watch the EGT.',
  st4: 'Engine 2 runs by itself. Its generator and hydraulic pumps are working.',
  st5: 'The same for engine 1.', st6: 'Engine 1 at idle. The APU is no longer needed and shuts down.', st7: 'Both engines at idle, 270 volts, 4000 psi in both hydraulic systems.',
  sd1: 'Both engines at idle for a while so that the turbines cool evenly.', sd2: 'Throttle 1 off: the fuel is shut, the engine runs down.', sd3: 'Throttle 2 off as well.', sd4: 'Engines off. The control surfaces have no pressure any more.',
  fc1: 'Stick back: both stabilators go trailing edge up, the nozzles tilt the jet up.', fc2: 'Stick forward: trailing edge down, jet down.', fc3: 'Stick left: left aileron and flaperon up, right ones down, the stabilators move against each other.', fc4: 'Stick right: the other way round.',
  fc5: 'Left pedal: both rudders to the left.', fc6: 'Right pedal: both rudders to the right.', fc7: 'Braking position: ailerons up, flaperons down, rudders outward.', fc8: 'Back to neutral. Check complete.',
  ab1: 'Medium power: the nozzle has started to close.', ab2: 'MIL: maximum thrust without afterburner, 116 kN. The nozzle is nearly closed.', ab3: 'First stage of the afterburner. The nozzle opens at once.', ab4: 'Full afterburner: 156 kN per engine, nozzle wide open.', ab5: 'Afterburner off, the nozzle closes again.',
  ro1: 'Stick right: the aircraft rolls to 60° of bank.', ro2: 'Through level to 60° left. Watch the arrows change sides.', ro3: 'Back to level.', ro4: 'Wings level.', ro5: 'A full roll takes less than three seconds.',
  tu1: '60° of bank, 2 g: the weight in the seat doubles.', tu2: '75° of bank, 4 g: half the radius. The leading edges bend by themselves.', tu3: '84° of bank, 9 g: the limit. Now 80 kg feel like 720 kg.', tu4: 'Wings level again, 1 g.',
  su1: 'Mach 0.85 at 40 000 ft.', su2: 'Full afterburner to get quickly through the drag rise around Mach 1.', su3: 'Afterburner off. The speed stays supersonic with dry thrust alone.', su4: v => 'Supercruise: thrust and drag are equal at Mach ' + f2(E.M) + ' without afterburner.',
  ac1: 'Mach 0.85 at 40 000 ft.', ac2: 'Full afterburner. From Mach 0.9 the drag climbs steeply.', ac5: 'Close to the maximum speed: about Mach 2 with afterburner.',
  no1: '15°: the tail alone can hold this.', no2: 'Full power, the nozzles tilt the jet up and the tail end is pushed down: the nose rises.', no3: 'About 60°. The aircraft still flies forward, but the nose points steeply up. Now the drag is enormous.', no4: 'Jet down: the nose drops back to a normal angle at once.',
  ba1: 'The main bay doors open, the launchers move the missiles down into the free airflow.', ba2: 'The side bay opens, the rail swings the missile out so that its seeker can see.', ba3: 'Doors shut again. They are open only for a moment.', ba4: 'Clean again: no extra drag, no extra echo.',
  ef1: 'Cruise with both engines.', ef2: 'Engine 1 has failed. The nose yaws a little to the left, the rudders correct it.', ef3: 'Throttle 2 to MIL: one engine holds the speed.', ef4: 'Generator 1 and the pumps of system 1 are off. The right side supplies everything.',
  hy0: v => 'System ' + v + ' has no pressure. The other one moves the surfaces alone.', hyb: 'No pressure at all: the control surfaces stay where they are.', hy1: 'Both systems have 4000 psi.',
  ge0: v => 'Generator ' + v + ' off: the other one supplies the whole aircraft.', geb: 'Both generators off. The batteries keep the flight controls alive for a short time.', ge1: 'Both generators on, 270 volts.',
  gu: 'Landing gear up. The doors close behind the wheels.', gd: 'Landing gear down. Compare the drag.', gg: 'On the ground the landing gear stays down: weight on wheels.',
  al: v => +v > TV_ALPHA && !E.tvOn ? 'Vectoring is off: the tail alone cannot raise the nose beyond ' + TV_ALPHA + '°.' : +v < 8 ? v + '°: attached flow, hardly any vortex.' : +v < 20 ? v + '°: the vortices form along the edges.' : +v < 38 ? v + '°: strong vortices, a light buffet begins.' : v + '°: the vortices burst. The nozzles hold the nose up.',
  tv1: 'Vectoring on: the nozzles help the tail.', tv0: 'Vectoring off: only the tail is left.',
  ma: v => v + ' t: ' + f0(E.cas) + ' kt give the same angle of attack of ' + f0(E.alpha) + '°.', mc: v => +v < 0.88 ? 'Mach ' + v + ': subsonic flow almost everywhere.' : +v < 1 ? 'Mach ' + v + ': a supersonic area over the wing ends in a shock wave.' : 'Mach ' + v + ': the pressure waves pile up to a cone with a half angle of ' + f0(Math.asin(1 / +v) / D2R) + '°.',
  mi: v => +v < 1 ? 'Subsonic: no shock, the air slows down in the duct alone.' : 'Mach ' + v + ': ' + f0(caretRec(+v) * 100) + ' % of the total pressure is kept. A single normal shock would keep ' + f0(normRec(+v) * 100) + ' %.',
  ms: v => +v < 1 ? 'Subsonic: the lift acts in front of the centre of gravity. Only the computers keep the nose in place.' : 'Supersonic: the lift has moved aft behind the centre of gravity. Now the aircraft is stable by itself.',
  bk: v => +v ? v + '° of bank need ' + f2(1 / Math.cos(v * D2R)) + ' g to stay level.' : 'Level flight, 1 g.', pl: v => v + ' kt: ' + (E.lim && E.gz > 8.8 ? 'the computers stop at 9 g.' : 'the wing gives no more than ' + f1(E.gz) + ' g.'), p0: 'Stick released, 1 g.',
  sb1: 'Braking: ailerons up, flaperons down, rudders outward.', sb0: 'Surfaces back to normal.', rc1: 'The two doors on the back are open. The boom of the tanker plugs in here.', rc0: 'Receptacle closed.', re1: 'Fuel flows in through the receptacle and is spread to all tanks.', re2: 'All tanks full: 8200 kg.', ca1: 'The canopy opens in one piece, hinged at the rear.', ca0: 'Canopy closed and locked.',
  by1: 'Bays open: more drag, and a strong echo for every radar.', by0: 'Bays shut: clean again.', ex1: 'Two external tanks bring 3700 kg more fuel, but also drag in every minute of the flight.', ex0: 'Without external tanks.',
  rc: v => 'Echo area ' + v + ' m²: detection range ' + f0(100 * Math.pow(+v / 100, 0.25)) + ' % of the range for an airliner.',
  ca: v => { const c = cabin(+v * FT); return f0(v) + ' ft outside, the cabin is at about ' + f0(c.ft / 500) * 500 + ' ft.'; },
  s_p: 'Stick back: both stabilators go trailing edge up and the nozzles tilt the jet up. In flight the tail is pushed down and the nose rises.', s_l: 'Stick left: left aileron and flaperon up, right ones down, and the stabilators help.', s_0: 'Stick centred: the surfaces return to neutral.',
  sk: 'Hydraulic pressure is needed for the surfaces: start the engines first.'
};
function noteText() { const n = E.note; if (!n) return ''; if (/^fc[1-7]/.test(n.k) && Math.max(E.hyd[0], E.hyd[1]) < 1000) return 'The stick moves, but without hydraulic pressure the surfaces do not follow.'; const t = NOTES[n.k]; return typeof t === 'function' ? t(n.v) : (t || ''); }

/* ---------- Betriebszustand einstellen ---------- */
const FLY = {
  cruise: { kt: 350, ft: 15000, thr: 72 }, fast: { kt: 420, ft: 5000, thr: 85 }, gear: { kt: 220, ft: 3000, flap: 'HALF', gear: 1, thr: 70 }, slow: { kt: 150, ft: 15000, man: 'alpha', alpha: 15, thr: 100 },
  approach: { kt: 137, ft: 900, flap: 'FULL', gear: 1, thr: 74, man: 'approach' }, trans: { mach: 0.85, ft: 40000, thr: 85 }, high: { mach: 1.5, ft: 55000, thr: 100 }
};
function setRun(r) {
  if (r == null) return; AC.m0 = 25000; S.pull = 0; S.refuel = false; S.off.set(0, 0, 0); S.stick = null; S.act = r;
  const n = E.noteN; if (r === 'off') coldState(E); else if (r === 'idle') idleState(E); else { flyState(E, FLY[r]); if (r === 'approach') onSpeed(); }
  if (S.hud === 'fuel') E.fuelX = 60; if (r === 'approach' || r === 'gear') E.sw.land = true; E.note = null; E.noteN = n + 1;
}
/* Fahrt, die bei der jetzigen Masse 12° Anstellwinkel ergibt */
const AOA_APP = 12;
function onSpeed() { const q = AC.m0 * G0 / (AC.S * clOf(AOA_APP, 'FULL')); E.tas = Math.sqrt(2 * q / isaRho(E.alt)); E.sbkTo = 0; for (let i = 0; i < 300; i++) stepSim(E, 1 / 60); }
const need = k => { const f = FLY[k]; if (!f || S.act !== k || !E.fly) setRun(k); };

/* ---------- Befehle für Knöpfe in Lektionen ---------- */
const ACT = {
  preset(a) { runPreset(a); }, motion(a) { S.motion = a; S.pause = false; syncRun(true); }, cam(a) { goView(a); }, tab(a) { Rahmen.show(a); },
  run(a) { setRun(a); }, seq(a) {
    if (a === 'start') { if (E.fly || E.e[0].run || E.e[1].run) setRun('off'); } else if (a === 'stop') { if (E.fly || !E.e[0].run) setRun('idle'); } else if (a === 'check' || a === 'ab') { if (E.fly || !E.e[0].run || !E.e[1].run) setRun('idle'); } else if (a === 'turn') setRun('fast'); else if (a === 'accel' || a === 'cruise') setRun('trans'); else if (a === 'nose') setRun('slow'); else setRun('cruise');
    S.stick = null; runSeq(E, a);
  },
  skin(a) { S.skin = +a; applyVis(); syncView(); }, cut(a) { S.cut = a === '1'; applyVis(); syncView(); }, part(id, v) { byId[id].on = v === '1'; applyVis(); }, ovr(a) { S.ovr = a; syncView(); },
  can(a) { if (E.fly) return; E.canTo = +a; say(E, 'ca' + a); if (a === '1' && S.lesson >= 0) goView('nose'); },
  gear(a) { if (!E.fly) { say(E, 'gg'); return; } E.gearTo = +a; say(E, a === '1' ? 'gd' : 'gu'); }, sbk(a) { E.sbkTo = +a; say(E, 'sb' + a); }, rcp(a) { E.rcpTo = +a; if (a === '0') S.refuel = false; say(E, 'rc' + a); if (a === '1') { S.pv = 1; S.lblIds = ['refuelling-receptacle']; goView('receptacle'); } },
  bay(a) { E.seq = null; E.bayTo = E.sideTo = +a; say(E, 'by' + a); }, ext(a) { E.ext = a === '1'; say(E, 'ex' + a); }, rcs(a) { S.rcs = +a; say(E, 'rc', a); }, tv(a) { E.tvOn = a === '1'; say(E, 'tv' + a); },
  alpha(a) { E.seq = null; if (!E.fly || E.man !== 'alpha') { const t = E.tvOn; need('slow'); E.man = 'alpha'; E.tvOn = t; } E.thr = +a > 25 ? [150, 150] : [100, 100]; E.aCmd = +a; say(E, 'al', a); }, mass(a) { need('approach'); AC.m0 = +a * 1000; onSpeed(); say(E, 'ma', a); },
  mach(a) { need('trans'); E.seq = null; E.holdV = true; E.man = 'level'; E.tas = +a * sound(E.alt); E.thr = +a > 1.7 ? [150, 150] : +a > 1 ? [100, 100] : [90, 90]; say(E, S.ovr === 'intake' ? 'mi' : S.ovr === 'stab' ? 'ms' : 'mc', a); },
  alt(a) { need('high'); E.alt = +a * FT; E.tas = Math.min(1.5 * sound(E.alt), tasOfCas(330 * KT, E.alt)); for (let i = 0; i < 200; i++) stepSim(E, 1 / 60); say(E, 'ca', a); },
  bank(a) { need('fast'); E.seq = null; E.bankTo = +a; E.gCmd = 1 / Math.cos(+a * D2R); E.thr = [85, 85]; say(E, 'bk', a); }, fullroll() { need('cruise'); E.seq = null; E.man = 'roll'; E.bankTo = 360; say(E, 'ro5'); },
  stick(x, y) { E.seq = null; if (E.fly) return; if (Math.max(E.hyd[0], E.hyd[1]) < 1000) say(E, 'sk'); else say(E, +y ? 's_p' : +x ? 's_l' : 's_0'); S.stick = [+x, +y]; },
  pull(a) { if (!+a) { S.pull = 0; E.gCmd = 1; E.bankTo = 0; say(E, 'p0'); return; } need('fast'); S.pull = +a; E.seq = null; E.tas = tasOfCas(+a * KT, E.alt); E.gCmd = 12; E.thr = [150, 150]; for (let i = 0; i < 240; i++) stepSim(E, 1 / 60); say(E, 'pl', a); },
  thr(a) { E.seq = null; if (!E.e[0].run || !E.e[1].run) setRun('idle'); E.thr = [+a, +a]; },
  hyd(i, v) { if (i === '0') E.hydOn = [v === '1', v === '1']; else { E.hydOn = [true, true]; if (v === '0') E.hydOn[+i - 1] = false; } say(E, v === '1' ? 'hy1' : i === '0' ? 'hyb' : 'hy0', i); },
  gen(i, v) { if (i === '0') E.gen = [v === '1', v === '1']; else { E.gen = [true, true]; E.gen[+i - 1] = v === '1'; } say(E, v === '1' ? 'ge1' : i === '0' ? 'geb' : 'ge0', i); },
  fill() { if (!E.rcpTo) ACT.rcp('1'); E.thr = [72, 72]; S.refuel = true; say(E, 're1'); }
};
/* Bewegungen, die nicht im Rechenkern stecken: Knüppel am Boden, Schräglage zum Ziehen, Betankung */
function moveExtra(dt) {
  if (S.stick) { const k = Math.min(1, dt * 5); E.stX += (S.stick[0] - E.stX) * k; E.stY += (S.stick[1] - E.stY) * k; }
  if (S.pull) { E.bankTo = Math.acos(1 / Math.max(1.02, E.gz)) / D2R; }
  if (S.refuel && E.rcp > 0.95) { let full = true; E.fuel.forEach((v, i) => { E.fuel[i] = Math.min(TANKS[i], v + TANKS[i] * dt / 12); if (E.fuel[i] < TANKS[i] - 12) full = false; }); if (full) { S.refuel = false; say(E, 're2'); } }
}
function act(cmd) { const q = cmd.split(':'); if (S.pv && ['thr', 'alpha', 'cam'].indexOf(q[0]) >= 0) { S.pv = null; S.lblIds = S.base.labels || []; goCam(S.base.cam, S.base.wide); } if (ACT[q[0]]) ACT[q[0]](q[1], q[2]); dirty = true; syncRun(true); drawCharts(true); }

/* ---------- Anzeigen im Reiter Fly: [Schlüssel, Name, Einheit, von, bis, grüner Bereich, rote Marke, Wert, Text, warm] ---------- */
const eng = (i, k) => () => E.e[i][k], total = () => E.fuel.reduce((a, b) => a + b, 0);
const GAUGES = [
  ['kt', 'Speed', 'kt', 0, 750, null, null, () => E.cas || 0, f0], ['mach', 'Mach', '', 0, 2.4, null, null, () => E.M || 0, f2], ['alt', 'Alt', 'ft', 0, 60000, null, null, () => E.alt / FT, v => f0(v / 50) * 50],
  ['aoa', 'AoA', '°', 0, 65, [11, 13], null, () => E.alpha, f1], ['g', 'Load', 'g', 0, 10, null, 9, () => E.gz, f1], ['fu', 'Fuel', 'kg', 0, 8200, null, null, total, f0],
  ['a1', 'N2 L', '%', 0, 105, null, null, eng(0, 'n2'), f0], ['a2', 'EGT L', '°C', 0, 950, null, null, eng(0, 'egt'), v => f0(v / 5) * 5, 1], ['a3', 'Noz L', '%', 0, 100, null, null, eng(0, 'noz'), f0],
  ['b1', 'N2 R', '%', 0, 105, null, null, eng(1, 'n2'), f0], ['b2', 'EGT R', '°C', 0, 950, null, null, eng(1, 'egt'), v => f0(v / 5) * 5, 1], ['b3', 'Noz R', '%', 0, 100, null, null, eng(1, 'noz'), f0]
];
const GAUGES2 = [['volts', 'Bus', 'V', 0, 300, [260, 280], null, () => E.volts, f0], ['h1', 'Hyd 1', 'psi', 0, 4800, [3800, 4200], null, () => E.hyd[0], v => f0(v / 50) * 50], ['h2', 'Hyd 2', 'psi', 0, 4800, [3800, 4200], null, () => E.hyd[1], v => f0(v / 50) * 50]];
const w1 = (k, i) => () => E.warn[k] && E.warn[k][i];
const CHIPS = [['APU', 0, () => E.apu > 0.05], ['Afterburner', 0, () => E.e.some(e => e.ab > 0.02)], ['Braking', 0, () => E.sbk > 0.02], ['Bays open', 0, () => E.bay > 0.02 || E.side > 0.02], ['Vectoring', 0, () => E.fly && Math.abs(E.tv) > 1], ['G LIMIT', 1, () => E.lim && E.gz > 8.8], ['ENG 1 FAIL', 1, () => E.e[0].fail], ['ENG 2 FAIL', 1, () => E.e[1].fail], ['HYD 1', 1, w1('hyd', 0)], ['HYD 2', 1, w1('hyd', 1)], ['GEN 1', 1, w1('gen', 0)], ['GEN 2', 1, w1('gen', 1)], ['FUEL LOW', 1, () => E.warn.fuel], ['GEAR SPEED', 1, () => E.warn.gearV]];
const SWS = [
  ['Battery', () => E.bat, v => { E.bat = v; }], ['Generator 1', () => E.gen[0], v => { E.gen[0] = v; }], ['Generator 2', () => E.gen[1], v => { E.gen[1] = v; }], ['Hydraulics 1', () => E.hydOn[0], v => { E.hydOn[0] = v; }], ['Hydraulics 2', () => E.hydOn[1], v => { E.hydOn[1] = v; }],
  ['Landing gear down', () => !!E.gearTo, v => { ACT.gear(v ? '1' : '0'); }], ['Brake with the surfaces', () => !!E.sbkTo, v => { E.sbkTo = +v; }], ['Main weapon bays', () => !!E.bayTo, v => { E.bayTo = +v; }], ['Side weapon bays', () => !!E.sideTo, v => { E.sideTo = +v; }], ['Thrust vectoring', () => E.tvOn, v => { E.tvOn = v; }], ['Refuelling receptacle', () => !!E.rcpTo, v => { E.rcpTo = +v; if (!v) S.refuel = false; }], ['External tanks', () => !!E.ext, v => { E.ext = v; }],
  ['Canopy open', () => !!E.canTo, v => { if (!E.fly) E.canTo = +v; }], ['Position lights', () => E.sw.nav, v => { E.sw.nav = v; }], ['Anti-collision lights', () => E.sw.strobe, v => { E.sw.strobe = v; }], ['Formation lights', () => E.sw.form, v => { E.sw.form = v; }], ['Landing light', () => E.sw.land, v => { E.sw.land = v; }]
];
const gEl = [], cEl = [], swEl = [], running = () => E.e[0].run || E.e[1].run || E.e.some(e => e.crank) || (E.seq && E.seq.n === 'start');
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
  rng('thr', v => { E.e.forEach((g, i) => { if (g.run) E.thr[i] = Math.max(5, v); }); if (E.fly && E.man !== 'alpha') { E.holdV = false; E.man = 'level'; } }); rng('stx', v => { S.stick = null; if (E.fly) { E.bankTo = v * 0.8; E.gCmd = Math.min(9, 1 / Math.cos(E.bankTo * D2R)); } else E.stX = v / 100; }); rng('sty', v => { S.stick = null; S.pull = 0; if (E.fly) { if (E.man === 'alpha') E.aCmd = clamp(20 + v * 0.4, 0, 60); else E.gCmd = v >= 0 ? 1 + v / 100 * 8 : 1 + v / 100 * 2; } else E.stY = v / 100; }); rng('ped', v => { E.ped = v / 100; });
  $('startBtn').addEventListener('click', () => { if (running() && !E.fly) act('seq:stop'); else act('seq:start'); }); $('checkBtn').addEventListener('click', () => act('seq:check')); $('accBtn').addEventListener('click', () => act('seq:accel')); $('failBtn').addEventListener('click', () => act('seq:fail'));
}
const pct = (el, f) => { el.style.width = clamp(f, 0, 1) * 100 + '%'; };
const setSeg = (id, key, val) => $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset[key] === String(val) ? 'true' : 'false'));
const setRange = (id, v) => { const el = $(id); if (document.activeElement !== el && +el.value !== v) el.value = v; };
const kN = v => f0((v || 0) / 1000), k50 = v => f0(v / 50) * 50;
/* Anzeige im Bild: Kopfzeile und Zeilen [Name, Wert, Wert 2] je nach Lektion */
function hudRows() {
  const e = E.e, two = (n, k, f) => [n, f(e[0][k]), f(e[1][k])];
  if (S.hud === 'eng') return [['Engine', '1', '2'], two('N2 %', 'n2', f0), two('EGT °C', 'egt', v => f0(v / 5) * 5), two('Nozzle %', 'noz', f0), two('Thrust kN', 'thr', f0), two('Fuel kg/h', 'ff', v => f0(v / 50) * 50)];
  if (S.hud === 'fuel') return [['Forward', f0(E.fuel[0]) + ' kg', null], ['Left feed', f0(E.fuel[1]) + ' kg', null], ['Right feed', f0(E.fuel[2]) + ' kg', null], ['Aft', f0(E.fuel[3]) + ' kg', null], ['Wings', f0(E.fuel[4] + E.fuel[5]) + ' kg', null], ['Flow kg/h', k50(e[0].ff + e[1].ff), null]];
  if (S.hud === 'hyd') return [['System', '1', '2'], ['psi', k50(E.hyd[0]), k50(E.hyd[1])]];
  if (S.hud === 'elec') return [['Generators', e[0].n2 > 55 && E.gen[0] ? 'on' : 'off', e[1].n2 > 55 && E.gen[1] ? 'on' : 'off'], ['Bus volts', f0(E.volts), null]];
  if (S.hud === 'gear') return [['Landing gear', E.gear > 0.999 ? 'down' : E.gear < 0.001 ? 'up' : 'moving', null], ['Drag kN', E.D ? f1(E.D.sum / 1000) : '0', null]];
  if (S.hud === 'bays') return [['Weapon bays', E.bay > 0.99 || E.side > 0.99 ? 'open' : E.bay + E.side < 0.01 ? 'shut' : 'moving', null], ['External tanks', E.ext ? '2' : 'none', null], ['Drag kN', E.D ? f1(E.D.sum / 1000) : '0', null]];
  if (S.hud === 'air') return [['Total pressure', '', null], ['One shock', f0(normRec(E.M) * 100) + ' %', null], ['Two shocks', f0(caretRec(E.M) * 100) + ' %', null]];
  if (S.hud === 'cab') { const c = cabin(E.alt); return [['Outside', f0(c.pa) + ' hPa', null], ['Cabin', f0(c.pc) + ' hPa', null], ['Cabin altitude', f0(c.ft / 500) * 500 + ' ft', null]]; }
  const r = [['AoA', f1(E.alpha) + '°', null], ['Load factor', f1(E.gz) + ' g', null]], a = S.act; if (a === 'trans') r.push(['Thrust kN', kN(E.Th), null], ['Drag kN', kN(E.D && E.D.sum), null]); if (a === 'fast') r.push(['Bank', f0(E.bank) + '°', null], ['Radius', E.rad ? f0(E.rad / 50) * 50 + ' m' : 'straight', null], ['Turn rate', f1(E.om) + '°/s', null]); if (a === 'slow') r.push(['Jet angle', f0(E.tv) + '°', null], ['Stabilators', f0(E.stab[0]) + '°', null]); if (a === 'cruise') r.push(['Drag kN', kN(E.D && E.D.sum), null]); if (a === 'approach') r.push(['Mass', f1(AC.m0 / 1000) + ' t', null]); return r;
}
let runT = 0, lastNote = -1, hudKey = '';
/* Anzeigen und Bedienelemente an den Zustand angleichen (höchstens zehnmal je Sekunde) */
function syncRun(force) {
  const now = performance.now(); if (!force && now - runT < 100) return; runT = now;
  gEl.forEach(q => { const g = q.g, v = g[7](); q.v.textContent = g[8](v); pct(q.i, (v - g[3]) / (g[4] - g[3])); });
  CHIPS.forEach((c, i) => { const on = !!c[2](); cEl[i].className = on ? (c[1] ? 'on w' : 'on') : ''; cEl[i].hidden = !!c[1] && !on; });
  const st = E.e.some(g => g.crank), rn = E.e.some(g => g.run), ph = $('phase'); ph.textContent = E.fly ? 'Flying' : st ? 'Starting' : rn ? 'Running' : E.e.some(g => g.n2 > 1) ? 'Running down' : 'Off'; ph.className = 'pill' + (st ? ' start' : rn ? ' run' : '');
  $('startBtn').textContent = running() && !E.fly ? 'Shut down' : E.fly ? 'Start on the ground' : 'Start engines';
  if (E.noteN !== lastNote) { lastNote = E.noteN; const t = noteText(); document.querySelectorAll('#runNote,[data-note]').forEach(n => { n.textContent = t; }); }
  setSeg('flySeg', 'f', E.fly ? S.act : ''); setSeg('flapSeg', 'k', E.flap); setSeg('motSeg', 'm', S.pause ? 'hold' : S.motion);
  setRange('thr', Math.round(E.thr[1])); $('thrOut').textContent = E.thr[1] < 1 ? 'off' : E.thr[1] < 8 ? 'idle' : E.thr[1] > 100.5 ? 'afterburner' : E.thr[1] > 99 ? 'MIL' : f0(E.thr[1]) + ' %';
  const dir = (v, a, b) => Math.abs(v) < 0.02 ? 'centred' : Math.round(Math.abs(v) * 100) + ' % ' + (v > 0 ? a : b);
  if (E.fly) { setRange('stx', Math.round(E.bankTo / 0.8)); $('stxOut').textContent = f0(E.bank) + '° bank'; $('styOut').textContent = E.man === 'alpha' ? f0(E.alpha) + '° AoA' : f1(E.gz) + ' g'; if (E.man !== 'alpha') setRange('sty', Math.round(E.gCmd >= 1 ? Math.min(100, (E.gCmd - 1) / 8 * 100) : (E.gCmd - 1) * 50)); } else { setRange('stx', Math.round(E.stX * 100)); setRange('sty', Math.round(E.stY * 100)); $('stxOut').textContent = dir(E.stX, 'right', 'left'); $('styOut').textContent = dir(E.stY, 'back', 'forward'); }
  setRange('ped', Math.round(E.ped * 100)); $('pedOut').textContent = dir(E.ped, 'right', 'left'); SWS.forEach((w, i) => { swEl[i].checked = w[1](); });
  const hud = $('hud'); hud.hidden = !S.hud;
  if (S.hud) {
    const w = []; if (E.e[0].fail) w.push('Engine 1 failed'); if (E.lim && E.gz > 8.8) w.push('Load factor limit'); if (S.hud === 'hyd' && E.warn.hyd && E.warn.hyd.some(Boolean)) w.push('Hydraulic pressure low'); if (S.hud === 'elec' && E.volts < 250) w.push('On battery'); if (E.warn.fuel) w.push('Fuel low'); if (E.buf > 0.5 && S.hud === true) w.push('Buffet');
    const html = '<h4><b>' + (E.fly ? (S.act === 'trans' || S.act === 'high' ? 'Mach ' + f2(E.M) : f0(E.cas) + ' kt') : 'On the ground') + '</b><span>' + (E.fly ? f0(E.alt / FT / 100) * 100 + ' ft' : '') + '</span></h4>' + hudRows().map(r => '<div class="hr"><span>' + r[0] + '</span><b' + (r[2] == null ? ' class="w2"' : '') + '>' + r[1] + '</b>' + (r[2] == null ? '' : '<b>' + r[2] + '</b>') + '</div>').join('') + '<p>' + w.join(' · ') + '</p>';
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
function drawLift(cv) {
  const A = axes(cv, 0, 65, 0, 2, [0, 10, 20, 30, 40, 50, 60], [0, 0.5, 1, 1.5, 2], 'angle of attack °', 'CL'); A.line(a => clOf(a, 'AUTO', false), '#8c9cab', 2.2); A.line(a => clOf(a, 'AUTO'), A.t.text, 2.8);
  A.txt('with vortices', 26, 1.62, A.t.text, 'right'); A.txt('without', 64, 0.62, '#8c9cab', 'right'); if (E.fly) A.dot(E.alpha, clOf(Math.max(0, E.alpha), 'AUTO'), f1(E.alpha) + '°', E.alpha < 24);
}
function drawDrag(cv) {
  const h = E.fly ? E.alt : 12192, W = AC.m0 * G0, F = { clean: 1, gear: 0, sbk: E.sbk, flap: 'AUTO' }, D = M => { const q = 0.5 * isaRho(h) * Math.pow(M * sound(h), 2), cl = W / (q * AC.S), c = cdParts(F, cl, M); return { t: q * AC.S * (c.zero + c.par + c.ind + c.add) / 1000, i: q * AC.S * c.ind / 1000 }; };
  const A = axes(cv, 0.6, 2.4, 0, 160, [0.8, 1, 1.2, 1.4, 1.6, 1.8, 2, 2.2], [0, 40, 80, 120, 160], 'Mach', 'kN'); A.x.fillStyle = 'rgba(245,166,35,.13)'; A.x.fillRect(A.X(0.85), A.Y(160), A.X(1.1) - A.X(0.85), A.Y(0) - A.Y(160));
  A.line(M => 2 * abThr(h, M), '#e5532d', 2.2); A.line(M => 2 * milThr(h, M), '#e5532d', 1.8, null, null, 1); A.line(M => D(M).i, '#3aa0f0', 1.8); A.line(M => D(M).t, A.t.text, 2.8);
  A.txt('thrust, afterburner', 1.5, 2 * abThr(h, 1.5) + 7, '#e5532d', 'right'); A.txt('thrust without', 1.5, 2 * milThr(h, 1.3) + 6, '#e5532d', 'right'); A.txt('drag', 2.2, D(2.2).t - 22, A.t.text); A.txt('induced', 2.38, D(2.2).i + 6, '#3aa0f0', 'right'); if (E.fly) A.dot(E.M, D(E.M).t, 'Mach ' + f2(E.M), true);
}
/* Reichweite eines Radars über der Rückstrahlfläche: vierte Wurzel. 100 m² sind 100 % */
function drawRange(cv) {
  const A = axes(cv, -4, 2, 0, 100, [], [0, 25, 50, 75, 100], 'echo area m²', 'range %'), R = l => 100 * Math.pow(10, (l - 2) / 4); [['0.0001', -4], ['0.01', -2], ['1', 0], ['100', 2]].forEach(q => A.txt(q[0], q[1], -7, A.t.muted, q[1] === -4 ? 'left' : q[1] === 2 ? 'right' : 'center'));
  A.line(R, A.t.text, 2.8); const l = Math.log10(S.rcs); A.x.strokeStyle = A.t.prim; A.x.setLineDash([3 * A.k, 3 * A.k]); A.x.beginPath(); A.x.moveTo(A.X(l), A.Y(0)); A.x.lineTo(A.X(l), A.Y(R(l))); A.x.lineTo(A.X(-4), A.Y(R(l))); A.x.stroke(); A.x.setLineDash([]); A.dot(l, R(l), f0(R(l)) + ' %');
}
/* Wieviel Gesamtdruck bleibt: ein senkrechter Stoss gegen Schrägstoss mit senkrechtem Stoss dahinter */
function drawRec(cv) {
  const A = axes(cv, 1, 2.4, 60, 100, [1, 1.2, 1.4, 1.6, 1.8, 2, 2.2, 2.4], [60, 70, 80, 90, 100], 'Mach', '% of total pressure'); A.line(m => normRec(m) * 100, '#8c9cab', 2.2); A.line(m => caretRec(m) * 100, A.t.text, 2.8, CARET_M); A.txt('oblique, then normal', 2.36, 95, A.t.text, 'right'); A.txt('one normal shock', 1.55, 78, '#8c9cab', 'right'); if (E.fly && E.M >= 1) A.dot(E.M, caretRec(E.M) * 100, f0(caretRec(E.M) * 100) + ' %', true);
}
/* Kabinenhöhe über der Flughöhe; Zeit bis zum Verlust der Handlungsfähigkeit bei Druckverlust ohne Sauerstoff (übliche Lehrwerte) */
function drawCabin(cv) {
  const A = axes(cv, 0, 60, 0, 60, [0, 10, 20, 30, 40, 50, 60], [0, 20, 40, 60], 'flight altitude, 1000 ft', '1000 ft'); A.line(h => h, '#8c9cab', 1.8, null, null, 1); A.line(h => cabin(h * 1000 * FT).ft / 1000, A.t.text, 2.8); A.txt('outside', 59, 45, '#8c9cab', 'right'); A.txt('cabin', 59, 25, A.t.text, 'right');
  [[25, '3 to 5 min'], [35, '30 to 60 s'], [43, '9 to 15 s']].forEach(q => { A.x.fillStyle = '#e5532d'; A.x.beginPath(); A.x.arc(A.X(q[0]), A.Y(q[0]), 3.4 * A.k, 0, TAU); A.x.fill(); A.txt(q[1], q[0] - 1.8, q[0] + 0.6, '#e5532d', 'right'); }); A.txt('useful time without oxygen', 1.5, 53, '#e5532d'); if (E.fly) A.dot(E.alt / FT / 1000, cabin(E.alt).ft / 1000, f0(cabin(E.alt).ft / 500) * 500 + ' ft');
}
function drawTurn(cv) {
  const A = axes(cv, 0, 86, 0, 10, [0, 20, 40, 60, 80], [0, 2, 4, 6, 8, 10], 'bank °', 'n'); A.line(b => Math.min(10, 1 / Math.cos(b * D2R)), A.t.text, 2.8, 0, 84.2); A.x.setLineDash([4 * A.k, 3 * A.k]); A.x.strokeStyle = '#d6362c'; A.x.beginPath(); A.x.moveTo(A.X(0), A.Y(9)); A.x.lineTo(A.X(86), A.Y(9)); A.x.stroke(); A.x.setLineDash([]); A.txt('limit 9 g', 2, 8.2, '#d6362c');
  const b = E.fly ? Math.abs(E.bank) : 0; A.dot(b, Math.min(10, 1 / Math.cos(Math.min(b, 83.7) * D2R)), f1(1 / Math.cos(Math.min(b, 83.7) * D2R)) + ' g');
}
function drawVn(cv) {
  const h = E.fly ? E.alt : 1524, lim = kt => 0.5 * isaRho(h) * Math.pow(tasOfCas(Math.max(20, kt) * KT, h), 2) * AC.S * CLMAX.AUTO / (AC.m0 * G0), A = axes(cv, 50, 600, 0, 10, [100, 200, 300, 400, 500], [0, 2, 4, 6, 8, 10], 'kt', 'g'); let vc = 100; while (lim(vc) < 9) vc += 2;
  A.x.fillStyle = 'rgba(31,143,95,.13)'; A.x.beginPath(); A.x.moveTo(A.X(50), A.Y(0)); for (let v = 50; v <= vc; v += 5) A.x.lineTo(A.X(v), A.Y(lim(v))); A.x.lineTo(A.X(vc), A.Y(9)); A.x.lineTo(A.X(600), A.Y(9)); A.x.lineTo(A.X(600), A.Y(0)); A.x.fill();
  A.line(lim, A.t.text, 2.8, 50, vc); A.line(() => 9, '#d6362c', 2.6, vc, 600); A.x.setLineDash([3 * A.k, 3 * A.k]); A.x.strokeStyle = A.t.muted; A.x.beginPath(); A.x.moveTo(A.X(vc), A.Y(9)); A.x.lineTo(A.X(vc), A.Y(0)); A.x.stroke(); A.x.setLineDash([]); A.txt('corner speed ' + f0(vc / 5) * 5, vc + 6, 0.5, A.t.muted); A.txt('stall', 100, 3.4, A.t.text); A.txt('structural limit', 595, 8.2, '#d6362c', 'right'); if (E.fly) A.dot(E.cas, E.gz, f1(E.gz) + ' g', E.gz < 8.5);
}
let chartT = 0;
function drawCharts(force) { const now = performance.now(); if (!force && now - chartT < 120) return; chartT = now; const F = { lift: drawLift, drag: drawDrag, turn: drawTurn, vn: drawVn, rng: drawRange, rec: drawRec, cab: drawCabin }; document.querySelectorAll('.chart').forEach(c => { if (c.offsetParent === null) return; for (const k in F) if (c.classList.contains(k)) F[k](c); }); }

/* ---------- Bildschirme im Cockpit: links Schächte und Lenkwaffen, rechts Radar, Mitte Lage, unten Steuerflächen, oben schmal Triebwerke und Fluglage, Frontsichtanzeige ---------- */
let panelT = 0, panelKey = '';
const G_ = '#46f07a', Y_ = '#ffd23c', R_ = '#ff4a3c';
const TX = x => (t, a, b, s, c, al) => { x.font = '600 ' + s + 'px "Barlow Condensed", Arial, sans-serif'; x.fillStyle = c || G_; x.textAlign = al || 'center'; x.fillText(t, a, b); };
function drawFcs(x, W) {
  const t = TX(x); t('FCS', 256, 52, 34); const row = (n, a, b, y) => { t(n, 256, y, 32); t(f0(a) + '°', 130, y, 40); t(f0(b) + '°', 382, y, 40); }; t('L', 130, 92, 30, '#8fd8a8'); t('R', 382, 92, 30, '#8fd8a8');
  row('LEF', E.lef, E.lef, 140); row('FLAP', E.fla[0], E.fla[1], 192); row('AIL', E.ail[0], E.ail[1], 244); row('RUD', E.rud[0], E.rud[1], 296); row('STAB', E.stab[0], E.stab[1], 348);
  t('G ' + f1(E.gz), 130, 420, 36); t('AOA ' + f1(E.alpha), 372, 420, 36); [0, 1].forEach(i => { if (E.warn.hyd && E.warn.hyd[i]) t('HYD ' + (i + 1), 130 + i * 250, 478, 34, Y_); });
}
const TGT = [[-0.3, 0.55, 0.02, -0.03], [0.25, 0.8, -0.015, -0.02], [0.5, 0.35, 0.01, 0.015]];
function drawRad(x, W, tm) {
  const t = TX(x); x.strokeStyle = 'rgba(70,240,122,.45)'; x.lineWidth = 2; x.strokeRect(56, 60, 400, 380); for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(56, 60 + 95 * i); x.lineTo(456, 60 + 95 * i); x.stroke(); }
  const s = 256 + Math.sin(tm * 0.9) * 0.57 * 200; x.strokeStyle = G_; x.lineWidth = 4; x.beginPath(); x.moveTo(s, 432); x.lineTo(s, 412); x.stroke(); if (E.fly) TGT.forEach(q => { x.fillStyle = G_; x.fillRect(256 + q[0] * 200 - 11, 440 - q[1] * 380 - 5, 22, 10); }); t('SEARCH', 120, 46, 32); t('80', 480, 82, 32); t(E.fly ? 'M ' + f2(E.M) : 'STBY', 256, 482, 34);
  const y = 250 + Math.sin(E.bank * D2R) * 0; x.save(); x.translate(256, y); x.rotate(-E.bank * D2R); x.strokeStyle = '#5fd6ff'; x.lineWidth = 3; x.beginPath(); x.moveTo(-150, 0); x.lineTo(-40, 0); x.moveTo(40, 0); x.lineTo(150, 0); x.stroke(); x.restore();
}
function drawSit(x, W, tm) {
  const t = TX(x); x.fillStyle = '#071019'; x.fillRect(0, 0, W, W); x.strokeStyle = 'rgba(120,160,190,.55)'; x.lineWidth = 2; [80, 160, 240].forEach(r => { x.beginPath(); x.arc(256, 330, r, 0, TAU); x.stroke(); }); x.fillStyle = 'rgba(70,240,122,.10)'; x.beginPath(); x.moveTo(256, 330); x.arc(256, 330, 240, -PI / 2 - 1, -PI / 2 + 1); x.fill();
  if (E.fly) TGT.forEach((q, i) => { const r = q[1] * 240, a = -PI / 2 + q[0] * 1.2, px = 256 + Math.cos(a) * r, py = 330 + Math.sin(a) * r; x.fillStyle = i === 1 ? '#5fd6ff' : Y_; x.beginPath(); if (i === 1) x.arc(px, py, 11, 0, TAU); else { x.moveTo(px, py + 13); x.lineTo(px - 12, py - 9); x.lineTo(px + 12, py - 9); } x.fill(); });
  x.fillStyle = '#fff'; x.beginPath(); x.moveTo(256, 306); x.lineTo(276, 352); x.lineTo(256, 343); x.lineTo(236, 352); x.fill(); t('SITUATION', 256, 44, 32, '#cfe0ea'); t('360', 256, 86, 28, '#cfe0ea'); t('40 NM', 450, 490, 28, '#8fb0c4');
}
function drawStores(x) {
  const t = TX(x); t('STORES', 256, 46, 34); x.strokeStyle = 'rgba(70,240,122,.6)'; x.lineWidth = 3; x.beginPath(); [[256, 66], [300, 190], [430, 320], [430, 360], [320, 380], [330, 440], [182, 440], [192, 380], [82, 360], [82, 320], [212, 190]].forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.stroke();
  [-1, 1].forEach(s => { [14, 32, 50].forEach(k => { x.fillStyle = E.bay > 0.9 ? Y_ : G_; x.fillRect(256 + s * k - 4, 230, 8, 90); }); x.fillStyle = E.side > 0.9 ? Y_ : G_; x.fillRect(256 + s * 92 - 4, 236, 8, 74); }); t('BAYS ' + (E.bay > 0.02 || E.side > 0.02 ? 'OPEN' : 'SHUT'), 256, 486, 36, E.bay > 0.02 || E.side > 0.02 ? Y_ : G_); t('GUN 480', 420, 120, 28);
}
function drawEngS(x, W) { const t = TX(x), e = E.e, c = '#e6f2ea'; [['N2', 'n2', f0], ['EGT', 'egt', f0], ['NOZ', 'noz', f0]].forEach((q, i) => { const y = 42 + i * 44; t(q[0], 128, y, 24, '#9fb4a8'); t(q[2](e[0][q[1]]), 48, y, 38, c); t(q[2](e[1][q[1]]), 208, y, 38, c); }); t('FUEL ' + f0(total() / 10) * 10 + ' KG', 128, 176, 32, c); }
function drawAtt(x, W) { const t = TX(x); x.save(); x.beginPath(); x.rect(48, 8, 160, 176); x.clip(); x.translate(128, 96); x.rotate(-E.bank * D2R); const y = clamp(E.pit * 3.2, -85, 85); x.fillStyle = '#2f74c0'; x.fillRect(-200, -300, 400, 300 + y); x.fillStyle = '#7a5532'; x.fillRect(-200, y, 400, 300); x.fillStyle = '#fff'; x.fillRect(-200, y - 1.5, 400, 3); x.restore(); x.fillStyle = Y_; x.fillRect(80, 94, 34, 5); x.fillRect(142, 94, 34, 5); x.fillRect(125, 93, 6, 6); }
function drawHud(x, W) {
  const t = TX(x); x.lineWidth = 4; x.strokeStyle = G_; if (E.volts < 150 || !(E.e[0].run || E.e[1].run)) return;
  t(f0(E.cas > 30 ? E.cas : 0), 92, 200, 46); x.strokeRect(38, 158, 108, 56); t(f0(E.alt / FT / 10) * 10, 422, 200, 46); x.strokeRect(354, 158, 136, 56); t('α ' + f1(E.alpha), 88, 258, 34); t('M ' + f2(E.M || 0), 88, 296, 34); t('G ' + f1(E.gz), 88, 334, 34);
  const pp = 26, cx = 256, cy = 200, gy = E.gam / D2R; x.save(); x.beginPath(); x.rect(150, 60, 212, 400); x.clip(); x.translate(cx, cy); x.rotate(-E.bank * D2R); for (let p = -15; p <= 15; p += 5) { const y = -(p - E.pit) * pp * 0.55; x.setLineDash(p < 0 ? [12, 9] : []); x.beginPath(); const w = p ? 74 : 150; x.moveTo(-w, y); x.lineTo(-26, y); x.moveTo(26, y); x.lineTo(w, y); x.stroke(); if (p) t(Math.abs(p), w + 16, y + 10, 24); } x.setLineDash([]); x.restore();
  const vy = cy + clamp((E.pit - gy) * pp * 0.55, -100, 190); x.beginPath(); x.arc(cx, vy, 11, 0, TAU); x.moveTo(cx - 34, vy); x.lineTo(cx - 11, vy); x.moveTo(cx + 11, vy); x.lineTo(cx + 34, vy); x.moveTo(cx, vy - 11); x.lineTo(cx, vy - 26); x.stroke();
  x.beginPath(); for (let i = -2; i < 3; i++) { x.moveTo(cx + i * 38, 40); x.lineTo(cx + i * 38, 54); } x.stroke(); t('360', cx, 32, 30);
}
function drawPanel(force) {
  const now = performance.now(); if (!force && now - panelT < 160) return; if (!P_PAN.g.visible || (!force && camera.position.distanceTo(controls.target) > 12)) return;
  const key = [E.cas, E.alt / 5, E.alpha * 5, E.gz * 10, E.bank, E.pit * 4, E.lef, E.tef, E.ail[0], E.ail[1], E.rud[0], E.rud[1], E.stab[0], E.stab[1], E.e[0].n2, E.e[1].n2, E.e[0].egt / 4, E.e[1].egt / 4, E.e[0].noz, total() / 5, E.volts, E.bay * 9, E.side * 9,  E.fly ? tAnim * 5 : 0].map(v => Math.round(v || 0)).join() + JSON.stringify(E.warn); if (!force && key === panelKey) return; panelKey = key; panelT = now;
  const on = E.volts > 150, F = [drawStores, drawRad, drawSit, drawFcs, drawEngS, drawAtt, drawHud]; SCR.cv.forEach((c, i) => { const x = c.getContext('2d'), W = c.width; x.setTransform(1, 0, 0, 1, 0, 0); if (i === 6) { x.clearRect(0, 0, W, W); x.fillStyle = '#000'; x.fillRect(0, 0, W, W); } else { x.fillStyle = '#04090a'; x.fillRect(0, 0, W, W); } if (on) F[i](x, W, tAnim); SCR.tex[i].needsUpdate = true; }); dirty = true;
}
