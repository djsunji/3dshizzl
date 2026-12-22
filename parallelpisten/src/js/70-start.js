// Start: Betrieb abspielen (Zeitreihen aus 05-rechnen.js), Beschriftungen, Kameras, Werte oben rechts, Ansagen, Menü «Operate»,
// hell/dunkel, Grösse, Bildschleife.

/* ---------- Ablauf ---------- */
let callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 5000); }
function acUpdate() { flight(); S.t = clamp(S.t, 0, flEnd()); S.ac = FL.AC.map(a => Object.assign(at(a, S.t), { id: a.id, type: a.type, rwy: a.rwy })); }
function events() { for (const e of FL.EV) if (e.t > S.evT && e.t <= S.t) say(e.c, e.s, e.b, 6000); S.evT = S.t; }
function advance(dt) {
  if (S.t >= flEnd() - 0.01) { if (GM.on) return; S.hold = (S.hold || 0) + dt; if (S.hold > 3) { S.hold = 0; startAt(...S.from); go(S.view); } return; }
  S.hold = 0; S.t += dt * S.rate; acUpdate(); events(); gameStep();
}

/* ---------- Beschriftungen im Bild ---------- */
const INK = '#0e1b2c', out = () => !inCab(S.view);
for (const r of ['L', 'R']) label('27' + r, '', INK, () => { const h = thrOf(r, S.sp, S.stg); return V(h.x, Y(THR_FT) + 0.02, h.z); }, () => true, 2);
const PLB = 'ABCDEF'.split('').map(id => ({ id, l: label('', '', INK, () => { const a = acById(id), s = slot(a.id, a.type); return s.g.position.clone().add(V(0, s.ty.len * s.g.scale.x * 0.22, 0)); }, () => { const a = acById(id); return !!a && a.on && !(inCab(S.view) && id === focId()) && S.view !== 'chase' || !!a && a.on && S.view === 'chase' && id !== focId(); }, 1) }));
label('NTZ', '610 m wide', '#e0263c', () => { const x = clamp(mid().x - 2.2, THR27.x + 2, ntzEnd() - 2); return V(x, Y(topFt((x - THR27.x) / NMK)), -S.sp / 2000); }, () => NTZM.visible && out(), 2);
label('NOZ', 'inner half', '#16a34a', () => { const x = clamp(mid().x - 1.2, THR27.x + 3, ntzEnd() - 1), z = (S.sp / 2000 - NTZ_W / 2000) / 2; return V(x, hAt(x, -z) + 0.02, -z); }, () => NOZM[0].visible && out(), 3);
const lbS = [0, 1, 2].map(i => label('', '', INK, () => SEPS.lb[i].p, () => SEPM.visible && !!SEPS.lb[i], 1));
const lbR = label('', '', '#f2a516', () => RAY.p, () => RAY.on, 2);
function syncLabels() {
  for (const p of PLB) { const a = acById(p.id); if (!a) continue; setLabel(p.l, NAME[a.type], fmt(a.ft) + ' ft'); p.l.d.style.setProperty('--c', COL[a.type]); }
  SEPS.lb.forEach((q, i) => { if (!lbS[i]) return; setLabel(lbS[i], q.t, q.s); lbS[i].d.style.setProperty('--c', q.c); lbS[i].d.setAttribute('data-ar-keep', ''); });
  if (RAY.on) setLabel(lbR, RAY.t, 'between the tracks');
}

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['pair', 'Pair', 'Pair'], ['chase', 'Behind', 'Behind'], ['pilot', 'Pilot', 'Pilot'], ['look', 'Traffic', 'Traffic'], ['side', 'Side', 'Side'], ['top', 'Map', 'Map']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
const phone = () => matchMedia('(max-width:820px)').matches;
const foc = () => acById(focId()) || S.ac[0];
function other() { const f = foc(), L = S.ac.filter(a => a.on && a.id !== f.id); return L.sort((p, q) => Math.hypot(p.x - f.x, p.z - f.z) - Math.hypot(q.x - f.x, q.z - f.z))[0] || null; }
function mid() { const d = duo(), a = d[0], b = d[1] || a; return V((a.x + b.x) / 2, Y((a.ft + b.ft) / 2), (a.z + b.z) / 2); }
const gapKm = () => { const d = duo(), a = d[0], b = d[1] || a; return Math.hypot(a.x - b.x, a.z - b.z); };
// Bildmitte und Grösse (km) je Betriebsart für Übersicht, Seite und Karte
function box(v) {
  const z = -S.sp / 2000; if (S.mode === 'ind') return S.dev || S.gaBoth ? { x: mid().x, z, r: v === 'top' ? 2.9 : 4.6 } : S.t < (FL.P.est || 0) ? { x: v === 'side' ? mid().x : 25, z, r: v === 'side' ? 6 : 10 } : { x: clamp(mid().x, 5, 22) - (v === 'side' ? 0 : 3.5), z, r: v === 'side' ? 5 : 8 };
  if (S.mode === 'dep') return { x: clamp(mid().x + 2, 3, 22), z, r: 7 }; if (S.mode === 'mix') return { x: 0.9, z, r: 4 }; return { x: -2.0, z: z + 0.3, r: 4.2 };
}
function anchor(v) { if (v === 'chase' || inCab(v)) { const a = foc(); return V(a.x, Y(a.ft), a.z); } if (v === 'pair') return mid(); const b = box(v); return V(b.x, Y(v === 'side' ? 2900 : 1800), b.z); }
function frameC(c) {
  const ph = phone(), hud = $('#hud'), hw = hud && hud.offsetParent && getComputedStyle(hud).display !== 'none' ? hud.offsetWidth + 16 : 0, dx = ph ? 0 : -hw / 3; if (!dx) return c;
  const D = c.p.distanceTo(c.t), k = D * PX.k * 0.35, fw = c.t.clone().sub(c.p).normalize(), rt = fw.clone().cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) rt.set(1, 0, 0); rt.normalize(); const sh = rt.multiplyScalar(-dx * k); return { t: c.t.clone().add(sh), p: c.p.clone().add(sh) };
}
function camPose(id) { return id === 'chase' || inCab(id) ? camPose0(id) : frameC(camPose0(id)); }
let pairR = 0;
function camPose0(id) {
  const f = Math.max(phone() ? 1.25 : 1, 1.2 / Math.max(0.5, camera.aspect)), a = foc(), t = anchor(id);
  if (id === 'chase') { const d = dirT(a.trk), n = dirT(a.trk + 90), L = TYPES[a.type].len / 0.0445, b = 0.15 * f * L, sd = a.rwy === 'L' ? -1 : 1; return { t: t.clone().add(V(d.x * 0.25, 0.004, d.z * 0.25)), p: t.clone().add(V(-d.x * b + n.x * b * 0.32 * sd, 0.034 * f * L, -d.z * b + n.z * b * 0.32 * sd)) }; }
  if (inCab(id)) {
    const d = dirT(a.trk), hx = TYPES[a.type].len * 0.46, gl = a.ft <= THR_FT + 1 ? TYPES[a.type].gh * 1.2 : 0.004, e = V(a.x + d.x * hx, Y(a.ft) + gl, a.z + d.z * hx), o = id === 'look' ? other() : null;
    if (o) { const q = V(o.x, Y(o.ft) + 0.004, o.z); return { p: e, t: q }; }
    return { p: e, t: e.clone().add(V(d.x * 2, -2 * Math.tan((a.gs ? 4.2 : 2) * DEG), d.z * 2)) };
  }
  if (id === 'pair') { const r = Math.max(S.mode === 'to' || S.mode === 'seg' ? 2.1 : 1.9, gapKm() * 1.12 + 0.75) * f; return { t: t.clone().add(V(-r * 0.2, r * 0.02, 0)), p: t.clone().add(V(0.9, 0.27, 0.3).normalize().multiplyScalar(r * 1.25)) }; }
  const r = box(id).r * f;
  if (id === 'side') return { t, p: V(t.x + r * 0.25, t.y + r * 0.22, t.z - r * 1.9) };
  if (id === 'top') return { t, p: t.clone().add(V(0, r * 2.35, 0.02)) };
  return { t, p: t.clone().add(V(0.78, 0.4, 0.55).normalize().multiplyScalar(r * 2.25)) };
}
let tw = null, lastAnchor = null, lastTrk = 0, lastR = 0;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
const pairDist = () => camPose0('pair').p.distanceTo(camPose0('pair').t);
function go(id, instant) {
  S.view = id; showZones(); controls.enabled = !inCab(id); const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); lastAnchor = anchor(id); lastTrk = foc().trk; lastR = pairDist(); camera.up.set(0, 1, 0); if (LES) LES.refresh();
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); if (!inCab(id)) controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 }; changed();
}
function followCam() {
  const an = anchor(S.view);
  if (tw) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; lastAnchor = an; lastTrk = foc().trk; lastR = pairDist(); return; }
  if (inCab(S.view)) { const c = camPose0(S.view); camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); if (S.view === 'pilot') camera.rotateZ(-foc().bank * DEG); lastAnchor = an; return; }
  if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; if (d.length() > 1.6) { go(S.view); return; } camera.position.add(d); controls.target.add(d);
  if (S.view === 'chase') { const dh = w180(foc().trk - lastTrk) * DEG; lastTrk = foc().trk; if (dh) for (const q of [camera.position, controls.target]) q.sub(an).applyAxisAngle(V(0, 1, 0), -dh).add(an); }
  if (S.view === 'pair') { const r = pairDist(), k = r / (lastR || r); lastR = r; if (Math.abs(k - 1) > 1e-5) camera.position.sub(controls.target).multiplyScalar(k).add(controls.target); }   // Abstand wächst mit dem Paar, der gewählte Zoom bleibt
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab');
const row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
function hudHtml() {
  const A = acById('A'), B = acById('B') || S.ac[1], s = sepOf(A, B), ok = allowed(S.sp, S.stg), al = S.mode === 'mix' ? ok.seg : ok[S.mode];
  let h = row('Centre lines', fmt(S.sp) + ' m' + (al ? '' : ' · too close'), al ? 'ok' : 'bad');
  if (S.mode === 'ind') {
    const both = A.est && B.est, air = inAir(A) && inAir(B); if (!air) return h + row('A321neo', PHN[A.ph]) + row('A350-900', PHN[B.ph]);
    const v = Math.round(s.v), sf = both || s.v >= 990 || s.h >= 3; h += row('Vertical', fmt(v) + ' ft', sf ? 'ok' : 'bad') + row('Horizontal', hTxt(s.h), sf ? 'ok' : 'bad') + row('Established', both ? 'both' : A.est || B.est ? 'one' : 'none');
    if (['dev', 'back'].includes(B.ph) || A.ph === 'brk') { const x = Math.abs(B.z + S.sp / 2000) < NTZ_W / 2000; h += row('A350', x ? 'in the NTZ' : B.ph === 'dev' ? 'off the localizer' : 'turning back', 'bad') + row('A321neo', PHN[A.ph], 0, 1); }
    else h += row('Minimum', both ? 'none, NTZ watched' : '1,000 ft or 3 NM') + row('To threshold', Math.max(0, A.nm).toFixed(1) + ' NM', 0, 1); return h;
  }
  if (S.mode === 'dep') {
    const mn = diagMin(S.sp); h += row('Diagonal minimum', mn ? mn.toFixed(1) + ' NM' : 'not allowed', mn ? 'ok' : 'bad');
    for (let k = 0; k < 3; k++) { const d = diagOf(FL, k, S.t); if (d !== null) h += row(['1st to 2nd', '2nd to 3rd', '3rd to 4th'][k], d.toFixed(1) + ' NM', d >= (mn || 1) - 0.005 ? 'ok' : 'bad', k); }
    const c = S.ac[0], e = S.ac[2]; if (inAir(c) && inAir(e)) { const q = sepOf(c, e).h; h += row('Same localizer', q.toFixed(1) + ' NM', q >= 2.995 ? 'ok' : 'bad'); } return h;
  }
  if (S.mode === 'mix') return h + S.ac.filter(a => a.on).map((a, i) => row((a.type === 'A321' ? 'A321' : 'A350') + ' · 27' + a.rwy, PHN[a.ph], 0, i > 2)).join('');
  if (S.mode === 'seg') h += row('Needed', segNeed(S.stg) + ' m');
  return h + row('A321neo · 27L', PHN[A.ph]) + row('A350 · 27R', PHN[B.ph]) + (inAir(A) && inAir(B) ? row('Between them', hTxt(s.h)) : '') + (S.mode === 'to' ? row('Tracks', S.div + '° apart' + (S.div >= 15 ? '' : S.div >= 10 ? ' · RNAV only' : ' · too little'), S.div >= 10 ? 'ok' : 'bad') : row('Tracks', '30° apart'));
}
const callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; }
function setOut(id, v) { const e = $(id); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }

/* ---------- Menü «Operate» ---------- */
const MODES = [['ind', 'Independent approaches', '1,035 m, NTZ'], ['dep', 'Dependent approaches', '915 m, diagonal'], ['to', 'Independent departures', '760 m, 15°'], ['seg', 'Segregated', '760 m, 30°'], ['mix', 'Semi-mixed and mixed', 'Landings and take-offs']];
$('#modePick').innerHTML = MODES.map(([m, n, s], i) => `<button type="button" data-m="${m}"${i === 4 ? ' class="wide"' : ''}>${n}<small>${s}</small></button>`).join('');
const on = (sel, f) => $$(sel).forEach(b => b.addEventListener('click', () => { f(b.dataset); S.play = true; syncUi(); }));
const again = () => { startAt(...S.from); go(S.view); };
on('#modePick [data-m]', d => { S.mode = d.m; S.dev = 0; S.gaBoth = S.over = false; startAt(...FROM0[d.m]); go(S.view); });
on('#devSeg [data-d]', d => { S.dev = +d.d; S.over = S.gaBoth = false; if (S.dev) startAt('dev', -6); else startAt('gs', 0); go(S.view); });
on('#reSeg [data-r]', d => { S.brk = +d.r > 0; if (S.brk) S.react = +d.r; if (!S.dev) S.dev = 20; startAt('dev', -6); go(S.view); });
on('#divSeg [data-d]', d => { S.div = +d.d; again(); }); on('#focSeg [data-f]', d => { S.foc = d.f; go(['pilot', 'look', 'chase'].includes(S.view) ? S.view : 'chase'); });
on('#rateSeg [data-r]', d => { S.rate = +d.r; });
const STS = { ind: [['vec,0', 'Vectors'], ['est,0', 'Established'], ['gs,0', 'Glide path'], ['gsA,120', 'Short final']], dep: [['loc,0', 'Localizer'], ['gs,0', 'Final'], ['second,-10', 'Landing']], to: [['roll,0', 'Take-off'], ['climb,-4', 'Airborne']], seg: [['gs,0', 'Final'], ['roll,-3', 'Take-off'], ['climb,-4', 'Airborne']], mix: [['gs,0', 'Final'], ['roll,-10', 'Take-off']] };
$('#startSeg').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; const [p, d] = b.dataset.s.split(','); startAt(p, +d); S.play = true; go(S.view); syncUi(); });
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); const k = S.t; flight(); S.t = Math.min(k, flEnd() - 1); acUpdate(); placeAc(-1); changed(); syncUi(); });
sl('#spSl', v => { S.sp = v; }); sl('#stSl', v => { S.stg = v; });
const SW = [['#gaBothBtn', 'gaBoth', ['ga', -8]], ['#overBtn', 'over', ['vec', 15]], ['#tightBtn', 'tight', 1], ['#gaBtn', 'ga', ['roll', 0]], ['#mixBtn', 'mixed', 1], ['#ntzBtn', 'ntz'], ['#nozBtn', 'noz'], ['#sepBtn', 'sepL'], ['#radBtn', 'radar'], ['#lowBtn', 'low']];
for (const [id, k, f] of SW) $(id).addEventListener('change', e => { S[k] = e.target.checked; if (k === 'gaBoth' || k === 'over') { S.dev = 0; S[k === 'over' ? 'gaBoth' : 'over'] = false; } if (Array.isArray(f) && S[k]) { startAt(...f); go(S.view); } else if (f) { flight(); startAt(...(FL.P[S.from[0]] === undefined ? FROM0[S.mode] : S.from)); go(S.view); } changed(); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (GM.over) return; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#rateBtn').addEventListener('click', () => { const R = [1, 3, 6], i = R.indexOf(S.rate); S.rate = R[(i + 1) % R.length]; syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
  if (e.key === ' ') { if (GM.on && !GM.over) { gameBreak(); e.preventDefault(); } else if (e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } }
});
function ruleTable() {
  const a = allowed(S.sp, S.stg), sv = surv(S.sp), r = (n, y, t) => `<tr><td>${n}</td><td class="${y ? 'y' : 'n'}">${t}</td></tr>`;
  return r('Independent approaches', a.ind, a.ind ? `yes · radar ${sv.acc}°, ${sv.upd} s` : 'no, 1,035 m needed') + r('Dependent approaches', a.dep, a.dep ? `yes · ${diagMin(S.sp).toFixed(1)} NM diagonal` : 'no, 915 m needed') + r('Independent departures', a.to, a.to ? 'yes' : 'no, 760 m needed') + r('Segregated operations', a.seg, a.seg ? `yes · needs ${segNeed(S.stg)} m` : `no, ${segNeed(S.stg)} m needed`);
}
function syncUi() {
  flight(); const pr = (s, f) => $$(s).forEach(b => b.setAttribute('aria-pressed', !!f(b.dataset)));
  pr('#modePick [data-m]', d => d.m === S.mode); pr('#devSeg [data-d]', d => +d.d === S.dev); pr('#reSeg [data-r]', d => (+d.r ? S.brk && +d.r === S.react : !S.brk)); pr('#divSeg [data-d]', d => +d.d === S.div); pr('#focSeg [data-f]', d => d.f === S.foc); pr('#rateSeg [data-r]', d => +d.r === S.rate); pr('#camSeg [data-v]', d => d.v === S.view);
  setOut('#startSeg', STS[S.mode].map(([p, n]) => `<button type="button" data-s="${p}">${n}</button>`).join(''));
  $$('[data-only]').forEach(e => { e.hidden = !e.dataset.only.split(' ').includes(S.mode); });
  $('#spSl').value = S.sp; setOut('#spOut', fmt(S.sp) + ' m · ' + fmt(S.sp / 0.3048 / 10) + '0 ft'); $('#stSl').value = S.stg; setOut('#stOut', S.stg ? fmt(Math.abs(S.stg)) + ' m ' + (S.stg > 0 ? 'towards arrivals' : 'away from arrivals') : 'none');
  setOut('#ruleTbl', ruleTable()); setOut('#cpaTbl', FL.cpa ? `<tr><td>Closest distance</td><td>${cpaTxt()}</td></tr><tr><td>NTZ entered after</td><td>${(FL.P.ntz - FL.P.dev).toFixed(0)} s</td></tr>` : '');
  for (const [id, k] of SW) $(id).checked = !!S[k];
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate); setOut('#hudT', modeName());
  if (LES) LES.refresh(); visibility(); gmShow(); changed();
}
function visibility() {
  showZones(); TRAILM.visible = S.trail; const it = [[COL.A321, 'A321neo'], [COL.A359, 'A350-900']]; if (NTZM.visible) it.push(['#e0263c', 'NTZ']); if (NOZM[0].visible) it.push(['#19b866', 'NOZ, inner half']);
  const lg = $('#legend'); lg.hidden = false; setOut('#legend', it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join(''));
}
function buildInfo() {
  $('#specs').innerHTML = [['Independent approaches', '1,035 m'], ['Dependent approaches', '915 m'], ['Independent departures', '760 m · 15°'], ['Segregated operations', '760 m · 30°'], ['Until both are established', '1,000 ft or 3 NM'], ['NTZ', '≥ 610 m wide'], ['Intercept angle', '≤ 30°'], ['Diagonal, dependent', '1.0 · 1.5 · 2.0 NM'], ['Missed approach tracks', '≥ 30° apart'], ['Break-out', '≤ 45°, not below 400 ft'], ['Stagger', '30 m per 150 m']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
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
function haze() { const near = inCab(S.view) || S.view === 'chase', k = near ? 0.02 : 0.013; scene.fog.density += (k - scene.fog.density) * 0.12; skyU.uHazeC.value.set(TH.fog); }

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function render(now) {
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    followCam(); if (tw) { camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; }
  } else { followCam(); if (!inCab(S.view)) controls.update(); }
  const g = hAt(camera.position.x, camera.position.z) + 0.02; if (!inCab(S.view) && camera.position.y < g) camera.position.y = g;
  scaleAc(); placeAc(0); drawTrails(); drawSep(); drawRays(); CU.step(); TREES.step(camera.position, window.PRW_STOP); waterU.uT.value = now / 1000; haze();
  TRAILM.visible = S.trail && !inCab(S.view); ILSM.visible = !inCab(S.view) && S.view !== 'chase' && S.mode !== 'to'; const an = V(THR27.x - 1, Y(THR_FT), -S.sp / 2000); RWYL.forEach(m => { m.visible = !inCab(S.view) && camera.position.distanceTo(an) > 7; });
  { const f = foc(), fp = slot(f.id, f.type).g.position, nr = clamp(Math.min(camera.position.y - hAt(camera.position.x, camera.position.z), inCab(S.view) ? 9 : camera.position.distanceTo(fp)) * 0.05, 0.002, 1.5); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); } }
  syncLabels(); renderer.render(scene, camera); updLabels(); updCall(now); drawRadar();
}
function tick(now) {
  if (!window.PRW_STOP) requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play) { advance(dt); placeAc(dt * S.rate); } else acUpdate();
  if (S.play) spinFans(dt); render(now);
  if (now - lastUi > 150) { lastUi = now; const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } if (LES && LES.current >= 0) lesAfter(); }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
controls.maxDistance = 75; controls.minDistance = 0.05; camera.far = 400; camera.updateProjectionMatrix();
flight(); acUpdate(); buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => { if (n === 'practice') { if (!S.quiz) newQuestion(); } else quizOff(); if (n !== 'monitor') gameOff(); else if (!GM.on) gameStart(); if (n !== 'practice' && n !== 'monitor') { go(S.view); syncUi(); } changed(); }, onLayout: resize });
if (LES.current < 0) { startAt('vec', 0); go('pair', true); }
syncUi(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
