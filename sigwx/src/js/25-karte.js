// Die Karte: gezeichnet auf eine Leinwand (Küsten, Netz, Symbole wie auf der SIGWX-Karte) und auf die Platte gelegt. uPaper = 1 ist
// die gedruckte Karte, 0 das Land mit den Bergen, auf dem die Linien der Karte stehen bleiben.
const TL = new T.TextureLoader(), texLoad = [];
function loadTex(u) { const t = TL.load(u, () => { dirty = true; texLoad.forEach(f => f(t)); }, undefined, () => console.warn('Bild fehlt', u)); t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.anisotropy = 8; return t; }
const TEX = { col: loadTex('karte.webp'), h: loadTex('karte-hoehe.webp') };
function decodeLand(s) {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', TB = new Uint8Array(128); for (let i = 0; i < 64; i++) TB[A.charCodeAt(i)] = i;
  let i = 0, x = 0, y = 0; const rings = []; const num = () => { let r = 0, sh = 0, b; do { b = TB[s.charCodeAt(i++) & 127]; r |= (b & 31) << sh; sh += 5; } while (b & 32 && i < s.length); return r; }, zz = () => { const v = num(); return v & 1 ? -((v + 1) >> 1) : v >> 1; };
  while (i < s.length) { const n = num(), r = []; for (let k = 0; k < n; k++) { x += zz(); y += zz(); r.push([x / 50, y / 50]); } if (r.length > 2) rings.push(r); } return rings;
}
let COAST = []; try { COAST = decodeLand(window.LAND).map(r => r.filter(q => q[1] > 5 && q[1] < 86 && Math.abs(q[0] + 3) < 110).map(q => SW.proj(q[0], q[1]))).filter(r => r.length > 2 && r.some(q => Math.abs(q[0]) < SW.XW && Math.abs(q[1]) < SW.NW)); } catch (e) { console.warn('land', e); }

/* ---------- Symbole; s = halbe Breite ---------- */
function sym(g, k, x, y, s, c, lw) {
  g.save(); g.translate(x, y); g.strokeStyle = g.fillStyle = c; g.lineWidth = lw || s * 0.17; g.lineCap = g.lineJoin = 'round'; const L = (...p) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0] * s, q[1] * s) : g.moveTo(q[0] * s, q[1] * s)); g.stroke(); }, dot = (a, b, r) => { g.beginPath(); g.arc(a * s, b * s, r * s, 0, TAU); g.fill(); };
  if (k === 'turbMOD' || k === 'turbSEV') { const o = k === 'turbSEV' ? 0.3 : 0.1; L([-1, 0.35 + o], [-0.5, 0.35 + o], [0, -0.55 + o], [0.5, 0.35 + o], [1, 0.35 + o]); if (k === 'turbSEV') L([-0.5, -0.2], [0, -1.1], [0.5, -0.2]); }
  else if (k === 'iceMOD' || k === 'iceSEV') { g.beginPath(); g.arc(0, -0.45 * s, 0.85 * s, 0.05 * Math.PI, 0.95 * Math.PI); g.stroke(); for (const q of k === 'iceMOD' ? [-0.25, 0.25] : [-0.42, 0, 0.42]) L([q, -0.35], [q, 0.95]); }
  else if (k === 'mtw') { for (const o of [-0.28, 0.32]) { g.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40 * 2 - 1; g[i ? 'lineTo' : 'moveTo'](u * s, (o - 0.32 * Math.cos(u * TAU)) * s); } g.stroke(); } }
  else if (k === 'tc') { g.lineWidth = s * 0.2; g.beginPath(); g.arc(0, 0, 0.42 * s, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(0.5 * s, 0); g.quadraticCurveTo(0.5 * s, -0.8 * s, -0.25 * s, -1.05 * s); g.stroke(); g.beginPath(); g.moveTo(-0.5 * s, 0); g.quadraticCurveTo(-0.5 * s, 0.8 * s, 0.25 * s, 1.05 * s); g.stroke(); }
  else if (k === 'va') { g.beginPath(); g.moveTo(-0.28 * s, 0); g.lineTo(0.28 * s, 0); g.lineTo(0.8 * s, 0.9 * s); g.lineTo(-0.8 * s, 0.9 * s); g.closePath(); g.stroke(); L([0, -0.25], [0, -1.1]); L([-0.25, -0.25], [-0.6, -1]); L([0.25, -0.25], [0.6, -1]); dot(0, 0.9, 0.17); }
  else if (k === 'ss') { g.beginPath(); g.moveTo(0.45 * s, -0.6 * s); g.bezierCurveTo(0.1 * s, -1.1 * s, -0.75 * s, -0.75 * s, -0.4 * s, -0.2 * s); g.bezierCurveTo(-0.1 * s, 0.15 * s, 0.75 * s, 0.1 * s, 0.4 * s, 0.7 * s); g.bezierCurveTo(0.1 * s, 1.05 * s, -0.4 * s, 0.9 * s, -0.5 * s, 0.6 * s); g.stroke(); L([-1, 0], [1, 0]); L([0.7, -0.25], [1, 0], [0.7, 0.25]); }
  else if (k === 'rad') { dot(0, 0, 0.2); for (let i = 0; i < 3; i++) { const a = i * TAU / 3 - Math.PI / 2; g.beginPath(); g.arc(0, 0, s, a - 0.5, a + 0.5); g.arc(0, 0, 0.36 * s, a + 0.5, a - 0.5, true); g.closePath(); g.fill(); } }
  else if (k === 'mt') { L([-1, 0.7], [-0.4, -0.6], [0, 0.1], [0.35, -0.35], [1, 0.7]); L([-1, -0.1], [1, -0.1]); }
  else if (k === 'fzra') { g.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40 * 2 - 1; g[i ? 'lineTo' : 'moveTo'](u * s, -0.42 * Math.sin(u * Math.PI) * s); } g.stroke(); dot(0.5, 0.12, 0.17); dot(-0.5, -0.12, 0.17); }
  else if (k === 'FG') for (const o of [-0.4, 0, 0.4]) L([-0.7, o], [0.7, o]); else if (k === 'BR') for (const o of [-0.2, 0.2]) L([-0.7, o], [0.7, o]); else if (k === 'DZ') { dot(0, -0.05, 0.2); g.beginPath(); g.moveTo(0.2 * s, 0); g.quadraticCurveTo(0.2 * s, 0.5 * s, -0.2 * s, 0.6 * s); g.stroke(); }
  g.restore();
}
/* ---------- Linien ---------- */
function resample(P, st, closed) { const Q = closed ? P.concat([P[0]]) : P, cum = [0]; for (let i = 1; i < Q.length; i++) cum.push(cum[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); const L = cum[cum.length - 1], n = Math.max(3, Math.round(L / st)), R = []; let j = 0; for (let i = 0; i < n + (closed ? 0 : 1); i++) { const d = L * i / n; while (j < cum.length - 2 && cum[j + 1] < d) j++; const u = (d - cum[j]) / ((cum[j + 1] - cum[j]) || 1); R.push([lerp(Q[j][0], Q[j + 1][0], u), lerp(Q[j][1], Q[j + 1][1], u)]); } return R; }
const area = P => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
function scallop(g, P, st, k) { const R = resample(P, st, true), s = (area(P) > 0 ? 1 : -1) * (k || 1); g.beginPath(); R.forEach((p, i) => { const q = R[(i + 1) % R.length], dx = q[0] - p[0], dy = q[1] - p[1]; if (!i) g.moveTo(p[0], p[1]); g.bezierCurveTo(p[0] + dx * 0.05 + dy * 0.72 * s, p[1] + dy * 0.05 - dx * 0.72 * s, q[0] - dx * 0.05 + dy * 0.72 * s, q[1] - dy * 0.05 - dx * 0.72 * s, q[0], q[1]); }); g.closePath(); }
function trace(g, P, closed) { g.beginPath(); P.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); if (closed) g.closePath(); }
// Kasten mit Text und Symbolen: rows = Zeilen aus { t } oder { sy: [Symbol …], t }; line = Strich nach dieser Zeile
function callout(g, x, y, fs, rows, o) {
  o = o || {}; const lh = fs * 1.18; let w = 0; for (const r of rows) { g.font = `${r.b ? 800 : 700} ${fs * (r.s || 1)}px Inter, system-ui, sans-serif`; r.w = (r.t ? g.measureText(r.t).width : 0) + (r.sy ? r.sy.length * fs * 1.9 : 0) + (r.sy && r.t ? fs * 0.3 : 0); w = Math.max(w, r.w); }
  const W = w + fs * 0.9, H = rows.length * lh + fs * 0.45, x0 = clamp(x - W / 2, fs * 0.3, o.W - W - fs * 0.3), y0 = clamp(y - H / 2, fs * 0.3, o.H - H - fs * 0.3), cx = x0 + W / 2;
  if (o.to) { let b = 1e9, bp = null; for (const q of o.to) { const d = Math.hypot(q[0] - cx, q[1] - y0 - H / 2); if (d < b) { b = d; bp = q; } } if (bp && b > Math.max(W, H) * 0.45) { g.strokeStyle = o.c; g.lineWidth = fs * 0.09; trace(g, [[cx, y0 + H / 2], bp]); g.stroke(); const a = Math.atan2(bp[1] - y0 - H / 2, bp[0] - cx); g.fillStyle = o.c; trace(g, [bp, [bp[0] - fs * 0.6 * Math.cos(a - 0.4), bp[1] - fs * 0.6 * Math.sin(a - 0.4)], [bp[0] - fs * 0.6 * Math.cos(a + 0.4), bp[1] - fs * 0.6 * Math.sin(a + 0.4)]], true); g.fill(); } }
  g.fillStyle = o.bg; g.fillRect(x0, y0, W, H); if (o.frame !== false) { g.strokeStyle = o.c; g.lineWidth = fs * 0.09; g.strokeRect(x0, y0, W, H); }
  g.textBaseline = 'middle'; g.textAlign = 'left';
  rows.forEach((r, i) => { const yy = y0 + fs * 0.25 + lh * (i + 0.5); let xx = cx - r.w / 2; for (const k of r.sy || []) { sym(g, k, xx + fs * 0.95, yy, fs * 0.55, r.c || o.c); xx += fs * 1.9; } if (r.sy) xx += fs * 0.3; if (r.t) { g.font = `${r.b ? 800 : 700} ${fs * (r.s || 1)}px Inter, system-ui, sans-serif`; g.fillStyle = r.c || o.c; g.fillText(r.t, xx, yy + fs * 0.05); } if (r.line) { g.strokeStyle = o.c; g.lineWidth = fs * 0.08; trace(g, [[cx - fs * 1.1, yy + lh / 2], [cx + fs * 1.1, yy + lh / 2]]); g.stroke(); } });
  return [x0, y0, W, H];
}
const FCOL = { c: '#1d6fe0', w: '#e0364b', o: '#8b3fd6' };
function drawFront(g, P, k, r) {
  g.strokeStyle = g.fillStyle = FCOL[k]; g.lineWidth = r * 0.42; g.setLineDash([]); trace(g, P); g.stroke(); const R = resample(P, r * 3.6);   // Vorderseite: rechts vom Weg (Kaltfront nach Süden gezeichnet: Osten), Warmfront links
  for (let i = 1; i < R.length - 1; i++) { const a = R[i - 1], b = R[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], s = 1, n = [d[1] * s, -d[0] * s], p = R[i], tri = k === 'c' || (k === 'o' && i % 2), at = (u, v) => [p[0] + d[0] * u * r + n[0] * v * r, p[1] + d[1] * u * r + n[1] * v * r]; g.beginPath(); if (tri) [at(-0.95, 0), at(0, 1.6), at(0.95, 0)].forEach((q, j) => j ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); else { const ang = Math.atan2(d[1], d[0]); g.arc(p[0], p[1], r * 0.95, ang, ang + Math.PI, true); } g.closePath(); g.fill(); }
}
function drawJet(g, f, X, Y, fs, ink, halo, W, H, chart, wide) {
  const P = f.P.map(c => [X(c[0]), Y(c[1])]), dir = i => { const a = P[Math.max(0, i - 3)], b = P[Math.min(P.length - 1, i + 3)], d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; }; g.lineCap = 'round'; g.setLineDash([]);
  for (const [c, w] of [[halo, 1.9], [ink, 1]]) { g.strokeStyle = c; g.lineWidth = fs * 0.27 * w * (wide || 1); trace(g, P); g.stroke(); }
  const vis = p => p[0] > 0 && p[0] < W && p[1] > 0 && p[1] < H; let ei = P.length - 1; if (vis(P[ei])) { const e = P[ei], u = dir(ei), a = fs * 1.3; g.fillStyle = ink; trace(g, [[e[0] + u[0] * a, e[1] + u[1] * a], [e[0] - u[1] * a * 0.6, e[1] + u[0] * a * 0.6], [e[0] + u[1] * a * 0.6, e[1] - u[0] * a * 0.6]], true); g.fill(); }
  for (const i of SW.bars(f)) { const d = dir(i), b = fs * 1.05; if (!vis(P[i])) continue; for (const s of [-0.28, 0.28]) { const x = P[i][0] + d[0] * s * fs, y = P[i][1] + d[1] * s * fs; for (const [c, w] of [[halo, 3], [ink, 1]]) { g.strokeStyle = c; g.lineWidth = fs / 7 * w; trace(g, [[x - d[1] * b, y + d[0] * b], [x + d[1] * b, y - d[0] * b]]); g.stroke(); } } }
  for (const j of f.lab) {
    const i = j * 14, q = P[i], c = f.path[j]; if (!q || !vis(q)) continue; const d = dir(i), b = SW.barb(c[2]), h = fs * 1.7, st = fs * 0.62; let t = 0; const at = (m, n) => [q[0] + d[0] * m + d[1] * n, q[1] + d[1] * m - d[0] * n];   // Federn links vom Strom: zum tiefen Druck
    g.strokeStyle = g.fillStyle = ink; g.lineWidth = fs / 7; for (let e = 0; e < b.f; e++) { trace(g, [at(t, 0), at(t - st * 0.3, h), at(t + st * 1.2, 0)], true); g.fill(); t += st * 1.5; } for (let e = 0; e < b.l; e++) { trace(g, [at(t, 0), at(t - st * 0.6, h)]); g.stroke(); t += st * 0.8; } if (b.h) { trace(g, [at(t, 0), at(t - st * 0.3, h / 2)]); g.stroke(); }
    const lay = SW.layer(c[2], c[3]), m = at(fs * 0.4, -fs * (lay ? 1.9 : 1.4)), txt = (s, x, y, z) => { g.font = `800 ${z}px Inter, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = halo; g.lineWidth = z * 0.32; g.strokeText(s, x, y); g.fillStyle = ink; g.fillText(s, x, y); };
    txt('FL' + c[3], clamp(m[0], fs * 2, W - fs * 2), Math.min(m[1], H - fs * 2), fs); if (lay) txt(lay.map(v => SW.fl3(v)).join('/'), clamp(m[0], fs * 2, W - fs * 2), Math.min(m[1], H - fs * 2) + fs * 1.1, fs * 0.92);
  }
}
/* ---------- Die ganze Karte ---------- */
// o: { scn, chart, style, fs, sel, msg (Meldung statt Karte), dark }
function drawInk(g, W, H, o) {
  const k = W / (2 * SW.XW), X = x => (x + SW.XW) * k, Y = n => (SW.NW - n) * k, Z = SW.SCN[o.scn], fs = o.fs, nw = o.style === 'new', dk = o.dark, ink = dk ? '#f2f6fc' : '#101a28', halo = dk ? 'rgba(14,24,42,.9)' : 'rgba(255,255,255,.92)', bg = dk ? 'rgba(16,28,50,.96)' : 'rgba(255,255,255,.96)', map = P => P.map(p => [X(p[0]), Y(p[1])]), pt = p => [X(p[0]), Y(p[1])];
  g.clearRect(0, 0, W, H); g.lineJoin = g.lineCap = 'round'; g.setLineDash([]);
  g.beginPath(); for (const r of COAST) { r.forEach((q, i) => i ? g.lineTo(X(q[0]), Y(q[1])) : g.moveTo(X(q[0]), Y(q[1]))); g.closePath(); } g.strokeStyle = dk ? 'rgba(150,180,220,.75)' : 'rgba(60,80,105,.75)'; g.lineWidth = fs / 13; g.stroke();
  g.strokeStyle = dk ? 'rgba(150,180,225,.3)' : 'rgba(40,60,90,.25)'; g.lineWidth = fs / 20;
  for (let la = 20; la <= 70; la += 10) { const l = []; for (let lo = -60; lo <= 55; lo += 2) l.push(pt(SW.proj(lo, la))); trace(g, l); g.stroke(); } for (let lo = -60; lo <= 50; lo += 10) { const l = []; for (let la = 15; la <= 72; la += 3) l.push(pt(SW.proj(lo, la))); trace(g, l); g.stroke(); }
  if (o.msg) { for (const id in SW.FIR) { const F = SW.FIR[id]; if (!SW.MSG.some(m => m.scn === o.scn && m.fir === id)) continue; const on = o.msg.fir === id, P = map(F.P); trace(g, P, true); if (on) { g.fillStyle = 'rgba(29,111,224,.20)'; g.fill(); } g.strokeStyle = on ? '#1d6fe0' : dk ? 'rgba(150,185,240,.6)' : 'rgba(29,80,150,.5)'; g.lineWidth = fs * (on ? 0.22 : 0.11); g.stroke(); const c = pt(SW.mid(F.P)); g.font = `800 ${fs * 0.95}px Inter, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeStyle = halo; g.lineWidth = fs * 0.3; g.strokeText(id, c[0], c[1]); g.fillStyle = on ? '#1d6fe0' : ink; g.fillText(id, c[0], c[1]); } return; }
  const C = o.chart, low = C === 'low', fronts = !(nw && !low);
  // Tropopause: Kästen (Prüfung) oder Höhenlinien (seit 2025)
  if (C === 'swh' && nw) { const NX = 90, NY = 72, A = tropField(o.scn, NX, NY); g.setLineDash([fs * 0.12, fs * 0.36]); g.strokeStyle = '#1769c9'; g.lineWidth = fs * 0.15; for (let lv = 250; lv <= 500; lv += 50) { const sg = contourSeg(A, NX, NY, lv), xy = q => [q[0] / (NX - 1) * W, q[1] / (NY - 1) * H]; g.beginPath(); for (const [a, b] of sg) { const p = xy(a), q = xy(b); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); } g.stroke(); const m = sg.map(s => xy(s[0])).filter(p => p[0] > W * 0.1 && p[0] < W * 0.93); if (m.length) { m.sort((a, b) => a[0] - b[0]); for (const u of [0.12, 0.9]) { const p = m[Math.floor(u * (m.length - 1))]; g.font = `700 ${fs * 0.85}px Inter, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.setLineDash([]); g.strokeStyle = halo; g.lineWidth = fs * 0.3; g.strokeText('FL' + lv, p[0], p[1]); g.fillStyle = '#1769c9'; g.fillText('FL' + lv, p[0], p[1]); g.strokeStyle = '#1769c9'; g.lineWidth = fs * 0.15; g.setLineDash([fs * 0.12, fs * 0.36]); } } } g.setLineDash([]); }
  if (fronts) for (const f of Z.fronts) { drawFront(g, map(f.P), f.k, fs * 0.55); if (f.sp) { const i = Math.round(f.P.length * 0.62), a = f.P[i], h = 1.6, b = pt([a[0] + f.v[0] * 0.8, a[1] + f.v[1] * 0.8]), e = pt([a[0] + f.v[0] * (0.8 + 5 * h / 1.6), a[1] + f.v[1] * (0.8 + 5 * h / 1.6)]), an = Math.atan2(e[1] - b[1], e[0] - b[0]); g.strokeStyle = g.fillStyle = ink; g.lineWidth = fs * 0.16; trace(g, [b, e]); g.stroke(); trace(g, [[e[0] + fs * 0.5 * Math.cos(an), e[1] + fs * 0.5 * Math.sin(an)], [e[0] + fs * 0.35 * Math.cos(an + 2.2), e[1] + fs * 0.35 * Math.sin(an + 2.2)], [e[0] + fs * 0.35 * Math.cos(an - 2.2), e[1] + fs * 0.35 * Math.sin(an - 2.2)]], true); g.fill(); g.font = `800 ${fs * 0.95}px Inter, system-ui, sans-serif`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.strokeStyle = halo; g.lineWidth = fs * 0.3; const tx = e[0] + fs * 0.7 * Math.cos(an), ty = e[1] + fs * 0.7 * Math.sin(an) - (Math.abs(Math.sin(an)) > 0.4 ? fs * 0.3 : 0); g.strokeText(String(f.mv[1]), tx, ty); g.fillText(String(f.mv[1]), tx, ty); } }
  // Gebiete
  const nums = [], box = { W, H, bg };
  for (const f of Z.F) {
    if (f.k === 'jet') continue; const q = SW.onChart(f, C, o.style); if (!q) continue; const P = map(f.P), sel = o.sel === f.id, L = pt(f.L), c = nw ? (f.k === 'cb' ? '#d3202f' : f.k === 'ice' ? '#7a2fd0' : ink) : ink, inside = SW.inPoly(f.P, f.L[0], f.L[1]);
    const fill = a => { trace(g, P, true); g.fillStyle = a; g.fill(); }; if (sel) fill(colOf(f) + '55'); else if (nw && (f.k === 'turb' || f.k === 'mtw')) fill(f.sev === 'SEV' ? 'rgba(90,100,115,.45)' : 'rgba(120,130,145,.25)'); else if (nw && f.k === 'ice') fill(f.sev === 'SEV' ? 'rgba(122,47,208,.35)' : 'rgba(122,47,208,.16)');
    g.strokeStyle = c;
    if (f.k === 'cb' || f.k === 'st' || (f.k === 'ice' && !nw)) { scallop(g, P, fs * 1.35); g.lineWidth = fs * (f.k === 'cb' ? 0.17 : 0.11); g.stroke(); }
    else if (f.k === 'ice') { trace(g, P, true); g.lineWidth = fs * 0.16; g.stroke(); const R = resample(P, fs * 1.1, true), s = area(P) > 0 ? -1 : 1; R.forEach((p, i) => { const n = R[(i + 1) % R.length], l = Math.hypot(n[0] - p[0], n[1] - p[1]); trace(g, [p, [p[0] + (n[1] - p[1]) / l * fs * 0.42 * s, p[1] - (n[0] - p[0]) / l * fs * 0.42 * s]]); g.stroke(); }); }
    else if (f.k === 'turb' || f.k === 'mtw') { trace(g, P, true); g.lineWidth = fs * 0.24; g.setLineDash([fs * 0.75, fs * 0.55]); g.stroke(); g.setLineDash([]); }
    else if (f.k === 'wind') { trace(g, P, true); g.lineWidth = fs * 0.12; g.setLineDash([fs * 0.12, fs * 0.4]); g.stroke(); g.setLineDash([]); }
    const O = Object.assign({ c, to: inside ? null : P }, box);
    if (f.k === 'cb') { const w = q.code.split(' '); callout(g, L[0], L[1], fs, (w.length > 2 ? [{ t: w.slice(0, -1).join(' '), b: 1 }, { t: 'CB', b: 1 }] : [{ t: q.code, b: 1 }]).concat([{ t: q.top, line: 1 }, { t: q.base }]), O); }
    else if (f.k === 'turb' || f.k === 'mtw') { if (low) callout(g, L[0], L[1], fs, [{ sy: [f.k === 'mtw' ? 'mtw' : 'turb' + f.sev] }, { t: q.top, line: 1 }, { t: q.base }], O); else { nums.push([f, q]); callout(g, L[0], L[1], fs, [{ t: String(f.no), b: 1, s: 1.05 }], O); } }
    else if (f.k === 'ice') callout(g, L[0], L[1], fs, [{ sy: (f.fz && low ? ['fzra'] : []).concat(['ice' + f.sev]) }, { t: q.top, line: 1 }, { t: q.base }], O);
    else if (f.k === 'st') callout(g, L[0], L[1], fs, [{ t: f.cov + ' ' + SW.fl3(f.base) + '/' + SW.fl3(f.top), b: 1 }, { sy: [f.wx], t: f.vis + ' M' }], O);
    else if (f.k === 'wind') callout(g, L[0], L[1], fs, [{ t: 'SFC WIND', b: 1 }, { t: SW.fl3(f.dir) + '/' + f.kt + ' KT' }], O);
    else if (f.k === 'mt') callout(g, L[0], L[1], fs, [{ sy: ['mt'] }], O);
  }
  if (!low) for (const f of Z.F) if (f.k === 'jet') drawJet(g, f, X, Y, fs, ink, halo, W, H, C, o.sel === f.id ? 1.7 : 1);
  if (C === 'swh' && !nw) for (const b of SW.tropBox(o.scn)) { const p = pt(b.xy), z = fs * 0.95; g.font = `800 ${z}px Inter, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = z * 1.15, h = z * (b.k ? 1.25 : 0.72); g.beginPath(); if (b.k === 'H') { g.moveTo(p[0] - w, p[1] + h * 0.75); g.lineTo(p[0] - w, p[1] - h * 0.35); g.lineTo(p[0], p[1] - h * 1.05); g.lineTo(p[0] + w, p[1] - h * 0.35); g.lineTo(p[0] + w, p[1] + h * 0.75); } else if (b.k === 'L') { g.moveTo(p[0] - w, p[1] - h * 0.75); g.lineTo(p[0] - w, p[1] + h * 0.35); g.lineTo(p[0], p[1] + h * 1.05); g.lineTo(p[0] + w, p[1] + h * 0.35); g.lineTo(p[0] + w, p[1] - h * 0.75); } else g.rect(p[0] - w, p[1] - h, w * 2, h * 2); g.closePath(); g.fillStyle = bg; g.fill(); g.strokeStyle = ink; g.lineWidth = fs * 0.09; g.stroke(); g.fillStyle = ink; if (b.k) { g.fillText(b.k, p[0], p[1] - z * 0.42); g.fillText(String(b.fl), p[0], p[1] + z * 0.5); } else g.fillText(String(b.fl), p[0], p[1] + z * 0.05); }
  if (low) for (const b of Z.fz) { const p = pt(SW.proj(b[0], b[1])); callout(g, p[0], p[1], fs * 0.92, [{ t: '0°C ' + (b[2] ? SW.fl3(b[2]) : 'SFC') }], Object.assign({ c: '#1769c9' }, box)); }
  if (fronts) for (const p of Z.press) { const q = pt(p.xy); g.textAlign = 'center'; g.textBaseline = 'middle'; const c = p.k === 'L' ? '#e0364b' : '#1d6fe0'; for (const [t, z, dy] of [[p.k, 1.9, 0], [String(p.hpa), 0.9, fs * 1.35]]) { g.font = `800 ${fs * z}px Inter, system-ui, sans-serif`; g.strokeStyle = halo; g.lineWidth = fs * 0.32; g.strokeText(t, q[0], q[1] + dy); g.fillStyle = c; g.fillText(t, q[0], q[1] + dy); } }
  for (const p of Z.spots) { const q = SW.onChart(p, C, o.style); if (!q) continue; const a = pt(p.xy), c = nw && p.k === 'va' ? '#d3202f' : ink, ll = p.p; g.beginPath(); g.arc(a[0], a[1], fs * 1.25, 0, TAU); g.fillStyle = o.sel === p.id ? '#ffd5e4' : bg; g.fill(); sym(g, p.k, a[0], a[1] - (p.k === 'va' ? fs * 0.25 : 0), fs * 0.95, c); if (p.k !== 'ss') callout(g, a[0] + (p.k === 'tc' ? -fs * 4 : fs * 3.6), a[1] + fs * (p.k === 'tc' ? 2.6 : 2.3), fs * 0.9, [{ t: p.n, b: 1 }, { t: SW.co(ll) }], Object.assign({ c }, box)); }
  // Kopf der Karte mit der Tabelle der nummerierten Gebiete
  const L = SW.lims(C, o.style), pre = String(Z.d - 1).padStart(2, '0'), R = [{ t: low ? 'LOW LEVEL SIGWX' : 'SIGWX  ' + SW.CHART[C].c, b: 1 }, { t: low ? 'SFC to FL100' : `FL${L.b} to ${L.t}` }, { t: `VALID 12 UTC ${Z.d} ${Z.mon}`, b: 1 }, { t: low ? 'HEIGHTS IN FLIGHT LEVELS' : 'DATA 12 UTC ' + pre + ' ' + Z.mon, s: 0.82, line: nums.length > 0 }];
  nums.sort((a, b) => a[0].no - b[0].no).forEach(([f, q]) => R.push({ t: `${f.no}   ${q.top}/${q.base}`, sy: null, k: f.k === 'mtw' && !nw ? 'mtw' : 'turb' + f.sev })); for (const r of R) if (r.k) { r.sy = [r.k]; r.t = '  ' + r.t; } if (!low) R.push({ t: 'CB IMPLIES TS, GR, TURB, ICE', s: 0.72 });
  const B = callout(g, 0, 0, fs * 0.95, R, Object.assign({ c: ink }, box)); drawInk.head = B;
}
/* ---------- Tropopause als Feld (für Höhenlinien und Fläche) ---------- */
const TFC = {}; function tropField(s, NX, NY) { const k = s + NX; if (TFC[k]) return TFC[k]; const A = new Float32Array(NX * NY); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) A[j * NX + i] = SW.trop(s, 12, -SW.XW + i / (NX - 1) * 2 * SW.XW, SW.NW - j / (NY - 1) * 2 * SW.NW); return TFC[k] = A; }
function contourSeg(A, NX, NY, lv) { const R = []; for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) { const v = [A[j * NX + i], A[j * NX + i + 1], A[(j + 1) * NX + i + 1], A[(j + 1) * NX + i]], c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], P = []; for (let e = 0; e < 4; e++) { const f = (e + 1) % 4; if ((v[e] > lv) !== (v[f] > lv)) { const u = (lv - v[e]) / (v[f] - v[e]); P.push([lerp(c[e][0], c[f][0], u), lerp(c[e][1], c[f][1], u)]); } } for (let q = 0; q + 1 < P.length; q += 2) R.push([P[q], P[q + 1]]); } return R; }

/* ---------- Die Platte ---------- */
const PLW = COARSE ? 1920 : 2560, PLH = Math.round(PLW * 0.8), inkTex = canvasTex(PLW, PLH), MAPG = group(scene);
const PU = { uCol: { value: TEX.col }, uH: { value: TEX.h }, uInk: { value: inkTex.t }, uPaper: { value: 1 }, uDark: { value: 0 }, uLift: { value: 0 }, uF0: { value: null }, uF1: { value: null }, uF2: { value: null }, uInkA: { value: 1 }, uSand: { value: 0 } };
inkTex.t.premultiplyAlpha = true; inkTex.t.generateMipmaps = true; inkTex.t.minFilter = T.LinearMipmapLinearFilter;
const plate = new T.Mesh(new T.PlaneGeometry(200, 160, COARSE ? 260 : 400, COARSE ? 208 : 320).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: PU,
  vertexShader: `uniform sampler2D uH; uniform float uLift; varying vec2 vUv; void main(){ vUv = uv; float r = texture2D(uH, uv).r; vec3 q = position; q.y = r * r * 4.8 * ${TK.toFixed(2)} * uLift; gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.0); }`,
  fragmentShader: `uniform sampler2D uCol, uH, uInk, uF0, uF1, uF2; uniform float uPaper, uDark, uLift, uInkA; varying vec2 vUv;
void main(){ vec3 c = texture2D(uCol, vUv).rgb; float w = texture2D(uH, vUv).g; c = pow(c, vec3(mix(0.74, 0.62, w))) * 1.05; c = mix(c, c * 0.82 + vec3(0.02, 0.07, 0.13), w);
  vec2 s = vUv + vec2(0.008, -0.010) * uLift; float a = texture2D(uF0, s).y + texture2D(uF1, s).y + texture2D(uF2, s).x * 0.5; c *= 1.0 - 0.38 * uLift * (1.0 - exp(-a * 1.3)); c *= mix(1.0, 0.55, uDark);
  vec3 pa = mix(mix(vec3(0.975, 0.965, 0.93), vec3(0.86, 0.915, 0.955), smoothstep(0.35, 0.65, w)), mix(vec3(0.15, 0.21, 0.32), vec3(0.075, 0.12, 0.205), smoothstep(0.35, 0.65, w)), uDark); c = mix(c, pa, uPaper);
  vec4 k = texture2D(uInk, vUv) * uInkA; c = c * (1.0 - k.a) + k.rgb; float e = min(min(vUv.x, 1.0 - vUv.x) * 1.25, min(vUv.y, 1.0 - vUv.y)); gl_FragColor = vec4(mix(mix(vec3(0.93), vec3(0.4, 0.5, 0.65), uDark), c, smoothstep(0.002, 0.004, e)), 1.0); }` }));
MAPG.add(plate); mesh(new T.BoxGeometry(200, 3, 160), new T.MeshBasicMaterial({ color: 0x24344a }), MAPG, [0, -1.56, 0]);
let inkKey = '';
const paperTheme = () => isDark();
function drawPlate() {
  const m = S.mode === 'sigmet' ? SW.MSG.find(q => q.id === S.sig) : null, ph = phone(), key = [S.scn, S.chart, S.style, m ? m.fir : '', S.mode === 'sigmet', S.sel, paperTheme(), ph, COAST.length].join(); if (key === inkKey) return; inkKey = key;
  drawInk(inkTex.g, PLW, PLH, { scn: S.scn, chart: S.chart, style: S.style, fs: PLW / (ph ? 66 : 82), sel: S.sel, msg: m, dark: paperTheme() }); inkTex.t.needsUpdate = true; dirty = true;
}
