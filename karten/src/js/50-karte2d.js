// Flache Karten im Menü: die ganze Karte der gewählten Projektion (Reiter Chart), der Ausschnitt um die Strecke mit den
// Meridianen und der Kartenkonvergenz (Reiter Route) und das Diagramm des Massstabsfaktors über der Breite (Reiter Scale).
function cssVars() { const cs = getComputedStyle(document.documentElement); return { ink: cs.getPropertyValue('--ar-text').trim() || TH.ink, muted: cs.getPropertyValue('--ar-muted').trim() || TH.muted, grid: cs.getPropertyValue('--ar-border').trim() || '#dce5f0', bg: cs.getPropertyValue('--ar-bg').trim() || TH.bg }; }
const hexRGB = h => { const c = new T.Color(h); return [Math.round(c.r * 255), Math.round(c.g * 255), Math.round(c.b * 255)]; };
const rasterCache = {};
// Ausschnitt in Kartenkoordinaten (Erdradien) → Pixel
function frameBox(cvs, box, pad) {
  const W = cvs.width, H = cvs.height, p = pad || 14, sc = Math.min((W - 2 * p) / box.w, (H - 2 * p) / box.h);
  const ox = W / 2 - (box.x0 + box.w / 2) * sc, oy = H / 2 + (box.y0 + box.h / 2) * sc;
  return { W, H, sc, X: x => ox + x * sc, Y: y => oy - y * sc, ix: px => (px - ox) / sc, iy: py => (oy - py) / sc };
}
function inChart(P, lat, lon) { return lat >= P.lat0 - 1e-9 && lat <= P.lat1 + 1e-9 && Math.abs(lon) <= 180 + 1e-9; }
function raster(g, F, P, key) {
  let img = rasterCache[key];
  if (!img) {
    img = g.createImageData(F.W, F.H); const d = img.data, sea = hexRGB(TH.sea), sea2 = hexRGB(TH.sea2), land = hexRGB(TH.land), ice = hexRGB(TH.ice), coast = hexRGB(TH.grid);
    const ss = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t), mx = (a, b, t, i) => a[i] + (b[i] - a[i]) * t;
    // Pixelgrösse in Grad, damit die Küste genau ein Pixel weich wird
    const pxDeg = 360 / (2 * Math.PI) / F.sc;
    for (let py = 0; py < F.H; py++) for (let px = 0; px < F.W; px++) {
      const ll = P.inv(F.ix(px + 0.5), F.iy(py + 0.5)); if (!isFinite(ll[0]) || !inChart(P, ll[0], ll[1])) continue;
      const m = landF(ll[0], ll[1]), al = Math.abs(ll[0]), k = P.k(ll[0]) || 1, wv = clamp(0.12 * pxDeg / k * 6, 0.06, 0.3);
      const la = ss((m - 0.5 + wv) / (2 * wv)), ts = ss(al / 60), ti = ss((al - 62) / 12), cl = Math.max(0, 1 - Math.abs(m - 0.5) / wv) * 0.45, o = (py * F.W + px) * 4;
      for (let i = 0; i < 3; i++) { const sv = mx(sea2, sea, ts, i), lv = mx(land, ice, ti, i), v = sv + (lv - sv) * la; d[o + i] = v + (coast[i] - v) * cl; }
      d[o + 3] = 255;
    }
    for (const k in rasterCache) delete rasterCache[k];
    rasterCache[key] = img;
  }
  g.putImageData(img, 0, 0);
}
function polyLL(g, F, P, ll, close) {
  for (const part of splitFor(P, ll)) {
    g.beginPath(); part.forEach(([f, l], i) => { const xy = P.xy(f, l); i ? g.lineTo(F.X(xy[0]), F.Y(xy[1])) : g.moveTo(F.X(xy[0]), F.Y(xy[1])); }); g.stroke();
  }
}
function routeBox(P) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const ll of [...ROUTE.gc.pts, ...ROUTE.rl.pts]) { if (!inChart(P, ll[0], wrap180(ll[1]))) continue; const xy = P.xy(ll[0], wrap180(ll[1])); x0 = Math.min(x0, xy[0]); x1 = Math.max(x1, xy[0]); y0 = Math.min(y0, xy[1]); y1 = Math.max(y1, xy[1]); }
  const w = Math.max(x1 - x0, 0.25), h = Math.max(y1 - y0, 0.25), m = 0.22;
  return { x0: x0 - w * m, y0: y0 - h * m, w: w * (1 + 2 * m), h: h * (1 + 2 * m) };
}
function drawChart(cvs, mode) {
  const P = SF.P, g = cvs.getContext('2d'), v = cssVars();
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height);
  const b = SF.bb, box = mode === 'route' && ROUTE ? routeBox(P) : { x0: b.x0, y0: b.y0, w: b.w, h: b.h }, F = frameBox(cvs, box);
  raster(g, F, P, [S.proj, S.s1, S.s2, mode, S.route, isDark(), cvs.width].join('|'));
  // Gradnetz
  g.lineWidth = 1; g.strokeStyle = TH.grid; g.globalAlpha = 0.55;
  const step = mode === 'route' ? 5 : 10;
  for (let l = -180; l <= 180; l += step) { const m = []; for (let f = P.lat0; f <= P.lat1; f += 1) m.push([f, l]); polyLL(g, F, P, m); }
  for (let f = Math.ceil(P.lat0 / step) * step; f <= Math.min(P.lat1, 89); f += step) { const m = []; for (let l = -180; l <= 180; l += 2) m.push([f, l]); polyLL(g, F, P, m); }
  g.globalAlpha = 1;
  gridLabels(g, F, P, mode, v);
  // Standardparallelen bzw. Berührungslinie
  g.strokeStyle = TH.std; g.lineWidth = 2.2;
  for (const s of P.std) if (s < 89.9) { const m = []; for (let l = -180; l <= 180; l += 2) m.push([s, l]); polyLL(g, F, P, m); }
  // Massstabskreise
  if (S.tissot) { g.strokeStyle = C.orange; g.lineWidth = 1.6; for (const [f, l] of TISSOT) polyLL(g, F, P, smallCircle(f, l, 4.5, 36)); }
  if (S.probeOn) { g.strokeStyle = C.violet; g.lineWidth = 2.4; polyLL(g, F, P, smallCircle(S.probe, ZRH.ll[1], 5, 48)); }
  if (ROUTE) {
    if (S.mer || mode === 'route') {
      g.strokeStyle = C.green; g.lineWidth = 2; g.setLineDash([6, 4]);
      for (const p of [ZRH.ll, ROUTE.d.ll]) { const m = []; for (let f = P.lat0; f <= P.lat1; f += 1) m.push([f, p[1]]); polyLL(g, F, P, m); }
      g.setLineDash([]);
    }
    if (S.rl) { g.strokeStyle = C.blue; g.lineWidth = 2.6; g.setLineDash([9, 6]); polyLL(g, F, P, ROUTE.rl.pts); g.setLineDash([]); }
    if (S.gc) { g.strokeStyle = C.mag; g.lineWidth = 3; polyLL(g, F, P, ROUTE.gc.pts); }
    g.font = `700 ${mode === 'route' ? 13 : 12}px ${FONT}`; g.textBaseline = 'middle';
    [[ZRH.ll, ZRH.n], [ROUTE.d.ll, ROUTE.d.n]].forEach(([ll, n]) => {
      if (!inChart(P, ll[0], ll[1])) return;
      const xy = P.xy(ll[0], ll[1]), x = F.X(xy[0]), y = F.Y(xy[1]);
      g.fillStyle = v.ink; g.beginPath(); g.arc(x, y, 4.5, 0, TAU); g.fill();
      const right = x < F.W - 90; g.textAlign = right ? 'left' : 'right';
      g.lineWidth = 3.5; g.strokeStyle = isDark() ? 'rgba(9,19,39,.85)' : 'rgba(255,255,255,.9)'; g.strokeText(n, x + (right ? 8 : -8), y - 9); g.fillText(n, x + (right ? 8 : -8), y - 9);
    });
    if (AC.visible && inChart(P, FLY.ll[0], wrap180(FLY.ll[1]))) { const xy = P.xy(FLY.ll[0], wrap180(FLY.ll[1])); g.fillStyle = C.mag; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(F.X(xy[0]), F.Y(xy[1]), 5.5, 0, TAU); g.fill(); g.stroke(); }
    if (mode === 'route') { convArc(g, F, P); convNote(g, F, P, v); }
  }
  // Pol und Kegelspitze
  if (S.proj !== 'merc' && mode !== 'route') { g.fillStyle = v.ink; g.beginPath(); g.arc(F.X(0), F.Y(0), 3, 0, TAU); g.fill(); }
  cvs._F = F; cvs._P = P;
  if (HOV.cv === cvs) hoverMark(g, F, P, v);
}
// Gradzahlen am Rand: Breiten am ersten sichtbaren Punkt von Westen, Längen am Ende beim untersten Breitenkreis der Karte
const fLat = f => f === 0 ? '0°' : Math.abs(f) + '°' + (f > 0 ? 'N' : 'S'), fLon = l => (l === 0 || Math.abs(l) === 180) ? Math.abs(l) + '°' : Math.abs(l) + '°' + (l > 0 ? 'E' : 'W');
function halo(g, t, x, y) { g.lineWidth = 3; g.strokeStyle = isDark() ? 'rgba(9,19,39,.85)' : 'rgba(255,255,255,.92)'; g.strokeText(t, x, y); g.fillText(t, x, y); }
function gridLabels(g, F, P, mode, v) {
  const m = 10, ins = (x, y) => x > m && x < F.W - m && y > m && y < F.H - m;
  const ls = mode === 'route' ? 10 : 20, ms = mode === 'route' ? 10 : S.proj === 'merc' ? 60 : 30;
  g.font = `600 ${mode === 'route' ? 11.5 : 11}px ${FONT}`; g.fillStyle = v.muted; g.textBaseline = 'middle';
  const used = [];
  const put = (t, x, y, al) => { const w = g.measureText(t).width + 4, bx = al === 'left' ? x : x - w / 2; if (used.some(u => bx < u[0] + u[2] && bx + w > u[0] && Math.abs(y - u[1]) < 13)) return; used.push([bx, y, w]); g.textAlign = al; halo(g, t, x, y); };
  for (let f = Math.ceil((P.lat0 + 0.01) / ls) * ls; f < Math.min(P.lat1, 89); f += ls) {
    for (let l = -180; l <= 180; l += 1) { const xy = P.xy(f, l), x = F.X(xy[0]), y = F.Y(xy[1]); if (ins(x, y)) { put(fLat(f), x + 4, y - 7, 'left'); break; } }
  }
  for (let l = -180; l < 180; l += ms) {
    for (let f = P.lat0; f <= Math.min(P.lat1, 88); f += 0.5) { const xy = P.xy(f, l), x = F.X(xy[0]), y = F.Y(xy[1]); if (ins(x, y)) { put(fLon(l), x, y - 9, 'center'); break; } }
  }
}
// Anzeige unter dem Finger oder der Maus: Breite, Länge und Massstab an diesem Punkt
const HOV = { cv: null, x: 0, y: 0 };
function hoverMark(g, F, P, v) {
  const ll = P.inv(F.ix(HOV.x), F.iy(HOV.y)); if (!isFinite(ll[0]) || !inChart(P, ll[0], ll[1])) return;
  const t = `${Math.abs(ll[0]).toFixed(1)}°${ll[0] >= 0 ? 'N' : 'S'}  ${Math.abs(ll[1]).toFixed(1)}°${ll[1] >= 0 ? 'E' : 'W'}  ·  scale × ${f3(P.k(ll[0]))}`;
  g.strokeStyle = v.ink; g.lineWidth = 1.2; g.beginPath(); g.arc(HOV.x, HOV.y, 6, 0, TAU); g.moveTo(HOV.x - 11, HOV.y); g.lineTo(HOV.x - 3, HOV.y); g.moveTo(HOV.x + 3, HOV.y); g.lineTo(HOV.x + 11, HOV.y); g.stroke();
  g.font = `700 13px ${FONT}`; const w = g.measureText(t).width + 16, bx = clamp(HOV.x - w / 2, 6, F.W - w - 6), by = HOV.y > 50 ? HOV.y - 40 : HOV.y + 16;
  g.fillStyle = isDark() ? 'rgba(13,21,37,.94)' : 'rgba(255,255,255,.96)'; g.strokeStyle = v.grid; g.beginPath(); g.roundRect ? g.roundRect(bx, by, w, 26, 8) : g.rect(bx, by, w, 26); g.fill(); g.stroke();
  g.fillStyle = v.ink; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(t, bx + 8, by + 13);
}
function hoverInit(id, mode) {
  const c = $(id);
  const mv = e => { const r = c.getBoundingClientRect(); HOV.cv = c; HOV.x = (e.clientX - r.left) * c.width / r.width; HOV.y = (e.clientY - r.top) * c.height / r.height; drawChart(c, mode); };
  c.addEventListener('pointermove', mv); c.addEventListener('pointerdown', mv);
  c.addEventListener('pointerleave', () => { HOV.cv = null; drawChart(c, mode); });
}
// Bogen zwischen den beiden Meridianen an der Kegelspitze bzw. am Pol, wenn diese im Ausschnitt liegt
function convArc(g, F, P) {
  if (S.proj === 'merc') return;
  const ax = F.X(0), ay = F.Y(0); if (ax < 20 || ax > F.W - 20 || ay < 20 || ay > F.H - 20) return;
  const ang = l => { const xy = P.xy(P.lat0 + 5, l); return Math.atan2(F.Y(xy[1]) - ay, F.X(xy[0]) - ax); };
  let a0 = ang(ZRH.ll[1]), a1 = ang(ROUTE.d.ll[1]); if (a1 - a0 > Math.PI) a1 -= TAU; if (a0 - a1 > Math.PI) a0 -= TAU;
  g.strokeStyle = C.green; g.lineWidth = 2.5; g.beginPath(); g.arc(ax, ay, 38, Math.min(a0, a1), Math.max(a0, a1)); g.stroke();
}
// Kartenkonvergenz: Winkel zwischen den beiden Meridianen auf der Karte
function convNote(g, F, P, v) {
  const cc = Math.abs(P.n * ROUTE.cv.dl);
  const t = S.proj === 'merc' ? 'Meridians parallel: chart convergence 0°' : `Chart convergence ${cc.toFixed(1)}° = ${S.proj === 'lamb' ? f3(P.n) + ' × ' : ''}${Math.abs(ROUTE.cv.dl).toFixed(1)}°`;
  g.font = `700 13px ${FONT}`; const w = g.measureText(t).width + 18;
  g.fillStyle = isDark() ? 'rgba(13,21,37,.9)' : 'rgba(255,255,255,.92)'; g.strokeStyle = C.green; g.lineWidth = 1.5;
  g.beginPath(); g.roundRect ? g.roundRect(10, F.H - 38, w, 28, 8) : g.rect(10, F.H - 38, w, 28); g.fill(); g.stroke();
  g.fillStyle = v.ink; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(t, 19, F.H - 24);
}

/* ---------- Massstabsfaktor über der Breite ---------- */
function drawScale(cvs) {
  const g = cvs.getContext('2d'), v = cssVars(), W = cvs.width, H = cvs.height, L = 52, R = 14, Tp = 14, B = 40;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  const y0 = 0.9, y1 = 2.1, X = f => L + f / 90 * (W - L - R), Y = k => H - B - (k - y0) / (y1 - y0) * (H - B - Tp);
  g.font = `500 12px ${FONT}`; g.lineWidth = 1;
  for (const k of [1, 1.25, 1.5, 1.75, 2]) { g.strokeStyle = v.grid; g.beginPath(); g.moveTo(L, Y(k)); g.lineTo(W - R, Y(k)); g.stroke(); g.fillStyle = v.muted; g.textAlign = 'right'; g.fillText('× ' + k.toFixed(k % 1 ? 2 : 0), L - 6, Y(k) + 4); }
  for (const f of [0, 15, 30, 45, 60, 75, 90]) { g.fillStyle = v.muted; g.textAlign = 'center'; g.fillText(f + '°', X(f), H - B + 18); }
  g.textAlign = 'right'; g.fillText('Latitude', W - R, H - 6);
  g.strokeStyle = v.ink; g.globalAlpha = 0.5; g.setLineDash([3, 4]); g.beginPath(); g.moveTo(L, Y(1)); g.lineTo(W - R, Y(1)); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
  const curves = [['merc', makeProj('merc'), C.blue], ['lamb', makeProj('lamb', S.s1, S.s2), C.green], ['polar', makeProj('polar'), C.violet]];
  g.save(); g.beginPath(); g.rect(L, Tp, W - L - R, H - B - Tp); g.clip();
  for (const [k, P, c] of curves) {
    g.strokeStyle = c; g.lineWidth = k === S.proj ? 3.4 : 1.8; g.globalAlpha = k === S.proj ? 1 : 0.55; g.beginPath();
    for (let f = 0; f <= 89.5; f += 0.5) { const y = Y(P.k(f)); f ? g.lineTo(X(f), y) : g.moveTo(X(f), y); } g.stroke();
  }
  g.restore(); g.globalAlpha = 1;
  // Probe
  g.strokeStyle = C.violet; g.lineWidth = 1.5; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(X(S.probe), Tp); g.lineTo(X(S.probe), H - B); g.stroke(); g.setLineDash([]);
  for (const [k, P, c] of curves) { const kk = P.k(S.probe); if (kk > y1) continue; g.fillStyle = c; g.strokeStyle = isDark() ? '#091327' : '#fff'; g.lineWidth = 2.5; g.beginPath(); g.arc(X(S.probe), Y(kk), k === S.proj ? 7 : 5, 0, TAU); g.fill(); g.stroke(); }
}
