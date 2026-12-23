// Karte oben rechts, TAF als Text mit Urteil je Gruppe, Tabellen und Grafiken in den Reitern und Lektionen.
function setOut(sel, v) { const e = $(sel); if (e && e._v !== v) { e._v = v; e.textContent = v; } }
function setHtml(sel, v) { const e = $(sel); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }
const SGN = ok => ok ? '#16a34a' : '#e11d2e';
const RWA = 300;                                                           // Piste 30 in der Anflugszene
// Was gerade gilt
const curAp = () => APPR[S.ap], curNeed = () => need(curAp(), S.role, S.scheme);
const tafNow = () => { const T = TAFS[S.taf].T, a = assess(T, S.eta - 60, S.eta + 60, RWA), n = need(APPR.ils, 'altn', 'basic'), wind = a.xw > XLIM; return { T, a, n, wind, ok: meets(a, n) && !wind }; };
const mapOpt = () => ({ day: S.day, alts: S.alts, notam: S.notam, scheme: S.scheme });
const NUM = ['no alternate', 'one alternate', 'two alternates'];
function updHud() {
  const dot = c => $('#hudDot').style.setProperty('--c', c), row = (a, b, bad) => `<dt>${a}</dt><dd class="${bad === undefined ? '' : bad ? 'yes' : 'no'}">${b}</dd>`;
  if (S.mode === 'app') {
    const n = curNeed(), w = S, okC = w.ceil >= n.c, okV = w.vis >= n.v, ok = okC && okV; dot(SGN(ok)); setOut('#hudT', ok ? 'Good enough to plan' : 'Not good enough');
    setHtml('#hudBody', '<dl>' + (n.c ? row('Ceiling', cTxt(S.ceil), !okC) + row('needed', fmt(n.c) + ' ft') : '') + row('Visibility', vTxt(S.vis), !okV) + row('needed', fmt(n.v) + ' m') + '</dl>'); setOut('#hudCap', ROLE[S.role]); return;
  }
  if (S.mode === 'taf') {
    const w = sky(TAFS[S.taf].T, S.t), q = tafNow(); dot(SGN(q.ok)); setOut('#hudT', q.ok ? 'Usable as alternate' : 'Not usable');
    setHtml('#hudBody', `<div class="big">${hhmm(S.t)}<small>UTC</small></div><dl>` + row('Ceiling now', w.ceil > 4500 ? 'none low' : fmt(Math.round(w.ceil / 50) * 50) + ' ft') + row('Visibility now', w.vis >= 9900 ? '10 km' : fmt(Math.round(w.vis / 50) * 50) + ' m') + '</dl>'); setOut('#hudCap', Math.abs(S.t - S.eta) <= 60 ? 'Inside the window around ETA' : `ETA ${hhmm(S.eta)}, window ±1 h`); return;
  }
  if (S.show === 'toalt') { const e = TOA[S.eng]; dot('#16a34a'); setOut('#hudT', 'Take-off alternate'); setHtml('#hudBody', `<div class="big">${fmt(e[1])}<small>NM at most</small></div>`); setOut('#hudCap', e[2]); return; }
  if (S.show === 'era') { dot('#0d9488'); setOut('#hudT', 'Fuel ERA circle'); setHtml('#hudBody', `<dl>${row('Radius', fmt(ERAC.r) + ' NM')}${row('Centre', fmt(ERAC.back) + ' NM')}</dl>`); setOut('#hudCap', 'Centre: distance before Madrid'); return; }
  if (S.show === 'sat') { dot('#2f7de1'); setOut('#hudT', 'If GNSS fails'); setHtml('#hudBody', `<dl>${row('Madrid', 'ILS', false)}${row('Valladolid', 'satellite only', true)}</dl>`); setOut('#hudCap', 'One of the two must work without GNSS.'); return; }
  if (S.mode === 'quiz' && !S.done) { dot('#2f7de1'); setOut('#hudT', 'Your plan'); setHtml('#hudBody', `<div class="big">${S.alts.length}<small>chosen</small></div>`); setOut('#hudCap', S.alts.map(k => AD[k][2]).join(', ')); return; }
  if (S.fly) { const a = S.drop ? 1000 : 2500; dot('#16a34a'); setOut('#hudT', S.div && S.t > ETA ? 'Diverting to Bilbao' : 'Continue'); setHtml('#hudBody', `<dl>${row('Bilbao', fmt(a) + ' ft')}${row('to plan', '1,300 ft', a < 1300)}${row('to land', '900 ft', false)}</dl>`); setOut('#hudCap', hhmm(S.t) + ' UTC, in flight'); return; }
  const d = dispatch(mapOpt()); dot(SGN(d.ok)); setOut('#hudT', d.ok ? 'Ready to go' : 'Plan not allowed'); setHtml('#hudBody', `<dl>${row('Needed', d.need === 1 ? '1 alternate' : (d.need || 'no') + ' alternates')}${d.r.map(x => row(AD[x.k][2], x.ok ? 'usable' : 'not usable', !x.ok)).join('')}</dl>`); setOut('#hudCap', S.t > ETA && S.div ? 'Diverting to ' + AD[S.alts[0]][2] : hhmm(S.t) + ' UTC');
}
/* ---------- TAF als Text: blau zählt, grau zählt nicht ---------- */
const GST = { yes: ['counts', '#2f7de1'], no: ['disregarded', '#94a3b8'], out: ['outside', '#cbd5e1'] };
function tafBox(T, a) { return `<div class="taf">` + T.gr.map((g, i) => { const q = a.gr[i]; return `<div class="${q.st}" style="--c:${GST[q.st][1]}"><code>${g.txt}</code><small><b>${GST[q.st][0]}</b>${q.why ? ' · ' + q.why : ''}</small></div>`; }).join('') + '</div>'; }
const why1 = (a, n, wind) => { const L = []; if (n.c) L.push(`${a.ceil >= NONE ? '' : 'ceiling '}${cTxt(a.ceil)} (needed ${fmt(n.c)} ft)`); L.push(`visibility ${vTxt(a.vis)} (needed ${fmt(n.v)} m)`); if (wind) L.push(`${Math.round(a.xw)} kt across the runway (limit ${XLIM} kt)`); return L.join(', '); };
function minTable(hl) { const R = [['ILS, CAT I', APPR.ils], ['ILS on two runways', APPR.ils2], ['3D Type A, DH 270 ft', APPR.ilsA], ['Other Type A', APPR.rnp], ['Circling', APPR.circ]], f = m => `+${m[0]} ft<br>+${fmt(m[1])} m`;
  return `<table class="mt"><thead><tr><th></th><th>AMC6<br>basic</th><th>AMC8</th><th>AMC9</th></tr></thead><tbody>${R.map(r => `<tr><th>${r[0]}</th>${['basic', 'v8', 'v9'].map(s => `<td class="${hl && r[1] === curAp() && S.scheme === s ? 'on' : ''}">${f(margin(r[1], 'altn', s))}</td>`).join('')}</tr>`).join('')}</tbody></table>`; }

/* ---------- Grafiken ---------- */
function chartBase(cvs) {
  const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement), c = (n, d) => cs.getPropertyValue(n).trim() || d;
  return { g, W: cvs.width, H: cvs.height, ink: c('--ar-text', TH.ink), muted: c('--ar-muted', TH.muted), grid: c('--ar-border', TH.line) };
}
function axes(b, x, y, xl) {   // x, y: { a, b, ticks, f }
  const { g, W, H, muted, grid } = b, L = 78, R = W - 18, U = 20, B = H - 58, X = v => L + (R - L) * (v - x.a) / (x.b - x.a), Y = v => B - (B - U) * (v - y.a) / (y.b - y.a);
  g.font = '600 18px ' + FONT; g.fillStyle = muted; g.strokeStyle = grid; g.lineWidth = 1.5; g.textBaseline = 'middle'; g.textAlign = 'right';
  y.ticks.forEach(v => { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(R, Y(v)); g.stroke(); g.fillText(y.f(v), L - 8, Y(v)); }); g.textAlign = 'center'; x.ticks.forEach(v => g.fillText(x.f(v), X(v), B + 18)); g.fillText(xl, (L + R) / 2, H - 12);
  return { X, Y, L, R, U, B };
}
const line = (g, A, pts, c, w, dash) => { g.strokeStyle = c; g.lineWidth = w || 4; g.setLineDash(dash || []); g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](A.X(p[0]), A.Y(p[1]))); g.stroke(); g.setLineDash([]); };
const put = (b, s, x, y, c, al) => { const g = b.g; g.font = '700 18px ' + FONT; g.textAlign = al || 'left'; g.textBaseline = 'middle'; g.lineWidth = 5; g.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--ar-bg').trim() || '#fff'; g.lineJoin = 'round'; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y); };
const CHART = {
  // Untergrenze und Sicht über der Zeit: grau die Vorhersage, blau was für die Planung zählt, gelb die nötigen Werte
  taf(cvs) {
    const b = chartBase(cvs), { g, W, ink, muted, grid } = b, q = tafNow(), T0 = 420, T1 = 1020, L = 84, R = W - 16, X = t => L + (R - L) * (t - T0) / (T1 - T0);
    const P = [{ U: 34, B: 196, k: 'ceil', m: 3000, n: q.n.c, tk: [0, 1000, 2000, 3000], f: v => fmt(v), s: 'Ceiling, ft' }, { U: 244, B: 406, k: 'vis', m: 6000, n: q.n.v, tk: [0, 2000, 4000, 6000], f: v => v / 1000 + ' km', s: 'Visibility' }];
    P.forEach(p => {
      const Y = v => p.B - (p.B - p.U) * Math.sqrt(Math.min(v, p.m) / p.m); g.fillStyle = 'rgba(47,125,225,.13)'; g.fillRect(X(S.eta - 60), p.U, X(S.eta + 60) - X(S.eta - 60), p.B - p.U);
      g.font = '600 18px ' + FONT; g.textBaseline = 'middle'; g.textAlign = 'right'; g.lineWidth = 1.5; p.tk.forEach(v => { g.strokeStyle = grid; g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(R, Y(v)); g.stroke(); g.fillStyle = muted; g.fillText(p.f(v), L - 8, Y(v)); });
      const ln = (f, c, w, d) => { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(d || []); g.beginPath(); for (let t = T0; t <= T1; t += 2) g[t > T0 ? 'lineTo' : 'moveTo'](X(t), Y(f(t))); g.stroke(); g.setLineDash([]); };
      ln(t => sky(q.T, t)[p.k], muted, 2.5); ln(t => applied(q.T, t)[p.k], '#2f7de1', 5); ln(() => p.n, '#f5a60b', 4, [12, 8]); put(b, p.s, L + 4, p.U - 16, ink);
      g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); g.moveTo(X(clamp(S.mode === 'taf' ? S.t : S.eta, T0, T1)), p.U); g.lineTo(X(clamp(S.mode === 'taf' ? S.t : S.eta, T0, T1)), p.B); g.stroke();
    });
    g.fillStyle = muted; g.textAlign = 'center'; g.font = '600 18px ' + FONT; for (let t = 480; t <= 960; t += 120) g.fillText(hhmm(t), X(t), 426); put(b, 'ETA ±1 h', X(S.eta), 18, '#2f7de1', 'center');
  },
};
const CAP = { taf: 'Blue: what counts for planning. Grey: the weather as forecast. Yellow: needed.' };
const chartTag = k => `<canvas class="chart" data-ch="${k}" width="640" height="440" aria-label="${CAP[k]}"></canvas><p class="scrcap">${CAP[k]}</p>`;
