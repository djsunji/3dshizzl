// Übung «Decide»: ein Start mit zufälliger Störung in Echtzeit. STOP oder GO, danach Urteil, Reaktionszeit und der Ort des Halts.
const RANDOM = () => Math.random(); let lastCase = '';
try { const r = JSON.parse(localStorage.getItem('rto-decide') || 'null'); if (r && r.n >= 0 && Array.isArray(r.rt)) TR.score = r; } catch (e) {}
function newCase(f) {
  const q = f || RJ.randomCase(RANDOM, lastCase); lastCase = q.id; TR.c = q; TR.on = false; TR.done = false; TR.go = null; TR.res = null; S.c = RJ.defaults(); S.o = RJ.opt(); S.mode = 'decide'; S.rate = 1; S.play = false;
  TR.R = RJ.sim(S.c, Object.assign(RJ.opt(), { ev: q.ev, vE: q.vE, rev: 2, dec: 'go' })); TR.base = TR.R; recompute(); setTime(0); if (!/cockpit|chase|side|wing/.test(S.view)) go('cockpit'); decUi(); syncUi();
}
function startCase() { if (S.mode !== 'decide' || TR.done) newCase(); TR.on = true; S.play = true; TR.snd = 0; decUi(); syncUi(); }
function press(k) {
  if (S.mode !== 'decide' || !TR.on || TR.done) return; const e = RJ.evOf(TR.base, 'event'), had = e && S.t >= e.t;
  if (k === 'stop') { if (cur.a.h > 0 || RJ.evOf(TR.base, 'lof') && S.t >= RJ.evOf(TR.base, 'vr').t) return finish(false); TR.R = RJ.sim(S.c, Object.assign(RJ.opt(), { ev: TR.c.ev, vE: TR.c.vE, rev: 2, actT: Math.max(0.05, S.t) })); recompute(); finish(true); }
  else if (had) finish(false);
}
function finish(stopped) {
  const F = TR.R, J = RJ.judge(F, stopped), e = RJ.evOf(F, 'event'), a = RJ.evOf(F, 'act'), E = RJ.EV[TR.c.ev], v1 = Math.round(F.p.v1), at = e ? `${E.n} at ${Math.round(e.v)} kt` : 'Nothing was wrong', left = F.stop === null ? `It leaves the runway at ${Math.round(F.vEnd)} kt.` : F.off ? `It stops ${r5(-F.left)} m past the end.` : `It stops with ${r5(F.left)} m left.`; let t, b;
  if (stopped) { t = J.ok ? 'Right: stop' : J.late ? 'Right idea, too late' : J.none ? 'No reason to stop' : 'Better: continue'; b = `${at}. ` + (J.rt !== null ? `You acted after ${J.rt.toFixed(1)} s, at ${Math.round(a.v)} kt. ` : '') + left; if (!J.ok && !J.late && !J.none) b += e.v > F.p.v1 ? ` V1 was ${v1} kt: from there on the stop is not covered.` : ' Above 100 kt this is not a reason to stop.'; if (E.jam) b += ' It could not fly, so stopping was still the better choice.'; }
  else { t = J.ok ? 'Right: continue' : 'Better: stop'; b = `${at}. ` + (J.ok ? (e ? (e.v > F.p.v1 ? `That was after V1 (${v1} kt).` : 'Close to V1 the aircraft flies safely with this.') : 'A normal take-off.') : E.jam ? `The aircraft cannot fly. It leaves the runway at ${Math.round(F.vEnd)} kt.` : F.scr === null ? `Without a stop it leaves the runway at ${Math.round(F.vEnd)} kt.` : `Below ${e.v < 100 ? '100 kt every fault is' : 'V1 this is'} a reason to stop.`); }
  TR.done = true; TR.res = { ok: J.ok, t, b, stopped }; const s = TR.score; s.n++; if (J.ok) s.ok++; if (J.rt !== null && J.want === 'stop') { s.rt.push(+J.rt.toFixed(2)); if (s.rt.length > 20) s.rt.shift(); } try { localStorage.setItem('rto-decide', JSON.stringify(s)); } catch (x) {}
  buildMarks(); if (S.view === 'cockpit') go('chase'); decUi(); syncUi();
}
// Entscheidet niemand, zählt es als Weiterstarten: beim Abheben, ohne Abheben am Pistenende
function stepCase() {
  if (S.mode !== 'decide' || !TR.on) return; if (!TR.done) { const l = RJ.evOf(TR.base, 'lof') || RJ.evOf(TR.base, 'end'); if (l && S.t >= l.t - 0.01) finish(false); }
}
const decEl = $('#dec');
function decUi() {
  const on = S.mode === 'decide', st = !on ? 'off' : TR.done ? 'done' : TR.on ? 'run' : 'ready'; document.body.classList.toggle('in-dec', on); decEl.hidden = !on; if (!on) return; decEl.className = st;
  if (st === 'done') { const r = TR.res; $('#decRes').className = r.ok ? 'ok' : 'bad'; setHtml('#decRes', `<b>${r.t}</b><span>${r.b}</span>`); }
  const r = $('#dcVerdict'); r.className = 'verdict' + (st === 'done' ? TR.res.ok ? ' ok' : ' bad' : ''); setHtml(r, st === 'done' ? `<b>${TR.res.t}</b>${TR.res.b}` : st === 'run' ? '<b>Watch</b>Something may happen, or nothing.' : `<b>Ready for take-off</b>79 t, dry runway, V<sub>1</sub> ${Math.round(P0.v1)} kt, V<sub>R</sub> ${Math.round(P0.vr)} kt.`);
  setOut('#dcGo', st === 'ready' ? 'Start the take-off' : 'New take-off'); const s = TR.score, m = s.rt.length ? s.rt.reduce((a, b) => a + b, 0) / s.rt.length : null; setOut('#dcScore', s.n ? `${s.ok} of ${s.n} right${m ? `, reaction ${m.toFixed(1)} s` : ''}` : 'No take-off yet');
}
$('#dcGo').addEventListener('click', () => { if (S.mode === 'decide' && !TR.on) startCase(); else { newCase(); startCase(); } }); $('#decStart').addEventListener('click', startCase); $('#decNext').addEventListener('click', () => { go('cockpit'); newCase(); startCase(); });
for (const k of ['stop', 'go']) $('#dec_' + k).addEventListener('pointerdown', e => { e.preventDefault(); press(k); }); for (const k of ['stop', 'go']) $('#dec_' + k).addEventListener('click', () => press(k));
$('#dcReset').addEventListener('click', () => { TR.score = { n: 0, ok: 0, rt: [] }; try { localStorage.removeItem('rto-decide'); } catch (e) {} decUi(); });
document.addEventListener('keydown', e => { if (S.mode !== 'decide' || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(); if (k === 's') press('stop'); else if (k === 'g') press('go'); });
