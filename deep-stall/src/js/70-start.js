// Start: Kameras, Schubhebel, Beschriftungen, Ansage, Menü, Schlussblatt, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0;
function setOut(id, v) { const e = $(id); if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }

/* ---------- Kameras ---------- */
const V6 = [['side', 'Side', 'Side'], ['behind', 'Behind', 'Behind'], ['wake', 'Wake', 'Wake'], ['tail', 'Tail', 'Tail'], ['nose', 'Vane', 'Vane'], ['path', 'Flight path', 'Path']];
const VIEWS = { fly: V6, lab: V6.filter(v => v[0] !== 'path'), cmp: [['path', 'Flight paths', 'Paths'], ['behind', 'From behind', 'Behind'], ['side', 'From the side', 'Side']] };
const phone = isPhone, viewKey = () => S.mode;
function buildViews() {
  const sg = $('#camSeg'), k = viewKey(); if (sg._k === k) return; sg._k = k;
  sg.innerHTML = VIEWS[k].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  sg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
function viewsFor(v) { buildViews(); const L = VIEWS[viewKey()].map(x => x[0]); v = v || S.view; if (!L.includes(v)) v = L[0]; go(v); }
// Lage der Kamera zum Flugzeug (Flugrichtung +x). Am Leitwerk und am Bug sitzt sie im Rahmen des Flugzeugs.
const inPlane = id => id === 'tail' || id === 'nose';
function camPose(id) {
  const f = Math.max(phone() ? 1.06 : 1, 1.3 / Math.max(0.5, camera.aspect)), far = (t, c, k) => ({ t, p: t.clone().add(c.clone().sub(t).multiplyScalar(k ? 1 + (f - 1) * k : f)) }), pl = acNow(), G_ = GEO[pl], B = (X, y, z) => V(G_.x0 - X, y, z), L = pl === 'L';
  if (id === 'tail') return L ? far(B(40, 1.6, 0), B(50, 8, 13), 0.7) : far(B(34, 3.1, 0), B(43, 8.2, 10.5), 0.7);
  if (id === 'nose') return far(B(G_.vane[0] + 1.2, 0.1, 0.6), B(G_.vane[0] - 0.4, 0.7, 9.5), 0.7);
  if (id === 'path') { const d = PATH.dist; return { t: V(0, 0, 0), p: V(-d * 0.12, d * 0.09, d * 0.99) }; }
  if (S.mode === 'cmp') return id === 'side' ? far(V(0, -2, 0), V(-30, 26, 150)) : far(V(0, -2, 0), V(-128, 26, 0));
  if (id === 'behind') return far(V(-3, -1.5, 0), L ? V(-60, 17, 22) : V(-46, 13, 17)); if (id === 'wake') return L ? far(V(-15, -5, 0), V(-30, 8, 56)) : far(V(-8, -2, 0), V(-20, 7, 38)); return far(V(1, -1.5, 0), L ? V(-6, 6, 96) : V(-5, 5, 80));
}
// Bild verschieben, damit das Flugzeug zwischen Säule (unten links) und Instrumenten (oben rechts) frei steht: Anteile, x nach links, y nach oben
const SHIFT = { behind: [0.05, 0.0], side: [0.08, -0.11], wake: [0.08, -0.13], tail: [0.08, 0.0], nose: [0.08, 0], path: [0.1, -0.1] }, SHIFTP = { behind: [0.08, -0.08], side: [0.0, -0.05], wake: [0.05, -0.1], tail: [0.05, -0.1], nose: [0.18, -0.08], path: [0.0, -0.18] }, SHIFTC = { path: [0.0, -0.1], behind: [-0.02, -0.08], side: [-0.02, -0.1] };
let shX = 0, shY = 0, tw = null, camFix = null;
const SHIFTCP = { path: [0.0, -0.1], behind: [0.0, -0.2], side: [0.0, -0.2] };
function shiftView(dt) { const q = (S.mode === 'cmp' ? phone() ? SHIFTCP : SHIFTC : phone() ? SHIFTP : SHIFT)[S.view] || [0, 0], e = dt ? 1 - Math.exp(-dt / 0.25) : 1; shX += (q[0] - shX) * e; shY += (q[1] - shY) * e; const w = stage.clientWidth, h = stage.clientHeight; if (w && h) camera.setViewOffset(w, h, shX * w, shY * h, w, h); }
function go(id, instant) {
  const was = S._v, wk = S._k, k = viewKey(); S.view = id; S._v = id; S._k = k; const path = id === 'path', cut = instant || path || was === undefined || wk !== k || (was !== id && (path || was === 'path' || inPlane(id) !== inPlane(was))) || calmMotion.matches;
  if (path) PATH.bounds(0); const c = camPose(id); camFix = inPlane(id);
  controls.minDistance = path ? 200 : inPlane(id) ? 3 : 18; controls.maxDistance = path ? 60000 : inPlane(id) ? 60 : 380; camera.fov = 40; camera.near = path ? 8 : inPlane(id) ? 0.3 : 0.8; camera.updateProjectionMatrix(); setPx();
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); if (SIMS.length) syncUi(); uiDirty = true; PATH.show(path); PATH.dirty();
  if (cut) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; shiftView(0); return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 900 };
}

/* ---------- Flugzeuge aufstellen ---------- */
const SLOT = [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)];
function placeAll(now, dt) {
  const s = cur(), v = S.view, path = v === 'path', one = S.mode !== 'cmp' && !path, side = v === 'side', wake = v !== 'nose';
  if (path) { hidePlanes(); const k = PATH.bounds(dt); if (!tw) camera.position.multiplyScalar(k); WPOS.set(s.pos[0], PATH.c.y, 0); PATH.draw(now); } else if (S.mode === 'cmp') hidePlanes();
  WAKE.show(one && wake, v !== 'tail' && v !== 'behind', v === 'tail'); TUFT.show(one && v === 'tail'); drawAngle(s, one && side && !blindAoa()); drawMom(s, one && side && !blindAoa()); drawForces(s, one && S.show === 'forces'); if (!one) CHUTE.draw(s, false, dt);
  if (path) { placeWorld(false); return; }
  if (one) { WPOS.set(s.pos[0], s.pos[1], 0); placePlane(s, now); WIND.rotation.z = s.gam; WIND.updateMatrixWorld(true); if (wake) WAKE.draw(s, now); if (v === 'tail') TUFT.draw(s, now); CHUTE.draw(s, true, dt); const A = plane(s.pl), P = A.geo; TIP.tail.copy(A.G.localToWorld(A.at(P.hx(P.hs * 0.55), P.hy(P.hs * 0.55) + 0.4, P.hs * 0.55))); TIP.vane.copy(A.G.localToWorld(A.at(P.vane[0], P.vane[1] + 0.35, P.vane[2]))); placeWorld(false); return; }
  // Vergleich: nebeneinander, Höhenunterschiede gestaucht
  const mid = SIMS.reduce((a, q) => a + q.pos[1], 0) / SIMS.length; WPOS.set(s.pos[0], mid, 0);
  SIMS.forEach((q, i) => { const k = i - (SIMS.length - 1) / 2, y = (phone() ? 11 : 17) * Math.tanh((q.pos[1] - mid) / 500); SLOT[i].set(side ? -k * 44 : 0, y, side ? k * 5 : k * 36); const g = twin(q.pl, i); g.visible = true; g.position.copy(SLOT[i]); g.position.y += shakeOf(q, now + i * 90); quatOf(q.th, g.quaternion); }); placeWorld(false);
}
/* ---------- Beschriftungen ---------- */
const keep = o => { o.d.setAttribute('data-ar-keep', ''); return o; }, onV = v => () => S.view === v && S.mode !== 'cmp', seen = () => !blindAoa();
const LAl = keep(label('α', '', '#ff3b47', () => TIP.alpha, () => onV('side')() && seen(), 1)); label('Nose', '', '#ffffff', () => TIP.nose, () => onV('side')() && seen() && !phone(), 3); label('Flight path', '', '#5bb8ff', () => TIP.path, () => onV('side')() && seen() && !phone(), 4);
const LMo = label('Pitching moment', '', '#ff3b47', () => TIP.mom, () => onV('side')() && ARC.visible, 3), LWk = label('Wake of the wing', '', '#ff4b58', () => TIP.wake, () => (onV('wake')() || onV('behind')() || onV('tail')()) && cur().a / DEG > 17, 2); label('Wake of the nacelles', '', '#ff9a3c', () => TIP.nac, () => (onV('behind')() || onV('wake')()) && cur().pl === 'T' && cur().a / DEG > 24, 4);
const LTa = label('Tailplane', '', '#19b35b', () => TIP.tail, () => onV('wake')() || onV('tail')(), 1); label('Angle-of-attack vane', '', '#d6246e', () => TIP.vane, onV('nose'), 1); label('Tail parachute', '', '#ff6a13', () => TIP.chute, () => S.mode === 'fly' && S.view !== 'path' && CHUTE.G.visible, 1);
label('Lift', '', '#1d6fe0', () => TIP.lift, () => aLift.visible, 2); label('Drag', '', '#8b5cf6', () => TIP.drag, () => aDrag.visible, 3); label('Weight', '', '#334155', () => TIP.wgt, () => aWgt.visible, 4);
const LS_ = keep(label('Start', '', '#ffffff', () => PATH.start.clone().add(V(0, PATH.dist * 0.01, 0)), () => S.view === 'path', 2)), LW = keep(label('Lowest', '', '#ffd43b', () => PATH.low.clone().add(V(0, -PATH.dist * 0.005, 0)), () => S.view === 'path' && S.mode === 'fly' && !!LOGS[0].rec, 1));
// Vergleich: das tiefste Flugzeug trägt sein Schild unten, dicht beieinander fliegende stapeln nach oben
const cmpLift = i => { const E = PATH.end, L = [0, 1, 2].filter(j => SIMS[j]), low = L.reduce((a, b) => E[b].y < E[a].y ? b : a, L[0]), near = j => j !== i && E[j].distanceTo(E[i]) < PATH.dist * 0.16; return i === low ? (L.some(near) ? -0.09 : 0) : 0.055 * L.filter(j => j > i && j !== low && near(j)).length; };
const LC = [0, 1, 2].map(i => keep(label('', '', TCOL[i], () => S.view === 'path' ? PATH.end[i].clone().add(V(0, PATH.dist * cmpLift(i), 0)) : SLOT[i].clone().add(V(0, 8, 0)), () => S.mode === 'cmp' && !!SIMS[i], 1)));
function updTexts(s) {
  const a = s.a / DEG, c = aCol(a), cm = s.cmS === undefined ? cmOf(s.pl, a, s.de, s.st, s.cg) : s.cmS, m = Math.abs(cm); setLabel(LAl, 'α ' + dg(a)); LAl.d.style.setProperty('--c', c); setLabel(LMo, (m < 0.08 ? 'Weak ' : m > 0.3 ? 'Strong ' : '') + (m < 0.08 ? 'nose-' : m > 0.3 ? 'nose-' : 'Nose-') + (cm > 0 ? 'up' : 'down') + ' moment'); LMo.d.style.setProperty('--c', cm > 0 ? SC.warn : SC.ok); const e = Math.round(s.eff * 20) * 5; setLabel(LTa, blindAoa() ? 'Tailplane' : 'Tailplane: ' + e + ' % power'); LTa.d.style.setProperty('--c', e < 45 ? SC.warn : e < 75 ? SC.up : SC.ok);
  const L = LOGS[0]; setLabel(LS_, 'Start', fmt(Math.round(L.h0 / FT / 50) * 50) + ' ft'); setLabel(LW, 'Lowest', fmt(Math.round(L.hMin / FT / 50) * 50) + ' ft'); if (S.mode === 'cmp') SIMS.forEach((q, i) => setLabel(LC[i], cmpName(i)));
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call'), STEPN = ['Before', 'Recognise', 'Push', 'Trim', 'Parachute', 'Speed', 'Pull out', 'Level'];
function callOf(s) {
  const a = s.a / DEG, blind = blindAoa();
  if (S.mode === 'lab') { if (a < ASHAKE) return ['green', 'Normal', 'Clean flow, full tail power']; if (a < ASTALL + 1) return ['amber', 'Close to the stall', 'Air separates at the rear of the wing']; if (s.pl === 'L') return ['amber', 'Stalled', 'The tail stays in clean air']; const m = cmOf(s.pl, a, s.de, s.st, s.cg); return s.wk < 0.35 ? ['amber', 'Stalled', 'The tail still works'] : a > 47 ? ['red', 'Stalled', 'The tail begins to leave the wake below'] : s.want < -15 && m > -0.012 ? ['red', 'Locked in', 'Full push does not lower the nose'] : ['red', 'Deep stall', 'The tail is in the wake']; }
  if (S.mode === 'cmp') return S.phase === 'done' ? ['blue', 'Height lost', LOGS.map(L => L.rec ? fmt(lostFt(L)) + ' ft' : 'trapped').join(' · ')] : null;
  const L = LOGS[0]; if (PR.on && PR.kind === 'which' && !PR.a2) return S.play || !L.ev ? ['blue', 'Practice', 'Watch the instruments'] : ['red', 'Practice', 'What is happening?'];
  if (S.phase === 'done') return L.crash ? ['red', 'End', 'Not recovered'] : L.rec ? ['green', 'Recovered', fmt(lostFt(L)) + ' ft lost'] : ['red', 'Trapped', 'Still falling: ' + fmt(Math.round(-s.vv / FT * 60 / 500) * 500) + ' ft/min'];
  if (S.who === 'user') { if (S.hidden && !S.coach || blind && !L.ev) return L.ev ? ['red', 'Yours', 'Read the instruments. Act!'] : ['blue', 'Surprise', 'Hands ready']; if (!S.coach) return L.ev ? ['red', 'Yours', 'Recover!'] : null; const k = COACH.k; return COACH.t ? [k === 7 ? 'green' : L.ev ? (k < 5 ? 'red' : 'amber') : 'green', STEPN[k], COACH.t] : null; }
  const t = PIL[0].say, k = PIL[0].o ? PIL[0].o.k || 0 : 0; if (!t) return null; if (!L.ev) return [s.sh || a > ASHAKE ? 'amber' : 'green', 'Before', t];
  return [/Nobody|trapped|does not follow|against|stays up|stalled|rising/.test(t) ? 'red' : k === 7 ? 'green' : S.tech === 'wrong' ? 'red' : k > 4 ? 'blue' : 'amber', S.tech === 'wrong' ? 'Wrong' : STEPN[k || 1], t];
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
  const usr = userFly() && S.coach && S.phase === 'fly', k = usr && LOGS[0].ev ? COACH.k : 0; $('#pusBtn').textContent = s.pl === 'L' ? 'No pusher' : s.pus ? 'Pusher on' : 'Pusher off'; $('#pusBtn').classList.toggle('on', s.pus); $('#pusBtn').disabled = s.pl === 'L'; $('#chuBtn').textContent = s.chute === 0 ? 'Chute' : s.chute === 1 ? 'Cut chute' : 'Chute gone'; $('#chuBtn').disabled = s.chute === 2; $('#chuBtn').classList.toggle('on', s.chute === 1);
  $('#chuBtn').classList.toggle('next', k === 4); $('#tdBtn').classList.toggle('next', k === 3); $('#tdBtn').classList.toggle('on', !!s.u && s.u.st < 0); $('#tuBtn').classList.toggle('on', !!s.u && s.u.st > 0); levPad.classList.toggle('next', k === 5 && s.lever < 0.5); $('#stick').classList.toggle('next', k === 2 && s.want > -15 && !s.pu);
}

/* ---------- Menü ---------- */
const FLYK = Object.keys(SCN);
$('#flyPick').innerHTML = `<button type="button" class="wide" data-k="rnd">Surprise me<small>The angle of attack is hidden</small></button>` + FLYK.map(k => `<button type="button" data-k="${k}">${SCN[k].n}<small>${SCN[k].s}</small></button>`).join('');
$('#techSeg').innerHTML = Object.keys(TECH).map(k => `<button type="button" data-t="${k}">${TECH[k]}</button>`).join(''); $$('#techSeg [data-t]').forEach(b => b.addEventListener('click', () => { S.flyTab = 'demo'; demo(S.hidden ? 'deep' : S.scn, b.dataset.t); viewsFor(''); }));
$$('#flyPick [data-k]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.k; S.show = ''; if (S.flyTab === 'demo' && k !== 'rnd') demo(k, 'ok'); else { S.flyTab = 'user'; hand(k); } viewsFor(S.view === 'path' ? 'side' : ''); }));
$$('#whoSeg [data-w]').forEach(b => b.addEventListener('click', () => { S.flyTab = b.dataset.w; if (S.flyTab === 'user') hand(S.hidden ? 'rnd' : S.scn); else demo(S.scn, 'ok'); viewsFor(''); }));
$('#coachBtn').addEventListener('change', e => { S.coach = e.target.checked; uiDirty = true; });
$('#cmpPick').innerHTML = Object.keys(CMP).map(k => `<button type="button" data-k="${k}">${CMP[k].n}<small>${CMP[k].s}</small></button>`).join('');
$$('#cmpPick [data-k]').forEach(b => b.addEventListener('click', () => { compare(b.dataset.k); viewsFor(); }));
const QS = [['a', 'α'], ['h', 'Height'], ['kt', 'Speed'], ['th', 'Pitch'], ['de', 'Elevator']];
$$('.qseg').forEach(g => { g.innerHTML = QS.map(([k, n]) => `<button type="button" data-q="${k}">${n}</button>`).join(''); g.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { S.q = b.dataset.q; lastPanel = 0; syncUi(); })); });
$$('#prSeg [data-k]').forEach(b => b.addEventListener('click', () => { PR.kind = b.dataset.k; if (PR.kind === 'which') { prNew(); viewsFor('side'); } else { PR.on = false; S.show = ''; prDraw(); uiDirty = true; } }));
// Regler
const labUi = o => { if (S.mode !== 'lab') { lab(Object.assign({}, LAB, o)); viewsFor(''); } else { S.play = true; labSet(o); } syncUi(); };
$('#aR').addEventListener('input', e => labUi({ a: +e.target.value })); $('#deR').addEventListener('input', e => labUi({ de: -e.target.value })); $('#stR').addEventListener('input', e => labUi({ st: +e.target.value })); $('#cgR').addEventListener('input', e => labUi({ cg: +e.target.value }));
$$('#plSeg [data-p]').forEach(b => b.addEventListener('click', () => { labUi({ pl: b.dataset.p }); viewsFor(''); })); $$('#drSeg [data-d]').forEach(b => b.addEventListener('click', () => labUi({ drv: b.dataset.d })));
function labPanel() {
  const s = cur(); if (S.mode !== 'lab') return; $('#aR').value = LAB.a; $('#deR').value = -LAB.de; $('#stR').value = LAB.st; $('#cgR').value = LAB.cg; setOut('#aO', LAB.a + '°'); setOut('#deO', Math.abs(LAB.de) < 0.5 ? 'released' : LAB.de === 20 ? 'full pull' : LAB.de === -20 ? 'full push' : (LAB.de > 0 ? 'pull ' : 'push ') + Math.abs(LAB.de) + '°'); setOut('#stO', LAB.st < 0.05 ? 'neutral' : LAB.st + '° nose-up'); setOut('#cgO', LAB.cg + ' %'); $('#drRow').hidden = LAB.pl === 'L';
  const r = glide(LAB.pl, LAB.a, 14000 * FT), de = Math.max(LAB.de, -pushMax(PL[LAB.pl], LAB.drv, LAB.a)), m = cmOf(LAB.pl, LAB.a, de, LAB.st, LAB.cg / 100), x = escape(LAB.pl, LAB.st, LAB.cg / 100, LAB.drv), rows = [['Pitching moment', Math.abs(m) < 0.012 ? 'balanced' : (Math.abs(m) < 0.08 ? 'weak ' : '') + (m > 0 ? 'nose-up' : 'nose-down')], ['Tail power', Math.round(effOf(LAB.pl, LAB.a) * 20) * 5 + ' %'], ['Speed without thrust', Math.round(r.kt) + ' kt'], ['Pitch attitude', dg(r.th / DEG)], ['Flight path', dg(r.gam / DEG)], ['Rate of descent', fmt(Math.round(-r.vv / FT * 60 / 100) * 100) + ' ft/min']];
  setOut('#labFacts', rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')); setOut('#labNote', x.locked ? '<b>Locked in:</b> in the red zone not even a full push lowers the nose. Move the centre of gravity forward or trim nose-down.' : x.cm > -0.08 ? 'A full push still works everywhere, but the margin is thin.' : 'A full push lowers the nose at every angle.'); drawLab($('#labCv'));
}
const cmpName = i => CMP[S.cmp].nm[i];
function cmpTable() {
  const row = (n, f, bad) => `<tr><td>${n}</td>${SIMS.map((s, i) => `<td class="${bad && bad(LOGS[i], s) ? 'bad' : ''}">${f(LOGS[i], s)}</td>`).join('')}</tr>`, vs = s => Math.round(s.vv / FT * 60 / 100) * 100;
  return `<tr><td></td>${SIMS.map((t, i) => `<th style="--c:${TCOL[i]}"></th>`).join('')}</tr>` + row('α', (L, s) => dg(s.a / DEG), (L, s) => s.a / DEG > ASTALL) + row('Attitude', (L, s) => dg(s.th / DEG)) + row('Speed', (L, s) => Math.round(s.kt) + ' kt') + row('ft/min', (L, s) => fmt(vs(s)), (L, s) => vs(s) < -6000) + row('Height lost', L => fmt(lostFt(L)) + ' ft', L => !L.rec && lostFt(L) > 3000);
}
function resHtml() {
  if (!res) return S.mode === 'fly' && S.who === 'user' ? '<p class="note">Your colleague slows down until it happens. Then the column is yours. You can also take over earlier.</p>' : '';
  return `<div class="verdict" style="--c:${res.ok ? 'var(--ar-good)' : res.rec ? '#b45309' : 'var(--ar-bad)'}"><b>${res.none ? 'You avoided it' : res.ok ? 'Well done' : res.rec ? 'Recovered, with something to improve' : 'Not recovered'}</b>${S.hidden ? `<p>It was: ${SCN[S.scn].n.toLowerCase()}.</p>` : ''}<ul class="chk">${res.list.map(([k, t]) => `<li class="${k ? 'y' : 'n'}">${t}</li>`).join('')}</ul></div><div class="runs"><button type="button" class="btn prim" data-r="again">Fly again</button><button type="button" class="btn" data-r="path">See the path</button><button type="button" class="btn wide1" data-r="demo">Show me how</button></div>`;
}
$('#resBox').addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (!b) return; const r = b.dataset.r; if (r === 'path') { go('path'); return; } if (r === 'again') hand(S.pick || S.scn); else { S.flyTab = 'demo'; demo(S.scn, 'ok'); } viewsFor(S.view === 'path' ? 'side' : S.view); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.phase === 'done') { replay(); return; } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', replay); $('#slowBtn').addEventListener('click', () => { S.slow = S.slow === 1 ? 0.5 : 1; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  const press = (sel, k, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[k]) === String(v))), fly = S.mode === 'fly', usr = userFly(), s = cur();
  buildViews(); press('#flyPick [data-k]', 'k', fly ? (S.hidden ? 'rnd' : S.scn) : ''); press('#cmpPick [data-k]', 'k', S.mode === 'cmp' ? S.cmp : ''); press('.qseg [data-q]', 'q', S.q); press('#camSeg [data-v]', 'v', S.view); press('#whoSeg [data-w]', 'w', usr ? 'user' : 'demo'); press('#plSeg [data-p]', 'p', LAB.pl); press('#drSeg [data-d]', 'd', LAB.drv); press('#techSeg [data-t]', 't', fly && !usr ? S.tech : ''); $('#techBox').hidden = usr; $('#coachBtn').checked = S.coach;
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#slowBtn').textContent = S.slow === 1 ? '1×' : '½×'; $('#slowBtn').setAttribute('aria-pressed', S.slow !== 1); $('#timebar').hidden = S.mode === 'lab'; $('#timebar').style.display = S.mode === 'lab' ? 'none' : '';
  $('#pfd').hidden = S.mode === 'cmp'; pfdCv.style.display = phone() ? 'none' : ''; $('#cmp').hidden = S.mode !== 'cmp'; $('#stick').hidden = !fly || S.view === 'path' && !(usr && S.phase === 'fly'); $('#stick').classList.toggle('watch', !usr); $('#lev').hidden = $('#stick').hidden || PR.on || phone() && !usr;
  setOut('#resBox', resHtml()); if (S.mode === 'lab') labPanel(); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
$('#specs').innerHTML = [['30 % / 70 %', 'Tail efficiency at 35°: T-tail and low tail (NASA wind tunnel, 1965)'], ['20° to 35°', 'Here the T-tail of the NASA model lies in the wake'], ['about 10,000 ft/min', 'Rate of descent in the deep stall of this model'], ['over 1,800', 'Stalls flown in the test programme of the DC-9'], ['7', 'People killed with the BAC One-Eleven prototype, 1963'], ['118', 'People killed at Staines, 1972'], ['4 times', 'The pusher fired on Pinnacle 3701, 2004']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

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
function camIn(fn) { if (!camFix) return fn(); const p = camera.position.clone(), q = camera.quaternion.clone(); const G_ = PG(); camera.position.applyMatrix4(G_.matrixWorld); camera.quaternion.premultiply(G_.quaternion); camera.updateMatrixWorld(true); const r = fn(); camera.position.copy(p); camera.quaternion.copy(q); camera.updateMatrixWorld(true); return r; }
let last = performance.now(), lastUi = 0;
function frame(now, dt) {
  advance(dt); placeAll(now, dt); const s = cur();
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  if (!camFix && camera.position.y < 3 - WPOS.y) camera.position.y = 3 - WPOS.y;
  shiftView(dt);
  if (now - lastUi > 80 || uiDirty) { lastUi = now; uiDirty = false; updTexts(s); if (S.mode !== 'cmp') { drawPfd(s, now); setOut('#sub', subHtml(s, now)); } else setOut('#cmpTab', cmpTable()); levUi(s); setOut('#tOut', Math.floor(S.t) + ' s'); setOut('#stickCap', S.phase !== 'fly' ? '' : userFly() ? (ST.touched ? 'Drag the column' : 'Grab the column') : canFly() ? 'Drag to take over' : ''); }
  if (now - lastPanel > 180) { lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden; if (vis('fly') && S.mode === 'fly') drawChart($('#flyCv'), SIMS, S.q); if (vis('cmp') && S.mode === 'cmp') drawChart($('#cmpCv'), SIMS, S.q); if (vis('practice') && PR.on && !PR.a1 && !S.play && LOGS[0].ev && !$('#prBox .cues')) prDraw(); }
  if (!$('#stick').hidden) stickUi(s, now); camIn(() => { renderer.render(scene, camera); updLabels(); }); updCall(now);
}
function tick(now) { if (!window.__stop) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Los ---------- */
applyTheme(); lab(LAB0); buildLessons();
// Verlässt man eine Lektionsfrage über einen anderen Reiter, bleibt sonst am Handy das kleine Bild der Frage stehen
let quizWas = null; function quizAway(n) { const r = document.querySelector('.rl-quiz'); if (n !== 'lessons' && r) { quizWas = r; r.classList.remove('rl-quiz'); } else if (n === 'lessons' && quizWas) { quizWas.classList.add('rl-quiz'); quizWas = null; } }
function onTab(n) {
  quizAway(n); if (n !== 'practice' && PR.on) { PR.on = false; S.show = ''; } if (!SIMS.length) return;
  if (n === 'cmp' && S.mode !== 'cmp') { S.show = ''; compare('tail'); viewsFor('path'); }
  else if (n === 'lab') { if (S.mode !== 'lab') { S.show = ''; lab(LAB); viewsFor(S.view === 'path' ? 'side' : S.view); } }
  else if (n === 'fly' && (S.mode !== 'fly' || S.who !== 'user' && S.flyTab !== 'demo')) { S.show = ''; if (S.flyTab === 'demo') demo('shaker', 'ok'); else hand('shaker'); viewsFor('side'); }
  else if (n === 'practice') { if (PR.kind === 'which') { S.show = ''; prNew(); viewsFor('side'); } else prDraw(); }
  syncUi();
}
Rahmen.init({ onTab, onLayout: resize }); resize(); viewsFor(S.view); go(S.view, true); syncUi();
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
