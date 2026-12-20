// Start: Teil wählen, Kameras, Beschriftungen, Anzeigen (oben rechts, Ansage, Menü), Bedienung, hell/dunkel, Grösse, Bildschleife.

/* ---------- Beschriftungen im Bild ---------- */
const isM = m => () => S.mode === m;
const lbZrh = label('Zürich', '1,416 ft', SETS.qfe.c, () => V(ZRH.x - 3, Y(ZRH.elev) + 0.2, 0.2), () => S.mode !== 'err', 6);
const lbMsl = label('Mean sea level', '0 ft · QNH reference', SETS.qnh.c, () => V(BAR.x + 7, 0, 0.2), isM('dat'), 4);
const lbStd = label('1013.25 hPa', '', SETS.std.c, () => V(BAR.x + 7, Y(-paOf(S.qnh)), 0.2), isM('dat'), 4);
lbStd.d.classList.add('below');
const BARF = { qfe: 0.7, qnh: 0.48, std: 0.26 };
const barLb = k => label(SETS[k].n, '', SETS[k].c, () => V(BAR.x + (BAR.off ? BAR.off[k] : 0), lerp(BAR.bot ? BAR.bot[k] : 0, OWN.position.y, BARF[k]), 0.2), () => S.mode === 'dat' && (S.set === k || S.labels), S.set === k ? 1 : 3);
const lbQfe = barLb('qfe'), lbQnh = barLb('qnh'), lbStdB = barLb('std');
const lbTA = label('Transition altitude', '7,000 ft · QNH below', '#1d6fe0', () => V(78, Y(TA), TZ1), isM('trans'), 3);
const lbTL = label('Transition level', '', '#7c3aed', () => V(78, Y(TR ? TR.tlAlt : 8000), TZ1), isM('trans'), 3);
const lbLay = label('Transition layer', '', '#d48806', () => V(20, Y(TR ? (TA + TR.tlAlt) / 2 : 7500), TZ1), isM('trans'), 4);
const lbSw = label('Set standard', '', '#d6246e', () => { const p = TR && TR.sw ? TR.sw : { x: 0, alt: 0 }; return V(p.x, Y(p.alt), 0); }, () => S.mode === 'trans' && TR && TR.sw, 2);
const lbTrue = label('True altitude', '', '#1d6fe0', () => V(OWN.position.x, OWN.position.y - 0.4, 0.2), isM('err'), 1);
lbTrue.d.classList.add('below');
const lbInd = label('Indicated', '', '#0e1b2c', () => V(ERX0 + 14, Y(S.lvl), 0.2), isM('err'), 3);
const lbQN = label('QNH Zürich', '', '#1d6fe0', () => V(4, Y(hGrid(4, 0)) + 0.3, 0.2), isM('err'), 5);
const lbQS = label('QNH south', '', '#1d6fe0', () => V(232, Y(hGrid(232, 0)) + 0.3, 0.2), isM('err'), 5);
const lbPeak = label('Highest terrain', '', '#d48806', () => { const x = ER ? ER.minAt : 120; return V(x, Y(terrTrack(x)) + 0.2, 0.2); }, () => S.mode === 'err' && ER && ER.hit == null, 4);
const lbHit = label('Into the mountain', '', '#e0364b', () => V(ER && ER.hit != null ? ER.hit : 0, ER && ER.hit != null ? Y(errAt(ER.hit).tru) + 1.2 : 0, 0.2), () => S.mode === 'err' && ER && ER.hit != null, 1);

/* ---------- Teil wählen ---------- */
const MODE_VIEWS = {
  dat: [['side', 'From the side', 'Side'], ['close', 'Close to Zürich', 'Close'], ['all', '3D view', '3D']],
  trans: [['side', 'From the side', 'Side'], ['all', '3D view', '3D'], ['follow', 'Follow the A321', 'Follow']],
  err: [['peak', 'Over the peaks', 'Peaks'], ['side', 'Whole flight', 'Whole'], ['all', '3D view', '3D']],
};
let uiDirty = true, lastPanel = 0;
function setMode(m, view) {
  const prev = S.mode; S.mode = m || S.mode;
  if (prev !== S.mode) S.t = 0;
  VS = S.mode === 'err' ? 2.5 : S.mode === 'trans' ? 2 : 1; TERR.scale.y = VS;
  const L = MODE_VIEWS[S.mode], v = view && L.some(x => x[0] === view) ? view : L[0][0];
  refresh(); buildViews(); go(v);
}
function visibility() {
  DAT.visible = S.mode === 'dat'; TRG.visible = S.mode === 'trans'; ERG.visible = S.mode === 'err';
  setCut(S.mode !== 'trans');
  const lg = $('#legend'); lg.hidden = false;
  lg.innerHTML = S.mode === 'dat' ? `<span><i style="--c:${SETS.qfe.c}"></i>Aerodrome · QFE</span><span><i style="--c:${SETS.qnh.c}"></i>Mean sea level · QNH</span><span><i class="ds" style="--c:${SETS.std.c}"></i>1013.25 hPa · standard</span>`
    : S.mode === 'trans' ? `<span><i style="--c:#1d6fe0"></i>Transition altitude · on QNH</span><span><i class="bx" style="--c:#f2a516"></i>Transition layer</span><span><i class="ds" style="--c:#7c3aed"></i>Transition level · on standard</span>`
      : `<span><i class="ds" style="--c:${TH.ink}"></i>Indicated (what the pilot sees)</span><span><i style="--c:#1d6fe0"></i>True altitude</span><span><i class="bx" style="--c:#7c3aed"></i>Pressure surface of the aircraft</span>`;
}
function refresh() {
  if (S.mode === 'trans') { recomputeTrans(); buildTrans(); }
  if (S.mode === 'err') { recomputeErr(); buildErr(); }
  if (S.mode === 'dat') buildDatums();
  if (!TR) recomputeTrans();
  if (!ER) recomputeErr();
  visibility(); changed();
}
function setTime(t) { S.t = clamp(t, 0, S.mode === 'dat' ? 0 : RUN); changed(); }
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }

/* ---------- Kameras ---------- */
function buildViews() {
  const L = MODE_VIEWS[S.mode], seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
const phone = () => matchMedia('(max-width:820px)').matches;
function followPose() {
  const c = sampleAt(S.t) || { x: 0, dx: 1, alt: 5000 }, p = V(c.x, Y(c.alt), 0), d = V(c.dx, 0, 0);
  const cam = p.clone().addScaledVector(d, -16).add(V(0, 4, 0)).add(V(0, 0, 9));
  return { t: p.clone().addScaledVector(d, 3), p: cam };
}
function camPose(id) {
  const f = Math.max(phone() ? 1.25 : 1, 1.25 / Math.max(0.5, camera.aspect)), far = (t, p) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(f)) });
  if (id === 'follow') return followPose();
  if (S.mode === 'dat') {
    const top = Y(Math.max(S.alt, 3000)), bot = Y(-paOf(S.qnh)) - 0.6, ty = (top + bot) / 2, span = top - bot;
    if (id === 'close') return far(V(6, ty, 0), V(8, ty + 1, Math.max(9, span * 1.5)));
    if (id === 'all') return far(V(8, ty, -4), V(-16, ty + span * 1.1 + 6, Math.max(20, span * 2)));
    return far(V(9, ty, 0), V(12, ty + 2, Math.max(15, span * 2.1)));
  }
  if (S.mode === 'trans') {
    if (id === 'all') return far(V(45, Y(7000), 0), V(-35, Y(7000) + 55, 115));
    return far(V(46, Y(7000), 0), V(46, Y(7000) + 34, 136));
  }
  if (id === 'all') return far(V(125, Y(9000), -6), V(20, Y(9000) + 110, 210));
  if (id === 'peak') { const x = ER && ER.minAt != null ? clamp(ER.hit != null ? ER.hit : ER.minAt, 60, 200) : 130; const px = phone() ? 6 : -4; return far(V(x + px, Y(13200), 0), V(x + px - 4, Y(14000), 50)); }
  return far(V(124, Y(9000), 0), V(124, Y(11000), 250));
}
let tw = null;
function go(id, instant) {
  S.view = id;
  const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
  changed();
}
const following = () => S.view === 'follow' && S.mode !== 'dat' && !tw;

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv');
function row(n, a, cls, mi) { return `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`; }
// was der Höhenmesser gerade zeigt: [Anzeige, Einstellung, Farbe, Art]
function shown() {
  const c = sampleAt(S.t); if (!c) return null;
  if (S.mode === 'dat') { const s = S.set === 'qfe' ? qfeOf(S.qnh, ZRH.elev) : S.set === 'qnh' ? S.qnh : P0; return { ind: indOf(c.pa, s), set: s, col: SETS[S.set].c, k: S.set, c }; }
  if (S.mode === 'trans') return { ind: c.ind, set: c.set, col: c.set === P0 ? SETS.std.c : SETS.qnh.c, k: c.set === P0 ? 'std' : 'qnh', c };
  return { ind: c.ind, set: c.set, col: S.eset === 'std' ? SETS.std.c : SETS.qnh.c, k: S.eset === 'std' ? 'std' : 'qnh', c };
}
const readS = (k, v) => k === 'std' ? flS(v / 100) + (phone() ? '' : ' · ' + ftS(v)) : ftS(v);
function hudHtml(h) {
  if (!h) return ''; const c = h.c;
  if (S.mode === 'dat') return row('Setting', (S.set === 'std' ? 'STD' : SETS[S.set].n) + ' ' + hpaS(h.set), 0, 1) + row('Reads', readS(S.set, h.ind)) + row('True altitude', ftS(S.alt), 0, 1) + row('Above Zürich', ftS(S.alt - ZRH.elev), 0, 1);
  if (S.mode === 'trans') return row('Setting', (h.k === 'std' ? 'STD ' : 'QNH ') + hpaS(h.set), 0, 1) + row('Reads', readS(h.k, h.ind)) + row('Altitude', ftS(c.alt), 0, 1) + row('Transition level', flS(TR.tl), 0, 1);
  const bad = c.clr < 1000;
  return row('Setting', (S.eset === 'std' ? 'STD ' : 'QNH ') + hpaS(h.set), 0, 1) + row('Reads', readS(h.k, h.ind)) + row('True altitude', ftS(c.tru), c.tru < S.lvl - 300 ? 'bad' : 'ok') + row('Local QNH', hpaS(c.q), 0, 1) + row('Above terrain', c.crash ? 'none' : ftS(c.clr), bad ? 'bad' : 'ok', 1);
}
const callEl = $('#call');
function updCall() {
  let k = null; const c = sampleAt(S.t);
  if (S.mode === 'trans' && c && TR) {
    const near = TR.sw && Math.abs(c.alt - TR.sw.alt) < 900;
    if (c.ground) k = { k: 'blue', s: 'Zürich', b: 'QNH ' + Math.round(TR.q) + ' · reads 1,416 ft' };
    else if (near) k = { k: 'amber', s: S.dir === 'climb' ? 'Passing 7,000 ft' : 'Passing ' + flS(TR.tl), b: S.dir === 'climb' ? 'Set standard 1013' : 'Set QNH ' + Math.round(TR.q) };
    else if (c.set === P0) k = { k: 'blue', s: 'Standard 1013', b: 'Flight level ' + flS(c.ind / 100).slice(2) };
    else k = { k: 'green', s: 'QNH ' + Math.round(TR.q), b: 'Altitude ' + ftS(c.ind) };
  } else if (S.mode === 'err' && c && ER) {
    if (c.crash) k = { k: 'red', s: 'Terrain', b: 'Into the mountain at ' + (S.eset === 'std' ? flS(S.lvl / 100) : ftS(S.lvl)) + ' indicated' };
    else if (c.clr < 1000) k = { k: 'red', s: 'Too low', b: ftS(c.clr) + ' above the terrain' };
    else if (c.tru < S.lvl - 300) k = { k: 'amber', s: 'Altimeter over-reads', b: ftS(S.lvl - c.tru) + ' lower than indicated' };
    else if (c.tru > S.lvl + 300) k = { k: 'green', s: 'Altimeter under-reads', b: ftS(c.tru - S.lvl) + ' higher than indicated' };
    else k = { k: 'blue', s: 'Indicated = true', b: 'QNH ' + Math.round(c.q) + ' · ' + devS(S.dev) };
  }
  const key = k ? k.k + k.s + k.b : '';
  if (callEl._k === key) return; callEl._k = key;
  callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : '';
}

/* ---------- Menü ---------- */
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }
const r2 = (a, b, bad) => `<tr><td>${a}</td><td${bad ? ' class="bad"' : ''}>${b}</td></tr>`;
function datTable() {
  const qfe = qfeOf(S.qnh, ZRH.elev), pa = S.alt + paOf(S.qnh);
  return r2('QFE Zürich', hpaS(qfe)) + r2('QNH', hpaS(S.qnh)) + r2('1013.25 hPa surface', ftS(-paOf(S.qnh)) + ' above sea level') + r2('Pressure altitude', ftS(pa) + ' · ' + flS(pa / 100)) + r2('1 hPa here', Math.round(ftPerHpa(S.qnh)) + ' ft');
}
function transTable() {
  const sw = TR.sw;
  return r2('Transition altitude', ftS(TA)) + r2('Transition level', flS(TR.tl) + ' = ' + ftS(TR.tlAlt)) + r2('Transition layer', ftS(TR.tlAlt - TA)) +
    r2(S.dir === 'climb' ? 'Set standard when passing' : 'Set QNH when passing', S.dir === 'climb' ? ftS(TA) + ' (altitude)' : flS(TR.tl)) + r2('FL80 at this QNH', ftS(altOfFL(80, S.tq)) + ' altitude');
}
function errTable() {
  const e = ER.pts[ER.pts.length - 1], lo = ER.hit != null ? errAt(ER.hit) : errAt(ER.minAt);
  return r2('Indicated', S.eset === 'std' ? flS(S.lvl / 100) : ftS(S.lvl)) + r2('True altitude in the south', ftS(e.tru), e.tru < S.lvl - 300) +
    r2('From the pressure', ftS(e.isa - S.lvl), e.isa < S.lvl - 50) + r2('From the temperature', ftS(e.tru - e.isa), e.tru < e.isa - 50) +
    r2(ER.hit != null ? 'Into the terrain' : 'Lowest clearance', ER.hit != null ? nmS(ER.hit) + ' from Zürich' : ftS(ER.minClr) + ' over ' + ftS(lo.terr), ER.hit != null || ER.minClr < 1000) +
    r2('Cold correction, ' + ftS(S.lvl), S.dev < 0 ? '+ ' + ftS(coldCorr(S.lvl, S.dev, ZRH.elev)) : 'none (not colder than ISA)');
}
$('#setSeg').innerHTML = Object.entries(SETS).map(([k, s]) => `<button type="button" data-k="${k}">${s.n}</button>`).join('');
$('#esetSeg').innerHTML = Object.entries(ESETS).map(([k, s]) => `<button type="button" data-k="${k}">${s.n}</button>`).join('');
$('#sitPick').innerHTML = Object.entries(SITS).map(([k, s], i, a) => `<button type="button" data-k="${k}"${i === a.length - 1 && a.length % 2 ? ' class="wide"' : ''}>${s.n}<small>${s.s}</small></button>`).join('');

/* ---------- Bedienung ---------- */
const sl = (id, k, m) => $(id).addEventListener('input', e => { S[k] = +e.target.value; if (m === 'err') S.sit = null; if (S.mode !== m) setMode(m); else refresh(); if (m !== 'dat') { setTime(m === 'err' ? S.t : 0); } syncUi(); });
sl('#altSl', 'alt', 'dat'); sl('#qnhSl', 'qnh', 'dat'); sl('#tqSl', 'tq', 'trans');
sl('#lvlSl', 'lvl', 'err'); sl('#qNSl', 'qN', 'err'); sl('#qSSl', 'qS', 'err'); sl('#devSl', 'dev', 'err');
$$('#setSeg [data-k]').forEach(b => b.addEventListener('click', () => act('set:' + b.dataset.k)));
$$('#esetSeg [data-k]').forEach(b => b.addEventListener('click', () => act('eset:' + b.dataset.k)));
$$('#dirSeg [data-d]').forEach(b => b.addEventListener('click', () => act('dir:' + b.dataset.d)));
$$('#sitPick [data-k]').forEach(b => b.addEventListener('click', () => act('sit:' + b.dataset.k)));
$$('#altPick [data-a]').forEach(b => b.addEventListener('click', () => act('alt:' + b.dataset.a)));
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.mode === 'dat') return; if (!S.play && S.t >= RUN - 0.05) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
const tSl = $('#tSl');
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  $$('#setSeg [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === S.set));
  $$('#esetSeg [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === S.eset));
  $$('#dirSeg [data-d]').forEach(b => b.setAttribute('aria-pressed', b.dataset.d === S.dir));
  $$('#sitPick [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === S.sit));
  $$('#altPick [data-a]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.a === S.alt));
  $('#altSl').value = S.alt; setOut('#altOut', S.alt <= ZRH.elev ? 'on the runway' : ftS(S.alt));
  $('#qnhSl').value = S.qnh; setOut('#qnhOut', hpaS(S.qnh)); $('#tqSl').value = S.tq; setOut('#tqOut', hpaS(S.tq));
  $('#lvlSl').value = S.lvl; setOut('#lvlOut', S.eset === 'std' ? flS(S.lvl / 100) : ftS(S.lvl));
  $('#qNSl').value = S.qN; setOut('#qNOut', hpaS(S.qN)); $('#qSSl').value = S.qS; setOut('#qSOut', hpaS(S.qS));
  $('#devSl').value = S.dev; setOut('#devOut', devS(S.dev));
  setOut('#esetCap', ESETS[S.eset].s + '.');
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  const tm = S.mode !== 'dat'; $('#timebar').hidden = !tm; tSl.max = RUN || 1; tSl.value = S.t;
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', S.mode === 'dat' ? 'Altimeter' : S.mode === 'trans' ? (S.dir === 'climb' ? 'Climb out of Zürich' : 'Descent into Zürich') : 'Over the Alps');
  if (LES) LES.refresh();
  visibility(); uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['QFE', 'reads 0 on the aerodrome'], ['QNH', 'reads the elevation on the ground'], ['1013.25 hPa', 'pressure altitude, flight levels'], ['1 hPa near the ground', '≈ 27 ft'],
    ['Transition altitude Zürich', '7,000 ft'], ['Climbing', 'standard at the transition altitude'], ['Descending', 'QNH at the transition level'], ['High to low, hot to cold', 'look out below'], ['Temperature error', '4 % per 10 °C']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; });
  dirty = true; uiDirty = true;
}
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); refresh(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); refresh(); });

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 250 : 600)) return; lastPanel = now;
  const vis = n => !$(`[data-panel=${n}]`).hidden;
  if (vis('dat')) { drawTrio($('#trioCv')); setOut('#datTbl', datTable()); }
  if (vis('trans') && TR) { drawLayers($('#layCv')); setOut('#transTbl', transTable()); }
  if (vis('err') && ER) { drawProfile($('#profCv')); setOut('#errTbl', errTable()); }
}
function tick(now) {
  requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play && S.mode !== 'dat') { S.t = Math.min(RUN, S.t + dt); if (S.t >= RUN) { S.play = false; syncUi(); } uiDirty = true; }
  placeOwn(dt); scaleOwn(); if (S.mode === 'dat') buildBars(); dirty = true;
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e);
    if (u >= 1) tw = null; camera.lookAt(controls.target);
  } else {
    if (following()) { const d = OWN.position.clone().sub(controls.target).add(V((OWN.rotation.y ? -1 : 1) * 3, 0, 0)); controls.target.add(d); camera.position.add(d); }
    controls.update();
  }
  if (now - lastUi > 200 || uiDirty) {
    lastUi = now; uiDirty = false;
    const h = shown(), hh = hudHtml(h); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } hudTab.hidden = !hh;
    if (h) { const k = [Math.round(h.ind / 10), Math.round(h.set * 4), h.col, isDark()].join('/'); if (hudCv._k !== k) { hudCv._k = k; const g = hudCv.getContext('2d'); g.clearRect(0, 0, hudCv.width, hudCv.height); drawAltimeter(g, hudCv.width / 2, hudCv.height / 2, hudCv.width / 2 - 4, h.ind, h.set, { c: h.col }); } }
    setOut('#hudCap', S.mode === 'dat' ? 'QFE · QNH · standard: same aircraft, three readings' : S.mode === 'trans' ? 'Climbing: standard at 7,000 ft. Descending: QNH at the transition level' : 'From high to low, from hot to cold: look out below');
    if (S.mode !== 'dat') { const c = sampleAt(S.t); setOut('#tOut', c ? nmS(Math.abs(c.x)) : ''); }
    if (document.activeElement !== tSl) tSl.value = S.t;
    const pa0 = paOf(S.qnh), qfe = qfeOf(S.qnh, ZRH.elev), pa = S.alt + pa0;
    setLabel(lbStd, '1013.25 hPa', ftS(-pa0) + ' · standard reference');
    setLabel(lbQfe, 'QFE ' + Math.round(qfe), ftS(S.alt - ZRH.elev) + ' height'); setLabel(lbQnh, 'QNH ' + Math.round(S.qnh), ftS(S.alt) + ' altitude'); setLabel(lbStdB, 'Standard 1013', flS(pa / 100) + ' · ' + ftS(pa));
    lbZrh.d.style.visibility = lbZrh.d.style.visibility;
    if (TR) { setLabel(lbTL, 'Transition level', flS(TR.tl) + ' · ' + ftS(TR.tlAlt) + ' on QNH ' + Math.round(TR.q)); setLabel(lbLay, 'Transition layer', ftS(TR.tlAlt - TA)); setLabel(lbSw, S.dir === 'climb' ? 'Set standard' : 'Set QNH', S.dir === 'climb' ? 'passing 7,000 ft' : 'passing ' + flS(TR.tl)); }
    if (ER) {
      const c = sampleAt(S.t);
      if (c) setLabel(lbTrue, 'True altitude', ftS(c.tru));
      setLabel(lbInd, 'Indicated', S.eset === 'std' ? flS(S.lvl / 100) + ' · 1013.25' : ftS(S.lvl) + ' · QNH ' + (S.eset === 'qzh' ? Math.round(S.qN) + ' Zürich' : 'local'));
      setLabel(lbQN, 'QNH ' + Math.round(S.qN), 'Zürich'); setLabel(lbQS, 'QNH ' + Math.round(S.qS), 'south of the Alps');
      if (ER.minAt != null) setLabel(lbPeak, 'Highest terrain', ftS(terrTrack(ER.minAt)) + ' · clearance ' + ftS(ER.minClr));
      if (ER.hit != null) setLabel(lbHit, 'Into the mountain', nmS(ER.hit) + ' from Zürich');
    }
    if (LES && LES.current >= 0) lesAfter();
  }
  drawPanels(now);
  if (dirty) { renderer.render(scene, camera); updLabels(); dirty = false; }
  updCall();
  const hint = $('#hint'); if (callEl.classList.contains('on')) hint.classList.add('gone');
}

/* ---------- Los ---------- */
const TAB_MODE = { dat: 'dat', trans: 'trans', err: 'err' };
buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => { const m = TAB_MODE[n]; if (m && m !== S.mode) { setMode(m); if (m !== 'dat') S.play = true; } syncUi(); changed(); }, onLayout: resize });
setMode('dat', 'side'); go('side', true); syncUi(); resize();
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
