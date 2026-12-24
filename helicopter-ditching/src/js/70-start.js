// Start: Ablauf abspielen, Ansagen, Kameras (auch Schnittbild, unter Wasser, eigener Sitz), Werte oben rechts, Menü «Try», selbst aussteigen, Bildschleife.
/* ---------- Ablauf und Ansagen ---------- */
let EV = [], evI = 0, callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4200); }
const REACT = {
  cru: { pack: ['Packed', 'Normal cruise'], infl: ['Inflated in flight', 'Below 80 kt only'] },
  dit: { power: ['Engines running', 'Hover, then settle'], auto: ['Autorotation', 'No engine power'] },
  flo: { ride: ['Ride the waves', 'No breaking wave'], brk: ['Breaking wave', 'Hits the side'] },
  esc: { ok: ['Right order', 'Window, belt, out'], belt: ['Belt first', 'Loses the window'], jacket: ['Jacket inside', 'Pinned to the floor'] },
};
// Ansagen: [Zeit, Farbe, Satz, Zusatz]
function mkEvents() {
  const R = FL, k = S.kind, E = R.ev, L = [], add = (t, ...m) => { if (t !== undefined && t !== null && isFinite(t)) L.push([t, ...m]); }, none = S.cfg === 'none';
  if (k === 'cru') { add(R.tFl, 'amber', 'Floats inflate', 'More drag, stay below 80 kt'); }
  if (k === 'dit') { add(0.4, 'blue', S.react === 'auto' ? 'Autorotation' : 'Approach with power', S.react === 'auto' ? 'About 1,700 ft/min' : 'Slowing to a hover'); add(R.tFl !== undefined && R.tFl <= R.tTD ? R.tFl : null, 'green', 'Floats inflate', 'In about 3 seconds'); add(E.flare, 'blue', 'Flare', 'Reduce speed and sink rate'); add(E.level, 'blue', 'Level', 'Cushion with collective'); add(E.settle, 'blue', 'Settle', 'Slowly onto the water');
    add(R.tTD, R.vImp > 2 ? 'amber' : 'green', 'Touchdown', `Water meets you at ${R.vImp.toFixed(1)} m/s`); add(R.tFl > R.tTD ? R.tFl : null, 'amber', 'Floats inflate late', 'The hull is already in the water'); add(R.tTD + 6, none ? 'amber' : 'blue', none ? 'Taking water' : 'Rotor still turning', none ? 'No floats' : 'Stay strapped in'); if (!none) add(R.tTD + 23, 'green', 'Rotor stopped', 'Now evacuate'); }
  if (k === 'flo') add(R.tBr ? R.tBr - 2.2 : null, 'amber', 'Breaking wave', S.bea <= 30 ? 'From ahead' : 'From the side');
  if (k !== 'esc') { add(R.tCap, 'red', 'Capsized', none ? 'The heavy top goes down' : 'The floats are now on top'); add(R.tSunk, 'red', 'Sunk', ''); }
  if (k === 'esc') { const T0 = R.t0, P = R.P, e = P[ME], bh = breath(S.temp); add(T0, 'red', 'Capsizing', 'Hold on, stay strapped in'); if (!S.hand) { add(T0 + 2.4, 'blue', 'Wait', 'Until the motion stops'); if (e.lost) add(T0 + e.belt, 'amber', 'Belt released too early', 'You float away from the window'); if (e.stuck) add(T0 + e.jack, 'amber', 'Jacket inflated inside', 'It pins you to the floor'); add(T0 + e.win, 'green', 'Window out', 'Keep one hand on the frame'); if (!e.lost) add(T0 + e.belt, 'green', 'Belt off', 'Pull yourself out'); if (!S.ebs) add(T0 + bh, 'red', 'Out of breath', `After ${Math.round(bh)} seconds`); add(T0 + e.out + 1, 'green', 'Outside', 'Inflate the life jacket'); add(T0 + Math.max(...P.map(x => x.surf)), 'green', 'Everyone at the surface', `${Math.round(Math.max(...P.map(x => x.surf)))} seconds after the capsize`); } }
  if (k === 'evac') { add(0.5, 'blue', 'Rotor running down', 'Stay strapped in'); add(E.raft, 'blue', 'Life rafts', 'Inflate on both sides'); add(EVT.first, 'green', 'Step into the rafts', 'Try to stay dry'); add(Math.max(...R.P.map(p => p.in)), 'green', 'All on board', 'Count heads'); add(E.cut, 'blue', 'Cut the lines', 'Away from the rotor blades'); }
  return L;
}
flHooks.push(() => { EV = mkEvents().sort((a, b) => a[0] - b[0]); setEv(); });
const setEv = () => { evI = EV.findIndex(e => e[0] >= S.t - 0.01); if (evI < 0) evI = EV.length; };
function heliUpdate() { if (!S.hand) { curFlight(); S.t = clamp(S.t, 0, flEnd()); } S.h = stateAt(FL, S.t); }
function startAt(t) { curFlight(); S.t = clamp(t, 0, flEnd()); S.hold = 0; callT = 0; setEv(); heliUpdate(); }
// Zeitpunkt: Zahl oder [Punkt, Versatz]: 'TD' Aufsetzen, 'Br' Brecher, '0' Kentern beim Ausstieg, '@raft' Beginn eines Abschnitts
function tOf(f) { if (typeof f === 'number') return f; const p = f[0][0] === '@' ? FL.ev[f[0].slice(1)] : FL['t' + f[0]]; return Math.max(0, (p === null || p === undefined ? 0 : p) + f[1]); }
const t0Of = () => { curFlight(); return tOf(S.from); };
function advance(dt) {
  if (S.hand) { handStep(dt); return; } if (S.t >= flEnd() - 0.01) { S.hold = (S.hold || 0) + dt; if (S.hold > 3 && !S.ask) startAt(t0Of()); return; }
  S.hold = 0; S.t = Math.min(flEnd(), S.t + dt * S.rate); heliUpdate(); while (evI < EV.length && EV[evI][0] <= S.t) { const e = EV[evI++]; if (!S.ask) say(e[1], e[2], e[3]); } if (S.ask && S.t >= S.ask.t) askNow();
}

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['side', 'Side', 'Side'], ['cut', 'Cutaway', 'Cut'], ['top', 'Top', 'Top'], ['under', 'Under water', 'Under'], ['seat', 'Your seat', 'Seat'], ['pilot', 'Pilot', 'Pilot']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
const phone = () => matchMedia('(max-width:820px)').matches; function inCab(v) { return v === 'pilot' || v === 'seat'; }
const VOK = { cru: ['over', 'side', 'top', 'pilot'], dit: ['over', 'side', 'top', 'pilot', 'seat'], flo: ['over', 'side', 'cut', 'top', 'under'], esc: ['over', 'cut', 'under', 'seat'], evac: ['over', 'side', 'cut', 'top', 'under'] };
// Ausschnitt: halbe Breite (m), Richtung von vorn nach rechts (Grad) und Höhenwinkel der Übersicht
const BOX = { cru: [8, 48, 12], dit: [11, 42, 14], flo: [6.6, 48, 13], esc: [3.7, 52, 22], evac: [7.6, 62, 24] }, FOV = 38, tanF = Math.tan(FOV * DEG / 2);
function anchorP() { const h = S.h, wet = S.kind !== 'dit' && S.kind !== 'cru', y = wet ? S.view === 'under' ? -0.9 : S.view === 'cut' ? (S.kind === 'esc' ? -0.85 : 0.5) : 0.8 : lerp(1.0, h.h + 1.4, sstep(0, 5, h.h)); return V(HP0.x + (S.kind === 'dit' && S.see ? 3 : 0), y, 0); }
function frame(c) {
  const hud = $('#hud'), hw = !phone() && hud && getComputedStyle(hud).display !== 'none' ? hud.offsetWidth * 0.55 : 0; if (!hw) return c;
  const D = c.p.distanceTo(c.t), k = D * PX.k, fw = c.t.clone().sub(c.p).normalize(), rt = fw.cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) return c; rt.normalize().multiplyScalar(hw / 2 * k); return { t: c.t.clone().add(rt), p: c.p.clone().add(rt) };
}
const richt = (az, el) => { const c = Math.cos(el * DEG); return V(Math.cos(az * DEG) * c, Math.sin(el * DEG), Math.sin(az * DEG) * c); };
function camPose(id) {
  const B = BOX[S.kind], t = anchorP(), as = Math.max(0.5, camera.aspect), D = B[0] * S.zoom * (id === 'cut' && S.kind === 'flo' ? 0.72 : 1) * (S.kind === 'dit' && S.see ? 1.5 : 1) / (tanF * clamp(as, 0.62, 1.6));
  if (id === 'pilot') { const e = [1.66, 1.98, 0.42], dn = S.kind === 'cru' ? 5 : 11; return { p: bodyPt(e), t: bodyPt([e[0] + 20, e[1] - 20 * Math.tan(dn * DEG), e[2] - 5]), q: true }; }
  if (id === 'seat') { const l = LEUTE[ME], q = l.q, u = V(0, 1, 0).applyQuaternion(q), f = V(1, 0, 0).applyQuaternion(q), r = V(0, 0, 1).applyQuaternion(q), p = l.pos.clone().addScaledVector(u, 0.76 * PK).addScaledVector(f, 0.07), sw = l.sw || 0, re = l.re || 0, d = f.clone().addScaledVector(u, -0.18 + 1.9 * sw).addScaledVector(r, 0.75 * re * (1 - sw)); 
    // Los in der Kabine (Gurt oder Weste zu früh): der Kopf hängt unter dem Kabinenboden, der jetzt oben ist, der Blick sucht das Fenster
    const e = S.kind === 'esc' && FL.P[ME], te = S.t - FL.t0, los = e && (e.lost !== undefined || e.stuck) ? sstep(e.belt + 0.3, e.belt + 2, te) * (1 - sstep((e.stuck ? e.out : e.win) - 3, (e.stuck ? e.out : e.win) - 1, te)) : 0;
    if (los > 0) { const w = Math.sin(S.t * 0.9), a = bodyPt([-0.05 + 0.08 * w, 1.42, 0.05]), z = bodyPt([-0.2 + 0.5 * w, 1.72, 1.1]), o = bodyPt([0, 0, 0]).sub(bodyPt([0, 1, 0])), m = los > 0.5; if (m) return { p: a, t: z, up: o }; }
    const up = u.clone().lerp(f.clone().multiplyScalar(-1), sw); return { p, t: p.clone().add(d.multiplyScalar(5)), up }; }
  if (id === 'cut') return frame({ t, p: t.clone().add(S.kind === 'esc' ? V(D * 0.88 + 3, D * 0.05 + 0.5, D * 0.5) : V(D * 1.02 + 3, D * 0.055 + 0.25 + S.hs * 0.12, 0.001)) });
  if (id === 'under') { const n = richt(S.kind === 'esc' ? 62 : 48, 0), q = Math.min(D * 0.86, 12), p = t.clone().addScaledVector(n, q); p.y = Math.min(-2.2, wasser(p.x, p.z) - 1.3) - (S.kind === 'esc' ? 0.6 : 0); return frame({ t, p }); }
  if (id === 'top') return frame({ t, p: t.clone().add(V(-0.05, D * 1.05, 0)) });
  if (id === 'over') return frame({ t, p: t.clone().addScaledVector(richt(B[1], B[2] + S.hs), D * 1.05) });
  return frame({ t, p: t.clone().addScaledVector(richt(90, 4 + S.hs), D) });
}
let tw = null, lastAnchor = null;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
const welten = now => { placeHeli(0); inselStep(); leuteStep(now / 1000); };
function go(id, instant) {
  if (!VOK[S.kind].includes(id)) id = VOK[S.kind][0]; const cab0 = inCab(S.view), ein = v => inCab(v) || v === 'under' || v === 'cut', hart = ein(id) || ein(S.view); S.view = id; const cab = inCab(id); controls.enabled = !cab; heliUpdate(); welten(performance.now()); const f = id === 'pilot' ? 66 : id === 'seat' ? 78 : id === 'under' ? 50 : FOV; if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); resizePx(); } const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.v === id); b.style.display = VOK[S.kind].includes(b.dataset.v) && !S.hand ? '' : 'none'; }); showBtn(id); const an = anchorP(), weit = lastAnchor && lastAnchor.distanceTo(an) > 80; lastAnchor = an;
  if (instant || cab || cab0 || hart || weit || matchMedia('(prefers-reduced-motion: reduce)').matches) { setCam(c); if (!cab) controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone().sub(lastAnchor), t0: controls.target.clone().sub(lastAnchor), s: performance.now(), d: 900 }; dirty = true;
}
const _up = V(0, 1, 0);
function setCam(c) { camera.position.copy(c.p); controls.target.copy(c.t); if (c.up) camera.up.copy(c.up); else if (c.q) camera.up.copy(_up.set(0, 1, 0).applyQuaternion(KIPP.quaternion)); else camera.up.set(0, 1, 0); camera.lookAt(c.t); camera.up.set(0, 1, 0); }
function followCam() { const an = anchorP(); if (inCab(S.view)) { setCam(camPose(S.view)); lastAnchor = an; return; } if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; if (d.length() > 60) { setCam(camPose(S.view)); return; } camera.position.add(d); controls.target.add(d); }

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
const bar = (n, u, cls, txt) => `<div class="tq ${cls || ''}"><span>${n}</span><i><u style="width:${(clamp(u, 0, 1) * 100).toFixed(1)}%"></u></i><b>${txt}</b></div>`;
const luftRest = () => { const te = Math.max(0, S.t - FL.t0), bh = breath(S.temp), e = FL.P[ME], voll = S.hand ? e.air : S.ebs ? bh + 60 : bh; return [Math.max(0, voll - Math.min(te, e.surf)), voll]; };
function hudHtml() {
  const h = S.h, k = S.kind; let t = '', b = ''; const ro = Math.round(heel(h)), wave = `${d1(S.hs)} m`;
  if (k === 'cru' || k === 'dit') { const wet = FL.tTD !== null && S.t >= FL.tTD; t += row('Airspeed', Math.max(0, Math.round(h.us / KTM)) + ' kt', h.fl > 0.1 && h.us / KTM > VFL ? 'bad' : '') + row('Height', wet ? 'on the water' : ftm(Math.max(0, h.h - h.eta))) + row('Sink rate', wet ? '0 ft/min' : fmt(Math.max(0, Math.round(-h.w * FPM / 20) * 20)) + ' ft/min') + row('Rotor speed', Math.round(h.nr) + '%', '', true) + row('Floats', S.cfg === 'none' ? 'none' : h.fl > 0.95 ? 'inflated' : h.fl > 0.05 ? 'inflating' : k === 'cru' && S.react === 'pack' ? 'packed' : 'armed', S.cfg === 'none' ? 'bad' : 'ok'); if (k === 'dit') t += row('Waves, swell', `${wave}, ${S.sw ? d1(S.sw) + ' m' : 'none'}`, '', true); }
  else if (k === 'flo') { const [n, nm] = seaState(S.hs); t += row('Wave height', wave) + row('Sea state', `${n}, ${nm}`) + row('Heel', ro + '°', ro > 35 ? 'bad' : 'ok'); if (S.cfg !== 'none') t += row('No return beyond', Math.round(vanish(S.cfg)) + '°') + row('Capsize in 5 min', pcNow() < 0.005 ? 'below 1%' : Math.round(pcNow() * 100) + '%', pcNow() > (S.cfg === 'fail' ? 0.3 : 0.03) ? 'bad' : 'ok', true); if (S.kraft) t += row('Lever arm', `${Math.round(Math.abs(KR.arm) * 100)} cm`, KR.arm < -0.01 ? 'bad' : 'ok'); }
  else if (k === 'esc') { const te = Math.max(0, S.t - FL.t0), P = FL.P, [re, vo] = luftRest(); t += row('Since the capsize', te.toFixed(0) + ' s') + row('Water', S.temp + ' °C') + row('Windows open', AUS.filter(a => a.r && P.some(e => e.s.ex[0] === a.r && e.s.side === a.s && te > e.win)).length + ' of 6', '', true) + row('At the surface', P.filter(e => te >= e.surf).length + ' of 8'); b = bar('Your air', re / vo, re / vo < 0.25 ? 'off' : re / vo < 0.5 ? 'hi' : '', Math.round(re) + ' s'); }
  else { const P = FL.P; t += row('Rotor speed', Math.round(h.nr) + '%') + row('Time', S.t.toFixed(0) + ' s') + row('In the rafts', P.filter(e => S.t >= e.in).length + ' of 8') + row('Wave height', wave, '', true) + row('Heel', ro + '°', '', true); }
  return '<table>' + t + '</table>' + (b ? '<div class="tqs">' + b + '</div>' : '');
}
const hudB = $('#hudB'), callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; if (k) $('#hint').classList.add('gone'); callEl.innerHTML = k ? `<b>${k.s}</b>${k.b ? `<small>${k.b}</small>` : ''}` : ''; }
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menü «Try» ---------- */
const KN = { dit: ['Ditch', 'Approach and touchdown'], flo: ['Float in waves', 'Upright or not'], esc: ['Escape', 'Capsized, under water'], evac: ['Evacuate', 'Into the life rafts'] };
const FROM0 = () => S.kind === 'dit' ? (S.react === 'auto' ? 6 : 14) : 0;
$('#kindPick').innerHTML = Object.entries(KN).map(([k, [a, b]]) => `<button type="button" data-k="${k}">${a}<small>${b}</small></button>`).join('');
const re = v => { handOff(); FL_KEY = ''; curFlight(); startAt(t0Of()); S.play = true; go(v || S.view); syncUi(); };
function setKind(k, o) { handOff(); Object.assign(S, { cfg: 'all', hs: 1, bea: 90, sw: 0, swd: 'along', brk: 6, seed: 3, flt: 'air', temp: 10, ebs: true, kraft: false, glas: null, anker: false, see: false, exits: false, leer: false, zoom: 1, from: 0, rate: 1, kind: k, react: KIND[k].react[0] }, KDEF[k], o || {}); callT = 0; }
$$('#kindPick [data-k]').forEach(b => b.addEventListener('click', () => { const s = { hs: S.hs, temp: S.temp, ebs: S.ebs, cfg: S.cfg }; setKind(b.dataset.k); if (b.dataset.k === 'flo') { S.cfg = s.cfg === 'none' ? 'all' : s.cfg; S.kraft = true; } S.temp = s.temp; S.ebs = s.ebs; S.from = FROM0(); re(S.view); }));
$('#reactPick').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.react = b.dataset.r; S.from = FROM0(); re(); });
$('#cfgPick').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.cfg = b.dataset.c; re(); });
$('#cfgPick').innerHTML = [['all', 'All inflated', 'Eight chambers'], ['fail', 'One burst', 'Right side, rear'], ['high', 'Extra, up high', 'Floats on its side'], ['none', 'No floats', 'Sinks']].map(([k, a, b]) => `<button type="button" data-c="${k}">${a}<small>${b}</small></button>`).join('');
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); if (S.hand) return; const t = S.t; curFlight(); S.t = Math.min(t, flEnd()); setEv(); heliUpdate(); syncUi(); });
sl('#hsSl', v => { S.hs = v; }); sl('#beaSl', v => { S.bea = v; }); sl('#brkSl', v => { S.brk = v; }); sl('#swSl', v => { S.sw = v; }); sl('#tmpSl', v => { S.temp = v; });
$('#ebsBtn').addEventListener('change', e => { S.ebs = e.target.checked; re(); }); $('#krBtn').addEventListener('change', e => { S.kraft = e.target.checked; if (S.kraft && S.view !== 'cut') go('cut'); syncUi(); }); $('#glBtn').addEventListener('change', e => { S.glas = e.target.checked ? 0.16 : 0; syncUi(); });
$('#swdSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.swd = b.dataset.x; re(); } });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.ask && S.ask.on) return; if (!S.play && S.t >= flEnd() - 0.01) startAt(t0Of()); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
const RATES = [0.25, 0.5, 1, 2, 4]; $('#rateBtn').addEventListener('click', () => { S.rate = RATES[(RATES.indexOf(S.rate) + 1) % RATES.length]; syncUi(); });
$('#tSl').addEventListener('input', e => { S.play = false; S.t = +e.target.value; S.hold = 0; callT = 0; heliUpdate(); setEv(); syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
  if (S.hand && /^[1-6]$/.test(e.key)) { handAct(HA[+e.key - 1][0]); e.preventDefault(); return; } if (e.key === ' ' && e.target.tagName !== 'BUTTON') { if (!S.hand) togglePlay(); e.preventDefault(); }
}, true);

/* ---------- Selbst aussteigen: sechs Handgriffe, die Reihenfolge entscheidet ---------- */
const HA = [['hold', 'Hold the frame'], ['ebs', 'EBS in the mouth'], ['win', 'Push the window out'], ['belt', 'Release the belt'], ['out', 'Pull yourself out'], ['jack', 'Inflate the jacket']];
$('#pads').innerHTML = HA.map(([k, n], i) => `<button type="button" data-h="${k}"><i>${i + 1}</i>${n}</button>`).join('') + '<button type="button" id="handX">Stop</button>'; $('#pads').addEventListener('click', e => { const b = e.target.closest('[data-h]'); if (b) handAct(b.dataset.h); });
let handErg = null;
function handOn() {
  const t = S.temp; if (S.hand) handOff(); quizOff(); setKind('esc', { temp: t, ebs: true, view: 'seat', react: 'ok' }); curFlight(); const F = Object.assign({}, FL, { P: FL.P.map(e => Object.assign({}, e)) }); F.n = F.T.length; F.last = F.T[F.n - 1]; Object.assign(F.P[ME], { win: Infinity, belt: Infinity, over: Infinity, out: Infinity, surf: Infinity, halt: Infinity, air: breath(t), late: false });
  FL = F; FL_KEY = ''; EV = mkEvents().filter(e => e[0] <= F.t0 + 0.1); evI = 0; S.hand = { done: {}, busy: 0, end: null, ebs: false, pen: 0 }; handErg = null; S.t = 0; S.play = true; S.rate = 1; document.body.classList.add('hand-on'); go('seat', true); syncUi(); say('blue', 'You sit in the rear, right side', 'The helicopter is about to capsize', 3000);
}
function handOff() { if (!S.hand) return; S.hand = null; FL_KEY = ''; document.body.classList.remove('hand-on'); controls.enabled = true; }
function handAct(k) {
  const H = S.hand; if (!H || H.end || H.done[k]) return; const e = FL.P[ME], te = S.t - FL.t0, D = H.done; if (H.busy > S.t) { say('amber', 'One thing at a time', '', 1200); return; }
  const tu = (d, s, b, c) => { D[k] = true; H.busy = S.t + d; say(c || 'green', s, b, Math.max(1800, d * 1000)); syncUi(); };
  if (k === 'hold') { e.halt = te; tu(0.6, 'Hand on the frame', 'Now you know where the exit is'); }
  else if (k === 'ebs') { tu(1.6, 'Breathing', 'The EBS gives you about a minute'); H.ebs = true; e.air += 60; }
  else if (k === 'win') { if (te < 3) { say('amber', 'Still rolling', 'Wait until the motion stops', 1800); return; } const d = e.lost !== undefined ? 13 : D.hold ? 3 : 6.5; e.win = te + d; if (e.lost !== undefined) { e.over = e.win; H.frei = e.win; } tu(d, 'Window goes out', e.lost !== undefined ? 'First you must find it again' : D.hold ? '' : 'Without a hand on it you search', D.hold && e.lost === undefined ? 'green' : 'amber'); }
  else if (k === 'belt') { if (!D.win) { e.belt = te + 0.8; e.lost = 1; H.pen++; tu(1, 'You float away', 'The belt was your fixed point', 'red'); } else { e.belt = Math.max(te, e.win) + 1.2; e.over = e.belt; tu(1.4, 'Belt off', 'Keep one hand on the frame'); } }
  else if (k === 'out') { if (!D.win) { say('amber', 'The window is still in', 'Push it out first', 1800); return; } if (!D.belt) { say('amber', 'The belt holds you', 'Release it first', 1800); return; } const d = D.jack ? 18 : D.hold ? 4 : 8; if (D.jack) e.stuck = true; e.out = te + d; e.surf = e.out + TE.up; tu(d, 'Out you go', D.jack ? 'The jacket pushes you back' : D.hold ? '' : 'You search for the edge', D.jack ? 'red' : 'green'); }
  else if (k === 'jack') { const drin = te < e.out; e.jk = te; if (drin) { H.pen++; e.stuck = true; if (isFinite(e.out)) { e.out += 12; e.surf += 12; } } tu(0.8, drin ? 'Pinned to the floor' : 'Jacket inflated', drin ? 'Never inflate it inside' : 'It lifts you to the surface', drin ? 'red' : 'green'); }
}
function handStep(dt) {
  const H = S.hand, e = FL.P[ME]; S.t += dt; S.h = stateAt(FL, Math.min(S.t, FL.last)); while (evI < EV.length && EV[evI][0] <= S.t) { const q = EV[evI++]; say(q[1], q[2], q[3], 2600); } if (H.end) return; const te = S.t - FL.t0;
  if (te >= e.surf) { H.end = 'ok'; const r = Math.round(e.air - e.surf); say('green', 'You are out', `${Math.round(e.surf)} seconds, air left for ${r} more`, 12000); } else if (te > e.air) { H.end = 'air'; say('red', 'Out of air', `After ${Math.round(e.air)} seconds. Try another order`, 12000); } else if (S.t > FL.last - 0.5) { H.end = 'late'; say('red', 'Too long', 'Try again', 12000); } if (H.end) { handErg = [H.end, te, Object.keys(H.done)]; syncUi(); }
}
$('#handBtn').addEventListener('click', () => { if (S.hand && !S.hand.end) { handOff(); setKind('esc', { temp: S.temp }); re('cut'); } else handOn(); }); $('#handX').addEventListener('click', () => { if (S.hand && S.hand.end) { handOn(); return; } handOff(); re('cut'); });

const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`;
function flyTable() {
  const R = FL, k = S.kind; if (k === 'cru') return tr('Highest speed for the inflation', VFL + ' KIAS'); if (k === 'dit') return tr('Speed at touchdown', Math.round(R.vTD / KTM) + ' kt') + tr('Impact against the water', R.vImp.toFixed(1) + ' m/s', R.vImp > 2 ? 'bad' : 'good') + tr('Largest heel afterwards', Math.round(R.phM || 0) + '°') + tr('Result', { up: 'floats upright', cap: 'capsized', sunk: 'sunk' }[R.end], R.end === 'up' ? 'good' : 'bad');
  if (k === 'flo') return tr('No return beyond', S.cfg === 'none' ? 'any angle' : Math.round(vanish(S.cfg)) + '°') + tr('Largest lever arm', S.cfg === 'none' ? 'none' : Math.round(gzMax(S.cfg)[1] * 100) + ' cm') + tr('Resting position when capsized', S.cfg === 'none' ? 'sinks' : Math.round(settle(S.cfg)) + '°') + tr('Result', { up: 'stays upright', cap: 'capsizes', sunk: 'sinks' }[R.end], R.end === 'up' ? 'good' : 'bad');
  if (k === 'esc') { const n = R.P.filter(e => e.surf > e.air && !e.dry).length; return tr('Breath-hold in this water', Math.round(breath(S.temp)) + ' s') + tr('Window seat, middle seat', `${Math.round(R.P[7].surf)} s, ${Math.round(R.P[3].surf)} s`) + tr('Without air before the surface', n ? n + ' of 8' : 'nobody', n ? 'bad' : 'good') + (S.cfg === 'high' ? tr('Heads in the air pocket', R.P.filter(e => e.dry).length + ' of 8', 'good') : ''); }
  return tr('First person in a raft', Math.round(Math.min(...R.P.map(e => e.in))) + ' s') + tr('All in the rafts', Math.round(Math.max(...R.P.map(e => e.in))) + ' s', 'good');
}
function legendItems() { if (S.ask || S.hand) return []; if (S.kraft && S.view === 'cut') return [[K.gw, 'Weight'], [K.auf, 'Buoyancy'], [K.ok, 'Arm rights it'], [K.bad, 'Arm capsizes it']]; return []; }
function syncUi() {
  curFlightOr(); const press = (sel, at, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', b.dataset[at] === String(v))), Z = S.kind, H = S.hand;
  press('#kindPick [data-k]', 'k', Z); press('#camSeg [data-v]', 'v', S.view); $$('#camSeg [data-v]').forEach(b => { b.style.display = VOK[Z].includes(b.dataset.v) && !H ? '' : 'none'; }); press('#cfgPick [data-c]', 'c', S.cfg); press('#swdSeg [data-x]', 'x', S.swd); const rp = $('#reactPick'); $('#reactBox').hidden = !REACT[Z] || !!H; if (REACT[Z] && rp._k !== Z) { rp._k = Z; rp.className = 'pick' + (Object.keys(REACT[Z]).length === 3 ? ' three' : ''); rp.innerHTML = Object.entries(REACT[Z]).map(([r, [a, b]]) => `<button type="button" data-r="${r}">${a}<small>${b}</small></button>`).join(''); } press('#reactPick [data-r]', 'r', S.react);
  $('#hsSl').value = S.hs; setOut('#hsOut', `${d1(S.hs)} m · ${seaState(S.hs)[1]}`); $('#beaSl').value = S.bea; setOut('#beaOut', S.bea + '°' + (S.bea < 25 ? ' · nose on' : S.bea > 70 ? ' · beam on' : '')); $('#brkSl').value = S.brk; setOut('#brkOut', S.brk + ' m'); $('#swSl').value = S.sw; setOut('#swOut', S.sw ? d1(S.sw) + ' m' : 'none'); $('#tmpSl').value = S.temp; setOut('#tmpOut', S.temp + ' °C');
  $('#floBox').hidden = !(Z === 'flo'); $('#brkBox').hidden = !(Z === 'flo' && S.react === 'brk'); $('#swBox').hidden = Z !== 'dit'; $('#escBox').hidden = Z !== 'esc'; $('#cfgBox').hidden = Z === 'evac' || !!H; $('#glBox').hidden = Z === 'esc'; $('#krBox').hidden = Z !== 'flo'; $$('#cfgPick [data-c]').forEach(b => { b.style.display = (Z === 'esc' && (b.dataset.c === 'none' || b.dataset.c === 'fail')) || (Z === 'dit' && b.dataset.c === 'high') ? 'none' : ''; });
  $('#ebsBtn').checked = S.ebs; $('#krBtn').checked = S.kraft; $('#glBtn').checked = glasSoll() > 0; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate); if (!H) $('#tSl').max = flEnd().toFixed(2);
  $('#handBtn').textContent = H ? H.end ? 'Try again' : 'Stop' : 'Escape yourself'; $('#handX').textContent = H && H.end ? 'Try again' : 'Stop'; if (H) $$('#pads [data-h]').forEach(b => { b.disabled = !!H.done[b.dataset.h] || !!H.end; }); setOut('#hudT', 'H145 · ' + (H ? 'your escape' : Z === 'cru' ? 'over the sea' : KN[Z][0].toLowerCase())); setOut('#flyTbl', flyTable()); $('#flyCh').dataset.ch = { cru: 'app', dit: 'app', flo: 'cap', esc: 'esc', evac: 'atem' }[Z]; $('#flyCh').hidden = Z === 'evac';
  const it = legendItems(); $('#legend').hidden = !it.length; $('#legend').innerHTML = it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join(''); if (LES) LES.refresh(); drawCharts(true); dirty = true; lastUi = 0;
}
function curFlightOr() { if (!S.hand) curFlight(); }
function buildInfo() { $('#specs').innerHTML = [['Float inflation, highest speed (DART kit for the H145)', '80 KIAS'], ['Design limit, capsize within 5 min', '≤ 3%'], ['The same with one chamber burst', '≤ 30%'], ['Evacuation into the rafts', 'within 90 s'], ['Underwater exits', '1 per 4 seats, each side'], ['Breath-hold in cold water', 'about 20 s, often less'], ['Survival suit', 'sea below +10 °C, or at night'], ['H145 (D-3): maximum mass', '3,800 kg']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse und Schleife ---------- */
function resizePx() { PX.k = 2 * Math.tan(camera.fov * DEG / 2) / Math.max(1, stage.clientHeight); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); resizePx(); dirty = true; drawCharts(true); }
window.addEventListener('resize', resize);
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
let last = performance.now(), lastUi = 0;
function dwStep() { const h = S.h, y = h.h - h.eta, k = S.kind === 'dit' ? clamp(1 - (y - 4) / 26, 0, 1) * sstep(30, 80, h.nr) * clamp(1 - Math.abs(h.us) / 14, 0, 1) : 0; seaU.uDw.value.set(HP0.x, HP0.z, 5.5 + Math.max(0, y) * 0.35, k); }
function render(now, dt) {
  placeHeli((dt || 0) * S.rate); inselStep(); leuteStep(now / 1000); BLA();
  if (tw) { const c = camPose(S.view), u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, a = anchorP(); camera.position.lerpVectors(tw.p0.clone().add(a), c.p, e); controls.target.lerpVectors(tw.t0.clone().add(a), c.t, e); camera.lookAt(controls.target); lastAnchor = a; if (u >= 1) tw = null; } else { followCam(); if (!inCab(S.view)) controls.update(); }
  const cp = camera.position; if (!inCab(S.view) && S.view !== 'cut') { const w = wasser(cp.x, cp.z); if (S.view === 'under' ? cp.y > w - 0.5 : cp.y < w + 0.9) { cp.y = S.view === 'under' ? w - 0.5 : w + 0.9; camera.lookAt(controls.target); } }
  const nr = inCab(S.view) ? 0.05 : clamp(cp.distanceTo(controls.target) * 0.02, 0.1, 12); if (Math.abs(nr - camera.near) > camera.near * 0.15) { camera.near = nr; camera.updateProjectionMatrix(); }
  camera.updateMatrixWorld(); sunAt(HP0, 16); sky.position.copy(cp); seaStep(); unterWasser(); dwStep(); zeichenStep(); CU.step(); BLA(); renderer.render(scene, camera); const a = Math.abs(KR.arm * 100); if (KR.on) setLabel(LB_ARM, 'Lever arm ' + Math.round(a) + ' cm', KR.arm > 0 ? 'turns it back upright' : 'turns it over'); updLabels(); updCall(now);
}
function tick(now) { if (!window.DITCH_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) advance(dt); else heliUpdate(); render(now, S.play ? dt : 0); ui(now); }
function ui(now) { if (now - lastUi < 110) return; lastUi = now; const hh = hudHtml(); if (hudB._h !== hh) { hudB._h = hh; hudB.innerHTML = hh; } const ts = $('#tSl'); if (document.activeElement !== ts || S.play) ts.value = S.t; if (LES && LES.current >= 0) lesAfter(); drawCharts(); }

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; }); controls.maxDistance = 900; controls.minDistance = 2.5; controls.maxPolarAngle = PI * 0.96; camera.far = 90000;
camera.up.set(0, 1, 0); setKind('dit', { from: 14 }); curFlight(); startAt(t0Of()); buildLessons(); buildInfo(); buildPractice(); applyTheme();
Rahmen.init({ onTab: n => { if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (S.quiz) { quizOff(); re(); } else if (n === 'lessons' && S.hand) { handOff(); re('cut'); } dirty = true; }, onLayout: resize });
if (LES.current < 0) { startAt(t0Of()); go('side', true); }
syncUi(); resize(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
