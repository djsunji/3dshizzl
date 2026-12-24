// Start: Kameras, Schilder, Anzeigen, Übung, Bedienung, Bildschleife.
const VIEWS = {
  lights: [['side', 'From the side', 'Side'], ['near', 'Close up', 'Close'], ['air', 'From an airliner', 'Air'], ['space', 'From space', 'Space']],
  trigger: [['side', 'Section', 'Section'], ['space', 'From space', 'Space']],
  spot: [['see', 'Through your eyes', 'Eyes'], ['geo', 'From the side', 'Side'], ['chase', 'Beside the aircraft', 'Beside']], identify: [],
};
const viewsOf = () => VIEWS[S.mode].filter(v => v[0] !== 'chase' || S.ho === 'air'), phone = () => matchMedia('(max-width:820px)').matches;
let tw = null; controls.addEventListener('start', () => { tw = null; });
const RI = (az, el) => V(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));         // im gedrehten Raum: 0 = zum Gewitter
function camPose(id) {
  const as = Math.max(0.45, camera.aspect), ev = evNow(), wide = Math.max(1, 1.25 / as);
  if (S.mode === 'identify') id = QZ.view;
  if (S.mode === 'spot') {
    if (id === 'geo') { const n = V(-OU.z, 0, OU.x), c = OU.clone().multiplyScalar(S.D * 0.37); c.y = 34 + kr(c.x, c.z) * 0.7; const D = Math.max((S.D * 0.56 + 105) / as, 72) / Math.tan(14 * DEG); return { t: c, p: c.clone().addScaledVector(n, D).add(V(0, D * 0.05, 0)), fov: 28 }; }
    const q = SP.sight(S.D, hoKm(), S.sky), el = clamp((q.base + q.top) / 2 * 0.8, 1, 32) * DEG, o = V(0, hoKm(), 0); if (id === 'see') return { p: o, t: o.clone().addScaledVector(RI(phone() ? 0 : 0.11, el + (S.ho === 'ground' ? 5 * DEG : 0)), 2), fov: phone() ? 52 : 48, l: true };
    return { t: V(0, SP.FL + 0.007, -0.004), p: V(-0.012 * wide, SP.FL - 0.001 - 0.05 * Math.sin(Math.max(0, el - 0.12)), 0.088 * wide), fov: 42, n: true };
  }
  const sp = V(boltAt.x * (ev === 'elve' ? 1 : 0.6), 0, 0), cb = stormOf() === 'cb', hh = ev === 'starter' ? 13 : S.mode === 'trigger' ? 50 : 52, hw = ev === 'elve' ? 235 : ev === 'starter' ? 24 : S.mode === 'trigger' ? 104 : cb ? 62 : 88;
  if (id === 'side') { const D = Math.max(hh, hw / as) / Math.tan(14 * DEG), y = ev === 'starter' ? 13 : ev === 'elve' ? 46 : 47; return { t: V(sp.x, y, 0), p: V(sp.x, y + (S.mode === 'trigger' ? D * 0.01 : ev === 'elve' ? D * 0.03 : -D * 0.015), D), fov: 28 }; }
  if (id === 'near') { if (cb) { const u = ev === 'starter' ? 0.33 : 1, y = ev === 'starter' ? 17.5 : ev === 'jet' ? 27 : 46, D = (ev === 'gjet' ? 105 : 58) * u * wide; return { t: V(0, y, 0), p: V(D * 0.55, y + (ev === 'gjet' ? -16 : ev === 'jet' ? -3 : 3.2), D * 0.84), fov: 46 }; } const e = ev === 'elve'; return e ? { t: V(boltAt.x, 88, 0), p: V(boltAt.x + 60, 34, 330 * wide), fov: 50 } : { t: V(boltAt.x + 3, 66, 0), p: V(boltAt.x + 48 * wide, 56, 82 * wide), fov: 46 }; }
  if (id === 'air') { const D = cb ? ev === 'starter' ? 62 : 130 : ev === 'elve' ? 330 : 235, a = cb ? 0.5 : -0.5; return { t: V(sp.x * 0.8, ev === 'starter' ? 15 : ev === 'jet' ? 26 : ev === 'elve' ? 62 : 47, 0), p: AT(sp.x + Math.sin(a) * D, SP.FL, Math.cos(a) * D), fov: ev === 'elve' ? 58 : 44 }; }
  const D = (ev === 'elve' ? 1500 : 1180) * Math.max(1, 1.05 / as), p = AT(sp.x + D * 0.42, 0, D * 0.90); p.y += 400; return { t: V(sp.x, ev === 'starter' ? 30 : ev === 'elve' ? 70 : 52, 0), p, fov: ev === 'elve' ? 24 : ev === 'starter' ? 7 : 13 };
}
function go(id, instant) {
  const L = viewsOf(); if (S.mode !== 'identify' && !L.some(v => v[0] === id)) id = L[0][0]; S.view = id; setWelt(); buildViews();
  const c = camPose(id), far = S.mode + !!c.l + !!c.n + (S.mode === 'spot' ? id : ''), jump = go.k !== far; go.k = far; go.f = c.fov; go.l = !!c.l; go.n = !!c.n;
  const d = c.p.distanceTo(c.t); controls.minDistance = c.l ? 1 : c.n ? 0.045 : d * 0.25; controls.maxDistance = c.l ? 3 : c.n ? 0.4 : Math.max(d * 2.2, 1200); controls.maxPolarAngle = c.l || c.n ? Math.PI * 0.97 : Math.PI * 0.62; controls.enableZoom = controls.enablePan = !c.l; controls.rotateSpeed = c.l ? -0.3 : 0.8;
  if (instant || jump || c.l || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.fov = c.fov; tw = null; controls.update(); uiDirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1200 }; uiDirty = true;
}
function buildViews() { const sg = $('#camSeg'), L = viewsOf(), k = L.map(v => v[0]).join() + S.mode; sg.hidden = !L.length; if (sg._k !== k) { sg._k = k; sg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); sg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => act('view:' + b.dataset.v))); } $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view)); }
function neu() { S.t = 0; S.hold = false; S.wait = 0; S.play = true; setBolt(); }
function setBolt() { const x = S.mode === 'trigger' && S.pol === '-' ? 56 : WO.sprite[0]; if (boltAt.x !== x) { boltAt.x = x; neuerBlitz(19); } FU.uX.value = x; }
function setMode(m, view) { S.mode = m; document.body.classList.toggle('quiz-on', m === 'identify'); setBolt(); go(view || (VIEWS[m][0] || ['side'])[0], true); syncUi(); }

/* ---------- Übung ---------- */
const QZ = { ev: 'sprite', view: 'side', pick: '', n: 0, ok: 0, last: [] };
const QV = { sprite: ['side', 'near', 'air', 'space'], halo: ['side', 'air'], elve: ['side', 'space', 'near'], starter: ['side', 'near'], jet: ['side', 'near', 'air'], gjet: ['side', 'near', 'air', 'space'] };
const HINT = { sprite: 'Red, with fine channels, and free above the cloud.', halo: 'A smooth flat disc at about 80 km, without channels.', elve: 'A ring that runs outwards for hundreds of kilometres.', starter: 'Blue, from the cloud top, but it ends at about 20 km.', jet: 'A blue cone from the cloud top, ending at 40 to 50 km.', gjet: 'It joins the cloud top with the ionosphere: blue below, red above.' };
function newQ() { let e; do e = SP.ORDER[Math.floor(Math.random() * 6)]; while (QZ.last.includes(e)); QZ.last = [e, ...QZ.last].slice(0, 3); QZ.ev = e; QZ.view = QV[e][Math.floor(Math.random() * QV[e].length)]; QZ.pick = ''; S.sp = 'slow'; neu(); setMode('identify'); }
function answer(e) { if (QZ.pick) return; QZ.pick = e; QZ.n++; if (e === QZ.ev) QZ.ok++; syncUi(); }
function drawQuiz() {
  setOut('#qzS', `<b>${QZ.ok}</b> of ${QZ.n} right`); const h = SP.ORDER.map(e => `<button type="button" data-o="${e}" class="${QZ.pick ? e === QZ.ev ? 'ok' : e === QZ.pick ? 'bad' : '' : ''}"${QZ.pick ? ' disabled' : ''}>${SP.EV[e].n}</button>`).join(''); if ($('#qzO')._h !== h) { setOut('#qzO', h); $$('#qzO button').forEach(b => b.addEventListener('click', () => answer(b.dataset.o))); }
  const w = $('#qzW'); w.hidden = !QZ.pick; if (QZ.pick) { w.className = 'verdict ' + (QZ.pick === QZ.ev ? 'good' : 'bad'); setOut(w, `<b>${QZ.pick === QZ.ev ? 'Right.' : 'Not quite.'}</b> ${SP.EV[QZ.ev].n}: ${HINT[QZ.ev]}`); } $('#qzN').textContent = QZ.pick ? 'Next question ›' : 'Skip this one ›';
}
$('#qzN').addEventListener('click', newQ);

/* ---------- Schilder ---------- */
const lp = V(0, 0, 0), up_ = () => S.mode === 'lights' || S.mode === 'trigger', vw = v => S.view === v, lx = k => Math.min(layW() * 0.95, halfW() * 0.80) * k, at_ = (x, h, z) => lp.set(x, h + kr(x, z), z);
const halfW = () => camera.position.distanceTo(controls.target) * Math.tan(camera.fov * DEG / 2) * camera.aspect, evl = (...e) => e.includes(evNow());
const hx = k => boltAt.x * 0.6 + lx(k);
label('Sprite', 'red, 40 to 90 km', '#ff4a5f', () => S.mode === 'spot' ? lp.set(0, 91, 0) : at_(boltAt.x + (vw('side') ? 24 : 0), 91, 0), () => evl('sprite') && (S.mode === 'spot' ? !vw('chase') : up_() && (S.t > 4.5 || S.sp !== 'slow')), 1);
label('Tendrils', 'thin channels, bluish', '#8a7bff', () => at_(boltAt.x - 7, 47, 0), () => S.mode === 'lights' && evl('sprite') && (vw('near') || vw('side')), 2);
label('Streamers start here', 'about 75 km', '#ff8f7a', () => at_(boltAt.x + 9, SP.Y0, 3), () => S.mode === 'lights' && evl('sprite') && vw('near'), 2);
label('Halo', 'smooth disc, about 80 km', '#ff8f7a', () => at_(boltAt.x + 24, 84, 0), () => evl('halo') && up_(), 1);
label('Elve', 'ring, up to 400 km wide', '#ff5a8a', () => { const r = S.sp === 'photo' ? 130 : Math.min(210, SP.elveR(S.t)); return at_(boltAt.x + r * (vw('space') ? 0.7 : 1), 97, vw('space') ? r * 0.7 : 0); }, () => evl('elve') && up_() && (S.sp === 'photo' || S.t > 0.35), 1);
label('Blue starter', 'ends at about 20 km', '#5aa2ff', () => at_(0, 22, 0), () => evl('starter') && up_(), 1);
label('Blue jet', 'ends at 40 to 50 km', '#5a8cff', () => at_(0, 47, 0), () => evl('jet') && up_(), 1);
label('Gigantic jet', 'reaches the ionosphere', '#a78bff', () => at_(6, 90, 0), () => evl('gjet') && up_(), 1);
label('Tropopause', 'about 12 km, airliners fly here', '#6d9be0', () => at_(hx(-0.72), 12, 0), () => showLay() && stormOf() === 'mcs' && S.mode === 'lights', 3);
label('Tropopause', 'about 16 km in the tropics', '#6d9be0', () => at_(hx(-0.72), 16, 0), () => showLay() && stormOf() === 'cb', 3);
label('Airliner', 'FL370', '#d6246e', () => at_(hx(0.62), SP.FL, 0), () => showLay() && stormOf() === 'cb', 3);
label('Stratopause', '50 km', '#6d9be0', () => at_(hx(-0.72), 50, 0), () => showLay() && !evl('starter'), 4);
label('Ionosphere at night', 'from about 90 km', '#35b56a', () => at_(hx(-0.72), 90, 0), () => showLay() && !evl('starter'), 4);
label('Positive charge', 'in the wide rain area', '#e0364b', () => at_(-62, 6.9, 0), () => S.mode === 'trigger' && vw('side') && S.pol === '+', 2);
label('Negative charge', 'in the towers', '#2f6fe0', () => at_(60, 7.4, 0), () => S.mode === 'trigger' && vw('side'), 2);
label('Field stronger than the air', 'light can start', '#ff3d38', () => at_(boltAt.x + 34, clamp(SP.lowest(S.M) + 2, 60, 84), 0), () => S.mode === 'trigger' && vw('side') && evNow() !== 'none', 1);
label('Stroke to ground', '', '#8c9cab', () => at_(boltAt.x + 2, 2.4, 0), () => S.mode === 'trigger' && vw('side') && S.sp !== 'photo', 4);
label('You', '', '#d6246e', () => lp.copy(obsLocal(S.D, hoKm() + 2)), () => S.mode === 'spot' && vw('geo'), 1);
label('Horizon', 'line of sight', '#6d9be0', () => lp.copy(obsLocal(S.D * 0.36, 0)).add(V(0, 1, 0)), () => S.mode === 'spot' && vw('geo'), 3);
label('Storm cloud', 'top about 13 km', '#8c9cab', () => lp.set(26, 14, 20), () => S.mode === 'spot' && vw('geo') && S.D < 700, 3);
{ const a = label('A321neo', 'FL370', '#d6246e', () => lp.set(0, SP.FL + 0.0095, 0), () => S.mode === 'spot' && vw('chase'), 2); a.w = true; }

/* ---------- Werte und Ansage ---------- */
let uiDirty = true; const setOut = (el, h) => { const e = typeof el === 'string' ? $(el) : el; if (e._h !== h) { e._h = h; e.innerHTML = h; } }, row = (n, a, c, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${c || 'ok'}">${a}</td></tr>`, kurz = (a, b) => phone() ? b : a;
const msT = t => t < 10 ? t.toFixed(evNow() === 'elve' ? 2 : 1) + ' ms' : Math.round(t) + ' ms', RES_ = { none: ['Nothing above', 'warn'], halo: ['Halo only', 'warn'], sprite: ['Sprite', 'ok'] };
const KZ = { sprite: ['Red', '5 to 100 ms'], halo: ['Red', '1 to 2 ms'], elve: ['Red', '1 ms'], starter: ['Blue', 'under 1 s'], jet: ['Blue', '0.25 s'], gjet: ['Blue and red', 'under 1 s'] };   // kurz fürs Handy
function hudHtml() {
  const e = evOf(); if (S.mode === 'trigger') return row(kurz('Charge moment', 'Charge'), fmt(S.M) + ' C·km') + (phone() ? '' : row('Field at 75 km', fmt(SP.field(SP.ZS, S.M)) + ' V/m') + row('Air breaks down at', fmt(SP.breakE(SP.ZS)) + ' V/m')) + row('Result', RES_[evNow()][0], RES_[evNow()][1]);
  if (S.mode === 'spot') { const q = SP.sight(S.D, hoKm(), S.sky); return row('Distance', S.D + ' km', '', 1) + row('Top of the sprite', sgn(q.top) + (q.top < q.hz ? ' hidden' : ' high')) + row('Tendrils', sgn(q.base) + (q.base < Math.max(q.hz, q.edge) ? ' hidden' : ' high')) + row('Horizon', sgn(q.hz), '', 1) + row(kurz('Size in the sky', 'Size'), Math.round(Math.max(0, q.top - Math.max(q.base, q.hz))) + '° tall'); }
  return row('Height', `${e.y[0]} to ${e.y[1]} km`) + row('Colour', kurz(e.col, KZ[evNow()][0])) + row('Lasts', kurz(e.dur, KZ[evNow()][1])) + row('Starts', e.from.replace(/^(Starts )?a/i, 'a'), '', 1);
}
const callEl = $('#call');
function phase() {
  const ev = evNow(), t = S.t; if (S.sp === 'photo') return 'Long exposure'; if (S.hold) return 'Dark again'; if (S.sp === 'real') return 'Real speed'; if (ev === 'none') return 'Stroke, nothing above';
  if (ev === 'sprite') return t < 1.1 ? 'Stroke to ground' : t < 4 ? 'Halo glows' : t < 8 ? 'Streamers shoot down' : t < 16 ? 'Streamers shoot up too' : 'Glow fades'; if (ev === 'halo') return t < 1.1 ? 'Stroke to ground' : t < 4 ? 'Halo glows and sinks' : 'Halo fades';
  if (ev === 'elve') return t < 0.28 ? 'Radio pulse rises' : 'Ring runs outwards'; if (ev === 'starter') return t < 60 ? 'Starter climbs' : 'It dies at 20 km'; if (ev === 'jet') return t < 290 ? 'Jet climbs at 100 km/s' : 'Jet fades'; return t < 150 ? 'Channel leaves the cloud' : t < 300 ? 'Faster and faster' : t < 430 ? 'Joined to the ionosphere' : 'Channel fades';
}
function updCall() {
  if (S.mode === 'identify') { callEl.className = ''; callEl._k = ''; return; } let c;
  if (S.mode === 'spot') { const q = SP.sight(S.D, hoKm(), S.sky).v; c = [{ good: 'green', warn: 'amber', bad: 'red' }[q[0]], S.D + ' km', q[1]]; } else c = [stormOf() === 'cb' ? 'blue' : 'red', S.sp === 'photo' ? 'Camera' : msT(S.t), phase()];
  const key = c.join(); if (callEl._k === key) return; callEl._k = key; callEl.className = 'on ' + c[0]; callEl.innerHTML = `<small>${c[1]}</small><b>${c[2]}</b>`;
}
/* ---------- Kurve: Feld gegen Durchbruch über der Höhe ---------- */
const hudC = $('#hudC'), hg = hudC.getContext('2d'), CSSV = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#667'; let hcK = '';
function kurve() {
  hudC.hidden = S.mode !== 'trigger'; if (hudC.hidden) return; const fz = phone() ? 1.4 : 1, k = S.M + fz + matchMedia('(prefers-color-scheme:dark)').matches + document.documentElement.dataset.theme; if (k === hcK) return; hcK = k;
  const g = hg, W = 480, H = 360, tx = CSSV('--ar-text'), mu = CSSV('--ar-muted'), bo = CSSV('--ar-border'), X0 = 58 * (fz > 1 ? 1.35 : 1), X = e => X0 + clamp(Math.log10(e) - 0, 0, 5) / 5 * (W - 18 - X0), Y = z => H - 40 - (z - 30) / 60 * (H - 62); g.clearRect(0, 0, W, H); g.font = `600 ${17 * fz}px Inter,sans-serif`; g.lineWidth = 1.5; g.strokeStyle = bo; g.fillStyle = mu;
  for (const z of [30, 50, 70, 90]) { g.beginPath(); g.moveTo(X0, Y(z)); g.lineTo(W - 14, Y(z)); g.stroke(); g.textAlign = 'right'; g.fillText(z + ' km', X0 - 6, Y(z) + 6); } g.textAlign = 'center'; for (const [e, n] of [[10, '10'], [1000, '1,000'], [1e5, '100,000']]) g.fillText(n, Math.min(X(e), W - 38 * fz), H - 16); g.fillText('V/m', X(100), H - 16);
  const lo = SP.lowest(S.M); if (lo) { g.fillStyle = 'rgba(255,61,56,.22)'; g.fillRect(X0, Y(SP.highest(S.M)), W - 14 - X0, Y(lo) - Y(SP.highest(S.M))); }
  const cv_ = (f, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let z = 30; z <= 89; z++) g[z === 30 ? 'moveTo' : 'lineTo'](X(f(z)), Y(z)); g.stroke(); }; cv_(SP.breakE, tx, 3.5); cv_(z => SP.field(z, S.M), '#ff3d38', 4.5);
  g.font = `700 ${18 * fz}px Inter,sans-serif`; g.fillStyle = tx; g.textAlign = 'right'; g.fillText('Air can bear', W - 12, Y(56)); g.fillStyle = '#ff3d38'; g.textAlign = 'left'; const xf = X(SP.field(42, S.M)); g.fillText('Field', Math.max(X0 + 4, xf - 58 * fz), Y(40));
}

/* ---------- Bedienung ---------- */
const pick = (el, L) => { el = typeof el === 'string' ? $(el) : el; el.innerHTML = L.map(([v, a, b]) => `<button type="button" data-p="${v}">${a}${b ? `<small>${b}</small>` : ''}</button>`).join(''); el.querySelectorAll('[data-p]').forEach(x => x.addEventListener('click', () => act(x.dataset.p))); };
pick('#aSeg', [['ev:sprite', 'Sprite'], ['ev:halo', 'Halo'], ['ev:elve', 'Elve']]); pick('#bSeg', [['ev:starter', 'Blue starter'], ['ev:jet', 'Blue jet'], ['ev:gjet', 'Gigantic jet']]); $$('[data-sp]').forEach(e => pick(e, [['sp:slow', 'Slow motion'], ['sp:real', 'Real speed'], ['sp:photo', 'Long exposure']]));
const STROKES = { neg: ['Ordinary negative', '50 C·km', 50, '-'], pos: ['Normal positive', '250 C·km', 250, '+'], big: ['Strong positive', '700 C·km', 700, '+'], huge: ['Very strong positive', '1,500 C·km', 1500, '+'] };
pick('#mSeg', Object.entries(STROKES).map(([k, s]) => ['stroke:' + k, s[0], s[1]])); pick('#hSeg', [['ho:air', 'In an airliner', 'FL370'], ['ho:ground', 'On the ground', 'open hill']]); pick('#kSeg', Object.entries(SP.SKY).map(([k, s]) => ['sky:' + k, s.n]));
$('#specs').innerHTML = [['40 to 90 km', 'height of a sprite'], ['65 to 85 km', 'where its streamers start'], ['100 km/s', 'speed of a blue jet'], ['1 ms', 'life of an elve'], ['over 1,000 C·km', 'sprite almost certain'], ['200 to 500 km', 'good distance to look'], ['1989', 'first picture of a sprite'], ['20 NM', 'distance from a severe storm']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', tSl = $('#tSl');
function togglePlay() { if (S.sp === 'photo') return; if (!S.play && S.hold) neu(); else S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { neu(); syncUi(); }); tSl.addEventListener('input', () => { S.play = false; S.hold = false; S.t = Math.pow(tSl.value / 1000, 2) * evOf().T; syncUi(); }); $('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; syncUi(); });
const M2S = m => 100 * Math.log(m / 20) / Math.log(150), S2M = s => { const m = 20 * Math.pow(150, s / 100); return m < 100 ? Math.round(m) : Math.round(m / 10) * 10; };
$('#mS').addEventListener('input', e => { const a = evNow(); S.M = S2M(+e.target.value); S.pol = '+'; setBolt(); if (evNow() !== a) neu(); syncUi(); }); $('#dS').addEventListener('input', e => { S.D = +e.target.value; go(S.view, true); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  buildViews(); $$('[data-p]').forEach(b => b.setAttribute('aria-pressed', isActive(b.dataset.p))); $('#lblBtn').checked = S.labels; const e = evOf(); setOut('#facT', e.n); setOut('#facP', e.d); setOut('#facD', [['Height', `${e.y[0]} to ${e.y[1]} km`], ['Lasts', e.dur], ['Size', e.w], ['Set off by', e.cause], ['How often', e.rate]].map(q => `<div><dt>${q[0]}</dt><dd>${q[1]}</dd></div>`).join(''));
  $('#mS').value = M2S(S.M); setOut('#mO', fmt(S.M) + ' C·km'); const r = SP.trigger(S.M); $('#mV').className = 'verdict ' + (r === 'sprite' ? 'good' : ''); setOut('#mV', { none: '<b>Nothing above the storm.</b> Up to 81 km the field stays weaker than the air can bear. This is what almost every stroke does.', halo: '<b>Halo, no sprite.</b> Only the thinnest air near 80 km breaks down. It glows, but channels cannot grow downwards.', sprite: `<b>Sprite.</b> The field wins down to ${Math.round(SP.lowest(S.M))} km. Channels start and run on into weaker field below.` }[r]);
  $('#dS').value = S.D; setOut('#dO', S.D + ' km · ' + Math.round(S.D / 1.852) + ' NM'); const q = SP.sight(S.D, hoKm(), S.sky).v; $('#dV').className = 'verdict ' + (q[0] === 'warn' ? '' : q[0]); setOut('#dV', `<b>${q[1]}.</b> ${q[2]}`);
  drawQuiz(); $('#timebar').hidden = S.sp === 'photo'; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#hudT', S.mode === 'trigger' ? 'Field above the storm' : S.mode === 'spot' ? 'Seen from here' : e.n); if (LES) LES.refresh(); uiDirty = true;
}

/* ---------- Grösse und Bildschleife ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); sizeVol(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); uiDirty = true; if (!resize.a || Math.abs(resize.a - camera.aspect) > 0.12) { resize.a = camera.aspect; go(S.view, true); } }
window.addEventListener('resize', resize);
let shK = 0; function shiftView() { const w = stage.clientWidth, h = stage.clientHeight, hd = $('#hud'), on = !phone() && hd.offsetWidth > 0 && !go.l, to = on ? (hd.offsetWidth + 16) / 2 * (w < 900 ? 0.9 : 0.5) : 0; shK += (to - shK) * (window.TLE_STOP ? 1 : 0.12); if (Math.abs(to - shK) < 0.3) shK = to; const dy = phone() && !go.l ? -h * (S.mode === 'trigger' ? 0.115 : 0.05) : 0; if (shK > 0.3 || dy) camera.setViewOffset(w, h, shK, dy, w, h); else camera.clearViewOffset(); }
function draw() {
  setGU(); CU.uPix.value = 2 * Math.tan(camera.fov * DEG / 2) / CU.uCR.value.y; BU.uPx.value = 2 * Math.tan(camera.fov * DEG / 2) / stage.clientHeight; for (const g of [ortT, ortO]) { g.matrix.copy(WELT); g.matrixWorldNeedsUpdate = true; }
  renderer.setClearColor(0, 0); renderer.setRenderTarget(cloudRT); renderer.clear(); renderer.render(cloudS, compC); renderer.setRenderTarget(null); renderer.clear(); renderer.render(skyS, compC);
  const oben = GU.uAlt.value > 22 || S.mode === 'trigger'; if (oben) renderer.render(compS, compC); renderer.render(tleS, camera); if (!oben) renderer.render(compS, compC); renderer.render(overS, camera); if (PLN.g && PLN.g.visible) { renderer.clearDepth(); renderer.render(airS, camera); }
}
let last = performance.now(), lastUi = 0; const SLOW = { sprite: 7, halo: 5, elve: 5, starter: 4.5, jet: 6, gjet: 7, none: 3 };
// Ablauf: am Anfang langsamer (die ersten Millisekunden zählen), danach Pause und von vorn
function ablauf(dt) {
  if (!S.play || S.sp === 'photo') return; const E = evNow() === 'none' ? 20 : evOf().T; if (S.hold) { S.wait -= dt; if (S.wait < 0) { S.t = 0; S.hold = false; } return; }
  if (S.sp === 'real') S.t += dt * 1000; else { const u = Math.sqrt(S.t / E) + dt / SLOW[evNow()]; S.t = u * u * E; } if (S.t >= E) { S.t = E; S.hold = true; S.wait = S.sp === 'real' ? 2.2 : 1.4; }
}
function frame(now, dt) {
  // Echtzeit: mindestens ein Bild muss das Leuchten zeigen, auch bei träger Bildschleife
  if (S.sp === 'real' && !S.hold && S.t === 0 && S.play) S.t = Math.min(evOf().T * 0.2, 5.5); else ablauf(dt); GU.uSky.value = S.mode === 'spot' ? { dark: 1, moon: 2.1, city: 1.7 }[S.sky] : 1; GU.uCity.value = S.mode === 'spot' && S.sky === 'city' ? 1 : 0; GU.uMoonB.value = S.mode === 'spot' ? S.sky === 'moon' ? 1 : 0.28 : 0.42;
  leuchten(dt); hilfen(dt); if (S.mode === 'spot' && S.view === 'chase') planeLife(dt, now); else if (PLN.g) PLN.g.visible = false;
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
  camera.fov += (go.f - camera.fov) * Math.min(1, dt ? dt * 6 : 1); if (!go.l && !go.n) { const p = _t.copy(camera.position); p.y += RE; const h = p.length() - RE; if (h < 1.5) camera.position.y += 1.5 - h; }
  const cd = camera.position.distanceTo(controls.target); camera.near = go.n ? 0.012 : go.l ? 0.5 : clamp(cd * 0.02, 0.4, 20); camera.far = 9000; shiftView(); camera.updateProjectionMatrix(); lineMats.forEach(m => { m.uniforms.uPx.value = 2 * Math.tan(camera.fov * DEG / 2) / stage.clientHeight; });
  draw(); if (now - lastUi > 120 || uiDirty) { lastUi = now; uiDirty = false; setOut('#hudTab', hudHtml()); kurve(); setOut('#tOut', msT(S.t)); if (document.activeElement !== tSl || S.play) tSl.value = 1000 * Math.sqrt(S.t / evOf().T); }
  updCall(); updLabels(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone');
}
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!window.TLE_STOP && !document.hidden) frame(now, dt); }

/* ---------- Los ---------- */
buildLessons(); Rahmen.init({ onTab: n => { if (n === 'identify') { if (S.mode !== n) { if (QZ.pick || !QZ.n) newQ(); else { S.sp = 'slow'; neu(); setMode('identify'); } } } else if (VIEWS[n] && S.mode !== n) { if (S.mode === 'identify') S.sp = 'slow'; neu(); setMode(n); } syncUi(); }, onLayout: resize });
resize(); setMode('lights', 'side'); requestAnimationFrame(tick);
