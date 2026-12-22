// Start: Ort wählen, Zeit, Kameras, Beschriftungen, Anzeigen, Reiter mit Reglern und Tafeln, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; lastPanel = 0; }
function setMode(m, t, view, play) {
  S.mode = m; S.t = t || 0; exTo = null; recompute(); applyMode(); buildViews(); S.play = !!play && TMAX() > 0; runAll(S.t, 0);
  const L = VIEWS[S.mode === 'run' && S.site ? 'site' : m].map(v => v[0]); go(L.includes(view) || EXTRA[view] ? view : L[0]); changed(); syncUi();
}

/* ---------- Kameras ---------- */
const VIEWS = {
  ac: [['all', 'Aircraft', 'Aircraft'], ['tail', 'Recorders', 'Recorders'], ['deck', 'Flight deck', 'Deck'], ['nose', 'Data unit', 'Data unit'], ['eng', 'Engine', 'Engine']],
  rec: [['front', 'Front', 'Front'], ['side', 'From the side', 'Side'], ['back', 'From behind', 'Back']],
  sea: [['all', 'The block of sea', 'Block'], ['ship', 'At the ship', 'Ship'], ['fish', 'At the sensor', 'Sensor'], ['wreck', 'At the wreck', 'Wreck'], ['top', 'From above', 'Above']],
  run: [['chase', 'Behind', 'Behind'], ['side', 'From the side', 'Side'], ['deck', 'From the nose', 'Nose'], ['tower', 'Tower', 'Tower'], ['end', 'Runway end', 'End']],
  site: [['site', 'The site', 'Site'], ['nose', 'The nose', 'Nose'], ['marks', 'The tracks', 'Tracks'], ['rec', 'Recorders', 'Recorders'], ['high', 'From above', 'Above']],
  map: [['all', 'All states', 'All'], ['lead', 'Leading state', 'Leader'], ['top', 'From above', 'Above']],
};
VIEWS.site.forEach(v => { v.s = 1; }); const EXTRA = { mem: 1 };
const vKey = () => S.mode === 'run' && S.site ? 'site' : S.mode;
function buildViews() { const seg = $('#camSeg'), k = vKey(); if (seg._k === k) return; seg._k = k; seg.innerHTML = VIEWS[k].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v))); }
const phone = () => matchMedia('(max-width:820px)').matches;
const TOWER = V(50, 46, -338);
function camPose(id) {
  const asp = Math.max(0.5, stage.clientWidth / Math.max(1, stage.clientHeight)), f = Math.max(phone() ? 1.12 : 1, 1.3 / asp), far = (t, p, k) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(k === undefined ? f : k)) }), c = ACF.position;
  if (S.mode === 'ac') { const W = WP;
    if (id === 'tail') return far(W(35.5, 3.35, -0.2), W(33.4, 4.2, -5.0)); if (id === 'deck') return far(W(3.7, 4.55, 0), W(5.0, 5.9, -5.0)); if (id === 'nose') return far(W(6.0, 3.6, 0), W(7.6, 4.6, -7.6)); if (id === 'eng') return far(W(17.8, 2.7, -5.6), W(13.2, 4.4, -14.5));
    return far(W(21.5, 4.2, 0), W(10, 20, -56)); }
  if (S.mode === 'rec') { const loop = S.rec === 'loop', box = S.rec === 'box', y = loop ? 3.75 : box ? lerp(0.9, 2.3, S.ex) : 3, d = loop ? (phone() ? 15 : 13) : box ? lerp(8.6, 13, S.ex) : S.test === 'shock' ? 19 : 15;
    if (id === 'mem') return far(V(-1.1, 2.1, 0), V(0.6, 4.0, 6.2), Math.max(1, f * 0.9)); const a = loop ? 0.32 : 0.52, x0 = S.rec === 'test' && S.test === 'shock' ? -1.5 : 0; if (id === 'side') return far(V(x0, y, 0), V(x0 + d * 0.98, y + d * 0.2, d * 0.2)); if (id === 'back') return far(V(x0, y, 0), V(x0 - d * 0.55, y + d * 0.26, -d * 0.8)); return far(V(x0, y, 0), V(x0 + Math.sin(a) * d, y + d * (loop ? 0.1 : 0.26), Math.cos(a) * d)); }
  if (S.mode === 'sea') { if (id === 'top') return { t: V(0, 0, 0), p: V(0, 235 * f, 6) }; if (id === 'wreck') return far(V(BX - 1.3, SY + 1.9, BZ - 1), V(BX + 5, SY + 5, BZ + 11.5)); if (id === 'ship') return far(SHIP.position.clone().add(V(0, 1, 0)), SHIP.position.clone().add(V(13, 7, 20))); if (id === 'fish') return far(fishP.clone(), fishP.clone().add(V(9, 4, 15)));
    return far(V(0, -17, 0), V(62, 42, 172)); }
  if (S.mode === 'map') { if (id === 'top') return { t: V(MCX, 0, MCZ), p: V(MCX, 25 * f, MCZ + 0.5) }; if (id === 'lead') { const p = PINS[UN.leader(S.cas)].g.position; return far(p.clone().add(V(0.8, 0.3, 0)), p.clone().add(V(0.4, 5.4, 7.6))); } return far(V(MCX - 0.2, 0, MCZ + 0.6), V(MCX - 0.2, 20, MCZ + 19.5)); }
  const at = (x, y, z) => V(c.x + x, c.y + y, z);
  if (S.site) { const x = R.xStop, s = (a, y, z) => V(x + a, y, z); if (id === 'nose') return far(s(14, 2.2, 0), s(27, 4.6, -15)); if (id === 'marks') return far(s(-28, 0, 0), s(-78, 13, -17)); if (id === 'rec') return far(s(-20.3, 0.5, -8.4), s(-17.5, 3.1, -15.5)); if (id === 'high') return far(s(-3, 0, 0), s(-30, 82, -46)); return far(s(-3, 2, 0), s(-38, 17, -52)); }
  if (id === 'side') return far(at(2, 3.5, 0), at(-4, 8, -70)); if (id === 'deck') return { t: at(300, c.y > 20 ? -10 : -1, 0), p: at(25.2, 4.6, -0.5), fov: 58 }; if (id === 'tower') return { t: at(0, 4, 0), p: TOWER.clone(), fov: clamp(2 * Math.atan(34 / TOWER.distanceTo(c)) / DEG, 2.6, 34) * Math.min(2, f) };
  if (id === 'end') return { t: at(0, 2, 0), p: V(1478, 7, -58), fov: clamp(2 * Math.atan(30 / Math.hypot(c.x - 1478, 58)) / DEG, 2.2, 46) * Math.min(1.6, f) }; return far(at(4, 5, 0), at(-58, 15, 15));
}
let tw = null, lastMode = ''; const FOLLOW = { chase: 1, side: 1 }, FIXED = { tower: 1, end: 1, deck: 1 }, SFOL = { ship: 1, fish: 1 };
const inner = () => S.mode === 'run' && !S.site && FIXED[S.view];
function go(id, instant) {
  S.view = id; setSkin(S.mode === 'ac'); lightMode(); viewLight();
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', String(on)); if (on) { const s = b.closest('#camSeg'); if (s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; } });
  const c = camPose(id); camera.fov = c.fov || 36; camera.updateProjectionMatrix(); controls.enabled = !inner(); controls.maxDistance = { ac: 130, rec: 45, sea: 420, map: 60, run: 900 }[S.mode]; controls.minDistance = S.mode === 'sea' ? 6 : S.mode === 'run' ? 3 : 1.2; controls.maxPolarAngle = S.mode === 'ac' ? Math.PI * 0.8 : S.mode === 'sea' ? Math.PI * 0.62 : Math.PI * 0.492;
  const k = vKey() + S.rec + (S.phase === 'flight'); if (instant || inner() || lastMode !== k || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); if (inner()) camera.lookAt(c.t); else controls.update(); tw = null; }
  else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
  lastMode = k; if (LES) LES.refresh(); changed();
}

/* ---------- Beschriftungen ---------- */
const inA = () => S.mode === 'ac', inR = k => S.mode === 'rec' && S.rec === k, inSea = () => S.mode === 'sea', inRun = () => S.mode === 'run' && !S.site, inSite = () => S.mode === 'run' && S.site, inM = () => S.mode === 'map', vis = (...a) => a.includes(S.view);
label('Flight data recorder', 'FDR: what happened', C.fdr, () => WP(RFX - 0.55, RY + 0.36, -0.3), () => inA() && S.show !== 'cvr' && vis('all', 'tail'), 1);
label('Cockpit voice recorder', 'CVR: why it happened', C.cvr, () => WP(RFX + 0.5, RY + (S.show === 'both' ? -0.42 : 0.36), -0.3), () => inA() && S.show !== 'fdr' && (S.view === 'tail' || S.view === 'all' && S.show === 'cvr'), 1);
for (const [k, vs, pr] of [['air', ['all', 'nose'], 3], ['eng', ['all', 'eng'], 2], ['gear', ['all', 'eng'], 4], ['ctl', ['all'], 3], ['fc', ['nose', 'deck'], 4]]) { const s = SRC[k]; label(s[3], s[4], C.fdr, () => k === 'ctl' ? WP(41.4, 6.4, -0.3) : WP(s[0], s[1] + 0.25, s[2]), () => inA() && S.show !== 'cvr' && vis(...vs), pr); }
label('Data unit', 'one format for all values', C.fdr, () => _v.copy(BAY).add(V(0, 0.3, 0)).applyMatrix4(ACF.matrixWorld), () => inA() && S.show !== 'cvr' && vis('all', 'nose'), 2);
label('Boom microphones', 'one per pilot', C.cvr, () => WP(3.36, E.CY + 0.9, -0.55), () => inA() && S.show !== 'fdr' && vis('deck', 'nose'), 2); label('Area microphone', 'hears the flight deck', C.cvr, () => WP(3.05, FLY + 1.98, 0), () => inA() && S.show !== 'fdr' && vis('deck', 'nose'), 1); label('Third seat', 'and public address', C.cvr, () => WP(4.7, FLY + 1.1, 0.35), () => inA() && S.show !== 'fdr' && vis('deck'), 4);
const BL = (t, s, p, y, z, x, c, pr, on) => label(t, s, c, () => _v.set(x, y, z || 0).add(BOXR.parts[p].position).add(BOXR.position), on || (() => inR('box') && S.ex > 0.45), pr);
BL('Steel armour', '', 'up', 1.95, 0, -1.15, C.grey, 2); BL('Heat insulation', '', 'ins', 1.5, 0.5, -0.5, '#c9a24b', 3); BL('Memory boards', 'the data are here', 'mem', 1.1, 0.4, -0.7, C.green, 1); BL('Locator beacon', '37.5 kHz', 'ulb', 0.85, 0, 2.52, C.amber, 2, () => inR('box')); BL('Electronics', 'may be destroyed', 'ele', 1.5, 0, 1.3, C.fdr, 3); BL('Crash-protected memory', '', 'up', 1.95, 0, -1.15, C.orange, 1, () => inR('box') && S.ex < 0.2);
label('Memory unit', '', C.orange, () => { RIG[S.test].c.getWorldPosition(_v); _v.y += 1.05; return _v; }, () => inR('test') && S.test !== 'crush', 1); label('Honeycomb', 'stops the unit in a defined way', C.grey, () => V(4.4, 3.8, 0), () => inR('test') && S.test === 'shock', 2); label('227 kg', 'on a 6.35 mm point', C.red, () => V(0.9, RIG.pin.w.position.y + 2.7, 0), () => inR('test') && S.test === 'pin', 2); label('Press', '22.7 kN', C.red, () => V(0, 6.2, 1), () => inR('test') && S.test === 'crush', 1); label('Pressure tank', '', C.blue, () => V(0, 6.8, 0), () => inR('test') && S.test === 'deep', 2);
label('Write head', 'now', C.red, () => V(0.2, 3.7 + LR + 1.05, 0), () => inR('loop'), 1); const EVL = label('Accident', '', C.cvr, () => { const a = (S.after + 1 / 12) / S.cap * TAU; return V(Math.sin(a) * (LR - 0.2), 3.7 + Math.cos(a) * (LR - 0.2) + 0.1, 0.4); }, () => inR('loop') && UN.kept(S.cap, S.after) > 0, 1);
const RL = label('Recorder', '', C.orange, () => V(BX, SY + 1.4, BZ), inSea, 1), SL1 = label('Search ship', '', C.red, () => SHIP.position.clone().add(V(0, 4, 0)), () => inSea(), 2), FL1 = label('Listening device', '', '#d9a400', () => fishP.clone().add(V(0, 1, 0)), () => inSea() && S.dep > 20 && S.view !== 'ship', 2), RNL = label('Range', '', C.orange, () => { const r = Math.min(UN.range(S.f) / 100, 60); return V(BX + r * 0.35, Math.min(-0.2, SY + r * 0.93), BZ); }, () => inSea() && UN.alive(S.day, S.bat) && vis('all', 'top'), 3); label('A321neo tail', 'enlarged', C.grey, () => V(BX - 3, SY + 4.8, BZ - 3.4), () => inSea() && S.view === 'wreck', 3);
label('Aircraft', 'Ready 731', C.fdr, () => WP(20, 9.5, 0), () => inRun() && vis('tower', 'end'), 2); label('Runway end', '', C.red, () => V(1250, 1, 24), () => inRun() && ACF.position.x > 700 && vis('chase', 'side', 'deck'), 2);
const SP = (t, s, x, y, z, c, vs, pr) => label(t, s, c, () => V(R.xStop + x, y, z), () => inSite() && vis(...vs), pr); SP('Laser scanner', 'measures the site', 6, 2.1, -15, '#2fa080', ['site', 'high'], 2); SP('Flight data recorder', 'recovered from the tail', -21, 0.7, -8, C.orange, ['site', 'rec', 'high'], 1); SP('Cockpit voice recorder', '', -19.2, 0.4, -7.2, C.cvr, ['rec'], 2); SP('Tyre marks', 'mapped and measured', -34, 0.2, 4, C.grey, ['site', 'marks', 'high'], 2); SP('Site office', '', -27, 3.6, -22, C.fdr, ['site', 'high'], 4); SP('Nose gear', 'collapsed', 16.5, 1.1, -1.5, C.red, ['nose', 'site'], 1); SP('Evidence marker', '', -24, 0.6, -5.2, C.amber, ['marks', 'high'], 3); SP('Cordon', 'nobody enters without permission', 20, 1.1, -36, C.red, ['site', 'high'], 3);
const PLB = {}; for (const id in PINS) PLB[id] = label(UN.ST[id].n, '', C.fdr, () => PINS[id].top.clone().add(V(0, 0.15, 0)), () => inM() && PINS[id].n > 0 && id !== 'SEA' && (!S.role || (PINS[id].roles || []).includes(S.role)), 1);
label('Accident', '', C.red, () => CRASH.position.clone().add(V(0, 0.6, 0)), () => inM() && S.cas === 'sea' || inM() && S.view === 'lead', 2); label('ICAO', 'Montréal', '#0b57a4', () => V(ICAOP.x, 0.35, ICAOP.z), () => inM() && !S.role && S.view !== 'lead', 3);
function dynLabels() {
  if (inR('loop')) setLabel(EVL, 'Accident', S.after + ' h ago');
  if (inSea()) { const on = UN.alive(S.day, S.bat); setLabel(RL, 'Recorder', on ? 'one ping per second' : 'battery empty, silent', on ? C.orange : C.grey); setLabel(SL1, 'Search ship', S.dep < 20 ? 'listens at the surface' : ''); setLabel(FL1, 'Listening device', fmt(-fishP.y * 100) + ' m deep'); setLabel(RNL, 'Range ' + (UN.range(S.f) / 1000).toFixed(0) + ' km', 'at ' + S.f + ' kHz', S.f > 20 ? C.orange : '#7a5cff'); }
  if (inM()) for (const id in PINS) { const p = PINS[id]; if (p.n) setLabel(PLB[id], UN.ST[id].n + ' · ' + UN.ST[id].a, p.roles.map(r => UN.ROLE[r][0]).join('<br>') + (UN.leader(S.cas) === id ? '<br><b>leads the investigation</b>' : ''), UN.ROLE[p.roles[0]][1]); }
}

/* ---------- Anzeige oben rechts, Ansage ---------- */
const row = (a, b, c) => `<tr><td>${a}</td><td class="${c || ''}">${b}</td></tr>`, hudTab = $('#hudTab'), callEl = $('#call');
function hudHtml() {
  if (inA()) { const o = k => recOn(k) ? ['recording', 'ok'] : ['off', '']; return (phone() ? '' : row('State', { power: 'Gate, power on', start: 'Engine 1 running', flight: 'Cruise', down: 'Engines off', off: 'Parked' }[S.phase])) + (S.show !== 'cvr' ? row('FDR', ...o('fdr')) + (phone() ? '' : row('Keeps', '25 h')) : '') + (S.show !== 'fdr' ? row('CVR', ...o('cvr')) + (phone() ? '' : row('Keeps', '25 h (new), 2 h (old)')) : ''); }
  if (inR('test')) { if (phone()) return ''; const t = UN.TESTS[S.test]; return row('Test', t[0]) + row('Load', t[1], 'ok') + row('Memory', S.t > TD * 0.95 ? 'readable' : 'under test', S.t > TD * 0.95 ? 'ok' : ''); }
  if (inR('loop')) { const k = UN.kept(S.cap, S.after); return row('Memory', S.cap < 1 ? '30 min' : S.cap + ' h') + row('Since the event', S.after + ' h') + row('Event', k >= 1 ? 'saved' : k > 0 ? 'partly saved' : 'overwritten', k >= 1 ? 'ok' : 'bad'); }
  if (inSea()) { const d = UN.slant(S.t, S.dep), h = UN.heard(S.t, S); return row('Searching for', S.t.toFixed(1) + ' h') + row('Distance', (d / 1000).toFixed(1) + ' km') + row('Range', UN.alive(S.day, S.bat) ? (UN.range(S.f) / 1000).toFixed(1) + ' km' : 'silent', UN.alive(S.day, S.bat) ? '' : 'bad') + row('Signal', h ? 'heard' : 'nothing', h ? 'ok' : 'bad'); }
  if (inRun()) { const s = R.at(S.t); return row('Airspeed', s.ias > 0 ? Math.round(s.ias) + ' kt' : 'below 30 kt') + row('Ground speed', Math.round(s.gs) + ' kt') + (s.h > 0.05 ? row('Radio height', fmt(s.ra) + ' ft') : row('Runway left', s.x < 1250 ? fmt(1250 - s.x) + ' m' : 'none', s.x > 1000 ? 'bad' : '')) + row('Spoilers', s.sp > 0.5 ? 'out' : 'in', s.h < 0.05 && s.sp < 0.5 ? 'bad' : '') + row('Brakes', s.br > 0.3 ? 'on' : 'off', s.h < 0.05 && s.br < 0.3 ? 'bad' : ''); }
  return '';
}
const CALLR = { 'HOT-1': 'blue', 'HOT-2': 'green', CAM: '', RDO: 'amber' };
function updCall() {
  let h = '', c = ''; if (inRun()) { const e = sayAt(S.t); if (e) { h = `<b><i>${e[1] === 'HOT-1' ? 'Captain' : e[1] === 'HOT-2' ? 'First officer' : e[1] === 'RDO' ? 'Radio' : 'Area mic'}</i> ${e[2]}</b>`; c = CALLR[e[1]]; } else if (R.tStop && S.t > R.tStop + 0.5 && !accNow()) { h = `<small>Result</small><b>${R.over > 0 ? 'Overrun' : 'Stops ' + fmt(-R.over) + ' m before the end'}</b>`; c = R.over > 0 ? 'red' : 'green'; } }
  else if (inSea() && UN.heard(S.t, S)) { h = `<small>Sonar</small><b>Ping heard at ${S.f} kHz</b>`; c = 'green'; } else if (inA() && curLes === 3 || inA() && S.tab === 'rec') { const p = PHASE[S.phase]; h = `<small>${p[0]}</small><b>${p[2] ? 'Recording' : 'Not recording'}</b>`; c = p[2] ? 'green' : 'amber'; }
  else if (inR('test')) { const t = UN.TESTS[S.test]; h = `<small>${t[0]}</small><b>${t[1]} ${t[2]}</b>`; c = 'amber'; }
  if (callEl._h !== h) { callEl._h = h; callEl.innerHTML = h; callEl.className = h ? 'on ' + c : ''; }
}

/* ---------- Reiter ---------- */
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 200 : 500)) return; lastPanel = now; drawCv(); $$('[data-trans]').forEach(e => { if (!e.offsetParent) return; const h0 = e._h; setHtml(e, transHtml()); if (h0 !== e._h && S.play) { const n = e.querySelector('.now'); if (n) e.scrollTop = n.offsetTop - e.offsetTop - 60; } });
  const on = n => !$('[data-panel=' + n + ']').hidden;
  if (on('rec')) { const w = S.mode === 'ac' ? 'ac' : S.rec; $$('[data-box]').forEach(e => { e.hidden = e.dataset.box !== w; }); const p = PHASE[S.phase]; setHtml('#phNote', note(p[2] ? 'Recording' : 'Not recording', p[1] + '.', p[2] ? C.green : C.amber)); const k = UN.kept(S.cap, S.after); setHtml('#loopNote', note(k >= 1 ? 'The event is saved' : k > 0 ? 'Partly overwritten' : 'The event is overwritten', k >= 1 ? `The memory goes back ${S.cap < 1 ? '30 minutes' : S.cap + ' hours'}, the event was ${S.after} ${S.after === 1 ? 'hour' : 'hours'} ago.` : 'The recorder ran on for longer than its memory. Deactivate it immediately after the flight.', k >= 1 ? C.green : C.red)); const t = UN.TESTS[S.test]; setHtml('#testNote', note(t[0] + ': ' + t[1], t[2][0].toUpperCase() + t[2].slice(1) + '.', C.amber)); }
  if (on('search')) { const h = UN.firstHeard(S), r = UN.range(S.f); setHtml('#seaBig', box3((r / 1000).toFixed(1) + ' km', 'range of the ping') + box3(UN.alive(S.day, S.bat) ? S.bat - S.day + ' days' : 'empty', 'battery left', !UN.alive(S.day, S.bat)) + box3(h === null ? 'never' : h < 0.05 ? 'at once' : h.toFixed(1) + ' h', 'first contact', h === null)); setHtml('#seaNote', !UN.alive(S.day, S.bat) ? note('Silence', `The battery lasted ${S.bat} days and the ship arrived on day ${S.day}. Only sonar pictures of the sea floor can help now.`, C.red) : h === null ? note('Out of range', 'The ship passes above the wreck, but the sound does not reach the sensor. Tow it deeper or listen for the lower frequency.', C.red) : note('The search will work', 'The track passes through the sphere of the sound.', C.green)); }
  if (on('replay')) { setHtml('#facSeg', UN.FACT.map(([k, n, s]) => `<button type="button" data-fac="${k}" aria-pressed="${!!S.fac[k]}">${n}<small>${S.fac[k] ? s : 'taken away'}</small></button>`).join('')); }
  if (on('annex')) { const L = UN.leader(S.cas), c = UN.CASES[S.cas]; setHtml('#roleList', Object.keys(UN.ROLE).map(r => { const id = c[r], s = UN.ST[id]; return `<button type="button" class="ev role${S.role === r ? ' now' : ''}" data-role="${r}"><i style="--c:${UN.ROLE[r][1]}"></i><b>${UN.ROLE[r][0]}</b><small>${id === 'SEA' ? 'None: outside every territory' : s.n + ', ' + s.a}${id === L && (r === 'occ' || r === 'reg' && c.occ === 'SEA') ? ' · leads the investigation' : r === 'occ' ? '' : id !== L ? ' · accredited representative' : ''}</small></button>`; }).join('')); setHtml('#leadNote', note(UN.ST[L].a + ' (' + UN.ST[L].n + ') leads', c.occ === 'SEA' ? 'No State of Occurrence, so the State of Registry institutes the investigation.' : 'The State of Occurrence institutes the investigation. It may delegate it.', C.green)); }
}

/* ---------- Bedienung ---------- */
const segs = (sel, f) => $$(sel + ' [data-v]').forEach(b => b.addEventListener('click', () => f(b.dataset.v)));
segs('#recSeg', v => { if (v === 'ac') setMode('ac', 0, 'all', false); else act('rec:' + v); }); segs('#showSeg', v => act('show:' + v)); segs('#phSeg', v => act('phase:' + v)); segs('#testSeg', v => act('test:' + v)); segs('#capSeg', v => act('cap:' + v)); segs('#fSeg', v => act('f:' + v)); segs('#batSeg', v => act('bat:' + v)); segs('#casSeg', v => act('cas:' + v)); segs('#runSeg', v => act('site:' + v));
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); changed(); syncUi(); });
sl('#exSl', v => { S.ex = v; exTo = null; BOXR.explode(v); shadowT = 0; }); sl('#afSl', v => { S.after = v; }); sl('#depSl', v => { S.dep = v; }); sl('#daySl', v => { S.day = v; });
document.addEventListener('click', e => { const b = e.target.closest('[data-fac],[data-role],.evs [data-go]'); if (!b) return; if (b.dataset.fac) { S.fac = { ...S.fac, [b.dataset.fac]: !S.fac[b.dataset.fac] }; facChanged(); } else if (b.dataset.role) act('role:' + (S.role === b.dataset.role ? '' : b.dataset.role)); else act(b.dataset.go); });
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); }); $('#nightBtn').addEventListener('change', e => { S.night = e.target.checked; lightMode(); shadowT = 0; changed(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { const m = TMAX(); if (!m) return; if (!S.play && S.t >= m - 0.05) { S.t = S.mode === 'run' ? 40 : 0; SPR.clear(); } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.t = 0; SPR.clear(); S.play = true; syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; S.t = +tSl.value; shadowT = 0; SPR.clear(); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
const tTxt = () => S.mode === 'sea' ? S.t.toFixed(1) + ' h' : mmss(S.t);
function syncUi() {
  const pr = (sel, v) => $$(sel + ' [data-v]').forEach(b => { const on = b.dataset.v === String(v); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
  pr('#recSeg', S.mode === 'ac' ? 'ac' : S.rec); pr('#showSeg', S.show); pr('#phSeg', S.phase); pr('#testSeg', S.test); pr('#capSeg', S.cap); pr('#fSeg', S.f); pr('#batSeg', S.bat); pr('#casSeg', S.cas); pr('#runSeg', S.site ? 1 : 0);
  const sv = (id, v, o) => { const e = $(id); if (document.activeElement !== e) e.value = v; setOut(id + 'Out', o); }; sv('#exSl', S.ex, Math.round(S.ex * 100) + ' %'); sv('#afSl', S.after, S.after + ' h'); sv('#depSl', S.dep, S.dep < 20 ? 'surface' : fmt(S.dep) + ' m'); sv('#daySl', S.day, 'day ' + S.day);
  $('#lblBtn').checked = S.labels; $('#nightBtn').checked = S.night; const m = TMAX(); tSl.max = m || 1; tSl.value = S.t; setOut('#tOut', tTxt()); const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  $('#timebar').style.visibility = m ? '' : 'hidden'; setOut('#hudT', inA() ? 'Recorders' : inSea() ? 'Search' : S.mode === 'run' ? 'Ready 731' : 'Recorder'); changed();
}
$('#specs').innerHTML = [['25 h', 'FDR, and CVR of new large aeroplanes'], ['4 channels', 'cockpit voice recorder'], ['3,400 g', 'impact shock, 6.5 ms'], ['1,100 °C', 'fire for 60 minutes'], ['37.5 / 8.8 kHz', 'beacon on recorder / airframe'], ['90 days', 'beacon battery'], ['60 days', 'operator keeps the recordings'], ['30 days / 12 months', 'preliminary / final report']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Grösse, hell und dunkel ---------- */
let szK = '';
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const k = w + 'x' + h; if (k === szK) return; const first = !szK; szK = k; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (PIPE) PIPE.size(w, h); SPR.m.uniforms.uH.value = h * renderer.getPixelRatio() / (2 * Math.tan(18 * DEG)); if (!first && !tw) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
const theme = () => { S.night = isDark(); lightMode(); shadowT = 0; syncUi(); };
new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0; const cPrev = V(0, 0, 0), fPos = o => o.copy(S.mode === 'run' ? ACF.position : S.view === 'ship' ? SHIP.position : fishP);
function step(dt, now) {
  let d = 0; const m = TMAX(); if (S.play && m) { const t0 = S.t; S.t = Math.min(m, S.t + dt * SPD()); d = S.t - t0; if (S.t >= m) { S.play = false; syncUi(); } uiDirty = true; }
  if (exTo !== null) { const k = S.ex + (exTo - S.ex) * Math.min(1, dt * 4); S.ex = Math.abs(k - exTo) < 0.004 ? exTo : k; if (S.ex === exTo) { exTo = null; if (LES) LES.refresh(); syncUi(); } BOXR.explode(S.ex); shadowT = 0; uiDirty = true; }
  fPos(cPrev); runAll(S.t, d);
  // Kamera folgt dem Flugzeug, dem Schiff oder dem Horchgerät
  if (inRun() && FOLLOW[S.view] || inSea() && SFOL[S.view]) { fPos(_v).sub(cPrev); if (tw) { tw.p1.add(_v); tw.t1.add(_v); tw.p0.add(_v); tw.t0.add(_v); } else { camera.position.add(_v); controls.target.add(_v); } }
  if (inner()) { const c = camPose(S.view); camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); if (Math.abs(camera.fov - (c.fov || 36)) > 0.01) { camera.fov = c.fov || 36; camera.updateProjectionMatrix(); } }
  else if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
  if (S.mode === 'run' && camera.position.y < 0.6) camera.position.y = 0.6;
  const near = S.mode === 'rec' ? 0.1 : S.mode === 'map' ? 0.1 : S.mode === 'sea' ? 1 : S.mode === 'ac' ? 0.15 : clamp(camera.position.distanceTo(ACF.position) * 0.012, 0.2, 3); if (Math.abs(near - camera.near) > camera.near * 0.15) { camera.near = near; camera.updateProjectionMatrix(); }
}
function draw(now) { if (now > shadowT) { shadowT = now + (S.play ? 90 : 500); renderer.shadowMap.needsUpdate = true; } drawScene(); }
function ui(now) {
  if (now - lastUi > 180 || uiDirty) { lastUi = now; uiDirty = false; dynLabels(); const h = hudHtml(); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; $('#hud').classList.toggle('empty', !h); } setOut('#tOut', tTxt()); if (document.activeElement !== tSl || S.play) tSl.value = S.t; updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); }
  updLabels(); drawPanels(now);
}
let stopLoop = false;
function tick(now) { if (stopLoop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(dt, now); draw(now); ui(now); }

/* ---------- Start ---------- */
S.night = isDark(); buildLessons(); setMode('ac', 0, 'all', false);
const TABM = { rec: ['ac', 'rec'], search: ['sea'], replay: ['run'], annex: ['map'] };
Rahmen.init({ onTab: n => { S.tab = n; const L = TABM[n]; if (L && !L.includes(S.mode)) { const d = DEF(); d.fac = { ...UN.ACC }; Object.assign(S, d); setMode(L[0], n === 'replay' ? 60 : n === 'search' ? 4.4 : 0, null, n !== 'rec' && n !== 'annex'); } changed(); }, onLayout: resize });
resize(); go('all', true); syncUi(); fillQz(); $('#load').classList.add('done'); setTimeout(() => $('#hint').classList.add('gone'), 9000);
if (window.ACCI_STOP) stopLoop = true; else requestAnimationFrame(tick);
// Zugriff für Prüfungen: ACCI.frame(t) zeichnet genau ein Bild zur Zeit t und hält die Schleife an
window.ACCI = { S, UN, E, get R() { return R; }, go, act, openLesson, camera, controls, setMode, LESSONS, lessonItems, renderer, PIPE, LB, VU, scene, VIEWS, frame(t) { stopLoop = true; S.play = false; if (t !== undefined) S.t = t; if (exTo !== null) { S.ex = exTo; exTo = null; BOXR.explode(S.ex); } runAll(S.t, 0); go(S.view, true); step(0, performance.now()); shadowT = 0; draw(performance.now()); changed(); ui(performance.now()); return renderer.info.render.triangles; }, step(dt, n) { stopLoop = true; S.play = true; for (let i = 0; i < n; i++) step(dt, performance.now()); shadowT = 0; draw(performance.now()); changed(); ui(performance.now()); }, run() { stopLoop = false; last = performance.now(); requestAnimationFrame(tick); } };
