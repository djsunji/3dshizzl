// Start: Ablauf je Übung, Köpfe stellen, Kameras, Werte oben rechts, Menüs, hell/dunkel, Grösse, Bildschleife.
/* ---------- Rechnung zum Bild ---------- */
const CMPO = ['r44', 'h300', 'uh60', 'h125', 'h145'];                                 // Reihenfolge im Vergleich: vom Gelenk zum biegsamen Bauteil
const RATES = [40, 20, 10, 4];
const AMP = { h300: [7, 8], r44: [6, 0], h125: [5, 3], h145: [5, 3], uh60: [6, 9] };       // grösste Ausschläge der Vorführung, Grad (Schlagen, Schwenken)
let ROTO = newRot(HD.h300), RESO = null, RH = [], U0 = null, STEADY = null, uKey = '', DT = 0, hold = 0, OM0 = 0, XF = 0, altY = 0, W0 = ruhe(HD.h300), callMsg = null, callT = 0, nrS = 100, DROOP = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4600); }
const STICK = { none: [0, 0], fwd: [-1, 0], aft: [1, 0], right: [0, -1], left: [0, 1] };
/* Steuerung für die Rechnung: neu nur, wenn sich etwas geändert hat */
function control() {
  const H = HX(), key = [S.head, S.mode, S.nr, S.mk, S.g, S.kt, S.trim, S.stick].join(); if (key === uKey) return; const neu = !uKey.startsWith(S.head + ',' + S.mode); uKey = key;
  const cr = S.mode === 'cruise', nr = ['hover', 'cruise'].includes(S.mode) ? S.nr / 100 : 1, u = { mass: H.m * S.mk, g: S.mode === 'reso' ? 0.15 : S.mode === 'free' || S.mode === 'hover' ? S.g : 1, nr, v: cr ? S.kt * KTM : 0, tc: 0, ts: 0, free: false }; u.c = colOf(H, u);
  const d = 3 * RAD; if (cr) { if (S.trim) [u.tc, u.ts] = cycFor(H, u, -1.5 * RAD, 0); } else if (S.mode === 'stick' || S.mode === 'free') { const s = STICK[S.stick], q = Object.assign({}, u, { g: 1, c: null }); if (S.stick !== 'none') [u.tc, u.ts] = cycFor(H, q, s[0] * d, s[1] * d); }
  U0 = u; STEADY = ['cruise', 'stick', 'hover'].includes(S.mode) ? steady(H, u, u.tc, u.ts) : null; if (ROTO.H !== H || neu) restart(); dirty = true;
}
function restart() {
  const H = HX(), ps = ROTO.H === H ? ROTO.psi : 0.6; ROTO = newRot(H); ROTO.psi = ps; ROTO.tt = 0; hold = 0; RH = []; RESO = null; CGS.length = 0; const q = Object.assign({}, U0, S.mode === 'free' ? { tc: 0, ts: 0 } : {}); settle(ROTO, q, 16); ROTO.ph = ROTO.th = ROTO.p = ROTO.q = 0; if (S.mode === 'reso') { RESO = newRes(H); RESO.psi = ps; RESO.nrT = 1; RESO.hit = 0; }
}
function advance(dt) {
  control(); DT += dt; const H = HX(), sl = dt / S.rate; if (S.cmp || S.mode === 'move') return; if (S.mode === 'cruise') XF += sl * S.kt * KTM;
  if (S.mode === 'start') { nrS += clamp(S.nr - nrS, -28 * dt, 28 * dt); ROTO.psi += H.om * nrS / 100 * sl; return; }
  if (S.mode === 'reso') { const r = RESO; if (!r.hit && r.t > 0.25) { r.hit = 1; hitRes(r); say('amber', 'Hard touch on one side', 'The fuselage starts to rock', 3200); } stepRes(r, { damp: S.dampOk ? 1 : 0.05, nr: r.nrT }, sl); RH.push([r.t, r.amp]);
    if (r.hit === 1 && !S.dampOk && r.amp > 0.05 && H.nz) { r.hit = 2; say('red', 'Ground resonance', 'Lift off, or shut down', 5000); } if (r.hit === 1 && r.t > 2 && r.amp < 0.006) { r.hit = 3; say('green', 'The rocking dies out', H.nz ? 'The dampers take the energy' : 'No lead-lag hinge, no resonance', 4200); } if (r.hit === 2 && r.amp < 0.012) { r.hit = 3; say('green', r.air ? 'Safe in the air' : 'Rotor slowed down', r.air ? 'No ground contact, no resonance' : 'The rocking has stopped', 4200); } return; }
  if (S.mode === 'free') { const u = Object.assign({}, U0, { free: true }); ROTO.tt += sl; if (ROTO.tt < 0.1) u.tc = u.ts = 0; if (ROTO.tt > 1.5 || Math.hypot(ROTO.ph, ROTO.th) > 45 * RAD) { hold += dt; if (hold > 2.6) restart(); return; } stepRot(ROTO, u, sl); return; }
  stepRot(ROTO, U0, sl);
}
/* Stellung der Blätter für das Bild */
function posen(H, k) {
  const n = H.N, w = { psi: ROTO.psi, b: [], z: [], th: [], t0: 0.12, tc: 0, ts: 0, droop: 0 }, ex = S.ex, m = S.cmp ? 'move' : S.mode;
  if (m === 'move') {
    // tilt: Rotorebene 5° nach vorn geneigt, der Rotor dreht langsam; cor: Schlagen mit Coriolis: oben eilt das Blatt vor, unten fällt es zurück
    const a = AMP[k], s = 2 * PI * 0.32 * DT, on = x => S.mot === x || S.mot === 'all', cor = S.mot === 'cor', tl = S.mot === 'tilt', F = on('flap') || cor, P = on('pitch'), c0 = (tl || F ? 3 : 1.5) * RAD;
    w.psi = PSI0(H) + (tl ? DT * 0.9 : 0); w.t0 = 0.13 + (P ? 0.16 * Math.sin(s * (S.mot === 'all' ? 0.8 : 1)) : 0); if (tl) w.ts = -5 * RAD;
    for (let i = 0; i < n; i++) {
      const p = w.psi + i * TAU / n, u = s + i * 2.2, f = n === 2 ? (i ? -1 : 1) * Math.sin(s) : Math.sin(u);
      w.b[i] = c0 + (F ? a[0] * RAD * f : 0) + (tl ? 5 * RAD * Math.cos(p) : 0); w.z[i] = cor ? a[1] * RAD * Math.cos(u) : on('lag') ? a[1] * RAD * Math.sin(S.mot === 'all' ? s * 1.25 + i * 2.2 : u) : 0; w.th[i] = w.t0 + w.ts * Math.sin(p);
    }
    return w;
  }
  if (m === 'start') { const nr = nrS / 100, b = droopOf(H, nr); w.t0 = 0.03; w.droop = clamp(1 - nr * 2.6, 0, 1); for (let i = 0; i < n; i++) { w.b[i] = b * ex; w.z[i] = 0; w.th[i] = 0.03; } return w; }
  if (m === 'reso') { const r = RESO; w.psi = r.psi; for (let i = 0; i < n; i++) { w.b[i] = 0.02; w.z[i] = H.nz ? r.z[i] : 0; w.th[i] = 0.05; } w.t0 = 0.05; return w; }
  const c = U0.c, fr = S.mode === 'free' && ROTO.tt < 0.1; w.t0 = c.th0; w.tc = fr ? 0 : U0.tc; w.ts = fr ? 0 : U0.ts; for (let i = 0; i < n; i++) { const p = psiOf(ROTO, i); w.b[i] = betaOf(ROTO, i) * ex; w.z[i] = ROTO.z[i] * ex; w.th[i] = c.th0 + w.tc * Math.cos(p) + w.ts * Math.sin(p); }
  return w;
}
// Standbild der Gelenkvorführung: Blatt 1 zeigt nach rechts vorn zur Kamera
const PSI0 = H => { const r = (!S.cmp ? -32 : H.N === 2 ? -22 : -78) * DEG; return H.dir > 0 ? r - PI : PI - r; };
/* ---------- Bild stellen ---------- */
const HC = V(0, 0, 0), CMPX = {}; let cmpRows = 1;
function reihen() { cmpRows = stage.clientWidth / Math.max(1, stage.clientHeight) < 1.25 ? 2 : 1; if (S.solo) { CMPX[S.solo] = [0, 0, 2]; return; } const s = { r44: 1.75, h300: 1.75, uh60: 2.5, h125: 2.1, h145: 2.3 }, R = cmpRows === 1 ? [CMPO] : [['r44', 'h300'], ['uh60', 'h125', 'h145']]; R.forEach((L, j) => { const W = L.reduce((a, k) => a + s[k], 0); let x = -W / 2; for (const k of L) { CMPX[k] = [x + s[k] / 2, j === 0 && cmpRows === 2 ? 2.5 : 0, s[k]]; x += s[k]; } }); }
const CMPH = 2.2, CMPZ = 24;
function placeAll() {
  const list = S.cmp ? S.solo ? [S.solo] : CMPO : [S.head]; for (const k in KOPFE) if (!list.includes(k)) KOPFE[k].g.visible = false; for (const k in STAND) STAND[k].visible = S.cmp;
  for (const k of list) {
    const o = makeKopf(k), H = o.H; o.g.visible = true; const w = posen(H, k);
    if (S.cmp) { o.g.position.set(CMPX[k][0], CMPH - o.G.hub, CMPZ + CMPX[k][1]); o.kipp.rotation.set(0, 0, 0); o.kipp.position.set(0, 0, 0); o.M.ROOT.position.set(0, 0, 0); const st = standFuer(k, CMPH); st.position.set(CMPX[k][0], 0, CMPZ + CMPX[k][1]); st.visible = true; nurKopf(o, true); schneiden(o, { uh60: 1.18, h145: 1.12, h125: 1.0, r44: 0.8, h300: 0.8 }[k]); durchsicht(o, S.see); }
    else {
      const m = S.mode, y = { move: 0, start: 0, hover: 1.5, stick: 1.5, cruise: 160, free: 60, reso: RESO && RESO.air ? 0.8 : 0 }[m]; altY += (y - altY) * (Math.abs(y - altY) > 10 || !S.play ? 1 : 0.06); const cg = o.G.hub - H.h; let ph = m === 'free' ? ROTO.ph : 0, th = m === 'free' ? ROTO.th : m === 'cruise' ? -clamp(S.kt / 100, 0, 1.4) * 2.2 * RAD : 0; if (m === 'reso') { ph = clamp(RESO.x / 2.6, -0.14, 0.14); }
      const gr = m === 'reso' ? 0 : cg; o.g.position.set(m === 'cruise' ? ((XF + 500) % 3200) - 500 : 0, altY, 0); o.kipp.position.set(0, gr, 0); o.kipp.rotation.set(ph, 0, th, 'YZX'); o.M.ROOT.position.set(0, -gr, 0); nurKopf(o, false); schneiden(o, S.cut ? o.G.s * 2.9 : 0); durchsicht(o, S.see); o.M.heck(w.psi - PSI0(H)); o.M.lights(performance.now() / 1000, true);
      W0 = w;
    }
    o.g.updateMatrixWorld(true); stellen(o, w); o.g.updateMatrixWorld(true);
  }
  const o = KOPFE[S.cmp ? list[0] : S.head]; if (S.cmp) HC.set(0, CMPH, CMPZ + (cmpRows === 2 && !S.solo ? 1.1 : 0)); else nabe(o, HC); zeichenStep(o);
}
function zeichenStep(o) {
  const H = o.H, w = W0, hub = !S.cmp, m = S.mode; NG.visible = hub; if (hub) { NG.position.copy(HC); o.M.ROOT.getWorldQuaternion(NG.quaternion); NG.quaternion.multiply(_qa.setFromAxisAngle(_na.set(0, 0, 1), o.G.tilt)); NG.updateMatrixWorld(true); }
  const rg = hub && S.rings && ['disc', 'heli'].includes(S.view); EB.visible = BAHN.visible = FLA.visible = rg; if (rg) ringe(H.R, ROTO.b0 * S.ex, ROTO.A * S.ex, ROTO.B * S.ex);
  const pg = hub && m === 'stick' && S.stick !== 'none' && S.phase && ['disc', 'heli'].includes(S.view); PG.visible = pg; if (pg) { const a = Math.hypot(U0.tc, U0.ts), pp = Math.atan2(U0.ts, U0.tc), pf = Math.atan2(STEADY.bs, STEADY.bc); phase(H, H.R, pp, pf, ROTO.b0 * S.ex, Math.hypot(ROTO.A, ROTO.B) * S.ex); setLabel(lbP, 'Phase lag ' + Math.round(PG.userData.d / DEG) + '°', 'angle from cause to effect'); }
  KG.visible = hub && S.forces && ['disc', 'heli'].includes(S.view) && m !== 'move'; if (KG.visible) { const p = w.psi; kraefte(o, p, -Math.cos(p), H.dir * Math.sin(p), Math.max(0.02, w.b[0]), S.g * S.mk, m === 'hover' ? S.nr / 100 : 1); }
  CGP.visible = hub && m === 'reso' && !!RESO; if (!CGP.visible) CGL.visible = false; if (CGP.visible && S.play) schwerpunkt(H, w.psi, w.z);
  FAHRT.visible = hub && m === 'cruise' && S.kt > 5 && ['disc', 'heli'].includes(S.view); if (FAHRT.visible) FAHRT.set(_k1.copy(HC).add(_k2.set(H.R * 1.12, 0, 0)), _k2.set(1, 0, 0), 1 + S.kt / 45 * H.R / 5);
  if (hub) { const A = achsenFuer(o), near = nah(); for (const k in A) for (const g of A[k]) g.visible = S.axes && near && motOn(k) && m === 'move'; } for (const k in KOPFE) if ((!hub || k !== S.head) && KOPFE[k].ax) for (const q in KOPFE[k].ax) KOPFE[k].ax[q].forEach(g => { g.visible = false; });
}

/* ---------- Kameras ---------- */
const VIEWS = [['head', 'Rotor head', 'Head'], ['side', 'Side', 'Side'], ['top', 'Top', 'Top'], ['blade', 'On the blade', 'Blade'], ['disc', 'Rotor disc', 'Disc'], ['heli', 'Helicopter', 'All']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
const phone = () => matchMedia('(max-width:820px)').matches, fest = v => v === 'blade' && !S.cmp;
const FOV = 38, tanF = Math.tan(FOV * DEG / 2);
function camPose(id) {
  const as = Math.max(0.5, camera.aspect), fit = r => r / (tanF * clamp(as, 0.6, 1.5)), t = HC.clone(), at = (d, r, dy, dx) => ({ t: t.clone().add(V(dx || 0, dy || 0, 0)), p: t.clone().add(V(dx || 0, dy || 0, 0)).add(d.normalize().multiplyScalar(fit(r))) });
  if (S.cmp) { const b = S.solo ? { uh60: 1.75, h145: 1.65, h125: 1.5 }[S.solo] || 1.15 : cmpRows === 1 ? 5.2 : 3.5; if (id === 'top') return at(V(0, 1, 0.02), b * 1.02, 0); if (id === 'side') return at(V(0, 0.03, 1), b, -0.3); return at(V(0, cmpRows === 1 ? 0.36 : 0.62, 1), b, S.solo ? -0.12 : cmpRows === 1 ? -0.1 : 0); }
  const s = GEO[S.head].s, R = HX().R, h = HX();
  if (id === 'head') return at(V(0.62, 0.62, 0.95), s * (S.axes ? 1.75 : 1.35), -s * 0.08, s * (S.axes ? 0.45 : 0.22)); if (id === 'side') return at(V(0.02, 0.06, 1), s * (S.axes ? 1.8 : 1.4), -s * 0.12, s * (S.axes ? 0.48 : 0.1)); if (id === 'top') return at(V(-0.05, 1, 0.12), s * (S.axes ? 2 : 1.5), 0, s * (S.axes ? 0.62 : 0.15));
  if (id === 'blade') { const a = rotOf(h, W0.psi, 0), c = Math.cos(a), q = -Math.sin(a), f = V(c, 0, q), n = V(-q, 0, c).multiplyScalar(-h.dir), k = as < 1 ? 1.35 : 1; return { t: t.clone().addScaledVector(f, s * 1.6), p: t.clone().addScaledVector(f, -s * 2.0 * k).addScaledVector(n, -s * 1.1 * k).add(V(0, s * 1.15 * k, 0)), q: true }; }
  if (id === 'disc') return S.mode === 'hover' ? at(V(-0.3, 0.16, 1), R * 1.3, 0.2) : S.mode === 'reso' ? at(V(-0.55, 0.62, 0.55), R * 0.92, -1) : at(V(-0.78, 0.36, 0.55), R * 1.24, 0.2);
  return at(V(0.62, 0.2, 1), R * 1.3, -h.R * 0.12, -R * 0.12);
}
let tw = null, lastAnchor = null;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function setCam(c) { camera.position.copy(c.p); controls.target.copy(c.t); camera.up.set(0, 1, 0); camera.lookAt(c.t); }
function go(id, instant) {
  const f0 = fest(S.view); if (S.cmp && ['blade', 'disc', 'heli'].includes(id)) id = 'head'; S.view = id; placeAll(); controls.enabled = !fest(id); const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); const far = lastAnchor && lastAnchor.distanceTo(HC) > 12; lastAnchor = HC.clone();
  if (instant || far || fest(id) || f0 || matchMedia('(prefers-reduced-motion: reduce)').matches) { setCam(c); if (!fest(id)) controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone().sub(HC), t0: controls.target.clone().sub(HC), s: performance.now(), d: 900 }; dirty = true;
}
function followCam() {
  if (fest(S.view)) { setCam(camPose('blade')); lastAnchor = HC.clone(); return; } if (!lastAnchor) lastAnchor = HC.clone(); const d = HC.clone().sub(lastAnchor); lastAnchor.copy(HC); if (S.mode === 'free' && S.view === 'heli') d.multiplyScalar(0.15); camera.position.add(d); controls.target.add(d);
}

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls) => `<tr><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`, dg = (v, s) => f1(v / RAD) + '°' + (s || '');
const bankTx = v => Math.abs(v) < 0.5 * RAD ? 'level' : Math.round(Math.abs(v) / RAD) + '° ' + (v > 0 ? 'right' : 'left');
const tiltTx = (A, B) => { const a = Math.hypot(A, B); if (a < 0.25 * RAD) return 'level'; return f1(a / RAD) + '° ' + (Math.abs(A) > Math.abs(B) ? (A > 0 ? 'back' : 'forward') : B > 0 ? 'left' : 'right'); };
function hudHtml() {
  const H = HX(), m = S.mode; if (S.cmp) return ''; let t = '';
  if (m === 'move') t = row('Flapping', dg(W0.b[0])) + (H.nz ? row('Lead-lag', f1(Math.abs(W0.z[0]) / RAD) + '° ' + (Math.abs(W0.z[0]) < 0.004 ? '' : W0.z[0] > 0 ? 'lag' : 'lead')) : row('Lead-lag', 'no hinge')) + row('Pitch', dg(W0.th[0]));
  else if (m === 'start') t = row('Rotor speed', Math.round(nrS) + '%') + row('Centrifugal force', Math.round(nrS * nrS / 100) + '%') + row('Blade angle', dg(droopOf(H, nrS / 100), droopOf(H, nrS / 100) < -0.9 * H.stop * RAD ? ', on the stop' : ''));
  else if (m === 'reso') t = row('Rotor speed', Math.round(RESO.nr * 100) + '%') + row('Rocking', f1(RESO.amp * 100) + ' cm', RESO.amp > 0.05 ? 'bad' : 'ok') + row('Largest lead-lag', H.nz ? f1(Math.max(...RESO.z.map(Math.abs)) / RAD) + '°' : 'none');
  else { t = row('Coning', dg(ROTO.b0)); if (m === 'hover') t += row('Lift per blade', fmt(H.m * S.mk * G * S.g / H.N / 1000 * 10) / 10 + ' kN') + row('Centrifugal force', fmt(cfOf(H, S.nr / 100) / 1000) + ' kN') + row('Rotor speed', S.nr + '%'); else t += row('Disc tilt', tiltTx(ROTO.A, ROTO.B)); if (m === 'cruise') t += row('Airspeed', S.kt + ' kt') + row('Blade 1 flap', dg(betaOf(ROTO, 0))) + row('Blade 1 pitch', dg(W0.th[0])); if (m === 'free') t += row('Bank', bankTx(ROTO.ph), Math.abs(ROTO.ph) > 0.5 ? 'bad' : 'ok') + row('Time', (ROTO.tt || 0).toFixed(1) + ' s') + row('Load factor', S.g + ' g', S.g < 0.5 ? 'bad' : 'ok'); if (H.nz && m !== 'free' && m !== 'hover') t += row('Mean lag angle', dg(ROTO.z.reduce((a, b) => a + b, 0) / H.N)); }
  return '<table>' + t + '</table>';
}
const hudB = $('#hudB'), callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; if (k) $('#hint').classList.add('gone'); callEl.innerHTML = k ? `<b>${k.s}</b>${k.b ? `<small>${k.b}</small>` : ''}` : ''; }
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menü «Heads» ---------- */
const MODES = [['move', 'The three movements', 'One at a time'], ['start', 'Rotor start', 'Droop and centrifugal force'], ['hover', 'Coning', 'Lift and rotor speed'], ['cruise', 'Forward flight', 'Flapping round the disc'], ['stick', 'Cyclic input', 'Phase lag'], ['free', 'Roll response', 'The fuselage follows'], ['reso', 'Ground resonance', 'Dampers good or worn']];
$('#headPick').innerHTML = CMPO.map(k => `<button type="button" data-h="${k}">${HD[k].k}<small>${HD[k].kurz}</small></button>`).join('') + '<button type="button" data-h="cmp">All five<small>Side by side</small></button>';
$('#modePick').innerHTML = MODES.map(([k, a, b]) => `<button type="button" data-m="${k}">${a}<small>${b}</small></button>`).join('');
const MSET = { move: { view: 'head', axes: true, mot: 'all', rate: 20, see: true }, start: { view: 'heli', nr: 0, rate: 20, ex: 2 }, hover: { view: 'disc', forces: true, rings: true, rate: 40, ex: 2 }, cruise: { view: 'disc', rings: true, kt: 80, ex: 2, rate: 20 }, stick: { view: 'disc', rings: true, stick: 'fwd', phase: true, ex: 2, rate: 20 }, free: { view: 'heli', rings: true, stick: 'right', rate: 4 }, reso: { view: 'disc', rate: 4, dampOk: false } };
// Alles auf den Anfang, dann die Vorgaben der Übung und die Wünsche o
function setzen(m, o) { const h = o && o.head || S.head; Object.assign(S, DEF, { phase: false, head: h, mode: m }, MSET[m], o || {}); if (m === 'start') nrS = S.nr === 0 ? 0 : S.nr0 === undefined ? S.nr : S.nr0; callT = 0; S.play = true; uKey = ''; control(); }
$('#headPick').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.h; if (k === 'cmp') { S.cmp = true; S.solo = null; S.see = true; if (S.mot === 'none') S.mot = 'all'; reihen(); go('head', true); } else { const c = S.cmp; S.cmp = false; S.head = k; uKey = ''; control(); go(S.view, true); } syncUi(); });
$('#modePick').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; setzen(b.dataset.m); go(S.view, true); syncUi(); });
$('#motSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.mot = b.dataset.x; syncUi(); } }); $('#motSegC').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.mot = b.dataset.x; syncUi(); } });
$('#stickSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.stick = b.dataset.x; uKey = S.mode === 'free' ? '' : uKey; control(); syncUi(); } });
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); control(); syncUi(); });
sl('#nrSl', v => { S.nr = v; }); sl('#mSl', v => { S.mk = v / 100; }); sl('#gSl', v => { S.g = v; if (S.mode === 'free') uKey = ''; }); sl('#ktSl', v => { S.kt = v; }); sl('#exSl', v => { S.ex = v; });
const SW = [['#trimBtn', 'trim'], ['#ringBtn', 'rings'], ['#forceBtn', 'forces'], ['#axBtn', 'axes'], ['#cutBtn', 'cut'], ['#seeBtn', 'see'], ['#dampBtn', 'dampOk']];
for (const [id, k] of SW) $(id).addEventListener('change', e => { S[k] = e.target.checked; if (k === 'dampOk') restart(); if (k === 'rings' && S.rings && !weit()) go('disc'); if (k === 'forces' && S.forces && !weit()) go('disc'); if (k === 'axes' && S.axes) { if (S.mode !== 'move') setzen('move'); if (!nah()) go('head'); } control(); syncUi(); });
function resoAct(v) { if (!RESO) return; if (v === 'hit') restart(); if (v === 'lift') { RESO.air = 1; } if (v === 'down') RESO.nrT = 0.4; S.play = true; syncUi(); }
$('#resoBtns').addEventListener('click', e => { const b = e.target.closest('button'); if (b) resoAct(b.dataset.x); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#rateBtn').addEventListener('click', () => { S.rate = RATES[(RATES.indexOf(S.rate) + 1) % RATES.length]; syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } }, true);

const tr = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`;
const INFO = {
  h300: ['Horizontal hinge for each blade', 'Vertical hinge with a damper', 'Droop stop under each blade'],
  r44: ['One teeter hinge for both blades, plus a coning hinge each', 'None: the hub is underslung and the blades are stiff in the plane', 'Teeter stops at the mast'],
  h125: ['Flexible arm of a glass fibre star', 'Elastic frequency adapters', 'Stop ring under the star'],
  h145: ['Bending of the flexbeam', 'Bending of the flexbeam, elastomeric dampers', 'Stiff enough to carry the blade'],
  uh60: ['One elastomeric bearing per blade', 'Same bearing, hydraulic damper', 'Droop stops that swing out with speed'],
};
function headTable() { const H = HX(), i = INFO[S.head]; return tr('Type', H.typ) + tr('Blades', H.N + ', ' + (H.dir > 0 ? 'counter-clockwise' : 'clockwise') + ' from above') + tr('Flapping', i[0]) + tr('Lead-lag', i[1]) + tr('At rest', i[2]) + tr('Phase lag', Math.round(lagOf(H) / DEG) + '°') + tr('Hub moment', Math.round(hubK(H) / (hubK(H) + thrK(H, H.m, 1)) * 100) + '% of the control moment at 1 g'); }
function syncUi() {
  control(); const press = (sel, at, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', b.dataset[at] === String(v))), H = HX(), m = S.mode;
  press('#headPick [data-h]', 'h', S.cmp ? 'cmp' : S.head); press('#modePick [data-m]', 'm', S.cmp ? '-' : m); press('#motSeg button', 'x', S.mot); press('#motSegC button', 'x', S.mot); press('#stickSeg button', 'x', S.stick); press('#camSeg [data-v]', 'v', S.view);
  $$('#camSeg [data-v]').forEach(b => { b.hidden = S.cmp && ['blade', 'disc', 'heli'].includes(b.dataset.v); });
  const show = (id, on) => { $(id).hidden = !on; }; show('#modeBox', !S.cmp); show('#motBox', S.cmp || m === 'move'); show('#stickBox', !S.cmp && (m === 'stick' || m === 'free')); show('#nrBox', !S.cmp && ['start', 'hover', 'cruise'].includes(m)); show('#mBox', !S.cmp && m === 'hover'); show('#gBox', !S.cmp && ['hover', 'free'].includes(m)); show('#ktBox', !S.cmp && m === 'cruise'); show('#exBox', !S.cmp && ['start', 'hover', 'cruise', 'stick'].includes(m)); show('#resoBox', !S.cmp && m === 'reso'); show('#seeRow', S.cmp || ['h125', 'h145'].includes(S.head));
  const ns = $('#nrSl'); ns.min = m === 'start' ? 0 : 80; ns.max = 110; ns.value = S.nr; setOut('#nrOut', S.nr + '%'); $('#mSl').value = S.mk * 100; setOut('#mOut', fmt(H.m * S.mk) + ' kg'); $('#gSl').value = S.g; $('#gSl').max = m === 'free' ? 1 : 2.5; setOut('#gOut', S.g + ' g'); $('#ktSl').value = S.kt; setOut('#ktOut', S.kt + ' kt'); $('#exSl').value = S.ex; setOut('#exOut', '×' + S.ex);
  for (const [id, k] of SW) $(id).checked = !!S[k]; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '1:' + S.rate); $('#rateBtn').hidden = S.cmp || m === 'move';
  setOut('#hudT', S.solo ? 'Rotor head' : S.cmp ? 'Five rotor heads' : H.n); setOut('#headTbl', headTable()); $('#headTbl').hidden = S.cmp; const ch = S.cmp ? 'lagb' : { move: 'rev', start: 'cone', hover: 'cone', cruise: 'rev', stick: 'rev', free: 'resp', reso: 'freq' }[m]; $('#mainCh').dataset.ch = ch; $('#mainCh').hidden = S.cmp || (m === 'move' || m === 'start');
  document.body.classList.toggle('cmp-on', S.cmp); const L = []; if (!S.cmp && S.ex > 1 && ['start', 'hover', 'cruise', 'stick'].includes(m)) L.push(`Blade angles drawn ×${S.ex}`); if (!S.cmp && m !== 'move') L.push(`Slow motion 1:${S.rate}`); setOut('#legend', L.map(x => `<span>${x}</span>`).join('')); $('#legend').hidden = !L.length;
  if (LES) LES.refresh(); drawCharts(true); dirty = true; lastUi = 0;
}
function buildInfo() {
  $('#specs').innerHTML = [['R44, teetering', 'phase lag exactly 90°'], ['300C and UH-60, articulated', '80 to 90°'], ['H125 and H145, flexible', '75 to 85°'], ['Coning grows with', 'mass and load factor'], ['Coning falls with', 'rotor speed squared'], ['Ground resonance needs', 'blades that lead and lag']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
  const td = (a, h) => `<tr>${a.map((x, i) => `<${h || (i ? 'td' : 'th')}>${x}</${h || (i ? 'td' : 'th')}>`).join('')}</tr>`; $('#cmpTbl').innerHTML = td(['', 'Flapping', 'Lead-lag', 'Phase lag', 'Low-g'], 'th') + CMPO.map(k => td([HD[k].k, { r44: 'teeter hinge', h300: 'hinge', uh60: 'elastomeric bearing', h125: 'flexible star', h145: 'flexbeam' }[k], { r44: 'no', h300: 'hinge, damper', uh60: 'bearing, damper', h125: 'elastic', h145: 'flexbeam' }[k], Math.round(lagOf(HD[k]) / DEG) + '°', { r44: 'no control', h300: 'some', uh60: 'good', h125: 'good', h145: 'very good' }[k]])).join('');
}

/* ---------- Grösse und Schleife ---------- */
function resizePx() { PX.k = 2 * Math.tan(camera.fov * DEG / 2) / Math.max(1, stage.clientHeight); BODU.uPx.value = PX.k / Math.min(2, renderer.getPixelRatio()); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
let rsW = 0, rsH = 0;
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); resizePx(); reihen(); if ((Math.abs(a0 - camera.aspect) > 0.05) && rsW && !tw) go(S.view, true); rsW = w; rsH = h; dirty = true; drawCharts(true); }
window.addEventListener('resize', resize);
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
let last = performance.now(), lastUi = 0;
function render(now, dt) {
  placeAll(); controls.minDistance = 0.6; controls.maxDistance = 90;
  if (tw) { const c = camPose(S.view), u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0.clone().add(HC), c.p, e); controls.target.lerpVectors(tw.t0.clone().add(HC), c.t, e); camera.lookAt(controls.target); lastAnchor = HC.clone(); if (u >= 1) tw = null; } else { followCam(); if (!fest(S.view)) controls.update(); }
  const cp = camera.position; if (!fest(S.view) && cp.y < 0.5) { cp.y = 0.5; camera.lookAt(controls.target); }
  const nr = clamp(cp.distanceTo(HC) * 0.05, 0.05, 1); if (Math.abs(nr - camera.near) > camera.near * 0.15) { camera.near = nr; camera.updateProjectionMatrix(); }
  sunAt(HC, S.cmp || nah() ? 9 : 16); sky.position.copy(cp); windStep(now / 1000); CU.step(); renderer.render(scene, camera); updLabels(); updCall(now);
}
function tick(now) { if (!window.KOPF_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.06); last = now; if (S.play) advance(dt); render(now, S.play ? dt : 0); ui(now); }
function ui(now) { if (now - lastUi < 120) return; lastUi = now; const hh = hudHtml(); if (hudB._h !== hh) { hudB._h = hh; hudB.innerHTML = hh; } if (LES && LES.current >= 0) lesAfter(); drawCharts(); }

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
camera.up.set(0, 1, 0); reihen(); ortSync(); setzen('move'); buildLessons(); buildInfo(); buildPractice(); applyTheme();
let tabJetzt = 'lessons';
Rahmen.init({ onTab: n => { if (n === tabJetzt) return; const v = tabJetzt; tabJetzt = n; S.les = false; if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (S.quiz) quizOff(); if (n === 'compare') { Object.assign(S, DEF, { head: S.head, mode: 'move', cmp: true, see: true, mot: 'flap', play: true }); reihen(); go('head', true); } else if (n === 'heads' && (v === 'compare' || v === 'practice')) { setzen('move'); go('head', true); } else if (n === 'lessons' && LES) { if (LES.current >= 0) setupLesson(LES.current); else { setzen('move', { head: 'h300' }); go('head', true); } } syncUi(); }, onLayout: resize });
syncUi(); resize(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
