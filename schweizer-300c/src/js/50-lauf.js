/* Schweizer 300C, Teil 50: Reiter Run. Motor, Kupplung und Rotor bedienen, schweben, Autorotation; Meldungen, Anzeige im Bild, Diagramme. Der Zustand E kommt aus 00-rechnen.js. */
const E = newState(); E.th = 0;
let dirty = true;
const S = { skin: 1, cut: 'off', explode: 0, labels: true, flows: true, gas: true, blur: true, motion: 'real', cyl: 0, hud: false, pause: false, sel: null, lesson: -1, lblIds: [], quiet: null, doors: 'on', door: 0, disc: 95, slow: false };
const STROKE_COL = ['#ffb224', '#9aa3ad', '#56c2f0', '#a08cf5'];
const NOTES = {
  st1: 'Battery on, anti-collision light on. Clutch released, collective down.', st2: 'Boost pump on, mixture rich for a moment: fuel primes the inlet ports. Then mixture back to idle cut-off.', st3: 'Starter: it only has to turn the engine, because the belts are slack.', st4: 'The engine fires. Mixture rich, starter released, alternator on. It idles at about 1400 RPM and the rotor stands still. Next: engage the rotor.',
  nostart: 'Sequence stopped: the engine did not start or the rotor did not engage.', needrun: 'Start the engine first.', needrotor: 'Engage the rotor first.', landfirst: 'Land first.',
  en1: 'Rotor area clear, collective down, engine at 1500 RPM.', en2: 'Clutch switch to ENGAGE: the idler tightens the belts, they grip and pull the rotor along.', en3: 'Both needles have joined: the belts no longer slip.', en4: 'Clutch light out. Throttle up to flying RPM.', en5: '3200 engine RPM, 471 rotor RPM. Ready to lift off.',
  mc1: 'Magneto check: 3000 RPM.', mc2: 'Right magneto only: every cylinder fires on one plug, the RPM falls a little.', mc3: v => 'Right magneto: drop of ' + Math.round(v.r) + ' RPM. Back to BOTH.', mc4: 'Left magneto only.', mc5: v => 'Left magneto: drop of ' + Math.round(v.l) + ' RPM. Back to BOTH. The flight manual gives the limits.',
  sp1: 'Collective down, 3200 RPM: both needles together.', sp2: 'Throttle closed: the engine drops to idle.', sp3: 'The needles split. The rotor is turning faster than the engine could drive it: the freewheel has let go.', sp4: 'Throttle open again: the engine catches up and takes over the drive.',
  sd1: 'Collective down, throttle back. The engine cools down for a moment.', sd2: 'Clutch released: the rotor runs down.', sd3: 'Mixture to idle cut-off.', sd4: 'Engine stopped, magnetos off.', sd5: 'Battery off.',
  ar0: '52 kt, 330 ft: normal flight with power.', ar1: 'Engine failure! Collective down now: the rotor has already lost speed.', ar2: 'Steady autorotation. Air from below drives the rotor.', ar3: 'Flare: nose up. Speed and descent rate fall, the rotor speeds up.', ar4: 'Skids level, collective up: the rotor energy cushions the touchdown.', ar5: 'On the ground. The rotor runs down.',
  hov: 'Collective up: the helicopter is light on the skids and lifts off.', land: 'Collective down slowly. The ground effect cushions the last metre.',
  res1: 'The landing gear rocks, the blades leave their even spacing, the shaking builds up. Act now!', res0: 'Collective down, throttle closed: the rotor slows down and the shaking dies away.', resup: 'Off the ground: the shaking stops at once.',
  tf1: 'No tail rotor thrust: the torque turns the fuselage to the right.', tf0: 'Tail rotor thrust is back.', norpm: 'Rotor RPM too low to fly. Engage the rotor and set 3200 RPM.'
};
function noteText() { const n = E.note; if (!n) return ''; const t = NOTES[n.k]; return typeof t === 'function' ? t(n.v || {}) : (t || ''); }
function endAuto() { S.autoHold = false; if (!E.auto) return; E.auto = null; warm(E, 1, true); Object.assign(E, { h: 0, vh: 0, V: 0, pitch: 0, roll: 0, coll: 0, cy: 0, cx: 0, hover: null }); }
function flyTo2(h) {
  endAuto(); E.seq = null;
  if (h > 0 && (E.nr < 0.9 || !E.locked)) { if (E.running && E.clutch > 0.9) { E.gov = true; E.nset = 1; } if (E.nr < 0.85) { say(E, 'norpm'); return; } }
  E.landing = false; E.gov = true; if (h > 0) E.nset = 1; if (E.reson > 0.05 && h > 0) say(E, 'resup'); else say(E, h > 0 ? 'hov' : 'land'); E.hover = h > 0 || E.h > 0 ? h : null;
}
/* ---------- Befehle für Knöpfe in Lektionen ---------- */
const ACT = {
  preset(a) { runPreset(a); }, explode(a) { explodeCam(+a); setExplode(+a, true); }, motion(a) { S.motion = a; if (a === 'hand') S.pause = false; }, seq(a) { endAuto(); runSeq(E, a); },
  cyc(a, b) { E.cx = +a; E.cy = +b; }, coll(a) { E.hover = null; E.coll = +a; }, ped(a) { E.pedAuto = true; E.ped = +a; }, tailfail(a) { E.pedAuto = a !== '1'; E.ped = a === '1' ? -0.22 : 0; if (a === '1' && E.h < 0.05) flyTo2(1.2); say(E, a === '1' ? 'tf1' : 'tf0'); },
  clutch(a) { E.seq = null; endAuto(); if (a === '1') runSeq(E, 'engage'); else { E.hover = null; E.coll = 0; E.nset = IDLE; E.cl = 0; say(E, 'sd2'); } },
  fly(a) { flyTo2(+a); }, disc(a) { S.disc = +a; byId['rotor-disc'].on = true; applyVis(); },
  auto() { autoStart(E); S.autoHold = false; moveHeli(); S.motion = 'real'; S.pause = false; S.followT = 0; goCam(CAMS_AUTO, true); }, autoslow(a) { S.slow = a === '1'; },
  res(a) { if (a === '1') { endAuto(); E.hover = null; E.coll = 0; if (E.h > 0) E.h = 0; if (E.nr < 0.8) warm(E, 1, true); E.nset = 1; E.landing = false; E.resOn = true; E.reson = 0.06; say(E, 'res1'); } else { E.hover = null; E.coll = 0; E.nset = IDLE; say(E, 'res0'); } },
  solo(id) { const g = byId[id].grp, extra = { frame: [], airframe: [], drive: ['main-gearbox'], air: ['cylinders', 'heads', 'rocker-covers'], gear: ['frame'] }[g] || []; parts.forEach(p => { p.on = p.grp === g || extra.indexOf(p.id) >= 0; p.ghost = false; }); if (id === 'frame') parts.forEach(p => { p.on = p.id === 'frame' || p.id === 'cross-beams'; }); if (id === 'tailboom') parts.forEach(p => { p.on = ['tailboom', 'boom-struts', 'stabilizer', 'fin', 'frame'].indexOf(p.id) >= 0; byId.frame.ghost = true; }); if (g === 'drive') { byId['main-gearbox'].ghost = true; byId['belt-cover'].on = false; } if (g === 'air') { ['intake-pipes', 'muffler', 'air-filter'].forEach(k => { byId[k].on = false; }); byId['fan-shroud'].ghost = true; } applyVis(); },
  view(a) { goView(a); }, tab(a) { Rahmen.show(a); }
};
const CAMS_AUTO = [-13, 4.6, -3.4, 0.6, 1.6, 0.4];
function act(cmd) { const q = cmd.split(':'); if (ACT[q[0]]) ACT[q[0]](q[1], q[2]); dirty = true; syncRun(true); }

/* ---------- Anzeigen im Reiter Run ---------- */
const GAUGES = [
  ['rpm', 'Engine', 'RPM', 0, 3500, [3000, 3200], 3230, v => Math.round(v / 10) * 10], ['nrRpm', 'Rotor', 'RPM', 0, 540, [390, 504], 504, v => Math.round(v)], ['mapHg', 'MAP', 'inHg', 0, 35, null, null, v => v.toFixed(1)],
  ['ft', 'Height', 'ft', 0, 400, null, null, v => Math.round(v)], ['V', 'Speed', 'kt', 0, 100, null, null, v => Math.round(v)], ['ff', 'Fuel', 'gal/h', 0, 20, null, null, v => v.toFixed(1)]
];
const GAUGES2 = [['cht', 'CHT', '°C', 0, 300, [110, 232], 260, v => Math.round(v), 1], ['oilT', 'Oil', '°C', 0, 140, [38, 121], 127, v => Math.round(v), 1], ['oilP', 'Oil', 'psi', 0, 120, [55, 95], 115, v => Math.round(v)], ['volts', 'Bus', 'V', 0, 32, [26, 29.5], null, v => v.toFixed(1)], ['amps', 'Battery', 'A', -30, 30, null, null, v => (v > 0.5 ? '+' : '') + Math.round(v)], ['fuel', 'Fuel', 'l', 0, 184, null, null, v => Math.round(v)]];
const CHIPS = [['starter', 'Starter'], ['magL', 'Left magneto'], ['magR', 'Right magneto'], ['clu', 'Clutch engaged'], ['free', 'Freewheeling'], ['clw', 'CLUTCH LIGHT', 1], ['lown', 'LOW ROTOR RPM', 1], ['oil', 'OIL PRESS', 1]];
const SWS = [['master', 'Battery'], ['alt', 'Alternator'], ['pump', 'Boost pump'], ['bcn', 'Anti-collision light'], ['nav', 'Navigation lights'], ['land', 'Landing light']];
const gEl = {}, cEl = {}, swEl = {};
function buildRun() {
  const mk = (host, list) => list.forEach(g => {
    const d = document.createElement('div'), span = g[4] - g[3]; d.className = 'gz' + (g[8] ? ' hotg' : '');
    d.innerHTML = '<span class="gl">' + g[1] + '<small>' + g[2] + '</small></span><b class="gv">0</b><div class="gb">' + (g[5] ? '<s style="left:' + ((g[5][0] - g[3]) / span * 100) + '%;width:' + ((g[5][1] - g[5][0]) / span * 100) + '%"></s>' : '') + '<i></i>' + (g[6] ? '<u style="left:' + ((g[6] - g[3]) / span * 100) + '%"></u>' : '') + '</div>';
    host.appendChild(d); gEl[g[0]] = { d: d, v: d.querySelector('.gv'), i: d.querySelector('i'), g: g };
  });
  mk($('gauges'), GAUGES); mk($('gauges2'), GAUGES2);
  CHIPS.forEach(c => { const s = document.createElement('span'); s.textContent = c[1]; if (c[2]) s.dataset.w = 1; $('chips').appendChild(s); cEl[c[0]] = s; });
  SWS.forEach(w => { const l = document.createElement('label'); l.className = 'opt'; l.innerHTML = '<span><b>' + w[1] + '</b></span><input type="checkbox" class="ar-sw">'; const i = l.querySelector('input'); i.addEventListener('change', () => { E.seq = null; if (w[0] in E.sw) E.sw[w[0]] = i.checked; else E[w[0]] = i.checked; dirty = true; }); $('sws').appendChild(l); swEl[w[0]] = i; });
  const seg = (id, key, fn) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; fn(b.dataset[key]); dirty = true; syncRun(true); });
  seg('keySeg', 'k', v => { E.seq = null; E.key = v; }); seg('cluSeg', 'c', v => { if (v === '1') { if (E.running) { if (E.nset > 0.5 && !E.locked) E.nset = IDLE; E.cl = 1; } else say(E, 'needrun'); } else act('clutch:0'); });
  seg('rpmSeg', 'n', v => { E.seq = null; endAuto(); if (!E.running) { say(E, 'needrun'); return; } E.gov = true; E.nset = +v / H3.rpmE; }); seg('flySeg', 'h', v => { if (v === 'auto') { S.hud = 'auto'; act('auto'); } else { S.hud = S.hud || 'hover'; flyTo2(+v); } });
  seg('motSeg', 'm', v => { S.motion = v; S.pause = false; }); seg('cylSeg', 'c', v => { S.cyl = +v; });
  const rng = (id, fn) => $(id).addEventListener('input', e => { fn(+e.target.value); dirty = true; syncRun(true); });
  rng('thr', v => { E.seq = null; E.gov = false; E.thr = v / 100; }); rng('coll', v => { endAuto(); E.hover = null; E.landing = false; E.coll = v / 100; }); rng('crank', v => { if (S.motion === 'hand') { S.dth = v - E.th; } });
  rng('cycx', v => { E.cx = v / 100; }); rng('cycy', v => { E.cy = v / 100; }); rng('ped', v => { E.pedAuto = true; E.ped = v / 100; }); rng('dspd', v => { S.disc = v; });
  $('discBtn').addEventListener('change', e => { byId['rotor-disc'].on = e.target.checked; applyVis(); }); $('airBtn').addEventListener('change', e => { byId.airflow.on = e.target.checked; applyVis(); });
  $('ctr').addEventListener('click', () => { E.cx = E.cy = E.ped = 0; E.pedAuto = true; dirty = true; syncRun(true); });
  $('startBtn').addEventListener('click', () => { endAuto(); if (E.running || E.starter) runSeq(E, 'stop'); else runSeq(E, 'start'); dirty = true; syncRun(true); });
  $('engBtn').addEventListener('click', () => { endAuto(); runSeq(E, 'engage'); dirty = true; syncRun(true); });
  $('hud').innerHTML = '<h4><b id="hudRpm"></b><span id="hudCr"></span></h4><div id="hudCyl">' + [1, 2, 3, 4].map(n => '<div class="cyl"><b>' + n + '</b><i><u></u></i><em></em></div>').join('') + '</div><dl id="hudV"></dl><canvas id="hudT" width="440" height="330"></canvas><p id="hudSt"></p>';
}
const pct = (el, f) => { el.style.width = clamp(f, 0, 1) * 100 + '%'; };
const setSeg = (id, key, val) => $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset[key] === String(val) ? 'true' : 'false'));
const setRange = (id, v) => { const el = $(id); if (document.activeElement !== el && +el.value !== v) el.value = v; };
let runT = 0, lastNote = -1;
function syncRun(force) {
  const now = performance.now(); if (!force && now - runT < 100) return; runT = now;
  const magL = E.key === 'L' || E.key === 'BOTH' || E.key === 'START', magR = E.key === 'R' || E.key === 'BOTH' || E.key === 'START', X = { mapHg: E.map * 29.53, ft: E.h * 3.281, fuel: E.fuelM + E.fuelA }, free = E.nr > E.ne + 0.02 && E.nr > 0.1;
  for (const k in gEl) {
    const q = gEl[k], g = q.g, v = k in X ? X[k] : E[k]; q.v.textContent = g[7](v);
    if (k === 'amps') { const f = clamp(v / 30, -1, 1); q.i.style.left = (f < 0 ? 50 + f * 50 : 50) + '%'; q.i.style.width = Math.abs(f) * 50 + '%'; q.i.style.background = f < 0 ? 'var(--ar-bad)' : 'var(--ar-good)'; } else pct(q.i, (v - g[3]) / (g[4] - g[3]));
    q.d.classList.toggle('warn', (g[6] != null && v > g[6]) || (k === 'nrRpm' && E.h > 0.1 && v < 390));
  }
  const on = { starter: E.starter, magL: magL, magR: magR, clu: E.clutch > 0.97, free: free, clw: E.bus && E.clutch < 0.97, lown: E.nr > 0.1 && E.nrRpm < 390 && E.clutch > 0.97, oil: E.bus && E.oilP < 25 };
  CHIPS.forEach(c => { cEl[c[0]].className = on[c[0]] ? (c[2] ? 'on w' : 'on') : ''; });
  const ph = $('phase'); ph.textContent = E.starter ? 'Cranking' : E.auto ? 'Autorotation' : E.h > 0.05 ? 'Flying' : E.running ? 'Running' : 'Off'; ph.className = 'pill' + (E.starter ? ' start' : E.running ? ' run' : '');
  $('startBtn').textContent = (E.running || E.starter) ? 'Shut down' : 'Start engine'; $('engBtn').disabled = !E.running || E.cl > 0.5;
  if (E.noteN !== lastNote) { lastNote = E.noteN; const t = noteText(); document.querySelectorAll('#runNote,[data-note]').forEach(n => { n.textContent = t; }); }
  setSeg('keySeg', 'k', E.key === 'START' ? 'BOTH' : E.key); setSeg('cluSeg', 'c', E.cl > 0.5 ? 1 : 0); setSeg('motSeg', 'm', S.motion); setSeg('cylSeg', 'c', S.cyl); setSeg('rpmSeg', 'n', E.gov && E.running && !E.auto ? Math.round(E.nset * H3.rpmE) : -1); setSeg('flySeg', 'h', E.auto ? 'auto' : E.hover != null ? E.hover : E.h < 0.02 ? 0 : -1);
  setRange('thr', Math.round(E.thr * 100)); setRange('coll', Math.round(E.coll * 100)); setRange('cycx', Math.round(E.cx * 100)); setRange('cycy', Math.round(E.cy * 100)); setRange('ped', Math.round(E.ped * 100)); setRange('dspd', S.disc);
  $('thrOut').textContent = Math.round(E.thr * 100) + ' %' + (E.gov && E.running ? ', RPM held' : ''); $('collOut').textContent = Math.round(E.coll * 100) + ' %'; $('dspdOut').textContent = S.disc + ' kt';
  const dir = (v, a, b) => Math.abs(v) < 0.02 ? 'neutral' : Math.round(Math.abs(v) * 100) + ' % ' + (v > 0 ? a : b); $('cycxOut').textContent = dir(E.cx, 'right', 'left'); $('cycyOut').textContent = dir(E.cy, 'forward', 'back'); $('pedOut').textContent = dir(E.ped, 'left', 'right');
  $('discBtn').checked = byId['rotor-disc'].on; $('airBtn').checked = byId.airflow.on;
  SWS.forEach(w => { swEl[w[0]].checked = w[0] in E.sw ? E.sw[w[0]] : E[w[0]]; });
  const cr = $('crank'); cr.disabled = S.motion !== 'hand'; if (document.activeElement !== cr) cr.value = Math.round(E.th); $('crankOut').textContent = Math.round(E.th) + '°';
  const phs = phaseOf(S.cyl, E.th), li = valveLift('in', phs) > 0, le = valveLift('ex', phs) > 0; $('strokeTxt').innerHTML = 'Cylinder ' + (S.cyl + 1) + ': <b>' + STROKES[strokeOf(phs)] + '</b>. Inlet valve ' + (li ? 'open' : 'closed') + ', exhaust valve ' + (le ? 'open' : 'closed') + '.';
  /* Anzeige im Bild */
  const hud = $('hud'); hud.hidden = !S.hud; if (!S.hud) return;
  const cyl = S.hud === 'cyl', V2 = [], w = [];
  $('hudRpm').textContent = cyl ? Math.round(E.rpm / 10) * 10 + ' RPM' : S.hud === 'disc' ? 'Airspeed ' + S.disc + ' kt' : S.hud === 'blade' ? 'One blade' : 'Rotor ' + Math.round(E.nrRpm) + ' RPM';
  $('hudCr').textContent = cyl ? 'crank ' + Math.round(E.th % 360) + '°' : S.hud === 'disc' || S.hud === 'blade' ? '' : 'Engine ' + Math.round(E.rpm / 10) * 10;
  $('hudCyl').hidden = !cyl; $('hudT').hidden = !(S.hud === true);
  if (cyl) $('hudCyl').querySelectorAll('.cyl').forEach((r, c) => { const p = phaseOf(c, E.th), s = strokeOf(p); r.style.setProperty('--c', STROKE_COL[s]); r.querySelector('u').style.width = (p % 180) / 1.8 + '%'; r.querySelector('em').textContent = STROKES[s]; });
  if (S.hud === 'hover') V2.push(['Height', E.h.toFixed(1) + ' m'], ['Collective', Math.round(E.coll * 100) + ' %'], ['MAP', X.mapHg.toFixed(1) + ' inHg']);
  if (S.hud === 'auto') V2.push(['Height', Math.round(X.ft) + ' ft'], ['Speed', Math.round(E.V) + ' kt'], ['Descent', Math.round(-E.vh * 196.85 / 50) * 50 + ' ft/min'], ['Collective', Math.round(E.coll * 100) + ' %']);
  if (S.hud === 'disc') { const t = H3.tipSpeed / KT; V2.push(['Right tip, advancing', Math.round(t + S.disc) + ' kt'], ['Left tip, retreating', Math.round(t - S.disc) + ' kt'], ['Reverse flow', S.disc ? 'up to ' + Math.round(S.disc / t * 100) + ' % of radius' : 'none']); }
  if (S.hud === 'blade') { const al = ROT.psi, d = mod(Math.round(al / D2R), 360), pos = d < 45 || d >= 315 ? 'over the nose' : d < 135 ? 'left side' : d < 225 ? 'over the tail' : 'right side'; V2.push(['Position', pos], ['Pitch angle', ((ROT.col + cyclicPitchAt(al, ROT.a, ROT.b)) / D2R).toFixed(1) + '°'], ['Flapping', (flapAt(al, ROT.cone, ROT.a, ROT.b) / D2R).toFixed(1) + '°']); }
  $('hudV').innerHTML = V2.map(q => '<div><dt>' + q[0] + '</dt><dd>' + q[1] + '</dd></div>').join('');
  if (S.hud === true) drawTach($('hudT'), true);
  if (E.starter) w.push('Starter cranking'); if (cyl); else if (E.bus && E.running && E.clutch < 0.03) w.push('Clutch released'); else if (E.running && E.clutch < 0.97) w.push('Clutch engaging'); if (free && !E.auto && E.running) w.push('Freewheeling: needles split'); if (E.reson > 0.05) w.push('Ground resonance'); if (S.hud === 'auto' && E.auto) w.push(['Powered flight', 'Engine failure', 'Glide', 'Flare', 'Cushion', 'Landed'][E.auto.ph]); if (!E.pedAuto) w.push('No tail rotor thrust'); if (S.pause) w.push('Paused');
  $('hudSt').textContent = w.join(' · ');
}

/* ---------- Diagramme ---------- */
let TH = null;
function theme() { if (!TH) { const c = getComputedStyle(document.documentElement), g = k => c.getPropertyValue(k).trim(); TH = { text: g('--ar-text'), muted: g('--ar-muted'), border: g('--ar-border'), prim: g('--ar-primary'), bad: g('--ar-bad') }; } return TH; }
(function () { const mq = matchMedia('(prefers-color-scheme:dark)'), f = () => { TH = null; dirty = true; }; if (mq.addEventListener) mq.addEventListener('change', f); })();
function drawTach(cv, small) {
  const x = cv.getContext('2d'), W = cv.width, H = cv.height, k = W / 640; x.clearRect(0, 0, W, H); const r = small ? H * 0.46 : H * 0.43; dualTach(x, W / 2, small ? H / 2 : H * 0.46, r, true); if (small) return;
  x.fillStyle = theme().muted; x.font = 24 * k + 'px Inter, system-ui, sans-serif'; x.textAlign = 'center'; x.fillText('E  engine ' + Math.round(E.rpm / 10) * 10 + ' RPM     R  rotor ' + Math.round(E.nrRpm) + ' RPM', W / 2, H - 22 * k);
}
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
/* Höhen-Fahrt-Diagramm: typische Form, keine Werte des 300C */
function drawHV(cv) {
  const x = cv.getContext('2d'), W = cv.width, H = cv.height, t = theme(), k = W / 320, L = 40 * k, R = 12 * k, Tp = 14 * k, B = 34 * k, X = v => L + v / 100 * (W - L - R), Y = h => H - B - h / 500 * (H - B - Tp);
  x.clearRect(0, 0, W, H); x.font = 10.5 * k + 'px Inter, system-ui, sans-serif'; x.lineWidth = k; x.strokeStyle = t.border; x.fillStyle = t.muted; x.textBaseline = 'middle';
  x.textAlign = 'right'; for (let h = 0; h <= 500; h += 100) { x.beginPath(); x.moveTo(L, Y(h)); x.lineTo(W - R, Y(h)); x.stroke(); x.fillText(h, L - 5 * k, Y(h)); } x.textAlign = 'center'; for (let v = 0; v <= 100; v += 20) x.fillText(v, X(v), H - B + 11 * k);
  x.fillText('airspeed, kt', X(50), H - 8 * k); x.save(); x.translate(9 * k, Y(250)); x.rotate(-PI / 2); x.fillText('height, ft', 0, 0); x.restore();
  const area = f => { x.save(); x.beginPath(); f(); x.closePath(); x.globalAlpha = 0.18; x.fillStyle = t.bad; x.fill(); x.globalAlpha = 1; x.clip(); x.strokeStyle = t.bad; x.lineWidth = 1.1 * k; for (let i = -H; i < W; i += 8 * k) { x.beginPath(); x.moveTo(i, H); x.lineTo(i + H, 0); x.stroke(); } x.restore(); x.beginPath(); f(); x.closePath(); x.strokeStyle = t.bad; x.lineWidth = 1.8 * k; x.stroke(); };
  area(() => { x.moveTo(X(0), Y(450)); x.bezierCurveTo(X(22), Y(330), X(44), Y(190), X(43), Y(95)); x.bezierCurveTo(X(42), Y(45), X(20), Y(14), X(0), Y(9)); }); area(() => { x.moveTo(X(100), Y(0)); x.lineTo(X(100), Y(38)); x.bezierCurveTo(X(80), Y(30), X(62), Y(18), X(56), Y(0)); });
  x.fillStyle = t.text; x.font = '600 ' + 11 * k + 'px Inter, system-ui, sans-serif'; x.fillText('avoid', X(17), Y(165)); x.strokeStyle = t.prim; x.lineWidth = 2.2 * k; x.setLineDash([5 * k, 4 * k]); x.beginPath(); x.moveTo(X(0), Y(5)); x.bezierCurveTo(X(40), Y(14), X(50), Y(20), X(55), Y(110)); x.bezierCurveTo(X(58), Y(200), X(60), Y(320), X(61), Y(480)); x.stroke(); x.setLineDash([]); x.fillStyle = t.prim; x.textAlign = 'left'; x.fillText('normal take-off', X(64), Y(330));
  const px = X(clamp(E.V, 0, 100)), py = Y(clamp(E.h * 3.281, 0, 500)); x.fillStyle = '#ffb224'; x.strokeStyle = t.text; x.lineWidth = 2 * k; x.beginPath(); x.arc(px, py, 5.5 * k, 0, TAU); x.fill(); x.stroke();
}
let chartT = 0;
function drawCharts(force) {
  const now = performance.now(); if (!force && now - chartT < 60) return; chartT = now; const each = (q, f) => document.querySelectorAll(q).forEach(c => { if (c.offsetParent !== null) f(c); });
  each('#pv,.pvc', drawPV); each('.tachc', c => drawTach(c, false)); each('.hvc', drawHV);
}

/* ---------- Bewegte Teile an den Zustand angleichen ---------- */
let surfKey = '';
const _q = new T.Vector3(), _p0 = new T.Vector3();
/* Lage des Helikopters: Autorotation entlang der Piste, sonst auf dem Abstellplatz */
function poseHeli() {
  _p0.copy(root.position);
  let x = 0, y = E.h, z = 0, yaw = E.psi, pi2 = E.pitch * D2R, ro = E.roll * D2R;
  if (E.auto) { x = 45; z = 208 - (E.auto.s || 0); yaw = PI / 2; } else { x = E.px; z = E.pz; }
  if (E.reson > 0) { const f = E.t * 13; ro += E.reson * 0.055 * Math.sin(f); pi2 += E.reson * 0.03 * Math.sin(f + 1.3); y += E.reson * 0.03 * Math.abs(Math.sin(f)); }
  root.rotation.set(ro, yaw, pi2); _q.set(0, 1.4, 0); const c = _q.clone().applyEuler(root.rotation); root.position.set(x + _q.x - c.x, y + _q.y - c.y, z + _q.z - c.z);
  root.updateMatrixWorld(true);
  shadowBody.position.x = shadowDisc.position.x = root.position.x; shadowBody.position.z = shadowDisc.position.z = root.position.z; shadowBody.rotation.z = yaw;
  const fade = 1 / (1 + E.h * 0.12); shadowBody.material.opacity = shadowBody.userData.op * fade; shadowDisc.material.opacity = shadowDisc.userData.op * fade * sstep(0.2, 0.7, E.nr);
  return _q.copy(root.position).sub(_p0);
}
let droopK = 1;
function updateRunVisuals(dt, rot) {
  S.door += clamp((S.doors === 'open' ? 1 : 0) - S.door, -dt * 1.6, dt * 1.6);
  ROT.psi = mod(ROT.psi + rot, TAU); const n = E.nr, up = Math.min(1.3, E.tw);
  ROT.a += (E.cy * 0.10 * Math.min(1, n * 1.4) - ROT.a) * Math.min(1, dt * 5); ROT.b += (E.cx * 0.10 * Math.min(1, n * 1.4) - ROT.b) * Math.min(1, dt * 5);
  ROT.cone += ((n > 0.05 ? 0.052 * up : 0) - ROT.cone) * Math.min(1, dt * 4); ROT.col += ((1 + 12 * E.coll) * D2R - ROT.col) * Math.min(1, dt * 6); droopK = 1 - sstep(0.05, 0.75, n);
  setRotor(ROT.psi, ROT.a, ROT.b, ROT.cone, ROT.col, droopK, E.reson * 0.10, 0.03 * n); setTail(mod(ROT.psi * TAILUP * BEVEL, TAU * 1000), (4 + 16 * clamp(E.tailT + 0.05, -0.2, 1.1)) * D2R);
  setBelts(E.clutch); setTanks(E.fuelM, E.fuelA); setDisc(S.disc); coneDisc(ROT.cone);
  const bl = S.blur && S.motion === 'real' && !S.pause ? sstep(0.3, 0.85, n) : 0; blurM.material.opacity = bl * 0.34; tblurM.material.opacity = bl * 0.3; blurM.visible = tblurM.visible = bl > 0.01; [blurG, discG].forEach(g => { g.rotation.set(ROT.b, 0, -ROT.a); });
  const key = [E.cx, E.cy, E.coll, E.ped, E.thr, S.door].map(v => v.toFixed(3)).join(); if (key !== surfKey) { surfKey = key; setControls(E.cx, E.cy, E.coll, E.ped, E.thr); throttlePlate.rotation.z = (6 + 76 * E.thr) * D2R; setDoors(S.door); return true; }
  return rot !== 0 || (E.nr > 0.01 && !S.pause) || E.reson > 0 || E.h > 0;
}
