// Im Cockpit: Hebel, Ziele mit Ringen, die Checkliste aus Papier und die Orte, auf die geschaut wird.
const NOFX = { transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide };
const glow = (c, a, o) => new T.MeshBasicMaterial(Object.assign({ color: lin(c), opacity: a }, NOFX, o));
const GRN2 = '#19c37d', RED2 = '#f0384f', AMB2 = '#f5a51b', BLU2 = '#2f8cff', GREY2 = '#c5cfdb';
const leverPos = (o, y) => { o.updateWorldMatrix(true, false); return o.localToWorld(V(0, y, 0)); };
const gsfP = (x, y) => { const p = V(), q = new T.Quaternion(), s = V(); AK.gsfMatrix(x, y, 0.012).decompose(p, q, s); return p; };
/* ---------- Bewegte Hebel. flap: 0 … 1 (Stellung 0, 1), sb: 0 eingefahren, 1 halb, thr: 0 Leerlauf, 1 Startschub ---------- */
const KNB0 = {}, MOV = { flap: 0, sb: 0, thr: 0, trim: 0, eng: 0, wxr: 0, xpdr: 0 }, MOVT = Object.assign({}, MOV);
function applyMov(dt, force) {
  let ch = !!force; for (const k in MOV) { const d = MOVT[k] - MOV[k]; if (Math.abs(d) > 1e-4) { MOV[k] += d * Math.min(1, dt * 7); if (Math.abs(MOVT[k] - MOV[k]) < 3e-3) MOV[k] = MOVT[k]; ch = true; } }
  if (!ch) return; dirty = true; const C1 = AK.COCKPIT; C1.thr.forEach(g => { g.rotation.z = lerp(0.30, -0.272, MOV.thr); }); C1.flap.rotation.z = lerp(0.28, 0.14, MOV.flap); C1.sb.rotation.z = lerp(0.30, 0.02, MOV.sb); C1.trim.forEach(g => { g.rotation.z = -0.62 * MOV.trim; }); if (true) for (const k in KNB0) KNB0[k].rotation.y = lerp(KNB0[k].userData.a0, KNB0[k].userData.a1, MOV[k]);
}
applyMov(0, true); ACF.updateMatrixWorld(true);
/* Drei Drehknöpfe über den gezeichneten, damit ihre falsche Stellung wirklich zu sehen ist: 0 = richtig, 1 = falsch */
for (const [k, x, y, r, a0, a1] of [['eng', 250, 497, 0.0135, 0, -55], ['xpdr', 214, 760, 0.0115, 0, 50], ['wxr', 214, 568, 0.0105, 0, -60]]) { const g = group(CKP, PEP(x, y).toArray()); mesh(new T.CylinderGeometry(r * 0.92, r, 0.024, 28), mStd('#1a1d21', { roughness: 0.45 }), g, [0, 0.012, 0]); mesh(new T.BoxGeometry(r * 1.5, 0.0015, r * 0.3), mStd('#ffffff', { roughness: 0.5 }), g, [r * 0.2, 0.0246, 0]); g.userData = { a0: a0 * DEG, a1: a1 * DEG }; KNB0[k] = g; }
/* Startgeschwindigkeiten auf dem Bildschirm des Flugrechners */
const MCD = canvasTex(640, 512); AK.DU.mcdu.t.image = MCD.c; let mcdK = '';
function drawMCDU(v1) { if (mcdK === v1) return; mcdK = v1; const g = MCD.g; g.fillStyle = '#000'; g.fillRect(0, 0, 640, 512); dtx(g, 'TAKE OFF', 320, 46, DWHT, 50, 'center'); [['V1', v1, DCYN], ['VR', '147', DCYN], ['V2', '151', DCYN]].forEach(([a, b, c], i) => { dtx(g, a, 50, 150 + i * 88, DWHT, 54); dtx(g, b, 220, 150 + i * 88, c, 72, 'left', 700); }); dtx(g, 'RWY 27', 590, 150, DGRN, 44, 'right'); dtx(g, 'FLAPS 1', 590, 238, DCYN, 44, 'right'); AK.DU.mcdu.t.needsUpdate = true; dirty = true; }
drawMCDU('142');
/* ---------- Ziele ---------- */
const TARGETS = {
  flap: { n: 'Flap lever', p: leverPos(AK.COCKPIT.flap, 0.2), r: 0.036 }, trim: { n: 'Trim wheel', p: leverPos(AK.COCKPIT.trim[0], 0.12), r: 0.036 }, sb: { n: 'Speed brake', p: leverPos(AK.COCKPIT.sb, 0.2), r: 0.036 },
  alt: { n: 'Altitude window', p: gsfP(92, 96), r: 0.036 }, mcdu: { n: 'Flight computer', p: ANK.mcdu.p.clone(), r: 0.05 }, xpdr: { n: 'Transponder', p: PEP(250, 745).add(V(0, 0.012, 0)), r: 0.044 },
  wxr: { n: 'Weather radar', p: PEP(238, 574).add(V(0, 0.012, 0)), r: 0.042 }, eng: { n: 'Engine mode', p: PEP(250, 497).add(V(0, 0.022, 0)), r: 0.032 },
  rmp: { n: 'Radio', p: PEP(407, 590).add(V(0, 0.012, 0)), r: 0.045 }, thr: { n: 'Thrust levers', p: leverPos(AK.COCKPIT.thr[0], 0.36), r: 0.045 }, mast: { n: 'Engine master', p: PEP(205, 465).add(V(0, 0.03, 0)), r: 0.032 },
};
// Ort der Hand am Ziel: Handfläche etwas dahinter und darüber
const gripP = k => k === 'thr' ? leverPos(AK.COCKPIT.thr[1], 0.36).add(V(-0.06, 0.03, 0)) : TARGETS[k].p.clone().add(k === 'alt' || k === 'mcdu' ? V(-0.06, 0.015, 0) : V(-0.05, 0.035, 0));
const RINGS = group(CKP), RING = {};
for (const k in TARGETS) { const t = TARGETS[k], m = mesh(new T.TorusGeometry(t.r, 0.0034, 10, 44), glow(GREY2, 0.95, { depthTest: false }), RINGS, t.p.toArray()), f = mesh(new T.CircleGeometry(t.r, 32), glow('#ffffff', 0, { depthTest: false }), m); m.renderOrder = 21; f.renderOrder = 20; m.raycast = f.raycast = () => {}; RING[k] = { m, f }; }
function setRing(k, c, fill, on) { const q = RING[k]; q.m.visible = on !== false; q.m.material.color.copy(lin(c)); q.f.material.color.copy(lin(c)); q.f.material.opacity = fill || 0; }
const noRings = () => { for (const k in RING) setRing(k, GREY2, 0, false); };
/* ---------- Die Checkliste: Karte in der rechten Hand des Ersten Offiziers ---------- */
const PAPER = group(CKP, [18.63, 4.17, 0.7]), PAPT = canvasTex(512, 704); PAPER.lookAt(18.12, 4.85, 0.45);
mesh(new T.PlaneGeometry(0.16, 0.22), new T.MeshBasicMaterial({ map: PAPT.t, side: T.DoubleSide, toneMapped: false }), PAPER).raycast = () => {};
let papK = '';
// rows: [[Name, Farbe oder ''], …]
function drawPaper(title, rows) {
  const key = title + JSON.stringify(rows); if (key === papK) return; papK = key; const g = PAPT.g; g.fillStyle = '#fffdf4'; g.fillRect(0, 0, 512, 704); g.fillStyle = '#16325c'; g.fillRect(0, 0, 512, 92); g.fillStyle = '#fff'; g.font = `800 42px ${FONT}`; g.textBaseline = 'middle'; g.fillText(title, 26, 48);
  rows.forEach(([n, c], i) => { const y = 145 + i * 68; if (c) { g.fillStyle = c; g.globalAlpha = 0.28; g.fillRect(14, y - 31, 484, 62); g.globalAlpha = 1; } g.fillStyle = '#10151c'; g.font = `700 36px ${FONT}`; g.fillText(n, 28, y); if (c) { g.fillStyle = c; g.beginPath(); g.arc(466, y, 15, 0, TAU); g.fill(); } }); PAPT.t.needsUpdate = true; dirty = true;
}
/* ---------- Blickziele ---------- */
const AHEAD = [V(20, 4.6, -0.5), V(20, 4.6, 0.5)], SIDEP = V(20.2, 4.75, -2.6), HEADP = [V(18.2, 4.7, -0.56), V(18.2, 4.7, 0.56)];
const lookP = (i, k) => k === 'ahead' || k == null ? AHEAD[i] : k === 'list' ? PAPER.position : k === 'side' ? SIDEP : k === 'ewd' ? ANK.ewd.p : k === 'pfd' ? ANK[i ? 'pfdR' : 'pfdL'].p : typeof k === 'number' ? HEADP[k] : TARGETS[k].p;
/* ---------- Eigenes Flugzeug von aussen: Klappen und Räder ---------- */
let poseK = '';
function poseAc(gear, conf) { const p = { gear: Math.round(gear * 40) / 40, conf: Math.round(conf * 40) / 40 }, k = JSON.stringify(p); if (k === poseK) return; poseK = k; E.pose(p); applyMov(0, true); }
