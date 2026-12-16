/* ====================== BEDIENUNG, SIMULATION, DARSTELLUNG ====================== */
const $ = id => document.getElementById(id);
const REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const PHONE = window.matchMedia ? window.matchMedia('(max-width: 820px)') : { matches: false };
const TOUCH = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
const S = { wedge: 180, cutRot: false, ax: null, explode: 0, exTo: null, lbl: 'teile', lblSys: false, flow: true, sel: null, selT: 0, rotOnly: false, iso: null, preset: 'cut', fitAll: false };
let dirty = true;
const fmt = (x, d) => { const p = Math.abs(x).toFixed(d || 0).split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return (x < 0 ? '−' : '') + p.join('.'); };
const hex = n => '#' + ('00000' + n.toString(16)).slice(-6);
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const _v = new T.Vector3(), _m4b = new T.Matrix4(), _col = new T.Color(), _sph = new T.Spherical();

const CATS = [
  ['Propeller and gearbox', ['spinner', 'blades', 'hub', 'rgb', 'gears', 'tq']],
  ['Compressors and combustor', ['inletcase', 'lpc', 'icc', 'hpc', 'comb']],
  ['Turbines and exhaust', ['hpt', 'lpt', 'tsc', 'pt', 'exh']],
  ['Shafts and bearings', ['nl', 'nh', 'npt', 'brg']],
  ['Nacelle and mounts', ['intake', 'cowl', 'jet', 'mounts']],
  ['Accessories and systems', ['agb', 'start', 'fadec', 'oil', 'fuel', 'ign', 'bleed', 'propctl', 'rgbacc', 'sens', 'fire']]
];
const SHORT = { hub: 'Propeller hub', rgb: 'Reduction gearbox', gears: 'Gears', tq: 'Drive shaft', icc: 'Intermediate case', hpc: 'Centrifugal compressor', comb: 'Combustor', tsc: 'Turbine support case', nl: 'NL shaft', nh: 'NH shaft', npt: 'NPT shaft', brg: 'Bearings', intake: 'Air intake', cowl: 'Nacelle', agb: 'Accessory gearbox', fadec: 'Control unit', bleed: 'Bleed air', rgbacc: 'Generator and hydraulic pump', mounts: 'Engine mount', ign: 'Ignition' };
CATS.forEach(g => g[1].forEach(id => { byId[id].cat = g[0]; }));

/* ---------- Bauteile vorbereiten ---------- */
scene.updateMatrixWorld(true);
const rMax = b => Math.max(Math.hypot(b.max.y, b.max.z), Math.hypot(b.min.y, b.min.z), Math.hypot(b.max.y, b.min.z), Math.hypot(b.min.y, b.max.z));
function compBox(c) {
  const box = new T.Box3(), tmp = new T.Box3();
  c.g.traverse(o => {
    if (!o.isMesh || o.userData.nopick || o.userData.dep) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    const b = o.geometry.boundingBox, e = o.matrixWorld.elements;
    /* Kränze drehen um ihre eigene Achse, die nicht die Triebwerksachse sein muss (Propeller, Vorgelegewellen) */
    if (o.isInstancedMesh && o.count > 2) { const R = rMax(b); tmp.min.set(b.min.x + e[12], e[13] - R, e[14] - R); tmp.max.set(b.max.x + e[12], e[13] + R, e[14] + R); }
    else tmp.copy(b).applyMatrix4(o.matrixWorld);
    box.union(tmp);
  });
  return box;
}
/* Stützpunkte der Aussenform für das Einpassen der Kamera: Drehkörper als Kreise, alles andere als ausgedünnte Eckpunkte */
function compPts(c) {
  const out = [], v = new T.Vector3(), BINS = 10;
  const circle = (x, R, y0, z0) => { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; out.push(x, y0 + R * Math.cos(a), z0 + R * Math.sin(a)); } };
  c.g.traverse(o => {
    if (!o.isMesh || o.userData.nopick || o.userData.dep) return;
    const g = o.geometry, pa = g.attributes.position, n = pa.count; if (!g.boundingBox) g.computeBoundingBox();
    const b = g.boundingBox, e = o.matrixWorld.elements;
    if (o.isInstancedMesh && o.count > 5) { const R = rMax(b); circle(b.min.x + e[12], R, e[13], e[14]); circle(b.max.x + e[12], R, e[13], e[14]); return; }
    if (o.isInstancedMesh) {
      const st = Math.max(1, Math.floor(n / 40));
      for (let k = 0; k < o.count; k++) { o.getMatrixAt(k, _m4b); _m4b.premultiply(o.matrixWorld); for (let i = 0; i < n; i += st) { v.fromBufferAttribute(pa, i).applyMatrix4(_m4b); out.push(v.x, v.y, v.z); } }
      return;
    }
    const sy = b.max.y - b.min.y, sz = b.max.z - b.min.z, pure = Math.abs(e[0] - 1) + Math.abs(e[5] - 1) + Math.abs(e[10] - 1) < 1e-6;      // nur verschoben, nicht gedreht
    if (pure && Math.abs(b.min.y + b.max.y) < 0.06 * sy + 0.01 && Math.abs(b.min.z + b.max.z) < 0.06 * sz + 0.01 && Math.abs(sy - sz) < 0.1 * sy + 0.01) {
      const R = new Float32Array(BINS), L = (b.max.x - b.min.x) || 1e-6;
      for (let i = 0; i < n; i++) { const k = Math.min(BINS - 1, ((pa.getX(i) - b.min.x) / L * BINS) | 0), r = Math.hypot(pa.getY(i), pa.getZ(i)); if (r > R[k]) R[k] = r; }
      for (let k = 0; k < BINS; k++) if (R[k] > 0) { circle(b.min.x + e[12] + L * k / BINS, R[k], e[13], e[14]); circle(b.min.x + e[12] + L * (k + 1) / BINS, R[k], e[13], e[14]); }
      return;
    }
    const st = Math.max(1, Math.floor(n / 220));
    for (let i = 0; i < n; i += st) { v.fromBufferAttribute(pa, i).applyMatrix4(o.matrixWorld); out.push(v.x, v.y, v.z); }
  });
  return new Float32Array(out);
}
comps.forEach(c => {
  if (c.dep) c.dep.forEach(d => d.o.traverse(x => { x.userData.dep = true; }));
  c.pts = compPts(c);
  c.g.traverse(o => { if (o.isMesh) o.userData.cid = c.id; });
  c.planes = [new T.Plane(), new T.Plane()]; c.off = new T.Vector3();
  c.anchorV = P3(c.anchor[0], c.anchor[1], c.anchor[2]);
  c.box = compBox(c);
});
/* Die Propellerblätter drehen sichtbar durchs Bild: solange der Propeller läuft, verdecken sie für die Beschriftung nichts */
const BL = byId.blades; BL.free = true;
/* Explosionsbild in vier Reihen: oben die Gondel mit dem Abgasrohr, in der Mitte die Module auf der Achse, darunter Einlauf, Wellen und Lager, unten die Systeme als Ganzes.
   Die Propellerblätter werden zusätzlich radial aus der Nabe gezogen (radEx), das hält das Bild kurz */
const EXKIT = [1.6, -2.7, 0];
const EX = {
  spinner: [-1.35, 0, 0], blades: [-0.4, 0, 0], hub: [-0.4, 0, 0], rgb: [0, 0.95, 0], gears: [0, 0, 0], tq: [0.24, 0, 0], inletcase: [0.58, 0, 0], lpc: [0.82, 0, 0], icc: [1.06, 0, 0], hpc: [1.30, 0, 0],
  comb: [1.74, 0, 0], hpt: [2.18, 0, 0], lpt: [2.42, 0, 0], tsc: [2.66, 0, 0], pt: [2.94, 0, 0], exh: [3.22, 0, 0],
  cowl: [1.3, 2.15, 0], jet: [1.65, 2.15, 0], intake: [0.45, -1.25, 0], npt: [2.35, -0.9, 0], nl: [2.35, -1.1, 0], nh: [2.35, -1.3, 0], brg: [2.35, -1.62, 0]
};
BL.radEx = 0.5;
/* im Explosionsbild sitzen die Schilder dicht am Teil: über der Achsreihe in vier Höhen gestaffelt, negative Werte hängen unter dem Teil */
const EXL = { spinner: 30, blades: 30, hub: 30, rgb: 30, gears: -100, tq: -62, inletcase: 30, lpc: 58, icc: 86, hpc: 114, comb: 30, hpt: 58, lpt: 86, tsc: 114, pt: 30, exh: 58, cowl: 30, jet: 30, intake: -30, npt: 26, nl: -26, nh: -26, brg: -26 };
comps.forEach(c => { c.ex = EX[c.id] || EXKIT; });
byId.comb.mats[1].userData.hot = 0.5; byId.hpt.mats[0].userData.hot = 0.3; byId.hpt.mats[1].userData.hot = 0.36; byId.lpt.mats[0].userData.hot = 0.2; byId.lpt.mats[1].userData.hot = 0.24;
const HOTS = [byId.comb, byId.hpt, byId.lpt];
const HOTC = lin(0xff5a14), SELC = lin(0x9a6400);

/* ---------- Triebwerkszustand ----------
   nh, nl: Drehzahlen des Gasgenerators (1 = 100 %), np: Propellerdrehzahl in min-1, pf: Wellenleistung als Anteil von 5 071 shp (3 781 kW),
   beta: Blattwinkel bei 0,7 R in Grad, pla: Leistungshebel in Grad (0 = voller Rückschub, 20 = Disc, 35 = Flugleerlauf, 80 = Raste).
   Alle Kennlinien sind Näherungen mit den veröffentlichten Eckwerten, keine Herstellerdaten */
const B_FTH = 84.45, B_FI = 16, B_REV = -19.3, NP100 = 1020, NP_MIN = 660, IDLE_H = 0.642, PF_GI = 0.02, PF_FI = 0.06, PF_REV = 1119 / 3781, KW100 = 3781;
const RATE = { 1020: ['NTOP, take-off power', 4580 / 5071], 900: ['MCL, climb power', 4058 / 5071], 850: ['MCR, cruise power', 3947 / 5071] };
const E = { master: false, lit: false, starting: false, pla: 35, feather: false, npSel: 1020, nh: 0, nl: 0, np: 0, pf: 0, trq: 0, itt: 15, ff: 0, st: false, ign: false, fuel: false, hbov: false, tFuel: 0, heat: 0, beta: B_FTH, thr: 0, angL: 0, angH: 0, angPT: 0 };
/* Darstellung: alle Wellen drehen 300-mal langsamer als in Wirklichkeit, die Verhältnisse untereinander stimmen */
const SLOW = 300, W_H = 31150 * TAU / 60 / SLOW, W_L = 27000 * TAU / 60 / SLOW, W_PT = NP100 * TAU / 60 / SLOW / GEAR.iP, ANG_MOD = TAU * GEAR.z2 * GEAR.z4;
/* Leistung, die der Propeller am Stand bei 1 020 min-1 aufnimmt, über dem Blattwinkel (Anteil von 5 071 shp) */
const kOf = b => b >= B_FI ? 0.21 + 0.79 * Math.pow((b - B_FI) / 19, 1.25) : b >= 0 ? 0.074 + 0.136 * Math.pow(b / B_FI, 1.2) : 0.074 + 0.292 * Math.pow(b / B_REV, 1.3);
const bOf = g => g <= 0.21 ? B_FI : B_FI + 19 * Math.pow((g - 0.21) / 0.79, 0.8);
const nhOf = pf => IDLE_H + 0.358 * Math.pow(clamp((pf - PF_GI) / 0.98, 0, 1), 0.55);
const pfOf = nh => nh >= IDLE_H ? PF_GI + 0.98 * Math.pow(clamp((nh - IDLE_H) / 0.358, 0, 1), 1 / 0.55) : PF_GI * Math.pow(Math.max(nh, 0) / IDLE_H, 3);
const nlOf = nh => nh >= IDLE_H ? 0.5 + 0.5 * Math.pow(clamp((nh - IDLE_H) / 0.358, 0, 1), 0.8) : 0.5 * Math.pow(Math.max(nh, 0) / IDLE_H, 1.7);
const ittOf = pf => 480 + 340 * Math.pow(pf, 0.6), ffOf = pf => 140 + 840 * Math.pow(pf, 0.95);
/* Hebelstellung -> verlangte Leistung und, im Bodenbereich unter Flugleerlauf, direkt der Blattwinkel */
function command() {
  const a = E.pla; let pf, beta = null;
  if (E.feather) return { pf: PF_GI, beta: B_FTH };
  if (a >= 35) pf = lerp(PF_FI, RATE[E.npSel][1], Math.pow((a - 35) / 45, 1.2));
  else if (a >= 20) { const k = (a - 20) / 15; beta = B_FI * k; pf = lerp(PF_GI, PF_FI, k); }
  else { const k = 1 - a / 20; beta = B_REV * k; pf = lerp(PF_GI, PF_REV, Math.pow(k, 1.1)); }
  /* im Bodenbereich hält die Regelung die Propellerdrehzahl über den Kraftstoff auf mindestens 660 min-1 */
  if (beta != null) pf = Math.max(pf, kOf(beta) * Math.pow(NP_MIN / NP100, 3));
  return { pf, beta };
}
let pitchSet = null;
function setPitch(b) { if (b === pitchSet) return; pitchSet = b; const r = b * PI / 180; PROP.piv.forEach(p => { p.rotation.y = r; }); }
function stepEngine(dt) {
  const cmd = command(); let tgt = 0;
  if (E.master) {
    if (!E.lit) {
      /* Anlassen: der Starter-Generator dreht den Hochdruckläufer, Zündung an, Kraftstoff, Zünden */
      E.starting = true; E.st = true;
      E.nh += ((0.30 - E.nh) * 0.34 + 0.012) * dt;
      if (E.nh >= 0.08) { E.ign = true; E.fuel = true; E.tFuel += dt; if (E.tFuel > 1.0) E.lit = true; }
    } else {
      tgt = E.starting ? IDLE_H : nhOf(cmd.pf); const rate = E.starting ? 0.075 : (tgt > E.nh ? 0.09 : 0.12);
      E.nh += clamp(tgt - E.nh, -rate * dt, rate * dt);
      if (E.starting) { if (E.nh >= 0.50) E.st = E.ign = false; if (E.nh >= IDLE_H - 0.001) E.starting = false; }
    }
  } else {
    E.lit = E.fuel = E.ign = E.st = E.starting = false; E.tFuel = 0;
    E.nh = Math.max(0, E.nh - (E.nh * 0.42 + 0.004) * dt);
  }
  const run = E.lit && !E.starting;
  const nle = nlOf(E.nh); E.nl += (nle - E.nl) * Math.min(1, dt * (nle > E.nl ? 1.6 : 0.8));
  if (!E.master && E.nl < 0.0015) E.nl = 0;
  E.pf = E.lit ? pfOf(E.nh) : 0;
  E.hbov = E.nh > 0.03 && (!run || E.nh < 0.80 || Math.abs(tgt - E.nh) > 0.03);
  /* Propeller: ohne Öldruck und in Segelstellung stehen die Blätter bei 84,45°. Im Flugbereich stellt der Regler den Blattwinkel so,
     dass die gewählte Drehzahl gehalten wird, solange die Leistung dafür reicht. Darunter liegt das Blatt am Anschlag Flugleerlauf */
  const nS = E.npSel / NP100, bT = (!run || E.feather) ? B_FTH : cmd.beta != null ? cmd.beta : bOf(E.pf / (nS * nS * nS));
  if (E.beta !== bT) E.beta += clamp(bT - E.beta, -16 * dt, 14 * dt);
  setPitch(E.beta);
  const n0 = E.np / NP100, nEq = E.pf > 0 ? Math.cbrt(E.pf / kOf(E.beta)) : 0;
  let n1 = n0 + (nEq - n0) * Math.min(1, dt / (nEq > n0 ? 0.8 : E.pf > 0 ? 1.1 : 2.6));
  if (!E.lit && n1 < 0.002) n1 = 0;
  E.np = n1 * NP100; E.trq = n1 > 0.03 ? 100 * E.pf / n1 : 0;
  E.thr = (E.beta >= B_FI ? 1 - sstep(45, B_FTH, E.beta) : E.beta >= 0 ? E.beta / B_FI : E.beta / -B_REV) * Math.pow(E.pf, 0.667);
  const ittT = E.lit ? (E.starting ? 650 : ittOf(E.pf)) : 15;
  E.itt += (ittT - E.itt) * Math.min(1, dt * (E.lit ? (ittT > E.itt ? 1.1 : 0.5) : 0.16));
  const ffT = E.fuel ? (E.lit ? (E.starting ? lerp(75, 150, clamp((E.nh - 0.12) / 0.5, 0, 1)) : ffOf(E.pf)) : 60) : 0;
  E.ff += (ffT - E.ff) * Math.min(1, dt * 4);
  E.heat += ((E.lit ? 0.3 + 0.7 * Math.pow(E.pf, 0.6) : 0) - E.heat) * Math.min(1, dt * 0.5);
  E.angH = (E.angH + E.nh * W_H * dt) % TAU; E.angL = (E.angL + E.nl * W_L * dt) % TAU; E.angPT = (E.angPT + n1 * W_PT * dt) % ANG_MOD;
  if (flameMat) flameMat.opacity = E.lit ? (0.34 + 0.4 * Math.pow(E.pf, 0.6)) * (0.9 + 0.1 * Math.sin(performance.now() * 0.031) * Math.sin(performance.now() * 0.0173)) : Math.max(0, flameMat.opacity - dt * 2);
}
const engineActive = () => E.master || E.nh > 0.0005 || E.nl > 0.0005 || E.np > 0.3 || E.itt > 16 || Math.abs(E.beta - B_FTH) > 0.005 || (flameMat && flameMat.opacity > 0.001);
/* Drehwinkel je Läufer: 1 NL (gegenläufig), 2 NH, 3 Arbeitsturbine, 4 Propeller, 5 Vorgelegewellen (gegenläufig) */
const ROT = [0, 0, 0, 0, 0, 0];
function setRot() { ROT[1] = E.angL; ROT[2] = -E.angH; ROT[3] = -E.angPT; ROT[4] = -E.angPT * GEAR.iP; ROT[5] = E.angPT * GEAR.iL; }
/* Das Schild der Propellerblätter wandert mit dem Blatt, das gerade einer festen Uhrposition am nächsten steht */
function bladeAnchor() {
  const a0 = 10.5 * H2R, a = -ROT[4]; let bd = 9;
  for (let k = 0; k < 6; k++) { let d = (a + k * TAU / 6 - a0) % TAU; if (d > PI) d -= TAU; else if (d < -PI) d += TAU; if (Math.abs(d) < Math.abs(bd)) bd = d; }
  const rr = 0.9 + BL.radEx * sstep(0, 1, S.explode);
  BL.anchorV.set(-0.01, HP + rr * Math.cos(a0 + bd), -rr * Math.sin(a0 + bd));
}

/* ---------- Schnitte, Sichtbarkeit, Explosion ---------- */
function applyCut() {
  const w = S.wedge, tb = (360 - w) * PI / 180;
  WEDGE[1].normal.set(0, Math.sin(tb), Math.cos(tb));
  comps.forEach(c => {
    for (let i = 0; i < 2; i++) { c.planes[i].normal.copy(WEDGE[i].normal); c.planes[i].constant = -WEDGE[i].normal.dot(c.off); }
    c.mats.forEach(m => { const on = w > 0 && (m.userData.clip || (m.userData.rotor && S.cutRot)); m.clippingPlanes = on ? c.planes : null; m.clipIntersection = w <= 180; });
  });
  if (flameMat) { flameMat.clippingPlanes = w > 0 ? byId.comb.planes : null; flameMat.clipIntersection = w <= 180; flameMat.needsUpdate = true; }      // die Flamme wird mit der Brennkammer geschnitten
  dirty = true;
}
function applyGhost(c) {
  c.mats.forEach(m => { m.transparent = c.ghost; m.opacity = c.ghost ? 0.1 : 1; m.depthWrite = !c.ghost; m.userData.u.uHatch.value = (c.ghost || !m.userData.solid) ? 0 : 1; m.needsUpdate = true; });
  dirty = true;
}
function applyVis() {
  comps.forEach(c => { c.g.visible = c.vis; c.stat.visible = !(S.rotOnly && c.spool); if (c.dep) c.dep.forEach(d => { d.o.visible = byId[d.host].vis; }); });
  syncUI(); dirty = true;
}
function applyExplode() {
  const k = sstep(0, 1, S.explode);
  comps.forEach(c => { c.off.set(c.ex[0] * k, c.ex[1] * k, c.ex[2] * k); c.g.position.copy(c.off); });
  for (let i = 0; i < 6; i++) PROP.piv[i].position.y = BL.radEx * k;
  applyCut();
}
function emissive(c) {
  const k = S.sel === c ? 0.45 + 0.55 * Math.exp(-(performance.now() - S.selT) / 260) : 0;
  c.mats.forEach(m => {
    m.emissive.copy(m.userData.glow);
    if (m.userData.hot) m.emissive.add(_col.copy(HOTC).multiplyScalar(m.userData.hot * E.heat));
    if (k) m.emissive.add(_col.copy(SELC).multiplyScalar(k));
  });
}

/* ---------- Kamera ---------- */
const VIEWS = { home: [-0.42, 0.26, 0.87], side: [0, 0.04, 1], front: [-1, 0.1, 0.34], rear: [1, 0.16, 0.45], sys: [-0.3, 0.45, 0.84], exp: [-0.5, 0.33, 0.8], rotor: [-0.42, 0.22, 0.88], core: [-0.36, 0.24, 0.9] };
let camAnim = null;
function flyTo(pos, tgt, dur) {
  controls.enableDamping = false; controls.update(); controls.enableDamping = true;      // Restschwung der Maus verwerfen
  if (REDUCED || dur === 0) { camera.position.copy(pos); controls.target.copy(tgt); controls.update(); camAnim = null; dirty = true; return; }
  const s0 = new T.Spherical().setFromVector3(_v.copy(camera.position).sub(controls.target)), s1 = new T.Spherical().setFromVector3(_v.copy(pos).sub(tgt));
  let dth = s1.theta - s0.theta; while (dth > PI) dth -= TAU; while (dth < -PI) dth += TAU;
  camAnim = { s0, s1, dth, t0: controls.target.clone(), t1: tgt.clone(), t: 0, d: dur || 0.9 };
}
function stepCam(dt) {
  if (!camAnim) return;
  const a = camAnim; a.t += dt; const k = sstep(0, 1, Math.min(1, a.t / a.d));
  controls.target.lerpVectors(a.t0, a.t1, k);
  _sph.set(lerp(a.s0.radius, a.s1.radius, k), lerp(a.s0.phi, a.s1.phi, k), a.s0.theta + a.dth * k);
  camera.position.setFromSpherical(_sph).add(controls.target);
  if (a.t >= a.d) camAnim = null; dirty = true;
}
function fitView(dir, tgt, W, H, dur) {
  const d = Math.max(H / 2, W / (2 * camera.aspect)) / Math.tan(camera.fov * PI / 360);
  flyTo(tgt.clone().addScaledVector(dir.clone().normalize(), clamp(d, controls.minDistance, controls.maxDistance)), tgt, dur);
}
/* Kamera so stellen, dass alle sichtbaren Bauteile in die freie Fläche über der Ansichtsleiste passen.
   Die Propellerblätter reichen weit über das Triebwerk hinaus: eingepasst wird ohne sie, sie laufen dann aus dem Bild.
   Von vorn, von hinten und in den Ansichten mit fitAll zählt der ganze Propeller mit */
const UPV = new T.Vector3(0, 1, 0);
function fitPose(dirArr, Wo, Ho, bbo) {
  const k = sstep(0, 1, S.exTo != null ? S.exTo : S.explode), cut = S.ax != null && Math.abs(dirArr[0]) > 0.15 ? (dirArr[0] < 0 ? 1 : -1) : 0;
  const dir = new T.Vector3(dirArr[0], dirArr[1], dirArr[2]).normalize();
  const all = S.fitAll || Math.abs(dir.x) > 0.8 || !comps.some(c => c.vis && !c.nofit), use = c => c.vis && (all || !c.nofit);
  let n = 0; comps.forEach(c => { if (use(c)) n += c.pts.length; });
  const P = new Float32Array(n); let m = 0;
  const lo = new T.Vector3(1e9, 1e9, 1e9), hi = new T.Vector3(-1e9, -1e9, -1e9);
  comps.forEach(c => {
    if (!use(c)) return; const q = c.pts, ox = c.ex[0] * k, oy = c.ex[1] * k, oz = c.ex[2] * k;
    for (let i = 0; i < q.length; i += 3) {
      let x = q[i] + ox, y = q[i + 1] + oy, z = q[i + 2] + oz; if (cut && (x - S.ax) * cut < 0) continue;
      if (c.radEx && k) { const ry = q[i + 1] - c.axis[0], rz = q[i + 2] - c.axis[1], rr = Math.hypot(ry, rz); if (rr > 1e-6) { y += ry / rr * c.radEx * k; z += rz / rr * c.radEx * k; } }
      P[m++] = x; P[m++] = y; P[m++] = z; if (x < lo.x) lo.x = x; if (x > hi.x) hi.x = x; if (y < lo.y) lo.y = y; if (y > hi.y) hi.y = y; if (z < lo.z) lo.z = z; if (z > hi.z) hi.z = z;
    }
  });
  if (!m) return null; n = m / 3;
  const f = dir.clone().negate(), r = new T.Vector3().crossVectors(f, UPV).normalize(), u = new T.Vector3().crossVectors(r, f);
  const W = Wo || stage.clientWidth || 1, H = Ho || stage.clientHeight || 1, bb = bbo === undefined ? barBox : bbo, tv = Math.tan(camera.fov * PI / 360), th = tv * W / H, g = clamp(Math.min(W, H) / 700, 0.45, 1);
  const mS = 40 * g, mT = 70 * g, mB = Math.min(0.4 * H, (bb && bb.y > H * 0.45 ? H - bb.y : 0) + 24 * g);
  const x1 = th * (1 - 2 * mS / W), x0 = -x1, y0 = -tv * (1 - 2 * mB / H), y1 = tv * (1 - 2 * mT / H);
  const tgt = lo.add(hi).multiplyScalar(0.5), X = new Float32Array(n), Y = new Float32Array(n), Z = new Float32Array(n);
  let D = 1;
  for (let it = 0; it < 7; it++) {
    D = 0;
    for (let i = 0, j = 0; i < n; i++, j += 3) {
      const ax = P[j] - tgt.x, ay = P[j + 1] - tgt.y, az = P[j + 2] - tgt.z, x = X[i] = ax * r.x + ay * r.y + az * r.z, y = Y[i] = ax * u.x + ay * u.y + az * u.z, z = Z[i] = ax * f.x + ay * f.y + az * f.z;
      const d = Math.max(x / x1, x / x0, y / y1, y / y0) - z; if (d > D) D = d;
    }
    if (it === 6) break;
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let i = 0; i < n; i++) { const d = Z[i] + D, tx = X[i] / d, ty = Y[i] / d; if (tx < a0) a0 = tx; if (tx > a1) a1 = tx; if (ty < b0) b0 = ty; if (ty > b1) b1 = ty; }
    tgt.addScaledVector(r, (a0 - x0 + a1 - x1) / 2 * D).addScaledVector(u, (b0 - y0 + b1 - y1) / 2 * D);
  }
  D = clamp(D, controls.minDistance, controls.maxDistance);
  return { pos: tgt.clone().addScaledVector(dir, D), tgt, D };
}
function fitVisible(dirArr, dur) { const f = fitPose(dirArr); if (f) flyTo(f.pos, f.tgt, dur); }
function goView(v, dur) { fitVisible(VIEWS[v] || v, dur); }
function focusComp(c) {
  const ctr = c.box.getCenter(new T.Vector3()).add(c.off), r = Math.max(0.2, c.box.getSize(new T.Vector3()).length() / 2), rad = Math.hypot(ctr.y, ctr.z);
  let dir = _v.copy(camera.position).sub(controls.target).normalize().clone();
  /* Anbauteile abseits beider Achsen: von aussen darauf schauen */
  if (Math.min(rad, Math.hypot(ctr.y - HP, ctr.z)) > 0.25) { fitView(new T.Vector3(-0.5, ctr.y / rad * 0.85 + 0.12, ctr.z / rad * 0.85).normalize(), ctr, r * 2.5, r * 2.5); return; }
  /* Teile um eine der Achsen: auf das fahren, was davon gerade zu sehen ist, nicht auf die oft verdeckte Mitte */
  const vb = c.seen && !c.ghost ? VISB.bounds(c) : null;
  if (!vb) { fitView(dir, ctr, r * 2.5, r * 2.5); return; }
  /* Bildausschnitt: das Sichtbare plus etwas Umgebung; der Abstand rechnet die Tiefe des Teils ein, das Ziel sitzt etwas tiefer, weil unten die Leiste liegt */
  const s = clamp(1.2 * Math.max(vb.w / camera.aspect, vb.h * 1.15) + 0.45, 0.6, r * 2.5);
  const d = clamp(s / 2 / Math.tan(camera.fov * PI / 360) + vb.dz, controls.minDistance, controls.maxDistance);
  const tgt = vb.p.addScaledVector(new T.Vector3().setFromMatrixColumn(camera.matrixWorld, 1), -0.06 * s);
  flyTo(tgt.clone().addScaledVector(dir, d), tgt);
}

/* ---------- Liste, Ansichten, Info ---------- */
const listEl = $('list'), infoEl = $('info');
const ICON_GHOST = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 2a6 6 0 0 1 0 12z" fill="currentColor"/></svg>';
CATS.forEach((g, gi) => {
  const h = document.createElement('div'); h.className = 'grp-h'; h.innerHTML = '<h3>' + esc(g[0]) + '</h3><button type="button" data-g="' + gi + '">Hide all</button>'; listEl.appendChild(h); g.btn = h.lastChild;
  const ul = document.createElement('ul');
  g[1].forEach(id => {
    const c = byId[id], li = document.createElement('li'); li.className = 'row'; li.dataset.id = id;
    li.innerHTML = '<input type="checkbox" id="v-' + id + '" aria-label="' + esc(c.name) + ' visible"><button type="button" class="nm"><i class="sw" style="background:' + hex(c.color) + '"></i><span>' + esc(c.name) + '</span></button><button type="button" class="gh" aria-pressed="false" aria-label="' + esc(c.name) + ' see-through" title="See-through">' + ICON_GHOST + '</button>';
    ul.appendChild(li); c.row = li; c.chk = li.firstChild; c.ghBtn = li.lastChild;
  });
  listEl.appendChild(ul);
});
const NAC = ['intake', 'cowl', 'jet'], ALLID = comps.map(c => c.id), without = (a, b) => a.filter(x => b.indexOf(x) < 0);
const PRESETS = [
  { id: 'cut', name: 'Cutaway', vis: ALLID, ghost: [], wedge: 180, dir: 'home' },
  { id: 'full', name: 'Complete', vis: ALLID, ghost: [], wedge: 0, dir: 'home', fitAll: true },
  { id: 'glass', name: 'Glass nacelle', vis: ALLID, ghost: NAC, wedge: 0, dir: 'home' },
  { id: 'bare', name: 'No nacelle', vis: without(ALLID, NAC.concat(['mounts'])), ghost: [], wedge: 0, dir: 'home' },
  { id: 'core', name: 'Gas generator', vis: ['lpc', 'icc', 'hpc', 'comb', 'hpt', 'lpt', 'nl', 'nh'], ghost: [], wedge: 180, dir: 'core' },
  { id: 'sys', name: 'Systems', vis: without(ALLID, NAC.concat(['blades', 'spinner'])), ghost: [], wedge: 0, dir: 'sys', lblSys: true },
  { id: 'gg', name: 'Gas generator spools', vis: ['lpc', 'lpt', 'nl', 'hpc', 'hpt', 'nh'], ghost: [], wedge: 0, rotOnly: true, dir: 'rotor' },
  { id: 'drive', name: 'Drive train', vis: ['blades', 'hub', 'gears', 'tq', 'npt', 'pt'], ghost: [], wedge: 0, rotOnly: true, dir: 'rotor' },
  { id: 'ex', name: 'Exploded', vis: ALLID, ghost: [], wedge: 0, explode: 1, dir: 'exp', fitAll: true }
];
const presetEl = $('presets');
PRESETS.forEach(p => { const b = document.createElement('button'); b.type = 'button'; b.textContent = p.name; b.dataset.p = p.id; b.setAttribute('aria-pressed', 'false'); presetEl.appendChild(b); p.btn = b; });
function setWedge(w) { S.wedge = w; applyCut(); syncUI(); }
function setAx(s) { S.ax = s; syncUI(); dirty = true; }
function runPreset(p, dur) {
  comps.forEach(c => { c.vis = p.vis.indexOf(c.id) >= 0; const g = p.ghost.indexOf(c.id) >= 0; if (g !== c.ghost) { c.ghost = g; applyGhost(c); } });
  S.rotOnly = !!p.rotOnly; S.iso = null; S.preset = p.id; S.cutRot = false; S.ax = null; S.wedge = p.wedge; S.lblSys = !!p.lblSys; S.fitAll = !!p.fitAll;
  if (REDUCED || dur === 0) { S.explode = p.explode || 0; S.exTo = null; } else S.exTo = p.explode || 0;
  applyExplode(); applyVis();
  goView(p.dir, dur);
}
presetEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; runPreset(PRESETS.filter(p => p.id === b.dataset.p)[0]); });
$('rotOnly').addEventListener('click', () => { S.rotOnly = false; S.preset = null; applyVis(); });
listEl.addEventListener('change', e => { const li = e.target.closest('.row'); if (!li) return; byId[li.dataset.id].vis = e.target.checked; S.iso = null; S.preset = null; applyVis(); });
listEl.addEventListener('click', e => {
  const gb = e.target.closest('[data-g]');
  if (gb) { const ids = CATS[+gb.dataset.g][1], any = ids.some(id => byId[id].vis); ids.forEach(id => { byId[id].vis = !any; }); S.iso = null; S.preset = null; applyVis(); return; }
  const li = e.target.closest('.row'); if (!li) return; const c = byId[li.dataset.id];
  if (e.target.closest('.gh')) { c.ghost = !c.ghost; if (c.ghost) c.vis = true; applyGhost(c); S.preset = null; applyVis(); }
  else if (e.target.closest('.nm')) select(c, true);
});
/* Bedienhilfe im Reiter Info */
$('howTo').innerHTML = [
  ['Checkbox', 'Show or hide a part'], ['Half circle', 'Make a part see-through'],
  ['Longitudinal cut', 'Cut a wedge out of the static parts, and if you like out of the rotors too (View)'],
  ['Cross-section', 'Slide a cutting plane across the engine axis (View)'],
  ['Run', 'Start the engine, set power, feather the propeller or select reverse'],
  [TOUCH ? 'Double tap' : 'Double-click', 'The camera moves close to the part'],
  [TOUCH ? 'Hide menu' : 'Key M', 'Hide or show the menu; the engine then fills the whole screen']
].map(r => '<li><b>' + r[0] + '</b><span>' + r[1] + '</span></li>').join('');
if (TOUCH) $('ctlTxt').textContent = 'One finger rotates, two fingers zoom and pan. Double-tap a part to move the camera close to it.';
const SPOOL = [null, ['n1', 'turns with NL'], ['n2', 'turns with NH'], ['n3', 'turns with the power turbine'], ['n4', 'turns with the propeller']];
function renderInfo() {
  const c = S.sel;
  if (!c) { infoEl.innerHTML = ''; return; }
  const sp = c.turn ? '<span class="n3">' + esc(c.turn) + '</span>' : c.spool ? '<span class="' + SPOOL[c.spool][0] + '">' + SPOOL[c.spool][1] + '</span>' : '<span>static</span>';
  infoEl.innerHTML = '<div class="card selc"><div class="ih"><h2>' + esc(c.name) + '</h2><button type="button" data-act="close" aria-label="Clear selection" title="Clear selection">✕</button></div>' +
    '<p class="meta"><span>ATA ' + esc(c.ata) + '</span>' + sp + '<span>' + esc(c.cat) + '</span></p><p class="occ" hidden>Hidden behind other parts right now. «Show alone» shows the part by itself.</p><p class="txt">' + esc(c.text) + '</p>' +
    (c.facts.length ? '<dl class="facts">' + c.facts.map(f => '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>').join('') + '</dl>' : '') +
    (c.parts.length ? '<h3>Components</h3><ul class="parts">' + c.parts.map(p => '<li>' + esc(p) + '</li>').join('') + '</ul>' : '') +
    '<div class="acts"><button type="button" class="btn" data-act="focus">Zoom to part</button><button type="button" class="btn" data-act="iso"></button><button type="button" class="btn" data-act="ghost"></button><button type="button" class="btn" data-act="hide"></button></div></div>';
  syncActs(); syncSeen();
}
function syncSeen() { const el = infoEl.querySelector('.occ'), c = S.sel; if (el && c) el.hidden = !c.vis || c.seen !== false; }
function syncActs() {
  const c = S.sel; if (!c) return;
  const q = a => infoEl.querySelector('[data-act="' + a + '"]');
  if (!q('iso')) return;
  q('iso').textContent = S.iso && S.iso.c === c ? 'Show all again' : 'Show alone'; q('iso').setAttribute('aria-pressed', !!(S.iso && S.iso.c === c));
  q('ghost').textContent = c.ghost ? 'Show solid' : 'See-through'; q('ghost').setAttribute('aria-pressed', c.ghost);
  q('hide').textContent = c.vis ? 'Hide' : 'Show';
}
infoEl.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'), c = S.sel; if (!b || !c) return;
  const a = b.dataset.act;
  if (a === 'close') { select(null); return; }
  if (a === 'focus') { if (!c.vis) { c.vis = true; applyVis(); } focusComp(c); return; }
  if (a === 'iso') { if (S.iso && S.iso.c === c) { comps.forEach((x, i) => { x.vis = S.iso.prev[i]; }); S.iso = null; } else { S.iso = { c, prev: S.iso ? S.iso.prev : comps.map(x => x.vis) }; comps.forEach(x => { x.vis = x === c; }); } }
  if (a === 'ghost') { c.ghost = !c.ghost; if (c.ghost) c.vis = true; applyGhost(c); }
  if (a === 'hide') { c.vis = !c.vis; S.iso = null; }
  S.preset = null; applyVis();
});
/* quiet: Auswahl aus einer Lektion, ohne den Reiter zu wechseln */
function showInfo() {
  Rahmen.show('parts', true);
  requestAnimationFrame(() => { const side = document.querySelector('.ar-panel[data-panel=parts]'); if (!PHONE.matches && side) side.scrollTop = Math.max(0, infoEl.offsetTop - side.offsetTop - 12); });
}
function select(c, fromList, quiet) {
  const prev = S.sel; if (prev === c) { if (c && !quiet) showInfo(); return; }
  S.sel = c || null; S.selT = performance.now();
  if (prev) emissive(prev);
  if (c) emissive(c);
  renderInfo(); syncUI(); dirty = true;
  if (c && !fromList && !quiet) showInfo();
}
function syncUI() {
  comps.forEach(c => { c.chk.checked = c.vis; c.row.classList.toggle('off', !c.vis); c.row.classList.toggle('sel', S.sel === c); c.ghBtn.setAttribute('aria-pressed', c.ghost); });
  CATS.forEach(g => { g.btn.textContent = g[1].some(id => byId[id].vis) ? 'Hide all' : 'Show all'; });
  PRESETS.forEach(p => p.btn.setAttribute('aria-pressed', S.preset === p.id));
  $('rotOnly').classList.toggle('on', S.rotOnly);
  document.querySelectorAll('#wedgeSeg button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.w === S.wedge));
  $('cutRot').checked = S.cutRot; $('cutRot').disabled = S.wedge === 0;
  document.querySelectorAll('#lblSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === S.lbl));
  $('flowBtn').checked = S.flow;
  $('axBtn').checked = S.ax != null; $('axS').disabled = S.ax == null;
  $('axOut').textContent = S.ax == null ? 'off' : region(S.ax) + ' · ' + fmt(S.ax, 2) + ' m';
  $('exS').value = Math.round(S.explode * 100); $('exOut').textContent = Math.round(S.explode * 100) + ' %';
  syncActs();
}
function region(s) {
  const R = [[-0.66, 'In front of the spinner'], [0.20, 'Propeller'], [0.75, 'Reduction gearbox'], [0.79, 'Drive shaft'], [1.04, 'Air inlet case'], [1.33, 'Low-pressure compressor'], [1.52, 'Intermediate case'], [1.70, 'Centrifugal compressor'],
    [1.772, 'Combustor, turning duct'], [1.857, 'Combustor, HP turbine'], [1.962, 'Combustor, LP turbine'], [2.10, 'Turbine support case'], [2.28, 'Power turbine'], [2.62, 'Exhaust case']];
  for (let i = 0; i < R.length; i++) if (s < R[i][0]) return R[i][1];
  return 'Exhaust duct';
}

/* ---------- Ansichtsleiste ---------- */
$('wedgeSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.preset = null; setWedge(+b.dataset.w); } });
$('cutRot').addEventListener('change', e => { S.cutRot = e.target.checked; applyCut(); syncUI(); });
$('axBtn').addEventListener('change', e => { setAx(e.target.checked ? +$('axS').value / 100 : null); });
$('axS').addEventListener('input', e => { setAx(+e.target.value / 100); });
$('exS').addEventListener('input', e => { S.exTo = null; S.explode = +e.target.value / 100; S.preset = null; applyExplode(); syncUI(); });
/* nach dem Loslassen des Reglers nachführen, falls Teile aus dem Bild gewandert sind oder alles winzig geworden ist */
$('exS').addEventListener('change', () => { const d = _v.copy(camera.position).sub(controls.target), cur = d.length(), f = fitPose([d.x, d.y, d.z]); if (f && (f.D > cur * 1.03 || f.D < cur * 0.6)) flyTo(f.pos, f.tgt); });
$('lblSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.lbl = b.dataset.l; if (S.lbl === 'stationen' && S.wedge === 0 && S.ax == null) { S.preset = null; setWedge(180); } syncUI(); dirty = true; } });
$('flowBtn').addEventListener('change', e => { S.flow = e.target.checked; syncUI(); dirty = true; });
$('camSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) goView(b.dataset.v); });

/* ---------- Triebwerksbedienung ---------- */
const G = { trq: $('gTRQ'), np: $('gNP'), itt: $('gITT'), nh: $('gNH'), nl: $('gNL'), ff: $('gFF') }, gTxt = {}, gW = {};
function gauge(k, txt, frac) {
  if (gTxt[k] !== txt) { gTxt[k] = txt; G[k].querySelector('.gv').textContent = txt; }
  const w = Math.round(clamp(frac, 0, 1) * 1000) / 10; if (gW[k] !== w) { gW[k] = w; G[k].querySelector('.gb i').style.width = w + '%'; }
}
const chipEls = {}; document.querySelectorAll('#chips span').forEach(s => { chipEls[s.dataset.k] = s; });
let phaseTxt = '', masterTxt = '', leverTxt = '', uiKey = '';
function syncEngineUI() {
  gauge('trq', fmt(E.trq, 0), E.trq / 125); gauge('np', fmt(Math.round(E.np), 0), E.np / 1200); gauge('itt', fmt(E.itt, 0), E.itt / 1000);
  gauge('nh', fmt(E.nh * 100, 1), E.nh / 1.1); gauge('nl', fmt(E.nl * 100, 1), E.nl / 1.1); gauge('ff', fmt(Math.round(E.ff / 5) * 5, 0), E.ff / 1200);
  const on = { st: E.st, ign: E.ign, fuel: E.fuel, hbov: E.hbov, fth: E.beta > 80, rev: E.beta < -0.5 && E.np > 5 };
  for (const k in on) chipEls[k].classList.toggle('on', !!on[k]);
  let ph, cls = 'pill';
  if (E.master && !E.lit) { ph = E.fuel ? 'Ignition' : 'Starting'; cls += ' start'; }
  else if (E.starting) { ph = 'Spooling up'; cls += ' start'; }
  else if (E.lit) { ph = E.beta > 60 ? 'Feather' : E.beta < -0.5 ? 'Reverse' : E.pla < 35 ? 'Ground idle' : E.pf < 0.075 ? 'Flight idle' : fmt(Math.round(E.pf * KW100 / 5) * 5, 0) + ' kW'; cls += ' run'; }
  else ph = E.nh > 0.002 || E.np > 2 ? 'Spooling down' : 'Off';
  if (ph !== phaseTxt) { phaseTxt = ph; $('phase').textContent = ph; $('phase').className = cls; }
  const mt = E.master ? 'Shut down engine' : 'Start engine';
  if (mt !== masterTxt) { masterTxt = mt; $('master').textContent = mt; $('master').classList.toggle('prim', !E.master); }
  const a = E.pla, bc = command().beta;
  const lt = E.feather ? 'Feathered, idle' : a < 0.5 ? 'Maximum reverse' : a < 19.5 ? 'Reverse, blade angle ' + fmt(bc, 0) + '°' : a < 20.5 ? 'Disc, blades flat' : a < 34.5 ? 'Ground range, blade angle ' + fmt(bc, 0) + '°'
    : a < 35.5 ? 'Flight idle' : a > 79.5 ? 'Detent: ' + RATE[E.npSel][0] : 'manual, target ' + fmt(Math.round(command().pf * KW100 / 10) * 10, 0) + ' kW';
  if (lt !== leverTxt) { leverTxt = lt; $('leverOut').textContent = lt; }
  const key = E.feather + '|' + E.npSel;
  if (key !== uiKey) {
    uiKey = key; $('fthBtn').setAttribute('aria-pressed', E.feather); $('lever').disabled = E.feather;
    document.querySelectorAll('#npSeg button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === E.npSel));
  }
}
function setPla(v) { E.pla = v; $('lever').value = v; }
$('master').addEventListener('click', () => { E.master = !E.master; if (!E.master) setPla(35); dirty = true; });
$('fthBtn').addEventListener('click', () => { E.feather = !E.feather; setPla(35); dirty = true; });
$('npSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { E.npSel = +b.dataset.n; dirty = true; } });
$('lever').addEventListener('input', e => { let v = +e.target.value; if (Math.abs(v - 20) <= 1) v = 20; else if (Math.abs(v - 35) <= 1) v = 35; E.pla = v; dirty = true; });
$('lever').addEventListener('change', e => { e.target.value = E.pla; });

/* ---------- Luftstrom: Punkte mit Schweif. Blau = kalte Luft, gelb bis rot = heisses Gas, hellblau = Propellerstrahl ---------- */
const FLOW = (function () {
  const NC = 1000, NS = 460, N = NC + NS;
  const hp = new Float32Array(N * 3), hc = new Float32Array(N * 4), lp = new Float32Array(N * 6), lc = new Float32Array(N * 8);
  const ph = new Float32Array(N), rv = new Float32Array(N), th = new Float32Array(N), sp = new Float32Array(N), rx = new Float32Array(N);
  for (let i = 0; i < N; i++) { ph[i] = Math.random(); rv[i] = Math.random(); th[i] = Math.random(); sp[i] = 0.75 + Math.random() * 0.5; rx[i] = Math.random(); }
  const gH = new T.BufferGeometry(); gH.setAttribute('position', new T.BufferAttribute(hp, 3)); gH.setAttribute('color', new T.BufferAttribute(hc, 4));
  const gL = new T.BufferGeometry(); gL.setAttribute('position', new T.BufferAttribute(lp, 3)); gL.setAttribute('color', new T.BufferAttribute(lc, 4));
  const cvs = document.createElement('canvas'); cvs.width = cvs.height = 64;
  const x = cvs.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const mH = new T.PointsMaterial({ size: 0.017, map: new T.CanvasTexture(cvs), vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: true, toneMapped: false });
  const mL = new T.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false });
  const grp = new T.Group(), pts = new T.Points(gH, mH), lns = new T.LineSegments(gL, mL);
  pts.frustumCulled = lns.frustumCulled = false; pts.renderOrder = 4; lns.renderOrder = 3; grp.add(lns, pts); grp.visible = false; scene.add(grp);

  /* --- Kernstrom. Teil 1: Einlaufkanal der Gondel (nicht rotationssymmetrisch). Teil 2: Schacht nach oben und Verteilung im Ringraum.
         Teil 3: Stromröhre als Folge von Querschnitten mit je zwei Wandpunkten A und B [s, r], dazu das Bauteil, das den Strom führt --- */
  const fDy = curveFn(DUCT.map(q => [q[0], q[1]])), fDh = curveFn(DUCT.map(q => [q[0], q[2]])), fDw = curveFn(DUCT.map(q => [q[0], q[3]]));
  const SD0 = -0.9, SDM = DUCT[0][0], SD1 = 0.895, LD = SD1 - SD0, LW = 0.5;
  const ST = [], add = (host, sA, rA, sB, rB, col) => ST.push({ host, A: [sA, rA], B: [sB, rB], col });
  const ann = (host, s, fi, fo, col) => add(host, s, fi(s) + 0.004, s, fo(s) - 0.004, col);
  add('inletcase', 0.806, 0.284, 0.986, 0.284, 0x4fb0f0); add('inletcase', 0.806, 0.215, 0.972, 0.222); add('inletcase', 0.824, 0.150, 0.980, 0.190); add('inletcase', 0.878, 0.111, 1.004, 0.180); add('inletcase', 0.95, 0.094, 1.03, 0.176);
  ann('lpc', 1.04, fHubC, fTipC, 0x4fb0f0); [1.10, 1.18, 1.26].forEach(s => ann('lpc', s, fHubC, fTipC)); ann('lpc', 1.33, fHubC, fTipC, 0x55c8ea);
  [1.38, 1.44, 1.49].forEach(s => ann('icc', s, fHubC, fTipC)); ann('icc', 1.52, fHubC, fTipC, 0x5fd9c4);
  add('hpc', 1.56, 0.068, 1.552, 0.116); add('hpc', 1.60, 0.079, 1.588, 0.128); add('hpc', 1.634, 0.102, 1.618, 0.151); add('hpc', 1.652, 0.142, 1.642, 0.177);        // Radialrad
  add('hpc', 1.661, 0.200, 1.654, 0.200); add('hpc', 1.663, 0.235, 1.654, 0.235); add('hpc', 1.668, 0.280, 1.656, 0.284); add('hpc', 1.690, 0.307, 1.682, 0.317);     // Diffusor
  add('hpc', 1.742, 0.316, 1.742, 0.328, 0xf2d060);
  [1.80, 1.88, 1.95].forEach(s => add('comb', s, 0.321, s, 0.339));                                                                                                      // aussen am Flammrohr nach hinten
  add('comb', 1.99, 0.308, 2.008, 0.332); add('comb', 1.996, 0.290, 2.018, 0.296); add('comb', 1.983, 0.288, 1.986, 0.246, 0xffa030);                                    // um den Dom herum
  add('comb', 1.94, 0.300, 1.94, 0.234, 0xff6a20); add('comb', 1.87, 0.302, 1.87, 0.232); add('comb', 1.80, 0.300, 1.80, 0.232);                                         // im Flammrohr nach vorn
  add('comb', 1.752, 0.288, 1.766, 0.228); add('comb', 1.718, 0.258, 1.746, 0.215); add('comb', 1.706, 0.216, 1.736, 0.198); add('comb', 1.717, 0.172, 1.742, 0.182);  // Umlenkung um 180°
  add('comb', 1.741, 0.143, 1.757, 0.172); add('hpt', 1.772, 0.132, 1.772, 0.168, 0xff7a2a);
  [[1.80, 'hpt'], [1.845, 'hpt'], [1.875, 'lpt'], [1.93, 'lpt'], [1.975, 'tsc'], [2.03, 'tsc'], [2.09, 'tsc'], [2.13, 'pt'], [2.20, 'pt']].forEach(q => ann(q[1], q[0], fHubT, fTipT));
  ann('pt', 2.27, fHubT, fTipT, 0xf08a3a); [2.33, 2.42, 2.52, 2.62].forEach(s => ann('exh', s, fHubT, fTipT));
  add('jet', 2.70, 0.056, 2.70, 0.294); add('jet', 2.80, 0, 2.80, 0.291); add('jet', 3.05, 0, 3.05, 0.284); add('jet', 3.30, 0, 3.30, 0.270); add('jet', 3.9, 0, 3.9, 0.29); add('jet', 4.5, 0, 4.5, 0.33, 0xc07a4a);
  const cl = [0];
  for (let k = 1; k < ST.length; k++) { const a = ST[k - 1], b = ST[k]; cl.push(cl[k - 1] + Math.hypot((b.A[0] + b.B[0] - a.A[0] - a.B[0]) / 2, (b.A[1] + b.B[1] - a.A[1] - a.B[1]) / 2)); }
  const LC = cl[cl.length - 1], LT = LD + LW + LC, M = 260, QA = new Float32Array(M * 2), QB = new Float32Array(M * 2), qHost = [];
  for (let m = 0, k = 0; m < M; m++) {
    const l = m / (M - 1) * LC; while (k < ST.length - 2 && cl[k + 1] < l) k++;
    const t = clamp((l - cl[k]) / (cl[k + 1] - cl[k] || 1), 0, 1), a = ST[k], b = ST[k + 1];
    QA[m * 2] = lerp(a.A[0], b.A[0], t); QA[m * 2 + 1] = lerp(a.A[1], b.A[1], t); QB[m * 2] = lerp(a.B[0], b.B[0], t); QB[m * 2 + 1] = lerp(a.B[1], b.B[1], t);
    qHost.push(t < 0.5 ? a.host : b.host);
  }
  const HOSTS = ['intake', 'inletcase', 'lpc', 'icc', 'hpc', 'comb', 'hpt', 'lpt', 'tsc', 'pt', 'exh', 'jet'], hostP = new Uint8Array(256), LUT = new Float32Array(256 * 3), vC = new Float32Array(256), hv = new Uint8Array(HOSTS.length);
  const stops = [[0, lin(0x4fb0f0)]]; ST.forEach((q, k) => { if (q.col != null) stops.push([(LD + LW + cl[k]) / LT, lin(q.col)]); });
  for (let i = 0; i < 256; i++) {
    const p = i / 255, d = p * LT;
    hostP[i] = d < LD ? 0 : d < LD + LW ? 1 : HOSTS.indexOf(qHost[Math.min(M - 1, Math.round((d - LD - LW) / LC * (M - 1)))]);
    let k = 0; while (k < stops.length - 2 && p > stops[k + 1][0]) k++;
    const a = stops[k], b = stops[k + 1], t = clamp((p - a[0]) / (b[0] - a[0]), 0, 1);
    LUT[i * 3] = lerp(a[1].r, b[1].r, t); LUT[i * 3 + 1] = lerp(a[1].g, b[1].g, t); LUT[i * 3 + 2] = lerp(a[1].b, b[1].b, t);
  }
  /* Der Strom wird nur gezeichnet, wo das Bauteil sichtbar ist, das ihn führt. Dahinter läuft er als kurzer Freistrahl aus */
  const nAft = Math.round(0.4 / LT * 255), nFwd = Math.round(0.15 / LT * 255);
  function hostLut() {
    for (let h = 0; h < HOSTS.length; h++) hv[h] = byId[HOSTS[h]].vis ? 1 : 0;
    for (let i = 0; i < 256; i++) {
      let f = hv[hostP[i]];
      for (let d = 1; d <= nAft && f < 1; d++) if (i - d >= 0 && hv[hostP[i - d]]) f = Math.max(f, 1 - d / nAft);
      for (let d = 1; d <= nFwd && f < 1; d++) if (i + d < 256 && hv[hostP[i + d]]) f = Math.max(f, 1 - d / nFwd);
      vC[i] = f;
    }
  }
  const o = { x: 0, y: 0, z: 0, f: 0 };
  let cutD = false;
  function core(i, p, a) {
    const d = p * LT, f = 0.06 + 0.88 * rv[i];
    o.f = sstep(0, 0.05, p) * (1 - sstep(0.9, 1, p));
    if (d < LD + LW) {
      const sd = Math.min(SD0 + d, SD1), kk = sstep(SD0, SDM, sd), fr = sd < SDM;
      const yc = fr ? lerp(-0.37, fDy(SDM), kk) : fDy(sd), hh = fr ? lerp(0.19, fDh(SDM), kk) : fDh(sd), hw = fr ? lerp(0.31, fDw(SDM), kk) : fDw(sd);
      const yD = yc + hh * 0.82 * (2 * rv[i] - 1), zD = cutD ? 0.004 + 0.028 * rx[i] : hw * 0.82 * (2 * rx[i] - 1);
      if (d < LD) { o.x = sd; o.y = yD; o.z = zD; return; }
      const t = (d - LD) / LW, s0 = lerp(QA[0], QB[0], f), r0 = lerp(QA[1], QB[1], f), zQ = zD * 0.7, aQ = PI + Math.asin(clamp(zQ / r0, -1, 1));
      if (t < 0.35) { const k = sstep(0, 1, t / 0.35); o.x = lerp(SD1, s0, k); o.y = lerp(yD, r0 * Math.cos(aQ), k); o.z = lerp(zD, zQ, k); return; }
      const an = lerp(aQ, a, (t - 0.35) / 0.65); o.x = s0; o.y = r0 * Math.cos(an); o.z = -r0 * Math.sin(an); return;
    }
    const q = (d - LD - LW) / LC * (M - 1), j = Math.min(M - 2, q | 0), t = q - j, j2 = j * 2;
    const r = lerp(lerp(QA[j2 + 1], QB[j2 + 1], f), lerp(QA[j2 + 3], QB[j2 + 3], f), t);
    o.x = lerp(lerp(QA[j2], QB[j2], f), lerp(QA[j2 + 2], QB[j2 + 2], f), t); o.y = r * Math.cos(a); o.z = -r * Math.sin(a);
  }
  /* --- Propellerstrahl: zwei dünne Schichten über und unter der Gondel, um die Propellerachse. Im Rückschub läuft er nach vorn --- */
  const SS0 = -1.2, SL = 4.5, NT = 96, tT = new Float32Array(NT), tB = new Float32Array(NT), CS = lin(0x7fc4f0), CR = lin(0xb9e2ff);
  for (let k = 0; k < NT; k++) {
    const s = SS0 + SL * k / (NT - 1), q = cowlAt(clamp(s, 0.30, 2.75)), rs = fSpn(clamp(s, -0.66, 0.27));
    tT[k] = lerp(rs, q[0] + q[1] - HP, sstep(0.18, 0.32, s)) + 0.03; tB[k] = lerp(rs, HP - q[0] + q[2], sstep(-0.25, 0.30, s)) + 0.03;
  }
  function slip(i, p) {
    const s = SS0 + SL * p, q = clamp(p * (NT - 1), 0, NT - 1.001), k = q | 0, bot = th[i] >= 0.5, tab = bot ? tB : tT;
    const ri = lerp(tab[k], tab[k + 1], q - k), ro = PROP.R * (1.06 - 0.10 * sstep(-1.0, 1.2, s)), r = lerp(ri, ro, rv[i]), a = (bot ? PI : 0) + (rx[i] - 0.5) * 0.09;
    o.x = s; o.y = HP + r * Math.cos(a); o.z = -r * Math.sin(a); o.f = sstep(0, 0.1, p) * (1 - sstep(0.62, 1, p)) * (1 - 0.6 * rv[i]);
  }
  function update(dt) {
    const vis = S.flow && !S.rotOnly && S.explode < 0.02 && (E.nh > 0.02 || E.np > 3);
    grp.visible = vis; if (!vis) return;
    hostLut();
    const w = S.wedge, D = PI / 180, aA = (360 - w + 0.8) * D, aB = 359.2 * D, band = Math.min(5.5, w / 2 - 1) * D;
    cutD = w >= 180;
    _v.copy(camera.position).sub(controls.target).normalize();
    const fA = w <= 0 ? 1 : sstep(0.05, 0.3, Math.abs(_v.y * Math.sin(aA) + _v.z * Math.cos(aA))), fB = w <= 0 ? 1 : sstep(0.05, 0.3, Math.abs(_v.y * Math.sin(aB) + _v.z * Math.cos(aB))), fZ = cutD ? sstep(0.05, 0.3, Math.abs(_v.z)) : 1;
    const vc = (0.22 + 1.5 * E.nh) * dt / LT, ac = clamp(E.nh * 3, 0, 1), tc = (0.11 + 0.14 * E.nh) / LT, pD = LD / LT, pW = (LD + LW) / LT;
    const vs = E.thr * 2.4 * dt / SL, as = clamp(Math.abs(E.thr) * 4, 0, 1) * (BL.vis ? 0.42 : 0), ts = (E.thr < 0 ? -1 : 1) * (0.05 + 0.2 * Math.abs(E.thr)) / SL, cs = E.thr < 0 ? CR : CS;
    for (let i = 0; i < N; i++) {
      const j3 = i * 3, j4 = i * 4, j6 = i * 6, j8 = i * 8; let cr, cg, cb, al;
      if (i < NC) {
        let p = ph[i] + vc * sp[i]; if (p >= 1) { p -= 1; rv[i] = Math.random(); th[i] = Math.random(); rx[i] = Math.random(); } ph[i] = p;
        const t2 = th[i] * 2, a = w <= 0 ? th[i] * TAU : t2 < 1 ? aA + band * t2 : aB - band * (t2 - 1), li = clamp((p * 255 + 0.5) | 0, 0, 255), l3 = li * 3;
        core(i, p, a);
        al = o.f * vC[li] * ac * (p < pD ? (w > 180 ? 0 : fZ) : w <= 0 ? 1 : t2 < 1 ? fA : fB); cr = LUT[l3]; cg = LUT[l3 + 1]; cb = LUT[l3 + 2];
        if (w > 180 && p >= pD && p < pW) al *= 1 - sstep(0.14, 0.52, Math.abs(PI - a) * (1 - Math.max(0, (p * LT - LD) / LW - 0.35) / 0.65));      // über 180° Keil fehlt der Ringraum, in dem die Luft sich verteilt: Fäden erst kurz vor der Schnittfläche zeigen
        hp[j3] = lp[j6] = o.x; hp[j3 + 1] = lp[j6 + 1] = o.y; hp[j3 + 2] = lp[j6 + 2] = o.z;
        core(i, Math.max(0, p - tc), a);
      } else {
        let p = ph[i] + vs * sp[i]; if (p >= 1) { p -= 1; rv[i] = Math.random(); } else if (p < 0) { p += 1; rv[i] = Math.random(); } ph[i] = p;
        slip(i, p); al = o.f * as; cr = cs.r; cg = cs.g; cb = cs.b;
        hp[j3] = lp[j6] = o.x; hp[j3 + 1] = lp[j6 + 1] = o.y; hp[j3 + 2] = lp[j6 + 2] = o.z;
        slip(i, clamp(p - ts, 0, 1));
      }
      hc[j4] = lc[j8] = lc[j8 + 4] = cr; hc[j4 + 1] = lc[j8 + 1] = lc[j8 + 5] = cg; hc[j4 + 2] = lc[j8 + 2] = lc[j8 + 6] = cb; hc[j4 + 3] = al; lc[j8 + 3] = al * 0.9; lc[j8 + 7] = 0;
      lp[j6 + 3] = o.x; lp[j6 + 4] = o.y; lp[j6 + 5] = o.z;
    }
    gH.attributes.position.needsUpdate = gH.attributes.color.needsUpdate = gL.attributes.position.needsUpdate = gL.attributes.color.needsUpdate = true;
  }
  return { update, grp, len: LT };
})();

/* ---------- Was ist im Bild wirklich zu sehen? Hilfsbild mit Bauteilnummer und Tiefe je Bildpunkt ---------- */
let propTurn = false;      // der Propeller dreht: die Blätter fehlen dann im Hilfsbild
const VISB = (function () {
  const BW = 300, N = comps.length;
  const VS = '#include <common>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n\t#include <begin_vertex>\n\t#include <project_vertex>\n\t#include <clipping_planes_vertex>\n}';
  const FS = 'uniform float uId;\n#include <clipping_planes_pars_fragment>\nvoid main() {\n\t#include <clipping_planes_fragment>\n\tfloat z = gl_FragCoord.z * 255.0;\n\tgl_FragColor = vec4( uId, floor( z ) / 255.0, fract( z ), 1.0 );\n}';
  const mk = i => new T.ShaderMaterial({ uniforms: { uId: { value: (i + 1) / 255 } }, vertexShader: VS, fragmentShader: FS, side: T.DoubleSide, clipping: true });
  const meshes = [], others = [];
  scene.traverse(o => { if (o.isMesh && o.userData.cid) meshes.push(o); else if (o.isMesh || o.isLine || o.isPoints) others.push(o); });
  comps.forEach((c, i) => { c.idm = [mk(i), mk(i), mk(i), mk(i)]; c.seen = false; c.dyn = null; c.cur = c.anchorV.clone(); });
  const NX = new Float32Array(N), NY = new Float32Array(N), cnt = new Int32Array(N), bA = new Float32Array(N), bI = new Float32Array(N), bJ = new Float32Array(N), pA = new Int32Array(N), pI = new Int32Array(N), pJ = new Int32Array(N), X0 = new Int32Array(N), X1 = new Int32Array(N), Y0 = new Int32Array(N), Y1 = new Int32Array(N), ZS = new Float64Array(N), ZN = new Float64Array(N), sv = [];
  /* Das Hilfsbild wird ausgelesen, ohne auf die Grafikkarte zu warten (WebGL 2): das Ergebnis kommt ein, zwei Bilder später
     und gehört zum Kamerastand vcam. Ohne WebGL 2 wird wie früher sofort gelesen */
  const gl = renderer.getContext(), GL2 = !!(renderer.capabilities.isWebGL2 && gl.fenceSync && gl.getBufferSubData), vcam = camera.clone(), ncam = camera.clone();
  let rt = null, buf = null, w = 0, h = 0, pbo = null, sync = null, cost = 0, offN = false, offV = false;
  const depth = j => (buf[j + 1] + buf[j + 2] / 255) / 255;
  function run() {
    const W = stage.clientWidth, H = stage.clientHeight; if (!W || !H) return true;
    if (sync) return false;
    const t0 = performance.now();
    const nh = Math.max(16, Math.round(BW * H / W));
    if (!rt || nh !== h) { if (rt) rt.dispose(); w = BW; h = nh; rt = new T.WebGLRenderTarget(w, h, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false }); buf = new Uint8Array(w * h * 4); }
    sv.length = 0; offN = propTurn;
    for (let i = 0; i < meshes.length; i++) {
      const o = meshes[i], c = byId[o.userData.cid], rm = o.material; sv.push(rm, o.visible);
      if (o.userData.nopick || c.ghost || (c.free && offN)) { o.visible = false; continue; }
      const pl = rm.clippingPlanes, cl = pl && pl.length ? 1 : 0, im = c.idm[cl + (o.isInstancedMesh ? 2 : 0)];
      if (cl) { im.clippingPlanes = pl; im.clipIntersection = rm.clipIntersection; }
      o.material = im;
    }
    for (let i = 0; i < others.length; i++) { sv.push(others[i].visible); others[i].visible = false; }
    (GL2 ? ncam : vcam).copy(camera, false);
    renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, camera);
    if (GL2) {
      if (!pbo) pbo = gl.createBuffer();
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pbo); gl.bufferData(gl.PIXEL_PACK_BUFFER, w * h * 4, gl.STREAM_READ);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
      sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush();
    } else renderer.readRenderTargetPixels(rt, 0, 0, w, h, buf);
    renderer.setRenderTarget(null);
    for (let i = 0; i < meshes.length; i++) { meshes[i].material = sv[2 * i]; meshes[i].visible = sv[2 * i + 1]; }
    for (let i = 0; i < others.length; i++) others[i].visible = sv[2 * meshes.length + i];
    if (!GL2) { offV = offN; analyse(); }
    cost = performance.now() - t0; return true;
  }
  /* jedes Bild nachsehen, ob das Hilfsbild fertig ist */
  function poll() {
    if (!sync) return;
    const st = gl.clientWaitSync(sync, 0, 0); if (st === gl.TIMEOUT_EXPIRED) return;
    gl.deleteSync(sync); sync = null; if (st === gl.WAIT_FAILED) return;
    const t0 = performance.now();
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pbo); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, buf); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    vcam.copy(ncam, false); offV = offN; analyse(); cost += performance.now() - t0;
  }
  function near(v, id) {
    _v.copy(v).project(vcam); const px = Math.round((_v.x * 0.5 + 0.5) * w - 0.5), py = Math.round((_v.y * 0.5 + 0.5) * h - 0.5);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const x = px + dx, y = py + dy; if (x >= 0 && x < w && y >= 0 && y < h && buf[(y * w + x) * 4] === id) return true; }
    return false;
  }
  /* freier Punkt im Raum: liegt nichts davor? */
  function free(v) {
    const d = vcam.position.distanceTo(v), tol = 2.5e-5 + 0.05 * vcam.near / (d * d);
    _v.copy(v).project(vcam); if (_v.z < -1 || _v.z > 1) return false;
    const px = Math.round((_v.x * 0.5 + 0.5) * w - 0.5), py = Math.round((_v.y * 0.5 + 0.5) * h - 0.5), zp = _v.z * 0.5 + 0.5;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const x = px + dx, y = py + dy; if (x < 0 || x >= w || y < 0 || y >= h) continue; const j = (y * w + x) * 4; if (!buf[j] || zp <= depth(j) + tol) return true; }
    return false;
  }
  function analyse() {
    for (let k = 0; k < N; k++) { const c = comps[k]; _v.copy(c.anchorV).add(c.off).project(vcam); NX[k] = Math.round((_v.x * 0.5 + 0.5) * w - 0.5); NY[k] = Math.round((_v.y * 0.5 + 0.5) * h - 0.5); cnt[k] = 0; bA[k] = bI[k] = bJ[k] = 1e12; pA[k] = pI[k] = pJ[k] = -1; X0[k] = Y0[k] = 1e9; X1[k] = Y1[k] = -1; ZS[k] = 0; ZN[k] = 1e9; }
    const w8 = 8 * w, w20 = 20 * w, fn2 = 2 * vcam.far * vcam.near, fpn = vcam.far + vcam.near, fmn = vcam.far - vcam.near;
    for (let y = 0, j = 0; y < h; y++) for (let x = 0; x < w; x++, j += 4) {
      const id = buf[j]; if (!id || id > N) continue; const k = id - 1; cnt[k]++;
      if (x < X0[k]) X0[k] = x; if (x > X1[k]) X1[k] = x; if (y < Y0[k]) Y0[k] = y; if (y > Y1[k]) Y1[k] = y; const zl = fn2 / (fpn - (depth(j) * 2 - 1) * fmn); ZS[k] += zl; if (zl < ZN[k]) ZN[k] = zl;
      const dx = x - NX[k], dy = y - NY[k], d = dx * dx + dy * dy;
      if (d < bA[k]) { bA[k] = d; pA[k] = j; }
      if (d < bI[k] && x > 1 && x < w - 2 && y > 1 && y < h - 2 && buf[j - 8] === id && buf[j + 8] === id && buf[j - w8] === id && buf[j + w8] === id) { bI[k] = d; pI[k] = j; }
      if (d < bJ[k] && x > 4 && x < w - 5 && y > 4 && y < h - 5 && buf[j - 20] === id && buf[j + 20] === id && buf[j - w20] === id && buf[j + w20] === id) { bJ[k] = d; pJ[k] = j; }
    }
    comps.forEach((c, k) => {
      if (c.ghost || (c.free && offV)) { c.seen = c.vis; c.dyn = null; return; }
      c.seen = cnt[k] >= 5;
      if (!c.seen || bA[k] <= 8) { c.dyn = null; return; }                 // Soll-Ankerpunkt ist zu sehen
      if (c.dyn && near(_v.copy(c.dyn).add(c.off), k + 1)) return;          // bisheriger Ersatzpunkt ist noch zu sehen
      const j = pJ[k] >= 0 ? pJ[k] : pI[k] >= 0 ? pI[k] : pA[k], q = j / 4, x = q % w, y = (q - x) / w;
      _v.set((x + 0.5) / w * 2 - 1, (y + 0.5) / h * 2 - 1, depth(j) * 2 - 1).unproject(vcam).sub(c.off);
      c.dyn = (c.dyn || new T.Vector3()).copy(_v);
    });
    /* Stationen sitzen auf der Schnittfläche; ist der Punkt dort verdeckt, weicht das Schild auf eine andere Schnittfläche aus */
    STN.forEach(q => { let v = free(q.cv[0]) ? q.cv[0] : free(q.v) ? q.v : null; for (let i = 1; i < q.cv.length && !v; i++) if (free(q.cv[i])) v = q.cv[i]; q.seen = !!v; if (v) q.v = v; });
    syncSeen();
  }
  /* was von einem Bauteil im letzten Durchgang zu sehen war: Mittelpunkt im Raum und Ausdehnung quer zur Blickrichtung */
  function bounds(c) {
    const k = comps.indexOf(c); if (k < 0 || cnt[k] < 12) return null;
    const D = ZS[k] / cnt[k], th = Math.tan(vcam.fov * PI / 360), f = vcam.far, n = vcam.near;
    const p = new T.Vector3((X0[k] + X1[k] + 1) / w - 1, (Y0[k] + Y1[k] + 1) / h - 1, (f + n - 2 * f * n / D) / (f - n)).unproject(vcam);
    return { p, w: (X1[k] - X0[k] + 1) / w * 2 * D * th * vcam.aspect, h: (Y1[k] - Y0[k] + 1) / h * 2 * D * th, dz: D - ZN[k] };
  }
  function probe(v) { _v.copy(v).project(vcam); const px = Math.round((_v.x * 0.5 + 0.5) * w - 0.5), py = Math.round((_v.y * 0.5 + 0.5) * h - 0.5), j = (py * w + px) * 4; return { id: buf[j] ? comps[buf[j] - 1].id : null, zb: depth(j), zp: _v.z * 0.5 + 0.5, free: free(v), px, py }; }
  return { run, poll, bounds, probe, busy: () => !!sync, cost: () => cost, off: () => offV, at: c => near(_v.copy(c.cur).add(c.off), comps.indexOf(c) + 1) };
})();

/* ---------- Beschriftung und Stationen ---------- */
const labelsEl = $('labels'), ov = $('ov'), octx = ov.getContext('2d');
const LBL = comps.map(c => { const el = document.createElement('button'); el.type = 'button'; el.className = 'lbl'; el.textContent = SHORT[c.id] || c.name; el.dataset.id = c.id; el.tabIndex = -1; labelsEl.appendChild(el); return { c, el, w: 0, h: 0, shown: false }; });
/* Stationen: Nummern nur dort, wo sie für dieses Triebwerk belegt sind (T1.8, P2.7, P3) */
const STN = [
  { n: '1.8', t: 'Intake, sensor T1.8', p: [0.55, 0.36], hrs: [6], lift: 46 }, { n: '2.7', t: 'LP compressor exit', p: [1.335, 0.153], lift: 150 },
  { n: '3', t: 'HP compressor exit', p: [1.80, 0.330], lift: 70 }, { n: '', t: 'HP turbine inlet', p: [1.772, 0.15], lift: 205 },
  { n: 'ITT', t: 'in front of the power turbine', p: [2.09, 0.21], lift: 128 }, { n: '', t: 'Exhaust', p: [2.50, 0.21], lift: 62 }
].map(q => { const el = document.createElement('div'); el.className = 'stn' + (q.n ? '' : ' nb'); el.innerHTML = '<b>' + q.n + '</b><span>' + esc(q.t) + '</span><em></em>'; labelsEl.appendChild(el); q.el = el; q.em = el.lastChild; q.cv = (q.hrs || [0, 9, 6, 3]).map(h => P3(q.p[0], q.p[1], h)); q.v = q.cv[0]; q.w = 0; q.h = 0; q.shown = false; q.txt = ''; return q; });
const KITL = (function () { const el = document.createElement('div'); el.className = 'lbl grp'; el.textContent = 'Accessories and systems'; labelsEl.appendChild(el); return { el, w: 0, h: 0, shown: false, kit: true }; })();
const KITO = ['mounts', 'bleed', 'start', 'agb', 'fuel', 'oil', 'fadec', 'propctl', 'rgbacc', 'ign', 'fire', 'sens'].map(id => byId[id]);
labelsEl.addEventListener('click', e => { const b = e.target.closest('button.lbl'); if (b) select(byId[b.dataset.id]); });
/* Richtwerte für Druck und Temperatur am Boden: Aufteilung des Druckverhältnisses auf die beiden Verdichter und Wirkungsgrade sind angenommen */
function stationValues() {
  const p0 = 1.013, T0 = 288.15, prL = 1 + 3.2 * Math.pow(E.nl, 2.2), prH = 1 + 3.28 * Math.pow(clamp((E.nh - 0.2) / 0.8, 0, 1), 2.6);
  const p27 = p0 * prL, T27 = T0 * Math.pow(prL, 0.32), p3 = p27 * prH, T3 = T27 * Math.pow(prH, 0.33), p4 = p3 * 0.96;
  const T45 = Math.max(T0, E.itt + 273.15), T4 = E.lit ? Math.max(T3, T45 + 0.875 * (T3 - T0)) : Math.max(T3, T45);
  const p45 = Math.max(p0, p4 / Math.pow(T4 / T45, 4.5)), p7 = p0 * (1 + 0.05 * E.pf), T7 = Math.max(T0, T45 * Math.pow(p7 / Math.max(p45, p7), 0.196));
  return [[p0, T0], [p27, T27], [p3, T3], [p4, T4], [p45, T45], [p7, T7]];
}
function measure() { LBL.forEach(l => { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; }); KITL.w = KITL.el.offsetWidth; KITL.h = KITL.el.offsetHeight; STN.forEach(q => { q.w = q.el.offsetWidth; q.h = q.el.offsetHeight; }); }
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); dirty = true; });
const PRIO = ['blades', 'rgb', 'hpc', 'comb', 'pt', 'lpc', 'gears', 'intake', 'hpt', 'lpt', 'spinner', 'cowl', 'exh', 'inletcase', 'icc', 'tsc', 'hub', 'tq', 'jet', 'npt', 'nl', 'nh', 'brg'];
LBL.forEach(l => { const i = PRIO.indexOf(l.c.id); l.prio = i < 0 ? 99 : i; l.lift = l.c.lift || 30; });
let ovK = 1, stnT = 0, barBox = null, hintBox = null, btnBox = null, visDirty = true, visT = -1e9, visGap = 240, lblAnim = false, ovT = 0, hovL = null;
function updateOverlay(now) {
  const W = stage.clientWidth, H = stage.clientHeight;
  octx.setTransform(ovK, 0, 0, ovK, 0, 0); octx.clearRect(0, 0, W, H);
  const items = [], liftK = clamp(H / 640, 0.55, 1);
  /* Abbildungsmassstab: Triebwerkslänge in Bildpunkten. Weit weg nur die Hauptteile beschriften, nah dran alle */
  _v.set(0, 0, 0).project(camera); const ax0 = _v.x * W / 2, ay0 = _v.y * H / 2; _v.set(3.3, 0, 0).project(camera);
  const zoomed = Math.hypot(_v.x * W / 2 - ax0, _v.y * H / 2 - ay0) > Math.max(760, 0.86 * W), exOn = S.explode > 0.3, cap = W < 560 ? (zoomed ? 9 : 6) : S.lblSys || zoomed || exOn ? 99 : 12;
  const kAn = 1 - Math.exp(-clamp((now - ovT) / 1000, 0.001, 0.1) / 0.07); ovT = now; lblAnim = false;
  LBL.forEach(l => {
    /* beschriftet wird nur, was im Bild wirklich zu sehen ist; der Ankerpunkt gleitet an die sichtbare Stelle */
    const c = l.c, sel = S.sel === c, tg = c.dyn || c.anchorV;
    /* frei drehende Blätter fehlen im Hilfsbild: liegt ihr Ankerpunkt vor dem Querschnitt, gibt es nichts zu beschriften */
    const gone = c.free && S.ax != null && AXCUT.distanceToPoint(_v.copy(tg).add(c.off)) < 0;
    const on = c.vis && c.seen && !gone && (sel || (S.lbl === 'teile' && (zoomed || (S.lblSys ? !c.label : c.label))));
    l.ok = false;
    if (c.free && propTurn) { if (on && l.was && !REDUCED) c.cur.lerp(tg, kAn); else c.cur.copy(tg); }      // läuft mit dem Blatt mit, ohne die Schleife wach zu halten
    else if (on && l.was && !REDUCED && c.cur.distanceToSquared(tg) > 1e-6) { c.cur.lerp(tg, kAn); lblAnim = true; } else c.cur.copy(tg);
    l.was = on;
    if (on) {
      _v.copy(c.cur).add(c.off).project(camera);
      if (_v.z < 1 && _v.z > -1 && Math.abs(_v.x) < 1.02 && Math.abs(_v.y) < 1.02) items.push({ o: l, x: (_v.x * 0.5 + 0.5) * W, y: (-_v.y * 0.5 + 0.5) * H, lift: (exOn ? EXL[c.id] || 30 : l.lift) * liftK, sel, force: sel, prio: sel ? -1 : l.prio });
    }
    if (l.sel !== sel) { l.sel = sel; l.el.classList.toggle('sel', sel); }
  });
  /* im Explosionsbild tragen die Systeme aus der Ferne ein gemeinsames Schild */
  KITL.ok = false;
  if (exOn && !zoomed && !S.lblSys && S.lbl === 'teile') {
    const kc = KITO.filter(c => c.vis && c.seen && S.sel !== c)[0];
    if (kc) { _v.copy(kc.cur).add(kc.off).project(camera); if (_v.z < 1 && _v.z > -1 && Math.abs(_v.x) < 1.02 && Math.abs(_v.y) < 1.02) items.push({ o: KITL, x: (_v.x * 0.5 + 0.5) * W, y: (-_v.y * 0.5 + 0.5) * H, lift: 34 * liftK, prio: 4.5 }); }
  }
  const stOn = S.lbl === 'stationen' && S.explode < 0.02;
  if (stOn && now - stnT > 220) {
    stnT = now; const sv = stationValues();
    STN.forEach((q, i) => { const tx = '≈ ' + fmt(sv[i][0], sv[i][0] < 9.95 ? 2 : 1) + ' bar · ' + fmt(Math.round((sv[i][1] - 273.15) / 5) * 5, 0) + ' °C'; if (tx !== q.txt) { q.txt = tx; q.em.textContent = tx; q.w = 0; } });
  }
  STN.forEach((q, i) => {
    q.ok = false;
    if (stOn && q.seen) { _v.copy(q.v).project(camera); if (_v.z < 1 && _v.z > -1 && Math.abs(_v.x) < 1.02 && Math.abs(_v.y) < 1.02) items.push({ o: q, x: (_v.x * 0.5 + 0.5) * W, y: (-_v.y * 0.5 + 0.5) * H, lift: q.lift * liftK, stn: true, force: true, prio: i }); }
  });
  items.forEach(it => { const o = it.o; if (!o.w) { o.w = o.el.offsetWidth; o.h = o.el.offsetHeight; } });
  items.sort((a, b) => a.prio - b.prio);
  const placed = []; if (barBox) placed.push(barBox); if (hintBox) placed.push(hintBox); if (btnBox) placed.push(btnBox);
  const free = (x, y, w, h) => { if (y < 4 || y + h > H - 4) return false; for (let j = 0; j < placed.length; j++) { const p = placed[j]; if (x < p.x + p.w + 6 && x + w + 6 > p.x && y < p.y + p.h + 4 && y + h + 4 > p.y) return false; } return true; };
  let nMain = 0;
  items.forEach(it => {
    if (!it.force && nMain >= cap) return;
    const o = it.o, w = o.w, h = o.h, dn = it.lift < 0, bx = it.x - w / 2, by = dn ? it.y - it.lift : it.y - it.lift - h, sx = w / 2 + 10, st = dn ? h + 6 : -h - 6;
    const cand = [[0, 0], [0, st], [sx, 0], [-sx, 0], [sx, st], [-sx, st], [0, 2 * st], [sx, 2 * st], [-sx, 2 * st], [0, dn ? it.lift * 2 - h : it.lift * 2 + h]];
    let lx = 0, ly = 0, ok = false;
    for (let k = 0; k < cand.length && !ok; k++) { lx = clamp(bx + cand[k][0], 4, Math.max(4, W - w - 4)); ly = by + cand[k][1]; ok = free(lx, ly, w, h); }
    if (!ok) { if (!it.force) return; lx = clamp(bx, 4, Math.max(4, W - w - 4)); ly = clamp(by, 4, Math.max(4, H - h - 4)); }
    placed.push({ x: lx, y: ly, w, h }); o.ok = true; o.px = lx; o.py = ly; if (!it.force) nMain++;
    o.el.style.transform = 'translate(' + Math.round(lx) + 'px,' + Math.round(ly) + 'px)';
    const hot = it.sel || it.stn, below = ly > it.y;
    octx.strokeStyle = hot ? 'rgba(255,178,36,.9)' : 'rgba(205,216,226,.55)'; octx.fillStyle = hot ? '#ffb224' : '#e3eaf0'; octx.lineWidth = 1;
    octx.beginPath(); octx.moveTo(it.x, it.y); octx.lineTo(clamp(it.x, lx + 6, lx + w - 6), below ? ly : ly + h); octx.stroke();
    octx.beginPath(); octx.arc(it.x, it.y, hot ? 3.2 : 2.4, 0, TAU); octx.fill();
  });
  LBL.forEach(l => { if (l.ok !== l.shown) { l.shown = l.ok; l.el.style.visibility = l.ok ? 'visible' : 'hidden'; } });
  if (KITL.ok !== KITL.shown) { KITL.shown = KITL.ok; KITL.el.style.visibility = KITL.ok ? 'visible' : 'hidden'; }
  STN.forEach(q => { if (q.ok !== q.shown) { q.shown = q.ok; q.el.style.visibility = q.ok ? 'visible' : 'hidden'; } });
  if (hovL && !hovL.shown) hover(null);
}

/* ---------- Auswahl im Modell ---------- */
const ray = new T.Raycaster(), ndc = new T.Vector2();
function shown(o) { while (o && o !== root) { if (!o.visible) return false; o = o.parent; } return true; }
function pick(ev) {
  const r = cv.getBoundingClientRect(); ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects(comps.filter(c => c.vis && !c.ghost).map(c => c.g), true);
  for (let i = 0; i < hits.length; i++) {
    const h = hits[i], o = h.object; if (o.userData.nopick || !o.userData.cid || !shown(o)) continue;
    if (S.ax != null && AXCUT.distanceToPoint(h.point) < 0) continue;
    const m = o.material, pl = m.clippingPlanes;
    if (pl && pl.length) { const d0 = pl[0].distanceToPoint(h.point), d1 = pl[1].distanceToPoint(h.point); if (m.clipIntersection ? (d0 < 0 && d1 < 0) : (d0 < 0 || d1 < 0)) continue; }
    return byId[o.userData.cid];
  }
  return null;
}
/* Die Schilder fangen selbst keine Zeiger ab, damit Drehen und Zoomen auch auf einem Schild beginnen können. Der Treffer wird hier bestimmt */
function lblAt(e, tol) {
  const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  for (let i = 0; i < LBL.length; i++) { const l = LBL[i]; if (l.shown && x >= l.px - tol && x <= l.px + l.w + tol && y >= l.py - tol && y <= l.py + l.h + tol) return l; }
  return null;
}
function hit(e) { const l = lblAt(e, e.pointerType && e.pointerType !== 'mouse' ? 7 : 2); return l ? l.c : pick(e); }
function hover(l) { if (l === hovL) return; if (hovL) hovL.el.classList.remove('hov'); if (l) l.el.classList.add('hov'); hovL = l; cv.classList.toggle('onlbl', !!l); }
cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') hover(e.buttons ? null : lblAt(e, 2)); });
cv.addEventListener('pointerleave', () => hover(null));
let pd = null;
cv.addEventListener('pointerdown', e => { pd = { x: e.clientX, y: e.clientY, t: e.timeStamp }; camAnim = null; if (hintBox) { hintBox = null; dirty = true; } $('hint').classList.add('gone'); });
let lastTap = null, tapDbl = 0;
cv.addEventListener('pointerup', e => {
  /* die Zeiten stammen aus dem Ereignis selbst, damit ein Tipp auch dann ein Tipp bleibt, wenn das Bild gerade stockt */
  if (!pd) return; const mv = Math.hypot(e.clientX - pd.x, e.clientY - pd.y), dtm = e.timeStamp - pd.t, touch = e.pointerType !== 'mouse'; pd = null;
  if (mv > (touch ? 12 : 6) || dtm > 500 || e.button !== 0) return;
  const c = hit(e), now = e.timeStamp;
  /* Doppeltipp auf dem Berührbildschirm selbst erkennen, dort kommt kein verlässliches dblclick */
  if (touch && lastTap && now - lastTap.t < 380 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 30) { lastTap = null; tapDbl = now; if (c) { select(c); focusComp(c); } return; }
  lastTap = { t: now, x: e.clientX, y: e.clientY }; select(c);
});
cv.addEventListener('dblclick', e => { if (e.timeStamp - tapDbl < 700) return; const c = hit(e); if (c) { select(c); focusComp(c); } });
cv.addEventListener('wheel', () => { camAnim = null; }, { passive: true });
/* ---------- Tasten: «Hide menu» (M) und «Full screen» (F) macht der gemeinsame Rahmen, Esc hebt die Auswahl auf ---------- */
window.addEventListener('keydown', e => { if (e.key === 'Escape' && S.sel) select(null); });
controls.addEventListener('change', () => { dirty = true; });

/* ---------- Grösse und Schleife ---------- */
let pr = DPR, slowN = 0, first = true, lastW = 0, lastH = 0, lastBar = null, fitDur = 0.6;
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  /* Ändert sich die Bühne (Menü aus, Fenster, Gerät gedreht) und war das Triebwerk als Ganzes im Bild, wird es neu eingepasst.
     Wer an ein Bauteil herangefahren oder weit weggezoomt hat, behält seine Kamera */
  let f0 = null, dir = null, cur = 0;
  if (lastW && (w !== lastW || h !== lastH) && !camAnim) { const d = _v.copy(camera.position).sub(controls.target); cur = d.length(); dir = [d.x, d.y, d.z]; f0 = fitPose(dir, lastW, lastH, lastBar); }
  renderer.setPixelRatio(pr); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  ovK = Math.min(window.devicePixelRatio || 1, 2); ov.width = Math.round(w * ovK); ov.height = Math.round(h * ovK); U_PX.value = pr; dirty = true;
  const sb = stage.getBoundingClientRect(), bb = $('camSeg').getBoundingClientRect();
  barBox = (bb.width && bb.top < sb.bottom && bb.bottom > sb.top && bb.left < sb.right) ? { x: bb.left - sb.left, y: bb.top - sb.top, w: bb.width, h: bb.height } : null;
  const hb = $('hint').getBoundingClientRect(); hintBox = hb.width && !$('hint').classList.contains('gone') ? { x: hb.left - sb.left, y: hb.top - sb.top, w: hb.width, h: hb.height } : null;
  const vb = $('phud').getBoundingClientRect(); btnBox = vb.width ? { x: vb.left - sb.left, y: vb.top - sb.top, w: vb.width, h: vb.height } : null;
  lastW = w; lastH = h; lastBar = barBox;
  if (f0 && cur >= f0.D * 0.85 && cur <= f0.D * 1.25) { const f1 = fitPose(dir); if (f1) flyTo(f1.pos, f1.tgt, fitDur); }
}
if (window.ResizeObserver) new ResizeObserver(resize).observe(stage); else window.addEventListener('resize', resize);
let last = performance.now(), betaWas = null;
function frame(now) {
  requestAnimationFrame(frame);
  const raw = (now - last) / 1000, dt = Math.min(0.05, Math.max(0, raw)); last = now;
  stepEngine(dt); stepCam(dt);
  if (S.exTo != null) { S.explode += clamp(S.exTo - S.explode, -dt / 1.1, dt / 1.1); if (Math.abs(S.exTo - S.explode) < 1e-4) { S.explode = S.exTo; S.exTo = null; } applyExplode(); syncUI(); }
  controls.update();
  const flash = S.sel && now - S.selT < 1400, pb = PARCEL.step(dt), active = engineActive() || camAnim || S.exTo != null || flash || visDirty || lblAnim || VISB.busy() || pb;
  syncEngineUI(); liveTick(now);
  if (!(active || dirty || first)) return;
  /* Steht der Propeller, verdecken seine Blätter andere Teile wie jedes Bauteil. Dreht er, zählen sie für die Beschriftung nicht */
  const turn = E.np > 1;
  if (dirty || first || camAnim || S.exTo != null || turn !== propTurn || (!turn && E.beta !== betaWas)) visDirty = true;
  propTurn = turn; betaWas = E.beta;
  setRot();
  comps.forEach(c => { if (c.spool) c.rot.rotation.x = ROT[c.spool]; });
  SPIN.forEach(o => { o.g.rotation.x = ROT[o.spool]; });
  bladeAnchor();
  HOTS.forEach(emissive); if (S.sel) emissive(S.sel);
  FLOW.update(dt); PARCEL.place();
  if (S.ax != null) { const fr = camera.position.x < S.ax; AXCUT.normal.set(fr ? 1 : -1, 0, 0); AXCUT.constant = fr ? -S.ax : S.ax; }
  renderer.clippingPlanes = []; renderer.clear(); renderer.render(bgScene, camera);
  renderer.clippingPlanes = S.ax == null ? [] : [AXCUT]; renderer.render(scene, camera);
  /* das Hilfsbild kostet einen zweiten Durchgang: höchstens viermal je Sekunde, auf langsamen Geräten seltener */
  if (visDirty && now - visT > visGap && VISB.run()) { visT = now; visDirty = false; }
  VISB.poll(); visGap = clamp(VISB.cost() * 8, 240, 1200);
  updateOverlay(now);
  dirty = false;
  if (first) { first = false; $('load').classList.add('done'); }
  /* Auflösung senken, wenn das Gerät nicht nachkommt */
  if (raw > 0.045 && pr > 1) { if (++slowN > 40) { pr = Math.max(1, pr - 0.5); slowN = 0; resize(); } } else if (slowN > 0) slowN--;
}

