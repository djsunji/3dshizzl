// Anzeigen: Fahrtmesser und Werte oben rechts, Ansage oben links, Urteil, Balkengrafik, Rechnung Schritt für Schritt und
// der Ausschnitt aus der Handbuchtabelle im Menü.
function setOut(id, v) { const e = typeof id === 'string' ? $(id) : id; if (e && e.textContent !== v) e.textContent = v; }
function setHtml(id, v) { const e = $(id); if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }
const FNT = (w, s) => `${w} ${s}px Inter, system-ui, sans-serif`;
const hudCv = $('#hudCv');
function drawHud() {
  const g = hudCv.getContext('2d'), W = hudCv.width, H = hudCv.height, s = cur; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0b111c'; g.fillRect(0, 0, W, H); if (!s) return;
  const cx = 92, cy = 95, A = v => (v - 40) / 125 * 5.2 + 0.35 - Math.PI / 2, arc = (u, v, r, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(cx, cy, r, A(u), A(v)); g.stroke(); };
  g.fillStyle = '#05080d'; g.beginPath(); g.arc(cx, cy, 84, 0, TAU); g.fill(); arc(48, 129, 80, 6, '#2fbf5b'); arc(129, 163, 80, 6, '#f2c14a'); arc(40, 85, 72, 4, '#fff');
  g.strokeStyle = g.fillStyle = '#eef2f6'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = FNT(700, 16); for (let v = 40; v <= 160; v += 10) { const a = A(v); g.lineWidth = v % 20 ? 1.5 : 3; g.beginPath(); g.moveTo(cx + Math.cos(a) * 65, cy + Math.sin(a) * 65); g.lineTo(cx + Math.cos(a) * 82, cy + Math.sin(a) * 82); g.stroke(); if (v % 20 === 0) g.fillText(v, cx + Math.cos(a) * 49, cy + Math.sin(a) * 49); }
  const bug = (v, c) => { const a = A(v); g.strokeStyle = c; g.lineWidth = 5; g.beginPath(); g.moveTo(cx + Math.cos(a) * 70, cy + Math.sin(a) * 70); g.lineTo(cx + Math.cos(a) * 86, cy + Math.sin(a) * 86); g.stroke(); }; if (RUN.kind === 'to') bug(RUN.S.vlof, '#22d3ee'); else bug(RUN.V.vref, '#22d3ee');
  const a = A(Math.max(33, s.v)); g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - Math.cos(a) * 14, cy - Math.sin(a) * 14); g.lineTo(cx + Math.cos(a) * 66, cy + Math.sin(a) * 66); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, 7, 0, TAU); g.fill();
  const rows = [['IAS', s.v < 33 ? '< 33 kt' : kt(s.v)], ['Ground', kt(s.gs / KT)], ['Distance', s.x < 0 ? '−' + fm(-s.x) : fm(s.x)], ['Height', s.h < 0.05 ? 'on ground' : Math.round(s.h / FT) + ' ft']];
  rows.forEach(([n, v], i) => { const y = 34 + i * 41; g.textAlign = 'left'; g.font = FNT(600, 15); g.fillStyle = '#9aa7b8'; g.fillText(n, 196, y); g.textAlign = 'right'; g.font = FNT(800, 18); g.fillStyle = '#eef2f6'; g.fillText(v, W - 12, y); });
}
/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null, e = null; if (RUN) for (const x of RUN.ev) if (x.t <= S.t + 1e-6 && S.t - x.t < 3.4) e = x;
  if (e) { const L = S.c.len; c = { go: ['blue', 'Full power'], half: S.go !== 'go' ? [e.v + 0.4 < RUN.need ? 'red' : 'green', e.v + 0.4 < RUN.need ? 'Too slow at half the runway: stop' : S.go === 'stopat' ? 'Stop: idle, brakes' : 'Speed is good: continue'] : null, lof: [e.x > L ? 'red' : 'blue', e.x > L ? 'Lift-off only beyond the end' : 'Lift-off'], screen: ['green', '50 ft: end of the take-off distance'], tree: [e.h < S.c.tree + 1.5 ? 'red' : 'green', e.h < S.c.tree + 1.5 ? 'Stopped here: would hit the trees' : 'Clear of the trees'],
      app: ['blue', 'Approach, full flap'], thr: ['blue', Math.round(50 + S.c.high) + ' ft over the threshold'], td: ['blue', 'Touch-down, brakes'], stopped: [e.x > L ? 'red' : 'green', e.x > L ? 'Stopped beyond the runway end' : 'Stopped'] }[e.k]; }
  callEl.classList.toggle('on', !!c); if (c) { const h = `<small>${S.mode === 'ld' ? 'Landing' : 'Take-off'}</small><b>${c[1]}</b>`; if (callEl._h !== h) { callEl._h = h; callEl.innerHTML = h; } callEl.className = 'on ' + c[0]; }
}
/* ---------- Urteil, Rechnung, Tabelle ---------- */
const KG = m => fmt(m) + ' kg', f2 = v => v.toFixed(2).replace(/0$/, '');
function drawChart(id) {
  const cvs = $(id), g = cvs.getContext('2d'), W = cvs.width, H = cvs.height, R = RUN.R, cs = getComputedStyle(document.documentElement), ink = cs.getPropertyValue('--ar-text').trim() || TH.ink, mut = cs.getPropertyValue('--ar-muted').trim() || TH.muted; g.clearRect(0, 0, W, H);
  const mx = Math.max(R.need, R.have, S.c.len + S.c.stop + S.c.clear) * 1.04, X = d => 16 + d / mx * (W - 32); g.textBaseline = 'middle';
  g.font = FNT(700, 21); g.fillStyle = ink; g.textAlign = 'left'; g.fillText('Needed', 16, 22); let x = 0; for (const s of R.seg) { g.fillStyle = C[s.k]; g.fillRect(X(x), 40, Math.max(1, X(x + s.d) - X(x) - 2), 44); x += s.d; } g.fillStyle = R.ok ? (isDark() ? '#3ccf7a' : C.ok) : (isDark() ? '#ff6b78' : C.bad); g.textAlign = 'right'; g.fillText(fm(R.need), W - 16, 22);
  const rows = RUN.kind === 'ld' ? [['LDA', R.have, R.need]] : R.checks.map(k => [k.n + (k.f === 1 ? '' : ' ÷ ' + k.f), k.have, k.need]); let y = 116;
  if (rows.length === 1) { g.fillStyle = ink; g.textAlign = 'left'; g.fillText(RUN.kind === 'ld' ? 'LDA' : 'TORA', 16, y); g.textAlign = 'right'; g.fillText(fm(R.have), W - 16, y); g.fillStyle = mut; g.globalAlpha = 0.45; g.fillRect(16, y + 16, X(R.have) - 16, 24); g.globalAlpha = 1; g.strokeStyle = ink; g.lineWidth = 3; g.setLineDash([7, 6]); g.beginPath(); g.moveTo(X(R.have), 34); g.lineTo(X(R.have), y - 14); g.moveTo(X(R.have), y + 14); g.lineTo(X(R.have), y + 44); g.stroke(); g.setLineDash([]); }
  else for (const k of R.checks) { const ok = k.need <= k.have + 0.5; g.font = FNT(700, 18); g.fillStyle = ink; g.textAlign = 'left'; g.fillText(k.n, 16, y); g.fillStyle = mut; g.globalAlpha = 0.35; g.fillRect(92, y - 12, (k.have / mx) * (W - 270), 24); g.globalAlpha = 1; g.fillStyle = ok ? C.ok : C.bad; g.fillRect(92, y - 5, (k.need / mx) * (W - 270), 10); g.textAlign = 'right'; g.fillStyle = ok ? (isDark() ? '#3ccf7a' : C.ok) : (isDark() ? '#ff6b78' : C.bad); g.fillText(`${fmt(k.need)} / ${fmt(k.have)} m`, W - 16, y); y += 38; }
}
function calcRows() {
  const c = S.c, R = RUN.R, r = [], ld = RUN.kind === 'ld', row = (n, s, v, k) => r.push(`<tr><td>${k ? `<i class="dot" style="background:${C[k]}"></i>` : ''}<b>${n}</b>${s ? `<small>${s}</small>` : ''}</td><td>${v}</td></tr>`);
  row('Handbook to 50 ft'.replace('to', ld ? 'from' : 'to'), `${KG(c.m)}, ${fmt(c.pa)} ft, ${c.oat} °C, paved, level, calm`, fm(R.tab), 'hb'); if (c.wind) row(c.wind > 0 ? 'Headwind × ' + f2(R.fw) : 'Tailwind × ' + f2(R.fw), `${Math.abs(c.wind)} kt reported, ${Math.abs(R.w)} kt counted`, fm(R.afm), 'wind');
  let d = R.afm; if (R.fs !== 1) { d *= R.fs; row((ld && R.fs === 1.6 ? 'Very short wet grass' : P.SURF[c.surf].n) + ' × ' + f2(R.fs), 'firm soil', fm(d), 'surf'); } else if (c.surf === 'pavedwet' && !ld) row('Wet paved × 1.0', 'no correction for take-off', fm(d));
  if (c.slope) { d *= R.fl; row(R.fl > 1 ? `${ld ? 'Downhill' : 'Uphill'} × ${f2(R.fl)}` : `${ld ? 'Uphill' : 'Downhill'}: no credit`, R.fl > 1 ? '5 % for each 1 %' : 'helps, but does not count', fm(d), 'slope'); }
  if (ld) { row('Margin ÷ 0.7', 'the landing must fit into 70 % of the LDA', fm(R.dry), 'safe'); if (R.fwet > 1) row('Wet runway × 1.15', '', fm(R.need), 'wet'); } else for (const k of R.checks) row(`Factor × ${k.f}`, `against the ${k.n} of ${fm(k.have)}`, fm(k.need), 'safe');
  return r.join('');
}
function pohTab() {
  const ld = S.mode === 'ld', A = ld ? P.LD : P.TO, r = clamp(S.c.pa / 1000, 0, 8), i = Math.min(7, Math.floor(r)), i0 = clamp(i - 1, 0, 5), c = clamp(S.c.oat / 10, 0, 4), j = Math.min(3, Math.floor(c)), on = (a, b) => (a === i || a === i + 1 && r > i) && (b === j || b === j + 1 && c > j);
  return `<tr><th>ft</th>${[0, 10, 20, 30, 40].map(t => `<th>${t} °C</th>`).join('')}</tr>` + [0, 1, 2, 3].map(k => `<tr><td>${i0 + k ? fmt((i0 + k) * 1000) : 'Sea level'}</td>${A[i0 + k].map((v, q) => `<td class="${on(i0 + k, q) ? 'hot' : ''}">${fmt(v[0])}<br><b>${fmt(v[1])}</b></td>`).join('')}</tr>`).join('');
}
function drawPanels() {
  if (!RUN) return; const ld = RUN.kind === 'ld', p = ld ? 'ld' : 'to', R = RUN.R, pan = $(`[data-panel=${p}]`); if (!pan || pan.hidden) return;
  const mm = P.maxMass(S.c, p), v = $(`#${p}Verdict`); v.className = 'verdict ' + (R.ok ? 'ok' : 'bad');
  setHtml(`#${p}Verdict`, `<b>${R.ok ? 'The runway is long enough' : 'The runway is too short'}</b>${R.ok ? `${fm(R.have - R.need)} to spare` : `${fm(R.need - R.have)} missing`}. ${mm >= P.M_MAX - 1 ? `Allowed up to the maximum mass of ${KG(P.M_MAX)}.` : mm ? `Allowed up to ${KG(Math.floor(mm))}.` : 'Not allowed at any useful mass.'}`);
  drawChart(`#${p}Cv`); setHtml(`#${p}Leg`, R.seg.map(s => `<span><i style="--c:${C[s.k]}"></i>${s.n}</span>`).join('')); setHtml(`#${p}Calc`, calcRows()); setHtml(`#${p}Poh`, pohTab());
}
