// Start: Kameras, Beschriftungen, Ansage, Tafel antippen, Menü, Handgriffe, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, BDK = '', CS = SIM;
const cur = () => S.view === 'chart' ? CS : SIM;
function setOut(id, v) { const e = $(id); if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }

/* ---------- Kameras ---------- */
const VIEWS = [['win', 'Speed window', 'Window'], ['env', 'Envelope', 'Envelope'], ['wing', 'Wing section', 'Wing'], ['chart', 'Buffet chart', 'Chart']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { if (b.dataset.v === 'chart') { S.ch.hide = false; S.ch.u = S.ch.u || 0; } go(b.dataset.v); }));
// Die Kamera liegt fest zum Bild. Auf schmalen Bildern geht sie weiter weg, damit die ganze Breite Platz hat.
function camPose(id) {
  const as = camera.aspect, far = (t, c, need) => { const f = Math.max(1, need / as); return { t, p: t.clone().add(c.clone().sub(t).multiplyScalar(f)) }; };
  if (id === 'env') return far(V(4, -12, 0), V(-125, 140, 350), 1.3);
  if (id === 'wing') return far(V(-6, 0, 0), V(26, 24, 156), 1.25);
  if (id === 'chart') return { t: V(0, 0, 0), p: V(-150, 26, 0) };
  return far(V(-20, 0, 0), V(100, 48, 192), 1.4);
}
// Bild verschieben, damit das Wichtige neben der Anzeige oben rechts frei steht: Anteile, x nach links, y nach oben
const SHIFT = { win: [0.08, -0.06], env: [0.03, -0.01], wing: [0.1, 0], chart: [0, 0.36] }, SHIFTP = { win: [0.02, -0.06], env: [0.02, 0.05], wing: [0.04, -0.08], chart: [0, 0.37] };
let shX = 0, shY = 0, tw = null;
function shiftView(dt) { const q = (isPhone() ? SHIFTP : SHIFT)[S.view], e = dt ? 1 - Math.exp(-dt / 0.25) : 1; shX += (q[0] - shX) * e; shY += (q[1] - shY) * e; const w = stage.clientWidth, h = stage.clientHeight; if (w && h) camera.setViewOffset(w, h, shX * w, shY * h, w, h); }
function go(id, instant) {
  const was = S._v; S.view = id; S._v = id; const c = camPose(id), cut = instant || was !== id || calm(); if (id === 'chart') BDK = ''; else if (S.ch.hide) S.ch.hide = false;
  if (was === id && !instant) { syncUi(); return; }
  WIN.show(id === 'win'); ENV.show(id === 'env'); SEC.show(id === 'wing'); $('#boardBox').hidden = id !== 'chart'; controls.enabled = id !== 'chart'; controls.minDistance = id === 'wing' ? 60 : 70; controls.maxDistance = id === 'env' ? 1100 : 800;
  camera.fov = 40; camera.near = 2; camera.updateProjectionMatrix(); setPx(); if (cut) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; shiftView(0); } syncUi();
}

/* ---------- Beschriftungen ---------- */
const keep = o => { o.d.setAttribute('data-ar-keep', ''); return o; }, inV = v => () => S.view === v, small = k => ({ get: () => SEC.P[k] });
const LLO = keep(label('Low-speed buffet', '', CLO, () => WIN.P.lo, inV('win'), 1)), LHI = keep(label('High-speed buffet', '', CHI, () => WIN.P.hi, inV('win'), 1)), LMM = label('MMO', 'M .82', '#ffffff', () => WIN.P.mmo, () => S.view === 'win' && S.show === 'mmo' && !!SIM.a.mmo, 2);
const LDL = keep(label('', '', CLO, () => WIN.P.dLo, () => S.view === 'win' && !!SIM.win && SIM.kt - SIM.win.klo > 2, 3)), LDH = keep(label('', '', CHI, () => WIN.P.dHi, () => S.view === 'win' && !!SIM.win && SIM.win.khi - SIM.kt > 2, 3)); LDL.d.classList.add('dim'); LDH.d.classList.add('dim');
const LCC = keep(label('Coffin corner', '', CVI, () => ENV.P.ridge, () => S.view === 'env' && S.show !== 'ceil', 1)), L13 = label('1.3 g ceiling', '', '#0b2350', () => S.show === 'ceil' ? ENV.P.aero : ENV.P.r13, inV('env'), 2), LFL = label('Certified', '', '#0ea5b7', () => ENV.P.fl, () => S.view === 'env' && S.show === 'ceil' && !!SIM.a.flMax, 2), LTH = label('Thrust', '', '#e8590c', () => ENV.P.thr, () => S.view === 'env' && S.show === 'ceil' && !!SIM.a.flMax, 2);
label('Too slow', 'amber side', CLO, () => ENV.at(SIM.a.x0 + 0.1, SIM.a.f0 + (SIM.a.f1 - SIM.a.f0) * 0.62, 1), inV('env'), 5); label('Too fast', 'red side', CHI, () => ENV.at(SIM.a.x1 - 0.015, SIM.a.f0 + (SIM.a.f1 - SIM.a.f0) * 0.52, 1), inV('env'), 5);
const LAO = label('Angle of attack', '', '#d9a400', () => SEC.P.aoa, inV('wing'), 1), LSH = label('Shock wave', '', CHI, () => SEC.P.shock, () => S.view === 'wing' && SEC.Q.str > 0.15, 2); label('Supersonic', '', '#ff7a3c', () => SEC.P.sup, () => S.view === 'wing' && SEC.Q.str > 0.3, 3); label('Flow separates', '', CLO, () => SEC.P.sep, () => S.view === 'wing' && SEC.Q.sep > 0.12, 1);
function updTexts(s) {
  const w = s.win, d = s.ac === 'u2' ? 1 : 0; setLabel(LLO, 'Low-speed buffet', w ? `${w.klo.toFixed(d)} kt · ${mach(w.lo, d + 2)}` : 'everywhere'); setLabel(LHI, 'High-speed buffet', w ? `${w.khi.toFixed(d)} kt · ${mach(w.hi, d + 2)}` : 'everywhere'); if (w) { setLabel(LDL, (s.kt - w.klo).toFixed(d) + ' kt'); setLabel(LDH, (w.khi - s.kt).toFixed(d) + ' kt'); }
  if (S.view === 'env') { setLabel(LCC, 'Coffin corner', ftR(ceilOf(s.a, s.m, 1, s.cg) / FT)); setLabel(L13, '1.3 g ceiling', ftR(ceilOf(s.a, s.m, 1.3, s.cg) / FT)); if (s.a.flMax) { setLabel(LFL, 'Certified', 'FL' + s.a.flMax); setLabel(LTH, 'Thrust, 500 ft/min', ftR(thrCeil(s.a, s.m, 500, s.isa) / FT)); } }
  if (S.view === 'wing') { setLabel(LAO, 'Angle of attack', neg(s.aoa.toFixed(1)) + '°'); }
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call'); let callT = 0;
function callOf(s) {
  if (S.view === 'chart') return null; const load = s.n > 1.05 && s.win1 && s.M > s.win1.lo && s.M < s.win1.hi, nx = Math.max(0, s.nb - Math.max(1, s.n)), run = S.src !== 'set';
  if (s.stall) return ['red', 'Stall: nose down, let the speed build']; if (S.src === 'run' && RUN[S.run].rec && s.q && s.q.st >= 2 && s.q.st < 4) return ['blue', s.q.st === 2 ? 'Descending to regain speed' : 'Gentle pull-out'];
  if (s.side) return ['red', load ? 'Buffet: too much load factor' : s.side === 'lo' ? 'Low-speed buffet' : 'High-speed buffet'];
  if (s.a.mmo && s.M > s.a.mmo + 0.0005) return ['amber', 'Above MMO'];
  if (run && !s.boost && s.a.mmo && s.M < gdOf(s) - 0.004) return ['amber', s.maxed ? 'Below green dot, thrust at maximum' : 'Below green dot'];
  if (run && s.maxed && s.t > 3 && !s.boost) return ['amber', 'Thrust at maximum']; return [nx < 0.295 ? 'amber' : 'green', `Margin ${nx.toFixed(2)} g`];
}
function updCall(now) { const k = callOf(SIM), key = k ? k.join('|') : ''; if (callEl._k === key || now - callT < 300 && callEl._k && k && S.src !== 'set') return; callT = now; callEl._k = key; callEl.className = k ? 'on ' + k[0] : ''; callEl.innerHTML = k ? `<b>${k[1]}</b>` : ''; }

/* ---------- Tafel ---------- */
function board() {
  const c = S.ch, k = [c.dir, c.fl, c.m, c.b, c.M, c.u.toFixed(3), c.hide, isDark(), bdCv.clientWidth, bdCv.clientHeight].join(); if (k === BDK) return; BDK = k; drawBoard();
  const r = boardRes(); setOut('#bdTxt', c.hide ? 'Read the value. The solution line appears after your answer.' : boardText()); const h = c.fl * 100, M = c.dir === 'limit' ? c.M : r.w ? clamp(0.78, r.w.lo + 0.01, r.w.hi - 0.01) : 0.74, b = c.dir === 'limit' ? c.u > 0.75 ? Math.min(50, r.bank || 0) : 0 : c.b;
  CS = newSim({ ft: h, M, m: c.m, bank: c.hide ? 0 : b }); if (S.src === 'set') S.play = true; setOut('#chRes', c.hide ? '' : boardText());
}
bdCv.addEventListener('pointerdown', e => {
  if (!BD || S.ch.hide) return; const r = bdCv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, c = S.ch, near = (L, v) => L.reduce((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a), yv = lerp(CH.y0, CH.y1, (BD.B - y) / (BD.B - BD.T));
  if (x > BD.xr - 24) { const n = clamp(lerp(CH.n0, CH.n1, (x - BD.xr) / (BD.xe - BD.xr)), 1, 1.8); if (y < BD.B) c.m = near(CH.ms, yv / n); if (c.dir === 'range' && y > BD.B) c.b = Math.round(bankOf(n) / 5) * 5; }
  else { const M = clamp(lerp(CH.x0, CH.x1, (x - BD.L) / (BD.xm - BD.L)), 0.52, 0.86); if (y < BD.B) c.fl = CH.fl.reduce((a, b) => Math.abs(effMax(AC.a321, b * 100 * FT, M) - yv) < Math.abs(effMax(AC.a321, a * 100 * FT, M) - yv) ? b : a); if (c.dir === 'limit' && y > BD.B - 14) c.M = Math.round(M * 100) / 100; }
  c.u = 0; syncUi();
});

/* ---------- Menü ---------- */
const SL = [['ft', 'Flight level', v => flS(v)], ['M', 'Mach number', v => mach(v)], ['m', 'Mass', v => (S.ac === 'u2' ? v.toFixed(1) : Math.round(v)) + ' t'], ['bank', 'Bank angle', v => `${v}° · ${nOf(v).toFixed(2)} g`], ['cg', 'Centre of gravity', v => v + ' % MAC'], ['isa', 'Temperature', v => 'ISA ' + (v < 0 ? neg(v) : '+' + v)]];
$('#sliders').innerHTML = SL.map(([k, n]) => `<div data-row="${k}"><label class="slide" for="sl_${k}"><span>${n}</span><output id="so_${k}"></output></label><input type="range" id="sl_${k}"></div>`).join('');
const RG = { a321: { ft: [25000, 41000, 500], M: [0.5, 0.88, 0.005], m: [55, 97, 1], bank: [0, 50, 1], cg: [17, 37, 1], isa: [-10, 20, 1] }, u2: { ft: [55000, 74000, 500], M: [0.55, 0.78, 0.005], m: [5.8, 9.4, 0.1], bank: [0, 45, 1], cg: [17, 37, 1], isa: [-10, 20, 1] } };
// Lage des laufenden Flugs in die Regler übernehmen
function takeNow() { const s = SIM, r = RG[s.ac], q = (k, v) => { const [a, b, st] = r[k]; return +clamp(Math.round(v / st) * st, a, b).toFixed(3); }; return { ac: s.ac, ft: q('ft', s.ft), M: q('M', s.M), m: q('m', s.m), bank: q('bank', s.bank), cg: s.cg, isa: q('isa', s.isa) }; }
SL.forEach(([k]) => $('#sl_' + k).addEventListener('input', e => { const v = +e.target.value; if (S.src !== 'set') setPose(takeNow()); S[k] = v; if (S.view === 'chart') go('env'); S.play = true; syncUi(); }));
$$('#acSeg [data-a]').forEach(b => b.addEventListener('click', () => { const u = b.dataset.a === 'u2'; setPose(Object.assign({}, POSE0, u ? { ac: 'u2', ft: 70000, M: 0.69, m: 6.4 } : {}, { show: S.show })); ENV.redo(); if (S.view === 'chart') go('env'); }));
$('#gustBtn').addEventListener('click', () => { if (S.src !== 'set') setPose(takeNow()); if (S.view === 'chart') go('env'); gust(S.ac === 'u2' ? 0.08 : 0.35); }); $('#ceilSw').addEventListener('change', e => { S.show = e.target.checked ? 'ceil' : ''; ENV.redo(); if (e.target.checked && S.view !== 'env') go('env'); uiDirty = true; });
$('#taskPick').innerHTML = Object.keys(TASK).map(k => `<button type="button" data-k="${k}">${TASK[k].n}<small>${TASK[k].s}</small></button>`).join(''); $$('#taskPick [data-k]').forEach(b => b.addEventListener('click', () => { S.show = b.dataset.k === 'shear' ? 'mmo' : ''; startTask(b.dataset.k); if (S.view === 'chart' || S.view === 'wing') go('win'); }));
$$('#dirSeg [data-d]').forEach(b => b.addEventListener('click', () => showBoard({ dir: b.dataset.d }))); $('#chFl').innerHTML = CH.fl.map(f => `<button type="button" data-f="${f}">FL${f}</button>`).join(''); $('#chM').innerHTML = CH.ms.map(f => `<button type="button" data-m="${f}">${f} t</button>`).join('');
$$('#chFl [data-f]').forEach(b => b.addEventListener('click', () => showBoard({ fl: +b.dataset.f }))); $$('#chM [data-m]').forEach(b => b.addEventListener('click', () => showBoard({ m: +b.dataset.m })));
$('#chB').addEventListener('input', e => showBoard({ b: +e.target.value, u: 1 })); $('#chX').addEventListener('input', e => showBoard({ M: +e.target.value, u: 1 })); $('#chAgain').addEventListener('click', () => showBoard({}));
$$('#prSeg [data-k]').forEach(b => b.addEventListener('click', () => { PR.kind = b.dataset.k; prStart(); }));
$$('#ctl [data-c]').forEach(b => b.addEventListener('click', () => { const [k, d] = b.dataset.c.split(':'); cmd(k, +d); }));
$('#resBox').addEventListener('click', e => { if (e.target.closest('[data-r]')) startTask(S.task); });
function resHtml() {
  if (!isTask()) return ''; const t = TASK[S.task]; if (!res) return `<div class="verdict" style="--c:var(--ar-primary)"><b>${t.n}</b>${t.goal} Use the buttons in the picture. ${t.len > 100 ? 'Time runs faster than real.' : ''}</div>`;
  return `<div class="verdict" style="--c:${res.ok ? 'var(--ar-good)' : 'var(--ar-bad)'}"><b>${res.ok ? 'Well done' : 'Not good enough yet'}</b><ul class="chk">${res.list.map(([k, x]) => `<li class="${k ? 'y' : 'n'}">${x}</li>`).join('')}</ul>${res.ok ? '' : `<p>${t.tip}</p>`}</div><div class="runs"><button type="button" class="btn prim wide1" data-r="1">Fly again</button></div>`;
}
function valHtml(s) {
  const r = recMax(s.a, s.m, s.isa, s.cg), w = s.win1, row = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`, bk = s.nb > 1 ? Math.round(bankOf(s.nb)) + '°' : 'none';
  return row('Free of buffet, level', w ? `${mach(w.lo)} to ${mach(w.hi)}` : 'no speed') + row('Width', w ? (w.khi - w.klo).toFixed(s.ac === 'u2' ? 1 : 0) + ' kt' : '0 kt') + row('Buffet starts at', s.nb.toFixed(2) + ' g, bank ' + bk) + row('Coffin corner', ftR(ceilOf(s.a, s.m, 1, s.cg) / FT)) + row('1.3 g ceiling', ftR(ceilOf(s.a, s.m, 1.3, s.cg) / FT)) + (s.a.flMax ? row('Thrust, 500 ft/min', ftR(thrCeil(s.a, s.m, 500, s.isa) / FT)) + row('Lowest limit', `${ftR(r.h / FT)}<br><small>${{ aero: 'aerodynamic', thrust: 'thrust', cert: 'certified' }[r.by]}</small>`) : '') + row('True airspeed', Math.round(s.V / KT) + ' kt');
}
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.src !== 'set' && !S.play && S.phase === 'done') { replay(); return; } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', replay); $('#slowBtn').addEventListener('click', () => { S.slow = S.slow === 1 ? 0.5 : 1; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  const press = (sel, k, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[k]) === String(v))), ch = S.view === 'chart', c = S.ch, set = S.src === 'set';
  press('#camSeg [data-v]', 'v', S.view); press('#acSeg [data-a]', 'a', S.ac); press('#taskPick [data-k]', 'k', isTask() ? S.task : ''); press('#dirSeg [data-d]', 'd', c.dir); press('#chFl [data-f]', 'f', c.fl); press('#chM [data-m]', 'm', c.m); $('#ceilSw').checked = S.show === 'ceil'; $('#ceilRow').hidden = S.ac === 'u2';
  $('#rowB').hidden = c.dir !== 'range'; $('#rowX').hidden = c.dir === 'range'; $('#chB').value = c.b; $('#chX').value = c.M; setOut('#coB', `${c.b}° · ${nOf(c.b).toFixed(2)} g`); setOut('#coX', mach(c.M));
  for (const [k, , f] of SL) { const i = $('#sl_' + k), r = RG[S.ac][k]; i.min = r[0]; i.max = r[1]; i.step = r[2]; if (+i.value !== S[k]) i.value = S[k]; setOut('#so_' + k, f(S[k])); } $('[data-row=cg]').hidden = $('[data-row=isa]').hidden = S.ac === 'u2';
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#slowBtn').textContent = S.slow === 1 ? '1×' : '½×'; $('#slowBtn').setAttribute('aria-pressed', S.slow !== 1); $('#restartBtn').hidden = $('#tOut').hidden = $('#slowBtn').hidden = set; $('#timebar').hidden = ch;
  $('#inst').hidden = ch; $('#inst').classList.toggle('nar', S.view === 'env'); $('#ctl').hidden = !isTask() || ch || S.phase === 'done'; if (isTask()) { $('#cvM').textContent = mach(SIM.tM, SIM.ac === 'u2' ? 3 : 2); $('#cvF').textContent = flS(SIM.tFt); $('#cvB').textContent = Math.abs(SIM.tB) + '°' + (SIM.tB ? SIM.tB > 0 ? ' R' : ' L' : ''); }
  setOut('#resBox', resHtml()); if (LES) LES.refresh(); uiDirty = true;
}
$('#specs').innerHTML = [['41,000 ft', 'Aerodynamic ceiling, 78 t'], ['35,500 ft', 'The same with 1.3 g'], ['FL391', 'Certified limit in the model'], ['M .82 / 350 kt', 'MMO / VMO'], ['1.3 g = 40°', 'Usual buffet margin'], ['+10 % mass', 'About −2,000 ft of ceiling'], ['500 ft/min', 'Service ceiling of a jet'], ['18 kt', 'U-2A window at 70,000 ft']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Grösse ---------- */
function setPx() { const h = stage.clientHeight || 1; PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); setPx(); BDK = ''; if (Math.abs(a0 - camera.aspect) > 0.1) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize); new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function frame(now, dt) {
  advance(dt); if (S.view === 'chart') board(); const s = cur(); WPOS.set(S.view === 'chart' ? (now / 1000 * 230) % 1e6 : s.x, s.h, 0); placeAc(s, now); placeWorld(false); skyU.uTop.value.set(s.h > 15000 && !isDark() ? '#0b2f7a' : TH.top);
  if (S.view === 'win') WIN.draw(s, now, dt); else if (S.view === 'env') ENV.draw(s); else if (S.view === 'wing') SEC.draw(s, now, dt);
  if (S.view !== 'chart') controls.update(); else camera.lookAt(controls.target); shiftView(dt); if (camera.position.y < 3 - WPOS.y) camera.position.y = 3 - WPOS.y;
  if (now - lastUi > 70 || uiDirty) { lastUi = now; uiDirty = false; updTexts(s); if (S.view !== 'chart') { drawInst(s); setOut('#sub', subHtml(s)); } setOut('#tOut', S.src === 'set' ? '' : Math.floor(s.t) + ' s' + (warp() > 1 ? ' · ×' + warp() : '')); if (!$('[data-panel=env]').hidden) setOut('#vals', valHtml(SIM)); }
  renderer.render(scene, camera); updLabels(); updCall(now);
}
function tick(now) { if (!window.__stop) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Los ---------- */
themeHooks.push(() => { skyU.uBot.value.copy(skyU.uHor.value); groundU.uFog.value.copy(skyU.uHor.value); });   // aus grosser Höhe: kein Streifen zwischen Boden und Himmel
applyTheme(); setPose({}, true); buildLessons(); let ready = false;
function onTab(n) {
  if (!ready) return; if (n === 'env') { if (S.src !== 'set') setPose(takeNow()); if (S.view === 'chart') go('env'); } else if (n === 'fly') { if (!isTask()) startTask('turb'); if (S.view === 'chart' || S.view === 'wing') go('win'); } else if (n === 'chart') { S.ch.hide = false; if (S.view !== 'chart') showBoard({}); BDK = ''; } else if (n === 'practice') prStart();
  if (n === 'lessons' && S.ch.hide) { S.ch.hide = false; BDK = ''; } syncUi();
}
Rahmen.init({ onTab, onLayout: resize }); resize(); go('win', true); ready = true; syncUi();
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
