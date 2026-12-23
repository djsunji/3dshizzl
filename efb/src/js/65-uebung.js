// Übung «Catch it»: Unterlagen, Tablet und FMS liegen nebeneinander, höchstens eine Zahl ist falsch. Danach zeigt der Start, was passiert wäre.
try { const r = JSON.parse(localStorage.getItem('efb-catch') || 'null'); if (r && r.n >= 0 && r.ok >= 0) CT.score = r; } catch (e) {}
let lastKind = '';
function newCase() {
  const x = EF.randomCase(Math.random, lastKind); if (!x) return; lastKind = x.kind; CT.c = x; CT.done = false; CT.pick = null; CT.on = true; S.id = x.bad ? 'case' : 'none'; S.q = x.q; S.e = x.e; S.fms = x.f; S.o = { fail: 'none', toga: 'none' }; S.copy = S.stale = false; S.cmp = true; S.dead = false; S.mount = true; S.play = false; S.t = 0;
  PAD.res = EF.calc(S.e); PAD.sent = true; PAD.page = 'perf'; PAD.edit = null; recompute(); setTime(0); if (S.view !== 'efb') go('efb'); catchPanel(); syncUi();
}
const srcOf = { m: 'Loadsheet', oat: 'ATIS', qnh: 'ATIS', wind: 'ATIS', sfc: 'ATIS', pos: 'Clearance', flap: 'Flap lever', fv1: 'Tablet', fvr: 'Tablet', fv2: 'Tablet', fT: 'Tablet' };
function answer(k) {
  if (!CT.c || CT.done) return; CT.pick = k; CT.done = true; const ok = (CT.c.bad || 'none') === k; CT.score.n++; if (ok) CT.score.ok++; try { localStorage.setItem('efb-catch', JSON.stringify(CT.score)); } catch (e) {} recompute(); catchPanel(); syncUi();
}
function catchPanel() {
  if (S.mode !== 'catch' || !CT.c) return; const x = CT.c, f = x.f, bad = x.bad || 'none', cl = k => !CT.done ? '' : k === bad ? ' good' : k === CT.pick ? ' wrong' : '';
  setHtml('#ctDocs', docs(x.q)); const b = (k, n, v) => `<button type="button" class="ln${cl(k)}" data-k="${k}"${CT.done ? ' disabled' : ''}><span>${n}</span><b>${v}</b></button>`;
  setHtml('#ctPad', FLD.map(([k, n]) => b(k, n, k === 'wind' ? (x.e.wind ? windLong(x.e.wind) : 'calm') : valTxt(k, x.e[k]))).join('')); setHtml('#ctFms', [['fv1', 'V<sub>1</sub>', f.v1], ['fvr', 'V<sub>R</sub>', f.vr], ['fv2', 'V<sub>2</sub>', f.v2], ['fT', 'Flex', f.flex ? f.flex + ' °C' : 'TOGA']].map(r => b(...r)).join(''));
  const A = PAD.res, a = $('#ctNone'); a.className = 'btn wide' + (CT.done ? bad === 'none' ? ' isok' : CT.pick === 'none' ? ' isbad' : '' : ''); a.disabled = CT.done; setHtml('#ctRes', A && A.ok ? `Tablet result: V<sub>1</sub> ${A.v1}, V<sub>R</sub> ${A.vr}, V<sub>2</sub> ${A.v2}, ${A.flex ? 'flex ' + A.flex + ' °C' : 'TOGA'}` : '');
  const v = $('#ctVerdict'), ok = CT.pick === bad; v.className = 'verdict' + (CT.done ? ok ? ' ok' : ' bad' : ''); let R = ''; if (CT.done && x.bad) { const w = verdict(); R = ` Without the catch: ${w[1].charAt(0).toLowerCase() + w[1].slice(1)}.`; }
  setHtml(v, CT.done ? `<b>${ok ? (bad === 'none' ? 'Right, all correct' : 'Caught') : bad === 'none' ? 'Nothing was wrong' : CT.pick === 'none' ? 'Missed' : 'Wrong line'}</b>${bad !== 'none' ? `${srcOf[bad]} against ${/^f/.test(bad) ? 'FMS' : 'tablet'}: ` : ''}${x.why}${R}` : '<b>Is everything right?</b>Compare the papers with the tablet, then the tablet with the FMS. Tap the wrong line.');
  $('#ctNext').hidden = !CT.done; $('#ctSee').hidden = !CT.done || !x.bad; setOut('#ctScore', CT.score.n ? `${CT.score.ok} of ${CT.score.n} right` : 'No answer yet');
}
for (const id of ['#ctPad', '#ctFms']) $(id).addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) answer(b.dataset.k); });
$('#ctNone').addEventListener('click', () => answer('none')); $('#ctNext').addEventListener('click', newCase); $('#ctReset').addEventListener('click', () => { CT.score = { n: 0, ok: 0 }; try { localStorage.removeItem('efb-catch'); } catch (e) {} catchPanel(); });
$('#ctSee').addEventListener('click', () => { go(RUN.a.tail ? 'tail' : 'over'); replay(); syncUi(); });
