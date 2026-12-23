// Übung: «Rules» (22 Fragen), «Where» (darf diese Drohne hier fliegen?), «Calculate» (Zufallswerte). Fragen in 05-rechnen.js, das Bild zeigt die passende Szene.
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const QTYPES = [['rules', 'Rules'], ['where', 'Where'], ['calc', 'Calculate']];
const QZ = { type: 'rules', q: null, last: '', s: { n: 0, r: 0 } };
try { const s = JSON.parse(localStorage.getItem('drohnen-quiz') || 'null'); if (s && s.n >= 0) QZ.s = s; } catch (e) {}
function newQuestion() {
  document.body.classList.add('quiz-on'); S.quiz = QZ.type; let q; do { if (QZ.type === 'rules') { const r = RULEQ[(Math.random() * RULEQ.length) | 0]; q = { q: r[0], a: r[1], why: r[2], sc: r[3] }; } else q = QZ.type === 'where' ? whereQ(Math.random) : CALCQ[(Math.random() * CALCQ.length) | 0](Math.random); } while (q.q === QZ.last);
  QZ.last = q.q; QZ.q = q; q.right = q.a[0]; q.opts = QZ.type === 'where' ? q.a.slice().sort((a, b) => 'YON'.indexOf(a[0]) - 'YON'.indexOf(b[0])) : shuffle(q.a); q.done = null;
  const [sc, op] = q.sc.split(':'), set = { sc, op: op === 'id' ? '' : op, ids: op === 'id', view: { final: 'side', agl: 'side', zones: 'top' }[sc] || 'over', us: ['all', 'traffic', 'dar', 'geo', 'conf'].includes(sc), geo: sc === 'geo', vol: ['auth', 'conf'].includes(sc), ctr: false, gp: sc === 'final', rate: { auth: 4, sight: 4, all: 2, lost: 3, dar: 2, traffic: 2, conf: 2, agl: 2, mast: 2 }[sc] || 1, from: { agl: 40, final: 32, traffic: 40, all: 24, conf: 84, lost: 44, mast: 30, dar: 12, yield: 10, auth: 40, sight: 4 }[sc] || 0 }; if (q.me) set.me = q.me; setScene(set); showQ();
}
function showQ() {
  const q = QZ.q; $('#qBox').innerHTML = `<p class="qq">${q.q}</p>` + q.opts.map((o, i) => `<button type="button" data-i="${i}" ${q.done !== null ? 'disabled' : ''} class="${q.done === null ? '' : o === q.right ? 'ok' : i === q.done ? 'bad' : ''}"><span class="oc">${'ABCD'[i]}</span><span>${o}</span></button>`).join('') + (q.done !== null ? `<div class="qwhy ${q.opts[q.done] === q.right ? 'ok' : 'bad'}"><b>${q.opts[q.done] === q.right ? 'Correct.' : 'Not quite.'}</b> ${q.why}</div>` : '');
  $$('#qBox [data-i]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.i))); $('#qScore').textContent = QZ.s.n ? `${QZ.s.r} of ${QZ.s.n} correct` : 'No answers yet'; $$('#qType [data-q]').forEach(b => b.setAttribute('aria-pressed', b.dataset.q === QZ.type));
}
function answer(i) { const q = QZ.q; if (q.done !== null) return; q.done = i; QZ.s.n++; if (q.opts[i] === q.right) QZ.s.r++; try { localStorage.setItem('drohnen-quiz', JSON.stringify(QZ.s)); } catch (e) {} if (S.sc === 'zones') S.ctr = true; syncUi(); showQ(); }
function quizOff() { S.quiz = null; document.body.classList.remove('quiz-on'); }
function buildPractice() {
  $('#qType').innerHTML = QTYPES.map(([k, n]) => `<button type="button" data-q="${k}">${n}</button>`).join(''); $$('#qType [data-q]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.q; newQuestion(); }));
  $('#qNext').addEventListener('click', newQuestion); $('#qReset').addEventListener('click', () => { QZ.s = { n: 0, r: 0 }; try { localStorage.removeItem('drohnen-quiz'); } catch (e) {} showQ(); });
}
