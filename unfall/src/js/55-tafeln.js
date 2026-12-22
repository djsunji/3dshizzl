// Tafeln im Menü und in den Lektionen: Datenschrieb, Abschrift, Uhrenabgleich, Pistenbalken, Einstufung, Fristen.
const cssv = n => getComputedStyle(document.body).getPropertyValue(n).trim() || '#888';
const setHtml = (el, h) => { el = typeof el === 'string' ? $(el) : el; if (el && el._h !== h) { el._h = h; el.innerHTML = h; } };
const setOut = (id, v) => { const e = $(id); if (e && e.textContent !== v) e.textContent = v; };
const box3 = (b, s, bad) => `<div class="${bad ? 'bad' : ''}"><b>${b}</b><small>${s}</small></div>`, note = (t, x, c) => `<div class="stg" style="--c:${c}"><b>${t}</b><span>${x}</span></div>`;
const TR0 = 56, trX = (t, x0, x1) => x0 + (t - TR0) / (R.T - TR0) * (x1 - x0);
// Spuren des FDR von 56 s bis zum Ende; Balken unten: Schalter und Sendetaste
const TRACKS = [['Airspeed', 'kt', C.fdr, d => d.ias, 0, 200, 1.25], ['Radio height', 'ft', '#0fa38f', d => Math.min(d.ra, 250), 0, 330, 0.9], ['Vertical g', 'g', '#7c5ce0', d => d.nz, 0.4, 1.6, 0.9], ['Engine N1', '%', '#e8890c', d => d.n1, 0, 100, 0.9]], BARS = [['Spoilers', d => d.sp > 0.5, '#16a34a'], ['Brakes', d => d.br > 0.3, '#e0364b'], ['Reverse', d => d.rv > 0.4, '#e8890c']];
function cvFdr(c) {
  const g = c.getContext('2d'), w = c.width, h = c.height, x0 = 12, x1 = w - 12, tx = cssv('--ar-text'), mu = cssv('--ar-muted'), bo = cssv('--ar-border'); g.clearRect(0, 0, w, h); g.textBaseline = 'alphabetic';
  const bh = 27, H = h - 34 - BARS.length * bh, sum = TRACKS.reduce((a, t) => a + t[6], 0); let y = 4; const now = R.at(S.t);
  const vl = (t, col, lb, d) => { const x = trX(t, x0, x1); g.strokeStyle = col; g.lineWidth = 2; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(x, 4); g.lineTo(x, h - 28); g.stroke(); g.setLineDash([]); g.fillStyle = col; g.font = '700 17px ' + FONT; g.textAlign = d || 'center'; g.fillText(lb, x, h - 8); };
  for (const [n, u, col, f, a, b, k] of TRACKS) { const hh = H * k / sum, y0 = y + hh - 6, y1 = y + 25, Y = v => y0 - (clamp(v, a, b) - a) / (b - a) * (y0 - y1); g.strokeStyle = bo; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); g.stroke();
    g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); let p = 0; for (const d of R.D) { if (d.t < TR0) continue; const x = trX(d.t, x0, x1); g[p++ ? 'lineTo' : 'moveTo'](x, Y(f(d))); } g.stroke(); g.fillStyle = col; g.font = '700 18px ' + FONT; g.textAlign = 'left'; g.fillText(n, x0, y + 18); g.textAlign = 'right'; g.fillStyle = tx; const v = f(now); g.fillText((n === 'Radio height' && now.ra > 250 ? '> 250' : u === 'g' ? v.toFixed(2) : Math.round(v)) + ' ' + u, x1, y + 18); y += hh; }
  for (const [n, f, col] of BARS) { g.fillStyle = bo; g.fillRect(x0, y + 5, x1 - x0, bh - 9); g.fillStyle = col; let a = null; for (const d of R.D) { const on = d.t >= TR0 && f(d); if (on && a === null) a = d.t; if (a !== null && (!on || d === R.D[R.D.length - 1])) { g.fillRect(trX(a, x0, x1), y + 5, trX(d.t, x0, x1) - trX(a, x0, x1), bh - 9); a = null; } } g.font = '700 16px ' + FONT; g.textAlign = 'left'; g.fillStyle = tx; g.fillText(n, x0 + 6, y + 19); y += bh; }
  vl(R.tTd, mu, 'Touchdown'); if (R.tEnd) vl(R.tEnd, C.red, 'Runway end'); if (S.t >= TR0) { const x = trX(S.t, x0, x1); g.strokeStyle = tx; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h - 28); g.stroke(); }
}
// Uhrenabgleich: oben FDR (Sendetaste, Stoss beim Aufsetzen), unten CVR mit der eingestellten Verschiebung
const SYA = 22, SYB = 92, KEYC = [1, 0.7, 0.9, 0.4, 0.8, 1, 0.6, 0.9, 0.3, 0.8, 0.95, 0.5];
function cvSync(c) {
  const g = c.getContext('2d'), w = c.width, h = c.height, X = t => 12 + (t - SYA) / (SYB - SYA) * (w - 24), tx = cssv('--ar-text'), bo = cssv('--ar-border'), K = UN.keying(R)[0], d = S.off - UN.SHIFT, ok = Math.abs(d) < 0.35, m = h / 2; g.clearRect(0, 0, w, h); g.font = '700 18px ' + FONT; g.textAlign = 'left';
  g.fillStyle = C.fdr; g.fillText('FDR: transmit key and vertical g', 12, 22); g.fillStyle = C.cvr; g.fillText('CVR: sound', 12, m + 24); g.fillStyle = bo; g.fillRect(12, m, w - 24, 2);
  g.globalAlpha = 0.16; g.fillStyle = ok ? C.green : C.amber; g.fillRect(X(K[0]), 30, X(K[1]) - X(K[0]), h - 34); g.fillRect(X(R.tTd) - 3, 30, 10, h - 34); g.globalAlpha = 1;
  g.fillStyle = C.fdr; g.fillRect(X(K[0]), 40, X(K[1]) - X(K[0]), 22); g.strokeStyle = C.fdr; g.lineWidth = 3; g.beginPath(); let p = 0; for (const q of R.D) if (q.t >= SYA && q.t <= SYB) g[p++ ? 'lineTo' : 'moveTo'](X(q.t), m - 22 - (q.nz - 1) * 75); g.stroke();
  g.strokeStyle = C.cvr; g.lineWidth = 2.4; const bar = (t, a) => { const x = X(t + d); if (x < 12 || x > w - 12) return; g.beginPath(); g.moveTo(x, h - 40 - a); g.lineTo(x, h - 40 + a); g.stroke(); }; for (let t = SYA - 12; t < SYB + 12; t += 0.45) { let a = 2; if (t >= K[0] && t <= K[1]) a = 24 * KEYC[Math.floor((t - K[0]) / 0.45) % 12] + 4; const s = t - R.tTd; if (s >= 0 && s < 2.2) a = 32 * Math.exp(-s * 1.3) + 4; bar(t, a); }
  g.fillStyle = tx; g.font = '600 16px ' + FONT; g.textAlign = 'center'; g.fillText('radio call', X(K[0] + 1.9), 82); g.fillText('touchdown', X(R.tTd) - 6, 40);
}
// Pistenbalken: wo steht das Flugzeug?
function cvStop(c) {
  const g = c.getContext('2d'), w = c.width, h = c.height, X = x => 16 + (x + 1250) / 2800 * (w - 32), y = 58, tx = cssv('--ar-text'), mu = cssv('--ar-muted'); g.clearRect(0, 0, w, h); g.fillStyle = isDark() ? '#1e3a22' : '#cfe3c4'; g.fillRect(16, y - 16, w - 32, 62); g.fillStyle = '#4a515b'; g.fillRect(X(-1250), y - 8, X(1250) - X(-1250), 46); g.strokeStyle = '#fff'; g.lineWidth = 3; g.setLineDash([18, 14]); g.beginPath(); g.moveTo(X(-1200), y + 15); g.lineTo(X(1200), y + 15); g.stroke(); g.setLineDash([]);
  g.fillStyle = C.fdr; g.fillRect(X(R.xT), y + 7, X(Math.min(R.xStop, 1250)) - X(R.xT), 16); if (R.xStop > 1250) { g.fillStyle = C.red; g.fillRect(X(1250), y + 7, X(R.xStop) - X(1250), 16); }
  g.font = '700 19px ' + FONT; g.textAlign = 'center'; g.fillStyle = C.fdr; g.fillText('Touchdown ' + fmt(R.td) + ' m', Math.max(110, X(R.xT)), 28); g.fillStyle = R.over > 0 ? C.red : C.green; g.textAlign = 'right'; g.fillText(R.over > 0 ? 'Stops ' + fmt(R.over) + ' m beyond the end' : 'Stops ' + fmt(-R.over) + ' m before the end', w - 16, 28); g.fillStyle = mu; g.font = '600 17px ' + FONT; g.textAlign = 'left'; g.fillText('Runway 09, 2,500 m, wet', 16, h - 6);
}
// Fristen als Zeitachse
function cvTime(c) {
  const g = c.getContext('2d'), w = c.width, h = c.height, X = d => 26 + d / 480 * (w - 60), y = 74, tx = cssv('--ar-text'), mu = cssv('--ar-muted'); g.clearRect(0, 0, w, h); g.fillStyle = cssv('--ar-border'); g.fillRect(X(0), y - 3, X(480) - X(0), 6);
  const L = [[0, 'Day 0', 'Notification'], [30, '30 days', 'Preliminary'], [365, '12 months', 'Final report'], [455, '+ 90 days', 'Reply']]; L.forEach(([d, a, b], i) => { const x = X(d), al = i === 3 ? 'right' : i === 0 ? 'left' : i === 1 ? 'left' : 'center'; g.fillStyle = [C.red, C.amber, C.fdr, C.green][i]; g.beginPath(); g.arc(x, y, 11, 0, TAU); g.fill(); const lv = i ? 0 : -74, tx0 = al === 'left' ? x - 10 : al === 'right' ? w - 6 : x - 26; g.fillStyle = tx; g.textAlign = al; g.font = '700 19px ' + FONT; g.fillText(a, tx0, y + 36 + lv); g.fillStyle = mu; g.font = '600 18px ' + FONT; g.fillText(b, tx0, y + 58 + lv); });
}
const CVF = { fdr: cvFdr, sync: cvSync, stop: cvStop, time: cvTime };
const CVH = { fdr: [640, 560], sync: [640, 230], stop: [640, 128], time: [640, 146] };
function drawCv() { $$('canvas[data-cv]').forEach(c => { if (!c.offsetParent) return; const k = c.dataset.cv; if (!c._i) { c._i = 1; [c.width, c.height] = CVH[k]; if (k === 'fdr') { c.style.cursor = 'pointer'; const f = e => { const r = c.getBoundingClientRect(); act('t:' + clamp(TR0 + (e.clientX - r.left) / r.width * (R.T - TR0), 0, R.T).toFixed(1)); S.play = false; syncUi(); }; c.addEventListener('pointerdown', f); c.addEventListener('pointermove', e => { if (e.buttons) f(e); }); } } CVF[k](c); });
  $$('[data-syn]').forEach(e => { const d = S.off - UN.SHIFT, ok = Math.abs(d) < 0.35; setHtml(e, ok ? note('Synchronised', 'The radio call covers the transmit key, and the bang of the touchdown covers the g spike.', C.green) : note('Not yet', `The sound comes ${Math.abs(d).toFixed(1)} s too ${d < 0 ? 'early' : 'late'}.`, C.amber)); });
  $$('[data-off]').forEach(e => { if (!e._i) { e._i = 1; e.innerHTML = '<div class="slrow"><span>Shift of the CVR clock</span><output></output></div><input type="range" min="0" max="12" step="0.1" aria-label="Shift of the CVR clock">'; e.querySelector('input').addEventListener('input', q => { S.off = +q.target.value; changed(); }); } const i = e.querySelector('input'); if (document.activeElement !== i) i.value = S.off; setHtml(e.querySelector('output'), '+' + S.off.toFixed(1) + ' s'); });
}
/* ---------- Einstufung üben ---------- */
const QZ = { i: 0, right: 0, n: 0, pick: null };
function quizHtml() { const e = UN.EV[QZ.i], a = QZ.pick; return `<div class="card qz"><p class="q"><b>${e[0]}</b></p><div class="pick">${Object.keys(UN.KIND).map(k => `<button type="button" data-qz="${k}" ${a ? 'disabled' : ''} class="${a && k === e[1] ? 'ok' : a === k ? 'no' : ''}">${UN.KIND[k]}</button>`).join('')}</div>${a ? `<p><b>${a === e[1] ? 'Right.' : 'Not quite: ' + UN.KIND[e[1]] + '.'}</b> ${e[2]}</p><button type="button" class="btn prim wide" data-qz="next">Next case</button>` : ''}<small>Case ${QZ.i + 1} of ${UN.EV.length} · ${QZ.right} right</small></div>`; }
document.addEventListener('click', e => { const b = e.target.closest('[data-qz]'); if (!b) return; const v = b.dataset.qz; if (v === 'next') { QZ.i = (QZ.i + 1) % UN.EV.length; if (!QZ.i) QZ.right = 0; QZ.pick = null; } else if (!QZ.pick) { QZ.pick = v; if (v === UN.EV[QZ.i][1]) QZ.right++; } fillQz(); });
const fillQz = () => $$('[data-quiz]').forEach(e => setHtml(e, quizHtml()));
/* ---------- Abschrift ---------- */
const TRC = { 'HOT-1': C.fdr, 'HOT-2': '#0fa38f', CAM: C.grey, RDO: C.cvr };
function transHtml() { if (!accNow()) return '<p class="scrcap">The transcript belongs to the accident flight with all four factors.</p>'; const d = S.off - UN.SHIFT, now = sayAt(S.t); return UN.transcript(R).map(e => `<button type="button" class="ev${now && now[0] === e[0] ? ' now' : ''}" data-go="t:${Math.max(0, e[0] + d).toFixed(1)}"><span>${mmss(Math.max(0, e[0] + d))}</span><b>${e[2]}</b><small><i style="--c:${TRC[e[1]]}"></i>${e[1]} · ${e[3]}</small></button>`).join(''); }
