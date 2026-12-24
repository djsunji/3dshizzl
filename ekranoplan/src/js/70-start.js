// Start: Fahrt abspielen, Ansagen, Kameras, Werte oben rechts, Menü «Explore», selbst fliegen, Grösse, Bildschleife.
/* ---------- Ablauf und Ansagen ---------- */
let EV = [], evI = 0, callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4200); }
function mkEvents() {
  const F = FL, E = F.ev, L = [], add = (t, ...m) => { if (t !== undefined && t !== null) L.push([t, ...m]); };
  switch (S.kind) {
    case 'gust': add(3, 'amber', S.down ? 'Gust from above' : 'Gust from below', 'Controls held still'); if (F.res === 'ok') add(11, 'green', 'Back at its height', 'By itself'); add(E.lost, 'red', 'No way back', 'Nose up, out of ground effect'); add(E.hit, 'red', 'Hits the water', ''); break;
    case 'rise': add(3, 'amber', 'The pilot pulls', 'And holds the elevator'); if (F.res === 'ok') add(14, 'green', 'A little higher', 'The height settles again'); add(E.lost, 'red', 'Out of ground effect', 'The height no longer holds itself'); break;
    case 'turn': add(3, 'blue', 'Roll into the turn', S.bank + '° of bank'); if (E.tip) add(E.tip, 'red', 'Wing tip in the water', 'Too low for this bank'); else add(9, 'green', 'Tip clear of the water', 'Turn radius ' + (R.radius(S.V, S.bank) / 1000).toFixed(1) + ' km'); break;
    case 'hop': add(5, 'blue', 'Climb', 'Out of ground effect'); add(14, 'amber', 'Over the ship', 'More drag, more thrust'); add(18, 'blue', 'Back down', ''); add(34, 'green', 'In ground effect again', ''); break;
    case 'off': add(1, 'blue', S.blow ? 'Full thrust, nozzles down' : 'Full thrust', S.blow ? 'Blowing under the wing' : 'Nozzles straight back'); add(E.hump, 'amber', 'The hump', 'Peak of the water drag'); add(E.lift, 'green', 'Lift-off', kmh(R.at(F, E.lift || 0).V)); if (E.lift) add(E.lift + 9, 'blue', 'Flaps up', 'Accelerating in ground effect'); break;
    case 'land': add(3, 'blue', 'Thrust to idle', 'It floats for a long time'); add(E.ski, 'blue', 'Hydro-ski down', ''); add(E.touch, 'green', 'Touchdown', kmh(R.at(F, E.touch || 0).V)); break;
    case 'wave': if (E.slam !== undefined) add(E.slam, 'red', 'The hull hits a crest', 'Too low for these waves'); else add(3, 'green', 'Above the crests', ''); break;
  }
  return L;
}
flHook = () => { EV = mkEvents().sort((a, b) => a[0] - b[0]); setEv(); };
const setEv = () => { evI = EV.findIndex(e => e[0] >= S.t - 0.01); if (evI < 0) evI = EV.length; }, flEnd = () => FL && S.kind !== 'hold' ? FL.last : 1e9;
let HK = '', HS0 = null;
function update() {
  if (S.hand) return; if (S.kind === 'hold') { const k = [S.h.toFixed(2), S.V, S.fl, S.tail, S.m].join(); if (k !== HK) { HK = k; HS0 = holdState(); } S.s = Object.assign({}, HS0, { X: S.X || 0 }); return; }
  curFlight(); S.t = clamp(S.t, 0, flEnd()); S.s = R.at(FL, S.t);
}
function startAt(t) { curFlight(); S.t = S.kind === 'hold' ? 0 : clamp(t, 0, flEnd()); S.end = 0; callT = 0; setEv(); S.skiU = 0; update(); if (S.kind !== 'hold') S.skiU = S.s.ski > 0.5 ? 1 : 0; lastPsi = null; }
// Beginn: Sekunde oder ['lift', −8] (Zeitpunkt aus der Fahrt)
const tOf = f => typeof f === 'number' ? f : Math.max(0, (FL.ev[f[0]] || 0) + f[1]), t0Of = () => { curFlight(); return S.kind === 'hold' ? 0 : tOf(S.from); };
function advance(dt) {
  if (S.hand) { handStep(dt); return; } if (S.gleit !== null) { const d = S.gleit - S.h, v = Math.max(0.6, Math.abs(d) * 1.6) * dt; if (Math.abs(d) <= v) { S.h = S.gleit; S.gleit = null; syncUi(); } else S.h += Math.sign(d) * v; }
  if (S.kind === 'hold') { S.X = (S.X || 0) + S.V * dt * S.rate; S.t += dt * S.rate; update(); return; }
  if (S.t >= flEnd() - 0.01) { S.end = (S.end || 0) + dt; if (S.end > 3 && !S.ask) startAt(t0Of()); return; }
  S.end = 0; S.t = Math.min(flEnd(), S.t + dt * S.rate); update(); while (evI < EV.length && EV[evI][0] <= S.t) { const e = EV[evI++]; if (!S.ask) say(e[1], e[2], e[3]); }
  if (S.ask && S.t >= S.ask.t) askNow();
}

/* ---------- Kameras: Blickwinkel zählen vom Bug aus nach rechts und drehen mit dem Kurs mit ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['side', 'Side', 'Side'], ['front', 'Front', 'Front'], ['chase', 'Behind', 'Behind'], ['top', 'Top', 'Top'], ['bridge', 'On board', 'Board'], ['tip', 'Wing tip', 'Tip']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
const phone = () => matchMedia('(max-width:820px)').matches, inCab = v => v === 'bridge' || v === 'tip';
const FOV = 38, tanF = Math.tan(FOV * DEG / 2), BOX = { over: [43, 42, 13, 0.4], side: [47, 90, 3.2, 0.12], front: [31, 3, 5, 0.5], chase: [50, 166, 10, 0.4], top: [48, 90, 80, 0.12] };   // halbe Breite m, Winkel, Höhenwinkel, Anteil der Wertekarte
function anchorP() { const s = S.s, w = s.y - s.hw; return V(0, S.hand ? s.y + 6 : S.kind === 'hop' ? w + 6 + (s.y - w) * 0.62 : S.kind === 'rise' || S.kind === 'gust' ? w + 6 + (s.y - w) * 0.75 : s.y + 6, 0); }
function shift(c, f) {   // Bildmitte neben die Wertekarte, am Handy darunter
  if (phone()) { const h = $('#hud'); if (!h || getComputedStyle(h).display === 'none') return c; const d = V(0, h.offsetHeight * 0.3 * c.p.distanceTo(c.t) * PX.k, 0); return { t: c.t.clone().add(d), p: c.p.clone().add(d) }; }
  const hud = $('#hud'), hw = !phone() && hud && getComputedStyle(hud).display !== 'none' ? hud.offsetWidth * f : 0; if (!hw) return c; const k = c.p.distanceTo(c.t) * PX.k, rt = c.t.clone().sub(c.p).normalize().cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) return c; rt.normalize().multiplyScalar(hw / 2 * k); return { t: c.t.clone().add(rt), p: c.p.clone().add(rt) };
}
function camPose(id) {
  const s = S.s, psi = s.psi || 0; if (id === 'bridge') { return { p: bodyW(26, 0, 15.6), t: BODY.localToWorld(V(26, 4.6, 0)), q: true }; } if (id === 'tip') { const w = s.y - s.hw, p = bodyW(57, 28.5, 4.2); p.y = Math.max(p.y, w + 1.6); return { p, t: bodyW(29, 17.5, 2.6), q: false }; }
  const B = BOX[id], as = Math.max(0.5, camera.aspect), D = B[0] * S.zoom / (tanF * clamp(as, 0.62, 1.55)) * (as < 0.8 ? 0.92 : 1), a = psi + (S.hand && id === 'chase' ? 177 : B[1]) * DEG, e = (S.hand && id === 'chase' ? 13 : B[2]) * DEG, t = anchorP(); if (id === 'chase') t.add(V(Math.cos(psi) * 6, 0, Math.sin(psi) * 6)); if (id === 'top') { t.y -= 4; const q = { t, p: t.clone().add(V(-Math.sin(psi) * D * 0.12, D, Math.cos(psi) * D * 0.12)) }; return phone() ? q : shift(q, B[3]); }
  return shift({ t, p: t.clone().add(V(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)).multiplyScalar(D)) }, B[3]);
}
let tw = null, lastA = null, lastPsi = null;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function go(id, instant) {
  const c0 = inCab(S.view); S.view = id; camUser = false; const cab = inCab(id); controls.enabled = !cab; update(); poseLun(S.s, performance.now() / 1000, 0); SHIP.updateMatrixWorld(true); const f = id === 'bridge' ? 58 : id === 'tip' ? 56 : FOV; if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); resizePx(); }
  const c = camPose(id); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); const an = anchorP(); lastA = an; lastPsi = S.s.psi || 0; if (instant || cab || c0 || matchMedia('(prefers-reduced-motion: reduce)').matches) { setCam(c); if (!cab) controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone().sub(an), t0: controls.target.clone().sub(an), s: performance.now(), d: 1000 }; dirty = true;
}
const _up = V(0, 1, 0);
function setCam(c) { camera.position.copy(c.p); controls.target.copy(c.t); if (c.q) camera.up.copy(_up.set(0, 1, 0).applyQuaternion(SHIP.quaternion)); else camera.up.set(0, 1, 0); camera.lookAt(c.t); camera.up.set(0, 1, 0); }
const _y = V(0, 1, 0);
function followCam() {
  const an = anchorP(), psi = S.s.psi || 0; if (inCab(S.view)) { setCam(camPose(S.view)); lastA = an; lastPsi = psi; return; } if (!lastA) lastA = an; if (lastPsi === null) lastPsi = psi; const d = an.clone().sub(lastA), r = -(psi - lastPsi); lastA = an; lastPsi = psi; if (d.length() > 80) { setCam(camPose(S.view)); return; }
  for (const p of [camera.position, controls.target]) { p.add(d); if (r) p.sub(an).applyAxisAngle(_y, r).add(an); }
}

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`, bar = (n, u, cls, txt) => `<div class="tq ${cls || ''}"><span>${n}</span><i><u style="width:${(clamp(u, 0, 1) * 100).toFixed(1)}%"></u></i><b>${txt}</b></div>`;
function hudHtml() {
  const s = S.s, W = S.m * R.G, sea = S.kind === 'off' || S.kind === 'land', k = v => Math.round(v * 100) + '%'; let t = '', b = '';
  t += row('Height', s.hw < 0 ? 'in the water' : (s.hw < 20 ? s.hw.toFixed(1) : fmt(s.hw)) + ' m', !sea && (s.hw < 0.3 || (s.hw > 6 && S.hand)) ? 'bad' : 'ok') + row('Speed', kmh(s.V)); if (S.hand) t += row('Bank', Math.abs(Math.round((s.phi || 0) / DEG)) + '°', Math.abs((s.phi || 0) / DEG) > R.maxBank(Math.max(0, s.hw)) - 1.5 ? 'bad' : 'ok'); t += row('Drag', Math.round((s.D + s.Dw) / 5000) * 5 + ' kN'); if (s.V > 60 && s.Fw < W * 0.02) t += row('Lift ÷ drag', s.LD.toFixed(1)); if (s.V > 25) t += row('Angle of attack', f1(s.al) + '°', s.al > 9 ? 'bad' : 'ok', true); if (S.kind === 'turn') t += row('Bank', Math.round(Math.abs(s.phi) / DEG) + '°', s.tip > 0 ? 'bad' : 'ok');
  const th = s.T / R.thrust(1, s.V); b = bar('Thrust', th, th > 0.97 ? 'hi' : '', k(th)); if (sea) b = bar('Water', s.Fw / W, '', k(clamp(s.Fw / W, 0, 1))) + (S.blow || S.kind === 'land' ? bar('Blown', s.Pk / W, 'hi', k(clamp(s.Pk / W, 0, 1))) : '') + bar('Wing', s.L / W, '', k(clamp(s.L / W, 0, 1))); return '<table>' + t + '</table><div class="tqs">' + b + '</div>';
}
const hudB = $('#hudB'), callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; if (k) $('#hint').classList.add('gone'); callEl.innerHTML = k ? `<b>${k.s}</b>${k.b ? `<small>${k.b}</small>` : ''}` : ''; }
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menü «Explore» ---------- */
const KN = { hold: ['Steady flight', 'Choose the height'], gust: ['Gust', 'Controls held still'], rise: ['Pull up', 'Out of ground effect'], turn: ['Turn', 'Wing tip and water'], hop: ['Hop over a ship', 'And back down'], wave: ['Waves', 'Up to 4 m'], off: ['Take-off', 'Over the hump'], land: ['Landing', 'With the hydro-ski'] };
const KV = { hold: 'side', gust: 'side', rise: 'side', turn: 'chase', hop: 'side', wave: 'side', off: 'side', land: 'side' }, KZ = { hop: 1.5, rise: 1.2 }, KFROM = { gust: 1, rise: 1, turn: 2, hop: 3, off: 2, land: 0, wave: 0, hold: 0 }, KCH = { hold: 'ld', gust: 'hist', rise: 'hist', turn: 'bank', hop: 'hist', wave: 'hist', off: 'off', land: 'hist' };
$('#kindPick').innerHTML = Object.entries(KN).map(([k, [a, b]]) => `<button type="button" data-k="${k}">${a}<small>${b}</small></button>`).join('');
const re = v => { handOff(); FL_KEY = ''; curFlight(); startAt(t0Of()); S.play = true; go(v || S.view); syncUi(); };
function setNight(n) { if (S.night === n) return; S.night = n; applyTheme(); }
function setKind(k, o) { handOff(); Object.assign(S, DEF, { dim: null, dq: 0, chk: null, gleit: null }, o || {}, { kind: k, night: S.night }); setNight(!!(o && o.night)); if (k !== 'hold') FL_KEY = ''; HK = ''; callT = 0; lastA = null; }
$$('#kindPick [data-k]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.k, keep = { flow: S.flow, press: S.press, force: S.force, foc: S.foc }; setKind(k, Object.assign(keep, { from: KFROM[k], zoom: KZ[k] || 1, dim: k === 'turn' ? 'tip' : null })); re(KV[k]); }));
// Regler: Höhe in feinen Schritten unten, groben oben (0 … 100 → 0.5 … 200 m)
const h2x = h => Math.log(h / 0.5) / Math.log(400) * 100, x2h = x => { const h = 0.5 * Math.pow(400, x / 100); return h < 5 ? Math.round(h * 10) / 10 : Math.round(h); };
const sl = (id, f, ev) => $(id).addEventListener(ev || 'input', e => { f(e.target.type === 'checkbox' ? (e.target.checked ? 1 : 0) : +e.target.value); if (S.hand) { syncUi(); return; } const t = S.t; curFlight(); S.t = Math.min(t, flEnd()); setEv(); update(); syncUi(); });
const HMAX = { gust: 5, rise: 5, turn: 14, hop: 5, wave: 9, land: 5 };
sl('#hSl', v => { S.gleit = null; S.h = Math.min(x2h(v), HMAX[S.kind] || 200); }); sl('#bSl', v => { S.bank = v; }); sl('#wSl', v => { S.hs = v; }); sl('#w2Sl', v => { S.hs = v; }); sl('#mSl', v => { S.m = v; });
for (const [id, k] of [['#blowSw', 'blow'], ['#tailSw', 'tail'], ['#plateSw', 'plate'], ['#flowSw', 'flow'], ['#pressSw', 'press'], ['#forceSw', 'force'], ['#focSw', 'foc']]) sl(id, v => { S[k] = v; }, 'change');
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.ask && S.ask.on) return; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
const RATES = [0.25, 0.5, 1, 2, 4]; $('#rateBtn').addEventListener('click', () => { S.rate = RATES[(RATES.indexOf(S.rate) + 1) % RATES.length]; syncUi(); });
$('#tSl').addEventListener('input', e => { S.play = false; S.t = +e.target.value; S.end = 0; callT = 0; update(); setEv(); syncUi(); });

/* ---------- Selbst fliegen ---------- */
const KEYS = { w: 'tu', s: 'td', ArrowUp: 'dn', ArrowDown: 'up', ArrowLeft: 'l', ArrowRight: 'r' }, HIN = { k: {}, sx: 0, sy: 0 }; let H = null, handH = [], handEnd = null;
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
  if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (S.hand && k) { HIN.k[k] = 1; e.preventDefault(); e.stopPropagation(); }
}, true);
document.addEventListener('keyup', e => { const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k) HIN.k[k] = 0; }, true); window.addEventListener('blur', () => { HIN.k = {}; });
const SHIPD = 4200;                                                       // Abstand der Schiffe auf dem Kurs (m)
function handOn() {
  quizOff(); const hs = S.hand || S.kind === 'wave' ? S.hs : 0.5; setKind('hold', { hs, zoom: 1.1 }); const t = R.trim(2.5, 125); H = { s: { t: 0, X: 0, Z: 0, y: 2.5, vy: 0, V: 125, q: 0, th: t.al * DEG, psi: 0, phi: 0, fl: 0, bl: 0, de: t.de, ski: 0, lev: t.D / LUN.T / (1 - 0.0016 * 125) }, c: { tail: 1, m: LUN.m }, hc: 2.5, de0: t.de, acc: 0, ships: 0, in: 0, tot: 0, vor: 0, next: { X: 2600, Z: 0 } };
  S.hand = true; S.play = true; S.rate = 1; S.t = 0; handH = []; handEnd = null; Object.assign(HIN, { k: {}, sx: 0, sy: 0 }); document.body.classList.add('hand-on'); handStep(0.03); go('chase', true); syncUi(); say('blue', 'You have control', 'Stay between 1 and 5 m, keep clear of the ships', 6000);
}
function handOff() { if (!S.hand) return; S.hand = false; H = null; HK = ''; S.X = 0; document.body.classList.remove('hand-on'); controls.enabled = true; }
function ende(c, a, b) { handEnd = { a }; say(c, a, b, 1e6); syncUi(); }
function handStep(dt) {
  if (handEnd) return; const s = H.s, c = H.c, K_ = HIN.k, auto = $('#autoSw').checked, st = 0.02; H.acc += Math.min(0.1, dt); const x = clamp((K_.r ? 1 : 0) - (K_.l ? 1 : 0) + HIN.sx, -1, 1), y = clamp((K_.up ? 1 : 0) - (K_.dn ? 1 : 0) + HIN.sy, -1, 1), lv = (K_.tu ? 1 : 0) - (K_.td ? 1 : 0); let f = null;
  while (H.acc >= st) {
    H.acc -= st; c.sea = S.hs ? R.swell(s.X, s.Z, s.t, S.hs) : 0; s.phi += clamp(x * 16 * DEG - s.phi, -7 * DEG * st, 7 * DEG * st);
    if (auto) { H.hc = clamp(H.hc + y * (H.hc > 6 ? 9 : 3.5) * st, 0.6, 45); if (!y && H.hc < 6) H.hc += (2.5 - H.hc) * 0.25 * st; const l = s.lev; R.pilot(s, c, H.hc, 125, st, { up: 14, vz: 9, dn: 5, th: 10 }); if (lv || H.thr) { s.lev = l; H.thr = true; } } else { const t = R.trim(2.5, 125, { n: 1 / Math.cos(s.phi) }); s.de = clamp(s.de + clamp(t.de + y * 3.2 - s.de, -14 * st, 14 * st), -16, 16); }
    if (lv) { s.lev = clamp(s.lev + lv * 0.3 * st, 0.02, 1); H.thr = true; } f = R.step(s, c, st); H.tot += st; if (f.hw > 0.8 && f.hw < 5.2) H.in += st;
    const n = H.next, dx = n.X - s.X, dz = n.Z - s.Z, ax = Math.cos(s.psi), az = Math.sin(s.psi), a = dx * ax + dz * az, q = -dx * az + dz * ax; if (Math.abs(a) < 36 && Math.abs(q) < 66 && s.y < 25) { ende('red', 'Collision with the ship', 'Turn earlier or climb over it'); break; } if (a < -120) { H.ships++; say('green', s.y > 20 ? 'Hopped over it' : 'Kept clear', H.ships + (H.ships > 1 ? ' ships passed' : ' ship passed'), 3500); H.next = { X: s.X + ax * SHIPD - az * (Math.random() - 0.5) * 120, Z: s.Z + az * SHIPD + ax * (Math.random() - 0.5) * 120 }; H.warn = 0; } if (a < 2000 && !H.warn) { H.warn = 1; say('amber', 'Cargo ship ahead', 'About 15 seconds', 4000); }
    if (f.tip > 0.05) { ende('red', 'Wing tip in the water', 'Too much bank at this height'); break; } if (f.hw < -0.25) { ende('red', 'Into the water', s.V > 95 ? 'Far too fast for a landing' : 'Too slow to fly'); break; } if (f.al > 14 || s.y > 75) { ende('red', 'Lost ground effect', 'Nose too high'); break; }
  }
  if (!f) { f = R.derive(s, c); } S.t = s.t; S.X = s.X; S.Z = s.Z; S.s = Object.assign({}, s, { tip: f.tip, sk: 0, al: f.al, L: f.L, D: f.D, T: f.T, Pk: 0, Fw: Math.max(0, f.Fw), Dw: f.Dw, LD: f.LD, CDi: f.CDi, hw: f.hw, gust: 0 }); if (!handH.length || s.t - handH[handH.length - 1][0] > 0.25) { handH.push([s.t, Math.max(0, f.hw)]); if (handH.length > 400) handH.splice(0, 100); }
}
$('#handBtn').addEventListener('click', () => { if (S.hand && !handEnd) { handOff(); setKind('hold', {}); re('over'); } else handOn(); }); $('#handX').addEventListener('click', () => { if (handEnd) { handOn(); return; } handOff(); setKind('hold', {}); re('over'); }); $('#autoSw').addEventListener('change', () => { if (H) { H.hc = clamp(H.s.y, 0.6, 45); H.thr = false; } syncUi(); });
{ const e = $('#stR'), k = e.querySelector('i'); let pid = null; const mv = ev => { const r = e.getBoundingClientRect(), q = r.width / 2; let x = (ev.clientX - r.left - q) / (q * 0.75), y = (ev.clientY - r.top - q) / (q * 0.75); const l = Math.max(1, Math.hypot(x, y)); x /= l; y /= l; HIN.sx = Math.abs(x) < 0.08 ? 0 : x; HIN.sy = Math.abs(y) < 0.08 ? 0 : y; k.style.transform = `translate(${x * q * 0.6}px,${y * q * 0.6}px)`; }; e.addEventListener('pointerdown', ev => { pid = ev.pointerId; e.setPointerCapture(pid); mv(ev); ev.preventDefault(); }); e.addEventListener('pointermove', ev => { if (ev.pointerId === pid) mv(ev); }); const up = ev => { if (ev.pointerId !== pid) return; pid = null; HIN.sx = HIN.sy = 0; k.style.transform = ''; }; e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up); }
{ const e = $('#levB'); let pid = null; const mv = ev => { const r = e.getBoundingClientRect(); if (H) { H.s.lev = clamp(1 - (ev.clientY - r.top - 18) / (r.height - 36), 0.02, 1); H.thr = true; } }; e.addEventListener('pointerdown', ev => { pid = ev.pointerId; e.setPointerCapture(pid); mv(ev); ev.preventDefault(); }); e.addEventListener('pointermove', ev => { if (ev.pointerId === pid) mv(ev); }); for (const n of ['pointerup', 'pointercancel']) e.addEventListener(n, () => { pid = null; }); }
function levUi() { if (!H) return; const e = $('#levB'), i = e.querySelector('i'); i.style.top = 5 + (1 - H.s.lev) * (e.clientHeight - 38) + 'px'; $('#levO').textContent = Math.round(H.s.lev * 100) + '%'; }

/* ---------- Tabellen und Anzeigen ---------- */
const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`;
function expTable() {
  if (S.kind === 'hold') { const h = S.gleit === null ? S.h : S.gleit, t = R.trim(h, S.V, { tail: 1, m: S.m }), f = R.foci(Math.max(0.3, h), t.al, 0, S.tail), ok = f.xh !== null && f.xh < f.xa; return tr('Height in chords, in spans', (h / LUN.c).toFixed(2) + ', ' + (h / LUN.b).toFixed(2)) + tr('Lift ÷ drag', t.LD.toFixed(1)) + tr('Thrust needed', Math.round(t.D / 1000) + ' kN') + tr('Height holds itself', ok && h < 30 ? 'yes' : 'no', ok && h < 30 ? 'good' : 'bad'); }
  const F = FL, E = F.ev; switch (S.kind) {
    case 'gust': case 'rise': return tr('Highest point', Math.max(...F.y).toFixed(1) + ' m') + tr('Result', F.res === 'ok' ? 'height holds' : F.res === 'up' ? 'climbs away' : 'hits the water', F.res === 'ok' ? 'good' : 'bad'); case 'turn': return tr('Largest bank at this height', R.maxBank(S.h).toFixed(1) + '°', S.bank < R.maxBank(S.h) ? 'good' : 'bad') + tr('Turn radius', (R.radius(S.V, S.bank) / 1000).toFixed(1) + ' km');
    case 'hop': return tr('Highest point', Math.round(Math.max(...F.y)) + ' m') + tr('Largest drag', Math.round(Math.max(...F.D) / 1000) + ' kN'); case 'wave': return tr('Smallest gap to the water', Math.max(0, Math.min(...F.hw)).toFixed(1) + ' m', Math.min(...F.hw) > 0.3 ? 'good' : 'bad'); case 'off': return tr('Lift-off after', E.lift ? Math.round(E.lift) + ' s' : 'no lift-off', E.lift ? 'good' : 'bad') + (E.lift ? tr('Lift-off speed', kmh(R.at(F, E.lift).V)) + tr('Distance on the water', (R.at(F, E.lift).X / 1000).toFixed(1) + ' km') : ''); case 'land': return tr('Touchdown speed', E.touch ? kmh(R.at(F, E.touch).V) : '') + tr('Floating distance', E.touch ? (R.at(F, E.touch).X / 1000).toFixed(1) + ' km' : '');
  } return '';
}
const handTable = () => tr('Ships passed', H ? H.ships : 0) + tr('Time between 1 and 5 m', H && H.tot > 1 ? Math.round(H.in / H.tot * 100) + '%' : 'not started');
function legendItems() { const L = []; if (S.flow > 1) L.push('<span class="grad">down <u style="--g:linear-gradient(90deg,#0b3fd6,#3f8dff,#eef4f8,#ff8a2a,#e01224)"></u> up</span>'); else if (S.flow) L.push('<span class="grad">fast <u style="--g:linear-gradient(90deg,#0b3fd6,#3f8dff,#eef4f8,#ff8a2a,#e01224)"></u> slow air</span>'); if (S.press) L.push('<span class="grad">small <u style="--g:linear-gradient(90deg,#eef4f8,#ff8a2a,#e01224)"></u> large lift</span>'); if (S.force) L.push('<span>Drag and thrust: 5 × longer</span>'); return L; }
function syncUi() {
  curFlight(); const press = (sel, at, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', b.dataset[at] === String(v))); STAB.visible = !!S.tail; PLATES.visible = !!S.plate; press('#kindPick [data-k]', 'k', S.hand ? '' : S.kind); press('#camSeg [data-v]', 'v', S.view); $$('[data-for]').forEach(e => { e.hidden = !e.dataset.for.split(' ').includes(S.kind); });
  const h = S.gleit === null ? S.h : S.gleit; $('#hSl').value = h2x(h); $('#hSl').max = Math.round(h2x(HMAX[S.kind] || 200)); setOut('#hOut', (h < 5 ? h.toFixed(1) : Math.round(h)) + ' m'); $('#bSl').value = S.bank; setOut('#bOut', S.bank + '°'); $('#wSl').value = $('#w2Sl').value = S.hs; setOut('#wOut', S.hs.toFixed(1) + ' m'); setOut('#w2Out', S.hs ? S.hs.toFixed(1) + ' m' : 'flat'); $('#mSl').value = S.m; setOut('#mOut', Math.round(S.m / 1000) + ' t'); for (const [id, k] of [['#blowSw', 'blow'], ['#tailSw', 'tail'], ['#plateSw', 'plate'], ['#flowSw', 'flow'], ['#pressSw', 'press'], ['#forceSw', 'force'], ['#focSw', 'foc']]) $(id).checked = !!S[k];
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate); const lauf = S.kind !== 'hold' && !S.hand; if (lauf) $('#tSl').max = flEnd().toFixed(2); $('#tSl').style.display = lauf ? '' : 'none';
  $('#handBtn').textContent = S.hand ? handEnd ? 'Try again' : 'Stop' : 'Fly it yourself'; $('#handX').textContent = handEnd ? 'Try again' : 'Stop'; $('#stT').textContent = $('#autoSw').checked ? 'Height and bank' : 'Elevator and bank'; setOut('#hudT', 'Lun · ' + (S.hand ? 'you fly' : KN[S.kind][0].toLowerCase())); setOut('#expTbl', expTable()); setOut('#handTbl', handTable()); $('#expCh').dataset.ch = S.kind === 'hold' && S.foc ? 'foci' : KCH[S.kind];
  const it = legendItems(); $('#legend').hidden = !it.length; $('#legend').innerHTML = it.join(''); if (LES) LES.refresh(); drawCharts(true); dirty = true; lastUi = 0;
}
function buildInfo() { $('#specs').innerHTML = [['Length, span, height', '73.8 m, 44 m, 19.2 m'], ['Wing area, aspect ratio', '550 m², 3.5'], ['Largest mass', '380 t'], ['Engines', '8 × 127 kN'], ['Cruise, top speed', '450 km/h, 550 km/h'], ['Working height', '1 to 5 m'], ['Waves', 'up to 3 m'], ['Range', '2,000 km'], ['Crew', '15']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Welt je Bild ---------- */
function frachter(s) {
  let on = false; if (S.hand) { const n = H.next; FRA.position.set(n.X - s.X, 0, n.Z - s.Z); if (!n.r) n.r = PI / 2 - (s.psi || 0); FRA.rotation.y = n.r; on = true; } else if (S.kind === 'hop') { FRA.position.set(R.at(FL, 14.4).X - s.X, 0, 0); FRA.rotation.y = PI / 2; on = true; } else if (S.ship) { FRA.position.set(((330 - s.X * 0.12 + 160) % 900 + 900) % 900 - 160, 0, -170); FRA.rotation.y = 0.45; on = true; } FRA.visible = on; if (on) FRA.position.y = seaY(FRA.position.x + s.X, FRA.position.z, S.t) * 0.25;
}
function worldStep(dt, now) {
  const s = S.s, t = S.t; poseLun(s, now, dt); SHIP.updateMatrixWorld(true); frachter(s); FRA.userData.lights.visible = S.night; bojStep(s, t); airStep(now); zeichenStep(s); gisStep(s, now); labelStep(s);
  CU.G.rotation.y = 0; CU.G.position.x = -(((s.X || 0) * 0.35) % 1500) + 0; CU.step(); seaStep(s, t);
}
/* ---------- Grösse und Schleife ---------- */
function resizePx() { PX.k = 2 * Math.tan(camera.fov * DEG / 2) / Math.max(1, stage.clientHeight); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); resizePx(); dirty = true; drawCharts(true); if (S.s && !tw && !camUser) setCam(camPose(S.view)); }
let camUser = false; window.addEventListener('resize', resize);
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
let last = performance.now(), lastUi = 0;
function render(now, dt) {
  worldStep((dt || 0) * S.rate, now / 1000);
  if (tw) { const c = camPose(S.view), u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, a = anchorP(); camera.position.lerpVectors(tw.p0.clone().add(a), c.p, e); controls.target.lerpVectors(tw.t0.clone().add(a), c.t, e); camera.lookAt(controls.target); lastA = a; lastPsi = S.s.psi || 0; if (u >= 1) tw = null; } else { followCam(); if (!inCab(S.view)) controls.update(); }
  const cp = camera.position, w = seaY(cp.x + (S.s.X || 0), cp.z + (S.s.Z || 0), S.t) + 1.1; if (cp.y < w) { cp.y = w; camera.lookAt(controls.target); } const nr = inCab(S.view) ? 0.2 : clamp(cp.distanceTo(controls.target) * 0.02, 0.3, 12); if (Math.abs(nr - camera.near) > camera.near * 0.15) { camera.near = nr; camera.updateProjectionMatrix(); }
  sunAt(SHIP.position, 62); sky.position.copy(cp); renderer.render(scene, camera); updLabels(); updCall(now);
}
function tick(now) { if (!window.EKR_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) advance(dt); else update(); render(now, S.play ? dt : 0); ui(now); }
function ui(now) { if (now - lastUi < 110) return; lastUi = now; const hh = hudHtml(); if (hudB._h !== hh) { hudB._h = hh; hudB.innerHTML = hh; } const ts = $('#tSl'); if (document.activeElement !== ts || S.play) ts.value = S.t; if (LES && LES.current >= 0) lesAfter(); if (S.hand) { levUi(); setOut('#handTbl', handTable()); } drawCharts(); }

/* ---------- Los ---------- */
themeHooks.push(() => drawCharts(true));
controls.addEventListener('start', () => { tw = null; camUser = true; }); controls.maxDistance = 2500; controls.minDistance = 12; camera.far = 90000; camera.updateProjectionMatrix();
setKind('hold', {}); update(); buildLessons(); buildInfo(); buildPractice(); applyTheme();
Rahmen.init({ onTab: n => { if (n === 'practice') { if (!S.quiz) newQuestion(); } else { if (S.quiz) { quizOff(); setKind('hold', {}); re('over'); } else if (n !== 'fly' && S.hand) { handOff(); setKind('hold', {}); re('over'); } } dirty = true; }, onLayout: resize });
if (LES.current < 0) { startAt(0); go('over', true); }
syncUi(); resize(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
