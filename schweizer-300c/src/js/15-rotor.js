/* Schweizer 300C, Teil 15: Hauptrotor (drei Blätter, voll gelenkig), Taumelscheibe, Mast, Heckrotor, Luftstrom.
   Drehrichtung: von oben gesehen im Gegenuhrzeigersinn. al = Winkel eines Blatts ab der Nase, positiv nach links. */
const P_MAST = part('mast', 'rotor'), P_HUB = part('rotor-hub', 'rotor'), P_BLADES = part('blades', 'rotor'), P_HINGE = part('hinges', 'rotor'), P_LAG = part('lag-dampers', 'rotor'), P_SWASH = part('swashplate', 'rotor'), P_PLINK = part('pitch-links', 'rotor');
const HUBY = H3.hubY, FLAPR = 0.06, LAGR = 0.235, LEAD = 40 * D2R, SWY = 2.385, SWR = 0.13;
const rotorSpin = new T.Group(), swTilt = new T.Group(), swRot = new T.Group(), swSlide = new T.Group();
const BL = [];                                            // je Blatt: Gruppen der drei Gelenke
(function () {
  /* feststehender Mast mit der drehenden Welle darin */
  P_MAST.g.add(mesh(revolve([[0.034, 1.36], [0.075, 1.36], [0.062, 1.44], [0.05, 1.55], [0.05, 2.30], [0.034, 2.30]], { seg: 24 }), MAT.frame));
  P_MAST.g.add(mesh(revolve([[0.05, 1.93], [0.066, 1.94], [0.066, 2.0], [0.05, 2.01]], { seg: 24 }), MAT.frame));
  /* Nabe */
  P_HUB.g.add(rotorSpin); rotorSpin.position.y = HUBY;
  rotorSpin.add(mesh(revolve([[0, -0.36], [0.03, -0.36], [0.03, -0.06], [0.052, -0.05], [0.052, 0.05], [0.03, 0.062], [0.024, 0.10], [0, 0.10]], { seg: 24 }), MAT.hub));
  const eye = mesh(new T.TorusGeometry(0.017, 0.0045, 8, 18), MAT.steel, 0, 0.118, 0); rotorSpin.add(eye);           // Hebeöse
  for (let i = 0; i < 3; i++) {
    const az = new T.Group(); az.rotation.y = i * TAU / 3; rotorSpin.add(az);
    az.add(box(0.05, 0.07, 0.024, MAT.hub, 0.045, 0, 0.034), box(0.05, 0.07, 0.024, MAT.hub, 0.045, 0, -0.034));                     // Gabel für das Schlaggelenk
    /* jedes Gelenk ist eine eigene Gruppe; dieselben Gruppen gibt es in jedem Bauteil, damit sich die Teile einzeln ausblenden lassen */
    BL.push({ az: az, chains: [] });
  }
})();
/* Kette Schlaggelenk → Blattlager → Schwenkgelenk für Blatt i im Bauteil p */
function chain(p, i) {
  const top = new T.Group(); top.position.y = HUBY; p.g.add(top); const az = new T.Group(); az.rotation.y = i * TAU / 3; top.add(az);
  const fl = new T.Group(); fl.position.x = FLAPR; az.add(fl); const pi = new T.Group(); fl.add(pi); const lg = new T.Group(); lg.position.x = LAGR - FLAPR; pi.add(lg);
  const c = { top: top, flap: fl, pitch: pi, lag: lg }; BL[i].chains.push(c); return c;
}
const BLADEB = [];                                        // Blattnetze (Durchbiegung über Formziele)
(function () {
  const r0 = 0.40, R = H3.R, F = foil(9), N = 22, rings = [], bend = [];
  for (let i = 0; i <= N; i++) {
    const r = lerp(r0, R, i / N), tw = -(H3.twist) * D2R * (0.75 - r / R), c = H3.chord, k = r < 0.62 ? sstep(r0 - 0.06, 0.62, r) : 1, ch = lerp(0.115, c, k);
    rings.push(F.map(f => { const z = (f[0] - 0.25) * ch, y = f[1] * ch * lerp(1.25, 1, k); return V(r - LAGR, y * Math.cos(tw) - z * Math.sin(tw), z * Math.cos(tw) + y * Math.sin(tw)); }));      // Nase nach -z (Drehrichtung)
  }
  const gB = loft(rings.slice(0, N), { capA: true, solid: true }), gT = loft(rings.slice(N - 1), { capB: true, solid: true });
  const addBend = g => { const p = g.attributes.position, d = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const u = clamp((p.getX(i) + LAGR - r0) / (R - r0), 0, 1); d[i * 3 + 1] = -0.30 * u * u; } g.morphAttributes.position = [new T.BufferAttribute(d, 3)]; g.morphTargetsRelative = true; };
  addBend(gB); addBend(gT);
  const ov = [0.40, 0.95].map(() => 0), dbl = loft([0.36, 0.42, 0.9, 0.98].map((r, k) => { const c = [0.10, 0.12, 0.10, 0.03][k], t = [0.013, 0.0145, 0.0135, 0.0125][k], tw = -(H3.twist) * D2R * (0.75 - r / R); return [[-0.35, t], [0.45, t * 0.8], [0.45, -t * 0.8], [-0.35, -t]].map(q => { const z = q[0] * c, y = q[1]; return V(r - LAGR, y - z * Math.sin(tw), z); }); }), { capA: true, capB: true, solid: true });
  for (let i = 0; i < 3; i++) {
    const h = chain(P_HINGE, i), b = chain(P_BLADES, i), d = chain(P_LAG, i);
    /* Schlaggelenk (waagrechter Bolzen), Blattwinkellager, Schwenkgelenk (senkrechter Bolzen) */
    h.flap.add(rod(V(0, 0, -0.056), V(0, 0, 0.056), 0.0125, MAT.steel, 14), rod(V(0, 0, 0.056), V(0, 0, 0.066), 0.018, MAT.steel, 6), box(0.05, 0.034, 0.042, MAT.hub, 0.012, 0, 0));
    h.pitch.add(mesh(revolve([[0, 0.03], [0.034, 0.03], [0.041, 0.04], [0.041, 0.13], [0.034, 0.14], [0, 0.14]], { axis: 'x', seg: 24 }), MAT.hub));
    h.pitch.add(box(0.028, 0.02, 0.09, MAT.hub, 0.05, -0.012, -0.055));                                          // Blattverstellhebel, zeigt in Drehrichtung nach vorn
    [1, -1].forEach(s => h.pitch.add(box(0.075, 0.014, 0.06, MAT.hub, LAGR - FLAPR - 0.005, s * 0.028, 0)));
    h.lag.add(rod(V(0, -0.046, 0), V(0, 0.046, 0), 0.0125, MAT.steel, 14), rod(V(0, 0.046, 0), V(0, 0.056, 0), 0.018, MAT.steel, 6));
    /* Blatt mit Wurzelbeschlag */
    b.lag.add(box(0.2, 0.034, 0.052, MAT.hub, 0.07, 0, 0));
    const mb = mesh(gB, MAT.blade), mt = mesh(gT, MAT.tip); [mb, mt].forEach(m => { m.userData.keep = true; m.updateMorphTargets(); b.lag.add(m); BLADEB.push(m); });
    b.lag.add(mesh(dbl, MAT.dark), box(0.18, 0.0015, 0.035, MAT.steel, 0.77 * R - LAGR, 0, 0.142));             // Trimmklappe an der Hinterkante
    /* Schwenkdämpfer hinter dem Blatt: vom Blattlager zum Wurzelbeschlag */
    d.pitch.add(rod(V(0.055, 0.0, 0.052), V(0.055, 0.0, 0.085), 0.009, MAT.steel, 8), rod(V(0.055, 0, 0.08), V(0.16, 0, 0.083), 0.0195, MAT.dark, 16), rod(V(0.16, 0, 0.083), V(0.235, 0, 0.07), 0.008, MAT.chrome, 8), box(0.02, 0.018, 0.055, MAT.hub, 0.235, 0, 0.045));
  }
})();

/* ---------- Taumelscheibe ---------- */
const LINKS = [];
let scis = null;
(function () {
  P_SWASH.g.add(swSlide); swSlide.position.y = SWY; swSlide.add(swTilt);
  swSlide.add(mesh(revolve([[0.051, -0.075], [0.06, -0.075], [0.06, 0.03], [0.051, 0.03]], { seg: 24 }), MAT.steel));
  swTilt.add(mesh(revolve([[0.062, -0.034], [0.098, -0.034], [0.108, -0.026], [0.108, -0.006], [0.062, -0.006]], { seg: 32 }), MAT.dark));                    // unterer, stehender Ring
  [0, 1, 2].forEach(k => { const a = PI + (k - 1) * 1.05; swTilt.add(rod(V(Math.cos(a) * 0.1, -0.02, Math.sin(a) * 0.1), V(Math.cos(a) * 0.14, -0.02, Math.sin(a) * 0.14), 0.009, MAT.steel, 8)); });
  swTilt.add(swRot);
  swRot.add(mesh(revolve([[0.062, -0.002], [0.106, -0.002], [0.106, 0.018], [0.09, 0.026], [0.062, 0.026]], { seg: 32 }), MAT.hub));                         // oberer, drehender Ring
  for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + LEAD; swRot.add(rod(V(Math.cos(a) * 0.09, 0.008, -Math.sin(a) * 0.09), V(Math.cos(a) * SWR, 0.008, -Math.sin(a) * SWR), 0.011, MAT.hub, 8)); }
  /* Faltenbälge auf dem Mast, wie beim Original schwarz */
  for (let i = 0; i < 7; i++) P_SWASH.g.add(mesh(revolve([[0.051, 2.17 + i * 0.018], [0.066, 2.179 + i * 0.018], [0.051, 2.188 + i * 0.018]], { seg: 22 }), MAT.boot));
  const mid = new T.Group(); mid.position.y = HUBY; P_SWASH.g.add(mid); for (let i = 0; i < 4; i++) mid.add(mesh(revolve([[0.03, -0.2 + i * 0.02], [0.046, -0.19 + i * 0.02], [0.03, -0.18 + i * 0.02]], { seg: 20 }), MAT.boot));
  for (let i = 0; i < 3; i++) { const m = new T.Group(); m.add(rod(V(0, 0, 0), V(0, 1, 0), 0.0068, MAT.steel, 10)); m.add(ball(0.0125, MAT.steel, 0, 0, 0, 10)); const e = ball(0.0125, MAT.steel, 0, 1, 0, 10); e.userData.keep = true; m.add(e); m.children.forEach(c => { c.userData.keep = true; }); P_PLINK.g.add(m); LINKS.push(m); }
  scis = new T.Group(); swRot.add(scis); scis.add(rod(V(-0.1, 0.01, 0), V(-0.135, 0.1, 0), 0.007, MAT.hub, 8), rod(V(-0.135, 0.1, 0), V(-0.05, 0.17, 0), 0.007, MAT.hub, 8));
})();
const ROT = { psi: 0, a: 0, b: 0, cone: 0, col: 0 };
const _la = new T.Vector3(), _lb = new T.Vector3(), _ld = new T.Vector3();
/* Stellt den Rotor: psi = Drehwinkel, a und b = Neigung der Scheibe nach vorn und rechts (rad), cone = Konus, col = Einstellwinkel bei 75 % (rad), droop 0 bis 1 = Durchhang, lagW = Schwenken (Bodenresonanz) */
function setRotor(psi, a, b, cone, col, droop, lagW, lagS) {
  rotorSpin.rotation.y = psi; swRot.rotation.y = psi;
  const cd = Math.cos(LEAD), sd = Math.sin(LEAD), A = -a * sd + b * cd, B = a * cd + b * sd, k = 0.73;
  swTilt.rotation.set(B * k * 1.0, 0, A * k * 1.0); const y0 = SWY + (col - 0.10) * 0.095; swSlide.position.y = y0;
  for (let i = 0; i < 3; i++) {
    const al = psi + i * TAU / 3, be = flapAt(al, cone, a, b), th = col + cyclicPitchAt(al, a, b), lag = lagS + lagW * Math.sin(al * 0.62 + i * 2.1);
    BL[i].chains.forEach(c => { c.top.rotation.y = psi; c.flap.rotation.z = be; c.pitch.rotation.x = th; c.lag.rotation.y = -lag; });
    /* Stange: unten am drehenden Ring, oben am Blattverstellhebel */
    const g = al + LEAD, sl = A * Math.cos(g) + B * Math.sin(g);
    _la.set(Math.cos(g) * SWR, y0 + 0.008 + sl * k * SWR, -Math.sin(g) * SWR);
    const hx = FLAPR + 0.05, hz = -0.095, hy = -0.012 * Math.cos(th) - hz * Math.sin(th) + 0.05 * be; const hr = Math.hypot(hx, hz), ha = al + Math.atan2(-hz, hx);
    _lb.set(Math.cos(ha) * hr, HUBY + hy, -Math.sin(ha) * hr); _ld.copy(_lb).sub(_la); const L = _ld.length(); LINKS[i].position.copy(_la); LINKS[i].quaternion.setFromUnitVectors(_Y, _ld.multiplyScalar(1 / L)); LINKS[i].children[0].scale.y = L; LINKS[i].children[0].position.y = L / 2; LINKS[i].children[2].position.y = L;
  }
  BLADEB.forEach(m => { m.morphTargetInfluences[0] = droop; });
}

/* ---------- Heckrotor links am Ende des Heckauslegers ---------- */
const P_TGEAR = part('tail-gearbox', 'tail'), P_TROT = part('tail-rotor', 'tail');
const tailSpin = new T.Group(), tailPitch = [], TRZ = -0.215, TRY = LINE.at(H3.tailX);
(function () {
  const x = H3.tailX;
  P_TGEAR.g.add(mesh(revolve([[0, -0.15], [0.04, -0.15], [0.055, -0.13], [0.055, 0.045], [0.035, 0.065], [0, 0.065]], { axis: 'z', seg: 22 }), MAT.kase, x, TRY, 0));
  P_TGEAR.g.add(rod(V(-4.5, boomY(-4.5), 0), V(x, TRY, 0), 0.05, MAT.kase, 20)); [0, 1, 2, 3].forEach(i => P_TGEAR.g.add(rod(V(-4.5, boomY(-4.5) + 0.052 * Math.cos(i * PI / 2 + 0.8), 0.052 * Math.sin(i * PI / 2 + 0.8)), V(-4.535, boomY(-4.53) + 0.052 * Math.cos(i * PI / 2 + 0.8), 0.052 * Math.sin(i * PI / 2 + 0.8)), 0.007, MAT.steel, 6)));
  tailSpin.position.set(x, TRY, TRZ); P_TROT.g.add(tailSpin);
  tailSpin.add(rod(V(0, 0, 0.09), V(0, 0, -0.045), 0.0145, MAT.steel, 14), box(0.05, 0.13, 0.034, MAT.dark, 0, 0, 0), mesh(revolve([[0, -0.075], [0.02, -0.075], [0.028, -0.06], [0.028, -0.045], [0, -0.045]], { axis: 'z', seg: 18 }), MAT.steel));
  const F = foil(8), N = 10, c = H3.chordT, r0 = 0.15, stripe = [MAT.red, MAT.shell];
  const sec = r => { const tw = H3.twistT * D2R * (0.75 - r / H3.RT); return F.map(f => { const u = (f[0] - 0.25) * c, t = f[1] * c * 0.93; return V(u * Math.cos(tw) - t * Math.sin(tw), r, t * Math.cos(tw) + u * Math.sin(tw)); }); };
  [0, 1].forEach(k => {
    const g = new T.Group(); g.rotation.z = k * PI; tailSpin.add(g); const p = new T.Group(); g.add(p); tailPitch.push(p);
    p.add(rod(V(0, 0.05, 0), V(0, 0.17, 0), 0.017, MAT.dark, 14), box(0.05, 0.02, 0.016, MAT.steel, 0.035, 0.075, -0.012));
    const cuts = [r0, 0.27, 0.36, 0.46, 0.56, H3.RT]; for (let i = 0; i < cuts.length - 1; i++) p.add(mesh(loft([sec(cuts[i]), sec(cuts[i + 1])], { capA: true, capB: true, solid: true }), [MAT.dark, MAT.red, MAT.shell, MAT.red, MAT.shell][i]));
  });
})();
function setTail(psi, pitch) { tailSpin.rotation.z = psi; tailPitch.forEach(p => { p.rotation.y = pitch; }); }

/* ---------- Drehende Scheiben (Unschärfe) und farbige Rotorscheibe mit der Blattanströmung ---------- */
const blurTex = canvasTex(512, 512, g => { const d = g.createRadialGradient(256, 256, 0, 256, 256, 256); d.addColorStop(0, 'rgba(40,46,54,0)'); d.addColorStop(0.1, 'rgba(40,46,54,.55)'); d.addColorStop(0.94, 'rgba(48,54,62,.42)'); d.addColorStop(0.95, 'rgba(236,206,70,.6)'); d.addColorStop(0.995, 'rgba(236,206,70,.5)'); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(0, 0, 512, 512); });
const blurM = new T.Mesh(new T.CircleGeometry(H3.R, 72), new T.MeshBasicMaterial({ map: blurTex, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide }));
blurM.rotation.x = -PI / 2; blurM.raycast = function () {}; blurM.renderOrder = 8; blurM.userData.cap = true; const blurG = new T.Group(); blurG.position.y = HUBY; blurG.add(blurM); P_BLADES.g.add(blurG);
const tblurM = new T.Mesh(new T.CircleGeometry(H3.RT, 40), new T.MeshBasicMaterial({ color: 0xb0524e, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide }));
tblurM.position.set(H3.tailX, TRY, TRZ); tblurM.raycast = function () {}; tblurM.renderOrder = 8; tblurM.userData.cap = true; P_TROT.g.add(tblurM);
const P_DISC = part('rotor-disc', 'rotor', { on: false });
const discCv = document.createElement('canvas'); discCv.width = discCv.height = 512; const discTx = new T.CanvasTexture(discCv); discTx.encoding = T.sRGBEncoding;
/* Die Scheibe ist ein flacher Kegel und folgt dem Konus der Blätter, damit sie genau in der Blattebene liegt */
const discGeo = new T.RingGeometry(0.001, H3.R, 96, 12), discR = []; { const p = discGeo.attributes.position; for (let i = 0; i < p.count; i++) discR.push(Math.hypot(p.getX(i), p.getY(i))); }
let discK = -1;
function coneDisc(k) { if (Math.abs(k - discK) < 0.0005) return; discK = k; const p = discGeo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.max(0, discR[i] - FLAPR) * Math.tan(k)); p.needsUpdate = true; }
const discM = new T.Mesh(discGeo, new T.MeshBasicMaterial({ map: discTx, transparent: true, opacity: 0.82, depthWrite: false, side: T.DoubleSide, toneMapped: false }));
discM.rotation.x = -PI / 2; discM.renderOrder = 9; discM.raycast = function () {}; const discG = new T.Group(); discG.position.y = HUBY; discG.add(discM); P_DISC.g.add(discG);
/* Farbe der Anströmung: blau langsam, grün, gelb, rot schnell; violett = Rückanströmung. Bild: oben = Nase, rechts = rechts. */
function discColor(kt) { if (kt < 0) return [112, 40, 150]; const t = clamp(kt / 480, 0, 1), S = [[0, [38, 60, 160]], [0.3, [42, 130, 220]], [0.55, [60, 190, 140]], [0.78, [240, 200, 60]], [1, [226, 62, 44]]]; for (let i = 1; i < S.length; i++) if (t <= S[i][0]) { const f = (t - S[i - 1][0]) / (S[i][0] - S[i - 1][0]); return S[i - 1][1].map((v, k) => lerp(v, S[i][1][k], f)); } return S[4][1]; }
function paintDisc(cv2, v, scale) {
  const g = cv2.getContext('2d'), W = cv2.width, id = g.createImageData(W, W), d = id.data, c = W / 2, R = c * (scale || 0.995);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const dx = (x + 0.5 - c) / R, dy = (c - y - 0.5) / R, r = Math.hypot(dx, dy); if (r > 1 || r < 0.012) continue; const q = discColor(bladeSpeed(r, 0, 0) + v * dx / r), i = (y * W + x) * 4; d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; d[i + 3] = 235; }
  g.putImageData(id, 0, 0);
}
let discV = -1; function setDisc(v) { v = Math.round(v); if (v === discV) return; discV = v; paintDisc(discCv, v); discTx.needsUpdate = true; }
setDisc(0);
/* CircleGeometry liegt in x-y, u nach +x (nach vorn): das Bild wird so gedreht, dass oben im Bild vorn ist */
discTx.center.set(0.5, 0.5); discTx.rotation = -PI / 2;

/* Luftstrom durch den Rotor: nach unten beim Schweben, von unten in der Autorotation */
const P_AIRFLOW = part('airflow', 'rotor', { on: false });
for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 10; i++) {
  const a = (i + ring * 0.5) / 10 * TAU, r = ring ? 3.2 : 1.9, c = Math.cos(a), s = Math.sin(a), on = () => E.nr > 0.3 && E.tw > 0.15;
  flow(rline([V(c * r * 1.12, 4.6, s * r * 1.12), V(c * r, HUBY, s * r), V(c * r * 0.93, 0.9, s * r * 0.93), V(c * (r + 0.6), 0.12, s * (r + 0.6)), V(c * (r + 2.6), 0.10, s * (r + 2.6))], 0.8, 8), { part: P_AIRFLOW, col: SYS.air, size: 0.02, gap: 0.42, v: 2.4, fix: true, on: () => on() && E.h < 3, rate: () => Math.min(1.3, E.tw) });
  flow([V(c * r * 1.12, 4.6, s * r * 1.12), V(c * r, HUBY, s * r), V(c * r * 0.86, 0, s * r * 0.86), V(c * r * 0.8, -4, s * r * 0.8)], { part: P_AIRFLOW, col: SYS.air, size: 0.02, gap: 0.42, v: 2.4, fix: true, on: () => on() && E.h >= 3, rate: () => E.auto && E.auto.t > AR.tFail + 1 ? -1 : Math.min(1.3, E.tw) });
}
