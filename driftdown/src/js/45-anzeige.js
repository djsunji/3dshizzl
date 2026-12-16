// Anzeigen: Reiseflug-Kurven (Widerstand, Leistung, spezifische Reichweite) im Menü und als Tafel im Bild, das Profil des
// Driftdowns und die Karte der Entscheidungen im Menü, Werte oben rechts, Ansage oben links.
let CR = null;
const crOpts = () => ({ m: S.cm, fl: S.cfl, wind: S.cwind, dT: S.cdT });
const CRPOS = V(8, 0, 14);
function recruise() {
  CR = cruise(crOpts());
  if (S.cpick && CR[S.cpick]) S.cv = CR[S.cpick].ve;
  S.cv = clamp(S.cv || CR.mrc.ve, CR.vsE, CR.vmaxE);
  CRPOS.y = Y(S.cfl);
}
const curNow = () => cruiseAt(crOpts(), S.cv);
// Propeller zum Vergleich: gleiche Polare, Leistung statt Schub konstant (so viel wie der Jet bei VMD)
function propOf(r) { const P = CR.Tav * CR.vmd.vt; return { T: P / r.vt, xs: P / r.vt - r.D, roc: (P - r.D * r.vt) / (r.D * 0 + S.cm * 1000 * G0) }; }

/* ---------- Kurven zeichnen ---------- */
const CC = { D: '#0e1b2c', Dp: '#8796ab', Di: '#7c3aed', Dw: '#e8590c', T: '#16a34a', P: '#1d6fe0', sr: '#d6246e' };
function curveMarks() {
  const r = CR, pr = S.prop;
  if (S.curve === 'drag') return pr ? [['Vx', propVx(), '#16a34a'], ['VMD', r.vmd, '#0e1b2c']] : [['VMD = Vx', r.vmd, '#0e1b2c'], ['MRC', r.mrc, '#d6246e']];
  if (S.curve === 'power') return pr ? [['VMP = Vy', r.vmp, '#1d6fe0'], ['VMD', r.vmd, '#0e1b2c']] : [['VMP', r.vmp, '#1d6fe0'], ['Vy', r.vy, '#16a34a']];
  return [['MRC', r.mrc, '#d6246e'], ['LRC', r.lrc, '#b45309']];
}
function propVx() { return CR.rows.reduce((a, r) => (propOf(r).xs > propOf(a).xs ? r : a), CR.rows[0]); }
function drawCurves(g, W, H, dark) {
  const r = CR, rows = r.rows, ink = dark ? '#eaf1fb' : '#0e1b2c', mut = dark ? '#8fa0bc' : '#5a6b80', grid = dark ? '#22355a' : '#dce5f0', bg = dark ? '#0c1628' : '#ffffff';
  g.save(); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const L = 74, R = 22, Tp = 40, B = 58, pw = W - L - R, ph = H - Tp - B;
  // x: IAS (= EAS). In gleicher Höhe ist TAS proportional dazu, darum gilt die Tangente aus dem Ursprung auch hier.
  const kt = v => v / KT, vx0 = Math.floor(kt(rows[0].ve) / 50) * 50, vx1 = Math.ceil(kt(rows[rows.length - 1].ve) / 50) * 50;
  const xmin = (S.curve === 'drag' && !S.prop) || (S.curve === 'power' && S.prop) ? 0 : vx0, xmax = vx1;
  const X = v => L + (kt(v) - xmin) / (xmax - xmin) * pw, sq = Math.sqrt(r.A.sigma);
  let f, ymax, unit, ser;
  if (S.curve === 'drag') {
    ymax = Math.max(r.Tav * (S.prop ? 1.8 : 1.25), r.vmd.D * 2.2); unit = 'kN'; f = v => v / 1000;
    ser = [['Parasite', x => x.Dp - x.Dw, CC.Dp, 2], ['Induced', x => x.Di, CC.Di, 2], ['Wave', x => x.Dw, CC.Dw, 2], ['Total drag', x => x.D, CC.D, 3.4], [S.prop ? 'Thrust (propeller)' : 'Thrust, 2 engines', x => S.prop ? propOf(x).T : r.Tav, CC.T, 3]];
  } else if (S.curve === 'power') {
    ymax = Math.max(...rows.map(x => x.P), r.Tav * r.vmd.vt * 1.3) * 1.1; unit = 'MW'; f = v => v / 1e6;
    ser = [['Power required', x => x.P, CC.P, 3.4], [S.prop ? 'Power available (propeller)' : 'Power available (jet)', x => S.prop ? r.Tav * r.vmd.vt : r.Tav * x.vt, CC.T, 3]];
  } else {
    ymax = Math.max(...rows.map(x => x.sr)) * 1.12; unit = 'NM per t'; f = v => v;
    ser = [['Specific range', x => x.sr, CC.sr, 3.4]];
  }
  const Yv = v => Tp + ph - clamp(v / ymax, -0.05, 1.05) * ph;
  // Raster
  g.strokeStyle = grid; g.lineWidth = 1; g.fillStyle = mut; g.font = '600 18px Inter, system-ui, sans-serif'; g.textAlign = 'center';
  for (let v = Math.ceil(xmin / 50) * 50; v <= xmax; v += 50) { const x = L + (v - xmin) / (xmax - xmin) * pw; g.beginPath(); g.moveTo(x, Tp); g.lineTo(x, Tp + ph); g.stroke(); g.fillText(v, x, Tp + ph + 24); }
  g.fillText('IAS (kt)', L + pw / 2, H - 10);
  const ystep = niceStep(f(ymax) / 4); g.textAlign = 'right';
  for (let v = 0; v <= f(ymax) + 1e-9; v += ystep) { const y = Yv(v / f(1)); g.beginPath(); g.moveTo(L, y); g.lineTo(L + pw, y); g.stroke(); g.fillText(+v.toFixed(2), L - 8, y + 6); }
  g.save(); g.translate(20, Tp + ph / 2); g.rotate(-Math.PI / 2); g.textAlign = 'center'; g.fillText(unit, 0, 0); g.restore();
  // unter 1.25 Vs (glatt) grau: dort fliegt niemand im Reiseflug
  g.fillStyle = dark ? 'rgba(255,255,255,.05)' : 'rgba(14,27,44,.05)';
  const xs = X(r.vlo); if (xs > L) g.fillRect(L, Tp, xs - L, ph);
  // Linien
  g.save(); g.beginPath(); g.rect(L, Tp, pw, ph); g.clip();
  for (const [n, fn, c, w] of ser) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); rows.forEach((x, i) => { const px = X(x.ve), py = Yv(fn(x)); i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.stroke(); }
  // Tangente aus dem Ursprung (Reichweite beim Jet am Widerstand, beim Propeller an der Leistung), mit Wind verschoben
  const o0 = -r.wind * sq; // Ursprung bei −Wind (als EAS): Gegenwind schiebt ihn nach rechts
  if ((S.curve === 'drag' && !S.prop) || (S.curve === 'power' && S.prop)) {
    const fn = S.curve === 'drag' ? (x => x.D) : (x => x.P), best = rows.reduce((a, x) => (fn(x) / (x.ve - o0) < fn(a) / (a.ve - o0) ? x : a), rows[0]);
    const x0 = X(o0), y0 = Yv(0), x1 = X(best.ve), y1 = Yv(fn(best)), k = (y1 - y0) / (x1 - x0);
    g.setLineDash([8, 6]); g.strokeStyle = CC.sr; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(L + pw, y0 + k * (L + pw - x0)); g.stroke(); g.setLineDash([]);
    g.fillStyle = CC.sr; g.beginPath(); g.arc(x0, y0, 5, 0, TAU); g.fill();
  }
  g.restore();
  // Marken
  const mk = curveMarks(); g.font = '700 17px Inter, system-ui, sans-serif'; g.textAlign = 'center';
  mk.forEach(([n, x, c], i) => { const px = X(x.ve); g.strokeStyle = c; g.lineWidth = 2; g.setLineDash([3, 4]); g.beginPath(); g.moveTo(px, Tp + 4); g.lineTo(px, Tp + ph); g.stroke(); g.setLineDash([]); g.fillStyle = c; g.fillText(n, clamp(px, L + 50, L + pw - 50), Tp - 22 + (i % 2) * 17); });
  // Jetzt: Punkt auf der Hauptkurve
  const cu = curNow(), main = ser.find(s => s[3] > 3.3), py = Yv(main[1](Object.assign({}, cu, { P: cu.D * cu.vt }))), px = X(cu.ve);
  g.fillStyle = '#d6246e'; g.strokeStyle = bg; g.lineWidth = 3; g.beginPath(); g.arc(px, py, 8, 0, TAU); g.fill(); g.stroke();
  // Legende
  g.font = '600 16px Inter, system-ui, sans-serif'; g.textAlign = 'left'; let lx = L + 8, ly = Tp + 20;
  for (const [n, , c] of ser) { g.fillStyle = c; g.fillRect(lx, ly - 6, 18, 4); g.fillStyle = ink; g.fillText(n, lx + 24, ly); ly += 22; }
  g.restore();
}
function niceStep(v) { const p = Math.pow(10, Math.floor(Math.log10(v))), n = v / p; return (n < 1.5 ? 1 : n < 3.5 ? 2 : n < 7.5 ? 5 : 10) * p; }

/* ---------- Tafel im Bild (Reiseflug) ---------- */
const BOARD = (() => {
  const W = 1024, H = 680, { c, g, t } = canvasTex(W, H);
  const mat = new T.MeshBasicMaterial({ map: t, transparent: true, side: T.DoubleSide, toneMapped: false });
  const m = new T.Mesh(new T.PlaneGeometry(1, H / W), mat); m.scale.setScalar(3.2); scene.add(m);
  return { m, c, g, t, W, H };
})();
function drawBoard() { if (!CR || !BOARD.m.visible) return; drawCurves(BOARD.g, BOARD.W, BOARD.H, isDark()); BOARD.t.needsUpdate = true; dirty = true; }

/* ---------- Profil des Driftdowns im Menü ---------- */
function drawProfile(cvEl) {
  if (!DD || !cvEl) return; const g = cvEl.getContext('2d'), W = cvEl.width, H = cvEl.height, dark = isDark();
  const ink = dark ? '#eaf1fb' : '#0e1b2c', mut = dark ? '#8fa0bc' : '#5a6b80', grid = dark ? '#22355a' : '#dce5f0';
  g.clearRect(0, 0, W, H);
  const L = 64, R = 14, Tp = 18, B = 44, pw = W - L - R, ph = H - Tp - B, P = DD.pts, Ltot = (S.sF - S0) + DD.rt.L, top = Math.ceil((S.fl + 3000) / 5000) * 5000;
  const X = d => L + d / Ltot * pw, Yf = ft => Tp + ph - ft / top * ph, pre = S.sF - S0;
  g.strokeStyle = grid; g.lineWidth = 1; g.fillStyle = mut; g.font = '600 17px Inter, system-ui, sans-serif'; g.textAlign = 'right';
  for (let f = 0; f <= top; f += 5000) { g.beginPath(); g.moveTo(L, Yf(f)); g.lineTo(L + pw, Yf(f)); g.stroke(); g.fillText(f ? 'FL' + f / 100 : '0', L - 6, Yf(f) + 6); }
  g.textAlign = 'center';
  for (let nm = 0; nm * 1.852 <= Ltot; nm += 25) { const x = X(nm * 1.852); g.fillText(nm + '', x, Tp + ph + 22); }
  g.fillText('NM flown', L + pw / 2, H - 4);
  // Gelände: höchster Punkt im Korridor; Band 2,000 ft darüber
  g.fillStyle = dark ? '#4b5563' : '#a8a29e'; g.beginPath(); g.moveTo(X(pre), Yf(0));
  P.forEach(a => g.lineTo(X(pre + a.s), Yf(a.terr))); g.lineTo(X(Ltot), Yf(0)); g.closePath(); g.fill();
  g.fillStyle = dark ? '#6b7280' : '#cbc5bd'; g.beginPath(); g.moveTo(X(0), Yf(0)); for (let d = 0; d <= pre; d += 1) g.lineTo(X(d), Yf(hGrid(S0 + d, 0))); g.lineTo(X(pre), Yf(0)); g.closePath(); g.fill();
  g.strokeStyle = '#d48806'; g.setLineDash([7, 5]); g.lineWidth = 2; g.beginPath(); P.forEach((a, i) => { if (DD.rt.L - a.s < 20) return; const x = X(pre + a.s), y = Yf(a.terr + 2000); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); g.setLineDash([]);
  // Reiseflug, Brutto, Netto
  g.strokeStyle = ink; g.lineWidth = 3; g.beginPath(); g.moveTo(X(0), Yf(S.fl)); g.lineTo(X(pre), Yf(S.fl)); g.stroke();
  g.strokeStyle = ROUTES[S.route].c; g.lineWidth = 3.5; g.beginPath(); P.forEach((a, i) => { const x = X(pre + a.s), y = Yf(a.hg); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
  g.strokeStyle = '#d6246e'; g.lineWidth = 2.5; g.setLineDash([9, 6]); g.beginPath(); P.forEach((a, i) => { const x = X(pre + a.s), y = Yf(a.hn); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); g.setLineDash([]);
  // zu tief
  g.strokeStyle = '#ff2d3f'; g.lineWidth = 5; P.forEach((a, i) => { const b = P[i + 1]; if (!b || a.fin || DD.rt.L - a.s < 20 || a.hn - a.terr >= 1990) return; g.beginPath(); g.moveTo(X(pre + a.s), Yf(a.hn)); g.lineTo(X(pre + b.s), Yf(b.hn)); g.stroke(); });
  // Ausfall und jetzt
  g.fillStyle = '#e0364b'; g.beginPath(); g.arc(X(pre), Yf(S.fl), 7, 0, TAU); g.fill();
  const c = sampleAt(S.t); if (c) { const d = c.u < 0 ? c.x - S0 : pre + c.u; g.fillStyle = ink; g.beginPath(); g.arc(X(d), Yf(c.hg), 6, 0, TAU); g.fill(); }
}
// Karte: für jeden Ort des Ausfalls, ob der Weg reicht
function drawDecision(cvEl) {
  if (!DM || !cvEl) return; const g = cvEl.getContext('2d'), W = cvEl.width, H = cvEl.height, dark = isDark();
  const mut = dark ? '#8fa0bc' : '#5a6b80', ink = dark ? '#eaf1fb' : '#0e1b2c'; g.clearRect(0, 0, W, H);
  const L = 150, R = 14, Tp = 14, rowH = 40, pw = W - L - R, X = s => L + s / GEO.dest.x * pw, kinds = ['back', 'cont', 'esc'];
  g.font = '700 17px Inter, system-ui, sans-serif'; g.textAlign = 'left';
  kinds.forEach((k, j) => {
    const y = Tp + j * (rowH + 8); g.fillStyle = ROUTES[k].c; g.fillText(k === 'cont' ? 'Continue' : k === 'back' ? 'Turn back' : 'Escape', 6, y + 26);
    const L2 = DM[k]; for (let i = 0; i < L2.length; i++) { const a = L2[i], b = L2[i + 1]; const x0 = X(a.s), x1 = b ? X(b.s) : X(GEO.dest.x);
      g.fillStyle = a.clr == null ? (dark ? '#1b2436' : '#eef2f7') : a.clr >= 1990 ? (dark ? '#1f7a43' : '#7fd19b') : (dark ? '#9b1c2c' : '#f19aa4'); g.fillRect(x0, y, x1 - x0 + 0.5, rowH); }
  });
  const yb = Tp + 3 * (rowH + 8);
  g.fillStyle = mut; g.font = '600 16px Inter, system-ui, sans-serif'; g.textAlign = 'center';
  for (let nm = 0; nm * 1.852 <= GEO.dest.x; nm += 25) g.fillText(nm + '', X(nm * 1.852), yb + 18);
  g.fillText('NM from Zürich where the engine fails', L + pw / 2, yb + 40);
  g.strokeStyle = ink; g.lineWidth = 3; g.beginPath(); g.moveTo(X(S.sF), Tp - 6); g.lineTo(X(S.sF), yb - 2); g.stroke();
  g.strokeStyle = '#b45309'; g.lineWidth = 2; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(X(ESKAP), Tp - 4); g.lineTo(X(ESKAP), yb - 2); g.stroke(); g.setLineDash([]);
  if (DP != null) { g.strokeStyle = '#7c3aed'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X(DP), Tp - 4); g.lineTo(X(DP), yb - 2); g.stroke(); }
}
