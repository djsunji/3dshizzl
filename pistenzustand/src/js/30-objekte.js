// Gegenstände: Dejans A321neo (Drehpunkt am Hauptfahrwerk, Fans, Klappen, Spoiler, Umkehrschub der LEAP-1A), Schatten, Reifenrauch,
// Gischt aus Wasser, Matsch und Schnee hinter den Rädern, Schneewolken vor dem Umkehrschub, Bugwelle beim Aquaplaning,
// dazu die Zeichen im Bild: Drittel mit Code, Marken, gebrauchte Strecke gegen die LDA, Windsack.
const craft = new T.Group(); craft.rotation.order = 'YZX'; scene.add(craft);
const body = new T.Group(); craft.add(body);
let A321 = null; const FANS = [], ACL = [], BEAMS = [];
let ENGX = 10, ENGZ = 5.75;
try {
  A321 = window.makeA321(T, renderer);
  A321.ROOT.traverse(c => {
    if (c.isSprite && c.userData && /^(nav|strobe|land|beaconT|beaconB)$/.test(c.userData.kind)) { ACL.push(c); c.material.toneMapped = false; c.material.depthWrite = false; }
    else if (c.userData && c.userData.kind === 'beam') { c.visible = false; BEAMS.push(c); }
    else if (c.isSprite) c.visible = false;
    if (c.isMesh) c.castShadow = true; });
  if (A321.G && A321.G.glow) A321.G.glow.visible = true;
  A321.ROOT.position.set(-(A321.OX - 21.97), 0, 0);
  body.add(A321.ROOT);
  for (const f of A321.fans) FANS.push({ set: v => f.set(v), left: f.left, a: 0, w: 1, target: 1 });
  if (A321.DIM && A321.DIM.eng) { ENGX = 21.97 - A321.DIM.eng.x; ENGZ = Math.abs(A321.DIM.eng.z); }
} catch (e) { console.error('A321', e); const j = makeJet(44.5, '#d6246e'); body.add(j); }
let cfgNow = '';
// Fahrwerk 0 … 1, Klappenstufe, Spoiler 0 … 1, Seitenruder −1 … 1, Umkehrschub 0 … 1
function setCfg(g, f, spd, rud, rev) {
  const key = [g, f, spd, rud, rev].map(v => v.toFixed(2)).join('/'); if (!A321 || key === cfgNow) return; cfgNow = key;
  const F = A321.FLAPS, i0 = Math.floor(f), i1 = Math.min(F.length - 1, i0 + 1), u = f - i0, fl = [0, lerp(F[i0][1], F[i1][1], u), lerp(F[i0][2], F[i1][2], u)];
  for (const s of A321.surfs) { let a = 0;
    if (s.type === 'flap') a = s.sd * fl[1] * DEG; else if (s.type === 'slat') a = -s.sd * fl[2] * DEG;
    else if (s.type === 'gs') a = -s.sd * spd * 55 * DEG; else if (s.type === 'mfs') a = -s.sd * spd * 40 * DEG; else if (s.type === 'rud') a = rud * 25 * DEG;
    s.piv.quaternion.setFromAxisAngle(s.axis, a); }
  if (A321.ENG) for (const E of A321.ENG) if (E.setReverser) E.setReverser(clamp(rev, 0, 1));
}
// Schatten des Flugzeugs
const shTex = cnvT(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,0.42)'); g.addColorStop(0.6, 'rgba(0,0,0,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }, false);
const blob = new T.Mesh(new T.PlaneGeometry(44, 38), new T.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -9, polygonOffsetUnits: -40, toneMapped: false }));
blob.rotation.x = -Math.PI / 2; blob.renderOrder = 8; scene.add(blob);

/* ---------- Teilchen: Gischt, Schnee, Rauch ---------- */
const puffTex = cnvT(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.45, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
const dropTex = cnvT(64, 64, x => { x.clearRect(0, 0, 64, 64); for (let i = 0; i < 60; i++) { const a = rnd() * TAU, r = Math.pow(rnd(), 0.7) * 28, s = 1 + rnd() * 2.4; x.fillStyle = `rgba(255,255,255,${0.35 + rnd() * 0.6})`; x.beginPath(); x.arc(32 + Math.cos(a) * r, 32 + Math.sin(a) * r, s, 0, TAU); x.fill(); } });
const PT = [];
for (let i = 0; i < 260; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, opacity: 0, toneMapped: false })); s.visible = false; s.renderOrder = 25; scene.add(s); PT.push({ s, life: 0 }); }
let ptI = 0;
const KIND = {
  water: { col: '#e6eef6', tex: 'drop', s0: 0.9, s1: 3.2, op: 0.55, life: 0.9, g: 6, drag: 1.6 },
  mist:  { col: '#eef3f8', tex: 'puff', s0: 1.6, s1: 7, op: 0.32, life: 1.6, g: -0.3, drag: 2.2 },
  slush: { col: '#9a9a94', tex: 'drop', s0: 0.8, s1: 2.4, op: 0.85, life: 0.8, g: 9, drag: 1.3 },
  snow:  { col: '#f6f8fc', tex: 'puff', s0: 1.8, s1: 8.5, op: 0.6, life: 2.2, g: -0.2, drag: 1.9 },
  smoke: { col: '#e4e4e4', tex: 'puff', s0: 1.2, s1: 6, op: 0.7, life: 2.0, g: -0.4, drag: 2.5 },
  bow:   { col: '#f2f7fc', tex: 'drop', s0: 0.6, s1: 1.6, op: 0.75, life: 0.35, g: 4, drag: 3 },
};
function emit(kind, p, v) {
  const K = KIND[kind], o = PT[ptI = (ptI + 1) % PT.length];
  o.k = K; o.p = p.clone(); o.v = v.clone(); o.life = K.life * (0.8 + 0.4 * rnd()); o.age = 0;
  const m = o.s.material; m.map = K.tex === 'drop' ? dropTex : puffTex; m.color.set(K.col); m.rotation = rnd() * TAU; m.needsUpdate = true;
  o.s.visible = true; o.s.position.copy(p);
}
function stepParticles(dt) {
  if (!dt) return;
  let any = false;
  for (const o of PT) { if (!o.s.visible) continue; o.age += dt; if (o.age >= o.life) { o.s.visible = false; continue; } any = true;
    const K = o.k, u = o.age / o.life; o.v.multiplyScalar(Math.max(0, 1 - K.drag * dt)); o.v.y -= K.g * dt; o.p.addScaledVector(o.v, dt); if (o.p.y < 0.1) { o.p.y = 0.1; o.v.y = 0; }
    o.s.position.copy(o.p); o.s.scale.setScalar(lerp(K.s0, K.s1, Math.sqrt(u))); o.s.material.opacity = K.op * (1 - u) * smooth(u, 0, 0.08) * (U.uDark.value > 0.5 ? 0.6 : 1); }
  if (any) dirty = true;
}
// Was die Räder hochwerfen: je nach Belag unter dem Flugzeug
const _p = V(0, 0, 0), _v = V(0, 0, 0);
let emitAcc = 0;
function sprayFrom(s, dt) {
  if (!s || s.h > 0.2 || !dt) return;
  const gs = s.gs || 0, raw = S.th[clamp(Math.floor(s.x / L3), 0, 2)] || { k: 'dry' }, k = raw.k, d = raw.d || 0, cov = (raw.cov == null ? 100 : raw.cov) / 100;
  if (s.x < -5 || s.x > RW.L + 5 || Math.abs(s.z || 0) > RW.H + 4) return;
  const yaw = s.yaw || 0, cx = Math.cos(yaw), sz = Math.sin(yaw);
  const W = (lx, lz) => V(s.x + lx * cx - lz * sz, 0.35, (s.z || 0) + lx * sz + lz * cx);
  const sp = clamp((gs - 8) / 55, 0, 1.2);
  let rate = 0, kind = null, mist = 0;
  if (k === 'water' || k === 'wetice' || k === 'watercomp') { kind = 'water'; rate = (8 + d * 6) * cov; mist = 0.6; }
  else if (k === 'wet' || k === 'slip') { kind = 'water'; rate = 5; mist = 0.45; }
  else if (k === 'slush') { kind = 'slush'; rate = (10 + d * 5) * cov; mist = 0.25; }
  else if (k === 'wetsnow' || k === 'drysnow' || k === 'snowcomp' || k === 'snowice') { kind = 'snow'; rate = (6 + d * 1.6) * cov; }
  if (!kind || sp <= 0) return;
  emitAcc += rate * sp * dt * (matchMedia('(pointer: coarse)').matches ? 0.6 : 1);
  while (emitAcc >= 1) { emitAcc -= 1;
    const sd = rnd() < 0.5 ? 1 : -1, nose = rnd() < 0.18;
    _p.copy(nose ? W(16.3, 0) : W(-0.8, sd * 3.6)); _p.y = 0.4;
    const fwd = gs * (kind === 'snow' ? 0.35 : 0.55);
    _v.set(fwd * cx + (rnd() - 0.5) * 2, (kind === 'snow' ? 1.5 : 2.5) + rnd() * (kind === 'snow' ? 3 : 3.5), (nose ? (rnd() - 0.5) * 9 : sd * (2 + rnd() * 5)) + fwd * sz);
    emit(kind, _p, _v);
    if (mist && rnd() < mist * 0.5) { _v.multiplyScalar(0.6); _v.y += 1; emit('mist', _p, _v); }
  }
  // Bugwelle vor den Hauptfahrwerken beim Aquaplaning
  if (s.aq > 0.5 && rnd() < dt * 40) for (const sd of [1, -1]) { _p.copy(W(0.9, sd * 3.6)); _p.y = 0.2; _v.set(gs * 0.9, 1.4 + rnd(), sd * (3 + rnd() * 3)); emit('bow', _p, _v); }
  // Umkehrschub bläst Schnee, Matsch und Wasser nach vorn hoch
  if ((s.rev || 0) > 0.35 && (kind === 'snow' || kind === 'slush' || kind === 'water') && rnd() < dt * 26 * s.rev) for (const sd of [1, -1]) {
    _p.copy(W(ENGX - 1, sd * (ENGZ + 1.5))); _p.y = 1.2;
    _v.set((gs * 0.55 + 18 + rnd() * 10) * cx, 3 + rnd() * 5, sd * (5 + rnd() * 8));
    emit(kind === 'snow' ? 'snow' : 'mist', _p, _v);
  }
}
// Reifenrauch beim Aufsetzen auf trockener oder nasser Piste
function smokeAt(x, z) { for (const sd of [1, -1]) for (let i = 0; i < 3; i++) { _p.set(x, 0.5, z + sd * 3.6); _v.set(30 + rnd() * 10, 1 + rnd(), sd * rnd() * 2); emit('smoke', _p, _v); } }

/* ---------- Zeichen im Bild ---------- */
const OV = new T.Group(); scene.add(OV);
// Drittel: Grenzen neben der Piste und ein Schild mit dem Code je Drittel
const thirdL = tubes(2); thirdL.renderOrder = 20; OV.add(thirdL);
{ const Lz = []; for (const x of [0, L3, 2 * L3, RW.L]) for (const sd of [1, -1]) Lz.push({ p: [V(x, 0.3, sd * (RW.H + 3)), V(x, 0.3, sd * (RW.H + 16))], c: '#ffffff', a: 0.85 }); tubeGeo(Lz, thirdL.geometry); }
const TLAB = [0, 1, 2].map(i => label('code', () => V((i + 0.5) * L3, 2, -RW.H - 10), () => true, 2));
// Marken: senkrechte Stäbe links der Piste mit Beschriftung
const markL = tubes(2); markL.renderOrder = 23; OV.add(markL);
const MARKS = [...Array(8)].map((_, i) => ({ o: label('v', () => MARKS[i].p, () => MARKS[i].on && S.t >= MARKS[i].t - 1e-6, 1), p: V(), on: false, t: 0 }));
// gebrauchte Strecke und LDA links der Piste
const reqL = tubes(3); reqL.renderOrder = 23; OV.add(reqL);
const REQ = [0, 1].map(i => ({ o: label('dim', () => REQ[i].p, () => REQ[i].on && S.t >= REQ[i].t - 1e-6, 2), p: V(), on: false, t: 0 }));
// Weg auf der Piste (seitlich abweichend beim Seitenwind)
const pathDone = tubes(3.2); pathDone.renderOrder = 22; OV.add(pathDone);
// Seitenwind: Pfeil über der Piste
const windL = tubes(4); windL.renderOrder = 24; OV.add(windL);
const windLab = label('dim', () => V(RW.L * 0.33, 14, -(S.xw > 0 ? 1 : -1) * (RW.H + 40)), () => S.mode === 'ldg' && S.xw !== 0, 3);
function buildWind() {
  const on = S.mode === 'ldg' && S.xw !== 0; windL.visible = on; if (!on) return;
  const sd = S.xw > 0 ? 1 : -1, len = 10 + Math.abs(S.xw) * 1.3, L = [];
  for (const x of [RW.L * 0.15, RW.L * 0.33, RW.L * 0.5]) { const z0 = -sd * (RW.H + 40), z1 = z0 + sd * len; L.push({ p: [V(x, 8, z0), V(x, 8, z1)], c: '#1d6fe0', a: 0.95 }, { p: [V(x - 4, 8, z1 - sd * 6), V(x, 8, z1), V(x + 4, 8, z1 - sd * 6)], c: '#1d6fe0', a: 0.95 }); }
  tubeGeo(L, windL.geometry);
  setLabel(windLab, `Crosswind ${Math.abs(S.xw)} kt <small>from the ${sd > 0 ? 'left' : 'right'}</small>`, '#1d6fe0');
}
// Windsack: zeigt mit dem Wind (Gegen- und Seitenwind)
function setSock() {
  if (!WSOCK.piv) return;
  const hw = S.mode === 'ldg' || S.mode === 'to' ? S.wind : 0, xw = S.mode === 'ldg' ? S.xw : 0, sp = Math.hypot(hw, xw);
  // Wind weht von vorne (−x Richtung Flugzeug) und von links (xw > 0: von links = von −z) nach hinten bzw. nach rechts
  const a = Math.atan2(xw, -hw || -0.001);
  WSOCK.piv.rotation.y = -a + Math.PI;
  WSOCK.sock.rotation.y = 0; WSOCK.sock.scale.set(1, sp < 3 ? 0.6 : 1, 1); WSOCK.sock.rotation.z = Math.PI / 2 + (sp < 3 ? 0.9 : sp < 10 ? 0.35 : 0);
}

/* ---------- Lichter am Flugzeug ---------- */
function acLights(time) {
  const d = U.uDark.value > 0.5, ph = time % 1.2, strobe = (ph < 0.05) || (ph > 0.15 && ph < 0.2), b = time % 1.0, on = S.mode !== 'wx';
  const murk = clamp(S.sky * 0.7 + (S.pr ? S.pi * 0.6 : 0), 0, 1), mk = 1 + 1.3 * murk; // im Regen und unter tiefen Wolken leuchten die Lichter stärker, die Kegel werden sichtbar
  for (const c of BEAMS) c.visible = on && (d || murk > 0.35);
  for (const c of ACL) { const k = c.userData.kind, z = c.userData.size || 1; let sc = 0.001;
    if (k === 'nav') sc = z * (d ? 1.25 : 0.55);
    else if (k === 'land') sc = on ? (d ? 3.2 : 1.5 * mk) : 0.001;
    else if (k === 'strobe') sc = on && strobe ? (d ? 6 : 3 * mk) : 0.001;
    else if (k === 'beaconT') sc = b < 0.12 ? (d ? 3.4 : 1.6) : 0.001;
    else if (k === 'beaconB') sc = b > 0.5 && b < 0.62 ? (d ? 3.4 : 1.6) : 0.001;
    c.scale.setScalar(sc); }
}
