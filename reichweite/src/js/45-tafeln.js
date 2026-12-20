// Grafiken im Menü (Canvas 640 × 400): eine allgemeine Zeichenhilfe und je Teil die Kurven, wie sie in der Prüfung vorkommen:
// Widerstand über IAS, Verbrauch über TAS mit Tangente aus dem Ursprung (mit Wind verschoben), spezifische Reichweite über Mach,
// beste Reichweite je Höhe, Verbrauch in der Warteschleife, Schub- und Leistungsüberschuss, Vx und Vy über der Höhe,
// Gleitpolare (Sinken über TAS) und die Kosten je NM nach Cost Index.
function niceStep(v) { const p = Math.pow(10, Math.floor(Math.log10(v || 1))), n = v / p; return (n < 1.5 ? 1 : n < 3.5 ? 2 : n < 7.5 ? 5 : 10) * p; }
function chart(cvEl, o) {
  const dark = isDark(), W = cvEl.width, H = cvEl.height, g = cvEl.getContext('2d');
  const ink = dark ? '#eaf1fb' : '#0e1b2c', mut = dark ? '#8fa0bc' : '#5a6b80', grid = dark ? '#22355a' : '#dce5f0', bg = dark ? '#0c1628' : '#ffffff';
  g.save(); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const L = 74, R = 20, Tp = 34, B = 56, pw = W - L - R, ph = H - Tp - B;
  const X = v => L + (v - o.x.min) / (o.x.max - o.x.min) * pw, Yv = v => Tp + ph - (v - o.y.min) / (o.y.max - o.y.min) * ph;
  g.font = '600 17px Inter, system-ui, sans-serif'; g.lineWidth = 1; g.strokeStyle = grid; g.fillStyle = mut; g.textAlign = 'center';
  const xs = o.x.step || niceStep((o.x.max - o.x.min) / 5), ys = o.y.step || niceStep((o.y.max - o.y.min) / 4);
  for (let v = Math.ceil(o.x.min / xs) * xs; v <= o.x.max + 1e-9; v += xs) { const x = X(v); g.beginPath(); g.moveTo(x, Tp); g.lineTo(x, Tp + ph); g.stroke(); g.fillText(o.x.fmt ? o.x.fmt(v) : +v.toFixed(3), x, Tp + ph + 23); }
  g.fillText(o.x.label, L + pw / 2, H - 8);
  g.textAlign = 'right';
  for (let v = Math.ceil(o.y.min / ys) * ys; v <= o.y.max + 1e-9; v += ys) { const y = Yv(v); g.beginPath(); g.moveTo(L, y); g.lineTo(L + pw, y); g.stroke(); g.fillText(o.y.fmt ? o.y.fmt(v) : +v.toFixed(3), L - 8, y + 6); }
  g.save(); g.translate(19, Tp + ph / 2); g.rotate(-Math.PI / 2); g.textAlign = 'center'; g.fillText(o.y.label, 0, 0); g.restore();
  g.save(); g.beginPath(); g.rect(L, Tp, pw, ph); g.clip();
  (o.shade || []).forEach(s => { g.fillStyle = s.c || (dark ? 'rgba(255,255,255,.06)' : 'rgba(14,27,44,.06)'); g.fillRect(X(s.x0), Tp, X(s.x1) - X(s.x0), ph); if (s.n) { g.fillStyle = mut; g.font = '600 15px Inter, system-ui, sans-serif'; g.textAlign = 'center'; g.fillText(s.n, (X(s.x0) + X(s.x1)) / 2, Tp + ph - 10); } });
  (o.lines || []).forEach(t => { g.setLineDash(t.dash || [8, 6]); g.strokeStyle = t.c; g.lineWidth = t.w || 2; g.beginPath(); g.moveTo(X(t.x0), Yv(t.y0)); g.lineTo(X(t.x1), Yv(t.y1)); g.stroke(); g.setLineDash([]); if (t.dot0) { g.fillStyle = t.c; g.beginPath(); g.arc(X(t.x0), Yv(t.y0), 5, 0, TAU); g.fill(); } });
  for (const s of o.series) { g.strokeStyle = s.c; g.lineWidth = s.w || 3; g.setLineDash(s.dash || []); g.beginPath(); s.pts.forEach((p, i) => { i ? g.lineTo(X(p[0]), Yv(p[1])) : g.moveTo(X(p[0]), Yv(p[1])); }); g.stroke(); g.setLineDash([]); }
  g.restore();
  // senkrechte Marken mit Namen oben
  g.font = '700 16px Inter, system-ui, sans-serif'; g.textAlign = 'center';
  const used = [];
  (o.marks || []).forEach(m => {
    const px = X(m.x); if (px < L - 1 || px > L + pw + 1) return;
    g.strokeStyle = m.c; g.lineWidth = 2; g.setLineDash([3, 4]); g.beginPath(); g.moveTo(px, Tp + 2); g.lineTo(px, Tp + ph); g.stroke(); g.setLineDash([]);
    const ty = Tp - 10, w = g.measureText(m.n).width;   // eine Reihe; bei Überlappung wird der Text seitlich verschoben
    let cx = clamp(px, L + w / 2, L + pw - w / 2); for (const u of used) if (Math.abs(u.x - cx) < (u.w + w) / 2 + 6) cx = u.x + (cx >= u.x ? 1 : -1) * ((u.w + w) / 2 + 6);
    cx = clamp(cx, L + w / 2, L + pw - w / 2); used.push({ x: cx, w, y: ty });
    g.fillStyle = m.c; g.fillText(m.n, cx, ty + 4);
  });
  (o.dots || []).forEach(d => { const px = X(d.x), py = Yv(d.y); if (px < L - 2 || px > L + pw + 2 || py < Tp - 2 || py > Tp + ph + 2) return; g.fillStyle = d.c; g.strokeStyle = bg; g.lineWidth = 3; g.beginPath(); g.arc(px, py, d.r || 7, 0, TAU); g.fill(); g.stroke(); });
  // Legende oben links im Feld
  if (o.legend !== false) {
    g.font = '600 15px Inter, system-ui, sans-serif'; g.textAlign = 'left'; let lx = L + 10, ly = Tp + 20;
    const ls = o.series.filter(s => s.n);
    if (ls.length) { g.fillStyle = dark ? 'rgba(12,22,40,.8)' : 'rgba(255,255,255,.82)'; g.fillRect(L + 4, Tp + 4, Math.max(...ls.map(s => g.measureText(s.n).width)) + 44, ls.length * 21 + 8); }
    for (const s of ls) { g.fillStyle = s.c; if (s.dash) { for (let k = 0; k < 3; k++) g.fillRect(lx + k * 7, ly - 6, 4, 4); } else g.fillRect(lx, ly - 6, 18, 4); g.fillStyle = ink; g.fillText(s.n, lx + 24, ly); ly += 21; }
  }
  g.restore();
}
const CC = { D: '#0e1b2c', Dp: '#8796ab', Di: '#7c3aed', Dw: '#e8590c', T: '#16a34a', P: '#1d6fe0', ff: '#0e1b2c', sr: '#d6246e' };
const inkC = () => isDark() ? '#eaf1fb' : '#0e1b2c';
// Kurven für den ersten Teil der ersten Bahn (Startmasse) als Grundlage
function baseCurves() { const p = P(); return curves({ ac: S.mode === 'ci' ? 'a321' : S.ac, m: p.m, fl: p.fl || 20000, dT: p.dT, wind: S.mode === 'range' && p.cmp !== 'wind' ? p.wind : S.mode === 'range' ? (p.wind || -80) : (p.wind || 0), ci: p.ci }); }
const kt = v => v / KT;
function laneDots(C, fx, fy) { return SC ? SC.lanes.map((l, i) => { const o = l.o, c = o.ac === C.A ? null : null; const p = perf(ACS[o.ac], o.m, o.fl, l.run.ve0 || l.run.pts[0].ve, { dT: o.dT }); p.gs = p.vt + (o.wind || 0) * KT; p.sr = p.vt / KT / p.ff * 1000; return { x: fx(p), y: fy(p), c: LANE_C[i] }; }) : []; }

/* ---------- Reichweite ---------- */
function chartRange(cvEl) {
  const C = baseCurves(), rows = C.rows.filter(r => r.ok), jet = C.A.kind === 'jet', w = kt(C.wind), dk = isDark();
  const ink = inkC();
  if (S.chart === 'drag') {
    const ymax = Math.max(C.vmd.D * 2.4, ...rows.map(r => r.D).slice(0, 1)) / 1000;
    const xmax = Math.ceil(kt(rows[rows.length - 1].ve) / 50) * 50;
    chart(cvEl, { x: { min: Math.max(0, Math.floor(kt(C.lo) / 50) * 50 - 50), max: xmax, label: 'IAS (kt) at ' + flS(P().fl || 0), step: 50 }, y: { min: 0, max: Math.ceil(ymax / 10) * 10, label: 'Drag (kN)' },
      shade: [{ x0: kt(C.lo), x1: kt(C.vmd.ve), n: 'speed unstable' }],
      series: [{ n: 'Parasite', c: CC.Dp, w: 2, pts: rows.map(r => [kt(r.ve), r.Dp / 1000]) }, { n: 'Induced', c: CC.Di, w: 2, pts: rows.map(r => [kt(r.ve), r.Di / 1000]) },
        ...(jet ? [{ n: 'Wave', c: CC.Dw, w: 2, pts: rows.map(r => [kt(r.ve), r.Dw / 1000]) }] : []), { n: 'Total drag', c: ink, w: 3.4, pts: rows.map(r => [kt(r.ve), r.D / 1000]) }],
      marks: [{ x: kt(C.vmd.ve), n: 'VMD', c: ink }, ...(jet ? [{ x: kt(C.mrc.ve), n: 'MRC', c: CC.sr }] : [{ x: kt(C.vmp.ve), n: 'VMP', c: CC.P }])],
      dots: laneDots(C, p => kt(p.ve), p => p.D / 1000) });
  } else if (S.chart === 'ff') {
    // Verbrauch über TAS, Tangente aus (−Wind, 0): Gegenwind schiebt den Punkt nach rechts → schneller fliegen
    const xmax = Math.ceil(kt(rows[rows.length - 1].vt) / 50) * 50 + 20, ymax = Math.ceil(Math.max(...rows.map(r => r.ff)) * 1.08 / 500) * 500;
    const o0 = -w, best = rows.reduce((a, r) => (r.ff / (kt(r.vt) - o0) < a.ff / (kt(a.vt) - o0) ? r : a), rows[0]);
    const k = best.ff / (kt(best.vt) - o0);
    chart(cvEl, { x: { min: Math.min(0, o0 - 20), max: xmax, label: 'True airspeed (kt)', step: 100 }, y: { min: 0, max: ymax, label: 'Fuel flow (kg/h)' },
      lines: [{ x0: o0, y0: 0, x1: xmax, y1: k * (xmax - o0), c: CC.sr, dot0: true }],
      series: [{ n: jet ? 'Fuel flow (∝ thrust = drag)' : 'Fuel flow (∝ power)', c: ink, w: 3.4, pts: rows.map(r => [kt(r.vt), r.ff]) }, { n: w ? 'Tangent from the wind speed' : 'Tangent from the origin', c: CC.sr, w: 0.001, dash: [6, 4], pts: [] }],
      marks: [{ x: kt(C.minff.vt), n: jet ? 'Endurance' : 'VMP', c: CC.P }, { x: kt(best.vt), n: w ? 'Best for wind' : 'Max range', c: CC.sr }],
      dots: laneDots(C, p => kt(p.vt), p => p.ff) });
  } else if (S.chart === 'sr') {
    const xv = r => jet ? r.M : kt(r.vt), ymax = Math.ceil(Math.max(...rows.map(r => r.srg || r.sr)) * 1.12 / 20) * 20;
    chart(cvEl, { x: jet ? { min: Math.floor(rows[0].M * 20) / 20, max: Math.ceil(rows[rows.length - 1].M * 50) / 50, label: 'Mach', step: 0.05, fmt: v => v.toFixed(2).replace(/^0/, '') } : { min: Math.floor(kt(rows[0].vt) / 50) * 50, max: Math.ceil(kt(rows[rows.length - 1].vt) / 50) * 50, label: 'True airspeed (kt)', step: 50 },
      y: { min: 0, max: ymax, label: 'NM per tonne of fuel' },
      series: [{ n: 'Specific range (air)', c: ink, w: 3.4, pts: rows.map(r => [xv(r), r.sr]) }, ...(w ? [{ n: 'Over the ground with wind', c: CC.sr, w: 3, pts: rows.map(r => [xv(r), r.srg]) }] : [])],
      marks: [{ x: xv(C.mrc), n: jet ? 'MRC' : 'Max range', c: ink }, { x: xv(C.lrc), n: 'LRC', c: '#b45309' }, ...(w ? [{ x: xv(C.mrcw), n: 'Wind', c: CC.sr }] : [])],
      dots: laneDots(C, p => jet ? p.M : kt(p.vt), p => p.sr) });
  } else {
    // Beste spezifische Reichweite je Höhe für drei Massen
    const p = P(), ms = jet ? [Math.max(60, p.m - 15), p.m, Math.min(97, p.m + 15)] : [Math.max(19, p.m - 4), p.m, Math.min(29.5, p.m + 3)];
    const cols = ['#16a34a', ink, '#d48806'], sers = [], marks = [];
    let ymax = 0;
    ms.forEach((m, i) => { const r = srByLevel({ ac: S.ac, m, dT: p.dT }); const ok = r.rows.filter(x => x.ok); ymax = Math.max(ymax, ...ok.map(x => x.sr)); sers.push({ n: m + ' t', c: cols[i], w: i === 1 ? 3.4 : 2.4, pts: ok.map(x => [x.fl / 100, x.sr]) }); if (jet) marks.push({ x: r.opt.fl / 100, n: 'opt ' + m + ' t', c: cols[i] }); });
    chart(cvEl, { x: { min: 100, max: 410, label: 'Flight level', step: 50, fmt: v => 'FL' + v }, y: { min: 0, max: Math.ceil(ymax * 1.15 / 50) * 50, label: 'Best NM per tonne' }, series: sers, marks });
  }
}

/* ---------- Warteschleife ---------- */
function chartHold(cvEl) {
  const p = P(), ink = inkC();
  if (S.chart === 'ff') {
    const C = curves({ ac: S.ac, m: p.m, fl: p.fl, dT: p.dT }), rows = C.rows.filter(r => r.ok);
    chart(cvEl, { x: { min: Math.floor(kt(rows[0].ve) / 50) * 50, max: Math.ceil(kt(rows[rows.length - 1].ve) / 50) * 50, label: 'IAS (kt)', step: 50 }, y: { min: 0, max: Math.ceil(Math.max(...rows.map(r => r.ff)) * 1.1 / 500) * 500, label: 'Fuel flow (kg/h)' },
      shade: [{ x0: kt(C.lo), x1: kt(C.vmd.ve), n: 'speed unstable' }],
      series: [{ n: 'Fuel flow at ' + flS(p.fl), c: ink, w: 3.4, pts: rows.map(r => [kt(r.ve), r.ff]) }],
      marks: [{ x: kt(C.minff.ve), n: isJet() ? 'VMD = least fuel' : 'VMP = least fuel', c: CC.P }, ...(isJet() ? [] : [{ x: kt(C.vmd.ve), n: 'VMD', c: ink }])],
      dots: SC ? SC.lanes.map((l, i) => { const q = perf(ACS[l.o.ac], l.o.m, l.o.fl, l.run.ve0, { dT: l.o.dT }); return { x: kt(q.ve), y: q.ff, c: LANE_C[i] }; }) : [] });
  } else {
    // Flugdauer mit dem Holding-Treibstoff über der Höhe: Jet steigt, Propeller fällt
    const sers = [['a321', 'A321neo (jet)', '#1d6fe0', 70, 4], ['dash', 'Dash 8-400 (propeller)', '#16a34a', 24, 1.2]].map(([ac, n, c, m, f]) => {
      const pts = []; for (let fl = 2000; fl <= (ac === 'a321' ? 39000 : 25000); fl += ac === 'a321' ? 2000 : 1000) { const R = holdRun({ ac, m, fl, fuel: f, spd: ac === 'a321' ? 'minff' : 'vmp' }); pts.push([fl / 100, R.T * 60]); }
      return { n: n + ', ' + f + ' t', c, w: 3.2, pts };
    });
    chart(cvEl, { x: { min: 0, max: 400, label: 'Flight level', step: 100, fmt: v => 'FL' + v }, y: { min: 0, max: 240, label: 'Minutes of holding', step: 60 }, series: sers });
  }
}

/* ---------- Steigflug ---------- */
function chartClimb(cvEl) {
  const p = P(), ink = inkC(), A = ACS[S.ac], oei = p.n === 1;
  if (S.chart === 'xs') {
    const rows = []; const v0 = vsE(A, p.m) * 1.05, v1 = vmaxE(A, p.h0, p.dT);
    for (let k = 0; k <= 120; k++) { const v = v0 + (v1 - v0) * k / 120, q = perf(A, p.m, p.h0, v, { dT: p.dT, n: p.n, oei, rating: 'clb' }); rows.push(q); }
    const C = { vx: rows.reduce((a, r) => (r.Tav - r.D > a.Tav - a.D ? r : a)), vy: rows.reduce((a, r) => ((r.Tav - r.D) * r.vt > (a.Tav - a.D) * a.vt ? r : a)) };
    const gmax = Math.max(...rows.map(r => (r.Tav - r.D) / r.W * 100)), rmax = Math.max(...rows.map(r => (r.Tav - r.D) * r.vt / r.W / FT * 60));
    // zwei Kurven auf gemeinsamer Achse in Prozent des Höchstwerts
    chart(cvEl, { x: { min: Math.floor(kt(v0) / 50) * 50, max: Math.ceil(kt(v1) / 50) * 50, label: 'IAS (kt) at ' + (p.h0 ? ftS(p.h0) : 'sea level'), step: 50 }, y: { min: 0, max: 110, label: '% of the best', step: 25 },
      series: [{ n: 'Climb gradient (excess thrust), best ' + gmax.toFixed(1) + ' %', c: '#1d6fe0', w: 3.2, pts: rows.map(r => [kt(r.ve), Math.max(-5, (r.Tav - r.D) / r.W * 100 / gmax * 100)]) },
        { n: 'Rate of climb (excess power), best ' + fmt(rmax) + ' ft/min', c: '#d6246e', w: 3.2, pts: rows.map(r => [kt(r.ve), Math.max(-5, (r.Tav - r.D) * r.vt / r.W / FT * 60 / rmax * 100)]) }],
      marks: [{ x: kt(C.vx.ve), n: 'Vx', c: '#1d6fe0' }, { x: kt(C.vy.ve), n: 'Vy', c: '#d6246e' }, { x: kt(vmdE(A, p.m, oei)), n: 'VMD', c: ink }] });
  } else {
    const E = climbEnvelope({ ac: S.ac, m: p.m, dT: p.dT, n: p.n }), top = E[E.length - 1].ft;
    chart(cvEl, { x: { min: Math.floor(Math.min(...E.map(e => kt(e.vx))) / 50) * 50 - 50, max: Math.ceil(Math.max(...E.map(e => kt(e.vy))) / 50) * 50 + 20, label: 'IAS (kt)', step: 50 }, y: { min: 0, max: Math.ceil((top + 3000) / 5000) * 5000, label: 'Altitude (ft)', step: 10000, fmt: v => v ? (v / 1000) + 'k' : '0' },
      lines: [{ x0: 0, y0: top, x1: 999, y1: top, c: ink, dash: [4, 4], w: 1.5 }],
      series: [{ n: 'Vx', c: '#1d6fe0', w: 3.2, pts: E.map(e => [kt(e.vx), e.ft]) }, { n: 'Vy', c: '#d6246e', w: 3.2, pts: E.map(e => [kt(e.vy), e.ft]) }],
      marks: [] });
  }
}

/* ---------- Gleitflug ---------- */
function chartGlide(cvEl) {
  const p = P(), ink = inkC(), A = ACS[S.ac], h = Math.min(p.fl, 20000), rows = [];
  for (let f = 0.62; f <= 1.75; f += 0.01) { const q = perf(A, p.m, h, vmdE(A, p.m) * f, { dT: p.dT }); if (q.ve < vsE(A, p.m) * 1.03) continue; q.sink = q.vt * q.D / q.W / FT * 60; rows.push(q); }
  const w = p.wind || 0, best = rows.reduce((a, r) => ((kt(r.vt) + w) / r.sink > (kt(a.vt) + w) / a.sink ? r : a)), ms = rows.reduce((a, r) => (r.sink < a.sink ? r : a));
  const ymax = Math.ceil(Math.max(...rows.map(r => r.sink)) * 1.1 / 1000) * 1000, xmax = Math.ceil(kt(rows[rows.length - 1].vt) / 50) * 50 + 20;
  // y nach unten (Sinken): als negative Werte zeichnen
  const k = best.sink / (kt(best.vt) + w);
  chart(cvEl, { x: { min: Math.min(0, -w - 20), max: xmax, label: 'True airspeed (kt) at ' + flS(h), step: 100 }, y: { min: -ymax, max: 0, label: 'Sink (ft/min)', fmt: v => fmt(-v) },
    lines: [{ x0: -w, y0: 0, x1: xmax, y1: -k * (xmax + w), c: CC.sr, dot0: true }],
    series: [{ n: 'Glide polar', c: ink, w: 3.4, pts: rows.map(r => [kt(r.vt), -r.sink]) }],
    marks: [{ x: kt(ms.vt), n: 'VMP: least sink', c: '#1d6fe0' }, { x: kt(best.vt), n: w ? 'Best for wind' : 'VMD: best glide', c: CC.sr }],
    dots: [{ x: kt(ms.vt), y: -ms.sink, c: '#1d6fe0' }, { x: kt(best.vt), y: -best.sink, c: CC.sr }] });
}

/* ---------- Cost Index ---------- */
function chartCI(cvEl) {
  const p = P(), ink = inkC(), C = curves({ ac: 'a321', m: p.m, fl: p.fl, dT: p.dT, wind: p.wind, ci: p.ci }), rows = C.rows.filter(r => r.ok && r.M > 0.6);
  const fuel = r => r.ff / (r.gs / KT), time = r => p.ci * 60 / (r.gs / KT);
  const ymax = Math.ceil(Math.max(...rows.map(r => fuel(r) + time(r))) * 1.1 / 2) * 2;
  chart(cvEl, { x: { min: 0.6, max: 0.84, label: 'Mach', step: 0.04, fmt: v => v.toFixed(2).replace(/^0/, '') }, y: { min: 0, max: ymax, label: 'Cost per NM (kg of fuel equivalent)' },
    series: [{ n: 'Fuel', c: '#1d6fe0', w: 2.6, pts: rows.map(r => [r.M, fuel(r)]) }, { n: 'Time (CI ' + p.ci + ' kg/min)', c: '#16a34a', w: 2.6, pts: rows.map(r => [r.M, time(r)]) }, { n: 'Total', c: ink, w: 3.6, pts: rows.map(r => [r.M, fuel(r) + time(r)]) }],
    marks: [{ x: C.mrc.M, n: 'MRC', c: '#1d6fe0' }, { x: C.econ.M, n: 'ECON', c: CC.sr }],
    dots: [{ x: C.econ.M, y: fuel(C.econ) + time(C.econ), c: CC.sr }] });
}
const CHARTS = { range: chartRange, hold: chartHold, climb: chartClimb, glide: chartGlide, ci: chartCI };
