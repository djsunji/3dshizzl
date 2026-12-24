// Start: Kameras, Aufstellung, Schubhebel, Beschriftungen, Ansage, Menü, Schlussblatt, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0;
function setOut(id, v) { const e = $(id); if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }

/* ---------- Kameras ---------- */
const V5 = [['side', 'From the side', 'Side'], ['arm', 'Lever arm', 'Arm'], ['behind', 'From behind', 'Behind'], ['tail', 'Tail', 'Tail'], ['path', 'Flight path', 'Path']];
const VIEWS = { fly: V5, lab: V5.slice(0, 4), cmp: [['side', 'Side by side', 'Side'], ['path', 'Flight paths', 'Paths']], types: [['side', 'Side by side', 'Side'], ['quart', 'From an angle', 'Angle']] };
const phone = isPhone, viewKey = () => S.mode === 'cmp' && cmpRun() ? 'types' : S.mode, U = () => GEOM[cur().id].u;
function buildViews() {
  const sg = $('#camSeg'), k = viewKey(); if (sg._k === k) return; sg._k = k; sg.innerHTML = VIEWS[k].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  sg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
function viewsFor(v) { buildViews(); const L = VIEWS[viewKey()].map(x => x[0]); v = v || S.view; if (!L.includes(v)) v = L[0]; go(v); }
// Aufstellung im Vergleich: alle gleich lang gezeichnet (44.5), im Raster
const GRID = () => { const n = SIMS.length, tall = camera.aspect < 0.95, dx = 58, dy = 30; if (n === 1) return [V(0, 0, 0)]; if (n === 2) return tall ? [V(0, dy / 2, 0), V(0, -dy / 2, 0)] : [V(-dx / 2, 0, 0), V(dx / 2, 0, 0)]; if (n === 3) return tall ? [V(0, dy, 0), V(0, 0, 0), V(0, -dy, 0)] : [V(-dx / 2, dy / 2, 0), V(dx / 2, dy / 2, 0), V(0, -dy / 2, 0)]; return tall ? [0, 1, 2, 3].map(i => V(0, (1.5 - i) * dy, 0)) : [V(-dx / 2, dy / 2, 0), V(dx / 2, dy / 2, 0), V(-dx / 2, -dy / 2, 0), V(dx / 2, -dy / 2, 0)]; };
function camPose(id) {
  const f = Math.max(phone() ? 1.08 : 1, 1.3 / Math.max(0.5, camera.aspect)), u = U(), far = (t, c, k) => ({ t: t.clone().multiplyScalar(k), p: t.clone().add(c.clone().sub(t).multiplyScalar(f)).multiplyScalar(k) });
  if (id === 'path') { const d = PATH.dist; return { t: V(0, 0, 0), p: V(0, d * 0.09, d * 0.99) }; }
  if (S.mode === 'cmp') { const G = GRID(), th = Math.tan(20 * DEG), w = Math.max(...G.map(p => Math.abs(p.x))) * 2 + 58, h = Math.max(...G.map(p => Math.abs(p.y))) * 2 + 34, d = Math.max(w / 2 / th / camera.aspect, h / 2 / th) * 1.12; return id === 'quart' ? { t: V(0, 0, 0), p: V(-d * 0.42, d * 0.2, d * 0.92) } : { t: V(0, 0, 0), p: V(-d * 0.02, d * 0.05, d) }; }
  const a = cur().id, G = GEOM[a];
  if (id === 'arm') { const y = -cur().A.zT / u / 2; return far(V(1.5, y, 0), V(-1, y + 2.8, 22), u); }
  if (id === 'tail') { const t = V(G.tail[0] / u, G.tail[1] / u - 1, 0); return far(t, t.clone().add(V(-18, 11, 37)), u); }
  if (id === 'behind') return far(V(0, 0.6, 0), V(-52, 13, 21), u); return far(V(G.mx, 0.6, 0), V(G.mx - 6, 5.6, 82), u);
}
// Bild verschieben, damit das Flugzeug zwischen Steuer (unten links) und Zahlen (oben rechts) frei steht: Anteile, x nach links, y nach oben
const SHIFT = { side: [0.12, 0.03], arm: [0.13, 0.0], behind: [0.08, 0.02], tail: [0.18, 0.0], path: [0.16, 0.0] }, SHIFTP = { side: [0.02, -0.13], arm: [0.16, -0.16], behind: [0.1, -0.1], tail: [0.12, -0.08], path: [0.02, -0.16] };
let shX = 0, shY = 0, tw = null;
function shiftView(dt) { const q = S.mode === 'cmp' ? (S.view === 'path' ? [0, -0.1] : [0, phone() ? -0.12 : -0.02]) : (phone() ? SHIFTP : SHIFT)[S.view] || [0, 0], e = dt ? 1 - Math.exp(-dt / 0.25) : 1; shX += (q[0] - shX) * e; shY += (q[1] - shY) * e; const w = stage.clientWidth, h = stage.clientHeight; if (w && h) camera.setViewOffset(w, h, shX * w, shY * h, w, h); }
function go(id, instant) {
  const was = S._v, wk = S._k, k = viewKey() + (S.mode === 'cmp' ? S.cmp : cur().id); S.view = id; S._v = id; S._k = k; const path = id === 'path', cutTo = instant || path || was === undefined || wk !== k || was === 'path' || calmMotion.matches;
  if (path) PATH.bounds(0); const c = camPose(id), u = S.mode === 'cmp' ? 1 : U(); controls.minDistance = path ? 60 : 7 * u; controls.maxDistance = path ? 30000 : 600 * u; camera.near = path ? 4 : 0.5 * u; camera.updateProjectionMatrix(); setPx();
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); syncUi(); PATH.show(path); PATH.dirty();
  if (cutTo) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; shiftView(0); return; } tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 900 };
}
let cloudsOn = true;
function placeAll(now, dt) {
  const s = cur(); hideAll(); GFX.forEach(g => { g.g.visible = false; });
  const cl = S.view !== 'path'; if (cl !== cloudsOn) { cloudsOn = cl; CU.show(cl); }      // Wolken stünden vor den Wegen
  if (S.view === 'path') { const k = PATH.bounds(dt); if (!tw) camera.position.multiplyScalar(k); WPOS.copy(PATH.c); PATH.draw(now); trail.visible = false; placeWorld(false); return; }
  WPOS.set(s.pos[0], s.pos[1], 0); const G = S.mode === 'cmp' ? GRID() : null, blind = prBlind();
  SIMS.forEach((q, i) => { const p = G ? G[i] : V(0, 0, 0), k = G ? 1 / GEOM[q.id].u : 1, g = put(i, q, p.x, p.y, p.z, k, now); gfx(i).draw(q, g, { arm: true, mom: !blind, jet: true, near: S.view === 'arm' && !G }, now); });
  drawTrail(s, S.view === 'behind' && S.mode === 'fly'); placeWorld(false);
}

/* ---------- Beschriftungen ---------- */
const G0_ = () => GFX[0], one = () => S.mode !== 'cmp' && S.view !== 'path' && GFX.length > 0, tipOf = k => () => G0_().tip[k];
const LT = label('Thrust line', '', SC.line, tipOf('thr'), () => one() && cur().thr / cur().f.Tm > 0.01, 3), LA = label('Arm', '', SC.arm, tipOf('arm'), () => one() && S.view !== 'behind', 2); label('CG', '', '#ffffff', tipOf('cg'), () => one() && S.view === 'arm', 4);
const LM = label('', '', SC.up, tipOf('arc'), () => one() && !prBlind() && Math.abs(G0_().eq || 0) > 0.12, 1), LE_ = label('Elevator', '', SC.tail, tipOf('tail'), () => one() && S.view !== 'arm' && G0_().tail.visible, 2), LWS = label('Slipstream', '', '#5bb8f5', tipOf('wash'), () => one() && !!cur().A.Ad && S.view !== 'arm' && cur().lever > 0.15, 5);
const LS_ = label('Start', '', '#ffffff', () => PATH.start.clone().add(V(0, PATH.dist * 0.035, 0)), () => S.view === 'path', 2), LW = label('Lowest', '', '#ffd43b', () => PATH.low.clone().add(V(0, -PATH.dist * 0.005, 0)), () => S.view === 'path' && S.mode === 'fly' && lostFt(LOGS[0]) > 40, 1);
const LC = [0, 1, 2, 3].map(i => { const o = label('', '', TCOL[i], () => S.view === 'path' ? PATH.end[i] : GRID()[i].clone().add(V(0, 12.5, 0)), () => S.mode === 'cmp' && !!SIMS[i], 1); o.d.setAttribute('data-ar-keep', ''); return o; });
const cmpName = i => { const C = CMP[S.cmp]; return C.names ? C.names[i] : C.run ? AC[C.ac[i]].n : TECH[C.t[i]]; };
function updTexts(s) {
  const g = G0_(), f = s.f, z = f.arm; setLabel(LT, 'Thrust ' + (s.id === 'a321' || s.id === 'pc24' ? Math.round(s.thr / 1000) + ' kN' : (s.thr / 1000).toFixed(1) + ' kN')); setLabel(LA, `Arm ${Math.abs(z).toFixed(1)} m`, z > 0 ? 'line below the CG' : 'line above the CG');
  if (g) { const up = (g.dM || 0) > 0; setLabel(LM, 'Nose ' + (up ? 'up' : 'down'), mom(s, g.dM || 0)); LM.d.style.setProperty('--c', up ? SC.up : SC.dn); setLabel(LE_, g.dE > 0 && s.de < -1 ? 'Nose-up trim beats the elevator' : 'Elevator ' + (g.dE < 0 ? 'pushes the nose down' : 'pulls the nose up')); }
  const L = LOGS[0]; setLabel(LS_, 'Start', fmt(L.h0 / FT) + ' ft' + (vex() > 1 ? ', heights drawn ×' + vex() : '')); setLabel(LW, 'Lowest', fmt(Math.round(L.hMin / FT / 10) * 10) + ' ft'); if (S.mode === 'cmp') SIMS.forEach((q, i) => setLabel(LC[i], cmpName(i), S.view === 'path' ? '' : 'pitch ' + degS(q.th / DEG)));
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function callOf(s) {
  if (S.mode === 'lab') { if (prBlind()) return ['blue', 'Practice', 'What will the nose do?']; return !s.ok ? ['red', 'Limit', 'Elevator at its stop: cannot hold this'] : [Math.abs(s.need) > elDn(s.A, s.tu) * 0.6 ? 'amber' : 'green', 'In balance', Math.abs(s.need) < 0.2 ? 'No elevator needed' : `Elevator ${Math.abs(s.need).toFixed(1)}° ${s.need < 0 ? 'down' : 'up'} holds it`]; }
  if (S.mode === 'cmp') { if (cmpRun()) return S.phase === 'done' ? ['blue', 'Result', 'Pitch change ' + SIMS.map((q, i) => { const d = (q.th - q.th0) / DEG; return (d > 0 ? '+' : '') + degS(d); }).join(' · ')] : [S.t < T_ON ? 'green' : 'amber', S.t < T_ON ? 'In trim' : 'Now', S.t < T_ON ? 'Level flight' : { up: 'Full thrust, hands off', down: 'Idle, hands off', climbcut: 'Thrust lost, hands off' }[CMP[S.cmp].run]]; return null; }
  if (S.who === 'run') { const t = PIL[0].say; return t ? [/pushes|stop$/.test(t) ? 'blue' : S.t < T_ON || /same/.test(t) ? 'green' : /drops/.test(t) ? 'blue' : 'amber', RUNS[S.run].n, t] : null; }
  const L = LOGS[0]; if (S.phase === 'done' && S.who === 'user') return res && res.ok ? ['green', 'Done', 'Well flown'] : ['amber', 'Done', 'See the result in the menu'];
  const usr = S.who === 'user', k = usr ? COACH.k : PIL[0].step, t = usr ? COACH.t : PIL[0].say; if (usr && !S.coach || !t) return s.sw ? ['red', 'Warning', 'Stall warning'] : null;
  return [/stop, nose|Stall: the|Nobody|no reaction|nobody|Too late/.test(t) || s.sw && /warning/.test(t) ? 'red' : k === 0 || k === 4 ? 'green' : k === 1 ? 'amber' : 'blue', usr ? 'Coach' : TECH[S.tech], t];
}
let callT = 0;
function updCall(now) { const k = callOf(cur()), key = k ? k.join('|') : ''; if (callEl._k === key || now - callT < 380 && now > callT && callEl._k && S.phase === 'fly' && S.mode === 'fly') return; callT = now; callEl._k = key; callEl.className = k ? 'on ' + k[0] : ''; callEl.innerHTML = k ? `<small>${k[1]}</small><b>${k[2]}</b>` : ''; }

/* ---------- Schubhebel und Trimmung ---------- */
const levPad = $('#levPad'); let levDrag = false;
const levFrom = e => { const b = levPad.getBoundingClientRect(); ST.lever = clamp(1 - (e.clientY - b.top - 12) / (b.height - 24), 0, 1); if (ST.lever < 0.04) ST.lever = 0; if (ST.lever > 0.96) ST.lever = 1; uiDirty = true; };
levPad.addEventListener('pointerdown', e => { if (!canFly()) return; takeOver(); levDrag = true; try { levPad.setPointerCapture(e.pointerId); } catch (x) {} levFrom(e); e.preventDefault(); });
levPad.addEventListener('pointermove', e => { if (levDrag) levFrom(e); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) levPad.addEventListener(n, () => { levDrag = false; });
levPad.addEventListener('keydown', e => { const d = { ArrowUp: 0.1, ArrowDown: -0.1, PageUp: 0.3, PageDown: -0.3 }[e.key]; if (!d || !canFly()) return; takeOver(); ST.lever = clamp((ST.lever === null ? cur().lever : ST.lever) + d, 0, 1); e.preventDefault(); e.stopPropagation(); });
function levUi(s) {
  const p = Math.round(s.lever * 100); $('#levKnob').style.bottom = `calc(${(s.lever * 100).toFixed(1)}% - ${(s.lever * 24).toFixed(1)}px)`; $('#levKnob').textContent = s.lever > 0.96 ? 'MAX' : s.lever < 0.03 ? 'IDLE' : p; levPad.setAttribute('aria-valuenow', p);
  const usr = userFly(), o = usr ? { trim: ST.sw } : PIL[0].o || {}, tr = usr && S.coach && /^Trim|and trim/.test(COACH.t) ? (/down/.test(COACH.t) ? -1 : 1) : 0; $$('#lev [data-t]').forEach(b => { b.classList.toggle('on', +b.dataset.t === (o.trim || 9)); b.classList.toggle('next', tr === +b.dataset.t && !o.trim); });
  $('#relBtn').hidden = !(usr && Math.abs(ST.hy) > 0.02 && S.phase === 'fly' && !lockStick()); $('#stick').classList.toggle('lock', lockStick()); $('#ctl').style.visibility = lockStick() ? 'hidden' : '';
}

/* ---------- Menü ---------- */
S.flyTab = 'user';
$('#flyPick').innerHTML = Object.keys(SCN).map(k => `<button type="button" data-k="${k}">${SCN[k].n}<small>${SCN[k].s}</small></button>`).join('');
$$('#flyPick [data-k]').forEach(b => b.addEventListener('click', () => { if (S.flyTab === 'demo') demo(b.dataset.k, 'ok'); else hand(b.dataset.k); viewsFor(S.view === 'path' ? 'side' : ''); }));
const acSeg = (el, cb) => { el.innerHTML = Object.keys(AC).map(k => `<button type="button" data-ac="${k}">${AC[k].n}<small>${AC[k].s}</small></button>`).join(''); el.querySelectorAll('button').forEach(b => b.addEventListener('click', () => cb(b.dataset.ac))); };
acSeg($('#runAc'), k => { runScr(['fbw'].includes(S.run) && k !== 'a321' ? 'up' : S.run, k); viewsFor(''); }); acSeg($('#labAc'), k => { labUi({ ac: k }); viewsFor(''); });
$('#runPick').innerHTML = [['up', 'Full thrust'], ['down', 'Idle'], ['climbcut', 'Lost in the climb'], ['long', 'More thrust, long']].map(([k, n]) => `<button type="button" class="btn" data-r="${k}">${n}</button>`).join(''); $$('#runPick [data-r]').forEach(b => b.addEventListener('click', () => { runScr(b.dataset.r, S.ac); viewsFor(''); }));
$$('#whoSeg [data-w]').forEach(b => b.addEventListener('click', () => { S.flyTab = b.dataset.w; const k = SCN[S.scn] ? S.scn : 'ga'; if (S.flyTab === 'user') hand(k); else if (S.flyTab === 'demo') demo(k, 'ok'); else runScr('up', cur() ? cur().id : 'a321'); viewsFor(S.view === 'path' ? 'side' : ''); }));
$('#coachBtn').addEventListener('change', e => { S.coach = e.target.checked; uiDirty = true; });
$('#cmpPick').innerHTML = Object.keys(CMP).map(k => `<button type="button" data-k="${k}">${CMP[k].n}<small>${CMP[k].s}</small></button>`).join(''); $$('#cmpPick [data-k]').forEach(b => b.addEventListener('click', () => { compare(b.dataset.k); viewsFor('side'); }));
const QS = [['th', 'Pitch'], ['h', 'Height'], ['kt', 'Speed'], ['de', 'Elevator'], ['a', 'Angle'], ['lv', 'Thrust']];
$$('.qseg').forEach(g => { g.innerHTML = QS.map(([k, n]) => `<button type="button" data-q="${k}">${n}</button>`).join(''); g.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { S.q = b.dataset.q; lastPanel = 0; syncUi(); })); });
$$('#prSeg [data-k]').forEach(b => b.addEventListener('click', () => { PR.kind = b.dataset.k; if (PR.kind === 'nose') { prNew(); viewsFor('side'); } else { PR.on = false; prDraw(); uiDirty = true; } }));

/* ---------- Gleichgewicht: Regler und Diagramm ---------- */
const labUi = o => { if (S.mode !== 'lab') lab(Object.assign({}, LAB, o)); else labSet(o); syncUi(); };
$('#lT').addEventListener('input', e => labUi({ T: +e.target.value / 100 })); $('#lV').addEventListener('input', e => labUi({ kt: +e.target.value })); $('#lC').addEventListener('input', e => labUi({ cg: +e.target.value / 100 })); $('#lR').addEventListener('input', e => labUi({ tr: +e.target.value }));
$$('#lF [data-f]').forEach(b => b.addEventListener('click', () => labUi({ conf: +b.dataset.f }))); $$('#lN [data-n]').forEach(b => b.addEventListener('click', () => labUi({ straight: b.dataset.n === '1' })));
let chK = '';
function labPanel() {
  const s = cur(); if (S.mode !== 'lab') return; const A = s.A, [k0, k1] = labKt(LAB.ac), cg = LAB.cg || A.cg; $('#lT').value = LAB.T * 100; $('#lV').min = k0; $('#lV').max = k1; $('#lV').step = A.jet ? 5 : 1; $('#lV').value = LAB.kt; $('#lC').value = cg * 100; $('#lR').value = LAB.tr || 0; $('#lNw').hidden = LAB.ac !== 'pc24';
  setOut('#lTo', Math.round(LAB.T * 100) + ' %'); setOut('#lVo', LAB.kt + ' kt'); setOut('#lCo', Math.round(cg * 100) + ' % MAC'); setOut('#lRo', LAB.tr ? (LAB.tr > 0 ? '+' : '') + neg(LAB.tr) + '°' : 'in trim'); $$('#lF [data-f]').forEach(b => { b.textContent = A.cf[b.dataset.f].n; });
  const f = s.f, dM = f.MT + f.MS - s.f0.MT - s.f0.MS, stop = s.need < 0 ? elDn(A, s.tu) : elUp(A, s.tu), rows = [['Lever arm', `${Math.abs(f.arm).toFixed(2)} m ${f.arm > 0 ? 'below' : 'above'} the CG`], ['Thrust', fmt(s.to ? s.to.thr / 100 : s.thr / 100) / 1 ? ((s.to || s).thr / 1000).toFixed(A.jet && LAB.ac === 'a321' ? 0 : 1) + ' kN' : ((s.to || s).thr / 1000).toFixed(1) + ' kN'], ['Moment of the thrust', `${mom(s, f.MT)} ${f.MT > 0 ? 'nose up' : 'nose down'}`], ['Change since trimmed', Math.abs(dM) < s.f.B * 0.05 ? 'none' : `${mom(s, dM)} ${dM > 0 ? 'nose up' : 'nose down'}`], ['Elevator needed', Math.abs(s.need) < 0.1 ? 'none' : `${Math.abs(s.need).toFixed(1)}° ${s.need < 0 ? 'down (push)' : 'up (pull)'}`], ['Elevator travel used', s.ok ? Math.round(Math.abs(s.need) / stop * 100) + ' %' : 'more than there is']];
  setOut('#labFacts', rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')); setOut('#labNote', !s.ok ? 'The elevator is at its stop and the nose still moves. Less thrust or trim is the only way out.' : A.Ad && LAB.ac === 'c172' ? 'The thrust line passes almost through the centre of gravity. What you see here comes mostly from the slipstream on the tail.' : LAB.ac === 'pc24' && !LAB.straight ? 'With high thrust the jet leaves the nozzle about 3° upwards. The thrust line moves closer to the centre of gravity.' : 'Move the speed: the same thrust moment needs more elevator when you fly slowly.');
  const c = $('#labCv'), dpr = Math.min(2.5, devicePixelRatio || 1), W = c.clientWidth; if (!W) return; const H = Math.round(W * 0.56), key = JSON.stringify(LAB) + W + dpr + isDark(); if (chK === key) return; chK = key; if (c.width !== Math.round(W * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); c.style.height = H + 'px'; }
  // Höhenruder für den gewählten Schub gegen die Fahrt, mit Anschlag
  const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); const cs = getComputedStyle(document.documentElement), mu = cs.getPropertyValue('--ar-muted').trim(), gr = cs.getPropertyValue('--ar-border').trim(), pts = [], h = A.ft * FT, b0 = s.lvl; for (let i = 0; i <= 16; i++) { const kt = lerp(k0, k1, i / 16), o = { kt, conf: LAB.conf, cg, h, straight: LAB.straight }, b = solve(A, o), Ti = idleT(A, b.V, h), r = solve(A, Object.assign({ tu: b.tu + (LAB.tr || 0), T: Ti + (b.f.Tm - Ti) * LAB.T }, o)); pts.push([kt, r.de]); }
  const lo = Math.min(-2, ...pts.map(p => p[1]), s.need), hi = Math.max(2, ...pts.map(p => p[1]), s.need), dn = -elDn(A, s.tu), y0 = Math.max(Math.floor(lo * 1.15), dn * 1.25), y1 = Math.min(Math.ceil(hi * 1.15), 30), X = v => 38 + (v - k0) / (k1 - k0) * (W - 50), Y = v => 24 + (y1 - clamp(v, y0, y1)) / (y1 - y0) * (H - 48), st = [1, 2, 5, 10].find(k => (y1 - y0) / k <= 7) || 10; g.font = `500 11.5px ${FONT}`; g.textBaseline = 'middle';
  for (let v = Math.ceil(y0 / st) * st; v <= y1; v += st) { g.strokeStyle = v ? gr : mu; g.lineWidth = 1; g.beginPath(); g.moveTo(38, Y(v)); g.lineTo(W - 12, Y(v)); g.stroke(); g.fillStyle = mu; g.textAlign = 'right'; g.fillText(neg(v), 32, Y(v)); } g.textAlign = 'left'; g.fillText('Elevator (°), up is +', 6, 10); g.textAlign = 'center'; const sv = [10, 20, 50].find(k => (k1 - k0) / k <= 6); for (let v = Math.ceil(k0 / sv) * sv; v <= k1; v += sv) g.fillText(v + ' kt', clamp(X(v), 52, W - 24), H - 9);
  if (dn > y0) { g.strokeStyle = SC.warn; g.setLineDash([5, 4]); g.lineWidth = 1.8; g.beginPath(); g.moveTo(38, Y(dn)); g.lineTo(W - 12, Y(dn)); g.stroke(); g.setLineDash([]); g.fillStyle = SC.warn; g.textAlign = 'right'; g.fillText('elevator stop', W - 14, Y(dn) + 9); }
  g.strokeStyle = '#1f9d63'; g.lineWidth = 2.6; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.stroke(); g.fillStyle = s.ok ? '#1f9d63' : SC.warn; g.beginPath(); g.arc(X(LAB.kt), Y(s.need), 6, 0, TAU); g.fill(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke();
}
function cmpTable() {
  const run = cmpRun(), row = (n, f, bad) => `<tr><td>${n}</td>${SIMS.map((s, i) => `<td class="${bad && bad(LOGS[i], s) ? 'bad' : ''}">${f(LOGS[i], s)}</td>`).join('')}</tr>`, dg = v => (v > 0 ? '+' : '') + degS(v); let h = `<tr><td></td>${SIMS.map((s, i) => `<th style="--c:${TCOL[i]}"></th>`).join('')}</tr>` + row('Pitch', (L, s) => degS(s.th / DEG), (L, s) => s.sw);
  if (run) return h + row('Change', (L, s) => dg((s.th - s.th0) / DEG)) + (S.cmp === 'speed' || S.cmp === 'nozzle' ? row('Arm', (L, s) => Math.abs(s.f.arm).toFixed(1) + ' m') : row('Line', (L, s) => s.f.arm > 0.3 ? 'below' : s.f.arm < -0.3 ? 'above' : 'near CG'));
  h += row('Speed', (L, s) => Math.round(s.kt) + ' kt', (L, s) => s.sw) + row('Max pitch', L => degS(L.thMax), L => L.thMax > 22); return h + (S.cmp === 'tot' ? row('Settled', L => L.rec ? Math.round(L.rec) + ' s' : 'no', L => !L.rec && S.t > 60) : S.cmp === 'stall' ? row('Stall warning', L => Math.round(L.stall) + ' s', L => L.stall > 12) + row('Height lost', L => fmt(Math.max(0, lostFt(L))) + ' ft') : S.cmp === 'galake' ? row('Height lost', L => fmt(Math.max(0, lostFt(L))) + ' ft', L => lostFt(L) > 80) : row('At the stop', L => Math.round(L.stop) + ' s', L => L.stop > 3));
}
function resHtml() {
  if (!res) return ''; return `<div class="verdict" style="--c:${res.ok ? 'var(--ar-good)' : res.rec ? '#b45309' : 'var(--ar-bad)'}"><b>${res.ok ? 'Well done' : res.rec ? 'Recovered, with something to improve' : 'Not recovered'}</b><ul class="chk">${res.list.map(([k, t]) => `<li class="${k ? 'y' : 'n'}">${t}</li>`).join('')}</ul></div><div class="runs"><button type="button" class="btn prim" data-r="again">Fly again</button><button type="button" class="btn" data-r="path">See the path</button><button type="button" class="btn wide1" data-r="demo">Show me how</button></div>`;
}
$('#resBox').addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (!b) return; const r = b.dataset.r; if (r === 'path') { go('path'); return; } if (r === 'again') hand(S.scn); else { S.flyTab = 'demo'; demo(S.scn, 'ok'); } viewsFor(S.view === 'path' ? 'side' : S.view); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.phase === 'done') { replay(); return; } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', replay); $('#slowBtn').addEventListener('click', () => { S.slow = S.slow === 1 ? 0.5 : S.slow === 0.5 ? 4 : 1; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  if (!SIMS.length) return; const press = (sel, k, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[k]) === String(v))), fly = S.mode === 'fly', usr = userFly(), s = cur(), run = fly && S.who === 'run';
  buildViews(); press('#flyPick [data-k]', 'k', fly && !run ? S.scn : ''); press('#cmpPick [data-k]', 'k', S.mode === 'cmp' ? S.cmp : ''); press('.qseg [data-q]', 'q', S.q); press('#camSeg [data-v]', 'v', S.view); press('#whoSeg [data-w]', 'w', run ? 'run' : fly ? S.who : S.flyTab); press('#runAc [data-ac]', 'ac', run ? S.ac : ''); press('#runPick [data-r]', 'r', run ? S.run : ''); press('#labAc [data-ac]', 'ac', LAB.ac); press('#lF [data-f]', 'f', LAB.conf); press('#lN [data-n]', 'n', LAB.straight ? 1 : 0); $('#coachBtn').checked = S.coach;
  $('#boxScn').hidden = run; $('#boxRun').hidden = !run; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#slowBtn').textContent = S.slow === 1 ? '1×' : S.slow === 4 ? '4×' : '½×'; $('#slowBtn').setAttribute('aria-pressed', S.slow !== 1); $('#timebar').style.display = S.mode === 'lab' ? 'none' : '';
  $('#hudT').hidden = S.mode === 'cmp'; $('#cmp').hidden = S.mode !== 'cmp'; $('#stick').hidden = !fly || run || S.view === 'path' && !(usr && S.phase === 'fly') || phone() && !usr; $('#lev').hidden = $('#stick').hidden;
  setOut('#resBox', resHtml()); if (S.mode === 'lab') labPanel(); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
$('#specs').innerHTML = [['1.5 m below', 'A321neo: thrust line to CG'], ['0.8 to 0.5 m above', 'PC-24: straight or tilted jet'], ['about zero', 'Cessna 172: line almost through the CG'], ['1.2 m above', 'Lake LA-4-200: pusher on a pylon'], ['30 to 40 s', 'Phugoid of an airliner, or longer'], ['44°', 'Highest pitch, Bournemouth 2007']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Grösse ---------- */
function setPx() { const h = stage.clientHeight || 1; PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); setPx(); if (Math.abs(a0 - camera.aspect) > 0.12 && SIMS.length) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function frame(now, dt) {
  advance(dt); placeAll(now, dt); const s = cur();
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  if (camera.position.y < 3 - WPOS.y) camera.position.y = 3 - WPOS.y; shiftView(dt);
  if (now - lastUi > 80 || uiDirty) { lastUi = now; uiDirty = false; updTexts(s); if (S.mode !== 'cmp') setOut('#hudT', hudHtml(s)); else setOut('#cmpTab', cmpTable()); levUi(s); setOut('#tOut', Math.floor(S.t) + ' s'); setOut('#stickCap', lockStick() ? 'Elevator lost' : userFly() ? 'Drag to push or pull' : 'Drag to take over'); }
  if (now - lastPanel > 180) { lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden; if (vis('fly') && S.mode === 'fly') drawChart($('#flyCv'), SIMS, S.q); if (vis('cmp') && S.mode === 'cmp') drawChart($('#cmpCv'), SIMS, S.q); if (vis('lab')) labPanel(); }
  if (!$('#stick').hidden) stickUi(s); renderer.render(scene, camera); updLabels(); updCall(now);
}
function tick(now) { if (!window.__stop) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Los ---------- */
applyTheme(); runScr('up', 'a321'); buildLessons();
function onTab(n) {
  if (n !== 'practice' && PR.on) { PR.on = false; if (S.mode === 'lab') lab({}); } if (!SIMS.length) return;
  if (n === 'cmp' && S.mode !== 'cmp') { compare('power'); viewsFor('side'); }
  else if (n === 'lab') { if (S.mode !== 'lab') lab(); viewsFor(''); }
  else if (n === 'fly' && (S.mode !== 'fly' || S.who === 'demo' && S.flyTab !== 'demo' || S.who === 'run' && S.flyTab !== 'run')) { if (S.flyTab === 'demo') demo('ga', 'ok'); else if (S.flyTab === 'run') runScr('up', 'a321'); else hand('ga'); viewsFor('side'); }
  else if (n === 'practice') { if (PR.kind === 'nose') { if (!PR.st || PR.a2) prNew(); else { PR.on = true; lab(PR.st.lab); prDraw(); } viewsFor('side'); } else prDraw(); }
  syncUi();
}
Rahmen.init({ onTab, onLayout: resize }); resize(); viewsFor(S.view); go(S.view, true); syncUi();
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
