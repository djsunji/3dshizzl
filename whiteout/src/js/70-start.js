// Start: Flug abspielen, Ansagen, Licht, Kameras, Werte oben rechts, Menü «Fly», selbst landen, hell/dunkel, Grösse, Bildschleife.
/* ---------- Ablauf und Ansagen ---------- */
let EV = [], evI = 0, callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4200); }
const REACT = { low: { stay: ['Stay in the hover', 'Search for the ground'], go: ['Go around', 'Climb at once'] }, dep: { max: ['High power', 'Vertical climb'], slow: ['Low hover first', 'Then climb'] }, flat: { on: ['Press on', 'Straight ahead'], turn: ['Turn back', '180° and climb'] } };
const HURT = () => HK().gear === 'skids' ? 'skid' : 'wheel';
function mkEvents() {
  const R = FL, k = S.kind, L = [], add = (t, ...m) => { if (t !== undefined && t !== null) L.push([t, ...m]); }, p = n => { const i = R.PH.indexOf(n); return i < 0 ? null : R.T[i]; }, cl = snow() ? 'Snow' : 'Dust';
  if (k === 'nohov') { add(R.tCl, 'blue', cl + ' cloud starts', 'Behind the cockpit'); if (R.tGo !== null) { add(R.tLost, 'red', 'Reference lost', 'It was too far away'); add(R.tGo + 0.8, 'amber', 'Go around', 'Climb vertically'); } add(R.tTD, 'green', 'Touchdown', R.vis[Math.round(R.tTD / R.dt)] > 25 ? 'Before the cloud arrives' : 'The cloud arrives now'); }
  if (k === 'high') { add(p('blow'), 'blue', 'High hover', 'Wait and watch the ground'); add(R.tClr, 'green', 'Ground is clear', 'Descend vertically'); add(R.tTD, 'green', 'Touchdown', 'Reference always in sight'); add(R.tGo, 'amber', 'It does not clear', 'Leave, choose another site'); }
  if (k === 'run') { add(R.tCl, 'blue', cl + ' cloud starts', 'Behind the tail'); add(R.tTD, 'green', 'Touchdown', 'Still moving forward'); }
  if (k === 'low') { add(R.tCl, 'amber', 'The cloud builds up', 'Low and slow'); add(R.tLost, 'red', 'Reference lost', ''); if (R.o.react === 'go') { add(R.tGo, 'amber', 'Go around', 'Climb vertically'); add(R.tGo === null ? null : R.tGo + 5, 'green', 'Out of the cloud', ''); } else if (R.end === 'rolled') { add(Math.min(R.tTD - 0.6, R.tLost + 1.8), 'red', 'Drift to the right', 'Nobody notices'); add(R.tTD, 'red', 'The ' + HURT() + ' catches', 'Pivot point'); add(R.tHit, 'red', 'Rolled over', ''); } else add(R.tTD, 'green', 'Touchdown', 'Reference in sight'); }
  if (k === 'dep') { add(R.o.react === 'max' ? p('climb') : p('lift'), 'blue', R.o.react === 'max' ? 'High power' : 'Low hover', R.o.react === 'max' ? 'Vertical climb' : 'The cloud builds up'); if (R.o.react === 'max') { const i = R.h.findIndex(h => h > 13 * HK().R / 5.35); add(i < 0 ? null : R.T[i], 'green', 'Above the cloud', 'Now accelerate'); } else { add(R.end === 'rolled' ? R.tLost : null, 'red', 'Reference lost', ''); add(R.end === 'rolled' ? R.tTD : null, 'red', 'The ' + HURT() + ' catches', ''); add(R.tHit, 'red', 'Rolled over', ''); } }
  if (k === 'flat') { add(R.tRe, 'amber', 'Turn back', 'On instruments, climb'); add(R.o.react === 'turn' ? R.tEnd - 3.5 : null, 'green', 'Back to clear air', ''); add(R.tTD, 'red', 'Into the snow', 'Level flight, rising ground'); } return L;
}
flHooks.push(() => { EV = mkEvents().sort((a, b) => a[0] - b[0]); setEv(); });
const setEv = () => { evI = EV.findIndex(e => e[0] >= S.t - 0.01); if (evI < 0) evI = EV.length; };
function stateSync() { if (S.hand) return; curFlight(); S.t = clamp(S.t, 0, flEnd()); S.h = stateAt(FL, S.t); }
function startAt(t) { curFlight(); S.t = clamp(t, 0, flEnd()); S.hold = 0; callT = 0; setEv(); stateSync(); }
// Zeitpunkt: Zahl, ['Lost', −3] (Punkt des Flugs) oder ['@blow', 1] (Beginn eines Abschnitts)
function tOf(f) { if (typeof f === 'number') return f; let p; if (f[0][0] === '@') { const i = FL.PH.indexOf(f[0].slice(1)); p = i < 0 ? null : FL.T[i]; } else p = FL['t' + f[0]]; return Math.max(0, p === null || p === undefined ? 0 : p + f[1]); }
const t0Of = () => { curFlight(); return tOf(S.from); };
function advance(dt) {
  if (S.hand) { handStep(dt); return; }
  if (S.t >= flEnd() - 0.01) { S.hold = (S.hold || 0) + dt; if (S.hold > (S.kind === 'hold' ? 0 : 3) && !S.ask) startAt(t0Of()); return; }
  S.hold = 0; S.t = Math.min(flEnd(), S.t + dt * S.rate); stateSync(); while (evI < EV.length && EV[evI][0] <= S.t) { const e = EV[evI++]; if (!(S.ask && !S.ask.on)) say(e[1], e[2], e[3]); }
  if (S.ask && S.t >= S.ask.t) askNow();
}

/* ---------- Bühne: Ort, Licht, Farben ---------- */
let stK = '';
function stageSync() {
  const k = [SITEOF(S.surf), S.surf, S.k, S.night, S.light, S.far].join(); if (k === stK) return; const n0 = stK.split(',')[3], neu = n0 !== String(S.night) || stK.split(',')[0] !== SITEOF(S.surf) || stK.split(',')[4] !== S.light; stK = k; ortSync(); if (neu) applyTheme(); cloudCol(); dirty = true;
}
themeHooks.push(d => {
  const sn = snow(), fl = S.light !== 'sun' && !S.night, w = S.light === 'white'; BODU.uFlat.value = fl ? 1 : 0; const c = w ? '#dfe4ea' : '#e4e9ef'; BODU.uFlatC.value.set(c); skyU.uHazeC.value.set(fl ? c : d ? '#18233a' : sn ? '#d5e2ef' : '#e2d2b8'); skyU.uHaze.value = fl ? 2 : 0.75; skyU.uHigh.value = 0.45;
  scene.fog.color.set(fl ? c : d ? '#141d31' : sn ? '#cfdeee' : '#dfcfb4'); if (fl) { hemiL.intensity = 1.15; hemiL.color.set('#eef2f6'); hemiL.groundColor.set('#dfe5ec'); keyL.intensity = 0.0; } else if (!d) { hemiL.groundColor.set(sn ? '#b9c8da' : '#a98f68'); hemiL.intensity = 0.62; keyL.intensity = 2.0; } else { hemiL.intensity = 0.2; keyL.intensity = 0.22; } keyL.castShadow = !fl; cloudCol();
});
const fogOf = () => S.light === 'white' && !S.night ? 0.017 : S.light === 'flat' && !S.night ? 0.0022 : snow() ? 0.00007 : 0.00014;

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['side', 'Side', 'Side'], ['chase', 'Behind', 'Behind'], ['top', 'Top', 'Top'], ['ground', 'Ground', 'Ground'], ['pilot', 'Pilot', 'Pilot']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
const phone = () => matchMedia('(max-width:820px)').matches, inCab = v => v === 'pilot' || v === 'ground', gN = () => gH(SITEOF(S.surf), S.h.x, S.h.z);
// Ausschnitt: halbe Breite (m, H125), Blickrichtung von vorn nach rechts (Grad), Höhenwinkel der Übersicht
const BOX = { nohov: [23, 122, 17], high: [25, 122, 17], run: [24, 122, 16], low: [21, 122, 17], dep: [23, 122, 16], hold: [19, 128, 16], flat: [26, 118, 10] };
const FOV = 38, tanF = Math.tan(FOV * DEG / 2), DIR = (az, el) => { const a = az * DEG, c = Math.cos(el * DEG); return V(Math.cos(a) * c, Math.sin(el * DEG), Math.sin(a) * c); };
// Bildmitte: nah am Platz zwischen Hubschrauber und Aufsetzpunkt, weiter weg der Hubschrauber
function anchorP() { const h = S.h, s = HK().R / 5.35, p = V(h.x, h.h + 1.6, h.z); if (S.kind === 'flat' || S.kind === 'hold' && S.kt) return p; const L = Math.hypot(h.x, h.z), f = 0.55 + 0.45 * sstep(24 * s, 90 * s, L); return V(h.x * f, clamp(h.h * (0.5 + 0.5 * sstep(8, 40, h.h)) + 1.8 * s, 1.8 * s, 1e4), h.z * f); }
function frame(c) { const hud = $('#hud'), hw = !phone() && hud && getComputedStyle(hud).display !== 'none' ? hud.offsetWidth * 0.5 : 0; if (!hw) return c; const D = c.p.distanceTo(c.t), k = D * PX.k, rt = c.t.clone().sub(c.p).normalize().cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) return c; rt.normalize().multiplyScalar(hw / 2 * k); return { t: c.t.clone().add(rt), p: c.p.clone().add(rt) }; }
function camPose(id) {
  const B = BOX[S.kind], h = S.h, s = HK().R / 5.35, t = anchorP(), as = Math.max(0.5, camera.aspect), L = S.kind === 'flat' || S.kind === 'hold' ? 0 : Math.min(26, Math.hypot(h.x, h.z) / s), D = (B[0] + 0.22 * L) * s * S.zoom * (1 + 0.6 * sstep(10, 45, h.h - gN())) / (tanF * clamp(as, 0.62, 1.6));
  if (id === 'pilot') { const e = HK().eye, r = refP(), q = bodyPt(e), dx = r.x - q.x, dz = r.z - q.z, L = Math.hypot(dx, dz), a0 = Math.atan2(dz, dx) - h.psi, use = S.kind !== 'flat' && Math.abs(a0) < 1.2 ? sstep(60, 14, L) : 0, a = clamp(a0 * 0.62, -0.5, 0.42) * use, dn = lerp(6, 14, use) * DEG; return { p: q, t: bodyPt([e[0] + 20 * Math.cos(a), e[1] - 20 * Math.tan(dn), e[2] + 20 * Math.sin(a)]), q: true }; }
  if (id === 'ground') { const f = S.kind === 'flat', p = f ? V(h.x + 34, gH(SITEOF(S.surf), h.x + 34, 24) + 2, 24) : V(17 * s, 1.75, 13 * s); if (S.kind === 'hold' && S.kt) p.x += h.x; return { p, t: V(h.x, Math.max(1.5 * s, h.h * 0.85 + 1.5 * s), h.z) }; }
  if (id === 'chase') { const f = V(Math.cos(h.psi), 0, Math.sin(h.psi)), k = (as < 1 ? 1.4 : 1) * S.zoom * s, c = V(h.x, h.h + 1.8, h.z); return { t: c.clone().addScaledVector(f, 9 * s).add(V(0, -0.8, 0)), p: c.clone().addScaledVector(f, -17 * k).add(V(0, 4.6 * k, 0)) }; }
  if (id === 'top') return frame({ t, p: t.clone().add(V(-D * 0.05, D * 1.15, 0)) });
  if (id === 'over') return frame({ t, p: t.clone().addScaledVector(DIR(B[1], B[2]), D * 1.05) });
  return frame({ t, p: t.clone().addScaledVector(DIR(90, 4), D) });
}
let tw = null, lastAnchor = null, uCh = null;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function go(id, instant) {
  const cab0 = inCab(S.view); S.view = id; uCh = null; const cab = inCab(id); controls.enabled = !cab; stateSync(); worldStep(0); placeHeli(0); const f = id === 'pilot' ? 68 : id === 'ground' ? 52 : FOV; if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); resizePx(); } const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); const an = anchorP(), weit = lastAnchor && lastAnchor.distanceTo(an) > 120; lastAnchor = an;
  if (instant || cab || cab0 || weit || matchMedia('(prefers-reduced-motion: reduce)').matches) { setCam(c); if (!cab) controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone().sub(lastAnchor), t0: controls.target.clone().sub(lastAnchor), s: performance.now(), d: 1000 }; dirty = true;
}
const _up = V(0, 1, 0);
function setCam(c) { camera.position.copy(c.p); controls.target.copy(c.t); if (c.q) camera.up.copy(_up.set(0, 1, 0).applyQuaternion(HELIS[S.k].kipp.quaternion)); else camera.up.set(0, 1, 0); camera.lookAt(c.t); camera.up.set(0, 1, 0); }
function followCam() {
  const an = anchorP(); if (inCab(S.view)) { setCam(camPose(S.view)); lastAnchor = an; return; } if (S.view === 'chase') { const c = camPose('chase'); if (!lastAnchor || !uCh) setCam(c); else { camera.position.add(c.p.clone().sub(uCh.p)); controls.target.add(c.t.clone().sub(uCh.t)); } uCh = c; lastAnchor = an; return; } uCh = null; if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; if (d.length() > 120) { setCam(camPose(S.view)); return; } camera.position.add(d); controls.target.add(d);
}

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
function hudHtml() {
  const h = S.h, c = Math.cos(h.psi), s = Math.sin(h.psi), vr = (h.vz * c - h.vx * s) / KTM, w = S.light === 'white', v = w ? Math.min(80, h.vis) : h.vis; let t = row('Height', ftm(Math.max(0, h.h - gN()))) + row('Ground speed', fmt((h.spd || 0) / KTM) + ' kt'); t += row('Visibility', visT(v), v < 25 ? 'bad' : 'ok');
  if (S.kind !== 'flat' && !(S.kind === 'hold' && S.kt)) { const lo = h.tr < 0.05 && !(S.kind === 'dep' && h.h > 14); t += row('Reference', lo ? 'lost' : h.tr < 0.3 ? 'hardly visible' : 'in sight', lo || h.tr < 0.3 ? 'bad' : 'ok'); } if (S.kind !== 'flat' && !S.ask) t += row('Sideways', Math.abs(vr) < 0.1 ? '0 kt' : (Math.abs(vr)).toFixed(1) + ' kt ' + (vr > 0 ? 'right' : 'left'), Math.abs(vr) > 0.9 ? 'bad' : 'ok'); t += row('Wind at the ground', fmt(curF.U / KTM) + ' kt', '', true); return '<table>' + t + '</table>';
}
const hudB = $('#hudB'), callEl = $('#call'), aidC = $('#aid');
function drawAid() { aidC.hidden = !S.aid; document.body.classList.toggle('hud-on', S.aid); if (!S.aid) return; const d = 2, W = 150; if (aidC.height !== W * d) { aidC.width = aidC.height = W * d; } const x = aidC.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, W); drawHover(x, W / 2, W / 2, 62, false); }
function updCall(now) { const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; if (k) $('#hint').classList.add('gone'); callEl.innerHTML = k ? `<b>${k.s}</b>${k.b ? `<small>${k.b}</small>` : ''}` : ''; }
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menü «Fly» ---------- */
const KN = { nohov: ['No-hover landing', 'Straight to the ground'], high: ['High hover', 'Blow the loose layer away'], run: ['Run-on landing', 'Touch down with speed'], low: ['Low hover', 'The trap'], dep: ['Take-off', 'Through the cloud'], hold: ['Steady hover', 'Or slow flight'], flat: ['Flat light', 'Rising snow slope'] };
$('#kindPick').innerHTML = Object.entries(KN).map(([k, [a, b]]) => `<button type="button" data-k="${k}">${a}<small>${b}</small></button>`).join('');
$('#surfPick').innerHTML = Object.entries(SURF).map(([k, s]) => `<button type="button" data-k="${k}">${s.n}</button>`).join('');
const re = v => { handOff(); FL_KEY = ''; stageSync(); startAt(t0Of()); S.play = true; go(v || S.view); syncUi(); };
function setKind(k, o) { handOff(); Object.assign(S, { night: false, lamp: false, light: 'sun', k: 'h125', surf: 'powder', wk: 0, wd: 0, hh: 15, h0: 3, kt: 0, far: 0, cut: false, air: false, path: false, aid: false, zoom: 1, from: 0, rate: 1 }, { kind: k, react: KIND[k].react[0] }, KDEF[k], o || {}); S.mass = o && o.mass || HK().m; callT = 0; stageSync(); }
$$('#kindPick [data-k]').forEach(b => b.addEventListener('click', () => { const q = b.dataset.k; handOff(); S.kind = q; S.react = KIND[q].react[0]; if (q === 'flat') { S.k = 'h125'; S.mass = HK().m; S.surf = 'settled'; S.light = 'flat'; S.night = false; S.lamp = false; } else if (S.light !== 'sun') S.light = 'sun'; S.from = VON[q]; re(); }));
$('#reactPick').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.react = b.dataset.r; re(); });
$('#surfPick').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.surf = b.dataset.k; if (!snow()) S.light = 'sun'; if (S.hand) { handOn(); return; } re(); });
$('#heliSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.k = b.dataset.x; S.mass = HK().m; if (S.hand) { handOn(); return; } re(); });
$('#lightSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const x = b.dataset.x; S.night = x === 'night'; S.lamp = S.night; S.light = S.night ? 'sun' : x; stageSync(); syncUi(); });
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); syncUi(); if (S.hand) return; clearTimeout(sl.t); sl.t = setTimeout(() => { const t = S.t; curFlight(); S.t = Math.min(t, flEnd()); setEv(); stateSync(); syncUi(); }, 160); });
sl('#mSl', v => { S.mass = v; }); sl('#wSl', v => { S.wk = v; }); sl('#wdSl', v => { S.wd = v; }); sl('#hhSl', v => { S.hh = v; }); sl('#h0Sl', v => { S.h0 = v; }); sl('#ktSl', v => { S.kt = v; });
for (const [id, k] of [['#pathBtn', 'path'], ['#airBtn', 'air'], ['#cutBtn', 'cut'], ['#aidBtn', 'aid']]) $(id).addEventListener('change', e => { S[k] = e.target.checked; if ((k === 'cut' || k === 'air') && S[k] && inCab(S.view)) go('side'); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.ask && S.ask.on) return; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
const RATES = [0.25, 0.5, 1, 2]; $('#rateBtn').addEventListener('click', () => { S.rate = RATES[(RATES.indexOf(S.rate) + 1) % RATES.length]; syncUi(); });
$('#tSl').addEventListener('input', e => { S.play = false; S.t = +e.target.value; S.hold = 0; callT = 0; stateSync(); setEv(); syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
  if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (S.hand && k) { HIN.k[k] = 1; e.preventDefault(); e.stopPropagation(); }
}, true);
document.addEventListener('keyup', e => { const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k) HIN.k[k] = 0; }, true); window.addEventListener('blur', () => { HIN.k = {}; HIN.c = 0; });

/* ---------- Selbst landen: Fahrt vor, zurück und seitlich mit dem Knüppel, steigen und sinken mit dem Blatthebel. Die Wolke rechnet mit ---------- */
const KEYS = { w: 'u', s: 'd', ArrowUp: 'f', ArrowDown: 'b', ArrowLeft: 'l', ArrowRight: 'r' }, HIN = { k: {}, c: 0, sx: 0, sy: 0 }; let handQ = null, handEnd = null;
const handVis = () => { const Q = handQ, s = Q.s, W = Q.W, g = W.g, r = refOf(S), e = eyeOf(S.k, s); s.be = W.hot ? probe(W.d, g, ...e) : 0; s.tr = W.hot ? durchsicht(W.d, g, e, r) : 1; s.vis = W.hot ? sichtweite(W.d, g, e, [r[0] + (s.x > r[0] - 5 ? s.x + 9 - r[0] : 0), r[1], r[2]]) : 9999; };
function handOn() {
  handOff(); quizOff(); if (S.kind === 'flat') setKind('nohov', { k: S.k, surf: snow() ? 'powder' : S.surf }); S.kind = 'nohov'; S.react = 'ok'; S.light = 'sun'; S.far = 0; S.cut = false; S.air = false; stageSync(); curFlight(); const s = NEW(), f = HK().R / 5.35; s.x = -78 * f; s.h = 15.5 * f; s.vx = 9.5; s.vy = -1.4; s.pit = 0.01; const z = 5 * (Math.random() - 0.5); s.z = z;
  handQ = { s, W: new Wolke(S.k, S.surf), dirty: true, n: 0, lost: 0, first: null, seen: true }; handEnd = null; Object.assign(HIN, { k: {}, c: 0, sx: 0, sy: 0 }); S.hand = true; S.play = true; S.rate = 1; S.acc = 0; S.t = 0; FL_KEY = ''; EV = []; document.body.classList.add('hand-on'); handVis(); S.h = Object.assign({ ph: 'app', t: 0 }, s); go(S.view === 'pilot' ? 'pilot' : 'chase', true); syncUi(); say('blue', 'Land beside the ' + (snow() ? 'rucksack' : 'orange panel'), COARSE ? 'Stick: move · Up, Down: climb, descend' : 'Arrows: move · W S: climb, descend', 7000);
}
function handOff() { if (!S.hand) return; S.hand = false; handQ = null; handEnd = null; FL_KEY = ''; CL.key = ''; document.body.classList.remove('hand-on'); controls.enabled = !inCab(S.view); }
// Was der Pilot will: der Knüppel gibt eine Fahrt vor, losgelassen wird abgebremst. Ohne Bezug zum Boden schleicht sich Drift ein
function handStep(dt) {
  const Q = handQ, K = HIN.k, s = Q.s, D = HK(); S.acc += dt * S.rate; const mx = clamp((K.r ? 1 : 0) - (K.l ? 1 : 0) + HIN.sx, -1, 1), my = clamp((K.f ? 1 : 0) - (K.b ? 1 : 0) + HIN.sy, -1, 1), mc = clamp((K.u ? 1 : 0) - (K.d ? 1 : 0) - HIN.c, -1, 1), w = windV(V(0, 0, 0));
  while (S.acc >= 0.05) {
    S.acc -= 0.05; S.t += 0.05; Q.n++; const E = handEnd;
    if (!E) {
      const lost = s.tr < 0.05, dr = lost ? 0.3 * sstep(0, 3, Q.lost) : 0; Q.lost = lost ? Q.lost + 0.05 : 0; move(s, clamp(my * 1.7 - (my ? 0 : s.vx * 0.38), -1.9, 1.7), clamp((mc * 2.6 - 0.25 * (s.h < 1.5 ? 0.6 : 0) - s.vy) * 1.5, -2.4, 2.4), clamp(mx * 1.3 - (mx ? 0 : s.vz * 0.35 * (lost ? 0.4 : 1)) + dr, -1.5, 1.5), 0.05); s.h = Math.max(0, s.h);
      if (s.h <= 0) { const vs = -s.vy, side = Math.abs(s.vz), v = s.vx, r = Math.hypot(s.x, s.z), dref = Math.hypot(s.x - refP().x, s.z - refP().z); s.vy = 0; s.ax = s.az = s.ay = 0; const hard = vs > 2.2, roll = side > 0.75 || v < -1.2 || dref < D.spur + 0.6; handEnd = { roll, hard, vs, side, v, r, t: S.t, seen: s.tr >= 0.05 }; const Z = `${fmt(vs * FPM / 10) * 10} ft/min, sideways ${kts(side)}`;
        if (dref < D.spur + 0.6) say('red', 'You hit the reference', 'Land beside it', 9000); else if (roll) say('red', 'Rolled over', v < -1.2 ? 'You moved backwards' : 'Sideways ' + kts(side), 9000); else if (hard) say('amber', 'Hard landing', Z, 9000); else say(r < 6 * D.R / 5.35 ? 'green' : 'amber', r < 6 * D.R / 5.35 ? 'Good landing' : 'Safe, but ' + fmt(r) + ' m off', (handEnd.seen ? 'Reference in sight. ' : 'Reference lost at touchdown. ') + 'Sideways ' + kts(side), 9000); syncUi(); }
      else if (lost && Q.seen) say('red', 'Reference lost', 'Climb out', 3000); Q.seen = !lost;
      if (Math.abs(s.x) > 260 || Math.abs(s.z) > 160 || s.h > 110) { handEnd = { away: true }; say('amber', 'Too far away', 'Try again', 9000); syncUi(); }
    } else if (E.roll) { const a = rollMax(S.k), q = s.vz >= 0 ? 1 : -1; s.w = (s.w || 0.2) + 0.05 * (0.55 + 2.6 * Math.sin(Math.abs(s.rol))); E.q = E.q || q; s.rol = E.q * Math.min(a, Math.abs(s.rol) + s.w * 0.05); s.vx = s.vz = 0; s.th = Math.max(0, s.th - (Math.abs(s.rol) >= a ? 0.04 : 0)); } else if (!E.away) { s.vx = Math.max(0, s.vx - 0.085); s.vz *= 0.8; s.x += s.vx * 0.05; s.th = Math.max(0.15, s.th - 0.02); s.pit *= 0.85; s.rol *= 0.85; }
    s.spd = Math.hypot(s.vx, s.vz); if (Q.n % 4 === 0 && !(E && E.away)) { Q.W.step(flowOf({ k: S.k, vi: viH(S.k, S.mass, RHO[SITEOF(S.surf)]), x: s.x, z: s.z, h: s.h, vx: s.vx, vz: s.vz, wx: w.x, wz: w.z, T: Math.max(0.02, s.th) }), 0.2); Q.dirty = true; handVis(); }
  }
  S.h = Object.assign({}, s, { t: S.t, ph: handEnd && handEnd.roll ? 'roll' : handEnd ? 'slide' : 'app' }); if (handEnd && handEnd.roll && handEnd.q < 0) S.h.ph = 'roll';
}
$('#handBtn').addEventListener('click', () => { if (S.hand && !handEnd) { handOff(); S.from = VON[S.kind]; re('over'); } else handOn(); }); $('#handX').addEventListener('click', () => { if (handEnd) { handOn(); return; } handOff(); S.from = VON[S.kind]; re('over'); });
{ const e = $('#stR'), k = e.querySelector('i'); let pid = null; const mv = ev => { const r = e.getBoundingClientRect(), q = r.width / 2; let x = (ev.clientX - r.left - q) / (q * 0.75), y = -(ev.clientY - r.top - q) / (q * 0.75); const l = Math.max(1, Math.hypot(x, y)); x /= l; y /= l; HIN.sx = x; HIN.sy = y; k.style.transform = `translate(${x * q * 0.6}px,${-y * q * 0.6}px)`; }; e.addEventListener('pointerdown', ev => { pid = ev.pointerId; e.setPointerCapture(pid); mv(ev); ev.preventDefault(); }); e.addEventListener('pointermove', ev => { if (ev.pointerId === pid) mv(ev); }); const up = ev => { if (ev.pointerId !== pid) return; pid = null; HIN.sx = HIN.sy = 0; k.style.transform = ''; }; e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up); }
for (const [id, v] of [['#cabU', -1], ['#cabD', 1]]) { const e = $(id), on = ev => { HIN.c = v; ev.preventDefault(); }, off = () => { HIN.c = 0; }; e.addEventListener('pointerdown', on); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) e.addEventListener(n, off); }

const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`;
const ENDT = { ok: ['Landed safely', 'good'], rolled: ['Rolled over', 'bad'], away: ['Went around', ''], up: ['Climbed out', 'good'], cfit: ['Flew into the snow', 'bad'], none: ['', ''] };
function flyTable() {
  const q = { k: S.k, vi: viH(S.k, S.mass, RHO[SITEOF(S.surf)]), x: 0, z: 0, h: 1, vx: 0, vz: 0, wx: 0, wz: 0, T: 1 }, F = flowOf(q); let t = tr('Disc loading', fmt(S.mass / (PI * HK().R ** 2)) + ' kg/m²') + tr('Downwash in the hover', fmt(F.w / KTM) + ' kt'); if (S.hand || !FL) return t; const R = FL, [e, c] = ENDT[R.end]; if (e) t += tr('Result', e, c); if (S.kind !== 'flat' && S.kind !== 'hold') { const lo = R.tLost !== null && !(S.kind === 'dep' && R.o.react === 'max'); t += tr('Reference', lo ? 'lost at ' + ftm(stateAt(R, R.tLost).h) : 'kept', lo && stateAt(R, R.tLost).h > 1 ? 'bad' : 'good'); } if (R.tTD !== null && R.vzTD !== undefined) t += tr('Sideways at touchdown', kts(R.vzTD), R.vzTD > 0.45 ? 'bad' : 'good'); return t;
}
const legendItems = () => S.view === 'pilot' ? [] : S.air ? [['#1a66fa', 'Downwash'], ['#2979a8', 'Outwards, or fresh air'], ['#ff6a00', 'Through the rotor again']] : S.path && !S.hand && !S.ask && S.kind !== 'hold' && FL.tLost !== null ? [[K.path, 'Reference in sight'], [K.red, 'Reference lost']] : [];
function syncUi() {
  curFlight(); const press = (sel, at, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', b.dataset[at] === String(v))), Z = S.hand ? 'hand' : S.kind;
  press('#kindPick [data-k]', 'k', Z); press('#surfPick [data-k]', 'k', S.surf); press('#heliSeg [data-x]', 'x', S.k); press('#lightSeg [data-x]', 'x', S.night ? 'night' : S.light); press('#camSeg [data-v]', 'v', S.view); const rp = $('#reactPick'); $('#reactBox').hidden = !REACT[Z]; if (REACT[Z] && rp._k !== Z) { rp._k = Z; rp.innerHTML = Object.entries(REACT[Z]).map(([r, [a, b]]) => `<button type="button" data-r="${r}">${a}<small>${b}</small></button>`).join(''); } press('#reactPick [data-r]', 'r', S.react); $$('#lightSeg [data-x]').forEach(b => { b.disabled = !snow() && (b.dataset.x === 'flat' || b.dataset.x === 'white'); });
  const D = HK(), m = $('#mSl'); m.min = D.m0; m.max = D.m1; m.step = D.m1 > 5000 ? 100 : 50; m.value = S.mass; setOut('#mOut', fmt(S.mass) + ' kg'); $('#wSl').value = S.wk; setOut('#wOut', S.wk ? S.wk + ' kt' : 'calm'); $('#wdSl').value = S.wd; setOut('#wdOut', S.wd === 0 ? 'ahead' : S.wd < 0 ? 'left, ' + -S.wd + '°' : S.wd === 180 ? 'behind' : 'right, ' + S.wd + '°'); $('#hhSl').value = S.hh; setOut('#hhOut', ftm(S.hh)); $('#h0Sl').value = S.h0; setOut('#h0Out', ftm(S.h0)); $('#ktSl').value = S.kt; setOut('#ktOut', S.kt ? S.kt + ' kt' : 'hover'); $('#hhBox').hidden = Z !== 'high'; $('#h0Box').hidden = Z !== 'hold';
  for (const [id, k] of [['#pathBtn', 'path'], ['#airBtn', 'air'], ['#cutBtn', 'cut'], ['#aidBtn', 'aid']]) $(id).checked = S[k]; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate); $('#tSl').max = flEnd().toFixed(2);
  $('#handBtn').textContent = S.hand ? handEnd ? 'Try again' : 'Stop' : 'Fly the landing yourself'; $('#handX').textContent = handEnd ? 'Try again' : 'Stop'; setOut('#hudT', D.n + ' · ' + (S.hand ? 'you are flying' : KN[S.kind][0].toLowerCase())); setOut('#flyTbl', flyTable()); $('#flyCh').dataset.ch = S.kind === 'flat' ? 'slope' : S.hand || S.kind === 'hold' ? 'jet' : S.kind === 'low' ? 'drift' : 'vis'; if (S.kind === 'low' && FL.tLost === null) $('#flyCh').dataset.ch = 'vis';
  const it = legendItems(); $('#legend').hidden = !it.length; $('#legend').innerHTML = it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join(''); drawAid(); if (LES) LES.refresh(); drawCharts(true); dirty = true; lastUi = 0;
}
function buildInfo() { $('#specs').innerHTML = [['Low drifting (DR) and blowing (BL)', 'below 2 m, 2 m or more'], ['H125: rotor, highest mass', '10.7 m, 2,370 kg'], ['UH-60L: rotor, highest mass', '16.4 m, 9,980 kg'], ['US Army brown-out accidents 2001 to 2007', '80% landing, 20% take-off'], ['Particles that stay in the air longest', '1 to 10 µm'], ['White-out: way out', '180° turn on instruments']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Welt je Bild ---------- */
function worldStep() { const h = S.h, d = Math.hypot(h.x, h.z) + h.h; LEUTE.forEach((m, i) => { m.visible = S.kind !== 'flat'; }); cloudStep(); }
/* ---------- Grösse und Schleife ---------- */
function resizePx() { PX.k = 2 * Math.tan(camera.fov * DEG / 2) / Math.max(1, stage.clientHeight); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); airMats.forEach(m => { m.uniforms.uRes.value.set(stage.clientWidth / 2, stage.clientHeight / 2); }); BODU.uPx.value = PX.k; }
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); resizePx(); cloudSize(w, h); dirty = true; drawCharts(true); }
window.addEventListener('resize', resize);
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
let last = performance.now(), lastUi = 0;
function render(now, dt) {
  const d = (dt || 0) * S.rate; worldStep(d); placeHeli(d);
  if (tw) { const c = camPose(S.view), u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, a = anchorP(); camera.position.lerpVectors(tw.p0.clone().add(a), c.p, e); controls.target.lerpVectors(tw.t0.clone().add(a), c.t, e); camera.lookAt(controls.target); lastAnchor = a; if (u >= 1) tw = null; } else { followCam(); if (!inCab(S.view)) controls.update(); }
  const cp = camera.position; if (S.view !== 'pilot') { const g = hAt(SITEOF(S.surf), cp.x, cp.z) + 0.8; if (cp.y < g) { cp.y = g; camera.lookAt(controls.target); } }
  scene.fog.density = fogOf(); const nr = S.view === 'pilot' ? 0.08 : clamp(cp.distanceTo(controls.target) * 0.03, 0.15, 6); if (Math.abs(nr - camera.near) > camera.near * 0.15) { camera.near = nr; camera.updateProjectionMatrix(); }
  sunAt(HP0, S.view === 'top' ? 90 : S.h.h > 40 ? 110 : S.view === 'pilot' ? 45 : 38 * HK().R / 5.35); sky.position.copy(cp); zeichenStep(d); cloudDraw(S.play ? d : 0);
  renderer.render(scene, camera); updLabels(); updCall(now);
}
function tick(now) { if (!window.WHITE_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) advance(dt); else stateSync(); render(now, S.play ? dt : 0); ui(now); }
function ui(now) { if (now - lastUi < 110) return; lastUi = now; const hh = hudHtml(); if (hudB._h !== hh) { hudB._h = hh; hudB.innerHTML = hh; } drawAid(); const ts = $('#tSl'); if (document.activeElement !== ts || S.play) ts.value = S.t; if (LES && LES.current >= 0) lesAfter(); drawCharts(); }

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; }); controls.maxDistance = 900; camera.far = 60000;
camera.up.set(0, 1, 0); setKind('low', { from: ['Lost', -7] }); startAt(t0Of()); buildLessons(); buildInfo(); buildPractice(); applyTheme();
Rahmen.init({ onTab: n => { if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (S.quiz) { quizOff(); re(); } else if (n === 'lessons' && S.hand) { handOff(); S.from = VON[S.kind]; re('over'); } dirty = true; }, onLayout: resize });
if (LES.current < 0) { startAt(t0Of()); go('over', true); }
syncUi(); resize(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
