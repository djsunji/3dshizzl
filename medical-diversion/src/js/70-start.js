// Start: Szene wählen, Zeit, Kameras, Beschriftungen, Anzeigen mit EKG, Reiter, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0, shadowT = 0;
function changed() { uiDirty = true; lastPanel = 0; }
function setMode(m, t, view, play) {
  S.mode = m; S.t = t || 0; recompute(); applyWorld(); buildViews(); S.t = clamp(S.t, 0, tEnd()); S.play = !!play; const L = VIEWS[m].map(v => v[0]); go(L.includes(view) || EXTRA[view] ? view : L[0]); runAll(); lightMode(); shadowT = 0; changed(); syncUi();
}
// neu rechnen nach einer Änderung; t null: Zeit behalten
function restart(t) { recompute(); if (t !== null) { S.t = clamp(t, 0, tEnd()); S.play = true; } runAll(); shadowT = 0; changed(); syncUi(); if (LES) LES.refresh(); }
function seek(t, play) { S.t = clamp(t, 0, tEnd()); S.play = play && S.t < tEnd() - 0.5; shadowT = 0; changed(); syncUi(); }

/* ---------- Kameras ---------- */
const VIEWS = {
  pat: [['body', 'Whole body', 'Body'], ['head', 'Brain', 'Brain'], ['heart', 'Heart and lungs', 'Heart']],
  cab: [['help', 'At the passenger', 'Passenger'], ['all', 'Cabin', 'Cabin'], ['cpr', 'At the chest', 'Chest'], ['stand', 'From outside', 'Outside']],
  deck: [['crew', 'Both pilots', 'Pilots'], ['capt', 'Captain', 'Captain'], ['view', 'Between the pilots', 'View']],
  map: [['near', 'Around the aircraft', 'Aircraft'], ['all', 'Whole route', 'Route'], ['side', 'Compare columns', 'Columns']],
};
const EXTRA = { top: 1 };
function buildViews() { const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode; seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); if (LES) LES.refresh(); })); }
const phone = () => matchMedia('(max-width:820px)').matches;
function camPose(id) {
  const asp = Math.max(0.5, stage.clientWidth / Math.max(1, stage.clientHeight)), f = Math.max(phone() ? 1.1 : 1, 1.3 / asp), far = (t, p, k) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(f * (k || 1))) }), W = P;
  if (S.mode === 'pat') { PT.updateMatrixWorld(true); if (id === 'head') { const c = onUp(0.07, 0.86, 0); return far(c, c.clone().add(V(0.35, 0.75, -0.95))); } if (id === 'heart') { const c = onUp(0.03, 0.44, 0); return far(c, c.clone().add(V(0.35, 1.0, -0.95))); } return far(V(-0.2, 0.98, 0), V(0.5, 2.45, -3.5)); }
  if (S.mode === 'map') { const q = MD.at(S.m), c = V(mx(q.p[1]), 0.1, mz(q.p[0])); if (S.sel) { const a = MD.AD[S.sel], d = V(mx(a[1]), 0, mz(a[0])).sub(c).setY(0); c.addScaledVector(d, Math.min(0.5, 1.6 / Math.max(d.length(), 0.01))); } if (!phone()) c.x += 0.5; const e = Math.max(1, 1.25 / asp); if (id === 'near') return { t: c, p: c.clone().add(V(0.3, 4.6, 5.4).multiplyScalar(e)) }; if (id === 'side') return { t: c.clone().add(V(0, 0.4, 0)), p: c.clone().add(V(0.4, 1.7, 5.4).multiplyScalar(e)) }; const w = V(mx(-0.4), 0, mz(42.7)), D_ = Math.max(15, 7.9 / (0.325 * asp)); return { t: w, p: w.clone().add(V(0, 0.76, 0.65).multiplyScalar(D_)) }; }
  if (S.mode === 'cab') {
    if (id === 'cpr') return far(W(5.9, 3.72, 0.0), W(6.25, 4.75, -1.75)); if (id === 'top') return far(W(5.85, 3.7, 0), W(5.9, 5.75, -0.75)); if (id === 'stand') return far(W(7.4, 2.6, -4.2), W(-1.2, 7.4, -18)); if (id === 'all') return far(W(7.7, 4.1, 0.1), W(6.6, 6.1, -6.6)); return far(W(6.0, 4.05, 0.15), W(5.3, 5.4, -3.7)); }
  if (id === 'capt') return far(W(2.72, 4.45, -0.5), W(1.75, 4.75, -2.2)); if (id === 'view') return { t: W(1.6, 4.35, -0.1), p: W(3.95, 4.95, 0.02), fov: 62 }; return far(W(2.62, 4.38, -0.35), W(2.0, 4.9, -2.95));
}
let tw = null, lastMode = '';
function go(id, instant) {
  S.view = id; if (S.mode === 'cab') setCut(id === 'stand' ? '' : 'cab'); else if (S.mode === 'deck') setCut(id === 'view' ? '' : 'deck');
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', String(on)); if (on) { const s = b.closest('#camSeg'); if (s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; } });
  const c = camPose(id); camera.fov = c.fov || 36; camera.updateProjectionMatrix(); const tb = S.mode === 'pat' || S.mode === 'map'; controls.maxDistance = S.mode === 'map' ? 36 : tb ? 9 : 46; controls.maxPolarAngle = tb ? Math.PI * 0.485 : Math.PI * 0.85;
  if (instant || c.fov || lastMode !== S.mode || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; }
  else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 };
  lastMode = S.mode; shadowT = 0; changed();
}

/* ---------- Beschriftungen ---------- */
const inP = () => S.mode === 'pat', inC = () => S.mode === 'cab', inD = () => S.mode === 'deck', inM = () => S.mode === 'map', inQ = () => !!S.quiz;
const isC = c => inP() && S.cs === c && !inQ();
label('Brain', '', C.mag, () => onUp(0.07, 1.0, 0), () => isC('faint'), 2); label('Heart', '', C.red, () => onUp(0.16, 0.5, 0), () => isC('faint'), 3);
label('Legs up', 'the blood flows back', C.blue, () => { const v = V(0.05, -0.2, 0); PT.userData.legs[0].kn.localToWorld(v); return v; }, () => isC('faint') && S.fix && S.t > 9.5, 1);
label('Clot', 'blocks the artery', C.red, () => onUp(0.09, 0.47, -0.05), () => isC('heart') && S.t < 14 && S.view !== 'head', 1); label('Muscle without blood', '', C.red, () => onUp(0.09, 0.47, -0.05), () => isC('heart') && S.t >= 14 && S.view !== 'head', 1); label('Oxygen', '', C.green, () => onHd(0.18, 0.02, 0), () => isC('heart') && S.fix, 2);
label('Dying area', 'grows with every minute', C.red, () => onUp(0.08, 0.99, -0.05), () => isC('stroke') && S.t > 5, 1); label('Sinking arm', '', C.amber, () => handOf(PT, 1).add(V(0, 0.06, 0)), () => isC('stroke') && !S.fix && S.t > 6, 2);
label('Quivering heart', 'pumps nothing', C.red, () => onUp(0.13, 0.47, 0), () => isC('arrest') && !S.fix && S.t > 4, 1); label('Compressions', 'move the blood', C.green, () => onUp(0.2, 0.5, -0.2), () => isC('arrest') && S.fix && S.t > 7, 1); const BRL = label('Brain without oxygen', '', '#5b5570', () => onUp(0.07, 1.0, 0), () => isC('arrest') && S.t > 5, 2);
label('Inflamed lungs', '', C.amber, () => onUp(0.12, 0.5, 0.1), () => isC('infect'), 1); label('Mask', 'holds back droplets', C.blue, () => onHd(0.13, 0.05, 0), () => isC('infect') && S.fix, 2);
const atH = p => () => { const v = V(0, 0.25, 0); p.userData.hd.localToWorld(v); return v; }, cabA = () => inC() && !inQ() && S.cs === 'arrest', cabS = () => inC() && !inQ() && S.cs !== 'arrest', wide = () => S.view === 'all' || S.view === 'help', aft = k => S.t >= st0(k);
label('Passenger 1C', '', C.amber, () => onHd(0.02, 0.2, 0), () => inC() && !inQ() && S.view !== 'stand' && S.view !== 'cpr' && S.view !== 'top', 4);
label('First rescuer', '', C.mag, atH(FF), () => inC() && !inQ() && FF.visible && wide() && S.t > 7, 2); label('Second crew member', 'AED, kit and oxygen', C.blue, atH(AS), () => cabA() && wide() && S.t < R.land || cabS() && S.cs !== 'infect' && S.cs !== 'faint' && wide() && S.t > 14, 3); const COL = label('Third crew member', '', C.cyan, atH(CO), () => inC() && !inQ() && wide() && CO.visible, 3);
label('Doctor', 'from row 7', C.green, atH(DOC), () => inC() && !inQ() && DOC.visible && wide() && DOC.position.y > FLY + 0.6 || cabA() && BAG.visible && S.view !== 'stand', 2);
const CHL = label('Chance of survival', '', C.red, () => onHd(0.02, 0.2, 0).add(V(0.75, 0.12, 0)), () => cabA() && (S.late > 0 || S.skip || curLes === 10 && S.tab !== 'cab') && S.t > MD.T0 && S.t < R.land && S.view === 'help', 0.5);
label('Middle of the chest', '5 to 6 cm deep', C.mag, () => onUp(0.24, 0.46, 0.12), () => cabA() && (S.view === 'cpr' || S.view === 'top') && R.press(S.t), 2); label('AED', '', C.green, () => AED.g.position.clone().add(V(-0.05, 0.16, 0)), () => cabA() && AED.g.visible && aft('aed') && S.t < R.land && S.view !== 'all', 1);
label('Pad', '', '#8fa0b4', () => AED.pads[0].position.clone().add(V(0, 0.04, 0)), () => cabA() && S.view === 'cpr' && S.t > st0('aed') + 4.5 && !R.press(S.t), 3); label('Hands off', '', C.red, () => onUp(0.35, 0.3, 0), () => cabA() && S.t > R.shock - 3.5 && S.t < R.shock + 0.6 && S.view !== 'stand', 1);
label('Pulse is back', 'oxygen, watch the breathing', C.green, () => onUp(0.25, 0.4, 0), () => cabA() && S.t > R.rosc && S.t < R.land && S.view !== 'stand', 1);
label('Emergency medical kit', '', C.orange, () => KIT.g.position.clone().add(V(0, 0.25, 0)), () => cabS() && KIT.g.visible && S.view === 'help', 2); label('Oxygen', '', C.green, () => OXY.position.clone().add(V(0, 0.5, 0)), () => cabS() && OXH.visible && S.view === 'help', 2);
label('Mask', '', C.blue, () => onHd(0.14, 0.03, 0), () => cabS() && S.cs === 'infect' && S.t > MD.SOFT.infect.mask && S.view === 'help', 1); label('2 m', 'distance', C.amber, () => P(PSX_ + 1.98, FLY + 0.05, 0.0), () => cabS() && RING.visible, 1);
label('Paramedics', '', C.orange, atH(RT[0]), () => cabA() && RT[0].visible, 1); label('Ambulance', 'ordered before landing', C.red, () => { const v = V(0, 3.0, 0); AMB.localToWorld(v); return v; }, () => cabA() && GND.visible && S.view === 'stand', 1);
label('Hard floor', '', '#8fa0b4', () => P(4.75, FLY + 0.02, -0.5), () => inC() && S.t > 22 && S.t < 30 && cabA() && S.view === 'help', 5);
const who = p => () => { const v = V(0, 0.27, 0); p.userData.hd.localToWorld(v); return v; }; const CPL = label('Captain', '', C.mag, who(CAP, -0.1), () => inD() && !inQ() && S.view !== 'view', 2); label('Flies', 'and talks to ATC', C.blue, who(FO, 0.1), () => inD() && !inQ() && S.view !== 'view' && S.t > 20, 2);
const MLB = {}; for (const k of MD.ALT) MLB[k] = label(MD.AD[k][2], '', C.grey, () => PL[k].g.position.clone().add(V(0, PL[k].h + 0.05, 0)), () => inM() && (k !== 'LESO' || S.view !== 'all'), k === S.sel ? 1 : 4);
label('Reach of the descent', '120 NM from FL 360', '#5a8fd0', () => { const s = REACH.scale.x; return REACH.position.clone().add(V(s * 0.72, 0, s * 0.69)); }, () => inM() && REACH.visible && S.view === 'near', 3);
label('Ready 321', '', C.blue, () => JET.position.clone().add(V(0, 0.22, 0)), () => inM(), 2);
function dynLabels() {
  if (inP()) setLabel(BRL, S.fix ? 'Brain with some blood' : 'Brain without oxygen', S.fix ? 'enough to buy time' : 'damage after 3 to 5 minutes');
  if (inC()) { const ph = PHN.visible && PHN.position.y > FLY + 0.9, a = S.cs === 'arrest'; setLabel(COL, 'Third crew member', a ? (S.t >= st0('prep') ? 'keeps the aisle free' : S.t >= st0('page') && S.t < en0('page') ? 'asks for a doctor' : S.t >= st0('tell') && S.t < en0('tell') ? 'calls the pilots' : '') : S.t > MD.SOFT[S.cs].tell && S.t < MD.SOFT[S.cs].tell + 9 ? 'calls the pilots' : ''); }
  if (cabA() && S.t > MD.T0) setLabel(CHL, 'Chance of survival', `≈ ${Math.round(chNow())} % after ${mmss(R.clk(S.t))} min`);
  if (inD()) setLabel(CPL, S.t > 20 ? 'Talks' : 'Captain', S.t > 20 ? 'cabin, doctor, operator' : '');
  if (inM()) for (const k of MD.ALT) { const o = PL[k], r = o.r; if (!r) continue; const show = goMed() && S.bars && !inQ() && (k !== MD.A || S.m < 45); MLB[k].pr = S.sel === k ? 0 : o.g.position.distanceTo(JET.position) < 3 ? 2 : 5; setLabel(MLB[k], MD.AD[k][2], show ? (r.bad ? MD.XT[r.bad] : Math.round(r.total) + ' min to the hospital') : '', show && r.bad ? C.red : S.sel === k ? C.mag : C.grey); }
}

/* ---------- Ereignisse, Anzeige oben rechts mit EKG, Ansage ---------- */
const EVP = { faint: [[3, 'Blood stays in the legs', 'The brain runs short', 'amber'], [9, 'Legs raised', 'The blood flows back', 'green']], heart: [[3, 'A clot blocks an artery', 'The muscle behind it gets no blood', 'red'], [14, 'The area grows', 'Every minute costs muscle', 'red']], stroke: [[3, 'A clot blocks an artery', 'One side of the body fails', 'red'], [14, 'The area grows', 'Every minute costs brain', 'red']], arrest: [[3, 'The heart quivers', 'No blood moves', 'red'], [7, 'Compressions', 'Blood reaches the brain again', 'green']], infect: [[3, 'Fever and cough', 'Droplets spread', 'amber']] };
const EVS = {
  faint: Z => [[5, 'Passenger slumps', 'Pale, does not answer', 'red'], [Z.see, 'Check', 'Breathing normally', 'blue'], [Z.floor, 'Flat on the floor', '', 'blue'], [Z.legs, 'Legs raised', 'The brain gets blood again', 'green'], [Z.tell, 'Pilots informed', 'No diversion needed', 'blue'], [Z.up, 'Recovered', 'Sits up slowly, drinks water', 'green']],
  heart: Z => [[5, 'Chest pain', 'Cold sweat, short of breath', 'red'], [Z.see, 'Check and calm', 'Since when? Where is the pain?', 'blue'], [Z.tell, 'Pilots informed', '', 'blue'], [Z.kit, 'Oxygen, kit and AED', 'Within reach', 'blue'], [Z.page, 'Call for a doctor', 'Announcement', 'blue'], [Z.doc, 'Doctor examines', '', 'green'], [Z.call, 'Ground doctor', 'Recommends a diversion', 'amber'], [Z.pan, 'PAN PAN', 'The flight diverts', 'amber']],
  stroke: Z => [[5, 'One side fails', 'Mouth, arm and speech', 'red'], [Z.see, 'FAST test', 'Time of onset noted', 'blue'], [Z.tell, 'Pilots informed', '', 'blue'], [Z.kit, 'Oxygen and kit', 'Within reach', 'blue'], [Z.page, 'Call for a doctor', 'Announcement', 'blue'], [Z.doc, 'Doctor examines', '', 'green'], [Z.call, 'Ground doctor', 'Hospital with a stroke unit', 'amber'], [Z.pan, 'PAN PAN', 'The flight diverts', 'amber']],
  infect: Z => [[5, 'Cough, fever, rash', '', 'amber'], [Z.see, 'One helper only', 'With a mask', 'blue'], [Z.mask, 'Mask for the passenger', 'Holds back droplets', 'green'], [Z.tell, 'Pilots informed', '', 'blue'], [Z.zone, 'Two metres distance', 'If seats are free', 'blue'], [Z.call, 'Pilots report to ATC', 'The message goes to the destination', 'green']],
};
let evK = '', evL = [];
function events() {
  const k = [S.mode, S.cs, S.fix, JSON.stringify(S.st), S.m, S.day, S.sel].join('|'); if (k === evK) return evL; evK = k; let L;
  if (inP()) L = [[0, 'Healthy', 'Heart and brain work', 'blue'], ...EVP[S.cs].filter(e => S.fix || !(S.cs === 'faint' && e[0] === 9 || S.cs === 'arrest' && e[0] === 7))]; else if (inD()) L = [[0, 'Cruise, FL 360', 'All quiet', 'blue'], ...MD.DECK.map(q => [q.t, q.n, q.x, q.a === 'pan' ? 'amber' : 'blue'])];
  else if (inM()) { const r = selR(), g = goMed(); L = [[0, r ? (r.bad && g ? 'Not suitable' : g ? 'Diverting to ' + MD.AD[S.sel][2] : S.sel === MD.B ? 'On to Lisbon' : 'Diverting to ' + MD.AD[S.sel][2]) : { arrest: 'Pulse is back', dead: 'Resuscitation ended', faint: 'Recovered' }[S.cs] || MD.CASE[S.cs].n, '', r && r.bad && g ? 'red' : 'blue']]; if (r && g && !r.bad) L.push([r.fly / RATE, 'Landed', '', 'blue'], [(r.fly + r.hand) / RATE, 'On the road', '', 'amber'], [r.total / RATE, 'In the right hospital', '', 'green']); else if (r && !g && S.sel === MD.B) L.push([r.fly / RATE, 'Landed', '', 'green']); }
  else if (S.cs !== 'arrest') L = [[0, 'Normal flight', '', 'blue'], ...EVS[S.cs](MD.SOFT[S.cs])];
  else { L = [[0, 'Normal flight', '', 'blue'], [MD.T0, 'Passenger collapses', 'The heart quivers', 'red']]; for (const q of MD.STEPS) if (S.st[q.k] !== undefined) L.push([S.st[q.k], q.n, q.s, q.k === 'land' ? 'green' : q.k === 'pan' ? 'amber' : 'blue']); if (R.shock < 1e8) L.push([R.shock, 'Shock', 'Then compressions at once', 'amber'], [R.rosc, 'Pulse is back', 'The heart beats on its own', 'green']); }
  return evL = L.sort((a, b) => a[0] - b[0]);
}
const evAt = t => { let r = null; for (const e of events()) if (t >= e[0] - 0.01) r = e; return r || events()[0]; }, clkOf = t => (inC() ? (S.cs === 'arrest' ? (t < MD.T0 ? '' : '+' + mmss(R.clk(t))) : t < 5 ? '' : '+' + mmss((t - 5) * MD.FAST)) : inM() ? Math.round(t * RATE) + ' min' : inD() ? '' : '');
const row = (a, b, c, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${a}</td><td class="${c || ''}">${b}</td></tr>`, hudTab = $('#hudTab'), callEl = $('#call');
const RHY = { sinus: 'regular', slow: 'slow', fast: 'fast', st: 'ST raised', vf: 'fibrillation' };
// Überleben, wenn der Schock jetzt käme; nach dem Schock fest
const chNow = () => { if (R.shock <= S.t) return chance(); const m = R.clk(S.t) / 60, c0 = R.cpr < S.t ? R.clk(R.cpr) / 60 : m; return MD.curve(m, c0 < m ? c0 : null); };
function hudHtml() {
  if (inM()) { const q = MD.at(S.m), w = MD.mass(S.m), r = selR(), g = goMed(); let h = row('Minute', S.m) + row('Height', q.fl > 359 ? 'FL 360' : 'FL ' + Math.round(q.fl / 10) * 10, '', 1) + row('Weight', w.toFixed(1) + ' t', w > MD.MLW ? 'bad' : '', w <= MD.MLW); if (r && S.bars) { h += row('Distance', Math.round(r.d) + ' NM', '', 1) + row('Flight', Math.round(r.fly) + ' min'); if (g) h += r.bad ? row('Result', MD.XT[r.bad], 'bad') : row('Hand-over', r.hand + ' min', '', 1) + row('Road', r.road + r.more + ' min', '', 1) + row('Total', Math.round(r.total) + ' min', 'ok'); } return h; }
  const rh = rhythmNow(); let h = row('Heart', RHY[rh], rh === 'vf' || rh === 'st' ? 'bad' : ''); if (inP()) return h + row('Conscious', { faint: S.t > 5.5 && !(S.fix && S.t > 13) ? 'no' : 'yes', heart: 'yes', stroke: 'yes', arrest: S.t > 4 ? 'no' : 'yes', infect: 'yes' }[S.cs], '', 1) + row('Breathing', S.cs === 'arrest' && S.t > 4 ? 'none' : S.cs === 'infect' || S.cs === 'heart' ? 'fast' : 'normal', S.cs === 'arrest' && S.t > 4 ? 'bad' : '');
  if (S.cs !== 'arrest') return h + row('Since the start', S.t < 5 ? '–' : mmss((S.t - 5) * MD.FAST)); const t = S.t, a = t < MD.T0, sh = R.shock <= t, ch = chNow();
  return row('Heart', a ? 'regular' : sh && t > R.rosc ? 'regular' : R.press(t) ? 'CPR' : 'fibrillation', !a && t < R.rosc && !R.press(t) ? 'bad' : '') + row('Since collapse', a ? '–' : mmss(R.clk(t))) + row('First compression', R.cpr <= t ? mmss(R.clk(R.cpr)) : '–', '', 1) + row('Shock', sh ? mmss(R.clk(R.shock)) : '–', '', 1) + (a ? '' : row('Survival', '≈ ' + Math.round(ch) + ' %', ch < 40 ? 'bad' : 'ok'));
}
const ecgCv = $('#ecg'), eg = ecgCv.getContext('2d'); let ecgT = 0;
function drawEcg(now) {
  const on = (inP() || inC()) && !inQ(); if (ecgCv.hidden === on) ecgCv.hidden = !on; if (!on || now - ecgT < 40) return; ecgT = now; const w = 440, h = 120, r = rhythmNow(), t0 = S.play ? S.t : S.wall, pr = inC() && S.cs === 'arrest' && R.press(S.t) || inP() && S.cs === 'arrest' && S.fix && S.t > 7;
  eg.fillStyle = '#071019'; eg.fillRect(0, 0, w, h); eg.strokeStyle = 'rgba(90,140,170,.22)'; eg.lineWidth = 1; eg.beginPath(); for (let x = 0; x <= w; x += 22) { eg.moveTo(x, 0); eg.lineTo(x, h); } for (let y = 10; y < h; y += 22) { eg.moveTo(0, y); eg.lineTo(w, y); } eg.stroke();
  eg.strokeStyle = r === 'vf' ? '#ff6b6b' : r === 'st' ? '#ffb74a' : '#4dff9a'; eg.lineWidth = 3.4; eg.lineJoin = 'round'; eg.beginPath(); const sh = inC() && S.cs === 'arrest' ? R.shock : 1e9; for (let x = 0; x <= w; x += 2) { const t = t0 - (w - x) / 150, rr = inC() && S.cs === 'arrest' ? (S.play ? R.rhythm(t) : r) : r, y = h * 0.62 - h * 0.42 * (Math.abs(t - sh) < 0.04 ? 1.3 : MD.ecg(rr, t) * (pr && rr === 'vf' ? 0.6 : 1) + (pr ? 0.35 * Math.sin(t * TAU * 110 / 60) : 0)); x ? eg.lineTo(x, y) : eg.moveTo(x, y); } eg.stroke();
}
function updCall() { const e = inQ() ? null : evAt(S.t), h = e ? `<small>${clkOf(e[0]) || (inP() ? MD.CASE[S.cs].n : inM() ? 'Minute ' + S.m : inD() ? 'Cockpit' : 'Before')}</small><b>${e[1]}</b>` : ''; if (callEl._h !== h) { callEl._h = h; callEl.innerHTML = h; callEl.className = h ? 'on ' + e[3] : ''; } }

/* ---------- Reiter ---------- */
const evl = id => setHtml(id, events().map(e => `<button type="button" class="ev${evAt(S.t) === e ? ' now' : ''}" data-go="${e[0]}"><span>${inD() ? '' : clkOf(e[0])}</span><b>${e[1]}</b><small>${e[2]}</small></button>`).join(''));
function setOut(id, v) { const e = $(id); if (e && e.textContent !== v) e.textContent = v; }
function setHtml(el, h) { el = $(el); if (el && el._h !== h) { el._h = h; el.innerHTML = h; } }
const cssv = n => getComputedStyle(document.body).getPropertyValue(n).trim() || '#888', FIXN = { faint: ['Raise the legs', 'Leave them sitting up'], heart: ['Half upright, oxygen', 'No help'], stroke: ['Head raised, note the time', 'Arm test'], arrest: ['Compressions', 'Nobody helps'], infect: ['Mask', 'No mask'] };
function chart() {
  const g = $('#survCv').getContext('2d'), w = 640, h = 320, x0 = 58, x1 = 624, y0 = 276, y1 = 18, X = t => x0 + t / 15 * (x1 - x0), Y = v => y0 - v / 70 * (y0 - y1); g.clearRect(0, 0, w, h); g.font = '600 18px ' + FONT; g.lineWidth = 1.5; g.fillStyle = cssv('--ar-muted'); g.strokeStyle = cssv('--ar-border');
  for (let v = 0; v <= 60; v += 20) { g.beginPath(); g.moveTo(x0, Y(v)); g.lineTo(x1, Y(v)); g.stroke(); g.textAlign = 'right'; g.fillText(v, x0 - 8, Y(v) + 6); } g.textAlign = 'center'; for (let t = 0; t <= 15; t += 5) g.fillText(t ? t + ' min' : '0', X(t) - (t === 15 ? 14 : 0), 304);
  for (const [c, col] of [[null, '#e0364b'], [1, '#16a34a']]) { g.strokeStyle = col; g.lineWidth = 4; g.beginPath(); for (let t = 0; t <= 15; t += 0.25) g[t ? 'lineTo' : 'moveTo'](X(t), Y(MD.curve(t, c))); g.stroke(); }
  if (inC() && S.cs === 'arrest' && S.t > MD.T0) { const m = Math.min(R.shock <= S.t ? R.clk(R.shock) / 60 : R.clk(S.t) / 60, 15); g.strokeStyle = cssv('--ar-text'); g.lineWidth = 2; g.beginPath(); g.moveTo(X(m), y0); g.lineTo(X(m), y1); g.stroke(); }
}
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 250 : 500)) return; lastPanel = now; const vis = n => !$('[data-panel=' + n + ']').hidden;
  if (vis('pat') && inP()) { const c = MD.CASE[S.cs]; setHtml('#patNote', `<div class="stg" style="--c:${c.go ? C.red : C.green}"><b>${c.what}</b><span>${c.do}. ${c.rush}.</span></div>`); setHtml('#fixSeg', FIXN[S.cs].map((t, i) => `<button type="button" data-v="${1 - i}" aria-pressed="${S.fix === (i === 0)}">${t}</button>`).join('')); }
  if (vis('cab')) { trainUi(); if (inC()) { evl('#cabEv'); chart(); } } if (vis('deck') && inD()) { evl('#deckEv'); }
  if (vis('map') && inM()) { const g = goMed(); setHtml('#mapTab', !S.bars || !g ? '' : `<table class="tbl rk"><tr><th>Aerodrome</th><th>Flight</th><th>Road</th><th>Total</th></tr>${MD.rank(S.m, S.cs, S.day).slice(0, 7).map(r => `<tr class="${r.k === S.sel ? 'now' : ''}" data-ad="${r.k}"><td>${MD.AD[r.k][2]}</td>${r.bad ? `<td colspan="3" class="bd">${MD.XT[r.bad]}</td>` : `<td>${Math.round(r.fly)}</td><td>${r.hand + r.road + r.more}</td><td>${Math.round(r.total)} min</td>`}</tr>`).join('')}</table>`); $('#mapSort').hidden = !S.bars || !g; setOut('#mapScore', MT.n ? `${MT.ok} of ${MT.n} right` : ''); }
}

/* ---------- Bedienung ---------- */
const segs = (sel, f) => $(sel).addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) { f(b.dataset.v); syncUi(); } });
segs('#csSeg', v => { act('cs:' + v); }); segs('#fixSeg', v => act('fix:' + v)); segs('#cabSeg', v => { trainOff(); S.skip = ''; S.late = 0; S.auto = true; S.cs = v; S.st = {}; if (S.view === 'stand' || S.view === 'cpr' || S.view === 'top') go('help'); restart(4); });
const free = () => { trainOff(); S.bars = true; }; segs('#mapCs', v => { free(); S.cs = v; S.sel = ''; restart(0); }); segs('#daySeg', v => { free(); S.day = v; S.sel = ''; restart(0); lightMode(); }); $('#minSl').addEventListener('input', e => { free(); S.m = +e.target.value; S.sel = ''; restart(0); if (S.view !== 'all') go('near', true); });
$('#mapTab').addEventListener('click', e => { const r = e.target.closest('[data-ad]'); if (r) act('sel:' + r.dataset.ad); });
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); }); $('#nightBtn').addEventListener('change', e => { S.night = e.target.checked; lightMode(); shadowT = 0; changed(); });
for (const id of ['#cabEv', '#deckEv']) $(id).addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) seek(+b.dataset.go, true); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.t >= tEnd() - 0.05) S.t = 0; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => seek(0, true)); $('#rateBtn').addEventListener('click', () => { const L = [1, 2, 4]; S.rate = L[(L.indexOf(S.rate) + 1) % 3]; syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; S.t = +tSl.value; shadowT = 0; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  const pr = (sel, v) => $$(sel + ' [data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === String(v)))); pr('#csSeg', S.cs); pr('#cabSeg', S.cs); pr('#mapCs', S.cs); pr('#daySeg', S.day);
  const m = $('#minSl'); if (document.activeElement !== m) m.value = S.m; setOut('#minSlOut', S.m + ' min, ' + (MD.at(S.m).fl > 359 ? 'FL 360' : 'FL ' + Math.round(MD.at(S.m).fl / 10) * 10));
  $('#lblBtn').checked = S.labels; $('#nightBtn').checked = S.night; tSl.max = tEnd(); tSl.value = S.t; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate);
  $('#timebar').style.visibility = inQ() || inM() && !S.sel ? 'hidden' : ''; setOut('#hudT', inM() ? 'Zurich to Lisbon' : inP() ? MD.CASE[S.cs].n : inD() ? 'Cockpit' : 'Passenger 1C'); $('#hud').classList.toggle('empty', inD()); trainUi(); changed();
}
$('#specs').innerHTML = [['1 in 212', 'flights has a medical event'], ['1.7 %', 'of them end in a diversion'], ['100–120', 'compressions a minute, 5 to 6 cm deep'], ['30 : 2', 'compressions to breaths'], ['PAN PAN × 3', 'urgency signal'], ['≈ 120 NM', 'descent from FL 360'], ['> 30 seats', 'and 60 min from help: medical kit']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Grösse, hell und dunkel ---------- */
let szK = '';
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const k = w + 'x' + h; if (k === szK) return; const first = !szK; szK = k; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (PIPE) PIPE.size(w, h); if (!first) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
const theme = () => { S.night = isDark(); lightMode(); shadowT = 0; syncUi(); };
new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0; S.wall = 0;
function step(dt, now) {
  S.wall += dt; if (S.play) { S.t = Math.min(tEnd(), S.t + dt * S.rate); if (S.t >= tEnd()) { S.play = false; syncUi(); } uiDirty = true; } runAll();
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
}
function draw(now) { if (now > shadowT) { shadowT = now + (S.play ? 90 : 400); renderer.shadowMap.needsUpdate = true; } drawScene(); }
function ui(now) {
  if (now - lastUi > 180 || uiDirty) { lastUi = now; uiDirty = false; dynLabels(); const h = hudHtml(); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; } setOut('#hudCap', inC() || inP() ? evAt(S.t)[2] : ''); const q = inD() ? evAt(S.t)[2] : ''; if ($('#say').textContent !== q) { $('#say').textContent = q; $('#say').hidden = !q || inQ(); } setOut('#tOut', inC() ? clkOf(S.t).replace('+', '') || '0:00' : inM() ? Math.round(S.t * RATE) + ' min' : mmss(S.t)); if (document.activeElement !== tSl || S.play) tSl.value = S.t; updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); }
  drawEcg(now); updLabels(); drawPanels(now);
}
let stopLoop = false;
function tick(now) { if (stopLoop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(dt, now); draw(now); ui(now); }

/* ---------- Start ---------- */
S.night = isDark(); buildLessons(); setMode('cab', 0, 'help', false);
const TABM = { pat: 1, cab: 1, deck: 1, map: 1 }; let tabWas = 'lessons';
Rahmen.init({ onTab: n => { const from = tabWas; S.tab = tabWas = n; if (n === 'lessons' && from !== n && curLes >= 0) setupLesson(curLes); if (n === 'practice') { if (!QZ.on) newQuestion(); } else { const q = QZ.on; quizOff(); if (TABM[n] && (from !== n || q)) { Object.assign(S, DEF, { st: {}, cs: { pat: 'heart', cab: 'arrest', deck: 'arrest', map: 'arrest' }[n] }); trainOff(); if (n === 'deck') newPan(); setMode(n, n === 'cab' ? 3 : 0, n === 'pat' ? PATV[S.cs] : null, true); } } changed(); }, onLayout: resize });
resize(); if (curLes >= 0) setupLesson(curLes); go(S.view, true); syncUi(); $('#load').classList.add('done'); setTimeout(() => $('#hint').classList.add('gone'), 9000);
requestAnimationFrame(tick);
window.MEDIV = { S, MD, E, get R() { return R; }, get PT() { return PT; }, go, act, LES, camera, controls, setMode, restart, seek, doTask, newTrain, doPan, PANL, newCase, mapVerdict, newQuestion, answer, LESSONS, renderer, PIPE, scene, PL, events, frame(t) { stopLoop = true; if (t !== undefined) S.t = t; if (tw) { camera.position.copy(tw.p1); controls.target.copy(tw.t1); tw = null; } S.play = false; S.wall += 3.3; step(0, performance.now()); shadowT = 0; draw(performance.now()); uiDirty = true; lastPanel = 0; ecgT = 0; ui(performance.now()); return renderer.info.render.triangles; }, loop(on) { stopLoop = !on; if (on) { last = performance.now(); requestAnimationFrame(tick); } } };
