/* U-2A, Teil 50: Reiter Fly. Triebwerk und Flugzustand bedienen, Anzeigen, Meldungen, Anzeige im Bild, Diagramme. Der Zustand E kommt aus dem Rechenkern (00-rechnen.js). */
const E = newState();
let dirty = true;                       // das Bild muss neu gezeichnet werden
const S = { skin: 1, cut: false, labels: true, flows: true, motion: 'real', hud: false, ovr: '', pause: false, sel: null, lesson: -1, lblIds: [], act: '' };
const f0 = v => String(Math.round(v)), f1 = v => v.toFixed(1), f2 = v => v.toFixed(2), k100 = v => f0(v / 100) * 100;
const NOTES = {
  st1: 'The U-2A has no starter of its own. A ground cart blows compressed air through a hose.', st2: 'The air turns the high pressure spool. N2 rises.', st3: 'Enough speed: throttle to idle, fuel and ignition on. Watch the EGT.', st4: 'The engine runs by itself. The hose comes off.', st5: 'Idle. Generator on line, hydraulic pressure 3000 psi.',
  sd1: 'Idle, so that the turbine cools evenly.', sd2: 'Throttle off: the fuel is shut and the engine runs down.', sd3: 'Engine off.',
  fc1: 'Yoke back: elevator up.', fc2: 'Yoke forward: elevator down.', fc3: 'Yoke left: left aileron up, right aileron down.', fc4: 'Yoke right: the other way round.', fc5: 'Left pedal: rudder to the left.', fc6: 'Right pedal: rudder to the right.', fc7: 'Everything moves by cable. No hydraulic pressure is needed for this.',
  to1: 'Lined up. The pogos hold the wings level.', to2: 'Full power. The light aircraft accelerates very quickly.', to3: 'Airborne after a short run. The wings bend up and the pogos fall out.', to4: 'Landing gear up. Now the nose must come up at once to stay below the maximum speed.', to5: 'Steep climb. The pogos stay behind on the runway.',
  la1: 'Over the threshold, slightly faster than the stall. Flaps 35°, speed brakes out, engine at idle.', la2: 'The mobile officer in the chase car calls the height: ten feet, five, three, two.', la3: 'Two feet: hold it there. In ground effect the drag is small and the aircraft wants to float.', la4: v => 'The wing stalls and both wheels touch together at ' + v + ' kt.', la5: 'Too slow for the ailerons. One wing sinks onto its titanium skid.', la6: 'Stopped. The ground crew lifts the wing and puts the pogos back in.', la7: 'Landing complete.',
  cc1: 'Cruise in the middle of the narrow band.', cc2: 'Slower. The angle of attack rises towards the stall.', cc3: 'Low speed buffet, the nose drops. Recover gently: the other limit is close.', cc4: 'Faster. The air over the wing goes supersonic.', cc5: 'High speed buffet from the shock wave. Slow down again.',
  mi1: 'Heavy after take-off: the climb ends early. From here the aircraft climbs only as fast as it gets lighter. Time runs 600 times faster.', mi2: 'Full power all the time. Every tonne of fuel that is gone is worth about 2300 ft.', mi3: 'Eight and a half hours later, much higher than at the start.',
  fo1: '70 000 ft, engine at full power.', fo2: 'Flameout. The thin air could not keep the flame alight.', fo3: 'Best glide. Time runs 60 times faster. Follow distance and height on the card.', fo4: 'Low enough: fuel and ignition on, the turning engine lights up again.', fo5: 'The engine runs. Glide distance and time are on the card.',
  ca1: 'Cabin at 28 000 ft while the aircraft flies at 70 000 ft.', ca2: 'The cabin pressure is gone. In seconds the cabin has the outside pressure.', ca3: 'The tubes along arms and legs have pulled the suit tight. The pilot can still breathe and fly.', cab1: 'Cabin pressure restored.',
  gs1: 'Gust control on: flaps 4° up, both ailerons 10° up.', gs0: 'Gust control off. The lift moves back out to the tips.', wg1: 'Turbulence. Watch the load factor on the card.', wg0: 'Smooth air.',
  bk: v => +v ? v + '° of bank need ' + f2(1 / Math.cos(v * D2R)) + ' g.' + (E.lim ? ' That is more than the wing can give here: buffet, and the aircraft sinks.' : '') : 'Wings level, 1 g.', ma: v => v + ' t: the lower limit is now ' + (LIM ? f0(LIM.vs) + ' kt, the upper one ' + f0(LIM.vb) + ' kt.' : 'gone, this height is out of reach.'), al: v => f0(v) + ' ft: ' + (LIM ? 'the band is ' + f0(LIM.vb - LIM.vs) + ' kt wide.' : 'above the aerodynamic ceiling.'),
  gu: 'Landing gear up. Both legs swing forward.', gd: 'Landing gear down. The speed brakes and the gear help to come down at all.', gg: 'On the ground the landing gear stays down.', gx: 'The engine must run first: the hydraulic pump makes the pressure.', fl: v => +v ? 'Flaps ' + v + '°: more lift and more drag.' : 'Flaps up.', sb1: 'Speed brakes out on both sides of the rear fuselage.', sb0: 'Speed brakes in.',
  xf0: v => (v === 'l' ? 'The left' : 'The right') + ' wing now holds 260 kg more. It would drop first at the stall.', xf2: 'Transfer pump on. Fuel moves to the lighter wing.', xf1: 'Both wings are equally heavy.', bu: 'Consumption is shown 200 times faster. The auxiliary tanks empty first.', sump: 'The sump tank falls below its warning level.',
  cm1: 'The camera steps through seven positions from horizon to horizon.', cm0: 'Camera off.', wi: v => +v ? v + ' kt of wind from the left push the aircraft to the right. The ground slides away to the left.' : 'No wind: heading and track are the same.', st: v => f0(v) + ' ft: outside ' + f0(isaT(v * FT) - 273.15) + ' °C.', gh: v => v + ' ft above the runway: ' + f0(groundEff(v * FT + 1.6) * 100) + ' % of the induced drag is left.', pogo: 'Pogos in place.', cp1: 'The canopy opens to the left.', cp0: 'Canopy closed.', tl1: 'The whole tail comes off for work on the engine. Three bolts hold it.', tl0: 'Tail back on.', po0: 'The outriggers simply plug into the wing. In flight they fall out.', po1: 'Pogos in place.'
};
let LIM = null;                         // Grenzen bei der jetzigen Masse und Höhe
const calcLim = () => { LIM = E.fly && E.scene === 'air' ? limits(massOf(E), E.alt) : null; };
function noteText() { const n = E.note; if (!n) return ''; const t = NOTES[n.k]; return typeof t === 'function' ? t(n.v) : (t || ''); }

/* ---------- Betriebszustand einstellen ---------- */
const FLY = {
  cruise: { ft: 68000, t: 6.8 }, corner: { ft: 70000, t: 6.7 }, mid: { ft: 20000, t: 8.4, kt: 150 }, gust: { ft: 15000, t: 8.4, kt: 150, wg: 5 }, heavy: { ft: 62000, t: 9.2 }, gear: { ft: 6000, t: 6.4, kt: 120, gear: 1 }, brake: { ft: 9000, t: 6.2, kt: 125 },
  photo: { ft: 68000, t: 7.0 }, drift: { ft: 68000, t: 7.0, wind: 45 }, strato: { ft: 60000, t: 7.0 }, slowlow: { ft: 6000, t: 6.0, kt: 92 }
};
function setRun(r) {
  if (r == null) return; S.stick = null; S.act = r; S.tail = 0; const n = E.noteN;
  if (r === 'off') coldState(E); else if (r === 'idle') idleState(E); else if (r === 'takeoff' || r === 'land') runwayState(E, r); else flyState(E, FLY[r]);
  E.note = null; E.noteN = n + 1; calcLim();
}
const need = (...k) => { if (k.indexOf(S.act) < 0) setRun(k[0]); };

/* ---------- Befehle für Knöpfe in Lektionen ---------- */
const SEQRUN = { start: 'off', stop: 'idle', check: 'idle', takeoff: 'takeoff', landing: 'land', corner: 'corner', mission: 'heavy', flameout: 'corner', cabin: 'cruise' };
const ACT = {
  preset(a) { runPreset(a); }, motion(a) { S.motion = a; S.pause = false; syncRun(true); }, cam(a) { goView(a); }, tab(a) { Rahmen.show(a); }, run(a) { setRun(a); },
  seq(a) { if (!(a === 'stop' && !E.fly && E.e.run) && !(a === 'check' && !E.fly)) setRun(SEQRUN[a]); S.stick = null; S.pause = false; runSeq(E, a); if (a === 'mission') S.act = 'mission'; },
  skin(a) { S.skin = +a; applyVis(); syncView(); }, cut(a) { S.cut = a === '1'; applyVis(); syncView(); }, ovr(a) { S.ovr = a; syncView(); },
  can(a) { if (E.fly) return; E.canTo = +a; say(E, 'cp' + a); }, tail(a) { if (E.fly) return; S.tail = +a; if (S.tail) { S.skin = 1; parts.forEach(p => { if (p.grp === 'engine') p.on = true; }); applyVis(); syncView(); goView('tailoff'); } say(E, 'tl' + a); }, pogo(a) { if (E.fly) return; S.pogoOut = a === '0'; say(E, 'po' + a); },
  gear(a) { if (!E.fly || E.scene === 'runway') { say(E, 'gg'); return; } E.gearTo = +a; say(E, a === '1' ? 'gd' : 'gu'); }, sbk(a) { if (E.hyd < 800) { say(E, 'gx'); return; } E.sbkTo = +a; say(E, 'sb' + a); }, flap(a) { if (E.hyd < 800) { say(E, 'gx'); return; } E.gustTo = 0; E.flapTo = +a; say(E, 'fl', a); },
  alt(a) { need('corner', 'cruise'); E.seq = null; E.bank = E.bankTo = 0; setMass(E, S.t0 || 6700); E.alt = E.altTo = +a * FT; E.vTo = midSpeed(massOf(E), E.alt) || E.vTo; E.tas = tasOfCas(E.vTo * KT, E.alt); E.sinkT = 0; settle(); say(E, 'al', a); },
  mass(a) { need('corner'); E.seq = null; E.bank = E.bankTo = 0; S.t0 = +a * 1000; setMass(E, S.t0); E.alt = E.altTo = 70000 * FT; E.vTo = midSpeed(massOf(E), E.alt) || 100; E.tas = tasOfCas(E.vTo * KT, E.alt); E.sinkT = 0; settle(); say(E, 'ma', a); },
  bank(a) { need('corner', 'cruise', 'mid'); E.seq = null; E.bankTo = +a; if (!+a) { reCruise(E); } for (let i = 0; i < 2; i++) stepSim(E, 1 / 60); say(E, 'bk', a); }, gust(a) { need('gust'); E.gustTo = +a; if (!+a) E.flapTo = 0; say(E, 'gs' + a); }, air(a) { need('gust'); E.wg = +a ? 5 : 0; say(E, 'wg' + a); },
  speed(a) { need('mid'); E.seq = null; E.auto = true; E.vRate = 8; E.vTo = +a; }, clean() { need('brake'); E.flapTo = 0; E.sbkTo = 0; E.gearTo = 0; E.gustTo = 0; }, burnfull() { need('mid'); E.fuel = TANKS.slice(); E.fuelX = 200; E.auto = false; E.lev = 100; say(E, 'bu'); },
  strat(a) { need('strato'); setMass(E, +a > 62000 ? 6400 : 7000); E.lim = ''; E.sinkT = 0; E.alt = E.altTo = +a * FT; E.vTo = +a > 45000 ? midSpeed(massOf(E), E.alt) : 110; E.tas = tasOfCas(E.vTo * KT, E.alt); settle(); say(E, 'st', a); }, wind(a) { need('drift'); E.wind = +a; say(E, 'wi', a); }, cabin() { E.cabOk = true; say(E, 'cab1'); },
  height(a) { runwayState(E, 'land'); S.act = 'land'; S.ghold = +a * FT; E.h = E.alt = S.ghold; E.tas = 74 * KT; for (let i = 0; i < 6; i++) stepHeld(1 / 60); say(E, 'gh', a); },
  camera(a) { need('photo'); E.camOn = a === '1'; if (!E.camOn) E.cam = 3; say(E, 'cm' + a); },
  imb(a) { need('slowlow', 'mid'); const t = E.fuel[0] + E.fuel[2], d = 130 * (a === 'l' ? 1 : -1); E.xfer = 0; E.fuel[0] = Math.max(0, t / 2 + d); E.fuel[2] = Math.max(0, t / 2 - d); say(E, 'xf0', a); }, xfer() { E.xfer = 1; say(E, 'xf2'); },
  stick(x, y) { E.seq = null; if (E.fly) return; S.stick = [+x, +y]; say(E, +y ? 'fc1' : +x < 0 ? 'fc3' : +x ? 'fc4' : 'fc7'); }, thr(a) { E.seq = null; if (!E.e.run) setRun('idle'); E.auto = false; E.lev = +a; }
};
function settle() { for (let i = 0; i < 240; i++) stepSim(E, 1 / 60); calcLim(); }
/* Lektion Bodeneffekt: feste Höhe und Fahrt */
function stepHeld(dt) { stepSim(E, dt); if (S.ghold != null) { E.h = E.alt = S.ghold; E.tas = 74 * KT; E.pit = 1; E.flare = 1; } }
function moveExtra(dt) {
  if (E.fuelX === 200 && fuelSum(E) < 260) { E.fuelX = 1; E.auto = true; say(E, 'sump'); } if (S.stick) { const k = Math.min(1, dt * 5); E.stX += (S.stick[0] - E.stX) * k; E.stY += (S.stick[1] - E.stY) * k; } }
function act(cmd) { const q = cmd.split(':'); if (q[0] !== 'height') S.ghold = null; if (q[0] === 'run' || q[0] === 'seq') S.t0 = null; if (ACT[q[0]]) ACT[q[0]](q[1], q[2]); calcLim(); dirty = true; syncRun(true); drawCharts(true); }

/* ---------- Anzeigen im Reiter Fly: [Schlüssel, Name, Einheit, von, bis, grüner Bereich, rote Marke, Wert, Text, warm] ---------- */
const GAUGES = [
  ['kt', 'Speed', 'KCAS', 0, 220, null, 190, () => E.cas || 0, f0], ['tas', 'TAS', 'kt', 0, 500, null, null, () => E.tas / KT, f0], ['mach', 'Mach', '', 0, 1, null, 0.8, () => E.M || 0, f2], ['alt', 'Alt', 'ft', 0, 75000, null, null, () => E.alt / FT, k100],
  ['aoa', 'AoA', '°', -4, 16, null, null, () => E.alpha, f1], ['g', 'Load', 'g', 0, 3, null, 2.5, () => E.gz, f1], ['ld', 'L/D', '', 0, 30, null, null, () => E.fly && E.D > 1 ? E.L / E.D : 0, f0], ['fu', 'Fuel', 'kg', 0, 3968, null, null, () => fuelSum(E), k => f0(k / 10) * 10], ['cab', 'Cabin', 'ft', 0, 75000, null, 35000, () => E.cab, k100],
  ['n1', 'N1', '%', 0, 105, null, null, () => E.e.n1, f0], ['n2', 'N2', '%', 0, 105, null, null, () => E.e.n2, f0], ['egt', 'EGT', '°C', 0, 750, null, 640, () => E.e.egt, v => f0(v / 5) * 5, 1]
];
const GAUGES2 = [['volts', 'Bus', 'V', 0, 32, [26, 29], null, () => E.volts, f1], ['h1', 'Hydraulics', 'psi', 0, 3600, [2850, 3150], null, () => E.hyd, v => f0(v / 50) * 50], ['ff', 'Fuel flow', 'kg/h', 0, 4200, null, null, () => E.e.ff, v => f0(v / 10) * 10]];
const CHIPS = [['Air cart', 0, () => E.cart > 0.05], ['Pogos', 0, () => !!E.pogo && !S.pogoOut], ['Speed brakes', 0, () => E.sbk > 0.02], ['Gust control', 0, () => E.gust > 0.5], ['STALL BUFFET', 1, () => E.lim === 'stall'], ['MACH BUFFET', 1, () => E.lim === 'mach'], ['ENGINE OUT', 1, () => E.fly && !E.e.run], ['CABIN PRESSURE', 1, () => E.warn.cab], ['SUMP LOW', 1, () => E.warn.sump], ['OVERSPEED', 1, () => E.warn.over]];
const SWS = [
  ['Battery', () => E.bat, v => { E.bat = v; }], ['Generator', () => E.gen, v => { E.gen = v; }], ['Landing gear down', () => !!E.gearTo, v => { ACT.gear(v ? '1' : '0'); }], ['Speed brakes', () => !!E.sbkTo, v => { ACT.sbk(v ? '1' : '0'); }], ['Gust control', () => !!E.gustTo, v => { if (E.hyd < 800) { say(E, 'gx'); return; } E.gustTo = +v; if (!v) E.flapTo = 0; say(E, 'gs' + +v); }],
  ['Fuel transfer', () => !!E.xfer, v => { E.xfer = +v; }], ['Cabin pressure', () => E.cabOk, v => { E.cabOk = v; }], ['Camera', () => E.camOn, v => { E.camOn = v; }], ['Canopy open', () => !!E.canTo, v => { if (!E.fly) E.canTo = +v; }], ['Position lights', () => E.sw.nav, v => { E.sw.nav = v; }], ['Landing light', () => E.sw.land, v => { E.sw.land = v; }]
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
  const seg = (id, key, fn) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; fn(b.dataset[key]); dirty = true; calcLim(); syncRun(true); });
  seg('flySeg', 'f', v => { S.ghold = null; S.t0 = null; setRun(v); }); seg('flapSeg', 'k', v => { ACT.flap(v); }); seg('motSeg', 'm', v => { S.motion = v; S.pause = v === 'hold'; });
  const rng = (id, fn) => $(id).addEventListener('input', e => { E.seq = null; fn(+e.target.value); dirty = true; syncRun(true); });
  rng('thr', v => { if (E.e.run) { E.auto = false; E.lev = Math.max(5, v); if (E.scene === 'air') { E.vTo = null; if (E.man === 'mission') E.man = 'level'; } } }); rng('stx', v => { S.stick = null; if (E.scene === 'air') E.bankTo = v * 0.45; else E.stX = v / 100; });
  rng('sty', v => { S.stick = null; if (E.scene === 'air') { E.auto = E.e.run; E.vTo = v >= 0 ? lerp(S.vMid || (S.vMid = E.cas), 70, v / 100) : lerp(S.vMid || (S.vMid = E.cas), 200, -v / 100); E.vRate = 5; } else E.stY = v / 100; }); $('sty').addEventListener('pointerdown', () => { S.vMid = null; }); rng('ped', v => { E.ped = v / 100; });
  $('startBtn').addEventListener('click', () => act(running() && !E.fly ? 'seq:stop' : 'seq:start')); $('checkBtn').addEventListener('click', () => act('seq:check')); $('accBtn').addEventListener('click', () => act('seq:takeoff')); $('failBtn').addEventListener('click', () => act('seq:landing'));
}
const pct = (el, f) => { el.style.width = clamp(f, 0, 1) * 100 + '%'; };
const setSeg = (id, key, val) => $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset[key] === String(val) ? 'true' : 'false'));
const setRange = (id, v) => { const el = $(id); if (document.activeElement !== el && +el.value !== v) el.value = v; };

/* Anzeige im Bild: Zeilen [Name, Wert, Wert 2] je nach Lektion */
function hudRows() {
  const h = S.hud, e = E.e, kn = v => f1((v || 0) / 1000), dist = v => k100(v / NM * 10) / 10;
  if (h === 'eng') return [['N1 %', f0(e.n1)], ['N2 %', f0(e.n2)], ['EGT °C', f0(e.egt / 5) * 5], ['Thrust kN', f1(e.thr)], ['Fuel kg/h', f0(e.ff / 10) * 10]];
  if (h === 'fuel') return [['Tanks', 'Left', 'Right'], ['Auxiliary kg', f0(E.fuel[1]), f0(E.fuel[3])], ['Main kg', f0(E.fuel[0]), f0(E.fuel[2])], ['Sump kg', f0(E.fuel[4])], ['Total kg', f0(fuelSum(E) / 10) * 10]];
  if (h === 'corner') return LIM ? [['Stall at', f0(LIM.vs) + ' kt'], ['Mach buffet at', f0(LIM.vb) + ' kt'], ['Band', f0(LIM.vb - LIM.vs) + ' kt'], ['Mach', f2(E.M)], ['True airspeed', f0(E.tas / KT) + ' kt'], ['Mass', f1(massOf(E) / 1000) + ' t']] : [['Above the ceiling', ''], ['Mass', f1(massOf(E) / 1000) + ' t']];
  if (h === 'mission') return [['Mass', f1(massOf(E) / 1000) + ' t'], ['Fuel', f0(fuelSum(E) / 10) * 10 + ' kg'], ['Time', f1(E.hours) + ' h'], ['Distance', f0(E.dist / NM / 10) * 10 + ' NM'], ['Thrust kN', f1(e.thr)]];
  if (h === 'glide') return [['L/D', f0(E.L / Math.max(1, E.D))], ['Distance', f0(E.dist / NM) + ' NM'], ['Time', f0(E.hours * 60) + ' min'], ['Descent', f0(-E.tas * Math.sin(E.gam) / FT * 60 / 10) * 10 + ' ft/min'], ['Engine', e.run ? 'running' : 'out']];
  if (h === 'drag') return [['CL', f2(E.cl)], ['Drag kN', kn(E.D)], ['of it induced', E.D ? f0(E.Di / E.D * 100) + ' %' : '0 %'], ['L/D', f0(E.L / Math.max(1, E.D))]];
  if (h === 'gust') return [['Load factor', f1(E.gz) + ' g'], ['Gust', f1(E.air) + ' m/s'], ['Flaps', f0(E.flap) + '°'], ['Ailerons', f0((E.ail[0] + E.ail[1]) / 2) + '°'], ['Root bending', f0(E.gz * (1 - 0.2 * E.gust) * 100) + ' %']];
  if (h === 'rwy') return [['Height', E.h < 30 ? f1(E.h / FT) + ' ft' : f0(E.h / FT) + ' ft'], ['Mass', f1(massOf(E) / 1000) + ' t'], ['Induced drag', f0(groundEff(E.h + 1.6) * 100) + ' %'], ['Bank', f0(E.bank) + '°']];
  if (h === 'cabin') return [['Cabin altitude', k100(E.cab) + ' ft'], ['Outside', f0(isaP(E.alt) / 100) + ' hPa'], ['Suit', E.suit > 0.5 ? 'tight' : 'loose']];
  if (h === 'strato') return [['Outside', f0(isaT(E.alt) - 273.15) + ' °C'], ['Pressure', f0(isaP(E.alt) / 100) + ' hPa'], ['Density', f0(isaRho(E.alt) / 1.225 * 100) + ' %'], ['Mach', f2(E.M)], ['True airspeed', f0(E.tas / KT) + ' kt']];
  if (h === 'photo') return [['Position', (E.cam + 1) + ' of 7'], ['Exposures', f0(E.shots)], ['Horizon', f0(1.06 * Math.sqrt(E.alt / FT)) + ' NM']];
  if (h === 'drift') return [['True airspeed', f0(E.tas / KT) + ' kt'], ['Wind across', f0(E.wind) + ' kt'], ['Drift', f1(Math.abs(E.drift)) + '°' + (Math.abs(E.drift) > 0.05 ? ' right' : '')], ['Ground speed', f0(E.tas / KT * Math.cos(E.drift * D2R)) + ' kt']];
  if (h === 'gear') return [['Landing gear', E.gear > 0.999 ? 'down' : E.gear < 0.001 ? 'up' : 'moving'], ['Drag kN', kn(E.D)], ['Hydraulics psi', f0(E.hyd / 50) * 50]];
  if (h === 'brake') return [['Flaps', f0(E.flap) + '°'], ['Speed brakes', E.sbk > 0.98 ? 'out' : E.sbk < 0.02 ? 'in' : 'moving'], ['Drag kN', kn(E.D)], ['L/D', f0(E.L / Math.max(1, E.D))]];
  return [['Load factor', f1(E.gz) + ' g']];
}
let runT = 0, lastNote = -1, hudKey = '';
/* Anzeigen und Bedienelemente an den Zustand angleichen (höchstens zehnmal je Sekunde) */
function syncRun(force) {
  const now = performance.now(); if (!force && now - runT < 100) return; runT = now; calcLim();
  gEl.forEach(q => { const g = q.g, v = g[7](); q.v.textContent = g[8](v); pct(q.i, (v - g[3]) / (g[4] - g[3])); });
  CHIPS.forEach((c, i) => { const on = !!c[2](); cEl[i].className = on ? (c[1] ? 'on w' : 'on') : ''; cEl[i].hidden = !!c[1] && !on; });
  const st = E.e.crank, ph = $('phase'), rn = E.e.run; ph.textContent = E.scene === 'runway' ? 'On the runway' : E.fly ? 'Flying' : st ? 'Starting' : rn ? 'Running' : E.e.n2 > 1 ? 'Running down' : 'Off'; ph.className = 'pill' + (st ? ' start' : rn ? ' run' : '');
  $('startBtn').textContent = running() && !E.fly ? 'Shut down' : 'Start engine';
  if (E.noteN !== lastNote) { lastNote = E.noteN; const t = noteText(); document.querySelectorAll('#runNote,[data-note]').forEach(n => { n.textContent = t; }); }
  setSeg('flySeg', 'f', S.act); setSeg('flapSeg', 'k', E.gustTo ? '' : E.flapTo); setSeg('motSeg', 'm', S.pause ? 'hold' : S.motion);
  setRange('thr', Math.round(E.lev)); $('thrOut').textContent = E.lev < 1 ? 'off' : E.lev < 8 ? 'idle' : f0(E.lev) + ' %'; $('thr').disabled = !E.e.run;
  const dir = (v, a, b) => Math.abs(v) < 0.02 ? 'centred' : Math.round(Math.abs(v) * 100) + ' % ' + (v > 0 ? a : b), air = E.scene === 'air';
  setRange('stx', Math.round(air ? E.bankTo / 0.45 : E.stX * 100)); $('stxOut').textContent = air ? f0(E.bank) + '° bank' : dir(E.stX, 'right', 'left'); if (!air) setRange('sty', Math.round(E.stY * 100)); else if (E.vTo == null) setRange('sty', 0); $('styOut').textContent = air ? f0(E.cas) + ' kt' : dir(E.stY, 'back', 'forward');
  setRange('ped', Math.round(E.ped * 100)); $('pedOut').textContent = dir(E.ped, 'right', 'left'); SWS.forEach((w, i) => { swEl[i].checked = w[1](); });
  const hud = $('hud'); hud.hidden = !S.hud;
  if (S.hud) {
    const w = []; if (E.lim === 'stall') w.push('Low speed buffet, stall'); if (E.lim === 'mach') w.push('High speed buffet'); if (E.fly && !E.e.run && S.hud !== 'glide') w.push('Engine out'); if (E.warn.cab) w.push('No cabin pressure'); if (E.warn.sump) w.push('Sump tank low');
    const html = '<h4><b>' + (E.fly ? f0(E.cas) + ' kt' : 'On the ground') + '</b><span>' + (E.scene === 'air' ? k100(E.alt / FT) + ' ft' : '') + '</span></h4>' + hudRows().map(r => '<div class="hr"><span>' + r[0] + '</span><b' + (r[2] == null ? ' class="w2"' : '') + '>' + r[1] + '</b>' + (r[2] == null ? '' : '<b>' + r[2] + '</b>') + '</div>').join('') + '<p>' + w.join(' · ') + '</p>';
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
/* Coffin Corner: Überziehfahrt und Schüttelfahrt über der Höhe */
let cornerC = { m: 0, p: [] };
function drawCorner(cv) {
  const m = massOf(E); if (Math.abs(cornerC.m - m) > 20) { cornerC = { m: m, p: [] }; for (let ft = 40000; ft <= 78000; ft += 500) { const L = limits(m, ft * FT); if (!L) break; cornerC.p.push([ft / 1000, L.vs, L.vb]); } }
  const A = axes(cv, 60, 240, 40, 78, [60, 90, 120, 150, 180, 210], [40, 50, 60, 70], 'KCAS', '1000 ft'), P = cornerC.p, x = A.x, path = (k, rev) => (rev ? P.slice().reverse() : P).forEach((p, i) => { const a = A.X(Math.min(240, p[k])), b = A.Y(p[0]); if (i || rev) x.lineTo(a, b); else x.moveTo(a, b); });
  x.fillStyle = 'rgba(31,143,95,.14)'; x.beginPath(); path(1); path(2, 1); x.fill(); [[1, '#3aa0f0'], [2, '#e5532d']].forEach(q => { x.strokeStyle = q[1]; x.lineWidth = 2.6 * A.k; x.beginPath(); path(q[0]); x.stroke(); });
  A.txt('stall', P[8][1] - 3, 45, '#3aa0f0', 'right'); A.txt('Mach buffet', 160, 64, '#e5532d'); if (E.scene === 'air' && E.alt / FT >= 40000) A.dot(E.cas, E.alt / FT / 1000, f0(E.cas) + ' kt');
}
function drawDrag(cv) {
  const h = E.scene === 'air' ? E.alt : 6000, W = massOf(E) * G0, D = v => { const t = tasOfCas(v * KT, h), M = machOf(t, h), q = 0.7 * isaP(h) * M * M, cl = W / (q * AC.S), c = drag({ flap: 0, gear: 0, sbk: 0, gust: 0 }, cl); return { t: q * AC.S * c.sum / 1000, i: q * AC.S * c.ind / 1000, z: q * AC.S * c.zero / 1000 }; };
  const A = axes(cv, 80, 200, 0, 9, [80, 100, 120, 140, 160, 180], [0, 2, 4, 6, 8], 'KCAS', 'kN'); A.line(v => D(v).i, '#3aa0f0', 2); A.line(v => D(v).z, '#e5a13a', 2); A.line(v => D(v).t, A.t.text, 2.8); A.txt('total', 172, D(172).t + 0.6, A.t.text); A.txt('induced', 83, D(110).i - 0.5, '#3aa0f0'); A.txt('parasite', 164, D(164).z - 1.4, '#e5a13a'); if (E.scene === 'air') A.dot(clamp(E.cas, 80, 200), D(clamp(E.cas, 80, 200)).t, f0(E.cas) + ' kt');
}
/* Gipfelhöhe über der Masse */
function drawClimb(cv) { const A = axes(cv, 9.5, 5.4, 58, 76, [9, 8, 7, 6], [60, 65, 70, 75], 'mass t', '1000 ft'); A.line(m => ceilOf(m * 1000) / FT / 1000, A.t.text, 2.8); A.txt('ceiling', 7.6, 71.5, A.t.text, 'right'); const m = massOf(E) / 1000; if (E.scene === 'air') A.dot(m, E.alt / FT / 1000, k100(E.alt / FT) + ' ft', true); }
/* Auftriebsverteilung über der halben Spannweite: normal und in Böenstellung, gleiche Fläche */
const loadN = y => Math.sqrt(Math.max(0, 1 - y * y)), loadG = y => { const s = loadN(y); return 1.17 * s - 0.42 * s * sstep(0.45, 0.72, y); };
function drawSpan(cv) { const A = axes(cv, 0, 1, 0, 1.4, [0, 0.5, 1], [0, 0.5, 1], 'root to tip', 'lift per metre'); A.line(y => loadN(y), '#8c9cab', 2.2, null, null, E.gust > 0.5); A.line(y => lerp(loadN(y), loadG(y), E.gust), A.t.prim, 3); A.txt(E.gust > 0.5 ? 'gust position' : 'normal', 0.04, E.gust > 0.5 ? 1.24 : 1.07, A.t.prim); if (E.gust > 0.5) A.txt('normal', 0.98, 0.72, '#8c9cab', 'right'); }
function drawGround(cv) { const A = axes(cv, 0, 80, 0, 100, [0, 20, 40, 60, 80], [0, 25, 50, 75, 100], 'height ft', 'induced drag %'); A.line(h => groundEff(h * FT + 1.6) * 100, A.t.text, 2.8); if (E.scene === 'runway') A.dot(Math.min(80, E.h / FT), groundEff(E.h + 1.6) * 100, f0(E.h / FT) + ' ft'); }
function drawAtmo(cv) { const A = axes(cv, -60, 20, 0, 75, [-60, -40, -20, 0, 20], [0, 15, 30, 45, 60, 75], 'ISA °C', '1000 ft'), x = A.x; x.fillStyle = 'rgba(58,160,240,.10)'; x.fillRect(A.X(-60), A.Y(75), A.X(20) - A.X(-60), A.Y(36.09) - A.Y(75)); x.strokeStyle = A.t.text; x.lineWidth = 2.8 * A.k; x.beginPath(); for (let f = 0; f <= 75; f += 1) { const a = A.X(isaT(f * 1000 * FT) - 273.15), b = A.Y(f); if (f) x.lineTo(a, b); else x.moveTo(a, b); } x.stroke(); A.txt('stratosphere', 19, 69, A.t.muted, 'right'); A.txt('troposphere', 19, 26, A.t.muted, 'right'); if (E.scene === 'air') A.dot(isaT(E.alt) - 273.15, E.alt / FT / 1000, f0(isaT(E.alt) - 273.15) + ' °C'); }
let chartT = 0;
function drawCharts(force) { const now = performance.now(); if (!force && now - chartT < 120) return; chartT = now; const F = { corner: drawCorner, drag: drawDrag, climb: drawClimb, span: drawSpan, ground: drawGround, atmo: drawAtmo }; document.querySelectorAll('.chart').forEach(c => { if (c.offsetParent === null) return; for (const k in F) if (c.classList.contains(k)) F[k](c); }); }
