// Übungen: Fälle mit dem Knopf «Cross-check now», gemeinsames Bild der Crew, Standbild-Test, Fragen.
const btns = (id, L) => { $(id).innerHTML = L.map(([k, n, s]) => `<button type="button" data-v="${k}">${n}${s ? `<small>${s}</small>` : ''}</button>`).join(''); };
const on = (sel, f) => $$(sel).forEach(b => b.addEventListener('click', () => { f(b.dataset.v); S.play = true; syncUi(); }));
const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`;
function setOut(id, v) { const e = $(id); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }
function verdict(id, ok, h, t) { const e = $(id); e.hidden = false; e.className = 'gres ' + (ok ? 'ok' : 'bad'); setOut(id, `<b>${h}</b> ${t}`); }

/* ---------- Fälle ---------- */
btns('#csBtns', CID.map(k => [k, CASES[k].n, CASES[k].sub.split(',')[0]])); btns('#lvSeg', [['0', 'Off'], ['2', 'Understand'], ['3', 'Look ahead']]); btns('#pnSeg', [['both', 'Both'], ['mind', 'Mind'], ['real', 'Real'], ['gap', 'In one']]);
const RATE0 = { bulb: 8, runway: 1, ridge: 8, taxiway: 2 };
function openCase(c) { quizOff(); Object.assign(S, DEF, { c, rate: RATE0[c], lv: 2, says: [], view: { bulb: 'side', runway: 'chase', ridge: 'side', taxiway: 'chase' }[c] }); seek(0, true); go(S.view, true); syncUi(); }
on('#csBtns [data-v]', openCase); on('#lvSeg [data-v]', v => { S.lv = +v; }); on('#pnSeg [data-v]', v => { S.pane = v; if (v !== 'both' && S.view === 'cockpit') go('side'); });
const CKW = { bulb: ['Altimeter', 'looks at the altimeter'], runway: ['Compass', 'compares the compass with the runway number'], ridge: ['Chart', 'reads 3,400 ft on the chart and asks'], taxiway: ['Localizer', 'compares the lights with the localizer'] };
$('#ckGo').addEventListener('click', () => { if (S.mode !== 'case' || S.tc !== null) return; if (S.t >= endT() - 0.1) seek(0, true); S.tc = Math.max(0.1, S.t); S.play = true; acUpdate(); say('green', 'Cross-check', CKW[S.c][0] + ' checked'); syncUi(); });
$('#ckNo').addEventListener('click', () => { S.tc = null; seek(0, true); S.play = true; syncUi(); });
function caseUi() {
  if (S.mode !== 'case') return; const c = CASES[S.c], f = flight(), id = S.c, key = id; if ($('#clues')._k !== key) { $('#clues')._k = key; $('#clues').innerHTML = c.clues.map((q, i) => `<button type="button" class="ev" data-i="${i}"><span>${clockOf(id, q[0]).slice(0, 8)}</span><b>${q[2]}</b><small>${q[1]}</small></button>`).join(''); $$('#clues .ev').forEach(b => b.addEventListener('click', () => { const t = c.clues[+b.dataset.i][0]; if (S.tc !== null && t < S.tc) S.tc = null; seek(Math.max(0, t - 1), true); S.play = true; syncUi(); })); }
  let cu = -1; c.clues.forEach((q, i) => { if (q[0] <= S.t && !(S.tc !== null && q[0] > S.tc)) cu = i; }); $$('#clues .ev').forEach((b, i) => { b.classList.toggle('now', i === cu); b.classList.toggle('off', S.tc !== null && c.clues[i][0] > S.tc); });
  setOut('#caseSub', `<b>${c.sub}.</b> The plan: ${c.aim[0].toLowerCase() + c.aim.slice(1)}.`); $('#ckGo').disabled = S.tc !== null; setOut('#ckGo', S.tc !== null ? 'Checked at ' + clockOf(id, S.tc) : 'Cross-check now');
  const over = S.t >= f.end - 0.3, lc = lastCall(id); $('#ckRes').hidden = !over; if (over) { const o = f.out; verdict('#ckRes', o.ok && o.rec, o.tx + '.', S.tc === null ? `Nobody checked. The last useful moment was ${clockOf(id, lc)}, ${Math.round(c.T - lc)} s before the end.` : o.ok && o.rec ? `One pilot ${CKW[id][1]}. That was ${Math.max(0, Math.round(lc - S.tc))} s before the last useful moment.` : `The check came too late. The last useful moment was ${clockOf(id, lc)}.`); }
}

/* ---------- Gemeinsames Bild ---------- */
let CF = null, CFK = ''; function crewF() { const k = S.cm + JSON.stringify(S.says); if (CFK !== k) { CFK = k; CF = crewSim(S.cm, S.says); } return CF; }
btns('#cmSeg', [['silent', 'Silent'], ['talk', 'Talking'], ['hand', 'You decide']]); btns('#sayBtns', ITEMS.map(i => [i.k, 'Say: ' + i.n.toLowerCase()]).concat([['all', 'Short briefing']]));
function openCrew(m) { quizOff(); Object.assign(S, DEF, { mode: 'crew', cm: m || 'hand', rate: m === 'hand' || !m ? 1 : 4, says: [], view: 'cockpit' }); seek(0, true); go('cockpit', true); syncUi(); }
on('#cmSeg [data-v]', v => openCrew(v)); on('#sayBtns [data-v]', v => { if (S.t >= CREWT) seek(0, true); S.says = S.says.filter(q => q[0] <= S.t).concat([[S.t, v]]); if (S.cm !== 'hand') { S.cm = 'hand'; S.says = [[S.t, v]]; } });
let sparkK = '';
function crewUi(force) {
  const b = $('#board'); b.hidden = S.mode !== 'crew'; if (S.mode !== 'crew') return; const F_ = crewF(), a = crewAt(F_, S.t), prev = crewAt(F_, S.t - 0.6), k = S.cm + Math.floor(S.t * 2) + S.says.length; if (k === sparkK && !force) return; sparkK = k;
  for (let i = 0; i < 6; i++) for (const p of [0, 1]) if (S.play && a.st[i].a[p].ok && !prev.st[i].a[p].ok && prev.st[i].v === a.st[i].v) sparkle(1 - p); const ev = EVENTS.filter(e => e.t <= S.t && e.tx).pop();
  setOut('#board', `<table><tr><th>Co-pilot believes</th><th>True</th><th>Captain believes</th></tr>` + a.st.map((q, i) => `<tr><td class="${q.a[1].ok ? 'ok' : 'old'}">${q.a[1].v}</td><td class="t"><small>${ITEMS[i].n}</small>${q.v}</td><td class="${q.a[0].ok ? 'ok' : 'old'}">${q.a[0].v}</td></tr>`).join('') + `</table>`); setOut('#crEv', ev ? ev.tx : 'The descent begins. Both pilots know everything.');
  setOut('#crTbl', tr('Both are right now', Math.round(a.sh * 6) + ' of 6', a.sh > 0.8 ? 'y' : 'n') + tr('Average so far', Math.round(100 * F_.S.filter(q => q.t <= S.t).reduce((s, q, _, L) => s + q.sh / L.length, 0)) + ' %')); $('#sayBtns').hidden = S.cm !== 'hand'; if (S.t >= CREWT - 0.1 && S.cm === 'hand') verdict('#crRes', F_.mean > 0.75, F_.mean > 0.75 ? 'Well shared.' : 'Too quiet.', `On average both pilots agreed with reality on ${Math.round(F_.mean * 100)} % of the items. A silent crew reaches ${Math.round(crewSim('silent').mean * 100)} %, a talking one ${Math.round(crewSim('talk').mean * 100)} %.`); else $('#crRes').hidden = true;
}

/* ---------- Standbild-Test ---------- */
const FT_ = { R: Date.now() & 0xffff, q: -1, ok: 0, done: false, tot: stGet('sita-freeze', [[0, 0], [0, 0], [0, 0]]) };
function openFreeze(seed) { quizOff(); Object.assign(S, DEF, { mode: 'freeze', seed: seed || (FT_.R = (FT_.R * 16807 + 11) % 99991) + 1, rate: 1, view: 'chase', says: [] }); FT_.q = -1; FT_.ok = 0; FT_.done = false; seek(0, true); go('chase', true); syncUi(); }
$('#fzNew').addEventListener('click', () => openFreeze());
function freezeUi() {
  const fz = S.mode === 'freeze', T_ = fzOf().T, froz = fz && S.t >= T_ - 0.01 && !FT_.done; $('#frost').hidden = !froz; $('#frost').classList.toggle('on', froz); $('#clr').hidden = !fz; if (fz) setOut('#clr', `<small>${froz ? 'Frozen' : fzOf().vs > 0 ? 'Cleared: climb' : 'Cleared: descend'}</small><b>${froz ? '?' : fmt(fzOf().clr) + ' ft'}</b>`);
  if (!fz || S.quiz) return; if (froz && FT_.q < 0) { FT_.q = 0; showFz(); } if (!froz && FT_.q < 0) setOut('#fzBox', `<p class="ar-intro">Watch. The picture freezes in <b>${Math.max(0, Math.ceil(T_ - S.t))} s</b>.</p>`);
  const t = FT_.tot; setOut('#fzTot', t.some(q => q[1]) ? LEVELS.map((l, i) => `<div>${l.n}<b>${t[i][1] ? Math.round(t[i][0] / t[i][1] * 100) + ' %' : '–'}</b></div>`).join('') : '');
}
function showFz() {
  const z = fzOf(), q = z.q[FT_.q], b = $('#fzBox'); b._v = null; if (tab0 !== 'freeze') { b.innerHTML = ''; return; } b.innerHTML = `<p class="lvtag">Question ${FT_.q + 1} of 3 · Level ${q.lv}</p><p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div><button type="button" class="btn prim wide" data-n hidden></button>';
  b.querySelectorAll('[data-j]').forEach(x => x.addEventListener('click', () => fzAns(+x.dataset.j))); b.querySelector('[data-n]').addEventListener('click', () => { if (FT_.q < 2) { FT_.q++; showFz(); } else { FT_.done = true; S.play = false; b.innerHTML = `<div class="gres ${FT_.ok > 1 ? 'ok' : 'bad'}"><b>${FT_.ok} of 3 right.</b> The picture is visible again, so you can compare it with your memory.</div>`; syncUi(); } });
}
function fzAns(j) { const z = fzOf(), q = z.q[FT_.q], b = $('#fzBox'), w = b.querySelector('.qwhy'); if (!w.hidden) return; const ok = j === q.c; if (ok) FT_.ok++; FT_.tot[q.lv - 1][1]++; if (ok) FT_.tot[q.lv - 1][0]++; stSet('sita-freeze', FT_.tot); b.querySelectorAll('[data-j]').forEach(x => { const k = +x.dataset.j; x.disabled = true; if (k === q.c) x.classList.add('ok'); else if (k === j) x.classList.add('bad'); }); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`; const n = b.querySelector('[data-n]'); n.hidden = false; n.textContent = FT_.q < 2 ? 'Next question' : 'Show the picture'; n.scrollIntoView({ block: 'nearest' }); freezeUi(); }

/* ---------- Fragen ---------- */
const QZ = { rnd: rng((Date.now() & 0xfffff) + 7), type: 'all', answered: false, on: false, score: stGet('sita-quiz', { n: 0, ok: 0 }) };
$('#qType').innerHTML = [['all', 'All'], ['lev', 'Three levels'], ['why', 'Why it fails'], ['crew', 'Crew'], ['rec', 'Recovery']].map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); })); $('#qNext').addEventListener('click', () => newQuestion()); $('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; stSet('sita-quiz', QZ.score); showScore(); });
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
function newQuestion() {
  const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q); if (!QZ.on) { Object.assign(S, DEF, { mode: 'quiz', seed: 3, rate: 1, view: 'chase' }); seek(0, true); go('chase', true); } S.quiz = q; QZ.answered = false; QZ.on = true;
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type)); const box = $('#qBox'); box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>'; box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j))); syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true; const q = S.quiz, ok = j === q.c, box = $('#qBox'); QZ.score.n++; if (ok) QZ.score.ok++; stSet('sita-quiz', QZ.score); showScore(); box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`; w.scrollIntoView({ block: 'nearest' });
}
function quizOff() { if (!QZ.on) return; QZ.on = false; S.quiz = null; }
