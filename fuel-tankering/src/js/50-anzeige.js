// Karte oben rechts und Grafiken in den Reitern und Lektionen.
function setOut(sel, v) { const e = $(sel); if (e && e._v !== v) { e._v = v; e.textContent = v; } }
function setHtml(sel, v) { const e = $(sel); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }
const PHASE = { taxi: 'Taxi', climb: 'Climb', cruise: 'Cruise', descent: 'Descent' }, LIMNAME = { need: 'the fuel you need to fly home', mlm: 'the maximum landing mass', tom: 'the take-off mass', tank: 'the tanks' }, city = () => R.AD[S.p.to][2];
const kindOf = () => P.x < 1 ? 'No tankering' : P.full ? 'Full tankering' : 'Partial tankering';
const dl = r => '<dl>' + r.map(q => `<dt>${q[0]}</dt><dd${q[2] ? ` class="${q[2]}"` : ''}>${q[1]}</dd>`).join('') + '</dl>', bigN = (v, u) => `<div class="big">${v}<small>${u}</small></div>`;
function hudData() {
  const q = R.at(F, S.t), m = S.mode;
  if (m === 'fly' && S.case >= 0 && S.pick < 0) return { c: COL.trip, t: 'What do you load?', b: dl([['Zurich', S.p.pA + ' €/t'], [city(), S.p.pB + ' €/t'], ['Break-even', fmt(P.be) + ' €/t'], ['Room for', kg10(R.plan(Object.assign({}, S.p, { x: 1e9 })).max) + ' kg']]), cap: '' };
  if (m === 'fly') { const ph = q.s.id === 'turn' ? (P.buy > 30 ? 'Refuelling in ' : 'Turnaround in ') + city() : PHASE[q.s.id] + (q.back ? ' to Zurich' : ' to ' + city()); return { c: P.x < 1 ? COL.buy : P.full ? COL.back : COL.save, t: kindOf(), b: bigN(kg10(q.fob), 'kg on board') + (P.x > 1 ? dl([['For the way back', kg10(P.x) + ' kg'], ['Burned to carry it', kg10(P.burn) + ' kg']]) : ''), cap: ph }; }
  if (m === 'turn') return { c: P.buy > 30 ? COL.buy : COL.back, t: P.buy > 30 ? 'Refuelling in ' + city() : 'Nothing to refuel', b: bigN(kg10(q.fob), 'kg in the tanks'), cap: `Needed for the way back: ${kg10(P.need + P.rsv)} kg with reserves` };
  if (m === 'frost') return S.frost ? { c: COL.bad, t: 'Frost on the wing', b: bigN('No', 'take-off'), cap: 'First the wing must be clean.' } : { c: '#16a34a', t: 'Clean wing', b: bigN(kg10(P.rsv + P.x), 'kg of cold fuel'), cap: 'Evening, after landing' };
  if (m === 'co2' && P.x < 1) return { c: '#6f86a6', t: 'CO₂ of one flight', b: bigN(fmt(P.co2trip), 'kg') + dl([['Fuel burned', kg10(P.trip + R.AC.taxi) + ' kg'], ['Cube, edge', edgeOf(P.co2trip).toFixed(1) + ' m']]), cap: 'Gas at 15 °C and 1,013 hPa' };
  if (m === 'co2') return { c: COL.burn, t: 'CO₂ of one flight', b: bigN(fmt(P.co2), 'kg more') + dl([['Whole flight', fmt(P.co2trip) + ' kg'], ['Cube, edge', P.x > 1 ? edgeOf(P.co2).toFixed(1) + ' m' : '0 m']]), cap: 'Gas at 15 °C and 1,013 hPa' };
  if (m === 'day') return { c: COL.burn, t: 'Tankering in Europe', b: bigN(fmt(R.ECAC.co2), 't CO₂ per year') + dl([['One day', fmt(R.ECAC.co2 / 365) + ' t'], ['Cube, edge', fmt(DAYE) + ' m']]), cap: 'EUROCONTROL estimate, traffic of 2018' };
  if (m === 'lim') return { c: { need: COL.back, mlm: COL.trip, tom: COL.buy, tank: '#0d9488' }[P.by], t: P.by === 'need' ? 'Everything fits' : 'Limit reached', b: bigN(kg10(P.max), 'kg at most') + dl([['Landing mass', kg10(P.lm) + ' kg'], ['Take-off mass', kg10(P.tom) + ' kg']]), cap: 'Set by ' + LIMNAME[P.by] };
  if (m === 'bal') { const n5 = Math.round(P.net / 5) * 5 || 0; return { c: n5 > 0 ? '#16a34a' : n5 ? COL.bad : COL.save, t: n5 > 0 ? 'It pays' : n5 ? 'It costs money' : 'Break-even', b: bigN((n5 < 0 ? '−' : n5 ? '+' : '') + fmt(Math.abs(n5)), '€ per flight') + dl([['Break-even', fmt(P.be) + ' €/t'], [city(), S.p.pB + ' €/t']]), cap: `One coin is ${coinE} €` }; }
  const y = R.year(P, S.share); return { c: y.ok ? '#16a34a' : COL.bad, t: y.ok ? 'Rule met' : 'Below 90 %', b: bigN(y.pct.toFixed(1), '% refuelled') + dl([['Tankered flights', y.n + ' of 365'], ['More CO₂', fmt(y.co2) + ' t']]), cap: y.ok ? '' : `Fine at least ${fmt(Math.round(y.fine / 1000) * 1000)} €` };
}
function updHud() { const h = hudData(); $('#hud').classList.toggle('slim', /big/.test(h.b) && (S.mode === 'fly' || S.mode === 'lim')); $('#hudDot').style.setProperty('--c', h.c); setOut('#hudT', h.t); setHtml('#hudBody', h.b); setOut('#hudCap', h.cap); }

/* ---------- Grafiken ---------- */
function chartBase(cvs) {
  const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement), c = (n, d) => cs.getPropertyValue(n).trim() || d;
  return { g, W: cvs.width, H: cvs.height, ink: c('--ar-text', TH.ink), muted: c('--ar-muted', TH.muted), grid: c('--ar-border', TH.line) };
}
function axes(b, x, y, xl) {   // x, y: { a, b, ticks, f }
  const { g, W, H, muted, grid } = b, L = 78, R = W - 18, U = 20, B = H - 58, X = v => L + (R - L) * (v - x.a) / (x.b - x.a), Y = v => B - (B - U) * (v - y.a) / (y.b - y.a);
  g.font = '600 18px ' + FONT; g.fillStyle = muted; g.strokeStyle = grid; g.lineWidth = 1.5; g.textBaseline = 'middle'; g.textAlign = 'right';
  y.ticks.forEach(v => { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(R, Y(v)); g.stroke(); g.fillText(y.f(v), L - 8, Y(v)); }); g.textAlign = 'center'; x.ticks.forEach(v => g.fillText(x.f(v), Math.min(X(v), W - g.measureText(x.f(v)).width / 2 - 2), B + 18)); g.fillText(xl, (L + R) / 2, H - 12);
  return { X, Y, L, R, U, B };
}
const line = (g, A, pts, c, w, dash) => { g.strokeStyle = c; g.lineWidth = w || 4; g.setLineDash(dash || []); g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](A.X(p[0]), A.Y(p[1]))); g.stroke(); g.setLineDash([]); };
const put = (b, s, x, y, c, al) => { const g = b.g; g.font = '700 18px ' + FONT; g.textAlign = al || 'left'; g.textBaseline = 'middle'; g.lineWidth = 5; g.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--ar-bg').trim() || '#fff'; g.lineJoin = 'round'; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y); };
const CHART = {
  // Nötiger Preisunterschied nach Flugzeit
  be(cvs) { const b = chartBase(cvs), g = b.g, A = axes(b, { a: 0, b: 5, ticks: [0, 1, 2, 3, 4, 5], f: v => v + ' h' }, { a: 0, b: 30, ticks: [0, 10, 20, 30], f: v => v + ' %' }, 'Flight time'), f = pc => { const o = []; for (let h = 0; h <= 5.001; h += 0.1) o.push([h, Math.min(30, R.beDiff(h, S.p.pA, pc))]); return o; }, pts = f(S.p.pc);
    g.globalAlpha = 0.14; g.fillStyle = '#16a34a'; g.beginPath(); g.moveTo(A.L, A.U); pts.forEach(p => g.lineTo(A.X(p[0]), A.Y(p[1]))); g.lineTo(A.R, A.U); g.fill(); g.globalAlpha = 1; if (S.p.pc > 0) line(g, A, f(0), b.muted, 3, [9, 7]); line(g, A, pts, COL.burn, 5);
    put(b, 'Tankering pays', A.X(0.5), A.Y(25), '#16a34a'); put(b, 'It costs money', A.X(4.95), A.Y(2.2), COL.burn, 'right'); const y = (S.p.pB / S.p.pA - 1) * 100, yy = clamp(y, 0, 30); g.fillStyle = COL.trip; g.beginPath(); g.arc(A.X(P.L.h), A.Y(yy), 9, 0, TAU); g.fill(); g.strokeStyle = b.ink; g.lineWidth = 2; g.stroke(); put(b, 'Our flight', A.X(P.L.h) + 16, A.Y(yy), b.ink); },
  // Gewinn oder Verlust nach Menge, für drei Ziele zum selben Preis
  year(cvs) { const b = chartBase(cvs), g = b.g, A = axes(b, { a: 0, b: 100, ticks: [0, 25, 50, 75, 100], f: v => v + ' %' }, { a: 0, b: 100, ticks: [0, 25, 50, 75, 100], f: v => v + ' %' }, 'Flights with tankered fuel'); g.globalAlpha = 0.14; g.fillStyle = '#16a34a'; g.fillRect(A.L, A.Y(100), A.R - A.L, A.Y(90) - A.Y(100)); g.globalAlpha = 1; line(g, A, [[0, 90], [100, 90]], COL.bad, 3, [9, 7]); put(b, '90 %', A.R - 4, A.Y(90) + 18, COL.bad, 'right');
    line(g, A, [[0, 100], [100, R.year(P, 100).pct]], COL.buy, 5); const y = R.year(P, S.share); g.fillStyle = y.ok ? COL.buy : COL.bad; g.beginPath(); g.arc(A.X(S.share), A.Y(y.pct), 9, 0, TAU); g.fill(); },
};
const CAP = { be: 'How much dearer the destination must be, by flight time. Dashed: without CO₂ cost.', year: 'Fuel refuelled at the airport as a share of the fuel required there.' };
const chartTag = k => `<canvas class="chart" data-ch="${k}" width="640" height="340" aria-label="${CAP[k]}"></canvas><p class="scrcap">${CAP[k]}</p>`;
