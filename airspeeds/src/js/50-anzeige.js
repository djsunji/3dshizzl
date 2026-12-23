// Anzeigen unten links: Fahrtband wie im Cockpit und ein Bild zum Thema: Geschwindigkeiten über der Höhe, Vergleich der drei Höhen,
// Drücke am Staurohr, Anzeige mit falschem statischem Druck.
const DIA = (() => {
  const c1 = $('#tape'), c2 = $('#dia'), g1 = c1.getContext('2d'), g2 = c2.getContext('2d'); let W1 = 0, H1 = 0, W2 = 0, key = '', K = null;
  const FN = (w, s) => `${w} ${s}px Inter, system-ui, sans-serif`;
  function size() {
    const ph = phone(), h = ph ? 96 : 176, a = ph ? 60 : 92, b = ph ? 172 : 300; if (h === H1 && a === W1) return; W1 = a; H1 = h; W2 = b; const r = Math.min(2, devicePixelRatio || 1);
    for (const [c, w] of [[c1, a], [c2, b]]) { c.width = w * r; c.height = h * r; c.style.width = w + 'px'; c.style.height = h + 'px'; } key = '';
  }
  const pre = (g, w) => { const r = Math.min(2, devicePixelRatio || 1); g.setTransform(r, 0, 0, r, 0, 0); g.fillStyle = 'rgba(8,14,26,.9)'; g.fillRect(0, 0, w, H1); };
  const txt = (g, t, x, y, c, f, al) => { g.fillStyle = c; g.font = f; g.textAlign = al || 'left'; g.textBaseline = 'middle'; g.fillText(t, x, y); };
  // Fahrtband: graues Band mit Zahlen, gelber Zeiger, rot-schwarz über VMO/MMO, gelb-schwarz unter der kleinsten Geschwindigkeit, Machzahl unten
  function tape(ias, M, hi, lo) {
    const g = g1, ph = H1 < 130, k = ph ? 0.62 : 0.86, hB = H1 - (ph ? 18 : 24), yc = hB / 2, y = v => yc + (ias - v) * k, wB = W1 * 0.62; pre(g, W1); g.save(); g.beginPath(); g.rect(0, 0, W1, hB); g.clip(); g.fillStyle = '#4a5568'; g.fillRect(0, 0, wB, hB);
    for (let v = Math.ceil((ias - 160) / 10) * 10; v < ias + 160; v += 10) { if (v < 30) continue; g.strokeStyle = '#fff'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(wB - (v % 20 ? 5 : 8), y(v)); g.lineTo(wB, y(v)); g.stroke(); if (v % 20 === 0) txt(g, String(v).padStart(3, '0'), wB - 11, y(v), '#fff', FN(600, ph ? 10 : 13), 'right'); }
    const strip = (y0, y1, a, b) => { for (let q = y0, i = 0; q < y1; q += 6, i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(wB, q, 8, Math.min(6, y1 - q)); } }; if (hi) { const t = y(hi); if (t > 0) { const n = Math.ceil(t / 6); strip(t - n * 6, t, '#ff3b4a', '#101010'); } } if (lo) { const t = y(lo); if (t < hB) strip(t, hB, '#ffb21e', '#101010'); }
    g.fillStyle = '#ffd400'; g.beginPath(); g.moveTo(wB - 3, yc); g.lineTo(wB + 14, yc - 7); g.lineTo(wB + 14, yc + 7); g.fill(); g.fillRect(0, yc - 1, wB, 2); g.restore();
    txt(g, M >= 0.5 ? mach(M).replace('M ', '') : '', W1 / 2, hB + (H1 - hB) / 2, '#42e283', FN(700, ph ? 12 : 16), 'center');
  }
  // Höhe (nach oben) gegen Geschwindigkeit
  function chart() {
    const g = g2, ph = H1 < 130, L0 = ph ? 31 : 34, R0 = 8, top = ph ? 14 : 20, bt = ph ? 13 : 17, small = S.ac === 'c172', hm = small ? 14000 : 41000, x0 = small ? 0 : 100, x1 = small ? 200 : 620, X = v => L0 + (v - x0) / (x1 - x0) * (W2 - L0 - R0), Yy = f => H1 - bt - f / hm * (H1 - top - bt);
    const k = [S.ac, S.prof, S.hold, S.v, S.pc, S.pm, S.dT, S.wind, S.lim, S.mass, S.show, S.snd, W2].join(); if (k !== key) {
      key = k; K = document.createElement('canvas'); K.width = c2.width; K.height = c2.height; const q = K.getContext('2d'); pre(q, W2); q.lineWidth = 1;
      for (let f = 0; f <= hm; f += small ? 5000 : 10000) { q.strokeStyle = 'rgba(255,255,255,.14)'; q.beginPath(); q.moveTo(L0, Yy(f)); q.lineTo(W2 - R0, Yy(f)); q.stroke(); txt(q, small ? f / 1000 + 'k' : f ? 'FL' + f / 100 : '0', L0 - 4, Yy(f), '#aebbd0', FN(600, ph ? 8 : 9.5), 'right'); }
      for (let v = small ? 50 : 200; v < x1; v += small ? 50 : 100) { q.strokeStyle = 'rgba(255,255,255,.08)'; q.beginPath(); q.moveTo(X(v), top); q.lineTo(X(v), H1 - bt); q.stroke(); txt(q, v, X(v), H1 - bt / 2, '#aebbd0', FN(600, ph ? 8 : 9.5), 'center'); }
      const line = (f, c, w, d) => { q.strokeStyle = c; q.lineWidth = w; q.setLineDash(d || []); q.beginPath(); let on = 0; for (let h = 0; h <= hm; h += 500) { const v = f(h); if (!(v > x0) || v > x1) { on = 0; continue; } q[on ? 'lineTo' : 'moveTo'](X(v), Yy(h)); on = 1; } q.stroke(); q.setLineDash([]); };
      if (!small) { q.strokeStyle = 'rgba(255,255,255,.35)'; q.setLineDash([3, 3]); q.beginPath(); q.moveTo(L0, Yy(TROP)); q.lineTo(W2 - R0, Yy(TROP)); q.stroke(); q.setLineDash([]); }
      if (S.lim && !small) { line(vmoAt, COL.lim, 2.2); line(h => vsAt(S.mass, h), COL.stall, 2.2); } line(h => air(h, S.dT).a, COL.snd, 1.6, [5, 3]);
      for (const n of ['gs', 'eas', 'cas', 'tas']) if (has(n) && !(n === 'gs' && !S.wind)) line(h => calcAt(h)[n], COL[n], 2);
      txt(q, ph ? 'kt over altitude' : 'Speed in kt over altitude', L0 + 2, top / 2 + 1, '#dfe7f2', FN(700, ph ? 8.5 : 10.5));
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(K, 0, 0); const r = c2.width / W2; g.setTransform(r, 0, 0, r, 0, 0); const y = Yy(S.ft), s = S.now; g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1; g.beginPath(); g.moveTo(L0, y); g.lineTo(W2 - R0, y); g.stroke();
    for (const n of ['gs', 'eas', 'cas', 'tas']) if (has(n) && !(n === 'gs' && !S.wind)) { g.fillStyle = COL[n]; g.beginPath(); g.arc(X(s[n]), y, ph ? 3 : 4, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.stroke(); } g.fillStyle = COL.snd; g.fillRect(X(s.a) - 2, y - 4, 4, 8);
  }
  // Balken je Höhe
  function race() {
    const g = g2, ph = H1 < 130; pre(g, W2); txt(g, ph ? 'After 1 second' : 'Distance after 1 second, as speed', 10, ph ? 9 : 14, '#dfe7f2', FN(700, ph ? 8.5 : 10.5)); const h0 = ph ? 18 : 28, dh = (H1 - h0 - 4) / 3, lx = ph ? 38 : 62, mw = W2 - lx - (ph ? 34 : 52);
    [...LANES].reverse().forEach((l, i) => { const s = l.s; if (!s) return; const y = h0 + i * dh; txt(g, altS(s.ft).replace('Sea level', ph ? 'SL' : 'Sea level'), lx - 6, y + dh * 0.45, '#dfe7f2', FN(700, ph ? 8.5 : 11), 'right');
      [['cas', s.cas], ['tas', s.tas]].forEach(([n, v], j) => { const yy = y + dh * (0.1 + j * 0.42), w = v / 620 * mw; g.fillStyle = COL[n]; g.globalAlpha = 0.35; g.fillRect(lx, yy, w, dh * 0.34); g.globalAlpha = 1; g.fillRect(lx, yy, w * clamp(S.u, 0, 1), dh * 0.34); txt(g, Math.round(v), lx + w + 4, yy + dh * 0.18, '#fff', FN(700, ph ? 8.5 : 11)); }); });
  }
  // Drücke: ½ρV² und was das Rohr misst
  function probe() {
    const g = g2, ph = H1 < 130, s = S.now, q = s.q / 100, qc = (S.comp ? s.qc : s.q) / 100; pre(g, W2); txt(g, ph ? 'Impact pressure, hPa' : 'Impact pressure in the tube, hPa', 10, ph ? 9 : 14, '#dfe7f2', FN(700, ph ? 8.5 : 10.5));
    const mx = Math.max(220, qc * 1.05), y0 = H1 - (ph ? 14 : 20), k = (y0 - (ph ? 26 : 38)) / mx, b = (x, a, c, a2, n) => { const w = ph ? 34 : 56; g.fillStyle = c; g.fillRect(x, y0 - a * k, w, a * k); if (a2) { g.fillStyle = COL.cas; g.fillRect(x, y0 - (a + a2) * k, w, a2 * k); } txt(g, Math.round(a + (a2 || 0)), x + w / 2, y0 - (a + (a2 || 0)) * k - (ph ? 6 : 9), '#fff', FN(800, ph ? 10 : 13), 'center'); txt(g, n, x + w / 2, y0 + (ph ? 7 : 10), '#dfe7f2', FN(700, ph ? 8 : 10.5), 'center'); };
    b(ph ? 10 : 20, q, COL.eas, 0, '½ρV²'); b(ph ? 54 : 94, q, COL.eas, qc - q, 'measured'); const x = ph ? 100 : 172; const L = [['CAS', kts(S.comp ? s.cas : s.eas), COL.cas], ['EAS', kts(s.eas), COL.eas], ['extra', '+' + ((qc / q - 1) * 100).toFixed(0) + ' %', '#fff']]; L.forEach((l, i) => { const y = (ph ? 30 : 50) + i * (ph ? 24 : 40); txt(g, l[0], x, y, '#aebbd0', FN(600, ph ? 8.5 : 11)); txt(g, l[1], x, y + (ph ? 11 : 17), l[2], FN(800, ph ? 11 : 16)); });
  }
  function port() {
    const g = g2, ph = H1 < 130, s = S.now, e = pErr(); pre(g, W2); txt(g, ph ? 'Position error' : 'What the wrong static pressure does', 10, ph ? 9 : 14, '#dfe7f2', FN(700, ph ? 8.5 : 10.5));
    const cx = W2 * 0.27, cy = H1 * 0.57, r = H1 * 0.34, A = v => (-90 + (v - 60) / 340 * 300 + 15) * DEG; g.lineWidth = ph ? 4 : 6; g.strokeStyle = '#3b4860'; g.beginPath(); g.arc(cx, cy, r, A(60), A(400)); g.stroke(); for (let v = 100; v <= 400; v += 50) { const a = A(v); txt(g, v, cx + Math.cos(a) * r * 0.74, cy + Math.sin(a) * r * 0.74, '#c3cede', FN(600, ph ? 7 : 9.5), 'center'); g.strokeStyle = '#fff'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r * 0.9); g.lineTo(cx + Math.cos(a) * r * 1.05, cy + Math.sin(a) * r * 1.05); g.stroke(); }
    for (const [v, c, w] of [[s.cas, COL.cas, 3], [s.cas + e, COL.ias, 3]]) { const a = A(v); g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r * 0.95, cy + Math.sin(a) * r * 0.95); g.stroke(); }
    const x = W2 * 0.57; [['IAS', kts(s.cas + e), COL.ias], ['CAS', kts(s.cas), COL.cas], ['error', (Math.round(e) > 0 ? '+' : '') + fmt(e) + ' kt', '#fff']].forEach((l, i) => { const y = (ph ? 28 : 46) + i * (ph ? 25 : 42); txt(g, l[0], x, y, '#aebbd0', FN(600, ph ? 8.5 : 11)); txt(g, l[1], x, y + (ph ? 11 : 17), l[2], FN(800, ph ? 11 : 16)); });
  }
  return { draw() {
    size(); const s = S.now, big = S.ac === 'a321'; c1.hidden = S.mode === 'race' || S.mode === 'port'; if (!c1.hidden) tape(s.ias, s.M, big ? vmoAt(s.ft) + S.pe : 163, big ? vsAt(S.mass, s.ft) + S.pe : 0);
    if (S.mode === 'sec') chart(); else if (S.mode === 'race') race(); else if (S.mode === 'probe') probe(); else port(); if (S.mode !== 'sec') key = '';
  } };
})();
