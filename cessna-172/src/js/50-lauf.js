/* Cessna 172, Teil 50: Reiter Run. Motorlauf bedienen, Anzeigen, Meldungen, Zylinderanzeige im Bild, Arbeitsdiagramm, Steuerdiagramm,
   Gemischkurven, Instrumentenbrett. Der Zustand E kommt aus dem Rechenkern (00-rechnen.js). */
const E = newState();
E.th = 0; E.cabinHeat = false;
let dirty = true;                       // das Bild muss neu gezeichnet werden
const S = { skin: 1, cowl: 'on', cut: 'off', explode: 0, labels: true, flows: true, gas: true, motion: 'real', cyl: 0, hud: false, pause: false, sel: null, lesson: -1, lblIds: [], door: 0, quiet: null };
const STROKE_COL = ['#ffb224', '#9aa3ad', '#56c2f0', '#a08cf5'];             // Power, Exhaust, Induction, Compression
const NOTES = {
  st1: 'Master switch on: the battery contactor closes and the battery feeds the bus. Beacon on. The low-voltage light is on, because the alternator is not turning yet.',
  st2c: 'Mixture full rich, throttle open a little.',
  st2i: 'Throttle open a quarter of an inch, mixture at idle cut-off.',
  st3i: 'Auxiliary fuel pump on and mixture full rich for a few seconds: fuel flows and primes the injection lines.',
  st3j: 'Mixture back to idle cut-off, pump off. The fuel for the start is now in the inlet ports.',
  st3c: 'Primer: a few strokes spray fuel straight into the inlet ports.',
  st4: 'Key to START: the starter contactor closes and the starter turns the engine through the ring gear. The impulse coupling gives a strong, retarded spark.',
  st5c: 'The engine fires. Key released to BOTH, the starter disengages.',
  st5i: 'The engine fires on the primed fuel. Mixture smoothly to full rich, key released to BOTH: the starter disengages.',
  st6: 'Throttle set for 1000 RPM. The oil pressure rises; it must be in the green within 30 seconds. The alternator now charges the battery and the low-voltage light goes out.',
  st7: 'The engine is running. The magneto check comes next.',
  nostart: 'The engine does not start: no fuel reaches the cylinders or the ignition is off. Check fuel selector, mixture and magnetos.',
  needrun: 'Start the engine first.', abort: 'Sequence stopped.',
  mc1: 'Run-up: throttle to 1800 RPM, mixture rich.',
  mc2: 'Key to R: the left magneto is earthed. Every cylinder fires on one plug only and the RPM falls.',
  mc3: v => 'Right magneto: drop of ' + Math.round(v.r) + ' RPM. Back to BOTH, the RPM recovers.',
  mc4: 'Key to L: now the right magneto is earthed.',
  mc5: v => 'Left magneto: drop of ' + Math.round(v.l) + ' RPM, right magneto ' + Math.round(v.r) + ' RPM, difference ' + Math.abs(Math.round(v.l - v.r)) + ' RPM. Typical limits are 150 RPM drop and 50 RPM difference; the flight manual gives the figures.',
  mc6: 'Carburettor heat on: hot, thin air and a richer mixture. The RPM falls.',
  mc7: v => (v.h ? 'Carburettor heat: drop of ' + Math.round(v.h) + ' RPM and no rise afterwards, so there was no ice. ' : '') + 'Check complete, throttle back to 1000 RPM.',
  sd1: 'Throttle to 1000 RPM, electrical equipment off.',
  sd2: 'Mixture to idle cut-off: the fuel flow stops and the engine runs down.',
  sd3: 'The propeller has stopped. Ignition switch OFF: both magnetos are earthed.',
  sd4: 'Master switch off.',
  starve: 'Fuel starvation: no fuel reaches the engine. Check the fuel selector and the quantity in the selected tank.',
  alt0: 'Alternator off: the battery supplies everything on its own. The ammeter shows a discharge and the low-voltage light is on.',
  alt1: 'Alternator on: it supplies the consumers and recharges the battery.',
  ice1: 'Moist air at about +5 °C: ice builds up in the venturi and on the throttle valve. Watch the RPM.',
  ice0: 'Dry air: no more ice forms.',
  heat1: 'Carburettor heat on: the RPM falls at first. Ice melts, and the RPM comes back.',
  heat0: 'Carburettor heat off: cold, filtered air again.',
  cruise: 'Cruise power, mixture full rich. Now lean it.',
  peak: 'Peak EGT: the mixture is close to chemically correct.',
  bestp: 'Best power: a little richer than peak EGT, highest RPM.',
  rich: 'Full rich: the surplus fuel cools the cylinders and the EGT is lower.',
  lights1: 'All lights on: the load on the alternator rises.', lights0: 'Lights off.'
};
function noteText() { const n = E.note; if (!n) return ''; const t = NOTES[n.k]; return typeof t === 'function' ? t(n.v || {}) : (t || ''); }
function setSys(sys) { if (E.sys === sys) return; E.sys = sys; E.ice = 0; E.heat = false; E.pump = false; E.icing = false; applyVis(); syncInfo(); dirty = true; }

/* ---------- Befehle für Knöpfe in Lektionen ---------- */
const ACT = {
  preset(a) { runPreset(a); }, explode(a) { explodeCam(+a); setExplode(+a, true); }, motion(a) { S.motion = a; if (a === 'hand') S.pause = false; },
  key(a) { E.seq = null; E.key = a; }, seq(a) { runSeq(E, a); }, pump(a) { E.pump = a === '1'; },
  ice(a) { E.icing = a === '1'; say(E, a === '1' ? 'ice1' : 'ice0'); }, heat(a) { E.heat = a === '1'; say(E, a === '1' ? 'heat1' : 'heat0'); },
  thr(a) { E.seq = null; E.thr = +a; if (+a === 0.8) { E.mix = 1; say(E, 'cruise'); } }, mix(a) { E.seq = null; E.mix = +a; say(E, +a >= 0.99 ? 'rich' : +a > 0.7 ? 'bestp' : +a > 0.5 ? 'peak' : 'sd2'); },
  sel(a) { E.sel = a; }, alt(a) { E.alt = a === '1'; say(E, a === '1' ? 'alt1' : 'alt0'); },
  lights(a) { ['bcn', 'nav', 'strobe', 'land', 'taxi'].forEach(k => { E.sw[k] = a === '1'; }); if (a === '1') E.master = true; say(E, a === '1' ? 'lights1' : 'lights0'); },
  ctl(a, b) { if (a === '0') { E.roll = E.pitch = E.yaw = E.trim = 0; E.flapTo = 0; E.brake = false; } else E[a] = +b; },
  flap(a) { E.flapTo = +a; }, brake(a) { E.brake = a === '1'; }, cabheat(a) { E.cabinHeat = a === '1'; }, view(a) { goView(a); }, tab(a) { Rahmen.show(a); }
};
function act(cmd) { const q = cmd.split(':'); if (ACT[q[0]]) ACT[q[0]](q[1], q[2]); dirty = true; syncRun(true); }

/* ---------- Anzeigen im Reiter Run ---------- */
const GAUGES = [
  ['rpm', 'RPM', '', 0, 3000, [2100, 2700], 2700, v => Math.round(v / 10) * 10], ['ff', 'Flow', 'gal/h', 0, 20, null, null, v => v.toFixed(1)], ['egt', 'EGT', '°C', 0, 900, null, null, v => Math.round(v / 5) * 5, 1],
  ['cht', 'CHT', '°C', 0, 280, [93, 260], 260, v => Math.round(v), 1], ['oilT', 'Oil', '°C', 0, 130, [38, 118], 118, v => Math.round(v), 1], ['oilP', 'Oil', 'psi', 0, 115, [50, 90], 115, v => Math.round(v)]
];
const GAUGES2 = [['volts', 'Bus', 'V', 0, 32, [26, 29.5], null, v => v.toFixed(1)], ['amps', 'Battery', 'A', -30, 30, null, null, v => (v > 0.5 ? '+' : '') + Math.round(v)], ['suction', 'Suction', 'inHg', 0, 6, [4.5, 5.5], null, v => v.toFixed(1)]];
const CHIPS = [['starter', 'Starter'], ['magL', 'Left magneto'], ['magR', 'Right magneto'], ['altc', 'Alternator charging'], ['pump', 'Fuel pump'], ['heat', 'Carb heat'], ['lowv', 'LOW VOLTS', 1], ['oil', 'OIL PRESS', 1], ['ice', 'Carburettor ice', 1], ['rough', 'Rough running', 1], ['deto', 'Detonation risk', 1]];
const SWS = [['master', 'Master: battery'], ['alt', 'Master: alternator'], ['avionics', 'Avionics master'], ['bcn', 'Beacon'], ['nav', 'Navigation lights'], ['strobe', 'Strobes'], ['land', 'Landing light'], ['taxi', 'Taxi light'], ['pitot', 'Pitot heat'], ['dome', 'Cabin light']];
const gEl = {}, cEl = {}, swEl = {};
function buildRun() {
  const mk = (host, list) => list.forEach(g => {
    const d = document.createElement('div'), span = g[4] - g[3]; d.className = 'gz' + (g[8] ? ' hotg' : '');
    d.innerHTML = '<span class="gl">' + g[1] + (g[2] ? '<small>' + g[2] + '</small>' : '') + '</span><b class="gv">0</b><div class="gb">' + (g[5] ? '<s style="left:' + ((g[5][0] - g[3]) / span * 100) + '%;width:' + ((g[5][1] - g[5][0]) / span * 100) + '%"></s>' : '') + '<i></i>' + (g[6] ? '<u style="left:' + ((g[6] - g[3]) / span * 100) + '%"></u>' : '') + '</div>';
    host.appendChild(d); gEl[g[0]] = { d: d, v: d.querySelector('.gv'), i: d.querySelector('i'), g: g };
  });
  mk($('gauges'), GAUGES); mk($('gauges2'), GAUGES2);
  CHIPS.forEach(c => { const s = document.createElement('span'); s.textContent = c[1]; if (c[2]) s.dataset.w = 1; $('chips').appendChild(s); cEl[c[0]] = s; });
  SWS.forEach(w => { const l = document.createElement('label'); l.className = 'opt'; l.innerHTML = '<span><b>' + w[1] + '</b></span><input type="checkbox" class="ar-sw">'; const i = l.querySelector('input'); i.addEventListener('change', () => { E.seq = null; if (w[0] === 'master') E.master = i.checked; else if (w[0] === 'alt') { E.alt = i.checked; say(E, i.checked ? 'alt1' : 'alt0'); } else E.sw[w[0]] = i.checked; dirty = true; }); $('sws').appendChild(l); swEl[w[0]] = i; });
  const seg = (id, key, fn) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; fn(b.dataset[key]); dirty = true; syncRun(true); });
  seg('keySeg', 'k', v => { E.seq = null; E.key = v; }); seg('selSeg', 's', v => { E.sel = v; }); seg('sysSeg', 'f', v => setSys(v));
  seg('motSeg', 'm', v => { S.motion = v; S.pause = false; }); seg('cylSeg', 'c', v => { S.cyl = +v; }); seg('flapSeg', 'fl', v => { E.flapTo = +v; });
  const rng = (id, fn) => $(id).addEventListener('input', e => { fn(+e.target.value); dirty = true; syncRun(true); });
  rng('thr', v => { E.seq = null; E.thr = v / 100; }); rng('mix', v => { E.seq = null; E.mix = v / 100; });
  rng('crank', v => { if (S.motion === 'hand') E.th = v; });
  rng('pitch', v => { E.pitch = v / 100; }); rng('roll', v => { E.roll = v / 100; }); rng('yaw', v => { E.yaw = v / 100; }); rng('trim', v => { E.trim = v / 100; });
  const chk = (id, fn) => $(id).addEventListener('change', e => { fn(e.target.checked); dirty = true; syncRun(true); });
  chk('heat', v => { E.heat = v; say(E, v ? 'heat1' : 'heat0'); }); chk('icing', v => { E.icing = v; say(E, v ? 'ice1' : 'ice0'); }); chk('pump', v => { E.pump = v; });
  chk('brake', v => { E.brake = v; }); chk('doors', v => { E.doors = v; }); chk('cabheat', v => { E.cabinHeat = v; });
  $('startBtn').addEventListener('click', () => { if (E.running || E.starter || (E.seq && E.seq.name === 'start')) runSeq(E, 'stop'); else runSeq(E, 'start'); dirty = true; syncRun(true); });
  $('magBtn').addEventListener('click', () => { runSeq(E, 'mag'); dirty = true; syncRun(true); });
  $('hud').innerHTML = '<h4><b id="hudRpm">0 RPM</b><span id="hudCr"></span></h4><div id="hudCyl">' + [1, 2, 3, 4].map(n => '<div class="cyl"><b>' + n + '</b><i><u></u></i><em></em></div>').join('') + '</div><p id="hudSt"></p>';
}
const pct = (el, f) => { el.style.width = clamp(f, 0, 1) * 100 + '%'; };
const setSeg = (id, key, val) => $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset[key] === String(val) ? 'true' : 'false'));
const setRange = (id, v) => { const el = $(id); if (document.activeElement !== el && +el.value !== v) el.value = v; };
let runT = 0, lastNote = -1;
/* Anzeigen und Bedienelemente an den Zustand angleichen (höchstens zehnmal je Sekunde) */
function syncRun(force) {
  const now = performance.now(); if (!force && now - runT < 100) return; runT = now;
  const magL = E.key === 'L' || E.key === 'BOTH' || E.key === 'START', magR = E.key === 'R' || E.key === 'BOTH' || E.key === 'START', carb = E.sys === 'carb';
  for (const k in gEl) {
    const q = gEl[k], g = q.g, v = E[k]; q.v.textContent = g[7](v);
    if (k === 'amps') { const f = clamp(v / 30, -1, 1); q.i.style.left = (f < 0 ? 50 + f * 50 : 50) + '%'; q.i.style.width = Math.abs(f) * 50 + '%'; q.i.style.background = f < 0 ? 'var(--ar-bad)' : 'var(--ar-good)'; }
    else pct(q.i, (v - g[3]) / (g[4] - g[3]));
    q.d.classList.toggle('warn', (g[6] != null && v > g[6]) || (k === 'oilP' && E.running && v < 20) || (k === 'volts' && E.lowVolts));
  }
  const on = { starter: E.starter, magL: magL, magR: magR, altc: E.altOn, pump: E.pump && !carb && E.bus, heat: E.heat && carb, lowv: E.lowVolts, oil: E.bus && E.oilP < 20, ice: E.ice > 0.08, rough: E.rough > 0.3, deto: E.deto };
  CHIPS.forEach(c => { const s = cEl[c[0]]; s.className = on[c[0]] ? (c[2] ? 'on w' : 'on') : ''; s.hidden = (c[0] === 'pump' && carb) || ((c[0] === 'heat' || c[0] === 'ice') && !carb); });
  const ph = $('phase'); ph.textContent = E.starter ? 'Cranking' : E.running ? 'Running' : E.rpm > 1 ? 'Running down' : 'Off'; ph.className = 'pill' + (E.starter ? ' start' : E.running ? ' run' : '');
  $('startBtn').textContent = (E.running || E.starter || (E.seq && E.seq.name === 'start')) ? 'Shut down' : 'Start engine';
  $('magBtn').disabled = !E.running || !!(E.seq && E.seq.name === 'mag');
  if (E.noteN !== lastNote) { lastNote = E.noteN; const t = noteText(); document.querySelectorAll('#runNote,[data-note]').forEach(n => { n.textContent = t; }); }
  setSeg('keySeg', 'k', E.key === 'START' ? 'BOTH' : E.key); setSeg('selSeg', 's', E.sel); setSeg('sysSeg', 'f', E.sys); setSeg('motSeg', 'm', S.motion); setSeg('cylSeg', 'c', S.cyl); setSeg('flapSeg', 'fl', E.flapTo);
  setRange('thr', Math.round(E.thr * 100)); setRange('mix', Math.round(E.mix * 100));
  $('thrOut').textContent = E.thr < 0.005 ? 'Idle' : E.thr > 0.995 ? 'Full' : Math.round(E.thr * 100) + ' %';
  $('mixOut').textContent = E.mix < 0.06 ? 'Idle cut-off' : E.mix > 0.99 ? 'Full rich' : Math.round(E.mix * 100) + ' %' + (E.phi > 0 && E.phi < 1 ? ', lean of peak' : '');
  $('heat').checked = E.heat; $('icing').checked = E.icing; $('pump').checked = E.pump; $('brake').checked = E.brake; $('doors').checked = E.doors; $('cabheat').checked = E.cabinHeat;
  $('heatRow').hidden = $('iceRow').hidden = !carb; $('pumpRow').hidden = carb;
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
    $('hudRpm').textContent = (Math.round(E.rpm / 10) * 10) + ' RPM'; $('hudCr').textContent = S.hud === 'cyl' ? 'crank ' + Math.round(E.th % 360) + '°' : (E.running ? E.ff.toFixed(1) + ' gal/h' : '');
    const hc = $('hudCyl'); hc.hidden = S.hud !== 'cyl';
    if (S.hud === 'cyl') hc.querySelectorAll('.cyl').forEach((r, c) => { const p = phaseOf(c, E.th), s = strokeOf(p); r.style.setProperty('--c', STROKE_COL[s]); r.querySelector('u').style.width = (p % 180) / 1.8 + '%'; r.querySelector('em').textContent = STROKES[s]; });
    const w = []; if (E.starter) w.push('Starter cranking'); if (E.running && E.nMag === 1) w.push((magL ? 'Left' : 'Right') + ' magneto only'); if (E.running && E.nMag === 0) w.push('Ignition off');
    if (E.ice > 0.08) w.push('Carburettor ice ' + Math.round(E.ice * 100) + ' %'); if (E.heat && carb) w.push('Carb heat on'); if (E.lowVolts) w.push('LOW VOLTS'); if (E.deto) w.push('Detonation risk'); if (E.rough > 0.3) w.push('Rough running');
    if (E.running && E.mix < 0.99 && E.mix >= 0.06) w.push('EGT ' + Math.round(E.egt / 5) * 5 + ' °C'); if (S.pause) w.push('Paused');
    $('hudSt').textContent = w.join(' · ');
  }
}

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
let chartT = 0;
function drawCharts(force) {
  const now = performance.now(); if (!force && now - chartT < 50) return; chartT = now;
  const vis = c => c.offsetParent !== null;
  document.querySelectorAll('#pv,.pvc').forEach(c => { if (vis(c)) drawPV(c); }); document.querySelectorAll('#vt,.vtc').forEach(c => { if (vis(c)) drawVT(c); }); document.querySelectorAll('.mxc').forEach(c => { if (vis(c)) drawMix(c); });
}

/* ---------- Instrumentenbrett im Modell ---------- */
let panelT = 0, panelKey = '';
function drawPanel(force) {
  const now = performance.now(); if (!force && now - panelT < 180) return;
  const key = [Math.round(E.rpm / 5), Math.round(E.oilP), Math.round(E.oilT), Math.round(E.egt / 4), Math.round(E.ff * 5), Math.round(E.suction * 10), Math.round(E.amps), Math.round(E.volts * 2), Math.round(E.fuelL), Math.round(E.fuelR), E.key, E.master, E.alt, E.lowVolts, JSON.stringify(E.sw), E.pump, E.sys].join('|');
  if (!force && key === panelKey) return; panelKey = key; panelT = now;
  const x = PANEL.cv.getContext('2d'), W = 1280, H = 512, bus = E.bus, F = (s, w) => { x.font = (w || '600') + ' ' + s + 'px Inter, "Segoe UI", system-ui, sans-serif'; };
  const rr = (a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
  x.fillStyle = '#1c2024'; x.fillRect(0, 0, W, H); x.fillStyle = '#272c32'; rr(110, 54, 520, 350, 22); x.fill(); rr(655, 54, 590, 350, 22); x.fill();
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
  dial(215, 150, 64, 'KNOTS', 0, [[0.2, 0.42, Wt], [0.24, 0.65, G], [0.65, 0.82, Yl], [0.82, 0.835, Rd]], 8);
  face(365, 150, 64); x.save(); x.beginPath(); x.arc(365, 150, 58, 0, TAU); x.clip(); x.translate(365, 150); x.rotate((1 - clamp(E.suction / 4, 0, 1)) * 0.5); x.fillStyle = '#3d8fd6'; x.fillRect(-80, -80, 160, 80 + (1 - clamp(E.suction / 4, 0, 1)) * 14); x.fillStyle = '#7a5230'; x.fillRect(-80, (1 - clamp(E.suction / 4, 0, 1)) * 14, 160, 80); x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); x.moveTo(-80, (1 - clamp(E.suction / 4, 0, 1)) * 14); x.lineTo(80, (1 - clamp(E.suction / 4, 0, 1)) * 14); x.stroke(); x.restore();
  x.strokeStyle = '#ffb224'; x.lineWidth = 5; x.beginPath(); x.moveTo(330, 150); x.lineTo(352, 150); x.moveTo(378, 150); x.lineTo(400, 150); x.stroke(); x.fillStyle = '#ffb224'; x.beginPath(); x.arc(365, 150, 4, 0, TAU); x.fill();
  dial(515, 150, 64, 'ALT ft', null, null, 10); needle(515, 150, 64, -PI / 2); needle(515, 150, 38, -PI / 2, '#aeb6be');
  face(215, 300, 64); x.strokeStyle = Wt; x.lineWidth = 5; x.beginPath(); x.moveTo(172, 296); x.lineTo(258, 296); x.moveTo(215, 296); x.lineTo(215, 280); x.stroke(); x.fillStyle = '#0b0d0f'; rr(187, 322, 56, 16, 8); x.fill(); x.strokeStyle = '#8b939b'; x.lineWidth = 2; x.stroke(); x.fillStyle = Wt; x.beginPath(); x.arc(215, 330, 6, 0, TAU); x.fill();
  if (!bus) { x.fillStyle = Rd; rr(196, 246, 38, 18, 4); x.fill(); x.fillStyle = '#fff'; F(13, '700'); x.textAlign = 'center'; x.fillText('OFF', 215, 260); }
  face(365, 300, 64); x.fillStyle = Wt; F(17, '700'); x.textAlign = 'center'; [['N', 0], ['E', 1], ['S', 2], ['W', 3]].forEach(q => { const a = (q[1] * 90 - 90) * D2R; x.fillText(q[0], 365 + Math.cos(a) * 44, 306 + Math.sin(a) * 44); }); x.fillStyle = '#ffb224'; x.beginPath(); x.moveTo(365, 244); x.lineTo(358, 258); x.lineTo(372, 258); x.fill(); x.strokeStyle = '#ffb224'; x.lineWidth = 3; x.beginPath(); x.moveTo(365, 280); x.lineTo(365, 322); x.moveTo(350, 300); x.lineTo(380, 300); x.stroke();
  dial(515, 300, 64, 'VSI', null, null, 8); needle(515, 300, 64, PI);
  /* Motorinstrumente */
  dial(735, 300, 76, 'RPM × 100', E.rpm / 3500, [[2100 / 3500, 2700 / 3500, G], [2700 / 3500, 2720 / 3500, Rd]], 7);
  const sm = [['FUEL L', E.fuelL / 106, [[0.06, 1, G], [0, 0.06, Rd]]], ['FUEL R', E.fuelR / 106, [[0.06, 1, G], [0, 0.06, Rd]]], ['OIL °C', E.oilT / 130, [[38 / 130, 118 / 130, G], [118 / 130, 1, Rd]]], ['OIL PSI', E.oilP / 115, [[50 / 115, 90 / 115, G], [0, 20 / 115, Rd]]], ['EGT', E.egt / 900, null], ['FLOW', E.ff / 20, [[0, 0.95, G]]], ['SUCTION', E.suction / 6, [[4.5 / 6, 5.5 / 6, G]]], ['AMP', 0.5 + E.amps / 60, null]];
  sm.forEach((q, i) => dial(875 + (i % 4) * 100, 130 + Math.floor(i / 4) * 112, 43, q[0], q[1], q[2], 4));
  /* Warnleuchten */
  [['FUEL', bus && (E.fuelL < 19 || E.fuelR < 19)], ['OIL PRESS', bus && E.oilP < 20], ['VAC', bus && E.suction < 3], ['VOLTS', E.lowVolts]].forEach((q, i) => { x.fillStyle = q[1] ? (i ? Rd : Yl) : '#33383e'; rr(668 + i * 96, 70, 88, 30, 6); x.fill(); x.fillStyle = q[1] ? '#fff' : '#70787f'; F(14, '700'); x.textAlign = 'center'; x.fillText(q[0], 712 + i * 96, 91); });
  /* Schalterleiste und Zündschloss */
  const sws = [['BAT', E.master], ['ALT', E.alt], ['PUMP', E.pump && E.sys === 'inj'], ['BCN', E.sw.bcn], ['LAND', E.sw.land], ['TAXI', E.sw.taxi], ['NAV', E.sw.nav], ['STROBE', E.sw.strobe], ['PITOT', E.sw.pitot], ['AVN', E.sw.avionics]];
  sws.forEach((q, i) => { const sx = 232 + i * 46; x.fillStyle = q[1] ? (i < 2 ? Rd : '#e9edf1') : '#3a4046'; rr(sx, 430, 30, 44, 6); x.fill(); x.fillStyle = '#aeb6be'; F(11.5); x.textAlign = 'center'; x.fillText(q[0], sx + 15, 494); });
  face(165, 452, 34); x.fillStyle = Wt; F(12); x.textAlign = 'center'; const ka = { OFF: -150, R: -120, L: -90, BOTH: -60, START: -30 }[E.key]; needle(165, 452, 40, ka * D2R, '#f4f6f8'); x.fillStyle = '#aeb6be'; x.fillText('MAGNETOS', 165, 505);
  /* Funkgeräte */
  x.fillStyle = '#121416'; rr(760, 420, 470, 76, 10); x.fill(); const av = bus && E.sw.avionics; x.fillStyle = av ? '#49e08a' : '#26302a'; F(22, '700'); x.textAlign = 'left'; x.fillText(av ? 'COM 118.100   NAV 113.90   XPDR 7000' : '', 780, 468);
  PANEL.tex.needsUpdate = true; dirty = true;
}

/* ---------- Bewegte Teile, die dem Zustand folgen ---------- */
let surfKey = '';
function updateRunVisuals(dt) {
  S.door += clamp((E.doors ? 1 : 0) - S.door, -dt * 1.4, dt * 1.4);
  const key = [E.flap.toFixed(2), E.roll, E.pitch, E.yaw, E.trim, S.door.toFixed(3), E.brake, E.thr.toFixed(3), E.mix.toFixed(3), E.heat, E.sel, Math.round(E.fuelL * 4), Math.round(E.fuelR * 4)].join('|');
  if (key === surfKey) return false; surfKey = key;
  setSurfaces({ flap: E.flap, roll: E.roll, pitch: E.pitch, yaw: E.yaw, trim: E.trim, doors: S.door, brake: E.brake });
  knob.thr.position.x = PANEL.x - 0.04 - 0.055 * (1 - E.thr); knob.mix.position.x = PANEL.x - 0.04 - 0.055 * (1 - E.mix); knob.heat.position.x = PANEL.x - 0.04 - (E.heat ? 0.05 : 0);
  knob.sel.rotation.y = { OFF: PI, LEFT: PI / 2, BOTH: 0, RIGHT: -PI / 2 }[E.sel];
  throttlePlate.rotation.z = (6 + 76 * E.thr) * D2R; heatFlap.rotation.y = E.heat && E.sys === 'carb' ? -1.25 : 0;
  setTank(-1, E.fuelL / 106); setTank(1, E.fuelR / 106);
  return true;
}
