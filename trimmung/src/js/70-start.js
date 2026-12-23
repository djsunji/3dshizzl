// Start: Kameras, Schubhebel, Beschriftungen, Ansage, Menü, Schlussblatt, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0;
function setOut(id, v) { const e = $(id); if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }

/* ---------- Kameras ---------- */
const V6 = [['behind', 'From behind', 'Behind'], ['side', 'From the side', 'Side'], ['tail', 'Tail', 'Tail'], ['jack', 'Jackscrew', 'Screw'], ['cockpit', 'Trim wheel', 'Wheel'], ['path', 'Flight path', 'Path']];
const VIEWS = { fly: V6, bus: V6.filter(v => !['jack', 'cockpit'].includes(v[0])), bal: V6.filter(v => v[0] !== 'path'), cmp: [['path', 'Flight paths', 'Paths'], ['behind', 'From behind', 'Behind'], ['side', 'From the side', 'Side']] };
const phone = isPhone, busOn = () => SIMS.length > 0 && cur().id === 'a321', viewKey = () => S.mode === 'fly' && busOn() ? 'bus' : S.mode;
function buildViews() {
  const sg = $('#camSeg'), k = viewKey(); if (sg._k === k) return; sg._k = k;
  sg.innerHTML = VIEWS[k].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  sg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
function viewsFor(v) { buildViews(); const L = VIEWS[viewKey()].map(x => x[0]); v = v || S.view; if (!L.includes(v)) v = L[0]; go(v); }
// Lage der Kamera zum Flugzeug (Flugrichtung +x). In «cockpit» und «jack» sitzt sie im Rahmen des Flugzeugs.
const inPlane = id => id === 'cockpit' || id === 'jack' || id === 'tail';
function camPose(id) {
  const f = Math.max(phone() ? 1.1 : 1, 1.25 / Math.max(0.5, camera.aspect)), far = (t, c) => ({ t, p: t.clone().add(c.clone().sub(t).multiplyScalar(f)) }), big = busOn() ? 1.42 : 1;
  if (id === 'cockpit') { const t = CP(2.9, 0.06, 0.02), p = CP(3.62, 0.95, 0.1); return { t, p: t.clone().add(p.sub(t).multiplyScalar(phone() ? 1.12 : 1)) }; }
  if (id === 'jack') return far(PW(26.5, 0.3, 0), PW(23.4, 1.5, 6.4));
  if (id === 'tail') return busOn() ? far(V(-18.6, -0.1, 6.5), V(-18.2, 2.5, 25.6)) : far(PW(27.4, 0.2, 5), PW(27.1, 2.2, 20.4));
  if (id === 'path') { const d = PATH.dist; return { t: V(0, 0, 0), p: V(-d * 0.16, d * 0.13, d * 0.98) }; }
  if (S.mode === 'cmp') return id === 'side' ? far(V(0, -2, 0), V(-14, 13, 134)) : far(V(0, -1, 0), V(-122, 27, 0));
  if (id === 'side') return far(V(-1, 0.5, 0), V(-7, 6, 66 * big)); return far(V(0, 0.6, 0), V(-58 * big, 13 * big, 7));
}
// SHIFTD: Handy ohne die Trimmtasten, da ist unten mehr Platz.
// Bild verschieben, damit das Flugzeug zwischen Säule (unten links) und Instrumenten (oben rechts) frei steht: Anteile, x nach links, y nach oben
const SHIFT = { behind: [0.05, 0.02], side: [0.06, 0.03], tail: [0.06, 0.02], jack: [0.13, -0.03], cockpit: [-0.13, 0.0], path: [0.12, -0.02] }, SHIFTP = { behind: [0.13, 0.02], side: [0.03, 0.0], tail: [0.12, 0.0], jack: [0.12, 0.0], cockpit: [0.13, 0.0], path: [0.02, -0.14] }, SHIFTD = { side: [-0.13, -0.16], tail: [-0.05, 0.0] }, SHIFTC = { path: [0.0, -0.12], behind: [-0.05, -0.1], side: [-0.02, -0.12] };
let shX = 0, shY = 0, tw = null, camFix = null;
function shiftView(dt) { const q = S.mode !== 'cmp' && phone() && !userFly() && SHIFTD[S.view] || (S.mode === 'cmp' ? SHIFTC : phone() ? SHIFTP : SHIFT)[S.view] || [0, 0], e = dt ? 1 - Math.exp(-dt / 0.25) : 1; shX += (q[0] - shX) * e; shY += (q[1] - shY) * e; const w = stage.clientWidth, h = stage.clientHeight; if (w && h) camera.setViewOffset(w, h, shX * w, shY * h, w, h); }
function go(id, instant) {
  const was = S._v, wk = S._k, k = viewKey(); S.view = id; S._v = id; S._k = k; const path = id === 'path', cut = instant || path || was === undefined || wk !== k || (was !== id && (path || was === 'path' || inPlane(id) !== inPlane(was) || id === 'cockpit' || was === 'cockpit')) || calmMotion.matches;
  if (path) PATH.bounds(0); const c = camPose(id), ck = id === 'cockpit'; camFix = inPlane(id); JACK.see(id === 'jack');
  controls.minDistance = ck ? 0.25 : id === 'jack' ? 1.2 : path ? 300 : inPlane(id) ? 4 : 18; controls.maxDistance = ck ? 1.5 : id === 'jack' ? 16 : path ? 26000 : inPlane(id) ? 60 : 500; camera.fov = ck ? 52 : 40; camera.near = ck ? 0.12 : id === 'jack' ? 0.2 : path ? 8 : 0.8; camera.updateProjectionMatrix(); setPx();
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); if (SIMS.length) syncUi(); uiDirty = true; PATH.show(path); PATH.dirty();
  if (cut) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; shiftView(0); return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 900 };
}

/* ---------- Flugzeuge aufstellen ---------- */
const SLOT = [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)];
function placeAll(now, dt) {
  const s = cur(), path = S.view === 'path'; TWINS.forEach(g => { if (g) g.visible = false; }); ACP.visible = !path;
  if (path) { const k = PATH.bounds(dt); if (!tw) camera.position.multiplyScalar(k); WPOS.copy(PATH.c); PATH.draw(now); trail.visible = false; drawForces(s, false); drawAngles(s, false); placeWorld(false); return; }
  if (S.mode !== 'cmp') {
    WPOS.set(s.pos[0], s.pos[1], s.pos[2]); placePlane(s, 0, 0, 0, now); ACP.updateMatrixWorld(true); if (S.view === 'cockpit') liveCockpit(s, now);
    drawTrail(s, S.view === 'side' && S.mode === 'fly'); drawForces(s, S.view === 'side' || S.view === 'behind' && S.show === 'forces' || S.view === 'tail'); drawAngles(s, S.view === 'tail'); placeWorld(false); return;
  }
  // Vergleich: nebeneinander, Höhenunterschiede gestaucht
  trail.visible = false; drawForces(s, false); drawAngles(s, false); const mid = SIMS.reduce((a, q) => a + q.pos[1], 0) / SIMS.length; WPOS.set(s.pos[0], mid, 0);
  SIMS.forEach((q, i) => { const k = i - (SIMS.length - 1) / 2, side = S.view === 'side', y = 16 * Math.tanh((q.pos[1] - mid) / 200); SLOT[i].set(side ? -k * 38 : 0, y, side ? k * 5 : k * 33); if (i === 0) { placePlane(q, SLOT[i].x, y, SLOT[i].z, now); ACP.updateMatrixWorld(true); } else placeTwin(i, q, SLOT[i].x, y, SLOT[i].z); });
  placeWorld(false);
}

/* ---------- Beschriftungen ---------- */
const wp = v => v.applyMatrix4(ACP.matrixWorld), inJ = () => S.view === 'jack' && !busOn(), inC = () => S.view === 'cockpit' && !busOn(), keep = o => { o.d.setAttribute('data-ar-keep', ''); return o; };
const LS1 = label('Stabiliser', '', '#ff9f1c', () => TIP.stab, () => S.view === 'tail', 1), LE1 = label('Elevator', '', '#3ddc97', () => TIP.elev, () => S.view === 'tail', 2), LT1 = label('Tail load', '', '#e0364b', () => TIP.tail, () => aTail.visible, 3);
keep(label('Angles drawn ×3', '', '#ffffff', () => TIP.sec, () => S.view === 'tail', 5));
const LL = label('Wing lift', '', '#1d6fe0', () => TIP.lift, () => aLift.visible, 2), LW1 = label('Weight', '', '#334155', () => TIP.wgt, () => aWgt.visible, 4);
const LN = label('Ball nut', '', '#d9a13a', () => wp(JACK.nutAt().add(V(0.16, 0, 0))), inJ, 1);
label('Jackscrew', '', '#8796ab', () => wp(JACK.at(JACK.SX, JACK.Y1 - 0.1)), inJ, 2); label('Electric trim motor', '', '#e8701a', () => wp(JACK.at(JACK.SX - 0.42, JACK.Y0 - 0.12, 0)), inJ, 3); label('Pivot', '', '#8796ab', () => wp(JACK.at(JACK.HX, JACK.HY + 0.1)), inJ, 4); label('Cables to the trim wheels', '', '#3b4552', () => wp(JACK.at(23.4, -0.8, -0.36)), inJ, 5);
label('Trim wheel', '', '#8796ab', () => wp(CP(3.08, 0.17, 0.27)), inC, 1); const LCU = label('Cutout switches', '', '#c81e28', () => wp(CP(3.33, 0.09, 0.03)), inC, 1); label('Trim scale', '', '#ff9f1c', () => wp(CP(2.72, 0.17, 0.13)), inC, 3);
const LS_ = keep(label('Start', '', '#ffffff', () => PATH.start.clone().add(V(0, PATH.dist * 0.035, 0)), () => S.view === 'path', 2)), LW = keep(label('Lowest', '', '#ffd43b', () => PATH.low.clone().add(V(0, -PATH.dist * 0.005, 0)), () => S.view === 'path' && S.mode === 'fly' && lostFt(LOGS[0]) > 100, 1));
const LC = [0, 1, 2].map(i => keep(label('', '', TCOL[i], () => S.view === 'path' ? PATH.end[i] : SLOT[i].clone().add(V(0, 7.5, 0)), () => S.mode === 'cmp' && !!SIMS[i], 1)));
const kN = v => Math.round(Math.abs(v) / 1000) + ' kN';
function updTexts(s) {
  const bl = prBlind(); setLabel(LS1, 'Stabiliser' + (bl ? '' : s.id === 'a321' ? ' ' + Math.abs(s.tu).toFixed(1) + (s.tu < -0.05 ? '° down' : '° up') : ' ' + s.units.toFixed(1) + ' units')); setLabel(LE1, 'Elevator' + (bl ? '' : Math.abs(s.de) < 0.15 ? ' neutral' : ' ' + Math.abs(s.de).toFixed(1) + (s.de > 0 ? '° up' : '° down'))); setLabel(LT1, 'Tail ' + kN(s.Lt) + (s.Lt < 0 ? ' down' : ' up'));
  setLabel(LL, 'Wing lift ' + kN(s.Lw || 0)); setLabel(LW1, 'Weight ' + kN(s.A.m * G0)); setLabel(LN, s.broken ? 'Threads failed' : 'Ball nut'); LN.d.style.setProperty('--c', s.broken ? SC.warn : '#d9a13a'); setLabel(LCU, 'Switches: ' + (s.cutMain ? 'CUTOUT' : 'NORMAL'));
  const L = LOGS[0]; setLabel(LS_, 'Start', fmt(L.h0 / FT) + ' ft'); setLabel(LW, 'Lowest', fmt(Math.round(L.hMin / FT / 10) * 10) + ' ft'); if (S.mode === 'cmp') SIMS.forEach((q, i) => setLabel(LC[i], cmpName(i)));
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call'), STEPN = ['Normal', 'Recognise', 'Column', 'Autopilot', 'Speed', 'Cutout', 'Wheel', 'Manual trim', 'In trim'];
function callOf(s) {
  if (S.mode === 'bal') { if (prBlind()) return ['blue', 'Practice', 'What does the pilot do?']; const F = Math.abs(s.F); return s.lim ? ['red', 'Limit', 'Not enough control for this'] : F < 8 ? ['green', 'In trim', 'No column force'] : [F > 222 ? 'red' : 'amber', 'Out of trim', `The pilot ${s.F > 0 ? 'pulls' : 'pushes'} with ${Math.round(F)} N`]; }
  if (S.mode === 'cmp') return S.phase === 'done' ? ['blue', 'Height lost', LOGS.map(L => L.rec ? fmt(Math.max(0, lostFt(L))) + ' ft' : 'not recovered').join(' · ')] : null;
  if (S.who === 'run') { const t = PIL[0].say; if (!t) return null; return [/Stall|cannot|Nothing|shear|tuck|still nose up/.test(t) ? 'red' : /Direct|MAN PITCH|pushes|Full thrust|falls/.test(t) ? 'amber' : 'green', RUNS[S.run].n, t]; }
  const L = LOGS[0]; if (S.phase === 'done') return L.crash ? ['red', 'End', cur().kt > vmoAt(s) + 20 ? 'Far above the speed limit' : 'Too low. Not recovered'] : L.rec ? ['green', 'Recovered', lostFt(L) > 40 ? fmt(lostFt(L)) + ' ft lost' : 'No height lost'] : ['red', 'End', S.tech === 'hold' && S.who === 'demo' ? 'The trim was never stopped' : 'Not back in trim'];
  const usr = S.who === 'user', k = usr ? COACH.k : PIL[0].step, t = usr ? COACH.t : PIL[0].say; if (usr && !S.coach) return s.colStop ? ['blue', 'Column', 'Column switch stops the trim'] : null; if (!t) return null;
  if (s.colStop && k < 5) return ['blue', 'Column', 'Column switch stops the trim'];
  return [k === 1 ? 'red' : k === 0 || k === 8 ? 'green' : /Still|not turn|but the|too heavy/.test(t) ? 'red' : k < 5 ? 'amber' : 'blue', STEPN[k], t];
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
  const usr = userFly(), o = usr ? ST : PIL[0].o || {}, k = usr && S.coach && S.phase === 'fly' ? COACH.k : 0, cut = s.cutMain && s.cutAp, F = s.F; $$('#lev [data-t]').forEach(b => b.classList.toggle('on', +b.dataset.t === (o.sw || 9))); $$('#lev [data-c]').forEach(b => { const v = +b.dataset.c; b.classList.toggle('on', v ? v === (o.crank || 9) : !!o.grab && !o.crank); b.classList.toggle('next', k === 7 && v === sgn_(F) && !o.crank && Math.abs(F) > 45 || k === 6 && !v && !o.grab); });
  $('#cutBtn').setAttribute('aria-pressed', cut); $('#cutBtn').textContent = cut ? 'CUTOUT ✓' : 'CUTOUT'; $('#cutBtn').classList.toggle('next', k === 5); const ap = !!SCN[S.scn] && !!SCN[S.scn].ini.ap && !S.hidden || s.ap; $('#apBtn').hidden = !ap; $('#ctl').classList.toggle('ap', ap); $('#apBtn').classList.toggle('next', k === 3); $('#apBtn').textContent = s.ap ? 'Autopilot off' : 'A/P is off';
  $('#relBtn').hidden = !(usr && Math.abs(ST.hy) > 0.02 && S.phase === 'fly' && !s.ap);
}

/* ---------- Menü ---------- */
const FLYK = Object.keys(SCN).filter(k => k !== 'col');
$('#flyPick').innerHTML = `<button type="button" class="wide" data-k="rnd">Surprise me<small>One of five failures, at a random moment</small></button>` + FLYK.map(k => `<button type="button" data-k="${k}">${SCN[k].n}<small>${SCN[k].s}</small></button>`).join('');
$$('#flyPick [data-k]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.k; if (S.flyTab === 'demo' && k !== 'rnd') demo(k, 'ok'); else { S.flyTab = 'user'; hand(k); } viewsFor(S.view === 'path' ? 'behind' : ''); }));
$$('#whoSeg [data-w]').forEach(b => b.addEventListener('click', () => { S.flyTab = b.dataset.w; if (S.flyTab === 'user') hand(S.hidden ? 'rnd' : S.scn); else demo(S.scn, 'ok'); viewsFor(''); }));
$('#coachBtn').addEventListener('change', e => { S.coach = e.target.checked; uiDirty = true; });
$('#cmpPick').innerHTML = Object.keys(CMP).map(k => `<button type="button" data-k="${k}">${CMP[k].n}<small>${CMP[k].kt ? CMP[k].kt.join(', ') + ' kt' : CMP[k].t.slice(1).map(t => TECH[t]).join(' · ')}</small></button>`).join('');
$$('#cmpPick [data-k]').forEach(b => b.addEventListener('click', () => { compare(b.dataset.k); viewsFor(); }));
const QS = [['h', 'Height'], ['kt', 'Speed'], ['F', 'Force'], ['tu', 'Trim'], ['th', 'Pitch'], ['n', 'g']];
$$('.qseg').forEach(g => { g.innerHTML = QS.map(([k, n]) => `<button type="button" data-q="${k}">${n}</button>`).join(''); g.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { S.q = b.dataset.q; lastPanel = 0; syncUi(); })); });
$$('#prSeg [data-k]').forEach(b => b.addEventListener('click', () => { PR.kind = b.dataset.k; if (PR.kind === 'trim') { prNew(); viewsFor('tail'); } else { PR.on = false; S.show = ''; prDraw(); uiDirty = true; } }));
// Gleichgewicht: Regler
const balUi = o => { if (S.mode !== 'bal') balance(Object.assign({}, BAL, o)); else balSet(o); syncUi(); };
$('#ktR').addEventListener('input', e => balUi({ kt: +e.target.value })); $('#cgR').addEventListener('input', e => balUi({ cg: +e.target.value }));
$$('#cfSeg [data-f]').forEach(b => b.addEventListener('click', () => { const f = +b.dataset.f; balUi({ conf: f, kt: f === 30 ? Math.min(BAL.kt, 180) : f === 5 ? Math.min(BAL.kt, 210) : Math.max(BAL.kt, 190) }); }));
$$('#bySeg [data-b]').forEach(b => b.addEventListener('click', () => { if (b.dataset.b === 'elev' && BAL.by !== 'elev') balUi({ by: 'elev', tu: cur().tu }); else balUi({ by: b.dataset.b }); }));
const flapLim = { 0: 340, 5: 210, 30: 180 }, flapMin = { 0: 160, 5: 130, 30: 120 };
function balPanel() {
  const s = cur(); if (S.mode !== 'bal') return; $('#ktR').min = flapMin[BAL.conf]; $('#ktR').max = flapLim[BAL.conf]; $('#ktR').value = BAL.kt; $('#cgR').value = BAL.cg; setOut('#ktO', BAL.kt + ' kt'); setOut('#cgO', BAL.cg + ' % MAC');
  const rows = [['Stabiliser', (BAL.by === 'elev' ? BAL.tu + 4 : s.to ? s.to.tu + 4 : s.units).toFixed(1) + ' units'], ['Elevator', BAL.by === 'elev' ? Math.abs((s.to || s).de).toFixed(1) + ((s.to || s).de >= 0 ? '° up' : '° down') : 'neutral'], ['Column force', BAL.by === 'elev' ? Math.round(Math.abs((s.to || s).F)) + ' N ' + ((s.to || s).F >= 0 ? 'pull' : 'push') : '0 N'], ['Tail load', kN(s.Lt) + (s.Lt < 0 ? ' down' : ' up')], ['Wing lift', kN(s.Lw)], ['Weight', kN(s.W)]];
  setOut('#balFacts', rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')); setOut('#balNote', s.lim ? 'This is beyond the travel of elevator or column force. The aircraft could not be held here.' : BAL.by === 'elev' ? 'The stabiliser stays where it was when you switched to “Elevator holds”. Move the speed and see the force grow.' : s.Lt < 0 ? 'The tail pushes down, so the wing carries more than the weight.' : 'With this aft centre of gravity the tail lifts a little too.');
  const c = $('#balCv'), dpr = Math.min(2.5, devicePixelRatio || 1), W = c.clientWidth; if (!W) return; const H = Math.round(W * 0.5); if (c.width !== Math.round(W * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); c.style.height = H + 'px'; }
  const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); const cs = getComputedStyle(document.documentElement), mu = cs.getPropertyValue('--ar-muted').trim(), gr = cs.getPropertyValue('--ar-border').trim(), a = flapMin[BAL.conf], b = flapLim[BAL.conf], y1 = 10, X = v => 34 + (v - a) / (b - a) * (W - 48), Y = u => H - 24 - u / y1 * (H - 46);
  g.font = `500 11.5px ${FONT}`; g.textBaseline = 'middle'; for (let u = 0; u <= y1; u += 2) { g.strokeStyle = gr; g.lineWidth = 1; g.beginPath(); g.moveTo(34, Y(u)); g.lineTo(W - 14, Y(u)); g.stroke(); g.fillStyle = mu; g.textAlign = 'right'; g.fillText(u, 28, Y(u)); } g.textAlign = 'left'; g.fillText('Units', 6, 10); g.textAlign = 'center'; for (let v = Math.ceil(a / 40) * 40; v <= b; v += 40) g.fillText(v + ' kt', clamp(X(v), 48, W - 22), H - 9);
  g.strokeStyle = '#f08c00'; g.lineWidth = 2.6; g.beginPath(); for (let v = a; v <= b; v += 5) { const u = solve(AC.b732, { kt: v, h: (BAL.conf ? 3000 : 10000) * FT, conf: BAL.conf, cg: BAL.cg / 100 }).tu + 4; if (v === a) g.moveTo(X(v), Y(u)); else g.lineTo(X(v), Y(u)); } g.stroke();
  const u = (BAL.by === 'elev' ? BAL.tu : (s.to || s).tu) + 4; g.fillStyle = BAL.by === 'elev' ? '#d6246e' : '#1d6fe0'; g.beginPath(); g.arc(X(BAL.kt), Y(clamp(u, 0, y1)), 6, 0, TAU); g.fill(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke();
}
const cmpName = i => { const C = CMP[S.cmp]; return C.kt ? C.kt[i] + ' kt' : TECH[C.t[i]]; };
function cmpTable() {
  const T_ = CMP[S.cmp].t, row = (n, f, bad) => `<tr><td>${n}</td>${SIMS.map((s, i) => `<td class="${bad && bad(LOGS[i], s) ? 'bad' : ''}">${f(LOGS[i], s)}</td>`).join('')}</tr>`;
  return `<tr><td></td>${T_.map((t, i) => `<th style="--c:${TCOL[i]}"></th>`).join('')}</tr>` + row('Speed', (L, s) => Math.round(s.kt) + ' kt', (L, s) => s.kt > vmoAt(s) + 3 || s.sw) + row('Height lost', L => fmt(Math.max(0, lostFt(L))), L => L.crash) + row('Max force', L => Math.round(L.Fmax) + ' N', L => L.Fmax > 334) + row('Out of trim', L => L.mis.toFixed(1) + '°', L => L.mis > 2.5) + row('Back in trim', L => L.crash ? 'never' : L.rec ? Math.round(L.rec) + ' s' : '…', L => L.crash);
}
function resHtml() {
  if (!res) return S.mode === 'fly' && S.who === 'user' ? '<p class="note">Hold the altitude. After a few seconds the trim runs away. Your colleague helps with the forces.</p>' : '';
  return `<div class="verdict" style="--c:${res.ok ? 'var(--ar-good)' : res.rec ? '#b45309' : 'var(--ar-bad)'}"><b>${res.ok ? 'Well done' : res.rec ? 'Recovered, with something to improve' : 'Not recovered'}</b>${S.hidden ? `<p>The failure was: ${SCN[S.scn].n.toLowerCase()}.</p>` : ''}<ul class="chk">${res.list.map(([k, t]) => `<li class="${k ? 'y' : 'n'}">${t}</li>`).join('')}</ul></div><div class="runs"><button type="button" class="btn prim" data-r="again">Fly again</button><button type="button" class="btn" data-r="path">See the path</button><button type="button" class="btn wide1" data-r="demo">Show me how</button></div>`;
}
$('#resBox').addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (!b) return; const r = b.dataset.r; if (r === 'path') { go('path'); return; } if (r === 'again') hand(S.pick || S.scn); else { S.flyTab = 'demo'; demo(S.scn, 'ok'); } viewsFor(S.view === 'path' ? 'behind' : S.view); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.phase === 'done') { replay(); return; } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', replay); $('#slowBtn').addEventListener('click', () => { S.slow = S.slow === 1 ? 0.5 : 1; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  const press = (sel, k, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[k]) === String(v))), fly = S.mode === 'fly', usr = userFly(), s = cur();
  buildViews(); press('#flyPick [data-k]', 'k', fly && S.who !== 'run' ? (S.hidden ? 'rnd' : S.scn) : ''); press('#cmpPick [data-k]', 'k', S.mode === 'cmp' ? S.cmp : ''); press('.qseg [data-q]', 'q', S.q); press('#camSeg [data-v]', 'v', S.view); press('#whoSeg [data-w]', 'w', usr ? 'user' : 'demo'); press('#cfSeg [data-f]', 'f', BAL.conf); press('#bySeg [data-b]', 'b', BAL.by); $('#coachBtn').checked = S.coach;
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#slowBtn').textContent = S.slow === 1 ? '1×' : '½×'; $('#slowBtn').setAttribute('aria-pressed', S.slow !== 1); $('#timebar').hidden = S.mode === 'bal'; $('#timebar').style.display = S.mode === 'bal' ? 'none' : '';
  $('#pfd').hidden = S.mode === 'cmp' || prBlind(); $('#cmp').hidden = S.mode !== 'cmp'; $('#stick').hidden = S.mode === 'cmp' || prBlind() || S.view === 'path' && !(usr && S.phase === 'fly'); $('#lev').hidden = $('#stick').hidden || !fly || S.who === 'run' || phone() && !usr;
  setOut('#resBox', resHtml()); if (S.mode === 'bal') balPanel(); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
$('#specs').innerHTML = [['4.2° / 12.9°', '737 stabiliser: nose down / nose up'], ['0–17 units', 'Trim scale, 4 = zero degrees'], ['about 0.2 °/s', 'Electric trim, flaps up'], ['about 15 turns', 'Trim wheel for one degree'], ['334 N', 'Short-term pull, two hands (CS-25)'], ['44.5 N', 'Long-term pitch force (CS-25)'], ['350 kt / M 0.84', 'VMO / MMO in this model'], ['13.5° / 4°', 'A320 family: nose up / nose down']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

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
  if (now - lastUi > 80 || uiDirty) { lastUi = now; uiDirty = false; updTexts(s); if (S.mode !== 'cmp') { drawPfd(s, now); setOut('#sub', subHtml(s, now)); } else setOut('#cmpTab', cmpTable()); levUi(s); setOut('#tOut', Math.floor(S.t) + ' s'); setOut('#stickCap', userFly() ? 'Drag the column' : S.who === 'demo' && S.mode === 'fly' ? 'Drag to take over' : ''); }
  if (now - lastPanel > 180) { lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden; if (vis('fly') && S.mode === 'fly') drawChart($('#flyCv'), SIMS, S.q); if (vis('cmp') && S.mode === 'cmp') drawChart($('#cmpCv'), SIMS, S.q); }
  if (!$('#stick').hidden) stickUi(s); camIn(() => { renderer.render(scene, camera); updLabels(); }); updCall(now);
}
function tick(now) { if (!window.__stop) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Los ---------- */
applyTheme(); balance({ kt: 300, by: 'elev', tu: -0.4 }); buildLessons();
function onTab(n) {
  if (n !== 'practice' && PR.on) { PR.on = false; S.show = ''; } if (!SIMS.length) return;
  if (n === 'cmp' && S.mode !== 'cmp') { S.show = ''; compare('nd'); viewsFor('path'); }
  else if (n === 'bal') { S.show = 'forces'; if (S.mode !== 'bal') balance(); viewsFor('side'); }
  else if (n === 'fly' && (S.mode !== 'fly' || S.who === 'run' || S.who !== 'user' && S.flyTab !== 'demo')) { S.show = ''; if (S.flyTab === 'demo') demo('nd', 'ok'); else hand('nd'); viewsFor('behind'); }
  else if (n === 'practice') { if (PR.kind === 'trim') { if (!PR.st || !PR.a2) prNew(); else { PR.on = true; S.show = 'none'; balance(PR.st.bal); prDraw(); } viewsFor('tail'); } else prDraw(); }
  syncUi();
}
Rahmen.init({ onTab, onLayout: resize }); resize(); viewsFor(S.view); go(S.view, true); syncUi();
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
