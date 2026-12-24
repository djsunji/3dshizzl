// Start: Ablauf (stetiger Flug in Zeitlupe, gerechneter Flug oder von Hand), Ansagen, Kameras, Werte oben rechts, Menüs, hell/dunkel, Grösse, Bildschleife.
/* ---------- Einstellen und Ablauf ---------- */
const FLAGS = { teile: false, scheibe: false, spitze: false, lay: false, klappe: true, gnd: false, dreiB: false, moment: true, sweep: false, psi: null };
function setzen(o) {
  Object.assign(S, DEF, FLAGS, o || {}); S.quiz = null; callT = 0; lKey = ''; PHASE = 0; luftRes(); hold = 0; swK = 0; if (S.psi !== null) PSI = S.psi; if (!disc()) { S.id = 'tilt'; if (S.kind === 'hand') handNeu(); else { FL = flugOf(S.kind); setEv0(); startAt(S.from); } }
}
function neuFlug() { S.id = 'tilt'; if (S.kind === 'hand') { handNeu(); callT = 0; } else { FL = flugOf(S.kind); setEv0(); startAt(S.from || 0); } S.play = true; luftRes(); }
let EV = [], evI = 0, callMsg = null, callT = 0, hold = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4600); }
function setEv0() {
  const M = FL.M, L = [], add = (t, ...m) => { if (t !== undefined) L.push([t, ...m]); }, i80 = FL.kt.findIndex(k => k > 80) * FL.dt;
  if (S.kind === 'take') { add(M.go, 'blue', 'Nacelles forward', 'Only to about 75°, to build up speed'); add(i80, 'amber', 'Speed comes up', 'The nacelles follow'); add(M.half, 'green', 'The wing carries half', 'The rotors are relieved'); add(M.lock, 'green', 'Airplane mode', 'Nacelles locked, RPM goes down to 84%'); }
  else if (S.kind === 'early') { add(0.2, 'blue', 'Hover', 'No forward speed yet'); add(M.go, 'amber', 'Nacelles straight to 0°', 'The speed cannot follow'); add(M.out, 'red', 'Below the corridor', 'The wing cannot carry the weight yet'); add(M.stall, 'red', 'Wing stalled', 'The thrust points forward, nothing holds it up'); add(FL.tEnd - 0.05, 'red', 'Flight stopped here', 'Stop the nacelles and bring them back up'); }
  else if (S.kind === 'late') { add(Math.max(S.from, 1), 'amber', 'Nacelles stay at 75°', 'The speed keeps growing'); add(M.out, 'red', 'Above the corridor', 'High loads on the upright rotors'); add(FL.tEnd - 0.05, 'red', 'Flight stopped here', 'Slow down or tilt the nacelles forward'); }
  else { add(0.3, 'blue', 'Slow down first', 'Below 170 kt the nacelles may move'); add(M.go, 'blue', 'Nacelles come up', 'They brake as well'); add(M.half, 'amber', 'The rotors take over', 'The wing loses lift, power will rise'); add(M.hov, 'green', 'Hover', 'The rotors carry everything'); }
  EV = L.sort((a, b) => a[0] - b[0]); setEv();
}
const setEv = () => { evI = EV.findIndex(e => e[0] >= S.t - 0.01); if (evI < 0) evI = EV.length; };
function startAt(t) { S.t = clamp(t || 0, 0, FL.tEnd); hold = 0; callT = 0; setEv(); luftRes(); }
let swK = 0, hMode = '';
function advance(dt) {
  if (disc()) {
    PSI = (PSI + 60 * dt / S.rate * (S.id === 'tilt' ? 1 : 0.75) * (CN ? nJ() : 1)) % (TAU * 60); PHASE += dt; XF += (CN ? CN.V || S.kt * KTM : 0) * dt * 0.3 * (S.gnd ? 0 : 1); if (S.fall === 'vrs' && PHASE > VRST - 0.05) { PHASE = 0; luftRes(); }
    if (S.sweep) { swK += dt * 9; const mx = trio() ? 275 : HD[S.id].vne, k = Math.min(mx, Math.floor(swK)); S.kt = k; S.nac = null; if (k >= mx) { S.sweep = false; syncUi(); } } else swK = 0; return;
  }
  const d = dt * S.fr; PSI = (PSI + 9 * d) % (TAU * 60);
  if (S.kind === 'hand') { const s = HAND.s; handStep(d); const m = HAND.end || (s.nac < 0.4 && s.kt > 165 ? 'air' : s.ko < 0 ? 'slow' : s.ko > 0 ? 'fast' : s.nac > 84 && s.kt < 8 && hMode && hMode !== 'start' ? 'hover' : ''); if (m !== hMode && m) { const k = { air: ['green', 'Airplane mode', 'Nacelles locked. Now try the way back'], slow: ['red', 'Below the corridor', 'Stop the nacelles or bring them back up'], fast: ['red', 'Above the corridor', 'Nacelles forward or slow down'], hover: ['green', 'Back in the hover', 'Well done'], ground: ['red', 'Hit the ground', 'Start again and let the speed lead'], stall: ['red', 'Wing stalled', 'Too little speed for this angle'] }[m]; if (k) say(k[0], k[1], k[2], 5000); hMode = m; if (HAND.end) syncUi(); } else if (!m && hMode !== 'air') hMode = hMode || ''; return; }
  if (S.t >= FL.tEnd - 0.01) { hold += dt; if (hold > 4 && !S.quiz) startAt(S.from || 0); return; } S.t = Math.min(FL.tEnd, S.t + d); while (evI < EV.length && EV[evI][0] <= S.t) { const e = EV[evI++]; say(e[1], e[2], e[3]); }
}

/* ---------- Kameras ---------- */
const VIEWS = [['front', 'Front', 'Front'], ['side', 'Side', 'Side'], ['top', 'Top', 'Top'], ['behind', 'Behind', 'Behind'], ['rotor', 'Close up', 'Close']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
const phone = () => matchMedia('(max-width:820px)').matches;
const FOV = 38, tanF = Math.tan(FOV * DEG / 2);
// Bild neben die Werte oben rechts rücken
function frame(c) {
  const hud = $('#hud'), hw = !phone() && hud && getComputedStyle(hud).display !== 'none' ? hud.offsetWidth * 0.45 : 0; if (!hw) return c;
  const D = c.p.distanceTo(c.t), k = D * PX.k * 0.4, rt = c.t.clone().sub(c.p).normalize().cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) rt.set(0, 0, 1); rt.normalize().multiplyScalar(hw * k); return { t: c.t.clone().add(rt), p: c.p.clone().add(rt) };
}
// rw: halbe Breite, rh: halbe Höhe des Bildinhalts (m)
function camPose(id) {
  const as = Math.max(0.45, camera.aspect), tr = trio(), t = HC.clone(), at = (d, rw, rh, dy, dx, dz) => { const D = Math.max(rw / (tanF * as), rh / tanF) * 1.06, c = t.clone().add(V(dx || 0, dy || 0, dz || 0)); return frame({ t: c, p: c.clone().addScaledVector(d.normalize(), D) }); }, B = { tilt: 9.2, comp: 8, heli: 6.6 }[S.id] || 28, kr = S.kraft ? 1.5 : 0;
  if (id === 'rotor') { if (S.id === 'tilt') { t.copy(amFz('tilt', nacJ() > 45 ? 0 : 1, nacJ() > 45 ? 4.2 : 3, 5)); return at(V(0.75, 0.42, 0.85), 4.3, 3.6); } if (S.id === 'comp') { t.copy(amFz('comp', 0.2, 2.3, -3.6)); return at(V(-0.75, 0.3, -0.75), 3.4, 2.6); } if (S.id === 'heli') { t.copy(NAB[0]); return at(V(0.6, 0.4, 0.8), 4.5, 2.6); } }
  if (tr) { if (id === 'top') return at(V(-0.02, 1, 0), 25, 12, 0, 0, 1); if (id === 'side') return at(V(0.3, 0.42, 1), 17, 11, 0, 0, 1); if (id === 'behind') return at(V(-1, 0.3, 0.1), 25, 8, 0, 0, 1); return at(V(1, 0.26, 0.12), 25, 8, 0.6, 0, 1); }
  if (S.fall === 'vrs') return at(V(id === 'behind' ? -1 : 1, 0.1, 0), 10.5, 9.5, -0.5);
  if (S.fall && id === 'side') return at(V(0.1, 0.06, 1), 11, 7.5, -0.5);
  if (id === 'top') return at(V(-0.02, 1, 0), B + 0.6, B, 0, S.id === 'comp' ? -0.6 : 0); if (id === 'side') return at(V(S.kraft && S.id === 'tilt' && !S.gnd ? 0.42 : 0.02, S.gnd ? 0.12 : S.kraft ? 0.1 : 0.05, 1), S.air ? 12 : 9.6 + kr * 0.3, 5.6 + kr * 0.6, S.air && nacJ() > 40 ? -1.5 : 0, S.air ? -1 : -0.3); if (id === 'behind') return at(V(-1, 0.2, 0), B + 0.6, 5.4 + kr * 0.6, 0.2);
  return at(V(1, S.gnd ? 0.16 : 0.24, S.air || S.lay || S.gnd ? 0.3 : 0.62), B + 1, 5.6 + kr * 0.8, S.air ? -0.6 : 0.2);
}
let tw = null, lastAnchor = null;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function setCam(c) { camera.position.copy(c.p); controls.target.copy(c.t); camera.up.set(0, 1, 0); camera.lookAt(c.t); }
function go(id, instant) {
  if (id === 'rotor' && trio()) id = 'front'; S.view = id; placeAll(); const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); const far = !lastAnchor || lastAnchor.distanceTo(HC) > 30; lastAnchor = HC.clone();
  if (instant || far || matchMedia('(prefers-reduced-motion: reduce)').matches) { setCam(c); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone().sub(HC), t0: controls.target.clone().sub(HC), s: performance.now(), d: 900 }; dirty = true;
}
function followCam() { if (!lastAnchor) lastAnchor = HC.clone(); const d = HC.clone().sub(lastAnchor); lastAnchor.copy(HC); camera.position.add(d); controls.target.add(d); }

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls) => `<tr><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
// Kleines Bild der Gondel mit ihrem Winkel
function nacBild(n, ko) { const c = `hsl(${ko ? 354 : 145},65%,45%)`; return `<svg viewBox="-30 -30 64 52" aria-label="Nacelle angle"><path d="M26 0A26 26 0 0 0 0 -26" transform="translate(-4 4)" fill="none" stroke="var(--ar-border)" stroke-width="2"/><g transform="translate(-4 4) rotate(${(-n).toFixed(1)})"><rect x="-13" y="-5" width="30" height="10" rx="5" fill="${c}"/><path d="M19 -17V17" stroke="var(--ar-text)" stroke-width="3" stroke-linecap="round"/></g><path d="M-26 6H14" stroke="var(--ar-muted)" stroke-width="3" stroke-linecap="round" opacity=".6"/></svg>`; }
function hudHtml() {
  const c = CN; if (!c) return ''; let t = '';
  if (trio()) { const f = (n, g) => `<tr><td>${n}</td>${REIHE.map(([id]) => `<td>${g(id, CT[id] || {})}</td>`).join('')}</tr>`; return `<table><tr><th></th><th>H145</th><th>RACER</th><th>AW609</th></tr>` + f('Speed, kt', id => Math.round(ktOf(id))) + f('Wing lift', (id, q) => proz(q.share || 0)) + f('Power, kW/t', (id, q) => Math.round((q.P || 0) / HD[id].m)) + '</table>'; }
  t = row('Airspeed', Math.round(c.kt) + ' kt'); if (S.id !== 'heli') t += row('Wing lift', proz(c.share || 0)); if (S.gnd) t = ''; else if (S.fall) { t += c.sink ? row('Rate of descent', fmt(rund(c.sink * FPM, 50)) + ' ft/min', 'bad') : ''; if (VR) t += row('Bank', Math.round(VR.rol / DEG) + '°', VR.rol > 0.2 ? 'bad' : 'ok'); } else { if (S.id !== 'heli') t += row('Rotor RPM', proz(nJ())); t += row('Power', proz(Math.max(0, c.P) / c.H.P), c.P > c.H.P * 1.001 ? 'bad' : 'ok'); if (H0) t += row('Height', fmt(rund(c.h / FTM, 10)) + ' ft'); }
  if (S.id === 'comp' && !S.fall) t += row('Propellers L / R', f1(c.TL / 1000) + ' / ' + f1(c.TR / 1000) + ' kN');
  if (S.id === 'heli') t += row('Advancing tip', 'Mach ' + tipsJ().M.toFixed(2));
  t = '<table>' + t + '</table>'; if (S.id === 'tilt') { const k = S.fall || S.gnd ? 0 : korr(c.kt, c.nac), md = c.nac < 0.5 ? 'airplane mode' : c.nac >= 75 ? 'helicopter mode' : 'conversion mode'; t += `<div class="nac">${nacBild(c.nac, k)}<div><b class="${k ? 'bad' : ''}">Nacelles ${Math.round(c.nac)}°</b>${k < 0 ? 'too slow' : k > 0 ? 'too fast' : md}</div></div>`; } return t;
}
const hudB = $('#hudB'), callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT && !S.quiz ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; if (k) $('#hint').classList.add('gone'); callEl.innerHTML = k ? `<b>${k.s}</b>${k.b ? `<small>${k.b}</small>` : ''}` : ''; }
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menüs ---------- */
let cmpCh = 'pow';
const CHN = { pow: 'Power', share: 'Wing lift', mach: 'Tip Mach', dload: 'Disc loading', corr: 'Corridor', twist: 'Blade twist' };
const KIN = [['take', 'Into airplane mode', 'Speed first, then angle'], ['land', 'Back to the hover', 'Reconversion'], ['early', 'Too early', 'Nacelles straight to 0°'], ['late', 'Too late', 'Nacelles stay at 75°'], ['hand', 'Fly it yourself', 'You move the nacelle switch']];
$('#kindPick').innerHTML = KIN.map(([k, a, b]) => `<button type="button" data-k="${k}"${k === 'hand' ? ' class="wide"' : ''}>${a}<small>${b}</small></button>`).join('');
$('#idPick').innerHTML = [['trio', 'All three', 'Side by side'], ['tilt', 'AW609', 'Tiltrotor'], ['comp', 'RACER', 'Compound helicopter'], ['heli', 'H145', 'Conventional helicopter']].map(([k, a, b]) => `<button type="button" data-i="${k}">${a}<small>${b}</small></button>`).join('');
$('#chSeg').innerHTML = Object.entries(CHN).map(([k, n]) => `<button type="button" data-x="${k}">${n}</button>`).join('');
const klick = (id, f) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (b) { f(b.dataset); syncUi(); } });
klick('#kindPick', d => { S.kind = d.k; S.from = 0; hMode = ''; neuFlug(); go(S.view, true); }); klick('#chSeg', d => { cmpCh = d.x; if ((cmpCh === 'corr' || cmpCh === 'twist') && S.id !== 'tilt') { S.id = 'tilt'; go(S.view, true); } if (cmpCh === 'twist') go('rotor'); });
klick('#idPick', d => { S.id = d.i; S.ctl = ''; if (!trio()) S.kt = Math.min(S.kt, HD[S.id].vne); if (trio()) { S.air = false; if (cmpCh === 'corr' || cmpCh === 'twist') cmpCh = 'pow'; } S.sweep = false; luftRes(); go(S.view, true); });
klick('#swPick', d => { HAND.sw = +d.w; S.play = true; if (HAND.end) { hMode = ''; handNeu(); HAND.sw = +d.w; go(S.view, true); } }); $('#handNeu').addEventListener('click', () => { hMode = ''; callT = 0; neuFlug(); go(S.view, true); syncUi(); });
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); syncUi(); });
sl('#ktSl', v => { S.kt = trio() ? v : Math.min(v, HD[S.id].vne); S.sweep = false; }); sl('#nacSl', v => { S.nac = v; }); $('#nacAuto').addEventListener('click', () => { S.nac = null; syncUi(); });
const SW = [['#krBtn', 'kraft'], ['#airBtn', 'air'], ['#traBtn', 'trace'], ['#kr2Btn', 'kraft'], ['#air2Btn', 'air'], ['#schBtn', 'scheibe'], ['#drBtn', 'dreh'], ['#glBtn', 'glas'], ['#slBtn', 'slow']];
for (const [id, k] of SW) $(id).addEventListener('change', e => { S[k] = e.target.checked; luftRes(); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; syncUi(); }
const RATES = [60, 20, 8], FRS = [0.5, 1, 2];
$('#playBtn').addEventListener('click', togglePlay); $('#rateBtn').addEventListener('click', () => { if (disc()) S.rate = RATES[(RATES.indexOf(S.rate) + 1) % RATES.length]; else S.fr = FRS[(FRS.indexOf(S.fr) + 1) % FRS.length]; syncUi(); });
$('#tSl').addEventListener('input', e => { if (disc() || S.kind === 'hand') return; S.play = false; S.t = +e.target.value; hold = 0; callT = 0; setEv(); luftRes(); syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } }, true);

const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`;
function flTable() {
  const M = FL.M, at = t => { if (t === undefined) return 'not reached'; const s = stateAt(FL, t); return `after ${Math.round(t)} s at ${Math.round(s.kt)} kt`; }, lo = Math.round((FL.h[0] - Math.min(...FL.h)) / FTM);
  if (S.kind === 'land') return tr('Nacelles leave 0°', at(M.go)) + tr('Rotors carry half', at(M.half)) + tr('Hover', at(M.hov)) + tr('Result', 'inside the corridor all the way', 'good'); if (S.kind === 'take') return tr('Wing carries half', at(M.half)) + tr('Nacelles locked', at(M.lock)) + tr('Result', 'inside the corridor all the way', 'good');
  return tr('Leaves the corridor', at(M.out)) + (S.kind === 'early' ? tr('Height lost', fmt(rund(lo, 10)) + ' ft') + tr('Result', 'hits the ground', 'bad') : tr('Speed at the end', Math.round(FL.kt[FL.n - 1]) + ' kt, limit ' + Math.round(vMax(75)) + ' kt') + tr('Result', 'loads too high', 'bad'));
}
function cmpTable() { const g = (id, i) => { const kt = ktOf(id), c = trio() ? TYP[id](kt) : CN; return [Math.round((c.P || 0) / HD[id].m) + ' kW/t', proz(c.share || 0)][i]; }; if (trio()) return `<tr><td></td><td>H145</td><td>RACER</td><td>AW609</td></tr>` + ['Power', 'Wing lift'].map((n, i) => `<tr><td>${n}</td>${REIHE.map(([id]) => `<td>${g(id, i)}</td>`).join('')}</tr>`).join('') + `<tr><td>Limit</td>${REIHE.map(([id]) => `<td>${HD[id].vne} kt</td>`).join('')}</tr>`; const H = HD[S.id]; return tr('Mass', fmt(H.m) + ' kg') + tr('Disc loading', Math.round(H.m / scheibe1(H)) + ' kg/m²') + tr('Fastest in the model', H.vne + ' kt') + tr('Power now', g(S.id, 0)); }
const HCAP = { '': 'Switch forward and let the speed follow. Stay in the green corridor.', slow: 'Too slow for this angle. Press Stop or Aft.', fast: 'Too fast for this angle.', air: 'Airplane mode. Press Aft to come back: the nacelles stay locked until the speed is below 165 kt. Press Stop on the way when the speed cannot follow.', ground: 'The aircraft hit the ground. Press a switch to try again.', stall: 'The wing stalled. Press a switch to try again.', hover: 'Back in the hover.' };
function legende() {
  if (S.scheibe && trio()) return null; if (S.air && !trio()) return [[FRISCH, 'Fresh air'], [isDark() ? '#4f9bff' : AIRC.down, 'Has gone through the rotor']].concat(S.fall === 'vrs' ? [[AIRC.re, 'Goes round again']] : []);
  if (H0 && S.trace && S.kind !== 'hand') return [[FARB.rotor, 'Rotors carry'], ['#ffd23f', 'Both'], [FARB.wing, 'Wing carries']].concat(FL.M.out !== undefined ? [[FARB.drag, 'Outside the corridor']] : []); if (S.kraft && !trio()) return [[FARB.rotor, 'Rotor thrust']].concat(S.id === 'heli' ? [] : [[FARB.wing, 'Wing lift']], S.id === 'comp' ? [[FARB.prop, 'Propellers']] : []); return null;
}
function syncUi() {
  const press = (sel, at, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', b.dataset[at] === String(v))), D = disc(), hd = S.kind === 'hand'; placeAll();
  press('#kindPick [data-k]', 'k', S.kind); press('#idPick [data-i]', 'i', S.id); press('#chSeg [data-x]', 'x', cmpCh); press('#camSeg [data-v]', 'v', S.view); press('#swPick [data-w]', 'w', HAND.sw); $('#camSeg [data-v=rotor]').hidden = trio();
  $('#handBox').hidden = !hd; $('#flBox').hidden = hd; $('#cmpCh').dataset.ch = cmpCh; $('#nacBox').hidden = S.id !== 'tilt'; for (const [id, w] of [['#kr2Btn', !trio()], ['#air2Btn', !trio()], ['#drBtn', S.id === 'tilt' || S.id === 'comp'], ['#glBtn', S.id === 'tilt'], ['#slBtn', S.id === 'comp'], ['#schBtn', true]]) $(id).closest('.opt').hidden = !w;
  $('#ktSl').max = trio() ? 275 : HD[S.id].vne; $('#ktSl').value = S.kt; setOut('#ktOut', S.kt + ' kt'); $('#nacSl').value = nacJ(); setOut('#nacOut', Math.round(nacJ()) + '°' + (D && S.id === 'tilt' && korr(S.kt, nacJ()) ? ', outside the corridor' : '')); if (!D && !hd) setOut('#flTbl', flTable()); if (D) setOut('#cmpTbl', cmpTable());
  for (const [id, k] of SW) $(id).checked = !!S[k]; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); const rb = $('#rateBtn'); setOut('#rateBtn', D ? '1:' + S.rate : '×' + S.fr); rb.title = D ? 'Slow motion of the rotor' : 'Playback speed'; const ts = $('#tSl'); ts.hidden = D || hd; if (!D && !hd) { ts.max = FL.tEnd.toFixed(2); }
  setOut('#hudT', trio() ? 'Side by side' : HD[S.id].n + (S.fall === 'glide' ? ' · glide' : S.fall === 'auto' ? ' · autorotation' : S.gnd ? ' · on the ground' : '')); const l = legende(), lg = $('#legend'); lg.hidden = !l; setOut('#legend', l ? l.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join('') : '');
  if (LES) LES.refresh(); drawCharts(true); dirty = true; lastUi = 0;
}
function buildInfo() { $('#specs').innerHTML = [['AW609, maximum cruise', '275 kt'], ['RACER, fastest level flight', '240 kt'], ['Nacelle angle', '95° to 0°'], ['Rotor RPM in airplane mode, AW609', '84%'], ['Download on the wing in the hover', 'about 11 to 12%'], ['RACER, wing lift in cruise', 'about half'], ['RACER, rotor slowed by', 'up to 15%'], ['AW609, service ceiling', '25,000 ft']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse und Schleife ---------- */
function resizePx() { PX.k = 2 * Math.tan(camera.fov * DEG / 2) / Math.max(1, stage.clientHeight); BODU.uPx.value = PX.k / Math.min(2, renderer.getPixelRatio()); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); airMats.forEach(m => m.uniforms.uRes.value.set(stage.clientWidth, stage.clientHeight)); }
let rsW = 0;
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); resizePx(); if (Math.abs(a0 - camera.aspect) > 0.05 && rsW && !tw) go(S.view, true); rsW = w; dirty = true; drawCharts(true); }
window.addEventListener('resize', resize);
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
let last = performance.now(), lastUi = 0;
function render(now, dt) {
  placeAll(); controls.minDistance = 3; controls.maxDistance = 260;
  if (tw) { const c = camPose(S.view), u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0.clone().add(HC), c.p, e); controls.target.lerpVectors(tw.t0.clone().add(HC), c.t, e); camera.lookAt(controls.target); lastAnchor = HC.clone(); if (u >= 1) tw = null; } else { followCam(); controls.update(); }
  const cp = camera.position; if (cp.y < 0.7) { cp.y = 0.7; camera.lookAt(controls.target); }
  const nr = clamp(cp.distanceTo(HC) * 0.04, 0.1, 2); if (Math.abs(nr - camera.near) > camera.near * 0.15) { camera.near = nr; camera.updateProjectionMatrix(); }
  sunAt(HC, trio() ? 34 : 14); sky.position.copy(cp); zeichenStep(); schilder(); luftStep((dt || 0) * (disc() ? 1 : FL && S.kind !== 'hand' && S.t >= FL.tEnd - 0.01 ? 0 : S.fr)); windStep(now / 1000); CU.step(); renderer.render(scene, camera); updLabels(); updCall(now);
}
function tick(now) { if (!window.TILT_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.06); last = now; if (S.play) advance(dt); render(now, S.play ? dt : 0); ui(now); }
function ui(now) { if (now - lastUi < 120) return; lastUi = now; const hh = hudHtml(); if (hudB._h !== hh) { hudB._h = hh; hudB.innerHTML = hh; } if (S.sweep) { setOut('#ktOut', S.kt + ' kt'); $('#ktSl').value = S.kt; } if (S.kind === 'hand') { setOut('#swOut', Math.round(HAND.s.nac) + '° at ' + Math.round(HAND.s.kt) + ' kt'); setOut('#handCap', HCAP[hMode] || HCAP['']); } const ts = $('#tSl'); if (!ts.hidden && (document.activeElement !== ts || S.play)) ts.value = S.t; if (LES && LES.current >= 0) lesAfter(); drawCharts(); }

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
const ANFANG = { id: 'trio', kt: 0, view: 'front' };
camera.up.set(0, 1, 0); ortSync(); setzen(ANFANG); buildLessons(); buildInfo(); buildPractice(); applyTheme();
let tabJetzt = 'lessons';
Rahmen.init({ onTab: n => {
  if (n === tabJetzt) return; tabJetzt = n; S.les = false; if (n === 'practice') { newQuestion(); return; } quizOff();
  if (n === 'fly') { setzen({ kind: 'take', kraft: true, trace: true, view: 'side' }); go('side', true); } else if (n === 'compare') { setzen({ id: 'trio', kt: 120, view: 'front' }); go('front', true); } else if (LES && LES.current >= 0) setupLesson(LES.current); else { setzen(ANFANG); go('front', true); } syncUi();
}, onLayout: resize });
syncUi(); resize(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
