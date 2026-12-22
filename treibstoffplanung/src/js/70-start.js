// Bedienung: Betriebsart (Plan, unterwegs, Insel, Übung), Zeit, Kameras, Reiter, Lektionen und die Bildschleife.
const MODE_OF = { plan: 'plan', flight: 'fly', island: 'isl', quiz: 'quiz' };
const phone = () => matchMedia('(max-width:820px)').matches;
const curF = () => S.scene === 'isl' ? I : F;
// Minuten je Sekunde: Reiseflug schnell, Warten und Anflug langsam
const RATE = { taxi: 5, climb: 5, cruise: 8, descent: 4.5, hold: 2.4, app: 1.6, toalt: 4, last: 4, back: 16 };
function rate() { const f = curF(), s = (S.scene === 'isl' ? atI(f, S.t) : at(f, S.t)).s.id; return RATE[s] * (S.scene === 'isl' && s !== 'back' ? 2 : 1); }

/* ---------- Rechnen und Szene stellen ---------- */
function rebuild() {
  P = plan(S.plan); S.scene = S.mode === 'isl' ? 'isl' : 'eu';
  if (S.scene === 'isl') { need787(); I = flyIsland(S.iw, S.home, S.xf); placePnr(); TK.cap = 44000; }
  else {
    TK.cap = P.block > 10200 ? 13200 : 10500;
    if (S.mode === 'plan') { const L = P.L, spare = L.cont + L.extra + L.disc; F = S.show === 'dp' && S.act.end === 'dest2' ? fly(P, { end: 'dest2', wind: S.plan.wind }) : S.plan.alt === 'none' ? fly(P, { wind: S.plan.wind, hold: (spare + L.alt + L.frf) / NEO.hold }) : fly(P, { wind: S.plan.wind, end: 'altn', hold: spare / NEO.hold, last: FRF_MIN }); }
    else F = fly(P, Object.assign({}, S.act, { wind: S.plan.wind + S.act.wind }));
  }
  S.t = clamp(S.t, 0, curF().end); MAPG.visible = S.scene === 'eu'; ISLG.visible = S.scene === 'isl'; TANK.position.x = (S.scene === 'isl' ? OX : 0) + TX;
  drawScale(); paint(); placeLight(V((S.scene === 'isl' ? OX : 0) + MCX - 1.5, 0, MCZ), 13); syncTime(); changed();
}
// Farben und Sichtbarkeit nach Betriebsart und gewählter Schicht
function paint() {
  if (S.scene === 'isl') { setLayers(I.I.L, { add: 'Rest of the 2 hours' }); const f = S.focus; PATH.isl.a(!f || f === 'trip' ? 1 : 0.4, f === 'trip' ? 1 : 0); HOLDS.two.a(!f || f === 'two' || f === 'add' ? 1 : 0.3); HOLDS.isf.a(!f || f === 'two' || f === 'frf' ? 1 : 0.3); return; }
  setLayers(P.L, P.p.alt === 'none' ? { alt: '15 min instead of alternate' } : null);
  const f = S.focus, pl = S.mode === 'plan', al = P.p.alt, w = k => !f || f === k ? 1 : 0.22, fl = k => f === k ? 1 : 0, dv = S.act.end === 'divert' || S.act.end === 'altn', era = S.show === 'era', other = !!S.show && pl;
  PATH.trip.a(pl ? w('trip') : 1, fl('trip')); ['LEVX', 'LEST', 'LPPT'].forEach(k => { ALTP[k].g.visible = al === k && !(other); ALTP[k].a(pl ? w('alt') : S.com ? 0.12 : dv ? 1 : 0.5, fl('alt')); HOLDS['frf' + k].g.visible = pl && al === k && !other; HOLDS['frf' + k].a(w('frf'), fl('frf')); });
  HOLDS.frfLPPR.g.visible = pl && al === 'none'; HOLDS.frfLPPR.a(w('frf'), fl('frf')); HOLDS.no.g.visible = pl && al === 'none'; HOLDS.no.a(w('alt'), fl('alt'));
  HOLDS.cont.g.visible = pl ? al !== 'none' && !other : S.act.hold > 0; HOLDS.cont.a(pl ? w('cont') : 1, fl('cont')); HOLDS.extra.g.visible = pl && P.L.extra > 0 && !other; HOLDS.extra.a(w('extra'), fl('extra'));
  ERAG.visible = era && pl; DPG.visible = pl && S.show === 'dp'; CRG.visible = pl && S.show === 'crit'; CLD.fog.visible = S.fog && !pl;
  const alts = !other && (pl ? ['LEVX', 'LEST', 'LPPT'] : S.mode === 'quiz' || S.com ? [al] : ['LEVX', 'LEST', 'LPPT']);
  EU.forEach(k => { let v = k === 'LSZH' || k === 'LPPR', c = '#2f7de1'; if (!v) { if (era && pl) { const e = ERAIN.find(x => x.k === k); v = !!e; c = e && e.ok ? '#16a34a' : '#8b98a8'; } else if (DPG.visible) { v = k === 'LEBB' || k === 'LEXJ'; c = k === 'LEBB' ? '#0d9488' : '#8b98a8'; } else if (CRG.visible) { v = k === P.crit.era; c = LAY.add[1]; } else if (alts) { v = alts.includes(k); c = k === al ? '#f97316' : '#8b98a8'; } } PIN[k].g.visible = v; pinCol(k, c); });
}
/* ---------- Kameras ---------- */
const VIEWS = {
  plan: [['both', 'Tank and map', 'All'], ['reserves', 'Reserves', 'Tank'], ['route', 'Route', 'Route'], ['porto', 'Porto', 'Porto'], ['chase', 'Behind', 'Jet']],
  isl: [['both', 'Tank and map', 'All'], ['reserves', 'Reserves', 'Tank'], ['pnr', 'PNR', 'PNR'], ['island', 'Island', 'Island'], ['chase', 'Behind', 'Jet']],
};
const viewList = () => VIEWS[S.scene === 'isl' ? 'isl' : 'plan'];
let segKey = '';
function buildViews() { if (segKey === S.scene) return; segKey = S.scene; const g = $('#camSeg'); g.innerHTML = viewList().map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); g.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v))); }
const jet = () => S.scene === 'isl' ? JET7 : JET;
function camPose(id) {
  const as = Math.max(0.5, camera.aspect), P0 = (t, o, need) => { const f = Math.max(1, (need || 1.45) / as); return { t, p: t.clone().add(o.multiplyScalar(f)) }; }, x0 = S.scene === 'isl' ? OX : 0;
  if (id === 'reserves') return P0(V(x0 + TX + 0.75, 1.5, TZ), V(1.6, 1.6, 8.4), 1.2);
  if (id === 'chase') { const q = V(0, 0, -1).applyQuaternion(jet().quaternion); return P0(jet().position.clone(), V(q.x * 3.4 + 0.5, 1.5, q.z * 3.4)); }
  if (S.scene === 'isl') {
    if (id === 'island') return P0(ISLP.clone().add(V(0.2, 0.25, -0.1)), V(-1.1, 1.9, 3.1));
    if (id === 'pnr') return P0(PNRG.position.clone().add(V(0.6, 0.7, 0)), V(1.6, 4.2, 7.8));
    return P0(V(OX - 10.5, 0.9, 1.9), V(1.0, 10.5, 20.5), 1.6);
  }
  if (id === 'route') return P0(V(-7.4, 0, 1.4), V(-0.4, 11, 13));
  if (id === 'porto') return P0(V(mx(-8.3), 0.5, mz(40.9)), V(-2.2, 3.3, 5.2));
  if (id === 'alt') { const a = AD[P.p.alt === 'none' ? 'LPPR' : P.p.alt]; return P0(V(mx(a[1]), 0.35, mz(a[0])), V(-1.4, 1.9, 3.1)); }
  if (id === 'era') return P0(V(mx(-4.4), 0.2, mz(42.6)), V(0.5, 7.6, 6.6));
  if (id === 'dp') return P0(V(mx(-4.6), 0.6, mz(43.0)), V(0.8, 4.4, 7.4));
  if (id === 'crit') { const c = posAt('main', P.crit.d), e = AD[P.crit.era]; return P0(V(mx((c[1] + e[1]) / 2), 0.6, mz((c[0] + e[0]) / 2)), V(1.2, 2.7, 4.4)); }
  return P0(V(-10.5, 0.9, 1.9), V(1.0, 10.5, 20.5), 1.6);
}
let tw = null; const FOL = V(0, 0, 0);
function go(id, instant) {
  S.view = id; const c = camPose(id); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); FOL.copy(jet().position); controls.minDistance = 0.8; controls.maxDistance = 48;
  { const b = $('#camSeg [aria-pressed="true"]'), w = $('#camSeg'); if (b && w.scrollWidth > w.clientWidth) w.scrollLeft = b.offsetLeft - (w.clientWidth - b.offsetWidth) / 2; }
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches || Math.abs(camera.position.x - c.p.x) > 150) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; } else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
  changed();
}
function follow() { if (S.view !== 'chase') return; const p = jet().position, d = p.clone().sub(FOL); if (d.lengthSq() > 4) { go('chase', true); return; } if (tw) { [tw.p0, tw.t0, tw.p1, tw.t1].forEach(v => v.add(d)); } else { camera.position.add(d); controls.target.add(d); } FOL.copy(p); }

/* ---------- Zeit ---------- */
const tSl = $('#tSl');
function syncTime() { tSl.min = 0; tSl.max = curF().end; tSl.step = 0.05; tSl.value = S.t; }
function setTime(v) { S.t = clamp(v, 0, curF().end); changed(); }
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.t >= curF().end - 0.05) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
$('#spdBtn').addEventListener('click', () => { S.k = S.k >= 4 ? 1 : S.k * 2; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
const timeOf = a => { if (!a) return 0; const s = curF().seg.find(x => x.id === a[0]); return s ? Math.min(s.t0 + a[1], s.t1 - 0.05) : 0; };

/* ---------- Entscheide ---------- */
// divert: jetzt (oder am Beginn der Warteschleife) weg; commit: Ausweichflugplatz aufgeben; land: jetzt anfliegen
const canDivert = () => S.mode === 'fly' && /taxi|climb|cruise|descent|hold/.test(at(F, S.t).s.id) && S.act.end === 'dest';
function decide(v) {
  const q = at(F, S.t), h = segOf(F, 'hold'), inH = q.s.id === 'hold';
  if (v === 'commit') { S.com = true; if (S.act.end === 'divert' && !/toalt|last/.test(q.s.id)) { S.act.end = 'dest'; if (S.oldHold) S.act.hold = S.oldHold; } }
  else if (v === 'open') { S.com = false; if (S.act.end === 'divert' && !/toalt|last/.test(q.s.id)) { S.act.end = 'dest'; if (S.oldHold) S.act.hold = S.oldHold; } }
  else { if (v === 'divert' && !canDivert() && S.act.end !== 'divert') { const s = segOf(F, 'descent'); S.t = h ? h.t0 : s.t1 - 0.5; } S.oldHold = S.act.hold; S.act.hold = segOf(F, 'hold') && S.t > segOf(F, 'hold').t0 ? Math.min(S.act.hold, S.t - segOf(F, 'hold').t0) : v === 'divert' ? 0 : S.act.hold; if (v === 'divert') { S.act.end = 'divert'; S.com = false; } else S.act.end = 'dest'; }
  void inH; rebuild(); S.play = true; syncUi();
}
/* ---------- Reiter «Plan» ---------- */
const WHYC = { five: 'Basic scheme: the higher of 5 % and five minutes of holding.', three: 'Needs a fuel monitoring programme and a fuel en-route alternate inside the circle.', twenty: '20 minutes at the average trip consumption. Needs a fuel monitoring programme.', rcf: '5 % only from the decision point to Porto. Bilbao is the second destination.' };
function setPlan(o) { Object.assign(S.plan, o); if ('con' in o) { S.show = o.con === 'three' ? 'era' : o.con === 'rcf' ? 'dp' : ''; } if ('alt' in o && S.show) S.show = ''; rebuild(); syncUi(); }
function setFocus(k) { S.focus = k; paint(); syncUi(); }
function fillPlan() {
  const seen = S.mode === 'plan' ? P : plan(S.plan); $('#layTab').innerHTML = ['taxi', 'trip', 'disc', 'extra', 'cont', 'alt', 'add', 'frf'].map(k => `<button type="button" data-k="${k}" aria-pressed="${S.focus === k}" class="${seen.L[k] < 1 ? 'zero' : ''}"><i style="--c:${LAY[k][1]}"></i><span>${k === 'alt' && seen.p.alt === 'none' ? '15 min instead of alternate' : TEXT[k][0]}</span><b>${kg10(seen.L[k])}</b></button>`).join('') + `<div class="sum"><span>Block fuel</span><b>${kg10(seen.block)} kg</b></div>`;
  $$('#layTab button').forEach(b => b.addEventListener('click', () => { const k = b.dataset.k; if (S.mode !== 'plan') setMode('plan'); setFocus(S.focus === k ? '' : k); }));
  $('#layWhy').innerHTML = S.focus && TEXT[S.focus] ? `<b>${TEXT[S.focus][0]}.</b> ${TEXT[S.focus][1]}` : 'Tap a layer: tank and map show what it is for.';
  $('#altWhy').textContent = S.plan.alt === 'none' ? 'Not allowed at Porto: two separate runways are required, Porto has one. Shown for comparison.' : `${AD[S.plan.alt][2]}: ${fmt(ALTN[S.plan.alt].d)} NM from Porto.`; $('#altWhy').classList.toggle('warn', S.plan.alt === 'none');
  $('#conWhy').textContent = WHYC[S.plan.con] + (seen.cont.byFloor ? ` 3 % would be ${kg10(seen.cont.raw)} kg, so the minimum of five minutes counts.` : '');
}
/* ---------- Reiter «Flight» ---------- */
function setAct(o) { Object.assign(S.act, o); if (S.mode !== 'fly') { setMode('fly'); return; } const id = at(F, S.t).s.id, u = at(F, S.t).u; if (/toalt|last|app/.test(id)) { S.act.end = S.fog ? 'altn' : 'dest'; } rebuild(); const s = segOf(F, id); if (s && ('wind' in o || 'low' in o)) S.t = s.t0 + u * (s.t1 - s.t0); syncTime(); syncUi(); }
function fillFlight() {
  if (S.mode !== 'fly') return; const q = at(F, S.t), dv = S.act.end === 'divert', late = !canDivert() && !dv; $('#decSeg [data-v=open]').setAttribute('aria-pressed', !S.com && !dv); $('#decSeg [data-v=commit]').setAttribute('aria-pressed', S.com && !dv); $('#decSeg [data-v=divert]').setAttribute('aria-pressed', dv); $$('#decSeg button').forEach(b => { b.disabled = late || (dv && /toalt|last/.test(q.s.id)); });
  $('#decSeg [data-v=divert]').textContent = P.p.alt === 'none' ? 'Divert' : 'Divert to ' + altName();
}
let judgeKey = '';
function liveFlight() {
  if (S.mode !== 'fly' || S.tab !== 'flight') return; const q = at(F, S.t), st = status(q), done = S.t >= F.end - 0.01, land = done ? judge(F.land, 0, P.L.frf, true) : null, key = [q.s.id, Math.round(st.e / 20), st.k, S.com, S.act.end, done].join(); if (key === judgeKey) return; judgeKey = key; fillFlight();
  $('#fJudge').innerHTML = done ? `<i style="--c:${F.land >= P.L.frf - 1 ? '#16a34a' : '#e11d2e'}"></i><span><b>Landed in ${F.a.end === 'dest' ? 'Porto' : AD[F.alt][2]} with ${kg10(F.land)} kg.</b> ${F.land >= P.L.frf - 1 ? 'The final reserve is untouched.' : 'Part of the final reserve is gone. ' + (land.k === 'mayday' ? 'MAYDAY FUEL was due long before.' : '')}</span>`
    : `<i style="--c:${st.c}"></i><span><b>${st.t}.</b> ${{ ok: 'Continue and keep checking.', below: 'Ask ATC for the delay. Then divert, or commit to Porto if the landing is certain.', min: 'Any change could cost final reserve. Say: “MINIMUM FUEL”.', mayday: 'Land at the nearest safe aerodrome. Say: “MAYDAY MAYDAY MAYDAY FUEL”.' }[st.k]}</span>`;
}
/* ---------- Reiter «Practice» ---------- */
function openCase(i) { S.case = i; S.pick = -1; const c = CASES[i]; S.mode = 'quiz'; S.plan = Object.assign({}, PLAN0, c.p); S.act = Object.assign({}, ACT0, c.a); S.com = false; S.fog = i === 1; S.focus = ''; S.show = ''; rebuild(); S.t = segOf(F, 'hold').t0 + c.h; S.play = false; buildViews(); go('both'); syncTime(); syncUi(); }
function pickCase(j) {
  S.pick = j; const i = S.case, c = CASES[i]; S.com = i >= 2; if (i === 0) S.act.hold = c.h + 5; if (i === 1) { S.act.hold = c.h; S.act.end = 'divert'; } if (i === 2) S.act.hold = c.h + 1; if (i === 3) { S.act.hold = c.h; S.act.end = 'divert'; S.com = false; } rebuild(); S.play = true; syncUi(); showIn('#caseWhy');
}
const showIn = q => { const e = $(q); if (!e || !e.offsetParent) return; const st = $('#stage').getBoundingClientRect(); e.style.scrollMarginTop = (st.width > innerWidth * 0.8 ? st.bottom : 0) + 10 + 'px'; e.style.scrollMarginBottom = '120px'; e.scrollIntoView({ block: 'nearest' }); };
let score = [0, 0];
function fillQuiz() {
  $('#caseList').innerHTML = CASES.map((c, i) => `<button type="button" data-i="${i}" aria-pressed="${S.case === i}">${c.n}</button>`).join(''); $$('#caseList button').forEach(b => b.addEventListener('click', () => openCase(+b.dataset.i)));
  const c = CASES[S.case]; $('#caseBox').hidden = !c;
  if (c) { const o = fly(P, CASES[S.case].a), q = at(o, segOf(o, 'hold').t0 + c.h); $('#caseBox').innerHTML = `<p class="q">${c.q}</p><dl class="facts"><div><dt>Expected at Porto, landing now</dt><dd>${kg10(q.efob)} kg</dd></div><div><dt>Fuel to ${altName()}</dt><dd>${kg10(P.L.alt - 250)} kg</dd></div><div><dt>Final reserve</dt><dd>${kg10(P.L.frf)} kg</dd></div><div><dt>Holding</dt><dd>${NEO.hold} kg per minute</dd></div></dl>` + c.o.map((t, j) => `<button type="button" data-j="${j}" ${S.pick >= 0 ? 'disabled' : ''} class="${S.pick >= 0 ? j === c.c ? 'ok' : j === S.pick ? 'bad' : '' : ''}">${t}</button>`).join('') + (S.pick >= 0 ? `<p class="why" id="caseWhy"><b>${S.pick === c.c ? 'Right.' : 'Not quite.'}</b> ${c.why} The picture shows how it goes on.</p>` + (S.case + 1 < CASES.length ? `<div class="row"><button type="button" class="btn prim" id="caseNext">Next situation</button></div>` : '') : '');
    $$('#caseBox [data-j]').forEach(b => b.addEventListener('click', () => pickCase(+b.dataset.j))); const n = $('#caseNext'); if (n) n.addEventListener('click', () => openCase(S.case + 1)); }
  if (S.task < 0) S.task = 0; const t = task(S.task, S.seed);
  $('#taskBox').innerHTML = `<p class="q"><small>${t.k}</small>${t.q}</p>` + t.a.map((x, j) => `<button type="button" data-j="${j}" ${S.tp >= 0 ? 'disabled' : ''} class="${S.tp >= 0 ? j === t.c ? 'ok' : j === S.tp ? 'bad' : '' : ''}">${x}</button>`).join('') + (S.tp >= 0 ? `<p class="why" id="taskWhy"><b>${S.tp === t.c ? 'Right.' : 'Not quite.'}</b> ${t.why}</p>` : '') + `<div class="row"><button type="button" class="btn${S.tp >= 0 ? ' prim' : ''}" id="taskNext">${S.tp >= 0 ? 'Next task' : 'Another task'}</button><span class="score">${score[1] ? score[0] + ' of ' + score[1] + ' right' : ''}</span></div>`;
  $$('#taskBox [data-j]').forEach(b => b.addEventListener('click', () => { S.tp = +b.dataset.j; score[1]++; if (S.tp === t.c) score[0]++; syncUi(); showIn('#taskWhy'); })); $('#taskNext').addEventListener('click', () => { S.tp = -1; S.task = (S.task + 1) % TASKS.length; if (!S.task) S.seed++; syncUi(); });
}
/* ---------- Betriebsart ---------- */
function setMode(m) {
  if (m === 'quiz') { if (S.mode !== 'quiz' || S.case < 0) openCase(0); return; }
  const was = S.scene; S.mode = m; S.case = -1; S.focus = ''; S.show = m === 'plan' ? (S.plan.con === 'three' ? 'era' : S.plan.con === 'rcf' ? 'dp' : '') : ''; S.com = false; if (S.act.end === 'divert' || S.act.end === 'dest2') S.act.end = 'dest'; if (m === 'fly') S.act.end = S.fog ? 'altn' : 'dest'; if (m === 'isl') S.home = false;
  S.t = 0; rebuild(); S.play = true; buildViews(); if (was !== S.scene || !viewList().some(v => v[0] === S.view)) go('both', was !== S.scene); syncUi();
}
const seg = (id, f) => $$(id + ' button').forEach(b => b.addEventListener('click', () => f(b.dataset.v)));
const inMode = (m, f) => { if (S.mode !== m) setMode(m); f(); };
seg('#altSeg', v => inMode('plan', () => setPlan({ alt: v }))); seg('#conSeg', v => inMode('plan', () => { setPlan({ con: v }); go(v === 'three' ? 'era' : v === 'rcf' ? 'dp' : 'both'); }));
[['#windSl', 'wind'], ['#exSl', 'extra'], ['#diSl', 'disc']].forEach(([id, k]) => $(id).addEventListener('input', e => inMode('plan', () => setPlan({ [k]: +e.target.value }))));
$('#fwSl').addEventListener('input', e => setAct({ wind: +e.target.value })); $('#fhSl').addEventListener('input', e => { S.act.hold = +e.target.value; setAct({ hold: +e.target.value }); });
$('#lowBtn').addEventListener('change', e => setAct({ low: e.target.checked })); $('#fogBtn').addEventListener('change', e => { S.fog = e.target.checked; if (S.act.end !== 'divert') S.act.end = S.fog ? 'altn' : 'dest'; setAct({}); });
seg('#decSeg', decide);
$('#iwSl').addEventListener('input', e => { S.iw = +e.target.value; inMode('isl', () => { rebuild(); syncUi(); }); }); $('#ixSl').addEventListener('input', e => { S.xf = +e.target.value; inMode('isl', () => { rebuild(); syncUi(); }); });
seg('#homeSeg', v => inMode('isl', () => setHome(v === '1')));
function setHome(v) { S.home = v; if (v && S.t > I.seg[2].t0 && atI(I, S.t).d > I.I.pnr) S.t = I.I.pnrMin + B787.taxiMin - 20; rebuild(); S.play = true; syncUi(); }

/* ---------- Bedienung abgleichen ---------- */
let LES = null, panelsDirty = true;
const press = (s, f) => $$(s).forEach(b => b.setAttribute('aria-pressed', f(b)));
function syncUi() {
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#spdBtn').textContent = S.k + '×';
  press('#altSeg button', b => b.dataset.v === S.plan.alt); press('#conSeg button', b => b.dataset.v === S.plan.con); press('#homeSeg button', b => (b.dataset.v === '1') === S.home);
  const sl = (id, v, out, t) => { $(id).value = v; $(out).textContent = t; }, w = v => v > 0 ? v + ' kt headwind' : v < 0 ? -v + ' kt tailwind' : 'none';
  sl('#windSl', S.plan.wind, '#windOut', w(S.plan.wind)); sl('#exSl', S.plan.extra, '#exOut', S.plan.extra + ' min'); sl('#diSl', S.plan.disc, '#diOut', fmt(S.plan.disc) + ' kg');
  sl('#fwSl', S.act.wind, '#fwOut', S.act.wind > 0 ? S.act.wind + ' kt more headwind' : S.act.wind < 0 ? -S.act.wind + ' kt less' : 'as planned'); sl('#fhSl', Math.round(S.act.hold), '#fhOut', Math.round(S.act.hold) + ' min'); $('#lowBtn').checked = S.act.low; $('#fogBtn').checked = S.fog;
  sl('#iwSl', S.iw, '#iwOut', w(S.iw)); sl('#ixSl', S.xf, '#ixOut', fmt(S.xf) + ' kg');
  if (S.scene === 'isl') { const Q = I.I; $('#islFacts').innerHTML = [['Distance', fmt(DI) + ' NM'], ['Block fuel', fmt(Q.block) + ' kg'], ['Two hours over the island', fmt(ISO) + ' kg'], ['Distance to the PNR', fmt(Q.pnr) + ' NM'], ['Time to the PNR', hmin(Q.pnrMin)], ['Fuel at the island', fmt(Q.land) + ' kg']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join(''); }
  press('#camSeg [data-v]', b => b.dataset.v === S.view); judgeKey = ''; fillPlan(); fillFlight(); liveFlight(); if (S.tab === 'quiz') fillQuiz(); if (LES) LES.refresh(); changed();
}
let chartAt = 0;
function drawPanels(now) { if (!panelsDirty && !(S.play && now - chartAt > 250)) return; panelsDirty = false; chartAt = now; $$('canvas[data-ch]').forEach(c => { if (!c.offsetParent || (c.dataset.ch === 'pnr' && !I) || (c.dataset.ch === 'fuel' && S.scene === 'isl')) return; CHART[c.dataset.ch](c); }); }
function changed() { dirty = true; panelsDirty = true; }
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const a = camera.aspect; camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - camera.aspect) > 0.1 && S.view) go(S.view, true); changed(); }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); syncUi(); });
// Schicht im Tank antippen
{ const ray = new T.Raycaster(), m = new T.Vector2(); let d0 = null; cv.addEventListener('pointerdown', e => { d0 = [e.clientX, e.clientY]; tw = null; });
  cv.addEventListener('pointerup', e => { if (!d0 || S.tab !== 'plan' || S.mode !== 'plan' || Math.hypot(e.clientX - d0[0], e.clientY - d0[1]) > 6) return; const r = cv.getBoundingClientRect(); m.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(m, camera); const h = ray.intersectObject(fuelBody)[0]; if (h) { const y = h.point.y - TY, l = LAYS.find(q => y >= q.y0 && y <= q.y1); if (l) setFocus(S.focus === l.k ? '' : l.k); } }); }

/* ---------- Bildschleife ---------- */
function poseNow() {
  if (S.scene === 'isl') { aim(JET7, t => posI(I, t), S.t, I.end); setLevel(atI(I, S.t).fob); MARK.visible = false; return; }
  const q = at(F, S.t); aim(JET, t => posF(F, t), S.t, F.end); setLevel(q.fob);
  MARK.visible = S.mode !== 'plan' && S.t < F.end - 0.01; if (MARK.visible) { const st = status(q); MARK.position.y = Math.max(0.02, st.e / TK.cap * TK.h); const c = S.case >= 0 && S.pick < 0 ? '#ffffff' : st.k === 'ok' ? '#ffffff' : st.c; markM.color.copy(lin(c)); setLabel(markL, `At ${st.where}<small>${kg10(st.e)} kg</small>`, c === '#ffffff' ? '#5a6b80' : c); }
}
let last = performance.now(), lastUi = 0, first = true;
function frame(now, dt) {
  if (S.play) { const f = curF(); let t = S.t + dt * rate() * S.k; if (t >= f.end) { t = f.end; S.play = false; S.t = t; syncUi(); } S.t = t; }
  tU.uT.value = now / 1000 % 1000; poseNow(); follow(); labelGap();
  if (E && E.fans) E.fans.forEach(f => f.set(now / 90));
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
  const cd = camera.position.distanceTo(controls.target); camera.near = clamp(cd * 0.02, 0.02, 0.5); camera.far = 200; camera.updateProjectionMatrix();
  if (now - lastUi > 120 || dt > 0.09) { lastUi = now; if (document.activeElement !== tSl || S.play) tSl.value = S.t; setOut('#tOut', clock(S.t)); updHud(); liveFlight(); }
  drawPanels(now); renderer.render(scene, camera); updLabels(); if (first) { first = false; $('#load').classList.add('done'); }
}
function tick(now) { if (window.FUEL_STOP) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Lektionen ---------- */
const lessonItems = LESSONS.filter(l => !l.g);
function setupLesson(k) {
  if (k < 0) return; const s = lessonItems[k].set, was = S.scene;
  S.mode = s.mode; S.case = -1; S.plan = Object.assign({}, PLAN0, s.plan || {}); S.act = Object.assign({}, ACT0, s.act || {}); S.focus = s.focus || ''; S.show = s.show || ''; S.com = !!s.com; S.fog = !!s.fog; S.iw = B787.wind; S.xf = 0; S.home = false; S.oldHold = 0; S.k = 1;
  S.t = 0; rebuild(); S.t = S.lesT = timeOf(s.at); S.les = k; S.play = true; poseNow(); buildViews(); go(s.view, was !== S.scene); syncTime(); syncUi();
}
const relesson = () => { const l = lessonItems[S.les]; if (l) { S.act = Object.assign({}, ACT0, l.set.act || {}); S.com = !!l.set.com; S.home = false; rebuild(); } };
// Beim Wechsel eines Wertes dort weiterfliegen, wo man es sieht
function again() { const s = lessonItems[S.les] && lessonItems[S.les].set; if (S.t >= curF().end - 0.5) S.t = s && s.at ? timeOf(s.at) : 0; S.play = true; }
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { const keep = [S.plan, S.act, S.fog]; Rahmen.show(v, true); void keep; return; }
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 're') { relesson(); setTime(S.lesT); S.play = true; syncTime(); syncUi(); return; }
  if (k === 'focus') { setFocus(v); return; }
  if (k === 'alt') { setPlan({ alt: v }); again(); return; }
  if (k === 'con') { S.plan.con = v; rebuild(); syncUi(); return; }
  if (k === 'wind') { setPlan({ wind: +v }); again(); return; }
  if (k === 'disc' || k === 'extra') { const o = {}; g.split(',').forEach(x => { const [a, b] = x.split(':'); o[a] = +b; }); S.focus = o.extra ? 'extra' : o.disc ? 'disc' : ''; setPlan(o); again(); return; }
  if (k === 'rcf') { S.act.end = v === 'off' ? 'dest2' : 'dest'; rebuild(); S.t = timeOf(['cruise', 35]); S.play = true; syncTime(); syncUi(); return; }
  if (k === 'fw') { S.act.wind = +v; S.act.end = 'dest'; rebuild(); S.t = timeOf(['climb', 10]); S.play = true; syncTime(); syncUi(); return; }
  if (k === 'flow') { const [a, b] = v.split(','); S.act.wind = +a; S.act.low = b === '1'; rebuild(); S.t = timeOf(['cruise', 5]); S.play = true; syncTime(); syncUi(); return; }
  if (k === 'do') { decide(v); return; }
  if (k === 'home') { setHome(v === '1'); if (S.t >= I.end - 1 || atI(I, S.t).back) S.t = I.I.pnrMin + B787.taxiMin - 20; S.play = true; syncTime(); syncUi(); return; }
  if (k === 'iw') { S.iw = +v; rebuild(); syncUi(); return; }
  if (k === 'xf') { S.xf = +v; rebuild(); syncUi(); }
}
function isActive(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'disc' || k === 'extra') return g.split(',').every(x => { const [a, b] = x.split(':'); return S.plan[a] === +b; });
  return k === 'view' ? S.view === v : k === 'focus' ? S.focus === v : k === 'alt' ? S.plan.alt === v : k === 'con' ? S.plan.con === v : k === 'wind' ? S.plan.wind === +v : k === 'rcf' ? (S.act.end === 'dest2') === (v === 'off') : k === 'fw' ? S.act.wind === +v : k === 'flow' ? S.act.wind + ',' + (S.act.low ? 1 : 0) === v : k === 'do' ? (v === 'divert' ? S.act.end === 'divert' : v === 'commit' && S.com) : k === 'home' ? S.home === (v === '1') : k === 'iw' ? S.iw === +v : k === 'xf' ? S.xf === +v : false;
}
$('#specs').innerHTML = [['Contingency, basic', '5 %, at least 5 min'], ['With fuel ERA', '3 %, at least 5 min'], ['ERA circle, radius', '20 % of the distance'], ['ERA circle, centre', '25 % or 20 % + 50 NM'], ['Final reserve, turbine', '30 min at 1,500 ft'], ['Final reserve, piston', '45 min at 1,500 ft'], ['No alternate', '15 min at 1,500 ft'], ['No alternate, flight time', 'up to 6 h'], ['Isolated, turbine', '2 h cruise, FRF incl.'], ['Isolated, piston', '45 min + 15 % or 2 h'], ['Fuel check', 'at least every 60 min'], ['Additional fuel, hold', '15 min at 1,500 ft']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');

/* ---------- Los ---------- */
applyTheme(); rebuild(); buildViews(); poseNow(); resize(); go('both', true);
LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'treibstoffplanung', open: setupLesson, act, isActive, after: () => changed() });
Rahmen.init({ onTab: n => { S.tab = n; if (n !== 'lessons') S.les = -1; if (MODE_OF[n] && S.mode !== MODE_OF[n]) setMode(MODE_OF[n]); syncUi(); }, onLayout: resize });
syncTime(); syncUi();
setTimeout(() => $('#hint').classList.add('gone'), 7000);
requestAnimationFrame(t => { last = t; tick(t); });
// Für automatische Prüfungen: FUEL_STOP = true hält die Schleife an, FUELPLAN.frame(now, dt) zeichnet ein Bild
window.FUELPLAN = { S, frame, go, act, setTime, setMode, setPlan, setAct, setFocus, decide, openCase, pickCase, rebuild, camera, controls, renderer, scene, LB, open: k => LES.open(k, 0), n: lessonItems.length, get F() { return F; }, get I() { return I; }, get P() { return P; } };
