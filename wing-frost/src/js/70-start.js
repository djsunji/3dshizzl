// Start: Ort wählen, Kameras, Schilder, Werte, Zeitleiste, Bedienung, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0; const tSl = $('#tSl'), phone = () => matchMedia('(max-width:820px)').matches;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
function setPlace(p, view) {
  const ch = S.place !== p || !setPlace.on, ac = setPlace.ac !== S.ac; setPlace.on = 1; setPlace.ac = S.ac; S.place = p; const run = isRun(); HALL.visible = false; CLOUDS.g.position.y = 620; renderer.toneMappingExposure = p === 'look' ? 0.82 : isAc() ? 0.9 : 1.0;
  const b = R.AC[S.ac].b, r = isAc() ? b * 0.75 : p === 'mac' ? 11 : 7, c = keyL.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: r * 6 + 60 }); c.updateProjectionMatrix(); keyL.shadow.normalBias = isAc() ? 0.03 : 0.01;
  if (run) recompute(); else if (p === 'fly') flyReset(); $('#timebar').hidden = !run; $('#hand').hidden = p !== 'fly'; stage.classList.toggle('ar-has-time', run); stage.classList.toggle('studio', !isAc()); runway(); placeAll(0); go(view || S.view, ch || ac); shadows(); changed();
}

/* ---------- Kameras: [Name, kurz, () → [Ziel, Ort], Faktor für schmale Bilder]; Flugzeug in Spannweiten ab Bezugspunkt am Boden, Schnitt und Lupe in Bildeinheiten ---------- */
const wingAt = (q, f) => { const P = R.AC[S.ac].chains[0], h = R.AC[S.ac].b / 2, s = h * q; let j = 1; while (j < 32 && P[j].s < s) j++; const p = P[j], b = R.AC[S.ac].b; return [-(p.le + p.c * f) / b, p.z / b, p.s / b]; };   // Punkt auf dem rechten Flügel
const near = (q, f, d) => { const p = wingAt(q, f); return [p, [p[0] + d[0], p[1] + d[1], p[2] + d[2]]]; };
const tailX = { c172: [-0.5, 0.0], pc24: [-0.5, 0.17], a321: [-0.52, 0.03] };
const VW = {
  look: {
    all: ['Whole aircraft', 'All', () => [[-0.12, 0.0, 0], [0.92, 0.42, 1.0]], 1.5], wing: ['Upper wing', 'Wing', () => near(0.55, 0.4, [0.17, 0.17, 0.30]), 1.4], nose: ['Leading edge', 'Front', () => near(0.6, 0.02, [0.17, 0.045, 0.10]), 1.3],
    top: ['From above', 'Above', () => [[-0.06, 0, 0], [0.30, 1.55, 0.02]], 1.35], tail: ['Tail', 'Tail', () => { const t = tailX[S.ac]; return [[t[0], t[1], 0.04], [t[0] - 0.36, t[1] + 0.28, 0.46]]; }, 1.4],
    under: ['Under the wing', 'Under', () => near(0.36, 0.42, S.ac === 'c172' ? [0.2, -0.09, 0.42] : [0.13, -0.075, 0.34]), 1.3], touch: ['Close to the skin', 'Close', () => { const h = near(0.5, 0.35, [0.10, 0.10, 0.17]); return h; }, 1.3],
  },
  mac: { all: ['Both strips', 'Both', () => [[0, 2.1, 0], [3.4, 6.6, 19]], 1.55], side: ['Along the skin', 'Low', () => [[0.6, 2.3, 0], [2.2, 3.0, 18]], 1.25], near: ['Very close', 'Close', () => [[-1.2, 0.4, 0.8], [0.2, 2.2, 5.6]], 1.35] },
  sec: { all: ['Both wings', 'Both', () => [[0.35, 0.05, 0], [2.4, 3.4, 12.6]], 1.2], nose: ['Frosted wing', 'Frost', () => [[-0.1, -1.55, 0], [-1.0, -0.2, 6.2]], 1.3] },
  air: { side: ['From the side', 'Side', () => [[-0.10, 0.05, 0], [-0.10, 0.13, 1.8]], 1.55], rear: ['From behind', 'Rear', () => [[-0.15, 0.05, 0], [-1.75, 0.42, 0.38]], 1.5], all: ['From above, right', 'Quarter', () => [[-0.1, 0.02, 0], [-0.9, 0.85, 1.05]], 1.5], front: ['From the front', 'Front', () => [[-0.05, 0.04, 0], [1.75, 0.2, 0.55]], 1.5] },
};
const VLIST = { look: ['all', 'wing', 'nose', 'top', 'tail', 'under', 'touch'], mac: ['all', 'side', 'near'], sec: ['all', 'nose'], to: ['side', 'rear', 'all', 'front'], fly: ['rear', 'side', 'all'] }, VK = () => VW[isAir() ? 'air' : S.place];
function buildViews() { const seg = $('#camSeg'), L = VLIST[S.place]; if (seg._k === S.place) return; seg._k = S.place; seg.innerHTML = L.map(v => `<button type="button" data-v="${v}"><span class="w">${VK()[v][0]}</span><span class="s">${VK()[v][1]}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); if (LES) LES.refresh(); })); }
// Die Kamera folgt dem Flugzeug; nah am Boden nur zum Teil, damit man das Steigen und Sinken sieht
const camH = () => { if (!isAir() || !cur) return 0; const h = cur.h, q = R.AC[S.ac].b * 0.14; return h < q ? h * 0.35 : h - q * 0.65; };
const anc = () => isAir() && cur ? [0, camH(), cur.z * 0.85] : [0, 0, 0];
function camPose(id) {
  const as = Math.max(0.5, camera.aspect), v = VK()[id], [a, p] = v[2](), f = Math.max(1, v[3] / as), ac = isAc(), k = ac ? R.AC[S.ac].b : 1, [ax, ay, az] = anc(), y0 = ac ? refY(S.ac, 0, 0) : 0, t = V(a[0] * k + ax, a[1] * k + ay + y0, a[2] * k + az), q = V(p[0] * k + ax, p[1] * k + ay + y0, p[2] * k + az); q.sub(t).multiplyScalar(f).add(t); q.y = Math.max(q.y, ac ? k * 0.012 + 0.15 : -9); return { t, p: q };
}
function shiftView() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const s = phone() ? S.place === 'fly' ? [0.05, -0.03] : [0.05, 0.07] : w / h < 1.35 ? [0.08, 0.05] : [0.06, 0.02]; camera.setViewOffset(w, h, Math.round(s[0] * w), Math.round(-s[1] * h), w, h); }   // Platz für die Wertekarte oben rechts
let tw = null;
function go(id, instant) {
  if (!VLIST[S.place].includes(id)) id = VLIST[S.place][0]; buildViews(); S.view = id; const c = camPose(id), k = isAc() ? R.AC[S.ac].b : 10;
  $$('#camSeg [data-v]').forEach(e => { const on = e.dataset.v === id, sg = $('#camSeg'); e.setAttribute('aria-pressed', on); if (on && sg.scrollWidth > sg.clientWidth) sg.scrollLeft = e.offsetLeft - (sg.clientWidth - e.offsetWidth) / 2; });
  controls.minDistance = k * 0.06; controls.maxDistance = k * 6; controls.maxPolarAngle = isAc() ? Math.PI * (id === 'under' ? 0.62 : 0.497) : Math.PI; shiftView(); camera.near = Math.max(0.05, k * 0.008); camera.far = 14000; camera.updateProjectionMatrix(); changed(); go.a = anc();
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
}

/* ---------- Schilder ---------- */
const FN = () => FLEET[S.ac], bN = () => R.AC[S.ac].b, wp = (q, f, dy) => { const p = wingAt(q, f), b = bN(); return FN().body.localToWorld(V(p[0] * b, p[1] * b + (dy || 0) * b, p[2] * b)); }, inP = (p, f) => () => S.place === p && (!f || !!f());
label('Frost', '', '#8fb8e0', () => wp(0.6, 0.35, 0.02), inP('look', () => S.mm > 0 && !S.map && !S.wipe && !inPrac()), 1);
label('Wiped by hand', '', GN, () => { const b = bN(), p = wingAt(0.5, 0.3); return FN().body.localToWorld(V(p[0] * b, p[1] * b + b * 0.015, p[2] * b)); }, inP('look', () => S.wipe && S.mm > 0), 1);
label('Frost over the tank', '', '#5a9bd8', () => wp(0.36, 0.42, -0.02), inP('look', () => S.bot && S.view === 'under' && !inPrac()), 1);
label('Smooth skin', '', GN, () => V(-5.6, MAC.y0 + 0.1, 2.0), inP('mac', () => S.view === 'all'), 2);
label('Rough skin', '', OR, () => V(-5.6, 0.4, 2.0), inP('mac', () => S.view === 'all' && grainMm() > 0 && S.grain === 'frost'), 2);
const lbG = label('Salt grain', '0.3 mm', OR, () => S.grain === 'salt' ? V(-2, 0.4, 0.9) : V(-5.6, 0.4, 2.0), inP('mac', () => S.grain !== 'frost'), 1);
label('Slow layer, clean', '', GN, () => V(4.4, MAC.y0 + dMac(false, 4.4, 0), 2.0), inP('mac', () => S.view === 'side'), 2);
label('Slow layer, rough', '', OR, () => V(4.4, dMac(true, 4.4, 1), 2.0), inP('mac', () => S.view === 'side' && grainMm() > 0), 1);
label('Clean wing', '', GN, () => V(-1.0, 2.75, 0), inP('sec', () => S.view === 'all'), 1);
label('Wing with frost', '', OR, () => V(-1.0, -0.5, 0), inP('sec', () => S.view === 'all' && S.mm > 0), 1);
label('Separated air', '', RD, () => SX.rough.sepP.clone().add(V(0.7, -1.62 + 0.25, 0.1)), inP('sec', () => SX.rough.F && SX.rough.F.sep), 2);
label('Slow layer', 'drawn 4 times thicker', OR, () => { const F = SX.rough.F, x = Math.min(0.5, F.f * 0.7), p = BL.toT(BL.surf('round', x, 1, F.o), S.aoa * DEG); return X3(p, 0.1).add(V(0, -1.62 + 0.2, 0)); }, inP('sec', () => S.view === 'nose' && SX.rough.F), 1);
label('Clean aircraft', '', GN, () => FN().gh.localToWorld(V(0, bN() * 0.16, 0)), () => S.place === 'to' && !!(FN() && FN().gh && FN().gh.visible), 1);
label('Lift-off', '', OR, () => FLG.a.localToWorld(FLG.a.p.position.clone().setY(FLG.a.p.scale.y)), () => isAir() && FLG.a.visible, 3);

/* ---------- Werte oben rechts und Ansage ---------- */
const hudTab = $('#hudTab'), row = (n, a, bad) => `<tr><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`, setOut = (id, v) => { const e = $(id); if (e.textContent !== v) e.textContent = v; };
function hudHtml() {
  const n = WF.AC[S.ac].n; if (S.place === 'mac') { const g = grainMm(); return ['Skin, enlarged', row('Grain height', g ? mmT(g) : 'smooth') + row('Slow layer, clean', mmT(dMac(false, 7, 0))) + row('Slow layer, rough', g ? mmT(dMac(true, 7, 1)) : 'none', g > 0)]; }
  if (S.place === 'sec') { const q = secState(), fr = S.mm > 0; if (!q.c) return ['', '']; return ['Two wing sections', row('Angle of attack', S.aoa + '°') + row('Lift, clean', f2(q.c.cl)) + row('Lift, frost', fr ? f2(q.r.cl) : 'none', fr && q.r.cl < q.c.cl * 0.93) + row('Drag, frost', fr ? pct(q.r.cd / q.c.cd) : 'none', fr && q.r.cd > q.c.cd * 1.3)]; }
  const f = frostOf(), l = WF.mean(S.ac, f); if (S.place === 'look') { if (inPrac() && PQ.pick < 0) return [n, '']; return [n, row('Frost, upper wing', S.mm > 0 ? mmT(S.mm) : 'none', S.mm > 0) + row('Max. lift lost', pct(l), l > 0.05) + row('Stalling angle', deg1(WF.asOf(S.ac, f)), l > 0.05) + row('Stall speed', kt(vsOf(f)), l > 0.05)]; }
  const c = cNow(); if (!c) return [n, '']; return [n, row('Airspeed', kt(c.kt)) + row('Wheels', f1(c.h) + ' m') + row('Angle of attack', deg1(c.al), c.al > WF.asOf(S.ac, f) && c.kt > 30) + row('Stall warning', c.warn ? 'ON' : 'off', c.warn) + row('Bank', Math.round(Math.abs(c.phi)) + '°', Math.abs(c.phi) > 15)];
}
const callEl = $('#call');
function updCall() {
  let m = null; const c = cNow();
  if (S.place === 'look') { if (inPrac()) m = PQ.pick < 0 ? ['blue', 'Go or no go?', 'Look around it'] : PRAC[PQ.i].go ? ['green', 'Go', 'Clean wing'] : ['red', 'No go', 'Clean it first']; else if (S.map) m = ['amber', 'Lost lift along the wing', 'Green little, red much']; else { const l = WF.mean(S.ac, frostOf()); m = S.bot && S.mm === 0 ? ['blue', 'Cold fuel in the tank', 'Frost only below'] : l < 0.02 ? ['green', 'Clean wing', 'Full lift available'] : [l > 0.12 ? 'red' : 'amber', `${pct(l)} less maximum lift`, S.part === 'smooth' ? 'Although rubbed smooth' : 'No take-off like this']; } }
  else if (S.place === 'mac') { const g = grainMm(); m = g ? ['amber', S.grain === 'frost' ? `Frost, ${mmT(g)} high` : `${GRAIN[S.grain].n}, ${mmT(g)}`, 'Brakes the air'] : ['green', 'Smooth skin', 'Thin slow layer on both strips']; }
  else if (S.place === 'sec') { const q = secState(), a = q.r && q.r.f < 0.6, b = q.c && q.c.f < 0.6; m = a && b ? ['red', 'Both wings stalled', ''] : a ? ['red', 'Frosted wing stalled', S.aoa < q.warn ? 'No warning yet' : 'The clean wing still flies'] : S.aoa < 7 ? ['green', 'Hardly any difference', 'At small angles'] : ['amber', 'The slow layer grows', '']; }
  else if (S.place === 'to' && c) { const l = RUN.lift, end = S.t >= RUN.T - 0.05, st = c.X > 0.3; m = end ? RUN.res === 'ok' ? [S.mm > 0 ? 'amber' : 'green', 'Climbs away', S.mm > 0 ? 'This time. The margin is unknown' : 'Clean wing'] : ['red', RUN.res === 'tip' ? 'Wing tip on the ground' : RUN.res === 'back' ? 'Settles back' : l ? 'Cannot climb' : 'Never lifts off', 'Stopped here'] : st ? ['red', 'Stall', c.warn ? 'Warning on' : 'No warning'] : !l || S.t < l.t ? RUN.e('rot') && S.t > RUN.e('rot').t ? ['blue', 'Rotation', kt(c.kt)] : ['blue', 'Take-off roll', kt(c.kt)] : c.air ? ['blue', 'Airborne', c.vs > 150 ? 'Climbing' : 'Hardly climbing'] : ['red', 'Back on the runway', '']; }
  else if (c) m = FLY.res || (c.X > 0.3 ? ['red', 'Stall', 'Lower the nose'] : c.air ? ['blue', 'Airborne', c.h < bN() * 0.3 ? 'Still in ground effect' : 'Keep climbing'] : c.kt > WF.AC[S.ac].vr ? ['green', 'Pull gently', kt(c.kt)] : FLY.lev < 0.05 ? ['amber', 'Stopping', kt(c.kt)] : ['blue', 'Take-off roll', `Pull at ${WF.AC[S.ac].vr} kt`]);
  if (!m) return; const k = m.join(); if (callEl._k === k) return; callEl._k = k; callEl.className = 'on ' + m[0]; callEl.innerHTML = `<b>${m[1]}</b><span>${m[2]}</span>`; $('#hint').classList.add('gone');
}

/* ---------- Bedienung ---------- */
$$('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
const mmOf = u => { const v = 2 * u * u; return v < 0.02 ? 0 : v < 0.3 ? Math.round(v * 50) / 50 : Math.round(v * 20) / 20; }, uOf = m => Math.sqrt(m / 2);           // Regler: unten feiner
$$('.mmSl').forEach(e => { e.addEventListener('input', () => { const v = mmOf(+e.value); if (isRun() || S.place === 'fly') { $$('.mmOut').forEach(o => { o.textContent = v ? mmT(v) : 'clean'; }); return; } act('mm:' + v); }); e.addEventListener('change', () => act('mm:' + mmOf(+e.value))); });
$('#aoaSl').addEventListener('input', e => act('aoa:' + e.target.value));
for (const [id, k] of [['#fusBtn', 'fus'], ['#botBtn', 'bot'], ['#mapBtn', 'map'], ['#wipeBtn', 'wipe'], ['#slatBtn', 'slat'], ['#ghBtn', 'ghost']]) $(id).addEventListener('change', e => act(k + ':' + (e.target.checked ? 1 : 0)));
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', mmss = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
function togglePlay() { if (S.place === 'fly') { if (FLY.res) act('new:1'); else S.play = !S.play; return; } if (!isRun()) return; if (!S.play && S.t >= RUN.T - 0.05) S.t = T0(); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.t = T0(); S.play = true; syncUi(); }); $('#rateBtn').addEventListener('click', () => { S.rate = { 1: 0.5, 0.5: 0.25, 0.25: 2, 2: 1 }[S.rate] || 1; syncUi(); });
tSl.addEventListener('input', () => { S.play = false; S.t = clamp(+tSl.value, 0, RUN ? RUN.T : 0); changed(); syncUi(); });
const setPw = v => { FLY.lev = clamp(v, 0, 1); $('#pwSl').value = FLY.lev; setOut('#pwOut', Math.round(FLY.lev * 100) + ' %'); }; $('#againBtn').addEventListener('click', () => act('new:1')); $('#pwSl').addEventListener('input', e => setPw(+e.target.value)); $('#idleBtn').addEventListener('click', () => setPw(0)); $('#fullBtn').addEventListener('click', () => setPw(1));
document.addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || /BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.tagName === 'INPUT' && e.target.type !== 'range') return; const k = e.key.toLowerCase(); if (k === ' ') { togglePlay(); e.preventDefault(); } if (S.place === 'fly') { if (k === 'a') setPw(FLY.lev + 0.1); if (k === 'z' || k === 'y') setPw(FLY.lev - 0.1); } });
function syncUi() {
  buildViews(); $$('#secPick [data-place]').forEach(b => b.setAttribute('aria-pressed', S.place === b.dataset.place)); $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', lesActive(b.dataset.act))); $$('.mmSl').forEach(e => { if (!e.matches(':active')) e.value = uOf(S.mm); }); $$('.mmOut').forEach(o => { o.textContent = S.mm ? mmT(S.mm) : 'clean'; }); if (!$('#aoaSl').matches(':active')) $('#aoaSl').value = S.aoa; setOut('#aoaOut', S.aoa + '°');
  $('#fusBtn').checked = !!S.fus; $('#botBtn').checked = !!S.bot; $('#mapBtn').checked = !!S.map; $('#wipeBtn').checked = !!S.wipe; $('#slatBtn').checked = !!S.slat; $('#ghBtn').checked = S.ghost; setLabel(lbG, GRAIN[S.grain].n, mmT(grainMm()));
  if (RUN) { tSl.max = RUN.T; tSl.value = S.t; } setOut('#tOut', mmss(S.t)); setOut('#rateBtn', { 0.5: '×½', 0.25: '×¼' }[S.rate] || '×' + S.rate); const pb = $('#playBtn'); if (pb._p !== S.play) { pb._p = S.play; pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); } setPw(FLY.lev); if (isRun()) resTable(); $('#hand').classList.toggle('done', !!FLY.res); if (inPrac()) prDraw();
  if (LES) { LES.refresh(); lesAfter(); } uiDirty = true; lastPanel = 0;
}
$('#specs').innerHTML = [['Maximum lift lost', 'up to 30 %'], ['More drag', 'up to 40 %'], ['Stall speed at 25 % less lift', '+15 %'], ['Grain of 80-grit sandpaper', '0.2 mm'], ['Boundary layer near the nose', 'about 1 mm'], ['Weight of the frost', 'not the problem']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');

/* ---------- Grösse, hell und dunkel ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); FL.px.value = 1.1 * Math.tan(camera.fov * DEG / 2) / h * (LOW ? 1.4 : 1); const a0 = camera.aspect; camera.aspect = w / h; shiftView(); camera.updateProjectionMatrix(); if (Math.abs(a0 - camera.aspect) > 0.05) go(S.view, true); dirty = uiDirty = true; }
window.addEventListener('resize', resize); const themeCh = () => { applyTheme(); shadows(); changed(); };
new MutationObserver(themeCh).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', themeCh);

/* ---------- Bildschleife ---------- */
const TRACE = () => CHART === 'none' ? null : CHART === 'loss' ? drawLoss : S.place === 'sec' ? drawCl : S.place === 'mac' ? null : S.place === 'look' ? drawLoss : CHART === 'al' ? drawAl : drawProf;
function drawPanels(now) { if (now - lastPanel < 250) return; lastPanel = now; for (const [id, f] of [['#lossCv', drawLoss], ['#clCv', drawCl], ['#toCv', drawProf], ['#alCv', drawAl], ['#flCv', drawAl]]) { const e = $(id); if (e && e.offsetParent !== null) f(chartBase(e)); } lesAfter(); }
let last = performance.now(), lastUi = 0;
function frame(now, dt) {
  const run = S.play ? dt : 0; if (isRun() && S.play) { S.t = Math.min(RUN.T, S.t + dt * S.rate); if (S.t >= RUN.T) { S.play = false; syncUi(); } } if (S.place === 'fly') { stickStep(dt); if (S.play) { flyStep(dt); if (FLY.res) syncUi(); } stickUi(); }
  placeAll(isAir() ? run : dt); const a = anc(), o = go.a || a, d = a.map((v, i) => v - o[i]); go.a = a; if (d[0] || d[1] || d[2]) { for (const q of [camera.position, controls.target].concat(tw ? [tw.p0, tw.t0, tw.p1, tw.t1] : [])) { q.x += d[0]; q.y += d[1]; q.z += d[2]; } }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update(); if (isAc() && camera.position.y < 0.3) camera.position.y = 0.3; camera.updateMatrixWorld();
  if (now - lastUi > 150 || uiDirty) { lastUi = now; uiDirty = false; const [ti, h] = hudHtml(), tc = $('#trace'), tf = TRACE(); setOut('#hudT', ti); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; } $('#hud').classList.toggle('empty', !h); updCall(); tc.hidden = phone() && (S.place === 'fly' || !['al', 'cl'].includes(CHART)) || !tf || !h; if (!tc.hidden) tf(small(tc)); if (isRun()) { setOut('#tOut', mmss(S.t)); if (document.activeElement !== tSl || S.play) tSl.value = S.t; } }
  renderer.render(scene, camera); updLabels(); drawPanels(now);
}
function tick(now) { if (window.FROST.stop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Start ---------- */
buildLessons(); applyTheme();
const base = (o, p, v) => { Object.assign(S, DEF()); Object.assign(S, o); CHART = ''; S.play = true; S.rate = 1; setPlace(p, v); };
const TABP = { frost: () => { if (S.place !== 'look' || CHART === 'none') base({ ac: S.ac, mm: 0.4 }, 'look', 'all'); }, section: () => { if (S.place !== 'sec' && S.place !== 'mac') base({ ac: S.ac, aoa: 10 }, 'sec', 'all'); }, takeoff: () => { if (S.place !== 'to') base({ ac: S.ac, mm: 0.2, R: 0.93 }, 'to', 'side'); }, fly: () => { if (S.place !== 'fly') base({ ac: 'c172', mm: 0.3, R: 0.8 }, 'fly', 'rear'); }, go: () => prOpen(0) };
Rahmen.init({ onTab: n => { if (TABP[n]) TABP[n](); changed(); syncUi(); }, onLayout: resize });
$('#secPick').addEventListener('click', e => { const b = e.target.closest('[data-place]'); if (b) { const mm = S.mm; base({ ac: S.ac, mm, aoa: 10 }, b.dataset.place, 'all'); syncUi(); } });
setPlace('look', 'all'); resize(); syncUi(); go('all', true);
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
