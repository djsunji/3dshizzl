/* F/A-18C, Teil 50: Reiter Fly. Triebwerke und Flugzustand bedienen, Anzeigen, Meldungen, Anzeige im Bild, Diagramme, Bildschirme im Cockpit.
   Der Zustand E kommt aus dem Rechenkern (00-rechnen.js). */
const E = newState();
let dirty = true;                       // das Bild muss neu gezeichnet werden
const S = { skin: 1, cut: false, labels: true, flows: true, motion: 'real', hud: false, ovr: '', pause: false, sel: null, lesson: -1, lblIds: [], pull: 0, off: V(0, 0, 0), offTo: null, act: '' };
const f0 = v => String(Math.round(v)), f1 = v => v.toFixed(1), f2 = v => v.toFixed(2);
const NOTES = {
  st1: 'Battery on, APU starting. It takes a few seconds to come up to speed.',
  st2: 'APU ready. Its compressed air turns engine 2 through the accessory gearbox.',
  st3: 'More than 10 % N2: throttle 2 to idle, fuel and ignition on. Watch the EGT.',
  st4: 'Engine 2 runs by itself. Generator 2 and hydraulic pump 2 are working.',
  st5: 'The same for engine 1.', st6: 'Engine 1 at idle. The APU is no longer needed and shuts down.', st7: 'Both engines at idle, 28 volts, 3000 psi in both hydraulic systems.',
  sd1: 'Both engines at idle for a while so that the turbines cool evenly.', sd2: 'Throttle 1 off: the fuel is shut, the engine runs down.', sd3: 'Throttle 2 off as well.', sd4: 'Engines off. The control surfaces have no pressure any more.',
  fc1: 'Stick back: both stabilators go trailing edge up.', fc2: 'Stick forward: trailing edge down.', fc3: 'Stick left: left aileron up, right aileron down, the stabilators move against each other.', fc4: 'Stick right: the other way round.',
  fc5: 'Left pedal: both rudders to the left.', fc6: 'Right pedal: both rudders to the right.', fc7: 'Speedbrake out.', fc8: 'Speedbrake in. Check complete.',
  ab1: 'Medium power: the nozzle has started to close.', ab2: 'MIL: maximum thrust without afterburner. The nozzle is nearly closed.', ab3: 'First stage of the afterburner. The nozzle opens at once.', ab4: 'Full afterburner: 78.7 kN per engine, nozzle wide open.', ab5: 'Afterburner off, the nozzle closes again.',
  ro1: 'Stick right: the aircraft rolls to 60° of bank.', ro2: 'Through level to 60° left. Watch the arrows change sides.', ro3: 'Back to level.', ro4: 'Wings level.', ro5: 'A full roll takes less than three seconds.',
  tu1: '60° of bank, 2 g: the weight in the seat doubles.', tu2: '75° of bank, 4 g: half the radius. The flaps move out by themselves.', tu3: '82° of bank, 7.5 g: the limit. Only full afterburner holds the speed.', tu4: 'Wings level again, 1 g.',
  ac1: 'Mach 0.8 at 36 000 ft.', ac2: 'Full afterburner. From Mach 0.9 the drag climbs steeply.', ac5: 'Thrust and drag are nearly equal: this is the maximum level speed.',
  in1: 'The fighter is ahead of you and to your left, slightly higher.', in2: 'It rocks its wings: you have been intercepted, follow me.', in3: 'It turns slowly onto the new heading. You follow.', in4: 'Steady on the new heading. Keep following.',
  in5: 'An abrupt climbing turn away from you, without crossing your path: you may proceed. Answer by rocking your wings.', in6: 'Landing gear down and steady landing light over an aerodrome: land here.',
  ef1: 'Cruise with both engines.', ef2: 'Engine 1 has failed. The nose yaws a little to the left, the rudders correct it.', ef3: 'Throttle 2 to MIL: one engine holds the speed.', ef4: 'Generator 1 and hydraulic pump 1 are off. The right side supplies everything.',
  hy0: v => 'System ' + v + ' has no pressure. The other one moves the surfaces alone.', hyb: 'No pressure at all: the control surfaces stay where they are.', hy1: 'Both systems have 3000 psi.',
  ge0: v => 'Generator ' + v + ' off: the other one supplies the whole aircraft.', geb: 'Both generators off. The batteries keep the flight controls alive for a short time.', ge1: 'Both generators on, 28 volts.',
  gu: 'Landing gear up. The doors close behind the wheels.', gd: 'Landing gear down. Compare the drag.', gg: 'On the ground the landing gear stays down: weight on wheels.',
  al: v => +v < 8 ? v + '°: attached flow, hardly any vortex.' : +v < 20 ? v + '°: the vortices form along the LEX.' : +v < 32 ? v + '°: strong vortices, a light buffet begins at the fins.' : v + '°: the vortices burst ahead of the fins. Strong buffet.',
  cm: v => v + '°: the computers have set both edges for this angle.', ma: v => v + ' t: ' + f0(E.cas) + ' kt give the same angle of attack of ' + f1(E.alpha) + '°.', mc: v => +v < 0.85 ? 'Mach ' + v + ': subsonic flow almost everywhere.' : +v < 1 ? 'Mach ' + v + ': a supersonic area over the wing ends in a shock wave.' : 'Mach ' + v + ': the pressure waves pile up to a cone with a half angle of ' + f0(Math.asin(1 / +v) / D2R) + '°.',
  bk: v => +v ? v + '° of bank need ' + f2(1 / Math.cos(v * D2R)) + ' g to stay level.' : 'Level flight, 1 g.', pl: v => v + ' kt: ' + (E.lim && E.gz > 7.3 ? 'the computers stop at 7.5 g.' : 'the wing gives no more than ' + f1(E.gz) + ' g.'), p0: 'Stick released, 1 g.',
  sb1: 'Speedbrake out: more drag, the lift stays.', sb0: 'Speedbrake in.', pr1: 'Refuelling probe out, on the right side of the nose.', pr0: 'Refuelling probe in.', fi: 'All tanks full: 4925 kg.', ca1: 'The canopy opens at the front.', ca0: 'Canopy closed and locked.', fo1: 'The outer wing panels fold up. The span shrinks to about 8.4 m.', fo0: 'Wings spread and locked.',
  fe0: 'Without the fences the burst vortices hit the fins at full strength. Early Hornets flew like this.', fe1: 'The small fences on the LEX break the vortex up a little, so the load on the fins falls.',
  s_p: 'Stick back: both stabilators go trailing edge up. In flight the tail is pushed down and the nose rises.', s_l: 'Stick left: left aileron up, right aileron down, and the stabilators help with a small difference.', s_0: 'Stick centred: the surfaces return to neutral, flaps and drooped ailerons stay at half.',
  sk: 'Hydraulic pressure is needed for the surfaces: start the engines first.'
};
function noteText() { const n = E.note; if (!n) return ''; if (/^fc[1-7]/.test(n.k) && Math.max(E.hyd[0], E.hyd[1]) < 1000) return 'The stick moves, but without hydraulic pressure the surfaces do not follow.'; const t = NOTES[n.k]; return typeof t === 'function' ? t(n.v) : (t || ''); }

/* ---------- Betriebszustand einstellen ---------- */
const FLY = {
  cruise: { kt: 350, ft: 15000, thr: 78 }, fast: { kt: 420, ft: 5000, thr: 85 }, gear: { kt: 220, ft: 3000, flap: 'HALF', gear: 1, thr: 70 }, slow: { kt: 170, ft: 15000, man: 'alpha', alpha: 20, thr: 90 }, high: { kt: 160, ft: 15000, man: 'alpha', alpha: 30, thr: 90 },
  camber: { kt: 230, ft: 10000, man: 'alpha', alpha: 8, thr: 80 }, approach: { kt: 137, ft: 900, flap: 'FULL', gear: 1, thr: 74, man: 'approach' }, trans: { mach: 0.8, ft: 36000, thr: 85 }, escort: { kt: 270, ft: 24000, thr: 72 }
};
function setRun(r) {
  if (r == null) return; AC.m0 = 14500; S.pull = 0; S.off.set(0, 0, 0); S.offTo = null; S.stick = null; S.act = r;
  const n = E.noteN; if (r === 'off') coldState(E); else if (r === 'idle') { idleState(E); E.flap = 'HALF'; for (let i = 0; i < 240; i++) stepSim(E, 1 / 60); } else { flyState(E, FLY[r]); if (r === 'approach') onSpeed(); }
  if (r === 'escort') E.sw.form = true; if (r === 'approach' || r === 'gear') E.sw.land = true; E.note = null; E.noteN = n + 1;
}
/* Fahrt, die bei der jetzigen Masse 8,1° Anstellwinkel ergibt */
function onSpeed() { const q = AC.m0 * G0 / (AC.S * clOf(8.1, 'FULL')); E.tas = Math.sqrt(2 * q / isaRho(E.alt)); E.sbkTo = 0; for (let i = 0; i < 300; i++) stepSim(E, 1 / 60); }
const need = k => { const f = FLY[k]; if (!f || S.act !== k || !E.fly) setRun(k); };

/* ---------- Befehle für Knöpfe in Lektionen ---------- */
const ACT = {
  preset(a) { runPreset(a); }, motion(a) { S.motion = a; S.pause = false; syncRun(true); }, cam(a) { goView(a); }, tab(a) { Rahmen.show(a); },
  run(a) { setRun(a); }, seq(a) {
    if (a === 'start') { if (E.fly || E.e[0].run || E.e[1].run) setRun('off'); } else if (a === 'stop') { if (E.fly || !E.e[0].run) setRun('idle'); } else if (a === 'check' || a === 'ab') { if (E.fly || !E.e[0].run || !E.e[1].run) setRun('idle'); } else if (a === 'turn') setRun('fast'); else if (a === 'accel') setRun('trans'); else if (a === 'intercept') setRun('escort'); else setRun('cruise');
    S.stick = null; runSeq(E, a);
  },
  skin(a) { S.skin = +a; applyVis(); syncView(); }, cut(a) { S.cut = a === '1'; applyVis(); syncView(); }, part(id, v) { byId[id].on = v === '1'; applyVis(); if (id === 'lex-fences') { say(E, 'fe' + v); S.pv = 1; S.lblIds = ['lex-fences']; goView('fence'); } }, ovr(a) { S.ovr = a; syncView(); },
  can(a) { if (E.fly) return; E.canTo = +a; say(E, 'ca' + a); }, fold(a) { if (E.fly) return; E.foldTo = +a; say(E, 'fo' + a); },
  gear(a) { if (!E.fly) { say(E, 'gg'); return; } E.gearTo = +a; say(E, a === '1' ? 'gd' : 'gu'); }, sbk(a) { E.sbkTo = +a; say(E, 'sb' + a); }, probe(a) { E.probeTo = +a; say(E, 'pr' + a); if (a === '1') { S.pv = 1; S.lblIds = ['refuelling-probe']; goView('probe'); } }, hook(a) { E.hookTo = +a; },
  alpha(a) { if (!E.fly || E.man !== 'alpha') need('slow'); E.aCmd = +a; say(E, S.act === 'camber' ? 'cm' : 'al', a); }, mass(a) { need('approach'); AC.m0 = +a * 1000; onSpeed(); say(E, 'ma', a); },
  mach(a) { need('trans'); E.seq = null; E.holdV = true; E.man = 'level'; E.tas = +a * sound(E.alt); E.thr = +a > 1 ? [150, 150] : [90, 90]; say(E, 'mc', a); },
  bank(a) { need('fast'); E.seq = null; E.bankTo = +a; E.gCmd = 1 / Math.cos(+a * D2R); E.thr = [85, 85]; say(E, 'bk', a); }, fullroll() { need('cruise'); E.seq = null; E.man = 'roll'; E.bankTo = 360; say(E, 'ro5'); },
  stick(x, y) { E.seq = null; if (E.fly) return; if (Math.max(E.hyd[0], E.hyd[1]) < 1000) say(E, 'sk'); else say(E, +y ? 's_p' : +x ? 's_l' : 's_0'); S.stick = [+x, +y]; },
  pull(a) { if (!+a) { S.pull = 0; E.gCmd = 1; E.bankTo = 0; say(E, 'p0'); return; } need('fast'); S.pull = +a; E.seq = null; E.tas = tasOfCas(+a * KT, E.alt); E.gCmd = 9; E.thr = [150, 150]; for (let i = 0; i < 200; i++) stepSim(E, 1 / 60); say(E, 'pl', a); },
  thr(a) { E.seq = null; if (!E.e[0].run || !E.e[1].run) setRun('idle'); E.thr = [+a, +a]; },
  hyd(i, v) { if (i === '0') E.hydOn = [v === '1', v === '1']; else { E.hydOn = [true, true]; if (v === '0') E.hydOn[+i - 1] = false; } say(E, v === '1' ? 'hy1' : i === '0' ? 'hyb' : 'hy0', i); },
  gen(i, v) { if (i === '0') E.gen = [v === '1', v === '1']; else { E.gen = [true, true]; E.gen[+i - 1] = v === '1'; } say(E, v === '1' ? 'ge1' : i === '0' ? 'geb' : 'ge0', i); },
  fill() { E.fuel = TANKS.slice(); E.fuelX = 60; say(E, 'fi'); },
  break() { setRun('escort'); E.bankTo = -70; E.gCmd = 3; S.offTo = 'break'; S.offT = 0; say(E, 'in5'); }, land() { setRun('escort'); E.flap = 'HALF'; E.gearTo = 1; E.sw.land = true; E.alt = 760; E.tas = tasOfCas(170 * KT, E.alt); S.offTo = null; say(E, 'in6'); }
};
/* Bewegungen, die nicht im Rechenkern stecken: Knüppel am Boden, Schräglage zum Ziehen, Lage neben dem Verkehrsflugzeug */
function moveExtra(dt) {
  if (S.stick) { const k = Math.min(1, dt * 5); E.stX += (S.stick[0] - E.stX) * k; E.stY += (S.stick[1] - E.stY) * k; }
  if (S.pull) { E.bankTo = Math.acos(1 / Math.max(1.02, E.gz)) / D2R; }
  if (S.offTo === 'break') { S.offT += dt; const t = S.offT; S.off.set(-2 * t, 1.1 * t * t, -2.2 * t * t); if (t > 6) { setRun('escort'); say(E, 'in5'); } }
}
function act(cmd) { const q = cmd.split(':'); if (S.pv && ['thr', 'fill', 'alpha'].indexOf(q[0]) >= 0) { S.pv = null; S.lblIds = S.base.labels || []; goCam(S.base.cam, S.base.wide); } if (ACT[q[0]]) ACT[q[0]](q[1], q[2]); dirty = true; syncRun(true); drawCharts(true); }

/* ---------- Anzeigen im Reiter Fly: [Schlüssel, Name, Einheit, von, bis, grüner Bereich, rote Marke, Wert, Text, warm] ---------- */
const eng = (i, k) => () => E.e[i][k], total = () => E.fuel.reduce((a, b) => a + b, 0);
const GAUGES = [
  ['kt', 'Speed', 'kt', 0, 750, null, null, () => E.cas || 0, f0], ['mach', 'Mach', '', 0, 2, null, null, () => E.M || 0, f2], ['alt', 'Alt', 'ft', 0, 50000, null, null, () => E.alt / FT, v => f0(v / 50) * 50],
  ['aoa', 'AoA', '°', 0, 40, [7.4, 8.8], null, () => E.alpha, f1], ['g', 'Load', 'g', 0, 9, null, 7.5, () => E.gz, f1], ['fu', 'Fuel', 'kg', 0, 4925, null, null, total, f0],
  ['a1', 'N2 L', '%', 0, 105, null, null, eng(0, 'n2'), f0], ['a2', 'EGT L', '°C', 0, 950, null, null, eng(0, 'egt'), v => f0(v / 5) * 5, 1], ['a3', 'Noz L', '%', 0, 100, null, null, eng(0, 'noz'), f0],
  ['b1', 'N2 R', '%', 0, 105, null, null, eng(1, 'n2'), f0], ['b2', 'EGT R', '°C', 0, 950, null, null, eng(1, 'egt'), v => f0(v / 5) * 5, 1], ['b3', 'Noz R', '%', 0, 100, null, null, eng(1, 'noz'), f0]
];
const GAUGES2 = [['volts', 'Bus', 'V', 0, 32, [26, 29], null, () => E.volts, f1], ['h1', 'Hyd 1', 'psi', 0, 3600, [2850, 3150], null, () => E.hyd[0], v => f0(v / 50) * 50], ['h2', 'Hyd 2', 'psi', 0, 3600, [2850, 3150], null, () => E.hyd[1], v => f0(v / 50) * 50]];
const w1 = (k, i) => () => E.warn[k] && E.warn[k][i];
const CHIPS = [['APU', 0, () => E.apu > 0.05], ['Afterburner', 0, () => E.e.some(e => e.ab > 0.02)], ['Speedbrake', 0, () => E.sbk > 0.02], ['G LIMIT', 1, () => E.lim && E.gz > 7.3], ['ENG 1 FAIL', 1, () => E.e[0].fail], ['ENG 2 FAIL', 1, () => E.e[1].fail], ['HYD 1', 1, w1('hyd', 0)], ['HYD 2', 1, w1('hyd', 1)], ['GEN 1', 1, w1('gen', 0)], ['GEN 2', 1, w1('gen', 1)], ['FUEL LOW', 1, () => E.warn.fuel], ['GEAR SPEED', 1, () => E.warn.gearV]];
const SWS = [
  ['Battery', () => E.bat, v => { E.bat = v; }], ['Generator 1', () => E.gen[0], v => { E.gen[0] = v; }], ['Generator 2', () => E.gen[1], v => { E.gen[1] = v; }], ['Hydraulics 1', () => E.hydOn[0], v => { E.hydOn[0] = v; }], ['Hydraulics 2', () => E.hydOn[1], v => { E.hydOn[1] = v; }],
  ['Landing gear down', () => !!E.gearTo, v => { ACT.gear(v ? '1' : '0'); }], ['Speedbrake', () => !!E.sbkTo, v => { E.sbkTo = +v; }], ['Hook down', () => !!E.hookTo, v => { E.hookTo = +v; }], ['Refuelling probe', () => !!E.probeTo, v => { E.probeTo = +v; }],
  ['Canopy open', () => !!E.canTo, v => { if (!E.fly) E.canTo = +v; }], ['Wings folded', () => !!E.foldTo, v => { if (!E.fly) E.foldTo = +v; }], ['Position lights', () => E.sw.nav, v => { E.sw.nav = v; }], ['Strobes', () => E.sw.strobe, v => { E.sw.strobe = v; }], ['Formation lights', () => E.sw.form, v => { E.sw.form = v; }], ['Landing light', () => E.sw.land, v => { E.sw.land = v; }]
];
const gEl = [], cEl = [], swEl = [], running = () => E.e[0].run || E.e[1].run || E.e.some(e => e.crank) || (E.seq && E.seq.n === 'start');
const LVL = [['cruise', 'Cruise'], ['fast', 'Low and fast'], ['trans', 'Mach 0.8'], ['high', 'High AoA'], ['approach', 'Approach']];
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
  rng('thr', v => { E.e.forEach((g, i) => { if (g.run) E.thr[i] = Math.max(5, v); }); if (E.fly && E.man !== 'alpha') { E.holdV = false; E.man = 'level'; } }); rng('stx', v => { S.stick = null; if (E.fly) { E.bankTo = v * 0.8; E.gCmd = Math.min(7.5, 1 / Math.cos(E.bankTo * D2R)); } else E.stX = v / 100; }); rng('sty', v => { S.stick = null; S.pull = 0; if (E.fly) { if (E.man === 'alpha') E.aCmd = clamp(5 + v * 0.3, 0, 38); else E.gCmd = v >= 0 ? 1 + v / 100 * 6.5 : 1 + v / 100 * 2; } else E.stY = v / 100; }); rng('ped', v => { E.ped = v / 100; });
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
  if (S.hud === 'fuel') return [['Tank 1', f0(E.fuel[0]) + ' kg', null], ['Tank 2, feed', f0(E.fuel[1]) + ' kg', null], ['Tank 3, feed', f0(E.fuel[2]) + ' kg', null], ['Tank 4', f0(E.fuel[3]) + ' kg', null], ['Wings', f0(E.fuel[4] + E.fuel[5]) + ' kg', null], ['Flow kg/h', k50(e[0].ff + e[1].ff), null]];
  if (S.hud === 'hyd') return [['System', '1', '2'], ['psi', k50(E.hyd[0]), k50(E.hyd[1])]];
  if (S.hud === 'elec') return [['Generators', e[0].n2 > 55 && E.gen[0] ? 'on' : 'off', e[1].n2 > 55 && E.gen[1] ? 'on' : 'off'], ['Bus volts', f1(E.volts), null]];
  if (S.hud === 'gear') return [['Landing gear', E.gear > 0.999 ? 'down' : E.gear < 0.001 ? 'up' : 'moving', null], ['Drag kN', E.D ? f1(E.D.sum / 1000) : '0', null]];
  const r = [['AoA', f1(E.alpha) + '°', null], ['Load factor', f1(E.gz) + ' g', null]], a = S.act; if (a === 'trans') r.push(['Thrust kN', kN(E.Th), null], ['Drag kN', kN(E.D && E.D.sum), null]); if (a === 'fast') r.push(['Bank', f0(E.bank) + '°', null], ['Radius', E.rad ? f0(E.rad / 50) * 50 + ' m' : 'straight', null], ['Turn rate', f1(E.om) + '°/s', null]); if (a === 'camber') r.push(['Leading edge', f0(E.lef) + '°', null], ['Trailing edge', f0(E.tef) + '°', null]); if (a === 'cruise') r.push(['Drag kN', kN(E.D && E.D.sum), null]); if (a === 'approach') r.push(['Mass', f1(AC.m0 / 1000) + ' t', null]); return r;
}
let runT = 0, lastNote = -1, hudKey = '';
/* Anzeigen und Bedienelemente an den Zustand angleichen (höchstens zehnmal je Sekunde) */
function syncRun(force) {
  const now = performance.now(); if (!force && now - runT < 100) return; runT = now;
  gEl.forEach(q => { const g = q.g, v = g[7](); q.v.textContent = g[8](v); pct(q.i, (v - g[3]) / (g[4] - g[3])); });
  CHIPS.forEach((c, i) => { const on = !!c[2](); cEl[i].className = on ? (c[1] ? 'on w' : 'on') : ''; cEl[i].hidden = !!c[1] && !on; });
  const st = E.e.some(g => g.crank), rn = E.e.some(g => g.run), ph = $('phase'); ph.textContent = E.fly ? 'Flying' : st ? 'Starting' : rn ? 'Running' : E.e.some(g => g.n2 > 1) ? 'Running down' : 'Off'; ph.className = 'pill' + (st ? ' start' : rn ? ' run' : '');
  $('startBtn').textContent = running() && !E.fly ? 'Shut down' : 'Start engines';
  if (E.noteN !== lastNote) { lastNote = E.noteN; const t = noteText(); document.querySelectorAll('#runNote,[data-note]').forEach(n => { n.textContent = t; }); }
  setSeg('flySeg', 'f', E.fly ? S.act : ''); setSeg('flapSeg', 'k', E.flap); setSeg('motSeg', 'm', S.pause ? 'hold' : S.motion);
  setRange('thr', Math.round(E.thr[1])); $('thrOut').textContent = E.thr[1] < 1 ? 'off' : E.thr[1] < 8 ? 'idle' : E.thr[1] > 100.5 ? 'afterburner' : E.thr[1] > 99 ? 'MIL' : f0(E.thr[1]) + ' %';
  const dir = (v, a, b) => Math.abs(v) < 0.02 ? 'centred' : Math.round(Math.abs(v) * 100) + ' % ' + (v > 0 ? a : b);
  if (E.fly) { setRange('stx', Math.round(E.bankTo / 0.8)); $('stxOut').textContent = f0(E.bank) + '° bank'; $('styOut').textContent = E.man === 'alpha' ? f0(E.alpha) + '° AoA' : f1(E.gz) + ' g'; if (E.man !== 'alpha') setRange('sty', Math.round(E.gCmd >= 1 ? Math.min(100, (E.gCmd - 1) / 6.5 * 100) : (E.gCmd - 1) * 50)); } else { setRange('stx', Math.round(E.stX * 100)); setRange('sty', Math.round(E.stY * 100)); $('stxOut').textContent = dir(E.stX, 'right', 'left'); $('styOut').textContent = dir(E.stY, 'back', 'forward'); }
  setRange('ped', Math.round(E.ped * 100)); $('pedOut').textContent = dir(E.ped, 'right', 'left'); SWS.forEach((w, i) => { swEl[i].checked = w[1](); });
  const hud = $('hud'); hud.hidden = !S.hud;
  if (S.hud) {
    const w = []; if (E.e[0].fail) w.push('Engine 1 failed'); if (E.lim && E.gz > 7.3) w.push('Load factor limit'); if (S.hud === 'hyd' && E.warn.hyd && E.warn.hyd.some(Boolean)) w.push('Hydraulic pressure low'); if (S.hud === 'elec' && E.volts < 26) w.push('On battery'); if (E.warn.fuel) w.push('Fuel low'); if (E.buf > 0.5 && S.hud === true) w.push('Buffet');
    const html = '<h4><b>' + (E.fly ? (S.act === 'trans' ? 'Mach ' + f2(E.M) : f0(E.cas) + ' kt') : 'On the ground') + '</b><span>' + (E.fly ? k50(E.alt / FT) + ' ft' : '') + '</span></h4>' + hudRows().map(r => '<div class="hr"><span>' + r[0] + '</span><b' + (r[2] == null ? ' class="w2"' : '') + '>' + r[1] + '</b>' + (r[2] == null ? '' : '<b>' + r[2] + '</b>') + '</div>').join('') + '<p>' + w.join(' · ') + '</p>';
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
  const A = axes(cv, 0, 45, 0, 2, [0, 10, 20, 30, 40], [0, 0.5, 1, 1.5, 2], 'angle of attack °', 'CL'); A.line(a => clOf(a, 'AUTO', false), '#8c9cab', 2.2); A.line(a => clOf(a, 'AUTO'), A.t.text, 2.8);
  A.txt('with LEX', 24.5, 1.9, A.t.text, 'right'); A.txt('without LEX', 44.5, 0.72, '#8c9cab', 'right'); if (E.fly) A.dot(E.alpha, clOf(Math.max(0, E.alpha), 'AUTO'), f1(E.alpha) + '°', E.alpha < 24);
}
function drawDrag(cv) {
  const h = E.fly ? E.alt : 10973, W = AC.m0 * G0, F = { clean: 1, gear: 0, sbk: E.sbk, flap: 'AUTO' }, D = M => { const q = 0.5 * isaRho(h) * Math.pow(M * sound(h), 2), cl = W / (q * AC.S), c = cdParts(F, cl, M); return { t: q * AC.S * (c.zero + c.par + c.ind + c.add) / 1000, i: q * AC.S * c.ind / 1000 }; };
  const A = axes(cv, 0.5, 2, 0, 100, [0.6, 0.8, 1, 1.2, 1.4, 1.6, 1.8], [0, 20, 40, 60, 80, 100], 'Mach', 'kN'); A.x.fillStyle = 'rgba(245,166,35,.13)'; A.x.fillRect(A.X(0.85), A.Y(100), A.X(1.1) - A.X(0.85), A.Y(0) - A.Y(100));
  A.line(M => 2 * abThr(h, M), '#e5532d', 2.2); A.line(M => 2 * milThr(h, M), '#e5532d', 1.8, null, null, 1); A.line(M => D(M).i, '#3aa0f0', 1.8); A.line(M => D(M).t, A.t.text, 2.8);
  A.txt('thrust, afterburner', 1.98, 2 * abThr(h, 1.7) + 5, '#e5532d', 'right'); A.txt('thrust, MIL', 1.98, 2 * milThr(h, 1.9) + 4, '#e5532d', 'right'); A.txt('drag', 1.42, D(1.42).t - 9, A.t.text); A.txt('induced', 1.4, D(1.4).i + 4, '#3aa0f0'); if (E.fly) A.dot(E.M, D(E.M).t, 'Mach ' + f2(E.M), E.M < 1.2);
}
function drawTurn(cv) {
  const A = axes(cv, 0, 85, 0, 8, [0, 20, 40, 60, 80], [0, 2, 4, 6, 8], 'bank °', 'n'); A.line(b => Math.min(9, 1 / Math.cos(b * D2R)), A.t.text, 2.8, 0, 82.8); A.x.setLineDash([4 * A.k, 3 * A.k]); A.x.strokeStyle = '#d6362c'; A.x.beginPath(); A.x.moveTo(A.X(0), A.Y(7.5)); A.x.lineTo(A.X(85), A.Y(7.5)); A.x.stroke(); A.x.setLineDash([]); A.txt('limit 7.5 g', 2, 6.7, '#d6362c');
  const b = E.fly ? Math.abs(E.bank) : 0; A.dot(b, Math.min(8, 1 / Math.cos(Math.min(b, 82.6) * D2R)), f1(1 / Math.cos(Math.min(b, 82.6) * D2R)) + ' g');
}
function drawVn(cv) {
  const h = E.fly ? E.alt : 1524, lim = kt => 0.5 * isaRho(h) * Math.pow(tasOfCas(Math.max(20, kt) * KT, h), 2) * AC.S * CLMAX.AUTO / (AC.m0 * G0), A = axes(cv, 50, 550, 0, 9, [100, 200, 300, 400, 500], [0, 2, 4, 6, 8], 'kt', 'g'); let vc = 100; while (lim(vc) < 7.5) vc += 2;
  A.x.fillStyle = 'rgba(31,143,95,.13)'; A.x.beginPath(); A.x.moveTo(A.X(50), A.Y(0)); for (let v = 50; v <= vc; v += 5) A.x.lineTo(A.X(v), A.Y(lim(v))); A.x.lineTo(A.X(vc), A.Y(7.5)); A.x.lineTo(A.X(550), A.Y(7.5)); A.x.lineTo(A.X(550), A.Y(0)); A.x.fill();
  A.line(lim, A.t.text, 2.8, 50, vc); A.line(() => 7.5, '#d6362c', 2.6, vc, 550); A.x.setLineDash([3 * A.k, 3 * A.k]); A.x.strokeStyle = A.t.muted; A.x.beginPath(); A.x.moveTo(A.X(vc), A.Y(7.5)); A.x.lineTo(A.X(vc), A.Y(0)); A.x.stroke(); A.x.setLineDash([]); A.txt('corner speed ' + f0(vc / 5) * 5, vc + 6, 0.5, A.t.muted); A.txt('stall', 95, 3.4, A.t.text); A.txt('structural limit', 545, 6.75, '#d6362c', 'right'); if (E.fly) A.dot(E.cas, E.gz, f1(E.gz) + ' g', E.gz < 7);
}
let chartT = 0;
function drawCharts(force) { const now = performance.now(); if (!force && now - chartT < 120) return; chartT = now; const F = { lift: drawLift, drag: drawDrag, turn: drawTurn, vn: drawVn }; document.querySelectorAll('.chart').forEach(c => { if (c.offsetParent === null) return; for (const k in F) if (c.classList.contains(k)) F[k](c); }); }

/* ---------- Bildschirme im Cockpit: links Steuerflächen, rechts Radar, unten Karte, Triebwerksanzeige, Frontsichtanzeige ---------- */
let panelT = 0, panelKey = '';
const G_ = '#46f07a', Y_ = '#ffd23c', R_ = '#ff4a3c';
const TX = x => (t, a, b, s, c, al) => { x.font = '600 ' + s + 'px "Barlow Condensed", Arial, sans-serif'; x.fillStyle = c || G_; x.textAlign = al || 'center'; x.fillText(t, a, b); };
function drawFcs(x, W) {
  const t = TX(x); t('FCS', 256, 52, 34); const row = (n, a, b, y) => { t(n, 256, y, 32); t(f0(a) + '°', 130, y, 40); t(f0(b) + '°', 382, y, 40); }; t('L', 130, 92, 30, '#8fd8a8'); t('R', 382, 92, 30, '#8fd8a8');
  row('LEF', E.lef, E.lef, 140); row('TEF', E.tef, E.tef, 192); row('AIL', E.ail[0], E.ail[1], 244); row('RUD', E.rud[0], E.rud[1], 296); row('STAB', E.stab[0], E.stab[1], 348);
  t('G ' + f1(E.gz), 130, 420, 36); t('AOA ' + f1(E.alpha), 372, 420, 36); [0, 1].forEach(i => { if (E.warn.hyd && E.warn.hyd[i]) t('HYD ' + (i + 1), 130 + i * 250, 478, 34, Y_); });
}
const TGT = [[-0.3, 0.55, 0.02, -0.03], [0.25, 0.8, -0.015, -0.02], [0.5, 0.35, 0.01, 0.015]];
function drawRad(x, W, tm) {
  const t = TX(x); x.strokeStyle = 'rgba(70,240,122,.45)'; x.lineWidth = 2; x.strokeRect(56, 60, 400, 380); for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(56, 60 + 95 * i); x.lineTo(456, 60 + 95 * i); x.stroke(); }
  const s = 256 + Math.sin(tm * 0.9) * 0.57 * 200; x.strokeStyle = G_; x.lineWidth = 4; x.beginPath(); x.moveTo(s, 432); x.lineTo(s, 412); x.stroke(); if (E.fly) TGT.forEach(q => { x.fillStyle = G_; x.fillRect(256 + q[0] * 200 - 11, 440 - q[1] * 380 - 5, 22, 10); }); t('RWS', 100, 46, 32); t('40', 480, 82, 32); t(E.fly ? 'M ' + f2(E.M) : 'STBY', 256, 482, 34);
  const y = 250 + Math.sin(E.bank * D2R) * 0; x.save(); x.translate(256, y); x.rotate(-E.bank * D2R); x.strokeStyle = '#5fd6ff'; x.lineWidth = 3; x.beginPath(); x.moveTo(-150, 0); x.lineTo(-40, 0); x.moveTo(40, 0); x.lineTo(150, 0); x.stroke(); x.restore();
}
function drawMap(x, W) {
  const t = TX(x); x.fillStyle = '#20372a'; x.fillRect(0, 0, W, W); x.fillStyle = '#3a4d3a'; [[120, 160, 90], [370, 120, 120], [330, 380, 110], [90, 400, 80]].forEach(q => { x.beginPath(); x.arc(q[0], q[1], q[2], 0, TAU); x.fill(); }); x.strokeStyle = '#2f6fb8'; x.lineWidth = 16; x.beginPath(); x.moveTo(0, 300); x.quadraticCurveTo(200, 210, 300, 330); x.quadraticCurveTo(380, 430, 512, 380); x.stroke();
  x.strokeStyle = '#e8f4ec'; x.lineWidth = 3; x.beginPath(); x.arc(256, 270, 185, 0, TAU); x.stroke(); for (let a = 0; a < 360; a += 30) { const r = (a - 90) * D2R; t(a % 90 ? a / 10 : 'NESW'[a / 90], 256 + Math.cos(r) * 158, 270 + Math.sin(r) * 158 + 12, 32, '#e8f4ec'); }
  x.fillStyle = '#fff'; x.beginPath(); x.moveTo(256, 236); x.lineTo(280, 300); x.lineTo(256, 288); x.lineTo(232, 300); x.fill();
}
function drawIfei(x, W) {
  const t = TX(x), e = E.e, on = E.volts > 18; if (!on) return; const c = '#e6f2ea'; [['RPM', 'n2', f0], ['TEMP', 'egt', f0], ['FF', 'ff', v => f0(v / 45.4)], ['NOZ', 'noz', f0]].forEach((q, i) => { const y = 42 + i * 42; t(q[0], 128, y, 24, '#9fb4a8'); t(q[2](e[0][q[1]]), 48, y, 36, c); t(q[2](e[1][q[1]]), 208, y, 36, c); }); t(f0(total() * 2.2046 / 10) * 10 + ' LB', 128, 232, 38, c);
}
function drawHud(x, W) {
  const t = TX(x); x.lineWidth = 4; x.strokeStyle = G_; if (E.volts < 18 || !(E.e[0].run || E.e[1].run)) return;
  t(f0(E.cas > 30 ? E.cas : 0), 92, 200, 46); x.strokeRect(38, 158, 108, 56); t(f0(E.alt / FT / 10) * 10, 422, 200, 46); x.strokeRect(354, 158, 136, 56); t('α ' + f1(E.alpha), 88, 258, 34); t('M ' + f2(E.M || 0), 88, 296, 34); t('G ' + f1(E.gz), 88, 334, 34);
  const pp = 26, cx = 256, cy = 200, gy = E.gam / D2R; x.save(); x.beginPath(); x.rect(150, 60, 212, 400); x.clip(); x.translate(cx, cy); x.rotate(-E.bank * D2R); for (let p = -15; p <= 15; p += 5) { const y = -(p - E.pit) * pp * 0.55; x.setLineDash(p < 0 ? [12, 9] : []); x.beginPath(); const w = p ? 74 : 150; x.moveTo(-w, y); x.lineTo(-26, y); x.moveTo(26, y); x.lineTo(w, y); x.stroke(); if (p) t(Math.abs(p), w + 16, y + 10, 24); } x.setLineDash([]); x.restore();
  const vy = cy + clamp((E.pit - gy) * pp * 0.55, -100, 190); x.beginPath(); x.arc(cx, vy, 11, 0, TAU); x.moveTo(cx - 34, vy); x.lineTo(cx - 11, vy); x.moveTo(cx + 11, vy); x.lineTo(cx + 34, vy); x.moveTo(cx, vy - 11); x.lineTo(cx, vy - 26); x.stroke();
  x.beginPath(); for (let i = -2; i < 3; i++) { x.moveTo(cx + i * 38, 40); x.lineTo(cx + i * 38, 54); } x.stroke(); t('028', cx, 32, 30);
}
function drawPanel(force) {
  const now = performance.now(); if (!force && now - panelT < 160) return; if (!P_PAN.g.visible || (!force && camera.position.distanceTo(controls.target) > 12)) return;
  const key = [E.cas, E.alt / 5, E.alpha * 5, E.gz * 10, E.bank, E.pit * 4, E.lef, E.tef, E.ail[0], E.ail[1], E.rud[0], E.rud[1], E.stab[0], E.stab[1], E.e[0].n2, E.e[1].n2, E.e[0].egt / 4, E.e[1].egt / 4, E.e[0].noz, total() / 5, E.volts * 2, E.fly ? tAnim * 5 : 0].map(v => Math.round(v || 0)).join() + JSON.stringify(E.warn); if (!force && key === panelKey) return; panelKey = key; panelT = now;
  const on = E.volts > 18, F = [drawFcs, drawRad, drawMap, drawIfei, drawHud]; SCR.cv.forEach((c, i) => { const x = c.getContext('2d'), W = c.width; x.setTransform(1, 0, 0, 1, 0, 0); if (i === 4) { x.clearRect(0, 0, W, W); x.fillStyle = '#000'; x.fillRect(0, 0, W, W); } else { x.fillStyle = '#04090a'; x.fillRect(0, 0, W, W); } if (on) F[i](x, W, tAnim); SCR.tex[i].needsUpdate = true; }); dirty = true;
}
