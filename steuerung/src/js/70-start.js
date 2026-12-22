// Start: Ort wählen, Kameras, Schilder, Werte, Bedienung, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0;
const PLACES = { c172: C1G, bench: BEN, jet: JETG };
function setPlace(p, view) {
  const ch = S.place !== p; S.place = p; if (p === 'jet') ensureJet();
  for (const k in PLACES) PLACES[k].visible = k === p;
  const hall = p === 'bench'; HALL.visible = hall; SKY.visible = CLOUDS.g.visible = !hall; renderer.toneMappingExposure = hall ? 0.74 : 0.95;
  buildViews(); placeAll(0); go(view || Object.keys(VIEWS[vkey()])[0], ch); shadows(); changed();
}
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }

/* ---------- Kameras: [Name, kurz, Ziel, Ort, Faktor für schmale Bilder] ---------- */
const VIEWS = {
  c172: { all: ['Whole aircraft', 'All', [-2.2, 0.1, 0], [-11.5, 5.2, -10.5], 1.5], rear: ['From behind', 'Rear', [-2, 0.4, 0], [-14.2, 5.2, -5.2], 1.5], top: ['From above', 'Top', [-2.4, 0, 0], [-5.5, 15.5, 0], 1.5], ail: ['Right aileron', 'Aileron', [-1.7, 0.75, 4], [-5.0, 2.1, 6.4], 1.15], tail: ['Tail', 'Tail', [-5.7, 0.6, 0], [-9.6, 2.5, 4.2], 1.3], tab: ['Trim tab', 'Tab', [-6.2, 0.2, 0.75], [-8.9, 0.75, 3.0], 1.2] },
  c172flut: { flut: ['Right wing', 'Wing', [-1.4, 0.6, 3.3], [-6.8, 1.9, 7.6], 1.3], rear: ['From behind', 'Rear', [-1.4, 0.5, 0], [-15.5, 2.6, 0], 1.5], ail: ['Close up', 'Close', [-1.8, 0.8, 4.1], [-3.9, 0.35, 5.9], 1.15] },
  c172div: { div: ['Along the wing', 'Wing', [-1.1, 0.95, 4], [-0.6, 1.5, 10.6], 1.3], front: ['From the front', 'Front', [-1, 0.5, 1], [12, 2.2, 5], 1.5] },
  bench: { all: ['Whole tunnel', 'All', [0.45, 1.5, 0], [0.35, 2.3, -5.6], 1.45], sec: ['Section', 'Section', [HX + 0.05, BY - 0.02, -0.4], [HX - 0.25, BY + 0.62, -3.1], 1.25], hinge: ['Hinge and tab', 'Hinge', [HX - 0.3, BY, -0.6], [HX - 0.75, BY + 0.42, -2.0], 1.2], stick: ['Stick', 'Stick', [STX - 0.4, 0.95, 0.3], [STX - 0.7, 1.55, -2.7], 1.25] },
  jet: { rear: ['From behind', 'Rear', [-8, 1, 0], [-92, 15, -9], 1.72], left: ['Left wing', 'Wing', [-5, 0.5, -20], [-44, 13, -41], 1.3], all: ['Whole aircraft', 'All', [-4, 0, 0], [-58, 30, -66], 1.5] },
  jetflut: { wing: ['Left wing', 'Wing', [-5, 1.5, -20], [-34, 10, -46], 1.3], tip: ['From the wing tip', 'Tip', [-6, 2.5, -24], [-16, 15, -56], 1.25], rear: ['From behind', 'Rear', [-8, 1, 0], [-92, 13, -9], 1.55] },
  jettail: { tail: ['Tail', 'Tail', [-36, 3.2, 3], [-58, 9.5, 28], 1.3], side: ['From the side', 'Side', [-36, 3, 0], [-37, 5, 40], 1.3] },
};
const phone = () => matchMedia('(max-width:820px)').matches;
const vkey = () => S.place === 'c172' ? 'c172' + (S.cm === 'fly' ? '' : S.cm) : S.place === 'jet' ? 'jet' + (S.jm === 'roll' ? '' : S.jm === 'flut' ? 'flut' : 'tail') : 'bench';
function buildViews() {
  const key = vkey(), seg = $('#camSeg'); if (seg._k === key) return; seg._k = key;
  seg.innerHTML = Object.entries(VIEWS[key]).map(([v, a]) => `<button type="button" data-v="${v}"><span class="w">${a[0]}</span><span class="s">${a[1]}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
function camPose(id) { const v = VIEWS[vkey()][id], t = V(...v[2]), p = V(...v[3]), f = Math.max(1, v[4] / Math.max(0.5, camera.aspect)); return { t, p: t.clone().add(p.sub(t).multiplyScalar(f)) }; }
// Bildmitte verschieben: das Wichtige liegt links unten, frei von der Wertekarte oben rechts
const SHIFT = { bench: { all: [0.09, 0.07], sec: [0.04, 0.05] }, c172: { tab: [0.03, -0.04] }, jet: {} };
function shiftView() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const s = phone() ? [0, 0.06] : (SHIFT[S.place] || {})[S.view] || [0.06, 0.05]; camera.setViewOffset(w, h, Math.round(s[0] * w), Math.round(-s[1] * h), w, h); }
let tw = null;
function go(id, instant) {
  const L = VIEWS[vkey()]; if (!L[id]) id = Object.keys(L)[0]; buildViews(); S.view = id; const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id, sg = $('#camSeg'); b.setAttribute('aria-pressed', on); if (on && sg.scrollWidth > sg.clientWidth) sg.scrollLeft = b.offsetLeft - (sg.clientWidth - b.offsetWidth) / 2; });
  const p = S.place; controls.minDistance = p === 'bench' ? 0.7 : p === 'c172' ? 1.6 : 12; controls.maxDistance = p === 'bench' ? 12 : p === 'c172' ? 40 : 220;
  shiftView(); camera.near = p === 'bench' ? 0.05 : p === 'c172' ? 0.15 : 1; camera.far = p === 'bench' ? 90 : 6000; camera.updateProjectionMatrix(); changed();
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1200 };
}

/* ---------- Schilder ---------- */
const at = (p, f) => () => S.place === p && (!f || f()), cw = p => C1G.localToWorld(p), jg = p => JETG.localToWorld(p);
const flyC = () => S.cm === 'fly';
label('Aileron', '', CC.ail, () => { const s = S.view === 'flut' || S.view === 'ail' || S.cm === 'flut' ? 1 : -1, p = CP(s * 4.1, 0.9, true); p.y += 0.05 + s * (S.cm === 'flut' ? arr(CU.uW.value, 4.1, 5.52) : 0); return cw(p); }, at('c172', () => S.cm !== 'div' && !['tab', 'tail'].includes(S.view)), 1);
label('Elevator', '', CC.elev, () => cw(V(-6.2, 0.25, -1.2)), at('c172', () => flyC() && S.view !== 'ail' && S.view !== 'tab'), 2);
label('Elevator', '', CC.elev, () => cw(V(-6.15, 0.3, 1.35)), at('c172', () => flyC() && S.view === 'tab'), 2);
label('Rudder', '', CC.rud, () => cw(V(-6.6, 1.75, 0)), at('c172', () => flyC() && S.view !== 'ail'), 2);
label('Trim tab', 'right elevator', CC.tab, () => cw(V(-6.42, 0.16, 0.55)), at('c172', () => flyC() && (S.view === 'tab' || S.view === 'tail')), 1);
label('More drag', 'on the rising wing', CC.drag, () => { const s = CS.u.a > 0 ? -1 : 1; return cw(CP(s * 4, 1, true).add(V(-1.1, 0.05, 0))); }, at('c172', () => flyC() && S.arrows && Math.abs(CS.u.a) > 0.25 && !['tail', 'tab', 'ail'].includes(S.view)), 1);
label('Mass balance', 'weights ahead of the hinge', '#3c4650', () => { const p = CP(3.2, 0.75, false); p.y -= 0.06 - arr(CU.uW.value, 3.2, 5.52); return cw(p); }, at('c172', () => S.cm === 'flut' && S.bal > 0.02), 2);
label('Lift at 25 %', '', CC.lift, () => { const p = CP(5.5, 0.25, true); p.y += arr(CU.uW.value, 5.5, 5.52) + Math.sin(CS.tw * DEG) * 0.2 + 0.12; return cw(p); }, at('c172', () => S.cm === 'div'), 1);
label('Twist axis', '', '#8796ab', () => { const p = CP(5.5, 0.38, false); p.y += arr(CU.uW.value, 5.5, 5.52) - 0.12; return cw(p); }, at('c172', () => S.cm === 'div'), 2);
const bw = (g, x, y, z) => { const p = V(x, y, z); return g.localToWorld(p); }, tabK = () => !!R.KIND[S.kind].tab;
label('Elevator', '', CC.elev, () => bw(ELG, -0.3, 0.12, tabK() ? 0.55 : -0.1), at('bench', () => S.view !== 'stick'), 3);
label('Hinge', '', '#30373f', () => bw(ELG, 0, 0, NZ), at('bench', () => S.view !== 'stick'), 2);
label('Tab', '', CC.tab, () => bw(TBG, -0.12, 0.02, NZ), at('bench', () => tabK() && S.view !== 'stick'), 1);
label('Link', 'fixed to the tail', '#d6246e', () => bw(STAB, 0.13, 0.2, NZ), at('bench', () => (S.kind === 'balance' || S.kind === 'anti') && S.view !== 'stick'), 2);
label('Screw jack', 'set by the trim wheel', '#30373f', () => bw(ELG, -0.05, 0.17, NZ), at('bench', () => S.kind === 'trim' && S.view !== 'stick'), 2);
label('Free lever', 'turns the tab only', '#d6246e', () => bw(IDL, 0, 0.17, NZ), at('bench', () => S.kind === 'servo'), 2);
label('Springs', 'give way when it gets heavy', '#7f8f9f', () => bw(IDL, -0.13, 0.12, NZ), at('bench', () => S.kind === 'spring'), 2);
label('Horn', 'ahead of the hinge', CC.help, () => bw(ELG, 0.42, 0.1, NZ - 0.1), at('bench', () => S.kind === 'horn'), 1);
label('Helps the pilot', 'ahead of the hinge', CC.help, () => bw(ELG, 0.12, 0.3, -0.52), at('bench', () => S.kind === 'inset' && S.arrows && Math.abs(S.el) > 3 && S.view !== 'stick'), 1);
label('Balance panel', 'in a sealed chamber', '#e09a1c', () => bw(ELG, 0.22, 0.02, NZ), at('bench', () => S.kind === 'internal'), 1);
label('Hydraulic actuator', '', '#b3262b', () => V(HX - 0.2, 1.5, STZ - 0.1), at('bench', () => S.kind === 'power'), 1);
label('Artificial feel', 'spring and pitot pressure', '#7a5cc0', () => V(STX + 0.55, 0.9, STZ), at('bench', () => S.kind === 'power' && S.view !== 'sec' && S.view !== 'hinge'), 1);
label('Stick force', '', '#d6246e', () => bw(STK, 0, 1.12, 0), at('bench', () => S.view === 'all' || S.view === 'stick'), 2);
label('Trim wheel', '', CC.tab, () => V(STX, 0.8, STZ - 0.3), at('bench', () => S.kind === 'trim' && (S.view === 'all' || S.view === 'stick')), 3);
label('Outboard aileron', '', CC.ail, () => jg(jw(-1, 26.4, 0.9, true)), at('jet', () => S.jm === 'roll'), 1);
label('Inboard aileron', '', '#d9b400', () => jg(jw(-1, 12.9, 0.95, true)), at('jet', () => S.jm === 'roll'), 2);
label('Spoilers', '', CC.sp, () => jg(jw(1, 18, 0.75, true).add(V(0, 0.4, 0))), at('jet', () => S.jm === 'roll' && S.spo), 3);
label('Lost by twist', '', CC.bad, () => { const d = JS.a, s = -1, L = -d * 5.2 * S.jkt / 300 * (1 - JS.r.eta); return jg(jw(s, 28.6, 0.25, L > 0).add(V(0, L * 0.9, 0))); }, at('jet', () => S.jm === 'roll' && S.arrows && !JS.r.locked && Math.abs(JS.a) > 0.3 && JS.r.eta < 0.9), 1);
label('Lift', '', CC.lift, () => jg(jw(-1, 28, 0.3, true).add(V(0, 4.6, 0))), at('jet', () => S.jm === 'flut' && S.arrows), 1);
label('Stabiliser', 'moves as a whole', '#8796ab', () => jg(V(JOX - 71.5, 3.6, 6.5)), at('jet', () => S.jm === 'tail'), 1);
label('Elevator', '', CC.elev, () => jg(V(JOX - 75.8, 3.2, 8)), at('jet', () => S.jm === 'tail'), 1);

/* ---------- Werte oben rechts und Ansage ---------- */
const hudTab = $('#hudTab'), row = (n, a, bad) => `<tr><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`, dirT = (v, p, m) => Math.abs(v) < 0.3 ? 'neutral' : dgs(v) + (v > 0 ? ' ' + p : ' ' + m);
const flutC = () => S.cm === 'flut' && S.fkt > CS.vf, flutJ = () => S.jm === 'flut' && S.wkt > JS.vf;
function hudHtml() {
  if (S.place === 'c172') {
    if (S.cm === 'flut') return ['Aileron flutter', row('Airspeed', S.fkt + ' kt', flutC()) + row('Flutter speed', CS.vf === Infinity ? 'above 320 kt' : kts(CS.vf)) + row('Mass balance', Math.round(S.bal * 100) + ' %', S.bal < 0.9)];
    if (S.cm === 'div') return ['Wing twist', row('Airspeed', S.dkt + ' kt', S.dkt > 360) + row('Divergence speed', R.DIV.vd + ' kt') + row('Twist at the tip', CS.tw > 13 ? 'very large' : dgs(CS.tw), CS.tw > 5)];
    if (S.view === 'tab') return ['Trim', row('Airspeed', S.ckt + ' kt') + row('Elevator', dirT(S.e * (S.e > 0 ? 28 : 23), 'up', 'down')) + row('Trim tab', dirT(S.trim * (S.trim > 0 ? 19 : 22), 'down', 'up')) + row('Stick force', lesVal('cP'), Math.abs(R.c172P(S.e, S.trim, S.ckt)) > 5)];
    return ['Cessna 172', row('Airspeed', S.ckt + ' kt') + row('Roll rate', lesVal('p')) + row('Nose', lesVal('yaw'), Math.abs(CS.s.ps) > 2)];
  }
  if (S.place === 'bench') { const r = BS.r; return [R.KIND[S.kind].n, row('Airspeed', S.kt + ' kt') + row('Elevator', dirT(r.e, 'up', 'down')) + (tabK() ? row('Tab', dirT(r.tab, 'down', 'up')) : '') + row('Stick force', nwt(r.P), r.P * Math.sign(S.el || 1) < -3) + (S.kind !== 'plain' ? row('Plain surface', nwt(plainP())) : '')]; }
  if (S.jm === 'roll') return ['Boeing 747-8', row('Airspeed', S.jkt + ' kt') + row('Outboard ailerons', JS.r.locked ? 'locked' : 'working') + (JS.r.locked ? '' : row('Effect left', lesVal('eta'), JS.r.eta < 0.05)) + row('Roll rate', lesVal('jp'))];
  if (S.jm === 'flut') return ['Wing flutter', row('Airspeed', S.wkt + ' kt', flutJ()) + row('Flutter speed', kts(JS.vf)) + row('Twist stiffness', Math.round(S.stiff * 100) + ' %', S.stiff < 0.9)];
  return ['Boeing 747-8 trim', row('Stabiliser', JS.ths < -0.3 ? dgs(JS.ths) + ' nose up' : 'neutral') + row('Elevator', dirT(JS.el, 'up', 'down')) + row('Travel used', Math.round(JS.el / 23 * 100) + ' %', S.tail === 'elev')];
}
const callEl = $('#call');
function updCall() {
  let c = null;
  if (S.place === 'c172') { if (S.cm === 'fly' && S.view !== 'tab' && CS.s.ps * CS.u.a < -0.8) c = ['amber', 'Adverse yaw', 'Nose swings away from the turn']; if (S.cm === 'flut') c = flutC() ? ['red', 'Flutter', 'The oscillation feeds itself'] : ['green', 'Damped', 'Every tap dies out']; if (S.cm === 'div' && CS.tw > 9) c = ['red', 'Divergence', 'The wing twists off']; }
  if (S.place === 'bench') { const w = BS.r.P * Math.sign(S.el || 1); if (S.kind === 'inset' && w < -3) c = ['red', 'Overbalanced', 'The stick runs away']; if (S.kind === 'trim' && Math.abs(S.el) > 1) c = Math.abs(w) < 4 ? ['green', 'Trimmed', 'No stick force'] : w < 0 ? ['amber', 'Trimmed too far', 'Force the other way'] : null; }
  if (S.place === 'jet') { if (S.jm === 'roll' && !JS.r.locked && !S.inn && !S.spo) { const e = JS.r.eta; c = e < -0.03 ? ['red', 'Aileron reversal', 'Rolls the wrong way'] : e < 0.05 ? ['red', 'Reversal speed', 'The ailerons do nothing'] : e < 0.4 ? ['amber', 'Wing twists', 'Weak roll'] : null; } if (S.jm === 'flut') c = flutJ() ? ['red', 'Flutter', 'Bending and twist feed each other'] : ['green', 'Damped', 'Every tap dies out']; }
  const k = c ? c.join() : ''; if (callEl._k === k) return; callEl._k = k; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<b>${c[1]}</b><span>${c[2]}</span>` : ''; if (c) $('#hint').classList.add('gone');
}

/* ---------- Bedienung ---------- */
const setOut = (id, v) => { const e = $(id); if (e.textContent !== v) e.textContent = v; };
$$('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
const GO = { 'c172/flut': { place: 'c172', cm: 'flut', bal: 1, fkt: 140 }, 'c172/div': { place: 'c172', cm: 'div', dkt: 160 }, 'jet/roll': { place: 'jet', jm: 'roll', lock: 'auto', jkt: 300 }, 'jet/flut': { place: 'jet', jm: 'flut', wkt: 400, stiff: 1 }, 'jet/tail': { place: 'jet', jm: 'tail' } };
function goPlace(k, o) { const s = Object.assign({}, GO[k], o); Object.assign(S, DEF()); for (const n in s) if (n !== 'place') S[n] = s[n]; resetMotion(); setPlace(s.place); syncUi(); }
$$('[data-place]').forEach(b => b.addEventListener('click', () => goPlace(b.dataset.place)));
const slid = (id, k, fn) => $(id).addEventListener('input', e => { S[k] = +e.target.value; if (fn) fn(); changed(); syncUi(); });
const man = () => { S.demo = ''; };
slid('#ckSl', 'ckt'); slid('#ruSl', 'r', man); slid('#trSl', 'trim'); slid('#ktSl', 'kt'); slid('#elSl', 'el', () => { if (S.kind === 'internal') S.el = clamp(S.el, -20, 20); }); slid('#tbSl', 'tab'); slid('#bkSl', 'back');
slid('#jkSl', 'jkt'); slid('#jaSl', 'ja', () => { S.jdemo = false; }); slid('#wkSl', 'wkt'); slid('#stSl', 'stiff'); slid('#cgSl', 'cg'); slid('#fkSl', 'fkt'); slid('#blSl', 'bal'); slid('#dkSl', 'dkt');
for (const [id, k] of [['#ruSl', 'r'], ['#jaSl', 'ja']]) $(id).addEventListener('change', () => { S[k] = 0; $(id).value = 0; changed(); syncUi(); });
const sw = (id, k, fn) => $(id).addEventListener('change', e => { S[k] = e.target.checked; if (fn) fn(); changed(); syncUi(); });
sw('#tintBtn', 'tint'); sw('#arrBtn', 'arrows'); sw('#coBtn', 'co'); sw('#spBtn', 'spo'); sw('#inBtn', 'inn'); sw('#plBtn', 'play'); sw('#icBtn', 'ice');
$('#lkBtn').addEventListener('change', e => { S.lock = e.target.checked ? 'auto' : 'off'; changed(); syncUi(); });
// Steuerhorn: ziehen mit Finger oder Maus, springt zurück
const pad = $('#pad'), knob = $('#padK'); let padOn = false;
function padSet(e) { const r = pad.getBoundingClientRect(); S.a = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1); S.e = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1); if (S.demo) S.demo = ''; padDraw(); changed(); }
function padDraw() { knob.style.left = (50 + S.a * 40) + '%'; knob.style.top = (50 + S.e * 36) + '%'; }
pad.addEventListener('pointerdown', e => { padOn = true; pad.setPointerCapture(e.pointerId); padSet(e); syncUi(); e.preventDefault(); }); pad.addEventListener('pointermove', e => { if (padOn) padSet(e); });
const padUp = () => { if (!padOn) return; padOn = false; S.a = S.e = 0; padDraw(); changed(); syncUi(); }; pad.addEventListener('pointerup', padUp); pad.addEventListener('pointercancel', padUp);
const AK = { ArrowLeft: ['a', -1], ArrowRight: ['a', 1], ArrowUp: ['e', -1], ArrowDown: ['e', 1] };
pad.addEventListener('keydown', e => { const k = AK[e.key]; if (!k) return; S.demo = ''; S[k[0]] = k[1] * 0.8; padDraw(); changed(); e.preventDefault(); }); pad.addEventListener('keyup', e => { const k = AK[e.key]; if (k) { S[k[0]] = 0; padDraw(); changed(); } });
const placeKey = () => S.place === 'c172' ? 'c172/' + S.cm : S.place === 'jet' ? 'jet/' + S.jm : 'bench';
function syncUi() {
  buildViews(); if (!VIEWS[vkey()][S.view]) go(Object.keys(VIEWS[vkey()])[0]); setTint(S.tint);
  const sv = (id, v) => { if (document.activeElement !== $(id) || !$(id).matches(':active')) $(id).value = v; }, cur = placeKey();
  $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', lesActive(b.dataset.act))); $$('[data-place]').forEach(b => b.setAttribute('aria-pressed', b.dataset.place === cur)); $$('[data-box]').forEach(b => { b.hidden = !b.dataset.box.split(' ').includes(cur); }); $$('[data-kind]').forEach(b => { b.hidden = !b.dataset.kind.split(' ').includes(S.kind); });
  sv('#ckSl', S.ckt); setOut('#ckOut', S.ckt + ' kt'); sv('#ruSl', S.r); setOut('#ruOut', Math.abs(S.r) < 0.02 ? 'middle' : S.r > 0 ? 'right' : 'left'); sv('#trSl', S.trim); setOut('#trOut', Math.abs(S.trim) < 0.02 ? 'neutral' : S.trim > 0 ? 'nose up' : 'nose down');
  sv('#ktSl', S.kt); setOut('#ktOut', S.kt + ' kt'); sv('#elSl', S.el); setOut('#elOut', S.el === 0 ? 'neutral' : dgs(S.el) + (S.el > 0 ? ' up (pull)' : ' down (push)')); sv('#tbSl', S.tab); setOut('#tbOut', Math.abs(S.tab) < 0.3 ? 'neutral' : dgs(S.tab) + (S.tab > 0 ? ' down (nose up)' : ' up (nose down)')); sv('#bkSl', S.back); setOut('#bkOut', Math.round(S.back / 0.4 * 100) + ' % of the surface');
  sv('#jkSl', S.jkt); setOut('#jkOut', S.jkt + ' kt'); sv('#jaSl', S.ja); setOut('#jaOut', S.jdemo ? 'automatic' : Math.abs(S.ja) < 0.02 ? 'middle' : S.ja > 0 ? 'right' : 'left'); sv('#wkSl', S.wkt); setOut('#wkOut', S.wkt + ' kt'); sv('#stSl', S.stiff); setOut('#stOut', Math.round(S.stiff * 100) + ' %'); sv('#cgSl', S.cg); setOut('#cgOut', Math.abs(S.cg) < 0.01 ? 'normal' : S.cg < 0 ? 'forward' : 'aft');
  sv('#fkSl', S.fkt); setOut('#fkOut', S.fkt + ' kt'); sv('#blSl', S.bal); setOut('#blOut', Math.round(S.bal * 100) + ' %'); sv('#dkSl', S.dkt); setOut('#dkOut', S.dkt + ' kt');
  for (const [i, k] of [['#tintBtn', S.tint], ['#arrBtn', S.arrows], ['#coBtn', S.co], ['#spBtn', S.spo], ['#inBtn', S.inn], ['#plBtn', S.play], ['#icBtn', S.ice], ['#lkBtn', S.lock === 'auto']]) $(i).checked = k; padDraw();
  if (LES) { LES.refresh(); lesAfter(); }
  uiDirty = true; lastPanel = 0;
}
function buildInfo() { $('#specs').innerHTML = [['Cessna 172 ailerons', '20° up, 15° down'], ['Cessna 172 elevator', '28° up, 23° down'], ['Stick force at twice the speed', '4 times'], ['Factor on V<sub>D</sub> free of flutter (CS-25)', '1.15'], ['747 outboard ailerons in cruise', 'locked'], ['Overbalance here from', '50 % ahead']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse, hell und dunkel ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const a0 = camera.aspect; camera.aspect = w / h; shiftView(); camera.updateProjectionMatrix(); if (Math.abs(a0 - camera.aspect) > 0.05) go(S.view, true); dirty = true; uiDirty = true; }
window.addEventListener('resize', resize);
const themeCh = () => { applyTheme(); shadows(); changed(); };
new MutationObserver(themeCh).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', themeCh);

/* ---------- Bildschleife ---------- */
const sunV = V(0, 0, 0), YAX = V(0, 1, 0);
function placeAll(dt) {
  if (S.place === 'bench') { keyL.position.set(4, 14, -9); hemiL.intensity = TH.hemi * 0.5; keyL.intensity = TH.key * 0.95; placeBench(dt); const m = Math.abs(BS.e - S.el) + Math.abs(BS.trim - S.tab); if (m > 0.02 || placeAll.m > 0.02) shadows(); placeAll.m = m; return; }
  let hd = 0, v = 40; if (S.place === 'c172') { placeC172(dt); hd = CS.s.hd; v = 40; } else { placeJet(dt); v = 110; }
  CLOUDS.step(dt, hd, v); sunV.copy(SUN).applyAxisAngle(YAX, hd * DEG); keyL.position.copy(sunV).multiplyScalar(60); hemiL.intensity = TH.hemi; keyL.intensity = TH.key;
}
function drawPanels(now) {
  if (now - lastPanel < 250) return; lastPanel = now; const vis = id => { const e = $(id); return e && e.offsetParent !== null; };
  if (vis('#fcCv')) drawForce(); if (vis('#efCv')) drawEff(); if (vis('#dpCv')) drawDamp(); lesAfter();
}
let last = performance.now(), lastUi = 0;
function frame(now, dt) {
  placeAll(dt);
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  const tm = traceMode(), tc = $('#trace'); if (tc.hidden !== !tm) tc.hidden = !tm; if (tm) drawTrace();
  if (now - lastUi > 200 || uiDirty) { lastUi = now; uiDirty = false; const [ti, h] = hudHtml(); setOut('#hudT', ti); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; } updCall(); }
  renderer.render(scene, camera); updLabels(); drawPanels(now);
}
function tick(now) { if (window.STEU.stop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => {
  if (n === 'fly' && !(S.place === 'c172' && S.cm === 'fly')) { Object.assign(S, DEF()); S.demo = 'roll'; resetMotion(); setPlace('c172', 'all'); }
  if (n === 'forces' && S.place !== 'bench') { Object.assign(S, DEF()); setPlace('bench', 'all'); }
  if (n === 'aero' && ['bench', 'c172/fly'].includes(placeKey())) goPlace('jet/roll');
  changed(); syncUi();
}, onLayout: resize });
S.demo = 'roll'; setPlace('c172', 'all'); resize(); syncUi(); go('all', true);
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
