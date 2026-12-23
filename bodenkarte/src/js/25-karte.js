// Die Bodenkarte: Isobaren, Fronten, Hoch und Tief und Stationsmeldungen, gezeichnet auf eine Leinwand und auf die Platte gelegt.
// uPaper = 1 ist die gedruckte Karte, 0 das Land mit den Bergen. uRel hebt das Blatt um den Luftdruck an (Druckrelief).
const TL = new T.TextureLoader(), texLoad = [];
function loadTex(u) { const t = TL.load(u, () => { dirty = true; texLoad.forEach(f => f(t)); }, undefined, () => console.warn('Bild fehlt', u)); t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.anisotropy = 8; return t; }
const TEX = { col: loadTex('../sigwx/karte.webp'), h: loadTex('../sigwx/karte-hoehe.webp') };
// Höhe und Meer an einem Ort aus der Höhenkarte (R = Wurzel aus h/4,8 km, G = Wasser)
let HG = null;
texLoad.push(t => {
  if (t !== TEX.h) return; const c = document.createElement('canvas'), im = t.image; c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  try { HG = { w: c.width, h: c.height, d: g.getImageData(0, 0, c.width, c.height).data }; SY.water = (x, n) => HG.d[hIdx(x, n) + 1] > 127; } catch (e) { console.warn('Höhen', e); } inkKey = ''; if (typeof refresh === 'function' && booted) refresh();
});
const hIdx = (x, n) => (Math.round(clamp((0.5 - n / (2 * SY.NW)) * HG.h, 0, HG.h - 1)) * HG.w + Math.round(clamp((x / (2 * SY.XW) + 0.5) * HG.w, 0, HG.w - 1))) * 4;
const hMap = (x, n) => { if (!HG) return 0; const r = HG.d[hIdx(x, n)] / 255; return r * r * 4.8; };
function decodeLand(s) {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', TB = new Uint8Array(128); for (let i = 0; i < 64; i++) TB[A.charCodeAt(i)] = i;
  let i = 0, x = 0, y = 0; const rings = []; const num = () => { let r = 0, sh = 0, b; do { b = TB[s.charCodeAt(i++) & 127]; r |= (b & 31) << sh; sh += 5; } while (b & 32 && i < s.length); return r; }, zz = () => { const v = num(); return v & 1 ? -((v + 1) >> 1) : v >> 1; };
  while (i < s.length) { const n = num(), r = []; for (let k = 0; k < n; k++) { x += zz(); y += zz(); r.push([x / 50, y / 50]); } if (r.length > 2) rings.push(r); } return rings;
}
let COAST = []; try { COAST = decodeLand(window.LAND).map(r => r.filter(q => q[1] > 5 && q[1] < 86 && Math.abs(q[0] + 3) < 110).map(q => SY.proj(q[0], q[1]))).filter(r => r.length > 2 && r.some(q => Math.abs(q[0]) < SY.XW && Math.abs(q[1]) < SY.NW)); } catch (e) { console.warn('land', e); }

/* ---------- Zeichnen: Hilfen ---------- */
const FT = (g, z, b) => { g.font = `${b || 700} ${z}px Inter, system-ui, sans-serif`; };
const inkC = d => (d === undefined ? isDark() : d) ? { ink: '#f2f6fc', halo: 'rgba(14,24,42,.92)', bg: 'rgba(16,28,50,.96)', mut: '#9fb0c9', pan: '#0f1b31', grid: '#22355a', iso: '#9db4d4', red: '#ff8a94', grn: '#5fe08e', amb: '#f5c04a', blu: '#8cc0ff' } : { ink: '#101a28', halo: 'rgba(255,255,255,.94)', bg: 'rgba(255,255,255,.96)', mut: '#5a6b80', pan: '#eef4fb', grid: '#d5dfeb', iso: '#41556f', red: '#d02036', grn: '#0b8043', amb: '#a16207', blu: '#1d6fe0' };
function trace(g, P, closed) { g.beginPath(); P.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); if (closed) g.closePath(); }
function resample(P, st) { const cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const L = cum[cum.length - 1], n = Math.max(3, Math.round(L / st)), R = []; let j = 0; for (let i = 0; i <= n; i++) { const d = L * i / n; while (j < cum.length - 2 && cum[j + 1] < d) j++; const u = (d - cum[j]) / ((cum[j + 1] - cum[j]) || 1); R.push([lerp(P[j][0], P[j + 1][0], u), lerp(P[j][1], P[j + 1][1], u)]); } return R; }
function txt(g, s, x, y, z, c, halo, al, b) { FT(g, z, b || 800); g.textAlign = al || 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (halo) { g.strokeStyle = halo; g.lineWidth = z * 0.32; g.strokeText(s, x, y); } g.fillStyle = c; g.fillText(s, x, y); }

/* ---------- Fronten ---------- */
const FCOL = { c: '#1d6fe0', w: '#e0364b', o: '#8b3fd6', tr: '#8a5a12', sq: '#c2410c' };
function drawFront(g, P, k, r) {
  const col = FCOL[k]; g.strokeStyle = g.fillStyle = col; g.lineCap = 'round'; g.lineWidth = r * (k === 'tr' ? 0.62 : 0.42);
  if (k === 'sq') { g.setLineDash([r * 3, r * 1.1, 0.01, r * 1.1, 0.01, r * 1.1]); g.lineWidth = r * 0.6; } trace(g, P); g.stroke(); g.setLineDash([]); if (k === 'tr' || k === 'sq') return;
  const R = resample(P, r * 3.6);                                          // Zeichen auf der Seite, in die die Front zieht: links vom Weg
  for (let i = 1; i < R.length - 1; i++) {
    const a = R[i - 1], b = R[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [d[1], -d[0]], p = R[i], at = (u, v) => [p[0] + d[0] * u * r + n[0] * v * r, p[1] + d[1] * u * r + n[1] * v * r];
    if (k === 'c' || (k === 'o' && i % 2)) trace(g, [at(-0.95, 0), at(0, 1.6), at(0.95, 0)], true); else { const w = Math.atan2(d[1], d[0]); g.beginPath(); g.arc(p[0], p[1], r * 0.95, w, w + Math.PI, true); g.closePath(); } g.fill();
  }
}

/* ---------- Stationsmeldung ---------- */
const GP = {}; const glyPath = k => GP[k] || (GP[k] = new Path2D(GLY[k][2]));
function gly(g, k, x, y, box, c, halo) { const G = GLY[k]; if (!G) return; const s = Math.min(box * 1.25 / G[0], box / G[1], box / 95); g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; if (halo) { g.strokeStyle = halo; g.lineWidth = 22; g.stroke(glyPath(k)); } g.fillStyle = c; g.fill(glyPath(k)); g.restore(); }
function okta(g, x, y, r, N, ink, bg) {
  g.save(); g.translate(x, y); g.lineCap = 'butt'; const W = r * 0.2, pie = (a, b) => { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, a, b); g.closePath(); g.fill(); }, H = -Math.PI / 2, ln = (a, b, c, d) => { g.beginPath(); g.moveTo(a * r, b * r); g.lineTo(c * r, d * r); g.stroke(); };
  g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = N >= 7 && N < 9 ? ink : bg; g.fill(); g.fillStyle = g.strokeStyle = ink; g.lineWidth = W;
  if (N === 1 || N === 3) ln(0, -1, 0, 1); if (N === 2 || N === 3) pie(H, 0); if (N === 4 || N === 5) pie(H, H + Math.PI); if (N === 5) ln(-1, 0, 0, 0); if (N === 6) pie(H, H + Math.PI * 1.5); if (N === 7) { g.strokeStyle = bg; g.lineWidth = r * 0.34; ln(0, -1, 0, 1); g.strokeStyle = ink; g.lineWidth = W; } if (N === 9) { ln(-0.7, -0.7, 0.7, 0.7); ln(-0.7, 0.7, 0.7, -0.7); }
  g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.restore();
}
// Windfahne: der Schaft zeigt dorthin, woher der Wind kommt; Federn auf der Nordhalbkugel im Uhrzeigersinn neben dem Schaft
function drawBarb(g, x, y, r, dd, ff, ink, len, lw) {
  if (ff < 0.5) { g.strokeStyle = ink; g.lineWidth = r * 0.16; g.beginPath(); g.arc(x, y, r * 1.5, 0, TAU); g.stroke(); return; }
  const a = dd * DEG, u = [Math.sin(a), -Math.cos(a)], n = [-u[1], u[0]], L = r * (len || 5.2), at = (s, t) => [x + u[0] * s + n[0] * t, y + u[1] * s + n[1] * t], b = SY.barb(ff), st = r * 0.78, h = r * 2.1;   // n = im Uhrzeigersinn
  g.strokeStyle = g.fillStyle = ink; g.lineWidth = lw || r * 0.2; g.lineCap = 'round'; trace(g, [at(r, 0), at(L, 0)]); g.stroke(); let s = L;
  for (let i = 0; i < b.f; i++) { trace(g, [at(s, 0), at(s - st * 0.1, h), at(s - st * 1.3, 0)], true); g.fill(); s -= st * 1.65; } for (let i = 0; i < b.l; i++) { trace(g, [at(s, 0), at(s + st * 0.55, h)]); g.stroke(); s -= st; }
  if (b.h) { if (!b.f && !b.l) s -= st; trace(g, [at(s, 0), at(s + st * 0.28, h / 2)]); g.stroke(); }
}
const PW = { 4: 'w45', 5: 'w50', 6: 'w60', 7: 'w70', 9: 'w17' };
// Plätze der Teile rund um den Kreis (Vielfache des Radius). lvl 0: Kern, 1: Karte, 2: vollständig
const PL = { T: [-2.7, -1.9], ww: [-2.9, 0], Td: [-2.7, 1.95], CL: [0, 2.35], h: [0, 3.95], CM: [0, -2.3], CH: [0, -4.3], p: [3.4, -1.9], a: [3.75, 0.05], W1: [2.7, 1.95], vis: [-5.4, 0] };
function drawPlot(g, x, y, r, o, q) {
  const { ink, halo } = q, K = inkC(ink === '#f2f6fc'), z = r * 1.75, c = q.col !== false, P = (k, f) => f(x + PL[k][0] * r, y + PL[k][1] * r), lv = q.lvl === undefined ? 1 : q.lvl, on = k => !q.only || q.only.includes(k), C = (k, d) => q.part === k ? '#d6246e' : c ? d : ink, G = v => (v < 0 ? '−' : '') + Math.abs(v);
  if (q.part && PL[q.part]) P(q.part, (a, b) => { g.fillStyle = 'rgba(255,196,60,.55)'; g.beginPath(); g.arc(a, b, r * 1.55, 0, TAU); g.fill(); });
  if (q.part === 'N') { g.fillStyle = 'rgba(255,196,60,.6)'; g.beginPath(); g.arc(x, y, r * 1.6, 0, TAU); g.fill(); }
  if (on('wind')) { const w = C('wind', ink); if (halo) drawBarb(g, x, y, r, o.dd + (q.nr || 0), o.ff, halo, q.len, r * 0.6); drawBarb(g, x, y, r, o.dd + (q.nr || 0), o.ff, w, q.len, q.part === 'wind' ? r * 0.34 : 0); }
  if (on('N')) { if (K.halo && ink === '#f2f6fc') { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r * 1.28, 0, TAU); g.fill(); } okta(g, x, y, r, o.N, C('N', '#101a28'), '#fff'); }   // Kreis immer schwarz auf weiss: voll heisst bedeckt
  if (on('T')) P('T', (a, b) => txt(g, G(o.T), a, b, z, C('T', K.red), halo)); if (on('Td')) P('Td', (a, b) => txt(g, G(o.Td), a, b, z, C('Td', K.grn), halo));
  if (on('ww') && o.ww && GLY['w' + o.ww]) P('ww', (a, b) => gly(g, 'w' + o.ww, a, b, r * 2.1, C('ww', o.ww === 45 || o.ww === 10 || o.ww === 41 || o.ww === 28 ? K.amb : o.ww >= 95 || o.ww === 29 ? K.red : o.ww >= 70 && o.ww < 80 || o.ww > 84 ? K.blu : K.grn), halo));
  if (lv < 1) return; if (on('p')) P('p', (a, b) => txt(g, SY.ppp(o.p), a, b, z, C('p', ink), halo));
  if (on('a')) P('a', (a, b) => { const s = G(o.pp).replace(/^(\d)/, '+$1'); txt(g, s, a - r * 0.55, b, z * 0.9, C('a', ink), halo); gly(g, 'a' + o.a, a + r * 1.25, b, r * 1.25, C('a', ink), halo); });
  const blk = C('CL', ink); if (on('CL') && o.CL) P('CL', (a, b) => gly(g, 'l' + o.CL, a, b, r * 1.7, blk, halo)); if (on('CM') && o.CM) P('CM', (a, b) => gly(g, 'm' + o.CM, a, b, r * 1.7, C('CM', ink), halo)); if (on('CH') && o.CH) P('CH', (a, b) => gly(g, 'h' + o.CH, a, b, r * 1.7, C('CH', K.red), halo));
  if (on('W1') && o.W1 > 3) P('W1', (a, b) => { if (o.W1 === 8) { g.strokeStyle = C('W1', ink); g.lineWidth = r * 0.2; g.lineJoin = 'round'; trace(g, [[a - r * 0.7, b - r * 0.55], [a + r * 0.7, b - r * 0.55], [a, b + r * 0.7]], true); g.stroke(); } else gly(g, PW[o.W1], a, b, r * 1.5, C('W1', ink), halo); });
  if (lv < 2) return; if (on('h') && o.CL) P('h', (a, b) => txt(g, String(o.h), a + r * 0.1, b, z * 0.9, C('h', ink), halo)); if (on('vis')) P('vis', (a, b) => txt(g, String(SY.VVc(o.vis)).padStart(2, '0'), a, b, z, C('vis', ink), halo));
}
// Welcher Teil liegt unter dem Finger? (Ort in Radien vom Mittelpunkt)
function partAt(u, v, o) { let b = '', d = 1.7; for (const k in PL) { if (k === 'h' && !o.CL || k === 'CL' && !o.CL || k === 'CM' && !o.CM || k === 'CH' && !o.CH || k === 'W1' && o.W1 < 4 || k === 'ww' && !o.ww) continue; const e = Math.hypot(u - PL[k][0], v - PL[k][1]); if (e < d) { d = e; b = k; } } const c = Math.hypot(u, v); if (c < 1.3) return 'N'; if (b) return b; if (o.ff > 0.5) { const a = o.dd * DEG, s = u * Math.sin(a) - v * Math.cos(a), t = Math.abs(u * Math.cos(a) + v * Math.sin(a)); if (s > 0.8 && s < 7.4 && t < 2.6) return 'wind'; } return ''; }

/* ---------- Die ganze Karte ---------- */
const PLW = COARSE ? 1920 : 2560, PLH = Math.round(PLW * 0.8), inkTex = canvasTex(PLW, PLH), MAPG = group(scene), KM2 = PLW / (2 * SY.XW), PXx = x => (x + SY.XW) * KM2, PXy = n => (SY.NW - n) * KM2, PXp = p => [PXx(p[0]), PXy(p[1])];
const CLAY = {}; function coastLayer(dk) {                                // Küsten und Netz ändern sich nicht: einmal zeichnen
  if (CLAY[dk]) return CLAY[dk]; const c = document.createElement('canvas'); c.width = PLW; c.height = PLH; const g = c.getContext('2d'), fs = PLW / 82; g.lineJoin = 'round';
  g.beginPath(); for (const r of COAST) { r.forEach((q, i) => i ? g.lineTo(PXx(q[0]), PXy(q[1])) : g.moveTo(PXx(q[0]), PXy(q[1]))); g.closePath(); } g.strokeStyle = dk ? 'rgba(150,180,220,.7)' : 'rgba(80,95,115,.7)'; g.lineWidth = fs / 14; g.stroke();
  g.strokeStyle = dk ? 'rgba(150,180,225,.24)' : 'rgba(40,60,90,.2)'; g.lineWidth = fs / 22; const pt = p => PXp(p);
  for (let la = 20; la <= 70; la += 10) { const l = []; for (let lo = -60; lo <= 55; lo += 2) l.push(pt(SY.proj(lo, la))); trace(g, l); g.stroke(); } for (let lo = -60; lo <= 50; lo += 10) { const l = []; for (let la = 15; la <= 72; la += 3) l.push(pt(SY.proj(lo, la))); trace(g, l); g.stroke(); } return CLAY[dk] = c;
}
const MAIN = ['Zurich', 'London', 'Shannon', 'Paris', 'Berlin', 'Rome', 'Madrid', 'Stockholm', 'Reykjavik', 'Ship A', 'Ship C', 'Ship F', 'Ship D', 'Warsaw', 'Belgrade', 'Athens', 'Bergen', 'Lisbon', 'Azores', 'Algiers', 'Brest', 'Vienna', 'Ship E', 'Kyiv', 'Bordeaux', 'Amsterdam', 'Milan'];
const ORD = SY.STN.slice().sort((a, b) => (MAIN.indexOf(a.n) + 1 || 99) - (MAIN.indexOf(b.n) + 1 || 99));
const stnNow = () => { const ph = phone(), gap = ph ? 640 : 400, R = []; for (const q of ORD) { const s = S.at === q.n; if (s || !R.some(k => Math.hypot(k.x - q.x, (k.y - q.y) * 1.15) < gap)) R.push(q); } return R; };
const plotR = () => PLW / (phone() ? 140 : 178);
function drawInk(o) {
  const g = inkTex.g, W = PLW, H = PLH, dk = o.dk, I = inkC(dk), ph = phone(), fs = PLW / (ph ? 60 : 82); g.clearRect(0, 0, W, H); g.setLineDash([]); g.drawImage(coastLayer(dk), 0, 0); const A = SY.grid(S.scn, o.t), Z = SY.SCN[S.scn], lab = [];
  g.lineJoin = g.lineCap = 'round';
  if (o.iso) {                                                            // Isobaren: 1000 hPa ist immer dabei, jede fünfte dicker
    const st = S.step; for (let v = 1000 - Math.ceil(56 / st) * st; v <= 1052; v += st) for (const c of SY.contours(A, v)) {
      const P = c.P.map(PXp), k = (v - 1000) % (st * 5) === 0; g.strokeStyle = I.iso; g.lineWidth = fs * (k ? 0.17 : 0.1); trace(g, P, c.closed); g.stroke();
      const R = resample(P, fs * 1.2), n = R.length; if (n < 9) continue; const sp = Math.round(ph ? 34 : 46), s0 = Math.round(n * (c.closed ? 0.15 : 0.1));   // Zahlen in die Linie, wo sie waagrecht genug läuft
      for (let i = s0, m = 0; i < n - 3 && m < 3; i++) { const p = R[i], q = R[Math.min(n - 1, i + 1)], a = Math.atan2(q[1] - p[1], q[0] - p[0]), e = Math.atan(Math.tan(a)); if (Math.abs(e) > 1.1 || p[0] < fs * 2 || p[0] > W - fs * 2 || p[1] < fs * 2 || p[1] > H - fs * 1.2 || lab.some(l => Math.hypot(l[0] - p[0], l[1] - p[1]) < fs * 3.6)) continue; lab.push([p[0], p[1], e, v]); m++; i += sp; }
    }
    for (const l of lab) { g.save(); g.translate(l[0], l[1]); g.rotate(l[2]); txt(g, String(l[3]), 0, 0, fs * 0.72, I.iso, dk ? 'rgba(17,28,48,1)' : 'rgba(246,246,242,1)', 'center', 700); g.restore(); }
  }
  if (o.rul) { const w = o.rul, k = SY.scale(S.px, S.pn), L = 4 / w.g * k, a = [S.px - w.up[0] * L / 2, S.pn - w.up[1] * L / 2], b = [S.px + w.up[0] * L / 2, S.pn + w.up[1] * L / 2], p = PXp(a), q = PXp(b), t = [w.up[1], w.up[0]]; g.strokeStyle = COL.mk; g.lineWidth = fs * 0.24; for (const [e, f] of [[p, q], [[p[0] - t[0] * fs, p[1] - t[1] * fs], [p[0] + t[0] * fs, p[1] + t[1] * fs]], [[q[0] - t[0] * fs, q[1] - t[1] * fs], [q[0] + t[0] * fs, q[1] + t[1] * fs]]]) { trace(g, [e, f]); g.stroke(); } const m = [(p[0] + q[0]) / 2 + t[0] * fs * 3.4, (p[1] + q[1]) / 2 + t[1] * fs * 1.6]; txt(g, Math.round(w.sp / 5) * 5 + ' km', m[0], m[1], fs, COL.mk, I.halo); }
  if (o.trk) for (const c of Z.C) if (c.k === 'L' && c.id === 'L') { const Q = SY.track(S.scn, c.id), P = Q.map(q => PXp(q.p)); g.strokeStyle = '#d6246e'; g.lineWidth = fs * 0.2; g.setLineDash([fs * 0.6, fs * 0.5]); trace(g, P); g.stroke(); g.setLineDash([]); Q.forEach((q, i) => { g.beginPath(); g.arc(P[i][0], P[i][1], fs * 0.32, 0, TAU); g.fillStyle = '#d6246e'; g.fill(); txt(g, String(q.t).padStart(2, '0'), P[i][0], P[i][1] + fs * 1.05, fs * 0.8, '#d6246e', I.halo); }); }
  if (o.fr) for (const f of Z.fr) if (SY.live(f, o.t)) drawFront(g, SY.line(f, o.t).map(PXp), f.k, fs * 0.5);
  if (o.stn) { const r = plotR(), CT = o.ctr ? Z.C.map(c => SY.centre(S.scn, c, o.t).p) : []; for (const q of stnNow()) { const p = PXp([q.x, q.y]); if (S.at !== q.n && CT.some(c => Math.hypot(c[0] - q.x, c[1] - q.y) < 190)) continue; if (p[0] < r * 5 || p[0] > W - r * 5 || p[1] < r * 5 || p[1] > H - r * 5) continue; drawPlot(g, p[0], p[1], r, SY.obs(S.scn, o.t, q.x, q.y, q.sea), { ink: I.ink, halo: I.halo, bg: dk ? '#101c32' : '#fff', nr: SY.north(q.x, q.y), lvl: ph ? 0 : 1 }); } }
  if (o.ctr) for (const c of Z.C) { const q = SY.centre(S.scn, c, o.t), p = PXp(q.p); if (p[0] < fs || p[0] > W - fs || p[1] < fs || p[1] > H - fs || Math.abs(c.d[0]) < 6) continue; const co = c.k === 'L' ? '#e0364b' : '#1d6fe0', up = o.stn ? fs * 0.2 : 0; txt(g, c.k, p[0], p[1] - up, fs * 2, co, I.halo); txt(g, String(Math.round(q.hpa)), p[0], p[1] - up + fs * 1.45, fs * 0.9, co, I.halo); }
  for (const m of o.marks || []) { const p = PXp(m.p); g.strokeStyle = m.c; g.fillStyle = m.c; g.lineWidth = fs * 0.22; if (m.l) { trace(g, [p, PXp(m.l)]); g.setLineDash([fs * 0.4, fs * 0.4]); g.stroke(); g.setLineDash([]); } g.beginPath(); g.arc(p[0], p[1], fs * 0.55, 0, TAU); g.lineWidth = fs * 0.3; g.stroke(); if (m.s) txt(g, m.s, p[0], p[1] + fs * 1.4, fs * 0.9, m.c, I.halo); }
  // Kopf der Karte
  const head = [[o.t <= SY.NOW ? 'SURFACE ANALYSIS' : 'SURFACE FORECAST', 800], [`VALID ${hm(o.t).replace(':', '')} UTC ${Z.d} ${Z.mon}`, 800], [`ISOBARS EVERY ${S.step} hPa`, 600]], z = fs * 0.86; let w = 0; for (const [t, b] of head) { FT(g, z, b); w = Math.max(w, g.measureText(t).width); } g.fillStyle = I.bg; g.fillRect(fs * 0.5, fs * 0.5, w + z * 1.2, z * 4.3); g.strokeStyle = I.ink; g.lineWidth = fs * 0.07; g.strokeRect(fs * 0.5, fs * 0.5, w + z * 1.2, z * 4.3); head.forEach(([t, b], i) => txt(g, t, fs * 0.5 + z * 0.6, fs * 0.5 + z * (0.95 + i * 1.22), z, I.ink, '', 'left', b));
}

/* ---------- Die Platte ---------- */
const PTX = new T.DataTexture(new Uint16Array(SY.G.nx * SY.G.ny), SY.G.nx, SY.G.ny, T.RedFormat, T.HalfFloatType); PTX.minFilter = PTX.magFilter = T.LinearFilter; PTX.unpackAlignment = 1;
const PU = { uCol: { value: TEX.col }, uH: { value: TEX.h }, uInk: { value: inkTex.t }, uP: { value: PTX }, uPaper: { value: 1 }, uDark: { value: 0 }, uLift: { value: 0 }, uRel: { value: 0 }, uF0: { value: null }, uF1: { value: null }, uF2: { value: null }, uInkA: { value: 1 }, uCut: { value: 200 } };
inkTex.t.premultiplyAlpha = true; inkTex.t.generateMipmaps = true; inkTex.t.minFilter = T.LinearMipmapLinearFilter;
const REL_GL = `uniform sampler2D uP; uniform float uRel; float relY(vec2 u){ vec2 n = vec2(${SY.G.nx}.0, ${SY.G.ny}.0); return max(0.0, texture2D(uP, vec2(u.x * (n.x - 1.0) + 0.5, (1.0 - u.y) * (n.y - 1.0) + 0.5) / n).r + 45.0) * ${RK.toFixed(3)} * uRel; }`;
const plate = new T.Mesh(new T.PlaneGeometry(200, 160, COARSE ? 260 : 400, COARSE ? 208 : 320).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: PU, side: T.DoubleSide,
  vertexShader: `uniform sampler2D uH; uniform float uLift; varying vec2 vUv; varying float vY; ${REL_GL} void main(){ vUv = uv; float r = texture2D(uH, uv).r; vec3 q = position; vY = relY(uv); q.y = r * r * 4.8 * ${TK.toFixed(2)} * uLift * (1.0 - uRel) + vY; gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.0); }`,
  fragmentShader: `uniform sampler2D uCol, uH, uInk, uF0, uF1, uF2; uniform float uPaper, uDark, uLift, uInkA; varying vec2 vUv; varying float vY; ${REL_GL}
void main(){ vec3 c = texture2D(uCol, vUv).rgb; float w = texture2D(uH, vUv).g; c = pow(c, vec3(mix(0.74, 0.62, w))) * 1.05; c = mix(c, c * 0.82 + vec3(0.02, 0.07, 0.13), w);
  vec2 s = vUv + vec2(0.008, -0.010) * uLift; float a = texture2D(uF0, s).y + texture2D(uF1, s).y + texture2D(uF2, s).x * 0.5; c *= 1.0 - 0.38 * uLift * (1.0 - uRel) * (1.0 - exp(-a * 1.3)); c *= mix(1.0, 0.55, uDark);
  vec3 pa = mix(mix(vec3(0.975, 0.965, 0.93), vec3(0.86, 0.915, 0.955), smoothstep(0.35, 0.65, w)), mix(vec3(0.15, 0.21, 0.32), vec3(0.075, 0.12, 0.205), smoothstep(0.35, 0.65, w)), uDark); c = mix(c, pa, uPaper);
  // Relief: tief = rot, hoch = blau, dazu Licht von Westen
  if (uRel > 0.01) { float h = vY / ${RK.toFixed(3)} / max(uRel, 0.01) - 45.0; vec2 e = vec2(0.006, 0.0); float sl = (relY(vUv + e) - relY(vUv - e)) / 2.4 / max(uRel, 0.01); vec3 k = mix(vec3(0.93, 0.62, 0.60), vec3(0.97, 0.95, 0.90), smoothstep(-32.0, 10.0, h)); k = mix(k, vec3(0.60, 0.76, 0.96), smoothstep(12.0, 38.0, h)); k = mix(k, k * 0.42, uDark); c = mix(c, mix(c, k, 0.72) * clamp(1.0 + 0.55 * sl, 0.45, 1.3), uRel); }
  vec4 k = texture2D(uInk, vUv) * uInkA; c = c * (1.0 - k.a) + k.rgb; float e = min(min(vUv.x, 1.0 - vUv.x) * 1.25, min(vUv.y, 1.0 - vUv.y)); gl_FragColor = vec4(mix(mix(vec3(0.93), vec3(0.4, 0.5, 0.65), uDark), c, smoothstep(0.002, 0.004, e)), 1.0); }` }));
MAPG.add(plate); const plinth = mesh(new T.BoxGeometry(200, 3, 160), new T.MeshBasicMaterial({ color: 0x24344a }), MAPG, [0, -1.56, 0]);
// Rand des Reliefs bis auf den Sockel
{ const pos = [], uv = [], b = [], I = [], E = [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]]; for (const [x0, z0, x1, z1] of E) { const N = 90, o = pos.length / 3; for (let i = 0; i <= N; i++) for (const k of [0, 1]) { const x = lerp(x0, x1, i / N), z = lerp(z0, z1, i / N); pos.push(x * 100, 0, z * 80); uv.push(x / 2 + 0.5, 0.5 - z / 2); b.push(k); if (i < N && !k) { const e = o + i * 2; I.push(e, e + 2, e + 1, e + 1, e + 2, e + 3); } } }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); G.setAttribute('aB', new T.Float32BufferAttribute(b, 1)); G.setIndex(I);
  const m = new T.Mesh(G, new T.ShaderMaterial({ uniforms: PU, side: T.DoubleSide, vertexShader: `attribute float aB; varying float vB; ${REL_GL} void main(){ vB = aB; vec3 q = position; q.y = relY(uv) * aB; gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.0); }`, fragmentShader: 'uniform float uDark; varying float vB; void main(){ gl_FragColor = vec4(mix(vec3(0.55, 0.62, 0.72), vec3(0.16, 0.22, 0.34), uDark) * (0.75 + 0.3 * vB), 1.0); }' })); m.frustumCulled = false; MAPG.add(m); }
let inkKey = '', pKey = '';
function pressTex() { const k = S.scn + S.t.toFixed(2); if (k === pKey) return; pKey = k; const A = SY.grid(S.scn, +S.t.toFixed(2)), D = PTX.image.data; for (let i = 0; i < A.length; i++) D[i] = T.DataUtils.toHalfFloat(A[i] - 1000); PTX.needsUpdate = true; }
const relAt = (x, n) => S.rel > 0.001 ? Math.max(0, SY.pres(S.scn, S.t, x, n) - 955) * RK * S.rel : hMap(x, n) * TK * S.lift;
const tq = () => S.play ? Math.round(S.t * 5) / 5 : +S.t.toFixed(2);        // beim Abspielen fünfmal je Stunde neu zeichnen
function drawPlate() {
  const t = tq(), hide = S.mode === 'task' ? taskHide() : null, on = k => hide ? !hide.includes(k) && (S[k] || k === 'stn') : S[k], mk = S.mode === 'task' ? taskMarks() : null, rul = S.rul && S.mk && S.mode === 'chart' ? SY.wind(S.scn, t, S.px, S.pn) : null;
  const air = S.lift > 0.4;                                                  // über dem Land sind die Linien hell
  const key = [S.scn, t, on('iso'), S.step, on('fr'), on('ctr') && S.view === 'chart', on('stn'), S.trk, S.at, rul && [S.px, S.pn], JSON.stringify(mk), isDark(), air, phone(), COAST.length, !!HG].join(); if (key === inkKey) return; inkKey = key;
  drawInk({ dk: isDark() || air, t, iso: on('iso'), fr: on('fr'), ctr: on('ctr') && S.view === 'chart', stn: on('stn'), trk: S.trk && !hide, rul, marks: mk }); inkTex.t.needsUpdate = true; dirty = true;
}
