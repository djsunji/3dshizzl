// Start: Ablauf abspielen, Ansagen, Kameras, Werte oben rechts, Menü «Fly», selbst schweben, hell/dunkel, Grösse, Bildschleife.
/* ---------- Ablauf und Ansagen ---------- */
let EV = [], evI = 0, callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4200); }
const VON = d => ({ 0: 'from ahead', 90: 'from the right', '-90': 'from the left', 180: 'from behind' })[d] || '';
flHooks.push(() => {
  if (S.hand) return; const R = FL, M = R.M, o = R.o, L = [], K = REG[o.heli], n = o.heli === 'r44' ? 1 : o.lane, add = (t, ...m) => { if (t !== undefined && t !== null && t >= 0) L.push([t, ...m]); }, first = f => { const i = R.T.findIndex((t, j) => f(j, t)); return i < 0 ? null : R.T[i]; };
  if (o.dist === 'gust') add(T0G + 0.2, 'blue', 'Gust ' + VON(o.dir), o.amp + ' kt for 3 seconds'); if (o.dist === 'wind') add(0.6, 'blue', 'Wind ' + VON(o.dir), 'Rising to ' + o.amp + ' kt'); if (o.dist === 'turb') add(0.3, 'blue', 'Turbulence', 'Gusts up to ' + o.amp + ' kt');
  if (o.act === 'push') { add(M.act, 'blue', 'Stick against the spring', 'The reference stays'); add(M.rel, 'amber', 'Stick released', 'Back to the old attitude'); } if (o.act === 'ftr') { add(M.act, 'blue', 'Trim release pressed', 'The spring is free'); add(M.rel, 'green', 'Button released', 'The new attitude is held'); } if (o.act === 'beep') { add(M.act, 'blue', 'Beep to the right', 'The reference moves, hands off'); add(M.rel, 'green', 'Beep stopped', 'The new attitude is held'); }
  if (o.act === 'low') add(M.act, 'blue', o.ax === 3 ? 'Collective a little low' : 'The autopilot has the collective', o.ax === 3 ? 'The autopilot cannot move it' : 'Power stays where it must be'); if (o.act === 'turn') add(M.act, 'blue', 'New heading ' + h3(o.hdg * DEG), 'It banks and turns'); if (o.act === 'hovon') add(M.act, 'amber', 'Hover mode engaged', 'Selected heading ' + h3((o.hdg || 0) * DEG));
  if (o.fail === 'dead') add(M.fail, 'red', 'Autopilot off', 'No help from now on'); if (o.fail === 'hard') { add(M.fail, 'red', 'Actuator runs to its stop', n > 1 ? 'Channel 2 moves against it' : 'The nose pitches up'); if (n > 1) add(M.fail + 2.5, 'green', 'Hardly a movement', 'The second channel cancels it'); } add(M.catch, 'green', 'The pilot takes over', 'Hands on, attitude first');
  if (['sas', 'att', 'hov'].includes(o.mode) && o.fail === 'none') add(first(j => Math.abs(R.eb[j]) > 0.97 * K.lim[0] * n), 'amber', 'Actuator at its limit', 'No more help beyond this');
  if (o.ax === 3 && o.mode === 'cru' && o.act === 'low') { add(first(j => R.V[j] < ART[o.heli].vy * KTM * 0.6 && o.kt >= 40 || (o.kt < 40 && R.V[j] < 12)), 'amber', 'Speed is running down', 'ALT raises the nose'); add(first(j => R.h[j] < o.h0 - 12), 'red', 'It sinks', 'Nose up, but not enough power'); }
  if (o.mode === 'off') add(first((j, t) => t > 5 && Math.abs(R.th[j] - R.th[0]) > 9 * DEG), 'amber', 'The swing grows', 'Nobody stops it');
  if (o.mode === 'hand' && o.delay >= 0.5) add(first((j, t) => t > 5 && Math.abs(R.ph[j] - R.ph[0]) > 9 * DEG), 'amber', 'Too late', 'The corrections feed the swing');
  if (R.end === 'ground') add(R.tEnd - 0.02, 'red', 'Into the ground', 'It was never stopped'); else if (R.end === 'lost') add(R.tEnd - 0.02, 'red', 'Control lost', 'Beyond the normal attitudes');
  else if (o.fail === 'none' && o.act === 'none') add(Math.min(flEnd() - 3, 17), ...({ off: ['amber', 'Still not at rest', ''], hand: ['green', 'Held by hand', 'With constant work'], sas: ['blue', 'Damped, but it wanders', 'The pilot must bring it back'], att: ['green', 'Attitude as before', S.kt < 25 ? 'The place is not held' : ''], hov: ['green', 'Back over the spot', 'Hands off'], cru: ['green', 'Height, heading and speed held', ''] })[o.mode]);
  EV = L.sort((x, y) => x[0] - y[0]); setEv();
});
const setEv = () => { evI = EV.findIndex(e => e[0] >= S.t - 0.01); if (evI < 0) evI = EV.length; };
function heliUpdate() { if (S.hand) return; curFlight(); S.t = clamp(S.t, 0, flEnd()); Object.assign(S.h, stateAt(FL, S.t)); }
function startAt(t) { curFlight(); S.t = clamp(t, 0, flEnd()); S.hold = 0; callT = 0; setEv(); heliUpdate(); lastAnchor = null; if (S.view === 'wide') neu = true; }
const t0Of = () => { curFlight(); const f = S.from; return typeof f === 'number' ? f : Math.max(0, (FL.M[f[0]] || 0) + f[1]); };
function advance(dt) {
  if (S.hand) { handStep(dt); return; }
  if (S.t >= flEnd() - 0.01) { S.hold = (S.hold || 0) + dt; if (S.hold > 3.5 && !S.ask) startAt(t0Of()); return; }
  S.hold = 0; S.t = Math.min(flEnd(), S.t + dt * S.rate); heliUpdate(); while (evI < EV.length && EV[evI][0] <= S.t) { const e = EV[evI++]; say(e[1], e[2], e[3], 3400 / Math.min(1, S.rate)); }
  if (S.ask && S.t >= S.ask.t) askNow();
}

/* ---------- Kameras ---------- */
const VIEWS = [['side', 'Side', 'Side'], ['back', 'Back', 'Back'], ['top', 'Top', 'Top'], ['wide', 'Wide', 'Wide'], ['mech', 'Controls', 'Controls'], ['pilot', 'Pilot', 'Pilot']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
const phone = () => matchMedia('(max-width:820px)').matches, FOV = 38, tanF = Math.tan(FOV * DEG / 2);
let lastAnchor = null, lastR = 0, lastPs = 0, neu = false, tw = null;
// Weite Ansicht: Mitte und Halbmesser aller gezeigten Hubschrauber
function weit() { const P = [[HP0.x, HP0.y, HP0.z], ...VGL().map(([, R]) => { const h = stateAt(R, Math.min(S.t, R.tEnd)); return [h.x + X0(), h.h, h.y]; })]; if (S.kt < 25) P.push([0, 4, 0]); const c = [0, 1, 2].map(i => (Math.min(...P.map(p => p[i])) + Math.max(...P.map(p => p[i]))) / 2); return { c: V(...c), r: Math.max(11, Math.max(...P.map(p => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]))) + 8) }; }
// Bezugspunkt der Kamera: im Schweben steht sie, bis der Hubschrauber einige Meter wandert, im Vorwärtsflug fliegt sie mit
function anker() {
  if (S.view === 'wide') return weit().c; if (S.kt >= 25 && !S.hand) return HP0.clone(); if (cabV() || mechV()) return HP0.clone(); const z = lastAnchor || HP0, D = 3, dx = HP0.x - z.x, dz = HP0.z - z.z, d = Math.hypot(dx, dz), k = d > D ? (d - D) / d : 0, dy = HP0.y - z.y; return V(z.x + dx * k, z.y + (Math.abs(dy) > 1.5 ? dy - Math.sign(dy) * 1.5 : 0), z.z + dz * k);
}
function frame(c) {
  if (phone()) { // Handy: das Bild rutscht unter die Wertekarte, sonst verdeckt sie den Hubschrauber
    const e = $('#hud'); if (S.hand || !e || getComputedStyle(e).display === 'none' || c.q) return c; const d = c.p.distanceTo(c.t) * PX.k, f = c.t.clone().sub(c.p).normalize(), r = f.clone().cross(V(0, 1, 0)); if (r.lengthSq() < 0.001) r.set(0, 0, 1); r.normalize(); const o = r.clone().cross(f).multiplyScalar(d * 34).add(r.multiplyScalar(d * (S.view === 'top' || S.view === 'wide' ? 26 : 8))); return { t: c.t.clone().add(o), p: c.p.clone().add(o) };
  }
  const hud = $('#hud'), hw = !phone() && hud && getComputedStyle(hud).display !== 'none' ? hud.offsetWidth * 0.5 : 0; if (!hw) return c;
  const D = c.p.distanceTo(c.t), k = D * PX.k * 0.4, fw = c.t.clone().sub(c.p).normalize(), rt = fw.cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) rt.set(0, 0, 1); rt.normalize().multiplyScalar(hw / 2 * k); return { t: c.t.clone().add(rt), p: c.p.clone().add(rt) };
}
function camPose(id) {
  const as = Math.max(0.5, camera.aspect), kA = clamp(as, 0.62, 1.6), b = anker(), h = S.h, ps = S.kt >= 25 ? h.ps : 0, dreh = (x, y, z) => V(x * Math.cos(ps) - z * Math.sin(ps), y, x * Math.sin(ps) + z * Math.cos(ps));
  if (id === 'pilot') { const e = HDAT[S.heli].eye, n = as < 1 ? 14 : 11; return { p: bodyPt(e), t: bodyPt([e[0] + 20, e[1] - 20 * Math.tan(n * DEG), e[2] - 3]), q: true }; }
  if (id === 'mech') { const t = HP0.clone().add(V(0.1, -1.75, 7.2)), d = 2.75 / (tanF * clamp(as, 0.62, 1.32)) + 0.3; return { t, p: t.clone().add(V(0, 0.3, d)) }; }
  if (id === 'wide') { const w = weit(), D = w.r / (tanF * clamp(as, 0.7, 1.3)); return frame({ t: w.c, p: w.c.clone().add(S.kt < 25 ? V(-D * 0.35, D * 0.52, D * 0.78) : dreh(-D * 0.7, D * 0.35, D * 0.62)) }); }
  if (id === 'side') { const s = (S.heli === 'r44' ? 7.8 : 9) * S.zoom / (tanF * kA), q = b.clone().add(dreh(-1.2, 0.9, 0)); return frame({ t: q, p: q.clone().add(dreh(0, s * 0.09, s)) }); }
  if (id === 'top') { const d = (S.heli === 'r44' ? 8.4 : 9.6) * S.zoom / (tanF * clamp(as, 0.62, 1.7)), q = b.clone().add(V(-0.6, 0, 0)); return frame({ t: q, p: q.clone().add(V(-d * 0.03, d, 0)) }); }
  const D = 7 * S.zoom / (tanF * clamp(as, 0.62, 1.4)), q = b.clone().add(V(0, 0.8, 0)); return frame({ t: q, p: q.clone().add(dreh(-D, D * 0.12, D * 0.12)) });
}
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function go(id, instant) {
  const v0 = S.view, cab0 = v0 === 'pilot'; S.view = id; const cab = id === 'pilot'; controls.enabled = !cab; heliUpdate(); placeHeli(0); lastAnchor = null; const f = cab ? 66 : FOV; if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); resizePx(); } const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); document.body.classList.toggle('mech-on', id === 'mech'); lastAnchor = anker(); lastR = id === 'wide' ? weit().r : 0; lastPs = S.h.ps;
  if (instant || cab || cab0 || matchMedia('(prefers-reduced-motion: reduce)').matches) { setCam(c); if (!cab) controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone().sub(lastAnchor), t0: controls.target.clone().sub(lastAnchor), s: performance.now(), d: 1000 }; dirty = true;
}
const _up = V(0, 1, 0);
function setCam(c) { camera.position.copy(c.p); controls.target.copy(c.t); if (c.q) camera.up.copy(_up.set(0, 1, 0).applyQuaternion(makeHeli(S.heli).kipp.quaternion)); else camera.up.set(0, 1, 0); camera.lookAt(c.t); camera.up.set(0, 1, 0); }
function followCam() {
  if (S.view === 'pilot') { setCam(camPose(S.view)); return; } if (!lastAnchor || neu) { neu = false; lastAnchor = null; const a = anker(); setCam(camPose(S.view)); lastAnchor = a; lastPs = S.h.ps; lastR = S.view === 'wide' ? weit().r : 0; return; }
  const an = anker(), d = an.clone().sub(lastAnchor); lastAnchor = an; camera.position.add(d); controls.target.add(d); const o = camera.position.clone().sub(controls.target);
  if (S.view === 'wide') { const r = weit().r; if (lastR) o.multiplyScalar(r / lastR); lastR = r; camera.position.copy(controls.target).add(o); } else if (S.kt >= 25 && (S.view === 'side' || S.view === 'back')) { const w = S.h.ps - lastPs; o.applyAxisAngle(_yy, -w); camera.position.copy(controls.target).add(o); } lastPs = S.h.ps;
}

/* ---------- Werte oben rechts: Zahlen, künstlicher Horizont, Knüppel, schnelle Aktuatoren ---------- */
const row = (n, a, cls) => `<tr><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
function hudHtml() {
  const h = S.h, m = modeNow(), hov = S.kt < 25; let t = row('Help', S.hand || m !== 'cru' ? MNAME[m] : FL.o.ax + ' axes', m === 'off' && FL.o.fail === 'dead' ? 'bad' : 'ok');
  t += S.hand ? row('Inside 5 m', Math.round(HIN.drin || 0) + ' of ' + Math.round(Math.min(30, S.t)) + ' s') : hov ? row('Drift', fmt(Math.hypot(h.x, h.y)) + ' m') : row('Airspeed', Math.round(h.V / KTM) + ' kt', h.V < 25 * KTM ? 'bad' : 'ok'); t += row('Heading', h3(h.ps)) + `<tr class="mi"><td>Height</td><td>${fmt(Math.max(0, h.h - 1.2) / FTM)} ft</td></tr>`; return '<table>' + t + '</table>';
}
function hudBild() {
  const c = $('#hudC'), w = c.clientWidth; if (!w) return; const d = Math.min(2, devicePixelRatio || 1), H = Math.round(w * 0.43); if (c._w !== w || c._d !== d) { c._w = w; c._d = d; c.width = w * d; c.height = H * d; c.style.height = H + 'px'; }
  const g = c.getContext('2d'), h = S.h, q = CB(), r = H * 0.4, y0 = H * 0.42, x0 = r + 2, F = Math.max(8, w * 0.042); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, H);
  g.save(); g.beginPath(); g.arc(x0, y0, r, 0, TAU); g.clip(); g.translate(x0, y0); g.rotate(-h.ph); const p = h.th / DEG * r / 32; g.fillStyle = '#3d8fe0'; g.fillRect(-2 * r, -4 * r + p, 4 * r, 4 * r); g.fillStyle = '#8a5a30'; g.fillRect(-2 * r, p, 4 * r, 4 * r); g.strokeStyle = '#fff'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-2 * r, p); g.lineTo(2 * r, p); for (const a of [-20, -10, 10, 20]) { g.moveTo(-r * 0.25, p + a * r / 32); g.lineTo(r * 0.25, p + a * r / 32); } g.stroke(); g.restore(); g.strokeStyle = '#ffd21f'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x0 - r * 0.6, y0); g.lineTo(x0 - r * 0.2, y0); g.moveTo(x0 + r * 0.2, y0); g.lineTo(x0 + r * 0.6, y0); g.stroke();
  // Knüppel von oben: Punkt = Griff, Ring = Trimmlage
  const xs = w * 0.5, s = r, kx = s / 26; g.fillStyle = TH.bg; g.strokeStyle = TH.grid; g.lineWidth = 1; g.beginPath(); g.rect(xs - s, y0 - s, 2 * s, 2 * s); g.fill(); g.stroke(); g.beginPath(); g.moveTo(xs - s, y0); g.lineTo(xs + s, y0); g.moveTo(xs, y0 - s); g.lineTo(xs, y0 + s); g.stroke(); const px = a => clamp(a, -25, 25) * kx, pb = S.hand ? handPl(1) : h.plb, pa = S.hand ? handPl(2) : h.pla; g.strokeStyle = q.v; g.lineWidth = 1.8; g.beginPath(); g.arc(xs + px(h.sa - pa), y0 - px(h.sb - pb), 6, 0, TAU); g.stroke(); g.fillStyle = q.o; g.beginPath(); g.arc(xs + px(h.sa), y0 - px(h.sb), 4, 0, TAU); g.fill();
  // Aktuatoren: Nicken, Rollen, Gieren zwischen ihren Anschlägen
  const n = S.heli === 'r44' ? 1 : S.lane, L = REG[S.heli].lim, x1 = xs + s + 10, bw = (w - x1 - 2) / 3; [h.eb, h.ea, h.ep].forEach((e, i) => { const X = x1 + bw * i + bw * 0.2, b = bw * 0.6, m = L[i] * n; g.fillStyle = TH.bg; g.strokeStyle = TH.grid; g.beginPath(); g.rect(X, y0 - s, b, 2 * s); g.fill(); g.stroke(); if (m) { const v = clamp(e / m, -1, 1), voll = Math.abs(v) > 0.96; g.fillStyle = voll ? q.r : q.g; g.fillRect(X, v > 0 ? y0 - v * s : y0, b, Math.abs(v) * s); } g.strokeStyle = TH.muted; g.beginPath(); g.moveTo(X - 2, y0); g.lineTo(X + b + 2, y0); g.stroke(); g.fillStyle = TH.muted; g.font = `600 ${F}px Inter, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText(['P', 'R', 'Y'][i], X + b / 2, H - F - 1); });
  g.fillText('Attitude', x0, H - F - 1); g.fillText('Stick', xs, H - F - 1);
}
const hudB = $('#hudB'), callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; if (k) $('#hint').classList.add('gone'); callEl.innerHTML = k ? `<b>${k.s}</b>${k.b ? `<small>${k.b}</small>` : ''}` : ''; }
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menü «Fly» ---------- */
const knopf = (id, L, f) => { $(id).innerHTML = L.map(([k, a, b]) => `<button type="button" data-k="${k}">${a}${b ? `<small>${b}</small>` : ''}</button>`).join(''); $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (b) f(b.dataset.k); }); };
const re = v => { handOff(); FL_KEY = ''; curFlight(); startAt(t0Of()); S.play = true; go(v || S.view); syncUi(); };
function setLage(o) { handOff(); Object.assign(S, LAGE, ZEIG, o || {}); ortSync(); }
let flyCh = 'lage', vgAn = false;
const frei = () => { if (S.hand) handOff(); S.from = 0; S.T = 30; S.act = S.mode === 'cru' ? S.act : S.act === 'low' || S.act === 'turn' || S.act === 'hovon' ? 'none' : S.act; if (S.mode !== 'hov') S.hdg = S.act === 'turn' ? S.hdg : null; S.ps0 = 0; S.h0 = S.fail !== 'none' && S.kt >= 25 ? 300 : null; S.cmp = vgAn && S.kt < 101 ? ['off', 'sas', 'att'].concat(S.kt < 25 ? ['hov'] : []) : null; };
const MODF = [['off', 'No help', 'Hands off'], ['hand', 'Pilot flies', 'No help'], ['sas', 'SAS', 'Damps the rates'], ['att', 'ATT', 'Holds the attitude'], ['hov', 'Hover hold', 'Holds the place'], ['cru', 'Upper modes', 'HDG, ALT, IAS']];
knopf('#heliPick', [['r44', 'R44', 'Teetering rotor'], ['h145', 'H145', 'Hingeless rotor']], k => { S.heli = k; if (S.hand) handOn(); else { frei(); re(); } });
knopf('#modePick', MODF, k => { S.mode = k; if (k === 'hov') { S.kt = 0; } if (k === 'cru' && S.kt < 40) S.kt = 80; if (k !== 'cru' && k !== 'hov') S.act = 'none'; frei(); re(S.view === 'mech' || S.view === 'pilot' ? S.view : S.kt < 25 ? S.view : S.view); });
knopf('#distPick', [['gust', 'One gust', '3 seconds'], ['wind', 'Wind', 'Sets in and stays'], ['turb', 'Turbulence', 'All the time'], ['none', 'Calm', '']], k => { S.dist = k; if (S.hand) handOn(); else { frei(); re(); } });
knopf('#dirPick', [['0', 'Ahead'], ['90', 'Right'], ['-90', 'Left'], ['180', 'Behind']], k => { S.dir = +k; frei(); re(); });
knopf('#failPick', [['none', 'No failure', ''], ['dead', 'Autopilot quits', 'After 3 s'], ['hard1', 'Actuator hardover', 'One channel'], ['hard2', 'Actuator hardover', 'Two channels']], k => { S.fail = k.slice(0, 4) === 'hard' ? 'hard' : k; S.lane = k === 'hard1' ? 1 : 2; if (S.fail !== 'none' && ['off', 'hand', 'sas', 'hov'].includes(S.mode)) S.mode = 'att'; frei(); re(); });
knopf('#hModePick', [['att', 'ATT', 'Easiest'], ['sas', 'SAS', ''], ['off', 'No help', 'Hard']], k => { hMode = k; if (S.hand) handOn(); else syncUi(); });
const CHN = { lage: 'Angles', vgl: 'Compare', act: 'Stick', spd: 'Speed', ifr: 'Limits', kurs: 'Heading', fahrt: 'Height' }, CHC = { spd: 'Tap the diagram to choose a speed.', ifr: 'Each dot is one airspeed. Appendix B of Part 27, one pilot.', vgl: 'Same gust, different help.', act: 'Dashed red: the ends of the series actuator.' };
$('#chSeg').innerHTML = Object.entries(CHN).map(([k, n]) => `<button type="button" data-x="${k}">${n}</button>`).join(''); $('#chSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { flyCh = b.dataset.x; if (flyCh === 'vgl' && !vgAn) { vgAn = true; frei(); re(); } syncUi(); } });
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); if (S.hand) { if (id === '#aSl') handOn(); return; } const t = S.t; frei(); curFlight(); S.t = Math.min(t, flEnd()); setEv(); heliUpdate(); syncUi(); });
sl('#kSl', v => { S.kt = v; if (S.mode === 'hov' && v > 0) S.mode = 'att'; if (S.mode === 'cru' && v < 30) S.mode = 'att'; if (S.view !== 'pilot') lastAnchor = null; }); sl('#aSl', v => { S.amp = v; }); sl('#dSl', v => { S.delay = v; }); sl('#cSl', v => { S.catch = v; });
const SW = [['#vgBtn', () => vgAn, v => { vgAn = v; frei(); re(v && S.kt < 25 ? 'wide' : S.view); }], ['#angBtn', () => S.ang, v => { S.ang = v; }], ['#forceBtn', () => S.force, v => { S.force = S.disc = v; }], ['#pathBtn', () => S.path, v => { S.path = v; }], ['#slowBtn', () => langsam, v => { langsam = v; }]];
for (const [id, , f] of SW) $(id).addEventListener('change', e => { f(e.target.checked); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.ask && S.ask.on) return; S.play = !S.play; if (S.play && !S.hand && S.t >= flEnd() - 0.02) startAt(t0Of()); syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
const RATES = [0.25, 0.5, 1, 2]; $('#rateBtn').addEventListener('click', () => { S.rate = RATES[(RATES.indexOf(S.rate) + 1) % (S.hand ? 3 : 4)]; syncUi(); });
$('#tSl').addEventListener('input', e => { S.play = false; S.t = +e.target.value; S.hold = 0; callT = 0; heliUpdate(); setEv(); syncUi(); });
const KEYS = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd' };
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
  if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } if (!S.hand || e.ctrlKey || e.metaKey) return; const k = KEYS[e.key]; if (k) { HIN.k[k] = 1; e.preventDefault(); e.stopPropagation(); }
}, true);
document.addEventListener('keyup', e => { const k = KEYS[e.key]; if (k) HIN.k[k] = 0; }, true); window.addEventListener('blur', () => { HIN.k = {}; });

/* ---------- Selbst schweben: derselbe Rechenschritt, der Cyclic kommt von der Hand (Pfeiltasten oder runder Knüppel) ---------- */
// Blatthebel und Pedale führt die Rechnung. Losgelassen steht der Knüppel in der Trimmlage; mit ATT dämpft der Regler, solange der Knüppel ausgelenkt ist.
const HIN = { k: {}, x: 0, y: 0, tx: 0, ty: 0, pid: null, drin: 0 }; let handO = null, handS = null, handE = null, handM = null, handOver = null, hMode = 'att', langsam = false;
const handPl = i => handS ? handS.pl[i || 1] : 0, HWEG = { r44: 13, h145: 9 };
function handOn(m) {
  if (typeof m === 'string') hMode = m; S.quiz = null; const fr = document.querySelector('[data-panel=lessons]:not([hidden])'), w = { heli: S.heli, dist: fr ? 'none' : S.dist, amp: S.amp, dir: S.dir }, v0 = ['side', 'back', 'top', 'wide', 'pilot'].includes(S.view) && S.hand ? S.view : 'wide'; setLage(Object.assign(w, { mode: hMode, view: v0 }));
  handO = Object.assign({}, DEF, flOpt(), { dist: S.dist === 'none' ? 'turb' : S.dist === 'gust' ? 'turb' : S.dist, amp: S.dist === 'none' ? 2 : Math.min(S.amp, 14), h0: 8, fail: 'none', act: 'none' }); handE = envOf(handO); handS = NEW(); setz(handS, handE, handO); handM = modus(handO, handS); if (hMode !== 'hov') handM.alt = null; handOver = null; Object.assign(HIN, { k: {}, x: 0, y: 0, tx: 0, ty: 0, drin: 0, acc: 1 });
  S.hand = hMode; S.rate = 1; const R = { o: handO, e: handE, T: [], M: {}, dt: 1 / 30, n: 0, end: null, tEnd: 1e9 }; for (const c of CHAN) R[c] = []; FL = R; FL_KEY = ''; EV = []; callT = 0; S.play = true; handRec(0); document.body.classList.add('hand-on'); $('#pads').classList.remove('over'); go(v0, true); syncUi(); say('blue', 'You have the cyclic', 'Stay inside the circle for 30 seconds', 5000);
}
function handOff() { if (!S.hand) return; S.hand = false; handS = handO = handE = handM = null; handOver = null; FL_KEY = ''; document.body.classList.remove('hand-on'); $('#pads').classList.remove('over'); lastAnchor = null; }
function handRec(D) { const s = handS, R = FL; for (const c of CHAN) S.h[c] = kanal(s, handE, c); HIN.acc += D; while (HIN.acc >= R.dt) { HIN.acc -= R.dt; if (HIN.acc > R.dt) HIN.acc = 0; R.T.push(s.t); for (const c of CHAN) R[c].push(S.h[c]); R.n = R.T.length; } S.t = s.t; }
function handStep(dt) {
  if (handOver) return; const s = handS, K = HIN.k, D = dt * S.rate * (langsam ? 0.5 : 1), n = Math.max(1, Math.round(D * 240)), P = handE.P, h = D / n; if (HIN.pid === null) { HIN.tx = ((K.r ? 1 : 0) - (K.l ? 1 : 0)) * 0.55; HIN.ty = ((K.u ? 1 : 0) - (K.d ? 1 : 0)) * 0.55; }
  for (let i = 0; i < n; i++) {
    const f = Math.min(1, h / 0.09); HIN.x += (HIN.tx - HIN.x) * f; HIN.y += (HIN.ty - HIN.y) * f; const r = Math.hypot(HIN.x, HIN.y), w = HWEG[S.heli] * (0.35 + 0.65 * r); s.pl[1] = HIN.y * w; s.pl[2] = HIN.x * w; handM.aus = r > 0.08 ? 1 : 0; if (handM.att && r > 0.08) { s.thr += (s.thb + clamp(s.th - s.thb, -0.03, 0.03) - s.thr) * h; s.phr += (s.phb + clamp(s.ph - s.phb, -0.03, 0.03) - s.phr) * h; }
    regler(s, handE, handM, h); if (!handM.hov) { const z = clamp(-1.5 * s.vs - 0.4 * (s.h - handO.h0), -8, 8), y = P.kps * clamp(-wi(s.ps), -0.5, 0.5) - P.kr * s.r; s.pl[0] += (z - s.pl[0]) * Math.min(1, h / 0.15); if (!(handM.att && S.heli === 'h145')) s.pl[3] += (clamp(y, -25, 25) - s.pl[3]) * Math.min(1, h / 0.15); } step(s, handE, handO, h);
  }
  handRec(D); if (Math.hypot(s.x, s.y) < 5) HIN.drin += D; schieb(); const ende = x => { handOver = x; FL.end = x; FL.tEnd = s.t; $('#pads').classList.add('over'); syncUi(); };
  if (s.h < 1.3 || Math.abs(s.th - s.thb) > 45 * DEG || Math.abs(s.ph - s.phb) > 50 * DEG) { ende('lost'); say('red', 'Control lost', 'After ' + Math.round(s.t) + ' seconds. Smaller inputs, earlier.', 20000); }
  else if (Math.hypot(s.x, s.y) > 60) { ende('away'); say('amber', 'Too far away', 'Stop the drift before it builds up.', 20000); } else if (s.t >= 30) { ende('ok'); const q = Math.round(HIN.drin); say(q > 20 ? 'green' : 'amber', q + ' of 30 seconds inside', q > 20 ? (hMode === 'att' ? 'Now try it with SAS' : hMode === 'sas' ? 'Now try it without help' : 'Well flown') : 'Small inputs, then back to the centre', 20000); }
}
function schieb() { const p = $('#hebR'), k = $('#hebR i'), R = p.clientWidth / 2; if (!R) return; k.style.transform = `translate(${(HIN.x * R * 0.62).toFixed(1)}px,${(-HIN.y * R * 0.62).toFixed(1)}px)`; }
{ const e = $('#hebR'), mv = ev => { const r = e.getBoundingClientRect(), R = r.width / 2, x = (ev.clientX - r.left - R) / (R * 0.75), y = -(ev.clientY - r.top - R) / (R * 0.75), q = Math.max(1, Math.hypot(x, y)); HIN.tx = x / q; HIN.ty = y / q; }; e.addEventListener('pointerdown', ev => { HIN.pid = ev.pointerId; e.setPointerCapture(ev.pointerId); mv(ev); ev.preventDefault(); }); e.addEventListener('pointermove', ev => { if (ev.pointerId === HIN.pid) mv(ev); }); const up = ev => { if (ev.pointerId === HIN.pid) { HIN.pid = null; HIN.tx = HIN.ty = 0; } }; e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up); }
const handEnde = () => { const m = S.mode; handOff(); S.mode = m; S.dist = 'gust'; S.amp = 12; re('side'); };
$('#handBtn').addEventListener('click', () => { if (S.hand) handEnde(); else handOn(); }); $('#handX').addEventListener('click', handEnde); $('#againBtn').addEventListener('click', () => handOn());

const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`;
function flyTable() {
  const R = FL; if (S.hand) return tr('Result', handOver ? { ok: 'flown for 30 s', lost: 'control lost', away: 'drifted away' }[handOver] : 'in flight', handOver ? (handOver === 'ok' ? 'good' : 'bad') : '') + tr('Inside the circle', Math.round(HIN.drin) + ' s'); const z = schlimm(S.heli, S.kt, hilfe2()), bad = R.end !== 'ok';
  return tr('Result', { ok: 'in control', lost: 'control lost after ' + Math.round(R.tEnd) + ' s', ground: 'on the ground after ' + Math.round(R.tEnd) + ' s' }[R.end], bad ? 'bad' : 'good') + tr('Largest pitch change', Math.min(90, Math.round(R.thm)) + '°') + tr('Largest bank change', Math.min(90, Math.round(R.phm)) + '°') + (S.kt < 25 ? tr('Drift', fmt(R.drift) + ' m') : '') + (S.mode === 'hand' ? tr('Stick travel, added up', Math.round(R.stick) + '%') : tr('Worst motion', t2T(z), z.re > 0 ? 'bad' : 'good'));
}
function syncUi() {
  curFlight(); const press = (sel, at, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', b.dataset[at] === String(v))), H = !!S.hand;
  press('#heliPick [data-k]', 'k', S.heli); press('#modePick [data-k]', 'k', H ? '' : S.mode); press('#distPick [data-k]', 'k', S.dist); press('#dirPick [data-k]', 'k', S.dir); press('#failPick [data-k]', 'k', S.fail === 'hard' ? 'hard' + S.lane : S.fail); press('#hModePick [data-k]', 'k', hMode); press('#camSeg [data-v]', 'v', S.view); press('#chSeg [data-x]', 'x', flyCh);
  $('#sysBox').hidden = H; $('#dirBox').hidden = H || S.dist === 'none' || S.dist === 'turb'; $('#aBox').hidden = S.dist === 'none'; $('#dBox').hidden = H || S.mode !== 'hand'; $('#cBox').hidden = H || S.fail === 'none' || S.mode === 'off' || S.mode === 'hand'; $('#failPick [data-k=hard2]').hidden = S.heli === 'r44'; const mb = $$('#camSeg [data-v=mech]')[0]; if (mb) mb.hidden = H;
  $('#kSl').value = S.kt; setOut('#kOut', S.kt ? S.kt + ' kt' : 'hover'); $('#aSl').value = S.amp; setOut('#aOut', S.amp + ' kt'); $('#dSl').value = S.delay; setOut('#dOut', S.delay.toFixed(2) + ' s'); $('#cSl').value = S.catch; setOut('#cOut', S.catch ? S.catch.toFixed(1) + ' s' : 'nobody reacts');
  for (const [id, f] of SW) $(id).checked = !!f(); const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate); if (!H) $('#tSl').max = flEnd().toFixed(2);
  $('#handBtn').textContent = H ? 'End the flight' : 'Take the cyclic'; setOut('#hudT', ART[S.heli].n + ' · ' + (H ? 'you fly' : S.kt < 25 ? 'hover' : S.kt + ' kt')); setOut('#flyTbl', flyTable()); $('#flyCh').dataset.ch = flyCh; setOut('#chCap', H ? '' : CHC[flyCh] || '');
  const lg = $('#legend'), an = !H && S.cmp && S.path && !cabV() && !mechV(); lg.hidden = !an; if (an) setOut('#legend', [S.mode, ...VGL().map(x => x[0])].map(m => `<span><i style="--c:${MFARB[m]}"></i>${MNAME[m]}</span>`).join(''));
  if (LES) LES.refresh(); drawCharts(true); dirty = true; lastUi = 0;
}
function buildInfo() { const z = (h, v) => t2T(schlimm(h, v, 'off')); $('#specs').innerHTML = [['R44 in the hover, no help', z('r44', 0)], ['H145 in the hover, no help', z('h145', 0)], ['R44 at 60 kt, no help', z('r44', 60)], ['H145 at 80 kt, no help', z('h145', 80)], ['One series actuator, H145 (teaching value)', '±5% of the travel'], ['Single-pilot IFR, period under 5 s', 'halved in 1 cycle']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse und Schleife ---------- */
function resizePx() { PX.k = 2 * Math.tan(camera.fov * DEG / 2) / Math.max(1, stage.clientHeight); BODU.uPx.value = PX.k / Math.min(2, renderer.getPixelRatio()); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
let gr0 = '';
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); resizePx(); const g = w + 'x' + h; if (g !== gr0 && FL && !tw) { gr0 = g; setCam(camPose(S.view)); lastAnchor = anker(); } dirty = true; schieb(); drawCharts(true); }
window.addEventListener('resize', resize);
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
let last = performance.now(), lastUi = 0;
function render(now, dt) {
  if (ORT[S.site].visible !== true || BODU.uSite.value !== siteIx()) ortSync(); placeHeli(dt || 0); MECH.step(now); const sp = S.kt >= 25;
  if (tw) { const c = camPose(S.view), u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, a = anker(); camera.position.lerpVectors(tw.p0.clone().add(a), c.p, e); controls.target.lerpVectors(tw.t0.clone().add(a), c.t, e); camera.lookAt(controls.target); lastAnchor = a; lastPs = S.h.ps; lastR = S.view === 'wide' ? weit().r : 0; if (u >= 1) tw = null; } else { followCam(); if (S.view !== 'pilot') controls.update(); }
  const cp = camera.position, gy = 0.5 + Math.max(0, hAt(cp.x, cp.z)); if (S.view !== 'pilot' && cp.y < gy) { cp.y = gy; camera.lookAt(controls.target); }
  const nr = S.view === 'pilot' ? 0.08 : clamp(cp.distanceTo(HP0) * 0.03, 0.1, 8); if (Math.abs(nr - camera.near) > camera.near * 0.15) { camera.near = nr; camera.updateProjectionMatrix(); }
  if (sp && S.view !== 'wide') sunAt(HP0, 34); else sunAt(V(HP0.x, 0, HP0.z), S.view === 'wide' ? clamp(cp.distanceTo(controls.target), 34, 160) : 34); sky.position.copy(cp); zeichenStep(); schilder(); regSchild(); windStep(now / 1000); CU.step(); renderer.render(scene, camera); updLabels(); updCall(now);
}
function tick(now) { if (!window.HSTAB_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) advance(dt); else heliUpdate(); render(now, S.play ? dt : 0); ui(now); }
function ui(now) { if (now - lastUi < 90) return; lastUi = now; const hh = hudHtml(); if (hudB._h !== hh) { hudB._h = hh; hudB.innerHTML = hh; } hudBild(); const ts = $('#tSl'); if (document.activeElement !== ts || S.play) ts.value = S.t; if (LES && LES.current >= 0) lesAfter(); if (S.hand) setOut('#flyTbl', flyTable()); drawCharts(); }

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
camera.up.set(0, 1, 0); setLage(); curFlight(); buildLessons(); buildInfo(); buildPractice(); applyTheme();
Rahmen.init({ onTab: n => { if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (S.quiz) { quizOff(); vgAn = false; setLage({ mode: 'off' }); re(); } else if (n === 'lessons' && S.hand) handEnde(); dirty = true; }, onLayout: resize });
if (LES.current < 0) { startAt(0); go('side', true); }
syncUi(); resize(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
