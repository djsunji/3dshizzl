// Start: Kameras, Schubhebel, Beschriftungen, Ansage, Menü, Schlussblatt, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0, camReset = true, PSIC = 0;
function setOut(id, v) { const e = $(id); if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }

/* ---------- Kameras ---------- */
const VIEWS = {
  fly: [['behind', 'From behind', 'Behind'], ['side', 'From the side', 'Side'], ['ahead', 'From ahead', 'Ahead'], ['seat', "Captain's seat", 'Seat'], ['path', 'Flight path', 'Path']],
  cmp: [['path', 'Flight paths', 'Paths'], ['behind', 'From behind', 'Behind'], ['side', 'From the side', 'Side']],
};
const phone = isPhone;
function buildViews() {
  const sg = $('#camSeg'); if (sg._k === S.mode) return; sg._k = S.mode;
  sg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  sg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
function viewsFor(v) { buildViews(); const L = VIEWS[S.mode].map(x => x[0]); v = v || S.view; if (!L.includes(v)) v = L[0]; go(v); }
// Lage der Kamera zum Flugzeug; x zeigt in Flugrichtung (dreht mit dem Kurs mit). Im Cockpit sitzt sie im Flugzeug.
function camPose(id) {
  const f = Math.max(phone() ? 1.12 : 1, 1.25 / Math.max(0.5, camera.aspect)), far = (t, c) => ({ t, p: t.clone().add(c.clone().sub(t).multiplyScalar(f)) });
  if (id === 'seat') { const p = PW(3.05, 4.78, -0.5); return { t: p.clone().add(V(0.6, -0.12, 0.03)), p }; }
  if (id === 'path') { const d = PATH.dist; return { t: V(0, 0, 0), p: V(-d * 0.16, d * 0.13, d * 0.98) }; }
  if (S.mode === 'cmp') return id === 'side' ? far(V(0, -2, 0), V(-22, 20, 205)) : far(V(0, -1, 0), V(-176, 38, 0));
  if (id === 'side') return far(V(4, 0, 0), V(-8, 8, S.show === 'energy' ? 108 : 122)); if (id === 'ahead') return far(V(0, 0, 0), V(80, 10, 44)); return far(V(0, 1, 0), V(-92, 20, 0));
}
// Bild verschieben, damit das Flugzeug zwischen Sidestick (unten links) und PFD (oben rechts) frei steht: Anteile, x nach links, y nach oben
const SHIFT = { behind: [0.05, 0.02], side: [0.09, 0.04], ahead: [0.05, 0.05], seat: [0.1, 0], path: [0.14, -0.02] }, SHIFTP = { behind: [0.13, 0.05], side: [0.15, 0.06], ahead: [0.13, 0.06], seat: [0.1, 0.02], path: [0.02, -0.12] }, SHIFTC = { path: [0.0, -0.12], behind: [-0.05, -0.1], side: [-0.02, -0.12] };
let shX = 0, shY = 0, tw = null, camFix = null;
function shiftView(dt) { const q = (S.mode === 'cmp' ? SHIFTC : phone() ? SHIFTP : SHIFT)[S.view] || [0, 0], e = dt ? 1 - Math.exp(-dt / 0.25) : 1; shX += (q[0] - shX) * e; shY += (q[1] - shY) * e; const w = stage.clientWidth, h = stage.clientHeight; if (w && h) camera.setViewOffset(w, h, shX * w, shY * h, w, h); }
const rotY = (v, a) => v.applyAxisAngle(YUP, a), _iv = new T.Matrix4();
function go(id, instant) {
  const was = S._v; S.view = id; S._v = id; const seat = id === 'seat', path = id === 'path', cut = instant || was === undefined || (was !== id && (path || was === 'path' || seat || was === 'seat')) || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (path) PATH.bounds(0); const c = camPose(id); if (!seat && !path && S.mode === 'fly') { rotY(c.p, -PSIC); rotY(c.t, -PSIC); }
  camFix = seat; inside(seat); controls.minDistance = seat ? 0.05 : path ? 300 : 26; controls.maxDistance = seat ? 1.4 : path ? 26000 : 700; camera.fov = seat ? 50 : 40; camera.near = seat ? 0.03 : path ? 8 : 1.2; camera.updateProjectionMatrix(); setPx();
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); if (S.mode === 'fly') $('#stick').hidden = $('#lev').hidden = true; if (SIMS.length) syncUi(); uiDirty = true; PATH.show(path); PATH.dirty();
  if (cut) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; shiftView(0); return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 900 };
}
function turnCam(d) { if (Math.abs(d) < 1e-7) return; rotY(camera.position, -d); rotY(controls.target, -d); if (tw) [tw.p0, tw.t0, tw.p1, tw.t1].forEach(v => rotY(v, -d)); }

/* ---------- Flugzeuge aufstellen ---------- */
const SLOT = [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)], wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const trackOf = s => Math.hypot(s.v[0], s.v[2]) > 30 ? Math.atan2(s.v[2], s.v[0]) : (s.trk || 0);
function placeAll(now, dt) {
  const s = cur(), path = S.view === 'path'; SIMS.forEach(q => { q.trk = trackOf(q); });
  TWINS.forEach(g => { if (g) g.visible = false; }); ACP.visible = !path;
  if (path) {
    const k = PATH.bounds(dt); if (!tw) camera.position.multiplyScalar(k); WPOS.copy(PATH.c); PATH.draw(now); trail.visible = false; drawAero(s, false); aFin.visible = false; limArc.visible = false; placeWorld(false); return;
  }
  if (S.mode === 'fly') {
    if (camReset) { if (!camFix) turnCam(-PSIC); PSIC = 0; camReset = false; }
    const d = wrap(s.trk - PSIC) * (1 - Math.exp(-dt / 0.35)); PSIC += d; if (!camFix) turnCam(d);
    WPOS.set(s.pos[0], s.pos[1], s.pos[2]); placePlane(s, 0, 0, 0, 0, now); ACP.updateMatrixWorld(true); if (S.view === 'seat') liveCockpit(s, now);
    drawTrail(s, (S.view === 'side' || S.view === 'ahead') && S.who !== 'pose'); drawAero(s, S.view === 'side' || S.view === 'behind' && S.show === 'lift'); drawLimits(s); placeWorld(false); return;
  }
  // Vergleich: nebeneinander, Höhenunterschiede gestaucht, Kurven herausgenommen
  camReset = false; PSIC = 0; trail.visible = false; drawAero(s, false); aFin.visible = false; limArc.visible = false; const mid = SIMS.reduce((a, q) => a + q.pos[1], 0) / SIMS.length; WPOS.set(s.dist, mid, 0);
  SIMS.forEach((q, i) => {
    const k = i - (SIMS.length - 1) / 2, side = S.view === 'side', y = 26 * Math.tanh((q.pos[1] - mid) / 220), x = side ? -k * 62 : 0, z = side ? k * 8 : k * 50; SLOT[i].set(x, y, z);
    if (i === 0) { placePlane(q, x, y, z, q.trk, now); ACP.updateMatrixWorld(true); } else placeTwin(i, q, x, y, z, q.trk);
  });
  placeWorld(false);
}

/* ---------- Beschriftungen ---------- */
const inFly = v => () => S.mode === 'fly' && (!v || v.includes(S.view));
const LA = label('Angle of attack', '', '#16a34a', () => TIP.aoa, () => wedge.visible, 1);
label('Flight path', '', '#ff4fa3', () => TIP.path, () => wedge.visible, 2); label('Nose', '', '#8796ab', () => TIP.nose, () => wedge.visible, 4);
const LL = label('Lift', '', '#1d6fe0', () => TIP.lift, () => aLift.visible, 3); label('Weight', '1 g', '#334155', () => TIP.wgt, () => aWgt.visible, 5);
const LF = label('Fin load', '', '#e0364b', () => TIP.fin, () => aFin.visible, 1);
const keep = o => { o.d.setAttribute('data-ar-keep', ''); return o; };
const LU = keep(label('25° up', '', '#16a34a', () => TIP.limU, () => limArc.visible, 1)), LD = keep(label('10° down', '', '#16a34a', () => TIP.limD, () => limArc.visible, 1));
const LS_ = keep(label('Start', '', '#ffffff', () => PATH.start.clone().add(V(0, PATH.dist * 0.035, 0)), () => S.view === 'path', 2)), LW = keep(label('Lowest', '', '#ffd43b', () => PATH.low.clone().add(V(0, -PATH.dist * 0.005, 0)), () => S.view === 'path' && S.mode === 'fly' && lostFt(LOGS[0]) > 150, 1));
const LC = [0, 1, 2].map(i => keep(label('', '', TCOL[i], () => S.view === 'path' ? PATH.end[i] : SLOT[i].clone().add(V(0, 11, 0)), () => S.mode === 'cmp' && !!SIMS[i], 1)));
function updTexts(s) {
  setLabel(LA, 'Angle of attack', degS(s.a)); LA.d.style.setProperty('--c', s.a > s.cf.sw * DEG ? SC.warn : SC.ok); setLabel(LL, 'Lift', gS(s.n)); setLabel(LF, 'Fin load', Math.round(Math.abs(s.fin) * 100) + ' %');
  setLabel(LU, S.view === 'side' ? '25° up' : '45°'); setLabel(LD, S.view === 'side' ? '10° down' : '45°'); const L = LOGS[0]; setLabel(LS_, 'Start', fmt(L.h0 / FT) + ' ft'); setLabel(LW, 'Lowest', fmt(Math.round(L.hMin / FT / 10) * 10) + ' ft');
  if (S.mode === 'cmp') SIMS.forEach((q, i) => setLabel(LC[i], TECH[CMP[S.cmp].t[i]]));
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call'), STEPN = ['', 'Confirm', 'Disconnect', 'Pitch', 'Roll', 'Thrust', 'Recover'];
function callOf(s) {
  if (S.phase === 'ask') return null;
  if (S.mode === 'cmp') return S.phase === 'done' ? ['blue', 'Result', LOGS.map(L => L.rec ? fmt(Math.max(0, lostFt(L))) + ' ft' : 'not recovered').join(' · ')] : null;
  if (S.who === 'pose') { if (PR.on && PR.kind === 'att' && !PR.a2) return ['blue', 'Practice', 'What do you see?']; const t = s.th / DEG, b = Math.abs(s.ph / DEG); return t > 25 ? ['red', 'Upset', 'Pitch ' + degS(s.th) + ': nose high'] : t < -10 ? ['red', 'Upset', 'Pitch ' + degS(s.th) + ': nose low'] : b > 45 ? ['red', 'Upset', 'Bank ' + Math.round(b) + '°'] : s.a > s.cf.sw * DEG ? ['red', 'Upset', 'Speed too low: stall warning'] : ['green', 'Normal', 'Inside the limits']; }
  if (S.who === 'run') return S.run.startsWith('rud') || S.run === 'ail' ? [Math.abs(s.fin) > 1 ? 'red' : Math.abs(s.fin) > 0.67 ? 'amber' : 'green', 'Fin', Math.abs(s.fin) > 1 ? 'Beyond the ultimate load' : S.run === 'ail' ? 'Rolling with ailerons' : 'Fin load'] : S.run === 'push' ? ['blue', 'Load factor', gS(s.n)] : ['green', 'Normal law', Math.abs(s.ph) > 60 * DEG ? 'Bank protection: 67°' : 'Full right stick'];
  const L = LOGS[0], P = S.who === 'user' ? SHADOW : PIL[0];
  if (S.phase === 'done') return L.crash ? ['red', 'End', 'Too low. Not recovered'] : L.rec ? ['green', 'Recovered', lostFt(L) > 40 ? fmt(lostFt(L)) + ' ft lost' : 'No height lost'] : ['red', 'End', 'Not recovered'];
  if (S.scn === 'wake' && S.t < 1.4) return ['green', 'Normal', 'Following a heavy aircraft']; if (S.scn === 'wake' && S.t < 3) return ['amber', 'Upset', 'Wake vortex!'];
  if (S.who === 'demo' && S.tech === 'none') return [s.a > s.cf.sw * DEG ? 'red' : 'amber', 'No reaction', s.a > s.cf.sw * DEG ? 'Stall warning' : 'Nobody corrects'];
  if (!P || S.who === 'user' && !S.coach) return null; const k = P.step || 1, bad = S.who === 'demo' && S.tech !== 'ok' && /Holding|Pulling|only|while|Half/.test(P.say || ''); return [bad ? 'red' : k === 1 || k === 2 ? 'amber' : k === 6 ? 'green' : 'blue', STEPN[k], P.say || ''];
}
let callT = 0;
function updCall(now) { const k = callOf(cur()), key = k ? k.join('|') : ''; if (callEl._k === key || now - callT < 380 && callEl._k && S.phase === 'fly' && S.who !== 'pose') return; callT = now; callEl._k = key; callEl.className = k ? 'on ' + k[0] : ''; callEl.innerHTML = k ? `<small>${k[1]}</small><b>${k[2]}</b>` : ''; }

/* ---------- Schubhebel, Störklappen, Trimmung, Autothrust ---------- */
const levPad = $('#levPad'); let levDrag = false;
const levFrom = e => { const b = levPad.getBoundingClientRect(); ST.lever = clamp(1 - (e.clientY - b.top - 12) / (b.height - 24), 0, 1); if (ST.lever < 0.04) ST.lever = 0; if (ST.lever > 0.96) ST.lever = 1; uiDirty = true; };
levPad.addEventListener('pointerdown', e => { takeOver(); if (!userFly()) return; levDrag = true; try { levPad.setPointerCapture(e.pointerId); } catch (x) {} levFrom(e); e.preventDefault(); });
levPad.addEventListener('pointermove', e => { if (levDrag) levFrom(e); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) levPad.addEventListener(n, () => { levDrag = false; });
levPad.addEventListener('keydown', e => { const d = { ArrowUp: 0.1, ArrowDown: -0.1, PageUp: 0.3, PageDown: -0.3 }[e.key]; if (!d) return; takeOver(); if (!userFly()) return; ST.lever = clamp((ST.lever === null ? cur().lever : ST.lever) + d, 0, 1); e.preventDefault(); e.stopPropagation(); });
$('#sbBtn').addEventListener('click', () => { takeOver(); if (userFly()) { ST.sb = ST.sb ? 0 : 1; uiDirty = true; } });
$('#athrBtn').addEventListener('click', () => { takeOver(); if (userFly() && S.phase !== 'ask') { const s = cur(); if (s.athr) { ST.lever = clamp(s.lever, 0, 1); s.athr = false; s.thrMode = 'man'; } uiDirty = true; } });
function levUi(s) { $('#levKnob').style.bottom = `calc(${(s.lever * 100).toFixed(1)}% - ${(s.lever * 24).toFixed(1)}px)`; $('#levKnob').textContent = s.lever > 0.96 ? 'TOGA' : s.lever < 0.03 ? 'IDLE' : Math.round(s.lever * 100); }

/* ---------- Menü ---------- */
$('#flyPick').innerHTML = Object.keys(SCN).filter(k => k !== 'free').map(k => `<button type="button" data-k="${k}">${SCN[k].n}<small>${SCN[k].s}</small></button>`).join('');
$$('#flyPick [data-k]').forEach(b => b.addEventListener('click', () => { if (S.who === 'demo' && S.mode === 'fly' && S.flyTab !== 'user') demo(b.dataset.k, 'ok'); else hand(b.dataset.k); viewsFor(S.who === 'user' && S.view === 'path' ? 'behind' : ''); }));
$$('#whoSeg [data-w]').forEach(b => b.addEventListener('click', () => { S.flyTab = b.dataset.w; const k = S.scn === 'free' ? 'low' : S.scn; if (S.flyTab === 'user') hand(k); else demo(k, 'ok'); }));
$('#coachBtn').addEventListener('change', e => { S.coach = e.target.checked; uiDirty = true; });
$('#cmpPick').innerHTML = Object.keys(CMP).map(k => `<button type="button" data-k="${k}">${CMP[k].n}<small>${CMP[k].t.slice(1).map(t => TECH[t]).join(' · ')}</small></button>`).join('');
$$('#cmpPick [data-k]').forEach(b => b.addEventListener('click', () => { compare(b.dataset.k); viewsFor(); }));
const QS = [['h', 'Height'], ['kt', 'Speed'], ['a', 'AoA'], ['n', 'g'], ['th', 'Pitch'], ['ph', 'Bank']];
$$('.qseg').forEach(g => { g.innerHTML = QS.map(([k, n]) => `<button type="button" data-q="${k}">${n}</button>`).join(''); g.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { S.q = b.dataset.q; lastPanel = 0; syncUi(); })); });
$$('#prSeg [data-k]').forEach(b => b.addEventListener('click', () => { PR.kind = b.dataset.k; if (PR.kind === 'att') prNew(); else { PR.on = false; prDraw(); } }));
$('#ask').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) answer(b.dataset.c); });
function cmpTable() {
  const T_ = CMP[S.cmp].t, row = (n, f, bad) => `<tr><td>${n}</td>${SIMS.map((s, i) => `<td class="${bad && bad(LOGS[i], s) ? 'bad' : ''}">${f(LOGS[i], s)}</td>`).join('')}</tr>`;
  return `<tr><td></td>${T_.map((t, i) => `<th style="--c:${TCOL[i]}"><i></i></th>`).join('')}</tr>` + row('Height lost', L => fmt(Math.max(0, lostFt(L))), L => L.crash) + row('Speed', (L, s) => Math.round(s.kt) + ' kt', (L, s) => s.kt > vmoAt(s.pos[1]) + 3) + row('AoA', (L, s) => degS(s.a), (L, s) => s.a > s.cf.sw * DEG) +
    (S.cmp === 'inv' ? row('Rolling g', L => L.rollG.toFixed(1), L => L.rollG > 1.67) : row('Max g', L => L.nMax.toFixed(1), L => L.nMax > 2.55)) + row('Stalled', L => Math.round(L.stallT) + ' s', L => L.second || L.stallT > 8);
}
function resHtml() {
  if (!res) return S.mode === 'fly' && S.who === 'user' && S.phase === 'ask' ? '<p class="note">Name the situation with the buttons in the picture. The flight starts with the right call.</p>' : '';
  return `<div class="verdict" style="--c:${res.ok ? 'var(--ar-good)' : res.rec ? '#b45309' : 'var(--ar-bad)'}"><b>${res.ok ? 'Well done' : res.rec ? 'Recovered, with something to improve' : 'Not recovered'}</b><ul class="chk">${res.list.map(([k, t]) => `<li class="${k ? 'y' : 'n'}">${t}</li>`).join('')}</ul></div><div class="runs"><button type="button" class="btn prim" data-r="again">Fly again</button><button type="button" class="btn" data-r="path">See the path</button><button type="button" class="btn wide1" data-r="demo">Show me how</button></div>`;
}
$('#resBox').addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (!b) return; const r = b.dataset.r; if (r === 'path') { go('path'); return; } if (r === 'again') hand(S.scn); else { S.flyTab = 'demo'; demo(S.scn, 'ok'); } viewsFor(S.view === 'path' ? 'behind' : S.view); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.phase === 'ask' || S.who === 'pose' && S.mode === 'fly') return; if (!S.play && S.phase === 'done') { replay(); return; } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', replay); $('#slowBtn').addEventListener('click', () => { S.slow = S.slow === 1 ? 0.5 : 1; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  const press = (sel, k, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[k]) === String(v))), fly = S.mode === 'fly', usr = userFly();
  buildViews(); press('#flyPick [data-k]', 'k', fly ? S.scn : ''); press('#cmpPick [data-k]', 'k', fly ? '' : S.cmp); press('.qseg [data-q]', 'q', S.q); press('#camSeg [data-v]', 'v', S.view); press('#whoSeg [data-w]', 'w', usr ? 'user' : 'demo'); $('#coachBtn').checked = S.coach;
  const pb = $('#playBtn'); pb.innerHTML = S.play && S.phase !== 'ask' ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); pb.disabled = S.phase === 'ask' || fly && S.who === 'pose'; $('#slowBtn').textContent = S.slow === 1 ? '1×' : '½×'; $('#slowBtn').setAttribute('aria-pressed', S.slow !== 1);
  const ask = S.phase === 'ask' && usr; document.body.classList.toggle('asking', ask); $('#ask').hidden = !ask; if (ask) setOut('#ask', `<p>${askMsg || 'What do you call?'}</p><div>${CALLS.map(([k, n]) => `<button type="button" data-c="${k}">${n}</button>`).join('')}</div>`);
  const ctl = fly && !ask && S.who !== 'pose'; $('#pfd').hidden = !fly; $('#cmp').hidden = fly; $('#stick').hidden = !ctl || S.view === 'path' && (!usr || S.phase === 'done'); $('#lev').hidden = $('#stick').hidden || S.who === 'run'; $('#trim').hidden = !(ctl && S.scn === 'hightrim' && S.who !== 'run'); $('#pedBox').hidden = !(ctl && S.who === 'run' && S.run.startsWith('rud'));
  setOut('#resBox', resHtml()); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
$('#specs').innerHTML = [['25° / −10°', 'Pitch limits of an upset'], ['45°', 'Bank limit of an upset'], ['60°', 'Bank to lower the nose, at most'], ['+2.5 / −1 g', 'Limit load, clean'], ['+2 / 0 g', 'Slats or flaps out'], ['1.67 g', 'Limit load while rolling'], ['350 kt / M .82', 'VMO / MMO of the A321neo'], ['√n', 'Stall speed with load']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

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
// Im Cockpit rechnet die Kamera im Rahmen des Flugzeugs; nur zum Zeichnen wird sie in die Welt gestellt
function camIn(fn) { if (!camFix) return fn(); const p = camera.position.clone(), q = camera.quaternion.clone(); camera.position.applyMatrix4(ACP.matrixWorld); camera.quaternion.premultiply(ACP.quaternion); camera.updateMatrixWorld(true); const r = fn(); camera.position.copy(p); camera.quaternion.copy(q); camera.updateMatrixWorld(true); return r; }
let last = performance.now(), lastUi = 0;
function frame(now, dt) {
  advance(dt); placeAll(now, dt); const s = cur();
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  if (!camFix && camera.position.y < 3 - WPOS.y) camera.position.y = 3 - WPOS.y;
  shiftView(dt);
  if (now - lastUi > 80 || uiDirty) {
    lastUi = now; uiDirty = false; updTexts(s); if (S.mode === 'fly') { drawPfd(s, now); setOut('#sub', subHtml(s)); } else setOut('#cmpTab', cmpTable());
    levUi(s); $('#sbBtn').setAttribute('aria-pressed', s.sb > 0.4); $('#athrBtn').setAttribute('aria-pressed', !s.athr); $('#athrBtn').textContent = s.athr ? 'A/THR off' : 'A/THR is off'; $('#athrBtn').classList.toggle('hot', userFly() && s.athr && S.phase === 'fly');
    if (!$('#trim').hidden) { const tn = userFly() ? ST.trim : PIL[0].trim || 0; $$('#trim [data-t]').forEach(b => b.classList.toggle('on', +b.dataset.t.split(':')[1] * tn > 0)); }
    if (!$('#pedBox').hidden) { $('#pedL').style.height = 24 + Math.max(0, -s.ped) * 40 + 'px'; $('#pedR').style.height = 24 + Math.max(0, s.ped) * 40 + 'px'; $('#pedL').classList.toggle('on', s.ped < -0.1); $('#pedR').classList.toggle('on', s.ped > 0.1); }
    setOut('#tOut', Math.floor(S.t) + ' s'); setOut('#stickCap', userFly() ? 'Drag the stick' : S.who === 'demo' ? 'Drag to take over' : '');
  }
  if (now - lastPanel > 180) { lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden; if (vis('fly') && S.mode === 'fly') drawChart($('#flyCv'), SIMS, S.q); if (vis('cmp') && S.mode === 'cmp') drawChart($('#cmpCv'), SIMS, S.q); }
  if (!$('#stick').hidden) stickUi(); camIn(() => { renderer.render(scene, camera); updLabels(); }); updCall(now);
}
function tick(now) { if (!window.__stop) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Los ---------- */
applyTheme(); demo('low', 'ok'); buildLessons();
function onTab(n) {
  if (n !== 'practice') PR.on = false; if (!SIMS.length) return;
  if (n === 'cmp' && S.mode !== 'cmp') { S.show = ''; compare('low'); viewsFor('path'); }
  else if (n === 'fly' && (S.mode !== 'fly' || S.who !== 'user' && S.flyTab !== 'demo' || S.who === 'pose' || S.who === 'run' || S.scn === 'free')) { S.show = ''; if (S.flyTab === 'demo') demo('low', 'ok'); else hand('low'); viewsFor('behind'); }
  else if (n === 'practice') { S.show = ''; if (PR.kind === 'att') { if (!PR.st || !PR.a2) prNew(); else { PR.on = true; prDraw(); } viewsFor('behind'); } else prDraw(); }
  syncUi();
}
Rahmen.init({ onTab, onLayout: resize }); resize(); viewsFor('behind'); go('behind', true); syncUi();
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
