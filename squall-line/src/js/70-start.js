// Start: Kameras, Schilder, Anzeigen, Bedienung, Bildschleife.
const VIEWS = {
  line: [['front', 'From ahead', 'Ahead'], ['low', 'Leading edge', 'Edge'], ['side', 'Section', 'Section'], ['wide', 'Whole section', 'Whole'], ['above', 'From above', 'Above'], ['rear', 'From behind', 'Behind']],
  passage: [['ground', 'Look west', 'West'], ['field', 'Airfield', 'Field'], ['side', 'From the side', 'Side'], ['map', 'Radar', 'Radar']],
  avoid: [['map', 'Radar map', 'Map'], ['chase', 'Behind the aircraft', 'Behind'], ['cockpit', 'Pilot’s view', 'Pilot'], ['wide', 'From the side', 'Side']],
};
VIEWS.practice = [];
const viewsOf = () => VIEWS[S.mode], phone = () => matchMedia('(max-width:820px)').matches;
const STR = 1.8;                                                                                        // ganzer Schnitt: Höhen gestreckt
let tw = null; controls.addEventListener('start', () => { tw = null; });
const PX3 = V(0, 0, 0), AIR = SQ.env(190000, 0, 10600, 3), POSE = { hd: Math.PI }, EYE = V(20, groundY(20, 22) + 4, 22);
const RI = (az, el) => V(Math.sin(az * DEG) * Math.cos(el), Math.sin(el), -Math.cos(az * DEG) * Math.cos(el));   // Kompassrichtung, Winkel nach oben
function look(p, d, fov) { return { p: p.clone(), t: p.clone().addScaledVector(d, 2), fov, l: true }; }
function camPose(id) {
  const as = camera.aspect, f = Math.max(1, 1.4 / Math.max(0.45, as)), M = S.mode, xf = LN.x, L = LN.L;
  if (M === 'line') {
    if (id === 'front') return { t: V(xf - 7000, 4600, ZC + 4000), p: V(xf - 7000 + 47000 * f, 4600 + 1700 * f, ZC + 4000 + 40000 * f), fov: 42 };
    if (id === 'low') { const z = ZC + 6000, x = frontX(z); return { t: V(x - 3000, 3000, z - 9000), p: V(x + 15500 * f, 2500, z + 7500 * f), fov: 50 }; }
    if (id === 'side' || id === 'wide') { const x0 = frontX(ZC + CUT), w = id === 'side' ? 46000 : 128000, c = id === 'side' ? x0 - 9500 - L.lead * 0.5 : x0 - 42000, y = id === 'side' ? 7000 : 9000, D = w / 2 / Math.tan(15 * DEG) / Math.max(as, 0.5) * (as < 1 ? 0.8 : 1); return { t: V(c, y, ZC + CUT), p: V(c + D * 0.04, y + D * 0.02, ZC + CUT + D), fov: 30 }; }
    if (id === 'rear') return { t: V(xf - 60000, 5000, ZC), p: V(xf - 60000 - 115000 * f, 5000 + 27000 * f, ZC + 46000 * f), fov: 40 };
    const D = 130000 / Math.tan(19 * DEG) * Math.max(1, 0.95 / as); return { t: V(xf - 40000, 0, ZC), p: V(xf - 40000, D * 0.94, ZC + D * 0.30), fov: 38 };
  }
  if (M === 'passage') {
    if (id === 'ground') return look(EYE, RI(276, phone() ? 0.30 : 0.25), phone() ? 70 : 64);
    if (id === 'field') return { t: V(-62, GY + 6, 4), p: V(-62 + 64 * f, GY + 6 + 11 * f, 4 + 62 * f), fov: 46 };
    if (id === 'side' && S.t > 24) { const D = Math.max(48000, 118000 - SQ.at(S.t)) * f; return { t: V(2000, 3800, 0), p: V(-D, 9000, 30000 * f), fov: 40 }; }   // Rückseite: von Westen auf die abziehende Linie
    if (id === 'side') { const c = -SQ.at(clamp(-S.t, -20, 20)) * 0.35, D = 60000 * f; return { t: V(c - 3000, 4600, -2000), p: V(c + D * 0.62, 4600 + D * 0.045, D * 0.75), fov: 40 }; }
    const D = 95000 / Math.tan(19 * DEG) * Math.max(1, 0.95 / as); return { t: V(-15000, 0, -6000), p: V(-15000, D * 0.96, -6000 + D * 0.24), fov: 38 };
  }
  const p = PX3, h = POSE.hd, fx = Math.cos(h), fz = Math.sin(h), R = (a, b, y) => V(p.x + fx * a - fz * b, p.y + y, p.z + fz * a + fx * b);
  if (id === 'cockpit') return look(R(24, 0, 2), V(fx, 0.02, fz), 60); if (id === 'chase') return { t: R(8, 0, 1), p: R(-88 * f, 30 * f, 15 * f), fov: 46 }; if (id === 'wide') return { t: V(p.x * 0.5, 6500, ZC - 20000), p: V(p.x * 0.5 + 30000, 30000 * f, ZC + 175000 * f), fov: 40 };
  const D = (phone() ? 185000 : 245000) / Math.tan(19 * DEG) * Math.max(0.95, 1.32 / as) * 0.9; return { t: V(4000, 0, ZC - 24000), p: V(4000, D * 0.96, ZC - 22000 + D * 0.22), fov: 38 };
}
function go(id, instant) {
  const L = viewsOf(); if (!L.some(v => v[0] === id)) id = L[0][0]; const alt = S.view; S.view = id; if (S.mode === 'line' && /side|wide|rear|low/.test(id)) S.echo = false; setLine(); if (S.mode === 'avoid') placeAir(0, performance.now()); buildViews();
  const c = camPose(id), nah = S.mode === 'avoid' && id !== 'map' && id !== 'wide' || id === 'field', far = S.mode + !!c.l + nah, jump = go.k !== far; go.k = far; go.f = c.fov; go.l = !!c.l; go.n = nah; controls.minDistance = c.l ? 1 : nah ? 35 : 6000; controls.maxDistance = c.l ? 3 : nah ? 900 : 900000; controls.maxPolarAngle = c.l ? Math.PI * 0.97 : S.mode === 'avoid' && nah ? Math.PI * 0.8 : Math.PI * 0.495; controls.enableZoom = controls.enablePan = !c.l; controls.rotateSpeed = c.l ? -0.36 : 1;
  const cut = isCut() !== /side|wide/.test(alt) && S.mode === 'line'; if (instant || jump || c.l || cut || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.fov = c.fov; tw = null; controls.update(); uiDirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1200 }; uiDirty = true;
}
function buildViews() { const sg = $('#camSeg'), k = viewsOf().map(v => v[0]).join() + S.mode; if (sg._k !== k) { sg._k = k; sg.innerHTML = viewsOf().map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); sg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => act('view:' + b.dataset.v))); } $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === S.view; b.setAttribute('aria-pressed', on); if (on && sg.scrollWidth > sg.clientWidth) sg.scrollLeft = b.offsetLeft - (sg.clientWidth - b.offsetWidth) / 2; }); }
const RANGE = { line: [0, 8, 0.05], passage: [-50, 110, 0.25], avoid: [0, 100, 0.1] }, tSl = $('#tSl'), tGet = () => S.mode === 'line' ? S.h : S.mode === 'passage' ? S.t : S.p, tSet = v => { if (S.mode === 'line') S.h = v; else if (S.mode === 'passage') S.t = v; else S.p = v; };
function setMode(m, view) { S.mode = m; const r = RANGE[m]; tSl.min = r[0]; tSl.max = r[1]; tSl.step = r[2]; tSl.value = tGet(); go(view || VIEWS[m][0][0], true); syncUi(); }

/* ---------- Übung ---------- */
const PR = { q: null, pick: -1, n: 0, ok: 0 }; let inPractice = false;
function newQ() { PR.q = SQ.question(Math.random); PR.pick = -1; Object.assign(S, DEF); S.play = false; setMode('line', 'front'); }
function answer(i) { if (PR.pick >= 0) return; PR.pick = i; PR.n++; if (i === PR.q.c) PR.ok++; const [m, v, x] = PR.q.v; Object.assign(S, DEF); if (m === 'line') S.h = x; else if (m === 'passage') S.t = x; else { S.rt = x; S.p = 30; } S.play = m === 'avoid'; setMode(m, v); }
function drawQuiz() {
  if (!PR.q) return; setOut('#qzS', `<b>${PR.ok}</b> of ${PR.n} right`); setOut('#qzQ', PR.q.q); const h = PR.q.a.map((a, i) => `<button type="button" data-o="${i}" class="${PR.pick >= 0 ? i === PR.q.c ? 'ok' : i === PR.pick ? 'bad' : '' : ''}"${PR.pick >= 0 ? ' disabled' : ''}>${a}</button>`).join(''); if ($('#qzO')._h !== h) { setOut('#qzO', h); $$('#qzO button').forEach(b => b.addEventListener('click', () => answer(+b.dataset.o))); }
  const w = $('#qzW'); w.hidden = PR.pick < 0; if (PR.pick >= 0) { w.className = 'verdict ' + (PR.pick === PR.q.c ? 'good' : 'bad'); setOut(w, `<b>${PR.pick === PR.q.c ? 'Right.' : 'Not quite.'}</b> ${PR.q.why}`); } $('#qzN').textContent = PR.pick >= 0 ? 'Next question ›' : 'Skip this one ›';
}
$('#qzN').addEventListener('click', () => { newQ(); syncUi(); });

/* ---------- Schilder ---------- */
const lp = V(0, 0, 0), ml = () => S.mode === 'line', V_ = v => S.view === v, zs = ZC + CUT, sx = s => frontX(zs) - s, full = () => S.h > 1.6;
label('Convective line', 'towers to 40,000 ft', '#d6246e', () => isCut() ? lp.set(sx(10000 + LN.L.lead), 600 + 11600 * LN.L.H, zs) : lp.set(frontX(ZC + 22000) - 9000 - LN.L.lead, 13000 * LN.L.H, ZC + 22000), () => ml() && full() && !V_('low') && !V_('rear') || S.mode === 'avoid' && V_('wide'), 1);
label('Transition zone', 'weak echo', '#5a6b80', () => lp.set(sx(21000 + LN.L.lead), 2100, zs), () => ml() && V_('wide') && full(), 2);
label('Stratiform region', 'steady rain', '#1d6fe0', () => isCut() ? lp.set(sx(60000), 9900, zs) : lp.set(frontX(ZC + 10000) - 62000, 10800, ZC + (V_('rear') ? -10000 : 10000)), () => ml() && full() && LN.L.st > 0.6 && !V_('low') && !V_('side'), 2);
label('Melting layer', '0 °C, bright band', '#e08a1e', () => lp.set(isCut() ? sx(62000) : sx(75000), 3700, isCut() ? zs : ZC + 20000), () => ml() && (V_('wide') && S.sec === 2 || V_('rear')) && LN.L.st > 0.6, 3);
label('Shelf cloud', 'above the gust front', '#0e7c86', () => ml() ? V_('low') ? lp.set(frontX(ZC - 6000) - 400, 1900, ZC - 6000) : isCut() ? lp.set(sx(1000), 2500, zs) : lp.set(frontX(ZC - 34000) - 500, 1500, ZC - 34000) : lp.copy(EYE).addScaledVector(RI(268, Math.atan2(1500, Math.max(2500, -SQ.at(S.t)))), 5000), () => LN.L.arc > 0.5 && LN.L.lead < 4000 && (ml() ? V_('low') || V_('side') || V_('front') && S.h > 1.6 : S.mode === 'passage' && V_('ground') && S.t > -16 && S.t < -2.2), 1);
label('Roll cloud', 'detached tube', '#0e7c86', () => { const z = isCut() ? zs : ZC - 6000; return lp.set(frontX(z) - 800, 2000, z); }, () => ml() && LN.L.lead >= 7000 && (isCut() && V_('side') || V_('low')), 1);
label('Gust front', 'wind shift', '#2f8bff', () => ml() ? isCut() ? lp.set(sx(-600), 700, zs) : lp.set(frontX(ZC - 2000), 500, ZC - 2000) : V_('side') ? lp.set(LN.x + SQ.front(-ZC, 0), 600, 0) : V_('map') ? lp.set(frontX(14000), 600, 14000) : lp.copy(EYE).addScaledVector(RI(292, 0.02), 5000), () => ml() && (isCut() || V_('low') || V_('above') && S.h > 1.6) && full() || S.mode === 'passage' && (V_('side') || V_('map') || V_('ground') && S.t < -1.5 && S.t > -10), 2);
label('Cold pool', 'heavy, cold air', '#1d6fe0', () => lp.set(sx(V_('side') ? 17000 : 30000), 900, zs), () => ml() && isCut() && S.sec === 1 && full(), 2);
label('Warm inflow', 'moist air', '#e8780c', () => lp.set(sx(V_('side') ? -10500 : -24000), 1300, zs), () => ml() && isCut() && S.sec === 1 && (S.flow === 'in' || S.flow === 'all' || !S.flow), 2);
label('Updraught', '', '#e8780c', () => lp.set(sx(SQ.TOW + LN.L.lead + 4200 + LN.tilt * 0.5), 6300, zs), () => ml() && V_('side') && (S.flow === 'in' || S.flow === 'all'), 2);
label('Rear inflow jet', 'dry air from behind', '#2f6fe0', () => V_('side') ? lp.set(sx(24000), 3300, zs) : lp.set(sx(68000), 5200, zs), () => ml() && isCut() && (S.flow === 'rij' || S.flow === 'all'), 1);
label('Anvil', 'ice crystals', '#1d6fe0', () => lp.set(sx(-9000), 11700, zs), () => ml() && V_('side') && LN.L.st > 0.4 && S.h < 6.4, 3);
label('Bow apex', 'strongest gusts', '#e0364b', () => lp.set(frontX(ZC + 4000) + 3000, 800, ZC + 4000), () => ml() && (V_('above') || V_('front')) && LN.L.bow > 16500 && S.h < 6.6, 1);
label('Gap', 'about 10 NM', '#e0364b', () => lp.set(SQ.front(26000, 0) + 6000, 900, ZC + 26000), () => S.mode === 'avoid' && V_('map'), 2);
label('You are here', 'airfield LXXX', '#d6246e', () => lp.set(0, 700, 0), () => S.mode === 'passage' && (V_('side') || V_('map')), 1);
const lbW = label('Wind', '', '#e0364b', () => lp.set(-52, GY + 10.5, 34), () => S.mode === 'passage' && V_('field'), 1);
const lbA = label('A321neo', '', '#d6246e', () => lp.copy(PX3).add(V(0, V_('chase') ? 11 : 600, 0)), () => S.mode === 'avoid' && !V_('cockpit'), 1);

/* ---------- Werte und Ansage ---------- */
let uiDirty = true; const setOut = (el, h) => { const e = typeof el === 'string' ? $(el) : el; if (e._h !== h) { e._h = h; e.innerHTML = h; } }, row = (n, a, c, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${c || 'ok'}">${a}</td></tr>`, kurz = (a, b) => phone() ? b : a;
const w3 = d => String(Math.round(d / 10) * 10 || 360).padStart(3, '0') + '°', nmT = d => d < 3 ? 'inside' : Math.round(d) + ' NM', ICE = ['none', 'light', 'moderate', 'severe'];
function hudHtml() {
  if (S.mode === 'line') { const L = LN.L; return row('Tops', full() ? ftT(SQ.TOP(L) + 900) : ftT(SQ.TOP(L))) + row(kurz('Strongest gusts', 'Gusts'), Math.round(lerp(lerp(38, 60, L.mx), 78, L.bow / 27000 * (S.h < 6.4 ? 1 : 0.2)) * (S.h > 6.4 ? 0.62 : 1)) + ' kt', 'bad') + row('Movement', 'east, 40 kt', '', 1) + row('Age', S.h.toFixed(1) + ' h', '', 1); }
  if (S.mode === 'passage') { const w = SQ.wx(S.t); return row('Wind', `${w3(w.dir)} ${Math.round(w.mean)}${w.gust - w.mean >= 9.5 ? ' G' + Math.round(w.gust) : ''} kt`, w.gust > 34 ? 'bad' : 'ok') + row('QNH', w.q.toFixed(1) + ' hPa') + row(kurz('Temperature', 'Temp.'), deg(w.T)) + row('Visibility', w.vis >= 10000 ? '10 km or more' : w.vis >= 5000 ? Math.floor(w.vis / 1000) + ' km' : fmt(Math.floor(w.vis / 100) * 100) + ' m', w.vis < 1600 ? 'bad' : 'ok', 1); }
  return row('Altitude', ftT(PX3.y), '', 1) + row(kurz('Strong echo', 'Echo'), nmT(AIR.D), AIR.D < 20 ? 'bad' : 'ok') + row('Turbulence', SQ.TURB(AIR.tb), AIR.tb >= 0.3 ? 'bad' : 'ok') + row('Hail', SQ.HAIL[AIR.hail], AIR.hail > 1 ? 'bad' : AIR.hail ? 'warn' : 'ok') + row('Icing', ICE[AIR.ice], AIR.ice > 1 ? 'bad' : AIR.ice ? 'warn' : 'ok', 1);
}
const callEl = $('#call'), STT = { cells: ['green', 'Separate cells', 'Each storm has its own outflow. There are still wide gaps, but the cold air is already spreading between them.'], line: ['amber', 'Mature line', 'The cells have merged. Towers in front, a shelf cloud above the gust front and a growing area of rain behind.'], bow: ['red', 'Bow echo', 'The rear inflow jet pushes the centre forward. Damaging straight-line winds blow at the apex.'], decay: ['blue', 'Decaying line', 'The gust front has run away from the towers. They sink, but the rain and new cells along the gust front remain.'] };
function updCall() {
  let c; if (S.mode === 'line') { const s = STT[SQ.stage(S.h)]; c = [s[0], 'Stage', s[1]]; } else if (S.mode === 'passage') { const p = SQ.phase(S.t); c = [{ ahead: 'green', gust: 'red', core: 'red', trans: 'amber', strat: 'blue', wake: 'amber', after: 'green' }[p[0]], 'Now', S.t < -0.5 ? 'Gust front in ' + Math.round(-S.t) + ' min' : p[2]]; }
  else c = AIR.D < 3 ? ['red', 'In the storm', 'Severe'] : AIR.D < 20 ? ['amber', 'Too close', 'Under 20 NM'] : ['green', 'Clear', 'Over 20 NM away']; const key = c.join(); if (callEl._k === key) return; callEl._k = key; callEl.className = 'on ' + c[0]; callEl.innerHTML = `<small>${c[1]}</small><b>${c[2]}</b>`;
}

/* ---------- Bedienung ---------- */
const pick = (id, L) => { $(id).innerHTML = L.map(([v, a, b]) => `<button type="button" data-p="${v}">${a}${b ? `<small>${b}</small>` : ''}</button>`).join(''); $(id).querySelectorAll('[data-p]').forEach(x => x.addEventListener('click', () => act(x.dataset.p))); };
pick('#hSeg', SQ.STAGES.map(([k, h, n]) => ['h:' + h, n, h < 1 ? 'first hour' : 'after ' + Math.round(h) + ' hours'])); pick('#eSeg', [['echo:0', 'Clouds'], ['echo:1', 'Radar echo']]); pick('#cSeg', [['sec:0', 'Cloud'], ['sec:1', 'Air masses'], ['sec:2', 'Radar echo']]); pick('#fSeg', [['flow:in', 'Warm inflow'], ['flow:cold', 'Downdraught'], ['flow:rij', 'Rear inflow jet'], ['flow:all', 'All'], ['flow:none', 'None']]); $('#fSeg').lastElementChild.classList.add('wide'); pick('#sSeg', Object.entries(SQ.SHEAR).map(([k, s]) => ['shear:' + k, s.n]));
pick('#rSeg', Object.entries(SQ.ROUTES).map(([k, r]) => ['rt:' + k, r.n])); $('#rSeg').lastElementChild.classList.add('wide'); pick('#aSeg', [['att:1', 'With attenuation'], ['att:0', 'Without']]);
$('#repL').innerHTML = SQ.REPORTS.map(r => `<button type="button" class="ev" data-m="${r.t}"><span>${SQ.clock(r.t)}</span><b>${r.why}</b><small>${r.txt}</small></button>`).join(''); $$('#repL .ev').forEach(b => b.addEventListener('click', () => { S.t = +b.dataset.m; S.play = false; go(S.view); syncUi(); }));
$('#sigL').innerHTML = SQ.SIGMET.map(([a, b]) => `<div class="ev sg"><b>${a}</b><small>${b}</small></div>`).join('');
$('#lg').innerHTML = [['#19b24b', 'light'], ['#f2d322', 'moderate'], ['#e5342b', 'heavy'], ['#d63ad6', 'intense']].map(([c, n]) => `<span><i class="sq" style="--c:${c}"></i>${n} echo</span>`).join('');
$('#specs').innerHTML = [['20 NM', 'distance from a severe storm'], ['40 NM', 'between two severe storms'], ['+16 kt', 'to 22 kt or more, 1 minute: SQ'], ['1,000 ft', 'above the top per 10 kt of wind'], ['SQL TS', 'squall line in a SIGMET'], ['35,000 ft', 'tops: extremely hazardous'], ['over ½ covered', 'avoid the whole area'], ['4 hours', 'validity of a SIGMET for TS']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && tGet() >= +tSl.max - 0.01) tSet(+tSl.min); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { tSet(+tSl.min); S.play = true; syncUi(); }); tSl.addEventListener('input', () => { S.play = false; tSet(+tSl.value); syncUi(); }); $('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  setLine(); buildViews(); $$('[data-p]').forEach(b => b.setAttribute('aria-pressed', isActive(b.dataset.p))); $('#lblBtn').checked = S.labels; const s = STT[SQ.stage(S.h)]; setOut('#stT', s[1]); setOut('#stP', s[2]); setOut('#shP', SQ.SHEAR[S.shear].d + '.');
  const r = SQ.ROUTES[S.rt], j = SQ.judge(S.rt, 3); $('#rtV').className = 'verdict ' + (r.ok ? 'good' : 'bad'); setOut('#rtV', `<b>${r.ok ? 'Safe.' : 'Do not do this.'}</b> ${r.why}`); setOut('#rtF', [['Closest strong echo', nmT(j.min)], ['Worst turbulence', SQ.TURB(j.tb)], ['Extra distance', S.rt === 'wait' ? 'you do not cross' : Math.round(j.extra) + ' NM']].map(q => `<div><dt>${q[0]}</dt><dd>${q[1]}</dd></div>`).join(''));
  drawQuiz(); const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); tSl.value = tGet(); setOut('#hudT', S.mode === 'line' ? S.syn ? 'Surface chart' : 'Squall line' : S.mode === 'passage' ? 'Airfield LXXX' : 'Weather radar'); if (LES) LES.refresh(); uiDirty = true;
}

/* ---------- Flug ---------- */
let tbS = 0; const wob = (t, a, b, c) => Math.sin(t * a) * 0.5 + Math.sin(t * b + 1.3) * 0.32 + Math.sin(t * c + 4.1) * 0.18;
function placeAir(dt, now) {
  const q = SQ.fly(S.rt, S.p / 100), t = now / 1000; PX3.set(q.x, q.y, q.z + ZC); POSE.hd = q.hd; Object.assign(AIR, SQ.env(q.x, q.z, q.y, 3)); tbS += (AIR.tb * 0.8 - tbS) * Math.min(1, dt * 2.5); if (S.view === 'map' || S.view === 'wide') return;
  const P = plane(), a = SQ.fly(S.rt, Math.max(0, S.p / 100 - 0.01)), b = SQ.fly(S.rt, Math.min(1, S.p / 100 + 0.01)), dh = Math.atan2(Math.sin(b.hd - a.hd), Math.cos(b.hd - a.hd)), pit = clamp((b.y - a.y) / 3000, -0.09, 0.06);
  P.g.position.copy(PX3); P.g.position.y += tbS * 2.4 * wob(t, 7.1, 11.3, 17.9); P.g.rotation.order = 'YZX'; P.g.rotation.set(clamp(dh * 3, -0.42, 0.42) + tbS * 0.10 * wob(t + 9, 4.3, 7.7, 12.1), -q.hd, pit + 0.035 + tbS * 0.022 * wob(t + 5, 5.3, 9.1, 13.7)); P.g.visible = S.view === 'chase'; planeLife(dt, now);
}
const PARKH = 3.6;
function parkAir(dt, now) { const P = plane(); P.g.visible = true; P.g.rotation.set(0, Math.PI * 1.12, 0); P.g.position.set(-74, groundY(-74, -20) + PARKH, -20); planeLife(0, now); }

/* ---------- Grösse und Bildschleife ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); sizeVol(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); uiDirty = true; if (!resize.a || Math.abs(resize.a - camera.aspect) > 0.12) { resize.a = camera.aspect; go(S.view, true); } }
window.addEventListener('resize', resize);
let shK = 0; function shiftView() { const w = stage.clientWidth, h = stage.clientHeight, hd = $('#hud'), on = !phone() && hd.offsetWidth > 0 && !/ground|cockpit/.test(S.view), to = on ? (hd.offsetWidth + 16) / 2 * (w < 900 ? 1 : 0.6) : 0; shK += (to - shK) * (window.SQL_STOP ? 1 : 0.12); if (Math.abs(to - shK) < 0.3) shK = to; const dy = phone() ? -h * 0.07 : 0; if (shK > 0.3 || dy) camera.setViewOffset(w, h, shK, dy, w, h); else camera.clearViewOffset(); }
let last = performance.now(), lastUi = 0; const HZ0 = new T.Color('#bdd2e8'), GRAU = new T.Color('#929ca6'), _d = V(0, 0, 0);
// Wie dunkel ist es unter der Wolke an der Kamera: 1 = frei
function under() { const p = camera.position; if (p.y > 6000 || isCut()) return 1; const s = frontX(p.z) - p.x, e = smooth(97000 - Math.abs(p.z - ZC), -2000, 8000); return lerp(1, 0.74, e * LN.L.mx * smooth(s, -9000, 1500) * (1 - 0.35 * smooth(s, 16000, 40000)) * (1 - smooth(s, 70000, 105000))); }
function frame(now, dt) {
  const M = S.mode; if (S.play) { if (M === 'line') S.h += dt * 0.28; else if (M === 'passage') { const a = S.t; S.t += dt * lerp(0.30, 2.6, smooth(Math.abs(S.t - 3), 12, 30)); if (S.view === 'side' && a <= 24 && S.t > 24) go('side', true); } else S.p += dt * 1.7; if (tGet() >= +tSl.max) { tSet(+tSl.max); S.play = false; syncUi(); } setLine(); }
  const w = SQ.wx(M === 'passage' ? S.t : -30); if (M === 'avoid') { const o = PX3.clone(), h0 = POSE.hd; placeAir(dt, now); _d.copy(PX3).sub(o); if (go.n || go.l) { const dh = h0 - POSE.hd, tu = q => { q.sub(o).applyAxisAngle(V(0, 1, 0), dh).add(PX3); }; if (tw) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; tw.p0.add(_d); tw.t0.add(_d); } else { tu(camera.position); tu(controls.target); } } }
  else if (M === 'passage' && /field|ground/.test(S.view)) parkAir(dt, now); if (PLN.g && !(M === 'avoid' && S.view === 'chase' || M === 'passage' && /field|ground/.test(S.view))) PLN.g.visible = false;
  FIELD.visible = M === 'passage'; if (M === 'passage') { windsack(w, dt, now); setLabel(lbW, 'Wind', `${w3(w.dir)} ${Math.round(w.mean)}${w.gust - w.mean >= 9.5 ? ' G' + Math.round(w.gust) : ''} kt`); }
  blitz(dt); radarMap(); strom(); weg(); for (const k in FLOW) FLOW[k].m.material.uniforms.uT.value = now / 1000; VC.uBoil.value = now / 1000 * (M === 'line' ? 22 : 7) % 100000;
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
  camera.fov += (go.f - camera.fov) * Math.min(1, dt ? dt * 6 : 1); const cd = camera.position.distanceTo(controls.target); if (!go.l) { const g = groundY(camera.position.x, camera.position.z) + (go.n ? 3 : 250); if (camera.position.y < g) camera.position.y = g; }
  camera.near = go.l ? 1.5 : clamp(cd * 0.02, 0.8, 4000); camera.far = 1.6e6; TREES.visible = M === 'passage' && /ground|field/.test(S.view);
  const nah = go.n || go.l; VC.uNr.value = nah && M === 'avoid' && S.view === 'chase' ? cd * 1.2 : 0; VC.uFar.value = nah ? 260000 : 1.4e6; const un = under(), weit = nah ? M === 'passage' ? 150 : 330 : 900; VC.uHz.value = weit * 1000; terrU.uVis.value = nah ? M === 'passage' ? lerp(60, 170, smooth(un, 0.74, 1)) : 260 : 900; const hoch = smooth(camera.position.y, 6000, 60000);
  if (S.view === 'cockpit' && tbS > 0.01) { const t = now / 1000; camera.rotation.z += tbS * 0.03 * wob(t, 5.1, 8.3, 14.7); camera.rotation.x += tbS * 0.012 * wob(t + 3, 6.7, 10.1, 16.3); }
  if (Math.abs(un - (frame.u || 0)) > 0.004) { frame.u = un; terrU.uAmb.value = un; hemiL.intensity = 0.46 * un; keyL.intensity = lerp(0.3, 1, clamp((un - 0.72) / 0.25, 0, 1)); } skyU.uHaze.value = un < 0.99 ? 0.75 : 0.35; skyU.uHigh.value = lerp(0.6, 0.85, hoch); skyU.uHazeC.value.copy(HZ0).lerp(GRAU, clamp((1 - un) * 3.6, 0, 1)).multiplyScalar(lerp(1, 0.84, clamp((1 - un) * 3.4, 0, 1)));
  shiftView(); camera.updateProjectionMatrix(); if (M === 'line' && S.view === 'wide') camera.projectionMatrix.elements[5] *= STR; lineMats.forEach(m => { m.uniforms.uPx.value = 2 * Math.tan(camera.fov * DEG / 2) / stage.clientHeight; });
  draw(); if (now - lastUi > 160 || uiDirty) { lastUi = now; uiDirty = false; setOut('#hudTab', hudHtml()); hudCanvas(now); setLabel(lbA, 'A321neo', M === 'avoid' && S.view !== 'chase' ? ftT(PX3.y) : ''); setOut('#tOut', M === 'line' ? S.h.toFixed(1) + ' h' : M === 'passage' ? SQ.clock(S.t) + ' UTC' : Math.round(S.p) + ' %'); if (document.activeElement !== tSl) tSl.value = tGet(); if (M === 'passage') $$('#repL .ev').forEach(b => { const n = SQ.REPORTS.filter(r => r.t <= S.t + 0.01).pop(); b.classList.toggle('now', !!n && +b.dataset.m === n.t); }); if (LES && S.play) LES.refresh(); }
  updCall(); updLabels(); $('#hint').classList.add('gone');
}
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!window.SQL_STOP && !document.hidden) frame(now, dt); }

/* ---------- Los ---------- */
buildLessons(); Rahmen.init({ onTab: n => { const war = inPractice; inPractice = n === 'practice'; if (n === 'practice') { if (!PR.q || !war && PR.pick >= 0) newQ(); else if (!war) { S.play = false; setMode('line', 'front'); } } else if (RANGE[n] && S.mode !== n) { S.play = n !== 'line'; if (n === 'passage') S.t = START.t; if (n === 'avoid') S.p = START.p; S.echo = false; setMode(n); } syncUi(); }, onLayout: resize });
S.view = 'front'; resize(); S.play = false; setMode('line', 'front'); requestAnimationFrame(tick);
