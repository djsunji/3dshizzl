// Fehlersuche: ein Flug mit höchstens einem Eingabefehler. mk baut ihn, ok = Zeilen des Vergleichs, die als Antwort gelten, fix = Tasten der Reparatur.
const runT = (f, sw) => TASK.forEach(t => runS(f, sw && sw[t[0]] !== undefined ? sw[t[0]] : t[3])), mkE = (n, ok, why, fix, sw, post) => ({ n, ok, why, fix, mk: f => { runT(f, sw); if (post) runS(f, post); } }), RTE = (a, b) => `{F-PLN}{@L:WIL}{R5}${a}{R6}{R6}${b || ''}`;
const ERR = {
  db: mkE('Old database', ['db'], 'The active cycle ended on 23 December. Today is the 26th. Switching erases the plan, so everything has to be typed again.', FULL, { db: '' }),
  zfw: mkE('ZFW', ['zfw'], 'ZFW 74.1 t instead of 71.4 t. Two digits swapped, and the FMS cannot notice.', '{INIT}{RIGHT}71.4{R1}', { wt: '{INIT}{RIGHT}74.1/28.5{R1}6.8{R2}' }),
  zf6: mkE('ZFW', ['zfw'], 'ZFW 61.4 t instead of 71.4 t. Ten tonnes too little: green dot and trip fuel are too low as well.', '{INIT}{RIGHT}71.4{R1}', { wt: '{INIT}{RIGHT}61.4/28.5{R1}6.8{R2}' }),
  blk: mkE('Block fuel', ['block'], 'Block fuel 8.6 t instead of 6.8 t. The FMS believes in fuel that is not in the tanks.', '{INIT}{RIGHT}6.8{R2}', { wt: '{INIT}{RIGHT}71.4/28.5{R1}8.6{R2}' }),
  rwy: mkE('Departure', ['dep'], 'Runway 16 with WIL1S is in the box, planned is runway 28 with WIL1W.', '{F-PLN}{@L:LSZH16}{L1}{#28}{#WIL1W}{R6}{R6}{PERF}143{L1}146{L2}150{L3}', { dep: '{F-PLN}{@L:ORG}{L1}{#16}{#WIL1S}{R6}{R6}' }),
  sid: mkE('Departure', ['dep', 'disc', 'rte'], 'The SID is HOC1W instead of WIL1W. It ends at HOC, so a hole is left before WIL.', '{F-PLN}{@L:LSZH28}{L1}{#28}{#WIL1W}{R6}{R6}', { dep: '{F-PLN}{@L:ORG}{L1}{#28}{#HOC1W}{R6}{R6}', rte: '{F-PLN}{@L:HOC}WIL{R3}{R6}' + RTE('Z55{L1}MTL{R1}T78{L2}BGR{R2}'), arr: undefined }, '{F-PLN}'),
  dup: mkE('Waypoints', ['rte', 'dist', 'arr', 'disc'], 'BGR is Bangor in Maine, not Bagur in Spain. The distance gives it away.', '{F-PLN}{DEL}{@L:BGR}{@L:FJR}BGR{R3}{L1}{R6}', { rte: RTE('Z55{L1}MTL{R1}T78{L2}FJR{R2}', '{F-PLN}{@L:FJR}BGR{R3}{L2}{R6}'), arr: '{F-PLN}{@L:DEST}{R1}{#ILS24R}{#BGR1R}{R6}{R6}' }),
  miss: mkE('Waypoints', ['rte'], 'FJR is missing. The route goes straight from MTL to BGR and cuts the corner.', '{F-PLN}{@L:MTL}FJR{R3}{L1}{DEL}{@D}{R6}', {}, '{F-PLN}{DEL}{@L:FJR}{DEL}{@D}{R6}{F-PLN}'),
  gap: mkE('Discontinuity', ['disc'], 'There is a discontinuity after MTL. In NAV the aircraft would fly straight on from there.', '{F-PLN}{DEL}{@D}{R6}', {}, '{F-PLN}{DEL}{@L:FJR}{@L:MTL}FJR{R3}{L1}{R6}{F-PLN}'),
  star: mkE('Arrival', ['arr', 'disc'], 'The STAR is GIR1R instead of BGR1R. It starts at GIR, so it does not join the route.', '{F-PLN}{@L:DEST}{R1}{#ILS24R}{#BGR1R}{R6}{R6}', { arr: '{F-PLN}{@L:DEST}{R1}{#ILS24R}{#GIR1R}{R6}{R6}' }),
  app: mkE('Arrival', ['arr'], 'ILS 06L with BGR1L is in the box, planned is ILS 24R with BGR1R.', '{F-PLN}{@L:DEST}{R1}{#ILS24R}{#BGR1R}{R6}{R6}', { arr: '{F-PLN}{@L:DEST}{R1}{#ILS06L}{#BGR1L}{R6}{R6}' }),
  coo: mkE('Waypoints', ['rte', 'dist'], 'FJR was typed as coordinates with W instead of E. The point lies near Spain\'s north coast.', '{F-PLN}{DEL}{@L:LL01}{@L:MTL}FJR{R3}{L1}{DEL}{@D}{R6}', { rte: RTE('Z55{L1}MTL{R1}T78{L2}BGR{R2}', '{F-PLN}{DEL}{@L:FJR}{DEL}{@D}{R6}{F-PLN}{@L:MTL}4334.7N/00358.2W{R3}{DEL}{@D}{R6}') }),
  crz: mkE('Cruise level', ['crz'], 'FL240 instead of FL340. Lower means more fuel, and the filed level is another.', '{INIT}340/-52{L6}', { num: '{INIT}RDY321{L3}30{L5}240/-52{L6}{R5}250/35{L1}{L6}' }),
  ci: mkE('Cost index', ['ci'], 'Cost index 300 instead of 30. The aircraft would fly much faster and burn more.', '{INIT}30{L5}', { num: '{INIT}RDY321{L3}300{L5}340/-52{L6}{R5}250/35{L1}{L6}' }),
  wind: mkE('Cruise wind', ['wind'], 'Wind 025°/35 instead of 250°/35. A headwind from the right became a tailwind.', '{INIT}{R5}250/35{L1}', { num: '{INIT}RDY321{L3}30{L5}340/-52{L6}{R5}025/35{L1}{L6}' }),
  v: mkE('Take-off speeds', ['v'], 'V1 is 134 instead of 143. The crew would be committed to the take-off too early.', '{PERF}143{L1}', { to: '{PERF}134{L1}146{L2}150{L3}1/UP0.3{R3}55{R4}' }),
  altn: mkE('Alternate', ['altn'], 'The alternate is Girona (LEGE) instead of Perpignan (LFMP). Minimum fuel at the destination comes out too low.', '{INIT}LFMP{L2}', { from: '{INIT}LSZH/LEBL{R1}LEGE{L2}{R3}' }),
  flt: mkE('Flight number', ['flt'], 'RDY312 instead of RDY321. Data link logon would fail and the call sign would not match.', '{INIT}RDY321{L3}', { num: '{INIT}RDY312{L3}30{L5}340/-52{L6}{R5}250/35{L1}{L6}' }),
  bio: mkE('From / to', ['from', 'arr', 'dist', 'dep', 'rte', 'disc'], 'LEBB is Bilbao. Barcelona is LEBL. One letter, 250 NM apart.', FULL.replace(taskS('db'), ''), { from: '{INIT}LSZH/LEBB{R1}LFMP{L2}{R3}', arr: '' }),
  none: mkE('Nothing', [], 'All entries match the flight plan.', '', {}),
};
const EK = Object.keys(ERR), FD = { rnd: null, last: [], score: { n: 0, ok: 0 } };
try { const r = JSON.parse(localStorage.getItem('fms-find') || 'null'); if (r && r.n >= 0) FD.score = r; } catch (e) {}
const FQ = [['db', 'Database'], ['from', 'From / to'], ['altn', 'Alternate'], ['flt', 'Flight number'], ['crz', 'Cruise level'], ['ci', 'Cost index'], ['wind', 'Cruise wind'], ['dep', 'Departure'], ['rte', 'Waypoints'], ['disc', 'Discontinuity'], ['arr', 'Arrival'], ['zfw', 'ZFW'], ['block', 'Block fuel'], ['v', 'V-speeds'], ['none', 'All correct']];
function newFind(k) {
  settleType(); stopFly(); S.home = null; quizOff(); if (!k) { const P_ = EK.filter(e => !FD.last.includes(e)); k = P_[Math.floor(Math.random() * P_.length)]; } FD.last = [k].concat(FD.last).slice(0, 8);
  S.find = { k, e: ERR[k], done: false, hint: false, fixed: false }; S.f = newF(); ERR[k].mk(S.f); S.f.msg = null; S.f.q = S.f.q.filter(s => s !== 'CHECK DATA BASE CYCLE'); S.f.sp = ''; S.lm = null; runS(S.f, '{F-PLN}'); callT = 0; offWas = true; S.ins = 'nd'; drawRoute(); offWas = planOff(S.f.act); go('map'); changed(); showFind(); syncUi();
}
function showFind() {
  const F = S.find, box = $('#fBox'); if (!F) { box.innerHTML = ''; return; } const sc = FD.score; setOut('#fScore', sc.n ? `${sc.ok} of ${sc.n} found · ${Math.round(sc.ok / sc.n * 100)} %` : 'No flights yet');
  if (!F.done) { box.innerHTML = `<p class="fq">Which entry is wrong? Look through the pages, then tap it.</p><div class="fgrid">${FQ.map(([k, n]) => `<button type="button" data-f="${k}"${k === 'none' ? ' class="all"' : ''}>${n}</button>`).join('')}</div><div class="frow"><button type="button" class="btn" data-f="hint"${F.hint ? ' disabled' : ''}>Show the filed route</button></div>`; return; }
  const all = compare(S.f).every(c => c.ok); box.innerHTML = `<div class="qwhy ${F.right ? 'ok' : 'bad'}"><b>${F.right ? 'Found.' : 'Not this one.'}</b> ${F.e.why}</div>` + (F.k === 'none' ? '' : all ? '<p class="fq good">Repaired. The plan matches again.</p>' : '<p class="fq">Now repair it on the MCDU.</p>') + `<div class="frow">${F.k === 'none' || all ? '' : '<button type="button" class="btn" data-f="fix">Show me</button>'}<button type="button" class="btn prim" data-f="next">Next flight</button></div>`;
}
function ansFind(k) { const F = S.find; if (!F || F.done) return; F.done = true; F.right = F.k === 'none' ? k === 'none' : F.e.ok.includes(k); FD.score.n++; if (F.right) FD.score.ok++; try { localStorage.setItem('fms-find', JSON.stringify(FD.score)); } catch (e) {} changed(); showFind(); syncUi(); }
function findTouch() { if (S.find && S.find.done) showFind(); }
function findOff() { if (!S.find) return; S.find = null; showFind(); }

/* ---------- Quiz ---------- */
const QT = [['all', 'Mixed'], ['fms', 'FMS'], ['route', 'Route'], ['perf', 'Performance'], ['err', 'Errors'], ['calc', 'Calculate']];
const QZ = { type: 'all', score: { n: 0, ok: 0 }, answered: false, rnd: (() => { let a = (Date.now() & 0xffffff) + 7; return () => { a = (a * 1664525 + 1013904223) % 4294967296; return a / 4294967296; }; })(), last: [] };
try { const r = JSON.parse(localStorage.getItem('fms-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
const QVIEW = { fms: 'seat', route: 'map', perf: 'mcdu', err: 'top', calc: 'map' };
function newQuestion() {
  const q = makeQ(QZ.rnd, QZ.type === 'all' ? null : QZ.type, QZ.last); QZ.last = [q.id].concat(QZ.last).slice(0, 14); const first = !S.quiz; S.quiz = q; QZ.answered = false; if (first) { settleType(); stopFly(); S.home = null; findOff(); S.f = newF(); runS(S.f, FULL); runS(S.f, '{F-PLN}'); S.lm = null; callT = 0; offWas = false; }
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type)); const box = $('#qBox'); box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  go(QVIEW[q.type]); changed(); syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered || !S.quiz) return; QZ.answered = true; const q = S.quiz, ok = j === q.c, box = $('#qBox'); QZ.score.n++; if (ok) QZ.score.ok++; try { localStorage.setItem('fms-quiz', JSON.stringify(QZ.score)); } catch (e) {} showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); }); const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`;
}
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
function quizOff() { S.quiz = null; }
