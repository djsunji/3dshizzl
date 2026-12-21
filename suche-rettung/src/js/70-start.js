// Start: Beschriftungen, Ansichten und Kameras, Wertekarte, Ansage, Menü, Bedienung, Grösse, Bildschleife.

/* ---------- Beschriftungen im Bild ---------- */
const inA = () => S.place === 'area', inS = () => S.place === 'site', inG = () => S.place === 'sat';
const isM = (...m) => inA() && m.includes(S.mode), quizOpen = () => S.quiz && !QZ.answered;
const front = p => p.clone().normalize().dot(camera.position.clone().normalize()) > (p.length() < RE * 1.2 ? RE / camera.position.length() : -1);   // nicht hinter der Erde
label('Norvik', 'departure', '#d6246e', () => onW(ROUTE.A, 0.15), () => isM('alert', 'sar'), 4);
label('Skarholm', 'destination', '#d6246e', () => onW(ROUTE.B, 0.15), () => isM('alert', 'sar') || (isM('search') && S.pat === 'track'), 3);
label('RCC', 'rescue coordination centre', '#e0364b', () => onW(RCCP, 0.4), () => isM('alert', 'sar'), 1);
label('ACC / FIC', 'air traffic services', '#1d6fe0', () => onW(ACCP, 0.4), () => isM('alert', 'sar'), 2);
label('Search and rescue region', 'SRR of this RCC', '#7c3aed', () => V(18, 0.1, -26), () => isM('sar'), 2);
const lbShip = label('Ship', '', '#1f3f63', () => SHIP.position.clone().add(V(0, S.mode === 'ship' ? 0.06 : 0.25, 0)), () => isM('sar', 'ship'), 2);
const lbLast = label('Last contact', '10:10', '#0e1b2c', () => onW(S.mode === 'datum' ? LKP : planePos(S.sc, 999), 0.1), () => (isM('alert') && S.sc !== 'landing' && CASES[S.sc].lost !== null && S.t > CASES[S.sc].lost) || isM('datum'), 1);
label('Last seen', 'on final approach', '#0e1b2c', () => onW(planePos('landing', 999), 0.1), () => isM('alert') && S.sc === 'landing' && S.t > 24, 1);
label('Cessna 172', '', '#1d6fe0', () => FLY.position, () => isM('alert') && FLY.visible && S.t < 26, 5);
const lbDat = label('Datum', '', '#e0364b', () => (S.mode === 'datum' ? onW(datumAt(S.hours), 0.1) : V(0, 0.1, 0)), () => isM('datum') || (isM('search') && (S.pat === 'expand' || S.pat === 'sector')), 2);
label('Start', 'commence search point', '#b88600', () => CSP.position, () => isM('search') && ['parallel', 'creep', 'track'].includes(S.pat), 3);
const lbRaft = label('Raft', '', '#e8590c', () => RAFT.position.clone().add(V(0, 0.05, 0)), () => inA() && RAFT.visible && S.mode !== 'rings' && S.mode !== 'datum', 1);
label('Satellite position', 'about 5 km', '#c77700', () => { const p = raftPos(); return V(p.x + 3.5, 0.05, p.z - 3.5); }, () => isM('rings'), 1);
label('GNSS position', 'about 100 m', '#16a34a', () => onW(raftPos(), 0.05), () => isM('rings'), 1);
label('Search aircraft', '', '#1d6fe0', () => PLANE.position.clone().add(V(0, inS() ? 5 : 0.1, 0)), () => (isM('search') && S.view !== 'chase') || (inS() && S.view === 'reply' && PLANE.visible), 4);
label('Follow me', 'towards the raft', '#16a34a', () => V(SHP.c.x + 0.42, 0.05, SHP.c.z + 1.1), () => isM('ship') && S.ship === 'direct' && SHP.u > 0.86, 1);
label('Not needed', 'assistance no longer required', '#e0364b', () => V(SHP.c.x - 0.4, 0.05, SHP.c.z + 0.5), () => isM('ship') && S.ship === 'cancel' && SHP.u > 0.6, 1);
label('Beacon', '406 MHz', '#ff4d5e', () => onE(BEACON, 1.03), () => inG() && front(onE(BEACON)), 1);
label('Ground station', 'LUT', '#64748b', () => onE(LUT, 1.03), () => inG() && front(onE(LUT)), 2);
label('MCC', 'mission control centre', '#b88600', () => onE(MCC, 1.03), () => inG() && front(onE(MCC)), 2);
label('RCC', 'starts the rescue', '#16a34a', () => onE(RCC, 1.03), () => inG() && front(onE(RCC)), 2);
label('Mirror position', 'second Doppler solution', '#c77700', () => SV.ghost || V(0, 0, 0), () => inG() && S.sys === 'leo' && !!SV.ghost && !S.gnss && front(SV.ghost), 1);
label('LEO satellite', '850 km', '#c77700', () => SV.used[0].p, () => inG() && S.sys === 'leo' && !!SV.used[0], 1);
label('GEO satellite', '35,800 km', '#b5286d', () => SV.used[0].p, () => inG() && S.sys === 'geo' && !!SV.used[0], 1);
label('Aircraft', 'Cessna 172', '#1d6fe0', () => WRECK.position.clone().add(V(0, 2.6, 0)), () => inS() && S.view === 'site', 2);
label('Survivors', '', '#e8590c', () => V(3.2, 2.3, 12), () => inS() && (S.view === 'site' || S.view === 'reply'), 1);
label('Smoke', 'position and wind', '#c2410c', () => V(-24, 11, -20), () => inS() && S.view === 'site' && S.smoke, 3);
label('Helicopter', '', '#d3202e', () => HELI.position.clone().add(V(0, 3.4, 0)), () => inS() && S.heli !== 'off' && S.view === 'site', 1);
for (const o of LB) { const s = { Beacon: 'lf', 'Ground station': 'lf', MCC: 'rt' }[o.txt] || (o.small === 'starts the rescue' ? 'rt' : ''); if (s) o.d.classList.add(s); }
const lbElt = label('ELT', '', '#e8590c', () => eltAt().add(V(0, S.elt === 's' ? 0.1 : -0.4, 0)), () => inS() && S.view === 'wreck', 1);

/* ---------- Ansichten ---------- */
const phone = () => matchMedia('(max-width:820px)').matches;
// Knöpfe: zuerst die drei Orte, dann die Ansichten des Orts
function viewList() {
  const o = [['sat', 'Satellites', 'Sat'], ['plan', 'Area', 'Area'], ['site', 'Accident site', 'Site']];
  if (S.place === 'sat') o.push(['satback', 'Far away', 'Far']);
  if (S.place === 'area') { if (S.mode === 'ship') o.push(['ship', 'Ship', 'Ship']); else if (S.mode === 'alert' || S.mode === 'sar') o.push(['map', 'Map', 'Map']); else o.push(['chase', 'Behind', 'Tail'], ['map', 'Map', 'Map']); }
  if (S.place === 'site') o.push(['above', 'Above', 'Above'], ['reply', 'Ground', 'Ground']);
  return o;
}
function syncSeg() {
  const L = viewList(), k = L.map(x => x[0]).join(), e = $('#camSeg');
  if (e._k !== k) { e._k = k; e.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); e.querySelectorAll('[data-v]').forEach(b => b.addEventListener('click', () => { const v = b.dataset.v; if (v === 'plan' && (S.mode === 'alert' || S.mode === 'sar')) go('over'); else if (v === 'plan' && S.mode === 'ship') { S.mode = 'search'; S.play = true; SR.key = ''; go('plan'); syncUi(); } else { if (v === 'sat' && S.sys === 'leo') go('satleo'); else go(v); if (v === 'chase' && S.mode !== 'search') { startSearch(S.pat); go('chase'); } syncUi(); } })); }
  const act1 = { over: 'plan', satleo: 'sat', wreck: 'site', island: 'plan' }[S.view] || S.view;
  e.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === act1));
}
const LIM = { sat: [115, 2600, Math.PI, 1, 6000], area: [0.02, 190, Math.PI * 0.495, 0.02, 900], site: [1.2, 900, Math.PI * 0.6, 0.25, 24000] };
function setPlace(p) {
  if (S.place === p && setPlace.done) return false; setPlace.done = true; S.place = p;
  SATG.visible = p === 'sat'; AREAG.visible = p === 'area'; SITEG.visible = p === 'site'; if (p === 'sat') loadEarth();
  const l = LIM[p]; controls.minDistance = l[0]; controls.maxDistance = l[1]; controls.maxPolarAngle = l[2]; camera.near = l[3]; camera.far = l[4]; camera.updateProjectionMatrix();
  keyL.castShadow = p === 'site'; applyTheme(); shadowNow(); return true;
}
const datMid = () => { const d = datumAt(S.hours); return V((LKP.x + d.x) / 2 + 1, 0, (LKP.z + d.z) / 2 - 1.5); };
function camPose(id) {
  const as = camera.aspect, f = Math.max(phone() ? 1.25 : 1, 1.25 / Math.max(0.5, as));
  const P = (t, d) => ({ t, p: t.clone().add(d.multiplyScalar(f)) }), dir = (lat, lon, r) => { const d = llDir(lat, lon); return V(d.x * r, d.y * r, d.z * r); };
  switch (id) {
    case 'sat': return { t: V(0, 70, 0), p: dir(34, -22, 960 * f) };
    case 'satleo': return { t: dir(50, 0, 62), p: dir(47, -22, 385 * f) };
    case 'satback': return { t: V(0, 0, 0), p: dir(26, -40, 1500 * f) };
    case 'over': return P(V(3, 0, -1), V(-1, 78, 92));
    case 'map': return S.mode === 'alert' || S.mode === 'sar' ? P(V(0, 0, 0), V(0, 122, 1.2)) : S.mode === 'datum' ? P(datMid(), V(0, 34 + S.hours * 5, 0.5)) : S.pat === 'track' ? P(V(12, 0, 0), V(0, 84, 0.9)) : S.pat === 'expand' && S.mode === 'search' ? P(V(0, 0, -1), V(0, 16 + 11 * S.sp, 0.5)) : S.pat === 'sector' && S.mode === 'search' ? P(V(0, 0, -1), V(0, 29, 0.5)): P(V(0, 0, -3), V(0, 54, 0.5));
    case 'plan': if (S.mode === 'rings') return P(V(0, 0, 0), V(-3, 11, 13)); if (S.mode === 'datum') return P(datMid(), V(-1, 20 + S.hours * 2.4, 19 + S.hours * 2.4));
      return S.pat === 'track' && S.mode === 'search' ? P(V(13, 0, 1), V(-1, 46, 52)) : S.pat === 'home' ? P(V(-9, 0, 9), V(-1, 30, 32)) : S.pat === 'expand' ? P(V(0, 0, 1), V(-1, 11 + 8 * S.sp, 10 + 8 * S.sp)) : S.pat === 'sector' ? P(V(0, 0, 1), V(-1, 19, 18)) : P(V(0, 0, 2), V(-1, 41, 39));
    case 'island': return P(V(PEAK.x, 0.6, PEAK.z), V(-6, 7.5, 15));
    case 'ship': return P(V(SHP.c.x + 0.1, 0.02, SHP.c.z + 0.35), V(-0.7, 1.35, 2.15));
    case 'chase': { const d = dirT(90 - PLANE.rotation.y / DEG), q = PLANE.position.clone(); return { t: q.clone().add(V(d.x * 0.09, -0.012, d.z * 0.09)), p: q.clone().add(V(-d.x * 0.085 * f, 0.022, -d.z * 0.085 * f)) }; }
    case 'site': return P(S.heli === 'off' ? V(-7, 3.4, 4) : V(-5, 9, 0), S.heli === 'off' ? V(30, 15, 46) : V(29, 12, 50));
    case 'above': { const h = S.ft * 0.3048; return { t: V(SIGC.x, 0, SIGC.z), p: V(SIGC.x, h, SIGC.z + h * 0.16) }; }
    case 'reply': return { t: V(5, 14.5, -52), p: V(9, 3.4, 40 + (f - 1) * 6) };
    case 'wreck': return P(V(-16.8, 1.25, 16.6), V(6.2, 2.4, 7.6));
  }
}
let tw = null, fol = null;
function go(id, instant) {
  S.view = id; const ch = setPlace(PLACE_OF[id]);
  if (id === 'chase' || id === 'reply') needPlane();
  if (inA()) areaTick(0, performance.now()); else if (inS()) siteTick(0, performance.now()); else { if (S.orbK !== S.sys) { S.orbK = S.sys; buildOrbits(); } satTick(0); }
  const c = camPose(id); fol = { p: PLANE.position.clone(), h: PLANE.rotation.y };
  if (ch || instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; }
  else tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), d: 1000 };
  syncSeg(); changed();
}
function followCam() {
  if (S.view !== 'chase' || !PLANE.parent) return;
  if (tw) { fol = { p: PLANE.position.clone(), h: PLANE.rotation.y }; return; }
  const d = PLANE.position.clone().sub(fol.p), dh = PLANE.rotation.y - fol.h; camera.position.add(d); controls.target.add(d);
  const w = Math.atan2(Math.sin(dh), Math.cos(dh)); if (Math.abs(w) > 1e-6) for (const q of [camera.position, controls.target]) q.sub(PLANE.position).applyAxisAngle(V(0, 1, 0), w).add(PLANE.position);
  fol = { p: PLANE.position.clone(), h: PLANE.rotation.y };
}

/* ---------- Wertekarte und Ansage ---------- */
const row = (a, b, cls) => `<tr><td>${a}</td><td class="${cls || 'ok'}">${b}</td></tr>`;
function hud() {
  if (inG()) { const s = SYS[S.sys], n = SV.vis.length; return [s.n, row('Orbit', s.alt) + row('Hears the beacon', S.sys === 'meo' ? n + ' satellites' : n ? 'yes' : 'not now', n ? '' : 'bad') + row('Alert', s.det) + (S.sys === 'leo' && SV.dop !== null && n ? row('Doppler', (SV.dop > 0 ? '+' : '−') + Math.abs(SV.dop).toFixed(1) + ' kHz') : '') + row('Position', S.gnss ? 'GNSS in message' : s.pos) + row('Accuracy', S.gnss ? 'about 100 m' : s.acc)]; }
  if (inS()) { if (S.view === 'wreck') return [ELTN[S.elt][0], row('Type', ELTN[S.elt][1]) + row('Alert', '406 MHz') + row('Homing', '121.5 MHz') + row('Starts', { af: 'by itself in a crash', ap: 'by itself in a crash', ad: 'by itself, thrown off', s: 'by hand or in water', dt: 'in flight, in distress' }[S.elt])];
    const g = SIGNALS[S.sig]; return ['Signal ' + g.t, row('From', g.g === 'sur' ? 'survivors' : 'rescue unit') + row('Length', S.size + ' m', S.size < 2.5 ? 'bad' : '') + (S.view === 'above' ? row('Seen from', fmt(S.ft) + ' ft') : '')]; }
  if (S.mode === 'alert') { const e = eventAt(S.sc, S.t); return [CASES[S.sc].n, row('Time', hhmm(S.t)) + row('ETA', hhmm(T_ETA)) + row('Phase', PHASES[e[1]].n) + row('Since ETA', S.t >= T_ETA ? Math.floor(S.t - T_ETA) + ' min' : '–')]; }
  if (S.mode === 'datum') return ['Drift', row('Time since ditching', S.hours + ' h') + row('Current', '070 · 1 kt') + row('Wind', '270/20 kt') + row('Drift', nm1(DRIFT_KT * S.hours)) + row('Search radius', nm1(radiusAt(S.hours)))];
  if (S.mode === 'search') { if (S.pat === 'home') { const p = SR.p || { x: 0, z: 0, hdg: 0 }, r = raftPos(), d = Math.hypot(r.x - p.x, r.z - p.z) / NMK; return ['Homing', row('Signal', '121.5 MHz') + row('Distance', nm1(d)) + row('Relative bearing', String(Math.round(w360(brgT(p, r) - p.hdg))).padStart(3, '0') + '°')]; }
    const box = S.pat === 'parallel' || S.pat === 'creep'; return [PATTERNS[S.pat].n, (S.pat === 'contour' ? row('Per round', '500 ft lower') : (S.pat === 'sector' ? row('Leg', '5 NM') : row('Track spacing S', nm1(S.sp))) + row('Sweep width W', nm1(S.sw)) + (S.pat === 'sector' ? '' : row('C = W / S', String(+covC().toFixed(2)), covC() < 1 ? 'bad' : ''))) + (box ? row('Covered', Math.round(coverAt(SR.cov, S.d) * 100) + ' %') + row('POD, ideal', pct(podIdeal(covC()))) : '') + row('Search time', hmS(elapsedH()))]; }
  if (S.mode === 'sar') return ['Search and rescue', row('Region', 'SRR') + row('Coordination', 'RCC') + row('Alerting', 'ACC / FIC') + row('Service', '24 hours') + row('For', 'everybody')];
  if (S.mode === 'rings') return ['Accuracy', row('Without GNSS', 'about 5 km') + row('Area', 'about 80 km²') + row('With GNSS', 'about 100 m') + row('Area', 'about 0.03 km²')];
  if (S.mode === 'ship') return ['Signal to a ship', row('Crossing', S.ship === 'direct' ? 'ahead of the bow' : 'astern') + row('With', 'wings rocking') + row('Meaning', S.ship === 'direct' ? 'follow me' : 'no longer required')];
  return ['', ''];
}
const hudTab = $('#hudTab'), callEl = $('#call');
function callNow() {
  if (quizOpen()) return null;
  if (isM('alert')) { const e = eventAt(S.sc, S.t), p = PHASES[e[1]]; return { k: p.k, s: hhmm(S.t), b: p.n + (e[1] === 'none' ? '' : '<i> · ' + p.w + '</i>'), t: e[2] }; }
  if (isM('search')) { if (S.pat === 'home' && S.d >= SR.len - 0.5) return { k: 'green', b: 'Raft in sight' }; if (S.found) return { k: 'green', b: 'Raft sighted after ' + hmS(SR.sight / NMK / SRCH_KT) }; if (S.d >= SR.len && S.pat !== 'contour' && S.tgt) return { k: 'red', b: 'Nothing found', t: 'The raft lies in a gap' }; }
  if (isM('ship') && SHP.cross) return { k: S.ship === 'direct' ? 'green' : 'red', b: S.ship === 'direct' ? 'Ahead of the bow' : 'Astern, across the wake', t: 'Rocking the wings' };
  if (inS() && S.view === 'reply' && PLANE.visible) { if (S.reply === 'rock' && Math.abs(RP.rock) > 3) return { k: 'green', b: 'Understood', t: 'Rocking the wings' }; if (S.reply === 'lights' && RP.t > 3 && RP.t < 7) return { k: 'green', b: 'Understood', t: 'Landing lights on and off twice' }; if (S.reply === 'none' && RP.t > 5) return { k: 'red', b: 'Not understood', t: 'No reply' }; }
  if (inS() && (S.view === 'above')) return { k: SIGNALS[S.sig].g === 'sur' ? 'amber' : 'blue', b: SIGNALS[S.sig].m };
  if (inG() && SV.used.length) { const i = Math.min(4, Math.floor(SV.cyc * 5)); return { k: ['red', 'blue', 'amber', 'green', S.rls && S.sys === 'meo' ? 'green' : 'green'][i], b: ['Beacon calls the satellites', 'Satellites relay to the ground station', 'Alert goes to the MCC', 'RCC receives the alert', S.rls && S.sys === 'meo' ? 'Galileo confirms: alert received' : 'RCC starts the rescue'][i] }; }
  if (inG()) return { k: 'amber', b: 'No satellite in view', t: 'Wait for the next pass' };
  return null;
}
function updCall() { const k = callNow(), h = k ? `${k.s ? `<span class="tm">${k.s}</span>` : ''}<span><b>${k.b}</b>${k.t ? `<em>${k.t}</em>` : ''}</span>` : ''; if (callEl._h === h) return; callEl._h = h; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = h; }
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menü ---------- */
const pick = (id, L, f) => { const e = $(id); e.innerHTML = L.map(([k, n, s]) => `<button type="button" data-k="${k}">${n}${s ? `<small>${s}</small>` : ''}</button>`).join(''); e.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => { f(b.dataset.k); applyState(); changed(); syncUi(); })); };
const press = (id, v) => $$(id + ' [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(v)));
pick('#casePick', Object.entries(CASES).map(([k, c]) => [k, c.n, c.s]), k => { S.mode = 'alert'; S.sc = k; S.t = 0; S.play = true; if (S.view !== 'map') go('over'); });
pick('#sysPick', [['leo', 'LEOSAR', '850 km'], ['meo', 'MEOSAR', 'GNSS orbits'], ['geo', 'GEOSAR', '35,800 km']], k => act('sys:' + k));
pick('#patPick', Object.entries(PATTERNS).map(([k, c]) => [k, c.n, c.s]), k => { startSearch(k); newRaft(); });
pick('#surPick', Object.entries(SIGNALS).filter(([, s]) => s.g === 'sur').map(([k, s]) => [k, s.t, s.m]), k => { S.sig = k; if (S.view !== 'above' && S.view !== 'site') go('above'); });
pick('#resPick', Object.entries(SIGNALS).filter(([, s]) => s.g === 'res').map(([k, s]) => [k, s.t, s.m]), k => { S.sig = k; if (S.view !== 'above' && S.view !== 'site') go('above'); });
pick('#airPick', [['reply:rock', 'Rock the wings', 'Understood, day'], ['reply:lights', 'Lights twice', 'Understood, night'], ['ship:direct', 'Ahead of a ship', 'Follow me'], ['ship:cancel', 'Astern of a ship', 'No longer needed']], k => act(k));
pick('#rateSeg', [['1', '×60'], ['2', '×120'], ['4', '×240']], k => { S.rate = +k; });
const rRaft = rng((Date.now() & 0xfffff) + 5);
// zufälliger Ort des Schlauchboots: beim Quadrat und Sektor nahe am Datum, sonst irgendwo im Rechteck
function newRaft() { const R = rRaft, c = S.pat === 'expand' || S.pat === 'sector'; if (S.pat === 'home' || S.pat === 'contour') S.tgt = null; else if (c) { const a = R() * TAU, r = (1.5 + R() * (S.pat === 'sector' ? 4.5 : 7)); S.tgt = { x: Math.cos(a) * r, z: Math.sin(a) * r }; } else if (S.pat === 'track') { const u = 0.1 + R() * 0.8, p = { x: lerp(LKP.x, 34, u), z: lerp(LKP.z, 0.8, u) }; S.tgt = { x: p.x, z: p.z + (R() - 0.5) * 7 }; } else S.tgt = { x: (R() - 0.5) * 40, z: (R() - 0.5) * 20 }; S.showT = false; S.d = 0; S.found = false; S.play = true; SR.key = ''; }
$('#raftBtn').addEventListener('click', () => { if (S.mode !== 'search') startSearch(S.pat); if (S.pat === 'home' || S.pat === 'contour') startSearch('parallel'); newRaft(); changed(); syncUi(); });
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); applyState(); changed(); syncUi(); });
sl('#spSl', v => { S.sp = v; if (S.mode !== 'search') startSearch(S.pat); S.d = 0; S.found = false; S.play = true; SR.key = ''; if (S.pat === 'expand' && S.view === 'plan') go('plan'); });
sl('#swSl', v => { S.sw = v; if (S.mode !== 'search') startSearch(S.pat); SR.key = ''; });
sl('#hSl', v => { S.hours = v; S.mode = 'datum'; go(S.view === 'map' ? 'map' : 'plan'); });
sl('#szSl', v => { S.size = v; if (S.place !== 'site') go('above'); });
sl('#ftSl', v => { S.ft = v; go('above', S.view === 'above'); });
const SWI = [['#gnssBtn', 'gnss'], ['#rlsBtn', 'rls'], ['#showBtn', 'showT'], ['#stopBtn', 'stopF'], ['#nightBtn', 'night'], ['#smokeBtn', 'smoke'], ['#heliBtn', 'heli']];
for (const [id, k] of SWI) $(id).addEventListener('change', e => { const v = e.target.checked; S[k] = k === 'heli' ? (v ? 'winch' : 'off') : v; if (k === 'rls' && v) act('sys:meo'); if (k === 'gnss' && !inG()) go(S.sys === 'leo' ? 'satleo' : 'sat'); if ((k === 'smoke' || k === 'heli') && S.view !== 'site') go('site'); else if (k === 'heli') go('site'); applyState(); changed(); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function syncPlay() { const b = $('#playBtn'); b.innerHTML = S.play ? PAUSE_I : PLAY_I; b.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); }
function togglePlay() { S.play = !S.play; if (S.play && isM('alert') && S.t >= T_MAX) S.t = 0; if (S.play && isM('search') && (S.d >= SR.len || (S.found && S.stopF))) { S.d = 0; S.found = false; } syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#tSl').addEventListener('input', e => { const v = +e.target.value; S.play = false; if (isM('alert')) S.t = v; else if (isM('search')) { S.d = v / 100 * SR.len; drawSwath(true); } changed(); syncPlay(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
function syncBar() {
  const a = isM('alert'), s = isM('search'), sld = $('#tSl'), on = (a || s) && !S.quiz; sld.hidden = $('#tOut').hidden = !on; document.body.classList.toggle('nosl', !on); if (!on) return;
  const mx = a ? T_MAX : 100; if (+sld.max !== mx) sld.max = mx; sld.step = a ? 1 : 0.1; sld.value = a ? S.t : SR.len ? S.d / SR.len * 100 : 0; setOut('#tOut', a ? hhmm(S.t) : Math.round(elapsedH() * 60) + ' min');
}
function caseList() {
  const c = CASES[S.sc], cur = eventAt(S.sc, S.t), h = c.ev.map(e => `<button type="button" class="ev${isM('alert') && e === cur ? ' now' : ''}" data-t="${e[0]}" style="--c:${PHASES[e[1]].c}"><span>${hhmm(e[0])}</span><b>${PHASES[e[1]].n}</b><small>${e[2]}</small></button>`).join(''), e = $('#caseEv');
  if (e._h === h) return; e._h = h; e.innerHTML = h; e.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { S.mode = 'alert'; S.t = +b.dataset.t; S.play = false; if (S.place !== 'area' || !['over', 'map'].includes(S.view)) go('over'); syncUi(); changed(); }));
}
function syncUi() {
  press('#casePick', S.mode === 'alert' ? S.sc : ''); press('#sysPick', S.sys); press('#patPick', S.mode === 'search' ? S.pat : ''); press('#surPick', S.sig); press('#resPick', S.sig); press('#rateSeg', S.rate);
  press('#airPick', isM('ship') ? 'ship:' + S.ship : S.view === 'reply' ? 'reply:' + S.reply : '');
  $('#spSl').value = S.sp; setOut('#spOut', nm1(S.sp)); $('#swSl').value = S.sw; setOut('#swOut', nm1(S.sw)); $('#hSl').value = S.hours; setOut('#hOut', S.hours + ' h · radius ' + nm1(radiusAt(S.hours))); $('#szSl').value = S.size; setOut('#szOut', S.size + ' m'); $('#ftSl').value = S.ft; setOut('#ftOut', fmt(S.ft) + ' ft');
  for (const [id, k] of SWI) $(id).checked = k === 'heli' ? S.heli !== 'off' : !!S[k];
  setOut('#srTbl', [['Coverage factor C = W / S', String(+covC().toFixed(2))], ['Probability of detection, ideal', pct(podIdeal(covC()))], ['… normal conditions', pct(podNormal(covC()))], ['… after a second search', pct(podTwice(podNormal(covC()), 2))], [`Time for ${BOX.w} × ${BOX.h} NM at ${SRCH_KT} kt`, hmS(boxTime())]].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join(''));
  $('#spSl').disabled = ['sector', 'contour', 'home'].includes(S.pat); syncPlay(); syncSeg(); syncBar(); caseList(); if (LES) { LES.refresh(); lesAfter(); } changed();
}
function applyState() {
  if (S.nk !== !!S.night) { S.nk = !!S.night; applyTheme(); }
  buildSig(); setLabel(lbElt, ELTN[S.elt][0], ELTN[S.elt][1]); setLabel(lbDat, 'Datum', S.mode === 'datum' ? 'after ' + S.hours + ' h' : 'most probable position'); setLabel(lbRaft, 'Raft', S.mode === 'alert' ? 'waiting for help' : '');
  shadowNow();
}
function buildInfo() {
  const sp = [['INCERFA', '30 min after report or ETA'], ['ALERFA', '5 min after landing time'], ['DETRESFA', 'grave and imminent danger'], ['Beacon', '406 MHz alert · 121.5 MHz homing'], ['Expanding square', '1S 1S 2S 2S 3S 3S'], ['Sector', '9 equal legs · 120° right'], ['Coverage', 'C = W / S'], ['Survivors', 'V · X · N · Y · →'], ['Rescue units', 'LLL · LL · + + · XX · NN'], ['Symbols', 'at least 2.5 m long']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); dirty = true; }
let resAs = 0;
window.addEventListener('resize', () => { resize(); if (Math.abs(camera.aspect - resAs) > 0.15) { resAs = camera.aspect; if (!tw && !userCam) go(S.view, true); } });
let userCam = false;
function changed() { dirty = true; lastUi = 0; }

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function frameStep(dt, now) {
  SEA_T.value += dt * (isM('search') ? 2 : 1);
  if (inG()) satTick(dt); else if (inA()) areaTick(dt, now); else { siteTick(dt, now); SMK.tick(dt); }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, c = camPose(S.view); followCam(); camera.position.lerpVectors(tw.p0, c.p, e); controls.target.lerpVectors(tw.t0, c.t, e); camera.lookAt(controls.target); if (u >= 1) tw = null; }
  else { followCam(); controls.update(); }
  if (inA()) { const y = Math.max(0, hA(camera.position.x, camera.position.z)) + 0.02; if (camera.position.y < y) camera.position.y = y; const nr = clamp(Math.min(camera.position.y, camera.position.distanceTo(controls.target)) * 0.06, 0.003, 3); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); } }
  if (inS()) { const y = hS(camera.position.x, camera.position.z) + 0.6; if (camera.position.y < y) camera.position.y = y; }
  camera.updateMatrixWorld();
  if (now - lastUi > 150) {
    lastUi = now; const [t, h] = hud(); setOut('#hudT', t); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; } syncBar();
    if (LES && LES.current >= 0) lesAfter(); if (isM('alert')) caseList(); updCall();
  }
  renderer.render(scene, camera); updLabels();
}
function tick(now) { if (!tick.stop) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frameStep(dt, now); }

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; userCam = true; });
let tabNow = 'lessons';
buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => {
  const was = tabNow; tabNow = n; if (n === was) return; userCam = false;
  if (n !== 'practice') quizOff();
  if (n === 'practice') { if (!S.quiz) newQuestion(); }
  else if (n === 'lessons') { if (LES && LES.current >= 0) setupLesson(LES.current); else { Object.assign(S, BASE, { mode: 'alert', t: 0 }); applyState(); go('over', true); } }
  else if (n === 'alert') { if (!isM('alert') && S.place !== 'sat') { S.mode = 'alert'; S.t = 0; S.play = true; go('over'); } }
  else if (n === 'search') { S.night = false; if (!isM('search', 'datum')) { startSearch(S.pat); if (!S.tgt) newRaft(); } else if (S.place !== 'area') go('plan'); }
  else if (n === 'signals') { if (S.place !== 'site' && !isM('ship')) go('above'); }
  applyState(); syncUi();
}, onLayout: resize });
resize(); resAs = camera.aspect;
if (LES.current < 0) { Object.assign(S, BASE, { mode: 'alert' }); applyState(); go('over', true); }
syncUi();
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
