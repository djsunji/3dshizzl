// Start: Ort wählen, Kameras, Schilder, Werte, Bedienung, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0;
function setPlace(p, view, snap) {
  const ch = S.place !== p; S.place = p; if (AIR()) ensure(p);
  const air = AIR(); TUN.visible = !air; SKY.visible = CLOUDS.g.visible = air; scene.fog = air ? null : HFOG; for (const k in AG) AG[k].visible = k === p; PATHL.visible = AXISL.visible = air && S.lines;
  renderer.toneMappingExposure = air ? 0.95 : 0.9;
  if (ch || snap) { cur.te = '-'; FS.ph = 0; placeAll(0, true); }
  buildViews(); go(view || Object.keys(VIEWS[p])[0], ch); changed();
}
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }

/* ---------- Kameras: [Name, kurz, Ziel, Ort, Faktor für schmale Bilder] ---------- */
const VIEWS = {
  sec: { sec: ['Section', 'Section', [0.9, 0.15, 0], [0.5, 1.3, 16.8], 1.2], le: ['Leading edge', 'Front', [-1.6, 0.1, 2.4], [-1.9, 0.9, 11.4], 1.2], te: ['Trailing edge', 'Rear', [3.2, -0.6, 2.4], [3.4, 0.3, 11.6], 1.25], above: ['Upper surface', 'Above', [1.0, -0.2, -0.9], [-2.4, 9.2, 9.2], 1.42], tunnel: ['Wind tunnel', 'Tunnel', [4, -2.5, 0], [-20, 17, 62], 1.3] },
  a321: { side: ['From the side', 'Side', [4.5, 0.4, 0], [1, 5, -80], 1.5], rear: ['Wing from behind', 'Wing', [-3, -0.6, -8.5], [-27, 9, -27], 1.3], front: ['From the front', 'Front', [0.5, -1, -9], [23, 13, -27], 1.3], back: ['From behind', 'Behind', [-3, 6, 3], [-68, 15, 3], 1.35], all: ['Whole aircraft', 'All', [-1, 0, 0], [-34, 16, -46], 1.45] },
  b748: { le: ['Leading edge', 'Front', [3, -1, -17], [31, -7, -29], 1.3], te: ['Trailing edge', 'Rear', [-3, -1, -14], [-38, 7, -36], 1.3], all: ['Whole aircraft', 'All', [-1, 0, 0], [54, 18, -84], 1.45] },
  c172: { side: ['From the side', 'Side', [-2.2, 0.3, 0], [-2.7, 1.2, -14.5], 1.45], flap: ['Flaps', 'Flaps', [-1.7, 0.7, -1.9], [-7.2, 1.7, -6.0], 1.3], path: ['Flight path', 'Path', [0.6, 0, 0], [-2, 2.6, -24], 1.45] },
};
const phone = () => matchMedia('(max-width:820px)').matches;
function buildViews() {
  const seg = $('#camSeg'); if (seg._k === S.place) return; seg._k = S.place;
  seg.innerHTML = Object.entries(VIEWS[S.place]).map(([v, a]) => `<button type="button" data-v="${v}"><span class="w">${a[0]}</span><span class="s">${a[1]}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
function camPose(id) { const v = VIEWS[S.place][id], t = V(...v[2]), p = V(...v[3]), f = Math.max(1, v[4] / Math.max(0.5, camera.aspect)); return { t, p: t.clone().add(p.sub(t).multiplyScalar(f)) }; }
function shiftView() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const s = phone() ? [0, 0.06] : S.place === 'sec' ? [0.03, 0.04] : [0.05, 0.05]; camera.setViewOffset(w, h, Math.round(s[0] * w), Math.round(-s[1] * h), w, h); }
let tw = null;
function go(id, instant) {
  const L = VIEWS[S.place]; if (!L[id]) id = Object.keys(L)[0]; buildViews(); S.view = id; const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id, sg = $('#camSeg'); b.setAttribute('aria-pressed', on); if (on && sg.scrollWidth > sg.clientWidth) sg.scrollLeft = b.offsetLeft - (sg.clientWidth - b.offsetWidth) / 2; });
  const [mn, mx, nr, fr] = { sec: [2, 130, 0.1, 700], a321: [7, 220, 0.5, 6000], b748: [12, 320, 1, 6000], c172: [1.8, 60, 0.15, 6000] }[S.place]; controls.minDistance = mn; controls.maxDistance = mx; camera.near = nr; camera.far = fr; shiftView(); camera.updateProjectionMatrix(); changed();
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
}

/* ---------- Schilder ---------- */
const _l = V(0, 0, 0), sec = f => () => S.place === 'sec' && S.view !== 'tunnel' && FL && (!f || f()), air = (p, f) => () => S.place === p && (!f || f());
const elTop = (id, f, up) => { const e = FL.E.find(q => q.id === id); if (!e) return _l.set(0, -90, 0); const o = onLine(e.U, f); return _l.set(TX(o.p), TY(o.p) + (up || 0.12), ZF + 0.05); };
label('Flap', '', PC.flap, () => { const e = FL.E.find(q => q.id === 'flap'); if (e) return elTop('flap', 0.6); const p = cur.te === 'split' ? HL.toT(HL.geometry({ te: 'split', d: cur.d, le: 'none', draw: true }).el[0].base.tip, FL.o.aoa * DEG) : null; if (p) return _l.set(TX(p), TY(p) - 0.45, ZF + 0.05); return elTop('main', 0.93, 0.3); }, sec(() => cur.d > 1.5 && cur.te !== 'none'), 2);
label('Aft flap', '', PC.aft, () => { const e = FL.E.find(q => q.id === 'aft'), o = onLine(e.L, 0.8); return _l.set(TX(o.p) + 0.2, TY(o.p) - 0.5, ZF + 0.05); }, sec(() => cur.te === 'double' && FL.E.some(q => q.id === 'aft')), 3);
label('Slat', '', PC.slat, () => { const o = onLine(FL.E.find(q => q.id === 'slat').U, 0.35); return _l.set(TX(o.p) - 0.45, TY(o.p) + 0.1, ZF + 0.05); }, sec(() => FL.E.some(q => q.id === 'slat')), 2);
label('Droop nose', '', PC.slat, () => elTop('main', 0.05), sec(() => cur.le === 'droop' && cur.k > 0.1), 2);
label('Krueger flap', '', PC.slat, () => { const P = GEO.krug.P, p = HL.toT(P[Math.floor(P.length / 2)], cur.aoa * DEG); return _l.set(TX(p) - 0.4, TY(p) - 0.15, ZF + 0.05); }, sec(() => cur.le === 'krueger' && cur.k > 0.05 && GEO.krug), 2);
label('Slot', 'air from below', PC.slot, () => { const s = SLP.find(q => q.id === (S.te === 'none' || S.view === 'le' ? 'slat' : 'flap')) || SLP[0]; return _l.copy(s.p).add(_p.set(-0.15, 0.6, 0)); }, sec(() => SLP.length > 0 && SLT.visible), 2);
label('Separated flow', '', PC.sep, () => { const w = RG.at(0.42, 0.6); return _l.set(TX(w), TY(w), ZF + 0.1); }, sec(() => RG), 1);
label('Suction peak', '', '#1d3fb0', () => { let b = null, m = 9; for (const id of ['main']) for (const q of FL.cp[id]) if (q[1] < m && q[0] < 0.4) { m = q[1]; b = q; } const o = elTop('main', 0.03, 0.2); void b; return o; }, sec(() => S.press && FL.o.aoa > 8 && FL.f > 0.7), 2);
label('Lift', '', PC.lift, () => _l.copy(LFT).add(_p.set(0, Math.max(0, FL.cl) * LK + 0.1, 0)), sec(() => liftA.visible), 3);
label('Drag', '', PC.drag, () => _l.copy(LFT).add(_p.set(FL.cd * 9 + 0.35, 0.1, 0)), sec(() => dragA.visible && FL.cd > 0.04), 4);
label('Slats', '', PC.slat, () => agp('a321', 1.0, -0.6, -12), air('a321', () => FS.q && FS.q.q.le > 2 && S.view !== 'side' && S.view !== 'back'), 2);
label('Flaps', '', PC.flap, () => agp('a321', -5.2, -0.9, -9), air('a321', () => FS.q && FS.al > 2 && !['side', 'back'].includes(S.view)), 2);
label('Left flap', '', PC.flap, () => agp('a321', -5, 0.3, -8), air('a321', () => S.view === 'back' && FS.r && FS.r.al !== undefined), 2);
label('Right flap', '', PC.flap, () => agp('a321', -5, 0.3, 8), air('a321', () => S.view === 'back' && FS.r && FS.r.al !== undefined), 2);
label('Krueger flaps', '', PC.slat, () => agp('b748', 6, -2.6, -15), air('b748', () => S.view !== 'te' && FS.q && FS.q.q.le > 0.4), 2);
label('Flaps', '', PC.flap, () => agp('b748', -6, -2.4, -11), air('b748', () => S.view !== 'le' && FS.al > 2), 2);
label('Flaps', '', PC.flap, () => agp('c172', -1.9, 0.85, -1.9), air('c172', () => FS.al > 2 && S.view === 'flap'), 2);
label('Flight path', '', '#19c37d', () => _l.copy(PL).multiplyScalar(0.92), () => AIR() && S.lines, 1);
label('Aircraft axis', '', '#d6246e', () => _l.copy(AL), () => AIR() && S.lines && Math.abs(FS.th - FS.gam) > 2.5, 2);
label('Wing lift', '', PC.lift, () => agp('c172', -0.95 - 0.35 * FS.al / 30, 3.1, -1), air('c172', () => S.mom), 1);
label('Tail force', '', PC.drag, () => agp('c172', -5.95, 0.5, -1.35), air('c172', () => S.mom), 1);
label('Downwash', '', '#1d6fe0', () => agp('c172', -4, 0.95 - 0.02 * FS.al, -2.1), air('c172', () => S.mom), 2);

/* ---------- Werte oben rechts und Ansage ---------- */
const hudTab = $('#hudTab'), row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
const confN = () => { const A = HL.AC[S.place], n = A.st[Math.round(FS.c)][0]; return S.place === 'c172' ? n === 'UP' ? 'up' : n : n; };
const secName = () => { const a = S.te !== 'none' && S.d > 0 ? HL.TE[S.te].n + ' ' + Math.round(S.d) + '°' : '', b = S.le !== 'none' && S.k > 0.03 ? HL.LE[S.le].n : ''; return a && b ? a + ' + ' + b.toLowerCase() : a || b || 'Clean section'; };
function hudHtml() {
  if (!AIR()) { if (!FL) return ['', '']; return [secName(), row('Angle of attack', f1(FL.o.aoa) + '°', FL.stalled) + row('Critical angle', Math.round(FL.c.am) + '°') + row('C<sub>L</sub>', f2(FL.cl)) + row('C<sub>Lmax</sub>', f2(FL.c.clm)) + row('C<sub>D</sub>', FL.cd.toFixed(3), FL.cd > 0.1) + (hasDev() ? row('Clean: C<sub>L</sub>', f2(FC.cl), 0, 1) : '')]; }
  const q = FS.q; if (!q) return ['', '']; const st = q.stalled, r = FS.r; let h = row(S.place === 'c172' ? 'Flaps' : 'Flap lever', confN()) + row('Airspeed', Math.round(FS.kt) + ' kt', st || FS.kt > q.q.vfe + 0.5);
  if (r && r.al !== undefined) return [HL.AC.a321.n, h + row('Left flap', f1(r.al) + '°') + row('Right flap', f1(r.ar) + '°', r.al - r.ar > 1) + row('Aileron used', Math.round(r.ail * 100) + ' %', r.ail > 0.95) + row('Bank', Math.round(r.ph) + '°' + (r.ph > 0.6 ? ' right' : ''), r.ph > 20)];
  if (S.mom) return [HL.AC.c172.n, h + row('Downwash behind the wing', f1(3 + FS.al * 0.32) + '°') + row('Nose, hands off', FS.rise > 0.3 ? 'rises ' + Math.round(FS.rise) + '°' : 'steady')];
  h += row('Stall speed', Math.round(q.vs) + ' kt') + row('Angle of attack', f1(q.aoa) + '°', st); if (S.gam === 'glide') h += row('Glide angle', f1(-q.glide) + '°'); else h += row('Pitch', f1(q.pitch) + '°', 0, 1);
  if (S.run === 'early') h += row('Height', '~' + Math.round(r.h / 10) * 10 + ' ft', r.gam < -0.5);
  return [HL.AC[S.place].n, h];
}
const callEl = $('#call');
function updCall() {
  let c = null;
  if (!AIR()) { if (FL) { const a = FL.o.aoa - FL.c.am; if (a > 0.35) c = ['red', 'Stall', 'Beyond the critical angle']; else if (a > -1.6) c = ['amber', 'Close to the stall', 'Separation moves forward']; else if (FL.fp < 0.9 || (FL.g.te === 'split' && FL.g.d > 8)) c = ['amber', 'Separated at the flap', 'Much more drag']; } }
  else if (FS.q) {
    const q = FS.q, r = FS.r, R = runOf(), e = R ? R.ev.filter(v => v[0] <= S.t + 0.01).pop() : null;
    if (r && r.al !== undefined) c = r.lock ? ['green', 'Wing tip brakes', 'Both sides locked'] : r.ail > 0.98 && r.ph > 8 ? ['red', 'Rolling right', 'Full left aileron is not enough'] : r.al - r.ar > 0.5 ? ['amber', 'Asymmetry', 'Right flap has jammed'] : null;
    else if (q.stalled) c = ['red', 'Stall', 'Too slow for this setting']; else if (FS.kt > q.q.vfe + 0.5) c = ['red', 'Too fast', 'Above VFE of this setting']; else if (R && e && /^Stall/.test(e[1])) c = ['red', 'Stall', 'Lower the nose']; else if (R && e && S.t - e[0] < 5) c = ['blue', e[1], '']; else if (FS.kt < q.vs * 1.1) c = ['amber', 'Low speed', 'Close to the stall speed'];
  }
  const k = c ? c.join() : ''; if (callEl._k === k) return; callEl._k = k; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<b>${c[1]}</b>${c[2] ? `<span>${c[2]}</span>` : ''}` : ''; if (c) $('#hint').classList.add('gone');
}

/* ---------- Bedienung ---------- */
const setOut = (id, v) => { const e = $(id); if (e._v !== v) { e._v = v; e.innerHTML = v; } };
$$('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
const slid = (id, k, fn) => $(id).addEventListener('input', e => { S[k] = +e.target.value; if (fn) fn(); changed(); syncUi(); });
slid('#dSl', 'd'); slid('#kSl', 'k'); slid('#aSl', 'aoa'); slid('#vSl', 'kt', stopRun); slid('#mSl', 'mass');
const sw = (id, k) => $(id).addEventListener('change', e => { S[k] = id === '#gearBtn' ? +e.target.checked : e.target.checked; changed(); syncUi(); });
sw('#tintBtn', 'tint'); sw('#lblBtn', 'labels'); sw('#prBtn', 'press'); sw('#tuBtn', 'tufts'); sw('#arBtn', 'arrows'); sw('#gearBtn', 'gear'); sw('#lineBtn', 'lines');
const SPD = { a321: [120, 260], b748: [110, 290], c172: [42, 125] }, KT0 = { a321: 200, b748: 220, c172: 75 };
$$('[data-ac]').forEach(b => b.addEventListener('click', () => { stopRun(); setState({ kt: KT0[b.dataset.ac], conf: b.dataset.ac === 'c172' ? 0 : 1 }); setPlace(b.dataset.ac, null, true); syncUi(); }));
const runT = () => { const R = runOf(); return R ? R.T : 0; };
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!runT()) return; if (!S.play && S.t >= runT() - 0.05) S.t = 0; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.t = 0; S.play = true; syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; S.t = +tSl.value; changed(); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  buildViews(); setTint(S.tint); const sv = (id, v) => { const e = $(id); if (document.activeElement !== e || !e.matches(':active')) e.value = v; };
  $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', lesActive(b.dataset.act))); $$('[data-ac]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ac === S.place));
  $('#dBox').hidden = S.te === 'none'; $('#kBox').hidden = S.le === 'none'; $('#mBox').hidden = S.place !== 'a321'; $('#gBox').hidden = S.place !== 'a321';
  sv('#dSl', S.d); setOut('#dOut', Math.round(S.d) + '°'); sv('#kSl', S.k); setOut('#kOut', Math.round(S.k * 100) + ' %'); sv('#aSl', S.aoa); setOut('#aOut', f1(S.aoa) + '°');
  if (AIR()) { const e = $('#vSl'), r = SPD[S.place]; e.min = r[0]; e.max = r[1]; sv('#vSl', S.run ? FS.kt : S.kt); setOut('#vOut', Math.round(S.run ? FS.kt : S.kt) + ' kt'); const L = $('#lever'), kk = S.place; if (L._k !== kk) { L._k = kk; L.innerHTML = HL.AC[kk].st.map((s, i) => `<button type="button" data-conf="${i}">${s[0]}<small>${s[1] > 1 ? 'Slats ' + s[1] + '°' : s[1] === 1 ? 'Krueger out' : kk === 'c172' ? s[2] ? 'Flaps' : 'Clean' : 'Clean'}${s[2] && kk !== 'c172' ? ', flaps ' + s[2] + '°' : ''}</small></button>`).join(''); L.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { act('conf:' + b.dataset.conf); })); } L.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', !S.run && +b.dataset.conf === S.conf)); setOut('#levT', kk === 'c172' ? 'Flaps' : 'Flap lever'); }
  sv('#mSl', S.mass); setOut('#mOut', S.mass + ' t');
  for (const [i, k] of [['#tintBtn', S.tint], ['#lblBtn', S.labels], ['#prBtn', S.press], ['#tuBtn', S.tufts], ['#arBtn', S.arrows], ['#gearBtn', S.gear], ['#lineBtn', S.lines]]) $(i).checked = !!k;
  const T0 = runT(); $('#timebar').hidden = !T0; tSl.max = T0 || 1; tSl.value = S.t; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  $('#legend').hidden = AIR() || S.view === 'tunnel'; $('#lgP').hidden = !S.press; $('#trace').hidden = !AIR() || S.mom;
  if (LES) { LES.refresh(); lesAfter(); } uiDirty = true; lastPanel = 0;
}
function buildInfo() { $('#specs').innerHTML = [['Lift coefficient, clean wing', '1.5'], ['Slat and Fowler flap', '3.7'], ['Critical angle with flaps', 'lower'], ['Critical angle with slats', 'higher'], ['A321neo V<sub>S</sub>, 75 t: clean / FULL', '160 / 113 kt'], ['Approach speed', '1.23 V<sub>S</sub> or more']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse, hell und dunkel ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const a0 = camera.aspect; camera.aspect = w / h; PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; shiftView(); camera.updateProjectionMatrix(); if (Math.abs(a0 - camera.aspect) > 0.05) go(S.view, true); changed(); }
window.addEventListener('resize', resize);
const themeCh = () => { applyTheme(); changed(); };
new MutationObserver(themeCh).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', themeCh);

/* ---------- Bildschleife ---------- */
function placeAll(dt, snap) {
  if (AIR()) { keyL.position.copy(SUN).multiplyScalar(60); hemiL.intensity = TH.hemi; keyL.intensity = TH.key; airPlace(dt, snap); }
  else { keyL.position.set(-20, 34, 36); hemiL.intensity = TH.hemi * 0.6; keyL.intensity = TH.key * 0.95; FANS.forEach(f => { f.rotation.x += dt * 9; }); secPlace(dt, snap); }
}
function drawPanels(now) { if (now - lastPanel < 220) return; lastPanel = now; $$('canvas[data-ch]').forEach(c => { if (c.offsetParent !== null) CHART[c.dataset.ch](c); }); $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
let last = performance.now(), lastUi = 0;
function frame(now, dt) {
  if (S.play && runT()) { S.t = Math.min(runT(), S.t + dt); if (S.t >= runT()) { S.play = false; syncUi(); } }
  smokeU.uT.value += dt; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; if (m.uniforms.uT) m.uniforms.uT.value += dt; }); placeAll(dt);
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  if (!AIR()) TUN1.userData.top.visible = camera.position.y < 4.6;
  if (now - lastUi > 180 || uiDirty) { lastUi = now; uiDirty = false; const [ti, h] = hudHtml(); setOut('#hudT', ti); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; } updCall(); if (AIR()) drawTape(); setOut('#tOut', Math.floor(S.t + 1e-6) + ' s'); if (S.run && document.activeElement !== tSl) tSl.value = S.t; }
  renderer.render(scene, camera); updLabels(); drawPanels(now);
}
function tick(now) { if (window.HLD.stop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => {
  if (n === 'sec' && AIR()) { setState({ te: 'fowler', d: 30, le: 'slat', aoa: 8 }); setPlace('sec', 'sec'); }
  if (n === 'air' && !AIR()) { setState({ conf: 5, kt: 150 }); setPlace('a321', 'rear', true); }
  if (n === 'ops' && !S.run) { act('run:app'); }
  changed(); syncUi();
}, onLayout: resize });
S.te = 'fowler'; S.d = 30; S.le = 'slat'; S.aoa = 8; setPlace('sec', 'sec', true); resize(); syncUi(); go('sec', true);
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
