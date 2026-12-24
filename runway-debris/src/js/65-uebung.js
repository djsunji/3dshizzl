// Übung «Decide»: acht Fälle, je drei Antworten.
const caseEl = $('#dec'); let lastCase = ''; const SCN = { pilot: 'eye', final: 'eye', tower: 'twr', found: 'fnd', car: 'gar', apron: 'apr' };
try { Object.assign(TR.score, JSON.parse(localStorage.getItem('fod-decide') || '{}')); } catch (e) {}
function newCase(id) { TR.id = id || FOD.pick(Math.random, lastCase); lastCase = TR.id; TR.K = FOD.CASE.find(c => c.id === TR.id); TR.done = false; TR.a = null; S.mode = 'case'; S.rate = 1; recompute(); S.t = 0; S.play = true; caseUi(); go(SCN[TR.K.scene]); }
function answer(i) { if (S.mode !== 'case' || TR.done) return; TR.a = i; TR.done = true; const s = TR.score; s.n++; if (i === TR.K.c) s.ok++; try { localStorage.setItem('fod-decide', JSON.stringify(s)); } catch (e) {} S.t = 0; S.play = true; caseUi(); syncUi(); if (LES && LES.refresh) LES.refresh(); }
function caseUi() {
  const on = S.mode === 'case'; document.body.classList.toggle('in-dec', on); document.body.classList.toggle('dec-done', on && TR.done); caseEl.hidden = !on; if (!on) return; const K = TR.K, ok = TR.a === K.c; caseEl.className = TR.done ? 'done' : '';
  setHtml('#decV', `<b>${K.t}</b><span>${K.s}</span>`); const btn = K.a.map((x, i) => `<button type="button" data-ans="${i}"${TR.done ? ' disabled' : ''} class="${TR.done ? i === K.c ? 'good' : i === TR.a ? 'wrong' : '' : ''}">${x}</button>`).join(''); setHtml('#decA', btn); setHtml('#decP', btn);
  const res = TR.done ? `<b>${ok ? 'Right' : 'Better: ' + K.a[K.c]}</b><span>${ok ? '' : K.no[TR.a] + ' '}${K.w}</span>` : ''; $('#decRes').className = TR.done ? ok ? 'ok' : 'bad' : ''; setHtml('#decRes', res); const v = $('#dcVerdict'); v.className = 'verdict' + (TR.done ? ok ? ' ok' : ' bad' : ''); setHtml(v, TR.done ? res : `<b>${K.t}</b>${K.who}. ${K.s}`); setOut('#dcScore', TR.score.n ? `${TR.score.ok} of ${TR.score.n} right` : 'No answer yet');
}
for (const id of ['#decA', '#decP']) $(id).addEventListener('click', e => { const b = e.target.closest('[data-ans]'); if (b) answer(+b.dataset.ans); });
const nextCase = () => { newCase(); syncUi(); if (LES && LES.refresh) LES.refresh(); }; $('#decNext').addEventListener('click', nextCase); $('#dcNext').addEventListener('click', nextCase);
$('#dcReset').addEventListener('click', () => { TR.score.n = TR.score.ok = 0; try { localStorage.removeItem('fod-decide'); } catch (e) {} caseUi(); });
