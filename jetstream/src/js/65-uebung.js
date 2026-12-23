// Übung: Fragen aus 06-fragen.js, gemischt oder nach Thema. Nach der Antwort zeigt das Bild den passenden Fall. Punkte bleiben im Browser.
const QT = [['all', 'Mixed'], ['shear', 'Shear'], ['ri', 'Will it break?'], ['where', 'Where is CAT?'], ['type', 'Jet types'], ['act', 'In flight']];
let qseed = (Date.now() & 0xffffff) + 7;
const qrnd = () => { qseed = (qseed + 0x6D2B79F5) | 0; let t = Math.imul(qseed ^ (qseed >>> 15), 1 | qseed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const QZ = { type: 'all', score: { n: 0, ok: 0 }, answered: false }; try { const r = JSON.parse(localStorage.getItem('jetstream-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join(''); $$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion()); $('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); });
function saveScore() { try { localStorage.setItem('jetstream-quiz', JSON.stringify(QZ.score)); } catch (e) {} const s = QZ.score; $('#qScore').textContent = s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'; }
function newQuestion() {
  let q; for (let i = 0; i < 12; i++) { q = FRAGEN.makeQ(qrnd, QZ.type === 'all' ? null : QZ.type); if (!S.quiz || q.q !== S.quiz.q) break; } S.quiz = q; QZ.answered = false; $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type));
  document.body.classList.add('quiz-on'); Object.assign(S, JSON.parse(JSON.stringify(DEF)), { play: true }); S.tt.billow = 0; S.river = true; setMode('jet', 'all');   // neutrales Bild, damit es die Antwort nicht verrät
  const box = $('#qBox'); box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>'; box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j))); saveScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true; const q = S.quiz, ok = j === q.c, box = $('#qBox'); QZ.score.n++; if (ok) QZ.score.ok++; saveScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); }); const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); document.body.classList.remove('quiz-on'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`;
  const s = q.show; Object.assign(S, JSON.parse(JSON.stringify(DEF))); for (const k in s) if (k in DEF) S[k] = s[k]; if (s.type) S.core = JS.TYPES[s.type].core; S.tt.billow = 0; S.tt.ride = s.t || 0; S.play = true; setMode(s.mode, s.view);
}
