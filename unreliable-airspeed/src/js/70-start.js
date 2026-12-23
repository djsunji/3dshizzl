// Start: Kameras, Schubhebel, Beschriftungen, Ansage, Menü, Schlussblatt, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0, camReset = true, PSIC = 0;
function setOut(id, v) { const e = $(id); if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }

/* ---------- Kameras ---------- */
const VIEWS = {
  fly: [['behind', 'From behind', 'Behind'], ['side', 'From the side', 'Side'], ['nose', 'At the probes', 'Probes'], ['seat', "Captain's seat", 'Seat'], ['path', 'Flight path', 'Path']],
  cmp: [['path', 'Flight paths', 'Paths'], ['behind', 'From behind', 'Behind']],
  bench: [['probe', 'Cut-open probe', 'Probe'], ['nose', 'At the nose', 'Nose'], ['seat', "Captain's seat", 'Seat']],
};
const phone = isPhone;
function buildViews() {
  const sg = $('#camSeg'); if (sg._k === S.mode) return; sg._k = S.mode;
  sg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  sg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
function viewsFor(v) { buildViews(); const L = VIEWS[S.mode].map(x => x[0]); v = v || S.view; if (!L.includes(v)) v = L[0]; go(v); }
// Lage der Kamera zum Flugzeug; x zeigt in Flugrichtung (dreht mit dem Kurs mit). Im Cockpit sitzt sie im Flugzeug.
const BIGAT = PW(-1.2, 2.2, -5.2);
function camPose(id) {
  const as = Math.max(0.5, camera.aspect), f = Math.max(phone() ? 1.12 : 1, 1.25 / as), far = (t, c, k) => ({ t, p: t.clone().add(c.clone().sub(t).multiplyScalar(k || f)) });
  if (id === 'seat') { const p = PW(3.05, 4.78, -0.5); return { t: p.clone().add(V(0.6, -0.12, 0.03)), p }; }
  if (id === 'path') { const d = PATH.dist; return { t: V(0, 0, 0), p: V(-d * 0.16, d * 0.13, d * 0.98) }; }
  if (id === 'probe') return far(BIGAT.clone().add(V(-0.5, 0.95, 0)), BIGAT.clone().add(V(1.6, 1.5, -10.2)), phone() ? 1.18 : Math.max(1, 1.5 / as));
  if (id === 'nose') return far(PW(3.6, 3.0, 0), PW(-1.5, 2.3, -9.5), phone() ? 1.0 : Math.max(1, 1.35 / as));
  if (S.mode === 'cmp') return far(V(0, -1, 0), V(-150, 34, 0));
  if (id === 'side') return far(V(4, 0, 0), V(-8, 8, 116)); return far(V(0, 1, 0), V(-92, 20, 0));
}
// Bild verschieben, damit das Flugzeug zwischen Sidestick (unten links) und PFD (oben rechts) frei steht: Anteile, x nach links, y nach oben
const SHIFT = { behind: [0.05, 0.02], side: [0.09, 0.04], nose: [0.12, 0], probe: [0.13, 0.02], seat: [0.1, 0], path: [0.17, -0.02] }, SHIFTP = { behind: [0.13, 0.05], side: [0.15, 0.06], nose: [0.05, -0.07], probe: [0.02, -0.1], seat: [0.1, 0.02], path: [0.15, -0.12] }, SHIFTC = { path: [0.0, -0.12], behind: [-0.03, -0.08] };
let shX = 0, shY = 0, tw = null, camFix = null;
function shiftView(dt) { const q = (S.mode === 'cmp' ? SHIFTC : phone() ? SHIFTP : SHIFT)[S.view] || [0, 0], e = dt ? 1 - Math.exp(-dt / 0.25) : 1; shX += (q[0] - shX) * e; shY += (q[1] - shY) * e; const w = stage.clientWidth, h = stage.clientHeight; if (w && h) camera.setViewOffset(w, h, shX * w, shY * h, w, h); }
const rotY = (v, a) => v.applyAxisAngle(YUP, a), _iv = new T.Matrix4();
function go(id, instant) {
  const was = S._v; S.view = id; S._v = id; const seat = id === 'seat', path = id === 'path', cut = instant || was === undefined || (was !== id && [id, was].some(v => v === 'path' || v === 'seat' || v === 'probe' || v === 'nose')) || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (path) PATH.bounds(0); const c = camPose(id); if (!seat && !path && S.mode !== 'cmp') { rotY(c.p, -PSIC); rotY(c.t, -PSIC); }
  camFix = seat; inside(seat); const near_ = id === 'nose' || id === 'probe'; controls.minDistance = seat ? 0.05 : path ? 300 : near_ ? 1.6 : 26; controls.maxDistance = seat ? 1.4 : path ? 26000 : near_ ? 60 : 700; camera.fov = seat ? 50 : 40; camera.near = seat ? 0.03 : path ? 8 : near_ ? 0.3 : 1.2; camera.updateProjectionMatrix(); setPx();
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); if (SIMS.length) syncUi(); uiDirty = true; PATH.show(path); PATH.dirty();
  if (cut) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; shiftView(0); return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 900 };
}
function turnCam(d) { if (Math.abs(d) < 1e-7) return; rotY(camera.position, -d); rotY(controls.target, -d); if (tw) [tw.p0, tw.t0, tw.p1, tw.t1].forEach(v => rotY(v, -d)); }

/* ---------- Flugzeuge aufstellen ---------- */
// Wolken neben die Flugbahn rücken; im Bild der ganzen Bahn würden sie die Linie verdecken
CU.list.forEach(c => { if (Math.abs(c.z) < 1900) c.z += (c.z < 0 ? -1 : 1) * 1900; }); let cloudOn = true;
const SLOT = [V(0, 0, 0), V(0, 0, 0)], wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const trackOf = s => Math.hypot(s.v[0], s.v[2]) > 30 ? Math.atan2(s.v[2], s.v[0]) : (s.trk || 0);
function placeAll(now, dt) {
  const s = cur(), path = S.view === 'path', C = SCN[S.scn], rwy = !!C.roll; SIMS.forEach(q => { q.trk = trackOf(q); }); RWX = 0;
  if (cloudOn === path) { cloudOn = !path; CU.show(cloudOn); }
  TWINS.forEach(g => { if (g) g.visible = false; }); ACP.visible = !path; NET.G.visible = S.view === 'nose'; BIG.G.visible = S.view === 'probe';
  if (path) { const k = PATH.bounds(dt); if (!tw) camera.position.multiplyScalar(k); WPOS.copy(PATH.c); PATH.draw(now); trail.visible = false; drawAero(s, false); placeWorld(rwy); return; }
  if (S.mode !== 'cmp') {
    if (camReset) { if (!camFix) turnCam(-PSIC); PSIC = 0; camReset = false; }
    const d = wrap(s.trk - PSIC) * (1 - Math.exp(-dt / 0.35)); PSIC += d; if (!camFix) turnCam(d);
    WPOS.set(s.pos[0], s.pos[1], s.pos[2]); placePlane(s, 0, 0, 0, 0, now); ACP.updateMatrixWorld(true); decoStep(s.air); if (S.view === 'nose' || S.view === 'probe') flagStep(now); if (S.view === 'seat') liveCockpit(s, now); if (NET.G.visible) NET.draw(s.air, now); if (BIG.G.visible) { BIG.G.position.copy(BIGAT); BIG.draw(s, now, S.play ? dt : 0); }
    drawTrail(s, S.view === 'side' && !s.roll); drawAero(s, S.view === 'side' && !s.roll && (s.a > s.cf.sw * 0.7 * DEG || S.tech === 'auto')); placeWorld(rwy); return;
  }
  camReset = false; PSIC = 0; trail.visible = false; drawAero(s, false); const mid = SIMS.reduce((a, q) => a + q.pos[1], 0) / SIMS.length; WPOS.set(s.pos[0], mid, 0);
  SIMS.forEach((q, i) => { const y = 24 * Math.tanh((q.pos[1] - mid) / 500), z = (i - 0.5) * 52; SLOT[i].set(0, y, z); if (i === 0) { placePlane(q, 0, y, z, q.trk, now); ACP.updateMatrixWorld(true); decoStep(q.air); } else placeTwin(i, q, 0, y, z, q.trk); }); placeWorld(rwy);
}

/* ---------- Beschriftungen ---------- */
const keep = o => { o.d.setAttribute('data-ar-keep', ''); return o; };
const LA = label('Angle of attack', '', '#16a34a', () => TIP.aoa, () => wedge.visible, 1);
label('Flight path', '', '#ff4fa3', () => TIP.path, () => wedge.visible, 2); label('Nose', '', '#8796ab', () => TIP.nose, () => wedge.visible, 4);
const LSRC = SRC.map((q, i) => label(q.n, q.adr, q.c, () => ACP.localToWorld(PITOT[i].p.clone().addScaledVector(PITOT[i].n, 0.1).add(V([0.1, 1.5, -1.5][i], [-0.8, -0.25, -0.75][i], 0))), () => S.view === 'nose', 1));
label('Static ports', 'one pair per system', '#5aa9ff', () => ACP.localToWorld(STATP[0][0].p.clone().add(V(0, 0.15, 0))), () => S.view === 'nose', 3); label('Angle of attack vane', 'needs no pitot pressure', '#16a34a', () => ACP.localToWorld(AOAV[0].p.clone().add(V(-0.1, 0.1, 0))), () => S.view === 'nose', 4);
const big = v => () => BIG.G.position.clone().add(v), onBig = () => S.view === 'probe';
const LIN = label('Opening', 'total pressure', '#ff5a3c', big(BIG.tip.mouth), onBig, 2); label('Drain hole', '', '#2bb3c0', big(BIG.tip.drain), onBig, 1); label('Heater', '', '#ff9a3d', big(BIG.tip.heat), onBig, 3); label('Static port', '', '#2f7de1', big(BIG.tip.stat), onBig, 1);
const LS_ = keep(label('Start', '', '#ffffff', () => PATH.start.clone().add(V(0, PATH.dist * 0.035, 0)), () => S.view === 'path' && !SCN[S.scn].roll, 3)), LI = keep(label('Shown by the altimeter', '', SRC[0].c, () => PATH.ind.clone().add(V(0, PATH.dist * 0.012, 0)), () => S.view === 'path' && PATH.indOn, 1));
const LC = [0, 1].map(i => keep(label('', '', TCOL[i], () => S.view === 'path' ? (i ? PATH.end[i].clone().add(V(0, -PATH.dist * 0.035, 0)) : PATH.end[i]) : SLOT[i].clone().add(V(0, 11, 0)), () => S.mode === 'cmp' && !!SIMS[i], 1)));
function updTexts(s) {
  setLabel(LA, 'Angle of attack', degS(s.a)); LA.d.style.setProperty('--c', s.a > s.cf.sw * DEG ? SC.warn : SC.ok); const L = LOGS[0]; setLabel(LS_, 'Start', fmt(L.h0 / FT) + ' ft'); setLabel(LI, 'Shown by the altimeter', fmt(Math.round(s.air.sys[0].h / FT / 10) * 10) + ' ft');
  const st = { ok: 'total pressure', drain: 'closed by ice', all: 'closed by ice', ice: 'full of crystals', cover: 'cover on' }[s.air.sys[0].pit]; setLabel(LIN, 'Opening', st); LSRC.forEach((o, i) => { const y = s.air.sys[i]; setLabel(o, SRC[i].n, y.flag ? 'no speed' : Math.round(y.kt) + ' kt'); });
  if (S.mode === 'cmp') SIMS.forEach((q, i) => setLabel(LC[i], TECH[PIL[i].tech]));
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call'), STEPN = ['', 'Recognise', 'Disconnect', 'Fly', 'Level', 'Compare', 'Decide', 'Mistake'];
function callOf(s) {
  if (S.phase === 'ask' || S.calm) return null; const L = LOGS[0], C = SCN[S.scn];
  if (S.mode === 'bench') { const y = s.air.sys[0], d = y.kt - s.kt, B = S.bench; return B.pit === 'ok' && B.st === 'ok' ? ['green', 'Shown', 'Correct'] : y.flag ? ['red', 'Shown', 'No speed at all'] : Math.abs(d) < 6 ? ['blue', 'Shown', 'Not wrong yet: climb, descend, change speed'] : ['red', 'Shown', Math.round(Math.abs(d)) + ' kt too ' + (d > 0 ? 'fast' : 'slow')]; }
  if (S.who === 'pp') { const st = S.t > 8 && Math.abs(s.vd) < 0.06; return [st ? 'green' : 'blue', 'Pitch and thrust', st ? (S.truth ? `Settled at ${Math.round(s.kt)} kt` : 'Speed has settled') : 'Speed is settling …']; }
  if (S.phase === 'done') return S.mode === 'cmp' ? ['blue', 'Result', SCN[S.scn].roll ? 'Stopped, and airborne without speed' : LOGS.map((l, i) => ['By the book: ', 'Mistake: '][i] + (l.crash ? 'crash' : l.stallT > 1 ? 'stall' : l.over > 3 ? 'too fast' : l.rec ? 'safe' : 'too slow')).join(' · ')] : L.crash ? ['red', 'End', 'Flew into the ground'] : L.stop ? ['green', 'End', 'Stopped on the runway'] : L.stallT > 1 ? ['red', 'End', `Stalled at ${Math.round(s.kt)} kt real speed`] : L.over > 3 ? ['red', 'End', `${Math.round(L.over)} kt above VMO`] : L.rec ? ['green', 'End', 'Safe and level'] : ['amber', 'End', `Real speed ${Math.round(s.kt)} kt`];
  if (S.mode === 'cmp') return null; const P = S.who === 'user' ? SHADOW : PIL[0]; if (!P || S.who === 'user' && !S.coach || !P.say) return S.t < C.t0 + 4 && !C.roll ? ['green', 'Normal', C.auto.m === 'climb' ? 'Climbing at 250 kt' : C.auto.m === 'desc' ? 'Descending' : 'Level cruise'] : null;
  const k = P.step || 0; return [k === 7 ? 'red' : k === 1 || k === 2 ? 'amber' : k === 6 ? 'green' : 'blue', STEPN[k] || '', P.say];
}
let callT = 0;
function updCall(now) { const k = callOf(cur()), key = k ? k.join('|') : ''; if (callEl._k === key || now - callT < 380 && callEl._k && S.phase === 'fly' && S.mode !== 'bench') return; callT = now; callEl._k = key; callEl.className = k ? 'on ' + k[0] : ''; callEl.innerHTML = k ? `<small>${k[1]}</small><b>${k[2]}</b>` : ''; }

/* ---------- Schubhebel, Automatik ---------- */
const levPad = $('#levPad'); let levDrag = false; const levOk = () => userFly() && !cur().roll;
const levSet = v => { if (S.who === 'pp') { S.pp.n = v; $('#ppN').value = Math.round(v * 100); syncUi(); return; } ST.lever = v; uiDirty = true; };
const levFrom = e => { const b = levPad.getBoundingClientRect(); let v = clamp(1 - (e.clientY - b.top - 12) / (b.height - 24), 0, 1); if (v < 0.04) v = 0; if (v > 0.96) v = 1; if (Math.abs(v - CLB) < 0.025) v = CLB; levSet(v); };
levPad.addEventListener('pointerdown', e => { takeOver(); if (!levOk() && S.who !== 'pp') return; levDrag = true; try { levPad.setPointerCapture(e.pointerId); } catch (x) {} levFrom(e); e.preventDefault(); });
levPad.addEventListener('pointermove', e => { if (levDrag) levFrom(e); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) levPad.addEventListener(n, () => { levDrag = false; });
levPad.addEventListener('keydown', e => { const d = { ArrowUp: 0.05, ArrowDown: -0.05, PageUp: 0.2, PageDown: -0.2 }[e.key]; if (!d) return; takeOver(); if (!levOk() && S.who !== 'pp') return; levSet(clamp((ST.lever === null ? cur().lever : ST.lever) + d, 0, 1)); e.preventDefault(); e.stopPropagation(); });
$('#apBtn').addEventListener('click', apBtn); $('#stopBtn').addEventListener('click', () => rollBtn('stop')); $('#goBtn').addEventListener('click', () => rollBtn('go'));
function levUi(s) { $('#levKnob').style.bottom = `calc(${(s.lever * 100).toFixed(1)}% - ${(s.lever * 24).toFixed(1)}px)`; $('#levKnob').textContent = Math.round(n1Of(s.lever)); levPad.setAttribute('aria-valuenow', Math.round(s.lever * 100)); }

/* ---------- Menü ---------- */
const ids = Object.keys(SCN).filter(k => k !== 'free');
$('#flyPick').innerHTML = ids.map(k => `<button type="button" data-k="${k}">${SCN[k].n}<small>${SCN[k].s}</small></button>`).join('');
function flyStart(k) { const m = S.flyTab; S.calm = false; if (m === 'user') hand(k); else if (m === 'cmp') compare(k); else demo(k, m === 'bad' ? SCN[k].bad : okOf(k)); viewsFor(m === 'cmp' ? 'path' : S.view === 'path' && m === 'user' || S.view === 'probe' ? 'behind' : ''); }
$$('#flyPick [data-k]').forEach(b => b.addEventListener('click', () => flyStart(b.dataset.k)));
$$('#whoSeg [data-w]').forEach(b => b.addEventListener('click', () => { S.flyTab = b.dataset.w; flyStart(S.scn === 'free' ? 'climb' : S.scn); }));
$('#coachBtn').addEventListener('change', e => { S.coach = e.target.checked; uiDirty = true; }); $$('.truthBtn').forEach(b => b.addEventListener('change', e => { S.truth = e.target.checked; syncUi(); }));
const QS = [['kt', 'Speed'], ['h', 'Height'], ['th', 'Pitch'], ['a', 'AoA'], ['n1', 'N1']];
$$('.qseg').forEach(g => { g.innerHTML = QS.map(([k, n]) => `<button type="button" data-q="${k}">${n}</button>`).join(''); g.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { S.q = b.dataset.q; lastPanel = 0; syncUi(); })); });
// Prüfstand
$$('#pitPick [data-p]').forEach(b => b.addEventListener('click', () => { const v = S.view; bench(b.dataset.p, S.bench.st); viewsFor(v); })); $$('#stPick [data-p]').forEach(b => b.addEventListener('click', () => { const v = S.view; bench(S.bench.pit, b.dataset.p); viewsFor(v); }));
$$('#vvSeg [data-v]').forEach(b => b.addEventListener('click', () => { S.bench.vv = +b.dataset.v; S.play = true; syncUi(); })); $$('#accSeg [data-v]').forEach(b => b.addEventListener('click', () => { S.bench.acc = +b.dataset.v; S.play = true; syncUi(); }));
$('#benchNew').addEventListener('click', () => { S.mode = 'x'; bench('ok', 'ok'); viewsFor(''); });
// Pitch und Schub
$('#ppTh').addEventListener('input', e => { S.pp.th = +e.target.value; S.play = true; syncUi(); }); $('#ppN').addEventListener('input', e => { S.pp.n = +e.target.value / 100; S.play = true; syncUi(); });
$$('#ppFl [data-f]').forEach(b => b.addEventListener('click', () => { const f = +b.dataset.f, L = levelFor(f, vRef(f)); pp(Math.round(L.th * 10) / 10, Math.round(L.lever * 100) / 100, f); viewsFor(''); }));
$$('#prSeg [data-k]').forEach(b => b.addEventListener('click', () => { PR.kind = b.dataset.k; prDraw(); }));
$('#ask').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) answer(b.dataset.c); });
function cmpTable() {
  const row = (n, f, bad) => `<tr><td>${n}</td>${SIMS.map((s, i) => `<td class="${bad && bad(LOGS[i], s) ? 'bad' : ''}">${f(LOGS[i], s)}</td>`).join('')}</tr>`;
  return `<tr><td></td>${SIMS.map((t, i) => `<th style="--c:${TCOL[i]}">${i ? 'Mistake' : 'Book'}</th>`).join('')}</tr>` + row('Shown', (L, s) => s.air.sys[0].flag ? 'SPD' : Math.round(s.air.sys[0].kt) + ' kt') + row('Real', (L, s) => Math.round(s.kt) + ' kt', (L, s) => !s.roll && (s.kt > vmoAt(s.pos[1]) + 2 || s.a > s.cf.sw * DEG)) + row('Height', (L, s) => fmt(Math.round(Math.max(0, s.pos[1] - GH) / FT / 10) * 10), (L, s) => L.crash) + row('Pitch', (L, s) => degS(s.th)) + row('N1', (L, s) => Math.round(n1Of(s.lever)) + ' %') + row('Stall', L => Math.round(L.stallT) + ' s', L => L.stallT > 0.5);
}
function resHtml() {
  if (!res || S.mode !== 'fly' || S.who !== 'user') return '';
  return `<div class="verdict" style="--c:${res.ok ? 'var(--ar-good)' : res.rec ? '#b45309' : 'var(--ar-bad)'}"><b>${res.ok ? 'Well done' : res.rec ? 'Safe, with something to improve' : 'Not under control'}</b><ul class="chk">${res.list.map(([k, t]) => `<li class="${k ? 'y' : 'n'}">${t}</li>`).join('')}</ul></div><div class="runs"><button type="button" class="btn prim" data-r="again">Fly again</button><button type="button" class="btn" data-r="path">See the path</button><button type="button" class="btn wide1" data-r="demo">Show me how</button></div>`;
}
$('#resBox').addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (!b) return; const r = b.dataset.r; if (r === 'path') { go('path'); return; } if (r === 'again') hand(S.scn); else { S.flyTab = 'ok'; demo(S.scn); } viewsFor(S.view === 'path' ? 'behind' : S.view); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.phase === 'ask') return; if (!S.play && S.phase === 'done') { replay(); return; } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', replay); $('#slowBtn').addEventListener('click', () => { S.slow = S.slow === 1 ? 3 : S.slow === 3 ? 0.5 : 1; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  if (!SIMS.length) return; const s = cur(), press = (sel, k, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[k]) === String(v))), fly = S.mode === 'fly', usr = userFly(), P2 = S.who === 'pp' && fly, B = S.bench, C = SCN[S.scn];
  if (S.scn !== 'cruise') S.calm = false;
  buildViews(); press('#flyPick [data-k]', 'k', S.mode === 'bench' ? '' : S.scn); press('.qseg [data-q]', 'q', S.q); press('#camSeg [data-v]', 'v', S.view); press('#whoSeg [data-w]', 'w', S.mode === 'cmp' ? 'cmp' : usr ? 'user' : S.tech === okOf(S.scn) ? 'ok' : 'bad'); press('#pitPick [data-p]', 'p', B.pit); press('#stPick [data-p]', 'p', B.st); press('#vvSeg [data-v]', 'v', B.vv); press('#accSeg [data-v]', 'v', B.acc); press('#ppFl [data-f]', 'f', S.pp.ft); $('#coachBtn').checked = S.coach; $$('.truthBtn').forEach(b => { b.checked = S.truth; });
  const L = levelFor(S.pp.ft, vRef(S.pp.ft)); $('#ppTh').value = S.pp.th; $('#ppN').value = Math.round(S.pp.n * 100); setOut('#ppThO', neg(S.pp.th.toFixed(1)) + '°'); setOut('#ppNO', Math.round(n1Of(S.pp.n)) + ' %'); setOut('#ppHint', `Level flight at ${vRef(S.pp.ft)} kt needs about ${L.th.toFixed(1)}° and ${Math.round(n1Of(L.lever))} % N1 here.`);
  const pb = $('#playBtn'); pb.innerHTML = S.play && S.phase !== 'ask' ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); pb.disabled = S.phase === 'ask'; $('#slowBtn').textContent = S.slow === 1 ? '1×' : S.slow === 3 ? '3×' : '½×'; $('#slowBtn').setAttribute('aria-pressed', S.slow !== 1);
  const ask = S.phase === 'ask' && usr; document.body.classList.toggle('asking', ask); $('#ask').hidden = !ask; if (ask) setOut('#ask', `<p>Which airspeed do you trust now?</p><div>${TRUST.map(([k, n]) => `<button type="button" data-c="${k}">${n}</button>`).join('')}</div>`);
  const ctl = fly && !ask && !S.calm && S.phase !== 'done' && !['path', 'nose', 'probe'].includes(S.view), rolling = ctl && !!s.roll && s.roll.st !== 'stop' && usr && !S.goOn; $('#pfd').hidden = S.mode === 'cmp' || S.mode === 'bench' && S.view === 'probe'; $('#cmp').hidden = S.mode !== 'cmp'; $('#pfd').classList.toggle('lite', S.view === 'nose'); $('#stick').hidden = !ctl || P2 || !!s.roll || S.view === 'seat' && !usr; $('#lev').hidden = !ctl || !!s.roll || S.view === 'seat' && !usr && !P2; $('#lev').classList.toggle('solo', P2); $('#apBtn').hidden = P2; $('#rollBox').hidden = !rolling;
  setOut('#resBox', resHtml()); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
$('#specs').innerHTML = [['15° · TOGA', 'Below thrust reduction altitude'], ['10° · CLB', 'Above it, below FL100'], ['5° · CLB', 'Above FL100'], ['80 / 100 kt', 'Speed cross-check on the runway'], ['2,500 ft', 'Radio altimeter starts to help'], ['±15 kt', 'Accuracy of the digital backup speed'], ['FL250', 'Highest level for the BUSS'], ['4° · 75 %', 'Boeing 737, flaps up']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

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
let last = performance.now(), lastUi = 0, rollWas = false;
function frame(now, dt) {
  advance(dt); placeAll(now, dt); const s = cur();
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  if (!camFix && camera.position.y < 3 - WPOS.y) camera.position.y = 3 - WPOS.y;
  shiftView(dt);
  if (now - lastUi > 80 || uiDirty) {
    lastUi = now; uiDirty = false; updTexts(s); if (S.mode !== 'cmp') { drawPfd(s, now); setOut('#sub', subHtml(s)); } else setOut('#cmpTab', cmpTable());
    levUi(s); $('#apBtn').textContent = s.ap ? 'AP · A/THR off' : 'AP is off'; $('#apBtn').setAttribute('aria-pressed', !s.ap); $('#apBtn').classList.toggle('hot', userFly() && s.ap && S.t > SCN[S.scn].t0 + 10); if (!!s.roll !== rollWas) { rollWas = !!s.roll; syncUi(); }
    setOut('#tOut', Math.floor(S.t) + ' s'); setOut('#stickCap', userFly() ? 'Drag the stick' : S.who === 'demo' && S.phase === 'fly' ? 'Drag to take over' : '');
  }
  if (now - lastPanel > 180) { lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden; if (vis('fly')) drawChart($('#flyCv'), SIMS, S.q); if (vis('power')) drawChart($('#ppCv'), SIMS, S.q === 'a' ? 'kt' : S.q); }
  if (!$('#stick').hidden) stickUi(); camIn(() => { renderer.render(scene, camera); updLabels(); }); updCall(now);
}
function tick(now) { if (!window.__stop) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Los ---------- */
S.coach = true; applyTheme(); demo('climb'); buildLessons();
function onTab(n) {
  if (!SIMS.length) return; S.calm = false;
  if (n === 'fly' && (S.mode === 'bench' || S.scn === 'free')) { flyStart('climb'); }
  else if (n === 'probes' && S.mode !== 'bench') { bench('ok', 'ok'); viewsFor('probe'); }
  else if (n === 'power' && S.who !== 'pp' || n === 'power' && S.mode !== 'fly') { const L = levelFor(10000, 250); pp(Math.round(L.th * 10) / 10, Math.round(L.lever * 100) / 100, 10000); viewsFor('side'); }
  else if (n === 'practice') prDraw();
  syncUi();
}
Rahmen.init({ onTab, onLayout: resize }); resize(); viewsFor('behind'); go('behind', true); syncUi();
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
