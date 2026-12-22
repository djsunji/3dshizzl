/* Piper Arrow, Teil 50: Reiter Run. Motorlauf, Propeller, Fahrwerk und Flug bedienen, Anzeigen, Meldungen, Blattdiagramm, Zylinderanzeige im Bild, Arbeitsdiagramm, Steuerdiagramm,
   Gemischkurven, Instrumentenbrett. Der Zustand E kommt aus dem Rechenkern (00-rechnen.js). */
const E = newState();
E.th = 0; E.cabinHeat = false;
let dirty = true;                       // das Bild muss neu gezeichnet werden
const S = { skin: 1, cowl: 'on', cut: 'off', explode: 0, labels: true, flows: true, gas: true, motion: 'real', cyl: 0, hud: false, pause: false, sel: null, lesson: -1, lblIds: [], door: 0, quiet: null };
const STROKE_COL = ['#ffb224', '#9aa3ad', '#56c2f0', '#a08cf5'];             // Power, Exhaust, Induction, Compression
const NOTES = {
  st1: 'Master switch on: the battery feeds the bus. Beacon on, propeller lever fully forward. The low-voltage light is on, because the alternator is not turning yet.',
  st2: 'Throttle open half an inch, fuel on the left tank.',
  st3: 'Electric fuel pump on and mixture full rich until the fuel flow shows: that primes the inlet ports.',
  st3j: 'Mixture back to idle cut-off. The fuel for the start is now in the inlet ports.',
  st4: 'Key to START: the starter turns the engine through the ring gear. The impulse coupling gives a strong, retarded spark.',
  st5: 'The engine fires on the primed fuel. Mixture smoothly to full rich, key released to BOTH: the starter disengages.',
  st6: 'Throttle set for 1000 RPM, electric pump off. The oil pressure must be in the green within 30 seconds. The alternator now charges the battery.',
  st7: 'The engine is running. The magneto check and the propeller check come next.',
  nostart: 'The engine does not start: no fuel reaches the cylinders or the ignition is off. Check fuel selector, pump, mixture and magnetos.',
  needrun: 'Start the engine first.', needground: 'Land first: this only works on the ground.', abort: 'Sequence stopped.',
  mc1: 'Run-up: throttle to 2000 RPM, propeller lever fully forward, mixture rich.',
  mc2: 'Key to R: the left magneto is earthed. Every cylinder fires on one plug only and the RPM falls.',
  mc3: v => 'Right magneto: drop of ' + Math.round(v.r) + ' RPM. Back to BOTH, the RPM recovers.',
  mc4: 'Key to L: now the right magneto is earthed.',
  mc5: v => 'Left magneto: drop of ' + Math.round(v.l) + ' RPM, right magneto ' + Math.round(v.r) + ' RPM, difference ' + Math.abs(Math.round(v.l - v.r)) + ' RPM. Limits: 175 RPM drop and 50 RPM difference.',
  mc7: 'Check complete, throttle back to 1000 RPM.',
  pc1: 'Run-up at 2000 RPM. The blades are on the fine pitch stop, the governor is still out of work.',
  pc2: 'Blue lever back: the governor sends oil to the hub, the blades go coarser and the RPM falls.',
  pc3: v => 'RPM drop ' + Math.round(v.p) + ' RPM. Blue lever forward again: the spring returns the blades to fine pitch.',
  pc4: 'Second time: cold oil in the hub is replaced by warm oil from the engine.',
  pc5: 'Lever forward. The RPM must come back to 2000.',
  pc6: 'Check complete, throttle back to 1000 RPM.',
  sd1: 'Throttle to 1000 RPM, electrical equipment off.',
  sd2: 'Mixture to idle cut-off: the fuel flow stops and the engine runs down.',
  sd3: 'The propeller has stopped. Ignition switch OFF: both magnetos are earthed.',
  sd4: 'Master switch off.',
  to1: 'Mixture rich, blue lever forward, electric pump on, full throttle: 2700 RPM. The gear selector stays down.',
  to2: 'Rotate at 65 to 75 KIAS. The struts extend and the squat switch now allows a retraction.',
  to3: 'Positive climb and no runway left to land on: selector UP. Pump running, red light on.',
  to4: 'All lights out: the gear is up. The pressure switch has stopped the hydraulic pump at 1800 psi. Electric fuel pump off.',
  to5: 'Climb power: first the throttle back to about 25 inHg …',
  to6: '… then the blue lever back to about 2500 RPM. The manifold pressure rises a little again.',
  la1: 'Below 129 KIAS: electric fuel pump on, mixture rich, blue lever forward, gear selector DOWN.',
  la2: 'Three greens, no red. The drag of the gear slows the aeroplane.',
  la3: 'Below 103 KIAS: flaps 25°.',
  la4: 'Final: flaps 40°. Once more three greens, blue lever forward.',
  la5: 'Over the threshold: throttle closed. The horn stays silent, because the gear is down.',
  la6: 'Touchdown on the main wheels. The struts compress and the squat switch opens. Flaps up only after leaving the runway, and look twice: not the gear lever.',
  landed: 'On the ground. The struts are compressed.',
  gsquat: 'Selector UP on the ground: the squat switch blocks the pump. With the throttle closed the horn warns.',
  gfast: 'Too fast for retraction: the limit is 107 KIAS. The nose leg folds backwards with the airflow, but the main legs and doors take the load.',
  gfastd: 'Too fast for extension: the limit is 129 KIAS.',
  gup: 'Selector UP: the down-locks release, pressure in the pink line, the red light shows transit.',
  gdn: 'Selector DOWN: the pump turns the other way, pressure in the violet line.',
  gupok: 'Gear up, all lights out. The pump stops at 1800 psi, and this pressure alone holds the legs.',
  g3g: 'Three greens: all legs down and locked. The pump stops and the locks hold without pressure.',
  gemok: 'Three greens after the free fall: the spring-loaded hooks have locked all legs without hydraulic pressure.',
  gleakok: 'The pressure is gone and the gear has fallen out by itself. The locks have engaged: three greens.',
  gauto: 'Back-up extender: airspeed and power are low, so it opens the free-fall valve although the selector is UP.',
  gnose: 'Mains locked, but the nose leg stops short of its lock: at this speed the airflow holds it back. Slow down below 87 KIAS.',
  gleak: 'Hydraulic leak: the pressure falls to zero. Nothing else holds the gear up.', gfix: 'Leak repaired.',
  ghyd0: 'The hydraulic pump has failed. The trapped pressure still holds the gear up.', ghyd1: 'Hydraulic pump serviceable again.',
  gemer: 'Emergency lever down: the free-fall valve is open, the pressure drops and the legs fall.', gereset: 'Lever back, pump repaired, gear up again (in the model only).',
  gdim: 'Navigation lights on: the green lights are dimmed for the night.', gdim0: 'Navigation lights off: the green lights are bright again.',
  pumpfail: 'The engine-driven fuel pump has failed: the fuel pressure is gone and the engine dies. Switch on the electric pump.',
  ep1: 'Engine-driven pump repaired, electric pump off.', bp: 'Electric pump on: fuel pressure is back.',
  starve: 'Fuel starvation: no fuel reaches the engine. Check the fuel selector and the quantity in the selected tank.',
  oil0: 'Oil pressure lost: spring and centrifugal twisting moment drive the blades to fine pitch. The RPM runs away.', oil1: 'Oil pressure restored: the governor controls the RPM again.',
  pwto: 'Take-off: about 29 inHg and 2700 RPM.', pwcl: 'Climb: throttle first, then the blue lever: about 25 inHg and 2500 RPM.', pwcr: 'Cruise: about 24 inHg and 2400 RPM.',
  pwx: 'Only the blue lever pulled back, throttle wide open: high manifold pressure at low RPM. High cylinder pressure, detonation possible.',
  alt0: 'Alternator off: the battery supplies everything on its own. The ammeter shows a discharge and the low-voltage light is on.',
  alt1: 'Alternator on: it supplies the consumers and recharges the battery.',
  cruise: 'Cruise power, mixture full rich. Now lean it.',
  peak: 'Peak EGT: the mixture is close to chemically correct.',
  bestp: 'Best power: a little richer than peak EGT.',
  rich: 'Full rich: the surplus fuel cools the cylinders and the EGT is lower.',
  lights1: 'All lights on: the load on the alternator rises.', lights0: 'Lights off.'
};
function noteText() { const n = E.note; if (!n) return ''; const t = NOTES[n.k]; return typeof t === 'function' ? t(n.v || {}) : (t || ''); }

/* ---------- Flug und Stand als Ausgangslage ---------- */
function resetFaults() { Object.assign(E, { epOK: true, oilOK: true, hydOK: true, leak: false, emer: false, ext: 'none', autoExt: false, vmin: 80 }); }
/* im Flug: Fahrt in Knoten, Gas, Propellerhebel, Fahrwerk 'UP' oder 'DN' */
function setFly(kt, thr, prop, gear) {
  E.seq = null; E.roll = false; resetFaults(); E.pump = false; if (E.sel === 'OFF') E.sel = 'LEFT'; cruise(E, kt, thr, prop); E.bat = 0.97;
  if (gear === 'DN') { E.gsel = 'DN'; E.gn = E.gl = E.gr = 1; E.hp = 0; }
  E.horn = ''; E.note = null; E.noteN++;
}
/* am Boden mit laufendem Motor im Leerlauf */
function setGround() { E.seq = null; resetFaults(); Object.assign(E, { fly: false, roll: false, rwy: false, x0: 0, dist: 0, h: 0, v: 0, gsel: 'DN', gn: 1, gl: 1, gr: 1, hp: 0, hpump: '', flap: 0, flapTo: 0 }); warmIdle(E); }
const FLY = {
  standing() { setGround(); E.thr = 1; }, climb() { setFly(90, 1, 1, 'UP'); }, cruise() { setFly(133, 0.62, 0.72, 'UP'); }, squat() { setGround(); E.thr = 0; E.gsel = 'DN'; selectGear(E, 'UP'); }
};
const PWR = { to: [1, 1, 'pwto'], climb: [0.66, 0.78, 'pwcl'], cruise: [0.56, 0.67, 'pwcr'], wrong: [1, 0.12, 'pwx'] };

/* ---------- Befehle für Knöpfe in Lektionen ---------- */
const ACT = {
  preset(a) { runPreset(a); }, explode(a) { explodeCam(+a); setExplode(+a, true); }, motion(a) { S.motion = a; if (a === 'hand') S.pause = false; },
  key(a) { E.seq = null; E.key = a; },
  seq(a) {
    if (a === 'propcheck') { if (E.h > 0) setGround(); a = 'prop'; }
    if (a === 'takeoff' && (E.h > 0 || !E.running)) setGround();
    if (a === 'landing' && !E.fly) setFly(110, 0.45, 0.75, 'UP');
    if (a === 'start-takeoff') { if (E.fly) setGround(); if (E.running) a = 'takeoff'; else { a = 'start'; S.then = 'takeoff'; } } else S.then = null;
    runSeq(E, a);
  },
  pump(a) { E.pump = a === '1'; if (E.pump && !E.epOK) say(E, 'bp'); }, ep(a) { E.epOK = a === '1'; if (E.epOK) { E.pump = false; if (!E.running) { E.running = true; E.rpm = 900; E.cut = 0; } say(E, 'ep1'); } },
  thr(a) { E.seq = null; E.thr = +a; if (+a === 0.8) { E.mix = 1; say(E, 'cruise'); } }, mix(a) { E.seq = null; E.mix = +a; say(E, +a >= 0.99 ? 'rich' : +a > 0.7 ? 'bestp' : +a > 0.5 ? 'peak' : 'sd2'); }, prop(a) { E.seq = null; E.prop = +a; },
  pwr(a) { const q = PWR[a]; E.seq = null; E.thr = q[0]; E.prop = q[1]; say(E, q[2]); }, fly(a) { FLY[a](); }, spd(a) { E.v = clamp(E.v + +a, E.vmin, 165); },
  oil(a) { E.oilOK = a === '1'; say(E, a === '1' ? 'oil1' : 'oil0'); }, gear(a) { selectGear(E, a); }, leak(a) { E.leak = a === '1'; say(E, E.leak ? 'gleak' : 'gfix'); if (!E.leak && E.gsel === 'UP') E.hp = 0; }, hyd(a) { E.hydOK = a === '1'; say(E, E.hydOK ? 'ghyd1' : 'ghyd0'); },
  emer(a) { if (a === '1') { E.emer = true; E.ext = 'none'; say(E, 'gemer'); } else { setFly(85, 0.4, 1, 'UP'); say(E, 'gereset'); } },
  emerfast() { setFly(125, 0.62, 0.67, 'UP'); E.hydOK = false; E.gsel = 'DN'; E.emer = true; say(E, 'gemer'); }, ext() { setFly(105, 0.4, 1, 'UP'); E.ext = 'auto'; E.thr = 0; },
  nav(a) { E.sw.nav = a === 't' ? !E.sw.nav : a === '1'; say(E, E.sw.nav ? 'gdim' : 'gdim0'); },
  sel(a) { E.sel = a; }, alt(a) { E.alt = a === '1'; say(E, a === '1' ? 'alt1' : 'alt0'); },
  lights(a) { ['bcn', 'nav', 'strobe', 'land'].forEach(k => { E.sw[k] = a === '1'; }); if (a === '1') E.master = true; say(E, a === '1' ? 'lights1' : 'lights0'); },
  ctl(a, b) { if (a === '0') { E.roll = E.pitch = E.yaw = E.trim = 0; E.flapTo = 0; E.brake = false; } else E[a] = +b; },
  flap(a) { E.flapTo = +a; }, brake(a) { E.brake = a === '1'; }, cabheat(a) { E.cabinHeat = a === '1'; }, view(a) { goView(a); }, tab(a) { Rahmen.show(a); }
};
function act(cmd) { const q = cmd.split(':'); if (ACT[q[0]]) ACT[q[0]](q[1], q[2]); dirty = true; syncRun(true); }

/* ---------- Anzeigen im Reiter Run ---------- */
const GAUGES = [
  ['mp', 'MP', 'inHg', 10, 32, [15, 29.5], null, v => v.toFixed(1)], ['rpm', 'RPM', '', 0, 3000, [500, 2700], 2700, v => Math.round(v / 10) * 10], ['ff', 'Flow', 'gal/h', 0, 20, null, null, v => v.toFixed(1)],
  ['v', 'Speed', 'KIAS', 0, 190, [60, 146], 183, v => Math.round(v)], ['beta', 'Blades', '°', 10, 30, null, null, v => v.toFixed(1)], ['hpow', 'Power', 'hp', 0, 210, null, null, v => Math.round(v)],
  ['egt', 'EGT', '°C', 0, 900, null, null, v => Math.round(v / 5) * 5, 1], ['cht', 'CHT', '°C', 0, 280, [93, 246], 260, v => Math.round(v), 1], ['oilP', 'Oil', 'psi', 0, 115, [55, 95], 115, v => Math.round(v)]
];
const GAUGES2 = [['volts', 'Bus', 'V', 0, 16, [13.2, 14.8], null, v => v.toFixed(1)], ['amps', 'Battery', 'A', -40, 40, null, null, v => (v > 0.5 ? '+' : '') + Math.round(v)], ['suction', 'Suction', 'inHg', 0, 6, [4.8, 5.1], null, v => v.toFixed(1)], ['hp', 'Gear', 'psi', 0, 2400, [1500, 1800], null, v => Math.round(v / 10) * 10]];
const CHIPS = [['starter', 'Starter'], ['magL', 'Left magneto'], ['magR', 'Right magneto'], ['altc', 'Alternator charging'], ['pump', 'Electric fuel pump'], ['lowv', 'LOW VOLTS', 1], ['oil', 'OIL PRESS', 1], ['over', 'OVER 2700 RPM', 1], ['avoid', 'Avoid: 1500–1950 RPM below 15 inHg', 1], ['rough', 'Rough running', 1], ['deto', 'Detonation risk', 1], ['stall', 'STALL HORN', 1], ['fast', 'Too fast for gear or flaps', 1]];
const SWS = [['master', 'Master: battery'], ['alt', 'Master: alternator'], ['avionics', 'Avionics master'], ['bcn', 'Beacon'], ['nav', 'Navigation lights'], ['strobe', 'Strobes'], ['land', 'Landing light'], ['pitot', 'Pitot heat'], ['dome', 'Cabin light']];
const gEl = {}, cEl = {}, swEl = {};
function buildRun() {
  const mk = (host, list) => list.forEach(g => {
    const d = document.createElement('div'), span = g[4] - g[3]; d.className = 'gz' + (g[8] ? ' hotg' : '');
    d.innerHTML = '<span class="gl">' + g[1] + (g[2] ? '<small>' + g[2] + '</small>' : '') + '</span><b class="gv">0</b><div class="gb">' + (g[5] ? '<s style="left:' + ((g[5][0] - g[3]) / span * 100) + '%;width:' + ((g[5][1] - g[5][0]) / span * 100) + '%"></s>' : '') + '<i></i>' + (g[6] ? '<u style="left:' + ((g[6] - g[3]) / span * 100) + '%"></u>' : '') + '</div>';
    host.appendChild(d); gEl[g[0]] = { d: d, v: d.querySelector('.gv'), i: d.querySelector('i'), g: g };
  });
  mk($('gauges'), GAUGES); mk($('gauges2'), GAUGES2.slice(0, 3)); mk($('gauges3'), GAUGES2.slice(3));
  CHIPS.forEach(c => { const s = document.createElement('span'); s.textContent = c[1]; if (c[2]) s.dataset.w = 1; $('chips').appendChild(s); cEl[c[0]] = s; });
  SWS.forEach(w => { const l = document.createElement('label'); l.className = 'opt'; l.innerHTML = '<span><b>' + w[1] + '</b></span><input type="checkbox" class="ar-sw">'; const i = l.querySelector('input'); i.addEventListener('change', () => { E.seq = null; if (w[0] === 'master') E.master = i.checked; else if (w[0] === 'alt') { E.alt = i.checked; say(E, i.checked ? 'alt1' : 'alt0'); } else E.sw[w[0]] = i.checked; dirty = true; }); $('sws').appendChild(l); swEl[w[0]] = i; });
  const seg = (id, key, fn) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; fn(b.dataset[key]); dirty = true; syncRun(true); });
  seg('keySeg', 'k', v => { E.seq = null; E.key = v; }); seg('selSeg', 's', v => { E.sel = v; }); seg('gearSeg', 'g', v => { selectGear(E, v); }); seg('flySeg', 'y', v => { if (v === '1') ACT.seq(E.running ? 'takeoff' : 'start-takeoff'); else if (E.fly) ACT.seq('landing'); });
  seg('motSeg', 'm', v => { S.motion = v; S.pause = false; }); seg('cylSeg', 'c', v => { S.cyl = +v; }); seg('flapSeg', 'fl', v => { E.flapTo = +v; });
  const rng = (id, fn) => $(id).addEventListener('input', e => { fn(+e.target.value); dirty = true; syncRun(true); });
  rng('thr', v => { E.seq = null; E.thr = v / 100; }); rng('prop', v => { E.seq = null; E.prop = v / 100; }); rng('mix', v => { E.seq = null; E.mix = v / 100; });
  rng('crank', v => { if (S.motion === 'hand') E.th = v; });
  rng('pitch', v => { E.pitch = v / 100; }); rng('roll', v => { E.roll = v / 100; }); rng('yaw', v => { E.yaw = v / 100; }); rng('trim', v => { E.trim = v / 100; });
  const chk = (id, fn) => $(id).addEventListener('change', e => { fn(e.target.checked); dirty = true; syncRun(true); });
  chk('pump', v => { E.pump = v; }); chk('emer', v => { if (v) ACT.emer('1'); else { E.emer = false; E.noteN++; E.note = null; } }); chk('ext', v => { E.ext = v ? 'auto' : 'none'; }); chk('oilf', v => ACT.oil(v ? '0' : '1')); chk('hydf', v => ACT.hyd(v ? '0' : '1')); chk('epf', v => { E.epOK = !v; if (!v) say(E, 'ep1'); });
  chk('brake', v => { E.brake = v; }); chk('doors', v => { E.doors = v; }); chk('cabheat', v => { E.cabinHeat = v; });
  $('startBtn').addEventListener('click', () => { if (E.running || E.starter || (E.seq && E.seq.name === 'start')) { if (E.fly) setGround(); S.then = null; runSeq(E, 'stop'); } else { S.then = null; runSeq(E, 'start'); } dirty = true; syncRun(true); });
  $('propBtn').addEventListener('click', () => { runSeq(E, 'prop'); dirty = true; syncRun(true); });
  $('magBtn').addEventListener('click', () => { runSeq(E, 'mag'); dirty = true; syncRun(true); });
  $('hud').innerHTML = '<h4><b id="hudRpm">0 RPM</b><span id="hudCr"></span></h4><div id="hudCyl">' + [1, 2, 3, 4].map(n => '<div class="cyl"><b>' + n + '</b><i><u></u></i><em></em></div>').join('') + '</div><div id="hudGear"><i>N</i><i>L</i><i>R</i><u>GEAR UNSAFE</u></div><p id="hudSt"></p>';
}
const pct = (el, f) => { el.style.width = clamp(f, 0, 1) * 100 + '%'; };
const setSeg = (id, key, val) => $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset[key] === String(val) ? 'true' : 'false'));
const setRange = (id, v) => { const el = $(id); if (document.activeElement !== el && +el.value !== v) el.value = v; };
let runT = 0, lastNote = -1;
/* Anzeigen und Bedienelemente an den Zustand angleichen (höchstens zehnmal je Sekunde) */
function syncRun(force) {
  const now = performance.now(); if (!force && now - runT < 100) return; runT = now;
  const magL = E.key === 'L' || E.key === 'BOTH' || E.key === 'START', magR = E.key === 'R' || E.key === 'BOTH' || E.key === 'START';
  for (const k in gEl) {
    const q = gEl[k], g = q.g, v = E[k]; q.v.textContent = g[7](v);
    if (k === 'amps') { const f = clamp(v / 40, -1, 1); q.i.style.left = (f < 0 ? 50 + f * 50 : 50) + '%'; q.i.style.width = Math.abs(f) * 50 + '%'; q.i.style.background = f < 0 ? 'var(--ar-bad)' : 'var(--ar-good)'; }
    else pct(q.i, (v - g[3]) / (g[4] - g[3]));
    q.d.classList.toggle('warn', (g[6] != null && v > g[6] + (k === 'rpm' ? 40 : 0)) || (k === 'oilP' && E.running && v < 20) || (k === 'volts' && E.lowVolts));
  }
  const on = { starter: E.starter, magL: magL, magR: magR, altc: E.altOn, pump: E.pump && E.bus, lowv: E.lowVolts, oil: E.bus && E.oilP < 20, over: E.over, avoid: E.avoid, stall: E.stall && E.bus, fast: E.fast, rough: E.rough > 0.3, deto: E.deto };
  CHIPS.forEach(c => { const s = cEl[c[0]]; s.className = on[c[0]] ? (c[2] ? 'on w' : 'on') : ''; s.hidden = !!c[2] && !on[c[0]]; });
  const ph = $('phase'); ph.textContent = E.starter ? 'Cranking' : E.running ? 'Running' : E.rpm > 1 ? 'Running down' : 'Off'; ph.className = 'pill' + (E.starter ? ' start' : E.running ? ' run' : '');
  $('startBtn').textContent = (E.running || E.starter || (E.seq && E.seq.name === 'start')) ? 'Shut down' : 'Start engine';
  $('magBtn').disabled = $('propBtn').disabled = !E.running || E.h > 0 || !!E.seq;
  if (E.noteN !== lastNote) { lastNote = E.noteN; const t = noteText(); document.querySelectorAll('#runNote,[data-note]').forEach(n => { n.textContent = t; }); }
  setSeg('keySeg', 'k', E.key === 'START' ? 'BOTH' : E.key); setSeg('selSeg', 's', E.sel); setSeg('gearSeg', 'g', E.gsel); setSeg('flySeg', 'y', E.fly ? 1 : 0); setSeg('motSeg', 'm', S.motion); setSeg('cylSeg', 'c', S.cyl); setSeg('flapSeg', 'fl', E.flapTo);
  setRange('thr', Math.round(E.thr * 100)); setRange('mix', Math.round(E.mix * 100)); setRange('prop', Math.round(E.prop * 100)); $('propOut').textContent = E.prop > 0.995 ? 'High RPM' : Math.round(govRpm(E.prop) / 10) * 10 + ' RPM selected';
  $('thrOut').textContent = E.thr < 0.005 ? 'Idle' : E.thr > 0.995 ? 'Full' : Math.round(E.thr * 100) + ' %';
  $('mixOut').textContent = E.mix < 0.06 ? 'Idle cut-off' : E.mix > 0.99 ? 'Full rich' : Math.round(E.mix * 100) + ' %' + (E.phi > 0 && E.phi < 1 ? ', lean of peak' : '');
  $('pump').checked = E.pump; $('emer').checked = E.emer; $('ext').checked = E.ext === 'auto'; $('oilf').checked = !E.oilOK; $('hydf').checked = !E.hydOK; $('epf').checked = !E.epOK; $('govTxt').textContent = govText();
  gearLamps($('gearLamps')); gearLamps($('hudGear')); $('gearTxt').textContent = gearText(); $('brake').checked = E.brake; $('doors').checked = E.doors; $('cabheat').checked = E.cabinHeat;
  SWS.forEach(w => { swEl[w[0]].checked = w[0] === 'master' ? E.master : w[0] === 'alt' ? E.alt : E.sw[w[0]]; });
  const cr = $('crank'); cr.disabled = S.motion !== 'hand'; if (document.activeElement !== cr) cr.value = Math.round(E.th); $('crankOut').textContent = Math.round(E.th) + '°';
  setRange('pitch', Math.round(E.pitch * 100)); setRange('roll', Math.round(E.roll * 100)); setRange('yaw', Math.round(E.yaw * 100)); setRange('trim', Math.round(E.trim * 100));
  const dir = (v, a, b) => Math.abs(v) < 0.02 ? 'neutral' : Math.round(Math.abs(v) * 100) + ' % ' + (v > 0 ? a : b);
  $('pitchOut').textContent = dir(E.pitch, 'back (nose up)', 'forward (nose down)'); $('rollOut').textContent = dir(E.roll, 'right', 'left'); $('yawOut').textContent = dir(E.yaw, 'right', 'left'); $('trimOut').textContent = dir(E.trim, 'nose up', 'nose down');
  const phs = phaseOf(S.cyl, E.th), st = strokeOf(phs), li = valveLift('in', phs) > 0, le = valveLift('ex', phs) > 0;
  $('strokeTxt').innerHTML = 'Cylinder ' + (S.cyl + 1) + ': <b>' + STROKES[st] + '</b>, ' + Math.round(phs) + '° of 720°. Inlet valve ' + (li ? 'open' : 'closed') + ', exhaust valve ' + (le ? 'open' : 'closed') + (li && le ? ' (overlap)' : '') + '.';
  /* Anzeige im Bild */
  const hud = $('hud'); hud.hidden = !S.hud;
  if (S.hud) {
    const rp = Math.round(E.rpm / 10) * 10;
    $('hudRpm').textContent = S.hud === 'gear' ? (E.v > 30 ? Math.round(E.v) + ' KIAS' : 'On the ground') : rp + ' RPM';
    $('hudCr').textContent = S.hud === 'cyl' ? 'crank ' + Math.round(E.th % 360) + '°' : S.hud === 'prop' ? E.mp.toFixed(1) + ' inHg' + (E.v > 30 ? ' · ' + Math.round(E.v) + ' kt' : '') : S.hud === 'gear' ? 'hydraulics ' + Math.round(E.hp / 10) * 10 + ' psi' : (E.running ? E.ff.toFixed(1) + ' gal/h' : '');
    $('hudGear').hidden = S.hud !== 'gear';
    const hc = $('hudCyl'); hc.hidden = S.hud !== 'cyl';
    if (S.hud === 'cyl') hc.querySelectorAll('.cyl').forEach((r, c) => { const p = phaseOf(c, E.th), s = strokeOf(p); r.style.setProperty('--c', STROKE_COL[s]); r.querySelector('u').style.width = (p % 180) / 1.8 + '%'; r.querySelector('em').textContent = STROKES[s]; });
    const w = []; if (E.starter) w.push('Starter cranking'); if (E.running && E.nMag === 1) w.push((magL ? 'Left' : 'Right') + ' magneto only'); if (E.running && E.nMag === 0) w.push('Ignition off');
    if (S.hud === 'prop') w.push(govText()); if (S.hud === 'gear') w.push(gearText()); if (E.over) w.push('Over the red line'); if (E.running && !E.epOK && E.pump) w.push('On the electric pump'); if (E.stall && E.bus) w.push('Stall horn'); if (E.fast) w.push('Too fast for gear or flaps');
    if (E.lowVolts) w.push('LOW VOLTS'); if (E.deto) w.push('Detonation risk'); if (E.rough > 0.3) w.push('Rough running');
    if (E.running && E.mix < 0.99 && E.mix >= 0.06 && S.hud === true) w.push('EGT ' + Math.round(E.egt / 5) * 5 + ' °C'); if (S.pause) w.push('Paused');
    $('hudSt').textContent = w.join(' · ');
  }
}

/* Zustand von Regler und Fahrwerk in einem Satz */
function govText() {
  if (E.rpm < 60) return 'Propeller stopped, blades at ' + E.beta.toFixed(1) + '°';
  const a = 'Blade angle ' + E.beta.toFixed(1) + '°: ', fine = E.beta < PR.lo + 0.05;
  if (E.oilP < 22 && E.running) return a + 'no oil pressure, blades go fine';
  if (fine && E.rpm < govRpm(E.prop) - 25) return a + 'on the fine pitch stop';
  return a + (E.gov > 0.12 ? 'over-speed, going coarser' : E.gov < -0.12 ? 'under-speed, going finer' : 'on-speed');
}
function gearText() {
  if (E.horn) return { mp: 'HORN: throttle back, gear not down', flap: 'HORN: flaps extended, gear not down', ground: 'HORN: selector up on the ground' }[E.horn];
  if (E.hpump) return 'Pump running: gear ' + (E.hpump === 'up' ? 'up' : 'down');
  if (gearDown(E)) return 'Down and locked'; if (gearUp(E)) return E.hp > 0 ? 'Up, held by pressure' : 'Up';
  return E.emer || E.autoExt || E.leak ? 'Free fall' : 'Not locked';
}
function gearLamps(el) { const L = el.children, b = E.bus; [E.gn, E.gl, E.gr].forEach((g, i) => { L[i].className = b && g > 0.995 ? (E.sw.nav ? 'dim' : 'on') : ''; }); L[3].className = E.unsafe ? 'on' : ''; }

/* ---------- Diagramme ---------- */
let TH = null;
function theme() { if (!TH) { const c = getComputedStyle(document.documentElement), g = k => c.getPropertyValue(k).trim(); TH = { text: g('--ar-text'), muted: g('--ar-muted'), border: g('--ar-border'), prim: g('--ar-primary'), bad: g('--ar-bad') }; } return TH; }
(function () { const mq = matchMedia('(prefers-color-scheme:dark)'), f = () => { TH = null; dirty = true; }; if (mq.addEventListener) mq.addEventListener('change', f); else if (mq.addListener) mq.addListener(f); })();
let pvKey = '', pvPts = null, pvMax = 10;
function drawPV(cv) {
  const x = cv.getContext('2d'), W = cv.width, H = cv.height, t = theme(), k = W / 320, L = 40 * k, R = 10 * k, Tp = 12 * k, B = 26 * k;
  const q = E.running ? clamp(0.3 + E.ind * 0.8, 0, 1) : 0, key = Math.round(E.map * 40) + '/' + Math.round(q * 20);
  if (key !== pvKey) { pvKey = key; pvPts = []; let m = 0; for (let p = 0; p <= 720; p += 3) { const pr = cylPressure(p, E.map, q); pvPts.push([volPh(p), pr, p]); if (pr > m) m = pr; } pvMax = [6, 10, 15, 20, 30, 40, 50, 60, 80].find(v => v >= m * 1.05) || 80; }
  const V0 = 0, V1 = (EN.Vc + EN.Vd) * 1.04, X = v => L + (v - V0) / (V1 - V0) * (W - L - R), Y = p => H - B - p / pvMax * (H - B - Tp);
  x.clearRect(0, 0, W, H); x.lineWidth = 1 * k; x.strokeStyle = t.border; x.fillStyle = t.muted; x.font = (10.5 * k) + 'px Inter, system-ui, sans-serif'; x.textAlign = 'right'; x.textBaseline = 'middle';
  for (let i = 0; i <= 4; i++) { const p = pvMax * i / 4, y = Y(p); x.beginPath(); x.moveTo(L, y); x.lineTo(W - R, y); x.stroke(); x.fillText(String(Math.round(p)), L - 5 * k, y); }
  x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillText('TDC', X(EN.Vc), H - 8 * k); x.fillText('BDC', X(EN.Vc + EN.Vd), H - 8 * k); x.fillText('volume', X((EN.Vc + EN.Vd) / 2 + EN.Vc / 2), H - 8 * k);
  x.save(); x.translate(11 * k, (H - B) / 2 + Tp / 2); x.rotate(-PI / 2); x.fillText('pressure, bar', 0, 0); x.restore();
  x.setLineDash([3 * k, 3 * k]); [EN.Vc, EN.Vc + EN.Vd].forEach(v => { x.beginPath(); x.moveTo(X(v), Tp); x.lineTo(X(v), H - B); x.stroke(); }); x.setLineDash([]);
  x.lineWidth = 2.2 * k; x.lineJoin = 'round';
  for (let s = 0; s < 4; s++) { x.strokeStyle = STROKE_COL[s]; x.beginPath(); pvPts.forEach((p, i) => { if (p[2] < s * 180 || p[2] > (s + 1) * 180) return; const px = X(p[0]), py = Y(p[1]); if (p[2] === s * 180) x.moveTo(px, py); else x.lineTo(px, py); }); x.stroke(); }
  const ph = phaseOf(S.cyl, E.th), pr = cylPressure(ph, E.map, q), cx = X(volPh(ph)), cy = Y(pr);
  x.fillStyle = STROKE_COL[strokeOf(ph)]; x.beginPath(); x.arc(cx, cy, 5.5 * k, 0, TAU); x.fill(); x.lineWidth = 2 * k; x.strokeStyle = t.text; x.stroke();
  x.fillStyle = t.text; x.textAlign = 'right'; x.font = '600 ' + (11.5 * k) + 'px Inter, system-ui, sans-serif'; x.fillText(STROKES[strokeOf(ph)] + ' · ' + pr.toFixed(1) + ' bar', W - R - 2 * k, Tp + 12 * k);
}
function drawVT(cv) {
  const x = cv.getContext('2d'), W = cv.width, H = cv.height, t = theme(), k = W / 320, cx = W / 2, cy = H / 2 + 4 * k, r = Math.min(W, H) * 0.34;
  const A = d => (d - 90) * D2R, ph = phaseOf(S.cyl, E.th);                                       // 0° = OT oben, im Uhrzeigersinn
  x.clearRect(0, 0, W, H); x.lineCap = 'butt';
  x.strokeStyle = t.border; x.lineWidth = 1 * k; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.stroke(); x.beginPath(); x.moveTo(cx, cy - r - 10 * k); x.lineTo(cx, cy + r + 10 * k); x.stroke();
  x.fillStyle = t.muted; x.font = (10.5 * k) + 'px Inter, system-ui, sans-serif'; x.textAlign = 'center'; x.fillText('TDC', cx, cy - r - 24 * k); x.fillText('BDC', cx, cy + r + 30 * k);
  const li = valveLift('in', ph) > 0, le = valveLift('ex', ph) > 0;
  const arc = (rr, a0, a1, col, on) => { x.strokeStyle = col; x.globalAlpha = on ? 1 : 0.45; x.lineWidth = (on ? 9 : 6) * k; x.beginPath(); x.arc(cx, cy, rr, A(a0), A(a1)); x.stroke(); x.globalAlpha = 1; };
  arc(r + 9 * k, EN.ivo - 360, EN.ivc - 360, '#56c2f0', li); arc(r - 9 * k, EN.evo, EN.evc, '#b0744c', le);
  /* Zündfunke 25° vor OT */
  const ia = A(EN.ign - 720); x.strokeStyle = '#ffb224'; x.lineWidth = 3 * k; x.beginPath(); x.moveTo(cx + Math.cos(ia) * (r - 20 * k), cy + Math.sin(ia) * (r - 20 * k)); x.lineTo(cx + Math.cos(ia) * (r + 20 * k), cy + Math.sin(ia) * (r + 20 * k)); x.stroke();
  x.fillStyle = t.muted; x.textAlign = 'left'; x.fillText('inlet', cx + r + 22 * k, cy + 4 * k); x.textAlign = 'right'; x.fillText('exhaust', cx - r - 22 * k, cy + 4 * k); x.fillText('spark', cx - 26 * k, cy - r - 8 * k);
  /* Zeiger: Kurbelwinkel */
  const pa = A(ph % 360); x.strokeStyle = STROKE_COL[strokeOf(ph)]; x.lineWidth = 3.5 * k; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(pa) * (r - 2 * k), cy + Math.sin(pa) * (r - 2 * k)); x.stroke();
  x.fillStyle = t.text; x.beginPath(); x.arc(cx, cy, 4 * k, 0, TAU); x.fill();
  x.textAlign = 'center'; x.font = '600 ' + (11.5 * k) + 'px Inter, system-ui, sans-serif'; x.fillText(STROKES[strokeOf(ph)], cx, H - 8 * k);
}
function drawMix(cv) {
  const x = cv.getContext('2d'), W = cv.width, H = cv.height, t = theme(), k = W / 320, L = 12 * k, R = 12 * k, Tp = 22 * k, B = 30 * k, F0 = 1.6, F1 = 0.62;
  const X = f => L + (F0 - f) / (F0 - F1) * (W - L - R), Y = v => H - B - v * (H - B - Tp);
  x.clearRect(0, 0, W, H); x.font = (10.5 * k) + 'px Inter, system-ui, sans-serif'; x.textBaseline = 'alphabetic';
  const curve = (fn, col) => { x.strokeStyle = col; x.lineWidth = 2.2 * k; x.beginPath(); for (let f = F0; f >= F1 - 1e-6; f -= 0.02) { const px = X(f), py = Y(fn(f)); if (f === F0) x.moveTo(px, py); else x.lineTo(px, py); } x.stroke(); };
  [[1.17, 'best power'], [1.0, 'peak EGT'], [0.93, 'best economy']].forEach((m, i) => { x.strokeStyle = t.border; x.lineWidth = 1 * k; x.setLineDash([3 * k, 3 * k]); x.beginPath(); x.moveTo(X(m[0]), Tp); x.lineTo(X(m[0]), H - B); x.stroke(); x.setLineDash([]); x.fillStyle = t.muted; x.textAlign = i === 0 ? 'right' : i === 2 ? 'left' : 'center'; x.fillText(m[1], X(m[0]) + (i === 0 ? -3 : i === 2 ? 3 : 0) * k, (i === 1 ? 11 : 20) * k); });
  curve(f => (tab(PFT, f) - 0.2) / 0.85, '#3aa0f0'); curve(f => (tab(EGTT, f) - 0.72) / 0.3, '#e5532d'); curve(f => (tab(CHTT, f) - 0.6) / 0.48, '#f5a623');
  x.fillStyle = t.muted; x.textAlign = 'left'; x.fillText('rich', L, H - 9 * k); x.textAlign = 'right'; x.fillText('lean', W - R, H - 9 * k);
  x.textAlign = 'center'; [['power', '#3aa0f0', 0.3], ['EGT', '#e5532d', 0.5], ['CHT', '#f5a623', 0.7]].forEach(q => { x.fillStyle = q[1]; x.fillText(q[0], L + q[2] * (W - L - R), H - 9 * k); });
  if (E.running && E.phi > F1 && E.phi < F0) { const px = X(E.phi); x.strokeStyle = t.text; x.lineWidth = 2 * k; x.beginPath(); x.moveTo(px, Tp); x.lineTo(px, H - B); x.stroke(); x.fillStyle = t.text; x.beginPath(); x.arc(px, Y((tab(EGTT, E.phi) - 0.72) / 0.3), 5 * k, 0, TAU); x.fill(); }
}
/* Blattschnitt mit Geschwindigkeitsdreieck: Drehung waagrecht, Fahrt senkrecht, dazwischen der Anstellwinkel */
function drawBlade(cv) {
  const x = cv.getContext('2d'), W = cv.width, H = cv.height, t = theme(), k = W / 320, w = E.rpm * TAU / 60 * PR.r, v = E.v * KT + E.vi, ox = 74 * k, oy = H - 40 * k;
  x.clearRect(0, 0, W, H); const sc = 176 * k / 215, X = ox + w * sc, Y = oy - v * sc, phi = Math.atan2(v, Math.max(w, 1)), be = E.beta * D2R;
  const arrow = (x0, y0, x1, y1, c) => { const a = Math.atan2(y1 - y0, x1 - x0); if (Math.hypot(x1 - x0, y1 - y0) < 4 * k) return; x.strokeStyle = x.fillStyle = c; x.lineWidth = 2.2 * k; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1 - Math.cos(a) * 6 * k, y1 - Math.sin(a) * 6 * k); x.stroke(); x.beginPath(); x.moveTo(x1, y1); x.lineTo(x1 - Math.cos(a - 0.4) * 9 * k, y1 - Math.sin(a - 0.4) * 9 * k); x.lineTo(x1 - Math.cos(a + 0.4) * 9 * k, y1 - Math.sin(a + 0.4) * 9 * k); x.fill(); };
  x.strokeStyle = t.border; x.lineWidth = 1 * k; x.setLineDash([4 * k, 4 * k]); x.beginPath(); x.moveTo(8 * k, oy); x.lineTo(W - 6 * k, oy); x.stroke();
  x.beginPath(); x.moveTo(ox, oy); x.lineTo(ox + Math.cos(be) * 225 * k, oy - Math.sin(be) * 225 * k); x.stroke(); x.setLineDash([]);
  /* Profil mit der Sehne unter dem Blattwinkel: Nase in Drehrichtung */
  x.save(); x.translate(ox, oy); x.rotate(-be); x.fillStyle = '#8a97a6'; x.beginPath(); x.moveTo(-58 * k, 0); x.bezierCurveTo(-20 * k, -13 * k, 24 * k, -15 * k, 30 * k, -3 * k); x.bezierCurveTo(32 * k, 4 * k, 0, 3 * k, -58 * k, 0); x.fill(); x.restore();
  arrow(ox, oy, X, oy, '#3aa0f0'); arrow(X, oy, X, Y, '#35b36a'); arrow(ox, oy, X, Y, '#f5a623');
  const r = 118 * k; x.lineWidth = 2 * k; x.strokeStyle = '#e5532d'; x.beginPath(); x.arc(ox, oy, r, -Math.max(phi, be), -Math.min(phi, be)); x.stroke();
  x.font = (11 * k) + 'px Inter, system-ui, sans-serif'; x.textAlign = 'center'; x.fillStyle = '#3aa0f0'; x.fillText('rotation, ' + Math.round(E.rpm / 10) * 10 + ' RPM', ox + 88 * k, oy + 18 * k); x.fillStyle = '#35b36a'; x.textAlign = 'right'; x.fillText('forward speed, ' + Math.round(E.v) + ' kt', W - 8 * k, oy + 32 * k);
  x.textAlign = 'left'; x.font = '600 ' + (12.5 * k) + 'px Inter, system-ui, sans-serif'; x.fillStyle = t.text; x.fillText('Blade angle ' + E.beta.toFixed(1) + '°', 12 * k, 22 * k); x.fillStyle = '#e5532d'; x.fillText('Angle of attack ' + (E.beta - phi / D2R).toFixed(1) + '°', 12 * k, 40 * k); x.fillStyle = t.muted; x.fillText(E.v > 30 ? 'Efficiency ' + Math.round(E.eta * 100) + ' %' : 'Efficiency 0 %: no forward speed', 12 * k, 58 * k);
}
let chartT = 0;
function drawCharts(force) {
  const now = performance.now(); if (!force && now - chartT < 50) return; chartT = now;
  const vis = c => c.offsetParent !== null;
  document.querySelectorAll('#pv,.pvc').forEach(c => { if (vis(c)) drawPV(c); }); document.querySelectorAll('#vt,.vtc').forEach(c => { if (vis(c)) drawVT(c); }); document.querySelectorAll('.mxc').forEach(c => { if (vis(c)) drawMix(c); }); document.querySelectorAll('.bldc').forEach(c => { if (vis(c)) drawBlade(c); });
}

/* ---------- Instrumentenbrett im Modell ---------- */
let panelT = 0, panelKey = '';
function drawPanel(force) {
  const now = performance.now(); if (!force && now - panelT < 180) return;
  const key = [Math.round(E.rpm / 5), Math.round(E.oilP), Math.round(E.oilT), Math.round(E.egt / 4), Math.round(E.ff * 5), Math.round(E.suction * 10), Math.round(E.amps), Math.round(E.volts * 2), Math.round(E.fuelL), Math.round(E.fuelR), E.key, E.master, E.alt, E.lowVolts, JSON.stringify(E.sw), E.pump, Math.round(E.mp * 5), Math.round(E.v), Math.round(E.h * 60), E.fly, E.gn > 0.995, E.gl > 0.995, E.gr > 0.995, E.unsafe].join('|');
  if (!force && key === panelKey) return; panelKey = key; panelT = now;
  const x = PANEL.cv.getContext('2d'), W = 1280, H = 512, bus = E.bus, F = (s, w) => { x.font = (w || '600') + ' ' + s + 'px Inter, "Segoe UI", system-ui, sans-serif'; };
  const rr = (a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
  x.fillStyle = '#1c2024'; x.fillRect(0, 0, W, H); x.fillStyle = '#272c32'; rr(110, 54, 520, 350, 22); x.fill(); rr(676, 54, 569, 350, 22); x.fill();
  const face = (cx, cy, r) => { x.fillStyle = '#0b0d0f'; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); x.strokeStyle = '#4a525b'; x.lineWidth = 4; x.stroke(); };
  const ang = f => (135 + 270 * clamp(f, 0, 1)) * D2R;
  const needle = (cx, cy, r, a, col) => { x.strokeStyle = col || '#f4f6f8'; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx - Math.cos(a) * r * 0.15, cy - Math.sin(a) * r * 0.15); x.lineTo(cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78); x.stroke(); x.fillStyle = '#d0d5da'; x.beginPath(); x.arc(cx, cy, 5, 0, TAU); x.fill(); };
  const dial = (cx, cy, r, lab, f, arcs, n) => {
    face(cx, cy, r); (arcs || []).forEach(a => { x.strokeStyle = a[2]; x.lineWidth = r * 0.09; x.lineCap = 'butt'; x.beginPath(); x.arc(cx, cy, r * 0.86, ang(a[0]), ang(a[1])); x.stroke(); });
    x.strokeStyle = '#e9edf1'; x.lineWidth = 2; for (let i = 0; i <= (n || 6); i++) { const a = ang(i / (n || 6)); x.beginPath(); x.moveTo(cx + Math.cos(a) * r * 0.7, cy + Math.sin(a) * r * 0.7); x.lineTo(cx + Math.cos(a) * r * 0.8, cy + Math.sin(a) * r * 0.8); x.stroke(); }
    x.fillStyle = '#c3cad2'; F(Math.max(13, r * 0.21)); x.textAlign = 'center'; x.fillText(lab, cx, cy + r * 0.55);
    if (f != null) needle(cx, cy, r, ang(f));
  };
  const G = '#35c46a', Wt = '#e9edf1', Yl = '#f1c232', Rd = '#e0443a';
  /* sechs Fluginstrumente: Fahrt, Horizont, Höhe, Wendezeiger, Kurskreisel, Variometer */
  dial(215, 150, 64, 'KNOTS', E.v / 200, [[55 / 200, 103 / 200, Wt], [60 / 200, 146 / 200, G], [146 / 200, 183 / 200, Yl], [183 / 200, 186 / 200, Rd]], 8);
  face(365, 150, 64); x.save(); x.beginPath(); x.arc(365, 150, 58, 0, TAU); x.clip(); x.translate(365, 150); x.rotate((1 - clamp(E.suction / 4, 0, 1)) * 0.5); x.fillStyle = '#3d8fd6'; x.fillRect(-80, -80, 160, 80 + (1 - clamp(E.suction / 4, 0, 1)) * 14); x.fillStyle = '#7a5230'; x.fillRect(-80, (1 - clamp(E.suction / 4, 0, 1)) * 14, 160, 80); x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); x.moveTo(-80, (1 - clamp(E.suction / 4, 0, 1)) * 14); x.lineTo(80, (1 - clamp(E.suction / 4, 0, 1)) * 14); x.stroke(); x.restore();
  x.strokeStyle = '#ffb224'; x.lineWidth = 5; x.beginPath(); x.moveTo(330, 150); x.lineTo(352, 150); x.moveTo(378, 150); x.lineTo(400, 150); x.stroke(); x.fillStyle = '#ffb224'; x.beginPath(); x.arc(365, 150, 4, 0, TAU); x.fill();
  dial(515, 150, 64, 'ALT ft', null, null, 10); needle(515, 150, 64, -PI / 2 + E.h * 1.6 * TAU); needle(515, 150, 38, -PI / 2 + (0.14 + E.h * 0.16) * TAU, '#aeb6be');
  face(215, 300, 64); x.strokeStyle = Wt; x.lineWidth = 5; x.beginPath(); x.moveTo(172, 296); x.lineTo(258, 296); x.moveTo(215, 296); x.lineTo(215, 280); x.stroke(); x.fillStyle = '#0b0d0f'; rr(187, 322, 56, 16, 8); x.fill(); x.strokeStyle = '#8b939b'; x.lineWidth = 2; x.stroke(); x.fillStyle = Wt; x.beginPath(); x.arc(215, 330, 6, 0, TAU); x.fill();
  if (!bus) { x.fillStyle = Rd; rr(196, 246, 38, 18, 4); x.fill(); x.fillStyle = '#fff'; F(13, '700'); x.textAlign = 'center'; x.fillText('OFF', 215, 260); }
  face(365, 300, 64); x.fillStyle = Wt; F(17, '700'); x.textAlign = 'center'; [['N', 0], ['E', 1], ['S', 2], ['W', 3]].forEach(q => { const a = (q[1] * 90 - 90) * D2R; x.fillText(q[0], 365 + Math.cos(a) * 44, 306 + Math.sin(a) * 44); }); x.fillStyle = '#ffb224'; x.beginPath(); x.moveTo(365, 244); x.lineTo(358, 258); x.lineTo(372, 258); x.fill(); x.strokeStyle = '#ffb224'; x.lineWidth = 3; x.beginPath(); x.moveTo(365, 280); x.lineTo(365, 322); x.moveTo(350, 300); x.lineTo(380, 300); x.stroke();
  dial(515, 300, 64, 'VSI', null, null, 8); needle(515, 300, 64, PI + (E.h > 0 && E.h < 1 ? (E.fly ? 0.9 : -0.6) : 0));
  /* Motorinstrumente */
  dial(755, 176, 60, 'MAN inHg', (E.mp - 10) / 25, null, 5); x.fillStyle = Wt; F(18, '700'); x.fillText(E.mp.toFixed(1), 755, 228);
  dial(755, 322, 66, 'RPM × 100', E.rpm / 3500, [[500 / 3500, 2700 / 3500, G], [2700 / 3500, 2730 / 3500, Rd]], 7);
  /* Fahrwerk: drei grüne Lampen, rote Lampe, darunter der Hebel (als Körper vor dem Brett) */
  x.fillStyle = '#272c32'; rr(586, 226, 78, 178, 10); x.fill(); const lamp = (a, b, on, c) => { x.fillStyle = on ? c : '#15301f'; x.beginPath(); x.arc(a, b, 11, 0, TAU); x.fill(); x.strokeStyle = '#0b0d0f'; x.lineWidth = 2; x.stroke(); }, gc = E.sw.nav ? '#1f6b3d' : '#3dff8a';
  lamp(625, 246, bus && E.gn > 0.995, gc); lamp(606, 274, bus && E.gl > 0.995, gc); lamp(644, 274, bus && E.gr > 0.995, gc); x.fillStyle = E.unsafe ? '#ff3b30' : '#3a1d1b'; rr(592, 292, 66, 22, 5); x.fill(); x.fillStyle = E.unsafe ? '#fff' : '#8a6a67'; F(10.5, '700'); x.textAlign = 'center'; x.fillText('UNSAFE', 625, 307); x.fillStyle = Wt; F(11, '700'); x.fillText('UP', 648, 340); x.fillText('DN', 648, 398);
  const sm = [['FUEL L', E.fuelL / TANK, [[0.06, 1, G], [0, 0.06, Rd]]], ['FUEL R', E.fuelR / TANK, [[0.06, 1, G], [0, 0.06, Rd]]], ['OIL °C', E.oilT / 130, [[24 / 130, 118 / 130, G], [118 / 130, 1, Rd]]], ['OIL PSI', E.oilP / 115, [[55 / 115, 95 / 115, G], [0, 25 / 115, Rd]]], ['EGT', E.egt / 900, null], ['FLOW', E.ff / 20, [[0, 0.95, G]]], ['SUCTION', E.suction / 6, [[4.8 / 6, 5.1 / 6, G]]], ['AMP', 0.5 + E.amps / 60, null]];
  sm.forEach((q, i) => dial(880 + (i % 4) * 98, 158 + Math.floor(i / 4) * 112, 43, q[0], q[1], q[2], 4));
  /* Warnleuchten */
  [['FUEL', bus && (E.fuelL < 15 || E.fuelR < 15)], ['OIL PRESS', bus && E.oilP < 20], ['VAC', bus && E.suction < 3], ['VOLTS', E.lowVolts]].forEach((q, i) => { x.fillStyle = q[1] ? (i ? Rd : Yl) : '#33383e'; rr(846 + i * 96, 66, 88, 30, 6); x.fill(); x.fillStyle = q[1] ? '#fff' : '#70787f'; F(14, '700'); x.textAlign = 'center'; x.fillText(q[0], 890 + i * 96, 87); });
  /* Schalterleiste und Zündschloss */
  const sws = [['BAT', E.master], ['ALT', E.alt], ['PUMP', E.pump], ['BCN', E.sw.bcn], ['LAND', E.sw.land], ['NAV', E.sw.nav], ['STROBE', E.sw.strobe], ['PITOT', E.sw.pitot], ['AVN', E.sw.avionics]];
  sws.forEach((q, i) => { const sx = 232 + i * 46; x.fillStyle = q[1] ? (i < 2 ? Rd : '#e9edf1') : '#3a4046'; rr(sx, 430, 30, 44, 6); x.fill(); x.fillStyle = '#aeb6be'; F(11.5); x.textAlign = 'center'; x.fillText(q[0], sx + 15, 494); });
  face(165, 452, 34); x.fillStyle = Wt; F(12); x.textAlign = 'center'; const ka = { OFF: -150, R: -120, L: -90, BOTH: -60, START: -30 }[E.key]; needle(165, 452, 40, ka * D2R, '#f4f6f8'); x.fillStyle = '#aeb6be'; x.fillText('MAGNETOS', 165, 505);
  /* Funkgeräte */
  x.fillStyle = '#121416'; rr(760, 420, 470, 76, 10); x.fill(); const av = bus && E.sw.avionics; x.fillStyle = av ? '#49e08a' : '#26302a'; F(22, '700'); x.textAlign = 'left'; x.fillText(av ? 'COM 118.100   NAV 113.90   XPDR 7000' : '', 780, 468);
  PANEL.tex.needsUpdate = true; dirty = true;
}

/* ---------- Bewegte Teile, die dem Zustand folgen ---------- */
let surfKey = '', mechKey = '';
function updateRunVisuals(dt) {
  S.door += clamp((E.doors ? 1 : 0) - S.door, -dt * 1.4, dt * 1.4);
  let ch = false;
  const mk = [E.beta.toFixed(2), E.gov.toFixed(2), E.prop.toFixed(3), E.gn.toFixed(4), E.gl.toFixed(4), E.gr.toFixed(4), E.h.toFixed(4), E.yaw, E.dist.toFixed(2), E.x0, E.rwy].join('|');
  if (mk !== mechKey) {
    mechKey = mk; ch = true; const x = -0.09 * sstep(0, 0.05, E.h);                                // in der Luft federn die Beine aus
    setPitch(E.beta); setGear(E.gn, E.gl, E.gr, { l: x, r: x, n: x }, E.yaw); setActuators(); setFlugEnv(E.h, E.dist, E.x0, E.rwy);
  }
  setGovernor(E.prop, E.gov, E.th * D2R);
  const key = [E.flap.toFixed(2), E.roll, E.pitch, E.yaw, E.trim, S.door.toFixed(3), E.brake, E.thr.toFixed(3), E.mix.toFixed(3), E.prop.toFixed(3), E.sel, E.gsel, E.emer, Math.round(E.fuelL * 4), Math.round(E.fuelR * 4)].join('|');
  if (key === surfKey) return ch; surfKey = key;
  setSurfaces({ flap: E.flap, roll: E.roll, pitch: E.pitch, yaw: E.yaw, trim: E.trim, doors: S.door, brake: E.brake });
  ['thr', 'prop', 'mix'].forEach(k => { knob[k].rotation.z = lerp(0.55, -0.5, E[k]); });
  knob.gear.rotation.z = E.gsel === 'UP' ? -0.45 : 0.45; knob.flap.rotation.z = E.flap / 40 * 0.62; knob.emer.rotation.z = E.emer ? -0.12 : 0.06; torque.rotation.z = E.flap / 40 * 0.7;
  knob.sel.rotation.y = { OFF: PI, LEFT: 0.7, RIGHT: -0.7 }[E.sel];
  throttlePlate.rotation.z = (6 + 76 * E.thr) * D2R;
  setTank(-1, E.fuelL / TANK); setTank(1, E.fuelR / TANK);
  return true;
}
