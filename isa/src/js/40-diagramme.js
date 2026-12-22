// Diagramm unten links im Bild (nur Samedan): «prof» Höhenprofil beider Flüge über dem Tal, «roc» bestes Steigen über der Höhe,
// «pow» nötige und verfügbare Leistung über der TAS. Heute rot-violett, Vergleich blau.
const PROF = (() => {
  const c = $('#prof'), g = c.getContext('2d'); let bg = null, key = '', W = 0, H = 0, X = null, Yp = null;
  const F = w => w + ' 10px Inter, system-ui, sans-serif', OWC = '#ff5fa2', REC = '#63aaff';
  function size() { const ph = matchMedia('(max-width:820px)').matches, w = ph ? 178 : 310, h = S.chart === 'prof' ? ph ? 80 : 128 : ph ? 118 : 196; if (w === W && h === H) return; W = w; H = h; const r = Math.min(2, devicePixelRatio || 1); c.width = w * r; c.height = h * r; c.style.width = w + 'px'; c.style.height = h + 'px'; key = ''; stage.style.setProperty('--iw', ph ? '0px' : w + 'px'); }
  function line(q, P, col, w, dash) { q.setLineDash(dash || []); q.strokeStyle = col; q.lineWidth = w || 2; q.beginPath(); P.forEach((p, i) => i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1])); q.stroke(); q.setLineDash([]); }
  function txt(q, t, x, y, col, al, w) { q.fillStyle = col || '#c8d3e2'; q.font = F(w || 600); q.textAlign = al || 'left'; q.fillText(t, x, y); }
  function base() {
    const r = c.width / W, b = bg = document.createElement('canvas'), ph = W < 200; b.width = c.width; b.height = c.height; const q = b.getContext('2d'); q.scale(r, r); q.fillStyle = 'rgba(8,14,26,.88)'; q.fillRect(0, 0, W, H);
    if (S.chart === 'prof') {
      const smax = OW.S[OW.S.length - 1], lo = 5200, hi = Math.max(OW.FT[OW.FT.length - 1], Math.min(RE.FT[RE.FT.length - 1], 10400)) + 300; X = s => 4 + s / smax * (W - 8); Yp = f => H - 3 - (f - lo) / (hi - lo) * (H - 18);
      q.save(); q.beginPath(); q.rect(0, 0, W, H); q.clip(); q.beginPath(); q.moveTo(X(0), H); for (let i = 0; i < OW.S.length; i += 3) q.lineTo(X(OW.S[i]), Yp(OW.G[i])); q.lineTo(X(smax), H); q.closePath(); q.fillStyle = '#6d7a63'; q.fill(); q.strokeStyle = '#c9d3bb'; q.lineWidth = 1; q.stroke();
      for (const [R, col] of [[RE, REC], [OW, OWC]]) { const P = []; for (let i = 0; i < R.S.length; i += 4) P.push([X(R.S[i]), Yp(R.FT[i])]); line(q, P, col, 2.2); } q.restore();
      txt(q, ph ? 'Height profile' : 'Height along the valley', 7, 13);
    } else if (S.chart === 'roc') {
      const L = 34, B = H - 20, hi = 16000; X = v => L + v / 800 * (W - L - 8); Yp = h => B - h / hi * (B - 18);
      for (let h = 0; h <= hi; h += 4000) { line(q, [[L, Yp(h)], [W - 8, Yp(h)]], 'rgba(255,255,255,.14)', 1); txt(q, h ? h / 1000 + ',000' : '0', L - 4, Yp(h) + 3, 0, 'right', 500); } for (const v of [0, 200, 400, 600, 800]) txt(q, v, X(v), H - 7, 0, v === 800 ? 'right' : 'center', 500);
      line(q, [[X(100), Yp(0)], [X(100), Yp(hi)]], '#ffc233', 1, [4, 4]);
      const dT = S.oat - isaT(today().pa0), P = d => { const a = []; for (let h = 0; h <= hi; h += 500) { const v = rocAt(h, isaT(h) + d, d === null ? MTOM : S.lb); if (v < 0) break; a.push([X(Math.min(800, v)), Yp(h)]); } return a; };
      const std = []; for (let h = 0; h <= hi; h += 500) { const v = rocAt(h, isaT(h)); if (v < 0) break; std.push([X(v), Yp(h)]); } line(q, std, REC, 2.2); line(q, P(dT), OWC, 2.4);
      txt(q, ph ? 'Rate of climb' : 'Rate of climb (ft/min) by altitude', 7, 12); txt(q, '100', X(100) + 4, Yp(hi) + 9, '#ffc233');
    } else {
      const L = 26, B = H - 20; X = v => L + (v - 40) / 100 * (W - L - 8); Yp = p => B - p / 110 * (B - 18);
      for (const p of [0, 50, 100]) { line(q, [[L, Yp(p)], [W - 8, Yp(p)]], 'rgba(255,255,255,.14)', 1); txt(q, p, L - 4, Yp(p) + 3, 0, 'right', 500); } for (const v of [40, 60, 80, 100, 120, 140]) txt(q, v, X(v), H - 7, 0, v === 140 ? 'right' : 'center', 500);
      for (const [sg, lb, col] of [[sigma(REFS[S.ref].pa0, REFS[S.ref].t), MTOM, REC], [sigma(today().pa0, S.oat, S.rh), S.lb, OWC]]) {
        const v0 = 49 / Math.sqrt(sg), N = [], A = []; for (let v = v0; v <= 140; v += 2) { N.push([X(v), Yp(PWR.need(v, sg, lb))]); A.push([X(v), Yp(PWR.have(v, sg))]); }
        const f = N.filter(p => p[1] >= Yp(110)); line(q, f, col, 2.2); line(q, A, col, 2.2, [6, 4]); const vy = VY / Math.sqrt(sg), x = X(vy), y0 = Yp(PWR.need(vy, sg, lb)), y1 = Yp(PWR.have(vy, sg));
        q.strokeStyle = col; q.lineWidth = 5; q.beginPath(); q.moveTo(x, y0 - 2); q.lineTo(x, y1 + 2); q.stroke();
      }
      txt(q, ph ? 'Power (kW), TAS (kt)' : 'Power (kW) by TAS (kt): solid needed, dashed available', 7, 12, 0, 0, 600);
    }
  }
  return { draw() {
    size(); const k = [FL_KEY, S.chart].join(); if (k !== key) { key = k; base(); } const r = c.width / W; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0); g.scale(r, r);
    const dot = (x, y, col) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 4.4, 0, TAU); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(x, y, 3, 0, TAU); g.fill(); };
    if (S.chart === 'prof') { if (Yp(AC.r.ft) > 0 && AC.r.s <= OW.S[OW.S.length - 1]) dot(X(AC.r.s), Yp(AC.r.ft), REC); dot(X(AC.a.s), Yp(AC.a.ft), OWC); }
    else if (S.chart === 'roc') { const f = (R, pa0, t, lb, col) => { const h = pa0 + Math.max(0, R.ft - 5600), v = rocAt(h, t - LAPSE * (h - pa0) / 1000, lb); if (h < 16000 && v > 0) dot(X(Math.min(800, v)), Yp(h), col); }; const o = today(), q = REFS[S.ref]; f(AC.r, q.pa0, q.t, MTOM, REC); f(AC.a, o.pa0, tVirt(o.pa0, o.t, o.rh), o.lb, OWC); }
  } };
})();
