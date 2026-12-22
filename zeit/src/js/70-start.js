// Start: Kameras, Ansichten, Wertekarte, Bedienung, Bildschleife.
const VIEWS = {
  time: [['pole', 'Above pole', 'Pole'], ['globe', 'Place', 'Place'], ['date', 'Date line', 'Date']],
  sun: [['edge', 'Edge of night', 'Edge'], ['dome', 'Sky dome', 'Dome'], ['horizon', 'Horizon', 'Field']],
  year: [['orbit', 'Orbit', 'Orbit'], ['near', 'Earth', 'Earth'], ['sid', 'One day', 'Day']],
  flight: [['chase', 'Aircraft', 'Aircraft'], ['route', 'Route', 'Route'], ['pole', 'Above pole', 'Pole']],
};
const CARRY = { pole: 1, edge: 1 };       // Ansichten, die zur Sonne fest stehen: die Erde dreht im Bild
const camF = () => Math.max(1, (phone() ? 1.0 : 1.16) / Math.max(0.4, Math.min(1.25, camera.aspect))), Yv = V(0, 1, 0);
function camPose(id) {
  const f = camF(), sH = V(cosD(cur.s.lon), 0, -sinD(cur.s.lon)), o = V(0, 0, 0).crossVectors(Yv, sH), ll = cur.ll, asp = camera.aspect;
  if (id === 'chase') { const rt = V(0, 0, 0).crossVectors(AC.fw, AC.up), g = Math.max(1, 1.15 / Math.max(0.55, asp)); return { t: AC.p.clone().addScaledVector(AC.up, 0.02), p: AC.p.clone().addScaledVector(AC.fw, -0.42 * g).addScaledVector(AC.up, 0.17 * g).addScaledVector(rt, 0.17 * g), up: AC.up.clone() }; }
  if (id === 'pole') { const w = (S.ring || S.mode === 'flight' ? 28.5 : 25) * Math.max(1, 1.12 / Math.max(0.4, Math.min(asp, 1.12))); return { t: V(0, 0, 0), p: V(0, w, 0).addScaledVector(o, 0.02 * w), up: Yv }; }
  if (id === 'edge') { const el = clamp(S.lat * 0.4, -30, 30), side = S.az === 'rise' ? -1 : 1; return { t: V(0, 0, 0), p: o.multiplyScalar(side * cosD(el)).addScaledVector(Yv, sinD(el)).multiplyScalar(24.5 * f), up: Yv }; }
  if (id === 'date') return { t: V(0, 0, 0), p: ballOf([4, -176], 0).normalize().multiplyScalar(24 * f), up: Yv };
  if (id === 'route') { const F = FLT(), m = slerpLL(F.A.ll, F.B.ll, 0.5), n = S.route === 'NZ' || S.route === 'BACK'; return { t: V(0, 0, 0), p: ballOf([m[0] - 8, m[1]]).normalize().multiplyScalar((n ? 24 : 21) * f), up: Yv }; }
  if (id === 'orbit') return { t: V(0, -2, 0), p: V(22, 62, 60).multiplyScalar(1.09 * Math.max(1, 1.5 / Math.max(0.5, asp))), up: Yv };
  if (id === 'near') { const p = orbE.position, s = p.clone().multiplyScalar(-1).normalize(), v = V(0, 0, 0).crossVectors(Yv, s.clone().multiplyScalar(-1)); return { t: p.clone().addScaledVector(s, 0.9), p: p.clone().addScaledVector(s, 0.9).addScaledVector(v, -13.5 * f), up: Yv }; }
  if (id === 'sid') { const x = AU * (phone() ? 0.7 : 0.64); return { t: V(x, 0, 0), p: V(x + 0.4, (phone() ? 66 : 62) * f, 0), up: Yv }; }
  if (id === 'dome') { const az = 285, k = 35 * f; return { t: V(0, 0.4, 0), p: dirOf(S.lat < 0 ? 255 : az, 13, k), up: Yv }; }
  if (id === 'horizon') { const a = looks(), d = dirOf(a, 0, 1), r = V(-d.z, 0, d.x), k = Math.max(1, 0.95 / Math.max(0.5, asp)); return { t: V(0, 2.9, 0).addScaledVector(r, 0.9), p: V(0, 1.9, 0).addScaledVector(d, -21 * k).addScaledVector(r, 0.9), up: Yv }; }
  const e = 14, la = clamp(ll[0] - Math.sign(ll[0] || 1) * e, -60, 60); return { t: V(0, 0, 0), p: ballOf([la, ll[1]]).normalize().multiplyScalar(23 * f), up: Yv };
}
let lastF = null, lastLon = null;
function go(id, instant) {
  const L = VIEWS[S.mode]; if (!L.some(v => v[0] === id)) id = L[0][0]; const was = sceneOf(S.view), cw = S.view === 'chase'; S.view = id; buildViews(); updCur(); if (was !== sceneOf(id) || cw !== (id === 'chase') || matchMedia('(prefers-reduced-motion: reduce)').matches) instant = true;
  if (instant) { cut(); return; } tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), d: 1300 }; limits(); uiDirty = true;
}
function limits() { const v = S.view; controls.minDistance = v === 'chase' ? 0.22 : v === 'horizon' ? 9 : v === 'orbit' || v === 'sid' ? 8 : v === 'near' ? 4 : v === 'dome' ? 16 : RE + 1.2; controls.maxDistance = v === 'horizon' ? 60 : 160; controls.maxPolarAngle = v === 'horizon' ? 90.5 * DEG : Math.PI; controls.enablePan = v !== 'horizon'; }
function cut() {
  updCur(); updOrbit(0); placePlane(0); if (S.view === 'horizon') cessA = looks(); const c = camPose(S.view); if (camera.up.distanceTo(c.up) > 1e-3) { camera.up.copy(c.up); makeControls(); } limits(); camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; lastF = null; lastLon = null; lastE = null; uiDirty = true;
}
function go2() { updCur(); go(S.view, sceneOf(S.view) !== 'globe' || !!CARRY[S.view]); }
function buildViews() {
  const seg = $('#camSeg'), k = S.mode; if (seg._k !== k) { seg._k = k; seg.innerHTML = VIEWS[k].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); })); }
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
}

/* ---------- Werte oben rechts, Ansage ---------- */
let uiDirty = true, lastPanel = 0; const hudTab = $('#hudTab'), callEl = $('#call');
const row = (n, a, c, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${c || 'ok'}">${a}</td></tr>`, altT = a => (Math.abs(a) < 10 ? f1(Math.abs(a)) : Math.round(Math.abs(a))) + '° ' + (a < 0 ? 'below' : 'above');
const placeN = () => S.place ? CITY[S.place].n : latT(S.lat) + ' ' + lonT(S.lon);
function hudHtml() {
  const s = cur.s; if (S.quiz === 'open') return '';
  if (S.view === 'sid') { const h = sidH(); return row('Time since noon', `${Math.floor(h + 1e-6)} h ${String(Math.floor((h + 1e-6) % 1 * 60)).padStart(2, '0')} min`) + row('Turned', Math.round(Math.min(sidRot(), 360 + S.sid)) + (sidRot() > 360 ? '°' : '°')); }
  if (S.mode === 'year') return row('Date', dayT(day())) + row('Declination', f1(Math.abs(s.dec)) + '°' + (s.dec > 0 ? 'N' : 'S')) + row('Distance', f1(s.R * 149.598) + ' million km', '', 1) + row('Eq. of time', (s.eot > 0 ? '+' : '−') + f1(Math.abs(s.eot)) + ' min');
  if (S.mode === 'flight') { const f = FLT(), lt = (C, t) => hhmm(t + offMin(C.z, t) / 60); return row('UTC', hhmm(S.t)) + row(f.A.n, lt(f.A, S.t), '', 1) + row(f.B.n, lt(f.B, S.t)) + row('Below, LMT', hhmm(cur.lmt), '', 1) + row('Sun', cur.fl.up ? 'up' : 'down') + row('Height', cur.fl.ft < 1000 ? 'ground' : 'FL ' + Math.round(cur.fl.ft / 1000) * 10, '', 1); }
  if (S.mode === 'sun') { const td = today(), g = x => x === null ? '–' : hhmm(lmtToLocal(x, td.d)); return row('Clock', hhmm(S.t + cur.off / 60)) + row('Sun', altT(cur.alt)) + row('Now', twName(cur.alt)) + row('Sunset', td.rise.always ? 'none' : g(td.rise.dn)) + row('Night from', td.civ.always ? 'none' : g(td.civ.dn)) + row('Daylight', durT(td.len), '', 1); }
  return row('UTC', hhmm(S.t)) + row('LMT', hhmm(cur.lmt)) + row('Clock', hhmm(S.t + cur.off / 60)) + row('Zone', offT(cur.off), '', 1) + row('Longitude', lonT(S.lon), '', 1);
}
const hudTitle = () => S.view === 'sid' ? 'One day' : S.mode === 'year' ? 'Earth on its orbit' : S.mode === 'flight' ? FLT().n : placeN();
function updCall() {
  let c = null; if (S.mode === 'sun' && !S.quiz) { const a = cur.alt; c = [a > -5 / 6 ? 'amber' : a > -6 ? 'amber' : a > -12 ? 'pink' : 'blue', placeN() + ' ' + hhmm(S.t + cur.off / 60), twName(a) + (a <= -5 / 6 && a > -6 ? '' : a <= -6 && a > -12 ? ', night for pilots' : '')]; }
  else if (S.view === 'sid') { const r = sidRot(); c = r >= 360 + SID - 0.1 ? ['amber', '24 h', 'Solar day: noon again'] : r >= 358 ? ['blue', '23 h 56 min', 'Sidereal day: same star'] : ['amber', 'Start', 'The Earth turns and moves on']; }
  else if (S.mode === 'flight') { const E = flEv(), e = E.filter(x => x.h <= S.fh).pop(); c = S.fh >= FLT().T - 0.01 ? ['green', 'Arrived', FLT().B.n + ' ' + hhmm(S.t + offMin(FLT().B.z, S.t) / 60)] : e && S.fh - e.h < 0.6 ? ['amber', 'Now', e.up ? S.route === 'CON' ? 'Sunrise in the west' : 'Sunrise' : 'Sunset'] : null; }
  else if (S.mode === 'time' && !S.quiz) c = ['blue', wdT(day()) + ' ' + dayT(day()), hhmm(S.t) + ' UTC']; const key = c ? c.join() : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}
const evMemo = {}, flEv = () => evMemo[S.route] || (evMemo[S.route] = flEvents(S.route));

/* ---------- Menü ---------- */
const setOut = (id, h) => { const e = typeof id === 'string' ? $(id) : id; if (e && e._h !== h) { e._h = h; e.innerHTML = h; } };
const pick = (id, L, k) => $$(id).forEach(el => { el.innerHTML = L.map(([v, a, b]) => `<button type="button" data-p="${k}:${v}">${a}${b ? `<small>${b}</small>` : ''}</button>`).join(''); el.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => act(b.dataset.p))); });
pick('#mapSeg', [['day', 'Day and night', 'natural'], ['zones', 'Time zones', 'clock time'], ['dates', 'Dates', 'yesterday, today, tomorrow'], ['twi', 'Twilight', 'three bands']], 'map'); pick('#yvSeg', [['orbit', 'Orbit', 'around the Sun'], ['near', 'Earth', 'light and shadow'], ['sid', 'One day', 'star and Sun']], 'view');
pick('#seasSeg', SEAS.map(([d, n, t]) => [d, t, n]), 'day'); pick('#routeSeg', Object.keys(FL).map(k => [k, FL[k].n, FL[k].s]), 'route');
$$('.plc').forEach(s => { s.innerHTML = '<option value="">Free position</option>' + Object.keys(CITY).sort((a, b) => CITY[a].n.localeCompare(CITY[b].n)).map(k => `<option value="${k}">${CITY[k].n}</option>`).join(''); s.addEventListener('change', () => { S.ev = ''; if (s.value) { setPlace(s.value); go2(); } else S.place = ''; syncUi(); }); });
$$('.daySl').forEach(s => s.addEventListener('input', () => { S.ev = ''; S.until = null; S.dayL = +s.value; setDay(+s.value); if (S.view === 'horizon') cut(); syncUi(); })); $('#latSl').addEventListener('input', e => { S.ev = ''; S.place = ''; S.lat = clamp(+e.target.value, -89.9, 89.9); go2(); syncUi(); });
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; }); $('#ringBtn').addEventListener('change', e => { S.ring = e.target.checked; syncUi(); }); $('#idlBtn').addEventListener('change', e => { S.idl = e.target.checked; syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', tSl = $('#tSl');
// Zeitleiste: Uhr in UTC, Tag im Jahr, Flugzeit oder Lauf des Sonnentags
const TB = () => S.mode === 'flight' ? { max: FLT().T, v: S.fh, set: v => { S.fh = v; }, out: durT(S.fh) } : S.view === 'sid' ? { max: 1, v: S.sid, set: v => { S.sid = v; }, out: (h => `${Math.floor(h + 1e-6)}:${String(Math.floor((h + 1e-6) % 1 * 60)).padStart(2, '0')} h`)(sidH()) } : S.mode === 'year' ? { max: 365, v: day(), set: v => { setDay(Math.max(1, Math.round(v))); S.dayL = day(); }, out: dayT(day(), 1) } : { max: 24, v: utcH(), set: v => { setUtc(Math.min(v, 23.99)); }, out: hhmm(S.t) + ' UTC' };
function togglePlay() { const b = TB(); if (!S.play) { S.until = null; if (S.mode === 'flight' && S.fh >= b.max - 0.01) { S.fh = 0; cut(); } if (S.view === 'sid' && S.sid >= 1) S.sid = 0; } S.ev = ''; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.ev = ''; TB().set(0); S.play = true; if (S.mode === 'flight') cut(); syncUi(); });
tSl.addEventListener('input', () => { S.play = false; S.ev = ''; S.until = null; TB().set(+tSl.value); if (S.view === 'chase') cut(); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
// Auf den Globus tippen wählt einen Ort
let down = null; cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
cv.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6 || sceneOf(S.view) !== 'globe' || S.mode === 'flight' || S.quiz) return; const r = cv.getBoundingClientRect(), rc = new T.Raycaster(); rc.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera);
  const o = rc.ray.origin, d = rc.ray.direction, b = o.dot(d), q = b * b - o.lengthSq() + RE * RE; if (q <= 0) return; const p = o.clone().addScaledVector(d, -b - Math.sqrt(q)), ll = llOf([p.x, p.y, p.z]), n = Object.keys(CITY).find(k => distNM(CITY[k].ll, ll) < 160); S.ev = ''; if (n) setPlace(n); else { S.place = ''; S.lat = Math.round(ll[0]); S.lon = Math.round(ll[1]); } syncUi();
});
function timeFx() {
  const l = S.lon, e = l >= 0, d = arcT(l), cT = hhmm(S.t + cur.off / 60), n = S.place ? CITY[S.place].n : 'zone at sea'; const dd = Math.floor((S.t + cur.off / 60) / 24) + 1 - day();
  return `<b>${placeN()}</b>, ${latT(S.lat)} ${lonT(l)}<hr>UTC <b>${hhmm(S.t)}</b>, ${wdT(day())} ${dayT(day())}<hr><span class="l">LMT</span> = UTC ${e ? '+' : '−'} ${Math.round(Math.abs(l) * 100) / 100} ÷ 15<br>= ${hhmm(S.t)} ${e ? '+' : '−'} ${d} = <b class="l">${hhmm(cur.lmt)}</b><hr>Clock (${n}${S.place && summerOn(zoneOf(), S.t) ? ', summer time' : ''})<br>= UTC ${offT(cur.off).slice(3) || '+0'} = <b class="a">${cT}</b>${dd ? dd > 0 ? ', next day' : ', day before' : ''}`;
}
function sunPanel() {
  const td = today(), F = x => x === null ? '–' : hhmm(lmtToLocal(x, td.d)), G = x => x === null ? '–' : hhmm(x), R = (n, c, a, b) => `<tr><td><i class="sw" style="--c:${c}"></i>${n}</td><td class="num">${a}</td><td>${b}</td></tr>`, no = e => e.always === 'above' ? 'all night' : 'none';
  setOut('#sunTbl', '<tr><th>Clock time</th><th style="text-align:right">Morning</th><th>Evening</th></tr>' + [['rise', 'Sunrise, sunset', '#ffd34d'], ['civ', 'Civil twilight, 6°', COL.civ], ['nau', 'Nautical twilight, 12°', COL.nau], ['ast', 'Astronomical, 18°', COL.ast]].map(([k, n, c]) => td[k].always ? R(n, c, '', k === 'rise' ? (td[k].always === 'above' ? 'Sun up all day' : 'Sun below all day') : no(td[k])) : R(n, c, F(td[k].up), F(td[k].dn))).join('') + `<tr class="sum"><td>Daylight</td><td></td><td>${durT(td.len)}</td></tr>`);
  const e = S.lon >= 0, x = td.rise.dn, o = lmtToLocal(0, td.d) + S.lon / 15; setOut('#sunFx', x === null ? 'No sunset on this day.' : `Sunset at ${latT(S.lat)}: <span class="l"><b>${G(x)}</b> LMT</span><br>${e ? '−' : '+'} ${Math.round(Math.abs(S.lon) * 100) / 100} ÷ 15 = ${e ? '−' : '+'} ${arcT(S.lon)}<br>= <b>${hhmm(x - S.lon / 15)}</b> UTC<br>${offT(Math.round(o * 60)).slice(3) || '+0'} = <b class="a">${F(x)}</b> on the clock`);
  const L = [60, 55, 50, 45, 40, 30, 20, 0, -20, -40]; const n = L.reduce((a, b) => Math.abs(b - S.lat) < Math.abs(a - S.lat) ? b : a); setOut('#almTbl', '<tr><th>Lat.</th><th>Twilight</th><th>Sunrise</th><th>Sunset</th><th>Twilight</th></tr>' + L.map(la => { const q = today([la, 0], td.d); return `<tr${la === n ? ' class="hi"' : ''}><td>${latT(la)}</td><td class="num">${q.civ.always ? '////' : G(q.civ.up)}</td><td class="num">${G(q.rise.up)}</td><td class="num">${G(q.rise.dn)}</td><td>${q.civ.always ? '////' : G(q.civ.dn)}</td></tr>`; }).join(''));
}
const MAPT = { day: '', zones: 'Colour: the clock time of each country and of the zones at sea. Striped: half or quarter hours.', dates: 'Blue: the day before the UTC date. Green: the same date. Orange: the next day.', twi: 'Orange: civil. Violet: nautical. Blue: astronomical twilight.', high: '' };
const WC = ['HNL', 'LAX', 'NYC', 'GRU', 'LON', 'ZRH', 'NBO', 'DXB', 'DEL', 'KTM', 'SIN', 'NRT', 'SYD', 'AKL', 'APW'];
function panels() {
  const vis = n => !$(`[data-panel=${n}]`).hidden; if (vis('time')) { setOut('#timeFx', timeFx()); setOut('#wcTbl', WC.map(k => { const C = CITY[k], o = offMin(C.z, S.t); return `<tr${k === S.place ? ' class="hi"' : ''}><td>${C.n}<small>${offT(o)}${summerOn(C.z, S.t) ? ', summer time' : ''}</small></td><td>${clockT(S.t + o / 60)}</td></tr>`; }).join('')); }
  if (vis('sun')) { sunPanel(); drawYear(); } if (vis('year')) { const s = cur.s, v = 29.7847 * Math.sqrt(Math.max(0, 2 / s.R - 1)); setOut('#yrTbl', [['Date', dayT(day())], ['Declination of the Sun', f1(Math.abs(s.dec)) + '°' + (s.dec > 0 ? 'N' : 'S')], ['Distance to the Sun', f1(s.R * 149.598) + ' million km'], ['Speed on the orbit', f1(v) + ' km/s'], ['Equation of time', (s.eot > 0 ? '+' : '−') + f1(Math.abs(s.eot)) + ' min']].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')); drawEot(); drawDec(); }
  if (vis('flight')) { const f = FLT(), a = f.t0 + f.T, L = (C, t) => { const o = offMin(C.z, t), d = Math.floor((t + o / 60) / 24) + 1; return `${dayT(d)}, ${hhmm(t + o / 60)}<small>${offT(o)}</small>`; }; setOut('#flTbl', [['Aircraft', TYPES[f.ac].n], ['Departure ' + f.A.n, L(f.A, f.t0)], ['Departure in UTC', hhmm(f.t0)], ['Flight time', durT(f.T)], ['Arrival in UTC', hhmm(a)], ['Arrival ' + f.B.n, L(f.B, a), 1]].map(r => `<tr${r[2] ? ' class="sum"' : ''}><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')); drawFl(); setOut('#flV', { CON: '<b>The Sun rises in the west.</b> Concorde is faster than the turning Earth and catches up with the day.', EAST: '<b>A short night.</b> The aircraft flies towards the sunrise and meets it after 5 hours.', NZ: '<b>One day back.</b> Eastbound over the date line: arrival on the same date, 14½ hours earlier on the clock.', BACK: '<b>One day forward.</b> Westbound over the date line: 9 hours of flight, but arrival on the next day. The Sun stays up all the way.' }[S.route]); }
}
function syncUi() {
  updCur(); buildViews(); document.body.classList.toggle('quizopen', S.quiz === 'open'); $$('[data-p]').forEach(b => b.setAttribute('aria-pressed', isActive(b.dataset.p)));
  const b = TB(); $('#timebar').hidden = !!S.quiz; tSl.max = b.max; tSl.value = b.v; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#mapTxt', MAPT[S.map]); $('#ringBtn').checked = S.ring; $('#idlBtn').checked = S.idl; $$('.plc').forEach(s => { s.value = S.place; }); $$('.daySl').forEach(s => { s.value = day(); }); $$('.dayOut').forEach(o => setOut(o, dayT(day()))); $('#latSl').value = S.lat; setOut('#latOut', latT(S.lat));
  if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
$('#specs').innerHTML = [['15°', 'one hour'], ['1°', '4 minutes'], ['15′', '1 minute'], ['23.4°', 'tilt of the axis'], ['50′', 'centre of the Sun below the horizon at sunset'], ['6°, 12°, 18°', 'civil, nautical, astronomical twilight'], ['±16 min', 'largest equation of time'], ['900 kt × cos φ', 'speed of the turning Earth']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Grösse und Bildschleife ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; shift(1); camera.updateProjectionMatrix(); RES.value.set(w, h); uiDirty = true; if (cur && (!resize.a || Math.abs(resize.a - camera.aspect) > 0.12)) { resize.a = camera.aspect; go(S.view, true); } }
const near = (u, to, dt, s) => { const d = to - u; return Math.abs(d) < 1e-3 ? to : u + Math.sign(d) * Math.min(Math.abs(d), dt * s); };
// Bild nach links und unten rücken, solange die Wertekarte offen ist
let shX = 0, shY = 0;
function shift(dt) { const w = stage.clientWidth, h = stage.clientHeight, on = !document.body.classList.contains('ar-fk-nov') && S.quiz !== 'open', x = on && S.view !== 'horizon' ? S.view === 'dome' ? (phone() ? 0.01 : 0.02) : ['pole', 'route', 'orbit'].includes(S.view) ? (phone() ? 0.06 : 0.02) : phone() ? 0.10 : 0.06 : 0, y = phone() ? 0.02 : 0.015; shX = near(shX, x, dt, 0.5); shY = near(shY, y, dt, 0.4); camera.setViewOffset(w, h, shX * w, -shY * h, w, h); }
window.addEventListener('resize', resize); new MutationObserver(() => { lastPanel = 0; }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
let last = performance.now(), lastUi = 0, hold = false, lastE = null;
const RATE = { pole: 0.6, globe: 0.6, date: 0.6, edge: 0.45, dome: 0.4, horizon: 0.075 };
const rotC = q => { camera.position.applyQuaternion(q); controls.target.applyQuaternion(q); };
function advance(dt) {
  if (!S.play) return; if (S.mode === 'flight') { const f = FLT(); S.fh += dt * (S.view === 'chase' && S.route === 'CON' ? 0.055 : f.T / 34); if (S.fh >= f.T) { S.fh = f.T; S.play = false; syncUi(); } return; }
  if (S.view === 'sid') { S.sid += dt / 14; if (S.sid >= 1) { S.sid = 1; S.play = false; syncUi(); } return; } if (S.mode === 'year') { const d0 = day(); S.yd = (S.yd === undefined || Math.abs(S.yd - d0) > 1.01 ? d0 : S.yd) + dt * 9; if (S.yd >= 366) S.yd -= 365; setDay(Math.floor(S.yd)); return; }
  S.t += dt * RATE[S.view]; if (S.t >= 8760) S.t -= 8760; if (S.until && S.t >= S.until) { S.t = S.until; S.until = null; S.play = false; syncUi(); }
}
function frame(now, dt) {
  const d0 = day(); advance(dt); updCur(); updLut(); if (day() !== d0) $$('.daySl').forEach(s => { s.value = day(); }), $$('.dayOut').forEach(o => setOut(o, dayT(day()))); const s = cur.s, sc = sceneOf(S.view); eU.uUtc.value = utcH(); earth.U.uSun.value.set(...vOf([s.dec, s.lon])); sunDir.copy(earth.U.uSun.value); sunL.position.copy(sunDir).multiplyScalar(50); sunSp.position.copy(sunDir).multiplyScalar(1200); stars.rotation.y = -s.gst * DEG;
  const gl = sc === 'globe', tw0 = S.map === 'twi' && gl; for (const [k, on] of [['uTwi', tw0], ['uZone', S.map === 'zones' && gl], ['uDate', S.map === 'dates' && gl], ['uHigh', S.map === 'high' && gl], ['uCirc', S.view === 'near' || S.circ && gl]]) eU[k].value = near(eU[k].value, on ? 1 : 0, dt, 2.5);
  // Ansichten, die zur Sonne fest stehen, drehen mit ihr; die Nahansicht folgt der Erde auf der Bahn
  if (gl && CARRY[S.view] && !tw && lastLon !== null) { const d = n180(s.lon - lastLon); if (Math.abs(d) > 1e-7) rotC(new T.Quaternion().setFromAxisAngle(Yv, d * DEG)); } lastLon = s.lon;
  updOrbit(now); if (S.view === 'near' && !tw) { const e = orbE.position; if (lastE) { const a = n180((Math.atan2(-e.z, e.x) - Math.atan2(-lastE.z, lastE.x)) / DEG); if (Math.abs(a) > 1e-7) { const q = new T.Quaternion().setFromAxisAngle(Yv, a * DEG); camera.position.sub(lastE).applyQuaternion(q).add(e); controls.target.sub(lastE).applyQuaternion(q).add(e); } } lastE = e.clone(); }
  placePlane(S.play ? dt : 0); updRing(); updSky(now);
  const day1 = AC.up.dot(sunDir) + (S.mode === 'flight' ? sinD(cur.fl.dip) : 0), lit = smooth(day1, -0.06, 0.12); sunL.intensity = 1.25 * lit; sunL.color.set('#ff9a55').lerp(new T.Color('#ffffff'), smooth(day1, 0, 0.28)); hemiL.intensity = 0.34 + 0.6 * lit;
  if (S.view === 'chase' && !tw) { const p = AC.p, up = AC.up; if (lastF) { const d = p.clone().sub(lastF.p), q = new T.Quaternion().setFromUnitVectors(lastF.up, up), f0 = lastF.fw.clone().applyQuaternion(q), turn = Math.atan2(V(0, 0, 0).crossVectors(f0, AC.fw).dot(up), f0.dot(AC.fw)); q.premultiply(new T.Quaternion().setFromAxisAngle(up, turn)); if (d.length() > 1e-7) { camera.position.sub(lastF.p).applyQuaternion(q).add(p); controls.target.sub(lastF.p).applyQuaternion(q).add(p); const t0 = controls.target.clone(); camera.up.copy(up); if (lastF.n++ % 20 === 0 && !dragging) { makeControls(); controls.target.copy(t0); limits(); } camera.lookAt(controls.target); } } lastF = { p: p.clone(), up: up.clone(), fw: AC.fw.clone(), n: lastF ? lastF.n : 1 }; }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, c = camPose(S.view); camera.position.lerpVectors(tw.p0, c.p, e); if (gl) { const r = lerp(tw.p0.length(), c.p.length(), e); if (camera.position.length() > 1) camera.position.setLength(Math.max(r, RE + 1)); } controls.target.lerpVectors(tw.t0, c.t, e); camera.lookAt(controls.target); if (u >= 1) { tw = null; lastE = null; controls.update(); } } else controls.update();
  // Hinter dem Flugzeug steht die Kamera höher als das echte Flugzeug: die Sonne so zeichnen, dass sie im richtigen Moment über den Horizont kommt
  if (S.view === 'chase') { const u = camera.position.clone().normalize(), cd = Math.acos(RE / camera.position.length()) / DEG, a = (cur.fl.vis - 5 / 6 - cd) * DEG, h = sunDir.clone().addScaledVector(u, -sunDir.dot(u)).normalize(); sunSp.position.copy(h.multiplyScalar(Math.cos(a)).addScaledVector(u, Math.sin(a))).multiplyScalar(1200).add(camera.position); }
  shift(dt); const cd = camera.position.distanceTo(controls.target); camera.near = S.view === 'horizon' ? 0.4 : clamp(cd * 0.02, 0.004, 0.4); camera.updateProjectionMatrix();
  if (now - lastUi > 120 || uiDirty) { lastUi = now; uiDirty = false; setOut('#hudT', hudTitle()); setOut(hudTab, hudHtml()); updLabelText(); updFlLabels(); const b = TB(); setOut('#tOut', b.out); if (document.activeElement !== tSl || S.play) tSl.value = b.v; }
  updCall(); renderer.render(SC[sc], camera); updLabels(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); if (now - lastPanel > 250) { lastPanel = now; panels(); }
}
let dragging = false; cv.addEventListener('pointerdown', () => { dragging = true; }); window.addEventListener('pointerup', () => { dragging = false; }); window.addEventListener('pointercancel', () => { dragging = false; });
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Los ---------- */
const TABV = { time: 'pole', sun: 'dome', year: 'orbit', flight: 'chase' };
function onTab(n) {
  if (n !== 'practice' && S.quiz) { S.quiz = null; S.ring = true; S.idl = false; S.map = 'day'; if (!S.place) setPlace('ZRH'); go(S.view, true); } if (n === 'practice') { QZ.q ? showQuestion() : newQuestion(); return; }
  if (TABV[n] && S.mode !== n) { S.mode = n; S.ev = ''; S.until = null; S.circ = false; S.idl = false; S.play = true; if (S.map === 'high' || n === 'sun') S.map = 'twi'; else if (n === 'time') { S.map = 'day'; S.ring = true; } if (n === 'flight') { S.fh = 0; S.map = 'day'; } updCur(); go(TABV[n], true); } syncUi();
}
updCur(); buildLessons(); Rahmen.init({ onTab, onLayout: resize });
S.t = (dayNo(20, 3) - 1) * 24 + 8; setPlace('ZRH'); syncUi(); resize(); go('pole', true); syncUi();
setTimeout(() => $('#hint').classList.add('gone'), 8000); requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt) zeichnet ein Bild
window.ZEIT = { S, act, go, syncUi, camera, get controls() { return controls; }, get cur() { return cur; }, LESSONS, SC, renderer, QZ, answer, newQuestion, today, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, step: dt => { const n = performance.now(); if (tw) tw.s = n - 1e5; lastUi = lastPanel = 0; frame(n, dt || 0); } };
