// Start: Flug oder Standbild abspielen, Beschriftungen, Kameras, Werte oben rechts, Menüs «Signal», «Flight» und «Load»,
// hell/dunkel, Grösse, Bildschleife.

/* ---------- Ablauf ---------- */
let callMsg = null, callT = 0, tkSt = '';
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 5000); }
function acUpdate() { S.ac = pos(S.reg ? 'still' : S.scn, S.t, S); }
function advance(dt) {
  S.clk += dt; if (!isFlight()) { acUpdate(); return; }
  if (S.t >= flEnd() - 0.01) { S.hold = (S.hold || 0) + dt; if (S.hold > 3) { startAt(...S.from); go(S.view); } return; }
  S.hold = 0; S.t = Math.min(flEnd(), S.t + dt * S.rate); acUpdate();
}
// Ansagen: Suche, Einrasten, Gedächtnis; Frequenz ohne Antwort
function events() { if (S.reg || S.aux !== 'strobe') { tkSt = ''; return; } if (TK.st !== tkSt) { if (tkSt) { if (TK.st === 'mem') say('amber', 'Receiver', 'No replies: memory carries on', 9000); else if (TK.st === 'search') { if (tkSt === 'mem') say('red', 'Receiver', 'Memory over: searching again'); else say('amber', 'Receiver', 'Searching for own replies'); } else say('green', 'Receiver', tkSt === 'mem' ? 'Replies are back' : 'Own replies found: locked on'); } tkSt = TK.st; } }

/* ---------- Beschriftungen im Bild ---------- */
const out = () => !inCab(S.view), far = () => out() && !near(S.view) && !S.reg;
const up = (p, h) => V(p.x, Y(p.ft) + h, p.z), midP = (a, b, u) => a.clone().lerp(b, u === undefined ? 0.5 : u);
label('A321neo', '', '#d6246e', () => (S.reg ? ownReg().add(V(0, 0.6, 0)) : OWN.position.clone().add(V(0, 0.012 * OWN.scale.x, 0))), () => (S.reg ? S.los : far() && S.view !== 'chase'), 1);
label('Waldau VOR/DME', '', COL.rep, () => (S.reg ? V(0, 1.2, 0) : up(STN.WAL, near(S.view) ? 0.003 : 0.02)), () => S.reg || (out() && S.st === 'WAL' && !near(S.view)), 1);
label('ILS DME', '', COL.rep, () => up(STN.IWAL, 0.012), () => S.st === 'IWAL' && out(), 2);
label('Threshold', '', '#64748b', () => V(THR27.x, Y(THR_FT) + 0.16, -0.09), () => S.scn === 'app' && far(), 3);
for (const n of [2, 4, 6]) label(n + ' NM', '', '#64748b', () => { const x = THR27.x + n * NMK; return V(x, Y(THR_FT) + (n * NMK + 0.291) * Math.tan(3 * DEG), 0); }, () => S.scn === 'app' && far(), 5);
label('Berg DME', '', COL.brg, () => up(STN.BRG, 0.03), () => S.dd && far(), 2);
label('DME antenna', '', COL.rep, () => V(STN.WAL.x + 0.0186, WALY + 0.0105, STN.WAL.z - 0.0012), () => S.view === 'sta', 1);
label('VOR antennas', '', COL.gr, () => V(STN.WAL.x - 0.0067, WALY + 0.0058, STN.WAL.z), () => S.view === 'sta', 2);
label('Reflecting slope', '', COL.bad, () => mirP().add(V(0, 0.05, 0)), () => S.echo && far(), 2);
label('Slant range', '', COL.sl, () => midP(nose(), SP(S.st)), () => S.tri && far(), 2);
label('Over the ground', '', COL.gr, () => midP(foot(), SP(S.st)), () => S.tri && far() && groundNm(S.ac, stn()) > 0.6, 3);
label('Height', '', COL.ht, () => midP(nose(), foot()), () => S.tri && far(), 3);
label('Ground speed', '', '#94a3b8', () => SPD.userData.tip || nose(), () => S.spd && far() && !!SPD.userData.tip, 3);
label('Seen by the DME', '', COL.rep, () => SPD.userData.t2 || nose(), () => S.spd && far() && S.scn === 'pass' && RX.kt > 60 && !!SPD.userData.t2, 3);
const lbCut = label('90°', '', '#4ade80', () => CUT.userData.mid || nose(), () => S.dd && far() && !!CUT.userData.mid, 2);
OTHERS.forEach((o, i) => label('Other aircraft', '', COL.oth, () => othPos(i).add(V(0, 0.4, 0)), () => S.crowd && far(), 4));
label('No signal here', '', COL.bad, () => rP(170 * NMK, LSB, 1.3), () => S.reg && S.los, 2);
for (const n of [100, 200]) label(n + ' NM', '', '#64748b', () => rP(n * NMK, S.los ? 112 : 180, 1.1), () => S.reg, 5);
for (const fl of [100, 200, 300, 400]) label('FL' + fl, '', '#64748b', () => rP(213 * NMK, LSB, fl * 100 * FTK), () => S.reg && S.los && S.view !== 'regt', 6);
function syncLabels() { const al = cutAng(S.ac, STN.WAL, STN.BRG); setLabel(lbCut, Math.round(al) + '°', ''); lbCut.d.style.setProperty('--c', ddOk(al) ? '#4ade80' : COL.bad); }

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['chase', 'Behind', 'Behind'], ['pilot', 'Pilot', 'Pilot'], ['side', 'Side', 'Side'], ['top', 'Map', 'Map'], ['sta', 'Station', 'Station'], ['reg', 'Region', 'Region'], ['regs', 'Side', 'Side'], ['regt', 'Map', 'Map']];
const viewOk = v => regV(v) === S.reg;
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
function phone() { return matchMedia('(max-width:820px)').matches; }
const apos = () => V(S.ac.x, Y(S.ac.ft), S.ac.z);
// Punkte, die im Bild sein müssen
function mustSee(id) {
  if (S.reg) { const L = []; if (id === 'regs') { L.push(rP(0, LSB, -0.4), rP(213 * NMK, LSB, 14), rP(213 * NMK, LSB, -0.6)); return L; } for (let a = 0; a < 360; a += 30) L.push(rP(400, a, 0)); L.push(V(0, 1, 0)); return L; }
  const L = [apos(), SP(S.st)], a = S.ac; if (S.crowd) OTHERS.forEach((_, i) => L.push(othPos(i))); if (S.echo) L.push(mirP()); if (S.dd) L.push(SP('BRG')); if (S.tri) L.push(foot());
  if (S.scn === 'app') { L.length = 0; L.push(apos(), V(THR27.x - 0.5, Y(THR_FT), 0), V(THR27.x, Y(THR_FT) + 0.16, 0)); } if (S.scn === 'pass' && id !== 'side') L.push(V(STN.WAL.x, Y(a.ft), STN.WAL.z - 7.4));
  if (S.ring && !S.tri && id === 'top') { const s = stn(), R = Math.hypot(a.x - s.x, a.z - s.z); for (let q = 0; q < 360; q += 45) L.push(V(s.x + R * Math.cos(q * DEG), Y(a.ft), s.z + R * Math.sin(q * DEG))); }
  return L;
}
function box() { const B = new T.Box3().setFromPoints(mustSee(S.view)), c = B.getCenter(V(0, 0, 0)), z = B.getSize(V(0, 0, 0)); return { x: c.x, y: c.y, z: c.z, r: Math.max(S.scn === 'app' ? 0.7 : 2, Math.hypot(z.x, z.z) * 0.55) }; }
function anchor(v) { if (v === 'chase' || inCab(v)) return apos(); if (v === 'sta') return V(STN.WAL.x + 0.004, WALY + 0.0045, STN.WAL.z); if (v === 'regs') return rP(108 * NMK, LSB, 3); if (regV(v)) return V(0, -3, 0); const b = box(); return V(b.x, b.y, b.z); }
const fitCam = new T.PerspectiveCamera();
// Verschiebt und vergrössert den Ausschnitt, bis alles in der freien Fläche neben Anzeigen und Ansichtsleiste liegt
function fit(c, id) {
  const w = stage.clientWidth, h = stage.clientHeight, ph = phone(), P = mustSee(id), ins = S.inst && !S.quiz ? $('#inst') : null, ih = ins && !ins.hidden ? ins.offsetTop + ins.offsetHeight : 40, sb = $('#camSeg'), bot = h - (sb.offsetHeight ? sb.offsetHeight + (ph ? 62 : 44) : 24);
  let top = ih + 40, le = ph ? 34 : 84; const ri = w - (ph ? 46 : 84); if (bot - top < h * 0.3) top = bot - h * 0.3;
  // Karten sind etwa quadratisch: neben den Anzeigen ist oft mehr Platz als darunter
  if ((id === 'regt' || (id === 'top' && S.ring)) && !ph && ins && !ins.hidden) { const l2 = ins.offsetLeft + ins.offsetWidth + 60; if (Math.min(ri - l2, bot - 70) > Math.min(ri - le, bot - top)) { le = l2; top = 70; } }
  fitCam.fov = camera.fov; fitCam.aspect = w / h; fitCam.near = 0.01; fitCam.far = 500; fitCam.updateProjectionMatrix();
  const d0 = c.p.distanceTo(c.t);
  for (let k = 0; k < 7; k++) {
    fitCam.position.copy(c.p); fitCam.up.set(0, 1, 0); fitCam.lookAt(c.t); fitCam.updateMatrixWorld(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const q of P) { const v = q.clone().project(fitCam); if (v.z > 1) { x0 = -w; x1 = 2 * w; continue; } const x = (v.x + 1) / 2 * w, y = (1 - v.y) / 2 * h; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const s = clamp(Math.max((x1 - x0) / (ri - le), (y1 - y0) / (bot - top)), 0.75, 1.6), d = c.p.clone().sub(c.t); c.p.copy(c.t).addScaledVector(d, Math.max(s, d0 * 0.8 / d.length()));
    const e = fitCam.matrixWorld.elements, z = d.length() * PX.k, dx = ((x0 + x1) / 2 - (le + ri) / 2) * z, dy = ((y0 + y1) / 2 - (top + bot) / 2) * z, o = V(e[0], e[1], e[2]).multiplyScalar(dx).addScaledVector(V(e[4], e[5], e[6]), -dy); c.p.add(o); c.t.add(o);
  }
  return c;
}
function camPose(id) { return id === 'chase' || inCab(id) || near(id) ? camPose0(id) : fit(camPose0(id), id); }
function camPose0(id) {
  const as = Math.max(0.5, camera.aspect), f = Math.max(phone() ? 1.15 : 1, 1.25 / as), a = S.ac, t = anchor(id);
  if (id === 'chase') { const d = dirT(a.trk), n = dirT(a.trk + 90), b = 0.17 * f; return { t: t.clone().add(V(d.x * 0.3, 0.004, d.z * 0.3)), p: t.clone().add(V(-d.x * b + n.x * b * 0.3, 0.05 * f, -d.z * b + n.z * b * 0.3)) }; }
  if (inCab(id)) { const d = dirT(a.trk), hx = TYPES.a321.len * 0.46, e = V(a.x + d.x * hx, Y(a.ft) + 0.004, a.z + d.z * hx), dn = S.scn === 'app' ? 3 : 4; return { p: e, t: e.clone().add(V(d.x * 2, -2 * Math.tan(dn * DEG), d.z * 2)) }; }
  if (id === 'sta') return { t, p: t.clone().add(V(0.022, 0.014, 0.058).multiplyScalar(f)) };
  if (id === 'reg') return { t, p: t.clone().add(V(0.12, 0.72, 0.95).normalize().multiplyScalar(100 * f)) };
  if (id === 'regt') return { t, p: t.clone().add(V(0, 105 * f, 0.05)) };
  if (id === 'regs') return { t, p: t.clone().add(V(-4, 9, 62 * f)) };
  const r = box().r * f;
  if (id === 'top') return { t, p: t.clone().add(V(0, r * 2.4, 0.02)) };
  if (id === 'side') { const s = SP(S.st), w = S.scn === 'app' ? V(0, 0, 1) : V(-(a.z - s.z), 0, a.x - s.x), n = w.lengthSq() < 0.5 ? V(0, 0, 1) : w.normalize(); if (n.z < 0) n.negate(); return { t, p: t.clone().addScaledVector(n, r * 2.3).add(V(0, r * 0.3, 0)) }; }
  return { t, p: t.clone().add(V(0.3, 0.62, 0.78).normalize().multiplyScalar(r * 2.4)) };
}
let lastReg = false, userCam = false, fitK = '', tw = null, lastAnchor = null, lastTrk = 0, lastR = 0;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
const boxR = v => (v === 'over' || v === 'side' || v === 'top' ? box(v).r : 1);
const fitKey = () => stage.clientWidth + 'x' + stage.clientHeight + ',' + ($('#inst').hidden ? 0 : $('#inst').offsetHeight);
function go(id, instant) {
  if (!viewOk(id)) id = S.reg ? 'reg' : 'over';
  S.view = id; userCam = false; drawInst(); fitK = fitKey(); controls.enabled = !inCab(id); const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => { b.hidden = !viewOk(b.dataset.v); b.setAttribute('aria-pressed', b.dataset.v === id); }); showBtn(id); lastAnchor = anchor(id); lastTrk = S.ac.trk; lastR = boxR(id); camera.up.set(0, 1, 0); if (LES) LES.refresh();
  if (regV(id) !== lastReg) { instant = true; lastReg = regV(id); } if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); if (!inCab(id)) controls.update(); tw = null; dirty = true; visibility(); return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 }; visibility(); changed();
}
function followCam() {
  const an = anchor(S.view);
  if (tw) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; lastAnchor = an; lastTrk = S.ac.trk; lastR = boxR(S.view); return; }
  if (inCab(S.view)) { const c = camPose0(S.view); camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); camera.rotateZ(-S.ac.bank * DEG); lastAnchor = an; return; }
  if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; if (d.length() > (regV(S.view) ? 9 : 1.6)) { go(S.view); return; } camera.position.add(d); controls.target.add(d);
  if (S.view === 'chase') { const dh = w180(S.ac.trk - lastTrk) * DEG; lastTrk = S.ac.trk; if (dh) for (const q of [camera.position, controls.target]) q.sub(an).applyAxisAngle(V(0, 1, 0), -dh).add(an); }
  const r = boxR(S.view), k = r / (lastR || r); lastR = r; if (Math.abs(k - 1) > 1e-6) camera.position.sub(controls.target).multiplyScalar(k).add(controls.target);   // Ausschnitt wächst mit, der gewählte Zoom bleibt
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab');
const row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
const TITLE = () => (S.reg ? 'Region of Waldau' : S.slow ? 'Slow motion 1 : ' + fmt(S.slow) : S.scn === 'app' ? 'ILS approach 27' : stn().n);
function hudHtml() {
  const a = S.ac; if (S.reg) return S.los ? row('Distance', S.rd + ' NM') + row('Level', 'FL' + String(Math.round(S.rft / 100)).padStart(3, '0')) + row('Needed', fmt(minFt(S.rd, HS_FT)) + ' ft', 'ok', 1) + row('Signal', regSee() ? 'yes' : 'no', regSee() ? 'ok' : 'bad') : row('Aircraft', S.n) + row('Asked', fmt(LOAD.D) + ' /s', 'ok', 1) + row('Answered', LOAD.ok, 'ok') + row('No answer', LOAD.no, LOAD.no ? 'bad' : 'ok') + (LOAD.hid ? row('Below horizon', LOAD.hid, 'ok', 1) : '');
  let h = row('Slant range', nmT(slantNm(a, stn()))) + row('Over ground', nmT(groundNm(a, stn()))) + row('Altitude', fmt(Math.round(a.ft / 10) * 10) + ' ft'); if (isFlight()) h += row('Ground speed', Math.round(a.kt) + ' kt', 'ok', 1); if (S.dd) h += row('Cut angle', Math.round(cutAng(a, STN.WAL, STN.BRG)) + '°', ddOk(cutAng(a, STN.WAL, STN.BRG)) ? 'ok' : 'bad'); return h;
}
const callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT && !S.quiz ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k !== key) { callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; } const f = $('#inst'), y = f.hidden ? 8 : f.offsetTop + f.offsetHeight + 8; if (callEl._y !== y) { callEl._y = y; callEl.style.top = y + 'px'; } }
function setOut(id, v) { const e = $(id); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }

/* ---------- Menüs ---------- */
const on = (sel, f) => $$(sel).forEach(b => b.addEventListener('click', () => { f(b.dataset); S.play = true; syncUi(); }));
on('[data-act]', d => act(d.act));
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); if (S.reg) receive(-1); else if (!isFlight()) startAt('go', 0); acUpdate(); changed(); syncUi(); refit = performance.now() + 250; });
let refit = 0;
sl('#nmSl', v => { S.nm = v; }); sl('#ftSl', v => { S.ft = v; }); sl('#ft2Sl', v => { S.ft = v; }); sl('#nSl', v => { S.n = v; S.los = false; S.aux = 'load'; }); sl('#rdSl', v => { S.rd = v; }); sl('#rfSl', v => { S.rft = v * 100; });
$('#fSl').addEventListener('input', e => { S.f = Math.round((108 + e.target.value * 0.05) * 100) / 100; S.m = chanOf(S.f).m; S.aux = 'chan'; syncUi(); });
const SW = [['#crBtn', 'crowd'], ['#jitBtn', 'jit'], ['#staBtn', 'sta'], ['#sta2Btn', 'sta'], ['#triBtn', 'tri'], ['#ringBtn', 'ring'], ['#spdBtn', 'spd']];
for (const [id, k] of SW) $(id).addEventListener('change', e => { S[k] = e.target.checked; if (k === 'jit') S.aux = 'strobe'; if (k === 'crowd') go(S.view); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', RATES = [1, 2, 4, 6, 12];
function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#rateBtn').addEventListener('click', () => { S.rate = RATES[(RATES.indexOf(S.rate) + 1) % RATES.length]; syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
const openTool = (o, v) => { Object.assign(S, DEF, o); startAt(...(o.from || ['go', 0])); go(v); syncUi(); };
const TOOL = { signal: () => openTool({ nm: 10, ft: 9000, slow: 30000, aux: 'time' }, 'over'), flight: () => openTool({ scn: 'over', ft: 24000, from: ['go', 20], rate: 4, tri: true, aux: 'err' }, 'over'), load: () => openTool({ reg: true, n: 100, aux: 'load' }, 'reg') };
const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`;
function resTables() {
  const a = S.ac; if (tab0 === 'signal') { const d = slantNm(a, stn()), u = usOf(d, S.m); setOut('#sgTbl', tr('Time to the station', (d * USNM / 2).toFixed(1) + ' µs') + tr('Station waits', MODES[S.m].dl + ' µs') + tr('Time back', (d * USNM / 2).toFixed(1) + ' µs') + tr('Total', u.toFixed(1) + ' µs') + tr('Slant range', nmT(d), 'y')); }
  if (tab0 === 'flight') setOut('#flTbl', tr('DME reads', RX.nm === null ? 'searching' : nmT(RX.nm), 'y') + tr('Over the ground', nmT(groundNm(a, stn()))) + tr('Difference', nmT(slantNm(a, stn()) - groundNm(a, stn())), slantNm(a, stn()) - groundNm(a, stn()) > 0.5 ? 'n' : 'y') + tr('DME speed', Math.round(RX.kt) + ' kt') + tr('Ground speed', Math.round(a.kt) + ' kt'));
  if (tab0 === 'load') setOut('#ldTbl', S.los ? tr('Height needed', fmt(minFt(S.rd, HS_FT)) + ' ft') + tr('Largest range at this level', Math.round(losNm(HS_FT, S.rft)) + ' NM') + tr('Signal', regSee() ? 'received' : 'none', regSee() ? 'y' : 'n') : tr('Interrogations', fmt(LOAD.D) + ' per second') + tr('Replies', fmt(LOAD.rep) + ' per second') + tr('Random fillers', fmt(LOAD.squit) + ' per second') + tr('Without an answer', LOAD.no + ' aircraft', LOAD.no ? 'n' : 'y') + tr('Farthest served', Math.round(LOAD.far) + ' NM'));
}
function syncUi() {
  acUpdate(); if (S.reg) receive(-1); $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', lesActive(b.dataset.act))); $$('#camSeg [data-v]').forEach(b => { b.hidden = !viewOk(b.dataset.v); b.setAttribute('aria-pressed', b.dataset.v === S.view); });
  const c = chanOf(S.f), ftT = fmt(S.ft) + ' ft'; $('#nmSl').value = S.nm; setOut('#nmOut', S.nm + ' NM'); $('#ftSl').value = $('#ft2Sl').value = S.ft; setOut('#ftOut', ftT); setOut('#ft2Out', ftT); $('#fSl').value = Math.round((S.f - 108) / 0.05); setOut('#fOut', S.f.toFixed(2) + ' MHz · ' + c.n + c.m); $('#nSl').value = S.n; setOut('#nOut', String(S.n)); $('#rdSl').value = S.rd; setOut('#rdOut', S.rd + ' NM'); $('#rfSl').value = S.rft / 100; setOut('#rfOut', 'FL' + String(S.rft / 100).padStart(3, '0')); $('#losBox').hidden = !S.los; $('#nBox').hidden = S.los; $('#ft2Box').hidden = S.scn === 'app';
  for (const [id, k] of SW) $(id).checked = !!S[k];
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#rateBtn').hidden = !isFlight(); $('#timebar').hidden = S.reg; setOut('#rateBtn', '×' + S.rate); setOut('#hudT', TITLE());
  drawRegion(); drawInst(); resTables(); if (LES) { LES.refresh(); if (LES.current >= 0) lesAfter(); } visibility(); changed();
}
function visibility() {
  const it = []; if (S.ac && out() && !near(S.view)) {
    if (S.reg) { if (S.los) it.push([COL.rep, 'Signal received'], [COL.bad, 'Behind the horizon']); else if (S.n) { it.push([COL.rep, 'Answered']); if (LOAD.no) it.push([COL.bad, 'No answer']); if (LOAD.hid) it.push(['#94a3b8', 'Below the horizon']); } }
    else { if (S.link) it.push([COL.ask, 'Interrogation'], [COL.rep, 'Reply']); if (S.crowd) it.push([COL.oth, 'Other aircraft']); if (S.echo) it.push([COL.bad, 'Detour']); if (S.vor) it.push([COL.gr, 'Radial of the VOR']); if (S.ring) it.push([COL.path, 'Same distance']); if (S.dd) it.push([COL.path, 'Waldau ±0.2 NM'], [COL.brg, 'Berg ±0.2 NM']); }
  }
  const lg = $('#legend'); lg.hidden = !it.length || !!S.quiz; setOut('#legend', it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join(''));
}
function buildInfo() {
  $('#specs').innerHTML = [['Band', 'UHF, 960 to 1,215 MHz'], ['Channels', '252 (126 X, 126 Y)'], ['Between question and answer', '63 MHz'], ['Pulse length', '3.5 µs'], ['Pair spacing X', '12 µs / 12 µs'], ['Pair spacing Y', '36 µs / 30 µs'], ['Reply delay', 'X 50 µs, Y 56 µs'], ['One NM there and back', '12.36 µs'], ['Search', 'up to 150 per second'], ['Track', 'about 25 per second'], ['Memory', 'about 10 s'], ['Capacity', '2,700 replies/s, about 100 aircraft'], ['Identification', '1,350 Hz, about every 40 s'], ['Accuracy', '±0.2 NM (95 %)'], ['Range', 'line of sight, about 200 NM']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); dirty = true;
}
window.addEventListener('resize', resize);
function changed() { dirty = true; }
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
function haze() { const k = S.reg ? 0.0012 : inCab(S.view) || S.view === 'chase' ? 0.02 : Math.min(0.012, 0.45 / Math.max(1, camera.position.distanceTo(controls.target))); if (S.reg) scene.fog.density = k; else scene.fog.density += (k - scene.fog.density) * 0.12; skyU.uHazeC.value.set(TH.fog); }

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function render(now) {
  if (refit && now > refit) { refit = 0; if (!userCam && !inCab(S.view)) go(S.view); }
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    followCam(); if (tw) { camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; }
  } else { followCam(); if (!inCab(S.view)) controls.update(); }
  if (!S.reg) { const g = hAt(camera.position.x, camera.position.z) + (near(S.view) ? 0.002 : 0.02); if (!inCab(S.view) && camera.position.y < g) camera.position.y = g; }
  { const k = fitKey(); if (k !== fitK) { fitK = k; if (!userCam && !inCab(S.view)) { tw = null; go(S.view, true); } } }   // Bühne oder Anzeigen haben eine neue Grösse: Ausschnitt neu einpassen
  ENV.visible = !S.reg; TRAILM.visible = far() && isFlight();
  scaleAc(); placeAc(0); showSignals(); if (S.reg) drawRegion(); else { REG.visible = false; drawTrail(); TREES.step(camera.position, window.DME_STOP); waterU.uT.value = now / 1000; } CU.step(); haze();
  { const fp = near(S.view) ? anchor(S.view) : S.reg ? V(0, 0, 0) : OWN.position, nr = S.reg ? clamp(camera.position.length() * 0.05, 0.1, 5) : clamp(Math.min(camera.position.y - hAt(camera.position.x, camera.position.z), inCab(S.view) ? 9 : camera.position.distanceTo(fp)) * 0.05, 0.0009, 1.5); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); } }
  syncLabels(); renderer.render(scene, camera); updLabels(); updCall(now); drawInst();
}
function tick(now) {
  if (!window.DME_STOP) requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play) { advance(dt); placeAc(dt * S.rate); receive(dt); events(); spinFans(dt); } else acUpdate(); render(now);
  if (now - lastUi > 150) { lastUi = now; const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } if (LES && LES.current >= 0) lesAfter(); resTables(); }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; userCam = true; });
controls.maxDistance = 260; controls.minDistance = 0.008; camera.far = 600; camera.updateProjectionMatrix();
let tab0 = 'lessons'; const HOME = { scn: 'pass', ft: 9000, rate: 4, from: ['go', 20] };
acUpdate(); buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => {
  if (n !== 'practice') quizOff(); if (n === tab0) return; tab0 = n;
  if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (TOOL[n]) TOOL[n](); else if (LES && LES.current >= 0) setupLesson(LES.current); else openTool(HOME, 'over');
  changed();
}, onLayout: resize });
if (LES.current < 0 && tab0 === 'lessons') { Object.assign(S, HOME); startAt(...HOME.from); go('over', true); }
syncUi(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
