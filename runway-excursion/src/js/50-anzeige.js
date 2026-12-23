// Anzeigen: Karte oben rechts (Piste von oben, Fahrt, Piste voraus, Reserve), Ansage, Diagramme und Urteile im Menü.
function setOut(id, v) { const e = typeof id === 'string' ? $(id) : id; if (e && e.textContent !== v) e.textContent = v; }
function setHtml(id, v) { const e = typeof id === 'string' ? $(id) : id; if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }
const FNT = (w, s) => `${w} ${s}px Inter, system-ui, sans-serif`;
const mmss = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
const hudCv = $('#hudCv'), GOOD = '#42e283', WARN = '#ffc233', BAD = '#ff7a85', GREY = '#9fb0c6';
const txt = (g, s, x, y, f, c, a) => { g.font = f; g.fillStyle = c; g.textAlign = a || 'center'; g.fillText(s, x, y); };
const hCol = m => m < 0 ? BAD : m < 250 ? WARN : GOOD;
function planeIcon(g, x, y, k, a, c) { g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k); g.fillStyle = c; g.beginPath(); [[22, 0], [18, 2], [6, 2.1], [-3, 17.5], [-7, 17.5], [-1.5, 2.1], [-15, 1.6], [-20, 7], [-22.5, 7], [-20, 0], [-22.5, -7], [-20, -7], [-15, -1.6], [-1.5, -2.1], [-7, -17.5], [-3, -17.5], [6, -2.1], [18, -2]].forEach(([u, v], i) => g[i ? 'lineTo' : 'moveTo'](u, v)); g.closePath(); g.fill(); g.restore(); }
const hbar = (g, y, n, v, c, W) => { txt(g, n, 16, y + 14, FNT(600, 18), GREY, 'left'); g.fillStyle = '#263145'; g.fillRect(132, y, W - 148, 15); g.fillStyle = c || '#ff9f1c'; g.fillRect(132, y, (W - 148) * clamp(v, 0, 1), 15); };
function drawHud() {
  const g = hudCv.getContext('2d'), W = hudCv.width, H = hudCv.height; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0b111c'; g.fillRect(0, 0, W, H); if (!cur) return; const sc = S.scene, o = cur;
  const cell = (x, y, n, v, c, s) => { txt(g, v, x, y, FNT(800, s || 34), c || '#fff'); txt(g, n, x, y + 21, FNT(600, 17), GREY); };
  if (sc === 'cases') { const q = CASES[S.cs], [x, v] = laneAt(LANE[S.cs], S.t); txt(g, q.n, W / 2, 36, FNT(800, 25), '#fff'); txt(g, q.ac, W / 2, 62, FNT(600, 18), GREY); cell(100, 124, 'Speed, kt', String(Math.round(v))); cell(280, 124, x > q.len ? 'Past the end, m' : 'Runway left, m', fmt(Math.abs(q.len - x)), x > q.len ? BAD : q.len - x < 500 ? WARN : '#fff'); hbar(g, 176, 'Used', x / q.len, x > q.len ? BAD : WARN, W); return; }
  if (sc === 'veer') {
    // Blick von oben: Rand der Piste, Schulter, Wiese
    const cx = W / 2, m = 5; g.fillStyle = '#27432b'; g.fillRect(8, 8, W - 16, 150); g.fillStyle = '#6a6d70'; g.fillRect(cx - 30 * m, 8, 60 * m, 150); g.fillStyle = '#33373d'; g.fillRect(cx - 22.5 * m, 8, 45 * m, 150); g.fillStyle = '#fff'; for (let y = 14; y < 150; y += 30) g.fillRect(cx - 1.5, y, 3, 16); g.fillRect(cx - 22 * m, 8, 3, 150); g.fillRect(cx + 22 * m - 3, 8, 3, 150);
    g.save(); g.beginPath(); g.rect(8, 8, W - 16, 150); g.clip(); planeIcon(g, cx + o.z * m, 92, 1.7, -Math.PI / 2 + o.psi, o.off > 0 && !o.air ? BAD : '#fff'); g.restore();
    const a = Math.abs(o.z); cell(76, 200, 'Speed, kt', String(Math.round(o.gs))); cell(196, 200, 'Off centre, m', a.toFixed(0), o.air ? '#fff' : o.off > 0 ? BAD : a > 9 ? WARN : GOOD); cell(318, 200, 'Nose', Math.round(Math.abs(o.psi / DEG)) + '°' + (Math.abs(o.psi / DEG) < 0.5 ? '' : o.psi > 0 ? ' R' : ' L'));
    hbar(g, 236, 'Reverse', o.rev, 0, W); hbar(g, 262, 'Brakes', o.brk > 1 ? o.brk / 3 : o.brk, 0, W); txt(g, 'Pedals', 16, 304, FNT(600, 18), GREY, 'left'); g.fillStyle = '#263145'; g.fillRect(132, 290, W - 148, 15); const mid = 132 + (W - 148) / 2, p = clamp(o.pd || 0, -1, 1) * (W - 148) / 2; g.fillStyle = '#ff9f1c'; g.fillRect(Math.min(mid, mid + p), 290, Math.abs(p), 15); g.fillStyle = '#fff'; g.fillRect(mid - 1, 287, 2, 21); return;
  }
  // Piste im Kleinen: x von −150 bis zum Zaun
  const x1 = RX.fenceX(endK) + 30, x0 = sc === 'end' ? RX.L - 300 : -150, X = x => 14 + (W - 28) * (x - x0) / (x1 - x0), y = 46, f = X(clamp(o.x, x0, x1)), hid = sc === 'dec' && !S.hint, m = margin(o);
  g.fillStyle = '#27432b'; g.fillRect(8, 8, W - 16, 78); g.fillStyle = '#3f454d'; g.fillRect(X(Math.max(0, x0)), y - 15, X(RX.L) - X(Math.max(0, x0)), 30); g.fillStyle = endK === 'emas' ? '#a9a69c' : '#b9822c'; if (endK === 'emas') g.fillRect(X(RX.BED[0]), y - 15, X(RX.BED[1]) - X(RX.BED[0]), 30); else g.fillRect(X(RX.L + 60), y - 24, X(RX.L + 60 + RX.END[endK].len) - X(RX.L + 60), 48); g.fillStyle = '#fff'; g.fillRect(X(RX.L) - 1.5, y - 15, 3, 30); g.fillStyle = '#e5484d'; g.fillRect(X(RX.fenceX(endK)) - 1.5, 10, 3, 74);
  if (sc !== 'end') { g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(X(RX.TDZ) - 1, y - 15, 2, 30); if (!hid && !o.ga) { const b = X(clamp(o.best, x0, x1)); g.fillStyle = hCol(m); g.fillRect(b - 3, y - 26, 6, 52); } } planeIcon(g, f, y, 0.62, 0, '#fff');
  const past = o.x > RX.L; cell(sc === 'end' ? 100 : 72, 132, 'Speed, kt', String(Math.round(o.gs))); cell(sc === 'end' ? 270 : 190, 132, past ? 'Past end, m' : 'Runway left, m', fmt(Math.abs(RX.L - Math.max(0, o.x))), past ? BAD : '#fff');
  if (sc !== 'end') { if (o.air) cell(312, 132, 'Height, ft', fmt(o.alt / FT)); else cell(312, 132, 'Slowing, kt/s', (Math.max(0, o.a) / KT).toFixed(1)); }
  if (sc === 'end') { cell(100, 208, 'Slowing, g', (Math.max(0, o.a) / 9.81).toFixed(2)); cell(270, 208, 'Under the wheels', o.x > RX.L ? endK === 'emas' && o.x > RX.BED[0] && o.x < RX.BED[1] ? 'EMAS' : 'Grass' : 'Runway', '#fff', 26); return; }
  if (o.ga) txt(g, 'Go-around', W / 2, 206, FNT(800, 30), GOOD); else if (hid) txt(g, 'Will it stop?', W / 2, 206, FNT(800, 28), '#fff'); else { txt(g, m < 0 ? 'Runway missing' : 'Reserve', 16, 200, FNT(700, 22), GREY, 'left'); txt(g, r10(Math.abs(m)) + ' m', W - 16, 202, FNT(800, 32), hCol(m), 'right'); }
  hbar(g, 226, 'Spoilers', o.spo, 0, W); hbar(g, 254, 'Reverse', o.rev * clamp((o.rn - 0.25) / 0.75, 0.1, 1), 0, W); hbar(g, 282, 'Brakes', o.ped, 0, W);
}

/* ---------- Ereignisse und Ansage ---------- */
const callEl = $('#call');
function evList(R) {
  const L = [], e = k => R.e(k), add = (q, k, b, s) => { if (q) L.push({ t: q.t, k, b, s: s || '' }); }, c = R.c || {}, kt = q => Math.round(q.kt) + ' kt'; if (!R.tr) return L;
  if (R.veer) {
    add(R.td[0], c.side ? 'amber' : 'blue', 'Touchdown', c.side ? 'Beside the centreline, still drifting' : 'Close to the centreline'); add(e('late'), 'amber', 'The nose swings', 'No pedal yet'); add(e('rev'), c.rev ? 'amber' : 'blue', c.rev ? 'Full reverse' : 'Reverse idle', c.rev && c.wind ? 'It pulls the tail downwind' : ''); add(e('fix'), 'green', 'Reverse idle, brakes released', 'Grip goes to steering'); add(e('back'), 'green', 'Coming back', 'Reverse and brakes again'); add(e('off'), 'red', 'Off the runway', 'The wheels cross the edge'); add(e('grass'), 'red', 'On the grass', 'The wheels dig in'); add(e('stop'), R.out ? 'red' : 'green', 'Stopped', R.out ? 'Beside the runway' : 'On the runway'); return L.sort((a, b) => a.t - b.t);
  }
  if (S.scene !== 'end') {
    if (S.scene === 'over') add(e('thr'), c.high ? 'amber' : 'blue', 'Threshold', (c.high ? '80' : '50') + ' ft, ' + kt(e('thr'))); const td = R.td[0]; add(td, td && td.x > RX.TDZ ? 'red' : 'blue', 'Touchdown', td && r10(td.x) + ' m from the threshold' + (td.x > RX.TDZ ? ', beyond the touchdown zone' : ''));
    if (S.scene === 'over') { const n = td && !R.ga && R.tr.find(o => !o.air && margin(o) < 0 && o.x < RX.L); add(n, 'red', 'Point of no return', 'From here no braking is enough'); } add(e('rev'), c.rev ? 'amber' : 'blue', 'Reverse', c.rev ? '10 s late' : ''); add(e('ease'), 'amber', 'Brakes eased', 'It feels slow enough');
  }
  add(e('end'), 'red', 'Off the end', e('end') && kt(e('end'))); add(e('bed'), 'blue', 'Into the EMAS', 'The blocks give way'); add(e('fence'), 'red', 'Through the fence', e('fence') && kt(e('fence'))); add(e('ga'), 'green', 'Go around', ''); add(e('clear'), e('clear') && e('clear').x > RX.L ? 'red' : 'green', 'Climbing away', ''); add(R.ga ? null : e('stop'), R.out ? 'red' : 'green', 'Stopped', R.out ? r10(-R.left) + ' m past the end' : r10(R.left) + ' m of runway left'); return L.sort((a, b) => a.t - b.t);
}
const EVL = () => RUN.evl || (RUN.evl = evList(RUN));
// Warnung wie ROPS, vereinfacht: in der Luft unter 500 ft mit 15 % Reserve, am Boden mit 5 %
function rops() { const o = cur; if (!S.rops || o.ga || S.scene !== 'over') return null; if (o.air) return o.alt < 152 && o.best * 1.15 > RX.L ? ['red', 'RWY TOO SHORT', 'Runway warning: go around'] : null; return o.x < RX.L && o.gs > 20 && o.best * 1.05 > RX.L ? ['red', 'MAX BRAKING, MAX REVERSE', 'Overrun warning'] : null; }
function updCall() {
  let c = null; if (RUN && RUN.tr) { let e = null; for (const x of EVL()) if (x.t <= S.t + 1e-6 && S.t - x.t < Math.max(1.6, 2.6 * S.rate) && !(e && e.k === 'red' && x.k !== 'red' && x.t - e.t < 1.6)) e = x; if (e) c = [e.k, e.b, e.s]; const w = rops(); if (w) c = w; }
  const key = c ? c.join() : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<b>${c[1]}${c[2] ? `<span>${c[2]}</span>` : ''}</b>` : '';
}

/* ---------- Diagramme ---------- */
function chartBox(cv2, x, y, fx, fy) {
  const w = cv2.clientWidth; if (!w) return null; const r = Math.min(2, devicePixelRatio || 1), h = 190; if (cv2.width !== Math.round(w * r)) { cv2.width = Math.round(w * r); cv2.height = Math.round(h * r); } const g = cv2.getContext('2d'), cs = getComputedStyle(document.documentElement), ink = cs.getPropertyValue('--ar-text') || '#111', mu = cs.getPropertyValue('--ar-muted') || '#667';
  g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); const a = 40, b = w - 10, y0 = h - 24, y1 = 12, X = v => a + (b - a) * (v - x[0]) / (x[1] - x[0]), Y = v => y0 - (y0 - y1) * (v - y[0]) / (y[1] - y[0]); g.textBaseline = 'middle';
  for (const v of y[2]) { g.strokeStyle = 'rgba(128,145,170,.28)'; g.lineWidth = 1; g.beginPath(); g.moveTo(a, Y(v)); g.lineTo(b, Y(v)); g.stroke(); txt(g, fy(v), a - 5, Y(v), FNT(500, 11), mu, 'right'); } for (const v of x[2]) txt(g, fx(v), X(v), h - 11, FNT(500, 10.5), mu);
  return { g, X, Y, ink, mu, y0, y1, a, b, line(L, c, lw) { g.save(); g.beginPath(); g.rect(a, y1 - 4, b - a, y0 - y1 + 8); g.clip(); g.beginPath(); L.forEach(([u, v], i) => g[i ? 'lineTo' : 'moveTo'](X(u), Y(v))); g.strokeStyle = c; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); g.restore(); }, dot(u, v, c) { g.beginPath(); g.arc(X(u), Y(v), 5, 0, TAU); g.fillStyle = c; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke(); }, vert(u, c, t) { g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.moveTo(X(u), y1 - 4); g.lineTo(X(u), y0); g.stroke(); if (t) txt(g, t, X(u) - 5, y1 + 4, FNT(700, 10.5), c, 'right'); } };
}
function overChart() { const b = chartBox($('#overChart'), [0, 2700, [0, 500, 1000, 1500, 2000, 2500]], [0, 170, [0, 50, 100, 150]], v => v === 0 ? '0 m' : fmt(v), v => v + ' kt'); if (!b) return; b.g.fillStyle = 'rgba(224,54,75,.12)'; b.g.fillRect(b.X(RX.L), b.y1 - 4, b.b - b.X(RX.L), b.y0 - b.y1 + 4); const n = job('o' + JSON.stringify({ end: S.end }), () => RX.land({ end: S.end })), P = R => R.tr.filter(o => o.x > -50).map(o => [o.x, o.gs]); b.line(P(n), '#8b96a3', 2); b.line(P(RUN), '#1d8cff', 3); b.vert(RX.L, C.red, 'Runway end'); b.dot(cur.x, cur.gs, '#1d8cff'); }
function veerChart() { const R = RUN, x0 = R.td[0].x, L = R.tr.filter(o => o.t >= R.td[0].t), x1 = Math.ceil((L[L.length - 1].x - x0) / 100) * 100, b = chartBox($('#veerChart'), [0, x1, [0, 500, 1000, 1500, 2000].filter(v => v <= x1)], [-32, 32, [-22, 0, 22]], v => fmt(v) + ' m', v => v ? Math.abs(v) + ' m' : '0'); if (!b) return; b.g.fillStyle = 'rgba(120,130,145,.18)'; b.g.fillRect(b.a, b.Y(22.5), b.b - b.a, b.Y(-22.5) - b.Y(22.5)); b.line(L.map(o => [o.x - x0, -o.z]), R.out ? C.red : '#1d8cff', 3); if (cur.x >= x0) b.dot(cur.x - x0, -cur.z, '#1d8cff'); txt(b.g, 'Left', b.a + 6, b.y1 + 2, FNT(600, 10.5), b.mu, 'left'); txt(b.g, 'Right', b.a + 6, b.y0 - 6, FNT(600, 10.5), b.mu, 'left'); }
let ENDC = null;
function endChart() { if (!ENDC) { ENDC = { g: [], e: [] }; for (let v = 20; v <= 100; v += 10) { ENDC.g.push([v, -RX.over(v, 'r240').left]); ENDC.e.push([v, -RX.over(v, 'emas').left]); } } const b = chartBox($('#endChart'), [20, 100, [20, 40, 60, 80, 100]], [0, 480, [0, 100, 200, 300, 400]], v => v + ' kt', v => v + ' m'); if (!b) return; b.g.fillStyle = 'rgba(232,137,12,.13)'; const q = RX.STRIP + RX.END[S.end].len; b.g.fillRect(b.a, b.Y(q), b.b - b.a, b.y0 - b.Y(q)); b.line(ENDC.g, C.amb, 3); b.line(ENDC.e, '#7c8794', 3); if (S.scene === 'end') b.dot(S.ekt, -RUN.left, RUN.e('fence') ? C.red : C.ok); }

/* ---------- Urteile ---------- */
function verdict(R) {
  if (R.veer) return R.out ? ['bad', 'Off the runway', `The wheels cross the edge at ${Math.round(LW.at(R.tr, R.e('off').t).gs)} kt.`] : R.e('back') ? ['ok', 'Caught in time', `At most ${Math.abs(R.zMax).toFixed(0)} m from the centreline.`] : ['ok', 'Stays on the runway', `At most ${Math.abs(R.zMax).toFixed(0)} m from the centreline.`];
  if (R.ga) return R.e('clear') ? ['ok', 'Safe go-around', 'The next approach starts with all margins back.'] : ['bad', 'Go-around too late', 'Not enough runway to fly again.'];
  if (R.out) { const p = r10(-R.left), f = R.e('fence'); return ['bad', `Off the end at ${Math.round(R.endKt)} kt`, f ? `Through the fence with ${Math.round(f.kt)} kt. Stop ${p} m past the end.` : `Stop ${p} m past the end, ${S.end === 'emas' ? 'held by the EMAS' : 'inside the RESA'}.`]; }
  return R.left < 250 ? ['warn', 'Just stopped', `${r10(R.left)} m of runway left. One more mistake is one too many.`] : ['ok', 'Stopped on the runway', `${r10(R.left)} m of runway left.`];
}
function drillVerdict() {
  const R = RUN, j = DR.j, w = j.td > RX.TDZ ? `Touchdown after ${r10(j.td)} m, beyond the touchdown zone.` : `Even the best stop needs ${r10(j.best)} m of 2,100 m.`;
  if (DR.ga !== null) return !R.e('clear') || (R.e('clear').x > RX.L + 200) ? ['bad', 'Go-around too late', 'The decision has to come before or right after touchdown.'] : j.ga ? ['ok', 'Right: go around', j.sure ? 'This landing could not be stopped on the runway.' : w] : ['ok', 'Safe go-around', 'The landing would have worked, but nobody gets blamed for a go-around.'];
  if (R.out) return ['bad', `Off the end at ${Math.round(R.endKt)} kt`, DR.stop === null ? 'You never asked for full reverse and brakes.' : j.ga ? 'This approach needed a go-around.' : 'Full braking came too late. Ask for it right after touchdown.'];
  return j.ga ? ['warn', 'Stopped, but on luck', w + ' Go around next time.'] : ['ok', 'Good landing', `${r10(R.left)} m of runway left.`];
}
function evPanel(id) { const host = $(`#${id}Ev`); if (host._r !== RUN) { host._r = RUN; host.innerHTML = EVL().map(e => `<button type="button" class="ev" data-t="${e.t}"><span>${mmss(e.t)}</span><b>${e.b}</b><small>${e.s || ' '}</small></button>`).join(''); host.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { setTime(+b.dataset.t + 0.02); S.play = false; syncUi(); })); } let l = null; host.querySelectorAll('.ev').forEach(b => { b.classList.remove('now'); if (+b.dataset.t <= S.t + 0.03) l = b; }); if (l) l.classList.add('now'); }
const setV = (id, [c, b, s]) => { const v = $(id); v.className = 'verdict ' + c; setHtml(v, `<b>${b}</b>${s}`); };
function overPanel() {
  if (S.scene !== 'over') return; setV('#overVerdict', verdict(RUN)); const M = 2700, row = (n, c, a, b, v, off) => `<div class="r${off ? ' off' : ''}"><span>${n}</span><span class="tr"><i style="--c:${c};left:${a / M * 100}%;width:${(b - a) / M * 100}%"></i><u style="left:${RX.L / M * 100}%"></u></span><b>${v}</b></div>`;
  setHtml('#bars', row('Normal', C.base, 0, CH.base, r10(CH.base) + ' m') + RX.FK.map(k => { const q = CH.seg.find(s => s[0] === k); return q ? row(RX.F[k].s, RX.F[k].c, q[1], q[2], '+' + r10(q[2] - q[1])) : row(RX.F[k].s, RX.F[k].c, 0, 0, '–', 1); }).join('')); overChart(); evPanel('over');
}
function veerPanel() { if (S.scene !== 'veer') return; setV('#veerVerdict', verdict(RUN)); veerChart(); evPanel('veer'); }
function endPanel() { if (S.scene === 'end') setV('#endVerdict', verdict(RUN)); else { $('#endVerdict').className = 'verdict'; setHtml('#endVerdict', '<b>Three runways, one scale</b>The orange part was used for braking.'); } endChart(); if (!$('#csTab')._h) setHtml('#csTab', '<tr><th></th><th>Touchdown</th><th>Runway end</th></tr>' + Object.values(CASES).map(q => `<tr><td>${q.n.replace(/ \d+$/, '')}<small>${r10(q.len)} m of runway</small></td><td>${r10(q.td)} m</td><td>${q.v1} kt</td></tr>`).join('')); }
function decPanel() {
  if (S.scene !== 'dec') return; const tb = $('#decTab'); if (!DR.done) { $('#decVerdict').className = 'verdict'; setHtml('#decVerdict', '<b>Approach in progress</b>You can go around in the air and on the runway, until you select reverse.'); tb.hidden = true; return; } setV('#decVerdict', drillVerdict()); tb.hidden = false; const n = RX.FK.filter(k => DR.c[k]).map(k => RX.F[k].n);
  setHtml(tb, `<tr><th>This approach</th><th></th></tr><tr><td>Mistakes hidden in it</td><td style="white-space:normal">${n.join('<br>') || 'none'}</td></tr><tr><td>Touchdown</td><td class="${DR.j.td > RX.TDZ ? 'bad' : 'ok'}">${r10(DR.j.td)} m</td></tr><tr><td>Best stop</td><td class="${DR.j.best * 1.15 > RX.L ? 'bad' : 'ok'}">${r10(DR.j.best)} m</td></tr><tr><td>Right decisions</td><td>${DR.ok} of ${DR.n}</td></tr>`);
}
