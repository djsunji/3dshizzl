// Diagramme (jede Leinwand mit data-ch, im Menü und in den Lektionen) und der Geschwindigkeitsbalken oben rechts.
function chartBase(c) { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); const cs = getComputedStyle(document.documentElement); return { g, W: c.width, H: c.height, ink: cs.getPropertyValue('--ar-text').trim() || TH.ink, muted: cs.getPropertyValue('--ar-muted').trim() || TH.muted, grid: cs.getPropertyValue('--ar-border').trim() || TH.grid }; }
function axes(b, o) {                                                  // o: { x0, x1, y0, y1, xt:[[v, text]], yt, L, R, T, B, xl, yl }
  const { g, W, H } = b, L = o.L || 50, Rr = o.R || 16, top = o.T || 18, bot = H - (o.B || 50);
  const X = v => L + (v - o.x0) / (o.x1 - o.x0) * (W - L - Rr), Y = v => bot - (v - o.y0) / (o.y1 - o.y0) * (bot - top);
  g.font = `500 19px ${FONT}`; g.lineWidth = 1; g.strokeStyle = b.grid; g.fillStyle = b.muted;
  g.textAlign = 'right'; for (const [v, t] of o.yt) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.fillText(t, L - 7, Y(v) + 6); }
  g.textAlign = 'center'; for (const [v, t] of o.xt) { g.beginPath(); g.moveTo(X(v), top); g.lineTo(X(v), bot); g.stroke(); g.fillText(t, X(v), bot + 21); }
  if (o.xl) { g.textAlign = 'right'; g.fillText(o.xl, W - Rr, H - 6); } if (o.yl) { g.textAlign = 'left'; g.fillText(o.yl, L + 6, top + 16); }
  return { X, Y, L, Rr, top, bot, W, H, g };
}
function curve(a, pts, c, w, dash) { const g = a.g; g.save(); g.beginPath(); g.rect(a.L, a.top - 3, a.W - a.L - a.Rr, a.bot - a.top + 6); g.clip(); g.strokeStyle = c; g.lineWidth = w || 4; g.setLineDash(dash || []); g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(a.X(p[0]), a.Y(p[1])) : g.moveTo(a.X(p[0]), a.Y(p[1]))); g.stroke(); g.restore(); }
function dot(a, x, y, c) { const g = a.g; g.fillStyle = c; g.beginPath(); g.arc(a.X(x), clamp(a.Y(y), a.top, a.bot), 9, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke(); }
const note = (a, x, y, t, c, al) => { a.g.fillStyle = c; a.g.font = `700 19px ${FONT}`; a.g.textAlign = al || 'left'; a.g.fillText(t, x, y); };
const RED = '#e0364b', BLU = '#2f7de0', GRN = '#16a34a', TEA = '#0fa392', AMB = '#e09a1c', GRY = '#8796ab';
const hasDev = () => (S.te !== 'none' && S.d > 0) || (S.le !== 'none' && S.k > 0.03);
const CLEAN = HL.polar({ te: 'none', le: 'none' });
const CHART = {
  cl(c) {                                                              // Auftrieb über dem Anstellwinkel, ohne Klappen gestrichelt
    const b = chartBase(c), a = axes(b, { x0: -4, x1: 28, y0: 0, y1: 4.2, xt: [0, 5, 10, 15, 20, 25].map(v => [v, v + '°']), yt: [0, 1, 2, 3, 4].map(v => [v, v]), xl: 'Angle of attack', yl: 'Lift coefficient' }), o = flowO({ te: S.te, d: wantD(), le: S.le, k: wantK(), aoa: S.aoa }), p = HL.polar(o), dv = hasDev();
    if (dv) { curve(a, CLEAN.P, GRY, 3, [9, 7]); note(a, a.X(CLEAN.am) , a.Y(CLEAN.clm) + 30, 'Clean', GRY, 'center'); }
    if (S.te !== 'none' && S.le !== 'none' && S.d > 0) { curve(a, HL.polar(Object.assign({}, o, { le: 'none', k: 0 })).P, BLU, 2.5, [3, 6]); }
    curve(a, p.P, GRN, 5); const g = b.g; g.strokeStyle = b.muted; g.lineWidth = 2; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(a.X(p.am), a.Y(p.clm)); g.lineTo(a.X(p.am), a.bot); g.stroke(); g.setLineDash([]); note(a, a.X(p.am) + 6, a.bot - 10, Math.round(p.am) + '°', b.ink); note(a, a.X(p.am), a.Y(p.clm) - 14, f1(p.clm), GRN, 'center'); if (FL) dot(a, FL.o.aoa, FL.cl, GRN);
  },
  ld(c) {                                                              // Polare: Auftrieb über dem Widerstand
    const b = chartBase(c), a = axes(b, { x0: 0, x1: 0.3, y0: 0, y1: 4.2, xt: [0, 0.1, 0.2, 0.3].map(v => [v, v.toFixed(1)]), yt: [0, 1, 2, 3, 4].map(v => [v, v]), xl: 'Drag coefficient', yl: 'Lift coefficient' }), P = o => { const q = []; for (let i = -4; i <= HL.crit(o).am + 6; i += 0.5) { const r = HL.coeffs(Object.assign({}, o, { aoa: i })); q.push([r.cd, r.cl]); } return q; };
    if (hasDev()) { curve(a, P({ te: 'none', le: 'none' }), GRY, 3, [9, 7]); } curve(a, P(flowO({ te: S.te, d: wantD(), le: S.le, k: wantK(), aoa: 0 })), GRN, 5); if (FL) { const x = 0.3, k = FL.cl / FL.cd; curve(a, [[0, 0], [x, x * k]], b.muted, 2, [5, 6]); dot(a, FL.cd, FL.cl, GRN); note(a, a.W - a.Rr - 8, a.bot - 12, 'L/D ' + Math.round(k), b.ink, 'right'); }
  },
  cp(c) {                                                              // Druck je Teil über der Sehne, Sog nach oben
    if (!FL) return; const all = FL.cp, ids = Object.keys(all); let mx = 3; for (const k of ids) for (const q of all[k]) if (q[0] < 1.4) mx = Math.max(mx, -q[1]); mx = Math.min(12, Math.ceil(mx + 0.4)); const st = mx > 8 ? 4 : mx > 4 ? 2 : 1, yt = []; for (let v = 0; v <= mx; v += st) yt.push([v, v ? '−' + v : '0']);
    const b = chartBase(c), a = axes(b, { x0: -0.18, x1: 1.35, y0: -1.2, y1: mx, xt: [[0, '0'], [0.5, '50'], [1, '100 %']], yt, xl: 'Chord', yl: 'Suction' }), col = { main: b.ink, slat: TEA, flap: BLU, aft: '#8f55e8' };
    const base = HL.flow({ te: 'none', d: 0, le: 'none', k: 0, aoa: FL.o.aoa }), cut = P => P.filter(q => q[0] < 1.3 && q[0] > -0.3);
    const el = k => { const P = all[k], up = []; for (const q of P) if (!(FL.sep && k === 'main' && q[0] > 1.02)) up.push([q[0], -q[1]]); return up; };
    if (hasDev()) curve(a, cut(base.cp.main).map(q => [q[0], -q[1]]), GRY, 2.5, [8, 7]); for (const k of ids) curve(a, el(k), col[k], 4);
  },
  vs(c) {                                                              // Fahrtbereich je Hebelstufe: von VS bis VFE
    const k = AIR() ? S.place : 'a321', A = HL.AC[k], n = A.st.length, b = chartBase(c), g = b.g, m = k === 'a321' ? S.mass : A.m, hi = k === 'c172' ? 140 : 320, lo = k === 'c172' ? 30 : 80, stp = k === 'c172' ? 20 : 40, xt = []; for (let v = lo + (k === 'c172' ? 10 : 0) + (k === 'c172' ? 0 : 20); v <= hi - 10; v += stp) xt.push([v, v]);
    const a = axes(b, { x0: lo, x1: hi, y0: 0, y1: n, xt, yt: [], L: 64, xl: 'Airspeed, kt', T: 10 }), h = (a.bot - a.top) / n;
    A.st.forEach((s, i) => { const y = a.top + i * h + h * 0.18, vs = HL.vsKt(k, i, m), x0 = a.X(vs), x1 = a.X(Math.min(hi, s[6])), xr = a.X(Math.min(hi, vs * 1.23)), on = Math.round(FS.c) === i; g.globalAlpha = on ? 1 : 0.42; g.fillStyle = AMB; g.fillRect(x0, y, xr - x0, h * 0.64); g.fillStyle = GRN; g.fillRect(xr, y, Math.max(0, x1 - xr), h * 0.64); if (s[6] <= hi) { g.fillStyle = RED; g.fillRect(x1 - 5, y - 3, 5, h * 0.64 + 6); } g.globalAlpha = 1; g.fillStyle = on ? b.ink : b.muted; g.font = `${on ? 700 : 500} 19px ${FONT}`; g.textAlign = 'right'; g.fillText(s[0], a.L - 8, y + h * 0.32 + 7); g.textAlign = 'right'; g.fillText(Math.round(vs), x0 - 6, y + h * 0.32 + 7); });
    if (AIR()) { const x = a.X(clamp(FS.kt, lo, hi)); g.strokeStyle = b.ink; g.lineWidth = 4; g.beginPath(); g.moveTo(x, a.top); g.lineTo(x, a.bot); g.stroke(); }
  },
  to(c) {                                                              // Start: Rollstrecke und Steiggradient mit einem Triebwerk
    const b = chartBase(c), g = b.g, W = b.W, half = W / 2; g.font = `700 20px ${FONT}`; g.textAlign = 'left'; g.fillStyle = b.ink; g.fillText('Take-off run', 24, 30); g.fillText('Climb, one engine', half + 24, 30);
    const y0 = 275, mh = 200, x = i => 24 + i * 92; [2, 3, 4].forEach((k, i) => { const r = HL.takeoff(k), on = S.tconf === k, nm = HL.AC.a321.st[k][0], bar = (bx, h, col, t) => { g.globalAlpha = on ? 1 : 0.4; g.fillStyle = col; g.beginPath(); g.roundRect(bx, y0 - h, 74, h, [8, 8, 0, 0]); g.fill(); g.globalAlpha = 1; g.textAlign = 'center'; g.fillStyle = on ? b.ink : b.muted; g.font = `${on ? 700 : 500} 19px ${FONT}`; g.fillText(t, bx + 37, y0 - h - 9); g.fillText(nm, bx + 37, y0 + 25); };
      bar(x(i), r.run / 1600 * mh, BLU, Math.round(r.run / 10) * 10 + ' m'); bar(half + x(i), Math.max(3, r.grad / 4 * mh), r.grad >= 2.4 ? GRN : RED, f1(r.grad) + ' %'); });
    const y = y0 - 2.4 / 4 * mh; g.strokeStyle = b.ink; g.lineWidth = 2.5; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(half + 14, y); g.lineTo(W - 12, y); g.stroke(); g.setLineDash([]); g.strokeStyle = b.grid; g.beginPath(); g.moveTo(16, y0); g.lineTo(W - 12, y0); g.stroke(); g.font = `500 18px ${FONT}`; g.fillStyle = b.muted; g.textAlign = 'right'; g.fillText('Dashed: 2.4 % minimum', W - 12, 322);
  },
};
function drawTape() {                                                  // oben rechts: Fahrt zwischen VS und VFE
  const c = $('#trace'), g = c.getContext('2d'), W = c.width, H = c.height, k = S.place, q = FS.q; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(11,18,32,.9)'; g.fillRect(0, 0, W, H); if (!q) return;
  const ca = k === 'c172', lo = ca ? 30 : 90, hi = ca ? 130 : 270, X = v => 14 + clamp((v - lo) / (hi - lo), 0, 1) * (W - 28), y = 42, h = 24, vs = q.vs, fe = q.q.vfe;
  g.fillStyle = '#e0364b'; g.fillRect(X(lo), y, X(vs) - X(lo), h); g.fillStyle = '#e09a1c'; g.fillRect(X(vs), y, X(vs * 1.23) - X(vs), h); g.fillStyle = '#1fae5b'; g.fillRect(X(vs * 1.23), y, X(fe) - X(vs * 1.23), h); if (fe < hi) { g.fillStyle = '#e0364b'; g.fillRect(X(fe), y, X(hi) - X(fe), h); }
  g.font = `600 19px ${FONT}`; g.fillStyle = '#b6c3d4'; g.textAlign = 'center'; g.fillText('VS ' + Math.round(vs), clamp(X(vs), 40, W - 40), y + h + 24); if (fe < hi && X(fe) - X(vs) > 90) g.fillText('VFE ' + fe, clamp(X(fe), 50, W - 50), y + h + 24);
  const x = X(FS.kt); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x, y + 4); g.lineTo(x - 12, y - 12); g.lineTo(x + 12, y - 12); g.fill(); g.fillRect(x - 2, y, 4, h); g.font = `700 21px ${FONT}`; g.fillText(Math.round(FS.kt) + ' kt', clamp(x, 40, W - 40), 22);
}
