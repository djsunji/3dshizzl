// Das Cockpit: der A321neo mit Kabine und Cockpit (aus a321neo, siehe a321neo/src/a321-auszug.js), zwei Piloten, Anzeigen auf den
// Bildschirmen und die Welt draussen: Landschaft, Piste, Rollweg und ein zweiter A321neo. Aufbau wie in crm-tem/.
// Koordinaten: P(X, y, z) mit X von der Nase nach hinten (m), y ab Boden nach oben, z nach rechts (Kapitän links, z < 0).
let E;
try { E = window.makeA321Kabine(T, renderer); } catch (e) { console.error('A321', e); fail('The aircraft could not be built.'); throw e; }
const P = E.PK, ACF = E.ROOT;
const CKP = group(scene); CKP.add(ACF);
// Was man sieht: Rumpf, Ruder, Kabine, Cockpit, Triebwerke; keine Systeme
const SHOW = { skin: 1, surf: 1, doorP: 1, struct: 0, cabin: 1, interior: 1, cargo: 0, fc: 0, fuel: 0, hyd: 0, elec: 0, pneu: 0, ac: 0, oxy: 0, water: 0, fire: 0, gear: 1, lights: 0, nav: 1, apu: 0, doors: 0, eng: 1, dims: 0, glow: 0 };
if (E.pose) E.pose({ gear: 1, conf: 4 });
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
