// Start: Kameras, Schilder, Anzeigen, Bedienung, Bildschleife.
const VIEWS = {
  lake: [['sat', 'From above', 'Above'], ['lake', 'Over the lake', 'Lake'], ['shore', 'At Buffalo', 'Buffalo'], ['tug', 'Tug Hill', 'Tug Hill'], ['cut', 'Section', 'Section']],
  field: [['ground', 'From the ground', 'Ground'], ['field', 'Over the airport', 'Airport'], ['map', 'Map', 'Map']],
  flight: [['map', 'Map', 'Map'], ['chase', 'Behind the aircraft', 'Behind'], ['cockpit', 'Pilot’s view', 'Pilot']],
};
const viewsOf = () => VIEWS[S.mode], phone = () => matchMedia('(max-width:820px)').matches;
let tw = null; controls.addEventListener('start', () => { tw = null; });
const PX3 = V(0, 0, 0), POSE = { hd: 0 }, EYE = V(EYE0[0] * 1000, GY + 5, EYE0[1] * 1000); let AIR = LE.fly('hold', 0);
const RI = (az, el) => V(Math.sin(az * DEG) * Math.cos(el), Math.sin(el), -Math.cos(az * DEG) * Math.cos(el));   // Kompassrichtung, Winkel nach oben
function look(p, d, fov) { return { p: p.clone(), t: p.clone().addScaledVector(d, 2), fov, l: true }; }
const km = (x, h, z) => V(x * 1000, h * 1000, z * 1000), bandAz = () => S.t < 5.8 ? 318 : 140;             // vor dem Band Blick nach Nordwesten, danach nach Südosten
function camPose(id) {
  const as = camera.aspect, f = Math.max(1, 1.3 / Math.max(0.45, as)), M = S.mode;
  if (M === 'lake') {
    if (id === 'sat') { const D = 330 / 2 / Math.tan(19 * DEG) * Math.max(1, 1.75 / as) * 1.02; return { t: km(-75, 0, 6), p: km(-75, D * 0.93, 6 + D * 0.36), fov: 38 }; }
    if (id === 'lake') return { t: km(-95, 4, 12), p: km(-95 - 165 * f, 74 * f, 12 + 175 * f), fov: 40 };
    if (id === 'shore') return { t: km(-14, 2, 8), p: km(-14 - 24 * f, 50 * f, 8 + 92 * f), fov: 40 };
    if (id === 'tug') return { t: km(208, 3, -78), p: km(208 - 40 * f, 62 * f, -78 + 120 * f), fov: 40 };
    const B = LG.fl.B[0], u = LG.fl.u, w = Math.max(200, B.a1 - B.a0) + 150, c = (B.a0 + B.a1) / 2 - 4, D = w / 2 / Math.tan(14 * DEG) / Math.max(as, 0.62), h = 84, q = LE.xz(u, c, cutB()), n = [-u[1], u[0]]; return { t: km(q[0], h, q[1]), p: km(q[0] + n[0] * D, h + D * 0.05, q[1] + n[1] * D), fov: 28 };
  }
  if (M === 'field') {
    if (id === 'ground') return look(EYE, RI(bandAz(), phone() ? 0.20 : 0.13), phone() ? 66 : 58);
    if (id === 'field') { const g = f * (LE.wx(S.t).vis < 900 ? 0.55 : 1), p = [PARK[0] * 1000, PARK[1] * 1000]; return { t: V(p[0] - 40, GY + 14, p[1] - 60), p: V(p[0] + 34 * g, GY + 44 * g, p[1] + 128 * g), fov: 50 }; }
    return { t: km(-6, 0, 2), p: km(-6 - 8, 120 * f, 2 + 62 * f), fov: 40 };
  }
  const p = PX3, h = POSE.hd, fx = Math.sin(h), fz = -Math.cos(h), R = (a, b, y) => V(p.x + fx * a - fz * b, p.y + y, p.z + fz * a + fx * b);
  if (id === 'cockpit') return look(R(20, 0, 2), V(fx, -0.045, fz), 58); if (id === 'chase') return { t: R(8, 0, 1), p: R(-84 * f, 26 * f, 17 * f), fov: 46 };
  return { t: km(8, 0, -44), p: km(8, 172 * Math.max(1, 1.35 / as), -44 + 88 * Math.max(1, 1.35 / as)), fov: 38 };
}
function go(id, instant) {
  const L = viewsOf(); if (!L.some(v => v[0] === id)) id = L[0][0]; const alt = S.view; S.view = id; if (id === 'cut') S.tot = false; if (S.mode === 'flight') placeAir(0, performance.now()); setLage(); buildViews();
  const c = camPose(id), nah = nahV(), far = S.mode + !!c.l + nah + TV.uVE.value, jump = go.k !== far; go.k = far; go.f = c.fov; go.l = !!c.l; go.n = nah; controls.minDistance = c.l ? 1 : nah ? 35 : 9000; controls.maxDistance = c.l ? 3 : nah ? 1500 : 1400000; controls.maxPolarAngle = c.l ? Math.PI * 0.97 : Math.PI * (nah && S.mode === 'flight' ? 0.8 : 0.49); controls.enableZoom = controls.enablePan = !c.l; controls.rotateSpeed = c.l ? -0.36 : 1;
  if (instant || jump || c.l || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.fov = c.fov; tw = null; controls.update(); uiDirty = true; return; }
  if (alt !== id || S.view === 'cut') tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1200 }; uiDirty = true;
}
function buildViews() { const sg = $('#camSeg'), k = S.mode; if (sg._k !== k) { sg._k = k; sg.innerHTML = viewsOf().map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); sg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => act('view:' + b.dataset.v))); } $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === S.view; b.setAttribute('aria-pressed', on); if (on && sg.scrollWidth > sg.clientWidth) sg.scrollLeft = b.offsetLeft - (sg.clientWidth - b.offsetWidth) / 2; }); }
const RANGE = { lake: [0, 1, 1], field: [0, 14, 0.05], flight: [0, 100, 0.1] }, tSl = $('#tSl'), tGet = () => S.mode === 'field' ? S.t : S.p, tSet = v => { if (S.mode === 'field') S.t = v; else S.p = v; };
function setMode(m, view) { S.mode = m; const r = RANGE[m]; tSl.min = r[0]; tSl.max = r[1]; tSl.step = r[2]; tSl.value = tGet(); $('#timebar').hidden = m === 'lake'; go(view || VIEWS[m][0][0], true); syncUi(); }

/* ---------- Übung ---------- */
const PR = { q: null, pick: -1, n: 0, ok: 0 }; let inPractice = false;
function newQ() { PR.q = LE.question(Math.random); PR.pick = -1; Object.assign(S, DEF); S.e = Object.assign({}, LE.E0); S.play = false; setMode('lake', 'lake'); }
function answer(i) { if (PR.pick >= 0) return; PR.pick = i; PR.n++; if (i === PR.q.c) PR.ok++; const v = PR.q.v; Object.assign(S, DEF); if (v.e) { S.e = Object.assign({}, LE.E0, v.e); S.cse = ''; setMode('lake', v.view); } else if (v.rt) { S.rt = v.rt; S.p = 60; S.play = false; setMode('flight', v.view); } else { S.t = v.t; S.play = false; setMode('field', v.view); } syncUi(); }
function drawQuiz() {
  document.body.classList.toggle('quiz-on', inPractice && PR.pick < 0); if (!PR.q) return; setOut('#qzS', `<b>${PR.ok}</b> of ${PR.n} right`); setOut('#qzQ', PR.q.q); const h = PR.q.a.map((a, i) => `<button type="button" data-o="${i}" class="${PR.pick >= 0 ? i === PR.q.c ? 'ok' : i === PR.pick ? 'bad' : '' : ''}"${PR.pick >= 0 ? ' disabled' : ''}>${a}</button>`).join(''); if ($('#qzO')._h !== h) { setOut('#qzO', h); $$('#qzO button').forEach(b => b.addEventListener('click', () => answer(+b.dataset.o))); }
  const w = $('#qzW'); w.hidden = PR.pick < 0; if (PR.pick >= 0) { w.className = 'verdict ' + (PR.pick === PR.q.c ? 'good' : 'bad'); setOut(w, `<b>${PR.pick === PR.q.c ? 'Right.' : 'Not quite.'}</b> ${PR.q.why}`); } $('#qzN').textContent = PR.pick >= 0 ? 'Next question ›' : 'Skip this one ›';
}
$('#qzN').addEventListener('click', () => { newQ(); syncUi(); });

/* ---------- Schilder ---------- */
const lp = V(0, 0, 0), V_ = v => S.view === v, lk = () => S.mode === 'lake', ve = () => TV.uVE.value, quiz = () => inPractice && PR.pick < 0, auf = (a, b, h) => { const q = LE.xz(LG.fl.u, a, b); return lp.set(q[0] * 1000, h * ve(), q[1] * 1000); }, ort = (p, h) => { const q = LE.PL[p]; return lp.set(q[1] * 1000, h * ve(), q[2] * 1000); }, E1 = () => LG.fl.B[0], hatBand = () => E1().str > 0.4 && LG.J.k !== 'none' && LG.J.k !== 'rain';
label('Snow band', '', '#d6246e', () => { const B = E1(); if (S.mode === 'flight' && V_('cockpit') || V_('ground')) return lp.copy(camera.position).addScaledVector(RI(S.mode === 'field' ? bandAz() : POSE.hd / DEG, 0.16), 4000); return auf(V_('shore') || S.mode !== 'lake' ? B.a1 - 18 : lerp(B.a0, B.a1, 0.66), B.b0, LE.LAKE + B.top + 500); }, () => hatBand() && !quiz() && !isCut() && !V_('tug') && !V_('field') && (!V_('ground') || S.t < 2.9 || S.t > 9.4) && (!(S.mode === 'flight' && V_('cockpit')) || AIR.vis > 6000 && S.rt === 'go') && !V_('chase'), 1);
label('Cloud streets', 'many weak bands', '#7c3aed', () => lp.set(-60000, 3000 * ve(), 105000), () => lk() && !quiz() && LG.J.k === 'multi' && !isCut() && !V_('shore'), 1);
label('Lake Erie', '', '#1d6fe0', () => V_('lake') ? lp.set(-205000, 200 * ve(), 105000) : lp.set(-215000, 200 * ve(), 122000), () => lk() && (V_('sat') || V_('lake')), 3);
label('Lake Ontario', '', '#1d6fe0', () => lp.set(60000, 200 * ve(), -78000), () => lk() && (V_('sat') || V_('lake') || V_('tug')), 3);
label('Buffalo', '', '#0b2350', () => ort('city', 300), () => lk() && (V_('sat') || V_('lake')), 2);
label('Tug Hill', 'plateau, about 600 m', '#5a6b80', () => ort('wat', 1500), () => lk() && (V_('tug') || V_('sat') || V_('lake')), 3);
label('Airport KBUF', '', '#0b2350', () => ort('buf', 300), () => lk() && V_('shore') || !lk() && V_('map'), 1);
label('Hamburg', '', '#0b2350', () => ort('ham', 300), () => lk() && V_('shore') || S.mode === 'field' && V_('map'), 2);
label('Niagara Falls', '', '#0b2350', () => ort('iag', 300), () => lk() && V_('shore') || S.mode === 'field' && V_('map'), 2);
label('Rochester KROC', 'downwind', '#b4540a', () => ort('roc', 300), () => S.mode === 'flight' && V_('map'), 2);
label('Toronto CYYZ', 'beside the band', '#0c9a4a', () => ort('yyz', 300), () => S.mode === 'flight' && V_('map'), 2);
label('Cold air arrives', 'clear sky', '#1f6fe0', () => auf(E1().a0 - 22, cutB(), 2300), () => isCut(), 2);
label('Heat and moisture', 'from the water', '#f0561d', () => auf(lerp(E1().a0, E1().a1, 0.36), cutB(), 330), () => isCut() && HEIZ.visible, 1);
label('Snow on the lee shore', '', '#5a6b80', () => auf(E1().a1 + 14, cutB(), LE.LAKE + 500), () => isCut() && LG.J.k !== 'none', 2);
const lbI = label('Inversion', '', '#c2263c', () => auf(lerp(E1().a0, E1().a1, 0.12), cutB(), LE.LAKE + LG.e.inv), () => isCut() && LG.e.inv < 5000, 1);
const lbH = label('Wind at 700 hPa', '', '#ff5a7a', () => lp.copy(LG.hochP || lp), () => lk() && HOCH.visible && LG.e.shear > 20 && (V_('sat') || V_('lake')) || lk() && V_('sat') && HOCH.visible && S.labels, 2);
const lbA = label('A321neo', '', '#d6246e', () => lp.set(PX3.x, V_('chase') ? PX3.y + 11 : PX3.y * ve() + 1500, PX3.z), () => S.mode === 'flight' && !V_('cockpit'), 1);

/* ---------- Werte und Ansage ---------- */
let uiDirty = true; const setOut = (el, h) => { const e = typeof el === 'string' ? $(el) : el; if (e._h !== h) { e._h = h; e.innerHTML = h; } }, row = (n, a, c, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${c || 'ok'}">${a}</td></tr>`, kurz = (a, b) => phone() ? b : a, ICE = ['none', 'light', 'moderate', 'severe'];
const visT = v => v >= 15900 ? '10 SM or more' : v >= 1600 ? (v / 1609.34).toFixed(0) + ' SM' : fmt(Math.round(v / 50) * 50) + ' m', fetchE = () => LG.J.F;
function hudHtml() {
  if (lk()) { const J = LG.J; return row(kurz('Water minus 850 hPa', 'Difference'), Math.round(J.d) + ' °C', J.d >= 13 ? 'bad' : 'ok') + row(kurz('Longest fetch, Erie', 'Fetch'), Math.round(fetchE() / 5) * 5 + ' km') + row(kurz('Cloud tops', 'Tops'), J.k === 'none' && J.d < 13 || J.B.top < 900 ? 'no deep cloud' : ftT(J.B.top)) + row('Turn of the wind', Math.round(LG.e.shear) + '°', LG.e.shear > 60 ? 'cold' : 'ok', 1); }
  if (S.mode === 'field') { const w = LE.wx(S.t); return row('Visibility', visT(w.vis), w.vis < 1600 ? 'bad' : 'ok') + row('Wind', `${d3(Math.round(w.dir / 10) * 10)} ${Math.round(w.wind)} G${Math.round(w.gust)} kt`) + row('Temperature', deg(w.T), '', 1); }
  return row('Altitude', fmt(Math.round(AIR.ft / 50) * 50) + ' ft') + row('Visibility', visT(AIR.vis), AIR.vis < 1600 ? 'bad' : 'ok') + row('Icing', ICE[AIR.ice], AIR.ice > 1 ? 'bad' : AIR.ice ? 'warn' : 'ok') + row('Snowfall', AIR.r < 0.1 ? 'none' : AIR.r.toFixed(AIR.r < 3 ? 1 : 0) + ' cm/h', AIR.r > 3 ? 'bad' : 'ok', 1);
}
const callEl = $('#call');
function updCall() {
  let c; if (quiz()) { if (callEl._k !== '') { callEl._k = ''; callEl.className = ''; } return; } if (lk()) c = [LG.J.c, 'Result', LG.J.n]; else if (S.mode === 'field') { const w = LE.wx(S.t); c = w.bk > 0.45 ? ['red', 'Now', w.ts ? 'Thundersnow' : 'Inside the band'] : w.r > 0.2 ? ['amber', 'Now', 'At the edge'] : ['green', 'Now', S.t < 6 ? 'Clear, band to the north-west' : S.t < 10.4 ? 'Clear, runway needs clearing' : 'Clear, band to the south']; }
  else { const go_ = S.rt === 'go' && S.p > 73, da = S.p > 99; c = go_ ? ['red', 'Go-around', 'No runway in sight'] : da && S.rt === 'hold' ? ['green', 'Landed', 'Runway in use again'] : da && S.rt === 'yyz' ? ['green', 'Toronto', 'Clear'] : da && S.rt === 'roc' ? ['amber', 'Rochester', 'Snow here too'] : AIR.inC ? ['red', 'In the cloud', 'Icing'] : AIR.vis < 1600 ? ['red', 'In the snow', 'No outside view'] : AIR.r > 0.3 ? ['amber', 'Snow showers', 'Edge of the band'] : S.rt === 'go' && S.p > 30 ? ['amber', 'Clear air', 'Band ahead'] : ['green', 'Clear air', S.rt !== 'hold' ? LE.WAYS[S.rt].n : S.p < 24 ? 'Plan: hold' : S.p < 70 ? 'Holding' : 'Approach in the clear']; }
  const key = c.join(); if (callEl._k === key) return; callEl._k = key; callEl.className = 'on ' + c[0]; callEl.innerHTML = `<small>${c[1]}</small><b>${c[2]}</b>`;
}

/* ---------- Bedienung ---------- */
const pick = (id, L) => { $(id).innerHTML = L.map(([v, a, b]) => `<button type="button" data-p="${v}">${a}${b ? `<small>${b}</small>` : ''}</button>`).join(''); $(id).querySelectorAll('[data-p]').forEach(x => x.addEventListener('click', () => { const p = x.dataset.p; act(/^(tot|flow):/.test(p) ? p.slice(0, -1) + (S[p.split(':')[0]] ? 0 : 1) : p); })); };
pick('#cSeg', Object.entries(LE.CASES).map(([k, c]) => ['case:' + k, c.n, c.s])); pick('#shSeg', [['tot:1', 'Snow after 12 h', 'as colours'], ['flow:1', 'Air flow', 'as moving lines']]); pick('#rSeg', Object.entries(LE.WAYS).map(([k, w]) => ['rt:' + k, w.n, w.s]));
for (const [id, k, sc] of [['#rTw', 'tw', 1], ['#rT8', 't8', 1], ['#rDir', 'dir', 1], ['#rShear', 'shear', 1], ['#rInv', 'inv', 1], ['#rIce', 'ice', 1]]) $(id).addEventListener('input', ev => { S.e = Object.assign({}, S.e, { [k]: ein(k, +ev.target.value * sc) }); S.cse = ''; if (!lk()) return; dirty = true; });
let dirty = false, dirtyT = 0;
const REP = [0, 2.6, 4, 6, 8.6, 9.2, 10, 12], WHY = ['Clear, band to the north-west', 'The edge arrives', 'Inside the band', 'Thundersnow goes on', 'The band moves south', 'Clear, ploughs at work', 'Runway cleared', 'Snow now falls on Hamburg'];
$('#repL').innerHTML = REP.map((t, i) => `<button type="button" class="ev" data-m="${t}"><span>${LE.clock(t)}</span><b>${WHY[i]}</b><small>${LE.metar(t)}</small></button>`).join(''); $$('#repL .ev').forEach(b => b.addEventListener('click', () => { S.t = +b.dataset.m; S.play = false; go(S.view, true); syncUi(); }));
$('#lg').innerHTML = [['#9eccf2', 'under 10'], ['#3380e0', '10 to 25'], ['#5c38b8', '25 to 50'], ['#cc298c', '50 to 100'], ['#fa9e33', 'over 100 cm']].map(([c, n]) => `<span><i class="sq" style="--c:${c}"></i>${n}</span>`).join('');
$('#specs').innerHTML = [['13 °C', 'water minus air at 850 hPa, at least'], ['100 km', 'fetch for heavy snow'], ['under 30°', 'turn of the wind: strong bands'], ['over 60°', 'turn of the wind: flurries only'], ['10,000 ft', 'inversions often lie at 2,000 to 10,000 ft'], ['25 miles', 'most of the snow falls within this distance'], ['81.2 in', 'Hamburg, November 2022'], ['36.9 in', 'airport, same storm']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (lk()) return; if (!S.play && tGet() >= +tSl.max - 0.01) { tSet(+tSl.min); go(S.view, true); } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { tSet(+tSl.min); S.play = true; go(S.view, true); syncUi(); }); tSl.addEventListener('input', () => { const a = S.t; S.play = false; tSet(+tSl.value); if (S.mode === 'field' && (a < 5.8) !== (S.t < 5.8)) go(S.view, true); syncUi(); }); $('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
const WEND = {}, worst = k => WEND[k] || (WEND[k] = LE.worst(k));
function syncUi() {
  setLage(); buildViews(); $$('[data-p]').forEach(b => b.setAttribute('aria-pressed', isActive(b.dataset.p))); $('#lblBtn').checked = S.labels; const e = S.e, J = lk() ? LG.J : LE.judge(e);
  setOut('#lkV', `<b>${J.n}.</b> ${J.why}`); $('#lkV').className = 'verdict' + (J.c === 'red' ? ' bad' : J.c === 'green' ? ' good' : ''); for (const [k, id, v, t] of [['tw', 'Tw', e.tw, deg(e.tw)], ['t8', 'T8', e.t8, deg(e.t8)], ['dir', 'Dir', e.dir, d3(e.dir)], ['shear', 'Shear', e.shear, Math.round(e.shear) + '°'], ['inv', 'Inv', e.inv / LE.FT, ftT(e.inv)], ['ice', 'Ice', e.ice * 100, Math.round(e.ice * 100) + ' %']]) { if (document.activeElement !== $('#r' + id)) $('#r' + id).value = v; setOut('#o' + id, t); }
  const w = LE.WAYS[S.rt], j = worst(S.rt); $('#rtV').className = 'verdict ' + (w.ok ? 'good' : 'bad'); setOut('#rtV', `<b>${w.ok ? 'Good decision.' : 'Not a good idea.'}</b> ${w.why}`); setOut('#rtF', [['Lowest visibility', visT(j.v)], ['Worst icing', ICE[j.ice]], ['Heaviest snow', j.r < 0.1 ? 'none' : j.r.toFixed(j.r < 3 ? 1 : 0) + ' cm/h']].map(q => `<div><dt>${q[0]}</dt><dd>${q[1]}</dd></div>`).join(''));
  drawQuiz(); const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); tSl.value = tGet(); setOut('#hudT', lk() ? 'Air over the lake' : S.mode === 'field' ? 'Airport KBUF' : 'A321neo'); if (LES) LES.refresh(); uiDirty = true;
}

/* ---------- Flug ---------- */
let tbS = 0; const wob = (t, a, b, c) => Math.sin(t * a) * 0.5 + Math.sin(t * b + 1.3) * 0.32 + Math.sin(t * c + 4.1) * 0.18;
function placeAir(dt, now) {
  AIR = LE.fly(S.rt, S.p / 100); const q = AIR, t = now / 1000; PX3.set(q.x * 1000, q.y, q.z * 1000); POSE.hd = q.hd; tbS += (q.tb - tbS) * Math.min(1, dt * 2.5); if (S.view === 'map') return;
  const P = plane(), a = LE.fly(S.rt, Math.max(0, S.p / 100 - 0.008)), b = LE.fly(S.rt, Math.min(1, S.p / 100 + 0.008)), dh = Math.atan2(Math.sin(b.hd - a.hd), Math.cos(b.hd - a.hd)), tief = q.ft < 3400 && S.rt !== 'go' || S.rt === 'go' && S.p > 52 && S.p < 76; P.pose({ gear: tief ? 1 : 0, conf: tief ? 4 : 0 });
  P.g.position.copy(PX3); P.g.position.y = Math.max(PX3.y, GY + P.low) + tbS * 1.4 * wob(t, 4.1, 6.3, 9.9); P.g.rotation.order = 'YZX'; P.g.rotation.set(clamp(dh * 2.2, -0.42, 0.42) + tbS * 0.09 * wob(t + 9, 2.3, 3.7, 6.1), Math.PI / 2 - q.hd, clamp(q.pit, -0.1, 0.14) + 0.045 + tbS * 0.02 * wob(t + 5, 2.3, 4.1, 6.7)); P.g.visible = S.view === 'chase'; planeLife(dt, now);
}
function parkAir(now) { const P = plane(); P.g.visible = true; P.pose({ gear: 1, conf: 0 }); P.g.rotation.set(0, -Math.atan2(RU[1], RU[0]) - Math.PI / 2 + Math.PI, 0); P.g.position.set(PARK[0] * 1000, GY + 0.45 + P.low, PARK[1] * 1000); for (const l of P.lamps) l.visible = l.userData.kind !== 'strobe'; }

/* ---------- Grösse und Bildschleife ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); sizeVol(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); uiDirty = true; if (!resize.a || Math.abs(resize.a - camera.aspect) > 0.12) { resize.a = camera.aspect; go(S.view, true); } }
window.addEventListener('resize', resize);
let shK = 0; function shiftView() { const w = stage.clientWidth, h = stage.clientHeight, hd = $('#hud'), on = !phone() && hd.offsetWidth > 0 && !/ground|cockpit|chase/.test(S.view), to = on ? (hd.offsetWidth + 16) / 2 * (w < 900 ? 0.45 : 0.6) : 0; shK += (to - shK) * (window.LAKE_STOP ? 1 : 0.12); if (Math.abs(to - shK) < 0.3) shK = to; const dy = phone() ? -h * 0.07 : 0; if (shK > 0.3 || dy) camera.setViewOffset(w, h, shK, dy, w, h); else camera.clearViewOffset(); }
let last = performance.now(), lastUi = 0; const HZ0 = new T.Color('#c3d5e8'), GRAU = new T.Color('#b4bcc6'), WINDV = V(0, 0, 0);
// Schneefall und Bedeckung an der Kamera (nur in den nahen Ansichten): r in cm/h, u = 1 frei … 0.7 unter der Wolke
function hier() { if (!nahV()) return { r: 0, u: 1 }; if (S.mode === 'field') { const w = LE.wx(S.t); return { r: w.r, u: lerp(1, 0.70, smooth(w.bk, 0.02, 0.5)) }; } return { r: AIR.r, u: lerp(1, 0.72, smooth(AIR.bk, 0.02, 0.5) * (AIR.y < LE.LAKE + 4600 ? 1 : 0)) }; }
let blitzN = 4, blitzK = 0;
function frame(now, dt) {
  const M = S.mode; if (dirty && now - dirtyT > 120) { dirty = false; dirtyT = now; syncUi(); if (isCut()) go('cut'); }
  if (S.play && M !== 'lake') { const a = S.t; if (M === 'field') S.t += dt * (S.t > 8.95 && S.t < 9.75 ? 0.05 : S.t < 3.4 || S.t > 8 && S.t < 11 ? 0.10 : 0.32); else S.p += dt * (S.rt === 'hold' ? 1.6 : 2.0); if (M === 'field' && a < 5.8 && S.t >= 5.8 && S.view === 'ground') go('ground', true); if (tGet() >= +tSl.max) { tSet(+tSl.max); S.play = false; syncUi(); } }
  if (M === 'flight') { const o = PX3.clone(), h0 = POSE.hd; placeAir(dt, now); if (go.n) { const d = PX3.clone().sub(o), dh = h0 - POSE.hd, tu = q => { q.sub(o).applyAxisAngle(V(0, 1, 0), dh).add(PX3); }; if (tw) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; tw.p0.add(d); tw.t0.add(d); } else { tu(camera.position); tu(controls.target); } } }
  if (M !== 'lake') setLage(); const nah = nahV(); if (M === 'field' && nah) parkAir(now); else if (PLN.g && !(M === 'flight' && S.view === 'chase')) PLN.g.visible = false;
  FIELD.visible = nah; TREES.visible = nah; const H = hier(), un = H.u; if (nah) { const t = HR(), w = LE.wx(t); windsack(w, now); plows(t, now); FU.uS.value = clamp(0.16 + LE.depthAt('buf', t) / 4, 0, 1); FU.uR.value = smooth(t, 9.2, 9.65); LAMPS.material.uniforms.uPx.value = PX.k; }
  strom(); weg(); for (const m of [WIND, HEIZ, HOCH]) m.material.uniforms.uT.value = now / 1000; terrU.uTi.value = now / 1000 % 3600; VC.uBoil.value = 0;
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
  camera.fov += (go.f - camera.fov) * Math.min(1, dt ? dt * 6 : 1); const cd = camera.position.distanceTo(controls.target); if (!go.l) { const g = groundY(camera.position.x, camera.position.z) + (go.n ? 3 : 400); if (camera.position.y < g) camera.position.y = g; }
  camera.near = go.l ? 1.2 : clamp(cd * 0.02, 0.8, 6000); camera.far = 2.4e6; VC.uNr.value = nah && M === 'flight' && S.view === 'chase' ? cd * 1.15 : 0; VC.uFar.value = nah ? 220000 : 2.2e6; VC.uHz.value = nah ? 130000 : 3e6; terrU.uVis.value = nah ? 95 : 3000; VOL.U.uAir.value = nah ? smooth(1 - un, 0.05, 0.28) : 0;
  if (S.view === 'cockpit' && tbS > 0.01) { const t = now / 1000; camera.rotation.z += tbS * 0.03 * wob(t, 2.6, 4.1, 7.3); camera.rotation.x += tbS * 0.012 * wob(t + 3, 3.1, 5.1, 8.3); }
  // Blitz im Schneeband: die Wolke leuchtet kurz auf
  let bl = 0; if (M === 'field' && nah && LE.wx(S.t).ts) { blitzN -= dt; if (blitzN < 0) { blitzN = 3 + 5 * Math.random(); blitzK = 0.35; } blitzK -= dt; bl = blitzK > 0.25 || blitzK > 0 && blitzK < 0.12 ? 0.22 : 0; }
  terrU.uAmb.value = un + bl; hemiL.intensity = 0.5 * un + bl; keyL.intensity = lerp(0.12, 1, clamp((un - 0.72) / 0.25, 0, 1)); skyU.uHaze.value = un < 0.99 ? 0.8 : 0.4; skyU.uHigh.value = lerp(0.35, 0.85, smooth(camera.position.y, 6000, 60000)); skyU.uHazeC.value.copy(HZ0).lerp(GRAU, clamp((1 - un) * 3.6, 0, 1)); VC.uGl.value = bl;
  shiftView(); camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / stage.clientHeight; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; });
  FLAKES.visible = nah && H.r > 0.05; if (FLAKES.visible) { const u = FLAKES.material.uniforms, w = M === 'field' ? LE.wx(S.t).wind * 0.5 : 0, v = LG.fl.u; u.uT.value = now / 1000; u.uPx.value = PX.k; u.uK.value = clamp(0.12 + H.r / 9, 0, 1); u.uC.value.copy(camera.position); if (M === 'field') u.uW.value.set(v[0] * w, -1.4, v[1] * w); else u.uW.value.set(-Math.sin(POSE.hd) * 60, -1.4, Math.cos(POSE.hd) * 60); }
  draw(); if (now - lastUi > 160 || uiDirty) { lastUi = now; uiDirty = false; setOut('#hudTab', hudHtml()); hudCanvas(); setLabel(lbA, 'A321neo', V_('map') ? fmt(Math.round(AIR.ft / 100) * 100) + ' ft' : ''); setLabel(lbI, 'Inversion', 'lid at ' + ftT(LG.e.inv)); setLabel(lbH, 'Wind at 700 hPa', d3((LG.e.dir + LG.e.shear) % 360)); setOut('#tOut', M === 'field' ? LE.clock(S.t) + 'Z' : LE.clock(AIR.t) + 'Z'); if (document.activeElement !== tSl) tSl.value = tGet(); if (M === 'field') { const n = REP.filter(t => t <= S.t + 0.01).pop(); $$('#repL .ev').forEach(b => b.classList.toggle('now', +b.dataset.m === n)); setOut('#snT', ['iag', 'buf', 'ham'].map(p => `<tr><td>${LE.PL[p][0]}</td><td>${Math.round(LE.depthAt(p, S.t))} cm</td></tr>`).join('')); } if (LES && S.play) LES.refresh(); }
  updCall(); updLabels(); $('#hint').classList.add('gone');
}
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!window.LAKE_STOP && !document.hidden) frame(now, dt); }

/* ---------- Los ---------- */
overScene.add(FLAKES); buildLessons(); Rahmen.init({ onTab: n => { const war = inPractice; inPractice = n === 'practice'; if (n === 'practice') { if (!PR.q || !war && PR.pick >= 0) newQ(); else if (!war) { S.play = false; S.e = Object.assign({}, LE.E0); setMode('lake', 'lake'); } } else if (RANGE[n] && S.mode !== n) { S.play = n !== 'lake'; S.tot = false; if (n === 'field') S.t = 1.5; if (n === 'flight') S.p = 0; setMode(n); } syncUi(); }, onLayout: resize });
setDay(1, 0.04); resize(); S.play = false; setMode('lake', 'sat'); requestAnimationFrame(tick);
