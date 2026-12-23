// Start: Ort wählen, Zeit, Kameras, Beschriftungen, Anzeigen, Reiter mit Knöpfen und Übungen, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; lastPanel = 0; }
const setHtml = (el, h) => { el = typeof el === 'string' ? $(el) : el; if (el && el._h !== h) { el._h = h; el.innerHTML = h; } }, setOut = (id, v) => { const e = $(id); if (e && e.textContent !== v) e.textContent = v; };
const note = (t, x, c) => `<div class="stg" style="--c:${c}"><b>${t}</b><span>${x}</span></div>`;
function setMode(m, t, view, play) {
  S.mode = m; S.t = clamp(t || 0, 0, TMAX()); S.play = !!play && TMAX() > 0; S.view = ''; seeBridge(m === 'flow' || m === 'sheet' || m === 'lmc' || m === 'case');
  runAll(S.t, null); buildViews(); const L = views().map(v => v[0]); go(L.includes(view) ? view : L[0]); changed(); syncUi();
}

/* ---------- Kameras ---------- */
const VPARK = [['all', 'Aircraft and sheet', 'All'], ['board', 'Read the sheet', 'Sheet'], ['cabin', 'Cabin', 'Cabin'], ['holds', 'Holds', 'Holds']];
const VIEWS = {
  sheet: [...VPARK, ['tail', 'Stabiliser', 'Tail']], flow: [...VPARK, ['ramp', 'From the ramp', 'Ramp'], ['cap', 'Cockpit', 'Cockpit']], lmc: [...VPARK, ['tail', 'Stabiliser', 'Tail']], case: VPARK,
  run: [['side', 'From the side', 'Side'], ['tail', 'At the tail', 'Tail'], ['front', 'From the front', 'Front']],
};
const views = () => isRun() ? VIEWS.run : VIEWS[S.mode];
function buildViews() { const seg = $('#camSeg'), L = views(), k = L.map(v => v[0]).join(); if (seg._k === k) return; seg._k = k; seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v))); }
const phone = () => matchMedia('(max-width:820px)').matches;
// Bezugspunkt, dem die Kamera folgt: beim Startlauf das Hauptfahrwerk
const anchor = () => { if (!isRun()) return V(0, 0, 0); const p = LS.runAt(RUNO(), S.t); return V(RWX, p.h * 0.75, RWZ + p.x); };
const TAN = Math.tan(18 * DEG);
function camPose(id) {
  const asp = Math.max(0.5, stage.clientWidth / Math.max(1, stage.clientHeight)), ph = phone();
  // Bild so weit weg, dass w × h Meter um t hineinpassen; d: Blickrichtung vom Ziel zur Kamera
  const fit = (t, w, h, d) => ({ t, p: t.clone().add(d.normalize().multiplyScalar(Math.max(h / 2, w / 2 / asp) / TAN)) });
  if (isRun()) { const a = anchor(); a.y += 0; if (id === 'tail') return fit(a.add(V(1, 2.8, -12.5)), 25, 12, V(1, 0.16, -0.75)); if (id === 'front') return fit(a.add(V(0, 3, 4)), 34, 20, V(0.75, 0.2, 1)); return fit(a.add(V(0, ph ? 3 : 2.2, -1.5)), 52, 24, V(1, 0.1, 0.12)); }
  if (id === 'board') { const c = TAF.position; return fit(V(c.x, c.y + (ph ? 0 : 0.35), c.z), BWD * 1.04, BHG * (ph ? 1.05 : 1.24), V(0, 0, -1)); }
  if (id === 'cabin') return fit(V(1, 3.6, 0), 36, 12, V(0.05, 0.42, -1)); if (id === 'holds') return fit(V(1.5, 2.3, 0), 35, 11, V(0.05, 0.07, -1)); if (id === 'tail') return fit(V(-17, 4.6, 0), 21, 13, V(-0.35, 0.28, -1));
  if (id === 'ramp') return fit(V(-7.5, 2.0, 6), 24, 11, V(-0.62, 0.36, 1)); if (id === 'cap') return fit(V(17.3, 3.95, 0), 5.4, 3.4, V(0.12, 0.2, -1));
  return fit(V(-1, ph ? 13.2 : 12.6, 0), 47, ph ? 25 : 28, V(0.06, 0.1, -1));
}
let tw = null, lastMode = '', anch = V(0, 0, 0);
function go(id, instant) {
  const mk = S.mode + isRun(); S.view = id; shadowT = 0; runAll(S.t, 0);
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', String(on)); if (on) { const s = b.closest('#camSeg'); if (s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; } });
  const c = camPose(id); controls.maxDistance = 1600; controls.minDistance = 1; controls.maxPolarAngle = Math.PI * 0.515; anch = anchor();
  if (instant || lastMode !== mk && (isRun() || /true$/.test(lastMode)) || !lastMode || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; }
  else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 };
  lastMode = mk; if (LES) LES.refresh(); changed(); syncUi();
}

/* ---------- Beschriftungen: in einer Lektion nur, was sie nennt ---------- */
const LBN = {}; const lessonOn = () => S.tab === 'lessons' && curLes >= 0;
function lab(n, small, c, get, show, pr, free) { const o = label(n, small, c, get, () => S.view !== 'board' && show() && (lessonOn() ? lessonItems[curLes].labels.includes(n) : !S.quizOpen && free !== 0), pr); LBN[n] = o; return o; }
const aw = (X, y, z) => () => P(X, y, z).applyMatrix4(ACF.matrixWorld), any = () => true, parked = () => !isRun(), headOf = i => () => { HM.IM.head.getMatrixAt(i, _m); return V(0, 0, 0).setFromMatrixPosition(_m).add(V(0, 1.1, 0)); };
R.HOLDS.forEach((h, i) => lab(i ? 'Aft hold' : 'Forward hold', '', C.hold, aw((h.X0 + h.X1) / 2, 1.75, -1.3), () => parked() && S.view !== 'cap', 3));
R.ZONES.forEach((z, i) => lab('Zone ' + LS.ZN[i], '', ZC[i], aw((z.X0 + z.X1) / 2, 5.0, -1.2), () => parked() && S.view !== 'cap' && S.view !== 'ramp', 4));
lab('Centre of gravity', '', C.cg, () => CGB.getWorldPosition(V(0, 0, 0)).add(V(0, 0.8, 0)), () => !CG0.visible && S.view !== 'ramp' && S.view !== 'cap', 2);
const CGN = lab('New CG', '', C.cg, () => CGB.getWorldPosition(V(0, 0, 0)).add(V(0, 0.8, 0)), () => CG0.visible && S.mode !== 'case' && S.view !== 'ramp' && S.view !== 'cap', 2);
lab('CG on the sheet', '', C.grey, () => CG0.getWorldPosition(V(0, 0, 0)).add(V(0, -2.3, 0)), () => S.mode === 'case' && CG0.visible, 3); lab('CG really', '', C.cg, () => CGB.getWorldPosition(V(0, 0, 0)).add(V(0, 0.8, 0)), () => S.mode === 'case' && !!S.real, 2);
lab('Stabiliser', '', C.blue, aw(41.5, 5.9, -3), () => parked() && (S.view === 'tail' || S.view === 'all'), 2, 1); lab('Fuel', '', C.fuel, aw(21.8, 3.6, -7), () => parked() && S.view === 'all', 3, 1); lab('Main wheels', '', C.dark, aw(R.ARM.main, 0.5, -3.8), () => parked() && S.view !== 'cap', 3, 0);
lab('Tail', '', C.red, aw(35, 1.6, -1), isRun, 2, 0);
lab('Turnaround coordinator', '', C.amber, headOf(2), () => parked() && S.mode === 'flow', 3); lab('Cabin crew', '', C.blue, headOf(5), () => parked() && S.mode === 'flow' && S.view !== 'ramp' && S.view !== 'holds', 4); lab('Pilots', '', C.dark, headOf(0), () => parked() && S.mode === 'flow' && S.view !== 'ramp' && S.view !== 'holds', 4); lab('Ramp', '', C.amber, headOf(4), () => S.mode === 'flow' && (S.view === 'all' || S.view === 'ramp'), 4);
const seatP = n => { const q = LS.SEATL[n]; return P(q.X, E.FLY + 1.5, q.y).applyMatrix4(ACF.matrixWorld); }, diffP = add => { const c = CUR, L = Object.keys(c.s0 || {}).concat(Object.keys(c.s)).map(Number).filter((n, i, a) => a.indexOf(n) === i && (add ? c.s[n] && !c.s0[n] : c.s0[n] && !c.s[n])); return L.length ? L.reduce((v, n) => v.add(seatP(n)), V(0, 0, 0)).multiplyScalar(1 / L.length) : null; };
let addP = null, subP = null; lab('New on board', '', C.mag, () => addP, () => S.mode === 'lmc' && !!addP, 1); lab('Left the aircraft', '', C.red, () => subP, () => S.mode === 'lmc' && !!subP, 1);
lab('Missing', '', C.red, () => LS.BRD.gone.reduce((v, n) => v.add(seatP(n)), V(0, 0, 0)).multiplyScalar(0.5), () => S.mode === 'flow' && S.t >= FLT.miss && S.view !== 'cap', 1);
function dynLabels() { const c = model(); if (S.mode === 'lmc') { addP = diffP(true); subP = diffP(false); } setLabel(LBN['Centre of gravity'], 'Centre of gravity', f1(c.o.tow.p) + ' %'); setLabel(CGN, 'New CG', f1(c.o.tow.p) + ' %'); if (c.a) { setLabel(LBN['CG on the sheet'], 'CG on the sheet', f1(c.a.tow.p) + ' %'); setLabel(LBN['CG really'], 'CG really', f1(c.o.tow.p) + ' %'); } setLabel(LBN.Stabiliser, 'Stabiliser', f1((c.a || c.o).trim) + ' UP'); setLabel(LBN['Forward hold'], 'Forward hold', kg(c.o.h1)); setLabel(LBN['Aft hold'], 'Aft hold', kg(c.o.h4)); LS.ZN.forEach((z, i) => setLabel(LBN['Zone ' + z], 'Zone ' + z, String(c.L.ad[i] + c.L.ch[i]))); setLabel(LBN.Fuel, 'Fuel', kg(c.L.tof)); }

/* ---------- Anzeige oben rechts, Ansage ---------- */
const row = (a, b, c, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${a}</td><td class="${c || ''}">${b}</td></tr>`, hudTab = $('#hudTab'), callEl = $('#call');
function hudHtml() {
  if (S.quizOpen || S.view === 'board') return ''; const m = S.mode, c = model(), o = c.o, st = q => q.st === 'ok' ? 'ok' : 'bad';
  if (isRun()) { const p = LS.runAt(RUNO(), S.t); return row('Speed', Math.round(p.v) + ' kt') + row('Rotate at', RUNO().vr + ' kt', '', 1) + row('Nose', f1(p.th) + '°', p.hit ? 'bad' : '') + row('Stick', p.e > 0.95 ? 'full back' : p.e > 0.05 ? 'back' : p.e < -0.05 ? 'forward' : 'neutral', p.e > 0.95 ? 'bad' : '') + row('Thrust', p.ab ? 'cut' : p.toga ? 'full' : S.t < 1 ? 'low' : 'take-off') + (S.c === 'miss' ? row('Lifts off after', f1(RUNO().lift) + ' s', 'ok') : '') + row('CG', f1(o.tow.p) + ' %', st(o.zfw.st === 'ok' ? o.tow : o.zfw)); }
  if (m === 'flow') return row('Passengers', o.pax + ' of 166') + row('In the holds', kg(o.hold)) + row('Fuel', kg(o.tof)) + row('CG now', f1(o.tow.p) + ' %');
  if (m === 'lmc') { const r = c.r; return row('Passengers', `${r.pax} of ${LS.LIMC.pax}`, r.pax > LS.LIMC.pax ? 'bad' : 'ok') + row('Holds', `${fmt(r.kg)} of ${LS.LIMC.kg} kg`, r.kg > LS.LIMC.kg ? 'bad' : 'ok') + row('Underload left', kg(r.b.under), r.b.under < 0 ? 'bad' : 'ok') + row('CG', f1(r.b.tow.p) + ' %', st(r.b.tow)) + row('Trim', f1(r.b.trim) + ' UP', '', 1); }
  if (m === 'case') { const a = c.a, b = LS.solve(CS().real); return `<tr><th></th><th>Sheet</th><th>Really</th></tr>` + [['TOW, t', f1(a.tow.m / 1000), f1(b.tow.m / 1000), a.tow.m !== b.tow.m], ['CG, %', f1(a.tow.p), f1(b.tow.p), Math.abs(a.tow.p - b.tow.p) > 0.3], ['Trim needed', f1(a.trim), f1(b.trim), Math.abs(a.trim - b.trim) > 0.25]].map(([n, x, y, z]) => `<tr><td>${n}</td><td>${x}</td><td class="${z ? 'bad' : 'ok'}">${y}</td></tr>`).join(''); }
  return row('Take-off weight', kg(o.tow.m)) + row('CG', f1(o.tow.p) + ' %', st(o.tow)) + row('Trim', f1(o.trim) + ' UP') + row('Underload', kg(o.under), o.under < 0 ? 'bad' : 'ok');
}
const PREN = { typ: ['Normal flight', '166 passengers'], full: ['Full aircraft', '198 passengers'], fwd: ['Too far forward', 'Outside the limits'], aft: ['Too far aft', 'Outside the limits'] };
const HUDT = () => S.mode === 'sheet' ? (PREN[S.pre] || ['Load sheet'])[0] : S.mode === 'flow' ? 'On board now' : S.mode === 'lmc' ? 'Change so far' : isRun() ? S.real ? 'As it was' : 'As on the sheet' : CS().n;
function runCall() { const r = RUNO(), t = S.t, p = LS.runAt(r, t); if (r.hit !== null) return t >= r.hit ? p.ab ? ['The crew rejects the take-off', 'red'] : ['The tail hits the runway', 'red'] : t > r.hit - 2.5 ? ['The nose lifts by itself', 'red'] : ['Take-off thrust', 'blue']; if (r.lift !== null && t >= r.lift) return ['Airborne', 'green']; if (S.c === 'hold' && S.real && p.th > 2) return ['The nose rises too fast', 'red']; if (r.toga !== null && t >= r.toga) return ['Full thrust', 'amber']; if (r.tR !== null && t >= r.tR) return p.th < 1 && t > r.tR + 1.2 ? ['Full back stick, the nose stays down', 'red'] : ['Rotate', 'blue']; return ['Take-off run', 'blue']; }
function updCall() {
  let h = '', x = '', c = ''; const m = S.mode, q = model(); if (S.quizOpen || S.view === 'board' && m !== 'flow') ; else if (isRun()) [h, c] = runCall(); else if (m === 'flow') { const e = LS.EVF[LS.evAt(S.t)]; [, h, x, c] = e; } else if (m === 'lmc') { const v = LS.VERD[q.r.v]; h = v[0]; c = v[2]; } else if (m === 'case') { h = S.real ? 'As it was really loaded' : 'As the sheet says'; c = S.real ? 'red' : 'blue'; } else if (!q.o.ok) { h = LS.why(q.o); c = 'red'; }
  h = h ? `<b>${h}${x && !phone() ? `: <i>${x}</i>` : ''}</b>` : ''; if (callEl._h !== h) { callEl._h = h; callEl.innerHTML = h; } const k = h ? 'on ' + c : ''; if (callEl.className !== k) callEl.className = k;
}

/* ---------- Reiter ---------- */
const btn = (v, n, s) => `<button type="button" data-v="${v}">${n}${s ? `<small>${s}</small>` : ''}</button>`, list = (id, o) => { $(id).innerHTML = Object.keys(o).map(k => btn(k, ...o[k])).join(''); };
list('#preSeg', PREN); list('#baseSeg', { typ: PREN.typ, full: PREN.full }); list('#caseSeg', Object.fromEntries(Object.entries(LS.CASES).map(([k, c]) => [k, [c.n, c.s]]))); list('#realSeg', { 0: ['As on the sheet'], 1: ['As it was'] }); list('#runSeg', { 0: ['At the stand'], 1: ['Take-off run'] });
const evHtml = () => { const i = LS.evAt(S.t); return LS.EVF.map(([t, n, x], j) => `<button type="button" class="ev ${S.mode === 'flow' && j === i ? 'now' : ''}" data-ev="${t}"><span>${mmss(t)}</span><b>${n}</b><small>${x}</small></button>`).join(''); };
const esc = s => s.replace(/ /g, '\u00a0'), shHtml = () => SHL.map((r, i) => r.k ? `<button type="button" class="sr${r.k === S.hl ? ' on' : ''}" data-hl="${r.k}">${esc(r.t)}</button>` : `<span class="sr">${esc(r.t)}</span>`).join('');
// Schritte für eigene Änderungen: [Art, Ort, Schritt, Name, Zusatz]
const STEPS = [...LS.ZN.map((z, i) => ['pax', i, 1, 'Adults, zone ' + z, '84 kg each']), ['child', 1, 1, 'Children, zone B', '35 kg each'], ['bag', 4, 1, 'Bags, compartment 4', '13 kg each'], ['c1', '', 100, 'Cargo, compartment 1', 'steps of 100 kg'], ['c4', '', 100, 'Cargo, compartment 4', 'steps of 100 kg'], ['fuel', '', 500, 'Fuel', 'steps of 500 kg']];
const stepHtml = () => { const N = LS.norm(S.ops); return STEPS.map(([k, z, s, n, x]) => { const o = N.find(q => q.k === k && (q.z ?? '') === z), v = S.mode === 'lmc' && o ? o.n : 0; return `<div class="stp"><span><b>${n}</b><small>${x}</small></span><button type="button" data-op="${k}@${z}@${-s}" aria-label="Less: ${n}">−</button><output class="${v ? 'on' : ''}">${v ? sgn(v) : '0'}</output><button type="button" data-op="${k}@${z}@${s}" aria-label="More: ${n}">+</button></div>`; }).join(''); };
const envCv = (id, pts) => { const c = $(id), k = JSON.stringify(pts) + isDark() + c.clientWidth; if (c._k === k) return; c._k = k; const g = c.getContext('2d'), d = isDark(); g.clearRect(0, 0, c.width, c.height); drawEnv(g, 6, 14, c.width - 12, c.height - 22, pts, { fs: 24, ink: d ? '#eaf1fb' : '#0e1b2c', mut: d ? '#a8b6ca' : '#5a6b80', grid: d ? 'rgba(168,182,202,.22)' : undefined, bg: d ? '#0d1525' : '#fff' }); };
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 250 : 500)) return; lastPanel = now; const on = n => !$('[data-panel=' + n + ']').hidden, c = model();
  if (on('sheet')) { setHtml('#shRows', shHtml()); const e = LS.EXPL[S.hl]; setHtml('#shNote', e ? note(...e, C.mag) : '<p class="scrcap">Tap a line. The model shows where it belongs.</p>'); }
  if (on('flow')) setHtml('#flEv', evHtml());
  if (on('lmc')) { setHtml('#opBox', stepHtml()); if (S.mode === 'lmc') { const r = c.r, v = LS.VERD[r.v]; setHtml('#opNote', note(v[0], r.v === 'no' ? LS.why(r.b) + '. ' + v[1] : r.v === 'new' ? 'Reason: ' + r.over.join(', ') + '. ' + v[1] : v[1], C[v[2]])); setHtml('#opTab', [['Take-off weight', fmt(r.a.tow.m), fmt(r.b.tow.m)], ['MACTOW, %', f1(r.a.tow.p), f1(r.b.tow.p)], ['Trim, units up', f1(r.a.trim), f1(r.b.trim)], ['Underload', fmt(r.a.under), fmt(r.b.under)]].map(([n, a, b]) => `<tr><td>${n}</td><td>${a}</td><td>${b}</td></tr>`).join('')); envCv('#opEnv', envPts(r.a, C.grey, 1, true).concat(envPts(r.b, C.blue, 2, false, true))); } }
  if (on('case') && S.mode === 'case') { const k = CS(), a = LS.solve(k.sheet), b = LS.solve(k.real), z = L => L.ad.map((n, i) => n + L.ch[i]).join(' / '); setHtml('#csTab', [['Take-off weight', fmt(a.tow.m), fmt(b.tow.m)], ['MACTOW, %', f1(a.tow.p), f1(b.tow.p)], ['Trim, units up', f1(a.trim), f1(b.trim)], ['Zones A to D', z(k.sheet), z(k.real)], ['Holds 1 / 4', `${fmt(a.h1)} / ${fmt(a.h4)}`, `${fmt(b.h1)} / ${fmt(b.h4)}`]].map(([n, x, y]) => `<tr class="${x !== y ? 'df' : ''}"><td>${n}</td><td>${x}</td><td>${y}</td></tr>`).join('')); setHtml('#csNote', note(k.n, CST[S.c], C.red) + `<p class="scrcap">${k.ref}. Shown with our A321neo.</p>`); envCv('#csEnv', envPts(a, C.grey, 1, true).concat(envPts(b, C.mag, 2, false, true))); }
  if (on('practice')) setHtml('#prBox', prHtml());
}
const CST = { seat: 'Booked for an A320, flown with an A321: everybody sits in front. The nose rises only with full thrust.', tip: 'The sheet has 25 people in zone A, but only 4 sit there. The tail touches the runway at low speed.', miss: '38 adults were counted with 35 kg instead of 84 kg. The aircraft is 1,862 kg heavier than its sheet.', hold: '1,500 kg went into the aft hold instead of the forward hold. The nose rises too fast.' };
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ev],[data-pq],[data-op],[data-hl],[data-kind],#opClr'); if (!b) return; const d = b.dataset;
  if (d.pq === 'next') prNew((PQ.k + 1) % LS.KIND.length); else if (d.pq === 'again') prNew(PQ.k); else if (d.pq) prPick(+d.pq); else if (d.op) act('op:' + d.op); else if (d.hl) { act('hl:' + (S.hl === d.hl ? '' : d.hl)); if (S.view === 'board' && S.hl) go('all'); } else if (b.id === 'opClr') act('lmc:none'); else { if (S.mode !== 'flow') { S.hl = ''; setMode('flow', 0, null, true); } act('t:' + d.ev); } changed();
});

/* ---------- Bedienung ---------- */
const segs = (sel, k) => $$(sel + ' [data-v]').forEach(b => b.addEventListener('click', () => act(k + ':' + b.dataset.v)));
segs('#preSeg', 'pre'); segs('#baseSeg', 'pre'); segs('#caseSeg', 'case'); segs('#realSeg', 'real'); segs('#runSeg', 'run');
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); }); $('#nightBtn').addEventListener('change', e => act('night:' + (e.target.checked ? 1 : 0)));
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { const m = TMAX(); if (!m) return; if (!S.play && S.t >= m - 0.05) { S.t = 0; go(S.view, true); } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.t = 0; S.play = true; go(S.view, true); syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; S.t = +tSl.value; shadowT = 0; runAll(S.t, null); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
// Tippen auf eine Zeile der Tafel markiert sie
{ let dn = null; const ray = new T.Raycaster(), hit = e => { if (!TAF.visible) return null; const r = cv.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera); const h = ray.intersectObject(TAF.face, false)[0]; if (!h || h.uv.x * TW > PAPW) return null; const q = SHL[Math.round(((1 - h.uv.y) * TH_ - ROW0 + 12) / ROWH)]; return q && q.k ? q.k : null; };
  cv.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY]; }); cv.addEventListener('pointerup', e => { if (!dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 6 || S.quizOpen) return; const k = hit(e); if (k) act('hl:' + (S.hl === k ? '' : k)); }); if (!TOUCH) cv.addEventListener('pointermove', e => { if (!e.buttons) cv.style.cursor = hit(e) ? 'pointer' : ''; }); }
function syncUi() {
  const pr = (sel, v) => $$(sel + ' [data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === String(v)))), at = (m, v) => S.mode === m ? v : '-';
  pr('#preSeg', at('sheet', S.pre)); pr('#baseSeg', at('lmc', S.pre)); pr('#caseSeg', at('case', S.c)); pr('#realSeg', at('case', +S.real)); pr('#runSeg', at('case', +S.run));
  $('#lblBtn').checked = S.labels; $('#nightBtn').checked = !!S.night; const m = TMAX(), bar = m > 0; tSl.min = 0; tSl.max = m || 1; tSl.value = S.t; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#timebar').style.visibility = bar ? '' : 'hidden'; stage.classList.toggle('notime', !bar);
  setOut('#hudT', HUDT() || ''); changed();
}
$('#specs').innerHTML = [['50,100 kg', 'dry operating weight of our A321neo'], ['75,600 / 93,500 / 79,200 kg', 'maximum zero fuel, take-off and landing weight'], ['84 / 35 kg', 'standard mass of an adult and a child, with hand baggage'], ['13 kg', 'standard mass of a checked bag within Europe'], ['5 passengers, 500 kg', 'largest LMC of our invented operator']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Grösse, hell und dunkel ---------- */
let szK = '';
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const k = w + 'x' + h; if (k === szK) return; const first = !szK; szK = k; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (PIPE) PIPE.size(w, h); if (!first && !tw) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
const theme = () => { S.night = isDark(); lightMode(); shadowT = 0; syncUi(); };
new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function step(dt, now) {
  const m = TMAX(); if (S.play && m) { S.t = Math.min(m, S.t + dt); if (S.t >= m) { S.play = false; syncUi(); } uiDirty = true; }
  runAll(S.t, dt); const a = anchor(), d = a.clone().sub(anch); anch = a;
  if (d.lengthSq() > 1e-10) { camera.position.add(d); controls.target.add(d); if (tw) for (const k of ['p0', 'p1', 't0', 't1']) tw[k].add(d); }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
  if (camera.position.y < 0.35) camera.position.y = 0.35;
  const near = clamp(camera.position.distanceTo(controls.target) * 0.02, 0.1, 4); if (Math.abs(near - camera.near) > camera.near * 0.15) { camera.near = near; camera.updateProjectionMatrix(); }
}
function draw(now) { if (now > shadowT) { shadowT = now + 90; renderer.shadowMap.needsUpdate = true; } drawScene(); }
function ui(now) {
  if (now - lastUi > 180 || uiDirty) { lastUi = now; uiDirty = false; dynLabels(); const h = hudHtml(); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; $('#hud').classList.toggle('empty', !h); } setOut('#hudT', HUDT()); setOut('#tOut', mmss(S.t)); if (document.activeElement !== tSl || S.play) tSl.value = S.t; updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); }
  updLabels(); drawPanels(now);
}
let stopLoop = false;
function tick(now) { if (stopLoop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(dt, now); draw(now); ui(now); }

/* ---------- Start ---------- */
S.night = isDark(); lightMode(); buildLessons(); setMode('sheet', 0, 'all', false);
const TABM = { sheet: 'sheet', flow: 'flow', lmc: 'lmc', case: 'case' };
Rahmen.init({ onTab: n => { const same = S.tab === n; S.tab = n; const M = TABM[n]; if (!same) { if (S.quizOpen && n !== 'practice') { S.quizOpen = null; if (S.pre === '') Object.assign(S, DEFS()); } if (n === 'practice') prNew(PQ.k, true); else if (M && M !== S.mode) { Object.assign(S, DEFS(), n === 'case' ? { real: 1 } : {}); setMode(M, 0, null, M === 'flow'); } else if (M && S.pre === '') { Object.assign(S, DEFS()); setMode(M, 0, null, false); } else if (n === 'lessons' && curLes >= 0) setupLesson(curLes); } changed(); syncUi(); }, onLayout: resize });
{ const e = $('.ar-fk'); if (e && !PANELS.includes(e)) PANELS.push(e); }
resize(); go('all', true); syncUi(); $('#load').classList.add('done'); setTimeout(() => $('#hint').classList.add('gone'), 9000);
if (window.SHEET_STOP) stopLoop = true; else requestAnimationFrame(tick);
// Zugriff für Prüfungen: SHEET.frame(t) zeichnet genau ein Bild zur Zeit t und hält die Schleife an
window.SHEET = { S, LS, E, PQ, go, act, openLesson, prNew, prPick, camera, controls, setMode, LESSONS, lessonItems, renderer, scene, VIEWS, views, LB, camPose, frame(t) { stopLoop = true; S.play = false; if (t !== undefined) S.t = t; runAll(S.t, 0.03); go(S.view, true); step(0, performance.now()); shadowT = 0; draw(performance.now()); changed(); ui(performance.now()); return renderer.info.render.triangles; }, step(dt, n) { stopLoop = true; for (let i = 0; i < n; i++) step(dt, performance.now()); shadowT = 0; draw(performance.now()); changed(); ui(performance.now()); }, run() { stopLoop = false; last = performance.now(); requestAnimationFrame(tick); } };
