// Gegenstände am Flugzeug: Dejans A321neo mit Cockpit (Drehpunkt am Hauptfahrwerk), glühende Bremsen, Schatten und Lichter.
const group = (parent, pos) => { const g = new T.Group(); if (pos) g.position.set(...pos); if (parent) parent.add(g); return g; };
const craft = new T.Group(); craft.rotation.order = 'YZX'; scene.add(craft);
let A321 = null; const FANS = [], ACL = [], INNER = ['cabin', 'interior', 'cargo', 'fuel', 'hyd', 'elec', 'pneu', 'ac', 'oxy', 'water', 'fire', 'nav', 'apu', 'struct'];
const HOTB = [];                                                        // Bremsen links und rechts: eigene Werkstoffe, damit sie glühen können
const ENGP = [V(6, 2.1, -5.75), V(6, 2.1, 5.75)];                       // Triebwerke links und rechts im Rahmen von craft (unten gemessen)
try {
  A321 = window.makeA321Kabine(T, renderer);
  for (const k of INNER) if (A321.G[k]) A321.G[k].visible = false;
  A321.ROOT.traverse(c => {
    if (c.isSprite && c.userData && /^(nav|strobe|land|beaconT|beaconB)$/.test(c.userData.kind)) { ACL.push(c); c.material.toneMapped = false; c.material.depthWrite = false; }
    else if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false;
    if (c.isMesh && /^Carbon brakes/.test(c.userData.sub || '')) { c.material = c.material.clone(); c.material.emissive = new T.Color(0, 0, 0); HOTB.push(c); } });
  if (A321.G.glow) A321.G.glow.visible = true;
  A321.ROOT.position.set(-(A321.OX - 21.97), 0, 0); craft.add(A321.ROOT);
  for (const f of A321.fans) FANS.push({ set: v => f.set(v), a: 0, w: 0.2, target: 0.2 });
} catch (e) { console.error('A321', e); craft.add(makeJet(44.5, '#d6246e')); }
const L1 = o => o.traverse(c => c.layers.set(1));
L1(craft); sunL.layers.enable(1); hemiL.layers.enable(1); camera.layers.enable(1);   // eigene Ebene: im Cockpit wird das Flugzeug in einem zweiten Durchgang gezeichnet
renderer.localClippingEnabled = true;                                   // für das aufgeschnittene Rad
let cfgNow = '';
function setCfg(g, c, spd, yaw) { const key = [g, c, spd, yaw || 0].map(v => v.toFixed(2)).join('/'); if (!A321 || key === cfgNow) return; cfgNow = key; A321.pose({ gear: g < 0.5 ? 4 * g ** 3 : 1 - Math.pow(-2 * g + 2, 3) / 2, conf: c, spoiler: spd, yaw: yaw || 0 }); }
const revNow = [-1, -1];
function setRev(l, r) { if (A321) for (const E of A321.ENG) { const i = E.side > 0 ? 0 : 1, k = Math.round((i ? r : l) * 25) / 25; if (revNow[i] !== k) { revNow[i] = k; E.setReverser(k); } } }
const _gc = new T.Color(), glowOf = t => { const k = smooth(t, 420, 1150); return _gc.setRGB(2.2 * k, 0.75 * k * k, 0.2 * k * k * k); };
function setGlow(t) { for (const m of HOTB) m.material.emissive.copy(glowOf(t)); }
const shTex = cnvT(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,0.42)'); g.addColorStop(0.6, 'rgba(0,0,0,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }, false);
const blobs = [0, 1].map(() => { const b = new T.Mesh(new T.PlaneGeometry(44, 38), new T.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -9, polygonOffsetUnits: -40, toneMapped: false })); b.rotation.x = -Math.PI / 2; b.renderOrder = 8; scene.add(b); return b; });
function acLights(time) {
  const d = U.uDark.value > 0.5, ph = time % 1.2, strobe = ph < 0.05 || (ph > 0.15 && ph < 0.2), b = time % 1.0, off = S.view === 'cockpit';
  for (const c of ACL) { const k = c.userData.kind, z = c.userData.size || 1; let sc = 0.001;
    if (!off) { if (k === 'nav') sc = z * (d ? 1.25 : 0.55); else if (k === 'land') sc = d ? 3.2 : 1.5; else if (k === 'strobe') sc = strobe ? (d ? 6 : 3) : 0.001;
      else if (k === 'beaconT') sc = b < 0.12 ? (d ? 3.4 : 1.6) : 0.001; else if (k === 'beaconB') sc = b > 0.5 && b < 0.62 ? (d ? 3.4 : 1.6) : 0.001; }
    c.scale.setScalar(sc); }
}
