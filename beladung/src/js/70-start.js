// Start: Ansichten, Beschriftungen, Anzeigen (oben rechts, Hüllkurve, Trimmblatt), Bedienung, hell/dunkel, Grösse, Bildschleife.

/* ---------- Zustand der Rechnung ---------- */
let cur = null, uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
const air = () => S.weigh ? 0 : smooth(S.t, 0, 3) * (1 - smooth(S.t, flightT() - 3, flightT()));
function solveNow() { return R.solve(S.L, S.weigh ? 0 : burnAt(S.t)); }

/* ---------- Kameras ---------- */
const VIEW_NAMES = { all: ['Aircraft', 'All'], side: ['Side', 'Side'], cabin: ['Cabin', 'Cabin'], holds: ['Holds', 'Holds'], fuel: ['Tanks', 'Fuel'], mac: ['MAC', 'MAC'], tail: ['Tail', 'Tail'], saw: ['Seesaw', 'Saw'], scales: ['Scales', 'Scales'] };
function viewList() { const l = ['all', 'side', 'cabin', 'holds', 'fuel', 'mac', 'tail']; if (S.saw) l.push('saw'); if (S.weigh) l.push('scales'); return l; }
function buildViews() {
  const L = viewList(), key = L.join(), seg = $('#camSeg'); if (seg._k === key) return; seg._k = key;
  seg.innerHTML = L.map(v => `<button type="button" data-v="${v}"><span class="w">${VIEW_NAMES[v][0]}</span><span class="s">${VIEW_NAMES[v][1]}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
const phone = () => matchMedia('(max-width:820px)').matches;
function camPose(id) {
  const f = Math.max(phone() ? 1.3 : 1, 1.2 / Math.max(0.5, camera.aspect)), far = (t, p) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(f)) });
  const up = V(0, ACF.position.y, 0);
  const W = (X, y, z) => P(X, y, z).add(up);
  if (id === 'side') return far(W(22, 7, 0), W(22, 9, -75)); // ganzes Flugzeug mit Nase (Datum) im Bild, unter der Wertekarte
  if (id === 'cabin') return far(W(22, 3.6, 0), W(23.5, 26, -13));
  if (id === 'holds') return far(W(20.5, 2.8, 0), W(20.5, 4.0, -40));
  if (id === 'fuel') return far(W(20.5, 2.4, -4.5), W(33, 21, -13)); // von hinten oben, damit das Triebwerk den Tank an der Flügelwurzel nicht verdeckt // von oben auf den linken Flügeltank
  if (id === 'mac') { const c = W(R.LEMAC + R.MAC / 2, MACR.top, -R.MACS); return far(c, c.clone().add(V(-2.6, 7.2, -4.6))); }
  if (id === 'tail') return far(W(41, 5.0, 0), W(39.5, 6.2, -13));
  if (id === 'saw') return far(V(wx(22), 6.5, 16), V(wx(22), 9.5, 66)); // Wippe in der unteren Bildhälfte, unter der Tabelle
  if (id === 'scales') return far(P(13.5, 0.6, 0), P(-6, 7.5, 19));
  return far(W(21, 2.8, 0), W(3, 23, -51));
}
let tw = null;
function go(id, instant) {
  if (!VIEW_NAMES[id]) id = 'all';
  S.view = id; const c = camPose(id);
  buildViews(); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
}

/* ---------- Beschriftungen im Bild ---------- */
const notWeigh = () => !S.weigh;
const ZLB = R.ZONES.map((z, i) => label(z.n, '', ZC[i], () => ACF.localToWorld(P(z.x, 6.0, 0)), () => notWeigh() && S.view !== 'saw', 3));
const HLB = R.HOLDS.map((h, i) => label(h.n, '', C.hold, () => ACF.localToWorld(P(h.x, 2.6, i ? -1.4 : 1.4)), () => notWeigh() && S.view !== 'saw' && S.view !== 'mac', 4));
const FLB = label('Fuel', '', C.fuel, () => ACF.localToWorld(P(20.3, 3.1, -5)), () => notWeigh() && cur && cur.now.fuel > 50 && S.view !== 'saw', 4);
const CGLB = label('CG', '', C.cg, () => CGB.getWorldPosition(V(0, 0, 0)).add(V(0, 0.4, 0)), () => S.view !== 'saw', 1);
const PIVLB = label('Balances here', '', C.cg, () => SAW.pivot.getWorldPosition(V(0, 0, 0)).add(V(1.2, 1.4, 0.8)), () => S.saw && S.view === 'saw', 1);
label('Datum', 'arm 0 m', '#0e1b2c', () => V(wx(0), 5.75, -3.1), () => S.rulers && S.view !== 'saw', 2);
const MACLB = label('MAC ' + R.MAC + ' m', '', C.lim, () => ACF.localToWorld(P(R.LEMAC + R.MAC / 2, MACR.top + 0.3, -R.MACS - 0.6)), () => S.rulers && (S.view === 'mac' || S.view === 'fuel'), 2);
const TRLB = label('Stabiliser trim', '', '#1d6fe0', () => ACF.localToWorld(P(38.2, 4.5, 4.6)), () => S.view === 'tail', 1);
const SCLB = SCALES.list.map((p, i) => label(i ? (i === 1 ? 'Right main gear' : 'Left main gear') : 'Nose gear', '', '#0e1b2c', () => p.position.clone().add(V(0.8, 0.75, 0)), () => S.weigh, 1));
const SAWLB = ['dom', 'zA', 'zB', 'zC', 'zD', 'h1', 'h2', 'fuel'].map((id, i) => label('', '', [C.dom, ...ZC, C.hold, C.hold, C.fuel][i], () => { const b = SAW.blocks[id]; return b.getWorldPosition(V(0, 0, 0)).add(V(0, b.scale.y / 2 + 0.05, 0)); }, () => S.saw && SAW.blocks[id].visible && (S.view === 'saw' || S.view === 'side'), 2 + (i % 3)));

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab');
function row(n, a, bad, mi) { return `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`; }
const ST = { ok: 'inside', fwd: 'ahead of fwd limit', aft: 'behind aft limit', mass: 'too heavy' };
function hudHtml(o) {
  if (S.weigh) { const w = R.weigh(R.BEM.m, R.BEM.x); return row('Nose gear', kg(w.nose)) + row('Main gears', '2 × ' + kg(w.main)) + row('Basic empty mass', kg(R.BEM.m)) + row('Empty CG', f2(R.BEM.x) + ' m · ' + f1(R.pct(R.BEM.x)) + ' %', 0, 1); }
  if (S.t > 0.05) { const n = o.now; return row('Flight time', hmm(S.t)) + row('Fuel on board', kg(n.fuel), n.fuel < 1500) + row('Mass now', kg(n.m)) + row('CG now', f1(n.p) + ' % MAC', n.st !== 'ok'); }
  return row('Take-off mass', kg(o.tom.m), o.tom.st === 'mass') + row('CG at take-off', f1(o.tom.p) + ' % MAC', o.tom.st !== 'ok' && o.tom.st !== 'mass') + row('CG at ZFM / LM', f1(o.zfm.p) + ' / ' + f1(o.lm.p) + ' %', o.zfm.st === 'fwd' || o.zfm.st === 'aft' || o.lm.st === 'fwd' || o.lm.st === 'aft', 1) + row('Trim for take-off', f1(o.trim) + ' UP', o.trim < 0.6 || o.trim > 9.4);
}
/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall(o) {
  let c = null;
  if (S.weigh) c = { k: 'blue', s: 'Weighing', b: 'Basic empty mass on three scales' };
  else if (S.t > 0.05 && S.t < flightT() - 0.05) c = o.now.st === 'ok' ? { k: 'blue', s: 'In flight', b: 'Fuel burned ' + kg(burnAt(S.t)) } : { k: 'red', s: 'In flight', b: 'CG ' + ST[o.now.st] };
  else {
    const bad = [['TOM', o.tom], ['ZFM', o.zfm], ['LM', o.lm]].find(([, x]) => x.st !== 'ok');
    if (o.tom.m > o.allowed + 0.5) c = { k: 'red', s: 'Too heavy', b: 'TOM ' + kg(o.tom.m - o.allowed) + ' above the allowed TOM' };
    else if (o.zfm.st === 'mass') c = { k: 'red', s: 'Too heavy', b: 'ZFM above the MZFM' };
    else if (bad) c = { k: 'red', s: 'CG out of limits', b: bad[0] + ' CG ' + ST[bad[1].st] };
    else if (S.t >= flightT() - 0.05) c = { k: 'green', s: 'Landed', b: 'LM ' + kg(o.lm.m) + ' · CG ' + f1(o.lm.p) + ' % MAC' };
  }
  const key = c ? c.k + c.b : '';
  if (callEl._k === key) return; callEl._k = key;
  callEl.className = c ? 'on ' + c.k : ''; callEl.innerHTML = c ? `<small>${c.s}</small><b>${c.b}</b>` : '';
}

/* ---------- Diagramme ---------- */
function chartBase(cv) { const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); const cs = getComputedStyle(document.documentElement); return { g, ink: cs.getPropertyValue('--ar-text').trim() || TH.ink, muted: cs.getPropertyValue('--ar-muted').trim() || TH.muted, grid: cs.getPropertyValue('--ar-border').trim() || TH.grid }; }
const PT = { dom: C.dom, zfm: C.zfm, tom: C.tom, lm: C.lm };
// Hüllkurve: Masse über % MAC (oder über Index, o.idx)
function envChart(cvs, o, opt) {
  opt = opt || {};
  const { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, mini = opt.mini, L = mini ? 50 : 62, Rr = mini ? 10 : 16, top = mini ? 10 : 16, bot = H - (mini ? 26 : 38);
  const I = opt.idx, x0 = I ? 0 : -5, x1 = I ? 120 : 55, m0 = 45000, m1 = 100000;
  const X = v => L + (clamp(v, x0 - 3, x1 + 3) - x0) / (x1 - x0) * (W - L - Rr), Y = m => bot - (m - m0) / (m1 - m0) * (bot - top);
  const tx = (m, p) => X(I ? R.pctToIdx(p, m) : p);
  const fs = mini ? 18 : 12;
  g.font = `500 ${fs}px ${FONT}`; g.lineWidth = 1; g.strokeStyle = grid; g.fillStyle = muted;
  g.textAlign = 'right';
  for (let m = m0; m <= m1; m += 5000) { g.beginPath(); g.moveTo(L, Y(m)); g.lineTo(W - Rr, Y(m)); g.stroke(); if (!mini || m % 10000 === 0) g.fillText(fmt(m / 1000) + ' t', L - 6, Y(m) + fs / 3); }
  g.textAlign = 'center';
  if (I) {
    for (let v = 0; v <= 120; v += 20) { g.beginPath(); g.moveTo(X(v), top); g.lineTo(X(v), bot); g.stroke(); g.fillText(v, X(v), H - 20); }
    // Linien gleicher % MAC: schräge Geraden
    g.strokeStyle = muted; g.setLineDash([3, 4]);
    for (let p = -5; p <= 55; p += 5) { g.beginPath(); g.moveTo(tx(m0, p), Y(m0)); g.lineTo(tx(m1, p), Y(m1)); g.stroke(); if (p % 10 === 0) g.fillText(p + '%', tx(m1, p), top + 11); }
    g.setLineDash([]); g.fillStyle = muted; g.fillText('index', (L + W - Rr) / 2, H - 4);
  } else {
    for (let p = 0; p <= 50; p += 10) { g.beginPath(); g.moveTo(X(p), top); g.lineTo(X(p), bot); g.stroke(); g.fillText(p + ' %', X(p), H - (mini ? 4 : 20)); }
    if (!mini) g.fillText('CG in % MAC', (L + W - Rr) / 2, H - 4);
  }
  // Massengrenzen
  for (const [m, n, c] of [[R.LIM.MZFM, 'MZFM', C.zfm], [R.LIM.MLM, 'MLM', C.lm], [R.LIM.MTOM, 'MTOM', C.tom]]) {
    g.strokeStyle = c; g.lineWidth = 1.4; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(L, Y(m)); g.lineTo(W - Rr, Y(m)); g.stroke(); g.setLineDash([]);
    if (!mini) { g.fillStyle = c; g.textAlign = 'left'; g.font = `700 11px ${FONT}`; g.fillText(n, L + 4, Y(m) - 4); }
  }
  // Hüllkurve: vordere Grenze hinauf, hintere hinunter (fein abgetastet, damit sie auch im Index stimmt)
  const poly = [];
  for (let m = m0; m <= R.LIM.MTOM; m += 250) poly.push([m, R.limits(m).fwd]);
  for (let m = R.LIM.MTOM; m >= m0; m -= 250) poly.push([m, R.limits(m).aft]);
  g.beginPath(); poly.forEach(([m, p], i) => i ? g.lineTo(tx(m, p), Y(m)) : g.moveTo(tx(m, p), Y(m))); g.closePath();
  g.fillStyle = 'rgba(22,163,74,0.12)'; g.fill(); g.strokeStyle = C.lim; g.lineWidth = mini ? 3 : 2.4; g.stroke();
  if (!o) return;
  // Weg beim Verbrennen: TOM → LM (voll), LM → ZFM (gestrichelt: der Rest)
  const path = R.burnPath(S.L, 30);
  g.strokeStyle = C.tom; g.lineWidth = mini ? 3 : 2.2; g.beginPath(); path.forEach((q, i) => i ? g.lineTo(tx(q.m, q.p), Y(q.m)) : g.moveTo(tx(q.m, q.p), Y(q.m))); g.stroke();
  g.setLineDash([5, 4]); g.lineWidth = 1.5; g.beginPath(); g.moveTo(tx(o.lm.m, o.lm.p), Y(o.lm.m)); g.lineTo(tx(o.zfm.m, o.zfm.p), Y(o.zfm.m)); g.stroke(); g.setLineDash([]);
  const pts = [['dom', o.dom], ['zfm', o.zfm], ['lm', o.lm], ['tom', o.tom]];
  for (const [k, q] of pts) {
    const x = tx(q.m, q.p), y = Y(q.m), r = mini ? 9 : 7;
    g.fillStyle = PT[k]; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    if (q.st && q.st !== 'ok') { g.strokeStyle = '#e0364b'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r + 4, 0, TAU); g.stroke(); }
    if (!mini) { g.fillStyle = ink; g.font = `700 12px ${FONT}`; g.textAlign = 'left'; g.fillText(k.toUpperCase(), x + 11, y + (k === 'lm' ? 12 : k === 'zfm' ? -4 : 4)); }
  }
  if (o.now && S.t > 0.05 && !S.weigh) { const x = tx(o.now.m, o.now.p), y = Y(o.now.m); g.strokeStyle = C.cg; g.lineWidth = mini ? 4 : 3; g.beginPath(); g.arc(x, y, mini ? 13 : 10, 0, TAU); g.stroke(); }
  if (S.sheet && !mini) { const q = S.sheet.tom; g.strokeStyle = muted; g.lineWidth = 1.5; g.setLineDash([2, 3]); g.beginPath(); g.arc(tx(q.m, q.p), Y(q.m), 9, 0, TAU); g.stroke(); g.setLineDash([]); }
}
// Trimmskala: 0 … 10 Einheiten nach oben, grünes Band für den Start
function trimChart(cvs, u, u0) {
  const { g, ink, muted } = chartBase(cvs), W = cvs.width, H = cvs.height, L = 30, Rr = 30, y = 70, X = v => L + v / 10 * (W - L - Rr);
  g.fillStyle = 'rgba(224,54,75,0.18)'; g.fillRect(X(0), y - 16, X(10) - X(0), 32);
  g.fillStyle = 'rgba(22,163,74,0.35)'; g.fillRect(X(0.6), y - 16, X(9.4) - X(0.6), 32);
  g.strokeStyle = ink; g.lineWidth = 1.5; g.strokeRect(X(0), y - 16, X(10) - X(0), 32);
  g.font = `600 13px ${FONT}`; g.textAlign = 'center'; g.fillStyle = muted;
  for (let v = 0; v <= 10; v++) { g.fillStyle = ink; g.fillRect(X(v) - 1, y + 16, 2, v % 5 ? 7 : 12); g.fillStyle = muted; if (v % 2 === 0) g.fillText(v, X(v), y + 40); }
  g.fillText('units nose up →', W / 2, H - 6); g.textAlign = 'left'; g.fillText('green band: take-off', L, 22);
  if (u0 !== undefined && Math.abs(u0 - u) > 0.04) { g.strokeStyle = muted; g.setLineDash([3, 3]); g.lineWidth = 2; g.beginPath(); g.moveTo(X(u0), y - 24); g.lineTo(X(u0), y + 24); g.stroke(); g.setLineDash([]); }
  g.fillStyle = '#1d6fe0'; g.beginPath(); g.moveTo(X(u), y - 18); g.lineTo(X(u) - 11, y - 34); g.lineTo(X(u) + 11, y - 34); g.fill(); g.fillRect(X(u) - 2.5, y - 18, 5, 36);
  g.fillStyle = ink; g.font = `700 15px ${FONT}`; g.textAlign = 'center'; g.fillText(f1(u) + ' UP', clamp(X(u), 50, W - 50), y - 40);
}

/* ---------- Reiter Load ---------- */
function buildLoad() {
  $('#zones').innerHTML = R.ZONES.map((z, i) => `<div class="zrow"><b><i style="--c:${ZC[i]}"></i>${z.n}<small>rows ${z.rows}</small></b><input type="range" min="0" max="${z.seats}" step="1" data-z="${i}" aria-label="${z.n} passengers"><output id="zo${i}"></output></div>`).join('');
  $('#holds').innerHTML = R.HOLDS.map(h => `<div class="zrow"><b><i style="--c:${C.hold}"></i>${h.id === 'h1' ? 'Fwd' : 'Aft'} hold<small>max ${fmt(h.max)} kg</small></b><input type="range" min="0" max="${h.max}" step="25" data-h="${h.id}" aria-label="${h.n} in kg"><output id="ho${h.id}"></output></div>`).join('');
  $$('#zones [data-z]').forEach(e => e.addEventListener('input', () => { S.L.pax[+e.dataset.z] = +e.value; edited(); }));
  $$('#holds [data-h]').forEach(e => e.addEventListener('input', () => { S.L[e.dataset.h] = +e.value; edited(); }));
  $('#tofSl').addEventListener('input', e => { S.L.tof = +e.target.value; S.L.trip = Math.min(S.L.trip, S.L.tof); edited(); });
  $('#tripSl').addEventListener('input', e => { S.L.trip = Math.min(+e.target.value, S.L.tof); edited(); });
}
function edited() { S.pre = null; S.weigh = false; S.t = 0; S.play = false; S.mv = null; changed(); syncUi(); if (LES) LES.refresh(); }
const cls = b => b ? ' class="bad"' : '';
function massRows(o, sheet) {
  const pax = o.pax * S.L.pm, cargo = S.L.h1 + S.L.h2;
  const r = (n, v, b, sm) => `<tr${sm ? ' class="sum"' : ''}><td>${n}</td><td${cls(b)}>${kg(v)}</td></tr>`;
  const lim = (t, v) => `<tr class="lim"><td>${t}</td><td>${kg(v)}</td></tr>`;
  return '<tr><th>Item</th><th>Mass</th></tr>' + r('Dry operating mass', o.dom.m) + r(`Passengers <small>${o.pax} × ${S.L.pm} kg</small>`, pax) + r('Baggage and cargo', cargo, o.holds.some(h => h.over)) + r('Traffic load', o.tl, 0, 1) +
    r('Zero fuel mass', o.zfm.m, o.zfm.m > R.LIM.MZFM, 1) + lim('max. zero fuel mass', R.LIM.MZFM) + r('Take-off fuel', o.tof) + r('Take-off mass', o.tom.m, o.tom.m > o.allowed + 0.5, 1) + lim(sheet ? 'allowed take-off mass (section 2)' : 'allowed take-off mass', o.allowed) +
    r('Trip fuel', o.trip) + r('Landing mass', o.lm.m, o.lm.m > R.LIM.MLM, 1) + lim('max. landing mass', R.LIM.MLM);
}

/* Gestapelter Massenbalken: DOM, Passagiere, Fracht, Treibstoff gegen MZFM, MLM, MTOM und die erlaubte TOM */
function massBar(o) {
  const A = 42000, B = 98000, X = v => clamp((v - A) / (B - A) * 100, 0, 100).toFixed(2) + '%';
  const pax = o.pax * S.L.pm, cargo = S.L.h1 + S.L.h2, lm = o.tom.m - o.trip;
  const segs = [[A, o.dom.m, C.dom, ''], [o.dom.m, o.dom.m + pax, C.zfm, ''], [o.dom.m + pax, o.zfm.m, C.hold, ''], [o.zfm.m, lm, C.fuel, ''], [lm, o.tom.m, C.fuel, ' trip']];
  let h = '<div class="tr">' + segs.map(([a, b, c, k]) => b > a ? `<div class="sg${k}" style="left:${X(a)};width:calc(${X(b)} - ${X(a)});background-color:${c}"></div>` : '').join('') + '</div>';
  const mk = (v, t, k) => `<div class="mk ${k}" style="left:${X(v)}"><span>${t}</span></div>`;
  h += mk(R.LIM.MZFM, 'MZFM', 't') + mk(R.LIM.MTOM, 'MTOM', 't') + mk(R.LIM.MLM, 'MLM', 'b') + (o.allowed < R.LIM.MTOM - 1 ? mk(o.allowed, '', 'al') : '');
  for (let v = 45000; v <= 60000; v += 5000) h += `<div class="ax" style="left:calc(${X(v)} - 8px)">${v / 1000} t</div>`;
  return h;
}
const massLeg = o => [['DOM', C.dom], ['Passengers', C.zfm], ['Baggage and cargo', C.hold], ['Fuel (striped: trip)', C.fuel]].map(([t, c]) => `<span><i style="background:${c}"></i>${t}</span>`).join('') + `<span style="color:var(--ar-bad)"><i style="background:none;border-left:2px dashed var(--ar-bad);border-radius:0;width:2px"></i>allowed TOM ${kg(o.allowed)}</span>`;

/* ---------- Reiter CG ---------- */
function momRows(o) {
  const r = (n, m, x, sm, b) => `<tr${sm ? ' class="sum"' : ''}><td>${n}</td><td>${fmt(m)}</td><td>${f2(x)}</td><td${cls(b)}>${fmt(m * x)}</td></tr>`;
  let h = '<tr><th>Item</th><th>kg</th><th>arm m</th><th>moment kgm</th></tr>';
  for (const it of o.it) if (it.m > 0 || it.k) h += r(it.n, it.m, it.x);
  h += r('Zero fuel mass', o.zfm.m, o.zfm.x, 1) + r('Take-off fuel', o.tof, o.fuelT.x) + r('Take-off mass', o.tom.m, o.tom.x, 1);
  return h;
}

/* ---------- Reiter Trim: Trimmblatt ---------- */
function allowRows(o) {
  const a = [['MZFM + take-off fuel', R.LIM.MZFM + o.tof, 'MZFM'], ['MTOM', R.LIM.MTOM, 'MTOM'], ['MLM + trip fuel', R.LIM.MLM + o.trip, 'MLM']];
  return '<tr><th>Limit</th><th>Take-off mass</th></tr>' + a.map(([n, v, k]) => `<tr${o.by === k ? ' class="min"' : ''}><td>${n}${o.by === k ? ' <small>lowest: the limit</small>' : ''}</td><td>${kg(v)}</td></tr>`).join('') +
    `<tr class="sum"><td>Actual take-off mass</td><td${cls(o.under < -0.5)}>${kg(o.tom.m)}</td></tr><tr><td>${o.under >= 0 ? 'Underload' : 'Overload'}</td><td${cls(o.under < -0.5)}>${kg(Math.abs(o.under))}</td></tr>`;
}
function idxRows(o) {
  const r = (n, v, sm, b, small) => `<tr${sm ? ' class="sum"' : ''}><td>${n}${small ? '<small>' + small + '</small>' : ''}</td><td${cls(b)}>${sm ? f1(v) : sg1(v)}</td></tr>`;
  let h = '<tr><th>Item</th><th>Index</th></tr>' + r('Dry operating index (DOI)', R.DOI, 1);
  for (const it of o.it) if (it.id !== 'dom' && (it.m > 0 || it.k === 'pax')) h += r(it.n, R.idx(it.m, it.x));
  const iZ = R.pctToIdx(o.zfm.p, o.zfm.m), iT = R.pctToIdx(o.tom.p, o.tom.m), iL = R.pctToIdx(o.lm.p, o.lm.m);
  h += r('Zero fuel index', iZ, 1, o.zfm.st === 'fwd' || o.zfm.st === 'aft', f1(o.zfm.p) + ' % MAC') + r('Take-off fuel', iT - iZ) + r('Take-off index', iT, 1, o.tom.st === 'fwd' || o.tom.st === 'aft', f1(o.tom.p) + ' % MAC') + r('Trip fuel burned', iL - iT) + r('Landing index', iL, 1, o.lm.st === 'fwd' || o.lm.st === 'aft', f1(o.lm.p) + ' % MAC');
  return h;
}
function lmcHtml(o) {
  const s = S.sheet; if (!s) return '';
  const dTL = o.tl - s.tl, dF = o.tof - s.tof, ok = Math.abs(dTL) <= 500 && Math.abs(dF) <= 500 && [o.zfm, o.tom, o.lm].every(q => q.st === 'ok') && o.under >= 0;
  return `<b>Last-minute change</b> against the printed sheet: traffic load ${dTL >= 0 ? '+' : '−'}${kg(Math.abs(dTL))}${dF ? ', fuel ' + (dF > 0 ? '+' : '−') + kg(Math.abs(dF)) : ''}.<br>TOM ${kg(s.tom.m)} → <b>${kg(o.tom.m)}</b> · CG ${f1(s.tom.p)} → <b>${f1(o.tom.p)} % MAC</b> · trim ${f1(s.trim)} → <b>${f1(o.trim)} UP</b>.<br>` +
    (ok ? '<span class="f">Within the LMC limit of this model (±500 kg): enter it on the sheet and check the trim.</span>' : '<b style="color:var(--ar-bad)">Beyond the LMC limit or a limit exceeded: issue a new load sheet.</b>');
}

/* ---------- Bedienung ---------- */
const swc = (id, k) => { const e = $(id); e.addEventListener('change', () => { S[k] = e.checked; if (k === 'saw' && S.saw) go('saw'); else if (k === 'saw' && S.view === 'saw') go('all'); changed(); syncUi(); }); };
swc('#lblBtn', 'labels'); swc('#sawBtn', 'saw'); swc('#rulBtn', 'rulers');
$$('#preSeg [data-pre]').forEach(b => b.addEventListener('click', () => act('pre:' + b.dataset.pre)));
$$('#pmSeg [data-pm]').forEach(b => b.addEventListener('click', () => act('pm:' + b.dataset.pm)));
$$('#skinSeg [data-skin]').forEach(b => b.addEventListener('click', () => { S.skin = b.dataset.skin; setSkin(S.skin); changed(); syncUi(); }));
$$('#mvBtns [data-go], #lmcBtns [data-go]').forEach(b => b.addEventListener('click', () => act(b.dataset.go)));
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.weigh) { S.weigh = false; go('all'); } if (!S.play && S.t >= flightT() - 0.05) S.t = 0; S.play = !S.play; changed(); syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { S.t = 0; S.play = false; changed(); syncUi(); });
const tSl = $('#tSl');
tSl.addEventListener('input', () => { S.play = false; S.weigh = false; S.t = +tSl.value; changed(); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function setOut(id, v) { const e = $(id); if (e && e.textContent !== v) e.textContent = v; }
function setHtml(el, h) { if (typeof el === 'string') el = $(el); if (el && el._h !== h) { el._h = h; el.innerHTML = h; } }
function syncUi() {
  $('#lblBtn').checked = S.labels; $('#sawBtn').checked = S.saw; $('#rulBtn').checked = S.rulers;
  $$('#preSeg [data-pre]').forEach(b => b.setAttribute('aria-pressed', b.dataset.pre === S.pre));
  $$('#skinSeg [data-skin]').forEach(b => { const on = b.dataset.skin === S.skin; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  $$('#pmSeg [data-pm]').forEach(b => { const on = +b.dataset.pm === S.L.pm; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  $$('#zones [data-z]').forEach(e => { e.value = S.L.pax[+e.dataset.z]; });
  $$('#holds [data-h]').forEach(e => { e.value = S.L[e.dataset.h]; });
  $('#tofSl').value = S.L.tof; $('#tripSl').value = S.L.trip;
  buildViews(); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  tSl.max = flightT(); tSl.value = S.t; setOut('#tOut', hmm(S.t));
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Fly');
  setOut('#hudT', S.weigh ? 'Weighing' : S.t > 0.05 ? 'In flight' : 'Loaded aircraft');
  uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Maximum take-off mass', kg(R.LIM.MTOM)], ['Maximum landing mass', kg(R.LIM.MLM)], ['Maximum zero fuel mass', kg(R.LIM.MZFM)], ['Usable fuel', kg(R.LIM.FUEL)],
    ['Dry operating mass (model)', kg(R.DOM.m) + ' · ' + f1(R.pct(R.DOM.x)) + ' % MAC'], ['Seats (model)', R.NSEATS + ' in ' + R.SEAT.rows + ' rows (16 business, 182 economy)'], ['Holds, max. load', fmt(R.HOLDS[0].max) + ' kg fwd · ' + fmt(R.HOLDS[1].max) + ' kg aft and bulk'], ['MAC', R.MAC + ' m, LEMAC ' + f2(R.LEMAC) + ' m'],
    ['Datum', 'at the nose'], ['CG limits (model)', '15–20 % fwd · 38–33 % aft'], ['Standard masses', '84 kg adult · 35 kg child · 13 kg bag'], ['Index', '(arm − ' + R.IDX.ref + ' m) × mass ÷ 1,000 + 50']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true; uiDirty = true;
}
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });

/* ---------- Bild einstellen ---------- */
let rulKey = '';
const DISP = { pax: [null, null, null, null], h1: null, h2: null, fuel: null };
function placeAll(dt) {
  const o = solveNow(); cur = o;
  const a = air(), w = S.weigh;
  park((w ? SCALES.h : 0) + 7 * a, a);
  SCALES.g.visible = w;
  // Sichtbares Beladen: Passagiere, Koffer und Treibstoff laufen den Zielwerten nach
  const D = DISP, step = (v, t, r) => v === null || dt < 0 ? t : v < t ? Math.min(t, v + r * dt) : Math.max(t, v - r * dt);
  const fast = S.play || dt < 0;
  for (let i = 0; i < 4; i++) D.pax[i] = fast ? S.L.pax[i] : step(D.pax[i], S.L.pax[i], 40);
  D.h1 = fast ? S.L.h1 : step(D.h1, S.L.h1, 3000); D.h2 = fast ? S.L.h2 : step(D.h2, S.L.h2, 3000);
  D.fuel = S.play ? o.now.fuel : step(D.fuel, o.now.fuel, 8000);
  placePax({ pax: D.pax.map(Math.round) }, !w); placeHolds(D, !w); placeFuel(w ? 0 : D.fuel, !w);
  for (const z of ZONE3) z.m.visible = !w;
  const x = w ? R.BEM.x : o.now.x, p = R.pct(x), m = w ? R.BEM.m : o.now.m;
  D.x = fast || w || D.x == null ? x : lerp(D.x, x, 1 - Math.exp(-dt * 5)); placeCG(D.x, true);
  placeTrim(o.trim);
  RUL.visible = S.rulers; MACR.g.visible = S.rulers;
  const mk = w ? [] : [[o.zfm, C.zfm, 'Z'], [o.lm, C.lm, 'L'], [o.tom, C.tom, 'T']].map(([q, c, t]) => ({ p: q.p, c, t }));
  const k = [f2(x), Math.round(m / 50), S.rulers, mk.map(q => f1(q.p)).join('/')].join();
  if (k !== rulKey) { rulKey = k; ARMR.draw({ x }); MACR.draw({ p }, m, mk); }
  SAW.g.visible = S.saw;
  if (S.saw) {
    const its = w ? [{ id: 'dom', m: R.BEM.m, x: R.BEM.x }] : o.it.concat([{ id: 'fuel', m: o.now.fuel, x: R.fuelAt(o.now.fuel).x }]);
    for (const id in SAW.blocks) if (!its.find(i => i.id === id)) SAW.blocks[id].visible = false;
    SAW.place(its, x, dt);
    SAWLB.forEach((lb, i) => { const it = its.find(q => q.id === ['dom', 'zA', 'zB', 'zC', 'zD', 'h1', 'h2', 'fuel'][i]); if (it) setLabel(lb, (it.id === 'dom' ? (w ? 'BEM' : 'DOM') : it.id === 'fuel' ? 'Fuel' : it.id[0] === 'z' ? 'Zone ' + it.id[1] : it.id === 'h1' ? 'Fwd hold' : 'Aft hold') + ' · ' + fmt(it.m) + ' kg', 'arm ' + f2(it.x) + ' m'); });
  }
  // Beschriftungen
  R.ZONES.forEach((z, i) => setLabel(ZLB[i], z.n, S.L.pax[i] + ' pax · ' + kg(S.L.pax[i] * S.L.pm)));
  R.HOLDS.forEach((h, i) => setLabel(HLB[i], h.n, kg(S.L[h.id]) + ' of ' + fmt(h.max)));
  setLabel(FLB, 'Fuel', kg(o.now.fuel) + ' · arm ' + f2(R.fuelAt(o.now.fuel).x) + ' m');
  setLabel(CGLB, w ? 'Empty CG' : S.t > 0.05 ? 'CG now' : 'CG at take-off', f1(p) + ' % MAC · arm ' + f2(x) + ' m');
  CGLB.d.style.setProperty('--c', !w && (S.t > 0.05 ? o.now.st : o.tom.st) !== 'ok' ? '#e0364b' : C.cg);
  if (S.saw) setLabel(PIVLB, 'Balances here: CG', 'arm ' + f2(x) + ' m · ' + f1(p) + ' % MAC');
  setLabel(MACLB, 'MAC ' + R.MAC + ' m', 'LEMAC at ' + f2(R.LEMAC) + ' m');
  setLabel(TRLB, 'Stabiliser trim', f1(o.trim) + ' units nose up');
  if (w) { const r = R.weigh(R.BEM.m, R.BEM.x); SCLB.forEach((lb, i) => setLabel(lb, i ? (i === 1 ? 'Right main' : 'Left main') : 'Nose gear', kg(i ? r.main : r.nose) + ' · arm ' + f2(i ? R.ARM.main : R.ARM.nose) + ' m')); }
}
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 250 : 600)) return; lastPanel = now;
  const o = cur, vis = n => !$('[data-panel=' + n + ']').hidden;
  if (vis('load')) {
    R.ZONES.forEach((z, i) => setHtml('#zo' + i, `${S.L.pax[i]} pax<small>${kg(S.L.pax[i] * S.L.pm)}</small>`));
    R.HOLDS.forEach(h => setHtml('#ho' + h.id, `${kg(S.L[h.id])}<small>${f1(S.L[h.id] / h.max * 100)} %</small>`));
    setHtml('#tofOut', `${kg(S.L.tof)}<small>block ${fmt(S.L.tof + R.LIM.TAXI)}</small>`);
    setHtml('#tripOut', `${kg(S.L.trip)}<small>${hmm(flightT())} h</small>`);
    setHtml('#massTab', massRows(o)); setHtml('#massBar', massBar(o)); setHtml('#massLeg', massLeg(o));
  }
  if (vis('cg')) {
    const b = (q, n) => `<div class="${q.st !== 'ok' ? 'bad' : ''}"><b>${f1(q.p)} %</b><small>${n} · ${kg(q.m)}${q.st !== 'ok' ? ' · ' + ST[q.st] : ''}</small></div>`;
    setHtml('#cgBig', b(o.zfm, 'ZFM') + b(o.tom, 'TOM') + b(o.lm, 'LM'));
    envChart($('#envCv'), o);
    setHtml('#momTab', momRows(o));
    setHtml('#cgCalc', `<b>CG at take-off</b> = ${fmt(o.tom.m * o.tom.x)} kgm ÷ ${kg(o.tom.m)} = <b>${f2(o.tom.x)} m</b><br><b>% MAC</b> = (${f2(o.tom.x)} − ${f2(R.LEMAC)}) ÷ ${R.MAC} × 100 = <b>${f1(o.tom.p)} %</b>`);
    const mv = $('#mvCalc'); mv.hidden = !S.mv;
    if (S.mv) { const v = S.mv; setHtml(mv, `<b>Moved</b> ${v.what}.<br>Δ CG = m × d ÷ M = ${fmt(v.m)} × ${f2(v.d)} ÷ ${fmt(v.M)} = <b>${f2(v.dx)} m</b> = ${sg1(v.dx / R.MAC * 100)} % MAC<br>CG at take-off ${f1(v.p0)} → <b>${f1(v.p1)} % MAC</b>`); }
  }
  if (vis('trim')) {
    setHtml('#lsMass', massRows(o, 1)); setHtml('#lsAllow', allowRows(o)); setHtml('#lsIdx', idxRows(o));
    envChart($('#idxCv'), o, { idx: 1 });
    const tb = $('#trimBox'); tb.style.setProperty('--c', o.trim < 0.6 || o.trim > 9.4 ? '#e0364b' : '#1d6fe0');
    setHtml(tb, `<b>Take-off trim ${f1(o.trim)} units nose up</b><span>From the take-off CG of ${f1(o.tom.p)} % MAC. Forward CG needs more nose-up trim.${o.trim < 0.6 || o.trim > 9.4 ? ' Outside the green band: the CG is outside the limits.' : ''}</span>`);
    trimChart($('#trimCv'), o.trim, S.sheet ? S.sheet.trim : undefined);
    const lc = $('#lmcCalc'); lc.hidden = !S.sheet; if (S.sheet) setHtml(lc, lmcHtml(o));
  }
}

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function tick(now) {
  requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play) { S.t = Math.min(flightT(), S.t + dt * flightT() / 22); if (S.t >= flightT()) { S.play = false; syncUi(); } uiDirty = true; }
  const y0 = ACF.position.y;
  placeAll(dt);
  // Kamera steigt und sinkt mit dem Flugzeug
  const dy = ACF.position.y - y0; if (dy && !tw) { camera.position.y += dy; controls.target.y += dy; }
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e);
    if (u >= 1) tw = null; camera.lookAt(controls.target);
  } else controls.update();
  if (now - lastUi > 200 || uiDirty) {
    lastUi = now; uiDirty = false;
    const hh = hudHtml(cur); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; }
    envChart($('#hudCv'), S.weigh ? null : cur, { mini: 1 });
    setOut('#hudCap', S.weigh ? 'Readings on the three scales' : S.t > 0.05 ? 'Flight sped up · fuel ' + kg(cur.now.fuel) : 'Allowed TOM ' + kg(cur.allowed) + ' (' + cur.by + ')');
    setOut('#tOut', hmm(S.t));
    if (document.activeElement !== tSl) tSl.value = S.t;
  }
  renderer.render(scene, camera); updLabels();
  updCall(cur);
  if (callEl.classList.contains('on')) $('#hint').classList.add('gone');
  drawPanels(now);
}

/* ---------- Start ---------- */
buildLoad(); buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => { S.tab = n; if (n === 'trim' && S.view === 'saw') go('all'); changed(); syncUi(); }, onLayout: resize });
placeAll(-1); resize(); syncUi(); go('all', true);
$('#load').classList.add('done');
setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
window.MB = { S, R, E, go, act, openLesson, syncUi, camera, controls, solveNow, SAW, FUEL, CGB, MACR, PAXM, HOLD3, LESSONS };
