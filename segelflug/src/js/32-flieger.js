// Flugzeuge im Bild: das eigene mit Cockpit (OWN) und einfache für die anderen (GHOSTS); aus der Ferne grösser gezeichnet.
const headRot = t => (90 - t) * DEG;
const OWN = makeASK21({ tip: '#d0202e' }); OWN.rotation.order = 'YXZ'; scene.add(OWN);
const GHOSTS = []; (function () {
  const L = makeASK21({ lite: true, tip: '#ff00ff' }), tip = L.userData.tip; L.traverse(o => { o.userData = {}; });
  for (let i = 0; i < 9; i++) { const g = L.clone(), m = tip.clone(); g.traverse(o => { if (o.material === tip) o.material = m; }); g.rotation.order = 'YXZ'; g.visible = false; g.userData = { m }; scene.add(g); GHOSTS.push(g); }
})();
// Längsneigung aus Anstellwinkel und Bahnwinkel (Lehrwert für den Anstellwinkel)
const pitchOf = (v, vs, m, bank) => { const cl = 2 * m * G0 / (1.1 * v * v * 17.95) / Math.cos((bank || 0) * DEG); return clamp(9 * (cl - 0.75), -6, 9) + clamp(vs / v / DEG, -12, 12); };
const AC = { x: 0, y: 2, z: 0, h: 2000, hdg: 45, bank: 0, pitch: 0, v: 25, vs: 0, air: 0, on: true, roll: 0 };
const gset = (i, o) => { const g = GHOSTS[i]; g.visible = !!o; if (!o) return; g.position.set(o.x, o.y, o.z); g.rotation.set((o.bank || 0) * DEG, headRot(o.hdg), (o.pitch || 0) * DEG); g.userData.px = o.px || 40; g.userData.m.color.set(o.c); };
const ghostsOff = n => { for (let i = n || 0; i < GHOSTS.length; i++) GHOSTS[i].visible = false; };
const big = (g, px, near) => g.scale.setScalar(clamp(camera.position.distanceTo(g.position) * PX.k * px / SPAN, 1, near || 400));
let ownPx = 60;
function placeOwn() { OWN.visible = AC.on; OWN.position.set(AC.x, AC.y, AC.z); OWN.rotation.set(AC.bank * DEG, headRot(AC.hdg), AC.pitch * DEG); }
function scalePlanes() { const k = phone() ? 0.72 : 1; if (inCab(S.view)) OWN.scale.setScalar(1); else big(OWN, (S.view === 'chase' ? 150 : S.view === 'side' && S.mode !== 'th' ? 170 : ownPx) * k); for (const g of GHOSTS) if (g.visible) big(g, (S.view === 'side' && S.mode !== 'th' ? 120 : g.userData.px) * k); }
