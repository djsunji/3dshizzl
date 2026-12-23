// Start: Uhr und Flug abspielen, Beschriftungen, Kameras, Werte oben rechts, Menüs «Night», «Types» und «Fly», Grösse, Bildschleife.

/* ---------- Beschriftungen im Bild ---------- */
const onCut = (s, f) => () => cutP(s * CUT.L, typeof f === 'function' ? f() : f, 0.05), secV = () => ['col', 'valley', 'over', 'smoke'].includes(S.view) && !S.ride, invOn = () => state().inv.on;
const S0 = -0.36;
const lbWarm = label('Warm air', '', '#f97316', onCut(-0.36, () => S.kind === 'front' ? 2300 : Math.min(CUT.top * 0.9, state().inv.top + 0.03 * CUT.top)), () => S.wall === 't' && secV() && invOn(), 2);
const lbCold = label('Cold air', '', '#2563eb', onCut(S0, () => S.kind === 'front' ? 100 : S.kind === 'night' || S.kind === 'valley' ? 60 : state().inv.base * 0.82), () => S.wall === 't' && secV() && invOn() && S.kind !== 'front', 2);
label('Cold air', '', '#2563eb', () => cutP(0.34 * CUT.L, 700, 0.05), () => S.kind === 'front' && S.wall === 't' && secV(), 2);
const lbInv = label('Inversion top', '', '#64748b', onCut(0.08, () => state().inv.top), () => S.wall === 't' && secV() && invOn() && S.kind !== 'front', 1);
label('Frontal surface', '', '#64748b', () => cutP(0.02 * CUT.L, frontFt(CUT.x + 0.02 * CUT.L), 0.05), () => S.kind === 'front' && S.wall && secV(), 1);
label('Freezing rain', '', '#a21caf', () => V(1.9, FIELD_Y + 0.16, -0.6), () => S.kind === 'front' && !S.ride && S.view === 'col', 2);
const cp = f => () => COLM.G.position.clone().add(V(0, f() * FTK, 0)), arrOn = () => COLM.G.visible && ['col', 'bill', 'over', 'smoke'].includes(S.view);
const lbSfc = label('Surface', '', '#64748b', cp(() => 33), arrOn, 2), lbJet = label('Low-level jet', '', '#e0364b', cp(() => state().jet.ft), () => arrOn() && state().jet.on, 1), lbTop = label('3,000 ft', '', '#64748b', cp(() => 2900), arrOn, 3);
const lbSmoke = label('Smoke', '', '#64748b', () => { const p = SMOKE.U, d = p.uD.value, s = 0.9; return V(STACK.x + d.x * s, STACK_Y + STACK.h * FTK + p.uK.value.w + 0.09, STACK.z + d.y * s); }, () => S.view === 'smoke' && S.smoke && !S.ride, 1);
const lbSock = label('Windsock', '', '#e8590c', () => V(SOCKS[0].x, FIELD_Y + 0.024, SOCKS[0].z), () => S.view === 'field' && !S.ride, 1);
label('Thermal belt', '', '#f97316', () => cutP(-2.1, 1750, 0.05), () => S.kind === 'valley' && S.view === 'valley' && !S.ride && !S.wall, 2);
const lbOwn = label('A321neo', '', '#d6246e', () => V(OWN.position.x, OWN.position.y + 0.012 * OWN.scale.x, OWN.position.z), () => !!S.ride && S.view !== 'chase', 1);
label('Without inversion', '', '#0ea5e9', () => { const i = Math.min(RD.X.length - 1, S.ac.i + 14); return V(RD.X[i], YG(RD.P0[i]) + 0.06, 0); }, () => S.ride === 'perf' && S.view === 'side' && S.dT > 0 && S.ac.p0 - S.ac.ft > 90, 3);

/* ---------- Kameras ---------- */
const VIEWS = [['col', 'Section', 'Section'], ['over', 'Overview', 'All'], ['valley', 'Valley', 'Valley'], ['smoke', 'Smoke', 'Smoke'], ['field', 'Runway', 'Runway'], ['side', 'Side', 'Side'], ['chase', 'Behind', 'Behind']];
const RV = v => v === 'side' || v === 'chase';
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
const acP = () => V(S.ac.x, YG(S.ac.ft) + GEARH, S.ac.z);
// Ziel, Blickrichtung zur Kamera, Abstand (bei 3:2) je Ansicht
const CAMS = {
  col: { t: [0.35, FIELD_Y + 0.42, -1.1], d: [0.07, 0.065, 1], r: 3.15 }, wide: { t: [0.8, FIELD_Y + 0.66, -1.3], d: [0.06, 0.06, 1], r: 4.9 }, over: { t: [0.4, FIELD_Y + 0.3, -2.0], d: [0.55, 0.36, 0.78], r: 9.5 }, valley: { t: [VAL.x, VALY + 0.42, VAL.z], d: [0.62, 0.34, -0.74], r: 6.4 },
  smoke: { t: [STACK.x + 0.8, STACK_Y + 0.17, STACK.z + 0.1], d: [-0.12, 0.05, 1], r: 1.75 }, bill: { t: [0.6, FIELD_Y + 0.21, -1.0], d: [0.18, 0.10, 1], r: 2.2 }, field: { t: [0.98, FIELD_Y + 0.018, 0.02], d: [0.42, 0.13, 0.9], r: 0.17 },
};
function camPose0(id) {
  const as = Math.max(0.5, camera.aspect), f = Math.max(phone() ? 1.12 : 1, 1.42 / as) * Math.tan(20 * DEG) / Math.tan(camera.fov * DEG / 2), u = V(0, 1, 0);
  if (RV(id)) {
    const t = acP(), s = S.rwy === '27' ? 270 : 90, h = dirT(s), n = dirT(s + 90);
    if (id === 'chase') { const b = 0.115 * f; return { t: t.clone().addScaledVector(h, b * 0.35).addScaledVector(u, b * 0.02), p: t.clone().addScaledVector(h, -b).addScaledVector(n, b * 0.34).addScaledVector(u, b * 0.30) }; }
    const L = S.ride === 'perf' ? 2.6 : 2.9; return { t: t.clone().addScaledVector(h, L * (phone() ? 0 : 0.08)).addScaledVector(u, 0.05).setY(Math.max(t.y, FIELD_Y + 0.30)), p: V(t.x, Math.max(t.y, FIELD_Y + 0.30) + L * 0.13, 0.0).addScaledVector(V(0, 0, 1), L * f) };
  }
  const c = CAMS[id === 'col' && S.kind !== 'night' ? 'wide' : id] || CAMS.col, t = V(...c.t); return { t, p: t.clone().add(V(...c.d).normalize().multiplyScalar(c.r * f)) };
}
const sees = (p, g) => { for (let q = 0; q < 0.95; q += 0.025) if (p.y + (g.y - p.y) * q < hAt(p.x + (g.x - p.x) * q, p.z + (g.z - p.z) * q) + 0.035 * (1 - q)) return false; return true; };
// Tafeln verdecken oben links und rechts: das Ziel etwas nach oben rücken, damit der Gegenstand darunter liegt
function camPose(id) { const c = camPose0(id), D = c.p.distanceTo(c.t), k = (phone() ? (id === 'valley' ? -0.04 : id === 'chase' ? -0.17 : id === 'field' ? -0.10 : -0.13) : id === 'field' ? 0.05 : id === 'chase' ? 0.06 : 0.045) * D * Math.tan(camera.fov * DEG / 2) * 2; c.p.y += k; c.t.y += k;
  if (phone() && (RV(id) || id === 'smoke')) { const r = c.t.clone().sub(c.p).cross(V(0, 1, 0)).normalize().multiplyScalar(-D * 0.04); c.p.add(r); c.t.add(r); } 
  if (id !== 'field') { const g = RV(id) ? acP() : c.t; while (c.p.y < 9 && !sees(c.p, g)) c.p.y += 0.05; }   // freie Sicht über Hügel und Bäume
  return c; }
let tw = null, lastAnchor = null;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
const btnOf = v => v === 'bill' ? 'col' : v;
function go(id, instant) {
  if (RV(id) && !S.ride) id = 'col'; if (S.ride && !RV(id)) id = 'side'; if (S.kind === 'valley' && !S.ride && id !== 'valley' && id !== 'over') id = 'valley'; if (S.kind !== 'valley' && id === 'valley') id = 'col';
  S.view = id; gridK = ''; if (LES || S.ride) gridStep(); const c = camPose(id); lastAnchor = RV(id) ? acP() : null; showBtn(btnOf(id));
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); controls.update(); tw = null; dirty = true; return; }
  const far = camera.position.distanceTo(c.p); tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), d: far > 6 ? 1800 : 1200, p1: c.p, t1: c.t }; changed();
}
function followCam() {
  if (!RV(S.view)) return; const an = acP(); if (S.view === 'side') an.y = Math.max(an.y, FIELD_Y + 0.30);
  if (tw) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; lastAnchor = an; return; }
  if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; if (d.length() > 1.0) { go(S.view, true); return; } camera.position.add(d); controls.target.add(d); if (S.view === 'side' && !sees(camera.position, acP())) camera.position.y += 0.012;
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab');
const row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
function hudHtml() {
  const a = S.ac, s = state();
  if (S.ride === 'perf') return row('Height', f10(a.ft) + ' ft') + row('Air temperature', degC(perfT(S.dT, a.ft))) + row('Thrust', (perfThr(perfT(S.dT, a.ft)) * 100).toFixed(0) + ' %') + row('Climb gradient', lesVal('grad'), perfGrad(perfT(S.dT, a.ft)) < 2.4 ? 'bad' : 'ok') + row('Below the other path', f10(a.p0 - a.ft) + ' ft', 0, 1);
  if (S.ride) { const d = a.v - RD.vt; return row('Height', a.grd ? 'on the runway' : f10(a.ft) + ' ft') + row('IAS', kt(a.v), !a.grd && a.ph !== 'flare' && (d < -4 || d > 12) ? 'bad' : 'ok') + row(a.hw < -0.5 ? 'Tailwind' : 'Headwind', kt(Math.abs(a.hw))) + row(a.vs < -20 ? 'Descent' : 'Climb', a.grd ? '0 fpm' : f50(Math.abs(a.vs)) + ' fpm') + row('Ground speed', kt(a.v - a.hw), 0, 1) + (S.ride === 'app' ? row('Glide path', a.grd || a.ph === 'flare' ? '–' : Math.abs(a.dev) < 10 ? 'on path' : f10(Math.abs(a.dev)) + ' ft ' + (a.dev > 0 ? 'above' : 'below'), 0, 1) : ''); }
  if (S.kind !== 'night') { const i = s.inv; return row('Surface', degC(air(6.6, 0.4).t)) + row('Base', i.base < 60 ? 'ground' : f100(i.base) + ' ft') + row('Top', f100(i.top) + ' ft') + row('Warmer by', dg(i.dT)) + row('Surface wind', windTxt(s.sfc), 0, 1); }
  return row('At 2 m', degC(air(6.6).t)) + row('Inversion', s.inv.on ? dg(s.inv.dT) : 'none') + row('Its top', s.inv.on ? f50(s.inv.top) + ' ft' : '–', 0, 1) + row('Surface wind', windTxt(s.sfc)) + row('Jet', s.jet.on ? kt(s.jet.ws) + ' · ' + f50(s.jet.ft) + ' ft' : 'none') + row('Max shear', lesVal('shear').replace(' per ', '/'), s.sh.k >= 8.5 ? 'bad' : 'ok', 1);
}
let callMsg = null, callT = 0; const callEl = $('#call');
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = simT + (ms || 4); }
function updCall() { const k = callMsg && simT < callT && !S.quiz ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; }
let evP = '', evH = 0;
function events() {   // Meldungen über die Nacht und im Flug
  if (!S.ride) { evP = ''; const h = S.h, on = (t, ...m) => { if (S.run && evH < t && h >= t && h - evH < 1) say(...m); }; on(SUNSET, 'amber', 'Sunset ' + clock(SUNSET), 'The ground starts to cool', 5); on(24, 'blue', 'Midnight', 'Calm below, fast above', 5); on(SUNRISE, 'amber', 'Sunrise ' + clock(SUNRISE), 'The ground starts to warm', 5); on(33.4, 'green', 'Morning', 'The inversion is mixed away', 5); evH = h; return; }
  const a = S.ac, p = S.ride + a.ph + S.rwy; if (p === evP) return; evP = p; const up = S.rwy === '27', m = { depclimb: ['blue', 'Airborne', 'Calm layer'], depshear: up ? ['amber', 'Shear layer', 'Headwind grows, IAS rises'] : ['red', 'Shear layer', 'Tailwind grows, climb suffers'], depabove: up ? ['blue', 'Above the jet', 'Headwind drops again'] : ['blue', 'Above the jet', 'Tailwind drops again'], appshear: up ? ['red', 'Shear layer', 'Headwind disappears, IAS drops'] : ['amber', 'Shear layer', 'Tailwind disappears, IAS rises'], appland: ['green', 'Touchdown', 'Runway ' + S.rwy] }[S.ride + a.ph]; if (m) say(m[0], m[1], m[2], 4.5);
}
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menüs ---------- */
const hush = () => { callMsg = null; evH = S.h; evP = ''; };
function offRide(v) { if (S.ride) { S.ride = ''; flight(); go(v || 'col'); } }
function night() { offRide(); if (S.kind !== 'night') { S.kind = 'night'; go('col'); } S.vis = 0; }
$$('#jump button').forEach(b => b.addEventListener('click', () => { night(); S.h = +b.dataset.h; S.run = false; syncUi(); }));
$('#hSl').addEventListener('input', e => { night(); S.h = +e.target.value; S.run = false; syncUi(); });
for (const [id, k] of [['#wsSl', 'ws'], ['#wdSl', 'wd'], ['#rwsSl', 'ws']]) $(id).addEventListener('input', e => { S[k] = +e.target.value; if (S.ride) startRide(S.t); syncUi(); });
for (const [id, k, f] of [['#skySeg', 'cloud', Number], ['#wallSeg', 'wall', String], ['#chartSeg', 'chart', String]]) $$(id + ' button').forEach(b => b.addEventListener('click', () => { if (k !== 'wall') night(); S[k] = f(b.dataset.k); if (k === 'wall' && S.wall && !['col', 'over', 'valley'].includes(S.view) && !S.ride) go('col'); syncUi(); }));
const SW = [['#flowBtn', 'flow'], ['#arrBtn', 'arrows'], ['#smokeBtn', 'smoke'], ['#hazeBtn', 'haze'], ['#billBtn', 'bill']];
for (const [id, k] of SW) $(id).addEventListener('change', e => { S[k] = e.target.checked; if (k === 'haze') S.vis = 0; if (k === 'bill' && S.bill) { night(); S.wall = ''; go('bill'); } if (k === 'arrows' && S.arrows) { offRide(); if (S.kind === 'valley') setKind('night'); S.arrows = true; go('col'); } if (k === 'smoke' && S.smoke) { offRide(); go('smoke'); } syncUi(); });
const KTXT = { night: ['Radiation', 'Clear night, cold ground'], valley: ['Valley', 'Cold air drains down'], turb: ['Turbulence', 'Wind mixes the lowest layer'], subs: ['Subsidence', 'Sinking air in a high'], front: ['Frontal', 'Warm air over cold air'] };
$('#kindPick').innerHTML = Object.keys(KTXT).map(k => `<button type="button" data-m="${k}">${KTXT[k][0]}<small>${KTXT[k][1]}</small></button>`).join('');
$$('#kindPick [data-m]').forEach(b => b.addEventListener('click', () => { if (S.ride) { S.ride = ''; flight(); } S.vis = 0; S.bill = false; if (!S.wall) S.wall = 't'; setKind(b.dataset.m); syncUi(); }));
const KINFO = {
  night: [['Cause', 'Ground loses heat by radiation'], ['Where', 'From the ground, some hundred feet'], ['When', 'Clear nights, light wind'], ['Weather', 'Haze, radiation fog, low-level jet']],
  valley: [['Cause', 'Cold air flows down the slopes'], ['Where', 'Valley floor up to the thermal belt'], ['When', 'Clear nights, in winter for days'], ['Weather', 'Fog and low stratus, sun above']],
  turb: [['Cause', 'Mechanical mixing by wind'], ['Where', 'Top of the friction layer'], ['When', 'Fresh wind, day or night'], ['Weather', 'Stratocumulus, bumps below']],
  subs: [['Cause', 'Sinking air warms'], ['Where', 'About 2,000 to 6,000 ft'], ['When', 'In a high, lasts for days'], ['Weather', 'Stratus, haze and icing below']],
  front: [['Cause', 'Warm air slides over cold air'], ['Where', 'Sloping, along the front'], ['When', 'Ahead of a warm front'], ['Weather', 'Nimbostratus, freezing rain']],
};
const RIDES = { dep: 'Take-off', app: 'Approach', perf: 'Engine-out climb' }, RIDE_S = { dep: 'Climb through the shear into the jet', app: '3° glide path out of the jet', perf: 'Hot day, warm layer above the runway' };
$('#ridePick').innerHTML = Object.keys(RIDES).map(k => `<button type="button" data-m="${k}">${RIDES[k]}<small>${RIDE_S[k]}</small></button>`).join('');
$$('#ridePick [data-m]').forEach(b => b.addEventListener('click', () => { const w = S.ws, r = S.rwy, h = S.h, p = b.dataset.m; Object.assign(S, DEF, { ride: p, ws: w, rwy: p === 'perf' ? '27' : r, h: p === 'perf' ? 32 : S.kind === 'night' ? h : 28, wall: p === 'perf' ? 't' : 'w', smoke: p !== 'perf', flow: p !== 'perf' }); S.from = 0; startRide(0); FLOW.reset(); go('side', true); syncUi(); }));
$$('#rwySeg button').forEach(b => b.addEventListener('click', () => { S.rwy = b.dataset.k; startRide(0); go(S.view, true); syncUi(); }));
$$('#dtSeg button').forEach(b => b.addEventListener('click', () => { S.dT = +b.dataset.k; startRide(S.t); syncUi(); }));
$('#rhSl').addEventListener('input', e => { S.h = +e.target.value; if (S.ride) startRide(S.t); syncUi(); });
$('#rideEnd').addEventListener('click', () => { S.ride = ''; S.wall = 't'; S.smoke = true; flight(); go('col'); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
const running = () => S.ride ? S.play : S.run;
function togglePlay() { if (S.ride) S.play = !S.play; else { if (!S.run && S.h >= 35.95) S.h = 12; S.run = !S.run; S.stop = 36; S.rate = 0.6; } syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#tSl').addEventListener('input', e => { const v = +e.target.value; if (S.ride) { S.t = v / 1000 * rdEnd(); Object.assign(S.ac, acAt(S.t)); poseNow(); } else { S.h = 12 + v / 1000 * 24; S.run = false; } changed(); syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
  if (e.key === ' ' && e.target.tagName !== 'BUTTON' && S.kind === 'night') { togglePlay(); e.preventDefault(); }
});
function syncUi() {
  flight(); const pr = (id, v) => $$(id + ' button').forEach(b => b.setAttribute('aria-pressed', String(v) === b.dataset.k));
  $$('#ridePick [data-m]').forEach(b => b.setAttribute('aria-pressed', S.ride === b.dataset.m)); $$('#kindPick [data-m]').forEach(b => b.setAttribute('aria-pressed', !S.ride && S.kind === b.dataset.m)); pr('#rwySeg', S.rwy); pr('#dtSeg', S.dT); pr('#skySeg', S.cloud); pr('#wallSeg', S.wall); pr('#chartSeg', S.chart);
  $$('[data-only]').forEach(e => { e.hidden = !e.dataset.only.split(' ').includes(S.ride); }); $('#rideOpt').hidden = !S.ride; for (const [id, k] of SW) $(id).checked = !!S[k];
  $$('#camSeg [data-v]').forEach(b => { const v = b.dataset.v; b.hidden = S.ride ? !RV(v) : RV(v) || (S.kind === 'valley' ? !['valley', 'over'].includes(v) : v === 'valley' || (v === 'smoke' && !(S.smoke && S.kind !== 'front'))); b.setAttribute('aria-pressed', v === btnOf(S.view)); });
  $('#timebar').hidden = !S.ride && S.kind !== 'night'; $('#wsSl').value = $('#rwsSl').value = S.ws; setOut('#wsOut', kt(S.ws)); setOut('#rwsOut', kt(S.ws)); $('#wdSl').value = S.wd; setOut('#wdOut', r3(S.wd) + '°');
  setOut('#hudT', S.ride ? RIDES[S.ride] : S.kind === 'night' ? 'Now' : KINDS[S.kind].n); setOut('#kindTbl', KINFO[S.kind].map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join(''));
  gridStep(); let L = ''; const ramp = (t, a, b, g) => `<b>${t}</b><i class="ramp" style="background:linear-gradient(90deg,${g})"></i><span class="re"><span>${a}</span><span>${b}</span></span>`;
  if (S.wall === 't') L += ramp('Temperature', degC(gMin), degC(gMax), '#2140cc,#299efa,#8ce0db,#ffd652,#f56629'); if ((S.wall === 'w' || S.flow || COLM.G.visible || S.arrows) && S.ride !== 'perf') L += ramp('Wind', '0', '40 kt', [0, 10, 18, 28, 40].map(cssW).join()); if (S.ride && S.ride !== 'perf') L += '<b>Path: IAS</b><span><i style="--c:#4ade80"></i>on target</span><span><i style="--c:#ffb21e"></i>fast</span><span><i style="--c:#ff4d5e"></i>slow</span>';
  $('#legend').hidden = !L; setOut('#legend', L); if (LES) LES.refresh(); liveUi(); changed();
}
function liveUi() {   // was sich mit der Uhr ändert
  const r = running(), pb = $('#playBtn'); if (pb._r !== r) { pb._r = r; pb.innerHTML = r ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', r ? 'Pause' : 'Play'); }
  setOut('#tOut', S.ride ? Math.floor(S.t / 60) + ':' + String(Math.floor(S.t % 60)).padStart(2, '0') : clock(S.h)); const v = S.ride ? S.t / rdEnd() * 1000 : (S.h - 12) / 24 * 1000; if (document.activeElement !== $('#tSl') || r) $('#tSl').value = v;
  $('#hSl').value = S.h; setOut('#hOut', clock(S.h)); $('#rhSl').value = S.h; setOut('#rhOut', clock(S.h)); $$('#jump button').forEach(b => b.setAttribute('aria-pressed', S.kind === 'night' && !S.ride && !S.run && Math.abs(S.h - +b.dataset.h) < 0.02));
  const s = state(), l = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`;
  if (S.kind === 'night') setOut('#dayTbl', l('Inversion', lesVal('invs')) + l('Low-level jet', lesVal('jets')) + l('Surface wind', lesVal('sfc')) + l('Strongest shear', lesVal('shear') + ', ' + lesVal('shn')) + l('Smoke', lesVal('plume')));
  if (RD) setOut('#rideTbl', S.ride === 'perf' ? l('Lowest gradient', perfGrad(perfT(S.dT, 800)).toFixed(2) + ' %') + l('Required, twin', '2.4 %') + l('Thrust in the warm air', (perfThr(PERF.t0 + S.dT) * 100).toFixed(0) + ' %') : l('Target IAS', kt(RD.vt)) + l('Lowest IAS', kt(RD.vmin)) + l('Highest IAS', kt(RD.vmax)) + l('Jet', s.jet.on ? lesVal('jets') : 'none at this time'));
}
function buildInfo() {
  $('#specs').innerHTML = [['Surface inversion', 'strongest around sunrise'], ['Nocturnal jet, core', 'some hundred to 3,000 ft'], ['Typical speed', '20–50 kt'], ['Inertial circle at 45°', 'about 17 h'], ['Strong shear', '9–12 kt per 100 ft'], ['Shear turbulence', 'Richardson number below 0.25'], ['Engine above flat rating', '−8 to −12 % per 10 °C']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = phone() ? 54 : 40; camera.updateProjectionMatrix();   // am Handy weiter offen, damit die Kamera nicht in die Hügel rückt
  PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); sizeVol(w, h); TAF.size(); if (Math.abs(a0 - camera.aspect) > 0.05 && !tw && LES) go(S.view, true); dirty = true;
}
window.addEventListener('resize', resize);
function changed() { dirty = true; }

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
const RATE = { dep: 1.4, app: 2.2, perf: 9 };
function stepSim(dt) {   // Uhr oder Flug weiter, dann die Luft
  dayLight(S.h);
  if (S.ride) { if (S.play) { if (S.t >= rdEnd() - 0.05) { S.hold = (S.hold || 0) + dt; if (S.hold > 3) { startRide(0); lastAnchor = null; go(S.view, true); } } else S.t = Math.min(rdEnd(), S.t + dt * RATE[S.ride]); } Object.assign(S.ac, acAt(S.t)); }
  else if (S.run) { if (S.kind !== 'night') S.run = false; else { S.h += dt * S.rate; if (S.h >= (S.stop || 36)) { S.h = S.stop || 36; S.run = false; syncUi(); } } }
  events(); windStep(dt); volStep(dt); sockStep(simT, dt); spinFans(dt); poseOwn(dt);
}
function render(now) {
  dayLight(S.h); const a = S.ac; OWN.visible = PATHL.visible = !!S.ride; PATHL.visible = !!S.ride && S.view === 'side'; PATHR.visible = PATHL.visible && S.ride === 'perf' && S.dT > 0;
  if (S.ride) { OWN.position.copy(acP()); OWN.rotation.set(a.grd ? 0 : 0.012 * wobble(simT, 2, 0.3) * clamp(Math.abs(a.n - 1) * 20, 0.3, 2), headRot(S.rwy === '27' ? 270 : 90), a.pit * DEG); }
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; followCam(); controls.target.lerpVectors(tw.t0, tw.t1, e);
    // Abstand geometrisch überblenden: von der Übersicht (km) zum Flugplatz (m) ohne Sprung
    const d0 = tw.p0.clone().sub(tw.t0), d1 = tw.p1.clone().sub(tw.t1), l0 = d0.length(), l1 = d1.length(); camera.position.copy(d0.normalize().lerp(d1.normalize(), e).normalize().multiplyScalar(Math.exp(lerp(Math.log(l0), Math.log(l1), e)))).add(controls.target); camera.lookAt(controls.target); if (u >= 1) tw = null;
  } else { followCam(); controls.update(); }
  const low = hAt(camera.position.x, camera.position.z), g = low + (['field', 'chase'].includes(S.view) ? 0.004 : 0.03); if (camera.position.y < g) { camera.position.y = g; camera.lookAt(controls.target); }
  skyU.uHigh.value = 0.3 + 0.35 * clamp((camera.position.y - 1) / 14, 0, 1);
  const D = camera.position.distanceTo(controls.target), nr = clamp(Math.min(camera.position.y - low + 0.01, D) * 0.08, 0.002, 0.4); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); }
  if (S.ride) { const px = S.view === 'chase' ? 10 : phone() ? 62 : 92; OWN.scale.setScalar(clamp(camera.position.distanceTo(OWN.position) * PX.k * px / OWNL, 1, S.view === 'chase' ? 1 : 12)); OWN.position.y += GEARH * (OWN.scale.y - 1); SHADOW.update(S.rwy === '27' ? 270 : 90); } else SHADOW.update(0);
  if (LIGHT.night < 0.98) TREES.step(camera.position);
  const s = state(); setLabel(lbWarm, 'Warm air', S.kind === 'front' ? '' : lesVal('tt')); setLabel(lbCold, 'Cold air', S.kind === 'night' || S.kind === 'valley' ? degC(air(6.6, 0.4).t) + ' at the ground' : degC(s.inv.t0)); setLabel(lbInv, 'Inversion top', f100(s.inv.top) + ' ft');
  setLabel(lbSfc, 'Surface', lesVal('sfc')); setLabel(lbJet, 'Low-level jet', lesVal('jets')); setLabel(lbTop, '3,000 ft', windTxt(air(2900))); setLabel(lbSmoke, 'Smoke: ' + s.pl.type.toLowerCase(), ''); setLabel(lbSock, 'Windsock', lesVal('sfc')); if (S.ride) setLabel(lbOwn, 'A321neo', a.grd ? kt(a.v) : f10(a.ft) + ' ft');
  HZ[3] = camera.position.y; drawVol(); renderer.render(scene, camera); updLabels(); updCall(); TAF.draw();
}
function ui() { const h = hudHtml(); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; } liveUi(); if (LES && LES.current >= 0) lesAfter(); }
function frame(dt) { stepSim(dt || 0); render(performance.now()); ui(); }
function tick(now) {
  if (!window.INVLLJ_STOP) requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now; stepSim(dt); render(now); if (now - lastUi > 150) { lastUi = now; ui(); }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
controls.maxDistance = 40; controls.minDistance = 0.03; controls.maxPolarAngle = Math.PI * 0.52; camera.far = 420; camera.updateProjectionMatrix(); scene.fog.density = 0.0085;
layerSplit(); buildInfo(); dayLight(S.h); flight(); gridStep();
buildLessons();
Rahmen.init({ onTab: n => { if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (S.quiz || QZ.saved) { quizOff(); startRide(S.t); go(S.view); syncUi(); } changed(); }, onLayout: resize });
if (LES.current < 0) { Object.assign(S, DEF, { ws: 25 }); go('col', true); }
syncUi(); resize(); go(S.view, true); $('#load').classList.add('done');
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; tick(t); });
