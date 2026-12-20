// Das Flugzeug: der A321neo mit Kabine und Cockpit (aus a321neo, siehe a321neo/src/a321-auszug.js und kabine-anim.js),
// in der Lackierung von ATPLReady. Dazu zwei Piloten, Anzeigen auf den Bildschirmen, die FCU und eine Markierung für das,
// worauf es gerade ankommt.
// Koordinaten: P(X, y, z) mit X von der Nase nach hinten (m), y ab Boden nach oben, z nach rechts (Kapitän links, z < 0).
let E;
try { E = window.makeA321Kabine(T, renderer); } catch (e) { console.error('A321', e); fail('The aircraft could not be built.'); throw e; }
const P = E.PK, ACF = E.ROOT;
scene.add(ACF);
E.pose({ gear: 0, conf: 0 });
// Was man sieht: Rumpf, Ruder, Kabine, Cockpit, Triebwerke; keine Systeme
const SHOW = { skin: 1, surf: 1, doorP: 1, struct: 0, cabin: 1, interior: 1, cargo: 0, fc: 0, fuel: 0, hyd: 0, elec: 0, pneu: 0, ac: 0, oxy: 0, water: 0, fire: 0, gear: 1, lights: 0, nav: 1, apu: 0, doors: 0, eng: 1, dims: 0, glow: 0 };
for (const k in E.G) E.G[k].visible = !!SHOW[k];
ACF.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
for (const o of E.pickables) if (o.userData.pid === 'o2pax') o.visible = false;
const CKBULK = E.pickables.filter(o => o.userData.pid === 'bulk');
function cockpitOpen(on) { for (const o of CKBULK) o.visible = !on; }
// Haut ganz deckend (von aussen) oder halb durchsichtig
function setSkin(op) {
  for (const m of E.skinMats) { m.transparent = op < 0.999; m.opacity = op; m.depthWrite = op >= 0.999; m.needsUpdate = true; }
  for (const m of E.decalMats) m.opacity = op;
}
setSkin(1);

/* ---------- Menschen (sitzend), lokal: +x nach vorn, y nach oben, Ursprung Hüfte auf dem Kissen ---------- */
// wie in der Druckkabine, dazu ein Kopf, der sich drehen und neigen kann (g.userData.head), und ein Arm, der zeigen kann
function roundBox(w, h, d, r, seg) {
  r = Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001);
  const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r;
  s.moveTo(-x, -h / 2); s.lineTo(x, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -y);
  s.lineTo(w / 2, y); s.quadraticCurveTo(w / 2, h / 2, x, h / 2); s.lineTo(-x, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, y); s.lineTo(-w / 2, -y); s.quadraticCurveTo(-w / 2, -h / 2, -x, -h / 2);
  const g = new T.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r * 0.6, bevelSegments: seg || 3, curveSegments: 5 });
  g.translate(0, 0, -(d - 2 * r) / 2); g.computeVertexNormals(); return g;
}
function person(o) {
  const g = new T.Group();
  const shirt = mStd(o.shirt, { roughness: 0.72 }), skin = mStd(o.skin, { roughness: 0.55 }), hair = mStd(o.hair, { roughness: 0.7 }),
    tr = mStd(o.trousers || '#1c2433', { roughness: 0.85 }), shoe = mStd('#121418', { roughness: 0.35 }), gold = mStd('#e5b84a', { roughness: 0.3, metalness: 0.7 }),
    navy = mStd('#141c2c', { roughness: 0.6 }), white = mStd('#fbfbf8', { roughness: 0.4 }), iris = mStd(o.eyes || '#3b2a1e', { roughness: 0.2 }),
    lip = mStd(o.lip || '#b8736a', { roughness: 0.5 });
  const hy = o.headY, hx = o.headX, tl = hy - 0.42;
  // Oberkörper: Brust breiter als Taille (Drehkörper), Hemd mit Krawatte, Kragen, Brusttasche, Schulterklappen
  const prof = [[0, 0], [0.13, 0.0], [0.14, 0.08], [0.155, tl * 0.55 + 0.1], [0.165, tl + 0.13], [0.135, tl + 0.2], [0.07, tl + 0.24], [0.05, tl + 0.25], [0, tl + 0.25]].map(([r, y]) => new T.Vector2(r, y));
  const torso = mesh(new T.LatheGeometry(prof, 28), shirt, g, [hx - 0.07, 0.11, 0], [0, 0, 0.1]);
  torso.scale.set(0.72, 1, 1.32);
  const front = group(g, [hx - 0.07, 0.11, 0], [0, 0, 0.1]);
  const tie = new T.Shape(); tie.moveTo(-0.012, 0); tie.lineTo(0.012, 0); tie.lineTo(0.022, -tl - 0.02); tie.lineTo(0, -tl - 0.05); tie.lineTo(-0.022, -tl - 0.02); tie.closePath();
  mesh(new T.ExtrudeGeometry(tie, { depth: 0.008, bevelEnabled: false }), navy, front, [0.116, tl + 0.17, 0], [0, Math.PI / 2, 0]);
  mesh(new T.BoxGeometry(0.02, 0.026, 0.03), navy, front, [0.114, tl + 0.175, 0]);
  for (const s of [-1, 1]) {
    mesh(new T.BoxGeometry(0.012, 0.05, 0.05), shirt, front, [0.105, tl + 0.18, s * 0.03], [s * 0.6, 0, -0.25]);          // Kragen
    mesh(new T.BoxGeometry(0.006, 0.07, 0.06), shirt, front, [0.112, tl * 0.62, -0.085 * (o.pocketR ? -1 : 1)]);           // Tasche
    // Schulterklappe mit Streifen
    const ep = group(front, [-0.01, tl + 0.2, s * 0.125], [s * -0.18, 0, 0]);
    mesh(roundBox(0.11, 0.012, 0.05, 0.005), navy, ep);
    for (let k = 0; k < (o.stripes || 0); k++) mesh(new T.BoxGeometry(0.006, 0.004, 0.052), gold, ep, [0.035 - k * 0.016, 0.007, 0]);
  }
  for (let k = 0; k < 4; k++) mesh(new T.SphereGeometry(0.0055, 8, 6), white, front, [0.118, tl * (0.12 + k * 0.2), 0.026]);  // Knöpfe
  // Beine: Hose, Schuhe
  mesh(new T.SphereGeometry(0.15, 18, 12), tr, g, [-0.02, 0.07, 0]).scale.set(1, 0.55, 1.2);
  mesh(roundBox(0.1, 0.03, 0.34, 0.012), tr, g, [-0.03, 0.155, 0]);   // Gürtel
  mesh(new T.BoxGeometry(0.035, 0.028, 0.05), gold, g, [0.03, 0.155, 0]);
  const arms = [];
  for (const s of [-1, 1]) {
    mesh(new T.CapsuleGeometry(0.07, 0.34, 6, 14), tr, g, [0.2, 0.06, s * 0.095], [0, 0, Math.PI / 2]);
    mesh(new T.CapsuleGeometry(0.056, 0.32, 6, 14), tr, g, [0.42, -0.17, s * 0.095], [0, 0, 0.08]);
    mesh(roundBox(0.25, 0.075, 0.095, 0.03), shoe, g, [0.48, -0.39, s * 0.095]);
    // Arm an der Schulter: kurzer Ärmel, Unterarm Haut, Hand
    const sh = group(g, [hx - 0.07, hy - 0.25, s * 0.205]);
    mesh(new T.CapsuleGeometry(0.05, 0.11, 6, 14), shirt, sh, [-0.012, -0.065, 0], [0, 0, 0.18]);
    mesh(new T.CapsuleGeometry(0.041, 0.12, 6, 12), skin, sh, [-0.025, -0.16, 0], [0, 0, 0.18]);
    const el = group(sh, [-0.035, -0.25, 0]);
    mesh(new T.CapsuleGeometry(0.037, 0.21, 6, 12), skin, el, [0.12, 0, 0], [0, 0, Math.PI / 2 - 0.1]);
    const hand = mesh(new T.SphereGeometry(0.038, 14, 10), skin, el, [0.255, -0.01, 0]); hand.scale.set(1.35, 0.6, 0.85);
    mesh(new T.CylinderGeometry(0.03, 0.03, 0.012, 16), o.watch && s < 0 ? navy : skin, el, [0.2, 0.005, 0], [0, 0, Math.PI / 2]);
    arms.push({ sh, el, s });
  }
  mesh(new T.CylinderGeometry(0.041, 0.047, 0.09, 16), skin, g, [hx - 0.01, hy - 0.14, 0]);
  const col = mesh(new T.CylinderGeometry(0.056, 0.066, 0.05, 20, 1, true), shirt, g, [hx - 0.02, hy - 0.155, 0], [0, 0, 0.12]); col.material.side = T.DoubleSide;
  // Kopf: Drehpunkt im Hals; +x ist das Gesicht
  const hd = group(g, [hx - 0.01, hy - 0.1, 0]);
  const head = mesh(new T.SphereGeometry(0.1, 32, 24), skin, hd, [0.0, 0.11, 0]); head.scale.set(0.98, 1.1, 0.84);
  const jaw = mesh(new T.SphereGeometry(0.07, 24, 16), skin, hd, [0.012, 0.07, 0]); jaw.scale.set(0.95, 0.92, 1.0);
  const nm = mesh(new T.SphereGeometry(0.016, 14, 10), skin, hd, [0.097, 0.088, 0], [0, 0, -0.5]); nm.scale.set(0.9, 1.7, 0.85);
  mesh(new T.CapsuleGeometry(0.004, 0.026, 4, 8), lip, hd, [0.094, 0.045, 0], [Math.PI / 2, 0, 0]);
  for (const s of [-1, 1]) {
    const ear = mesh(new T.SphereGeometry(0.024, 12, 10), skin, hd, [0.0, 0.1, s * 0.084]); ear.scale.set(0.75, 1.15, 0.35);
    const ew = mesh(new T.SphereGeometry(0.013, 14, 10), white, hd, [0.083, 0.115, s * 0.033]); ew.scale.set(0.6, 0.8, 1.15);
    mesh(new T.SphereGeometry(0.0075, 12, 8), iris, hd, [0.09, 0.115, s * 0.033]);
    mesh(new T.CapsuleGeometry(0.003, 0.026, 4, 8), hair, hd, [0.094, 0.137, s * 0.035], [Math.PI / 2 + s * 0.12, 0, 0]);   // Augenbrauen
  }
  // Haare: Kappe über Hinterkopf und Seiten, vorne Scheitel; lange Haare als Knoten
  const cap = mesh(new T.SphereGeometry(0.106, 32, 18, 0, TAU, 0, Math.PI * 0.5), hair, hd, [-0.006, 0.122, 0], [0, 0, 0.62]); cap.scale.set(1.0, 1.06, 0.9);
  const back = mesh(new T.SphereGeometry(0.096, 24, 16), hair, hd, [-0.035, 0.1, 0]); back.scale.set(0.8, 1.02, 0.87);
  if (o.long) { mesh(new T.SphereGeometry(0.045, 16, 12), hair, hd, [-0.1, 0.13, 0]); mesh(new T.TorusGeometry(0.028, 0.008, 8, 20), navy, hd, [-0.075, 0.13, 0], [0, Math.PI / 2, 0]); }
  else for (const s of [-1, 1]) mesh(new T.SphereGeometry(0.03, 12, 10), o.temple || hair, hd, [0.01, 0.13, s * 0.08]).scale.set(1, 1, 0.4);
  // Headset mit Mikrofon
  const hs = mStd('#23272d', { roughness: 0.4 }), pad = mStd('#3a3f47', { roughness: 0.8 });
  mesh(new T.TorusGeometry(0.115, 0.009, 8, 32, Math.PI), hs, hd, [-0.005, 0.11, 0], [0, Math.PI / 2, 0]);
  for (const s of [-1, 1]) { mesh(new T.CylinderGeometry(0.036, 0.036, 0.026, 24), hs, hd, [0, 0.1, s * 0.097], [Math.PI / 2, 0, 0]); mesh(new T.TorusGeometry(0.03, 0.008, 8, 24), pad, hd, [0, 0.1, s * 0.085]); }
  const micS = -1;
  const mic = new T.CatmullRomCurve3([V(0, 0.085, micS * 0.11), V(0.06, 0.05, micS * 0.1), V(0.105, 0.045, micS * 0.045)]);
  mesh(new T.TubeGeometry(mic, 14, 0.004, 6, false), hs, hd);
  mesh(new T.SphereGeometry(0.011, 10, 8), hs, hd, [0.107, 0.045, micS * 0.04]);
  g.userData = { head: hd, arms };
  return g;
}

/* ---------- Die Besatzung: Kapitän links (PF), Erster Offizier rechts (PM) ---------- */
// Hüfte so, dass die Augen am Augenpunkt des A321-Cockpits liegen (X 2,70, y 4,70, z ±0,56)
const CK = { X: 2.86, y: 3.815, z: 0.56 };
const CREW = [
  person({ shirt: '#f4f6f8', skin: '#e3bb9a', hair: '#4a3a2e', temple: '#9a958f', trousers: '#1c2433', headY: 0.86, headX: 0.08, stripes: 4, long: false, watch: true, eyes: '#4a5d6e' }),
  person({ shirt: '#f4f6f8', skin: '#b98868', hair: '#24170f', trousers: '#1c2433', headY: 0.86, headX: 0.08, stripes: 3, long: true, cheek: '#c97f6a', lip: '#9c5a52' }),
];
CREW.forEach((g, i) => { g.position.copy(P(CK.X, CK.y, (i ? 1 : -1) * CK.z)); ACF.add(g); });
const EYE = i => P(CK.X - 0.17, CK.y + 0.89, (i ? 1 : -1) * CK.z);      // Augenmitte (für Blicke, Sprechblasen, Kamera)
// Kopf und Arm stellen: yaw (rad, + = nach links), pitch (rad, + = nach unten), point: 0 … 1 (Arm zeigt nach vorn), sanft nachgeführt
const POSE = CREW.map(() => ({ yaw: 0, pitch: 0.12, point: 0, ty: 0, tp: 0.12, tpt: 0 }));
function aim(i, yaw, pitch, point) { const p = POSE[i]; p.ty = yaw; p.tp = pitch; p.tpt = point || 0; }
function placeCrew(dt) {
  const k = 1 - Math.exp(-dt * 6);
  CREW.forEach((g, i) => {
    const p = POSE[i]; p.yaw += (p.ty - p.yaw) * k; p.pitch += (p.tp - p.pitch) * k; p.point += (p.tpt - p.point) * k;
    const h = g.userData.head; h.rotation.set(0, p.yaw, -p.pitch, 'YXZ');
    // der innere Arm (zur Mitte) zeigt
    const a = g.userData.arms.find(x => x.s === (i ? -1 : 1)); a.sh.rotation.z = p.point * 1.25; a.el.rotation.z = p.point * 0.25; a.sh.rotation.x = (i ? 1 : -1) * p.point * 0.2;
  });
}
// Blick zu einem Punkt (im Rahmen des Flugzeugs): yaw und pitch aus der Augenlage
function lookAt(i, pt, point) {
  const e = EYE(i), d = pt.clone().sub(e);
  aim(i, Math.atan2(-d.z, d.x), clamp(Math.atan2(-d.y, Math.hypot(d.x, d.z)), -0.5, 0.9), point);
}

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
// PFD: Lage, Geschwindigkeitsband mit Soll, Höhenband mit gewählter Höhe, Modusanzeige (FMA). p: { spd, spdT, alt, altSel, vs, pitch, fma:[..], warn }
function drawPFD(p) {
  const s = SCR.pfdL, g = s.begin(), W = 800, H = 800, cx = 400, cy = 420;
  // Lage
  g.save(); g.beginPath(); g.rect(190, 170, 420, 470); g.clip();
  const py = cy + (p.pitch || 0) * 9;
  g.fillStyle = '#2f7fd6'; g.fillRect(0, 0, W, py); g.fillStyle = '#8a5a2b'; g.fillRect(0, py, W, H);
  g.strokeStyle = DWHT; g.lineWidth = 3; g.beginPath(); g.moveTo(0, py); g.lineTo(W, py); g.stroke();
  for (let d = -20; d <= 20; d += 5) if (d) { const y = py - d * 9, w = d % 10 ? 40 : 80; g.beginPath(); g.moveTo(cx - w, y); g.lineTo(cx + w, y); g.stroke(); }
  g.restore();
  g.strokeStyle = DYEL; g.lineWidth = 9; g.beginPath(); g.moveTo(cx - 150, cy); g.lineTo(cx - 60, cy); g.lineTo(cx - 60, cy + 22); g.moveTo(cx + 150, cy); g.lineTo(cx + 60, cy); g.lineTo(cx + 60, cy + 22); g.stroke(); g.fillStyle = DYEL; g.fillRect(cx - 8, cy - 8, 16, 16);
  // Geschwindigkeitsband
  g.fillStyle = '#5a616b'; g.fillRect(40, 170, 120, 470);
  const sy = v => cy - (v - p.spd) * 4.2;
  g.save(); g.beginPath(); g.rect(40, 170, 120, 470); g.clip();
  g.strokeStyle = DWHT; g.lineWidth = 3;
  for (let v = Math.floor((p.spd - 60) / 10) * 10; v < p.spd + 60; v += 10) { const y = sy(v); g.beginPath(); g.moveTo(140, y); g.lineTo(160, y); g.stroke(); if (v % 20 === 0) dtx(g, String(v), 128, y, DWHT, 30, 'right'); }
  if (p.spdT) { const y = sy(p.spdT); g.fillStyle = DMAG; g.beginPath(); g.moveTo(160, y); g.lineTo(176, y - 14); g.lineTo(176, y + 14); g.closePath(); g.fill(); }
  g.restore();
  g.strokeStyle = DYEL; g.lineWidth = 5; g.beginPath(); g.moveTo(30, cy); g.lineTo(170, cy); g.stroke();
  // Höhenband
  g.fillStyle = '#5a616b'; g.fillRect(640, 170, 120, 470);
  const ay = a => cy - (a - p.alt) * 0.42;
  g.save(); g.beginPath(); g.rect(640, 170, 120, 470); g.clip();
  g.strokeStyle = DWHT; g.lineWidth = 3;
  for (let a = Math.floor((p.alt - 700) / 100) * 100; a < p.alt + 700; a += 100) { const y = ay(a); g.beginPath(); g.moveTo(640, y); g.lineTo(660, y); g.stroke(); if (a % 500 === 0) dtx(g, String(a / 100).padStart(3, '0'), 668, y, DWHT, 28); }
  if (p.altSel != null) { const y = clamp(ay(p.altSel), 180, 630); g.strokeStyle = DCYN; g.lineWidth = 4; g.strokeRect(644, y - 16, 40, 32); }
  g.restore();
  if (p.altSel != null) dtx(g, String(p.altSel), 700, 150, DCYN, 34, 'center');
  g.fillStyle = '#000'; g.fillRect(650, cy - 26, 112, 52); g.strokeStyle = DYEL; g.lineWidth = 3; g.strokeRect(650, cy - 26, 112, 52);
  dtx(g, String(Math.round(p.alt / 10) * 10), 706, cy, DGRN, 34, 'center');
  g.fillStyle = '#000'; g.fillRect(50, cy - 26, 100, 52); g.strokeStyle = DYEL; g.strokeRect(50, cy - 26, 100, 52);
  dtx(g, String(Math.round(p.spd)), 100, cy, DGRN, 34, 'center');
  // FMA oben
  g.fillStyle = '#000'; g.fillRect(0, 0, W, 120);
  (p.fma || []).forEach((m, i) => { if (m) dtx(g, m[0], 80 + i * 160, 50, m[1] || DGRN, 32, 'center'); });
  g.strokeStyle = '#7d8590'; g.lineWidth = 2; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(i * 160, 10); g.lineTo(i * 160, 110); g.stroke(); }
  if (p.warn) { g.fillStyle = p.warn[1] || DRED; g.font = '700 44px ' + MONO; g.textAlign = 'center'; g.fillText(p.warn[0], cx, 720); }
  s.end();
}
// ND: Bogen, Kurs, Strecke, Wetterzellen (Radar)
function drawND(p) {
  const s = SCR.ndL, g = s.begin(), cx = 400, cy = 640, R = 520;
  g.strokeStyle = DWHT; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R, Math.PI * 1.2, Math.PI * 1.8); g.stroke();
  g.beginPath(); g.arc(cx, cy, R / 2, Math.PI * 1.2, Math.PI * 1.8); g.setLineDash([10, 10]); g.stroke(); g.setLineDash([]);
  for (let a = -36; a <= 36; a += 6) { const r = a * DEG - Math.PI / 2; g.beginPath(); g.moveTo(cx + Math.cos(r) * R, cy + Math.sin(r) * R); g.lineTo(cx + Math.cos(r) * (R + (a % 18 ? 14 : 26)), cy + Math.sin(r) * (R + (a % 18 ? 14 : 26))); g.stroke(); }
  dtx(g, String(p.hdg || 270).padStart(3, '0'), cx, cy - R - 50, DWHT, 34, 'center');
  // Wetter: grün, gelb, rot (Radar)
  for (const w of (p.wx || [])) { const [x, y, r] = w; [['#1ba33c', 1], ['#e6d21a', 0.62], ['#e5262a', 0.32]].forEach(([c, k]) => { g.fillStyle = c; g.beginPath(); g.ellipse(cx + x, cy - y, r * k * 1.2, r * k, 0.3, 0, TAU); g.fill(); }); }
  // Strecke (grün) mit Punkten
  if (p.route) { g.strokeStyle = DGRN; g.lineWidth = 4; g.beginPath(); p.route.forEach(([x, y], i) => i ? g.lineTo(cx + x, cy - y) : g.moveTo(cx + x, cy - y)); g.stroke(); p.route.forEach(([x, y, n]) => { if (n) { g.strokeStyle = DWHT; g.strokeRect(cx + x - 8, cy - y - 8, 16, 16); dtx(g, n, cx + x + 14, cy - y - 18, DWHT, 26); } }); }
  // Flugzeug
  g.strokeStyle = DYEL; g.lineWidth = 6; g.beginPath(); g.moveTo(cx, cy - 30); g.lineTo(cx, cy + 40); g.moveTo(cx - 34, cy); g.lineTo(cx + 34, cy); g.moveTo(cx - 14, cy + 34); g.lineTo(cx + 14, cy + 34); g.stroke();
  g.fillStyle = '#000'; g.fillRect(0, 0, 800, 70); dtx(g, 'GS 210  TAS 228', 20, 36, DWHT, 28); if (p.rwy) dtx(g, p.rwy, 780, 36, DMAG, 30, 'right');
  if (p.wx && p.wx.length) dtx(g, 'WXR', 20, 760, DGRN, 28);
  s.end();
}
// ECAM oben: Triebwerke (einfach) und Meldungen
function drawEWD(msgs) {
  const s = SCR.ewd, g = s.begin();
  for (const x of [230, 570]) { g.strokeStyle = DWHT; g.lineWidth = 4; g.beginPath(); g.arc(x, 200, 110, Math.PI * 0.8, Math.PI * 2.05); g.stroke(); g.strokeStyle = DGRN; g.lineWidth = 6; g.beginPath(); g.moveTo(x, 200); g.lineTo(x + Math.cos(Math.PI * 1.25) * 100, 200 + Math.sin(Math.PI * 1.25) * 100); g.stroke(); dtx(g, '42.6', x + 40, 250, DGRN, 34, 'center'); }
  dtx(g, 'N1 %', 400, 120, DWHT, 28, 'center');
  g.strokeStyle = DWHT; g.lineWidth = 2; g.beginPath(); g.moveTo(20, 470); g.lineTo(780, 470); g.stroke();
  (msgs || []).forEach((m, i) => dtx(g, m[0], 40, 520 + i * 48, m[1] || DGRN, 32));
  s.end();
}
// SD: Systembild, hier nur die Uhr und die Seite STATUS (leer)
function drawSD() { const s = SCR.sd, g = s.begin(); dtx(g, 'STATUS', 400, 60, DWHT, 34, 'center'); dtx(g, 'NORMAL', 400, 400, DGRN, 34, 'center'); dtx(g, 'TAT +6 °C   SAT +4 °C', 40, 740, DWHT, 26); s.end(); }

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
{ const o = new T.Object3D(); AK.gsfMatrix(0, 72, 0).decompose(o.position, o.quaternion, o.scale); ANK.fcu = { p: o.position.clone(), n: V(0, 0, 1).applyQuaternion(o.quaternion) }; }
ANK.stick = { p: P(2.55, 4.0, -0.98), n: V(0, 1, 0) };
const fcuLit = (k, on) => (AK.lit[k] || []).forEach(m => AK.setLit(m, on ? 1 : 0));
// Hauptwarn- (rot) und Hauptvorsichtsleuchten (gelb) auf dem Blendschutz
const MW = [], MC = [];
for (const sd of [-1, 1]) for (const [y, col, L] of [[42, '#ff2a2a', MW], [84, '#ffb000', MC]]) {
  const m = new T.MeshBasicMaterial({ color: lin(col), transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
  const q = new T.Mesh(new T.PlaneGeometry(0.03, 0.024), m); AK.gsfMatrix(sd * 640, y, 0.0072).decompose(q.position, q.quaternion, q.scale); q.raycast = () => {}; ACF.add(q); L.push(m);
}
let fcuKey = '';
function setFCU(s) { const k = JSON.stringify(s); if (k === fcuKey) return; fcuKey = k; AK.drawFCU(s.f); fcuLit('ap1', s.ap); fcuLit('ap2', 0); fcuLit('athr', s.athr); fcuLit('fd', s.fd); fcuLit('appr', s.appr); fcuLit('fcuLoc', s.appr); }

/* ---------- Markierung: ein pulsierender Rahmen um das, worauf es ankommt ---------- */
// Rahmen mit runden Ecken in der Grösse des Ziels (Breite, Höhe in m), auf dessen Fläche gelegt
const MARK_SIZE = { pfdL: [0.2, 0.2], pfdR: [0.2, 0.2], ndL: [0.2, 0.2], ndR: [0.2, 0.2], ewd: [0.2, 0.2], sd: [0.2, 0.2], fcu: [0.58, 0.12], mcdu: [0.15, 0.13], stick: [0.12, 0.12] };
const MARK = (function () {
  const m = new T.MeshBasicMaterial({ color: lin('#d6246e'), transparent: true, opacity: 0.9, toneMapped: false, depthTest: false, side: T.DoubleSide });
  const geos = {};
  function frame(w, h) {
    const k = w + 'x' + h; if (geos[k]) return geos[k];
    const r = Math.min(w, h) * 0.18, t = 0.008, sh = (W, H, R) => { const s = new T.Shape(); s.moveTo(-W / 2 + R, -H / 2); s.lineTo(W / 2 - R, -H / 2); s.quadraticCurveTo(W / 2, -H / 2, W / 2, -H / 2 + R); s.lineTo(W / 2, H / 2 - R); s.quadraticCurveTo(W / 2, H / 2, W / 2 - R, H / 2); s.lineTo(-W / 2 + R, H / 2); s.quadraticCurveTo(-W / 2, H / 2, -W / 2, H / 2 - R); s.lineTo(-W / 2, -H / 2 + R); s.quadraticCurveTo(-W / 2, -H / 2, -W / 2 + R, -H / 2); return s; };
    const o = sh(w + 2 * t, h + 2 * t, r + t); o.holes.push(sh(w, h, r)); return (geos[k] = new T.ShapeGeometry(o, 8));
  }
  const ring = new T.Mesh(frame(0.2, 0.2), m); ring.renderOrder = 20; ACF.add(ring); ring.visible = false;
  return { ring, m, frame };
})();
function placeMark(id, t) {
  const a = id && ANK[id]; MARK.ring.visible = !!a; if (!a) return;
  const sz = MARK_SIZE[id] || [0.2, 0.2]; MARK.ring.geometry = MARK.frame(sz[0] + 0.02, sz[1] + 0.02);
  MARK.ring.position.copy(a.p).addScaledVector(a.n, 0.012);
  // Rahmen aufrecht halten: x quer zur Normalen in der Waagrechten
  const n = a.n.clone().normalize(), xa = V(0, 1, 0).cross(n); if (xa.lengthSq() < 1e-6) xa.set(0, 0, 1); xa.normalize(); const ya = n.clone().cross(xa).normalize();
  MARK.ring.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(xa, ya, n));
  const s = 1 + 0.04 * Math.sin(t * 5); MARK.ring.scale.set(s, s, s); MARK.m.opacity = 0.7 + 0.3 * Math.sin(t * 5);
}

/* ---------- Himmel (wie in der Druckkabine) ---------- */
const SKY = (function () {
  const g = new T.SphereGeometry(1400, 32, 16), col = new Float32Array(g.attributes.position.count * 3);
  g.setAttribute('color', new T.BufferAttribute(col, 3));
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true, depthWrite: false, toneMapped: false })); m.renderOrder = -10; scene.add(m);
  const cvs = document.createElement('canvas'); cvs.width = cvs.height = 512; const cg = cvs.getContext('2d');
  let sd = 7; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  for (let i = 0; i < 1400; i++) { const x = rnd() * 512, y = rnd() * 512, r = 6 + rnd() * 30, gr = cg.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.33)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); cg.fillStyle = gr; cg.beginPath(); cg.arc(x, y, r, 0, TAU); cg.fill(); }
  const tex = new T.CanvasTexture(cvs); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(14, 14); tex.encoding = T.sRGBEncoding;
  const clouds = new T.Mesh(new T.CircleGeometry(1300, 48), new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.9, depthWrite: false })); clouds.rotation.x = -Math.PI / 2; clouds.position.y = -160; clouds.renderOrder = -9; scene.add(clouds);
  const base = new T.Mesh(new T.CircleGeometry(1300, 48), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false })); base.rotation.x = -Math.PI / 2; base.position.y = -162; base.renderOrder = -9.5; scene.add(base);
  return { m: g, mesh: m, clouds, base, col, h: -1 };
})();
function placeSky(hft) {
  const k = Math.round(clamp(hft, 0, 45000) / 500) + (isDark() ? 1000 : 0); if (k === SKY.h) return; SKY.h = k;
  const u = clamp(hft / 40000, 0, 1), dark = isDark();
  const top = new T.Color(dark ? '#02040a' : '#2a6cc4').lerp(new T.Color(dark ? '#000003' : '#0b2a6e'), u), hor = new T.Color(dark ? '#16223a' : '#d6e6f4').lerp(new T.Color(dark ? '#0d1730' : '#8fb4e3'), u);
  const p = SKY.m.attributes.position;
  for (let i = 0; i < p.count; i++) { const h = clamp(p.getY(i) / 1400, -1, 1), w = Math.pow(Math.max(0, h), 0.55); const c = hor.clone().lerp(top, w); if (h < 0) c.copy(hor); SKY.col.set([c.r, c.g, c.b].map(x => Math.pow(x, 2.2)), i * 3); }
  p.needsUpdate = true; SKY.m.attributes.color.needsUpdate = true;
  SKY.clouds.material.opacity = dark ? 0.22 : 0.7; SKY.base.material.color.set(dark ? '#141d2e' : '#b9cde4'); SKY.base.material.opacity = dark ? 0.85 : 0.55;
}

/* ---------- Draussen: Landschaft mit Feldern, Wald, Fluss, Dörfern und Piste; Quellwolken; Gewitterzelle ---------- */
// Das Flugzeug steht still, die Landschaft liegt je nach Höhe tiefer (verkürzt, damit sie in die Himmelskugel passt).
const LAND = (function () {
  const g = new T.Group(); scene.add(g);
  const o0 = P(0, 0, 0), FWD = Math.sign(o0.x - P(10, 0, 0).x) || 1;
  let sd = 11; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const N = 2048, cv = document.createElement('canvas'); cv.width = cv.height = N; const c = cv.getContext('2d');
  c.fillStyle = '#7d9a5a'; c.fillRect(0, 0, N, N);
  const fields = ['#8fae62', '#a7b86a', '#c9c07a', '#6f8f4c', '#b59a68', '#9bb36f', '#d2c88a', '#7a9455', '#a38a5c'];
  for (let i = 0; i < 2600; i++) {   // Felder: gedrehte Rechtecke in Streifen
    const x = rnd() * N, y = rnd() * N, w = 14 + rnd() * 46, h = 8 + rnd() * 26, a = (rnd() < 0.7 ? 0.25 : 1.1) + rnd() * 0.15;
    c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = fields[(rnd() * fields.length) | 0]; c.globalAlpha = 0.85; c.fillRect(-w / 2, -h / 2, w, h); c.restore();
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 90; i++) {    // Wälder
    const x = rnd() * N, y = rnd() * N, r = 20 + rnd() * 70;
    for (let k = 0; k < 26; k++) { c.fillStyle = rnd() < 0.5 ? '#3f5a32' : '#4a6a3a'; c.beginPath(); c.arc(x + (rnd() - 0.5) * r * 1.6, y + (rnd() - 0.5) * r, r * (0.2 + rnd() * 0.3), 0, TAU); c.fill(); }
  }
  c.strokeStyle = '#5d86a8'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, N * 0.3);   // Fluss
  for (let x = 0; x <= N; x += 64) c.lineTo(x, N * 0.3 + Math.sin(x / 210) * 90 + Math.sin(x / 57) * 18); c.stroke();
  c.fillStyle = '#6d9bc0'; c.beginPath(); c.ellipse(N * 0.22, N * 0.72, 120, 60, 0.4, 0, TAU); c.fill();         // See
  c.strokeStyle = '#a9a49a'; c.lineWidth = 2.5;                                                                  // Strassen
  for (let i = 0; i < 14; i++) { c.beginPath(); let x = rnd() * N, y = rnd() * N; c.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (rnd() - 0.5) * 300; y += (rnd() - 0.5) * 300; c.lineTo(x, y); } c.stroke(); }
  for (let i = 0; i < 40; i++) {    // Dörfer
    const x = rnd() * N, y = rnd() * N;
    for (let k = 0; k < 30; k++) { c.fillStyle = rnd() < 0.55 ? '#b5655a' : '#d8d2c6'; c.fillRect(x + (rnd() - 0.5) * 60, y + (rnd() - 0.5) * 60, 4 + rnd() * 4, 4 + rnd() * 4); }
  }
  const tex = new T.CanvasTexture(cv); tex.encoding = T.sRGBEncoding; tex.anisotropy = 8;
  const R = 1350;
  const groundM = new T.MeshLambertMaterial({ map: tex, polygonOffset: true, polygonOffsetFactor: 6, polygonOffsetUnits: 6 });
  const ground = new T.Mesh(new T.CircleGeometry(R, 72), groundM); ground.rotation.x = -Math.PI / 2; ground.renderOrder = -8; g.add(ground);
  // Dunst zum Horizont: Ring, der aussen deckend in der Horizontfarbe wird
  const hc = document.createElement('canvas'); hc.width = 4; hc.height = 256; const hg = hc.getContext('2d'), gr = hg.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.25)'); gr.addColorStop(0.8, 'rgba(255,255,255,0.85)'); gr.addColorStop(1, 'rgba(255,255,255,1)');
  hg.fillStyle = gr; hg.fillRect(0, 0, 4, 256);
  const hazeT = new T.CanvasTexture(hc);
  const ringG = new T.RingGeometry(R * 0.12, R, 72, 1);
  { const uv = ringG.attributes.uv, pos = ringG.attributes.position; for (let i = 0; i < uv.count; i++) { const r = Math.hypot(pos.getX(i), pos.getY(i)); uv.setXY(i, 0.5, 1 - (r - R * 0.12) / (R * 0.88)); } }
  const hazeM = new T.MeshBasicMaterial({ map: hazeT, transparent: true, depthWrite: false, toneMapped: false });
  const haze = new T.Mesh(ringG, hazeM); haze.rotation.x = -Math.PI / 2; haze.position.y = 4; haze.renderOrder = -7; g.add(haze);
  // Piste 45 m × 2500 m (verkürzt auf 900 m) mit Markierungen und Anflugbefeuerung
  const rc = document.createElement('canvas'); rc.width = 128; rc.height = 2048; const r2 = rc.getContext('2d');
  r2.fillStyle = '#3b3e43'; r2.fillRect(0, 0, 128, 2048);
  r2.fillStyle = '#eef0f2';
  for (let y = 120; y < 1900; y += 70) r2.fillRect(62, y, 4, 36);                    // Mittellinie
  for (let k = 0; k < 8; k++) { r2.fillRect(10 + k * 7 + (k > 3 ? 52 : 0), 2000, 4, 40); r2.fillRect(10 + k * 7 + (k > 3 ? 52 : 0), 8, 4, 40); } // Schwellen
  r2.fillRect(28, 1800, 16, 70); r2.fillRect(84, 1800, 16, 70); r2.fillRect(28, 178, 16, 70); r2.fillRect(84, 178, 16, 70);   // Aufsetzzone
  r2.fillRect(2, 0, 2, 2048); r2.fillRect(124, 0, 2, 2048);
  const rt = new T.CanvasTexture(rc); rt.encoding = T.sRGBEncoding; rt.anisotropy = 8;
  const rwy = new T.Group(); g.add(rwy);
  const strip = new T.Mesh(new T.PlaneGeometry(45, 900), new T.MeshLambertMaterial({ map: rt })); strip.rotation.x = -Math.PI / 2; strip.rotation.z = Math.PI / 2; strip.position.y = 0.3; rwy.add(strip);
  const grass = new T.Mesh(new T.PlaneGeometry(150, 980), new T.MeshLambertMaterial({ color: lin('#86a463') })); grass.rotation.x = -Math.PI / 2; grass.rotation.z = Math.PI / 2; grass.position.y = 0.15; rwy.add(grass);
  const lm = new T.MeshBasicMaterial({ color: '#fff6d8', toneMapped: false });
  for (let k = 1; k <= 10; k++) { const b = new T.Mesh(new T.BoxGeometry(1, 0.5, k % 3 === 0 ? 14 : 3), lm); b.position.set(-FWD * (450 + k * 30), 0.6, 0); rwy.add(b); }
  // Quellwolken: Gruppen aus Kugeln, unten flach
  const cm = new T.MeshLambertMaterial({ color: '#ffffff', emissive: '#9fb0c4', emissiveIntensity: 0.35 });
  const cu = new T.Group(); g.add(cu);
  for (let i = 0; i < 34; i++) {
    const a = rnd() * TAU, d = 250 + rnd() * 950, cl = new T.Group(), s = 18 + rnd() * 30;
    for (let k = 0; k < 9; k++) { const m = new T.Mesh(new T.SphereGeometry(1, 14, 10), cm); const rr = s * (0.45 + rnd() * 0.5); m.scale.set(rr * 1.2, rr * 0.85, rr); m.position.set((rnd() - 0.5) * s * 2.2, rr * 0.5 + rnd() * s * 0.5, (rnd() - 0.5) * s * 1.6); cl.add(m); }
    cl.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); cl.userData.f = 0.35 + rnd() * 0.4; cu.add(cl);
  }
  // Gewitterzelle (Cumulonimbus) vorne links
  const cbM = new T.MeshLambertMaterial({ color: '#8a929e', emissive: '#2c3440', emissiveIntensity: 0.4 }), cbTop = new T.MeshLambertMaterial({ color: '#e8ecf1', emissive: '#7d8a9a', emissiveIntensity: 0.3 });
  const cb = new T.Group(); g.add(cb);
  for (let k = 0; k < 26; k++) { const m = new T.Mesh(new T.SphereGeometry(1, 16, 12), k < 18 ? cbM : cbTop); const y = k < 18 ? (k / 18) * 520 : 540 + (rnd() - 0.5) * 40; const rr = k < 18 ? 70 + rnd() * 50 : 120 + rnd() * 60; m.position.set((rnd() - 0.5) * 120 + (k < 18 ? 0 : (rnd() - 0.2) * 260), y, (rnd() - 0.5) * 120); m.scale.set(rr, k < 18 ? rr * 0.9 : rr * 0.35, rr); cb.add(m); }
  cb.position.set(FWD * 950, 0, -260);
  const rain = new T.Mesh(new T.CylinderGeometry(90, 120, 300, 24, 1, true), new T.MeshBasicMaterial({ color: '#5b6573', transparent: true, opacity: 0.35, depthWrite: false, side: T.DoubleSide })); rain.position.y = 150; cb.add(rain);
  return { g, grassM: grass.material, ground, haze, hazeM, groundM, rwy, cu, cb, cbM, cm, o0, FWD };
})();
// hft: Höhe in Fuss; storm: Gewitterzelle zeigen
function placeLand(on, hft, storm) {
  LAND.g.visible = on; SKY.clouds.visible = SKY.base.visible = !on; if (!on) return;
  const dark = isDark(), landed = hft < 20, h = landed ? 0 : Math.min(420, 60 + hft * 0.14);
  LAND.g.position.set(LAND.o0.x, LAND.o0.y - h, LAND.o0.z);
  LAND.rwy.visible = hft < 3500; LAND.rwy.position.x = landed ? -LAND.FWD * 150 : LAND.FWD * 720; LAND.rwy.position.z = landed ? 0 : -75; LAND.rwy.rotation.y = landed ? 0 : 0.05 * LAND.FWD;
  LAND.cu.children.forEach(cl => { cl.position.y = h * cl.userData.f + (hft > 8000 ? -h * 0.25 : 0); cl.visible = !landed; });
  LAND.cb.visible = !!storm;
  LAND.hazeM.color.set(dark ? '#16223a' : '#d6e6f4').lerp(new T.Color(dark ? '#0d1730' : '#8fb4e3'), clamp(hft / 40000, 0, 1));
  LAND.groundM.color.set(dark ? '#3a4458' : '#ffffff'); LAND.grassM.color.copy(lin(dark ? '#2c3a30' : '#86a463')); LAND.cm.color.set(dark ? '#59657a' : '#ffffff'); LAND.cm.emissive.set(dark ? '#1a2333' : '#9fb0c4');
}
