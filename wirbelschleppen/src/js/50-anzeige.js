// Anzeigen: Werte oben rechts (Wirbel, Querneigung des folgenden Flugzeugs, kleines PFD im Microburst), Ansage oben links,
// Grafiken, Tabellen, Urteil und Ereignisliste im Menü.
function setOut(id, v) { const e = typeof id === 'string' ? $(id) : id; if (e && e.textContent !== v) e.textContent = v; }
function setHtml(id, v) { const e = $(id); if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement);
  return { g, W: cvs.width, H: cvs.height, ink: cs.getPropertyValue('--ar-text').trim() || TH.ink, muted: cs.getPropertyValue('--ar-muted').trim() || TH.muted, grid: cs.getPropertyValue('--ar-border').trim() || TH.grid, bg: cs.getPropertyValue('--ar-bg').trim() || '#fff' }; }
const FNT = (w, s) => `${w} ${s}px Inter, system-ui, sans-serif`;
const cOk = () => isDark() ? '#3ccf7a' : C.ok, cBad = () => isDark() ? '#ff6b78' : C.bad;
// Achsen: o = { x0, x1, y0, y1, l, r, t, b (Ränder), xs, ys (Teilung), xf, yf (Beschriftung), xl, yl (Titel) }
function axes(cb, o) {
  const { g, W, H } = cb, L = o.l || 62, R = W - (o.r || 18), Tp = o.t || 16, B = H - (o.b || 40);
  const X = v => L + (v - o.x0) / (o.x1 - o.x0) * (R - L), Y = v => B - (v - o.y0) / (o.y1 - o.y0) * (B - Tp);
  g.font = FNT(500, 18); g.lineWidth = 1;
  for (let v = Math.ceil(o.y0 / o.ys) * o.ys; v <= o.y1 + 1e-9; v += o.ys) { g.strokeStyle = cb.grid; g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(R, Y(v)); g.stroke(); g.fillStyle = cb.muted; g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillText((o.yf || String)(v), L - 8, Y(v)); }
  for (let v = Math.ceil(o.x0 / o.xs) * o.xs; v <= o.x1 + 1e-9; v += o.xs) { g.strokeStyle = cb.grid; g.beginPath(); g.moveTo(X(v), Tp); g.lineTo(X(v), B); g.stroke(); g.fillStyle = cb.muted; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText((o.xf || String)(v), X(v), B + 7); }
  g.fillStyle = cb.muted; g.font = FNT(600, 17);
  if (o.xl) { g.textAlign = 'right'; g.textBaseline = 'bottom'; g.fillText(o.xl, R, B - 4); }
  if (o.yl) { g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(o.yl, L + 6, Tp + 2); }
  return { X, Y, L, R, T: Tp, B };
}
function poly(g, pts, col, w, dash) { if (pts.length < 2) return; g.strokeStyle = col; g.lineWidth = w || 3; g.setLineDash(dash || []); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.setLineDash([]); }
function dot(g, x, y, r, col, ring) { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); if (ring) { g.strokeStyle = ring; g.lineWidth = 2.5; g.stroke(); } }
const ft = m => fmt(m / FT) + ' ft';

/* ---------- Werte oben rechts ---------- */
const hudCv = $('#hudCv');
function hudRows(rows) { return rows.map(([a, b, c]) => `<tr${c ? ` class="${c}"` : ''}><td>${a}</td><td${c === 'bad' ? ' class="bad"' : ''}>${b}</td></tr>`).join(''); }
function drawHud() {
  if (!RUN) return;
  const tab = $('#hudTab');
  if (RUN.kind === 'wake') {
    hudCv.hidden = true; tab.hidden = false; $('#hud').classList.toggle('empty', phone());
    const a = AC[RUN.gen], b = RUN.W.base, life = WK.AIR[S.wk.air].T2 * b.t0;
    let oldest = null; if (cur.L) for (const v of cur.L) if (v && (!oldest || v.tau > oldest.tau)) oldest = v;
    setOut('#hudT', a.short + ' · ' + SIT[RUN.sit].n.toLowerCase());
    setHtml('#hudTab', hudRows([['Mass', fmt(b.m / 1000) + ' t'], ['Speed', Math.round(b.V / KT) + ' kt'], ['Vortex spacing', Math.round(b.b0) + ' m'], ['Strength Γ', Math.round(b.G0) + ' m²/s'], ['Sinks at', fpm(b.w0)], ['Lasts about', Math.round(life) + ' s'],
      ['Oldest vortex', oldest ? Math.round(oldest.tau) + ' s, ' + Math.round(oldest.g * 100) + ' %' : '–']]));
    setOut('#hudCap', '');
    return;
  }
  hudCv.hidden = false; tab.hidden = false; $('#hud').classList.remove('empty');
  const g = hudCv.getContext('2d'), Wd = hudCv.width, Hd = hudCv.height; g.clearRect(0, 0, Wd, Hd); g.fillStyle = '#0b111c'; g.fillRect(0, 0, Wd, Hd);
  if (RUN.kind === 'sep') {
    const e = cur.e, bank = e ? e.bank : 0, R = e ? e.R : 0, F = AC[RUN.p.foll];
    setOut('#hudT', F.short + ' behind the ' + AC[RUN.p.lead].short);
    attitude(g, 112, Hd / 2, 96, cur.b ? cur.b.th : 0, -bank);
    // Balken: Rollmoment der Wirbel gegen die volle Steuerung
    const x0 = 232, w = 30, y0 = 30, h = Hd - 70;
    g.fillStyle = '#9aa7b8'; g.font = FNT(700, 14); g.textAlign = 'center'; g.fillText('VORTEX', x0 + w / 2, 20); g.fillText('AILERON', x0 + w * 2 + 34, 20);
    g.strokeStyle = '#5b6676'; g.lineWidth = 2; g.strokeRect(x0, y0, w, h); g.strokeRect(x0 + w + 34 + 4, y0, w, h);
    const rv = clamp(R, 0, 2), rc = e ? clamp(Math.abs(e.clc) / F.clc, 0, 1) : 0;
    g.fillStyle = rv > 1 ? '#ef4444' : rv > 0.5 ? '#f59e0b' : '#3ee07a'; g.fillRect(x0 + 2, y0 + h - rv / 2 * h, w - 4, rv / 2 * h);
    g.fillStyle = rc > 0.95 ? '#f59e0b' : '#22d3ee'; g.fillRect(x0 + w + 40, y0 + h - rc / 2 * h, w - 4, rc / 2 * h);
    g.strokeStyle = '#e5e7eb'; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(x0 - 6, y0 + h / 2); g.lineTo(x0 + 2 * w + 46, y0 + h / 2); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#e5e7eb'; g.font = FNT(800, 15); g.fillText(Math.round(R * 100) + '%', x0 + w / 2, y0 + h + 22); g.fillText(Math.round(rc * 100) + '%', x0 + w * 1.5 + 38, y0 + h + 22);
    g.fillStyle = '#9aa7b8'; g.font = FNT(600, 12); g.textAlign = 'left'; g.fillText('full', x0 + 2 * w + 46, y0 + h / 2 + 4);
    const dist = RUN.p.kind === 'arr' && cur.a && cur.b ? ((cur.a.x - cur.b.x) / NM).toFixed(1) + ' NM' : cur.a && cur.b ? Math.round(Math.max(0, S.t - (RUN.trL.find(q => q.lof) || { t: 0 }).t)) + ' s since lift-off' : '–';
    const inf = e && e.info;
    setHtml('#hudTab', hudRows([['To the leader', dist], ['Vortex', inf ? Math.round(inf.tau) + ' s old, ' + Math.round(inf.g * 100) + ' %' : 'none'], ['Bank', Math.round(Math.abs(bank)) + '°' + (Math.abs(bank) > 30 ? ' (upset)' : ''), Math.abs(bank) > 30 ? 'bad' : '']]));
    setOut('#hudCap', '');
  } else {
    const p = cur.a; if (!p) return; const R = RUN.R;
    setOut('#hudT', 'E195-E2 · ' + (R.kind === 'app' ? 'approach' : 'take-off'));
    pfd(g, Wd, Hd, p, R);
    const head = -p.wx / KT, dd = -p.wy / FT * 60;
    setHtml('#hudTab', hudRows([['Wind', Math.abs(head) < 0.5 ? 'calm' : head >= 0 ? Math.round(head) + ' kt head' : Math.round(-head) + ' kt tail', head < -8 ? 'bad' : ''], ['Vertical', Math.abs(dd) < 50 ? '–' : dd > 0 ? fmt(dd) + ' ft/min ↓' : fmt(-dd) + ' ft/min ↑', dd > 800 ? 'bad' : ''],
      ['Thrust', Math.round(p.thr * 100) + ' %'], ['F-factor', p.F.toFixed(3), p.F > 0.105 ? 'bad' : '']]));
    setOut('#hudCap', '');
  }
}
// Fluglageanzeige: Längsneigung th (°), Querneigung (° , + rechts)
function attitude(g, cx, cy, r, th, bank) {
  g.save(); g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.clip();
  g.translate(cx, cy); g.rotate(-bank * DEG); const k = r / 30, dy = th * k;
  g.fillStyle = '#2f7fd8'; g.fillRect(-r * 2, -r * 2 + dy, r * 4, r * 2); g.fillStyle = '#8a5a2b'; g.fillRect(-r * 2, dy, r * 4, r * 2);
  g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(-r * 2, dy); g.lineTo(r * 2, dy); g.stroke();
  for (const p of [-10, 10, 20]) { const y = dy - p * k, w = p % 20 ? 14 : 26; g.beginPath(); g.moveTo(-w, y); g.lineTo(w, y); g.stroke(); }
  g.restore();
  // Rollskala oben, Zeiger, Flugzeugsymbol
  g.save(); g.translate(cx, cy); g.strokeStyle = '#fff'; g.lineWidth = 2;
  for (const a of [-60, -45, -30, -20, -10, 0, 10, 20, 30, 45, 60]) { const q = (a - 90) * DEG, l = a % 30 ? 7 : 12; g.beginPath(); g.moveTo(Math.cos(q) * r, Math.sin(q) * r); g.lineTo(Math.cos(q) * (r - l), Math.sin(q) * (r - l)); g.stroke(); }
  g.rotate(-bank * DEG); g.fillStyle = Math.abs(bank) > 30 ? '#ef4444' : '#fff'; g.beginPath(); g.moveTo(0, -r + 13); g.lineTo(-7, -r + 25); g.lineTo(7, -r + 25); g.closePath(); g.fill(); g.rotate(bank * DEG);
  g.strokeStyle = '#facc15'; g.lineWidth = 5; g.beginPath(); g.moveTo(-48, 0); g.lineTo(-16, 0); g.lineTo(-10, 8); g.moveTo(48, 0); g.lineTo(16, 0); g.lineTo(10, 8); g.stroke(); g.fillStyle = '#facc15'; g.fillRect(-3, -3, 6, 6);
  g.restore();
  g.fillStyle = Math.abs(bank) > 30 ? '#ef4444' : '#e5e7eb'; g.font = FNT(800, 18); g.textAlign = 'center'; g.fillText(Math.round(Math.abs(bank)) + '°' + (Math.abs(bank) >= 1 ? (bank > 0 ? ' R' : ' L') : ''), cx, cy + r + 20);
}
// kleines PFD: Fahrtband, Fluglage, Höhe über Grund, Steigen, Warnung
function pfd(g, Wd, Hd, p, R) {
  const x0 = 10, w = 86, y0 = 12, h = Hd - 24, mid = y0 + h / 2, pxKt = h / 70, v = p.ias, ref = R.kind === 'app' ? R.vApp : R.vTo;
  g.fillStyle = '#4b5563'; g.fillRect(x0, y0, w, h);
  g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip();
  g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 2; g.font = FNT(700, 18); g.textAlign = 'right'; g.textBaseline = 'middle';
  for (let k = Math.floor((v - 40) / 10) * 10; k <= v + 40; k += 10) { if (k < 30) continue; const y = mid - (k - v) * pxKt; g.beginPath(); g.moveTo(x0 + w - 12, y); g.lineTo(x0 + w, y); g.stroke(); if (k % 20 === 0) g.fillText(k, x0 + w - 16, y); }
  // Zielfahrt (magenta) und Trend (6 s)
  const yr = mid - (ref - v) * pxKt; g.fillStyle = '#e879f9'; g.fillRect(x0 + w - 10, yr - 2, 10, 4);
  // rote Zone unter der Abreissfahrt (grob: 1,1 VS)
  const vs = R.kind === 'app' ? 106 : 112, ys = mid - (vs - v) * pxKt; g.fillStyle = '#ef4444'; g.fillRect(x0 + w - 5, ys, 5, Math.max(0, y0 + h - ys));
  g.restore();
  g.fillStyle = '#000'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0 + 4, mid - 17); g.lineTo(x0 + w - 14, mid - 17); g.lineTo(x0 + w - 4, mid); g.lineTo(x0 + w - 14, mid + 17); g.lineTo(x0 + 4, mid + 17); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = v < vs + 5 ? '#f59e0b' : '#3ee07a'; g.font = FNT(800, 24); g.textAlign = 'right'; g.fillText(Math.max(0, Math.round(v)), x0 + w - 18, mid + 1);
  attitude(g, 194, mid - 6, 72, p.th, cur.bank || 0);
  // Höhe und Steigen rechts
  const xr = 284; g.textAlign = 'left'; g.font = FNT(600, 13); g.fillStyle = '#9aa7b8'; g.fillText('RA', xr, 26); g.fillText('V/S', xr, 92); g.fillText('PITCH', xr, 158);
  g.font = FNT(800, 21); g.fillStyle = '#e5e7eb'; g.fillText(cur.ground ? 'on ground' : fmt(Math.max(0, p.y) / FT), xr, 52); g.fillStyle = p.vs < -6 ? '#f59e0b' : '#e5e7eb'; g.fillText((p.vs >= 0 ? '+' : '') + fmt(p.vs / FT * 60), xr, 118); g.fillStyle = '#e5e7eb'; g.fillText(p.th.toFixed(1) + '°', xr, 184);
  // Warnung im PFD (rot), Stick shaker
  const warn = R.warnT !== null && S.t >= R.warnT && !(R.ev.find(e => e.k === 'clear' && e.t <= S.t)), pws = R.pwsT !== null && S.t >= R.pwsT && S.t < R.pwsT + 8;
  if (warn || pws) { g.fillStyle = '#ef4444'; g.font = FNT(800, 19); g.textAlign = 'center'; g.fillText('WINDSHEAR', 194, Hd - 14); }
  if (p.shaker) { g.fillStyle = '#f59e0b'; g.font = FNT(800, 13); g.textAlign = 'center'; g.fillText('STICK SHAKER', 194, 18); }
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null;
  if (RUN && RUN.E) { let e = null; for (const x of RUN.E) if (x.t <= S.t + 1e-6 && S.t - x.t < 3.5) e = x;
    if (e) c = { k: e.c === 'red' ? 'red' : e.c === 'amber' ? 'amber' : e.c === 'green' ? 'green' : 'blue', s: RUN.kind === 'wake' ? 'Vortices' : RUN.kind === 'sep' ? (RUN.p.kind === 'arr' ? 'Arrival' : 'Departure') : 'Windshear', b: e.b }; }
  const key = c ? c.k + c.b : ''; if (callEl._k === key) return; callEl._k = key;
  callEl.className = c ? 'on ' + c.k : ''; callEl.innerHTML = c ? `<small>${c.s}</small><b>${c.b}</b>` : '';
}

/* ---------- Wirbel: Tabelle und Grafiken ---------- */
function refStrip(W) {
  // Der Querschnitt, der zum Bild «von hinten» gehört: an der Stelle des Querschnitts
  const x = cutX(); let best = 0, bd = 1e12;
  W.S.forEach((s, i) => { if (!s.run) return; const d = Math.abs(s.x - x); if (d < bd) { bd = d; best = i; } });
  return best;
}
function wakeTables() {
  const a = AC[RUN.gen], b = RUN.W.base, cat = `ICAO ${WK.ICAO_CAT[a.icao]} · RECAT-EU ${a.recat} (${WK.RECAT_CAT[a.recat]})`;
  setHtml('#wkTab', `<tr><th>${a.name}</th><th></th></tr>` + [['Category', cat], ['Mass', fmt(b.m) + ' kg'], ['Speed', Math.round(b.V / KT) + ' kt' + (RUN.sit === 'alt' ? ', clean' : ', flaps')], ['Span b, vortices π/4·b apart', a.b.toFixed(1) + ' m, ' + b.b0.toFixed(1) + ' m'],
    ['Strength Γ = m·g ÷ (ρ·V·b₀)', Math.round(b.G0) + ' m²/s'], ['Sink rate of the pair', fpm(b.w0)], ['Core radius', b.rc.toFixed(1) + ' m']].map(([x, y]) => `<tr><td>${x}</td><td><b>${y}</b></td></tr>`).join(''));
}
function drawWake() {
  const W = RUN.W, i = refStrip(W), s = W.S[i]; if (!s || !s.run) return;
  // von hinten: Weg der beiden Kerne mit dem Alter
  let cb = chartBase($('#wkCv')), g = cb.g; const r = s.run, n = r.length / 5, xwM = W.xw;
  const P = { L: [], R: [] }; let zmin = -W.b * 0.7, zmax = W.b * 0.7, ymax = s.h;
  for (let k = 0; k < n; k++) { if (r[k * 5 + 4] < GMIN) break; const tau = k * W.ds, dz = xwM * tau; P.L.push([r[k * 5] + dz, r[k * 5 + 1], tau]); P.R.push([r[k * 5 + 2] + dz, r[k * 5 + 3], tau]); }
  for (const q of P.L.concat(P.R)) { zmin = Math.min(zmin, q[0]); zmax = Math.max(zmax, q[0]); ymax = Math.max(ymax, q[1]); }
  let ymin = ymax; for (const q of P.L.concat(P.R)) ymin = Math.min(ymin, q[1]);
  const span = Math.max(zmax - zmin, 60), zs = span > 600 ? 200 : span > 250 ? 100 : span > 120 ? 50 : 20;
  const lo = ymin / FT < 300 ? 0 : ymin / FT - 150, hi = ymax / FT + Math.max(60, (ymax - ymin) / FT * 0.15), rng = hi - lo, ys = rng > 2400 ? 500 : rng > 1000 ? 250 : rng > 400 ? 100 : rng > 150 ? 50 : 20;
  const A = axes(cb, { x0: Math.floor((zmin - 10) / zs) * zs, x1: Math.ceil((zmax + 10) / zs) * zs, y0: Math.floor(lo / ys) * ys, y1: Math.ceil(hi / ys) * ys, xs: zs, ys, xf: v => v + ' m', yf: v => fmt(v), xl: '← left · right →', yl: 'ft' });
  // Boden und Piste
  if (lo === 0) { g.fillStyle = isDark() ? '#3b3f46' : '#c9cdd2'; g.fillRect(A.X(-RW.H), A.B - 6, A.X(RW.H) - A.X(-RW.H), 6); }
  poly(g, [[A.L, A.Y(s.h / FT)], [A.R, A.Y(s.h / FT)]], cb.muted, 2, [8, 6]);
  g.fillStyle = cb.muted; g.font = FNT(600, 16); g.textAlign = 'left'; g.textBaseline = 'bottom'; g.fillText('flight path', A.L + 6, A.Y(s.h / FT) - 4);
  const cL = '#1d6fe0', cR = '#e0364b';
  poly(g, P.L.map(q => [A.X(q[0]), A.Y(q[1] / FT)]), cL, 3); poly(g, P.R.map(q => [A.X(q[0]), A.Y(q[1] / FT)]), cR, 3);
  // Marken alle 30 s
  g.font = FNT(600, 14); g.fillStyle = cb.muted; g.textAlign = 'center';
  for (const q of P.R) if (q[2] > 0 && q[2] % 30 === 0) { dot(g, A.X(q[0]), A.Y(q[1] / FT), 3.5, cR); }
  for (const q of P.L) if (q[2] > 0 && q[2] % 30 === 0) { dot(g, A.X(q[0]), A.Y(q[1] / FT), 3.5, cL); }
  const tau = S.t - s.tg;
  if (tau >= 0) { const v = WK.stripAt(W, i, tau); if (v && v.G / W.base.G0 >= GMIN) { dot(g, A.X(v.zL), A.Y(v.yL / FT), 8, cL, '#fff'); dot(g, A.X(v.zR), A.Y(v.yR / FT), 8, cR, '#fff');
    g.fillStyle = cb.ink; g.font = FNT(700, 17); g.textAlign = 'center'; g.textBaseline = 'bottom'; g.fillText(Math.round(tau) + ' s', (A.X(v.zL) + A.X(v.zR)) / 2, Math.min(A.Y(v.yL / FT), A.Y(v.yR / FT)) - 12); } }
  // Stärke über die Zeit, für die drei Arten von Luft
  cb = chartBase($('#wkSt')); g = cb.g;
  const tm = Math.min(W.tMax, 240), B = axes(cb, { x0: 0, x1: tm, y0: 0, y1: 100, xs: 30, ys: 25, xf: v => v + ' s', yf: v => v + ' %', xl: 'age of the vortex', yl: 'strength' });
  const wk = Object.assign({}, W.base, { G0: s.G0, w0: s.G0 / (TAU * W.base.b0) });
  for (const air of ['calm', 'light', 'mod']) {
    const run = WK.stripRun(s.h, wk, air, tm, 2), pts = [];
    for (let k = 0; k < run.length / 5; k++) pts.push([B.X(k * 2), B.Y(run[k * 5 + 4] * 100)]);
    const on = air === S.wk.air; poly(g, pts, on ? '#e0364b' : cb.muted, on ? 4 : 2, on ? [] : [7, 6]);
    const lab = { calm: 'calm', light: 'light turbulence', mod: 'moderate' }[air], k = Math.min(pts.length - 1, Math.round(WK.AIR[air].T2 * W.base.t0 / 2));
    g.fillStyle = on ? '#e0364b' : cb.muted; g.font = FNT(on ? 700 : 500, 15); g.textAlign = 'left'; g.textBaseline = 'bottom'; if (pts[k]) g.fillText(lab, pts[k][0] + 6, pts[k][1] - 4);
  }
  if (tau >= 0 && tau <= tm) { g.strokeStyle = cb.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(B.X(tau), B.T); g.lineTo(B.X(tau), B.B); g.stroke(); }
}

/* ---------- Staffelung ---------- */
const TECH = { arr: [['gs', 'On the glide path', 'Lands at the usual aim point'], ['low', 'Below the path', '100 m low, back on it late'], ['beyond', 'Above, land beyond', 'Aim 350 m further down']],
  dep: [['early', 'Rotate early', 'Before the leader\'s rotation point, climb above'], ['late', 'Rotate late', 'Heavy: long run, flat climb below the leader']] };
function sepMin(p) { return WK.minimum(p.scheme, p.kind, p.lead, p.foll); }
function sepTables() {
  const p = S.sp, m = sepMin(p), r = RUN, e = r.enc, un = p.kind === 'arr' ? 'NM' : 's';
  const big = e.maxBank > 30 || e.maxR > 1, mid = e.maxR > 0.35 || e.maxBank > 10, below = p.sep < m.v - 1e-6;
  const sch = p.scheme === 'icao' ? 'ICAO' : 'RECAT-EU', L = AC[p.lead], F = AC[p.foll];
  const cl = big ? 'bad' : mid ? '' : 'ok'; $('#spVerdict').className = 'verdict ' + cl;
  const what = big ? 'Upset: the vortex rolls the follower beyond what the ailerons can hold' : mid ? 'Noticeable roll: the crew needs a lot of aileron' : e.maxR > 0.12 ? 'Light bumps only' : 'No vortex met';
  setHtml('#spVerdict', `<b>${what}</b>${sch} minimum ${L.short} → ${F.short}: <b style="display:inline">${m.v} ${un}</b>${m.wake ? '' : ' (no wake minimum: radar or runway spacing only)'}. This run: ${p.sep} ${un}${below ? ', <b style="display:inline">below the minimum</b>' : ''}. Vortex roll up to ${Math.round(e.maxR * 100)} % of full aileron, bank up to ${Math.round(e.maxBank)}°.`);
  // Matrix
  const cats = p.scheme === 'icao' ? ['J', 'H', 'M', 'L'] : ['A', 'B', 'C', 'D', 'E', 'F'], key = p.scheme === 'icao' ? 'icao' : 'recat';
  const tab = p.scheme === 'icao' ? (p.kind === 'arr' ? WK.ICAO_ARR : WK.ICAO_DEP) : (p.kind === 'arr' ? WK.RECAT_ARR : WK.RECAT_DEP);
  const lc = L[key], fc = F[key], f = v => p.scheme === 'icao' && p.kind === 'dep' ? v + ' min' : String(v);
  setOut('#mxH', `${sch} minimum, ${p.kind === 'arr' ? 'arrivals (NM)' : p.scheme === 'icao' ? 'departures (min)' : 'departures (s)'}`);
  setHtml('#mxTab', `<tr><th class="r">Leader ↓</th>${cats.map(c => `<th>${c}</th>`).join('')}</tr>` + cats.map(a => `<tr><th class="r">${a}</th>${cats.map(b => { const v = (tab[a] || {})[b], now = a === lc && b === fc; return `<td class="${v ? 'w' : 'mrs'}${now ? ' now' : ''}">${v ? f(v) : '–'}</td>`; }).join('')}</tr>`).join('')
    + `<caption>Follower across. – : no wake minimum (${p.kind === 'arr' ? 'radar minimum 3 NM' : 'normal runway spacing'}). ${p.scheme === 'icao' ? 'J Super (A380), H Heavy ≥ 136 t, M Medium, L Light ≤ 7 t.' : 'A Super Heavy, B Upper Heavy, C Lower Heavy, D Upper Medium, E Lower Medium, F Light.'}</caption>`);
}
function drawSep() {
  const r = RUN, p = r.p; let cb = chartBase($('#spCv')), g = cb.g;
  const arr = p.kind === 'arr', x0 = arr ? RW.thr - 8000 : 0, x1 = arr ? RW.L : Math.max(6000, Math.min(14000, r.trF[r.trF.length - 1].x + 500));
  const inR = q => q.x >= x0 && q.x <= x1;
  let hmax = 300; for (const q of r.trL.concat(r.trF)) if (inR(q)) hmax = Math.max(hmax, q.h / FT);
  const ys = hmax > 1800 ? 500 : hmax > 900 ? 250 : 100, A = axes(cb, { x0: x0 / 1000, x1: x1 / 1000, y0: 0, y1: Math.ceil(hmax * 1.1 / ys) * ys, xs: arr ? 1 : 2, ys, xf: v => v + ' km', yf: fmt, xl: arr ? 'runway 27 →' : 'from the start of the runway', yl: 'ft' });
  g.fillStyle = isDark() ? '#3b3f46' : '#c9cdd2'; g.fillRect(A.X(0), A.B - 5, A.X(RW.L / 1000) - A.X(0), 5);
  poly(g, r.trL.filter(inR).map(q => [A.X(q.x / 1000), A.Y(q.h / FT)]), C.lead, 3);
  poly(g, r.trF.filter(inR).map(q => [A.X(q.x / 1000), A.Y(q.h / FT)]), C.foll, 3);
  // Wirbel jetzt (Mitte des Paars)
  const L = cur.L || []; for (const v of L) if (v && v.x >= x0 && v.x <= x1) dot(g, A.X(v.x / 1000), A.Y((v.yL + v.yR) / 2 / FT), 3.2, strengthCol(v.g));
  if (cur.a && inR(cur.a)) dot(g, A.X(cur.a.x / 1000), A.Y(cur.a.h / FT), 7, C.lead, '#fff');
  if (cur.b && inR(cur.b)) dot(g, A.X(cur.b.x / 1000), A.Y((cur.e ? cur.e.h : cur.b.h) / FT), 7, C.foll, '#fff');
  // Querneigung über die Zeit
  cb = chartBase($('#rollCv')); g = cb.g;
  const e = r.enc, ym = Math.max(100, Math.ceil(Math.max(e.maxR * 100, e.maxBank) / 50) * 50), B = axes(cb, { x0: 0, x1: Math.ceil(r.T / 30) * 30, y0: -ym, y1: ym, xs: 30, ys: ym > 100 ? 50 : 25, xf: v => v + ' s', yf: v => v, xl: 'time', yl: '%  ·  °' });
  poly(g, [[B.L, B.Y(100)], [B.R, B.Y(100)]], cb.muted, 1.5, [6, 5]); poly(g, [[B.L, B.Y(-100)], [B.R, B.Y(-100)]], cb.muted, 1.5, [6, 5]);
  poly(g, e.tr.filter(q => q.t >= 0).map(q => [B.X(q.t), B.Y(-Math.sign(q.clv) * q.R * 100)]), C.bad, 2.5);
  poly(g, e.tr.filter(q => q.t >= 0).map(q => [B.X(q.t), B.Y(-q.bank)]), C.lead, 3);
  g.strokeStyle = cb.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(B.X(S.t), B.T); g.lineTo(B.X(S.t), B.B); g.stroke();
}

/* ---------- Microburst ---------- */
function shearTables() {
  const R = RUN.R, e = R.end, el = $('#wsVerdict'); el.className = 'verdict ' + (e.c === 'red' ? 'bad' : e.c === 'green' ? 'ok' : '');
  const w = S.ws, lead = { cont: 'The crew keeps flying the ' + (R.kind === 'app' ? 'approach' : 'climb') + ' and lowers the nose to hold the speed.', esc: 'At the warning the crew flies the escape manoeuvre: TOGA, pitch towards 15° (up to the stick shaker), gear and flaps as they are.', avoid: R.kind === 'app' ? 'The weather radar sees the cell: predictive warning, go-around and turn away before entering it.' : 'The predictive warning comes before the take-off: the crew waits until the microburst is over.' }[w.crew];
  setHtml('#wsVerdict', `<b>${e.b}</b>${e.s}. ${lead}`);
}
function drawShear() {
  const R = RUN.R, app = R.kind === 'app'; let cb = chartBase($('#wsCv')), g = cb.g;
  const x0 = app ? RW.thr - 9000 : 0, x1 = app ? RW.L : Math.max(7000, R.tr[R.tr.length - 1].x + 300);
  let hmax = app ? 1600 : 1200; for (const q of R.tr) if (q.x >= x0 && q.x <= x1) hmax = Math.max(hmax, q.y / FT);
  const top = Math.ceil(hmax * 1.1 / 250) * 250, H = cb.H, split = 0.58;
  const A = axes(cb, { x0: x0 / 1000, x1: x1 / 1000, y0: -top * (1 - split) / split, y1: top, xs: 1, ys: 250, xf: v => v + ' km', yf: v => v >= 0 ? fmt(v) : '', yl: 'ft', xl: '' });
  // Wind unten: Gegenwind +, Rückenwind −, Abwind (kt), auf der Bahn
  const y0w = A.Y(0) + 6, hw = A.B - y0w, kz = hw / 2 / 45, ymid = y0w + hw / 2;
  g.fillStyle = cb.bg; g.fillRect(A.L, y0w - 3, A.R - A.L, hw + 3);
  poly(g, [[A.L, ymid], [A.R, ymid]], cb.muted, 1.5);
  g.fillStyle = cb.muted; g.font = FNT(600, 14); g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText('wind on the path, kt (±45)', A.L + 6, y0w + 2);
  const pts = R.tr.filter(q => q.x >= x0 && q.x <= x1);
  // gefüllte Fläche: Gegenwind grün, Rückenwind rot
  for (const q of pts) { const h = -q.wx / KT; g.fillStyle = h >= 0 ? 'rgba(22,163,74,.35)' : 'rgba(224,54,75,.35)'; const X = A.X(q.x / 1000); g.fillRect(X - 1, h >= 0 ? ymid - h * kz : ymid, 2.4, Math.abs(h) * kz); }
  poly(g, pts.map(q => [A.X(q.x / 1000), ymid - (-q.wx / KT) * kz]), C.hw, 2.5);
  poly(g, pts.map(q => [A.X(q.x / 1000), ymid + (-q.wy / KT) * kz]), C.dd, 2.5);
  // Höhe oben
  g.fillStyle = isDark() ? '#3b3f46' : '#c9cdd2'; g.fillRect(A.X(0), A.Y(0) - 4, A.X(RW.L / 1000) - A.X(0), 4);
  if (app) poly(g, [[A.X(x0 / 1000), A.Y((WK.RWY.aim - x0) * Math.tan(3 * DEG) / FT)], [A.X(WK.RWY.aim / 1000), A.Y(0)]], cb.muted, 1.5, [8, 6]);
  if (R.B) { const xa = A.X((R.B.xc - R.B.R * 0.72) / 1000), xb = A.X((R.B.xc + R.B.R * 0.72) / 1000); g.fillStyle = 'rgba(124,58,237,.10)'; g.fillRect(xa, A.T, xb - xa, A.Y(0) - A.T); g.fillStyle = C.dd; g.font = FNT(700, 15); g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText('microburst', (xa + xb) / 2, A.T + 4); }
  poly(g, pts.map(q => [A.X(q.x / 1000), A.Y(Math.max(0, q.y) / FT)]), C.foll, 3.5);
  if (cur.a) dot(g, A.X(cur.a.x / 1000), A.Y(Math.max(0, cur.a.y) / FT), 7, C.foll, '#fff');
  // Fahrt und F-Faktor über die Zeit
  cb = chartBase($('#wsVa')); g = cb.g;
  const tm = Math.ceil(R.T / 20) * 20, vmin = 80, vmax = 180, B = axes(cb, { x0: 0, x1: tm, y0: vmin, y1: vmax, xs: 20, ys: 20, xf: v => v + ' s', yf: v => v, xl: 'time', yl: 'kt', r: 58 });
  const ref = app ? R.vApp : R.vTo; poly(g, [[B.L, B.Y(ref)], [B.R, B.Y(ref)]], cb.muted, 1.5, [8, 6]);
  g.fillStyle = cb.muted; g.font = FNT(600, 14); g.textAlign = 'left'; g.textBaseline = 'bottom'; g.fillText(app ? 'VAPP' : 'V2 + 10', B.L + 4, B.Y(ref) - 3);
  const tr = R.tr.filter(q => q.phase !== 'roll' || q.ias > vmin);
  poly(g, tr.map(q => [B.X(q.t), B.Y(clamp(q.ias, vmin, vmax))]), C.lead, 3);
  const FY = f => B.B - clamp(f / 0.3, -0.2, 1) * (B.B - B.T);
  poly(g, [[B.L, FY(0.105)], [B.R, FY(0.105)]], C.amb, 1.5, [4, 5]);
  poly(g, R.tr.map(q => [B.X(q.t), FY(q.F)]), C.amb, 2.5);
  g.fillStyle = C.amb; g.font = FNT(600, 15); g.textAlign = 'left'; g.textBaseline = 'middle'; for (const f of [0, 0.1, 0.2, 0.3]) g.fillText(f.toFixed(1), B.R + 6, FY(f));
  if (R.warnT !== null) { g.strokeStyle = C.bad; g.lineWidth = 2; g.setLineDash([3, 4]); g.beginPath(); g.moveTo(B.X(R.warnT), B.T); g.lineTo(B.X(R.warnT), B.B); g.stroke(); g.setLineDash([]); }
  g.strokeStyle = cb.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(B.X(S.t), B.T); g.lineTo(B.X(S.t), B.B); g.stroke();
}

/* ---------- Ereignisse ---------- */
function evList(el, E) {
  el.innerHTML = E.map(e => `<button type="button" class="ev" data-t="${e.t}"><span>${Math.round(e.t)} s</span><b>${e.b}</b><small>${e.s || ''}</small></button>`).join('');
  el.querySelectorAll('.ev').forEach(b => b.addEventListener('click', () => { setTime(+b.dataset.t - 1.5); S.play = true; syncUi(); }));
}
function markEv(el) { let last = null; el.querySelectorAll('.ev').forEach(b => { b.classList.remove('now'); if (+b.dataset.t <= S.t + 1e-6) last = b; }); if (last) last.classList.add('now'); }
