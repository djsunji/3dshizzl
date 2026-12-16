// Start: Lage rechnen, Zeit, Kameras, Bedienung, hell/dunkel, Grösse, Bildschleife.

/* ---------- Lage rechnen ---------- */
// Zeitraffer je Lage: die Warteschleife dauert eine Viertelstunde, der Abflug nur wenige Minuten
const SPEED0 = { hold: 8, dep: 4, star: 16, app: 8 }, SPEEDS = [1, 2, 4, 8, 16, 32];
let uiDirty = true, pathKey = '', lastPanel = 0, hudT = -1;
function recompute() {
  RUN = S.sc === 'hold' ? holdRun() : S.sc === 'dep' ? depRun() : S.sc === 'star' ? starRun() : appRun();
  RUN.box = planBox();
  buildScene(); staticPaths();
  S.t = clamp(S.t, 0, RUN.T); updCur(); callShown = '#';
  changed(); requestAnimationFrame(evMarks);
}
// Ereignisse als kleine Punkte unter dem Zeitregler (Farbe wie in der Liste)
const EVK = { good: '#16a34a', info: '#2f7de1', warn: '#d18a00', bad: '#e0364b' };
function evMarks() {
  const tb = $('#timebar'), sl = $('#tSl'); tb.querySelectorAll('.evk').forEach(e => e.remove());
  if (!tb.offsetWidth || !sl.offsetWidth) return;
  const rs = sl.getBoundingClientRect(), rb = tb.getBoundingClientRect(), th = 8;
  for (const e of RUN.ev) { const i = document.createElement('i'); i.className = 'evk'; i.style.left = (rs.left - rb.left + th + (rs.width - 2 * th) * e.t / RUN.T).toFixed(1) + 'px'; i.style.setProperty('--c', EVK[e.c] || EVK.info); tb.appendChild(i); }
}
function switchSc(sc) {
  if (S.sc === sc) return;
  S.sc = sc; S.speed = SPEED0[sc];
  recompute(); setTime(0); S.play = true; syncUi(); go(S.view === 'own' ? 'own' : 'all');
}
function setTime(t) { S.t = clamp(t, 0, RUN.T); updCur(); pathKey = ''; callShown = '#'; hudT = -1; dirty = true; uiDirty = true; lastPanel = 0; }
function changed() { pathKey = ''; uiDirty = true; dirty = true; lastPanel = 0; }

/* ---------- Weg ---------- */
const ptsOf = (arr, step, k1) => { const P = [], n = clamp(k1 === undefined ? arr.length - 1 : k1, 0, arr.length - 1) || 0; for (let i = 0; i < n; i += step) P.push(P3(arr[i].x, arr[i].n, arr[i].h)); P.push(P3(arr[n].x, arr[n].n, arr[n].h)); return P; };
function staticPaths() { tubeGeo([{ p: ptsOf(RUN.own, 4), c: C_OWN, a: 0.45, dash: 70 }], pathAll.geometry); pathKey = ''; }
// schon geflogen: in der Farbe des Abschnitts (Einflug, Warteschleife, Anflugsegmente, Fehlanflug)
const PH_COL = { pTurn: SECC.parallel, pOut: SECC.parallel, pBack: SECC.parallel, oTurn: SECC.offset, oOut: SECC.offset };
function segCol(p) {
  if (RUN.sc === 'hold') return p.ph === 'arr' ? C_OWN : PH_COL[p.ph] || AC.hold;
  if (RUN.sc === 'app') return p.s < RUN.sIF ? AC.ini : p.s < RUN.sFAP ? AC.int : RUN.land || p.s < RUN.sMin ? AC.fin : AC.ma;
  if (RUN.sc === 'dep') return p.s < R28.L ? C_OWN : RUN.kind === 'sid' && p.s >= RUN.sTurn ? C_PROC : AC.dep;
  return p.s < RUN.sK ? AC.arr : C_PROC;
}
function updPathDone() {
  const key = Math.round(S.t * 4) + '/' + S.sc;
  if (key === pathKey) return; pathKey = key;
  const own = RUN.own, k = Math.min(own.length - 1, Math.floor(S.t / DT)), L = [];
  let cur0 = null;
  for (let i = 0; i <= k; i += 3) {
    const j = Math.min(i, k), q = own[j], c = segCol(q), p = P3(q.x, q.n, q.h);
    if (!cur0 || cur0.c !== c) { const prev = cur0 && cur0.p[cur0.p.length - 1]; cur0 = { p: prev ? [prev] : [], c, a: 1 }; L.push(cur0); }
    cur0.p.push(p);
  }
  if (cur0 && cur.own) cur0.p.push(P3(cur.own.x, cur.own.n, cur.own.h));
  tubeGeo(L.filter(l => l.p.length > 1), pathDone.geometry);
}

/* ---------- Bewegtes im Bild ---------- */
const _d = new T.Vector3();
function place() {
  const o = cur.own; if (!o) return;
  ownM.position.copy(P3(o.x, o.n, o.h));
  ownM.rotation.y = Math.PI / 2 - o.hd;
  ownM.rotation.z = Math.atan(o.v * EX / Math.max(40 * KT, o.gs * KT)) * 0.7; // Steigen und Sinken (überhöht wie die Höhen, etwas gedämpft)
  ownM.rotation.x = o.bk || 0; // Querneigung in der Kurve
  setCfg(o.g || 0, Math.round(o.f || 0));
}
function scaleIcons() {
  for (const c of SC) { const d = camera.position.distanceTo(c.o.position); c.o.scale.setScalar(Math.max(1, d * PX.k * c.px / c.L)); }
  for (const c of SYMS) { const d = camera.position.distanceTo(c.o.position); c.o.scale.setScalar(d * PX.k * c.px / c.L); c.o.visible = S.labels; }
}
function updDynamic() {
  const o = cur.own;
  const g = terrKm(o.x, o.n);
  tubeGeo(o.h - g > 0.01 ? [{ p: seg(P3(o.x, o.n, o.h), P3(o.x, o.n, g), 8), c: C_OWN, a: 0.5 }] : [], dropL.geometry);
  pathAll.visible = pathDone.visible = S.paths;
  nDots = 0;
  for (const q of SDOTS) putDot(q.p, q.c);
  dotGeo.setDrawRange(0, nDots); dotGeo.attributes.position.needsUpdate = true; dotGeo.attributes.color.needsUpdate = true;
  dots.visible = S.labels || S.areas;
}

/* ---------- Kameras ---------- */
function boxOf(id) {
  let x0 = 1e9, x1 = -1e9, n0 = 1e9, n1 = -1e9, h0 = 1e9, h1 = -1e9;
  const add = (x, n, h) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); n0 = Math.min(n0, n); n1 = Math.max(n1, n); h0 = Math.min(h0, h); h1 = Math.max(h1, h); };
  // Abflug von der Seite: nur die ersten 14 km nach der Piste, dort liegen die Hindernisse
  // Anflug von der Seite: ab ROSEL bis kurz nach dem Durchstarten
  const side = id === 'side', sMin = side && RUN.sc === 'app' ? RUN.sIF - 2 : -1e9;
  const sMax = side && RUN.sc === 'dep' ? RUN.sDer + 14 : side && RUN.sc === 'app' ? (RUN.land ? RUN.sThr + 1 : RUN.sTurn + 4) : 1e9;
  for (let i = 0; i < RUN.own.length; i += 8) { const p = RUN.own[i]; if (p.s >= sMin && p.s <= sMax) add(p.x, p.n, p.h); }
  if (S.msa) { add(-MSA.R, -MSA.R, 0.4); add(MSA.R, MSA.R, 1.5); } // Mindestsektorhöhen: der ganze Kreis
  if (RUN.sc === 'hold') { const A = RUN.area; for (const p of capsule(A.a, A.b, A.r1, 8)) add(p[0], p[1], A.mha - MOC.hold); }
  if (RUN.sc === 'app') add(R14.x, R14.n, R14.e);
  if (RUN.sc === 'dep') add(R28.x, R28.n, R28.e);
  return { x: (x0 + x1) / 2, n: (n0 + n1) / 2, h: (h0 + h1) / 2, L: Math.hypot(x1 - x0, n1 - n0) };
}
// je Lage: [Abstand je km Ausdehnung, Zusatz in km, Höhenwinkel in Grad, Blickrichtung (Kurs, von dem aus man schaut)]
const VIEWS = {
  hold: { all: [1.25, 8, 34, 200], side: [0.95, 3, 8, HOLD.inb / DEG - 90] },
  dep: { all: [1.05, 3, 24, 170], side: [1.25, 2, 10, 180] },
  star: { all: [0.9, 6, 26, 140], side: [0.95, 4, 6, 200] },
  app: { all: [0.95, 4, 28, 235], side: [1.3, 3, 10, R14.c / DEG + 90] },
};
function camPose(id) {
  const f = matchMedia('(max-width:820px)').matches ? 1.3 : 1, V = (x, y, z) => new T.Vector3(x, y, z);
  // az: Richtung von der Mitte zur Kamera (Kurs, 0 = Norden)
  const from = (c, az, el, D) => V(c.x + Math.sin(az) * Math.cos(el) * D, c.y + Math.sin(el) * D, c.z - Math.cos(az) * Math.cos(el) * D);
  if (id === 'own') { // hinter unserer A321, leicht von rechts oben; die Kamera fliegt mit
    const o = cur.own, D = 1.6 * f, t = P3(o.x + Math.sin(o.hd) * 1.6, o.n + Math.cos(o.hd) * 1.6, o.h);
    return { t, p: from(P3(o.x, o.n, o.h), o.hd + Math.PI - 0.35, 16 * DEG, D) };
  }
  const B = boxOf(id), c = P3(B.x, B.n, B.h), fa = Math.max(f, 1.15 / Math.max(0.5, camera.aspect));
  // Am Desktop steht die Karte oben rechts: Bild nach rechts oben schieben, damit das Verfahren links unten frei liegt
  const pan = r => { if (f > 1) return r; const d = r.t.clone().sub(r.p), L = d.length(), up = Math.abs(d.y) / L > 0.9 ? V(0, 0, -1) : V(0, 1, 0), rt = d.clone().cross(up).normalize(), u = rt.clone().cross(d).normalize(), m = rt.multiplyScalar(L * 0.09).add(u.multiplyScalar(L * 0.06)); r.t.add(m); r.p.add(m); return r; };
  if (id === 'above') { const D = (B.L * 1.45 + 5) * fa; return pan({ t: c, p: V(c.x, c.y + D, c.z + D * 0.02) }); }
  const [k, add, el, az] = VIEWS[S.sc][id === 'side' ? 'side' : 'all'];
  return pan({ t: c, p: from(c, az * DEG, el * DEG, (B.L * k + add) * fa) });
}
let tw = null;
const followPrev = new T.Vector3();
function go(id, instant) {
  S.view = id; const c = camPose(id);
  followPrev.copy(P3(cur.own.x, cur.own.n, cur.own.h));
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
}
// in der Ansicht hinter der A321 fliegt die Kamera mit (auch beim Springen in der Zeit)
function follow() {
  const p = ownM.position;
  if (S.view === 'own') {
    _d.subVectors(p, followPrev);
    if (_d.lengthSq() > 0) { camera.position.add(_d); controls.target.add(_d); if (tw) for (const k of ['p0', 't0', 'p1', 't1']) tw[k].add(_d); dirty = true; }
  }
  followPrev.copy(p);
}

/* ---------- Bedienung ---------- */
const sw = (id, k, fn) => { const e = $(id); e.addEventListener('change', () => { S[k] = e.checked; if (fn) fn(); changed(); syncUi(); }); };
sw('#lblBtn', 'labels'); sw('#pathBtn', 'paths'); sw('#areaBtn', 'areas', areaVis); sw('#secBtn', 'sectors', areaVis); sw('#msaBtn', 'msa', areaVis);
// Warteschleife: Kurs beim Ankommen, Wind (Regler rechnen erst beim Loslassen neu, zeigen aber sofort den Wert)
const arrSl = $('#arrSl'), wdSl = $('#wdSl'), wkSl = $('#wkSl');
arrSl.addEventListener('input', () => { setOut('#arrOut', d3(+arrSl.value * DEG)); S.arr = +arrSl.value; if (S.sc === 'hold') { const e = holdEntry(S.arr * DEG, HOLD.inb, S.turn === 'R'); setOut('#arrHint', ENTRY[e].name); } });
arrSl.addEventListener('change', () => act('arr:' + arrSl.value));
wdSl.addEventListener('input', () => setOut('#wdOut', d3(+wdSl.value * DEG)));
wkSl.addEventListener('input', () => setOut('#wkOut', wkSl.value + ' kt'));
const windNow = () => act('wind:' + wdSl.value + '/' + wkSl.value);
wdSl.addEventListener('change', windNow); wkSl.addEventListener('change', windNow);
$('#corrBtn').addEventListener('change', e => act('corr:' + (e.target.checked ? 1 : 0)));
$$('#turnSeg [data-v]').forEach(b => b.addEventListener('click', () => act('turn:' + b.dataset.v)));
$$('#lvlSeg [data-v]').forEach(b => b.addEventListener('click', () => act('lvl:' + b.dataset.v)));
$$('#depSeg [data-v]').forEach(b => b.addEventListener('click', () => act(b.dataset.v === 'star' ? 'sc:star' : 'dep:' + b.dataset.v)));
$$('#climbSeg [data-v]').forEach(b => b.addEventListener('click', () => act('climb:' + b.dataset.v)));
$$('#appSeg [data-v]').forEach(b => b.addEventListener('click', () => act('app:' + b.dataset.v)));
$$('#visSeg [data-v]').forEach(b => b.addEventListener('click', () => act('vis:' + b.dataset.v)));
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
const tabOf = () => S.sc === 'hold' ? 'hold' : S.sc === 'app' ? 'app' : 'dep';
$('#hudCv').addEventListener('click', () => Rahmen.show(tabOf(), true));
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.t >= RUN.T - 0.05) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
$('#spdBtn').addEventListener('click', () => { const i = SPEEDS.indexOf(S.speed); S.speed = SPEEDS[(i + 1) % SPEEDS.length]; syncUi(); });
const tSl = $('#tSl');
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function setOut(id, v) { const e = $(id); if (e && e.textContent !== v) e.textContent = v; }
const pressed = (sel, v) => $$(sel + ' [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
function syncUi() {
  [['#lblBtn', 'labels'], ['#pathBtn', 'paths'], ['#areaBtn', 'areas'], ['#secBtn', 'sectors'], ['#msaBtn', 'msa'], ['#corrBtn', 'corr']].forEach(([i, k]) => { $(i).checked = !!S[k]; });
  arrSl.value = S.arr; setOut('#arrOut', d3(S.arr * DEG));
  // Spur des Reglers in den Farben der Sektoren: welcher Kurs gibt welchen Einflug
  const st = []; for (let a = 0; a <= 355; a += 5) st.push(SECC[holdEntry(a * DEG, HOLD.inb, S.turn === 'R')] + ' ' + (a / 355 * 100).toFixed(1) + '%');
  arrSl.style.setProperty('--trk', 'linear-gradient(90deg,' + st.join(',') + ')'); setOut('#arrHint', ENTRY[holdEntry(S.arr * DEG, HOLD.inb, S.turn === 'R')].name);
  wdSl.value = S.wdir; setOut('#wdOut', d3(S.wdir * DEG)); wkSl.value = S.wkt; setOut('#wkOut', S.wkt + ' kt');
  pressed('#turnSeg', S.turn); pressed('#lvlSeg', S.lvl);
  pressed('#depSeg', S.sc === 'star' ? 'star' : S.sc === 'dep' ? S.dep : ''); pressed('#climbSeg', S.sc === 'dep' ? S.climb : '');
  $('#climbBox').hidden = S.sc === 'star';
  setOut('#depIntro', S.sc === 'star'
    ? 'STAR LUNOR 1R: from the airway at FL150 over KOPIT (at or below FL100, 250 kt) to RDY at 7,000 ft and 220 kt.'
    : 'Take-off from runway 28 in Zurich. The SID TOLVA 1W turns left at 1,800 ft; the straight-out departure climbs over the Lägern ridge.');
  pressed('#appSeg', S.app); pressed('#visSeg', S.vis);
  pressed('#camSeg', S.view);
  tSl.max = RUN.T; tSl.value = S.t; setOut('#tOut', mmss(S.t));
  setOut('#spdBtn', S.speed + '×');
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', { hold: 'Hold at RDY', dep: RUN.kind === 'sid' ? 'SID TOLVA 1W' : 'Straight-out departure', star: 'STAR LUNOR 1R', app: (RUN.ils ? 'ILS' : 'LOC') + ' runway 14' }[S.sc]);
  if (LES) LES.refresh && LES.refresh();
  uiDirty = true; lastPanel = 0;
}

/* ---------- Hell und dunkel ---------- */
function applyTheme() {
  const d = isDark(); TH = THEME[d ? 'dark' : 'light'];
  skyU.uTop.value.set(TH.top); skyU.uHor.value.set(TH.hor); skyU.uBot.value.set(TH.bot); skyU.uSunC.value.set(TH.sunC); skyU.uGlow.value.set(TH.glow);
  U.uFogC.value.set(TH.fog); U.uFogD.value = TH.fogD; U.uDark.value = d ? 1 : 0; terrU.uSkyC.value.set(TH.skyC);
  for (const k in secMesh) secMesh[k].material.color.set(SECC[k]);
  dirty = true; uiDirty = true; lastPanel = 0; hudT = -1;
}
new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  PX.k = 2 * Math.tan(camera.fov / 2 * DEG) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; });
  dirty = true; uiDirty = true; hudT = -1; requestAnimationFrame(evMarks);
}
window.addEventListener('resize', resize);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
const vis = sel => { const e = $(sel); return e && !e.hidden; };
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 120 : 400)) return; lastPanel = now;
  const ev = sel => { const e = $(sel); if (e._run !== RUN) { e._run = RUN; evList(e); } };
  if (vis('[data-panel=hold]') && S.sc === 'hold') { drawPlan($('#hChart'), false); updFacts(); ev('#hEv'); }
  if (vis('[data-panel=dep]') && (S.sc === 'dep' || S.sc === 'star')) { drawRouteProf($('#dProf')); drawPlan($('#dChart'), false); updFacts(); ev('#dEv'); }
  if (vis('[data-panel=app]') && S.sc === 'app') { drawAppProf($('#aProf')); drawPlan($('#aChart'), false); updFacts(); ev('#aEv'); }
}
function tick(now) {
  requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now; // das erste Bild kann einen früheren Zeitstempel haben: nie rückwärts
  if (S.play) {
    S.t = Math.min(RUN.T, S.t + dt * S.speed);
    if (S.t >= RUN.T) { S.play = false; syncUi(); }
    updCur(); dirty = true;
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
    setOut('#hudCap', hudCaption()); setOut('#tOut', mmss(S.t));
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
Rahmen.init({
  onTab: n => {
    if (n === 'hold') switchSc('hold');
    else if (n === 'dep' && S.sc !== 'dep' && S.sc !== 'star') switchSc('dep');
    else if (n === 'app') switchSc('app');
    syncUi(); hudT = -1;
  },
  onLayout: resize,
});
resize(); applyTheme(); syncUi(); go('all', true);
setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
window.VERF = { S, go, boxOf, camPose, act, openLesson, recompute, setTime, syncUi, switchSc, camera, controls, get RUN() { return RUN; }, get cur() { return cur; }, get A321() { return A321; } };
