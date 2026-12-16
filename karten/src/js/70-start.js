// Start: Projektion und Strecke wählen, Kameras, Beschriftungen, Anzeigen (oben rechts, Karten im Menü), Bedienung,
// hell/dunkel, Grösse, Bildschleife.

/* ---------- Projektion, Standardparallelen, Strecke ---------- */
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
function setProj(p) { S.proj = p; buildSurface(); computeRays(); rayKey = ''; linesDirty = true; applyTime(); changed(); }
function setStd(a, b) {
  a = clamp(Math.round(a), 5, 80); b = clamp(Math.round(b), 10, 85); if (b < a + 5) { if (a + 5 <= 85) b = a + 5; else a = b - 5; }
  S.s1 = a; S.s2 = b; if (S.proj === 'lamb') setProj('lamb'); else changed();
}
function setRoute(r) { S.route = r; computeRoute(); FLY.u = 0; changed(); }
function setTime(t) { S.t = clamp(t, 0, TL.end); applyTime(); changed(); }

/* ---------- Kameras ---------- */
const VIEWS = [['all', 'Overview', 'All'], ['side', 'From the side', 'Side'], ['pole', 'Over the pole', 'Pole'], ['chart', 'The flat chart', 'Chart']];
function buildViews() {
  const seg = $('#camSeg');
  seg.innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
const phone = () => matchMedia('(max-width:820px)').matches;
// Abstand, damit eine Kugel mit Radius r ganz ins Bild passt
function fitDist(r) { const vh = camera.fov * DEG / 2, hh = Math.atan(Math.tan(vh) * camera.aspect); return r / Math.sin(Math.min(vh, hh)) * (phone() ? 1.08 : 1); }
function wrappedRadius() { return RE * (S.proj === 'merc' ? 2.15 : 1.75); }
function camPose(id) {
  const flat = SF.s > 0.5 && S.surf, cx = (SF.Tgt[0]) * RE, half = SF.bb.w / 2 * RE, hh = SF.bb.h / 2 * RE;
  if (id === 'chart') { const t = V(cx, 0, 0), r = Math.max(half, hh * 1.05) * 1.08; return { t, p: t.clone().add(V(0, 0, fitDist(r))) }; }
  if (id === 'globe') { const t = V(0, RE * 0.1, 0), d = llVec(38, -32); return { t, p: t.clone().add(V(d[0], d[1], d[2]).multiplyScalar(fitDist(RE * 1.2))) }; }
  if (id === 'pole') { const t = V(0, 0, 0); return { t, p: V(0, fitDist(wrappedRadius() * 0.95), 0.01) }; }
  if (id === 'side') { const t = V(0, S.proj === 'merc' ? 0 : RE * 0.5, 0); return { t, p: t.clone().add(V(0, RE * 0.12, fitDist(wrappedRadius()))) }; }
  if (flat) {
    const x0 = -RE * 1.05, x1 = cx + half, t = V((x0 + x1) / 2, 0, 0), r = Math.max((x1 - x0) / 2, hh) * 1.04;
    return { t, p: t.clone().add(V(-0.12, 0.22, 1).normalize().multiplyScalar(fitDist(r))) };
  }
  const t = V(0, S.proj === 'merc' ? 0 : RE * 0.45, 0);
  return { t, p: t.clone().add(V(0.62, 0.42, 1).normalize().multiplyScalar(fitDist(wrappedRadius()))) };
}
let tw = null;
function go(id, instant) {
  if (id === 'chart') S.surf = true;
  if (id === 'chart' && S.t < TL.move) { S.t = TL.end; S.play = false; applyTime(); syncUi(); }
  S.view = id;
  const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
  changed();
}
// Wird die Karte flach und auf den Tisch gelegt, rückt die Übersicht mit
let wasFlat = false;
function followFlat() { const f = SF.s > 0.5 && S.surf; if (f !== wasFlat) { wasFlat = f; if (S.view === 'all' || (f && (S.view === 'side' || S.view === 'pole'))) go('all'); } }

/* ---------- Beschriftungen im Bild ---------- */
const gpos = (lat, lon, h) => { const v = llVec(lat, lon); return V(v[0], v[1], v[2]).multiplyScalar(RE * (h || 1.01)); };
const spos = (lat, lon) => { const xy = SF.P.xy(lat, lon); return surfPosUp(xy[0], xy[1], V(0, 0, 0), 0.1); };
const flatNow = () => SF.s > 0.02 || SF.u1 > 0.02 || !S.surf;
const lblNP = label('North Pole', '', C.grey, () => V(0, RE * 1.02, 0), () => S.proj !== 'polar' || flatNow(), 8);
const lblEq = label('Equator', '', C.grey, () => gpos(0, -40), () => true, 9);
const lblSurf = label('', '', C.light, () => S.proj === 'merc' ? spos(58, 42) : S.proj === 'lamb' ? spos(Math.min(84, S.s2 + 10), 40) : spos(28, 35), () => !flatNow() && surfMatF.uniforms.uRev.value > 20, 4);
const lblS1 = label('', '', C.mag, () => spos(S.s1, 70), () => S.proj === 'lamb' && S.surf && surfMatF.uniforms.uRev.value > 20, 5);
const lblS2 = label('', '', C.mag, () => spos(S.s2, 70), () => S.proj === 'lamb' && S.surf && surfMatF.uniforms.uRev.value > 20, 5);
const lblSrc = label('', '', C.light, () => { const r = RAYS.find(x => x.zrh); return S.proj === 'polar' ? V(0, -RE * 1.04, 0) : r ? r.src : null; }, () => rays.visible, 3);
const lblApex = label('Apex of the cone', 'not the pole', C.grey, () => V(...SF.A).multiplyScalar(RE), () => S.proj === 'lamb' && !flatNow(), 7);
const lblZ = label('Zürich', '', C.ink, () => gpos(...ZRH.ll, 1.012), () => !!ROUTE, 2);
const lblD = label('', '', C.ink, () => ROUTE ? gpos(...ROUTE.d.ll, 1.012) : null, () => !!ROUTE, 2);
const lblGC = label('Great circle', 'shortest way', C.mag, () => ROUTE ? gpos(...ROUTE.gc.pts[Math.round(ROUTE.gc.pts.length * 0.62)], 1.01) : null, () => S.gc && !!ROUTE, 6);
const lblRL = label('Rhumb line', '', C.blue, () => ROUTE ? gpos(...ROUTE.rl.pts[Math.round(ROUTE.rl.pts.length * 0.38)], 1.01) : null, () => S.rl && !!ROUTE, 6);
const lblAC = label('A321neo', '', C.mag, () => AC.position, () => AC.visible, 1, 'ac');
const lblChart = label('', '', C.blue, () => { const b = SF.bb; return surfPosUp(b.xm, b.y1, V(0, 0, 0), 0.1); }, () => SF.s > 0.9 && S.surf, 4);
const lblProbe = label('Scale circle', '', C.violet, () => gpos(S.probe + 5.5, ZRH.ll[1]), () => S.probeOn, 3);
function labelTexts() {
  const n = SF.P.n;
  setLabel(lblSurf, S.proj === 'merc' ? 'Cylinder' : S.proj === 'lamb' ? 'Cone' : 'Plane', S.proj === 'merc' ? 'touches the equator' : S.proj === 'lamb' ? `cuts the globe at ${S.s1}°N and ${S.s2}°N` : 'touches the North Pole');
  setLabel(lblS1, 'Standard parallel', S.s1 + '°N'); setLabel(lblS2, 'Standard parallel', S.s2 + '°N');
  setLabel(lblSrc, S.proj === 'polar' ? 'Light source' : 'Lines start on the axis', S.proj === 'polar' ? 'the South Pole' : 'a different point for each latitude');
  if (ROUTE) { setLabel(lblD, ROUTE.d.n); setLabel(lblRL, 'Rhumb line', 'track ' + deg3(ROUTE.rl.t) + ' all the way'); }
  setLabel(lblAC, 'A321neo', 'track ' + deg3(FLY.trk));
  setLabel(lblChart, PROJ[S.proj].n + ' chart', S.proj === 'merc' ? 'meridians parallel' : S.proj === 'lamb' ? 'meridians meet at the apex, n = ' + f3(n) : 'meridians meet at the pole');
  setLabel(lblProbe, 'Scale circle', latS(S.probe) + ' · × ' + f2(SF.P.k(S.probe)) + ' on the chart');
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab');
function row(n, a, mi) { return `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="ok">${a}</td></tr>`; }
function hudHtml() {
  const P = SF.P, pr = PROJ[S.proj], z = ZRH.ll[0];
  /* nur der Globus (keine Karte im Bild): keine Kartenwerte, sondern die Werte der Route auf der Erde */
  if (!S.surf) {
    let h = '';
    if (ROUTE) h += row('Great circle', fmt(ROUTE.gc.nm) + ' NM') + row('Rhumb line', fmt(ROUTE.rl.nm) + ' NM') + row('Earth convergency', ROUTE.cv.earth.toFixed(1) + '°', 1);
    if (AC.visible) h += row('A321neo track', deg3(FLY.trk) + (S.fly === 'rl' ? ' (constant)' : ''));
    return h || row('Chart', 'none, only the globe');
  }
  const touch = S.proj === 'lamb' ? `${S.s1}°N and ${S.s2}°N` : pr.touch;
  let h = row('Surface', pr.surf) + row(S.proj === 'lamb' ? 'Cuts the globe' : 'Touches the globe', touch) + row('Scale at Zürich (' + Math.round(z) + '°N)', '× ' + f3(P.k(z)));
  if (ROUTE) h += row('Chart convergence', (Math.abs(P.n * ROUTE.cv.dl)).toFixed(1) + '°', 1) + row('Earth convergency', ROUTE.cv.earth.toFixed(1) + '°', 1);
  if (AC.visible) h += row('A321neo track', deg3(FLY.trk) + (S.fly === 'rl' ? ' (constant)' : ''));
  return h;
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null; const t = S.t;
  if (!S.surf) c = null;
  else if (t > TL.light && t < TL.lit && S.rays) c = { k: 'amber', s: 'Light', b: S.proj === 'polar' ? 'Every line starts at the South Pole' : S.proj === 'merc' ? 'The picture starts at the equator' : 'The picture starts at the standard parallels' };
  else if (t > TL.unroll && t < TL.flat && S.proj !== 'polar') c = { k: 'blue', s: 'Unrolling', b: S.proj === 'merc' ? 'A cylinder flattens without stretching' : 'A cone flattens into a sector' };
  else if (t > TL.flat && t < TL.move - 0.3) c = { k: 'green', s: 'Chart', b: 'Onto the chart table' };
  const key = c ? c.k + c.b : '';
  if (callEl._k === key) return; callEl._k = key;
  callEl.className = c ? 'on ' + c.k : ''; callEl.innerHTML = c ? `<small>${c.s}</small><b>${c.b}</b>` : '';
  if (c) $('#hint').classList.add('gone');
}

/* ---------- Menü ---------- */
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }
function propRows() {
  const P = SF.P, L = S.proj === 'lamb';
  const R = ({
    merc: () => [['Conformal (orthomorphic)', 'yes'], ['Meridians', 'parallel straight lines, equally spaced'], ['Parallels', 'straight lines, spacing grows towards the poles'], ['Scale', 'correct at the equator, × sec latitude'], ['Great circle', 'curve convex to the nearer pole'], ['Rhumb line', 'straight line'], ['Chart convergence', '0° (meridians parallel)'], ['Poles', 'cannot be shown']],
    lamb: () => [['Conformal (orthomorphic)', 'yes'], ['Meridians', 'straight lines meeting at the apex'], ['Parallels', 'arcs of concentric circles'], ['Scale', `correct on ${S.s1}°N and ${S.s2}°N, smaller between, larger outside`], ['Constant of the cone n', `${f3(P.n)} = sin ${P.phi0.toFixed(1)}° (parallel of origin)`], ['Great circle', 'nearly straight (concave to the parallel of origin)'], ['Rhumb line', 'curve concave to the pole'], ['Chart convergence', `n × Δλ = ${f3(P.n)} × Δλ`]],
    polar: () => [['Conformal (orthomorphic)', 'yes'], ['Projection', 'perspective from the South Pole'], ['Meridians', 'straight lines from the pole'], ['Parallels', 'concentric circles, spacing grows outwards'], ['Scale', 'correct at the pole, × 2 ÷ (1 + sin latitude)'], ['Great circle', 'nearly straight (exactly through the pole)'], ['Rhumb line', 'curve concave to the pole'], ['Chart convergence', 'Δλ (n = 1)']],
  })[S.proj]();
  $('#propTbl').innerHTML = R.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('');
  $('#stdBox').hidden = !L;
  setOut('#s1Out', S.s1 + '°N'); setOut('#s2Out', S.s2 + '°N');
  if (L) { const sx = sixthRule(S.s1 - (S.s2 - S.s1) / 4, S.s2 + (S.s2 - S.s1) / 4); setOut('#stdCap', `Parallel of origin ${P.phi0.toFixed(1)}°N, n = ${f3(P.n)}. Smallest scale between the standard parallels: × ${f3(P.k(P.phi0))}.`); }
  setOut('#stdKeyT', S.proj === 'merc' ? 'Equator (true scale)' : 'Standard parallels'); $('#stdKeyT').parentElement.hidden = S.proj === 'polar';
}
function routeRows() {
  if (!ROUTE) return;
  const g = ROUTE.gc, r = ROUTE.rl, c = ROUTE.cv, P = SF.P, cc = Math.abs(P.n * c.dl);
  const rows = [['Great circle distance', fmt(g.nm) + ' NM'], ['Rhumb line distance', fmt(r.nm) + ' NM (+' + ((r.nm / g.nm - 1) * 100).toFixed(1) + ' %)'],
    ['Great circle: initial · final track', deg3(g.t0) + ' · ' + deg3(g.t1)], ['Rhumb line track', deg3(r.t)],
    ['Change of longitude Δλ', Math.abs(c.dl).toFixed(1) + '° ' + (c.dl < 0 ? 'W' : 'E')], ['Mean latitude', c.fm.toFixed(1) + '°N'],
    ['Earth convergency Δλ × sin φ<sub>m</sub>', c.earth.toFixed(1) + '°'], ['Conversion angle (½ convergency)', c.ca.toFixed(1) + '°'],
    ['Chart convergence on this chart', cc.toFixed(1) + '°']];
  $('#rtTbl').innerHTML = rows.map(([a, b], i) => `<tr${i === 8 ? ' class="hi"' : ''}><td>${a}</td><td>${b}</td></tr>`).join('');
  const str = S.proj === 'merc' ? 'On Mercator the rhumb line is the straight line; the great circle bends towards the pole.' : S.proj === 'lamb' ? `On Lambert a straight line is very nearly the great circle. Chart convergence ${cc.toFixed(1)}° equals the earth convergency only at the parallel of origin (${P.phi0.toFixed(1)}°N).` : 'On the polar chart a straight line is very nearly the great circle. The meridians meet at the pole at their full difference of longitude.';
  setOut('#rtCap', str + (S.route === 'anc' && S.proj === 'merc' ? ' The great circle to Anchorage goes beyond 80°N and leaves this chart.' : ''));
}
function scaleRows() {
  const f = S.probe, m = makeProj('merc'), l = makeProj('lamb', S.s1, S.s2), p = makeProj('polar');
  const r = (n, P, c) => `<tr${S.proj === P.kind ? ' class="hi"' : ''}><td><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${c};margin-right:6px"></i>${n}</td><td>× ${f3(P.k(f))} <small style="font-weight:500;color:var(--ar-muted)">area × ${(P.k(f) ** 2).toFixed(P.k(f) ** 2 < 10 ? 2 : 0)}</small></td></tr>`;
  $('#scTbl').innerHTML = r('Mercator', m, C.blue) + r(`Lambert ${S.s1}°/${S.s2}°`, l, C.green) + r('Polar stereographic', p, C.violet) +
    `<tr><td>1:1,000,000 where the scale is true becomes here</td><td>1:${fmt(scaleAt(1e6, SF.P.k(f)))}</td></tr><tr><td>10 NM on the ground measures</td><td>${(10 * 1852 / 1e6 * 100 * SF.P.k(f)).toFixed(2)} cm on that chart</td></tr>`;
  setOut('#prOut', latS(f));
  setOut('#scCap', S.proj === 'merc' ? `Mercator: × sec ${f}° = ${f2(m.k(f))}. At 60° everything is twice as long as at the equator, areas four times as large.` : S.proj === 'lamb' ? `Lambert: true on ${S.s1}° and ${S.s2}°, × ${f3(l.k(l.phi0))} at the parallel of origin ${l.phi0.toFixed(1)}°, and growing fast outside the standard parallels.` : `Polar stereographic: true at the pole, × ${f3(p.k(60))} at 60°N, × ${f3(p.k(f))} at ${f}°N, × 2 at the equator.`);
}
function syncUi() {
  $('#lblBtn').checked = S.labels; $('#raysBtn').checked = S.rays; $('#tisBtn').checked = S.tissot;
  $('#gcBtn').checked = S.gc; $('#rlBtn').checked = S.rl; $('#merBtn').checked = S.mer;
  $$('#projSeg [data-p]').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === S.proj));
  $$('#routeSeg [data-r]').forEach(b => b.setAttribute('aria-pressed', b.dataset.r === S.route));
  $$('#flySeg [data-f]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === S.fly));
  $('#s1Sl').value = S.s1; $('#s2Sl').value = S.s2; $('#prSl').value = S.probe;
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  $('#timebar').hidden = !S.surf;
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', (S.surf ? PROJ[S.proj].n : 'Globe') + (ROUTE ? ' · Zürich–' + ROUTE.d.n : ''));
  propRows(); routeRows(); scaleRows(); labelTexts();
  linesDirty = true; uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Earth convergency', 'Δλ × sin φ<sub>m</sub>'], ['Conversion angle', '½ × convergency'], ['Mercator scale', '× sec φ (2 at 60°)'], ['Lambert cone constant', 'n = sin φ<sub>0</sub>'],
    ['Lambert chart convergence', 'n × Δλ'], ['Polar stereographic scale', '× 2 ÷ (1 + sin φ)'], ['Polar chart convergence', 'Δλ'], ['Standard parallels', 'one-sixth rule'],
    ['Zürich–New York', '3,407 NM great circle'], ['Earth radius', '3,440 NM · 6,371 km']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Bedienung ---------- */
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5v14l12-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
const sw = (id, k, fn) => { const e = $(id); e.addEventListener('change', () => { S[k] = e.checked; if (fn) fn(); syncUi(); changed(); }); };
sw('#lblBtn', 'labels'); sw('#raysBtn', 'rays', () => { rayKey = ''; applyTime(); }); sw('#tisBtn', 'tissot'); sw('#gcBtn', 'gc'); sw('#rlBtn', 'rl'); sw('#merBtn', 'mer');
$$('#projSeg [data-p]').forEach(b => b.addEventListener('click', () => { S.surf = true; setProj(b.dataset.p); if (S.t >= TL.end - 0.01) { S.t = 0; S.play = true; } go(S.view === 'chart' ? 'chart' : S.view); syncUi(); }));
$$('#routeSeg [data-r]').forEach(b => b.addEventListener('click', () => { setRoute(b.dataset.r); syncUi(); }));
$$('#flySeg [data-f]').forEach(b => b.addEventListener('click', () => { S.fly = b.dataset.f; FLY.u = 0; syncUi(); changed(); }));
$('#s1Sl').addEventListener('input', e => { if (S.proj !== 'lamb') setProj('lamb'); setStd(+e.target.value, Math.max(S.s2, +e.target.value + 5)); syncUi(); });
$('#s2Sl').addEventListener('input', e => { if (S.proj !== 'lamb') setProj('lamb'); setStd(Math.min(S.s1, +e.target.value - 5), +e.target.value); syncUi(); });
$('#prSl').addEventListener('input', e => { S.probe = +e.target.value; S.probeOn = true; syncUi(); changed(); });
function togglePlay() { if (!S.play && S.t >= TL.end - 0.01) S.t = 0; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
const tSl = $('#tSl');
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
  if (e.key === ' ' && document.activeElement.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); return; }
  const p = { 1: 'merc', 2: 'lamb', 3: 'polar' }[e.key];
  if (p) { const b = $(`#projSeg [data-p="${p}"]`); if (b) b.click(); }
});
const phaseName = t => t < TL.light ? 'Globe' : t < TL.lit ? 'Light' : t < TL.unroll ? 'Lit' : S.proj === 'polar' ? (t < TL.move ? 'Lifting' : 'Flat') : t < TL.flat ? 'Unrolling' : t < TL.move ? 'Moving' : 'Flat';

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; });
  dirty = true; uiDirty = true;
}
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function drawPanels(now) {
  if (now - lastPanel < 350) return; lastPanel = now;
  const vis = n => !$(`[data-panel=${n}]`).hidden;
  if (vis('chart')) drawChart($('#chCv'), 'full');
  if (vis('route')) drawChart($('#rtCv'), 'route');
  if (vis('scale')) drawScale($('#scCv'));
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
function tick(now) {
  requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now; TICK.dt = reduced ? 0 : dt;
  if (S.play) { S.t = Math.min(TL.end, S.t + dt); if (S.t >= TL.end) { S.play = false; syncUi(); } uiDirty = true; }
  applyTime(); followFlat();
  placeAircraft(reduced ? 0 : dt); placeEnds();
  dirty = true;
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e);
    if (u >= 1) tw = null; camera.lookAt(controls.target);
  } else controls.update();
  if (now - lastUi > 200 || uiDirty) {
    lastUi = now; uiDirty = false;
    const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; }
    setOut('#hudCap', S.proj === 'polar' ? 'A true perspective: light from the South Pole.' : 'Calculated, not a perspective from one point.');
    setOut('#tOut', phaseName(S.t));
    if (document.activeElement !== tSl) tSl.value = S.t;
    labelTexts();
  }
  drawPanels(now);
  if (dirty) { renderer.render(scene, camera); updLabels(); dirty = false; }
  updCall();
}

/* ---------- Los ---------- */
buildViews(); buildLessons(); buildInfo(); applyTheme();
computeRoute(); setProj(S.proj);
Rahmen.init({ onTab: n => { if (n === 'chart' || n === 'scale') S.surf = true; if (n === 'scale') S.probeOn = true; else if (n !== 'lessons') S.probeOn = false; syncUi(); changed(); }, onLayout: resize });
hoverInit('#chCv', 'full'); hoverInit('#rtCv', 'route');
resize(); go('all', true); syncUi();
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
