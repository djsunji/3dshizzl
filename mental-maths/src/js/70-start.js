// Start: Zeit, Beschriftungen, Kameras (passen sich an den Flug an), Werte oben rechts, Bedienung, Grösse, Bildschleife.
const phone = () => matchMedia('(max-width:820px)').matches;
function setOut(id, v) { const e = $(id); if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }
/* ---------- Zeit ---------- */
function advance(dt) {
  if (S.done || S.hide) return; S.t = Math.min(FL.T, S.t + dt * S.rate * FL.T / DUR);
  if (S.t >= FL.T - 1e-6) { S.done = true; S.play = false; placeAll(1); if (S.auto && S.rule !== 'bank') go('end', false, true); syncUi(); }
}
/* ---------- Beschriftungen ---------- */
const NAMES = () => ({ gs: ['Your plan', 'Aircraft'], time: ['Your plan', 'Aircraft'], tas: ['Your plan', 'Aircraft'], mach: ['Your plan', 'Aircraft'], vor: ['Your plan', 'Aircraft'] })[S.rule] || ['Your number', 'Exact'];
const off = (i, d) => { const g = AC[i], t = TYPES[FL.kind]; return g.position.clone().add(V(0, d * g.scale.x * t.span / 1000 * 0.3, 0)); };
const lbY = label('Your number', '', COL.own, () => off(0, lbY.dn ? -1 : 1), () => AC.length > 0, 1), lbX = label('Exact', '', COL.ref, () => off(1, lbX.dn ? -1 : 1), () => AC.length > 0 && !S.hide, 2);
const lbM = label('Miss', '', COL.err, () => AC[0].position.clone().lerp(AC[1].position, 0.5), () => S.done && !S.hide && S.view === 'end' && AC[0].position.distanceTo(AC[1].position) > 0.004, 0);
const MK = [...Array(5)].map((_, i) => label('', '', '#fff', () => DK.M[i].p, () => !!DK.M[i] && !(S.hide && DK.M[i].x) && !(S.view === 'chase'), 3 + i));
flHooks.push(() => MK.forEach((o, i) => { const m = DK.M[i]; if (!m) return; setLabel(o, m.t, ''); o.d.style.setProperty('--c', m.c === '#ffffff' ? '#8796ab' : m.c); o.d.classList.toggle('dn', !!m.dn); }));
const missS = () => { const r = RULE[S.rule], a = Math.abs(FL.miss); return ['te', 'vor', 'xw', 'wca', 'gs', 'time', 'tas', 'mach', 'rad'].includes(r.id) ? nmT(a) : r.id === 'tod' ? (FL.high ? ftT(FL.high) : nmT(a)) : r.id === 'bank' ? Math.round(a) + '°' : ftT(a); };
const _p = V(0, 0, 0), _q = V(0, 0, 0);
function labelTexts() {
  const r = RULE[S.rule], [a, b] = S.hide ? [FL.kind === 'c172' ? 'Cessna 172' : 'A321neo', ''] : NAMES(); setLabel(lbY, S.hide ? a : `${a}: ${S.val === 'x' ? xTxt(r, FL.x) : uTxt(r, FL.val)}`, ''); setLabel(lbX, `${b}: ${xTxt(r, FL.x)}`, ''); setLabel(lbM, missS(), '');
  _p.copy(AC[0].position).project(camera); _q.copy(AC[1].position).project(camera); const dn = !S.hide && _p.y < _q.y - 1e-4; if (lbY.dn !== dn) { lbY.dn = dn; lbX.dn = !dn && !S.hide; lbY.d.classList.toggle('dn', lbY.dn); lbX.d.classList.toggle('dn', lbX.dn); } else if (lbX.dn !== !dn) { lbX.dn = !dn; lbX.d.classList.toggle('dn', lbX.dn); }
}
/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['side', 'Side', 'Side'], ['top', 'From above', 'Top'], ['chase', 'Behind', 'Behind'], ['end', 'Result', 'Result']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { if (b.dataset.v === 'end' && !S.done && !S.hide) { S.t = FL.T; S.done = true; S.play = false; placeAll(1); } go(b.dataset.v); syncUi(); }));
const HD = () => ({ xw: RWH, rod: RWH, tod: RWH, climb: RWH, cold: RWH, da: S.v.pa >= 6000 ? 35 : TRK })[S.rule] || TRK;
// freier Teil des Bilds: Werte rechts oben, Knöpfe unten, am Handy schmal
function safe() { const w = stage.clientWidth || 800, h = stage.clientHeight || 600, ph = phone(), hud = w > 760 && !S.hide ? (['bank', 'rad', 'climb', 'met'].includes(S.rule) ? 2 * 262 / w / 0.75 - 0.1 : 0.27) : 0.06; return ph ? { l: -0.86, r: 0.86, t: 0.62, b: -0.5 } : { l: -0.86, r: 0.92 - hud * 0.75, t: 1 - 2 * Math.min(0.3, 96 / h), b: -1 + 2 * Math.min(0.36, (S.hide ? 90 : 196) / h) }; }
function fit(pts, dir, minD) {   // Punkte in den freien Teil legen: Blickrichtung fest, Abstand und Ziel in Schritten suchen
  const d = V(...dir).normalize(), rt = V(0, 1, 0).cross(d).normalize(), up = d.clone().cross(rt), tv = Math.tan(camera.fov * DEG / 2), th = tv * camera.aspect, F = safe(), c = V(0, 0, 0); for (const p of pts) c.add(p); c.multiplyScalar(1 / pts.length); let D = 1; for (const p of pts) D = Math.max(D, p.distanceTo(c) * 3);
  const q = V(0, 0, 0); for (let n = 0; n < 24; n++) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of pts) { q.copy(p).sub(c); const z = Math.max(D * 0.05, D - q.dot(d)), x = q.dot(rt) / z / th, y = q.dot(up) / z / tv; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const k = Math.max((x1 - x0) / (F.r - F.l), (y1 - y0) / (F.t - F.b)); D = Math.max(minD, D * clamp(k, 0.5, 2)); c.addScaledVector(rt, ((x0 + x1) / 2 - (F.l + F.r) / 2 * Math.min(1, k)) * D * th * 0.8).addScaledVector(up, ((y0 + y1) / 2 - (F.b + F.t) / 2 * Math.min(1, k)) * D * tv * 0.8); }
  // Ziel in die Mitte des freien Teils
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of pts) { q.copy(p).sub(c); const z = Math.max(D * 0.05, D - q.dot(d)), x = q.dot(rt) / z / th, y = q.dot(up) / z / tv; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } c.addScaledVector(rt, ((x0 + x1) / 2 - (F.l + F.r) / 2) * D * th).addScaledVector(up, ((y0 + y1) / 2 - (F.b + F.t) / 2) * D * tv);
  return { t: c, p: c.clone().addScaledVector(d, D), D };
}
const pick = (P, n) => [...Array(n)].map((_, i) => pV(P[Math.round(i * (P.length - 1) / (n - 1))]));
function camPose(id) {
  const h = HD(), f = V(Math.sin(h * DEG), 0, -Math.cos(h * DEG)), r = V(Math.cos(h * DEG), 0, Math.sin(h * DEG)), mix = (a, b, c) => f.clone().multiplyScalar(a).addScaledVector(r, b).add(V(0, c, 0)).toArray();
  const all = [...pick(FL.P, 14), ...pick(FL.ref, 14), ...DK.pts], g = RULE[S.rule].g, air = S.rule === 'da';
  if (id === 'chase') { const p = AC[0].position.clone(), hd = at(FL.P, Math.min(S.t, last(FL.P).t)).hdg * DEG, a = V(Math.sin(hd), 0, -Math.cos(hd)), b = V(Math.cos(hd), 0, Math.sin(hd)), D = clamp(FL.T / 3600 * 110 * 0.09, 1.2, 9); return { t: p.clone().addScaledVector(a, D * 0.8).add(V(0, -D * 0.34, 0)), p: p.clone().addScaledVector(a, -D).addScaledVector(b, D * 0.3).add(V(0, D * 0.34, 0)), D }; }
  if (id === 'end') {
    const a = AC[0].position.clone(), b = AC[1].position.clone(), vert = g === 'down' || g === 'air', L = [a, b]; if (S.rule === 'te' && DK.pin || S.rule === 'time' && DK.pin) L.push(DK.pin.clone()); if (S.rule === 'vor') L.push(V(DK.vor.x, a.y, DK.vor.z)); if (S.rule === 'xw' || S.rule === 'rod' && !FL.P.hit) L.push(pl(THR, RWH, 0, 0, ELEV)); if (S.rule === 'rad') { const e = last(FL.P), q = relTo(MITTE, TRK, e); L.push(pl(MITTE, TRK, q.a, 0, e.h)); }
    const sp = Math.max(...L.map(p => p.distanceTo(a)), 0.02), pad = sp * 0.35; for (const p of L.slice()) L.push(p.clone().add(V(0, pad * 0.6, 0)), p.clone().add(V(0, -pad * (vert ? 0.6 : 0.2), 0)));
    return fit(L, vert ? mix(-0.45, 1, 0.16) : LINEAR[S.rule] ? mix(-0.55, 1, 0.5) : mix(-1, 0.16, 0.42), Math.max(0.55, sp * 1.6));
  }
  if (id === 'top') return fit(all, mix(-0.02, 0, 1), 3);
  if (id === 'side') return fit(all, S.rule === 'tod' ? mix(-0.1, -1, 0.24) : mix(-0.12, 1, air ? 0.5 : 0.17), 3);
  return fit(all, g === 'down' || g === 'air' ? mix(-0.72, S.rule === 'tod' ? -0.78 : 0.78, 0.5) : S.rule === 'xw' ? mix(-0.87, -0.5, 0.8) : S.rule === 'vor' ? mix(-0.75, 0.6, 0.95) : g === 'turn' ? mix(-0.8, -0.45, 1) : mix(-0.77, -0.64, 0.85), 3);
}
let tw = null, lastA = null;
function go(id, instant, keep) {
  S.view = id; if (!keep) S.auto = false; $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2;
  dial(DK.dial); const c = camPose(id); lastA = AC[0].position.clone(); if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); controls.update(); tw = null; } else tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), d: 1300, p1: c.p, t1: c.t };
  dirty = true; if (LES) LES.refresh();
}
function followCam() { if (S.view !== 'chase' || !AC.length) return; const a = AC[0].position; if (tw) { const c = camPose('chase'); tw.p1 = c.p; tw.t1 = c.t; lastA = a.clone(); return; } if (!lastA) lastA = a.clone(); const d = a.clone().sub(lastA); lastA.copy(a); camera.position.add(d); controls.target.add(d); }
/* ---------- Werte ---------- */
const row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
const tmS = s => s < 100 ? Math.round(s) + ' s' : Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0') + ' min';
function hudHtml() {
  const r = RULE[S.rule], cv = S.mode === 'quiz' && S.conv; $('#hud').classList.toggle('empty', cv); if (cv) return ''; let h = ''; if (S.hide) { for (const i of r.ins) if (i.a < i.b) h += row(i.n, i.f(S.v[i.k])); return h; }
  const e = Math.abs(FL.x) > 1e-6 ? (FL.val / FL.x - 1) * 100 : 0; h = row('<i class="dot" style="--c:' + COL.own + '"></i>Your number', S.val === 'x' ? xTxt(r, FL.x) : uTxt(r, FL.val)) + row('<i class="dot" style="--c:' + COL.ref + '"></i>Exact', xTxt(r, FL.x)) + row('Difference', Math.abs(e) < 0.5 ? 'none' : (e > 0 ? '+' : '−') + Math.abs(e).toFixed(0) + ' %', Math.abs(e) > 15 ? 'bad' : 'ok') + row('Flight time', tmS(S.t), 0, 1); return h;
}
const callEl = $('#call');
function updCall() { const on = S.done && !S.hide, r = RULE[S.rule], good = Math.abs(FL.val - FL.x) <= Math.max(r.tol(S.v, FL.x), Math.abs(FL.m - FL.x) * 1.02), k = on ? FL.txt + good : ''; if (callEl._k === k) return; callEl._k = k; callEl.className = on ? 'on ' + (good ? 'green' : 'amber') : ''; callEl.innerHTML = on ? `<b>${FL.txt}</b>` : ''; }
/* ---------- Bedienung ---------- */
for (const id of ['#cloudBtn', '#cloudBtn2']) $(id).addEventListener('change', e => { S.cloud = e.target.checked; syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', AGAIN_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5V1.8L7 6l5 4.2V7a5.5 5.5 0 1 1-5.5 5.5h-2A7.5 7.5 0 1 0 12 5z"/></svg>';
function togglePlay() { if (S.hide) return; if (S.done) { restart(); S.auto = true; placeAll(1); if (S.view === 'end') go(RULE[S.rule].view, false, true); } else S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#rateBtn').addEventListener('click', () => { S.rate = S.rate === 1 ? 2 : S.rate === 2 ? 0.5 : 1; syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
function syncUi() {
  flight(); gameUi(); checkUi(); $('#cloudBtn').checked = $('#cloudBtn2').checked = S.cloud; const pb = $('#playBtn'); pb.innerHTML = S.done ? AGAIN_I : S.play ? PAUSE_I : PLAY_I; pb.disabled = S.hide; pb.setAttribute('aria-label', S.done ? 'Fly again' : S.play ? 'Pause' : 'Play'); pb.title = S.done ? 'Fly again (space)' : 'Pause or play (space)'; setOut('#rateBtn', { 0.5: 'Slow', 1: 'Normal', 2: 'Fast' }[S.rate]);
  setOut('#hudT', RULE[S.rule].top); if (LES) { LES.refresh(); if (LES.current >= 0) lesAfter(); } dirty = true;
}
function buildInfo() { $('#specs').innerHTML = RULES.map(r => `<li><b>${r.short}</b><span>${r.top}</span></li>`).join('') + [['km/h from kt', '× 2 minus a tenth'], ['lb from kg', '× 2 plus a tenth'], ['°F from °C', '× 2 plus 30'], ['Litres from US gallons', '× 4 minus 5 %']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }
/* ---------- Grösse und Bildschleife ---------- */
let aspect0 = 0;
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); if (aspect0 && Math.abs(aspect0 - camera.aspect) > 0.04) go(S.view, false, S.auto); aspect0 = camera.aspect; dirty = true; }
window.addEventListener('resize', resize);
let lastT = performance.now(), lastUi = 0;
function render(now, dt) {
  placeAll(dt || 0);
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; followCam(); camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else { followCam(); controls.update(); }
  const D = camera.position.distanceTo(controls.target), gy = hY(clamp(camera.position.x, EXT.x0, EXT.x1), clamp(camera.position.z, EXT.z0, EXT.z1)) + Math.min(0.6, 0.05 + D * 0.02); if (camera.position.y < gy) { camera.position.y = gy; camera.lookAt(controls.target); }
  const nr = clamp(Math.min(D * 0.06, (camera.position.y - gy) * 0.2 + 0.05), 0.012, 10); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); }
  scaleAll(); scaleDeco(); terrLod(); drawPast(); labelTexts(); WOLK.step(); AIR.material.uniforms.uT.value = now / 1000 % 1000; renderer.render(scene, camera); updLabels(); updCall(); CURVE.draw();
}
function tick(now) {
  if (!window.MENTAL_STOP) requestAnimationFrame(tick); const dt = clamp((now - lastT) / 1000, 0, 0.1); lastT = now; if (S.play) advance(dt); render(now, dt);
  if (now - lastUi > 150) { lastUi = now; const h = hudHtml(), e = $('#hudTab'); if (e._h !== h) { e._h = h; e.innerHTML = h; } if (S.mode === 'game' && GAME.open) setOut('#gClock', tmS((now - GAME.t0) / 1000)); }
}
/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; S.auto = false; }); controls.maxDistance = 420; controls.minDistance = 0.25; controls.maxPolarAngle = Math.PI * 0.495; skyU.uHigh.value = 0.45;
flight(); placeAll(1); resize(); buildLessons(); buildInfo(); applyTheme();
let tab0 = 'lessons';
Rahmen.init({ onTab: n => { if (n === tab0) return; tab0 = n; if (n === 'practice') newQuestion(); else if (n === 'fly') newTask(); else if (n === 'rules') openRule(LES && LES.current >= 0 ? S.rule : CHK.id); else if (LES.current >= 0) setupLesson(LES.current); else home(); }, onLayout: resize });
function home() { Object.assign(S, { mode: 'les', rule: 'rod', v: defs('rod'), val: 'm', hide: false, auto: true }); restart(); flight(); placeAll(1); go('side', true, true); syncUi(); }
if (LES.current < 0) home(); syncUi(); resize(); go(S.view, true, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { lastT = t; tick(t); });
