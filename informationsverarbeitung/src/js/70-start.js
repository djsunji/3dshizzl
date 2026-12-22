// Start: Teil wählen, Zeit, Kameras, Beschriftungen, Werte, Bilder im Menü, Bedienung, Bildschleife.
let uiDirty = true, lastPanel = 0, mst = null, sst = null;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
const runT = () => S.mode === 'mind' ? R.TM : S.mode === 'srk' ? srkT() : 0;
function setTime(t) { S.t = clamp(t, 0, runT()); changed(); }
function setMode(m, t, view) {
  const was = S.mode; S.mode = m; const st = inStudio();
  MIND.visible = m === 'mind' || m === 'srk'; PERC.visible = m === 'perc'; OTHER.visible = m === 'count'; NEED.visible = m === 'need'; CKP.visible = !st;
  keyL.position.set(st ? -4 : 6, 12, 8); cockpitOpen(!st);
  if (m === 'mind' && t === undefined) t = was === 'mind' ? S.t : 14;
  for (const k in ONCE) delete ONCE[k];
  buildViews(); setTime(t || 0); xReset(); go(view || defView()); changed();
}
const defView = () => ({ mind: 'all', srk: 'all', perc: 'pfront', need: 'nall', react: 'ewd', span: 'ewd', radio: 'nd', dual: 'eye', count: 'eye', flick: 'front' })[S.mode];

/* ---------- Kameras ---------- */
const VIEWS = {
  mind: [['all', 'Whole head', 'Head'], ['senses', 'Sensory memory', 'Senses'], ['att', 'Attention', 'Attention'], ['wm', 'Working memory', 'Working'], ['ltm', 'Long-term memory', 'Long-term'], ['dec', 'Decision', 'Decision']],
  srk: [['all', 'Whole head', 'Head'], ['att', 'Close up', 'Close']], perc: [['pfront', 'From the front', 'Front'], ['pside', 'From the side', 'Side']], need: [['nall', 'Pyramid', 'Pyramid']],
};
function buildViews() {
  const seg = $('#camSeg'), L = VIEWS[S.mode]; seg.hidden = !L || L.length < 2; if (!L || seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
const phone = () => matchMedia('(max-width:820px)').matches;
function camPose(id) {
  const asp = Math.max(0.5, camera.aspect), Q = (t, d, k, ref, fov) => ({ t, p: t.clone().addScaledVector(d.normalize(), k * Math.max(1, (ref || 1.1) / asp)), fov: fov || 34 }), pa = (k, d) => P3[k].clone().add(V(0, 0, 0)), z = V(-0.16, 0.12, 1);
  if (id === 'senses') return Q(V(-0.72, -0.2, 0.4), z, 4.3); if (id === 'att') return Q(V(-0.2, 0.2, 0.3), z, 4.4); if (id === 'wm') return Q(V(0.3, 1.05, 0.3), z, 4.9, 1.2); if (id === 'ltm') return Q(P3.ltm.clone().add(V(0, 0.02, 0)), V(0.42, 0.3, 1), 3.6); if (id === 'dec') return Q(V(0.45, -0.3, 0.3), V(-0.25, 0.42, 1), 3.3);
  if (S.mode === 'mind' || S.mode === 'srk') return Q(V(-0.1, 0.05, 0), z, phone() ? 11.4 : 12.4, 1.12);
  if (S.mode === 'need') return Q(V(0, 0.05, 0), V(0.45, 0.32, 1), 8.6);
  if (S.mode === 'perc') { const cube = S.perc === 'cube'; if (id === 'pside') return Q(V(0, 0, 0), V(-1, 0.35, 0.7), cube ? 42 : 9.5, 1.2, cube ? 7 : 34); return cube ? Q(V(0, 0, 0), V(0.42, 0.34, 1), 40, 1.1, 7) : Q(V(0, 0, 0), V(0, 0, 1), S.perc === 'b13' ? 8.6 : 7.8, 1.15); }
  // Cockpit (Punkte im Rahmen des Flugzeugs = Welt)
  const scrn = (a, k, up) => ({ t: a.p.clone().add(V(0, up || 0, 0)), p: a.p.clone().add(V(0, up || 0, 0)).addScaledVector(a.n, k * Math.max(1, 0.95 / asp)), fov: 34 });
  if (id === 'ewd') return scrn(ANK.ewd, phone() ? 0.5 : 0.56, 0.004); if (id === 'nd') return scrn(ANK.ndL, 0.5);
  if (id === 'eye') { const e = P(2.95, 4.6, -0.56); return { p: e, t: e.clone().add(V(1, -0.23, 0.03)), fov: 43 }; }
  if (id === 'ck') { const e = P(3.9, 5.05, 0); return { p: e, t: e.clone().add(V(1, -0.24, 0)), fov: 56 }; }
  const e = P(3.02, 4.86, 0); return { p: e, t: e.clone().add(V(1, -0.52, 0)), fov: asp < 1.05 ? 62 : 54 };
}
let tw = null, cardH = 0;
function go(id, instant) {
  const L = VIEWS[S.mode]; if (L && !L.some(x => x[0] === id)) id = L[0][0]; if (!L && !['ewd', 'nd', 'eye', 'front', 'ck'].includes(id)) id = defView();
  const st = inStudio(), jump = instant || camera.userData.st !== st || camera.userData.m !== S.mode && !(MIND.visible && /mind|srk/.test(camera.userData.m)) || !st || S.mode === 'perc'; camera.userData.st = st; camera.userData.m = S.mode; S.view = id; if (S.mode === 'perc') S.pv = S.perc;
  const c = camPose(id); camera.fov = c.fov; camera.near = st ? 0.1 : 0.06; camera.far = st ? 200 : 32000; controls.enabled = st; controls.minDistance = 1.2; controls.maxDistance = c.fov < 10 ? 70 : 20; controls.enablePan = st;
  CREW.forEach(g => g.visible = id === 'ck'); frame(); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); dirty = true;
  if (jump || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); if (st) controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 };
}
// die Karte unten verdeckt einen Teil: Bildmitte in den freien Teil darüber schieben
function frame() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; camera.aspect = w / h; const lift = inStudio() ? (phone() && (S.mode === 'perc' || S.mode === 'need') ? 24 : 0) : S.view === 'front' ? cardH * 0.4 : S.view === 'eye' ? cardH * 0.5 : cardH * 0.5 + 6;
  camera.setViewOffset(w, h, 0, lift, w, h); camera.updateProjectionMatrix(); dirty = true;
}
new ResizeObserver(() => { const h = cardEl.hidden ? 0 : cardEl.offsetHeight + 16; if (Math.abs(h - cardH) > 1 && !(X.ph === 'run' && Math.abs(h - cardH) < 14)) { cardH = h; stage.style.setProperty('--card', h + 'px'); if (!inStudio()) go(S.view, true); if (X.item && X.sub === 'found') ringAt(ITEMS.find(q => q.k === X.item)); } }).observe(cardEl);

/* ---------- Beschriftungen ---------- */
const inH = (...v) => () => MIND.visible && (!v.length || v.includes(S.view)), lp = (k, x, y) => () => P3[k].clone().add(V(x || 0, y || 0, 0.1));
label('Visual store', 'about half a second', MCOL.v, lp('sv', -0.05, 0.2), inH('all', 'senses', 'att'), 2); label('Auditory store', 'a few seconds', MCOL.a, lp('sa', 0, -0.3), inH('all', 'senses'), 3); label('Touch and balance', '', MCOL.t, lp('st', 0, -0.32), inH('all', 'senses'), 4);
label('Attention', 'the spotlight', '#e0a800', lp('att', 0, 0.26), inH('all', 'senses', 'att'), 1); label('Perception', 'giving it a meaning', MCOL.per, lp('per', 0.08, -0.24), inH('all', 'att', 'senses'), 3); label('Working memory', 'seven places, 10 to 20 s', MCOL.wm, () => SLOT[4].clone().add(V(0.1, 0.24, 0)), inH('all', 'wm', 'att'), 1);
label('Long-term memory', 'facts, events, skills', MCOL.ltm, lp('ltm', 0.1, 0.62), inH('all', 'att', 'dec'), 2); label('Decision', 'one at a time', MCOL.dec, lp('dec', 0.1, 0.18), inH('all', 'dec'), 2); label('Response', '', '#64748b', () => P3.out.clone().add(V(0, 0.2, 0.1)), inH('all'), 3); label('Supply of attention', 'limited', '#e0a800', () => V(0.3, 3.3, 0.3), inH('all'), 2); label('Eye', '', MCOL.v, () => P3.eye.clone().add(V(-0.2, 0.32, 0)), inH('all', 'senses'), 5);
[['Semantic', 'facts, rules', MCOL.ltm], ['Episodic', 'events', '#a05cff'], ['Procedural', 'skills', MCOL.t]].forEach(([n, s, c], i) => label(n, s, c, () => P3.ltm.clone().add(V(-0.36, 0.42 - i * 0.34, 0.45)), inH('ltm'), 1 + i * 0.1));
NEEDS.forEach(([n, s, c], i) => label(n, s, c, () => V(-1.95 * (1 - i / 5) * 0.62, i * 0.62 - 1.0, 1.95 * (1 - i / 5) * 0.72), () => S.mode === 'need', i === S.need ? 1 : 2));
const OLAB = label('A321neo', 'on your runway', '#e0364b', () => OTHER.getWorldPosition(V()).add(V(0, 14, 0)), () => S.mode === 'count' && X.lab, 0); OLAB.d.setAttribute('data-ar-keep', '');

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab'), row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
function hudHtml() {
  if (S.mode === 'mind') { const m = mst || R.mindAt(mindRun(), S.t); return row('Signals so far', m.came) + row('Noticed', pc(m.share), m.share < 0.7) + row('Working memory', m.wm + ' of 7', m.wm >= 7) + row('Dropped from it', m.lost, 0, 1) + (S.rehearse ? row('Stored for good', m.ltm) : row('Acted on', m.acted, 0, 1)); }
  if (S.mode === 'srk') { const d = R.SRK[S.srk]; return row('Level', d.n.replace('-based', '')) + row('Time', f1(Math.min(S.t, d.T)) + ' s') + row('Attention used', pc(S.srk === 'skill' ? 0.08 : S.srk === 'rule' ? 0.45 : 0.92), S.srk === 'know') + row('Phase', ['cognitive', 'associative', 'automatic'][R.phase(S.reps)], 0, 1); }
  return '';
}
/* ---------- Bilder im Menü ---------- */
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement), c = (n, d) => cs.getPropertyValue(n).trim() || d; return { g, W: cvs.width, H: cvs.height, ink: c('--ar-text', TH.ink), muted: c('--ar-muted', TH.muted), grid: c('--ar-border', TH.grid) }; }
function axes(cvs, x0, x1, xt, y1, yt, xl, yl) {
  const b = chartBase(cvs), { g, W, H, muted, grid } = b, L = 62, Q = 16, top = 30, bot = H - 52; b.X = v => L + (v - x0) / (x1 - x0) * (W - L - Q); b.Y = v => bot - v / y1 * (bot - top); g.font = `500 17px ${FONT}`; g.fillStyle = muted; g.strokeStyle = grid; g.lineWidth = 1; g.textAlign = 'right';
  for (const [v, t] of yt) { g.beginPath(); g.moveTo(L, b.Y(v)); g.lineTo(W - Q, b.Y(v)); g.stroke(); g.fillText(t, L - 8, b.Y(v) + 6); } g.textAlign = 'center'; for (const [v, t] of xt) g.fillText(t, b.X(v), bot + 22); g.fillText(xl, (L + W) / 2, H - 6); g.textAlign = 'left'; g.fillText(yl, 6, 18); return b;
}
function curve(b, f, x0, x1, c, w, dash) { const g = b.g; g.strokeStyle = c; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); for (let i = 0; i <= 120; i++) { const x = lerp(x0, x1, i / 120), y = b.Y(f(x)); i ? g.lineTo(b.X(x), y) : g.moveTo(b.X(x), y); } g.stroke(); g.setLineDash([]); }
const dot = (b, x, y, c) => { const g = b.g; g.fillStyle = c; g.beginPath(); g.arc(b.X(x), b.Y(y), 9, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); };
const RC = { '': '#1d6fe0', m: '#8b5cf6', s: '#e0364b', sm: '#e0364b' };
function drawReact() { const L = Object.entries(RES.react).filter(([k, r]) => k !== 'rare' && r.ok), hi = Math.max(1.2, Math.ceil(Math.max(0, ...L.map(([, r]) => r.mean)) * 2.5) / 2.5), yt = []; for (let v = 0; v <= hi + 1e-6; v += hi > 2 ? 0.8 : 0.4) yt.push([v, f1(v) + ' s']); const b = axes($('#reCv'), -0.2, 3.2, [[0, '1'], [1, '2'], [2, '4'], [3, '8']], hi, yt, 'number of keys', 'average reaction time'); curve(b, u => R.hick(Math.pow(2, u)), 0, 3, '#7f8ea3', 3, [8, 6]); const m = L.filter(([k]) => /^\d$/.test(k)).sort((a, c) => a[1].o.n - c[1].o.n); if (m.length > 1) { b.g.strokeStyle = RC['']; b.g.lineWidth = 3; b.g.beginPath(); m.forEach(([, r], i) => b.g[i ? 'lineTo' : 'moveTo'](b.X(Math.log2(r.o.n)), b.Y(r.mean))); b.g.stroke(); } L.forEach(([k, r]) => dot(b, Math.log2(r.o.n), r.mean, RC[k.slice(1)])); }
function drawRecall() { const b = axes($('#rcCv'), 0, 20, [0, 5, 10, 15, 20].map(v => [v, v + ' s']), 1, [0, 0.25, 0.5, 0.75, 1].map(v => [v, pc(v)]), 'time without repeating', 'remembered correctly'); curve(b, R.recall, 0, 20, '#d6246e', 4); if (RES.dist !== null) dot(b, HOLD, RES.dist, '#1d6fe0'); }
function drawDual() {
  const { g, W, H, ink, muted, grid } = chartBase($('#duCv')), r = RES.dual; g.font = `600 18px ${FONT}`; if (!r) { g.fillStyle = muted; g.textAlign = 'center'; g.fillText('Your result appears here after «Two tasks at once».', W / 2, H / 2); return; }
  [['Bank error', r.b1, r.b2, v => f1(v) + '°'], ['Reaction to the light', r.r1 || 1.9, r.r2 || 1.9, v => v >= 1.9 ? 'missed' : ms(v)]].forEach(([n, a, c, f], i) => { const y = 34 + i * 112, mx = Math.max(a, c, 1e-6); g.fillStyle = ink; g.textAlign = 'left'; g.fillText(n, 12, y); [[a, '#7f8ea3', 'alone'], [c, '#1d6fe0', 'together']].forEach(([v, cl, t], q) => { const yy = y + 14 + q * 34; g.fillStyle = grid; g.fillRect(100, yy, W - 240, 24); g.fillStyle = cl; g.fillRect(100, yy, (W - 240) * v / mx, 24); g.fillStyle = muted; g.textAlign = 'left'; g.fillText(t, 12, yy + 18); g.fillStyle = ink; g.fillText(f(v), W - 130, yy + 18); }); });
}
function drawPrac() { const b = axes($('#prCv'), 0, 3, [[0, '1'], [1, '10'], [2, '100'], [3, '1,000']], 3, [0, 1, 2, 3].map(v => [v, v + ' s']), 'number of tries', 'time for the task'); [[0, Math.log10(12), 'rgba(224,54,75,.09)'], [Math.log10(12), Math.log10(250), 'rgba(242,165,22,.11)'], [Math.log10(250), 3, 'rgba(22,163,74,.11)']].forEach(([a, c, f]) => { b.g.fillStyle = f; b.g.fillRect(b.X(a), b.Y(3), b.X(c) - b.X(a), b.Y(0) - b.Y(3)); }); b.g.fillStyle = b.muted; b.g.textAlign = 'center'; [[0.54, 'cognitive'], [1.74, 'associative'], [2.7, 'automatic']].forEach(([x, t]) => b.g.fillText(t, b.X(x), b.Y(2.75))); curve(b, u => R.practice(Math.pow(10, u)), 0, 3, '#1d6fe0', 4); dot(b, Math.log10(S.reps), R.practice(S.reps), '#e8590c'); }
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e.textContent !== v) e.textContent = v; }
function drawPanels(now) {
  if (now - lastPanel < 400) return; lastPanel = now; const vis = n => !$('[data-panel=' + n + ']').hidden;
  if (vis('mind') && S.mode === 'srk') drawPrac(); if (vis('attention')) drawDual(); if (vis('memory')) drawRecall(); if (vis('reaction')) drawReact(); if (vis('lessons')) liveRes();
}
/* ---------- Bedienung ---------- */
$$('.ar-panel [data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
$('#rateSl').addEventListener('input', e => act('rate:' + e.target.value));
$('#repSl').addEventListener('input', e => act('reps:' + Math.round(Math.pow(10, +e.target.value))));
[['#rehBtn', 'rehearse'], ['#amnBtn', 'amn'], ['#voBtn', 'voice'], ['#vo2Btn', 'blank'], ['#stBtn', 'stress'], ['#mvBtn', 'moving']].forEach(([i, k]) => $(i).addEventListener('change', e => act(k + ':' + (e.target.checked ? 1 : 0))));
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', tSl = $('#tSl');
function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && runT() && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
let pd0 = null; cv.addEventListener('pointerdown', e => { pd0 = [e.clientX, e.clientY]; }); cv.addEventListener('pointerup', e => { if (pd0 && Math.hypot(e.clientX - pd0[0], e.clientY - pd0[1]) < 12) flickTap(e.clientX, e.clientY); pd0 = null; });
const TITLE = { mind: 'Inside the head', srk: 'Skill, rule, knowledge' };
function syncUi() {
  $$('.ar-panel [data-act]').forEach(b => { const [k, v] = b.dataset.act.split(':'); b.setAttribute('aria-pressed', k === 'mode' ? S.mode === v : k === 'need' ? S.mode === 'need' && isActive(b.dataset.act) : isActive(b.dataset.act)); });
  $('#mindBox').hidden = S.mode !== 'mind'; $('#srkBox').hidden = S.mode !== 'srk'; $('#percBox').hidden = S.mode !== 'perc'; $('#needBox').hidden = S.mode !== 'need';
  $('#radBox').hidden = S.mode !== 'radio'; $('#fliBox').hidden = S.mode !== 'flick'; $('#b13Box').hidden = S.perc !== 'b13'; $('#cubBox').hidden = S.perc !== 'cube'; $('#linBox').hidden = S.perc !== 'lines'; $('#diaBox').hidden = S.perc !== 'dials';
  $('#rateSl').value = S.rate; setOut('#rateOut', f1(S.rate) + ' per second'); $('#repSl').value = Math.log10(S.reps); setOut('#repOut', fmt(S.reps) + (S.reps === 1 ? ' try' : ' tries'));
  $('#rehBtn').checked = S.rehearse; $('#amnBtn').checked = S.amn; $('#voBtn').checked = S.voice; $('#vo2Btn').checked = S.blank; $('#stBtn').checked = S.stress; $('#mvBtn').checked = S.moving; $('#lblBtn').checked = S.labels;
  $('#stBtn').disabled = S.rare; $('#mvBtn').disabled = S.rare || S.n === 1; setHtml($('#needOut'), `<b>${NEEDS[S.need][0]}</b>: ${NEEDS[S.need][1]}`);
  const T0 = runT() > 0; $('#timebar').hidden = !T0; stage.classList.toggle('ar-has-time', T0); $('#hud').classList.toggle('empty', !T0); document.body.classList.toggle('nohud', !T0); tSl.max = runT() || 1; tSl.value = S.t; setOut('#tOut', mmss(S.t));
  const pb = $('#playBtn'); setHtml(pb, S.play ? PAUSE_I : PLAY_I); pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#hudT', TITLE[S.mode] || ''); $('#hint').hidden = !inStudio(); uiDirty = true; lastPanel = 0; if (LES) LES.refresh();
}
$('#specs').innerHTML = [['Visual store', '0.5–1 s'], ['Auditory store', '2–8 s'], ['Working memory', '7 ± 2 items'], ['Without repeating', '10–20 s'], ['Long-term memory', 'practically unlimited'], ['Simple reaction', 'about 0.2 s'], ['Each doubling of choices', '+ about 0.15 s'], ['Distance at 140 kt', '72 m per second']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const a = camera.aspect; frame(); if (Math.abs(a - w / h) > 0.01) go(S.view, true); changed(); }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0, simT = 0;
function advance(dt, now) {
  simT += dt; if (S.play && runT() > 0) { S.t += dt; if (S.t >= runT()) S.t = 0; }
  if (S.mode === 'mind') mst = placeMind(dt, simT); else if (S.mode === 'srk') sst = placeSrk(dt, simT); else if (S.mode === 'perc') placePerc(); else if (S.mode === 'need') placeNeed(simT); else xTick(clock(), dt);
  if (!inStudio()) { const b = Math.floor(clock() * 4) % 2 ? 0.95 : 0.35; MC.forEach(m => { m.opacity = X.mc ? b : 0; }); MW.forEach(m => { m.opacity = X.mw ? b : 0; }); const mb = cardEl.querySelector('.mc'); if (mb) mb.classList.toggle('lit', !!X.mc); }
}
function draw(now) {
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else if (inStudio()) controls.update();
  if (now - lastUi > 200 || uiDirty) { lastUi = now; uiDirty = false; const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } setOut('#tOut', mmss(S.t)); if (document.activeElement !== tSl) tSl.value = S.t; }
  renderer.render(scene, camera); updLabels(); drawPanels(now);
}
function tick(now) { requestAnimationFrame(tick); if (held !== null) return; const dt = clamp((now - last) / 1000, 0, 0.1); last = now; advance(dt, now); draw(now); }
/* ---------- Start ---------- */
buildLessons(); applyTheme();
const TABM = { mind: ['mind', 'srk', 'perc', 'need'], attention: ['radio', 'dual', 'count', 'flick'], memory: ['span'], reaction: ['react'] };
Rahmen.init({ onTab: n => { if (TABM[n] && !TABM[n].includes(S.mode)) { S.play = true; if (n === 'reaction') S.rare = false; setMode(TABM[n][0]); } syncUi(); }, onLayout: resize });
setMode('mind', 14, 'all'); resize(); syncUi(); go('all', true);
$('#load').classList.add('done'); setTimeout(() => $('#hint').classList.add('gone'), 9000);
requestAnimationFrame(tick);
// Prüfung von aussen: hold(true) hält die Uhr an, step(s) rechnet weiter, draw() zeichnet ein Bild
window.HIP = { S, X, R, RES, act, go, openLesson: k => LES.open(k, 0), setMode, syncUi, xInput, camera, controls, scene, renderer, ITEMS, scr, flickTap, hold(on) { held = on ? performance.now() / 1000 : null; last = performance.now(); }, step(s, h) { h = h || 0.05; for (let t = 0; t < s - 1e-9; t += h) { held += h; advance(h, 0); } }, draw() { if (tw) { tw.s = -1e9; } draw(performance.now()); } };
