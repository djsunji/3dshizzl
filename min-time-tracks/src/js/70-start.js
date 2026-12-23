// Start: Beschriftungen, Kameras, Anzeigen, Bedienung, Grösse, Bildschleife.

/* ---------- Beschriftungen ---------- */
const TPOS = { gc: 0.36, mtt: 0.56, ret: 0.44, alt: 0.6, one: 0.7, old: 0.68, own: 0.52, A: 0.5, B: 0.42, C: 0.58 };
const trkPos = t => { const n = t.b.length - 1, i = Math.round(TPOS[t.k] * n), a = i / n * t.f.L; return up3(t.f.at(a, t.b[i]), (t.k === 'ret' ? HT : hAt(a, t.b[i])) + 0.6); };
const LT = ['A', 'B', 'C', 'own', 'mtt', 'gc', 'ret', 'alt', 'one', 'old'].map((k, i) => { const o = label('', '', COL[k] === '#ffffff' ? '#8796ab' : COL[k], () => trkPos(trk(k)), () => !!trk(k) && S.view !== 'near' && !(S.fronts && S.view === 'dep'), 1 + i * 0.1); o.k = k; return o; });
const lbP = [0, 1].map(i => label('', '', '#0b2350', () => PIN[i].position, () => S.view !== 'near', 3));
label('Closed area', '', '#e0364b', () => up3(MT.solve(O()).o.zone.c, 2), () => S.zone, 0.5);
const lbF = label('', '', '#59a9ff', () => up3(FR.at(frontA(), 0), 1.4), () => S.mode === 'trk' && S.fronts && S.view !== 'near' && S.t > 0.2 && S.t < MT.solve(O()).mtt.h - 0.15, 2.5);
let _fa = [-1, 0]; const frontA = () => { const k = trackKey() + S.t.toFixed(2); if (_fa[0] !== k) { let d = 0; const G = MT.solve(O()).G; while (d < FR.L && MT.gAt(G, d, 0) < S.t) d += 0.004; _fa = [k, d]; } return _fa[1]; };
const lbT = [['TAS', 'tas', '#59a9ff'], ['Wind', 'w', '#ffa53b'], ['Ground speed', 'gs', '#2bea8f']].map(([n, k, c]) => { const o = label(n, '', c, () => TP[k], () => triOn() && !!TP, 0.5); o.k = k; return o; });
const windN = (k, p, q) => { const w = MT.windLL(O(), p, q); return [Math.hypot(w[0], w[1]), (Math.atan2(-w[0], -w[1]) / DEG + 360) % 360]; };
function updTexts() {
  for (const o of LT) { const t = trk(o.k); if (t) setLabel(o, t.n || TN[t.k], S.quiz && !QZ.answered ? '' : hm(t.F.h)); } setLabel(lbP[0], portA()[0], ''); setLabel(lbP[1], portB()[0], ''); setLabel(lbF, S.t < 1.01 && S.t > 0.99 ? '1 hour' : hm(S.t), '');
  const q = triOn() && acOf(lead().k); if (q) { const w = windN(0, q.n.lon, q.n.lat); setLabel(lbT[0], 'TAS', S.tas + ' kt'); setLabel(lbT[1], 'Wind', `${d3(Math.round(w[1] / 10) * 10)}° / ${Math.round(w[0])} kt`); setLabel(lbT[2], 'Ground speed', Math.round(q.n.gs) + ' kt'); }
}

/* ---------- Ansichten ---------- */
const MV = {
  trk: [['all', 'Whole route', 'Route'], ['top', 'From above', 'Above'], ['dep', 'Departure', 'Dep.'], ['near', 'Beside the aircraft', 'Near']],
  val: [['all', 'Over the valley', 'Valley'], ['floor', 'Through the valley', 'Through'], ['top', 'From above', 'Above']],
  fly: [['all', 'Whole route', 'Route'], ['top', 'From above', 'Above'], ['near', 'Beside the aircraft', 'Near']],
};
function buildViews() { const seg = $('#camSeg'); if (seg._k !== S.mode) { seg._k = S.mode; seg.innerHTML = MV[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); refresh(); syncUi(); })); } }
const tanV = () => Math.tan(camera.fov * DEG / 2), freeW = () => { const w = stage.clientWidth; return w > 760 ? (w - 190) / w : 1; };
// Blick auf die Strecke: halbe Breite w und halbe Höhe h (Einheiten) müssen ins Bild passen, tilt: Grad von oben nach Süden gekippt
function look(p, w, h, tilt, az) { const a = Math.max(0.4, camera.aspect), d = Math.max(w / (tanV() * a * freeW()), h / tanV()) * 1.06, u = p.clone().normalize(), N = V(0, 0, -1), n = N.addScaledVector(u, -N.dot(u)).normalize(), e = n.clone().cross(u), q = (az || 0) * DEG, s = n.clone().multiplyScalar(-Math.cos(q)).addScaledVector(e, Math.sin(q)), k = tilt * DEG; return { t: p.clone().multiplyScalar(0.985), p: p.clone().addScaledVector(u, d * Math.cos(k)).addScaledVector(s, d * Math.sin(k)) }; }
function extent() { const half = Math.sin(Math.min(FR.L / 2, 1.35)) * RE, L = TR.length ? TR : []; let b0 = 0, b1 = 0; for (const t of L) for (const b of t.b) { const c = t.k === 'ret' ? -b : b; b0 = Math.min(b0, c); b1 = Math.max(b1, c); } return { half, b0, b1 }; }
function nearPose() { const q = acOf(lead() ? lead().k : '') || AC[0], g = q.g, p = g.position.clone(), u = p.clone().normalize(), f = V(1, 0, 0).applyQuaternion(g.quaternion), r = f.clone().cross(u), k = Math.max(1, 1.15 / camera.aspect); if (S.tri) return { t: p.clone().addScaledVector(f, 4.9), p: p.clone().addScaledVector(f, 1 * k).addScaledVector(u, 14 * k).addScaledVector(r, 14 * k) }; return { t: p.clone().addScaledVector(f, 3.6).addScaledVector(u, -0.4), p: p.clone().addScaledVector(f, -6 * k).addScaledVector(u, 9.5 * k).addScaledVector(r, 11 * k) }; }
function camPose(id) {
  if (id === 'near') return nearPose(); const x = extent(), mid = (x.b0 + x.b1) / 2, c = up3(FR.at(FR.L / 2, mid), 0), hh = Math.max(x.half * 0.34, (x.b1 - x.b0) / 2 * RE + 9);
  if (id === 'dep') { const p = up3(FR.at(Math.min(0.09, FR.L * 0.1), 0), 0); return look(p, 21, 17, 24); }
  if (id === 'floor') { const r = MT.solve(O()), i = Math.round(MT.NS * 0.3), a = i / MT.NS * FR.L, p = up3(FR.at(a, r.b[i]), 2), q = up3(FR.at(0.02, r.b[0]), 0), u = q.clone().normalize(), bk = q.clone().sub(p); bk.addScaledVector(u, -bk.dot(u)).normalize(); const k = Math.max(1, 1.1 / camera.aspect); return { t: p, p: q.clone().addScaledVector(bk, 15 * k).addScaledVector(u, 17 * k) }; }
  if (id === 'top') return look(c, x.half + 4, hh + 5, 2);
  return S.mode === 'val' ? look(c, x.half + 3, hh + 2, 42) : look(c, x.half + 4, hh + 1, 27);
}
let tw = null;
function go(id, instant) {
  if (!MV[S.mode].some(v => v[0] === id)) id = MV[S.mode][0][0]; S.view = id; updAll(); placeAc(); const c = camPose(id); if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); setUp(1); controls.update(); tw = null; } else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1300 };
  legend(); changed(); if (LES) LES.refresh();
}
const chase = () => S.view === 'near', me = () => (acOf(lead() ? lead().k : '') || AC[0]).g;
function setUp(k) { const want = chase() && me().position.lengthSq() > 1 ? me().position.clone().normalize() : V(0, 1, 0); if (S.view === 'top') want.set(0, 1, -0.02); camera.up.lerp(want, k).normalize(); }
function shift() { const w = stage.clientWidth, h = stage.clientHeight; if (w > 760) camera.setViewOffset(w, h, S.view === 'near' ? 0 : 85, S.view === 'near' ? -h * 0.1 : 0, w, h); else camera.setViewOffset(w, h, 0, -h * 0.05, w, h); }

/* ---------- Alles neu ---------- */
let uiDirty = true, lastPanel = 0, frKey = '';
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
function updAll() { const k = S.rt + S.dir; if (k !== frKey) { frKey = k; const r0 = QE.clone(); setFrame(); earth.quaternion.copy(QE); if (Math.abs(r0.dot(QE)) < 0.99999) { fKey = ''; sfKey = ''; trKey = ''; } } updWind(); updTracks(); S.t = clamp(S.t, 0, longest()); updSurf(); sfU.uT.value = S.t; }
let rtShown = 'atl';
function refresh() { updAll(); placeAc(); placeTri(); placeHan(); legend(); updTexts(); changed(); if (S.rt !== rtShown) { rtShown = S.rt; go(S.view, true); } }
const MODE0 = { trk: {}, val: {}, fly: {} };
function setMode(m, view) { if (S.mode !== m) { const k = { day: S.day, rt: S.rt, dir: S.dir, fl: S.fl }; Object.assign(S, DEF, k, MODE0[m], { mode: m }); S.play = false; if (m === 'fly') { S.H = [0, 0, 0, 0]; S.rev = false; } } refresh(); buildViews(); go(view || MV[m][0][0]); }
function legend() {
  const el = $('#legend'); let h = ''; if (S.mode === 'val') h = '<span>Extra time against the best</span><span class="rg">0 <i class="rb" style="--g:linear-gradient(90deg,#1acc80,#9edb5c 12%,#facc4d 28%,#f57838 50%,#bd335c 75%,#4d246b)"></i> 60 min</span>'; else { if (S.wind) h += `<span>Wind at FL${S.fl}</span><span class="rg">50 <i class="rb" style="--g:linear-gradient(90deg,#d5ecff,#ffe48f 16%,#ffa53b 40%,#ff5a3c 68%,#e2289a)"></i> 175 kt</span>`; if (S.fronts) h += '<span><i style="--c:#7cc4ee"></i>Time front every hour</span>'; }
  if (el._h !== h) { el._h = h; el.innerHTML = h; } el.hidden = !h;
}

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls, m) => `<tr${m ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`, dot = k => `<i class="dt" style="--c:${cCol(k)}"></i>`, ORDER = ['gc', 'mtt', 'own', 'ret', 'alt', 'one', 'old', 'A', 'B', 'C'];
function hud() {
  let t = '', h = '', c = ''; if (open() && TR.length) {
    if (S.view === 'near' && acOf(lead().k)) { const L = lead(), n = acOf(L.k).n, w = windN(0, n.lon, n.lat); t = L.n; h = row('Time', hm(n.h)) + row('Wind', `${d3(Math.round(w[1] / 10) * 10)}° / ${Math.round(w[0])} kt`) + row('TAS', S.tas + ' kt', 0, 1) + row('Ground speed', Math.round(n.gs) + ' kt') + row('Track', d3(n.trk) + '° T', 0, 1) + row('Heading', d3(n.trk + n.wca) + '° T', 0, 1); }
    else { t = DAYN(S.day) + `, FL${S.fl}`; for (const k of ORDER) { const q = trk(k); if (q) h += row(dot(k) + (q.n || TN[k]), hm(q.F.h)); } const a = trk('gc'), b = trk('mtt'); if (a && b && S.mode !== 'fly') { const m = mins(a.F.h) - mins(b.F.h); h += row(m >= 0 ? 'Saved' : 'Lost', Math.abs(m) + ' min', m < 0 ? 'bad' : 'ok') + row('Extra distance', fmt(Math.max(0, b.F.nm - a.F.nm)) + ' NM', 0, 1); if (S.zone && a.F.P.some(p => MT.ang(p.p, MT.solve(O()).o.zone.c) < MT.solve(O()).o.zone.r)) c = 'The great circle passes the closed area.'; } }
  }
  setOut('#hudT', t); setOut('#hudTab', h); setOut('#hudCap', c); $('#hud').classList.toggle('empty', !h);
}

/* ---------- Menü ---------- */
let panKey = '';
function drawPanels(now_) {
  if (now_ - lastPanel < 250) return; lastPanel = now_; const vis = n => !$(`[data-panel=${n}]`).hidden, key = [trackKey(), S.t.toFixed(1), isDark(), vis('trk'), vis('val'), vis('fly'), open()].join(); if (key === panKey) return; panKey = key;
  if (vis('trk') && S.mode === 'trk') { drawWind($('#wCv')); setOut('#tTab', '<tr><td></td><td>Ground</td><td>Air</td><td>Mean GS</td><td>Time</td></tr>' + ORDER.map(trk).filter(Boolean).map(q => `<tr><td>${dot(q.k)}${q.n || TN[q.k]}</td><td>${fmt(q.F.nm)}</td><td>${fmt(q.F.air)}</td><td>${Math.round(q.F.gs)}</td><td>${hs(q.F.h)}</td></tr>`).join('')); }
  if (vis('val') && S.mode === 'val') { drawCut($('#cCv')); const r = MT.solve(O()), a = r.alt; setOut('#vBox', a ? `<b>Two valleys</b>The second one lies ${offS(a.b)} of the great circle and costs ${mins(a.fl.h) > mins(r.mtt.h) ? mins(a.fl.h) - mins(r.mtt.h) + ' min more' : 'practically the same time'}.` : '<b>One valley</b>Every way far from the fastest track costs clearly more time.'); $('#vBox').style.setProperty('--c', a ? '#e8890c' : '#16a34a'); }
  if (vis('fly') && S.mode === 'fly') {
    drawWind($('#oCv')); const own = trk('own'), r = MT.solve(O()), d = mins(own.F.h) - mins(r.gc.h), e = mins(own.F.h) - mins(r.mtt.h), used = S.H.some(x => x), B = $('#oBox'); let c = '#8796ab', s = '<b>Drag the pink handles</b>Move them into the tailwind or out of the headwind.';
    if (used) { c = d < 0 ? '#16a34a' : d > 0 ? '#e0364b' : '#8796ab'; s = `<b>${hm(own.F.h)}</b>${d < 0 ? `${-d} min faster than the great circle.` : d > 0 ? `${d} min slower than the great circle.` : 'As fast as the great circle.'}`; }
    if (S.rev) { c = e <= 2 ? '#16a34a' : e <= 8 ? '#e8890c' : '#e0364b'; s = `<b>${e <= 0 ? 'Equal to the best' : e + ' min behind the best'}</b>The best track needs ${hm(r.mtt.h)}, yours ${hm(own.F.h)}. ${e <= 2 ? 'Excellent.' : e <= 8 ? 'Good. Compare the two lines.' : 'Look where the green line finds better wind.'}`; } setOut('#oBox', s); B.style.setProperty('--c', c); setOut('#revBtn', S.rev ? 'Hide the best track' : 'Show the best track');
  }
}

/* ---------- Bedienung ---------- */
const TAB_MODE = { trk: 'trk', val: 'val', fly: 'fly' }, need = m => { if (S.mode !== m) setMode(m); }, done = () => { refresh(); syncUi(); };
const tabNow = () => $('.ar-tab[aria-selected=true]').dataset.tab, needTab = () => { const m = TAB_MODE[tabNow()]; if (m) need(m); };
const dayH = Object.entries(WINDDATA).map(([k, [m]]) => `<button type="button" data-k="${k}">${m.n}<small>${m.s}</small></button>`).join(''), rtH = Object.entries(MT.ROUTES).map(([k, [a, b]]) => `<button type="button" data-k="${k}">${MT.PORTS[a][0]}<small>and ${MT.PORTS[b][0]}</small></button>`).join('');
$$('.dayP').forEach(e => { e.innerHTML = dayH; }); $$('.rtP').forEach(e => { e.innerHTML = rtH; });
const resetOwn = () => { S.H = [0, 0, 0, 0]; S.rev = false; };
document.querySelector('.ar-side').addEventListener('click', e => { const b = e.target.closest('.dayP [data-k],.rtP [data-k],.dirP [data-k],.flP [data-k]'); if (!b) return; const k = b.dataset.k, p = b.parentNode.classList; needTab(); if (p.contains('dayP')) { S.day = k; S.old = ''; resetOwn(); } else if (p.contains('rtP')) { S.rt = k; S.t = 0; resetOwn(); } else if (p.contains('dirP')) { S.dir = +k; S.t = 0; resetOwn(); } else S.fl = +k; done(); });
for (const [id, k, f] of [['#tasSl', 'tas', 1], ['#wkSl', 'wk', 0.01]]) $(id).addEventListener('input', e => { need('trk'); S[k] = +e.target.value * f; done(); });
const SWS = [['#gcB', 'gc'], ['#mttB', 'mtt'], ['#retB', 'ret'], ['#oneB', 'one'], ['#altB', 'alt'], ['#zoB', 'zone'], ['#wiB', 'wind'], ['#frB', 'fronts'], ['#triB', 'tri']]; for (const [id, k] of SWS) $(id).addEventListener('change', e => { need('trk'); S[k] = e.target.checked; if (k === 'fronts' && S.fronts && S.t < 0.3) S.play = true; if (k === 'tri' && S.tri) { if (S.t < 0.2) S.t = 1.5; go('near'); } done(); });
$('#revBtn').addEventListener('click', () => { need('fly'); S.rev = !S.rev; done(); }); $('#clrBtn').addEventListener('click', () => { need('fly'); resetOwn(); done(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!open()) return; if (!S.play && S.t >= longest() - 0.01) S.t = 0; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.t = 0; S.play = true; done(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; S.t = +tSl.value; done(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
// Griffe ziehen: der nächste Griff im Umkreis des Fingers, die Kamera steht solange still
let drag = -1; const RC = new T.Raycaster(), scr = p => { const q = p.clone().project(camera), r = cv.getBoundingClientRect(); return [r.left + (q.x + 1) / 2 * r.width, r.top + (1 - q.y) / 2 * r.height]; };
cv.addEventListener('pointerdown', e => { $('#hint').classList.add('gone'); if (!hanOn() || S.view === 'near') return; let m = phone() ? 34 : 26; HAN.forEach((s, i) => { if (!s.visible) return; const [x, y] = scr(s.position), d = Math.hypot(x - e.clientX, y - e.clientY); if (d < m) { m = d; drag = i; } }); if (drag >= 0) { controls.enabled = false; cv.setPointerCapture(e.pointerId); S.play = false; if (tw) { tw = null; } } }, true);
cv.addEventListener('pointermove', e => { if (drag < 0) return; const r = cv.getBoundingClientRect(); RC.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera); const h = RC.ray.intersectSphere(new T.Sphere(V(0, 0, 0), RE + HT), V(0, 0, 0)); if (!h) return; S.H[drag] = clamp(FR.of(inv(h))[1], -0.42, 0.42); refresh(); });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { if (drag >= 0) { drag = -1; controls.enabled = true; done(); } });
function syncUi() {
  const pr = (q, v) => $$(q + ' [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(v))); pr('.dayP', S.day); pr('.rtP', S.rt); pr('.dirP', S.dir); pr('.flP', S.fl); $$('.dirP [data-k]').forEach(b => { b.textContent = 'To ' + portB(S.rt, +b.dataset.k)[0]; });
  for (const [id, k] of SWS) $(id).checked = S[k]; $('#tasSl').value = S.tas; $('#wkSl').value = S.wk * 100; setOut('#tasO', S.tas + ' kt'); setOut('#wkO', Math.round(S.wk * 100) + ' %');
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view)); tSl.min = 0; tSl.max = longest().toFixed(2); tSl.step = 0.01; tSl.value = S.t; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#timebar').hidden = !open() || !TR.length && !S.fronts; if (LES) LES.refresh(); changed();
}
function buildInfo() { $('#specs').innerHTML = [['New York to London, great circle', '2,989 NM'], ['Record of a subsonic airliner', '4 h 56 min'], ['Wind that night, up to', '194 kt'], ['Tested on each route', '48 directions per point'], ['Two minutes extra', '≈ 60 NM beside the track'], ['Levels', 'FL300, FL340, FL390']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse ---------- */
let booted = false;
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; shift(); camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); if (Math.abs(a0 - camera.aspect) > 0.08 && booted) go(S.view, true); changed(); }
window.addEventListener('resize', resize);
const reTheme = () => { applyTheme(); panKey = ''; if (booted) done(); };
new MutationObserver(reTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', reTheme);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0, chP = null;   // chP: Lage des verfolgten Flugzeugs im letzten Bild
const RUN = 26;   // Sekunden für die ganze Strecke
function frame(now_, dt) {
  if (S.play && open()) { const e = longest(); S.t = Math.min(e, S.t + dt * e / RUN); if (S.t >= e) { S.play = false; syncUi(); } uiDirty = true; }
  const anim = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1; FLOW.material.uniforms.uT.value += dt * anim; sfU.uT.value = S.t; if (B787 && B787.spin) B787.spin(FLOW.material.uniforms.uT.value * 9);
  shift(); placeAc(); const g = chase() ? me() : null, p0 = g && chP;
  if (tw) { if (chase()) { const c = nearPose(); tw.p1 = c.p; tw.t1 = c.t; } const u = clamp((now_ - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; controls.target.lerpVectors(tw.t0, tw.t1, e); camera.position.lerpVectors(tw.p0, tw.p1, e); const rr = lerp(tw.p0.length(), tw.p1.length(), e); if (camera.position.length() < rr) camera.position.setLength(rr); setUp(u >= 1 ? 1 : 0.12); if (u >= 1) tw = null; camera.lookAt(controls.target); }
  else { if (g && p0) { const d = g.position.distanceTo(p0); if (d > 0 && d < 3) { const q = new T.Quaternion().setFromUnitVectors(p0.clone().normalize(), g.position.clone().normalize()); camera.position.applyQuaternion(q); controls.target.applyQuaternion(q); } else if (d >= 3) { const c = nearPose(); camera.position.copy(c.p); controls.target.copy(c.t); } setUp(1); } controls.update(); if (camera.position.length() < RE + 4) camera.position.setLength(RE + 4); }
  chP = g && g.position.clone();
  placeTri(); placeHan(); PIN.forEach(q => q.scale.setScalar(Math.max(0.15, camera.position.distanceTo(q.position) * PX.k * 6)));
  if (now_ - lastUi > 200 || uiDirty) { lastUi = now_; uiDirty = false; updTexts(); hud(); setOut('#tOut', hs(S.t) + ' h'); if (document.activeElement !== tSl || S.play) tSl.value = S.t; call(); if (LES && LES.current >= 0 && !S.play) LES.refresh(); }
  drawPanels(now_); renderer.render(scene, camera); updLabels(); dirty = false;
}
function tick(now_) { requestAnimationFrame(tick); const dt = clamp((now_ - last) / 1000, 0, 0.1); last = now_; if (window.MTT_STOP) return; frame(now_, dt); }
const callEl = $('#call');
function call() {
  let k = null; if (open() && TR.length) { const L = lead(), r = MT.solve(O()); if (S.mode === 'fly') { const d = mins(trk('own').F.h) - mins(r.gc.h); k = { c: d < 0 ? 'green' : d > 0 ? 'red' : 'blue', s: 'Your track', b: `${hm(trk('own').F.h)}${d ? `, ${d < 0 ? '−' : '+'}${Math.abs(d)} min` : ''}` }; } else k = { c: 'blue', s: S.mode === 'val' ? 'Valley of time' : DAYN(S.day), b: `${portA()[0]} to ${portB()[0]}` }; void L; }
  const key = k ? k.c + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.c : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : '';
}
// für Prüfungen: Kamera sofort ans Ziel
function settle() { if (tw) { const c = camPose(S.view); camera.position.copy(c.p); controls.target.copy(c.t); setUp(1); tw = null; } controls.update(); uiDirty = true; lastPanel = 0; panKey = ''; }

/* ---------- Los ---------- */
buildEnv(); applyTheme();
unpackAll(() => {
  buildLessons(); buildInfo();
  Rahmen.init({ onTab: n => { if (booted) { if (n !== 'practice' && S.quiz) { quizOff(); refresh(); } if (n === 'practice') newQuestion(); else if (TAB_MODE[n] && TAB_MODE[n] !== S.mode) setMode(TAB_MODE[n]); } syncUi(); }, onLayout: resize });
  resize(); refresh(); buildViews(); go('all', true); syncUi(); showScore(); booted = true; loaded();
  setTimeout(() => $('#hint').classList.add('gone'), 7000); requestAnimationFrame(t => { last = t; tick(t); });
});
