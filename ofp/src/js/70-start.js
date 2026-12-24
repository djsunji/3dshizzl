// Start: Schilder, Kameras (Blick auf die Angabe), Werte oben rechts, Menüs «Plan» und «Fly», Grösse und Bildschleife.
const phone = () => matchMedia('(max-width:820px)').matches, has = (...k) => () => S.view !== 'chase' && k.some(q => S.show.includes(q));
function setOut(id, v) { const e = $(id); if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }
/* ---------- Schilder ---------- */
const NAME = { LSZH: 'Zurich', LEVC: 'Valencia' };
ROWS.forEach((r, i) => { const l = label(NAME[r.n] || r.n, '', r.x ? AMB : BLU, () => M3(r.d).add(V(0, r.d === 0 || r.d === MAIN.D ? 0.05 : 0.07, 0)), () => { if (S.show.includes('mass') && (r.d === 0 || r.d === MAIN.D)) return false; if (r.d === 0 || r.d === MAIN.D) return true; if (S.view === 'chase') return Math.abs(i - nowRow()) < 3; return S.show.includes('fix') && (!r.x || ['fir', 'level', 'wpt', 'fl', 'efob', 'afob'].includes(S.item) || S.row === i); }, r.d === 0 || r.d === MAIN.D ? 1 : S.row === i ? 0 : r.x ? 4 : 2); l.row = i; });
function rowLabels() { for (const l of LB) if (l.row !== undefined) { const r = ROWS[l.row], it = ITEM[S.item], live = S.item === 'ato' || S.item === 'afob', x = RUN().x[l.row], v = live ? (l.row <= nowRow() && r.d ? S.item === 'ato' ? `${clk(x.clock)} (${sgn(check(S.day, l.row).dT)} min)` : `${fmt(x.fob)} (${sgn(check(S.day, l.row).dF)})` : '') : it && it.v && S.view === 'foc' ? it.v(r) : ''; setLabel(l, (NAME[r.n] || r.n) + (v ? ' · ' + v : '')); l.pr = S.row === l.row ? 0 : l.row === 0 || l.row === ROWS.length - 1 ? 1 : r.x ? 4 : 2; } }
label('Alicante', '', ORA, () => P3(ALT[2][1], ALT[2][2], 8), has('alt'), 1); label('Final reserve', '30 min', LAY.frf[1], () => P3(ALT[2][1], ALT[2][2], 34), has('hold'), 2); label('Holding', '', '#c98500', () => M3(MAIN.D - 34).add(V(0.2, 0.05, 0)), has('wait'), 2);
label('Ground ' + AVG.gd + ' NM', '', '#64748b', () => OG(MAIN.D * 0.72, 0.13, 0.06), has('nam'), 1); label('Air ' + AVG.nam + ' NM', '', '#38bdf8', () => OG(MAIN.D * 0.6, -0.13, 0.06), has('nam'), 1);
label('Marseille', 'LFMM', VIO, () => { const r = RW('MOBLA'), q = MAIN.pos(r.d + 45); return P3(q[0], q[1], 0).setY(1.0); }, has('fir'), 1); label('Barcelona', 'LECB', VIO, () => { const r = RW('GULFO'), q = MAIN.pos(r.d + 40); return P3(q[0], q[1], 0).setY(1.0); }, has('fir'), 1);
const mP = (d, m, k) => () => { const p = OG(d, 0.5, 0); return V(p.x + (k || 0), p.y + m * MASSK, p.z); };
label('MTOW', fmt(LIM.mtow), RED, mP(0, LIM.mtow, 0.3), has('mass'), 1); label('MZFW', fmt(LIM.mzfw), '#c98500', mP(0, LIM.mzfw, 0.3), has('mass'), 2); label('Take-off mass', fmt(P0.tow), BLU, mP(0, P0.tow - 1500, -0.4), has('mass'), 1); label('MLW', fmt(LIM.mlw), RED, mP(MAIN.D, LIM.mlw, 0.3), has('mass'), 1); label('Landing mass', fmt(P0.lw), BLU, mP(MAIN.D, P0.lw - 1500, -0.4), has('mass'), 1);
ALTFL.concat({ fl: 380, p: P0 }).forEach((a, k) => label('FL' + a.fl, k < 2 ? `+${COR.fl[k].kg} kg` : 'planned', [AMB, '#fb7185', BLU][k], () => D3(MAIN, a.p.m, MAIN.D * (0.28 + k * 0.2)), has('corr'), 1));
WLF.forEach(fl => label('FL' + fl, '', '#0284c7', () => { const q = MAIN.pos(RW('KAMAR').d); return V(mx(q[1]) - 0.05, 1.55 + (fl - 380) * 0.0125, mz(q[0])); }, has('lvl'), 2));
const TV = (o, k) => () => (MK[o] && MK[o][k]) || V(0, -9, 0);
label('TAS', '', '#38a3ff', TV('triP', 'tas'), has('tri'), 0); label('Wind ', '', '#c98500', TV('triP', 'wind'), has('tri'), 0); label('GS', '', MAG, TV('triP', 'gs'), has('tri'), 0);
label('True north', '', '#64748b', TV('roseP', 'tn'), has('rose'), 0); label('Magnetic north', '', '#c98500', TV('roseP', 'mn'), has('rose'), 0); label('Track', '', MAG, TV('roseP', 'tk'), has('rose'), 0);
label('E195-E2', '', MAG, () => AC.p.clone().add(V(0, 0.004 * OWN.scale.x, 0)), () => OWN.visible && S.view !== 'chase' && S.t > 2 && S.t < tEnd() - 1, 6);

/* ---------- Kameras ---------- */
const VIEWS = [['foc', 'Plan item', 'Item'], ['over', 'Overview', 'All'], ['map', 'From above', 'Map'], ['side', 'From the side', 'Side'], ['chase', 'Behind', 'Behind']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
const VIEWP = { over: { p: () => ALLES().concat([P3(38.28, -0.56, 4)]), d: SUED }, map: { p: ALLES, d: OBEN }, side: { p: ALLES, d: SEITE } };
// freier Teil der Bühne neben dem Fenster: Verschiebung des Bildes, halbe Öffnung (tan) nach Breite und Höhe
const hudOn = () => { const e = $('#hud'); return !!(e && e.offsetParent); }; let hudWas = false;
const FREE = { ox: 0, oy: 0, tx: 1, ty: 0.36 };
function free() {
  const w = stage.clientWidth, h = stage.clientHeight, [l0, t0] = KARTE.inset(), l = l0 ? l0 + 14 : 0, hd = $('#hud'), hv = hudOn() && S.view !== 'chase', wide = w - l > 760, hr = hv && !wide ? hd.offsetTop + hd.offsetHeight : 0, r = hv && wide ? hd.offsetWidth + 10 : 0, t = Math.max(t0, hr), b = phone() ? 46 : 60, k = Math.tan(camera.fov * DEG / 2) / (h / 2), W = w - l - r, H = Math.max(120, h - t - b * (t ? 1 : 0.5));
  FREE.ox = (l - r) / 2; FREE.oy = t ? (t - b) / 2 : 0; FREE.tx = k * W / 2 * 0.84; FREE.ty = k * H / 2 * 0.8; camera.setViewOffset(w, h, -FREE.ox, -FREE.oy, w, h);
}
// Kamera so weit weg, dass alle Punkte im freien Teil liegen
function fit(pts, d) {
  const u = V(...d).normalize(), up = V(0, 1, 0), rt = up.clone().cross(u); if (rt.lengthSq() < 1e-4) rt.set(1, 0, 0); rt.normalize(); const v = u.clone().cross(rt), q = pts.map(p => [p.dot(rt), p.dot(v), p.dot(u)]), t = [0, 1, 2].map(i => (Math.min(...q.map(a => a[i])) + Math.max(...q.map(a => a[i]))) / 2); let D = 0.1;
  for (let k = 0; k < 12; k++) { D = 0.05; for (const a of q) D = Math.max(D, a[2] - t[2] + Math.max(Math.abs(a[0] - t[0]) / FREE.tx, Math.abs(a[1] - t[1]) / FREE.ty)); const lo = [9, 9], hi = [-9, -9]; for (const a of q) for (let i = 0; i < 2; i++) { const s = (a[i] - t[i]) / (D - (a[2] - t[2])); lo[i] = Math.min(lo[i], s); hi[i] = Math.max(hi[i], s); } for (let i = 0; i < 2; i++) t[i] += (lo[i] + hi[i]) / 2 * D * 0.7; }
  const c = rt.multiplyScalar(t[0]).addScaledVector(v, t[1]).addScaledVector(u, t[2]); return { t: c, p: c.clone().addScaledVector(u, D) };
}
function camPose(id) {
  if (id === 'chase') { const d = V(AC.d.x, 0, AC.d.z).normalize(), n = V(-d.z, 0, d.x), b = 1.15 * Math.max(1, 0.45 / FREE.tx); return { t: AC.p.clone().addScaledVector(d, 0.35), p: AC.p.clone().addScaledVector(d, -b).addScaledVector(n, -b * 0.3).add(V(0, b * 0.34, 0)) }; }
  const f = id === 'foc' ? (ITEM[S.foc] || {}).foc || VIEWP.over : VIEWP[id]; return fit(f.p(), f.d);
}
let tw = null, lastP = null;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function go(id, instant) {
  if (id === 'foc' && !S.foc) id = 'over'; S.view = id; free(); placeOwn(); const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); $('#camSeg [data-v=foc]').hidden = !S.foc; showBtn(id); lastP = AC.p.clone(); visGroups();
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), d: 1200, p1: c.p, t1: c.t }; changed();
}
const refit = () => go(S.view);
function followCam() { if (S.view !== 'chase') return; const d = AC.p.clone().sub(lastP || AC.p); lastP = AC.p.clone(); if (d.length() > 0.6) { go('chase', true); return; } if (tw) { [tw.p0, tw.t0, tw.p1, tw.t1].forEach(v => v.add(d)); } else { camera.position.add(d); controls.target.add(d); } }

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls) => `<tr><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
function hudHtml() {
  const r = RUN(), i = nowRow(), c = check(S.day, i), n = Math.min(ROWS.length - 1, i + 1), s = atT(r, S.t), end = S.t >= r.end - 0.01, est = r.x[i].clock + ROWS[n].acc - ROWS[i].acc;
  return row(end ? 'Landed' : 'Next: ' + (NAME[ROWS[n].n] || ROWS[n].n), end ? clk(r.to + r.end) : clk(est)) + row('Time', c.dT === 0 ? (r.to > TO ? 'as revised' : 'as planned') : `${Math.abs(c.dT)} min ${c.dT > 0 ? 'late' : 'early'}`, Math.abs(c.dT) > 2 ? 'bad' : '') + row('Fuel on board', fmt(s.fob) + ' kg') + row('Against the plan', Math.abs(c.dF) < 25 ? 'as planned' : sgn(c.dF) + ' kg', c.dF < -300 ? 'bad' : '') + row(end ? 'Left after landing' : 'Expected at landing', fmt(c.land) + ' kg', c.land < c.need ? 'bad' : '') + row('Alternate + reserve', fmt(c.need) + ' kg');
}
/* ---------- Menü «Plan» ---------- */
$('#items').innerHTML = SECT.map(s => `<h3 class="ar-h3">${s}</h3><div class="itl">${ITEMS.filter(i => i.s === s).map(i => `<button type="button" data-i="${i.k}" aria-expanded="false"><b>${i.n}</b><span></span></button>`).join('')}</div>`).join('');
$$('#items [data-i]').forEach(b => b.addEventListener('click', () => pickItem(b.dataset.i, S.row, true)));
$('#rowSeg').innerHTML = '<button type="button" data-k="-1">All</button>' + ROWS.map((r, i) => i ? `<button type="button" data-k="${i}">${r.n}</button>` : '').join('');
$$('#rowSeg button').forEach(b => b.addEventListener('click', () => { const k = ITEM[S.item] && ITEM[S.item].col ? S.item : 'wpt'; pickItem(k, +b.dataset.k); }));
/* ---------- Menü «Fly» ---------- */
$('#daySeg').innerHTML = Object.entries(DAYS).map(([k, d]) => `<button type="button" data-k="${k}"${k === 'late' ? ' class="wide"' : ''}>${d.n}<small>${d.s}</small></button>`).join('');
$$('#daySeg button').forEach(b => b.addEventListener('click', () => { setDay(b.dataset.k); if (S.t >= tEnd() - 1) startAt(0); S.play = true; syncUi(); }));
$('#jump').innerHTML = ['LSZH', 'MOBLA', 'SIRVA', 'RODAN', 'KAMAR', 'GULFO', 'BARSO', 'EBRON', 'LEVC'].map(n => `<button type="button" data-k="${n}">${NAME[n] || n}</button>`).join('');
$$('#jump button').forEach(b => b.addEventListener('click', () => { startAt(b.dataset.k); if (S.view === 'chase') go('chase', true); syncUi(); }));
const seg0 = (id, f) => $$(id + ' button').forEach(b => b.addEventListener('click', () => { f(b.dataset.k); syncUi(); })); seg0('#rateSeg', k => { S.rate = +k; });
seg0('#showSeg', k => { S.show = k === 'none' ? ['fix'] : ['fix', k]; S.item = { fuel: 'afob', wind: 'wind', mora: 'mora' }[k] || 'ato'; S.row = -1; S.foc = S.item; if (S.view === 'foc') go('over'); visGroups(); KARTE.aim(); });
function verdict() { const r = RUN(), i = nowRow(), c = check(S.day, i), end = S.t >= r.end - 0.01, miss = c.tof - c.sum; if (!i) return ['ok', 'Ready. The first line stands: take-off time and take-off fuel.']; if (miss > 100) return ['bad', `Fuel on board + fuel used = ${fmt(c.sum)} kg, ${fmt(miss)} kg less than at take-off. Suspect a leak.${c.land < c.need ? ' Alternate and final reserve are no longer covered.' : ''}`]; if (end) return ['ok', `Landed with ${fmt(c.land)} kg, needed were ${fmt(c.need)} kg. The entries are complete.`]; if (c.dT > 2 && S.day === 'wind') return ['warn', `${c.dT} minutes late and ${fmt(-c.dF)} kg less than planned, and it grows: the wind is stronger. Tell ATC the new estimate. The fuel is still enough.`]; if (c.dF < -40) return ['warn', `${fmt(-c.dF)} kg less than planned. ${fmt(c.land - c.need)} kg remain above alternate and final reserve.`]; return ['ok', 'Time and fuel are close to the plan.']; }

const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.t >= tEnd() - 0.05) startAt(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#rateBtn').addEventListener('click', () => { const R = [0.5, 1, 2, 4]; S.rate = R.find(r => r > S.rate) || 0.5; syncUi(); });
$('#tSl').addEventListener('input', e => { S.t = +e.target.value / 1000 * tEnd(); S.play = false; if (S.view === 'chase') { placeOwn(); go('chase', true); } syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
let tabNow = 'lessons';
function syncUi() {
  const pr = (id, v) => $$(id + ' button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(v))); pr('#daySeg', S.day); pr('#rateSeg', S.rate); pr('#rowSeg', ITEM[S.item] && ITEM[S.item].col ? S.row : 'x'); pr('#showSeg', ['fuel', 'wind', 'mora'].find(k => S.show.includes(k)) || 'none');
  $$('#items [data-i]').forEach(b => { const o = b.dataset.i === S.item; b.classList.toggle('on', o); b.setAttribute('aria-expanded', o); if (o) { const h = txt(ITEM[S.item]), e = b.lastElementChild; if (e._h !== h) { e._h = h; e.innerHTML = h; } } });
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate * 60); setOut('#hudT', DAYS[S.day].n); if (LES) LES.refresh(); visGroups(); changed();
}
$('#specs').innerHTML = [['Fuel check', 'at most 60 min apart'], ['Contingency, basic', '5 %, at least 5 min'], ['Final reserve, jet', '30 min at 1,500 ft'], ['NAM', 'NGM × TAS ÷ GS'], ['Leg time', 'distance ÷ GS × 60'], ['New estimate to ATC', 'over 2 min'], ['Route MORA', '10 NM, 1,000 or 2,000 ft'], ['OFP is kept for', '3 months']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');

/* ---------- Grösse und Bildschleife ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const ch = resize.w !== w || resize.h !== h; resize.w = w; resize.h = h; renderer.setSize(w, h, false); camera.aspect = w / h; free(); camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); dirty = true; if (ch && LES) { KARTE.aim(); go(S.view, true); } }
window.addEventListener('resize', resize);
function changed() { dirty = true; }
function advance(dt) { if (LES.current >= 0 && tabNow === 'lessons' && S.row > 0 && S.t > RUN().x[S.row].t + 0.4) { startAt(ROWS[S.row - 1].n); return; } if (S.t >= tEnd() - 0.001) { S.hold = (S.hold || 0) + dt; if (S.hold > 4 && LES.current >= 0 && tabNow === 'lessons') { startAt(S.from === 'LEVC' ? 0 : S.from); if (S.view === 'chase') { placeOwn(); go('chase', true); } } else if (S.hold > 4) { S.play = false; S.hold = 0; syncUi(); } return; } S.hold = 0; S.t = Math.min(tEnd(), S.t + dt * S.rate); }
let last = performance.now(), lastUi = 0;
function render(now, dt) {
  drawPath(); placeOwn(); followCam();
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
  const g = Math.max(0, gYp(camera.position)) + 0.05; if (camera.position.y < g) { camera.position.y = g; camera.lookAt(controls.target); }
  placeOwn(); drawRings(); if (SG.fix) SG.fix.children.forEach(m => { if (m.userData.i !== undefined) m.scale.setScalar(clamp(camera.position.distanceTo(m.position) * PX.k * (S.row === m.userData.i ? 8 : 5.5), 0.004, 0.2)); }); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; if (m.uniforms.uT) m.uniforms.uT.value = now / 1000 % 1000; }); if (E195 && E195.fans) E195.fans.forEach(f => f.set && f.set(now / 90));
  rowLabels(); renderer.render(scene, camera); updLabels(); KARTE.draw(dt);
}
function tick(now) {
  if (!window.OFP_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play && !S.quiz) advance(dt); render(now, dt);
  if (now - lastUi > 150) { lastUi = now; const ho = hudOn(); if (ho !== hudWas) { hudWas = ho; if (S.view !== 'chase') refit(); } const hh = hudHtml(); setOut('#hudTab', hh); const v = verdict(); setOut('#verdict', v[1]); $('#verdict').className = 'verdict ' + v[0]; if (document.activeElement !== $('#tSl') || S.play) $('#tSl').value = S.t / tEnd() * 1000; if (LES && LES.current >= 0 && nowRow() !== tick.r) { tick.r = nowRow(); LES.refresh(); } }
}
/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; }); controls.maxDistance = 40; controls.minDistance = 0.4; camera.near = 0.02; camera.far = 200; camera.updateProjectionMatrix(); skyU.uHor.value.set('#cfe2f4');
S.show = ['fix']; KARTE.mode('card'); buildLessons(); applyTheme(); skyU.uHor.value.setRGB(0.70, 0.79, 0.88); skyU.uBot.value.setRGB(0.70, 0.79, 0.88);
Rahmen.init({ onTab: n => {
  const was = tabNow; tabNow = n; if (n === 'practice') { if (!S.quiz) newQuestion(); changed(); return; }
  if (S.quiz || QZ.on) { quizOff(); Object.assign(S, DEF, { show: ['fix'] }); KARTE.aim(); startAt(0); go('over'); }
  if (n === 'plan' && was !== 'plan') { if (!phone()) KARTE.mode('half'); S.capOn = false; if (!S.item) pickItem('title', -1, true); else { KARTE.aim(); go(S.view); } } else if (was === 'plan' && S.chart === 'half') { KARTE.mode('card'); KARTE.aim(); go(S.view); }
  if (n === 'fly' && was !== 'fly') { S.item = 'afob'; S.foc = ''; S.row = -1; S.show = ['fix', 'fuel']; S.capOn = false; S.rate = 1; if (S.t >= tEnd() - 1) startAt(0); S.play = true; KARTE.aim(); KARTE.caption(); go('over'); } syncUi();
}, onLayout: resize });
if (LES.current < 0) startAt(0); syncUi(); resize(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; tick(t); });
