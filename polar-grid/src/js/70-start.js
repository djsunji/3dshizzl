// Start: Kameras, Ansichten, Wertekarte, Bedienung, Bildschleife.
const VIEWS = {
  flight: [['pole', 'Above pole', 'Pole'], ['tilt', 'Side', 'Side'], ['globe', 'Route', 'Route'], ['chase', 'Aircraft', 'Aircraft']],
  probe: [['pole', 'Above pole', 'Pole'], ['tilt', 'Side', 'Side'], ['chase', 'Aircraft', 'Aircraft']],
  gyro: [['map', 'Route', 'Route'], ['pole', 'Above pole', 'Pole'], ['chase', 'Aircraft', 'Aircraft']],
  sun: [['chase', 'Aircraft', 'Aircraft'], ['pole', 'Above pole', 'Pole'], ['tilt', 'Side', 'Side']],
};
const phone = () => matchMedia('(max-width:820px)').matches;
// Bild so schieben, dass die Wertekarte rechts oben nichts Wichtiges verdeckt
const camF = () => Math.max(1, (phone() ? 1.02 : 1.08) / Math.max(0.4, Math.min(1.25, camera.aspect)));
function camPose(id) {
  const f = camF(), s = S.hemi, Y = V(0, 1, 0), top = S.chart ? s * (RE + LIFT) : s * RE;
  if (id === 'chase') { const F = AC.F || frameOf(cur.ll), p = AC.p, rt = V(0, 0, 0).crossVectors(AC.fw, AC.up), k = S.vec ? 2.1 : 1.1, g = Math.max(1, 1.15 / Math.max(0.55, camera.aspect)); void F; return { t: p.clone().addScaledVector(AC.up, S.vec ? -0.17 : 0), p: p.clone().addScaledVector(AC.fw, -0.40 * k * g).addScaledVector(AC.up, (S.vec ? 0.10 : 0.36) * k * g).addScaledVector(rt, (S.vec ? 0.34 : 0.22) * k * g), up: AC.up.clone() }; }
  // Von oben: ein kleiner Versatz nach +x legt Gitter-Nord im Bild nach oben (Nord- und Südpol)
  if (id === 'pole') { const w = S.chart ? 19.5 : 17.5; return { t: V(0, top, 0), p: V(0.02 * w, top + s * w * f, 0), up: Y }; }
  if (id === 'tilt') return { t: V(0, top - (S.chart ? 0 : s * 1.2), 0), p: V(12.5 * f, top + s * (S.chart ? 11 : 9.5) * f, 3.5), up: Y };
  if (id === 'map') { const c = posOf([67.6, -106], 0), n = c.clone().normalize(), tn = AC.F ? frameOf([67.6, -106]).tn : Y; return { t: c, p: c.clone().addScaledVector(n, 4.3 * f).addScaledVector(tn, -1.7 * f), up: Y }; }
  const r = route(), m = r.at(r.D * 0.55), d = V(...vOf(m)); return { t: V(0, s * 0.8, 0), p: d.clone().multiplyScalar(27 * f), up: Y };
}
let lastF = null, chartAt = 0;
function go(id, instant) {
  const v0 = VIEWS[S.mode]; if (!v0.some(v => v[0] === id)) id = v0[0][0]; S.view = id; if (id === 'chase') { S.chart = S.mraw = S.mo = MO.uMo.value = 0; } buildViews(); updCur(); if (id === 'chase' || id === 'map') placePlane(0, 0);
  const c = camPose(id); if (camera.up.distanceTo(c.up) > 1e-3) { camera.up.copy(c.up); makeControls(); }
  controls.minDistance = id === 'chase' ? 0.22 : 1.2; if (instant || id === 'chase' && camera.position.distanceTo(c.p) < 0.01 || matchMedia('(prefers-reduced-motion: reduce)').matches) { cut(); return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), d: 1500 }; lastF = null; uiDirty = true;
}
function cut() { updCur(); placePlane(0, 0); const c = camPose(S.view); if (camera.up.distanceTo(c.up) > 1e-3) { camera.up.copy(c.up); makeControls(); } camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; lastF = null; uiDirty = true; }
// Ansicht nach einem Wechsel von Modus, Strecke oder Halbkugel: über den Pol hinweg wird geschnitten statt geflogen
function go2(view) { const h = hemiOf(), sw = h !== S.hemi; if (sw) setHemi(h); updCur(); go(view, sw); syncUi(); }
function setHemi(h) { S.hemi = h; MO.uS.value = h; earthU.tF.value = fieldMap(h); caps[1].visible = caps[-1].visible = false; }
function buildViews() {
  const seg = $('#camSeg'), k = S.mode; if (seg._k !== k) { seg._k = k; seg.innerHTML = VIEWS[k].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); })); }
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
}

/* ---------- Werte oben rechts, Ansage ---------- */
let uiDirty = true, lastPanel = 0; const hudTab = $('#hudTab'), callEl = $('#call');
const row = (n, a, c, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${c || 'ok'}">${a}</td></tr>`, uT = h => f1(h / 1000) + ' µT';
function hudHtml() {
  const z = zone(cur.f.h), h = row(z === 'out' ? 'H, unusable' : z === 'caution' ? 'H, caution' : 'H', uT(cur.f.h), z === 'out' ? 'bad' : 'ok');
  if (S.mode === 'gyro') return row('Heading error', f1(Math.abs(cur.g.e)) + '°' + (cur.g.e > 0.05 ? ' right' : cur.g.e < -0.05 ? ' left' : ''), Math.abs(cur.g.e) > 5 ? 'bad' : 'ok') + row('Off track', fmt(Math.abs(cur.g.off)) + ' NM', Math.abs(cur.g.off) > 20 ? 'bad' : 'ok') + row('Position', llT(cur.ll), '', 1) + h;
  if (S.mode === 'sun') return row('Time', hS(S.utc) + ' UTC') + row('Sun, grid', S.season === 'summer' ? p3(sunGrid(S.utc)) : 'not visible') + row('Sun height', S.season === 'summer' ? '23° up' : '23° below', '', 1);
  return row('Position', llT(cur.ll), '', 1) + row('Convergence', ew(cur.conv)) + row('Variation', cur.f.h < 600 ? 'any' : ew(cur.var)) + row('Grivation', cur.f.h < 600 ? 'any' : ew(cur.griv), '', 1) + h;
}
const hudTitle = () => S.mode === 'flight' ? ROUTES[S.route].n : S.mode === 'gyro' ? 'Yellowknife to Resolute Bay' : S.mode === 'sun' ? 'At the North Pole' : 'Position ' + llT(cur.ll);
function updCall() {
  let c = null; const h = cur.f.h, chg = Math.abs(cur.ll[0]) > 89.2;
  if (S.mode === 'flight') { if (chg) c = ['green', S.hemi > 0 ? 'North Pole' : 'South Pole', 'TT flips by 180°, GT stays ' + p3(cur.gt)]; else if (h < H_OUT) c = ['red', 'Compass', 'Unusable: H below 2 µT']; else if (h < H_CAU) c = ['amber', 'Compass', 'Caution: H below 6 µT']; else if (S.t >= runT() - 0.05) c = ['green', 'Arrived', ROUTES[S.route].b[0] + ' after ' + hm(TH())]; }
  if (S.mode === 'gyro') { const o = Math.abs(cur.g.off); if (S.t >= runT() - 0.05) c = [o < 15 ? 'green' : 'red', 'After ' + hm(G.T), o < 0.5 ? 'On track' : fmt(o) + ' NM ' + (cur.g.off > 0 ? 'right' : 'left') + ' of track']; else if (o > 10) c = ['amber', 'Gyro', 'Drifting: ' + fmt(o) + ' NM off track']; }
  if (S.mode === 'sun') c = S.season === 'summer' ? ['amber', hS(S.utc) + ' UTC', 'Sun at grid ' + p3(sunGrid(S.utc))] : ['blue', 'Polar night', 'No Sun: use the stars'];
  const key = c ? c.join() : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}

/* ---------- Menü ---------- */
const setOut = (id, h) => { const e = typeof id === 'string' ? $(id) : id; if (e && e._h !== h) { e._h = h; e.innerHTML = h; } };
const pick = (id, L, k) => $$(id).forEach(el => { el.innerHTML = L.map(([v, a, b]) => `<button type="button" data-p="${k}:${v}">${a}${b ? `<small>${b}</small>` : ''}</button>`).join(''); el.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => act(b.dataset.p))); });
pick('#routeSeg', ['AY73', 'QF28'].map(k => [k, ROUTES[k].n, TYPES[ROUTES[k].ac].n + ', ' + ROUTES[k].s]), 'route'); const MAPS = [['zones', 'Compass zones', 'H below 2 and 6 µT'], ['var', 'Isogonals', 'equal variation'], ['griv', 'Isogrivs', 'equal grivation'], ['rules', 'Rules', '78°N, 60°S, 1,000 NM'], ['none', 'Nothing', 'plain map']]; pick('#mapSeg', MAPS, 'map'); pick('#map2Seg', MAPS.filter(m => m[0] !== 'rules'), 'map');
pick('.seasonSeg', [['summer', 'June', 'midnight sun'], ['winter', 'December', 'polar night']], 'season'); pick('#chartSeg', [['0', 'Globe'], ['1', 'Chart']], 'chart'); pick('#hemSeg', [['1', 'North'], ['-1', 'South']], 'hem');
pick('#gmSeg', [['gyro', 'Gyro flight', 'Boeing 737-200'], ['sun', 'Sun at the pole', '24 hours']], 'mode'); pick('#refSeg', [['true', 'True north'], ['grid', 'Grid north']], 'ref'); pick('#fixSeg', [['0', 'Never'], ['60', 'Every 60 min'], ['30', 'Every 30 min'], ['15', 'Every 15 min']], 'fix');
$$('#hemSeg [data-p]').forEach(b => { const n = b.cloneNode(true); b.replaceWith(n); n.addEventListener('click', () => { S.mode = 'probe'; S.lat = Math.abs(S.lat) * +n.dataset.p.slice(4); go2(S.view === 'chase' ? 'chase' : 'pole'); }); });
const slide = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); syncUi(); });
const probe = f => v => { if (S.mode !== 'probe') { S.mode = 'probe'; } f(v); };
slide('#latSl', probe(v => { S.lat = v * (S.lat < 0 ? -1 : 1); })); slide('#lonSl', probe(v => { S.lon = v; })); slide('#ttSl', probe(v => { S.tt = v; })); slide('#datSl', v => { S.lon0 = v; }); slide('#nutSl', v => { S.nut = v; S.nutOn = true; again(); }); slide('#realSl', v => { S.real = v; again(); });
$('#nutBtn').addEventListener('change', e => { S.nutOn = e.target.checked; again(); syncUi(); }); $('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; }); $$('.gridBtn').forEach(b => b.addEventListener('change', e => { S.grid = e.target.checked; syncUi(); }));
$('#vecBtn').addEventListener('change', e => { S.vec = e.target.checked; if (S.vec) go('chase'); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', tSl = $('#tSl');
function togglePlay() { if (!S.play && S.t >= runT() - 0.05) S.t = 0; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.t = 0; S.play = true; if (S.view === 'chase') cut(); syncUi(); });
tSl.addEventListener('input', () => { S.play = false; S.t = +tSl.value; if (S.view === 'chase') cut(); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
// Auf die Karte tippen: im Reiter Grid setzt es den Ort
let down = null; cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
cv.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6 || S.mode !== 'probe' || S.quiz || S.view === 'chase' || $('[data-panel=grid]').hidden) return; const r = cv.getBoundingClientRect(), rc = new T.Raycaster(); rc.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera); let ll = null; const o = rc.ray.origin, d = rc.ray.direction;
  if (S.mo > 0.5) { const t = (S.hemi * (RE + LIFT) - o.y) / d.y, x = o.x + d.x * t, z = o.z + d.z * t, rr = Math.hypot(x, z); ll = [S.hemi * (90 - 2 * Math.atan(rr / 2 / RE) / DEG), Math.atan2(-z, x) / DEG]; }
  else { const b = o.dot(d), q = b * b - o.lengthSq() + RE * RE; if (q > 0) { const p = o.clone().addScaledVector(d, -b - Math.sqrt(q)); ll = llOf([p.x, p.y, p.z]); } }
  if (ll && ll[0] * S.hemi >= 59.5) { S.lat = Math.round(clamp(Math.abs(ll[0]), 60, 89)) * S.hemi; S.lon = Math.round(ll[1] / 5) * 5; syncUi(); }
});
const NS = c => c > 0 ? '+' : '−';
function fxHtml() {
  if (S.mode !== 'probe') return 'Move a slider to place the aircraft.'; const s = S.lat >= 0, c = Math.round(conv([S.lat, S.lon], S.lon0)), v = Math.round(cur.var), g = Math.round(n180(c + v)), gt = n360(S.tt + c), A = Math.abs, d0 = S.lon0 === 0, z = zone(cur.f.h);
  const dl = Math.round(n180(S.lon - S.lon0)), sd = dl === 0 || A(dl) === 180 ? '' : dl > 0 ? ' east' : ' west';
  return `Longitude ${d0 ? '' : 'from the datum '}<b>${A(dl)}°${sd}</b>, ${s ? 'north' : 'south'}: ${s ? 'west plus, east minus' : 'east plus, west minus'}<hr>Convergence <b>${ew(c)}</b><br><span class="g">GT</span> = <span class="t">TT ${p3(S.tt)}</span> ${NS(c)} ${A(c)}° = <b class="g">${p3(gt)}</b><hr>Variation <b>${ew(v)}</b><br>Grivation = ${ew(c)} ${NS(v)} ${A(v)}° = <b>${ew(g)}</b><br><span class="m">MT</span> = <span class="g">GT ${p3(gt)}</span> ${NS(-g)} ${A(g)}° = <b class="m">${p3(gt - g)}</b>${z === 'ok' ? '' : `<br><small>${z === 'out' ? 'Only on paper: the compass is unusable here.' : 'Caution: weak horizontal force here.'}</small>`}`;
}
const MAPT = { zones: 'Red: H below 2,000 nT, compass unusable. Amber: 2,000 to 6,000 nT, caution.', var: 'Isogonals every 10°, thick every 30°. They run into the geographic and the magnetic pole.', griv: 'Isogrivs every 10°, thick every 30°. They meet only at the magnetic pole.', rules: 'Blue: polar area of the FAA. Orange: 1,000 NM around the magnetic pole.', none: '' };
function syncUi() {
  const h = hemiOf(); if (h !== S.hemi) setHemi(h); updCur(); if (S.mode === 'gyro') gyroNow(); buildViews(); updIso(); document.body.classList.toggle('quizopen', !!S.quiz);
  $$('[data-p]').forEach(b => b.setAttribute('aria-pressed', b.dataset.p.startsWith('hem:') ? +b.dataset.p.slice(4) === S.hemi : isActive(b.dataset.p)));
  $('#timebar').hidden = !runT(); tSl.max = runT() || 1; tSl.value = S.t; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#mapTxt', MAPT[S.map]); $$('.gridBtn').forEach(b => { b.checked = S.grid; }); $('#vecBtn').checked = S.vec;
  $('#latSl').value = Math.abs(S.lat); setOut('#latOut', latT(S.lat)); $('#lonSl').value = S.lon; setOut('#lonOut', lonT(S.lon)); $('#ttSl').value = S.tt; setOut('#ttOut', p3(S.tt)); $('#datSl').value = S.lon0; setOut('#datOut', S.lon0 === 0 ? '0°, Greenwich' : lonT(S.lon0)); setOut('#fx', fxHtml());
  $('#gyBox').hidden = S.mode === 'sun'; $('#sunBox').hidden = S.mode !== 'sun'; $('#nutBtn').checked = S.nutOn; $('#nutSl').value = S.nut; setOut('#nutOut', S.nutOn ? S.nut + '°N, ' + f1(earthRate(S.nut)) + '°/h' : 'off'); $('#realSl').value = S.real; setOut('#realOut', S.real ? f1(Math.abs(S.real)) + '°/h to the ' + (S.real > 0 ? 'right' : 'left') : 'none');
  if (G) { const e = G.end, o = Math.abs(e.off), sg = x => (x > 0.05 ? '+' : '') + f1(x) + '°'; $('#gyTbl').innerHTML = [['Earth rate not corrected', sg(G.sumE)], ['Transport wander', sg(G.sumT)], ['Real drift', sg(G.sumR)], ['Headings checked', G.fixes + ' times'], ['Off track at the end', fmt(o) + ' NM', 'sum']].map(r => `<tr${r[2] ? ' class="sum"' : ''}><td>${r[0]}</td><td>${r[1]}</td></tr>`).join(''); const v = $('#gyV'); v.className = 'verdict' + (o > 60 ? ' bad' : o > 15 ? ' warn' : ''); v.innerHTML = o > 60 ? '<b>Lost.</b> Resolute Bay is out of sight and out of reach of its beacon.' : o > 15 ? '<b>Not good enough.</b> The crew must find the airport with another aid.' : '<b>Good.</b> The aircraft arrives close to Resolute Bay.'; }
  if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
$('#specs').innerHTML = [['2,000 nT', 'below: compass unusable'], ['6,000 nT', 'below: caution'], ['GT = TT + W', 'north, Greenwich grid'], ['GT = TT + E', 'south, Greenwich grid'], ['15° × sin φ', 'gyro drift per hour'], ['15° × UTC', 'Sun, grid, at the North Pole'], ['78°N, 60°S', 'polar areas (FAA)'], ['1,000 NM', 'area of magnetic unreliability']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Grösse und Bildschleife ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; shift(1); camera.updateProjectionMatrix(); RES.value.set(w, h); uiDirty = true; if (cur && (!resize.a || Math.abs(resize.a - camera.aspect) > 0.15)) { resize.a = camera.aspect; go(S.view, true); } }
// Bild nach links und unten rücken, solange die Wertekarte offen ist
let shX = 0, shY = 0;
function shift(dt) { const w = stage.clientWidth, h = stage.clientHeight, on = !document.body.classList.contains('ar-fk-nov') && !S.quiz, ph = phone(), x = on ? ph ? S.vec ? 0.24 : 0.14 : w > 760 ? 0.09 : 0.14 : 0, y = on ? ph ? S.view === 'chase' ? 0.12 : 0.03 : w > 760 ? 0 : 0.11 : 0; shX = near(shX, x, dt, 0.5); shY = near(shY, y, dt, 0.4); camera.setViewOffset(w, h, shX * w, -shY * h, w, h); }
window.addEventListener('resize', resize);
new MutationObserver(() => { lastPanel = 0; }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
let last = performance.now(), lastUi = 0, hold = false;
const near = (u, to, dt, s) => { const d = to - u; return Math.abs(d) < 1e-3 ? to : u + Math.sign(d) * Math.min(Math.abs(d), dt * s); };
function frame(now, dt) {
  if (S.play && runT()) { S.t += dt; if (S.t >= runT()) { if (S.mode === 'sun') S.t -= runT(); else { S.t = runT(); S.play = false; syncUi(); } } }
  updCur(); S.mraw = near(S.mraw || 0, S.chart, dt, 0.55); S.mo = smooth(S.mraw, 0, 1); MO.uMo.value = S.mo; caps[S.hemi].visible = S.mo > 0.001; halo.visible = S.mo < 0.6;
  // Sonnenstand: Flug nach Abflugzeit (Helsinki 1545 UTC, Santiago 1600 UTC), sonst Mittag oder die Uhr am Pol
  const utc = S.mode === 'sun' ? S.utc : S.mode === 'flight' ? (S.route === 'AY73' ? 15.75 : 16) + nowH() : S.mode === 'gyro' ? 18 : 15, sm0 = S.hemi < 0 && S.mode !== 'sun' ? S.season !== 'summer' : S.season === 'summer'; sunDir.set(...vOf(subSun(sm0, utc))); sunL.position.copy(sunDir).multiplyScalar(50); sunSp.position.copy(sunDir).multiplyScalar(1200);
  const Uz = [['uGrid', S.grid], ['uZone', S.map === 'zones'], ['uIso', S.map === 'var' || S.map === 'griv'], ['uIsoG', S.map === 'griv']]; for (const [k, on] of Uz) earthU[k].value = k === 'uIsoG' ? (on ? 1 : 0) : near(earthU[k].value, on ? 1 : 0, dt, 2.5); earthU.uLon0.value = S.lon0 * DEG;
  placePlane(S.play || !runT() ? dt : 0, now); updLines(); aurU.uT.value = now / 1000; const night = !sm0; aurU.uA.value = near(aurU.uA.value, night && S.mo < 0.05 ? 1 : 0, dt, 1.2); aurora.children.forEach(m => { m.visible = aurU.uA.value > 0.01 && m.userData.s === S.hemi; });
  // Nachts hilft etwas Licht am Flugzeug
  const lit = smooth(AC.up.dot(sunDir), -0.15, 0.15); sunL.intensity = 1.2 * lit; hemiL.intensity = 0.7 + 0.35 * lit;
  if (S.view === 'chase' && !tw) { const p = AC.p, up = AC.up; if (lastF) { const d = p.clone().sub(lastF.p), q = new T.Quaternion().setFromUnitVectors(lastF.up, up), turn = Math.atan2(V(0, 0, 0).crossVectors(lastF.fw.clone().applyQuaternion(q), AC.fw).dot(up), lastF.fw.clone().applyQuaternion(q).dot(AC.fw)); q.premultiply(new T.Quaternion().setFromAxisAngle(up, turn)); if (d.length() > 1e-7 || Math.abs(turn) > 1e-6) { camera.position.sub(lastF.p).applyQuaternion(q).add(p); controls.target.sub(lastF.p).applyQuaternion(q).add(p); const t0 = controls.target.clone(); camera.up.copy(up); if (lastF.n++ % 20 === 0 && !dragging) { makeControls(); controls.target.copy(t0); controls.minDistance = 0.22; } camera.lookAt(controls.target); } } lastF = { p: p.clone(), up: up.clone(), fw: AC.fw.clone(), n: lastF ? lastF.n : 1 }; }
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, c = camPose(S.view); camera.position.lerpVectors(tw.p0, c.p, e);
    // um die Erde herum, nicht hindurch
    const r = lerp(tw.p0.length(), c.p.length(), e); if (camera.position.length() > 1) camera.position.setLength(Math.max(r, RE + 0.1)); controls.target.lerpVectors(tw.t0, c.t, e); camera.lookAt(controls.target); if (u >= 1) { tw = null; lastF = null; controls.update(); }
  } else controls.update();
  shift(dt); const cd = camera.position.distanceTo(controls.target); camera.near = clamp(cd * 0.02, 0.004, 0.4); camera.updateProjectionMatrix();
  if (now - lastUi > 120 || uiDirty) { lastUi = now; uiDirty = false; setOut('#hudT', hudTitle()); setOut(hudTab, hudHtml()); drawDials(); updLabelText(); setOut('#tOut', S.mode === 'sun' ? hS(S.utc) : runT() ? hS(nowH()) : ''); if (document.activeElement !== tSl) tSl.value = S.t; if (S.mode === 'sun') setOut('#sunFx', `${hS(S.utc)} UTC<br>Sun, grid bearing = 15° × ${f1(S.utc)} = <b>${p3(sunGrid(S.utc))}</b><br>The Sun is over ${lonT(subSun(true, S.utc)[1])}.`); }
  updCall(); renderer.render(scene, camera); updLabels(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone');
  if (now - lastPanel > 250) { lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden; if (vis('compass')) { drawTracks(); drawForce(); } if (vis('gyro') && S.mode === 'gyro') drawGyro(); }
}
let dragging = false; cv.addEventListener('pointerdown', () => { dragging = true; }); window.addEventListener('pointerup', () => { dragging = false; }); window.addEventListener('pointercancel', () => { dragging = false; });
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Los ---------- */
function onTab(n) {
  if (n !== 'practice' && S.quiz) { S.quiz = null; S.norths = 'tgm'; } if (n === 'practice') { QZ.q ? showQuestion() : newQuestion(); return; }
  const m = TABMODE[n]; if (m && S.mode !== m && !(n === 'gyro' && S.mode === 'sun')) { S.mode = m; S.vec = false; S.line = ''; S.norths = 'tgm'; S.ring = 'g'; if (m === 'flight') { S.t = 8; S.play = true; if (S.map === 'none') S.map = 'zones'; S.chart = 0; go2('pole'); } else if (m === 'gyro') { S.t = 0; S.play = true; S.chart = 0; S.map = 'none'; S.grid = false; go2('map'); } else { S.chart = 1; S.grid = true; go2('pole'); } } syncUi();
}
setHemi(1); updCur(); buildLessons(); Rahmen.init({ onTab, onLayout: resize });
Object.assign(S, { mode: 'flight', route: 'AY73', map: 'zones', t: 8, play: true, norths: 'tgm' }); syncUi(); resize(); go('pole', true); syncUi();
setTimeout(() => $('#hint').classList.add('gone'), 8000); requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt) zeichnet ein Bild
window.POLAR = { S, act, go, syncUi, camera, get controls() { return controls; }, get cur() { return cur; }, get G() { return G; }, LESSONS, scene, renderer, QZ, answer, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, step: dt => { const n = performance.now(); if (tw) tw.s = n - 1e5; lastUi = lastPanel = 0; frame(n, dt || 0); } };
