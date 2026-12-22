// Start: Kameras, Ansagen, Werte oben rechts, Menüs «Encounter», «Lights», «Intercept», Tag und Nacht, Bildschleife.
let callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4000); }
const night = () => { if (night.v !== S.night) { night.v = S.night; applyTheme(); NLI.visible = S.night; } };
const nameOf = k => k === 'f18' ? 'F/A-18C' : k === 'tow' ? 'Tug and glider' : RA.TYPES[k].n;
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

/* ---------- Ansagen ---------- */
function events() {
  const R = run(), quiz = S.quiz && !QZ.answered; let id = '', m = null;
  if (R.int) { const p = RA.phase(R, S.t); id = p[1] + p[2]; if (!quiz) m = [p[1] === 'You' ? 'green' : 'amber', p[1], p[2]]; }
  else if (R.light) { const L = RA.lights(S.asp, 1); id = 'l' + L; m = quiz ? null : ['blue', 'Visible', cap(RA.lightText(L)) + (L.length > 1 ? ' lights' : ' light')]; }
  else if (S.mode === 'land') { const e = runEnd(); if (R.hit && S.t >= e - 0.05) { id = 'hit'; m = ['red', 'Rule broken', 'Both reach the same place']; } else if (S.t < 12) { id = 'l0'; if (!quiz) m = ['blue', 'Approach to runway 27', RA.LAND[R.land].t]; } else { id = 'l1'; if (!quiz) m = R.act === 'none' ? ['red', 'Nobody gives way', 'Too close'] : ['green', R.give === 'own' ? 'You give way' : 'It gives way', RA.LAND[R.land].t]; } }
  else if (R.rule === 'none') { id = 'n'; m = ['blue', 'No conflict', 'Distance stays the same']; }
  else {
    const e = runEnd();
    if (R.hit && S.t >= e - 0.05) { id = 'hit'; m = ['red', R.act === 'left' ? 'Wrong turn' : 'Nobody turned', 'Collision course']; }
    else if (R.manT !== null && R.manT !== undefined && S.t >= R.manT && S.t < R.cpa.t + 2) { id = 'man'; const o = R.turn.own, b = R.turn.oth, w = x => x > 0 ? 'right' : 'left'; m = quiz ? null : R.act === 'late' ? ['red', R.give === 'oth' ? 'It does not give way' : 'You do not give way', R.give === 'oth' ? 'You turn ' + w(o) : 'It turns ' + w(b)] : o && b ? [R.act === 'left' ? 'red' : 'green', 'Head-on', R.act === 'left' ? 'You turn left: wrong' : 'Both turn right'] : ['green', o ? 'You give way' : 'It gives way', 'Turn ' + w(o || b) + (R.rule === 'over' ? ', keep clear' : ', pass behind')]; }
    else if (S.t < (R.manT || R.T * 0.4)) { id = 'see'; m = [R.act === 'none' ? 'amber' : 'blue', 'Traffic at ' + RA.clock(R.rel), 'same level']; }
    else if (S.t > R.cpa.t + 2) { id = 'clr'; m = ['green', 'Clear of traffic', 'Closest ' + km(R.cpa.d)]; }
  }
  if (S.said === id) return; S.said = id; if (m) say(m[0], m[1], m[2], id === 'hit' ? 6000 : 5000); else callT = 0;
}
const km = d => d < 1 ? fmt(Math.round(d * 100) * 10) + ' m' : d.toFixed(1) + ' km';

/* ---------- Beschriftungen ---------- */
const above = k => () => { const o = NOW[k].out, h = (NOW[k].type === 'bal' ? 12.5 : NOW[k].type === 'zep' ? 12 : NOW[k].type === 'a321' ? 7 : 3) * 0.001 * NOW[k].k + (S.view === 'pilot' ? camera.position.distanceTo(o.position) * PX.k * 20 : 0); return V(o.position.x, o.position.y + h, o.position.z); };
const out3 = () => S.view !== 'pilot';
const lbA = label('You', 'x', MAG, above('A'), () => NOW.A && out3(), 1), lbB = label('Traffic', 'x', NAVY, above('B'), () => NOW.B && S.mode !== 'light' && S.view !== 'close' && !(S.mode === 'int' && S.view === 'over' && S.t > 60 && POS.B.v.distanceTo(POS.A.v) > 5), 1), lbC = label('Wingman', '', '#64748b', above('C'), () => NOW.C && S.view !== 'close' && S.view !== 'field', 4);
label('RWY 27', '', '#0e1b2c', () => V(THR27.x, Y(THR_FT) + 0.02, 0), () => S.view === 'field' || (S.mode === 'land' && S.view === 'over'), 3);
for (const [n, s, c, a] of [['Red', '110° left', '#e0364b', -55], ['Green', '110° right', '#12a150', 55], ['White', '140° tail', '#94a3b8', 180]]) label(n, s, c, () => { const d = RA.dir(POS.B.p.trk + a), r = NOW.B.L * 0.001 * 1.2; return V(POS.B.v.x + d.x * r, POS.B.v.y, POS.B.v.z + d.z * r); }, () => ARCS.visible, 2);
label('70°', 'overtaking sector', AMB, () => { const k = run().give === 'own' ? 'B' : 'A', d = RA.dir(POS[k].p.trk + 160); return V(POS[k].v.x + d.x * 0.8, POS[k].v.y, POS[k].v.z + d.z * 0.8); }, () => SEC70.visible, 3);
function namesNow() {
  const R = run(), q = S.quiz && !QZ.answered; if (!R.light) setLabel(lbA, 'You', nameOf(R.own)); else return;
  const d = POS.A && POS.B ? POS.A.v.distanceTo(POS.B.v) : 0; setLabel(lbB, R.int ? 'Interceptor' : 'Traffic', nameOf(R.oth) + (q && S.night ? '' : ' · ' + km(d)));
}

/* ---------- Kameras ---------- */
const VIEWS = { enc: [['over', 'Overview', 'All'], ['top', 'From above', 'Top'], ['pilot', 'Pilot', 'Pilot'], ['chase', 'Behind', 'Behind'], ['close', 'Traffic', 'Traffic']], land: [['over', 'Overview', 'All'], ['chase', 'Behind', 'Behind'], ['pilot', 'Pilot', 'Pilot'], ['close', 'Traffic', 'Traffic']],
  light: [['arcs', 'Light arcs', 'Arcs'], ['eye', 'Your eye', 'Eye'], ['top', 'From above', 'Top']], int: [['over', 'Formation', 'All'], ['pilot', 'Your window', 'Window'], ['close', 'Interceptor', 'F/A-18'], ['chase', 'Behind', 'Behind'], ['top', 'From above', 'Top']] };
const FIELD = ['field', 'Aerodrome', 'Field'];
const fieldOn = () => S.mode === 'int' && ['s3', 's4'].includes(S.int);
const viewList = () => VIEWS[S.mode].filter(v => !(v[0] === 'top' && fieldOn())).concat(fieldOn() ? [FIELD] : []);
let vk = '';
function viewBtns() { const L = viewList(), k = L.map(v => v[0]).join() + S.mode; if (k === vk) return; vk = k; $('#camSeg').innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); }
$('#camSeg').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) go(b.dataset.v); });
const phone = () => matchMedia('(max-width:820px)').matches, inCab = v => v === 'pilot';
const posK = k => { const p = RA.at(run()[k], S.t); return V(p.x, Y(p.ft), p.z); };
const slow = () => S.mode === 'int' && S.int === 'slow';
function mid2(a, b, u) { return a.clone().lerp(b, u === undefined ? 0.5 : u); }
// Bildmitte: feststehend in der Übersicht der Begegnung, sonst mit den Flugzeugen
function anchor(v) {
  if (S.mode === 'light') return posK('B'); if (v === 'close') return posK('B'); if (v === 'chase' || v === 'pilot') return posK('A');
  if (v === 'field') return V(0, Y(1900), -1.3);
  if (S.mode === 'enc') return V(RA.EC.x, Y(RA.EC.ft), RA.EC.z); if (S.mode === 'land') { const a = posK('A'), b = posK('B'); return V((a.x + b.x + 1.3) / 3, Y(1800), (a.z + b.z) / 3); }
  const a = posK('A'), b = posK('B'), d = a.distanceTo(b); return mid2(a, b, 0.5 * Math.min(1, (slow() ? 0.9 : 1.6) / d) * (1 - gone()));
}
// 0 … 1: nach dem Abdrehen kehrt das Bild vom Abfangjäger zum eigenen Flugzeug zurück
function gone() { const b = run().brk; if (S.mode !== 'int' || b === undefined || b === null) return 0; const u = clamp((S.t - b - 7) / 3, 0, 1); return u * u * (3 - 2 * u); }
let yawF = null;
function yaw() {
  const R = run(), a = RA.at(R.A, S.t), b = RA.at(R.B, S.t), r = RA.w1(RA.brg(a, b) - a.trk);
  if (S.mode === 'int') { const w = clamp(gone() > 0.5 ? 0 : r > 60 ? -100 : r, -105, 20) * 0.88; yawF = yawF === null ? w : yawF + (w - yawF) * 0.12; return yawF; }
  if (S.mode === 'land') return clamp(r, -60, 60) * 0.6;
  // vor dem Ausweichen bleibt der Blick fest (stehende Peilung), danach folgt er dem anderen
  const s = R.manT !== null && R.manT !== undefined && S.t > R.manT ? r : R.rel !== undefined ? R.rel : 0, w = clamp(s, -125, 125) * (Math.abs(s) < 40 ? 0.55 : 0.82);
  yawF = yawF === null ? w : yawF + (w - yawF) * 0.08; return yawF;
}
function camPose(id) {
  const ph = phone(), f = Math.max(ph ? 1.2 : 1, 1.22 / Math.max(0.5, camera.aspect)), t = anchor(id), R = run(), tr = RA.dir, from = (trk, az, el, d) => { const q = tr(trk + az); return { t, p: t.clone().add(V(q.x * Math.cos(el * DEG) * d, Math.sin(el * DEG) * d, q.z * Math.cos(el * DEG) * d)) }; };
  const Lb = (NOW.B ? NOW.B.L : 10) * (NOW.B && NOW.B.type === 'tow' ? 4.4 : 1) * 0.001;
  if (id === 'pilot') { const a = RA.at(R.A, S.t), h = tr(a.trk), e = V(a.x + h.x * 0.004, Y(a.ft) + 0.0012, a.z + h.z * 0.004), y = tr(a.trk + yaw()), b = RA.at(R.B, S.t), ds = Math.hypot(b.x - a.x, b.z - a.z), pt = S.mode === 'land' ? -5 : S.mode === 'int' ? (ds < 2.5 ? clamp(Math.atan2((b.ft - a.ft) * FTK, ds) / DEG * 0.75, -20, 45) * (1 - gone()) : 0) : -2.5; return { p: e, t: e.clone().add(V(y.x, Math.tan(pt * DEG), y.z)) }; }
  if (S.mode === 'light') { const b = RA.at(R.B, S.t); if (id === 'eye') return from(b.trk, S.asp, 1.5, Math.max(0.045, Lb * 4.4) * f); if (id === 'top') return from(b.trk, 180, 84, Lb * 6.6 * f); return from(b.trk, S.asp, 30, Lb * 5.8 * f); }
  if (id === 'close') { const b = RA.at(R.B, S.t); return from(b.trk, S.mode === 'int' ? 48 : R.give === 'own' && R.rel > 0 ? 140 : 40, S.mode === 'int' ? 12 : 10, Lb * (NOW.B.type === 'bal' ? 4.4 : S.mode === 'int' ? 2.3 : 3.2) * f); }
  if (id === 'chase') { const a = RA.at(R.A, S.t), L = NOW.A.L * 0.001; return S.mode === 'int' ? from(a.trk, 205, 14, Math.max(0.16, L * 5) * f) : from(a.trk, 168, 15, L * 8 * f); }
  if (id === 'field') return { t, p: t.clone().add(V(2.2, 4.4, 8.2).multiplyScalar(f)) };
  if (S.mode === 'enc') { const r = Math.hypot(R.A.X[0] - RA.EC.x, R.A.Z[0] - RA.EC.z), r2 = Math.hypot(R.B.X[0] - RA.EC.x, R.B.Z[0] - RA.EC.z), D = clamp(Math.max(r, r2), 1.2, 4.6); const w = Math.abs(RA.w1(S.chi - 180)) < 40 ? 62 : 28, a = RA.at(R.A, 0).trk; return id === 'top' ? from(a, 180, 86, D * 3.1 * f) : from(a, 180 + w, 38, D * 2.75 * f); }
  if (S.mode === 'land') { const a = posK('A'), b = posK('B'), sp = Math.max(Math.hypot(a.x - b.x, a.z - b.z), Math.abs(a.x - 1.3), Math.abs(b.x - 1.3), 2); return { t, p: t.clone().add(V(0.5, 0.62, -1).normalize().multiplyScalar(clamp(sp, 2, 7) * 1.55 * f)) }; }
  const a = RA.at(R.A, S.t), sd = posK('A').distanceTo(posK('B')), sp = sd + (0.17 - sd) * gone();
  if (slow()) return id === 'top' ? from(a.trk, 180, 86, 7.5 * f) : from(a.trk, -52, 13, clamp(sp * 1.7, 0.25, 2.2) * f);
  return id === 'top' ? from(a.trk, 180, 86, clamp(sp * 3, 0.5, 3) * f) : from(a.trk, S.int === 'ident' ? -62 : -58, S.int === 'ident' ? 13 : 11, clamp(sp * (1.15 + 0.45 * clamp((sp - 0.3) / 0.5, 0, 1)) + 0.05, 0.2, 2.8) * f);
}
let userCam = false, tw = null, lastAnchor = null, lastTrk = 0, camK = '';
const refTrk = v => S.mode === 'enc' && (v === 'over' || v === 'top') || S.mode === 'land' && v === 'over' || v === 'field' ? 0 : RA.at(run()[S.mode === 'light' || v === 'close' ? 'B' : 'A'], S.t).trk;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function go(id, instant) {
  viewBtns(); if (!viewList().some(v => v[0] === id)) id = VIEW0[S.mode];
  S.view = id; userCam = false; stage.classList.toggle('cab', inCab(id)); yawF = null; controls.enabled = !inCab(id); choose(); place(0); const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); lastAnchor = anchor(id); lastTrk = refTrk(id);
  if (LES && LES.refresh) LES.refresh();
  if (instant || inCab(id) || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); if (!inCab(id)) controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), d: 900 }; dirty = true;
}
function followCam(now) {
  const auto = !userCam && (S.mode === 'int' || S.mode === 'land') && (S.view === 'over' || S.view === 'top');
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, c = camPose(S.view); camera.position.lerpVectors(tw.p0, c.p, e); controls.target.lerpVectors(tw.t0, c.t, e); camera.lookAt(controls.target); lastAnchor = anchor(S.view); lastTrk = refTrk(S.view); if (u >= 1) tw = null; return; }
  if (inCab(S.view)) { const c = camPose('pilot'), p = POS.A; camera.position.copy(c.p); controls.target.copy(c.t); camera.up.set(0, 1, 0); camera.lookAt(c.t); camera.rotateZ(-(p.p.bank + p.st.rock) * DEG * Math.cos(yaw() * DEG)); return; }
  if (auto) { const c = camPose(S.view); camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); lastAnchor = anchor(S.view); lastTrk = refTrk(S.view); return; }
  const an = anchor(S.view), d = an.clone().sub(lastAnchor); lastAnchor = an; if (d.length() > 1.5) { go(S.view, true); return; } camera.position.add(d); controls.target.add(d);
  const rt = refTrk(S.view), dh = RA.w1(rt - lastTrk) * DEG; lastTrk = rt; if (dh && S.view !== 'close') for (const q of [camera.position, controls.target]) q.sub(an).applyAxisAngle(V(0, 1, 0), -dh).add(an);
  controls.update();
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab'), row = (n, a, c, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${c || 'ok'}">${a}</td></tr>`;
const RULES = { head: 'Head-on', over: 'Overtaking', right: 'Right of way', class: 'Order of classes', land: 'Landing', none: 'No conflict' }, GIVE = { own: 'You', oth: 'Traffic', both: 'Both, to the right', none: 'Nobody' };
function hudHtml() {
  const R = run(), q = S.quiz && !QZ.answered;
  if (R.light) { const L = RA.lights(S.asp, 1), q1 = Math.round(RA.w1(S.asp)); return row('You are at', q1 === 0 ? 'its nose' : Math.abs(q1) === 180 ? 'its tail' : Math.abs(q1) + '° ' + (q1 < 0 ? 'left' : 'right') + ' of its nose') + (q ? '' : row('You see', cap(RA.lightText(L)))); }
  const d = POS.A.v.distanceTo(POS.B.v), rb = relB(), st = steady();
  if (R.int) { const p = RA.phase(R, S.t), a = POS.A.p, SG = RA.SIG[S.int]; return (q ? '' : row(SG.n ? 'Series ' + SG.n : 'Signal', SG.t)) + (d < 4 ? row('Distance', km(d)) : '') + row('Your altitude', fmt(a.ft) + ' ft', 0, 1) + (S.int === 's4' ? row('Above aerodrome', fmt(a.ft - THR_FT) + ' ft') : '') + row('Your heading', r3(a.trk) + '°', 0, 1); }
  return (q ? '' : row('Rule', RULES[R.rule]) + row('Gives way', GIVE[R.give])) + row('Distance', km(d), d < 0.3 && R.act === 'none' ? 'bad' : 'ok') + (S.mode === 'enc' ? row('Bearing', Math.abs(Math.round(rb)) + '° ' + (Math.abs(rb) < 1 ? '' : rb > 0 ? 'right' : 'left')) + row('Bearing is', st ? 'steady' : 'changing', st ? 'bad' : 'ok') : row('Heights', fmt(POS.A.p.ft) + ' · ' + fmt(POS.B.p.ft) + ' ft', 0, 1)) + (q ? '' : row('Closest', R.hit ? 'collision' : km(R.cpa.d), R.hit ? 'bad' : 'ok', 1));
}
const callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<b>${k.s}: ${k.b.charAt(0).toLowerCase() + k.b.slice(1)}</b>` : ''; }
function setOut(id, v) { const e = $(id); if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }
// Ring um den Verkehr in der Pilotensicht: stehende Peilung ist rot
function ring() { const e = $('#ring'); if (S.view !== 'pilot' || !POS.B) { e.style.display = 'none'; return; } const q = POS.B.v.clone().project(camera), on = q.z < 1 && Math.abs(q.x) < 1 && Math.abs(q.y) < 1 && S.mode !== 'int'; e.style.display = on ? 'block' : 'none'; if (on) { const s = clamp((NOW.B.type === 'tow' ? 60 : NOW.B.L) * 0.001 / POS.B.v.distanceTo(camera.position) / PX.k * 1.25, 34, 260); e.style.cssText = `display:block;left:${((q.x + 1) / 2 * 100).toFixed(2)}%;top:${((1 - q.y) / 2 * 100).toFixed(2)}%;width:${s}px;height:${s}px;border-color:${steady() ? '#ff5a66' : '#42e283'}`; } }

/* ---------- Menüs ---------- */
const OWN = ['c172', 'dash8', 'a321', 'ask21', 'zep'], OTH = ['c172', 'dash8', 'a321', 'tow', 'zep', 'ask21', 'bal'];
const clsN = { power: 'Aeroplane', tow: 'Towing', airship: 'Airship', glider: 'Sailplane', balloon: 'Balloon' };
const pick = (id, L, f) => { $(id).innerHTML = L.map(([k, n, s]) => `<button type="button" data-k="${k}">${n}${s ? `<small>${s}</small>` : ''}</button>`).join(''); $(id).addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b && !b.disabled) { S.play = true; f(b.dataset.k); syncUi(); } }); };
pick('#ownPick', OWN.map(k => [k, RA.TYPES[k].n, clsN[RA.TYPES[k].cls] + ', ' + RA.TYPES[k].kt + ' kt']), k => setRun({ mode: 'enc', own: k, act: 'rule' }));
pick('#othPick', OTH.map(k => [k, nameOf(k), clsN[RA.TYPES[k].cls] + ', ' + RA.TYPES[k].kt + ' kt']), k => setRun({ mode: 'enc', oth: k, act: 'rule' }));
pick('#prePick', [['180', 'Head-on'], ['270', 'From right'], ['90', 'From left'], ['20', 'Same way']], k => setRun({ mode: 'enc', chi: +k, act: 'rule' }));
pick('#actPick', [['rule', 'By the rule'], ['none', 'Nobody turns'], ['left', 'You turn left', 'only head-on'], ['late', 'Yielder fails', 'the other one acts']], k => setRun({ act: k }));
pick('#landPick', Object.keys(RA.LAND).map(k => [k, RA.LAND[k].t, nameOf(RA.LAND[k].own) + ' and ' + nameOf(RA.LAND[k].oth)]), k => setRun({ mode: 'land', land: k, act: 'rule', rate: 4 }, 'over'));
pick('#ltPick', ['c172', 'a321', 'dash8', 'zep'].map(k => [k, RA.TYPES[k].n]), k => setRun({ mode: 'light', lt: k }));
pick('#aspPick', [['0', 'Ahead'], ['60', 'Its right'], ['180', 'Behind'], ['-60', 'Its left']], k => { S.asp = +k; go(S.view); });
pick('#intPick', ['ident', 's1', 's2', 's3', 's4', 's5', 's6', 'slow'].map(k => [k, RA.SIG[k].t, (RA.SIG[k].who === 'own' ? 'Your signal' : 'Interceptor') + (RA.SIG[k].n ? ' · series ' + RA.SIG[k].n : '')]), k => setRun({ mode: 'int', int: k, rate: ['s3', 'slow'].includes(k) ? 4 : 2 }, 'over'));
$('#chiSl').addEventListener('input', e => { setRun({ mode: 'enc', chi: +e.target.value, act: 'rule' }); syncUi(); });
$('#aspSl').addEventListener('input', e => { S.asp = +e.target.value; go(S.view, true); syncUi(); });
const SW = [['#nightE', 'night'], ['#nightL', 'night'], ['#nightI', 'night'], ['#pathBtn', 'paths'], ['#strBtn', 'strobe'], ['#arcBtn', 'arcs']];
for (const [id, k] of SW) $(id).addEventListener('change', e => { S[k] = e.target.checked; night(); syncUi(); });
$('#phr').innerHTML = [['From the interceptor', RA.PHR.int], ['From you', RA.PHR.own]].map(([h, L]) => `<tr><th colspan="2">${h}</th></tr>` + L.map(([a, b]) => `<tr><td><b>${a}</b></td><td>${b}</td></tr>`).join('')).join('');
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.t >= runEnd() - 0.05) { S.t = 0; S.said = ''; } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#rateBtn').addEventListener('click', () => { const R = [1, 2, 4, 8]; S.rate = R[(R.indexOf(S.rate) + 1) % R.length]; syncUi(); });
$('#tSl').addEventListener('input', e => { S.t = +e.target.value; S.hold = 0; S.said = ''; S.play = false; syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
function verdict() {
  const R = run(); if (S.mode === 'land') return `<b>${R.give === 'own' ? 'You give way' : 'The traffic gives way'}</b> ${R.why}`; if (S.mode !== 'enc') return 'Choose two aircraft and an angle.';
  return `<b>${R.give === 'own' ? 'You give way' : R.give === 'oth' ? 'The traffic gives way' : R.give === 'both' ? 'Both give way' : 'No conflict'}</b> ${R.why}`;
}
function syncUi() {
  const R = run(); viewBtns(); if (S.mode === 'enc' && R.act && S.act !== R.act) S.act = R.act;
  const mark = (id, v) => $$(id + ' [data-k]').forEach(b => b.setAttribute('aria-pressed', String(v) === b.dataset.k)), enc = S.mode === 'enc';
  mark('#ownPick', enc && S.own); mark('#othPick', enc && S.oth); mark('#prePick', enc && S.chi); mark('#actPick', S.act); mark('#landPick', S.mode === 'land' && S.land); mark('#ltPick', S.lt); mark('#aspPick', S.asp); mark('#intPick', S.mode === 'int' && S.int);
  const st = enc && (R.give === 'own' ? S.oth : S.own); $('#actPick [data-k=left]').disabled = !enc || R.rule !== 'head'; $('#actPick [data-k=late]').disabled = !enc || R.give === 'both' || R.give === 'none' || st === 'bal';
  $('#chiSl').value = S.chi; setOut('#chiOut', S.chi === 180 ? '180°, opposite' : S.chi === 0 ? '0°, same track' : S.chi + '°, ' + (S.chi < 180 ? 'from left' : 'from right')); $('#aspSl').value = S.asp; setOut('#aspOut', Math.abs(S.asp) + '° ' + (S.asp < 0 ? 'left' : S.asp > 0 ? 'right' : ''));
  for (const [id, k] of SW) $(id).checked = !!S[k]; setOut('#verdict', verdict()); setOut('#seeTxt', `<b>You see: ${RA.lightText(RA.lights(S.asp, 1))}</b> ` + seeText());
  const SG = RA.SIG[S.int]; setOut('#sigTxt', S.mode !== 'int' ? 'Choose a signal.' : SG.sig ? `<b>${SG.m}</b> ${SG.sig}<br><br><b>Answer</b> ${SG.r}` : '<b>Visual identification</b> The leader approaches from astern, stops at 300 m, closes in gently and breaks away in a shallow dive.');
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view)); $('#playBtn').innerHTML = S.play ? PAUSE_I : PLAY_I; $('#playBtn').setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate);
  $('#tSl').max = runEnd().toFixed(1); stage.classList.toggle('night', S.night);
  setOut('#hudT', S.quiz && !QZ.answered ? 'Question' : S.mode === 'enc' ? 'Encounter' : S.mode === 'land' ? RA.LAND[S.land].t : S.mode === 'light' ? nameOf(S.lt) : 'Interception'); document.body.classList.toggle('quiz-on', !!S.quiz && !QZ.answered && S.mode !== 'enc');
  legend(); if (LES && LES.refresh) LES.refresh(); dirty = true;
}
function seeText() { const L = RA.lights(S.asp, 1); return L.length > 1 ? (L.includes('white') ? 'You are at the edge of two arcs.' : 'It comes straight towards you.') : { red: 'You look at its left side. It crosses from right to left.', green: 'You look at its right side. It crosses from left to right.', white: 'You are behind it. If you get closer, you are overtaking.' }[L[0]]; }
function legend() { const R = run(), it = S.mode === 'enc' || S.mode === 'land' ? [[MAG, 'You'], [NAVY, 'Traffic']] : []; if (S.mode === 'enc' && S.act === 'rule' && R.rule !== 'none') it.push(['#e0364b', 'Without turning']); if (R.rule === 'over') it.push([AMB, 'Overtaking, 70°']); const lg = $('#legend'), h = it.length && S.paths && S.view !== 'pilot' && S.view !== 'close'; lg.hidden = !h; if (h) setOut('#legend', it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join('')); }
$('#specs').innerHTML = [['Overtaking', 'less than 70° off the tail'], ['Navigation lights', '110° · 110° · 140°'], ['Order', 'aeroplane, airship, sailplane, balloon'], ['Interception, first distance', '300 m'], ['Intercepted', '121.5 MHz, code 7700'], ['Aerodrome inadequate', '1,000 to 2,000 ft']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');

/* ---------- Grösse, Bildschleife ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const as = w / h, ch = Math.abs(as - camera.aspect) > 0.08; camera.aspect = as; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); if (ch && RUN) go(S.view, true); dirty = true; }
window.addEventListener('resize', resize);
function step(dt) {
  if (!S.play) return; const E = runEnd();
  if (S.t >= E - 0.01) { S.t = E; S.hold += dt; if (S.hold > 4) { S.hold = 0; S.t = S.from < E - 5 ? S.from : 0; S.said = ''; go(S.view, S.view === 'pilot' || S.view === 'chase'); } return; }
  S.hold = 0; S.t = Math.min(E, S.t + dt * S.rate);
}
let last = performance.now(), lastUi = 0, fogK = 0.013;
function render(now, dt) {
  if (S.t > runEnd()) S.t = runEnd(); place(dt || 0); followCam(now);
  if (!inCab(S.view)) { const g = hAt(camera.position.x, camera.position.z) + 0.03; if (camera.position.y < g) { camera.position.y = g; camera.lookAt(controls.target); } }
  { const dA = Math.min(...['A', 'B', 'C'].filter(k => NOW[k] && !(k === 'A' && inCab(S.view))).map(k => Math.max(0.001, camera.position.distanceTo(NOW[k].out.position) - 0.6 * NOW[k].L * 0.001 * (NOW[k].type === 'tow' ? 7 : 1)))), nr = clamp(Math.min(dA * 0.5, (camera.position.y - hAt(camera.position.x, camera.position.z)) * 0.3), 0.0015, 0.6); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); } }
  scaleAll(); place(0); drawPaths(); drawBearing(); drawSectors(); CU.step(); TREES.step(camera.position, window.ROA_STOP); waterU.uT.value = now / 1000;
  scene.fog.density = S.view === 'over' && S.mode === 'enc' ? 0.012 : 0.019; skyU.uHaze.value = 0; RWYL.forEach(m => { m.visible = (S.mode === 'land' || S.view === 'field') && S.view !== 'close' && S.view !== 'chase' && !inCab(S.view) && camera.position.length() > 9 && !S.night; });
  camera.updateMatrixWorld(); shine(now); events(); renderer.render(scene, camera); namesNow(); updLabels(); ring(); updCall(now);
}
function tick(now) {
  if (!window.ROA_STOP) requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(dt); render(now, S.play ? dt : 0);
  if (now - lastUi > 150) { lastUi = now; setOut('#hudTab', hudHtml()); const sl = $('#tSl'); if (document.activeElement !== sl || S.play) sl.value = S.t; setOut('#tOut', Math.round(S.t) + ' s'); }
}
controls.addEventListener('start', () => { tw = null; userCam = true; });
controls.maxDistance = 60; controls.minDistance = 0.012; camera.far = 400; camera.updateProjectionMatrix();
night.v = false; applyTheme(); run(); choose(); place(0); buildLessons();
Rahmen.init({ onTab: n => { if (n === 'practice') { if (!S.quiz) newQuestion(); return; } const q = S.quiz || QZ.saved; if (q) quizOff();
  if (n === 'enc' && S.mode !== 'enc' && S.mode !== 'land') setRun(Object.assign({}, DEF, { chi: 270 }), 'over'); if (n === 'lights' && S.mode !== 'light') setRun(Object.assign({}, DEF, { mode: 'light', night: true }), 'arcs'); if (n === 'int' && S.mode !== 'int') setRun(Object.assign({}, DEF, { mode: 'int' }), 'over');
  if (n === 'lessons' && LES && LES.current >= 0 && !q && lastTab !== 'lessons') setupLesson(LES.current); lastTab = n; syncUi(); }, onLayout: resize });
var lastTab;
syncUi(); resize(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
