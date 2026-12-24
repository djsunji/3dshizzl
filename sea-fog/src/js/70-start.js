// Start: Kameras, Schilder, Anzeigen, Bedienung, Bildschleife.
const VIEWS = {
  coast: [['sat', 'From above', 'Above'], ['coast', 'Along the coast', 'Coast'], ['city', 'Above Aberdeen', 'City'], ['beach', 'At the lighthouse', 'Shore'], ['cut', 'Section', 'Section']],
  day: [['ground', 'At the airport', 'Airport'], ['field', 'Over the airport', 'Over'], ['beach', 'At the lighthouse', 'Shore'], ['map', 'Map', 'Map']],
  flight: [['map', 'Map', 'Map'], ['chase', 'Behind the aircraft', 'Behind'], ['cockpit', 'Pilot’s view', 'Pilot']],
};
const viewsOf = () => VIEWS[S.mode], phone = () => matchMedia('(max-width:820px)').matches;
let tw = null; controls.addEventListener('start', () => { tw = null; });
const PX3 = V(0, 0, 0), POSE = { hd: 0 }, EYE = V(EYE0[0] * 1000, GY + 5, EYE0[1] * 1000); let AIR = SF.fly('go', 0);
const RI = (az, el) => V(Math.sin(az * DEG) * Math.cos(el), Math.sin(el), -Math.cos(az * DEG) * Math.cos(el));   // Kompassrichtung, Winkel nach oben
function look(p, d, fov) { return { p: p.clone(), t: p.clone().addScaledVector(d, 2), fov, l: true }; }
const km = (x, h, z) => V(x * 1000, h * 1000, z * 1000);
function camPose(id) {
  const as = camera.aspect, f = Math.max(1, 1.3 / Math.max(0.45, as)), M = S.mode;
  if (id === 'sat' || id === 'map') { const w = id === 'map' && M === 'day' ? 118 : 196, D = w / 2 / Math.tan(19 * DEG) * Math.max(1, 1.45 / as), c = id === 'map' && M === 'day' ? [-2, 8] : [-6, 40]; return { t: km(c[0], 0, c[1]), p: km(c[0], D * 0.95, c[1] + D * 0.30), fov: 38 }; }
  if (id === 'coast') return { t: km(-2, 0, 0), p: km(-2 + 44 * f, 25 * f, 0 + 46 * f), fov: 40 };
  if (id === 'city') return look(V(-6000, 900, 14000), RI(phone() ? 40 : 38, phone() ? -0.13 : -0.17), phone() ? 62 : 52);
  if (id === 'beach') return look(UFER, RI(phone() ? 69 : 66, phone() ? 0.05 : 0.035), phone() ? 52 : 46);
  if (id === 'cut') { const u = LG.u, w = 104, c = -14, D = w / 2 / Math.tan(14 * DEG) / Math.max(as, 0.62), h = as < 1 ? 20 : 25, n = [-u[1], u[0]]; return { t: km(u[0] * c, h, u[1] * c), p: km(u[0] * c + n[0] * D, h + D * 0.04, u[1] * c + n[1] * D), fov: 28 }; }
  if (id === 'ground') { const e = clamp((1.3 - as) / 0.4, 0, 1); return phone() ? look(EYE, RI(110, 0.05), 56) : look(EYE, RI(117 - 7 * e, 0.04 + 0.06 * e), 43 + 15 * e); }
  if (id === 'field') { const g = f * (SF.wx(S.t).vis < 1500 ? 0.45 : 0.66), p = [PARK[0] * 1000, PARK[1] * 1000]; return { t: V(p[0] + 40, GY + 8, p[1] - 10), p: V(p[0] - 92 * g, GY + 40 * g, p[1] + 96 * g), fov: 50 }; }
  const p = PX3, h = POSE.hd, fx = Math.sin(h), fz = -Math.cos(h), R = (a, b, y) => V(p.x + fx * a - fz * b, p.y + y, p.z + fz * a + fx * b);
  if (id === 'cockpit') return look(R(20, 0, 2), V(fx, -0.07, fz), 58); return { t: R(8, 0, 1), p: R(-84 * f, 26 * f, 19 * f), fov: 46 };
}
function go(id, instant) {
  const L = viewsOf(); if (!L.some(v => v[0] === id)) id = L[0][0]; const alt = S.view; S.view = id; if (id === 'cut' || nahV()) S.sst = false; if (S.mode === 'flight') placeAir(0, performance.now()); setLage(); buildViews();
  const c = camPose(id), nah = nahV(), far = S.mode + !!c.l + nah + TV.uVE.value, jump = go.k !== far; go.k = far; go.f = c.fov; go.l = !!c.l; go.n = nah; controls.minDistance = c.l ? 1 : nah ? 35 : 9000; controls.maxDistance = c.l ? 3 : nah ? 1500 : 900000; controls.maxPolarAngle = c.l ? Math.PI * 0.97 : Math.PI * (nah && S.mode === 'flight' ? 0.8 : 0.49); controls.enableZoom = controls.enablePan = !c.l; controls.rotateSpeed = c.l ? -0.36 : 1;
  if (instant || jump || c.l || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.fov = c.fov; tw = null; controls.update(); uiDirty = true; return; }
  if (alt !== id || S.view === 'cut') tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1200 }; uiDirty = true;
}
function buildViews() { const sg = $('#camSeg'), k = S.mode; if (sg._k !== k) { sg._k = k; sg.innerHTML = viewsOf().map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); sg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => act('view:' + b.dataset.v))); } $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === S.view; b.setAttribute('aria-pressed', on); if (on && sg.scrollWidth > sg.clientWidth) sg.scrollLeft = b.offsetLeft - (sg.clientWidth - b.offsetWidth) / 2; }); }
const RANGE = { coast: [0, 1, 1], day: [SF.T0, SF.T1, 0.05], flight: [0, 100, 0.1] }, tSl = $('#tSl'), tGet = () => S.mode === 'day' ? S.t : S.p, tSet = v => { if (S.mode === 'day') S.t = v; else S.p = v; };
function setMode(m, view) { S.mode = m; const r = RANGE[m]; tSl.min = r[0]; tSl.max = r[1]; tSl.step = r[2]; tSl.value = tGet(); $('#timebar').hidden = m === 'coast'; go(view || VIEWS[m][0][0], true); syncUi(); }

/* ---------- Übung ---------- */
const PR = { q: null, pick: -1, n: 0, ok: 0 }; let inPractice = false;
function newQ() { PR.q = SF.question(Math.random); PR.pick = -1; Object.assign(S, DEF); S.e = Object.assign({}, SF.E0); S.play = false; setMode('coast', 'coast'); }
function answer(i) { if (PR.pick >= 0) return; PR.pick = i; PR.n++; if (i === PR.q.c) PR.ok++; const v = PR.q.v; Object.assign(S, DEF); S.play = false; if (v.e) { S.e = Object.assign({}, SF.E0, v.e); S.cse = ''; setMode('coast', v.view); } else if (v.rt) { S.rt = v.rt; S.p = v.rt === 'go' ? 62 : 60; setMode('flight', v.view); } else { S.t = v.t; setMode('day', v.view); } syncUi(); }
function drawQuiz() {
  document.body.classList.toggle('quiz-on', inPractice && PR.pick < 0); if (!PR.q) return; setOut('#qzS', `<b>${PR.ok}</b> of ${PR.n} right`); setOut('#qzQ', PR.q.q); const h = PR.q.a.map((a, i) => `<button type="button" data-o="${i}" class="${PR.pick >= 0 ? i === PR.q.c ? 'ok' : i === PR.pick ? 'bad' : '' : ''}"${PR.pick >= 0 ? ' disabled' : ''}>${a}</button>`).join(''); if ($('#qzO')._h !== h) { setOut('#qzO', h); $$('#qzO button').forEach(b => b.addEventListener('click', () => answer(+b.dataset.o))); }
  const w = $('#qzW'); w.hidden = PR.pick < 0; if (PR.pick >= 0) { w.className = 'verdict ' + (PR.pick === PR.q.c ? 'good' : 'bad'); setOut(w, `<b>${PR.pick === PR.q.c ? 'Right.' : 'Not quite.'}</b> ${PR.q.why}`); } $('#qzN').textContent = PR.pick >= 0 ? 'Next question ›' : 'Skip this one ›';
}
$('#qzN').addEventListener('click', () => { newQ(); syncUi(); });

/* ---------- Schilder ---------- */
const lp = V(0, 0, 0), V_ = v => S.view === v, lk = () => S.mode === 'coast', ve = () => TV.uVE.value, quiz = () => inPractice && PR.pick < 0, ort = (p, h) => { const q = SF.PL[p]; return lp.set(q[1] * 1000, h * ve(), q[2] * 1000); }, auf = (a, h) => lp.set(LG.u[0] * a * 1000, h * ve(), LG.u[1] * a * 1000), WEIT = () => V_('sat') || V_('coast') || V_('map'), nebelDa = () => lk() ? /^(coast|inland)$/.test(LG.J.k) : true;
label('Fog bank', '', '#5b7088', () => V_('cut') ? auf(-34, 330) : V_('coast') ? lp.set(24000, 480 * ve(), 3000) : lp.set(30000, 400 * ve(), 6000), () => (lk() && nebelDa() || S.mode === 'day' && V_('map')) && !quiz() && (WEIT() || V_('cut')), 1);
label('Low stratus', '', '#5b7088', () => V_('cut') ? auf(-30, 420) : V_('beach') ? lp.copy(camera.position).addScaledVector(RI(60, 0.2), 900) : V_('city') ? lp.copy(camera.position).addScaledVector(RI(40, -0.05), 6000) : lp.set(20000, 480 * ve(), 8000), () => lk() && !quiz() && LG.J.k === 'stratus', 1);
label('Sea smoke', '', '#5b7088', () => V_('beach') ? lp.set(LH.p[0] + 1500, 42, LH.p[1] - 330) : V_('cut') ? auf(20, 150) : lp.set(26000, 400, 4000), () => lk() && !quiz() && LG.J.k === 'smoke', 1);
label('North Sea', '', '#1d6fe0', () => lp.set(78000, 100, 40000), () => V_('sat') || S.mode === 'flight' && V_('map'), 4);
label('Coldest water', 'along the coast', '#1d4fc0', () => lp.set(12000, 100, 34000), () => lk() && S.sst && WEIT(), 1);
label('Warmer water', 'far offshore', '#d08a10', () => lp.set(88000, 100, 6000), () => lk() && S.sst && V_('sat'), 1);
label('Aberdeen', '', '#0b2350', () => V_('city') ? lp.set(5900, 330, 6000) : ort('city', 260), () => (WEIT() || V_('city')) && !(S.mode === 'day'), 3);
label('Airport EGPD', '', '#0b2350', () => V_('cut') ? auf(0, 120) : ort('abz', 300), () => WEIT() || V_('cut'), 2);
label('Inverness', 'lee of the mountains', '#0c9a4a', () => ort('inv', 200), () => S.mode === 'flight' && V_('map'), 2);
label('Edinburgh', 'same coast', '#b4540a', () => ort('edi', 200), () => S.mode === 'flight' && V_('map'), 2);
label('Highlands', '', '#5a6b80', () => lp.set(-78000, 1250 * ve(), 12000), () => V_('sat') || S.mode === 'flight' && V_('map'), 4);
label('Warm, moist air', 'arrives above the sea', '#e8590c', () => auf(-58, 480), () => V_('cut') && LG.J.k !== 'smoke' && SF.onshore(LG.e.dir), 1);
label('Cooled from below', '', '#1d6fe0', () => auf(-24, 90), () => V_('cut') && LG.J.k !== 'smoke' && SF.onshore(LG.e.dir) && LG.e.v > 2, 2);
label('Heated from below', '', '#e0364b', () => auf(24, 560), () => V_('cut') && HEIZ.visible && SF.onshore(LG.e.dir), 1);
const lbL = label('Lighthouse', '', '#0b2350', () => lp.set(LH.p[0], LH.y + 39, LH.p[1]), () => V_('beach'), 1), lbS = label('Ship', '', '#0b2350', () => lp.set(SHIP.g.position.x, 32, SHIP.g.position.z), () => V_('beach') && (lk() ? SF.trace(LG.e, 9.6, 7).a < 0.4 || SF.trace(LG.e, 9.6, 7).base > 40 || LG.J.k === 'smoke' : SF.wx(S.t, 'lh').vis > 1500), 1);
const lbA = label('A321neo', '', '#d6246e', () => lp.set(PX3.x, V_('chase') ? PX3.y + 11 : PX3.y * ve() + 1500, PX3.z), () => S.mode === 'flight' && !V_('cockpit'), 1);

/* ---------- Werte und Ansage ---------- */
let uiDirty = true; const setOut = (el, h) => { const e = typeof el === 'string' ? $(el) : el; if (e._h !== h) { e._h = h; e.innerHTML = h; } }, row = (n, a, c, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${c || 'ok'}">${a}</td></tr>`, kurz = (a, b) => phone() ? b : a;
const visT = v => v >= 9950 ? '10 km or more' : v >= 5000 ? Math.floor(v / 1000) + ' km' : fmt(SF.visR(v)) + ' m', visC = v => v < 1000 ? 'bad' : v < 5000 ? 'warn' : 'ok', cig = w => w.base === null ? 'no low cloud' : w.vis < 1000 && w.base < 120 ? 'in fog' : fmt(Math.max(100, Math.round(w.base / 100) * 100)) + ' ft';
function hudHtml() {
  if (lk()) { const J = LG.J, d = LG.e.td - LG.e.ts; return row(kurz('Dew point minus sea', 'Dew pt − sea'), (d > 0 ? '+' : '') + deg(d), d > 0 ? 'bad' : 'ok') + row(kurz('Visibility, shore', 'Shore'), visT(J.b.vis), visC(J.b.vis)) + row(kurz('Visibility, airport', 'Airport'), visT(J.f.vis), visC(J.f.vis)) + row('Cloud, airport', cig(J.f), J.f.base !== null && J.f.base < 200 ? 'bad' : 'ok', 1); }
  if (S.mode === 'day') { const w = SF.wx(S.t), b = SF.wx(S.t, 'lh'); return row('Visibility', visT(w.vis), visC(w.vis)) + row('Cloud base', cig(w), w.base !== null && w.base < 200 ? 'bad' : 'ok') + row('Wind', `${d3(Math.round(w.dir / 10) * 10)} ${Math.round(w.wind)} kt`) + row('Temperature', deg(w.T), '', 1) + row('At the shore', visT(b.vis), visC(b.vis), 1); }
  const z = SF.wx(AIR.t, SF.ZIEL[S.rt]), n = SF.PL[SF.ZIEL[S.rt]][0].split(' ')[0]; return row('Altitude', fmt(Math.round(AIR.ft / 50) * 50) + ' ft') + row(n === 'Airport' ? 'Aberdeen' : n, visT(z.vis), visC(z.vis)) + row(kurz('Cloud there', 'Cloud'), cig(z), z.base !== null && z.base < 200 ? 'bad' : 'ok') + (n === 'Airport' && z.vis < 1500 ? row('RVR 16', fmt(SF.rvr(z.vis)) + ' m', SF.rvr(z.vis) < 550 ? 'bad' : 'ok', 1) : '');
}
const callEl = $('#call');
function updCall() {
  let c; if (quiz()) { if (callEl._k !== '') { callEl._k = ''; callEl.className = ''; } return; } if (lk()) c = [LG.J.c, 'Result', LG.J.n]; else if (S.mode === 'day') { const w = SF.wx(S.t); c = w.vis < 1000 ? ['red', 'Airport', S.t < 10 ? 'Night fog' : 'Sea fog'] : w.base !== null ? ['amber', 'Airport', 'Fog lifts to low stratus'] : ['green', 'Airport', S.t > 13 ? 'Sunny, fog moves in' : 'Sunny, fog at sea']; }
  else { const pm = SF.pMin(S.rt) * 100, da = S.p > 99; c = S.p > pm ? ['red', 'Go-around', 'RVR below minimum'] : S.p > pm - 9 ? ['amber', 'Approach', 'Down to 1,000 ft, no lower'] : da && S.rt === 'inv' ? ['green', 'Inverness', 'Clear, you can land'] : S.rt === 'edi' && S.p > 88 ? ['red', 'Edinburgh', 'Fog and very low cloud here too'] : AIR.inC ? ['red', 'In the fog', 'No outside view'] : S.rt === 'hold' && S.p > 24 ? ['amber', 'Holding', 'The fog stays'] : ['green', 'Clear air', S.rt === 'inv' ? 'Diverting to Inverness' : S.rt === 'edi' && S.p > 14 ? 'Diverting to Edinburgh' : 'Fog bank on the coast']; }
  const key = c.join(); if (callEl._k === key) return; callEl._k = key; callEl.className = 'on ' + c[0]; callEl.innerHTML = `<small>${c[1]}</small><b>${c[2]}</b>`;
}

/* ---------- Bedienung ---------- */
const pick = (id, L) => { $(id).innerHTML = L.map(([v, a, b]) => `<button type="button" data-p="${v}">${a}${b ? `<small>${b}</small>` : ''}</button>`).join(''); $(id).querySelectorAll('[data-p]').forEach(x => x.addEventListener('click', () => { const p = x.dataset.p; act(/^(sst|flow):/.test(p) ? p.slice(0, -1) + (S[p.split(':')[0]] ? 0 : 1) : p); })); };
pick('#cSeg', Object.entries(SF.CASES).map(([k, c]) => ['case:' + k, c.n, c.s])); pick('#shSeg', [['sst:1', 'Sea temperature', 'as colours'], ['flow:1', 'Air flow', 'colour = air temperature']]); pick('#rSeg', Object.entries(SF.WAYS).map(([k, w]) => ['rt:' + k, w.n, w.s]));
const RGL = [['ts', 'Ts', v => deg(v)], ['ta', 'Ta', v => deg(v)], ['td', 'Td', v => deg(v)], ['dir', 'Dir', v => d3(v)], ['v', 'V', v => Math.round(v) + ' kt'], ['heat', 'Heat', v => v < 0.05 ? 'none' : Math.round(v * 100) + ' %']];
// Der Taupunkt liegt nie über der Lufttemperatur: der zuletzt bewegte Regler nimmt den anderen mit
function setz(k, v) { const e = Object.assign({}, S.e, { [k]: v }); if (e.td > e.ta) { if (k === 'ta') e.td = e.ta; else e.ta = e.td; } S.e = e; S.cse = ''; }
for (const [k, id] of RGL) $('#r' + id).addEventListener('input', ev => { setz(k, ein(k, +ev.target.value)); if (lk()) dirty = true; });
let dirty = false, dirtyT = 0;
const REP = [5, 8, 9, 12, 13.4, 13.9, 16, 20], WHY = ['Night: fog far inland', 'The sun lifts it: low stratus', 'It breaks up over land', 'Sunny, the fog waits at sea', 'Sea breeze, still sunny', 'The fog is here', 'It stays all afternoon', 'It spreads inland again'];
$('#repL').innerHTML = REP.map((t, i) => `<button type="button" class="ev" data-m="${t}"><span>${SF.clock(t)}</span><b>${WHY[i]}</b><small>${SF.metar(t)}</small></button>`).join(''); $$('#repL .ev').forEach(b => b.addEventListener('click', () => { S.t = +b.dataset.m; S.play = false; go(S.view, true); syncUi(); }));
$('#lg').innerHTML = '<span><i class="gr"></i>cold to warm: air flow and section</span>';
$('#specs').innerHTML = [['under 1,000 m', 'visibility: this is fog'], ['dew point above sea', 'the condition for sea fog'], ['April to September', 'main season of the haar'], ['7 to 8.5 °C', 'sea off Aberdeen in April and May'], ['about 11 °C', 'sea off Aberdeen in June'], ['over 15 to 20 kt', 'the fog often lifts to stratus'], ['550 m', 'lowest RVR for CAT I']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (lk()) return; if (!S.play && tGet() >= +tSl.max - 0.01) { tSet(+tSl.min); go(S.view, true); } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { tSet(+tSl.min); S.play = true; go(S.view, true); syncUi(); }); tSl.addEventListener('input', () => { S.play = false; tSet(+tSl.value); syncUi(); }); $('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  setLage(); buildViews(); $$('[data-p]').forEach(b => b.setAttribute('aria-pressed', isActive(b.dataset.p))); $('#lblBtn').checked = S.labels; const e = S.e, J = lk() ? LG.J : SF.judge(e);
  setOut('#lkV', `<b>${J.n}.</b> ${J.why}`); $('#lkV').className = 'verdict' + (J.c === 'red' ? ' bad' : J.c === 'green' ? ' good' : ''); for (const [k, id, f] of RGL) { if (document.activeElement !== $('#r' + id)) $('#r' + id).value = k === 'heat' ? e.heat * 100 : e[k]; setOut('#o' + id, f(e[k])); }
  const w = SF.WAYS[S.rt], z = SF.ende(S.rt), n = SF.PL[SF.ZIEL[S.rt]][0]; $('#rtV').className = 'verdict ' + (w.ok ? 'good' : 'bad'); setOut('#rtV', `<b>${w.ok ? 'Good decision.' : 'Not a good idea.'}</b> ${w.why}`); setOut('#rtF', [['On arrival', SF.clock(z.t) + 'Z'], ['Visibility', visT(z.vis)], ['Cloud', cig(z)]].map(q => `<div><dt>${q[0]}</dt><dd>${q[1]}</dd></div>`).join(''));
  drawQuiz(); const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); tSl.value = tGet(); setOut('#hudT', lk() ? SF.onshore(S.e.dir) ? 'Air on its way to the shore' : 'Air on its way out to sea' : S.mode === 'day' ? 'Airport EGPD' : 'A321neo'); if (LES) LES.refresh(); uiDirty = true;
}

/* ---------- Flug ---------- */
let tbS = 0; const wob = (t, a, b, c) => Math.sin(t * a) * 0.5 + Math.sin(t * b + 1.3) * 0.32 + Math.sin(t * c + 4.1) * 0.18;
function placeAir(dt, now) {
  AIR = SF.fly(S.rt, S.p / 100); const q = AIR, t = now / 1000; PX3.set(q.x * 1000, q.y, q.z * 1000); POSE.hd = q.hd; tbS = 0.05; if (S.view === 'map') return;
  const P = plane(), a = SF.fly(S.rt, Math.max(0, S.p / 100 - 0.008)), b = SF.fly(S.rt, Math.min(1, S.p / 100 + 0.008)), dh = Math.atan2(Math.sin(b.hd - a.hd), Math.cos(b.hd - a.hd)), pm = SF.pMin(S.rt) * 100, tief = pm < 100 ? S.p > pm - 16 && S.p < pm + 3 : S.p > 86; P.pose({ gear: tief ? 1 : 0, conf: tief ? 4 : 0 });
  P.g.position.copy(PX3); P.g.position.y += tbS * 1.4 * wob(t, 4.1, 6.3, 9.9); P.g.rotation.order = 'YZX'; P.g.rotation.set(clamp(dh * 2.2, -0.42, 0.42) + tbS * 0.09 * wob(t + 9, 2.3, 3.7, 6.1), Math.PI / 2 - q.hd, clamp(q.pit, -0.1, 0.16) + 0.045); P.g.visible = S.view === 'chase'; planeLife(dt, now);
}
function parkAir() { const P = plane(); if (!P.wirft) { P.wirft = true; werfen(P.g); SCH.k = ''; } P.g.visible = true; P.pose({ gear: 1, conf: 0 }); P.g.rotation.set(0, -Math.atan2(RU[1], RU[0]) - Math.PI / 2, 0); P.g.position.set(PARK[0] * 1000, GY + 0.45 + P.low, PARK[1] * 1000); for (const l of P.lamps) l.visible = l.userData.kind !== 'strobe'; }

/* ---------- Grösse und Bildschleife ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); sizeVol(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); uiDirty = true; if (!resize.a || Math.abs(resize.a - camera.aspect) > 0.12) { resize.a = camera.aspect; go(S.view, true); } }
window.addEventListener('resize', resize);
let shK = 0; function shiftView() { const w = stage.clientWidth, h = stage.clientHeight, hd = $('#hud'), on = !phone() && hd.offsetWidth > 0 && !/ground|beach|city|cockpit|chase/.test(S.view), to = on ? (hd.offsetWidth + 16) / 2 * (w < 900 ? 0.45 : 0.6) : 0; shK += (to - shK) * (window.SEAFOG_STOP ? 1 : 0.12); if (Math.abs(to - shK) < 0.3) shK = to; const dy = phone() ? -h * 0.07 : 0; if (shK > 0.3 || dy) camera.setViewOffset(w, h, shK, dy, w, h); else camera.clearViewOffset(); }
let last = performance.now(), lastUi = 0; const HZ0 = new T.Color('#c6d8e8'), GRAU = new T.Color('#c9d0d6'), NACHT = new T.Color('#46587a'), HC = new T.Color();
// Sonne: am Junitag nach der Uhrzeit, sonst nach der Lage; k = Helligkeit des Tages, low = tiefe Sonne
function licht() {
  let s, k, low; const sm2 = S.mode === 'coast' && LG.J.k === 'smoke'; if (S.mode === 'coast') { s = sm2 ? [0.56, 0.24, 0.79] : S.e.heat < 0.12 ? SF.sun(4.5) : SF.sun(10.2); k = sm2 ? 0.92 : lerp(0.55, 1, smooth(S.e.heat, 0, 0.25)); low = sm2 ? 0.75 : 1 - smooth(S.e.heat, 0.02, 0.3); }
  else { s = SF.sun(HR()); k = lerp(0.5, 1, smooth(s[1], 0, 0.3)); low = 1 - smooth(s[1], 0.05, 0.42); } SUN.set(s[0], Math.max(s[1], 0.09), s[2]).normalize(); setDay(k, low * (S.mode === 'coast' && !sm2 ? 0.2 : 0.55)); return k;
}
// Liegt die Kamera im Nebel oder darunter? 0 frei … 1 bedeckt
let COV = 0; const covK = () => { if (!nahV()) return 0; const p = camera.position, q = S.mode === 'coast' ? SF.trace(S.e, p.x / 1000, p.z / 1000) : SF.trace(SF.day(HR()), p.x / 1000, p.z / 1000, null, SF.front(HR())); return q.smoke ? 0.1 : smooth(q.a, 0.35, 0.8) * smooth(q.top - Math.max(p.y, q.base), 5, 70); };
function frame(now, dt) {
  const M = S.mode; if (dirty && now - dirtyT > 120) { dirty = false; dirtyT = now; syncUi(); if (isCut()) go('cut'); }
  if (S.play && M !== 'coast') { const a = S.t; if (M === 'day') S.t += dt * (S.t > 13.3 && S.t < 14.1 ? 0.075 : S.t > 7.2 && S.t < 9.2 ? 0.2 : 0.42); else S.p += dt * (S.rt === 'hold' ? 1.7 : 2.4); if (M === 'day' && S.view === 'field' && (SF.wx(a).vis < 1500) !== (SF.wx(S.t).vis < 1500)) go('field', true); if (tGet() >= +tSl.max) { tSet(+tSl.max); S.play = false; syncUi(); } }
  if (M === 'flight') { const o = PX3.clone(), h0 = POSE.hd; placeAir(dt, now); if (go.n) { const d = PX3.clone().sub(o), dh = h0 - POSE.hd, tu = q => { q.sub(o).applyAxisAngle(V(0, 1, 0), dh).add(PX3); }; if (tw) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; tw.p0.add(d); tw.t0.add(d); } else { tu(camera.position); tu(controls.target); } } }
  if (M !== 'coast') setLage(); const nah = nahV(), k = licht(); if (M === 'day' && /ground|field/.test(S.view)) parkAir(); else if (PLN.g && !(M === 'flight' && S.view === 'chase')) PLN.g.visible = false;
  FIELD.visible = nah; TREES.visible = nah; if (nah) { windsack({ dir: LG.e.dir, wind: LG.e.v }, now); LAMPS.material.uniforms.uPx.value = PX.k; const bl = (now / 1000) % 5; LH.L.scale.setScalar(4 + 14 * Math.exp(-Math.pow((bl - 1) * 4, 2)) + 14 * Math.exp(-Math.pow((bl - 2) * 4, 2))); SHIP.g.position.y = 0.5 * Math.sin(now / 1400); SHIP.g.rotation.x = 0.015 * Math.sin(now / 1100); }
  skyU.uSee.value = /^(sat|map)$/.test(S.view) ? 1 : 0; if (nah && /ground|field/.test(S.view)) schatten(PLATZ, 190); else if (nah && S.view === 'beach') schatten(LICHT_M, 260); else schatten(null); schmuck(now);
  strom(); weg(); for (const m of [WIND, HEIZ]) m.material.uniforms.uT.value = now / 1000; terrU.uTi.value = now / 1000 % 3600; VOL.U.uTi.value = LG.e.v / 10 * (now / 1000 % 3600) * (nah ? 1 : 4);
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
  camera.fov += (go.f - camera.fov) * Math.min(1, dt ? dt * 6 : 1); const cd = camera.position.distanceTo(controls.target); if (!go.l) { const g = groundY(camera.position.x, camera.position.z) + (go.n ? 3 : 400); if (camera.position.y < g) camera.position.y = g; }
  camera.near = go.l ? 1.2 : clamp(cd * 0.02, 0.8, 6000); camera.far = 2.4e6; VC.uNr.value = nah && M === 'flight' && S.view === 'chase' ? cd * 1.15 : 0; VC.uFar.value = nah ? 150000 : 2.2e6; VC.uHz.value = nah ? 62000 : 3e6; terrU.uVis.value = nah ? 62 : 3000;
  COV = covK(); const hell = lerp(0.36, 1, smooth(k, 0.5, 1)); terrU.uAmb.value = hell * lerp(1, 1.7, COV); terrU.uKey.value = hell * (1 - 0.9 * COV); hemiL.intensity = hell * lerp(0.42, 0.72, COV); keyL.intensity = hell * lerp(0.86, 0.12, COV); VOL.U.uDay.value = lerp(0.46, 1, smooth(k, 0.5, 1));
  skyU.uHaze.value = lerp(0.45, 1, COV); skyU.uHigh.value = lerp(0.35, 0.85, smooth(camera.position.y, 6000, 60000)); HC.copy(HZ0).lerp(NACHT, 1 - smooth(k, 0.5, 1)); skyU.uHazeC.value.copy(HC).lerp(_ca.copy(GRAU).multiplyScalar(lerp(0.36, 1, smooth(k, 0.5, 1))), COV);
  shiftView(); camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / stage.clientHeight; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; });
  draw(); if (now - lastUi > 160 || uiDirty) { lastUi = now; uiDirty = false; setOut('#hudTab', hudHtml()); hudCanvas(); setLabel(lbA, 'A321neo', V_('map') ? fmt(Math.round(AIR.ft / 100) * 100) + ' ft' : ''); const di = o => camera.position.distanceTo(_t.copy(o)); setLabel(lbL, 'Lighthouse', V_('beach') ? Math.round(di(LH.g.position) / 10) * 10 + ' m away' : ''); setLabel(lbS, 'Ship', V_('beach') ? fmt(Math.round(di(SHIP.g.position) / 50) * 50) + ' m away' : ''); setOut('#tOut', SF.clock(M === 'day' ? S.t : AIR.t) + 'Z'); if (document.activeElement !== tSl) tSl.value = tGet(); if (M === 'day') { const n = REP.filter(t => t <= S.t + 0.01).pop(); $$('#repL .ev').forEach(b => b.classList.toggle('now', +b.dataset.m === n)); } if (LES && S.play) LES.refresh(); }
  updCall(); updLabels(); $('#hint').classList.add('gone');
}
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!window.SEAFOG_STOP && !document.hidden) frame(now, dt); }

/* ---------- Los ---------- */
buildLessons(); Rahmen.init({ onTab: n => { const war = inPractice; inPractice = n === 'practice'; if (n === 'practice') { if (!PR.q || !war && PR.pick >= 0) newQ(); else if (!war) { S.play = false; S.e = Object.assign({}, SF.E0); setMode('coast', 'coast'); } } else if (RANGE[n] && S.mode !== n) { S.play = n !== 'coast'; S.sst = false; if (n === 'day') S.t = 11; if (n === 'flight') S.p = 0; setMode(n); } syncUi(); }, onLayout: resize });
resize(); S.play = false; setMode('coast', 'sat'); requestAnimationFrame(tick);
