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

// Durchsichtige Menschen mit Gehirn, Herz und Adern (gemeinsam/glasmensch.js); userData: head, arms[{ sh, el, s }]
const GM = makeGlasmensch(T, { linear: true, low: matchMedia('(pointer: coarse)').matches });

/* ---------- Die Besatzung: Kapitän links (PF), Erster Offizier rechts (PM) ---------- */
// Hüfte so, dass die Augen am Augenpunkt des A321-Cockpits liegen (X 2,70, y 4,70, z ±0,56)
const CK = { X: 2.86, y: 3.815, z: 0.56 };
const CREW = [
  GM.person({ tint: '#8fc0ff', stripes: 4, headset: true }),
  GM.person({ tint: '#74dcc6', stripes: 3, headset: true }),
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
