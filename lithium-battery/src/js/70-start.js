// Start: Szene wählen, Zeit, Kameras, Beschriftungen, Anzeigen, Reiter mit Reglern und Grafik, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0, shadowT = 0;
function changed() { uiDirty = true; lastPanel = 0; }
function setW(w) { S.w = w; S.v = 3.7; S.mah = Math.round(w / 3.7 * 10) * 100; }
if (S.mah === undefined) setW(S.w);
function setMode(m, t, view, play) {
  S.mode = m; S.t = t || 0; recompute(); applyWorld(); buildViews(); S.play = !!play; const L = VIEWS[m].map(v => v[0]); go(L.includes(view) || EXTRA[view] ? view : L[0]); runAll(); shadowT = 0; changed(); syncUi();
}
// neu rechnen nach einer Änderung; t null: Zeit behalten
function restart(t) { recompute(); if (t !== null) { S.t = clamp(t, 0, tEnd()); S.play = true; } runAll(); if (S.view === 'fire' || S.view === 'dev') go(S.view); shadowT = 0; changed(); syncUi(); if (LES) LES.refresh(); }
function seek(t, play) { S.t = clamp(t, 0, tEnd()); S.play = play && S.t < tEnd() - 0.5; shadowT = 0; changed(); syncUi(); }

/* ---------- Kameras ---------- */
const VIEWS = {
  bat: [['dev', 'Open device', 'Device'], ['side', 'From the side', 'Side'], ['in', 'Inside a cell', 'Cell']],
  cab: [['all', 'Cabin', 'Cabin'], ['fire', 'At the fire', 'Fire'], ['aisle', 'In the aisle', 'Aisle'], ['front', 'Interphone', 'Phone'], ['lav', 'Lavatory', 'Lavatory']],
  deck: [['crew', 'Both pilots', 'Pilots'], ['fire', 'At the tablet', 'Tablet'], ['pilot', 'Between the pilots', 'View']],
  rule: [['bags', 'Cabin or hold', 'Bags']],
};
const EXTRA = { mech: 1 };
function buildViews() { const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode; seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.style.display = VIEWS[S.mode].length < 2 ? 'none' : ''; seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); if (LES) LES.refresh(); })); }
const phone = () => matchMedia('(max-width:820px)').matches;
function camPose(id) {
  const asp = Math.max(0.5, stage.clientWidth / Math.max(1, stage.clientHeight)), f = Math.max(phone() ? 1.12 : 1, 1.3 / asp), far = (t, p, k) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(f * (k || 1))) }), W = (X, y, z) => P(X, y, z);
  if (S.mode === 'bat') { const L = { phone: 0.8, tablet: 1.08, bank: 0.8, laptop: 1.25 }[S.dev]; if (id === 'in') return far(V(0.22, 0.72, 0), V(1.35, 1.35, 3.75)); if (id === 'side') return far(V(-0.1, 0.45, 0), V(0.5, 0.75, 4.6).multiplyScalar(L)); return far(V(-0.1 * L, 0.45, 0), V(0.35, 3.1, 4.3).multiplyScalar(L).add(V(0, 0.2, 0))); }
  if (S.mode === 'rule') return far(V(0, 0.5, 0), V(0.0, 1.5, 3.9));
  if (S.mode === 'cab') { const q = PL(), bin = S.place === 'bin';
    if (id === 'fire') return bin ? far(W(q.X + 0.05, 4.75, 0.3), W(q.X - 0.75, 5.0, -3.1)) : far(W(q.X + 0.1, 4.25, 0.25), W(q.X - 0.5, 5.15, -3.1));
    if (id === 'mech') return far(W(q.X - 0.05, 4.05, 0.5), W(q.X - 0.95, 4.95, -1.15));
    if (id === 'aisle') return { t: W(q.X, 4.55, 0.1), p: W(q.X - 4.8, 5.36, -0.08), fov: 50 };
    if (id === 'front') return far(W(13.6, 4.4, -0.05), W(12.3, 4.9, -3.4)); if (id === 'lav') return far(W(34.6, 4.1, 0.5), W(33.3, 4.9, -3.6)); return far(W(19.2, 4.3, 0), W(17.6, 6.3, -7.0)); }
  if (id === 'fire') return far(W(2.35, 4.45, -0.7), W(3.05, 4.95, -2.35)); if (id === 'pilot') return { t: W(1.6, 4.35, -0.1), p: W(3.95, 4.95, 0.02), fov: 62 }; return far(W(2.62, 4.38, -0.35), W(2.0, 4.9, -2.95));
}
let tw = null, lastMode = '';
function go(id, instant) {
  S.view = id; if (S.mode === 'cab') { setCut(id === 'aisle' ? '' : 'cab'); glassLav(id === 'lav' || id === 'all'); } else if (S.mode === 'deck') setCut(id === 'pilot' ? '' : 'deck');
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', String(on)); if (on) { const s = b.closest('#camSeg'); if (s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; } });
  const c = camPose(id); camera.fov = c.fov || 36; camera.updateProjectionMatrix(); const tb = S.mode === 'bat' || S.mode === 'rule'; controls.maxDistance = tb ? 14 : 40; controls.maxPolarAngle = tb ? Math.PI * 0.485 : Math.PI * 0.85;
  if (instant || c.fov || lastMode !== S.mode || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; }
  else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 };
  lastMode = S.mode; shadowT = 0; changed();
}

/* ---------- Beschriftungen ---------- */
const inB = () => S.mode === 'bat', inC = () => S.mode === 'cab', inD = () => S.mode === 'deck', inR = () => S.mode === 'rule', inQ = () => !!S.quiz, B = () => NOW.b, wp = p => p.clone();
const hotI = () => { const T_ = B() ? B().T : [0]; return T_.indexOf(Math.max(...T_)); };
const cl = []; for (let i = 0; i < 6; i++) cl.push(label('Cell ' + (i + 1), '', '#3d8f74', () => { const c = DEVS[S.dev].cells[i]; return V(c.c.x * K10, (c.c.y + c.h / 2) * K10 + 0.1, c.c.z * K10 + (i % 2 ? 0.18 : -0.12)); }, () => inB() && S.view !== 'in' && i < LB.DEV[S.dev].cells && !(B() && (B().ice || B().bag)), 2 + i));
const HOT = label('Hottest', '', C.fire, () => { const c = DEVS[S.dev].cells[Math.min(hotI(), DEVS[S.dev].cells.length - 1)]; return S.view === 'in' ? V(0.1, 1.55, 0.3) : V(c.c.x * K10, DEVS[S.dev].h * K10 + 0.55, c.c.z * K10); }, () => inB() && !inQ() && B() && Math.max(...B().T) > 60, 1);
label('Swollen', 'gas in the cell', C.amber, () => V(-0.2, 0.32, 0.25), () => inB() && S.view !== 'in' && S.dev !== 'bank' && B() && B().T[0] > 100 && B().on[0] === null, 1);
label('Extinguisher', 'stops the flames', C.red, () => BENCH.ext.position.clone().add(V(0, 0.25, 0)), () => inB() && BENCH.ext.visible, 1);
label('Water', 'takes the heat away', C.blue, () => BENCH.bot.position.clone().add(V(0.2, 0.5, 0)), () => inB() && BENCH.bot.visible, 1);
label('Ice', 'keeps the heat in', C.cyan, () => V(-0.7, 0.65, 0.5), () => inB() && BENCH.ice.visible, 1); label('Cover', 'keeps the heat in', C.red, () => V(-0.8, 0.6, 0.6), () => inB() && BENCH.bag.visible, 1);
const inn = (t, s, c, x, y, z, sh, pr) => label(t, s, c, () => V(x, y, z), () => inB() && S.view === 'in' && (!sh || sh()), pr);
inn('Copper', 'foil', '#c8743a', -0.98, 1.52, 0.55, null, 4); inn('Graphite', 'holds the lithium when charged', '#59616c', -0.55, 1.5, 0.3, null, 3); inn('Separator', 'plastic film with pores', '#8a94a0', 0.07, 0.3, 0.68, () => NOW.b && NOW.b.T[0] < 125, 2); inn('Separator melts', '', C.red, 0.07, 0.3, 0.68, () => NOW.b && NOW.b.T[0] >= 125, 1); inn('Metal oxide', '', '#5a4d8c', 0.55, 1.5, 0.3, null, 3); inn('Aluminium', 'foil', '#9aa5b1', 0.98, 1.52, 0.55, null, 4); inn('Short circuit', '', C.fire, 0.1, 1.05, 0.6, () => IN.arc.visible, 1);
const atH = p => () => p.position.clone().add(V(0, 0.98, 0)), hiF = () => S.view === 'mech' || inQ();
label('Firefighter', '', C.mag, atH(FF), () => inC() && !hiF() && S.t > LB.T0 - 2 && FF.visible, 2); const ASL = label('Second crew member', '', C.blue, atH(AS), () => inC() && !hiF() && AS.visible && S.t < stt('watch') + 11, 3); label('Guard', 'checks it until landing', C.blue, atH(AS), () => inC() && !hiF() && S.t >= stt('watch') + 11, 2); label('Third crew member', 'on the interphone', C.cyan, atH(CO), () => inC() && !hiF() && (during('com', S.t) || during('watch', S.t)), 3);
const FP = () => { const q = PL(); return P(q.X, q.y, q.z); }, burning = () => NOW.b && (NOW.b.fl > 0.05 || NOW.b.sm > 0.12);
label('Smoke from the bin', '', C.fire, () => P(PL().X, 5.05, 0.45), () => inC() && !inQ() && S.place === 'bin' && burning() && S.t < stt('water'), 1);
const BRN = label('Burning phone', '', C.fire, () => FP().add(V(0, 0.3, 0)), () => inC() && !inQ() && (S.place !== 'bin' || S.t > stt('water')) && burning() && S.t < stt('store'), 1);
label('Phone', 'slipped between the cushions', C.grey, () => FP().add(V(0, 0.06, 0)), () => inC() && S.place === 'mech' && !inQ() && !burning() && S.t < 20, 1);
label('Container', 'device under water', C.blue, () => TUB.position.clone().add(V(0, 0.2, 0)), () => (inC() || inD()) && TUB.visible && S.view !== 'all', 1); label('Lavatory', 'closed for passengers', C.grey, () => P(35.05, 5.5, 0.6), () => inC() && S.t > stt('store') + 12 && S.view === 'lav', 3);
label('Tablet', 'on its mount', C.fire, () => TABP.clone().add(V(0, 0.17, 0)), () => inD() && !inQ() && S.t < stt('out') + 4, 1);
const who = (p, dx) => () => p.position.clone().add(V(-0.12, 1.14, dx)); label('Fights the fire', 'captain, nearest to it', C.mag, who(CAP, -0.1), () => inD() && !inQ() && S.t > stt('fly') && S.view !== 'pilot', 2); label('Flies', 'co-pilot, on oxygen', C.blue, who(FO, 0.1), () => inD() && !inQ() && S.t > stt('fly') && S.view !== 'pilot', 2);
label('Smoke in the lungs', '', '#4a4744', () => CAP.position.clone().add(V(-0.16, 0.7, -0.1)), () => inD() && !inQ() && S.view === 'crew' && NOW.a && NOW.a.dose > 0.1, 2); label('Oxygen 100 %', '', C.blue, () => FO.position.clone().add(V(-0.15, 0.62, 0)), () => inD() && !inQ() && S.view === 'crew' && S.t > stt('mask') + 3 && S.t < stt('fly') + 6, 3);
const RLA = { cabin: label('Cabin', '', C.green, () => V(-0.95, 0.62, 0), () => inR(), 1), hold: label('Hold', '', C.red, () => V(0.98, 1.2, 0), () => inR(), 1) };
const VW = { ok: 'allowed', ask: 'with approval', no: 'not allowed' };
function dynLabels() {
  if (inB() && B()) { cl.forEach((o, i) => { const b = B(); if (i >= b.T.length) return; const on = b.on[i], x = b.T[i]; setLabel(o, 'Cell ' + (i + 1), inQ() ? '' : on !== null ? (on < 45 ? 'runaway' : 'burned out') : Math.round(x) + ' °C', on !== null ? (on < 45 ? C.red : '#4a4744') : x > 90 ? C.amber : '#3d8f74'); }); setLabel(HOT, 'Hottest cell', fmt(Math.max(...B().T)) + ' °C'); }
  if (inC()) { setLabel(ASL, 'Second crew member', during('pax', S.t) ? 'moves the passengers' : during('water', S.t) ? 'pours water' : ''); setLabel(BRN, S.place === 'bin' ? 'Burning power bank' : 'Burning phone', ''); }
  if (inR()) for (const k in RLA) { const r = LB.rule(S.item, S.w, k, S.cnt); setLabel(RLA[k], k === 'cabin' ? 'Cabin' : 'Hold', inQ() ? '' : VW[r.v], inQ() ? C.grey : VC[r.v]); }
}

/* ---------- Ereignisse, Anzeige oben rechts, Ansage ---------- */
const DON = { halon: ['Extinguisher', 'The flames go out, the heat stays'], water: ['Water', 'The cells cool down'], glass: ['One glass of water', 'It is used up quickly'], ice: ['Ice', 'The heat stays inside'], cover: ['Covered', 'The heat stays inside'], dunk: ['Under water', 'Cold at once'] };
let evK = '', evL = [];
function events() {
  if (inR()) return []; const k = (inB() ? batKey : scKey) + S.mode; if (k === evK) return evL; evK = k; const E_ = [];
  if (inB()) { E_.push([0, { short: 'A defect inside cell 1', crush: 'The device is crushed', over: 'Cell 1 is overcharged' }[S.trig], 'Outside there is nothing to see yet', 'blue']); const v = BT.S.find(q => q.T[0] > 90 && BT.on[0] !== null && q.t < BT.on[0]); if (v) E_.push([v.t, 'Cell 1 heats itself', 'From about 90 °C', 'amber']); BT.on.map((t, i) => [t, i]).filter(q => q[0] !== null).sort((a, b) => a[0] - b[0]).forEach(([t, i]) => E_.push([t, 'Cell ' + (i + 1) + ' in runaway', i ? 'Lit by the heat of its neighbour' : 'Smoke, then flames', 'red'])); S.does.forEach(([t, a]) => E_.push([t, ...DON[a], a === 'ice' || a === 'cover' ? 'red' : 'blue'])); if (BT.cool && BT.cool < 300 && BT.lost) E_.push([BT.cool, 'Cold', BT.lost < BT.n ? BT.n - BT.lost + ' of ' + BT.n + ' cells saved' : 'All cells are burned', BT.lost < BT.n ? 'green' : 'amber']); }
  else { const c = inC(); E_.push([0, 'Normal flight', c ? (S.place === 'mech' ? 'A phone has slipped into the seat' : '') : 'Tablet on its mount', 'blue']); E_.push([20, c ? { seat: 'A phone burns on a seat', bin: 'Smoke from a bin', mech: 'The seat has crushed the phone' }[S.place] : 'The tablet smokes', '', 'red']); for (const q of LB.listOf(S.mode)) if (S.st[q.k] !== undefined && q.k !== S.no) { const n = stepName(S.mode, q); E_.push([S.st[q.k], n.n, n.s, q.k === 'store' || q.k === 'watch' || q.k === 'air' ? 'green' : 'blue']); } if (c && !S.auto && !Object.keys(S.st).length && !TR.on) R.B.on.map(t => t).forEach((t, i) => { if (t !== null && i) E_.push([t + R.t1, 'Cell ' + (i + 1) + ' in runaway', 'Nobody cools it', 'red']); }); }
  return evL = E_.sort((a, b) => a[0] - b[0]);
}
const evAt = t => { let r = null; for (const e of events()) if (t >= e[0] - 0.01) r = e; return r || events()[0]; };
const row = (a, b, c) => `<tr><td>${a}</td><td class="${c || ''}">${b}</td></tr>`, hudTab = $('#hudTab'), callEl = $('#call');
function hudHtml() {
  if (inR()) { const r = NOW.r || LB.rule(S.item, S.w, S.where, S.cnt); return row('Energy', S.item === 'ecig' ? 'small' : S.w.toFixed(S.w < 10 ? 1 : 0) + ' Wh') + row('Place', S.where === 'cabin' ? 'Cabin' : 'Hold') + row('Result', VW[r.v], r.v === 'no' ? 'bad' : r.v === 'ok' ? 'ok' : ''); }
  const b = B(), m = Math.max(...b.T); if (inB()) return row('Time', mmss(S.t)) + row('Hottest cell', fmt(m) + ' °C', m > 90 ? 'bad' : '') + row('Cells burned', b.lost + ' of ' + BT.n, b.lost ? 'bad' : 'ok') + row('Energy', LB.DEV[S.dev].wh * S.soc / 100 > 10 ? Math.round(LB.DEV[S.dev].wh * S.soc / 100) + ' Wh' : (LB.DEV[S.dev].wh * S.soc / 100).toFixed(1) + ' Wh');
  const a = NOW.a, v = LB.vis(a.a); return row('Since the start', NOW.cc < 20 ? '–' : mmss(NOW.cc - 20)) + row('View', v >= 30 ? 'clear' : v.toFixed(v < 5 ? 1 : 0) + ' m', v < 4 ? 'bad' : '') + row('Hottest cell', fmt(m) + ' °C', m > 90 ? 'bad' : '') + row('Cells burned', b.lost + ' of ' + R.B.n, b.lost ? 'bad' : 'ok') + (inD() ? row('Smoke breathed in', a.dose < 0.01 ? 'none' : Math.round(a.dose * 100) + ' %', a.dose > 0.25 ? 'bad' : '') : '');
}
function updCall() { const e = inR() || inQ() ? null : evAt(S.t), h = e ? `<small>${inB() ? mmss(e[0]) : e[0] < 20 ? 'Before' : '+' + mmss(R.clk(e[0]) - 20)}</small><b>${e[1]}</b>` : ''; if (callEl._h !== h) { callEl._h = h; callEl.innerHTML = h; callEl.className = h ? 'on ' + e[3] : ''; } }

/* ---------- Reiter ---------- */
const box3 = (b, s, bad) => `<div class="${bad ? 'bad' : ''}"><b>${b}</b><small>${s}</small></div>`, note = (t, x, c) => `<div class="stg" style="--c:${c}"><b>${t}</b><span>${x}</span></div>`;
const evl = id => setHtml(id, events().map(e => `<button type="button" class="ev${evAt(S.t) === e ? ' now' : ''}" data-go="${e[0]}"><span>${inB() ? mmss(e[0]) : e[0] < 20 ? '' : '+' + mmss(R.clk(e[0]) - 20)}</span><b>${e[1]}</b><small>${e[2]}</small></button>`).join(''));
function setOut(id, v) { const e = $(id); if (e && e.textContent !== v) e.textContent = v; }
function setHtml(el, h) { el = $(el); if (el && el._h !== h) { el._h = h; el.innerHTML = h; } }
const cssv = n => getComputedStyle(document.body).getPropertyValue(n).trim() || '#888', CCOL = ['#e8590c', '#1d6fe0', '#0e9f8e', '#8b5cf6', '#d6246e', '#b98900'];
function chart() {
  const c = $('#batCv'), g = c.getContext('2d'), w = 640, h = 330, x0 = 58, x1 = 624, y0 = 292, y1 = 20, Tm = 300, X = t => x0 + t / Tm * (x1 - x0), Y = v => y0 - Math.min(v, 900) / 900 * (y0 - y1); g.clearRect(0, 0, w, h); g.font = '600 18px ' + FONT; g.lineWidth = 1.5;
  g.fillStyle = cssv('--ar-muted'); g.strokeStyle = cssv('--ar-border'); for (let v = 0; v <= 900; v += 300) { g.beginPath(); g.moveTo(x0, Y(v)); g.lineTo(x1, Y(v)); g.stroke(); g.textAlign = 'right'; g.fillText(v, x0 - 8, Y(v) + 6); } g.textAlign = 'center'; for (let t = 0; t <= Tm; t += 60) g.fillText(t ? t / 60 + (t === 60 ? ' min' : '') : '0', X(t), 318);
  g.setLineDash([6, 5]); g.strokeStyle = '#e0364b'; g.beginPath(); g.moveTo(x0, Y(LB.T_RUN)); g.lineTo(x1, Y(LB.T_RUN)); g.stroke(); g.setLineDash([]);
  for (const [t] of S.does) { g.strokeStyle = C.blue; g.lineWidth = 3; g.beginPath(); g.moveTo(X(t), y0); g.lineTo(X(t), y1); g.stroke(); }
  for (let i = BT.n - 1; i >= 0; i--) { g.strokeStyle = CCOL[i]; g.lineWidth = 3.5; g.lineJoin = 'round'; g.beginPath(); let f = 1; for (const q of BT.S) { if (q.t > Tm) break; g[f ? 'moveTo' : 'lineTo'](X(q.t), Y(q.T[i])); f = 0; } g.stroke(); }
  g.strokeStyle = cssv('--ar-text'); g.lineWidth = 2; g.beginPath(); g.moveTo(X(S.t), y0); g.lineTo(X(S.t), y1); g.stroke();
  setHtml('#batLeg', BT.on.map((_, i) => `<span><i style="--c:${CCOL[i]}"></i>Cell ${i + 1}</span>`).join('') + '<span><i class="th" style="--c:#e0364b"></i>Runaway limit</span>' + (S.does.length ? '<span><i style="--c:#1d6fe0"></i>Your action</span>' : ''));
}
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 250 : 500)) return; lastPanel = now; const vis = n => !$('[data-panel=' + n + ']').hidden;
  if (vis('bat') && inB()) { chart(); evl('#batEv'); setHtml('#batBig', box3(BT.lost + ' of ' + BT.n, 'cells burn in the end', BT.lost > 1) + box3(fmt(BT.tm) + ' °C', 'highest temperature') + box3(BT.cool === null ? '> 15 min' : BT.lost || BT.tm > 50 ? mmss(BT.cool) : '–', 'until all are below 50 °C')); }
  if (vis('cab') || vis('deck')) trainUi(); if (vis('cab') && inC()) evl('#cabEv'); if (vis('deck') && inD()) evl('#deckEv');
  if (vis('rule') && inR()) { const r = LB.rule(S.item, S.w, S.where, S.cnt); setHtml('#ruNote', note({ ok: 'Allowed', ask: 'Only with approval', no: 'Not allowed' }[r.v], r.t, VC[r.v])); }
}

/* ---------- Bedienung ---------- */
const segs = (sel, f) => $$(sel + ' [data-v]').forEach(b => b.addEventListener('click', () => { f(b.dataset.v); syncUi(); }));
segs('#devSeg', v => act('dev:' + v)); segs('#trigSeg', v => act('trig:' + v)); segs('#doSeg', v => act('do:' + v)); segs('#placeSeg', v => { trainOff(); act('place:' + v); }); segs('#itemSeg', v => act('item:' + v)); segs('#whSeg', v => act('where:' + v)); segs('#cntSeg', v => act('cnt:' + v)); segs('#voltSeg', v => { S.v = +v; S.w = LB.wh(S.mah, S.v); syncUi(); });
$('#socSl').addEventListener('input', e => { S.soc = +e.target.value; restart(null); }); $('#mahSl').addEventListener('input', e => { S.mah = +e.target.value; S.w = LB.wh(S.mah, S.v); syncUi(); });
$('#batNew').addEventListener('click', () => { S.does = []; restart(0); });
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); }); $('#nightBtn').addEventListener('change', e => { S.night = e.target.checked; lightMode(); shadowT = 0; changed(); });
for (const id of ['#batEv', '#cabEv', '#deckEv']) $(id).addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) seek(+b.dataset.go, true); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.t >= tEnd() - 0.05) S.t = 0; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => seek(0, true)); $('#rateBtn').addEventListener('click', () => { const L = [1, 3, 8]; S.rate = L[(L.indexOf(S.rate) + 1) % 3]; syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; S.t = +tSl.value; shadowT = 0; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  const pr = (sel, v) => $$(sel + ' [data-v]').forEach(b => { const on = b.dataset.v === String(v); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
  pr('#devSeg', S.dev); pr('#trigSeg', S.trig); pr('#placeSeg', S.place); pr('#itemSeg', S.item); pr('#whSeg', S.where); pr('#cntSeg', S.cnt); pr('#voltSeg', S.v); $$('#doSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', String(S.does.some(a => a[1] === b.dataset.v))));
  const sv = (id, v, o) => { const e = $(id); if (document.activeElement !== e) e.value = v; setOut(id + 'Out', o); }; sv('#socSl', S.soc, S.soc + ' %'); sv('#mahSl', S.mah, fmt(S.mah) + ' mAh'); setOut('#whOut', S.w.toFixed(1).replace(/\.0$/, '') + ' Wh'); $('#whBox').hidden = S.item === 'ecig'; $('#cntBox').hidden = !(S.item === 'bank' || S.item === 'spare');
  $('#lblBtn').checked = S.labels; $('#nightBtn').checked = S.night; tSl.max = tEnd(); tSl.value = S.t; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate);
  $('#timebar').style.visibility = inR() || inQ() ? 'hidden' : ''; setOut('#hudT', inB() ? LB.DEV[S.dev].n + ', ' + S.soc + ' % charged' : inC() ? 'Cabin' : inD() ? 'Cockpit' : LB.ITEM[S.item].n); trainUi(); changed();
}
$('#specs').innerHTML = [['≈ ' + LB.T_RUN + ' °C', 'the cell can no longer be stopped'], ['up to 600 °C', 'and more in the fire'], ['Halon, then water', 'flames first, then the heat'], ['10–15 min', 'wait before you move it'], ['8–10 min', 'hidden fire out of control'], ['100 / 160 Wh', 'free / with approval'], ['2 power banks', 'per passenger, cabin only']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Grösse, hell und dunkel ---------- */
let szK = '';
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const k = w + 'x' + h; if (k === szK) return; const first = !szK; szK = k; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (PIPE) PIPE.size(w, h); if (!first) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
const theme = () => { S.night = isDark(); lightMode(); shadowT = 0; syncUi(); };
new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0; S.wall = 0;
function step(dt, now) {
  S.wall += dt; if (S.play) { if (!inR()) S.t = Math.min(tEnd(), S.t + dt * S.rate); if (!inR() && S.t >= tEnd()) { S.play = false; syncUi(); } uiDirty = true; } runAll();
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
}
function draw(now) { if (now > shadowT) { shadowT = now + (S.play || inR() ? 90 : 400); renderer.shadowMap.needsUpdate = true; } drawScene(); }
function ui(now) {
  if (now - lastUi > 180 || uiDirty) { lastUi = now; uiDirty = false; dynLabels(); const h = hudHtml(); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; } setOut('#hudCap', inR() ? '' : evAt(S.t)[2]); setOut('#tOut', inB() ? mmss(S.t) : mmss(R ? R.clk(S.t) : 0)); if (document.activeElement !== tSl || S.play) tSl.value = S.t; updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); }
  updLabels(); drawPanels(now);
}
let stopLoop = false;
function tick(now) { if (stopLoop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(dt, now); draw(now); ui(now); }

/* ---------- Start ---------- */
S.night = isDark(); buildLessons(); S.rate = 3; setMode('bat', 0, 'dev', true);
const TABM = { bat: 1, cab: 1, deck: 1, rule: 1 };
let tabWas = 'lessons';
Rahmen.init({ onTab: n => { const from = tabWas; S.tab = tabWas = n; if (n === 'lessons' && from !== n && curLes >= 0) setupLesson(curLes); if (n === 'practice') { if (!QZ.on) newQuestion(); } else { const q = QZ.on; quizOff(); if (TABM[n] && (S.mode !== n || q)) { Object.assign(S, DEF, { does: [], st: {}, rate: n === 'bat' ? 3 : 1 }); setW(DEF.w); trainOff(); setMode(n, n === 'cab' || n === 'deck' ? 16 : 0, null, true); } else if (q) setMode(S.mode, S.t, S.view, true); } changed(); }, onLayout: resize });
resize(); go('dev', true); syncUi(); $('#load').classList.add('done'); setTimeout(() => $('#hint').classList.add('gone'), 9000);
requestAnimationFrame(tick);
window.LBF = { S, LB, E, get R() { return R; }, get BT() { return BT; }, get NOW() { return NOW; }, go, act, LES, camera, controls, setMode, restart, seek, doTask, newTrain, newQuestion, answer, LESSONS, renderer, PIPE, scene, FF, AS, CO, CAP, FO, STK, VU, events, frame(t) { stopLoop = true; if (t !== undefined) S.t = t; if (tw) { camera.position.copy(tw.p1); controls.target.copy(tw.t1); tw = null; } S.play = false; S.wall += 3.3; step(0, performance.now()); shadowT = 0; draw(performance.now()); uiDirty = true; lastPanel = 0; ui(performance.now()); return renderer.info.render.triangles; }, loop(on) { stopLoop = !on; if (on) { last = performance.now(); requestAnimationFrame(tick); } } };
