/* Robinson R44, Teil 50: Reiter Run. Zustand, Befehle der Knöpfe, Anzeigen, Meldungen, Diagramme und das Bild der Instrumentenkonsole. */
const E = newState();
let dirty = true;
const S = { skin: 1, cowl: 'on', labels: true, flows: true, motion: 'real', hud: false, pause: false, sel: null, lesson: -1, lblIds: [], disc: null, wake: null, vec: [], chart: null };
const NOTES = {
  st1: 'Master switch on: the battery feeds the bus and the warning lights come on. The clutch is disengaged, so the belts are slack and the starter turns only the engine.',
  st2: 'Mixture full rich and ignition on, after a short prime with the auxiliary fuel pump.',
  st3: 'Ignition switch to START: the starter turns the engine. The rotor stands still.',
  st4: 'The engine fires and idles at about 55 %. The oil pressure must reach 25 psi within 30 seconds. The rotor still stands still.',
  st5: 'CLUTCH switch to ENGAGE: the actuator raises the upper sheave and tightens the belts. The rotor blades must start to turn within 5 seconds. The CLUTCH light stays on while the actuator runs.',
  st6: 'The belts are tight, the CLUTCH light is out: both tachometer needles are together. Warm-up at 60 to 70 % engine RPM.',
  st7: 'Throttle open above 80 % engine RPM: the governor takes over and rolls the throttle on.',
  st8: 'Governor at 102 %, LOW RPM light and horn off: the helicopter is ready to lift off.',
  sd1: 'Collective full down, throttle to 60 to 70 % for the cool-down.',
  sd2: 'Throttle closed, CLUTCH switch to disengage: the actuator slackens the belts.',
  sd3: 'Mixture to idle cut-off: the engine stops. The freewheel lets the rotor run on.',
  sd4: 'At least 30 seconds after the engine has stopped: apply the rotor brake.',
  sd5: 'Rotor stopped. Ignition and master switch off.',
  hyd0: 'HYD switch on the cyclic grip to OFF: the servos have no pressure. The controls still work through the rods, but heavily and with feedback from the rotor.', hyd1: 'Hydraulics on: about 450 to 500 psi carry the control loads.',
  gov0: 'Governor off, GOV OFF light on: the pilot now holds the RPM with the twist grip.', gov1: 'Governor on: it holds 102 % above 80 % engine RPM.',
  thr0: 'Throttle rolled off. The engine slows down at once; the freewheel lets the rotor run on by itself and the needles split.', thr1: 'Throttle open: the governor brings the engine back to 102 % and it drives the rotor again.',
  low: 'Rotor below 97 %: LOW RPM light and horn. Roll the throttle on and lower the collective.',
  au0: 'Cruise at 80 knots, 500 feet above the ground.', au1: 'The engine stops. The nose yaws left and the rotor RPM starts to fall.',
  au2: 'Collective down at once: this stops the RPM decay. Right pedal keeps the nose straight.', au3: 'Steady autorotation at about 70 knots. The air flows up through the rotor and keeps it turning.',
  au4: 'Flare at about 40 feet: aft cyclic trades speed for a lower rate of descent and more rotor RPM.', au5: 'At about 8 feet: level the skids.', au6: 'Raised collective uses the energy stored in the rotor for a soft touchdown. The horn is normal here.',
  vr0: 'Power is on, airspeed almost zero, and the rate of descent grows beyond 300 feet per minute.', vr1: 'Vortex ring state: the rotor descends into its own downwash. More collective only feeds the ring, and the helicopter shakes and sinks faster.',
  vr2: 'Forward cyclic and a little less power: the rotor flies out of its own wake, then climbs away.',
  lg0: 'Cruise at 90 knots, 1 g: the rotor carries the weight.', lg1: 'Forward cyclic: the helicopter gets light. The rotor thrust is almost gone, but the tail rotor still pushes and rolls the fuselage to the right.',
  lg2: 'Right roll at low g. Left cyclic would only tilt the disc, not the fuselage, until the hub hits the mast: mast bumping.', lg3: 'Gentle aft cyclic first: the rotor carries weight again.', lg4: 'Loaded again. Now, and only now, left cyclic levels the helicopter.',
  h1: 'Hover at 3 feet, in ground effect.', h2: 'Hover at 50 feet, out of ground effect: same weight, but clearly more power.'
};
const noteText = () => NOTES[E.note] || '';

/* ---------- Befehle für Knöpfe in Lektionen ---------- */
const ACT = {
  preset(a) { runPreset(a); }, seq(a) { runSeq(E, a); if (S.motion !== 'real') S.motion = 'real'; },
  motion(a) { S.motion = a; }, view(a) { goView(a); }, tab(a) { Rahmen.show(a); },
  cowl(a) { S.cowl = a; S.skin = a === 'glass' ? 0.12 : 1; applyVis(); syncView(); }, skin(a) { S.skin = +a; applyVis(); syncView(); },
  mode(a, b) { E.seq = null; if (a === 'auto') startAuto(); else setMode(E, a, b == null ? undefined : +b); if (a === 'hover') say(E, +b > 8 ? 'h2' : 'h1'); if (a === 'cruise') E.note = null; },
  v(a) { if (E.mode !== 'cruise') setMode(E, 'cruise', +a); E.tV = +a * KT; },
  coll(a) { E.tColl = +a; }, cyc(a, b) { E.tLon = +a; E.tLat = +b; }, ped(a) { E.tPed = +a; },
  disc(a) { S.disc = a === 'off' ? null : a; }, wake(a) { S.wake = a === 'off' ? null : a; },
  hyd(a) { E.hyd = a === '1'; say(E, 'hyd' + a); }, gov(a) { E.gov = a === '1'; say(E, 'gov' + a); },
  thr(a) { E.seq = null; E.thr = +a; if (+a < 0.1) { say(E, 'thr0'); } else { E.gov = true; say(E, 'thr1'); } },
  clutch(a) { E.seq = null; E.clutch = a === '1'; if (a === '1') say(E, 'st5'); },
  vrs(a) { if (a === '1') setMode(E, 'vrs'); else { if (E.mode !== 'vrs') setMode(E, 'vrs'); E.phase = 'exit'; E.tAuto = 0; say(E, 'vr2'); } },
  lowg(a) { if (E.mode !== 'lowg' || a === '0') setMode(E, 'lowg'); if (a === 'push') { E.phase = 'push'; say(E, 'lg1'); } if (a === 'reload') { if (E.rol < 5) E.rol = 20; E.phase = 'reload'; say(E, 'lg3'); } },
  tank(a) { if (a === 'full') { E.main = 29.5; E.aux = 17; } else if (a === 'half') { E.main = 29.5; E.aux = 3; } else { E.aux = 0; E.main = 2.5; } },
  lights(a) { E.master = true; E.lights = a === '1'; E.land = a === '1'; }, doors(a) { E.doors = +a; }, alt(a) { E.alt = a === '1'; },
  vec(a) { S.vec = a === 'off' ? [] : a.split('+'); }, ghost(a, b) { byId[a].ghost = b === '1'; applyVis(); }
};
function act(cmd) { const q = cmd.split(':'); if (ACT[q[0]]) ACT[q[0]](q[1], q[2]); dirty = true; syncRun(true); }
/* Welcher Knopf einer Lektion gilt gerade? */
function isActive(c) {
  const q = c.split(':'), a = q[1], n = (x, y) => Math.abs(x - y) < 0.01;
  switch (q[0]) {
    case 'cowl': return S.cowl === a; case 'disc': return (S.disc || 'off') === a; case 'wake': return (S.wake ? 'auto' : 'off') === a; case 'motion': return S.motion === a; case 'doors': return E.doors === +a;
    case 'gov': return E.gov === (a === '1'); case 'hyd': return E.hyd === (a === '1'); case 'alt': return E.alt === (a === '1'); case 'lights': return E.land === (a === '1');
    case 'v': return E.mode === 'cruise' && Math.abs(E.tV / KT - a) < 0.6; case 'mode': return a === 'hover' && E.mode === 'hover' && Math.abs(E.tH - q[2]) < 0.1; case 'ped': return n(E.tPed, +a); case 'coll': return n(E.tColl, +a); case 'cyc': return n(E.tLon, +a) && n(E.tLat, +q[2]);
    case 'thr': return E.running && !E.seq && (a < 0.1 ? E.thr < 0.1 : E.thr > 0.3); case 'seq': return !!E.seq && E.seq.k === a; case 'tank': return a === 'low' ? E.main < 3 : a === 'half' ? E.main > 3 && E.aux < 4 : E.aux > 16; case 'ghost': return byId[a].ghost === (q[2] === '1');
    case 'vrs': return a === '1' ? E.phase === 'vrs' || E.phase === 'enter' : E.phase === 'exit'; case 'lowg': return a === 'push' ? E.phase === 'push' || E.phase === 'held' : E.phase === 'reload';
  } return false;
}
/* Weg der Autorotation vorausrechnen, damit die Landung auf dem Heliport endet */
let landX = 0;
function startAuto() { setMode(E, 'auto'); E.x = 0; const c = Object.assign({}, E); for (let i = 0; i < 60 * 90 && !(c.phase === 'down' && c.V < 0.05); i++) stepSim(c, 1 / 60); landX = c.x; TRACE.length = 0; E.traceT = 0; }
const TRACE = [];                                         // Rotordrehzahl, Höhe und Fahrt der laufenden Autorotation

/* ---------- Anzeigen ---------- */
const GAUGES = [
  ['eng', 'Engine', '%', 0, 112, [101, 102.5], 103, v => Math.round(v)], ['rot', 'Rotor', '%', 0, 112, [90, 108], 109, v => Math.round(v)], ['map', 'MAP', 'inHg', 10, 30, null, null, v => v.toFixed(1)],
  ['P', 'Power', 'hp', 0, 260, [0, 205], 246, v => Math.round(v)], ['kt', 'Speed', 'kt', 0, 140, null, 130, v => Math.round(v)], ['ft', 'Height', 'ft', 0, 1000, null, null, v => v < 10 ? v.toFixed(1) : Math.round(v)]
];
const CHIPS = [['clutch', 'CLUTCH'], ['rpm', 'LOW RPM', 1], ['horn', 'Horn', 1], ['oil', 'OIL', 1], ['alt', 'ALT', 1], ['gov', 'GOV OFF', 1], ['hyd', 'HYD', 1], ['brake', 'BRAKE', 1], ['fuel', 'LOW FUEL', 1], ['starter', 'STARTER ON', 1]];
const gEl = {}, cEl = {};
const val = k => k === 'kt' ? E.V / KT : k === 'ft' ? E.h / FT : E[k];
function buildRun() {
  GAUGES.forEach(g => { const d = document.createElement('div'), sp = g[4] - g[3]; d.className = 'gz'; d.innerHTML = '<span class="gl">' + g[1] + '<small>' + g[2] + '</small></span><b class="gv">0</b><div class="gb">' + (g[5] ? '<s style="left:' + ((g[5][0] - g[3]) / sp * 100) + '%;width:' + ((g[5][1] - g[5][0]) / sp * 100) + '%"></s>' : '') + '<i></i>' + (g[6] ? '<u style="left:' + ((g[6] - g[3]) / sp * 100) + '%"></u>' : '') + '</div>'; $('gauges').appendChild(d); gEl[g[0]] = { d: d, v: d.querySelector('.gv'), i: d.querySelector('i'), g: g }; });
  CHIPS.forEach(c => { const s = document.createElement('span'); s.textContent = c[1]; $('chips').appendChild(s); cEl[c[0]] = s; });
  const seg = (id, key, fn) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; fn(b.dataset[key]); dirty = true; syncRun(true); });
  seg('modeSeg', 'm', v => { S.vec = []; S.lblIds = []; if (S.cowl === 'off') { S.cowl = 'on'; S.skin = 1; } parts.forEach(p => { p.on = true; p.ghost = false; }); if (S.disc === 'auto') S.disc = null; applyVis(); syncView(); if (v === 'ground') { const r = E.running; setMode(E, 'ground'); if (r) runNow(E); say(E, r ? 'st8' : null); S.wake = null; goView('home'); } else if (v === 'hover') { act('mode:hover:' + (+$('hgt').value * FT)); S.wake = 'auto'; goView('home'); } else if (v === 'cruise') { act('mode:cruise:' + $('spd').value); S.wake = 'auto'; goView('home'); } else if (v === 'auto') { act('mode:auto'); S.wake = 'auto'; goView('home'); } });
  seg('motSeg', 'm', v => { S.motion = v; }); seg('discSeg', 'd', v => { S.disc = v === 'off' ? null : v; });
  const rng = (id, fn) => $(id).addEventListener('input', e => { fn(+e.target.value); dirty = true; syncRun(true); });
  rng('coll', v => { E.tColl = v / 100; }); rng('lon', v => { E.tLon = v / 100; }); rng('lat', v => { E.tLat = v / 100; }); rng('ped', v => { E.tPed = v / 100; });
  rng('thr', v => { E.seq = null; E.thr = v / 100 * 0.42; }); rng('hgt', v => { if (E.mode === 'hover') E.tH = v * FT; }); rng('spd', v => { if (E.mode === 'cruise') E.tV = v * KT; });
  const chk = (id, fn) => $(id).addEventListener('change', e => { fn(e.target.checked); dirty = true; syncRun(true); });
  chk('gov', v => { E.gov = v; say(E, v ? 'gov1' : 'gov0'); }); chk('hydS', v => { E.hyd = v; say(E, v ? 'hyd1' : 'hyd0'); }); chk('lgt', v => { E.master = E.master || v; E.lights = E.land = v; }); chk('doorS', v => { E.doors = v ? 1 : 0; }); chk('airS', v => { S.wake = v ? 'auto' : null; });
  $('startBtn').addEventListener('click', () => { runSeq(E, E.running || (E.seq && E.seq.k === 'start') ? 'stop' : 'start'); S.motion = 'real'; dirty = true; syncRun(true); });
  $('readyBtn').addEventListener('click', () => { const v = E.lights; allOff(E); runNow(E); E.lights = v; E.thr = 0.4; say(E, 'st8'); dirty = true; syncRun(true); });
  $('hud').innerHTML = '<h4><b id="hudT"></b><span id="hudS"></span></h4><div class="cyl"><b>ENG</b><i><u id="hbE"></u></i><em id="hvE"></em></div><div class="cyl"><b>ROT</b><i><u id="hbR"></u></i><em id="hvR"></em></div><div class="hleg" id="hudL"></div><p id="hudSt"></p>';
}
const pct = (el, f) => { el.style.width = clamp(f, 0, 1) * 100 + '%'; };
const setSeg = (id, key, v) => $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset[key] === String(v) ? 'true' : 'false'));
const setRange = (id, v) => { const el = $(id); if (document.activeElement !== el && +el.value !== v) el.value = v; };
const MODEN = { ground: 'On the ground', hover: 'Hover', cruise: 'Cruise', auto: 'Autorotation', glide: 'Autorotation', vrs: 'Descent with power', lowg: 'Low-g demonstration' };
const DISCL = {
  speed: [['#2f6fe0', 'slow'], ['#35c46a', ''], ['#ffb224', ''], ['#f0563c', 'fast']], aoa: [['#2f9bff', 'small angle'], ['#35c46a', ''], ['#ffb224', 'large'], ['#e5322d', 'stall'], ['#5a6472', 'reverse flow']],
  auto: [['#5a6472', 'stall'], ['#35c46a', 'driving'], ['#2f9bff', 'driven']]
};
let runT = 0, lastNote = -1;
function syncRun(force) {
  const now = performance.now(); if (!force && now - runT < 100) return; runT = now;
  for (const k in gEl) { const q = gEl[k], g = q.g, v = val(k); q.v.textContent = g[7](v); pct(q.i, (v - g[3]) / (g[4] - g[3])); q.d.classList.toggle('warn', (g[6] != null && v > g[6]) || (k === 'rot' && E.master && v < 97 && v > 1)); }
  const L = lamps(E); L.horn = horn(E) && !E.seq; CHIPS.forEach(c => { cEl[c[0]].className = L[c[0]] ? (c[2] ? 'on w' : 'on') : ''; });
  if (E.mode === 'ground' && !E.seq && E.running && E.eng > 60 && E.rot < 97 && E.rot > 80 && E.belt > 0.9 && E.thr > 0.3) say(E, 'low');
  const ph = $('phase'); ph.textContent = E.starter ? 'Cranking' : E.mode === 'glide' ? 'Engine off' : E.fail ? 'Engine failed' : E.running ? 'Running' : E.rot > 1 ? 'Rotor running down' : 'Off'; ph.className = 'pill' + (E.starter ? ' start' : E.fail ? ' bad' : E.running ? ' run' : '');
  const st = E.running || (E.seq && E.seq.k === 'start'); $('startBtn').textContent = st ? 'Shut down' : 'Start engine and rotor'; $('readyBtn').disabled = E.running && E.rot > 100 && E.mode === 'ground' && !E.seq;
  if (E.noteN !== lastNote || force) { lastNote = E.noteN; const t = noteText(); $('runNote').textContent = t; document.querySelectorAll('[data-note]').forEach(n => { n.textContent = t; }); }
  setSeg('modeSeg', 'm', E.mode); setSeg('motSeg', 'm', S.motion); setSeg('discSeg', 'd', S.disc || 'off');
  const gnd = E.mode === 'ground', hov = E.mode === 'hover'; $('grpG').hidden = !gnd; $('grpC').hidden = !(gnd || hov); $('grpH').hidden = !hov; $('grpV').hidden = E.mode !== 'cruise';
  setRange('coll', Math.round(E.tColl * 100)); setRange('lon', Math.round(E.tLon * 100)); setRange('lat', Math.round(E.tLat * 100)); setRange('ped', Math.round(E.tPed * 100)); setRange('thr', Math.round(E.thr / 0.42 * 100)); if (hov) setRange('hgt', Math.round(E.tH / FT)); if (E.mode === 'cruise') setRange('spd', Math.round(E.tV / KT));
  const dir = (v, a, b) => Math.abs(v) < 0.02 ? 'neutral' : Math.round(Math.abs(v) * 100) + ' % ' + (v > 0 ? a : b);
  $('collOut').textContent = E.tColl < 0.02 ? 'full down' : Math.round(E.tColl * 100) + ' %'; $('lonOut').textContent = dir(E.tLon, 'forward', 'aft'); $('latOut').textContent = dir(E.tLat, 'right', 'left'); $('pedOut').textContent = dir(E.tPed, 'right', 'left');
  $('thrOut').textContent = E.gov && E.eng > 80 && E.thr >= 0.3 ? 'governor holds 102 %' : E.thr < 0.02 ? 'idle' : Math.round(E.thr / 0.42 * 100) + ' %'; $('hgtOut').textContent = Math.round(E.tH / FT) + ' ft'; $('spdOut').textContent = Math.round(E.tV / KT) + ' kt';
  $('gov').checked = E.gov; $('hydS').checked = E.hyd; $('lgt').checked = E.lights; $('doorS').checked = E.doors > 0.5; $('airS').checked = !!S.wake;
  if (LES && S.lesson >= 0) LES.refresh();
  const hud = $('hud'); hud.hidden = !S.hud;
  if (S.hud) {
    $('hudT').textContent = E.mode === 'ground' ? (E.rot > 1 ? 'On the ground' : 'Parked') : MODEN[E.mode]; $('hudS').textContent = E.mode === 'ground' ? '' : E.mode === 'hover' ? Math.round(E.h / FT) + ' ft' : Math.round(E.V / KT) + ' kt';
    pct($('hbE'), E.eng / 110); pct($('hbR'), E.rot / 110); $('hvE').textContent = Math.round(E.eng) + ' %'; $('hvR').textContent = Math.round(E.rot) + ' %'; $('hbR').parentNode.parentNode.style.setProperty('--c', E.rot > 1 && E.rot < 97 && E.master ? '#ff6b52' : '#35c46a'); $('hbE').parentNode.parentNode.style.setProperty('--c', '#56c2f0');
    const lg = S.disc ? DISCL[S.disc].map(q => '<span><i style="background:' + q[0] + '"></i>' + q[1] + '</span>').join('') : ''; if ($('hudL').dataset.k !== (S.disc || '')) { $('hudL').innerHTML = lg; $('hudL').dataset.k = S.disc || ''; }
    const w = []; if (E.mode !== 'ground' && !E.fail && E.mode !== 'vrs' && E.mode !== 'lowg') w.push(Math.round(E.P) + ' hp'); if (E.mode === 'auto' || E.mode === 'vrs' || E.mode === 'glide') { if (E.mode !== 'glide') w.push(Math.round(E.h / FT) + ' ft'); w.push(Math.round(-E.vs / FT * 60 / 50) * 50 + ' ft/min down'); } if (E.mode === 'lowg') w.push(E.n.toFixed(1) + ' g'); if (L.clutch) w.push('CLUTCH'); if (L.hyd) w.push('HYD'); if (L.gov) w.push('GOV OFF'); if (horn(E) && !E.seq) w.push('LOW RPM, horn'); if (S.pause) w.push('Paused'); $('hudSt').textContent = w.join(' · ');
  }
}

/* ---------- Diagramme ---------- */
let TH = null;
function theme() { if (!TH) { const c = getComputedStyle(document.documentElement), g = k => c.getPropertyValue(k).trim(); TH = { text: g('--ar-text'), muted: g('--ar-muted'), border: g('--ar-border'), prim: g('--ar-primary'), bad: g('--ar-bad'), good: g('--ar-good') }; } return TH; }
(function () { const f = () => { TH = null; dirty = true; }; matchMedia('(prefers-color-scheme:dark)').addEventListener('change', f); new MutationObserver(f).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); })();
const fnt = (x, k, s, b) => { x.font = (b ? '600 ' : '') + s * k + 'px Inter, system-ui, sans-serif'; };
/* Leistungsbedarf über der Fahrt, mit den Anteilen und dem Punkt des Hubschraubers */
function drawPow(c) {
  const x = c.getContext('2d'), W = c.width, H = c.height, t = theme(), k = W / 320, L = 34 * k, R = 8 * k, Tp = 12 * k, B = 28 * k, X = v => L + v / 130 * (W - L - R), Y = p => H - B - p / 280 * (H - B - Tp);
  x.clearRect(0, 0, W, H); fnt(x, k, 10.5); x.lineWidth = k; x.strokeStyle = t.border; x.fillStyle = t.muted; x.textAlign = 'right'; x.textBaseline = 'middle';
  [0, 100, 200].forEach(p => { x.beginPath(); x.moveTo(L, Y(p)); x.lineTo(W - R, Y(p)); x.stroke(); x.fillText(p, L - 5 * k, Y(p)); }); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; [0, 40, 80, 120].forEach(v => x.fillText(v, X(v), H - 15 * k)); x.fillText('airspeed, kt', X(65), H - 3 * k);
  x.save(); x.translate(8 * k, H / 2 - 8 * k); x.rotate(-PI / 2); x.fillText('power, hp', 0, 0); x.restore();
  x.setLineDash([4 * k, 3 * k]); x.strokeStyle = t.bad; x.beginPath(); x.moveTo(L, Y(205)); x.lineTo(W - R, Y(205)); x.stroke(); x.setLineDash([]); x.fillStyle = t.bad; x.textAlign = 'right'; x.fillText('205 hp max continuous', W - R, Y(205) - 5 * k);
  const cur = (fn, col, w) => { x.strokeStyle = col; x.lineWidth = w * k; x.beginPath(); for (let v = 0; v <= 125; v += 2.5) { const q = Y(fn(power(v * KT))); v ? x.lineTo(X(v), q) : x.moveTo(X(v), q); } x.stroke(); };
  cur(p => p.ind, '#3aa0f0', 1.8); cur(p => p.prof, '#f5a623', 1.8); cur(p => p.par, '#e5532d', 1.8); cur(p => p.tot, t.text, 2.8);
  if (E.mode === 'hover' || E.mode === 'cruise' || (E.mode === 'auto' && !E.fail)) { const v = E.V / KT; x.fillStyle = t.prim; x.beginPath(); x.arc(X(v), Y(E.P), 6 * k, 0, TAU); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 1.6 * k; x.stroke(); }
}
/* Verlauf der Autorotation: Rotordrehzahl und Höhe über der Zeit */
function drawTrace(c) {
  const x = c.getContext('2d'), W = c.width, H = c.height, t = theme(), k = W / 320, L = 32 * k, R = 32 * k, Tp = 20 * k, B = 24 * k, T1 = 32, X = s => L + s / T1 * (W - L - R), Y = p => H - B - (p - 60) / 60 * (H - B - Tp), Yh = h => H - B - h / 600 * (H - B - Tp);
  x.clearRect(0, 0, W, H); x.fillStyle = 'rgba(53,196,106,.16)'; x.fillRect(L, Y(108), W - L - R, Y(90) - Y(108)); fnt(x, k, 10.5); x.lineWidth = k; x.strokeStyle = t.border; x.fillStyle = '#2c9d55'; x.textAlign = 'right'; x.textBaseline = 'middle';
  [60, 80, 90, 100, 108].forEach(p => { x.beginPath(); x.moveTo(L, Y(p)); x.lineTo(W - R, Y(p)); x.stroke(); x.fillText(p, L - 4 * k, Y(p)); }); x.fillStyle = '#3a8fd8'; x.textAlign = 'left'; [0, 200, 400].forEach(h => x.fillText(h, W - R + 4 * k, Yh(h))); x.textBaseline = 'alphabetic'; x.fillStyle = '#2c9d55'; x.fillText('rotor RPM, %', L, 12 * k); x.textAlign = 'right'; x.fillStyle = '#3a8fd8'; x.fillText('height, ft', W - R, 12 * k); x.fillStyle = t.muted; x.textAlign = 'center'; [0, 10, 20, 30].forEach(s => x.fillText(s + ' s', X(s), H - 8 * k));
  const ln = (i, f, col) => { x.strokeStyle = col; x.lineWidth = 2.4 * k; x.beginPath(); TRACE.forEach((p, j) => { const a = X(p[0]), b = clamp(f(p[i]), Tp, H - B); j ? x.lineTo(a, b) : x.moveTo(a, b); }); x.stroke(); }; x.save(); x.beginPath(); x.rect(L, 0, W - L - R, H); x.clip(); ln(2, Yh, '#3a8fd8'); ln(1, Y, '#35c46a'); x.restore();
}
/* Höhen-Fahrt-Diagramm, nur schematisch */
function drawHV(c) {
  const x = c.getContext('2d'), W = c.width, H = c.height, t = theme(), k = W / 320, L = 14 * k, R = 8 * k, Tp = 14 * k, B = 24 * k, X = v => L + 18 * k + v / 110 * (W - L - R - 18 * k), Y = h => H - B - h / 560 * (H - B - Tp);
  x.clearRect(0, 0, W, H); x.fillStyle = 'rgba(229,83,45,.26)'; x.strokeStyle = t.bad; x.lineWidth = 1.8 * k;
  x.beginPath(); x.moveTo(X(0), Y(430)); x.bezierCurveTo(X(16), Y(400), X(48), Y(210), X(50), Y(120)); x.bezierCurveTo(X(50), Y(66), X(24), Y(34), X(0), Y(16)); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.moveTo(X(62), Y(0)); x.bezierCurveTo(X(66), Y(18), X(80), Y(24), X(110), Y(24)); x.lineTo(X(110), Y(0)); x.closePath(); x.fill(); x.stroke();
  x.strokeStyle = t.good; x.lineWidth = 2.6 * k; x.setLineDash([6 * k, 4 * k]); x.beginPath(); x.moveTo(X(0), Y(7)); x.lineTo(X(38), Y(12)); x.bezierCurveTo(X(52), Y(24), X(57), Y(80), X(60), Y(540)); x.stroke(); x.setLineDash([]);
  x.strokeStyle = t.muted; x.lineWidth = k; x.beginPath(); x.moveTo(X(0), Tp); x.lineTo(X(0), Y(0)); x.lineTo(W - R, Y(0)); x.stroke(); fnt(x, k, 10.5); x.fillStyle = t.muted; x.textAlign = 'center'; x.fillText('airspeed', X(55), H - 8 * k); x.save(); x.translate(10 * k, H / 2); x.rotate(-PI / 2); x.fillText('height above ground', 0, 0); x.restore(); x.textAlign = 'left'; fnt(x, k, 11, 1); x.fillStyle = t.text; x.fillText('Avoid', X(12), Y(190)); x.fillStyle = t.good; x.fillText('Take-off profile', X(63), Y(330));
}
/* Doppeldrehzahlmesser: E links, R rechts */
function drawTach(c) {
  const x = c.getContext('2d'), W = c.width, H = c.height, t = theme(), k = W / 320, bar = (cx, lab, v, g) => { const y0 = H - 26 * k, y1 = 16 * k, Y = p => y0 + (y1 - y0) * clamp((p - 50) / 65, 0, 1), w = 34 * k; x.fillStyle = t.border; x.fillRect(cx - w / 2, y1, w, y0 - y1); x.fillStyle = 'rgba(53,196,106,.55)'; x.fillRect(cx - w / 2, Y(g[1]), w, Y(g[0]) - Y(g[1])); x.strokeStyle = t.bad; x.lineWidth = 2.4 * k; g.forEach(p => { x.beginPath(); x.moveTo(cx - w / 2 - 3 * k, Y(p)); x.lineTo(cx + w / 2 + 3 * k, Y(p)); x.stroke(); }); fnt(x, k, 10.5); x.fillStyle = t.muted; x.textAlign = 'right'; x.textBaseline = 'middle'; [60, 70, 80, 90, 100, 110].forEach(p => x.fillText(p, cx - w / 2 - 8 * k, Y(p))); x.fillStyle = t.text; x.beginPath(); x.moveTo(cx + 4 * k, Y(v)); x.lineTo(cx + w / 2 + 10 * k, Y(v) - 6 * k); x.lineTo(cx + w / 2 + 10 * k, Y(v) + 6 * k); x.fill(); x.fillRect(cx - w / 2, Y(v) - 1.5 * k, w, 3 * k); x.textBaseline = 'alphabetic'; x.textAlign = 'center'; fnt(x, k, 12, 1); x.fillText(lab + ' ' + Math.round(v) + ' %', cx, H - 8 * k); };
  x.clearRect(0, 0, W, H); bar(W * 0.3, 'Engine', E.eng, [101, 102]); bar(W * 0.74, 'Rotor', E.rot, [90, 108]);
}
let chartT = 0;
function drawCharts(force) { const now = performance.now(); if (!force && now - chartT < 80) return; chartT = now; [['.powc', drawPow], ['.trcc', drawTrace], ['.hvc', drawHV], ['.tacc', drawTach]].forEach(q => document.querySelectorAll(q[0]).forEach(c => { if (c.offsetParent !== null) q[1](c); })); }

/* ---------- Instrumentenkonsole im Modell: oben der Kopf (Bildteil 0 bis 564), unten der Sockel (573 bis 896) ---------- */
let panelT = 0, panelKey = '';
function drawPanel(force) {
  const now = performance.now(); if (!force && now - panelT < 160) return; const L = lamps(E);
  const key = [Math.round(E.eng * 2), Math.round(E.rot * 2), Math.round(E.map * 4), Math.round(E.V), Math.round(E.h * 2), Math.round(E.vs * 4), Math.round(E.main * 2), Math.round(E.aux * 2), Math.round(E.pit), Math.round(E.rol), E.clutch, JSON.stringify(L), E.lights, E.land, E.ign].join('|'); if (!force && key === panelKey) return; panelKey = key; panelT = now;
  const x = PANEL.cv.getContext('2d'), W = 768, F = (s, w) => { x.font = (w || '600') + ' ' + s + 'px Inter, "Segoe UI", system-ui, sans-serif'; }, rr = (a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
  const G = '#35c46a', Wt = '#e9edf1', Yl = '#f1c232', Rd = '#e0443a'; x.fillStyle = '#1b1e22'; x.fillRect(0, 0, W, 896);
  const lt = [['OIL', L.oil, Rd], ['MR TEMP', 0, Rd], ['MR CHIP', 0, Yl], ['TR CHIP', 0, Yl], ['CLUTCH', L.clutch, Yl], ['ALT', L.alt, Rd], ['LOW FUEL', L.fuel, Yl], ['LOW RPM', L.rpm, Rd], ['BRAKE', L.brake, Yl], ['STARTER', L.starter, Yl], ['GOV OFF', L.gov, Yl], ['HYD', L.hyd, Rd]];
  lt.forEach((q, i) => { const a = 44 + (i % 6) * 115, b = 14 + Math.floor(i / 6) * 34; x.fillStyle = q[1] ? q[2] : '#2d3238'; rr(a, b, 106, 28, 5); x.fill(); x.fillStyle = q[1] ? '#1a1204' : '#7b858f'; F(17, '700'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(q[0], a + 53, b + 15); });
  const ang = f => (135 + 270 * clamp(f, 0, 1)) * D2R, face = (a, b, r) => { x.fillStyle = '#08090b'; x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); x.strokeStyle = '#505962'; x.lineWidth = 4; x.stroke(); };
  const ndl = (a, b, r, w, col) => { x.strokeStyle = col || '#f4f6f8'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(a - Math.cos(w) * r * 0.12, b - Math.sin(w) * r * 0.12); x.lineTo(a + Math.cos(w) * r * 0.78, b + Math.sin(w) * r * 0.78); x.stroke(); };
  const dial = (a, b, r, lab, f, arcs, nums) => { face(a, b, r); (arcs || []).forEach(q => { x.strokeStyle = q[2]; x.lineWidth = r * 0.09; x.lineCap = 'butt'; x.beginPath(); x.arc(a, b, r * 0.88, ang(q[0]), ang(q[1])); x.stroke(); }); const n = nums ? nums.length - 1 : 8; x.fillStyle = Wt; F(r * 0.19); for (let i = 0; i <= n; i++) { const w = ang(i / n); x.strokeStyle = Wt; x.lineWidth = 2; x.beginPath(); x.moveTo(a + Math.cos(w) * r * 0.76, b + Math.sin(w) * r * 0.76); x.lineTo(a + Math.cos(w) * r * 0.84, b + Math.sin(w) * r * 0.84); x.stroke(); if (nums) x.fillText(nums[i], a + Math.cos(w) * r * 0.58, b + Math.sin(w) * r * 0.58); } x.fillStyle = '#b9c1c9'; F(Math.max(12, r * 0.17)); x.fillText(lab, a, b + r * 0.72); if (f != null) ndl(a, b, r, ang(f)); };
  /* obere Reihe: Höhe-Steigen, Horizont, Fahrt; mittlere: Ladedruck, Doppeldrehzahl, Höhe */
  dial(146, 184, 94, 'VERT SPEED', 0.5 + clamp(E.vs / FT * 60 / 2000, -1, 1) * 0.5, null, ['20', '10', '0', '10', '20']);
  face(384, 184, 94); x.save(); x.beginPath(); x.arc(384, 184, 86, 0, TAU); x.clip(); x.translate(384, 184); x.rotate(-E.rol * D2R); x.translate(0, E.pit * 2.6); x.fillStyle = '#3d8fd6'; x.fillRect(-160, -200, 320, 200); x.fillStyle = '#7a5230'; x.fillRect(-160, 0, 320, 200); x.fillStyle = '#fff'; x.fillRect(-160, -1.5, 320, 3); x.restore(); x.strokeStyle = '#ffb224'; x.lineWidth = 6; x.beginPath(); x.moveTo(330, 184); x.lineTo(364, 184); x.moveTo(404, 184); x.lineTo(438, 184); x.stroke();
  dial(622, 184, 94, 'KNOTS', E.V / KT / 150, [[0, 130 / 150, G], [130 / 150, 0.875, Rd]], ['0', '30', '60', '90', '120', '150']);
  dial(146, 396, 94, 'MANIFOLD inHg', (E.map - 10) / 25, [[0.2, 0.55, G], [0.55, 0.66, Yl]], ['10', '15', '20', '25', '30', '35']);
  face(384, 396, 94); { const Y = p => 476 - (clamp(p, 50, 110) - 50) / 60 * 160; [[352, E.eng, [101, 102]], [416, E.rot, [90, 108]]].forEach((q, i) => { x.fillStyle = '#2a2f35'; x.fillRect(q[0] - 6, 316, 12, 160); x.fillStyle = G; x.fillRect(q[0] - 6, Y(q[2][1]), 12, Math.max(5, Y(q[2][0]) - Y(q[2][1]))); x.fillStyle = Wt; const s = i ? 1 : -1; x.beginPath(); x.moveTo(q[0] - s * 4, Y(q[1])); x.lineTo(q[0] + s * 22, Y(q[1]) - 9); x.lineTo(q[0] + s * 22, Y(q[1]) + 9); x.fill(); F(19, '700'); x.fillText('ER'[i], q[0], 304); }); x.fillStyle = Wt; F(15); [60, 80, 100].forEach(p => x.fillText(p, 384, Y(p))); }
  { const ft = E.h / FT + 1000; dial(622, 396, 94, 'ALT ft', null, null, null); ndl(622, 396, 52, -PI / 2 + ft / 10000 * TAU, '#aeb6be'); ndl(622, 396, 94, -PI / 2 + (ft % 1000) / 1000 * TAU); }
  [['OIL P', E.eng > 5 ? 0.62 * Math.min(1, E.eng / 55) : 0], ['OIL T', E.running ? 0.55 : 0.1], ['MAIN', E.master ? E.main / 29.5 : 0], ['AUX', E.master ? E.aux / 17 : 0], ['CHT', E.running ? 0.5 : 0.08], ['AMP', E.master ? (E.eng > 50 && E.alt ? 0.58 : 0.4) : 0.5]].forEach((q, i) => { const a = 56 + i * 112; x.fillStyle = '#08090b'; rr(a, 506, 96, 50, 7); x.fill(); x.fillStyle = '#2f353c'; x.fillRect(a + 8, 534, 80, 10); x.fillStyle = (q[0] === 'MAIN' && L.fuel) || (q[0] === 'OIL P' && L.oil) ? Rd : G; x.fillRect(a + 8, 534, 80 * clamp(q[1], 0, 1), 10); x.fillStyle = '#b9c1c9'; F(15); x.fillText(q[0], a + 48, 520); });
  /* Sockel: Schalter, Zündschloss, Funk */
  x.fillStyle = '#23272c'; rr(170, 590, 428, 290, 14); x.fill(); x.fillStyle = '#0a0d0c'; rr(200, 606, 368, 62, 8); x.fill(); if (E.master) { x.fillStyle = '#49e08a'; F(30, '700'); x.textAlign = 'left'; x.fillText('118.100   121.500', 222, 640); x.textAlign = 'center'; }
  [['CLUTCH', E.clutch, 1], ['ALT', E.alt && E.master], ['MASTER', E.master, 2], ['STROBE', E.lights], ['NAV', E.lights], ['PANEL', E.lights]].forEach((q, i) => { const a = 206 + (i % 3) * 126, b = 690 + Math.floor(i / 3) * 72; x.fillStyle = '#3a4046'; rr(a + 34, b, 40, 40, 6); x.fill(); x.fillStyle = q[1] ? (q[2] ? Rd : '#e9edf1') : '#6a737c'; rr(a + 44, q[1] ? b - 4 : b + 18, 20, 26, 5); x.fill(); x.fillStyle = '#b9c1c9'; F(15); x.fillText(q[0], a + 54, b + 54); });
  face(258, 850, 22); ndl(258, 850, 24, (E.starter ? 0 : E.ign ? -40 : -140) * D2R); x.fillStyle = '#b9c1c9'; F(14); x.fillText('IGNITION', 330, 850); x.fillStyle = E.mix ? Rd : '#7a2a24'; x.beginPath(); x.arc(470, 850, 16, 0, TAU); x.fill(); x.fillStyle = '#b9c1c9'; x.fillText('MIXTURE', 530, 850);
  PANEL.tex.needsUpdate = true; dirty = true;
}
