// Anzeigen im Bild (Steuer, Wendezeiger mit Kugel, Fahrt) und die Diagramme im Menü: Auftrieb und Widerstand über dem Anstellwinkel
// mit beiden Flügeln, Höhenverlust im Vergleich.
const GAUGE = (() => {
  const c = $('#dials'), g = c.getContext('2d'); let Z = 0, W = 0, H = 0; const r = Math.min(2, devicePixelRatio || 1);
  function size() { const z = phone() ? 76 : 116; if (z === Z) return; Z = z; W = z * 3 + 12; H = z; c.width = W * r; c.height = H * r; c.style.width = W + 'px'; c.style.height = H + 'px'; }
  // Steuer: Punkt = Steuerhorn (ziehen nach unten), Balken unten = Pedale, Säule rechts = Gas
  function sticks(s) {
    const q = s.x.c; g.save(); g.scale(Z / 244, Z / 244); g.fillStyle = '#0a0d11'; g.beginPath(); g.moveTo(26, 0); g.arcTo(244, 0, 244, 244, 26); g.arcTo(244, 244, 0, 244, 26); g.arcTo(0, 244, 0, 0, 26); g.arcTo(0, 0, 244, 0, 26); g.fill();
    g.strokeStyle = '#3a4656'; g.lineWidth = 3; g.strokeRect(24, 22, 150, 132); g.beginPath(); g.moveTo(99, 22); g.lineTo(99, 154); g.moveTo(24, 88); g.lineTo(174, 88); g.stroke(); g.fillStyle = '#8fa1b8'; g.font = '700 17px Inter,sans-serif'; g.textAlign = 'center'; g.fillText('PUSH', 99, 40); g.fillText('PULL', 99, 148);
    const x = 99 + q.ai * 62, y = 88 + q.el * 54; g.strokeStyle = '#38a3ff'; g.lineWidth = 7; g.beginPath(); g.moveTo(99, 88); g.lineTo(x, y); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 14, 0, TAU); g.fill();
    g.fillStyle = '#222b36'; g.fillRect(196, 22, 26, 132); const h = 132 * q.th; g.fillStyle = q.th > 0.05 ? '#ffb21e' : '#22c55e'; g.fillRect(196, 154 - Math.max(6, h), 26, Math.max(6, h)); g.fillStyle = '#8fa1b8'; g.font = '700 16px Inter,sans-serif'; g.fillText(q.th > 0.05 ? 'PWR' : 'IDLE', 209, 176);
    g.fillStyle = '#222b36'; g.fillRect(24, 190, 198, 24); g.fillStyle = Math.abs(q.ru) > 0.1 ? '#ffe14a' : '#8fa1b8'; const p = 123 + q.ru * 80; g.fillRect(p - 17, 185, 34, 34); g.fillStyle = '#8fa1b8'; g.font = '700 18px Inter,sans-serif'; g.fillText('L', 12, 209); g.fillText('R', 234, 209); g.font = '700 16px Inter,sans-serif'; g.fillText('PEDALS', 100, 178); g.restore();
  }
  const dial = (cx, title, lo, hi, v, txt, f, red) => { const R = Z / 2; g.save(); g.translate(cx, R); g.scale(R / 122, R / 122); g.fillStyle = '#0a0d11'; g.beginPath(); g.arc(0, 0, 122, 0, TAU); g.fill(); const A = q => (135 + clamp((q - lo) / (hi - lo), 0, 1) * 270) * DEG; f((a, b, col, w) => { g.strokeStyle = col; g.lineWidth = w || 14; g.beginPath(); g.arc(0, 0, 104, A(a), A(b)); g.stroke(); });
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#b9c6d6'; g.font = '700 21px Inter,sans-serif'; g.fillText(title, 0, 88); g.save(); g.rotate(A(v)); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-14, -6); g.lineTo(90, 0); g.lineTo(-14, 6); g.fill(); g.restore(); g.fillStyle = '#0a0d11'; g.beginPath(); g.arc(0, 0, 47, 0, TAU); g.fill(); g.fillStyle = red ? '#ff7a85' : '#fff'; g.font = '800 40px Inter,sans-serif'; g.fillText(txt, 0, 2); g.restore(); };
  return { draw() {
    if (!c.clientWidth && c.width > 1 && getComputedStyle(c.parentElement).display === 'none') return; size(); const cab = inCab(S.view) && !S.man; if (c._cab !== cab) { c._cab = cab; c.parentElement.classList.toggle('eng', cab); } const s = F[0], ias = iasKt(s); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H); sticks(s); g.save(); g.translate(Z * 1.5 + 6, Z / 2); TCI(g, s, Z / 2); g.restore();
    dial(Z * 2.5 + 12, 'KIAS', 30, 170, ias, Math.round(ias), arc => { arc(30, 170, '#2b3442'); arc(48, 129, '#2fbf5b'); arc(129, 163, '#f2c14a'); arc(163, 170, '#ff3b4a'); }, ias > 163);
  } };
})();
/* ---------- Diagramme ---------- */
const css = n => getComputedStyle(document.body).getPropertyValue(n).trim() || '#888';
function ctx(c, h) { const w = c.clientWidth || 320, r = Math.min(2, devicePixelRatio || 1); if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); c.style.height = h + 'px'; } const g = c.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); return { g, w, h }; }
// Auftriebs- und Widerstandsbeiwert über dem Anstellwinkel; Punkte = linker und rechter Flügel
function wingChart(c) {
  const { g, w, h } = ctx(c, Math.round((c.clientWidth || 320) / 1.5)), M = { l: 26, r: 8, t: 14, b: 26 }, X = a => M.l + clamp(a, -5, 90) / 95 * (w - M.l - M.r) + 5 / 95 * (w - M.l - M.r), Yc = v => h - M.b - v / 1.8 * (h - M.t - M.b), ink = css('--ar-text'), mu = css('--ar-muted'), bo = css('--ar-border');
  g.font = '600 10.5px Inter,sans-serif'; g.lineWidth = 1; g.strokeStyle = bo; g.fillStyle = mu; g.textAlign = 'right'; g.textBaseline = 'middle'; for (const v of [0, 0.5, 1, 1.5]) { g.beginPath(); g.moveTo(M.l, Yc(v)); g.lineTo(w - M.r, Yc(v)); g.stroke(); g.fillText(v, M.l - 5, Yc(v)); } g.textAlign = 'center'; g.textBaseline = 'top'; for (let a = 0; a <= 90; a += 15) g.fillText(a + '°', Math.min(X(a), w - 14), h - M.b + 5);
  g.fillStyle = 'rgba(224,54,75,.08)'; g.fillRect(X(16), M.t, X(90) - X(16), h - M.t - M.b); g.fillStyle = mu; g.textAlign = 'left'; g.fillText('stalled', X(16) + 5, M.t + 2);
  const line = (k, col) => { g.strokeStyle = col; g.lineWidth = 2.6; g.beginPath(); for (let a = -2; a <= 90; a += 1) { const v = airfoil(a * DEG)[k]; g.lineTo(X(a), Yc(clamp(v, 0, 1.8))); } g.stroke(); }; line('cl', '#16a34a'); line('cd', '#e8590c'); g.font = '700 11px Inter,sans-serif'; g.fillStyle = '#16a34a'; g.textAlign = 'left'; g.fillText('lift', X(62), Yc(airfoil(62 * DEG).cl) - 17); g.fillStyle = '#e8590c'; g.fillText('drag', X(66), Yc(airfoil(66 * DEG).cd) + 7);
  if (!F[0] || !AW.l) return; const om = F[0].l.om, dn = om < -15 ? 'l' : om > 15 ? 'r' : ''; for (const k of ['l', 'r']) { const q = AW[k], col = !dn ? '#8796ab' : k === dn ? '#e0364b' : '#2478c8'; for (const f of ['cl', 'cd']) { g.fillStyle = col; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(X(q.a), Yc(clamp(q[f], 0, 1.8)), 5.5, 0, TAU); g.fill(); g.stroke(); } }
}
// Höhenverlust: Balken nach unten, Linie bei 1,000 ft (Platzrunde)
function barChart(c) {
  const n = FL.length, { g, w, h } = ctx(c, 26 * n + 34), mx = Math.max(1200, ...FL.map(f => f.loss || f.top - look(lastOf(f)).ft)) * 1.05, X = v => 4 + v / mx * (w - 62), mu = css('--ar-muted'), ink = css('--ar-text');
  g.font = '600 11.5px Inter,sans-serif'; g.textBaseline = 'middle'; FL.forEach((f, i) => { const now = Math.max(0, f.top - (f.ev.level && S.t > f.ev.level ? f.ev.levFt : F[i] ? F[i].ft : f.top)), y = 6 + i * 26; g.globalAlpha = 0.22; g.fillStyle = f.col; g.fillRect(4, y, X(f.loss || f.top - look(lastOf(f)).ft) - 4, 19); g.globalAlpha = 1; g.fillRect(4, y, Math.max(1, X(now) - 4), 19); g.fillStyle = ink; g.textAlign = 'left'; g.fillText(f.loss ? f10(f.loss) + ' ft' : 'no recovery', X(f.loss || f.top - look(lastOf(f)).ft) + (f.loss ? 5 : -78), y + 10); });
  const x = X(1000); g.strokeStyle = mu; g.setLineDash([4, 3]); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, 2); g.lineTo(x, h - 24); g.stroke(); g.setLineDash([]); g.fillStyle = mu; g.textAlign = 'center'; g.fillText('circuit height 1,000 ft', clamp(x, 66, w - 66), h - 11);
}
const charts = () => $$('[data-chart]').forEach(c => { if (!c.clientWidth) return; if (c.dataset.chart === 'wing') { if (F[0]) wings(F[0]); wingChart(c); } else if (!S.man) barChart(c); });
