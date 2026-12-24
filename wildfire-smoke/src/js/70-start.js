// Start: Kameras, Schilder, Anzeigen, Bedienung, Bildschleife.
const VF_ = [['wide', 'The whole storm', 'Storm'], ['near', 'Closer', 'Closer'], ['fire', 'At the fire', 'Fire'], ['sat', 'From above', 'Above'], ['cut', 'Section', 'Section']];
const VIEWS = {
  day: VF_, mix: VF_.filter(v => v[0] !== 'fire'),
  field: [['ground', 'On the apron', 'Apron'], ['above', 'Above the airport', 'Above'], ['final', 'On final, 2 NM', 'Final']],
  flight: [['map', 'Map', 'Map'], ['chase', 'Behind the aircraft', 'Behind'], ['cockpit', 'Pilot’s view', 'Pilot']],
};
const viewsOf = () => VIEWS[S.mode], phone = () => matchMedia('(max-width:820px)').matches, TABM = { fire: 'day', field: 'field', flight: 'flight' };
let tw = null, folgt = true; controls.addEventListener('start', () => { tw = null; folgt = false; });
const PX3 = V(0, 0, 0), POSE = { hd: 0 }; let AIR = FW.fly('up', 0);
const RI = (az, el) => V(Math.sin(az * DEG) * Math.cos(el), Math.sin(el), -Math.cos(az * DEG) * Math.cos(el));   // Kompassrichtung, Winkel nach oben
function look(p, d, fov) { return { p: p.clone(), t: p.clone().addScaledVector(d, 2), fov, l: true }; }
const km = (x, h, z) => V(x * 1000, h * 1000, z * 1000), FINAL = 3700;                                       // m vor der Schwelle
function camPose(id) {
  const as = camera.aspect, f = Math.max(1, 1.3 / Math.max(0.45, as)), M = S.mode;
  if (dayish()) {
    const h = LG.h, top = LG.f.top / 1000, g = Math.max(1, 1.08 / Math.max(0.45, as));
    if (id === 'wide') return { t: km(h.x + 6, 6.2, h.z - 5), p: km(h.x - 19 * g, 9 + 5 * (g - 1), h.z + 41 * g), fov: 34 };
    if (id === 'near') { const H = Math.max(3.6, top - 1.1), D = Math.max(12, H * 2.35) * f; return { t: km(h.x + H * 0.22, 1.1 + H * 0.44, h.z - H * 0.18), p: km(h.x - D * 0.50, Math.max(3.4, 1.7 + H * 0.36), h.z + D * 0.90), fov: 34 }; }
    if (id === 'fire' && S.emb) { const p = ab_(7, 12.5 * f, 0); return { t: ab_(6, 0, 2500), p: p.setY(groundY(p.x, p.z) + 1900), fov: 42 }; }
    if (id === 'fire') { const k = (h.r * 0.95 + 3.3) * f, p = km(h.x - k * 0.98, 0, h.z + k); return { t: km(h.x + 0.6, 1.9, h.z - 0.6), p: p.setY(groundY(p.x, p.z) + 1250), fov: 42 }; }
    if (id === 'sat') { const D = 108 / 2 / Math.tan(19 * DEG) * Math.max(1, 1.45 / as); return { t: km(-6, 0, 7), p: km(-6, D * 0.95, 7 + D * 0.30), fov: 38 }; }
    const w = 33, D = w / 2 / Math.tan(14 * DEG) / Math.max(as, 0.62), c = ab_(4.2, 0, 7300), n = [-FW.U[1], FW.U[0]]; return { t: c, p: V(c.x + n[0] * D * 1000, 7300 + D * 45, c.z + n[1] * D * 1000), fov: 28 };
  }
  if (M === 'field') {
    if (id === 'ground') return look(V(EYE0[0] * 1000, GY + 5, EYE0[1] * 1000), RI(66, 0.10), phone() ? 66 : 58);
    if (id === 'above') { const p = rel(RW.L * 0.42, -260); return { t: V(p[0] * 1000, GY, p[1] * 1000), p: V(p[0] * 1000 + 40, GY + 760 * Math.max(1, 1.2 / as), p[1] * 1000 + 130), fov: 62 }; }
    const p = rel(-FINAL, 0), q = rel(300, 0); return look(V(p[0] * 1000, GY + 15 + FINAL * Math.tan(3 * DEG), p[1] * 1000), V((q[0] - p[0]) * 1000, -(FINAL + 300) * Math.tan(3 * DEG), (q[1] - p[1]) * 1000).normalize(), phone() ? 40 : 34);
  }
  const p = PX3, h = POSE.hd, fx = Math.sin(h), fz = -Math.cos(h), R = (a, b, y) => V(p.x + fx * a - fz * b, p.y + y, p.z + fz * a + fx * b);
  if (id === 'cockpit') return look(R(20, 0, 2), V(fx, -0.03, fz), 58); if (id === 'chase') return { t: R(8, 0, 1), p: R(-84 * f, 24 * f, 15 * f), fov: 46 };
  const D = 122 * Math.max(1, 1.45 / as); return { t: km(-13, 5, 4), p: km(-13 - D * 0.18, D * 0.80, 4 + D * 0.78), fov: 42 };
}
function go(id, instant) {
  const L = viewsOf(); if (!L.some(v => v[0] === id)) id = L[0][0]; S.view = id; if (S.mode === 'flight') placeAir(0, performance.now()); setLage(); buildViews(); folgt = true;
  const c = camPose(id), nah = nahV() || S.mode === 'flight' && id !== 'map', far = S.mode.replace('mix', 'day') + !!c.l + nah + (id === 'cut'), jump = go.k !== far; go.k = far; go.f = c.fov; go.l = !!c.l; go.n = nah; controls.minDistance = c.l ? 1 : nah ? 35 : 3000; controls.maxDistance = c.l ? 3 : nah ? 4000 : 420000; controls.maxPolarAngle = c.l ? Math.PI * 0.97 : Math.PI * (nah && S.mode === 'flight' ? 0.8 : 0.52); controls.enableZoom = controls.enablePan = !c.l; controls.rotateSpeed = c.l ? -0.36 : 1;
  if (instant || jump || c.l || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.fov = c.fov; tw = null; controls.update(); uiDirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1200 }; uiDirty = true;
}
function buildViews() { const sg = $('#camSeg'), k = S.mode; if (sg._k !== k) { sg._k = k; sg.innerHTML = viewsOf().map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); sg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => act('view:' + b.dataset.v))); } $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === S.view; b.setAttribute('aria-pressed', on); if (on && sg.scrollWidth > sg.clientWidth) sg.scrollLeft = b.offsetLeft - (sg.clientWidth - b.offsetWidth) / 2; }); }
const RANGE = { day: [FW.T0D, FW.T1D, 0.05], mix: [0, 1, 1], field: [FW.A0, FW.A1, 0.05], flight: [0, 100, 0.1] }, tSl = $('#tSl'), tGet = () => S.mode === 'day' ? S.t : S.mode === 'field' ? S.f : S.p, tSet = v => { if (S.mode === 'day') S.t = v; else if (S.mode === 'field') S.f = v; else S.p = v; };
function setMode(m, view) { S.mode = m; DAY.k = -1; const r = RANGE[m]; tSl.min = r[0]; tSl.max = r[1]; tSl.step = r[2]; tSl.value = tGet(); $('#timebar').hidden = m === 'mix'; go(view || VIEWS[m][0][0], true); syncUi(); }

/* ---------- Übung ---------- */
const PR = { q: null, pick: -1, n: 0, ok: 0 }; let inPractice = false;
function newQ() { PR.q = FW.question(Math.random); PR.pick = -1; Object.assign(S, DEF); S.e = Object.assign({}, FW.E0); S.play = false; S.t = 12.5; setMode('day', 'wide'); }
function answer(i) { if (PR.pick >= 0) return; PR.pick = i; PR.n++; if (i === PR.q.c) PR.ok++; const v = PR.q.v; Object.assign(S, DEF); S.play = false; S.ring = !!v.zone; if (v.e) { S.e = Object.assign({}, FW.E0, v.e); S.cse = ''; setMode('mix', v.view); } else if (v.rt) { S.rt = v.rt; S.p = 25; setMode('flight', v.view); } else if (v.view === 'final') { S.f = v.t; setMode('field', v.view); } else { S.t = v.t; setMode('day', v.zone ? 'wide' : v.view); } syncUi(); }
function drawQuiz() {
  document.body.classList.toggle('quiz-on', inPractice && PR.pick < 0); if (!PR.q) return; setOut('#qzS', `<b>${PR.ok}</b> of ${PR.n} right`); setOut('#qzQ', PR.q.q); const h = PR.q.a.map((a, i) => `<button type="button" data-o="${i}" class="${PR.pick >= 0 ? i === PR.q.c ? 'ok' : i === PR.pick ? 'bad' : '' : ''}"${PR.pick >= 0 ? ' disabled' : ''}>${a}</button>`).join(''); if ($('#qzO')._h !== h) { setOut('#qzO', h); $$('#qzO button').forEach(b => b.addEventListener('click', () => answer(+b.dataset.o))); }
  const w = $('#qzW'); w.hidden = PR.pick < 0; if (PR.pick >= 0) { w.className = 'verdict ' + (PR.pick === PR.q.c ? 'good' : 'bad'); setOut(w, `<b>${PR.pick === PR.q.c ? 'Right.' : 'Not quite.'}</b> ${PR.q.why}`); } $('#qzN').textContent = PR.pick >= 0 ? 'Next question ›' : 'Skip this one ›';
}
$('#qzN').addEventListener('click', () => { newQ(); syncUi(); });

/* ---------- Schilder ---------- */
const lp = V(0, 0, 0), V_ = v => S.view === v, quiz = () => inPractice && PR.pick < 0, ort = (p, h) => { const q = FW.PL[p]; return lp.set(q[1] * 1000, groundY(q[1] * 1000, q[2] * 1000) + h, q[2] * 1000); }, saeule = (h, b) => ab_(LG.lean * h / 1000, b || 0, FW.GND + h), dd = f => () => dayish() && !quiz() && f(), rad_ = h => FW.radius(h / 1000, LG.f.r0, LG.H / 1000);
const istCb = () => S.mode === 'day' ? LG.f.stage === 3 || LG.f.stage === 4 && LG.f.top > 9000 : LG.f.j.k === 'cb';
label('Smoke column', '', '#8a5a34', () => { const h = LG.H * (LG.f.wolke > 0.3 ? 0.24 : 0.55); return isCut() ? saeule(h, 0.3) : ab_(LG.lean * h / 1000 - rad_(h) * 0.75, rad_(h) * 0.7, FW.GND + h); }, dd(() => !V_('sat') && !V_('fire') && LG.f.st > 0.02), 2);
label('Fire thunderstorm', 'cumulonimbus flammagenitus', '#d6246e', () => S.mode === 'flight' ? !V_('map') ? saeule(LG.H * 0.74) : saeule(LG.H + 900) : saeule(LG.H + (V_('near') ? 300 : 700)), () => !quiz() && istCb() && LG.f.wolke > 0.6 && !isCut() && !V_('sat') && !V_('fire') && !nahV() && (S.mode !== 'flight' || AIR.inT < 0.1 && (V_('cockpit') || V_('map') || S.p < 45)), 1);
label('Fire cumulus', '', '#d6246e', () => saeule(LG.H + 300), dd(() => !istCb() && LG.f.j.k !== 'smoke' && LG.f.wolke > 0.3 && !isCut() && !V_('sat') && !V_('fire')), 1);
label('Anvil', 'smoke and ice drift downwind', '#7c3aed', () => ab_(LG.lean * LG.H / 1000 + Math.min(LG.f.an * 0.45, 30), 0, FW.GND + LG.H - 300), () => !quiz() && LG.f.an > 18 && LG.f.anO > 0.6 && (dayish() && !V_('fire') && !V_('near') || S.mode === 'flight' && V_('map')), 3);
label('Condensation level', '', '#0d8a55', () => isCut() ? ab_(-9.5, 0, LG.f.lcl) : ab_(LG.lean * (LG.f.lcl - 1200) / 1000 - rad_(LG.f.lcl - 1200) * 1.05, rad_(LG.f.lcl - 1200) * 0.5, LG.f.lcl), dd(() => isCut() ? LG.f.lcl < 12500 : V_('near') && LG.f.wolke > 0.3), 2);
[['0 °C', 0], ['−20 °C', 1], ['−40 °C', 2]].forEach(([n, i]) => label(n, '', '#1b2f6b', () => ab_(phone() ? 9.5 : 10.5, 0, LG.is[i]), () => isCut(), 3 + i));
label('Dry mixed layer', '', '#a4742a', () => ab_(phone() ? 10 : 13, 0, 1500 + (LG.f.e.hm - 1500) * 0.45), () => isCut(), 2);
label('Moist air aloft', '', '#1f6fe0', () => ab_(-9.5, 0, LG.f.e.hm + 4700), () => isCut() && LG.f.e.rh >= 40, 4);
label('Updraught', '', '#f0561d', () => saeule(LG.H * 0.47, 0.3), () => isCut() && S.flow, 1);
label('Cold outflow', '', '#7c3aed', () => { const a = LG.f.outK ? 5.5 + LG.f.out * 0.8 : 8, p = ab_(a, 3, 0); return isCut() ? ab_(a, 0.2, groundY(p.x, p.z) + 900) : p.setY(groundY(p.x, p.z) + 700); }, dd(() => LG.f.outK > 0.05 && !V_('fire')), 1);
label('Rain that evaporates', 'virga', '#51657e', () => ab_(LG.lean * (LG.f.lcl - 1200) / 1000 + 5.6, isCut() ? 0.2 : 2, LG.f.lcl - 1300), dd(() => LG.f.regen > 0.25 && LG.f.wolke > 0.5 && !V_('sat') && !V_('fire')), 1);
label('Valley smoke', '', '#8a7a68', () => { const n = V_('near'); return lp.set((LG.h.x - (n ? 1.4 : 7.5)) * 1000, 1750, (LG.h.z + (n ? 2.4 : 1)) * 1000); }, dd(() => terrU.uTal.value.y > 0.55 && !isCut()), 1);
label('Fire front', '', '#e8590c', () => { const p = km(LG.h.x + 0.4, 0, LG.h.z + LG.f.r0 * 0.6); return p.setY(groundY(p.x, p.z) + 160); }, dd(() => (V_('fire') || V_('near') || S.ring) && S.mode === 'day' && !isCut()), 3);
label('Spot fires', 'lit by embers', '#c77d00', () => { const x = (LG.h.x + SPOT[1][0]) * 1000, z = (LG.h.z + SPOT[1][1]) * 1000; return lp.set(x, groundY(x, z) + 300, z); }, dd(() => S.emb && !isCut() && !V_('sat')), 1);
label('Burned area', '', '#3a3a3a', () => { const s = FW.PL.start, x = (s[1] - 1.5) * 1000, z = (s[2] - 0.5) * 1000; return lp.set(x, groundY(x, z) + 200, z); }, dd(() => V_('sat') || V_('fire')), 4);
label('5 NM and 3,000 ft', 'minimum distance', '#d6246e', () => { const r = RING.userData; return lp.set(r.x * 1000 - r.r * 0.6, r.top, r.z * 1000 + r.r * 0.8); }, () => RING.visible, 1);
label('Mammoth Pool', '', '#1d6fe0', () => ort('pool', 200), dd(() => V_('sat') || V_('near') && S.t < 13), 4);
label('Shaver Lake', '', '#1d6fe0', () => ort('shaver', 200), dd(() => V_('sat')), 5);
label('Fresno', '', '#0b2350', () => ort('fat', 200), () => !quiz() && (dayish() && V_('sat') || S.mode === 'flight' && V_('map')), 3);
label('Yosemite Valley', '', '#0b2350', () => ort('yos', 200), dd(() => V_('sat')), 5);
label('Mammoth Lakes KMMH', '', '#0b2350', () => ort('mmh', 200), dd(() => V_('sat')), 4);
label('Runway 29R', '', '#0b2350', () => { const p = rel(V_('above') ? 900 : 200, 0); return lp.set(p[0] * 1000, GY + 25, p[1] * 1000); }, () => S.mode === 'field' && (V_('above') ? SICHT.a : V_('final') ? SICHT.f : 0) > 0.05, 2);
const lbA = label('A321neo', '', '#d6246e', () => nahV() ? lp.set(PARK[0] * 1000, GY + 14, PARK[1] * 1000) : lp.set(PX3.x, PX3.y + (V_('chase') ? 11 : 900), PX3.z), () => !quiz() && (S.mode === 'flight' && !V_('cockpit') || S.mode === 'field' && V_('ground')), 1);
const SICHT = { a: 1, f: 1 };                                                                               // Kontrast der Piste senkrecht und im Endanflug

/* ---------- Werte und Ansage ---------- */
let uiDirty = true; const setOut = (el, h) => { const e = typeof el === 'string' ? $(el) : el; if (e._h !== h) { e._h = h; e.innerHTML = h; } }, row = (n, a, c, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${c || 'ok'}">${a}</td></tr>`, kurz = (a, b) => phone() ? b : a;
const visT = v => v >= 15900 ? '10 km or more' : v >= 5000 ? Math.round(v / 1000) + ' km' : fmt(Math.round(v / 100) * 100) + ' m', pz = v => v > 0.995 ? '100 %' : v < 0.01 ? 'under 1 %' : Math.round(v * 100) + ' %';
function hudHtml() {
  if (dayish()) { const f = LG.f, j = f.j; return row(kurz('Power of the fire', 'Power'), (f.e.P < 10 ? Math.round(f.e.P) : Math.round(f.e.P / 5) * 5) + ' GW') + row(kurz('Top of smoke or cloud', 'Top'), ftT(f.top), f.top > 9000 ? 'bad' : 'ok') + row(kurz('Cloud base', 'Base'), j.k === 'smoke' ? 'no cloud' : ftT(f.lcl)) + (S.mode === 'day' ? row(kurz('Gusts at the ground', 'Gusts'), Math.round(f.gust) + ' kt', f.gust > 35 ? 'bad' : 'ok') : row('Updraught', Math.round(j.w) + ' m/s', '', 1)); }
  if (S.mode === 'field') { const w = FW.smoke(S.f); return row('Visibility', FW.smi(w.vis) + ' SM', w.vis < 4828 ? 'bad' : 'ok') + row(kurz('Top of the smoke', 'Smoke top'), ftT(w.top, 100)) + row(kurz('Contrast straight down', 'Down'), pz(SICHT.a), SICHT.a < 0.05 ? 'bad' : 'ok') + row(kurz('Contrast on final', 'On final'), pz(SICHT.f), SICHT.f < 0.05 ? 'bad' : 'ok'); }
  const tb = FW.TBN(AIR.tb); return row('Altitude', fmt(Math.round(AIR.ft / 50) * 50) + ' ft') + row(kurz('Distance to the tower', 'Distance'), AIR.nm < 0.3 ? 'inside' : Math.round(AIR.nm) + ' NM', AIR.nm < 20 ? 'bad' : 'ok') + row('Turbulence', tb, AIR.tb > 0.5 ? 'bad' : AIR.tb > 0.12 ? 'warn' : 'ok');
}
const callEl = $('#call');
function updCall() {
  let c; if (quiz()) { if (callEl._k !== '') { callEl._k = ''; callEl.className = ''; } return; } if (S.mode === 'mix') c = [LG.f.j.c === 'blue' ? 'blue' : LG.f.j.c, 'Result', LG.f.j.n]; else if (S.mode === 'day') { const s = LG.f.stage; c = [['blue', 'amber', 'amber', 'red', 'red', 'blue'][s], FW.clock(S.t), FW.STG[s][1]]; } else if (S.mode === 'field') { const v = FW.smoke(S.f).vis; c = v < 1700 ? ['red', FW.clock(S.f), 'Thick smoke'] : v < 4800 ? ['amber', FW.clock(S.f), 'Smoke, below VFR minimum'] : ['green', FW.clock(S.f), 'Smoke, thinner now']; }
  else c = AIR.inT > 0.5 ? ['red', 'Inside the storm', 'Extreme turbulence'] : AIR.inA > 0.5 ? ['red', 'In the anvil', 'Ice and smoke'] : AIR.tb > 0.5 ? ['red', 'Too close', 'Severe turbulence'] : AIR.lee > 0.35 ? ['red', 'Downwind side', 'Smoke and turbulence'] : AIR.tb > 0.12 ? ['amber', 'Close', 'Turbulence'] : AIR.nm < 20 ? ['amber', 'Under 20 NM', S.rt === 'up' ? 'Upwind side' : 'Storm nearby'] : ['green', 'Clear air', FW.WAYS[S.rt].n];
  const key = c.join(); if (callEl._k === key) return; callEl._k = key; callEl.className = 'on ' + c[0]; callEl.innerHTML = `<small>${c[1]}</small><b>${c[2]}</b>`;
}

/* ---------- Bedienung ---------- */
const pick = (id, L) => { $(id).innerHTML = L.map(([v, a, b]) => `<button type="button" data-p="${v}">${a}${b ? `<small>${b}</small>` : ''}</button>`).join(''); $(id).querySelectorAll('[data-p]').forEach(x => x.addEventListener('click', () => { const p = x.dataset.p; act(/^(emb|ring|flow):/.test(p) ? p.slice(0, -1) + (S[p.split(':')[0]] ? 0 : 1) : p); })); };
pick('#mSeg', [['mode:day', 'The day', '5 September 2020'], ['mode:mix', 'Your own fire', 'four sliders']]); pick('#cSeg', Object.entries(FW.CASES).map(([k, c]) => ['case:' + k, c.n, c.s])); pick('#shSeg', [['emb:1', 'Embers', 'spot fires downwind'], ['ring:1', '5 NM and 3,000 ft', 'keep this distance']]); pick('#rSeg', Object.entries(FW.WAYS).map(([k, w]) => ['rt:' + k, w.n, w.s]));
let dirty = false, dirtyT = 0; for (const [id, k] of [['#rP', 'P'], ['#rHm', 'hm'], ['#rRh', 'rh'], ['#rU', 'u']]) $(id).addEventListener('input', ev => { S.e = Object.assign({}, S.e, { [k]: ein(k, +ev.target.value) }); S.cse = ''; dirty = true; });
const STT = [8, 12.4, 13.6, 14.4, 18.95, 20.4], STW = ['Flat smoke below the inversion', 'The mixed layer is deep enough', 'Water condenses at the top', 'Ice, anvil and lightning', 'Rain cools the air, gusts to 60 kt', 'Cold air flows down the slopes']; $('#stL').innerHTML = FW.STG.map((s, i) => `<button type="button" class="ev" data-m="${STT[i]}"><span>${FW.clock(STT[i])}</span><b>${s[1]}</b><small style="font-family:var(--ar-font)">${STW[i]}</small></button>`).join(''); $$('#stL .ev').forEach(b => b.addEventListener('click', () => { act('h:' + b.dataset.m); S.play = true; syncUi(); }));
const REP = [6, 8.5, 10.5, 12, 14, 16.5, 19, 20.5]; $('#repL').innerHTML = REP.map(t => `<button type="button" class="ev" data-m="${t}"><span>${FW.clock(t)}</span><b>${FW.smi(FW.smoke(t).vis)} SM in smoke</b><small>${FW.metar(t)}</small></button>`).join(''); $$('#repL .ev').forEach(b => b.addEventListener('click', () => { S.f = +b.dataset.m; S.play = false; go(S.view, true); syncUi(); }));
$('#specs').innerHTML = [['400 ft', 'of cloud base for each °C between temperature and dew point'], ['−20 °C', 'colder tops: enough ice for lightning'], ['60 m/s', 'updraught measured at the Pioneer Fire'], ['30 km', 'embers can fly this far'], ['36,000 acres', 'burned on the first full day'], ['20 NM', 'distance from the storm, upwind side'], ['5 NM', 'and 3,000 ft from the fire in a light aircraft'], ['FU', 'smoke in METAR and TAF']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.mode === 'mix') return; if (!S.play && tGet() >= +tSl.max - 0.01) { tSet(+tSl.min); go(S.view, true); } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { tSet(+tSl.min); S.play = true; go(S.view, true); syncUi(); }); tSl.addEventListener('input', () => { S.play = false; tSet(+tSl.value); syncUi(); }); $('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
const WEND = {}, worst = k => WEND[k] || (WEND[k] = FW.worst(k));
function syncUi() {
  setLage(); buildViews(); $$('[data-p]').forEach(b => b.setAttribute('aria-pressed', isActive(b.dataset.p))); $('#lblBtn').checked = S.labels; const e = S.e, J = FW.judge(e), mx = S.mode === 'mix'; $('#pDay').hidden = mx; $('#pMix').hidden = !mx;
  setOut('#mxV', `<b>${J.n}.</b> ${J.why}`); $('#mxV').className = 'verdict' + (J.c === 'red' ? ' bad' : ''); for (const [id, v, t] of [['P', e.P, Math.round(e.P) + ' GW'], ['Hm', e.hm / FW.FT, ftT(e.hm)], ['Rh', e.rh, Math.round(e.rh) + ' %'], ['U', e.u, Math.round(e.u) + ' kt']]) { if (document.activeElement !== $('#r' + id)) $('#r' + id).value = v; setOut('#o' + id, t); }
  const w = FW.WAYS[S.rt], j = worst(S.rt); $('#rtV').className = 'verdict ' + (w.ok ? 'good' : 'bad'); setOut('#rtV', `<b>${w.ok ? 'Good decision.' : 'Not a good idea.'}</b> ${w.why}`); setOut('#rtF', [['Closest to the tower', j.nm < 0.3 ? 'inside' : Math.round(j.nm) + ' NM'], ['Worst turbulence', FW.TBN(j.tb)], ['Smoke in the cabin', j.sml > 0.6 ? 'likely' : j.sml > 0.2 ? 'possible' : 'no']].map(q => `<div><dt>${q[0]}</dt><dd>${q[1]}</dd></div>`).join(''));
  drawQuiz(); const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); tSl.value = tGet(); setOut('#hudT', dayish() ? 'Air over the fire' : S.mode === 'field' ? 'Airport KFAT' : 'A321neo'); if (LES) LES.refresh(); uiDirty = true;
}

/* ---------- Flug ---------- */
let tbS = 0; const wob = (t, a, b, c) => Math.sin(t * a) * 0.5 + Math.sin(t * b + 1.3) * 0.32 + Math.sin(t * c + 4.1) * 0.18;
function placeAir(dt, now) {
  AIR = FW.fly(S.rt, S.p / 100); const q = AIR, t = now / 1000; PX3.set(q.x * 1000, q.y, q.z * 1000); POSE.hd = q.hd; tbS += (q.tb - tbS) * Math.min(1, dt * 2.5); if (S.view === 'map') return;
  const P = plane(), a = FW.fly(S.rt, Math.max(0, S.p / 100 - 0.008)), b = FW.fly(S.rt, Math.min(1, S.p / 100 + 0.008)), dh = Math.atan2(Math.sin(b.hd - a.hd), Math.cos(b.hd - a.hd)); P.pose({ gear: 0, conf: 0 });
  P.g.position.copy(PX3); P.g.position.y += tbS * 1.4 * wob(t, 4.1, 6.3, 9.9); P.g.rotation.order = 'YZX'; P.g.rotation.set(clamp(dh * 1.8, -0.40, 0.40) + tbS * 0.10 * wob(t + 9, 2.3, 3.7, 6.1), Math.PI / 2 - q.hd, clamp(q.pit, -0.1, 0.14) + 0.04 + tbS * 0.02 * wob(t + 5, 2.3, 4.1, 6.7)); P.g.visible = S.view === 'chase'; planeLife(dt, now);
}
function parkAir() { const P = plane(); P.g.visible = S.view !== 'final'; P.pose({ gear: 1, conf: 0 }); P.g.rotation.set(0, -Math.atan2(RU[1], RU[0]) - Math.PI * 0.72, 0); P.g.position.set(PARK[0] * 1000, GY + 0.5 + P.low, PARK[1] * 1000); for (const l of P.lamps) l.visible = false; }

/* ---------- Grösse und Bildschleife ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); sizeVol(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); uiDirty = true; if (!resize.a || Math.abs(resize.a - camera.aspect) > 0.12) { resize.a = camera.aspect; go(S.view, true); } }
window.addEventListener('resize', resize);
let shK = 0; function shiftView() { const w = stage.clientWidth, h = stage.clientHeight, hd = $('#hud'), on = !phone() && hd.offsetWidth > 0 && !go.l && !V_('chase'), to = on ? (hd.offsetWidth + 16) / 2 * (w < 900 ? 0.45 : 0.6) : 0; shK += (to - shK) * (window.FIRE_STOP ? 1 : 0.12); if (Math.abs(to - shK) < 0.3) shK = to; const dy = phone() && !go.l ? -h * 0.06 : 0; if (shK > 0.3 || dy) camera.setViewOffset(w, h, shK, dy, w, h); else camera.clearViewOffset(); }
let last = performance.now(), lastUi = 0, boil = 0, bzN = 1.5, bzK = 0; const RA = new T.Color(), RB = new T.Color(), ZW = new T.Color();
function frame(now, dt) {
  const M = S.mode; if (dirty && now - dirtyT > 160) { dirty = false; dirtyT = now; if (M === 'mix') { syncUi(); if (folgt) go(S.view); } }
  if (S.play && M !== 'mix') { if (M === 'day') S.t += dt * (S.t > 18.9 && S.t < 20 ? 0.07 : S.t > 13.4 && S.t < 15 ? 0.13 : 0.28); else if (M === 'field') S.f += dt * 0.42; else S.p += dt * (S.view === 'map' ? 3 : 1.5); if (tGet() >= +tSl.max) { tSet(+tSl.max); S.play = false; syncUi(); } }
  if (M === 'flight') { const o = PX3.clone(), h0 = POSE.hd; placeAir(dt, now); if (go.n) { const d = PX3.clone().sub(o), dh = h0 - POSE.hd, tu = q => { q.sub(o).applyAxisAngle(V(0, 1, 0), dh).add(PX3); }; if (tw) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; tw.p0.add(d); tw.t0.add(d); } else { tu(camera.position); tu(controls.target); } } }
  if (M !== 'mix') setLage(); const nah = nahV(); if (nah) parkAir(); else if (PLN.g && !(M === 'flight' && S.view === 'chase')) PLN.g.visible = false;
  boil += dt * (S.play || M === 'mix' ? 26 : 5); VC.uBoil.value = boil; terrU.uTi.value = now / 1000 % 3600; strom(); ring(); weg(); for (const m of [EIN, AUF, FALL, FUNK, WINDH]) m.material.uniforms.uT.value = now / 1000;
  // Im nahen Bild wächst der Abstand mit der Wolke, solange niemand selber dreht
  if (M === 'day' && S.play && folgt && !tw && /near|fire/.test(S.view)) { const c = camPose(S.view), k = Math.min(1, dt * 0.9); camera.position.lerp(c.p, k); controls.target.lerp(c.t, k); }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
  camera.fov += (go.f - camera.fov) * Math.min(1, dt ? dt * 6 : 1); const cd = camera.position.distanceTo(controls.target); if (!go.l) { const g = groundY(camera.position.x, camera.position.z) + (nah ? 3 : 350); if (camera.position.y < g) camera.position.y = g; }
  camera.near = go.l ? 1.2 : clamp(cd * 0.02, 0.8, 1500); camera.far = 1.2e6; VC.uNr.value = M === 'flight' && S.view === 'chase' ? cd * 1.15 : 0; VC.uFar.value = 520000; VC.uHz.value = 420000; terrU.uVis.value = nah ? 60 : M === 'flight' && go.n ? 85 : V_('sat') || V_('map') ? 900 : 190;
  if (S.view === 'cockpit' && tbS > 0.01) { const t = now / 1000; camera.rotation.z += tbS * 0.05 * wob(t, 2.6, 4.1, 7.3); camera.rotation.x += tbS * 0.018 * wob(t + 3, 3.1, 5.1, 8.3); }
  // Blitze: Aufleuchten in der Wolke, kurz und zufällig
  let bl = 0; if (M !== 'field' && LG.f.ts) { bzN -= dt; if (bzN < 0) { bzN = 1.6 + 4 * Math.random(); bzK = 0.34; const h = lerp(0.45, 0.85, Math.random()) * LG.H, a = Math.random() * TAU, r = rad_(h) * 700; VOL.U.uGp.value.copy(ab_(LG.lean * h / 1000, 0, FW.GND + h)).add(V(Math.cos(a) * r, 0, Math.sin(a) * r)); } bzK -= dt; bl = bzK > 0.24 ? 1 : bzK > 0 && bzK < 0.13 ? 0.6 : 0; } VC.uGl.value = bl * lerp(1.5, 0.7, LG.dk); terrU.uGl.value = bl * lerp(0.35, 0.02, LG.dk);
  // Rauch über Fresno
  VOL.m.visible = !nah; FUM.visible = nah; RAND.visible = !nah && !isCut(); FIELD.visible = LAMPS.visible = nah; FLAMES.visible = !nah; skyU.uHaze.value = 1; skyU.uHigh.value = lerp(0.25, 0.85, smooth(camera.position.y, 5000, 60000));
  if (nah) { const w = FW.smoke(S.f), lo = LG.low, d = lerp(0.05, 1, LG.dk); FU.uK.value = 3 / w.vis; FU.uTop.value = GY + w.top; RA.set('#bfa787').lerp(ZW.set('#c08a5a'), lo).multiplyScalar(d); RB.set('#f0d2a2').lerp(ZW.set('#ff8f45'), lo).multiplyScalar(d); const di = smooth(w.vis, 900, 5000); FU.uC.value.copy(RA).multiplyScalar(lerp(0.80, 0.98, di)); FU.uC2.value.copy(RB); skyU.uHazeC.value.copy(FU.uC.value); hemiL.color.copy(RA).lerp(ZW.set('#ffffff'), 0.35); keyL.intensity = lerp(0.15, 0.75, di) * d; keyL.color.set('#ffb06a'); terrU.uDay.value = d * lerp(0.62, 0.9, di); windsack(w, now); LAMPS.material.uniforms.uPx.value = PX.k; LAMPS.material.uniforms.uK.value = FU.uK.value; SICHT.a = FW.see(w, 760, 120); SICHT.f = FW.see(w, FINAL * Math.tan(3 * DEG) + 15, FINAL); }
  else hemiL.color.set('#dfeaff');
  shiftView(); camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / stage.clientHeight; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; });
  draw(); if (now - lastUi > 160 || uiDirty) { lastUi = now; uiDirty = false; setOut('#hudTab', hudHtml()); hudCanvas(); setLabel(lbA, 'A321neo', V_('map') ? fmt(Math.round(AIR.ft / 100) * 100) + ' ft' : ''); setOut('#tOut', FW.clock(M === 'day' ? S.t : M === 'field' ? S.f : AIR.t)); if (document.activeElement !== tSl) tSl.value = tGet(); if (M === 'field') { const n = REP.filter(t => t <= S.f + 0.01).pop(); $$('#repL .ev').forEach(b => b.classList.toggle('now', +b.dataset.m === n)); setOut('#seT', [['From 2,500 ft, straight down', SICHT.a], ['On final, 2 NM before the runway', SICHT.f]].map(([a, v]) => `<tr><td>${a}</td><td>${pz(v)}</td></tr>`).join('')); } if (M === 'day') $$('#stL .ev').forEach((b, i) => b.classList.toggle('now', i === LG.f.stage)); if (LES && S.play) LES.refresh(); }
  updCall(); updLabels(); $('#hint').classList.add('gone');
}
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!window.FIRE_STOP && !document.hidden) frame(now, dt); }

/* ---------- Los ---------- */
overScene.add(LAMPS); buildLessons(); Rahmen.init({ onTab: n => { const war = inPractice; inPractice = n === 'practice'; if (n === 'practice') { if (!PR.q || !war && PR.pick >= 0) newQ(); else if (!war) { S.play = false; S.t = 12.5; setMode('day', 'wide'); } } else if (TABM[n] && !(n === 'fire' ? dayish() : S.mode === TABM[n])) { S.play = true; if (n === 'fire') S.t = 12; if (n === 'field') S.f = 8.5; if (n === 'flight') S.p = 0; setMode(TABM[n]); } syncUi(); }, onLayout: resize });
resize(); S.play = false; setMode('day', 'wide'); requestAnimationFrame(tick);
