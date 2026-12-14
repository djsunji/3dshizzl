// Anzeige: Zustand zur Zeit S.t, Beschriftungen im Bild, Ansage-Band, Karte oben rechts und im Menü (Draufsicht wie eine
// Anflugkarte, mit Relief), Höhenprofile, Ereignislisten und Info.

/* ---------- Zustand zur Zeit S.t (zwischen den Rechenschritten weich) ---------- */
function sampleAt(arr, t) {
  if (!arr || !arr.length) return null;
  const f = clamp(t / DT, 0, arr.length - 1), i = Math.min(arr.length - 2, Math.floor(f)), u = f - i, a = arr[i], b = arr[i + 1] || a;
  const o = {}; for (const k in a) o[k] = typeof a[k] === 'number' && k !== 'hd' ? a[k] + (b[k] - a[k]) * u : a[k];
  o.hd = a.hd + wrap(b.hd - a.hd) * u;
  return o;
}
let cur = { own: null };
function updCur() { cur.own = sampleAt(RUN.own, S.t); }

/* ---------- Beschriftungen ---------- */
const labels = $('#labels'), LB = [];
function mkLabel(html, cls, get, o) { const d = document.createElement('div'); d.className = 'lbl' + (cls ? ' ' + cls : ''); d.innerHTML = html; labels.appendChild(d); const l = Object.assign({ d, get, pr: 5, show: () => S.labels }, o); LB.push(l); return l; }
const v3 = new T.Vector3();
const above = (o, k) => o.position.clone().add(new T.Vector3(0, (k || 0.006) * o.scale.x, 0));
const ownL = mkLabel('', 'ac own', () => above(ownM), { pr: 0, show: () => S.labels });
let sceneL = [];
function rebuildLabels() {
  for (const l of sceneL) { l.d.remove(); LB.splice(LB.indexOf(l), 1); }
  sceneL = SLB.map(o => { const l = mkLabel(o.html, o.cls + (o.below ? ' below' : ''), () => o.p, { pr: o.pr, show: () => S.labels && (o.cls !== 'area' || S.areas) && (!/sec/.test(o.cls) || S.sectors) }); l.d.style.setProperty('--c', o.c); return l; });
  for (const s of MSA.secs) {
    const b = (s.a + s.b) / 2, l = mkLabel(`MSA ${altTxt(s.A)}<small>${String(Math.round(s.a / DEG)).padStart(3, '0')}°–${String(Math.round(s.b / DEG)).padStart(3, '0')}° · 25 NM</small>`, 'area', () => new T.Vector3(Math.sin(b) * MSA.R * 0.62, Y(s.A), -Math.cos(b) * MSA.R * 0.62), { pr: 6, show: () => S.labels && S.msa });
    l.d.style.setProperty('--c', AC.msa); sceneL.push(l);
  }
}
function updLabelText() {
  const o = cur.own; if (!o) return;
  let sub;
  if (RUN.sc === 'hold') {
    const ph = o.ph, tm = o.tm >= 0 ? ' · ' + mmss(o.tm) : '';
    const nm = { arr: 'to RDY', turnOut: 'turning outbound', out: 'outbound' + tm, inTurn: 'turning inbound', inb: 'inbound ' + d3(HOLD.inb), pTurn: 'parallel entry', pOut: 'parallel entry' + tm, pBack: 'turning back', oTurn: 'offset entry', oOut: 'offset entry' + tm, done: 'inbound' }[ph] || '';
    sub = `${altTxt(o.h)} · ${nm}`;
  } else if (RUN.sc === 'dep') sub = `${altTxt(o.h)} · ${fmt(ftOf(o.h - R28.e1))} ft above the runway end`;
  else if (RUN.sc === 'star') sub = `${altTxt(o.h)} · ${Math.round(o.ias)} kt`;
  else sub = `${altTxt(o.h)} · ${Math.round(o.ias)} kt${o.g > 0.5 ? ' · gear down' : ''}`;
  const t = `Our E195-E2<small>${sub}</small>`;
  if (ownL.d.innerHTML !== t) ownL.d.innerHTML = t;
}
// Schilder nicht unter die Anzeigen im Bild: ein Stück daneben schieben, sonst ausblenden
const PANELS = ['#hud', '#timebar', '#camSeg', '#call'].map(s => $(s)).filter(Boolean);
const hits = (r, b) => r.left < b.right + 4 && r.right > b.left - 4 && r.top < b.bottom + 3 && r.bottom > b.top - 3;
function besidePanels(o, r, sr, obs) {
  for (let i = 0; i < 2; i++) {
    const b = obs.find(b => hits(r, b));
    if (!b) return r;
    const w = r.right - r.left, h = r.bottom - r.top;
    let best = null;
    for (const [sx, sy] of [[b.left - 5 - r.right, 0], [b.right + 5 - r.left, 0], [0, b.top - 4 - r.bottom], [0, b.bottom + 4 - r.top]]) {
      if (Math.abs(sx) > w * 0.6 || Math.abs(sy) > h * 1.2) continue;
      if (r.left + sx < sr.left + 4 || r.right + sx > sr.right - 4 || r.top + sy < sr.top + 2 || r.bottom + sy > sr.bottom - 2) continue;
      if (!best || Math.abs(sx) + Math.abs(sy) < Math.abs(best[0]) + Math.abs(best[1])) best = [sx, sy];
    }
    if (!best) return null;
    o.d.style.left = (parseFloat(o.d.style.left) + best[0]).toFixed(1) + 'px';
    o.d.style.top = (parseFloat(o.d.style.top) + best[1]).toFixed(1) + 'px';
    r = { left: r.left + best[0], right: r.right + best[0], top: r.top + best[1], bottom: r.bottom + best[1] };
  }
  return obs.some(b => hits(r, b)) ? null : r;
}
function updLabels() {
  const w = stage.clientWidth, h = stage.clientHeight;
  for (const o of LB) {
    if (!o.show()) { o.d.style.visibility = 'hidden'; continue; }
    v3.copy(o.get()).project(camera);
    if (v3.z > 1 || Math.abs(v3.x) > 1.02 || Math.abs(v3.y) > 1.02) { o.d.style.visibility = 'hidden'; continue; }
    o.d.style.visibility = 'visible'; o.d.style.left = ((v3.x + 1) / 2 * w).toFixed(1) + 'px'; o.d.style.top = ((1 - v3.y) / 2 * h).toFixed(1) + 'px';
  }
  const shown = LB.filter(o => o.d.style.visibility === 'visible').sort((a, b) => a.pr - b.pr), kept = [], sr = stage.getBoundingClientRect();
  const obs = PANELS.map(e => e.getBoundingClientRect()).filter(b => b.width > 0 && b.height > 0);
  for (const o of shown) {
    let r = o.d.getBoundingClientRect();
    const dx = r.left < sr.left + 4 ? sr.left + 4 - r.left : r.right > sr.right - 4 ? sr.right - 4 - r.right : 0;
    if (dx && r.width < sr.width - 8) { o.d.style.left = (parseFloat(o.d.style.left) + dx).toFixed(1) + 'px'; r = { left: r.left + dx, right: r.right + dx, top: r.top, bottom: r.bottom }; }
    r = besidePanels(o, r, sr, obs);
    if (!r || kept.some(k => r.left < k.right + 3 && r.right > k.left - 3 && r.top < k.bottom + 2 && r.bottom > k.top - 2)) o.d.style.visibility = 'hidden'; else kept.push(r);
  }
}

/* ---------- Ansage-Band: was die Besatzung gerade tut ---------- */
const callEl = $('#call');
let callShown = '';
function lastCall(t) {
  let e = null;
  for (const q of RUN.ev) { if (q.t > t + 1e-6) break; e = q; }
  if (!e) return null;
  return t - e.t <= Math.max(6, 3.5 * S.speed) ? e : null;
}
function updCall() {
  const e = lastCall(S.t), key = e ? e.t + e.k : '';
  if (key === callShown) return; callShown = key;
  if (!e) { callEl.className = ''; return; }
  callEl.innerHTML = `<small>${mmss(e.t)}</small><span><b>${e.txt}</b>${e.s ? '<em>' + e.s + '</em>' : ''}</span>`;
  callEl.className = 'on ' + e.c;
}

/* ---------- Karte (Draufsicht, Norden oben) ---------- */
// Relief aus dem Geländeraster, einmal gerechnet; hell oder dunkel
const RELIEF = {};
function reliefImg(dark) {
  const k = dark ? 'd' : 'l'; if (RELIEF[k]) return RELIEF[k];
  const c = document.createElement('canvas'); c.width = NX; c.height = NY;
  const g = c.getContext('2d'), im = g.createImageData(NX, NY), D = im.data;
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const k2 = j * NX + i, h = HM[k2], hx = HM[k2 + (i < NX - 1 ? 1 : 0)] - HM[k2 - (i > 0 ? 1 : 0)], hy = HM[k2 + (j < NY - 1 ? NX : 0)] - HM[k2 - (j > 0 ? NX : 0)];
    const sh = clamp(0.78 + (-hx * 0.6 + -hy * 0.75) / 260, 0.45, 1.15), u = clamp((h - 300) / 1700, 0, 1);
    let r, gg, b;
    if (dark) { r = 34 + 40 * u; gg = 44 + 34 * u; b = 52 + 22 * u; }
    else { r = 236 - 18 * u; gg = 238 - 40 * u; b = 226 - 70 * u; }
    D[k2 * 4] = clamp(r * sh, 0, 255); D[k2 * 4 + 1] = clamp(gg * sh, 0, 255); D[k2 * 4 + 2] = clamp(b * sh, 0, 255); D[k2 * 4 + 3] = 255;
  }
  g.putImageData(im, 0, 0); RELIEF[k] = c; return c;
}
// Ausschnitt der Karte je Lage (km): [x0, x1, n0, n1]
function planBox() {
  if (RUN.sc === 'hold') { const F = HOLD.fix; let r = 0; for (let i = 0; i < RUN.own.length; i += 8) r = Math.max(r, Math.hypot(RUN.own[i].x - F.x, RUN.own[i].n - F.n)); r = Math.max(10, r + 1.5); return [F.x - r, F.x + r, F.n - r, F.n + r]; }
  let x0 = 1e9, x1 = -1e9, n0 = 1e9, n1 = -1e9;
  for (let i = 0; i < RUN.own.length; i += 8) { const p = RUN.own[i]; x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); n0 = Math.min(n0, p.n); n1 = Math.max(n1, p.n); }
  const m = RUN.sc === 'star' ? 10 : 5; return [x0 - m, x1 + m, n0 - m, n1 + m];
}
// Bild im Menü: so viele Pixel wie auf dem Bildschirm, Schrift in Bildschirmpunkten (Massstab u)
function fitCv(c, ratio) {
  const d = Math.min(2, devicePixelRatio || 1), w = c.clientWidth;
  if (!w) return c.width / 640;
  const W = Math.round(w * d), H = Math.round(w * ratio * d);
  if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  return d * clamp(w / 420, 0.85, 1.3);
}
function planFrame(c, small) {
  const uu = small ? c.width / 600 : fitCv(c, 1), g = c.getContext('2d'), W = c.width, H = c.height, u = uu, [a, b, p, q] = RUN.box;
  const k = Math.min(W / (b - a), H / (q - p));
  // Mitte so schieben, dass die Karte nicht über das Geländeraster hinausragt (dort gäbe es kein Relief)
  const fit = (c, h, lo, hi) => hi - lo < 2 * h ? (lo + hi) / 2 : clamp(c, lo + h, hi - h);
  const cx = fit((a + b) / 2, W / 2 / k, X0, X1), cn = fit((p + q) / 2, H / 2 / k, N0, N1);
  const X = x => W / 2 + (x - cx) * k, Yp = n => H / 2 - (n - cn) * k;
  return { g, W, H, u, k, X, Yp, cx, cn };
}
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#5a6b80';
function drawPlan(c, small) {
  const { g, W, H, u, k, X, Yp, cx, cn } = planFrame(c, small), dark = isDark(), ink = dark ? '#e8eef7' : '#0e1b2c', mut = dark ? '#9fb0c6' : '#5a6b80';
  g.clearRect(0, 0, W, H);
  // Relief
  const img = reliefImg(dark), ix = x => (x - X0) / ST, jy = n => (N1 - n) / ST;
  const xa = (0 - W / 2) / k + cx, xb = (W - W / 2) / k + cx;
  const nb = (H / 2 - 0) / k + cn, na = (H / 2 - H) / k + cn;
  g.fillStyle = dark ? '#1b2330' : '#eef0ea'; g.fillRect(0, 0, W, H);
  g.imageSmoothingEnabled = true;
  g.drawImage(img, ix(xa), jy(nb), ix(xb) - ix(xa), jy(na) - jy(nb), 0, 0, W, H);
  const lw = small ? 1.6 : 1.2, txt = (s, x, y, col, al, bl, sz, wt) => { g.fillStyle = col; g.font = `${wt || 600} ${(sz || 11) * u * (small ? 1.6 : 1)}px Inter, system-ui, sans-serif`; g.textAlign = al || 'left'; g.textBaseline = bl || 'middle'; g.lineJoin = 'round'; g.strokeStyle = dark ? 'rgba(20,28,40,.85)' : 'rgba(255,255,255,.9)'; g.lineWidth = 3 * u; g.strokeText(s, x, y); g.fillText(s, x, y); };
  const poly = (P, col, w, dash, close) => { if (P.length < 2) return; g.strokeStyle = col; g.lineWidth = w * u * lw; g.setLineDash(dash ? dash.map(v => v * u) : []); g.beginPath(); P.forEach((p, i) => i ? g.lineTo(X(p[0]), Yp(p[1])) : g.moveTo(X(p[0]), Yp(p[1]))); if (close) g.closePath(); g.stroke(); g.setLineDash([]); };
  const fill = (P, col) => { g.fillStyle = col; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(X(p[0]), Yp(p[1])) : g.moveTo(X(p[0]), Yp(p[1]))); g.closePath(); g.fill(); };
  // Pisten
  g.strokeStyle = ink; g.lineCap = 'butt';
  for (const r of RWYS) { g.lineWidth = Math.max(2.2 * u, 0.06 * k); g.beginPath(); g.moveTo(X(r[0]), Yp(r[1])); g.lineTo(X(r[2]), Yp(r[3])); g.stroke(); }
  const off = (P, w) => { const L = [], R = []; alongLine(P, (x, n, ux, un, uu) => { const hw = w(uu); L.push([x - un * hw, n + ux * hw]); R.push([x + un * hw, n - ux * hw]); }, 0.5); return L.concat(R.reverse()); };
  const sym = (x, n, kind, col) => {
    const px = X(x), py = Yp(n), z = 5 * u * (small ? 1.5 : 1); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 1.6 * u * lw;
    g.beginPath();
    if (kind === 'vor') { for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; i ? g.lineTo(px + Math.cos(a) * z, py + Math.sin(a) * z) : g.moveTo(px + Math.cos(a) * z, py + Math.sin(a) * z); } g.closePath(); g.stroke(); g.beginPath(); g.arc(px, py, 1.5 * u, 0, 7); g.fill(); }
    else if (kind === 'faf') { g.moveTo(px, py - z); g.lineTo(px + z, py); g.lineTo(px, py + z); g.lineTo(px - z, py); g.closePath(); g.fill(); }
    else { g.moveTo(px, py - z); g.lineTo(px + z * 0.9, py + z * 0.6); g.lineTo(px - z * 0.9, py + z * 0.6); g.closePath(); g.stroke(); }
  };
  if (RUN.sc === 'hold') {
    const F = HOLD.fix, r = S.turn === 'R' ? 1 : -1, c = HOLD.inb, A = RUN.area, Rw = 8;
    if (S.areas) { poly(capsule(A.a, A.b, A.r2, 18), AC.hold, 1, [5, 4], true); fill(capsule(A.a, A.b, A.r1, 18), AC.hold + '30'); poly(capsule(A.a, A.b, A.r1, 18), AC.hold, 1.2, null, true); }
    if (S.sectors) {
      const rng = { offset: [-70, 0], parallel: [0, 110], direct: [110, 290] };
      for (const kk in rng) { const P = [[F.x, F.n]]; for (let i = 0; i <= 30; i++) { const b = c + r * lerp(rng[kk][0], rng[kk][1], i / 30) * DEG; P.push([F.x + Math.sin(b) * Rw, F.n + Math.cos(b) * Rw]); } fill(P, SECC[kk] + (kk === RUN.H.entry ? '55' : '22')); }
      for (const b of [c - r * 70 * DEG, c + r * 110 * DEG, c]) poly([[F.x, F.n], [F.x + Math.sin(b) * (Rw + 1), F.n + Math.cos(b) * (Rw + 1)]], ink, 1, [3, 3]);
      if (!small) { const nm = { parallel: '1 Parallel', offset: '2 Offset', direct: '3 Direct' }; for (const kk in rng) { const b = c + r * (rng[kk][0] + rng[kk][1]) / 2 * DEG; txt(nm[kk], X(F.x + Math.sin(b) * Rw * 0.8), Yp(F.n + Math.cos(b) * Rw * 0.8), SECC[kk], 'center', 'middle', 12, 800); } }
    }
    sym(F.x, F.n, 'vor', ink);
    if (!small) txt('RDY', X(F.x) + 9 * u, Yp(F.n) - 10 * u, ink, 'left', 'middle', 12, 800);
    // Wind
    if (S.wkt > 0) { const b = S.wdir * DEG, x0 = W - 34 * u * (small ? 1.4 : 1), y0 = 34 * u * (small ? 1.4 : 1), L = 18 * u * (small ? 1.4 : 1); g.strokeStyle = '#2563eb'; g.fillStyle = '#2563eb'; g.lineWidth = 2.4 * u; g.beginPath(); g.moveTo(x0 + Math.sin(b) * L, y0 - Math.cos(b) * L); g.lineTo(x0 - Math.sin(b) * L, y0 + Math.cos(b) * L); g.stroke(); const hx = x0 - Math.sin(b) * L, hy = y0 + Math.cos(b) * L; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + Math.sin(b + 0.5) * 7 * u, hy - Math.cos(b + 0.5) * 7 * u); g.lineTo(hx + Math.sin(b - 0.5) * 7 * u, hy - Math.cos(b - 0.5) * 7 * u); g.closePath(); g.fill(); if (!small) txt(S.wkt + ' kt', x0, y0 + L + 9 * u, '#2563eb', 'center', 'top', 11, 700); }
  } else if (RUN.sc === 'dep') {
    const C = []; for (let i = 0; i < RUN.own.length; i += 4) { const p = RUN.own[i]; if (p.s >= R28.L) C.push([p.x, p.n]); }
    if (S.areas && C.length > 2) { const L = lineLen(C); fill(off(C, uu => Math.min(DEP.half0 + uu * L * Math.tan(DEP.splay), 3.7)), AC.dep + '26'); poly(off(C, uu => Math.min(DEP.half0 + uu * L * Math.tan(DEP.splay), 3.7)), AC.dep, 1, null, true); }
    for (const p of RUN.q.pen) if (p.d > 0.3) { g.fillStyle = C_BAD + '90'; g.fillRect(X(p.x) - 1.5 * u, Yp(p.n) - 1.5 * u, 3 * u, 3 * u); }
    if (RUN.kind === 'sid') { sym(FIX.TOLVA.x, FIX.TOLVA.n, 'wpt', ink); if (!small) txt('TOLVA', X(FIX.TOLVA.x) + 9 * u, Yp(FIX.TOLVA.n), ink, 'left', 'middle', 12, 800); }
  } else if (RUN.sc === 'star') {
    if (S.areas) for (const sg of RUN.segs) { fill(off(sg.P, () => 5 * NM), AC.arr + '1c'); poly(off(sg.P, () => 5 * NM), AC.arr, 1, [5, 4], true); poly(off(sg.P, () => 2.5 * NM), AC.arr, 1, null, true); }
    poly([[FIX.LUNOR.x, FIX.LUNOR.n], [FIX.KOPIT.x, FIX.KOPIT.n], [FIX.RDY.x, FIX.RDY.n]], C_PROC, 1.6);
    for (const id of ['LUNOR', 'KOPIT', 'RDY']) { const f = FIX[id]; sym(f.x, f.n, id === 'RDY' ? 'vor' : 'wpt', ink); if (!small) txt(id, X(f.x), Yp(f.n) - 12 * u, ink, 'center', 'bottom', 12, 800); }
  } else if (RUN.sc === 'app') {
    const wF = APP.fin.wF;
    if (S.areas) {
      const Pi = [[FIX.RDY.x, FIX.RDY.n], [FIX.ROSEL.x, FIX.ROSEL.n]], Pm = [[FIX.ROSEL.x, FIX.ROSEL.n], [FIX.FAP.x, FIX.FAP.n]], Pf = [at14(D_FAP), at14(0)];
      fill(off(Pi, () => 5 * NM), AC.ini + '1c'); poly(off(Pi, () => 5 * NM), AC.ini, 1, [5, 4], true);
      fill(off(Pm, uu => lerp(5 * NM, APP.fin.FW0, uu)), AC.int + '24'); poly(off(Pm, uu => lerp(5 * NM, APP.fin.FW0, uu)), AC.int, 1, [5, 4], true);
      fill(off(Pf, uu => wF(lerp(D_FAP, 0, uu))), AC.fin + '30'); poly(off(Pf, uu => wF(lerp(D_FAP, 0, uu))), AC.fin, 1, null, true);
    }
    poly([[FIX.RDY.x, FIX.RDY.n], [FIX.ROSEL.x, FIX.ROSEL.n], at14(-0.3)], C_PROC, 1.6);
    for (const id of ['RDY', 'ROSEL', 'FAP']) { const f = FIX[id]; sym(f.x, f.n, id === 'RDY' ? 'vor' : id === 'FAP' ? 'faf' : 'wpt', ink); if (!small) txt(id === 'FAP' ? (RUN.ils ? 'FAP' : 'FAF') : id, X(f.x) + 9 * u, Yp(f.n) - 9 * u, ink, 'left', 'middle', 12, 800); }
    if (!RUN.ils) { const [x, n] = at14(D_SDF); sym(x, n, 'faf', AC.fin); if (!small) txt('SDF', X(x) + 9 * u, Yp(n) - 9 * u, AC.fin, 'left', 'middle', 11, 800); }
  }
  // Weg: ganz (gestrichelt), schon geflogen, Flugzeug
  const own = RUN.own, kNow = Math.min(own.length - 1, Math.round(S.t / DT));
  g.strokeStyle = C_OWN + '70'; g.lineWidth = 1.2 * u * lw; g.setLineDash([4 * u, 4 * u]); g.beginPath(); for (let i = 0; i < own.length; i += 4) i ? g.lineTo(X(own[i].x), Yp(own[i].n)) : g.moveTo(X(own[i].x), Yp(own[i].n)); g.stroke(); g.setLineDash([]);
  g.strokeStyle = C_OWN; g.lineWidth = 2.2 * u * lw; g.beginPath(); for (let i = 0; i <= kNow; i += 2) i ? g.lineTo(X(own[i].x), Yp(own[i].n)) : g.moveTo(X(own[i].x), Yp(own[i].n)); if (cur.own) g.lineTo(X(cur.own.x), Yp(cur.own.n)); g.stroke();
  if (cur.own) {
    const o = cur.own, px = X(o.x), py = Yp(o.n), z = 7 * u * (small ? 1.5 : 1.1);
    g.save(); g.translate(px, py); g.rotate(o.hd); g.fillStyle = C_OWN; g.strokeStyle = '#fff'; g.lineWidth = 1.4 * u;
    g.beginPath(); g.moveTo(0, -z); g.lineTo(z * 0.75, z * 0.8); g.lineTo(0, z * 0.4); g.lineTo(-z * 0.75, z * 0.8); g.closePath(); g.fill(); g.stroke(); g.restore();
  }
  // Massstab und Norden
  if (!small) {
    const nm = k * NM, L = nm * (RUN.sc === 'hold' ? 2 : 5), x0 = 14 * u, y0 = H - 16 * u;
    g.strokeStyle = ink; g.lineWidth = 2 * u; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + L, y0); g.moveTo(x0, y0 - 4 * u); g.lineTo(x0, y0 + 4 * u); g.moveTo(x0 + L, y0 - 4 * u); g.lineTo(x0 + L, y0 + 4 * u); g.stroke();
    txt((RUN.sc === 'hold' ? 2 : 5) + ' NM', x0 + L / 2, y0 - 6 * u, ink, 'center', 'bottom', 11, 700);
    txt('N ↑', W - 12 * u, H - 14 * u, mut, 'right', 'middle', 11, 700);
  }
}

/* ---------- Anzeige oben rechts ---------- */
const hudCv = $('#hudCv');
function hudSize() {
  const ph = matchMedia('(max-width:820px)').matches, w = ph ? 140 : 224, h = w, d = Math.min(2, devicePixelRatio || 1);
  if (hudCv.width !== w * d || hudCv.height !== h * d) { hudCv.width = w * d; hudCv.height = h * d; }
}
function drawHud() { hudSize(); drawPlan(hudCv, true); }
function hudCaption() {
  const o = cur.own; if (!o) return '';
  if (RUN.sc === 'hold') {
    const e = ENTRY[RUN.H.entry];
    if (o.tm >= 0 && /out|Out/.test(o.ph)) return `${e.name} · clock ${mmss(o.tm)} of ${mmss(/out/.test(o.ph) ? RUN.H.outT : RUN.legT)}`;
    return `${e.name} (${e.sec}) · HDG ${d3(o.hd)} · GS ${Math.round(o.gs)} kt`;
  }
  if (RUN.sc === 'dep') return `${(RUN.pdg * 100).toFixed(1)} % up to ${altTxt(RUN.until)} · ${fmt(ftOf(o.h))} ft`;
  if (RUN.sc === 'star') return `${altTxt(o.h)} · ${Math.round(o.ias)} kt · track ${d3(o.hd)}`;
  const d = ((R14.x - o.x) * R14.ux + (R14.n - o.n) * R14.un) / NM, xt = Math.abs((o.x - R14.x) * R14.un - (o.n - R14.n) * R14.ux);
  return `${fmt(ftOf(o.h))} ft · ${d > 0 && d < 15 && xt < 1.5 ? f1(d) + ' NM to the threshold' : Math.round(o.ias) + ' kt'}`;
}

/* ---------- Höhenprofile ---------- */
// Schrift in den Profilen mit einem Rand in der Hintergrundfarbe, damit sie über Linien lesbar bleibt
function haloText(g) {
  if (g._halo) return; g._halo = true; const f = g.fillText;
  g.fillText = function (t, x, y) { this.save(); this.lineJoin = 'round'; this.lineWidth = 3.5 * (this._u || 1); this.strokeStyle = css('--ar-bg'); this.setLineDash([]); this.strokeText(t, x, y); this.restore(); f.call(this, t, x, y); };
}
function chartFrame(c) { const u = fitCv(c, 0.5), g = c.getContext('2d'), W = c.width, H = c.height; haloText(g); g._u = u; g.clearRect(0, 0, W, H); return { g, W, H, u }; }
function profAxes(g, u, L, Rr, Tp, B, x0, x1, y0, y1, xStep, yStep, xLab, X, Yv) {
  const mut = css('--ar-muted'), bor = css('--ar-border');
  g.font = `500 ${11 * u}px Inter, system-ui, sans-serif`; g.lineWidth = 1 * u;
  g.textAlign = 'right'; g.textBaseline = 'middle';
  for (let f = Math.ceil(y0 / yStep) * yStep; f <= y1; f += yStep) { const y = Yv(f); g.strokeStyle = bor; g.beginPath(); g.moveTo(L, y); g.lineTo(Rr, y); g.stroke(); g.fillStyle = mut; g.fillText(fmt(f) + ' ft', L - 6 * u, y); }
  g.textAlign = 'center'; g.textBaseline = 'top';
  for (let v = Math.ceil(Math.min(x0, x1) / xStep) * xStep; v <= Math.max(x0, x1) + 1e-9; v += xStep) { const x = X(v); g.fillStyle = mut; g.fillText(xLab(v), x, B + 6 * u); }
}
// Abflug und STAR: Entfernung entlang des Wegs
function drawRouteProf(c) {
  const { g, W, H, u } = chartFrame(c), L = 62 * u, Rr = W - 12 * u, Tp = 16 * u, B = H - 26 * u, own = RUN.own, ink = css('--ar-text'), mut = css('--ar-muted');
  const sMax = own[own.length - 1].s, sMin = RUN.sc === 'dep' ? 0 : 0;
  const hs = own.map(p => ftOf(p.h)).concat(PROF ? PROF.map(p => ftOf(p.g)) : []), lo = Math.max(0, Math.floor((Math.min(...hs) - 300) / 1000) * 1000), hi = Math.ceil((Math.max(...hs) + 600) / 1000) * 1000;
  const X = s => L + (Rr - L) * (s - sMin) / (sMax - sMin), Yv = f => B - (B - Tp) * (f - lo) / (hi - lo);
  profAxes(g, u, L, Rr, Tp, B, sMin / NM, sMax / NM, lo, hi, (sMax - sMin) / NM > 24 ? 10 : (sMax - sMin) / NM > 12 ? 4 : 2, hi - lo > 8000 ? 2000 : 1000, v => v + ' NM', v => X(v * NM), Yv);
  if (PROF) {
    // Gelände (höchstes quer über den Bereich)
    g.fillStyle = isDark() ? '#5b4a3a' : '#c8b394'; g.beginPath(); g.moveTo(X(PROF[0].s), B); for (const p of PROF) g.lineTo(X(p.s), Yv(ftOf(p.g))); g.lineTo(X(PROF[PROF.length - 1].s), B); g.closePath(); g.fill();
    if (RUN.sc === 'dep') {
      g.strokeStyle = AC.dep; g.lineWidth = 2 * u; g.beginPath(); PROF.forEach((p, i) => i ? g.lineTo(X(p.s), Yv(ftOf(p.lo))) : g.moveTo(X(p.s), Yv(ftOf(p.lo)))); g.stroke();
      // 3.3 % und veröffentlichter Gradient
      const e0 = R28.e1 + DEP.der, pr = minProf(RUN.pdg, RUN.until), s0 = RUN.sDer;
      const line = (f, col, dash, w) => { g.strokeStyle = col; g.lineWidth = w * u; g.setLineDash(dash ? dash.map(v => v * u) : []); g.beginPath(); for (let s = s0; s <= sMax; s += 0.3) { const y = Yv(ftOf(f(s - s0))); s === s0 ? g.moveTo(X(s), y) : g.lineTo(X(s), y); } g.stroke(); g.setLineDash([]); };
      line(d => e0 + DEP.pdg * d, mut, [5, 4], 1.4);
      line(d => pr.h(d), C_PROC, [7, 4], 2);
      g.font = `700 ${10.5 * u}px Inter, system-ui, sans-serif`; g.textAlign = 'left'; g.textBaseline = 'bottom';
      const xs = s0 + (sMax - s0) * 0.62; g.fillStyle = AC.dep; g.fillText('Surface 2.5 %', X(xs), Yv(ftOf(e0 + DEP.ois * (xs - s0))) + 14 * u);
      g.fillStyle = mut; g.fillText('3.3 %', X(xs), Yv(ftOf(e0 + DEP.pdg * (xs - s0))) - 3 * u);
      g.fillStyle = C_PROC; g.textAlign = 'right'; g.fillText((RUN.pdg * 100).toFixed(1) + ' % to ' + altTxt(RUN.until), X(s0 + (sMax - s0) * 0.3), Yv(ftOf(pr.h((sMax - s0) * 0.3))) - 14 * u);
    } else {
      g.strokeStyle = AC.arr; g.lineWidth = 1.6 * u;
      g.beginPath(); PROF.forEach((p, i) => i ? g.lineTo(X(p.s), Yv(ftOf(p.lo))) : g.moveTo(X(p.s), Yv(ftOf(p.lo)))); g.stroke();
      g.setLineDash([5 * u, 4 * u]); g.beginPath(); PROF.forEach((p, i) => i ? g.lineTo(X(p.s), Yv(ftOf(p.hi))) : g.moveTo(X(p.s), Yv(ftOf(p.hi)))); g.stroke(); g.setLineDash([]);
      // Beschränkungen wie auf der Karte: Strich oben (höchstens), unten (mindestens)
      for (const [id, s, f, kind] of [['LUNOR', 0, 15000, 'at'], ['KOPIT', RUN.sK, 10000, 'below'], ['RDY', RUN.sR, 7000, 'at']]) {
        const x = X(s), y = Yv(f); g.strokeStyle = ink; g.lineWidth = 2 * u;
        if (kind !== 'below') { g.beginPath(); g.moveTo(x - 9 * u, y + 4 * u); g.lineTo(x + 9 * u, y + 4 * u); g.stroke(); }
        g.beginPath(); g.moveTo(x - 9 * u, y - 4 * u); g.lineTo(x + 9 * u, y - 4 * u); g.stroke();
        g.fillStyle = ink; g.font = `700 ${10.5 * u}px Inter, system-ui, sans-serif`; g.textAlign = s < sMax * 0.8 ? 'left' : 'right'; g.textBaseline = 'bottom';
        g.fillText(id + ' ' + (f >= 10000 ? 'FL' + f / 100 : fmt(f)), x + (s < sMax * 0.8 ? 6 : -6) * u, y - 7 * u);
      }
    }
  }
  // Weg
  const kNow = Math.round(S.t / DT);
  g.strokeStyle = C_OWN + '66'; g.lineWidth = 1.5 * u; g.setLineDash([4 * u, 4 * u]); g.beginPath(); own.forEach((p, i) => { if (i % 3) return; i ? g.lineTo(X(p.s), Yv(ftOf(p.h))) : g.moveTo(X(p.s), Yv(ftOf(p.h))); }); g.stroke(); g.setLineDash([]);
  g.strokeStyle = C_OWN; g.lineWidth = 2.6 * u; g.beginPath(); for (let i = 0; i <= Math.min(kNow, own.length - 1); i += 2) i ? g.lineTo(X(own[i].s), Yv(ftOf(own[i].h))) : g.moveTo(X(own[i].s), Yv(ftOf(own[i].h))); g.stroke();
  if (RUN.sc === 'dep' && RUN.kind === 'sid') { const x = X(RUN.sTurn); g.strokeStyle = mut; g.setLineDash([3 * u, 3 * u]); g.lineWidth = 1 * u; g.beginPath(); g.moveTo(x, Tp); g.lineTo(x, B); g.stroke(); g.setLineDash([]); g.fillStyle = mut; g.font = `600 ${10 * u}px Inter, system-ui, sans-serif`; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText('Turn left', x + 3 * u, Tp); }
  const o = cur.own; if (o) { g.fillStyle = ink; g.beginPath(); g.arc(X(o.s), Yv(ftOf(o.h)), 5.5 * u, 0, 7); g.fill(); g.fillStyle = C_OWN; g.beginPath(); g.arc(X(o.s), Yv(ftOf(o.h)), 3.5 * u, 0, 7); g.fill(); }
}
// Anflug: Entfernung zur Schwelle entlang des Endanflugkurses
function drawAppProf(c) {
  const { g, W, H, u } = chartFrame(c), L = 62 * u, Rr = W - 12 * u, Tp = 16 * u, B = H - 26 * u, ink = css('--ar-text'), mut = css('--ar-muted');
  const d0 = D_IF / NM + 1.4, d1 = -1.6, lo = 1000, hi = 5000;
  const X = dn => L + (Rr - L) * (d0 - dn) / (d0 - d1), Yv = f => B - (B - Tp) * (f - lo) / (hi - lo), Xk = d => X(d / NM);
  profAxes(g, u, L, Rr, Tp, B, d0, 0, lo, hi, 2, 1000, v => v === 0 ? 'THR' : v + ' NM', X, Yv);
  if (PROF) {
    g.fillStyle = isDark() ? '#5b4a3a' : '#c8b394'; const P = PROF.filter(p => p.d <= d0 * NM); g.beginPath(); g.moveTo(Xk(P[0].d), B); for (const p of P) g.lineTo(Xk(p.d), Yv(ftOf(p.g))); g.lineTo(Xk(0), Yv(ftOf(R14.e))); g.lineTo(Xk(0), B); g.closePath(); g.fill();
    // Wannen (Boden und Mindesthöhe) je Abschnitt
    let last = null;
    for (const p of P) {
      if (isNaN(p.lo)) { last = null; continue; }
      const col = p.d > D_FAP + 0.01 ? AC.int : AC.fin;
      if (last && last.col === col) { g.strokeStyle = col; g.lineWidth = 2 * u; g.beginPath(); g.moveTo(Xk(last.d), Yv(ftOf(last.lo))); g.lineTo(Xk(p.d), Yv(ftOf(p.lo))); g.stroke(); g.setLineDash([5 * u, 4 * u]); g.beginPath(); g.moveTo(Xk(last.d), Yv(ftOf(last.hi))); g.lineTo(Xk(p.d), Yv(ftOf(p.hi))); g.stroke(); g.setLineDash([]); }
      last = { d: p.d, lo: p.lo, hi: p.hi, col };
    }
  }
  // Gleitweg (ILS) oder CDFA-Profil, Minimum
  g.strokeStyle = RUN.ils ? C_OK : C_PROC; g.lineWidth = 1.6 * u; g.setLineDash([7 * u, 4 * u]); g.beginPath(); g.moveTo(Xk(D_FAP), Yv(ftOf(H_FAP))); g.lineTo(Xk(0), Yv(ftOf(R14.e + TCH))); g.stroke(); g.setLineDash([]);
  g.strokeStyle = C_BAD; g.lineWidth = 1.6 * u; g.beginPath(); g.moveTo(Xk(RUN.dMin) - 30 * u, Yv(ftOf(RUN.hMin))); g.lineTo(Xk(-0.5 * NM), Yv(ftOf(RUN.hMin))); g.stroke();
  g.font = `700 ${10.5 * u}px Inter, system-ui, sans-serif`; g.fillStyle = C_BAD; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText((RUN.ils ? 'DA ' : 'MDA ') + fmt(ftOf(RUN.hMin)) + ' ft', Xk(RUN.dMin) + 6 * u, Yv(ftOf(RUN.hMin)) + 4 * u);
  // Wegpunkte
  const tick = (d, name, col) => { const x = Xk(d); g.strokeStyle = col || mut; g.lineWidth = 1 * u; g.setLineDash([3 * u, 3 * u]); g.beginPath(); g.moveTo(x, Tp); g.lineTo(x, B); g.stroke(); g.setLineDash([]); g.fillStyle = col || ink; g.font = `700 ${10.5 * u}px Inter, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText(name, x, Tp - 1 * u); };
  tick(D_IF, 'ROSEL (IF)'); tick(D_FAP, RUN.ils ? 'FAP' : 'FAF'); if (!RUN.ils) tick(D_SDF, 'SDF', AC.fin);
  g.fillStyle = mut; g.font = `600 ${10 * u}px Inter, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'bottom';
  g.fillStyle = AC.int; g.fillText('MOC 492 ft', Xk((D_IF + D_FAP) / 2), Yv(ftOf(APP.int.A - MOC.int)) - 4 * u);
  if (!RUN.ils) { g.fillStyle = AC.fin; g.fillText('MOC 246 ft', Xk((D_FAP + D_SDF) / 2), Yv(ftOf(APP.sdf.A - MOC.fafNpa)) - 4 * u); }
  // Weg
  const own = RUN.own, kNow = Math.round(S.t / DT), dOf = p => (R14.x - p.x) * R14.ux + (R14.n - p.n) * R14.un, onF = p => Math.abs((p.x - R14.x) * R14.un - (p.n - R14.n) * R14.ux) < 1.5;
  const path = (k1, col, w, dash) => { g.strokeStyle = col; g.lineWidth = w * u; g.setLineDash(dash ? dash.map(v => v * u) : []); g.beginPath(); let on = false; for (let i = 0; i <= k1; i += 2) { const p = own[i], d = dOf(p); if (!onF(p) || d > d0 * NM) { on = false; continue; } const x = Xk(d), y = Yv(ftOf(p.h)); on ? g.lineTo(x, y) : g.moveTo(x, y); on = true; } g.stroke(); g.setLineDash([]); };
  path(own.length - 1, C_OWN + '66', 1.5, [4, 4]); path(Math.min(kNow, own.length - 1), C_OWN, 2.6);
  const o = cur.own; if (o && onF(o) && dOf(o) <= d0 * NM) { const x = Xk(dOf(o)), y = Yv(ftOf(o.h)); g.fillStyle = ink; g.beginPath(); g.arc(x, y, 5.5 * u, 0, 7); g.fill(); g.fillStyle = C_OWN; g.beginPath(); g.arc(x, y, 3.5 * u, 0, 7); g.fill(); }
}

/* ---------- Ereignislisten ---------- */
const EVC = { good: 'good', info: 'info', warn: 'warn', bad: 'bad' };
function evList(el) {
  const h = RUN.ev.map(e => `<button type="button" class="ev" data-t="${e.t.toFixed(1)}" style="--bg:var(--ar-${EVC[e.c] || 'info'}-bg,var(--ar-bg));--fg:var(--ar-${EVC[e.c] || 'info'},var(--ar-text))"><span>${mmss(e.t)}</span><b>${e.txt}</b><small>${e.s || ''}</small></button>`).join('');
  if (el.innerHTML !== h) { el.innerHTML = h; el.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { setTime(+b.dataset.t - 1.5 * Math.max(1, S.speed)); S.play = true; syncUi(); })); }
}

/* ---------- Kennzahlen im Menü ---------- */
function factsHtml(rows) { return rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join(''); }
function updFacts() {
  if (RUN.sc === 'hold') {
    const H = RUN.H, e = ENTRY[H.entry];
    $('#hEntry').innerHTML = `<span class="chipc" style="--c:${SECC[H.entry]}">${e.sec.slice(-1)}</span><span><b>${e.name}</b><small>${e.sec} · arriving on ${d3(S.arr * DEG)}, inbound ${d3(HOLD.inb)}, ${S.turn === 'R' ? 'right' : 'left'} turns</small></span>`;
    $('#hFacts').innerHTML = factsHtml([
      ['Level', altTxt(RUN.h) + ' · ' + HOLD.ias + ' kt IAS'], ['Speed limit', RUN.limit + ' (ICAO)'], ['True airspeed', Math.round(RUN.tas) + ' kt'],
      ['Turns', 'bank ' + Math.round(bankFor(RUN.tas) / DEG) + '° · ' + f1(turnRate(RUN.tas) / DEG) + '°/s'], ['Inbound leg', mmss(RUN.legT) + ' min'],
      ['Outbound timing', mmss(H.outT) + (S.corr && S.wkt ? ' (wind)' : '')], ['Outbound heading', d3(H.hOut)],
      ['Inbound legs flown', H.inbT.slice(-2).map(v => Math.round(v) + ' s').join(', ')],
      ['Lowest holding altitude', altTxt(RUN.area.mha)],
    ]);
  } else if (RUN.sc === 'dep') {
    $('#dFacts').innerHTML = factsHtml([
      ['Procedure', RUN.kind === 'sid' ? 'SID TOLVA 1W (runway 28)' : 'Straight-out, runway 28'],
      ['Climb gradient needed', (RUN.pdg * 100).toFixed(1) + ' % up to ' + altTxt(RUN.until)],
      ['Standard (no obstacles)', '3.3 % = 2.5 % surface + 0.8 %'],
      ['Our climb', RUN.minimum ? 'exactly the minimum' : 'about 7 %'],
      ['Runway end (DER)', ftTxt(R28.e1) + ' · crossing at 16 ft assumed'],
      RUN.kind === 'sid' ? ['First turn', 'at 1,800 ft (not below ' + ftTxt(R28.e1 + DEP.turnH) + ')'] : ['Straight ahead', 'over the Lägern ridge'],
    ]);
  } else if (RUN.sc === 'star') {
    $('#dFacts').innerHTML = factsHtml([
      ['Procedure', 'STAR LUNOR 1R to RDY'], ['LUNOR', 'FL150 · 280 kt'], ['KOPIT', 'at or below FL100 · 250 kt'], ['RDY (IAF)', '7,000 ft · 220 kt'],
      ['Arrival MOC', '984 ft (300 m)'], ['Lowest altitudes', RUN.segs.map(g => altTxt(g.A)).join(' · ')],
    ]);
  } else {
    $('#aFacts').innerHTML = factsHtml([
      ['Approach', RUN.ils ? 'ILS runway 14 (CAT I)' : 'LOC runway 14 (non-precision, CDFA)'],
      ['Initial · MOC 984 ft', 'lowest ' + altTxt(APP.ini.A)], ['Intermediate · MOC 492 ft', 'lowest ' + altTxt(APP.int.A)],
      RUN.ils ? ['Final', 'glide path 3° from the FAP (8.0 NM, 4,000 ft)'] : ['Final · MOC 246 ft', 'OCA ' + ftTxt(APP.fin.oca) + ' · SDF not below ' + ftTxt(APP.sdf.A)],
      [RUN.ils ? 'Decision altitude' : 'Minimum descent altitude', ftTxt(RUN.hMin) + ' (' + (RUN.ils ? 'DH 200 ft' : 'MDH ' + fmt(Math.round(ftOf(RUN.hMin - R14.e) / 10) * 10) + ' ft') + ')'],
      ['Threshold 14', ftTxt(R14.e)], ['Category', 'C (E195-E2, about 135 kt at the threshold)'],
    ]);
  }
}

/* ---------- Info ---------- */
function buildInfo() {
  $('#specs').innerHTML = [
    ['1 min · 1.5 min', 'inbound leg up to / above 14,000 ft'], ['25° or 3°/s', 'bank in the hold, whichever is less'], ['230 · 240 · 265 kt', 'hold up to 14,000 ft · FL200 · FL340'], ['30° · 70° · 110°', 'offset leg · sector 2 · sector 1'],
    ['3.3 %', 'standard departure climb gradient'], ['2.5 % + 0.8 %', 'surface + margin = gradient'], ['16 ft · 394 ft', 'at the runway end · before any turn'], ['15°', 'splay of the departure area'],
    ['984 ft', 'MOC: arrival, initial approach, hold'], ['492 ft', 'MOC: intermediate approach'], ['246 ft · 295 ft', 'MOC final: with / without FAF'], ['98 ft · 164 ft', 'MOC missed approach: intermediate · final phase'],
    ['2.5 %', 'missed approach climb gradient'], ['200 ft', 'lowest DH for CAT I'], ['25 NM · 1,000 ft', 'MSA radius · clearance'], ['5 NM', 'buffer of the MSA and the holding area'],
  ].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');
  $('#catTab').innerHTML = '<thead><tr><th>Category</th><th>Speed at the threshold</th><th>Example</th></tr></thead><tbody>' + [
    ['A', 'below 91 kt', 'Cessna 172'], ['B', '91–120 kt', 'King Air'], ['C', '121–140 kt', 'E195-E2, A320'], ['D', '141–165 kt', 'B747, A350'], ['E', '166–210 kt', 'military'],
  ].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('') + '</tbody>';
  $('#msaTab').innerHTML = '<thead><tr><th>Sector</th><th>Highest terrain</th><th>MSA</th></tr></thead><tbody>' + MSA.secs.map(s => `<tr><td>${String(Math.round(s.a / DEG)).padStart(3, '0')}°–${String(Math.round(s.b / DEG)).padStart(3, '0')}°</td><td>${ftTxt(s.max)}</td><td>${altTxt(s.A)}</td></tr>`).join('') + '</tbody>';
}
