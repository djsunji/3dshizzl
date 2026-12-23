// Anzeigen: Karte oben rechts (Seite WHEEL oder Fahrt und Steuerung), Ansage, Diagramm, Tabellen und Urteile im Menü.
function setOut(id, v) { const e = typeof id === 'string' ? $(id) : id; if (e && e.textContent !== v) e.textContent = v; }
function setHtml(id, v) { const e = typeof id === 'string' ? $(id) : id; if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }
const FNT = (w, s) => `${w} ${s}px Inter, system-ui, sans-serif`;
const mmss = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
const hudCv = $('#hudCv'), GOOD = '#42e283', WARN = '#ffc233', BAD = '#ff7a85', GREY = '#9fb0c6';
const txt = (g, s, x, y, f, c, a) => { g.font = f; g.fillStyle = c; g.textAlign = a || 'center'; g.fillText(s, x, y); };
const hbar = (g, y, n, v, c, W) => { txt(g, n, 16, y + 14, FNT(600, 18), GREY, 'left'); g.fillStyle = '#263145'; g.fillRect(158, y, W - 174, 15); g.fillStyle = c || '#ff9f1c'; g.fillRect(158, y, (W - 174) * clamp(v, 0, 1), 15); };
// Seite WHEEL, vereinfacht: zwei Dreiecke je Bein, grün verriegelt, rot nicht verriegelt, leer oben
function wheelPage(g, W, st, title, sub, col) {
  txt(g, 'WHEEL', 16, 30, FNT(700, 21), '#fff', 'left'); g.fillStyle = '#fff'; g.fillRect(16, 35, 72, 2);
  const T3 = (x, y, L) => { L.forEach((c, i) => { const a = x + (i ? 5 : -31); g.beginPath(); g.moveTo(a, y); g.lineTo(a + 26, y); g.lineTo(a + 13, y + 24); g.closePath(); g.lineWidth = 3; g.strokeStyle = c === 'g' ? '#22e06b' : c === 'r' ? '#ff3b4e' : '#46536a'; g.stroke(); if (c) { g.fillStyle = g.strokeStyle; for (let k = 0; k < 4; k++) g.fillRect(a + 6 + k * 1.6, y + 4 + k * 5, 14 - k * 3.2, 2.4); } }); };
  T3(190, 62, st.tri.n); T3(74, 142, st.tri.l); T3(306, 142, st.tri.r); g.strokeStyle = '#c9d3e2'; g.lineWidth = 2.5; for (const [x, y] of [[190, 100], [74, 180], [306, 180]]) { g.beginPath(); g.moveTo(x - 26, y); g.lineTo(x + 26, y); g.stroke(); for (let i = -1; i <= 1; i += 2) g.strokeRect(x + i * 22 - 5, y + 5, 10, 24); }
  txt(g, 'LEFT', 74, 230, FNT(600, 15), GREY); txt(g, 'NOSE', 190, 150, FNT(600, 15), GREY); txt(g, 'RIGHT', 306, 230, FNT(600, 15), GREY);
  if (S.scene === 'gear' && S.mode === 'grav') { g.save(); g.translate(190, 196); g.strokeStyle = '#ffc233'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 24, 0, TAU); g.stroke(); g.rotate(st.crank * TAU); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -24); g.stroke(); g.fillStyle = '#ffc233'; g.beginPath(); g.arc(0, -24, 6, 0, TAU); g.fill(); g.restore(); txt(g, Math.min(3, Math.floor(st.crank + 0.02)) + ' of 3 turns', 190, 245, FNT(600, 15), '#ffc233'); }
  txt(g, title, W / 2, 284, FNT(800, 22), col); txt(g, sub, W / 2, 312, FNT(600, 16.5), GREY);
}
function gearState() {
  if (S.scene === 'pass') return S.lock ? [cur.g, 'LDG GEAR DN', 'All legs locked', GOOD] : [cur.g, 'GEAR NOT DOWNLOCKED', 'Left leg: not locked', BAD];
  const st = cur.g, mv = moving(); if (st.ok && !mv) return [st, 'LDG GEAR DN', S.fault === 'sens' ? 'One green per leg is enough' : S.fault === 'skew' ? 'But: N/W STRG FAULT' : st.nws ? 'All legs locked' : 'No nose wheel steering', GOOD];
  if (S.fault === 'hyd' && S.mode === 'lever') return [st, S.t > 8 ? 'GEAR NOT DOWNLOCKED' : 'Lever down', S.t > 8 ? 'Nothing has moved' : ' ', S.t > 8 ? BAD : '#fff'];
  return mv ? [st, S.t < 2 && !st.n && !st.r ? 'Gear up' : S.mode === 'grav' && S.t < 6.8 ? 'Turning the crank' : 'In transit', ' ', '#fff'] : [st, 'GEAR NOT DOWNLOCKED', S.fault === 'nose' ? 'Nose gear' : 'Left main gear', BAD];
}
// Flugzeug von vorn (Hauptfahrwerk fehlt) oder von der Seite (Bugfahrwerk fehlt), Triebwerke grün solange sie laufen
function sketch(g, o, W) {
  const q = AG.GEAR[S.gear], side = AG.side(S.gear), m = 7.2, y0 = 104; g.save(); g.beginPath(); g.rect(0, 0, W, 112); g.clip(); g.strokeStyle = '#7d8aa0'; g.lineWidth = 3; g.beginPath(); g.moveTo(14, y0); g.lineTo(W - 14, y0); g.stroke();
  const h = Math.min(o.h, 3), eng = (x, y, on, r) => { g.fillStyle = o.fire ? '#ff6a2a' : on ? GOOD : '#6d7a90'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }, wh = (x, y, r) => { g.fillStyle = '#e8edf5'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }; g.lineCap = 'round';
  if (side) { const M = 10.4; g.translate(W / 2, y0 - h * M); g.rotate(-o.ph); g.strokeStyle = '#fff'; g.lineWidth = 6; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, -2.7 * M); g.lineTo(-s * 14.2 * M, -4.1 * M); g.stroke(); } g.fillStyle = '#fff'; g.beginPath(); g.arc(0, -3.8 * M, 2 * M, 0, TAU); g.fill(); eng(5.75 * M, -1.75 * M, o.onL, 1.25 * M); eng(-5.75 * M, -1.75 * M, o.onR, 1.25 * M); g.strokeStyle = '#e8edf5'; g.lineWidth = 4; if (q.l) { g.beginPath(); g.moveTo(3.4 * M, -2.6 * M); g.lineTo(3.8 * M, -0.6 * M); g.stroke(); wh(3.8 * M, -0.6 * M, 6.4); } if (q.r) { g.beginPath(); g.moveTo(-3.4 * M, -2.6 * M); g.lineTo(-3.8 * M, -0.6 * M); g.stroke(); wh(-3.8 * M, -0.6 * M, 6.4); } if (q.nw) wh(0, -0.4 * M, 4.5); }
  else { g.translate(W / 2 + 10, y0 - h * m); g.rotate(-o.th); g.fillStyle = '#fff'; g.beginPath(); [[21.9, 3.2], [20.5, 2.2], [17.5, 1.82], [-9, 1.75], [-22, 4.9], [-22, 5.6], [18, 5.8], [20.6, 4.9]].forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](a * m, -b * m)); g.closePath(); g.fill(); g.beginPath(); g.moveTo(-16 * m, -5.6 * m); g.lineTo(-21 * m, -11.5 * m); g.lineTo(-22.5 * m, -11.5 * m); g.lineTo(-21 * m, -5.4 * m); g.fill(); g.fillStyle = o.fire ? '#ff6a2a' : o.onL ? GOOD : '#6d7a90'; g.fillRect(3.4 * m, -3 * m, 4 * m, 2.5 * m); if (q.l) wh(0, -0.6 * m, 5.4); if (q.nw) wh(16.9 * m, -0.4 * m, 4); }
  g.restore();
}
const used = o => o.gs < 2 || o.air > 0.5 ? 0 : AG.side(S.gear) ? Math.abs(o.sx) : o.capP ? clamp(1 / o.capP, 0, 1) : 0;
function drawHud() {
  const g = hudCv.getContext('2d'), W = hudCv.width, H = hudCv.height; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0b111c'; g.fillRect(0, 0, W, H); if (!cur) return; const sc = S.scene, o = cur;
  if (sc === 'gear' || sc === 'pass') { const q = gearState(); wheelPage(g, W, q[0], q[1], q[2], q[3]); return; }
  const cell = (x, y, n, v, c, s) => { txt(g, v, x, y, FNT(800, s || 34), c || '#fff'); txt(g, n, x, y + 21, FNT(600, 17), GREY); }; sketch(g, o, W);
  if (sc === 'rest') { const L = DOOR.map(d => [d.n, sillAt(d, -1, o), sillAt(d, 1, o)]); txt(g, 'Door sill, m', 16, 144, FNT(700, 18), '#fff', 'left'); txt(g, 'Left', 240, 144, FNT(600, 17), GREY); txt(g, 'Right', 330, 144, FNT(600, 17), GREY); L.forEach((q, i) => { const y = 176 + i * 34; txt(g, 'Door ' + q[0], 16, y, FNT(600, 19), GREY, 'left'); [1, 2].forEach(k => { const a = slideAng(q[k]); txt(g, q[k].toFixed(1), k > 1 ? 330 : 240, y, FNT(800, 24), a < 20 || a > 45 ? WARN : GOOD); }); }); return; }
  const met = o.met > 2500 || (S.gear === 'skew' && o.cN > 0.02); cell(74, 152, 'Speed, kt', String(Math.round(o.gs))); if (o.air > 0.5) cell(200, 152, 'Height, ft', fmt(o.alt / FT)); else cell(200, 152, 'On metal, m', fmt(o.metal), o.metal > 1 ? WARN : '#fff'); const on = (o.onL > 0.5 ? 1 : 0) + (o.onR > 0.5 ? 1 : 0); cell(318, 152, 'Engines', on === 2 ? 'ON' : on ? (o.onL > 0.5 ? 'L only' : 'R only') : 'OFF', o.fire > 0.05 ? BAD : on ? GOOD : '#fff', on === 1 ? 26 : 34);
  const u = used(o), nose = !AG.side(S.gear); if (!AG.both(S.gear) && S.gear !== 'down') hbar(g, 196, nose ? 'Elevator' : 'Ailerons', met && nose ? 0 : u, u > 0.85 ? '#ff5a68' : u > 0.65 ? '#ffc233' : '#42e283', W); hbar(g, 224, 'Load on metal', (o.met || 0) / 3e5, '#ff8f3a', W); hbar(g, 252, 'Brakes', Math.max(o.brL, o.brR), 0, W); hbar(g, 280, 'Spoilers', o.spo, 0, W);
  txt(g, 'Pedals', 16, 322, FNT(600, 18), GREY, 'left'); g.fillStyle = '#263145'; g.fillRect(158, 308, W - 174, 15); const mid = 158 + (W - 174) / 2, p = clamp(o.dr || 0, -1, 1) * (W - 174) / 2; g.fillStyle = '#ff9f1c'; g.fillRect(Math.min(mid, mid + p), 308, Math.abs(p), 15); g.fillStyle = '#fff'; g.fillRect(mid - 1, 305, 2, 21);
}

/* ---------- Ereignisse und Ansage ---------- */
const callEl = $('#call');
function evList(R) {
  if (R.evg) return R.evg.map(([t, k, b, s]) => ({ t, k, b, s })); if (!R.tr) return S.scene === 'pass' ? [{ t: 9.5, k: 'amber', b: 'Low pass at the tower', s: 'Does the leg hold? Nobody can see it.' }] : [];
  const L = [], g = R.c.gear, nose = AG.isNose(g), add = (k, c, b, s) => { const q = R.e(k); if (q) L.push({ t: q.t, k: c, b, s: s ? (typeof s === 'function' ? s(q) : s) : '' }); }, kt = q => Math.round(q.kt) + ' kt', early = R.td[0] && (q => q && q.t < R.td[0].t - 6);
  const sd = AG.side(g); if (sd < 0 && R.e('offL')) add('offL', 'blue', 'Left engine off', 'Before its nacelle touches'); if (R.e('offB') && R.e('offB').kt > 3) { const e = R.e('offB'); L.push({ t: e.t, k: early && early(e) ? 'red' : 'blue', b: 'Engines off', s: early && early(e) ? 'Far too early' : 'Fuel is cut' }); }
  add('td', 'blue', 'Touchdown', kt); add('lower', 'green', nose ? 'Nose comes down' : 'Wing comes down', 'On purpose, gently'); if (nose && R.e('noseT')) add('noseT', 'amber', 'Nose wheels touch', kt); else if (g === 'mains') add('noseT', 'blue', 'Nose wheels touch', '');
  add('metal', AG.both(g) ? 'amber' : R.imp > AG.HARD ? 'red' : 'amber', AG.both(g) ? 'Fuselage on the runway' : 'Engine on the runway', kt); add('noseB', R.imp > AG.HARD ? 'red' : 'amber', 'Nose on the runway', kt); add('fire', 'red', 'Engine fire', 'Fuel still flows to it'); add('off', 'red', 'Off the runway', ''); add('end', 'red', 'Off the end', ''); add('stop', 'green', 'Stopped', R.stop ? r10(R.stop - R.td[0].x) + ' m after touchdown' : ''); return L.sort((a, b) => a.t - b.t);
}
const EVL = () => RUN.live ? evList(Object.assign({}, RUN, { imp: 0, stop: 0 })) : RUN.evl || (RUN.evl = evList(RUN));
function updCall() {
  let c = null; if (RUN && S.scene !== 'rest') { let e = null; for (const x of EVL()) if (x.t <= S.t + 1e-6 && S.t - x.t < Math.max(1.8, 2.8 * S.rate) && !(e && e.k === 'red' && x.k !== 'red' && x.t - e.t < 1.6)) e = x; if (e) c = [e.k, e.b, e.s]; }
  if (S.scene === 'live' && LV.done && LV.j) c = [LV.j[0] === 'ok' ? 'green' : LV.j[0] === 'bad' ? 'red' : 'amber', LV.j[1], ''];
  const key = c ? c.join() : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<b>${c[1]}${c[2] ? `<span>${c[2]}</span>` : ''}</b>` : '';
}

/* ---------- Diagramm: Fahrt über dem Weg, auf Metall rot ---------- */
function chartBox(cv2, x, y, fx, fy) {
  const w = cv2.clientWidth; if (!w) return null; const r = Math.min(2, devicePixelRatio || 1), h = 190; if (cv2.width !== Math.round(w * r)) { cv2.width = Math.round(w * r); cv2.height = Math.round(h * r); } const g = cv2.getContext('2d'), mu = getComputedStyle(document.documentElement).getPropertyValue('--ar-muted') || '#667';
  g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); const a = 40, b = w - 10, y0 = h - 24, y1 = 12, X = v => a + (b - a) * (v - x[0]) / (x[1] - x[0]), Y = v => y0 - (y0 - y1) * (v - y[0]) / (y[1] - y[0]); g.textBaseline = 'middle';
  for (const v of y[2]) { g.strokeStyle = 'rgba(128,145,170,.28)'; g.lineWidth = 1; g.beginPath(); g.moveTo(a, Y(v)); g.lineTo(b, Y(v)); g.stroke(); txt(g, fy(v), a - 5, Y(v), FNT(500, 11), mu, 'right'); } for (const v of x[2]) txt(g, fx(v), X(v), h - 11, FNT(500, 10.5), mu);
  return { g, X, Y, y0, y1, a, b, line(L, c, lw) { g.beginPath(); L.forEach(([u, v], i) => g[i ? 'lineTo' : 'moveTo'](X(u), Y(v))); g.strokeStyle = c; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); }, dot(u, v, c) { g.beginPath(); g.arc(X(u), Y(v), 5, 0, TAU); g.fillStyle = c; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke(); } };
}
function landChart() {
  const b = chartBox($('#landChart'), [0, 2800, [0, 500, 1000, 1500, 2000, 2500]], [0, 160, [0, 50, 100, 150]], v => v === 0 ? '0 m' : fmt(v), v => v + ' kt'); if (!b) return; const n = landRun({ gear: 'down', fuel: S.fuel }), P = L => L.filter(o => o.x > 0 && o.x < 2800).map(o => [o.x, o.gs]); b.line(P(n.tr), '#8b96a3', 2); b.line(P(RUN.tr), '#1d8cff', 3);
  let seg = []; const met = o => o.met > 2500 || (S.gear === 'skew' && o.cN > 0.02); for (const o of RUN.tr) { if (met(o)) seg.push([o.x, o.gs]); else { if (seg.length > 1) b.line(seg, C.red, 5); seg = []; } } if (seg.length > 1) b.line(seg, C.red, 5); if (cur.x > 0) b.dot(Math.min(cur.x, 2800), cur.gs, '#1d8cff');
}

/* ---------- Menü ---------- */
function evPanel(id) { const host = $(`#${id}Ev`), L = EVL(); if (host._r !== RUN || host._n !== L.length) { host._r = RUN; host._n = L.length; host.innerHTML = L.map(e => `<button type="button" class="ev" data-t="${e.t}"><span>${mmss(e.t)}</span><b>${e.b}</b><small>${e.s || ' '}</small></button>`).join(''); host.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { setTime(+b.dataset.t + 0.02); S.play = false; syncUi(); })); } let l = null; host.querySelectorAll('.ev').forEach(b => { b.classList.remove('now'); if (+b.dataset.t <= S.t + 0.03) l = b; }); if (l) l.classList.add('now'); }
const setV = (id, [c, b, s]) => { const v = $(id); v.className = 'verdict ' + c; setHtml(v, `<b>${b}</b>${s}`); };
function gearVerdict() {
  const f = S.fault, g = S.mode === 'grav'; if (S.scene === 'pass') return ['warn', 'The tower sees legs, not locks', 'Only the triangles in the cockpit tell whether a leg is locked.'];
  if (f === 'left' || f === 'nose') return ['bad', f === 'left' ? 'Two of three legs' : 'No nose gear', g ? 'Gravity did not help either. Now the crew prepare an abnormal landing.' : 'Next: the checklist, then gravity extension.'];
  if (f === 'hyd') return g ? ['ok', 'Gravity did it', 'All legs locked. The doors stay open and the nose wheel steering is lost.'] : ['bad', 'No hydraulic pressure', 'Try gravity extension.'];
  if (f === 'sens') return ['ok', 'Down and locked', 'One green triangle per leg is enough. The red one is a sensor fault.']; if (f === 'skew') return ['warn', 'Down, but turned', 'Land on it and keep the nose up as long as possible.'];
  return g ? ['ok', 'Down by gravity', 'The doors stay open and the nose wheel steering is lost.'] : ['ok', 'Three greens', 'Down, locked, and the doors are closed again.'];
}
function gearPanel() { if (S.scene !== 'gear' && S.scene !== 'pass') return; setV('#gearVerdict', gearVerdict()); evPanel('gear'); }
function landPanel() {
  if (S.scene !== 'land') return; setV('#landVerdict', AG.judge(RUN)); landChart(); evPanel('land'); const R = RUN, V2 = (R.va * KT) ** 2, row = (a, b, c) => `<tr><td>${a}</td><td class="${c || ''}">${b}</td></tr>`;
  setHtml('#landTab', row('Mass', (R.m / 1000).toFixed(0) + ' t') + row('Approach speed', Math.round(R.va) + ' kt') + row('Energy at touchdown', Math.round(0.5 * R.m * V2 / 1e6) + ' MJ') + row('First metal contact', R.vm ? Math.round(R.vm) + ' kt' : 'none') + row('Hardest contact', R.imp ? R.imp.toFixed(1) + ' m/s' : 'none', R.imp > AG.HARD ? 'bad' : '') + row('Scraping', r10(R.metal) + ' m') + row('Ground roll', r10(R.roll) + ' m') + row('Largest pedal input', Math.round(R.ped * 100) + ' %', R.ped > 0.95 ? 'bad' : ''));
}
function restPanel() {
  if (S.scene !== 'rest' || !cur) return; const o = cur, f = S.evac; setV('#restVerdict', f === 'ok' ? ['ok', 'No fire: take the time', 'Steps can be faster and safer than slides. The commander decides.'] : f === 'fire' ? ['bad', 'Fire: evacuate now', `Use the side away from the fire. The ${S.gear === 'right' ? 'right' : 'left'} overwing area burns.`] : ['warn', 'Slides on both sides', 'Check each slide before the first person jumps.']);
  const w = a => a < 20 ? 'flat' : a > 45 ? 'steep' : 'fine'; setHtml('#restTab', '<tr><th>Door</th><th>Left</th><th>Right</th></tr>' + DOOR.map(d => `<tr><td>${d.n}</td>` + [-1, 1].map(s => { const h = sillAt(d, s, o), a = slideAng(h); return `<td class="${w(a) === 'fine' ? 'ok' : 'bad'}">${h.toFixed(1)} m<small>slide ${Math.round(a)}°, ${w(a)}</small></td>`; }).join('') + '</tr>').join(''));
}
function livePanel() {
  if (S.scene !== 'live') return; const n = { left: 'Left main gear up', right: 'Right main gear up', nose: 'Nose gear up' }[LV.c.gear]; if (!LV.done) { $('#liveVerdict').className = 'verdict'; setHtml('#liveVerdict', `<b>${n}</b>${LV.c.gear === 'nose' ? 'Hold the nose up, then lower it gently.' : 'Hold the wing up, then lower it gently.'}`); $('#liveTab').hidden = true; return; } setV('#liveVerdict', LV.j); $('#liveTab').hidden = false; const R = LV.R, off = R.e('offB'), me = R.e('metal');
  setHtml('#liveTab', `<tr><th>${n}</th><th></th></tr><tr><td>First metal contact</td><td>${Math.round(R.vm)} kt</td></tr><tr><td>Hardest contact</td><td class="${R.imp > AG.HARD ? 'bad' : 'ok'}">${R.imp.toFixed(1)} m/s</td></tr><tr><td>Engines off</td><td>${off && me ? off.t < me.t ? (me.t - off.t).toFixed(0) + ' s before the metal' : (off.t - me.t).toFixed(0) + ' s too late' : 'never'}</td></tr><tr><td>Good landings</td><td>${LV.ok} of ${LV.n}</td></tr>`);
}
