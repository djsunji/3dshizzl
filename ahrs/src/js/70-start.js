// Start: Kameras, Beschriftungen, Ansage, Menü, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0, camReset = true, PSIC = 0;
function setOut(id, v) { const e = $(id); if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }

/* ---------- Kameras: [Name, kurz, Ziel, Ort, Bildwinkel] im Raum der Szene ---------- */
const CAM = {
  fly: { behind: ['From behind', 'Behind', [0, 0.4, 0], [-17.5, 5.2, -5]], side: ['From the side', 'Side', [0, 0.9, 0], [1.5, 2.6, 19]], above: ['From above', 'Above', [0, 0, 0], [-10, 24, 0]], inside: ["Pilot's seat", 'Seat'] },
  chip: { over: ['Whole chip', 'Chip', [0, -0.4, 0.3], [0, 18.5, 15.5]], side: ['From the side', 'Side', [0, -0.4, 0], [3, 6.5, 21]], fingers: ['Fingers', 'Fingers', [-7.6, 0, 0.1], [-7.6, 6.2, 4.6]], ride: ['Ride along', 'Ride', [0, -0.4, 0.3], [0, 21, 11]] },
  acce: { over: ['From above', 'Above', [0, -0.8, 0], [0, 15.5, 17]], side: ['From the side', 'Side', [0, -1.0, 0], [0, 2.6, 23]] },
  disc: { over: ['From the side', 'Side', [0, 0, 0], [0, 11.5, 13]], above: ['From above', 'Above', [0, 0, 0], [0, 18.5, 0.02]], ride: ['On the turntable', 'Ride', [0, 0, 0], [0, 18.5, 0.02]] },
  gens: { over: ['All three', 'All', [-0.6, 0.35, 0], [0, 6, 20]], chip: ['The chip', 'Chip', [6.9, -0.75, 0.05], [6.7, 0.85, 2.9]] },
  box: { over: ['Whole box', 'Box', [1.6, 0, 0], [12, 10, 13]], gyros: ['The gyros', 'Gyros', [-3.2, 1.8, 0.2], [1.2, 6.4, 6.6]] },
  fan: { over: ['From the side', 'Side', [0, 0, 0], [0, 12, 11]], above: ['From above', 'Above', [0, 0, 0], [0, 17, 0.02]] },
  north: { over: ['From the side', 'Side', [0, 0, 0], [0, 19, 18]], above: ['From above', 'Above', [0, 0, 0], [0, 28, 0.02]] },
};
const phone = isPhone, still = matchMedia('(prefers-reduced-motion: reduce)');
let shX = 0, shY = 0, tw = null, camFix = false, viewK = '';
function buildViews() { const sg = $('#camSeg'); if (sg._k === S.mode) return; sg._k = S.mode; sg.innerHTML = Object.entries(CAM[S.mode]).map(([v, [w, s]]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); sg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v))); }
const rotY = (v, a) => v.applyAxisAngle(V(0, 1, 0), a), EYE = PD(-0.16, 1.9, -0.275);
function camPose(m, id) { if (m === 'fly' && id === 'inside') return { t: EYE.clone().add(V(0.6, -0.1, 0.06)), p: EYE.clone() }; const [, , t, p] = CAM[m][id], q = m === 'fly' && id === 'side' && SIM && SIM.D.gnd && SIM.o.ali === 'steel' ? [p[0], p[1], -p[2]] : p, a = Math.max(0.5, camera.aspect), wide = { north: 1.7, gens: 1.65, acce: 1.85, chip: id === 'fingers' ? 1 : 1.85, disc: 1.55, fan: 1.5, box: 1.55 }[m] || 1.25, f = Math.max(phone() ? 1.06 : 1, wide / a) * (m === 'fly' && id === 'above' && SIM && SIM.D.gnd ? 1.3 : 1), T_ = V(...t); return { t: T_, p: T_.clone().add(V(...q).sub(T_).multiplyScalar(f)) }; }
// Das Bild rückt neben die Karte oben rechts
function shiftView(dt) { const q = camFix ? [0.1, 0.02] : phone() ? [{ gens: 0.03, north: 0.04, acce: 0.05, chip: 0.1 }[S.mode] || 0.15, S.mode === 'north' || S.mode === 'gens' || S.mode === 'chip' || S.mode === 'acce' ? -0.1 : -0.02] : [0.1, S.mode === 'fly' ? 0 : S.mode === 'north' || S.mode === 'gens' ? -0.09 : -0.04], e = dt ? 1 - Math.exp(-dt / 0.25) : 1; shX += (q[0] - shX) * e; shY += (q[1] - shY) * e; const w = stage.clientWidth, h = stage.clientHeight; if (w && h) camera.setViewOffset(w, h, shX * w, shY * h, w, h); }
function go(id, hart) {
  const m = S.mode, k = m + id, seat = m === 'fly' && id === 'inside', cut = hart || !viewK || !viewK.startsWith(m) || seat || camFix || still.matches; S.view = id; viewK = k; camFix = seat; const c = camPose(m, id); if (m === 'fly' && !seat) { rotY(c.p, -PSIC); rotY(c.t, -PSIC); } if (m === 'disc' && id === 'ride') rideA = 0; if (m === 'chip' && (id === 'ride' || id === 'fingers')) { rotY(c.p, -CS.a); rotY(c.t, -CS.a); }
  const d = c.p.distanceTo(c.t); controls.minDistance = seat ? 0.05 : d * 0.2; controls.maxDistance = seat ? 1.4 : d * 2.6; camera.fov = seat ? 58 : 40; camera.near = seat ? 0.03 : m === 'fly' ? 0.4 : 0.1; camera.updateProjectionMatrix(); setPx(); uiDirty = true; if (PILOT) PILOT.visible = !seat; syncUi();
  if (cut) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; shiftView(0); return; } tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 900 };
}
function turnCam(d) { if (Math.abs(d) < 1e-7) return; rotY(camera.position, -d); rotY(controls.target, -d); if (tw) [tw.p0, tw.t0, tw.p1, tw.t1].forEach(v => rotY(v, -d)); }

/* ---------- Aufstellen ---------- */
let rideA = 0;
function placeAll(now, dt, d) {
  if (S.mode === 'fly') {
    const s = SIM; if (camReset) { if (!camFix) turnCam(s.psi - PSIC); PSIC = s.psi; camReset = false; } if (!s.D.gnd) { let e = s.psi - PSIC; e *= 1 - Math.exp(-dt * S.slow / 0.5); PSIC += e; if (!camFix) turnCam(e); } placeFly(s, dt); ACP.updateMatrixWorld(true); return;
  }
  camReset = false; if (S.mode === 'chip') { const a = CS.a; runChip(d); if (S.view === 'ride' || S.view === 'fingers') turnCam(CS.a - a); } else if (S.mode === 'acce') runAcce(dt); else if (S.mode === 'disc') { runDisc(d); if (S.view === 'ride') { turnCam(DS.a - rideA); rideA = DS.a; } } else if (S.mode === 'gens') runGens(dt, now); else if (S.mode === 'box') runBox(d); else if (S.mode === 'fan') { runFan(); if (fanMin >= AH.FANT && S.play) { S.play = false; S.done = true; syncUi(); } } else if (S.mode === 'north') runNorth();
}

/* ---------- Beschriftungen ---------- */
const at = (o, x, y, z) => () => o.localToWorld(V(x, y, z)), md = (m, f) => () => S.mode === m && (!f || f()), out = () => S.view !== 'inside';
label('Shown attitude', '', KC.shown, () => { const p = V(-4.6, 1.5, 0); return GHO.localToWorld(p); }, md('fly', () => GHO.visible && ghA > 0.5 && out()), 2);
label('Real up', '', '#ffffff', () => senkSpitze(aReal), md('fly', () => aReal.visible && out()), 2); label('Up as felt', '', KC.acc, () => aAcc.localToWorld(V(0, aAcc.userData.hd.position.y * 0.55, 0)), md('fly', () => aAcc.visible && out()), 1);
const xr = md('fly', () => S.xray && out()), uL = (n, k, c, p) => label(n, '', c, () => ACP.localToWorld(UP[k].clone().add(V(0, 0.15, 0))), xr, p); uL('AHRS', 'ahrs', KC.shown, 1); uL('Magnetometer', 'mag', KC.mag, 2); uL('GPS antenna', 'gps', KC.gps, 3); uL('Air data computer', 'air', KC.air, 4); uL('Display', 'pfd', '#8c9cab', 5); label('Pitot tube', '', KC.air, () => ACP.localToWorld(UP.pitot.clone()), xr, 6);
label('Tug', '', '#f2b51d', at(TUG, 0, 1.6, 0), md('fly', () => SIM.D.gnd && TUG.visible), 2); label('Truck', '', '#1d6fe0', at(TRK, 0, 3.1, 0), md('fly', () => SIM.D.gnd && TRK.visible && Math.abs(TRK.position.x) < 25), 2);
const R0 = RES[0], R1_ = RES[1], ov = f => md('chip', () => S.view !== 'fingers' && (!f || f())); label('Moving mass', '', '#4f9bec', at(R0.Q, 0, 0.3, 0.6), ov(), 2); label('Sense frame', '', '#efb540', at(R1_.F, 0, 0.3, 3.0), ov(), 3); label('Drive combs', '', '#8d99aa', at(R1_.g, 1.6, 0.4, -1.2), ov(), 4); label('Coriolis force', '', KC.cor, () => { const a = R0.cA.visible ? R0.cA : R1_.cA; return senkSpitze(a); }, ov(() => R0.cA.visible && Math.abs(CS.rate) > 5), 1);
label('Fixed fingers', '', '#e0483f', at(R0.g, -3.75, 0.25, -2.38), md('chip', () => S.view === 'fingers'), 2); label('Moving fingers', '', '#efb540', at(R0.F, -2.85, 0.25, 2.0), md('chip', () => S.view === 'fingers'), 2);
label('Tilted', 'at rest', KC.acc, at(ADV[0].o, 0, 1.5, -3.2), md('acce'), 1); label('Accelerating', 'level', '#2f8bff', at(ADV[1].o, 0, 1.5, -3.6), md('acce'), 1);
label('Ball', '', '#ffd23f', () => PK.position.clone().add(V(0, 0.4, 0)), md('disc'), 2);
label('Spinning gyro', '', '#c99a45', at(GENS, -6.6, 4.5, 0), md('gens', () => S.view === 'over'), 1); label('Ring laser gyro', '', '#ff3040', at(GENS, 0.4, 1.0, -1.5), md('gens', () => S.view === 'over'), 1); label('MEMS gyro', '', '#273142', at(GENS, 6.6, -0.4, 0), md('gens'), 1); label('1 euro coin', '', '#c99a45', at(GENS, 7.55, -0.7, 0.3), md('gens', () => S.view === 'chip'), 3);
for (const [k, n] of [['roll', 'Roll gyro'], ['pitch', 'Pitch gyro'], ['yaw', 'Yaw gyro']]) label(n, '', BX.g[k].userData.c, () => BX.g[k].localToWorld(V(0, k === 'yaw' ? 0.1 : 0.5, 0)), md('box', () => S.ax === k), 1); label('Computer', '', '#5a6b80', at(BXG, 1.6, -0.6, -0.6), md('box'), 3); label('Magnetometer', 'far away in the wing', KC.mag, at(BX.mg, 0, 0.6, 0), md('box', () => S.view === 'over'), 4); label('Accelerometer', '', '#c99a45', at(BXG, -0.94, 1.1, 0.72), md('box', () => S.view === 'gyros'), 4);
NG.forEach((q, i) => label(['Laser gyro', 'Better MEMS', 'MEMS gyro'][i], '', KC.cor, at(q.g, 0, 0.2, 4.0), md('north'), 1));

/* ---------- Ansage oben links ---------- */
const callEl = $('#call'); let callT = 0;
function callOf() {
  const s = SIM; if (S.mode !== 'fly') { if (S.mode === 'chip' && S.push) return ['amber', 'Chip', 'Pushed sideways']; return null; }
  if (S.dual) { const d = Math.abs(s.F.e.ph - s.F2.e.ph) / DEG; return d > 6 ? ['amber', 'Comparator', 'Two horizons disagree'] : null; }
  if (s.D.gnd) { if (s.phase < 1) return s.o.ali === 'tow' && s.t > AH.TOW.a ? ['red', 'Aligning', 'The aircraft is being moved!'] : ['blue', 'Aligning', 'Measuring the gyros: keep still']; if (s.phase < 2) return s.o.ali === 'steel' && s.t > 18 ? ['amber', 'Aligning', 'Steel near the magnetometer'] : ['blue', 'Aligning', `Finding heading, ${Math.max(0, Math.ceil(60 - s.t))} s`]; return Math.abs(s.rate) > 0.05 ? ['red', 'Aligned wrongly', 'Heading runs away: align again'] : ['green', 'Ready', 'Heading is steady']; }
  if (s.o.src !== 'full') return ['blue', 'Uses', AH.SRC[s.o.src]]; if (s.inv === 2) return ['amber', 'Realigning', `Wings level, ${Math.max(0, Math.ceil(AH.REAL - s.al))} s`]; if (s.inv) return ['red', s.md.k === 'dead' ? 'Sensor failure' : 'Invalid', 'Red X: fly the standby horizon']; if (s.md.k === 'coast') return ['amber', 'Gyros alone', `Red X in ${Math.max(0, Math.ceil(AH.COAST - s.coast))} s`]; if (s.md.k !== 'norm') return ['amber', 'AHRS', s.md.n]; return ['green', 'AHRS', 'All inputs good'];
}
function updCall(now) { const k = callOf(), key = k ? k.join('|') : ''; if (callEl._k === key || now - callT < 300 && callEl._k) return; callT = now; callEl._k = key; callEl.className = k ? 'on ' + k[0] : ''; callEl.innerHTML = k ? `<small>${k[1]}</small><b>${k[2]}</b>` : ''; }

/* ---------- Menü ---------- */
const btn = (c, n, s) => `<button type="button" data-c="${c}">${n}${s ? `<small>${s}</small>` : ''}</button>`, seg2 = (t, L) => `<h3 class="ar-h3">${t}</h3><div class="ar-seg sm" role="group" aria-label="${t}">${L.map(([c, n]) => btn(c, n)).join('')}</div>`;
$('#labPick').innerHTML = [['chip:rate,30', 'Gyro chip', 'Two swinging masses'], ['acce:0.2', 'Accelerometer', 'Tilt or acceleration?'], ['disc:groove,40', 'Turntable', 'Coriolis force'], ['gens:', 'Three generations', 'Rotor, laser, MEMS'], ['box:roll', 'AHRS box', 'Three axes'], ['fan:both', 'Drift', '48 gyros, one hour'], ['north:47', 'Finding north', 'By the rotation of the Earth']].map(([c, n, s], i) => `<button type="button" data-l="${c}"${i === 6 ? ' class="wide"' : ''}>${n}<small>${s}</small></button>`).join('');
$$('#labPick [data-l]').forEach(b => b.addEventListener('click', () => act(b.dataset.l)));
const rng = (id, n, a, b, st, v, f) => `<div class="rng"><label for="${id}"><span>${n}</span><output id="o_${id}">${f(v)}</output></label><input type="range" id="${id}" min="${a}" max="${b}" step="${st}" value="${v}"></div>`;
const RF = { rate: ['Turn rate', -60, 60, 5, v => v ? Math.abs(v) + '°/s ' + (v > 0 ? 'right' : 'left') : 'not turning'], ag: ['Tilt or acceleration', 0, 0.4, 0.01, v => v.toFixed(2) + ' g'], w: ['Turntable', -90, 90, 5, v => v ? Math.abs(v) + '°/s ' + (v > 0 ? 'right' : 'left') : 'not turning'], lat: ['Latitude', 0, 80, 1, v => v + '°'] };
const LCT = { chip: () => 'rate', acce: () => 'ag', disc: () => 'w', north: () => 'lat' }; let ctlK = '';
function labCtl() {
  const m = S.mode, h = $('#labCtl'); if (m === 'fly') { h.innerHTML = ''; ctlK = ''; return; } if (ctlK !== m) {
    ctlK = m; let t = ''; const k = LCT[m] && LCT[m](); if (k) t += rng('r_' + k, RF[k][0], RF[k][1], RF[k][2], RF[k][3], S[k], RF[k][4]);
    t += { chip: seg2('Push from outside', [['chip:push,0', 'None'], ['chip:push,2', 'Shocks'], ['chip:push,1', 'Steady']]) + '<p class="note">Turning moves the yellow frames in opposite directions, a push moves both the same way.</p>', acce: '<p class="note">Both sensors give the same signal at any setting. Only knowing the real acceleration separates the two cases.</p>', disc: seg2('Ball', [['dk:free', 'Free'], ['dk:groove', 'In a groove']]) + '<p class="note">Green: path seen from the room. Pink: path on the table. Orange: push of the groove.</p>', gens: '<p class="note">All three at the same scale. The chip needs no bearings and no high voltage.</p>', box: seg2('Shake about', [['box:roll', 'Roll'], ['box:pitch', 'Pitch'], ['box:yaw', 'Yaw']]), fan: `<div class="pick">${Object.entries(AH.FKIND).map(([q, v], i) => `<button type="button" data-c="fan:${q}"${i === 4 ? ' class="wide"' : ''}>${v.n}</button>`).join('')}</div><p class="note">White line: average. Pink: every single gyro.</p>`, north: '<p class="note">Error = arcsin (drift ÷ level part of the Earth rate). Near the pole even good gyros get worse.</p>' }[m] || ''; h.innerHTML = t;
    h.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => { const c = b.dataset.c; act(c.startsWith('dk:') ? `disc:${c.slice(3)},${S.w}` : c); })); if (k) $('#r_' + k).addEventListener('input', e => { S[k] = +e.target.value; if (k === 'w' && DS.t > 4) DS.t = 0; $('#o_r_' + k).textContent = RF[k][4](S[k]); uiDirty = true; });
  }
  const k = LCT[m] && LCT[m](); if (k) { const e = $('#r_' + k); if (document.activeElement !== e) e.value = S[k]; $('#o_r_' + k).textContent = RF[k][4](S[k]); } h.querySelectorAll('[data-c]').forEach(b => { const c = b.dataset.c; b.setAttribute('aria-pressed', c.startsWith('dk:') ? S.dk === c.slice(3) : lesActive(c)); });
}
$('#scnPick').innerHTML = [['weave', 'Gentle turns', 'Switch inputs off'], ['turn', 'Full turn', '30° of bank'], ['accel', 'Take-off run', '0.2 g forward'], ['bumps', 'Turbulence', 'Gusts'], ['hour', 'One hour straight', 'Shown in one minute'], ['align', 'Switching on', 'On the apron']].map(([k, n, s]) => `<button type="button" data-s="${k}">${n}<small>${s}</small></button>`).join('');
$$('#scnPick [data-s]').forEach(b => b.addEventListener('click', () => { S.dual = 0; const k = b.dataset.s; act(k === 'align' ? 'ali:' + S.ali : `scn:${k},${S.src}`); go(k === 'accel' || k === 'align' ? 'side' : S.view === 'side' ? 'behind' : S.view); }));
let flyK = '';
function flyCtl() {
  const h = $('#flyCtl'), k = S.scn === 'align' ? 'a' : S.scn === 'weave' ? 'w' : 'f'; if (flyK !== k) {
    flyK = k; let t = ''; if (k === 'a') t = seg2('While aligning', [['ali:still', 'Still'], ['ali:tow', 'Towed'], ['ali:steel', 'Truck beside']]); else { t = `<h3 class="ar-h3">Attitude from</h3><div class="pick">${Object.entries(AH.SRC).map(([q, n]) => `<button type="button" data-src="${q}">${n}</button>`).join('')}</div>` + seg2('Gyros', [['g:laser', 'Laser'], ['g:ahrs', 'AHRS'], ['g:phone', 'Phone']]); if (k === 'w') t += `<h3 class="ar-h3">Inputs</h3><div class="inp">${Object.entries(INN).map(([q, n]) => `<button type="button" data-inp="${q}">${n}</button>`).join('')}</div><button type="button" class="btn wide" data-dual="1">Two AHRS, one drifts</button>`; }
    t += '<label class="opt"><span><b>Look inside</b><small>Glass aircraft with the units</small></span><input type="checkbox" class="ar-sw" data-tg="xray"></label><label class="opt"><span><b>Which way is up?</b><small>White: real. Yellow: felt</small></span><input type="checkbox" class="ar-sw" data-tg="up"></label>'; h.innerHTML = t;
    h.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => { const c = b.dataset.c; act(c.startsWith('g:') ? 'grade:' + c.slice(2) : c); })); h.querySelectorAll('[data-src]').forEach(b => b.addEventListener('click', () => act(`scn:${S.scn},${b.dataset.src}`))); h.querySelectorAll('[data-tg]').forEach(b => b.addEventListener('change', () => { S[b.dataset.tg] = +b.checked; syncUi(); }));
    h.querySelectorAll('[data-inp]').forEach(b => b.addEventListener('click', () => { const L = S.out.split(',').filter(Boolean), q = b.dataset.inp; act('inp:' + (L.includes(q) ? L.filter(x => x !== q) : [...L, q]).join(',')); })); h.querySelectorAll('[data-dual]').forEach(b => b.addEventListener('click', () => act('dual:' + (S.dual ? 0 : 1))));
  }
  const pr = (b, v) => b.setAttribute('aria-pressed', !!v); h.querySelectorAll('[data-c]').forEach(b => { const c = b.dataset.c; pr(b, c.startsWith('g:') ? S.grade === c.slice(2) : lesActive(c)); }); h.querySelectorAll('[data-src]').forEach(b => pr(b, S.src === b.dataset.src && !S.dual)); h.querySelectorAll('[data-tg]').forEach(b => { b.checked = !!S[b.dataset.tg]; }); h.querySelectorAll('[data-inp]').forEach(b => pr(b, inpOf()[b.dataset.inp])); h.querySelectorAll('[data-dual]').forEach(b => pr(b, S.dual));
}
$('#qSeg').innerHTML = [['ph', 'Bank'], ['th', 'Pitch'], ['ps', 'Heading']].map(([k, n]) => `<button type="button" data-q="${k}">${n}</button>`).join(''); $$('#qSeg [data-q]').forEach(b => b.addEventListener('click', () => { S.q = b.dataset.q; syncUi(); }));
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.done) { S.done = false; replay(); return; } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.done = false; replay(); }); $('#slowBtn').addEventListener('click', () => { S.slow = S.slow === 1 ? 0.5 : S.slow === 0.5 ? 4 : 1; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  if (!SIM) return; const press = (sel, k, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[k]) === String(v))); buildViews(); press('#camSeg [data-v]', 'v', S.view); press('#scnPick [data-s]', 's', S.mode === 'fly' ? S.scn : ''); press('#qSeg [data-q]', 'q', S.q); $$('#labPick [data-l]').forEach(b => b.setAttribute('aria-pressed', b.dataset.l.split(':')[0] === S.mode));
  if (S.done && S.play) S.done = false; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#slowBtn').textContent = S.slow === 0.5 ? '½×' : S.slow + '×'; $('#slowBtn').setAttribute('aria-pressed', S.slow !== 1); $('#tOut').style.display = S.mode === 'fly' ? '' : 'none';
  labCtl(); flyCtl(); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
$('#specs').innerHTML = [['7 × 7 × 3 mm', 'Package of a well-known MEMS gyro'], ['2–10 kHz', 'Typical drive frequency'], ['15°/h', 'Rotation of the Earth'], ['about 10°/h', 'Drift of a MEMS gyro in an AHRS'], ['0.01°/h', 'Drift of a laser gyro in an IRS'], ['6° / 5° / 10°', 'Comparator limits: bank, pitch, heading (G1000)']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Grösse ---------- */
function setPx() { const h = stage.clientHeight || 1; PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); setPx(); if (Math.abs(a0 - camera.aspect) > 0.15 && SIM) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize); new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());

/* ---------- Bildschleife ---------- */
// Im Cockpit rechnet die Kamera im Rahmen des Flugzeugs; nur zum Zeichnen wird sie in die Welt gestellt
function camIn(fn) { if (!camFix) return fn(); const p = camera.position.clone(), q = camera.quaternion.clone(); camera.position.applyMatrix4(ACP.matrixWorld); camera.quaternion.premultiply(ACP.quaternion); camera.updateMatrixWorld(true); const r = fn(); camera.position.copy(p); camera.quaternion.copy(q); camera.updateMatrixWorld(true); return r; }
let last = performance.now(), lastUi = 0;
function frame(now, dt) {
  const d = advance(dt); placeAll(now, dt, d);
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  if (!camFix) { const y = S.mode === 'fly' ? 1.2 - WPOS.y : FLOOR[S.mode] + 0.3; if (camera.position.y < y) camera.position.y = y; } shiftView(dt);
  if (now - lastUi > 60 || uiDirty) { lastUi = now; uiDirty = false; drawKarte(); setOut('#tOut', SIM ? zeit(SIM.t) : ''); }
  if (now - lastPanel > 200) { lastPanel = now; if (!$('[data-panel=fly]').hidden && S.mode === 'fly') drawChart($('#flyCv'), SIM); }
  camIn(() => { renderer.render(scene, camera); updLabels(); }); updCall(now);
}
function tick(now) { if (!window.AHRS_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Los ---------- */
neu(); applyTheme(); setMode('fly'); buildLessons();
function onTab(n) { if (!SIM) return; if (n === 'gyro' && S.mode === 'fly') act('chip:rate,30|chip:push,0'); else if (n === 'fly' && S.mode !== 'fly') { S.slow = 1; act('scn:weave,full|view:behind'); } else if (n === 'practice' && !PR.q) newQ(); syncUi(); }
Rahmen.init({ onTab, onLayout: resize }); resize(); go('behind', true); syncUi();
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
