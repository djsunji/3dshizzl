// Start: Teil wählen, Zeit, Kameras, Anzeigen (oben rechts, Verläufe, Ereignisse), Bedienung, hell/dunkel, Grösse, Bildschleife.

/* ---------- Läufe (gerechnet beim ersten Aufruf) ---------- */
const RUNS = {};
const getRun = (n, o) => { const k = n + (o && o.feel ? ':f' : ''); return RUNS[k] || (RUNS[k] = R.run(n, o)); };
const earRun = () => getRun(S.ear);
const flyRunOf = () => getRun(flyCase(), { feel: S.fly === 'somato' && S.feel });
const EYE_T = { night: 1800, blind: 30 };
function runT() {
  if (S.mode === 'ear') return earRun().T;
  if (S.mode === 'fly') return flyRunOf().T;
  if (S.mode === 'eye') return EYE_T[S.eye] || 0;
  return apprT();
}
// Wie schnell die Zeit läuft (Sekunden im Modell je Sekunde)
function speed() {
  if (S.mode === 'ear') return S.ear === 'spin' ? 2 : S.ear === 'cor' ? (S.t > 33 && S.t < 42 ? 0.7 : 2) : 1.5;
  if (S.mode === 'fly') { if (S.fly === 'corfly') return S.t > 34 && S.t < 45 ? 0.8 : 2.5; if (S.fly === 'leans') return S.t > 49 && S.t < 54 ? 1 : 2.5; if (S.fly === 'spiral') return 2.5; return 1.4; }
  if (S.mode === 'eye') return S.eye === 'night' ? 60 : S.t > 22 ? 0.6 : 2;
  return 5;
}
let uiDirty = true, lastPanel = 0, cur = null;
function setMode(m, t, view) {
  S.mode = m || S.mode;
  EAR.visible = S.mode === 'ear'; FLY.visible = S.mode === 'fly'; EYE.visible = S.mode === 'eye'; APPR.visible = S.mode === 'appr';
  scene.fog = null; scene.background = null;
  const big = S.mode === 'fly' || S.mode === 'appr';
  camera.near = big ? 0.5 : 0.02; camera.far = big ? 60000 : 300; camera.updateProjectionMatrix();
  controls.maxDistance = S.mode === 'fly' ? 2500 : S.mode === 'appr' ? 20000 : S.mode === 'eye' ? 20 : 12; controls.minDistance = S.mode === 'eye' ? 0.5 : S.mode === 'ear' ? 0.25 : 3;
  // die A321neo wandert zwischen Durchstarten und Anflug
  if (E195H) {
    if (S.mode === 'appr') { APPR_AC.add(E195H); e195Gear(true); E195H.visible = true; }
    else { AC_ATT.add(E195H); e195Gear(false); }
  }
  if (S.mode === 'fly') { flyRun = flyRunOf(); flyRef = S.fly === 'somato' && S.feel ? getRun('somato', {}) : null; setupFly(); }
  if (S.mode === 'appr') { apprBuilt = ''; }
  buildViews(); setTime(t || 0); placeAll(0); go(view || defView());
  evBuilt = null; changed();
}
function defView() { return { ear: 'all', fly: 'chase', eye: 'all', appr: 'side' }[S.mode]; }
function e195Gear(down) {
  if (!A321) return;
  const e = down ? 1 : 0;
  if (A321.gearN) A321.gearN.grp.rotation.z = (1 - e) * 92 * DEG;
  for (const m of A321.gearM) { m.grp.rotation.x = m.sd * (1 - e) * 88 * DEG; m.grp.position.set(m.pv.x, m.pv.y - (1 - e) * 0.3, m.pv.z - m.sd * (1 - e) * 0.6); }
  for (const b of A321.braces) b.visible = down;
}
function setTime(t) { S.t = clamp(t, 0, runT()); changed(); }
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }

/* ---------- Zustand zum Zeitpunkt ---------- */
function state() {
  if (S.mode === 'ear') { const r = earRun(); return { k: 'ear', r, p: R.at(r, S.t) }; }
  if (S.mode === 'fly') { const r = flyRunOf(); return { k: 'fly', r, p: R.at(r, S.t) }; }
  if (S.mode === 'eye') return { k: 'eye', v: eyeSees() };
  return { k: 'appr', a: apprAt(S.t) };
}

/* ---------- Kameras ---------- */
const VIEWS = {
  ear: [['all', 'Person and inner ear', 'All'], ['ear', 'Semicircular canals', 'Canals'], ['oto', 'Otoliths', 'Otoliths'], ['top', 'From above', 'Top']],
  fly: [['chase', 'Behind', 'Behind'], ['side', 'From the side', 'Side'], ['front', 'From the front', 'Front']],
  eye: [['all', 'Eye and aircraft', 'All'], ['lens', 'Pupil and lens', 'Lens'], ['retina', 'Retina', 'Retina']],
  appr: [['side', 'From the side', 'Side'], ['behind', 'Behind the aircraft', 'Behind'], ['pilot', 'Pilot\'s view (zoomed)', 'Pilot']],
};
function buildViews() {
  const L = VIEWS[S.mode], key = S.mode;
  const seg = $('#camSeg'); if (seg._k === key) return; seg._k = key;
  seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
const phone = () => matchMedia('(max-width:820px)').matches;
// Kamera relativ: im Flug zum Flugzeug (dreht mit dem Kurs), im Anflug zum Flugzeug oder zur Piste
function camPose(id) {
  const f = phone() ? 1.3 : 1, far = (t, p) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(f)) });
  if (S.mode === 'ear') {
    if (id === 'ear') return far(V(0.0, 1.52, -1.05), V(0.85, 1.85, -0.3));
    if (id === 'oto') return far(V(0.0, 0.99, -1.05), V(0.55, 1.32, -0.55));
    if (id === 'top') return far(V(0, 0.9, -0.3), V(0.01, 4.6, -0.3));
    return far(V(0.1, 1.05, -0.45), V(3.3, 2.15, 2.2));
  }
  if (S.mode === 'fly') {
    const e195 = R.CASES[flyCase()].ac === 'e195', s = e195 ? 3.2 : 1, psi = cur && cur.p ? cur.p.psi : 0;
    const rot = v => v.applyAxisAngle(V(0, 1, 0), -psi * DEG), fa = Math.max(f, 1.25 / Math.max(0.5, camera.aspect));
    if (id === 'side') return e195 ? { t: rot(V(16, 9, 0)), p: rot(V(16, 9, 0).add(V(-6, 18, 165).multiplyScalar(fa))) } // Flugzeug unten links, frei von der Tafel oben rechts
       : { t: rot(V(2.5, 1.2, 0)), p: rot(V(2.5, 1.2, 0).add(V(-3, 3, 30).multiplyScalar(fa))) };
    // Ziel neben und über das Flugzeug: es steht links unten im Bild, die Tafel oben rechts verdeckt es nicht
    const off = (t, p) => ({ t: rot(t.multiplyScalar(s)), p: rot(t.clone().add(p.multiplyScalar(fa))) });
    if (id === 'front') return off(V(0, 1.2, -2.5), V(22 * s, 4 * s, 6 * s));
    return off(V(0, 1.2, 2.5), V(-20 * s, 6 * s, 7 * s));
  }
  if (S.mode === 'eye') {
    if (id === 'lens') return far(V(0.8, -0.1, 0.1), V(2.6, 3.7, 2.2));
    if (id === 'retina') return far(V(-0.5, -0.2, 0), V(0.5, 4.6, 1.2));
    return far(V(2.7, -0.3, 0.3), V(2.8, 12.4, 6.0));
  }
  const a = cur && cur.a ? cur.a : apprAt(S.t), ac = V(-a.d, a.h * 0.3048, 0);
  if (id === 'behind') return { t: ac.clone().add(V(60, -8, 0)), p: ac.clone().add(V(-110, 26, 34)) };
  if (id === 'pilot') return pilotPose(a);
  const m = sideMid(a), D = sideD(a) * Math.max(f, 1.45 / Math.max(0.5, camera.aspect)); // schmale Bühne: weiter weg, damit Flugzeug und Piste im Bild sind
  return { t: m, p: m.clone().add(V(0.05, 0.27, 0.96).multiplyScalar(D)) };
}
// Mitte zwischen Flugzeug und Zielpunkt: von der Seite sind beide im Bild
function sideD(a) { return Math.max(2600, 1.9 * (Math.max(0, a.d) + A0.aim)); }
function sideMid(a) { return V((A0.aim - a.d) / 2, a.h * 0.3048 / 2, 0); }
function pilotPose(a) { const eye = V(-a.d + 17, a.h * 0.3048 + 3.4, 0), aim = V(A0.aim, A0.aim * S.slope / 100, 0); return { t: eye.clone().add(aim.clone().sub(eye).normalize().multiplyScalar(80)), p: eye }; }
let tw = null, follow = null;
function go(id, instant) {
  S.view = id; const c = camPose(id);
  // Pilotensicht vergrössert (wie durch ein Fernglas mit 12° Bildwinkel), damit die Form der Piste zu erkennen ist
  camera.fov = S.mode === 'appr' && id === 'pilot' ? 12 : 34;
  if (S.mode === 'appr') camera.near = id === 'side' ? 20 : id === 'pilot' ? 3 : 1;
  // aus dem Cockpit: das eigene Flugzeug ausblenden, sonst füllen Rahmen und Blendschutz das vergrösserte Bild
  if (S.mode === 'appr' && E195H) E195H.visible = id !== 'pilot';
  camera.updateProjectionMatrix();
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  controls.enabled = !(S.mode === 'appr' && id === 'pilot');
  follow = S.mode === 'fly' ? { psi: cur && cur.p ? cur.p.psi : 0 } : S.mode === 'appr' && id === 'behind' ? { pos: V(-apprAt(S.t).d, apprAt(S.t).h * 0.3048, 0) } : S.mode === 'appr' && id === 'side' ? { pos: sideMid(apprAt(S.t)), D: sideD(apprAt(S.t)) } : null;
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100, id };
}
// Kamera mit dem Flugzeug mitführen (Kurs im Flug, Position im Anflug); im Cockpit fest
function followCam() {
  if (S.mode === 'fly' && follow && cur && cur.p) {
    const d = (cur.p.psi - follow.psi) * DEG; follow.psi = cur.p.psi;
    if (Math.abs(d) > 1e-6) { const Y = V(0, 1, 0); camera.position.applyAxisAngle(Y, -d); controls.target.applyAxisAngle(Y, -d); if (tw) { tw.p1.applyAxisAngle(Y, -d); tw.t1.applyAxisAngle(Y, -d); } } // um das Flugzeug (Ursprung) drehen, das Ziel liegt daneben
  }
  if (S.mode === 'appr' && cur && cur.a) {
    if (S.view === 'pilot') { const c = pilotPose(cur.a); if (tw) { tw.p1 = c.p; tw.t1 = c.t; } else { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); } }
    else if (S.view === 'side' && follow) {
      // Mitte zwischen Flugzeug und Piste mitführen; der Abstand wächst und schrumpft mit der Strecke, die Blickrichtung des Nutzers bleibt
      const np = sideMid(cur.a), nD = sideD(cur.a), k = nD / follow.D;
      if (Math.abs(k - 1) > 1e-4 || np.distanceToSquared(follow.pos) > 1e-4) {
        const off = camera.position.clone().sub(controls.target).multiplyScalar(k);
        controls.target.copy(np); camera.position.copy(np).add(off);
        if (tw) { const o2 = tw.p1.clone().sub(tw.t1).multiplyScalar(k); tw.t1 = np.clone(); tw.p1 = np.clone().add(o2); }
        follow.pos = np; follow.D = nD;
      }
    }
    else if (S.view === 'behind' && follow) { const np = S.view === 'side' ? sideMid(cur.a) : V(-cur.a.d, cur.a.h * 0.3048, 0), dd = np.clone().sub(follow.pos); follow.pos = np; camera.position.add(dd); controls.target.add(dd); if (tw) { tw.p1.add(dd); tw.t1.add(dd); } }
  }
}

/* ---------- Beschriftungen im Bild ---------- */
const inMode = (...m) => () => m.includes(S.mode);
const earV = (...v) => () => S.mode === 'ear' && v.includes(S.view);
const ieW = v => () => IE_IN.localToWorld(v.clone());
label('Horizontal canal', 'yaw', CAN_C.yaw, () => IE_IN.localToWorld(CAN.yaw.pt(Math.PI).clone()), earV('all', 'ear', 'top'), 2);
label('Anterior canal', 'drawn in the pitch plane', CAN_C.pitch, () => IE_IN.localToWorld(CAN.pitch.pt(Math.PI).clone()), earV('ear', 'all'), 3);
label('Posterior canal', 'drawn in the roll plane', CAN_C.roll, () => IE_IN.localToWorld(CAN.roll.pt(Math.PI).clone()), earV('ear', 'all'), 3);
label('Ampulla', 'cupula with hair cells', '#f2c21a', () => CAN.yaw.cupP.getWorldPosition(V()), earV('ear'), 1);
label('Endolymph', 'fluid in the canal', CAN_C.yaw, () => IE_IN.localToWorld(CAN.yaw.pt(Math.PI * 1.35).clone()), earV('ear'), 4);
label('Vestibule', 'utricle and saccule', '#c9b69a', ieW(V(0, -0.03, 0.02)), earV('ear'), 5);
label('Vestibular nerve', 'to the brain', '#f2c21a', ieW(V(0.16, -0.12, 0.3)), earV('ear'), 6);
label('Otolith organ', 'macula of the utricle', '#9fd8c6', () => OTO.getWorldPosition(V()).add(V(0, 0.1, 0)), earV('all', 'oto'), 2);
label('Otoconia', 'heavy crystals', '#ffffff', () => OTOM.gel.getWorldPosition(V()).add(V(0.12, 0.03, 0.08)), earV('oto'), 2);
label('Hair cells', '', '#c76a6a', () => OTO.getWorldPosition(V()).add(V(-0.15, 0.0, 0.12)), earV('oto'), 3);
label('Inner ear', 'real size: about 1.5 cm', '#7f8ea3', () => EAR_SMALL[0].getWorldPosition(V()), earV('all', 'top'), 4);
label('Felt', 'what the person senses', '#ff4f93', () => GHOST.neck.getWorldPosition(V()).add(V(0, 0.3, 0)), () => S.mode === 'ear' && S.felt && S.view === 'all', 5);
label('Real turn', '', '#1d6fe0', () => V(0.62, 0.3 + CHAIR_G.position.y, 0), () => S.mode === 'ear' && ARC_REAL.visible && S.view !== 'ear' && S.view !== 'oto', 6);
const FLB = label('Felt attitude', '', '#ff4f93', () => AC_FELT.localToWorld(V(0, (R.CASES[flyCase()].ac === 'e195' ? 6 : 2.4), 0)), () => S.mode === 'fly' && S.felt, 1);
const RLB = label('Real attitude', '', '#1d6fe0', () => AC_ATT.localToWorld(V(R.CASES[flyCase()].ac === 'e195' ? -14 : -4.5, 0, 0)), inMode('fly'), 2);
label('Cornea', '', '#7fb5e8', () => EYE_ROT.localToWorld(V(1.38, 0, 0.2)), () => S.mode === 'eye' && S.view !== 'retina', 2);
label('Lens', 'changes shape to focus', '#e0c060', () => EYE_ROT.localToWorld(V(0.72, 0, -0.45)), () => S.mode === 'eye' && S.view !== 'retina', 2);
label('Iris and pupil', '', '#3d6f9a', () => EYE_ROT.localToWorld(V(1.0, 0, 0.55)), () => S.mode === 'eye' && S.view === 'lens', 3);
label('Fovea', 'cones only: sharp, colour', '#ffc21a', () => EYE_ROT.localToWorld(V(-EYE_R * 0.94, 0, 0)), inMode('eye'), 1);
label('Blind spot', 'no receptors', '#a8b6ca', () => EYE_ROT.localToWorld(NERVE.p.clone().multiplyScalar(0.95)), inMode('eye'), 1);
label('Rods', 'periphery: dim light', '#8a3fa8', () => EYE_ROT.localToWorld(V(-Math.cos(40 * DEG), 0, Math.sin(40 * DEG)).multiplyScalar(EYE_R * 0.95)), inMode('eye'), 3);
label('Optic nerve', '', '#f2d98c', () => EYE_ROT.localToWorld(NERVE.p.clone().multiplyScalar(1.6)), () => S.mode === 'eye' && S.view === 'all', 4);
label('Retina', '', '#d27e70', () => EYE_ROT.localToWorld(V(-Math.cos(70 * DEG), 0, -Math.sin(70 * DEG)).multiplyScalar(EYE_R * 0.95)), () => S.mode === 'eye' && S.view !== 'lens', 5);
const TLB = label('Aircraft', '', '#e8590c', () => TGT.position.clone().add(V(0, 0.4, 0)), inMode('eye'), 2);
label('Runway 27', '', '#7f8ea3', () => V(1500, 30 + 1500 * S.slope / 100, 0), () => S.mode === 'appr' && S.view === 'side', 3);
label('PAPI', '', '#ff2a2a', () => PAPI_G.getWorldPosition(V()).add(V(0, 8, 0)), () => S.mode === 'appr' && S.view === 'behind', 2);
label('3° glide path', '', '#16a34a', () => V(-6000, (6000 + A0.aim) * Math.tan(3 * DEG), 0), () => S.mode === 'appr' && S.view === 'side', 2);
const ACLB = label('A321neo', '', '#1d6fe0', () => APPR_AC.position.clone().add(V(0, 12, 0)), () => S.mode === 'appr' && S.view === 'side', 1);
const ALB = label('Flown', 'to keep the familiar picture', '#e8590c', () => { const d = 7000; return V(-d, R.apprH(d, apprOpts()) * 0.3048, 0); }, () => S.mode === 'appr' && S.view === 'side' && S.appr !== 'normal', 2);

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv');
function row(n, a, bad, mi) { return `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`; }
const rate = v => (Math.abs(v) < 0.5 ? '0' : (v > 0 ? 'right ' : 'left ') + Math.round(Math.abs(v))) + '°/s';
const bank = v => Math.abs(v) < 0.5 ? 'level' : Math.round(Math.abs(v)) + '° ' + (v > 0 ? 'right' : 'left');
const pitch = v => Math.abs(v) < 0.5 ? 'level' : Math.round(Math.abs(v)) + '° ' + (v > 0 ? 'up' : 'down');
function hudHtml(st) {
  if (st.k === 'ear') {
    const p = st.p;
    if (S.ear === 'spin' || S.ear === 'cor') {
      const tum = Math.hypot(p.pA[0], p.pA[1]);
      return row('Chair turns', rate(p.rate)) + row('Felt turning', rate(p.pA[2]), Math.abs(p.pA[2] - p.rate) > 10) + (S.ear === 'cor' ? row('Felt tumbling', Math.round(tum) + '°/s', tum > 5) : '') + row('Head', p.head > 1 ? Math.round(p.head) + '° down' : 'upright', 0, 1);
    }
    return row('Chair', pitch(p.th)) + row('Acceleration', f1(p.acc) + ' m/s²', 0, 1) + row('Otoliths say', pitch(p.otoTh), Math.abs(p.otoTh - p.th) > 3) + row('Felt', pitch(p.fth), Math.abs(p.fth - p.th) > 4);
  }
  if (st.k === 'fly') {
    const p = st.p, som = S.fly === 'somato';
    if (som) return row('Pitch', pitch(p.th)) + row('Felt pitch', pitch(p.fth), p.fth - p.th > 5) + row('Altitude', ft(p.h), p.h < 300) + row('Vertical speed', sg(Math.round(p.V * Math.sin(p.gam * DEG) / 0.3048 * 60 / 50) * 50) + ' ft/min', p.gam < -1, 1) + row('Speed', Math.round(p.V / 0.5144) + ' kt', 0, 1);
    return row('Bank', bank(p.ph)) + row('Felt bank', bank(p.fph), Math.abs(p.fph - p.ph) > 5) + row('Turn rate', rate(p.rate), 0, 1) + row('Felt turn', rate(p.pA[2]), Math.abs(p.pA[2] - p.rate) > 2, 1) + row('Altitude', ft(p.h));
  }
  if (st.k === 'eye') {
    const v = st.v, ec = Math.abs(v.e);
    let h = row('Aircraft', ec < 2 ? 'ahead' : Math.round(ec) + '° aside', 0, 1) + row('Image on retina', ec < 2 ? 'fovea' : Math.round(ec) + '° ' + (v.e > 0 ? 'nasal' : 'temporal')) + row('Seen', v.v > 0.6 ? 'yes' : v.v > 0.15 ? 'faint' : 'no', v.v < 0.15);
    if (S.eye === 'night') h += row('In the dark for', Math.round(S.t / 60) + ' min') + row('Adapted', R.rodThr(S.t / 60) < R.coneThr(S.t / 60) ? 'rods' : 'cones only', 0, 1);
    if (S.eye === 'blind') { const d = Math.max(60, 3000 - 100 * S.t); h += row('Distance', fmt(d) + ' m') + row('Time to impact', f1(d / 100) + ' s', d < 600); }
    if (S.eye === 'myopia') h += row('Focused at', S.focusFar ? 'far' : 'about 1.5 m', !S.focusFar);
    return h;
  }
  const a = st.a;
  return row('Distance', f1(Math.max(0, a.d) / 1852) + ' NM') + row('Height', ft(a.h)) + row('3° path', ft(a.gs), 0, 1) + row('Deviation', Math.abs(a.dev) < 5 ? 'on the path' : (a.dev > 0 ? '+' : '−') + ft(Math.abs(a.dev)), Math.abs(a.dev) > 150);
}
// Fluglageanzeige: wahr; rosa Linie = gefühlter Horizont
function drawADI(cvs, p) {
  const g = cvs.getContext('2d'), W = cvs.width, H = cvs.height; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  const cx = W * 0.27, cy = H / 2, r = Math.min(H * 0.46, W * 0.25), ppd = r / 30;
  g.save(); g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.clip();
  g.translate(cx, cy); g.rotate(-p.ph * DEG); g.translate(0, p.th * ppd);
  g.fillStyle = '#3a8ad8'; g.fillRect(-2 * r, -3 * r, 4 * r, 3 * r); g.fillStyle = '#8a5a2b'; g.fillRect(-2 * r, 0, 4 * r, 3 * r);
  g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(-2 * r, 0); g.lineTo(2 * r, 0); g.stroke();
  g.lineWidth = 1.5; g.font = `600 ${Math.round(r * 0.13)}px ${FONT}`; g.fillStyle = '#fff'; g.textAlign = 'left';
  for (let a = -30; a <= 30; a += 10) if (a) { const y = -a * ppd, w = r * 0.22; g.beginPath(); g.moveTo(-w, y); g.lineTo(w, y); g.stroke(); g.fillText(Math.abs(a), w + 4, y + 4); }
  g.restore();
  // gefühlter Horizont
  if (S.felt) {
    g.save(); g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.clip(); g.translate(cx, cy); g.rotate(-p.fph * DEG); g.translate(0, p.fth * ppd);
    g.strokeStyle = '#ff4f93'; g.lineWidth = 4; g.setLineDash([10, 6]); g.beginPath(); g.moveTo(-2 * r, 0); g.lineTo(2 * r, 0); g.stroke(); g.restore();
  }
  g.strokeStyle = '#f2c21a'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - r * 0.55, cy); g.lineTo(cx - r * 0.18, cy); g.lineTo(cx - r * 0.1, cy + r * 0.1); g.moveTo(cx + r * 0.55, cy); g.lineTo(cx + r * 0.18, cy); g.lineTo(cx + r * 0.1, cy + r * 0.1); g.stroke();
  g.fillStyle = '#f2c21a'; g.beginPath(); g.arc(cx, cy, 3, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke();
  const ink = getComputedStyle(document.documentElement).getPropertyValue('--ar-text').trim() || '#0e1b2c', mut = getComputedStyle(document.documentElement).getPropertyValue('--ar-muted').trim() || '#5a6b80';
  const tx = W * 0.56, fs = Math.round(H * 0.075);
  g.textAlign = 'left'; g.font = `700 ${fs}px ${FONT}`; g.fillStyle = ink; g.fillText('Attitude', tx, H * 0.24); g.fillText('indicator', tx, H * 0.24 + fs * 1.15);
  g.font = `500 ${Math.round(fs * 0.9)}px ${FONT}`; g.fillStyle = mut; g.fillText('real attitude', tx, H * 0.24 + fs * 2.4);
  if (S.felt) { g.strokeStyle = '#ff4f93'; g.lineWidth = 4; g.setLineDash([10, 6]); g.beginPath(); g.moveTo(tx, H * 0.7); g.lineTo(tx + W * 0.1, H * 0.7); g.stroke(); g.setLineDash([]); g.fillStyle = ink; g.font = `600 ${Math.round(fs * 0.9)}px ${FONT}`; g.fillText('felt', tx + W * 0.12, H * 0.7 + fs * 0.35); g.fillText('horizon', tx, H * 0.7 + fs * 1.5); }
}
// Was das Auge sieht: Ausschnitt des Gesichtsfelds um den Blick
function drawSeen(cvs) {
  const g = cvs.getContext('2d'), W = cvs.width, H = cvs.height; g.setTransform(1, 0, 0, 1, 0, 0);
  const night = S.eye === 'night', v = eyeSees(), ppd = W / 50;          // 50° breit
  const sky = g.createLinearGradient(0, 0, 0, H); if (night) { sky.addColorStop(0, '#02040b'); sky.addColorStop(1, '#0b1226'); } else { sky.addColorStop(0, '#5c93d6'); sky.addColorStop(1, '#cfe1f2'); }
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  if (S.eye === 'myopia' && !S.focusFar) { g.fillStyle = 'rgba(220,230,240,.35)'; g.fillRect(0, 0, W, H); }
  const cx = W / 2, cy = H * 0.5, x = cx + v.e * ppd;
  // Flugzeug oder Licht
  const k = eyeCase(), size = S.eye === 'blind' ? clamp(11 / Math.max(60, 3000 - 100 * S.t) / DEG, 0.2, 40) * ppd : 1.6 * ppd;
  g.save(); g.globalAlpha = clamp(v.v, 0, 1);
  if (k.light) { const gr = g.createRadialGradient(x, cy, 0, x, cy, 10); gr.addColorStop(0, 'rgba(255,250,230,1)'); gr.addColorStop(1, 'rgba(255,250,230,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, cy, 10, 0, TAU); g.fill(); }
  else {
    const bl = v.blur ? v.blur * 6 : 0; g.filter = bl > 0.3 ? `blur(${bl.toFixed(1)}px)` : 'none';
    g.fillStyle = '#1b2430'; g.beginPath(); g.ellipse(x, cy, size * 0.5, size * 0.07, 0, 0, TAU); g.fill(); g.fillRect(x - size * 0.06, cy - size * 0.1, size * 0.12, size * 0.2); g.beginPath(); g.ellipse(x, cy + size * 0.02, size * 0.12, size * 0.09, 0, 0, TAU); g.fill();
    g.filter = 'none';
  }
  g.restore();
  // Blinder Fleck (für dieses eine Auge) und Fovea
  const bx = cx + 15 * ppd; g.strokeStyle = night ? 'rgba(255,255,255,.35)' : 'rgba(14,27,44,.4)'; g.setLineDash([5, 4]); g.lineWidth = 1.5;
  g.beginPath(); g.ellipse(bx, cy, 3 * ppd, 4 * ppd, 0, 0, TAU); g.stroke(); g.setLineDash([]);
  if (S.eye === 'blind') { g.fillStyle = night ? 'rgba(255,255,255,.08)' : 'rgba(14,27,44,.12)'; g.beginPath(); g.ellipse(bx, cy, 3 * ppd, 4 * ppd, 0, 0, TAU); g.fill(); }
  g.strokeStyle = night ? 'rgba(255,255,255,.5)' : 'rgba(14,27,44,.5)'; g.beginPath(); g.arc(cx, cy, 1 * ppd, 0, TAU); g.stroke();
  g.font = `600 11px ${FONT}`; g.fillStyle = night ? '#cfd8e6' : '#0e1b2c'; g.textAlign = 'center';
  g.fillText('blind spot', bx, cy + 4 * ppd + 14); g.fillText('centre of gaze', cx, cy - ppd - 6);
  g.textAlign = 'left'; g.font = `700 12px ${FONT}`; g.fillText('What the eye sees', 10, 18);
}
// Pistenbild jetzt und gewohnt
function drawPictures(cvs) {
  const { g, ink, muted } = chartBase(cvs), W = cvs.width, H = cvs.height, a = cur && cur.a ? cur.a : apprAt(S.t);
  const d = Math.max(400, a.d), pics = [[rwyPicture(d, a.h, S.slope, S.width), 'This runway, from where you are', a.h], [rwyPicture(d, (d + A0.aim) * Math.tan(3 * DEG) / 0.3048, 0, 45), 'Normal runway on the 3° path', null]];
  const night = S.appr === 'black';
  pics.forEach(([pp, cap], i) => {
    // Bildwinkel wächst mit der Nähe: von weit weg vergrössert, damit die Form der Piste zu sehen ist
    const fovd = clamp(16 * 2000 / d, 3, 16), x0 = i * W / 2 + 6, w = W / 2 - 12, top = 26, h = H - 50, ppd = w / fovd;
    const cx = x0 + w / 2, cy = top + h * 0.42;
    g.fillStyle = night ? '#05070c' : '#8fae78'; g.fillRect(x0, top, w, h);
    g.fillStyle = night ? '#0b1226' : '#cfe1f2'; const hz = cy - 3 * ppd; g.fillRect(x0, top, w, Math.max(0, hz - top));
    g.save(); g.beginPath(); g.rect(x0, top, w, h); g.clip();
    g.beginPath(); pp.forEach(([u, v], j) => { const X = cx + u * ppd, Y = cy - v * ppd; j ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath();
    if (night) { g.strokeStyle = '#ffe9b0'; g.lineWidth = 2; g.setLineDash([2, 4]); g.stroke(); g.setLineDash([]); } else { g.fillStyle = '#3b3f45'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1; g.stroke(); }
    g.restore();
    g.fillStyle = ink; g.font = `600 12px ${FONT}`; g.textAlign = 'center'; g.fillText(cap, cx, 16);
    g.fillStyle = muted; g.font = `500 11px ${FONT}`; g.fillText(i ? 'what the pilot expects' : (Math.abs(a.dev) > 80 ? (a.dev < 0 ? 'you are LOW' : 'you are HIGH') : 'on the path') + (fovd < 15 ? ' · zoom ×' + Math.round(16 / fovd) : ''), cx, H - 10);
  });
}
// Seitenansicht des Anflugs (Höhe stark gestreckt)
function drawProfile(cvs) {
  const { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, L = 56, Rr = 14, top = 14, bot = H - 30, o = apprOpts();
  const dMax = A0.d0 + 600, X = d => L + (1 - d / dMax) * (W - L - Rr), Y = h => bot - clamp(h, -50, 2000) / 2000 * (bot - top);
  g.font = `500 11px ${FONT}`; g.strokeStyle = grid; g.fillStyle = muted; g.lineWidth = 1; g.textAlign = 'right';
  for (let h = 0; h <= 2000; h += 500) { g.beginPath(); g.moveTo(L, Y(h)); g.lineTo(W - Rr, Y(h)); g.stroke(); g.fillText(h ? fmt(h) + ' ft' : '0', L - 6, Y(h) + 4); }
  g.textAlign = 'center'; for (let n = 0; n <= 5; n++) g.fillText(n + ' NM', X(n * 1852), H - 10);
  g.strokeStyle = '#16a34a'; g.lineWidth = 2; g.setLineDash([6, 4]); g.beginPath(); for (let d = dMax; d >= 0; d -= 100) { const h = (d + A0.aim) * Math.tan(3 * DEG) / 0.3048; d === dMax ? g.moveTo(X(d), Y(h)) : g.lineTo(X(d), Y(h)); } g.stroke(); g.setLineDash([]);
  g.strokeStyle = '#e8590c'; g.lineWidth = 2.6; g.beginPath(); for (let d = dMax; d >= 0; d -= 100) { const h = R.apprH(d, o); d === dMax ? g.moveTo(X(d), Y(h)) : g.lineTo(X(d), Y(h)); } g.stroke();
  const a = cur && cur.a ? cur.a : apprAt(S.t); g.fillStyle = ink; g.beginPath(); g.arc(X(Math.max(0, a.d)), Y(a.h), 5, 0, TAU); g.fill();
  // Piste
  g.strokeStyle = ink; g.lineWidth = 4; g.beginPath(); g.moveTo(X(0), Y(0)); g.lineTo(W - Rr, Y(0)); g.stroke();
}
function chartBase(cv) { const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); const cs = getComputedStyle(document.documentElement); return { g, ink: cs.getPropertyValue('--ar-text').trim() || TH.ink, muted: cs.getPropertyValue('--ar-muted').trim() || TH.muted, grid: cs.getPropertyValue('--ar-border').trim() || TH.grid }; }
// Verlauf über der Zeit: mehrere Linien (Funktion des Punkts), Wertebereich lo…hi
function timeChart(cvs, r, mark, lines, lo, hi, unit, step) {
  const { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, L = 50, Rr = 12, top = 12, bot = H - 30, T0 = r.T;
  const X = t => L + t / T0 * (W - L - Rr), Y = v => bot - (clamp(v, lo, hi) - lo) / (hi - lo) * (bot - top);
  g.font = `500 11px ${FONT}`; g.strokeStyle = grid; g.lineWidth = 1; g.fillStyle = muted; g.textAlign = 'right';
  for (let v = lo; v <= hi + 1e-9; v += step) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.fillText(Math.round(v) + unit, L - 6, Y(v) + 4); }
  if (lo < 0 && hi > 0) { g.strokeStyle = muted; g.beginPath(); g.moveTo(L, Y(0)); g.lineTo(W - Rr, Y(0)); g.stroke(); }
  for (const [fn, c, w, dash] of lines) {
    g.strokeStyle = c; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); const st = Math.max(1, Math.floor(r.run.length / 500));
    for (let i = 0; i < r.run.length; i += st) { const p = r.run[i], x = X(p.t), y = Y(fn(p)); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.setLineDash([]);
  }
  g.strokeStyle = ink; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(mark), top - 4); g.lineTo(X(mark), bot); g.stroke();
  g.fillStyle = muted; g.textAlign = 'center'; const ts = T0 > 60 ? 20 : 10; for (let t = 0; t <= T0; t += ts) g.fillText(mmss(t), X(t), H - 10);
}
function drawEarChart() {
  const r = earRun(), cvs = $('#earCv'), lg = $('#earLeg');
  if (S.ear === 'spin' || S.ear === 'cor') {
    const lines = [[p => p.rate, '#1d6fe0', 2.6], [p => p.pA[2], '#ff4f93', 2.6]];
    if (S.ear === 'cor') lines.push([p => Math.hypot(p.pA[0], p.pA[1]), '#7c3aed', 2, [5, 3]]);
    timeChart(cvs, r, S.t, lines, -90, 120, '°/s', 30);
    setHtml(lg, '<span><i style="--c:#1d6fe0"></i>Chair turns</span><span><i style="--c:#ff4f93"></i>Felt turning</span>' + (S.ear === 'cor' ? '<span><i style="--c:#7c3aed"></i>Felt tumbling</span>' : ''));
  } else {
    timeChart(cvs, r, S.t, [[p => p.th, '#1d6fe0', 2.6], [p => p.otoTh, '#16a34a', 1.8, [5, 3]], [p => p.fth, '#ff4f93', 2.6]], -30, 30, '°', 10);
    setHtml(lg, '<span><i style="--c:#1d6fe0"></i>Real pitch</span><span><i style="--c:#16a34a"></i>Otoliths say</span><span><i style="--c:#ff4f93"></i>Felt pitch</span>');
  }
}
function drawFlyChart() {
  const r = flyRunOf(), cvs = $('#flyCv'), lg = $('#flyLeg');
  if (S.fly === 'somato') {
    timeChart(cvs, r, S.t, [[p => p.th, '#1d6fe0', 2.6], [p => p.fth, '#ff4f93', 2.6], [p => p.h / 100, '#e8590c', 2, [5, 3]]], -10, 40, '', 10);
    setHtml(lg, '<span><i style="--c:#1d6fe0"></i>Real pitch, °</span><span><i style="--c:#ff4f93"></i>Felt pitch, °</span><span><i style="--c:#e8590c"></i>Altitude, 100 ft</span>');
  } else {
    timeChart(cvs, r, S.t, [[p => p.ph, '#1d6fe0', 2.6], [p => p.fph, '#ff4f93', 2.6]], -50, 50, '°', 25);
    setHtml(lg, '<span><i style="--c:#1d6fe0"></i>Real bank (+ right)</span><span><i style="--c:#ff4f93"></i>Felt bank</span>');
  }
}
function drawDensity() {
  const cvs = $('#denCv'), { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, L = 44, Rr = 10, top = 12, bot = H - 30;
  const X = e => L + (e + 60) / 120 * (W - L - Rr), Y = v => bot - v / 160 * (bot - top);
  g.font = `500 11px ${FONT}`; g.strokeStyle = grid; g.fillStyle = muted; g.lineWidth = 1; g.textAlign = 'right';
  for (let v = 0; v <= 160; v += 40) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.fillText(v + 'k', L - 6, Y(v) + 4); }
  g.textAlign = 'center'; for (let e = -60; e <= 60; e += 20) g.fillText((e > 0 ? e + '° temporal' : e < 0 ? -e + '° nasal' : 'fovea'), X(e), H - 10);
  // auf der Netzhaut: − = nasal (Blinder Fleck bei −15°); ein Ziel 15° zur Schläfe hin bildet sich dort ab
  g.fillStyle = 'rgba(127,142,163,.18)'; g.fillRect(X(-18), top, X(-12) - X(-18), bot - top);
  for (const [fn, c] of [[e => R.cones(e), '#e0a800'], [e => R.rods(e), '#8a3fa8']]) { g.strokeStyle = c; g.lineWidth = 2.4; g.beginPath(); for (let e = -60; e <= 60; e += 0.25) { const y = Y(Math.min(160, fn(e))); e === -60 ? g.moveTo(X(e), y) : g.lineTo(X(e), y); } g.stroke(); }
  const v = eyeSees(); g.strokeStyle = ink; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(-v.e), top); g.lineTo(X(-v.e), bot); g.stroke();
}
function drawDark() {
  const cvs = $('#darkCv'), { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, L = 44, Rr = 10, top = 12, bot = H - 30;
  const X = t => L + t / 35 * (W - L - Rr), Y = v => top + (clamp(v, 0, 6)) / 6 * (bot - top);
  g.font = `500 11px ${FONT}`; g.strokeStyle = grid; g.fillStyle = muted; g.lineWidth = 1; g.textAlign = 'center';
  for (let t = 0; t <= 35; t += 5) { g.fillText(t + ' min', X(t), H - 10); }
  g.textAlign = 'right'; g.fillText('less', L - 6, top + 10); g.fillText('more', L - 6, bot); g.save(); g.translate(12, (top + bot) / 2); g.rotate(-Math.PI / 2); g.textAlign = 'center'; g.fillText('sensitivity', 0, 0); g.restore();
  for (const [fn, c, w, d] of [[R.coneThr, '#e0a800', 1.6, [5, 3]], [R.rodThr, '#8a3fa8', 1.6, [5, 3]], [R.darkThr, ink, 2.6]]) { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(d || []); g.beginPath(); for (let t = 0; t <= 35; t += 0.2) { const y = Y(fn(t)); t ? g.lineTo(X(t), y) : g.moveTo(X(t), y); } g.stroke(); g.setLineDash([]); }
  const t = S.t / 60; g.fillStyle = ink; g.beginPath(); g.arc(X(t), Y(R.darkThr(t)), 5, 0, TAU); g.fill();
}
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }

/* ---------- Ereignisse ---------- */
let evBuilt = null;
function evList(el, Ev) {
  el.innerHTML = Ev.map(e => `<button type="button" class="ev" data-t="${e[0]}"><span>${mmss(e[0])}</span><b>${e[1]}</b><small>${e[2] || ''}</small></button>`).join('');
  el.querySelectorAll('.ev').forEach(b => b.addEventListener('click', () => { setTime(+b.dataset.t); S.play = true; syncUi(); }));
}
function markEv(el) { let last = null; el.querySelectorAll('.ev').forEach(b => { b.classList.remove('now'); if (+b.dataset.t <= S.t + 1e-6) last = b; }); if (last) last.classList.add('now'); }

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall(st) {
  let c = null;
  if (st.k === 'ear') {
    const p = st.p;
    if ((S.ear === 'spin' || S.ear === 'cor') && Math.abs(p.rate) > 20 && Math.abs(p.pA[2]) < 2) c = { k: 'amber', s: 'Illusion', b: 'Turning, but nothing is felt' };
    else if (S.ear === 'spin' && Math.abs(p.rate) < 1 && Math.abs(p.pA[2]) > 5) c = { k: 'red', s: 'Illusion', b: 'Still, but feels like turning ' + (p.pA[2] > 0 ? 'right' : 'left') };
    else if (S.ear === 'cor' && Math.hypot(p.pA[0], p.pA[1]) > 5) c = { k: 'red', s: 'Coriolis illusion', b: 'Tumbling' };
    else if (S.ear === 'accel' && Math.abs(p.fth - p.th) > 5) c = { k: 'red', s: 'Illusion', b: 'Upright, but feels tilted ' + (p.fth > 0 ? 'back' : 'forward') };
  }
  if (st.k === 'fly') {
    const p = st.p;
    if (S.fly === 'somato') {
      const gp = flyRunOf().run.gp;
      if (gp && S.t >= gp && S.t < gp + 5) c = { k: 'red', s: 'GPWS', b: 'DON\'T SINK · PULL UP' };
      else if (p.fth - p.th > 6) c = { k: 'amber', s: 'Somatogravic illusion', b: 'Feels like ' + Math.round(p.fth) + '° nose up' };
    } else if (Math.abs(p.fph - p.ph) > 6) c = { k: 'red', s: S.fly === 'corfly' ? 'Coriolis illusion' : S.fly === 'leans' ? 'The leans' : 'Illusion', b: 'Feels ' + bank(p.fph) + ', really ' + bank(p.ph) };
    else if (S.fly === 'spiral' && p.gam < -4) c = { k: 'amber', s: 'Graveyard spiral', b: 'Descending ' + fmt(-p.V * Math.sin(p.gam * DEG) / 0.3048 * 60 / 100) + '00 ft/min' };
  }
  if (st.k === 'eye') { const v = st.v; if (v.v < 0.15) c = { k: 'red', s: 'Not seen', b: v.why }; else if (S.eye === 'night') c = { k: 'green', s: 'Seen', b: v.why }; }
  if (st.k === 'appr') { const a = st.a; if (a.d > 0 && a.dev < -200 && a.h < 1500) c = { k: 'red', s: 'Too low', b: 'PAPI: ' + (4 - a.papi) + ' red' }; else if (a.d > 0 && a.dev > 200) c = { k: 'amber', s: 'Too high', b: 'PAPI: ' + a.papi + ' white' }; }
  const key = c ? c.k + c.b : '';
  if (callEl._k === key) return; callEl._k = key;
  callEl.className = c ? 'on ' + c.k : ''; callEl.innerHTML = c ? `<small>${c.s}</small><b>${c.b}</b>` : '';
}

/* ---------- Bedienung ---------- */
const sw = (id, k, fn) => { const e = $(id); e.addEventListener('change', () => { S[k] = e.checked; if (fn) fn(); changed(); syncUi(); }); };
sw('#lblBtn', 'labels'); sw('#feltBtn', 'felt');
$('#imcBtn').addEventListener('change', e => act('imc:' + (e.target.checked ? 1 : 0)));
$('#feelBtn').addEventListener('change', e => act('feel:' + (e.target.checked ? 1 : 0)));
$$('#earSeg [data-e]').forEach(b => b.addEventListener('click', () => act('ear:' + b.dataset.e)));
$$('#flySeg [data-f]').forEach(b => b.addEventListener('click', () => act('fly:' + b.dataset.f)));
$$('#eyeSeg [data-y]').forEach(b => b.addEventListener('click', () => act('eye:' + b.dataset.y)));
$$('#apSeg [data-a]').forEach(b => b.addEventListener('click', () => act('appr:' + b.dataset.a)));
$('#gzSl').addEventListener('input', e => { S.gaze = +e.target.value; if (S.mode !== 'eye') setMode('eye', 0, 'all'); changed(); syncUi(); });
$('#focBtn').addEventListener('click', () => act('focus:' + (S.focusFar ? 'near' : 'far')));
$('#slSl').addEventListener('input', e => { S.slope = +e.target.value; S.appr = S.slope ? (S.slope > 0 ? 'up' : 'down') : 'normal'; if (S.width !== 45) S.appr = 'custom'; S.night = false; if (S.mode !== 'appr') setMode('appr', 0, 'side'); changed(); syncUi(); });
$('#wdSl').addEventListener('input', e => { S.width = +e.target.value; S.appr = 'custom'; S.night = false; if (S.mode !== 'appr') setMode('appr', 0, 'side'); changed(); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.t >= runT() - 0.05) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
const tSl = $('#tSl');
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
// Leertaste: Start/Pause; Pfeil links/rechts: Zeit in kleinen Schritten (wie der Regler)
document.addEventListener('keydown', e => {
  if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === ' ') { togglePlay(); e.preventDefault(); }
  else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && runT()) { S.play = false; setTime(S.t + (e.key === 'ArrowRight' ? 1 : -1) * Math.max(1, runT() / 60) * (e.shiftKey ? 5 : 1)); syncUi(); e.preventDefault(); }
});
function setOut(id, v) { const e = $(id); if (e.textContent !== v) e.textContent = v; }
const fmtT = t => S.mode === 'eye' && S.eye === 'night' ? Math.floor(t / 60) + ' min' : mmss(t);
function syncUi() {
  $('#lblBtn').checked = S.labels; $('#feltBtn').checked = S.felt; $('#imcBtn').checked = S.imc; $('#feelBtn').checked = S.feel;
  $$('#earSeg [data-e]').forEach(b => b.setAttribute('aria-pressed', S.mode === 'ear' && b.dataset.e === S.ear));
  $$('#flySeg [data-f]').forEach(b => b.setAttribute('aria-pressed', S.mode === 'fly' && b.dataset.f === S.fly));
  $$('#eyeSeg [data-y]').forEach(b => b.setAttribute('aria-pressed', S.mode === 'eye' && b.dataset.y === S.eye));
  $$('#apSeg [data-a]').forEach(b => b.setAttribute('aria-pressed', S.mode === 'appr' && b.dataset.a === S.appr));
  $('#imcRow').hidden = S.fly === 'somato'; $('#feelRow').hidden = S.fly !== 'somato';
  $('#gzSl').value = S.gaze; setOut('#gzOut', S.gaze ? S.gaze + '° to the right' : 'straight at it');
  $('#focBox').hidden = S.eye !== 'myopia'; $('#focBtn').textContent = S.focusFar ? 'Back to the empty sky' : 'Look at a distant cloud'; $('#focBtn').setAttribute('aria-pressed', S.focusFar);
  $('#darkBox').hidden = S.eye !== 'night';
  $('#slSl').value = S.slope; setOut('#slOut', (S.slope > 0 ? '+' : S.slope < 0 ? '−' : '') + Math.abs(S.slope) + ' %' + (S.slope > 0 ? ' (up)' : S.slope < 0 ? ' (down)' : ' (flat)'));
  $('#wdSl').value = S.width; setOut('#wdOut', S.width + ' m');
  const sa = APPR_SET[S.appr]; setOut('#apCap', sa ? sa.s : 'Your own runway: ' + (S.slope ? Math.abs(S.slope) + ' % ' + (S.slope > 0 ? 'upslope' : 'downslope') + ', ' : '') + S.width + ' m wide');
  const da = R.illusionAngle(S.slope, S.width); setOut('#apAng', S.appr === 'black' ? 'dips far below the glide path' : (Math.abs(da - 3) < 0.05 ? '3.0°, on the glide path' : f1(da) + '° instead of 3° · ' + (da < 3 ? 'too LOW' : 'too HIGH')));
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  const T0 = runT(); $('#timebar').hidden = !T0; tSl.max = T0 || 1; tSl.value = S.t; setOut('#tOut', fmtT(S.t));
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  const ttl = { ear: { spin: 'Spin and stop', cor: 'Head down in a spin', tilt: 'Tilt back', accel: 'Accelerate and brake' }[S.ear], fly: { leans: 'The leans', spiral: 'Graveyard spiral', corfly: 'Coriolis in flight', somato: S.feel ? 'Go-around, flown by feel' : 'Go-around, flown on instruments' }[S.fly], eye: { day: 'Day vision', night: 'Night vision', blind: 'Blind spot', myopia: 'Empty field myopia' }[S.eye], appr: (APPR_SET[S.appr] || { n: 'Approach' }).n }[S.mode];
  setOut('#hudT', ttl);
  uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Canal threshold', 'about 2°/s²'], ['Steady turn no longer felt', 'after 10–20 s'], ['Otoliths', 'gravity + linear acceleration'], ['0.37 g forward feels like', '20° nose up'],
    ['Off-centre viewing', '10–20° beside'], ['Full dark adaptation', 'about 30 min'], ['Blind spot', 'about 15° temporal'], ['Empty field focus', 'about 1–2 m'],
    ['Upslope / narrow', 'feels high → flies low'], ['Downslope / wide', 'feels low → flies high'], ['Black hole', 'flies low'], ['PAPI on path', '2 white, 2 red']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true; uiDirty = true;
}
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); FSKY.k = ''; changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); FSKY.k = ''; changed(); });

/* ---------- Bildschleife ---------- */
function placeAll(dt) {
  const st = state(); cur = st;
  if (st.k === 'ear') placeEar(st.p, dt);
  else if (st.k === 'fly') placeFly(st.p);
  else if (st.k === 'eye') placeEye();
  else placeAppr(st.a);
  if (st.k === 'eye') { const d = Math.max(60, 3000 - 100 * S.t); setLabel(TLB, 'Aircraft', S.eye === 'blind' ? fmt(Math.round(d / 10) * 10) + ' m, collision course' : S.eye === 'night' ? 'a faint light at night' : 'far away'); }
  if (st.k === 'fly') { setLabel(FLB, 'Felt', bank(st.p.fph) + (S.fly === 'somato' ? ', ' + pitch(st.p.fth) : '')); setLabel(RLB, 'Real', S.fly === 'somato' ? pitch(st.p.th) : bank(st.p.ph)); }
  if (st.k === 'appr') setLabel(ACLB, 'A321neo', ft(st.a.h) + ', ' + (Math.abs(st.a.dev) < 60 ? 'on the path' : ft(Math.abs(st.a.dev)) + (st.a.dev < 0 ? ' low' : ' high')));
  if (st.k === 'appr') setLabel(ALB, 'Flown path', S.appr === 'black' ? 'keeps the runway lights at the same angle' : 'keeps the familiar picture');
}
let last = performance.now(), lastUi = 0;
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 200 : 500)) return; lastPanel = now;
  const vis = n => !$('[data-panel=' + n + ']').hidden;
  if (S.mode === 'ear' && vis('ear')) { drawEarChart(); const e = $('#earEv'), k = 'e' + S.ear; if (evBuilt !== k) { evBuilt = k; evList(e, earRun().ev); } markEv(e); }
  if (S.mode === 'fly' && vis('fly')) { drawFlyChart(); const e = $('#flyEv'), k = 'f' + S.fly + S.feel; if (evBuilt !== k) { evBuilt = k; evList(e, flyRunOf().ev); } markEv(e); }
  if (S.mode === 'eye' && vis('eye')) { drawSeen($('#seenCv')); drawDensity(); if (S.eye === 'night') drawDark(); const v = eyeSees(); setOut('#seenCap', v.why + '.'); }
  if (S.mode === 'appr' && vis('appr')) { drawPictures($('#picCv')); drawProfile($('#proCv')); }
}
function tick(now) {
  requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play && runT() > 0) { S.t = Math.min(runT(), S.t + dt * speed()); if (S.t >= runT()) { S.play = false; syncUi(); } }
  dirty = true;
  placeAll(dt);
  followCam();
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e);
    if (u >= 1) tw = null; camera.lookAt(controls.target);
  } else if (controls.enabled) controls.update();
  if (now - lastUi > 200 || uiDirty) {
    lastUi = now; uiDirty = false;
    const hh = hudHtml(cur); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } hudTab.hidden = !hh;
    hudCv.hidden = !(cur.k === 'fly' || cur.k === 'eye');
    if (cur.k === 'fly') drawADI(hudCv, cur.p); else if (cur.k === 'eye') drawSeen(hudCv);
    setOut('#hudCap', S.mode === 'fly' || S.mode === 'ear' ? 'Pink: what is felt' : S.mode === 'appr' ? 'PAPI: ' + cur.a.papi + ' white, ' + (4 - cur.a.papi) + ' red' : '');
    setOut('#tOut', fmtT(S.t));
    if (document.activeElement !== tSl) tSl.value = S.t;
  }
  if (A321 && A321.fanSeen && A321.fanSeen()) dirty = true;   // Fans drehen: weiter zeichnen, solange sie im Bild zu sehen sind
  if (dirty) { renderer.render(scene, camera); updLabels(); dirty = false; }
  updCall(cur);
  if (callEl.classList.contains('on')) $('#hint').classList.add('gone');
  drawPanels(now);
}

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme();
const TAB_MODE = { ear: 'ear', fly: 'fly', eye: 'eye', appr: 'appr' };
Rahmen.init({ onTab: n => { if (TAB_MODE[n] && S.mode !== TAB_MODE[n]) { setMode(TAB_MODE[n], TAB_MODE[n] === 'eye' && S.eye === 'night' ? 1800 : 0); S.play = true; } syncUi(); }, onLayout: resize });
setMode('ear', 0, 'all'); resize(); syncUi(); go('all', true);
$('#load').classList.add('done');
setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
window.ORI = { S, go, act, openLesson, setMode, setTime, syncUi, camera, controls, R, state, LESSONS };
