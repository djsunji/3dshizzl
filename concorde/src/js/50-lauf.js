/* Concorde, Teil 50: Reiter Fly. Triebwerke und Flugzustand bedienen, Anzeigen, Meldungen, Anzeige im Bild, Diagramme, Instrumente im Flugdeck.
   Der Zustand E kommt aus dem Rechenkern (00-rechnen.js). */
const E = newState();
let dirty = true;                       // das Bild muss neu gezeichnet werden
const S = { skin: 1, cut: false, labels: true, flows: true, motion: 'real', hud: false, ovr: '', pause: false, sel: null, lesson: -1, lblIds: [], act: '', free: false, stick: null };
const f0 = v => String(Math.round(v)), f1 = v => v.toFixed(1), f2 = v => v.toFixed(2);
const NOTES = {
  st1: 'Ground air is connected. Concorde has no auxiliary power unit.', st2: 'Engine 3 turns on ground air.', st3: 'Fuel on at about 12 % N2: the combustor lights and the engine speeds up by itself.', st4: 'Engine 2 follows. Green and blue hydraulics now have pressure.', st5: 'Engine 4.', st6: 'Engine 1.', st7: 'All four engines at idle. The ground air is taken away.',
  sd1: 'All engines at idle.', sd2: 'Fuel off: the engines run down.', sd3: 'Engines off, no hydraulic pressure any more.',
  fc1: 'Column back: all six elevons go trailing edge up.', fc2: 'Column forward: trailing edge down.', fc3: 'Wheel left: left elevons up, right elevons down.', fc4: 'Wheel right: the other way round.', fc5: 'Left pedal: both rudder sections to the left.', fc6: 'Right pedal: both to the right.', fc7: 'Check complete.',
  ab1: 'More power, still without reheat.', ab2: 'Full dry thrust: 139 kN per engine.', ab3: 'Reheat on. The primary nozzle opens and the thrust rises to 169 kN per engine.', ab4: 'Reheat off, the nozzle closes again.', ab5: 'Back to a low setting.',
  ac1: 'Mach 0.95 at 28 000 ft. Full power, reheat on, fuel is pumped aft.', ac2: 'Through Mach 1. The passengers feel only a small push from the reheat.', ac3: 'The intake ramps start to move at Mach 1.3.', ac4: 'Mach 1.7: reheat off. From here Concorde supercruises.', ac5: 'Mach 2.0 above 50 000 ft. The tail tank is full.',
  de1: 'Throttles back. The aircraft slows down and descends, fuel is pumped forward.', de2: 'The ramps go up again below Mach 1.3.', de3: 'Subsonic again, well before the coast.',
  to1: 'Brakes on, full power, reheat lights.', to2: 'Brakes off. The acceleration is stronger than in any subsonic airliner.', to3: 'V1, 165 kt: from here the take-off is continued.', to4: 'VR, 195 kt: the nose is raised to about 13°. The wing has no flaps.', to5: v => 'Lift-off after about ' + f0(E.liftD / 50) * 50 + ' m.', to6: 'Gear up.', to7: 'Noise abatement: reheat off and power reduced.', to8: 'Nose from 5° up towards the climb position.',
  la1: 'Touchdown at 160 kt, nose high, engines at idle.', la2: 'Reverse thrust: the buckets close behind the nozzles.', la3: 'The nose is lowered.', la4: 'Carbon brakes on.', la5: 'Reverse back to idle.', la6: v => 'Stopped after ' + f0(E.dist / 10) * 10 + ' m.', ln2: 'The nose is lowered. No reverse this time.', ln3: 'Carbon brakes only.',
  ef1: 'Four engines at Mach 2.', ef2: 'Engine 1 has failed. Its spill door opens and dumps the air, so the other intake is not disturbed.', ef3: 'The nose yaws left by about 1°. The rudder corrects it automatically.', ef4: 'Fuel and ignition again: the engine relights while it windmills.', ef5: 'Engine 1 is running again.',
  ro1: 'Right turn: left elevons down, right elevons up.', ro2: 'And to the other side.', ro3: 'Wings level.',
  no1: 'Nose up, then the visor rises: supersonic position.', no2: 'Visor down, nose 5° down: take-off and initial climb.', no3: 'Nose 12.5° down: the pilots see the runway in spite of the high angle of attack.', no4: 'Back to 5° for taxiing.',
  ge1: 'All four generators are working.', ge2: 'Generator 1 off: the other three supply everything.', ge3: 'All four generators off. Green hydraulic pressure now drives the emergency generator.', ge4: 'The generators are back.',
  hy1: 'Green, blue and yellow: 4000 psi.', hy0: v => ['Green', 'Blue', 'Yellow'][v - 1] + ' has no pressure. ' + (v < 3 ? 'The other main system still moves every surface, yellow can take over.' : 'Green and blue still move every surface.'), hyb: 'No pressure at all: the control surfaces stay where they are. There is no way to fly without hydraulics.',
  gu: 'Gear up. The main legs get shorter while they fold inwards.', gd: 'Gear down. Compare the drag.', gg: 'On the ground the landing gear stays down: weight on wheels.',
  al: v => v + '°: ' + (v < 5 ? 'hardly any vortex.' : v < 11 ? 'the vortices grow along the leading edge.' : 'strong vortices carry a good part of the weight.'),
  ma: v => 'Mach ' + v + ' on the climb profile: ' + f0(E.alt / FT / 100) * 100 + ' ft, ' + f0(E.cas) + ' KCAS.', cg: v => 'Centre of gravity to ' + f1(v * 100) + ' %: the pumps move the fuel. Watch the elevons.',
  kt: v => v + ' kt: ' + f1(E.alpha) + '° angle of attack and ' + f0(E.D ? E.D.sum / 1000 : 0) + ' kN drag.', bk: v => +v ? v + '° of bank.' : 'Wings level.', do1: 'Door open.', do0: 'Door closed and locked.', dof: 'In flight the cabin pressure holds the doors shut.',
  s_p: 'Column back: all six elevons trailing edge up. In flight the tail is pushed down and the nose rises.', s_l: 'Wheel left: left elevons up, right elevons down.', s_r: 'Left pedal: the rudder goes to the left.', s_0: 'Centred: the surfaces return to neutral.', sk: 'Hydraulic pressure is needed for the surfaces: start the engines first.', rh1: 'Reheat on.', rh0: 'Reheat off.', rv1: 'Reverse: the buckets turn to 73° and send the exhaust forward.', rv0: 'Buckets at 21°, the take-off position.', n0: 'Nose and visor up.', n5: 'Nose 5° down.', n12: 'Nose 12.5° down.'
};
function noteText() { const n = E.note; if (!n) return ''; if (/^fc[1-7]/.test(n.k) && Math.max.apply(null, E.hyd) < 1000) return 'The column moves, but without hydraulic pressure the surfaces do not follow.'; const t = NOTES[n.k]; return typeof t === 'function' ? t(n.v) : (t || ''); }

/* ---------- Betriebszustand einstellen ---------- */
const FLY = {
  climb: { M: 0.95, prof: 1, fuel: 0.75, cg: 0.555 }, cruise: { M: 2, prof: 1, fuel: 0.55, cg: 0.59 }, cgfwd: { M: 2, prof: 1, fuel: 0.55, cg: 0.545 }, sub: { M: 0.95, ft: 28000, fuel: 0.6, cg: 0.555 },
  slow: { M: 0.40, ft: 8000, man: 'alpha', alpha: 8, fuel: 0.3, nose: 5 }, gear: { M: 0.32, ft: 3000, gear: 1, fuel: 0.3, nose: 5 }, approach: { M: 0.245, ft: 900, man: 'approach', gear: 1, nose: 12.5, fuel: 0.13 }
};
function setRun(r) {
  if (r == null) return; S.stick = null; S.free = false; S.act = r; const n = E.noteN;
  if (r === 'off') coldState(E); else if (r === 'idle') idleState(E); else if (r === 'power') { idleState(E); all4(E, 100); for (let i = 0; i < 600; i++) stepSim(E, 1 / 60); } else if (r === 'landed') { rollState(E, 0, 0.13, 0); E.nose = E.noseTo = 12.5; } else if (r === 'lineup') { rollState(E, 0, 0.98, 0); E.nose = E.noseTo = 5; E.vis = 1; } else flyState(E, FLY[r]);
  if (r === 'approach' || r === 'gear' || r === 'landed' || r === 'lineup') E.sw.land = true; E.note = null; E.noteN = n + 1;
}
const need = k => { if (S.act !== k || !E.fly) setRun(k); };
/* Zustand auf dem Steigprofil; der Kraftstoff bleibt wie er ist, der Schwerpunkt passt zur Machzahl */
function onProfile(M) { const k = fuelOf(E) / AC.fuel, keep = E.fly && k > 0.3 && S.act !== 'approach', cg = S.act === 'cgfwd' ? E.cg : null, act = S.act; S.stick = null; S.free = false; const n = E.noteN; flyState(E, { M: M, prof: 1, fuel: keep ? k : 0.6, cg: cg == null ? tab([[0.95, 0.555], [1.3, 0.572], [1.7, 0.585], [2, 0.59]], M) : cg }); if (M > 0.96 && M < 1.7) { E.rht = true; all4(E, 100); } E.noteN = n; S.act = act === 'cgfwd' || act === 'climb' ? act : 'cruise'; }

/* ---------- Befehle für Knöpfe in Lektionen ---------- */
const reCam = () => { placeRoot(0); if (S.base && S.base.cam) goCam(S.base.cam, S.base.wide); };                    // nach dem Wechsel zwischen Boden und Flug wieder richtig hinsehen
const ACT = {
  preset(a) { runPreset(a); }, motion(a) { S.motion = a; S.pause = false; syncRun(true); }, cam(a) { goView(a); }, view(a) { if (a === 'in') { applySet(S.base); return; } parts.forEach(p => { p.on = true; }); S.cut = false; applyVis(); syncView(); goCam(CAMS.home, true); }, tab(a) { Rahmen.show(a); }, run(a) { setRun(a); reCam(); },
  seq(a) {
    if (a === 'start') { if (E.fly || E.roll || E.e.some(e => e.run)) setRun('off'); } else if (a === 'stop') { if (E.fly || E.roll || !E.e[0].run) setRun('idle'); } else if (a === 'check' || a === 'reheat') { if (E.fly || E.roll || !E.e.every(e => e.run)) setRun('idle'); }
    else if (a === 'accel') { if (S.act !== 'climb' || E.M > 0.97) setRun('climb'); } else if (a === 'land' || a === 'norev') { S.act = 'landed'; } else if (a === 'takeoff') S.act = 'lineup'; else if (a === 'roll') need('sub'); else if (a === 'nose') { if (E.fly && E.M > 0.8) setRun('gear'); } else if (!E.fly || E.M < 1.9) setRun('cruise');
    S.stick = null; S.free = false; runSeq(E, a); if (a === 'land' || a === 'norev') { S.run = S.run || {}; S.run.k = a; TRACE[a] = []; } if (a === 'takeoff' || a === 'land' || a === 'norev') reCam();
  },
  skin(a) { S.skin = +a; applyVis(); syncView(); }, cut(a) { S.cut = a === '1'; applyVis(); syncView(); }, ovr(a) { S.ovr = a; applyVis(); syncView(); },
  door(a) { if (E.fly || E.roll) { say(E, 'dof'); return; } E.doorTo = +a; say(E, 'do' + a); },
  gear(a) { if (!E.fly) { say(E, 'gg'); return; } if (E.M > 0.6) setRun('gear'); E.gearTo = +a; say(E, a === '1' ? 'gd' : 'gu'); },
  nose(a) { if (E.fly && E.M > 0.8 && +a) setRun('gear'); E.seq = null; E.noseTo = +a; say(E, +a > 10 ? 'n12' : +a ? 'n5' : 'n0'); },
  alpha(a) { if (!E.fly || E.man !== 'alpha') setRun('slow'); E.aCmd = +a; say(E, 'al', a); }, mach(a) { onProfile(+a); say(E, 'ma', a); }, cg(a) { if (!E.fly || E.M < 1.9) setRun('cgfwd'); S.act = 'cgfwd'; E.cgTo = +a; say(E, 'cg', a); },
  bank(a) { need('sub'); E.seq = null; E.bankTo = +a; say(E, 'bk', a); }, ias(a) { if (S.act !== 'approach' || !E.fly) setRun('approach'); let m = 0.2; for (let k = 0.18; k < 0.5; k += 0.001) if (casOf(k, E.alt) / KT <= +a) m = k; E.M = m; for (let i = 0; i < 240; i++) { stepSim(E, 1 / 60); if (i % 60 === 59) all4(E, thrFor(E)); } say(E, 'kt', a); },
  stick(x, y, p) { E.seq = null; if (E.fly || E.roll) return; if (Math.max.apply(null, E.hyd) < 1000) say(E, 'sk'); else say(E, +y ? 's_p' : +x ? 's_l' : +p ? 's_r' : 's_0'); S.stick = [+x, +y, +(p || 0)]; },
  thr(a) { E.seq = null; if (E.fly || E.roll || !E.e.every(e => e.run)) setRun('idle'); all4(E, +a); }, rht(a) { E.rht = a === '1'; if (E.rht) all4(E, 100); say(E, 'rh' + a); }, rev(a) { if (E.fly) setRun('idle'); if (!E.e[0].run) setRun('idle'); E.rht = false; E.revOn = a === '1'; all4(E, E.revOn ? 70 : 5); say(E, 'rv' + a); },
  hyd(i, v) { E.hydOn = [true, true, true]; if (i === '0') { if (v === '0') E.hydOn = [false, false, false]; } else if (v === '0') E.hydOn[+i - 1] = false; say(E, v === '1' ? 'hy1' : i === '0' ? 'hyb' : 'hy0', +i); }
};
/* Bewegungen, die nicht im Rechenkern stecken: Säule am Boden, Beschleunigen aus dem Überschuss an Schub, Spur der Landung */
const TRACE = { land: null, norev: null };
function moveExtra(dt) {
  if (S.stick) { const k = Math.min(1, dt * 5); E.stX += (S.stick[0] - E.stX) * k; E.stY += (S.stick[1] - E.stY) * k; E.ped += (S.stick[2] - E.ped) * k; }
  if (S.free && E.fly && E.D && E.man !== 'alpha' && !E.seq) { E.M = clamp(E.M + (E.Th - E.D.sum) / massOf(E) / sound(E.alt) * dt * 8, E.prof ? 0.6 : 0.24, 2.04); if (E.prof) E.alt = profAlt(E.M); }
  if (E.roll && S.run && E.seq && TRACE[S.run.k]) { const L = TRACE[S.run.k], l = L[L.length - 1]; if (!l || E.dist - l[0] > 15 || E.v < 0.1 && l[1] > 0.1) L.push([E.dist, E.v / KT]); }
}
function act(cmd) { const q = cmd.split(':'); if (ACT[q[0]]) ACT[q[0]](q[1], q[2], q[3]); dirty = true; syncRun(true); drawCharts(true); }

/* ---------- Anzeigen im Reiter Fly: [Schlüssel, Name, Einheit, von, bis, grüner Bereich, rote Marke, Wert, Text, warm] ---------- */
const eng = (i, k, f) => () => E.e[i][k] * (f || 1), r10 = v => f0(v / 10) * 10, r100 = v => f0(v / 100) * 100, r5 = v => f0(v / 5) * 5;
const GAUGES = [
  ['mach', 'Mach', '', 0, 2.2, [1.95, 2.04], 2.05, () => E.M || 0, f2], ['kt', 'KCAS', 'kt', 0, 560, null, 532, () => E.cas || 0, f0], ['alt', 'Alt', 'ft', 0, 62000, null, 60000, () => E.alt / FT, r100],
  ['tat', 'TAT', '°C', -60, 140, null, 127.5, () => E.tat, f0, 1], ['cg', 'CG', '%', 50, 61, null, 59.6, () => E.cg * 100, f1], ['fu', 'Fuel', 'kg', 0, 95000, null, null, () => fuelOf(E), r100]
].concat([0, 1, 2, 3].map(i => ['a' + i, 'N2 eng ' + (i + 1), '%', 0, 110, [64, 101], 104, eng(i, 'n2'), f0])).concat([['egt', 'EGT max', '°C', 0, 850, null, 800, () => Math.max.apply(null, E.e.map(e => e.egt)), r5, 1], ['th', 'Thrust', 'kN', 0, 680, null, null, () => Math.max(0, E.Th / 1000), f0]]);
const GAUGES2 = [['volts', 'Essential bus', 'V DC', 0, 32, [26, 29], null, () => E.volts, f1]].concat(['Green', 'Blue', 'Yellow'].map((n, i) => ['h' + i, n, 'psi', 0, 4600, [3800, 4200], null, () => E.hyd[i], v => f0(v / 50) * 50])).concat([['cab', 'Cabin alt', 'ft', 0, 10000, null, null, () => altOfP(E.cabP) / FT, v => f0(Math.max(0, v) / 100) * 100], ['nos', 'Nose', '° down', 0, 12.5, null, null, () => E.nose, f1]]);
const w1 = (k, i) => () => E.warn[k] && E.warn[k][i];
const CHIPS = [['Ground air', 0, () => E.air], ['Reheat', 0, () => E.e.some(e => e.ab > 0.02)], ['Reverse', 0, () => E.e.some(e => e.rev > 0.5)], ['Fuel transfer', 0, () => !!E.xfer], ['Emergency generator', 0, () => E.ram > 0.5]].concat([0, 1, 2, 3].map(i => ['ENG ' + (i + 1) + ' FAIL', 1, () => E.e[i].fail]), ['GREEN', 'BLUE', 'YELLOW'].map((n, i) => ['HYD ' + n, 1, w1('hyd', i)]), [0, 1, 2, 3].map(i => ['GEN ' + (i + 1), 1, w1('gen', i)]), [['FUEL LOW', 1, () => E.warn.fuel], ['TMO', 1, () => E.warn.tmo], ['CG LIMIT', 1, () => E.fly && E.warn.cg], ['NOSE SPEED', 1, () => E.warn.nose]]);
const SWS = [['Battery', () => E.bat, v => { E.bat = v; }]].concat([0, 1, 2, 3].map(i => ['Generator ' + (i + 1), () => E.gen[i], v => { E.gen[i] = v; }]), ['Green hydraulics', 'Blue hydraulics', 'Yellow hydraulics'].map((n, i) => [n, () => E.hydOn[i], v => { E.hydOn[i] = v; }]), [
  ['Landing gear down', () => !!E.gearTo, v => { ACT.gear(v ? '1' : '0'); }], ['Front door open', () => !!E.doorTo, v => { ACT.door(v ? '1' : '0'); }], ['Position lights', () => E.sw.nav, v => { E.sw.nav = E.sw.bcn = v; }], ['Landing lights', () => E.sw.land, v => { E.sw.land = v; }]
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
  seg('flySeg', 'f', v => { setRun(v); }); seg('motSeg', 'm', v => { S.motion = v; S.pause = v === 'hold'; }); seg('noseSeg', 'n', v => { ACT.nose(v); }); seg('rhtSeg', 'r', v => { E.seq = null; if (v === 'rev') { if (!E.fly) ACT.rev('1'); return; } if (E.revOn) ACT.rev('0'); if (v === 'rht') { if (E.e[0].run) ACT.rht('1'); if (E.fly && E.man === 'level') S.free = true; } else ACT.rht('0'); });
  const rng = (id, fn) => $(id).addEventListener('input', e => { E.seq = null; fn(+e.target.value); dirty = true; syncRun(true); });
  rng('thr', v => { E.mTo = null; E.e.forEach((g, i) => { if (g.run) E.thr[i] = Math.max(5, v); }); if (v < 78) E.rht = false; if (E.fly && E.man === 'level') S.free = true; }); rng('cgs', v => { E.cgTo = v / 1000; }); rng('stx', v => { S.stick = null; if (E.fly) E.bankTo = v * 0.3; else E.stX = v / 100; }); rng('sty', v => { S.stick = null; if (E.fly) E.aCmd = clamp(8 + v * 0.08, 0, 16); else E.stY = v / 100; }); rng('ped', v => { S.stick = null; E.ped = v / 100; });
  [['checkBtn', 'check'], ['toBtn', 'takeoff'], ['accBtn', 'accel'], ['decBtn', 'decel'], ['failBtn', 'fail'], ['landBtn', 'land']].forEach(q => $(q[0]).addEventListener('click', () => act('seq:' + q[1]))); $('startBtn').addEventListener('click', () => { if (running() && !E.fly && !E.roll) act('seq:stop'); else act('seq:start'); });
}
const pct = (el, f) => { el.style.width = clamp(f, 0, 1) * 100 + '%'; };
const setSeg = (id, key, val) => $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset[key] === String(val) ? 'true' : 'false'));
const setRange = (id, v) => { const el = $(id); if (document.activeElement !== el && +el.value !== v) el.value = v; };
const kN = v => f0((v || 0) / 1000), k50 = v => f0(v / 50) * 50;
/* Anzeige im Bild: Zeilen [Name, Wert, Wert 2] je nach Lektion */
function hudRows() {
  const e = E.e[0], one = (n, v) => [n, v, null], D = E.D, k = S.hud, dT = e.door < -0.1 ? 'spilling' : e.door > 0.1 ? 'taking in' : 'closed', nv = E.nose > 0.05 ? f1(E.nose) + '°' : 'up';
  if (k === 'eng') return [one('N1, LP shaft', f0(e.n1) + ' %'), one('N2, HP shaft', f0(e.n2) + ' %'), one('EGT', r5(e.egt) + ' °C'), one('Fuel flow', f1(e.ff / 1000) + ' t/h'), one('Thrust', f0(e.thr) + ' kN'), one('Nozzle area', f0(e.noz) + ' %')];
  if (k === 'start') return [0, 1, 2, 3].map(i => one('Engine ' + (i + 1) + ', N2', f0(E.e[i].n2) + ' %')).concat([one('Ground air', E.air ? 'on' : 'off')]);
  if (k === 'inlet') return [one('Ramps', f0(e.ramp * 100) + ' %'), one('Floor door', dT), one('Recovery', f0(recov(Math.max(1.01, E.M), e.ramp).p * 100) + ' %'), one('Engine 1', e.run ? 'running' : 'failed'), one('Yaw', f1(E.yaw) + '°')];
  if (k === 'share') { const a = ['inlet', 'engine', 'nozzle'].map(q => tab(SHARE[q], E.M)); return [one('Intake', f0(a[0]) + ' %'), one('Engine', f0(a[1]) + ' %'), one('Nozzle', f0(a[2]) + ' %'), one('Total thrust', kN(E.Th) + ' kN')]; }
  if (k === 'buck') return [one('Buckets', f0(e.buck) + '°'), one('Position', e.buck > 60 ? 'reverse' : e.buck > 15 ? 'take-off' : e.buck > 2 ? 'opening' : 'cruise'), one('Thrust', f0(e.thr) + ' kN')];
  if (k === 'fuel') return [one('9, 10 front', r100(E.fuel[10] + E.fuel[11]) + ' kg'), one('5, 7, 5A, 7A', r100(E.fuel[4] + E.fuel[6] + E.fuel[8] + E.fuel[9]) + ' kg'), one('6, 8 centre', r100(E.fuel[5] + E.fuel[7]) + ' kg'), one('1 to 4 feed', r100(E.fuel[0] + E.fuel[1] + E.fuel[2] + E.fuel[3]) + ' kg'), one('11 tail', r100(E.fuel[12]) + ' kg'), one('Fuel flow', f1(E.e.reduce((s, q) => s + q.ff, 0) / 1000) + ' t/h'), one('CG', f1(E.cg * 100) + ' %')];
  if (k === 'hyd') return [one('Green', k50(E.hyd[0]) + ' psi'), one('Blue', k50(E.hyd[1]) + ' psi'), one('Yellow', k50(E.hyd[2]) + ' psi'), one('Elevons, left', f0(E.elv[1]) + '°'), one('Elevons, right', f0(E.elv[4]) + '°')];
  if (k === 'ctl') return [one('Outer, left', f0(E.elv[0]) + '°'), one('Inner, left', f0(E.elv[2]) + '°'), one('Inner, right', f0(E.elv[3]) + '°'), one('Outer, right', f0(E.elv[5]) + '°'), one('Rudder', f0(E.rud) + '°')];
  if (k === 'elec') return [0, 1, 2, 3].map(i => one('Generator ' + (i + 1), E.gen[i] && E.e[i].n2 > 55 ? 'on' : 'off')).concat([one('Emergency', E.ram > 0.5 ? 'on' : 'standby'), one('Green hyd.', k50(E.hyd[0]) + ' psi')]);
  if (k === 'gear') return [one('Landing gear', E.gear > 0.999 ? 'down' : E.gear < 0.001 ? 'up' : 'moving'), one('Drag', D ? kN(D.sum) + ' kN' : '0')];
  if (k === 'nose') return [one('Nose', nv), one('Visor', E.vis < 0.02 ? 'up' : E.vis > 0.98 ? 'down' : 'moving')];
  if (k === 'heat') return [one('Outside air', f0(isaT(E.alt) - 273.15) + ' °C'), one('Nose tip', f0(skinOf(E, HOT.nose)) + ' °C'), one('Leading edge', f0(skinOf(E, HOT.edge)) + ' °C'), one('Mid fuselage', f0(skinOf(E, HOT.mid)) + ' °C'), one('Growth', f0(E.growth * 100) + ' cm')];
  if (k === 'air') return [one('KCAS', f0(E.cas) + ' kt'), one('TAS', r10(E.tas / KT) + ' kt'), one('Mach angle', E.M > 1 ? f0(Math.asin(1 / E.M) / D2R) + '°' : 'none')];
  if (k === 'bal') return [one('CG', f1(E.cg * 100) + ' % MAC'), one('CP', f1(E.ac * 100) + ' %'), one('Elevons', f1(E.trim) + '°'), one('Trim drag', D ? f1(D.trim / 1000) + ' kN' : '0'), one('Tail tank 11', r100(E.fuel[12]) + ' kg')];
  if (k === 'lift') return [one('AoA', f1(E.alpha) + '°'), one('Lift', f0(E.L / 9810) + ' t'), one('From vortices', f0((1 - clOf(E.alpha, E.M, false) / Math.max(0.01, clOf(E.alpha, E.M))) * 100) + ' %')];
  if (k === 'app') return [one('KCAS', f0(E.cas) + ' kt'), one('AoA', f1(E.alpha) + '°'), one('Drag', kN(D && D.sum) + ' kN'), one('Thrust', kN(E.Th) + ' kN')];
  if (k === 'drag') return [one('Drag', kN(D && D.sum) + ' kN'), one('Thrust', kN(E.Th) + ' kN'), one('Reheat', E.e[0].ab > 0.5 ? 'on' : 'off'), one('KCAS', f0(E.cas) + ' kt'), one('CG', f1(E.cg * 100) + ' %')];
  if (k === 'to') return [one('Speed', f0(E.cas) + ' kt'), one('Distance', r10(E.roll ? E.dist : E.liftD || 0) + ' m'), one('Thrust', kN(E.Th) + ' kN'), one('Pitch', f0(E.pit) + '°'), one('Height', r10(E.alt / FT) + ' ft')];
  if (k === 'stop') return [one('Distance', r10(E.dist) + ' m'), one('Reverse', kN(E.revF) + ' kN'), one('Brakes', E.brake ? kN(E.brakeF) + ' kN' : '0')];
  if (k === 'cab') { const c = altOfP(E.cabP) / FT; return [one('Outside', f0(isaP(E.alt) / 100) + ' hPa'), one('Cabin', f0(E.cabP / 100) + ' hPa'), one('Cabin altitude', r100(Math.max(0, c)) + ' ft'), one('Difference', f1((E.cabP - isaP(E.alt)) / 6894.8) + ' psi')]; } return [];
}
let runT = 0, lastNote = -1, hudKey = '';
/* Anzeigen und Bedienelemente an den Zustand angleichen (höchstens zehnmal je Sekunde) */
function syncRun(force) {
  const now = performance.now(); if (!force && now - runT < 100) return; runT = now;
  gEl.forEach(q => { const g = q.g, v = g[7](); q.v.textContent = g[8](v); pct(q.i, (v - g[3]) / (g[4] - g[3])); q.d.classList.toggle('warn', g[6] != null && v > g[6]); });
  CHIPS.forEach((c, i) => { const on = !!c[2](); cEl[i].className = on ? (c[1] ? 'on w' : 'on') : ''; cEl[i].hidden = !!c[1] && !on; });
  const st = E.e.some(g => g.crank), rn = E.e.some(g => g.run), ph = $('phase'); ph.textContent = E.fly ? 'Flying' : E.roll ? 'On the runway' : st ? 'Starting' : rn ? 'Running' : E.e.some(g => g.n2 > 2) ? 'Running down' : 'Off'; ph.className = 'pill' + (st ? ' start' : rn ? ' run' : '');
  $('startBtn').textContent = running() && !E.fly && !E.roll ? 'Shut down' : 'Start engines';
  if (E.noteN !== lastNote) { lastNote = E.noteN; const t = noteText(); document.querySelectorAll('#runNote,[data-note]').forEach(n => { n.textContent = t; }); }
  setSeg('flySeg', 'f', S.act === 'cgfwd' ? 'cruise' : S.act === 'off' || S.act === 'power' ? 'idle' : S.act === 'climb' ? 'sub' : S.act); setSeg('motSeg', 'm', S.pause ? 'hold' : S.motion); setSeg('noseSeg', 'n', E.noseTo > 10 ? 12.5 : E.noseTo > 1 ? 5 : 0); setSeg('rhtSeg', 'r', E.revOn ? 'rev' : E.rht ? 'rht' : 'dry'); $('rhtSeg').querySelector('[data-r=rev]').disabled = E.fly;
  setRange('thr', Math.round(E.thr[1])); $('thrOut').textContent = E.thr[1] < 1 ? 'off' : E.thr[1] < 8 ? 'idle' : f0(E.thr[1]) + ' %' + (E.e[1].ab > 0.5 ? ' + reheat' : ''); setRange('cgs', Math.round((E.cgTo != null ? E.cgTo : E.cg) * 1000)); $('cgOut').textContent = f1(E.cg * 100) + ' % MAC'; $('cgs').disabled = !E.fly;
  const dir = (v, a, b) => Math.abs(v) < 0.02 ? 'centred' : Math.round(Math.abs(v) * 100) + ' % ' + (v > 0 ? a : b); $('sty').disabled = E.fly && E.man !== 'alpha' || E.roll; $('stx').disabled = E.roll;
  if (E.fly) { setRange('stx', Math.round(E.bankTo / 0.3)); $('stxOut').textContent = f0(E.bank) + '° bank'; $('styOut').textContent = E.man === 'alpha' ? f0(E.alpha) + '° AoA' : 'altitude held'; setRange('sty', E.man === 'alpha' ? Math.round((E.aCmd - 8) / 0.08) : 0); } else { setRange('stx', Math.round(E.stX * 100)); setRange('sty', Math.round(E.stY * 100)); $('stxOut').textContent = dir(E.stX, 'right', 'left'); $('styOut').textContent = dir(E.stY, 'back', 'forward'); }
  setRange('ped', Math.round(E.ped * 100)); $('pedOut').textContent = dir(E.ped, 'right', 'left'); SWS.forEach((w, i) => { swEl[i].checked = w[1](); });
  const hud = $('hud'); hud.hidden = !S.hud;
  if (S.hud) {
    const w = []; E.e.forEach((e, i) => { if (e.fail) w.push('Engine ' + (i + 1) + ' failed'); }); if (S.hud === 'hyd' && E.warn.hyd && E.warn.hyd.some(Boolean)) w.push('Hydraulic pressure low'); if (E.warn.fuel && E.fly) w.push('Fuel low'); if (E.xfer) w.push(E.xfer > 0 ? 'Fuel moves aft' : 'Fuel moves forward'); if (E.fly && E.warn.cg && S.hud === 'bal') w.push('CG outside the limits for this speed');
    const html = '<h4><b>' + (E.fly && E.M > 0.6 ? 'Mach ' + f2(E.M) : E.fly || E.roll ? f0(E.roll ? E.v / KT : E.cas) + ' kt' : 'On the ground') + '</b><span>' + (E.fly ? r100(E.alt / FT) + ' ft' : '') + '</span></h4>' + hudRows().map(r => '<div class="hr"><span>' + r[0] + '</span><b' + (r[2] == null ? ' class="w2"' : '') + '>' + r[1] + '</b>' + (r[2] == null ? '' : '<b>' + r[2] + '</b>') + '</div>').join('') + '<p>' + w.join(' · ') + '</p>';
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
  const h = E.fly ? E.alt : 15600, A = axes(cv, 0, 2.4, -80, 200, [0, 0.5, 1, 1.5, 2], [-50, 0, 50, 100, 150], 'Mach', '°C'); A.x.fillStyle = 'rgba(229,83,45,.12)'; A.x.fillRect(A.X(0), A.Y(200), A.X(2.4) - A.X(0), A.Y(127) - A.Y(200)); A.txt('above the limit of 127 °C', 0.06, 140, RED); A.line(M => tatOf(M, 15600), A.t.text, 2.8); A.txt('total temperature at 51 000 ft', 0.35, -72, A.t.text); if (E.fly) A.dot(E.M, E.tat, f0(E.tat) + ' °C', 1);
}
function drawBoom(cv) {
  const A = axes(cv, 0, 0.5, -130, 130, [0, 0.1, 0.2, 0.3, 0.4, 0.5], [-100, -50, 0, 50, 100], 'seconds', 'Pa'), p = 93, t0 = 0.1, d = 0.28, f = t => t < t0 || t > t0 + d ? 0 : p * (1 - 2 * (t - t0) / d); const x = A.x; x.strokeStyle = A.t.text; x.lineWidth = 2.8 * A.k; x.beginPath(); [[0, 0], [t0, 0], [t0, p], [t0 + d, -p], [t0 + d, 0], [0.5, 0]].forEach((q, i) => i ? x.lineTo(A.X(q[0]), A.Y(q[1])) : x.moveTo(A.X(q[0]), A.Y(q[1]))); x.stroke(); A.txt('bow shock: first bang', 0.115, 104, BLUE); A.txt('tail shock: second bang', 0.365, -112, RED, 'right');
}
function drawCp(cv) {
  const A = axes(cv, 0, 2.2, 50, 62, [0, 0.5, 1, 1.5, 2], [50, 52, 54, 56, 58, 60], 'Mach', '% MAC'), x = A.x; x.fillStyle = 'rgba(31,143,95,.14)'; x.beginPath(); for (let i = 0; i <= 60; i++) { const M = i / 60 * 2.1; x.lineTo(A.X(M), A.Y(CGA(M) * 100)); } for (let i = 60; i >= 0; i--) { const M = i / 60 * 2.1; x.lineTo(A.X(M), A.Y(CGF(M) * 100)); } x.fill(); A.line(M => acOf(M) * 100, BLUE, 2.8, 0, 2.1); A.txt('centre of pressure', 0.62, 60.4, BLUE); A.txt('allowed CG', 1.02, 52.6, GREEN); if (E.fly) A.dot(E.M, E.cg * 100, 'CG ' + f1(E.cg * 100) + ' %', 1);
}
function drawLift(cv) {
  const m = E.fly ? E.M : 0.4, A = axes(cv, 0, 20, 0, 1, [0, 5, 10, 15, 20], [0, 0.2, 0.4, 0.6, 0.8], 'angle of attack °', 'CL'); A.line(a => clOf(a, m, false), '#8c9cab', 2.2); A.line(a => clOf(a, m), A.t.text, 2.8); A.txt('with vortices', 13.4, 0.86, A.t.text, 'right'); A.txt('without', 19.8, 0.55, '#8c9cab', 'right'); if (E.fly) A.dot(E.alpha, clOf(Math.max(0, E.alpha), m), f1(E.alpha) + '°', 1);
}
/* Widerstand über der Machzahl auf dem Steigprofil, dazu der Schub mit und ohne Nachbrenner */
function drawDrag(cv) {
  const mk = f0(massOf(E) / 6000), W = massOf(E) * G0, F = { trim: 0.5, gear: 0, nose: 0 }, D = M => { const h = profAlt(M), q = 0.7 * isaP(h) * M * M, cl = W / (q * AC.S), c = cdParts(F, cl, M); return q * AC.S * (c.zero + c.par + c.ind + c.trim) / 1000; };
  if (!drawDrag.c || drawDrag.m !== mk) { drawDrag.m = mk; drawDrag.c = span(0.8, 2.1, 52).map(M => [M, D(M)]); }
  const A = axes(cv, 0.8, 2.1, 100, 400, [0.8, 1, 1.3, 1.7, 2], [100, 200, 300, 400], 'Mach', 'kN'); A.x.fillStyle = 'rgba(245,166,35,.13)'; A.x.fillRect(A.X(0.95), A.Y(400), A.X(1.7) - A.X(0.95), A.Y(100) - A.Y(400)); A.txt('reheat on', 1.2, 380, GOLD); A.line(M => 4 * milThr(profAlt(M), M), BLUE, 2.2); A.line(M => 4 * milThr(profAlt(M), M) * abGain(M), RED, 2.2, 0.95, 1.7); A.line(M => tab(drawDrag.c, M), A.t.text, 2.8); A.txt('thrust with reheat', 1.33, 335, RED); A.txt('dry thrust', 0.83, 292, BLUE); A.txt('drag', 1.86, tab(drawDrag.c, 1.86) - 24, A.t.text); if (E.fly && E.M >= 0.8) A.dot(E.M, tab(drawDrag.c, E.M), 'Mach ' + f2(E.M), 1);
}
/* Widerstand im langsamen Flug: hinter der Kurve */
function drawPolar(cv) {
  const W = (E.fly && fuelOf(E) < 20000 ? massOf(E) : 103000) * G0, D = k => { const v = k * KT, q = 0.5 * 1.225 * v * v, cl = W / (q * AC.S); return q * AC.S * (cd0Of(0) + 0.018 + 0.005 + cdi(cl, 0.25)) / 1000; }, A = axes(cv, 140, 400, 80, 360, [150, 200, 250, 300, 350, 400], [100, 200, 300], 'kt', 'drag kN'); let best = 140; for (let k = 140; k < 400; k++) if (D(k) < D(best)) best = k; A.x.fillStyle = 'rgba(229,83,45,.10)'; A.x.fillRect(A.X(140), A.Y(360), A.X(best) - A.X(140), A.Y(80) - A.Y(360)); A.line(D, A.t.text, 2.8, 145); A.txt('back of the curve', 165, 338, RED); A.txt('minimum drag', best, D(best) - 26, A.t.muted, 'center'); if (E.fly && E.cas < 400) A.dot(E.cas, D(E.cas), f0(E.cas) + ' kt');
}
function drawRecov(cv) {
  if (!drawRecov.c) drawRecov.c = span(1.1, 2.2, 22).map(M => [M, recov(M, rampAt(M)).p * 100]); const A = axes(cv, 1, 2.2, 60, 100, [1, 1.4, 1.7, 2], [60, 70, 80, 90, 100], 'Mach', '%'); A.line(M => normal(M).pr * 100, '#8c9cab', 2.4); A.line(M => tab(drawRecov.c, M), GREEN, 2.8, 1.45); A.txt('ramps, several shocks', 1.98, 97.5, GREEN, 'right'); A.txt('one normal shock', 1.72, 72, '#8c9cab', 'right'); if (E.fly && E.M > 1.45) A.dot(E.M, tab(drawRecov.c, E.M), f0(tab(drawRecov.c, E.M)) + ' %', 1);
}
function drawShare(cv) {
  const A = axes(cv, 0, 2, 0, 100, [0, 0.5, 1, 1.5, 2], [0, 25, 50, 75, 100], 'Mach', '% of thrust'), L = [['engine', RED], ['nozzle', GOLD], ['inlet', BLUE]], N = 60; let base = Array(N + 1).fill(0); L.forEach(q => { const top = base.map((b, i) => b + tab(SHARE[q[0]], i / N * 2)); A.x.globalAlpha = 0.75; A.x.fillStyle = q[1]; A.x.beginPath(); for (let i = 0; i <= N; i++) A.x.lineTo(A.X(i / N * 2), A.Y(base[i])); for (let i = N; i >= 0; i--) A.x.lineTo(A.X(i / N * 2), A.Y(top[i])); A.x.fill(); A.x.globalAlpha = 1; base = top; });
  A.x.font = '600 ' + 12 * A.k + 'px Inter, system-ui, sans-serif'; A.txt('engine', 0.5, 40, '#fff'); A.txt('nozzle', 1.6, 32, '#fff'); A.txt('intake', 1.5, 72, '#fff'); A.x.strokeStyle = A.t.text; A.x.lineWidth = 2 * A.k; A.x.beginPath(); const M = E.fly ? E.M : 0; A.x.moveTo(A.X(M), A.Y(0)); A.x.lineTo(A.X(M), A.Y(100)); A.x.stroke();
}
function drawStop(cv) {
  const A = axes(cv, 0, 2000, 0, 180, [0, 500, 1000, 1500, 2000], [0, 50, 100, 150], 'distance m', 'kt'); if (!drawStop.ref) { const run = n => { const e = newState(), L = []; runSeq(e, n); for (let i = 0; i < 4200; i++) { stepSim(e, 1 / 60); if (i % 12 === 0) L.push([e.dist, e.v / KT]); if (e.v < 0.1) break; } L.push([e.dist, 0]); return L; }; drawStop.ref = [run('land'), run('norev')]; }
  drawStop.ref.forEach((L, i) => { const c = i ? '#8c9cab' : GREEN; A.x.strokeStyle = c; A.x.lineWidth = 2.4 * A.k; A.x.beginPath(); L.forEach(p => A.x.lineTo(A.X(p[0]), A.Y(p[1]))); A.x.stroke(); }); A.txt('with reverse', 420, 62, GREEN); A.txt('brakes only', 1480, 100, '#8c9cab'); if (E.roll && E.dist > 5) A.dot(E.dist, E.v / KT, f0(E.v / KT) + ' kt');
}
let chartT = 0;
const CHART = { temp: drawTemp, boom: drawBoom, cp: drawCp, lift: drawLift, drag: drawDrag, polar: drawPolar, recov: drawRecov, share: drawShare, stop: drawStop };
function drawCharts(force) { const now = performance.now(); if (!force && now - chartT < 120) return; chartT = now; document.querySelectorAll('.chart').forEach(c => { if (c.offsetParent === null) return; for (const k in CHART) if (c.classList.contains(k)) CHART[k](c); }); }

/* ---------- Instrumente: Hauptbrett für beide Piloten mit den Triebwerken in der Mitte, Brett des Flight Engineers ---------- */
let panelT = 0, panelKey = '';
const TX = x => (t, a, b, s, c, al) => { x.font = '600 ' + s + 'px "Barlow Condensed", Arial, sans-serif'; x.fillStyle = c || '#e8ecee'; x.textAlign = al || 'center'; x.fillText(t, a, b); };
/* Zeigerinstrument: Mitte, Radius, Wert, von, bis, Schritt der Zahlen, Titel */
function needle(x, t, X0, Y0, R, v, a, b, step, name, div, red) {
  const an = q => (135 + 270 * clamp((q - a) / (b - a), 0, 1)) * D2R; x.fillStyle = '#07090a'; x.beginPath(); x.arc(X0, Y0, R, 0, TAU); x.fill(); x.strokeStyle = '#59626a'; x.lineWidth = 3; x.stroke(); x.strokeStyle = '#dfe5e8'; x.lineWidth = 2; for (let q = a; q <= b + 1e-6; q += step) { const c = Math.cos(an(q)), s = Math.sin(an(q)); x.beginPath(); x.moveTo(X0 + c * R * 0.80, Y0 + s * R * 0.80); x.lineTo(X0 + c * R * 0.93, Y0 + s * R * 0.93); x.stroke(); if (R > 40) t(f0(q / (div || 1)), X0 + c * R * 0.60, Y0 + s * R * 0.60 + 5, Math.max(13, R * 0.25)); }
  if (red != null) { x.strokeStyle = '#e8412c'; x.lineWidth = 4; x.beginPath(); x.arc(X0, Y0, R * 0.92, an(red), an(b)); x.stroke(); } t(name, X0, Y0 + R * 0.84, Math.max(12, R * 0.26), '#aeb7bc'); const c = Math.cos(an(v)), s = Math.sin(an(v)); x.strokeStyle = '#f6f8f8'; x.lineWidth = Math.max(3, R * 0.07); x.beginPath(); x.moveTo(X0 - c * R * 0.15, Y0 - s * R * 0.15); x.lineTo(X0 + c * R * 0.76, Y0 + s * R * 0.76); x.stroke(); x.fillStyle = '#4a5055'; x.beginPath(); x.arc(X0, Y0, R * 0.12, 0, TAU); x.fill();
}
function horizon(x, X0, Y0, R) { x.save(); x.beginPath(); x.arc(X0, Y0, R, 0, TAU); x.clip(); x.translate(X0, Y0); x.rotate(-E.bank * D2R); const py = E.pit * R / 25; x.fillStyle = '#4b86bd'; x.fillRect(-300, -500 + py, 600, 500); x.fillStyle = '#6a4d31'; x.fillRect(-300, py, 600, 500); x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.moveTo(-300, py); x.lineTo(300, py); x.stroke(); x.lineWidth = 2; for (let p = -20; p <= 20; p += 5) if (p) { const w = p % 10 ? 12 : 26; x.beginPath(); x.moveTo(-w, py - p * R / 25); x.lineTo(w, py - p * R / 25); x.stroke(); } x.restore(); x.strokeStyle = '#ffb224'; x.lineWidth = 5; x.beginPath(); x.moveTo(X0 - 44, Y0); x.lineTo(X0 - 14, Y0); x.lineTo(X0, Y0 + 9); x.lineTo(X0 + 14, Y0); x.lineTo(X0 + 44, Y0); x.stroke(); x.strokeStyle = '#59626a'; x.lineWidth = 4; x.beginPath(); x.arc(X0, Y0, R, 0, TAU); x.stroke(); }
function compass(x, t, X0, Y0, R) { x.fillStyle = '#07090a'; x.beginPath(); x.arc(X0, Y0, R, 0, TAU); x.fill(); const hd = S.hdg || 0; for (let q = 0; q < 360; q += 10) { const r = (q - hd - 90) * D2R, c = Math.cos(r), s = Math.sin(r), l = q % 30 ? 0.88 : 0.82; x.strokeStyle = '#dfe5e8'; x.lineWidth = 2; x.beginPath(); x.moveTo(X0 + c * R * l, Y0 + s * R * l); x.lineTo(X0 + c * R * 0.95, Y0 + s * R * 0.95); x.stroke(); if (q % 30 === 0) t(q % 90 ? q / 10 : 'NESW'[q / 90], X0 + c * R * 0.68, Y0 + s * R * 0.68 + 6, 18); } x.strokeStyle = '#ffb224'; x.lineWidth = 4; x.beginPath(); x.moveTo(X0, Y0 - R * 0.48); x.lineTo(X0, Y0 + R * 0.4); x.moveTo(X0 - R * 0.3, Y0); x.lineTo(X0 + R * 0.3, Y0); x.stroke(); }
function drawMain(x, W, H) {
  const t = TX(x), on = E.volts > 18; x.fillStyle = '#23282c'; x.fillRect(0, 0, W, H); x.strokeStyle = '#3a4248'; x.lineWidth = 3; [600, 1192].forEach(a => { x.beginPath(); x.moveTo(a, 0); x.lineTo(a, H); x.stroke(); });
  [0, 1].forEach(s => { const o = s ? 1200 : 8; horizon(x, o + 296, 160, 92); compass(x, t, o + 296, 382, 96); needle(x, t, o + 110, 110, 78, E.cas, 0, 600, 100, 'IAS', 1, 530); needle(x, t, o + 482, 110, 78, E.alt / FT, 0, 70000, 10000, 'ALT 1000', 1000, 60000); needle(x, t, o + 110, 286, 72, E.M || 0, 0, 2.5, 0.5, 'MACH', 1, 2.04); needle(x, t, o + 482, 286, 72, E.gam * 8, -60, 60, 20, 'V/S'); needle(x, t, o + 90, 438, 54, E.alpha, -5, 20, 5, 'ALPHA', 1, 16.5); needle(x, t, o + 500, 438, 54, E.cg * 100, 50, 62, 4, 'CG %'); x.fillStyle = '#050607'; x.fillRect(o + 74, 296, 72, 24); if (on) t(f2(E.M || 0), o + 110, 315, 22, '#ff9a4a'); });
  /* Mitte: je Triebwerk eine Spalte mit N1, EGT, Kraftstofffluss und Düse; Lampen für Nase, Visier und Fahrwerk */
  [0, 1, 2, 3].forEach(i => { const e = E.e[i], X0 = 676 + i * 147; needle(x, t, X0, 74, 58, e.n1, 0, 110, 50, 'N1 %', 1, 104); needle(x, t, X0, 202, 58, e.egt, 0, 900, 300, 'EGT', 100, 800); needle(x, t, X0, 330, 58, e.ff / 1000, 0, 24, 8, 'FF t/h'); x.fillStyle = e.ab > 0.3 && on ? '#ffb224' : '#30363b'; x.fillRect(X0 - 52, 398, 50, 24); t('RHT', X0 - 27, 417, 18, e.ab > 0.3 ? '#1a1204' : '#7b858c'); x.fillStyle = e.rev > 0.5 && on ? '#35d06a' : e.fail && on ? '#e8412c' : '#30363b'; x.fillRect(X0 + 4, 398, 50, 24); t(e.fail ? 'FAIL' : 'REV', X0 + 29, 417, 18, e.rev > 0.5 || e.fail ? '#0d120e' : '#7b858c'); });
  x.fillStyle = '#050607'; x.fillRect(620, 436, 250, 60); if (on) { t('NOSE ' + (E.nose < 0.1 ? 'UP' : f0(E.nose * 2) / 2 + '°'), 690, 476, 26, E.nose < 0.1 || E.nose > 12.3 || Math.abs(E.nose - 5) < 0.1 ? '#7dffb0' : '#ffb224'); t('VISOR ' + (E.vis < 0.02 ? 'UP' : E.vis > 0.98 ? 'DN' : ''), 806, 476, 26, E.vis < 0.02 || E.vis > 0.98 ? '#7dffb0' : '#ffb224'); } [0, 1, 2].forEach(i => { x.fillStyle = E.gear > 0.999 && on ? '#35d06a' : E.gear > 0.001 && on ? '#d6362c' : '#30363b'; x.beginPath(); x.arc(920 + i * 34, 462, 12, 0, TAU); x.fill(); }); t('GEAR', 954, 496, 18, '#aeb7bc'); needle(x, t, 1118, 458, 48, E.tat, -60, 180, 60, 'TAT', 1, 127);
}
function drawEngineer(x, W, H) {
  const t = TX(x), on = E.volts > 18; x.fillStyle = '#262b2f'; x.fillRect(0, 0, W, H); const box = (a, b, w, h, n) => { x.strokeStyle = '#4a535a'; x.lineWidth = 3; x.strokeRect(a, b, w, h); t(n, a + 12, b + 26, 24, '#b9c3c9', 'left'); };
  box(12, 12, 470, 300, 'ELECTRICS'); [0, 1, 2, 3].forEach(i => { const g = E.gen[i] && E.e[i].n2 > 55, X0 = 72 + i * 116; x.strokeStyle = g ? '#c77dff' : '#4a535a'; x.lineWidth = 6; x.beginPath(); x.moveTo(X0, 118); x.lineTo(X0, 176); x.stroke(); x.fillStyle = g ? '#c77dff' : '#3a4248'; x.beginPath(); x.arc(X0, 90, 34, 0, TAU); x.fill(); t('GEN ' + (i + 1), X0, 98, 24, '#14181b'); x.fillStyle = '#5b666e'; x.fillRect(X0 - 46, 176, 92, 18); }); needle(x, t, 110, 252, 46, E.volts, 0, 40, 20, 'DC V'); x.fillStyle = E.ram > 0.5 ? '#35d06a' : '#3a4248'; x.fillRect(200, 226, 250, 48); t('EMERGENCY GEN', 325, 260, 28, E.ram > 0.5 ? '#0d120e' : '#8b959c');
  box(500, 12, 470, 300, 'HYDRAULICS'); ['GREEN', 'BLUE', 'YELLOW'].forEach((n, i) => { needle(x, t, 580 + i * 154, 150, 66, E.hyd[i], 0, 6000, 2000, 'psi', 1000); t(n, 580 + i * 154, 262, 28, ['#35d06a', '#8a96ff', '#ecd23a'][i]); });
  box(988, 12, 536, 300, 'AIR INTAKES'); [0, 1, 2, 3].forEach(i => { const X0 = 1056 + i * 130, e = E.e[i]; needle(x, t, X0, 114, 52, e.ramp * 100, 0, 100, 50, 'RAMP %'); needle(x, t, X0, 238, 52, e.door * 100, -100, 100, 100, 'DOOR'); });
  /* Kraftstofftafel: Tanks von oben gesehen, mit Füllstand */
  box(12, 330, 958, 640, 'FUEL'); const P = { '9': [70, 610, 130, 96], '10': [212, 610, 104, 96], '1': [330, 470, 100, 70], '4': [330, 780, 100, 70], '8': [330, 610, 128, 96], '5': [444, 440, 150, 96], '7': [444, 784, 150, 96], '6': [606, 610, 128, 96], '2': [606, 500, 100, 70], '3': [606, 750, 100, 70], '5A': [560, 372, 130, 54], '7A': [560, 894, 130, 54], '11': [770, 610, 150, 96] }; TK.forEach((q, i) => { const r = P[q[0]], f = clamp(E.fuel[i] / q[1], 0, 1); x.fillStyle = '#0b0f12'; x.fillRect(r[0], r[1], r[2], r[3]); x.fillStyle = i > 9 ? '#17b3cc' : '#3b8cf0'; x.fillRect(r[0], r[1] + r[3] * (1 - f), r[2], r[3] * f); x.strokeStyle = '#79858d'; x.lineWidth = 3; x.strokeRect(r[0], r[1], r[2], r[3]); if (on) { t(q[0], r[0] + 16, r[1] + 26, 24, '#fff', 'left'); t(f1(E.fuel[i] / 1000), r[0] + r[2] - 8, r[1] + r[3] - 10, 30, '#fff', 'right'); } }); if (E.xfer && on) { x.strokeStyle = '#7dffb0'; x.lineWidth = 8; x.beginPath(); x.moveTo(140, 590); x.lineTo(845, 590); const a = E.xfer > 0 ? 845 : 140, s = E.xfer > 0 ? -1 : 1; x.moveTo(a + s * 26, 574); x.lineTo(a, 590); x.lineTo(a + s * 26, 606); x.stroke(); } t('TOTAL ' + f1(fuelOf(E) / 1000) + ' t     CG ' + f1(E.cg * 100) + ' %', 60, 940, 36, on ? '#ff9a4a' : '#4a535a', 'left');
  box(988, 330, 536, 640, 'ENGINES  AND  CABIN'); [0, 1, 2, 3].forEach(i => { const X0 = 1056 + i * 130, e = E.e[i]; needle(x, t, X0, 430, 52, e.n2, 0, 110, 50, 'N2 %'); needle(x, t, X0, 552, 52, e.run ? 60 : 0, 0, 100, 50, 'OIL psi'); needle(x, t, X0, 674, 52, e.noz, 0, 100, 50, 'NOZZLE'); }); needle(x, t, 1110, 850, 84, Math.max(0, altOfP(E.cabP) / FT), 0, 12000, 2000, 'CABIN 1000 ft', 1000, 10000); needle(x, t, 1320, 850, 84, (E.cabP - isaP(E.alt)) / 6894.8, 0, 12, 2, 'DIFF psi', 1, 11);
}
function drawPanel(force) {
  if (SCR.mach) { const v = E.fly ? 'MACH ' + f2(E.M) : 'WELCOME'; if (v !== SCR.mach[2]) { SCR.mach[2] = v; const c = SCR.mach[0], x = c.getContext('2d'); x.fillStyle = '#0a0f1c'; x.fillRect(0, 0, 368, 104); TX(x)(v, 184, 74, 66, '#8fd0ff'); SCR.mach[1].needsUpdate = true; dirty = true; } }
  const now = performance.now(); if (!force && now - panelT < 200) return; if (!(P_PAN.g.visible || P_FE.g.visible) || (!force && camera.position.distanceTo(controls.target) > 14)) return;
  const key = [E.cas, E.alt / 30, E.M * 100, E.alpha * 5, E.bank * 2, E.pit * 4, E.gam * 5, E.e.map(e => [e.n1, e.n2, e.egt / 4, e.ff / 80, e.noz, e.ramp * 50, e.door * 40, e.ab * 4, e.rev * 4].map(Math.round)), E.cg * 1000, fuelOf(E) / 100, E.tat, E.volts, E.hyd[0] / 50, E.hyd[1] / 50, E.hyd[2] / 50, E.gear * 20, E.nose * 4, E.vis * 9, E.ram * 3, E.xfer, (S.hdg || 0) * 2].map(v => typeof v === 'number' ? Math.round(v) : v).join(); if (!force && key === panelKey) return; panelKey = key; panelT = now;
  [drawMain, drawEngineer].forEach((f, i) => { const c = SCR.cv[i], x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); f(x, c.width, c.height); SCR.tex[i].needsUpdate = true; }); dirty = true;
}
