// Start: Beschriftungen, Fliegen, Kameras, Anzeigen (oben rechts, Ansage, Menü), Bedienung, hell/dunkel, Grösse, Bildschleife.

/* ---------- Beschriftungen im Bild ---------- */
const acP = () => V(S.ac.x, Y(S.ac.ft), S.ac.z);
const mid = (a, b) => a.clone().add(b).multiplyScalar(0.5);
const triOn = () => S.tri !== 'off' && !(S.quiz && !QZ.answered);
const lbA = label('Brunnau', 'departure', '#d6246e', () => V(ROUTE.A.x, 0.15, ROUTE.A.z), () => true, 4);
const lbB = label('Seedorf', 'destination', '#d6246e', () => V(ROUTE.B.x, 0.15, ROUTE.B.z), () => true, 4);
const lbH = label('HDG/TAS', '', '#1d6fe0', () => mid(TRI.o, TRI.ap), () => triOn() && VH.g.visible, 1);
const lbW = label('W/V', '', '#e8590c', () => mid(TRI.ap, TRI.p), () => triOn() && VW.g.visible, 1);
const lbG = label('TR/GS', '', '#16a34a', () => mid(TRI.o, TRI.p), () => triOn() && VG.g.visible, 1);
const lbAir = label('Air position', 'no wind', '#1d6fe0', () => V(AIR.p.x, Y(S.ac.ft) + 0.1, AIR.p.z), () => GHOST.visible, 2);
const lbDr = label('DR position', 'forecast wind', '#1d6fe0', () => V(AIR.dr.x, 0.1, AIR.dr.z), () => DRM.visible, 2);
const lbFix = label('Fix', 'last known position', '#334155', () => V(AIR.fix ? AIR.fix.x : 0, 0.1, AIR.fix ? AIR.fix.z : 0), () => FIXM.visible && S.dr, 3);
const lbTe = label('Track error', '', '#e0364b', () => { const d = dirT(ROUTE.trk + (SIXV.off > 0 ? 3 : -3)); return V(ROUTE.A.x + d.x * 26, 0.1, ROUTE.A.z + d.z * 26); }, () => SIX.g.visible, 1);
const lbCa = label('Closing angle', '', '#7c3aed', () => { const d = dirT(ROUTE.trk + 180 + (SIXV.off > 0 ? -3 : 3)); return V(ROUTE.B.x + d.x * 26, 0.1, ROUTE.B.z + d.z * 26); }, () => SIX.g.visible, 1);
const lbOff = label('Off track', '', '#e0364b', () => { const on = onLeg(SIXV.along, 0); return V((SIXV.p.x + on.x) / 2, 0.1, (SIXV.p.z + on.z) / 2); }, () => SIX.g.visible, 2);

/* ---------- Fliegen ---------- */
function flyOpts() { return { mode: S.mode, hdg: S.hdg, trk: S.trk, fwd: S.fwd, fws: S.fws, tas: S.tas, wd: S.wd, ws: S.ws }; }
let callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4000); }
function fly(dt) {
  let t = dt * S.rate; const tot = t;
  while (t > 1e-6) {
    const h = Math.min(0.5, t); t -= h;
    stepFly(S.ac, h, flyOpts()); airStep(h);
    const l = legPos(S.ac);
    if (S.stopAt && !S.stopped && l.along >= S.stopAt) {
      S.stopped = true; S.play = false; takeSixty(); S.sixty = true;
      say('amber', 'Pinpoint at ' + S.stopAt + ' NM', nmS(SIXV.off) + (SIXV.off > 0 ? ' right' : ' left') + ' of track', 6000);
      changed(); syncUi(); break;
    }
    if (S.regain && Math.sign(l.xt) !== S.regain.side) { S.hdg = S.regain.hdg; S.regain = null; say('green', 'Back on track', 'Turn back by the track error: ' + r3(S.hdg)); }
    if (l.dist < 0.4 || l.togo < -3 || Math.abs(l.xt) > 22 || l.along < -8) {
      const end = l.dist < 0.4 || l.togo < -3;
      placeAc([0.5, 0], S.mode === 'trk' ? forTrack(S.trk, S.tas, S.fwd, S.fws).hdg || S.ac.hdg : S.ac.hdg);
      if (S.stopAt) S.stopped = false;
      say('blue', end ? 'Seedorf' : 'Far off track', 'Back to Brunnau'); break;
    }
    if (S.tri === 'fix' && !S.dr && AIR.t > 0.5) setFix();
  }
  navUpdate();
  return tot;
}

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['chase', 'Behind the C172', 'Behind'], ['top', 'Map', 'Map'], ['side', 'From the side', 'Side']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
const phone = () => matchMedia('(max-width:820px)').matches;
// Punkte, die im Bild sein sollen: Flugzeug, Dreieck, Fix und Koppelort, bei 1-in-60 die ganze Strecke
function focusPts() {
  const a = S.ac, P = [{ x: a.x, z: a.z }];
  if (triOn()) { const t = triPts(); P.push({ x: t.o.x, z: t.o.z }, { x: t.ap.x, z: t.ap.z }, { x: t.p.x, z: t.p.z }); }
  if (S.dr && AIR.fix) P.push(AIR.fix, AIR.dr);
  if (S.sixty || S.stopAt || S.fan) P.push(ROUTE.A, ROUTE.B);
  return P;
}
function focusBox(all) {
  const P = all ? [ROUTE.A, ROUTE.B, S.ac] : focusPts(); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (const p of P) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); }
  return { x: (x0 + x1) / 2, z: (z0 + z1) / 2, sep: Math.max(all ? 30 : 9, Math.hypot(x1 - x0, z1 - z0)) };
}
function anchor(v) {
  if (v === 'chase') return acP();
  const b = focusBox(v === 'top' && !triOn() && !S.dr); return V(b.x, v === 'top' ? 0 : Y(S.ac.ft) * 0.4, b.z);
}
// Ziel im freien Teil des Bildes: rechts des CRP-5 (Desktop) und links der Wertekarte, am Handy über dem CRP-5
function frame(c) {
  const ph = phone(), iw = parseFloat(getComputedStyle(stage).getPropertyValue('--iw')) || 0, hud = $('#hud'), hw = hud && hud.offsetParent && getComputedStyle(hud).display !== 'none' ? hud.offsetWidth + 16 : 0;
  const dx = ph ? 0 : ((iw ? iw + 28 : 0) - hw) / 2, dy = ph ? (iw ? -(iw + 52) / 2 + 20 : 0) : hw ? hud.offsetHeight * 0.3 : 0;
  if (!dx && !dy) return c;
  const D = c.p.distanceTo(c.t), k = D * PX.k, fw = c.t.clone().sub(c.p).normalize(), rt = fw.clone().cross(V(0, 1, 0)).normalize(), up = rt.clone().cross(fw).normalize();
  if (!isFinite(rt.x) || rt.lengthSq() < 0.5) { rt.set(1, 0, 0); up.set(0, 0, -1); }
  const sh = rt.multiplyScalar(-dx * k).add(up.multiplyScalar(dy * k));
  return { t: c.t.clone().add(sh), p: c.p.clone().add(sh) };
}
function camPose(id) { return id === 'chase' ? camPose0(id) : frame(camPose0(id)); }
function camPose0(id) {
  const f = Math.max(phone() ? 1.3 : 1, 1.2 / Math.max(0.5, camera.aspect)), a = S.ac, t = anchor(id);
  if (id === 'chase') {
    const d = dirT(a.hdg), back = 0.9 * f;
    return { t: t.clone().add(V(d.x * 1.6, -0.06, d.z * 1.6)), p: t.clone().add(V(-d.x * back, 0.2, -d.z * back)) };
  }
  const sep = focusBox(id === 'top' && !triOn() && !S.dr).sep;
  if (id === 'top') return { t, p: t.clone().add(V(0, sep * 1.75 * f + 4, 0.02)) };
  if (id === 'side') {
    const d = dirT(a.trk), nx = d.z, nz = -d.x, D = sep * 1.25 * f + 4, tt = V(t.x, Y(a.ft) * 0.5, t.z);
    return { t: tt, p: tt.clone().add(V(nx * D, D * 0.22 + 0.6, nz * D)) };
  }
  // schräg von rechts hinten: das Dreieck liegt quer im Bild, das Flugzeug links unten
  const d = dirT(a.trk), lx = -d.z, lz = d.x;
  return { t, p: t.clone().add(V((-d.x * 0.45 + lx * 0.8) * sep * f, sep * 1.05 * f + 3, (-d.z * 0.45 + lz * 0.8) * sep * f)) };
}
let tw = null, lastAnchor = null, lastHdg = 0;
function go(id, instant) {
  S.view = id;
  const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  lastAnchor = anchor(id); lastHdg = S.ac.hdg;
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 };
  changed();
}
// Kamera folgt dem Anker (Verschieben), «Behind» dreht ausserdem mit dem Steuerkurs; Drehen und Zoomen des Nutzers bleiben
function followCam() {
  const an = anchor(S.view);
  if (tw) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; lastAnchor = an; lastHdg = S.ac.hdg; return; }
  if (!lastAnchor) lastAnchor = an;
  const d = an.clone().sub(lastAnchor); camera.position.add(d); controls.target.add(d); lastAnchor = an;
  if (S.view === 'chase') {
    const dh = w180(S.ac.hdg - lastHdg) * DEG; lastHdg = S.ac.hdg;
    if (dh) { const off = camera.position.clone().sub(an).applyAxisAngle(V(0, 1, 0), -dh); camera.position.copy(an).add(off); const ot = controls.target.clone().sub(an).applyAxisAngle(V(0, 1, 0), -dh); controls.target.copy(an).add(ot); }
  }
}

/* ---------- Werte oben rechts und im Menü ---------- */
const hudTab = $('#hudTab');
function row(n, a, cls, mi) { return `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`; }
const lrS = (v, R, L) => Math.abs(v) < 0.5 ? '0°' : Math.abs(v).toFixed(0) + '° ' + (v > 0 ? R : L);
function hudHtml() {
  const a = S.ac, l = NAV.leg;
  return row('Heading · track', r3(a.hdg) + ' · ' + r3(a.trk)) + row('Drift', lrS(a.drift, 'R', 'L')) + row('TAS · GS', Math.round(S.tas) + ' · ' + kt(a.gs)) +
    row('Wind', S.ws ? r3(S.wd) + '/' + Math.round(S.ws) + ' kt' : 'calm') + row(NAV.head > -0.5 ? 'Headwind' : 'Tailwind', kt(Math.abs(NAV.head)), 0, 1) + row('Crosswind', S.ws ? kt(Math.abs(NAV.cross)) + (Math.abs(NAV.cross) >= 0.5 ? (NAV.cross > 0 ? ' from R' : ' from L') : '') : '0 kt', 0, 1) +
    row('Off track', Math.abs(l.xt) < 0.05 ? 'on track' : nmS(l.xt) + (l.xt > 0 ? ' R' : ' L'), Math.abs(l.xt) > 1 ? 'bad' : 'ok') + row('To Seedorf', nmS(Math.max(0, l.dist)) + ' · ' + (a.gs > 1 ? mmss(Math.max(0, l.dist) / a.gs) : '–'), 0, 1);
}
const callEl = $('#call');
function updCall(now) {
  let k = null;
  if (S.quiz && !QZ.answered) k = null;
  else if (callMsg && now < callT) k = callMsg;
  else if (S.stopped && SIXV.p) k = { k: 'amber', s: 'Track error ' + SIXV.te.toFixed(1) + '°', b: 'Alter ' + (SIXV.te + SIXV.ca).toFixed(0) + '° ' + (SIXV.off > 0 ? 'left' : 'right') + ' for Seedorf' };
  const key = k ? k.k + k.s + k.b : '';
  if (callEl._k === key) return; callEl._k = key;
  callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : '';
}
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menü «Fly» ---------- */
$('#modePick').innerHTML = Object.entries(MODES).map(([k, n]) => `<button type="button" data-k="${k}">${n}<small>${{ hdg: 'Fly the heading, drift', trk: 'Heading into the wind' }[k]}</small></button>`).join('');
$$('#modePick [data-k]').forEach(b => b.addEventListener('click', () => { S.mode = b.dataset.k; if (S.mode === 'hdg') S.hdg = Math.round(S.ac.hdg); S.play = true; changed(); syncUi(); }));
$$('#triSeg [data-t]').forEach(b => b.addEventListener('click', () => { S.tri = b.dataset.t; if (S.tri === 'fix') setFix(); changed(); syncUi(); }));
$$('#rateSeg [data-r]').forEach(b => b.addEventListener('click', () => { S.rate = +b.dataset.r; syncUi(); }));
$$('#crpSeg [data-c]').forEach(b => b.addEventListener('click', () => { S.crp = true; S.crpStep = +b.dataset.c; changed(); syncUi(); }));
$$('#crpMode [data-m]').forEach(b => b.addEventListener('click', () => { S.crp = true; S.crpMode = b.dataset.m; S.crpStep = 0; changed(); syncUi(); }));
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); changed(); syncUi(); });
sl('#hdgSl', v => { S.hdg = v; S.mode = 'hdg'; });
sl('#trkSl', v => { S.trk = v; });
sl('#tasSl', v => { S.tas = v; });
sl('#wdSl', v => { S.wd = v; if (S.fsame) S.fwd = v; });
sl('#wsSl', v => { S.ws = v; if (S.fsame) S.fws = v; });
sl('#fwdSl', v => { S.fwd = v; S.fsame = false; });
sl('#fwsSl', v => { S.fws = v; S.fsame = false; });
$$('[data-step]').forEach(b => b.addEventListener('click', () => {
  const [k, d] = b.dataset.step.split(':');
  if (k === 'trk') S.trk = w360(S.trk + +d); else { S.hdg = w360((S.mode === 'hdg' ? S.hdg : Math.round(S.ac.hdg)) + +d); S.mode = 'hdg'; }
  changed(); syncUi();
}));
$('#homeBtn').addEventListener('click', () => { placeAc([0.5, 0], S.mode === 'trk' ? forTrack(S.trk, S.tas, S.fwd, S.fws).hdg || S.ac.hdg : S.ac.hdg); S.play = true; go(S.view); syncUi(); });
$('#fixBtn').addEventListener('click', () => act('fix'));
const SW = [['#fsameBtn', 'fsame'], ['#airBtn', 'air'], ['#aposBtn', 'apos'], ['#streakBtn', 'streaks'], ['#cloudBtn', 'clouds'], ['#fanBtn', 'fan'], ['#crpBtn', 'crp'], ['#drBtn', 'dr'], ['#trailBtn', 'trail']];
for (const [id, k] of SW) $(id).addEventListener('change', e => { S[k] = e.target.checked; if (k === 'fsame' && S.fsame) { S.fwd = S.wd; S.fws = S.ws; } if (k === 'dr' && S.dr) setFix(); changed(); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; if (S.play && S.stopped) { S.stopped = false; S.stopAt = 0; } syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#rateBtn').addEventListener('click', () => { const R = [10, 30, 60], i = R.indexOf(S.rate); S.rate = R[(i + 1) % R.length]; syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
  if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); }
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { if (e.target.type === 'range') return; S.hdg = w360((S.mode === 'hdg' ? S.hdg : Math.round(S.ac.hdg)) + (e.key === 'ArrowLeft' ? -5 : 5)); S.mode = 'hdg'; S.play = true; syncUi(); e.preventDefault(); }
});
function flyTable() {
  const r = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`, a = S.ac, nd = forTrack(S.trk, S.tas, S.fwd, S.fws), f = findWind(a.hdg, S.tas, a.trk, a.gs);
  return r('Heading · track', d3(a.hdg) + ' · ' + d3(a.trk)) + r('Drift', lrS(a.drift, 'right', 'left')) + r('Ground speed', kt(a.gs)) +
    r('Heading for track ' + r3(S.trk), nd.ok ? d3(nd.hdg) + ' (WCA ' + lrS(nd.wca, 'R', 'L') + ')' : 'not possible') + r('GS on that track', nd.ok ? kt(nd.gs) : '–') +
    r('Max. drift (W × 60 / TAS)', maxDrift(S.ws, S.tas).toFixed(1) + '°') + r('Wind found from TR/GS', r3(Math.round(f.wd)) + '/' + Math.round(f.ws) + ' kt') + r('Magnetic heading (VAR 2° E)', d3(magOf(a.hdg)));
}
function syncUi() {
  buildInst();
  $$('#modePick [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === S.mode));
  $$('#triSeg [data-t]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === S.tri));
  $$('#rateSeg [data-r]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.r === S.rate));
  $$('#crpSeg [data-c]').forEach(b => { b.hidden = +b.dataset.c >= CRP_STEPS[S.crpMode].length; b.setAttribute('aria-pressed', S.crp && +b.dataset.c === S.crpStep); });
  $$('#crpMode [data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === S.crpMode));
  $('#hdgSl').value = S.mode === 'hdg' ? S.hdg : Math.round(S.ac.hdg); setOut('#hdgOut', d3(S.mode === 'hdg' ? S.hdg : S.ac.hdg) + (S.mode === 'hdg' ? '' : ' · into wind'));
  $('#trkSl').value = S.trk; setOut('#trkOut', d3(S.trk));
  $('#tasSl').value = S.tas; setOut('#tasOut', S.tas + ' kt');
  $('#wdSl').value = S.wd; setOut('#wdOut', d3(S.wd)); $('#wsSl').value = S.ws; setOut('#wsOut', S.ws ? S.ws + ' kt' : 'calm');
  $('#fwdSl').value = S.fwd; setOut('#fwdOut', d3(S.fwd)); $('#fwsSl').value = S.fws; setOut('#fwsOut', S.fws ? S.fws + ' kt' : 'calm');
  for (const [id, k] of SW) $(id).checked = !!S[k];
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#rateBtn', '×' + S.rate);
  setOut('#hudT', 'C172 · ' + MODES[S.mode]);
  if (LES) LES.refresh();
  visibility(); changed();
}
function visibility() {
  FAN.visible = S.fan; TRAIL.mesh.visible = S.trail;
  const lg = $('#legend'); lg.hidden = !triOn();
  lg.innerHTML = `<span><i style="--c:#1d6fe0"></i>HDG/TAS ›</span><span><i style="--c:#16a34a"></i>TR/GS ››</span><span><i style="--c:#e8590c"></i>W/V ›››</span>`;
}
function buildInfo() {
  const sp = [['Track', 'heading ± drift'], ['Wind correction', 'into the wind'], ['Max. drift', 'W × 60 / TAS'], ['Clock code', '15° ¼ · 30° ½ · 45° ¾ · 60° all'], ['Headwind', 'W × cos α'], ['Crosswind', 'W × sin α'],
    ['1-in-60', '1 NM in 60 NM = 1°'], ['Alteration to destination', 'TE + CA'], ['Regain track', '2 × TE, then TE back'], ['Magnetic', 'true − east VAR']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; });
  sizeInst(); dirty = true;
}
window.addEventListener('resize', resize);
function changed() { dirty = true; lastPanel = 0; }
new MutationObserver(() => { applyTheme(); trailAdd(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0, lastPanel = 0;
function tick(now) {
  requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  let flown = 0;
  if (S.play) { flown = fly(dt); if (S.trail) trailAdd(); } else navUpdate();
  spinProp(dt); placeOwn(); scaleOwn(); streaks(flown); airMass(flown); CU.step(flown); placeTri(); placeSixty(); placeMarks(); liveLines();
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    followCam(); camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e);
    if (u >= 1) tw = null; camera.lookAt(controls.target);
  } else { followCam(); controls.update(); }
  if (now - lastUi > 150) {
    lastUi = now;
    const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; }
    const a = S.ac;
    setLabel(lbH, 'HDG/TAS', r3(a.hdg) + ' / ' + Math.round(S.tas)); setLabel(lbW, 'W/V', r3(S.wd) + ' / ' + Math.round(S.ws)); setLabel(lbG, 'TR/GS', r3(a.trk) + ' / ' + Math.round(a.gs));
    if (SIXV.p) { setLabel(lbTe, 'Track error', SIXV.te.toFixed(1) + '°'); setLabel(lbCa, 'Closing angle', SIXV.ca.toFixed(1) + '°'); setLabel(lbOff, 'Off track', nmS(SIXV.off)); }
    if (!$('[data-panel=fly]').hidden && now - lastPanel > 300) { lastPanel = now; setOut('#flyTbl', flyTable()); setOut('#hdgOut', d3(S.mode === 'hdg' ? S.hdg : S.ac.hdg) + (S.mode === 'hdg' ? '' : ' · into wind')); }
    if (LES && LES.current >= 0) lesAfter();
  }
  drawInst(dt); fadeCirrus();
  // Nahebene mit der Höhe der Kamera: genug Tiefengenauigkeit auf Handys (sonst flackern Boden und Linien)
  { const nr = clamp(Math.min(camera.position.y, camera.position.distanceTo(OWN.position)) * 0.06, 0.002, 3); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); } }
  renderer.render(scene, camera); updLabels();
  updCall(now);
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
S.fsame = true;
buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => { if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (S.quiz || QZ.saved) { quizOff(); syncUi(); } changed(); }, onLayout: resize });
if (LES.current < 0) { S.mode = 'trk'; placeAc([2, 0], forTrack(ROUTE.trk, S.tas, S.fwd, S.fws).hdg); S.tri = 'six'; go('over', true); }
syncUi(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
