// Start: Ort wählen, Zeit, Kameras, Schilder, Werte, Bedienung, hell/dunkel, Grösse, Bildschleife.
let simT = 0, uiDirty = true, lastPanel = 0;
function setPlace(p, view) {
  const ch = S.place !== p; S.place = p; const air = p === 'air', sky = p === 'sky', lab = p === 'lab', ramp = p === 'ramp';
  HALL.visible = lab; APRON.visible = RMP.visible = ramp; CBG.visible = sky; CLOUDS.g.visible = air; ACG.visible = !lab; SKY.visible = !lab; WICKG.visible = true;
  skyU.uMode.value = sky ? 2 : ramp ? 1 : 0; skyU.uFd.value.set(0.5, 0.6, 0.2).normalize(); scene.fog = ramp ? RFOG : null;
  ACG.scale.setScalar(sky ? 0.62 : 1); if (sky) ACG.position.set(20, S.kft * HK - 2, 74); else ACG.position.set(0, 0, 0); if (!lab) A321.pose({ gear: ramp ? 1 : 0 }); setInv();
  strikeOff(); staticOff(); ZS.ml = null; ZS.key = ''; marks([]); if (ramp) { FLOW.lines(groundLines()); STM.km = -1; } KVH.length = 0;
  renderer.toneMappingExposure = lab ? 0.62 : sky ? 0.95 : 0.9; buildViews(); placeAll(0); go(view || 'all', ch); shadows(); changed();
}
const RFOG = new T.Fog(0x7b8590, 300, 2700); themeHooks.push(d => { RFOG.color.set(d ? '#1c2430' : '#8a939c'); });
function changed() { uiDirty = true; dirty = true; lastPanel = 0; shadows(); }

/* ---------- Kameras: [Name, kurz, Ziel, Ort, versteckt] ---------- */
const VIEWS = {
  air: { all: ['Whole aircraft', 'All', [0, 4.5, 0], [30, 15, 44]], side: ['From the side', 'Side', [-1, 5, 0], [2, 13, 56]], front: ['From the front', 'Front', [3, 4, 0], [48, 9, 19]], far: ['From far away', 'Far', [6, 14, 0], [44, 26, 112]], zone: ['From above', 'Above', [-1, 3, 0], [23, 40, 36], 1], below: ['From below', 'Below', [-1, 3, 0], [20, -34, 36], 1], close: ['Skin, close', 'Skin', [4, 5.6, 1.4], [8, 9.5, 11], 1], eng: ['Engine and fin', 'Engine', [-4, 4.5, 2], [30, 10, 40], 1], nose: ['Nose', 'Nose', [19.2, 3.9, 0], [27, 5.6, 7.4], 1], radome: ['Radome', 'Radome', [19.9, 3.2, 0.2], [24.4, 3.9, 4.3], 1], wick: ['Wing tip', 'Tip', [-4.9, 4.1, 16], [-9.8, 6.4, 20.6]], tip: ['Wing tip', 'Tip', [-4.5, 5.4, 17], [2.5, 7.4, 26], 1], tail: ['Tail', 'Tail', [-20.4, 6.4, 1.5], [-31, 9.5, 12.5]] },
  sky: { all: ['Whole cloud', 'All', [-14, 72, 20], [-10, 92, 430]], mid: ['Freezing level', '0 °C', [-6, 46, 40], [14, 58, 262]], wide: ['From the side', 'Side', [-10, 70, 10], [230, 90, 370]], away: ['Distance', 'Distance', [38, 66, 20], [82, 90, 480], 1] },
  skin: { all: ['Three samples', 'All', [0, 1.65, 0], [0.5, 2.2, 6.4]], al: ['Aluminium', 'Alu', [-1.75, 1.5, 0], [-1.3, 1.75, 2.1]], cf: ['Bare carbon', 'Bare', [0, 1.5, 0], [0.75, 1.75, 1.9]], cu: ['Copper mesh', 'Mesh', [1.75, 1.5, 0], [2.0, 1.75, 2.1]], lay: ['Layers', 'Layers', [1.85, 1.5, 0.45], [4.7, 2.6, 3.1]] },
  tank: { all: ['Whole tank', 'All', [0, 1.75, 0], [1.6, 3.0, 6.0]], in: ['Under the skin', 'Under', [-0.25, 1.99, 0], [0.95, 1.45, 0.3]] },
  bond: { all: ['Aileron', 'All', [0.4, 1.85, 0], [2.4, 3.3, 4.5]], hinge: ['Hinge', 'Hinge', [0.22, 1.85, 0], [0.85, 2.75, 1.7]] },
  wire: { all: ['Whole stand', 'All', [0, 2.2, 0], [0.8, 2.7, 7.4]], scope: ['Oscilloscope', 'Scope', [0, 3.4, -1.5], [0.2, 3.3, 2.6]], cab: ['Cables', 'Cables', [0.2, 1.55, 0.1], [-0.9, 1.9, 2.9]] },
  cage: { all: ['Fuselage', 'All', [0, 2.4, 0], [6.2, 4.6, 7.2]], in: ['Inside', 'Inside', [-0.6, 2.2, 0], [4.9, 2.75, 0.15]] },
  ramp: { all: ['Whole aircraft', 'All', [0, 4, 0], [36, 13, 40]], fuel: ['Truck and wing', 'Truck', [0, 2.3, 8.4], [17, 3.0, 8.6]], cable: ['Bonding cable', 'Cable', [0.8, 0.9, 7.0], [-7.2, 2.3, 7.6]], hose: ['Hose', 'Hose', [CPL.x, 1.7, 9.3], [CPL.x + 6.6, 1.9, 8.7]], storm: ['Apron', 'Apron', [-4, 9, 0], [44, 9, 34]], hit: ['Aircraft', 'Aircraft', [-7, 8, 0], [34, 13, 46]] },
};
FINDS.forEach((f, i) => { VIEWS.ramp['f' + i] = [f.t, f.t, f.p.toArray(), f.p.clone().add(f.c).toArray(), 1]; });
const vkey = () => S.place === 'lab' ? S.lab : S.place;
const vShown = k => { if (S.place !== 'ramp') return !VIEWS[vkey()][k][4]; const w = { look: ['all'], fuel: ['fuel', 'cable', 'hose'], storm: ['storm', 'hit'] }[S.ramp]; return w.includes(k); };
function buildViews() {
  const key = vkey(), seg = $('#camSeg'), k2 = key + S.ramp; if (seg._k === k2) return; seg._k = k2;
  seg.innerHTML = Object.entries(VIEWS[key]).filter(e => vShown(e[0])).map(([v, a]) => `<button type="button" data-v="${v}"><span class="w">${a[0]}</span><span class="s">${a[1]}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
const WIDE = { air: 1.45, sky: 1.35, skin: 1.6, tank: 1.45, bond: 1.35, wire: 1.5, cage: 1.35, ramp: 1.4 };
function camPose(id) { const L = VIEWS[vkey()], v = L[id] || Object.values(L)[0], t = V(...v[2]), p = V(...v[3]), asp = Math.max(0.5, camera.aspect), f = Math.max(1, (/^f\d/.test(id) || ['nose', 'radome', 'wick', 'tail', 'close', 'cf', 'al', 'cu', 'hinge', 'in'].includes(id) ? 1.15 : WIDE[vkey()]) / asp); return { t, p: t.clone().add(p.sub(t).multiplyScalar(f)) }; }
let tw = null;
function go(id, instant) {
  buildViews(); const L = VIEWS[vkey()]; if (!L[id]) id = Object.keys(L)[0];
  S.view = id; const c = camPose(id), lab = S.place === 'lab', sky = S.place === 'sky';
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id, sg = $('#camSeg'); b.setAttribute('aria-pressed', on); if (on && sg.scrollWidth > sg.clientWidth) sg.scrollLeft = b.offsetLeft - (sg.clientWidth - b.offsetWidth) / 2; });
  controls.minDistance = lab ? 0.8 : sky ? 60 : 1; controls.maxDistance = lab ? 13 : sky ? 700 : S.place === 'ramp' ? 120 : 190; controls.maxPolarAngle = S.place === 'ramp' || lab ? 1.55 : Math.PI;
  camera.near = lab ? 0.04 : sky ? 2 : 0.2; camera.far = lab ? 90 : 6000; camera.updateProjectionMatrix();
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1200 };
}

/* ---------- Schilder ---------- */
const strike = f => () => S.place === 'air' && S.mode === 'strike' && !S.zones && (!f || f()), stat = f => () => S.place === 'air' && S.mode === 'static' && (!f || f()), labL = (k, f) => () => S.place === 'lab' && S.lab === k && (!f || f());
const T0 = R.T0, IN_ = () => ZS.cur ? ZS.cur.in : V(0, 0, 0), OUT_ = () => ZS.cur ? ZS.cur.out : V(0, 0, 0);
label('First leader', 'grows outwards', '#8f8cff', () => IN_().clone().add(DIRS[S.route][0].clone().multiplyScalar(0.10)), strike(() => S.how === 'own' && S.t > T0.lead && S.t < T0.hit), 1);
label('Second leader', 'the other way', '#8f8cff', () => OUT_().clone().add(DIRS[S.route][1].clone().multiplyScalar(0.10)), strike(() => S.how === 'own' && S.t > T0.neg + 0.4 && S.t < T0.hit), 1);
label('Leader from the cloud', '', '#8f8cff', () => IN_().clone().add(DIRS[S.route][0].clone().multiplyScalar(0.2)), strike(() => S.how === 'met' && S.t > T0.lead + 1.1 && S.t < T0.sweep), 1);
label('Attachment point', 'jumps aft', '#e0364b', () => IN_(), strike(() => S.t >= T0.hit && S.t < T0.off && S.route === 'nose' && ['side', 'close'].includes(S.view)), 1);
label('Entry', '', '#e0364b', () => ZS.r ? ZS.r.in : IN_(), strike(() => S.t >= T0.hit && !['side', 'close', 'radome'].includes(S.view)), 1); label('Exit', '', '#e0364b', OUT_, strike(() => S.t >= T0.hit && !['close', 'radome'].includes(S.view)), 1);
label('Metal strips', 'lead to the fuselage', '#aeb8c4', () => fus(1.2, Math.PI * 0.95, 0.02), strike(() => S.view === 'radome'), 1);
const zl = (z, p, s, m) => label(m || 'Zone ' + z, s, m ? MC[z] : ZC[z], () => p, () => S.place === 'air' && S.zones === (m ? 2 : 1), 1);
zl('1A', fus(0.5, 1.2, 0.1), 'first attachment'); zl('1B', foil(SK.HT, 6, 0.95, 1, 1), 'hang-on'); zl('2A', fus(13, 1.7, 0.05), 'swept stroke'); zl('3', foil(SK.W, 11, 0.5, 1, 1), 'current only'); zl('1A', foil(SK.SD, 0.5, 0.2, 1, 1), 'wing tip');
zl('al', fus(13, 1.7, 0.05), 'fuselage, wing box', 'Aluminium'); zl('cf', finPt(4, 0.5, -1), 'fin, tailplane, sharklets', 'Carbon fibre'); zl('gl', fus(0.8, 1.6, 0.05), 'radome', 'Glass fibre');
label('Negative charge on the skin', '', '#1d6fe0', () => foil(SK.W, 12, 0.6, 1, 1), stat(() => S.kv > 12 && ['all', 'side'].includes(S.view)), 1);
label('Static dischargers', 'fine tips', '#7c6bff', () => S.view === 'tail' ? WICKS[21].tip : WICKS[1].tip, stat(() => S.wicks && ['wick', 'tip', 'tail'].includes(S.view)), 1);
label('Antenna', 'VHF', '#e8590c', () => fus(12, Math.PI / 2, 0.4), stat(() => ['front', 'all'].includes(S.view)), 2); label('Corona', 'makes radio noise', '#7c6bff', () => foil(SK.SD, 1, 0.5, 1, 1), stat(() => R.noise(S.kv, S.wicks ? 1 : 0) > 0.1 && ['front', 'tip', 'wick'].includes(S.view)), 1);
label('St. Elmo’s fire', '', '#7c6bff', () => S.view === 'tail' ? finPt(6.3, 0.6, 1) : S.view === 'tip' ? foil(SK.SD, 1, 0.5, 1, 1) : fus(0.05, 0, 0.05), stat(() => S.elmo), 1);
const skyL = f => () => S.place === 'sky' && (!f || f());
ISO.forEach(([k, t]) => label(t, fmt(k * 1000) + ' ft', k === 10 ? '#1d6fe0' : '#8fa3b5', () => V(S.view === 'mid' ? 66 : 80, k * HK, 45), skyL(() => !S.away), k === 10 ? 1 : 3));
label('5,000 to 15,000 ft', 'about 6 of 10 strikes', '#e0364b', () => V(RX - 26, 62, 48), skyL(() => !S.field), 2);
label('20 NM or more', 'not to scale', '#16a34a', () => V(97, S.kft * HK, 74), skyL(() => S.away), 1);
label('Ice crystals, positive', '', '#e0364b', () => V(12, 146, 20), skyL(() => S.field), 1); label('Main negative charge', '', '#1d6fe0', () => V(0, 80, 20), skyL(() => S.field), 1); label('Small positive charge', '', '#e0364b', () => V(-4, 31, 20), skyL(() => S.field), 2);
label('Aluminium', '', '#aeb8c4', () => V(-1.75, 2.27, 0), labL('skin', () => S.view === 'all' || S.view === 'al'), 1); label('Carbon fibre, bare', '', '#5b6675', () => V(0, 2.27, 0), labL('skin', () => S.view === 'all' || S.view === 'cf'), 1); label('Carbon fibre with copper mesh', '', '#d98a4e', () => V(1.75, 2.27, 0), labL('skin', () => (S.view === 'all' || S.view === 'cu') && !S.layers), 1);
label('Paint', '', '#b9c2cf', () => V(1.3, 2.25, 1.03), labL('skin', () => S.layers), 1); label('Copper mesh', '', '#d98a4e', () => V(2.2, 2.25, 0.74), labL('skin', () => S.layers), 1); label('Carbon fibre layers', '', '#5b6675', () => V(2.45, 1.0, 0.2), labL('skin', () => S.layers), 1);
label('Tank skin', '', '#aeb8c4', () => V(-1.3, TNK.y + TNK.H + S.mm * 0.028, 0.75), labL('tank'), 2); label('Fuel vapour', '', '#e09a1c', () => V(1.1, TNK.y + 0.82, 0.4), labL('tank'), 1);
label('Bonding strap', '', '#d59a5c', () => V(0.02, 2.02, 0.03), labL('bond', () => S.strap), 1); label('Hinge bearing', '', '#d2aa52', () => V(0.2, 1.78, 0.72), labL('bond'), 1);
label('Open cable', '', '#e0364b', () => V(-1.0, WIR.y1 + 0.04, 0.1), labL('wire'), 1); label('Shielded cable', '', '#16a34a', () => V(-1.0, WIR.y2 + 0.08, 0.1), labL('wire'), 1); label('Magnetic field', '', '#c026d3', () => V(0, 1.72, 1.0), labL('wire', () => S.f >= 0 && S.f < 1.6), 1);
label('Current on the skin', '', '#ff8a00', () => V(0.2, 4.36, 0), labL('cage', () => S.f >= 0.1 && S.f < 2), 1); label('Inside: no current', '', '#16a34a', () => V(1.2, 2.9, 0), labL('cage'), 1);
const rl = (m, f) => () => S.place === 'ramp' && S.ramp === m && (!f || f()); FINDS.forEach(f => label(f.t, '', '#2fd07a', () => f.p, rl('look', () => f.on && f === FSEL), 1).d.setAttribute('data-ar-keep', ''));
label('Bonding cable', '', '#39d353', () => V(GEARP.x + 0.3, 0.3, 5.0), rl('fuel', () => S.step >= 1 && S.step <= 4), 1); label('Fuel hose', '', '#ffb020', () => V(CPL.x - 0.4, 0.6, CPL.z + 0.3), rl('fuel', () => S.step === 2 || S.step === 3), 1); label('Different charge', 'spark possible', '#e0364b', () => V(CPL.x, CPL.y - 0.1, CPL.z), rl('fuel', () => S.step <= 0), 1);

/* ---------- Werte oben rechts und Ansage ---------- */
const hudTab = $('#hudTab'), row = (n, a, bad) => `<tr><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
const msTxt = () => { const m = R.real(S.t); return m < -10 ? 'before' : m < 0 ? '−' + f1(-m) + ' ms' : m < 1 ? '+' + f2(m) + ' ms' : '+' + Math.round(m) + ' ms'; };
function hudHtml() {
  if (S.place === 'air' && S.zones) return ['', ''];
  if (S.place === 'air' && S.mode === 'strike') { const a = ampsShown(S.t); return ['Lightning strike', row('Real time', msTxt()) + row('Current', ampTxt(a), a > 5000) + (S.route === 'nose' ? row('Attachment points', String(feetN())) : '')]; }
  if (S.place === 'air') { const n = noiseTxt(); return ['Static charge', row('Voltage', Math.round(S.kv) + ' kV', S.kv > R.V_AF) + row('Charging', R.CH[S.rain] + ' µA') + row('Radio noise', n, n === 'strong' || n === 'clear')]; }
  if (S.place === 'sky') return ['Your aircraft', row('Altitude', fmt(S.kft * 1000) + ' ft') + row('Temperature', degC(R.temp(S.kft))) + row('Risk', S.away ? 'low' : riskTxt(S.kft), !S.away && riskTxt(S.kft) === 'high')];
  if (S.place === 'lab') { const d = hitDone(); if (S.lab === 'skin') return d ? ['After the flash', row('Aluminium', 'pits') + row('Bare carbon', 'burst open', true) + row('With mesh', 'mesh burnt')] : ['', '']; if (S.lab === 'tank') return ['Tank skin', row('Thickness', f1(S.mm) + ' mm') + row('Arc', S.hang ? 'hangs on' : 'sweeps') + row('Melted', lesVal('melt'), TNK.through)]; if (S.lab === 'bond') return ['Hinge', row('Bonding strap', S.strap ? 'fitted' : 'missing', !S.strap) + row('Bearing', !d ? 'sound' : S.strap ? 'sound' : 'sparks, pits', d && !S.strap)]; if (S.lab === 'wire') return ['Induced voltage', row('Open cable', d ? '1,200 V' : '0 V', d) + row('Shielded', d ? '60 V' : '0 V')]; return ['', '']; }
  if (S.ramp === 'look') return ['Inspection', row('Found', lesVal('found'))]; if (S.ramp === 'fuel') return ['Refuelling', row('Bonding cable', S.step >= 1 && S.step <= 4 ? 'on' : 'off', S.step === -1) + row('Hose', S.step === -1 || S.step === 2 || S.step === 3 ? 'on' : 'off')];
  return ['Thunderstorm', row('Distance', S.km < 1 ? '< 1 km' : S.km + ' km', S.km <= 5) + row('Flash to thunder', S.km < 1 ? '< 3 s' : Math.round(R.thunder(S.km)) + ' s') + row('Work on the apron', S.km <= 5 ? 'stopped' : S.km <= 8 ? 'get ready' : 'normal', S.km <= 5)];
}
const callEl = $('#call');
function updCall() {
  let c = null; const p = R.phase(S.t);
  if (S.place === 'air' && S.mode === 'strike' && !S.zones && S.view !== 'radome') c = p === 'pol' ? (S.how === 'own' && (S.play || S.t > 0.05) ? ['blue', 'Strong electric field', 'Charges move to the ends'] : null) : p === 'lead' ? ['blue', S.how === 'own' ? 'Leaders grow' : 'Leader comes closer', S.how === 'own' ? 'From both ends of the aircraft' : 'A natural flash'] : p === 'hit' ? ['red', 'Main stroke', 'Up to 200,000 A'] : p === 'sweep' ? ['amber', S.route === 'nose' ? 'Swept stroke' : 'Continuing current', S.route === 'nose' ? 'The channel wanders aft' : 'Some hundred amperes'] : p === 'hang' ? ['amber', 'Hang-on', 'The arc stays at the trailing edge'] : ['green', 'It is over', 'The burns stay'];
  if (S.place === 'air' && S.mode === 'static') { const n = R.noise(S.kv, S.wicks ? 1 : 0); c = S.elmo ? ['amber', 'St. Elmo’s fire', 'Strong field, lightning possible'] : n > 0.1 ? ['red', 'Corona at the airframe', 'Radio noise'] : S.wicks && S.kv > R.V_WK ? ['green', 'Quiet discharge', 'Through the static dischargers'] : S.rain === 'clear' ? null : ['blue', 'Charging', Math.round(S.kv) + ' kV']; }
  if (S.place === 'lab' && S.lab === 'tank' && hitDone() && S.f > 0.4) c = TNK.through ? ['red', 'Melted through', 'The vapour ignites'] : S.f > 2 ? ['green', 'Skin holds', 'No hole, no spark inside'] : null;
  if (S.place === 'lab' && S.lab === 'bond' && hitDone()) c = S.strap ? ['green', 'Around the bearing', 'The strap takes the current'] : ['red', 'Through the bearing', 'Sparks and pits'];
  if (S.place === 'ramp' && S.ramp === 'look') c = FINDS.every(f => f.on) ? ['green', 'All eight found', 'Now assess and repair'] : null;
  if (S.place === 'ramp' && S.ramp === 'fuel') c = S.step === -1 ? ['red', 'Spark at the coupling', 'The cable must come first'] : S.step === 0 ? ['amber', 'Different charge', 'Connect the bonding cable'] : S.step === 1 ? ['green', 'Same potential', 'Now the hose'] : S.step === 3 ? ['green', 'Refuelling', 'Cable stays connected'] : S.step === 4 ? ['blue', 'Hose off', 'Cable comes off last'] : S.step === 5 ? ['green', 'Done', 'In the right order'] : null;
  if (S.place === 'ramp' && S.ramp === 'storm') c = S.km < 1 ? ['red', 'Aircraft struck', 'Keep away from the landing gear'] : S.km <= 5 ? ['red', 'Work stopped', 'Everybody away from the aircraft'] : S.km <= 8 ? ['amber', 'Storm comes closer', 'Get ready to stop'] : ['blue', 'Storm in sight', 'Work goes on'];
  const k = c ? c.join() : ''; if (callEl._k === k) return; callEl._k = k; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<b>${c[1]}</b><span>${c[2]}</span>` : ''; if (c) $('#hint').classList.add('gone');
}

/* ---------- Zeitleiste (nur beim Einschlag) ---------- */
const tSl = $('#tSl'), tl = () => S.place === 'air' && S.mode === 'strike' && !S.zones && S.view !== 'radome';
const rate = () => { const t = S.t; return t < T0.lead ? 1 : t < T0.hit ? 0.8 : t < T0.sweep ? 0.6 : 0.9; };
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!tl()) return; if (!S.play && S.t >= T0.end - 0.01) S.t = 0; S.play = !S.play; changed(); syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.t = 0; S.play = true; changed(); syncUi(); });
tSl.max = T0.end; tSl.step = 0.01; tSl.addEventListener('input', () => { S.play = false; S.t = +tSl.value; changed(); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });

/* ---------- Bedienung ---------- */
const setOut = (id, v) => { const e = $(id); if (e.textContent !== v) e.textContent = v; };
$$('.ar-side [data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
const reset = o => Object.assign(S, DEF(), { soft: S.soft }, o);
$$('[data-place]').forEach(b => b.addEventListener('click', () => { const [p, o] = b.dataset.place.split('/'); if (p === 'lab') { reset({ lab: o }); setPlace('lab', 'all'); } if (p === 'ramp') { reset({ ramp: o }); setPlace('ramp', { look: 'all', fuel: 'fuel', storm: 'storm' }[o]); } if (p === 'strike') { reset({}); setPlace('air', 'all'); } if (p === 'zones') { reset({ zones: +o, play: false }); setPlace('air', 'zone'); } if (p === 'sky') { reset({ field: o === 'field' }); setPlace('sky', 'all'); } syncUi(); }));
const slid = (id, fn) => $(id).addEventListener('input', e => { fn(+e.target.value); changed(); syncUi(); });
slid('#ftSl', v => { S.kft = v; }); slid('#mmSl', v => { S.mm = v; S.f = -1; }); slid('#kmSl', v => { const o = S.km; S.km = v; if ((v < 1) !== (o < 1)) go(v < 1 ? 'hit' : 'storm'); });
$('#softBtn').addEventListener('change', e => { S.soft = e.target.checked; changed(); }); $('#flowBtn').addEventListener('change', e => { S.flow = e.target.checked; changed(); }); $('#wickBtn').addEventListener('change', e => { S.wicks = e.target.checked; changed(); syncUi(); });
if (matchMedia('(prefers-reduced-motion: reduce)').matches) S.soft = true;
// Fundstellen im Bild antippen
{ let d = null; const rc = new T.Raycaster(); cv.addEventListener('pointerdown', e => { d = [e.clientX, e.clientY]; }); cv.addEventListener('pointerup', e => { if (!d || Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 7 || S.place !== 'ramp' || S.ramp !== 'look') return; const b = cv.getBoundingClientRect(); let best = null, bd = 30; for (const f of FINDS) { v3.copy(f.p).project(camera); if (v3.z > 1) continue; const q = Math.hypot(b.left + (v3.x + 1) / 2 * b.width - e.clientX, b.top + (1 - v3.y) / 2 * b.height - e.clientY); if (q < bd) { bd = q; best = f; } } if (best) find(best.i); }); void rc; }
function syncUi() {
  buildViews(); if (!VIEWS[vkey()][S.view]) go(Object.keys(VIEWS[vkey()])[0]); const sv = (id, v) => { if (document.activeElement !== $(id)) $(id).value = v; };
  $$('.ar-side [data-act]').forEach(b => b.setAttribute('aria-pressed', lesActive(b.dataset.act)));
  const cur = S.place === 'lab' ? 'lab/' + S.lab : S.place === 'ramp' ? 'ramp/' + S.ramp : S.place === 'sky' ? 'sky/' + (S.field ? 'field' : 'stat') : S.zones ? 'zones/' + S.zones : 'strike/x'; $$('[data-place]').forEach(b => b.setAttribute('aria-pressed', b.dataset.place === cur)); $$('[data-box]').forEach(b => { b.hidden = !b.dataset.box.split(' ').includes(cur); });
  sv('#ftSl', S.kft); setOut('#ftOut', fmt(S.kft * 1000) + ' ft, ' + degC(R.temp(S.kft))); sv('#mmSl', S.mm); setOut('#mmOut', f1(S.mm) + ' mm'); sv('#kmSl', S.km); setOut('#kmOut', S.km < 1 ? 'on the aircraft' : S.km + ' km'); $('#softBtn').checked = S.soft; $('#flowBtn').checked = S.flow; $('#wickBtn').checked = S.wicks;
  const t = tl(); $('#timebar').hidden = !t; document.body.classList.toggle('no-time', !t); tSl.value = S.t; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  if (LES) { LES.refresh(); lesAfter(); } uiDirty = true; lastPanel = 0;
}
function buildInfo() { $('#specs').innerHTML = [['Strikes per airliner', 'about 1 a year'], ['Most strikes', '5,000–15,000 ft'], ['Started by the aircraft', 'about 90 %'], ['First stroke in the test', '200,000 A'], ['Temperature of the channel', 'up to 30,000 °C'], ['Sweep over 45 m at 250 kt', '0.35 s'], ['Distance from a Cb', 'at least 20 NM'], ['Thunder', '3 s per km']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse, hell und dunkel ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const a0 = camera.aspect; camera.aspect = w / h; camera.updateProjectionMatrix(); bandU.uPx.value = 2 * Math.tan(camera.fov * DEG / 2) / h; if (Math.abs(a0 - camera.aspect) > 0.05) go(S.view, true); dirty = true; uiDirty = true; }
window.addEventListener('resize', resize);
const themeCh = () => { applyTheme(); changed(); };
new MutationObserver(themeCh).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', themeCh);

/* ---------- Bildschleife ---------- */
let kvT = 0;
function placeAll(dt) {
  simT += dt; bandU.uT.value = simT; const lab = S.place === 'lab', d = isDark();
  if (lab) { keyL.position.set(8, 14, 9); hemiL.intensity = TH.hemi * 0.3; keyL.intensity = TH.key * 0.8; } else { keyL.position.copy(S.place === 'sky' ? V(60, 80, 90) : SUN.clone().multiplyScalar(60)); const k = S.place === 'sky' ? 1 : S.place === 'ramp' ? 0.75 : S.elmo ? 0.25 : 0.7; hemiL.intensity = TH.hemi * k * (d ? 0.55 : 1); keyL.intensity = TH.key * k * (d ? 0.5 : 1); }
  if (S.place !== placeAll.p) { placeAll.p = S.place; const c = keyL.shadow.camera, r = lab ? 7 : 26; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 140 }); c.updateProjectionMatrix(); keyL.shadow.normalBias = lab ? 0.03 : 0.06; shadows(); }
  skyU.uDark.value = d ? 0.8 : S.elmo && S.place === 'air' ? 0.72 : 0; CLU.uDark.value = d || S.elmo ? 0.85 : 0; const zt = S.place === 'air' && S.zones ? 1 : 0; acU.uZone.value = dt > 0 ? lerp(acU.uZone.value, zt, 1 - Math.exp(-dt * 5)) : zt; if (S.zones) acU.uZm.value = S.zones;
  if (S.place === 'air') { skyU.uFly.value += dt * 0.05; CLOUDS.step(dt); if (S.mode === 'strike') { staticOff(); if (S.zones) { strikeOff(); if (ZS.ml !== 'z') { ZS.ml = 'z'; marks([]); } } else placeStrike(dt); } else { strikeOff(); if (ZS.ml !== 's') { ZS.ml = 's'; marks([]); } placeStatic(dt); kvT += dt; if (kvT > 0.1) { kvT = 0; KVH.push(S.kv); if (KVH.length > 200) KVH.shift(); } } }
  if (S.place === 'sky') placeSky(dt); if (lab) placeLab(dt); if (S.place === 'ramp') placeRamp(dt);
}
function drawPanels(now) {
  if (now - lastPanel < 90) return; lastPanel = now; const vis = id => { const e = $(id); return e && e.offsetParent !== null; };
  for (const id of ['#ampCv', '#ampLes']) if (vis(id)) drawAmps(id); for (const id of ['#radCv', '#radLes']) if (vis(id)) drawRadio(id); if (vis('#kvCv')) drawKv('#kvCv'); lesAfter();
}
let last = performance.now(), lastUi = 0;
function frame(now, dt) {
  if (tl() && S.play) { S.t = Math.min(T0.end, S.t + dt * rate()); if (S.t >= T0.end) { S.play = false; syncUi(); } }
  placeAll(dt);
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  if (now - lastUi > 150 || uiDirty) { lastUi = now; uiDirty = false; const [ti, h] = hudHtml(); setOut('#hudT', ti); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; } $('#hud').classList.toggle('empty', !h); if (tl()) { setOut('#tOut', msTxt()); if (document.activeElement !== tSl || S.play) tSl.value = S.t; } updCall(); }
  renderer.render(scene, camera); updLabels(); drawPanels(now);
}
function tick(now) { if (window.ZAP.stop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme();
const TABP = { strike: () => S.place === 'air' && S.mode === 'strike' && !S.zones || S.place === 'sky', static: () => S.place === 'air' && S.mode === 'static', lab: () => S.place === 'lab' || S.zones, ground: () => S.place === 'ramp' };
Rahmen.init({ onTab: n => { if (TABP[n] && !TABP[n]()) { if (n === 'strike') { reset({}); setPlace('air', 'all'); } if (n === 'static') { reset({ mode: 'static', rain: 'snow' }); setPlace('air', 'all'); } if (n === 'lab') { reset({ lab: 'skin' }); setPlace('lab', 'all'); } if (n === 'ground') { reset({ ramp: 'look' }); setPlace('ramp', 'all'); } } changed(); syncUi(); }, onLayout: resize });
setPlace('air', 'all'); resize(); syncUi(); go('all', true);
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
