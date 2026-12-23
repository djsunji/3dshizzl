// Zeichen im Bild: Achsen der drei Bewegungen, Ebene der Nabe und Bahn der Blattspitzen, Nacheilung, Kräfte am Blatt, Schwerpunkt des Rotors, Schilder an den Teilen.
const basicM = (c, op, o) => new T.MeshBasicMaterial(Object.assign({ color: lin(c), transparent: true, opacity: op === undefined ? 1 : op, depthWrite: false, side: T.DoubleSide, toneMapped: false }, o));
const FARB = { flap: '#2f8bff', lag: '#ff8a1f', pitch: '#22c065', cone: '#8fc2ff', cf: '#c084fc', res: '#ffd23d' };
const NG = group(scene);                                                             // liegt in der Nabe, y = Welle
const still = o => { o.traverse(m => { m.raycast = () => {}; m.castShadow = false; }); return o; };
/* ---------- Achsen und Doppelpfeile ---------- */
function achse(parent, p, dir, L, r, c) { const g = group(parent, p), ma = basicM(c, 0.95, { depthTest: false }), m = mesh(new T.CylinderGeometry(r, r, L, 10), ma, g); if (dir === 'x') m.rotation.z = PI / 2; if (dir === 'z') m.rotation.x = PI / 2; m.renderOrder = 7; g.userData.ma = ma; return still(g); }
// Bogen mit zwei Spitzen um die Achse: plane 'xy' (Schlagen), 'xz' (Schwenken), 'yz' (Verstellen)
function bogen(parent, p, R, a, r, plane, c) {
  const g = group(parent, p), q = group(g), ma = basicM(c, 0.95, { depthTest: false }), t = mesh(new T.TorusGeometry(R, r, 8, 40, 2 * a), ma, q); t.rotation.z = -a; for (const s of [-1, 1]) { const k = mesh(new T.ConeGeometry(r * 3.4, r * 9, 14), ma, q); k.position.set(R * Math.cos(a), s * R * Math.sin(a), 0); k.rotation.z = s > 0 ? a : PI - a; }
  if (plane === 'xz') q.rotation.x = PI / 2; if (plane === 'yz') { q.rotation.y = PI / 2; } q.children.forEach(m => { m.renderOrder = 7; }); g.userData.ma = ma; return still(g);
}
function achsenFuer(o) {
  if (o.ax) return o.ax; const s = o.G.s, r = 0.009 * s / 0.5, R = o.ref, A = o.ax = { flap: [], lag: [], pitch: [] };
  const hub = o.k === 'r44' ? o.K.hubSpin : R.hub, y0 = o.k === 'h300' || o.k === 'r44' ? 0 : 0;
  A.flap.push(achse(hub, [o.k === 'r44' ? 0 : R.xf, o.k === 'r44' ? 0.055 : y0, 0], 'z', s * 0.62, r, FARB.flap), bogen(hub, [0, 0, 0], s * 1.85, 0.17, r, 'xy', FARB.flap));
  if (o.k === 'r44') A.flap.push(achse(o.K.hubTeeter, [0.17, -0.005, 0], 'z', s * 0.4, r * 0.7, FARB.cone));
  if (R.lag) { const lp = o.k === 'h300' ? R.pitch : R.hub, lx = o.k === 'h300' ? R.xl - R.xf : R.xl; A.lag.push(achse(lp, [lx, 0, 0], 'y', s * 0.55, r, FARB.lag), bogen(hub, [0, 0, 0], s * 2.05, 0.17, r, 'xz', FARB.lag)); }
  A.pitch.push(achse(R.flap, [s * 0.95, 0, 0], 'x', s * 2.1, r * 0.8, FARB.pitch), bogen(R.flap, [s * 1.3, 0, 0], s * 0.26, 1.15, r, 'yz', FARB.pitch));
  return A;
}
/* ---------- Ebene der Nabe, Bahn der Blattspitzen ---------- */
const NR = 96, EB = tubes(1.8), BAHN = tubes(4), FL_GEO = new T.BufferGeometry(), FLA = mesh(FL_GEO, basicM('#ffffff', 0.2, { vertexColors: true }), NG); FL_GEO.setAttribute('position', new T.BufferAttribute(new Float32Array((NR + 2) * 3), 3)); FL_GEO.setAttribute('color', new T.BufferAttribute(new Float32Array((NR + 2) * 3), 3)); { const I = []; for (let i = 0; i < NR; i++) I.push(0, i + 1, i + 2); FL_GEO.setIndex(I); }
FLA.frustumCulled = false; FLA.renderOrder = 4; BAHN.renderOrder = 6; EB.renderOrder = 5; NG.add(EB, BAHN); still(NG);
let ebR = 0; const TIPS = [...Array(NR)].map(() => V(0, 0, 0)), CT = [lin('#2f8bff'), lin('#ffffff'), lin('#ff7a1a')], _cc = new T.Color();
const hoehe = (u, out) => u < 0 ? out.copy(CT[1]).lerp(CT[0], Math.min(1, -u)) : out.copy(CT[1]).lerp(CT[2], Math.min(1, u));
function ringe(R, b0, A, B) {
  if (ebR !== R) { ebR = R; tubeGeo([{ p: [...Array(NR)].map((_, i) => V(Math.cos(i / NR * TAU) * R, 0, Math.sin(i / NR * TAU) * R)), c: '#ffffff', a: 0.85, dash: 48, closed: true }], EB.geometry); }
  const P = FL_GEO.attributes.position, C2 = FL_GEO.attributes.color, amp = Math.max(0.02, Math.hypot(A, B)), L = []; P.setXYZ(0, 0, 0, 0); C2.setXYZ(0, 1, 1, 1);
  for (let i = 0; i <= NR; i++) { const a = i / NR * TAU, c = Math.cos(a), s = Math.sin(a), d = A * c + B * s, b = b0 + d, x = R * Math.cos(b); hoehe(d / amp, _cc); if (i < NR) TIPS[i].set(c * x, R * Math.sin(b), s * x); P.setXYZ(i + 1, c * x, R * Math.sin(b), s * x); C2.setXYZ(i + 1, _cc.r, _cc.g, _cc.b); }
  P.needsUpdate = C2.needsUpdate = true;
  const n = 24; for (let k = 0; k < n; k++) { const i0 = k * NR / n, m = i0 + NR / n / 2, a = m / NR * TAU, d = (A * Math.cos(a) + B * Math.sin(a)) / amp; hoehe(d, _cc); L.push({ p: [...Array(NR / n + 1)].map((_, j) => TIPS[(i0 + j) % NR]), c: _cc.clone().convertLinearToSRGB(), a: 1 }); }
  tubeGeo(L, BAHN.geometry);
}
/* ---------- Nacheilung: wo der Einstellwinkel am grössten ist und wo das Blatt am höchsten steht ---------- */
const PG = group(NG), PB = { pitch: mesh(new T.SphereGeometry(0.16, 20, 14), basicM(FARB.pitch), PG), flap: mesh(new T.SphereGeometry(0.16, 20, 14), basicM('#ff7a1a'), PG) }, PA = tubes(5); PG.add(PA); PA.renderOrder = 6; for (const k in PB) PB[k].renderOrder = 8; const PMID = V(0, 0, 0);
const azV = (H, p, r, y) => V(-Math.cos(p) * r, y || 0, H.dir * Math.sin(p) * r);
function phase(H, R, pp, pf, b0, amp) {
  const d = ((pf - pp) % TAU + TAU) % TAU, r = R * 0.72, P = [...Array(33)].map((_, i) => azV(H, pp + d * i / 32, r, r * Math.sin(b0)));
  tubeGeo([{ p: P, c: FARB.pitch, a: 1 }], PA.geometry); PB.pitch.position.copy(azV(H, pp, R, R * Math.sin(b0))); PB.flap.position.copy(azV(H, pf, R, R * Math.sin(b0 + amp))); PMID.copy(P[16]); PG.userData.d = d; const k = H.R / 5; PB.pitch.scale.setScalar(k); PB.flap.scale.setScalar(k);
}
/* ---------- Kräfte an Blatt 1 ---------- */
const KF = { L: arrow('#2f8bff', 0.05), C: arrow(FARB.cf, 0.05), S: arrow(FARB.res, 0.05) }, KE = { L: V(0, 0, 0), C: V(0, 0, 0), S: V(0, 0, 0) }, KG = group(scene);
for (const k in KF) { KG.add(KF[k]); const b = basicM(['#2f8bff', FARB.cf, FARB.res][['L', 'C', 'S'].indexOf(k)], 1, { depthTest: false }); KF[k].traverse(o => { if (o.material) o.material = b; o.renderOrder = 8; o.raycast = () => {}; }); }
function kraefte(o, p, dx, dz, b, g, nr) {
  const r = 0.72 * o.H.R, up = welle(o, _k1), c = nabe(o, _k2), d = _k3.set(dx, 0, dz).transformDirection(NG.matrixWorld), a = _k4.copy(c).addScaledVector(d, r * Math.cos(b)).addScaledVector(up, r * Math.sin(b)), q = o.H.R / 5, Lh = 0.95 * q * Math.max(0.01, g), Lc = Lh / Math.tan(Math.max(0.025, b));
  const cl = Math.min(Lc, 2.6 * q), f = cl / Lc; KF.L.set(a, up, Lh * 1.6); KE.L.copy(a).addScaledVector(up, Lh * 1.6); KF.C.set(a, d, 2.5 * q * Math.max(0.35, nr * nr)); KE.C.copy(a).addScaledVector(d, 2.5 * q * Math.max(0.35, nr * nr)); const u = d.clone().multiplyScalar(Math.cos(b)).addScaledVector(up, Math.sin(b)); KF.S.set(a, u, 2.7 * q * Math.max(0.35, nr * nr)); KE.S.copy(a).addScaledVector(u, 2.7 * q * Math.max(0.35, nr * nr));
}
const _k1 = V(0, 0, 0), _k2 = V(0, 0, 0), _k3 = V(0, 0, 0), _k4 = V(0, 0, 0);
/* ---------- Schwerpunkt der Blätter bei der Bodenresonanz: Weg um die Nabe, zehnfach gezeichnet ---------- */
const CGP = mesh(new T.SphereGeometry(0.13, 20, 14), basicM('#ff3b6b', 1, { depthTest: false }), NG), CGL = tubes(3), CGS = []; NG.add(CGL); CGP.renderOrder = 9; CGL.renderOrder = 8; CGP.raycast = () => {};
function schwerpunkt(H, psi, z) { let x = 0, q = 0; for (let i = 0; i < H.N; i++) { const p = psi + i * TAU / H.N - z[i]; x -= Math.cos(p) / H.N; q += H.dir * Math.sin(p) / H.N; } const k = 0.5 * H.R * 10; CGP.position.set(clamp(x * k, -4, 4), 0.25, clamp(q * k, -4, 4)); CGS.push(CGP.position.clone()); if (CGS.length > 70) CGS.shift(); CGL.visible = CGS.length > 2; if (CGL.visible) tubeGeo([{ p: CGS, c: '#ff3b6b', a: 0.05, a1: 1 }], CGL.geometry); }
/* ---------- Fahrtrichtung ---------- */
const FAHRT = arrow('#7fd0ff', 0.12); scene.add(FAHRT); { const b = basicM('#39b6ff'); FAHRT.traverse(o => { if (o.material) o.material = b; o.raycast = () => {}; }); }
/* ---------- Teststände für den Vergleich ---------- */
const STAND = {}; function standFuer(k, h) { if (STAND[k]) return STAND[k]; const b = bau(), g = group(scene); b.zyl('#3a424c', 0, 0, 0, 0.17, h - 0.72, 28).zyl('#59636f', 0, 0, 0, 0.42, 0.06, 36).zyl('#c9ced4', 0, h - 0.76, 0, 0.21, 0.05, 28); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; b.stab('#4a545f', [Math.cos(a) * 0.4, 0.05, Math.sin(a) * 0.4], [Math.cos(a) * 0.15, 0.7, Math.sin(a) * 0.15], 0.025); } b.fertig(g, MMET); return (STAND[k] = g); }

/* ---------- Schilder ---------- */
const motOn = k => S.mode === 'move' && (S.mot === k || S.mot === 'all' || S.mot === 'cor' && k !== 'pitch');
const nah = () => !S.cmp && ['head', 'side', 'top', 'blade'].includes(S.view), weit = () => !S.cmp && ['disc', 'heli'].includes(S.view);
const WP = V(0, 0, 0), ngP = (v, out) => NG.localToWorld((out || V(0, 0, 0)).copy(v)), kopf = () => KOPFE[S.head];
// [Name, Zusatz, Gruppe, Ort, Richtung des Schilds]
const TEILE = {
  h300: [['Flapping hinge', 'horizontal bolt', 'flap', [0, 0, 0.06]], ['Lead-lag hinge', 'vertical bolt', 'lag', [0, 0.06, 0]], ['Feathering bearing', '', 'pitch', [0.09, 0.05, 0]], ['Lag damper', 'brakes the lead-lag motion', 'pitch', [0.1, 0.02, 0.09]], ['Pitch horn', '', 'pitch', [0.05, -0.01, -0.1]], ['Swashplate', '', 'sw', [0.1, 0, 0]]],
  r44: [['Teeter hinge', 'both blades rock together', 'hub', [0, 0.055, 0.12]], ['Coning hinge', 'one for each blade', 'flap', [0, 0, 0.12]], ['Feathering bearing', 'inside the boot', 'pitch', [0.2, 0.05, 0]], ['Pitch horn', '', 'pitch', [0.02, 0, -0.205], 'unten'], ['Swashplate', '', 'sw', [0.1, 0, 0]]],
  h125: [['Flexible star', 'glass fibre arm bends for flapping', 'hub', [0.33, 0.03, 0]], ['Spherical bearing', 'rubber and steel in layers', 'pitch', [0, 0.05, 0]], ['Frequency adapter', 'elastic, with damping', 'pitch', [0.455, 0.07, 0.07]], ['Blade sleeves', 'two plates', 'pitch', [0.25, 0.07, -0.05]], ['Pitch horn', '', 'pitch', [0.13, -0.02, 0.215]], ['Swashplate', '', 'sw', [0.1, 0, 0]]],
  h145: [['Flexbeam', 'bends and twists', 'neck', [0.62, 0.02, 0], 'unten'], ['Control cuff', 'stiff sleeve, turns the blade', 'pitch', [0.45, 0.07, 0]], ['Elastomeric damper', '', 'flap', [0.09, 0.11, 0], 'hoch'], ['Hub-shaft', 'one piece of titanium', 'hub', [0.12, 0.04, 0]], ['Swashplate', '', 'sw', [0.15, 0, 0]]],
  uh60: [['Elastomeric bearing', 'flap, lag and feather in one part', 'flap', [-0.02, 0.1, 0]], ['Lag damper', 'hydraulic', 'dampU', [0, 0, 0], 'links'], ['Pitch horn', '', 'pitch', [0.17, -0.02, -0.245]], ['Spindle', '', 'pitch', [0.3, 0.07, 0], 'rechts'], ['Bifilar absorber', 'against vibration', 'bif', [0, 0.22, 0]], ['Swashplate', '', 'sw', [0.22, 0, 0]]],
};
const teilG = (o, k) => k === 'sw' ? (o.K.swTilt || o.K.swStat || (o.K.MOV && o.K.MOV.swR) || o.K.SW.tilt) : k === 'neck' ? o.K.SPIN.blades[0].spin : k === 'bif' ? o.K.SPIN.bif : k === 'dampU' ? o.K.SPIN.damp[0][0] : o.ref[k];
// Die Schilder der Teile stehen neben dem Teil, eine kurze Linie zeigt darauf (hoch, rechts, unten, links)
for (const k in TEILE) TEILE[k].forEach(([n, s, g, p, w], i) => { label(n, s, ['#1d6fe0', '#0f9d6b', '#7c3aed', '#e8590c', '#d6246e', '#8796ab'][i], () => { const x = teilG(KOPFE[k], g); return x.localToWorld(WP.set(...p)); }, () => S.head === k && KOPFE[k] && nah() && !(S.axes && !S.les), 3).d.classList.add('teil', w || ['hoch', 'rechts', 'unten', 'links', 'rechts', 'links'][i]); });
label('Flapping', 'up and down', FARB.flap, () => { const o = kopf(), a = rotOf(o.H, W0.psi, 0); return o.ref.hub.localToWorld(WP.set(o.G.s * 1.85 * Math.cos(0.2), -o.G.s * 1.85 * 0.3, 0)); }, () => S.axes && nah() && kopf() && motOn('flap'), 1);
label('Lead-lag', 'forwards and backwards', FARB.lag, () => { const o = kopf(); return o.ref.hub.localToWorld(WP.set(o.G.s * 2.05, 0, -o.H.dir * o.G.s * 0.4)); }, () => S.axes && nah() && kopf() && kopf().ref.lag && motOn('lag'), 1);
label('Feathering', 'about the long axis', FARB.pitch, () => { const o = kopf(); return o.ref.flap.localToWorld(WP.set(o.G.s * 1.3, o.G.s * 0.27, 0)); }, () => S.axes && nah() && kopf() && motOn('pitch'), 1);
label('Tip path', 'where the blade tips really go', '#ff7a1a', () => ngP(TIPS[62], WP), () => S.rings && weit(), 4);
label('Hub plane', 'square to the mast', '#8796ab', () => ngP(V(-ebR * 0.5, 0, -ebR * 0.866), WP), () => S.rings && weit(), 5);
label('Pitch highest', '', FARB.pitch, () => ngP(PB.pitch.position, WP), () => PG.visible && weit(), 1);
label('Blade highest', '', '#ff7a1a', () => ngP(PB.flap.position, WP), () => PG.visible && weit(), 1);
const lbP = label('Phase lag', '', FARB.pitch, () => ngP(PMID, WP), () => PG.visible && weit(), 2);
label('Advancing side', 'rotation plus airspeed', '#e0364b', () => ngP(azV(HX(), PI / 2, HX().R * 0.95, 0), WP), () => S.mode === 'cruise' && weit() && S.kt > 5, 2);
label('Retreating side', 'rotation minus airspeed', '#2f8bff', () => ngP(azV(HX(), -PI / 2, HX().R * 0.95, 0), WP), () => S.mode === 'cruise' && weit() && S.kt > 5, 2);
label('Lift', '', '#2f8bff', () => WP.copy(KE.L), () => KG.visible, 1); label('Centrifugal force', 'many times larger, drawn short', FARB.cf, () => WP.copy(KE.C), () => KG.visible, 1); label('Resultant', 'along the blade', '#d99a00', () => WP.copy(KE.S), () => KG.visible, 2);
label('Rotor centre of gravity', 'offset drawn ×10', '#ff3b6b', () => ngP(CGP.position, WP), () => CGP.visible, 1).d.classList.add('teil', 'hoch');
for (const k of KEYS_H) label(HD[k].k, HD[k].kurz, '#1d6fe0', () => KOPFE[k] ? nabe(KOPFE[k], WP).setY(WP.y + 0.1) : WP.set(0, -99, 0), () => S.cmp && !S.solo && !!KOPFE[k], 0).d.classList.add('teil', 'hoch');
