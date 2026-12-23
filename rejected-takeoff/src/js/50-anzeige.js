// Anzeigen: Karte oben rechts, Ansage, Menü «Stop» (Urteil, Kurve, Energie, Ablauf) und Menü «Brakes» (Temperaturverlauf nach dem Halt).
function setOut(id, v) { const e = typeof id === 'string' ? $(id) : id; if (e && e.textContent !== v) e.textContent = v; }
function setHtml(id, v) { const e = typeof id === 'string' ? $(id) : id; if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement);
  return { g, ink: cs.getPropertyValue('--ar-text').trim() || TH.ink, muted: cs.getPropertyValue('--ar-muted').trim() || TH.muted, grid: cs.getPropertyValue('--ar-border').trim() || TH.grid }; }
const FNT = (w, s) => `${w} ${s}px Inter, system-ui, sans-serif`;
const mmss = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
const r5 = m => fmt(Math.round(m / 5) * 5), MJ = j => Math.round(j / 1e6);

/* ---------- Karte oben rechts ---------- */
const hudCv = $('#hudCv'), H_OK = '#5fe39a', H_AM = '#ffb52e', H_BAD = '#ff7a85';
function drawHud() {
  const g = hudCv.getContext('2d'), W = hudCv.width, H = hudCv.height, s = cur.a, ph = phone(), F = RUN.a; g.fillStyle = '#0b111c'; g.fillRect(0, 0, W, H); if (!s) return; let rows, foot, ttl, few;
  if (S.mode === 'heat') {
    const h = cur.h; ttl = 'After the stop'; rows = [['Time since stop', `${Math.floor(S.hm)} min`], ['Brake discs', fmt(Math.round(h.T / 5) * 5) + ' °C'], ['Wheel at the plugs', Math.round(h.W) + ' °C', h.W > 160 ? H_AM : null], ['Shown in cockpit', Math.round(h.sen / 5) * 5 + ' °C', h.sen > RJ.HB.TO ? H_AM : null], ['Tyre pressure', Math.round(h.psi) + ' psi', h.melt ? H_BAD : null], ['Energy per brake', MJ(F.per) + ' MJ']]; few = [0, 1, 3];
    foot = h.melt ? ['Fuse plugs melted', H_BAD] : h.sen > RJ.HB.TO ? ['Over 300 °C: no take-off', H_AM] : RUN.H.sen > RJ.HB.TO && S.hm < RUN.H.tS ? ['Still heating up', H_AM] : ['Below 300 °C', H_OK];
  } else {
    const left = RW.L - s.x, a = RJ.evOf(F, 'act'), done = a && S.t >= a.t; ttl = done ? 'Rejected' : 'Take-off'; const hid = S.mode === 'decide' && !TR.done;
    rows = [['Speed', Math.round(s.v) + ' kt'], s.h > 1 ? ['Height', fmt(s.h / FT) + ' ft'] : [left < 0 ? 'Past the end' : 'Runway left', r5(Math.abs(left)) + ' m', left < 0 ? H_BAD : left < 300 && s.v > 30 ? H_AM : null], ['Acceleration', (Math.abs(s.a / KT) < 0.05 ? '' : s.a > 0 ? '+' : '−') + Math.abs(s.a / KT).toFixed(1) + ' kt/s', s.a < -0.3 ? H_AM : null]]; few = [0, 1, 2];
    if (S.view === 'energy') rows = [rows[0], ['Kinetic energy', MJ(0.5 * F.c.m * s.gs * s.gs) + ' MJ'], ['Into the brakes', MJ(s.Eb) + ' MJ'], ['Each of 4 brakes', (s.Eb / 4e6).toFixed(0) + ' MJ']];
    if (!hid) rows.push(['Brake discs', fmt(Math.round(s.T / 5) * 5) + ' °C', s.T > 600 ? H_AM : null]); rows.push(['Mass', tons(S.c.m) + ' t']); foot = [`V1 ${Math.round(P0.v1)}  ·  VR ${Math.round(P0.vr)}  ·  V2 ${Math.round(P0.v2)}`, '#e4ebf5'];
  }
  setOut('#hudT', ttl); const use = ph ? rows.filter((r, i) => few.includes(i)) : rows, rh = ph ? 62 : 39, f = ph ? 33 : 24;
  g.textBaseline = 'alphabetic'; use.forEach((r, i) => { const y = (ph ? 56 : 36) + i * rh; g.textAlign = 'left'; g.fillStyle = '#9fb0c6'; g.font = FNT(600, f - 2); g.fillText(r[0], 14, y, W * 0.52); g.textAlign = 'right'; g.fillStyle = r[2] || '#fff'; g.font = FNT(700, f); g.fillText(r[1], W - 14, y, W * 0.5); });
  g.fillStyle = '#1b2433'; g.fillRect(0, H - 60, W, 60); g.textAlign = 'center'; g.fillStyle = foot[1]; let z = ph ? 31 : 25; g.font = FNT(800, z); while (g.measureText(foot[0]).width > W - 20 && z > 14) g.font = FNT(800, --z); g.fillText(foot[0], W / 2, H - 21);
}

/* ---------- Ansage ---------- */
const callEl = $('#call');
const evCol = ev => /fire|config|jam/.test(ev) ? 'red' : 'amber';
const say = e => { const F = RUN.a, o = F.o; return { kt100: ['', '100 knots'], v1: ['blue', 'V1'], vr: ['', 'Rotate'], event: [evCol(o.ev), RJ.EV[o.ev].say], act: ['pink', 'STOP: thrust levers idle'], lof: ['green', 'Lift-off'], scr: ['green', '35 ft'], end: ['red', `Off the end at ${Math.round(e.gs || F.vEnd)} kt`], wreck: ['red', 'Off the end'], out: ['red', 'Past the end, still rolling'], stopped: F.off ? ['red', `Stopped ${r5(-F.left)} m past the end`] : ['green', `Stopped, ${r5(F.left)} m left`] }[e.k]; };
function updCall() {
  let e = null; if (S.mode !== 'heat' && S.view !== 'wheel') for (const x of RUN.a.ev) if (x.t <= S.t + 1e-6 && (S.t - x.t < 2.4 * Math.max(1, S.rate) || /stopped|out|wreck/.test(x.k)) && !(x.k === 'vr' && RUN.a.o.actT !== undefined && 0)) e = x;
  if (S.mode === 'decide' && TR.on && !TR.done && e && /act/.test(e.k)) e = null; const c = e && !(S.mode === 'decide' && TR.done && /stopped|out|wreck/.test(e.k)) ? say(e) : null, key = c ? c.join() : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<b>${c[1]}</b>` : '';
}

/* ---------- Menü «Stop» ---------- */
function verdict() {
  const F = RUN.a, o = F.o, c = F.c, a = RJ.evOf(F, 'act'), p = F.p;
  if (o.dec === 'go') { const e = RJ.evOf(F, 'event'); if (F.scr === null) return ['bad', 'Off the end, not flying', `The aircraft leaves the runway at ${Math.round(F.vEnd)} kt.`]; const m = RT.RWY.len + RT.RWY.clear - F.scr, ok = m >= 0; return [ok ? 'ok' : 'bad', ok ? 'It flies' : 'Too low at the end', `35 ft is reached ${m >= 0 ? r5(m) + ' m before' : r5(-m) + ' m after'} the end of the clearway.${e && e.v < p.v1 - 6 ? ' The failure came before V<sub>1</sub>, so the distance is not covered by the calculation.' : ''}`]; }
  if (!a) return ['ok', 'Normal take-off', 'Nothing happened, so there was nothing to decide.'];
  if (F.stop !== null && !F.off) return ['ok', `Stopped with ${r5(F.left)} m left`, `First action at ${Math.round(a.v)} kt, V<sub>1</sub> is ${Math.round(p.v1)} kt. The brakes took ${MJ(F.per)} MJ each.`];
  const w = `First action at ${Math.round(a.v)} kt, V<sub>1</sub> is ${Math.round(p.v1)} kt.`; return ['bad', F.stop !== null ? `Stopped ${r5(-F.left)} m past the end` : 'Not stopped after 300 m of overrun', `The aircraft crosses the runway end at ${Math.round(F.vEnd)} kt. ${w}`];
}
function drawStopChart(cvs) {
  const B = chartBase(cvs), { g, ink, muted, grid } = B, W = cvs.width, H = cvs.height, L = 74, R = W - 16, Tp = 36, Bo = H - 46, q = RJ.curves(S.c, S.o), p = RUN.a.p, x0 = RUN.a.x0, v0 = 40, v1 = Math.ceil(p.vr / 10) * 10 + 10, d1 = Math.max(RW.L + 420 - x0, 1800), X = v => L + (R - L) * (v - v0) / (v1 - v0), Y = d => Bo - (Bo - Tp) * clamp(d - x0, -50, d1 + 200) / d1;
  g.font = FNT(600, 17); g.lineWidth = 1; g.strokeStyle = grid; g.fillStyle = muted; g.textBaseline = 'middle'; g.textAlign = 'right'; const st = d1 > 2400 ? 1000 : 500; for (let d = 0; d <= d1; d += st) { g.beginPath(); g.moveTo(L, Y(x0 + d)); g.lineTo(R, Y(x0 + d)); g.stroke(); g.fillText(fmt(d), L - 8, Y(x0 + d)); } g.textAlign = 'center'; g.textBaseline = 'alphabetic'; for (let v = 40; v <= v1; v += 20) g.fillText(v, X(v), H - 20); g.textAlign = 'left'; g.fillText('m from the start of the run', 6, 20); g.textAlign = 'right'; g.fillText('speed at first action, kt', R, H - 2);
  g.fillStyle = 'rgba(255,181,46,.20)'; g.fillRect(L, Y(RJ.RESA[1]), R - L, Y(RJ.RESA[0]) - Y(RJ.RESA[1])); g.fillStyle = muted; g.textAlign = 'left'; g.font = FNT(600, 16); g.fillText('RESA', L + 8, (Y(RJ.RESA[0]) + Y(RJ.RESA[1])) / 2 + 6);
  g.save(); g.beginPath(); g.rect(L, Tp - 4, R - L, Bo - Tp + 8); g.clip(); const line = (P, c, w, d) => { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(d || []); g.beginPath(); P.forEach((z, i) => i ? g.lineTo(X(z[0]), Y(z[1])) : g.moveTo(X(z[0]), Y(z[1]))); g.stroke(); g.setLineDash([]); };
  line([[v0, RW.L], [v1, RW.L]], '#e0364b', 3); line([[p.v1, x0], [p.v1, x0 + d1 + 100]], ink, 2, [6, 6]); if (q.Go.length > 1) line(q.Go, '#1d6fe0', 3.5, [12, 7]); if (q.S.length > 1) line(q.S, '#d6246e', 4.5); g.restore();
  g.font = FNT(700, 17); g.fillStyle = '#e0364b'; g.textAlign = 'left'; g.fillText('Runway end', L + 8, Y(RW.L) + 20); g.fillStyle = ink; g.textAlign = 'right'; g.fillText('V1', X(p.v1) - 6, Bo - 8);
  const a = RJ.evOf(RUN.a, 'act'), e = RJ.evOf(RUN.a, 'event'), pt = a && S.mode !== 'decide' ? [a.v, RUN.a.stop === null ? RW.L + 400 : RUN.a.stop, RUN.a.stop !== null && !RUN.a.off] : RUN.a.scr && e ? [e.v, RUN.a.scr, RUN.a.scr <= RW.clear] : null; if (pt) { g.fillStyle = pt[2] ? '#17a267' : '#e0364b'; g.beginPath(); g.arc(X(clamp(pt[0], v0, v1)), Y(pt[1]), 10, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke(); }
}
function evList(host, F) {
  const E = F.ev.filter(e => say(e) && !(e.k === 'wreck' && F.ev.some(z => z.k === 'end'))); host.innerHTML = E.map(e => `<button type="button" class="ev" data-t="${e.t}"><span>${mmss(e.t)}</span><b>${say(e)[1]}</b><small>${r5(e.x - F.x0)} m from the start · ${Math.round(e.v)} kt</small></button>`).join('');
  host.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { setTime(+b.dataset.t + 0.01); S.play = false; syncUi(); }));
}
function markEv(host) { let last = null; host.querySelectorAll('.ev').forEach(b => { b.classList.remove('now'); if (+b.dataset.t <= S.t) last = b; }); if (last) last.classList.add('now'); }
let evBuilt = null;
function stopPanel() {
  if (S.mode !== 'run') return; const v = verdict(), e = $('#stVerdict'), F = RUN.a; e.className = 'verdict ' + v[0]; setHtml(e, `<b>${v[1]}</b>${v[2]}`); drawStopChart($('#stCv'));
  const tr = (a, j) => `<tr><td>${a}</td><td>${MJ(j)}</td><td>${Math.round(j / Math.max(1, F.Et) * 100)} %</td></tr>`; setHtml('#stTab', F.o.dec === 'go' ? '' : `<tr><th>Where the energy goes</th><th>MJ</th><th>Share</th></tr>` + tr('Brakes', F.Eb) + tr('Reverse thrust', F.Er) + tr('Drag and rolling', F.Ed)); $('#stEnH').hidden = F.o.dec === 'go';
  if (evBuilt !== F) { evBuilt = F; evList($('#stEv'), F); } markEv($('#stEv'));
}

/* ---------- Menü «Brakes» ---------- */
function drawHeatChart(cvs) {
  const B = chartBase(cvs), { g, ink, muted, grid } = B, W = cvs.width, H = cvs.height, L = 66, R = W - 16, Tp = 34, Bo = H - 46, D = RUN.H.rec, top = Math.max(600, Math.ceil(RUN.H.Tm / 200) * 200), X = t => L + (R - L) * t / RJ.HT_T, Y = v => Bo - (Bo - Tp) * v / top;
  g.font = FNT(600, 17); g.lineWidth = 1; g.strokeStyle = grid; g.fillStyle = muted; g.textBaseline = 'middle'; g.textAlign = 'right'; for (let v = 0; v <= top; v += 200) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(R, Y(v)); g.stroke(); g.fillText(fmt(v), L - 8, Y(v)); } g.textAlign = 'center'; g.textBaseline = 'alphabetic'; for (let t = 0; t <= 60; t += 10) g.fillText(t, Math.min(X(t), R - 8), H - 22); g.textAlign = 'left'; g.fillText('°C', 6, 20); g.textAlign = 'right'; g.fillText('minutes after the stop', R, H - 3);
  const hl = (v, c, t) => { g.setLineDash([7, 6]); g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(R, Y(v)); g.stroke(); g.setLineDash([]); g.fillStyle = c; g.textAlign = 'right'; g.font = FNT(700, 16); g.fillText(t, R - 4, Y(v) - 6); }; hl(300, '#d98200', '300: take-off limit'); hl(177, '#e2402b', '177: fuse plugs');
  for (const [k, c] of [['T', '#e2402b'], ['sen', '#1d6fe0'], ['W', '#f0962a']]) { g.strokeStyle = c; g.lineWidth = 4; g.beginPath(); D.forEach((d, i) => i ? g.lineTo(X(d.t), Y(d[k])) : g.moveTo(X(d.t), Y(d[k]))); g.stroke(); }
  if (RUN.H.melt !== null) { g.fillStyle = '#e0364b'; g.beginPath(); g.arc(X(RUN.H.melt), Y(177), 9, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke(); } g.strokeStyle = ink; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X(S.hm), Tp); g.lineTo(X(S.hm), Bo); g.stroke();
}
function heatPanel() {
  if (S.mode !== 'heat') return; const H = RUN.H, e = $('#htVerdict'), v = H.melt !== null ? ['bad', `Fuse plugs melt after ${Math.round(H.melt)} min`, 'The tyres go flat on purpose, so they do not burst. The aircraft stays where it is.'] : H.sen > RJ.HB.TO ? ['warn', H.cool === null ? 'Too hot for over an hour' : `Wait about ${Math.round(H.cool)} min`, `The plugs hold. The cockpit shows ${Math.round(H.sen / 5) * 5} °C at the hottest point, ${Math.round(H.tS)} min after the stop. The next take-off needs less than 300 °C.`] : ['ok', 'Below 300 °C all the time', 'The brakes themselves allow a new take-off. The reason for the stop still has to be solved.'];
  e.className = 'verdict ' + v[0]; setHtml(e, `<b>${v[1]}</b>${v[2]}`); drawHeatChart($('#htCv'));
  setHtml('#htTab', `<tr><td>Energy per brake</td><td>${MJ(RUN.a.per)} MJ</td></tr><tr><td>Hottest discs</td><td>${fmt(Math.round(H.Tm / 10) * 10)} °C</td></tr><tr><td>Hottest wheel</td><td>${Math.round(H.Wm)} °C after ${Math.round(H.tW)} min</td></tr><tr><td>Speed at the first action</td><td>${Math.round(RUN.a.vAct)} kt</td></tr>`);
}
