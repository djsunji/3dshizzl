// Start: Ablauf (Sekunde, Steigflug), Beschriftungen, Kameras, Werte, Menüs, Grösse, Bildschleife.
const SLOW = 5;                                   // eine Sekunde Flug dauert im Bild 5 s
let raceKey = '', waitT = 0;
function setOut(id, v) { const e = $(id); if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }
function recalc() { S.now = calcAt(S.ft); const k = [S.r1, S.r2, S.r3, S.hold, S.v, S.dT, S.prof].join(); if (LANES.length && k !== raceKey) { raceKey = k; LANES.forEach((l, i) => { l.s = calcAt([S.r1, S.r2, S.r3][i]); }); } dirty = true; }
function advance(dt) {
  if (S.dir && S.mode === 'sec') { const end = S.dir > 0 ? S.to : 0, rate = S.ac === 'c172' ? 450 : 1400; if ((end - S.ft) * S.dir > 1) { S.ft = S.dir > 0 ? Math.min(end, S.ft + rate * dt) : Math.max(end, S.ft - rate * dt); waitT = 0; } else { waitT += dt; if (waitT > 5) { waitT = 0; S.ft = S.from; } } recalc(); }
  S.u += dt / SLOW; if (S.u > (S.mode === 'race' ? 1.5 : 1.12)) S.u = 0;
}

/* ---------- Bild aus dem Zustand ---------- */
const c172Max = () => S.now.tas < 88 ? 100 : S.now.tas < 135 ? 150 : 200;
let airT = 0, propA = 0;
function draw3d(dt, now) {
  const s = S.now, sec = S.mode === 'sec', air0 = S.mode === 'probe', port = S.mode === 'port', c1 = S.ac === 'c172', small = c1 && sec; PLANE.visible = sec || port; HA.visible = !small; HC.visible = small; RACE.visible = S.mode === 'race'; PROBE.visible = air0; PORTG.visible = port;
  const k = small ? 0.27 : 1, u = clamp(S.u, 0, 1);
  for (const n of KEYS) { const on = sec && has(n) && !(n === 'gs' && !S.wind && S.show.length > 3) , b = BAR[n], y = LANE[n] * k; b.position.y = y; b.set(m1(s[n]), k * 1.0); b.visible = b.visible && on; RUN[n].visible = on; RUN[n].scale.setScalar(k); RUN[n].position.set(m1(s[n]) * u, y, 0); }
  if (S.tube && sec) BAR.tas.visible = false; const rk = k * (phone() ? 1.35 : 1.12); for (const n of KEYS) if (BAR[n].visible) BAR[n].set(m1(s[n]), rk);
  GATE.visible = SLINE.visible = sec && !!S.snd; WAVE.visible = sec && !!S.snd; if (S.snd) { GATE.position.x = m1(s.a); WAVE.position.x = m1(s.a) * u; const q = Math.round(s.a); if (SLINE.k !== q) { SLINE.k = q; tubeGeo([{ p: seg(V(0, 5.5, 0), V(m1(s.a), 5.5, 0), 30), c: COL.snd, a: 0.95 }], SLINE.geometry); } }
  const lim = sec && !!S.lim && !small; LIMV.visible = LIMS.visible = LIMR.visible = lim && has('cas'); LIMM.visible = lim && has('tas'); if (lim) { const a = m1(vsAt(S.mass, s.ft)), b = m1(vmoAt(s.ft)); LIMS.position.set(a, LANE.cas, 0); LIMV.position.set(b, LANE.cas, 0); LIMR.position.set(a, LANE.cas, 0); LIMR.scale.set(Math.max(0.1, b - a), 3.4, 3.4); LIMM.position.set(m1(LIM.MMO * s.a), 0, 0); }
  TICK.visible = sec; for (const v in numS) numS[v].visible = sec && numS[v].userData.on; if (sec) { const used = KEYS.filter(n => has(n) && !(n === 'gs' && !S.wind)), lo = Math.min(...used.map(n => LANE[n])); drawTicks(small ? c172Max() : S.snd ? 600 : 500, (lo - (S.lim ? 20 : 9)) * k, (S.wind && has('gs') ? 21 : 9) * k); }
  if (S.play && S.mode !== 'race') airT += dt * m1(s.tas) / SLOW; TUBE.visible = sec && !!S.tube; if (TUBE.visible) { TUBE.U.uRad.value = 4.6 * k; TUBE.U.uOff.value = airT; TUBE.set(0, m1(s.tas), s.sig); }
  if (port) drawPort(); if (air0) stepProbe(dt, now);
  if (S.mode === 'race') for (const l of LANES) { const q = l.s, x = m1(q.tas) * u; l.hull.position.x = x; l.tube.U.uOff.value = 0; l.tube.set(x, m1(q.tas), q.sig); l.bar.set(m1(q.cas)); l.wave.visible = !!S.rs; l.wave.position.x = m1(q.a) * u; }
  if (CPROP && small && S.play) { propA += dt * 17; CPROP.rotation.x = propA; }
}

/* ---------- Beschriftungen im Bild ---------- */
const NAME = { ias: 'IAS', cas: 'CAS', eas: 'EAS', tas: 'TAS', gs: 'GS' }, SUB = { ias: 'shown', cas: 'calibrated', eas: 'equivalent', tas: 'true', gs: 'groundspeed' }, LT = {}, k172 = () => S.ac === 'c172' && S.mode === 'sec' ? 0.27 : 1;
for (const n of KEYS) { const l = LT[n] = label(NAME[n], '', COL[n], () => V(m1(S.now[n]) + 2 * k172(), LANE[n] * k172(), 0), () => BAR[n].visible || n === 'tas' && TUBE.visible, n === 'tas' ? 1 : 2); l.d.classList.add('rt'); }
const lbSnd = label('Speed of sound', '', COL.snd, () => V(m1(S.now.a), 9, 0), () => GATE.visible, 1), lbPit = label('Pitot tube', '', '#0e1b2c', () => { const p = A321.probes.pitot; return V(p.x - A321.OX, p.y - A321.CY, 2.2); }, () => S.view === 'nose', 1);
const lbVs = label('Stall', '', COL.stall, () => V(m1(vsAt(S.mass, S.now.ft)), LANE.cas - 5.6, 0), () => LIMS.visible, 1), lbVm = label('VMO', '', COL.lim, () => V(m1(vmoAt(S.now.ft)), LANE.cas - 5.6, 0), () => LIMV.visible, 1), lbMm = label('MMO', '', COL.lim, () => V(m1(LIM.MMO * S.now.a), 6.6, 0), () => LIMM.visible, 2); lbVs.d.classList.add('dn'); lbVm.d.classList.add('dn');
const lbAir = label('Air of one second', '', COL.tas, () => V(m1(S.now.tas) * 0.42, 5, 0), () => TUBE.visible, 3);
const LR = [0, 1, 2].map(i => label('Lane ' + (i + 1), '', COL.tas, () => { const l = LANES[i]; return l ? V(m1(l.s.tas) + 4, 0, l.g.position.z) : V(0, 0, 0); }, () => S.mode === 'race' && !!LANES[i], 1)); LR.forEach(l => l.d.classList.add('rt'));
const lbFast = label('Suction', 'below outside pressure', '#5aa9ff', () => V(-19, PC_Y - 3.4, PC_Z), () => S.mode === 'port', 3), lbNose = label('High pressure', 'at the nose', '#ff5c33', () => V(-1.2, PC_Y + 6, PC_Z), () => S.mode === 'port', 3), lbPort = label('Static port', '', '#ffd34d', () => PMARK.position.clone().add(V(0, -0.9, 0.3)), () => S.mode === 'port', 1); lbFast.d.classList.add('dn'); lbPort.d.classList.add('dn');
label('Stagnation point', 'the air stops', '#ff6b2c', () => V(2, 2, 0), () => S.mode === 'probe', 1); label('Still air', 'total pressure', '#ff6b2c', () => V(-52, -9, 0), () => S.mode === 'probe', 3).d.classList.add('dn'); label('Static port', 'outside pressure', '#5aa9ff', () => V(38, -34, -42), () => S.mode === 'probe', 2);
const lbB0 = label('Air outside', '', '#7ec8ff', () => V(48, 51, 0), () => S.mode === 'probe', 2), lbB1 = label('Same air in the tube', '', '#ff8a3c', () => V(-34, 51, 0), () => S.mode === 'probe', 2);
function labelTexts() {
  const s = S.now, h = hideNums(), q = v => h ? '' : kts(v); const ph = phone(); for (const n of KEYS) { const v = kts(s[n]) + (n === 'tas' && s.M > 0.5 && !ph ? ', ' + mach(s.M) : ''); if (ph) setLabel(LT[n], h ? NAME[n] : NAME[n] + ' ' + Math.round(s[n])); else setLabel(LT[n], NAME[n], h ? SUB[n] : v); }
  if (ph) setLabel(lbSnd, 'Speed of sound' + (h ? '' : ' ' + Math.round(s.a))); else setLabel(lbSnd, 'Speed of sound', h ? '' : kts(s.a) + ', ' + tcS(s.tc)); setLabel(lbVs, 'Stall', q(vsAt(S.mass, s.ft))); setLabel(lbVm, S.now.ft > crossover(350, 0.82) ? 'MMO as CAS' : 'VMO', q(vmoAt(s.ft))); setLabel(lbMm, 'MMO', '.82'); setLabel(lbAir, 'Air of one second', Math.round(s.sig * 100) + ' % density');
  LANES.forEach((l, i) => { if (l.s) { if (phone()) setLabel(LR[i], altS(l.s.ft) + ': ' + Math.round(l.s.tas)); else setLabel(LR[i], altS(l.s.ft), kts(l.s.tas) + ' TAS' + (S.rs ? ', ' + mach(l.s.M) : '')); }; }); if (S.mode === 'port') { const e = Math.round(pErr()); setLabel(lbPort, 'Static port', e ? 'IAS ' + (e > 0 ? '+' : '−') + Math.abs(e) + ' kt' : 'no error'); }
  if (S.mode === 'probe') setLabel(lbB1, 'Same air in the tube', S.comp ? Math.round((stagRho(s.M) - 1) * 100) + ' % denser' : 'as if incompressible');
}

/* ---------- Kameras: Punkte je Ansicht, die Kamera passt sie zwischen die Anzeigen ein ---------- */
const VIEWS = { sec: [['side', 'Side'], ['quart', 'Angle'], ['behind', 'Behind'], ['nose', 'Nose']], race: [['side', 'Angle'], ['top', 'Above'], ['low', 'Side']], probe: [['side', 'Tube'], ['tip', 'Close-up']], port: [['side', 'Side'], ['front', 'Front part']] };
let segKey = '';
function segs() { if (segKey === S.mode) return; segKey = S.mode; $('#camSeg').innerHTML = VIEWS[S.mode].map(([v, w]) => `<button type="button" data-v="${v}">${w}</button>`).join(''); $$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); })); }
function box(x0, x1, y0, y1, z0, z1) { const P = []; for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) P.push(V(x, y, z)); return P; }
function pose(id) {
  const small = S.ac === 'c172', k = small ? 0.27 : 1;
  if (S.mode === 'race') { const P = box(-46, S.rs ? 330 : 285, -10, 10, -88, 100); return id === 'top' ? [P, V(-0.02, 1, 0.12)] : id === 'low' ? [P, V(0.12, 0.16, 1)] : [P, V(0.45, 0.42, 0.9)]; }
  if (S.mode === 'probe') return id === 'tip' ? [box(-24, 20, -15, 15, 0, 0), V(0.25, 0.12, 1)] : [box(-64, 64, -36, 54, 0, 0), V(0.32, 0.16, 1)];
  if (S.mode === 'port') return id === 'front' ? [box(-16, 1, -3, 16, 0, 0), V(0.3, 0.14, 1)] : [box(-45, 1, -6, 17, 0, 0), V(0.18, 0.12, 1)];
  const used = KEYS.filter(n => has(n) && !(n === 'gs' && !S.wind)), lo = Math.min(...used.map(n => LANE[n])), x1 = small ? m1(c172Max()) + 1 : S.snd ? 322 : 262; if (id === 'nose' && !small) return [box(-7, 3, -2.6, 2.4, 0, 2), V(0.75, 0.05, 1)]; if (id === 'nose') return [box(-3, 5, -2, 1.5, 0, 0), V(0.9, 0.12, 1)];
  const P = box(small ? -8.5 : -46, x1, (lo - (S.lim ? 22 : 11)) * k, (S.wind && has('gs') ? 19 : 10) * k, 0, 0); if (id === 'quart') return [P, V(0.75, 0.3, 1)]; if (id === 'behind') return [P, V(-0.85, 0.3, 0.75)]; return [P, V(0.36, 0.16, 1)];
}
function fit(P, dir) {   // kleinster Abstand, bei dem alle Punkte im freien Teil des Bildes liegen
  const w = stage.clientWidth || 800, h = stage.clientHeight || 600, ph = phone(), wide = S.mode === 'sec' && S.view !== 'nose', a = [ph ? 8 : 22, ph ? (wide ? 74 : 14) : wide ? 112 : 40], i = $('#inst').offsetHeight || 0;
  // oben Platz für die Wertekarte freihalten (auch wenn sie erst im nächsten Schritt erscheint), ausser das Bild ist zu niedrig
  const n0 = (hudHtml().match(ph ? /<tr>/g : /<tr/g) || []).length, b = [(ph ? 48 : 60) + (ph ? 12 + 18 * n0 : 38 + 23 * n0), ph ? i + 60 : i + 84]; if (h - b[0] - b[1] < h * 0.26) b[0] = ph ? 44 : 60;
  const x0 = a[0] / w * 2 - 1, x1 = 1 - a[1] / w * 2, y1 = 1 - b[0] / h * 2, y0 = b[1] / h * 2 - 1, f = dir.clone().normalize(), r = V(0, 1, 0).cross(f).normalize(), u = f.clone().cross(r), tv = Math.tan(camera.fov * DEG / 2), th = tv * camera.aspect;
  const c = P.reduce((s, p) => s.add(p), V(0, 0, 0)).multiplyScalar(1 / P.length); let D = 300, t = c.clone(); const q = V(0, 0, 0);
  for (let n = 0; n < 40; n++) { let ax = 9, bx = -9, ay = 9, by = -9, zs = 0; for (const p of P) { q.copy(p).sub(t); const z = D - q.dot(f), X = q.dot(r) / z / th, Y = q.dot(u) / z / tv; ax = Math.min(ax, X); bx = Math.max(bx, X); ay = Math.min(ay, Y); by = Math.max(by, Y); zs += z / P.length; } const g = Math.max((bx - ax) / (x1 - x0), (by - ay) / (y1 - y0)); D *= 1 + (g - 1) * 0.8; D = clamp(D, 5, 3000); t.addScaledVector(r, ((ax + bx) / 2 - (x0 + x1) / 2) * th * zs * 0.8).addScaledVector(u, ((ay + by) / 2 - (y0 + y1) / 2) * tv * zs * 0.8); }
  return { t, p: t.clone().addScaledVector(f, D) };
}
let tw = null;
function go(id, instant) {
  segs(); if (!VIEWS[S.mode].some(v => v[0] === id)) id = VIEWS[S.mode][0][0]; S.view = id; $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); if (S.mode === 'race') buildRace(); recalc();
  const c = fit(...pose(id)); camera.up.set(0, 1, 0);
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); controls.update(); tw = null; }
  else tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), d: 1000, p1: c.p, t1: c.t };
  changed(); if (LES) LES.refresh();
}

/* ---------- Werte oben rechts ---------- */
const row = (n, a, c, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${c ? `<i class="dot" style="--c:${c}"></i>` : ''}${n}</td><td class="ok">${a}</td></tr>`;
function hudHtml() {
  const s = S.now; if (S.mode === 'race') return [...LANES].reverse().map(l => l.s ? row(altS(l.s.ft), kts(l.s.tas) + ', ' + mach(l.s.M), 0, 1) : '').join('') + row('CAS', S.hold === 'cas' ? kts(S.v) : 'different', COL.cas);
  if (S.mode === 'port') return row('CAS', kts(s.cas), COL.cas) + row('IAS', kts(s.cas + pErr()), COL.ias) + row('Angle of attack', S.aoa + '°', 0, 1);
  let h = S.mode === 'sec' && S.ac === 'c172' ? row('IAS', kts(s.ias), COL.ias) : ''; h += row('CAS', kts(s.cas), COL.cas) + row('EAS', kts(s.eas), COL.eas, 1) + row('TAS', kts(s.tas), COL.tas) + row('Mach', mach(s.M), 0, S.ac === 'c172'); if (S.wind) h += row('Groundspeed', kts(s.gs), COL.gs, 1);
  return !S.snd && S.mode !== 'probe' ? h : h + row('Temperature', tcS(s.tc), 0, 1) + row('Speed of sound', kts(s.a), COL.snd, 1);
}

/* ---------- Menüs ---------- */
const VAL = { cas: [140, 350, 5, 290, kts], mach: [0.4, 0.86, 0.01, 0.78, mach], tas: [200, 500, 5, 450, kts] };
const setHold = h => { S.prof = h === 'plan' ? 'plan' : 'hold'; if (h !== 'plan') { S.hold = h; S.v = VAL[h][3]; } };
$$('#kHold button').forEach(b => b.addEventListener('click', () => { setHold(b.dataset.k); S.u = 0; recalc(); syncUi(); }));
$$('#rHold button').forEach(b => b.addEventListener('click', () => { setHold(b.dataset.k); S.u = 0; recalc(); syncUi(); }));
for (const e of $$('[data-ck]')) e.addEventListener('input', () => { const k = e.dataset.ck; S[k] = +e.value; if (k === 'ft') S.dir = 0; if (S.mode === 'race' && k !== 'v') S.u = 0; if (k === 'wind') go(S.view); recalc(); syncUi(); });
for (const e of $$('[data-sw]')) e.addEventListener('change', () => { S[e.dataset.sw] = e.checked ? 1 : 0; if (e.dataset.sw === 'snd') go(S.view); recalc(); syncUi(); });
$('#bUp').addEventListener('click', () => act('go:up')); $('#bDn').addEventListener('click', () => act('go:down')); $$('#pKind button').forEach(b => b.addEventListener('click', () => { S.mode = b.dataset.k; go('side'); syncUi(); }));
$('#rAgain').addEventListener('click', () => { S.u = 0; S.play = true; syncUi(); });
function menus() {
  const s = S.now; $$('#kHold button, #rHold button').forEach(b => b.setAttribute('aria-pressed', S.prof === 'plan' ? b.dataset.k === 'plan' : b.dataset.k === S.hold)); $$('#pKind button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === S.mode)); $$('[data-mode]').forEach(e => { e.hidden = e.dataset.mode !== S.mode; });
  const R = VAL[S.hold] || VAL.cas; for (const e of $$('[data-ck]')) { const k = e.dataset.ck; if (k === 'v') { e.min = R[0]; e.max = R[1]; e.step = R[2]; } if (+e.value !== S[k]) e.value = S[k]; } $$('.vbox').forEach(e => { e.hidden = S.prof === 'plan'; }); $('#pbox').hidden = S.prof !== 'plan'; for (const e of $$('[data-sw]')) e.checked = !!S[e.dataset.sw];
  const w = v => v ? Math.abs(v) + ' kt ' + (v > 0 ? 'tailwind' : 'headwind') : 'calm', O = { v: R[4](S.v), ft: altS(S.ft), dT: isaS(S.dT) + (S.dT ? ' °C' : ''), wind: w(S.wind), mass: S.mass + ' t', pc: kts(S.pc), pm: mach(S.pm), r1: altS(S.r1), r2: altS(S.r2), r3: altS(S.r3), port: S.port.toFixed(1) + ' m from the nose', aoa: S.aoa + '°' }; for (const e of $$('[data-co]')) { const q = O[e.dataset.co]; if (e.textContent !== q) e.textContent = q; }
  const r = (a, b, c) => `<tr><td>${c ? `<i class="dot" style="--c:${c}"></i>` : ''}${a}</td><td>${b}</td></tr>`;
  setOut('#kOut', r('CAS', kts(s.cas), COL.cas) + r('EAS', `${kts(s.eas)} (${fmt(s.eas - s.cas)})`, COL.eas) + r('√σ', Math.sqrt(s.sig).toFixed(3)) + r('TAS = EAS ÷ √σ', kts(s.tas), COL.tas) + r(`Speed of sound at ${tcS(s.tc)}`, kts(s.a), COL.snd) + r('Mach = TAS ÷ a', s.M.toFixed(3)) + (S.wind ? r('Groundspeed', kts(s.gs), COL.gs) : '') + (S.prof === 'plan' ? r('Crossover altitude', altS(crossover(S.pc, S.pm))) : ''));
  setOut('#kNote', s.M > LIM.MMO + 0.002 || s.cas > 350.5 ? `<b>Too fast:</b> above ${s.cas > 350.5 ? 'VMO, 350 kt' : 'MMO, M .82'}. The numbers show the physics, no crew would fly this.` : s.eas < vsEas(S.mass) ? '<b>Too slow:</b> below the 1 g stall speed without flaps.' : '');
  setOut('#rOut', [...LANES].reverse().map(l => l.s ? r(altS(l.s.ft), `${kts(l.s.cas)} CAS · <b>${kts(l.s.tas)}</b> TAS · ${mach(l.s.M)}`) : '').join(''));
  setOut('#pOut', r('Static pressure outside', fmt(s.p / 100) + ' hPa') + r('½ρV²', fmt(s.q / 100) + ' hPa', COL.eas) + r('Measured in the tube', fmt(s.qc / 100) + ' hPa', COL.cas) + r('Extra from compression', '+' + ((s.qc / s.q - 1) * 100).toFixed(1) + ' %') + r('CAS to EAS', fmt(s.eas - s.cas) + ' kt') + r('Temperature at the tip', tcS(stagT(s.M, s.t) - 273.15)));
  if (S.mode === 'port') setOut('#sOut', r('CAS', kts(s.cas), COL.cas) + r('IAS', kts(s.cas + pErr()), COL.ias) + r('Position error', fmt(pErr()) + ' kt'));
}
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); const altSl = $('#altSl'); altSl.addEventListener('input', () => { S.ft = +altSl.value; S.dir = 0; recalc(); syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
function altUi() { const on = S.mode === 'sec' || S.mode === 'probe', mx = S.ac === 'c172' ? 14000 : 39000; altSl.hidden = $('#altOut').hidden = !on; if (+altSl.max !== mx) altSl.max = mx; if (document.activeElement !== altSl || S.dir) altSl.value = S.ft; const t = altS(S.ft); if ($('#altOut').textContent !== t) $('#altOut').textContent = t; }
function syncUi() { recalc(); segs(); const pb = $('#playBtn'); setOut('#playBtn', S.play ? PAUSE_I : PLAY_I); pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); altUi(); menus(); $('#inst').hidden = hideNums(); document.body.classList.toggle('quiz-on', hideNums()); if (LES) LES.refresh(); changed(); }
function buildInfo() { const x = Math.round(crossover(290, 0.78) / 100); $('#specs').innerHTML = [['IAS → CAS', 'position and instrument error'], ['CAS → EAS', 'compressibility, never positive'], ['EAS → TAS', '÷ √σ (density)'], ['TAS → GS', 'wind'], ['Speed of sound', '38.95 × √T (K)'], ['TAS from CAS', '+2 % per 1,000 ft'], ['Crossover 290 kt / M .78', 'about FL' + x]].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse und Bildschleife ---------- */
let sizeK = '';
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; PXU.value = PX.k; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); const k = (phone() ? 15 : 20) * PX.k; for (const s of [...Object.values(numS), ...(RACE.nums || [])]) s.scale.set(k * 2.5, k, 1); const q = w + 'x' + h; if (sizeK && sizeK !== q) go(S.view, true); sizeK = q; dirty = true; }
window.addEventListener('resize', resize);
function changed() { dirty = true; }
let last = performance.now(), lastUi = 0;
function render(now, dt) {
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
  const nr = clamp(camera.position.distanceTo(controls.target) * 0.02, 0.4, 6); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); }
  if (RACE.nums && !RACE.sized) { RACE.sized = 1; const k = (phone() ? 15 : 20) * PX.k; RACE.nums.forEach(s => s.scale.set(k * 2.5, k, 1)); }
  placeWorld(dt || 0); draw3d(dt || 0, now); skyU.uHigh.value = 0.15 + 0.75 * clamp(S.ft / 39000, 0, 1); terrLod(); if (!window.SPD_STOP || window.SPD_CLOUD) WOLK.step(); labelTexts(); renderer.render(scene, camera); updLabels(); DIA.draw();
}
function tick(now) {
  if (!window.SPD_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) advance(dt); render(now, dt);
  if (now - lastUi > 150) { lastUi = now; uiTick(); }
}
function uiTick() { const h = hudHtml(); setOut('#hudTab', h); setOut('#hudT', S.mode === 'race' ? 'After one second' : S.mode === 'probe' ? 'At the pitot tube' : S.mode === 'port' ? 'At the static port' : 'One second of flight'); altUi(); if (S.dir) menus(); if (LES && LES.current >= 0) lesAfter();
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
recalc(); buildProbe(); resize(); buildLessons(); buildInfo(); applyTheme();
let tab0 = 'lessons'; const TABSET = { climb: { prof: 'plan', dir: 1, from: 0, ft: 0 }, race: { mode: 'race', hold: 'cas', v: 250 }, probe: { mode: 'probe', ft: 35000 } };
Rahmen.init({ onTab: n => { if (n === tab0) return; const from = tab0; tab0 = n; if (from === 'practice') quizOff(); if (n === 'practice') newQuestion(); else if (n === 'lessons') { if (!LES) return; if (LES.current >= 0) setupLesson(LES.current); else home(); } else { Object.assign(S, DEF, TABSET[n]); S.u = 0; go('side'); syncUi(); } changed(); }, onLayout: resize });
function home(inst) { Object.assign(S, DEF, { wind: 60 }); recalc(); go('side', inst); syncUi(); }
if (LES.current < 0) home(true); syncUi(); resize(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; tick(t); });
