// Anzeigen: Karte oben rechts (Seitenansicht, Pitch bis zur Heckgrenze, Stick, Schub, Spoiler), Ansage, Diagramm Pitch über Zeit, Menü.
function setOut(id, v) { const e = typeof id === 'string' ? $(id) : id; if (e && e.textContent !== v) e.textContent = v; }
function setHtml(id, v) { const e = typeof id === 'string' ? $(id) : id; if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }
const FNT = (w, s) => `${w} ${s}px Inter, system-ui, sans-serif`;
const mmss = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
const hudCv = $('#hudCv'), PMAX = LW.pitchLimit(0), PEXT = LW.pitchLimit(1), GOOD = '#42e283', WARN = '#ffc233', BAD = '#ff7a85', neg = s => String(s).replace('-', '−');
const txt = (g, s, x, y, f, c, a) => { g.font = f; g.fillStyle = c; g.textAlign = a || 'center'; g.fillText(s, x, y); };
// Seitenansicht: Drehpunkt am Hauptfahrwerk, Nase rechts; k Pixel je Meter
function sideJet(g, k, c) {
  g.fillStyle = c; const p = L => { g.beginPath(); L.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * k, -y * k)); g.closePath(); g.fill(); };
  p([[-22.5, 4.9], [-20.5, 5.7], [21, 5.75], [22, 4.4], [21, 2.2], [19, 1.8], [-8, 1.75], [-12.25, 2.1], [-22.5, 4.4]]); p([[-22, 5], [-23, 11.7], [-20.6, 11.7], [-14.4, 5.7]]); p([[-23.6, 5.4], [-20.4, 5.7], [-20.2, 5.3], [-23.4, 4.9]]); p([[3, 0.75], [7, 0.75], [7, 2.9], [3, 2.9]]); p([[-0.6, 0.6], [0.6, 0.6], [0.35, 3], [-0.35, 3]]); p([[16.3, 0.4], [17.3, 0.4], [17, 2], [16.6, 2]]);
  g.beginPath(); g.arc(0, -0.58 * k, 0.6 * k, 0, TAU); g.arc(16.9 * k, -0.4 * k, 0.42 * k, 0, TAU); g.fill();
}
const marg = (p, l, tail) => tail < 0.02 && l < 13 ? BAD : l - p < 1.7 ? WARN : GOOD;
function drawHud() {
  const g = hudCv.getContext('2d'), W = hudCv.width, H = hudCv.height; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0b111c'; g.fillRect(0, 0, W, H); if (!cur) return;
  const geo = S.scene === 'geo', p = cur.th / DEG, lim = Math.min(20, geo ? LW.pitchLimit(S.ext) : cur.lim), tail = geo ? LW.clear(p, 0, S.ext).tail : cur.tail, col = marg(p, lim, tail), low = cur.h < 5;
  g.fillStyle = '#141d2c'; g.fillRect(8, 8, W - 16, 122); g.save(); g.beginPath(); g.rect(8, 8, W - 16, 122); g.clip(); const gy = 112, k = 6.4, y = gy - Math.min(cur.h * k, 30); g.strokeStyle = '#6f7f97'; g.lineWidth = 3; g.beginPath(); g.moveTo(8, gy); g.lineTo(W - 8, gy); g.stroke();
  g.save(); g.translate(196, y); g.rotate(-cur.th); sideJet(g, k, '#fff'); g.restore(); if (low) { g.save(); g.translate(196, y); const a = lim * DEG; g.strokeStyle = 'rgba(255,122,133,.75)'; g.setLineDash([7, 6]); g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, 0); g.lineTo(-Math.cos(0) * 170, 0); g.stroke(); g.restore(); void a; } g.restore();
  txt(g, tail < 0.02 ? 'TAIL TOUCHES' : tail < 10 ? 'Tail ' + (tail < 1 ? Math.round(tail * 100) + ' cm' : tail.toFixed(1) + ' m') : 'Tail clear', 20, 32, FNT(800, 21), col, 'left');
  // Pitch gegen Grenze
  const x0 = 16, w = W - 32, X = v => x0 + w * clamp((v + 2) / 18, 0, 1); txt(g, 'Pitch', x0, 160, FNT(600, 20), '#9fb0c6', 'left'); txt(g, neg((Math.abs(p) < 0.05 ? 0 : p).toFixed(1)) + '°', 120, 161, FNT(800, 27), col, 'left'); txt(g, lim > 15.9 ? 'no limit' : 'limit ' + lim.toFixed(1) + '°', W - 16, 160, FNT(700, 20), '#ff9aa4', 'right');
  g.fillStyle = '#263145'; g.fillRect(x0, 172, w, 18); g.fillStyle = '#6b2431'; g.fillRect(X(lim), 172, x0 + w - X(lim), 18); g.fillStyle = col; g.fillRect(Math.min(X(0), X(p)), 172, Math.abs(X(p) - X(0)), 18); g.fillStyle = '#fff'; g.fillRect(X(lim) - 2, 167, 4, 28); g.fillStyle = '#9fb0c6'; g.fillRect(X(0) - 1, 172, 2, 18);
  if (geo) { txt(g, S.ext ? 'Shock absorbers extended' : 'Shock absorbers compressed', W / 2, 226, FNT(700, 20), '#fff'); return; }
  const ft = cur.h < LW.AC.EXT + 0.02 ? 0 : (cur.h - LW.AC.EXT) / FT, cell = [[66, 'Height, ft', ft < 9.95 && ft > 0 ? ft.toFixed(1) : fmt(ft)], [190, 'Speed, kt', String(Math.round(cur.kt))], [314, 'Rotation, °/s', neg((Math.abs(cur.q / DEG) < 0.05 ? 0 : cur.q / DEG).toFixed(1))]]; for (const [x, n, v] of cell) { txt(g, v, x, 226, FNT(800, 28), '#fff'); txt(g, n, x, 246, FNT(600, 16), '#9fb0c6'); }
  const sy = clamp(cur.sy, -1, 1), sx = 128, bar = (y, n, v) => { txt(g, n, x0, y + 13, FNT(600, 17), '#9fb0c6', 'left'); g.fillStyle = '#263145'; g.fillRect(sx, y, W - 16 - sx, 14); g.fillStyle = '#ff9f1c'; v(W - 16 - sx, y); };
  bar(262, 'Stick', (L, y) => { const m = sx + L / 2; g.fillRect(Math.min(m, m + sy * L / 2), y, Math.abs(sy) * L / 2, 14); g.fillStyle = '#fff'; g.fillRect(m - 1, y - 2, 2, 18); }); txt(g, sy > 0.08 ? 'pull' : sy < -0.08 ? 'push' : '', sy > 0 ? sx + 24 : W - 40, 275, FNT(700, 15), '#cfdcec'); bar(284, 'Thrust', (L, y) => g.fillRect(sx, y, L * clamp(cur.thr || 0, 0, 1), 14)); bar(306, 'Spoilers', (L, y) => g.fillRect(sx, y, L * clamp(cur.spo || 0, 0, 1), 14));
}

/* ---------- Ereignisse und Ansage ---------- */
const callEl = $('#call');
function evList(R) {
  const L = [], add = (e, k, b, s) => { if (e) L.push({ t: e.t, k, b, s: s || '' }); }, e = k => R.e(k), d = v => v.toFixed(1) + '°';
  if (R.to) {
    const r = e('rot'), c = S.to; add(r, c === 'ok' || c === 'slow' || c === 'shear' ? 'blue' : 'red', 'Rotation', { fast: 'Far too quick', early: '14 kt too early', weight: 'The speed is right only for 69 t', trim: 'The nose rises by itself', shear: 'And the headwind drops', slow: 'Only about 1° per second' }[c] || Math.round(r.kt) + ' kt, 3° per second');
    if (c === 'trim' || c === 'early') add(e('vr'), 'blue', 'VR', 'The nose is already up'); add(e('lift'), e('tail') ? 'amber' : 'green', 'Lift-off', 'Pitch ' + d(e('lift').pitch) + ', ' + Math.round(e('lift').kt) + ' kt'); add(e('scr'), 'green', '35 ft', fmt(Math.round(e('scr').x / 10) * 10) + ' m down the runway');
  } else {
    add(e('flare'), 'blue', 'Flare', 'At about ' + Math.round(e('flare').h) + ' ft'); if (LDC[S.ld].a && S.ld !== 'roll') add({ t: R.td[0].t - 0.9 }, 'amber', 'Late flare', 'Thrust is not at idle'); else add(e('idle'), 'blue', 'Retard', 'Thrust levers idle');
    R.td.forEach((q, i) => add(q, q.fpm > 600 ? 'red' : q.fpm > 360 ? 'amber' : 'green', ['Touchdown', 'Second touchdown', 'Third touchdown'][i] || 'Touchdown', `Pitch ${d(q.pitch)}, ${Math.round(q.fpm / 10) * 10} ft/min`));
    const b = { hold: 'Hold the pitch', pull: 'The stick comes back', push: 'The stick goes forward', ga: 'TOGA, hold the pitch' }[S.after]; if (e('ga')) add(e('ga'), S.after === 'gapull' ? 'red' : 'amber', 'Go-around', S.after === 'gapull' ? 'TOGA, and the stick fully back' : 'TOGA, hold the pitch'); else if (e('bounce')) add(e('bounce'), /pull|push/.test(S.after) ? 'red' : 'amber', 'Bounce', b);
    add(e('climb'), 'green', 'Rotate gently', 'Speed is back at VAPP'); add(e('nose'), 'red', 'Nose gear first', 'It was not built for this'); add(e('ndn'), 'green', 'Nose wheel down', ''); add(e('stop'), 'green', 'Stopped', fmt(Math.round(R.stopX / 10) * 10) + ' m');
  }
  add(e('tail'), 'red', 'Tail strike', e('tail') && 'At ' + d(e('tail').pitch) + ' of pitch'); return L.sort((a, b) => a.t - b.t);
}
const EVL = () => RUN.evl || (RUN.evl = evList(RUN));
function updCall() {
  let c = null;
  if (running() && RUN) { let e = null; for (const x of EVL()) if (x.t <= S.t + 1e-6 && S.t - x.t < Math.max(1.4, 2.4 * S.rate) && !(e && e.k === 'red' && x.k !== 'red' && x.t - e.t < 1.6)) e = x; if (e) c = [e.k, e.b, e.s]; }
  else if (S.scene === 'fly' && FLY.s && !FLY.res) {
    const s = FLY.s, tail = s.ev.find(x => x.k === 'tail'), nose = s.ev.find(x => x.k === 'nose'), vr = s.VR;
    if (tail && s.t - tail.t < 2.5) c = ['red', 'Tail strike', 'At ' + tail.pitch.toFixed(1) + '° of pitch']; else if (nose && s.t - nose.t < 2.5) c = ['red', 'Nose gear first', ''];
    else if (S.mode === 'rot') c = s.air ? s.H > 3 ? ['green', 'Lift-off', 'On to about 15°'] : ['green', 'Lift-off', 'Keep the rate'] : s.kt < vr ? ['blue', Math.round(s.kt) + ' kt', 'Rotate at ' + Math.round(vr) + ' kt'] : s.th < 1 * DEG ? ['amber', 'Rotate', 'Pull gently, about 3° per second'] : null;
    else { const h = (s.H - LW.AC.EXT) / FT; c = !FLY.mine ? ['blue', 'Autopilot flies', 'Your controls from the first touchdown'] : FLY.toga ? s.kt < s.vapp ? ['amber', 'Go-around', 'Hold the pitch until ' + Math.round(s.vapp) + ' kt'] : ['green', Math.round(s.kt) + ' kt', 'Now pull gently'] : s.air ? ['amber', 'Bounce ' + Math.max(0, h).toFixed(0) + ' ft', FLY.idle ? 'Hold the pitch' : 'Idle or TOGA? Hold the pitch'] : s.td.length > 1 ? FLY.idle ? ['green', 'On the runway', 'Spoilers out'] : ['amber', 'Press Idle', 'The spoilers wait for it'] : null; }
  }
  const key = c ? c.join() : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<b>${c[1]}${c[2] ? `<span>${c[2]}</span>` : ''}</b>` : '';
}

/* ---------- Diagramm: Pitch und Heckgrenze über der Zeit ---------- */
function drawChart(cv2, R, t, win) {
  const w = cv2.clientWidth; if (!w || !R) return; const r = Math.min(2, devicePixelRatio || 1), h = 190; if (cv2.width !== Math.round(w * r)) { cv2.width = Math.round(w * r); cv2.height = Math.round(h * r); } const g = cv2.getContext('2d'), cs = getComputedStyle(document.documentElement), ink = cs.getPropertyValue('--ar-text') || '#111', mu = cs.getPropertyValue('--ar-muted') || '#667';
  g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); const [t0, t1] = win, x0 = 30, x1 = w - 8, y0 = h - 22, y1 = 10, X = v => x0 + (x1 - x0) * (v - t0) / (t1 - t0), Y = v => y0 - (y0 - y1) * (clamp(v, -2, 16) + 2) / 18, L = R.tr.filter(o => o.t >= t0 && o.t <= t1);
  g.font = FNT(500, 11); g.textBaseline = 'middle'; for (const v of [0, 5, 10, 15]) { g.strokeStyle = 'rgba(128,145,170,.28)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, Y(v)); g.lineTo(x1, Y(v)); g.stroke(); txt(g, v + '°', x0 - 6, Y(v), FNT(500, 11), mu, 'right'); } for (let v = Math.ceil(t0 / 2) * 2; v <= t1; v += 2) txt(g, (v - win[2] > 0 ? '+' : '') + neg(Math.round(v - win[2])) + ' s', X(v), h - 9, FNT(500, 10.5), mu);
  if (!L.length) return; g.save(); g.beginPath(); g.rect(x0, y1 - 2, x1 - x0, y0 - y1 + 4); g.clip(); g.beginPath(); g.moveTo(X(L[0].t), Y(16)); L.forEach(o => g.lineTo(X(o.t), Y(o.lim))); g.lineTo(X(L[L.length - 1].t), Y(16)); g.closePath(); g.fillStyle = 'rgba(224,54,75,.16)'; g.fill(); const line = (f, c, lw) => { g.beginPath(); L.forEach((o, i) => g[i ? 'lineTo' : 'moveTo'](X(o.t), Y(f(o)))); g.strokeStyle = c; g.lineWidth = lw; g.stroke(); }; line(o => o.lim, C.red, 2); line(o => o.th / DEG, '#1d8cff', 3); g.restore();
  for (const o of L) if (o.tail < 0.02 && o.h < 0.6) { g.fillStyle = C.red; g.beginPath(); g.arc(X(o.t), Y(o.th / DEG), 5, 0, TAU); g.fill(); break; } if (t >= t0 && t <= t1) { g.strokeStyle = ink; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(t), y1); g.lineTo(X(t), y0); g.stroke(); }
}
// Ausschnitt [von, bis, Nullpunkt]: vom Beginn der Rotation oder dem ersten Aufsetzen an
const chartWin = R => { const a = R.to ? R.e('rot') : R.td[0], e = R.e('tail') || R.e('climb') || R.e('lift') || R.td[1] || a; return [a.t - 2, Math.max(a.t + 7, e.t + 3), a.t]; };

/* ---------- Menü ---------- */
function verdict(R) {
  const tl = R.e('tail'), lift = R.e('lift');
  if (R.to) { const q = LW.rotation(R); if (tl) return ['bad', 'Tail strike', `The pitch reaches ${tl.pitch.toFixed(1)}° before the wheels are far enough off the runway.`]; if (S.to === 'slow') return ['warn', 'No contact, but a long take-off', `35 ft only after ${fmt(Math.round(R.e('scr').x / 10) * 10)} m. The calculated distances no longer hold.`]; return ['ok', 'Clean lift-off', `At ${lift.pitch.toFixed(1)}°. The tail stays ${Math.round(q.low * 100)} cm above the runway.`]; }
  if (tl) return ['bad', 'Tail strike', `At ${tl.pitch.toFixed(1)}° of pitch, ${(tl.t - R.td[0].t).toFixed(1)} s after the first touchdown.`]; if (R.e('nose')) return ['bad', 'Nose gear hits first', 'It can collapse, and the aircraft may start to porpoise.']; if (R.ga) return ['ok', 'Safe go-around', S.after === 'ga' ? 'Pitch held until the speed is back.' : '']; if (R.td[1] && R.td[1].x > 900) return ['bad', 'Landed far too late', `Second touchdown after ${fmt(Math.round(R.td[1].x / 10) * 10)} m, with ${Math.round(R.td[1].kt)} kt left. Go around instead.`];
  if (R.td[1]) return ['ok', 'Safe second touchdown', `${Math.round(R.td[1].fpm / 10) * 10} ft/min after ${fmt(Math.round(R.td[1].x / 10) * 10)} m.`]; return ['ok', 'Good landing', `Touchdown at ${R.td[0].pitch.toFixed(1)}° of pitch, ${(PMAX - R.td[0].pitch).toFixed(1)}° below the limit.`];
}
function runPanel(id) {
  if (!RUN || RUN.to !== (id === 'to')) return; const [c, b, s] = verdict(RUN), v = $(`#${id}Verdict`); v.className = 'verdict ' + c; setHtml(v, `<b>${b}</b>${s}`);
  const host = $(`#${id}Ev`); if (host._r !== RUN) { host._r = RUN; host.innerHTML = EVL().map(e => `<button type="button" class="ev" data-t="${e.t}"><span>${mmss(e.t)}</span><b>${e.b}</b><small>${e.s || ' '}</small></button>`).join(''); host.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { setTime(+b.dataset.t + 0.02); S.play = false; syncUi(); })); }
  let l = null; host.querySelectorAll('.ev').forEach(b => { b.classList.remove('now'); if (+b.dataset.t <= S.t + 0.03) l = b; }); if (l) l.classList.add('now'); drawChart($(`#${id}Chart`), RUN, S.t, chartWin(RUN));
}
function flyVerdict(R) {
  const tl = R.e('tail');
  if (tl && tl.pitch > 16 || !tl && R.how === 'lost') return ['bad', 'Control lost', 'You pulled far too much. Try again with small inputs.'];
  if (tl) return ['bad', 'Tail strike', `At ${tl.pitch.toFixed(1)}° of pitch. ` + (S.mode === 'rot' ? 'Start at VR and pull more gently.' : 'Leave the stick alone after the bounce.')];
  if (S.mode === 'rot') { if (R.how === 'far') return ['bad', 'Over the end of the runway', 'You did not rotate, or far too slowly.']; const q = LW.rotation(R); return q.rate < 2 ? ['warn', 'Too slow', 'No contact, but the take-off gets long.'] : ['ok', 'Clean rotation', `The tail stays ${Math.round(q.low * 100)} cm above the runway.`]; }
  if (R.e('nose')) return ['bad', 'Nose gear first', 'You pushed. Hold the pitch instead.']; if (R.how === 'far') return ['bad', 'Runway used up', 'Decide early: idle or TOGA.']; if (FLY.toga) return R.tr[R.tr.length - 1].h > 20 ? ['ok', 'Safe go-around', FLY.hop === 'high' ? 'The right choice after a high bounce.' : 'Always allowed, even after a light bounce.'] : ['warn', 'Go-around not finished', '']; if (!FLY.idle) return ['bad', 'Thrust stayed on', 'Decide: idle after a light bounce, TOGA after a high one.'];
  const d = R.td[R.td.length - 1]; if (R.td.length < 2) return ['ok', 'No bounce at all', 'Idle at once let the spoilers extend and held the aircraft down.']; if (FLY.hop === 'high') return ['warn', 'Landed after a high bounce', `Last touchdown after ${fmt(Math.round(d.x / 10) * 10)} m. Go around next time.`]; return R.sinkMax && d.fpm > 600 ? ['bad', 'Hard second touchdown', `${Math.round(d.fpm / 10) * 10} ft/min.`] : ['ok', 'Bounce under control', `Down again after ${fmt(Math.round(d.x / 10) * 10)} m.`];
}
function flyPanel() {
  const R = FLY.res, v = $('#flyVerdict'), tb = $('#flyTab'), box = $('#flyChart'); $('#hopBox').hidden = S.mode !== 'bounce';
  if (!R) { v.className = 'verdict'; setHtml(v, S.mode === 'rot' ? `<b>Take-off in progress</b>Wait for ${Math.round(LW.vrot(LW.MTO))} kt, then pull about 3° per second.` : '<b>Landing in progress</b>After the first touchdown you hold stick and levers. Time runs at half speed.'); tb.hidden = box.hidden = true; return; }
  const [c, b, s] = flyVerdict(R); v.className = 'verdict ' + c; setHtml(v, `<b>${b}</b>${s}`); const L = S.mode === 'rot' ? LW.rateTo(R, LW.vrot(LW.MTO)) : R.td.length ? LW.rateBounce(R) : []; tb.hidden = !L.length; setHtml(tb, `<tr><th>Your ${S.mode === 'rot' ? 'rotation' : 'bounce'}</th><th></th></tr>` + L.map(r => `<tr><td>${r.n}</td><td class="${r.c === 'bad' ? 'bad' : r.c === 'ok' ? 'ok' : ''}">${neg(r.v)}</td></tr>`).join(''));
  box.hidden = false; const i = R.tr.find(o => o.th > 1 * DEG), a = S.mode === 'rot' ? i ? i.t : 1 : R.td.length ? R.td[0].t : 1; drawChart(box, R, -1, [a - 2, a + (S.mode === 'rot' ? 8 : 12), a]);
}
function geoPanel() {
  const l = LW.pitchLimit(S.ext), p = Math.min(S.pitch, l), g = LW.clear(p, 0, S.ext).tail, v = $('#geoVerdict'); v.className = 'verdict ' + (g <= 0.02 ? 'bad' : g < 0.4 ? 'warn' : 'ok'); setHtml(v, g <= 0.02 ? `<b>The tail touches at ${l.toFixed(1)}°</b>${S.ext ? 'With extended shock absorbers.' : 'With compressed shock absorbers.'}` : `<b>${g < 1 ? Math.round(g * 100) + ' cm' : g.toFixed(1) + ' m'} left at the tail</b>${(l - p).toFixed(1)}° until it touches.`);
}
