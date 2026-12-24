// Start: Ablauf abspielen, Ansagen, Kameras, Werte oben rechts, Menü «Fly», selbst schweben, hell/dunkel, Grösse, Bildschleife.
/* ---------- Ablauf und Ansagen ---------- */
let EV = [], evI = 0, callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4200); }
flHooks.push(() => {
  if (S.hand) return; const R = FL, M = R.M, o = R.o, k = ART[o.heli].K, L = [], add = (t, ...m) => { if (t !== undefined && t !== null && t >= 0) L.push([t, ...m]); }, wo = M.on !== undefined ? wi(R.ph[Math.min(R.N - 1, Math.round(M.on / R.dt))]) : 0;
  add(T0, 'blue', ...{ push: ['Stick forward', 'The rotor loses its load'], climb: ['Stick back', 'Up over the obstacle'], gust: ['Rough air', 'First up, then down'], coll: ['Lever down, smoothly', 'The rotor stays loaded'] }[o.kind]); if (o.kind === 'climb') add(T0 + 2, 'amber', 'Now a hard push', 'The path bends down');
  if (M.low !== undefined) add(M.low, 'amber', 'Low-g', 'Light in the seat'); if (M.on !== undefined && !k) add(M.on, 'red', 'It rolls to the ' + (wo > 0 ? 'right' : 'left'), 'Nobody asked for it');
  if (o.react !== 'none') add(M.re, ...{ left: k ? ['blue', 'Cyclic to the left', 'The hub bends the mast, it obeys'] : ['red', 'Cyclic to the left', 'The disc follows, the body does not'], full: ['red', 'Full aft in one jerk', 'The disc flips back'], aft: ['green', 'Gently aft', 'Load the rotor first'] }[o.react]); if (o.react === 'aft') add(M.load, 'green', 'Rotor loaded', 'Now level the roll');
  if (o.react === 'left' && !k) add(M.st1 > M.re ? M.st1 : undefined, 'amber', 'Rubber stop', 'Half of the way is gone');
  if (R.end === 'bump') add(M.end, 'red', 'Mast bumping', 'The rotor separates'); else if (R.end === 'boom') add(M.end - 0.02, 'red', 'Blade strike', 'The disc met the tail boom'); else if (R.end === 'ground') add(M.end - 0.02, 'red', 'Into the ground', ''); else if (R.end === 'ok') add(Math.max(M.load || 0, 6.5) + 0.8, 'green', o.kind === 'coll' ? 'Descending' : 'Under control', o.kind === 'coll' ? 'Always near 1 g' : 'Largest bank ' + Math.round(R.phm) + '°'); else add(Math.min(M.end - 0.05, 6), 'red', 'Out of control', o.react === 'none' ? 'Nobody loads the rotor' : '');
  EV = L.sort((x, y) => x[0] - y[0]); setEv();
});
const setEv = () => { evI = EV.findIndex(e => e[0] >= S.t - 0.01); if (evI < 0) evI = EV.length; };
function heliUpdate() { if (S.hand) return; curFlight(); S.t = clamp(S.t, 0, flEnd()); Object.assign(S.h, stateAt(FL, S.t)); }
function startAt(t) { curFlight(); S.t = clamp(t, 0, flEnd()); S.hold = 0; callT = 0; setEv(); heliUpdate(); lastAnchor = null; if (S.view === 'wide') ruck = true; }
// Merkpunkte des Ablaufs: Beginn, low, on, re, load, st1, end
const moment = n => { curFlight(); if (n === 'start') return T0 - 0.2; const v = FL.M[n]; return Math.max(0, (v === undefined ? FL.M.end : v) + (n === 'on' ? 0.35 : n === 'low' ? 0.15 : n === 'end' ? -0.001 : 0.02)); };
const t0Of = () => { curFlight(); const f = S.from; return typeof f === 'number' ? f : Math.max(0, (FL.M[f[0]] === undefined ? T0 : FL.M[f[0]]) + f[1]); };
function advance(dt) {
  if (S.hand) { handStep(dt); return; }
  if (S.t >= flEnd() - 0.01) { S.hold = (S.hold || 0) + dt; if (S.hold > 3.5 && !S.ask) startAt(t0Of()); return; }
  S.hold = 0; S.t = Math.min(flEnd(), S.t + dt * S.rate); heliUpdate(); while (evI < EV.length && EV[evI][0] <= S.t) { const e = EV[evI++]; say(e[1], e[2], e[3], 3400 / Math.min(1, S.rate)); }
  if (S.ask && S.t >= S.ask.t) askNow();
}

/* ---------- Kameras ---------- */
const VIEWS = [['side', 'Side', 'Side'], ['back', 'Back', 'Back'], ['head', 'Rotor head', 'Head'], ['wide', 'Wide', 'Wide'], ['pilot', 'Pilot', 'Pilot']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
const phone = () => matchMedia('(max-width:820px)').matches, FOV = 38, tanF = Math.tan(FOV * DEG / 2);
let lastAnchor = null, ruck = false, tw = null;
// Bezugspunkt der Kamera: der Rumpf; in der weiten Ansicht nach dem Bruch die Mitte zwischen Rumpf und Rotor
function anker() { const p = HP0.clone(); if (S.view === 'wide' && riss() && HELIS.r44 && HELIS.r44.frei) p.lerp(HELIS.r44.frei.position, 0.4); return p; }
function frame(c) {
  if (c.q) return c; const D = c.p.distanceTo(c.t), d = D * PX.k, f = c.t.clone().sub(c.p).normalize(), r = f.clone().cross(V(0, 1, 0)); if (r.lengthSq() < 0.001) r.set(0, 0, 1); r.normalize();
  const hud = $('#hud'), an = hud && !S.hand && getComputedStyle(hud).display !== 'none'; if (!an) return c;
  const o = phone() ? r.clone().cross(f).multiplyScalar(d * 26).add(r.multiplyScalar(d * 10)) : r.multiplyScalar(hud.offsetWidth * 0.2 * d); return { t: c.t.clone().add(o), p: c.p.clone().add(o) };
}
const fest = () => S.view === 'pilot' || S.view === 'head';
function camPose(id) {
  const as = Math.max(0.5, camera.aspect), kA = clamp(as, 0.62, 1.6), b = anker(), r44 = S.heli === 'r44';
  if (id === 'pilot') { const e = HDAT[S.heli].eye, n = as < 1 ? 14 : 11; return { p: bodyPt(e), t: bodyPt([e[0] + 20, e[1] - 20 * Math.tan(n * DEG), e[2] - 3]), q: true }; }
  if (id === 'head') { const y = ART[S.heli].hub, d = (r44 ? 1.05 : 1.3) / (tanF * clamp(as, 0.62, 1.25)), hy = phone() ? 0.3 : 0; const s = phone() ? 0 : 0.16; return { p: bodyPt([-d * 0.86 - s * 0.44, y + d * 0.2, -d * 0.42 + s * 0.9]), t: bodyPt([-s * 0.44, y - 0.1 + hy, s * 0.9]), q: true }; }
  if (id === 'wide') { const D = 10 / (tanF * clamp(as, 0.7, 1.4)), q = b.clone().add(V(0, 1.2, 0)); return frame({ t: q, p: q.clone().add(V(-D * 0.62, D * 0.1, D * 0.75)) }); }
  if (id === 'side') { const s = (r44 ? 7.4 : 8.6) * S.zoom / (tanF * kA), q = b.clone().add(V(-1.4, 0.5, 0)); return frame({ t: q, p: q.clone().add(V(0, s * 0.07, s)) }); }
  const D = (r44 ? 6.4 : 7) * S.zoom / (tanF * clamp(as, 0.62, 1.4)), q = b.clone().add(V(0, 0.4, 0)); return frame({ t: q, p: q.clone().add(V(-D, D * 0.1, D * 0.06)) });
}
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function go(id, instant) {
  const v0 = S.view, cab0 = v0 === 'pilot' || v0 === 'head'; S.view = id; const cab = fest(); controls.enabled = !cab; heliUpdate(); placeHeli(0); lastAnchor = null; const f = id === 'pilot' ? 66 : FOV; if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); resizePx(); } const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); lastAnchor = anker();
  if (instant || cab || cab0 || matchMedia('(prefers-reduced-motion: reduce)').matches) { setCam(c); if (!cab) controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone().sub(lastAnchor), t0: controls.target.clone().sub(lastAnchor), s: performance.now(), d: 1000 }; dirty = true;
}
const _up = V(0, 1, 0);
function setCam(c) { camera.position.copy(c.p); controls.target.copy(c.t); if (c.q) camera.up.copy(_up.set(0, 1, 0).applyQuaternion(makeHeli(S.heli).kipp.quaternion)); else camera.up.set(0, 1, 0); camera.lookAt(c.t); camera.up.set(0, 1, 0); }
function followCam() {
  if (fest()) { setCam(camPose(S.view)); return; } if (!lastAnchor || ruck) { ruck = false; lastAnchor = null; const a = anker(); setCam(camPose(S.view)); lastAnchor = a; return; }
  const an = anker(), d = an.clone().sub(lastAnchor); lastAnchor = an; camera.position.add(d); controls.target.add(d);
}

/* ---------- Werte oben rechts: Zahlen, künstlicher Horizont, Neigung der Rotorebene, Knüppel ---------- */
const row = (n, a, cls) => `<tr><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
function hudHtml() {
  const h = S.h, ab = riss(), k = ART[S.heli].K; let t = row('Load factor', n1(h.n) + ' g', h.n < 0.5 ? 'bad' : 'ok') + row('Bank', rollT(h.ph), Math.abs(wi(h.ph)) > 60 * DEG ? 'bad' : 'ok') + row('Disc to body', ab ? 'gone' : h.te.toFixed(0) + '°', !k && (ab || h.te > ST1) ? 'bad' : 'ok'); return '<table>' + t + `<tr class="mi"><td>Airspeed</td><td>${Math.round(h.V / KTM)} kt</td></tr><tr class="mi"><td>Height</td><td>${fmt(Math.round(Math.max(0, h.h) / FTM / 10) * 10)} ft</td></tr></table>`;
}
function hudBild() {
  const c = $('#hudC'), w = c.clientWidth; if (!w) return; const d = Math.min(2, devicePixelRatio || 1), H = Math.round(w * 0.4); if (c._w !== w || c._d !== d) { c._w = w; c._d = d; c.width = w * d; c.height = H * d; c.style.height = H + 'px'; }
  const g = c.getContext('2d'), h = S.h, q = CB(), r = H * 0.38, y0 = H * 0.4, x0 = r + 2, F = Math.max(8, w * 0.042); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, H);
  g.save(); g.beginPath(); g.arc(x0, y0, r, 0, TAU); g.clip(); g.translate(x0, y0); g.rotate(-h.ph); const p = h.th / DEG * r / 32; g.fillStyle = '#3d8fe0'; g.fillRect(-2 * r, -4 * r + p, 4 * r, 4 * r); g.fillStyle = '#8a5a30'; g.fillRect(-2 * r, p, 4 * r, 4 * r); g.strokeStyle = '#fff'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-2 * r, p); g.lineTo(2 * r, p); for (const a of [-20, -10, 10, 20]) { g.moveTo(-r * 0.25, p + a * r / 32); g.lineTo(r * 0.25, p + a * r / 32); } g.stroke(); g.restore(); g.strokeStyle = '#ffd21f'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x0 - r * 0.6, y0); g.lineTo(x0 - r * 0.2, y0); g.moveTo(x0 + r * 0.2, y0); g.lineTo(x0 + r * 0.6, y0); g.stroke();
  // Neigung der Rotorebene von oben, mit den zwei Anschlägen
  const xm = w * 0.5, k = r / 18, ring = (a, f, s) => { g.beginPath(); g.arc(xm, y0, a * k, 0, TAU); g.fillStyle = f; g.fill(); if (s) { g.strokeStyle = s; g.lineWidth = 1.5; g.stroke(); } }; ring(18, isDark() ? '#4a1c26' : '#f6cfd5'); if (!ART[S.heli].K) { ring(ST2, isDark() ? '#4a3518' : '#fde6c8', q.r); ring(ST1, isDark() ? '#173a26' : '#d3efdc', q.o); } else ring(18, isDark() ? '#173a26' : '#d3efdc'); const te = Math.max(1, h.te / 17.5); if (!riss()) { g.fillStyle = TH.ink; g.beginPath(); g.arc(xm + h.b / DEG * k / te, y0 + h.a / DEG * k / te, 4, 0, TAU); g.fill(); }
  // Knüppel von oben
  const xs = w - r - 2; g.fillStyle = TH.bg; g.strokeStyle = TH.grid; g.lineWidth = 1; g.beginPath(); g.rect(xs - r, y0 - r, 2 * r, 2 * r); g.fill(); g.stroke(); g.beginPath(); g.moveTo(xs - r, y0); g.lineTo(xs + r, y0); g.moveTo(xs, y0 - r); g.lineTo(xs, y0 + r); g.stroke(); g.fillStyle = q.o; g.beginPath(); g.arc(xs + clamp(h.sa / 13, -1, 1) * r * 0.9, y0 - clamp(h.sb / 13, -1, 1) * r * 0.9, 5, 0, TAU); g.fill();
  g.fillStyle = TH.muted; g.font = `600 ${F}px Inter, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'top'; [['Attitude', x0], ['Rotor disc', xm], ['Stick', xs]].forEach(([s, x]) => g.fillText(s, x, H - F - 1));
}
const hudB = $('#hudB'), callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; if (k) $('#hint').classList.add('gone'); callEl.innerHTML = k ? `<b>${k.s}</b>${k.b ? `<small>${k.b}</small>` : ''}` : ''; }
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menü «Fly» ---------- */
const knopf = (id, L, f) => { $(id).innerHTML = L.map(([k, a, b]) => `<button type="button" data-k="${k}">${a}${b ? `<small>${b}</small>` : ''}</button>`).join(''); $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (b) f(b.dataset.k); }); };
const re = v => { handOff(); FL_KEY = ''; curFlight(); startAt(t0Of()); S.play = true; go(v || S.view); syncUi(); };
function setLage(o) { handOff(); Object.assign(S, LAGE, ZEIG, o || {}); ortSync(); }
let flyCh = 'g'; const frei = () => { if (S.hand) handOff(); S.from = 1; };
knopf('#kindPick', [['push', KNAME.push, 'From level flight'], ['climb', KNAME.climb, 'Over an obstacle'], ['gust', KNAME.gust, 'Behind a ridge'], ['coll', KNAME.coll, 'The safe way down']], k => { if ((k === 'gust') !== (S.kind === 'gust')) S.amp = k === 'gust' ? 30 : 8; S.kind = k; frei(); re(); });
knopf('#heliPick', [['r44', 'R44', 'Teetering rotor'], ['h145', 'H145', 'Hingeless rotor']], k => { S.heli = k; S.mass = 0; frei(); re(); });
knopf('#stabPick', [['old', 'Old tailplane', 'Right side only'], ['new', 'New tailplane', 'Both sides']], k => { S.stab = k; frei(); re(); });
knopf('#reactPick', [['none', RNAME.none, ''], ['aft', RNAME.aft, 'Then level'], ['left', RNAME.left, 'Against the roll'], ['full', RNAME.full, 'A jerk']], k => { S.react = k; frei(); re(); });
const CHN = { g: 'Load', bank: 'Bank', tee: 'Mast', pol: 'Disc', stk: 'Stick', mom: 'Moments', spd: 'Speed', del: 'Delay' }, CHC = { g: 'Red band: low-g.', bank: 'Dashed: the same situation with another reaction.', tee: 'R66 angles: rubber at 7.4°, metal at 15.1°.', pol: 'The black dot is the tilt of the rotor disc against the body.', spd: 'Push from level flight. Tap to choose a speed.', del: 'With the right reaction. Tap to choose a delay.' };
$('#chSeg').innerHTML = Object.entries(CHN).map(([k, n]) => `<button type="button" data-x="${k}">${n}</button>`).join(''); $('#chSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { flyCh = b.dataset.x; syncUi(); } });
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); if (S.hand) return; const t = S.t; frei(); curFlight(); S.t = Math.min(t, flEnd()); setEv(); heliUpdate(); lastAnchor = null; syncUi(); });
sl('#kSl', v => { S.kt = v; }); sl('#aSl', v => { S.amp = v; }); sl('#dSl', v => { S.delay = v; }); sl('#mSl', v => { S.mass = v; });
const SW = [['#angBtn', () => S.ang, v => { S.ang = v; }], ['#forceBtn', () => S.force, v => { S.force = v; }], ['#discBtn', () => S.disc, v => { S.disc = v; }], ['#pathBtn', () => S.path, v => { S.path = v; }]];
for (const [id, , f] of SW) $(id).addEventListener('change', e => { f(e.target.checked); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.ask && S.ask.on) return; S.play = !S.play; if (S.play && !S.hand && S.t >= flEnd() - 0.02) startAt(t0Of()); syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
const RATES = [0.05, 0.1, 0.25, 0.5, 1]; $('#rateBtn').addEventListener('click', () => { S.rate = RATES[(RATES.indexOf(S.rate) + 1) % 5]; syncUi(); });
$('#tSl').addEventListener('input', e => { S.play = false; S.t = +e.target.value; S.hold = 0; callT = 0; heliUpdate(); setEv(); syncUi(); });
const KEYS = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd' };
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
  if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } if (!S.hand || e.ctrlKey || e.metaKey) return; const k = KEYS[e.key]; if (k) { HIN.k[k] = 1; e.preventDefault(); e.stopPropagation(); }
}, true);
document.addEventListener('keyup', e => { const k = KEYS[e.key]; if (k) HIN.k[k] = 0; }, true); window.addEventListener('blur', () => { HIN.k = {}; });

/* ---------- Selbst reagieren: derselbe Rechenschritt, der Cyclic kommt von der Hand (Pfeiltasten oder runder Knüppel) ---------- */
// Bis zur ersten Eingabe nach dem Drücken führt der Pilot der Rechnung; der Zeitpunkt ist zufällig verschoben. Das Drücken nach vorn bleibt stehen, bis er zieht.
const HIN = { k: {}, x: 0, y: 0, tx: 0, ty: 0, pid: null }; let handO = null, handS = null, handE = null, handM = null, handOver = null, hSit = 'push';
function handOn(m) {
  if (typeof m === 'string') hSit = m; S.quiz = null; const v0 = ['side', 'back', 'wide', 'pilot', 'head'].includes(S.view) && S.hand ? S.view : 'back', w = { amp: 9, stab: S.stab, kt: S.kt, mass: S.heli === 'r44' ? S.mass : 0 }, r0 = S.hand ? S.rate : 0.25; setLage(Object.assign(w, { kind: hSit, view: v0 }));
  handO = Object.assign({}, DEF, flOpt(), { react: 'none' }); handE = trimm(handO); handS = neuZ(handO, handE); handM = {}; handOver = null; Object.assign(HIN, { k: {}, x: 0, y: 0, tx: 0, ty: 0, acc: 1, wait: Math.random() * 1.6, eig: false, vor: 0, gut: 0 });
  S.hand = hSit; S.rate = r0; const R = { o: handO, e: handE, T: [], M: {}, dt: 1 / 60, N: 0, end: null }; for (const c of CHAN) R[c] = []; FL = R; FL_KEY = ''; EV = []; callT = 0; S.play = true; handRec(0); document.body.classList.add('hand-on'); $('#pads').classList.remove('over'); go(v0, true); syncUi(); say('blue', 'You have the cyclic', 'Wait for the push, then react', 5000);
}
const neuZ = (o, e) => { const s = neu(o, e); step(s, e, o, { sb: 0, sa: 0 }, 1e-6); s.t = 0; return s; };
function handOff() { if (!S.hand) return; S.hand = false; handS = handO = handE = handM = null; handOver = null; FL_KEY = ''; document.body.classList.remove('hand-on'); $('#pads').classList.remove('over'); lastAnchor = null; }
function handRec(D) { const s = handS, R = FL; for (const c of CHAN) S.h[c] = s[c] || 0; HIN.acc += D; while (HIN.acc >= R.dt) { HIN.acc -= R.dt; if (HIN.acc > R.dt) HIN.acc = 0; R.T.push(s.t); for (const c of CHAN) R[c].push(S.h[c]); R.N = R.T.length; } S.t = s.t; }
function handStep(dt) {
  if (handOver) { if (handOver === 'bump' && S.t < FL.T[FL.T.length - 1] - 0.02) { S.t = Math.min(FL.T[FL.T.length - 1], S.t + dt * S.rate); Object.assign(S.h, stateAt(FL, S.t)); } return; } const K = HIN.k; let D = dt * S.rate; if (HIN.wait > 0) { HIN.wait -= D; } if (HIN.pid === null) { HIN.tx = (K.r ? 1 : 0) - (K.l ? 1 : 0); HIN.ty = (K.u ? 1 : 0) - (K.d ? 1 : 0); }
  const s = handS, n = Math.max(1, Math.round(D * 480)), h = D / n, A = handE.A; for (let i = 0; i < n && !handOver; i++) {
    const f = Math.min(1, h / 0.06); HIN.x += (HIN.tx - HIN.x) * f; HIN.y += (HIN.ty - HIN.y) * f; if (HIN.wait > 0 && s.t > T0 - 0.05) s.t = T0 - 0.05; else if (!HIN.eig && s.t > T0 + 0.3 && Math.hypot(HIN.x, HIN.y) > 0.12) { HIN.eig = true; HIN.vor = s.sb; FL.M.re = s.t; } if (HIN.eig && HIN.y < -0.15) HIN.vor -= HIN.vor * Math.min(1, h / 0.2);
    const c = HIN.eig ? { sb: HIN.vor + HIN.y * 7, sa: HIN.x * A.la } : pilot(s, handE, handO, handM); if (HIN.wait > 0) s.x = s.t * handO.kt * KTM; step(s, handE, handO, c, h); if (FL.M.low === undefined && s.n < 0.5 && s.t > T0) { FL.M.low = s.t; say('amber', 'Low-g', 'Now you'); } if (FL.M.load === undefined && HIN.eig && s.n > 0.6) { FL.M.load = s.t; say('green', 'Rotor loaded', 'Level the roll'); }
    const e = bruch(s, A), g = HIN.eig && FL.M.low !== undefined && s.n > 0.6 && Math.abs(wi(s.ph)) < 15 * DEG && Math.abs(s.p) < 0.6 && s.t > FL.M.re + 0.8; HIN.gut = g ? (HIN.gut || 0) + h : 0; if (e) handEndet(e); else if (HIN.gut > 0.6) handEndet('ok'); else if (s.t > 14) handEndet('upset');
  }
  if (!handOver) handRec(D); schieb();
}
function handEndet(x) {
  handRec(1); handOver = x; FL.end = x; FL.M.end = handS.t; const pm = Math.max(...FL.ph.map(p => Math.abs(p))) / DEG, hv = (handO.h0 - Math.min(...FL.h)) / FTM; FL.phm = pm; FL.loss = Math.max(0, hv * FTM); FL.gMin = Math.min(...FL.n); if (x === 'bump') { nachher(FL, handS); S.t = FL.M.end; }
  $('#pads').classList.add('over'); syncUi(); const T9 = 20000; if (x === 'ok') say('green', 'Recovered', 'Largest bank ' + Math.round(pm) + '°, ' + fmt(Math.round(hv / 10) * 10) + ' ft lost', T9); else if (x === 'bump') say('red', 'Mast bumping', 'First aft, then sideways', T9); else if (x === 'boom') say('red', 'Blade strike', 'Aft, but gently', T9); else say('red', 'Out of control', HIN.eig ? 'Load the rotor, then level' : 'Nobody loaded the rotor', T9);
}
function schieb() { const p = $('#hebR'), k = $('#hebR i'), R = p.clientWidth / 2; if (!R) return; k.style.transform = `translate(${(HIN.x * R * 0.62).toFixed(1)}px,${(-HIN.y * R * 0.62).toFixed(1)}px)`; }
{ const e = $('#hebR'), mv = ev => { const r = e.getBoundingClientRect(), R = r.width / 2, x = (ev.clientX - r.left - R) / (R * 0.75), y = -(ev.clientY - r.top - R) / (R * 0.75), q = Math.max(1, Math.hypot(x, y)); HIN.tx = x / q; HIN.ty = y / q; }; e.addEventListener('pointerdown', ev => { HIN.pid = ev.pointerId; e.setPointerCapture(ev.pointerId); mv(ev); ev.preventDefault(); }); e.addEventListener('pointermove', ev => { if (ev.pointerId === HIN.pid) mv(ev); }); const up = ev => { if (ev.pointerId === HIN.pid) { HIN.pid = null; HIN.tx = HIN.ty = 0; } }; e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up); }
const handEnde = () => { handOff(); S.react = 'none'; S.from = 1; S.rate = 0.5; re('back'); };
$('#handBtn').addEventListener('click', () => { if (S.hand) handEnde(); else handOn('push'); }); $('#handX').addEventListener('click', handEnde); $('#againBtn').addEventListener('click', () => handOn());

const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`, ENDE = { ok: 'under control', bump: 'mast bumping, rotor lost', boom: 'blade strike on the tail boom', ground: 'into the ground', upset: 'out of control' };
function flyTable() {
  const R = FL; if (S.hand && !handOver) return tr('Result', 'in flight'); return tr('Result', ENDE[R.end], R.end === 'ok' ? 'good' : 'bad') + tr('Lowest load factor', n1(R.gMin) + ' g', R.gMin < 0.5 ? 'bad' : 'good') + tr('Largest bank', Math.round(R.phm) + '°') + tr('Height lost', fmt(Math.round(R.loss / FTM / 10) * 10) + ' ft') + (R.end === 'bump' && R.M.re ? tr('Stick to contact', (R.M.end - R.M.re).toFixed(1) + ' s') : '');
}
function syncUi() {
  curFlight(); const press = (sel, at, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', b.dataset[at] === String(v))), H = !!S.hand, r44 = S.heli === 'r44', A = ART[S.heli];
  press('#kindPick [data-k]', 'k', S.kind); press('#heliPick [data-k]', 'k', S.heli); press('#stabPick [data-k]', 'k', S.stab); press('#reactPick [data-k]', 'k', H ? '' : S.react); press('#camSeg [data-v]', 'v', S.view); press('#chSeg [data-x]', 'x', flyCh);
  $('#sysBox').hidden = H; $('#stabBox').hidden = !r44; $('#dBox').hidden = S.react === 'none' || S.kind === 'coll'; $('#rBox').hidden = S.kind === 'coll'; $('#aBox').hidden = S.kind === 'coll'; $('#chSeg [data-x=spd]').hidden = !r44; $('#chSeg [data-x=del]').hidden = !r44 || H || S.kind === 'coll'; if ((flyCh === 'spd' || flyCh === 'del') && $('#chSeg [data-x=' + flyCh + ']').hidden) flyCh = 'g';
  const a = $('#aSl'), g = S.kind === 'gust'; a.min = g ? 10 : 3; a.max = g ? 40 : 10; a.value = S.amp; setOut('#aN', g ? 'Strength of the gust' : 'How hard he pushes'); setOut('#aOut', g ? S.amp + ' kt' : S.amp <= 4 ? 'gently' : S.amp <= 7 ? 'firmly' : 'hard'); $('#kSl').value = S.kt; setOut('#kOut', S.kt + ' kt'); const m = $('#mSl'); m.min = A.m0; m.max = A.m1; m.value = S.mass || A.m; setOut('#mOut', fmt(S.mass || A.m) + ' kg'); $('#dSl').value = S.delay; setOut('#dOut', S.delay ? S.delay.toFixed(2) + ' s' : 'at once');
  for (const [id, f] of SW) $(id).checked = !!f(); const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate); if (!H) $('#tSl').max = flEnd().toFixed(2);
  $('#handBtn').textContent = H ? 'End the flight' : 'Take the cyclic'; setOut('#hudT', A.n + ' · ' + (H ? 'you react' : KNAME[S.kind].toLowerCase()) + ' · ' + S.kt + ' kt'); setOut('#flyTbl', flyTable()); $('#flyCh').dataset.ch = flyCh; setOut('#chCap', CHC[flyCh] || '');
  if (LES) LES.refresh(); drawCharts(true); dirty = true; lastUi = 0;
}
function buildInfo() { $('#specs').innerHTML = [['Rubber stop, R66 (measured)', ST1 + '°'], ['Metal on the mast, R66 (measured)', ST2 + '°'], ['Normal flight, R66', 'under 6°'], ['R44 rotor speed', '408 rpm'], ['Speed in significant turbulence, Robinson', '60 to 70 kt'], ['Mast bumping accidents in New Zealand since 1991', '15, with 19 deaths']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse und Schleife ---------- */
function resizePx() { PX.k = 2 * Math.tan(camera.fov * DEG / 2) / Math.max(1, stage.clientHeight); BODU.uPx.value = PX.k / Math.min(2, renderer.getPixelRatio()); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
let gr0 = '';
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); resizePx(); const g = w + 'x' + h; if (g !== gr0 && FL && !tw) { gr0 = g; setCam(camPose(S.view)); lastAnchor = anker(); } dirty = true; schieb(); drawCharts(true); }
window.addEventListener('resize', resize);
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
let last = performance.now(), lastUi = 0;
function render(now, dt) {
  if (ORT[S.site].visible !== true || BODU.uSite.value !== siteIx()) ortSync(); placeHeli(dt || 0);
  if (tw) { const c = camPose(S.view), u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, a = anker(); camera.position.lerpVectors(tw.p0.clone().add(a), c.p, e); controls.target.lerpVectors(tw.t0.clone().add(a), c.t, e); camera.lookAt(controls.target); lastAnchor = a; if (u >= 1) tw = null; } else { followCam(); if (!fest()) controls.update(); }
  const cp = camera.position, gy = 0.5 + Math.max(0, hAt(cp.x, cp.z)); if (!fest() && cp.y < gy) { cp.y = gy; camera.lookAt(controls.target); }
  const nr = fest() ? 0.08 : clamp(cp.distanceTo(HP0) * 0.03, 0.1, 8); if (Math.abs(nr - camera.near) > camera.near * 0.15) { camera.near = nr; camera.updateProjectionMatrix(); }
  sunAt(HP0, S.view === 'head' ? 9 : 34); sky.position.copy(cp); zeichenStep(); schilder(); windStep(now / 1000); CU.step(); renderer.render(scene, camera); updLabels(); updCall(now);
}
function tick(now) { if (!window.LOWG_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) advance(dt); else heliUpdate(); render(now, S.play ? dt : 0); ui(now); }
function ui(now) { if (now - lastUi < 90) return; lastUi = now; const hh = hudHtml(); if (hudB._h !== hh) { hudB._h = hh; hudB.innerHTML = hh; } hudBild(); const ts = $('#tSl'); if (document.activeElement !== ts || S.play) ts.value = S.t; if (LES && LES.current >= 0) lesAfter(); if (S.hand) setOut('#flyTbl', flyTable()); drawCharts(); }

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
camera.up.set(0, 1, 0); setLage(); curFlight(); buildLessons(); buildInfo(); buildPractice(); applyTheme();
Rahmen.init({ onTab: n => { if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (S.quiz) { quizOff(); setLage(); re(); } else if (n === 'lessons' && S.hand) handOff(), re(); dirty = true; }, onLayout: resize });
if (LES.current < 0) { startAt(0); go('side', true); }
syncUi(); resize(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
