// Start: Kameras, Schilder, Anzeigen, Bedienung, Bildschleife.
const VIEWS = {
  storm: [['wide', 'The storm', 'Storm'], ['section', 'Section', 'Cut'], ['above', 'From above', 'Above'], ['inside', 'Inside the cloud', 'Inside']],
  engine: [['engine', 'Whole engine', 'Engine'], ['core', 'Core', 'Core'], ['vane', 'One vane', 'Vane']],
  signs: [['nose', 'Nose', 'Nose'], ['pilot', 'Pilot’s view', 'Pilot'], ['tat', 'TAT probe', 'TAT']],
  avoid: [['map', 'Map', 'Map'], ['wide', 'From the side', 'Side'], ['chase', 'Behind the aircraft', 'Behind']],
};
const viewsOf = () => VIEWS[S.mode], phone = () => matchMedia('(max-width:820px)').matches;
let tw = null; controls.addEventListener('start', () => { tw = null; });
const PX3 = V(0, 0, 0), POSE = { hd: 0 }, PRB = { w: 0, k: 0 };
// Massstab einer Ansicht: gleiche Zahl = weiche Fahrt, andere = Sprung. Grenzen für Abstand und Neigung der Kamera
const LAGE = { wide: ['welt', 9000, 700000, 0.495], above: ['welt', 9000, 900000, 0.495], map: ['welt', 9000, 900000, 0.495], section: ['schnitt', 60000, 1200000, 0.53], inside: ['luft', 30, 500, 0.8], chase: ['luft', 30, 500, 0.8], nose: ['nase', 2.4, 60, 0.8], pilot: ['sitz', 1, 3, 1], tat: ['sonde', 4, 30, 0.7], engine: ['trieb', 1.0, 14, 0.8], core: ['trieb', 0.6, 14, 0.8], vane: ['schaufel', 2.5, 16, 0.62] };
const nah = () => /luft|nase/.test(LAGE[S.view][0]), srgb = () => S.mode === 'engine' || S.view === 'tat';
function camPose(id) {
  const as = camera.aspect, f = Math.max(1, 1.4 / Math.max(0.45, as)), dir = (t, a, e, d) => V(t.x + d * Math.cos(e) * Math.sin(a), t.y + d * Math.sin(e), t.z + d * Math.cos(e) * Math.cos(a));
  if (S.mode === 'storm' || S.mode === 'avoid') {
    if (id === 'section') { const w = as < 1 ? 170000 : 265000, D = w / 2 / Math.tan(12 * DEG) / as, t = V(as < 1 ? 14000 : 32000, 12000, 0); return { t, p: V(t.x, 12000 + D * 0.003, D), fov: 24 }; }
    if (id === 'wide') { const t = V(S.mode === 'avoid' ? 8000 : 9000, S.mode === 'avoid' ? 5000 : 4500, 0); return { t, p: S.mode === 'avoid' ? dir(t, -0.95, 0.17, 210000 * f) : dir(t, -0.78, 0.045, 118000 * f), fov: 40 }; }
    if (id === 'above' || id === 'map') { const D = (id === 'map' ? 178000 : 112000) / Math.tan(19 * DEG) * Math.max(1, 1.25 / as * (id === 'map' ? 0.8 : 1)); const t = V(id === 'map' ? 25000 : 42000, 0, id === 'map' ? 38000 : 0); return { t, p: V(t.x, D * 0.97, t.z + D * 0.24), fov: 38 }; }
    const h = POSE.hd, R = (a, b, y) => V(PX3.x + Math.cos(h) * a - Math.sin(h) * b, PX3.y + y, PX3.z + Math.sin(h) * a + Math.cos(h) * b); return { t: R(id === 'inside' ? 1 : 5, 0, 1), p: id === 'inside' ? R(-30 * f, 62 * f, 13 * f) : R(-88 * f, 30 * f, 11 * f), fov: 44 };
  }
  if (id === 'nose') { const t = PLN.tat.p.clone().add(V(-0.1, 0.70, -0.5)).add(PLN.g.position); return { t, p: V(t.x + 4.6 * f, t.y - 0.1, t.z + 5.9 * f), fov: 38 }; }
  if (id === 'pilot') return { t: V(2, SIGY, 0), p: V(0, SIGY, 0), fov: 60 };
  if (id === 'tat') { const t = V(0.25, 1.95, -0.3); return { t, p: dir(t, -0.16, 0.10, 9.6 * f), fov: 34 }; }
  if (id === 'engine') { const t = V(1.1, 0, 0); return { t, p: dir(t, -0.18, 0.10, 7.1 * f), fov: 38 }; }
  if (id === 'core') { const t = V(0.86, 0.16, 0); return { t, p: dir(t, -0.24, 0.12, 2.25 * f), fov: 36 }; }
  const t = V(-0.35, 0, 0); return { t, p: dir(t, -0.62, 0.36, 6.4 * f), fov: 36 };
}
function go(id, instant) {
  const L = viewsOf(); if (!L.some(v => v[0] === id)) id = L[0][0]; S.view = id; bereit(); setStorm(); if (VOL_ON()) placeAir(0, performance.now()); buildViews();
  if (id === 'nose') PLN.g.position.set(0, SIGY, 0); const c = camPose(id), G = LAGE[id], key = G[0] + (G[0] === 'luft' ? S.mode : ''), jump = go.k !== key; go.k = key; go.f = c.fov; controls.minDistance = G[1]; controls.maxDistance = G[2]; controls.maxPolarAngle = Math.PI * G[3]; controls.enabled = id !== 'pilot';
  if (instant || jump || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.fov = c.fov; tw = null; controls.update(); uiDirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1200 }; uiDirty = true;
}
// Was die Ansicht braucht, wird erst jetzt gebaut
function bereit() {
  const v = S.view; if (S.mode === 'engine') v === 'vane' ? buildVane() : buildEngine(); if (v === 'tat') buildProbe(); if (/inside|chase|nose|pilot/.test(v)) { plane(); setInside(v === 'pilot'); }
  ENG.visible = S.mode === 'engine' && v !== 'vane'; VAN.visible = v === 'vane'; SON.visible = v === 'tat'; if (PLN.g) PLN.g.visible = /inside|chase|nose/.test(v); MEER.visible = !srgb(); const out = srgb() ? T.sRGBEncoding : T.LinearEncoding; if (renderer.outputEncoding !== out) { renderer.outputEncoding = out; envK = -9; DAY.k = -1; }
}
function buildViews() { const sg = $('#camSeg'), k = S.mode; if (sg._k !== k) { sg._k = k; sg.innerHTML = viewsOf().map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); sg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => act('view:' + b.dataset.v))); } $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === S.view; b.setAttribute('aria-pressed', on); if (on && sg.scrollWidth > sg.clientWidth) sg.scrollLeft = b.offsetLeft - (sg.clientWidth - b.offsetWidth) / 2; }); }
const RANGE = { storm: [-140, 200, 0.5, 'Position along the wind'], engine: [0, IC.END, 0.02, 'Time'], signs: [0, IC.END, 0.02, 'Time'], avoid: [0, 100, 0.1, 'Progress along the route'] }, tSl = $('#tSl'), tGet = () => S.mode === 'storm' ? S.x : S.mode === 'avoid' ? S.p : S.t, tSet = v => { if (S.mode === 'storm') S.x = v; else if (S.mode === 'avoid') S.p = v; else S.t = v; };
function setMode(m, view) { S.mode = m; const r = RANGE[m]; tSl.min = r[0]; tSl.max = r[1]; tSl.step = r[2]; tSl.setAttribute('aria-label', r[3]); tSl.value = tGet(); go(view || VIEWS[m][0][0], true); syncUi(); }

/* ---------- Schilder ---------- */
const lp = V(0, 0, 0), V_ = v => S.view === v, stm = () => S.mode === 'storm', en = () => S.mode === 'engine' && !V_('vane'), va = () => V_('vane'), warm = () => va() && S.wall === 'warm', side = () => V_('wide') || V_('section'), eN = () => encNow(), dk = (s, h, u) => lp.copy(P3(s, ductR(DUCT, s, u === undefined ? 1 : u), h || 0)).add(ENG.position);
label('Towers', 'updraughts', '#d6246e', () => V_('section') ? lp.set(0, 15700, 0) : side() ? lp.set(0, 15600, 0) : lp.set(-2000, 14000, -6000), () => VOL_ON() && (side() || V_('above') || V_('map')) , 1);
label('Anvil', 'ice crystals', '#1d6fe0', () => V_('section') ? lp.set(108000, 13900, 0) : lp.set(S.mode === 'avoid' ? 72000 : 36000, 14300, 0), () => VOL_ON() && side(), 2);
label('0 °C', 'about FL 160', '#ff5a3c', () => lp.set(-44000, IC.FZL, 0), () => stm() && V_('section'), 2);
const lbL = label('Your level', '', '#d6246e', () => lp.set(-44000, ALT(), 0), () => stm() && V_('section'), 1);
const lbA = label('A321neo', '', '#d6246e', () => lp.copy(PX3).add(V(0, /inside|chase/.test(S.view) ? 9 : 700, 0)), () => VOL_ON() && !V_('section'), 1);
label('Wind', 'from the west', '#2f8bff', () => lp.set(V_('map') ? -115000 : -78000, 500, V_('map') ? -60000 : -72000), () => V_('map') || V_('above'), 2);
label('Fan', '', '#5a6b80', () => lp.set(0.0, 0.80, 0), () => V_('engine'), 2); label('Inlet lip', 'heated by anti-ice', '#e8590c', () => lp.set(-1.02, 0.98, 0), () => V_('engine') && S.kind === 'none', 2); label('Bypass', '', '#5a6b80', () => lp.set(1.4, 0.86, 0), () => V_('engine'), 5);
label('Booster', '', '#1d6fe0', () => dk(0.5), en, 2); label('HP compressor', '', '#0e7c86', () => dk(1.42), en, 2); label('Combustor', '', '#e8590c', () => dk(1.96), en, 3); label('Turbines', '', '#8a5a2a', () => dk(2.7), en, 5);
const lbZ = [label('First melting', '', '#27a3ff', () => dk(EN.zn ? EN.zn[0] : 0.4, 6, 1), () => V_('core') && !!EN.zn && encNow().ice < 0.99, 1), label('Water only', '', '#ff7a2f', () => dk(EN.zn ? EN.zn[1] : 0.6, S.pwr === 'cruise' ? 0 : 6, 1), () => V_('core') && !!EN.zn, 1)];
label('Ice', 'on the vanes', '#58b7ee', () => va() ? lp.set(-1.2, 0.3, 1.15) : dk(S.pwr === 'idle' ? 1.086 : 0.36, 0, 1).add(V(0, 0.03, 0)), () => S.mode === 'engine' && eN().ice > 0.25 && (!va() || S.wall === 'warm'), 1);
label('Cold blade', 'crystals bounce off', '#1d6fe0', () => lp.set(0.1, 1.15, 1.15), () => va() && S.wall === 'cold', 1); label('Warm vane', 'above 0 °C at first', '#e8590c', () => lp.set(0.3, 1.15, 1.15), warm, 1); label('Water film', '', '#2f86ff', () => lp.set(-0.7, -0.6, 1.2), () => warm() && eN().film > 0.3 && eN().ice < 0.35, 1);
label('Air inlet', '', '#5a6b80', () => lp.set(-1.75, 2.86, -0.2), () => V_('tat'), 2); label('Sensor', '', '#d6246e', () => lp.set(0.42, 1.55, -0.1), () => V_('tat'), 1); label('Heater', '', '#e8590c', () => lp.set(0.95, 1.85, 0), () => V_('tat'), 3); label('Ice and water', '0 °C', '#2f86ff', () => lp.set(0.25, 0.98, 0), () => V_('tat') && PRB.k > 0.4, 1);
label('TAT probe', '', '#d6246e', () => lp.copy(PLN.tat.p).add(PLN.g.position), () => V_('nose'), 1); label('Pitot probe', '', '#1d6fe0', () => lp.copy(PLN.pit.p).add(PLN.g.position).add(V(-0.75, 0.0, 0)), () => V_('nose'), 2);

/* ---------- Werte und Ansage ---------- */
let uiDirty = true; const setOut = (el, h) => { const e = typeof el === 'string' ? $(el) : el; if (e._h !== h) { e._h = h; e.innerHTML = h; } }, row = (n, a, c, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${c || 'ok'}">${a}</td></tr>`, kurz = (a, b) => phone() ? b : a, NM_ = d => d < 1 ? 'inside' : Math.round(d) + ' NM';
const flT = y => 'FL ' + Math.round(y / IC.FT / 500) * 5, wC = w => w > 1.2 ? 'bad' : w > 0.25 ? 'warn' : 'ok', eC = d => d < 20 ? 'ok' : d < 40 ? 'warn' : 'bad', min_ = m => m < 0.1 ? 'none' : m < 1 ? 'under 1 min' : Math.round(m) + ' min';
function hudHtml() {
  if (S.mode === 'storm') { const x = S.x * 1000, w = IC.iwc(x, ALT(), 0), a = IC.dbz(x, ALT(), 0), b = IC.dbz(x, 3000, 0); return row('Outside air', deg(IC.temp(ALT()))) + row(kurz('Ice content', 'Ice'), gm(w) + ' g/m³', wC(w)) + row(kurz('Echo at your level', 'Echo'), IC.NAME(a), eC(a)) + row(kurz('Echo below', 'Below'), IC.NAME(b), eC(b)); }
  if (va()) { const e = encNow(), c = S.wall === 'cold', T_ = c ? -12 : lerp(18, 0, smooth(Math.max(e.film, e.ice), 0.05, 0.9)); return row('Surface', deg(T_)) + row('Water film', !c && e.film > 0.1 ? 'yes' : 'no') + row('Ice', c || e.ice < 0.03 ? 'none' : e.ice < 0.4 ? 'thin' : 'thick', !c && e.ice > 0.4 ? 'bad' : 'ok'); }
  if (S.mode === 'engine') { const e = encNow(); return row('N1', Math.round(e.n1) + ' %', e.sur || e.roll > 0.15 || !e.lit || e.msg === 'stall' ? 'bad' : 'ok') + row('EGT', Math.round(e.egt / 5) * 5 + ' °C', e.egt > (S.pwr === 'idle' ? 560 : 850) ? 'bad' : 'ok') + row('Vibration', e.vib.toFixed(1), e.vib > 3 ? 'bad' : e.vib > 1.2 ? 'warn' : 'ok') + row('Ice in the core', e.ice < 0.03 ? 'none' : e.ice < 0.4 ? 'thin' : e.ice < 0.8 ? 'thick' : 'very thick', e.ice > 0.4 ? 'warn' : 'ok', 1); }
  if (S.mode === 'signs') { const p = IC.probe(S.t, SIGY, MACH, S.lev); return row('SAT', deg(p.sat)) + row(kurz('Indicated TAT', 'TAT'), deg(p.show), p.k > 0.3 ? 'bad' : 'ok') + row(kurz('Real TAT', 'Real'), deg(p.real)) + row('Ice content', gm(PRB.w) + ' g/m³', wC(PRB.w), 1); }
  const w = IC.iwc(PX3.x, PX3.y, PX3.z), b = IC.dbz(PX3.x, 3000, PX3.z); return row('Level', flT(PX3.y), '', 1) + row(kurz('Nearest tower', 'Tower'), NM_(IC.dist(PX3.x, PX3.z)), IC.dist(PX3.x, PX3.z) < 20 ? 'bad' : 'ok') + row(kurz('Ice content', 'Ice'), gm(w) + ' g/m³', wC(w)) + row(kurz('Echo below', 'Below'), IC.NAME(b), eC(b));
}
const callEl = $('#call'), MSG = { normal: ['green', 'Engine', 'Engine normal'], in: ['blue', 'Engine', 'Crystals enter'], film: ['blue', 'Engine', 'Water film on the vanes'], ice: ['amber', 'Engine', 'Ice is growing'], surge: ['red', 'Engine', 'Surge'], stall: ['red', 'Engine', 'Stalled: EGT high'], back: ['amber', 'Engine', 'Recovering'], ok: ['green', 'Engine', 'Engine normal again'], out: ['red', 'Engine', 'Flameout'], relit: ['amber', 'Engine', 'Relight'], roll: ['red', 'Engine', 'Rollback'], vib: ['red', 'Engine', 'Blade damage'] };
function updCall() {
  let c; if (S.mode === 'storm') { const w = IC.iwc(S.x * 1000, ALT(), 0); c = w > 1.2 ? ['red', 'Now', 'Very high ice content'] : w > 0.25 ? ['amber', 'Now', 'High ice content'] : w > 0.05 ? ['blue', 'Now', 'Thin ice cloud'] : ['green', 'Now', 'Clear air']; }
  else if (S.mode === 'engine') { const e = encNow(); c = va() && S.wall === 'cold' ? ['blue', 'Cold blade', 'Crystals bounce off'] : va() && e.w > 0.05 ? e.ice > 0.03 ? MSG.ice : e.film > 0.1 ? MSG.film : MSG.in : MSG[e.msg]; if (va()) c = [c[0], S.wall === 'cold' ? 'Cold blade' : 'Warm vane', c[2]]; }
  else if (S.mode === 'signs') c = PRB.k > 0.5 ? ['red', 'Now', 'TAT stuck at 0 °C'] : PRB.w > 0.05 ? ['amber', 'Now', 'Ice crystals'] : S.t < 2 ? ['green', 'Now', 'Clear air'] : ['green', 'Now', 'Out of the cloud'];
  else { const w = IC.iwc(PX3.x, PX3.y, PX3.z), d = IC.dist(PX3.x, PX3.z); c = w > 1.2 ? ['red', 'Now', 'High ice content'] : w > 0.25 ? ['amber', 'Now', 'In the ice cloud'] : d < 19.5 ? ['amber', 'Now', 'Under 20 NM'] : ['green', 'Now', 'Clear of the ice']; }
  const key = c.join(); if (callEl._k === key) return; callEl._k = key; callEl.className = 'on ' + c[0]; callEl.innerHTML = `<small>${c[1]}</small><b>${c[2]}</b>`;
}

/* ---------- Bedienung ---------- */
const pick = (id, L) => { $(id).innerHTML = L.map(([v, a, b]) => `<button type="button" data-p="${v}">${a}${b ? `<small>${b}</small>` : ''}</button>`).join(''); $(id).querySelectorAll('[data-p]').forEach(x => x.addEventListener('click', () => act(x.dataset.p))); };
pick('#fSeg', [270, 310, 350, 390].map(f => ['fl:' + f, 'FL ' + f, deg(IC.temp(f * 100 * IC.FT))])); pick('#cSeg', [['sec:0', 'Cloud'], ['sec:1', 'Ice content'], ['sec:2', 'Radar echo']]); const KARTE = [['map:none', 'Clouds'], ['map:ice', 'Ice', 'at your level'], ['map:fl', 'Echo', 'at your level'], ['map:low', 'Echo below', 'at 10,000 ft']]; pick('#mSeg', KARTE); pick('#nSeg', KARTE);
const OUT = { none: 'ice melts', surge: 'compressor stops working', flame: 'ice puts out the flame', roll: 'thrust fades slowly', damage: 'vibration stays' }; pick('#kSeg', Object.keys(OUT).map(k => ['kind:' + k, IC.KINDS[k], OUT[k]])); $('#kSeg').lastElementChild.classList.add('wide'); pick('#pSeg', [['pwr:cruise', 'Cruise power'], ['pwr:idle', 'Flight idle']]); pick('#lSeg', Object.entries(IC.LEVELS).map(([k, v]) => ['lev:' + k, v[1], v[0] + ' g/m³'])); pick('#wSeg', [['wall:cold', 'Cold blade'], ['wall:warm', 'Warm vane']]);
pick('#gSeg', [['night:0', 'Day'], ['night:1', 'Night', 'St Elmo’s fire']]); pick('#rSeg', Object.entries(IC.ROUTES).map(([k, r]) => ['rt:' + k, r.n])); pick('#tSeg', [['tilt:0', 'Tilt 0°'], ['tilt:-4', 'Tilt −4°'], ['gain:0', 'Gain calibrated'], ['gain:1', 'Gain max']]);
$('#lgI').innerHTML = [['rgb(110,190,250)', '0.5'], ['rgb(40,105,235)', '1.2'], ['rgb(84,52,214)', '2'], ['rgb(122,24,176)', '3 g/m³']].map(([c, n]) => `<span><i class="sq" style="--c:${c}"></i>${n}</span>`).join(''); $('#lgR').innerHTML = [['#19b24b', 'light'], ['#f2d322', 'moderate'], ['#e5342b', 'heavy'], ['#d63ad6', 'intense']].map(([c, n]) => `<span><i class="sq" style="--c:${c}"></i>${n}</span>`).join('');
$('#sgL').innerHTML = [['TAT near 0 °C', 'although it should be well below'], ['“Rain” on the windshield', 'at temperatures far below freezing'], ['No strong echo at your level', 'but heavy rain below you'], ['Clean airframe', 'ice detector silent'], ['Light to moderate turbulence', 'in cloud near deep convection'], ['Ozone or humid smell', 'and St Elmo’s fire at night'], ['Wrong airspeed', 'if pitot tubes fill with ice']].slice(0).filter(a => !/^Ozone/.test(a[0])).map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');
$('#specs').innerHTML = [['27,000 ft', 'typical altitude of an event'], ['−27 °C', 'typical temperature'], ['about 60 %', 'of the events in Asia'], ['2 to 3 g/m³', 'near the towers, over 17 NM'], ['about 5 %', 'of the reflectivity of rain'], ['0 °C', 'TAT in ice crystals'], ['over 20 NM', 'from large storms, upwind'], ['10 °C TAT', 'or less: engine anti-ice in moisture']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && tGet() >= +tSl.max - 0.01) tSet(+tSl.min); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { tSet(+tSl.min); S.play = true; syncUi(); }); tSl.addEventListener('input', () => { S.play = false; tSet(+tSl.value); syncUi(); }); $('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT|SUMMARY/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  setStorm(); buildViews(); $$('[data-p]').forEach(b => b.setAttribute('aria-pressed', isActive(b.dataset.p))); $('#lblBtn').checked = S.labels; const r = IC.ROUTES[S.rt], j = IC.judge(S.rt);
  $('#rtV').className = 'verdict ' + r.v; setOut('#rtV', `<b>${{ good: 'Good.', warn: 'Not ideal.', bad: 'Do not do this.' }[r.v]}</b> ${r.why}`); setOut('#rtF', [['Closest tower', NM_(j.min)], ['Time in high ice content', min_(j.ice)], ['Extra distance', j.extra < 0.5 ? 'none' : Math.round(j.extra) + ' NM']].map(q => `<div><dt>${q[0]}</dt><dd>${q[1]}</dd></div>`).join(''));
  const z = IC.zone(S.pwr, IC.tat(IC.temp(ALT()), MACH)); setOut('#znP', S.pwr === 'idle' ? 'At idle the partial melting reaches from the rear booster stages to the HP compressor inlet.' : 'At cruise power only the front booster stages lie in the melting zone.');
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); tSl.value = tGet(); setOut('#hudT', { storm: 'Along the section', engine: va() ? 'Close-up' : IC.PWR[S.pwr].n, signs: 'Temperature', avoid: 'Weather radar' }[S.mode]); if (LES) LES.refresh(); uiDirty = true;
}

/* ---------- Flugzeug an seinen Platz ---------- */
let tbS = 0; const wob = (t, a, b, c) => Math.sin(t * a) * 0.5 + Math.sin(t * b + 1.3) * 0.32 + Math.sin(t * c + 4.1) * 0.18;
function placeAir(dt, now) {
  const t = now / 1000; let dh = 0; if (S.mode === 'storm') { PX3.set(S.x * 1000, ALT(), 0); POSE.hd = 0; } else { const u = S.p / 100, q = IC.fly(S.rt, u), a = IC.fly(S.rt, Math.max(0, u - 0.01)), b = IC.fly(S.rt, Math.min(1, u + 0.01)); PX3.set(q.x, q.y, q.z); POSE.hd = q.hd; dh = Math.atan2(Math.sin(b.hd - a.hd), Math.cos(b.hd - a.hd)); }
  const w = IC.iwc(PX3.x, PX3.y, PX3.z); PRB.w = w; tbS += (clamp(w * 0.16, 0, 0.4) - tbS) * Math.min(1, dt * 2.5); if (!PLN.g || !PLN.g.visible) return;
  PLN.g.position.copy(PX3); PLN.g.position.y += tbS * 1.4 * wob(t, 3.1, 5.3, 7.9); PLN.g.rotation.order = 'YZX'; PLN.g.rotation.set(clamp(dh * 3, -0.42, 0.42) + tbS * 0.06 * wob(t + 9, 2.3, 3.7, 6.1), -POSE.hd, 0.035 + tbS * 0.012 * wob(t + 5, 3.3, 5.1, 7.7)); planeLife(dt, now); CRY.step(dt, w, false);
}

/* ---------- Grösse und Bildschleife ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); sizeVol(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); uiDirty = true; if (!resize.a || Math.abs(resize.a - camera.aspect) > 0.12) { resize.a = camera.aspect; go(S.view, true); } }
window.addEventListener('resize', resize);
let shK = 0; function shiftView() { const w = stage.clientWidth, h = stage.clientHeight, hd = $('#hud'), on = !phone() && hd.offsetWidth > 0 && S.view !== 'pilot', to = on ? (hd.offsetWidth + 16) / 2 * (w < 900 ? 1 : 0.6) : phone() && hd.offsetWidth > 0 && S.view !== 'pilot' ? hd.offsetWidth * 0.27 : 0; shK += (to - shK) * (window.ICX_STOP ? 1 : 0.12); if (Math.abs(to - shK) < 0.3) shK = to; const dy = phone() && S.view !== 'pilot' ? -h * 0.07 : 0; if (shK > 0.3 || dy) camera.setViewOffset(w, h, shK, dy, w, h); else camera.clearViewOffset(); }
let last = performance.now(), lastUi = 0, wall = 0; const HZ0 = new T.Color('#bdd2e8'), WEISS = new T.Color('#c9d3de'), _d = V(0, 0, 0), BG = { hell: new T.Color('#dfe7f1'), dunkel: new T.Color('#121c30') }, dark = () => { const a = document.documentElement.dataset.theme; return a === 'dark' || a !== 'light' && matchMedia('(prefers-color-scheme:dark)').matches; };
envHooks.push(t => { scene.environment = t; cabScene.environment = t; });
function frame(now, dt) {
  const M = S.mode, v = S.view; wall += dt; CRY.off(); if (S.play) { if (M === 'storm') S.x += dt * 9; else if (M === 'avoid') S.p += dt * 1.7; else { const heiss = M === 'engine' && !/none|roll/.test(S.kind); S.t += dt * (heiss ? lerp(0.42, 0.11, smooth(S.t, 7.8, 7.98) * (1 - smooth(S.t, 8.9, 9.4))) : 0.42); } if (tGet() >= +tSl.max) { tSet(+tSl.max); S.play = false; syncUi(); } }
  if (VOL_ON()) { const o = PX3.clone(), h0 = POSE.hd; placeAir(dt, now); if (nah()) { _d.copy(PX3).sub(o); const dh = h0 - POSE.hd, tu = q => { q.sub(o).applyAxisAngle(V(0, 1, 0), dh).add(PX3); }; if (tw) { const c = camPose(v); tw.p1 = c.p; tw.t1 = c.t; tw.p0.add(_d); tw.t0.add(_d); } else { tu(camera.position); tu(controls.target); } } blitz(dt); }
  const e = encNow(), sg = M === 'signs', pr = IC.probe(S.t, SIGY, MACH, S.lev); if (sg) { PRB.w = IC.enc(S.t, { kind: 'surge', lev: S.lev, pwr: S.pwr }).w; PRB.k = pr.k; }
  if (v === 'nose') { PLN.g.position.set(0, SIGY, 0); PLN.g.rotation.set(0.006 * wob(now / 1000, 1.3, 2.1, 3.7), 0, 0.03 + 0.003 * wob(now / 1000, 1.1, 2.3, 3.1)); planeLife(dt, now); CRY.step(dt, PRB.w, true); }
  karteOben(); wege(); symbol(PX3, POSE.hd); VC.uBoil.value = now / 1000 * 10 % 100000; terrU.uT.value = now / 1000;
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), k = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, k); controls.target.lerpVectors(tw.t0, tw.t1, k); camera.lookAt(controls.target); if (u >= 1) tw = null; } else if (v !== 'pilot') controls.update();
  camera.fov += (go.f - camera.fov) * Math.min(1, dt ? dt * 6 : 1); if (v === 'pilot') cabCams(); const cd = camera.position.distanceTo(controls.target); if (VOL_ON() && !nah() && camera.position.y < 250) camera.position.y = 250;
  camera.near = v === 'pilot' ? 1.5 : srgb() ? 0.03 : clamp(cd * 0.02, 0.05, 4000); camera.far = srgb() ? 80 : 1.6e6;
  // Himmel: frei, in der Eiswolke milchig oder heller Grund für Triebwerk und Sonde
  const N = S.night && v === 'pilot', fill = srgb() ? 1 : sg ? smooth(PRB.w, 0.02, 1.4) * 0.97 : 0; setDay(N ? 0.02 : 1); skyU.uFill.value = fill; skyU.uFillC.value.copy(srgb() ? dark() ? BG.dunkel : BG.hell : WEISS); skyU.uHaze.value = 0.35; const hoch = smooth(camera.position.y, 6000, 60000); skyU.uHigh.value = lerp(0.6, 0.85, hoch);
  if (N) skyU.uHazeC.value.copy(_ca.set(NGTC.fog)).lerp(_cb.copy(WEISS).multiplyScalar(0.12), fill); else skyU.uHazeC.value.copy(HZ0).lerp(WEISS, fill * 0.9).multiplyScalar(1 - 0.10 * fill); terrU.uVis.value = sg ? lerp(260, 6, smooth(fill, 0, 0.6)) : nah() ? 260 : 900; VC.uNr.value = nah() ? cd * 1.25 : 0; VC.uFar.value = nah() ? 260000 : 1.4e6; VC.uHz.value = isCut() ? 1e8 : nah() ? 330000 : 900000; VC.uMil.value = nah() && VOL_ON() ? 0.9 * smooth(PRB.w, 0.03, 0.4) : 0;
  hemiL.intensity = srgb() ? v === 'vane' || v === 'tat' ? 0.38 : 0.55 : N ? 0.17 : lerp(0.46, 0.62, fill); keyL.intensity = srgb() ? v === 'vane' || v === 'tat' ? 0.95 : 1.4 : N ? 0.1 : lerp(1, 0.45, fill); keyL.position.copy(srgb() ? _d.set(-0.35, 0.75, 0.75) : SUN).multiplyScalar(1000);
  if (ENG.visible) { stepEngine(dt, e, wall); stepVols(wall); } if (VAN.visible) stepVane(dt, e); if (SON.visible) stepProbe(dt, PRB.w, PRB.k, wall);
  shiftView(); camera.updateProjectionMatrix(); if (isCut()) camera.projectionMatrix.elements[5] *= STR; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert(); lineMats.forEach(m => { m.uniforms.uPx.value = 2 * Math.tan(camera.fov * DEG / 2) / stage.clientHeight; });
  draw(); if (v === 'pilot') { GLS.uW.value = clamp(PRB.w / 1.4, 0, 1); GLS.uWet.value = clamp(PRB.w / 1.8, 0, 1); GLS.uT.value = wall; GLS.uAs.value = camera.aspect; GLS.uN.value = N ? 1 : 0; GLS.uElm.value = N ? smooth(PRB.w, 0.4, 1.6) : 0; screens(now, e, pr); cabScene.userData.h.intensity = N ? 0.12 : lerp(0.75, 0.95, fill); cabScene.userData.k.intensity = N ? 0.04 : lerp(0.7, 0.25, fill); renderer.render(glsS, compC); renderer.clearDepth(); renderer.render(cabScene, cabCam); }
  if (now - lastUi > 160 || uiDirty) { lastUi = now; uiDirty = false; setOut('#hudTab', hudHtml()); hudCanvas(); setLabel(lbL, 'Your level', 'FL ' + S.fl); setLabel(lbA, 'A321neo', nah() ? '' : flT(PX3.y)); setOut('#tOut', M === 'storm' ? Math.abs(Math.round(S.x)) + ' km ' + (S.x < 0 ? 'W' : 'E') : M === 'avoid' ? Math.round(S.p) + ' %' : S.t.toFixed(1) + ' min'); if (document.activeElement !== tSl || S.play) tSl.value = tGet(); if (LES && S.play) LES.refresh(); }
  updCall(); updLabels(); $('#hint').classList.add('gone');
}
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!window.ICX_STOP && !document.hidden) frame(now, dt); }

/* ---------- Los ---------- */
buildLessons(); Rahmen.init({ onTab: n => { if (RANGE[n] && S.mode !== n) { S.play = n !== 'storm'; if (n === 'engine' || n === 'signs') S.t = 1; if (n === 'avoid') S.p = 5; S.map = ''; S.night = false; setMode(n); } syncUi(); }, onLayout: resize });
resize(); S.play = false; S.x = -70; setMode('storm', 'wide'); requestAnimationFrame(t => { tick(t); $('#load').classList.add('done'); });
