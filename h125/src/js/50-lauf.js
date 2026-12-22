/* H125, Teil 50: Reiter Run. Zustand E aus dem Rechenkern, Befehle der Lektionsknöpfe, Anzeigen, Anzeige im Bild, Instrumentenbrett, Leistungskurve. */
function stateInit() { E.pedShow = 0; }
const E = newState(); stateInit();
let dirty = true;
const S = { skin: 1, cowl: 'on', cut: 'off', exR: 0, exE: 0, labels: true, flows: true, blur: true, motion: 'real', hud: false, pause: false, sel: null, lesson: -1, lblIds: [], show3: null, psi: 20 };
const NOTES = {
  s1: 'Battery on, anti-collision light on. The warning panel lights up; oil pressure and hydraulic pressure are still zero. Rotor brake released.',
  s2: 'Engine switch to IDLE. The FADEC engages the starter: N1 rises, the rotor still stands.',
  s3: 'Light-up at about 15 % N1: fuel burns, T4 rises. The free turbine begins to turn the rotor.',
  s4: 'About 50 % N1: the starter cuts out, the engine accelerates on its own.',
  s5: 'Idle at about 67 % N1. Oil pressure in the green, generator on, hydraulic pressure builds up as the rotor speeds up.',
  s6: 'Engine switch to FLIGHT: the FADEC adds fuel and brings the rotor to about 390 rpm.',
  s7: 'Start complete. The rotor speed stays constant from now on; the collective sets the power.',
  running: 'The engine is already running at flight rpm. Shut it down first.', isoff: 'The engine is not running.',
  x1: 'Collective fully down, controls centred.', x2: 'Engine switch to IDLE: the engine cools down for a moment before the shutdown.', x3: 'Engine switch to OFF: the fuel is cut. The freewheel lets the rotor run on.', x4: 'Below 170 rpm: rotor brake on.', x5: 'The rotor stands. Battery off.',
  h1: 'Hover in ground effect: the downwash is braked by the ground.', h15: 'Hover out of ground effect: the full downwash, more torque.', h0: 'Descending to the pad. After touchdown the collective goes down.',
  yfix: 'The pedals stay where they are, the collective comes up: the torque grows, the nose swings to the left.', yfail: 'No tail rotor thrust: the fuselage spins to the left, against the rotor. The way out is to land with the engine power taken away.', yok: 'The pilot corrects with the pedals: the nose stays still.',
  yright: 'Right pedal: more tail rotor thrust, the nose turns right. The torque rises a little.', yleft: 'Left pedal: less tail rotor thrust, the nose turns left.',
  a0: 'Normal flight: the air comes from above through the rotor.', a1: 'Engine out. The collective goes down at once: the rotor speed recovers, the helicopter glides at about 2000 ft/min.', a2: 'Engine out and no reaction: the rotor speed decays within seconds. Below 320 rpm it can hardly be recovered.',
  hy0: 'System 1 failed: chamber 1 of the servos has no pressure, system 2 carries the load.', hy1: 'System 2 failed: system 1 carries the load, the tail rotor servo is still supplied.', hyb: 'Both systems have pressure.',
  g0: 'Generator off: the battery supplies everything. The voltage falls from 28 to about 24 V.', g1: 'Generator on: 28 V DC, the battery is charged again.'
};
const noteText = () => E.note ? NOTES[E.note.k] || '' : '';
let late = null;
/* Betriebsart wechseln, ohne dass Knüppelwerte der letzten Lektion stehen bleiben */
function goMode(m, v) { const l = E.lights; setMode(E, m, v); E.lights = m !== 'off' ? true : l && false; late = null; }
const inAir = () => !E.cruise && E.nr > 370 && E.lit && !E.engFail && !E.bench;
const ACT = {
  preset(a) { runPreset(a); }, view(a) { goView(a); }, cam(a) { goCam({ mgb: [0.95, 2.75, -1.15, -0.05, 2.2, 0], tail: [-4.6, 2.9, 2.3, -5.9, 1.98, 0.15], trans: [2.9, 4.6, -7.4, -2.7, 2.1, 0] }[a], a === 'trans'); },
  explode(w, a) { setExplode(w, +a, true); }, motion(a) { S.motion = a; S.pause = false; },
  seq(a) { if (a === 'start' && !(E.lit && E.sw === 'FLT')) { const n = E.noteN; Object.assign(E, { cruise: false }); runSeq(E, a); E.noteN = n + 1; } else runSeq(E, a); },
  hover(h) { h = +h; if (!inAir()) { if (h === 0) { goMode('flt'); return; } goMode('flt'); } E.hold = h; E.ped = 0; say(E, h === 0 ? 'h0' : h > 6 ? 'h15' : 'h1'); },
  speed(v) { v = +v; const fr = E.cruise && !E.engFail && E.lit; if (!fr) goMode('cruise', v); else { E.Vt = v * KT; } E.Vt = v * KT; if (S.show3 === 'auto') say(E, 'a0'); },
  auto(a) { goMode('cruise', 65); E.Vt = E.V; E.engFail = true; E.hold = null; late = a === 'late' ? { t: 0 } : { t: 0, down: 1 }; say(E, a === 'late' ? 'a2' : 'a1'); },
  yaw(a) { if (a === 'ok') { if (!inAir() || E.trFail) goMode('hover', 3); E.pedFix = null; E.trFail = false; E.ped = 0; E.hold = 3; say(E, 'yok'); return; }
    if (!inAir() || E.agl < 1 || E.trFail) goMode('hover', 3); E.trFail = false; E.pedFix = null; E.ped = 0; E.hold = 3; if (a === 'fix') { E.pedFix = E.Tt; E.hold = 12; say(E, 'yfix'); } if (a === 'fail') { E.trFail = true; say(E, 'yfail'); } if (a === 'right') { E.ped = 0.8; say(E, 'yright'); } if (a === 'left') { E.ped = -0.8; say(E, 'yleft'); } },
  coll(a) { CT.coll = +a; }, cyc(a, b) { CT.lon = +a; CT.lat = +b; }, hyd(a) { if (a === 'ok') { E.hyd = [true, true]; say(E, 'hyb'); } else { E.hyd = [a !== '0', a !== '1']; say(E, 'hy' + a); } },
  gen(a) { E.gen = a === '1'; say(E, a === '1' ? 'g1' : 'g0'); }, doors(a) { E.doorF = E.doorR = +a; }, tab(a) { Rahmen.show(a); }
};
/* Knüppel fahren weich zum Zielwert */
const CT = { coll: null, lon: null, lat: null };
function runControls(dt) {
  const k = 1 - Math.exp(-dt / 0.35); let mv = false;
  ['coll', 'lon', 'lat'].forEach(n => { if (CT[n] == null) return; const d = CT[n] - E[n]; if (Math.abs(d) < 0.002) { E[n] = CT[n]; CT[n] = null; } else E[n] += d * k; mv = true; });
  if (E.Vt != null && E.cruise) { const d = E.Vt - E.V; if (Math.abs(d) > 0.05) { E.V += clamp(d, -14 * dt, 14 * dt); mv = true; } }
  if (late) { late.t += dt; if (late.down && late.t > 0.5) E.coll = Math.max(0, E.coll - dt * 0.7); if (!late.down && E.nr < 255) { E.nr = 255; } }
  E.pedShow = lerp(E.pedShow, clamp(E.ped * 0.6 + ((E.Tt || 0) / 1500 - 0.35) * 0.9, -1, 1), k); return mv;
}
function act(cmd) { const p = cmd.split(':'); if (ACT[p[0]]) ACT[p[0]](p[1], p[2]); dirty = true; syncRun(true); }

/* ---------- Reiter Run ---------- */
const setSeg = (id, key, v) => $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset[key] === String(v) ? 'true' : 'false'));
const GZ = [['nr', 'NR', 'rpm', 450, [[375, 405]], () => E.nr, 0], ['tq', 'Torque', '%', 110, [[0, 92.7]], () => E.tq, 0, 100], ['ng', 'N1', '%', 110, [[67, 98]], () => E.ng, 1, 100.9], ['t4', 'T4', '°C', 1000, [[0, 905]], () => E.t4, 0, 949], ['nf', 'N2', '%', 115, [[97, 105]], () => E.nf, 0], ['ff', 'Flow', 'kg/h', 200, [], () => E.ff, 0], ['oil', 'Oil', 'bar', 6, [[2, 5]], () => E.oilP, 1], ['volt', 'Bus', 'V', 32, [[26, 29]], () => E.volts, 1], ['fuel', 'Fuel', 'kg', 430, [], () => E.fuel, 0]];
function buildRun() {
  $('gauges').innerHTML = GZ.map(g => '<div class="gz' + (g[0] === 't4' ? ' hotg' : '') + '" id="g_' + g[0] + '"><span class="gl">' + g[1] + '<small>' + g[2] + '</small></span><span class="gv">0</span><div class="gb"><i></i>' + g[4].map(r => '<s style="left:' + r[0] / g[3] * 100 + '%;width:' + (r[1] - r[0]) / g[3] * 100 + '%"></s>').join('') + (g[7] ? '<u style="left:' + g[7] / g[3] * 100 + '%"></u>' : '') + '</div></div>').join('');
  $('startBtn').addEventListener('click', () => act(E.lit ? 'seq:stop' : 'seq:start'));
  $('swSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; E.seq = null; const s = b.dataset.k; if (s !== 'OFF' && !E.lit && !E.starter) { if (E.nr > 60 && E.cruise) return; E.bat = true; E.brake = false; E.starter = true; relight = true; } if (s === 'OFF' && E.agl > 0) E.hold = null; E.sw = s; act(''); });
  const sl = (id, k, f) => $(id).addEventListener('input', e => { CT[k] = null; E.seq = null; f(+e.target.value / 100); dirty = true; syncRun(true); });
  sl('coll', 'coll', v => { E.hold = null; E.coll = v; }); sl('lon', 'lon', v => { E.lon = Math.abs(v) < 0.06 ? 0 : v; }); sl('lat', 'lat', v => { E.lat = Math.abs(v) < 0.06 ? 0 : v; }); $('ped').addEventListener('input', e => { E.pedFix = null; E.ped = Math.abs(e.target.value) < 6 ? 0 : e.target.value / 100; });
  $('spd').addEventListener('input', e => { const v = +e.target.value; if (!E.cruise || E.engFail) act('speed:' + v); E.Vt = v * KT; E.V = E.Vt; dirty = true; });
  $('flySeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) act(b.dataset.go); });
  $('motSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.motion = b.dataset.m; S.pause = false; syncRun(true); dirty = true; });
  $('azi').addEventListener('input', e => { S.motion = 'hand'; S.psi = +e.target.value; dirty = true; syncRun(true); });
  $('hyd1').addEventListener('change', e => { E.hyd[0] = e.target.checked; }); $('hyd2').addEventListener('change', e => { E.hyd[1] = e.target.checked; }); $('genB').addEventListener('change', e => { E.gen = e.target.checked; }); $('ltB').addEventListener('change', e => { E.lights = e.target.checked; if (E.lights && !E.genOn) E.bat = true; dirty = true; });
  $('drF').addEventListener('change', e => { E.doorF = e.target.checked ? 1 : 0; dirty = true; }); $('drR').addEventListener('change', e => { E.doorR = e.target.checked ? 1 : 0; dirty = true; });
}
let relight = false, lastRun = 0, lastNote = -1;
const phase = () => E.engFail ? ['Engine failed', 'bad'] : E.starter || (E.lit && E.ng < 60) ? ['Starting', 'start'] : !E.lit ? [E.nr > 5 ? 'Running down' : 'Off', ''] : E.sw === 'IDLE' ? ['Idle', 'run'] : E.cruise ? ['Flight, ' + Math.round(E.V / KT) + ' kt', 'run'] : E.agl > 0.05 ? ['Hover, ' + E.agl.toFixed(1) + ' m', 'run'] : ['Flight rpm', 'run'];
function syncRun(force) {
  const now = performance.now(); if (!force && now - lastRun < 110) return; lastRun = now;
  GZ.forEach(g => { const el = $('g_' + g[0]), v = g[5]() || 0; el.querySelector('.gv').textContent = v.toFixed(g[6]); el.querySelector('i').style.width = clamp(v / g[3] * 100, 0, 100) + '%'; el.classList.toggle('warn', (g[0] === 'nr' && !!E.horn) || (g[7] && v > g[7] + 0.5) || (g[0] === 'volt' && E.bat && v < 25 && E.lit)); });
  const p = phase(); $('phase').textContent = p[0]; $('phase').className = 'pill ' + p[1]; $('startBtn').textContent = E.lit || E.seq ? 'Shut down' : 'Start engine';
  setSeg('swSeg', 'k', E.sw); setSeg('motSeg', 'm', S.motion);
  const sv = (id, v, out, t) => { if (document.activeElement !== $(id) || !$(id).matches(':active')) $(id).value = v; $(out).textContent = t; }, dir = (v, a, b) => Math.abs(v) < 0.02 ? 'centred' : Math.round(Math.abs(v) * 100) + ' % ' + (v > 0 ? a : b);
  sv('coll', E.coll * 100, 'collOut', Math.round(E.coll * 100) + ' % · blade pitch ' + thOf(E.coll).toFixed(1) + '°'); sv('lon', E.lon * 100, 'lonOut', dir(E.lon, 'forward', 'back')); sv('lat', E.lat * 100, 'latOut', dir(E.lat, 'right', 'left')); sv('ped', E.ped * 100, 'pedOut', dir(E.ped, 'right', 'left')); sv('spd', E.cruise ? E.V / KT : 0, 'spdOut', E.cruise ? Math.round(E.V / KT) + ' kt' : 'not in forward flight'); sv('azi', mod(S.psi, 360), 'aziOut', Math.round(mod(S.psi, 360)) + '°');
  $('hyd1').checked = E.hyd[0]; $('hyd2').checked = E.hyd[1]; $('genB').checked = E.gen; $('ltB').checked = E.lights; $('drF').checked = E.doorF > 0; $('drR').checked = E.doorR > 0;
  const n = noteText(); if (E.noteN !== lastNote || force) { lastNote = E.noteN; } if ($('runNote').textContent !== n) $('runNote').textContent = n; document.querySelectorAll('[data-note]').forEach(e => { if (e.textContent !== n) e.textContent = n; });
  drawHud(); drawCharts();
}
/* Anzeige im Bild */
function drawHud() {
  const h = $('hud'); if (!S.hud) { if (!h.hidden) h.hidden = true; return; } h.hidden = false;
  const bar = (n, v, max, t, c) => '<div class="cyl" style="--c:' + c + '"><b>' + n + '</b><i><u style="width:' + clamp(v / max * 100, 0, 100) + '%"></u></i><em>' + t + '</em></div>', p = phase(), nc = E.horn ? '#ff5a4a' : E.nr > 370 ? '#7fd36b' : '#ffb224';
  let w = ''; if (E.horn === 'low') w = 'Low rotor rpm: horn'; else if (E.horn === 'high') w = 'High rotor rpm: horn'; else if (E.tq > 100.5) w = 'Torque above 100 %'; else if (E.cruise && E.tq > 92.7) w = 'Above maximum continuous torque'; else if (E.V / KT > 155.5) w = 'Above VNE';
  const vs = Math.round(E.vc * 196.85 / 50) * 50, html = '<h4>H125 <span>' + p[0] + '</span></h4>' + bar('NR', E.nr, 430, Math.round(E.nr) + ' rpm', nc) + bar('TQ', E.tq, 110, Math.round(E.tq) + ' %', E.tq > 100.5 ? '#ff5a4a' : '#56c2f0') + bar('N1', E.ng, 105, E.ng.toFixed(1) + ' %', '#56c2f0') + bar('T4', E.t4, 1000, Math.round(E.t4) + ' °C', '#f0a03c') + (E.engFail ? bar('V/S', -E.vc, 15, vs + ' ft/min', '#56c2f0') : '') + '<p>' + w + '</p>';
  if (h._h !== html) { h._h = html; h.innerHTML = html; }
}
/* Leistungskurve über der Geschwindigkeit */
let PWR = null;
function drawCharts() {
  document.querySelectorAll('canvas.pwc').forEach(c => {
    const key = [Math.round(E.V * 4), E.cruise, document.documentElement.getAttribute('data-theme')].join(); if (c._k === key) return; c._k = key;
    if (!PWR) { PWR = []; for (let v = 0; v <= 160; v += 4) { let lo = 0, hi = 14, r; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; r = rotor(m, 390, v * KT, 0, 300); if (r.T > H.mass * H.g) hi = m; else lo = m; } PWR.push([v, r.Pi, r.P0, r.Pp, r.req]); } }
    const g = c.getContext('2d'), W = c.width, Hh = c.height, cs = getComputedStyle(document.body), tx = cs.getPropertyValue('--ar-text') || '#222', mu = cs.getPropertyValue('--ar-muted') || '#777', L = 62, B = 52, Tp = 20, X = v => L + v / 160 * (W - L - 18), Y = p => Hh - B - p / 650 * (Hh - B - Tp);
    g.clearRect(0, 0, W, Hh); g.font = '20px Inter, Arial, sans-serif'; g.fillStyle = mu; g.strokeStyle = mu; g.globalAlpha = 0.25; g.lineWidth = 1; for (let p = 0; p <= 600; p += 100) { g.beginPath(); g.moveTo(L, Y(p)); g.lineTo(W - 18, Y(p)); g.stroke(); } g.globalAlpha = 1; g.textAlign = 'right'; g.textBaseline = 'middle'; for (let p = 0; p <= 600; p += 200) g.fillText(p, L - 8, Y(p)); g.textAlign = 'center'; g.textBaseline = 'top'; for (let v = 0; v <= 160; v += 40) g.fillText(v, X(v), Hh - B + 8); g.fillText('Airspeed (kt)', (L + W) / 2, Hh - 24); g.textAlign = 'left'; g.fillText('kW', L + 6, 2);
    const cur = (i, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); PWR.forEach((p, k) => k ? g.lineTo(X(p[0]), Y(p[i])) : g.moveTo(X(p[0]), Y(p[i]))); g.stroke(); }; cur(1, '#3b8cf0', 3); cur(2, '#2fa36b', 3); cur(3, '#e0603a', 3); cur(4, tx, 5);
    const nm = (t, v, i, col, dy) => { const p = PWR[Math.round(v / 4)]; g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'bottom'; g.fillText(t, X(v), Y(p[i]) + (dy || -8)); }; nm('Induced', 26, 1, '#3b8cf0', -16); nm('Profile', 66, 2, '#2fa36b'); nm('Parasite', 128, 3, '#e0603a', 48); nm('Total power required', 74, 4, tx, -14);
    const v = E.cruise ? E.V / KT : 0, k = clamp(v / 4, 0, PWR.length - 1.001), a = PWR[Math.floor(k)], b = PWR[Math.floor(k) + 1], py = lerp(a[4], b[4], k % 1); g.fillStyle = '#ffb224'; g.beginPath(); g.arc(X(v), Y(py), 10, 0, TAU); g.fill(); g.strokeStyle = '#7a4d00'; g.lineWidth = 2; g.stroke();
  });
}

/* ---------- Instrumentenbrett ---------- */
let lastPan = 0;
function drawPanel(force) {
  const now = performance.now(), nearCam = camera.position.distanceTo(controls.target) < 1.7 && camera.fov > 45; if (!force && now - lastPan < (nearCam ? 90 : 900)) return; lastPan = now;
  const g = PANEL.g, W = 1568, HH = 832, on = E.bat || E.genOn, rr = (x, y, w, h, r, f, s) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = 2; g.stroke(); } }, tx = (t, x, y, s, c, al, w) => { g.fillStyle = c; g.font = (w || 600) + ' ' + s + 'px Arial, Helvetica, sans-serif'; g.textAlign = al || 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y); };
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#23262a'; g.fillRect(0, 0, W, HH); g.fillStyle = '#5b626a'; [[60, 760], [380, 760], [60, 520], [1500, 760], [840, 780], [560, 180], [1490, 300]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fill(); });
  /* künstlicher Horizont in einem Rechteck */
  const pit = E.cruise ? -2 : 1, hor = (x, y, w, h, k) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); const c = y + h * 0.5 + pit * k; g.fillStyle = '#1f6fd0'; g.fillRect(x, y, w, h); g.fillStyle = '#7a4a1e'; g.fillRect(x, c, w, h); g.fillStyle = '#fff'; g.fillRect(x, c - 1.5, w, 3); for (let p = -20; p <= 20; p += 5) if (p) { const l = p % 10 ? 18 : 38; g.fillRect(x + w / 2 - l, c - p * k - 1, l * 2, 2); } g.restore(); };
  /* links: Reserveinstrument */
  g.fillStyle = '#0c0e10'; g.beginPath(); g.arc(350, 470, 74, 0, TAU); g.fill(); if (on) { g.save(); g.beginPath(); g.arc(350, 470, 64, 0, TAU); g.clip(); hor(286, 406, 128, 128, 2.4); tx(Math.round(E.V / KT), 306, 470, 17, '#fff'); tx(Math.round(1500 + E.agl * 3.28), 392, 470, 15, '#fff'); g.restore(); }
  /* Mitte: VEMD, zwei Bildschirme übereinander */
  rr(505, 215, 270, 420, 10, '#0c0e10'); rr(520, 232, 205, 185, 4, '#05070a', '#30363c'); rr(520, 432, 205, 185, 4, '#05070a', '#30363c'); for (let i = 0; i < 9; i++) rr(738, 240 + i * 42, 26, 28, 3, '#30363c');
  if (on) {
    const fli = Math.max(E.tq / 10, (E.ng - 60) / 4.05, (E.t4 - 200) / 74.5), lim = E.tq / 10 >= (E.ng - 60) / 4.05 && E.tq / 10 >= (E.t4 - 200) / 74.5 ? 'TRQ' : (E.ng - 60) / 4.05 > (E.t4 - 200) / 74.5 ? 'NG' : 'T4', cx = 600, cy = 335, r = 72, A = v => (150 + clamp(v, 0, 11) * 21.8) * D2R;
    const arc = (a, b, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(cx, cy, r, A(a), A(b)); g.stroke(); }; arc(0, 9.27, '#e3eaf0', 4); arc(9.27, 10, '#ffc53a', 7); arc(10, 10.4, '#ff3b30', 8); for (let i = 0; i <= 10; i++) { const a = A(i); g.strokeStyle = '#e3eaf0'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx + (r - 9) * Math.cos(a), cy + (r - 9) * Math.sin(a)); g.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); g.stroke(); }
    { const a = A(fli); g.strokeStyle = '#ffe14a'; g.lineWidth = 5; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + (r - 6) * Math.cos(a), cy + (r - 6) * Math.sin(a)); g.stroke(); } tx(fli.toFixed(1), cx, cy + 34, 28, '#fff', 'center', 700); tx('FLI ' + lim, cx, cy + 62, 15, '#7fe0a0');
    [['TRQ', E.tq.toFixed(0) + '%'], ['T4', Math.round(E.t4) + ''], ['NG', E.ng.toFixed(1)]].forEach(([a, b], i) => { tx(a, 682, 258 + i * 52, 14, '#8fa0bc'); tx(b, 700, 280 + i * 52, 17, '#fff', 'center', 700); });
    [['FUEL', Math.round(E.fuel / 425 * 100) + ' %'], ['FLOW', Math.round(E.ff / 0.79) + ' l/h'], ['OIL', E.oilP.toFixed(1) + ' bar'], ['OIL', Math.round(20 + E.ng * 0.6) + ' °C'], ['BUS', E.volts.toFixed(1) + ' V'], ['OAT', '15 °C']].forEach(([a, b], i) => { tx(a, 532, 452 + i * 28, 16, '#8fa0bc', 'left'); tx(b, 714, 452 + i * 28, 18, '#7fe0a0', 'right', 700); });
  }
  /* Funk und Navigation darunter */
  rr(515, 668, 250, 125, 8, '#0c0e10'); if (on) { rr(528, 680, 200, 100, 3, '#0a1420'); tx('COM 119.700', 538, 700, 17, '#fff', 'left'); tx('VLOC 115.00', 538, 726, 17, '#7fe0a0', 'left'); tx('XPDR 7000', 538, 754, 17, '#ffe14a', 'left'); }
  /* oben Mitte: Drehzahlmesser Rotor und freie Turbine */
  { const cx = 900, cy = 175, r = 74; g.fillStyle = '#0c0e10'; rr(cx - 88, cy - 88, 176, 176, 14, '#0c0e10'); const A = v => (135 + v / 450 * 270) * D2R, arc = (a, b, c) => { g.strokeStyle = c; g.lineWidth = 8; g.beginPath(); g.arc(cx, cy, r - 6, A(a), A(b)); g.stroke(); }; arc(320, 375, '#ffc53a'); arc(375, 405, '#38c46a'); arc(405, 430, '#ffc53a'); arc(318, 321, '#ff3b30'); arc(429, 432, '#ff3b30'); for (let v = 0; v <= 450; v += 50) { const a = A(v); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx + (r - 12) * Math.cos(a), cy + (r - 12) * Math.sin(a)); g.lineTo(cx + (r - 1) * Math.cos(a), cy + (r - 1) * Math.sin(a)); g.stroke(); if (v % 100 === 0) tx(v, cx + (r - 28) * Math.cos(a), cy + (r - 28) * Math.sin(a), 13, '#fff'); }
    const nd = (v, c, l, w) => { const a = A(v); g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + l * Math.cos(a), cy + l * Math.sin(a)); g.stroke(); }; nd(on ? E.nf / 100 * 386 : 0, '#8fa0bc', 44, 4); nd(on ? E.nr : 0, '#fff', 62, 5); tx('NR', cx, cy + 34, 16, '#fff'); tx('RPM', cx, cy + 52, 11, '#8fa0bc'); }
  /* Warntafel */
  rr(1010, 95, 390, 160, 8, '#0c0e10'); const wl = [['ENG FIRE', 0, 'r'], ['HYD 1', E.hydP[0] < 15, 'r'], ['HYD 2', E.hydP[1] < 15, 'r'], ['ENG P', E.oilP < 1, 'r'], ['MGB P', E.nr < 150, 'r'], ['BATT TEMP', 0, 'r'], ['GENE', !E.genOn, 'a'], ['FUEL P', !E.lit, 'a'], ['PITOT', !E.lit, 'a'], ['DOORS', E.doorF > 0.02 || E.doorR > 0.02, 'a'], ['HORN', E.sw !== 'FLT', 'a'], ['FUEL', E.fuel < 48, 'a']];
  wl.forEach(([t, v, c], i) => { const x = 1020 + (i % 4) * 94, y = 104 + (i / 4 | 0) * 48, l = on && v; rr(x, y, 88, 40, 3, l ? (c === 'r' ? '#c4241a' : '#d08a10') : '#1a1d20'); tx(t, x + 44, y + 21, t.length > 8 ? 12 : 15, l ? '#fff' : '#4a5158', 'center', 700); });
  /* rechts: grosser Bildschirm, links Karte, rechts PFD */
  rr(805, 290, 640, 420, 12, '#0c0e10'); rr(825, 308, 600, 360, 4, '#05070a', '#30363c'); for (let i = 0; i < 6; i++) rr(850 + i * 98, 678, 60, 22, 4, '#2a2f35');
  if (on) {
    g.save(); g.beginPath(); g.rect(825, 308, 235, 360); g.clip(); g.fillStyle = '#2e5a33'; g.fillRect(825, 308, 235, 360); g.fillStyle = '#7d6a45'; g.beginPath(); g.moveTo(825, 380); [[870, 350], [920, 392], [980, 340], [1060, 372], [1060, 308], [825, 308]].forEach(p => g.lineTo(p[0], p[1])); g.fill(); g.fillStyle = '#c9c6bd'; g.beginPath(); g.moveTo(880, 330); g.lineTo(930, 350); g.lineTo(985, 322); g.lineTo(960, 308); g.lineTo(890, 308); g.fill(); g.strokeStyle = '#3f7fc0'; g.lineWidth = 7; g.beginPath(); g.moveTo(850, 668); g.quadraticCurveTo(900, 540, 990, 500); g.quadraticCurveTo(1040, 470, 1060, 420); g.stroke(); g.strokeStyle = '#ff5ad0'; g.lineWidth = 3; g.beginPath(); g.moveTo(942, 545); g.lineTo(1010, 400); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(942, 528); g.lineTo(952, 556); g.lineTo(942, 550); g.lineTo(932, 556); g.fill(); tx('N', 942, 325, 18, '#fff'); g.restore();
    hor(1062, 308, 363, 215, 5); g.strokeStyle = '#ffe14a'; g.lineWidth = 5; g.beginPath(); g.moveTo(1180, 416); g.lineTo(1222, 416); g.lineTo(1232, 428); g.moveTo(1306, 416); g.lineTo(1264, 416); g.lineTo(1254, 428); g.stroke();
    const tape = (x, v, st, w) => { g.save(); g.beginPath(); g.rect(x, 325, w, 182); g.clip(); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x, 325, w, 182); const b = Math.round(v / st) * st; for (let k = -4; k <= 4; k++) { const q = b + k * st, y = 416 - (q - v) / st * 34; if (q >= 0) tx(q, x + w / 2, y, 14, '#dfe6ee'); } rr(x + 1, 401, w - 2, 30, 3, '#000', '#fff'); tx(Math.round(v), x + w / 2, 417, 18, '#fff', 'center', 700); g.restore(); };
    tape(1072, E.V / KT, 10, 54); tape(1352, (E.cruise ? 2500 : 1500 + E.agl * 3.28), 20, 64); tx('KT', 1099, 316, 12, '#8fe0ff'); tx('FT', 1384, 316, 12, '#8fe0ff');
    g.fillStyle = '#05070a'; g.fillRect(1062, 523, 363, 145); const hx = 1243, hy = 598, hr = 62, hd = mod(-(E.yaw / D2R) + 90, 360); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(hx, hy, hr, 0, TAU); g.stroke(); for (let a = 0; a < 360; a += 30) { const t = (a - hd - 90) * D2R; tx({ 0: 'N', 90: 'E', 180: 'S', 270: 'W' }[a] || a / 10, hx + (hr - 13) * Math.cos(t), hy + (hr - 13) * Math.sin(t), 13, a % 90 ? '#dfe6ee' : '#ffe14a', 'center', 700); } g.fillStyle = '#fff'; g.beginPath(); g.moveTo(hx, hy - 12); g.lineTo(hx + 9, hy + 11); g.lineTo(hx, hy + 6); g.lineTo(hx - 9, hy + 11); g.fill(); tx(String(Math.round(hd) % 360).padStart(3, '0') + '°', 1120, 560, 22, '#fff', 'center', 700); tx('HDG', 1120, 538, 12, '#8fa0bc'); tx((E.vc * 196.85 >= 0 ? '+' : '') + Math.round(E.vc * 196.85 / 10) * 10, 1370, 560, 20, '#fff', 'center', 700); tx('FT/MIN', 1370, 538, 12, '#8fa0bc');
  }
  /* oben links: ELT, Schalter */
  rr(790, 110, 40, 120, 5, '#111417', '#5b626a'); tx('ELT', 810, 126, 12, '#fff'); rr(800, 150, 20, 34, 3, '#c4241a'); tx('H125', 350, 610, 34, '#8b929a', 'center', 700);
  PANEL.tx.needsUpdate = true; dirty = true;
}
