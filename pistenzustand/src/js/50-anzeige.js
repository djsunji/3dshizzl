// Anzeigen: Karte oben rechts (Fahrt, Code unter den Rädern, Verzögerung nach Anteilen), Ansage oben links, Menü mit Bericht,
// Tabellen, Grafiken und Ereignislisten.
function setOut(id, v) { const e = typeof id === 'string' ? $(id) : id; if (e && e.textContent !== v) e.textContent = v; }
function setHtml(id, v) { const e = typeof id === 'string' ? $(id) : id; if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement);
  return { g, ink: cs.getPropertyValue('--ar-text').trim() || TH.ink, muted: cs.getPropertyValue('--ar-muted').trim() || TH.muted, grid: cs.getPropertyValue('--ar-border').trim() || TH.grid }; }
const FNT = (w, s) => `${w} ${s}px Inter, system-ui, sans-serif`;
const BA_S = ['Less than poor', 'Poor', 'Medium to poor', 'Medium', 'Good to medium', 'Good', 'Dry'];
const contName = k => P.CONT[k].n;

/* ---------- Karte oben rechts ---------- */
const hudCv = $('#hudCv');
function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function codeBox(g, x, y, w, h, c, small) {
  g.fillStyle = codeC(c); rrect(g, x, y, w, h, 10); g.fill();
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = FNT(800, h * 0.52); g.fillText(c, x + w / 2, y + h * (small ? 0.4 : 0.42));
  if (small) { g.font = FNT(600, Math.min(13, h * 0.2)); g.fillText(small, x + w / 2, y + h * 0.8); }
}
function drawHud() {
  const g = hudCv.getContext('2d'), W = hudCv.width, H = hudCv.height, s = cur; g.clearRect(0, 0, W, H);
  g.fillStyle = '#0b111c'; g.fillRect(0, 0, W, H);
  if (!RUN) return;
  const rw = P.runway(S.th, S.oat);
  if (parked()) {
    const nm = RUN.kind === 'wx' ? STAGES[S.stage].n : (PRE[S.pre] && JSON.stringify(PRE[S.pre].th) === JSON.stringify(S.th) ? PRE[S.pre].n : 'Your runway');
    g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.font = FNT(800, 24); g.fillText(nm, 16, 36);
    g.fillStyle = '#9fb0c6'; g.font = FNT(600, 16); g.fillText(`${S.oat > 0 ? '+' : ''}${S.oat} °C · ${rw.state}`, 16, 60);
    const bw = (W - 32 - 20) / 3; rw.th.forEach((t, i) => codeBox(g, 16 + i * (bw + 10), 78, bw, 96, t.c, ['Touch-down', 'Middle', 'Far end'][i]));
    g.fillStyle = '#9fb0c6'; g.font = FNT(600, 13); g.textAlign = 'left'; g.fillText('RWYCC per third, landing on 27', 16, 196);
    g.fillStyle = '#e8eef7'; g.font = '600 13px ui-monospace, Menlo, monospace'; const t = rw.rcr; g.fillText(t.length > 46 ? t.slice(0, 45) + '…' : t, 16, 226);
    return;
  }
  if (!s) return;
  // Fahrt
  g.fillStyle = '#9fb0c6'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.font = FNT(700, 13); g.fillText('GROUND SPEED', 16, 26);
  const gsT = String(Math.round((s.gs || 0) / KT)); g.fillStyle = '#fff'; g.font = FNT(800, 40); g.fillText(gsT, 16, 70); const gw = g.measureText(gsT).width; g.font = FNT(700, 16); g.fillStyle = '#9fb0c6'; g.fillText('kt', 16 + gw + 6, 70);
  // Code des Drittels unter den Rädern
  const ti = clamp(Math.floor(s.x / L3), 0, 2), t = rw.th[ti];
  codeBox(g, W - 128, 12, 112, 70, t.c, BA_S[t.c]);
  g.fillStyle = '#9fb0c6'; g.font = FNT(600, 12); g.textAlign = 'right'; g.fillText(s.h > 0.05 ? 'first third' : ['first third', 'middle third', 'last third'][ti], W - 132, 26);
  // Verzögerung nach Anteilen (m/s²), Ziel des Autobrake
  const y0 = 108, bx = 16, bw = W - 32, sc = bw / 4.2;
  g.fillStyle = '#9fb0c6'; g.textAlign = 'left'; g.font = FNT(700, 13); g.fillText('DECELERATION  m/s²', bx, y0 - 8);
  g.fillStyle = '#1b2433'; rrect(g, bx, y0, bw, 28, 7); g.fill();
  let x = bx; const parts = [['ab', C.brk], ['ar', C.rev], ['ad', C.drag], ['adp', C.disp]];
  g.save(); rrect(g, bx, y0, bw, 28, 7); g.clip();
  for (const [k, c] of parts) { const w = Math.max(0, (s[k] || 0) * sc); g.fillStyle = c; g.fillRect(x, y0, w, 28); x += w; }
  g.restore();
  if (RUN.kind === 'ldg' && S.ab !== 'max' && s.h < 0.05) { const xa = bx + P.AB[S.ab] * sc; g.strokeStyle = '#fff'; g.lineWidth = 2; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(xa, y0 - 4); g.lineTo(xa, y0 + 32); g.stroke(); g.setLineDash([]); }
  g.font = FNT(600, 12); let lx = bx; for (const [n, c] of [['Brakes', C.brk], ['Reverse', C.rev], ['Drag', C.drag], ['Spray drag', C.disp]]) { g.fillStyle = c; g.fillRect(lx, y0 + 40, 10, 10); g.fillStyle = '#c9d4e3'; g.fillText(n, lx + 14, y0 + 49); lx += g.measureText(n).width + 30; }
  // Reibung und Aquaplaning
  g.fillStyle = '#9fb0c6'; g.font = FNT(600, 13); g.fillText(s.h > 0.05 ? 'In the air' : `Tyre friction μ ${(s.mu || 0).toFixed(2)}`, bx, 190);
  if (s.aq > 0.5) { g.fillStyle = '#e0364b'; rrect(g, bx, 202, bw, 34, 8); g.fill(); g.fillStyle = '#fff'; g.font = FNT(800, 15); g.textAlign = 'center'; g.fillText('AQUAPLANING · brakes do not work', W / 2, 224); }
  else if (s.h < 0.05 && (s.ab || 0) > 0.05 && s.mu * P.G * 0.99 <= s.ab + 0.02) { g.fillStyle = '#e8a10c'; g.font = FNT(700, 13); g.textAlign = 'left'; g.fillText('Antiskid working: brakes at the friction limit', bx, 222); }
}

/* ---------- Ansage ---------- */
const callEl = $('#call');
function updCall() {
  let c = null;
  if (RUN && RUN.kind === 'wx') { const st = STAGES[S.stage]; c = { k: 'blue', s: `${S.stage + 1} of ${STAGES.length}`, b: st.n }; }
  else if (RUN && RUN.kind !== 'still') {
    let e = null; for (const x of RUN.E) if (x.t <= S.t + 1e-6 && S.t - x.t < 3.5) e = x;
    if (e) { const say = { thr: '50 ft over the threshold', td: 'Touch-down: spoilers, brakes' + (S.rev !== 'none' ? ', reverse' : ''), aq: 'Aquaplaning: the tyres ride on the water', aqEnd: 'Tyres grip again', spin: 'Wheels spin up late',
        rev70: '70 kt: reverse to idle', drift: 'Sliding sideways', fix: 'Idle reverse, brakes off: grip returns', v1: 'Stop! Thrust idle, brakes, reverse', vr: '"Rotate"', lof: 'Lift-off' }[e.k] || e.b;
      c = { k: e.c === 'red' ? 'red' : e.c === 'grn' ? 'green' : 'blue', s: RUN.kind === 'ldg' ? 'Landing' : 'Take-off', b: say }; }
  }
  const key = c ? c.k + c.b + c.s : ''; if (callEl._k === key) return; callEl._k = key;
  callEl.className = c ? 'on ' + c.k : ''; callEl.innerHTML = c ? `<small>${c.s}</small><b>${c.b}</b>` : '';
}

/* ---------- Menü: Piste ---------- */
function rwyPanel() {
  const rw = P.runway(S.th, S.oat);
  setOut('#rcr', 'RWY ' + rw.rcr);
  setHtml('#thTab', '<tr><th>Third (landing on 27)</th><th>RWYCC</th><th>Braking action</th></tr>' + rw.th.map((t, i) =>
    `<tr><td><b>${['First third', 'Middle third', 'Last third'][i]}</b><small>${t.k === 'dry' ? 'Dry' : contName(t.k)}${t.k !== 'dry' ? ' · ' + t.cov + ' %' : ''}${t.d ? ' · ' + t.d + ' mm' : ''}</small></td><td><span class="cc c${t.c}">${t.c}</span></td><td>${BA_S[t.c]}</td></tr>`).join(''));
  const v = $('#rwVerdict');
  v.className = 'verdict ' + (rw.worst === 0 ? 'bad' : rw.state === 'contaminated' ? 'warn' : 'ok');
  setHtml(v, rw.worst === 0 ? '<b>RWYCC 0: no operations</b>Braking action less than poor. The runway stays closed until it is treated.' :
    rw.state === 'contaminated' ? `<b>Contaminated runway</b>${Math.round(rw.area)} % of the surface is covered (more than 25 %). Contaminated performance data and limits apply.` :
    rw.state === 'wet' ? `<b>Wet runway</b>${rw.area > 0 ? Math.round(rw.area) + ' % covered: not more than 25 %, so not contaminated. ' : ''}Wet performance data apply.` : '<b>Dry runway</b>RWYCC 6: no report of contaminants.');
  // Stufen der Wetterfolge
  $$('#stList .ev').forEach((b, i) => b.classList.toggle('now', S.mode === 'wx' && S.stage === i));
  // Editor
  S.th.forEach((t, i) => { const e = $(`.thEd[data-i="${i}"]`); if (!e) return;
    const sel = e.querySelector('select'); if (sel.value !== t.k) sel.value = t.k;
    const dp = P.CONT[t.k].dp, ds = e.querySelector('.dSl'), dr = e.querySelector('.drow'); dr.hidden = !dp; ds.hidden = !dp; if (dp && +ds.value !== (t.d || 0)) ds.value = t.d || 0; setOut(e.querySelector('.dOut'), (t.d || 0) + ' mm');
    e.querySelectorAll('[data-cov]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.cov === (t.cov == null ? 100 : t.cov)))); e.querySelector('.ar-seg').hidden = t.k === 'dry'; });
  $('#oatSl').value = S.oat; setOut('#oatOut', (S.oat > 0 ? '+' : '') + S.oat + ' °C');
  $$('#mxTab tr[data-c]').forEach(r => r.classList.toggle('now', rw.th.some(t => t.c === +r.dataset.c)));
}
function buildMatrix() {
  const M = [[6, 'Dry', '—'], [5, 'Frost · wet (incl. damp, water up to 3 mm) · slush, dry or wet snow up to 3 mm', 'Good'], [4, 'Compacted snow at or below −15 °C', 'Good to medium'],
    [3, 'Slippery wet · dry or wet snow over 3 mm · compacted snow above −15 °C · snow on compacted snow', 'Medium'], [2, 'Standing water or slush over 3 mm', 'Medium to poor'], [1, 'Ice', 'Poor'],
    [0, 'Wet ice · water on compacted snow · snow on ice', 'Less than poor']];
  setHtml('#mxTab', '<tr><th>RWYCC</th><th>Surface</th><th>Braking</th></tr>' + M.map(([c, s, b]) => `<tr data-c="${c}"><td><span class="cc c${c}">${c}</span></td><td style="white-space:normal;text-align:left">${s}</td><td style="white-space:normal">${b}</td></tr>`).join(''));
  $('#stList').innerHTML = STAGES.map((s, i) => { const rw = P.runway(s.th, s.oat); return `<button type="button" class="ev" data-st="${i}"><span>${rw.th.map(t => t.c).join('/')}</span><b>${s.n}</b><small>${s.s}</small></button>`; }).join('');
}

/* ---------- Menü: Landung ---------- */
function ldgPanel() {
  if (!RUN || RUN.kind !== 'ldg') return;
  const L = RUN.L, r = RUN.rules, st = RUN.E.find(e => e.k === 'stopped'), ok = st.x <= DL.lda && !L.exc, v = $('#ldVerdict');
  v.className = 'verdict ' + (L.rw.worst === 0 ? 'bad' : ok ? 'ok' : 'bad');
  const xwOver = Math.abs(S.xw) > L.xwLim;
  setHtml(v, L.rw.worst === 0 ? `<b>RWYCC 0: landing not allowed</b>Here it took ${fm(st.x)}${st.x > DL.lda ? ', beyond the end of the runway' : ''}.` :
    `<b>${ok ? 'Stopped on the runway' : L.exc ? 'Left the runway sideways' : 'Overrun'}: ${fm(st.x)}</b>${ok ? fmt(DL.lda - st.x) + ' m to spare. ' : ''}${L.AQ.length ? 'Aquaplaning for ' + fm(L.AQ[0][1] - L.AQ[0][0]) + '. ' : ''}${xwOver ? `Crosswind ${Math.abs(S.xw)} kt is above the limit of ${L.xwLim} kt for RWYCC ${L.rw.worst}.` : ''}`);
  const LDA = DL.lda, row = (n, sm, val, c) => `<tr${c ? ` class="${c}"` : ''}><td><b>${n}</b><small>${sm}</small></td><td><b>${val == null ? '—' : fm(val)}</b></td><td class="${val == null ? '' : val <= LDA ? 'ok' : 'bad'}">${val == null ? '' : val <= LDA ? 'fits' : 'too long'}</td></tr>`;
  setHtml('#ldTab', `<tr><th>Distance</th><th>m</th><th>LDA ${fmt(LDA)} m</th></tr>` +
    row('This landing', `Autobrake ${S.ab === 'max' ? 'off, full manual' : S.ab.toUpperCase()}, reverse ${S.rev}`, st.x) +
    row('At time of arrival + 15 %', 'For the reported RWYCC, with the reverse you use', r.fald, 'now') +
    row('Dispatch: dry', `Demonstrated ${fmt(r.demo)} m ÷ 0.6`, r.reqDry) + row('Dispatch: wet', 'Dry × 1.15', r.reqWet) +
    row('Dispatch: contaminated', r.cont ? `Larger of wet and ${fmt(r.cont)} m × 1.15` : 'Not contaminated', r.reqCont));
  drawLdg(r, st.x);
  const tdgs = L.gsTd;
  setHtml('#aqTab', `<tr><th>Tyres at ${S.psi} psi</th><th>kt</th></tr><tr><td><b>Rotating tyre</b><small>9 × √${S.psi}</small></td><td><b>${Math.round(P.vpRot(S.psi))}</b></td></tr><tr><td><b>Tyre not yet turning</b><small>7.7 × √${S.psi}, at touch-down</small></td><td><b>${Math.round(P.vpNon(S.psi))}</b></td></tr><tr class="now"><td><b>Touch-down ground speed</b><small>${S.wind > 0 ? S.wind + ' kt headwind' : S.wind < 0 ? -S.wind + ' kt tailwind' : 'calm'}</small></td><td class="${tdgs > P.vpNon(S.psi) ? 'bad' : 'ok'}"><b>${Math.round(tdgs)}</b></td></tr>`);
  setHtml('#xwTab', '<tr><th>RWYCC</th><th>Braking action</th><th>Max crosswind</th></tr>' + [6, 5, 4, 3, 2, 1, 0].map(c => `<tr class="${c === L.rw.worst ? 'now' : ''}"><td><span class="cc c${c}">${c}</span></td><td>${BA_S[c]}</td><td><b>${c ? P.XWIND[c] + ' kt' : 'no ops'}</b></td></tr>`).join(''));
}
function drawLdg(r, now) {
  const cvs = $('#ldCv'), { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, L0 = 190, Rr = W - 20, max = Math.max(3200, now + 200, r.fald + 200, (r.reqCont || 0) + 200), X = m => L0 + (Rr - L0) * Math.min(m, max) / max;
  const rows = [['This landing', now, '#d6246e'], ['Arrival + 15 %', r.fald, '#0e9f9a'], ['Dispatch dry', r.reqDry, '#7a8aa0'], ['Dispatch wet', r.reqWet, '#1d6fe0'], ['Dispatch contam.', r.reqCont, '#e8590c']];
  const rh = (H - 40) / rows.length;
  g.font = FNT(600, 20); g.textBaseline = 'middle';
  rows.forEach(([n, v, c], i) => { const y = 14 + i * rh + rh / 2; g.fillStyle = ink; g.textAlign = 'right'; g.fillText(n, L0 - 12, y); if (v == null) { g.fillStyle = muted; g.textAlign = 'left'; g.fillText('not needed', L0 + 6, y); return; }
    g.fillStyle = c; rrect(g, L0, y - rh * 0.3, X(v) - L0, rh * 0.6, 6); g.fill(); g.fillStyle = v > DL.lda ? '#e0364b' : ink; g.textAlign = 'left'; const tx = fmt(v); const xx = X(v) + 8; if (xx + 70 < W) g.fillText(tx, xx, y); else { g.fillStyle = '#fff'; g.textAlign = 'right'; g.fillText(tx, X(v) - 8, y); } });
  const xl = X(DL.lda); g.strokeStyle = C.lda; g.lineWidth = 3; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(xl, 6); g.lineTo(xl, H - 24); g.stroke(); g.setLineDash([]);
  g.fillStyle = C.lda; g.textAlign = 'center'; g.font = FNT(700, 18); g.fillText('LDA ' + fmt(DL.lda) + ' m', Math.min(xl, W - 80), H - 10);
}

/* ---------- Menü: Start ---------- */
function toPanel() {
  if (!RUN || RUN.kind !== 'to') return;
  const TO = RUN.TO, v = $('#toVerdict'), go = S.toc === 'go';
  const ok = !TO.lim && TO.rw.worst > 0 && (go ? TO.tod <= DL.toda : TO.ab.asd <= DL.asda);
  v.className = 'verdict ' + (ok ? 'ok' : 'bad');
  setHtml(v, TO.rw.worst === 0 ? '<b>RWYCC 0: no take-off</b>Braking action less than poor.' : TO.lim ? '<b>Too deep for take-off</b>More than 12.7 mm of water or slush (or too much snow): beyond the limits of most flight manuals.' :
    `<b>${go ? 'Take-off distance ' + fm(TO.tod) : 'Stopped after ' + fm(TO.ab.x)}</b>${go ? 'End at 15 ft (35 ft dry) within the TODA.' : `ASD with 2 s at V1: ${fm(TO.ab.asd)} ${TO.ab.asd <= DL.asda ? '≤' : '>'} ASDA.`}`);
  const dry = P.takeoff({ m: S.tom, th: PRE.dry.th, oat: S.oat, wind: S.wind, psi: S.psi });
  const tr2 = (n, a, b, c) => `<tr><td><b>${n}</b></td><td>${a}</td><td class="${c || ''}"><b>${b}</b></td></tr>`;
  setHtml('#toTab', '<tr><th></th><th>Dry</th><th>This runway</th></tr>' + tr2('Ground run to lift-off', fm(dry.go.x), fm(TO.go.x)) + tr2('Highest V1 that still stops', kt(dry.v1max), kt(TO.v1max), TO.v1max < dry.v1max - 1 ? 'bad' : '') +
    tr2('V1 used', kt(dry.v1), kt(TO.v1)) + tr2('Accelerate-stop distance', fm(dry.ab.asd), fm(TO.ab.asd), TO.ab.asd > DL.asda ? 'bad' : '') + tr2('Aquaplaning (rotating tyre)', '—', P.deep(S.th[0]) || P.deep(S.th[1]) || P.deep(S.th[2]) ? kt(TO.vRotKt) : '—'));
  drawTo(dry, TO);
}
function drawTo(dry, TO) {
  const cvs = $('#toCv'), { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, L0 = 60, B = H - 44, Tp = 16, xm = 3000, vm = 170, X = m => L0 + (W - 20 - L0) * m / xm, Y = v => B - (B - Tp) * v / vm;
  g.strokeStyle = grid; g.lineWidth = 1; g.font = FNT(500, 17); g.fillStyle = muted; g.textAlign = 'right'; g.textBaseline = 'middle';
  for (let v = 0; v <= vm; v += 40) { g.beginPath(); g.moveTo(L0, Y(v)); g.lineTo(W - 20, Y(v)); g.stroke(); g.fillText(v, L0 - 8, Y(v)); }
  g.textAlign = 'center'; g.textBaseline = 'top'; for (let m = 0; m <= xm; m += 500) g.fillText(m, X(m), B + 6);
  g.fillText('metres from the start · speed in kt', (L0 + W) / 2, B + 24);
  const line = (tr, c, dash, w) => { g.strokeStyle = c; g.lineWidth = w || 3.5; g.setLineDash(dash || []); g.beginPath(); tr.forEach((s, i) => { const x = X(s.x), y = Y(s.v || 0); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); g.setLineDash([]); };
  line(dry.go.tr, '#9aa6b8', [7, 5], 2.5); line(dry.ab.tr, '#e0a0a8', [7, 5], 2.5);
  line(TO.go.tr, C.tod); line(TO.ab.tr, C.bad);
  g.strokeStyle = C.lda; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X(DL.asda), Tp); g.lineTo(X(DL.asda), B); g.stroke();
  g.fillStyle = C.lda; g.textAlign = 'right'; g.textBaseline = 'top'; g.font = FNT(700, 16); g.fillText('ASDA', X(DL.asda) - 6, Tp);
  if (P.deep(S.th[0]) || P.deep(S.th[1]) || P.deep(S.th[2])) { const y = Y(TO.vRotKt); g.strokeStyle = C.aq; g.setLineDash([4, 4]); g.lineWidth = 2; g.beginPath(); g.moveTo(L0, y); g.lineTo(W - 20, y); g.stroke(); g.setLineDash([]); g.fillStyle = C.aq; g.textAlign = 'left'; g.textBaseline = 'bottom'; g.fillText('9 √p aquaplaning', L0 + 6, y - 3); }
}

/* ---------- Ereignisse ---------- */
function evList(el, E) {
  el.innerHTML = E.map(e => `<button type="button" class="ev" data-t="${e.t}"><span>${Math.round(e.t)} s</span><b>${e.b}</b><small>${e.s || ''}</small></button>`).join('');
  el.querySelectorAll('.ev').forEach(b => b.addEventListener('click', () => { setTime(+b.dataset.t); S.play = true; syncUi(); }));
}
function markEv(el) { let last = null; el.querySelectorAll('.ev').forEach(b => { b.classList.remove('now'); if (+b.dataset.t <= S.t + 1e-6) last = b; }); if (last) last.classList.add('now'); }
