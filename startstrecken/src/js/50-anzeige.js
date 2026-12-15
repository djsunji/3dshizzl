// Anzeigen: Fahrtmesser mit V1/VR/V2 oben rechts, Ansage oben links, Grafiken, Tabellen, Urteil und Ereignisliste im Menü.
function setOut(id, v) { const e = typeof id === 'string' ? $(id) : id; if (e && e.textContent !== v) e.textContent = v; }
function setHtml(id, v) { const e = $(id); if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement);
  return { g, ink: cs.getPropertyValue('--ar-text').trim() || TH.ink, muted: cs.getPropertyValue('--ar-muted').trim() || TH.muted, grid: cs.getPropertyValue('--ar-border').trim() || TH.grid, bg: cs.getPropertyValue('--ar-bg').trim() || '#fff' }; }
const FNT = (w, s) => `${w} ${s}px Inter, system-ui, sans-serif`;
const isDk = () => isDark();
const cOk = () => isDk() ? '#3ccf7a' : C.ok, cBad = () => isDk() ? '#ff6b78' : C.bad;

/* ---------- Fahrtmesser (wie auf dem PFD) ---------- */
const hudCv = $('#hudCv');
function drawHud() {
  const g = hudCv.getContext('2d'), Wd = hudCv.width, Hd = hudCv.height, s = cur; g.clearRect(0, 0, Wd, Hd);
  g.fillStyle = '#0b111c'; g.fillRect(0, 0, Wd, Hd);
  if (!s || !RUN) return;
  // Fahrtband links
  const x0 = 14, w = 118, y0 = 12, h = Hd - 24, mid = y0 + h / 2, pxKt = h / 80, v = s.v;
  g.fillStyle = '#4b5563'; g.fillRect(x0, y0, w, h);
  g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip();
  g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 2; g.font = FNT(700, 22); g.textAlign = 'right'; g.textBaseline = 'middle';
  for (let k = Math.floor((v - 45) / 10) * 10; k <= v + 45; k += 10) { if (k < 30) continue; const y = mid - (k - v) * pxKt; g.beginPath(); g.moveTo(x0 + w - 16, y); g.lineTo(x0 + w, y); g.stroke(); if (k % 20 === 0) g.fillText(k, x0 + w - 22, y); }
  // V-Geschwindigkeiten (cyan), nur am Boden und kurz danach
  const bugs = RUN.kind === 'ldg' ? [['REF', RUN.L.vref]] : [['1', RUN.v1], ['R', RUN.vr], ['2', RUN.v2]];
  g.font = FNT(800, 19); g.textAlign = 'left';
  for (const [n, b] of bugs) { const y = mid - (b - v) * pxKt; if (y < y0 - 10 || y > y0 + h + 10) continue; g.fillStyle = '#22d3ee'; g.fillRect(x0 + w - 12, y - 1.5, 12, 3); g.fillText(n, x0 + w - 40 - (n.length > 1 ? 22 : 0), y); }
  // VMCG am Rand (rot-weiss)
  if (RUN.kind === 'to') { const y = mid - (P.AC.vmcg - v) * pxKt; g.fillStyle = '#ef4444'; g.fillRect(x0 + w - 5, Math.max(y0, y), 5, Math.max(0, y0 + h - Math.max(y0, y))); }
  g.restore();
  // Kasten mit der Fahrt
  g.fillStyle = '#000'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0 + 6, mid - 20); g.lineTo(x0 + w - 18, mid - 20); g.lineTo(x0 + w - 6, mid); g.lineTo(x0 + w - 18, mid + 20); g.lineTo(x0 + 6, mid + 20); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#3ee07a'; g.font = FNT(800, 28); g.textAlign = 'right'; g.fillText(Math.max(0, Math.round(v)), x0 + w - 24, mid + 1);
  g.fillStyle = '#9aa7b8'; g.font = FNT(600, 14); g.textAlign = 'left'; g.fillText('IAS kt', x0, y0 + h + 7);
  // Triebwerke und Werte rechts
  const xr = x0 + w + 22;
  g.font = FNT(700, 15); g.fillStyle = '#9aa7b8'; g.textBaseline = 'alphabetic';
  [['ENG 1', s.thr ? s.thr[0] : 1], ['ENG 2', s.thr ? s.thr[1] : 1]].forEach(([n, th], i) => {
    const bx = xr + i * 58, by = 30, bh = 92; g.fillStyle = '#9aa7b8'; g.textAlign = 'center'; g.fillText(n, bx + 18, by - 8);
    g.strokeStyle = '#5b6676'; g.lineWidth = 2; g.strokeRect(bx + 6, by, 24, bh);
    const failed = RUN.fe && i === 0 && S.t >= RUN.fe.t || (RUN.kind === 'climb' && RUN.oei && i === 0);
    const rev = s.rev > 0.05;
    g.fillStyle = failed ? '#f59e0b' : rev ? '#22d3ee' : '#3ee07a'; const fh = (failed ? 0 : rev ? 0.35 : th) * bh; g.fillRect(bx + 8, by + bh - fh, 20, fh);
    g.font = FNT(800, 14); g.fillStyle = failed ? '#f59e0b' : rev ? '#22d3ee' : '#e5e7eb'; g.fillText(failed ? 'FAIL' : rev ? 'REV' : Math.round(th * 100) + '%', bx + 18, by + bh + 17); g.font = FNT(700, 15);
  });
  g.textAlign = 'left'; g.font = FNT(600, 15); g.fillStyle = '#9aa7b8';
  const rows = [['ALT', s.h < 0.3 ? 'on runway' : Math.round(s.h / FT) + ' ft'], ['GS', Math.round(Math.max(0, s.gs) / KT) + ' kt'], ['DIST', fmt(RUN.kind === 'ldg' ? s.x - RW.thr : s.x) + ' m']];
  rows.forEach(([a, b], i) => { const y = 184 + i * 23; g.fillStyle = '#9aa7b8'; g.fillText(a, xr, y); g.fillStyle = '#e5e7eb'; g.font = FNT(800, 16); g.textAlign = 'right'; g.fillText(b, Wd - 12, y); g.textAlign = 'left'; g.font = FNT(600, 15); });
  if (s.brk > 0.3) { g.fillStyle = '#ef4444'; g.font = FNT(800, 13); g.fillText('BRAKES', xr, 161); }
  if (s.spd > 0.5) { g.fillStyle = '#22d3ee'; g.font = FNT(800, 13); g.fillText('SPOILERS', xr + 62, 161); }
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null;
  if (RUN && (RUN.kind === 'to' || RUN.kind === 'ldg')) {
    let e = null; for (const x of RUN.E) if (x.t <= S.t + 1e-6 && S.t - x.t < 3.2) e = x;
    if (e) { const k = e.k === 'fail' || e.c === 'red' ? 'red' : e.k === 'v1' && RUN.kind === 'to' && (S.sc === 'stop' || S.sc === 'vmcg') ? 'red' : e.k === 'screen' || e.k === 'gear' || e.c === 'grn' ? 'green' : 'blue';
      const say = { fail: 'Engine failure', v1: S.sc === 'stop' || S.sc === 'late' || S.sc === 'vmcg' ? 'Stop! Thrust idle, brakes, spoilers' : '"V1"', vr: '"Rotate"', lof: 'Lift-off', screen: (RUN.kind === 'to' ? (S.sc === 'go' ? RUN.scr : 35) : 35) + ' ft: end of the take-off distance', gear: '"Positive climb, gear up"', stopped: e.b,
        thr: '50 ft over the threshold', td: 'Touch-down: spoilers, brakes' + (S.ld === 'line' ? ', reverse' : '') }[e.k] || e.b;
      c = { k, s: RUN.kind === 'ldg' ? 'Landing' : 'Take-off', b: say }; }
  }
  if (RUN && RUN.kind === 'climb') { let e = null; for (const x of RUN.segEv) if (x.t <= S.t + 1e-6) e = x;
    if (e) c = { k: 'blue', s: RUN.oei ? 'One engine' : 'All engines', b: ['', '1st segment: gear retracting', '2nd segment: gear up, V2, take-off thrust', '3rd segment: level, accelerate, flaps up', 'Final segment: clean, max. continuous thrust'][e.seg] }; }
  const key = c ? c.k + c.b : '';
  if (callEl._k === key) return; callEl._k = key;
  callEl.className = c ? 'on ' + c.k : ''; callEl.innerHTML = c ? `<small>${c.s}</small><b>${c.b}</b>` : '';
}

/* ---------- Start: Strecken gegen die Piste ---------- */
function drawRwy() {
  const cvs = $('#rwyCv'), { g, ink, muted, grid } = chartBase(cvs), Wc = cvs.width, Hc = cvs.height;
  if (!RUN || RUN.kind !== 'to') return;
  const d = RUN.d, L = 26, Rr = Wc - 18, xMax = Math.max(2800, d.tod + 100, d.asd + 100, (RUN.E.find(e => e.k === 'stopped') || { x: 0 }).x + 100), X = m => L + (Rr - L) * m / xMax;
  // Piste von oben
  const y0 = 18; g.fillStyle = isDk() ? '#59616e' : '#4b5059'; g.fillRect(X(0), y0, X(RW.L) - X(0), 22);
  g.fillStyle = '#c9a227'; g.fillRect(X(RW.L), y0 + 2, X(RW.stop) - X(RW.L), 18);
  g.strokeStyle = C.toda; g.lineWidth = 2; g.setLineDash([5, 4]); g.strokeRect(X(RW.L), y0 - 6, X(RW.clear) - X(RW.L), 34); g.setLineDash([]);
  g.fillStyle = '#fff'; for (let x = 60; x < RW.L - 60; x += 120) g.fillRect(X(x), y0 + 10, Math.max(1, X(x + 60) - X(x)), 2);
  g.fillStyle = '#fff'; g.fillRect(X(RW.thr), y0 + 2, 2, 18);
  g.font = FNT(600, 12); g.fillStyle = muted; g.textAlign = 'left'; g.fillText('27', X(RW.thr) + 6, y0 + 16);
  // Zeilen: angegeben und gebraucht
  const rows = [['TORA', DL.tora, d.tor, 'TOR needed'], ['ASDA', DL.asda, d.asd, 'ASD needed'], ['TODA', DL.toda, d.tod, 'TOD needed']];
  rows.forEach(([n, av, rq, rn], i) => {
    const y = 66 + i * 82, col = [C.tora, C.asda, C.toda][i], ok = rq <= av + 0.5;
    g.fillStyle = col; g.fillRect(X(0), y, X(av) - X(0), 12);
    g.font = FNT(700, 13); g.fillStyle = ink; g.textAlign = 'left'; g.fillText(`${n} ${fmt(av)} m`, X(0), y - 5);
    g.fillStyle = ok ? cOk() : cBad(); g.fillRect(X(0), y + 22, X(rq) - X(0), 12);
    g.font = FNT(600, 12.5); g.fillStyle = ok ? cOk() : cBad(); g.fillText(`${rn} ${fmt(rq)} m ${ok ? '✓' : '✗'}`, X(0), y + 50);
    g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.moveTo(X(av), y - 2); g.lineTo(X(av), y + 38); g.stroke();
  });
  // wo das Flugzeug gerade ist
  if (cur) { const x = X(clamp(cur.x, 0, xMax)); g.strokeStyle = C.own; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 10); g.lineTo(x, Hc - 10); g.stroke(); g.fillStyle = C.own; g.beginPath(); g.arc(x, y0 + 11, 5, 0, TAU); g.fill(); }
  g.font = FNT(500, 11); g.fillStyle = muted; g.textAlign = 'right'; g.fillText(`V1 ${Math.round(RUN.v1)} kt · ${S.c.wet ? 'wet' : 'dry'}`, Rr, Hc - 6);
}

/* ---------- V1: weiter oder abbrechen ---------- */
function drawBf() {
  const cvs = $('#bfCv'), { g, ink, muted, grid } = chartBase(cvs), Wc = cvs.width, Hc = cvs.height, t = TO;
  if (!t) return;
  const cu = t.curve.filter(d => isFinite(d.tod)), v0 = cu[0].v1, v1e = t.vr;
  const all = cu.flatMap(d => [d.tod, d.asd]).concat([DL.toda, DL.asda]), yMin = Math.floor(Math.min(...all) / 200) * 200 - 100, yMax = Math.ceil(Math.max(...all) / 200) * 200 + 100;
  const L = 58, Rr = Wc - 16, Tp = 18, B = Hc - 46, X = v => L + (Rr - L) * (v - v0) / (v1e - v0), Y = m => B - (B - Tp) * (m - yMin) / (yMax - yMin);
  g.strokeStyle = grid; g.lineWidth = 1; g.font = FNT(500, 12); g.fillStyle = muted; g.textAlign = 'right'; g.textBaseline = 'middle';
  for (let m = Math.ceil(yMin / 200) * 200; m <= yMax; m += 200) { g.beginPath(); g.moveTo(L, Y(m)); g.lineTo(Rr, Y(m)); g.stroke(); g.fillText(fmt(m), L - 6, Y(m)); }
  g.textAlign = 'center'; g.textBaseline = 'top';
  for (let v = Math.ceil(v0 / 10) * 10; v <= v1e; v += 10) { g.beginPath(); g.moveTo(X(v), Tp); g.lineTo(X(v), B); g.stroke(); g.fillText(v, X(v), B + 6); }
  g.fillText('V1 (kt)', (L + Rr) / 2, B + 24);
  // erlaubter Bereich
  if (t.range) { g.fillStyle = isDk() ? 'rgba(60,207,122,.16)' : 'rgba(22,163,74,.12)'; g.fillRect(X(t.range[0]), Tp, Math.max(2, X(t.range[1]) - X(t.range[0])), B - Tp); }
  // VMCG, VR
  g.setLineDash([4, 4]); g.strokeStyle = muted; for (const [v, n] of [[P.AC.vmcg, 'VMCG'], [t.vr, 'VR']]) { if (v < v0 || v > v1e + 0.1) continue; g.beginPath(); g.moveTo(X(v), Tp); g.lineTo(X(v), B); g.stroke(); g.fillStyle = muted; g.font = FNT(700, 11); g.fillText(n, X(v) + (n === 'VR' ? -16 : 18), Tp + 2); }
  // TODA, ASDA
  for (const [m, n, c] of [[DL.toda, 'TODA', C.toda], [DL.asda, 'ASDA', C.asda]]) { g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.moveTo(L, Y(m)); g.lineTo(Rr, Y(m)); g.stroke(); g.fillStyle = c; g.font = FNT(700, 11.5); g.textAlign = 'left'; g.fillText(n, L + 4, Y(m) - (n === 'TODA' ? 15 : -3)); }
  g.setLineDash([]);
  const line = (k, c) => { g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); cu.forEach((d, i) => { const x = X(d.v1), y = Y(d[k]); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke(); };
  line('tod', cOk()); line('asd', cBad());
  // ausgeglichen und gewählt
  const bal = t.curve.length ? P.distances(S.c, clamp(t.balV1, v0, v1e), t.vr, t.B) : null;
  if (bal) { g.fillStyle = ink; g.beginPath(); g.arc(X(bal.v1), Y((bal.tod + bal.asd) / 2), 5, 0, TAU); g.fill(); g.font = FNT(700, 12); g.textAlign = 'left'; g.textBaseline = 'bottom'; g.fillText('balanced', X(bal.v1) + 8, Y((bal.tod + bal.asd) / 2) - 4); }
  if (RUN && RUN.kind === 'to') { const x = X(RUN.v1); g.strokeStyle = C.own; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, Tp); g.lineTo(x, B); g.stroke(); g.fillStyle = C.own; g.font = FNT(800, 12); g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText('V1 ' + Math.round(RUN.v1), x, B - 18); }
}

/* ---------- Steigflug: Seitenansicht ---------- */
function drawClimb() {
  const cvs = $('#clCv'), { g, ink, muted, grid } = chartBase(cvs), Wc = cvs.width, Hc = cvs.height;
  if (!RUN || RUN.kind !== 'climb') return;
  const cl = RUN.cl, xEnd = Math.max(cl.seg[3].x1, cl.net[3] ? Math.min(cl.net[3].x1, cl.seg[3].x1 * 1.25) : 0) + 400, hMax = 1800;
  const L = 50, Rr = Wc - 12, Tp = 14, B = Hc - 40, X = x => L + (Rr - L) * x / xEnd, Y = fte => B - (B - Tp) * fte / hMax;
  g.strokeStyle = grid; g.lineWidth = 1; g.font = FNT(500, 12); g.fillStyle = muted; g.textAlign = 'right'; g.textBaseline = 'middle';
  for (let f = 0; f <= hMax; f += 300) { g.beginPath(); g.moveTo(L, Y(f)); g.lineTo(Rr, Y(f)); g.stroke(); g.fillText(fmt(f), L - 6, Y(f)); }
  g.textAlign = 'center'; g.textBaseline = 'top';
  for (let k = 0; k * 1000 <= xEnd; k += xEnd > 15000 ? 5 : 2) { g.fillText(k + ' km', X(k * 1000), B + 6); }
  g.fillText('ft above the runway', L + 50, Tp - 2 + 0 * 1);
  // Gelände entlang der Achse
  g.fillStyle = isDk() ? '#3d3426' : '#c8b48f'; g.beginPath(); g.moveTo(X(0), B);
  for (let x = 0; x <= xEnd; x += xEnd / 200) g.lineTo(X(x), Y(hAtGround(x, 0) / FT)); g.lineTo(X(xEnd), B); g.closePath(); g.fill();
  // Mast
  g.strokeStyle = '#8a6a3c'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(RW.obs.x), Y(RW.obs.hill / FT)); g.lineTo(X(RW.obs.x), Y(OBS_TOP / FT)); g.stroke();
  g.fillStyle = '#e0364b'; g.beginPath(); g.arc(X(RW.obs.x), Y(OBS_TOP / FT), 3.5, 0, TAU); g.fill();
  // Piste
  g.fillStyle = '#4b5059'; g.fillRect(X(0), B - 3, X(RW.L) - X(0), 3);
  // 400 ft und 1500 ft
  g.setLineDash([4, 4]); g.strokeStyle = muted; for (const f of [400, 1500]) { g.beginPath(); g.moveTo(L, Y(f)); g.lineTo(Rr, Y(f)); g.stroke(); } g.setLineDash([]);
  // Startstrecke bis 35 ft
  g.strokeStyle = RUN.oei ? C.oei : C.aeo; g.lineWidth = 3; g.beginPath(); g.moveTo(X(0), B); g.lineTo(X(RUN.x0), Y(35)); g.stroke();
  const SC = [C.s1, C.s2, C.s3, C.s4];
  if (S.net && RUN.oei) { g.strokeStyle = cBad(); g.lineWidth = 2; g.setLineDash([7, 5]); g.beginPath(); cl.net.forEach((s, i) => { if (!i) g.moveTo(X(s.x0), Y(s.h0 / FT)); g.lineTo(X(Math.min(s.x1, xEnd)), Y(Math.min(hMax, s.h1 / FT))); }); g.stroke(); g.setLineDash([]); }
  cl.seg.forEach((s, i) => { g.strokeStyle = SC[i]; g.lineWidth = 3.5; g.beginPath(); g.moveTo(X(s.x0), Y(s.h0 / FT)); g.lineTo(X(s.x1), Y(s.h1 / FT)); g.stroke();
    g.fillStyle = SC[i]; g.font = FNT(800, 12); g.textAlign = 'center'; g.textBaseline = 'bottom'; g.fillText(['1', '2', '3', '4'][i], (X(s.x0) + X(s.x1)) / 2, Y(Math.max(s.h0, s.h1) / FT) - 6); });
  if (cur) { g.fillStyle = C.own; g.beginPath(); g.arc(X(cur.x), Y(cur.h / FT), 5, 0, TAU); g.fill(); }
  g.font = FNT(500, 11); g.fillStyle = muted; g.textAlign = 'right'; g.textBaseline = 'bottom'; g.fillText('heights stretched', Rr, Hc - 4);
}

/* ---------- Landung ---------- */
function drawLdg() {
  const cvs = $('#ldCv'), { g, ink, muted } = chartBase(cvs), Wc = cvs.width;
  if (!RUN || RUN.kind !== 'ldg') return;
  const L = RUN.L, demo = S.ld === 'demo' ? L : P.landing(Object.assign({}, RUN.c), 'demo'), wet = RUN.c.wet;
  const xMax = Math.max(DL.lda, demo.reqWet, L.dist) * 1.06, Lm = 18, Rr = Wc - 18, X = m => Lm + (Rr - Lm) * m / xMax;
  const rows = [['Demonstrated: 50 ft to a stop', demo.dist, C.own, demo.air], ...(S.ld === 'line' ? [['This landing (autobrake, reverse)', L.dist, '#0e9f9a', L.air]] : []), ['Required dry: ÷ 0.6', demo.req, wet ? muted : (demo.req <= DL.lda ? cOk() : cBad())], ['Required wet: × 1.15', demo.reqWet, !wet ? muted : (demo.reqWet <= DL.lda ? cOk() : cBad())], ['LDA', DL.lda, C.lda]];
  rows.forEach(([n, v, c, air], i) => { const y = 34 + i * 56; g.font = FNT(700, 13); g.fillStyle = ink; g.textAlign = 'left'; g.textBaseline = 'bottom'; g.fillText(n, Lm, y - 4);
    g.fillStyle = c; g.globalAlpha = air ? 0.45 : 1; g.fillRect(X(0), y, X(air || v) - X(0), 14); g.globalAlpha = 1; if (air) g.fillRect(X(air), y, X(v) - X(air), 14);
    g.font = FNT(700, 12.5); g.textAlign = 'right'; g.fillStyle = c === muted ? muted : ink; g.textBaseline = 'middle'; g.fillText(fm(v), Rr, y + 7 - 18 + 0); });
  g.strokeStyle = C.lda; g.lineWidth = 2; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(X(DL.lda), 20); g.lineTo(X(DL.lda), cvs.height - 8); g.stroke(); g.setLineDash([]);
  g.font = FNT(500, 11); g.fillStyle = muted; g.textAlign = 'left'; g.textBaseline = 'bottom'; g.fillText('light part: in the air from 50 ft to touch-down', Lm, cvs.height - 4);
}

/* ---------- Tabellen und Urteil ---------- */
function toTables() {
  const t = TO, r = RUN; if (!t || !r || r.kind !== 'to') return;
  const sp = t.sp, rows = [
    ['V<sub>MCG</sub>', 'Lowest speed to keep the runway with rudder after a failure', P.AC.vmcg],
    ['V1', S.v1 === 'bal' ? 'Balanced' : S.v1 === 'lo' ? 'Lowest of the range' : 'Highest of the range', r.v1],
    ['V<sub>R</sub>', 'Rotate: not below V1 and 1.05 V<sub>MCA</sub>', r.vr],
    ['V2', 'Take-off safety speed ≥ 1.13 V<sub>SR</sub> and 1.10 V<sub>MCA</sub>', t.v2],
    ['V<sub>SR</sub>', `Reference stall speed, CONF ${({ 1: '1+F', 2: '2', 4: '3' })[S.c.flap]}`, sp.vsr],
    ['V<sub>MCA</sub>', 'Lowest control speed in the air, one engine', P.AC.vmca],
    ['V<sub>MBE</sub>', 'Highest speed the brakes can stop from', sp.vmbe],
  ];
  setHtml('#spTab', '<tr><th>Speed</th><th>kt (IAS)</th></tr>' + rows.map(([a, b, v]) => `<tr${a === 'V1' ? ' class="now"' : ''}><td><b>${a}</b><small>${b}</small></td><td><b>${Math.round(v)}</b></td></tr>`).join(''));
  // Urteil
  const d = r.d, okF = t.range !== null, e = $('#toVerdict');
  let cls = 'ok', h = '', b = '';
  if (!okF) { cls = 'bad'; h = 'Too heavy for this runway today'; b = `No V1 keeps both a continued and a stopped take-off within the runway. Reduce the mass, use another flap setting or wait for cooler air.`; }
  else if (S.sc === 'aeo') { const s = r.E.find(x => x.k === 'screen'); h = 'Normal take-off'; b = s ? `35 ft after ${fm(s.x)}. With 15 % added that is ${fm(1.15 * s.x)}: well within the TODA. The engine-out cases are longer, so they decide.` : ''; }
  else if (S.sc === 'go') { const s = r.E.find(x => x.k === 'screen'); const ok = s && s.x <= DL.toda; cls = ok ? 'ok' : 'bad'; h = ok ? 'Continued safely' : 'Not within the TODA'; b = s ? `With one engine the aircraft reaches ${r.scr} ft after ${fm(s.x)}${ok ? ` (TODA ${fmt(DL.toda)} m).` : '.'} The clearway is used for the climb to ${r.scr} ft.` : ''; }
  else if (S.sc === 'stop') { const s = r.E.find(x => x.k === 'stopped'), a = s ? s.x + 2 * r.v1 * KT : 0, ok = a <= DL.asda; cls = ok ? 'ok' : 'bad'; h = ok ? 'Stopped within the ASDA' : 'Not within the ASDA'; b = `Stopped after ${fm(s ? s.x : 0)}; with the 2-second margin at V1 the accelerate-stop distance is ${fm(a)} (ASDA ${fmt(DL.asda)} m). The stopway is used.`; }
  else if (S.sc === 'late') { const s = r.E.find(x => x.k === 'stopped'), over = s ? s.x - DL.asda : 0; cls = 'bad'; h = 'Overrun'; b = `The engine failed after V1, but the crew stopped. The aircraft needs ${fm(s ? s.x : 0)}${over > 0 ? ` and leaves the stopway by ${fm(over)}` : ''}. Above V1 the take-off must be continued.`; }
  else { const z = Math.max(...r.tr.map(s => Math.abs(s.z || 0))); cls = 'bad'; h = 'Off the centreline'; b = `The engine failed at ${kt(r.fe ? r.fe.v : 0)}, below V<sub>MCG</sub> (${P.AC.vmcg} kt). With rudder alone the aircraft drifted ${Math.round(z / FT)} ft (${Math.round(z)} m) to the side before the crew stopped. At V<sub>MCG</sub> it may drift at most 30 ft: V1 is never below V<sub>MCG</sub>.`; }
  e.className = 'verdict ' + cls; setHtml('#toVerdict', `<b>${h}</b>${b}`);
}
function climbTables() {
  const r = RUN; if (!r || r.kind !== 'climb') return;
  const cl = r.cl, mins = r.oei ? [0, 0.024, null, 0.012] : [null, null, null, null], names = ['1st segment', '2nd segment', '3rd segment', 'Final segment'], what = ['Gear retracting, V2, take-off thrust', 'Gear up, take-off flap, V2', 'Level: accelerate, flaps up', 'Clean, V<sub>FTO</sub>, max. continuous thrust'];
  setHtml('#grTab', '<tr><th>Segment</th><th>Gross</th><th>Net</th><th>Minimum</th></tr>' + cl.seg.map((s, i) => { const mn = mins[i], ok = mn === null || s.g >= mn - 1e-9 && (i ? true : s.g > 0);
    return `<tr><td><b>${names[i]}</b><small>${what[i]}</small></td><td class="${ok ? 'ok' : 'bad'}">${s.k === 3 ? 'level' : pct(s.g)}</td><td>${s.k === 3 ? 'level' : pct(s.g - 0.008)}</td><td>${mn === null ? (r.oei && s.k === 3 ? '—' : '—') : mn === 0 ? '> 0 %' : pct(mn)}</td></tr>`; }).join(''));
  const hn = P.hAt(S.net ? cl.net : cl.seg, RW.obs.x), clr = hn - OBS_TOP, okO = clr >= 35 * FT, okG = cl.g2 >= 0.024 && cl.g1 > 0 && cl.gF >= 0.012;
  const e = $('#clVerdict');
  if (!r.oei) { e.className = 'verdict ok'; setHtml('#clVerdict', `<b>All engines: plenty of margin</b>Second segment ${pct(cl.g2)}. The rules are written for the engine failure; with all engines the aircraft climbs far above the mast.`); return; }
  e.className = 'verdict ' + (okO && okG ? 'ok' : 'bad');
  setHtml('#clVerdict', `<b>${!okG ? 'Climb limit: the gradient is too small' : okO ? 'Mast cleared' : 'Obstacle limit: the mast is not cleared'}</b>${!okG ? `Second segment ${pct(cl.g2)}, at least 2.4 % is required. Reduce the mass or use less flap.` : `The ${S.net ? 'net' : 'gross'} flight path passes ${Math.round(clr / FT)} ft above the mast; it must be at least 35 ft${S.net ? '' : ' (with the net path)'}. ${okO ? '' : 'Reduce the mass or use a different flap.'}`}`);
}
function ldgTables() {
  const r = RUN; if (!r || r.kind !== 'ldg') return;
  const L = r.L, demo = S.ld === 'demo' ? L : P.landing(Object.assign({}, r.c), 'demo'), need = r.c.wet ? demo.reqWet : demo.req, ok = need <= DL.lda;
  setHtml('#ldTab', `<tr><th>Speed</th><th>kt (IAS)</th></tr><tr><td><b>V<sub>SR0</sub></b><small>Reference stall speed, landing flap</small></td><td><b>${Math.round(L.vs0)}</b></td></tr><tr class="now"><td><b>V<sub>REF</sub></b><small>At least 1.23 V<sub>SR0</sub> and V<sub>MCL</sub></small></td><td><b>${Math.round(L.vref)}</b></td></tr><tr><td><b>V<sub>MCL</sub></b><small>Lowest control speed on the approach</small></td><td><b>${P.AC.vmcl}</b></td></tr>`);
  const e = $('#ldVerdict'); e.className = 'verdict ' + (ok ? 'ok' : 'bad');
  setHtml('#ldVerdict', `<b>${ok ? 'Landing mass is fine' : 'Too heavy for this runway'}</b>Demonstrated ${fm(demo.dist)}. A jet may use only 60 % of the LDA: required ${fm(demo.req)}${r.c.wet ? `, wet × 1.15 = ${fm(demo.reqWet)}` : ''}. LDA ${fmt(DL.lda)} m.${S.ld === 'line' ? ` This everyday landing used ${fm(L.dist)}: more than the demonstration, still well within the margin.` : ''}`);
}

/* ---------- Ereignisse ---------- */
function evList(el, E) {
  el.innerHTML = E.map(e => `<button type="button" class="ev" data-t="${e.t}"><span>${Math.round(e.t)} s</span><b>${e.b}</b><small>${e.s || ''}</small></button>`).join('');
  el.querySelectorAll('.ev').forEach(b => b.addEventListener('click', () => { setTime(+b.dataset.t); S.play = true; syncUi(); }));
}
function markEv(el) { let last = null; el.querySelectorAll('.ev').forEach(b => { b.classList.remove('now'); if (+b.dataset.t <= S.t + 1e-6) last = b; }); if (last) last.classList.add('now'); }
function climbEvents() { const r = RUN, names = ['', '1st segment', '2nd segment', '3rd segment', 'Final segment'], what = ['', 'From 35 ft: V2, gear retracting', 'Gear up, take-off flap, V2, up to ' + S.c.accFt + ' ft', 'Level at ' + S.c.accFt + ' ft: accelerate, flaps up', 'Clean, max. continuous thrust, up to 1,500 ft'];
  const E = []; const f = P.evOf(r.R, 'fail'); if (f) E.push({ t: f.t, b: 'Engine failure', s: kt(f.v) }); const s = P.evOf(r.R, 'screen'); if (s) E.push({ t: s.t, b: '35 ft', s: fm(s.x) + ' from the start' });
  r.segEv.forEach(e => E.push({ t: e.t, b: names[e.seg], s: what[e.seg] })); E.push({ t: r.T, b: '1,500 ft', s: 'End of the take-off flight path, ' + (r.cl.seg[3].x1 / 1000).toFixed(1) + ' km from the start' }); return E; }
