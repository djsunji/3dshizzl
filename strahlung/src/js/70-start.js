// Start: Reiter wählen, Kameras, Anzeigen, Grafiken, Bedienung, Bildschleife.
const VIEWS = {
  shield: [['all', 'Field', 'Field'], ['globe', 'Europe', 'Europe'], ['atl', 'Atlantic', 'Atlantic'], ['pacific', 'Pacific', 'Pacific'], ['india', 'India', 'India'], ['pole', 'Pole', 'Pole']],
  air: [['all', 'Whole atmosphere', 'All'], ['cruise', 'Cruise level', 'Cruise'], ['low', '8,000 ft', '8,000 ft']],
  flight: [['all', 'Whole route', 'Route'], ['side', 'Dose wall', 'Wall'], ['chase', 'Behind the aircraft', 'Aircraft']],
  storm: [['sun', 'Sun and Earth', 'Sun'], ['all', 'Whole route', 'Route'], ['side', 'Dose wall', 'Wall'], ['chase', 'Behind the aircraft', 'Aircraft']],
  days: [['sun', 'Sun and Earth', 'Sun'], ['globe', 'Globe', 'Globe']],
};
const PV = { ZRH: 'globe', KEF: 'atl', JFK: 'atl', MIA: 'atl', GRU: 'atl', ANC: 'pacific', SYD: 'india', SIN: 'pacific' };
const vk = () => S.mode === 'storm' && S.sub === 'days' ? 'days' : S.mode;
function setMode(m, view, t) {
  S.mode = m; if (t !== undefined) S.t = t; else if (m === 'flight') S.t = Math.min(S.t, runT()); else if (m === 'storm') S.t = 3; S.t = clamp(S.t, 0, runT());
  if (m === 'storm' && view === undefined && S.sub === 'days') view = 'sun';
  const V0 = VIEWS[vk()]; go(V0.some(v => v[0] === view) ? view : V0.some(v => v[0] === S.view) ? S.view : V0[0][0]); syncUi();
}

/* ---------- Kameras ---------- */
const phone = () => matchMedia('(max-width:820px)').matches;
const look = (ll, from, h) => ({ t: posOf(ll, 0), p: posOf(from, 0).normalize().multiplyScalar(RE + h) });
let airUp = false;
function camPose(id) {
  const f = Math.max(phone() ? 1.12 : 1, 1.35 / Math.max(0.45, camera.aspect)), far = c => ({ t: c.t, p: c.t.clone().add(c.p.clone().sub(c.t).multiplyScalar(f)) }), Y = V(0, 1, 0);
  if (S.mode === 'air') {
    if (id === 'cruise') return { t: V(3.2, ftY(36300), 0.8), p: V(3.2 - 4.5 * f, ftY(36300) + 1.1, 0.8 + 7.6 * f), up: Y };
    if (id === 'low') return { t: V(5.2, ftY(8000), 2.2), p: V(5.2 - 2.4 * f, ftY(8000) + 0.5, 2.2 + 4 * f), up: Y };
    return Object.assign(far({ t: V(-0.4, 9.7, 0), p: V(-3.5, 11, 38) }), { up: Y });
  }
  const O = V(0, 0, 0), globe = (ll, d) => ({ t: O, p: posOf(ll, 0).normalize().multiplyScalar(d * f), up: Y });
  if (S.mode === 'shield') {
    if (id === 'all') return globe([14, -78], 70); if (id === 'pole') return globe([68, -62], 25); if (id === 'india') return globe([12, 92], 24); if (id === 'pacific') return globe([26, 176], 24); if (id === 'atl') return globe([28, -48], 24); return globe([34, 4], 24);
  }
  if (id === 'sun') { const sd = V(0, 0, 0).crossVectors(sunDir, Y).normalize(); return { t: sunDir.clone().multiplyScalar(30).addScaledVector(sd, 5).addScaledVector(Y, 1), p: sunDir.clone().multiplyScalar(-52 * f).addScaledVector(sd, 26 * f).addScaledVector(Y, 13), up: Y }; }
  if (id === 'globe') return globe([30, -45], 25);
  const r = ROUTES[curR()], m = slerpLL(ZRH, r.ll, 0.5), D = r.D;
  if (id === 'chase' && curSt) { const p = plane.position.clone(), up = p.clone().normalize(), fw = dirOf(curSt.ll, curSt.tr), rt = V(0, 0, 0).crossVectors(fw, up); return { t: p.clone().addScaledVector(up, 0.02), p: p.clone().addScaledVector(fw, -0.46).addScaledVector(up, 0.2).addScaledVector(rt, 0.24), up }; }
  if (id === 'side') { // von der Seite der Strecke (von Süden oder Westen) flach auf die Wand
    const up = posOf(m, 0).normalize(), fw = dirOf(m, courseOf(m, r.ll)), sd = V(0, 0, 0).crossVectors(fw, up); if (sd.y > 0.2 || Math.abs(sd.y) <= 0.2 && sd.dot(dirOf(m, 270)) < 0) sd.negate();
    const t = up.clone().multiplyScalar(RE + 0.1 - D / 9000); return { t, p: t.clone().addScaledVector(sd, (2.4 + D / 560) * f).addScaledVector(up, (1.7 + D / 1500) * f), up: Y };
  }
  const south = m[0] > 30 ? [m[0] - 16, m[1] - 3] : [m[0] + 4, m[1] - 24]; return Object.assign(far(look(m, south, 5.5 + D / 620)), { up: Y });
}
function go(id, instant) {
  const v0 = VIEWS[vk()]; if (!v0.some(v => v[0] === id)) id = v0[0][0]; S.view = id; buildViews();
  if (id === 'chase') placeFlight(0, 0); const c = camPose(id), isAir = S.mode === 'air', jump = airUp !== isAir; airUp = isAir;
  if (camera.up.distanceTo(c.up) > 1e-3) { camera.up.copy(c.up); makeControls(); }
  controls.minDistance = isAir ? 1.5 : 0.15; controls.maxPolarAngle = isAir ? Math.PI * 0.53 : Math.PI; controls.maxDistance = isAir ? 75 : 260;
  if (instant || jump || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; lastF = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1200 }; lastF = null; uiDirty = true;
}
function buildViews() {
  const seg = $('#camSeg'), k = vk(); if (seg._k !== k) { seg._k = k; seg.innerHTML = VIEWS[k].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); if (LES) LES.refresh(); })); }
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
}

/* ---------- Werte oben rechts, Ansage ---------- */
let uiDirty = true, lastPanel = 0; const hudTab = $('#hudTab');
const row = (n, a, c, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${c || 'ok'}">${a}</td></tr>`, uSv = d => fD(d) + ' µSv/h';
const sunN = () => S.sun < 0.2 ? 'minimum' : S.sun > 0.8 ? 'maximum' : 'mean';
function hudHtml() {
  if (S.mode === 'shield') { const p = PLACES[S.place], rc = rcOf(p.ll); return row(p.n, uSv(mapDose(rc))) + row('Level', fl(S.fl)) + row('Cut-off', f1(rc) + ' GV', '', 1) + row('Magnetic lat.', Math.round(latOf(rc)) + '° ' + (mag(p.ll).lat < 0 ? 'S' : 'N'), '', 1) + row('Solar activity', sunN()); }
  if (S.mode === 'air') { const d = gcr(S.aft, airRc(), S.sun); return row('Level', S.aft < 100 ? 'Ground' : S.aft < 10000 ? fmt(S.aft) + ' ft' : fl(S.aft / 100)) + row('Dose rate', uSv(d)) + row('Against ground', '× ' + fmt(d / gcr(0, airRc(), S.sun)), '', 1) + row('Latitude', ALATS[S.alat][0]) + row('Solar activity', sunN(), '', 1); }
  if (S.mode === 'storm' && S.sub === 'days') return row('After the flare', S.day < 1 ? Math.round(S.day * 24) + ' h' : f1(S.day) + ' days') + row('Galactic radiation', Math.round(forbush(S.day) * 100) + ' %', forbush(S.day) < 0.97 ? 'good' : 'ok') + row('Pole, FL 370', uSv(mapDose(0)));
  const st = curSt; if (!st) return '';
  return row('Dose rate', uSv(st.d), st.d >= 30 ? 'bad' : 'ok') + row('Dose so far', fmt(st.sum) + ' µSv') + row('Level', st.ft > 9000 ? fl(st.ft / 100) : fmt(st.ft) + ' ft', '', 1) + (S.mode === 'storm' ? row('Solar part', st.sep < 0.05 ? '0 µSv/h' : uSv(st.sep), st.sep > 1 ? 'bad' : 'ok', 1) : row('Cut-off', f1(st.rc) + ' GV', '', 1)) + row('Flight time', hm(st.h), '', 1);
}
const hudTitle = () => S.mode === 'shield' ? 'Dose rate at ' + fl(S.fl) : S.mode === 'air' ? 'Measuring frame' : S.mode === 'storm' ? S.sub === 'days' ? 'Days after the flare' : 'Solar storm · to ' + ROUTES[S.sroute].n : 'Zürich – ' + ROUTES[S.route].n;
const callEl = $('#call');
function updCall() {
  let c = null; if (S.mode === 'storm' && S.sub === 'flight' && curSt) {
    const q = curSt.h - FLARE(), a = advis(curSt.d);
    if (q >= 0 && q < STORM.on) c = ['amber', 'Solar flare', 'Protons arrive in ' + Math.max(1, Math.round((STORM.on - q) * 60)) + ' min'];
    else if (a) c = ['red', 'Advisory level ' + a, q < RESP.start ? 'Dose rate ' + uSv(curSt.d) : S.resp === 'down' ? 'Descending to FL 290' : S.resp === 'south' ? 'Turning south' : 'Staying at FL 370'];
    else if (q > STORM.peak && q < 3.2) c = ['green', 'Below 30 µSv/h', S.resp === 'down' ? 'At FL 290, more air above' : 'The burst is fading'];
  }
  if (S.mode === 'storm' && S.sub === 'days') { if (S.day < 0.5) c = ['amber', 'Flare', 'Protons within minutes']; else if (S.day < 1.9) c = ['amber', 'On the way', 'Plasma cloud arrives on day 2']; else if (S.day < 5) c = ['green', 'Forbush decrease', 'Less galactic radiation for some days']; }
  if (S.mode === 'flight' && curSt && S.t >= runT() - 0.05) c = ['green', 'Landed in ' + ROUTES[S.route].n, 'Dose of the flight: ' + fmt(F.cur.sum) + ' µSv'];
  const key = c ? c.join() : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}

/* ---------- Grafiken ---------- */
function axes(cvs, o) {
  const g = cvs.getContext('2d'), W = cvs.width, H = cvs.height, cs = getComputedStyle(document.documentElement), q = n => cs.getPropertyValue(n).trim(), L = 64, R = 18, Tp = 16, B = 40; g.clearRect(0, 0, W, H);
  const X = v => L + (v - o.x0) / (o.x1 - o.x0) * (W - L - R), Y = v => H - B - (v - o.y0) / (o.y1 - o.y0) * (H - B - Tp), ink = q('--ar-text'), muted = q('--ar-muted'); g.font = `500 17px ${FONT}`; g.lineWidth = 1;
  for (const v of o.yt) { g.strokeStyle = q('--ar-border'); g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - R, Y(v)); g.stroke(); g.fillStyle = muted; g.textAlign = 'right'; g.fillText(o.yf ? o.yf(v) : v, L - 7, Y(v) + 6); }
  for (const v of o.xt) { g.textAlign = v === o.x1 && !o.keep ? 'right' : 'center'; g.fillText(o.xf ? o.xf(v) : v, X(v) + (v === o.x1 ? 12 : 0), H - B + 24); } return { g, X, Y, W, H, L, R, Tp, B, ink, muted };
}
function poly(A, pts, c, w, dash) { const g = A.g; g.strokeStyle = c; g.lineWidth = w || 3; g.setLineDash(dash || []); g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(A.X(x), A.Y(y)) : g.moveTo(A.X(x), A.Y(y))); g.stroke(); g.setLineDash([]); }
function dot2(A, x, y, c) { const g = A.g; g.fillStyle = c; g.strokeStyle = A.ink; g.lineWidth = 2.5; g.beginPath(); g.arc(A.X(x), A.Y(y), 7, 0, TAU); g.fill(); g.stroke(); }
function txt(A, x, y, t, c, al) { A.g.fillStyle = c; A.g.font = `700 17px ${FONT}`; A.g.textAlign = al || 'left'; A.g.fillText(t, A.X(x), A.Y(y)); }
function drawLat() { const mx = Math.max(6, Math.ceil(mapDose(0) / 2) * 2), A = axes($('#latCv'), { x0: 0, x1: 90, y0: 0, y1: mx, xt: [0, 30, 60, 90], xf: v => v + '°', yt: [0, mx / 2, mx] }), D = la => mapDose(Math.min(17, 14.9 * Math.cos(la * DEG) ** 4)), P = []; for (let l = 0; l <= 90; l += 2) P.push([l, D(l)]); poly(A, P, '#1d6fe0', 3.5); const m = latOf(rcOf(PLACES[S.place].ll)), d = mapDose(rcOf(PLACES[S.place].ll)); dot2(A, m, d, doseHex(d)); txt(A, m > 60 ? m - 3 : m + 3, d - mx * 0.09, PLACES[S.place].n, A.ink, m > 60 ? 'right' : 'left'); }
function drawAlt() { const A = axes($('#altCv'), { x0: 0, x1: 16, y0: 0, y1: 70, xt: [0, 4, 8, 12, 16], yt: [0, 20, 40, 60], yf: v => v ? 'FL' + v * 10 : '0' }), C = { pole: '#e0364b', mid: '#1d6fe0', eq: '#1d9e6a' }; for (const k in ALATS) { const P = []; for (let a = 0; a <= 70; a++) P.push([gcr(a * 1000, ALATS[k][1], S.sun), a]); poly(A, P, C[k], k === S.alat ? 4.5 : 2, k === S.alat ? [] : [6, 5]); } const d = gcr(S.aft, airRc(), S.sun); A.g.strokeStyle = A.muted; A.g.lineWidth = 1.5; A.g.beginPath(); A.g.moveTo(A.L, A.Y(S.aft / 1000)); A.g.lineTo(A.X(d), A.Y(S.aft / 1000)); A.g.stroke(); dot2(A, d, S.aft / 1000, doseHex(d)); }
function drawRate() { if (!F.cur) return; const T0 = F.cur.T, A = axes($('#rateCv'), { x0: 0, x1: T0, y0: 0, y1: 10, xt: [...Array(Math.floor(T0 / 2) + 1)].map((_, i) => i * 2), xf: v => v + ' h', yt: [0, 5, 10] }), g = A.g; for (let i = 1; i < F.cur.L.length; i++) { const a = F.cur.L[i - 1], b = F.cur.L[i]; g.fillStyle = doseHex(b.d); g.globalAlpha = curSt && b.h <= curSt.h ? 0.95 : 0.3; g.fillRect(A.X(a.h), A.Y(b.d), A.X(b.h) - A.X(a.h) + 0.6, A.Y(0) - A.Y(b.d)); } g.globalAlpha = 1; if (curSt) dot2(A, curSt.h, curSt.d, doseHex(curSt.d)); }
const RCOL = { stay: '#e0364b', down: '#1d9e6a', south: '#1d6fe0' };
function drawStorm() { if (!F.cmp.stay) return; const h0 = FLARE(), A = axes($('#stCv'), { x0: -0.5, x1: 3.5, y0: 0, y1: 90, xt: [0, 1, 2, 3], xf: v => v ? '+' + v + ' h' : 'Flare', yt: [0, 30, 60, 80] }); poly(A, [[-0.5, 30], [3.5, 30]], '#c98200', 2, [7, 5]); poly(A, [[-0.5, 80], [3.5, 80]], '#e0364b', 2, [7, 5]); txt(A, 3.45, 32.5, 'MOD', '#c98200', 'right'); txt(A, 3.45, 82.5, 'SEV', '#e0364b', 'right'); for (const r of ['stay', 'south', 'down']) { const P = []; for (let q = -0.5; q <= 3.5; q += 0.03) P.push([q, stateAt(S.sroute, h0 + q, Object.assign(fopt(), { resp: r })).d]); poly(A, P, RCOL[r], r === S.resp ? 4.5 : 2.2, r === S.resp ? [] : [5, 4]); } if (curSt) dot2(A, clamp(curSt.h - h0, -0.5, 3.5), curSt.d, RCOL[S.resp]); }
function drawDays() { const A = axes($('#dayCv'), { x0: 0, x1: 8, y0: 80, y1: 105, xt: [0, 2, 4, 6, 8], xf: v => v ? 'Day ' + v : 'Flare', yt: [80, 90, 100], yf: v => v + '%' }), P = []; for (let d = 0; d <= 8; d += 0.05) P.push([d, forbush(d) * 100]); poly(A, P, '#1d6fe0', 4); if (S.sub === 'days') dot2(A, S.day, forbush(S.day) * 100, '#1d6fe0'); }

/* ---------- Menü ---------- */
const setOut = (id, h) => { const e = typeof id === 'string' ? $(id) : id; if (e && e._h !== h) { e._h = h; e.innerHTML = h; } };
const pick = (id, L, k) => { $(id).innerHTML = L.map(([v, a, b]) => `<button type="button" data-p="${k}:${v}">${a}${b ? `<small>${b}</small>` : ''}</button>`).join(''); $$(id + ' [data-p]').forEach(b => b.addEventListener('click', () => act(b.dataset.p))); };
pick('#rigSeg', RIGS.map(r => [r[0], r[1], r[2]]), 'rig'); pick('#placeSeg', Object.entries(PLACES).map(([k, p]) => [k, p.n]), 'place'); pick('#alatSeg', Object.entries(ALATS).map(([k, a]) => [k, a[0], 'cut-off ' + f1(a[1]) + ' GV']), 'alat');
pick('#routeSeg', Object.entries(ROUTES).map(([k, r]) => [k, r.n, hm(r.T)]), 'route'); pick('#subSeg', [['flight', 'The flight', 'Hours'], ['days', 'After the flare', 'Days']], 'sub'); pick('#respSeg', [['stay', 'Stay', 'FL 370'], ['down', 'Descend', 'FL 290'], ['south', 'Turn south', 'up to 11°']], 'resp'); pick('#srSeg', [['LAX', 'Los Angeles', 'over Greenland'], ['JFK', 'New York', 'North Atlantic']], 'sroute');
const slide = (id, k, f) => $$(id).forEach(e => e.addEventListener('input', () => { S[k] = f ? f(+e.value) : +e.value; syncUi(); }));
slide('.sunSl', 'sun', v => v / 100); slide('#flSl', 'fl'); slide('#aftSl', 'aft'); slide('#fflSl', 'ffl'); slide('#hrSl', 'hours');
for (const [id, k] of [['#lblBtn', 'labels'], ['#fieldBtn', 'field'], ['#partBtn', 'parts'], ['#mapBtn', 'map']]) $(id).addEventListener('change', e => { S[k] = e.target.checked; syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', tSl = $('#tSl');
function togglePlay() { if (!S.play && S.t >= runT() - 0.05) S.t = 0; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.t = 0; S.play = true; syncUi(); });
tSl.addEventListener('input', () => { S.play = false; S.t = +tSl.value; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
const tbl = L => L.map(r => `<tr${r[2] ? ` class="${r[2]}"` : ''}><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('');
function syncUi() {
  buildViews(); if (inF()) buildFlight();
  $$('[data-p]').forEach(b => b.setAttribute('aria-pressed', isActive(b.dataset.p)));
  $$('.sunSl').forEach(e => { e.value = S.sun * 100; }); $$('.sunOut').forEach(e => { e.textContent = S.sun < 0.2 ? 'Minimum: most galactic radiation' : S.sun > 0.8 ? 'Maximum: least' : 'Mean'; });
  $('#flSl').value = S.fl; setOut('#flOut', fl(S.fl)); $('#aftSl').value = S.aft; setOut('#aftOut', fmt(S.aft) + ' ft'); $('#fflSl').value = S.ffl; setOut('#fflOut', fl(S.ffl)); $('#hrSl').value = S.hours; setOut('#hrOut', S.hours + ' h a year');
  for (const [id, k] of [['#lblBtn', 'labels'], ['#fieldBtn', 'field'], ['#partBtn', 'parts'], ['#mapBtn', 'map']]) $(id).checked = S[k];
  $('#timebar').hidden = !runT(); tSl.max = runT() || 1; tSl.value = S.t; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', hudTitle()); updPlaces(); setLabel(arrLb, ROUTES[curR()].n);
  $('#rigTxt').textContent = S.rig === 2 ? 'Only the regions around the magnetic poles are open.' : S.rig === 6 ? 'Open down to middle latitudes.' : 'Particles arrive everywhere, even at the magnetic equator.';
  // Flug: Vergleich der Strecken, Jahr
  const o = { fl: S.ffl, sun: S.sun }, all = Object.keys(ROUTES).map(k => [k, flight(k, o)]); $('#cmpTbl').innerHTML = '<tr><th>Zürich to</th><th>One flight</th></tr>' + tbl(all.map(([k, f]) => [ROUTES[k].n + `<small>${hm(f.T)} · mean ${f1(f.mean)} µSv/h</small>`, fmt(f.sum) + ' µSv', k === S.route ? 'hi' : '']));
  const me = all.find(a => a[0] === S.route)[1], y = yearly(me.mean, S.hours), cat = category(y); $('#yrBar').style.width = clamp(y / 20 * 100, 0, 100) + '%'; $('#yrBar').style.background = y > 6 ? '#e0364b' : y > 1 ? '#f2a516' : '#1d9e6a'; setOut('#yrOut', f1(y) + ' mSv');
  const v = $('#yrV'); v.className = 'verdict' + (cat === 'crew' ? ' warn' : cat === 'low' ? '' : ' bad'); v.innerHTML = cat === 'low' ? '<b>Up to 1 mSv.</b> No special rules.' : cat === 'crew' ? '<b>Over 1 mSv.</b> The operator assesses the dose, considers it in the roster and informs the crew.' : cat === 'high' ? '<b>Over 6 mSv.</b> The full rules for radiation workers apply.' : '<b>Over the limit of 20 mSv.</b>';
  const nf = Math.floor(1000 / me.sum); setOut('#pregTxt', `<b>Pregnancy:</b> 1 mSv for the unborn child is reached after <b>${nf} flights</b> to ${ROUTES[S.route].n} (${fmt(nf * me.T)} flight hours).`); $('#pregTxt').classList.toggle('hot', S.preg);
  // Sturm
  $('#stFl').hidden = S.sub === 'days'; $('#stDay').hidden = S.sub !== 'days'; if (S.mode === 'storm' && F.cmp.stay) $('#stTbl').innerHTML = '<tr><th>Whole flight</th><th>Dose</th></tr>' + tbl([['stay', 'Stay at FL 370'], ['down', 'Descend to FL 290'], ['south', 'Turn south']].map(([r, n]) => [n, fmt(F.cmp[r].sum) + ' µSv', r === S.resp ? 'hi' : '']).concat([['Without a storm', fmt(F.cmp.stay.gcr) + ' µSv']]));
  $('#stage').classList.toggle('air', S.mode === 'air'); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
$('#specs').innerHTML = [['5 µSv/h', 'North Atlantic, FL 370'], ['× 3', 'pole against equator'], ['60,000 ft', 'maximum dose rate'], ['49,000 ft', 'meter on board (Annex 6)'], ['1 mSv/year', 'assess and inform'], ['6 mSv/year', 'full rules'], ['20 mSv/year', 'limit'], ['1 mSv', 'unborn child']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');
$('#legBar').innerHTML = `<div style="height:8px;border-radius:4px;background:linear-gradient(90deg,${DST.map((d, i) => d[1] + ' ' + (i / (DST.length - 1) * 100).toFixed(1) + '%').join(',')})"></div><div class="lgT">${DST.map(d => `<span>${d[0]}</span>`).join('')}</div>`;

/* ---------- Grösse und Bildschleife ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); RES.value.set(w, h); uiDirty = true; if (!resize.a || Math.abs(resize.a - camera.aspect) > 0.15) { resize.a = camera.aspect; go(S.view, true); } }
window.addEventListener('resize', resize);
new MutationObserver(() => { lastPanel = 0; }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
let last = performance.now(), lastUi = 0, lastF = null, hold = false;
function frame(now, dt) {
  if (S.play && runT()) { S.t = Math.min(runT(), S.t + dt); if (S.t >= runT()) { S.play = false; syncUi(); } }
  const adt = S.play || !runT() ? dt : 0; placeFlight(adt, now); placeShield(dt); placeMap(); placeAir(dt); placeSun(adt);
  if (S.view === 'chase' && curSt) { const p = plane.position; if (tw) { const c = camPose('chase'); tw.p1 = c.p; tw.t1 = c.t; } else if (lastF) { const d = p.clone().sub(lastF); camera.position.add(d); controls.target.add(d); } lastF = p.clone(); }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e);
    // um die Erde herum, nicht hindurch
    if (S.mode !== 'air') { const r = lerp(tw.p0.length(), tw.p1.length(), e); if (S.view !== 'sun' && camera.position.length() > 1) camera.position.setLength(Math.max(r, RE + 0.05)); }
    controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
  const cd = camera.position.distanceTo(controls.target); if (S.mode === 'air') { camera.near = 0.2; camera.far = 2000; if (camera.position.y < 0.6) camera.position.y = 0.6; } else { camera.near = clamp(Math.min(cd * 0.02, (camera.position.length() - RE) * 0.2), 0.0008, 0.5); camera.far = 3000; } camera.updateProjectionMatrix();
  if (now - lastUi > 180 || uiDirty) { lastUi = now; uiDirty = false; setOut(hudTab, hudHtml()); setOut('#tOut', S.mode === 'storm' ? S.sub === 'days' ? 'Day ' + f1(S.day) : (curSt ? hmS(curSt.h - FLARE()) : '') : curSt ? hmS(curSt.h) : ''); if (document.activeElement !== tSl) tSl.value = S.t; if (inF() && curSt) setLabel(acLb, `777-9 <small>${fD(curSt.d)} µSv/h · ${curSt.ft > 9000 ? fl(curSt.ft / 100) : fmt(curSt.ft) + ' ft'}</small>`); if (S.mode === 'air') setLabel(ringLb, `Level ${S.aft < 10000 ? fmt(S.aft) + ' ft' : fl(S.aft / 100)}<small>${fD(gcr(S.aft, airRc(), S.sun))} µSv/h</small>`, doseHex(gcr(S.aft, airRc(), S.sun))); }
  updCall(); const air = S.mode === 'air'; renderer.outputEncoding = air ? T.sRGBEncoding : T.LinearEncoding; renderer.toneMapping = T.NoToneMapping;
  renderer.render(air ? airScene : scene, camera); updLabels(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone');
  if (now - lastPanel > 250) { lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden; if (vis('shield')) drawLat(); if (vis('air')) drawAlt(); if (vis('flight') && S.mode === 'flight') drawRate(); if (vis('storm') && S.mode === 'storm') S.sub === 'days' ? drawDays() : drawStorm(); }
}
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Los ---------- */
buildLessons();
Rahmen.init({ onTab: n => { if (VIEWS[n] && S.mode !== n) { setMode(n); S.play = true; } syncUi(); }, onLayout: resize });
setMode('shield', 'all'); resize(); go('all', true); syncUi();
setTimeout(() => $('#hint').classList.add('gone'), 8000); requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt) zeichnet ein Bild
window.RAD3D = { S, act, go, setMode, syncUi, camera, get controls() { return controls; }, LESSONS, F, TRK, scene, airScene, renderer, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, step: dt => { const n = performance.now(); if (tw) tw.s = n - 1e5; lastUi = lastPanel = 0; frame(n, dt || 0); } };
