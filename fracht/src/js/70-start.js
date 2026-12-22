// Start: Ort wählen, Zeit, Kameras, Beschriftungen, Anzeigen, Reiter mit Knöpfen und Übung, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; lastPanel = 0; }
const setHtml = (el, h) => { el = typeof el === 'string' ? $(el) : el; if (el && el._h !== h) { el._h = h; el.innerHTML = h; } }, setOut = (id, v) => { const e = $(id); if (e && e.textContent !== v) e.textContent = v; };
const box3 = (b, s, bad) => `<div class="${bad ? 'bad' : ''}"><b>${b}</b><small>${s}</small></div>`, note = (t, x, c) => `<div class="stg" style="--c:${c}"><b>${t}</b><span>${x}</span></div>`;
function setMode(m, t, view, play) {
  S.mode = m; if (m === 'hold') buildRows(); S.t = t === 'end' ? TMAX() : t || 0; S.play = !!play && TMAX() > 0;
  const L = VIEWS[m].map(v => v[0]); buildViews(); go(L.includes(view) ? view : L.includes(S.view) && lastMode === m ? S.view : L[0]); runAll(S.t, -1); changed(); syncUi();
}

/* ---------- Kameras ---------- */
const VIEWS = {
  uld: [['all', 'All five', 'All'], ['sel', 'Close up', 'Close'], ['end', 'From the end', 'End']],
  hold: [['cut', 'Cut open', 'Cut'], ['door', 'Cargo door', 'Door'], ['in', 'Inside the hold', 'Inside'], ['bars', 'Running load', 'Bars']],
  floor: [['all', 'Crate', 'Crate'], ['under', 'Under the floor', 'Under'], ['side', 'From the side', 'Side'], ['top', 'From above', 'Above']],
  tie: [['all', 'Crate', 'Crate'], ['side', 'From the side', 'Side'], ['aft', 'From behind', 'Aft'], ['top', 'From above', 'Above']],
};
function buildViews() { const seg = $('#camSeg'), L = VIEWS[S.mode]; if (seg._k === S.mode) return; seg._k = S.mode; seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v))); }
const phone = () => matchMedia('(max-width:820px)').matches;
function camPose(id) {
  const asp = Math.max(0.5, stage.clientWidth / Math.max(1, stage.clientHeight)), f = Math.max(phone() ? 1.1 : 1, 1.35 / asp), far = (t, p, k) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(k === undefined ? f : k)) });
  if (S.mode === 'uld') { const x = 12 + UI[S.uld].x, z = -14; if (id === 'sel') return far(V(x, 1.2, z), V(x + 2.6, 2.7, z - 7.4)); if (id === 'end') return far(V(x, 1.2, z), V(x + 7.2, 2.4, z - 2.0)); return far(V(12.9, 1.4, z), V(14.6, 5.4, z - 22)); }
  if (S.mode === 'hold') {
    const xm = (hx(0) + hx(HL)) / 2; if (id === 'door') return far(V(DX - 0.4, 2.6, 4.2), V(DX + 9.5, 7.2, 17.5)); if (id === 'in') return { t: V(hx(HL), CFY + 0.7, 0), p: V(hx(0.35), CFY + 1.32, 0.35), fov: 66 };
    if (id === 'bars') return far(V(xm, 1.5, -3), V(xm + 3, 2.6, -29)); return far(V(xm + 0.6, 2.5, -1), V(xm + 9, 6.2, -26.5)); }
  const c = V(13, TOP, -14);
  if (S.mode === 'floor') { if (id === 'under') return far(c.clone().add(V(-0.3, 0.75, 0)), c.clone().add(V(3.6, -0.75, -9.6))); if (id === 'side') return far(c.clone().add(V(-0.5, 1.0, 0)), c.clone().add(V(-0.5, 1.3, -13))); if (id === 'top') return far(c.clone().add(V(-0.4, 0, 0.7)), c.clone().add(V(-0.4, 13, -0.6))); return far(c.clone().add(V(-0.5, 1.15, 0)), c.clone().add(V(4.4, 4.9, -11.8))); }
  if (id === 'side') return far(c.clone().add(V(0.2, 0.45, 0)), c.clone().add(V(0.2, 0.8, -11))); if (id === 'aft') return far(c.clone().add(V(0.5, 0.7, 0)), c.clone().add(V(-10, 3.4, -2.2))); if (id === 'top') return far(c.clone().add(V(0, 0, 0.6)), c.clone().add(V(0, 11.5, -0.6))); return far(c.clone().add(V(0.2, 0.35, 0)), c.clone().add(V(4.6, 3.3, -9.2)));
}
let tw = null, lastMode = ''; const inner = () => S.mode === 'hold' && S.view === 'in';
function go(id, instant) {
  const wasIn = camera.fov > 50; S.view = id; applyMode(); lightMode();
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', String(on)); if (on) { const s = b.closest('#camSeg'); if (s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; } });
  const c = camPose(id); camera.fov = c.fov || 36; camera.updateProjectionMatrix(); controls.enabled = !inner(); controls.maxDistance = 120; controls.minDistance = 1; controls.maxPolarAngle = id === 'under' ? Math.PI * 0.62 : Math.PI * 0.492;
  if (instant || inner() || wasIn || lastMode !== S.mode || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); if (inner()) camera.lookAt(c.t); else controls.update(); tw = null; }
  else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 };
  lastMode = S.mode; if (LES) LES.refresh(); changed();
}

/* ---------- Beschriftungen ---------- */
const at = (x, y, z) => () => V(x, y, z), inU = () => S.mode === 'uld', inH = () => S.mode === 'hold', inF = () => S.mode === 'floor', inT = () => S.mode === 'tie';
const UN = { bulk: ['Bulk', 'loose pieces'], ake: ['LD3 container', 'AKE, half width'], alf: ['LD6 container', 'ALF, full width'], pag: ['PAG pallet', '88 × 125 in'], pmc: ['PMC pallet', '96 × 125 in'] };
for (const k of UORD) label(UN[k][0], phone() ? '' : UN[k][1], C.blue, at(12 + UI[k].x, k === 'bulk' ? 2.0 : 2.2, -14), () => inU() && (S.view === 'all' || S.uld === k), 2);
const DIM1 = label('', '', C.dark, () => V(12 + UI[S.uld].x, 0.35, -14 - 1.9), () => inU() && S.view === 'sel' && S.uld !== 'bulk', 1);
label('Net', 'holds the load to the pallet', C.amber, () => V(12 + UI[S.uld].x - 0.5, 1.45, -15.6), () => inU() && S.view !== 'all' && (S.uld === 'pag' || S.uld === 'pmc'), 3);
label('Cargo door', '2.69 × 1.70 m', C.blue, at(DX, CABY - 0.05, 3.1), () => inH() && S.view === 'door', 1); label('Loader', '', C.amber, () => V(DX, LIFTP.position.y + 0.3, 9.2), () => inH() && S.view === 'door', 2);
label('Running load limit', '2,100 kg/m', C.red, at(hx(1.2), barTop + 0.05, BZ), () => inH() && BARG.visible, 1); label('Aft wall', '', C.grey, at(hx(HL) - 0.1, CABY - 0.3, -1.4), () => inH() && S.view === 'cut', 4); label('Door', 'on the right side', C.blue, at(DX, CABY - 0.1, 2), () => inH() && S.view === 'cut', 3); label('Rollers', '', C.grey, at(hx(0.6), CFY + 0.05, -1.4), () => inH() && S.view === 'cut' && HC.free > 1, 4);
const LBAD = label('', '', C.red, () => { const r = ROWS.find(q => q && badQ(q.q)); return r ? r.g.position.clone().add(V(0, 1.75, -0.8)) : V(0, 0, 0); }, () => inH() && S.view !== 'door' && ROWS.some(q => q && badQ(q.q) && q.g.visible), 1);
const LGAP = label('Gap', '', C.amber, () => { const q = HC.L.find(q => q.gap); return q ? V(hx(q.xc), CFY + 0.8, -1.5) : V(0, 0, 0); }, () => inH() && S.view !== 'door' && HC.L.some(q => q.gap) && slid < 0.5, 2);
const LLK = label('Lock open', 'the row is free to roll', C.red, () => { const i = HC.L.findIndex(q => q.gap), r = ROWS[i + 1]; return r ? V(r.g.position.x - r.u.l / 2, CFY + 0.15, -1.6) : V(0, 0, 0); }, () => inH() && S.view !== 'door' && !S.lock && S.sim === 'run' && HC.L.some(q => q.gap), 1);
const badQ = q => !(q.okM && q.okR && q.okA);
const LFO = label('Contact area', '', C.green, () => V(13 + FN.cl / 2, TOP, -14 - FN.cw / 2 - 0.75), () => inF(), 2), LRU = label('Running load', '', C.green, () => V(13, TOP + Math.min(2.9, FN.r * RH) + 0.1, -14 + RZ), () => inF() && S.view !== 'top', 1), LAR = label('Area load', '', C.green, () => V(13 + GX, TOP + Math.max(1.8, Math.min(3, FN.a * AH)) + 0.1, -14.6), () => inF() && S.view !== 'top', 1);
label('Floor beams', 'share the running load', '#7fa06a', at(13 - 2.6, TOP - 0.3, -14 - 2.05), () => inF() && S.view === 'under', 2); label('Limit', '', C.red, at(13 + 3.3, TOP + 1.72, -14 + RZ), () => inF() && S.view !== 'top', 3); label('Planks', 'spread the load', '#b98a52', () => V(13 - FN.cl / 2 + 0.15, TOP + 0.08, -14 - FN.cw / 2), () => inF() && S.plk !== 'none', 3);
const LFR = label('', '', C.red, () => ARR.position.clone().add(ARR.userData.hd.position.clone().applyQuaternion(ARR.quaternion)).add(V(13, 0.2, -14)), () => inT() && ARR.visible, 1), LST = label('Straps', '', C.amber, () => { const o = STR[PULL[S.dir][0]][0].s.position; return V(13 + o.x, o.y + 0.05, -14 + o.z); }, () => inT(), 2);
label('People in front', 'nothing in between', C.red, at(13 + RL / 2 - 0.75, TOP + 1.45, -14.9), () => inT() && S.where === 'main', 3); label('Hold wall', '', C.grey, at(13 + RL / 2, TOP + 1.8, -14.8), () => inT() && S.where === 'low', 4); label('Floor ring', '', C.grey, () => { const o = STR.l[0].r.position; return V(13 + o.x, o.y, -14 + o.z); }, () => inT() && S.view !== 'side', 4);
function dynLabels() {
  if (hush()) { setLabel(LFO, 'Contact area', '', C.green); setLabel(LRU, 'Running load', '', C.green); setLabel(LAR, 'Area load', '', C.green); setLabel(LST, 'Straps', '', C.amber); setLabel(LFR, 'Inertia', '', C.red); setLabel(LBAD, 'Too heavy', '', C.red); if (S.uld !== 'bulk') setLabel(DIM1, 'Base', ''); return; }
  if (inU() && S.uld !== 'bulk') { const u = CL.ULD[S.uld]; setLabel(DIM1, `Base ${f2(u.l)} × ${f2(u.w)} m`, `${f2(u.l * u.w)} m² on the floor`); }
  if (inH()) { const r = ROWS.find(q => q && badQ(q.q)); if (r) setLabel(LBAD, r.q.okM ? 'Running load too high' : 'Too heavy', r.q.okM ? fmt(r.q.run) + ' kg/m' : `${fmt(r.q.each)} kg, maximum ${fmt(r.u.mgw)} kg`); const g = HC.L.find(q => q.gap); if (g) setLabel(LGAP, 'Gap', f1(g.l) + ' m'); }
  if (inF()) { const q = CL.floor(S); setLabel(LFO, 'Contact area', `${f2(q.cl)} × ${f2(q.cw)} = ${f2(q.a)} m²`, colOf(q.area / CL.LIM.area)); setLabel(LRU, 'Running load', fmt(q.run) + ' kg/m', colOf(q.run / CL.LIM.run)); setLabel(LAR, 'Area load', fmt(q.area) + ' kg/m²', colOf(q.area / CL.LIM.area)); }
  if (inT()) { const q = CL.tie(S).dir[S.dir]; setLabel(LFR, f1(tieA) + ' g ' + (S.dir === 'up' ? 'upwards' : S.dir === 'side' ? 'sideways' : S.dir === 'fwd' ? 'forward' : 'aft'), fmt(tieA * S.tm) + ' kg'); setLabel(LST, tieBr ? 'Straps torn' : (S.dir === 'up' ? 4 * S.n : S.n) + (S.dir !== 'up' && S.n === 1 ? ' strap holds' : ' straps hold'), `up to ${f1(q.gmax)} g`, tieBr ? C.red : C.amber); }
}

/* ---------- Anzeige oben rechts, Ansage ---------- */
const row = (a, b, c) => `<tr><td>${a}</td><td class="${c || ''}">${b}</td></tr>`, hudTab = $('#hudTab'), callEl = $('#call'), oc = b => b ? 'ok' : 'bad';
const hush = () => S.tab === 'practice' && QZ.pick === '';                      // Übung noch offen: Werte verraten die Lösung nicht
function hudHtml() {
  if (hush() || phone() && S.tab !== 'lessons') return '';                      // Handy: im Menü stehen dieselben Werte, das Bild bleibt frei
  if (inU()) { if (S.uld === 'bulk') return row('Held by', 'compartment nets') + row('Loaded', 'piece by piece') + row('Bulk hold', 'aft, own door'); const u = CL.ULD[S.uld], q = CL.fill(S.uld, S.rho); return row('Maximum gross', kg(u.mgw), 'ok') + row('Tare', kg(u.tare)) + row('Cargo loaded', kg(q.m), 'ok') + (phone() ? '' : row('Volume', f1(u.vol) + ' m³')); }
  if (inH()) { if (S.sim === 'run') return row('Locks', S.lock ? 'closed' : 'open', oc(S.lock)) + row('Load moved', f1(slid) + ' m aft', slid > 0.05 ? 'bad' : 'ok') + (phone() ? '' : row('Moment', fmt(slid ? CL.slide(S.rows).mom * slid / Math.max(1e-6, ...CL.slide(S.rows).d) : 0) + ' kg m', slid > 0.05 ? 'bad' : '')); return row('Loaded', kg(loaded), oc(loaded <= CL.LIM.fwd)) + row('Hold limit', kg(CL.LIM.fwd)) + row('Highest running load', fmt(HC.worst) + ' kg/m', oc(HC.worst <= CL.LIM.run)) + (phone() ? '' : row('Length left', f1(Math.max(0, HC.free)) + ' m')); }
  if (inF()) { const q = CL.floor(S); return row('Area load', fmt(q.area) + ' kg/m²', oc(q.okA)) + row('Limit', CL.LIM.area + ' kg/m²') + row('Running load', fmt(q.run) + ' kg/m', oc(q.okR)) + row('Limit', fmt(CL.LIM.run) + ' kg/m'); }
  const q = CL.tie(S).dir[S.dir]; return row('Direction', CL.DIR[S.dir]) + row('Needed', kg(q.need)) + row('Available', kg(q.have), oc(q.ok)) + (phone() ? '' : row('Holds up to', f1(q.gmax) + ' g', oc(q.ok)));
}
function holdSay() { if (!HC.okU) return ['One piece is over its limit', 'red']; if (!HC.okC) return ['Hold limit exceeded by ' + kg(HC.m - CL.LIM.fwd), 'red']; return ['All limits met', 'green']; }
function updCall() {
  let h = '', c = ''; if (inH()) { if (S.sim === 'run') { const g = HC.L.some(q => q.gap); h = slid > 0.05 ? 'The load rolls aft' : S.t > 1 ? 'The load stays in place' : 'Take-off run'; c = slid > 0.05 ? 'red' : 'green'; void g; } else { const r = nowRow(); if (r && S.play) { h = 'Loading ' + (r.q.k === 'ake' ? 'two LD3' : CL.ULD[r.q.k].c) + ', ' + kg(r.q.m); c = 'blue'; } else [h, c] = holdSay(); } }
  else if (inF() && !hush()) { const q = CL.floor(S); h = q.ok ? 'Both limits met' : !q.okA && !q.okR ? 'Both limits exceeded' : q.okA ? 'Running load too high' : 'Area load too high'; c = q.ok ? 'green' : 'red'; }
  else if (inT() && !hush()) { const q = CL.tie(S).dir[S.dir]; h = S.t < 0.6 ? (q.ok ? 'Enough straps' : 'Not enough straps') : tieBr ? 'The crate breaks loose' : 'The straps hold'; c = (S.t < 0.6 ? q.ok : !tieBr) ? 'green' : 'red'; }
  else if (inU() && S.view !== 'all' && S.uld !== 'bulk' && !hush()) { const q = CL.fill(S.uld, S.rho); h = q.cube ? 'Full before it is heavy' : 'Heavy before it is full'; c = q.cube ? 'blue' : 'amber'; }
  h = h && `<b>${h}</b>`; if (callEl._h !== h) { callEl._h = h; callEl.innerHTML = h; } callEl.className = h ? 'on ' + c : '';
}

/* ---------- Lektionen ---------- */
let LES = null, curLes = -1; const lessonItems = LESSONS.filter(l => !l.g);
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'fracht', open: setupLesson, act, isActive }); }
function setupLesson(k) { curLes = k; if (k < 0) return; const s = lessonItems[k].set; Object.assign(S, DEFS(), s); S.rows = CL.PLAN[S.plan].rows.slice(); setMode(s.mode, s.t || 0, s.view, !!s.play); }
function openLesson(k, st) { if (k < 0) LES.list(); else LES.open(k, st || 0); }
const split = c => { const i = c.indexOf(':'); return [c.slice(0, i), c.slice(i + 1)]; }, NUM = { rho: 1, lock: 1, m: 1, l: 1, w: 1, turn: 1, tm: 1, ang: 1, n: 1 };
// Knopf «go:schlüssel=wert,…» setzt mehrere Werte
const pairs = v => v.split(',').map(p => { const [a, b] = p.split('='); return [a, NUM[a] ? +b : b]; });
function isActive(c) { const [k, v] = split(c); if (k === 'view') return S.view === v; if (k === 'go') return pairs(v).every(([a, b]) => S[a] === b); if (k === 'run') return S.sim === 'run' && S.lock === +v; return false; }
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const [k, v] = split(g);
  if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { if (VIEWS[S.mode].some(q => q[0] === v)) go(v); return; }
  if (k === 't') { S.t = clamp(+v, 0, TMAX()); S.play = true; shadowT = 0; syncUi(); return; }
  if (k === 'test') { S.dir = v; setMode('tie', 0, S.view, true); return; } if (k === 'load') { S.sim = 'load'; setMode('hold', 0, S.view, true); return; }
  if (k === 'run') { S.lock = +v; S.sim = 'run'; if (!S.rows.some(r => r.k === 'gap')) { S.plan = 'gap'; S.rows = CL.PLAN.gap.rows.slice(); } setMode('hold', 0, S.view === 'door' ? 'cut' : S.view, true); return; }
  if (k === 'go') { for (const [a, b] of pairs(v)) { S[a] = b; if (a === 'plan') { S.rows = CL.PLAN[b].rows.slice(); S.sim = 'load'; S.sel = -1; } } if (S.mode === 'hold') setMode('hold', 'end', S.view); else { if (S.mode === 'tie') { S.t = 0; S.play = false; } if (S.mode === 'uld') { applyMode(); if (/uld=/.test(v)) go(S.view === 'all' ? 'sel' : S.view); } shadowT = 0; changed(); syncUi(); if (LES) LES.refresh(); } return; }
  if (k === 'add' || k === 'del' || k === 'up' || k === 'dn' || k === 'sel') {
    S.sim = 'load'; if (k === 'add') { if (!CL.canAdd(S.rows, v)) return; const u = CL.ULD[v]; S.rows = S.rows.concat({ k: v, m: u.ty * u.n2 }); S.sel = S.rows.length - 1; } else { const i = +v, r = S.rows[i]; if (k === 'del') { S.rows = S.rows.filter((_, j) => j !== i); S.sel = -1; } else if (k === 'sel') S.sel = S.sel === i ? -1 : i; else { const u = CL.ULD[r.k], d = u.n2 * 100; S.rows = S.rows.map((q, j) => j === i ? { k: q.k, m: clamp(q.m + (k === 'up' ? d : -d), u.n2 * u.tare, u.n2 * u.mgw * 1.25) } : q); S.sel = i; } }
    S.plan = ''; setMode('hold', 'end', S.view);
  }
}

/* ---------- Reiter ---------- */
$('#planSeg').innerHTML = Object.keys(CL.PLAN).map(k => `<button type="button" data-v="${k}">${CL.PLAN[k].n}<small>${CL.PLAN[k].s}</small></button>`).join('');
$('#addSeg').innerHTML = Object.keys(CL.ULD).map(k => { const u = CL.ULD[k]; return `<button type="button" data-v="${k}">${u.n2 > 1 ? 'Two ' : 'One '}${u.c}<small>${f2(u.l)} m of the hold</small></button>`; }).join('');
$('#uldTbl').innerHTML = '<thead><tr><th>Type</th><th>Base, m</th><th>Tare</th><th>Max. gross</th></tr></thead><tbody>' + Object.values(CL.ULD).map(u => `<tr><td>${u.c}</td><td>${f2(u.l)} × ${f2(u.w)}</td><td>${u.tare}</td><td>${fmt(u.mgw)}</td></tr>`).join('') + '</tbody>';
function rowHtml(q, i) { if (q.gap) return `<div class="rw"><span>–</span><span class="tx"><b>Gap</b><small>${f1(q.l)} m empty</small></span><span class="bt"><button type="button" data-row="del:${i}" aria-label="Remove the gap">×</button></span></div>`; const u = CL.ULD[q.k], b = badQ(q); return `<div class="rw${b ? ' bad' : ''}${S.sel === i ? ' on' : ''}"><span>${i + 1}</span><button type="button" class="tx" data-row="sel:${i}"><b>${u.n2 > 1 ? '2 × ' : ''}${u.c} · ${fmt(q.m)} kg</b><small>${q.okM ? fmt(q.run) + ' kg/m' : 'over ' + fmt(u.mgw) + ' kg' + (u.n2 > 1 ? ' each' : '')}</small></button><span class="bt"><button type="button" data-row="dn:${i}" aria-label="Lighter">−</button><button type="button" data-row="up:${i}" aria-label="Heavier">+</button><button type="button" data-row="del:${i}" aria-label="Remove this row">×</button></span></div>`; }
document.addEventListener('click', e => { const b = e.target.closest('[data-row]'); if (b) act(b.dataset.row); });
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 200 : 500)) return; lastPanel = now; const on = n => !$('[data-panel=' + n + ']').hidden;
  if (on('ulds')) { const u = CL.ULD[S.uld]; if (!u) { setHtml('#uldBig', ''); setHtml('#uldNote', note('Loose, piece by piece', 'Bags, parcels and mail go into the bulk hold without a container. Nets divide the hold and keep the pieces away from the door.', C.blue)); } else { const q = CL.fill(S.uld, S.rho); setHtml('#uldBig', box3(fmt(q.m), 'kg of cargo') + box3(Math.round(q.f * 100) + ' %', 'of the volume') + box3(fmt(q.gross), 'kg gross')); setHtml('#uldNote', q.cube ? note('It cubes out', `The space is full, but ${fmt(u.mgw - q.gross)} kg of the allowed mass stay unused.`, C.blue) : note('It weighs out', `The maximum gross mass is reached with ${Math.round(100 - q.f * 100)} % of the space empty. Above ${fmt(q.rhoX)} kg/m³ the mass is the limit.`, C.amber)); } }
  if (on('hold')) { const [t, c] = holdSay(); setHtml('#holdNote', note(t, !HC.okU ? 'Look for the red row in the list and reduce its mass.' : !HC.okC ? 'Every piece is legal, but together they are too much for the hold.' : 'Gross mass, running load, area load and hold limit are all within limits.', c === 'red' ? C.red : C.green)); setHtml('#holdBig', box3(fmt(HC.m), 'kg of ' + fmt(CL.LIM.fwd), !HC.okC) + box3(fmt(HC.worst), 'kg/m at most', HC.worst > CL.LIM.run) + box3(f1(Math.max(0, HC.free)), 'm of hold left')); setHtml('#rowList', HC.L.map(rowHtml).join('') || '<p class="scrcap">The hold is empty. Add a row above.</p>'); $$('#addSeg button').forEach(b => { b.disabled = !CL.canAdd(S.rows, b.dataset.v); }); }
  if (on('floor')) { const q = CL.floor(S); setHtml('#flNote', q.ok ? note('Both limits met', 'This crate may stand here.', C.green) : note(!q.okA && !q.okR ? 'Both limits exceeded' : q.okA ? 'Running load too high' : 'Area load too high', q.okR ? 'Make the contact area larger. Planks in any direction help.' : 'The load needs more length along the hold. Turn it or put planks along.', C.red)); setHtml('#flBig', box3(fmt(q.area), 'kg/m²', !q.okA) + box3(fmt(q.run), 'kg/m', !q.okR) + box3(f2(q.a), 'm² contact')); setHtml('#flTbl', `<tbody>${q.pm ? `<tr><td>Crate ${fmt(S.m)} + planks ${q.pm}</td><td>${fmt(q.m)} kg</td></tr>` : ''}<tr><td>Contact area ${f2(q.cl)} × ${f2(q.cw)}</td><td>${f2(q.a)} m²</td></tr><tr><td>Area load ${fmt(q.m)} ÷ ${f2(q.a)}</td><td>${fmt(q.area)} kg/m²</td></tr><tr><td>Running load ${fmt(q.m)} ÷ ${f2(q.cl)}</td><td>${fmt(q.run)} kg/m</td></tr><tr><td>Smallest area ${fmt(q.m)} ÷ ${CL.LIM.area}</td><td>${f2(CL.minArea(q.m))} m²</td></tr><tr><td>Shortest length ${fmt(q.m)} ÷ ${fmt(CL.LIM.run)}</td><td>${f2(CL.minLen(q.m))} m</td></tr></tbody>`); }
  if (on('tie')) { const o = CL.tie(S), bad = Object.keys(o.dir).filter(d => !o.dir[d].ok); setHtml('#tieNote', o.ok ? note('Held in every direction', `${4 * S.n} straps in total.`, C.green) : note('Not enough', 'Too weak: ' + bad.map(d => CL.DIR[d].toLowerCase()).join(', ') + '.', C.red)); setHtml('#tieTbl', '<thead><tr><th>Direction</th><th>Needed</th><th>Available</th></tr></thead><tbody>' + Object.keys(o.dir).map(d => `<tr class="${d === S.dir ? 'now' : ''}"><td>${CL.DIR[d]}, ${CL.WHERE[S.where].g[d]} g</td><td>${fmt(o.dir[d].need)}</td><td style="color:${o.dir[d].ok ? 'inherit' : 'var(--ar-bad)'}">${fmt(o.dir[d].have)} kg</td></tr>`).join('') + '</tbody>'); }
  if (on('practice')) setHtml('#quiz', quizHtml());
}
/* ---------- Übung ---------- */
const TK = Object.keys(CL.TASKS), QZ = { i: 0, pick: '', right: 0, done: 0, t: null, ord: [] };
function newTask() { QZ.pick = ''; QZ.t = CL.task(TK[QZ.i % TK.length], Math.random); QZ.ord = [0, 1, 2, 3].sort(() => Math.random() - 0.5); openTask(); }
function openTask() { const s = QZ.t.set; Object.assign(S, DEFS(), s, s.n && QZ.pick === '' ? { n: 1 } : {}, { rows: s.rows || CL.PLAN.mix.rows.slice(), sim: 'load', plan: '' }); setMode(s.mode, 'end', { floor: 'all', tie: 'all', hold: 'cut', uld: 'sel' }[s.mode]); if (s.mode === 'tie') { S.t = 0; syncUi(); } }
function quizHtml() {
  if (!QZ.t) return ''; const q = QZ.t, a = QZ.pick; return `<div class="card qz"><b>Task ${QZ.i % TK.length + 1} of ${TK.length} · ${q.t}</b><p class="cs">${q.q}</p></div><div class="pick">${QZ.ord.map(j => `<button type="button" data-qz="${j}" ${a !== '' ? 'disabled' : ''} class="${a !== '' && j === 0 ? 'ok' : a === String(j) ? 'no' : ''}">${q.a[j]}</button>`).join('')}</div>` + (a !== '' ? note(a === '0' ? 'Right' : 'Not quite', q.why, a === '0' ? C.green : C.red) + `<button type="button" class="btn wide" data-qz="next">Next task</button><button type="button" class="btn wide" data-qz="same">Same kind, new numbers</button>` : '') + `<p class="scrcap">${QZ.right} of ${QZ.done} right</p>`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-qz]'); if (!b) return; const v = b.dataset.qz; if (v === 'next') { QZ.i++; newTask(); } else if (v === 'same') newTask(); else if (QZ.pick === '') { QZ.pick = v; QZ.done++; if (v === '0') QZ.right++; if (S.mode === 'tie') { S.n = QZ.t.set.n; S.t = 0; S.play = true; syncUi(); } } changed(); });

/* ---------- Bedienung ---------- */
const segs = (sel, f) => $$(sel + ' [data-v]').forEach(b => b.addEventListener('click', () => f(b.dataset.v)));
segs('#uldSeg', v => act('go:uld=' + v)); segs('#rhoSeg', v => act('go:rho=' + v)); segs('#planSeg', v => { act('go:plan=' + v); act('load:1'); }); segs('#addSeg', v => act('add:' + v)); segs('#turnSeg', v => act('go:turn=' + v)); segs('#plkSeg', v => act('go:plk=' + v)); segs('#whereSeg', v => act('go:where=' + v)); segs('#dirSeg', v => act('test:' + v)); segs('#lockSeg', v => act('run:' + v));
$('#runBtn').addEventListener('click', () => act('run:' + S.lock)); $('#testBtn').addEventListener('click', () => act('test:' + S.dir));
const SL = { mSl: 'm', lSl: 'l', wSl: 'w', tmSl: 'tm', nSl: 'n', angSl: 'ang' }; for (const id in SL) $('#' + id).addEventListener('input', e => { S[SL[id]] = +e.target.value; if (id === 'wSl' && S.w > S.l) S.l = S.w; if (id === 'lSl' && S.l < S.w) S.w = S.l; if (S.mode === 'tie') { S.t = 0; S.play = false; } shadowT = 0; syncUi(); });
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { const m = TMAX(); if (!m) return; if (!S.play && S.t >= m - 0.05) S.t = 0; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.t = 0; S.play = true; syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; S.t = +tSl.value; shadowT = 0; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  const pr = (sel, v) => $$(sel + ' [data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === String(v)))); pr('#uldSeg', S.uld); pr('#rhoSeg', S.rho); pr('#planSeg', S.plan); pr('#lockSeg', S.sim === 'run' ? S.lock : '-'); pr('#turnSeg', S.turn); pr('#plkSeg', S.plk); pr('#whereSeg', S.where); pr('#dirSeg', S.dir);
  for (const id in SL) { const e = $('#' + id); if (+e.value !== S[SL[id]]) e.value = S[SL[id]]; } setOut('#mSlO', kg(S.m)); setOut('#lSlO', f1(S.l) + ' m'); setOut('#wSlO', f1(S.w) + ' m'); setOut('#tmSlO', kg(S.tm)); setOut('#nSlO', S.n + ' (' + 4 * S.n + ' in total)'); setOut('#angSlO', S.ang + '°');
  $('#lblBtn').checked = S.labels; const m = TMAX(); tSl.max = m || 1; tSl.value = S.t; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#timebar').style.visibility = m ? '' : 'hidden'; stage.classList.toggle('notime', !m);
  setOut('#hudT', inU() ? UN[S.uld][0] : inH() ? S.sim === 'run' ? 'Take-off run' : 'Forward hold' : inF() ? 'Floor load' : 'Tie-down'); changed();
}
$('#specs').innerHTML = [['26 LD3', 'fit in the forward hold of the 777-9'], ['1,588 kg', 'maximum gross mass of an LD3'], ['5,102 kg', 'maximum gross mass of a PMC'], ['732 kg/m²', 'area load limit, 68 kg/ft²'], ['2,100 kg/m', 'running load limit'], ['2,268 kg', 'rated strength of one strap, 5,000 lb'], ['9 g', 'forward, CS 25.561']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Grösse, hell und dunkel ---------- */
let szK = '';
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const k = w + 'x' + h; if (k === szK) return; const first = !szK; szK = k; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (PIPE) PIPE.size(w, h); if (!first && !tw) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
const theme = () => { S.night = isDark(); lightMode(); syncUi(); };
new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function step(dt, now) {
  const m = TMAX(); if (S.play && m) { S.t = Math.min(m, S.t + dt); if (S.t >= m) { S.play = false; syncUi(); } uiDirty = true; }
  runAll(S.t, dt); shadeP.position.x = -LAND.position.x;
  if (inner()) { const c = camPose('in'); camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); }
  else if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
  if (camera.position.y < 0.35) camera.position.y = 0.35;
  const near = inner() ? 0.05 : clamp(camera.position.distanceTo(controls.target) * 0.02, 0.08, 1); if (Math.abs(near - camera.near) > camera.near * 0.15) { camera.near = near; camera.updateProjectionMatrix(); }
}
function draw(now) { if (now > shadowT) { shadowT = now + (S.play ? 90 : 500); renderer.shadowMap.needsUpdate = true; } drawScene(); }
function ui(now) {
  if (now - lastUi > 180 || uiDirty) { lastUi = now; uiDirty = false; dynLabels(); { const h = hudHtml(); setHtml(hudTab, h); $('#hud').classList.toggle('empty', !h); const b = $('[data-fk=vals]'); if (b) b.style.display = h ? '' : 'none'; } setOut('#tOut', mmss(S.t)); if (document.activeElement !== tSl || S.play) tSl.value = S.t; updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); }
  updLabels(); drawPanels(now);
}
let stopLoop = false;
function tick(now) { if (stopLoop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(dt, now); draw(now); ui(now); }

/* ---------- Start ---------- */
S.night = isDark(); buildRows(); buildLessons(); setMode('uld', 0, 'all', false);
const TABM = { ulds: ['uld', 'sel'], hold: ['hold', 'cut'], floor: ['floor', 'all'], tie: ['tie', 'all'] };
Rahmen.init({ onTab: n => { const was = S.tab; S.tab = n; if (n === was) return; if (n === 'lessons') { if (curLes >= 0 && was !== 'lessons') setupLesson(curLes); } else if (n === 'practice') { if (QZ.t) openTask(); else newTask(); } else { const [m, v] = TABM[n]; if (S.mode !== m || was === 'practice') { Object.assign(S, DEFS()); S.rows = CL.PLAN.mix.rows.slice(); setMode(m, m === 'hold' ? 'end' : 0, v); } } changed(); }, onLayout: resize });
resize(); go('all', true); syncUi(); $('#load').classList.add('done'); setTimeout(() => $('#hint').classList.add('gone'), 9000);
if (window.CARGO_STOP) stopLoop = true; else requestAnimationFrame(tick);
// Zugriff für Prüfungen: CARGO.frame(t) zeichnet genau ein Bild zur Zeit t und hält die Schleife an
window.CARGO = { S, CL, E, QZ, go, act, openLesson, camera, controls, setMode, lessonItems, renderer, scene, VIEWS, LB, frame(t) { stopLoop = true; S.play = false; if (t !== undefined) S.t = t; runAll(S.t, -1); go(S.view, true); step(0, performance.now()); shadowT = 0; draw(performance.now()); changed(); ui(performance.now()); return renderer.info.render.triangles; }, step(dt, n) { stopLoop = true; for (let i = 0; i < n; i++) step(dt, performance.now()); shadowT = 0; draw(performance.now()); changed(); ui(performance.now()); }, run() { stopLoop = false; last = performance.now(); requestAnimationFrame(tick); } };
