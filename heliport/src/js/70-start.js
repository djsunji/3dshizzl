// Start: Zeit, Kameras (passen den Ausschnitt an die freie Fläche an), Werte oben rechts, Menüs «Design» und «Obstacles», Bildschleife.

/* ---------- Ablauf ---------- */
function startAt(t) { curFlight(); S.t = clamp(t, 0, FL.end); S.hold = 0; Object.assign(S.st, stateAt(FL, S.t)); }
function advance(dt) { if (S.kind === 'pad' || S.kind === 'stand' || S.kind === 'none') { S.t = 0; Object.assign(S.st, stateAt(FL, 1)); return; } if (S.t >= FL.end - 0.01) { S.hold = (S.hold || 0) + dt; if (S.hold > 3) startAt(0); return; } S.t = Math.min(FL.end, S.t + dt * S.rate); Object.assign(S.st, stateAt(FL, S.t)); }

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['side', 'Side', 'Side'], ['top', 'Top', 'Top'], ['near', 'Pad', 'Pad'], ['pilot', 'Pilot', 'Pilot']];
$('#camSeg').innerHTML = VIEWS.map(([q, w, s]) => `<button type="button" data-v="${q}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { if (b.dataset.v === 'pilot' && S.kind === 'none') { S.kind = 'app'; startAt(0); } go(b.dataset.v); syncUi(); }));
const phone = () => matchMedia('(max-width:820px)').matches, inCab = q => q === 'pilot';
const kreisP = (x, z, r, y) => [0, 1, 2, 3, 4, 5, 6, 7].map(i => V(x + Math.cos(i * PI / 4) * r, y || 0, z + Math.sin(i * PI / 4) * r));
// Was im Bild sein muss, je Thema (foc) und Ansicht
function mustSee(id) {
  curFlight(); const d = DI, o = sfOpt(), [px, pz] = padXZ(), f = S.foc, eck = (k, u) => [-1, 1].map(q => { const p = surfPt(d, k, o, CAT[S.cat].L * u, q); return V(...p); }), air = ['app', 'dep'].includes(S.kind) ? [V(FL.x[0], FL.h[0], FL.z[0]), V(FL.x[FL.n - 1], FL.h[FL.n - 1], FL.z[FL.n - 1])] : [];
  if (id === 'near') return f === 'sock' ? [...kreisP(SACK[S.site].position.x, SACK[S.site].position.z, 4, isRoof() ? 2 : 5), ...kreisP(SACK[S.site].position.x, SACK[S.site].position.z, 4, isRoof() ? -4 : 0)] : kreisP(px, pz, d.tlof / 2 + 1.2);
  if (f === 'heli') return kreisP(0, 0, d.D / 2 + 1.5, 1); if (f === 'pad') return kreisP(px, pz, Math.max(d.tlof / 2, d.circle / 2) + 2.2);
  if (f === 'site') return isRoof() ? [...kreisP(-10, 0, 34), V(-20, -28, 0)] : [V(-66, 0, 108), V(66, 0, 108), V(-60, 0, -20), V(60, 0, -20)];
  if (f === 'areas') { const e = has('side') ? 11 : 2; return d.lang ? [V(d.x0 - 3, 0, d.hw), V(d.x0 - 3, 0, -d.hw), V(d.x1 + 3, 0, d.hw), V(d.x1 + 3, 0, -d.hw)] : [...kreisP(0, 0, d.hw + e), ...(has('side') ? [V(0, 10, d.hw + 10), V(0, 10, -d.hw - 10)] : []), ...(S.lay === 'aim' ? kreisP(...STANDS[0], d.stand / 2) : [])]; }
  if (f === 'taxi') return [...kreisP(0, 0, d.hw), ...kreisP(...STANDS[0], d.stand / 2 + d.prot), V(-20, 0, 70)]; if (f === 'rwy') return [...kreisP(0, 0, d.hw), V(-90, 0, BODU.uRwy.value - 15), V(110, 0, BODU.uRwy.value - 15), V(0, 0, 30)];
  if (f === 'surf') return [...(has('app') ? eck('app', 1) : []), ...(has('dep') ? eck('dep', 1) : []), V(0, 0, 0)]; if (f === 'curve') return [...eck('app', 0.75), ...eck('app', 0.35), V(-1000, 0, 60), V(60, 0, 0)];
  if (f === 'trans') return [V(d.x1, 45, d.hw + 90), V(d.x1, 45, -d.hw - 90), V(-380, 45, 60), V(-380, 45, -60)]; if (f === 'ob') { const q = S.x < 0 ? 'app' : 'dep', L = Math.min(CAT[S.cat].L, Math.max(260, Math.abs(S.x) * 1.25)) / CAT[S.cat].L; return [V(-30 * Math.sign(S.x || 1), 0, 0), V(S.x, Math.max(0, S.h), S.z), V(S.x, Math.max(-32, groundY()), S.z), ...eck(q, L)]; }
  if (f === 'lights' && S.lit === 'beacon' && id === 'over') return [...kreisP(0, 0, d.hw), BPOS.clone().add(V(14, 6, 0)), BPOS.clone().add(V(-14, 0, 0))]; if (f === 'lights') return id === 'side' || id === 'over' || id === 'top' ? [V(-d.fato / 2 - 215, 0, 0), V(-d.fato / 2 - 90, 0, 12), V(-d.fato / 2 - 90, 0, -12), V(d.hw, 0, d.hw), V(d.hw, 0, -d.hw)] : [V(0, 0, 0)]; if (f === 'hapi') return [HPOS.clone(), V(-560, 0, HPOS.z), V(-560, 560 * Math.tan((gpSet() + 2.2) * DEG), HPOS.z)];
  if (f === 'town') return [V(-40, 0, 0), V(940, 34, 0), V(940, -32, 0), ...eck('dep', Math.min(1, 960 / CAT[S.cat].L))]; if (f === 'roof') return id === 'side' ? [V(-60, -10, 0), V(24, -14, 0), V(0, 8, 0)] : [...kreisP(0, 0, Math.max(d.hw, 15)), V(-33, 0, 0), V(0, 6, 0)];
  return kreisP(0, 0, 20);
}
const DIR = { over: () => S.foc === 'surf' || S.foc === 'town' ? V(-0.35, 0.42, 0.95) : S.foc === 'curve' ? V(0.32, 0.6, 0.75) : S.foc === 'trans' ? V(0.55, 0.5, 0.75) : S.foc === 'site' ? (isRoof() ? V(0.62, 0.5, 0.75) : V(-0.45, 0.55, -0.85)) : S.foc === 'taxi' ? V(-0.6, 0.62, 0.42) : S.foc === 'rwy' ? V(0.62, 0.62, 0.72) : S.foc === 'lights' ? (S.lit === 'beacon' ? V(-0.75, 0.3, -0.62) : V(-0.75, 0.3, 0.5)) : S.foc === 'ob' ? V(-0.55, 0.45, 0.85) : S.foc === 'hapi' ? V(-0.6, 0.35, 0.8) : isRoof() ? V(-0.5, 0.6, 0.78) : V(-0.62, 0.55, 0.66), side: () => V(0, S.foc === 'surf' || S.foc === 'hapi' ? 0.03 : isRoof() && S.foc !== 'town' ? 0.14 : 0.1, 1), top: () => V(-0.0001, 1, 0), near: () => S.foc === 'sock' ? SACK[S.site].position.clone().setY(0).normalize().applyAxisAngle(V(0, 1, 0), 0.32).add(V(0, 0.16, 0)) : V(-0.72, 0.74, 0.28) };
const fitCam = new T.PerspectiveCamera(), FOV = 38;
const TOPUP = () => ['pad', 'heli'].includes(S.foc) || S.quiz && S.foc === 'pad' ? V(1, 0, 0) : V(0, 0, -1);
// Verschiebt und vergrössert den Ausschnitt, bis alles in der freien Fläche neben Karten und Ansichtsleiste liegt
const folgt = id => id === 'side' && S.foc === 'hapi' && S.kind === 'app';   // die Seitenansicht begleitet den Hubschrauber durch die Sektoren
function camPose(id) {
  if (inCab(id)) { const H = makeHeli(S.heli); H.g.updateWorldMatrix(true, true); const e = EYE[S.heli], dn = S.kind === 'app' ? clamp((S.gp || GP[S.cat]) + (S.st.r < 60 ? (60 - S.st.r) / 60 * 16 : 0) + 3, 4, 25) : 8; return { p: H.M.ROOT.localToWorld(V(...e)), t: H.M.ROOT.localToWorld(V(e[0] + 20, e[1] - 20 * Math.tan(dn * DEG), e[2])), up: V(0, 1, 0) }; }
  if (folgt(id)) { const h = S.st, r = phone() ? 135 : 105; return { t: V(h.x + r * 0.08, h.h + 1, h.z), p: V(h.x + r * 0.08, h.h + 6, h.z + r), up: V(0, 1, 0) }; }
  const P = mustSee(id), w = Math.max(200, stage.clientWidth), h = Math.max(160, stage.clientHeight), ph = phone(), hud = $('#hud'), hs = hud && getComputedStyle(hud).display !== 'none' && !hud.classList.contains('empty'), up = id === 'top' ? TOPUP() : V(0, 1, 0);
  let le = ph ? 18 : 48, ri = w - (ph ? 18 : 48), to = ph ? 48 : 62, bo = h - (ph ? 62 : 84); if (hs && !ph && w > 720) ri -= hud.offsetWidth * 0.8; if (hs && ph && id !== 'side') to = Math.min(h * 0.4, hud.offsetTop + hud.offsetHeight - 16);
  const c = V(0, 0, 0); P.forEach(p => c.add(p)); c.multiplyScalar(1 / P.length); const dir = DIR[id]().normalize(); let D = 10; P.forEach(p => { D = Math.max(D, p.distanceTo(c)); }); D *= 3; const pose = { t: c.clone(), p: c.clone().addScaledVector(dir, D), up };
  fitCam.fov = FOV; fitCam.aspect = w / h; fitCam.near = 0.1; fitCam.far = 60000; fitCam.updateProjectionMatrix();
  for (let k = 0; k < 9; k++) {
    fitCam.position.copy(pose.p); fitCam.up.copy(up); fitCam.lookAt(pose.t); fitCam.updateMatrixWorld(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, weg = false;
    for (const q of P) { const r = q.clone().project(fitCam); if (r.z > 1) { weg = true; continue; } const x = (r.x + 1) / 2 * w, y = (1 - r.y) / 2 * h; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const d = pose.p.distanceTo(pose.t), s = weg ? 1.7 : clamp(Math.max((x1 - x0) / (ri - le), (y1 - y0) / (bo - to)), 0.4, 1.8), z = d * 2 * Math.tan(FOV * DEG / 2) / h, e = fitCam.matrixWorld.elements, off = weg ? V(0, 0, 0) : V(e[0], e[1], e[2]).multiplyScalar(((x0 + x1) / 2 - (le + ri) / 2) * z).addScaledVector(V(e[4], e[5], e[6]), -((y0 + y1) / 2 - (to + bo) / 2) * z);
    pose.t.add(off); pose.p.copy(pose.t).addScaledVector(dir, Math.max(8, d * s));
  }
  return pose;
}
let tw = null;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function setCam(c) { camera.up.copy(c.up); camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); }
function go(id, instant) {
  S.view = id; moved = false; controls.enabled = !inCab(id); curFlight(); mkSync(); if (!LPT || true) liSync(); flSync(); placeHeli(0); const c = camPose(id), f = inCab(id) ? 66 : FOV; CUT.value = BODU.uSchnitt.value = 1e9; if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); resizePx(); }
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id);
  if (instant || inCab(id) || matchMedia('(prefers-reduced-motion: reduce)').matches) { setCam(c); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), u0: camera.up.clone(), c, s: performance.now(), d: 1000 }; dirty = true;
}

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls) => `<tr><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
function hudHtml() {
  const d = DI, h = S.st, R = []; if (obKind()) { const u = urteil(), r = checkObst(d, sfOpt(), S.x, S.z, S.h); R.push(row(OBN[obKind()], mtr(S.h)), row('Allowed', r.zone && r.zone !== 'sa' ? m1(r.free) : r.zone === 'sa' ? '0 m' : 'no limit'), row('Result', u[0] === 'red' ? 'too high' : 'clear', u[0] === 'red' ? 'bad' : 'ok')); }
  else if (S.foc === 'hapi' || (S.night && S.kind === 'app')) { R.push(row('HAPI', hapiNow()[1], hapiNow()[0].includes('r') ? 'bad' : 'ok'), row('Distance', mtr(Math.hypot(h.x, h.z))), row('Height', fmt(h.h / FTM) + ' ft'), row('Speed', fmt(h.v / KTM) + ' kt')); }
  else if (['surf', 'curve', 'trans', 'town'].includes(S.foc)) { const g = CAT[S.cat]; R.push(row('Category', S.cat), row('Slope', g.s.map(q => q[1] * 100 + '%').join(', ')), row('Length', mtr(g.L)), row('Outer width', mtr(surfW(d, S.night, 1e5))), row('Angle', S.gap + '°', S.gap < 135 ? 'bad' : 'ok')); }
  else if (S.foc === 'taxi') R.push(row('Air taxi-route', m1(d.air)), row('Ground taxi-route', m1(d.ground)), row('Stand', m1(d.stand)), row('Protection', m1(d.prot)));
  else R.push(row('D', d.D.toFixed(2) + ' m'), row('FATO', d.lang ? m1(d.len) + ' × ' + m1(d.fato) : m1(d.fato)), row('Safety area', m1(d.sa)), row('TLOF', m1(d.tlof)), row('Yellow circle', m1(d.circle)));
  return '<table>' + R.join('') + '</table>';
}
const hudB = $('#hudB'); function setOut(id, q) { const e = $(id); if (e && e.innerHTML !== q) e.innerHTML = q; }

/* ---------- Menüs «Design» und «Obstacles» ---------- */
const frei = () => { S.fault = null; S.lit = ''; };
$('#heliPick').innerHTML = Object.entries(HELI).map(([k, h]) => `<button type="button" data-h="${k}">${h.n}<small>D ${h.D.toFixed(2)} m · ${fmt(h.m * 1000)} kg</small></button>`).join('');
$$('#heliPick [data-h]').forEach(b => b.addEventListener('click', () => { S.heli = b.dataset.h; go(S.view); syncUi(); }));
const segB = (id, f, cam) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; frei(); f(b.dataset.x); curFlight(); go(S.view); syncUi(); });
segB('#siteSeg', x => { S.site = x; if (x === 'deck') { S.lay = 'in'; S.rwy = false; } startAt(0); }); segB('#clsSeg', x => { S.cls = +x; if (S.cls === 1) { S.gap = 180; S.lay = 'in'; } }); segB('#laySeg', x => { S.lay = x; if (x === 'aim') S.cls = 2; }); segB('#dnSeg', x => { S.night = x === '1'; setOv('lights', S.night); });
segB('#kindSeg', x => { S.kind = x; if (x === 'taxi') { S.lay = 'aim'; S.site = 'field'; S.cls = 2; } if (['app', 'dep'].includes(x)) { S.from = 500; setOv('path', true); } startAt(0); S.play = true; });
const SW = [['fato', 'FATO', '1.5 D or rejected take-off distance'], ['sa', 'Safety area', '0.25 D, at least 3 m'], ['tlof', 'TLOF', '0.83 D, on a roof 1 D'], ['side', 'Side slope', '45° over 10 m'], ['stand', 'Stands', '1.2 D and protection area'], ['taxi', 'Air taxi-route', '2 × overall width'], ['app', 'Approach surface', ''], ['dep', 'Take-off climb surface', ''], ['trans', 'Transitional surface', 'only with PinS']];
$('#swBox').innerHTML = SW.map(([k, n, s]) => `<label class="opt"><span><b><i class="dot" style="--c:${K[k]}"></i>${n}</b>${s ? `<small>${s}</small>` : ''}</span><input type="checkbox" class="ar-sw" data-sw="${k}"></label>`).join('');
const focOf = () => { const f = has('app') || has('dep') || has('trans') ? has('app') || has('dep') ? 'surf' : 'trans' : has('taxi') || has('stand') ? 'taxi' : 'areas'; return f === 'taxi' && isRoof() ? 'areas' : f; };
$$('[data-sw]').forEach(e => e.addEventListener('change', () => { setOv(e.dataset.sw, e.checked); const f = focOf(); if (f !== S.foc) { S.foc = f; go(S.view === 'pilot' ? 'over' : S.view); } syncUi(); }));
segB('#obSeg', x => { S.ob = x; }); segB('#dirSeg', x => { S.x = (x === 'app' ? -1 : 1) * Math.abs(S.x); setOv(x, true); setOv(x === 'app' ? 'dep' : 'app', false); }); segB('#catSeg', x => { S.cat = x; startAt(0); });
segB('#obSite', x => { S.site = x; if (x === 'deck' && S.ob === 'tree') S.ob = 'crane'; startAt(0); });
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); if (!tw) go(S.view, true); syncUi(); });
sl('#oxSl', q => { const s = S.x < 0 ? -1 : 1; S.x = s * (q + (s < 0 ? -DI.x0 : DI.x1)); }); sl('#ozSl', q => { S.z = q; }); sl('#ohSl', q => { S.h = q; });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; syncUi(); } $('#playBtn').addEventListener('click', togglePlay);
const RATES = [0.5, 1, 2, 4]; $('#rateBtn').addEventListener('click', () => { S.rate = RATES[(RATES.indexOf(S.rate) + 1) % RATES.length]; syncUi(); });
$('#tSl').addEventListener('input', e => { S.play = false; startAt(+e.target.value); syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && !['range', 'checkbox'].includes(e.target.type)) return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`;
function syncUi() {
  curFlight(); S.hw = S.wind; mkSync(); liSync(); flSync(); oblSync(); const press = (sel, q) => $$(sel + ' button').forEach(b => b.setAttribute('aria-pressed', b.dataset.x === String(q))), d = DI, w = SITES[S.site];
  $$('#heliPick [data-h]').forEach(b => b.setAttribute('aria-pressed', b.dataset.h === S.heli)); press('#siteSeg', S.site); press('#obSite', S.site); press('#clsSeg', S.cls === 1 ? 1 : 2); press('#laySeg', S.lay); press('#dnSeg', S.night ? 1 : 0); press('#kindSeg', S.kind); press('#obSeg', S.ob); press('#dirSeg', S.x < 0 ? 'app' : 'dep'); press('#catSeg', S.cat); $$('#clsSeg button,#laySeg button').forEach(b => { b.disabled = isRoof(); }); $('#kindSeg [data-x=taxi]').disabled = isRoof();
  $$('[data-sw]').forEach(e => { e.checked = has(e.dataset.sw); e.disabled = isRoof() && ['stand', 'taxi'].includes(e.dataset.sw); }); $('#obSeg [data-x=tree]').disabled = isRoof();
  setOut('#dTbl', tr('FATO', d.lang ? m1(d.len) + ' × ' + m1(d.fato) : m1(d.fato) + ' = 1.5 D') + tr('Safety area', m1(d.sa) + (d.saMin ? ' (minimum)' : ' = 0.25 D')) + tr('TLOF', m1(d.tlof) + (isRoof() ? ' = 1 D' : ' = 0.83 D')) + tr('Yellow circle, inside', m1(d.circle) + ' = 0.5 D') + tr('Stand', m1(d.stand) + ' = 1.2 D') + tr('Taxi-route, air / ground', m1(d.air) + ' / ' + m1(d.ground)) + tr('Marking', d.mass + 't · D ' + d.dval) + (isRoof() ? tr('Deck 27 × 27 m', 2 * d.hw > 27.1 ? 'FATO or safety area beyond the edge' : 'holds FATO and safety area') : ''));
  setLabel(LFA, 'FATO', d.lang ? 'rejected take-off distance' : '1.5 D'); const s = Math.max(0, Math.abs(S.x) - (S.x < 0 ? -d.x0 : d.x1)), mx = proMax(); $('#oxSl').max = mx; $('#oxSl').value = s; setOut('#oxOut', mtr(s)); $('#ozSl').value = S.z; setOut('#ozOut', S.z ? mtr(Math.abs(S.z)) + (S.z > 0 ? ' right' : ' left') : 'on the centre line'); $('#ohSl').value = S.h; setOut('#ohOut', mtr(S.h) + ' above the FATO');
  if (S.ob) { const u = urteil(), e = $('#obRes'); e.className = 'verdict ' + u[0]; setOut('#obRes', u[1]); }
  const fl = ['app', 'dep', 'taxi'].includes(S.kind); $('#timebar').style.display = fl ? '' : 'none'; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate); $('#tSl').max = FL.end.toFixed(1); setOut('#hudT', HELI[S.heli].n + ' · ' + w.n);
  if (nightNow !== S.night) { nightNow = S.night; applyTheme(); } if (LES) LES.refresh(); drawCharts(true); dirty = true; lastUi = 0;
}
let nightNow = false;
function buildInfo() { $('#specs').innerHTML = [['FATO, class 2 and 3', '1.5 D'], ['Safety area', '0.25 D, ≥ 3 m'], ['TLOF, ground · roof', '0.83 D · 1 D'], ['Touchdown circle, inside', '0.5 D'], ['Stand · protection', '1.2 D · 0.4 D'], ['Taxi-route, ground · air', '1.5 · 2 × width'], ['Side slope', '45° over 10 m'], ['Surfaces A · C', '4.5% · 12.5%'], ['Divergence, day · night', '10% · 15%'], ['HAPI on slope', '45′ green']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse und Schleife ---------- */
function resizePx() { PX.k = 2 * Math.tan(camera.fov * DEG / 2) / Math.max(1, stage.clientHeight); BODU.uPx.value = PX.k / Math.min(2, renderer.getPixelRatio()); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
let rz = 0;
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); resizePx(); dirty = true; drawCharts(true); clearTimeout(rz); rz = setTimeout(() => { if (!moved) go(S.view, true); }, 60); }
window.addEventListener('resize', resize);
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
let last = performance.now(), lastUi = 0, moved = false;
function render(now, dt) {
  if (ORT[S.site].visible !== true || BODU.uSite.value !== siteIx()) ortSync();
  oblSync(); obStep(); hfSync(); wegSync(); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); placeHeli(dt || 0);
  if (tw) { const c = folgt(S.view) ? camPose(S.view) : tw.c, u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.up.lerpVectors(tw.u0, c.up, e).normalize(); camera.position.lerpVectors(tw.p0, c.p, e); controls.target.lerpVectors(tw.t0, c.t, e); camera.lookAt(controls.target); if (u >= 1) { setCam(c); tw = null; moved = false; } }
  else if (inCab(S.view) || (folgt(S.view) && !moved)) setCam(camPose(S.view)); else if (S.view !== 'top') controls.update();
  const cp = camera.position, gy = groundY() + 1.2 + Math.max(0, hAt(cp.x, cp.z)); if (!inCab(S.view) && cp.y < gy) { cp.y = gy; camera.lookAt(controls.target); }
  const tl = LIG[S.site]; tl.visible = true; // Lampen
  const H = HELIS[S.heli], dH = cp.distanceTo(H.g.position); H.g.scale.setScalar(inCab(S.view) || !['app', 'dep'].includes(S.kind) ? 1 : clamp(dH * PX.k * (phone() ? 26 : 36) / 13.6, 1, 14));   // aus der Ferne grösser gezeichnet
  const D = cp.distanceTo(controls.target), nr = inCab(S.view) ? 0.12 : clamp(D * 0.04, 0.3, 30); if (Math.abs(nr - camera.near) > camera.near * 0.15) { camera.near = nr; camera.updateProjectionMatrix(); }
  sunAt(inCab(S.view) ? heliP() : V(controls.target.x, 0, controls.target.z), inCab(S.view) ? 130 : clamp(D * 0.6, 40, 900)); liStep(now / 1000); sky.position.copy(cp); windStep(now / 1000); CU.step(); if (S.play && dt) VERKEHR.forEach(f => f(dt));
  renderer.render(scene, camera); updLabels();
}
function tick(now) { if (!window.HELIPORT_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) advance(dt); render(now, S.play ? dt : 0); ui(now); }
let hudWar = 0;   // geht die Wertekarte auf oder zu, passt sich der Ausschnitt an
function ui(now) { if (now - lastUi < 110) return; lastUi = now; const ho = $('#hud').offsetHeight > 0 ? 1 : 0; if (ho !== hudWar) { hudWar = ho; if (!moved && !inCab(S.view)) go(S.view); } const hh = hudHtml(); if (hudB._h !== hh) { hudB._h = hh; hudB.innerHTML = hh; } const ts = $('#tSl'); if (document.activeElement !== ts || S.play) ts.value = S.t; if (LES && LES.current >= 0) lesAfter(); drawCharts(); }

/* ---------- Los ---------- */
controls.addEventListener('start', () => { moved = true; if (tw) { tw = null; } if (S.view === 'top') { camera.up.set(0, 1, 0); S.view = 'over'; $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', false)); controls.target.y = 0; } });
curFlight(); ortSync(); mkSync(); liSync(); buildLessons(); buildInfo(); buildPractice(); applyTheme();
let tabNow = 'lessons';
Rahmen.init({ onTab: n => {
  const alt = tabNow; tabNow = n; if (n === 'practice') { if (!S.quiz) newQuestion(); } else { const q = !!S.quiz; if (q) quizOff();
    if (n === 'design' && (q || alt !== n)) setTo({ foc: 'areas', ov: 'fato sa tlof', kind: 'pad' }); else if (n === 'obst' && (q || alt !== n)) setTo({ foc: 'ob', ov: 'dep', ob: 'crane', x: 420, z: 0, h: 60, view: 'side', kind: 'pad' }); else if (n === 'lessons' && alt !== n) { if (LES.current >= 0) setTo(curSet); else setTo({ foc: 'site', ov: 'stand' }); } } dirty = true; }, onLayout: resize });
if (LES.current < 0) setTo({ foc: 'site', ov: 'stand' });
syncUi(); resize(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
