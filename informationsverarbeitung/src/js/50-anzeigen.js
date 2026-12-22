// Bildschirme für die Versuche: PFD mit Querlage, ND mit Verkehr, oben die Meldung (E/WD), unten die Systemseite (SD).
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
  if (p.big) { let z = 230; g.font = `700 ${z}px ${MONO}`; const w = g.measureText(p.big.t).width; if (w > 720) z = Math.floor(z * 720 / w); dtx(g, p.big.t, 400, p.big.s ? 510 : 560, p.big.c || DAMB, z, 'center', 700); if (p.big.s) dtx(g, p.big.s, 400, 680, p.big.c || DWHT, 46, 'center'); } else (p.msg || ['SEAT BELTS', 'NO SMOKING']).forEach((m, i) => dtx(g, m, 40, 400 + i * 60, DGRN, 40));
  if (p.prog !== undefined) { g.fillStyle = '#30353c'; g.fillRect(40, 750, 720, 24); g.fillStyle = p.prog < 0.35 ? DRED : DAMB; g.fillRect(40, 750, 720 * p.prog, 24); } s.end();
}); }
function drawSD(p) { once('sd', JSON.stringify(p || 0), () => { const s = SCR.sd, g = s.begin(); dtx(g, (p && p.t) || 'CRUISE', 400, 60, DWHT, 48, 'center'); if (p && p.t) { g.strokeStyle = DGRN; g.lineWidth = 6; for (const x of [200, 400, 600]) { g.strokeRect(x - 60, 260, 120, 90); g.beginPath(); g.moveTo(x, 350); g.lineTo(x, 520); g.stroke(); } g.beginPath(); g.moveTo(140, 520); g.lineTo(660, 520); g.stroke(); dtx(g, p.s || 'NORMAL', 400, 620, p.c || DGRN, 52, 'center'); } else { dtx(g, 'FUEL USED 2340 KG', 60, 200, DWHT, 36); dtx(g, 'CAB ALT 5400 FT', 60, 420, DWHT, 36); dtx(g, 'CAB V/S 0 FT/MIN', 60, 490, DWHT, 36); } dtx(g, 'TAT −12 °C  SAT −34 °C', 60, 740, DWHT, 30); s.end(); }); }
const KNOB = { alt: 12000, ap: 1 };
function cockpitRest(o) { o = o || {}; setFCU({ f: { spd: null, hdg: null, alt: o.alt || 12000, vs: null }, ap: o.ap === undefined ? 1 : o.ap, athr: 1, fd: 1, appr: 0 }); }

/* ---------- Dinge im Cockpit, die sich ändern können (Versuch «Find the change») ---------- */
const anchM = m => { const o = AK.meshes.find(q => q.material === m); return o ? anchorOf(o).p : ANK.fcu.p.clone(); };
const wpos = (o, dy) => { const v = V(); o.updateWorldMatrix(true, false); o.getWorldPosition(v); return ACF.worldToLocal(v).add(V(0, dy || 0, 0)); };
const FL = { on: {} };
const ITEMS = [
  { k: 'gear', n: 'Gear lever', s: 'up or down', at: () => wpos((AK.mov.gearLever || [])[0] || ACF) },
  { k: 'cell', n: 'Weather echo', s: 'on both NDs', at: () => ANK.ndL.p.clone().add(V(0, 0.02, 0.035)), also: () => ANK.ndR.p.clone().add(V(0, 0.02, 0.035)) },
  { k: 'n1', n: 'N1 of engine 2', s: 'on the engine display', at: () => ANK.ewd.p.clone().add(V(0, 0.05, 0.045)) },
  { k: 'alt', n: 'Selected altitude', s: '12,000 or 17,000 ft', at: () => { const o = new T.Object3D(); AK.gsfMatrix(63, 24, 0).decompose(o.position, o.quaternion, o.scale); return o.position.clone(); } },
  { k: 'sd', n: 'System page', s: 'cruise or hydraulics', at: () => ANK.sd.p.clone() },
  { k: 'glt', n: 'Gear lights', s: 'green or off', at: () => anchM(AK.lit.gearDown[1] || AK.lit.gearDown[0]) },
];
function applyItem(k, on) {
  if (AK.mov.gearLever) AK.mov.gearLever.forEach(g => { g.position.y = k === 'gear' && on ? -0.045 : 0.045; });
  fcuLit('gearDown', k === 'glt' && on);
  drawND({ cell: k === 'cell' && on ? 1 : 0 }); drawEWD({ n1: [81.4, k === 'n1' && on ? 46.2 : 81.4] }); drawSD(k === 'sd' && on ? { t: 'HYD' } : 0); cockpitRest({ alt: k === 'alt' && on ? 17000 : 12000 });
}
