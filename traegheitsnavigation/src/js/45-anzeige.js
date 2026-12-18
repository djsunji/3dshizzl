// Bilder im Bild (#inst): am Gate das ADIRS-Bedienfeld (drei Wahlschalter OFF/NAV/ATT, ALIGN- und FAULT-Leuchten, Meldung),
// im Flug die Kurve des Positionsfehlers über der Flugzeit. Gezeichnet auf einer 2D-Leinwand.
const INST = { c: null, g: null, w: 300, h: 196, kind: '' };
function buildInst() {
  const el = $('#inst'), kind = S.place === 'gate' ? 'adirs' : S.place === 'globe' ? 'chart' : '';
  el.hidden = !kind || !!S.quiz;
  if (INST.kind === kind && INST.c) return;
  INST.kind = kind; el.innerHTML = '';
  if (!kind) { INST.c = null; stage.style.setProperty('--iw', '0px'); return; }
  const f = document.createElement('figure'); f.className = 'ins';
  const c = document.createElement('canvas'); f.appendChild(c);
  const cap = document.createElement('figcaption'); cap.textContent = kind === 'adirs' ? 'ADIRS panel' : 'Position error'; f.appendChild(cap);
  el.appendChild(f); INST.c = c; INST.g = c.getContext('2d'); sizeInst();
}
function sizeInst() {
  if (!INST.c) { stage.style.setProperty('--iw', '0px'); return; }
  const ph = matchMedia('(max-width:820px)').matches, w = ph ? Math.min(160, stage.clientWidth * 0.42) : 300, h = Math.round(w * (INST.kind === 'adirs' ? 0.66 : 0.6)), d = Math.min(2, devicePixelRatio || 1);
  INST.c.width = w * d; INST.c.height = h * d; INST.c.style.width = w + 'px'; INST.c.style.height = h + 'px';
  INST.w = w; INST.h = h; INST.d = d;
  stage.style.setProperty('--iw', ph ? '0px' : (w + 'px'));
}
function drawInst(now) {
  if (!INST.c || $('#inst').hidden) return;
  const g = INST.g, k = INST.d * INST.w / 300; g.setTransform(k, 0, 0, k, 0, 0);
  if (INST.kind === 'adirs') drawAdirs(g, now); else drawChart(g);
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function drawAdirs(g, now) {
  const W = 300, H = 198;
  g.clearRect(0, 0, W, H);
  rr(g, 0, 0, W, H, 14); g.fillStyle = '#56606d'; g.fill();
  g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1; g.stroke();
  for (const [x, y] of [[9, 9], [W - 9, 9], [9, H - 9], [W - 9, H - 9]]) { g.fillStyle = '#3c444e'; g.beginPath(); g.arc(x, y, 3, 0, TAU); g.fill(); }
  g.fillStyle = '#fff'; g.font = '700 12px ' + FONT; g.textAlign = 'left'; g.fillText('ADIRS', 18, 24);
  const blink = Math.floor(now / 450) % 2 === 0;
  // ON BAT (nur kurz beim Einschalten)
  const onBat = AL.mode !== 'off' && S.at < 8;
  lightBtn(g, 222, 12, 62, 20, 'ON BAT', onBat ? '#f2a516' : null);
  for (let i = 0; i < 3; i++) {
    const x = 50 + i * 100, m = S.ir[i];
    g.fillStyle = '#fff'; g.font = '700 11px ' + FONT; g.textAlign = 'center'; g.fillText('IR ' + (i + 1), x, 48);
    const flt = m !== 'off' && AL.mode === 'nav' && AL.st && AL.st.T === null && S.at > 60;
    lightBtn(g, x - 30, 54, 60, 19, 'FAULT', flt ? '#f2a516' : null);
    const aligning = m === 'nav' && !AL.ok;
    const on = m === 'nav' && (AL.flash ? blink : aligning);
    lightBtn(g, x - 30, 76, 60, 19, 'ALIGN', on ? '#ffffff' : null);
    // Wahlschalter
    const cy = 128, pos = { off: -50, nav: 0, att: 50 };
    g.fillStyle = '#fff'; g.font = '600 9px ' + FONT;
    for (const [t, a] of Object.entries(pos)) { const r = 29, aa = (a - 90) * DEG; g.fillText(t.toUpperCase(), x + Math.cos(aa) * r, cy + Math.sin(aa) * r + 3); }
    g.fillStyle = '#20252c'; g.beginPath(); g.arc(x, cy, 15, 0, TAU); g.fill();
    g.save(); g.translate(x, cy); g.rotate(pos[m] * DEG); rr(g, -4.5, -17, 9, 30, 4); g.fillStyle = '#e7ebf0'; g.fill(); g.fillStyle = '#20252c'; g.fillRect(-1, -15, 2, 9); g.restore();
  }
  // Meldung: was das IRS gerade tut
  rr(g, 12, 158, W - 24, 30, 6); g.fillStyle = '#0b0f14'; g.fill();
  const a = apt(), st = AL.st;
  let msg = AL.msg, col = AL.flash ? '#f2a516' : AL.ok ? '#42e283' : '#d7f0ff';
  if (AL.mode === 'nav' && st && st.T && !st.done && S.moved <= 0) msg = 'IRS IN ALIGN · ' + Math.max(1, Math.ceil(st.T - S.at / 60)) + ' MIN';
  g.fillStyle = col; g.font = '700 12px ' + FONT; g.textAlign = 'left'; g.fillText(msg.toUpperCase(), 22, 177);
  g.textAlign = 'right'; g.fillStyle = '#9fb3c8'; g.font = '600 10.5px ' + FONT;
  g.fillText(S.pos !== null ? dms(S.pos, ['N', 'S']) : 'PPOS ––––', W - 22, 177);
  void a;
}
function lightBtn(g, x, y, w, h, t, c) {
  rr(g, x, y, w, h, 3); g.fillStyle = '#1b1f25'; g.fill();
  g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 1; g.stroke();
  g.fillStyle = c || 'rgba(200,210,220,.22)'; g.font = '800 10px ' + FONT; g.textAlign = 'center'; g.fillText(t, x + w / 2, y + h / 2 + 3.5);
  if (c) { g.save(); g.shadowColor = c; g.shadowBlur = 8; g.fillText(t, x + w / 2, y + h / 2 + 3.5); g.restore(); }
}
const ECOL = ['#e0364b', '#f2a516', '#7c3aed'], MIXC = '#1d6fe0', HYBC = '#16a34a';
function errK() { return S.err === 'bias' ? { g: 0, b: 5 } : S.err === 'drift' ? { g: 1.6, b: 0 } : { g: 1, b: 1 }; }
function drawChart(g) {
  const W = 300, H = 180, x0 = 34, x1 = W - 12, y0 = 22, y1 = H - 26, Th = ROUTE.hours, k = errK();
  g.clearRect(0, 0, W, H);
  rr(g, 0, 0, W, H, 14); g.fillStyle = 'rgba(8,13,24,.86)'; g.fill();
  // Massstab: grösster Fehler über den ganzen Flug
  let mx = 0.5; const N = 120, curves = [];
  for (let i = 0; i < 3; i++) if (S.show[i]) { const p = []; for (let j = 0; j <= N; j++) { const t = j / N * Th, e = irsErr(i, t, k).r; mx = Math.max(mx, e); p.push(e); } curves.push([ECOL[i], p, 1.6]); }
  if (S.mix) { const p = []; for (let j = 0; j <= N; j++) { const e = mixErr(j / N * Th, k).r; mx = Math.max(mx, e); p.push(e); } curves.push([MIXC, p, 2.4]); }
  if (S.gnss) { const p = []; for (let j = 0; j <= N; j++) p.push(hybErr(j / N * Th, k, S.outage ? OUTAGE : null).r); curves.push([HYBC, p, 2.6]); }
  const step = mx > 8 ? 4 : mx > 4 ? 2 : mx > 2 ? 1 : 0.5; mx = Math.ceil(mx / step) * step;
  const X = t => x0 + (x1 - x0) * t / Th, Yv = e => y1 - (y1 - y0) * e / mx;
  if (S.gnss && S.outage) { g.fillStyle = 'rgba(242,165,22,.16)'; g.fillRect(X(OUTAGE[0]), y0, X(OUTAGE[1]) - X(OUTAGE[0]), y1 - y0); g.fillStyle = '#f2a516'; g.font = '600 9px ' + FONT; g.textAlign = 'center'; g.fillText('GNSS lost', (X(OUTAGE[0]) + X(OUTAGE[1])) / 2, y0 + 10); }
  g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 1; g.fillStyle = '#a8b6ca'; g.font = '600 9.5px ' + FONT;
  for (let e = 0; e <= mx + 1e-9; e += step) { g.beginPath(); g.moveTo(x0, Yv(e)); g.lineTo(x1, Yv(e)); g.stroke(); g.textAlign = 'right'; g.fillText(e % 1 ? e.toFixed(1) : e.toFixed(0), x0 - 5, Yv(e) + 3); }
  g.textAlign = 'center';
  for (let h = 0; h <= Th; h += 1) { g.beginPath(); g.moveTo(X(h), y1); g.lineTo(X(h), y1 + 3); g.stroke(); g.fillText(h + ' h', X(h), y1 + 13); }
  g.textAlign = 'left'; g.fillStyle = '#e8eef7'; g.font = '700 10.5px ' + FONT; g.fillText('NM', 8, 14);
  for (const [c, p, w] of curves) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); p.forEach((e, j) => { const x = X(j / N * Th), y = Yv(Math.min(e, mx)); if (j) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke(); }
  // jetzt
  g.strokeStyle = '#fff'; g.lineWidth = 1.2; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(X(S.ft), y0); g.lineTo(X(S.ft), y1); g.stroke(); g.setLineDash([]);
  // Schuler-Periode markieren, wenn nur der Beschleunigungsfehler wirkt
  if (S.err === 'bias') { g.fillStyle = '#d7f0ff'; g.font = '600 9px ' + FONT; g.textAlign = 'center'; for (let n = 1; n * 84.4 / 60 < Th; n++) { const x = X(n * 84.4 / 60); g.fillText(Math.round(n * 84.4) + ' min', x, y0 - 4); g.strokeStyle = 'rgba(215,240,255,.35)'; g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke(); } }
}
