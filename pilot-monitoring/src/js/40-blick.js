// Im Cockpit: Hauptanzeige (PFD) mit Sollwerten, Orte der Anzeigen, Blickstrahlen, Spur der letzten Blicke, Säulen für die Blickzeit, Schallringe.
const NOFX = { transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide };
const glow = (c, a, o) => new T.MeshBasicMaterial(Object.assign({ color: lin(c), opacity: a }, NOFX, o));
const GRN2 = '#19c37d', RED2 = '#f0384f', AMB2 = '#f5a51b', BLU2 = '#2f8cff', TEAL = '#12d8bd', PFC = '#7db4ff';
/* ---------- Hebel: nur der Schub bewegt sich ---------- */
const MOV = { thr: 0.42 }, MOVT = { thr: 0.42 };
function applyMov(dt, force) { const d = MOVT.thr - MOV.thr; if (!force && Math.abs(d) < 1e-4) return; MOV.thr += d * Math.min(1, dt * 5); const C1 = AK.COCKPIT; C1.thr.forEach(g => { g.rotation.z = lerp(0.30, -0.272, MOV.thr); }); C1.flap.rotation.z = -0.24; C1.sb.rotation.z = 0.30; dirty = true; }
applyMov(0, true); ACF.updateMatrixWorld(true);
let poseK = '';
function poseAc(gear, conf) { const p = { gear: Math.round(gear * 40) / 40, conf: Math.round(conf * 40) / 40 }, k = JSON.stringify(p); if (k === poseK) return; poseK = k; E.pose(p); applyMov(0, true); }
/* ---------- PFD: Tempo mit Sollmarke, Lage mit Gleitweg und Kurs, Höhe mit Sinkrate, Betriebsarten ---------- */
// only: Bereich, der scharf bleibt (Versuch), der Rest ist abgedunkelt wie am Rand des Blicks
const ZONE = { spd: [8, 160, 200, 660], path: [196, 170, 646, 740], sink: [640, 160, 800, 660], fma: [0, 4, 800, 132] };
function drawMon(p) { once('mon', JSON.stringify(p), () => {
  const s = SCR.pfdL, g = s.begin(), cx = 400, cy = 420; g.save(); g.beginPath(); g.rect(205, 180, 390, 480); g.clip(); g.translate(cx, cy); const py = (p.pitch || 0) * 9;
  g.fillStyle = '#2f7fd6'; g.fillRect(-600, -900, 1200, 900 + py); g.fillStyle = '#8a5a2b'; g.fillRect(-600, py, 1200, 900); g.strokeStyle = DWHT; g.lineWidth = 3; g.beginPath(); g.moveTo(-600, py); g.lineTo(600, py); g.stroke();
  for (let d = -20; d <= 20; d += 5) if (d) { const y = py - d * 9, w = d % 10 ? 36 : 72; g.beginPath(); g.moveTo(-w, y); g.lineTo(w, y); g.stroke(); } g.restore();
  g.strokeStyle = DYEL; g.lineWidth = 9; g.beginPath(); g.moveTo(cx - 150, cy); g.lineTo(cx - 60, cy); g.lineTo(cx - 60, cy + 22); g.moveTo(cx + 150, cy); g.lineTo(cx + 60, cy); g.lineTo(cx + 60, cy + 22); g.stroke(); g.fillStyle = DYEL; g.fillRect(cx - 8, cy - 8, 16, 16);
  // Tempo
  g.fillStyle = '#5a616b'; g.fillRect(40, 170, 112, 480); g.save(); g.beginPath(); g.rect(40, 170, 160, 480); g.clip(); const k = 7, v = p.spd; g.strokeStyle = DWHT; g.lineWidth = 3;
  for (let q = Math.floor((v - 36) / 5) * 5; q < v + 36; q += 5) { const y = cy - (q - v) * k; g.beginPath(); g.moveTo(134, y); g.lineTo(152, y); g.stroke(); if (q % 10 === 0) dtx(g, String(q), 126, y, DWHT, 34, 'right'); }
  { const y = cy - (R.VT - v) * k; g.strokeStyle = DMAG; g.lineWidth = 7; g.beginPath(); g.moveTo(156, y); g.lineTo(192, y - 20); g.lineTo(192, y + 20); g.closePath(); g.stroke(); const yl = cy - (124 - v) * k; g.fillStyle = DAMB; g.fillRect(152, yl, 9, 600); } g.restore();
  g.fillStyle = '#000'; g.fillRect(14, cy - 44, 124, 88); g.strokeStyle = DYEL; g.lineWidth = 4; g.strokeRect(14, cy - 44, 124, 88); dtx(g, String(Math.round(v)), 76, cy, DGRN, 60, 'center', 700);
  // Höhe und Sinkrate
  g.fillStyle = '#5a616b'; g.fillRect(650, 170, 74, 480); g.fillStyle = '#3c424b'; g.fillRect(728, 210, 68, 420); g.fillStyle = '#000'; g.fillRect(646, cy - 28, 92, 56); g.strokeRect(646, cy - 28, 92, 56); dtx(g, String(Math.round(p.alt / 10) * 10), 692, cy, DGRN, 34, 'center');
  { const y = cy + clamp((p.vs || 0) / 1500, -1, 1) * -190, c = Math.abs(p.vs) > 1000 ? DAMB : DGRN; g.strokeStyle = DWHT; g.lineWidth = 2; for (const q of [-1000, -500, 500, 1000]) { g.beginPath(); g.moveTo(728, cy - q / 1500 * 190); g.lineTo(740, cy - q / 1500 * 190); g.stroke(); } g.strokeStyle = c; g.lineWidth = 7; g.beginPath(); g.moveTo(796, cy); g.lineTo(734, y); g.stroke(); g.fillStyle = '#000'; g.fillRect(650, 560, 146, 74); dtx(g, String(Math.round(Math.abs(p.vs || 0) / 50) * 50), 723, 598, c, 50, 'center', 700); }
  // Gleitweg rechts, Kurs unten: Raute in der Mitte = auf dem Weg
  g.fillStyle = '#000'; g.fillRect(598, 180, 46, 480); g.fillRect(205, 664, 390, 60); g.strokeStyle = DWHT; g.lineWidth = 4; for (const q of [-2, -1, 1, 2]) { g.beginPath(); g.arc(621, cy + q * 90, 9, 0, TAU); g.stroke(); g.beginPath(); g.arc(cx + q * 82, 694, 9, 0, TAU); g.stroke(); }
  g.strokeStyle = DYEL; g.lineWidth = 6; g.beginPath(); g.moveTo(600, cy); g.lineTo(642, cy); g.moveTo(cx, 668); g.lineTo(cx, 720); g.stroke(); g.fillStyle = DMAG; const dia = (x, y, a, b) => { g.beginPath(); g.moveTo(x, y - b); g.lineTo(x + a, y); g.lineTo(x, y + b); g.lineTo(x - a, y); g.closePath(); g.fill(); }; dia(621, cy + clamp(p.gs || 0, -2.2, 2.2) * 90, 15, 26); dia(cx, 694, 26, 15);
  // Betriebsarten
  g.strokeStyle = '#6b737d'; g.lineWidth = 3; for (const x of [266, 533]) { g.beginPath(); g.moveTo(x, 18); g.lineTo(x, 118); g.stroke(); } (p.fma || ['', 'G/S', 'LOC']).forEach((m, i) => { dtx(g, m, 133 + i * 267, 62, DGRN, 62, 'center', 700); if (p.box === i) { g.strokeStyle = DWHT; g.lineWidth = 5; g.strokeRect(20 + i * 267, 22, 226, 82); } });
  if (p.only) { const z = ZONE[p.only]; g.fillStyle = 'rgba(0,0,0,.9)'; if (z) { g.fillRect(0, 0, 800, z[1]); g.fillRect(0, z[3], 800, 800 - z[3]); g.fillRect(0, z[1], z[0], z[3] - z[1]); g.fillRect(z[2], z[1], 800 - z[2], z[3] - z[1]); } else g.fillRect(0, 0, 800, 800); } s.end();
}); }
/* ---------- Flugrechner: drei Wegpunkte (Nebenaufgabe) ---------- */
const MCD = canvasTex(640, 512); AK.DU.mcdu.t.image = MCD.c; let mcdK = '';
function drawMCDU(L) { const key = L.join(); if (mcdK === key) return; mcdK = key; const g = MCD.g; g.fillStyle = '#000'; g.fillRect(0, 0, 640, 512); dtx(g, 'F-PLN', 320, 46, DWHT, 50, 'center'); L.forEach((n, i) => { dtx(g, String(i + 1), 50, 150 + i * 100, DWHT, 54); dtx(g, n, 160, 150 + i * 100, DGRN, 78, 'left', 700); }); AK.DU.mcdu.t.needsUpdate = true; dirty = true; }
drawMCDU(['LIVEN', 'RAMOX', 'TOLVA']);
/* ---------- Orte: Bildpunkt eines Bildschirms → Punkt im Raum ---------- */
function duP(m, x, y, W, H) {
  if (!m._af) { m.updateWorldMatrix(true, false); const p = m.geometry.attributes.position, u = m.geometry.attributes.uv, q = i => ({ p: V().fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld), u: u.getX(i), v: u.getY(i) }), a = q(0); let b = null, c = null; for (let i = 1; i < p.count; i++) { const r = q(i); if (!b) { if (Math.hypot(r.u - a.u, r.v - a.v) > 0.05) b = r; continue; } if (Math.abs((b.u - a.u) * (r.v - a.v) - (b.v - a.v) * (r.u - a.u)) > 0.01) { c = r; break; } } m._af = { a, b, c }; }
  const { a, b, c } = m._af, u = x / (W || 800) - a.u, v = 1 - y / (H || 800) - a.v, d = (b.u - a.u) * (c.v - a.v) - (b.v - a.v) * (c.u - a.u), s = (u * (c.v - a.v) - v * (c.u - a.u)) / d, t = (v * (b.u - a.u) - u * (b.v - a.v)) / d;
  return a.p.clone().addScaledVector(b.p.clone().sub(a.p), s).addScaledVector(c.p.clone().sub(a.p), t);
}
const PFDR = AK.du.pfdR, PFDL = AK.du.pfdL, MCDA = AK.du.mcdu.map(anchorOf).sort((a, b) => a.p.z - b.p.z); MCDA.splice(1, MCDA.length - 2);
const mid = z => [(z[0] + z[2]) / 2, (z[1] + z[3]) / 2];
// je Person (0 links, 1 rechts) der Ort jedes Blickziels und die Richtung vom Bildschirm weg
const AT = [0, 1].map(i => { const m = i ? PFDR : PFDL, a = ANK[i ? 'pfdR' : 'pfdL'], nd = ANK[i ? 'ndR' : 'ndL'], z = k => duP(m, ...mid(ZONE[k])); return { spd: [z('spd'), a.n], path: [z('path'), a.n], alt: [z('sink'), a.n], fma: [z('fma'), a.n], nd: [nd.p, nd.n], eng: [ANK.ewd.p, ANK.ewd.n], mcdu: [MCDA[i].p, MCDA[i].n], out: [V(19.25, 4.61, i ? 0.4 : -0.4), V(-1, 0, 0)] }; });

/* ---------- Blickstrahl, Blickpunkt und Spur ---------- */
const FX = group(CKP), YUP = V(0, 1, 0), _d = V();
const stick = (m, a, b, r) => { _d.copy(b).sub(a); const L = Math.max(1e-4, _d.length()); m.position.copy(a); m.quaternion.setFromUnitVectors(YUP, _d.divideScalar(L)); m.scale.set(r, L, r); };
const cylU = new T.CylinderGeometry(1, 1, 1, 10, 1, true).translate(0, 0.5, 0), coneU = new T.CylinderGeometry(1, 0.12, 1, 20, 1, true).translate(0, 0.5, 0);
const eyeOf = i => { const h = CREW[i].userData.hd; h.updateWorldMatrix(true, false); return h.localToWorld(V(0.085, 0.108, 0)); };
const NTR = 7, BEAM = [PFC, TEAL].map((c, i) => {
  const g = group(FX), b = { g, c, cone: mesh(coneU, glow(c, 0.24), g), core: mesh(cylU, glow(c, 0.95), g), ring: mesh(new T.TorusGeometry(0.019, 0.003, 10, 40), glow(c, 1, { depthTest: false }), g), dots: [], legs: [], p: V(), k: '' };
  for (let q = 0; q < NTR; q++) { b.dots.push(mesh(new T.CircleGeometry(0.0075, 20), glow(c, 1, { depthTest: false }), g)); b.legs.push(mesh(cylU, glow(c, 0.6, { depthTest: false }), g)); } g.traverse(o => { o.raycast = () => {}; o.renderOrder = 22; }); return b;
});
// L: Blickfolge, t: Zeit
function showGaze(i, L, t, on) {
  const b = BEAM[i]; b.g.visible = on; if (!on) return; const f = R.at(L, t), n = L.indexOf(f), T1 = AT[i][f.k][0], pr = n ? AT[i][L[n - 1].k][0] : T1, u = smooth(t - f.t, 0, 0.14); b.p.copy(pr).lerp(T1, u); b.k = f.k; const e = eyeOf(i);
  b.cone.visible = b.core.visible = S.view === 'back'; stick(b.cone, e, b.p, 0.02); stick(b.core, e, b.p, 0.0016); b.ring.position.copy(b.p); const nn = AT[i][f.k][1]; b.ring.quaternion.setFromUnitVectors(V(0, 0, 1), nn);
  for (let q = 0; q < NTR; q++) { const j = n - 1 - q, d = b.dots[q], l = b.legs[q], ok = j >= 0 && S.view === 'back'; d.visible = l.visible = ok; if (!ok) continue; const a = AT[i][L[j].k], z = q ? AT[i][L[j + 1].k][0] : b.p, o = 1 - (q + 1) / (NTR + 1); d.position.copy(a[0]).addScaledVector(a[1], 0.002); d.quaternion.setFromUnitVectors(V(0, 0, 1), a[1]); d.material.opacity = o; stick(l, a[0], z, 0.0014); l.material.opacity = o * 0.7; } dirty = true;
}
/* ---------- Säulen: Blickzeit je Anzeige, wachsen aus dem Bildschirm ---------- */
const DWL = {}, DWG = group(CKP);
for (const k in R.AOI) { const a = AT[1][k], m = mesh(new T.CylinderGeometry(0.0085, 0.0085, 1, 24).translate(0, 0.5, 0), new T.MeshStandardMaterial({ color: lin(TEAL), emissive: lin(TEAL), emissiveIntensity: 0.35, roughness: 0.35 }), DWG, a[0].toArray()); const dir = a[1].clone().multiplyScalar(0.7).add(V(0, 0.75, 0)).normalize(); m.quaternion.setFromUnitVectors(YUP, dir); m.raycast = () => {}; m.userData.a = [a[0], dir]; DWL[k] = m; }
// o: Sekunden je Ziel; hot: Ziel in Rot
function showDwell(o, sum, hot) { DWG.visible = !!o; if (!o) return; for (const k in DWL) { const h = Math.min(0.34, 0.75 * (o[k] || 0) / sum); DWL[k].visible = h > 0.003; DWL[k].scale.y = Math.max(0.001, h); DWL[k].userData.h = h; const c = lin(hot && hot[k] ? RED2 : TEAL); DWL[k].material.color.copy(c); DWL[k].material.emissive.copy(c); } dirty = true; }
/* ---------- Rahmen um das Tempo, Schallringe ---------- */
const FRM = [0, 1].map(i => { const z = ZONE.spd, m = i ? PFDR : PFDL, P4 = [[z[0], z[1]], [z[2], z[1]], [z[2], z[3]], [z[0], z[3]]].map(p => duP(m, p[0], p[1])), g = group(FX); P4.forEach((p, q) => { const c = mesh(cylU, glow(RED2, 1, { depthTest: false }), g); stick(c, p, P4[(q + 1) % 4], 0.0022); c.renderOrder = 23; c.raycast = () => {}; }); return g; });
const SPK = [0, 1, 2].map(() => { const m = mesh(new T.TorusGeometry(1, 0.05, 8, 48), glow('#ffffff', 0.8, { depthTest: false }), FX); m.renderOrder = 24; m.raycast = () => {}; m.visible = false; return m; });
// i: Sprecher, u: Sekunden seit dem Ruf (−1: still)
function speak(i, u) { SPK.forEach((m, q) => { const w = u - q * 0.28, on = u >= 0 && w > 0 && w < 1.5; m.visible = on; if (!on) return; const a = eyeOf(i), b = eyeOf(1 - i), k = w / 1.5; m.position.copy(a).lerp(b, 0.15 + 0.7 * k).add(V(0, -0.07, 0)); m.quaternion.copy(camera.quaternion); m.scale.setScalar(0.03 + 0.07 * k); m.material.opacity = 0.9 * (1 - k); dirty = true; }); }
