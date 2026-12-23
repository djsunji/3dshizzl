// Übungsfragen aus QBANK (05-rechnen.js) und zwei Trainer: «Decide» zeigt einen zufälligen Anflug, der durchgestartet oder gelandet werden
// muss; «Fly the go-around» lässt den Flug schrittweise laufen, TOGA, Längsneigung, Klappen und Fahrwerk kommen von Hand.
const QT = [['all', 'Mixed'], ['crit', 'Criteria'], ['dec', 'Decision'], ['ga', 'Go-around'], ['ma', 'Missed app.'], ['num', 'Numbers']];
const stGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v === null ? d : v; } catch (e) { return d; } }, stSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: stGet('stab-quiz', { n: 0, ok: 0 }), answered: false, saved: null };
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; stSet('stab-quiz', QZ.score); showScore(); });
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
// Szene je Thema: sie passt, verrät aber keine Antwort (Anzeigen, Tore und Farben sind aus)
const QSCENE = { crit: [{}, ['go', 0], 'side'], dec: [{}, ['h500', -20], 'chase'], ga: [{ ga: 200 }, ['ga', -4], 'chase'], ma: [{ ga: 200, rate: 4 }, ['ga', 0], 'over'], num: [{}, ['h1000', -20], 'side'] };
const save = () => { const o = {}; for (const k of Object.keys(DEF)) o[k] = S[k]; o.view = S.view; o.night = S.night; return o; };
function restore(o) { const s = o.saved; o.saved = null; if (!s) return; setNight(s.night); Object.assign(S, s); startAt(...s.from); S.play = true; changed(); }
function newQuestion() {
  trainOff(); if (!QZ.saved) QZ.saved = save(); setNight(false);
  const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q), sc = QSCENE[q.type];
  S.quiz = q; QZ.answered = false; Object.assign(S, DEF, sc[0]); document.body.classList.add('quiz-on'); startAt(...sc[1]);
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type));
  const box = $('#qBox');
  box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j)));
  go(sc[2]); changed(); syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true;
  const q = S.quiz, ok = j === q.c, box = $('#qBox');
  QZ.score.n++; if (ok) QZ.score.ok++; stSet('stab-quiz', QZ.score); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`; w.scrollIntoView({ block: 'nearest' });
}
function quizOff() { if (!S.quiz && !QZ.saved) return; S.quiz = null; document.body.classList.remove('quiz-on'); restore(QZ); }

/* ---------- Training ---------- */
const TR = { kind: 'decide', on: false, saved: null, R: rng((Date.now() & 0xfffff) + 11), cs: null, over: false, last: '', score: stGet('stab-train', { n: 0, ok: 0 }), D: null, best: stGet('stab-drill', null) };
function trainOn(kind) { quizOff(); if (!TR.saved) TR.saved = save(); setNight(false); TR.kind = kind || TR.kind; TR.on = true; if (TR.kind === 'decide') newCase(); else newDrill(); }
function trainOff() { if (!TR.on && !TR.saved) return; TR.on = false; S.mode = 'show'; FL_KEY = ''; S.shown = false; $('#trRes').hidden = $('#drRes').hidden = true; restore(TR); }
function verdict(id, ok, h, t) { const e = $(id); e.hidden = false; e.className = 'gres ' + (ok ? 'ok' : 'bad'); e.innerHTML = `<b>${h}</b> ${t}`; e.scrollIntoView({ block: 'nearest' }); }
/* Decide */
function newCase(c) {
  c = c || randomCase(TR.R, TR.last); TR.cs = c; TR.last = c.id; TR.over = false; $('#trRes').hidden = true; Object.assign(S, DEF, { mode: 'decide', rate: 2, scn: c.id, imc: !!c.o.imc, tube: false, gates: false }); S.shown = false;
  setFlight(fly(c.o, null), null, 'case'); const L = FL.S, i = L.findIndex(r => r.ft - THR_FT < 1250); S.t = i > 0 ? L[i].t : 0; S.evT = S.t; S.hold = 0; callT = 0; acUpdate(); placeAc(-1); go('pilot'); S.play = true;
  setOut('#trInfo', `<b>${c.o.imc ? 'IMC, gate 1,000 ft' : 'VMC, gate 500 ft'}</b>${c.o.imc ? 'Decision altitude 1,600 ft, 200 ft above the runway.' : 'Runway in sight.'} VREF 139 kt, VAPP 144 kt.`); trUi(); syncUi();
}
const list = w => w.join(', ');
function decide() {
  if (S.mode !== 'decide' || TR.over) return; const d = due(FL), t = S.t, agl = Math.round((S.ac.ft - THR_FT) / 10) * 10; TR.over = true; S.shown = true; let ok, h, x;
  if (d && t <= d.t + 7) { ok = true; h = 'Right decision.'; x = `You went around at ${fmt(agl)} ft. ${t < d.t - 1 ? 'Coming up: ' : 'Reason: '}${list(d.why)}.`; }
  else if (d) { const r = at(FL, d.t); ok = false; h = 'Right, but late.'; x = `The go-around was due at ${fmt(Math.round((r.ft - THR_FT) / 10) * 10)} ft. ${list(d.why)}. You reacted ${Math.round(t - d.t)} s later.`; }
  else { ok = true; h = 'Safe, but not needed.'; x = 'All points were within limits. A go-around is still never wrong when you have a doubt.'; }
  setFlight(fly(TR.cs.o, { t }), null, 'case2'); count(ok); verdict('#trRes', ok, h, x); say('blue', 'Pilot flying', 'Go around, flaps', 4000); go('chase'); trUi(); syncUi();
}
function landed() {
  if (TR.over) return; TR.over = true; S.shown = true; const d = due(FL), L = landing(FL), sh = L.td < 0, ltx = sh ? `It hit the ground ${fmt(-L.td)} m before the threshold.` : `Touchdown ${fmt(L.td)} m behind the threshold at ${L.kt} kt, runway left after the stop: ${leftTxt(L.left)}.`;
  const ok = !d; count(ok); if (ok) verdict('#trRes', true, 'Good landing.', 'The approach was stable, so continuing was right. ' + ltx); else { const r = at(FL, d.t); verdict('#trRes', false, 'This needed a go-around.', `Due at ${fmt(Math.round((r.ft - THR_FT) / 10) * 10)} ft: ${list(d.why)}. ${TR.cs.id === 'block' ? 'The runway was occupied.' : ltx}`); }
  FL_N++; go('over'); trUi(); syncUi();
}
function count(ok) { TR.score.n++; if (ok) TR.score.ok++; stSet('stab-train', TR.score); }
function trUi() { const d = TR.kind === 'decide'; $('#trDec').hidden = !d; $('#trDrl').hidden = d; $$('#trSeg [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === TR.kind)); $('#trGo').disabled = TR.over; $('#trGo').hidden = false; setOut('#trScore', TR.score.n ? `${TR.score.ok} of ${TR.score.n} right` : 'No approach judged yet'); $('#trNew').textContent = TR.over ? 'Next approach' : 'New approach'; }
$('#trGo').addEventListener('click', decide); $('#trNew').addEventListener('click', () => newCase()); $$('#trSeg [data-k]').forEach(b => b.addEventListener('click', () => trainOn(b.dataset.k)));

/* Durchstarten von Hand */
const DB = [['toga', 'TOGA', 'levers full forward'], ['rot', 'Rotate', 'to 15° nose up'], ['flap', 'Flaps', 'one step up'], ['gear', 'Gear up', 'after positive climb']];
$('#drBtns').innerHTML = DB.map(([k, n, s]) => `<button type="button" data-d="${k}">${n}<small>${s}</small></button>`).join('');
$$('#drBtns [data-d]').forEach(b => b.addEventListener('click', () => drillCmd(b.dataset.d)));
$('#drNew').addEventListener('click', () => newDrill());
function newDrill(h) {
  const o = Object.assign({}, DEF_A, { hw: Math.round(TR.R() * 10) }), s = newS(o), P = { go: 0 }, D = TR.D = { s, o, P, n: 0, acc: 0, call: h || Math.round(120 + TR.R() * 330), tc: null, done: {}, end: false }; s.vs = -700; s.gs = 140; Object.assign(S, DEF, { mode: 'drill', rate: 1 }); TR.over = false; $('#drRes').hidden = true;
  const F = { o, g: {}, S: [], P, live: true, get end() { return this.S[this.S.length - 1].t; }, get minFt() { return s.minFt; }, get gaFt() { return s.gaFt; } }; D.F = F; while (s.ft - THR_FT > D.call + 130) drillStep(); setFlight(F, null, 'drill'); S.t = F.end; S.evT = S.t; callT = 0; acUpdate(); placeAc(-1); go('pilot'); S.play = true; drUi(); syncUi();
}
function drillStep() { const D = TR.D, s = D.s; for (const q of [1000, 500, 300, 200, 100, 50]) if (s.ft - THR_FT <= q && D.P['h' + q] === undefined && s.tG === null) D.P['h' + q] = s.t; if (D.n++ % OUT === 0) D.F.S.push(snap(s)); step(s, D.o, {}, DT, D.P); }
function drillRun(dt) {
  const D = TR.D; if (!D || D.end) return; D.acc += dt; while (D.acc >= DT) { D.acc -= DT; drillStep(); }
  S.t = D.F.end; const s = D.s, agl = s.ft - THR_FT; if (D.tc === null && agl <= D.call) { D.tc = s.t; say('red', 'Pilot monitoring', 'Unstable. Go around!', 7000); drUi(); }
  const all = DB.every(b => D.done[b[0]] !== undefined); if (s.ph === 'roll' || (s.tG !== null && (agl > s.gaFt - THR_FT + 700 || s.t - s.tG > 45)) || (all && agl > s.gaFt - THR_FT + 350)) drillEnd();
}
function drillCmd(k) {
  const D = TR.D; if (!TR.on || S.mode !== 'drill' || D.end || D.done[k] !== undefined || D.tc === null) return; const s = D.s; if (s.ph === 'roll') return; if (s.tG === null) { cmd(s, 'ga', D.P); if (s.ph === 'flare') s.ph = 'app'; }
  D.done[k] = s.t; if (k === 'gear') D.early = D.P.pos === undefined; cmd(s, k, D.P); if (k === 'toga') say('blue', 'Pilot flying', 'Go around, flaps', 2500); drUi();
}
function drillEnd() {
  const D = TR.D, d = D.done, c = D.tc, L = [], B = (ok, t) => L.push([ok, t]); D.end = true; S.play = false; TR.over = true;
  if (d.toga === undefined) B(false, 'TOGA was never set.'); else B(d.toga - c <= 3.5, `TOGA ${(d.toga - c).toFixed(1)} s after the call.`);
  if (d.rot === undefined) B(false, 'No rotation, the aircraft kept sinking.'); else B(d.toga !== undefined && d.rot >= d.toga - 0.8 && d.rot - d.toga <= 3, d.toga === undefined || d.rot < d.toga - 0.8 ? 'Rotated without thrust: the speed bleeds off.' : `Rotated ${Math.max(0, d.rot - d.toga).toFixed(1)} s after TOGA.`);
  if (d.flap === undefined) B(false, 'Flaps stayed at FULL.'); else B(d.toga !== undefined && d.flap >= d.toga, d.toga !== undefined && d.flap >= d.toga ? 'Flaps one step up after TOGA.' : 'Flaps moved before the thrust was set.');
  if (d.gear === undefined) B(false, 'Gear left down.'); else B(!D.early, D.early ? 'Gear up before a positive climb. The aircraft could still touch the runway.' : 'Gear up after positive climb.');
  const ok = L.every(x => x[0]), loss = D.s.tG === null ? null : D.s.gaFt - D.s.minFt, tot = ok ? Math.round((D.s.t - c) * 10) / 10 : null; if (ok && (TR.best === null || loss < TR.best)) { TR.best = Math.round(loss); stSet('stab-drill', TR.best); }
  verdict('#drRes', ok, ok ? 'Clean go-around.' : D.s.ph === 'roll' ? 'You landed after the go-around call.' : 'Not in order yet.', (loss === null ? '' : `Height lost: ${fmt(loss)} ft.`) + '<ul class="tkl">' + L.map(x => `<li class="${x[0] ? 'y' : 'n'}">${x[1]}</li>`).join('') + '</ul>'); drUi(); syncUi();
}
function drUi() { const D = TR.D; trUi(); $$('#drBtns [data-d]').forEach(b => { const u = D && D.done[b.dataset.d] !== undefined; b.disabled = !D || D.end || u || D.tc === null; b.classList.toggle('used', !!u); }); setOut('#drInfo', !D ? '' : D.end ? 'Finished. Try again until the order comes without thinking.' : D.tc === null ? '<b>Wait for the call.</b> It comes somewhere between 450 and 120 ft.' : '<b>Go around!</b> Four actions, in the right order.'); setOut('#drBest', TR.best === null ? 'No clean go-around yet.' : `Smallest height loss in a clean go-around: ${fmt(TR.best)} ft.`); }
const DKEY = { 1: 'toga', 2: 'rot', 3: 'flap', 4: 'gear' };
document.addEventListener('keydown', e => { if (!TR.on || /TEXTAREA|SELECT/.test(e.target.tagName)) return; if (S.mode === 'drill' && DKEY[e.key]) { e.preventDefault(); drillCmd(DKEY[e.key]); } else if (S.mode === 'decide' && e.key.toLowerCase() === 'g') decide(); });
