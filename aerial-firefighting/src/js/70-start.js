// Start: Flug abspielen, Ansagen, Kameras, Werte oben rechts, Menü «Fly», Abwurf von Hand, hell/dunkel, Grösse, Bildschleife.
/* ---------- Ablauf und Ansagen ---------- */
let EV = [], evI = 0, callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4200); }
const REACT = {
  dip: { norm: ['Normal', 'Into the wind'], heavy: ['Too heavy', 'High and hot'], snag: ['Bucket caught', 'Under water'], steep: ['Vortex ring', 'Steep, tailwind'], recover: ['Fly out of it', 'Forward'] },
  drop: { norm: ['Good drop', 'You set height and speed'], low: ['Too low', '20 ft'], high: ['Too high', '250 ft'], fast: ['Too fast', '70 kt'], uphill: ['Uphill', 'No way out'], hold: ['No drop', 'People on the line'] },
  smoke: { around: ['Around it', 'On the wind side'], into: ['Into the smoke', 'Nothing to see'] }, bare: { ok: ['Long line', '15 m or more'], short: ['Short line', 'Bucket collapsed'] },
};
// Ansagen aus dem Ablauf des Flugs: [Zeit, Farbe, Satz, Zusatz]
function mkEvents() {
  const R = FL, k = S.kind, E = R.ev, L = [], add = (t, ...m) => { if (t !== undefined && t !== null) L.push([t, ...m]); };
  if (k === 'dip' || k === 'trip') { add(E.appr === undefined ? undefined : 1, 'blue', 'Into the wind', 'Slow down above the water'); add(E.down, 'blue', 'Straight down', 'The bucket tips and sinks'); add(E.lift, 'blue', 'Lift vertically', 'Slowly out of the water'); add(E.go, 'green', 'Clear of the water', 'Now fly forward'); add(E.heavy, 'red', 'Too heavy', 'Torque at the limit'); if (E.heavy !== undefined) add(R.tDrop, 'amber', 'Open the valve', 'Less water, less mass'); add(E.snag, 'red', 'The bucket is caught', 'The pull is above its weight'); add(R.tRel, 'amber', 'Hook released', 'The helicopter is free'); }
  if (k === 'dip') { add(E.steep === undefined ? undefined : 1.2, 'amber', 'Steep, with a tailwind', 'To save time'); add(E.ring, 'red', 'Vortex ring', 'It falls into its own downwash'); add(E.out, 'green', 'Forward into clean air', ''); if (R.end === 'splash') add(R.tEnd, 'red', 'Into the water', ''); }
  if (k === 'drop' || k === 'trip') { add(E.run, S.react === 'uphill' ? 'amber' : 'blue', S.react === 'uphill' ? 'Uphill, with the wind' : 'Drop run', S.react === 'uphill' ? 'The slope comes closer' : 'Downhill, into the wind'); if (R.o.react === 'hold') add(E.exit, 'amber', 'People on the line', 'Valve stays closed, go around'); add(R.tDrop, 'green', 'Valve open', Math.round(R.hDrop / FTM / 5) * 5 + ' ft, ' + Math.round(R.vDrop / KTM) + ' kt'); if (R.held && R.tHitG !== undefined) add(R.tHitG + 3.2, R.held.m >= 16 ? 'green' : 'red', R.held.m >= 16 ? R.held.m + ' m of fire edge cooled' : R.o.v > 55 || R.o.H > 55 ? 'The water is too thin' : 'Little effect', S.react === 'low' ? 'But the bucket nearly hit the trees' : S.react === 'uphill' ? 'But there is hardly a way out' : ''); }
  if (k === 'smoke') { add(E.inside, 'red', 'Nothing to see', 'Rough and hot air'); if (S.react === 'around') add(4, 'blue', 'Around the smoke', 'On the side the wind comes from'); } if (k === 'bare') { add(R.tBad, 'amber', 'The bucket collapses', 'It flies like a rag'); add(R.tHit, 'red', 'Line in the tail rotor', ''); if (S.react === 'ok') add(4, 'green', '80 kt, long line', 'The bucket stays away from the tail'); }
  return L;
}
flHooks.push(() => { EV = mkEvents().sort((a, b) => a[0] - b[0]); setEv(); });
const setEv = () => { evI = EV.findIndex(e => e[0] >= S.t - 0.01); if (evI < 0) evI = EV.length; };
function heliUpdate() { if (S.hand || S.att) return; curFlight(); S.t = clamp(S.t, 0, flEnd()); S.h = stateAt(FL, S.t); }
function startAt(t) { curFlight(); S.t = clamp(t, 0, flEnd()); S.hold = 0; callT = 0; setEv(); heliUpdate(); }
// Zeitpunkt: Zahl, ['Fail', −3] (Punkt des Flugs) oder ['@lower', 1] (Beginn eines Abschnitts)
function tOf(f) { if (typeof f === 'number') return f; const p = f[0][0] === '@' ? FL.ev[f[0].slice(1)] : FL['t' + f[0]]; return Math.max(0, (p === null || p === undefined ? 0 : p) + f[1]); }
const t0Of = () => { curFlight(); return tOf(S.from); };
function advance(dt) {
  if (S.att) { attStep(dt); return; } if (S.hand) { handStep(dt); return; } if (S.kind === 'park') { S.t = (S.t + dt) % flEnd(); heliUpdate(); return; }
  if (S.t >= flEnd() - 0.01) { S.hold = (S.hold || 0) + dt; if (S.hold > 3 && !S.ask) startAt(t0Of()); return; }
  S.hold = 0; S.t = Math.min(flEnd(), S.t + dt * S.rate); heliUpdate(); while (evI < EV.length && EV[evI][0] <= S.t) { const e = EV[evI++]; if (!(S.ask && e[1] !== 'red' && e[1] !== 'amber')) say(e[1], e[2], e[3]); }
  if (S.ask && S.t >= S.ask.t) askNow();
}

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['fire', 'Fire', 'Fire'], ['side', 'Side', 'Side'], ['chase', 'Behind', 'Behind'], ['top', 'Top', 'Top'], ['crew', 'Ground', 'Ground'], ['pilot', 'Pilot', 'Pilot'], ['down', 'Down', 'Down']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
const phone = () => matchMedia('(max-width:820px)').matches, inCab = v => v === 'pilot' || v === 'down' || v === 'crew', fest = v => v === 'over' || v === 'fire' || v === 'att', crewOk = () => !S.hand && !S.att && ['park', 'dip', 'drop'].includes(S.kind);
const FOV = 38, tanF = Math.tan(FOV * DEG / 2), lenNow = () => FL.o.L + BK.leg + BK.hc;
// Bildmitte: zwischen Rotor und Kübel; nach dem Lösen rückt sie zum Hubschrauber
function anchorP() { const h = S.h, los = FL.tRel === undefined || S.att ? 0 : sstep(0, 4, h.t - FL.tRel), un = h.h + PIV - lenNow() * (1 - 0.6 * los), sw = 0.32 * (1 - los); if (dropSeite()) { const x = clamp(lerp(h.s, h.bs, sw), TGT.x - (S.react === 'uphill' ? 170 : 22), TGT.x + (S.react === 'uphill' ? 60 : 260)), g = hAt(x, runZ(x)); return V(x, g + (FL.o.H + lenNow() + 6) / 2, runZ(x)); } return V(lerp(h.s, h.bs, sw), (h.h + 3.3 + un) / 2, lerp(h.l, h.bl, sw)); }
// Abwurf von der Seite: vom Rotor bis zum Boden im Bild, nach dem Abwurf bleibt die Kamera bei der nassen Linie
const dropSeite = () => S.view === 'side' && S.kind === 'drop' && !S.hand && !S.att;
function frame(c) {
  const hud = $('#hud'), hw = hud && !S.hand && !S.att && getComputedStyle(hud).display !== 'none' ? hud.offsetWidth * (phone() ? 0.5 : 0.5) : 0; if (!hw) return c;
  const D = c.p.distanceTo(c.t), k = D * PX.k, fw = c.t.clone().sub(c.p).normalize(), rt = fw.cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) return c; rt.normalize().multiplyScalar(hw / 2 * k); return { t: c.t.clone().add(rt), p: c.p.clone().add(rt) };
}
// Richtung im Bild: Azimut von Norden im Uhrzeigersinn, Höhenwinkel
function richt(az, el) { const a = az * DEG, c = Math.cos(el * DEG); return V(Math.sin(a) * c, Math.sin(el * DEG), -Math.cos(a) * c); }
// ein fester Ausschnitt: Mitte t, halbe Breite w und halbe Höhe q sollen ins Bild
const blick = (t, az, el, w, q) => { const as = Math.max(0.4, camera.aspect), D = Math.max(w / (tanF * as), q / tanF); return { t, p: t.clone().addScaledVector(richt(az, el), D * S.zoom) }; };
function camPose(id) {
  const h = S.h, as = Math.max(0.5, camera.aspect), L = lenNow() + (dropSeite() ? FL.o.H : 0), H2 = (L + 9) / 2, W2 = Math.max(9, 0.42 * L), D = Math.max(H2 / 0.8 / tanF, W2 / (tanF * as * (as > 1.2 ? 0.62 : 0.9))) * S.zoom, t = anchorP(), hd = V(Math.cos(h.psi), 0, Math.sin(h.psi));
  if (id === 'pilot') { const e = [1.56, 1.98, 0.4], dn = S.kind === 'park' ? 14 : 9; return { p: bodyPt(e), t: bodyPt([e[0] + 20, e[1] - 20 * Math.tan(dn * DEG), e[2] - 0.7]), q: true }; }
  if (id === 'down') { const e = [1.5, 1.35, 1.42], p = bodyPt(e), t1 = V(h.s, h.h - L, h.l).addScaledVector(hd, -0.02).lerp(LP, h.b === '' ? 0.2 : 0.45); return { p, t: t1, up: hd }; }
  if (id === 'crew') { if (S.kind === 'drop') { const q = S.people && S.react !== 'hold' ? V(TGT.x + 6, 0, runZ(TGT.x) + 40) : S.people ? V(TGT.x - 13, 0, runZ(TGT.x) + 33) : V(GLADE.x + 18, 0, GLADE.z + 6); q.y = hAt(q.x, q.z) + 1.9; const m = V(TGT.x, hAt(TGT.x, runZ(TGT.x)) + (S.people ? 6 : 11), runZ(TGT.x)), k = clamp(1 - (HP0.distanceTo(m) - 30) / 130, 0, 1); return { p: q, t: m.lerp(LP, 0.55 * k) }; } if (S.kind === 'park') return { p: LP.clone().add(V(3.6, 1.5, 4.6)), t: LP.clone().add(V(0.4, 0.95, -0.3)) }; const q = V(-62, 0, 34); q.y = Math.max(hAt(q.x, q.z), LAKE.y) + 1.9; return { p: q, t: anchorP() }; }
  if (id === 'chase') { const k = D * 1.02, m = t; return frame({ t: m.clone().add(V(0, -0.5, 0)), p: m.clone().addScaledVector(hd, -k * 0.95).add(V(0, k * 0.27, 0)) }); }
  if (id === 'top') { if (S.kind === 'drop' || S.hand) return blick(V(S.hand ? 455 : TGT.x + 4, hAt(TGT.x, TGT.z), TGT.z + (S.hand ? 0 : 6)), 180, 88, S.hand ? 130 : 62, S.hand ? 62 : 50); if (S.kind === 'trip') return blick(V(415, 60, 0), 180, 88, 235, 175); const q = HP0.clone(), z = 19 / tanF * S.zoom / clamp(as, 0.62, 1.3) + 3; return frame({ t: q, p: q.clone().addScaledVector(hd, -z * 0.03).add(V(0, z, 0)) }); }
  if (id === 'over') return as < 0.95 ? blick(V(170, 70, 20), 212, 26, 330, 190) : blick(V(135, 70, 10), 200, 19, 470, 170);
  if (id === 'fire') return blick(V(425, 70, 5), as < 0.95 ? 246 : 232, 30, 190, 128);
  if (id === 'att') return as < 0.95 ? blick(V(400, 55, 5), 240, 48, 175, 210) : blick(V(415, 60, 5), 216, 38, 225, 140);
  const nord = S.kind === 'bare' || S.kind === 'smoke' ? 8 : 180; return frame({ t, p: t.clone().addScaledVector(richt(S.kind === 'drop' || S.kind === 'trip' && h.s > 250 ? 176 : nord, S.kind === 'drop' ? 17 : 3), D * (S.kind === 'drop' ? 1.08 : 1)) });
}
let tw = null, lastAnchor = null;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
const dreht = v => v === 'chase';
function go(id, instant) {
  if (id === 'crew' && !crewOk()) id = 'side'; if (S.att) id = 'att'; else if (id === 'att') id = 'over'; const cab0 = inCab(S.view); S.view = id; S.uCh = null; const cab = inCab(id); controls.enabled = !cab; heliUpdate(); placeHeli(0); worldStep(0); const f = id === 'pilot' ? 68 : id === 'down' ? (FL.o.L > 28 ? 42 : 54) : id === 'crew' ? (S.kind === 'drop' ? 58 : 34) : FOV; if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); } resizePx(); glasInnen(id === 'pilot' || id === 'down'); const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); const an = anchorP(), weit = lastAnchor && lastAnchor.distanceTo(an) > 160; lastAnchor = an;
  if (instant || cab || cab0 || weit || matchMedia('(prefers-reduced-motion: reduce)').matches) { setCam(c); if (!cab) controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone().sub(lastAnchor), t0: controls.target.clone().sub(lastAnchor), s: performance.now(), d: 1000 }; dirty = true;
}
const _up = V(0, 1, 0);
function setCam(c) { camera.position.copy(c.p); controls.target.copy(c.t); if (c.up) camera.up.copy(c.up); else if (c.q) camera.up.copy(_up.set(0, 1, 0).applyQuaternion(KIPP.quaternion)); else camera.up.set(0, 1, 0); camera.lookAt(c.t); camera.up.set(0, 1, 0); }
function followCam() {
  const an = anchorP(); if (inCab(S.view)) { setCam(camPose(S.view)); lastAnchor = an; return; }
  if (dreht(S.view)) { const c = camPose(S.view); if (!lastAnchor || !S.uCh) setCam(c); else { camera.position.add(c.p.clone().sub(S.uCh.p)); controls.target.add(c.t.clone().sub(S.uCh.t)); } S.uCh = c; lastAnchor = an; return; }
  S.uCh = null; if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; if (fest(S.view) || S.view === 'top' && S.kind !== 'park' && S.kind !== 'dip' && S.kind !== 'smoke' && S.kind !== 'bare') return; if (d.length() > 160) { setCam(camPose(S.view)); return; } camera.position.add(d); controls.target.add(d);
}

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
const bar = (n, u, cls, txt) => `<div class="tq ${cls || ''}"><span>${n}</span><i><u style="width:${(clamp(u, 0, 1) * 100).toFixed(1)}%"></u></i><b>${txt}</b></div>`;
function hudHtml() {
  const h = S.h, k = S.hand ? 'hand' : S.kind, kgN = hookKg(h), p = clamp((h.P || 0) / FL.pa, 0, 1.2); let t = ''; if (S.att) return '';
  if (k === 'park') { t = row('Bucket', '1,000 L') + row('Bucket, empty', BK.m + ' kg') + row('Line', S.L + ' m') + row('Hook limit', fmt(HK.hook) + ' kg') + row('Maximum mass', fmt(HK.max) + ' kg'); return '<table>' + t + '</table>'; }
  t += row('Water', h.b === '' ? 'bucket gone' : fmt(Math.round(h.W / 10) * 10) + ' L'); if (k === 'dip' || k === 'trip') t += row('Load on the hook', kgv(kgN), kgN > (BK.m + BK.vol * S.fill) * G / G * 1.12 ? 'bad' : 'ok', k === 'trip');
  if (k === 'dip') t += row('Rate of descent', h.w < -0.15 ? rund(-h.w * FPM, 10) + ' ft/min' : '0 ft/min', h.w * FPM < -500 && h.as / KTM < 30 ? 'bad' : 'ok'); if (k === 'drop' || k === 'hand' || k === 'trip') t += row('Bucket above ground', lakeR(h.bs, h.bl) < 1 ? 'lake' : ftR(Math.max(0, h.agl)), h.agl < 8 && lakeR(h.bs, h.bl) > 1 ? 'bad' : 'ok'); t += row('Airspeed', Math.round(h.as / KTM) + ' kt', k === 'bare' && h.as / KTM > 81 ? 'bad' : 'ok', k === 'dip'); if (k === 'hand' || k === 'drop') t += row('Ground speed', Math.round(Math.hypot(h.us, h.ul) / KTM) + ' kt'); if (k === 'smoke') { const s = smokeAt(h.s, h.l, h.h); t += row('Visibility', s > 0.6 ? 'almost none' : s > 0.15 ? 'poor' : 'good', s > 0.15 ? 'bad' : 'ok'); } if (k === 'bare') { const g = gapNow(); t += row('Line to tail rotor', g === null || g < 0.3 ? 'contact' : g.toFixed(1) + ' m', g === null || g < 1 ? 'bad' : 'ok'); }
  return '<table>' + t + '</table><div class="tqs">' + bar('Torque', p, p > 0.995 ? 'off' : p > 0.9 ? 'hi' : '', Math.round(Math.min(p, 1.02) * 100) + '%') + '</div>';
}
const hudB = $('#hudB'), callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; if (k) $('#hint').classList.add('gone'); callEl.innerHTML = k ? `<b>${k.s}</b>${k.b ? `<small>${k.b}</small>` : ''}` : ''; }
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menü «Fly» ---------- */
const KN = { trip: ['One full trip', 'Lake, fire, lake'], dip: ['Taking water', 'In the lake'], drop: ['The drop', 'At the fire edge'], smoke: ['Smoke', 'Around or into it'], bare: ['Empty bucket', 'Tail rotor'] };
const FROM0 = () => S.kind === 'park' ? 0 : S.kind === 'trip' ? 0 : FROMR[S.kind][S.react];
$('#kindPick').innerHTML = Object.entries(KN).map(([k, [a, b]], i) => `<button type="button" data-k="${k}"${i === 0 ? ' class="wide"' : ''}>${a}<small>${b}</small></button>`).join('');
const re = v => { attOff(); handOff(); FL_KEY = ''; curFlight(); startAt(t0Of()); S.play = true; go(v || S.view); syncUi(); };
function setKind(k, o) { attOff(); handOff(); Object.assign(S, S0, { kind: k, react: KIND[k].react[0] || 'norm' }, KDEF[k], o || {}); callT = 0; if (k !== 'park' && !KIND[k].react.includes(S.react)) S.react = KIND[k].react[0]; }
$$('#kindPick [data-k]').forEach(b => b.addEventListener('click', () => { setKind(b.dataset.k); S.from = FROM0(); re(S.view); }));
$('#reactPick').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.react = b.dataset.r; S.people = b.dataset.r === 'hold'; heavyAir(S.react); S.from = FROM0(); re(); });
const sl = (id, f, neu) => $(id).addEventListener('input', e => { f(+e.target.value); if (S.hand) { syncUi(); return; } curFlight(); if (neu) startAt(t0Of()); else { S.t = Math.min(S.t, flEnd()); setEv(); heliUpdate(); } syncUi(); });
sl('#lSl', v => { S.L = v; }); sl('#flSl', v => { S.fill = v / 100; }); sl('#hSl', v => { S.H = v; }); sl('#vSl', v => { S.v = v; }); sl('#wsSl', v => { S.ws = v; }); sl('#paSl', v => { S.pa = v; }); sl('#oatSl', v => { S.oat = v; }); sl('#fuSl', v => { S.fuel = v; }); $('#lSl').addEventListener('change', () => { if (S.hand) handOn(); else go(S.view); }); for (const id of ['#hSl', '#vSl', '#wsSl']) $(id).addEventListener('change', () => { if (!S.hand) { startAt(t0Of()); S.play = true; syncUi(); } });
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

/* ---------- Abwurf von Hand, mit demselben Rechenkern: Anflug hangabwärts zur blauen Linie, dann das Ventil öffnen ---------- */
const KEYS = { w: 'u', s: 'd', ArrowUp: 'f', ArrowDown: 'b', ArrowLeft: 'l', ArrowRight: 'r', e: 'o', Enter: 'o' }, HIN = { k: {}, c: 0, sx: 0, sy: 0, o: 0 }; let handQ = null, handEnd = null;
function handOn() {
  const keep = { L: Math.max(15, S.L), ws: S.ws, view: S.hand && S.view !== 'top' ? S.view : S.hand ? 'top' : 'chase' }; setKind('drop', keep); quizOff(); handQ = mkSim(flOpt({ hand: 'drop' })); handQ.rec(); const R = handQ.R; R.n = 1; R.last = 1e9; FL = R; FL_KEY = ''; EV = []; handEnd = null; Object.assign(HIN, { k: {}, c: 0, sx: 0, sy: 0, o: 0 });
  S.hand = 'drop'; S.play = true; S.rate = 1; S.acc = 0; S.t = 0; document.body.classList.add('hand-on'); handStep(0.06); go(S.view, true); syncUi(); say('blue', 'Fly along the blue line', 'Then open the valve', 7000);
}
function handOff() { if (!S.hand) return; S.hand = null; handQ = null; handEnd = null; FL_KEY = ''; document.body.classList.remove('hand-on'); controls.enabled = true; }
function handStep(dt) {
  const Q = handQ, K = HIN.k, D = dt * S.rate; if (handEnd && handEnd.stop) return; const tx = clamp((K.r ? 1 : 0) - (K.l ? 1 : 0) + HIN.sx, -1, 1), ty = clamp((K.f ? 1 : 0) - (K.b ? 1 : 0) + HIN.sy, -1, 1), q = Math.min(1, D * 5); Q.cmd.x += (tx - Q.cmd.x) * q; Q.cmd.y += (ty - Q.cmd.y) * q; Q.cmd.z = clamp((K.u ? 1 : 0) - (K.d ? 1 : 0) + HIN.c, -1, 1); if (K.o || HIN.o) Q.cmd.drop = true;
  S.acc += D; const R = FL; while (S.acc >= R.dt) { S.acc -= R.dt; if (Q.s.h > hAt(Q.s.s, Q.s.l) + 140) Q.cmd.z = Math.min(0, Q.cmd.z); Q.step(); Q.rec(); R.n = R.T.length; const s = Q.s; if (handEnd) continue;
    if (R.tGnd !== undefined && Q.b.W > 1) { handEnd = { bad: true, stop: true }; say('red', 'The bucket hit the ground', 'Stay higher', 9000); syncUi(); break; }
    if (s.h < hAt(s.s, s.l) + 3) { handEnd = { bad: true, stop: true }; say('red', 'Too low', '', 9000); syncUi(); break; }
    if (R.tDrop !== undefined && Q.b.W < 1) { const t1 = Math.max(...R.pk.map(p => p.t + p.tf)); if (s.t > t1 + 0.6) { R.wet = splat(R.pk, 1e9); const e = held(F0, R.wet), hf = R.hDrop / FTM, v = R.vDrop / KTM; handEnd = { m: e.m, h: hf, v, bad: e.m < 16 }; const tip = e.m >= 24 ? 'Well placed' : hf > 160 ? 'Too high, the water is thin' : v > 45 ? 'Too fast, the water is thin' : e.best < 0.5 ? 'Beside the fire edge' : 'Closer to the line'; say(e.m >= 24 ? 'green' : e.m > 0 ? 'amber' : 'red', e.m + ' m of fire edge cooled', tip, 9000); syncUi(); break; } }
    if (s.t > 100 || Math.hypot(s.s - 430, s.l - 90) > 420) { handEnd = { bad: true, stop: true }; say('amber', 'Too far from the fire', 'Try again', 9000); syncUi(); break; } }
  const i = R.n - 1, h = { t: R.T[i], ph: R.PH[i], b: R.BT[i] }; for (const c of CHAN) h[c] = R[c][i]; S.h = h; S.t = R.T[i];
}
const handAus = () => { handOff(); setKind('drop'); S.from = FROM0(); re('side'); };
$('#handBtn').addEventListener('click', () => { if (S.hand && !handEnd) handAus(); else handOn(); }); $('#handX').addEventListener('click', () => { if (handEnd) handOn(); else handAus(); });
{ const e = $('#cabO'), on = ev => { HIN.o = 1; ev.preventDefault(); }, off = () => { HIN.o = 0; }; e.addEventListener('pointerdown', on); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) e.addEventListener(n, off); }
$$('#srcPick [data-s]').forEach(b => b.addEventListener('click', () => attOn(b.dataset.s))); $$('[data-hilf]').forEach(b => b.addEventListener('click', () => attHilf(b.dataset.hilf))); $('#attNew').addEventListener('click', () => attOn(S.src));
{ const e = $('#stR'), k = e.querySelector('i'); let pid = null; const mv = ev => { const r = e.getBoundingClientRect(), q = r.width / 2; let x = (ev.clientX - r.left - q) / (q * 0.75), y = -(ev.clientY - r.top - q) / (q * 0.75); const l = Math.max(1, Math.hypot(x, y)); x /= l; y /= l; HIN.sx = x; HIN.sy = y; k.style.transform = `translate(${x * q * 0.6}px,${-y * q * 0.6}px)`; }; e.addEventListener('pointerdown', ev => { pid = ev.pointerId; e.setPointerCapture(pid); mv(ev); ev.preventDefault(); }); e.addEventListener('pointermove', ev => { if (ev.pointerId === pid) mv(ev); }); const up = ev => { if (ev.pointerId !== pid) return; pid = null; HIN.sx = HIN.sy = 0; k.style.transform = ''; }; e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up); }
for (const [id, v] of [['#cabU', 1], ['#cabD', -1]]) { const e = $(id), on = ev => { HIN.c = v; ev.preventDefault(); }, off = () => { HIN.c = 0; }; e.addEventListener('pointerdown', on); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) e.addEventListener(n, off); }

const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`;
function flyTable() {
  const R = FL, l = maxWater(atmo(S.pa, S.oat), S.fuel), k = S.kind; if (S.hand) return handEnd && handEnd.m !== undefined ? tr('Fire edge cooled', handEnd.m + ' m', handEnd.bad ? 'bad' : 'good') + tr('Height of the bucket', fmt(Math.round(handEnd.h / 5) * 5) + ' ft', handEnd.h > 160 || handEnd.h < 30 ? 'bad' : 'good') + tr('Ground speed', Math.round(handEnd.v) + ' kt', handEnd.v > 45 ? 'bad' : 'good') : '';
  let h = k === 'bare' ? '' : tr('Most water you can lift', l.L >= BK.vol ? '1,000 L, bucket full' : fmt(Math.floor(l.L / 10) * 10) + ' L, ' + LIMN[l.k], l.L < BK.vol * S.fill ? 'bad' : 'good');
  if (R.held && R.tDrop !== undefined && (k === 'drop' || k === 'trip')) { const mx = Math.max(...R.wet); h += tr('Fire edge cooled', R.held.m + ' m', R.held.m < 16 ? 'bad' : 'good') + tr('Most water on the ground', mx.toFixed(1) + ' L/m²') + tr('Falling time', fallT(R.hDrop).toFixed(1) + ' s') + tr('Lost on the way', Math.round(lossF(R.hDrop) * 100) + '%'); } if (k === 'bare') h += tr('Closest to the tail rotor', R.gap < 0.3 ? 'contact' : R.gap.toFixed(1) + ' m', R.gap < 1 ? 'bad' : 'good') + tr('Largest angle of the line', Math.round(Math.min(90, R.angMax)) + '°'); if (k === 'dip') h += tr('Highest rate of descent', fmt(Math.round(-Math.min(...R.w) * FPM / 10) * 10) + ' ft/min', Math.min(...R.w) < -4 ? 'bad' : 'good'); if (k === 'smoke') h += tr('In the smoke', R.ev.inside === undefined ? 'no' : 'yes', R.ev.inside === undefined ? 'good' : 'bad'); return h;
}
function syncUi() {
  curFlight(); const press = (sel, at, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', b.dataset[at] === String(v))), Z = S.hand ? 'hand' : S.att ? 'att' : S.kind, vb = $('#camSeg').querySelector('[data-v="crew"]'); vb.style.display = crewOk() ? '' : 'none'; $('#camSeg').style.display = S.att ? 'none' : '';
  press('#kindPick [data-k]', 'k', Z); press('#camSeg [data-v]', 'v', S.view); press('#srcPick [data-s]', 's', S.att ? S.src : ''); $('#handBtn').setAttribute('aria-pressed', !!S.hand); const rp = $('#reactPick'); $('#reactBox').hidden = !REACT[Z]; if (REACT[Z] && rp._k !== Z) { rp._k = Z; rp.innerHTML = Object.entries(REACT[Z]).map(([r, [a, b]]) => `<button type="button" data-r="${r}">${a}<small>${b}</small></button>`).join(''); } press('#reactPick [data-r]', 'r', S.react);
  $('#lSl').value = S.L; setOut('#lOut', (S.kind === 'bare' && S.react === 'short' ? 5.6 : S.L) + ' m'); $('#flSl').value = S.fill * 100; setOut('#flOut', fmt(S.fill * 1000) + ' L'); $('#hSl').value = S.H; setOut('#hOut', ftR(S.H)); $('#vSl').value = S.v; setOut('#vOut', S.v + ' kt'); $('#wsSl').value = S.ws; setOut('#wsOut', S.ws + ' kt'); $('#paSl').value = S.pa; setOut('#paOut', fmt(S.pa) + ' ft'); $('#oatSl').value = S.oat; setOut('#oatOut', String(S.oat).replace('-', '\u2212') + ' °C'); $('#fuSl').value = S.fuel; setOut('#fuOut', S.fuel + ' kg');
  $('#dropBox').hidden = !(Z === 'drop' && S.react === 'norm' || Z === 'trip'); $('#lBox').hidden = S.kind === 'bare' && S.react === 'short'; $('#flBox').hidden = Z === 'bare'; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate); if (!S.hand && !S.att) $('#tSl').max = flEnd().toFixed(2); $('#timebar').style.display = S.kind === 'park' ? 'none' : '';
  setOut('#handBtn', (S.hand ? (handEnd ? 'Try again' : 'Stop') : 'Fly the drop') + '<small>Open the valve at the right moment</small>'); $('#handX').textContent = handEnd ? 'Try again' : 'Stop'; setOut('#hudT', 'H125 · ' + (S.hand ? 'you fly' : S.kind === 'park' ? 'the bucket' : KN[S.kind][0].toLowerCase())); setOut('#flyTbl', flyTable()); $('#attBox').hidden = !S.att; if (S.att) setOut('#attTbl', attTable()); $('#attHelp').hidden = !(S.att && !S.att.end); $('#attNew').hidden = !(S.att && S.att.end);
  const ch = { trip: 'pat', dip: S.react === 'snag' ? 'ten' : S.react === 'steep' || S.react === 'recover' ? 'vrs' : 'lift', drop: 'pat', smoke: 'lift', bare: 'gap', hand: 'pat', park: 'lift', att: 'turn' }[Z]; $('#flyCh').dataset.ch = ch; $('#flyCh').hidden = Z === 'hand' || Z === 'smoke';
  if (LES) LES.refresh(); drawCharts(true); dirty = true; lastUi = 0;
}
function buildInfo() { $('#specs').innerHTML = [['H125 cargo hook', '1,400 kg'], ['H125 maximum mass with load', '2,800 kg'], ['H125 VNE with a bucket', '80 kt'], ['Long line with a bucket', '≥ 15 m'], ['1 L of water', '1 kg'], ['Coverage level 1', '0.4 L/m²'], ['Conifer forest needs level', '2 to 4'], ['Flames for hand tools', '≤ 1.2 m']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Welt je Bild ---------- */
let feuW = new Float32Array(FN), feuN = -1, feuKey = '';
function worldStep(sofort) {
  schildStep(); const cp = camera.position; GRASG.forEach(m => { m.visible = Math.min(Math.hypot(cp.x - 248, cp.z), Math.hypot(cp.x + 52, cp.z - 26), Math.hypot(cp.x - GLADE.x, cp.z - GLADE.z)) < 230; }); const now = performance.now() / 1000; BODU.uZeit.value = SEE.U.uT.value = now % 3600; FLAM.m.uniforms.uT.value = now % 600;
  if (S.att) { feuerSync(S.att.F, S.att.W, 'a' + S.att.o.src + Math.round(S.att.F.t * 5) + '|' + S.att.n, sofort); wasserStep({ o: { ws: FIRE_WS }, pk: atW }, S.t); if (DAMPF) { if (atS) DAMPF.set(V(atS.l.a[0], hAt(...atS.l.a), atS.l.a[1]), V(atS.l.b[0], hAt(...atS.l.b), atS.l.b[1]), S.t - atS.t - 0.4, now); else DAMPF.o.visible = false; } return; }
  const R = FL, t = S.t, pk = R.pk || []; let n = 0; for (const p of pk) if (p.t + p.tf <= t) n++; n = Math.ceil(n / 6) * 6; const key = (S.hand ? 'h' + (R.id = R.id || Math.random()) : FL_KEY) + n; if (key !== feuKey) { feuKey = key; feuW = new Float32Array(FN); if (n) splat(pk.slice().sort((a, b) => a.t + a.tf - b.t - b.tf).slice(0, n).map(p => Object.assign({}, p, { t: 0, tf: 0 })), 1, feuW); }
  feuerSync(F0, feuW, n ? 'f' + key : 'f0', sofort); wasserStep(R, t); if (DAMPF) { if (pk.length > 8 && n) { const a = pk[4], b = pk[pk.length - 5], t0 = R.tHitG || Math.min(...pk.map(p => p.t + p.tf)); DAMPF.set(V(a.x, hAt(a.x, a.z), a.z), V(b.x, hAt(b.x, b.z), b.z), t - t0, now); } else DAMPF.o.visible = false; }
}
/* ---------- Grösse und Schleife ---------- */
function resizePx() { PX.k = 2 * Math.tan(camera.fov * DEG / 2) / Math.max(1, stage.clientHeight); BODU.uPx.value = PX.k; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); resizePx(); dirty = true; drawCharts(true); }
window.addEventListener('resize', resize);
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
let last = performance.now(), lastUi = 0;
function render(now, dt) {
  placeHeli((dt || 0) * S.rate);
  if (tw) { const c = camPose(S.view), u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, a = anchorP(); camera.position.lerpVectors(tw.p0.clone().add(a), c.p, e); controls.target.lerpVectors(tw.t0.clone().add(a), c.t, e); camera.lookAt(controls.target); lastAnchor = a; if (u >= 1) tw = null; } else { followCam(); if (!inCab(S.view)) controls.update(); }
  const cp = camera.position; if (!inCab(S.view)) { const g = hAt(cp.x, cp.z) + 1.6; if (cp.y < g) { cp.y = g; camera.lookAt(controls.target); } }
  const nr = S.view === 'pilot' || S.view === 'down' ? 0.08 : clamp(cp.distanceTo(controls.target) * 0.03, 0.15, 12); if (Math.abs(nr - camera.near) > camera.near * 0.15) { camera.near = nr; camera.updateProjectionMatrix(); }
  zeichenStep(); if (S.att) attBild(); else AZ.visible = AN.visible = false; worldStep(); if (RAUCH) RAUCH.bild(now / 1000, HP0, true); const mid = anchorP(), wt = fest(S.view) || S.view === 'top'; mid.y = Math.max(mid.y - lenNow() / 2, hAt(mid.x, mid.z)); if (wt) mid.set(400, 40, 20); sunAt(mid, wt ? 420 : 46 + S.L * 0.9); sky.position.copy(cp); CU.step();
  renderer.render(scene, camera); updLabels(); updCall(now);
}
function tick(now) { if (!window.FIRE_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) advance(dt); else heliUpdate(); render(now, S.play ? dt : 0); ui(now); }
function ui(now) { if (now - lastUi < 110) return; lastUi = now; document.body.classList.toggle('hud-off', !!S.att); if (S.att) setOut('#attTbl', attTable()); const hh = hudHtml(); if (hudB._h !== hh) { hudB._h = hh; hudB.innerHTML = hh; } const ts = $('#tSl'); if (document.activeElement !== ts || S.play) ts.value = S.t; if (LES && LES.current >= 0) lesAfter(); drawCharts(); }

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; }); controls.maxDistance = 2500; camera.far = 60000;
camera.up.set(0, 1, 0); setKind('trip', { from: ['@go', -6] }); curFlight(); startAt(t0Of()); buildLessons(); buildInfo(); buildPractice(); applyTheme();
Rahmen.init({ onTab: n => { if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (S.quiz) { quizOff(); re(); if (n === 'attack') attOn(); } else if (S.att && n !== 'attack') { setKind('trip'); S.from = FROM0(); re('over'); } else if (n === 'lessons' && S.hand) handAus(); else if (n === 'attack' && !S.att) attOn(); dirty = true; }, onLayout: resize });
if (LES.current < 0) { startAt(t0Of()); go('over', true); }
syncUi(); resize(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
