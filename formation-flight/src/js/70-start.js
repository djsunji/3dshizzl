// Start: Kameras, Schilder, Anzeigen, Bedienung, Bildschleife.
const VIEWS = {
  surf: [['back', 'Behind both', 'Behind'], ['cross', 'Straight from behind', 'Straight'], ['above', 'From above', 'Above'], ['forces', 'Forces', 'Forces'], ['cockpit', 'From the cockpit', 'Cockpit']],
  goose: [['back', 'Behind the geese', 'Behind'], ['above', 'From above', 'Above'], ['side', 'From the side', 'Side']],
  pair: [['all', 'Whole ocean', 'All'], ['chase', 'With the follower', 'Follower'], ['above', 'From above', 'Above']],
  fly: [['back', 'Behind you', 'Behind'], ['cross', 'Straight from behind', 'Straight'], ['cockpit', 'From the cockpit', 'Cockpit']],
};
const VL = () => VIEWS[geese() ? 'goose' : S.mode];
let tw = null, lastC = null, moved = false; controls.addEventListener('start', () => { tw = null; moved = true; });
const hudW = () => { const h = $('#hud'); return getComputedStyle(h).display !== 'none' ? h.offsetWidth : 0; }; let hudL = -1;
const unter = () => phone() && !inAir();   // Handy, Karte: Szene unter die Wertekarte statt daneben
const frei = () => unter() ? 1 : Math.max(phone() ? 0.7 : 0.55, 1 - (hudW() ? hudW() + 16 : 0) / Math.max(1, stage.clientWidth));
function camPose(id) {
  const as = camera.aspect * frei(); let f = Math.max(phone() ? 1.02 : 1, 1.35 / Math.max(0.5, as));
  if (S.mode === 'pair') { const g = Math.max(1, (phone() ? 2.3 : 2.05) / Math.max(0.5, as)); if (id === 'chase' && MAPAT) { const b = MAPAT.B; return { t: V(b.x - 5, b.y, b.z), p: V(b.x + 24 * f, b.y + 13 * f, b.z + 20 * f) }; } if (id === 'above') return { t: V(-6, 0, 2), p: V(-6, 165 * g, 36 * g) }; return { t: V(-6, 0, -4), p: V(-6, 98 * g, 104 * g) }; }
  if (geese()) { f = Math.max(1, 1.95 / Math.max(0.5, as)); if (id === 'above') return { t: V(-2.3, 0, 0), p: V(-3.2, 13.5 * f, 0.02) }; if (id === 'side') return { t: V(-2.5, 0, 0), p: V(-1.5, 0.9, 12 * f) }; return { t: V(-1.7, -0.1, 0), p: V(-11.5 * f, 3.1 * f, 1.2) }; }
  const gap = GAP(), x = -gap, y = folZ(), z = folY(), zc = 10 + clamp(z, -40, 170) * 0.3, big = S.real && S.mode === 'surf';
  if (id === 'cockpit') return { t: V(x + 160, y + 1.4, z - 160 * (z / gap) * 0.55), p: V(x + PL.a350.half - 3 || x + 30, y + 2.4, z) };
  if (id === 'forces') return { t: V(x + 9, y + 6, z + 2), p: V(x + 90 * f, y + 30 * f, z + 122 * f) };
  if (id === 'cross') return { t: V(x, -10, 32), p: V(x - 225 * f, -6, 32) };
  if (id === 'above') return big ? { t: V(x * 0.52, 0, 10), p: V(x * 0.52 - 10, 2050 * f, 10) } : { t: V(x * 0.55, 0, zc), p: V(x * 0.55 - 6, 540 * f, zc) };
  return big ? { t: V(x + 240, 0, z * 0.25), p: V(x - 300 * f, 85 * f, z + 70 * f) } : { t: V(x + 62, -4, zc), p: V(x - 205 * f, 78 * f, zc + 92 * f) };
}
function go(id, instant) {
  const L = VL(); if (!L.some(v => v[0] === id)) id = L[0][0]; S.view = id; moved = false; hudL = hudW(); buildViews(); if (inAir()) { calc(); } else placePair(0, performance.now());
  const c = camPose(id), far = S.mode === 'pair' ? 'map' : geese() ? 'goose' : id === 'cockpit' ? 'cock' : S.mode + (S.real ? 'r' : ''), jump = go.k !== far; go.k = far; controls.minDistance = geese() ? 2 : inAir() ? 30 : 8; controls.maxDistance = geese() ? 60 : inAir() ? 6000 : 520; controls.maxPolarAngle = inAir() ? Math.PI * 0.85 : Math.PI * 0.49; controls.enabled = id !== 'cockpit'; go.f = 38; lastC = null;
  if (instant || jump || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); tw = null; controls.update(); uiDirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 }; uiDirty = true;
}
function buildViews() { const sgm = $('#camSeg'), k = geese() ? 'goose' : S.mode; if (sgm._k !== k) { sgm._k = k; sgm.innerHTML = VIEWS[k].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); sgm.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); if (LES) LES.refresh(); })); } $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view)); }
function setMode(m, view) { S.mode = m; go(view || VL()[0][0]); syncUi(); }

/* ---------- Schilder ---------- */
const lp = V(0, 0, 0), air = () => inAir() && !geese(), wide = () => air() && !/forces|cockpit/.test(S.view), pairs = () => S.mode === 'pair';
label('Leader', '', '#5a6b80', () => lp.set(0, S.view === 'above' ? 0 : 17, S.view === 'above' ? 44 : 0), () => air() && S.view !== 'forces', 2);
const lbF = label('Follower', '', '#d6246e', () => lp.set(FOL.x, folZ() + (S.view === 'above' ? 0 : 15), folY() + (S.view === 'above' ? 50 : 0)), wide, 1);
const cutOn = () => wide() && CUT.visible && S.map === 'air';
label('Rising air', '', '#1fc46b', () => lp.set(FOL.x, -K.sink + 34, K.drift + K.h + 38), cutOn, 3); label('Sinking air', '', '#e23d6d', () => lp.set(FOL.x, -K.sink - 32, K.drift), cutOn, 4);
label('Safe place', '', '#d9a400', () => lp.set(FOL.x, SPOT.y - 13, SPOT.z + 4), () => wide() && RING.visible && Math.hypot(folY() - SPOT.z, folZ() - SPOT.y) > 9, 3);
label('Vortex', '', '#8fb8e8', () => lp.set(FOL.x * 0.55, -K.sink * 0.55 + 12, K.drift * 0.55 - K.h), () => wide() && S.view !== 'cross' && STR[0].visible, 5);
label('Track of the leader', '', '#5a6b80', () => lp.set(FOL.x * 1.35, 2, 0), () => TRK.visible && S.view !== 'cross', 4); label('Where the wake goes', '', '#2a9bdc', () => lp.set(FOL.x * 1.35, -K.sink * 1.35, K.drift * 1.35), () => AXIS.visible && S.view !== 'cross', 3);
label('Where the vortex may be', '', '#8796ab', () => lp.set(FOL.x, -K.sink + K.uz + 9, K.drift - K.h), () => UNC.visible, 4); label('Contrails', '', '#8fa9c8', () => lp.set(FOL.x * 1.25, 14, 10), () => wide() && S.hum, 5);
const onF = () => air() && S.view === 'forces'; label('Lift', '', '#3ddc84', () => lp.copy(FP.lift), onF, 1); label('Push forward', '', '#d9a400', () => lp.copy(FP.push), () => onF() && FA.push.visible && RES.tilt > 0.1, 3); label('Pull backward', '', '#e23d6d', () => lp.copy(FP.push), () => onF() && FA.push.visible && RES.tilt < -0.1, 3); const lbTh = label('Thrust', '', '#ff9a2e', () => lp.copy(FP.thr), onF, 2); label('Drag', '', '#ff4d6a', () => lp.copy(FP.drag), onF, 4); label('Upwash', '', '#1fc46b', () => lp.copy(FP.up), () => onF() && RES.w > 0.3, 3);
label('Rising air', 'behind the wing tip', '#1fc46b', () => lp.set(GP.V[2][0], -0.75, GP.V[2][2] + 0.45), () => geese() && S.view !== 'above', 3); label('First goose', 'no help', '#8796ab', () => lp.set(0, 0.35, 0), geese, 2);
const LC = [0, 1, 2, 3].map(i => label('City', '', '#1d6fe0', () => lp.copy(DOTS[i].position).add(V(0, -0.6, 2)), () => pairs() && !(i === 1 && S.pair === 'zrh'), 3)); label('Rendezvous', '', '#d9a400', () => lp.copy(DOTS[4].position).add(V(0, 1, 0)), () => pairs() && DOTS[4].visible, 2); label('Split', '', '#d9a400', () => lp.copy(DOTS[5].position).add(V(0, 1, 0)), () => pairs() && DOTS[5].visible, 3);
label('Leader', '', '#5a6b80', () => lp.copy(MAPAT.A).add(V(0, 3, 0)), () => pairs() && !!MAPAT && MAPAT.w.st !== 'pair', 4); const lbM = label('Follower', '', '#d6246e', () => lp.copy(MAPAT.B).add(V(0, 3.4, 0)), () => pairs() && !!MAPAT, 1);

/* ---------- Werte, Ansage ---------- */
let uiDirty = true, lastPanel = 0; const row = (n, a, c, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${c || 'ok'}">${a}</td></tr>`, kurz = (a, b) => phone() ? b : a;
const pc = v => (v < -0.05 ? '−' : '') + f1(Math.abs(v)) + ' %', RIDE = ['smooth', 'light shaking', 'rough', 'out of control'], fpm = w => (w < 0 ? '−' : '+') + t10(Math.abs(w) * 196.85) + ' ft/min', hm = h => Math.floor(h + 1e-6) + ' h ' + String(Math.floor(h % 1 * 60)).padStart(2, '0');
const ST = { wait: 'before take-off', join: 'to the rendezvous', pair: 'surfing', split: 'to the destination', alone: 'alone', end: 'landed' };
function hudHtml() {
  if (geese()) return row('Geese', '9') + row(kurz('Behind each wing tip', 'Wing tips'), 'rising air', 'good') + row('First goose', 'works hardest');
  if (pairs()) { const p = PLN(), w = FF.where(p, hour()); return row('Follower', ST[w.st]) + row('Detour', p.J ? fmt(p.detour) + ' NM' : '–') + row('Speed to join', p.J ? 'M ' + p.M.toFixed(2) : '–', p.J && Math.abs(p.M - 0.85) > 0.012 ? 'bad' : 'ok', 1) + row(kurz('Fuel, whole flight', 'Fuel'), !p.J ? 'no meeting' : (p.net < 0 ? '+' : '−') + t10(Math.abs(p.net)) + ' kg', p.ok ? 'good' : 'bad'); }
  const r = RES, a = Math.abs(r.roll); return row('Fuel saved', pc(r.save), r.save > 1 ? 'good' : r.save < -0.5 ? 'bad' : 'ok') + row(kurz('Air at the wing', 'Air'), kurz(fpm(r.w), (r.w < 0 ? '−' : '+') + f1(Math.abs(r.w)) + ' m/s')) + row(kurz('Aileron needed', 'Aileron'), a > 100 ? 'over 100 %' : fmt(a) + ' %', a > 45 ? 'bad' : 'ok') + row('Ride', RIDE[FF.ride(r)], FF.ride(r) > 1 ? 'bad' : 'ok') + (S.mode === 'fly' ? '' : row(kurz('To the side of the leader', 'To the side'), mt(Math.abs(CUR.y)), '', 1) + row(kurz('Time behind the leader', 'Behind'), f1(K.t) + ' s', '', 1));
}
function state(r) { if (r.lost) return ['red', 'Not controllable: too much roll']; if (r.save < -1.5) return ['red', 'Sinking air: more fuel']; if (Math.abs(r.roll) > 45) return ['red', 'Strong roll']; if (r.rough > 0.5) return ['red', 'Too close to the vortex']; if (r.save >= 4) return r.rough > 0.24 ? ['amber', 'Good saving, but shaking'] : ['green', 'Safe place: good saving']; if (r.save >= 1.2) return ['blue', 'Some saving']; return ['blue', 'Almost no saving']; }
const callEl = $('#call'); function updCall() {
  let c; if (geese()) c = ['blue', 'Canada geese', 'Each flies in rising air']; else if (pairs()) { const p = PLN(), w = FF.where(p, hour()); c = !p.J ? ['red', 'Too late', 'No rendezvous possible'] : !p.ok ? ['amber', FF.CITY[p.a][0] + ' – ' + FF.CITY[p.b][0], 'Not worth it: more fuel'] : { wait: ['blue', 'Follower', 'Waiting for take-off'], join: ['blue', 'Follower', 'Flying to the rendezvous'], pair: ['green', 'Wake surfing', `Saving ${f1(S.save)} % fuel`], split: ['blue', 'Follower', 'Alone again'], end: ['green', 'Arrived', `${t10(p.net)} kg saved`], alone: ['blue', 'Follower', 'Alone'] }[w.st]; }
  else if (S.mode === 'fly') { const s = state(RES), r = FLY.done && flyRes(); c = FLY.done ? [r.st > 1 ? 'green' : 'amber', 'Result', r.t] : FLY.brk && !FLY.out ? ['red', 'Break off', 'Leave the wake: fly right'] : FLY.brk ? ['green', 'Break off', 'Clear of the wake'] : FLY.t < 25 && RES.save < 4 && Math.abs(FLY.y - FLY.k0) > 12 ? ['blue', 'Join', 'Move left to the safe place'] : [s[0], pc(RES.save), s[1]]; }
  else { const s = state(RES); c = [s[0], FF.AC[kind()].s, s[1]]; }
  const key = c.join(); if (callEl._k === key) return; callEl._k = key; callEl.className = 'on ' + c[0]; callEl.innerHTML = `<small>${c[1]}</small><b>${c[2]}</b>`;
}
const cardOf = () => pairs() ? 'fuel' : geese() ? '' : S.mode === 'fly' || S.view === 'cockpit' ? 'map' : S.card;
function drawCards() { const k = cardOf(), c = $('#hudCv'); c.hidden = !k; $('#hudCap').textContent = k ? CARDS[k][3] : ''; if (k) { if (c.width !== CARDS[k][1] || c.height !== CARDS[k][2]) { c.width = CARDS[k][1]; c.height = CARDS[k][2]; } CARDS[k][0](c); } const vis = n => { const e = $(`[data-panel=${n}]`); return !e.hidden && e.offsetWidth; }; if (vis('surf') && S.mode === 'surf') { drawCurve($('#curCv')); drawBack($('#backCv')); } if (vis('pair')) drawFuel($('#fuelCv')); if (vis('fly') && S.mode === 'fly') drawScore($('#scoreCv')); }

/* ---------- Menü ---------- */
const setOut = (id, h) => { const e = typeof id === 'string' ? $(id) : id; if (e && e._h !== h) { e._h = h; e.innerHTML = h; } };
const pick = (id, L, k) => { $(id).innerHTML = L.map(([v, a, b]) => `<button type="button" data-p="${k}:${v}">${a}${b ? `<small>${b}</small>` : ''}</button>`).join(''); };
pick('#whoSeg', [['a350', 'A350-900', 'same size'], ['a321', 'A321neo', 'much smaller'], ['goose', 'Geese', 'the original']], 'who'); pick('#mapSeg', [['air', 'Air', 'up and down'], ['fuel', 'Fuel', 'saved or lost'], ['off', 'Off', 'only vortices']], 'map');
pick('#pairSeg', Object.entries(FF.PAIRS).map(([k, [a, b]]) => [k, FF.CITY[a][0] + ' – ' + FF.CITY[b][0], { zrh: 'same destination', lon: 'almost the same way', fra: 'splits off early', lis: 'far to the south' }[k]]), 'pair');
pick('#daySeg', [['calm', 'Calm air', 'the wake stays put'], ['wind', 'Changing wind', 'the wake moves'], ['brk', 'Break off', 'leave when told']], 'day');
$$('[data-p]').forEach(b => b.addEventListener('click', () => act(b.dataset.p)));
const slide = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); syncUi(); }); slide('#ySl', v => { S.y = v; }); slide('#zSl', v => { S.z = v; }); slide('#dSl', v => { S.d = v / 10; }); slide('#mSl', v => { S.m = v; }); slide('#wSl', v => { S.wind = v; }); slide('#sSl', v => { S.save = v / 2; }); slide('#lSl', v => { S.late = v; });
const tog = (id, k) => $(id).addEventListener('change', e => { S[k] = e.target.checked; if (k === 'real') go(S.view); syncUi(); }); tog('#lblBtn', 'labels'); tog('#realBtn', 'real'); tog('#humBtn', 'hum'); tog('#uncBtn', 'unc'); tog('#autoBtn', 'auto'); tog('#peekBtn', 'peek');
// Steuerkreuz: halten zum Fliegen
const hold = (x, z) => { HAND.x = x; HAND.z = z; if ((x || z) && S.mode === 'fly' && !S.play && !FLY.done) { S.play = true; syncUi(); } if (x || z) S.auto = false; $('#autoBtn').checked = S.auto; }, KEYS = {};
$$('[data-h]').forEach(b => { const [x, z] = b.dataset.h.split(',').map(Number); b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (_) {} b.classList.add('dn'); hold(x, z); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => { b.classList.remove('dn'); hold(0, 0); }); b.addEventListener('contextmenu', e => e.preventDefault()); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', tSl = $('#tSl');
function togglePlay() { if (S.mode === 'surf') return; if (!S.play) { if (S.mode === 'fly' && FLY.done) newFly(S.day); if (pairs() && S.tt.pair >= 99.9) S.tt.pair = 0; } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { if (S.mode === 'fly') newFly(S.day); else S.tt.pair = 0; S.play = true; syncUi(); }); tSl.addEventListener('input', () => { if (pairs()) { S.play = false; S.tt.pair = +tSl.value; syncUi(); } });
const AK = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }, kh = () => { let x = 0, z = 0; for (const k in KEYS) if (KEYS[k]) { x += AK[k][0]; z += AK[k][1]; } hold(x, z); };
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.getAttribute && e.target.getAttribute('role') === 'tab') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } if (S.mode === 'fly' && AK[e.key]) { e.preventDefault(); if (!KEYS[e.key]) { KEYS[e.key] = 1; kh(); } } });
document.addEventListener('keyup', e => { if (KEYS[e.key]) { KEYS[e.key] = 0; kh(); } }); window.addEventListener('blur', () => { for (const k in KEYS) KEYS[k] = 0; hold(0, 0); });
const tbl = L => L.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('');
function syncUi() {
  buildViews(); $$('[data-p]').forEach(b => b.setAttribute('aria-pressed', isActive(b.dataset.p))); $('#ySl').value = S.y; $('#zSl').value = S.z; $('#dSl').value = S.d * 10; $('#mSl').value = S.m; $('#wSl').value = S.wind; $('#sSl').value = S.save * 2; $('#lSl').value = S.late; for (const [i, k] of [['#lblBtn', 'labels'], ['#realBtn', 'real'], ['#humBtn', 'hum'], ['#uncBtn', 'unc'], ['#autoBtn', 'auto'], ['#peekBtn', 'peek']]) $(i).checked = !!S[k];
  setOut('#yOut', S.y ? mt(Math.abs(S.y)) + (S.y < 0 ? ' left' : ' right') : 'directly behind'); setOut('#zOut', S.z ? mt(Math.abs(S.z)) + (S.z < 0 ? ' below the vortex' : ' above the vortex') : 'level with the vortex'); setOut('#dOut', f1(S.d) + ' NM'); setOut('#mOut', fmt(S.m) + ' t'); setOut('#wOut', S.wind ? fmt(Math.abs(S.wind)) + ' kt from the ' + (S.wind > 0 ? 'left' : 'right') : 'none'); setOut('#sOut', f1(S.save) + ' %'); setOut('#lOut', S.late ? fmt(Math.abs(S.late)) + ' min ' + (S.late > 0 ? 'late' : 'early') : 'on time');
  $('#airBox').hidden = geese(); $('#timebar').hidden = S.mode === 'surf'; stage.classList.toggle('flying', S.mode === 'fly'); stage.classList.toggle('nobar', S.mode === 'surf'); tSl.disabled = S.mode === 'fly'; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); tSl.value = S.tt[S.mode] || 0; setOut('#hudT', geese() ? 'V formation' : S.mode === 'surf' ? FF.AC[kind()].n : S.mode === 'fly' ? FF.DAYS[S.day].n : 'Leader: Paris to New York');
  const P = PLN(); [P.a, P.b, 'par', 'nyc'].forEach((k, i) => setLabel(LC[i], FF.CITY[k][0])); if (S.mode === 'surf') { calc(); } panels(); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
let pnK = ''; function panels() {   // Texte im Menü, die sich mit der Zeit ändern
  const k = [S.mode, S.who, cKey, S.pair, S.save, S.late, FLY.done, FLY.day, Math.round(FLY.t)].join('|'); if (k === pnK) return; pnK = k;
  if (S.mode === 'surf' && !geese()) { const r = RES, s = state(r), v = $('#sfV'); v.className = 'verdict ' + ({ red: 'bad', green: 'good' }[s[0]] || ''); setOut(v, `<b>${s[1]}.</b> ` + (r.save > 0 ? `${f1(r.save)} % less fuel, about ${t10(FF.AC[kind()].ff * r.save / 100)} kg per hour.` : `${f1(-r.save)} % more fuel.`));
    setOut('#sfT', tbl([['Vortex strength', fmt(K.G) + ' m²/s'], ['Wake has sunk by', f1(K.sink) + ' m'], ['Wake has drifted by', f1(Math.abs(K.drift)) + ' m'], ['Position known to about', '± ' + fmt(K.uy) + ' m'], ['Vortex to wing tip', r.core < 0.5 ? 'touching' : fmt(r.core) + ' m'], ['Lift tilts by', f1(r.tilt) + '°']])); }
  if (pairs()) { const p = PLN(), v = $('#prV'); v.className = 'verdict ' + (p.ok ? 'good' : 'bad'); setOut(v, !p.J ? `<b>No rendezvous.</b> The follower cannot ${S.late > 0 ? 'lose' : 'gain'} ${fmt(Math.abs(S.late))} minutes by changing speed.` : p.ok ? `<b>Worth it.</b> ${t10(p.net)} kg less fuel, ${f1(p.net * 3.16 / 1000)} t less CO₂.` : `<b>Not worth it.</b> The detour and the speed change cost more than surfing saves: ${t10(-p.net)} kg more fuel.`);
    setOut('#prT', tbl(p.J ? [['Alone to the rendezvous', fmt(p.d1) + ' NM'], ['Together', fmt(p.dj) + ' NM'], ['Alone to the destination', fmt(p.d2) + ' NM'], ['Detour', fmt(p.detour) + ' NM'], ['Saved while surfing', t10(p.gross) + ' kg'], ['Lost on the way', t10(p.gross - p.net) + ' kg']] : [['Limits for the speed', 'Mach 0.82 to 0.87']])); }
  if (S.mode === 'fly') { const v = $('#flV'); if (FLY.done) { const r = flyRes(); v.className = 'verdict ' + (r.st > 1 ? 'good' : r.st ? '' : 'bad'); setOut(v, `<b>${'★'.repeat(r.st)}${'☆'.repeat(3 - r.st)} ${r.t}</b> ${r.note}`); } else { v.className = 'verdict'; setOut(v, FLY.brk ? '<b>Break off!</b> Move away from the leader until you are clear of the wake.' : FLY.t < 25 ? '<b>Join.</b> Move left until the pink aircraft sits in the yellow box. The score starts after 25 seconds.' : `<b>Hold the place.</b> ${f1(FF.result(FLY).avg)} % saved on average so far.`); } }
}
$('#specs').innerHTML = [['1 to 1.5 NM', 'planned distance behind the leader'], ['up to 5 %', 'fuel saving Airbus expects on long flights'], ['7 to 8 %', 'highest average of two C-17 in flight tests'], ['9 Nov 2021', 'two A350 from Toulouse to Montréal, 1.2 NM apart'], ['about 0.8 spans', 'to the side: best value in studies'], ['1 kt of wind error', 'about 5 m of vortex position at 1.2 NM']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Grösse und Bildschleife ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); sizeVol(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); uiDirty = true; if (!resize.a || Math.abs(resize.a - camera.aspect) > 0.12) { resize.a = camera.aspect; go(S.view, true); } }
window.addEventListener('resize', resize); new MutationObserver(() => { lastPanel = 0; }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
let shK = 0, shY = 0; function shiftView(st) { const w = stage.clientWidth, h = stage.clientHeight, hd = $('#hud'), on = getComputedStyle(hd).display !== 'none' && hd.offsetWidth > 0, dn = on && unter(), to = on && !dn ? (hd.offsetWidth + 16) * 0.5 : 0, ty = dn ? -h * 0.13 : 0; shY += (ty - shY) * (st ? 1 : 0.12); if (Math.abs(ty - shY) < 0.3) shY = ty; shK += (to - shK) * (st ? 1 : 0.12); if (Math.abs(to - shK) < 0.3) shK = to; if (shK > 0.3 || shY < -0.3) camera.setViewOffset(w, h, shK, shY, w, h); else camera.clearViewOffset(); }
let last = performance.now(), lastUi = 0; setDay(1, 0); const CLEAR = new T.Color('#c9dff4');
function frame(now, dt) {
  if (S.play && pairs()) { S.tt.pair += dt / 34 * 100; if (S.tt.pair >= 100) { S.tt.pair = 100; S.play = false; syncUi(); } } if (S.play && S.mode === 'fly') flyTick(dt); if (S.mode === 'fly') FLY.k0 = FF.wander(FLY.day, FLY.t).y + FF.SPOT.a350;
  if (inAir()) { placeAir(dt, now); placeForces(); placeGeese(dt, now); } else { placePair(dt, now); TR[0].m.visible = TR[1].m.visible = false; }
  const follow = inAir() && !geese() || pairs() && S.view === 'chase'; if (follow) { const c = camPose(S.view); if (tw) { tw.p1 = c.p; tw.t1 = c.t; } else if (lastC) { camera.position.add(c.p.clone().sub(lastC.p)); controls.target.add(c.t.clone().sub(lastC.t)); } else { camera.position.copy(c.p); controls.target.copy(c.t); } lastC = c; } else lastC = null;
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else if (S.view === 'cockpit') camera.lookAt(controls.target); else controls.update();
  camera.near = geese() ? 0.2 : inAir() ? 4 : 1; camera.far = inAir() ? 700000 : 1200; if (hudW() !== hudL) { hudL = hudW(); if (!moved) go(S.view); } shiftView(window.FORM_STOP); camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / stage.clientHeight; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; });
  placeBg(dt, geese()); renderer.setClearColor(CLEAR, 1); draw(inAir() ? scene : rtS, inAir() ? ovS : null);
  if (now - lastUi > 160 || uiDirty) { lastUi = now; uiDirty = false; setOut('#hudTab', hudHtml()); setOut('#tOut', pairs() ? hm(hour()) : S.mode === 'fly' ? fmt(Math.max(0, FLY.T - FLY.t)) + ' s' : ''); if (document.activeElement !== tSl || S.play) tSl.value = S.tt[S.mode] || 0; if (inAir()) { setLabel(lbF, S.mode === 'fly' ? 'You' : 'Follower', FF.AC[kind()].s); setLabel(lbTh, 'Thrust', RES.save >= 0.05 ? f1(RES.save) + ' % less' : RES.save <= -0.05 ? f1(-RES.save) + ' % more' : ''); } panels(); }
  updCall(); updLabels(); $('#hint').classList.add('gone'); if (now - lastPanel > 220) { lastPanel = now; drawCards(); }
}
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!window.FORM_STOP && !document.hidden) frame(now, dt); }

/* ---------- Los ---------- */
buildLessons(); Rahmen.init({ onTab: n => { if (VIEWS[n] && n !== 'goose' && S.mode !== n) { S.play = n === 'pair'; if (n === 'pair' && S.tt.pair >= 99.9) S.tt.pair = 0; if (n === 'fly') newFly(S.day); setMode(n); } syncUi(); }, onLayout: resize });
ease(0); resize(); go('back', true); syncUi(); requestAnimationFrame(tick);
