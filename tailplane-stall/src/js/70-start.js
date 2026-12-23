// Start: Kameras, Schubhebel, Beschriftungen, Ansage, Menü, Schlussblatt, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0;
function setOut(id, v) { const e = $(id); if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }

/* ---------- Kameras ---------- */
const V6 = [['behind', 'Behind', 'Behind'], ['side', 'Side', 'Side'], ['air', 'Downwash', 'Air'], ['tail', 'Tail cut', 'Cut'], ['tuft', 'From below', 'Below'], ['path', 'Path', 'Path']];
const VIEWS = { fly: V6, lab: V6.filter(v => v[0] !== 'path'), cmp: [['path', 'Flight paths', 'Paths'], ['behind', 'From behind', 'Behind'], ['side', 'From the side', 'Side']] };
const phone = isPhone, viewKey = () => S.mode;
function buildViews() {
  const sg = $('#camSeg'), k = viewKey(); if (sg._k === k) return; sg._k = k;
  sg.innerHTML = VIEWS[k].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  sg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
function viewsFor(v) { buildViews(); const L = VIEWS[viewKey()].map(x => x[0]); v = v || S.view; if (!L.includes(v)) v = L[0]; go(v); }
// Lage der Kamera zum Flugzeug (Flugrichtung +x). Am Leitwerk sitzt sie im Rahmen des Flugzeugs.
const inPlane = id => id === 'tail' || id === 'air' || id === 'tuft';
function camPose(id) {
  const f = Math.max(phone() ? 1.08 : 1, 1.25 / Math.max(0.5, camera.aspect)), far = (t, c, k) => ({ t, p: t.clone().add(c.clone().sub(t).multiplyScalar(k ? 1 + (f - 1) * k : f)) });
  if (id === 'tail') return far(PW(12.95, 2.75, 5.4), PW(12.5, 3.6, 16.2), 0.9);
  if (id === 'air') return far(PW(10.2, 2.7, 0), PW(9.4, 6.6, 18.5));
  if (id === 'tuft') return far(PW(13, 2.7, 0.4), PW(9.6, 0.1, 4.6), 0.9);
  if (id === 'path') { const d = PATH.dist; return { t: V(0, 0, 0), p: V(-d * 0.16, d * 0.13, d * 0.98) }; }
  if (S.mode === 'cmp') return id === 'side' ? far(V(0, -1, 0), V(-9, 9, 88)) : far(V(0, -1, 0), V(-84, 19, 0));
  if (id === 'side') return S.show === 'forces' ? far(V(-1.6, -0.7, 0), V(-4, 2.6, 31)) : far(V(-1.4, 0.2, 0), V(-6, 4, 35)); return far(V(-1, 0.4, 0), V(-31, 8, 7));
}
// SHIFTD: Handy ohne die Trimmtasten, da ist unten mehr Platz.
// Bild verschieben, damit das Flugzeug zwischen Säule (unten links) und Instrumenten (oben rechts) frei steht: Anteile, x nach links, y nach oben
const SHIFT = { behind: [0.05, 0.02], side: [0.06, 0.0], tail: [0.15, 0.0], air: [0.1, 0.0], tuft: [0.08, 0.0], path: [0.12, -0.02] }, SHIFTP = { behind: [0.13, 0.02], side: [0.03, 0.0], tail: [0.05, -0.04], air: [0.04, -0.04], tuft: [0.04, 0.0], path: [0.02, -0.14] }, SHIFTD = { side: [0.02, -0.08], tail: [0.02, -0.1], air: [0.02, -0.08] }, SHIFTC = { path: [0.0, -0.12], behind: [-0.05, -0.1], side: [-0.02, -0.12] };
let shX = 0, shY = 0, tw = null, camFix = null;
function shiftView(dt) { const q = S.mode !== 'cmp' && phone() && !userFly() && SHIFTD[S.view] || (S.mode === 'cmp' ? SHIFTC : phone() ? SHIFTP : SHIFT)[S.view] || [0, 0], e = dt ? 1 - Math.exp(-dt / 0.25) : 1; shX += (q[0] - shX) * e; shY += (q[1] - shY) * e; const w = stage.clientWidth, h = stage.clientHeight; if (w && h) camera.setViewOffset(w, h, shX * w, shY * h, w, h); }
function go(id, instant) {
  const was = S._v, wk = S._k, k = viewKey(); S.view = id; S._v = id; S._k = k; const path = id === 'path', cut = instant || path || was === undefined || wk !== k || (was !== id && (path || was === 'path' || inPlane(id) !== inPlane(was))) || calmMotion.matches;
  if (path) PATH.bounds(0); const c = camPose(id); camFix = inPlane(id);
  controls.minDistance = path ? 200 : inPlane(id) ? 2 : 12; controls.maxDistance = path ? 16000 : inPlane(id) ? 60 : 300; camera.fov = 40; camera.near = path ? 8 : inPlane(id) ? 0.3 : 0.8; camera.updateProjectionMatrix(); setPx();
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); if (SIMS.length) syncUi(); uiDirty = true; PATH.show(path); PATH.dirty();
  if (cut) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; shiftView(0); return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 900 };
}

/* ---------- Flugzeuge aufstellen ---------- */
const SLOT = [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)];
function placeAll(now, dt) {
  const s = cur(), v = S.view, path = v === 'path', one = S.mode !== 'cmp' && !path; TWINS.forEach(g => { if (g) g.visible = false; }); ACP.visible = !path; SEC.show(one && v === 'tail'); AIR.show(one && v === 'air'); TUFT.show(one && v === 'tuft');
  if (path) { const k = PATH.bounds(dt); if (!tw) camera.position.multiplyScalar(k); WPOS.copy(PATH.c); PATH.draw(now); trail.visible = false; drawForces(s, false); placeWorld(false); return; }
  if (one) {
    WPOS.set(s.pos[0], s.pos[1], s.pos[2]); placePlane(s, 0, 0, 0, now); ACP.updateMatrixWorld(true); drawTrail(s, v === 'side' && S.mode === 'fly'); drawForces(s, S.show === 'forces' && (v === 'side' || v === 'behind'));
    if (v === 'tail') SEC.draw(s, now); if (v === 'air') AIR.draw(s, now); if (v === 'tuft') TUFT.draw(s, now); placeWorld(false); return;
  }
  // Vergleich: nebeneinander, Höhenunterschiede gestaucht
  trail.visible = false; drawForces(s, false); const mid = SIMS.reduce((a, q) => a + q.pos[1], 0) / SIMS.length; WPOS.set(s.pos[0], mid, 0);
  SIMS.forEach((q, i) => { const k = i - (SIMS.length - 1) / 2, side = v === 'side', y = 12 * Math.tanh((q.pos[1] - mid) / 90); SLOT[i].set(side ? -k * 24 : 0, y, side ? k * 4 : k * 23); if (i === 0) { placePlane(q, SLOT[i].x, y, SLOT[i].z, now); ACP.updateMatrixWorld(true); } else placeTwin(i, q, SLOT[i].x, y, SLOT[i].z, now); });
  placeWorld(false);
}
// Übersicht: Ort des Flugplatzes ist hier ohne Bedeutung, die Bahn endet immer in der Luft
/* ---------- Beschriftungen ---------- */
const keep = o => { o.d.setAttribute('data-ar-keep', ''); return o; }, onV = v => () => S.view === v && S.mode !== 'cmp';
const LA = keep(label('Airflow', '', '#5bb8ff', () => TIP.air, onV('tail'), 1)), LM = keep(label('Limit', '', '#ff3b47', () => TIP.lim, onV('tail'), 1)), LT1 = label('Tail load', '', '#ff4fa3', () => TIP.tail, () => onV('tail')() || aTail.visible, 2);
const LB1 = label('Separated air', '', '#ff5a4d', () => TIP.bub, () => onV('tail')() && cur().bub > 0.3, 4), LSU = label('Suction on the elevator', '', '#ffb020', () => TIP.suck, () => onV('tail')() && cur().x > 0.25, 3), LE1 = label('Elevator', '', '#3ddc97', () => TIP.elev, onV('tail'), 5), LI = label('Ice', '', '#bfe4ff', () => S.view === 'tail' ? TIP.ice : ACP.localToWorld(PW(TL.X, TL.h + 0.05, 1.9)), () => (onV('tail')() || onV('tuft')()) && cur().ice !== 'clean', 6);
const LDW = label('Air from above', '', '#ffd43b', () => TIP.dw, onV('air'), 1); label('Downwash', '', '#8fd0ff', () => ACP.localToWorld(PW(9.2, 3.35, 2.4)), onV('air'), 2); const LTU = label('Wool tufts', '', '#12a05c', () => TIP.tuft, onV('tuft'), 1);
const LL = label('Lift', '', '#1d6fe0', () => TIP.lift, () => aLift.visible, 2), LW1 = label('Weight', '', '#334155', () => TIP.wgt, () => aWgt.visible, 4);
const LS_ = keep(label('Start', '', '#ffffff', () => PATH.start.clone().add(V(0, PATH.dist * 0.035, 0)), () => S.view === 'path', 2)), LW = keep(label('Lowest', '', '#ffd43b', () => PATH.low.clone().add(V(0, -PATH.dist * 0.005, 0)), () => S.view === 'path' && S.mode === 'fly' && lostFt(LOGS[0]) > 40, 1));
// Vergleich: das tiefste Flugzeug trägt sein Schild unten, dicht beieinander fliegende stapeln nach oben
const cmpLift = i => {
  const E = PATH.end, L = [0, 1, 2].filter(j => SIMS[j]), low = L.reduce((a, b) => E[b].y < E[a].y ? b : a, L[0]), near = j => j !== i && E[j].distanceTo(E[i]) < PATH.dist * 0.14;
  return i === low ? (L.some(near) ? -0.075 : 0) : 0.05 * L.filter(j => j > i && j !== low && near(j)).length;
};
const LC = [0, 1, 2].map(i => keep(label('', '', TCOL[i], () => S.view === 'path' ? PATH.end[i].clone().add(V(0, PATH.dist * cmpLift(i), 0)) : SLOT[i].clone().add(V(0, 4.6, 0)), () => S.mode === 'cmp' && !!SIMS[i], 1)));
const kN = v => (Math.abs(v) / 1000).toFixed(1) + ' kN';
function updTexts(s) {
  const bl = blindTail(); setLabel(LA, 'Airflow' + (bl ? '' : ' ' + dg(s.at))); setLabel(LM, 'Limit' + (bl ? '' : ' ' + dg(s.cr))); setLabel(LT1, 'Tail ' + kN(s.Lt) + (s.Lt < 0 ? ' down' : ' up')); setLabel(LB1, s.x > 0.4 ? 'Separated air' : 'Separated air: bubble'); setLabel(LE1, 'Elevator ' + (Math.abs(s.de) < 0.5 ? 'neutral' : dg(Math.abs(s.de)) + (s.de > 0 ? ' up' : ' down'))); setLabel(LI, s.ice === 'clean' ? 'Ice' : ICE[s.ice].n);
  setLabel(LDW, s.at < -0.5 ? 'Air from above ' + dg(-s.at) : 'Air from ahead'); LDW.d.style.setProperty('--c', marCol(s.mar)); setLabel(LTU, s.x > 0.4 ? 'Wool tufts: separated' : s.bub > 0.4 ? 'Wool tufts: bubble behind the ice' : 'Wool tufts: attached'); LTU.d.style.setProperty('--c', s.bub > 0.4 ? SC.warn : '#12a05c');
  const we = AC.m * G0; setLabel(LL, 'Lift ' + Math.round((s.n * we - s.Lt) / 1000) + ' kN'); setLabel(LW1, 'Weight ' + Math.round(we / 1000) + ' kN');
  const L = LOGS[0]; setLabel(LS_, 'Start', fmt(L.h0 / FT) + ' ft'); setLabel(LW, 'Lowest', fmt(Math.round(L.hMin / FT / 10) * 10) + ' ft'); if (S.mode === 'cmp') SIMS.forEach((q, i) => setLabel(LC[i], cmpName(i)));
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call'), STEPN = ['Normal', 'Recognise', 'Yoke', 'Power', 'Flaps', 'Pull out', 'Level'];
function callOf(s) {
  if (S.mode === 'lab') return s.sw ? ['red', 'Wing', 'Too slow: the wing is near its stall'] : s.x > 0.35 ? ['red', 'Tail stalled', 'The aircraft could not fly like this'] : s.bub > 0.75 ? ['amber', 'Close to the limit', 'Large bubble below, the yoke pulses'] : s.mar < 3.5 ? ['amber', 'Little margin', Math.max(0, s.mar).toFixed(0) + '° left'] : ['green', 'Tail works', s.mar.toFixed(0) + '° to the limit'];
  if (S.mode === 'cmp') return S.phase === 'done' ? ['blue', 'Height lost', LOGS.map(L => !L.st ? 'no stall' : L.rec ? fmt(lostFt(L)) + ' ft' : 'not recovered').join(' · ')] : null;
  if (S.who === 'run') { const t = PIL[0].say; return t ? [/turned into|stop the pitch/.test(t) ? 'red' : s.mar < 3.5 ? 'amber' : 'green', RUNS[S.run].n, t] : null; }
  const L = LOGS[0]; if (PR.on && PR.kind === 'which' && !PR.a2) return L.st ? ['red', 'Practice', 'What has stalled?'] : ['blue', 'Practice', 'Watch speed, flaps and yoke']; if (PR.on && PR.kind === 'which' && !S.play && L.st) return ['blue', 'Practice', isWing() ? 'It was the wing' : 'It was the tail'];
  if (S.phase === 'done') return L.crash ? ['red', 'End', 'Too low or too steep. Not recovered'] : L.rec ? ['green', 'Recovered', fmt(lostFt(L)) + ' ft lost'] : !L.st ? ['green', 'End', 'No stall'] : ['red', 'End', 'Not back in level flight'];
  if (S.who === 'user') { if (S.hidden) return L.st ? ['red', 'Which one?', 'Wing or tail? Act!'] : ['blue', 'Surprise', 'Hands ready']; if (!S.coach) return L.st ? ['red', 'Stall', isWing() ? 'The wing has stalled' : 'The tail has stalled'] : null; const k = COACH.k; return COACH.t ? [k === 6 ? 'green' : L.st ? (k < 5 ? 'red' : 'amber') : 'green', STEPN[k], COACH.t] : null; }
  const t = PIL[0].say, k = PIL[0].o ? PIL[0].o.k || 0 : 0; if (!t) return null; if (!L.st) return [s.mar < 3.5 || s.sw ? 'amber' : 'green', 'Before', t];
  return [/stays stalled|Nobody|steeper|runs forward|Stall!/.test(t) ? 'red' : k === 6 ? 'green' : S.tech === 'wrong' ? 'red' : k === 5 ? 'blue' : 'amber', S.tech === 'wrong' ? 'Wrong' : STEPN[L.st && !k ? 1 : k], t];
}
let callT = 0;
function updCall(now) { const k = callOf(cur()), key = k ? k.join('|') : ''; if (callEl._k === key || now - callT < 380 && now > callT && callEl._k && S.phase === 'fly' && S.mode === 'fly') return; callT = now; callEl._k = key; callEl.className = k ? 'on ' + k[0] : ''; callEl.innerHTML = k ? `<small>${k[1]}</small><b>${k[2]}</b>` : ''; }

/* ---------- Schubhebel ---------- */
const levPad = $('#levPad'); let levDrag = false;
const levFrom = e => { const b = levPad.getBoundingClientRect(); ST.lever = clamp(1 - (e.clientY - b.top - 12) / (b.height - 24), 0, 1); if (ST.lever < 0.04) ST.lever = 0; if (ST.lever > 0.96) ST.lever = 1; uiDirty = true; };
levPad.addEventListener('pointerdown', e => { if (!canFly()) return; takeOver(); levDrag = true; try { levPad.setPointerCapture(e.pointerId); } catch (x) {} levFrom(e); e.preventDefault(); });
levPad.addEventListener('pointermove', e => { if (levDrag) levFrom(e); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) levPad.addEventListener(n, () => { levDrag = false; });
levPad.addEventListener('keydown', e => { const d = { ArrowUp: 0.1, ArrowDown: -0.1, PageUp: 0.3, PageDown: -0.3 }[e.key]; if (!d || !canFly()) return; takeOver(); ST.lever = clamp((ST.lever === null ? cur().lever : ST.lever) + d, 0, 1); e.preventDefault(); e.stopPropagation(); });
function levUi(s) {
  const p = Math.round(s.lever * 100); $('#levKnob').style.bottom = `calc(${(s.lever * 100).toFixed(1)}% - ${(s.lever * 24).toFixed(1)}px)`; $('#levKnob').textContent = s.lever > 0.96 ? 'MAX' : s.lever < 0.03 ? 'IDLE' : p; levPad.setAttribute('aria-valuenow', p);
  const usr = userFly() && S.coach && !S.hidden && S.phase === 'fly', k = usr && LOGS[0].st ? COACH.k : 0, bk = SCN[S.scn] ? SCN[S.scn].back : 0; $$('#ctl [data-f]').forEach(b => { const f = +b.dataset.f; b.classList.toggle('on', Math.abs((s.fT === undefined ? s.f : s.fT) - f) < 1); b.classList.toggle('next', k === 4 && f === bk); }); levPad.classList.toggle('next', k === 3);
  $('#relBtn').hidden = !(userFly() && !ST.free && ST.touched && S.phase === 'fly' && !LOGS[0].st); $('#stick').classList.toggle('next', k === 2 && (ST.free || !ST.touched));
}

/* ---------- Menü ---------- */
const FLYK = Object.keys(SCN).filter(k => !SCN[k].hide);
$('#flyPick').innerHTML = `<button type="button" class="wide" data-k="rnd">Surprise me<small>Wing or tail? You find out by its signs</small></button>` + FLYK.map(k => `<button type="button" data-k="${k}">${SCN[k].n}<small>${SCN[k].s}</small></button>`).join('');
$$('#flyPick [data-k]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.k; S.show = ''; if (S.flyTab === 'demo' && k !== 'rnd') demo(k, 'ok'); else { S.flyTab = 'user'; hand(k); } viewsFor(S.view === 'path' ? 'behind' : ''); }));
$$('#whoSeg [data-w]').forEach(b => b.addEventListener('click', () => { S.flyTab = b.dataset.w; if (S.flyTab === 'user') hand(S.hidden ? 'rnd' : S.scn); else demo(S.scn, 'ok'); viewsFor(''); }));
$('#coachBtn').addEventListener('change', e => { S.coach = e.target.checked; uiDirty = true; });
$('#cmpPick').innerHTML = Object.keys(CMP).map(k => `<button type="button" data-k="${k}">${CMP[k].n}<small>${CMP[k].s}</small></button>`).join('');
$$('#cmpPick [data-k]').forEach(b => b.addEventListener('click', () => { compare(b.dataset.k); viewsFor(); }));
const QS = [['at', 'Margin'], ['h', 'Height'], ['F', 'Yoke'], ['th', 'Pitch'], ['kt', 'Speed']];
$$('.qseg').forEach(g => { g.innerHTML = QS.map(([k, n]) => `<button type="button" data-q="${k}">${n}</button>`).join(''); g.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { S.q = b.dataset.q; lastPanel = 0; syncUi(); })); });
$$('#prSeg [data-k]').forEach(b => b.addEventListener('click', () => { PR.kind = b.dataset.k; if (PR.kind === 'which') { prNew(); viewsFor('side'); } else { PR.on = false; S.show = ''; prDraw(); uiDirty = true; } }));
// Regler
const labUi = o => { if (S.mode !== 'lab') { lab(Object.assign({}, LAB, o)); viewsFor(''); } else { S.play = true; labSet(o); } syncUi(); };
$('#ktR').addEventListener('input', e => labUi({ kt: +e.target.value })); $('#cgR').addEventListener('input', e => labUi({ cg: +e.target.value })); $('#pwR').addEventListener('input', e => labUi({ CT: +e.target.value / 100 }));
$$('#cfSeg [data-f]').forEach(b => b.addEventListener('click', () => labUi({ f: +b.dataset.f }))); $$('#iceSeg [data-i]').forEach(b => b.addEventListener('click', () => labUi({ ice: b.dataset.i })));
function labPanel() {
  const s = cur(); if (S.mode !== 'lab') return; $('#ktR').value = LAB.kt; $('#cgR').value = LAB.cg; $('#pwR').value = Math.round(LAB.CT * 100); setOut('#ktO', LAB.kt + ' kt'); setOut('#cgO', LAB.cg + ' % MAC'); const e = s.to || s; setOut('#pwO', Math.round(e.lever * 100) + ' %');
  const m = e.at - e.cr, rows = [['Tail angle of attack', dg(e.at)], ['Limit with this ice', dg(e.cr)], ['Margin', m > 0 ? m.toFixed(1) + '°' : 'none'], ['Elevator', Math.abs(e.de).toFixed(0) + (e.de >= 0 ? '° up' : '° down')], ['Tail load', kN(s.r.Lt) + ' down'], ['Aircraft angle of attack', dg(e.a / RD)]];
  setOut('#labFacts', rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')); setOut('#labNote', s.sw ? 'The speed is close to the stall of the wing. More speed helps the wing and costs margin at the tail.' : e.x > 0.35 ? 'The tail has stalled. In flight the nose would drop now. Less flap, less power or less speed brings the air back.' : e.bub > 0.5 ? 'A bubble behind the ice. The yoke would pulse and feel light.' : m > 8 ? 'Plenty of margin. Try more flap and more ice.' : 'The margin is getting small.'); drawLab($('#labCv'));
}
const cmpName = i => { const C = CMP[S.cmp]; return C.nm ? C.nm[i] : TECH[C.t[i]]; };
function cmpTable() {
  const T_ = CMP[S.cmp].t, w = SCN[CMP[S.cmp].scn].kind === 'wing', row = (n, f, bad) => `<tr><td>${n}</td>${SIMS.map((s, i) => `<td class="${bad && bad(LOGS[i], s) ? 'bad' : ''}">${f(LOGS[i], s)}</td>`).join('')}</tr>`;
  return `<tr><td></td>${T_.map((t, i) => `<th style="--c:${TCOL[i]}"></th>`).join('')}</tr>` + row('Speed', (L, s) => Math.round(s.kt) + ' kt') + row('Flaps', (L, s) => Math.round(s.f) + '°') + (w ? row('Wing angle', (L, s) => dg(s.a / RD), (L, s) => s.xw > 0.3) : row('Tail angle', (L, s) => dg(s.at), (L, s) => s.mar < 0) + row('Limit', (L, s) => dg(s.cr))) + row('Height lost', L => L.crash ? 'crash' : L.st ? fmt(lostFt(L)) + ' ft' : 'none', L => L.crash || lostFt(L) > 400) + row('Steepest', L => dg(L.thMin / RD), L => L.thMin < -30 * RD);
}
function resHtml() {
  if (!res) return S.mode === 'fly' && S.who === 'user' ? '<p class="note">Your colleague flies until it happens. Then grab the yoke. You can also take over earlier.</p>' : '';
  return `<div class="verdict" style="--c:${res.ok ? 'var(--ar-good)' : res.rec ? '#b45309' : 'var(--ar-bad)'}"><b>${res.none ? 'You avoided it' : res.ok ? 'Well done' : res.rec ? 'Recovered, with something to improve' : 'Not recovered'}</b>${S.hidden ? `<p>It was: ${SCN[S.scn].kind === 'wing' ? 'the wing' : 'the tail'}.</p>` : ''}<ul class="chk">${res.list.map(([k, t]) => `<li class="${k ? 'y' : 'n'}">${t}</li>`).join('')}</ul></div><div class="runs"><button type="button" class="btn prim" data-r="again">Fly again</button><button type="button" class="btn" data-r="path">See the path</button><button type="button" class="btn wide1" data-r="demo">Show me how</button></div>`;
}
$('#resBox').addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (!b) return; const r = b.dataset.r; if (r === 'path') { go('path'); return; } if (r === 'again') hand(S.pick || S.scn); else { S.flyTab = 'demo'; demo(S.scn, 'ok'); } viewsFor(S.view === 'path' ? 'behind' : S.view); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.phase === 'done') { replay(); return; } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', replay); $('#slowBtn').addEventListener('click', () => { S.slow = S.slow === 1 ? 0.5 : 1; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  const press = (sel, k, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[k]) === String(v))), fly = S.mode === 'fly', usr = userFly(), s = cur();
  buildViews(); press('#flyPick [data-k]', 'k', fly && S.who !== 'run' ? (S.hidden ? 'rnd' : S.scn) : ''); press('#cmpPick [data-k]', 'k', S.mode === 'cmp' ? S.cmp : ''); press('.qseg [data-q]', 'q', S.q); press('#camSeg [data-v]', 'v', S.view); press('#whoSeg [data-w]', 'w', usr ? 'user' : 'demo'); press('#cfSeg [data-f]', 'f', LAB.f); press('#iceSeg [data-i]', 'i', LAB.ice); $('#coachBtn').checked = S.coach;
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#slowBtn').textContent = S.slow === 1 ? '1×' : '½×'; $('#slowBtn').setAttribute('aria-pressed', S.slow !== 1); $('#timebar').hidden = S.mode === 'lab'; $('#timebar').style.display = S.mode === 'lab' ? 'none' : '';
  $('#pfd').hidden = S.mode === 'cmp'; pfdCv.style.display = inPlane(S.view) || phone() && S.view === 'path' ? 'none' : ''; $('#cmp').hidden = S.mode !== 'cmp'; $('#stick').hidden = !fly || S.view === 'path' && !(usr && S.phase === 'fly'); $('#lev').hidden = $('#stick').hidden || S.who === 'run' || PR.on || phone() && !usr;
  setOut('#resBox', resHtml()); if (S.mode === 'lab') labPanel(); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
$('#specs').innerHTML = [['about 14°', 'Tail angle change, flaps 0 to 40, 90 kt (NASA flight tests)'], ['2.3° / 7.3° / 9.5°', 'Critical angle lost: inter-cycle, failed-boot, horn ice (wind tunnel)'], ['30 / 41 / 50 %', 'Maximum tail lift lost with the same ice shapes'], ['about 3 s', 'From the first pitch-down to −37° (NASA test)'], ['about 170 lb', 'Peak pull in that test, about 750 N'], ['300 ft', 'Height lost there with a crew that was ready'], ['10°', 'Flap limit for the NASA Twin Otter in icing'], ['16 / 139', 'Accidents and deaths linked to tail icing (NASA count)']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Grösse ---------- */
function setPx() { const h = stage.clientHeight || 1; PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); setPx();
  if (Math.abs(a0 - camera.aspect) > 0.15 && SIMS.length) go(S.view, true); uiDirty = true;
}
window.addEventListener('resize', resize);
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());

/* ---------- Bildschleife ---------- */
// Im Cockpit und am Heck rechnet die Kamera im Rahmen des Flugzeugs; nur zum Zeichnen wird sie in die Welt gestellt
function camIn(fn) { if (!camFix) return fn(); const p = camera.position.clone(), q = camera.quaternion.clone(); camera.position.applyMatrix4(ACP.matrixWorld); camera.quaternion.premultiply(ACP.quaternion); camera.updateMatrixWorld(true); const r = fn(); camera.position.copy(p); camera.quaternion.copy(q); camera.updateMatrixWorld(true); return r; }
let last = performance.now(), lastUi = 0;
function frame(now, dt) {
  advance(dt); placeAll(now, dt); const s = cur();
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  if (!camFix && camera.position.y < 3 - WPOS.y) camera.position.y = 3 - WPOS.y;
  shiftView(dt);
  if (now - lastUi > 80 || uiDirty) { lastUi = now; uiDirty = false; updTexts(s); if (S.mode !== 'cmp') { drawPfd(s, now); setOut('#sub', subHtml(s, now)); } else setOut('#cmpTab', cmpTable()); levUi(s); setOut('#tOut', Math.floor(S.t) + ' s'); setOut('#stickCap', S.phase !== 'fly' ? '' : userFly() ? (ST.free || !ST.touched ? 'Grab the yoke' : 'Drag the yoke') : canFly() && S.who === 'demo' ? 'Drag to take over' : ''); }
  if (now - lastPanel > 180) { lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden; if (vis('fly') && S.mode === 'fly') drawChart($('#flyCv'), SIMS, S.q); if (vis('cmp') && S.mode === 'cmp') drawChart($('#cmpCv'), SIMS, S.q); if (vis('practice') && PR.on && !PR.a1 && LOGS[0].st && !$('#prBox .cues')) prDraw(); }
  if (!$('#stick').hidden) stickUi(s); camIn(() => { renderer.render(scene, camera); updLabels(); }); updCall(now);
}
function tick(now) { if (!window.__stop) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Los ---------- */
applyTheme(); lab(LAB0); buildLessons();
// Verlässt man eine Lektionsfrage über einen anderen Reiter, bleibt sonst am Handy das kleine Bild der Frage stehen
let quizWas = null; function quizAway(n) { const r = document.querySelector('.rl-quiz'); if (n !== 'lessons' && r) { quizWas = r; r.classList.remove('rl-quiz'); } else if (n === 'lessons' && quizWas) { quizWas.classList.add('rl-quiz'); quizWas = null; } }
function onTab(n) {
  quizAway(n); if (n !== 'practice' && PR.on) { PR.on = false; S.show = ''; } if (!SIMS.length) return;
  if (n === 'cmp' && S.mode !== 'cmp') { S.show = ''; compare('tail'); viewsFor('path'); }
  else if (n === 'lab') { if (S.mode !== 'lab') { S.show = ''; lab(LAB); viewsFor(['air', 'tuft'].includes(S.view) ? S.view : 'tail'); } }
  else if (n === 'fly' && (S.mode !== 'fly' || S.who === 'run' || S.who !== 'user' && S.flyTab !== 'demo')) { S.show = ''; if (S.flyTab === 'demo') demo('flap', 'ok'); else hand('flap'); viewsFor('behind'); }
  else if (n === 'practice') { if (PR.kind === 'which') { S.show = ''; prNew(); viewsFor('side'); } else prDraw(); }
  syncUi();
}
Rahmen.init({ onTab, onLayout: resize }); resize(); viewsFor(S.view); go(S.view, true); syncUi();
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
