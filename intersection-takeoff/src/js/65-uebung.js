// Übung «Decide»: Der Turm bietet eine Einmündung an. Annehmen, erst rechnen oder ablehnen; danach der Start, der daraus geworden wäre.
let lastCase = ''; const offEl = $('#dec');
try { const r = JSON.parse(localStorage.getItem('isec-decide') || 'null'); if (r && r.n >= 0) TR.score = r; } catch (e) {}
// Verlassen der Übung: das Flugzeug bekommt wieder den Standardtag
function leave() { if (S.mode === 'offer') { S.q = IS.DAY(); S.num = 'own'; S.ev = 'none'; S.mode = 'run'; TR.done = false; TR.id = null; } }
function newCase(id) {
  TR.id = id || IS.pick(Math.random, lastCase); lastCase = TR.id; TR.O = IS.offer(TR.id); TR.done = false; TR.res = null; S.mode = 'offer'; S.q = Object.assign({}, TR.O.q); S.num = 'own'; S.ev = 'none'; S.toga = null; S.cmp = 'off'; S.rate = 1; S.play = false; atNow = null; recompute(); setTime(0); offUi();
}
const ANS = { yes: 'Accept', wait: 'Stand by', no: 'Decline' };
function answer(a) {
  if (S.mode !== 'offer' || TR.done) return; const O = TR.O, e = O.e, j = IS.judge(e, a), n = `${tons(O.q.m)} t from ${e.off}`; let t, b, run, nums, view = 'over';
  if (j === 'bad') {   // schlechtester der beiden Fälle nach einem Triebwerksausfall
    const g = O.run('go'), s = O.run('stop'), m = R => R.margin === null ? -999 : R.margin; run = m(g) < m(s) ? g : s; nums = O.use; t = e.best === 'wait' ? 'Not yet: calculate first' : 'Better: decline'; const was = O.own ? `The numbers for ${e.off} were out of date` : `The FMS has numbers for ${O.use.q.pos}`;
    b = `${e.w} ${was}. If an engine fails, ` + (run.o.ev === 'go' ? run.off ? 'the aircraft is still on the ground at the runway end.' : run.margin < 0 ? '35 ft is reached too late.' : `it crosses the end at only ${Math.round(run.endFt)} ft.` : run.off ? `it stops ${run.stopLeft === null ? 'far' : r5(-run.stopLeft) + ' m'} past the end.` : `it stops with ${r5(run.stopLeft)} m left.`); view = run.off || run.margin < 0 ? 'end' : 'over';
  } else {
    // nach «Stand by» mit neuer Rechnung oder mit der ganzen Länge
    const ok = O.right.ok && a !== 'no', q = ok ? O.q : Object.assign({}, O.q, { pos: 'A' }); nums = IS.calc(q); run = IS.sim(q, nums); t = j === 'ok' ? `Right: ${ANS[a].toLowerCase()}` : 'Safe, but not needed'; b = e.w; if (j === 'safe') { t = e.best === 'yes' ? 'Safe, but not needed' : e.best === 'no' ? 'Safe: the answer will be no' : 'Safe: declining is always allowed'; b = (e.best === 'yes' ? '' : e.best === 'no' ? 'Calculating again only confirms it. ' : 'You could also calculate and then accept. ') + e.w; }
    if (e.best === 'wait' && a === 'wait') b += O.right.ok ? ` New: V1 ${Math.round(O.right.v1)} kt, ${O.right.flex === null ? 'full thrust' : 'flex ' + O.right.flex + '°'}. Now ${n} works.` : ` The new calculation says no for ${n}.`; else if (!ok) b += ' The aircraft goes from A.';
  }
  TR.res = { a, j, t, b, run, nums }; TR.done = true; S.q = Object.assign({}, run.q); S.ev = run.o.ev; const s = TR.score; s.n++; if (j === 'ok') s.ok++; try { localStorage.setItem('isec-decide', JSON.stringify(s)); } catch (x) {}
  recompute(); atNow = null; setTime(j === 'bad' ? Math.max(0, (run.get('fail') || { t: 6 }).t - 6) : 0); S.play = true; go(view); offUi(); syncUi(); if (LES) LES.refresh && LES.refresh();
}
function offUi() {
  const on = S.mode === 'offer'; document.body.classList.toggle('in-dec', on); document.body.classList.toggle('dec-done', on && TR.done); offEl.hidden = !on; if (!on) return; const O = TR.O, e = O.e, r = TR.res; offEl.className = TR.done ? 'done' : 'run';
  const ch = e.now ? (e.now.sfc ? 'Runway now wet' : `Wind now ${windTxt(O.q.wind)}`) : 'Nothing has changed';
  setHtml('#decV', `<b>Tower offers intersection ${e.off}</b><span>${tons(O.q.m)} t · numbers for ${e.have.join(', ')} · ${ch.toLowerCase()}</span>`);
  if (TR.done) { $('#decRes').className = r.j; setHtml('#decRes', `<b>${r.t}</b><span>${r.b}</span>`); }
  const lim = p => { const n = O.num[p], h = e.have.includes(p); return `<tr${p === e.off ? ' class="now"' : ''}><td>${p}, ${fmt(RW.L - (RT.RWY[p] || 0))} m</td><td>${!h ? '–' : n.ok ? Math.round(n.v1) : ''}</td><td>${!h ? 'not calculated' : n.ok ? (n.flex === null ? 'TOGA' : 'Flex ' + n.flex + '°') : 'not possible'}</td></tr>`; };
  setHtml('#dcTab', `<tr><th>Your numbers</th><th>V<sub>1</sub></th><th>Thrust</th></tr>${IS.POS.map(lim).join('')}`);
  const c0 = O.q0, row = (n, a, b) => `<tr><td>${n}</td><td>${a}</td><td${a !== b ? ' class="bad"' : ''}>${b}</td></tr>`; setHtml('#dcNow', `<tr><th></th><th>Calculated</th><th>Now</th></tr>` + row('Mass', tons(c0.m) + ' t', tons(O.q.m) + ' t') + row('Runway', c0.sfc, O.q.sfc) + row('Wind', windTxt(c0.wind), windTxt(O.q.wind)));
  const v = $('#dcVerdict'); v.className = 'verdict' + (TR.done ? { ok: ' ok', bad: ' bad', safe: ' warn' }[r.j] : ''); setHtml(v, TR.done ? `<b>${r.t}</b>${r.b}` : `<b>The tower offers ${e.off}</b>Accept, stand by to calculate, or decline?`);
  $$('[data-ans]').forEach(b => { b.disabled = TR.done; b.setAttribute('aria-pressed', String(TR.done && r.a === b.dataset.ans)); }); const s = TR.score; setOut('#dcScore', s.n ? `${s.ok} of ${s.n} right` : 'No answer yet');
}
$$('[data-ans]').forEach(b => b.addEventListener('click', () => answer(b.dataset.ans)));
const nextCase = () => { newCase(); go('sign'); syncUi(); if (LES) LES.refresh && LES.refresh(); }; $('#decNext').addEventListener('click', nextCase); $('#dcNext').addEventListener('click', nextCase);
$('#dcReset').addEventListener('click', () => { TR.score = { n: 0, ok: 0 }; try { localStorage.removeItem('isec-decide'); } catch (e) {} offUi(); });
