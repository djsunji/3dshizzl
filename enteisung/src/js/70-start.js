// Start: Ort wählen, Zeit, Kameras, Beschriftungen, Anzeigen, Reiter mit Knöpfen und Übungen, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; lastPanel = 0; }
const hush = () => S.tab === 'practice' && PQ.pick < 0;   // offene Übung: Schilder, Werte und Ansage würden die Antwort verraten
const setHtml = (el, h) => { el = typeof el === 'string' ? $(el) : el; if (el && el._h !== h) { el._h = h; el.innerHTML = h; } }, setOut = (id, v) => { const e = $(id); if (e && e.textContent !== v) e.textContent = v; };
const note = (t, x, c) => `<div class="stg" style="--c:${c}"><b>${t}</b><span>${x}</span></div>`;
function setMode(m, t, view, play) {
  S.mode = m; S.t = clamp(t || 0, 0, TMAX()); S.play = !!play; S.view = ''; applyMode(); runAll(S.t, null); buildViews(); dynLabels(); const L = views().map(v => v[0]); go(L.includes(view) ? view : L[0]); if (LES) LES.refresh(); changed(); syncUi();
}

/* ---------- Kameras ---------- */
const VIEWS = {
  pad: [['all', 'Whole pad', 'Pad'], ['wing', 'The left wing', 'Wing'], ['tail', 'The tail', 'Tail'], ['basket', 'From the basket', 'Basket'], ['crew', 'At the nose', 'Nose'], ['top', 'From above', 'Above']],
  wait: [['all', 'Whole aircraft', 'All'], ['wing', 'The left wing', 'Wing'], ['le', 'Leading edge', 'Edge'], ['cabin', 'From the cabin', 'Cabin']],
  lab: [['all', 'Four plates', 'Plates'], ['close', 'Closer', 'Closer']],
  skin: [['all', 'The block', 'Block'], ['close', 'Closer', 'Closer']], cold: [['all', 'The block', 'Block'], ['close', 'Closer', 'Closer']],
  roll: [['wing', 'The left wing', 'Wing'], ['all', 'Whole aircraft', 'All'], ['cabin', 'From the cabin', 'Cabin']],
  gel: [['all', 'The cut', 'Cut'], ['gap', 'Into the gap', 'Gap']],
};
const views = () => VIEWS[S.mode].filter(v => v[0] !== 'cabin' || S.mode !== 'roll' || S.ac === 'a321');
function buildViews() { const seg = $('#camSeg'), L = views(), k = L.map(v => v[0]).join() + S.mode; if (seg._k === k) return; seg._k = k; seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v))); }
const phone = () => matchMedia('(max-width:820px)').matches;
function camPose(id) {
  const asp = Math.max(0.5, stage.clientWidth / Math.max(1, stage.clientHeight)), f = Math.max(phone() ? 1.1 : 1, 1.35 / asp), far = (t, p, k) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(k === undefined ? f : k)) }), m = S.mode, g = Math.min(f, 1.5);
  if (id === 'cabin') return { t: V(-1.2, E.CY - 1.05, -10), p: V(-3.3, E.CY + 0.62, -2.5), fov: phone() ? 62 : 56 };
  if (m === 'pad') {
    if (id === 'wing') return far(V(-0.5, 3.4, -9), V(-11.5, 11.5, -20.5), g); if (id === 'tail') return far(V(-18.6, 4.6, 0.5), V(-33, 11.5, -5.5), g); if (id === 'crew') return far(V(21, 2.4, -3), V(35, 4.4, -16), g);
    if (id === 'top') { const d = Math.max(50 / 2, 62 / 2 / asp) / Math.tan(18 * DEG) * 1.05; return { t: V(-1, 0, 0), p: V(-1.0, d, -0.03 * d) }; }
    if (id === 'basket') { const q = TRK[0], c = q.cab.position, n = q.tg || V(0, 3, -8); const d = n.clone().sub(c).setY(0).normalize(), s = V(-d.z, 0, d.x); return { t: n.clone().addScaledVector(d, 0.8), p: c.clone().addScaledVector(d, 0.15).addScaledVector(s, 1.32).add(V(0, 1.0, 0)), fov: phone() ? 66 : 58 }; }
    return far(V(-1, 1.5, 0), V(36, 21, -37), Math.min(f, 1.9));
  }
  if (m === 'wait') { if (id === 'wing') return far(V(-1.2, 3.1, -9.2), V(-12, 9.2, -17.5), g); if (id === 'le') return far(V(-0.6, 3.4, -8.8), V(5.0, 6.6, -13.2), g); return far(V(8, 2.2, 0), V(-30, 15, -36), Math.min(f, 1.9)); }
  if (m === 'lab') { const c = V(LABX[0], 1.12, LABX[1]); return id === 'close' ? far(c.clone().add(V(-0.35, 0, 0)), c.clone().add(V(-0.4, 3.4, -2.3)), Math.min(Math.max(1, 1.5 / asp), 2)) : far(c.clone().add(V(-0.35, 0.35, 0)), c.clone().add(V(-1.0, 2.7, -6.3)), Math.min(Math.max(1, 1.5 / asp), 2)); }
  if (m === 'skin' || m === 'cold') { const y = m === 'cold' ? -0.35 : 1.0; return id === 'close' ? far(V(0.8, y + 0.3, 0.6), V(2.6, y + 2.5, 6.6), g) : far(V(-0.35, y + 0.2, 0), V(1.6, y + 3.3, 12.4), Math.min(f * 0.95, 1.9)); }
  if (m === 'gel') return id === 'gap' ? far(V(0.35, 3.35, 0.9), V(-1.0, 5.4, 5.9), g) : far(V(0.4, 3.0, 0), V(-1.6, 5.4, 13.2), Math.min(f, 1.9));
  if (S.ac === 'c172') return id === 'all' ? far(V(0, 1.4, 0), V(9.5, 4.2, -11), Math.min(f, 1.7)) : far(V(-0.1, 2.2, -2.7), V(-4.6, 4.6, -7.4), g);
  return id === 'all' ? far(V(-1, 3, 0), V(33, 10, -38), Math.min(f, 1.8)) : far(V(-1.2, 3.3, -9.2), V(-12.5, 8.8, -17.5), g);
}
let tw = null, lastMode = '';
function go(id, instant) {
  const cut0 = S.view === 'cabin' || id === 'cabin' || S.view === 'basket' || id === 'basket'; S.view = id; shadowT = 0; runAll(S.t, 0);
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', String(on)); if (on) { const s = b.closest('#camSeg'); if (s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; } });
  const c = camPose(id); camera.fov = c.fov || 36; camera.updateProjectionMatrix(); controls.maxDistance = 400; controls.minDistance = id === 'cabin' ? 0.2 : 1; controls.maxPolarAngle = Math.PI * (STUD() ? 0.62 : 0.492); CAB.visible = id === 'cabin';
  if (id === 'cabin') { const d = c.t.clone().sub(c.p).normalize(); CAB.position.copy(c.p).addScaledVector(d, 0.42); CAB.lookAt(c.p); controls.enableRotate = controls.enableZoom = controls.enablePan = false; } else controls.enableRotate = controls.enableZoom = controls.enablePan = true;
  if (instant || cut0 || lastMode !== S.mode || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; }
  else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
  lastMode = S.mode; buildViews(); if (LES) LES.refresh(); changed();
}

/* ---------- Beschriftungen ---------- */
const isM = (...m) => () => m.includes(S.mode), wp = (sd, s, f, y) => E.W[sd].pt(s, f, 1).add(V(0, y || 0.25, 0)), PT = () => DI.treat(S.pv, S.t);
label('Snow', '', C.grey, () => wp(-1, 8, 0.5), () => S.mode === 'pad' && S.pv !== 'one' && PT().p1 < 0.3, 1); label('Frost', '', C.grey, () => wp(-1, 8, 0.5), () => S.mode === 'pad' && S.pv === 'one' && PT().p1 < 0.3, 1);
label('De-icing truck', '', C.dark, () => TRK[0].g.position.clone().add(V(0, 3.9, 0)), () => S.mode === 'pad' && S.view !== 'basket' && S.view !== 'tail' && Math.abs(TRK[0].g.position.z) < 30, 4);
label('Hot Type I', '', FL.t1.col, () => TRK[0].N.clone().add(V(0, 0.7, 0)), () => S.mode === 'pad' && PT().ph === 's1', 1); label('Type IV', '', FL.t4.col, () => TRK[0].N.clone().add(V(0, 0.7, 0)), () => S.mode === 'pad' && PT().ph === 's2', 1);
label('Ice under the film', '', C.red, () => wp(-1, 9, 0.5), () => S.mode === 'pad' && PT().ice > 0.5, 1); label('Snow left', '', C.red, () => E.H[1].pt(3.6, 0.5, 1).add(V(0, 0.2, 0)), () => S.mode === 'pad' && S.pv === 'miss' && S.t > 12, 1); label('Clean side', '', C.green, () => E.H[-1].pt(3.6, 0.5, 1).add(V(0, 0.2, 0)), () => S.mode === 'pad' && S.pv === 'miss' && S.t > 14 && S.view !== 'wing', 2);
label('Coordinator', '', C.blue, () => V(24.5, 2.05, -6.5), () => S.mode === 'pad' && S.view === 'crew', 1);
const stat = () => DI.status(HOT(), minNow());
label('Protected', '', C.green, () => wp(-1, S.view === 'cabin' ? 10 : 8, 0.45), () => S.mode === 'wait' && DI.fail(HOT(), minNow()) < 0.03 && (stat() === 'go' || HOT().lo === HOT().hi && stat() === 'lim'), 1); label('Failed fluid', '', C.red, () => S.view === 'le' ? wp(-1, 9, 0.12) : wp(-1, S.view === 'cabin' ? 11 : 14.5, 0.5), () => S.mode === 'wait' && DI.fail(HOT(), minNow()) >= 0.12, 1);
label('Number 1', '', C.grey, () => V(66, 7.4, 0), () => S.mode === 'wait' && S.view === 'all', 5);
const PLL = [0, 1, 2, 3].map(i => label('', '', C.grey, () => V(LABX[0] + PLT[i].x, S.view === 'close' ? 0.98 : phone() && i % 2 ? 2.6 : 1.42, LABX[1] + (S.view === 'close' ? -0.82 : 0.86)), isM('lab'), 1));
label('Fluid film', '', C.dark, () => V(2.3, skH * 0.55, SD / 2), () => S.mode === 'skin', 2); label('Wing skin', '', C.grey, () => V(2.3, -0.25, SD / 2), () => S.mode === 'skin' || S.mode === 'cold', 3); const AIL = label('Air', '', C.blue, () => SKB.localToWorld(V(-4.0, 1.35 + 1.8 - THY(S.mode === 'cold' ? 4 : S.oat) / 900 * 3.6, 0.25)), () => S.mode === 'skin' || S.mode === 'cold', 1);
const FPL = label('Freezing point', '', C.green, () => { const v = DI.fpAt(S.fl, S.oat, HOT(), minNow()); return V(-4.0, 1.35 + 1.8 - THY(Math.min(v, S.oat - (phone() ? 26 : 10))) / 900 * 3.6, 0.25); }, () => S.mode === 'skin', 1);
label('Clear ice', '', C.red, () => V(0.6, skH + 0.05, SD / 2), () => S.mode === 'cold' && DI.cold(S.t).ice > 0.3, 1); label('Rain', '+4 °C', C.blue, () => V(1.4, 2.6, 0), () => S.mode === 'cold', 3); label('Cold fuel', '−12 °C', '#c98a12', () => V(1.6, -1.3, SD / 2), isM('cold'), 2);
const rlO = (y) => S.ac === 'c172' ? CES ? CES.pt(-1, 3, 0.5).add(V(CES.position.x, CES.position.y + y, 0)) : V(0, 2, 0) : L2W(ACF, ...E.W[-1].pt(8, 0.55, 1).toArray()).add(V(0, y, 0)), left = () => S.old ? 1 : DI.film(S.fl, DI.roll(S.ac, S.t).kt);
label('Fluid flows off', '', C.green, () => rlO(0.25), () => S.mode === 'roll' && !S.old && left() < 0.92 && left() > 0.12 && DI.roll(S.ac, S.t).rot <= 0.1, 1); label('Leading edge clean', '', C.green, () => rlO(0.25), () => S.mode === 'roll' && !S.old && left() <= 0.12, 1); label('Fluid stays', '', C.red, () => rlO(0.25), () => S.mode === 'roll' && !S.old && DI.roll(S.ac, S.t).rot > 0.1 && left() > 0.4, 1); label('Rough surface', '', C.red, () => rlO(0.25), () => S.mode === 'roll' && !!S.old, 1);
const GLL = label('Gel', '', C.amber, () => V(0.95, 3.15, GW / 2 + 0.05), () => S.mode === 'gel' && S.gv === 'dirty', 1); label('Stabiliser', '', C.dark, () => V(3.6, 4.0, GW / 2), isM('gel'), 3); label('Elevator', '', C.dark, () => { const a = ELV.rotation.z; return V(-2.9 * Math.cos(a), 3 - 2.9 * Math.sin(a) - 0.35, GW / 2); }, isM('gel'), 2); label('Commanded', '', C.blue, () => { const a = GHO.rotation.z; return V(-4.3 * Math.cos(a), 3 - 4.3 * Math.sin(a) + 0.1, GW / 2); }, () => S.mode === 'gel' && GHO.visible, 1);
const SC = { go: C.green, lim: C.amber, no: C.red, none: C.red }, SW2 = { go: 'green', lim: 'amber', no: 'red', none: 'red' };
function dynLabels() {
  if (S.mode === 'lab') { const L = LABSET(), m = minNow(); L.forEach(([f, x], i) => { const h = PLT[i].h, s = DI.status(h, m); setLabel(PLL[i], codeOf(f, x), h.none ? 'no time in the table' : h.lo === h.hi ? DI.hm(h.lo) : `${h.lo} to ${h.hi} min`, SC[s]); }); }
  if (S.mode === 'skin') { setLabel(AIL, 'Air', deg(S.oat)); const v = DI.fpAt(S.fl, S.oat, HOT(), minNow()); setLabel(FPL, 'Freezing point', deg(Math.round(v)), v > S.oat - 1.5 ? C.red : C.green); } if (S.mode === 'cold') setLabel(AIL, 'Air', '+4 °C'); if (S.mode === 'gel') { const q = DI.gel(S.gv, S.t); setLabel(GLL, q.ice > 0.5 ? 'Frozen gel' : q.sw > 0.4 ? 'Gel' : 'Dry residue', '', q.ice > 0.5 ? C.red : C.amber); }
}

for (const o of LB) { const f = o.show; o.show = () => !hush() && f(); }

/* ---------- Anzeige oben rechts, Ansage ---------- */
const deg = v => (v < 0 ? '−' : v > 0 ? '+' : '') + Math.abs(v) + ' °C';
const row = (a, b, c, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${a}</td><td class="${c || ''}">${b}</td></tr>`, hudTab = $('#hudTab'), callEl = $('#call');
const hoRange = h => h.lo === h.hi ? DI.hm(h.lo) : `${h.lo} to ${h.hi} min`;
const bar = (h, m) => { const e = mEnd(), p = v => (clamp(v / e, 0, 1) * 100).toFixed(1); return `<tr><td colspan="2" class="hbc"><div class="hb">${h.none ? `<i style="width:100%;background:${C.red}"></i>` : `<i style="width:${p(h.lo)}%;background:${C.green}"></i><i style="width:${(p(h.hi) - p(h.lo)).toFixed(1)}%;background:${C.amber}"></i><i style="flex:1;background:${C.red}"></i>`}<u style="left:${p(m)}%"></u></div></td></tr>`; };
function hudHtml() {
  if (hush()) return '';
  const m = S.mode, t = S.t;
  if (m === 'pad') { const q = PT(), bad = q.ph === 'bad'; return row('Clock', DI.clock(q.m)) + row('Step', { look: 'none yet', s1: S.pv === 'one' ? 'one step' : '1: de-icing', mv: 'to the wing tip', s2: '2: anti-icing', chk: 'check', go: 'finished', gap: 'waiting', bad: 'ice', find: 'check' }[q.ph], bad || q.ph === 'find' ? 'bad' : '') + row('Holdover clock', S.pv === 'late' || q.m < 0 || q.ph === 'look' ? 'not started' : Math.floor(q.m) + ' min', S.pv === 'late' || q.m < 0 || q.ph === 'look' ? '' : 'ok'); }
  if (m === 'wait') { const h = HOT(), mi = minNow(), s = stat(); return bar(h, mi) + row('Since start', DI.hm(Math.floor(mi)), { go: 'ok', lim: 'lim', no: 'bad', none: 'bad' }[s]) + row('Table', h.none ? 'no value' : hoRange(h), h.none ? 'bad' : 'ok') + row('Fluid', codeOf(S.fl, S.mix), '', 1) + row(WX[S.wx].n, deg(S.oat)); }
  if (m === 'lab') return row('Since start', DI.hm(Math.floor(minNow())), 'ok') + row(WX[S.wx].n, deg(S.oat));
  if (m === 'skin') { const h = HOT(), v = DI.fpAt(S.fl, S.oat, h, minNow()), d = S.oat - v; return row('Since start', DI.hm(Math.floor(minNow())), 'ok') + row('Freezing point', deg(Math.round(v))) + row('Gap to the air', Math.max(0, Math.round(d)) + ' °C', d < 1.5 ? 'bad' : 'ok') + row('Fluid', codeOf(S.fl, S.mix), '', 1); }
  if (m === 'cold') { const q = DI.cold(t); return row('Air', '+4 °C') + row('Skin', '−5 °C', 'bad') + row('Clear ice', q.ice < 0.05 ? 'none yet' : 'growing', q.ice < 0.05 ? 'ok' : 'bad'); }
  if (m === 'roll') { const r = DI.roll(S.ac, t), l = left(); return row('Speed', Math.round(r.kt) + ' kt') + row('Rotation at', DI.PL[S.ac].vr + ' kt') + row('Film left', S.old ? 'frozen on' : Math.round(l * 100) + ' %', S.old || r.rot > 0.05 && l > 0.3 ? 'bad' : 'ok'); }
  if (m === 'gel') { const q = DI.gel(S.gv, t); return row('Temperature', deg(Math.round(q.T))) + row('Commanded', Math.abs(Math.round(q.cmd)) + '°') + row('Elevator', Math.abs(Math.round(q.el)) + '°', Math.abs(q.cmd - q.el) > 2 ? 'bad' : 'ok'); }
  return '';
}
const HUDT = () => ({ pad: DI.VAR[S.pv][0], wait: 'Holdover time', lab: 'Four test plates', skin: 'Inside the film', cold: 'Cold-soaked wing', roll: DI.PL[S.ac].n + ', ' + (S.old ? 'failed fluid' : codeOf(S.fl, 100)), gel: 'Elevator gap' })[S.mode];
function updCall() {
  let h = '', c = '', x = ''; const m = S.mode, t = S.t;
  if (m === 'pad' || m === 'gel') { const L = m === 'pad' ? DI.EV[S.pv] : DI.GEV[S.gv], e = L[DI.evAt(L, t)]; h = e[1]; x = e[2]; c = e[3]; }
  if (m === 'wait') { const s = stat(), H = HOT(); h = { go: 'Protected', lim: 'Between the two times: look closely', no: 'Holdover time is over', none: 'No holdover time' }[s]; if (H.lo === H.hi && s === 'lim') h = 'Protected'; x = 'after ' + DI.hm(Math.floor(minNow())); c = SW2[s]; }
  if (m === 'lab') { const n = PLT.filter(p => p.fl && DI.fail(p.h, minNow()) > 0.5).length; h = n ? `${n} of 4 plates failed` : 'All four films work'; c = n ? 'amber' : 'green'; }
  if (m === 'skin') { const f = DI.fail(HOT(), minNow()); h = f > 0.4 ? 'Failed: snow stays on top' : f > 0.05 ? 'The first crystals grow' : S.wx === 'fzfg' || S.wx === 'fzdz' || S.wx === 'fzra' ? 'The drops mix with the film' : 'The film melts the snow'; c = f > 0.4 ? 'red' : f > 0.05 ? 'amber' : 'green'; }
  if (m === 'cold') { const q = DI.cold(t).ice; h = q < 0.05 ? 'Rain on a cold wing' : 'Rain freezes to clear ice'; c = q < 0.05 ? 'blue' : 'red'; }
  if (m === 'roll') { const r = DI.roll(S.ac, t), l = left(); h = r.kt < 5 ? 'Take-off thrust' : S.old ? r.rot > 0.4 ? 'Rough wing: lift is missing' : 'The frozen layer does not move' : r.rot > 0.1 ? l > 0.3 ? 'Rotation with fluid on the wing' : 'Rotation with a clean wing' : l < 0.9 ? 'The airflow pushes the fluid off' : 'The fluid still stays'; c = r.kt < 5 ? 'blue' : S.old || r.rot > 0.1 && l > 0.3 ? 'red' : 'green'; }
  if (hush()) h = '';
  h = h ? `<b>${h}${x && !phone() ? `: <i style="font-style:normal;font-weight:600;color:#fff">${x}</i>` : ''}</b>` : ''; if (callEl._h !== h) { callEl._h = h; callEl.innerHTML = h; } const k = h ? 'on ' + c : ''; if (callEl.className !== k) callEl.className = k;
}

/* ---------- Reiter ---------- */
const btn = (a, n, s) => `<button type="button" data-a="${a}">${n}${s ? `<small>${s}</small>` : ''}</button>`;
$('#pvSeg').innerHTML = Object.entries(DI.VAR).map(([k, v]) => btn('pv:' + k, ...v)).join(''); $('#labSeg').innerHTML = btn('lab:types', 'Four types', 'I, II, III and IV') + btn('lab:mix', 'Mixes', 'Type IV with water');
$('#skSeg').innerHTML = btn('sk:t1', 'Type I', 'Thin film') + btn('sk:t4', 'Type IV/100', 'Thick film'); $('#roSeg').innerHTML = btn('ro:a321/t4', 'A321neo, Type IV', 'Rotates at about 140 kt') + btn('ro:c172/t4', 'Cessna 172, Type IV', 'Rotates at about 55 kt') + btn('ro:a321/t1', 'A321neo, Type I', 'Leaves early') + btn('ro:a321/old', 'Failed fluid', 'Frozen on the wing');
$('#trSeg').innerHTML = btn('cold:1', 'Cold-soaked wing', 'Clear ice at +4 °C') + btn('gv:dirty', 'Dry residue', 'In front of the elevator'); $('#flSeg').innerHTML = Object.entries(FL).map(([k, f]) => btn('fl:' + k, f.n, f.s)).join(''); $('#mxSeg').innerHTML = [100, 75, 50].map(x => btn('mix:' + x, x + '/' + (100 - x))).join(''); $('#skinSeg').innerHTML = btn('skin:al', 'Metal wing', 'A321neo') + btn('skin:co', 'Composite wing', '787, A350'); $('#wxSeg').innerHTML = Object.entries(WX).map(([k, w]) => btn('wx:' + k, w.n, w.s)).join('');
const evHtml = (L, on) => { const i = DI.evAt(L, S.t); return L.map(([t, n, x], j) => `<button type="button" class="ev ${on && j === i ? 'now' : ''}" data-ev="${t}"><span>${mmss(t)}</span><b>${n}</b><small>${x}</small></button>`).join(''); };
// Tabelle der gewählten Flüssigkeit und Mischung: Zeilen Temperatur, Spalten Wetter; ein Klick wählt Spalte und Temperatur
const num = v => String(v).replace('-', '−'), hs = m => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
function hoTable() {
  const k = DI.key(S.fl, S.skin), mx = DI.mixOf(S.fl, S.mix), fr = S.wx === 'frost', q = v => S.flaps ? Math.floor(v * 0.76) : v; if (fr) { const L = DI.FROST[k][mx] || []; return `<table class="ht"><tr><th>OAT, °C</th><th>Active frost</th></tr>${L.map(([b, v], i) => { const on = S.oat >= b && (!i || S.oat < L[i - 1][0]), n = b === -60 ? 'all' : (i ? 'below ' + num(L[i - 1][0]) + ' to ' : 'down to ') + num(b); return `<tr class="${on ? 'r' : ''}"><td>${n}</td><td class="${on ? 'x' : ''}">${hs(q(v))}</td></tr>`; }).join('')}</table>`; }
  const L = DI.TAB[k][mx], CN = { fzfg: 'Fog', vls: 'Very light snow', ls: 'Light snow', ms: 'Mod. snow', fzdz: 'Drizzle', fzra: 'Light rain', csw: 'Cold wing' }; let col = DI.COL.includes(S.wx) ? S.wx : null;
  return `<table class="ht"><tr><th>OAT, °C</th>${DI.COL.map(c => `<th class="${c === col ? 'c' : ''}">${CN[c]}</th>`).join('')}</tr>${L.map((r, i) => { const on = S.oat >= r.bis && (!i || S.oat < L[i - 1].bis); return `<tr class="${on ? 'r' : ''}"><td>${r.bis === -60 ? 'below ' + num(L[i - 1].bis) : 'to ' + num(r.bis)}</td>${DI.COL.map(c => { const v = r.v[c]; return `<td class="${on && c === col && v && !HOT().none ? 'x' : c === col ? 'c' : ''}">${v ? hs(q(v[0])) + '<br>' + hs(q(v[1])) : '–'}</td>`; }).join('')}</tr>`; }).join('')}</table>`;
}
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 220 : 500)) return; lastPanel = now; const on = n => !$('[data-panel=' + n + ']').hidden;
  if (on('pad')) setHtml('#pvEv', evHtml(DI.EV[S.pv], S.mode === 'pad'));
  if (on('fluid')) { const m = S.mode; setHtml('#flNote', m === 'gel' ? `<h3 class="ar-h3">Step by step</h3><div class="evs">${evHtml(DI.GEV[S.gv], true)}</div>` : m === 'lab' ? note(WX[S.wx].n + ', ' + deg(S.oat), 'The film that turns white first has the shortest holdover time.', C.blue) : m === 'skin' ? note('Follow the freezing point', 'Each flake adds water. When freezing point and air meet, the film fails.', C.blue) : m === 'roll' ? note(S.old ? 'Nothing moves' : 'Watch the film', S.old ? 'Frozen contamination does not flow off. The wing stays rough.' : 'Thickened fluid gets thin when the airflow pulls at it.', S.old ? C.red : C.blue) : m === 'cold' ? note('Touch the wing', 'Clear ice looks like water.', C.red) : ''); }
  if (on('hold')) { const h = HOT(), s = codeOf(S.fl, S.mix); setHtml('#hoRes', h.none ? note('No holdover time', h.none, C.red) : `<div class="big" style="grid-template-columns:repeat(${h.lo === h.hi ? 2 : 3},minmax(0,1fr))"><div><b>${DI.clock(0)}</b><small>start of the last step</small></div><div><b>${DI.clock(h.lo)}</b><small>${h.lo === h.hi ? 'end' : 'shorter time ends'}, ${hs(h.lo)}</small></div>${h.lo === h.hi ? '' : `<div><b>${DI.clock(h.hi)}</b><small>longer time ends, ${hs(h.hi)}</small></div>`}</div>`); setOut('#hoTit', `Table: ${s}${S.fl === 't1' ? S.skin === 'co' ? ', composite' : ', aluminium' : ''}${S.flaps ? ', 76 %' : ''}`); setHtml('#hoTab', hoTable() + `<p class="scrcap">Hours:minutes, shorter time above, longer time below. Precipitation columns: freezing fog, snow, freezing drizzle, light freezing rain, rain on a cold-soaked wing.${S.fl === 't2' && S.wx !== 'frost' ? ' For Type II the table has one column for all snow.' : ''}</p>`); setOut('#oOut', deg(S.oat)); }
  if (on('practice')) setHtml('#prBox', prHtml());
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ev],[data-pq],[data-a]'); if (!b) return; const d = b.dataset;
  if (d.pq === 'next') prOpen((PQ.i + 1) % PRAC.length); else if (d.pq) prPick(+d.pq); else if (d.ev !== undefined) act('t:' + d.ev);
  else { const [k, v] = split(d.a); if (k === 'sk') { Object.assign(S, DEFS(), { fl: v, oat: -5, wx: 'ls' }); setMode('skin', 0, 'all', true); } else if (k === 'ro') { const [a, f] = v.split('/'); Object.assign(S, DEFS(), { ac: a, fl: f === 'old' ? 't1' : f, old: f === 'old' ? 1 : 0 }); setMode('roll', 0, 'wing', true); } else if (k === 'lab') { S.oat = -2; S.wx = v === 'mix' ? 'ls' : 'ms'; act(d.a); } else if (['fl', 'mix', 'skin', 'wx'].includes(k)) { if (S.mode !== 'wait') S.mode = 'wait'; act(d.a); } else act(d.a); } changed();
});

/* ---------- Bedienung ---------- */
$('#oSl').addEventListener('input', e => { S.mode = 'wait'; act('oat:' + e.target.value); }); $('#flapBtn').addEventListener('change', e => { S.mode = 'wait'; act('flaps:' + (e.target.checked ? 1 : 0)); });
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); }); $('#nightBtn').addEventListener('change', e => act('night:' + (e.target.checked ? 1 : 0)));
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { const m = TMAX(); if (!S.play && S.t >= m - 0.05) S.t = 0; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.t = 0; S.play = true; syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; S.t = +tSl.value; shadowT = 0; runAll(S.t, null); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  $$('.ar-side [data-a]').forEach(b => { const [k, v] = split(b.dataset.a), m = S.mode; let on; if (k === 'sk') on = m === 'skin' && S.fl === v; else if (k === 'ro') { const [a, f] = v.split('/'); on = m === 'roll' && S.ac === a && (f === 'old' ? !!S.old : !S.old && S.fl === f); } else if (k === 'cold') on = m === 'cold'; else if (['fl', 'mix', 'skin', 'wx'].includes(k)) on = String(S[k]) === v; else on = isActive(b.dataset.a); b.setAttribute('aria-pressed', String(!!on)); });
  $('#mxSeg').hidden = S.fl === 't1'; $('#skinSeg').hidden = S.fl !== 't1'; $$('#mxSeg [data-a]').forEach(b => { b.disabled = S.fl !== 't1' && !FL[S.fl].mix.includes(+split(b.dataset.a)[1]); }); $('#mxSeg').style.display = S.fl === 't1' ? 'none' : ''; $('#skinSeg').style.display = S.fl === 't1' ? '' : 'none'; if (document.activeElement !== $('#oSl')) $('#oSl').value = S.oat; $('#flapBtn').checked = !!S.flaps;
  $('#lblBtn').checked = S.labels; $('#nightBtn').checked = !!S.night; const m = TMAX(); tSl.min = 0; tSl.max = m || 1; tSl.value = S.t; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#hudT', HUDT() || ''); changed();
}
$('#specs').innerHTML = [['60 °C', 'Type I at the nozzle, at least'], ['3 min', 'step 2 follows step 1, typically'], ['10 °C / 7 °C', 'freezing point buffer: Type I / Types II, III and IV'], ['100 kt', 'rotation speed for Types II and IV, about; Type III from about 60 kt'], ['76 %', 'of the time with flaps and slats out before de-icing'], ['5 min', 'FAA: contamination check at most this long before take-off'], ['50/50: −3 °C', 'coldest table row; 75/25: −14 °C']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Grösse, hell und dunkel ---------- */
let szK = '';
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const k = w + 'x' + h; if (k === szK) return; const first = !szK; szK = k; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (PIPE) PIPE.size(w, h); PREC.u.uPx.value = h * renderer.getPixelRatio() / (2 * Math.tan(18 * DEG)); if (!first) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
const theme = () => { S.night = isDark(); wxLight(); shadowT = 0; syncUi(); };
new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
const lightK = () => { wxK = ''; wxLight(); }; cv.addEventListener('webglcontextrestored', lightK);
function step(dt, now) {
  const m = TMAX(); if (S.play && m) { S.t = Math.min(m, S.t + dt); if (S.t >= m) { S.play = false; syncUi(); } uiDirty = true; }
  runAll(S.t, dt); if (S.mode === 'pad' && S.view === 'basket' && S.play && !tw) { const c = camPose('basket'); camera.position.lerp(c.p, 0.25); controls.target.lerp(c.t, 0.25); }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
  if (!STUD() && camera.position.y < 0.35) camera.position.y = 0.35;
  const near = S.view === 'cabin' ? 0.12 : clamp(camera.position.distanceTo(controls.target) * 0.02, 0.1, 4); if (Math.abs(near - camera.near) > camera.near * 0.15) { camera.near = near; camera.updateProjectionMatrix(); }
}
function draw(now) { if (now > shadowT) { shadowT = now + 110; renderer.shadowMap.needsUpdate = true; } drawScene(); }
function ui(now) {
  if (now - lastUi > 180 || uiDirty) { lastUi = now; uiDirty = false; dynLabels(); const h = hudHtml(); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; $('#hud').classList.toggle('empty', !h); } setOut('#tOut', isMin() ? hs(Math.floor(minNow())) + ' h' : mmss(S.t)); if (document.activeElement !== tSl || S.play) tSl.value = S.t; updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); }
  updLabels(); drawPanels(now);
}
let stopLoop = false;
function tick(now) { if (stopLoop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(dt, now); draw(now); ui(now); }

/* ---------- Start ---------- */
S.night = isDark(); buildLessons(); setMode('pad', 9, 'all', false);
const TABM = { pad: ['pad'], fluid: ['lab', 'skin', 'roll', 'gel', 'cold'], hold: ['wait'] };
Rahmen.init({ onTab: n => { const same = S.tab === n; S.tab = n; const M = TABM[n]; if (n === 'practice' && !same) prOpen(PQ.i); else if (M && !same && !M.includes(S.mode)) { Object.assign(S, DEFS()); setMode(M[0], 0, null, true); } else if (n === 'lessons' && !same && curLes >= 0 && lessonItems[curLes].set.mode !== S.mode) setupLesson(curLes); changed(); syncUi(); }, onLayout: resize });
{ const e = $('.ar-fk'); if (e && !PANELS.includes(e)) PANELS.push(e); }
resize(); go('all', true); syncUi(); $('#load').classList.add('done'); setTimeout(() => $('#hint').classList.add('gone'), 9000);
if (window.ICE_STOP) stopLoop = true; else requestAnimationFrame(tick);
// Zugriff für Prüfungen: DEICE.frame(t) zeichnet genau ein Bild zur Zeit t und hält die Schleife an
window.DEICE = { S, DI, E, PQ, PRAC, go, act, openLesson, prOpen, camera, controls, setMode, load, LESSONS, lessonItems, renderer, scene, VIEWS, views, LB, camPose, mEnd, FA, still(v) { STILL = v; }, frame(t) { stopLoop = true; S.play = false; if (t !== undefined) S.t = t; runAll(S.t, 0.03); go(S.view, true); step(0, performance.now()); shadowT = 0; draw(performance.now()); changed(); ui(performance.now()); return renderer.info.render.triangles; }, step(dt, n) { stopLoop = true; for (let i = 0; i < n; i++) step(dt, performance.now()); shadowT = 0; draw(performance.now()); changed(); ui(performance.now()); }, run() { stopLoop = false; last = performance.now(); requestAnimationFrame(tick); } };
