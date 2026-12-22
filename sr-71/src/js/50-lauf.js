/* SR-71A, Teil 50: Reiter Fly. Triebwerke und Flugzustand bedienen, Anzeigen, Meldungen, Anzeige im Bild, Diagramme, Instrumente in beiden Cockpits.
   Der Zustand E kommt aus dem Rechenkern (00-rechnen.js). */
const E = newState();
let dirty = true;                       // das Bild muss neu gezeichnet werden
const S = { skin: 1, cut: false, labels: true, flows: true, motion: 'real', hud: false, ovr: '', pause: false, sel: null, lesson: -1, lblIds: [], act: '', free: false, stick: null };
const f0 = v => String(Math.round(v)), f1 = v => v.toFixed(1), f2 = v => v.toFixed(2);
const NOTES = {
  st1: 'Battery on, the start cart runs up. Its shaft is connected to the left engine from below.', st2: 'The two V8 engines turn the J58 to about 3200 rpm.', st3: 'Throttle to idle: fuel and one shot of TEB. A green flash, and the fuel burns.', st4: 'The left engine speeds up by itself to 3975 rpm. Generator 1 and hydraulic systems A and L are working.', st5: 'The cart is now under the right engine: the same again.', st6: 'Both engines run. The cart is taken away.', st7: 'Both engines at idle, 28 volts, 3000 psi in all four hydraulic systems.',
  sd1: 'Both engines at idle for a while, so that the turbines cool evenly.', sd2: 'Both throttles off: the fuel is shut and the engines run down.', sd3: 'Engines off. The control surfaces have no pressure any more.',
  fc1: 'Stick back: all four elevons go trailing edge up.', fc2: 'Stick forward: trailing edge down.', fc3: 'Stick left: left elevons up, right elevons down.', fc4: 'Stick right: the other way round.', fc5: 'Left pedal: both fins turn as a whole.', fc6: 'Right pedal: both fins to the other side.', fc7: 'Check complete.',
  ab1: 'More power: the nozzle closes a little.', ab2: 'MIL: maximum thrust without afterburner.', ab3: 'A shot of TEB lights the afterburner. The nozzle opens at once.', ab4: 'Full afterburner: 144.6 kN per engine. The bright spots in the flame are shock waves.', ab5: 'Afterburner off, the nozzle closes again.',
  ac1: 'Mach 0.9 at 33 000 ft, full afterburner.', ac2: 'Nose down: in a shallow dive through Mach 1, where the drag is highest.', ac3: 'Climb at 450 KEAS. The spikes begin to move at Mach 1.6, fuel is pumped aft.', ac4: 'The bypass tubes of the engines open near Mach 2. The inlets take over more and more of the work.', ac5: 'The last part of the climb. The skin is hotter than a kitchen oven.', ac6: 'Mach 3.2 at 80 000 ft. Throttles back to a moderate afterburner setting.',
  un1: 'Cruise at Mach 3.2. The normal shock sits just behind the throat.', un2: 'Unstart on the left: the shock jumps out in front of the lip. The nose swings left.', un3: 'Both spikes go forward and all forward bypass doors open.', un4: 'The shock is swallowed again, the inlet restarts.', un5: 'Spikes and doors are back at their normal position. The whole thing took a few seconds.',
  tu1: '32° of bank, 1.2 g. Look at the radius on the card.', tu2: '45° of bank, 1.4 g. This was the steepest normal bank.', tu3: 'Wings level again.', ro1: 'Stick right: left elevons down, right elevons up.', ro2: 'And to the other side.', ro3: 'Wings level.',
  ef1: 'Both engines running.', ef2: 'The left engine has failed. The nose yaws left and the fins correct it.', ef3: 'Generator 1 and hydraulic systems A and L are lost. The right side supplies everything.', ef4: 'Windmilling turns the engine fast enough: a shot of TEB lights it again.', ef5: 'The engine is running again.',
  la1: 'Touchdown at 155 kt with the nose high.', la2: 'Drag chute out: it brakes with more than one third of the weight.', la3: 'The nose wheels come down.', la4: 'Wheel brakes on.', la5: 'The chute is released.', la6: v => 'Stopped after ' + f0(E.dist / 10) * 10 + ' m.', ln1: 'Touchdown at 155 kt, no chute this time.', ln2: 'The nose wheels come down.', ln3: 'Wheel brakes only. They get very hot.',
  hy1: 'All four systems have 3000 psi.', hy0: v => 'System ' + 'ABLR'[v - 1] + ' has no pressure. ' + (v < 3 ? 'The other one moves all surfaces alone.' : 'It does not move the control surfaces.'), hyb: 'A and B have no pressure: the control surfaces stay where they are. There is no manual backup.',
  ge0: v => 'Generator ' + v + ' off: the other one supplies the whole aircraft.', ge1: 'Both generators on, 28 volts.', sas0: 'Stability augmentation off, then an unstart: the nose swings out twice as far and comes back late.', sas1: 'Stability augmentation on: the fins stop the swing at once.',
  gu: 'Landing gear up. The wheels fold into the fuselage.', gd: 'Landing gear down. Compare the drag.', gg: 'On the ground the landing gear stays down: weight on wheels.', fi: 'All tanks full: 36 400 kg.',
  al: v => v + '°: ' + (v < 5 ? 'hardly any vortex.' : v < 11 ? 'vortices form along the chines and the wing.' : 'strong vortices. Close to the limit of 14°, more would mean a pitch-up.'),
  ma: v => 'Mach ' + v + ' on the climb profile: ' + f0(E.alt / FT / 100) * 100 + ' ft, ' + f0(E.cas) + ' KEAS.', cg: v => 'Centre of gravity to ' + f1(v * 100) + ' %: the pumps move the fuel. Watch the elevons.',
  bk: v => +v ? v + '° of bank need ' + f2(1 / Math.cos(v * D2R)) + ' g to stay level.' : 'Level flight, 1 g.', ca1: 'Both canopies open, hinged at the rear.', ca0: 'Canopies closed and locked.',
  s_p: 'Stick back: all elevons trailing edge up. In flight the tail is pushed down and the nose rises.', s_l: 'Stick left: left elevons up, right elevons down.', s_0: 'Stick centred: the surfaces return to neutral.', sk: 'Hydraulic pressure is needed for the surfaces: start the engines first.', sp0: 'Spikes forward by hand at this speed: safe, but the inlet spills air and gives less thrust.', sp1: 'The spikes follow the Mach number again.'
};
function noteText() { const n = E.note; if (!n) return ''; if (S.sas && E.seq === S.sas && /^un/.test(n.k)) return NOTES['sas' + (E.sas ? 1 : 0)]; if (/^fc[1-7]/.test(n.k) && Math.max(E.hyd[0], E.hyd[1]) < 1000) return 'The stick moves, but without hydraulic pressure the surfaces do not follow.'; const t = NOTES[n.k]; return typeof t === 'function' ? t(n.v) : (t || ''); }

/* ---------- Betriebszustand einstellen ---------- */
const FLY = {
  climb: { M: 0.9, prof: 1, thr: 150, fuel: 0.85 }, cruise: { M: 3.2, prof: 1, thr: 125, fuel: 0.5 }, cgfwd: { M: 3.2, prof: 1, thr: 125, fuel: 0.5, cg: 0.17 }, sub: { M: 0.75, ft: 25000, thr: 90, fuel: 0.6 },
  slow: { M: 0.42, ft: 10000, thr: 100, man: 'alpha', alpha: 8, fuel: 0.2 }, gear: { M: 0.38, ft: 3000, thr: 95, gear: 1, fuel: 0.25 }, approach: { M: 0.275, ft: 900, thr: 72, man: 'approach', gear: 1, fuel: 0.12 }
};
function setRun(r) {
  if (r == null) return; S.stick = null; S.free = false; S.act = r; const n = E.noteN;
  if (r === 'off') coldState(E); else if (r === 'idle') idleState(E); else if (r === 'landed') { rollState(E, 0); E.aCmd = E.alpha = E.pit = 0; E.v = 0; } else flyState(E, FLY[r]);
  if (r === 'approach' || r === 'gear' || r === 'landed') E.sw.land = true; E.note = null; E.noteN = n + 1;
}
const need = k => { if (S.act !== k || !E.fly) setRun(k); };
/* Zustand auf dem Steigprofil; der Kraftstoff bleibt wie er ist */
function onProfile(M) { const cg = E.cgTo != null ? E.cgTo : E.cg, k = fuelOf(E) / AC.fuel, keep = E.fly && k > 0.05, act = S.act; S.stick = null; S.free = false; const n = E.noteN; flyState(E, { M: M, prof: 1, thr: M > 3 ? 125 : M < 0.95 ? 105 : 140, fuel: keep ? k : 0.5, cg: keep && act === 'cgfwd' ? cg : undefined }); E.noteN = n; S.act = act === 'cgfwd' || act === 'cruise' || act === 'climb' ? act : 'cruise'; }

/* ---------- Befehle für Knöpfe in Lektionen ---------- */
const reCam = () => { placeRoot(0); if (S.base && S.base.cam) goCam(S.base.cam, S.base.wide); };                    // nach dem Wechsel zwischen Boden und Flug wieder richtig hinsehen
const ACT = {
  preset(a) { runPreset(a); }, motion(a) { S.motion = a; S.pause = false; syncRun(true); }, cam(a) { goView(a); }, view(a) { if (a === 'in') { applySet(S.base); return; } parts.forEach(p => { p.on = true; }); S.cut = false; S.ovr = ''; applyVis(); syncView(); goCam([34, 9, -26, 0, 2.4, 0], true); }, tab(a) { Rahmen.show(a); }, run(a) { setRun(a); reCam(); },
  seq(a) {
    if (a === 'start') { if (E.fly || E.roll || E.e[0].run || E.e[1].run) setRun('off'); } else if (a === 'stop') { if (E.fly || E.roll || !E.e[0].run) setRun('idle'); } else if (a === 'check' || a === 'ab') { if (E.fly || E.roll || !E.e[0].run || !E.e[1].run) setRun('idle'); }
    else if (a === 'accel') { if (S.act !== 'climb' || E.M > 0.92) setRun('climb'); } else if (a === 'land' || a === 'nochute') { S.act = 'landed'; } else if (a === 'roll') need('sub'); else if (!E.fly || E.M < 3) setRun('cruise');
    S.stick = null; S.free = false; runSeq(E, a); if (a === 'land' || a === 'nochute') { E.sw.land = true; S.run = S.run || {}; S.run.k = a; TRACE[a] = []; }
  },
  skin(a) { S.skin = +a; applyVis(); syncView(); }, cut(a) { S.cut = a === '1'; applyVis(); syncView(); }, ovr(a) { S.ovr = a; applyVis(); syncView(); },
  can(a) { if (E.fly) return; E.canTo = +a; say(E, 'ca' + a); }, open() { setRun('off'); E.canTo = 1; say(E, 'ca1'); reCam(); },
  gear(a) { if (!E.fly) { say(E, 'gg'); return; } if (E.M > 0.7) setRun('gear'); E.gearTo = +a; say(E, a === '1' ? 'gd' : 'gu'); },
  alpha(a) { if (!E.fly || E.man !== 'alpha') setRun('slow'); E.aCmd = +a; say(E, 'al', a); }, mach(a) { onProfile(+a); say(E, 'ma', a); }, cg(a) { if (!E.fly || !E.prof) setRun('cgfwd'); E.cgTo = +a; say(E, 'cg', a); },
  bank(a) { need('cruise'); E.seq = null; E.bankTo = +a; say(E, 'bk', a); },
  stick(x, y) { E.seq = null; if (E.fly || E.roll) return; if (Math.max(E.hyd[0], E.hyd[1]) < 1000) say(E, 'sk'); else say(E, +y ? 's_p' : +x ? 's_l' : 's_0'); S.stick = [+x, +y]; },
  thr(a) { E.seq = null; if (E.fly || E.roll || !E.e[0].run || !E.e[1].run) setRun('idle'); E.thr = [+a, +a]; },
  hyd(i, v) { if (i === '0') { E.hydOn = [v === '1', v === '1', true, true]; } else { E.hydOn = [true, true, true, true]; if (v === '0') E.hydOn[+i - 1] = false; } say(E, v === '1' ? 'hy1' : i === '0' ? 'hyb' : 'hy0', +i); },
  sas(a) { ACT.seq('unstart'); E.sas = a === '1'; E.seq.t = 2.4; S.sas = E.seq; say(E, 'sas' + a); }, spike(a) { E.spikeMan = a === '1' ? null : 0; say(E, 'sp' + a); }, fill() { E.fuel = TANKS.slice(); E.fuelX = 60; say(E, 'fi'); }
};
/* Bewegungen, die nicht im Rechenkern stecken: Knüppel am Boden, Beschleunigen aus dem Überschuss an Schub, Spur der Landung */
const TRACE = { land: null, nochute: null };
function moveExtra(dt) {
  if (S.stick) { const k = Math.min(1, dt * 5); E.stX += (S.stick[0] - E.stX) * k; E.stY += (S.stick[1] - E.stY) * k; }
  if (S.free && E.fly && E.D && E.man !== 'alpha' && !E.seq) { E.M = clamp(E.M + (E.Th - E.D.sum) / massOf(E) / sound(E.alt) * dt * 6, E.prof ? 0.6 : 0.3, 3.3); if (E.prof) E.alt = profAlt(E.M); }
  if (E.roll && S.run && E.seq && TRACE[S.run.k]) { const L = TRACE[S.run.k], l = L[L.length - 1]; if (!l || E.dist - l[0] > 15 || E.v < 0.1 && l[1] > 0.1) L.push([E.dist, E.v / KT]); }
}
function act(cmd) { const q = cmd.split(':'); if (ACT[q[0]]) ACT[q[0]](q[1], q[2]); dirty = true; syncRun(true); drawCharts(true); }

/* ---------- Anzeigen im Reiter Fly: [Schlüssel, Name, Einheit, von, bis, grüner Bereich, rote Marke, Wert, Text, warm] ---------- */
const eng = (i, k, f) => () => E.e[i][k] * (f || 1), r10 = v => f0(v / 10) * 10, r100 = v => f0(v / 100) * 100;
const GAUGES = [
  ['mach', 'Mach', '', 0, 3.5, [3.0, 3.2], 3.3, () => E.M || 0, f2], ['kt', 'KEAS', 'kt', 0, 550, null, 500, () => E.cas || 0, f0], ['alt', 'Alt', 'ft', 0, 90000, null, 85000, () => E.alt / FT, r100],
  ['tat', 'TAT', '°C', -60, 450, null, 427, () => E.tat, f0, 1], ['cg', 'CG', '% MAC', 10, 28, null, 25.5, () => E.cg * 100, f1], ['fu', 'Fuel', 'kg', 0, 36415, null, null, () => fuelOf(E), r100],
  ['a1', 'RPM L', '', 0, 7600, null, 7450, eng(0, 'rpm'), r10], ['a2', 'EGT L', '°C', 0, 950, null, 830, eng(0, 'egt'), v => f0(v / 5) * 5, 1], ['a3', 'Spike L', 'cm aft', 0, 66, null, null, eng(0, 'spike', 66), f0],
  ['b1', 'RPM R', '', 0, 7600, null, 7450, eng(1, 'rpm'), r10], ['b2', 'EGT R', '°C', 0, 950, null, 830, eng(1, 'egt'), v => f0(v / 5) * 5, 1], ['b3', 'Spike R', 'cm aft', 0, 66, null, null, eng(1, 'spike', 66), f0]
];
const GAUGES2 = [['volts', 'Bus', 'V', 0, 32, [26, 29], null, () => E.volts, f1]].concat(['A', 'B', 'L', 'R'].map((n, i) => ['h' + i, 'Hyd ' + n, 'psi', 0, 3600, [2850, 3150], null, () => E.hyd[i], v => f0(v / 50) * 50])).concat([['teb', 'TEB', 'shots', 0, 16, null, null, () => Math.min(E.e[0].teb, E.e[1].teb), f0]]);
const w1 = (k, i) => () => E.warn[k] && E.warn[k][i];
const CHIPS = [['Start cart', 0, () => E.cart > 0.05], ['Afterburner', 0, () => E.e.some(e => e.ab > 0.02)], ['Fuel transfer', 0, () => !!E.xfer], ['Bleed bypass', 0, () => E.e[0].byp > 0.5], ['UNSTART L', 1, w1('uns', 0)], ['UNSTART R', 1, w1('uns', 1)], ['ENG 1 FAIL', 1, () => E.e[0].fail], ['ENG 2 FAIL', 1, () => E.e[1].fail], ['HYD A', 1, w1('hyd', 0)], ['HYD B', 1, w1('hyd', 1)], ['HYD L', 1, w1('hyd', 2)], ['HYD R', 1, w1('hyd', 3)], ['GEN 1', 1, w1('gen', 0)], ['GEN 2', 1, w1('gen', 1)], ['FUEL LOW', 1, () => E.warn.fuel], ['INLET TEMP', 1, () => E.warn.cit], ['CG LIMIT', 1, () => E.fly && E.warn.cg], ['SAS OFF', 1, () => !E.sas]];
const SWS = [
  ['Battery', () => E.bat, v => { E.bat = v; }], ['Generator 1', () => E.gen[0], v => { E.gen[0] = v; }], ['Generator 2', () => E.gen[1], v => { E.gen[1] = v; }]].concat(['A', 'B', 'L', 'R'].map((n, i) => ['Hydraulics ' + n, () => E.hydOn[i], v => { E.hydOn[i] = v; }])).concat([
  ['Stability augmentation', () => E.sas, v => { E.sas = v; }], ['Spikes automatic', () => E.spikeMan == null, v => { ACT.spike(v ? '1' : '0'); }], ['Landing gear down', () => !!E.gearTo, v => { ACT.gear(v ? '1' : '0'); }], ['Canopies open', () => !!E.canTo, v => { if (!E.fly) E.canTo = +v; }], ['Position lights', () => E.sw.nav, v => { E.sw.nav = v; }], ['Landing light', () => E.sw.land, v => { E.sw.land = v; }]
]);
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
  seg('flySeg', 'f', v => { setRun(v); }); seg('motSeg', 'm', v => { S.motion = v; S.pause = v === 'hold'; });
  const rng = (id, fn) => $(id).addEventListener('input', e => { E.seq = null; fn(+e.target.value); dirty = true; syncRun(true); });
  rng('thr', v => { E.mTo = null; E.e.forEach((g, i) => { if (g.run) E.thr[i] = Math.max(5, v); }); if (E.fly && E.man === 'level') S.free = true; }); rng('cgs', v => { E.cgTo = v / 1000; }); rng('stx', v => { S.stick = null; if (E.fly) E.bankTo = v * 0.45; else E.stX = v / 100; }); rng('sty', v => { S.stick = null; if (E.fly) E.aCmd = clamp(7 + v * 0.07, 0, 14); else E.stY = v / 100; }); rng('ped', v => { E.ped = v / 100; });
  $('startBtn').addEventListener('click', () => { if (running() && !E.fly) act('seq:stop'); else act('seq:start'); }); $('checkBtn').addEventListener('click', () => act('seq:check')); $('accBtn').addEventListener('click', () => act('seq:accel')); $('unsBtn').addEventListener('click', () => act('seq:unstart')); $('failBtn').addEventListener('click', () => act('seq:fail')); $('landBtn').addEventListener('click', () => act('seq:land'));
}
const pct = (el, f) => { el.style.width = clamp(f, 0, 1) * 100 + '%'; };
const setSeg = (id, key, val) => $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset[key] === String(val) ? 'true' : 'false'));
const setRange = (id, v) => { const el = $(id); if (document.activeElement !== el && +el.value !== v) el.value = v; };
const kN = v => f0((v || 0) / 1000), k50 = v => f0(v / 50) * 50;
/* Anzeige im Bild: Zeilen [Name, Wert, Wert 2] je nach Lektion */
function hudRows() {
  const e = E.e, one = (n, v) => [n, v, null], two = (n, k, f) => [n, f(e[0][k]), f(e[1][k])], hdr = [' ', 'L', 'R'], D = E.D, k = S.hud;
  if (k === 'eng') return [hdr, two('RPM', 'rpm', r10), two('EGT °C', 'egt', v => f0(v / 5) * 5), two('Nozzle %', 'noz', f0), two('Thrust kN', 'thr', f0), two('Bypass air %', 'byp', v => f0(v * 20))];
  if (k === 'inlet') return [hdr, two('Spike cm aft', 'spike', v => f0(v * 66)), two('Fwd doors %', 'fwd', v => f0(v * 100))].concat([one('Left inlet', inletState(E.M, e[0].uns)), one('Yaw', f1(E.yaw) + '°')]);
  if (k === 'share') { const a = ['inlet', 'engine', 'ejector'].map(q => tab(SHARE[q], E.M)); return [one('Inlet', f0(a[0]) + ' %'), one('Engine', f0(a[1]) + ' %'), one('Ejector', f0(a[2]) + ' %'), one('Thrust kN', kN(E.Th))]; }
  if (k === 'fuel') return E.fuel.map((v, i) => one('Tank ' + (i + 1), r10(v) + ' kg')).concat([one('Flow t/h', f1((e[0].ff + e[1].ff) / 1000)), one('CG', f1(E.cg * 100) + ' %')]);
  if (k === 'hyd') return [['Controls', 'A', 'B'], ['psi', k50(E.hyd[0]), k50(E.hyd[1])], ['Utility', 'L', 'R'], ['psi', k50(E.hyd[2]), k50(E.hyd[3])], one('SAS', E.sas ? 'on' : 'off'), one('Yaw', f1(E.yaw) + '°')];
  if (k === 'gear') return [one('Landing gear', E.gear > 0.999 ? 'down' : E.gear < 0.001 ? 'up' : 'moving'), one('Drag kN', D ? kN(D.sum) : '0')];
  if (k === 'heat') return [one('Outside air', f0(isaT(E.alt) - 273.15) + ' °C'), one('TAT', f0(E.tat) + ' °C'), one('Edges', r10(skinOf(E, HOT.nose)) + ' °C'), one('Mid fuselage', r10(skinOf(E, HOT.mid)) + ' °C'), one('Rear nacelle', r10(nacT(E)) + ' °C')];
  if (k === 'leak') return [one('Mid fuselage', E.fly ? r10(skinOf(E, HOT.mid)) + ' °C' : '15 °C'), one('Growth', f1(E.growth * 100) + ' cm'), one('Tank seams', E.leak > 0.5 ? 'open, leaking' : E.leak > 0.05 ? 'closing' : 'tight')];
  if (k === 'air') return [one('KEAS', f0(E.cas) + ' kt'), one('TAS', r10(E.tas / KT) + ' kt'), one('Per second', f0(E.tas) + ' m')].concat(S.ovr === 'mach' ? [one('Mach angle', E.M > 1 ? f0(Math.asin(1 / E.M) / D2R) + '°' : 'none')] : [one('Density', f1(isaRho(E.alt) / 1.225 * 100) + ' %')]);
  if (k === 'bal') return [one('CG', f1(E.cg * 100) + ' % MAC'), one('CP', f1(E.ac * 100) + ' %'), one('Elevons', f1(E.trim) + '°'), one('Trim drag kN', D ? f1(D.trim / 1000) : '0')];
  if (k === 'lift') return [one('AoA', f1(E.alpha) + '°'), one('Lift', f0(E.L / 9810) + ' t'), one('From vortices', f0((1 - clOf(E.alpha, E.M, false) / Math.max(0.01, clOf(E.alpha, E.M))) * 100) + ' %')];
  if (k === 'drag') return [one('Drag kN', kN(D && D.sum)), one('Thrust kN', kN(E.Th)), one('KEAS', f0(E.cas) + ' kt'), one('Path', E.gam < -0.5 ? 'descending' : E.gam > 0.5 ? 'climbing' : 'level')];
  if (k === 'turn') return [one('Bank', f0(E.bank) + '°'), one('Load factor', f2(E.gz) + ' g'), one('Radius', E.rad ? r10(E.rad / 1000) + ' km' : 'straight'), one('Rate of turn', f2(E.om) + '°/s'), one('Full circle', E.om > 0.02 ? f0(360 / E.om / 60) + ' min' : 'none')];
  if (k === 'stop') return [one('Distance', r10(E.dist) + ' m'), one('Chute kN', kN(E.chuteF)), one('Brakes kN', E.brake ? kN(E.brakeF) : '0')];
  if (k === 'star') return [one('Sky', 'nearly black'), one('Stars tracked', '3'), one('Typical error', '1000 ft')];
  if (k === 'cab') return [one('Outside', f0(isaP(E.alt) / 100) + ' hPa'), one('Cabin', E.fly ? '26 000 ft' : 'open'), one('Suit', E.fly ? 'ready' : 'vented')]; return [];
}
let runT = 0, lastNote = -1, hudKey = '';
/* Anzeigen und Bedienelemente an den Zustand angleichen (höchstens zehnmal je Sekunde) */
function syncRun(force) {
  const now = performance.now(); if (!force && now - runT < 100) return; runT = now;
  gEl.forEach(q => { const g = q.g, v = g[7](); q.v.textContent = g[8](v); pct(q.i, (v - g[3]) / (g[4] - g[3])); q.d.classList.toggle('warn', g[6] != null && v > g[6]); });
  CHIPS.forEach((c, i) => { const on = !!c[2](); cEl[i].className = on ? (c[1] ? 'on w' : 'on') : ''; cEl[i].hidden = !!c[1] && !on; });
  const st = E.e.some(g => g.crank), rn = E.e.some(g => g.run), ph = $('phase'); ph.textContent = E.fly ? 'Flying' : E.roll ? 'Landing roll' : st ? 'Starting' : rn ? 'Running' : E.e.some(g => g.rpm > 60) ? 'Running down' : 'Off'; ph.className = 'pill' + (st ? ' start' : rn ? ' run' : '');
  $('startBtn').textContent = running() && !E.fly && !E.roll ? 'Shut down' : 'Start engines';
  if (E.noteN !== lastNote) { lastNote = E.noteN; const t = noteText(); document.querySelectorAll('#runNote,[data-note]').forEach(n => { n.textContent = t; }); }
  setSeg('flySeg', 'f', S.act === 'cgfwd' ? 'cruise' : S.act === 'off' ? 'idle' : S.act); setSeg('motSeg', 'm', S.pause ? 'hold' : S.motion);
  setRange('thr', Math.round(E.thr[1])); $('thrOut').textContent = E.thr[1] < 1 ? 'off' : E.thr[1] < 8 ? 'idle' : E.thr[1] > 100.5 ? 'afterburner' : E.thr[1] > 99 ? 'MIL' : f0(E.thr[1]) + ' %'; setRange('cgs', Math.round((E.cgTo != null ? E.cgTo : E.cg) * 1000)); $('cgOut').textContent = f1(E.cg * 100) + ' % MAC'; $('cgs').disabled = !E.fly;
  const dir = (v, a, b) => Math.abs(v) < 0.02 ? 'centred' : Math.round(Math.abs(v) * 100) + ' % ' + (v > 0 ? a : b); $('sty').disabled = E.fly && E.man !== 'alpha' || E.roll; $('stx').disabled = E.roll;
  if (E.fly) { setRange('stx', Math.round(E.bankTo / 0.45)); $('stxOut').textContent = f0(E.bank) + '° bank'; $('styOut').textContent = E.man === 'alpha' ? f0(E.alpha) + '° AoA' : 'altitude held'; setRange('sty', E.man === 'alpha' ? Math.round((E.aCmd - 7) / 0.07) : 0); } else { setRange('stx', Math.round(E.stX * 100)); setRange('sty', Math.round(E.stY * 100)); $('stxOut').textContent = dir(E.stX, 'right', 'left'); $('styOut').textContent = dir(E.stY, 'back', 'forward'); }
  setRange('ped', Math.round(E.ped * 100)); $('pedOut').textContent = dir(E.ped, 'right', 'left'); SWS.forEach((w, i) => { swEl[i].checked = w[1](); });
  const hud = $('hud'); hud.hidden = !S.hud;
  if (S.hud) {
    const w = []; if (E.e[0].uns > 0) w.push('Left inlet unstart'); if (E.e[1].uns > 0) w.push('Right inlet unstart'); if (E.e[0].fail) w.push('Left engine failed'); if (S.hud === 'hyd' && E.warn.hyd && E.warn.hyd.some(Boolean)) w.push('Hydraulic pressure low'); if (E.warn.fuel && E.fly) w.push('Fuel low'); if (E.xfer) w.push(E.xfer > 0 ? 'Fuel moves aft' : 'Fuel moves forward');
    const html = '<h4><b>' + (E.fly ? 'Mach ' + f2(E.M) : E.roll ? f0(E.v / KT) + ' kt' : 'On the ground') + '</b><span>' + (E.fly ? r100(E.alt / FT) + ' ft' : '') + '</span></h4>' + hudRows().map(r => '<div class="hr"><span>' + r[0] + '</span><b' + (r[2] == null ? ' class="w2"' : '') + '>' + r[1] + '</b>' + (r[2] == null ? '' : '<b>' + r[2] + '</b>') + '</div>').join('') + '<p>' + w.join(' · ') + '</p>';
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
const BLUE = '#3aa0f0', RED = '#e5532d', GREEN = '#1f8f5f', GOLD = '#d99a1b';
function drawTemp(cv) {
  const h = E.fly ? E.alt : 24400, A = axes(cv, 0, 3.4, -100, 500, [0, 1, 2, 3], [0, 100, 200, 300, 400], 'Mach', '°C'); A.x.fillStyle = 'rgba(229,83,45,.12)'; A.x.fillRect(A.X(0), A.Y(500), A.X(3.4) - A.X(0), A.Y(150) - A.Y(500)); A.txt('aluminium gets weak', 0.08, 170, RED); A.line(M => tatOf(M, 24400), A.t.text, 2.8); A.txt('TAT at 80 000 ft', 0.9, -50, A.t.text); if (E.fly) A.dot(E.M, E.tat, f0(E.tat) + ' °C');
}
function drawCp(cv) {
  const A = axes(cv, 0, 3.4, 12, 40, [0, 1, 2, 3], [15, 20, 25, 30, 35], 'Mach', '% MAC'); A.line(M => acOf(M) * 100, BLUE, 2.8); A.line(() => E.cg * 100, GOLD, 2.4, null, null, 1); A.txt('centre of pressure', 1.45, 36.6, BLUE); A.txt('centre of gravity', 0.06, E.cg * 100 - 2.4, GOLD); if (E.fly) { A.dot(E.M, E.cg * 100, f1(E.cg * 100) + ' %', 1); }
}
function drawLift(cv) {
  const m = E.fly ? E.M : 0.42, A = axes(cv, 0, 20, 0, 1, [0, 5, 10, 15, 20], [0, 0.2, 0.4, 0.6, 0.8], 'angle of attack °', 'CL'); A.line(a => clOf(a, m, false), '#8c9cab', 2.2); A.line(a => clOf(a, m), A.t.text, 2.8); A.txt('with vortices', 13.6, 0.80, A.t.text, 'right'); A.txt('without', 19.8, 0.5, '#8c9cab', 'right'); A.line(() => 0, RED, 0.1); A.x.setLineDash([4 * A.k, 3 * A.k]); A.x.strokeStyle = RED; A.x.beginPath(); A.x.moveTo(A.X(14), A.Y(0)); A.x.lineTo(A.X(14), A.Y(1)); A.x.stroke(); A.x.setLineDash([]); A.txt('limit', 14.3, 0.05, RED); if (E.fly) A.dot(E.alpha, clOf(Math.max(0, E.alpha), m), f1(E.alpha) + '°', 1);
}
function drawDrag(cv) {
  const W = massOf(E) * G0, F = { alpha: 3, trim: -2, gear: 0, chute: 0 }, D = M => { const h = profAlt(M), q = 0.7 * isaP(h) * M * M, cl = W / (q * AC.S); F.alpha = alphaOf(cl, M); const c = cdParts(F, cl, M); return q * AC.S * (c.zero + c.par + c.ind + c.trim) / 1000; };
  if (!drawDrag.c || drawDrag.m !== f0(W / 5e4)) { drawDrag.m = f0(W / 5e4); drawDrag.c = span(0.6, 3.3, 54).map(M => [M, D(M)]); }
  const A = axes(cv, 0.6, 3.3, 0, 200, [1, 1.5, 2, 2.5, 3], [0, 50, 100, 150, 200], 'Mach', 'kN'); A.x.fillStyle = 'rgba(245,166,35,.13)'; A.x.fillRect(A.X(0.95), A.Y(200), A.X(1.25) - A.X(0.95), A.Y(0) - A.Y(200)); A.line(M => 2 * abThr(profAlt(M), M), RED, 2.2); A.line(M => tab(drawDrag.c, M), A.t.text, 2.8); A.txt('thrust, full afterburner', 3.25, 186, RED, 'right'); A.txt('drag', 1.9, tab(drawDrag.c, 1.9) - 16, A.t.text); if (E.fly) A.dot(E.M, tab(drawDrag.c, E.M), 'Mach ' + f2(E.M), 1);
}
function drawProf(cv) {
  const A = axes(cv, 0.5, 3.4, 20, 95, [1, 1.5, 2, 2.5, 3], [20, 40, 60, 80], 'Mach', '1000 ft'); [350, 450].forEach(k => { A.line(M => altFor(M, k * KT) / FT / 1000, A.t.muted, 1.2, null, null, 1); }); A.txt('450 KEAS', 1.95, 49, A.t.muted); A.txt('350 KEAS', 1.42, 57, A.t.muted, 'right'); A.line(M => profAlt(M) / FT / 1000, A.t.text, 2.8, 0.7); if (E.fly) A.dot(E.M, E.alt / FT / 1000, f0(E.cas) + ' KEAS', E.M < 1.5);
}
function drawTurn(cv) {
  const v = E.fly ? E.tas : 950, r = b => v * v / (G0 * Math.tan(b * D2R)) / 1000, A = axes(cv, 5, 60, 0, 500, [10, 20, 30, 40, 50, 60], [0, 100, 200, 300, 400], 'bank °', 'radius km'); A.line(b => Math.min(505, r(b)), A.t.text, 2.8, 10.4); A.line(b => 128 * 128 / (G0 * Math.tan(b * D2R)) / 1000, BLUE, 2.2); A.txt('Mach 3.2', 14, 420, A.t.text); A.txt('airliner at 250 kt', 34, 24, BLUE); const b = E.fly ? Math.abs(E.bank) : 0; if (b > 10.5) A.dot(b, r(b), f0(r(b) / 5) * 5 + ' km');
}
function drawSpike(cv) { const A = axes(cv, 0, 3.4, 0, 80, [0, 1, 1.6, 2.4, 3.2], [0, 20, 40, 60], 'Mach', 'cm aft'); A.line(M => spikeAt(M) * 66, A.t.text, 2.8); A.txt('fully forward', 0.3, 5, A.t.muted); if (E.fly) A.dot(E.M, E.e[0].spike * 66, f0(E.e[0].spike * 66) + ' cm', E.M > 3); }
function drawShare(cv) {
  const A = axes(cv, 0, 3.4, 0, 100, [0, 1, 2.2, 3.2], [0, 25, 50, 75, 100], 'Mach', '% of thrust'), L = [['engine', RED], ['ejector', GOLD], ['inlet', BLUE]], N = 60; let base = Array(N + 1).fill(0); L.forEach(q => { const top = base.map((b, i) => b + tab(SHARE[q[0]], i / N * 3.4)), sum = i => ['inlet', 'engine', 'ejector'].reduce((s, k) => s + tab(SHARE[k], i / N * 3.4), 0); A.x.globalAlpha = 0.75; A.x.fillStyle = q[1]; A.x.beginPath(); for (let i = 0; i <= N; i++) A.x.lineTo(A.X(i / N * 3.4), A.Y(base[i] / sum(i) * 100)); for (let i = N; i >= 0; i--) A.x.lineTo(A.X(i / N * 3.4), A.Y(top[i] / sum(i) * 100)); A.x.fill(); A.x.globalAlpha = 1; base = top; });
  A.x.font = '600 ' + 12 * A.k + 'px Inter, system-ui, sans-serif'; A.txt('engine', 0.9, 40, '#fff'); A.txt('ejector', 2.62, 52, '#fff'); A.txt('inlet', 2.7, 82, '#fff'); A.x.strokeStyle = A.t.text; A.x.lineWidth = 2 * A.k; A.x.beginPath(); const M = E.fly ? E.M : 0; A.x.moveTo(A.X(M), A.Y(0)); A.x.lineTo(A.X(M), A.Y(100)); A.x.stroke();
}
function drawStop(cv) {
  const A = axes(cv, 0, 2400, 0, 180, [0, 500, 1000, 1500, 2000], [0, 50, 100, 150], 'distance m', 'kt'); if (!drawStop.ref) { const run = n => { const e = newState(), L = []; rollState(e, 155); runSeq(e, n); for (let i = 0; i < 4200; i++) { stepSim(e, 1 / 60); if (i % 12 === 0) L.push([e.dist, e.v / KT]); if (e.v < 0.1) break; } L.push([e.dist, 0]); return L; }; drawStop.ref = [run('land'), run('nochute')]; }
  drawStop.ref.forEach((L, i) => { const c = i ? '#8c9cab' : GREEN; A.x.strokeStyle = c; A.x.lineWidth = 2.4 * A.k; A.x.beginPath(); L.forEach(p => A.x.lineTo(A.X(p[0]), A.Y(p[1]))); A.x.stroke(); }); A.txt('with chute', 90, 60, GREEN); A.txt('without', 1720, 105, '#8c9cab'); if (E.roll && E.dist > 5) A.dot(E.dist, E.v / KT, f0(E.v / KT) + ' kt');
}
let chartT = 0;
const CHART = { temp: drawTemp, cp: drawCp, lift: drawLift, drag: drawDrag, prof: drawProf, turn: drawTurn, spike: drawSpike, share: drawShare, stop: drawStop };
function drawCharts(force) { const now = performance.now(); if (!force && now - chartT < 120) return; chartT = now; document.querySelectorAll('.chart').forEach(c => { if (c.offsetParent === null) return; for (const k in CHART) if (c.classList.contains(k)) CHART[k](c); }); }

/* ---------- Instrumente: vorn Rundinstrumente mit Zeigern, hinten Radarbild, Sichtgerät und Navigationsanzeige ---------- */
let panelT = 0, panelKey = '';
const TX = x => (t, a, b, s, c, al) => { x.font = '600 ' + s + 'px "Barlow Condensed", Arial, sans-serif'; x.fillStyle = c || '#e8ecee'; x.textAlign = al || 'center'; x.fillText(t, a, b); };
/* Zeigerinstrument: Mitte, Radius, Wert, von, bis, Schritt der Zahlen, Titel */
function needle(x, t, d, v, a, b, step, name, div, red) {
  const X0 = d[1], Y0 = d[2], R = d[3], an = q => (135 + 270 * clamp((q - a) / (b - a), 0, 1)) * D2R; x.fillStyle = '#07090a'; x.beginPath(); x.arc(X0, Y0, R, 0, TAU); x.fill(); x.strokeStyle = '#dfe5e8'; x.lineWidth = 2.4; for (let q = a; q <= b + 1e-6; q += step) { const c = Math.cos(an(q)), s = Math.sin(an(q)); x.beginPath(); x.moveTo(X0 + c * R * 0.80, Y0 + s * R * 0.80); x.lineTo(X0 + c * R * 0.95, Y0 + s * R * 0.95); x.stroke(); if (R > 48) t(f0(q / (div || 1)), X0 + c * R * 0.62, Y0 + s * R * 0.62 + 6, Math.max(15, R * 0.25)); }
  if (red != null) { x.strokeStyle = '#e8412c'; x.lineWidth = 5; x.beginPath(); x.arc(X0, Y0, R * 0.92, an(red), an(b)); x.stroke(); } t(name, X0, Y0 + R * 0.88, Math.max(14, R * 0.27), '#aeb7bc'); const c = Math.cos(an(v)), s = Math.sin(an(v)); x.strokeStyle = '#f6f8f8'; x.lineWidth = Math.max(4, R * 0.07); x.beginPath(); x.moveTo(X0 - c * R * 0.15, Y0 - s * R * 0.15); x.lineTo(X0 + c * R * 0.78, Y0 + s * R * 0.78); x.stroke(); x.fillStyle = '#4a5055'; x.beginPath(); x.arc(X0, Y0, R * 0.12, 0, TAU); x.fill();
}
function drawPilot(x, W, H) {
  const t = TX(x), on = E.volts > 18, D = {}, e = E.e; DIALS.forEach(d => { D[d[0]] = d; }); x.fillStyle = '#1d2124'; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 30; i++) { x.beginPath(); x.arc(16 + i * 41, 12, 3, 0, TAU); x.arc(16 + i * 41, H - 12, 3, 0, TAU); x.fill(); }
  const N = (k, ...a) => needle(x, t, D[k], ...a); N('kias', E.cas, 0, 600, 100, 'KEAS', 1, 500); N('alt', E.alt / FT, 0, 90000, 10000, 'ALT 1000', 1000); N('vsi', E.gam * 6, -60, 60, 20, 'VERT SPD', 1); N('aoa', E.alpha, 0, 20, 5, 'ALPHA', 1, 14);
  [0, 1].forEach(i => { const s = i ? 'R' : 'L'; N('spk' + s, e[i].spike * 26, 0, 26, 13, 'SPIKE ' + s); N('fwd' + s, e[i].fwd * 100, 0, 100, 50, 'FWD DR ' + s); N('rpm' + s, e[i].rpm, 0, 9000, 3000, 'RPM', 1000, 7450); N('egt' + s, e[i].egt, 0, 1000, 500, 'EGT', 100, 830); N('noz' + s, e[i].noz, 0, 100, 50, 'NOZZLE'); N('ff' + s, e[i].ff / 1000, 0, 24, 12, 'FUEL FLOW'); N('hyd' + (i ? 'B' : 'A'), E.hyd[i], 0, 4000, 2000, 'HYD ' + (i ? 'B' : 'A'), 1000); });
  N('cg', E.cg * 100, 10, 30, 5, 'CG', 1, 25.5); N('fuel', fuelOf(E) / 1000, 0, 40, 10, 'FUEL t'); N('cit', E.tat, -100, 500, 200, 'INLET °C', 1, 427);
  /* Horizont und Kurs */
  const a = D.adi, h = D.hsi; x.save(); x.beginPath(); x.arc(a[1], a[2], a[3], 0, TAU); x.clip(); x.translate(a[1], a[2]); x.rotate(-E.bank * D2R); const py = E.pit * 4.4; x.fillStyle = '#8fa3b2'; x.fillRect(-260, -400 + py, 520, 400); x.fillStyle = '#17191b'; x.fillRect(-260, py, 520, 400); x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.moveTo(-260, py); x.lineTo(260, py); x.stroke(); for (let p = -20; p <= 20; p += 10) if (p) { x.strokeStyle = p > 0 ? '#1b1e20' : '#e8ecee'; x.beginPath(); x.moveTo(-34, py - p * 4.4); x.lineTo(34, py - p * 4.4); x.stroke(); } x.restore(); x.strokeStyle = '#ffb224'; x.lineWidth = 6; x.beginPath(); x.moveTo(a[1] - 70, a[2]); x.lineTo(a[1] - 24, a[2]); x.lineTo(a[1] - 14, a[2] + 12); x.moveTo(a[1] + 70, a[2]); x.lineTo(a[1] + 24, a[2]); x.lineTo(a[1] + 14, a[2] + 12); x.stroke(); if (!on) { x.fillStyle = '#d6362c'; x.fillRect(a[1] - 70, a[2] + 50, 52, 26); t('OFF', a[1] - 44, a[2] + 71, 24, '#fff'); }
  x.fillStyle = '#07090a'; x.beginPath(); x.arc(h[1], h[2], h[3], 0, TAU); x.fill(); const hd = (S.hdg || 0); for (let q = 0; q < 360; q += 10) { const r = (q - hd - 90) * D2R, c = Math.cos(r), s = Math.sin(r), l = q % 30 ? 0.88 : 0.82; x.strokeStyle = '#dfe5e8'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(h[1] + c * h[3] * l, h[2] + s * h[3] * l); x.lineTo(h[1] + c * h[3] * 0.95, h[2] + s * h[3] * 0.95); x.stroke(); if (q % 30 === 0) t(q % 90 ? q / 10 : 'NESW'[q / 90], h[1] + c * h[3] * 0.68, h[2] + s * h[3] * 0.68 + 8, 25); } x.strokeStyle = '#ffb224'; x.lineWidth = 5; x.beginPath(); x.moveTo(h[1], h[2] - 52); x.lineTo(h[1], h[2] + 46); x.moveTo(h[1] - 32, h[2] - 6); x.lineTo(h[1] + 32, h[2] - 6); x.moveTo(h[1] - 14, h[2] + 34); x.lineTo(h[1] + 14, h[2] + 34); x.stroke();
  /* Dreifachanzeige: Fahrt, Höhe, Machzahl */
  x.fillStyle = '#050607'; x.fillRect(300, 20, 146, 72); x.strokeStyle = '#5b646a'; x.lineWidth = 3; x.strokeRect(300, 20, 146, 72); if (on) { const c = '#ff9a4a'; t(f0(E.cas).padStart(3, '0'), 336, 50, 30, c); t(f2(E.M || 0), 408, 50, 30, c); t(r100(E.alt / FT), 373, 84, 32, c); } t('KEAS', 336, 108, 15, '#aeb7bc'); t('MACH', 408, 108, 15, '#aeb7bc');
  /* Warnfeld */
  const L = [['L UNSTART', E.warn.uns && E.warn.uns[0]], ['R UNSTART', E.warn.uns && E.warn.uns[1]], ['HYD A', E.warn.hyd && E.warn.hyd[0]], ['HYD B', E.warn.hyd && E.warn.hyd[1]], ['GEN', E.warn.gen && (E.warn.gen[0] || E.warn.gen[1])], ['FUEL LOW', E.warn.fuel], ['CG', E.fly && E.warn.cg], ['SAS OUT', !E.sas]]; L.forEach((q, i) => { const X0 = 60 + (i % 2) * 118, Y0 = 560 + (i >> 1) * 38; x.fillStyle = q[1] && on ? '#ffb224' : '#262b2f'; x.fillRect(X0, Y0, 112, 32); t(q[0], X0 + 56, Y0 + 24, 22, q[1] && on ? '#1a1204' : '#5d676e'); });
  t('SR-71A', 176, 60, 30, '#9aa4aa'); t('61-7962', 176, 92, 26, '#9aa4aa'); [0, 1, 2].forEach(i => { x.fillStyle = E.gear > 0.999 && on ? '#35d06a' : E.gear > 0.001 && on ? '#d6362c' : '#262b2f'; x.beginPath(); x.arc(86 + i * 30, 745, 10, 0, TAU); x.fill(); }); t('GEAR', 116, 782, 20, '#aeb7bc');
}
function drawRso(x, W, H) {
  const t = TX(x), on = E.volts > 18, k = W / 0.72; x.fillStyle = '#1d2124'; x.fillRect(0, 0, W, H); const cx = W / 2, cy = H / 2 - 0.085 * k, R = 0.088 * k; x.fillStyle = '#04110a'; x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.fill();
  if (on) { x.save(); x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.clip(); const o = (tAnim * 14) % 80; x.strokeStyle = 'rgba(90,240,140,.55)'; x.lineWidth = 3; for (let i = -1; i < 5; i++) { x.beginPath(); for (let q = -R; q <= R; q += 14) x.lineTo(cx + q, cy - R + i * 80 + o + 22 * Math.sin(q * 0.03 + i * 2.2)); x.stroke(); } x.fillStyle = 'rgba(90,240,140,.3)'; [[-50, 30], [60, -40], [10, 70]].forEach(q => { x.beginPath(); x.ellipse(cx + q[0], cy + ((q[1] + o * 2 + R) % (2 * R)) - R, 34, 18, 0.5, 0, TAU); x.fill(); }); x.strokeStyle = '#7dffb0'; x.beginPath(); x.moveTo(cx, cy - R); x.lineTo(cx, cy + R); x.moveTo(cx - R, cy); x.lineTo(cx + R, cy); x.stroke(); x.restore(); }
  const vx = cx - 0.22 * k, vy = H / 2 - 0.10 * k, r2 = 0.068 * k; x.fillStyle = '#0b1420'; x.beginPath(); x.arc(vx, vy, r2, 0, TAU); x.fill(); if (on) { x.save(); x.beginPath(); x.arc(vx, vy, r2, 0, TAU); x.clip(); x.fillStyle = '#b59a72'; x.fillRect(vx - r2, vy - r2 * 0.2, 2 * r2, 2 * r2); x.fillStyle = '#1b2c4c'; x.fillRect(vx - r2, vy - r2, 2 * r2, r2 * 0.8); x.fillStyle = '#8a7350'; x.beginPath(); x.ellipse(vx + 10, vy + 40, 60, 16, 0.2, 0, TAU); x.fill(); x.restore(); } t('VIEW SIGHT', vx, vy + r2 + 34, 24, '#aeb7bc'); t('RADAR', cx, cy + R + 32, 24, '#aeb7bc');
  x.fillStyle = '#050607'; x.fillRect(660, 60, 320, 150); if (on) { const c = '#ff9a4a', la = 36.2 + (S.pos || 0) / 111, m = v => f0(Math.floor(v)).padStart(2, '0') + '° ' + f1((v % 1) * 60).padStart(4, '0'); t('N ' + m(la), 820, 104, 38, c); t('W 115° 14.6', 820, 146, 38, c); t(E.fly && E.alt > 15000 ? 'STAR ON' : 'STAR OFF', 820, 192, 34, E.fly && E.alt > 15000 ? '#7dffb0' : c); } t('ASTRO-INERTIAL NAV', 820, 240, 24, '#aeb7bc');
  const d = (X0, v, a, b, st, n, dv) => needle(x, t, [0, X0, 520, 76], v, a, b, st, n, dv); d(130, E.cas, 0, 600, 100, 'KEAS'); d(320, E.alt / FT, 0, 90000, 10000, 'ALT 1000', 1000); d(510, E.M || 0, 0, 4, 1, 'MACH'); d(700, fuelOf(E) / 1000, 0, 40, 10, 'FUEL t'); d(890, E.cg * 100, 10, 30, 5, 'CG'); for (let i = 0; i < 10; i++) { x.fillStyle = '#3a4148'; x.fillRect(662 + i * 32, 300, 24, 40); x.fillStyle = '#c4cbd0'; x.fillRect(669 + i * 32, 306 + (i % 3 ? 0 : 14), 10, 16); }
}
function drawPanel(force) {
  const now = performance.now(); if (!force && now - panelT < 160) return; if (!(P_PAN.g.visible || P_RSO.g.visible) || (!force && camera.position.distanceTo(controls.target) > 14)) return;
  const key = [E.cas, E.alt / 30, E.M * 100, E.alpha * 5, E.bank * 2, E.pit * 4, E.gam * 5, E.e[0].rpm / 20, E.e[1].rpm / 20, E.e[0].egt / 4, E.e[1].egt / 4, E.e[0].noz, E.e[0].spike * 60, E.e[0].fwd * 40, E.cg * 1000, fuelOf(E) / 100, E.tat, E.volts, E.hyd[0] / 50, E.hyd[1] / 50, E.gear * 20, (S.hdg || 0) * 2, E.fly && inCockpit === 2 ? tAnim * 5 : 0].map(v => Math.round(v || 0)).join() + JSON.stringify(E.warn) + E.sas; if (!force && key === panelKey) return; panelKey = key; panelT = now;
  [drawPilot, drawRso].forEach((f, i) => { const c = SCR.cv[i], x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); f(x, c.width, c.height); SCR.tex[i].needsUpdate = true; }); dirty = true;
}
