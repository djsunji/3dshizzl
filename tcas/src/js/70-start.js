// Start: Lage rechnen, Zeit, Kameras, Bedienung, hell/dunkel, Grösse, Bildschleife.

/* ---------- Lage rechnen ---------- */
let lastTerr = 'mtn', uiDirty = true, pathKey = '', lastPanel = 0, hudT = -1;
// Reaktion, die wirklich gerechnet wird: ohne Höhenangabe gibt es keine RA, «ATC folgen» nur gegen ein Flugzeug mit TCAS
function effResp() { const I = INTR[S.intr]; return !I.xp || !I.alt ? 'follow' : S.resp === 'atc' && !I.tcas ? 'follow' : S.resp; }
function recompute() {
  if (S.sc === 'tcas') RUN = tcasRun(S.intr, effResp());
  else if (S.sc === 'mtn') { if (!MTN_REF) MTN_REF = mtnRun('none'); RUN = S.mtn === 'none' ? MTN_REF : mtnRun(S.mtn); }
  else RUN = gpwsRun(S.gv);
  if (S.sc !== 'tcas') lastTerr = S.sc === 'mtn' ? 'mtn' : S.gv;
  buildVols(); staticPaths();
  for (const [k, o] of Object.entries(ITM)) o.visible = S.sc === 'tcas' && INTR[S.intr].kind === k;
  terrU.uRwyE.value = RUN.rw ? RUN.rw.e : -9;
  S.t = clamp(S.t, 0, RUN.T); updCur(); callShown = '#';
  changed();
}
function switchSc(v) {
  if (v === 'tcas') S.sc = 'tcas'; else if (v === 'mtn') S.sc = 'mtn'; else { S.sc = 'gpws'; S.gv = v; }
  S.notes = {};
  recompute(); setTime(S.sc === 'tcas' ? 0 : S.sc === 'mtn' ? 24 : 8); S.play = true; syncUi(); go(S.view);
}
function setTime(t) { S.t = clamp(t, 0, RUN.T); updCur(); pathKey = ''; callShown = '#'; hudT = -1; dirty = true; uiDirty = true; lastPanel = 0; }
const gone = () => RUN.imp && S.t >= RUN.imp.t;

/* ---------- Wege ---------- */
const ptsOf = (arr, step, k1) => { const P = [], n = clamp(k1 === undefined ? arr.length - 1 : k1, 0, arr.length - 1) || 0; for (let i = 0; i < n; i += step) P.push(P3(arr[i].x, arr[i].n, arr[i].h)); P.push(P3(arr[n].x, arr[n].n, arr[n].h)); return P; };
const impK = run => run.imp ? Math.round(run.imp.t / DT) : run.own.length - 1;
function staticPaths() {
  const L = [{ p: ptsOf(RUN.own, 5, impK(RUN)), c: C_OWN, a: 0.5, dash: 70 }];
  if (RUN.it) L.push({ p: ptsOf(RUN.it, 5), c: RUN.I.c, a: 0.5, dash: 70 });
  if (S.sc === 'mtn' && RUN !== MTN_REF && MTN_REF) L.push({ p: ptsOf(MTN_REF.own, 5, impK(MTN_REF)), c: '#7a8a99', a: 0.6, dash: 50 });
  tubeGeo(L, pathAll.geometry);
  const G = [];
  if (S.sc === 'gpws' && S.gv !== 'dontsink') { // Gleitweg 3° bis 10 km vor die Schwelle
    const W = RUN.rw, P = [];
    for (let q = 0; q <= 10.001; q += 0.5) P.push(P3(W.x - W.ux * q, W.n - W.un * q, W.e + ft(50) + q * Math.tan(GS_DEG * DEG)));
    G.push({ p: P, c: '#16a34a', a: 0.85, dash: 36 });
  }
  tubeGeo(G, guideL.geometry);
  const c = RUN.cpa;
  if (c) tubeGeo([{ p: seg(P3(c.own.x, c.own.n, c.own.h), P3(c.it.x, c.it.n, c.it.h), 10), c: c.dh < ft(300) ? C_RA : C_OK, a: 1 }], cpaL.geometry);
  pathKey = '';
}
// schon geflogen: farbig nach der Warnung (Abschnitte gleicher Farbe als eine Linie)
function stCol(i) {
  const s = RUN.st[i];
  if (S.sc === 'tcas') return s.ra ? C_RA : s.ta ? C_TA : s.coc ? C_OK : C_OWN;
  if (S.sc === 'mtn') return s.a === 2 ? C_RA : s.a === 1 ? C_TA : C_OWN;
  return s.a ? (/PULL|GEAR/.test(s.a) ? C_RA : C_TA) : C_OWN;
}
function updPathDone() {
  const key = Math.round(S.t * 4) + '/' + S.sc;
  if (key === pathKey) return; pathKey = key;
  const kNow = Math.min(impK(RUN), Math.round(S.t / DT)), L = [];
  let cur0 = null;
  for (let i = 0; i <= kNow; i += 5) {
    const j = Math.min(i, kNow), c = stCol(j), p = P3(RUN.own[j].x, RUN.own[j].n, RUN.own[j].h);
    if (!cur0 || cur0.c !== c) { const prev = cur0 && cur0.p[cur0.p.length - 1]; cur0 = { p: prev ? [prev] : [], c, a: 1 }; L.push(cur0); }
    cur0.p.push(p);
    if (i + 5 > kNow && j !== kNow) { const q = RUN.own[kNow]; cur0.p.push(P3(q.x, q.n, q.h)); }
  }
  if (RUN.it) L.push({ p: ptsOf(RUN.it, 5, Math.round(S.t / DT)), c: RUN.I.c, a: 1 });
  tubeGeo(L, pathDone.geometry);
}

/* ---------- Bewegtes im Bild ---------- */
const _d = new T.Vector3();
function place() {
  const o = cur.own;
  ownM.position.copy(P3(o.x, o.n, o.h));
  ownM.rotation.y = Math.PI / 2 - o.hd; ownM.rotation.z = Math.atan(o.v * EX / (o.gs * KT)) * 0.7;
  ownM.visible = !gone();
  setCfg(o.g || 0, Math.round(o.f || 0));
  if (S.sc === 'tcas' && cur.it) {
    const it = cur.it, m = itModel();
    m.position.copy(P3(it.x, it.n, it.h)); m.rotation.y = Math.PI / 2 - it.hd; m.rotation.z = Math.atan(it.v * EX / (it.gs * KT)) * 0.7;
  }
  volG.position.copy(ownM.position); volG.rotation.y = ownM.rotation.y;
}
function scaleIcons() { for (const c of SC) { const d = camera.position.distanceTo(c.o.position); c.o.scale.setScalar(Math.max(1, d * PX.k * c.px / c.L)); } }
function envOutline(o) {
  const sx = Math.sin(o.hd), sn = Math.cos(o.hd), px = Math.cos(o.hd), pn = -Math.sin(o.hd), V = o.gs * KT;
  const at = (tau, sd) => { const d = V * tau, w = 0.12 + d * 0.05; return P3(o.x + sx * d + px * w * sd, o.n + sn * d + pn * w * sd, o.h + o.v * tau); };
  const run = (t0, t1, sd) => [...Array(9)].map((_, i) => at(t0 + (t1 - t0) * i / 8, sd));
  tubeGeo([{ p: run(0, 30, -1), c: C_RA, a: 0.9 }, { p: run(0, 30, 1), c: C_RA, a: 0.9 }, { p: run(30, 60, -1), c: C_TA, a: 0.9 }, { p: run(30, 60, 1), c: C_TA, a: 0.9 },
    { p: seg(at(30, -1), at(30, 1), 6), c: C_RA, a: 0.9 }, { p: seg(at(60, -1), at(60, 1), 6), c: C_TA, a: 0.9 }], envLine.geometry);
}
function updDynamic() {
  const o = cur.own, st = cur.st, L = [];
  const drop = (p, c) => { const g = terrKm(p.x, p.n); if (p.h - g > 0.005) L.push({ p: seg(P3(p.x, p.n, p.h), P3(p.x, p.n, g), 8), c, a: 0.5 }); };
  if (!gone()) drop(o, C_OWN);
  if (S.sc === 'tcas' && cur.it) drop(cur.it, RUN.I.c);
  tubeGeo(L, dropL.geometry);
  cpaL.visible = S.sc === 'tcas' && !!RUN.cpa && S.t >= RUN.cpa.t - 0.05;
  guideL.visible = S.sc === 'gpws' && S.gv !== 'dontsink';
  volG.visible = S.sc === 'tcas' && S.vol;
  pathAll.visible = pathDone.visible = S.paths;
  const es = S.sc === 'mtn' && S.env && envShown();
  envG.visible = es;
  if (es) {
    envGeo(envM.cau.geometry, o, 30, 60); envGeo(envM.war.geometry, o, 0, 30); envOutline(o);
    envU.cau.uA.value = st.a === 1 ? 0.5 : 0.2; envU.war.uA.value = st.a === 2 ? 0.55 : 0.22;
  }
  terrU.uTaws.value = S.taws ? 1 : 0; terrU.uOwnH.value = o.h; terrU.uLow.value = (o.g || 0) > 0.5 ? 250 : 500;
  let n = 0;
  const put = (p, c) => { if (n >= MAXD) return; dotPos.set([p.x, p.y, p.z], n * 3); _col.set(c); dotCol.set([_col.r, _col.g, _col.b], n * 3); n++; };
  if (S.sc === 'mtn' && gone()) put(P3(RUN.imp.x, RUN.imp.n, RUN.imp.h), '#e0364b');
  if (S.sc === 'mtn' && S.notes.m2 && MTN_REF && MTN_REF.m2 > 0) { const q = sampleAt(MTN_REF.own, MTN_REF.m2); put(P3(q.x, q.n, q.h), '#7a8a99'); }
  dotGeo.setDrawRange(0, n); dotGeo.attributes.position.needsUpdate = true; dotGeo.attributes.color.needsUpdate = true;
}
function changed() { pathKey = ''; uiDirty = true; dirty = true; lastPanel = 0; }

/* ---------- Kameras ---------- */
function boxOf() {
  // beim Säntis erst ab 20 s: der lange Sinkflug davor ist nicht wichtig, sonst wird der Berg am Bildrand abgeschnitten
  const P = RUN.own.slice(S.sc === 'mtn' ? Math.round(20 / DT) : 0, impK(RUN) + 1).concat(RUN.it || []);
  let x0 = 1e9, x1 = -1e9, n0 = 1e9, n1 = -1e9, h0 = 1e9, h1 = -1e9;
  const add = (x, n, h) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); n0 = Math.min(n0, n); n1 = Math.max(n1, n); h0 = Math.min(h0, h); h1 = Math.max(h1, h); };
  for (let i = 0; i < P.length; i += 10) add(P[i].x, P[i].n, P[i].h);
  if (RUN.rw) { const W = RUN.rw, q = S.gv === 'dontsink' ? 0 : 0.4; add(W.x + W.ux * q, W.n + W.un * q, W.e); } // im Anflug bis zur Schwelle, beim Start der Pistenanfang
  if (S.sc === 'mtn') add(SAENTIS.x, SAENTIS.n, SAENTIS.m / 1000);
  return { x: (x0 + x1) / 2, n: (n0 + n1) / 2, h: (h0 + h1) / 2, L: Math.hypot(x1 - x0, n1 - n0) };
}
// Blickwinkel je Lage: [Abstand je km Ausdehnung, Zusatz in km, Höhenwinkel in Grad, Drehung von der rechten Seite nach hinten]
const VIEWS = {
  tcas: { all: [1.5, 3, 20, 0.5], side: [1.1, 2.5, 4, 0] },
  mtn: { all: [1.2, 2.5, 17, 0.35], side: [1.2, 2.5, 6, 0] },
  gpws: { all: [1.2, 1.2, 16, 0.5], side: [0.9, 1, 8, 0] },
};
function camPose(id) {
  const f = matchMedia('(max-width:820px)').matches ? 1.3 : 1, V = (x, y, z) => new T.Vector3(x, y, z), hd = RUN.own[0].hd;
  const from = (c, az, el, D) => V(c.x + Math.sin(az) * Math.cos(el) * D, c.y + Math.sin(el) * D, c.z - Math.cos(az) * Math.cos(el) * D);
  if (id === 'own') { // hinter unserer A321, leicht von rechts oben; die Kamera fliegt mit. Bei TCAS über den Schutzräumen.
    const o = cur.own, tc = S.sc === 'tcas', fa = Math.max(f, 1.2 / Math.max(0.5, camera.aspect)), D = (tc ? 3.6 : S.sc === 'mtn' ? 1.4 : 0.7) * fa, ahead = S.sc === 'gpws' ? 0.8 : tc ? 1.5 : 1.8; // TCAS: unsere A321 im unteren Drittel, über den Knöpfen
    const t = P3(o.x + Math.sin(o.hd) * ahead, o.n + Math.cos(o.hd) * ahead, o.h);
    return { t, p: from(P3(o.x, o.n, o.h), o.hd + Math.PI - 0.3, (tc ? 27 : S.sc === 'gpws' ? 10 : 13) * DEG, D) };
  }
  const B = boxOf(), c = P3(B.x, B.n, B.h);
  if (id === 'above') { const D = (B.L * 1.3 + 2) * f; return { t: c, p: V(c.x, c.y + D, c.z + D * 0.02) }; }
  // von rechts (das Flugzeug fliegt von links nach rechts), in der Übersicht etwas von hinten und von oben
  const [k, add, el, back] = VIEWS[S.sc][id === 'side' ? 'side' : 'all'];
  return { t: c, p: from(c, hd + Math.PI / 2 + back, el * DEG, (B.L * k + add) * Math.max(f, 1.25 / Math.max(0.5, camera.aspect))) }; // schmale Bühne: weiter weg
}
let tw = null;
const followPrev = new T.Vector3();
function go(id, instant) {
  S.view = id; const c = camPose(id); volAlpha();
  followPrev.copy(P3(cur.own.x, cur.own.n, cur.own.h));
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
}
// in der Ansicht hinter der A321 fliegt die Kamera mit (auch beim Springen in der Zeit)
function follow() {
  const p = ownM.position;
  if (S.view === 'own' && !gone()) {
    _d.subVectors(p, followPrev);
    if (_d.lengthSq() > 0) { camera.position.add(_d); controls.target.add(_d); if (tw) for (const k of ['p0', 't0', 'p1', 't1']) tw[k].add(_d); dirty = true; }
  }
  followPrev.copy(p);
}

/* ---------- Bedienung ---------- */
const TR_INTRO = {
  mtn: 'Our A321neo descends in cloud from 8,000 ft to 6,000 ft towards the Säntis (2,502 m, 8,209 ft). The crew believes the mountain is already behind them.',
  sink: 'Approach to runway 14 in Zurich, far too steep: more than 4,000 ft/min down, close to the ground.',
  dontsink: 'Take-off from runway 28 in Zurich: the thrust is taken back too early and the aircraft starts to sink.',
  gear: 'Approach to runway 14 in Zurich on the glide path, but the gear is still up.',
  gs: 'Approach to runway 14 in Zurich: the aircraft slowly drifts below the glide path.',
};
const sw = (id, k, fn) => { const e = $(id); e.addEventListener('change', () => { S[k] = e.checked; if (fn) fn(); changed(); syncUi(); }); };
sw('#lblBtn', 'labels'); sw('#pathBtn', 'paths'); sw('#volBtn', 'vol'); sw('#envBtn', 'env'); sw('#tawsBtn', 'taws');
sw('#speakBtn', 'speak', () => { if (!S.speak && window.speechSynthesis) speechSynthesis.cancel(); });
$$('#intrSeg [data-i]').forEach(b => b.addEventListener('click', () => act('intr:' + b.dataset.i)));
$$('#respSeg [data-r]').forEach(b => b.addEventListener('click', () => act('resp:' + b.dataset.r)));
$$('#mtnSeg [data-m]').forEach(b => b.addEventListener('click', () => act('mtn:' + b.dataset.m)));
$$('#sitSeg [data-s]').forEach(b => b.addEventListener('click', () => switchSc(b.dataset.s)));
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
$('#hudCv').addEventListener('click', () => Rahmen.show(S.sc === 'tcas' ? 'tcas' : 'terrain', true));
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.t >= RUN.T - 0.05) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
const tSl = $('#tSl');
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function setOut(id, v) { const e = $(id); if (e.textContent !== v) e.textContent = v; }
const tTxt = () => Math.floor(S.t + 1e-6) + ' s';
function syncUi() {
  [['#lblBtn', 'labels'], ['#pathBtn', 'paths'], ['#volBtn', 'vol'], ['#envBtn', 'env'], ['#tawsBtn', 'taws'], ['#speakBtn', 'speak']].forEach(([i, k]) => { $(i).checked = !!S[k]; });
  const I = INTR[S.intr], er = effResp();
  $$('#intrSeg [data-i]').forEach(b => b.setAttribute('aria-pressed', b.dataset.i === S.intr));
  $$('#respSeg [data-r]').forEach(b => { const r = b.dataset.r; b.disabled = !I.xp || !I.alt || (r === 'atc' && !I.tcas); b.setAttribute('aria-pressed', r === er); });
  const sit = S.sc === 'mtn' ? 'mtn' : S.sc === 'gpws' ? S.gv : lastTerr;
  $$('#sitSeg [data-s]').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === sit));
  $$('#mtnSeg [data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === S.mtn));
  $('#mtnBox').hidden = sit !== 'mtn';
  setOut('#trIntro', TR_INTRO[sit]);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  tSl.max = RUN.T; tSl.value = S.t; setOut('#tOut', tTxt());
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', S.sc === 'tcas' ? 'TCAS display' : 'Terrain display');
  $('#tlIt').style.setProperty('--c', I.c); setOut('#tlItN', I.name + (I.tcas ? ' (TCAS)' : I.xp ? ' (' + I.xp + ')' : ' (no transponder)'));
  uiDirty = true; lastPanel = 0;
}
// Zeile unter der TCAS-Anzeige: Abstand, Höhe, Tau
function vsiText() {
  const o = cur.own, it = cur.it, I = RUN.I; if (!it) return '';
  if (!I.xp) return 'TCAS cannot see the glider: it has no transponder. Only your eyes can.';
  const dx = it.x - o.x, dn = it.n - o.n, r = Math.hypot(dx, dn), clos = dx * (it.gs + o.gs) * KT / r, tau = clos > 0 ? r / clos : Infinity;
  const alt = I.alt ? relTxt(it.h - o.h) : 'altitude unknown (Mode A)';
  return `${f1(r / NM)} NM away · ${alt} · ${tau < 300 ? 'tau ' + Math.round(tau) + ' s' : 'moving apart'}. ${hudCap()}`;
}
const hudCap = () => S.sc === 'mtn' && gone() ? 'Collision with the terrain' : hudCaption();

/* ---------- Hell und dunkel ---------- */
// Schutzräume: in der Ansicht hinter der A321 schaut man durch sie hindurch, dort schwächer
function volAlpha() { const d = isDark(), k = S.view === 'own' ? 0.55 : 1; volU.TA.uA.value = (d ? 0.15 : 0.12) * k; volU.RA.uA.value = (d ? 0.2 : 0.16) * k; }
function applyTheme() {
  const d = isDark(); TH = THEME[d ? 'dark' : 'light'];
  skyU.uTop.value.set(TH.top); skyU.uHor.value.set(TH.hor); skyU.uBot.value.set(TH.bot); skyU.uSunC.value.set(TH.sunC); skyU.uGlow.value.set(TH.glow);
  U.uFogC.value.set(TH.fog); U.uFogD.value = TH.fogD; U.uDark.value = d ? 1 : 0; terrU.uSkyC.value.set(TH.skyC);
  volAlpha();
  dirty = true; uiDirty = true; lastPanel = 0; hudT = -1;
}
new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  PX.k = 2 * Math.tan(camera.fov / 2 * DEG) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; });
  dirty = true; uiDirty = true;
}
window.addEventListener('resize', resize);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 90 : 400)) return; lastPanel = now;
  if (!$('[data-panel=tcas]').hidden && S.sc === 'tcas') {
    drawVSI($('#vsi'), false); drawTL($('#tl')); setOut('#vsiCap', vsiText());
    const e = $('#tcEv'); if (e._run !== RUN) { e._run = RUN; evList(e); }
  }
  if (!$('[data-panel=terrain]').hidden && S.sc !== 'tcas') {
    drawTerr($('#nd'), false); drawSide($('#side'));
    const e = $('#trEv'); if (e._run !== RUN) { e._run = RUN; evList(e); }
  }
}
function tick(now) {
  requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now; // das erste Bild kann einen früheren Zeitstempel haben: nie rückwärts
  if (S.play) {
    const t0 = S.t; S.t = Math.min(RUN.T, S.t + dt);
    if (S.t >= RUN.T) { S.play = false; syncUi(); }
    speakBetween(t0, S.t); updCur(); dirty = true;
  }
  place(); follow();
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e);
    if (u >= 1) tw = null; dirty = true;
  }
  if (controls.update()) dirty = true;
  if (now - lastUi > 250 || uiDirty) {
    if (uiDirty) dirty = true;
    lastUi = now; uiDirty = false; updLabelText();
    setOut('#hudCap', hudCap()); setOut('#tOut', tTxt());
    if (document.activeElement !== tSl) tSl.value = S.t;
  }
  if (A321 && A321.fanSeen && A321.fanSeen()) dirty = true;   // Fans drehen: weiter zeichnen, solange sie im Bild zu sehen sind
  if (dirty) { scaleIcons(); updPathDone(); updDynamic(); renderer.render(scene, camera); updLabels(); dirty = false; }
  updCall();
  if (callEl.classList.contains('on')) $('#hint').classList.add('gone');
  if (hudT !== S.t || S.play) { hudT = S.t; drawHud(); }
  drawPanels(now);
}

/* ---------- Start ---------- */
recompute(); setTime(0);
buildLessons(); buildInfo();
Rahmen.init({ onTab: n => { if (n === 'tcas' && S.sc !== 'tcas') switchSc('tcas'); else if (n === 'terrain' && S.sc === 'tcas') switchSc(lastTerr); syncUi(); hudT = -1; }, onLayout: resize });
resize(); applyTheme(); syncUi(); go('all', true);
setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
window.TCAS = { S, go, act, openLesson, recompute, setTime, syncUi, switchSc, camera, controls, get RUN() { return RUN; }, get cur() { return cur; }, get A321() { return A321; } };
