// Start: Kameras, Bedienung, hell/dunkel, Grösse, Bildschleife.

/* ---------- Kameras ---------- */
function camPose(id) {
  const ph = matchMedia('(max-width:820px)').matches, f = ph ? 1.3 : 1;
  const own = ownState(), A = CELL.A;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  switch (id) {
    case 'radar': return { t: V(RAD.x - 2, Y(RAD.h) + 0.5, -RAD.n + 7), p: V(RAD.x + 9 * f, Y(RAD.h) + 11 * f, -RAD.n - 17 * f) };
    case 'ac': { const t = V(own.x + 20, Y(own.h) + 1.2, -own.n); return { t, p: V(own.x - 8 * f, Y(own.h) + 1.6 * f, -own.n + 1.4 * f) }; }
    case 'storm': return { t: V(-36, Y(7), 5), p: V(-36 - 64 * f, Y(6), 5 - 64 * f) };
    case 'shadow': { const B = CELL.B, mx = (own.x + B.x) / 2, sp = B.x - own.x; return { t: V(mx, Y(4), -(own.n + B.n) / 2), p: V(mx - 0.18 * sp * f, Y(4) + 0.95 * sp * f, -(own.n + B.n) / 2 - 1.2 * sp * f) }; }
    case 'heli': return { t: V(37, Y(1.5), 38), p: V(37 + 19 * f, Y(1.5) + 20 * f, 38 - 22 * f) };
    case 'cessna': return { t: V(9.5, Y(1.4), 19), p: V(9.5 + 20 * f, Y(1.4) + 17 * f, 19 - 15 * f) };
    case 'pulse': { // Radarstation und Ziel des Pulses von der Seite, die Gewitter im Hintergrund
      const a = TRAFFIC.find(q => q.id === S.pulse), s = a && cur[a.id];
      if (!s) return camPose('radar');
      const dx = s.x - RAD.x, dn = s.n - RAD.n, L = Math.max(10, Math.hypot(dx, dn)), mx = (s.x + RAD.x) / 2, mn = (s.n + RAD.n) / 2, mh = (s.h + RAD.h) / 2;
      let qx = -dn / L, qn = dx / L; if (qn < 0) { qx = -qx; qn = -qn; }
      const d = (L * 2.3 + 6) * Math.max(f, 1.2 / Math.max(0.5, camera.aspect));
      // Ziel nach rechts versetzt: Station und Flugzeug liegen links, frei vom Radarschirm oben rechts
      const sh = ph ? 0 : d * 0.13, t = V(mx - qn * sh, Y(mh), -(mn + qx * sh));
      return { t, p: t.clone().add(V(qx * d * 0.82, d * 0.52, -qn * d * 0.82)) };
    }
    default: return { t: V(-24, Y(4), 4), p: V(-24 - 81 * f, Y(4) + 70 * f, 4 - 44 * f) };
  }
}
let tw = null;
function go(id, instant) {
  S.view = id; const c = camPose(id); beamVis();
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
}

/* ---------- Änderungen übernehmen ---------- */
let exDone = 0;
function rebuildEx() {
  setTerrainY(); buildSkirt(); buildFan(); buildClouds(); buildShafts(); buildCores();
  frz.position.y = Y(FRZ); exDone = EX; wxKey = ''; dirty = true;
}
function placeBeam() {
  const a = ownState(), R = S.wxR * NM, t = S.tilt * DEG, bw = BW * DEG;
  coneGeo(beam.geometry, a, t, R); coneGeo(envU.geometry, a, t + bw / 2, R); coneGeo(envL.geometry, a, t - bw / 2, R);
  wedgeGeo(wedge.geometry, a, t, bw, R);
  const lc = isDark() ? '#dff0ff' : '#2b5fae';
  tubeGeo([{ p: beamLine(a, t + bw / 2, R), c: lc, a: 0.7, a1: 0.12 }, { p: beamLine(a, t - bw / 2, R), c: lc, a: 0.7, a1: 0.12 }, { p: beamLine(a, t, R), c: lc, a: 0.55, a1: 0.1, dash: 18 }], beamLines.geometry);
  // wo die Mitte des Strahls in Flugrichtung den Boden trifft
  G.gnd = null;
  if (S.mode === 'wx') for (let b = 4; b < NB; b++) {
    const r = (b + 0.5) * R / NB, x = a.x + Math.sin(a.hd) * r, n = a.n + Math.cos(a.hd) * r, g = terrKm(x, n);
    if (Math.atan((g - a.h - curv(r)) / r) >= t - bw * 0.15) { G.gnd = P3(x, n, g); break; }
  }
}
// Fächer des Bodenradars nicht in den Wetter-Ansichten, Strahl des Wetterradars nicht in den Bodenradar-Lektionen
function beamVis() {
  fan.visible = S.beams && !wxView();
  beam.visible = echo.visible = envU.visible = envL.visible = wedge.visible = beamLines.visible = S.beams && !S.wxDim;
}
function changed() {
  if (EX !== exDone) rebuildEx();
  if (wxScan()) { wxTexture(); placeBeam(); }
  terrU.uShadOn.value = S.shadow ? 1 : 0; terrU.uShH.value = S.shH / 100;
  cores.visible = S.cores; cloudU.uOp.value = S.cores ? 0.3 : S.wxDim ? 0.16 : 1; shaftU.uA.value = S.cores || S.wxDim ? 0.2 : 0.62;
  clouds.visible = shafts.visible = S.clouds;
  frz.visible = S.frz;
  beamVis();
  losLines.visible = S.los;
  if (!S.pulse) S.echo = null;
  wxKey_ui(); uiDirty = true; dirty = true;
}
let wxModeShown = '';
function wxKey_ui() { if (wxModeShown !== S.mode) { wxModeShown = S.mode; drawWxKey(); } }

/* ---------- Bedienung ---------- */
const sw = (id, k) => { const e = $(id); e.addEventListener('change', () => { S[k] = e.checked; changed(); syncUi(); }); };
sw('#psrBtn', 'psr'); sw('#ssrBtn', 'ssr'); sw('#mtiBtn', 'mti'); sw('#lblBtn', 'labels'); sw('#beamBtn', 'beams'); sw('#losBtn', 'los'); sw('#cloudBtn', 'clouds'); sw('#coreBtn', 'cores'); sw('#coreBtn2', 'cores'); sw('#shadowBtn', 'shadow');
const sl = (id, k, f) => { const e = $(id); e.addEventListener('input', () => { S[k] = f ? f(+e.value) : +e.value; if (k === 'shH') S.shadow = true; if (['tilt', 'gain', 'alt', 'pos'].includes(k)) S.hud = 'wx'; if (['prf', 'heliAgl'].includes(k)) S.hud = 'gnd'; changed(); syncUi(); }); };
sl('#prf', 'prf'); sl('#heli', 'heliAgl'); sl('#tilt', 'tilt'); sl('#gain', 'gain'); sl('#alt', 'alt'); sl('#pos', 'pos'); sl('#shH', 'shH');
$('#exag').addEventListener('input', () => { EX = +$('#exag').value; changed(); syncUi(); go(S.view, true); });
const segBtns = (id, attr, k, num, hud) => $$(id + ' [data-' + attr + ']').forEach(b => b.addEventListener('click', () => { S[k] = num ? +b.dataset[attr] : b.dataset[attr]; if (hud) S.hud = hud; changed(); syncUi(); }));
segBtns('#ppiRng', 'r', 'ppiR', true, 'gnd'); segBtns('#wxRng', 'r', 'wxR', true, 'wx'); segBtns('#modeSeg', 'm', 'mode', false, 'wx'); segBtns('#trkSeg', 'o', 'trk', false, 'wx'); segBtns('#sqSel', 'sq', 'sq', false, 'gnd');
$('#identBtn').addEventListener('click', () => act('ident'));
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
$$('#hud [data-d]').forEach(b => b.addEventListener('click', () => { S.hud = b.dataset.d; syncUi(); }));
hudCv.addEventListener('click', () => Rahmen.show(S.hud === 'gnd' ? 'ground' : 'wx', true));
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
$('#playBtn').addEventListener('click', () => { S.play = !S.play; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { S.play = !S.play; syncUi(); e.preventDefault(); } });
function setOut(id, v) { const e = $(id); if (e.textContent !== v) e.textContent = v; }
function syncUi() {
  [['#psrBtn', 'psr'], ['#ssrBtn', 'ssr'], ['#mtiBtn', 'mti'], ['#lblBtn', 'labels'], ['#beamBtn', 'beams'], ['#losBtn', 'los'], ['#cloudBtn', 'clouds'], ['#coreBtn', 'cores'], ['#coreBtn2', 'cores'], ['#shadowBtn', 'shadow']].forEach(([i, k]) => { $(i).checked = !!S[k]; });
  [['#prf', 'prf'], ['#heli', 'heliAgl'], ['#tilt', 'tilt'], ['#gain', 'gain'], ['#alt', 'alt'], ['#pos', 'pos'], ['#shH', 'shH']].forEach(([i, k]) => { $(i).value = S[k]; });
  $('#exag').value = EX;
  setOut('#prfOut', fmt(S.prf) + ' per second · max. ' + fmt(rMax() / NM) + ' NM');
  setOut('#heliOut', fmt(S.heliAgl) + ' ft');
  setOut('#tiltOut', (S.tilt > 0 ? '+' : S.tilt < 0 ? '−' : '') + Math.abs(S.tilt) + '°');
  setOut('#gainOut', S.gain === 0 ? 'CAL (calibrated)' : (S.gain > 0 ? '+' : '−') + Math.abs(S.gain) + ' dB');
  setOut('#altOut', S.alt >= 6000 ? 'FL' + String(S.alt / 100).padStart(3, '0') : fmt(S.alt) + ' ft');
  setOut('#posOut', f1(S.pos) + ' NM');
  setOut('#shHOut', fmt(S.shH) + ' ft');
  setOut('#exagOut', EX + ' ×');
  $$('#ppiRng [data-r]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.r === S.ppiR));
  $$('#wxRng [data-r]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.r === S.wxR));
  $$('#modeSeg [data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === S.mode));
  $$('#trkSeg [data-o]').forEach(b => b.setAttribute('aria-pressed', b.dataset.o === S.trk));
  $$('#sqSel [data-sq]').forEach(b => b.setAttribute('aria-pressed', b.dataset.sq === S.sq));
  $$('#hud [data-d]').forEach(b => b.setAttribute('aria-pressed', b.dataset.d === S.hud));
  setOut('#hudT', S.hud === 'gnd' ? 'ATC screen' : 'Cockpit ND');
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  sideCap(); uiDirty = true;
}
// Tippen auf Flugzeug, Zelle oder Radarstation
let down = null;
cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
cv.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
  const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
  let best = null, bd = 34;
  const test = (p, what) => { v3.copy(p).project(camera); if (v3.z > 1) return; const d = Math.hypot((v3.x + 1) / 2 * r.width - mx, (1 - v3.y) / 2 * r.height - my); if (d < bd) { bd = d; best = what; } };
  TRAFFIC.forEach(a => test(MODELS[a.id].position, a));
  test(station.position, 'station');
  if (!best) { S.sel = null; return; }
  if (best === 'station') { Rahmen.show('ground', true); return; }
  S.sel = best.id; S.hud = best.own ? 'wx' : 'gnd'; syncUi();
});

/* ---------- Hell und dunkel ---------- */
function applyTheme() {
  const d = isDark(); TH = THEME[d ? 'dark' : 'light'];
  skyU.uTop.value.set(TH.top); skyU.uHor.value.set(TH.hor); skyU.uBot.value.set(TH.bot); skyU.uSunC.value.set(TH.sunC); skyU.uGlow.value.set(TH.glow);
  U.uFogC.value.set(TH.fog); U.uFogD.value = TH.fogD; U.uDark.value = d ? 1 : 0; terrU.uSkyC.value.set(TH.skyC);
  cloudU.uTopC.value.set(TH.cTop); cloudU.uMidC.value.set(TH.cMid); cloudU.uBotC.value.set(TH.cBot); cloudU.uSunC.value.set(TH.cSun);
  fanU.uC.value.set(TH.beam); fanU.uA.value = TH.beamA; beamU.uC.value.set(d ? '#9fd8ff' : '#dff6ff'); beamU.uA.value = d ? 0.14 : 0.26;
  envMat.uniforms.uA.value = d ? 0.06 : 0.08; frzU.uC.value.set(d ? '#6ea8ff' : '#2f6fe4');
  wedgeU.uC.value.set(d ? '#bfe3ff' : '#ffffff'); wedgeU.uA.value = d ? 0.16 : 0.3;
  if (typeof placeBeam === 'function' && beam.geometry.attributes.position) placeBeam();
  shaftU.uC.value.set(d ? '#3a4658' : '#4d5c72');
  dirty = true;
}
new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  PX.k = 2 * Math.tan(camera.fov / 2 * DEG) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; });
  dirty = true;
}
window.addEventListener('resize', resize);

/* ---------- Bildschleife ---------- */
const _q = new T.Vector3(), up = new T.Vector3(0, 1, 0);
let last = performance.now(), lastUi = 0, uiDirty = true, lastLos = -1, flash = { t: -9, p: new T.Vector3() };
function placeModels() {
  for (const a of TRAFFIC) {
    const s = cur[a.id], o = MODELS[a.id];
    o.position.copy(P3(s.x, s.n, s.h));
    o.rotation.y = Math.PI / 2 - s.hd;
    o.rotation.x = a.kind === 'cessna' ? 0.42 : a.kind === 'glider' ? 0.6 : 0;
    if (o.userData.rot) o.userData.rot.rotation.y = tSim * 40;
  }
  station.position.copy(P3(RAD.x, RAD.n, RAD.g));
}
function scaleIcons() {
  for (const c of SC) { const d = camera.position.distanceTo(c.o.position); c.o.scale.setScalar(Math.max(1, d * PX.k * c.px / c.L)); }
}
function losUpdate() {
  const L = [];
  for (const a of TRAFFIC) {
    const s = cur[a.id], tp = P3(s.x, s.n, s.h);
    if (s.vis) L.push({ p: seg(antTop, tp, 24), c: '#0aa36b', a: 0.8 });
    else { const bp = P3(s.blk.x, s.blk.n, s.blk.h); L.push({ p: seg(antTop, bp, 24), c: '#e0364b', a: 0.95 }); L.push({ p: seg(bp, tp, 12), c: '#e0364b', a: 0.7, dash: 14 }); }
  }
  tubeGeo(L, losLines.geometry);
}
function updDots() {
  let n = 0;
  for (let i = flights.length - 1; i >= 0; i--) { const f = flights[i]; if (tSim > f.t0 + f.dur) flights.splice(i, 1); }
  for (const f of flights) {
    if (n >= MAXD || tSim < f.t0) continue;
    const u = (tSim - f.t0) / f.dur; _q.copy(f.a).lerp(f.b, u);
    dotPos.set([_q.x, _q.y, _q.z], n * 3); _col.set(f.c); dotCol.set([_col.r, _col.g, _col.b], n * 3); n++;
  }
  dotGeo.setDrawRange(0, n); dotGeo.attributes.position.needsUpdate = true; dotGeo.attributes.color.needsUpdate = true;
}
function tick(now) {
  requestAnimationFrame(tick);
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (S.play) { tSim += dt; dirty = true; }
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e);
    if (u >= 1) tw = null; dirty = true;
  }
  if (controls.update()) dirty = true;
  updTraffic(); placeModels(); scaleIcons();
  const s = station.scale.x;
  antTop.copy(station.position).add(_q.set(0, 0.0225 * s, 0));
  ant.rotation.y = -antAz * DEG; fan.position.copy(antTop); fan.rotation.y = -antAz * DEG;
  updAntenna();
  wxSweep = 60 * (2 * Math.abs(((tSim / 4.4) % 2) - 1) - 1);
  beamU.uSw.value = (wxSweep + 60) / 120; shaftU.uT.value = tSim;
  updDots();
  if (S.los && (tSim - lastLos > 0.2 || lastLos < 0 || !S.play)) { losUpdate(); lastLos = tSim; }
  // Blitze in der Nacht
  if (isDark() && S.clouds && S.play && Math.random() < dt * 0.5) { const c = Math.random() < 0.6 ? CELL.A : CELL.B; flash.t = tSim; flash.p.set(c.x + (Math.random() - 0.5) * 4, Y(3 + Math.random() * 6), -c.n + (Math.random() - 0.5) * 4); }
  const fl = tSim - flash.t; cloudU.uFl.value.set(flash.p.x, flash.p.y, flash.p.z, fl < 0.25 ? (1 - fl / 0.25) * (0.7 + 0.3 * Math.sin(fl * 90)) : 0);
  if (A321 && A321.fanSeen && A321.fanSeen()) dirty = true;   // Fans drehen: weiter zeichnen, solange sie im Bild zu sehen sind
  if (dirty) { sortClouds(); cloudU.uSunV.value.copy(SUN).transformDirection(camera.matrixWorldInverse); renderer.render(scene, camera); updLabels(); dirty = false; }
  drawHud();
  const gv = !$('[data-panel=ground]').hidden, wv = !$('[data-panel=wx]').hidden;
  if (gv) drawPPI($('#ppi'), false);
  if (wv) { drawND($('#nd'), false); drawSide($('#side')); }
  if (now - lastUi > 250 || uiDirty) {
    lastUi = now; uiDirty = false; updLabelText();
    const c = hudCaption(); if ($('#hudCap').textContent !== c) $('#hudCap').textContent = c;
    if (gv) tgtList();
  }
}

/* ---------- Start ---------- */
buildRays(); buildShadowTex();
onLand.push(() => { wxKey = ''; changed(); });
buildLessons(); buildInfo(); ppiKeys();
Rahmen.init({ onTab: n => { if (n === 'ground') S.hud = 'gnd'; else if (n === 'wx') S.hud = 'wx'; syncUi(); }, onLayout: resize });
resize(); applyTheme(); changed(); updTraffic(); syncUi(); go('all', true);
setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
window.RADAR = { puffCount: () => puffs.length, S, go, act, openLesson, changed, syncUi, cur, paints, CELLS, TRAFFIC, ownState, MODELS, camera, controls, setTime: t => { tSim = t; }, get A321() { return A321; } };
