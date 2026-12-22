// Start: Uhr und Flug abspielen, Beschriftungen, Kameras, Werte oben rechts, Menüs «Day» und «Fly», Grösse, Bildschleife.

/* ---------- Beschriftungen im Bild ---------- */
const ground = (x, z, h) => () => V(x, Math.max(Y0, hAt(x, z)) + (h || 0.05), z);
const inV = (...v) => () => v.includes(S.view) && !S.ride;
const sfcC = x => coastX(CUT_Z) - x;
label('Airfield', '', '#1d6fe0', ground(0, -0.2), () => ['over', 'plain', 'front'].includes(S.view) && !S.ride, 2);
label('Land', '', '#e8590c', ground(-3, -9), () => S.heat, 1); const lbLand = LB[LB.length - 1];
label('Sea', '', '#1d6fe0', ground(12.5, -6), () => S.heat, 1); const lbSea = LB[LB.length - 1];
const lbFront = label('Sea breeze front', '', '#1d8bff', () => { const C = cellNow(), z = S.view === 'front' ? -7 : -9; return V(coastX(z) - C.D, Math.max(Y0, hAt(coastX(z) - C.D, z)) + 0.1, z); }, () => frontOn() && ['over', 'front'].includes(S.view) && !S.ride, 1);
label('Sea breeze', '', '#1d8bff', () => V(coastX(CUT_Z) - Math.min(3, cellNow().D * 0.4), Y(500), S.view === 'coast' ? CUT_Z : -3), () => cellNow().on === 'sea' && cellNow().U > 1.5 && !S.iso && ['coast', 'over'].includes(S.view), 2);
label('Return flow', '', '#64748b', () => V(sfcC(0) - 2, Y(cellNow().Z * 0.72), CUT_Z), () => cellNow().on === 'sea' && cellNow().U > 2 && S.view === 'coast' && !S.iso, 3);
label('Land breeze', '', '#5b6cf0', () => V(coastX(CUT_Z) - 2.5, Y(420), CUT_Z), () => cellNow().on === 'land' && S.view === 'coast' && !S.iso, 1);
const isoL = (x, i, f) => () => V(x, isoY(x, ISO_FT[i][0]) + (f || 0), CUT_Z);
const hiT = () => isoAmp() > 0.1, loT = () => isoAmp() < -0.1;
label('High', '', '#e0364b', isoL(5.0, 3, 0.08), () => S.iso && hiT(), 1); label('Low', '', '#1d6fe0', isoL(5.0, 0, 0.0), () => S.iso && hiT(), 1);
label('Low', '', '#1d6fe0', isoL(10.4, 3, 0.08), () => S.iso && hiT(), 1); label('High', '', '#e0364b', isoL(10.4, 0, 0.0), () => S.iso && hiT(), 1);
label('Low', '', '#1d6fe0', isoL(5.0, 3, 0.08), () => S.iso && loT(), 1); label('High', '', '#e0364b', isoL(5.0, 0, 0.0), () => S.iso && loT(), 1);
label('High', '', '#e0364b', isoL(10.4, 3, 0.08), () => S.iso && loT(), 1); label('Low', '', '#1d6fe0', isoL(10.4, 0, 0.0), () => S.iso && loT(), 1);
const valP = x => VG.P.reduce((a, b) => Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a);
const pLow = valP(-11.6), pUp = valP(-19.5);
const lbVal = label('Valley wind', '', '#e8890c', ground(pLow.x, pLow.z, 0.12), () => ['valley', 'narrow'].includes(S.view) && Math.abs(valleyU(S.h)) > 1.5 && !S.ride, 2);
label('Valley', '', '#64748b', ground(pLow.x, pLow.z, 0.12), () => S.view === 'over' && !S.ride, 4);
const lbSl = label('Anabatic', '', '#e8890c', ground(-18.6, 9.6, 0.1), () => S.view === 'valley' && !S.ride && (slopeUp(S.h) > 1.5 || slopeDn(S.h) > 1), 2);
label('Cold pool', '', '#3b82f6', ground(pUp.x, pUp.z, 0.14), () => S.view === 'valley' && coldPool(S.h) > 0.75, 3);
label('The narrows', '', '#64748b', ground(NARROW.x, NARROW.z, 0.22), () => ['narrow', 'valley'].includes(S.view), 3);
label('Town', '', '#e8890c', ground(4.1, -3.3), () => S.view === 'plain' && !S.ride, 3); label('Dry field', '', '#e8890c', ground(-4.6, -9.6), () => S.view === 'plain' && !S.ride, 3); label('Lake', '', '#1d8bff', ground(LAKE.x, LAKE.z), () => S.view === 'plain' && !S.ride, 3);
const lbBase = label('Cloud base', '', '#64748b', () => V(-4.6, Y(cloudBase(S.h)) - 0.04, -9.6), () => S.view === 'plain' && !S.ride && hasCu(S.h) > 0.3, 2);
const lbSfc = label('Surface', '', '#ff9f1c', () => PROF.G.position.clone().add(V(0, 0.03, 0)), () => S.prof && S.view === 'prof', 2);
const lb2k = label('2,000 ft', '', '#ff9f1c', () => PROF.G.position.clone().add(V(0, 2000 * FU + 0.03, 0)), () => S.prof && S.view === 'prof', 2);
const lbJet = label('Low-level jet', '', '#3f8cff', () => PROF.G.position.clone().add(V(0, 1150 * FU + 0.03, 0)), () => S.prof && S.view === 'prof' && mixing(S.h) < 0.4, 1);
const lbSock = label('Windsock', '', '#e8590c', () => V(SOCKS[0].x, FIELD_Y + 0.016, SOCKS[0].z), () => S.view === 'field' && !S.ride, 2);
label('Hangars', '60 ft', '#64748b', () => V(-0.82, FIELD_Y + 0.022, HANGAR.z), () => S.view === 'field' && !S.ride, 3);
label('Wake', '', '#e0364b', () => { const g = genWind(30, S.h, S.wd, S.ws), v = vec(g.wd, 1); return V(-0.82 + v.x * 0.17, FIELD_Y + 0.03, HANGAR.z + v.z * 0.17); }, () => S.view === 'field' && !S.ride && fieldWind(S.h, S.wd, S.ws).ws > 6, 2);
const lbOwn = label('Cessna 172', '', '#d6246e', () => V(OWN.position.x, OWN.position.y + 0.0035 * OWN.scale.x, OWN.position.z), () => !!S.ride && S.view !== 'chase', 1);

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['coast', 'Coast section', 'Coast'], ['valley', 'Valley', 'Valley'], ['plain', 'Plain', 'Plain'], ['field', 'Airfield', 'Field'], ['side', 'Side', 'Side'], ['chase', 'Behind', 'Behind']];
const RV = v => v === 'side' || v === 'chase';
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { if (S.ride && !RV(b.dataset.v)) { S.ride = ''; flight(); } go(b.dataset.v); if (b.dataset.v === 'coast') S.wall = true; syncUi(); }));
const phone = () => matchMedia('(max-width:820px)').matches;
const acP = () => V(S.ac.x, S.ac.yd, S.ac.z);
// Ziel, Blickrichtung zur Kamera, Abstand (bei 3:2) je Ansicht
const CAMS = {
  over: { t: [-2.6, 0.5, -1.8], d: [0.62, 0.72, -0.82], r: 33 }, coast: { t: [5.4, 1.2, CUT_Z], d: [0.04, 0.07, -1], r: 12 }, front: null,
  valley: { t: [-14.6, 0.75, 9.8], d: [0.78, 0.62, -0.62], r: 15 }, narrow: { t: [NARROW.x + 0.1, 0.62, NARROW.z], d: [0.55, 0.62, -0.82], r: 7.6 }, plain: { t: [-1.0, 1.25, -8.6], d: [0.42, 0.3, -0.9], r: 21 },
  field: { t: [-0.72, FIELD_Y + 0.012, -0.12], d: [-0.42, 0.4, 0.9], r: 0.72 }, prof: { t: [0.4, 1.12, -0.62], d: [0.55, 0.14, -0.9], r: 4.0 },
};
function camPose0(id) {
  const as = Math.max(0.5, camera.aspect), f = Math.max(phone() ? 1.15 : 1, 1.42 / as), u = V(0, 1, 0);
  if (RV(id)) {
    const t = acP(), h = dirT(S.ac.hdg), n = dirT(S.ac.hdg + 90), low = S.ride === 'app' || S.ride === 'jet';
    if (id === 'chase') { const b = (low ? 0.055 : 0.075) * f; return { t: t.clone().addScaledVector(h, b * (phone() ? 0.1 : 0.4)).addScaledVector(n, phone() ? -b * 0.06 : 0).addScaledVector(u, phone() ? -b * 0.1 : b * 0.03), p: t.clone().addScaledVector(h, -b).addScaledVector(n, b * 0.28).addScaledVector(u, b * 0.32) }; }
    const L = S.ride === 'app' ? 0.42 : S.ride === 'jet' ? 1.3 : 3.0, s = S.ride === 'front' ? 1 : S.ride === 'cross' ? -1 : S.ride === 'app' ? 1 : -1; return { t: t.clone().addScaledVector(h, L * 0.1).addScaledVector(u, S.ride === 'app' ? -0.01 : 0.05), p: t.clone().addScaledVector(n, L * f * s).addScaledVector(u, L * (S.ride === 'app' ? 0.24 : 0.13)) };
  }
  if (id === 'front') { const C = cellNow(), x = coastX(-7) - Math.max(0, C.D), t = V(x + 0.5, 1.5, -6.4); return { t, p: t.clone().add(V(4.2, 3.6, -14.6).multiplyScalar(f)) }; }
  const c = CAMS[id] || CAMS.over, t = V(...c.t); return { t, p: t.clone().add(V(...c.d).normalize().multiplyScalar(c.r * f)) };
}
// Tafeln verdecken oben links und rechts: das Ziel etwas nach oben rücken, damit der Gegenstand darunter liegt
function camPose(id) {
  const c = camPose0(id), D = c.p.distanceTo(c.t), k = (RV(id) ? 0.1 : id === 'coast' || id === 'field' ? 0.02 : 0.035) * D * Math.tan(20 * DEG) * 2, up = V(0, k, 0); c.p.add(up); c.t.add(up); return c;
}
let tw = null, lastAnchor = null;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
const btnOf = v => v === 'narrow' ? 'valley' : v === 'front' ? 'over' : v === 'prof' ? 'field' : v;
function go(id, instant) {
  if (RV(id) && !S.ride) id = 'over'; if (S.ride && !RV(id)) id = 'side';
  const near = v => ['field', 'chase'].includes(v), jump = near(id) !== near(S.view) && camera.position.distanceTo(controls.target) > 5; S.view = id; const c = camPose(id); lastAnchor = RV(id) ? acP() : null; showBtn(btnOf(id));
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), d: jump ? 1700 : 1200, p1: c.p, t1: c.t }; changed();
}
function followCam() {
  if (!RV(S.view)) { if (S.view === 'front' && tw) { const c = camPose('front'); tw.p1 = c.p; tw.t1 = c.t; } return; }
  const an = acP(); if (tw) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; lastAnchor = an; return; }
  if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; if (d.length() > 1.5) { go(S.view, true); return; } camera.position.add(d); controls.target.add(d);
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab');
const row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
function hudHtml() {
  if (S.ride) { const a = S.ac, dn = sevAt(RD, a.i), s = sevOf(dn); return row('Height', a.grd ? 'on the runway' : f10(a.ft - FIELD_FT) + ' ft') + row('Airspeed', kt(a.ias), S.ride === 'jet' && !a.grd && a.ias < 68 ? 'bad' : 'ok') + row('Load factor', a.n.toFixed(2) + ' g') + row('Turbulence', a.grd ? '–' : s[1], !a.grd && dn >= 0.5 ? 'bad' : 'ok') + (S.ride === 'cross' || S.ride === 'demo' ? '' : row('Wind along track', lesVal('hw'), 0, 1)) + row('Local time', clock(S.h), 0, 1); }
  const w = fieldWind(S.h, S.wd, S.ws), v = valleyU(S.h); return row('Land', lesVal('tl')) + row('Sea', lesVal('ts')) + row('Airfield wind', windTxt(w.wd, w.ws)) + row('Runway in use', runwayFor(w)) + row('Valley', Math.abs(v) < 1 ? 'calm' : kt(Math.abs(v)) + (v > 0 ? ' up' : ' down'), 0, 1) + row('Thermals up to', thermW(S.h) < 30 ? 'none' : f100(thermTop(S.h)) + ' ft', 0, 1) + row('General wind', lesVal('gw'), 0, 1);
}
let callMsg = null, callT = 0; const callEl = $('#call');
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = simT + (ms || 4); }
function updCall() { const k = callMsg && simT < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; }
let evR = '', evP = '';
function events() {   // Meldungen beim Wechsel der Piste und im Flug
  if (!S.ride) { const w = fieldWind(S.h, S.wd, S.ws), r = runwayFor(w) + (w.sea ? 's' : ''); if (S.run && S.play && evR && r !== evR) { if (w.sea) say('blue', 'Sea breeze at the airfield ' + clock(S.h), 'Runway ' + runwayFor(w), 5); else if (evR.endsWith('s')) say('amber', 'Sea breeze over ' + clock(S.h), 'Runway ' + runwayFor(w), 5); } evR = r; evP = ''; return; }
  evR = ''; const p = S.ride + S.ac.ph; if (p === evP) return; evP = p; const m = { frontline: ['amber', 'Sea breeze front', 'Wind shift and lift'], frontwarm: ['amber', 'Warm land air', 'Thermals'], frontcool: ['blue', 'Sea air', 'Smooth'], appwake: ['red', 'Hangar wake', 'Crosswind drops and returns'], appland: ['green', 'Touchdown', 'Runway 09'], jetshear: S.wd > 180 ? ['red', 'Inversion', 'Tailwind grows, speed drops'] : ['green', 'Inversion', 'Headwind grows, speed rises'], jetabove: ['blue', 'Above the inversion', 'Wind steady'] }[p]; if (m) say(m[0], m[1], m[2], 4);
}
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menüs «Day» und «Fly» ---------- */
$$('#jump button').forEach(b => b.addEventListener('click', () => { offRide(); S.h = +b.dataset.h; S.run = false; FLOW.reset(); syncUi(); }));
function offRide() { if (S.ride) { S.ride = ''; flight(); go('over'); } }
$('#hSl').addEventListener('input', e => { offRide(); S.h = +e.target.value; S.run = false; syncUi(); });
for (const [id, k] of [['#wdSl', 'wd'], ['#wsSl', 'ws']]) $(id).addEventListener('input', e => { S[k] = +e.target.value; if (S.ride) startRide(S.t); syncUi(); });
const SW = [['#flowBtn', 'flow'], ['#wallBtn', 'wall'], ['#isoBtn', 'iso'], ['#heatBtn', 'heat'], ['#thBtn', 'therm'], ['#profBtn', 'prof'], ['#cloudBtn', 'cloud']];
for (const [id, k] of SW) $(id).addEventListener('change', e => { S[k] = e.target.checked; if (e.target.checked && (k === 'wall' || k === 'iso')) { offRide(); go('coast'); } if (k === 'prof' && S.prof) { offRide(); go('prof'); } if (k === 'therm' && S.therm) { offRide(); go('plain'); } syncUi(); });
const RIDE_SET = { cross: { h: 14, wd: 270, ws: 18 }, front: { h: 14, wd: 270, ws: 4, alt: 1500 }, app: { h: 15, wd: 10, ws: 24 }, jet: { h: 5.3, wd: 270, ws: 28 }, demo: { h: 14, wd: 270, ws: 18, sev: 2 } };
const RIDE_S = { cross: 'Thermals, 2,000 or 6,500 ft', front: 'From the sea air inland', app: 'Runway 09, wind from the north', jet: 'Inversion and low-level jet', demo: 'Light, moderate, severe' };
$('#ridePick').innerHTML = Object.keys(RIDES).map(k => `<button type="button" data-m="${k}">${RIDES[k]}<small>${RIDE_S[k]}</small></button>`).join('');
$$('#ridePick [data-m]').forEach(b => b.addEventListener('click', () => { Object.assign(S, DEF, RIDE_SET[b.dataset.m], { ride: b.dataset.m }); S.from = 0; startRide(0); FLOW.reset(); go(b.dataset.m === 'app' || b.dataset.m === 'demo' ? 'chase' : 'side'); syncUi(); }));
$$('#altSeg button').forEach(b => b.addEventListener('click', () => { S.alt = +b.dataset.k; startRide(0); go(S.view); syncUi(); }));
$$('#iasSeg button').forEach(b => b.addEventListener('click', () => { S.ias = +b.dataset.k; startRide(0); go(S.view); syncUi(); }));
$$('#sevSeg button').forEach(b => b.addEventListener('click', () => { S.sev = +b.dataset.k; startRide(S.t); syncUi(); }));
$('#rhSl').addEventListener('input', e => { S.h = +e.target.value; if (S.ride) startRide(S.t); syncUi(); });
$('#rideEnd').addEventListener('click', () => { S.ride = ''; flight(); go('over'); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
const running = () => S.ride ? S.play : S.run;
function togglePlay() { if (S.ride) S.play = !S.play; else S.run = !S.run; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#tSl').addEventListener('input', e => { const v = +e.target.value; if (S.ride) { S.t = v / 1000 * rdEnd(); Object.assign(S.ac, acAt(S.t)); } else { S.h = v / 1000 * 23.98; S.run = false; } changed(); syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
  if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); }
});
function syncUi() {
  flight(); const pr = (id, v) => $$(id + ' button').forEach(b => b.setAttribute('aria-pressed', String(v) === b.dataset.k));
  $$('#ridePick [data-m]').forEach(b => b.setAttribute('aria-pressed', S.ride === b.dataset.m)); pr('#altSeg', S.alt); pr('#iasSeg', S.ias); pr('#sevSeg', S.sev);
  $$('[data-only]').forEach(e => { e.hidden = !e.dataset.only.split(' ').includes(S.ride); });
  $('#rideOpt').hidden = !S.ride; for (const [id, k] of SW) $(id).checked = !!S[k];
  $$('#camSeg [data-v]').forEach(b => { b.hidden = S.ride ? !RV(b.dataset.v) && b.dataset.v !== 'over' : RV(b.dataset.v); b.setAttribute('aria-pressed', b.dataset.v === btnOf(S.view)); });
  $('#wdSl').value = S.wd % 360; setOut('#wdOut', r3(S.wd) + '°'); $('#wsSl').value = S.ws; setOut('#wsOut', S.ws ? S.ws + ' kt' : 'calm'); setOut('#hudT', S.ride ? RIDES[S.ride] : 'Now');
  const it = []; if (S.ride) for (const s of SEV) it.push([s[2], s[1]]); if (!S.ride && S.flow) { it.push(['#219eff', 'Cool air'], ['#ff8c1a', 'Warm air'], ['#c3d0e0', 'Other wind']); if (S.view === 'field') it.push(['#ff424d', 'Eddies']); } if (S.iso && !S.ride) it.push(['#ffe14d', 'Pressure surface']);
  $('#legend').hidden = !it.length; $('#legend').innerHTML = it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join('');
  if (LES) LES.refresh(); liveUi(); changed();
}
function liveUi() {   // was sich mit der Uhr ändert
  const r = running(), pb = $('#playBtn'); if (pb._r !== r) { pb._r = r; pb.innerHTML = r ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', r ? 'Pause' : 'Play'); }
  setOut('#tOut', S.ride ? Math.floor(S.t / 60) + ':' + String(Math.floor(S.t % 60)).padStart(2, '0') : clock(S.h)); const v = S.ride ? S.t / rdEnd() * 1000 : S.h / 23.98 * 1000; if (document.activeElement !== $('#tSl') || r) $('#tSl').value = v;
  $('#hSl').value = S.h; setOut('#hOut', clock(S.h)); $('#rhSl').value = S.h; setOut('#rhOut', clock(S.h)); $$('#jump button').forEach(b => b.setAttribute('aria-pressed', !S.run && Math.abs(S.h - +b.dataset.h) < 0.02));
  const C = cellNow(), w = fieldWind(S.h, S.wd, S.ws), l = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`;
  setOut('#dayTbl', l('Coast', C.on === 'sea' ? 'Sea breeze, ' + (C.D > 0.5 ? nmKm(C.D) + ' inland' : 'starting') : C.on === 'land' ? 'Land breeze' : 'Nearly calm') + l('Slopes', slopeUp(S.h) > 1 ? 'Anabatic (up)' : slopeDn(S.h) > 0.6 ? 'Katabatic (down)' : 'Changing') + l('Valley', valleyU(S.h) > 1 ? 'Valley wind, ' + kt(valleyU(S.h)) : valleyU(S.h) < -1 ? 'Mountain wind, ' + kt(-valleyU(S.h)) : 'Changing') + l('Thermals', thermW(S.h) > 30 ? 'up to ' + f100(thermTop(S.h)) + ' ft' : 'None') + l('Cloud base', hasCu(S.h) > 0.1 ? f100(cloudBase(S.h)) + ' ft' : '–') + l('Inversion', mixing(S.h) < 0.5 ? 'near the ground' : 'gone') + l('Airfield', windTxt(w.wd, w.ws) + ', rwy ' + runwayFor(w)));
  if (RD) setOut('#rideTbl', l('Strongest on this flight', sevOf(RD.max)[1] + ', ' + RD.max.toFixed(2) + ' g') + l('Airspeed', kt(S.ac.ias)) + l('VA of the C172S', VA + ' kt at 2,550 lb'));
}
function buildInfo() {
  $('#specs').innerHTML = [['Sea breeze', '10–15 kt, 1,000–3,000 ft deep'], ['Land breeze', 'about 5 kt, some hundred feet'], ['Valley wind · mountain wind', 'day, up · night, down'], ['Surface wind over land', '50 %, backed 30°'], ['Surface wind over sea', '70 %, backed 10°'], ['Cumulus base', 'spread × 400 ft'], ['Turbulence', '0.5 g moderate · 1.0 g severe']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); TAF.size(); dirty = true;
}
window.addEventListener('resize', resize);
function changed() { dirty = true; }

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function stepSim(dt) {   // Uhr oder Flug weiter, dann die Luft
  if (S.ride) { if (S.play) { if (S.t >= rdEnd() - 0.05) { S.hold = (S.hold || 0) + dt; if (S.hold > 2.5) { startRide(S.from || 0); lastAnchor = null; go(S.view, true); } } else S.t = Math.min(rdEnd(), S.t + dt * (S.ride === 'app' || S.ride === 'demo' ? 1 : 1.5)); } Object.assign(S.ac, acAt(S.t)); }
  else if (S.run) { S.h += dt * S.rate; if (S.h >= 24) S.h -= 24; }
  events(); windStep(dt); sockStep(simT, dt); BOATS.step(simT); spinFans(dt);
}
function render(now) {
  dayLight(S.h); const a = S.ac; OWN.visible = PATHL.visible = !!S.ride; PATHG.visible = !!S.ride && S.view === 'side'; PATHL.visible = !!S.ride && S.view === 'side';
  if (S.ride) { const j = a.grd ? 0 : 1; OWN.position.set(a.x, a.yd + (a.grd ? 0.0013 : 0) * 1, a.z); const R = RD, i = a.i, sl = Math.atan2(R.YD[Math.min(i + 5, R.YD.length - 1)] - R.YD[Math.max(0, i - 5)], 0.02) * 0.35; OWN.rotation.set(a.bank * DEG * j, headRot(a.hdg) + j * a.w * 0.0016, clamp(sl, -0.09, 0.16) + j * (a.n - 1) * 0.045 + 0.03 * j); }
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; followCam(); controls.target.lerpVectors(tw.t0, tw.t1, e);
    // Abstand geometrisch überblenden: von der Übersicht (km) zum Flugplatz (m) ohne Sprung
    const d0 = tw.p0.clone().sub(tw.t0), d1 = tw.p1.clone().sub(tw.t1), l0 = d0.length(), l1 = d1.length(); camera.position.copy(d0.normalize().lerp(d1.normalize(), e).normalize().multiplyScalar(Math.exp(lerp(Math.log(l0), Math.log(l1), e)))).add(controls.target); camera.lookAt(controls.target); if (u >= 1) tw = null;
  } else { followCam(); controls.update(); }
  const low = Math.max(Y0, hAt(camera.position.x, camera.position.z)), g = low + (['field', 'chase'].includes(S.view) || S.ride === 'app' ? 0.004 : 0.06); if (camera.position.y < g) { camera.position.y = g; camera.lookAt(controls.target); }
  skyU.uHigh.value = 0.3 + 0.35 * clamp((camera.position.y - 1) / 14, 0, 1);
  const D = camera.position.distanceTo(controls.target), nr = clamp(Math.min(camera.position.y - low + 0.01, D) * 0.08, 0.002, 1.5); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); }
  if (S.ride) { const px = S.view === 'chase' ? 10 : 74; OWN.scale.setScalar(clamp(camera.position.distanceTo(OWN.position) * PX.k * px / OWNL, 1, S.view === 'chase' ? 1 : 60)); SHADOW.update(a.hdg); } else SHADOW.update(0);
  if (LIGHT.night < 0.6) TREES.step(camera.position); CU.step(simT);
  setLabel(lbLand, 'Land', lesVal('tl')); setLabel(lbSea, 'Sea', lesVal('ts')); setLabel(lbFront, 'Sea breeze front', lesVal('reach') + ' inland');
  const vu = valleyU(S.h); setLabel(lbVal, vu > 0 ? 'Valley wind' : 'Mountain wind', kt(Math.abs(vu)) + (vu > 0 ? ' up' : ' down')); lbVal.d.style.setProperty('--c', vu > 0 ? '#e8890c' : '#3b82f6'); setLabel(lbSl, slopeUp(S.h) > 1.5 ? 'Anabatic wind' : 'Katabatic wind', slopeUp(S.h) > 1.5 ? 'up the slope' : 'down the slope'); lbSl.d.style.setProperty('--c', slopeUp(S.h) > 1.5 ? '#e8890c' : '#3b82f6');
  setLabel(lbBase, 'Cloud base', lesVal('base')); setLabel(lbSfc, 'Surface', lesVal('sfc')); setLabel(lb2k, '2,000 ft', (w => windTxt(w.wd, w.ws))(genWind(2000, S.h, S.wd, S.ws))); setLabel(lbJet, 'Low-level jet', lesVal('llj')); setLabel(lbSock, 'Windsock', lesVal('wind')); if (S.ride) setLabel(lbOwn, 'Cessna 172', f10(a.ft - FIELD_FT) + ' ft');
  renderer.render(scene, camera); updLabels(); updCall(); TAF.draw();
}
function ui() { const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } liveUi(); if (LES && LES.current >= 0) lesAfter(); }
function frame(dt) { stepSim(dt || 0); render(performance.now()); ui(); }
function tick(now) {
  if (!window.LOWI_STOP) requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now; stepSim(dt); render(now); if (now - lastUi > 150) { lastUi = now; ui(); }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
controls.maxDistance = 90; controls.minDistance = 0.02; controls.maxPolarAngle = Math.PI * 0.52; camera.far = 420; camera.updateProjectionMatrix(); scene.fog.density = 0.0085;
buildInfo(); dayLight(S.h); flight();
buildLessons();
Rahmen.init({ onTab: n => { if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (S.quiz || QZ.saved) { quizOff(); startRide(S.t); go(S.view); syncUi(); } changed(); }, onLayout: resize });
if (LES.current < 0) { Object.assign(S, DEF); go('over', true); }
syncUi(); resize(); go(S.view, true); $('#load').classList.add('done');
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; tick(t); });
