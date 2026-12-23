// Reiter «Fly your number»: Aufgabe lesen, im Kopf rechnen, Zahl eintippen, das Flugzeug fliegt sie. Reiter «Rules»: jede Regel mit
// eigenen Zahlen prüfen.
/* ---------- Fly your number ---------- */
const GAME = { grp: 'all', id: null, v: null, t0: 0, sec: 0, open: false, rnd: rng((Date.now() & 0xffff) + 13), sc: { n: 0, ok: 0, run: 0, best: 0 }, last: '' };
try { const r = JSON.parse(localStorage.getItem('mental-maths-fly') || 'null'); if (r && r.n >= 0) GAME.sc = { ...GAME.sc, ...r }; } catch (e) {}
$('#gGrp').innerHTML = [['all', 'Mixed'], ...GROUPS].map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#gGrp [data-k]').forEach(b => b.addEventListener('click', () => { GAME.grp = b.dataset.k; newTask(); }));
function newTask(id, v) {
  const L = RULES.filter(r => GAME.grp === 'all' || r.g === GAME.grp), O = L.filter(r => r.id !== GAME.last); GAME.id = id || (O.length ? O : L)[Math.floor(GAME.rnd() * (O.length || L.length))].id; GAME.last = GAME.id; GAME.v = v || randIn(GAME.id, GAME.rnd); GAME.open = true; GAME.t0 = performance.now(); GAME.res = null;
  Object.assign(S, { mode: 'game', rule: GAME.id, v: GAME.v, val: 'm', hide: true, auto: true, rate: 1 }); $('#gNum').value = ''; $('#gErr').hidden = true; restart(); S.play = false; flight(); placeAll(1); go(RULE[S.rule].view, false, true); syncUi();
}
function flyNumber() {
  if (!GAME.open) return; const s = $('#gNum').value.replace(',', '.').replace(/[^\d.\-]/g, ''), a = parseFloat(s); if (!s || !isFinite(a) || a < 0) { $('#gErr').hidden = false; $('#gNum').focus(); return; }
  const r = RULE[GAME.id], x = r.x(GAME.v), m = r.m(GAME.v), tol = Math.max(r.tol(GAME.v, x), Math.abs(m - x) * 1.02), ok = Math.abs(a - x) <= tol; GAME.open = false; GAME.sec = (performance.now() - GAME.t0) / 1000; GAME.res = { a, x, m, ok }; $('#gErr').hidden = true; $('#gNum').blur();
  const c = GAME.sc; c.n++; if (ok) { c.ok++; c.run++; c.best = Math.max(c.best, c.run); } else c.run = 0; try { localStorage.setItem('mental-maths-fly', JSON.stringify(c)); } catch (e) {}
  S.val = a; S.hide = false; restart(); flight(); placeAll(1); go(RULE[S.rule].view, false, true); syncUi();
}
$('#gFly').addEventListener('click', flyNumber); $('#gNum').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); flyNumber(); } }); $('#gNew').addEventListener('click', () => newTask());
$('#gReset').addEventListener('click', () => { GAME.sc = { n: 0, ok: 0, run: 0, best: 0 }; try { localStorage.removeItem('mental-maths-fly'); } catch (e) {} syncUi(); });
const howTab = (r, v, x) => r.how(v).map(([a, b], i, L) => `<tr${i === L.length - 1 ? ' class="sum"' : ''}><td>${a}</td><td>${b}</td></tr>`).join('') + (x === undefined ? '' : `<tr><td>Exact</td><td>${xTxt(r, x)}</td></tr>`);
function gameUi() {
  if (S.mode !== 'game' || !GAME.id) return; const r = RULE[GAME.id], R = GAME.res, c = GAME.sc; $$('#gGrp [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === GAME.grp));
  setOut('#gQ', r.ask(GAME.v)); setOut('#gUnit', r.u === '°' ? 'degrees' : r.u); $('#gNum').disabled = !GAME.open; $('#gFly').hidden = !GAME.open; $('#gNew').textContent = GAME.open ? 'Another task' : 'Next task'; $('#gNew').className = 'btn wide' + (GAME.open ? '' : ' prim big');
  $('#gRes').hidden = !R; $('#gHow').hidden = !R; if (R) { const e = $('#gRes'); e.className = 'verd' + (R.ok ? '' : ' bad'); const d = R.a - R.x; setOut('#gRes', `<b>${R.ok ? 'Good enough to fly.' : 'Too far off.'}</b> ${FL.txt}. You said ${uTxt(r, R.a)}, exact is ${xTxt(r, R.x)}${Math.abs(FL.val - R.a) > r.q / 2 ? `. The picture shows ${uTxt(r, FL.val)}, more does not fit` : ''}${GAME.sec < 600 ? `. It took you ${Math.round(GAME.sec)} s` : ''}.`); setOut('#gHow', howTab(r, GAME.v, R.x)); }
  setOut('#gScore', c.n ? `${c.ok} of ${c.n} good · in a row ${c.run}, best ${c.best}` : 'No tasks yet');
}
/* ---------- Rules ---------- */
const CHK = { id: 'rod', v: {}, val: {} }; for (const r of RULES) CHK.v[r.id] = defs(r.id);
$('#cSel').innerHTML = GROUPS.map(([k, n]) => `<optgroup label="${n}">` + RULES.filter(r => r.g === k).map(r => `<option value="${r.id}">${r.top}: ${r.n}</option>`).join('') + '</optgroup>').join('');
$('#cSel').addEventListener('change', e => openRule(e.target.value));
$('#cPrev').addEventListener('click', () => stepRule(-1)); $('#cNext').addEventListener('click', () => stepRule(1));
function stepRule(d) { const i = RULES.findIndex(r => r.id === CHK.id); openRule(RULES[(i + d + RULES.length) % RULES.length].id); }
function openRule(id) {
  CHK.id = id; const r = RULE[id]; Object.assign(S, { mode: 'check', rule: id, v: { ...CHK.v[id] }, val: 'm', hide: false, auto: true, rate: 1 });
  $('#cIns').innerHTML = r.ins.filter(i => i.a < i.b).map(i => `<div class="slrow"><span>${i.n}</span><output data-co="${i.k}"></output></div><input type="range" data-ck="${i.k}" min="${i.a}" max="${i.b}" step="${i.st}" aria-label="${i.n}">`).join('');
  $$('#cIns [data-ck]').forEach(e => { e.value = S.v[e.dataset.ck]; e.addEventListener('input', () => { S.v = { ...S.v, [e.dataset.ck]: +e.value }; CHK.v[id] = { ...S.v }; S.val = 'm'; S.auto = true; restart(); flight(); go(S.view === 'end' ? r.view : S.view, true, true); syncUi(); }); });
  restart(); flight(); placeAll(1); go(r.view, false, true); syncUi();
}
const stepQ = r => { const x = Math.abs(FL.m), q = [1, 2, 5, 10, 20, 50, 100, 200, 500].map(k => k * r.q).find(k => k >= x * 0.045) || r.q; return Math.max(r.q, q); };
for (const [id, d] of [['#cMinus', -1], ['#cPlus', 1]]) $(id).addEventListener('click', () => { const r = RULE[S.rule], q = stepQ(r); S.val = Math.max(0, +(curVal() + d * q).toFixed(3)); S.auto = true; restart(); flight(); if (S.view === 'end') go(r.view, false, true); syncUi(); });
$('#cRule').addEventListener('click', () => setVal('m')); $('#cExact').addEventListener('click', () => setVal('x'));
function setVal(a) { S.val = a; S.auto = true; restart(); flight(); if (S.view === 'end') go(RULE[S.rule].view, false, true); syncUi(); }
function checkUi() {
  if (S.mode !== 'check') return; const r = RULE[S.rule]; $('#cSel').value = r.id; setOut('#cName', r.short); for (const i of r.ins) { const o = $(`#cIns [data-co="${i.k}"]`), t = i.f(S.v[i.k]); if (o && o.textContent !== t) o.textContent = t; }
  setOut('#cHow', howTab(r, S.v, FL.x)); setOut('#cVal', S.val === 'x' ? xTxt(r, FL.x) : uTxt(r, curVal())); $('#cRule').setAttribute('aria-pressed', S.val === 'm'); $('#cExact').setAttribute('aria-pressed', S.val === 'x'); setOut('#cRes', `<b>${FL.txt}.</b>`); setOut('#cLim', r.lim);
}
