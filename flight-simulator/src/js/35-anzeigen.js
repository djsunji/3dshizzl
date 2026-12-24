/* ---------- Bildschirme ---------- */
// Die Bildschirme des A321 sind quadratisch; die Seite zeichnet einfache Bilder (PFD, ND, ECAM) für die Fälle der Lektionen.
const AK = E.ck;
function duScr(d, w, h, pad) {
  const c = document.createElement('canvas'); c.width = w; c.height = h + 2 * pad; const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
  d.t.image = c; d.t.anisotropy = 8; d.t.needsUpdate = true;
  return { c, g, t: d.t, pad, W: w, H: h, begin() { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.setTransform(1, 0, 0, 1, 0, pad); return g; }, end() { d.t.needsUpdate = true; } };
}
const SCR = { pfdL: duScr(AK.DU.pfd[0], 800, 800, 0), ndL: duScr(AK.DU.nd[0], 800, 800, 0), ewd: duScr(AK.DU.ewd, 800, 800, 0), sd: duScr(AK.DU.sd, 800, 800, 0) };
AK.DU.pfd[1].t.image = SCR.pfdL.c; AK.DU.nd[1].t.image = SCR.ndL.c;
SCR.pfdL.end = () => { AK.DU.pfd[0].t.needsUpdate = true; AK.DU.pfd[1].t.needsUpdate = true; };
SCR.ndL.end = () => { AK.DU.nd[0].t.needsUpdate = true; AK.DU.nd[1].t.needsUpdate = true; };
const DGRN = '#3ce46c', DCYN = '#33d3ff', DAMB = '#ff9d1e', DMAG = '#ff55ee', DWHT = '#f1f3f5', DYEL = '#ffdf1f', DRED = '#ff3a33';
const MONO = '"IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace';
function dtx(g, s, x, y, c, sz, al, w) { g.fillStyle = c; g.font = (w || 600) + ' ' + sz + 'px ' + MONO; g.textAlign = al || 'left'; g.textBaseline = 'middle'; g.fillText(s, x, y); }
/* ---------- Anker im Cockpit: Bildschirme, FCU, Sidestick, MCDU ---------- */
ACF.updateMatrixWorld(true);
function anchorOf(m) {
  const g = m.geometry; g.computeBoundingBox(); const c = g.boundingBox.getCenter(new T.Vector3());
  const n = new T.Vector3().fromBufferAttribute(g.attributes.normal, 0);
  m.updateMatrixWorld(true); c.applyMatrix4(m.matrixWorld); n.transformDirection(m.matrixWorld);
  const inv = new T.Matrix4().copy(ACF.matrixWorld).invert(); c.applyMatrix4(inv); n.transformDirection(inv);
  return { p: c, n };
}
const ANK = {};
for (const k of ['pfdL', 'ndL', 'ewd', 'sd', 'ndR', 'pfdR']) ANK[k] = anchorOf(AK.du[k]);
ANK.mcdu = anchorOf(AK.du.mcdu.slice().sort((a, b) => { a.updateMatrixWorld(true); b.updateMatrixWorld(true); return a.matrixWorld.elements[14] - b.matrixWorld.elements[14]; })[0]);
const fcuLit = (k, on) => (AK.lit[k] || []).forEach(m => AK.setLit(m, on ? 1 : 0));
// Hauptwarn- (rot) und Hauptvorsichtsleuchten (gelb) auf dem Blendschutz
const MW = [], MC = [];
for (const sd of [-1, 1]) for (const [y, col, L] of [[42, '#ff2a2a', MW], [84, '#ffb000', MC]]) {
  const m = new T.MeshBasicMaterial({ color: lin(col), transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
  const q = new T.Mesh(new T.PlaneGeometry(0.03, 0.024), m); AK.gsfMatrix(sd * 640, y, 0.0072).decompose(q.position, q.quaternion, q.scale); q.raycast = () => {}; ACF.add(q); L.push(m);
}
let fcuKey = '';
function setFCU(s) { const k = JSON.stringify(s); if (k === fcuKey) return; fcuKey = k; AK.drawFCU(s.f); fcuLit('ap1', s.ap); fcuLit('ap2', 0); fcuLit('athr', s.athr); fcuLit('fd', s.fd); fcuLit('appr', s.appr); fcuLit('fcuLoc', s.appr); }

// Bildschirme: PFD, ND, oben Triebwerke und Meldungen (E/WD), unten die Systemseite (SD).
// Gezeichnet wird nur, wenn sich etwas ändert.
const ONCE = {}; function once(k, key, fn) { if (ONCE[k] === key) return; ONCE[k] = key; fn(); }
function drawPFD(p) { once('pfd', [Math.round(p.spd), Math.round(p.alt), (p.bank || 0).toFixed(1), (p.pitch || 0).toFixed(1), p.amber].join(), () => {
  const s = SCR.pfdL, g = s.begin(), cx = 400, cy = 420; g.save(); g.beginPath(); g.rect(190, 170, 420, 470); g.clip(); g.translate(cx, cy); g.rotate(-(p.bank || 0) * DEG); const py = (p.pitch || 0) * 9;
  g.fillStyle = '#2f7fd6'; g.fillRect(-600, -900, 1200, 900 + py); g.fillStyle = '#8a5a2b'; g.fillRect(-600, py, 1200, 900); g.strokeStyle = DWHT; g.lineWidth = 3; g.beginPath(); g.moveTo(-600, py); g.lineTo(600, py); g.stroke();
  for (let d = -20; d <= 20; d += 5) if (d) { const y = py - d * 9, w = d % 10 ? 40 : 80; g.beginPath(); g.moveTo(-w, y); g.lineTo(w, y); g.stroke(); } g.fillStyle = DYEL; g.beginPath(); g.moveTo(0, -196); g.lineTo(-14, -172); g.lineTo(14, -172); g.fill(); g.restore();
  g.strokeStyle = DWHT; g.lineWidth = 3; for (const a of [-45, -30, -20, -10, 0, 10, 20, 30, 45]) { const r = (a - 90) * DEG, L = a % 30 ? 214 : 226; g.beginPath(); g.moveTo(cx + Math.cos(r) * 200, cy + Math.sin(r) * 200); g.lineTo(cx + Math.cos(r) * L, cy + Math.sin(r) * L); g.stroke(); }
  g.strokeStyle = DYEL; g.lineWidth = 9; g.beginPath(); g.moveTo(cx - 150, cy); g.lineTo(cx - 60, cy); g.lineTo(cx - 60, cy + 22); g.moveTo(cx + 150, cy); g.lineTo(cx + 60, cy); g.lineTo(cx + 60, cy + 22); g.stroke(); g.fillStyle = DYEL; g.fillRect(cx - 8, cy - 8, 16, 16);
  const tape = (x, k, v, step, big, f) => { g.fillStyle = '#5a616b'; g.fillRect(x, 170, 120, 470); g.save(); g.beginPath(); g.rect(x, 170, 120, 470); g.clip(); g.strokeStyle = DWHT; g.lineWidth = 3; for (let q = Math.floor((v - 240 / k) / step) * step; q < v + 240 / k; q += step) { const y = cy - (q - v) * k; g.beginPath(); g.moveTo(x < 400 ? 140 : x, y); g.lineTo(x < 400 ? 160 : x + 20, y); g.stroke(); if (q % big === 0) dtx(g, f(q), x < 400 ? 128 : x + 28, y, DWHT, 28, x < 400 ? 'right' : 'left'); } g.restore(); };
  tape(40, 4.2, p.spd, 10, 20, String); tape(640, 0.42, p.alt, 100, 500, q => String(q / 100).padStart(3, '0'));
  g.fillStyle = p.amber ? DAMB : '#000'; g.fillRect(28, cy - 44, 140, 88); g.strokeStyle = DYEL; g.lineWidth = 4; g.strokeRect(28, cy - 44, 140, 88); dtx(g, String(Math.round(p.spd)), 98, cy, p.amber ? '#000' : DGRN, 58, 'center', 700);
  g.fillStyle = '#000'; g.fillRect(646, cy - 28, 118, 56); g.strokeRect(646, cy - 28, 118, 56); dtx(g, String(Math.round(p.alt / 10) * 10), 706, cy, DGRN, 36, 'center');
  (p.fma || ['SPEED', 'G/S', 'LOC']).forEach((m, i) => dtx(g, m, 80 + i * 160, 50, DGRN, 32, 'center')); s.end();
}); }
// tr: [[x, y, Name, Farbe], …] Verkehr in Bildpunkten vom eigenen Flugzeug aus; cell: Gewitterecho
function drawND(p) { once('nd', JSON.stringify(p), () => {
  const s = SCR.ndL, g = s.begin(), cx = 400, cy = 650, Q = 520; g.strokeStyle = DWHT; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, Q, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); g.beginPath(); g.arc(cx, cy, Q / 2, Math.PI * 1.2, Math.PI * 1.8); g.setLineDash([10, 10]); g.stroke(); g.setLineDash([]);
  for (let a = -36; a <= 36; a += 6) { const r = a * DEG - Math.PI / 2, L = a % 18 ? 14 : 26; g.beginPath(); g.moveTo(cx + Math.cos(r) * Q, cy + Math.sin(r) * Q); g.lineTo(cx + Math.cos(r) * (Q + L), cy + Math.sin(r) * (Q + L)); g.stroke(); }
  if (p.cell) for (const [c, k] of [['#1ba33c', 1], ['#e6d21a', 0.62], ['#e5262a', 0.3]]) { g.fillStyle = c; g.beginPath(); g.ellipse(cx + 150, cy - 340, 105 * k, 80 * k, 0.3, 0, TAU); g.fill(); }
  g.strokeStyle = DGRN; g.lineWidth = 5; g.beginPath(); g.moveTo(cx, cy - 40); g.lineTo(cx, cy - 230); g.lineTo(cx - 90, cy - 420); g.stroke(); for (const [x, y, n] of [[0, 230, 'RAMOX'], [-90, 420, 'LIVEN']]) { g.strokeRect(cx + x - 9, cy - y - 9, 18, 18); if (!p.tr) dtx(g, n, cx + x + 18, cy - y - 6, DGRN, 28); }
  (p.tr || []).forEach(([x, y, n, c]) => { g.strokeStyle = g.fillStyle = c || DWHT; g.lineWidth = 5; g.beginPath(); g.moveTo(cx + x, cy - y - 20); g.lineTo(cx + x + 17, cy - y); g.lineTo(cx + x, cy - y + 20); g.lineTo(cx + x - 17, cy - y); g.closePath(); if (c && c !== DWHT) g.fill(); else g.stroke(); dtx(g, n, cx + x + 26, cy - y, c || DWHT, 30); });
  g.strokeStyle = DYEL; g.lineWidth = 7; g.beginPath(); g.moveTo(cx, cy - 32); g.lineTo(cx, cy + 42); g.moveTo(cx - 38, cy); g.lineTo(cx + 38, cy); g.moveTo(cx - 15, cy + 36); g.lineTo(cx + 15, cy + 36); g.stroke(); dtx(g, 'GS 298  TAS 310', 20, 36, DWHT, 28); s.end();
}); }
// big: { t, c, s } grosse Anzeige unter den Triebwerken; n1: [links, rechts]; prog: 0 … 1 restliche Zeit
function drawEWD(p) { once('ewd', JSON.stringify(p), () => {
  const s = SCR.ewd, g = s.begin(), n1 = p.n1 || [81.4, 81.4]; [230, 570].forEach((x, i) => { g.strokeStyle = DWHT; g.lineWidth = 5; g.beginPath(); g.arc(x, 185, 112, Math.PI * 0.8, Math.PI * 2.05); g.stroke(); const a = Math.PI * (0.8 + 1.25 * n1[i] / 105); g.strokeStyle = DGRN; g.lineWidth = 9; g.beginPath(); g.moveTo(x, 185); g.lineTo(x + Math.cos(a) * 106, 185 + Math.sin(a) * 106); g.stroke(); dtx(g, n1[i].toFixed(1), x + 34, 245, DGRN, 42, 'center'); }); dtx(g, 'N1', 400, 90, DWHT, 30, 'center'); dtx(g, '%', 400, 125, DCYN, 28, 'center');
  g.strokeStyle = DWHT; g.lineWidth = 2; g.beginPath(); g.moveTo(20, 330); g.lineTo(780, 330); g.stroke();
  if (p.big) { let z = 230; g.font = `700 ${z}px ${MONO}`; const w = g.measureText(p.big.t).width; if (w > 720) z = Math.floor(z * 720 / w); dtx(g, p.big.t, 400, p.big.s ? 510 : 560, p.big.c || DAMB, z, 'center', 700); if (p.big.s) dtx(g, p.big.s, 400, 680, p.big.c || DWHT, 46, 'center'); } else (p.msg || ['SEAT BELTS', 'NO SMOKING']).forEach((m, i) => dtx(g, Array.isArray(m) ? m[0] : m, 40, 400 + i * 62, Array.isArray(m) ? m[1] : DGRN, 40));
  if (p.prog !== undefined) { g.fillStyle = '#30353c'; g.fillRect(40, 750, 720, 24); g.fillStyle = p.prog < 0.35 ? DRED : DAMB; g.fillRect(40, 750, 720 * p.prog, 24); } s.end();
}); }
function drawSD(p) { once('sd', JSON.stringify(p || 0), () => { const s = SCR.sd, g = s.begin(); dtx(g, (p && p.t) || 'CRUISE', 400, 60, DWHT, 48, 'center'); if (p && p.t) { g.strokeStyle = DGRN; g.lineWidth = 6; for (const x of [200, 400, 600]) { g.strokeRect(x - 60, 260, 120, 90); g.beginPath(); g.moveTo(x, 350); g.lineTo(x, 520); g.stroke(); } g.beginPath(); g.moveTo(140, 520); g.lineTo(660, 520); g.stroke(); dtx(g, p.s || 'NORMAL', 400, 620, p.c || DGRN, 52, 'center'); } else { dtx(g, 'FUEL USED 2340 KG', 60, 200, DWHT, 36); dtx(g, 'CAB ALT 5400 FT', 60, 420, DWHT, 36); dtx(g, 'CAB V/S 0 FT/MIN', 60, 490, DWHT, 36); } dtx(g, 'TAT −12 °C  SAT −34 °C', 60, 740, DWHT, 30); s.end(); }); }
const KNOB = { alt: 12000, ap: 1 };
function cockpitRest(o) { o = o || {}; setFCU({ f: { spd: null, hdg: null, alt: o.alt || 12000, vs: null }, ap: o.ap === undefined ? 1 : o.ap, athr: 1, fd: 1, appr: 0 }); }

