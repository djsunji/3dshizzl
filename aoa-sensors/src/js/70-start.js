// Start: Kameras, Beschriftungen, Ansage, Menü, hell/dunkel, Grösse, Bildschleife.
var uiDirty = true; let lastPanel = 0; NO.ta = NO.a; NO.tb = NO.b;
function setOut(id, v) { const e = $(id); if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }

/* ---------- Kameras ---------- */
const wingT = () => BE.type === 'tab' || BE.type === 'reed', bus = () => SCN[S.scn].ac === 'a321';
const VIEWS = () => S.mode === 'nose' ? [['left', 'Left side'], ['front', 'From the front', 'Front'], ['right', 'Right side']] : S.mode === 'bench' ? wingT() ? [['wing', 'Wing section']] : [['cut', 'Cut open'], ['front', 'From outside', 'Outside']] : S.mode === 'vote' ? [['board', 'Board']] : S.mode === 'cmp' ? [['path', 'Flight paths', 'Paths']] : [['side', 'From the side', 'Side'], ['behind', 'From behind', 'Behind']].concat(bus() ? [['vanes', 'At the vanes', 'Vanes']] : [], [['path', 'Flight path', 'Path']]);
const DEFV = () => ({ nose: 'left', bench: wingT() ? 'wing' : 'cut', vote: 'board', cmp: 'path', fly: 'side' })[S.mode];
function buildViews() { const sg = $('#camSeg'), L = VIEWS(), k = L.map(v => v[0]).join(); if (sg._k === k) return; sg._k = k; sg.hidden = L.length < 2; sg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s || w}</span></button>`).join(''); sg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v))); }
let lastM = '';
function viewsFor(v) { buildViews(); const L = VIEWS().map(x => x[0]); v = v || S.view; if (!L.includes(v)) v = DEFV(); const key = S.mode + v; if (key === lastM && v === S.view) { syncUi(); return; } go(v); }
function camPose(id) {
  const as = Math.max(0.4, camera.aspect), far = (t, c, k) => ({ t, p: t.clone().add(c.clone().sub(t).multiplyScalar(Math.max(k || 1, (k || 1) * 1.35 / as))) });
  if (id === 'path') { const d = PATH.dist; return { t: V(0, 0, 0), p: V(-d * 0.12, d * 0.1, d * 0.98) }; }
  if (id === 'board') return { t: V(0, 0.32, 0), p: V(0, 0.55, Math.max(10.4, 13.2 / as)) };
  if (id === 'wing') return far(V(2.0, 0.0, -0.2), V(4.2, 1.5, 9.4)); if (id === 'cut') return far(V(0.1, 0.25, -0.75), V(5.6, 3.8, 4.3)); if (S.mode === 'bench') return far(V(0, 0.45, 0), V(1.6, 1.0, 8.4));
  if (id === 'vanes') return far(PW(2.6, -0.6, 0), PW(-0.6, 0.2, -7.4)); if (S.mode === 'nose') { if (id === 'front') return far(PW(1.6, -0.4, 0), PW(-8.6, 0.5, 0.01)); return far(PW(1.5, -0.45, 0), PW(-1.4, 0.5, id === 'right' ? 9.6 : -9.6)); }
  return id === 'behind' ? far(V(2, -1, 0), V(-64, 15, 32)) : far(V(1, 0, 0), V(12, 8, 82));
}
// Bild verschieben, damit das Motiv neben PFD und Sidestick frei steht: Anteile, x nach links, y nach oben
const SHIFT = { side: [0.14, 0.03], behind: [0.08, 0.02], vanes: [0.2, 0], path: [0.13, 0], left: [0, 0], front: [0, 0], cut: [0, 0], board: [0, 0] }, SHIFTP = { side: [0.12, 0.02], behind: [0.12, 0.02], vanes: [0.2, -0.02], path: [0.13, -0.12] };
// Handy, Vorführung in einer Lektion: ohne Sidestick, das Flugzeug rückt unter die Anzeige
const quiet = () => isPhone() && S.mode === 'fly' && S.who === 'demo' && document.body.classList.contains('rl-open');
let shX = 0, shY = 0, tw = null;
function shiftView(dt) { const q = S.mode === 'cmp' ? [0, isPhone() ? -0.2 : -0.13] : VO.quiz && S.mode === 'vote' ? [0, -0.09] : quiet() && S.view === 'side' ? [0.12, -0.13] : (S.mode === 'fly' ? isPhone() ? SHIFTP : SHIFT : {})[S.view] || [0, 0], e = dt ? 1 - Math.exp(-dt / 0.25) : 1; shX += (q[0] - shX) * e; shY += (q[1] - shY) * e; const w = stage.clientWidth, h = stage.clientHeight; if (w && h) camera.setViewOffset(w, h, shX * w, shY * h, w, h); }
function go(id, instant) {
  const wasK = lastM, near = ['nose', 'bench', 'vote'].includes(S.mode) || id === 'vanes', path = id === 'path'; S.view = id; lastM = S.mode + id; const cut = instant || !wasK || calm.matches || path || wasK.endsWith('path') || !(wasK.startsWith(S.mode)) || (id === 'vanes') !== wasK.endsWith('vanes') || wasK.endsWith('wing') !== (id === 'wing') || S.mode === 'nose' && ['left', 'right'].includes(id) && (wasK.endsWith('left') || wasK.endsWith('right'));
  scenery(); if (path) { PATH.dirty(); PATH.draw(performance.now(), 0); } const c = camPose(id);
  controls.minDistance = path ? 300 : near ? 2 : 22; controls.maxDistance = path ? 60000 : near ? 42 : 500; controls.maxPolarAngle = S.mode === 'bench' ? 1.75 : Math.PI; camera.near = path ? 10 : near ? 0.1 : 1; camera.updateProjectionMatrix(); setPx(); syncUi();
  if (cut) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; shiftView(0); return; } tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 850 };
}

/* ---------- Was im Bild steht ---------- */
let cloudOn = true, scK = ''; CU.list.forEach(c => { if (Math.abs(c.z) < 2200) c.z += (c.z < 0 ? -1 : 1) * 2200; });
function scenery() {
  const m = S.mode, path = S.view === 'path', k = m + path; if (k === scK) return; scK = k; const lab = m === 'bench' || m === 'vote'; LAB.G.visible = m === 'bench'; VOTE.G.visible = m === 'vote'; NOSE.show(m === 'nose'); PATH.show(path); ACP.visible = !lab && !path; AERO.show(m === 'fly' && !path); ground.visible = !lab; renderer.toneMappingExposure = lab ? 0.72 : 1.05; cloudOn = !lab && !path; CU.show(cloudOn); APT.visible = false;
  if (m === 'nose') { A3G.visible = true; if (B7) B7.g.visible = false; VANE.forEach(v => { v.g.visible = v.bs.visible = true; }); E.pose({ gear: 0, conf: 0, speedbrake: 0, spoiler: 0, ths: 0, pitch: 0, roll: 0, yaw: 0 }); poseK = ''; }
}
let clk = 0, wx = 0;
function placeAll(dt) {
  scenery(); const run_ = S.play ? dt : 0; clk += run_ * 1000;
  if (S.mode === 'nose') { const e = 1 - Math.exp(-dt / 0.25); NO.a += (NO.ta - NO.a) * e; NO.b += (NO.tb - NO.b) * e; if (Math.abs(NO.ta - NO.a) < 0.03) NO.a = NO.ta; if (Math.abs(NO.tb - NO.b) < 0.03) NO.b = NO.tb; NOSE.draw(clk); wx += run_ * 120; WPOS.set(wx, 3000, 0); placeWorld(false); }
  else if (S.mode === 'bench') { const f0 = BE.f; LAB.draw(clk, dt); if (f0 !== BE.f) uiDirty = true; } else if (S.mode === 'vote') VOTE.draw(performance.now(), dt);
  else { const s = cur(); if (S.view === 'path') { const k = PATH.draw(performance.now(), dt); if (!tw) camera.position.multiplyScalar(k); WPOS.set(s.x, Math.max(1500, s.h), 0); placeWorld(false); } else { placePlane(s, clk); AERO.draw(s, S.view === 'vanes' ? 5 : isPhone() ? 25 : 25); WPOS.set(s.x, s.h, 0); placeWorld(false); if (S.view === 'vanes') AERO.show(false); else if (!AERO.on) AERO.show(true); } }
}

/* ---------- Beschriftungen ---------- */
const nose = () => S.mode === 'nose', benchT = t => () => S.mode === 'bench' && BE.type === t, inAc = v => ACP.localToWorld(v.clone());
label('Air', '', '#17a34a', () => NOSE.tip.flow, () => nose() && S.view !== 'front', 2);
const keep = o => { o.d.setAttribute('data-ar-keep', ''); return o; }, LV = VANE.map((v, i) => keep(label(SRC[i].n, '', SRC[i].c, () => inAc(v.p.clone().addScaledVector(v.n, 0.25).add(V(0.1, i === 2 ? -0.75 : 0.3, 0))), () => (nose() || S.mode === 'fly' && S.view === 'vanes' && bus()) && (S.view === 'front' || (S.view === 'right') === (i > 0)), 1)));
const cutV = f => () => S.mode === 'bench' && BE.type === 'vane' && S.view === 'cut' && f(), yes = () => true, tipL = k => () => LAB.tip[k] || V(0, 0, 99);
const LBL = label('Blade', '', '#8796ab', tipL('blade'), () => S.mode === 'bench' && BE.type === 'vane' && BE.fault !== 'snap', 1); label('Counterweight', '', '#c99a3c', tipL('cw'), cutV(yes), 2); label('Damper', 'disc in oil', '#e0a12a', tipL('damp'), cutV(yes), 3); label('Two resolvers', 'angle to voltage', '#c56a35', tipL('res'), cutV(yes), 2); label('Heater', '', '#ff8a3d', tipL('heat'), () => S.mode === 'bench' && BE.type === 'vane' && S.view === 'front' && BE.fault === 'ok', 3); label('Frozen water', '', '#5aa9ff', tipL('ice'), cutV(() => BE.fault === 'stuck'), 1); label('Broken off here', '', '#e0364b', tipL('stub'), () => S.mode === 'bench' && BE.type === 'vane' && BE.fault === 'snap', 1);
label('Slots', 'red: high pressure', '#ff5a3c', tipL('slot'), benchT('cone'), 1); label('Paddle chamber', '', '#8796ab', tipL('pad'), () => benchT('cone')() && S.view === 'cut', 2); label('Pressure holes', '', '#ff5a3c', tipL('ports'), benchT('mfp'), 1); label('Computer', '', '#1c6b46', tipL('brd'), () => benchT('mfp')() && S.view === 'cut', 2);
label('Stagnation point', '', '#e0364b', tipL('stag'), () => S.mode === 'bench' && wingT(), 1); label('Tab', '', '#ffb020', tipL('tab'), benchT('tab'), 2).d.classList.add('low'); label('Reed horn', '', '#e2b13c', tipL('horn'), benchT('reed'), 2);
const flyL = () => S.mode === 'fly' && S.view !== 'path' && S.view !== 'vanes', LR = keep(label('Air', '', SC.ok, () => AERO.tip.real, flyL, 1)), LBe = keep(label('Computer believes', '', '#ff7a1a', () => AERO.tip.bel, () => flyL() && AERO.tip.wrong, 1)); label('Nose', '', '#8796ab', () => AERO.tip.nose, flyL, 3);
const onPath = () => S.view === 'path', LS_ = label('Start', '', '#ffffff', () => PATH.start.clone().add(V(0, PATH.dist * 0.05, 0)), onPath, 3), LC = [0, 1].map(i => keep(label('', '', TCOL[i], () => PATH.end[i], () => onPath() && S.mode === 'cmp' && !!SIMS[i], 1)));
function updTexts() {
  if (S.mode === 'nose') VANE.forEach((v, i) => setLabel(LV[i], SRC[i].n, d1(localAoA(NO.a, NO.b, v.sd)))); if (S.mode === 'fly') { const s = cur(); if (bus()) VANE.forEach((v, i) => setLabel(LV[i], SRC[i].n, s.C.freeze.includes(i) && s.frz[i] !== null ? 'stuck' : 'healthy')); setLabel(LR, 'Real ' + d1(s.a)); LR.d.style.setProperty('--c', s.a > s.as ? SC.warn : SC.ok); if (s.am !== null) setLabel(LBe, 'Computer believes ' + d1(s.am)); }
  if (SIMS.length) setLabel(LS_, 'Start', fmt(SIMS[0].h0 / FT_) + ' ft'); if (S.mode === 'cmp') SIMS.forEach((s, i) => setLabel(LC[i], TECH[s.tech], fmt(Math.round(s.h / FT_ / 50) * 50) + ' ft')); if (S.mode === 'bench') setLabel(LBL, BE.fault === 'bent' ? 'Bent blade' : 'Blade', '');
}
const callEl = $('#call'); let callT = 0;
function updCall(now) { const k = callOf(), key = k ? k.join('|') : ''; if (callEl._k === key || now - callT < 350 && callEl._k && S.play && ['fly', 'cmp'].includes(S.mode)) return; callT = now; callEl._k = key; callEl.className = k ? 'on ' + k[0] : ''; callEl.innerHTML = k ? `${k[1] ? `<small>${k[1]}</small>` : ''}<b>${k[2]}</b>` : ''; }

/* ---------- Schubhebel und Knöpfe ---------- */
const levPad = $('#levPad'); let levDrag = false; const levFrom = e => { const b = levPad.getBoundingClientRect(); let v = clamp(1 - (e.clientY - b.top - 12) / (b.height - 24), 0, 1); if (v < 0.04) v = 0; if (v > 0.96) v = 1; HAND.lev = v; cur().ap = false; uiDirty = true; };
levPad.addEventListener('pointerdown', e => { if (!canFly()) return; takeOver(); levDrag = true; try { levPad.setPointerCapture(e.pointerId); } catch (x) {} levFrom(e); e.preventDefault(); }); levPad.addEventListener('pointermove', e => { if (levDrag) levFrom(e); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) levPad.addEventListener(n, () => { levDrag = false; });
levPad.addEventListener('keydown', e => { const d = { ArrowUp: 0.05, ArrowDown: -0.05, PageUp: 0.2, PageDown: -0.2 }[e.key]; if (!d || !canFly()) return; takeOver(); HAND.lev = clamp(HAND.lev + d, 0, 1); cur().ap = false; uiDirty = true; e.preventDefault(); e.stopPropagation(); });
$('#adrBtn').addEventListener('click', () => press('adr')); $('#cutBtn').addEventListener('click', () => press('cut'));
function levUi(s) { const v = userFly() && !s.ap ? HAND.lev : s.lev; $('#levKnob').style.bottom = `calc(${(v * 100).toFixed(1)}% - ${(v * 24).toFixed(1)}px)`; $('#levKnob').textContent = Math.round(v * 100); levPad.setAttribute('aria-valuenow', Math.round(v * 100)); }

/* ---------- Menü ---------- */
function sideReset() { ST.hy = 0; ST.drag = false; lastPanel = 0; uiDirty = true; PATH.dirty(); scK = ''; }
const ids = Object.keys(SCN); $('#flyPick').innerHTML = ids.map(k => `<button type="button" data-k="${k}"${k === 'mcas' ? ' class="wide"' : ''}>${SCN[k].n}<small>${SCN[k].s}</small></button>`).join('');
const one_ = k => SCN[k].ok === SCN[k].bad;
function flyStart(k) { let m = S.flyTab; if (one_(k) && (m === 'bad' || m === 'cmp')) m = S.flyTab = 'ok'; if (m === 'user') hand(k); else if (m === 'cmp') compare(k); else demo(k, m === 'bad' ? SCN[k].bad : m === 'alt' && SCN[k].alt ? SCN[k].alt : SCN[k].ok); viewsFor(m === 'cmp' ? 'path' : S.view === 'path' ? 'side' : ''); }
$$('#flyPick [data-k]').forEach(b => b.addEventListener('click', () => flyStart(b.dataset.k))); $$('#whoSeg [data-w]').forEach(b => b.addEventListener('click', () => { S.flyTab = b.dataset.w; flyStart(S.scn); })); $('#altBtn').addEventListener('click', () => { demo('mcas', 'compare'); viewsFor(''); }); $('#coachBtn').addEventListener('change', e => { S.coach = e.target.checked; uiDirty = true; });
$('#qseg').innerHTML = Object.keys(CHART).map(k => `<button type="button" data-q="${k}">${{ a: 'Angle', h: 'Height', y: 'Stick', kt: 'Speed' }[k]}</button>`).join(''); $$('#qseg button').forEach(b => b.addEventListener('click', () => { S.q = b.dataset.q; lastPanel = 0; syncUi(); }));
$('#typePick').innerHTML = Object.entries(TYPES).map(([k, n]) => `<button type="button" data-k="${k}">${n}<small>${{ vane: 'Jets, very common', cone: 'Older jets', mfp: 'E-Jets, A220 …', tab: 'Light aircraft', reed: 'Cessna 172' }[k]}</small></button>`).join('');
$$('#typePick [data-k]').forEach(b => b.addEventListener('click', () => { act(`bench:${b.dataset.k},ok,${b.dataset.k === 'tab' || b.dataset.k === 'reed' ? Math.min(BE.a, 6) : BE.a}`); })); $('#faultPick').innerHTML = Object.entries(FAULT).map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join(''); $$('#faultPick [data-k]').forEach(b => b.addEventListener('click', () => act('fault:' + b.dataset.k)));
$('#beA').addEventListener('input', e => { BE.a = +e.target.value; syncUi(); }); $('#heatBtn').addEventListener('change', e => act('heat:' + (e.target.checked ? 1 : 0))); $('#swayBtn').addEventListener('change', e => act('sway:' + (e.target.checked ? 1 : 0)));
$('#noA').addEventListener('input', e => { NO.ta = +e.target.value; syncUi(); }); $('#noB').addEventListener('input', e => { NO.tb = +e.target.value; syncUi(); });
$$('#desSeg [data-d]').forEach(b => b.addEventListener('click', () => { VO.des = b.dataset.d; syncUi(); })); $('#voA').addEventListener('input', e => { VO.a = +e.target.value; syncUi(); });
$('#voFault').innerHTML = SRC.map((q, i) => `<div class="vf" style="--c:${q.c}"><b>${q.n}</b><div>${['ok', 'stuck', 'bent', 'cal'].map(f => `<button type="button" data-i="${i}" data-f="${f}">${FAULT[f]}</button>`).join('')}</div></div>`).join(''); $$('#voFault button').forEach(b => b.addEventListener('click', () => { VO.f[+b.dataset.i] = b.dataset.f; syncUi(); }));
$$('#prSeg [data-k]').forEach(b => b.addEventListener('click', () => { PR.kind = b.dataset.k; if (PR.kind === 'q') act(QB[0][3]); prDraw(); }));
function cmpTable() { const row = (n, f, bad) => `<tr><td>${n}</td>${SIMS.map(s => `<td class="${bad && bad(s) ? 'bad' : ''}">${f(s)}</td>`).join('')}</tr>`; return `<tr><td></td>${SIMS.map((s, i) => `<th style="--c:${TCOL[i]}">${TECH[s.tech]}</th>`).join('')}</tr>` + row('Real angle', s => d1(s.a), s => s.a > s.as) + row('Computer', s => s.off.length ? 'ignored' : s.am === null ? 'off' : d1(s.am), s => !s.off.length && s.am !== null && Math.abs(s.am - s.a) > 1.5) + row('Speed', s => Math.round(s.kt) + ' kt') + row('Height lost', s => fmt(Math.round(s.lost / 50) * 50) + ' ft', s => s.lost > 1500) + row(S.scn === 'mcas' ? 'Column' : 'Stick', s => fmt(s.y * 100) + ' %', s => s.y > 0.95) + (S.scn === 'mcas' ? row('Nose-down trim', s => d1(s.dih), s => s.dih > 1.5) : row('Stalled', s => Math.round(s.stallT) + ' s', s => s.stallT > 0.5)); }
function resHtml() { if (!res || S.mode !== 'fly' || S.who !== 'user') return ''; return `<div class="verdict" style="--c:${res.ok ? 'var(--ar-good)' : 'var(--ar-bad)'}"><b>${res.ok ? 'Well done' : 'Not yet'}</b><ul class="chk">${res.list.map(([k, t]) => `<li class="${k ? 'y' : 'n'}">${t}</li>`).join('')}</ul></div><div class="runs"><button type="button" class="btn prim" data-r="again">Fly again</button><button type="button" class="btn" data-r="path">See the path</button><button type="button" class="btn wide1" data-r="demo">Show me how</button></div>`; }
$('#resBox').addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (!b) return; const r = b.dataset.r; if (r === 'path') { go('path'); return; } if (r === 'again') hand(S.scn); else { S.flyTab = 'ok'; demo(S.scn); } viewsFor(S.view === 'path' ? 'side' : ''); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', flyM = () => S.mode === 'fly' || S.mode === 'cmp';
function togglePlay() { if (flyM() && !S.play && SIMS.every(s => s.done)) { replay(); if (S.view === 'path' && S.mode === 'fly') viewsFor('side'); return; } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', replay); $('#slowBtn').addEventListener('click', () => { S.slow = S.slow === 1 ? 2 : S.slow === 2 ? 0.5 : 1; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  const pr = (sel, k, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[k]) === String(v))), fly = S.mode === 'fly', usr = S.who === 'user', C = SCN[S.scn]; buildViews(); pr('#camSeg [data-v]', 'v', S.view); pr('#flyPick [data-k]', 'k', flyM() ? S.scn : ''); pr('#qseg [data-q]', 'q', S.q); pr('#whoSeg [data-w]', 'w', !flyM() ? '' : S.mode === 'cmp' ? 'cmp' : usr ? 'user' : S.tech === C.ok ? 'ok' : S.tech === C.alt ? '' : 'bad'); $$('#whoSeg [data-w=bad],#whoSeg [data-w=cmp]').forEach(b => { b.disabled = one_(S.scn); }); $('#altBtn').hidden = S.scn !== 'mcas'; $('#altBtn').setAttribute('aria-pressed', fly && S.tech === 'compare' && !usr); $('#coachBtn').checked = S.coach;
  pr('#typePick [data-k]', 'k', BE.type); pr('#faultPick [data-k]', 'k', BE.type === 'vane' ? BE.fault : ''); $$('.vaneOnly').forEach(e => { e.hidden = BE.type !== 'vane'; }); $('#beA').max = wingT() ? 16 : 24; $('#beA').value = BE.a; setOut('#beAO', d1(BE.a)); $('#heatBtn').checked = BE.heat; $('#swayBtn').checked = BE.sway; $('#noA').value = NO.ta; setOut('#noAO', d1(NO.ta)); $('#noB').value = NO.tb; setOut('#noBO', NO.tb ? d1(Math.abs(NO.tb)) + (NO.tb > 0 ? ' from the right' : ' from the left') : '0°');
  pr('#desSeg [data-d]', 'd', VO.des); $('#voA').value = VO.a; setOut('#voAO', d1(VO.a)); const n = { one: 1, two: 2, three: 3 }[VO.des]; $$('#voFault .vf').forEach((e, i) => { e.hidden = i >= n; }); $$('#voFault button').forEach(b => b.setAttribute('aria-pressed', VO.f[+b.dataset.i] === b.dataset.f));
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#slowBtn').textContent = S.slow === 1 ? '1×' : S.slow === 2 ? '2×' : '½×'; $('#slowBtn').setAttribute('aria-pressed', S.slow !== 1); $('#timebar').hidden = S.mode === 'vote'; $('#restartBtn').hidden = $('#slowBtn').hidden = $('#tOut').hidden = !flyM();
  $('#pfd').hidden = !fly; $('#cmp').hidden = S.mode !== 'cmp'; const ctl = fly && !cur().done && S.view !== 'path'; $('#stick').hidden = $('#lev').hidden = !ctl || quiet(); if (fly) { const s = cur(); $('#adrBtn').hidden = !bus(); $('#cutBtn').hidden = $('#tuBtn').hidden = $('#tdBtn').hidden = bus(); $('#adrBtn').textContent = s.off.length ? 'ADRs 1, 2 off' : 'ADRs 1, 2 on'; $('#adrBtn').setAttribute('aria-pressed', s.off.length > 0); $('#cutBtn').textContent = s.cut ? 'Trim cut out' : 'Cut out trim'; $('#cutBtn').setAttribute('aria-pressed', s.cut); }
  setOut('#resBox', resHtml()); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
$('#specs').innerHTML = [['1° → 1.5 to 2°', 'Angle at the wing and at the nose'], ['3 vanes', 'A320 family'], ['2 vanes', 'Boeing 737'], ['5.5°', 'Largest difference the new MCAS accepts'], ['30 kt', 'Jump of the alpha prot strip: suspect the vanes'], ['5 kt', 'Smallest margin of a stall warning in light aircraft']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Grösse, Farben ---------- */
function setPx() { const h = stage.clientHeight || 1; PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); setPx(); if (Math.abs(a0 - camera.aspect) > 0.12 && LES) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize); new MutationObserver(() => { applyTheme(); scK = ''; lastPanel = 0; }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); scK = ''; lastPanel = 0; });

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0, stK = '';
function frame(now, dt) {
  if (S.mode === 'fly') stickStep(dt); advance(dt); placeAll(dt); if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  shiftView(dt); if (S.mode === 'bench' && !wingT()) LAB.face();
  if (now - lastUi > 80 || uiDirty) { lastUi = now; uiDirty = false; updTexts(); if (S.mode === 'fly') { const s = cur(), k = [s.off.length, s.cut, s.done].join(); if (k !== stK) { stK = k; syncUi(); uiDirty = false; } drawPfd(s, now); setOut('#sub', subHtml(s)); levUi(s); $('#adrBtn').classList.toggle('hot', userFly() && s.id === 'fast' && s.prot && !s.off.length); setOut('#stickCap', userFly() ? 'Drag down to pull' : 'Drag to take over'); } else if (S.mode === 'cmp') setOut('#cmpTab', cmpTable()); if (flyM()) setOut('#tOut', Math.floor(Math.max(...SIMS.map(s => s.t))) + ' s'); }
  if (flyM() && now - lastPanel > 180) { lastPanel = now; if (!$('[data-panel=fly]').hidden) drawChart($('#flyCv'), S.q); $('#legA').hidden = S.mode === 'cmp' || S.q !== 'a'; $('#legC').hidden = S.mode !== 'cmp'; if (S.mode === 'cmp') setOut('#legC', SIMS.map((s, i) => `<span style="--c:${TCOL[i]}"><i></i>${TECH[s.tech]}</span>`).join('')); }
  if (!$('#stick').hidden) stickUi(cur()); renderer.render(scene, camera); updLabels(); updCall(now);
}
function tick(now) { if (!window.__stop) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Los ---------- */
applyTheme(); SIMS = [newSim('fast', 'adr')]; PIL = [{}]; buildLessons();
function onTab(n) {
  if (!LES) return; if (n !== 'practice') VO.quiz = null;
  if (n === 'sensor' && S.mode !== 'bench') { setMode('bench'); S.play = true; viewsFor(DEFV()); } else if (n === 'air' && S.mode !== 'nose') { setMode('nose'); S.play = true; viewsFor('left'); } else if (n === 'vote' && S.mode !== 'vote') { setMode('vote'); viewsFor('board'); } else if (n === 'fly' && !flyM()) flyStart(S.scn); else if (n === 'practice') { if (PR.kind === 'q' && S.mode === 'fly') S.play = false; prDraw(); } syncUi();
}
Rahmen.init({ onTab, onLayout: resize }); resize(); if (S.mode === 'nose') viewsFor('left'); go(S.view, true); syncUi(); requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
