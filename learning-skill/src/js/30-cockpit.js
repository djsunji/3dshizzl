// Das Cockpit des A321neo (aus a321neo, siehe a321neo/src/a321-auszug.js): Rumpf, Sitze, Besatzung und Bildschirme.
// Punkte im Rahmen des Flugzeugs = Welt: x nach vorn, y ab Boden, z nach rechts.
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

/* ---------- Menschen: durchsichtige Figuren (gemeinsam/glasmensch.js) ---------- */
const GM = makeGlasmensch(T, { low: matchMedia('(pointer:coarse)').matches, linear: true });
const CREW = [GM.person({ tint: '#8fc0ff', stripes: 4, headset: true }), GM.person({ tint: '#74dcc6', stripes: 3, headset: true })];
CREW.forEach(g => ACF.add(g));
const EYE = V(...R.EYE);
// Punkte des Cockpits: a321neo rechnet mit x nach hinten und z nach links
const L2W = (x, y, z) => V(21.74 - x, y + 3.82, -z);
const OVP = (xm, ym, h) => { const Y = 0.9811 - ym / 1000, c = Math.cos(24 * DEG), s = Math.sin(24 * DEG); return L2W(3.06 + c * Y, 1.06 + s * Y, 0.40 - xm / 1000).add(V(-s, -c, 0).multiplyScalar(h || 0)); };   // Überkopfpaneel, mm ab oben links
const PEP = (xm, ym) => V(18.788 - ym / 1000, 3.765, -0.25 + xm / 1000);                                                                                       // Deckel des Mittelsockels
/* Schnitt: die linke Seite des Rumpfs wegnehmen, damit man von der Seite hineinsieht */
const CUTP = [new T.Plane(V(0, 0, 1), 0.86)], CUTM = new Set();
ACF.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(m => CUTM.add(m)); });
CREW.forEach(g => g.traverse(o => { if (o.isMesh) CUTM.delete(o.material); }));
let cutOn = null;
function setCut(on) { if (on === cutOn) return; cutOn = on; CUTM.forEach(m => { m.clippingPlanes = on ? CUTP : null; m.needsUpdate = true; }); }
/* ---------- Besatzung: sitzt am Augpunkt, beide Hände folgen Punkten im Raum ---------- */
const HIP = [0, 1].map(i => V(18.15, 3.815, i ? 0.56 : -0.56)), UL = 0.27;
CREW.forEach((g, i) => g.position.copy(HIP[i]));
// Ruhelage der Hände [links, rechts] je Person
const REST = [[V(18.45, 4.15, -1.04), V(18.5, 4.0, -0.2)], [V(18.5, 4.0, 0.2), V(18.45, 4.15, 1.04)]];
const HAND = REST.map(a => a.map(p => p.clone()));
const _s = V(), _t = V();
// Neigung nach vorn und Drehung, mit denen die Schulter k das Ziel erreicht
function leanFor(i, k, p) {
  _t.copy(p).sub(HIP[i]); let lo = 0, hi = 0.75; const d = l => { _s.set(0.01 * Math.cos(l) + 0.61 * Math.sin(l), 0.61 * Math.cos(l) - 0.01 * Math.sin(l), k ? 0.205 : -0.205); return _s.distanceTo(_t); };
  if (d(0) < 2 * UL - 0.02) return 0; for (let q = 0; q < 14; q++) { const m = (lo + hi) / 2; if (d(m) < 2 * UL - 0.02) hi = m; else lo = m; } return hi;
}
// look: Punkt, auf den die Person schaut (oder null); nod: Kopf in Ruhe leicht gesenkt
function poseCrew(look) {
  CREW.forEach((g, i) => {
    const l = Math.max(leanFor(i, 0, HAND[i][0]), leanFor(i, 1, HAND[i][1])), q = look && look[i]; let h = [0, 0, l * 0.6 - 0.1];
    if (q) { _t.copy(q).sub(HIP[i]); const x = _t.x - 0.2 - 0.5 * Math.sin(l), y = _t.y - 0.85, z = _t.z; h = [0, clamp(-Math.atan2(z, Math.max(0.15, x)), -0.9, 0.9), clamp(Math.atan2(y, Math.hypot(x, z)) + 0.35, -0.7, 0.4) + l * 0.7]; }
    const o = g.userData.hr || (g.userData.hr = h.slice()); for (let k = 0; k < 3; k++) o[k] += (h[k] - o[k]) * 0.14;
    GM.pose(g, { lean: l, head: o, hands: HAND[i].map(p => p.clone().sub(HIP[i])) });
  });
}
/* Zwei Leuchtflecken im Kopf: vorn bewusste Kontrolle (gelb), hinten unten Routine (grün) */
const softTex = (() => { const k = canvasTex(128, 128), g = k.g, r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,.75)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return k.t; })();
const LOBE = CREW.map(g => [['#ffab1a', [0.052, 0.15, 0]], ['#12e0a8', [-0.052, 0.078, 0]]].map(([c, p]) => { const m = new T.Sprite(new T.SpriteMaterial({ map: softTex, color: lin(c), transparent: true, depthWrite: false, depthTest: false, toneMapped: false })); m.position.set(...p); m.renderOrder = 9; m.raycast = () => {}; g.userData.hd.add(m); return m; }));
// att 0 … 1: Anteil bewusster Kontrolle; on: Leuchten sichtbar
function setBrain(i, att, on, t) { LOBE[i].forEach((m, k) => { const v = k ? 1 - att : att, p = 1 + 0.08 * Math.sin(t * (k ? 3 : 7)); m.visible = on; m.scale.setScalar((0.035 + 0.115 * v) * p); m.material.opacity = 0.25 + 0.7 * v; }); }
