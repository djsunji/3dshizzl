// Selber navigieren: unbekannter Wind, kein Ort auf der Karte. Man steuert den Kurs, setzt Marken auf die Karte und bekommt aus den
// eigenen Marken Kursfehler, Schliesswinkel und Zeit. Dieselbe Bewegung (step) wie in den Lektionen. Dazu «Where are you?».
const MAN = { s: null, c: null, id: 0, where: false, done: false, marks: [], tap: null, plan: null };
const RATES = [1, 5, 10, 20];
function manInit(o, W) { const s = start(o); MANW = W; MAN.s = s; MAN.c = { hdg: s.hdg, ft: s.ft }; S.mode = 'man'; FL_KEY = 'man' + ++MAN.id; FL = rec(); FL.W = W; FL.miss = 0; push(FL, s); step(s, MAN.c, W, DT); push(FL, s); S.t = FL.t[0]; S.said = {}; S.from = ['s', 0]; pathK = ''; }
function manStep(dt) {
  if (MAN.done) return; const s = MAN.s; S.t += dt * S.rate; while (s.t < S.t + DT && !MAN.done) { step(s, MAN.c, MANW, DT); push(FL, s); if (!MAN.where) { const d = dist(s, DST); if (d < 0.35 || s.s > LEG + 0.05 || Math.abs(s.q) > 14 || s.s < -8 || s.t > 3900) manEnd(); } }
  S.t = Math.min(S.t, FL.t[FL.t.length - 1]); acUpdate();
}
function navStart() {
  quizOff(); Object.assign(S, DEF, { pos: false, trail: false, fan: true, rate: 5, cps: false }); MAN.where = MAN.done = false; MAN.marks = [{ ...DEP, t: 0, s: 0, q: 0 }]; MAN.tap = null; const r = QZ.rnd; let W, te;
  do { W = [Math.round(r() * 35) * 10 + 10, 10 + Math.round(r() * 24)]; const m = move(PLAN.hdg, TAS, ...W); te = w180(m.trk - TT); } while (Math.abs(te) < 3 || Math.abs(te) > 10);
  manInit({}, W); KARTE.show(pt(6, 0).x, pt(6, 0).z, 9); $('#navRes').hidden = true; navUi(); go('pilot'); say('blue', 'Overhead La Blécherette', 'Your navigation', 5000); syncUi();
}
function manOff() { if (S.mode !== 'man') return; S.mode = 'leg'; FL_KEY = ''; S.pos = true; S.trail = true; MAN.where = MAN.done = false; pathK = ''; FL = null; flight(); navUi(); }
const dSteer = d => { if (S.mode !== 'man' || MAN.where || MAN.done) return; MAN.c.hdg = w360(MAN.c.hdg + d); navUi(); changed(); };
$$('#navPad [data-d]').forEach(b => b.addEventListener('click', () => dSteer(+b.dataset.d)));
$('#navGo').addEventListener('click', navStart);
$('#navMark').addEventListener('click', () => { if (!MAN.tap) return; const p = MAN.tap; MAN.marks.push({ ...p, ...sq(p.x, p.z), t: S.t, rx: S.ac.x, rz: S.ac.z }); MAN.tap = null; KARTE.redraw(); navUi(); });
function navAdvice() {
  const M = MAN.marks, b = M[M.length - 1]; if (M.length < 2) return ''; const a = M[M.length - 2], d = dist(a, b) / NM, togo = dist(b, DST) / NM; if (d < 1.5) return '<p class="scrcap">This mark is too close to the last one. Take the next feature.</p>';
  const made = brg(a, b), want = brg(a, DST), next = brg(b, DST), te = Math.round(w180(made - want)), turn = Math.round(w180(next - made)), ca = Math.abs(turn) - Math.abs(te), gs = d / ((b.t - a.t) / 3600), n = x => x ? Math.abs(x) + '° ' + (x > 0 ? 'right' : 'left') : '0°', row = (x, y) => `<tr><td>${x}</td><td>${y}</td></tr>`;
  return `<table class="res">${row('Since the last mark', nm(d) + ' in ' + mmss(b.t - a.t))}${row('Ground speed', gs > 60 && gs < 180 ? kt(gs) : kt(gs) + ' – can this be right?')}${row('Track error', n(te))}${row('Closing angle', Math.abs(ca) + '°')}${row('<b>Turn to Langenthal</b>', '<b>' + n(turn) + '</b>')}${row('To go', nm(togo) + ', ' + Math.round(legMin(togo, _cl(gs, 60, 180))) + ' min')}</table>`;
}
function navUi() {
  const on = S.mode === 'man' && !MAN.where; $('#navRun').hidden = !on || MAN.done; $('#navMarkRow').hidden = !on; const g = $('#navGo'); g.textContent = on ? 'New flight' : 'Start the flight'; g.classList.toggle('prim', !on || MAN.done); if (!on) return;
  setOut('#navHdg', r3(mag(MAN.c.hdg)) + '°'); $('#navMark').disabled = !MAN.tap || MAN.done; $('#navMark').classList.toggle('prim', !!MAN.tap); setOut('#navAdv', navAdvice()); $('#navHint').hidden = MAN.marks.length > 1; $('#navPad').hidden = MAN.done; $('#navMarkRow').hidden = MAN.done;
}
function manEnd() {
  MAN.done = true; const s = MAN.s, m = dist(s, DST) / NM, ok = m < 1.5; S.pos = true; S.chart = 0; S.seg = [0, 60]; FL.miss = m; S.play = false; const err = MAN.marks.slice(1).map(k => Math.hypot(k.x - k.rx, k.z - k.rz) / NM), W = MANW;
  const e = $('#navRes'), row = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`; e.hidden = false;
  e.innerHTML = `<h3 class="ar-h3">Your flight</h3><p class="mr ${ok ? 'ok' : 'bad'}">${m < 0.5 ? 'Langenthal in sight, directly ahead' : ok ? 'Close enough: you can see the aerodrome' : 'You pass Langenthal without seeing it'}</p><table class="res">${row('Distance to the aerodrome', nm(m))}${row('Time · planned', mmss(s.t) + ' · ' + mmss(legMin(LEG, PLAN.gs) * 60))}${row('Wind was', r3(W[0]) + '° / ' + Math.round(W[1]) + ' kt')}${err.length ? row('Your marks, average error', nm(err.reduce((a, b) => a + b, 0) / err.length)) : row('Your marks', 'none')}</table>`;
  say(ok ? 'green' : 'amber', 'Result', ok ? 'Destination found' : nm(m) + ' off', 9000); pathK = ''; KARTE.redraw(); navUi(); setTimeout(() => { if (S.mode === 'man' && MAN.done) { go('top'); syncUi(); } }, 0);
}
function navMarks(g, X, Z, L) {
  if (MAN.done && FL) { for (const [w, c] of [[5, '#fff'], [2.6, '#e0257a']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let i = 0; i < FL.x.length; i += 6) g[i ? 'lineTo' : 'moveTo'](X(FL.x[i]), Z(FL.z[i])); g.stroke(); } }
  g.font = '800 12px Inter,sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; MAN.marks.forEach((m, i) => { if (!i) return; L(MAN.marks[i - 1], m, 2, '#7c3aed'); }); MAN.marks.slice(1).forEach(m => { g.fillStyle = '#7c3aed'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(X(m.x), Z(m.z), 6, 0, TAU); g.fill(); g.stroke(); g.lineWidth = 4; g.strokeText(mmss(m.t), X(m.x) + 10, Z(m.z)); g.fillText(mmss(m.t), X(m.x) + 10, Z(m.z)); });
  if (MAN.tap) cross(g, X(MAN.tap.x), Z(MAN.tap.z), '#e0364b');
}
function navOpen() { KARTE.use('#navChart', p => { if (S.mode !== 'man' || MAN.done) return; MAN.tap = p; navUi(); }, navMarks); if (S.mode !== 'man' || MAN.where) { quizOff(); navUi(); if (S.mode !== 'man') KARTE.show(pt(30, 0).x, pt(30, 0).z, 3.4); } }
/* ---------- Where are you? ---------- */
const WH = { p: null, hint: null, shown: false };
function newPlace() {
  keep(); S.quiz = null; Object.assign(S, DEF, { pos: false, trail: false, cps: false, line: false, rate: 1 }); const r = QZ.rnd, s = 4 + r() * 52, q = (r() - 0.5) * 7, p = pt(s, q), a = r() * TAU, d = r() * 5.5 * NM; MAN.where = true; MAN.done = false; MAN.tap = null; MAN.marks = [];
  manInit({ ...p, hdg: w360(TT + (r() - 0.5) * 60), ft: 4800 + Math.round(r() * 12) * 100 }, FC); WH.hint = { x: p.x + Math.cos(a) * d, z: p.z + Math.sin(a) * d, r: 7 * NM }; WH.shown = false; S.play = true;
  KARTE.use('#whereChart', t => { if (WH.shown) return; MAN.tap = t; $('#wOk').disabled = false; $('#wOk').classList.add('prim'); }, whereMarks); $('#wOk').disabled = true; $('#wOk').hidden = false; $('#wOk').classList.remove('prim'); $('#wNext').hidden = true; $('#wRes').hidden = true; KARTE.show(WH.hint.x, WH.hint.z, 11.5); go('pilot'); syncUi(); showScore();
}
function whereMarks(g, X, Z, L) {
  const h = WH.hint, k = X(1) - X(0); if (!h) return; g.save(); g.beginPath(); g.rect(-3000, -3000, 6000, 6000); g.arc(X(h.x), Z(h.z), h.r * k, 0, TAU, true); g.fillStyle = 'rgba(20,28,45,.38)'; g.fill(); g.strokeStyle = '#e0a011'; g.lineWidth = 3; g.beginPath(); g.arc(X(h.x), Z(h.z), h.r * k, 0, TAU); g.stroke(); g.restore();
  if (WH.shown && MAN.tap) L(MAN.tap, WH.p, 2.5, '#e0364b'); if (MAN.tap) cross(g, X(MAN.tap.x), Z(MAN.tap.z), '#e0364b'); if (WH.shown) plane(g, X(WH.p.x), Z(WH.p.z), (S.ac.hdg - CONV) * DEG, '#e0257a', 1.5);
}
$('#wOk').addEventListener('click', () => {
  if (!MAN.tap || WH.shown) return; WH.p = { x: S.ac.x, z: S.ac.z }; WH.shown = true; S.play = false; S.pos = true; const d = dist(MAN.tap, WH.p) / NM; QZ.where.n++; QZ.where.sum += d; if (QZ.where.n === 1 || d < QZ.where.best) QZ.where.best = d; saveScore(); showScore();
  let b = null, m = 9; for (const c in PL) { const e = dist(PL[c], WH.p) / NM; if (e < m && !MAST[c] && c !== 'langenthal2') { m = e; b = PL[c]; } } const dir = b ? Math.round(w180(brg(WH.p, b) - S.ac.hdg) / 30) : 0, clock = ((dir + 11) % 12 + 12) % 12 + 1, e = $('#wRes'); e.hidden = false; e.className = 'qwhy ' + (d < 1.5 ? 'ok' : 'bad');
  e.innerHTML = `<b>${nm(d)} off.</b> ${d < 0.5 ? 'Excellent.' : d < 1.5 ? 'Good enough to navigate.' : 'Look for two features that fit together.'} ${b ? `${b.n} is at your ${clock} o'clock, ${nm(m)} away.` : ''}`; $('#wOk').hidden = true; $('#wNext').hidden = false; KARTE.redraw(); syncUi();
});
$('#wNext').addEventListener('click', newPlace);
