/* Piper Seneca V, Teil 50: Reiter Run. Motoren, Flug und Systeme bedienen; Meldungen, Anzeige im Bild, Diagramme, Instrumentenbrett. Der Zustand E kommt aus 00-rechnen.js. */
const E = newState(); E.th = 0;
let dirty = true;
const S = { skin: 1, cut: 'off', explode: 0, labels: true, flows: true, gas: true, motion: 'real', cyl: 0, side: 'both', hud: false, pause: false, sel: null, lesson: -1, lblIds: [], quiet: null, door: 0, altT: null, runSet: null, vm: 66, vmT: 0 };
const STROKE_COL = ['#ffb224', '#9aa3ad', '#56c2f0', '#a08cf5'], NAMES = ['Left', 'Right'];
const NOTES = {
  st1: 'Battery on, beacon on.', st2: 'Left engine: fuel selector ON, mixture rich, auxiliary pump primes the cylinders.', st3: 'Left starter. The propeller turns with the engine, there is no clutch.', st4: 'Left engine runs. Oil pressure must rise within 30 seconds. Alternator on.', st5: 'Now the right engine: the left alternator supports the battery.', st6: 'Right engine runs, its alternator is on.', st7: 'Both engines idle. Next: the run-up.',
  ru1: 'Run-up: brakes set, both engines at about 2100 RPM.', ru2: 'Feathering check: propeller levers back for a moment. The RPM falls, the blades move towards feather.', ru3: v => 'The RPM fell from ' + r10(v.r0) + ' to ' + r10(v.r1) + '. Levers forward again before it falls below 1500.', ru4: 'Magnetos to R: every cylinder fires on one plug only.', ru5: v => 'Drop of ' + Math.round(v.r) + ' RPM. Back to BOTH, now L.', ru6: v => 'Drop of ' + Math.round(v.l) + ' RPM. Both magnetos work and their P-leads are intact.', ru7: 'Throttles back to idle. The run-up is complete.',
  sd1: 'Avionics off, throttles at idle. The turbochargers cool down for a few minutes first.', sd2: 'Mixtures to idle cut-off: the engines run dry. Below 800 RPM the latches keep the blades out of feather.', sd3: 'Magnetos and alternators off.', sd4: 'Lights and battery off.',
  oe1: 'The left engine fails. The nose swings to the left.', oe2: 'Control: right rudder and a little bank to the right. Power: mixtures, propellers and throttles forward. Drag: gear and flaps up.', oe3: 'Identify: the left leg does nothing, so the left engine is dead. Verify: left throttle closed, nothing changes.', oe4: 'Feather: left propeller lever fully back.', oe5: 'The propeller stands still. Secure: mixture cut-off, cowl flap closed, fuel, magnetos and alternator off.', oe6: 'Blue line, 88 KIAS. The aircraft climbs again, but only slowly.',
  uf1: 'Unfeathering: fuel on, magnetos on, propeller lever forward.', uf2: 'The starter turns the engine. Oil pressure moves the blades out of feather.', uf3: 'The airflow drives the propeller and the engine fires.', uf4: 'Low power first: the engine has to warm up again.', uf5: 'Both engines give the same power. Rudder and bank go back to neutral.',
  needrun: 'Start both engines first.', needground: 'Land first.', needfly: 'Take off first.', needfeather: 'Fail the left engine in flight and feather it first.', abort: 'Sequence stopped: the engine did not react as expected.', starve: v => 'The ' + SIDE[v.i].toLowerCase() + ' engine gets no fuel.', gdn: 'Three greens: the gear is down and locked.', gup: 'All lights out: the gear is up.',
  ff0: 'The left engine has failed and its propeller is windmilling.', ff1: 'The right engine has failed and its propeller is windmilling.', fe: 'The blades turn edge-on to the wind and the propeller stops.', hyd: 'Hydraulic pressure lost: the gear falls out of its wells by itself.', hydfast: 'Too fast: the airflow keeps the nose gear from locking.', emer: 'Free-fall valve open. The gear extends by gravity.', emfast: 'Too fast for the free fall. Slow down to 85 KIAS or less.',
  rec: 'Throttle of the live engine back, nose down: the thrust difference is gone and the rudder works again.', vmout: 'Full rudder is not enough any more. The aircraft yaws and rolls towards the dead engine. Recover!', shed: 'Non-essential consumers off. The battery now lasts longer.', squat: 'On the ground the squat switch blocks the retraction.', takeoff: 'Airborne.', land: 'Back on the apron with idling engines.', lowpwr: 'The propeller is locked below 800 RPM and does not feather.'
};
const r10 = v => Math.round(v / 10) * 10, r50 = v => Math.round(v / 50) * 50;
function noteText() { const n = E.note; if (!n) return ''; const t = NOTES[n.k]; return typeof t === 'function' ? t(n.v || {}) : (t || ''); }

/* ---------- Befehle für Knöpfe in Lektionen ---------- */
const eachSide = f => E.e.forEach((e, i) => { if (S.side === 'both' || S.side === String(i)) f(e, i); });
const usable = e => !e.fail && e.sel !== 'OFF';
function flyFrom(o) { const r = Object.assign({}, S.runSet && typeof S.runSet === 'object' ? S.runSet : { ias: 100, alt: 3000, thr: 0.7 }, o); setRun({ run: r }); }
function failEng(i) { E.seq = null; if (!E.fly) { say(E, 'needfly'); return; } E.e[i].fail = true; say(E, 'ff' + i); }
function featherEng(i) { E.seq = null; const e = E.e[i]; if (E.fly && e.rpm < 800 && !e.feathered) { say(E, 'lowpwr'); return; } e.thr = 0; e.prop = 0; if (e.fail) { e.mix = 0; e.cowl = 0; e.alt = false; } say(E, 'fe'); }
const VIEWS = {
  gearin: () => { solo(['gear']); byId['gear-doors'].on = false; S.skin = 0.1; applyVis(); syncView(); goCam([5.6, 3.6, -5.2, 0.2, 0.9, 0], true); }, gear: () => { parts.forEach(p => { p.on = p.id !== 'forces' && p.id !== 'slipstream'; }); S.skin = 1; applyVis(); syncView(); goCam([5.6, -1.6, -8.4, -0.1, 0.9, 0], true); },
  turbo: () => goCam([-0.62, 0.78, -2.5, 0.24, 0.98, -1.86]), turbowide: () => goCam(CAMS.turbo), selector: () => goCam([-0.42, 1.55, -0.10, 0.14, 0.95, 0, 40]), fuel: () => goCam([6.4, 7.2, -7.2, -0.6, 1.0, 0], true),
  vac: () => goCam([6.2, 4.8, -6.6, -0.1, 1.15, 0], true), wingtip: () => goCam([2.3, 1.95, -5.9, -0.1, 1.28, -4.1]), tail: () => goCam([-3.2, 2.7, -3.3, -5.7, 1.8, -0.2])
};
function solo(groups) { parts.forEach(p => { p.on = (groups.indexOf(p.grp) >= 0 || p.grp === 'airframe') && p.id !== 'forces' && p.id !== 'slipstream'; p.ghost = false; }); }
const ACT = {
  preset(a) { runPreset(a); }, explode(a) { explodeCam(+a); setExplode(+a, true); }, motion(a) { S.motion = a; S.pause = false; }, seq(a) { if (a === 'oei' && (E.e[0].fail || E.e[1].fail)) flyFrom({}); if (a === 'start' && E.e[0].running && E.e[1].running) return; if (a === 'runup' && !(E.e[0].running && E.e[1].running)) warmGround(E); runSeq(E, a); },
  solo() { parts.forEach(p => { p.on = p.id === 'spars'; p.ghost = false; }); ['fuselage', 'wings', 'nacelles'].forEach(id => { byId[id].on = byId[id].ghost = true; }); applyVis(); },
  view(a) { if (VIEWS[a]) VIEWS[a](); else goView(a); },
  ias(a) { E.iasT = +a; }, thr(a) { E.seq = null; E.e.forEach((e, i) => { if (!e.fail && !e.feathered) e.thr = Math.max(+a, 0); }); }, prop(a) { E.e.forEach(e => { if (!e.fail) e.prop = +a; }); }, mix(a) { E.e.forEach(e => { if (!e.fail) e.mix = +a; }); }, cowl(a) { E.e.forEach(e => { e.cowl = +a; }); },
  alt(a) { S.altT = +a; }, turbo(a) { E.fullTurbo = a === '1'; },
  gear(a) { if (a === 'UP' && !E.fly) { say(E, 'squat'); return; } if (a === 'UP') { E.gearKnob = false; E.hydFail = false; } E.gearSel = a; }, gearfail(a) { if (a === '1') { E.hydFail = true; say(E, E.ias > 85 ? 'hydfast' : 'hyd'); } else { flyFrom({}); } }, emer() { E.gearSel = 'DN'; E.gearKnob = true; if (E.gear < 0.999) say(E, E.fly && E.ias > 86 ? 'emfast' : 'emer'); },
  fail(a) { failEng(+a); }, feather(a) { featherEng(+a); }, fixeng() { flyFrom({}); }, fixvm() { flyFrom({}); },
  recover() { E.e.forEach(e => { if (!e.fail) e.thr = 0.25; }); E.iasT = 85; say(E, 'rec'); }, bankhold(a) { if (a === 'auto') E.ctrl = 'auto'; else { E.ctrl = 'bank'; E.bankSet = +a; } },
  same(a) { E.same = a === '1'; }, swap(a) { const s = E.same; flyFrom({ dead: +a }); E.same = s; },
  oeiset(a) { flyFrom({ alt: E.alt, feather: a !== 'wind', gear: a === 'gear' || a === 'flap' ? 1 : 0, flap: a === 'flap' ? 25 : 0 }); },
  xf(a) { if (a === 'norm') { flyFrom({}); return; } if (!E.e[0].feathered || a === 'oei') flyFrom({ dead: 0, feather: true, thr: 0.8 }); E.e[1].sel = a === 'cross' ? 'XFEED' : 'ON'; },
  altf(a) { if (a === 'ok') E.e.forEach(e => { e.altFail = false; }); else if (a === 'all') for (const k in E.sw) E.sw[k] = true; else E.e[+a].altFail = true; }, shed() { ['land', 'propheat', 'pitot', 'strobe', 'avionics'].forEach(k => { E.sw[k] = false; }); say(E, 'shed'); },
  vacf(a) { if (a === 'ok') E.e.forEach(e => { e.vacFail = false; }); else E.e[+a].vacFail = true; }, boots(a) { E.boots = a === '1'; E.bootT = 0; },
  ctl(a, b) { E.pitch = a === 'pitch' ? +b : 0; E.roll = a === 'roll' ? +b : 0; E.yaw = a === 'yaw' ? +b : 0; }, tab(a) { Rahmen.show(a); }
};
function act(cmd) { const q = cmd.split(':'); if (ACT[q[0]]) ACT[q[0]](q[1], q[2]); dirty = true; syncRun(true); }

/* ---------- Anzeigen im Reiter Run: jede Zeile mit linkem und rechtem Motor ---------- */
const GAUGES = [
  ['rpm', 'RPM', '', 0, 2800, [600, 2600], 2620, r10], ['map', 'Manifold', 'inHg', 10, 40, [10, 38], 38.3, v => v.toFixed(1)], ['hp', 'Power', 'hp', 0, 220, null, null, v => Math.round(Math.min(220, v))], ['ff', 'Fuel flow', 'gal/h', 0, 30, null, null, v => v.toFixed(1)],
  ['tit', 'TIT', '°F', 900, 1750, [1200, 1650], 1655, r10], ['cht', 'CHT', '°F', 60, 500, [240, 460], 460, v => Math.round(v)], ['oilT', 'Oil', '°F', 60, 260, [100, 240], 240, v => Math.round(v)], ['oilP', 'Oil', 'psi', 0, 100, [30, 80], null, v => Math.round(v)]
];
const FLYG = [['ias', 'Speed', 'KIAS', v => Math.round(v)], ['alt', 'Altitude', 'ft', r10], ['roc', 'Climb', 'ft/min', r10]];
const CHIPS = [['fail0', 'LEFT ENGINE DEAD', 1], ['fail1', 'RIGHT ENGINE DEAD', 1], ['stall', 'STALL WARNING', 1], ['horn', 'GEAR HORN', 1], ['low', 'LO BUS', 1], ['oil', 'OIL PRESS', 1], ['over', 'LIMIT SPEED', 1]];
const SWS = [['master', 'Battery'], ['bcn', 'Beacon'], ['nav', 'Navigation lights'], ['strobe', 'Strobes'], ['land', 'Landing lights'], ['pitot', 'Pitot heat'], ['propheat', 'Propeller heat'], ['avionics', 'Avionics'], ['boots', 'De-ice boots']];
const gEl = {}, fEl = {}, cEl = {}, swEl = {};
function buildRun() {
  GAUGES.forEach(g => {
    const d = document.createElement('div'), sp = g[4] - g[3]; d.className = 'tw';
    const side = i => '<div class="tv"><b class="gv">0</b><div class="gb">' + (g[5] ? '<s style="left:' + ((g[5][0] - g[3]) / sp * 100) + '%;width:' + ((g[5][1] - g[5][0]) / sp * 100) + '%"></s>' : '') + '<i></i></div></div>';
    d.innerHTML = '<span class="gl">' + g[1] + '<small>' + g[2] + '</small></span>' + side(0) + side(1); $('gauges').appendChild(d); gEl[g[0]] = { g: g, v: d.querySelectorAll('.tv'), t: d.querySelectorAll('.gv'), i: d.querySelectorAll('i') };
  });
  FLYG.forEach(g => { const d = document.createElement('div'); d.className = 'gz'; d.innerHTML = '<span class="gl">' + g[1] + '<small>' + g[2] + '</small></span><b class="gv">0</b>'; $('flyg').appendChild(d); fEl[g[0]] = d.querySelector('b'); });
  CHIPS.forEach(c => { const s = document.createElement('span'); s.textContent = c[1]; s.dataset.w = 1; $('chips').appendChild(s); cEl[c[0]] = s; });
  SWS.forEach(w => { const l = document.createElement('label'); l.className = 'opt'; l.innerHTML = '<span><b>' + w[1] + '</b></span><input type="checkbox" class="ar-sw">'; const i = l.querySelector('input'); i.addEventListener('change', () => { E.seq = null; if (w[0] in E.sw) E.sw[w[0]] = i.checked; else E[w[0]] = i.checked; dirty = true; }); $('sws').appendChild(l); swEl[w[0]] = i; });
  const seg = (id, key, fn) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; fn(b.dataset[key]); dirty = true; syncRun(true); });
  const rng = (id, fn) => $(id).addEventListener('input', e => { fn(+e.target.value); dirty = true; syncRun(true); });
  const btn = (id, fn) => $(id).addEventListener('click', () => { fn(); dirty = true; syncRun(true); });
  seg('sideSeg', 's', v => { S.side = v; }); seg('motSeg', 'm', v => { S.motion = v; S.pause = false; }); seg('cylSeg', 'c', v => { S.cyl = +v; }); seg('magSeg', 'k', v => { E.seq = null; eachSide(e => { e.mag = v; }); });
  rng('thr', v => { E.seq = null; eachSide(e => { e.thr = v / 100; }); }); rng('prop', v => { E.seq = null; eachSide(e => { e.prop = v < 6 ? 0 : 0.1 + 0.9 * (v - 6) / 94; }); }); rng('mix', v => { E.seq = null; eachSide(e => { e.mix = v / 100; }); }); rng('cowl', v => { eachSide(e => { e.cowl = v / 100; }); });
  btn('startBtn', () => { if (E.fly) { say(E, 'needground'); return; } if (E.e.some(e => e.running || e.starter)) runSeq(E, 'stop'); else runSeq(E, 'start'); }); btn('upBtn', () => { runSeq(E, 'runup'); });
  btn('flyBtn', () => { if (E.fly) { const k = E.noteN; setRun({ run: 'idle' }); E.noteN = k; say(E, 'land'); } else { if (!E.e.every(e => e.running)) { say(E, 'needrun'); return; } setRun({ run: { ias: 100, alt: 2000, thr: 0.75, cowl: 0.5, hold: false } }); if (!S.hud) S.hud = 'yaw'; say(E, 'takeoff'); goView('home'); } });
  btn('f0', () => { if (E.e[0].fail) restore(0); else failEng(0); }); btn('f1', () => { if (E.e[1].fail) restore(1); else failEng(1); }); btn('fe0', () => featherEng(0)); btn('fe1', () => featherEng(1));
  rng('iasS', v => { E.iasT = v; }); rng('altS', v => { S.altT = v; E.altHold = true; }); $('holdBtn').addEventListener('change', e => { E.altHold = e.target.checked; dirty = true; }); $('autoBtn').addEventListener('change', e => { E.ctrl = e.target.checked ? 'auto' : 'manual'; dirty = true; syncRun(true); });
  rng('rudS', v => { if (E.fly) E.ctrl = 'manual'; E.yaw = v / 100; }); rng('bankS', v => { E.ctrl = 'manual'; E.bankT = v; });
  seg('gearSeg', 'g', v => act('gear:' + v)); seg('flapSeg', 'f', v => { E.flapTo = +v; }); btn('emBtn', () => { if (E.gearKnob) { E.gearKnob = false; E.hydFail = false; } else act('emer:1'); });
  seg('selL', 'x', v => { E.e[0].sel = v; }); seg('selR', 'x', v => { E.e[1].sel = v; }); [0, 1].forEach(i => { $('al' + i).addEventListener('change', e => { E.e[i].altFail = !e.target.checked; if (e.target.checked) E.e[i].alt = true; dirty = true; }); $('va' + i).addEventListener('change', e => { E.e[i].vacFail = !e.target.checked; dirty = true; }); });
  rng('crank', v => { if (S.motion === 'hand') { let d = v - E.th; S.dth = d; } });
  $('forceBtn').addEventListener('change', e => { byId.forces.on = e.target.checked; applyVis(); }); $('slipBtn').addEventListener('change', e => { byId.slipstream.on = e.target.checked; applyVis(); });
  $('hud').innerHTML = '<h4><b id="hudA"></b><span id="hudB"></span></h4><div id="hudCyl">' + [1, 2, 3, 4, 5, 6].map(n => '<div class="cyl"><b>' + n + '</b><i><u></u></i><em></em></div>').join('') + '</div><div id="hudG"></div><dl id="hudV"></dl><canvas id="hudT" width="440" height="76"></canvas><p id="hudSt"></p>';
}
/* Motor wieder in Betrieb: gleicher Flugzustand, der Motor läuft mit der Leistung des anderen */
function restore(i) { const o = E.e[1 - i], e = E.e[i]; e.fail = false; e.sel = 'ON'; warmEng(e, usable(o) ? o.thr : 0.7); e.cowl = 0.5; e.beta = 24; e.rpm = 2200; e.prop = usable(o) ? o.prop : 1; E.note = null; E.noteN++; }
const pct = (el, f) => { el.style.width = clamp(f, 0, 1) * 100 + '%'; };
const setSeg = (id, key, val) => $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset[key] === String(val) ? 'true' : 'false'));
const setRange = (id, v) => { const el = $(id); if (document.activeElement !== el && +el.value !== v) el.value = v; };
let runT = 0, lastNote = -1, hudKey = '';
function ballAt() { const W = AC.m * 9.81; if (!E.fly) return 0; return clamp(-(E.beta * D2R * AC.CYb - E.yaw * AC.dMax * D2R * AC.CYd) * 0.5 * 1.225 * E.ias * E.ias * KT * KT * AC.S / W * 9, -1.6, 1.6); }          // Auslenkung in Kugelbreiten, + nach rechts
function drawBall(cv) {
  const x = cv.getContext('2d'), W = cv.width, H = cv.height, c = W / 2, y = H / 2; x.clearRect(0, 0, W, H); x.fillStyle = '#0b1119'; x.strokeStyle = '#4a5d74'; x.lineWidth = 3; x.beginPath(); if (x.roundRect) x.roundRect(40, y - 26, W - 80, 52, 26); else x.rect(40, y - 26, W - 80, 52); x.fill(); x.stroke();
  x.strokeStyle = '#e3eaf0'; x.lineWidth = 3; [-26, 26].forEach(d => { x.beginPath(); x.moveTo(c + d, y - 26); x.lineTo(c + d, y + 26); x.stroke(); }); x.fillStyle = '#e3eaf0'; x.beginPath(); x.arc(c + ballAt() * 48, y, 21, 0, TAU); x.fill(); x.fillStyle = '#8fa0bc'; x.font = '600 22px Inter, system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('L', 16, y); x.fillText('R', W - 16, y);
}
const live = () => E.e[0].fail || E.e[0].feathered ? 1 : 0, oneDead = () => E.e[0].fail || E.e[0].feathered || E.e[1].fail || E.e[1].feathered;
function vmcaNow() { const d = 1 - live(); return vmca({ dead: d, feather: E.e[d].beta > 60, alt: E.alt, map: Math.max(12, E.e[1 - d].map), same: E.same, bank: E.ctrl === 'auto' ? 5 : (d === 0 ? 1 : -1) * E.bankT }); }
function syncRun(force) {
  const now = performance.now(); if (!force && now - runT < 100) return; runT = now;
  for (const k in gEl) { const q = gEl[k], g = q.g; E.e.forEach((e, i) => { const v = e[k]; q.t[i].textContent = g[7](v); pct(q.i[i], (v - g[3]) / (g[4] - g[3])); q.v[i].classList.toggle('warn', g[6] != null && v > g[6]); }); }
  FLYG.forEach(g => { fEl[g[0]].textContent = E.fly ? g[3](E[g[0]] || 0) : '0'; });
  const vmx = E.fly && (E.ias > 205 || (E.gear > 0.01 && E.ias > 129) || (E.flap > 1 && E.ias > 114)), w0 = { fail0: E.fly && E.e[0].fail, fail1: E.fly && E.e[1].fail, stall: E.stall, horn: E.horn, low: E.lowBus && (E.fly || E.e.some(e => e.running)), oil: E.fly && E.e.some(e => e.oilP < 10), over: vmx };
  CHIPS.forEach(c => { cEl[c[0]].hidden = !w0[c[0]]; cEl[c[0]].className = 'on w'; });
  const cr0 = E.e.some(e => e.starter), rn = E.e.filter(e => e.running).length, ph = $('phase'); ph.textContent = cr0 ? 'Starting' : E.fly ? (rn === 2 ? 'In flight' : rn === 1 ? 'One engine' : 'Gliding') : rn ? 'On the ground' : 'Off'; ph.className = 'pill' + (cr0 ? ' start' : E.fly && rn < 2 ? ' bad' : rn ? ' run' : '');
  $('startBtn').textContent = rn && !E.fly ? 'Shut down' : 'Start engines'; $('startBtn').disabled = E.fly; $('upBtn').disabled = E.fly || rn < 2; $('flyBtn').textContent = E.fly ? 'Back to the apron' : 'Fly'; [0, 1].forEach(i => { $('f' + i).textContent = E.e[i].fail ? 'Restore ' + NAMES[i].toLowerCase() : 'Fail ' + NAMES[i].toLowerCase(); $('f' + i).disabled = !E.fly; $('fe' + i).disabled = !E.fly || E.e[i].prop < 0.08; });
  if (E.out && !(E.note && (E.note.k === 'vmout' || E.note.k === 'rec'))) say(E, 'vmout');
  if (E.note && E.note.k === 'starve' && E.e[E.note.v.i].running) { E.note = null; E.noteN++; }      // läuft wieder: Hinweis weg
  if (E.noteN !== lastNote) { lastNote = E.noteN; const t = noteText(); document.querySelectorAll('#runNote,[data-note]').forEach(n => { n.textContent = t; }); }
  const e0 = E.e[S.side === '1' ? 1 : 0]; setSeg('sideSeg', 's', S.side); setSeg('magSeg', 'k', e0.mag); setSeg('motSeg', 'm', S.motion); setSeg('cylSeg', 'c', S.cyl); setSeg('gearSeg', 'g', E.gearSel); setSeg('flapSeg', 'f', E.flapTo); setSeg('selL', 'x', E.e[0].sel); setSeg('selR', 'x', E.e[1].sel);
  setRange('thr', Math.round(e0.thr * 100)); setRange('prop', e0.prop < 0.08 ? 0 : Math.round(6 + 94 * clamp((e0.prop - 0.1) / 0.9, 0, 1))); setRange('mix', Math.round(e0.mix * 100)); setRange('cowl', Math.round(e0.cowl * 100)); setRange('iasS', Math.round(E.iasT)); setRange('altS', Math.round((S.altT == null ? E.alt : S.altT) / 500) * 500); setRange('rudS', Math.round(E.yaw * 100)); setRange('bankS', Math.round(E.bankT));
  $('thrOut').textContent = Math.round(e0.thr * 100) + ' %'; $('propOut').textContent = e0.prop < 0.08 ? 'FEATHER' : r10(propRpm(e0.prop)) + ' RPM'; $('mixOut').textContent = e0.mix < 0.06 ? 'cut-off' : e0.mix > 0.97 ? 'full rich' : Math.round(e0.mix * 100) + ' %'; $('cowlOut').textContent = e0.cowl < 0.05 ? 'closed' : e0.cowl > 0.95 ? 'open' : Math.round(e0.cowl * 100) + ' %';
  $('iasOut').textContent = Math.round(E.iasT) + ' KIAS'; $('altOut').textContent = r10(E.alt) + ' ft'; const dir = (v, u, n) => Math.abs(v) < 0.5 ? n : Math.round(Math.abs(v)) + u + (v > 0 ? ' right' : ' left'); $('rudOut').textContent = dir(E.yaw * 100, ' %', 'neutral'); $('bankOut').textContent = dir(E.bankT, '°', 'level');
  $('holdBtn').checked = E.altHold; $('autoBtn').checked = E.ctrl !== 'manual'; $('emBtn').setAttribute('aria-pressed', E.gearKnob ? 'true' : 'false'); [0, 1].forEach(i => { $('al' + i).checked = E.e[i].alt && !E.e[i].altFail; $('va' + i).checked = !E.e[i].vacFail; }); $('forceBtn').checked = byId.forces.on; $('slipBtn').checked = byId.slipstream.on;
  SWS.forEach(w => { swEl[w[0]].checked = !!(w[0] in E.sw ? E.sw[w[0]] : E[w[0]]); });
  const cr = $('crank'); cr.disabled = S.motion !== 'hand'; if (document.activeElement !== cr) cr.value = Math.round(E.th); $('crankOut').textContent = Math.round(E.th) + '°';
  const phs = phaseOf(S.cyl, E.th), li = valveLift('in', phs) > 0, le = valveLift('ex', phs) > 0; $('strokeTxt').innerHTML = 'Cylinder ' + (S.cyl + 1) + ': <b>' + STROKES[strokeOf(phs)] + '</b>. Inlet valve ' + (li ? 'open' : 'closed') + ', exhaust valve ' + (le ? 'open' : 'closed') + '.';
  syncHud(now);
}
/* ---------- Anzeige im Bild ---------- */
const sgn = v => (v > 0 ? '+' : '') + (v || 0), lr = v => Math.abs(v) < 0.4 ? '' : v > 0 ? ' right' : ' left';
function syncHud(now) {
  const hud = $('hud'); hud.hidden = !S.hud; if (!S.hud) return; const h = S.hud, L = E.e[0], R = E.e[1], V2 = [], w = []; let a = '', b = '', lamps = '', ball = false;
  const two = (n, f) => V2.push([n, f(L), f(R)]), one = (n, v, c) => V2.push([n, v, null, c]);
  if ((h === 'yaw' || h === 'crit' || h === 'perf') && now - S.vmT > 450) { S.vmT = now; S.vm = oneDead() ? vmcaNow() : 0; }
  if (h === 'cyl') { a = r10(L.rpm) + ' RPM'; b = 'crank ' + Math.round(E.th % 360) + '°'; }
  if (h === 'twin') { a = 'Left'; b = 'Right'; two('RPM', e => r10(e.rpm)); two('MAP', e => e.map.toFixed(1)); two('TIT °F', e => r10(e.tit)); two('Oil psi', e => Math.round(e.oilP)); }
  if (h === 'prop') { a = 'Left propeller'; b = r10(L.rpm) + ' RPM'; one('Blade angle', L.beta.toFixed(1) + '°'); one('MAP', L.map.toFixed(1) + ' inHg'); one('Speed', Math.round(E.ias) + ' KIAS'); one(L.T < -5 ? 'Drag' : 'Thrust', r10(Math.abs(L.T)) + ' N', L.T < -5 ? '#ff7a6b' : null); w.push(L.feathered ? 'Feathered' : L.fail ? (L.beta > 30 ? 'Moving to feather' : 'Windmilling') : ''); }
  if (h === 'alt') { a = r10(E.alt) + ' ft'; b = 'outside ' + E.hg.toFixed(1) + ' inHg'; one('MAP', L.map.toFixed(1) + ' inHg'); one('Wastegate', E.fullTurbo ? (L.wg > 0.985 ? 'fully closed' : Math.round(L.wg * 100) + ' % closed') : 'no turbo'); one('Power', Math.round(Math.min(220, L.hp)) + ' hp'); if (L.short && E.fullTurbo && L.thr > 0.9) w.push('Above the critical altitude'); }
  if (h === 'temp') { a = 'Left engine'; b = Math.round(Math.min(220, L.hp)) + ' hp'; one('CHT', Math.round(L.cht) + ' °F', L.cht > 460 ? '#ff7a6b' : null); one('TIT', r10(L.tit) + ' °F', L.tit > 1655 ? '#ff7a6b' : null); one('Fuel flow', L.ff.toFixed(1) + ' gal/h'); one('Cowl flaps', L.cowl > 0.9 ? 'open' : L.cowl < 0.1 ? 'closed' : 'half'); one('Mixture', L.mix > 0.95 ? 'full rich' : 'lean'); }
  if (h === 'yaw' || h === 'crit') {
    a = Math.round(E.ias) + ' KIAS'; b = sgn(r50(E.roc || 0)) + ' ft/min'; ball = true; const u = Math.abs(E.yaw) * 100; one('Rudder', u < 1 ? 'neutral' : Math.round(u) + ' %' + lr(E.yaw * 9), u > 97 ? '#ff7a6b' : null); one('Bank', Math.abs(E.bank) < 0.4 ? 'level' : Math.abs(E.bank).toFixed(1) + '°' + lr(E.bank)); one('Sideslip', Math.abs(E.beta) < 0.4 ? 'none' : Math.abs(E.beta).toFixed(1) + '°'); if (S.vm) one(E.ctrl === 'auto' ? 'VMCA, 5° bank' : 'VMCA now', Math.round(S.vm) + ' KIAS', E.ias < S.vm ? '#ff7a6b' : null);
    if (h === 'crit') { const q = arms(E.CL || 0.5, E.same); one('Thrust arm L / R', q[0].toFixed(2) + ' / ' + q[1].toFixed(2) + ' m'); }
    if (E.out) w.push('Loss of control'); else if (oneDead()) w.push(NAMES[1 - live()] + ' engine ' + (E.e[1 - live()].feathered ? 'feathered' : 'windmilling'));
  }
  if (h === 'perf') { const d = E.e[1 - live()]; a = Math.round(E.ias) + ' KIAS'; b = r10(E.alt) + ' ft'; one('Rate of climb', sgn(r10(E.roc || 0)) + ' ft/min', E.roc < 0 ? '#ff7a6b' : '#7be39a'); one('Dead propeller', d.feathered ? 'feathered' : 'windmilling'); one('Gear', E.gear > 0.5 ? 'down' : 'up'); one('Flaps', Math.round(E.flap) + '°'); }
  if (h === 'fuel') { const src = (e, i) => e.sel === 'OFF' ? 'off' : (e.sel === 'ON') === (i === 0) ? 'left tank' : 'right tank'; a = 'Fuel'; b = Math.round(E.fuelL + E.fuelR) + ' litres'; one('Left tank', Math.round(E.fuelL) + ' l'); one('Right tank', Math.round(E.fuelR) + ' l'); one('Left engine from', src(L, 0)); one('Right engine from', src(R, 1), R.sel === 'XFEED' ? '#ffcf6b' : null); w.push('Consumption shown 20 times faster'); }
  if (h === 'elec') { a = E.volts.toFixed(1) + ' V'; b = 'load ' + Math.round(E.load) + ' A'; one('Left alternator', Math.round(L.amps) + ' A'); one('Right alternator', Math.round(R.amps) + ' A'); one('Battery', E.amps < -0.5 ? 'gives ' + Math.round(-E.amps) + ' A' : 'charges ' + Math.round(E.amps) + ' A', E.amps < -0.5 ? '#ff7a6b' : null); if (E.lowBus) w.push('LO BUS'); }
  if (h === 'vac') { a = 'Suction'; b = E.suction.toFixed(1) + ' inHg'; [L, R].forEach((e, i) => one(NAMES[i] + ' pump', e.vacFail ? 'failed' : e.rpm > 300 ? 'works' : 'stopped', e.vacFail ? '#ff7a6b' : null)); one('Attitude indicator', E.suction > 4 ? 'reliable' : 'unreliable', E.suction > 4 ? null : '#ff7a6b'); }
  if (h === 'gear') { a = E.gear > 0.999 ? 'Gear down' : E.gear < 0.001 ? 'Gear up' : 'In transit'; b = Math.round(E.ias) + ' KIAS'; const c = E.gearGreen ? 'g' : ''; lamps = '<span class="lmp ' + c + '">L</span><span class="lmp ' + c + '">N</span><span class="lmp ' + c + '">R</span><span class="lmp ' + (E.gearRed ? 'r' : '') + '">!</span>'; one('Selector', E.gearSel === 'UP' ? 'UP' : 'DOWN'); one('Hydraulic pump', E.pumpRun ? 'running' : 'off'); if (E.gearKnob) one('Free-fall valve', 'open'); if (E.horn) w.push('Gear warning horn'); if ((E.hydFail || E.gearKnob) && E.gear < 0.99) w.push(E.ias > 85 && E.gear > 0.92 ? 'Not locked: too fast' : 'Free fall'); }
  if (h === 'boot') { a = 'De-ice boots'; b = E.boots ? 'ON' : 'OFF'; one('Tubes', E.bootP > 0.5 ? 'inflated' : 'flat', E.bootP > 0.5 ? '#ffcf6b' : null); one('Cycle', E.boots ? Math.ceil(E.bootT < 6 ? 6 - E.bootT : 12 - E.bootT) + ' s' : 'none'); }
  $('hudA').textContent = a; $('hudB').textContent = b; $('hudCyl').hidden = h !== 'cyl'; $('hudT').hidden = !ball; if (ball) drawBall($('hudT')); hud.classList.toggle('two', h === 'twin'); if ($('hudG').innerHTML !== lamps) $('hudG').innerHTML = lamps;
  if (h === 'cyl') $('hudCyl').querySelectorAll('.cyl').forEach((r, c) => { const p = phaseOf(c, E.th), s = strokeOf(p); r.style.setProperty('--c', STROKE_COL[s]); r.querySelector('u').style.width = (p % 180) / 1.8 + '%'; r.querySelector('em').textContent = STROKES[s]; });
  const html = V2.map(q => '<div><dt>' + q[0] + '</dt><dd' + (q[3] ? ' style="color:' + q[3] + '"' : '') + '>' + q[1] + '</dd>' + (q[2] != null ? '<dd>' + q[2] + '</dd>' : '') + '</div>').join(''); if (html !== hudKey) { hudKey = html; $('hudV').innerHTML = html; }
  if (S.pause) w.push('Paused'); $('hudSt').textContent = w.filter(Boolean).join(' · ');
}

/* ---------- Diagramme ---------- */
let TH = null;
function theme() { if (!TH) { const c = getComputedStyle(document.documentElement), g = k => c.getPropertyValue(k).trim(); TH = { text: g('--ar-text'), muted: g('--ar-muted'), border: g('--ar-border'), prim: g('--ar-primary'), bad: g('--ar-bad'), good: g('--ar-good') }; } return TH; }
(function () { const mq = matchMedia('(prefers-color-scheme:dark)'), f = () => { TH = null; dirty = true; }; if (mq.addEventListener) mq.addEventListener('change', f); })();
/* Achsenkreuz: r = [x0, x1, y0, y1], Teilungen und Beschriftung; gibt die Umrechnung zurück */
function axes(cv, r, xt, yt, xl, yl) {
  const x = cv.getContext('2d'), W = cv.width, H = cv.height, t = theme(), k = W / 320, L = 44 * k, R = 10 * k, Tp = 14 * k, B = 34 * k, X = v => L + (v - r[0]) / (r[1] - r[0]) * (W - L - R), Y = v => H - B - (v - r[2]) / (r[3] - r[2]) * (H - B - Tp);
  x.clearRect(0, 0, W, H); x.font = 10.5 * k + 'px Inter, system-ui, sans-serif'; x.lineWidth = k; x.strokeStyle = t.border; x.fillStyle = t.muted; x.textBaseline = 'middle'; x.textAlign = 'right'; yt.forEach(v => { x.beginPath(); x.moveTo(L, Y(v)); x.lineTo(W - R, Y(v)); x.stroke(); x.fillText(v, L - 5 * k, Y(v)); }); x.textAlign = 'center'; xt.forEach(v => x.fillText(v >= 1000 ? v / 1000 : v, X(v), H - B + 11 * k));
  x.fillText(xl, (L + W - R) / 2, H - 8 * k); x.save(); x.translate(9 * k, (Tp + H - B) / 2); x.rotate(-PI / 2); x.fillText(yl, 0, 0); x.restore();
  const line = (pts, col, dash) => { x.save(); x.beginPath(); x.rect(L, Tp, W - L - R, H - B - Tp); x.clip(); x.strokeStyle = col; x.lineWidth = 2.2 * k; x.lineJoin = 'round'; x.setLineDash(dash ? [5 * k, 4 * k] : []); x.beginPath(); pts.forEach((p, i) => { if (i) x.lineTo(X(p[0]), Y(p[1])); else x.moveTo(X(p[0]), Y(p[1])); }); x.stroke(); x.restore(); };
  const txt = (s, a, b, col, al) => { x.fillStyle = col; x.font = '600 ' + 11 * k + 'px Inter, system-ui, sans-serif'; x.textAlign = al || 'left'; x.fillText(s, X(a), Y(b)); }, dot = (a, b) => { x.fillStyle = '#ffb224'; x.strokeStyle = t.text; x.lineWidth = 2 * k; x.beginPath(); x.arc(X(clamp(a, r[0], r[1])), Y(clamp(b, r[2], r[3])), 5.5 * k, 0, TAU); x.fill(); x.stroke(); };
  return { x: x, X: X, Y: Y, t: t, k: k, line: line, txt: txt, dot: dot };
}
let altPts = null;
function drawAlt(cv) {
  if (!altPts) { altPts = [[], []]; for (let h = 0; h <= 25000; h += 500) { const hg = atm(h).hg; altPts[0].push([h, mapOf(1, 2600, hg, true).map]); altPts[1].push([h, mapOf(1, 2600, hg, false).map]); } }
  const a = axes(cv, [0, 25000, 0, 45], [0, 5000, 10000, 15000, 20000, 25000], [0, 10, 20, 30, 40], 'altitude, 1000 ft', 'MAP, inHg'); a.line(altPts[1], a.t.muted, true); a.line(altPts[0], a.t.prim); a.txt('turbocharged', 1000, 41.6, a.t.prim); a.txt('without turbo', 1000, 23.5, a.t.muted); a.dot(E.alt, E.e[0].map);
}
let rocKey = '', rocPts = null;
function drawRoc(cv) {
  const d = E.e[1 - live()], cf = { alt: Math.round(E.alt / 1000) * 1000, feather: d.beta > 60, gear: E.gear > 0.5, flap: E.flap > 20 ? 25 : 0 }, key = JSON.stringify(cf);
  if (key !== rocKey) { rocKey = key; rocPts = [[], []]; for (let v = 64; v <= 130; v += 3) { rocPts[0].push([v, rocOf({ ias: v, alt: cf.alt, n: 2 })]); rocPts[1].push([v, rocOf(Object.assign({ ias: v, n: 1 }, cf))]); } }
  const a = axes(cv, [60, 130, -600, 1700], [60, 70, 80, 90, 100, 110, 120, 130], [-500, 0, 500, 1000, 1500], 'airspeed, KIAS', 'rate of climb, ft/min'), x = a.x; x.strokeStyle = a.t.text; x.lineWidth = 1.4 * a.k; x.beginPath(); x.moveTo(a.X(60), a.Y(0)); x.lineTo(a.X(130), a.Y(0)); x.stroke();
  [[66, '#d6362c', 'VMCA'], [88, '#2f7de0', 'VYSE']].forEach(q => { x.strokeStyle = q[1]; x.lineWidth = 2 * a.k; x.beginPath(); x.moveTo(a.X(q[0]), a.Y(-600)); x.lineTo(a.X(q[0]), a.Y(1700)); x.stroke(); a.txt(q[2], q[0] + 0.8, -520, q[1]); }); a.line(rocPts[0], a.t.muted); a.line(rocPts[1], a.t.prim); a.txt('two engines', 100, 1600, a.t.muted); a.txt('one engine', 102, clamp(rocPts[1][12][1] + 170, -350, 700), a.t.prim); a.dot(E.ias, E.roc || 0);
}
let pvKey = '', pvPts = null, pvMax = 10;
function drawPV(cv) {
  const e = E.e[0], map = e.map / 29.53, q = e.running ? clamp(0.3 + e.hp / 260, 0, 1) : 0, key = Math.round(map * 40) + '/' + Math.round(q * 20);
  if (key !== pvKey) { pvKey = key; pvPts = []; let m = 0; for (let p = 0; p <= 720; p += 3) { const pr = cylPressure(p, map, q); pvPts.push([volPh(p), pr, p]); if (pr > m) m = pr; } pvMax = [6, 10, 15, 20, 30, 40, 50, 60, 80, 100].find(v => v >= m * 1.05) || 120; }
  const x = cv.getContext('2d'), W = cv.width, H = cv.height, t = theme(), k = W / 320, L = 40 * k, R = 10 * k, Tp = 12 * k, B = 26 * k, V1 = (EN.Vc + EN.Vd) * 1.04, X = v => L + v / V1 * (W - L - R), Y = p => H - B - p / pvMax * (H - B - Tp);
  x.clearRect(0, 0, W, H); x.lineWidth = k; x.strokeStyle = t.border; x.fillStyle = t.muted; x.font = 10.5 * k + 'px Inter, system-ui, sans-serif'; x.textAlign = 'right'; x.textBaseline = 'middle'; for (let i = 0; i <= 4; i++) { const p = pvMax * i / 4, y = Y(p); x.beginPath(); x.moveTo(L, y); x.lineTo(W - R, y); x.stroke(); x.fillText(String(Math.round(p)), L - 5 * k, y); }
  x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillText('TDC', X(EN.Vc), H - 8 * k); x.fillText('BDC', X(EN.Vc + EN.Vd), H - 8 * k); x.fillText('volume', X((EN.Vc + EN.Vd) / 2 + EN.Vc / 2), H - 8 * k); x.save(); x.translate(11 * k, (H - B) / 2 + Tp / 2); x.rotate(-PI / 2); x.fillText('pressure, bar', 0, 0); x.restore();
  x.lineWidth = 2.2 * k; x.lineJoin = 'round'; for (let s = 0; s < 4; s++) { x.strokeStyle = STROKE_COL[s]; x.beginPath(); pvPts.forEach(p => { if (p[2] < s * 180 || p[2] > (s + 1) * 180) return; const px = X(p[0]), py = Y(p[1]); if (p[2] === s * 180) x.moveTo(px, py); else x.lineTo(px, py); }); x.stroke(); }
  const ph = phaseOf(S.cyl, E.th), pr = cylPressure(ph, map, q); x.fillStyle = STROKE_COL[strokeOf(ph)]; x.beginPath(); x.arc(X(volPh(ph)), Y(pr), 5.5 * k, 0, TAU); x.fill(); x.lineWidth = 2 * k; x.strokeStyle = t.text; x.stroke(); x.fillStyle = t.text; x.textAlign = 'right'; x.font = '600 ' + 11.5 * k + 'px Inter, system-ui, sans-serif'; x.fillText(STROKES[strokeOf(ph)] + ' · ' + pr.toFixed(1) + ' bar', W - R - 2 * k, Tp + 12 * k);
}
let chartT = 0;
function drawCharts(force) {
  const now = performance.now(); if (!force && now - chartT < 70) return; chartT = now; const each = (q, f) => document.querySelectorAll(q).forEach(c => { if (c.offsetParent !== null) f(c); });
  each('#pv', drawPV); each('.altc', drawAlt); each('.rocc', drawRoc);
}

/* ---------- Instrumentenbrett im Modell ---------- */
let panelT = 0, panelKey = '';
function drawPanel(force) {
  const now = performance.now(); if (!force && now - panelT < 160) return; panelT = now; const q0 = (v, s) => Math.round(v / s);
  const key = [E.fly, q0(E.ias, 0.5), q0(E.alt, 10), q0(E.vs, 25), q0(E.hdg, 0.5), q0(E.bank, 0.4), q0(E.pit, 0.4), q0(E.rate, 0.2), q0(ballAt(), 0.05), E.bus, E.lowBus, E.gearGreen, E.gearRed, E.flap | 0, q0(E.suction, 0.1), q0(E.volts, 0.2), q0(E.fuelL, 2), q0(E.fuelR, 2), E.sw.avionics].concat(E.e.map(e => [q0(e.rpm, 10), q0(e.map, 0.3), q0(e.tit, 10), q0(e.cht, 4), q0(e.oilT, 3), q0(e.oilP, 1), q0(e.ff, 0.2), q0(e.amps, 1)].join())).join('|');
  if (!force && key === panelKey) return; panelKey = key;
  const x = PANEL.cv.getContext('2d'), W = PANEL.cv.width, H = PANEL.cv.height, bus = E.bus, F = (s, w) => { x.font = (w || '600') + ' ' + s + 'px Inter, "Segoe UI", system-ui, sans-serif'; };
  const rr = (a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
  x.fillStyle = '#1c2024'; x.fillRect(0, 0, W, H); x.fillStyle = '#272c32'; rr(100, 78, 560, 372, 26); x.fill(); rr(690, 78, 560, 372, 26); x.fill(); rr(1275, 78, 270, 372, 20); x.fill();
  const face = (cx, cy, r) => { x.fillStyle = '#0b0d0f'; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); x.strokeStyle = '#4a525b'; x.lineWidth = 4; x.stroke(); }, G = '#35c46a', Wt = '#e9edf1', Yl = '#f1c232', Rd = '#e0443a', Bl = '#3f8df0', ang = f => (135 + 270 * clamp(f, 0, 1)) * D2R;
  const needle = (cx, cy, r, a, col, w) => { x.strokeStyle = col || '#f4f6f8'; x.lineWidth = w || 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx - Math.cos(a) * r * 0.15, cy - Math.sin(a) * r * 0.15); x.lineTo(cx + Math.cos(a) * r * 0.76, cy + Math.sin(a) * r * 0.76); x.stroke(); x.fillStyle = '#d0d5da'; x.beginPath(); x.arc(cx, cy, 5, 0, TAU); x.fill(); };
  const arc = (cx, cy, r, a, b, col, k) => { x.strokeStyle = col; x.lineWidth = r * 0.08; x.lineCap = 'butt'; x.beginPath(); x.arc(cx, cy, r * (k || 0.92), a, b); x.stroke(); }, mark = (cx, cy, r, a, col, w) => { x.strokeStyle = col; x.lineWidth = w || 5; x.beginPath(); x.moveTo(cx + Math.cos(a) * r * 0.72, cy + Math.sin(a) * r * 0.72); x.lineTo(cx + Math.cos(a) * r * 0.97, cy + Math.sin(a) * r * 0.97); x.stroke(); };
  /* Fahrtmesser mit den Marken der Seneca V: weiss 61-113, grün 67-164, gelb 164-204, rot 66 und 204, blau 88 */
  const R0 = 84, va = v => (-90 + clamp(v - 30, 0, 200) / 200 * 330) * D2R; face(200, 175, R0); arc(200, 175, R0, va(61), va(113), Wt, 0.82); arc(200, 175, R0, va(67), va(164), G); arc(200, 175, R0, va(164), va(204), Yl); mark(200, 175, R0, va(66), Rd, 6); mark(200, 175, R0, va(204), Rd, 6); mark(200, 175, R0, va(88), Bl, 7);
  x.fillStyle = Wt; F(15); x.textAlign = 'center'; x.textBaseline = 'middle'; [60, 80, 100, 120, 140, 160, 180, 200].forEach(v => x.fillText(v, 200 + Math.cos(va(v)) * R0 * 0.58, 175 + Math.sin(va(v)) * R0 * 0.58)); needle(200, 175, R0, va(E.fly ? E.ias : 0));
  /* Horizont */
  const lazy = 1 - clamp(E.suction / 3.5, 0, 1); face(380, 175, R0); x.save(); x.beginPath(); x.arc(380, 175, R0 - 6, 0, TAU); x.clip(); x.translate(380, 175); x.rotate(-(E.bank + lazy * 34) * D2R); const py = E.pit * 2.6 + lazy * 22; x.fillStyle = '#3d8fd6'; x.fillRect(-140, -200, 280, 200 + py); x.fillStyle = '#7a5230'; x.fillRect(-140, py, 280, 240); x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.moveTo(-140, py); x.lineTo(140, py); x.stroke(); [-20, -10, 10, 20].forEach(d => { x.lineWidth = 2; x.beginPath(); x.moveTo(-18, py - d * 2.6); x.lineTo(18, py - d * 2.6); x.stroke(); }); x.restore(); x.strokeStyle = '#ffb224'; x.lineWidth = 6; x.beginPath(); x.moveTo(330, 175); x.lineTo(362, 175); x.moveTo(398, 175); x.lineTo(430, 175); x.stroke(); x.fillStyle = '#ffb224'; x.beginPath(); x.arc(380, 175, 5, 0, TAU); x.fill();
  /* Höhenmesser */
  face(560, 175, R0); x.fillStyle = Wt; F(17); for (let i = 0; i < 10; i++) { const a = (i * 36 - 90) * D2R; x.fillText(i, 560 + Math.cos(a) * R0 * 0.78, 175 + Math.sin(a) * R0 * 0.78); } const al = E.fly ? E.alt : 0; needle(560, 175, R0 * 0.62, (al / 10000 * 360 - 90) * D2R, '#aeb6be', 8); needle(560, 175, R0 * 0.95, (al % 1000 / 1000 * 360 - 90) * D2R); x.fillStyle = '#9aa3ad'; F(12); x.fillText('ALT', 560, 205);
  /* Wendezeiger mit Kugel, Kurskreisel, Variometer */
  face(200, 350, R0); x.save(); x.translate(200, 342); x.rotate(clamp(E.rate / 3, -1.2, 1.2) * 20 * D2R); x.strokeStyle = Wt; x.lineWidth = 6; x.beginPath(); x.moveTo(-54, 0); x.lineTo(54, 0); x.moveTo(0, 0); x.lineTo(0, -18); x.stroke(); x.restore(); x.fillStyle = '#e9edf1'; rr(155, 377, 90, 22, 11); x.fill(); x.fillStyle = '#0b0d0f'; x.beginPath(); x.arc(200 + clamp(ballAt(), -1.5, 1.5) * 22, 388, 9, 0, TAU); x.fill(); x.strokeStyle = '#0b0d0f'; x.lineWidth = 2; [-12, 12].forEach(d => { x.beginPath(); x.moveTo(200 + d, 377); x.lineTo(200 + d, 399); x.stroke(); });
  if (!bus) { x.fillStyle = Rd; rr(176, 288, 48, 20, 4); x.fill(); x.fillStyle = '#fff'; F(14, '700'); x.fillText('OFF', 200, 299); }
  face(380, 350, R0); x.fillStyle = Wt; F(19, '700'); [['N', 0], ['3', 30], ['6', 60], ['E', 90], ['12', 120], ['15', 150], ['S', 180], ['21', 210], ['24', 240], ['W', 270], ['30', 300], ['33', 330]].forEach(q => { const a = (q[1] - E.hdg - 90) * D2R; x.fillText(q[0], 380 + Math.cos(a) * 62, 350 + Math.sin(a) * 62); }); x.fillStyle = '#ffb224'; x.beginPath(); x.moveTo(380, 278); x.lineTo(372, 262); x.lineTo(388, 262); x.fill(); x.strokeStyle = '#ffb224'; x.lineWidth = 4; x.beginPath(); x.moveTo(380, 322); x.lineTo(380, 378); x.moveTo(358, 345); x.lineTo(402, 345); x.moveTo(370, 372); x.lineTo(390, 372); x.stroke();
  face(560, 350, R0); x.fillStyle = Wt; F(15); [-2, -1, 0, 1, 2].forEach(v => { const a = PI + v / 2.2 * 150 * D2R; x.fillText(Math.abs(v) * 10, 560 + Math.cos(a) * R0 * 0.78, 350 + Math.sin(a) * R0 * 0.78); }); x.fillStyle = '#9aa3ad'; F(11); x.fillText('100 FT/MIN', 566, 382); needle(560, 350, R0, PI + clamp((E.fly ? E.vs : 0) / 2200, -1, 1) * 150 * D2R);
  /* Triebwerksinstrumente mit zwei Zeigern: L weiss, R gelb */
  const dual = (cx, cy, r, lab, f, arcs, red) => { face(cx, cy, r); arcs.forEach(a => arc(cx, cy, r, ang(a[0]), ang(a[1]), a[2])); if (red != null) mark(cx, cy, r, ang(red), Rd); x.fillStyle = '#c3cad2'; F(13.5); x.fillText(lab, cx, cy + r * 0.62); needle(cx, cy, r, ang(f(E.e[1])), '#ffcf6b', 4); needle(cx, cy, r, ang(f(E.e[0])), '#f4f6f8', 4); }, n = (k, a, b) => e => (e[k] - a) / (b - a);
  dual(770, 170, 62, 'MAP', n('map', 10, 40), [[0, 28 / 30, G]], 28 / 30); dual(908, 170, 62, 'RPM', n('rpm', 0, 3000), [[600 / 3000, 2600 / 3000, G]], 2600 / 3000); dual(1046, 170, 62, 'TIT', n('tit', 1000, 1750), [[200 / 750, 650 / 750, G], [650 / 750, 700 / 750, Yl]], 700 / 750); dual(1178, 170, 62, 'FLOW', n('ff', 0, 30), [[0, 0.9, G]]);
  dual(770, 350, 62, 'CHT', n('cht', 60, 500), [[180 / 440, 400 / 440, G]], 400 / 440); dual(908, 350, 62, 'OIL °F', n('oilT', 60, 260), [[0.2, 0.9, G]], 0.9); dual(1046, 350, 62, 'OIL PSI', n('oilP', 0, 110), [[30 / 110, 80 / 110, G]], 10 / 110);
  face(1178, 350, 62); arc(1178, 350, 62, ang(0.05), ang(1), G); x.fillStyle = '#c3cad2'; F(13.5); x.fillText('FUEL', 1178, 388); needle(1178, 350, 62, ang(E.fuelR / TANK), '#ffcf6b', 4); needle(1178, 350, 62, ang(E.fuelL / TANK), '#f4f6f8', 4); x.fillStyle = '#aeb6be'; F(13); x.fillText('L white   R yellow', 974, 440);
  /* Funkgeräte */
  const av = bus && E.sw.avionics; [['COM', '118.100', '121.500'], ['NAV', '113.90', '110.50'], ['ADF', '284', ''], ['XPDR', '7000', 'ALT']].forEach((q, i) => { x.fillStyle = '#0c0f11'; rr(1292, 96 + i * 86, 236, 72, 8); x.fill(); x.fillStyle = '#7c858e'; F(13); x.textAlign = 'left'; x.fillText(q[0], 1302, 110 + i * 86); if (av) { x.fillStyle = '#49e08a'; F(26, '700'); x.fillText(q[1], 1302, 142 + i * 86); x.textAlign = 'right'; x.fillText(q[2], 1518, 142 + i * 86); } }); x.textAlign = 'center';
  /* Warnleuchten oben, darunter Fahrwerkslampen, Klappen, Unterdruck, Strom */
  [['LO BUS', E.lowBus], ['L ALT', bus && !E.e[0].altOn], ['R ALT', bus && !E.e[1].altOn], ['OIL PRESS', bus && E.e.some(e => e.oilP < 10)], ['VAC', bus && E.suction < 4], ['STALL', E.stall], ['GEAR', E.horn], ['BOOTS', E.boots && bus, 1]].forEach((q, i) => { x.fillStyle = q[1] ? (q[2] ? G : i === 0 || i === 3 || i === 5 || i === 6 ? Rd : Yl) : '#33383e'; rr(690 + i * 70, 30, 64, 34, 6); x.fill(); x.fillStyle = q[1] ? (i === 1 || i === 2 || i === 4 ? '#1a1204' : '#fff') : '#70787f'; F(11, '700'); x.fillText(q[0], 722 + i * 70, 48); });
  [['L', 560, 520], ['N', 610, 490], ['R', 660, 520]].forEach(q => { x.fillStyle = E.gearGreen ? G : '#2a3a30'; x.beginPath(); x.arc(q[1], q[2], 18, 0, TAU); x.fill(); x.fillStyle = E.gearGreen ? '#04210f' : '#6f7a73'; F(15, '700'); x.fillText(q[0], q[1], q[2] + 1); }); x.fillStyle = E.gearRed ? Rd : '#3a2a2a'; x.beginPath(); x.arc(610, 545, 14, 0, TAU); x.fill();
  x.fillStyle = '#aeb6be'; F(14); x.fillText('GEAR', 610, 580); [0, 10, 25, 40].forEach((v, i) => { x.fillStyle = Math.abs(E.flap - v) < 1.5 ? Yl : '#3a4046'; rr(980, 482 + i * 24, 30, 18, 4); x.fill(); x.fillStyle = '#aeb6be'; F(13); x.fillText(v + '°', 1032, 492 + i * 24); }); x.fillText('FLAPS', 1000, 588);
  dual(1330, 535, 50, 'AMPS', n('amps', 0, 100), [[0, 0.85, G]], 0.85); face(1470, 535, 50); arc(1470, 535, 50, ang(4.8 / 7), ang(5.2 / 7), G); needle(1470, 535, 50, ang(E.suction / 7), null, 4); x.fillStyle = '#c3cad2'; F(12); x.fillText('SUCTION', 1470, 566);
  PANEL.tex.needsUpdate = true; dirty = true;
}

/* ---------- Bewegte Teile an den Zustand angleichen ---------- */
const _q = new T.Vector3(), _p0 = new T.Vector3(), PROPA = [0.6, 0.6];
/* Lage im Raum: im Flug Querlage, Schieben und Längsneigung um den Schwerpunkt, am Boden gerade */
function poseAircraft() {
  _p0.copy(root.position); const f = E.fly; root.rotation.set(f ? E.bank * D2R : 0, f ? E.beta * D2R : 0, f ? clamp(E.pit, -12, 18) * D2R : 0); _q.set(-0.4, 1.3, 0); const c = _q.clone().applyEuler(root.rotation); root.position.set(_q.x - c.x, _q.y - c.y, _q.z - c.z); root.updateMatrixWorld(true);
  return _q.copy(root.position).sub(_p0);
}
let surfKey = '', turboA = 0;
function updateRunVisuals(dt, rot, turn) {
  S.door += clamp((E.doors && !E.fly ? 1 : 0) - S.door, -dt * 1.4, dt * 1.4); let ch = false;
  E.e.forEach((e, i) => {
    PROPA[i] = mod(PROPA[i] + rot[i], TAU); const p = props[i], vis = Math.max(0, e.rpm - 500) / 900, bl = S.motion === 'real' && !S.pause ? clamp(vis, 0, 1) : 0; p.spin.forEach(g => { g.rotation.x = PROPA[i]; if (i) g.parent.scale.z = E.same ? 1 : -1; }); setPitch(i, e.beta);
    p.blur.visible = bl > 0.02; p.blur.material.opacity = bl * 0.42; if (rot[i]) ch = true;
  });
  if (turn) { turboA = mod(turboA + E.e[0].turbo * dt * 9, TAU); turboSpin.rotation.z = turboA; }
  cowlFlaps.forEach((h, i) => { h.rotation.z = E.e[i].cowl * 24 * D2R; }); wasteFlap.rotation.z = lerp(PI / 2, 0, E.e[0].wg); throttlePlate.rotation.z = (84 - 76 * E.e[0].thr) * D2R; setTank(-1, E.fuelL / TANK); setTank(1, E.fuelR / TANK); setBoots(E.bootP); setForces(); landG.rotation.z = gearP.nose.rotation.z;
  const key = [E.flap, E.roll, E.pitch, E.yaw, E.trim, E.gear, S.door, E.brake, E.gearSel, E.gearKnob, E.flapTo, E.bootP, E.fuelL, E.fuelR, E.master].concat(E.e.map(e => [e.thr, e.prop, e.mix, e.cowl, e.sel, e.wg, e.beta, e.alt, e.mag, e.T].map(v => typeof v === 'number' ? v.toFixed(3) : v).join())).map(v => typeof v === 'number' ? v.toFixed(3) : v).join('|');
  if (key === surfKey) return ch; surfKey = key;
  setSurfaces({ flap: E.flap, roll: E.roll + (E.fly ? clamp((E.bankT - E.bank) / 20, -0.4, 0.4) : 0), pitch: E.pitch, yaw: E.yaw, trim: E.trim, rtrim: 0, gear: E.gear, doors: S.door, brake: E.brake, onGround: !E.fly, gearSel: E.gearSel, emer: E.gearKnob, flapTo: E.flapTo }); landG.rotation.z = gearP.nose.rotation.z;
  E.e.forEach((e, i) => { ['thr', 'prop', 'mix'].forEach(k => { levers[k][i].rotation.z = lerp(0.62, -0.5, e[k]); }); knob.sel[i].rotation.z = { ON: -0.6, OFF: 0, XFEED: 0.6 }[e.sel]; });
  [E.master, E.e[0].alt, E.e[1].alt, E.e[0].mag !== 'OFF', E.e[1].mag !== 'OFF', E.e.some(e => e.starter), E.sw.bcn, E.sw.nav, E.sw.strobe, E.sw.land, E.sw.pitot, E.sw.propheat].forEach((v, i) => { overSw[i].rotation.z = v ? 0.35 : -0.35; });
  return true;
}
