// Anzeigen auf Leinwand: Vario mit MacCready-Ring (Bild unten links), Brett im Cockpit, Profil des Flugs, Polare im Reiter «Polar».
const face = (g, R) => { g.fillStyle = '#0b0f14'; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.strokeStyle = '#5b6672'; g.lineWidth = R * 0.05; g.stroke(); g.fillStyle = g.strokeStyle = '#eef2f6'; g.textAlign = 'center'; g.textBaseline = 'middle'; };
const tick1 = (g, a, r0, r1, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.stroke(); }, num = (g, s, a, r, z) => { g.font = `700 ${z}px Inter,system-ui,sans-serif`; g.fillText(s, Math.cos(a) * r, Math.sin(a) * r); };
const zeig = (g, a, l, w, c) => { g.save(); g.rotate(a); g.fillStyle = c || '#fff'; g.beginPath(); g.moveTo(-l * 0.2, -w); g.lineTo(l, 0); g.lineTo(-l * 0.2, w); g.closePath(); g.fill(); g.beginPath(); g.arc(0, 0, w * 1.9, 0, TAU); g.fill(); g.restore(); };
// Null links, Steigen im Uhrzeigersinn nach oben; ±1,000 ft/min auf ±150°
const vA = f => Math.PI + clamp(f, -1050, 1050) / 1000 * 150 * DEG;
const MCset = () => S.mode === 'man' ? (MAN.q && MAN.q.i < PTS.length - 1 ? MAN.task.climb[MAN.q.i] / FPM : 100) : ['race', 'dol', 'leg'].includes(S.mode) ? S.climb : S.mode === 'th' ? 0 : S.mc;
const mNow = () => ['pol', 'th', 'home'].includes(S.mode) ? S.m : M1;
function drawVario(g, R, vs, ring) {                   // vs in m/s
  face(g, R); const r1 = ring ? R * 0.70 : R * 0.94; for (let f = -1000; f <= 1000; f += 100) { const a = vA(f); tick1(g, a, r1 * (f % 500 ? 0.9 : f % 200 ? 0.84 : 0.84), r1, f % 200 ? 1.2 : 2.4); if (f % 200 === 0 && Math.abs(f) < 1000 && (f % 400 === 0 || !ring)) num(g, Math.abs(f / 100), a, r1 * 0.68, R * (ring ? 0.13 : 0.15)); } num(g, '10', vA(1000) + 0.18, r1 * 0.66, R * 0.12);
  if (ring) {                                          // MacCready-Ring: Pfeil auf das erwartete Steigen, Fahrtzahlen in kt
    const mc = MCset(), m = mNow(); g.beginPath(); g.arc(0, 0, R * 0.95, 0, TAU); g.arc(0, 0, R * 0.72, 0, TAU, true); g.fillStyle = '#d8a014'; g.fill(); g.strokeStyle = g.fillStyle = '#15110a'; for (let v = 45; v <= 105; v += 5) { const f = ringAt(v * KT, mc * FPM, m) / FPM; if (v * KT < vBest(m) - 1.5 || f < -1080) continue; const a = vA(f); tick1(g, a, R * 0.72, R * (v % 10 ? 0.77 : 0.8), 2); if (v % 10 === 0) num(g, v, a, R * 0.875, R * 0.135); } const a = vA(mc); g.fillStyle = '#d6246e'; g.save(); g.rotate(a); g.beginPath(); g.moveTo(R * 0.70, 0); g.lineTo(R * 0.86, -R * 0.075); g.lineTo(R * 0.86, R * 0.075); g.closePath(); g.fill(); g.restore();
  }
  zeig(g, vA(vs / FPM), r1 * 0.86, R * 0.045); g.fillStyle = '#9fb0c2'; g.font = `600 ${R * 0.1}px Inter,system-ui,sans-serif`; g.fillText('100 ft/min', R * 0.3, R * 0.2);
}
// Vario mit Ausgleich: zeigt Luft und Eigensinken, nicht das Hochziehen und Nachdrücken
const vNet = () => S.mode === 'th' ? AC.vs : AC.air - sinkOf(AC.v, mNow(), 1 / Math.cos(AC.bank * DEG));
const VAR = (() => { const c = $('#vario'), g = c.getContext('2d'); let W = 0; return { draw() { const w = phone() ? 84 : 150; if (w !== W) { W = w; const r = Math.min(2, devicePixelRatio || 1); c.width = c.height = w * r; c.style.width = c.style.height = w + 'px'; } const k = c.width / 2; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.translate(k, k); drawVario(g, k * 0.97, vNet(), S.mode !== 'th'); } }; })();

/* ---------- Brett im Cockpit ---------- */
const BRETT = (() => {
  const g = PANT.g, X = [170, 470], Y = [125, 335], R = 96; let n = 0, first = true;
  return { draw() {
    if (!first && (!inCab(S.view) || ++n % 4)) return; first = false; const v = AC.v / KT, h = AC.h / FT, put = (x, y, f) => { g.save(); g.translate(x, y); f(); g.restore(); };
    g.fillStyle = '#23282e'; g.fillRect(0, 0, 640, 460); g.fillStyle = '#d5dbe2'; g.textAlign = 'center'; g.font = '600 20px Inter,sans-serif'; g.fillText('ASK 21', 320, 448);
    put(X[0], Y[0], () => { face(g, R); const A = q => (q - 30) / 130 * 290 * DEG - 125 * DEG, arc = (a, b, r, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, A(a), A(b)); g.stroke(); }; arc(38, 97, R * 0.9, 7, '#2fbf5b'); arc(97, 151, R * 0.9, 7, '#f2c14a'); g.strokeStyle = '#e0364b'; tick1(g, A(151), R * 0.8, R, 5); g.strokeStyle = '#eef2f6'; for (let q = 40; q <= 150; q += 10) { tick1(g, A(q), R * 0.8, R * 0.94, q % 20 ? 2 : 4); if (q % 20 === 0) num(g, q, A(q), R * 0.6, 19); } g.font = '600 13px Inter,sans-serif'; g.fillText('KNOTS', 0, 30); zeig(g, A(Math.max(30, v)), R * 0.82, 4); });
    put(X[1], Y[0], () => drawVario(g, R, vNet(), S.mode !== 'th'));
    put(X[0], Y[1], () => { face(g, R); for (let i = 0; i < 50; i++) tick1(g, i / 50 * TAU, R * (i % 5 ? 0.87 : 0.8), R * 0.94, i % 5 ? 1.5 : 3.5); for (let i = 0; i < 10; i++) num(g, i, i / 10 * TAU - Math.PI / 2, R * 0.64, 21); g.font = '600 13px Inter,sans-serif'; g.fillText('ALT', 0, -26); zeig(g, h / 10000 * TAU - Math.PI / 2, R * 0.5, 7); zeig(g, h / 1000 * TAU - Math.PI / 2, R * 0.82, 4); });
    put(X[1], Y[1], () => { face(g, R); g.save(); g.rotate(-AC.hdg * DEG); for (let i = 0; i < 36; i++) { const a = i / 36 * TAU - Math.PI / 2; tick1(g, a, R * (i % 3 ? 0.86 : 0.8), R * 0.94, 2); if (i % 3 === 0) { g.save(); g.rotate(i / 36 * TAU); g.font = '700 18px Inter,sans-serif'; g.fillText({ 0: 'N', 9: 'E', 18: 'S', 27: 'W' }[i] || i, 0, -R * 0.64); g.restore(); } } g.restore(); g.fillStyle = '#ffb21e'; g.beginPath(); g.moveTo(0, -42); g.lineTo(-9, 22); g.lineTo(9, 22); g.closePath(); g.fill(); });
    PANT.t.needsUpdate = true;
  } };
})();

/* ---------- Profil unten links: Strecke mit Gelände, im Aufwind der Schnitt durch die Luft ---------- */
const PROF = (() => {
  const c = $('#prof'), g = c.getContext('2d'); let bg = null, key = '', W = 0, H = 0, X = x => x, Y = y => y;
  function size() { const ph = phone(), w = ph ? 172 : 300, h = ph ? 84 : 128; if (w === W) return; W = w; H = h; const r = Math.min(2, devicePixelRatio || 1); c.width = w * r; c.height = h * r; c.style.width = w + 'px'; c.style.height = h + 'px'; key = ''; }
  const line = (q, P, col, w, d) => { q.setLineDash(d || []); q.strokeStyle = col; q.lineWidth = w; q.beginPath(); P.forEach((p, i) => i ? q.lineTo(X(p[0]), Y(p[1])) : q.moveTo(X(p[0]), Y(p[1]))); q.stroke(); q.setLineDash([]); }, tx = (q, s, x, y, col, al) => { q.fillStyle = col; q.font = `600 ${W < 200 ? 8.5 : 10.5}px Inter,system-ui,sans-serif`; q.textAlign = al || 'left'; q.textBaseline = 'middle'; q.fillText(s, x, y); };
  const scale = (x0, x1, y0, y1) => { X = x => 6 + (x - x0) / (x1 - x0) * (W - 12); Y = y => H - 4 - (y - y0) / (y1 - y0) * (H - 10); };
  // Gelände längs der Punkte P (km), s0 = Anfang der Strecke
  const land = (q, P, y0) => { const L = []; let s = 0; for (let i = 0; i < P.length - 1; i++) { const d = dist(P[i], P[i + 1]), n = Math.ceil(d / 0.25); for (let k = 0; k <= n; k++) L.push([s + d * k / n, gM(lerp(P[i].x, P[i + 1].x, k / n), lerp(P[i].z, P[i + 1].z, k / n))]); s += d; } q.beginPath(); q.moveTo(X(0), H); L.forEach(p => q.lineTo(X(p[0]), Y(p[1]))); q.lineTo(X(s), H); q.closePath(); q.fillStyle = '#66755e'; q.fill(); };
  const serie = (R, tot) => { const p = []; for (let i = 0; i < R.t.length; i += 6) p.push([R.k[i], R.h[i]]); p.push([R.k[R.t.length - 1], R.h[R.t.length - 1]]); return p; };
  function prep() {                                    // Weg längs der Strecke zu jeder Reihe
    for (const f of FL) { const R = f.R; if (R.k) continue; R.k = []; let i = 1; for (let n = 0; n < R.t.length; n++) { const p = { x: R.x[n], z: R.z[n] }; if (S.mode === 'race') { while (i < PTS.length - 1 && dist(p, PTS[i + 1]) < legLen(i) / 1000 - 0.35) i++; R.k.push(Math.min(LSUM[i], Math.max(0, LSUM[i] - dist(p, PTS[i])))); } else if (S.mode === 'home') R.k.push(S.km - dist(p, HOME)); else R.k.push(dist(p, PTS[0])); } }
  }
  function base() {
    const b = bg = document.createElement('canvas'), r = c.width / W; b.width = c.width; b.height = c.height; const q = b.getContext('2d'); q.scale(r, r); q.fillStyle = 'rgba(8,14,26,.86)'; q.fillRect(0, 0, W, H);
    if (S.mode === 'th') { const R = 330; scale(-R, R, -1.6, S.W0 * 1.12); const P = []; for (let x = -R; x <= R; x += 6) P.push([x, liftAt(Math.abs(x), S.W0, S.Rt)]); q.beginPath(); q.moveTo(X(-R), Y(0)); P.forEach(p => q.lineTo(X(p[0]), Y(Math.max(0, p[1])))); q.lineTo(X(R), Y(0)); q.fillStyle = 'rgba(255,154,60,.45)'; q.fill(); q.beginPath(); q.moveTo(X(-R), Y(0)); P.forEach(p => q.lineTo(X(p[0]), Y(Math.min(0, p[1])))); q.lineTo(X(R), Y(0)); q.fillStyle = 'rgba(74,168,255,.5)'; q.fill(); line(q, [[-R, 0], [R, 0]], 'rgba(255,255,255,.6)', 1); tx(q, 'Air going up', 8, 11, '#ffbf85'); tx(q, 'sinking', W - 8, Y(0) + 13, '#8cc8ff', 'right'); return; }
    prep(); const man = S.mode === 'man', P = S.mode === 'home' ? [homeStart(S.km), HOME] : S.mode === 'dol' ? [PTS[0], DEND] : PTS, tot = S.mode === 'home' ? S.km : S.mode === 'dol' ? DOL.D / 1000 : LSUM[LSUM.length - 1]; let hi = S.mode === 'home' ? Math.max(homeH0(), homeNeed()) + 120 : BASE + 130; scale(0, tot, S.mode === 'home' ? 350 : 500, hi);
    if (S.mode === 'dol') { for (let x = 0; x < W - 12; x += 2) { const s = x / (W - 12) * DOL.D, w = dolAir(s) / DOL.A; q.fillStyle = w > 0 ? `rgba(255,154,60,${0.5 * w})` : `rgba(74,168,255,${-0.5 * w})`; q.fillRect(6 + x, 0, 2, H); } }
    land(q, P); if (S.mode === 'race' || man) { line(q, [[0, BASE], [tot, BASE]], 'rgba(255,255,255,.55)', 1, [4, 4]); tx(q, 'Cloud base', W - 8, Y(BASE) + 9, '#e6edf6', 'right'); for (let i = 1; i < 5; i++) line(q, [[LSUM[i], PTS[i].h], [LSUM[i], BASE]], 'rgba(255,154,60,.5)', 4); }
    if (!man) FL.forEach(f => line(q, serie(f.R), f.c, 1.8));
    if (S.mode === 'home') { line(q, [[0, homeNeed()], [tot, HOME.h + SAFE], [tot, HOME.h]], '#3ddc7f', 1.6, [5, 4]); tx(q, 'Needed', X(tot * 0.6), Y(lerp(homeNeed(), HOME.h + SAFE, 0.6)) - 9, '#7dedaa'); }
  }
  const dot = (x, y, col, r) => { g.fillStyle = col; g.beginPath(); g.arc(X(x), Y(y), r || 4, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.2; g.stroke(); };
  return { draw() {
    const on = !onBoard() && (!phone() || S.mode !== 'man'); c.parentNode.hidden = !on; if (!on) return; size(); const k = S.mode + flN + S.km + S.mc; if (k !== key) { key = k; base(); } const r = c.width / W; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0); g.scale(r, r);
    if (S.mode === 'th') { const L = TH1.L; L.forEach((q, i) => { const x = Math.hypot(q.px, q.pz) * (q.px < 0 ? -1 : 1), col = i ? [COL.slow, COL.fast][i - 1] : COL.own; for (const s of i ? [] : [-1, 1]) { const w = X(q.off + s * q.R); g.strokeStyle = 'rgba(255,255,255,.55)'; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(w, 4); g.lineTo(w, H - 4); g.stroke(); g.setLineDash([]); } dot(x, q.air, col, 4.5); }); return; }
    if (S.mode === 'man') { const R = MAN.rec, P = (s, h) => s.map((x, i) => [x, h[i]]); line(g, P(R.gs, R.gh), COL.best, 1.6); line(g, P(R.s, R.h), COL.own, 2); dot(courseS(MAN.g), MAN.g.h, COL.best, 3.4); dot(courseS(MAN.q), MAN.q.h, COL.own); return; }
    for (const f of FL) if (f.now) dot(f.R.k[Math.min(f.R.k.length - 1, f.now.i + 1)], f.now.h, f.c);
  } };
})();

/* ---------- Reiter «Polar»: Kurve mit Tangente zum Antippen ---------- */
const POLC = (() => {
  const c = $('#polC'), g = c.getContext('2d'), W = 640, H = 460, x0 = -12, x1 = 105; let yT = 200, yB = -760; c.width = W * 2; c.height = H * 2; const X = k => 14 + (k - x0) / (x1 - x0) * (W - 24), Y = f => 12 + (yT - f) / (yT - yB) * (H - 24);
  function draw() {
    const css = getComputedStyle(document.documentElement), ink = css.getPropertyValue('--ar-text') || '#111', mut = css.getPropertyValue('--ar-muted') || '#667', bd = css.getPropertyValue('--ar-border') || '#ccd'; yT = Math.max(200, S.mc + 90, S.air + 60); yB = -700 + Math.min(0, S.air); g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, W, H); g.lineWidth = 1; g.strokeStyle = bd; g.fillStyle = mut; g.font = '600 15px Inter,system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let k = 0; k <= 100; k += 20) { g.beginPath(); g.moveTo(X(k), 8); g.lineTo(X(k), H - 8); g.stroke(); if (k) g.fillText(k + (k === 100 ? ' kt' : ''), X(k), Y(0) - 12); } g.textAlign = 'left'; for (let f = Math.ceil(yB / 200) * 200; f <= yT; f += 200) { g.beginPath(); g.moveTo(8, Y(f)); g.lineTo(W - 8, Y(f)); g.stroke(); if (f) g.fillText((f > 0 ? '+' : '−') + Math.abs(f), 4, Y(f) - 10); }
    g.strokeStyle = ink; g.lineWidth = 1.6; g.beginPath(); g.moveTo(8, Y(0)); g.lineTo(W - 8, Y(0)); g.moveTo(X(0), 8); g.lineTo(X(0), H - 8); g.stroke();
    const cur = (m, hw, air, col, w, d) => { g.setLineDash(d || []); g.strokeStyle = col; g.lineWidth = w; g.beginPath(); let n = 0; for (let v = vStall(m) * 1.02; v <= 100 * KT; v += 0.4) { const x = X(v / KT - hw), y = Y(air - sinkOf(v, m) / FPM); if (x > W - 8 || y > H - 4) break; n++ ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.setLineDash([]); };
    if (S.hw || S.air) cur(S.m, 0, 0, mut, 1.6, [5, 5]); if (S.two) cur(S.m === M1 ? M2 : M1, S.hw, S.air, '#9b6be8', 3); cur(S.m, S.hw, S.air, ink, 3.4);
    const ray = (v, col) => { const q = [v / KT - S.hw, S.air - sinkOf(v, S.m) / FPM], e = Math.min((102) / Math.max(q[0], 1), 1.6); g.strokeStyle = col; g.lineWidth = 2.6; g.beginPath(); g.moveTo(X(0), Y(S.mc)); g.lineTo(X(q[0] * e), Y(S.mc + (q[1] - S.mc) * e)); g.stroke(); return q; }, pt = (q, col) => { g.fillStyle = col; g.beginPath(); g.arc(X(q[0]), Y(q[1]), 7, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); };
    const o = ray(Vopt(), '#1fa45b'); if (S.v) pt(ray(Vk(), '#d6246e'), '#d6246e'); pt(o, '#1fa45b'); if (S.mc > 0 && !S.hw) { const a = avgSpeed(Vk(), S.mc * FPM, S.air * FPM, S.m) / KT; pt([a, 0], '#e8590c'); g.fillStyle = '#e8590c'; g.textAlign = 'center'; g.fillText('average', X(a), Y(0) + 20); }
  }
  c.addEventListener('pointerdown', e => { const r = c.getBoundingClientRect(), k = x0 + ((e.clientX - r.left) / r.width * W - 14) / (W - 24) * (x1 - x0) + S.hw; S.v = clamp(Math.round(k), Math.ceil(vStall(S.m) * 1.03 / KT), 97); S.t = Math.max(S.t, MINU); changed(); syncUi(); });
  return { draw };
})();
