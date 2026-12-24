// Start: Ort wählen, Kameras, Schilder, Werte, Zeitleiste, Bedienung, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0; const tSl = $('#tSl'), phone = () => matchMedia('(max-width:820px)').matches;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
function setPlace(p, view, at) {
  const ch = S.place !== p || setPlace.ac !== S.ac || !setPlace.on; setPlace.on = 1; setPlace.ac = S.ac; S.place = p; if (p === 'four') S.ac = 'c172'; setPlace.ac = S.ac; const run = isRun(); SKY.visible = CLOUDS.g.visible = true; LAND.visible = p !== 'air'; CLOUDS.g.position.y = p === 'air' ? 0 : 620; renderer.toneMappingExposure = 0.95; MOV.m = ''; MOV.t = 0; ROLL.a = 0; ROLL.t = 0;
  const r = p === 'four' ? 42 : 9, c = keyL.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: r * 6 + 60 }); c.updateProjectionMatrix(); if (run) { recompute(); if (at !== undefined) S.t = clamp(at, 0, RUN.T); } else if (p === 'fly' && ch) newFly();
  $('#timebar').hidden = !run; $('#pedals').hidden = p !== 'fly'; stage.classList.toggle('ar-has-time', run); ground(); placeAll(0); go(view || S.view, ch); shadows(); changed();
}

/* ---------- Kameras: [Name, kurz, Ziel, Ort, Faktor für schmale Bilder] in Metern vom Schwerpunkt ---------- */
const G0 = () => FLEET[S.ac].geo, VW = {
  rear: ['From behind', 'Rear', () => S.place === 'air' && S.show === 'g' ? [[0.4, 0.2, 0], [-10.5, 5.2, -6.6]] : [[-0.4, 0.5, 0], [-15.5, 3.4, S.place === 'air' ? 2.2 : 1.2]], 1.5], side: ['From the left', 'Side', () => { const k = S.show === 'p' || S.show === 'g' ? 1.3 : 0; return [[-1.0 + k, 0.2, 0], [2.6 + k, 1.7, -14.0]]; }, 1.5], top: ['From above', 'Top', () => [[-0.8, 0, 0], [-1.6, 19, 0]], 1.45], front: ['From the front', 'Front', () => [[0, 0.3, 0], [13.5, 2.6, 4.2]], 1.5],
  prop: ['At the propeller', 'Prop', () => [[G0().px - 0.3, 0.25, 0], [G0().px + 5.9, 1.6, 4.3]], 1.3], fin: ['At the fin', 'Fin', () => [[G0().fin[0] + 0.9, G0().fin[1] - 0.2, -0.2], [G0().fin[0] - 4.4, G0().fin[1] + 2.6, -4.4]], 1.4], gear: ['At the wheels', 'Wheels', () => [[G0().xm + 0.3, -0.55, 0], [G0().xm + 7.6, 0.0, 1.6]], 1.4],
};
const FOURV = { rear: () => [[14, 1.0, -7], [-58, 24, -7]], top: () => [[0, 0, -7], [-14, 100, -7]], side: () => [[0, 1, 0], [8, 14, -66]], front: () => [[0, 1, 0], [52, 13, 0]] };
const VLIST = { air: ['rear', 'side', 'top', 'prop', 'fin'], run: ['rear', 'side', 'top', 'front', 'gear', 'prop'], four: ['rear', 'top', 'side', 'front'], fly: ['rear', 'top', 'front'] };
function buildViews() { const seg = $('#camSeg'), L = VLIST[S.place]; if (seg._k === S.place) return; seg._k = S.place; seg.innerHTML = L.map(v => `<button type="button" data-v="${v}"><span class="w">${VW[v][0]}</span><span class="s">${VW[v][1]}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); if (LES) LES.refresh(); })); }
// Bezug der Kamera: folgt dem Flugzeug, seitlich nur halb, damit man das Abdriften sieht
const near = () => ['prop', 'gear', 'fin'].includes(S.view), anc = () => { if (S.place === 'air' || !CUR) return [0, 0, 0]; if (S.place === 'four') return [0, FLEET.c172.g.position.y * 0.5, 0]; const k = near() ? 1 : 0.8; return [0, FLEET[S.ac].g.position.y - (near() ? 0 : Math.min(CUR.h, 6) * 0.4), CUR.y * k]; };
function camPose(id) { const as = Math.max(0.5, camera.aspect), v = VW[id], [a, p] = (S.place === 'four' ? FOURV[id] : v[2])(), f = Math.max(1, v[3] / as) * (shiftView.h && !phone() && stage.clientWidth < 760 ? 1.28 : 1) * (id === 'prop' && S.show === 'g' ? 1.2 : 1), o = V(...anc()), tn = q => isRun() && S.place === 'run' && CUR && ['prop', 'gear', 'fin'].includes(id) ? q.applyAxisAngle(V(0, 1, 0), -CUR.psi) : q, t = tn(V(...a)).add(o), q = tn(V(...p)).add(o); return { t, p: t.clone().add(q.sub(t).multiplyScalar(f)) }; }
function shiftView() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const s = phone() ? S.place === 'fly' ? [0.05, 0.10] : [0.06, 0.05] : S.place === 'fly' ? [0.08, 0.06] : w / h < 1.35 ? [0.10, 0.03] : [0.08, 0.02]; if (!phone() && shiftView.h) s[0] = Math.min(0.2, 110 / w + 0.04); camera.setViewOffset(w, h, Math.round(s[0] * w), Math.round(s[1] * h), w, h); }   // Platz für die Wertekarte oben rechts
let tw = null;
function go(id, instant) {
  go.n = performance.now();
  if (!VLIST[S.place].includes(id)) id = VLIST[S.place][0]; buildViews(); S.view = id; const c = camPose(id); $$('#camSeg [data-v]').forEach(e => { const on = e.dataset.v === id, sg = $('#camSeg'); e.setAttribute('aria-pressed', on); if (on && sg.scrollWidth > sg.clientWidth) sg.scrollLeft = e.offsetLeft - (sg.clientWidth - e.offsetWidth) / 2; });
  const four = S.place === 'four'; controls.minDistance = 1.6; controls.maxDistance = four ? 260 : 75; controls.maxPolarAngle = S.place === 'air' ? Math.PI * 0.96 : Math.PI * 0.493; shiftView(); camera.near = four ? 0.5 : 0.12; camera.far = 14000; camera.updateProjectionMatrix(); changed(); go.a = anc();
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
}

/* ---------- Schilder ---------- */
const FX = (x, y, z) => FXG.localToWorld(V(x, y, z)), tipOf = (a, k) => { const v = V(0, (a.userData.L || 1) * (k === undefined ? 1 : k), 0); return a.localToWorld(v); }, vis = (...a) => () => FXG.visible && a.every(x => x.visible), lenOf = a => { a.userData.L = a.userData.hd.position.y; return a; };
const AT = (a, k) => () => tipOf(lenOf(a), k);
const LYAW = label('Yaw', '', FXC.y, () => YAWP.localToWorld(YAW.pt((CUR && CUR.sum < 0 ? -1 : 1) * 0.5)), () => FXG.visible && YAW.visible, 1);
label('Rudder', '', FXC.r, () => E.ru.visible ? tipOf(lenOf(E.ru), 1) : YAWP.localToWorld(YRU.pt(0.4)), () => FXG.visible && (E.ru.visible || YRU.visible), 2);
label('Propeller turns', '', '#8796ab', () => E.rot.localToWorld(E.rot.pt(Math.PI / 2 + 0.3 * PE.AC[S.ac].dir)), vis(E.rot), 4); label('Torque reaction', '', FXC.t, () => E.rea.localToWorld(E.rea.pt(Math.PI / 2 - 0.5 * PE.AC[S.ac].dir)), vis(E.rea), 1);
const LWL = label('Left wheel', '', FXC.t, () => FX(...E.wl.position), vis(E.wl), 1), LWR = label('Right wheel', '', FXC.t, () => FX(...E.wr.position), vis(E.wr), 1);
label('More lift', '', FXC.t, () => (CUR.ail > 0 ? AT(E.al) : AT(E.ar))(), vis(E.al), 2); label('Less lift', '', FXC.t, () => (CUR.ail > 0 ? AT(E.ar) : AT(E.al))(), vis(E.al), 3);
label('Slipstream', '', '#2f8bff', () => FX(FLEET[S.ac].geo.px - 1.6, PE.AC[S.ac].D * 0.46, 0), () => FXG.visible && STR.visible && S.view !== 'fin', 2); label('Air at the fin', '', '#0b57d0', AT(E.fw, 0), vis(E.fw), 1); label('Side force', '', FXC.s, AT(E.ff, 0), vis(E.ff), 1);
label('Fin offset', '', FXC.y, () => FINL.localToWorld(V(-1.3, 0, 0)), vis(FINL), 1); label('Down-going blade', '', FXC.p, AT(E.pr), vis(E.pr), 1); label('Up-going blade', '', '#3f8fe8', AT(E.pl), vis(E.pl), 1); label('Thrust', '', '#8796ab', AT(E.th), vis(E.th), 2); label('Airflow', '', '#6fb0ea', AT(WINDS[2], 0), vis(WINDS[2]), 2);
label('You push here', '', '#d99a00', AT(E.g1, 0.35), vis(E.g1), 1); label('It acts here', '', FXC.g, AT(E.g2, 0.35), vis(E.g2), 1);
label('With rudder', '', '#7ea8e0', () => FLEET[S.ac].gh.localToWorld(V(0, 1.6, 0)), () => S.place === 'run' && S.foot === 'none' && !!FLEET[S.ac].gh && FLEET[S.ac].gh.visible, 2); label('Feet off', '', '#7ea8e0', () => FLEET[S.ac].gh.localToWorld(V(0, 1.6, 0)), () => S.place === 'run' && S.foot === 'pilot' && !!FLEET[S.ac].gh && FLEET[S.ac].gh.visible, 2);
const ONLY = { s: 'Slipstream only', t: 'Torque only', p: 'P-factor only', g: 'Precession only' }; for (const k of FOUR) label(ONLY[k], '', FXC[k], () => QU[k].localToWorld(V(0, 2.2, 0)), () => S.place === 'four' && !!QU[k], 1);

/* ---------- Werte oben rechts und Ansage ---------- */
const hudTab = $('#hudTab'), row = (n, a, bad) => `<tr><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`, setOut = (id, v) => { const e = $(id); if (e.textContent !== v) e.textContent = v; };
function hudHtml() {
  const c = CUR, A = PE.AC[S.ac]; if (!c) return ['', '']; if (S.place === 'four') return ['Off the own line', FOUR.map(k => row(FXN[k], QU[k] && QU[k].q ? dev(QU[k].q.y) : '')).join('')];
  const k = S.show, x = k === 't' ? row('Torque', nm(c.Q)) + (c.air ? row('Rolls to the', A.contra || Math.abs(c.roll) < 200 && c.Q < 50 ? 'no side' : side(c.roll)) : row('Left wheel', kg(c.wl)) + row('Right wheel', kg(c.wr))) : k === 's' ? row('Air twist', A.contra ? 'none' : f1(c.sw) + '°') + row('Yaw from it', yawT(c.ns)) : k === 'p' ? row('Propeller tilt', f1(c.al) + '°') + row('Yaw from it', yawT(c.np)) : k === 'g' ? row('Propeller', fmt(Math.round(c.rpm / 10) * 10) + ' rpm') + (S.place === 'air' ? '' : row('Yaw from it', yawT(c.ng))) : row('Pedal needed', pedT(c.need), Math.abs(c.need - c.ru) > 0.15);
  return [A.n.replace(', contra-rotating', ''), row('Airspeed', Math.round(c.kt) + ' kt') + (S.place === 'air' ? row('Power', S.pw + ' %') : row('Off the centre', dev(c.y), Math.abs(c.y) > 10)) + x + (k === 'y' ? row('Pedal', pedT(c.ru)) : '')];
}
const callEl = $('#call');
function updCall() {
  const c = CUR, A = PE.AC[S.ac], L = A.dir > 0 ? 'left' : 'right', Rr = A.dir > 0 ? 'right' : 'left'; let m = null; if (!c) return;
  if (S.place === 'fly') m = FLY.res || (Math.abs(c.y) > 12 ? ['red', 'Back to the middle', `Press ${c.y < 0 ? 'right' : 'left'}`] : c.air ? ['green', 'Airborne', 'Keep it straight'] : FLY.s.ev.tail && !FLY.s.ev.rot && c.q < -1 ? ['amber', 'Tail comes up', A.contra ? '' : `Swing to the ${L}`] : c.t < 3 ? ['blue', 'Power comes in', A.contra ? 'No swing' : `${Rr[0].toUpperCase() + Rr.slice(1)} rudder`] : ['blue', 'Take-off roll', 'Hold the centre line']);
  else if (S.place === 'four') m = S.t < 2 ? ['blue', 'Full power', 'No rudder'] : RUN.ev.lift && S.t > RUN.ev.lift ? ['blue', 'Airborne', 'Nose high, P-factor starts'] : QR.s.ev.off && S.t > QR.s.ev.off ? ['red', 'Slipstream', 'Off the runway'] : ['blue', 'Take-off roll', ''];
  else if (S.place === 'run') m = RUN.ev.off && S.t > RUN.ev.off ? ['red', 'Off the runway', `Swing to the ${side(c.y)}`] : !c.air && Math.abs(c.psi) > 0.5 ? ['red', 'Out of control', `Swing to the ${side(c.psi)}`] : c.air ? ['green', 'Climb', 'Full power, nose high'] : c.q > 1 ? ['amber', 'Rotation', A.contra || S.show !== 'g' ? 'The nose goes up' : `Precession yaws ${Rr}`] : c.q < -1 ? ['amber', 'Tail comes up', A.contra || S.show !== 'g' ? 'The nose goes down' : `Precession yaws ${L}`] : S.t < 2.5 ? ['blue', 'Power comes in', ''] : ['blue', 'Take-off roll', S.foot === 'none' ? 'No rudder' : ''];
  else if (S.show === 'g') { const h = MOV.m; m = A.contra ? ['blue', 'Two propellers', 'The gyro forces cancel'] : h && MOV.t < 4.2 ? ['green', MV[h][1], 'Precession: ' + MV[gyRes(h, A.dir)][1].toLowerCase().replace(' goes', '')] : ['blue', 'Back to the start', '']; }
  else if (S.show === 't') m = S.hands ? ['blue', 'Hands on', Math.abs(c.ail) > 0.01 ? 'Aileron holds the wings level' : 'No aileron needed'] : Math.abs(c.roll) < 200 ? ['blue', 'Hands off', 'No torque, no roll'] : ['amber', 'Hands off', `Rolls to the ${side(c.roll)}`];
  else if (S.show === 's') m = A.contra ? ['blue', 'Straight slipstream', 'No swing'] : Math.abs(c.ns) < 60 ? ['blue', 'Little power', 'The air hardly turns'] : ['blue', S.kt < PE.AC[S.ac].climb * 0.95 ? 'Tight corkscrew' : S.kt > PE.AC[S.ac].climb * 1.3 ? 'Stretched corkscrew' : 'Corkscrew', `Nose to the ${side(c.ns)}`];
  else if (S.show === 'p') m = c.T < 60 ? ['blue', 'Almost no thrust', 'Almost no P-factor'] : Math.abs(c.al) < 2.5 ? ['blue', 'No tilt', 'Almost no P-factor'] : c.al < 8 ? ['blue', 'Some angle', `Nose to the ${side(c.np)}`] : ['amber', 'Large angle', `Strong P-factor, nose ${side(c.np)}`];
  else { const n = c.need - c.ru; m = Math.abs(n) < 0.035 ? ['green', 'Balanced', 'The ball is in the middle'] : ['amber', `Nose to the ${side(-n)}`, `Press the ${side(n)} pedal`]; }
  const k = m.join(); if (callEl._k === k) return; callEl._k = k; callEl.className = 'on ' + m[0]; callEl.innerHTML = `<b>${m[1]}</b><span>${m[2]}</span>`; $('#hint').classList.add('gone');
}

/* ---------- Bedienung ---------- */
$$('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act))); for (const [id, k] of [['#ktSl', 'kt'], ['#pwSl', 'pw'], ['#pdSl', 'ped']]) $(id).addEventListener('input', e => { S[k] = +e.target.value; if (k === 'pw') S.auto = null; syncUi(); }); $('#ghBtn').addEventListener('change', e => act('ghost:' + (e.target.checked ? 1 : 0)));
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', mmss = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
function togglePlay() { if (S.place === 'fly') { if (FLY.res) act('new:' + S.ac); else S.play = !S.play; return; } if (!isRun()) return; if (!S.play && S.t >= RUN.T - 0.05) S.t = 0; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => act('play:1')); $('#rateBtn').addEventListener('click', () => { S.rate = { 1: 0.5, 0.5: 0.25, 0.25: 2, 2: 1 }[S.rate] || 1; syncUi(); }); tSl.addEventListener('input', () => { S.play = false; S.t = clamp(+tSl.value, 0, RUN ? RUN.T : 0); changed(); syncUi(); });
$('#againBtn').addEventListener('click', () => act('new:' + S.ac)); $('#pedSl').addEventListener('input', e => { FLY.ped = +e.target.value / 100; KEYS.used = 0; }); for (const [id, k] of [['#pedL', 'l'], ['#pedR', 'r']]) { const b = $(id), set = v => { KEYS[k] = v; b.classList.toggle('on', v); }; b.addEventListener('pointerdown', e => { set(true); try { b.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => set(false)); b.addEventListener('contextmenu', e => e.preventDefault()); }
const KM = { a: 'l', d: 'r', arrowleft: 'l', arrowright: 'r' }; document.addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || /TEXTAREA|SELECT/.test(e.target.tagName)) return; const k = e.key.toLowerCase(); if (S.place === 'fly' && KM[k] && !(e.target.classList && e.target.classList.contains('ar-tab'))) { KEYS[KM[k]] = true; $(KM[k] === 'l' ? '#pedL' : '#pedR').classList.add('on'); e.preventDefault(); return; } if (k === ' ' && !/BUTTON|INPUT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
document.addEventListener('keyup', e => { const k = KM[e.key.toLowerCase()]; if (k) { KEYS[k] = false; $(k === 'l' ? '#pedL' : '#pedR').classList.remove('on'); } }); window.addEventListener('blur', () => { KEYS.l = KEYS.r = false; $('#pedL').classList.remove('on'); $('#pedR').classList.remove('on'); });
function syncUi() {
  buildViews(); $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', lesActive(b.dataset.act))); const [a, z] = LIM(), k = $('#ktSl'); k.min = a; k.max = z; if (!k.matches(':active')) k.value = S.kt; if (!$('#pwSl').matches(':active')) $('#pwSl').value = S.pw; if (!$('#pdSl').matches(':active')) $('#pdSl').value = S.ped; setOut('#ktOut', S.kt + ' kt'); setOut('#pwOut', S.pw ? S.pw + ' %' : 'idle'); setOut('#pdOut', pedT(S.ped / 100)); $('#ghBtn').checked = S.ghost; $$('[data-box=g]').forEach(e => { e.hidden = S.show !== 'g'; });
  if (RUN) { tSl.max = RUN.T; tSl.value = S.t; } setOut('#tOut', mmss(S.t)); setOut('#rateBtn', { 0.5: '×½', 0.25: '×¼' }[S.rate] || '×' + S.rate); const pb = $('#playBtn'); if (pb._p !== S.play) { pb._p = S.play; pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); } $('#pedals').classList.toggle('done', !!FLY.res);
  if (LES) { LES.refresh(); lesAfter(); } uiDirty = true; lastPanel = 0;
}
$('#specs').innerHTML = [['Clockwise propeller, nose goes', 'left'], ['Pilot presses', 'right'], ['Torque, slipstream, P-factor largest', 'slow, full power'], ['Precession acts later by', '90°'], ['Raising the tail yaws', 'left'], ['Lifting the nose yaws', 'right']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');

/* ---------- Grösse, hell und dunkel ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); FL.px.value = 1.1 * Math.tan(camera.fov * DEG / 2) / h * (LOW ? 1.4 : 1); const a0 = camera.aspect; camera.aspect = w / h; shiftView(); camera.updateProjectionMatrix(); if (Math.abs(a0 - camera.aspect) > 0.05) go(S.view, true); dirty = uiDirty = true; }
window.addEventListener('resize', resize); const themeCh = () => { applyTheme(); shadows(); changed(); };
new MutationObserver(themeCh).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', themeCh);

/* ---------- Bildschleife ---------- */
const TRACE = () => S.place === 'four' ? null : S.place === 'fly' ? drawBal : CHART === 'time' ? drawTime : S.show === 'p' ? drawBlades : drawBal;
function drawPanels(now) { if (now - lastPanel < 250) return; lastPanel = now; for (const [id, f] of [['#balCv', drawBal], ['#needCv', drawNeed], ['#timeCv', drawTime], ['#trackCv', drawTrack], ['#flCv', drawTrack], ['#flTCv', drawTime]]) { const e = $(id); if (e && e.offsetParent !== null) f(chartBase(e)); } lesAfter(); }
const hudOn = () => $('#hud').offsetParent !== null;
let last = performance.now(), lastUi = 0;
function frame(now, dt) {
  const run = S.play ? dt : 0; if (isRun() && S.play) { S.t = Math.min(RUN.T, S.t + dt * S.rate); if (S.t >= RUN.T) { S.play = false; syncUi(); } } if (S.place === 'fly' && S.play) { flyStep(dt); if (FLY.res) syncUi(); }
  placeAll(S.place === 'air' ? dt : run * (isRun() ? S.rate : 1), run > 0); const a = anc(), o = go.a || a; go.a = a; const dl = V(a[0] - o[0], a[1] - o[1], a[2] - o[2]); if (dl.lengthSq()) for (const q of [camera.position, controls.target].concat(tw ? [tw.p0, tw.t0, tw.p1, tw.t1] : [])) q.add(dl);
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update(); if (S.place !== 'air' && camera.position.y < 0.3) camera.position.y = 0.3;
  if (now - lastUi > 150 || uiDirty) { lastUi = now; uiDirty = false; const ho = hudOn(); if (ho !== shiftView.h) { shiftView.h = ho; shiftView(); if (stage.clientWidth < 760 && !phone() && now - (go.n || 0) < 3000) go(S.view); } const [ti, h] = hudHtml(), tc = $('#trace'), tf = TRACE(); setOut('#hudT', ti); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; } updCall(); const hd = phone() || !tf; if (tc.hidden !== hd) tc.hidden = hd; if (!hd) tf(small(tc)); if (isRun()) { setOut('#tOut', mmss(S.t)); if (document.activeElement !== tSl || S.play) tSl.value = S.t; } if (S.place === 'fly') setOut('#pedOut', pedT(FLY.ped)); const c = CUR; if (c) { LYAW.d.style.setProperty('--c', FXC[S.show]); if (LWL.show()) { setLabel(LWL, 'Left wheel ' + kg(c.wl)); setLabel(LWR, 'Right wheel ' + kg(c.wr)); } } }
  renderer.render(scene, camera); updLabels(); drawPanels(now);
}
function tick(now) { if (window.PEF.stop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Start ---------- */
buildLessons(); applyTheme();
const base = (o, p, v) => { const a = S.ac === 'contra' && p !== 'fly' ? 'xiv' : S.ac; Object.assign(S, DEF()); S.ac = a; Object.assign(S, o); CHART = ''; S.play = true; S.rate = 1; if (S.place === p) setPlace.on = 0; setPlace(p, v); };
const TABP = { flight: () => { if (S.place !== 'air') base({ kt: PE.AC[S.ac === 'contra' ? 'xiv' : S.ac].climb }, 'air', 'rear'); }, takeoff: () => { if (S.place !== 'run') base({ foot: 'pilot', ghost: true }, 'run', 'rear'); }, fly: () => { if (S.place !== 'fly') base({ ac: 'c172' }, 'fly', 'rear'); } };
Rahmen.init({ onTab: n => { if (TABP[n]) TABP[n](); changed(); syncUi(); }, onLayout: resize });
setPlace('air', 'rear'); resize(); syncUi(); go('rear', true);
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
