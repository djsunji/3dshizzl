// Anzeigen: Karte oben rechts, Ansage, Menü «Flex» (Diagramm Masse gegen Temperatur, Urteil, Tabelle) und «Optimise» (Klappenvergleich).
function setOut(id, v) { const e = typeof id === 'string' ? $(id) : id; if (e && e.textContent !== v) e.textContent = v; }
function setHtml(id, v) { const e = typeof id === 'string' ? $(id) : id; if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement);
  return { g, ink: cs.getPropertyValue('--ar-text').trim() || TH.ink, muted: cs.getPropertyValue('--ar-muted').trim() || TH.muted, grid: cs.getPropertyValue('--ar-border').trim() || TH.grid }; }
const FNT = (w, s) => `${w} ${s}px Inter, system-ui, sans-serif`;
const mmss = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
const limN = k => k === 'cap' ? 'the 40 % cap' : (RT.LIM.find(l => l.k === k) || { n: '' }).n.toLowerCase();

/* ---------- Karte oben rechts ---------- */
const hudCv = $('#hudCv');
const thrTxt = () => S.sc === 'wrong' ? 'Too low' : isFlex() ? `Flex ${Math.round(PL.T)}°` : S.c.der ? `Derate ${S.c.der} %` : 'Full (TOGA)';
function drawHud() {
  const g = hudCv.getContext('2d'), W = hudCv.width, H = hudCv.height, s = cur.a, ph = phone(); g.fillStyle = '#0b111c'; g.fillRect(0, 0, W, H); if (!s) return;
  const e = S.view === 'engine' ? engNow() : RT.engine(s.eng[S.sc === 'go' ? 1 : 0], S.c.oat), full = RT.engine(1, S.c.oat), red = 1 - RUN.a.N; let rows, foot, ttl;
  if (S.view === 'limits') {
    ttl = 'Limits'; const ok = LM0.rtom >= S.c.m - 60; rows = [['Assumed temp.', isFlex() ? `${Math.round(PL.T)} °C` : 'none'], ['Lowest limit', RT.LIM.find(l => l.k === LM0.first).n], ['RTOM', tons(LM0.rtom) + ' t'], ['Take-off mass', tons(S.c.m) + ' t'], ['Margin', (LM0.rtom >= S.c.m ? '+' : '−') + tons(Math.abs(LM0.rtom - S.c.m)) + ' t', ok ? '#5fe39a' : '#ff7a85'], ['Thrust', red > 0.005 ? `−${Math.round(red * 100)} %` : 'full']]; if (S.quiz) rows = rows.slice(0, 1).concat(rows.slice(3, 4)); foot = S.quiz ? null : ok ? ['Take-off allowed', '#5fe39a'] : ['Too heavy for this thrust', '#ff7a85'];
  } else if (S.view === 'engine') {
    ttl = 'Engine'; rows = [['Thrust', thrTxt()], ['of full', Math.round((1 - red) * 100) + ' %'], ['N1', e.n1.toFixed(1) + ' %'], ['EGT', Math.round(e.egt) + ' °C'], ['Full thrust EGT', Math.round(full.egt) + ' °C'], ['EGT limit', fmt(RT.EGTMAX) + ' °C']]; const d = Math.round(full.egt - e.egt); foot = d > 3 ? [`${d} °C cooler`, '#5fe39a'] : ['Hottest setting', '#ffb52e'];
  } else if (S.view === 'mast') {
    const o = PL.ob, ok = o.net >= o.need; ttl = 'Obstacle'; rows = [['Mast', fmt(S.c.ob) + ' ft'], ['+ 35 ft', fmt(o.need) + ' ft'], ['Net path', fmt(o.net) + ' ft', ok ? '#5fe39a' : '#ff7a85'], ['Gross path', fmt(o.gross) + ' ft'], ['2nd segment', (PL.g2 * 100).toFixed(1) + ' %'], ['Aircraft now', fmt(s.h / FT) + ' ft']]; foot = ok ? ['Net path clears', '#5fe39a'] : ['Net path too low', '#ff7a85'];
  } else {
    ttl = 'Take-off'; const left = RT.RWY.len - s.x; rows = [['Thrust', thrTxt()], ['Speed', Math.round(s.v) + ' kt'], ['N1', e.n1.toFixed(1) + ' %'], ['EGT', Math.round(e.egt) + ' °C'], s.h > 1 ? ['Height', fmt(s.h / FT) + ' ft'] : ['Runway left', left < 0 ? 'none' : fmt(left / 10) * 1 === 0 ? '0 m' : fmt(Math.round(left / 10) * 10) + ' m', left < 300 && s.v > 30 ? '#ffb52e' : null], ['Mass', tons(S.c.m) + ' t']]; foot = [`V1 ${Math.round(PL.v1)}  ·  VR ${Math.round(PL.vr)}  ·  V2 ${Math.round(PL.v2)}`, '#e4ebf5'];
  }
  setOut('#hudT', ttl); const use = ph ? rows.filter((r, i) => S.view === 'limits' ? i === 0 || i === 1 || i === 2 : S.view === 'mast' ? i === 1 || i === 2 || i === 4 : S.view === 'engine' ? i === 0 || i === 2 || i === 3 : i === 0 || i === 1 || i === 4) : rows, rh = ph ? 62 : 39, f = ph ? 33 : 24;
  g.textBaseline = 'alphabetic'; use.forEach((r, i) => { const y = (ph ? 56 : 36) + i * rh; g.textAlign = 'left'; g.fillStyle = '#9fb0c6'; g.font = FNT(600, f - 2); g.fillText(r[0], 14, y); g.textAlign = 'right'; g.fillStyle = r[2] || '#fff'; g.font = FNT(700, f); g.fillText(r[1], W - 14, y, W * 0.6); });
  if (foot) { g.fillStyle = '#1b2433'; g.fillRect(0, H - 60, W, 60); g.textAlign = 'center'; g.fillStyle = foot[1]; let z = ph ? 31 : 25; g.font = FNT(800, z); while (g.measureText(foot[0]).width > W - 20 && z > 14) g.font = FNT(800, --z); g.fillText(foot[0], W / 2, H - 21); }
}

/* ---------- Ansage ---------- */
const callEl = $('#call');
const SAY = { v1: ['', 'V1'], vr: ['', 'Rotate'], lof: ['pink', 'Lift-off'], scr: ['green', '35 ft'], fail: ['red', 'Engine 1 fails'], stopped: ['green', 'Stopped'], toga: ['amber', 'Thrust levers to TOGA'], mast: ['', 'Over the mast'], gear: ['', 'Gear up'] };
function updCall() {
  let e = null; if (S.t > 0.3 && !/engine|limits/.test(S.view)) for (const x of RUN.a.ev) if (x.t <= S.t + 1e-6 && S.t - x.t < 2.2 * Math.max(1, S.rate)) e = x;
  const over = S.sc !== 'stop' && cur.a && cur.a.h < 0.3 && cur.a.x > RT.RWY.len, c = over ? ['red', 'Past the end of the runway'] : e ? SAY[e.k] : null, key = c ? c.join() : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<b>${c[1]}</b>` : '';
}

/* ---------- Diagramm: erlaubte Masse je Grenze gegen die angenommene Temperatur ---------- */
let CV = null, cvK = '';
function curves() { const k = JSON.stringify(Object.assign({}, S.c, { m: 0 })); if (k === cvK) return CV; cvK = k; const X = []; for (let t = Math.max(-20, Math.min(S.c.oat, 10)); t <= 78; t += 5) X.push(t); if (!X.includes(S.c.oat)) { X.push(S.c.oat); X.sort((a, b) => a - b); } CV = X.map(t => [t, RT.limits(S.c, Math.max(t, -40))]); return CV; }
function drawFlexChart(cvs) {
  const B = chartBase(cvs), { g, ink, muted, grid } = B, W = cvs.width, H = cvs.height, L = 58, R = W - 16, Tp = 34, Bo = H - 44, Q = curves(), t0 = Q[0][0], t1 = 80, m0 = 50, m1 = 100, X = t => L + (R - L) * (t - t0) / (t1 - t0), Y = m => Bo - (Bo - Tp) * (clamp(m, m0 - 5, m1 + 5) - m0) / (m1 - m0);
  g.font = FNT(600, 17); g.lineWidth = 1; g.strokeStyle = grid; g.fillStyle = muted; g.textBaseline = 'middle'; g.textAlign = 'right'; for (let m = m0; m <= m1; m += 10) { g.beginPath(); g.moveTo(L, Y(m)); g.lineTo(R, Y(m)); g.stroke(); g.fillText(m, L - 8, Y(m)); } g.textAlign = 'center'; g.textBaseline = 'alphabetic'; for (let t = Math.ceil(t0 / 20) * 20; t <= t1; t += 20) g.fillText(t + (t === 80 ? '' : '°'), Math.min(X(t), R - 12), H - 16); g.textAlign = 'left'; g.fillText('t', 6, 20); g.textAlign = 'right'; g.fillText('assumed temperature °C', R, 20);
  g.save(); g.beginPath(); g.rect(L, Tp - 4, R - L, Bo - Tp + 8); g.clip();
  const hi = P0.f.hi || RT.tmax(S.c); g.fillStyle = 'rgba(224,138,0,.12)'; g.fillRect(X(hi), Tp, R - X(hi), Bo - Tp);
  for (const l of RT.LIM) { const P = Q.map(q => [X(q[0]), Y(q[1].by[l.k] / 1000)]); g.strokeStyle = LCOL[l.k]; g.lineWidth = 3; g.globalAlpha = 0.85; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }
  g.globalAlpha = 1; g.fillStyle = 'rgba(23,162,103,.10)'; g.beginPath(); g.moveTo(X(Q[0][0]), Bo); Q.forEach(q => g.lineTo(X(q[0]), Y(q[1].rtom / 1000))); g.lineTo(X(Q[Q.length - 1][0]), Bo); g.fill();
  g.strokeStyle = C.a; g.lineWidth = 3.5; g.beginPath(); g.moveTo(L, Y(S.c.m / 1000)); g.lineTo(R, Y(S.c.m / 1000)); g.stroke(); g.setLineDash([5, 6]); g.lineWidth = 2; g.strokeStyle = muted; for (const t of [S.c.oat, RT.tref(S.c)]) { g.beginPath(); g.moveTo(X(t), Tp); g.lineTo(X(t), Bo); g.stroke(); } g.setLineDash([]);
  const t = PL.T; g.strokeStyle = ink; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X(t), Tp); g.lineTo(X(t), Bo); g.stroke(); g.restore();
  g.fillStyle = PL.ok.ok ? '#17a267' : '#e0364b'; g.beginPath(); g.arc(X(t), Y(S.c.m / 1000), 9, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke();
}
function verdict() {
  const f = P0.f, T = PL.T; if (!f.ok) return ['bad', 'Too heavy, even with full thrust', `The ${f.bad.map(limN).join(' and ')} limit is exceeded. RTOM is ${tons(RT.rtom(S.c, S.c.oat))} t.`];
  if (f.ban && S.T !== null && S.T !== 'toga') return ['bad', 'No assumed temperature here', `Reason: ${f.ban}. Use the full or the derated rating.`];
  if (f.ban) return ['warn', 'Flex not allowed: ' + f.ban, S.c.der ? `Derate ${S.c.der} % is a rating of its own, so it may be used.` : 'Take off with full thrust or with a derate.'];
  if (!PL.ok.ok) return ['bad', `${Math.round(T)} °C is too much`, `The ${Object.keys(PL.ok).filter(k => k !== 'ok' && !PL.ok[k]).map(limN).join(' and ')} limit falls below ${tons(S.c.m)} t. Highest allowed: ${f.use ? f.T + ' °C' : 'none, use full thrust'}.`];
  if (T > f.hi) return ['bad', `${Math.round(T)} °C is above the cap`, `That is more than 40 % below full thrust. Highest allowed: ${f.hi} °C.`];
  if (!isFlex()) return ['ok', S.c.der ? `Derate ${S.c.der} %` : 'Full thrust', f.use ? `Legal. But an assumed temperature up to ${f.T} °C would also do.` : `There is no spare mass for a reduction: the ${limN(f.by)} limit is close.`];
  const r = Math.round(RT.reduction(S.c, T) * 100); return ['ok', `Flex ${Math.round(T)} °C: ${r} % less thrust`, T >= f.T ? `This is the highest value. The next degree meets the ${limN(f.by)} limit.` : `Allowed. The highest value is ${f.T} °C.`];
}
function flexPanel() {
  const v = verdict(), e = $('#fxVerdict'); e.className = 'verdict ' + v[0]; setHtml(e, `<b>${v[1]}</b>${v[2]}`); drawFlexChart($('#fxCv'));
  setHtml('#fxLeg', RT.LIM.map(l => `<span><i style="--c:${LCOL[l.k]}"></i>${l.n}</span>`).join('') + `<span><i style="--c:${C.a}"></i>Your mass</span>`);
  const need = PL.need, d = PL.d, row = (a, n, m) => `<tr><td>${a}</td><td>${fmt(n)}</td><td class="${n > m ? 'bad' : 'ok'}">${fmt(m)}</td></tr>`; setHtml('#fxTab', '<tr><th>Distances, m</th><th>Required</th><th>Available</th></tr>' + row('TOD / TODA', need.tod, d.toda) + row('TOR / TORA', need.tor, d.tora) + row('ASD / ASDA', need.asd, d.asda) + `<tr><td>2nd segment gradient, %</td><td>${(PL.g2 * 100).toFixed(1)}</td><td class="${PL.g2 < 0.024 ? 'bad' : 'ok'}">2.4</td></tr><tr><td>Net height over the mast, ft</td><td>${fmt(PL.ob.net)}</td><td class="${PL.ob.net < PL.ob.need ? 'bad' : 'ok'}">${fmt(PL.ob.need)}</td></tr>`);
}
let opK = '', OPT = null;
function optData() { const c = S.c, k = JSON.stringify(c) + S.goal; if (k !== opK) { opK = k; const now = S.goal === 'mass' ? RT.rtom(c, c.oat) : (() => { const f = RT.flex(c); return f.ok ? f.T : -99; })(); OPT = { o: RT.optimise(c, S.goal), same: [1, 2, 3].map(fl => { const q = Object.assign({}, c, { flap: fl }); if (S.goal === 'mass') { const l = RT.limits(q, q.oat); return { v: l.rtom, by: l.first }; } const f = RT.flex(q); return { v: f.ok ? f.T : -99, by: f.ok ? f.by : f.bad[0] }; }), now }; } return OPT; }
const optV = v => S.goal === 'mass' ? (v < 1000 ? 'too heavy' : tons(v) + ' t') : v < -90 ? 'too heavy' : v > Math.max(RT.tref(S.c), S.c.oat) ? v + ' °C' : 'full';
function optPanel() {
  const D = optData(), bst = D.o.best, e = $('#opVerdict'), good = Math.abs(D.now - bst.v) < (S.goal === 'mass' ? 150 : 1.01), none = bst.v < (S.goal === 'mass' ? 1000 : -90);
  e.className = 'verdict ' + (none ? 'bad' : good ? 'ok' : 'warn'); setHtml(e, none ? '<b>Too heavy in every setting</b>Reduce the mass, or use more runway.' : good ? `<b>Best setting found</b>Flaps ${RT.FLAP[S.c.flap].n} with V<sub>2</sub>/V<sub>SR</sub> ${S.c.ratio.toFixed(2)}: ${optV(D.now)}.` : `<b>Now ${optV(D.now)}</b>There is a better setting. Look at which limit is lowest, then change flaps or V<sub>2</sub>.`);
  setHtml('#opTab', `<tr><th>Flaps, same V<sub>2</sub> ratio</th><th>${S.goal === 'mass' ? 'RTOM' : 'Highest flex'}</th><th>Limited by</th></tr>` + D.same.map((q, i) => `<tr class="${S.c.flap === i + 1 ? 'now' : ''}"><td><b>${RT.FLAP[i + 1].n}</b></td><td>${optV(q.v)}</td><td>${q.by === 'cap' ? '40 % cap' : (RT.LIM.find(l => l.k === q.by) || {}).n}</td></tr>`).join(''));
}
function evList(host, E) { host.innerHTML = E.filter(e => SAY[e.k]).map(e => `<button type="button" class="ev" data-t="${e.t}"><span>${mmss(e.t)}</span><b>${SAY[e.k][1]}</b><small>${fmt(Math.round((e.x - RT.startX(S.c)) / 10) * 10)} m · ${Math.round(e.v)} kt${e.h > 2 ? ' · ' + fmt(e.h / FT) + ' ft' : ''}</small></button>`).join(''); host.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { setTime(+b.dataset.t + 0.01); S.play = false; if (/limits|engine/.test(S.view)) go('side'); syncUi(); })); }
function markEv(host) { let last = null; host.querySelectorAll('.ev').forEach(b => { b.classList.remove('now'); if (+b.dataset.t <= S.t) last = b; }); if (last) last.classList.add('now'); }
