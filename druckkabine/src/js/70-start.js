// Start: Teil wählen, Zeit, Kameras, Anzeigen (oben rechts, Verläufe, Ereignisse), Bedienung, hell/dunkel, Grösse, Bildschleife.

/* ---------- Läufe (gerechnet beim ersten Aufruf) ---------- */
const RUNS = {};
const pressRun = k => RUNS['p' + k] || (RUNS['p' + k] = R.pressRun(k));
const decoRun = k => RUNS['d' + k] || (RUNS['d' + k] = R.decoRun(k));
const OXY_T = { pax: 900, crew: 30 };
const runT = () => S.mode === 'press' ? pressRun(S.press).T : S.mode === 'deco' ? decoRun(S.deco).T : S.mode === 'oxy' ? OXY_T[S.oxy] : 0;
// Wie schnell die Zeit läuft (Sekunden im Modell je Sekunde): langweilige Teile schneller
function speed() {
  if (S.mode === 'press') return S.press === 'normal' ? 40 : S.press === 'closed' ? 3 : 6;
  if (S.mode === 'deco') { const d = decoRun(S.deco), t = S.t; if (S.deco === 'slow') return t < d.tDesc + 5 ? 3 : 8; return t > R.T0 - 3 && t < R.T0 + 18 ? 1 : t < R.T0 ? 2 : 8; }
  if (S.mode === 'oxy') return S.oxy === 'pax' ? (S.t < 12 ? 1 : 30) : 1;
  return 1;
}
let uiDirty = true, lastPanel = 0, cur = null;
function setMode(m, t, view) {
  S.mode = m || S.mode;
  const hyp = S.mode === 'hyp';
  ACF.visible = !hyp; HYP.visible = hyp;
  setSkin(S.mode === 'oxy' ? 0.12 : 0.16);
  buildViews(); setTime(t || 0); placeAll(0); go(view || 'all');
  evBuilt = null; changed();
}
function setTime(t) { S.t = clamp(t, 0, runT()); changed(); }
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }

/* ---------- Zustand zum Zeitpunkt ---------- */
function state() {
  if (S.mode === 'press') { const r = pressRun(S.press), p = R.at(r.run, S.t); return { k: 'press', r, p }; }
  if (S.mode === 'deco') { const d = decoRun(S.deco), p = R.at(d.run, S.t); return { k: 'deco', d, p }; }
  return { k: S.mode };
}

/* ---------- Kameras ---------- */
const VIEWS = {
  press: [['all', 'Whole aircraft', 'All'], ['packs', 'Packs and risers', 'Packs'], ['ofv', 'Outflow valve', 'Valve'], ['aft', 'Safety valves', 'Safety'], ['neg', 'Negative relief valve', 'Neg.'], ['cabin', 'Inside the cabin', 'Cabin']],
  deco: [['all', 'Whole aircraft', 'All'], ['cabin', 'Inside the cabin', 'Cabin'], ['out', 'The hole from outside', 'Hole']],
  oxy: [['row', 'Seat row', 'Row'], ['gen', 'Generator', 'Gen.'], ['cockpit', 'Cockpit', 'Cockpit'], ['mask', 'Crew mask', 'Mask']],
  hyp: [['all', 'Air samples', 'Air'], ['bag', 'Sealed bag', 'Bag']],
};
function buildViews() {
  const L = VIEWS[S.mode], key = S.mode;
  const seg = $('#camSeg'); if (seg._k === key) return; seg._k = key;
  seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
const phone = () => matchMedia('(max-width:820px)').matches;
function decoHole() { return holeInfo(DECO_KIND[S.deco]); }
const DECO_KIND = { slow: 'seal', rapid: 'window', explosive: 'door' };
function camPose(id) {
  const f = !phone() ? Math.max(1, 1.2 / Math.max(0.5, camera.aspect)) : S.mode === 'hyp' && id === 'all' ? 1.6 : (id === 'all' && S.mode !== 'oxy') ? 0.95 : 1.35, far = (t, p) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(f)) });
  if (S.mode === 'hyp') { const c = HYP.position; if (id === 'bag') return far(c.clone().add(V(3.45, -0.35, 0)), c.clone().add(V(5.6, 0.45, 2.7))); return far(c.clone().add(V(phone() ? 1.2 : 1.15, -0.25, 0)), c.clone().add(V(phone() ? 1.4 : 1.25, 1.9, 8.8))); }
  if (S.mode === 'oxy') {
    const r = MASKS.rows[GEN.row];
    if (id === 'gen') { const g = GEN.g.position; return far(g.clone(), g.clone().add(V(0.55, -0.3, 0.95))); }
    if (id === 'cockpit') return far(P(2.7, 4.5, -0.42), P(3.95, 5.1, 0.02));
    if (id === 'mask') { const h = CREW.masks[0].head; return far(h.clone().add(V(0.05, -0.1, 0)), h.clone().add(V(0.6, 0.14, 0.4))); }
    return far(P(r.X + 0.2, 4.38, r.sd * 0.78), P(r.X + 0.05, 5.2, -r.sd * 0.3).add(V(1.3, 0, 0)));
  }
  if (S.mode === 'deco') {
    const h = decoHole(), side = Math.sign(h.n.z) || -1;
    if (id === 'cabin') { if (S.deco === 'explosive') return far(P(29.6, 3.5, 0), P(21, 4.95, -0.25 * side)); return far(h.p.clone(), P(Math.max(5.6, h.X - 6.5), 4.9, -side * 0.25)); }
    if (id === 'out') return far(h.p.clone(), h.p.clone().addScaledVector(h.n, 6).add(V(2.5, 1.6, 0)));
    return far(P(20.5, 3.4, 0), P(1, 20, side * 56));
  }
  if (id === 'packs') return far(P(15.8, 3.0, 0), P(9.2, 6.3, -9.6));
  if (id === 'ofv') return far(OFV.p.clone(), OFV.p.clone().addScaledVector(OFV.n, 2.8).add(V(0.4, -1.1, 0)));
  if (id === 'aft') return far(P(38.9, 4.5, 0), P(36.9, 4.85, -0.55)); // näher: weiter hinten verdeckte die hintere Kabinenwand die Ventile
  if (id === 'neg') return far(NEG.p.clone(), NEG.p.clone().addScaledVector(NEG.n, 2.4).add(V(1.2, -0.9, 0)));
  if (id === 'cabin') return far(P(26, 4.3, 0), P(10.6, 4.98, 0.12));
  // narrow picture (small laptop): aircraft a little lower, so that the table at the top right covers less of it
  const up = V(0, Math.max(0, f - 1) * 26, 0);
  return far(P(20.5, 3.4, 0).add(up), P(1, 20, -56).add(up));
}
let tw = null;
function go(id, instant) {
  // Cockpit und Maske zeigen die Besatzung, Reihe und Generator die Kabine
  if (S.mode === 'oxy') { const w = id === 'cockpit' || id === 'mask' ? 'crew' : 'pax'; if (w !== S.oxy) { S.oxy = w; S.t = w === 'crew' ? 8 : 12; } }
  S.view = id; const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  controls.minDistance = S.mode === 'oxy' || S.mode === 'hyp' ? 0.15 : 0.3;
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
}

/* ---------- Beschriftungen im Bild ---------- */
const inMode = (...m) => () => m.includes(S.mode);
const pressLike = () => S.mode === 'press' || S.mode === 'deco';
label('Packs', 'air conditioning', C.air, () => P(16.3, 1.95, 0.95), pressLike, 2);
label('Riser', 'up the side wall', C.air, () => P(15.22, 4.5, 1.74), inMode('press'), 6);
label('Distribution duct', 'air out over the seats', C.air, () => P(23, 5.72, 0.5), inMode('press'), 5);
label('Bleed air', 'from the engine', '#e8443a', () => P(18.7, 2.95, -5.7), inMode('press'), 6);
label('Outflow valve', '', C.cab, () => OFV.p.clone().addScaledVector(OFV.n, 0.1), pressLike, 1);
label('Safety valves', 'positive relief', '#e0364b', () => P(38.9, midY(38.4) + 0.75, 0), inMode('press'), 3);
label('Negative relief valve', '', '#f2a516', () => NEG.p.clone().addScaledVector(NEG.n, 0.08), inMode('press'), 4);
label('Aft pressure bulkhead', '', '#8fa3b5', () => P(38.5, E.fTop(38.4) - 0.2, 0), () => S.mode === 'press' && S.view !== 'aft', 7);
label('Forward pressure bulkhead', '', '#8fa3b5', () => P(1.15, 3.35, 0), () => S.mode === 'press' && S.view === 'all', 8);
label('Crew oxygen', 'cylinder', C.o2, () => P(6.6, 2.2, -1.15), () => S.mode === 'press' && S.view === 'all' || S.mode === 'oxy' && S.oxy === 'crew' && S.view === 'cockpit', 7);
const HOLE_LB = label('Hole', '', C.jet, () => decoHole().p, () => S.mode === 'deco' && S.t >= R.T0, 1);
const GEN_LB = label('Oxygen generator', 'sodium chlorate core', C.o2, () => GEN.g.position.clone().add(V(0, 0.06, 0)), () => S.mode === 'oxy' && S.oxy === 'pax', 1);
label('Firing pin', 'pulled by the mask', '#d6246e', () => GEN.g.position.clone().add(V(0.135, -0.05, 0)), () => S.mode === 'oxy' && S.oxy === 'pax' && S.view === 'gen', 2);
label('Reservoir bag', 'may not inflate', C.mask, () => { const m = MASKS.items[GEN.row * 3]; return P(m.r.X + 0.35, 4.32, m.r.sd * 0.48); }, () => S.mode === 'oxy' && S.oxy === 'pax' && S.t > 6, 3);
label('Quick-donning mask', 'harness inflates', '#d8262e', () => CREW.masks[0].m.position, () => S.mode === 'oxy' && S.oxy === 'crew', 1);
const HB = [label('Sea level', '', '#8aa0c4', () => HYP.position.clone().add(V(-1.25, 0.95, 0)), inMode('hyp'), 1), label('', '', '#d6246e', () => HYP.position.clone().add(V(1.25, 0.95, 0)), inMode('hyp'), 1), label('Sealed at sea level', '', '#d6246e', () => HYP.position.clone().add(V(3.55, 0.3, 0)), inMode('hyp'), 2)];

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab');
function row(n, a, bad, mi) { return `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`; }
const sgn = v => (v > 0.5 ? '+' : v < -0.5 ? '−' : '') + (Math.abs(v) >= 20000 ? fmt(Math.round(Math.abs(v) / 1000)) + 'k' : fmt(Math.round(Math.abs(v) / 10) * 10));
function hudHtml(st) {
  if (st.k === 'press' || st.k === 'deco') {
    const p = st.p, tu = R.tuc(p.ca);
    let h = row('Aircraft', ft(p.h)) + row('Cabin altitude', ft(p.ca), p.ca > 10000) + row('Differential', f1(p.dp) + ' psi', p.dp > 8.45 || p.dp < -0.2) + row('Cabin rate', sgn(p.vs) + ' ft/min', Math.abs(p.vs) > 2000, 1);
    if (st.k === 'press') h += row('Outflow valve', Math.round(p.ofv * 100) + ' % open', 0, 1) + row('Safety valves', p.relief > 0.02 ? 'open' : p.neg > 0.02 ? 'neg. relief open' : 'closed', p.relief > 0.02 || p.neg > 0.02, 1) + row('Packs', p.packs > 0.9 ? 'two' : p.packs > 0.4 ? 'one' : 'off', p.packs < 0.4, 1);
    else h += row('Cabin temperature', Math.round(p.T) + ' °C', p.T < 5, 1) + row('TUC at this cabin alt.', tu.s === Infinity ? '—' : tu.txt, tu.s < 300);
    return h;
  }
  if (st.k === 'oxy') {
    if (S.oxy === 'pax') { const o = oxyPax(); return row('Masks', o.drop > 0.99 ? 'down' : o.drop > 0 ? 'dropping' : 'stowed') + row('Generator', o.on ? 'running' : o.burn >= 1 ? 'used up' : 'not started', 0) + row('Time left', o.on ? mmss((1 - o.burn) * 900) : '—', 0, 1) + row('Shell temperature', o.on ? 'up to 260 °C' : '—', o.on, 1); }
    const c = oxyCrew(), reg = REG[S.reg];
    return row('Mask', c.on >= 1 ? 'on, sealed' : c.on > 0 ? 'donning' : 'stowed', c.on < 1 && S.t > 0.5) + row('Regulator', reg.n) + row('Breathes', reg.mix) + row('Pressure in mask', reg.press, 0, 1) + row('Time to don', S.t < 5 ? f1(Math.min(S.t, 5)) + ' s' : 'under 5 s', 0, 1);
  }
  if (st.k === 'hyp') { const y = hypVals(); return row('Altitude', ft(S.hAlt)) + row('Pressure', fmt(y.p) + ' hPa') + row('O₂ partial pressure', fmt(y.ppo2) + ' mmHg', 0, 1) + row('In the alveoli', fmt(y.pa) + ' mmHg', y.pa < 55) + row('Saturation', Math.round(y.sat) + ' %', y.sat < 88) + row('TUC', y.tuc.s === Infinity ? 'no limit' : y.tuc.txt, y.tuc.s < 600); }
  return '';
}
const REG = {
  n: { n: 'N · diluted', mix: 'oxygen + cabin air', press: 'demand', cap: 'Normal: the regulator mixes oxygen with cabin air, the higher the cabin the more oxygen. Saves oxygen. Not for smoke.' },
  100: { n: '100 %', mix: '100 % oxygen', press: 'demand', cap: '100 %: pure oxygen on demand. Use after a decompression and against smoke or fumes.' },
  emer: { n: 'EMERGENCY', mix: '100 % oxygen', press: 'overpressure', cap: 'EMERGENCY: pure oxygen with a slight overpressure. Pushes smoke out of mask and goggles; helps at very high cabin altitude.' },
};
function oxyPax() { const t = S.t, drop = smooth(t, 0, 1.4), pull = smooth(t, 3.2, 5.2), on = t >= 5.2 && t < 5.2 + 900 * 0.99, burn = clamp((t - 5.2) / 880, 0, 1), bag = on ? 0.4 + 0.3 * Math.sin(t * 2.4) * (S.t < 12 ? 1 : 0.4) + 0.3 : 0; return { drop, pull, on, burn, bag, pin: smooth(t, 4.6, 5.4) }; }
function oxyCrew() { const t = S.t; return { on: smooth(t, 0.6, 4.4), inflate: t > 0.6 && t < 4.6 ? 1 : 0 }; }
function hypVals() { const fio2 = S.breathe === 'o2' ? 1 : 0.21, p = R.pAt(S.hAlt), pa = R.pAO2(S.hAlt, fio2), eq = fio2 < 0.99 || pa < 0.5 ? S.hAlt : R.eqAlt(pa); /* mit Luft ist die gleichwertige Höhe die Höhe selbst (eqAlt endet bei pA = 0 um 34,000 ft) */ return { p, ppo2: R.mmHg(p) * fio2, pa, eq, sat: R.spo2(eq), tuc: R.tuc(eq), st: R.stage(eq), gas: R.gasX(S.hAlt) }; }

/* ---------- Anzeige der Druckregelung (wie auf dem Systembild im Cockpit) ---------- */
const eic = $('#eicas');
function drawEicas(p) {
  const g = eic.getContext('2d'), W = eic.width, H = eic.height; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#05080c'; g.fillRect(0, 0, W, H);
  const grn = '#3ee07a', amb = '#ffc233', red = '#ff5a5f', wht = '#e8eef7', cy = '#5fd3ff';
  g.font = `700 17px ${FONT}`; g.textAlign = 'left'; g.fillStyle = cy; g.fillText('CABIN', 18, 28);
  const cells = [['CAB ALT', fmt(Math.round(p.ca / 50) * 50), p.ca > 10000 ? red : p.ca > 8700 ? amb : grn, 'FT'], ['RATE', sgn(Math.round(p.vs / 50) * 50), Math.abs(p.vs) > 2000 ? amb : grn, 'FPM'], ['ΔP', f1(p.dp), p.dp > 8.45 || p.dp < -0.2 ? amb : grn, 'PSI']];
  cells.forEach(([n, v, c, u], i) => { const x = 18 + i * 120; g.fillStyle = wht; g.font = `600 13px ${FONT}`; g.fillText(n, x, 62); g.fillStyle = c; g.font = `700 26px ${FONT}`; g.fillText(v, x, 94); g.fillStyle = cy; g.font = `600 11px ${FONT}`; g.fillText(u, x, 112); });
  // Ausflussventil: Bogen 0 … 100 %
  const cx = W - 70, cyy = 92, r = 44, a0 = Math.PI * 0.85, a1 = Math.PI * 2.15, a = a0 + (a1 - a0) * clamp(p.ofv, 0, 1);
  g.strokeStyle = wht; g.lineWidth = 3; g.beginPath(); g.arc(cx, cyy, r, a0, a1); g.stroke();
  g.strokeStyle = grn; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, cyy); g.lineTo(cx + Math.cos(a) * (r - 4), cyy + Math.sin(a) * (r - 4)); g.stroke();
  g.fillStyle = wht; g.font = `600 12px ${FONT}`; g.textAlign = 'center'; g.fillText('OUTFLOW', cx, cyy + 30); g.fillText(Math.round(p.ofv * 100) + ' %', cx, cyy + 46); g.fillText('CL', cx - r + 4, cyy + r - 6); g.fillText('OP', cx + r - 4, cyy + r - 6);
  g.textAlign = 'left';
  const msgs = [];
  if (p.ca > 10000) msgs.push([red, 'CABIN ALTITUDE']);
  if (p.relief > 0.02) msgs.push([amb, 'SAFETY VALVE OPEN']);
  if (p.neg > 0.02) msgs.push([amb, 'NEG RELIEF OPEN']);
  if (p.packs < 0.4) msgs.push([amb, 'PACKS FAIL']);
  if (!msgs.length) msgs.push([grn, 'LFE 1400  AUTO']);
  msgs.slice(0, 2).forEach(([c, m], i) => { g.fillStyle = c; g.font = `700 15px ${FONT}`; g.fillText(m, 18 + i * 200, H - 20); });
}

/* ---------- Bilder im Menü ---------- */
function chartBase(cv) { const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); const cs = getComputedStyle(document.documentElement); return { g, ink: cs.getPropertyValue('--ar-text').trim() || TH.ink, muted: cs.getPropertyValue('--ar-muted').trim() || TH.muted, grid: cs.getPropertyValue('--ar-border').trim() || TH.grid }; }
// Höhe über Zeit: Flugzeug und Kabine, rechts Differenzdruck
function altChart(cvs, run, T, mark, o) {
  o = o || {};
  const { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, L = 62, Rr = o.dp ? 46 : 14, top = 14, bot = H - 34;
  const X = t => L + t / T * (W - L - Rr), Y = v => bot - clamp(v, 0, 40000) / 40000 * (bot - top), Yd = v => bot - clamp(v, -1, 10) / 10 * (bot - top);
  g.font = `500 11px ${FONT}`; g.strokeStyle = grid; g.lineWidth = 1; g.fillStyle = muted; g.textAlign = 'right';
  for (let v = 0; v <= 40000; v += 10000) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.fillText(v ? fmt(v / 1000) + 'k ft' : '0', L - 6, Y(v) + 4); }
  if (o.dp) { g.textAlign = 'left'; g.fillStyle = '#16a34a'; for (let v = 0; v <= 10; v += 2.5) g.fillText(v + ' psi', W - Rr + 4, Yd(v) + 4); }
  for (const [v, c] of (o.lines || [])) { g.strokeStyle = c; g.setLineDash([5, 4]); g.lineWidth = 1.6; g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.setLineDash([]); }
  const line = (key, c, w, Yf) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); let st = false; const step = Math.max(1, Math.floor(run.length / 500)); for (let i = 0; i < run.length; i += step) { const p = run[i]; const x = X(p.t), y = (Yf || Y)(p[key]); st ? g.lineTo(x, y) : g.moveTo(x, y); st = true; } g.stroke(); };
  if (o.dp) line('dp', '#16a34a', 1.8, Yd);
  line('h', '#1d6fe0', 2.6); line('ca', '#d6246e', 2.8);
  g.strokeStyle = ink; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(mark), top - 4); g.lineTo(X(mark), bot); g.stroke();
  g.fillStyle = muted; g.textAlign = 'center'; const st = T > 1500 ? 600 : T > 400 ? 60 : 30; for (let t = 0; t <= T; t += st) g.fillText(mmss(t), X(t), H - 12);
}
function drawPress() { const r = pressRun(S.press); altChart($('#prCv'), r.run, r.T, S.t, { dp: true }); }
function drawDeco() { const d = decoRun(S.deco); altChart($('#dcCv'), d.run, d.T, S.t, { lines: [[10000, '#f2a516'], [14000, '#f2a516']] }); }
function drawHyp() {
  const cvs = $('#hyCv'), { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, L = 52, Rr = 14, top = 12, bot = H - 34;
  const X = h => L + h / 45000 * (W - L - Rr), Y = s => bot - (clamp(s, 20, 100) - 20) / 80 * (bot - top);
  g.font = `500 11px ${FONT}`; g.lineWidth = 1;
  // Stufen als Bänder
  [[0, 10000, 'Indifferent'], [10000, 15000, 'Compens.'], [15000, 20000, 'Disturb.'], [20000, 45000, 'Critical']].forEach(([a, b, n], i) => { g.fillStyle = i % 2 ? 'rgba(214,36,110,.06)' : 'rgba(29,111,224,.05)'; g.fillRect(X(a), top, X(b) - X(a), bot - top); g.fillStyle = muted; g.textAlign = 'center'; g.fillText(n, (X(a) + X(b)) / 2, top + 12); });
  g.strokeStyle = grid; g.fillStyle = muted; g.textAlign = 'right';
  for (let s = 20; s <= 100; s += 20) { g.beginPath(); g.moveTo(L, Y(s)); g.lineTo(W - Rr, Y(s)); g.stroke(); g.fillText(s + ' %', L - 6, Y(s) + 4); }
  g.textAlign = 'center'; for (let h = 0; h <= 45000; h += 10000) g.fillText(fmt(h / 1000) + 'k ft', X(h), H - 12);
  for (const [fi, c] of [[0.21, '#d6246e'], [1, '#1d6fe0']]) { g.strokeStyle = c; g.lineWidth = 2.6; g.beginPath(); for (let h = 0; h <= 45000; h += 500) { const s = R.spo2(R.eqAlt(R.pAO2(h, fi))); h ? g.lineTo(X(h), Y(s)) : g.moveTo(X(h), Y(s)); } g.stroke(); }
  const y = hypVals(); g.fillStyle = ink; g.beginPath(); g.arc(X(S.hAlt), Y(y.sat), 6, 0, TAU); g.fill();
  g.strokeStyle = ink; g.lineWidth = 1.2; g.beginPath(); g.moveTo(X(S.hAlt), top); g.lineTo(X(S.hAlt), bot); g.stroke();
}
// Regeltabelle CAT.IDE.A.235 mit Markierung der gewählten Kabinenhöhe
const RULES = [
  [13000, 99999, 'Flight crew on duty', 'whole time above 13,000 ft'],
  [10000, 13000, 'Flight crew on duty', 'after the first 30 min (at least 30 min, 2 h above FL250 certified)'],
  [13000, 99999, 'Required cabin crew', 'whole time, at least 30 min'],
  [15000, 99999, '100 % of passengers', 'whole time, at least 10 min'],
  [14000, 15000, '30 % of passengers', 'whole time between 14,000 and 15,000 ft'],
  [10000, 14000, '10 % of passengers', 'after the first 30 min'],
];
function drawRules() {
  const ca = +$('#rlSl').value; setOut('#rlOut', fmt(ca) + ' ft');
  const h = '<tr><th>Cabin altitude</th><th>Who</th><th>Duration</th></tr>' + RULES.map(([a, b, w, d]) => `<tr class="${ca > a && ca <= b ? 'now' : ''}"><td>${b > 90000 ? 'above ' + fmt(a) : fmt(a) + '–' + fmt(b)} ft</td><td>${w}</td><td>${d}</td></tr>`).join('');
  const t = $('#rlTab'); if (t._h !== h) { t._h = h; t.innerHTML = h; }
}

/* ---------- Ereignisse ---------- */
let evBuilt = null;
function evList(el, Ev) {
  el.innerHTML = Ev.map(e => `<button type="button" class="ev" data-t="${e.t}"><span>${mmss(e.t)}</span><b>${e.b}</b><small>${e.s || ''}</small></button>`).join('');
  el.querySelectorAll('.ev').forEach(b => b.addEventListener('click', () => { setTime(+b.dataset.t); S.play = true; syncUi(); }));
}
function markEv(el) { let last = null; el.querySelectorAll('.ev').forEach(b => { b.classList.remove('now'); if (+b.dataset.t <= S.t + 1e-6) last = b; }); if (last) last.classList.add('now'); }
function pressEvents() {
  const r = pressRun(S.press);
  if (S.press === 'normal') { const M = r.marks; return [[0, 'At the gate', 'Outflow valve fully open: cabin = field pressure.'], [M.tTO - 40, 'Before take-off', 'The valve closes a little: the cabin is pressurised slightly below field elevation.'], [M.tTO + 60, 'Climb', 'The cabin climbs at up to 600 ft/min, far slower than the aircraft.'], [M.tC, 'Cruise FL370', 'Cabin about 7,900 ft, ΔP 7.8 psi: the valve is only a few per cent open.'], [M.tD, 'Descent', 'The cabin descends at up to 400 ft/min towards the landing field elevation.'], [M.tL, 'Touch-down', 'The cabin is at field pressure; the valve opens fully: no pressure left.']]; }
  if (S.press === 'closed') return [[0, 'Cruise FL370', 'Cabin 7,900 ft, ΔP 7.8 psi.'], [r.tS, 'Outflow valve stuck closed', 'Air comes in but cannot leave: pressure rises, cabin altitude falls.'], [r.tRel, 'Safety valves open', `ΔP reaches ${R.CAB.relief} psi: the valves open and let the surplus out.`], [r.tPack, 'One pack off', 'Less air in. The safety valves still limit ΔP.']];
  return [[0, 'Cruise FL370', 'Cabin 7,900 ft.'], [r.tS, 'Both packs lost', 'No air comes in. The controller closes the outflow valve; air still leaks out.'], [r.tW, 'CABIN ALTITUDE', 'The cabin passes 10,000 ft: masks on.'], [r.tD, 'Emergency descent', 'Descent at 4,000 ft/min to 10,000 ft.'], [r.tNeg, 'Negative relief valve opens', 'The aircraft is now below the cabin altitude: outside air flows in.']];
}
function decoEvents() {
  const d = decoRun(S.deco), E2 = [[0, 'Cruise FL370', 'Cabin 7,900 ft, ΔP 7.8 psi.'], [R.T0, d.d.n, d.d.where + '.']];
  if (S.deco !== 'slow') E2.push([R.T0 + 0.6, 'Bang, rush of air, fog', 'The expanding air cools: its water condenses.']);
  if (d.tWarn) E2.push([d.tWarn, 'CABIN ALTITUDE warning', 'Cabin above 10,000 ft.']);
  if (d.tDrop) E2.push([d.tDrop, 'Passenger masks drop', 'Automatically at 14,000 ft cabin altitude.']);
  E2.push([d.tMask, 'Crew masks on', '100 %, crew communication established.']);
  E2.push([d.tDesc, 'Emergency descent', 'Idle, speed brakes, high speed. Squawk 7700.']);
  E2.push([d.tDesc + (R.CRUISE - 10000) / 6000 * 60 + 10, 'Level at 10,000 ft', 'Passengers can breathe cabin air again.']);
  return E2.sort((a, b) => a[0] - b[0]);
}
function oxyEvents() {
  if (S.oxy === 'pax') return [[0, 'Masks drop', 'The doors of the service unit open, the masks fall to face height.'], [3.2, 'Pull the mask down', 'Pull firmly to the face: the lanyard pulls the firing pin.'], [5.2, 'The generator starts', 'Sodium chlorate burns slowly from one end: oxygen flows to the masks.'], [60, 'Oxygen flows', 'The bag may not inflate. Hot, smell of burning: normal.'], [890, 'Used up after 15 min', 'By now the aircraft must be at 10,000 ft or lower.']];
  return [[0, 'CABIN ALTITUDE warning', 'Grab the mask with one hand.'], [0.6, 'Squeeze the red levers', 'The harness inflates and opens.'], [2.5, 'Over the head', 'Let go: the harness deflates and holds the mask tight.'], [4.4, 'Mask on, sealed', 'Within 5 seconds (CS 25.1447).'], [8, 'Crew communication', 'Interphone check: «Oxygen masks on».']];
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall(st) {
  let c = null;
  if (st.k === 'press' || st.k === 'deco') {
    const p = st.p;
    if (st.k === 'deco' && st.d && S.t >= R.T0 && S.t < R.T0 + 3 && S.deco !== 'slow') c = { k: 'red', s: 'Decompression', b: S.deco === 'explosive' ? 'Explosive: under a second' : 'Rapid: cabin climbs in seconds' };
    else if (st.k === 'deco' && st.d && p.phase === 'desc') c = { k: 'amber', s: 'Emergency descent', b: '6,000 ft/min to 10,000 ft · 7700' };
    else if (p.ca > 10000) c = { k: 'red', s: 'Warning', b: 'CABIN ALTITUDE ' + ft(p.ca) };
    else if (p.relief > 0.02) c = { k: 'amber', s: 'Safety valves', b: 'Open: ΔP at the limit' };
    else if (p.neg > 0.02) c = { k: 'amber', s: 'Negative relief valve', b: 'Open: outside air flows in' };
    else if (st.k === 'press' && p.phase === 'ground' && S.t > 100) c = { k: 'green', s: 'On the ground', b: 'Outflow valve fully open' };
  }
  if (st.k === 'oxy' && S.oxy === 'pax') { const o = oxyPax(); if (o.on) c = { k: 'green', s: 'Generator', b: 'Running · ' + mmss((1 - o.burn) * 900) + ' left' }; }
  if (st.k === 'oxy' && S.oxy === 'crew') { const o = oxyCrew(); c = o.on >= 1 ? { k: 'green', s: 'Crew oxygen', b: 'Mask on · ' + REG[S.reg].n } : { k: 'red', s: 'Warning', b: 'CABIN ALTITUDE · masks on' }; }
  if (st.k === 'hyp') { const y = hypVals(); c = { k: { ind: 'green', comp: 'blue', dist: 'amber', crit: 'red' }[y.st.k], s: S.breathe === 'o2' ? '100 % oxygen' : 'Cabin air', b: y.st.n }; }
  const key = c ? c.k + c.b : '';
  if (callEl._k === key) return; callEl._k = key;
  callEl.className = c ? 'on ' + c.k : ''; callEl.innerHTML = c ? `<small>${c.s}</small><b>${c.b}</b>` : '';
}

/* ---------- Bedienung ---------- */
const sw = (id, k, fn) => { const e = $(id); e.addEventListener('change', () => { S[k] = e.checked; if (fn) fn(); changed(); syncUi(); }); };
sw('#lblBtn', 'labels'); sw('#flowBtn', 'flow');
$$('#prSeg [data-p]').forEach(b => b.addEventListener('click', () => act('press:' + b.dataset.p)));
$$('#dcSeg [data-d]').forEach(b => b.addEventListener('click', () => act('deco:' + b.dataset.d)));
$$('#oxSeg [data-o]').forEach(b => b.addEventListener('click', () => act('oxy:' + b.dataset.o)));
$$('#regSeg [data-r]').forEach(b => b.addEventListener('click', () => act('reg:' + b.dataset.r)));
$$('#hyPick [data-h]').forEach(b => b.addEventListener('click', () => act('h:' + b.dataset.h)));
$$('#brSeg [data-b]').forEach(b => b.addEventListener('click', () => act('br:' + b.dataset.b)));
$('#hySl').addEventListener('input', e => { S.hAlt = +e.target.value; if (S.mode !== 'hyp') setMode('hyp', 0, 'all'); changed(); syncUi(); });
$('#rlSl').addEventListener('input', () => { drawRules(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.t >= runT() - 0.05) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
const tSl = $('#tSl');
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function setOut(id, v) { const e = $(id); if (e.textContent !== v) e.textContent = v; }
function syncUi() {
  $('#lblBtn').checked = S.labels; $('#flowBtn').checked = S.flow;
  $$('#prSeg [data-p]').forEach(b => b.setAttribute('aria-pressed', S.mode === 'press' && b.dataset.p === S.press));
  $$('#dcSeg [data-d]').forEach(b => b.setAttribute('aria-pressed', S.mode === 'deco' && b.dataset.d === S.deco));
  $$('#oxSeg [data-o]').forEach(b => b.setAttribute('aria-pressed', S.mode === 'oxy' && b.dataset.o === S.oxy));
  $$('#regSeg [data-r]').forEach(b => b.setAttribute('aria-pressed', b.dataset.r === S.reg));
  $$('#hyPick [data-h]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.h === S.hAlt));
  $$('#brSeg [data-b]').forEach(b => b.setAttribute('aria-pressed', b.dataset.b === S.breathe));
  $('#regBox').hidden = S.oxy !== 'crew'; setOut('#regCap', REG[S.reg].cap);
  $('#hySl').value = S.hAlt; setOut('#hyOut', fmt(S.hAlt) + ' ft');
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  $('#timebar').hidden = S.mode === 'hyp'; tSl.max = runT() || 1; tSl.value = S.t; setOut('#tOut', mmss(S.t));
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', S.mode === 'press' ? R.PRESS[S.press].n : S.mode === 'deco' ? R.DECO[S.deco].n : S.mode === 'oxy' ? (S.oxy === 'pax' ? 'Passenger oxygen' : 'Crew oxygen') : 'Hypoxia');
  uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Pressure at FL370', '217 hPa · 3.1 psi'], ['Cabin altitude, normal maximum', '8,000 ft (CS 25.841)'], ['Cabin altitude warning', 'above 10,000 ft'], ['Passenger masks drop', 'about 14,000 ft, before 15,000 ft'],
    ['Max ΔP in this model', '7.8 psi, 8.4 psi above FL370'], ['Safety valves open', '8.8 psi · negative relief −0.5 psi'], ['Cabin rate, typical', '+500 / −300 ft/min'], ['Crew mask on', 'within 5 s, one hand'],
    ['Chemical generator', '12–22 min, cannot be stopped'], ['Crew oxygen required', '>10,000 ft after 30 min, >13,000 ft always'], ['Half the sea-level pressure', 'about 18,000 ft'], ['TUC at FL350', '30–90 s (less after rapid decompression)']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true; uiDirty = true;
}
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); SKY.h = -1; changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); SKY.h = -1; changed(); });

/* ---------- Bildschleife ---------- */
let simT = 0;
function placeAll(dt) {
  simT += dt;
  const st = state(); cur = st;
  if (st.k === 'press' || st.k === 'deco') {
    const p = st.p; PAX.forEach(g => g.visible = false); binsGlass(false); cockpitOpen(false); monumentsShow(!(S.mode === 'press' && (S.view === 'ofv' || S.view === 'neg' || S.view === 'aft')));
    placeSky(p.h, true);
    placeOFV(p.ofv); placeSafety(p.relief, p.neg);
    const full = R.orifice(R.CAB.ofv, p.pc, p.po, 295), fl = Math.max(0, p.ofv * full) / Math.max(0.2, p.packs * R.CAB.inflow);
    placeFlow(dt, { packs: p.packs, ofv: st.k === 'deco' && p.hole > 0.02 ? 0 : clamp(fl, 0, 1.2), relief: p.relief, show: S.flow && !(st.k === 'deco' && p.hole > 0.02 && S.t < R.T0 + 25) });
    if (st.k === 'deco') {
      const kind = DECO_KIND[S.deco], open = S.t >= R.T0 ? clamp((S.t - R.T0) / (kind === 'door' ? 0.35 : 0.1), 0, 1) : 0;
      placeHole(kind, open);
      const rush = S.t >= R.T0 ? clamp(p.dp / 3, 0, 1) * (kind === 'seal' ? 1 : 1) : 0;
      placeJet(dt, { kind, rush, fog: p.fog, show: S.flow || kind !== 'seal', t: simT, paper: true });
      const d = st.d, drop = d.tDrop !== null ? clamp((S.t - d.tDrop) / 1.4, 0, 1) : 0;
      placeMasks(drop, simT, -1, 0, 0);
      setLabel(HOLE_LB, kind === 'seal' ? 'Door seal leak' : kind === 'window' ? 'Window lost' : 'Cargo door lost', kind === 'seal' ? 'about 140 cm² open' : kind === 'window' ? '0.09 m²' : '2.2 m²');
    } else { placeHole('none', 0); placeJet(dt, { kind: 'seal', rush: 0, fog: 0, show: false, t: simT }); placeMasks(0, simT, -1, 0, 0); }
    placeCrew(0, 0, false); placeGen(0, false, 0, GEN.g.position);
  } else if (st.k === 'oxy') {
    placeSky(10000, true); placeOFV(0.05); placeSafety(0, 0);
    placeFlow(dt, { packs: 0, ofv: 0, relief: 0, show: false }); placeHole('none', 0); placeJet(dt, { kind: 'seal', rush: 0, fog: 0, show: false, t: simT });
    const paxOn = S.oxy === 'pax'; PAX.forEach(g => g.visible = paxOn); binsGlass(paxOn); cockpitOpen(!paxOn); monumentsShow(true);
    if (S.oxy === 'pax') { const o = oxyPax(); placeMasks(o.drop, simT, GEN.row, o.pull, o.bag); const m = MASKS.items[GEN.row * 3]; placeGen(o.burn, o.on, o.pin, P(m.r.X + 0.35, 4.44, m.r.sd * 0.48)); placeCrew(0, 0, false); }
    else { placeMasks(1, simT, -1, 0, 0); const c = oxyCrew(); placeCrew(c.on, c.inflate, true); placeGen(0, false, 0, GEN.g.position); }
  } else {
    placeSky(30000, false);
    placeHyp(dt, S.hAlt, S.breathe === 'o2');
    const y = hypVals(); setLabel(HB[1], 'At ' + fmt(S.hAlt) + ' ft', (S.breathe === 'o2' ? 'in the mask: 100 % O₂ · ' : '') + Math.round(R.pAt(S.hAlt) / 1013.25 * 100) + ' % of the molecules'); setLabel(HB[0], 'Sea level', '1013 hPa · 21 % O₂');
    setLabel(HB[2], 'Sealed at sea level', 'volume × ' + y.gas.toFixed(1));
  }
}
let last = performance.now(), lastUi = 0;
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 200 : 500)) return; lastPanel = now;
  const vis = n => !$('[data-panel=' + n + ']').hidden;
  if (S.mode === 'press' && vis('press')) { drawPress(); const e = $('#prEv'), k = 'p' + S.press; if (evBuilt !== k) { evBuilt = k; evList(e, pressEvents().filter(x => x[0] !== null && x[0] !== undefined).map(([t, b, s]) => ({ t, b, s }))); } markEv(e); }
  if (S.mode === 'deco' && vis('deco')) {
    drawDeco(); const e = $('#dcEv'), k = 'd' + S.deco; if (evBuilt !== k) { evBuilt = k; evList(e, decoEvents().map(([t, b, s]) => ({ t, b, s }))); } markEv(e);
    const p = cur.p, tu = R.tuc(p.ca), d = cur.d;
    const h = `<div class="${p.ca > 10000 ? 'bad' : ''}"><b>${fmt(Math.round(p.ca / 100) * 100)}</b><small>cabin altitude, ft</small></div><div><b>${d.tEq ? f1(d.tEq - R.T0) + ' s' : '—'}</b><small>to outside pressure</small></div><div class="${tu.s < 120 ? 'bad' : ''}"><b>${tu.s === Infinity ? '—' : tu.txt}</b><small>TUC now${S.deco !== 'slow' ? ', about half after a rapid decompression' : ''}</small></div>`;
    const b = $('#dcBig'); if (b._h !== h) { b._h = h; b.innerHTML = h; }
  }
  if (S.mode === 'oxy' && vis('oxy')) { const e = $('#oxEv'), k = 'o' + S.oxy; if (evBuilt !== k) { evBuilt = k; evList(e, oxyEvents().map(([t, b, s]) => ({ t, b, s }))); } markEv(e); drawRules(); }
  if (S.mode === 'hyp' && vis('hyp')) {
    drawHyp(); const y = hypVals();
    const h = `<div><b>${fmt(y.ppo2)}</b><small>O₂ partial pressure, mmHg</small></div><div class="${y.pa < 55 ? 'bad' : ''}"><b>${fmt(y.pa)}</b><small>in the alveoli, mmHg</small></div><div class="${y.sat < 88 ? 'bad' : ''}"><b>${Math.round(y.sat)} %</b><small>saturation (SpO₂)</small></div>`;
    const b = $('#hyBig'); if (b._h !== h) { b._h = h; b.innerHTML = h; }
    const c = { ind: '#16a34a', comp: '#1d6fe0', dist: '#f2a516', crit: '#e0364b' }[y.st.k];
    const s = `<b>${y.st.n}${S.breathe === 'o2' && y.eq < S.hAlt - 100 ? ' (like ' + fmt(Math.round(y.eq / 500) * 500) + ' ft on air)' : ''}</b><span>${y.st.s} TUC: ${y.tuc.s === Infinity ? 'no practical limit' : y.tuc.txt}. Trapped gas: × ${y.gas.toFixed(1)}.</span>`;
    const g = $('#hyStg'); g.style.setProperty('--c', c); if (g._h !== s) { g._h = s; g.innerHTML = s; }
  }
}
function tick(now) {
  requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play && runT() > 0) { S.t = Math.min(runT(), S.t + dt * speed()); if (S.t >= runT()) { S.play = false; syncUi(); } }
  dirty = true;
  placeAll(dt);
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e);
    if (u >= 1) tw = null; camera.lookAt(controls.target);
  } else controls.update();
  if (now - lastUi > 200 || uiDirty) {
    lastUi = now; uiDirty = false;
    const hh = hudHtml(cur); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } hudTab.hidden = !hh;
    eic.hidden = !(cur.k === 'press' || cur.k === 'deco'); if (!eic.hidden) drawEicas(cur.p);
    setOut('#hudCap', S.mode === 'press' || S.mode === 'deco' ? 'Time ×' + speed() + (S.mode === 'deco' && S.t > R.T0 - 3 && S.t < R.T0 + 18 ? ' (real time)' : '') : S.mode === 'oxy' && S.oxy === 'pax' && S.t > 12 ? 'Time ×30' : '');
    setOut('#tOut', mmss(S.t));
    if (document.activeElement !== tSl) tSl.value = S.t;
  }
  if (dirty) { renderer.render(scene, camera); updLabels(); dirty = false; }
  updCall(cur);
  if (callEl.classList.contains('on')) $('#hint').classList.add('gone');
  drawPanels(now);
}

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme(); drawRules();
const TAB_MODE = { press: 'press', deco: 'deco', oxy: 'oxy', hyp: 'hyp' };
const TAB_VIEW = { press: 'all', deco: 'all', oxy: 'row', hyp: 'all' };
Rahmen.init({ onTab: n => { if (TAB_MODE[n] && S.mode !== TAB_MODE[n]) { setMode(TAB_MODE[n], 0, n === 'oxy' && S.oxy === 'crew' ? 'cockpit' : TAB_VIEW[n]); S.play = true; } syncUi(); }, onLayout: resize });
setMode('press', 1500, 'all'); resize(); syncUi(); go('all', true);
$('#load').classList.add('done');
setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
window.CAB = { S, go, act, openLesson, setMode, setTime, syncUi, camera, controls, R, E, state, MASKS, GEN, OFV, HOLE, CREW, PAX };
