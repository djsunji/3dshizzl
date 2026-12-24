// Was das Flugzeug hier zusätzlich kann: jedes Bein und jede Klappe einzeln, quer stehende Bugräder, Funken, Rauch und Feuer dort, wo Metall
// schleift, Kratzspuren, dazu Notrutschen, Löschfahrzeuge und ein Aufhelllicht für die Sicht von unten.
const group = (parent, pos) => { const g = new T.Group(); if (pos) g.position.set(...pos); if (parent) parent.add(g); return g; };

/* ---------- Fahrwerk: Beine l, r, n und Klappen dl, dr, dn getrennt ---------- */
const GP = { l: 1, r: 1, n: 1, dl: 0, dr: 0, dn: 0, skew: 0 }, NTURN = [];
const KIT = A321 && A321.kit;
if (KIT) {
  const { GEAR, setPivot, aim, knee, sstep, D2R } = KIT, AN = A321.ANIM, zA = V(0, 0, 1);
  A321.legs(() => {
    const leg = p => 1 - (p.side > 0 ? GP.l : GP.r);
    AN.gearM.forEach(p => setPivot(p, GEAR.MR * leg(p) * p.side)); setPivot(AN.gearN, GEAR.NR * (1 - GP.n));
    AN.mDoors.forEach(p => setPivot(p, 88 * D2R * (p.side > 0 ? GP.dl : GP.dr) * p.side)); AN.nDoorsF.forEach(p => setPivot(p, -88 * D2R * GP.dn * p.side)); AN.nDoorsA.forEach(p => setPivot(p, -84 * D2R * Math.max(sstep(0.05, 0.4, GP.n), GP.dn * 0.6) * p.side));
    GEAR.act.forEach(a => { const S2 = a.w(GEAR.MR * leg(a)), dir = S2.clone().sub(a.S1).normalize(); aim(a.tubeM, a.S1, a.S1.clone().addScaledVector(dir, a.Lt)); aim(a.rodM, S2, S2.clone().addScaledVector(dir, -a.Lr)); });
    const B = GEAR.brace, S2 = B.loc.clone().sub(GEAR.NP).applyAxisAngle(zA, GEAR.NR * (1 - GP.n)).add(GEAR.NP), K = knee(B.S1, S2, B.a, B.b, V(-0.3, -1, 0)); aim(B.m1, B.S1, K); aim(B.m2, K, S2);
  });
  // Bugräder um die Achse des Federbeins drehen
  const ax = GEAR.NA.clone().sub(GEAR.NP).normalize(); for (const m of LEG.n) if (/^(Tyres|Rims)/.test(m.o.userData.sub || '')) NTURN.push({ m, ax, A: GEAR.NA.clone(), y0: m.o.position.clone() });
}
const _nq = new T.Quaternion(), _nv = V(0, 0, 0);
function poseAc(o) {
  if (!A321) return; Object.assign(GP, { l: o.l, r: o.r, n: o.n, dl: o.dl || 0, dr: o.dr || 0, dn: o.dn || 0 });
  A321.pose({ conf: o.conf === undefined ? 5 : o.conf, spoiler: o.spo || 0, roll: o.sx || 0, pitch: clamp((o.el || 0) * 0.9, -1, 1), yaw: o.dr2 || 0 });
  for (const [k, c] of [['l', o.cL], ['r', o.cR], ['n', o.cN]]) { const d = -(LW.AC.EXT - clamp(c || 0, 0, LW.AC.EXT)); for (const m of LEG[k]) m.o.position.y = m.y + d; }
  _nq.setFromAxisAngle(NTURN.length ? NTURN[0].ax : UP, (o.skew || 0) * Math.PI / 2); for (const q of NTURN) { const d = q.m.o.position.y - q.m.y; _nv.copy(q.A).sub(q.y0).applyQuaternion(_nq); q.m.o.position.copy(q.A).sub(_nv); q.m.o.position.y += d; q.m.o.quaternion.copy(_nq); }
}
// Stellung der Beine in der Landung: fehlende Beine liegen im Schacht, die Klappen sind zu
const landLegs = g => { const q = AG.GEAR[g]; return { l: q.l, r: q.r, n: q.nw, skew: q.skew ? 1 : 0 }; };
let revK = -1; function setRev(k) { k = Math.round(k * 25) / 25; if (!A321 || !A321.ENG || revK === k) return; revK = k; for (const E of A321.ENG) E.setReverser(k); }

/* ---------- Kratzspuren ---------- */
const ribbon = (col, off) => { const m = new T.Mesh(new T.BufferGeometry(), new T.ShaderMaterial({ uniforms: { uT: { value: 0 }, uC: { value: new T.Color(col) } }, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -off, polygonOffsetUnits: -5 * off, vertexShader: MARK.material.vertexShader, fragmentShader: 'uniform float uT; uniform vec3 uC; varying vec2 vK; void main(){ if (vK.x > uT) discard; gl_FragColor = vec4(uC, vK.y); }' })); m.frustumCulled = false; m.renderOrder = 9; scene.add(m); return m; };
const SCR = ribbon('#d9dde2', 13);
const CPT = { nacL: [5.6, 0.47, -5.75], nacR: [5.6, 0.47, 5.75], noseB: [18.2, 1.87, 0], belly: [1.5, 1.44, 0], tailB: [-10.3, 1.87, 0], flap: [-4.25, 2.665, 11.72] }, CW = { nacL: 0.42, nacR: 0.42, noseB: 0.5, belly: 0.9, tailB: 0.6, flap: 0.12 };
const cPt = (k, o) => { const p = CPT[k]; return k === 'flap' && o.ph < 0 ? [p[0], p[1], -p[2]] : p; };
const flatPt = (p, o) => { const y = p[1], c = Math.cos(o.psi), s = Math.sin(o.psi), x = p[0] * Math.cos(o.th) - y * Math.sin(o.th), z = p[2] * Math.cos(o.ph) + y * Math.sin(o.ph) * -1; return [o.x + x * c - z * s, o.z + x * s + z * c]; };
function buildScratch(R) {
  const P = [], K = [], I = []; let n = 0;
  const add = (get, w, a) => { let on = false; for (const o of R.tr) { if (!get(o) || o.gs < 0.05) { on = false; continue; } const [x, z] = get(o); P.push(x, 0.07, z - w, x, 0.07, z + w); K.push(o.t, a, o.t, a); if (on) I.push(n - 2, n - 1, n, n, n - 1, n + 1); n += 2; on = true; } };
  for (const k in CPT) for (const q of k === 'flap' ? [0] : [-0.55, 0, 0.6]) add(o => { if (o['N' + k] < 2500) return null; const [x, z] = flatPt(cPt(k, o), o); return [x, z + q * CW[k]]; }, CW[k] * (q ? 0.09 : 0.17), q ? 0.5 : 0.72);
  SCR.geometry.dispose(); const g = SCR.geometry = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aK', new T.Float32BufferAttribute(K, 2)); g.setIndex(I);
}
// Bugräder quer: breite schwarze Spur
const SKM = ribbon('#0b0b0d', 12);
function buildSkew(R) { const P = [], K = [], I = []; let n = 0; if (R.c.gear === 'skew') for (const zo of [0]) { let on = false; for (const o of R.tr) { if (o.cN < 0.01 || o.gs < 0.1) { on = false; continue; } const [x, z] = flatPt([16.9, 0, zo], o); P.push(x, 0.065, z - 0.42, x, 0.065, z + 0.42); K.push(o.t, 0.8, o.t, 0.8); if (on) I.push(n - 2, n - 1, n, n, n - 1, n + 1); n += 2; on = true; } } SKM.geometry.dispose(); const g = SKM.geometry = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aK', new T.Float32BufferAttribute(K, 2)); g.setIndex(I); }

/* ---------- Funken: kurze Striche aus den Punkten, die gerade schleifen ---------- */
const NSP = 150, SPARK = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: new T.Color('#ffa726'), transparent: true, opacity: 0.95, depthWrite: false, toneMapped: false }), NSP); SPARK.frustumCulled = false; SPARK.renderOrder = 26; scene.add(SPARK);
const SPR = (() => { const r = mulberry(77); return [...Array(NSP)].map(() => [r(), r(), r(), r()]); })(), _sq = new T.Quaternion(), _sd = V(0, 0, 0), _sX = V(1, 0, 0);
const metalOf = o => { const L = []; for (const k in CPT) if (o['N' + k] > 2500) L.push([k, cPt(k, o)]); if (S.gear === 'skew' && o.cN > 0.02) L.push(['wheel', [16.9, 0.05, 0]]); return L; };
function sparks(o, t, on) {
  const L = on && o.gs > 6 ? metalOf(o) : []; SPARK.visible = L.length > 0; if (!L.length) return; const v = o.gs * KT, lp = L.map(q => { const [x, z] = flatPt(q[1], o); return [x, z, CW[q[0]] || 0.35]; });
  for (let i = 0; i < NSP; i++) { const r = SPR[i], p = lp[i % lp.length], q = (t * (2.2 + r[0]) + r[1]) % 1, life = 0.42, a = q * life, vb = v * (0.25 + 0.6 * r[2]), vy = 1.2 + r[3] * 3.6, vz = (r[1] - 0.5) * 7, x = p[0] - (v - vb) * a, y = 0.06 + vy * a - 4.9 * a * a, z = p[1] + (r[2] - 0.5) * p[2] + vz * a;
    _sd.set(vb - v, vy - 9.8 * a, vz).normalize(); _sq.setFromUnitVectors(_sX, _sd); const len = clamp(v * 0.012, 0.12, 0.75) * (1 - q * 0.6), wd = clamp(camera.position.distanceTo(craft.position) * 0.0007, 0.012, 0.06) * (1 - q * 0.5) * (y > 0.02 ? 1 : 0.01); _p.set(x, Math.max(0.03, y), z); _s.set(len, wd, wd); SPARK.setMatrixAt(i, _m4.compose(_p, _sq, _s)); }
  SPARK.instanceMatrix.needsUpdate = true;
}
const flashL = new T.PointLight(0xffa040, 0, 14, 2); scene.add(flashL);

/* ---------- Rauch und Feuer als Volumen am Flugzeug ---------- */
const FX = group(craft), aft = Math.PI, VX = {
  sL: volume(FX, [5.2, 0.6, -5.75], [0, 0, aft - 0.12], 17, 5.2, 1, { r0: 0.1, sp: 1.9, soft: 0.1 }), sR: volume(FX, [5.2, 0.6, 5.75], [0, 0, aft - 0.12], 17, 5.2, 1, { r0: 0.1, sp: 1.9, soft: 0.1 }),
  sN: volume(FX, [17.4, 1.2, 0], [0, 0, aft - 0.06], 17, 4.6, 2, { r0: 0.12, sp: 1.9, soft: 0.1 }), sB: volume(FX, [-9.5, 1.5, 0], [0, 0, aft - 0.1], 19, 5.5, 1, { r0: 0.12, sp: 1.9, soft: 0.1 }),
  tL: volume(FX, [0, 0.4, -3.8], [0, 0, aft - 0.1], 13, 4.6, 2, { r0: 0.16, sp: 1.6, soft: 0.1 }), tR: volume(FX, [0, 0.4, 3.8], [0, 0, aft - 0.1], 13, 4.6, 2, { r0: 0.16, sp: 1.6, soft: 0.1 }),
  fL: volume(FX, [6.4, 1.1, -5.75], [0, 0, aft - 0.35], 6.6, 3.4, 0, { r0: 0.3, sp: 1.3 }), fR: volume(FX, [6.4, 1.1, 5.75], [0, 0, aft - 0.35], 6.6, 3.4, 0, { r0: 0.3, sp: 1.3 }),
  kL: volume(FX, [4.2, 2.1, -5.75], [0, 0, aft - 0.75], 26, 9, 1, { r0: 0.16, sp: 0.8, soft: 0.15 }), kR: volume(FX, [4.2, 2.1, 5.75], [0, 0, aft - 0.75], 26, 9, 1, { r0: 0.16, sp: 0.8, soft: 0.15 }),
};
function placeFx(o, R, t, show) {
  const g = smooth(o.gs, 4, 60), k = show ? 1 : 0, N = q => o['N' + q] > 2500 ? 1 : 0, f = o.fire || 0, fl = f && (N('nacL') || (R && R.c.gear === 'left')), fr = f && (N('nacR') || (R && R.c.gear === 'right'));
  VX.sL.set(k * N('nacL') * g); VX.sR.set(k * N('nacR') * g); VX.sN.set(k * (S.gear === 'skew' ? (o.cN > 0.02 ? 1 : 0) : N('noseB')) * g * 0.75); VX.sB.set(k * Math.max(N('belly'), N('tailB')) * g);
  VX.fL.set(k * (fl ? f : 0)); VX.fR.set(k * (fr ? f : 0)); VX.kL.set(k * (fl ? f * 0.9 : 0)); VX.kR.set(k * (fr ? f * 0.9 : 0));
  // Reifenrauch beim Aufsetzen
  const td = R && R.td[0], a = td ? t - td.t : -1, w = a > 0 && a < 1.5 ? smooth(a, 0, 0.12) * (1 - smooth(a, 0.5, 1.5)) : 0; VX.tL.set(k * w * (o.cL > 0.02 || AG.GEAR[S.gear].l ? 0.6 : 0)); VX.tR.set(k * w * (o.cR > 0.02 || AG.GEAR[S.gear].r ? 0.6 : 0));
  const M = show && o.gs > 6 ? metalOf(o) : []; flashL.intensity = (M.length ? 2.2 + Math.sin(t * 47) : 0) + f * (4 + Math.sin(t * 23)); const p = M.length ? M[0][1] : [5.6, 0.9, S.gear === 'right' ? 5.75 : -5.75]; flashL.position.copy(acPt(p[0], p[1] + 0.5, p[2] * 1.12)); flashL.position.y = Math.max(0.5, flashL.position.y);
}

/* ---------- Licht von unten für die Sicht auf den Bauch ---------- */
const FILL = new T.DirectionalLight(0xdfe9ff, 0); FILL.position.set(0.3, -1, 0.5); scene.add(FILL, FILL.target);

/* ---------- Notrutschen: Schläuche und Bahn von der Schwelle bis auf den Boden ---------- */
const SLM = { tube: mS(0xd9dcdf, { roughness: 0.6 }), bed: mS(0x9aa1a8, { roughness: 0.55, side: T.DoubleSide }) }, SLG = group(scene), SLIDE = [];
const SLEN = 6.1;                                                              // Länge der Rutsche (m), Lehrwert für 34° bei 3,4 m Schwelle
for (const d of DOOR) for (const sd of [-1, 1]) {
  const g = group(SLG), L = SLEN, tb = new T.CylinderGeometry(0.19, 0.19, L, 14, 1); tb.rotateZ(Math.PI / 2); tb.translate(L / 2, 0, 0);
  const w = d.n === 1 || d.n === 4 ? 0.62 : 0.5; for (const s of [-1, 1]) for (const y of [-0.12, 0.16]) { const m = new T.Mesh(tb, SLM.tube); m.position.set(0, y, s * w); m.castShadow = true; g.add(m); for (const x of [0, L]) { const e = new T.Mesh(new T.SphereGeometry(0.19, 14, 10), SLM.tube); e.position.set(x, y, s * w); g.add(e); } }
  const b = new T.Mesh(new T.BoxGeometry(L, 0.05, 2 * w), SLM.bed); b.position.set(L / 2, -0.05, 0); b.receiveShadow = true; g.add(b); for (const x of [0.05, L - 0.05]) { const q = new T.Mesh(new T.CylinderGeometry(0.17, 0.17, 2 * w, 12), SLM.tube); q.rotation.x = Math.PI / 2; q.position.set(x, -0.1, 0); g.add(q); }
  SLIDE.push({ d, sd, g });
}
// Winkel der Rutsche und Höhe der Schwelle für den Stand o; ang < 20° flach, > 45° steil
const sillAt = (d, sd, o) => AG.hp([d.x, d.y, 1.95 * sd], o.h, o.th, o.ph);
const slideAng = h => Math.asin(clamp((h - 0.1) / SLEN, 0, 1)) / DEG;
function placeSlides(o, use) {
  SLG.visible = !!use; if (!use) return; craft.updateMatrixWorld(true);
  for (const s of SLIDE) { const on = use(s.d, s.sd); s.g.visible = on; if (!on) continue; const p = acPt(s.d.x, s.d.y - 0.1, 2.02 * s.sd), a = Math.asin(clamp((p.y - 0.2) / SLEN, 0, 0.99)); s.g.position.copy(p); s.g.rotation.order = 'YZX'; s.g.rotation.set(0, -o.psi - s.sd * Math.PI / 2, -a); }
}
function openDoors(use) { if (!A321) return; A321.ANIM.doors.forEach((q, i) => { const d = DOOR[i >> 1], sd = q.side > 0 ? -1 : 1, k = use && use(d, sd) ? 1 : 0; q.g.position.set(-(q.w + 0.12) * k, 0.05 * k, q.side * 0.3 * k); }); }

/* ---------- Löschfahrzeuge: warten neben der Piste, fahren nach dem Aufsetzen hinterher ---------- */
const TRK = [1, 2].map(n => { const t = FIRE.mkTruck(n); t.g.rotation.order = 'YZX'; return t; });
function placeTrucks(o, R, t, mode) {
  TRK.forEach((k, i) => {
    k.g.visible = mode > 0; if (!mode) return; let x, z, yaw = 0, on = true; const s = i ? 1 : -1, zp = s * (i ? 41 : 44);
    if (mode === 2) { x = o.x + (i ? 37 : 41); z = o.z + s * (i ? 19 : 17); yaw = s > 0 ? 2.75 : -2.75; }
    else { const x0 = 900 + i * 260, st = R.stop - 46 + i * 30, td = R.td[0], t0 = td ? td.t + (i ? 9 : 6) : 1e9, u = Math.max(0, t - t0), D = Math.max(0, st - x0), acc = 1.7, vm = 25, ta = vm / acc, da = acc * ta * ta / 2; let d = u < ta ? acc * u * u / 2 : da + vm * (u - ta); const b = 90; if (d > D - b) { const e = d - (D - b); d = D - b * Math.exp(-e / b); } x = x0 + Math.max(0, Math.min(D, d)); z = zp - s * 15 * smooth(x, D * 0.55 + x0, st) * (D > 60 ? 1 : 0); }
    k.g.position.set(x, 0.04, z); k.g.rotation.y = yaw; k.wheels.forEach(w => { w.rotation.z = -x / 0.72; }); FIRE.blink(k, performance.now() / 1000, i, on);
  });
}
