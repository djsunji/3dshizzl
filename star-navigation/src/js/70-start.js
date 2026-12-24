// Start: Kameras, Ansichten, Wertekarte, Bedienung, Bildschleife.
const VIEWS = { sky: [['look', 'Look up', 'Look'], ['dome', 'Sky dome', 'Dome'], ['globe', 'Earth', 'Earth']], sext: [['deck', 'Flight deck', 'Deck'], ['sextant', 'Sextant', 'Sextant'], ['eye', 'Eyepiece', 'Eye'], ['roof', 'Outside', 'Outside']], fix: [['sheet', 'Chart', 'Chart'], ['tilt', 'With stars', 'Stars'], ['dome', 'Sky dome', 'Dome']], flight: [['route', 'Route', 'Route'], ['roof', 'Aircraft', 'Aircraft']], sr: [['sr', 'SR-71', 'SR-71'], ['tracker', 'Star tracker', 'Tracker']] };
const Yv = V(0, 1, 0), asp = () => camera.aspect, wide = k => Math.max(1, k / Math.max(0.4, asp()));
// Blickrichtung ins Freie: gewählter Stern, Mitte der Leitsterne oder die Himmelsrichtung der Sternspuren
function lookDir() {
  if (S.trailDir) return dirOf(S.trailDir === 'N' ? 0 : 180, S.trailDir === 'N' ? 31 : 38, 1); if (S.az !== null && S.az !== undefined) return dirOf(S.az, 32, 1);
  const L = S.guide ? GUIDE[S.guide].n : [S.sel], v = V(0, 0, 0); L.forEach(n => { const a = haOf(n, cur.ll); if (a.h > 0) v.add(dirOf(a.z, a.h, 1)); }); if (v.length() < 0.1) return dirOf(180, 35, 1); v.normalize(); const e = Math.asin(v.y) / DEG, z = Math.atan2(v.x, -v.z) / DEG; return dirOf(z, clamp(e - (S.guide ? 0 : 9), 14, 62), 1);
}
function camPose(id) {
  const ll = cur.ll, O = V(0, 0, 0);
  if (id === 'look') return { t: O, p: lookDir().multiplyScalar(-0.05), up: Yv };
  if (id === 'dome') { const z = three() ? 200 : cur.z + (n180(cur.z) >= 0 ? -78 : 78); return { t: V(0, 3.1, 0), p: dirOf(z + (three() ? 0 : 0), 17, 33 * wide(1.12)), up: Yv }; }
  if (id === 'route') { const m = slerp(FLT.A.ll, FLT.B.ll, 0.5); return { t: ballOf([m[0] + 1.5, m[1] + 1]), p: ballOf([m[0] - 11, m[1] - 1]).setLength(RE + 6.3 * wide(1.35)), up: Yv }; }
  if (id === 'globe') {
    if (S.cam === 'side' || S.show === 'pole') { const l = ll[1] - 90; return { t: V(0, 0.9, 0), p: ballOf([3, l]).normalize().multiplyScalar(31 * wide(1.05)), up: Yv }; }
    if (S.cam) return { t: O, p: ballOf(S.cam).normalize().multiplyScalar(27 * wide(1.05)), up: Yv };
    const v = V(...vOf(ll)), g = S.show === 'sun' ? [cur.sun] : gStars().map(gpNow); if (S.show === 'gp' || S.show === 'turn') { const q = g[0]; return { t: O, p: ballOf([clamp(q[0] + 24, -50, 60), q[1] + (S.show === 'turn' ? -28 : 34)]).normalize().multiplyScalar(26 * wide(1.05)), up: Yv }; }
    v.multiplyScalar(S.show === 'circ3' ? 1.6 : 1); g.forEach(q => v.add(V(...vOf(q)))); const c = llOf(v.toArray()), one = g.length === 1; return { t: O, p: ballOf([clamp(c[0] - (one ? 26 : 8), -35, 60), c[1] + (one ? 14 : 0)]).normalize().multiplyScalar(28 * wide(1.1)), up: Yv };
  }
  if (id === 'deck') return { t: V(SX + 0.02, FDK + 1.05, 0.1), p: V(SX - 0.9, FDK + 1.75, -5.3 * wide(1.25)), up: Yv };
  if (id === 'sextant') return { t: V(SX - 0.03, SXY.eye + 0.18, SZ), p: V(SX - 0.28, SXY.eye + 0.32, SZ - 2.05 * wide(0.95)), up: Yv };
  if (id === 'roof') return { t: V(1.6, 6.4, 0), p: V(17 * wide(1.6), 9, -33 * wide(1.6)), up: Yv };
  if (id === 'sheet') return { t: V(0, 0, 0.6), p: V(0, 43 * wide(1.12), 4), up: Yv };
  if (id === 'tilt') return { t: V(0, 3.6, 0), p: V(-11, 20, 39).multiplyScalar(wide(1.3)), up: Yv };
  if (id === 'sr') return { t: V(2, 6.5, 0), p: V(27, 11, -28).multiplyScalar(wide(1.35)), up: Yv };
  if (id === 'tracker') return { t: V(TRX - 0.6, 2.75, 0), p: V(TRX + 1.9, 4.3, -4.3 * wide(1.1)), up: Yv };
  return { t: O, p: V(0, 8, 28), up: Yv };
}
function go(id, instant) {
  const L = VIEWS[S.mode]; if (!L.some(v => v[0] === id) && !(S.mode === 'fix' && id === 'globe')) id = L[0][0]; const was = sceneOf(S.view), wl = S.view; S.view = id; if (id !== 'look') S.trail = S.trailDir ? 1 : S.trail; buildViews(); updCur(); if (was !== sceneOf(id) || (wl === 'look') !== (id === 'look') || still) instant = true;
  stage.classList.toggle('eyeon', id === 'eye'); if (instant || id === 'look') { cut(); return; } tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), d: 1300 }; limits(); uiDirty = true;
}
function limits() {
  const v = S.view, k = v === 'look'; controls.enableZoom = !k; controls.enablePan = !k; controls.rotateSpeed = k ? -0.28 : 0.5; controls.minDistance = k ? 0.05 : { globe: RE + 1.4, route: 1.2, deck: 0.6, sextant: 0.35, roof: 8, dome: 13, sheet: 7, tilt: 9, sr: 9, tracker: 1.2 }[v] || 1; controls.maxDistance = k ? 0.05 : { deck: 16, sextant: 5, roof: 90, dome: 70, sheet: 90, tilt: 90, sr: 110, tracker: 16, route: 40 }[v] || 90; controls.maxPolarAngle = ['sheet', 'tilt', 'dome'].includes(v) ? 88 * DEG : PI;
}
function cut() { const c = camPose(S.view); fovW = S.view === 'look' ? S.guide ? 66 : 60 : 34; camera.fov = fovNow(); limits(); camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; uiDirty = true; }
let fovW = 34; const fovNow = () => S.view === 'look' ? clamp(asp() < 1 ? fovW * 1.12 : fovW, 20, 85) : 34;
cv.addEventListener('wheel', e => { if (S.view !== 'look') return; e.preventDefault(); fovW = clamp(fovW * (1 + clamp(e.deltaY, -100, 100) * 0.0012), 20, 80); camera.fov = fovNow(); }, { passive: false });
function buildViews() {
  const seg = $('#camSeg'), k = S.mode; if (seg._k !== k) { seg._k = k; seg.innerHTML = VIEWS[k].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { act('view:' + b.dataset.v); })); }
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
}
/* ---------- Werte oben rechts, Ansage ---------- */
let uiDirty = true, lastPanel = 0; const hudTab = $('#hudTab'), callEl = $('#call');
const row = (n, a, c, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${c || 'ok'}">${a}</td></tr>`;
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], dateT = t => { const d = new Date(Date.UTC(2027, 0, 15) + Math.floor(t / 24 + 1e-9) * 864e5); return d.getUTCDate() + ' ' + MON[d.getUTCMonth()]; };
function hudHtml() {
  if (S.quiz === 'open' || S.view === 'eye' || S.quiz && ['gha', 'icp', 'turn', 'cut', 'exam'].includes(QZ.q.k)) return '';   // The picture of these questions has other numbers
  const v = S.view, s = starOf(S.sel);
  if (S.mode === 'flight') { const f = cur.fl; return row('Flight time', hmT(S.fh)) + row('To Honolulu', nmT(f.left)) + row('Error', nmT(f.off), f.off > 25 ? 'bad' : 'good') + row('Heading', p3(f.hd), '', 1) + row('Ground speed', f0(f.gs) + ' kt', '', 1) + row('Fixes', String(run().F.filter(x => x.h <= S.fh).length)); }
  if (sceneOf(v) === 'sheet') return row('Stars', String(S.n)) + (FX && FX.F ? (S.n > 2 ? row('Cocked hat', f1(FX.size) + ' NM', FX.size > 14 ? 'bad' : 'good') : '') + (S.truth ? row('Fix error', f1(FX.err) + ' NM', FX.err > 6 ? 'bad' : 'good') : '') : row('Intercept', f0(Math.abs(FX ? FX.L[0].a : 0)) + ' NM ' + (FX && FX.L[0].a < 0 ? 'away' : 'towards'))) + row('Watch', S.watch ? Math.abs(S.watch) + ' s ' + (S.watch > 0 ? 'fast' : 'slow') : 'exact', S.watch ? 'bad' : 'ok', 1);
  if (v === 'sr' || v === 'tracker') return row('Speed', 'Mach 3') + row('Altitude', '80 000 ft') + row('Now', SETS.set[srI]);
  if (v === 'globe' && S.show === 'addr') return row('UTC', hhmm(S.t)) + row('GHA Aries', dmT(cur.gst)) + row('+ SHA', dmT(shaOf(s[0]))) + row('= GHA', dmT(ghaOf(s[0], S.t)));
  if (v === 'globe' && S.show === 'sun') return row('UTC', hhmm(S.t)) + row('Altitude', upT(altAz(cur.ll, cur.sun).h)) + row('Azimuth', p3(altAz(cur.ll, cur.sun).z)) + row('Distance', nmT(distNM(cur.ll, cur.sun)));
  if (v === 'globe' && S.show === 'pole') return row('Latitude', latT(cur.ll[0])) + row('Pole above horizon', dmT(cur.ll[0]));
  if (many(v)) return row('UTC', hhmm(S.t)) + (S.show === 'circ2' && v === 'globe' ? SETS[S.st].slice(0, 2) : sel3()).map(n => row(n, upT(haOf(n, cur.ll).h))).join('');
  if (S.guide && v === 'look' || S.trailDir) return row('Date', dateT(S.t)) + row('UTC', hhmm(S.t)) + row('Latitude', latT(cur.ll[0]));
  return row('UTC', hhmm(S.t)) + row('Altitude', upT(cur.h)) + row('Azimuth', p3(cur.z), '', 1) + row('Zenith distance', dmT(90 - cur.h), '', 1) + row('Distance', nmT((90 - cur.h) * 60));
}
function upT(h) { return h > 0 ? dmT(h) : 'below horizon'; }
function many(v) { return v === 'dome' ? three() : v === 'globe' && /circ[23]/.test(S.show); }   // several stars measured at once
const hudTitle = () => S.mode === 'flight' ? 'C-130H to Honolulu' : sceneOf(S.view) === 'sheet' ? 'Star fix' : sceneOf(S.view) === 'sr' ? 'SR-71A' : S.guide && S.view === 'look' || S.trailDir ? PLACES[S.place][0] : S.view === 'globe' && S.show === 'sun' ? 'Sun' : many(S.view) ? 'Altitudes' : S.sel;
function updCall() {
  let c = null; if (S.quiz) c = null; else if (S.mode === 'flight') { const r = run(), f = cur.fl, x = r.F.find(q => S.fh >= q.h && S.fh - q.h < 0.35); c = S.fh >= r.T - 0.01 ? S.fixes ? ['green', 'Arrival', 'Hawaii in range of its beacons'] : ['red', 'Lost', `${nmT(f.off)} from the planned place`] : x ? ['green', 'Star fix', `moved ${nmT(x.d)}`] : S.fixes ? ['amber', 'On the way', 'a star fix every hour'] : ['amber', 'Dead reckoning', 'no fix since take-off']; }
  else if (S.view === 'eye') { const r = eyeRes(); c = S.att === 'turn' ? ['red', 'Turn', 'the bubble is wrong by the bank angle'] : S.att === 'speed' ? ['red', 'Speed change', 'the bubble moves away'] : EY.done && EY.man ? [Math.abs(EY.done.avg) < 8 ? 'green' : 'amber', 'Your result', f1(Math.abs(EY.done.avg)) + '′ = ' + f1(Math.abs(EY.done.avg)) + ' NM off'] : EY.done ? ['green', 'Average', f1(Math.abs(EY.done.avg)) + '′ = ' + f1(Math.abs(EY.done.avg)) + ' NM off'] : EY.man ? ['blue', 'Your turn', 'drag to keep the star in the ring'] : ['blue', 'Measuring', Math.round(r ? r.t : 0) + ' of 120 s']; }
  else if (S.view === 'globe' && S.show === 'turn') c = ['amber', 'Ground position', Math.round(902.3 * cosD(starOf(S.sel)[1])) + ' kt to the west']; else if (S.trailDir) c = ['blue', S.trailDir === 'N' ? 'Looking north' : 'Looking south', S.trailDir === 'N' ? 'everything turns around Polaris' : 'the stars move to the right, to the west'];
  const key = c ? c.join() : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}
/* ---------- Menü ---------- */
const pick = (id, L, k) => $$(id).forEach(el => { el.innerHTML = L.map(([v, a, b]) => `<button type="button" data-p="${k ? k + ':' : ''}${v}">${a}${b ? `<small>${b}</small>` : ''}</button>`).join(''); el.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => act(b.dataset.p))); });
pick('#placeSeg', Object.keys(PLACES).map(k => [k, PLACES[k][0]]), 'place'); pick('#guideSeg', [['dipper', 'Big Dipper', 'to Polaris and Arcturus'], ['orion', 'Orion', 'to Sirius and Aldebaran'], ['triangle', 'Summer Triangle', 'July, from Zürich'], ['cross', 'Southern Cross', 'from Cape Town']], 'guide'); pick('#showSeg', [['gp', 'Ground position'], ['addr', 'Address: GHA, SHA'], ['zd', 'Distance'], ['circ1', 'One circle'], ['circ3', 'Three circles'], ['sun', 'The Sun']], 'show');
pick('#attSeg', [['level', 'Steady flight', 'autopilot on'], ['speed', 'Speed change', '0.05 g'], ['turn', 'Turn', '20° of bank']], 'att'); pick('#shotSeg', [['auto', 'Navigator measures', 'holds the star'], ['man', 'Measure yourself', 'drag up and down']], 'shot'); pick('#sxSeg', [['Capella', 'Capella'], ['Rigel', 'Rigel'], ['Regulus', 'Regulus'], ['Sirius', 'Sirius']], 'sel');
pick('#stSeg', [['set', 'All around', SETS.set.join(', ')], ['near', 'All in the south', SETS.near.join(', ')], ['flat', 'Two almost opposite', SETS.flat.join(', ')], ['own', 'Half the sky', SETS.own.join(', ')]], 'st'); pick('#nSeg', [['1', '1 star'], ['2', '2 stars'], ['3', '3 stars']], 'n'); pick('#avgSeg', [['true', '2-minute averages'], ['false', 'Quick readings']], 'avg'); pick('#flSeg', [['true', 'With the stars', 'a fix every hour'], ['false', 'Without', 'dead reckoning only']], 'fixes');
const chk = (id, k, f) => { const e = $(id); e.addEventListener('change', () => { S[k] = e.checked; if (f) f(); syncUi(); }); return () => { e.checked = !!S[k]; }; };
const CHK = [chk('#lblBtn', 'labels'), chk('#lineBtn', 'lines'), chk('#bandBtn', 'band', () => { if (S.view !== 'dome') go('dome'); }), chk('#moveBtn', 'move'), chk('#corBtn', 'cor'), chk('#truthBtn', 'truth'), chk('#revBtn', 'rev')];
[['#watchSl', 'watch'], ['#biasSl', 'bias']].forEach(([id, k]) => $(id).addEventListener('input', e => { S[k] = +e.target.value; syncUi(); }));
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', tSl = $('#tSl');
// Zeitleiste: Flugzeit, Messung oder UTC. Am Zeichenblatt, im Cockpit und in der SR-71 gibt es keine
const dayB = () => S.t - mod(S.t - 4, 24);
const TB = () => S.mode === 'flight' ? { max: run().T, v: S.fh, set: v => { S.fh = v; }, out: hmT(S.fh) } : S.view === 'eye' ? { max: SHOT, v: Math.min(SHOT, EY.t), ro: true, set: () => eyeStart(), out: Math.round(Math.min(SHOT, EY.t)) + ' s' } : S.mode === 'sky' ? { max: 24, v: S.t - dayB(), set: v => { S.t = dayB() + Math.min(v, 23.98); }, out: hhmm(S.t) + ' UTC' } : null;
const playing = () => S.view === 'eye' ? EY.run : S.play;
function togglePlay() { const b = TB(); if (!b) return; if (S.view === 'eye') { if (EY.done) eyeStart(); else EY.run = !EY.run; syncUi(); return; } if (!S.play) { S.until = null; if (S.mode === 'flight' && S.fh >= b.max - 0.01) S.fh = 0; if (S.mode === 'sky') S.st0 = S.t; } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { const b = TB(); if (!b) return; if (S.view === 'eye') eyeStart(); else { b.set(0); S.st0 = S.t; S.until = null; S.play = true; } syncUi(); });
tSl.addEventListener('input', () => { const b = TB(); if (!b || b.ro) return; S.play = false; S.until = null; b.set(+tSl.value); if (S.t < S.st0) S.st0 = S.t; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
// Tippen: auf dem Globus einen Ort wählen, am Himmel einen Stern
let down = null; cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
cv.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6 || S.quiz || S.mode !== 'sky') return; const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = 1 - (e.clientY - r.top) / r.height * 2;
  if (sceneOf(S.view) === 'sky') { let b = null, m = 26; Object.keys(NAVST).concat('Polaris').forEach(n => { const p = skyP(n); if (!p) return; p.project(camera); if (p.z > 1) return; const d = Math.hypot((p.x - x) * r.width / 2, (p.y - y) * r.height / 2); if (d < m) { m = d; b = n; } }); if (b) { S.sel = b; S.guide = ''; syncUi(); } return; }
  const rc = new T.Raycaster(); rc.setFromCamera(new T.Vector2(x, y), camera); const o = rc.ray.origin, d = rc.ray.direction, b = o.dot(d), q = b * b - o.lengthSq() + RE * RE; if (q <= 0) return; const p = o.clone().addScaledVector(d, -b - Math.sqrt(q)), ll = llOf([p.x, p.y, p.z]);
  if (S.show === 'gp') { const n = Object.keys(NAVST).map(k => [k, distNM(gpOf(starOf(k), S.t), ll)]).sort((a, c) => a[1] - c[1])[0]; if (n[1] < 420) { S.sel = n[0]; syncUi(); return; } } if (S.show === 'addr' || S.show === 'pole' || S.show === 'gp' || S.show === 'turn') return; S.place = ''; S.ll = ll; syncUi();
});
function panels() {
  const vis1 = n => !$(`[data-panel=${n}]`).hidden;
  if (vis1('sky')) { const L = Object.keys(NAVST).map(n => [n, haOf(n, cur.ll)]).filter(a => a[1].h > 5).sort((a, b) => starOf(a[0])[2] - starOf(b[0])[2]); setOut('#stTbl', '<tr><th>Star</th><th>Altitude</th><th>Azimuth</th></tr>' + L.slice(0, 18).map(([n, a]) => `<tr class="pk${n === S.sel ? ' hi' : ''}" data-s="${n}"><td><button type="button">${n}</button></td><td class="num">${f0(a.h)}°</td><td>${p3(a.z)}</td></tr>`).join('')); }
  if (vis1('sextant')) { const r = eyeRes(), n = refr(clamp(cur.h, 5, 89), 20000); setOut('#sxTbl', [['True altitude', dmT(cur.h)], ['Average of the measurement', r ? dmT(cur.h + r.avg / 60) : '–'], ['Error', r ? `${f1(Math.abs(r.avg))}′ = ${f1(Math.abs(r.avg))} NM` : '–'], ['Refraction at 20 000 ft', '−' + f1(n) + '′'], ['Coriolis at 290 kt, 31° N', f1(coriolis(290, 31)) + ' NM to the right']].map(q => `<tr><td>${q[0]}</td><td>${q[1]}</td></tr>`).join('')); }
  if (vis1('fix')) { const f = fixCalc(); setOut('#fxTbl', '<tr><th>Star</th><th>Altitude</th><th>Azimuth</th><th>Line</th></tr>' + f.n.map((n, i) => `<tr><td><i class="sw" style="--c:${SC3[i]}"></i>${n}</td><td class="num">${dmT(f.st[i].h)}</td><td class="num">${p3(f.st[i].z)}</td><td>${f0(Math.abs(f.L[i].a))} NM ${f.L[i].a < 0 ? 'away' : 'towards'}</td></tr>`).join('')); const bad = f.err > 6, e = $('#fxV'); e.className = 'verdict' + (f.F ? bad ? ' bad' : '' : ' warn'); setOut(e, !f.F ? 'One line only. You are somewhere on it.' : `Fix <b>${f1(f.err)} NM</b> from the true position.${S.n > 2 ? ` Longest side of the hat: ${f1(f.size)} NM.` : ' Two lines always cross in one point, right or wrong.'}${bad && f.size < 14 && S.n > 2 ? ' <b>The small hat hides the error.</b>' : ''}`); }
  if (vis1('flight')) { drawFl(); const r = run(), m = Math.max(...r.R.filter(q => q.h > 1.2).map(q => q.off)); setOut('#flTbl', [['Distance', nmT(distNM(FLT.A.ll, FLT.B.ll))], ['True airspeed', '290 kt'], ['Forecast wind', '250° / 20 kt'], ['Error of the forecast', '15 kt from 345°'], ['Fixes', String(r.F.length)], ['Largest error', nmT(m)], ['Error at the end', nmT(r.end.off)]].map(q => `<tr><td>${q[0]}</td><td>${q[1]}</td></tr>`).join('')); }
}
$('#stTbl').addEventListener('click', e => { const t = e.target.closest('[data-s]'); if (t) { S.guide = ''; S.az = null; if (S.view === 'globe' && !['gp', 'addr', 'zd', 'circ1', 'turn'].includes(S.show)) S.show = 'gp'; act('sel:' + t.dataset.s); } });
function syncUi() {
  updCur(); buildViews(); document.body.classList.toggle('quizopen', S.quiz === 'open'); $$('[data-p]').forEach(b => b.setAttribute('aria-pressed', isActive(b.dataset.p))); const b = TB(); $('#timebar').hidden = !!S.quiz || !b; $('#timebar').classList.toggle('ro', !!(b && b.ro)); if (b) { tSl.max = b.max; tSl.value = b.v; tSl.disabled = !!b.ro; } const pb = $('#playBtn'); pb.innerHTML = playing() ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', playing() ? 'Pause' : 'Play');
  CHK.forEach(f => f()); $('#watchSl').value = S.watch; $('#biasSl').value = S.bias; setOut('#watchOut', S.watch ? Math.abs(S.watch) + ' s ' + (S.watch > 0 ? 'fast' : 'slow') : 'exact'); setOut('#biasOut', S.bias ? Math.abs(S.bias) + '′ too ' + (S.bias > 0 ? 'high' : 'low') : 'exact'); stage.classList.toggle('eyeon', S.view === 'eye'); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
$('#specs').innerHTML = [['1′', '1 NM on the ground'], ['15° per hour', 'the Earth against the Sun'], ['4 s', '1′ of longitude'], ['25° to 75°', 'good altitudes for a star'], ['120°', 'best angle between three stars'], ['2 min', 'one averaged measurement'], ['10 NM', 'a good fix in flight'], ['57', 'navigation stars in the almanac']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');
/* ---------- Grösse und Bildschleife ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = fovNow(); shift(1); camera.updateProjectionMatrix(); RES.value.set(w, h); uiDirty = true; if (cur && (!resize.a || Math.abs(resize.a - camera.aspect) > 0.12)) { resize.a = camera.aspect; go(S.view, true); } }
const near = (u, to, dt, s) => { const d = to - u; return Math.abs(d) < 1e-3 ? to : u + Math.sign(d) * Math.min(Math.abs(d), dt * s); };
let shX = 0; function shift(dt) { const w = stage.clientWidth, h = stage.clientHeight, on = !document.body.classList.contains('ar-fk-nov') && S.quiz !== 'open' && S.view !== 'look'; shX = near(shX, on ? phone() ? 0.05 : 0.06 : 0, dt, 0.5); camera.setViewOffset(w, h, shX * w, -(phone() ? 0.05 : 0.02) * h, w, h); }
window.addEventListener('resize', resize); new MutationObserver(() => { lastPanel = 0; }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
let last = performance.now(), lastUi = 0, hold = false;
function advance(dt) {
  if (S.view === 'eye') { updEye(dt); return; } if (!S.play) return; if (S.mode === 'flight') { const T1 = run().T; S.fh += dt * T1 / 26; if (S.fh >= T1) { S.fh = T1; S.play = false; syncUi(); } return; }
  if (S.mode !== 'sky') return; const dT = dt * (S.view === 'globe' ? 0.6 : 0.55); S.t += dT;
  if (S.view === 'globe' && S.show === 'turn' && !tw) { const q = new T.Quaternion().setFromAxisAngle(Yv, -15.041 * dT * DEG); camera.position.applyQuaternion(q); controls.target.applyQuaternion(q); }   // The star stands still, the Earth turns in the picture
  if (S.until && S.t >= S.until) { S.t = S.until; S.until = null; S.play = false; syncUi(); }
}
function frame(now, dt) {
  advance(dt); updCur(); const sc = sceneOf(S.view); if (sc === 'globe') { updGlobe(); updCut(); } else if (sc === 'sky') updSky(); else if (sc === 'deck') updDeck(now); else if (sc === 'sheet') updSheet(); else if (sc === 'sr') updSr(now);
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, c = camPose(S.view); camera.position.lerpVectors(tw.p0, c.p, e); if (sc === 'globe' && S.view === 'globe') camera.position.setLength(Math.max(lerp(tw.p0.length(), c.p.length(), e), RE + 1)); controls.target.lerpVectors(tw.t0, c.t, e); camera.lookAt(controls.target); if (u >= 1) { tw = null; controls.update(); } } else controls.update();
  shift(dt); const cd = camera.position.distanceTo(controls.target); camera.near = S.view === 'look' ? 0.02 : S.view === 'roof' || S.view === 'sr' ? 0.5 : clamp(cd * 0.02, 0.02, 0.4); camera.updateProjectionMatrix();
  if (now - lastUi > 120 || uiDirty) { lastUi = now; uiDirty = false; const h = hudHtml(); $('#hud').style.display = h ? '' : 'none'; setOut('#hudT', hudTitle()); setOut(hudTab, h); ({ globe: globeLabels, sky: skyLabels, deck: deckLabels, sheet: sheetLabels, sr: () => {}, eye: () => {} })[sc](); const b = TB(); if (b) { setOut('#tOut', b.out); if (document.activeElement !== tSl || playing()) tSl.value = b.v; } }
  updCall(); if (sc === 'eye') drawEye(); else renderer.render(SC[sc], camera); updLabels(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); if (now - lastPanel > 250) { lastPanel = now; panels(); }
}
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }
/* ---------- Los ---------- */
const TABM = { sky: ['sky', 'look'], sextant: ['sext', 'eye'], fix: ['fix', 'sheet'], flight: ['flight', 'route'] };
function onTab(n) {
  if (n === 'practice') { QZ.q ? showQuestion() : newQuestion(); return; } const m = TABM[n], q = S.quiz; S.quiz = null; if (!m) { if (q && LES && LES.current >= 0) openLesson(LES.current); syncUi(); return; }
  if (S.mode !== m[0] || q) { Object.assign(S, BASE, { mode: m[0], view: m[1], cam: null, az: null, trailDir: null, until: null, truth: true, sel: n === 'sextant' ? 'Capella' : 'Sirius', play: n === 'flight' }); setPlace('sea'); S.st0 = S.t; if (n === 'sextant') { EY.man = false; eyeStart(); } updCur(); go(m[1], true); } syncUi();
}
updCur(); fixCalc(); buildLessons(); Rahmen.init({ onTab, onLayout: resize });
if (S.view !== 'look' || LES.current < 0) { Object.assign(S, { view: 'globe', show: 'circ3' }); } syncUi(); resize(); go(S.view, true); syncUi();
setTimeout(() => $('#hint').classList.add('gone'), 8000); requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt) zeichnet ein Bild
window.STAR = { S, act, go, syncUi, camera, get controls() { return controls; }, get cur() { return cur; }, get fix() { return FX; }, EY, LESSONS, SC, renderer, QZ, answer, newQuestion, LB, c130, sr71, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, step: (dt, now) => { const n = now === undefined ? performance.now() : now; if (tw) tw.s = n - 1e5; lastUi = lastPanel = 0; frame(n, dt || 0); } };
