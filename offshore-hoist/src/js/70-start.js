// Start: Flug abspielen, Ansagen, Kameras, Werte oben rechts, Menü «Fly», Winde selbst bedienen, hell/dunkel, Grösse, Bildschleife.
/* ---------- Ablauf und Ansagen ---------- */
let EV = [], evI = 0, callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4200); }
const REACT = {
  ldg: { norm: ['Normal landing', 'Both engines'], before: ['Failure before CP', 'Fly away'], after: ['Failure after CP', 'Land on the deck'], red: ['Red light', 'Deck not safe'] },
  dep: { norm: ['Normal take-off', 'Both engines'], pre: ['Failure before RP', 'Back on the deck'], rp: ['Failure at RP', 'Drop down'], late: ['Failure in the climb', 'Fly on'] },
  ara: { see: ['Platform in sight', 'Land'], miss: ['Nothing in sight', 'Missed approach'] },
  ship: { wait: ['Wait for quiet deck', 'Then land'], now: ['Land at once', 'Deck still moving'], dep: ['Take-off', 'At the highest point'] },
  wtg: { norm: ['Hoist cycle', 'One down, two up'], oei: ['Engine failure', 'Two on the cable'] },
  vessel: { hi: ['With hi-line', 'Guided'], free: ['Without', 'Free swing'], snag: ['Hook caught', 'Cut the cable'] },
};
// Ansagen aus dem Ablauf des Flugs: [Zeit, Farbe, Satz, Zusatz]
function mkEvents() {
  const R = FL, k = S.kind, E = R.ev, L = [], add = (t, ...m) => { if (t !== undefined && t !== null) L.push([t, ...m]); }, one = R.tFail !== null;
  if (k === 'ldg' || k === 'ara') { if (k === 'ara') { add(2, 'blue', 'Final segment', 'From 4 NM, descend to MDH'); add(E.mdh, 'blue', 'MDH reached', (S.night ? '300' : '200') + ' ft on the radio altimeter'); add(E.offs, 'blue', 'Turn to the side', 'Do not aim at the platform'); add(E.miss, 'amber', 'Not in sight: go around', 'Turn away and climb'); add(E.vis, 'green', 'Platform in sight', 'Continue visually'); } add(E.hold, 'blue', 'Hover beside the deck', 'The way out is free'); add(R.tC, 'blue', 'Committed', 'Continue to the deck'); add(R.tRed, 'red', 'Red light', 'Deck not safe'); if (R.tRed) add(R.tRec, 'amber', 'Go around', ''); }
  if (k === 'dep') { add(E.vert, 'blue', 'Vertical climb', 'High power'); add(R.tRP, 'blue', 'Rotate', 'Nose down, accelerate'); if (!one) add(R.tV, 'green', 'Safe airspeed', 'Climb'); }
  if (one) { add(R.tFail, 'red', 'Engine failure', 'One engine left'); if (k === 'ldg') add(R.tRec, 'amber', R.end === 'oei' ? 'Continue to land' : 'Fly away', R.end === 'oei' ? 'The deck is within reach' : 'Height for airspeed'); if (k === 'dep') add(R.tRec, 'amber', R.o.react === 'pre' ? 'Back on the deck' : R.o.react === 'late' ? 'Fly on' : 'Drop down', R.o.react === 'pre' ? 'Still below RP' : R.o.react === 'late' ? 'Airspeed is safe' : 'Height for airspeed'); if (k !== 'wtg') add(R.tV !== null && R.tV > R.tFail ? R.tV : null, 'green', 'Safe airspeed', 'Climb on one engine'); }
  if (k === 'ship') { add(E.watch, 'blue', 'Wait', 'Watch the deck'); add(R.tTD, R.res === 'hard' ? 'red' : 'green', R.res === 'hard' ? 'Hard landing' : 'Soft landing', `Deck ${(R.incTD || 0).toFixed(1)}°, ${(R.vTD || 0).toFixed(1)} m/s`); if (S.react === 'dep') { add(1, 'blue', 'Wait', 'Level and highest point'); add(R.tV, 'green', 'Lift off', 'And away'); } }
  if (k === 'wtg' || k === 'vessel') { add(E.line, 'blue', 'Hi-line first', 'A weight on a light line'); add(E.lower, 'blue', 'Winchman down', ''); add(R.tSt, 'amber', 'Static discharged', 'The line touched first'); add(E.touch, 'green', 'On deck', 'Unhook'); if (S.react !== 'snag') add(E.raise, 'blue', 'Two on the cable', 'Reel in'); add(R.tSn, 'red', 'Hook caught', 'Pay out cable'); add(R.tCut, 'amber', 'Cable cut', 'Helicopter free'); add(E.inn, 'green', 'In the cabin', ''); if (one) { add(R.drop || R.end === 'drop' ? R.tFail + 2.6 : R.tFail + 2.2, R.end === 'drop' ? 'red' : 'green', R.end === 'drop' ? 'Hover lost' : 'Hover holds', R.end === 'drop' ? 'Too heavy for one engine' : 'Reel in quickly'); } }
  if (k === 'ldg' || k === 'ara' || k === 'dep') add(R.tTD, 'green', 'On the deck', one ? 'On one engine' : 'Collective down');
  return L;
}
flHooks.push(() => { EV = mkEvents().sort((a, b) => a[0] - b[0]); setEv(); });
const setEv = () => { evI = EV.findIndex(e => e[0] >= S.t - 0.01); if (evI < 0) evI = EV.length; };
function heliUpdate() { if (S.hand) return; curFlight(); S.t = clamp(S.t, 0, flEnd()); S.h = stateAt(FL, S.t); }
function startAt(t) { curFlight(); S.t = clamp(t, 0, flEnd()); S.hold = 0; callT = 0; setEv(); heliUpdate(); }
// Zeitpunkt: Zahl, ['Fail', −3] (Punkt des Flugs) oder ['@lower', 1] (Beginn eines Abschnitts)
function tOf(f) { if (typeof f === 'number') return f; const p = f[0][0] === '@' ? f[0] === '@lineOn' ? FL.ev.lineOn : FL.ev[f[0].slice(1)] : FL['t' + f[0]]; return Math.max(0, (p === null || p === undefined ? 0 : p) + f[1]); }
const t0Of = () => { curFlight(); return tOf(S.from); };
function advance(dt) {
  if (S.hand) { handStep(dt); return; } if (S.kind === 'park') { S.t = (S.t + dt) % flEnd(); heliUpdate(); return; }
  if (S.t >= flEnd() - 0.01) { S.hold = (S.hold || 0) + dt; if (S.hold > 3 && !S.ask) startAt(t0Of()); return; }
  S.hold = 0; S.t = Math.min(flEnd(), S.t + dt * S.rate); heliUpdate(); while (evI < EV.length && EV[evI][0] <= S.t) { const e = EV[evI++]; if (!(S.ask && e[1] !== 'red')) say(e[1], e[2], e[3]); }
  if (S.ask && S.t >= S.ask.t) askNow();
}

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['side', 'Side', 'Side'], ['chase', 'Behind', 'Behind'], ['top', 'Top', 'Top'], ['deck', 'Deck', 'Deck'], ['pilot', 'Pilot', 'Pilot'], ['hoist', 'Hoist', 'Hoist']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
const phone = () => matchMedia('(max-width:820px)').matches, inCab = v => v === 'pilot' || v === 'hoist' || v === 'deck', isHoist = () => S.kind === 'wtg' || S.kind === 'vessel';
// Ausschnitt: halbe Breite (m), Blickrichtung (Grad von vorn nach rechts) für «Side» und «Overview», Höhenwinkel der Übersicht
const BOX = { park: [23, 90, 60, 24], ldg: [22, 90, 128, 20], dep: [22, 90, 55, 16], ara: [26, 90, 140, 16], ship: [21, 90, 125, 14], wtg: [16, 155, 138, 24], vessel: [17, 95, 125, 14] };
const FOV = 38, tanF = Math.tan(FOV * DEG / 2), _a = V(0, 0, 0);
// Bildmitte: nah am Deck zwischen Hubschrauber und Ziel, weiter weg der Hubschrauber
function anchorP() {
  siteFrame(); const k = S.kind; if (k === 'ara' && S.view === 'top') return toW(-0.75 * NMM, 0, -RIG.y); if (k === 'park') return S.focus === 'pax' ? V(6, RIG.y + 1.2, 0.5) : V(0, RIG.y + 1, 0); const h = toW(S.h.s, S.h.l, S.h.h + 1.4), d = h.clone().sub(SO), L = d.length(), f = isHoist() ? 0.55 + 0.45 * sstep(20, 70, L) : k === 'dep' ? 0.7 + 0.3 * sstep(25, 80, L) : 0.55 + 0.45 * sstep(30, 140, L); return SO.clone().addScaledVector(d, f);
}
function frame(c) {
  const hud = $('#hud'), hw = !phone() && hud && getComputedStyle(hud).display !== 'none' ? hud.offsetWidth * 0.55 : 0; if (!hw) return c;
  const D = c.p.distanceTo(c.t), k = D * PX.k, fw = c.t.clone().sub(c.p).normalize(), rt = fw.cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) return c; rt.normalize().multiplyScalar(hw / 2 * k); return { t: c.t.clone().add(rt), p: c.p.clone().add(rt) };
}
// Richtung im Bild: Winkel vom Landekurs aus nach rechts (bei linker Seite gespiegelt), Höhenwinkel
function richt(az, el) { const a = (FL.hdg + az * (isHoist() || S.kind === 'ship' ? 1 : FL.side)) * DEG, c = Math.cos(el * DEG); return V(Math.sin(a) * c, Math.sin(el * DEG), -Math.cos(a) * c); }
function camPose(id) {
  const B = BOX[S.kind], t = anchorP(), as = Math.max(0.5, camera.aspect), D = (S.kind === 'ara' && id === 'top' ? 2000 : B[0] * S.zoom) / (tanF * clamp(as, 0.62, 1.6)), far = S.kind === 'ara' && S.h.ph !== 'hold' && S.h.ph !== 'commit';
  if (id === 'pilot') { const e = [1.62, 1.84, 0.42], dn = S.kind === 'park' ? 10 : S.kind === 'ara' ? 5 : ['hold', 'commit', 'oland', 'land', 'watch', 'rej', 'vert', 'app'].includes(S.h.ph) ? 15 : 9, si = isHoist() || S.kind === 'dep' || S.kind === 'park' || S.h.ph === 'go' || S.h.ph === 'miss' ? 0 : clamp(Math.atan2(-S.h.l, Math.max(0.5, FL.TS + 5 - S.h.s)) / DEG, -48, 48) * sstep(120, 25, Math.abs(S.h.s - FL.TS)) * sstep(1, 5, Math.abs(S.h.l)), a = (si * 1.3 - 3) * DEG, le = clamp(Math.abs(si) / 35, 0, 1); e[0] += 0.36 * le; e[2] += 0.2 * le; return { p: bodyPt(e), t: bodyPt([e[0] + 20 * Math.cos(a), e[1] - 20 * Math.tan(dn * DEG), e[2] + 20 * Math.sin(a)]), q: true }; }
  if (id === 'hoist') { const p = bodyPt([HOI.s - 0.7, 1.95, 1.62]), g = toW(isHoist() ? 0 : S.h.s, isHoist() ? 0 : S.h.l + 2, isHoist() ? 0 : 0), L = LAST.visible && isHoist() ? g.clone().lerp(LP, 0.35) : g; return { p, t: L, q: true, up: V(Math.sin(FL.hdg * DEG), 0.0001, -Math.cos(FL.hdg * DEG)) }; }
  if (id === 'deck') { const h = toW(S.h.s, S.h.l, S.h.h + 1.6); if (S.kind === 'vessel') return { p: SG.localToWorld(V(AFT.x + 17, 8.6, -5.5)), t: h.lerp(SG.localToWorld(V(AFT.x, 7, 0)), 0.55) }; if (S.kind === 'wtg') return { p: WT0.n.localToWorld(V(9.6, 6.6, -1.9)), t: h.lerp(twTop, 0.4) }; if (S.kind === 'ship') return { p: SG.localToWorld(V(23, 22.2, 3)), t: h.lerp(SG.localToWorld(V(SHX, 21.5, 0)), 0.35) }; const D0 = SO.clone().add(V(-13.2, 2.6, -9)); return { p: D0, t: S.kind === 'park' ? SO.clone().add(V(3, 1, 2)) : h.distanceTo(SO) > 60 ? h : h.lerp(SO.clone().add(V(2, 1.5, 0)), 0.3) }; }
  if (id === 'chase') { const a = (FL.hdg + S.h.psi / DEG) * DEG, f = V(Math.sin(a), 0, -Math.cos(a)), k = (as < 1 ? 1.35 : 1) * S.zoom, h = toW(S.h.s, S.h.l, S.h.h + 1.8); return { t: h.clone().addScaledVector(f, 16).add(V(0, -1.2, 0)), p: h.clone().addScaledVector(f, -26 * k).add(V(0, 7 * k, 0)) }; }
  if (id === 'top') { const u = V(Math.sin(FL.hdg * DEG), 0, -Math.cos(FL.hdg * DEG)), q = S.kind === 'park' ? V(-1, 0, 0) : u; return frame({ t, p: t.clone().addScaledVector(q, -D * 0.05).add(V(0, D * 1.05, 0)) }); }
  if (id === 'over') return frame({ t, p: t.clone().addScaledVector(richt(B[2], far ? 9 : B[3]), D * 1.05) });
  return frame({ t, p: t.clone().addScaledVector(richt(B[1], S.sect === 'fall' ? 3 : 5), D) });
}
let tw = null, lastAnchor = null;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function go(id, instant) {
  const cab0 = inCab(S.view), k0 = S.view === id && lastAnchor; S.view = id; S.uCh = null; const cab = inCab(id); controls.enabled = !cab; heliUpdate(); worldStep(0); placeHeli(0); const c = camPose(id), f = id === 'pilot' ? 66 : id === 'hoist' ? 62 : id === 'deck' ? (S.kind === 'vessel' || S.kind === 'wtg' ? 58 : 50) : FOV; if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); resizePx(); }
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); const an = anchorP(), weit = lastAnchor && lastAnchor.distanceTo(an) > 160; lastAnchor = an;
  if (instant || cab || cab0 || weit || matchMedia('(prefers-reduced-motion: reduce)').matches) { setCam(c); if (!cab) controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone().sub(lastAnchor), t0: controls.target.clone().sub(lastAnchor), s: performance.now(), d: 1000 }; dirty = true;
}
const _up = V(0, 1, 0);
function setCam(c) { camera.position.copy(c.p); controls.target.copy(c.t); if (c.up) camera.up.copy(c.up); else if (c.q) camera.up.copy(_up.set(0, 1, 0).applyQuaternion(KIPP.quaternion)); else camera.up.set(0, 1, 0); camera.lookAt(c.t); camera.up.set(0, 1, 0); }
function followCam() {
  const an = anchorP(); if (inCab(S.view)) { setCam(camPose(S.view)); lastAnchor = an; return; } if (S.view === 'chase') { const c = camPose('chase'); if (!lastAnchor || !S.uCh) { setCam(c); } else { camera.position.add(c.p.clone().sub(S.uCh.p)); controls.target.add(c.t.clone().sub(S.uCh.t)); } S.uCh = c; lastAnchor = an; return; } S.uCh = null; if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; if (d.length() > 160) { setCam(camPose(S.view)); return; } camera.position.add(d); controls.target.add(d);
}

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
const bar = (n, u, cls, txt, mid) => `<div class="tq ${cls || ''}"><span>${n}</span><i>${mid ? `<u style="left:${(50 + Math.min(0, u) * 50).toFixed(1)}%;width:${(Math.abs(u) * 50).toFixed(1)}%"></u><s style="left:50%"></s>` : `<u style="width:${(clamp(u, 0, 1) * 100).toFixed(1)}%"></u>`}</i><b>${txt}</b></div>`;
function hudHtml() {
  const h = S.h, k = S.hand ? 'hand' : S.kind, p = clamp((h.P || 0) / Math.max(1, h.Pm || 1), 0, 1.2); let t = '', b = '';
  if (k === 'park') { t += row('Helideck', 'D 21 m · 12.6 t') + row('H145', 'D 13.54 m · ' + (S.mass / 1000).toFixed(1) + ' t') + row('Height above the sea', ftm(RIG.y)) + row('Wind', d3(S.wdir) + ' / ' + S.ws + ' kt') + row('Sea', S.sea + ' °C'); return '<table>' + t + '</table>'; }
  if (k === 'hand' || k === 'wtg' || k === 'vessel') { const on = !!h.b && !h.b.includes('-'), g = h.bh - FL.surf(h.bs, h.bl, S.t)[0]; t += row('Hover height', ftm(h.h)); t += row('Cable out', on ? h.L.toFixed(1) + ' m' : 'reeled in'); if (k === 'hand') t += row('Above the platform', on ? Math.max(0, h.bh).toFixed(1) + ' m' : '') + row('Off the centre', Math.hypot(h.bs, h.bl).toFixed(1) + ' m', Math.hypot(h.bs, h.bl) > 1.5 ? 'bad' : 'ok'); else t += row('Load on the cable', on ? Math.round(h.ten / G) + ' kg' : '0 kg', h.ten > 2443 ? 'bad' : 'ok'); t += row('Swing', on ? h.sw.toFixed(1) + ' m' : '0 m', on && h.sw > 1.2 ? 'bad' : 'ok'); if (k !== 'hand') { t += row('Rotor speed', Math.round(h.nr) + '%', h.nr < 96.5 ? 'bad' : 'ok', true); } }
  else { const ga = S.kind === 'ship' ? h.h : h.h, vs = Math.round(h.w * FPM / 20) * 20; if (k === 'ara') { t += row('Distance', (Math.hypot(h.s, h.l) / NMM).toFixed(1) + ' NM') + row('Radio altimeter', ftm(h.h + FL.y0)); } else t += row('Above the deck', ftm(ga), h.h < -0.3 ? 'bad' : 'ok') + row('Above the sea', ftm(h.h + FL.y0), '', true); t += row('Airspeed', Math.round(h.as / KTM) + ' kt'); t += row('Vertical speed', (vs > 0 ? '+' : '') + fmt(vs) + ' ft/min'); if (k === 'ship') { const D = shipNow(), i = inclin(D); t += row('Deck pitch, roll', D.p.toFixed(1).replace('-', '\u2212') + '°, ' + D.r.toFixed(1).replace('-', '\u2212') + '°', i > LIMD.ang ? 'bad' : 'ok') + row('Heave rate', (D.v > 0 ? '+' : '') + D.v.toFixed(1).replace('-', '\u2212') + ' m/s', Math.abs(D.v) > LIMD.v ? 'bad' : 'ok'); } else t += row('Rotor speed', Math.round(h.nr) + '%', h.nr < 96.5 ? 'bad' : 'ok', true); }
  t += row('Wind', d3(S.wdir) + ' / ' + S.ws + ' kt', '', true); b = bar(FL.tFail !== null && S.t >= FL.tFail && !S.hand ? '1 eng' : 'Power', p, p > 1.005 ? 'off' : p > 0.86 ? 'hi' : '', Math.round(p * 100) + '%'); return '<table>' + t + '</table><div class="tqs">' + b + '</div>';
}
const hudB = $('#hudB'), callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; if (k) $('#hint').classList.add('gone'); callEl.innerHTML = k ? `<b>${k.s}</b>${k.b ? `<small>${k.b}</small>` : ''}` : ''; }
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menü «Fly» ---------- */
const KN = { ldg: ['Land on the platform', 'Helideck, 131 ft'], dep: ['Take off', 'Rotation point'], ara: ['Radar approach', 'Down to MDH'], ship: ['Ship deck', 'Pitch, roll, heave'], wtg: ['Hoist at the turbine', 'Technician'], vessel: ['Hoist from a vessel', 'Hi-line'] };
const FROM0 = () => S.kind === 'ldg' ? (S.react === 'before' || S.react === 'after' ? ['Fail', -4] : S.react === 'red' ? ['Red', -8] : ['C', -16]) : S.kind === 'dep' ? 0.5 : S.kind === 'ship' ? (S.react === 'dep' ? ['V', -9] : ['C', -4]) : S.kind === 'ara' ? (S.react === 'miss' ? ['@miss', -20] : 0) : S.kind === 'wtg' ? (S.react === 'oei' ? ['Fail', -5] : ['@lower', -4]) : S.react === 'snag' ? ['Sn', -9] : ['@lower', -4];
$('#kindPick').innerHTML = Object.entries(KN).map(([k, [a, b]]) => `<button type="button" data-k="${k}">${a}<small>${b}</small></button>`).join('');
const re = v => { handOff(); FL_KEY = ''; curFlight(); startAt(t0Of()); S.play = true; go(v || S.view); syncUi(); };
function setNight(n) { if (S.night === n) return; S.night = n; applyTheme(); }
function suits() { const n = S.suit; PAX.forEach((m, i) => { m.visible = S.kind === 'park'; m.userData.su.color.copy(lin(n ? '#e4531d' : ['#33475c', '#4c5a4a', '#5b4a44', '#2f3a48'][i])); }); }
function setKind(k, o) { handOff(); const n = !!(o && o.night); Object.assign(S, { oat: 15, pa: 0, mass: 3300, ws: 15, wdir: 180, hs: 1.5, hh: 11, rph: 6, vis: 10, sect: null, flow: null, path: true, suit: false, red: false, risk: false, sea: 15, zoom: 1, from: 0, rate: 1, focus: null, kind: k, react: 'norm', prof: 'offset' }, KDEF[k], o || {}, { night: S.night }); setNight(n); chkNow = ''; callT = 0; if (k !== 'park' && !KIND[k].react.includes(S.react)) S.react = KIND[k].react[0]; if (k === 'park') S.react = 'norm'; suits(); }
$$('#kindPick [data-k]').forEach(b => b.addEventListener('click', () => { setKind(b.dataset.k); S.from = FROM0(); re(S.view); }));
$('#reactPick').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.react = b.dataset.r; if (S.kind === 'ldg') setNight(S.react === 'red'); if (S.view === 'top' && S.kind !== 'ara') S.view = 'over'; if (S.kind === 'ara') S.vis = S.react === 'miss' ? 0.4 : 2; S.from = FROM0(); re(); });
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); if (S.hand) { syncUi(); return; } const t = S.t; curFlight(); S.t = Math.min(t, flEnd()); setEv(); heliUpdate(); syncUi(); });
sl('#mSl', v => { S.mass = v; }); sl('#oatSl', v => { S.oat = v; }); sl('#wSl', v => { S.ws = v; }); sl('#wdSl', v => { S.wdir = v; }); sl('#hsSl', v => { S.hs = v; }); sl('#rpSl', v => { S.rph = v; }); sl('#hhSl', v => { S.hh = v; });
$('#pathBtn').addEventListener('change', e => { S.path = e.target.checked; syncUi(); }); for (const [id, k] of [['#sectSeg', 'sect'], ['#flowSeg', 'flow']]) $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S[k] = b.dataset.x === 'off' ? null : b.dataset.x; syncUi(); } });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.ask && S.ask.on) return; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
const RATES = [0.25, 0.5, 1, 2, 4]; $('#rateBtn').addEventListener('click', () => { S.rate = RATES[(RATES.indexOf(S.rate) + 1) % RATES.length]; syncUi(); });
$('#tSl').addEventListener('input', e => { S.play = false; S.t = +e.target.value; S.hold = 0; callT = 0; heliUpdate(); setEv(); syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
  if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (S.hand && k) { HIN.k[k] = 1; e.preventDefault(); e.stopPropagation(); }
}, true);
document.addEventListener('keyup', e => { const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k) HIN.k[k] = 0; }, true); window.addEventListener('blur', () => { HIN.k = {}; HIN.c = 0; });

/* ---------- Winde selbst bedienen: der Windenführer rückt den Hubschrauber zurecht und fährt das Seil ---------- */
const KEYS = { w: 'u', s: 'd', ArrowUp: 'f', ArrowDown: 'b', ArrowLeft: 'l', ArrowRight: 'r' }, HIN = { k: {}, c: 0, sx: 0, sy: 0 }; let handQ = null, handEnd = null;
function handOn() {
  if (S.hand) handOff(); quizOff(); setKind('wtg', { react: 'norm', ws: Math.max(5, Math.min(25, S.ws)), mass: S.mass, view: 'hoist' }); S.hh = 12; curFlight(); handQ = mkSim(flOpt({ hand: true })); handQ.rec(); const R = handQ.R; R.n = 1; R.last = 1e9; R.end = null; R.tFail = null; FL = R; FL_KEY = ''; EV = []; handEnd = null; Object.assign(HIN, { k: {}, c: 0, sx: 0, sy: 0 });
  S.hand = true; S.play = true; S.rate = 1; S.acc = 0; S.t = 0; document.body.classList.add('hand-on'); handStep(0.06); go('hoist', true); syncUi(); say('blue', 'You are the hoist operator', COARSE ? 'Stick: move the helicopter · Up, Down: cable' : 'Arrows: move the helicopter · W S: cable', 7000);
}
function handOff() { if (!S.hand) return; S.hand = false; handQ = null; FL_KEY = ''; document.body.classList.remove('hand-on'); controls.enabled = true; }
function handStep(dt) {
  const Q = handQ, K = HIN.k, D = dt * S.rate; if (handEnd) { S.hold = (S.hold || 0) + dt; return; } Q.o.ws = S.ws; Q.o.mass = S.mass;
  const mx = clamp((K.r ? 1 : 0) - (K.l ? 1 : 0) + HIN.sx, -1, 1), my = clamp((K.f ? 1 : 0) - (K.b ? 1 : 0) + HIN.sy, -1, 1); Q.cmd.s = clamp(Q.cmd.s + my * 0.9 * D, -12, 9); Q.cmd.l = clamp(Q.cmd.l + mx * 0.9 * D, -9, 5); Q.cmd.c = clamp((K.d ? 1 : 0) - (K.u ? 1 : 0) + HIN.c, -1, 1);
  S.acc += D; const R = FL; while (S.acc >= R.dt) { S.acc -= R.dt; Q.step(); Q.rec(); R.n = R.T.length; if (R.n > 4000) { for (const a of [R.T, R.PH, R.BT, ...CHAN.map(c => R[c])]) a.splice(0, 2000); R.n = R.T.length; } const b = Q.b, s = Q.s;
    if (b.slack) { const v = Math.abs(b.vRel || 0), r = Math.hypot(b.s, b.l), on = Math.abs(b.s) < 2.35 && Math.abs(b.l) < 2.35, good = on && r < 1.5 && v < 1.6; handEnd = { r, v, on }; if (!on) say('red', 'Missed the platform', 'Up again and correct', 9000); else say(good ? 'green' : 'amber', good ? 'Well placed' : 'On the platform', `${r.toFixed(1)} m off the centre, ${v.toFixed(1)} m/s`, 9000); syncUi(); break; }
    if (Math.abs(b.h) < 2.6 && b.l > 2.9 && Math.abs(b.s) < 2.5 && !HIN.w) { HIN.w = 1; say('amber', 'Too close to the blades', 'Move left'); } else if (b.l < 2) HIN.w = 0; }
  const i = R.n - 1, h = { t: S.t, ph: R.PH[i], b: R.BT[i] }; for (const c of CHAN) h[c] = R[c][i]; S.h = h; S.t = R.T[i];
}
$('#handBtn').addEventListener('click', () => { if (S.hand && !handEnd) { handOff(); S.from = FROM0(); re('over'); } else handOn(); }); $('#handX').addEventListener('click', () => { if (handEnd) { handOn(); return; } handOff(); S.from = FROM0(); re('over'); });
{ const e = $('#stR'), k = e.querySelector('i'); let pid = null; const mv = ev => { const r = e.getBoundingClientRect(), q = r.width / 2; let x = (ev.clientX - r.left - q) / (q * 0.75), y = -(ev.clientY - r.top - q) / (q * 0.75); const l = Math.max(1, Math.hypot(x, y)); x /= l; y /= l; HIN.sx = x; HIN.sy = y; k.style.transform = `translate(${x * q * 0.6}px,${-y * q * 0.6}px)`; }; e.addEventListener('pointerdown', ev => { pid = ev.pointerId; e.setPointerCapture(pid); mv(ev); ev.preventDefault(); }); e.addEventListener('pointermove', ev => { if (ev.pointerId === pid) mv(ev); }); const up = ev => { if (ev.pointerId !== pid) return; pid = null; HIN.sx = HIN.sy = 0; k.style.transform = ''; }; e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up); }
for (const [id, v] of [['#cabU', -1], ['#cabD', 1]]) { const e = $(id), on = ev => { HIN.c = v; ev.preventDefault(); }, off = () => { HIN.c = 0; }; e.addEventListener('pointerdown', on); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) e.addEventListener(n, off); }

const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`;
function flyTable() {
  const R = FL, at = atmo(S.pa, S.oat); let h = tr('Highest mass for an OEI hover', fmt(hogeM(at, 'o30', S.ws * KTM) / 10) + '0 kg', hogeM(at, 'o30', S.ws * KTM) < S.mass ? 'bad' : 'good'); if (S.hand) return h; const k = S.kind;
  if (k === 'ldg' || k === 'ara' || k === 'dep') h += tr('Turbulence at the deck', R.sg.toFixed(1) + ' m/s', R.sg > 1.75 ? 'bad' : 'good') + (R.dT > 0.3 ? tr('Hot gas', '+' + R.dT.toFixed(1) + ' °C', R.dT >= 2 ? 'bad' : '') : ''); if (R.hLow !== undefined && R.tFail !== null) h += tr('Lowest above the sea', ftm(R.hLow), R.hLow < H35 ? 'bad' : 'good'); if (k === 'dep' && R.edge !== undefined) h += tr('Over the deck edge', ftm(R.edge), R.edge < H15 ? 'bad' : 'good'); if (k === 'dep') { const C = classPoints(flOpt()); h += tr('Exposure time', C.exp < 0.1 ? 'none' : C.exp.toFixed(1) + ' s', C.exp < 0.1 ? 'good' : 'bad'); }
  if (k === 'ship') { const M = motionMax(S.hs); h += tr('Largest pitch, roll', M.p.toFixed(1) + '°, ' + M.r.toFixed(1) + '°', M.p > LIMD.ang || M.r > LIMD.ang ? 'bad' : 'good') + (R.vTD ? tr('Touchdown', R.vTD.toFixed(1) + ' m/s', R.res === 'hard' ? 'bad' : 'good') : ''); }
  if (k === 'wtg' || k === 'vessel') h += tr('Downwash under the rotor', Math.round(downwash(at, S.mass) / KTM) + ' kt') + (R.swMax ? tr('Largest swing', R.swMax.toFixed(1) + ' m', R.swMax > 1.2 ? 'bad' : 'good') : '') + (R.offT !== undefined ? tr('Touchdown of the winchman', R.offT.toFixed(1) + ' m off the centre') : ''); return h;
}
function legendItems() {
  if (S.view === 'pilot' || S.view === 'hoist' || S.view === 'deck') return []; if (S.flow === 'wake') return [['#5aa7ff', 'Smooth wind'], ['#ff6a00', 'Turbulence']]; if (S.flow === 'heat') return [['#ff5a1f', 'Hot exhaust gas']]; if (S.sect === 'all') return [[K.ok, 'Free, 210°'], [K.los, 'Limited, 150°'], [K.fall, 'Below: 5 : 1']];
  if (S.ask) return []; if (S.risk && S.path) return [[K.fall, 'Back on the deck'], [K.red, 'Exposure'], [K.ok, 'Fly on']]; if (!S.path || S.hand) return []; const R = FL; if (S.kind === 'dep' && R.tFail !== null) return [[K.fall, 'Both engines'], [K.red, 'One engine']]; if (S.kind === 'ldg' && R.tC !== null) return [[K.fall, 'Fly away possible'], [K.ok, 'Committed to land']]; return [];
}
function syncUi() {
  curFlight(); const press = (sel, at, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', b.dataset[at] === String(v))), Z = S.hand ? 'hand' : S.kind, vb = v => $('#camSeg').querySelector(`[data-v="${v}"]`); vb('hoist').hidden = !isHoist(); vb('hoist').style.display = isHoist() ? '' : 'none'; vb('deck').style.display = S.hand ? 'none' : '';
  press('#kindPick [data-k]', 'k', Z); press('#camSeg [data-v]', 'v', S.view); press('#sectSeg [data-x]', 'x', S.sect || 'off'); press('#flowSeg [data-x]', 'x', S.flow || 'off'); const rp = $('#reactPick'); $('#reactBox').hidden = !REACT[Z]; if (REACT[Z] && rp._k !== Z) { rp._k = Z; rp.innerHTML = Object.entries(REACT[Z]).map(([r, [a, b]]) => `<button type="button" data-r="${r}">${a}<small>${b}</small></button>`).join(''); } press('#reactPick [data-r]', 'r', S.react);
  $('#mSl').value = S.mass; setOut('#mOut', fmt(S.mass) + ' kg'); $('#oatSl').value = S.oat; setOut('#oatOut', String(S.oat).replace('-', '\u2212') + ' °C'); $('#wSl').value = S.ws; setOut('#wOut', S.ws ? S.ws + ' kt' : 'calm'); $('#wdSl').value = S.wdir; setOut('#wdOut', d3(S.wdir)); $('#hsSl').value = S.hs; setOut('#hsOut', S.hs.toFixed(1) + ' m'); $('#rpSl').value = S.rph; setOut('#rpOut', ftm(S.rph) + ' above the deck'); $('#hhSl').value = S.hh; setOut('#hhOut', ftm(S.hh)); $('#rpBox').hidden = Z !== 'dep'; $('#hhBox').hidden = !(Z === 'wtg' || Z === 'vessel');
  $('#pathBtn').checked = S.path; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate); if (!S.hand) $('#tSl').max = flEnd().toFixed(2); $('#timebar').style.display = S.kind === 'park' ? 'none' : '';
  $('#handBtn').textContent = S.hand ? handEnd ? 'Try again' : 'Stop' : 'Work the hoist yourself'; $('#handX').textContent = handEnd ? 'Try again' : 'Stop'; setOut('#hudT', 'H145 · ' + (S.hand ? 'your hoist' : S.kind === 'park' ? 'on the helideck' : KN[S.kind][0].toLowerCase())); setOut('#flyTbl', flyTable()); const ch = { ldg: 'path', dep: 'path', park: 'wind', ara: 'ara', ship: 'motion', wtg: 'oei', vessel: S.react === 'snag' ? 'ten' : 'swing', hand: 'oei' }[Z]; $('#flyCh').dataset.ch = ch;
  const it = legendItems(); $('#legend').hidden = !it.length; $('#legend').innerHTML = it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join(''); if (LES) LES.refresh(); drawCharts(true); dirty = true; lastUi = 0;
}
function buildInfo() { $('#specs').innerHTML = [['Obstacle-free sector, limited sector', '≥ 210°, ≤ 150°'], ['Falling gradient below the deck', '5 : 1 over ≥ 180°'], ['Deck edge, obstacles with one engine', '15 ft, 35 ft'], ['Lowest MDH of a radar approach', '200 ft day, 300 ft night'], ['Decision range of a radar approach', '≥ 0.75 NM'], ['Wind limit at the helideck', '60 kt with gusts'], ['Survival suit', 'sea below +10 °C, or at night'], ['H145 (D-3): D-value, maximum mass', '13.54 m, 3,800 kg']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Welt je Bild ---------- */
function worldStep(dt) {
  const t = S.hand ? S.t : S.t; sicht(); shipPlace(); twPlace(dt); FLAMM.step(performance.now() / 1000); SOCK.step(performance.now() / 1000); if (S.kind === 'park') { PAX.forEach((m, i) => m.pose(i === 1 ? HALT.schau : HALT.steh)); }
  const vis = siteOf(); HLO.forEach((m, i) => { const w = !['app', 'faf', 'mdh', 'offs', 'vis', 'hold', 'commit', 'oland'].includes(S.h && S.h.ph); m.pose(w ? HALT.steh : i ? HALT.schau : HALT.steh); }); if (vis === 'aft') CREW.forEach((m, i) => m.pose(S.react === 'hi' ? HALT.zieh : HALT.schau)); CU.G.visible = !(S.kind === 'ara' && S.vis < 5);
}
function dwStep() { const h = S.h, y = HP0.y, k = S.kind === 'park' ? 0 : clamp(1 - (y - 6) / 34, 0, 1) * clamp(1 - Math.hypot(h.us, h.ul) / 14, 0, 1), onD = Math.hypot(h.s, h.l) < (FL.dR || 10) && siteOf() !== 'wtg' ? 0 : 1; seaU.uDw.value.set(HP0.x, HP0.z, 6 + Math.max(0, y) * 0.35, k * onD); }

/* ---------- Grösse und Schleife ---------- */
function resizePx() { PX.k = 2 * Math.tan(camera.fov * DEG / 2) / Math.max(1, stage.clientHeight); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); resizePx(); dirty = true; drawCharts(true); }
window.addEventListener('resize', resize);
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
let last = performance.now(), lastUi = 0;
function render(now, dt) {
  worldStep((dt || 0) * S.rate); placeHeli((dt || 0) * (S.t >= flEnd() - 0.01 && !S.hand ? 1 : S.rate));
  if (tw) { const c = camPose(S.view), u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, a = anchorP(); camera.position.lerpVectors(tw.p0.clone().add(a), c.p, e); controls.target.lerpVectors(tw.t0.clone().add(a), c.t, e); camera.lookAt(controls.target); lastAnchor = a; if (u >= 1) tw = null; } else { followCam(); if (!inCab(S.view)) controls.update(); }
  const cp = camera.position; if (!inCab(S.view) && cp.y < 3) { cp.y = 3; camera.lookAt(controls.target); }
  const map = S.kind === 'ara' && S.view === 'top'; if (map) { scene.fog.density = 0.00002; seaU.uFogD.value = 0.00002; }
  const nr = S.view === 'pilot' || S.view === 'hoist' ? 0.08 : clamp(cp.distanceTo(controls.target) * 0.03, 0.15, 12); if (Math.abs(nr - camera.near) > camera.near * 0.15) { camera.near = nr; camera.updateProjectionMatrix(); }
  sunAt(S.kind === 'park' ? controls.target : HP0, S.view === 'top' || S.zoom > 1.4 ? 90 : S.h.h > 60 ? 160 : 46); sky.position.copy(cp); seaStep(S.kind === 'park' || S.hand ? now / 1000 : S.t); dwStep(); zeichenStep(now / 1000); CU.step();
  renderer.render(scene, camera); updLabels(); updCall(now);
}
function tick(now) { if (!window.OFFS_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) advance(dt); else heliUpdate(); render(now, S.play ? dt : 0); ui(now); }
function ui(now) { if (now - lastUi < 110) return; lastUi = now; const hh = hudHtml(); if (hudB._h !== hh) { hudB._h = hh; hudB.innerHTML = hh; } const ts = $('#tSl'); if (document.activeElement !== ts || S.play) ts.value = S.t; if (LES && LES.current >= 0) lesAfter(); drawCharts(); }

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; }); controls.maxDistance = 9000; camera.far = 90000;
camera.up.set(0, 1, 0); setKind('ldg', { from: ['C', -16] }); curFlight(); startAt(t0Of()); buildLessons(); buildInfo(); buildPractice(); applyTheme();
Rahmen.init({ onTab: n => { if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (S.quiz) { quizOff(); re(); } else if (n === 'lessons' && S.hand) { handOff(); S.from = FROM0(); re('over'); } dirty = true; }, onLayout: resize });
if (LES.current < 0) { startAt(t0Of()); go('over', true); }
syncUi(); resize(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
