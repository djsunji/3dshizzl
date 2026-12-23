// Start: Zeit, Ansagen, Beschriftungen, Kameras, Werte oben rechts, Menüs, Grösse, Bildschleife.

/* ---------- Zeit ---------- */
let callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4200); }
function advance(dt) {
  step(se, dt * S.rate); const P_ = se.path, l = lonAt(nmOf(se)); if (!P_.length || Math.abs(P_[P_.length - 1][0] - l) > 0.03 || Math.abs(P_[P_.length - 1][1] - se.fl) > 0.5) { P_.push([l, se.fl]); if (P_.length > 900) P_.shift(); }
  while (se.say.length) { const q = se.say.shift(); if (!S.quiz) say(q.c, q.a, q.b, q.ms); }
}

/* ---------- Beschriftungen im Bild ---------- */
const eLab = (t, small, c, get, show, pr) => label(t, small, c, get, () => !inAc() && S.view !== 'atc' && show() && front(get()), pr), sup = (k, f) => () => { const s = SITE[k]; return s.p.clone().addScaledVector(V(...s.u), s.g.scale.y * f); };
const onHop = (m, k) => m.hops.some(h => h === 'gs' && k === 'v:' + (m.gs && m.gs.n) || h === 'gs' && k === 'h:' + (m.gs && m.gs.n) || h === 'ges' && k === 'ges:' + m.med || h === 'hub' && k === 'hub:' + hubK(m));
eLab('A321neo', 'RDY321', '#ffffff', () => OAC.userData.p.clone().addScaledVector(OAC.userData.u, OAC.userData.s * (S.view === 'near' ? 9 : 6)), () => true, 1);
for (const q of UNITS) eLab(q.id, q.n, COL.up, sup('u:' + q.id, 1), () => SITE['u:' + q.id].g.visible, 2);
for (const g of VGS) eLab(g.n, 'VHF station', COL.dn, sup('v:' + g.n, 1.6), () => SITE['v:' + g.n].g.visible && (S.cov === 'vhf' || packs().some(m => onHop(m, 'v:' + g.n)) || se.pm && se.pm.x.g === g), 5);
for (const g of HGS) eLab(g.n, 'HF station', '#c79bff', sup('h:' + g.n, 1.6), () => SITE['h:' + g.n].g.visible, 4);
for (const k of ['geo', 'iri']) eLab(GES[k].n, 'satellite ground station', '#ffd23f', sup('ges:' + k, 1.5), () => SITE['ges:' + k].g.visible, 4);
eLab('Network computer', 'FANS', '#7be08a', sup('hub:FANS', 1.1), () => se.act ? netOf(se.act) === 'FANS' : true, 5); eLab('Network router', 'ATN', '#7be08a', sup('hub:ATN', 1.1), () => !!se.act && netOf(se.act) === 'ATN', 5); eLab('Airline operations', '', COL.aoc, sup('ops', 1), () => !!se.aoc, 3);
label('Geostationary satellite', '35,786 km', '#ffd23f', () => GEOM[0].position, () => S.view === 'earth' && GEOM[0].visible, 2); eLab('30° West', '', '#ffd23f', () => gv(oDir(UNITS[4].b), ALTH), () => S.view === 'near' && se.M.some(m => m.k === 'cond'), 2);
eLab('North Atlantic', 'FL290 to FL410: FANS 1/A', '#ffd23f', () => gv(uv(49, -36), 0.3), () => S.cov === 'rule', 1); eLab('Europe', 'above FL285: ATN B1', '#35c8ff', () => gv(uv(47, 14), 0.3), () => S.cov === 'rule', 1);
const PKL = eLab('Message', '', COL.up, () => PKM ? PKM.p : V(0, 0, 0), () => !!PKM, 0); PKL.d.dataset.arKeep = '1';
for (const [t, k, s, c] of [['Data link computer', 'atsu', 'ATSU', bc.atsu], ['SATCOM antenna', 'sat', '', bc.sdu], ['VHF antenna', 'vhf', 'VHF 3', bc.vdr], ['HF antenna', 'hf', 'in the fin', bc.hfr], ['DCDU', 'dcdu', 'messages with ATC', '#ffffff'], ['VHF 3 radio', 'vdr', '', bc.vdr], ['SATCOM unit', 'sdu', '', bc.sdu], ['HF radio', 'hfr', '', bc.hfr], ['MCDU', 'mcdu', 'logon, requests, airline', '#ffffff'], ['Flight management', 'fms', 'position, route', bc.fms]]) label(t, s, c, () => BOX[k].clone().sub(CG), () => S.view === 'board', /antenna|computer|DCDU/.test(t) ? 1 : 4);
for (const [t, a, s] of [['DCDU', 'dcdu', 'tap to look'], ['MCDU', 'mcdu', 'tap to look'], ['ATC MSG', 'atc', 'flashes']]) label(t, s, '#5cc8ff', () => AN[a].p.clone().add(V(0, 0.055, 0)), () => S.view === 'seat', 2);

/* ---------- Kameras ---------- */
const VIEWS = [['route', 'Route', 'Route'], ['near', 'Close-up', 'Close'], ['earth', 'Earth', 'Earth'], ['board', 'On board', 'Board'], ['seat', 'Cockpit', 'Seat'], ['dcdu', 'DCDU', 'DCDU'], ['mcdu', 'MCDU', 'MCDU'], ['atc', 'Controller', 'ATC']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$('#camSeg').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) { go(b.dataset.v); syncUi(); } });
function shift(c, k, m) { const D = c.p.distanceTo(c.t), fw = c.t.clone().sub(c.p).normalize(), rt = fw.clone().cross(camera.up).normalize(), s = rt.clone().multiplyScalar((phone() ? 0 : k) * D * PX.k).addScaledVector(rt.clone().cross(fw), (m || 0) * (phone() ? 0.5 : 1) * D * PX.k); return { t: c.t.clone().add(s), p: c.p.clone().add(s) }; }
const slerpU = (a, b, t) => V(...a).multiplyScalar(1 - t).addScaledVector(V(...b), t).normalize();
function camPose(id) {
  const as = camera.aspect, f = Math.max(phone() ? 1.1 : 1, 1.3 / Math.max(0.55, as)), look = (t, n, d, dy, up) => ({ t: t.clone().add(V(0, dy || 0, 0)), p: t.clone().addScaledVector(n, d).add(V(0, (dy || 0) + (up || 0), 0)) });
  if (id === 'board') return shift({ t: PW(19, 4.4, 0), p: PW(19, 4.4, 0).add(V(17, 13, -32).normalize().multiplyScalar(45 * f)) }, 0, 10);
  if (id === 'seat') return { t: AN.dcdu.p.clone().add(V(0.25, 0.16, -0.02)), p: PW(3.72, 4.95, -0.34) };
  if (id === 'dcdu') return look(AN.dcdu.p, AN.dcdu.n, 0.235 * Math.max(1, 1.25 / as), phone() ? 0.005 : -0.012, 0.03);
  if (id === 'mcdu') return look(AN.mcdu.p, AN.mcdu.n, 0.27 * Math.max(1, 1.2 / as), -0.02, 0);
  const u = V(...acU()), fw = V(...oDir(nmOf(se) + 3, se.off)).sub(V(...oDir(nmOf(se) - 3, se.off))).normalize(), rt = fw.clone().cross(u), south = V(0, -1, 0).addScaledVector(u, u.y).normalize();
  if (id === 'near') { const D = 13 * f; return shift({ t: u.clone().multiplyScalar(RG + 0.2).addScaledVector(fw, 0.3), p: u.clone().multiplyScalar(RG).addScaledVector(u, D * 0.62).addScaledVector(rt, D * -0.7).addScaledVector(fw, -D * 0.38) }, 10, -45); }
  if (id === 'pole') { const d = uv(72, -20); return { t: V(0, 8, 0), p: V(...d).multiplyScalar(255 * f) }; }
  if (id === 'earth') { if (se.eq.sat === 'iri' || S.cov === 'iri') { const d = V(...uv(34, -26)); return shift({ t: V(0, 0, 0), p: d.multiplyScalar(265 * f) }, 20, 10); } const s = V(...GEOU[0]), e = V(...uv(0, 36)); return { t: s.clone().multiplyScalar(RG * GEOR * 0.46), p: s.clone().multiplyScalar(RG * GEOR * 0.46).add(e.multiplyScalar(0.72).add(V(0, 0.6, 0)).normalize().multiplyScalar(560 * f)) }; }
  if (S.cov) { const m = V(...uv(S.cov === 'hf' ? 44 : 47, S.cov === 'hf' ? -34 : S.cov === 'rule' ? -20 : -28)); return shift({ t: m.clone().multiplyScalar(RG * 0.86), p: m.clone().multiplyScalar(RG).add(m.clone().addScaledVector(V(0, -1, 0), 0.35).normalize().multiplyScalar((S.cov === 'hf' ? 118 : 88) * f)) }, 20, 15); }
  const q = unitOf(se.act) || unitAt(nmOf(se)), nx = nextOf(q.id), d = V(...acU()).distanceTo(V(...q.u)) * RG, m = slerpU(acU(), q.u, 0.42), D = Math.max(26, d * 1.75 + 12) * f, so = V(0, -1, 0).addScaledVector(m, m.y).normalize(); void nx;
  return shift({ t: m.clone().multiplyScalar(RG), p: m.clone().multiplyScalar(RG).add(m.clone().addScaledVector(so, 0.85).normalize().multiplyScalar(D)) }, -20, -55);
}
const noInst = () => !S.ins || inAc() || S.ins === 'lad' && !se.M.some(m => m.lat);
let tw = null, lastA = null, wasC = null;
function go(id, instant) {
  if (!VIEWS.some(v => v[0] === id) && id !== 'pole') id = 'route'; const was = S.view, sw = wasC === null || wasC !== CK_V.includes(id); S.view = id; const ck = inAc(); wasC = ck; const scr = id === 'atc'; stage.classList.toggle('on-scope', scr); stage.classList.toggle('on-dsp', id === 'dcdu' || id === 'mcdu'); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
  if (ck) setCkView(id); $('#inst').hidden = noInst(); setOut('.src', ck ? '' : 'Earth: NASA Blue Marble');
  renderer.outputEncoding = ck ? T.sRGBEncoding : T.LinearEncoding; renderer.toneMapping = ck ? T.ACESFilmicToneMapping : T.NoToneMapping; renderer.toneMappingExposure = 1.05;
  camera.fov = id === 'seat' ? 58 : 40; camera.near = ck ? id === 'board' ? 0.5 : 0.02 : 0.5; controls.minDistance = ck ? id === 'board' ? 6 : 0.1 : 6; controls.maxDistance = ck ? id === 'board' ? 90 : id === 'seat' ? 1.6 : 0.7 : 900; controls.maxPolarAngle = Math.PI; controls.enablePan = !ck || id === 'board'; camera.updateProjectionMatrix(); setPx();
  if (scr) { SCH.open(); return; } if (SCH.on) SCH.close(); if (!ck) stepErde(); const c = camPose(id); lastA = acP(); camera.up.set(0, 1, 0);
  if (instant || sw || was === 'atc' || ck && (was === 'board' || id === 'board') || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); controls.update(); tw = null; } else tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), p1: c.p, t1: c.t };
  dirty = true;
}
function followCam() { if (S.view !== 'near') return; const an = acP(); if (tw) { const c = camPose('near'); tw.p1 = c.p; tw.t1 = c.t; } else if (lastA) { const d = an.clone().sub(lastA); if (d.length() > 6) { go('near'); return; } camera.position.add(d); controls.target.add(d); } lastA = an; }

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls) => `<tr><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
function hudHtml() { const l = lonAt(nmOf(se)), p = se.pm, d = se.tgt - se.fl; return [row('Position', Math.abs(l).toFixed(1) + '° ' + (l < 0 ? 'W' : 'E')), row('Level', se.fl < 1 ? 'on the ground' : FLs(se.fl) + (Math.abs(d) < 0.05 ? '' : d > 0 ? ' ↑' : ' ↓')), row('Current unit', se.act ? se.act + ' ' + unitOf(se.act).n : 'none', se.act ? 'ok' : 'bad'), se.nxt ? row('Next unit', se.nxt + (se.inact ? ', ready' : ' …')) : '', row('Link', p ? MED[p.k].s : 'none', p ? 'ok' : 'bad')].join(''); }
const callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<b>${k.s}</b><small>${k.b}</small>` : ''; }
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menü «Links» und «Talk» ---------- */
const pick = (id, f) => $(id).addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; f(b.dataset.k); syncUi(); });
pick('#covSeg', k => { S.cov = k; go('route'); }); pick('#satSeg', k => { se.eq.sat = CFG.sat = k; });
for (const k of ['vhf', 'hf']) $('#' + k + 'Btn').addEventListener('change', e => { se.eq[k] = CFG[k] = e.target.checked ? 1 : 0; syncUi(); });
$('#posSl').addEventListener('input', e => { Object.assign(CFG, { nm: +e.target.value, on: true, fl: 350, kt: 450 }); restart(); S.last = ''; if (inAc() || S.view === 'atc') go('route'); else if (S.view === 'near') go('near', true); syncUi(); });
for (const id of ['#lnkBtns', '#upBtns', '#dnBtns', '#cnBtns', '#aocBtns']) pick(id, k => act(k));
pick('#insSeg', k => { S.ins = k; if (inAc()) go('route'); else $('#inst').hidden = noInst(); }); $('#autoBtn').addEventListener('change', e => { se.auto = CFG.auto = e.target.checked ? 12 : 0; if (se.auto) openUp(se).forEach(m => at(se, 4, () => { if (m.stat === 'open') respond(se, m, OPT[m.need][0]); })); syncUi(); });
document.addEventListener('click', e => { const b = e.target.closest('[data-ans]'); if (b) { answerM(b.dataset.ans); syncUi(); } });

/* ---------- Bedienung ---------- */
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#rateBtn').addEventListener('click', () => { S.rate = [1, 4, 10, 20].find(r => r > S.rate) || 1; syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
let dn0 = null; const nxy = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2]; };
function hitAt(x, y) { if (!CK_V.slice(1).includes(S.view)) return null; const k = pickKey(x, y); if (k === 'MCDU') { const c = mcAt(x, y); return S.view === 'seat' ? { v: 'mcdu' } : c ? { c } : S.view === 'mcdu' ? null : { v: 'mcdu' }; } return k ? S.view === 'seat' && k !== 'ATC' ? { v: 'dcdu' } : { d: k } : null; }
cv.addEventListener('pointerdown', e => { dn0 = [e.clientX, e.clientY]; });
cv.addEventListener('pointerup', e => { if (!dn0 || Math.hypot(e.clientX - dn0[0], e.clientY - dn0[1]) > 6) return; tap(...nxy(e)); });
function tap(x, y) { const h = hitAt(x, y); if (!h) return; if (h.v) go(h.v); else if (h.c) act(h.c); else { dcKey(h.d); if (h.d === 'ATC' && S.view === 'seat') go('dcdu'); } syncUi(); }
cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !e.buttons && CK_V.slice(1).includes(S.view)) cv.style.cursor = hitAt(...nxy(e)) ? 'pointer' : ''; });
function syncUi() {
  const pr = (id, v) => $$(id + ' [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(v))); pr('#covSeg', S.cov); pr('#satSeg', se.eq.sat); pr('#insSeg', S.ins); $('#vhfBtn').checked = !!se.eq.vhf; $('#hfBtn').checked = !!se.eq.hf; $('#autoBtn').checked = !!se.auto; $$('#upBtns button').forEach(b => { b.disabled = !se.act; });
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate); $('#inst').hidden = noInst(); legend(); dcK = mcK = ''; fillM(); if (LES) LES.refresh(); dirty = true;
}
function legend() { const c = S.cov, it = []; if (c && c !== 'rule') it.push([MED[c].c, 'Covered'], ['#ff4656', 'Not covered']); if (!inAc()) { if (se.act || se.M.length) it.push([COL.up, 'Uplink'], [COL.dn, 'Downlink'], [COL.svc, 'Connection']); if (se.aoc) it.push([COL.aoc, 'Airline message']); } $('#legend').hidden = !it.length; $('#legend').innerHTML = it.map(([q, n]) => `<span><i style="--c:${q}"></i>${n}</span>`).join(''); }
function buildInfo() { $('#specs').innerHTML = [['VHF ACARS', '2,400 bit/s'], ['VDL Mode 2', '31,500 bit/s'], ['ATN, answer within', '100 s'], ['RCP 240', '240 s (99.9 %), 210 s (95 %)'], ['Europe', 'above FL285'], ['North Atlantic', 'FL290 to FL410'], ['Oceanic logon', '15 to 45 min before'], ['Iridium', '66 satellites, 780 km'], ['Geostationary', '35,786 km']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse ---------- */
function setPx() { const h = stage.clientHeight || 1; PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); setPx(); dirty = true; }
window.addEventListener('resize', resize);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0, rpT = -9;
function render(now, dt) {
  updCall(now); drawInst(); if (SCH.on) { stepErde(); SCH.draw(); return; }
  if (tw) { const u = clamp((now - tw.s) / 1300, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; followCam(); if (tw) { camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (!inAc()) { const m = Math.max(RG + 5, lerp(tw.p0.length(), tw.p1.length(), e)); if (camera.position.length() < m) camera.position.setLength(m); } camera.lookAt(controls.target); if (u >= 1) tw = null; } } else { followCam(); controls.update(); }
  if (inAc()) { se.lk = linksAt(nmOf(se), se.off, se.fl * 100, se.t); se.pm = pickMed(se, se.act ? netOf(se.act) : 'FANS'); drawCk(now); if (S.play) stepBoard(dt); renderer.render(ckS, camera); updLabels(); return; }
  if (camera.position.length() < RG + 2.5) { camera.position.setLength(RG + 2.5); camera.lookAt(controls.target); }
  stepErde(); if (now - rpT > 400) { rpT = now; const n = nmOf(se); if (n - se.nm0 > 1) tubeGeo([{ p: [...Array(25)].map((_, i) => gv(oDir(lerp(se.nm0, n, i / 24), se.off * i / 24), ALTH + 0.02)), c: '#ff5aa0', a: 0.95 }], RPAST.geometry); RPAST.visible = n - se.nm0 > 1; }
  if (PKM) setLabel(PKL, shortOf(PKM.m), Math.round(se.t - PKM.m.t0) + ' s'); renderer.render(scene, camera); updLabels();
}
function tick(now) {
  if (!window.DLK_STOP) requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) advance(dt); render(now, dt);
  if (now - lastUi > 200) { lastUi = now; const hh = hudHtml(), h = $('#hudTab'); if (h._h !== hh) { h._h = hh; h.innerHTML = hh; } fillM(); const p = $('#posSl'); if (document.activeElement !== p) p.value = nmOf(se); setOut('#posOut', Math.abs(lonAt(nmOf(se))).toFixed(1) + '° ' + (lonAt(nmOf(se)) < 0 ? 'W' : 'E')); const w = se.act + '|' + se.nxt + '|' + !!se.aoc + '|' + se.M.some(m => m.lat); if (w !== S.w) { S.w = w; syncUi(); } }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
skyU.uHigh.value = 0.45; $('#posSl').max = Math.floor(O.nm); restart(); buildInfo(); applyTheme(); resize(); buildLessons();
let tabN = 'lessons';
Rahmen.init({ onTab: n => { const from = tabN; tabN = n; if (n === 'lessons' && from !== 'lessons' && LES && LES.current >= 0) { QZ.saved = null; S.quiz = null; setupLesson(LES.current); } if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (S.quiz || QZ.saved) { quizOff(); go('route'); syncUi(); } fillM(); dirty = true; }, onLayout: resize });
if (LES.current < 0) { S.cov = ''; S.ins = 'lad'; restart(); go('route', true); one('up:climb'); }
syncUi(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
$('#load').classList.add('done'); requestAnimationFrame(t => { last = t; tick(t); });
