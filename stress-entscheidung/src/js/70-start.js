// Start: Teil wählen, Welten bei Bedarf laden, Zeit, Kameras, Beschriftungen, Werte, Bilder im Menü, Bedienung, Bildschleife.
let uiDirty = true, lastPanel = 0, simT = 0, stNow = null, ckBase = null;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
const READY = () => place() === 'ps' ? !!PW : place() === 'mp' ? !!MW2 : true;
const RATE = { acute: 1.5, gas: 0.35, startle: 1, pass: 3, divert: 1.5 };                         // Zeiteinheiten je Sekunde
const runT = () => S.mode === 'acute' ? R.AT : S.mode === 'gas' ? R.GT : S.mode === 'startle' ? R.ST : S.mode === 'divert' ? (S.div ? S.div.t + R.flyT(S.div.k) : R.DT) : S.mode === 'pass' && PW ? (X.ph === 'run' && X.F ? X.F.end : PW.END) : 0;
const barOn = () => READY() && runT() > 0 && !isX();
function setTime(t) { S.t = clamp(t, 0, runT() || 1e9); changed(); }
function note(h) { const e = $('#note'); e.innerHTML = h; e.classList.add('on'); clearTimeout(note.h); note.h = setTimeout(() => e.classList.remove('on'), 4200); }
function wait(on, msg) { const e = $('#load'); if (on) { e.textContent = msg; e.classList.remove('done'); } else e.classList.add('done'); }
// Gelände laden, dann bauen (einmal)
const BLD = {};
function ensure(p) {
  if (BLD[p]) return BLD[p]; wait(true, p === 'ps' ? 'Loading the Gotthard …' : 'Loading the Alps …');
  BLD[p] = loadScript(p === 'ps' ? '../gebirgsflug/gotthard-data.js' : '../mindesthoehen/alpen-data.js').then(() => new Promise(ok => setTimeout(ok, 30))).then(() => { if (p === 'ps') PW = buildPass(); else MW2 = buildMap(); wait(false); }).catch(e => { console.error(e); delete BLD[p]; wait(false); note('The terrain could not be loaded. Check your connection and try again.'); });
  return BLD[p];
}
function setMode(m, t, view) {
  S.mode = m; $('#note').classList.remove('on'); const p = place();
  STUDIO.visible = p === 'st'; CKP.visible = p === 'ck'; PASSG.visible = p === 'ps'; MAPG.visible = p === 'mp'; BODYG.visible = VESG.visible = m !== 'frame'; VESG.visible = m === 'load' || m === 'gas'; FRG.visible = m === 'frame'; OTHER.visible = p === 'ck';
  TUN.hidden = true; cockpitOpen(p === 'ck'); for (const k in ONCE) delete ONCE[k]; $('#cv').style.opacity = READY() ? 1 : 0; S.wantView = view;
  if (!READY()) { cardEl.hidden = true; ensure(p).then(() => { if (READY() && S.mode === m) { const dv = S.div; setMode(m, S.t, S.wantView); if (dv) S.div = dv; syncUi(); } }); }
  if (m !== 'divert') S.div = null; buildViews(); S.t = t || 0; xReset(); go(view || defView(), true); changed();
}
const defView = () => ({ load: 'all', acute: 'body', gas: 'all', frame: 'all', tunnel: 'front', startle: 'front', quick: 'front', rule: 'front', pass: 'pilot', eyes: 'pilot', anchor: 'spot', divert: 'map' })[S.mode];

/* ---------- Kameras ---------- */
const VIEWS = {
  acute: [['body', 'Whole body', 'Body'], ['head', 'Head', 'Head'], ['adr', 'Adrenal glands', 'Glands']], load: [['all', 'Pilot and glass', 'Both'], ['glass', 'The glass', 'Glass']], gas: [['all', 'Pilot and column', 'Both'], ['body', 'Body', 'Body']],
  pass: [['pilot', 'Your view', 'Pilot'], ['chase', 'From behind', 'Behind'], ['over', 'From above', 'Above']], divert: [['map', 'Map', 'Map'], ['side', 'From the south', 'South'], ['fol', 'At the aircraft', 'Aircraft']], startle: [['front', 'Cockpit', 'Cockpit'], ['eye', "Captain's eye", 'Eye']],
};
function buildViews() {
  const seg = $('#camSeg'), L = READY() && VIEWS[S.mode]; seg.hidden = !L; if (!L || seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
const phone = () => matchMedia('(max-width:820px)').matches;
// Flugzeug am Pass: Lage jetzt
const passF = () => X.F || (S.mode === 'pass' && !S.fly && RES.pass.last) || PW.run();
const EYET = 120;                                                                                  // Ort der sechs Bilder: 6 km vor dem Pass
const passAt = () => S.mode === 'eyes' ? PW.at(PW.run(), EYET) : PW.at(passF(), S.t);
// Untergrenze jetzt; nach der Umkehr fliegt man vom schlechten Wetter weg, sie bleibt stehen
const baseNow = () => R.baseAt(X.ph !== 'idle' && X.F && X.tb ? Math.min(S.t, X.tb) : S.t);
const yk = ft => ft * 0.0003048;
function passCam(id, a) {
  const h = a.hdg * DEG, f = V(Math.sin(h), 0, -Math.cos(h)), r = V(-f.z, 0, f.x), p = V(a.x, yk(a.ft), a.z);
  if (id === 'pilot') return { p, t: p.clone().add(f).add(V(0, -0.045, 0)), fov: camera.aspect < 0.9 ? 66 : 56, roll: a.bank * DEG };
  if (id === 'chase') { const q = p.clone().addScaledVector(f, -0.16).add(V(0, 0.034, 0)).addScaledVector(r, 0.02); q.y = Math.max(q.y, PW.hAt(q.x, q.z) + 0.03); return { p: q, t: p.clone().addScaledVector(f, 0.25).add(V(0, -0.004, 0)), fov: 46 }; }
  const k = Math.max(1, 1.1 / camera.aspect), c = V(lerp(p.x, PW.PP.x, 0.2), 2, lerp(p.z, PW.PP.z, 0.2)); return { p: c.clone().add(V(5.8, 7, -7).multiplyScalar(k)), t: c, fov: 40 };
}
function camPose(id) {
  const asp = Math.max(0.5, camera.aspect), Q = (t, d, k, ref, fov) => ({ t, p: t.clone().addScaledVector(d.normalize(), k * Math.max(1, (ref || 1.1) / asp)), fov: fov || 34 }), p = place();
  if (p === 'st') {
    if (S.mode === 'frame') return Q(V(0.02, 0, 0), V(0.16, 0.1, 1), phone() ? 8.5 : 7.6, 1.25);
    if (id === 'head') return Q(V(0.03, 1.32, -0.07), V(1, 0.12, 0.75), 1.15, 1); if (id === 'adr') return Q(V(-0.01, 0.9, -0.06), V(1, 0.25, 0.9), 1.2, 1); if (id === 'glass') return Q(V(0.82, 0.7, -0.86), V(0.9, 0.22, 0.75), 3.6, 0.9);
    if (S.mode === 'acute' || id === 'body') return Q(V(0.2, 0.68, -0.06), V(1, 0.16, 1.05), 3.6, 0.95); return Q(V(0.47, 0.78, -0.44), V(0.95, 0.2, 0.95), 4.25, 1.18);
  }
  if (p === 'ck') { if (id === 'eye') { const e = P(2.95, 4.6, -0.56); return { p: e, t: e.clone().add(V(1, -0.2, 0.03)), fov: 50 }; } const e = P(3.3, 4.76, -0.17); return { p: e, t: e.clone().add(V(1, -0.2, 0.07)), fov: clamp(56 / Math.min(1, asp / 1.12), 50, 74) }; }
  if (p === 'ps') { if (!PW) return { p: V(3, 2, 3), t: V(0, 0, 0), fov: 40 }; if (id === 'spot') { const q = PW.spot((X.q && X.q[X.i] || { v: 0 }).v), d = PW.PP.clone().sub(q.p).setY(0).normalize(); return { p: q.p, t: q.p.clone().add(d).add(V(0, -0.2, 0)), fov: 46 }; } return passCam(id, passAt()); }
  if (!MW2) return { p: V(100, 100, 100), t: V(0, 0, 0), fov: 40 };
  if (id === 'fol') { const q = MW2.own.position; return { t: q.clone().add(V(0, 0.2, 0)), p: q.clone().add(V(-1.4, 0.9, 1.9).multiplyScalar(Math.max(1, 1.1 / asp))), fov: 36 }; }
  return id === 'side' ? Q(V(6, 8, -50), V(0.1, 0.3, 1), 315, 1.15, 34) : (phone() ? Q(V(20, 0, -30), V(-0.03, 1, 0.8), 570, 1.0, 34) : Q(V(20, 0, -16), V(-0.05, 1, 0.86), 430, 1.0, 34));
}
let tw = null, cardH = 0;
const own3 = () => (place() === 'ps' && S.view !== 'over') || place() === 'ck';                       // Kamera sitzt fest (im Flugzeug)
const LIM3 = { st: [0.7, 14], ck: [0.1, 9], ps: [1, 40], mp: [2, 620] };
function go(id, instant) {
  const L = VIEWS[S.mode], p = place(); if (L && !L.some(x => x[0] === id)) id = L[0][0]; if (!L) id = defView();
  const jump = instant || camera.userData.m !== S.mode || own3() || p === 'ck' || camera.userData.fix; S.view = id; camera.userData.m = S.mode; camera.userData.fix = own3();
  camera.up.set(0, 1, 0); const c = camPose(id); camera.fov = c.fov; [camera.near, camera.far] = { st: [0.1, 200], ck: [0.06, 32000], ps: [S.view === 'over' ? 0.2 : 0.004, 160], mp: [S.view === 'fol' ? 0.05 : 5, 2200] }[p];
  controls.enabled = !own3(); [controls.minDistance, controls.maxDistance] = LIM3[p]; controls.enablePan = p === 'st' || p === 'mp'; controls.maxPolarAngle = p === 'mp' || p === 'ps' ? 1.5 : Math.PI; CREW.forEach(g => { g.visible = false; });
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); dirty = true; frame();
  if (jump || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); ckBase = p === 'ck' ? c.p.clone() : null; if (controls.enabled) controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 };
}
// die Karte unten verdeckt einen Teil: Bildmitte in den freien Teil darüber schieben
function frame() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; camera.aspect = w / h; const c = isX() ? cardH : 0, lift = place() === 'ck' ? c * 0.42 : place() === 'ps' ? (S.view === 'over' ? c * 0.5 : c * 0.3) : S.mode === 'frame' ? c * 0.5 : 0;
  camera.setViewOffset(w, h, 0, lift, w, h); camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); dirty = true;
}
new ResizeObserver(() => { const h = cardEl.hidden ? 0 : cardEl.offsetHeight + 16; if (Math.abs(h - cardH) > 1) { cardH = h; stage.style.setProperty('--card', h + 'px'); frame(); } }).observe(cardEl);

/* ---------- Beschriftungen ---------- */
const inM = (m, ...v) => () => m.split(' ').includes(S.mode) && READY() && (!v.length || v.includes(S.view)), body = p => () => V(...p);
label('Adrenal gland', 'adrenaline and cortisol', '#d99a00', () => V(-0.058, 0.835, 0.07), inM('acute', 'body', 'adr'), 1); label('Pituitary gland', '', '#38a3ff', () => PIT.clone().add(V(0, 0.012, 0)), inM('acute', 'body', 'head'), 1); label('Heart', '', '#e0364b', body([0.03, 1.02, -0.01]), inM('acute', 'body', 'adr'), 2);
label('Pupils', '', '#334155', body([0.1, 1.32, 0.034]), inM('acute', 'head'), 1); label('Stomach', 'on hold', '#ee8f74', body([0.045, 0.85, 0.05]), inM('acute', 'adr'), 3); label('Sympathetic nerves', '', '#d99a00', body([-0.085, 1.0, 0.0]), inM('acute', 'body'), 4);
label('Your limit', '', '#16a34a', () => V(VESP.x + 0.26, capY + 0.01, VESP.z + 0.26), inM('load'), 0); label('Normal level', '', '#7f8ea3', () => V(VESP.x + 0.26, 1.01, VESP.z + 0.26), inM('gas', 'all'), 0);
R.ITEMS.forEach(i => label(i.n, '', R.CLS[i.c][1], () => V(VESP.x - 0.1, BLK[i.k].y + BLK[i.k].h * 0.32, VESP.z + 0.22), () => S.mode === 'load' && BLK[i.k].live && (S.view === 'glass' || !phone()), 3));
SIG.forEach((s, i) => { const o = label(s.n, '', '#16a34a', () => s.at(), () => S.mode === 'tunnel', i ? 2 : 0); o.sig = s; o.d.setAttribute('data-ar-keep', ''); });
const frL = (t, q, s) => label(t, '', s > 0 ? '#16a34a' : '#e0364b', () => V(FX[q], s > 0 ? [0.9, 1.65, 0.42][q] : [-0.92, -0.42, -1.66][q], 0.2), () => S.mode === 'frame' && (frShow() === 'both' || frShow() === (s > 0 ? 'g' : 'l')), 1).d.setAttribute('data-ar-keep', '');
[['For sure', 0, 1], ['50 %: all 4', 1, 1], ['50 %: nothing', 2, 1], ['For sure', 0, -1], ['50 %: nothing', 1, -1], ['50 %: all 4', 2, -1]].forEach(a => frL(...a));
label('Gotthard pass', '', '#ff4d9d', () => PW.PP.clone().add(V(0, 0.76, 0)), () => S.mode === 'pass' && READY() && S.view === 'over', 1); label('Your gate', '', '#16a34a', () => V(0.4, PW.gy, PW.GZ), () => S.mode === 'pass' && READY() && S.gate, 0); label('You', '', '#0b2350', () => PW.own.position.clone(), () => S.mode === 'pass' && READY() && S.view === 'over', 0);
const APL = {}; for (const k in R.AP) APL[k] = label(R.AP[k].n, ' ', '#16a34a', () => k === 'fdh' ? MW2.AP[k].top.clone().add(V(30, 0, 0)) : MW2.AP[k].top, () => S.mode === 'divert' && READY() && S.view !== 'fol', 1); label('You', '', '#0b2350', () => MW2.own.position.clone(), () => S.mode === 'divert' && READY() && S.view === 'map', 0);
function mapLabels() { for (const k in APL) { const s = R.option(k, S.div ? S.div.t : S.t), L = Math.floor(R.lastT(k)); setLabel(APL[k], R.AP[k].n, s === 'closed' ? 'closed' : s === 'open' ? (k === 'zrh' ? 'open' : `until minute ${L}`) : s === 'fuel' ? 'not enough fuel' : R.AP[k].why.toLowerCase()); APL[k].d.style.setProperty('--c', s === 'open' ? '#16a34a' : s === 'closed' ? '#e0364b' : '#7f8ea3'); } }
const frShow = () => X.ph === 'run' && X.kind === 'frame' ? (X.i ? 'l' : 'g') : S.fr === 'b' ? 'both' : S.fr;

/* ---------- Ansage und Werte ---------- */
const PH = ['Alarm', 'Resistance', 'Exhaustion', 'Recovery'], STW = { under: ['blue', 'Little to do'], ok: ['green', 'Within your limit'], tight: ['amber', 'Close to the limit'], over: ['red', 'Over the limit'] };
function callNow() {
  const m = S.mode, t = S.t; if (!READY()) return null;
  if (m === 'load' && stNow) return STW[stNow.st]; if (m === 'acute') return t < R.ON ? ['blue', 'Calm'] : t < R.OFF ? ['red', 'Alarm'] : t < 14 ? ['amber', 'Threat over, adrenaline fades'] : t < 50 ? ['amber', 'Cortisol takes over'] : ['green', 'Back to rest'];
  if (m === 'gas') return [['amber', 'green', 'red', 'blue'][R.gasPh(t, S.rest)], PH[R.gasPh(t, S.rest)]]; if (m === 'tunnel') return S.ar < 0.2 ? ['blue', 'Bored: hardly looking'] : S.ar < 0.6 ? ['green', 'Awake'] : S.ar < 0.85 ? ['amber', 'Tense: the edge fades'] : ['red', 'Tunnel vision']; if (m === 'startle') return startleCall();
  if (m === 'pass' && !S.fly) return R.gapOf(R.baseAt(t)) < 800 ? ['red', 'Cloud base ' + ft100(R.baseAt(t)), 'no way back'] : R.gapOf(R.baseAt(t)) < 1300 ? ['amber', 'Cloud base ' + ft100(R.baseAt(t)), 'getting narrow'] : ['blue', 'Cloud base ' + ft100(R.baseAt(t))];
  if (m === 'divert') { if (S.div) { const n = R.AP[S.div.k].n; return t >= runT() - 0.3 ? ['green', `Landed in ${n}`] : ['green', `On the way to ${n}`]; } const q = R.MSG.filter(x => x[0] <= t).pop(); return [q[0] === 57 ? 'green' : 'amber', q[1], q[2]]; } return null;
}
const hudTab = $('#hudTab'), row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
function hudHtml() {
  const m = S.mode, t = S.t; if (!READY()) return '';
  if (m === 'load' && stNow) return row('Asked of you', Math.round(stNow.sum) + ' %', stNow.st === 'over') + row('Your limit', Math.round(stNow.cap) + ' %') + row('Left', Math.round(stNow.cap - stNow.sum) + ' %', stNow.sum > stNow.cap);
  if (m === 'acute') { const a = R.acute(t); return row('Heart rate', Math.round(a.hr) + ' /min', a.hr > 110) + row('Breathing', Math.round(a.br) + ' /min', 0, 1) + row('Adrenaline', pc(a.a)) + row('Cortisol', pc(a.c)) + row('Blood sugar', f1(a.sugar) + ' mmol/l', 0, 1) + row('Digestion', pc(a.gut), a.gut < 0.5, 1); }
  if (m === 'gas') return row('Resistance', Math.round(R.gas(t, S.rest)) + ' %', R.gas(t, S.rest) < 90) + row('Phase', PH[R.gasPh(t, S.rest)]);
  if (m === 'tunnel') return row('Arousal', pc(S.ar)) + row('Noticed', seenN + ' of 8', seenN < 6) + row('Easy task', pc(R.perf(S.ar))) + row('Difficult task', pc(R.perf(S.ar, true)), R.perf(S.ar, true) < 0.5);
  if (m === 'startle' && sNow) return row('Room to think', pc(sNow.cap), sNow.cap < 0.7) + row('Heart rate', Math.round(sNow.hr) + ' /min', sNow.hr > 110) + row('Bank', Math.abs(Math.round(sNow.bank)) + '°', Math.abs(sNow.bank) > 20);
  if (m === 'pass' || m === 'eyes') { const b = m === 'eyes' ? (X.ph === 'idle' ? R.EYES[0] : X.ord ? X.ord[X.i] : R.EYES[0]) : baseNow(); if (m === 'eyes') return ''; const g = R.gapOf(b); return row('Cloud base', ft100(b)) + row('Above the pass', ft100(g), g < 1300) + (S.fly ? '' : row('Change in a minute', '−' + ft100(R.baseAt(Math.max(0, t - 60)) - b), 0, 1)) + row('Visibility', Math.round(R.visAt(b)) + ' km', R.visAt(b) < 5, 1); }
  if (m === 'divert') { const x = S.div ? Math.min(t, runT()) : t, f = S.div ? lerp(R.fob(S.div.t), R.LANDK(S.div.k, S.div.t), clamp((x - S.div.t) / R.flyT(S.div.k), 0, 1)) : R.fob(t), n = Object.keys(R.AP).filter(k => R.option(k, S.div ? S.div.t : t) === 'open').length; return row('Fuel on board', fmt(f) + ' kg', f < R.RES) + row('Above reserve', fmt(Math.max(0, f - R.RES)) + ' kg', f - R.RES < 600) + (S.div ? '' : row('Open doors', n, n < 2)); } return '';
}
/* ---------- Bilder: canvas[data-ch] im Menü und in den Lektionen ---------- */
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement), c = (n, d) => cs.getPropertyValue(n).trim() || d; return { g, W: cvs.width, H: cvs.height, ink: c('--ar-text', TH.ink), muted: c('--ar-muted', TH.muted), grid: c('--ar-border', TH.grid) }; }
function axes(cvs, x0, x1, xt, y0, y1, yt, xl, yl) {
  const b = chartBase(cvs), { g, W, H, muted, grid } = b, L = 74, Q = 18, top = 34, bot = H - 54; b.X = v => L + (v - x0) / (x1 - x0) * (W - L - Q); b.Y = v => bot - (v - y0) / (y1 - y0) * (bot - top); b.top = top; b.bot = bot; g.font = `500 18px ${FONT}`; g.fillStyle = muted; g.strokeStyle = grid; g.lineWidth = 1; g.textAlign = 'right';
  for (const [v, t] of yt) { g.beginPath(); g.moveTo(L, b.Y(v)); g.lineTo(W - Q, b.Y(v)); g.stroke(); g.fillText(t, L - 8, b.Y(v) + 6); } g.textAlign = 'center'; for (const [v, t] of xt) g.fillText(t, b.X(v), bot + 22); g.fillText(xl, (L + W) / 2, H - 6); g.textAlign = 'left'; g.fillText(yl, 6, 20); return b;
}
function curve(b, f, x0, x1, c, w, dash) { const g = b.g; g.strokeStyle = c; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); for (let i = 0; i <= 160; i++) { const x = lerp(x0, x1, i / 160), y = b.Y(f(x)); i ? g.lineTo(b.X(x), y) : g.moveTo(b.X(x), y); } g.stroke(); g.setLineDash([]); }
const dot = (b, x, y, c) => { const g = b.g; g.fillStyle = c; g.beginPath(); g.arc(b.X(x), b.Y(y), 9, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); }, vline = (b, x, c) => { b.g.strokeStyle = c; b.g.lineWidth = 2; b.g.beginPath(); b.g.moveTo(b.X(x), b.top); b.g.lineTo(b.X(x), b.bot); b.g.stroke(); };
const key = (b, L) => { let x = b.W - 18; b.g.font = `600 18px ${FONT}`; b.g.textAlign = 'right'; for (const [t, c] of L.slice().reverse()) { b.g.fillStyle = c; b.g.fillText(t, x, 20); x -= b.g.measureText(t).width + 18; } };
const pct = [0, 0.5, 1].map(v => [v, v * 100 + ' %']), VCOL = '#8b5cf6', ACOL = '#d99a00';
const CH = {
  acute(c) { const b = axes(c, 0, R.AT, [0, 30, 60, 90].map(v => [v, v]), 0, 1, pct, 'minutes', ''); b.g.fillStyle = 'rgba(224,54,75,.10)'; b.g.fillRect(b.X(R.ON), b.top, b.X(R.OFF) - b.X(R.ON), b.bot - b.top); curve(b, R.adr, 0, R.AT, ACOL, 4); curve(b, R.cort, 0, R.AT, VCOL, 4); key(b, [['adrenaline', ACOL], ['cortisol', VCOL]]); if (S.mode === 'acute') { dot(b, S.t, R.adr(S.t), ACOL); dot(b, S.t, R.cort(S.t), VCOL); } },
  gas(c) { const b = axes(c, 0, R.GT, [0, 3, 6, 9, 12].map(v => [v, v]), 40, 140, [[50, '50 %'], [100, '100 %']], 'weeks', 'resistance'); curve(b, w => R.gas(w, false), 0, R.GT, '#e0364b', 4); if (S.rest) curve(b, w => R.gas(w, true), R.REST, R.GT, '#38a3ff', 4); if (S.mode === 'gas') dot(b, S.t, R.gas(S.t, S.rest), S.rest && S.t > R.REST ? '#38a3ff' : '#e0364b'); },
  yerkes(c) { const b = axes(c, 0, 1, [[0.08, 'asleep'], [0.5, 'awake'], [0.92, 'panic']], 0, 1.05, pct, 'arousal', ''); curve(b, a => R.perf(a), 0, 1, '#16a34a', 4); curve(b, a => R.perf(a, true), 0, 1, '#1d6fe0', 4); key(b, [['easy task', '#16a34a'], ['difficult task', '#1d6fe0']]); dot(b, S.ar, R.perf(S.ar), '#16a34a'); dot(b, S.ar, R.perf(S.ar, true), '#1d6fe0'); },
  startle(c) { const b = axes(c, 0, 30, [[6, 'wake'], [16, '10 s'], [26, '20 s']], 0, 1.05, pct, 'time', ''), C = { act: '#e0364b', roc: '#1d6fe0', brief: '#16a34a' }; for (const k in C) curve(b, t => R.startle(t, k).cap, 0, 30, C[k], k === S.how ? 5 : 2.5, k === S.how ? [] : [7, 6]); key(b, [['at once', C.act], ['observe first', C.roc], ['briefed', C.brief]]); if (S.mode === 'startle' && S.t < 30) dot(b, S.t, R.startle(S.t, S.how).cap, C[S.how]); },
  base(c) { const E = PW ? PW.END : 230, b = axes(c, 0, E, [0, 60, 120, 180].map(v => [v, v / 60 + ' min']), 6500, 11500, [[7000, '7,000'], [9000, '9,000'], [11000, '11,000']], 'flight time', 'cloud base, ft'), g = b.g; g.fillStyle = 'rgba(224,54,75,.12)'; g.fillRect(b.X(0), b.Y(R.PASSFT), b.X(E) - b.X(0), b.bot - b.Y(R.PASSFT)); curve(b, () => R.PASSFT, 0, E, '#e0364b', 2); curve(b, () => R.PASSFT + R.GATE, 0, E, '#16a34a', 2, [8, 6]); curve(b, R.baseAt, 0, E, '#1d6fe0', 4); g.textAlign = 'left'; g.font = `600 17px ${FONT}`; g.fillStyle = '#e0364b'; g.fillText('pass', b.X(0) + 8, b.Y(R.PASSFT) - 6); g.fillStyle = '#16a34a'; g.fillText('gate', b.X(0) + 8, b.Y(R.PASSFT + R.GATE) - 6); const p = RES.pass.free; if (p && p.tb !== null) { vline(b, p.tb, '#d6246e'); g.fillStyle = '#d6246e'; g.textAlign = p.tb > E * 0.6 ? 'right' : 'left'; g.fillText('your turn', b.X(p.tb) + (p.tb > E * 0.6 ? -8 : 8), b.top + 18); } if (S.mode === 'pass') dot(b, S.t, R.baseAt(S.t), '#1d6fe0'); },
  doors(c) {
    const b = chartBase(c), { g, W, H, ink, muted, grid } = b, L = 176, X0 = v => L + v / R.DT * (W - L - 16); g.font = `600 18px ${FONT}`; ['bsl', 'fdh', 'mxp', 'zrh'].forEach((k, i) => { const y = 14 + i * 48; g.fillStyle = ink; g.textAlign = 'left'; g.fillText(R.AP[k].n, 6, y + 24); g.fillStyle = grid; g.fillRect(L, y, W - L - 16, 34); const a = k === 'zrh' ? R.REOPEN : 0, e = Math.min(R.lastT(k), R.DT); g.fillStyle = '#16a34a'; g.fillRect(X0(a), y, X0(e) - X0(a), 34); });
    g.fillStyle = muted; g.textAlign = 'center'; for (const v of [0, 15, 30, 45, 60, 75]) g.fillText(v, X0(v), H - 30); g.fillText('minute', (L + W) / 2, H - 6); if (S.mode === 'divert') { g.strokeStyle = '#d6246e'; g.lineWidth = 4; g.beginPath(); g.moveTo(X0(S.t), 6); g.lineTo(X0(S.t), H - 50); g.stroke(); }
  },
  hundred(c) {
    const b = chartBase(c), { g, W, ink } = b, o = R.hundred(S.day), C = { home: '#16a34a', div: '#1d6fe0', low: '#f2a516', crit: '#e0364b' }, n = { home: 'Zürich', div: 'alternate', low: 'below reserve', crit: 'almost empty' }, L = ['home', 'div', 'low', 'crit'].flatMap(k => Array(o[k]).fill(k)); L.forEach((k, i) => { const x = i % 20, y = Math.floor(i / 20); g.fillStyle = C[k]; g.beginPath(); g.roundRect(14 + x * (W - 28) / 20, 12 + y * 32, (W - 28) / 20 - 6, 26, 6); g.fill(); });
    g.font = `600 19px ${FONT}`; g.textAlign = 'left'; ['home', 'div', 'low', 'crit'].forEach((k, i) => { const x = 14 + (i % 2) * W / 2, y = 206 + Math.floor(i / 2) * 42; g.fillStyle = C[k]; g.fillRect(x, y - 16, 20, 20); g.fillStyle = ink; g.fillText(`${o[k]} ${n[k]}`, x + 30, y); });
  },
  life(c) { const b = chartBase(c), { g, W, H, ink, muted, grid } = b, s = lifeSum(), X0 = v => 12 + Math.min(v, 400) / 400 * (W - 24); g.fillStyle = grid; g.fillRect(12, 44, W - 24, 40); g.fillStyle = s >= 300 ? '#e0364b' : s >= 150 ? '#f2a516' : '#16a34a'; g.fillRect(12, 44, X0(s) - 12, 40); g.font = `600 19px ${FONT}`; g.textAlign = 'center'; g.fillStyle = muted; for (const [v, t] of [[150, '150 raised risk'], [300, '300 high risk']]) { g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); g.moveTo(X0(v), 38); g.lineTo(X0(v), 92); g.stroke(); g.fillText(t, X0(v), 114); } g.fillStyle = ink; g.textAlign = 'left'; g.fillText(`${s} points in one year`, 12, 28); },
};
function setHtml(e, h) { if (e && e._h !== h) { e._h = h; e.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e.textContent !== v) e.textContent = v; }
function drawPanels(now) { if (now - lastPanel < 250) return; lastPanel = now; $$('canvas[data-ch]').forEach(c => { if (c.offsetParent) CH[c.dataset.ch](c); }); if (!$('[data-panel=lessons]').hidden) liveRes(); else setHtml($('#divOut'), S.div ? divText() : 'You are holding.'); }

/* ---------- Bedienung ---------- */
$('#itemBox').innerHTML = R.ITEMS.filter(i => !i.base).map(i => `<button type="button" data-act="tog:${i.k}">${i.n}<small>${R.CLS[i.c][0]}</small></button>`).join(''); $('#lifeBox').innerHTML = R.LIFE.map(([n, v], i) => `<button type="button" data-act="life:${i}">${n}<small>${v} points</small></button>`).join('');
$$('.ar-panel [data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
$('#arSl').addEventListener('input', e => act('ar:' + e.target.value)); $('#daySl').addEventListener('input', e => act('day:' + e.target.value));
[['#actBtn', 'act'], ['#cogBtn', 'cog'], ['#symBtn', 'sym'], ['#expBtn', 'exp'], ['#restBtn', 'rest'], ['#pressBtn', 'press'], ['#gateBtn', 'gate']].forEach(([i, k]) => $(i).addEventListener('change', e => act(k + ':' + (e.target.checked ? 1 : 0))));
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', tSl = $('#tSl');
function togglePlay() { S.play = !S.play; if (S.play && S.t >= runT() - 0.05) S.t = 0; changed(); syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.div = null; setTime(0); S.play = true; syncUi(); });
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && barOn() && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
const TITLE = { load: 'The glass', acute: 'In the body', gas: 'Weeks', tunnel: 'The spotlight', startle: 'Head and hands', pass: 'To Ambrì', divert: 'Holding' };
const tTxt = () => S.mode === 'acute' ? 'min ' + Math.round(S.t) : S.mode === 'gas' ? 'week ' + f1(S.t) : S.mode === 'divert' ? 'min ' + Math.floor(S.t) : Math.floor(S.t / 60) + ':' + String(Math.floor(S.t % 60)).padStart(2, '0');
function syncUi() {
  const m = S.mode; $$('.ar-panel [data-act]').forEach(b => { const [k, v] = b.dataset.act.split(':'); b.setAttribute('aria-pressed', k === 'mode' ? m === v && !(v === 'pass' && S.fly) : k === 'go' ? m === 'pass' && S.fly && !S.gate : isActive(b.dataset.act)); });
  stage.classList.toggle('hascard', isX()); $('#loadBox').hidden = m !== 'load'; $('#gasBox').hidden = m !== 'gas'; $('#acuBox').hidden = m !== 'acute'; $('#tunBox').hidden = m !== 'tunnel'; $('#staBox').hidden = m !== 'startle'; $('#quiBox').hidden = m !== 'quick';
  $('#arSl').value = S.ar; setOut('#arOut', pc(S.ar)); $('#daySl').value = S.day; setOut('#dayOut', 'minute ' + S.day); $('#actBtn').checked = S.act; $('#cogBtn').checked = S.cog; $('#symBtn').checked = S.sym; $('#expBtn').checked = S.exp; $('#restBtn').checked = S.rest; $('#pressBtn').checked = S.press; $('#gateBtn').checked = S.gate; $('#lblBtn').checked = S.labels;
  const T0 = barOn(), hh = hudHtml(); $('#timebar').hidden = !T0; stage.classList.toggle('ar-has-time', T0); $('#hud').classList.toggle('empty', !hh); document.body.classList.toggle('nohud', !hh); tSl.max = runT() || 1; tSl.value = S.t; setOut('#tOut', tTxt());
  const pb = $('#playBtn'); setHtml(pb, S.play ? PAUSE_I : PLAY_I); pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#hudT', TITLE[m] || ''); $('#hint').hidden = own3() || isX(); uiDirty = true; lastPanel = 0; if (LES) LES.refresh();
}
$('#specs').innerHTML = [['Startle reflex', 'about 1 s'], ['Adrenaline', 'seconds to minutes'], ['Cortisol peak', 'after about 30 min'], ['Three phases (Selye)', 'alarm, resistance, exhaustion'], ['Life events, high risk', 'from 300 points'], ['Gotthard pass', '6,909 ft']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const a = camera.aspect; frame(); if (Math.abs(a - w / h) > 0.01) go(S.view, true); changed(); }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });

/* ---------- Bildschleife ---------- */
let ovT = null, last = performance.now(), lastUi = 0, msgK = '';
function advance(dt) {
  simT += dt; if (!READY()) return; const m = S.mode, p = place(), run = runT(), drv = m === 'pass' && S.fly ? X.ph === 'run' : barOn();
  if (S.play && run > 0 && drv) { S.t += dt * RATE[m] * (X.sub === 'back' && m === 'pass' && X.ph === 'run' ? 3 : 1); if (S.t >= run) { if (/acute|gas|startle/.test(m)) S.t = 0; else { S.t = run; if (!S.fly) { S.play = false; syncUi(); } } } }
  if (p === 'st') {
    if (m === 'load') { stNow = placeLoad(dt); const a = smooth(stNow.r, 0.6, 1.15); setBody({ a, c: a * 0.6, acth: a * 0.4, hr: 66 + 44 * a, br: 13 + 8 * a, pupil: 3 + 2 * a, gut: 1 - 0.6 * a }, dt, simT); }
    else if (m === 'acute') setBody(R.acute(S.t), dt, simT); else if (m === 'gas') { const g = placeRes(S.t), w = S.t, c = S.rest && w > R.REST ? Math.max(0.05, 0.6 - (w - R.REST) * 0.5) : clamp(0.35 + w * 0.05, 0, 0.9), a = g.p === 0 ? 0.8 : c * 0.45; setBody({ a, c, acth: c * 0.6, hr: 66 + 50 * a, br: 13 + 6 * a, pupil: 3 + 2 * a, gut: 1 - 0.8 * c, sup: g.p === 2 ? clamp(g.v / 100, 0.5, 1) : 1 }, dt, simT); }
    else placeFrame(frShow());
  } else if (p === 'ck') {
    if (ckBase) camera.position.copy(ckBase); camera.updateMatrixWorld(); if (m === 'tunnel') placeTunnel(simT); else if (m === 'startle') placeStartle(S.t); else if (m === 'quick' && X.ph === 'run') quickTick(clock());
    MC.forEach(q => { q.opacity = m === 'quick' && X.mc ? 0.95 : 0; }); MW.forEach(q => { q.opacity = m === 'startle' && sNow && sNow.x > 0 && sNow.x < 6 && Math.floor(sNow.x * 4) % 2 === 0 ? 0.95 : 0; });
  } else if (p === 'ps') {
    if (m === 'pass' && X.ph === 'run') { passTick(); const k = X.sub + pmsg(S.t); if (k !== msgK) { msgK = k; xDraw(); } } const a = passAt(), base = m === 'eyes' ? (X.ph !== 'idle' && X.ord ? X.ord[X.i] : R.EYES[0]) : m === 'anchor' ? 0 : baseNow(), e = m === 'eyes' ? Object.assign({}, a, { ft: Math.min(8300, base - 500), bank: 0 }) : a;
    if (S.view !== 'over' && m !== 'anchor') { const c = passCam(S.view, e); camera.position.copy(c.p); camera.up.set(0, 1, 0); camera.lookAt(c.t); if (c.roll) camera.rotateZ(-c.roll); } camera.updateMatrixWorld();
    PW.lines(S.gate && m === 'pass', m === 'anchor' || S.view === 'over', S.view === 'over'); PW.place(e, base, m === 'anchor' ? 'pilot' : S.view, simT, dt); if (S.view === 'over') PW.trail(passF(), S.t);
    if (S.view === 'over' && !tw && m === 'pass') { const c = passCam('over', e).t; if (ovT) { const d = c.clone().sub(ovT); camera.position.add(d); controls.target.add(d); } ovT = c; } else ovT = null;
  } else { const q = MW2.own.position.clone(); MW2.place(S.t, S.div, S.fd === 1 || S.fd === 2 ? ['bsl', 'fdh', 'mxp'] : S.fd >= 3 ? ['bsl'] : null, S.view, simT, dt); mapLabels(); if (S.view === 'fol') { q.sub(MW2.own.position).negate(); camera.position.add(q); controls.target.add(q); if (tw) { tw.p1.add(q); tw.t1.add(q); } } }
}
function draw(now) {
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else if (controls.enabled) controls.update();
  if (now - lastUi > 200 || uiDirty) { lastUi = now; uiDirty = false; const hh = hudHtml(); setHtml(hudTab, hh); $('#hud').classList.toggle('empty', !hh); setOut('#tOut', tTxt()); if (document.activeElement !== tSl || S.play) tSl.value = S.t; const c = callNow(); VCALL.className = c ? 'on ' + c[0] : ''; if (c) setHtml(VCALL, `<b>${c[1]}</b>${c[2] ? `<small>${c[2]}</small>` : ''}`); LB.forEach(o => { if (o.sig) { o.d.classList.toggle('miss', !o.sig.on); o.d.style.setProperty('--c', o.sig.on ? '#16a34a' : '#7f8ea3'); } }); }
  if (READY()) renderer.render(scene, camera); updLabels(); drawPanels(now);
}
function tick(now) { requestAnimationFrame(tick); if (held !== null) return; const dt = clamp((now - last) / 1000, 0, 0.1); last = now; advance(dt); draw(now); }
/* ---------- Start ---------- */
buildLessons(); applyTheme();
const TABM = { stress: ['load', 'acute', 'gas'], cockpit: ['tunnel', 'startle', 'quick', 'rule', 'frame'], pass: ['pass', 'eyes', 'anchor'], divert: ['divert'] };
Rahmen.init({ onTab: n => { if (TABM[n] && !TABM[n].includes(S.mode)) { S.play = true; S.fd = -1; S.div = null; S.fly = n === 'pass'; S.gate = false; S.fr = 'b'; setMode(TABM[n][0]); } syncUi(); }, onLayout: resize });
if (S.mode === 'load') setMode('load', 0, 'all'); resize(); syncUi(); go(S.view, true);
$('#load').classList.toggle('done', READY()); setTimeout(() => $('#hint').classList.add('gone'), 9000);
requestAnimationFrame(tick);
// Prüfung von aussen: hold(true) hält die Uhr an, step(s) rechnet weiter, draw() zeichnet ein Bild
window.STRESS = { S, X, R, RES, SIG, act, go, setMode, syncUi, xInput, camera, controls, scene, renderer, LESSONS: lessonItems, ready: READY, pw: () => PW, mw: () => MW2, openLesson: (k, s) => LES.open(k, s || 0), hold(on) { held = on ? performance.now() / 1000 : null; last = performance.now(); }, step(s, h) { h = h || 0.05; for (let t = 0; t < s - 1e-9; t += h) { held += h; advance(h); } }, draw() { if (tw) tw.s = -1e9; advance(0); draw(performance.now()); } };
