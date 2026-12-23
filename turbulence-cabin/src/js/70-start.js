// Start: Szene wählen, Zeit, Kameras, Beschriftungen, Anzeigen, Reiter mit Reglern und Grafik, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0, shadowT = 0;
function changed() { uiDirty = true; lastPanel = 0; }
function setMode(m, t, view, play) {
  S.mode = m; S.t = t || 0; recompute(); buildViews(); S.play = !!play && m !== 'num'; const L = VIEWS[m].map(v => v[0]); go(L.includes(view) || EXTRA[view] ? view : L[0]); runAll(); shadowT = 0; changed(); syncUi();
}
function restart(t) { if (!inR()) { const v = S.view; S.mode = 'ride'; buildViews(); go(RV[v] ? v : 'rear'); } recompute(); S.t = clamp(t, 0, tEnd()); S.play = true; runAll(); shadowT = 0; changed(); syncUi(); if (LES) LES.refresh(); }
function seek(t, play) { S.t = clamp(t, 0, tEnd()); S.play = play && S.t < tEnd() - 0.05; shadowT = 0; changed(); syncUi(); }

/* ---------- Kameras ---------- */
const VIEWS = {
  ride: [['rear', 'Rear cabin', 'Rear'], ['seat', 'Three seats', 'Seats'], ['trolley', 'Trolley', 'Trolley'], ['galley', 'Aft galley', 'Galley'], ['aisle', 'In the aisle', 'Aisle'], ['deck', 'Cockpit', 'Cockpit'], ['out', 'From outside', 'Outside']],
  crew: [['rear', 'Rear cabin', 'Rear'], ['near', 'At the trolley', 'Trolley'], ['galley', 'Aft galley', 'Galley'], ['aisle', 'In the aisle', 'Aisle']],
  num: [['side', 'From the side', 'Side'], ['back', 'At the back', 'Back']],
};
const EXTRA = { fall: 1 };
function buildViews() { const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode; seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { if (S.frame === 'air') { S.frame = 'cabin'; recompute(); } go(b.dataset.v); if (LES) LES.refresh(); })); }
const phone = () => matchMedia('(max-width:820px)').matches;
function camPose(id) {
  const asp = Math.max(0.5, stage.clientWidth / Math.max(1, stage.clientHeight)), f = Math.max(phone() ? 1.1 : 1, 1.3 / asp), far = (t, p, k) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(f * (k || 1))) }), W = (X, y, z) => P(X, FLY + y, z), tx = TRIO.X;
  if (id === 'side') return far(W(23, 2.4, 0), W(20, 9, -52)); if (id === 'back') return far(W(35.0, 2.7, -0.6), W(30.6, 4.6, -15.5));
  if (id === 'out') return far(W(21, 0.4, 0), W(-3, 6, -50)); if (id === 'deck') return far(W(2.62, 0.95, -0.2), W(1.9, 1.5, -2.95));
  if (id === 'seat') return far(W(tx + 0.1, 0.95, 0.95), W(tx - 2.3, 1.45, -0.75)); if (id === 'galley') return far(W(36.05, 1.04, 0.2), W(34.6, 1.55, -3.6)); if (id === 'fall') return far(W(34.6, -0.75, 0), W(33.2, 0.7, -11.2));
  if (id === 'trolley') return far(W(30.1, 0.98, 0.1), W(28.6, 1.6, -3.9)); if (id === 'near') return far(W(29.7, 0.95, 0.2), W(28.2, 1.65, -4.3)); if (id === 'aisle') return { t: W(33, 0.95, 0), p: W(27.1, 1.62, 0.02), fov: 56 };
  return far(W(32.75, 0.95, 0.1), W(31.35, 2.35, -9.1));
}
let tw = null, lastFov = 0;
function go(id, instant) {
  S.view = id; setCut(id === 'aisle' || id === 'out' ? '' : id === 'deck' ? 'deck' : 'cab'); FIN.forEach(c => { c.g.visible = id === 'out' || inN(); });
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', String(on)); if (on) { const s = b.closest('#camSeg'); if (s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; } });
  const c = camPose(id), fv = c.fov ? clamp(c.fov * (camera.aspect < 1 ? 1.2 : 1), 40, 74) : 36, far = !controls.target.lengthSq() || controls.target.distanceTo(c.t) > 9; camera.fov = fv; camera.updateProjectionMatrix(); controls.maxDistance = id === 'out' || inN() ? 90 : 22; controls.maxPolarAngle = Math.PI * 0.85;
  if (instant || c.fov || lastFov !== fv || far || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; }
  else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 900 };
  lastFov = fv; shadowT = 0; changed();
}

/* ---------- Beschriftungen ---------- */
const inQ = () => !!S.quiz, inside = () => !inN() && !inQ() && !['deck', 'out'].includes(S.view), head = (p, d) => () => p.localToWorld(V(0.05, 1.02 + (d || 0), 0)), W0 = (X, y, z) => () => ACF.localToWorld(P(X, FLY + y, z));
const hitTxt = nm => { const h = NOW.hits.find(q => q.nm === nm); return h && h.v ? TC.GRN[TC.grade(h.v)].toLowerCase() : ''; };
const L_BO = [0, 1, 2].map(i => label('Belt', '', C.red, head(P3[i].p), () => inside() && inR() && S.view === 'seat', 1 + i));
label('Child dummy', '10 kg', C.amber, () => DUM.localToWorld(V(0.05, 1.15, 0)), () => inside() && DUM.visible && S.view === 'seat', 1); const L_YOU = label('Crew at the trolley', '', C.mag, head(YOU), () => inside() && YOU.visible && S.view !== 'seat', 1), L_MT = label('Crew in the galley', '', C.blue, head(MATE), () => inside() && MATE.visible && !['seat', 'aisle', 'trolley', 'near'].includes(S.view), 2), L_WK = label('Passenger at the lavatory', '', C.amber, head(WALK), () => inside() && WALK.visible && S.view !== 'seat', 4);
const L_TR = label('Trolley', '', C.grey, () => TROL.localToWorld(V(0, 1.05, 0)), () => inside() && TROL.visible && !['seat', 'aisle', 'galley', 'fall'].includes(S.view), 3); label('Coffee pot', '', '#8a5a34', () => POT.localToWorld(V(0, 0.2, 0)), () => inside() && POT.visible && ['galley', 'fall'].includes(S.view), 5);
label('Floor before', 'stands still in the air', C.blue, () => P(33.0, FLY, -0.75), () => S.frame === 'air' && inR() && inside(), 2); label('−4 m', '', C.blue, () => P(33.0, FLY - 4, -0.75), () => S.frame === 'air' && inR() && inside(), 6); label('−2 m', '', C.blue, () => P(33.0, FLY - 2, -0.75), () => S.frame === 'air' && inR() && inside(), 7);
label('Seat belt sign', 'on above every row', C.amber, W0(34.6, 1.86, 0.78), () => inside() && S.view === 'aisle' && NOW.sign, 2);
label('Captain', 'flies, autopilot on', C.blue, () => PIL[0].localToWorld(V(0, 1.05, 0)), () => S.view === 'deck' && !inQ(), 1); label('Co-pilot', 'sign on, announcement', C.mag, () => PIL[1].localToWorld(V(0, 1.05, 0)), () => S.view === 'deck' && !inQ(), 2);
STACK.forEach((q, i) => label(['Aft galley', 'Aft cabin', 'Rest of the cabin'][i], q.n + ' crew members', ['#e0364b', '#f2a516', '#1d6fe0'][i], () => q.top, inN, 1 + i));
function dynLabels() {
  NOW.belt && NOW.belt.forEach((b, i) => { const e = b.f.last(NOW.t), tx = b.how === 'open' ? hitTxt('Passenger, belt open') : e && b.how === 'loose' ? 'stopped with a jerk' : 'stays seated'; setLabel(L_BO[i], 'Belt ' + b.how, NOW.t > TC.T0 ? tx : '', { open: C.red, loose: C.amber, tight: C.green }[b.how]); });
  const c = inC(); setLabel(L_YOU, c ? 'You' : 'Crew at the trolley', c && R.sit && S.t > R.next - 0.2 ? 'strapped in' : !c && S.sit ? 'strapped in' : hitTxt(c ? 'You' : 'Crew at the trolley')); setLabel(L_MT, c ? 'Colleague' : 'Crew in the galley', HARM.visible ? 'strapped in' : hitTxt('Crew in the galley')); setLabel(L_WK, 'Passenger at the lavatory', hitTxt('Passenger at the lavatory')); setLabel(L_TR, 'Trolley', hitTxt('Trolley') ? 'lands with about 100 kg' : '');
}

/* ---------- Anzeigen im Bild ---------- */
const row = (a, b, c) => `<tr><td>${a}</td><td class="${c || ''}">${b}</td></tr>`, hudTab = $('#hudTab'), callEl = $('#call'), g1 = v => (v < -0.005 ? '−' : '') + Math.abs(v).toFixed(1);
function hudHtml() {
  if (inN()) return row('Crew, place known', TC.STAT.aft[1]) + row('Aft galley', TC.STAT.gal[0], 'bad') + row('Aft cabin', TC.STAT.aft[0] - TC.STAT.gal[0]) + row('Rest', TC.STAT.aft[1] - TC.STAT.aft[0]);
  const n = NOW.n, nb = TC.nLoc(PO(), NOW.t, 36), a = inC() && R.tb === null; let h = row('Load at the wing', g1(n) + ' g', n < 0 ? 'bad' : 'ok') + row('Load at the back', g1(a ? 1 : nb) + ' g', !a && nb < 0 ? 'bad' : 'ok') + row('Belted passengers', Math.round(NOW.share) + ' %'); if (inC()) h += row('Until the gust', R.tb !== null && S.t >= R.tb ? 'now' : mmss(R.W - R.clk(S.t)), R.W - R.clk(S.t) < 10 ? 'bad' : '');
  return h;
}
function callNow() {
  if (inN() || inQ()) return null; const t = NOW.t, n = TC.nLoc(PO(), t, 36);
  if (inC() && (R.tb === null || S.t < R.tb)) { const q = R.seg.find(q => S.t >= q.s0 && S.t < q.s1); return q ? ['Crew', TC.TASK[q.k].n, 'blue'] : R.tb !== null ? R.sit ? ['Crew', 'Strapped in, waiting', 'green'] : ['Crew', 'Still standing', 'amber'] : ['Your turn', S.list.length ? 'Next task?' : 'Choose a task', 'amber']; }
  if (S.view === 'deck') return S.t < 1.4 ? ['Cockpit', 'Seat belt sign on', 'amber'] : S.t < 3.6 ? ['Cockpit', '«Cabin crew, take your seats»', 'amber'] : t < 13 ? ['Cockpit', 'Autopilot on, turbulence speed', 'blue'] : ['Cockpit', 'Report and all-clear', 'green'];
  if (t < TC.T0) return ['Before', TC.profile(PO()).n === 'Smooth air' ? 'Smooth air' : 'The gust is coming', 'blue']; if (n < -0.02) return ['Now', 'Loose things fly up', 'red']; if (n > 1.4) return ['Now', 'Pressed down hard', 'amber']; if (airborne()) return ['Now', 'Falling back to the floor', 'red']; if (t > tEnd() - 3) return ['After', 'Wait for the all-clear', 'green']; return ['Now', 'The aircraft shakes', 'amber'];
}
function updCall() { const e = callNow(), h = e ? `<small>${e[0]}</small><b>${e[1]}</b>` : ''; if (callEl._h !== h) { callEl._h = h; callEl.innerHTML = h; callEl.className = h ? 'on ' + e[2] : ''; } }

/* ---------- Reiter ---------- */
function setOut(id, v) { const e = $(id); if (e && e.textContent !== v) e.textContent = v; }
function setHtml(el, h) { el = $(el); if (el && el._h !== h) { el._h = h; el.innerHTML = h; } }
const cssv = n => getComputedStyle(document.body).getPropertyValue(n).trim() || '#888';
const CH = { x0: 54, x1: 626, y0: 268, y1: 18, lo: -2, hi: 2.5 }, chX = t => CH.x0 + t / tEnd() * (CH.x1 - CH.x0), chY = v => CH.y0 - (clamp(v, CH.lo, CH.hi) - CH.lo) / (CH.hi - CH.lo) * (CH.y0 - CH.y1);
function chart() {
  const c = $('#gCv'), g = c.getContext('2d'), w = 640, h = 310, o = PO(), end = tEnd(); g.clearRect(0, 0, w, h); g.font = '600 18px ' + FONT; g.lineWidth = 1.5; g.fillStyle = 'rgba(224,54,75,.13)'; g.fillRect(CH.x0, chY(0), CH.x1 - CH.x0, CH.y0 - chY(0));
  g.strokeStyle = cssv('--ar-border'); for (let v = -2; v <= 2; v++) { g.lineWidth = v === 0 ? 2.5 : 1.2; g.beginPath(); g.moveTo(CH.x0, chY(v)); g.lineTo(CH.x1, chY(v)); g.stroke(); g.fillStyle = cssv('--ar-muted'); g.textAlign = 'right'; g.fillText((v < 0 ? '−' : '') + Math.abs(v) + (v === 2 ? ' g' : ''), CH.x0 - 8, chY(v) + 6); } g.textAlign = 'center'; for (let t = 0; t <= end; t += 4) g.fillText(t + (t ? '' : ' s'), chX(t), 298);
  for (const [X, col] of [[36, '#e0364b'], [21, '#1d6fe0']]) { g.strokeStyle = col; g.lineWidth = 3.5; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= 500; i++) { const t = i / 500 * end; g[i ? 'lineTo' : 'moveTo'](chX(t), chY(TC.nLoc(o, t, X))); } g.stroke(); }
  g.strokeStyle = cssv('--ar-text'); g.lineWidth = 2; g.beginPath(); g.moveTo(chX(S.t), CH.y0); g.lineTo(chX(S.t), CH.y1); g.stroke();
}
function yearChart() {
  const c = $('#yCv'), g = c.getContext('2d'), Y = TC.YEARS, x0 = 40, y0 = 240, bw = 28, st = 36.5; g.clearRect(0, 0, 640, 280); g.font = '600 17px ' + FONT; g.lineWidth = 1.2; const y = v => y0 - v / 25 * 220; g.textAlign = 'right'; for (let v = 0; v <= 20; v += 10) { g.strokeStyle = cssv('--ar-border'); g.beginPath(); g.moveTo(x0, y(v)); g.lineTo(630, y(v)); g.stroke(); g.fillStyle = cssv('--ar-muted'); g.fillText(v, x0 - 6, y(v) + 6); }
  g.textAlign = 'center'; Y.forEach(([a, p, k], i) => { const x = x0 + 8 + i * st; g.fillStyle = '#d6246e'; g.fillRect(x, y(k), bw, y0 - y(k)); g.fillStyle = '#1d6fe0'; if (p) g.fillRect(x, y(k + p), bw, y(k) - y(k + p) - 2); g.fillStyle = cssv('--ar-muted'); if (i % 3 === 0) g.fillText(a, x + bw / 2, 264); });
}
const bar = (n, v, s, c) => `<div class="hb"><div><b>${n}</b><span>${s}</span></div><i style="--w:${v.toFixed(1)}%;--c:${c}"></i></div>`;
{ const s = TC.STAT, p = TC.pct, of = a => a[0] + ' of ' + a[1]; $('#numWho').innerHTML = bar('Cabin crew', p(s.fa), of(s.fa), C.mag) + bar('Passengers', 100 - p(s.fa), s.pax + ' of 123', C.blue) + bar('With a belt on', p(s.belted), of(s.belted), C.green);
  $('#numWhen').innerHTML = bar('Descent and approach', p(s.desc), of(s.desc) + ' accidents', C.amber) + bar('Descent: below 20,000 ft', p(s.low), of(s.low), C.amber) + bar('Risk was known before', p(s.aware), of(s.aware), C.grey);
  $('#numWhy').innerHTML = bar('Convection', p(s.conv), of(s.conv), C.red) + bar('Clear air', p(s.cat), of(s.cat), C.blue) + bar('Mountain waves', p(s.mtn), of(s.mtn), C.cyan) + bar('Wake', p(s.wake), of(s.wake), C.grey); }
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 200 : 500)) return; lastPanel = now; const vis = n => !$('[data-panel=' + n + ']').hidden;
  if (vis('ride') && inR()) { chart(); const r = TC.range(PO()); setHtml('#rideSev', `<b>${TC.SEVN[TC.sevOf(r.dev)]}</b><span>${g1(r.lo)} to ${g1(r.hi)} g at the wing</span>`);
    setHtml('#hitList', NOW.hits.map(q => { const k = TC.grade(q.v); return `<tr><td>${q.nm}</td><td>${q.v ? (q.k === 'ceil' ? 'Ceiling' : 'Floor') : '–'}</td><td class="k${k}">${q.v ? 'fall of ' + Math.max(1, Math.round(TC.fall(q.v) * 100)) + ' cm' : TC.GRN[0].toLowerCase()}</td></tr>`; }).join('') || '<tr><td>Everybody without a belt</td><td></td><td>nobody</td></tr>'); }
  if (vis('crew')) crewUi(); if (vis('num')) yearChart();
}

/* ---------- Bedienung ---------- */
const segs = (sel, f) => $$(sel + ' [data-v]').forEach(b => b.addEventListener('click', () => { f(b.dataset.v); syncUi(); }));
segs('#profSeg', v => act('prof:' + v)); segs('#beltSeg', v => act('b:' + v)); segs('#sitSeg', v => act('sit:' + v)); segs('#realSeg', v => act('prof:' + v)); segs('#frameSeg', v => act('frame:' + v));
$('#loSl').addEventListener('input', e => { S.lo = +e.target.value; act('prof:custom'); }); $('#holdSl').addEventListener('input', e => { S.hold = +e.target.value; act('prof:custom'); }); $('#shareSl').addEventListener('input', e => { S.share = +e.target.value; changed(); syncUi(); });
{ const c = $('#gCv'), f = e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 640; seek((x - CH.x0) / (CH.x1 - CH.x0) * tEnd(), false); }; let d = false; c.addEventListener('pointerdown', e => { d = true; f(e); }); c.addEventListener('pointermove', e => { if (d) f(e); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) c.addEventListener(n, () => { d = false; }); }
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); }); $('#nightBtn').addEventListener('change', e => { S.night = e.target.checked; lightMode(); shadowT = 0; changed(); }); $('#slowBtn').addEventListener('change', e => { S.slow = e.target.checked; changed(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.t >= tEnd() - 0.05) { if (inC() && R.tb === null) return; S.t = inC() && R.tb !== null && !S.auto ? R.tb - 1 : 0; } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => seek(0, true)); $('#rateBtn').addEventListener('click', () => { const L = [1, 0.5, 0.25]; S.rate = L[(L.indexOf(S.rate) + 1) % 3]; syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; S.t = +tSl.value; shadowT = 0; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  const pr = (sel, v) => $$(sel + ' [data-v]').forEach(b => { const on = b.dataset.v === String(v); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
  pr('#profSeg', S.prof); pr('#realSeg', S.prof); pr('#beltSeg', Object.keys(BSET).find(k => same(BSET[k], S.belts))); pr('#sitSeg', S.sit ? 1 : 0); pr('#frameSeg', S.frame); pr('#warnSeg', S.warn);
  const sv = (id, v, o) => { const e = $(id); if (document.activeElement !== e) e.value = v; setOut(id + 'Out', o); }; sv('#loSl', S.lo, g1(S.lo) + ' g'); sv('#holdSl', S.hold, S.hold.toFixed(1) + ' s'); sv('#shareSl', S.share, S.share + ' %');
  $('#lblBtn').checked = S.labels; $('#nightBtn').checked = S.night; $('#slowBtn').checked = S.slow; tSl.max = tEnd(); tSl.value = S.t; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  $('#timebar').style.visibility = inN() || inQ() ? 'hidden' : ''; setOut('#hudT', inN() ? 'Injured crew, 2009–2018' : inC() ? 'Crew, ' + TC.WARN[S.warn].n.toLowerCase() : TC.profile(PO()).n); crewUi(); changed();
}
$('#specs').innerHTML = [['below 0 g', 'loose people and things lift off'], ['0.5 / 1.0 g', 'light, moderate, severe'], ['79 %', 'of serious injuries: cabin crew'], ['1 of 123', 'injured with the belt on'], ['88 %', 'of injured crew: aft cabin'], ['1.35 to −1.5 g', 'in 0.6 s, flight SQ321'], ['⅓ and ⅔', 'occasional, intermittent, continuous']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Grösse, hell und dunkel ---------- */
let szK = '';
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const k = w + 'x' + h; if (k === szK) return; const first = !szK; szK = k; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (PIPE) PIPE.size(w, h); if (!first) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
const theme = () => { S.night = isDark(); lightMode(); shadowT = 0; syncUi(); };
new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0; S.wall = 0;
function step(dt, now) {
  S.wall += dt; if (S.play) { S.t = Math.min(tEnd(), S.t + dt * rateNow()); if (S.t >= tEnd()) { S.play = false; syncUi(); } uiDirty = true; } runAll();
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
}
function draw(now) { if (now > shadowT) { shadowT = now + (S.play ? 90 : 400); renderer.shadowMap.needsUpdate = true; } drawScene(); }
function ui(now) {
  if (now - lastUi > 150 || uiDirty) { lastUi = now; uiDirty = false; if (!inN()) dynLabels(); const h = hudHtml(); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; } setOut('#tOut', S.t.toFixed(1) + ' s'); const r = rateNow(); setOut('#rateBtn', r === 1 ? '×1' : '×' + (r >= 0.5 ? '½' : r >= 0.2 ? '¼' : '⅛')); if (document.activeElement !== tSl || S.play) tSl.value = S.t; updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); }
  updLabels(); drawPanels(now);
}
let stopLoop = false;
function tick(now) { if (stopLoop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(dt, now); draw(now); ui(now); }

/* ---------- Start ---------- */
S.night = isDark(); lightMode(); buildLessons(); setMode('ride', 2, 'rear', true);
const TABM = { ride: 1, crew: 1, num: 1 };
let tabWas = 'lessons';
Rahmen.init({ onTab: n => { const from = tabWas; S.tab = tabWas = n; if (n === 'lessons' && from !== n && curLes >= 0) setupLesson(curLes); if (n === 'practice') { if (!QZ.on) newQuestion(); } else { const q = QZ.on; quizOff(); if (TABM[n] && (S.mode !== n || q)) { if (n === 'crew') newCrew(q ? 'lit' : S.warn); else { reset(); setMode(n, 2.5, null, true); } } else if (q) { reset(); setMode('ride', 2, 'rear', true); } } changed(); }, onLayout: resize });
resize(); go('rear', true); syncUi(); $('#load').classList.add('done'); setTimeout(() => $('#hint').classList.add('gone'), 9000);
requestAnimationFrame(tick);
window.TURB = { S, TC, E, get R() { return R; }, get NOW() { return NOW; }, get SIM() { return SIM; }, go, act, LES, camera, controls, setMode, restart, seek, doTask, newCrew, newQuestion, answer, LESSONS, renderer, scene, YOU, MATE, WALK, P3, TROL, frame(t) { stopLoop = true; if (t !== undefined) S.t = t; if (tw) { camera.position.copy(tw.p1); controls.target.copy(tw.t1); tw = null; } S.play = false; S.wall += 0.4; step(0, performance.now()); shadowT = 0; draw(performance.now()); uiDirty = true; lastPanel = 0; ui(performance.now()); return renderer.info.render.triangles; }, loop(on) { stopLoop = !on; if (on) { last = performance.now(); requestAnimationFrame(tick); } } };
