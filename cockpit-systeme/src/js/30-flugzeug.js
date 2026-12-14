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
const CK = {};
{
  const panelM = mStd('#2b3037', { roughness: 0.75, metalness: 0.1 }), bezelM = mStd('#15181d', { roughness: 0.5, metalness: 0.2 }), knobM = mStd('#3a414c', { roughness: 0.45, metalness: 0.3 });
  // Instrumentenbrett, oben nach vorn geneigt
  const pnl = new T.Group(); pnl.position.copy(P(2.44, 3.38, 0)); pnl.rotation.z = -0.16; ACF.add(pnl); CK.panel = pnl;
  mesh(new T.BoxGeometry(0.12, 0.6, 1.66), panelM, pnl, [0.06, 0.3, 0]);
  const DZ = [-0.58, -0.2, 0.2, 0.58], keys = ['pfdL', 'ndL', 'mfdR', 'pfdR'];
  CK.disp = {};
  DZ.forEach((z, i) => {
    mesh(new T.BoxGeometry(0.02, 0.29, 0.365), bezelM, pnl, [-0.005, 0.31, z]);
    const d = mesh(new T.PlaneGeometry(0.33, 0.254), scrMat(SCR[keys[i]]), pnl, [-0.016, 0.31, z], [0, -Math.PI / 2, 0]);
    CK.disp[keys[i]] = d;
  });
  // Blendschutz mit Guidance panel in der Mitte und EFIS-Bedienteilen links und rechts
  const gs = new T.Group(); gs.position.copy(P(2.36, 3.98, 0)); ACF.add(gs); CK.gs = gs;
  mesh(new T.BoxGeometry(0.42, 0.06, 1.7), panelM, gs, [0.06, 0.03, 0]);
  mesh(new T.BoxGeometry(0.04, 0.12, 1.66), panelM, gs, [-0.13, -0.02, 0]);
  const gpm = mesh(new T.PlaneGeometry(0.66, 0.103), scrMat(SCR.gp), gs, [-0.152, -0.02, 0], [0, -Math.PI / 2, 0]); gpm.rotateX(-0.2); CK.gpm = gpm;
  for (const s of [-1, 1]) {
    mesh(new T.BoxGeometry(0.01, 0.1, 0.24), bezelM, gs, [-0.152, -0.02, s * 0.62]);
    for (const k of [-0.07, 0, 0.07]) mesh(new T.CylinderGeometry(0.016, 0.018, 0.02, 18), knobM, gs, [-0.165, -0.02, s * 0.62 + k], [0, 0, Math.PI / 2]);
  }
  // Mittelsockel mit zwei MCDUs und den Schubhebeln
  const ped = new T.Group(); ped.position.copy(P(2.5, E.CFY, 0)); ACF.add(ped); CK.ped = ped;
  const prof = new T.Shape(); prof.moveTo(0, 0); prof.lineTo(-0.95, 0); prof.lineTo(-0.95, 0.5); prof.lineTo(-0.35, 0.52); prof.lineTo(0.0, 0.3); prof.closePath();
  const pg = new T.ExtrudeGeometry(prof, { depth: 0.42, bevelEnabled: false }); pg.translate(0, 0, -0.21); mesh(pg, panelM, ped);
  // MCDUs auf der schrägen Fläche (von (−0.35, 0.52) nach (0, 0.3))
  const nrm = V(-0.22, 0.35, 0).normalize();
  CK.mcdu = [];
  for (const [z, key] of [[-0.1, 'mcduL'], [0.1, 'mcduR']]) {
    const c = V(-0.17, 0.415, z).addScaledVector(nrm, 0.004);
    const fr = mesh(new T.BoxGeometry(0.17, 0.2, 0.01), bezelM, ped); fr.position.copy(c).addScaledVector(nrm, -0.004); fr.lookAt(fr.position.clone().add(nrm));
    const m = mesh(new T.PlaneGeometry(0.13, 0.108), scrMat(SCR[key]), ped); m.position.copy(c).addScaledVector(nrm, 0.003).addScaledVector(V(nrm.y, -nrm.x, 0), -0.02); m.lookAt(m.position.clone().add(nrm)); CK.mcdu.push(m);
  }
  // Schubhebel
  CK.thr = [];
  for (const z of [-0.05, 0.05]) {
    const pv = new T.Group(); pv.position.set(-0.62, 0.5, z); ped.add(pv);
    mesh(new T.BoxGeometry(0.02, 0.16, 0.018), mStd('#c9ced4', { metalness: 0.9, roughness: 0.3 }), pv, [0, 0.08, 0]);
    mesh(new T.BoxGeometry(0.05, 0.03, 0.045), mStd('#1b1e22', { roughness: 0.6 }), pv, [0, 0.17, 0]);
    CK.thr.push(pv);
  }
  // Steuersäulen mit Horn, tiefer als im Grundmodell, damit die Displays frei sind
  for (const z of [-0.52, 0.52]) {
    const col = mesh(new T.CylinderGeometry(0.03, 0.035, 0.4, 12), mStd('#262b31', { roughness: 0.5 }), ACF); col.position.copy(P(2.66, E.CFY + 0.2, z));
    const yk = new T.Group(); yk.position.copy(P(2.68, E.CFY + 0.43, z)); ACF.add(yk);
    const wh = mesh(new T.TorusGeometry(0.12, 0.016, 8, 20, Math.PI), mStd('#262b31', { roughness: 0.5 }), yk); wh.rotation.y = Math.PI / 2; wh.rotation.z = Math.PI;
  }
  // Overhead-Panel
  const ovh = mesh(new T.BoxGeometry(0.85, 0.06, 0.7), panelM, ACF); ovh.position.copy(P(3.35, 4.68, 0)); ovh.rotation.z = 0.12;
}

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
