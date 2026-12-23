// Anzeigen: Karte oben rechts (Schrieb von Stick und Lage, Verspätung als Uhr, Ruder befohlen und wirklich), Ansage, Diagramme, Menü.
function setOut(id, v) { const e = typeof id === 'string' ? $(id) : id; if (e && e.textContent !== v) e.textContent = v; }
function setHtml(id, v) { const e = typeof id === 'string' ? $(id) : id; if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }
const FNT = (w, s) => `${w} ${s}px Inter, system-ui, sans-serif`;
const mmss = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
const hudCv = $('#hudCv'), GOOD = '#42e283', WARN = '#ffc233', BAD = '#ff7a85', ORA = '#ff9f1c', BLU = '#58b0ff', neg = s => String(s).replace('-', '−');
const txt = (g, s, x, y, f, c, a) => { g.font = f; g.fillStyle = c; g.textAlign = a || 'center'; g.fillText(s, x, y); };
const track = () => S.scene === 'fly' ? FLY.tr : RUN.tr, axisK = () => axisRoll() ? 'ph' : 'th', dev = (o, k) => (k === 'ph' ? o.ph : o.th - (o.tg === null ? o.th : o.tg)) / DEG;
// Zustand jetzt: calm, osc (schwingt), pio
function state(tr, k, t) { const m = LW.measure(tr, k, t), g = cur.gnd; return { m, k: g || !m ? 'calm' : LW.isPio(m) ? 'pio' : m.n >= 3 && m.at > 0.6 && m.as > 0.08 ? 'osc' : 'calm' }; }
let lastSt = { k: 'calm', m: null };
function drawHud() {
  const g = hudCv.getContext('2d'), W = hudCv.width, H = hudCv.height; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0b111c'; g.fillRect(0, 0, W, H); if (!cur) return;
  const k = axisK(), tr = track(), t = cur.t, sk = k === 'ph' ? 'sx' : 'sy', st = lastSt = state(tr, k, t), hide = S.pr && !PR.a, nm = k === 'ph' ? 'Bank' : 'Pitch';
  // Schrieb der letzten 6 s
  const x0 = 12, x1 = W - 12, ym = 84, A = 46, L = tr.filter(o => o.t > t - 6 && o.t <= t + 0.03), mx = Math.max(3, ...L.map(o => Math.abs(dev(o, k)))), X = v => x1 - (t - v) / 6 * (x1 - x0); g.fillStyle = '#141d2c'; g.fillRect(8, 28, W - 16, 112);
  txt(g, 'Stick', 14, 21, FNT(700, 18), ORA, 'left'); txt(g, nm + ' error', 74, 21, FNT(700, 18), BLU, 'left'); txt(g, neg(dev(cur, k).toFixed(1).replace(/^-0\.0$/, '0.0')) + '°', W - 14, 21, FNT(800, 20), '#fff', 'right');
  g.strokeStyle = '#33415a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, ym); g.lineTo(x1, ym); g.stroke(); const line = (f, c, lw) => { g.beginPath(); L.forEach((o, i) => g[i ? 'lineTo' : 'moveTo'](X(o.t), ym - f(o) * A)); g.strokeStyle = c; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); };
  line(o => dev(o, k) / mx, BLU, 4); line(o => clamp(o[sk], -1, 1), ORA, 4);
  // Verspätung als Uhr
  const cx = 62, cy = 204, r = 44, m = st.m, osc = st.k !== 'calm' && m && m.per > 0; g.strokeStyle = '#33415a'; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke(); g.beginPath(); g.arc(cx, cy, r, 60 * DEG, 120 * DEG); g.strokeStyle = '#7c2c39'; g.stroke();
  const hand = (a, c, lw) => { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(a) * (r - 9), cy - Math.cos(a) * (r - 9)); g.stroke(); g.lineCap = 'butt'; }; if (osc) { const lag = (m.lag > 180 ? 360 - m.lag : m.lag) * DEG; g.fillStyle = 'rgba(255,194,51,.2)'; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r - 6, -Math.PI / 2, -Math.PI / 2 + lag); g.closePath(); g.fill(); hand(lag, BLU, 6); } hand(0, ORA, 6);
  txt(g, osc ? Math.round(m.lag / 5) * 5 + '° late' : 'No swing', 122, 186, FNT(800, 25), osc ? '#fff' : '#9fb0c6', 'left'); txt(g, osc ? `${m.hz.toFixed(2)} swings a second` : 'Nothing to measure', 122, 208, FNT(600, 17), '#9fb0c6', 'left');
  const lab = cur.gnd ? ['ON THE GROUND', '#9fb0c6'] : hide ? ['WHAT IS IT?', '#fff'] : { calm: ['CALM', GOOD], osc: ['OSCILLATION', WARN], pio: ['PIO', BAD] }[st.k]; txt(g, lab[0], 122, 238, FNT(800, 22), lab[1], 'left');
  // Ruder: befohlen gegen wirklich
  const d = k === 'ph' ? cur.da : cur.d, c = k === 'ph' ? cur.ca : cur.cd, bx = 14, bw = W - 28, M = bx + bw / 2, sat = cur.sat > 0.5 && !cur.gnd; txt(g, k === 'ph' ? 'Ailerons' : 'Elevator', bx, 274, FNT(700, 17), '#cfdcec', 'left'); if (sat && !hide) { g.fillStyle = '#e0364b'; g.fillRect(W - 134, 256, 120, 23); txt(g, 'RATE LIMIT', W - 74, 274, FNT(800, 17), '#fff'); }
  g.fillStyle = '#263145'; g.fillRect(bx, 284, bw, 22); g.fillStyle = BLU; g.fillRect(Math.min(M, M + d * bw / 2), 288, Math.abs(d) * bw / 2, 14); g.fillStyle = '#fff'; g.fillRect(M - 1, 281, 2, 28); g.fillStyle = ORA; g.fillRect(clamp(M + c * bw / 2 - 3, bx, bx + bw - 6), 280, 6, 30);
  txt(g, 'orange: commanded', bx, 325, FNT(600, 14), ORA, 'left'); txt(g, 'blue: actual', W - 14, 325, FNT(600, 14), BLU, 'right');
}

/* ---------- Ereignisse und Ansage ---------- */
const callEl = $('#call');
function evList(R) {
  const L = [], add = (t, k, b, s) => { if (t) L.push({ t, k, b, s: s || '' }); }, e = k => R.e(k), land = R.task === 'land', d = R.td[0], end = R.c.react && R.c.react !== 'fight' ? R.c.tr : 1e9;
  if (R.c.gust !== 0) add(LW.TG, 'blue', 'Gust', R.A === 'ph' ? 'It lifts a wing' : 'It lifts the nose'); if (e('sw')) add(e('sw').t, 'amber', 'Gear up, new control law', R.ac === 'f22' ? 'The nose reacts twice as strongly' : 'The stick is far more sensitive'); if (R.pio && R.pio < end) add(R.pio, 'red', 'PIO', 'The corrections feed the swing');
  if (e('free')) add(e('free').t, 'green', 'Stick released', R.pio ? 'The aircraft calms down by itself' : ''); if (e('soft')) add(e('soft').t, 'green', 'Small, slow inputs', 'Close enough is good enough'); if (e('ga')) add(e('ga').t, 'green', 'Go-around', 'Thrust up, stick released, then a gentle climb'); if (e('wing')) add(e('wing').t, 'red', 'Wing tip hits', '');
  if (d) add(d.t, R.ac === 'f22' || d.fpm > 600 ? 'red' : d.fpm > 420 ? 'amber' : 'green', R.ac === 'f22' ? 'On its belly' : d.fpm > 600 ? 'Hard landing' : 'Touchdown', `${Math.round(d.fpm / 10) * 10} ft/min${land ? `, pitch ${neg(d.pitch.toFixed(1))}°` : ''}`); return L.sort((a, b) => a.t - b.t);
}
const EVL = () => RUN.evl || (RUN.evl = evList(RUN));
function updCall() {
  let c = null;
  if (running() && RUN) { if (!S.pr || PR.a) { let e = null; for (const x of EVL()) if (x.t <= S.t + 1e-6 && S.t - x.t < Math.max(1.6, 2.6 * S.rate)) e = x; if (e) c = [e.k, e.b, e.s]; } else { const w = RUN.e('sw'); if (w && S.t >= w.t && S.t - w.t < 2.4) c = ['amber', 'Gear up', '']; } }
  else if (S.scene === 'fly' && FLY.s && !FLY.res) { const s = FLY.s, w = s.ev.find(e => e.k === 'sw'); if (s.gnd) c = ['green', 'Touchdown', `${Math.round(s.td[0].fpm / 10) * 10} ft/min`]; else if (w && s.t - w.t < 2.2) c = ['amber', 'Something has changed', '']; else if (FLY.was && s.t - FLY.was < 0.9 && FLY.bad > 0.3) c = ['red', 'PIO', 'Let the stick go for two seconds']; else if (s.t < 3) c = ['blue', TASK[S.fly].n, S.fly === 'roll' ? 'Keep the wings on the green line' : 'Follow the green line with small inputs']; }
  else if (S.scene === 'fly' && FLY.res) { const v = flyVerdict(FLY.res); c = [{ ok: 'green', warn: 'amber', bad: 'red' }[v[0]], v[1], v[2]]; }
  const key = c ? c.join() : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<b>${c[1]}${c[2] ? `<span>${c[2]}</span>` : ''}</b>` : '';
}

/* ---------- Diagramme ---------- */
function prep(cv2, h) { const w = cv2.clientWidth; if (!w) return null; const r = Math.min(2, devicePixelRatio || 1); if (cv2.width !== Math.round(w * r) || cv2.height !== Math.round(h * r)) { cv2.width = Math.round(w * r); cv2.height = Math.round(h * r); } const g = cv2.getContext('2d'), cs = getComputedStyle(document.documentElement); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); g.textBaseline = 'middle'; return { g, w, h, ink: cs.getPropertyValue('--ar-text') || '#111', mu: cs.getPropertyValue('--ar-muted') || '#667' }; }
// Ganzer Durchlauf: oben Stick, unten Lage, beide um das Ziel
function drawChart(cv2, tr, k, t, T1, pio) {
  const q = prep(cv2, 190); if (!q || tr.length < 3) return; const { g, w, mu, ink } = q, x0 = 34, x1 = w - 8, X = v => x0 + (x1 - x0) * v / T1, L = tr, sk = k === 'ph' ? 'sx' : 'sy', mx = Math.max(3, ...L.filter(o => !o.gnd).map(o => Math.abs(dev(o, k)))), nice = mx > 12 ? 20 : mx > 6 ? 10 : mx > 3 ? 6 : 3;
  cv2._X = [x0, x1, T1]; if (pio) { g.fillStyle = 'rgba(224,54,75,.13)'; g.fillRect(X(pio[0]), 8, X(pio[1]) - X(pio[0]), 160); }
  const row = (y, h, f, c, a, n) => { g.strokeStyle = 'rgba(128,145,170,.35)'; g.lineWidth = 1; for (const v of [-1, 0, 1]) { g.beginPath(); g.moveTo(x0, y - v * h); g.lineTo(x1, y - v * h); g.stroke(); } txt(g, a[0], x0 - 5, y - h + 3, FNT(500, 10.5), mu, 'right'); txt(g, a[1], x0 - 5, y + h - 3, FNT(500, 10.5), mu, 'right'); g.beginPath(); let m = false; for (const o of L) { if (o.gnd) break; g[m ? 'lineTo' : 'moveTo'](X(o.t), y - clamp(f(o), -1.05, 1.05) * h); m = true; } g.strokeStyle = c; g.lineWidth = 2; g.stroke(); void n; };
  row(47, 34, o => o[sk], C.st, k === 'ph' ? ['right', 'left'] : ['pull', 'push']); row(130, 34, o => dev(o, k) / nice, C.own, ['+' + nice + '°', '−' + nice + '°']); for (let v = 0; v <= T1; v += T1 > 20 ? 5 : 2) txt(g, v + ' s', X(v), 180, FNT(500, 10.5), mu);
  if (t >= 0 && t <= T1) { g.strokeStyle = ink; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(t), 8); g.lineTo(X(t), 168); g.stroke(); }
}
// Stabilitätskarte: Verzögerung gegen Verstärkung mal Empfindlichkeit; oberhalb der Kurve wächst jede Schwingung
const MAP = { d: 0.4, K: 5 };
function drawMap(cv2, ac, axis, Td, K) {
  const q = prep(cv2, 210); if (!q) return; const { g, w, mu, ink } = q, x0 = 34, x1 = w - 10, y0 = 176, y1 = 10, X = v => x0 + (x1 - x0) * v / MAP.d, Y = v => y0 - (y0 - y1) * clamp(v, 0, MAP.K) / MAP.K; cv2._M = [x0, x1, y0, y1];
  const P = [...Array(41)].map((_, i) => { const d = i / 100, c = LW.critical(ac, axis, d).K; return [d, c]; }), area = (f, top, c) => { g.beginPath(); P.forEach(([d, c2], i) => g[i ? 'lineTo' : 'moveTo'](X(d), Y(f(c2)))); g.lineTo(x1, top); g.lineTo(x0, top); g.closePath(); g.fillStyle = c; g.fill(); };
  area(c => c, y1, 'rgba(224,54,75,.24)'); area(c => c, y0, 'rgba(232,160,30,.24)'); area(c => c * 0.6, y0, 'rgba(22,163,74,.26)'); g.beginPath(); P.forEach(([d, c], i) => g[i ? 'lineTo' : 'moveTo'](X(d), Y(c))); g.strokeStyle = C.red; g.lineWidth = 2.5; g.stroke();
  txt(g, 'Grows: PIO', x1 - 8, y1 + 16, FNT(700, 12.5), ink, 'right'); txt(g, 'Dies out', X(0.012), Y(0.55), FNT(700, 12.5), ink, 'left'); txt(g, 'Bobble', X(0.012), Y(P[0][1] * 0.79), FNT(700, 12.5), ink, 'left');
  for (const v of [0, 1, 2, 3, 4, 5]) txt(g, v ? '×' + v : '0', x0 - 6, Y(v), FNT(500, 10.5), mu, 'right'); for (const v of [0, 0.1, 0.2, 0.3, 0.4]) txt(g, v.toFixed(1) + ' s', clamp(X(v), x0 + 8, x1 - 8), y0 + 12, FNT(500, 10.5), mu); txt(g, 'Delay from the stick to the control surface', (x0 + x1) / 2, y0 + 27, FNT(500, 11), mu);
  g.fillStyle = '#fff'; g.beginPath(); g.arc(X(Math.min(Td, MAP.d)), Y(K), 8, 0, TAU); g.fill(); g.fillStyle = C.st; g.beginPath(); g.arc(X(Math.min(Td, MAP.d)), Y(K), 6, 0, TAU); g.fill();
}

/* ---------- Menü ---------- */
const CAT = ['No PIO', 'Category I', 'Category II', 'Category III'];
function verdict(R) {
  const c = R.c, d = R.td[0], cat = LW.category(R), re = c.react && c.react !== 'fight';
  if (R.ac === 'f22') return ['bad', 'Belly landing', `Swings up to ${R.max.toFixed(0)}° from the target${R.satP > 0.4 ? ', with the tail at its rate limit' : ''}.`];
  if (re && c.react === 'ga') return ['ok', 'Away from the ground', 'The climb gives time and height for the swing to die out.']; if (re) return R.td.length && d.fpm > 600 ? ['warn', 'Swing stopped, firm landing', `${Math.round(d.fpm / 10) * 10} ft/min. This close to the ground a go-around is better.`] : ['ok', R.pio ? 'Swing stopped' : 'Calm', c.react === 'free' ? 'Without the pilot the aircraft damps itself.' : 'Small, slow inputs do not feed the swing.'];
  if (cat) return ['bad', cat === 1 ? 'PIO, elevator keeps up' : cat === 2 ? 'PIO with rate limiting' : 'PIO after a sudden change', `Up to ${R.max.toFixed(1)}° from the target.` + (R.nz[0] < 0.7 ? ` ${neg(R.nz[0].toFixed(1))} to ${R.nz[1].toFixed(1)} g in the centre of the aircraft.` : '') + (d && d.fpm > 600 ? ` Touchdown at ${Math.round(d.fpm / 10) * 10} ft/min.` : '')];
  const k = R.A === 'ph' ? 'sx' : 'sy', n = LW.measure(R.tr, R.A, 6), b = n && n.n >= 4 && n.as > 0.12 && Math.max(...R.tr.filter(o => o.t > 3 && o.t < 7).map(o => Math.abs(o[k]))) > 0.12; return b ? ['warn', 'Bobble', 'A few swings, then it settles.'] : ['ok', 'No PIO', d ? `Touchdown at ${Math.round(d.fpm / 10) * 10} ft/min.` : 'The disturbance is corrected and forgotten.'];
}
function labPanel() {
  if (!RUN) return; const [c, b, s] = verdict(RUN), v = $('#labVerdict'); v.className = 'verdict ' + c; setHtml(v, `<b>${b}</b>${s}`); const cc = RUN.c, end = cc.react && cc.react !== 'fight' ? cc.tr + 0.6 : RUN.td[0] ? RUN.td[0].t : RUN.T; drawChart($('#labChart'), RUN.tr, RUN.A, S.t, RUN.T, RUN.pio ? [Math.max(LW.TG, RUN.pio - 2), end] : null);
  const G = cc.sw && S.t >= cc.sw.t ? cc.sw.G : cc.G || 1, K = cc.K2 && RUN.tr.length ? lerp(cc.K2, cc.K, smooth(cur.h, 8, 48)) : cc.K || 1; drawMap($('#labMap'), RUN.ac, RUN.A === 'ph' ? 'roll' : 'pitch', cc.Td || 0, K * G);
}
function flyVerdict(r) {
  const land = S.fly === 'land', what = S.ap === 'sw' ? ['The stick became three times as sensitive.', 'The delay rose to 0.35 s.', 'The control surfaces became slow.'][FLY.kind] || '' : ''; if (r.how === 'lost') return ['bad', 'Control lost', 'Let the stick spring back earlier. ' + what]; if (r.how === 'high') return ['warn', 'You climbed away', 'A go-around is a good choice, but here you should land.'];
  if (land) { const f = Math.round(r.td.fpm / 10) * 10, x = r.td.pitch; return x > 9.7 ? ['bad', 'Tail strike', `Pitch ${x.toFixed(1)}° at touchdown.`] : x < 0.3 ? ['bad', 'Nose gear first', `${f} ft/min.`] : f > 600 ? ['bad', 'Hard landing', `${f} ft/min. ${r.bad > 1 ? 'The swing decided when you touched down. ' : ''}${what}`] : r.bad > 1.5 ? ['warn', 'Down, but with PIO', `${f} ft/min, more by luck than by plan. ${what}`] : ['ok', 'Good landing', `${f} ft/min. ${what}`]; }
  return r.bad > 4 ? ['bad', 'PIO', `${Math.round(r.bad)} s of it. Smaller inputs, and let go when it swings. ${what}`] : r.bad > 0.8 ? ['warn', 'You got out of it', `${Math.round(r.bad)} s of PIO, then calm again. ${what}`] : r.e < (S.fly === 'roll' ? 2.5 : 1.6) ? ['ok', 'Smooth flying', what] : ['warn', 'Calm, but far from the target', 'You may correct a little sooner. ' + what];
}
function flyPanel() {
  const r = FLY.res, v = $('#flyVerdict'), tb = $('#flyTab'), box = $('#flyChart'); if (!r) { v.className = 'verdict'; setHtml(v, `<b>${TASK[S.fly].n}</b>${S.fly === 'land' ? 'Follow the green line down and touch down gently.' : `${TASK[S.fly].T} seconds. ` + (S.fly === 'roll' ? 'Push the stick left or right to bring the wings back to the green line.' : 'Pull or push to bring the nose to the green line.')}`); tb.hidden = box.hidden = true; return; }
  const [c, b, s] = flyVerdict(r); v.className = 'verdict ' + c; setHtml(v, `<b>${b}</b>${s}`); tb.hidden = false; const row = (n, x, k) => `<tr><td>${n}</td><td class="${k || ''}">${x}</td></tr>`; setHtml(tb, `<tr><th>Your flight</th><th></th></tr>` + row('Mean distance from the target', r.e.toFixed(1) + '°', r.e < 1.6 ? 'ok' : '') + row('Time in PIO', r.bad < 0.8 ? 'none' : Math.round(r.bad) + ' s', r.bad < 0.8 ? 'ok' : 'bad') + row('Mean stick deflection', Math.round(r.st * 100) + ' %'));
  box.hidden = false; drawChart(box, FLY.tr, axisK(), -1, r.T, null);
}
