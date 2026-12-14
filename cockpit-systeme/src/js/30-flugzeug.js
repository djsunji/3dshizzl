// Das Flugzeug: Dejans E195-E2 mit Kabine und Cockpit (aus e195-e2, siehe druckkabine/src/e195-kabine-auszug.js).
// Neu dazu: Instrumentenbrett mit vier Querformat-Displays, Blendschutz mit Guidance panel, Mittelsockel mit zwei MCDUs,
// Steuersäulen; Luftdatensonden hervorgehoben, Avionik im Elektronikraum (ADIRU-Kästen) und Datenwege als laufende Punkte.
// E195-Koordinaten: P(X, y, z) mit X von der Nase nach hinten (m), y nach oben, z nach rechts.
let E;
try { E = window.makeE195Kabine(T, renderer); } catch (e) { console.error('E195', e); fail('The aircraft could not be built.'); throw e; }
const P = E.P, ACF = E.ROOT;
// Drehpunkt (Schwerpunkt) des Flugzeugs: ACP dreht und steht im Ursprung, ACF liegt darin versetzt
const CG = P(17.5, 3.6, 0);
const ACP = new T.Group(); scene.add(ACP); ACP.add(ACF); ACF.position.copy(CG).multiplyScalar(-1);
// Punkt im Flugzeug → Bild (solange ACP nicht gedreht ist)
const PW = (X, y, z) => P(X, y, z).sub(CG);
const toW = v => ACF.localToWorld(v.clone());
// Fahrwerk eingefahren, Klappen eingefahren
(function () {
  const R_ = Math.PI / 180;
  for (const s of E.surfs) s.piv.quaternion.identity();
  if (E.gearN) E.gearN.grp.rotation.z = 92 * R_;
  for (const m of E.gearM) { m.grp.rotation.x = m.sd * 88 * R_; m.grp.position.set(m.pv.x, m.pv.y - 0.3, m.pv.z - m.sd * 0.6); }
  for (const b of E.braces) b.visible = false;
})();
const SHOW = { skin: 1, surf: 1, doorP: 1, struct: 1, cabin: 1, interior: 1, cargo: 0, fc: 0, fuel: 0, hyd: 0, elec: 0, pneu: 0, ac: 0, oxy: 0, water: 0, fire: 0, gear: 1, lights: 0, nav: 1, apu: 0, doors: 0, eng: 1, dims: 0, glow: 0 };
for (const k in E.G) E.G[k].visible = !!SHOW[k];
E.G.struct.traverse(o => { if (o.isLineSegments) o.visible = false; });
ACF.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
// Altes Cockpit-Mobiliar weg (Brett, Blendschutz, Displays, Sockel, Overhead, Säulen); Boden und Sitze bleiben
{
  const bb = new T.Box3(), c = new T.Vector3(), xMin = E.P(4.05, 0, 0).x;
  E.G.cabin.updateMatrixWorld(true);
  const kill = [];
  E.G.cabin.traverse(o => {
    if (!o.isMesh || o === E.G.cabin) return;
    if (o.material === E.M.floor || o.material === E.M.seat2) return;
    bb.setFromObject(o); bb.getCenter(c); ACF.worldToLocal(c);
    if (c.x > xMin && c.y > 3.0) kill.push(o);
  });
  kill.forEach(o => { o.visible = false; });
}
const CKBULK = E.pickables.filter(o => o.userData.pid === 'bulk');
function cockpitOpen(on) { for (const o of CKBULK) o.visible = !on; }
// Haut
let skinOp = 1;
function setSkin(op) {
  if (Math.abs(op - skinOp) < 1e-3) return; skinOp = op;
  for (const m of E.skinMats) { m.transparent = op < 0.999; m.opacity = op; m.depthWrite = op >= 0.999; m.needsUpdate = true; }
  for (const m of E.decalMats) m.opacity = op;
  E.lineMat.opacity = 0.9 * Math.min(1, op * 2.5);
}

/* ---------- Bildschirme als Texturen ---------- */
function dispTex(w, h) { const t = canvasTex(w, h); t.t.anisotropy = 8; t.t.generateMipmaps = true; t.t.minFilter = T.LinearMipmapLinearFilter; return t; }
const SCR = { pfdL: dispTex(1040, 800), ndL: dispTex(1040, 800), mfdR: dispTex(1040, 800), pfdR: dispTex(1040, 800), gp: dispTex(1024, 160), mcduL: dispTex(480, 400), mcduR: dispTex(480, 400) };
const scrMat = t => new T.MeshBasicMaterial({ map: t.t, toneMapped: false });

/* ---------- Neues Cockpit ---------- */
// Feste Beschriftungen (Tastatur, Bedienteile, Overhead) werden auf Leinwände gezeichnet; KEYS merkt sich,
// wo auf einer Leinwand welche Taste liegt, damit sie im 3D-Bild anklickbar sind.
const CK = { keys: [] };
// Ebene so drehen, dass ihre Bildachsen u (rechts), v (oben) und die Normale n sind
function orient(o, u, v, n) { o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(u, v, n)); return o; }
// Abgerundetes Rechteck als flache Geometrie (für Gehäuse)
function rboxGeo(w, h, d, r) {
  const s = new T.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: Math.min(0.004, d / 4), bevelSize: Math.min(0.004, r / 2), bevelSegments: 2, curveSegments: 6 }); g.translate(0, 0, -d); return g;
}
const CKF = { lab: '600 {s}px "Barlow Condensed", Inter, sans-serif', key: '700 {s}px "Barlow Condensed", Inter, sans-serif' };
const ckFont = (k, s) => CKF[k].replace('{s}', s);
function ckRR(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
// Taste zeichnen; lit: Leuchtbalken grün
function ckKey(g, x, y, w, h, label, o) {
  o = o || {};
  const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, o.light ? '#5a6472' : '#3d4550'); gr.addColorStop(1, o.light ? '#3f4752' : '#272d35');
  g.fillStyle = gr; ckRR(g, x, y, w, h, Math.min(6, h / 4)); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 2; g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.10)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 4, y + 1.5); g.lineTo(x + w - 4, y + 1.5); g.stroke();
  if (label) {
    g.fillStyle = o.col || '#e9eef5'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const lines = String(label).split('\n'), fs = o.fs || Math.min(h * 0.42, 22);
    g.font = ckFont('key', fs);
    lines.forEach((l, i) => g.fillText(l, x + w / 2, y + h / 2 + (i - (lines.length - 1) / 2) * fs * 0.95));
    g.textBaseline = 'alphabetic';
  }
}
function ckScrew(g, x, y, r) { const gr = g.createRadialGradient(x - r / 3, y - r / 3, 0, x, y, r); gr.addColorStop(0, '#8a939f'); gr.addColorStop(1, '#3b424c'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#1b1f24'; g.lineWidth = r / 3; g.beginPath(); g.moveTo(x - r * 0.6, y); g.lineTo(x + r * 0.6, y); g.stroke(); }
// feine Struktur (Pulverlack) als wiederholtes Muster, einmal gerechnet
const NOISE = (function () {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), im = g.createImageData(128, 128), d = im.data; let s = 11;
  for (let i = 0; i < d.length; i += 4) { s = (s * 16807) % 2147483647; const v = s / 2147483647; d[i] = d[i + 1] = d[i + 2] = v > 0.5 ? 255 : 0; d[i + 3] = Math.abs(v - 0.5) * 22; }
  g.putImageData(im, 0, 0); return c;
})();
function ckPanelBg(g, w, h, base) {
  g.fillStyle = base || '#2a2f36'; g.fillRect(0, 0, w, h);
  g.fillStyle = g.createPattern(NOISE, 'repeat'); g.fillRect(0, 0, w, h);
}
function ckLab(g, s, x, y, sz, c, al) { g.fillStyle = c || '#d8dee6'; g.font = ckFont('lab', sz); g.textAlign = al || 'center'; g.fillText(s, x, y); }
const KNOB_TEX = {};
// Drehknopf von oben gezeichnet
function ckKnob(g, x, y, r, lab) {
  g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.arc(x + 2, y + 3, r, 0, TAU); g.fill();
  const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r); gr.addColorStop(0, '#6c7682'); gr.addColorStop(1, '#262c33');
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  g.strokeStyle = '#f2f5f8'; g.lineWidth = Math.max(2, r / 7); g.beginPath(); g.moveTo(x, y - r * 0.85); g.lineTo(x, y - r * 0.35); g.stroke();
  if (lab) ckLab(g, lab, x, y + r + 16, 14, '#cfd6df');
}
const ckMats = [];
function ckTexPlane(w, h, pxPerM, draw) {
  const T2 = canvasTex(Math.round(w * pxPerM), Math.round(h * pxPerM)); T2.t.anisotropy = 8;
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: T2.t, roughness: 0.7, metalness: 0.15 }));
  const redraw = () => { draw(T2.g, T2.c.width, T2.c.height); T2.t.needsUpdate = true; };
  redraw(); ckMats.push(redraw); m.userData.tex = T2; return m;
}
{
  const panelM = mStd('#2b3037', { roughness: 0.78, metalness: 0.1 }), bezelM = mStd('#14171b', { roughness: 0.45, metalness: 0.25 }), knobM = mStd('#3a414c', { roughness: 0.4, metalness: 0.35 });
  const glareM = mStd('#1b1e23', { roughness: 0.95, metalness: 0.02 }), metalM = mStd('#c9ced4', { metalness: 0.9, roughness: 0.28 }), blackM = mStd('#101317', { roughness: 0.55 });
  const U = V(0, 0, 1), UP = V(0, 1, 0), AFT = V(-1, 0, 0);
  // Instrumentenbrett, oben nach vorn geneigt
  const pnl = new T.Group(); pnl.position.copy(P(2.44, 3.38, 0)); pnl.rotation.z = -0.16; ACF.add(pnl); CK.panel = pnl;
  mesh(new T.BoxGeometry(0.12, 0.62, 1.68), panelM, pnl, [0.06, 0.3, 0]);
  // Frontplatte mit Fugen und Schrauben
  const face = ckTexPlane(1.68, 0.62, 900, (g, w, h) => {
    ckPanelBg(g, w, h, '#2b3037');
    g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 3;
    for (const z of [-0.39, -0.0, 0.39]) { const x = (z + 0.84) * 900; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    g.beginPath(); g.moveTo(0, h - 0.16 * 900); g.lineTo(w, h - 0.16 * 900); g.stroke();
    for (const z of [-0.8, -0.43, -0.35, 0.35, 0.43, 0.8]) for (const y of [0.02, 0.44, 0.58]) ckScrew(g, (z + 0.84) * 900, h - y * 900, 7);
    ckLab(g, 'LANDING GEAR', (0.3 + 0.84) * 900, h - 0.135 * 900, 22, '#d8dee6');
    ckLab(g, 'AUTO BRAKE', (0.56 + 0.84) * 900, h - 0.135 * 900, 22, '#d8dee6');
    ckLab(g, 'LO   MED   HI', (0.56 + 0.84) * 900, h - 0.03 * 900, 18, '#aab3be');
  });
  orient(face, U, UP, AFT).position.set(-0.0015, 0.3, 0); pnl.add(face);
  const DZ = [-0.58, -0.2, 0.2, 0.58], keys = ['pfdL', 'ndL', 'mfdR', 'pfdR'];
  CK.disp = {};
  const bezGeo = rboxGeo(0.372, 0.296, 0.02, 0.014);
  DZ.forEach((z, i) => {
    const b = mesh(bezGeo, bezelM, pnl); orient(b, U, UP, AFT).position.set(-0.016, 0.31, z);
    // Rahmen mit kleinen Tasten unten (Helligkeit, Anzeigewahl)
    const bf = ckTexPlane(0.372, 0.296, 1000, (g, w, h) => {
      g.fillStyle = '#16191e'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#05080c'; g.fillRect(18, 14, w - 36, h - 44);
      for (let k = 0; k < 5; k++) { g.fillStyle = '#2b3139'; ckRR(g, 70 + k * 52, h - 24, 36, 14, 4); g.fill(); }
      g.fillStyle = '#0c0f13'; g.beginPath(); g.arc(w - 30, h - 17, 6, 0, TAU); g.fill();
      ckKnob(g, 34, h - 17, 9);
    });
    bf.material.roughness = 0.5; orient(bf, U, UP, AFT).position.set(-0.0205, 0.31, z); pnl.add(bf);
    const d = mesh(new T.PlaneGeometry(0.33, 0.254), scrMat(SCR[keys[i]]), pnl, [-0.0225, 0.325, z], [0, -Math.PI / 2, 0]);
    d.userData.pick = { kind: 'disp', id: keys[i] };
    CK.disp[keys[i]] = d;
    // Glas: leichte Spiegelung
    const gl = mesh(new T.PlaneGeometry(0.33, 0.254), new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.06, roughness: 0.08, metalness: 1, depthWrite: false }), pnl, [-0.0235, 0.325, z], [0, -Math.PI / 2, 0]);
    gl.renderOrder = 2; gl.raycast = () => {};
  });
  // Fahrwerkshebel mit drei Lampen (unter dem rechten MFD)
  {
    const gb = mesh(new T.BoxGeometry(0.02, 0.12, 0.1), blackM, pnl, [-0.01, 0.075, 0.3]);
    const lights = []; for (const dz of [-0.025, 0, 0.025]) { const l = mesh(new T.BoxGeometry(0.006, 0.014, 0.018), new T.MeshStandardMaterial({ color: lin('#1d2a1f'), emissive: lin('#000000'), roughness: 0.3 }), pnl, [-0.021, 0.115, 0.3 + dz]); lights.push(l); }
    const lv = new T.Group(); lv.position.set(-0.02, 0.07, 0.3); pnl.add(lv);
    mesh(new T.CylinderGeometry(0.004, 0.004, 0.06, 8), metalM, lv, [-0.03, 0, 0], [0, 0, Math.PI / 2]);
    const wheel = mesh(new T.CylinderGeometry(0.016, 0.016, 0.012, 20), mStd('#e9ecef', { roughness: 0.4 }), lv, [-0.062, 0, 0], [0, 0, Math.PI / 2]);
    CK.gear = { lv, lights }; void gb; void wheel;
    // Autobrake-Knopf
    mesh(new T.CylinderGeometry(0.012, 0.014, 0.014, 18), knobM, pnl, [-0.008, 0.075, 0.56], [0, 0, Math.PI / 2]);
  }
  // Blendschutz: abgerundete Kante, matt; Guidance panel in der Mitte, EFIS-Bedienteile links und rechts
  const gs = new T.Group(); gs.position.copy(P(2.36, 3.98, 0)); ACF.add(gs); CK.gs = gs;
  {
    const pr = new T.Shape(); pr.moveTo(0.3, 0.0); pr.lineTo(0.3, 0.06); pr.lineTo(-0.1, 0.066); pr.quadraticCurveTo(-0.17, 0.066, -0.17, 0.02); pr.lineTo(-0.17, -0.1); pr.lineTo(-0.11, -0.1); pr.lineTo(-0.11, 0.0); pr.closePath();
    const gg = new T.ExtrudeGeometry(pr, { depth: 1.74, bevelEnabled: false, curveSegments: 10 }); gg.translate(0, 0, -0.87); mesh(gg, glareM, gs);
  }
  const gpBox = mesh(new T.BoxGeometry(0.03, 0.118, 0.69), blackM, gs, [-0.172, -0.024, 0]); void gpBox;
  const gpm = mesh(new T.PlaneGeometry(0.66, 0.103), scrMat(SCR.gp), gs, [-0.188, -0.024, 0], [0, -Math.PI / 2, 0]); CK.gpm = gpm;
  gpm.userData.pick = { kind: 'gp' };
  // Drehknöpfe vor dem GP-Bild (SPD, HDG, ALT, VS): Lage wie in drawGP
  for (const cx of [67, 195, 825, 953]) { const zz = (cx / 1024 - 0.5) * 0.66, yy = -0.024 + (0.5 - 128 / 160) * 0.103; const k = mesh(new T.CylinderGeometry(0.012, 0.0135, 0.014, 22), knobM, gs, [-0.195, yy, zz], [0, 0, Math.PI / 2]); k.raycast = () => {}; }
  for (const s of [-1, 1]) {
    const ef = ckTexPlane(0.25, 0.1, 1000, (g, w, h) => {
      ckPanelBg(g, w, h, '#23282f');
      ckLab(g, s < 0 ? 'EFIS 1' : 'EFIS 2', 14, 18, 15, '#aab3be', 'left');
      [['MINIMUMS', 40], ['BARO', 110], ['RANGE', 180], ['NAV SRC', 232]].forEach(([l, x]) => { if (x < 230) ckKnob(g, x, 52, 17); ckLab(g, l, x, 94, 13); });
      ckKey(g, 212, 32, 34, 26, 'TFC', { fs: 13 });
    });
    orient(ef, U, UP, AFT).position.set(-0.176, -0.03, s * 0.6); gs.add(ef);
    for (const cx of [40, 110, 180]) { const k = mesh(new T.CylinderGeometry(0.014, 0.016, 0.014, 20), knobM, gs, [-0.183, -0.03 + (0.5 - 52 / 100) * 0.1, s * 0.6 + (cx / 250 - 0.5) * 0.25], [0, 0, Math.PI / 2]); k.raycast = () => {}; }
    // Master warning (rot) und Master caution (gelb)
    const mk = (dz, col) => { const m = new T.MeshStandardMaterial({ color: lin('#2a1214'), emissive: lin(col), emissiveIntensity: 0, roughness: 0.35 }); mesh(new T.BoxGeometry(0.014, 0.03, 0.036), m, gs, [-0.177, 0.0, s * (0.79 + dz)]); return m; };
    (CK.mw = CK.mw || []).push(mk(0, '#ff2a2a')); (CK.mc = CK.mc || []).push(mk(-0.045, '#ffb000'));
  }
  // Mittelsockel: vorne hoch, schräge Fläche mit den MCDUs, dahinter Schubhebel, Klappen- und Bremshebel
  const ped = new T.Group(); ped.position.copy(P(2.5, E.CFY, 0)); ACF.add(ped); CK.ped = ped;
  const PW2 = 0.46;
  {
    const prof = new T.Shape(); prof.moveTo(0.04, 0); prof.lineTo(0.04, 0.38); prof.quadraticCurveTo(0.03, 0.43, -0.02, 0.43); prof.lineTo(-0.36, 0.25); prof.lineTo(-1.0, 0.25); prof.quadraticCurveTo(-1.04, 0.25, -1.04, 0.21); prof.lineTo(-1.04, 0); prof.closePath();
    const pg = new T.ExtrudeGeometry(prof, { depth: PW2, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2, curveSegments: 8 }); pg.translate(0, 0, -PW2 / 2); mesh(pg, panelM, ped);
  }
  // MCDUs auf der Schräge
  const t0 = V(-0.02, 0.43, 0), t1 = V(-0.36, 0.25, 0), up = t0.clone().sub(t1).normalize(), nrm = V(-up.y, up.x, 0).multiplyScalar(-1);
  if (nrm.y < 0) nrm.multiplyScalar(-1);
  CK.mcdu = []; CK.mcduG = [];
  const mid = t0.clone().lerp(t1, 0.5);
  for (const [z, key] of [[-0.11, 'mcduL'], [0.11, 'mcduR']]) {
    const g = new T.Group(); orient(g, V(0, 0, 1), up, nrm); g.position.copy(mid).addScaledVector(nrm, 0.012).setZ(z); ped.add(g); CK.mcduG.push(g);
    mesh(rboxGeo(0.155, 0.33, 0.03, 0.01), blackM, g, [0, 0, 0]);
    const kf = ckTexPlane(0.155, 0.33, 2000, (gg, w, h) => drawMcduFace(gg, w, h));
    kf.position.set(0, 0, 0.0045); kf.material.roughness = 0.6; g.add(kf); kf.userData.pick = { kind: 'mcduKeys', side: key }; (CK.mcduFace = CK.mcduFace || []).push(kf);
    const m = mesh(new T.PlaneGeometry(0.11, 0.0917), scrMat(SCR[key]), g, [0, 0.165 - 0.07, 0.006]); CK.mcdu.push(m);
    m.userData.pick = { kind: 'mcduScr' };
  }
  // Schubhebel im Quadranten
  CK.thr = [];
  mesh(new T.BoxGeometry(0.34, 0.012, 0.2), blackM, ped, [-0.6, 0.257, 0]);
  for (const z of [-0.045, 0.045]) mesh(new T.BoxGeometry(0.3, 0.004, 0.008), mStd('#05070a'), ped, [-0.6, 0.264, z]);
  for (const z of [-0.045, 0.045]) {
    const pv = new T.Group(); pv.position.set(-0.6, 0.2, z); ped.add(pv);
    mesh(new T.BoxGeometry(0.018, 0.2, 0.012), metalM, pv, [0, 0.1, 0]);
    const hd = mesh(new T.CylinderGeometry(0.018, 0.018, 0.075, 16), mStd('#22262c', { roughness: 0.55 }), pv, [0, 0.205, z < 0 ? -0.022 : 0.022], [Math.PI / 2, 0, 0]); void hd;
    CK.thr.push(pv);
  }
  CK.setThr = thr => CK.thr.forEach(t => { t.rotation.z = 0.42 - thr * 0.84; });
  // Klappenhebel (rechts) und Spoilerhebel (links)
  for (const [z, c] of [[0.165, '#e9ecef'], [-0.165, '#3c434c']]) {
    const pv = new T.Group(); pv.position.set(-0.62, 0.22, z); ped.add(pv);
    mesh(new T.BoxGeometry(0.012, 0.12, 0.01), metalM, pv, [0, 0.06, 0]);
    mesh(new T.BoxGeometry(0.03, 0.03, 0.045), mStd(c, { roughness: 0.5 }), pv, [0, 0.125, 0]);
    if (z > 0) CK.flap = pv;
  }
  // hinten: Cursorbedienung (CCD) und Funk-Bedienteil
  const rad = ckTexPlane(0.44, 0.2, 900, (g, w, h) => {
    ckPanelBg(g, w, h, '#262b32');
    for (const x of [66, w - 66]) { g.fillStyle = '#14171b'; ckRR(g, x - 54, 14, 108, 150, 12); g.fill(); g.fillStyle = '#2c333c'; ckRR(g, x - 42, 26, 84, 74, 9); g.fill(); ckKey(g, x - 42, 108, 40, 18, '', {}); ckKey(g, x + 2, 108, 40, 18, '', {}); ckLab(g, 'CCD', x, 150, 17, '#aab3be'); }
    g.fillStyle = '#05080c'; g.fillRect(132, 22, w - 264, 46); g.font = ckFont('key', 21); g.textAlign = 'center'; g.fillStyle = '#3ee07a'; g.fillText('118.100', w / 2 - 34, 53); g.fillStyle = '#5fd3ff'; g.fillText('121.500', w / 2 + 34, 53);
    ckKnob(g, w / 2 - 34, 108, 20); ckKnob(g, w / 2 + 34, 108, 20); ckLab(g, 'COM 1', w / 2, 164, 16, '#aab3be');
  });
  orient(rad, V(0, 0, 1), V(1, 0, 0), V(0, 1, 0)).position.set(-0.895, 0.2585, 0); ped.add(rad);
  // Steuersäulen mit Hörnern
  const colM = mStd('#262b31', { roughness: 0.5 }), gripM = mStd('#15181c', { roughness: 0.85 });
  for (const z of [-0.52, 0.52]) {
    const col = mesh(new T.CylinderGeometry(0.028, 0.04, 0.42, 14), colM, ACF); col.position.copy(P(2.68, E.CFY + 0.21, z)); col.rotation.z = -0.12;
    const yk = new T.Group(); yk.position.copy(P(2.71, E.CFY + 0.44, z)); ACF.add(yk);
    mesh(new T.BoxGeometry(0.05, 0.05, 0.16), colM, yk);
    for (const s of [-1, 1]) { const h = mesh(new T.CylinderGeometry(0.017, 0.017, 0.11, 12), gripM, yk, [0, 0.035, s * 0.105], [0, 0, 0]); h.rotation.x = s * 0.25; }
    const logo = ckTexPlane(0.07, 0.035, 2000, (g, w, h) => { g.fillStyle = '#1d2228'; g.fillRect(0, 0, w, h); ckLab(g, 'AP DISC', w / 2, 30, 18, '#ff5a5a'); ckLab(g, 'TRIM', w / 2, 58, 16, '#cfd6df'); });
    orient(logo, V(0, 0, 1), V(0, 1, 0), V(-1, 0, 0)).position.set(-0.026, 0, 0); yk.add(logo);
  }
  // Overhead-Panel mit Schalterfeldern (Bild von unten gesehen: oben = hinten)
  const ovh = new T.Group(); ovh.position.copy(P(3.35, 4.68, 0)); ovh.rotation.z = 0.12; ACF.add(ovh);
  mesh(new T.BoxGeometry(0.85, 0.06, 0.7), panelM, ovh);
  const ovf = ckTexPlane(0.7, 0.85, 1000, (g, w, h) => {
    ckPanelBg(g, w, h, '#2b3037');
    const blocks = [['ELECTRICAL', 20, 20, 320, 190], ['HYDRAULIC', 360, 20, 320, 190], ['FUEL', 20, 230, 320, 190], ['AIR / PRESSURISATION', 360, 230, 320, 190], ['ANTI-ICE', 20, 440, 320, 170], ['ENGINE / APU START', 360, 440, 320, 170], ['EXTERNAL LIGHTS', 20, 630, 660, 200]];
    let sd = 3; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (const [n, x, y, bw, bh] of blocks) {
      g.strokeStyle = '#d8dee6'; g.lineWidth = 2; g.strokeRect(x + 6, y + 6, bw - 12, bh - 12);
      g.fillStyle = '#2b3037'; const tw = g.measureText(n).width; g.fillRect(x + 16, y, n.length * 9 + 14, 14);
      ckLab(g, n, x + 22, y + 12, 16, '#d8dee6', 'left');
      const cols = Math.floor((bw - 30) / 62), rows = Math.floor((bh - 40) / 62);
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const cx = x + 30 + c * 62 + 14, cy = y + 34 + r * 62;
        if (rn() < 0.55) { ckKey(g, cx - 4, cy, 46, 36, '', {}); g.fillStyle = rn() < 0.25 ? '#8a6d1b' : '#1b2a3a'; g.fillRect(cx + 4, cy + 7, 30, 8); }
        else { g.fillStyle = '#15181c'; g.beginPath(); g.arc(cx + 19, cy + 18, 13, 0, TAU); g.fill(); g.fillStyle = '#cfd6df'; g.fillRect(cx + 16, cy + 4 + (rn() < 0.5 ? 0 : 14), 6, 14); }
      }
      void tw;
    }
  });
  orient(ovf, V(0, 0, 1), V(-1, 0, 0), V(0, -1, 0)).position.set(0, -0.031, 0); ovh.add(ovf);
}
// Tastatur der MCDU: Zeilentasten links/rechts, Seitentasten, Buchstaben und Zahlen
function drawMcduFace(g, w, h) {
  CK.keys = CK.keys.filter(k => k.on !== 'mcdu');
  ckPanelBg(g, w, h, '#24292f');
  const S = w / 155;          // px pro mm
  const sx = (155 - 110) / 2 * S, sy = 0.07 * 1000 * S - 0.0917 / 2 * 1000 * S, sw = 110 * S, sh = 91.7 * S;
  g.fillStyle = '#05080c'; g.fillRect(sx - 6, sy - 6, sw + 12, sh + 12);
  for (let i = 0; i < 6; i++) {
    const y = sy + sh * (0.2 + i * 0.13) - 10;
    for (const [side, x] of [['L', 8], ['R', w - 8 - 30]]) { ckKey(g, x, y, 30, 20, '', {}); g.fillStyle = '#cfd6df'; g.fillRect(x + 9, y + 9, 12, 2); CK.keys.push({ on: 'mcdu', x, y, w: 30, h: 20, a: 'lsk' + side + (i + 1) }); }
  }
  const fk = [['INIT\nREF', 'perf'], ['RTE', 'legs'], ['LEGS', 'legs'], ['VNAV', 'vnav'], ['PERF', 'perf'], ['DIR\nINTC', 'legs'], ['PROG', 'prog'], ['POS', 'pos'], ['NAV\nRAD', ''], ['MENU', '']];
  const fy = sy + sh + 22, fw = (w - 24 - 4 * 8) / 5;
  fk.forEach(([l, a], i) => { const c = i % 5, r = Math.floor(i / 5), x = 12 + c * (fw + 8), y = fy + r * 46; ckKey(g, x, y, fw, 38, l, { fs: 16, light: true }); if (a) CK.keys.push({ on: 'mcdu', x, y, w: fw, h: 38, a: 'page:' + a }); });
  const ky = fy + 2 * 46 + 12;
  ckKey(g, w - 12 - fw, ky, fw, 30, 'EXEC', { fs: 16 }); g.fillStyle = '#e8edf2'; g.fillRect(w - 12 - fw + fw / 2 - 12, ky + 4, 24, 3);
  // Zahlen links, Buchstaben rechts
  const nums = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '+/-'], ab = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').concat(['SP', 'DEL', '/', 'CLR']);
  const nx = 12, nw = 30, ny = ky + 40;
  nums.forEach((n, i) => ckKey(g, nx + (i % 3) * (nw + 5), ny + Math.floor(i / 3) * 40, nw, 32, n, { fs: 17 }));
  const ax = nx + 3 * (nw + 5) + 12, aw = (w - ax - 12 - 4 * 5) / 5;
  ab.forEach((n, i) => ckKey(g, ax + (i % 5) * (aw + 5), ny + Math.floor(i / 5) * 29, aw, 24, n, { fs: n.length > 1 ? 12 : 16 }));
  ckLab(g, 'BRT', w - 30, h - 14, 14, '#aab3be');
}
// Lebendige Teile im Cockpit: Schubhebel, Klappenhebel, Fahrwerk, Warnlampen
function ckLive(p, t) {
  CK.setThr(p.thr || 0);
  if (CK.flap) CK.flap.rotation.z = -((p.flaps || 0) / 5) * 0.7;
  const down = !!(p.gear || p.onGnd);
  CK.gear.lv.rotation.z = down ? -0.5 : 0.5;
  CK.gear.lights.forEach(l => { l.material.emissive.copy(lin(down ? '#3ee07a' : '#000000')); l.material.emissiveIntensity = down ? 2.2 : 0; });
  const blink = (Math.floor(t * 2.5) % 2) === 0;
  const warn = p.shaker || (!p.ap && p.apOff > 0 && S.t - p.apOff < 6);
  const caut = p.at === 'LIM' || (S.fail !== 'none' && S.t >= S.failT);
  CK.mw.forEach(m => { m.emissiveIntensity = warn && blink ? 3 : 0; });
  CK.mc.forEach(m => { m.emissiveIntensity = caut ? 2.4 : 0; });
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { ckMats.forEach(f => f()); dirty = true; });

/* ---------- Sonden und Avionik ---------- */
// Lage der vier Luftdatensonden (wie im Grundmodell) und der TAT-Sonde, links (sd −1) und rechts
const PROBES = [];
for (const sd of [-1, 1]) for (const [X, y, k] of [[1.37, 3.01, 0], [1.63, 3.28, 1]]) { const f = E.surfFrame(X, E.tAtY(X, y, sd), 0); PROBES.push({ sd, k, p: f.p.clone().addScaledVector(f.n, 0.12), base: f.p.clone(), n: f.n.clone(), ads: sd < 0 ? (k ? 3 : 1) : (k ? 4 : 2) }); }
const TATP = (function () { const f = E.surfFrame(2.9, E.tAtY(2.9, 2.32, -1), 0); return { p: f.p.clone().addScaledVector(f.n, 0.08), base: f.p.clone() }; })();
// Leuchtringe um die Sonden (zeigen, wo sie sitzen; rot bei Fehler)
const PRING = PROBES.map(q => { const m = new T.Mesh(new T.TorusGeometry(0.09, 0.012, 8, 28), new T.MeshBasicMaterial({ color: lin('#ff8a1d'), toneMapped: false, transparent: true, opacity: 0.9 })); m.position.copy(q.p); m.lookAt(q.p.clone().add(q.n)); ACF.add(m); return m; });
// Elektronikraum: zwei Avionik-Module (MAU), zwei Trägheitsreferenzeinheiten (IRU)
const AVI = new T.Group(); ACF.add(AVI);
const BOX = {};
{
  const shelf = mStd('#9aa3ad', { metalness: 0.7, roughness: 0.4 });
  mesh(new T.BoxGeometry(1.6, 0.02, 1.2), shelf, AVI).position.copy(P(5.7, 2.2, 0));
  const mk = (id, X, y, z, w, h, d, c, lab) => { const m = mesh(new T.BoxGeometry(d, h, w), mStd(c, { roughness: 0.45, metalness: 0.35 }), AVI); m.position.copy(P(X, y, z)); edges(m, 20); BOX[id] = { m, p: P(X, y + h / 2 + 0.05, z), lab }; return m; };
  mk('mau1', 5.25, 2.42, -0.32, 0.36, 0.42, 0.5, '#2f5d9a', 'Avionics module 1');
  mk('mau2', 5.25, 2.42, 0.32, 0.36, 0.42, 0.5, '#2f5d9a', 'Avionics module 2');
  mk('iru1', 6.15, 2.36, -0.3, 0.26, 0.3, 0.36, '#6d3fb0', 'IRU 1');
  mk('iru2', 6.15, 2.36, 0.3, 0.26, 0.3, 0.36, '#6d3fb0', 'IRU 2');
}
// Datenwege: Sonde → (Druck) → Smart probe rechnet → Daten → Modul; IRU → Modul; Modul → Displays
function polyline(pts) { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + pts[i].distanceTo(pts[i - 1])); return { pts, L, len: L[L.length - 1] }; }
function along(pl, s, out) { const L = pl.L; s = clamp(s, 0, pl.len); let i = 1; while (i < L.length - 1 && L[i] < s) i++; const u = (s - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]); return out.copy(pl.pts[i - 1]).lerp(pl.pts[i], clamp(u, 0, 1)); }
function smoothPts(pts, n) { const c = new T.CatmullRomCurve3(pts, false, 'catmullrom', 0.3); return c.getPoints(n || pts.length * 10); }
const PATHS = [];
{
  const dispP = side => P(2.45, 3.72, side * 0.4);
  for (const q of PROBES) {
    const mau = q.sd < 0 ? 'mau1' : 'mau2';
    PATHS.push({ k: 'air', src: q.ads, pl: polyline(smoothPts([q.p.clone(), q.base.clone(), P(1.9, 2.9, q.sd * 0.5), P(3.4, 2.5, q.sd * 0.4), BOX[mau].p.clone()], 50)) });
  }
  PATHS.push({ k: 'tat', src: 0, pl: polyline(smoothPts([TATP.p.clone(), TATP.base.clone(), P(3.6, 2.4, -0.4), BOX.mau1.p.clone()], 40)) });
  for (const [i, s] of [['iru1', -1], ['iru2', 1]]) PATHS.push({ k: 'irs', src: i, pl: polyline(smoothPts([BOX[i].p.clone(), P(5.7, 2.75, s * 0.32), BOX[s < 0 ? 'mau1' : 'mau2'].p.clone()], 30)) });
  for (const [m, s] of [['mau1', -1], ['mau2', 1]]) PATHS.push({ k: 'out', src: m, pl: polyline(smoothPts([BOX[m].p.clone(), P(4.2, 2.9, s * 0.4), P(3.0, 3.1, s * 0.5), P(2.6, 3.4, s * 0.5), dispP(s)], 50)) });
}
const FLOW = { n: 420, items: [] };
{
  const im = new T.InstancedMesh(new T.SphereGeometry(0.018, 8, 6), new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), FLOW.n);
  im.instanceMatrix.setUsage(T.DynamicDrawUsage); im.frustumCulled = false; ACF.add(im);
  im.instanceColor = new T.InstancedBufferAttribute(new Float32Array(FLOW.n * 3), 3); FLOW.im = im;
  for (let i = 0; i < FLOW.n; i++) FLOW.items.push({ p: PATHS[i % PATHS.length], s: Math.random() * 3 });
}
const _m4 = new T.Matrix4(), _v = new T.Vector3(), _c = new T.Color(), _q = new T.Quaternion(), _sc = new T.Vector3();
const FCOL = { air: lin('#ff8a1d'), tat: lin('#ff5a3c'), irs: lin('#9b6bff'), out: lin('#3ee07a'), dead: lin('#55606f') };
// show: Punkte zeigen; bad: welche Quelle gestört ist (ADS-Nummer oder 'iru1')
function placeFlow(dt, show, bad) {
  const im = FLOW.im;
  for (let i = 0; i < FLOW.n; i++) {
    const it = FLOW.items[i], pl = it.p.pl;
    it.s += dt * (it.p.k === 'out' ? 0.9 : 0.6); if (it.s > pl.len) it.s -= pl.len;
    along(pl, it.s, _v);
    const dead = bad && (it.p.src === bad || (bad === 1 && it.p.k === 'out' && it.p.src === 'mau1' && false));
    _c.copy(dead ? FCOL.dead : FCOL[it.p.k]);
    const s = show ? (dead && it.p.k === 'air' ? 0.6 : 1) : 0; _sc.set(s, s, s);
    _m4.compose(_v, _q, _sc); im.setMatrixAt(i, _m4); im.setColorAt(i, _c);
  }
  im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true;
}
function setAvionics(on) { AVI.visible = on; FLOW.im.visible = on; PRING.forEach(r => r.visible = on); }
function probeColors(fail) {
  PRING.forEach((r, i) => { const q = PROBES[i], bad = (fail === 'pitot' || fail === 'static' || fail === 'ads') && q.ads === 1; r.material.color.copy(lin(bad ? '#ff3b47' : '#ff8a1d')); });
}
setAvionics(false);
