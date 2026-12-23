// Start: Ort wählen, Kameras, Schilder, Werte, Zeitleiste, Bedienung, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0; const tSl = $('#tSl'), phone = () => matchMedia('(max-width:820px)').matches;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
function setPlace(p, view, keepT) {
  const ch = S.place !== p || !setPlace.on, ac = setPlace.ac !== S.ac; setPlace.on = 1; setPlace.ac = S.ac; S.place = p; const run = isRun(); HALL.visible = false; SKY.visible = CLOUDS.g.visible = LAND.visible = true; CLOUDS.g.position.y = 620; renderer.toneMappingExposure = 0.95;
  const b = R.AC[S.ac].b, r = b * 0.75, c = keyL.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: r * 6 + 60 }); c.updateProjectionMatrix(); void keepT;
  if (run) recompute(); else if (p === 'fly') flyReset(); $('#timebar').hidden = !run; $('#hand').hidden = p !== 'fly'; stage.classList.toggle('ar-has-time', run); stage.classList.toggle('flying', p === 'fly'); runway(); placeAll(0); go(view || S.view, ch || ac); shadows(); changed();
}

/* ---------- Kameras: [Name, kurz, Ziel, Ort, Faktor für schmale Bilder] in Spannweiten; y ab Bezugspunkt am Boden ---------- */
const VW = {
  all: ['From behind, right', 'Quarter', () => [[-0.28, 0.02, 0], [-1.35, 0.36, 1.05]], 1.55], rear: ['From behind', 'Rear', () => [[-0.3, 0.02, 0], [-2.05, 0.24, 0.10]], 1.55], side: ['From the side', 'Side', () => [[-0.10, 0.04, 0], [-0.18, 0.09, 1.75]], 1.55],
  front: ['From the front', 'Front', () => [[-0.05, 0.02, 0], [1.75, 0.2, 0.75]], 1.5], track: ['Along the runway', 'Runway', null, 1.5],
};
const VLIST = { hov: ['all', 'rear', 'side', 'front'], land: ['side', 'all', 'front', 'track'], to: ['side', 'all', 'front', 'track'], fly: ['side', 'all', 'front'] };
function buildViews() { const seg = $('#camSeg'), L = VLIST[S.place]; if (seg._k === S.place) return; seg._k = S.place; seg.innerHTML = L.map(v => `<button type="button" data-v="${v}"><span class="w">${VW[v][0]}</span><span class="s">${VW[v][1]}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); if (LES) LES.refresh(); })); }
// Bezug der Kamera: folgt dem Flugzeug; ganz nah am Boden nur halb, damit man das Steigen und Sinken sieht. «track» steht fest an der Piste.
const camH = () => { const f = FLEET[S.ac], h = f && f.cs ? f.cs.h : 0, q = R.AC[S.ac].b * 0.12; if (h < q) return h * 0.35; if (S.place === 'hov') return h - q * 0.65; const u = h / q; return h - q * (0.65 + 0.22 * (Math.min(u, 6) - 1) - 1.1 * clamp((u - 6) / 6, 0, 1)); };
// Mit Spiegelflugzeug oder Höhenstufen steht die Kamera still und zeigt alles vom Spiegelbild bis zur obersten Stufe: [Mitte, Höhe des Ausschnitts]
const fitY = () => { if (S.place !== 'hov' || !(S.mirror || S.zone)) return null; const b = R.AC[S.ac].b, top = S.hw + geoOf(S.ac).fl + b * 0.28; return S.mirror ? [-top * 0.2, 2 * top * 1.32] : [Math.max(top, b * 1.08) * 0.42, Math.max(top, b * 1.08) * 1.42]; };
const trk = () => { if (S.place === 'land') { const L = [[0, 0], [0, 1], [15, 1]].map(([dv, ge]) => doJob({ id: S.ac, dv, push: 0, ge }).td.x), u = S.ac === 'a321' ? 2.3 : 1, a = Math.min(...L, endX(RUN)), b = Math.max(...L); return { x: (a + b) / 2, w: (b - a) * 1.15 + 80 * u }; }   // Landung: fester Ausschnitt, damit die Fahne sichtbar wandert
  const a = endX(RUN) || 300, b = S.ghost && endX(RUG) || a, u = S.ac === 'a321' ? 2.3 : 1; return { x: (a + b) / 2, w: Math.max(Math.abs(a - b) * 1.25 + 80 * u, 130 * u) }; };
const anc = () => S.view === 'track' && RUN ? [trk().x - (FLEET[S.ac].cs ? FLEET[S.ac].cs.x : 0), 0] : [0, fitY() ? 0 : camH()];
function camPose(id) {
  const as = Math.max(0.5, camera.aspect), [ax, ay] = anc(), f0 = geoOf(S.ac).fl; if (id === 'track') { const w = trk().w * Math.max(1, 1.5 / as) * 1.05; return { t: V(ax, 0, 0), p: V(ax - w * 0.62, w * 0.42, w * 0.62) }; }
  const b = R.AC[S.ac].b, v = VW[id], [a, p] = v[2](), f = Math.max(1, v[3] / as), ft = fitY(); if (ft) { const t = V(a[0] * b * 0.5, ft[0], 0), d = V(p[0] - a[0], p[1] - a[1], p[2] - a[2]), n = Math.max(d.length() * b * f, ft[1] / (2 * Math.tan(camera.fov * DEG / 2)) + b * 0.3); return { t, p: t.clone().add(d.normalize().multiplyScalar(n)) }; }
  const t = V(a[0] * b + ax, a[1] * b + ay + f0, a[2] * b), q = V(p[0] * b + ax, p[1] * b + ay + f0, p[2] * b); return { t, p: t.clone().add(q.sub(t).multiplyScalar(f)) };
}
function shiftView() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const s = phone() ? S.place === 'fly' ? [0.06, -0.04] : [0.05, 0.08] : w / h < 1.35 ? [0.08, 0.05] : [0.06, 0.02]; camera.setViewOffset(w, h, Math.round(s[0] * w), Math.round(-s[1] * h), w, h); }   // Platz für die Wertekarte oben rechts
let tw = null;
function go(id, instant) {
  if (!VLIST[S.place].includes(id)) id = VLIST[S.place][0]; buildViews(); const jump = instant || (S.view === 'track') !== (id === 'track'); S.view = id; const c = camPose(id), b = R.AC[S.ac].b;
  $$('#camSeg [data-v]').forEach(e => { const on = e.dataset.v === id, sg = $('#camSeg'); e.setAttribute('aria-pressed', on); if (on && sg.scrollWidth > sg.clientWidth) sg.scrollLeft = e.offsetLeft - (sg.clientWidth - e.offsetWidth) / 2; });
  controls.minDistance = b * 0.2; controls.maxDistance = id === 'track' ? 1600 : b * (fitY() ? 16 : 7); controls.maxPolarAngle = Math.PI * 0.497; shiftView(); camera.near = Math.max(0.1, b * 0.012); camera.far = 14000; camera.updateProjectionMatrix(); changed(); go.a = anc(); go.fit = !!fitY();
  if (jump || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
}

/* ---------- Schilder ---------- */
const FN = () => FLEET[S.ac], bN = () => R.AC[S.ac].b, on = f => () => { const q = FN(); return !!q && (!f || f(q)); }, W3 = (f, x, y, z) => f.g.localToWorld(V(x, y, z));
label('Tip vortex', '', CC.dev, () => { const f = FN(); return W3(f, -bN() * 0.95, f.core[1] + bN() * 0.04, f.core[0]); }, on(f => f.on && S.sheet && !S.flow && f.core && S.view !== 'side'), 2);
label('Downwash', '', CC.lo, () => V(-bN() * 0.32, FN().g.position.y - bN() * (FN().hgF > bN() * 0.4 ? 0.12 : 0) , 0), on(f => f.on && S.flow), 1);
label('Air turned sideways', '', CC.up, () => V(-bN() * 0.32, bN() * 0.025, bN() * 0.52), on(f => f.on && S.flow && f.hgF < bN() * 0.4), 2);
label('Mirror aircraft', '', '#4aa3ff', () => V(bN() * 0.1, -FN().g.position.y, 0), on(() => MIR.g.visible), 1);
label('Lift', '', CC.lift, () => FP.o.clone().lerp(FP.l, 0.55).add(V(-bN() * 0.02, 0, 0)), on(() => FA.lift.visible), 1);
label('Induced drag', '', CC.drag, () => FP.l.clone().add(V(0, bN() * 0.02, 0)), on(() => FA.drag.visible), 2);
label('Vertical', '', '#8796ab', () => FP.o.clone().add(V(bN() * 0.03, bN() * 0.16, 0)), on(() => FA.ref.visible), 5);
label('Tail force', '', '#7c3aed', () => FA.tail.position.clone().add(V(-bN() * 0.02, 0, 0)), on(() => FA.tail.visible), 1);
label('Nose goes down', '', '#e09a1c', () => FA.nose.position.clone(), on(() => FA.nose.visible), 2);
const ZN = { 1: '1 span', 0.5: '½ span', 0.25: '¼ span', 0.1: '1/10 span' }; for (const z of ZL) { const o = label(ZN[z.q], '', z.c, () => V(-bN() * 0.42, z.q * bN(), bN() * 0.3), on(() => ZON.visible), z.q === 0.1 ? 6 : 3); o.zq = z.q; }
label('Without ground effect', '', OR, () => FN().gh.localToWorld(V(0, bN() * 0.16, 0)), on(f => f.gh && f.gh.visible), 1);
label('Touchdown', 'real landing', GN, () => FLG.a.localToWorld(FLG.a.p.position.clone().setY(FLG.a.p.scale.y)), on(() => TRK.visible && FLG.a.visible && S.place === 'land'), 2);
label('Touchdown', 'no ground effect', OR, () => FLG.b.localToWorld(FLG.b.p.position.clone().setY(FLG.b.p.scale.y)), on(() => TRK.visible && FLG.b.visible && S.place === 'land' && S.view === 'track'), 2);
label('Lift-off', 'real take-off', GN, () => FLG.a.localToWorld(FLG.a.p.position.clone().setY(FLG.a.p.scale.y)), on(() => TRK.visible && FLG.a.visible && S.place === 'to'), 2);
label('Lift-off', 'no ground effect', OR, () => FLG.b.localToWorld(FLG.b.p.position.clone().setY(FLG.b.p.scale.y)), on(() => TRK.visible && FLG.b.visible && S.place === 'to' && S.view === 'track'), 2);
label('Trees', '13 m high', '#2f7d3a', () => V(TRK.position.x + WOOD.position.x, 15, 0), on(() => TRK.visible && WOOD.visible), 4);

/* ---------- Werte oben rechts und Ansage ---------- */
const hudTab = $('#hudTab'), row = (n, a, bad) => `<tr><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`, setOut = (id, v) => { const e = $(id); if (e.textContent !== v) e.textContent = v; };
function hudHtml() {
  const c = cNow(), n = GE.AC[S.ac].n; if (!c) return [n, '']; const base = row('Wheels', f1(c.h) + ' m') + row('Wing height / span', lesVal('hb')) + row('Induced drag', pct(c.kd));
  if (S.place === 'hov') return [n, base + (S.tail ? row('Downwash at tail', lesVal('td')) : row('Angle of attack', f1(c.al) + '°'))];
  return [n, row('Airspeed', Math.round(c.kt) + ' kt') + row('Wheels', f1(c.h) + ' m') + row('Vertical speed', fmt(Math.round(c.vs / 10) * 10 || 0).replace('-', '−') + ' ft/min') + row('Pitch', f1(c.th) + '°') + row('Induced drag', c.air || c.kt > 25 ? pct(c.kd) : '0') + (S.place === 'to' || S.mode === 'to' && S.place === 'fly' ? row('Thrust − drag', kN(c.T - c.dr), c.T - c.dr < 30) : '')];
}
const callEl = $('#call');
function updCall() {
  const c = cNow(); let m = null; if (!c) return;
  const q = GE.hb(S.ac, c.h); if (S.place === 'hov') m = q > 1.05 ? ['blue', 'Free air', 'Full downwash, full induced drag'] : q > 0.5 ? ['amber', 'Edge of ground effect', 'Below one wing span'] : ['green', 'In ground effect', 'Less downwash, less induced drag'];
  else if (S.place === 'land') { const f = RUN.e('float'), d = RUN.td; m = d && S.t > d.t ? S.push && d.th < 1.5 ? ['red', 'Nosewheel first', `${Math.round(d.kt)} kt, pitch ${f1(d.th)}°`] : ['green', 'Touchdown', `${fmt(d.x)} m after the threshold`] : f && S.t > f.t ? S.push && S.t > f.t + 0.8 ? ['red', 'Pushing', 'The nose goes down, the speed is still high'] : ['amber', 'Floating', 'Power idle, little drag'] : RUN.e('flare') && S.t > RUN.e('flare').t ? ['blue', 'Flare', ''] : ['blue', 'Final approach', '3° glide path']; }
  else if (S.place === 'to') { const l = RUN.lift, tr = RUN.e('trees'), cl = RUN.e('climb'); m = tr && S.t > tr.t - 1.5 ? ['red', 'Into the trees', `Only ${f1(c.h)} m high at the end`] : !l || S.t < l.t ? RUN.e('rot') && S.t > RUN.e('rot').t ? ['blue', 'Pulling', `${Math.round(c.kt)} kt`] : ['blue', 'Take-off roll', 'Full power'] : S.how === 'soft' && (!cl || S.t < cl.t) ? ['green', 'Accelerating low', 'Drag is small down here'] : c.h > 1.5 && c.T - c.dr < (S.ac === 'c172' ? 170 : 0) && S.hot ? ['red', 'No climb', 'The drag is as large as the thrust'] : c.kd < 0.9 ? ['green', 'Airborne in ground effect', ''] : ['blue', 'Out of ground effect', c.vs > 100 ? 'Climbing' : '']; }
  else m = FLY.res ? FLY.res : c.st ? ['red', 'Stall', 'Lower the nose'] : S.mode === 'land' ? FLY.s.td ? ['green', 'Touchdown', ''] : c.h < 1.2 && c.h > 0 ? ['amber', 'Floating', FLY.lev > 0.03 ? 'Close the power' : 'Hold the attitude'] : c.h < 5.5 ? ['green', 'Flare', 'Pull gently'] : ['blue', 'Final approach', 'Aim for the threshold'] : !FLY.s.lift ? c.kt > 48 ? ['green', 'Pull now', `${Math.round(c.kt)} kt`] : ['blue', 'Take-off roll', 'Pull at 50 kt'] : c.kt < 63 && c.h > 2.2 ? ['amber', 'Too high, too slow', 'Lower the nose'] : c.kt < 63 ? ['green', 'Stay low', 'Accelerate to 65 kt'] : ['green', 'Climb', 'Over the trees'];
  const k = m.join(); if (callEl._k === k) return; callEl._k = k; callEl.className = 'on ' + m[0]; callEl.innerHTML = `<b>${m[1]}</b><span>${m[2]}</span>`; $('#hint').classList.add('gone');
}

/* ---------- Bedienung ---------- */
$$('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
$('#hwSl').addEventListener('input', e => { S.hw = hOf(+e.target.value); if (fitY()) go(S.view, true); syncUi(); }); $('#dvSl').addEventListener('change', e => act('dv:' + e.target.value)); $('#dvSl').addEventListener('input', e => setOut('#dvOut', '+' + e.target.value + ' kt'));
const hOf = u => Math.round(45 * u * u * 20) / 20, uOf = h => Math.sqrt(h / 45);                                   // Höhenregler: unten feiner
$('#ghBtn').addEventListener('change', e => act('ghost:' + (e.target.checked ? 1 : 0))); $('#gh2Btn').addEventListener('change', e => act('ghost:' + (e.target.checked ? 1 : 0))); $('#pushBtn').addEventListener('change', e => act('push:' + (e.target.checked ? 1 : 0))); $('#hotBtn').addEventListener('change', e => act('hot:' + (e.target.checked ? 1 : 0))); $('#softBtn').addEventListener('change', e => act('soft:' + (e.target.checked ? 1 : 0)));
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', mmss = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
function togglePlay() { if (S.place === 'fly') { if (FLY.res) act('new:' + S.mode); else S.play = !S.play; return; } if (!isRun()) return; if (!S.play && S.t >= RUN.T - 0.05) S.t = T0(); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.t = T0(); S.play = true; syncUi(); }); $('#rateBtn').addEventListener('click', () => { S.rate = { 1: 0.5, 0.5: 0.25, 0.25: 2, 2: 4, 4: 1 }[S.rate] || 1; syncUi(); });
tSl.addEventListener('input', () => { S.play = false; S.t = clamp(+tSl.value, 0, RUN ? RUN.T : 0); changed(); syncUi(); });
$('#againBtn').addEventListener('click', () => act('new:' + S.mode)); const setPw = v => { FLY.lev = clamp(v, 0, 1); $('#pwSl').value = FLY.lev; setOut('#pwOut', Math.round(FLY.lev * 100) + ' %'); }; $('#pwSl').addEventListener('input', e => setPw(+e.target.value)); $('#idleBtn').addEventListener('click', () => setPw(0)); $('#fullBtn').addEventListener('click', () => setPw(1));
document.addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || /BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.tagName === 'INPUT' && e.target.type !== 'range') return; const k = e.key.toLowerCase(); if (k === ' ') { togglePlay(); e.preventDefault(); } if (S.place === 'fly') { if (k === 'a') setPw(FLY.lev + 0.1); if (k === 'z' || k === 'y') setPw(FLY.lev - 0.1); } });
function syncUi() {
  buildViews(); $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', lesActive(b.dataset.act))); if (!$('#hwSl').matches(':active')) $('#hwSl').value = uOf(S.hw); setOut('#hwOut', f1(S.hw) + ' m'); if (!$('#dvSl').matches(':active')) $('#dvSl').value = S.dv; setOut('#dvOut', S.dv ? '+' + S.dv + ' kt' : 'none'); $('#ghBtn').checked = $('#gh2Btn').checked = S.ghost; $('#pushBtn').checked = !!S.push; $('#hotBtn').checked = !!S.hot; $('#softBtn').checked = !!S.soft;
  if (RUN) { tSl.max = RUN.T; tSl.value = S.t; } setOut('#tOut', mmss(S.t)); setOut('#rateBtn', { 0.5: '×½', 0.25: '×¼' }[S.rate] || '×' + S.rate); const pb = $('#playBtn'); if (pb._p !== S.play) { pb._p = S.play; pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); } setPw(FLY.lev); if (isRun()) resTable(); $('#hand').classList.toggle('done', !!FLY.res);
  if (LES) { LES.refresh(); lesAfter(); } uiDirty = true; lastPanel = 0;
}
$('#specs').innerHTML = [['Begins at a wing height of', '1 span'], ['Less induced drag at 1 span', '1.4 %'], ['Less induced drag at ¼ span', '23.5 %'], ['Less induced drag at 1/10 span', '47.6 %'], ['Pitching moment, entering', 'nose down'], ['Pitching moment, leaving', 'nose up']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');

/* ---------- Grösse, hell und dunkel ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); FL.px.value = 1.1 * Math.tan(camera.fov * DEG / 2) / h * (LOW ? 1.4 : 1); const a0 = camera.aspect; camera.aspect = w / h; shiftView(); camera.updateProjectionMatrix(); if (Math.abs(a0 - camera.aspect) > 0.05) go(S.view, true); dirty = uiDirty = true; }
window.addEventListener('resize', resize); const themeCh = () => { applyTheme(); shadows(); changed(); };
new MutationObserver(themeCh).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', themeCh);

/* ---------- Bildschleife ---------- */
const TRACE = () => CHART === 'cla' ? drawCla : CHART === 'pow' ? drawPow : S.place === 'hov' ? drawKd : drawProf;
function drawPanels(now) { if (now - lastPanel < 250) return; lastPanel = now; for (const [id, f] of [['#kdCv', drawKd], ['#claCv', drawCla], ['#ldCv', drawProf], ['#toCv', drawProf], ['#pwCv', drawPow], ['#flCv', drawProf]]) { const e = $(id); if (e && e.offsetParent !== null) f(chartBase(e)); } lesAfter(); }
let last = performance.now(), lastUi = 0;
function frame(now, dt) {
  const run = S.play ? dt : 0; if (isRun() && S.play) { S.t = Math.min(RUN.T, S.t + dt * S.rate); if (S.t >= RUN.T) { S.play = false; syncUi(); } } if (S.place === 'fly') { stickStep(dt); ST.x = 0; if (S.play) { flyStep(dt); if (FLY.res) syncUi(); } stickUi(); }
  placeAll(S.place === 'hov' ? dt : run); const a = anc(), o = go.a || a, dx = a[0] - o[0], dy = a[1] - o[1]; go.a = a; if (dx || dy) { for (const q of [camera.position, controls.target].concat(tw ? [tw.p0, tw.t0, tw.p1, tw.t1] : [])) { q.x += dx; q.y += dy; } }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update(); if (camera.position.y < 0.5) camera.position.y = 0.5;
  if (now - lastUi > 150 || uiDirty) { lastUi = now; uiDirty = false; const [ti, h] = hudHtml(), tc = $('#trace'); setOut('#hudT', ti); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; } updCall(); tc.hidden = phone(); if (!tc.hidden) TRACE()(small(tc)); if (isRun()) { setOut('#tOut', mmss(S.t)); if (document.activeElement !== tSl || S.play) tSl.value = S.t; } }
  renderer.render(scene, camera); updLabels(); drawPanels(now);
}
function tick(now) { if (window.GEF.stop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Start ---------- */
buildLessons(); applyTheme();
const base = (o, p, v) => { const a = S.ac; Object.assign(S, DEF()); S.ac = a; Object.assign(S, o); CHART = ''; S.play = true; S.rate = 1; setPlace(p, v); };
const TABP = { height: () => { if (S.place !== 'hov') base({}, 'hov', 'all'); }, landing: () => { if (S.place !== 'land') base({ dv: 5 }, 'land', 'side'); }, takeoff: () => { if (S.place !== 'to') base({ ac: S.ac === 'a321' ? 'a321' : S.ac, how: 'normal', hot: S.ac === 'a321' ? 0 : 1 }, 'to', 'side'); }, fly: () => { if (S.place !== 'fly') base({ ac: 'c172', mode: 'land' }, 'fly', 'side'); } };
Rahmen.init({ onTab: n => { if (TABP[n]) TABP[n](); changed(); syncUi(); }, onLayout: resize });
setPlace('hov', 'all'); resize(); syncUi(); go('all', true);
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
