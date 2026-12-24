// Dejans E195-E2 (Drehpunkt am Boden zwischen den Hauptfahrwerken; Ruder, Klappen, Spoiler, Fahrwerk) mit Schatten, Lichtern, Rauch
// (aus steilanflug/src/js/30-objekte.js, dort steht es zuerst).
const craft = new T.Group(); craft.rotation.order = 'YZX'; scene.add(craft);
const body = new T.Group(); craft.add(body);
let E195 = null; const ACL = [], EYE = V(20.75 - 3.0 - 0.66, 3.35, -0.5);       // Augpunkt des linken Piloten, etwa
try {
  E195 = window.makeE195(T, renderer);
  E195.ROOT.traverse(c => { if (c.isSprite && c.userData && c.userData.kind) { ACL.push(c); c.material.toneMapped = false; } else if (c.userData && c.userData.kind) c.visible = false; if (c.isMesh) c.castShadow = true; });
  E195.G.glow.visible = true; E195.ROOT.position.set(-0.66, -0.15, 0); body.add(E195.ROOT);
} catch (e) { console.error('E195', e); }
const NGY = E195 ? E195.gearN.grp.position.clone() : null, MGP = E195 ? E195.gearM.map(m => m.grp.position.clone()) : [];
const SPP = V(-3, 3, 6); if (E195) { craft.updateMatrixWorld(true); const L = E195.surfs.filter(u => u.type === 'mfs' && u.piv.getWorldPosition(V()).z > 0).map(u => u.piv.getWorldPosition(V())); if (L.length) { SPP.set(0, 0, 0); L.forEach(p => SPP.add(p)); SPP.multiplyScalar(1 / L.length); } }   // Mitte der Spoiler rechts
// Spoilerklappen: eigenes Material, damit die Flügelansicht sie einfärben kann
const SPM = []; if (E195) for (const u of E195.surfs) if (u.type === 'mfs') u.piv.traverse(m => { if (m.isMesh && !Array.isArray(m.material)) { m.material = m.material.clone(); m.material.side = T.DoubleSide; SPM.push({ m: m.material, c: m.material.color.clone() }); } }); const SPC = lin('#ff9f1c');
// s: Zustand aus SA (Winkel in rad). sp: Spoiler im Steep-Modus, gsp: am Boden, el: Höhenruder −1 … 1
function setAc(s) {
  if (!E195) return; const f = s.flap, g = s.gear, sp = Math.max(s.sp * 0.42 * (1 - 0.35 * Math.max(0, s.el || 0)), s.gsp);
  for (const u of E195.surfs) { let a = 0; if (u.type === 'flap') a = u.sd * 37 * f; else if (u.type === 'slat') a = -u.sd * 25 * f; else if (u.type === 'elev') a = -u.sd * (s.el || 0) * 25; else if (u.type === 'gs') a = -u.sd * s.gsp * 55; else if (u.type === 'mfs') a = -u.sd * Math.min(55, sp * 60); else continue; u.piv.quaternion.setFromAxisAngle(u.axis, a * DEG); }
  { const k = S.view === 'wing' ? Math.min(1, Math.max(s.sp, s.gsp)) * 0.85 : 0; if (setAc.k !== k) { setAc.k = k; for (const q of SPM) q.m.color.copy(q.c).lerp(SPC, k); } }
  E195.gearN.grp.rotation.z = (1 - g) * 92 * DEG; E195.gearM.forEach((m, i) => { m.grp.rotation.x = m.sd * (1 - g) * 88 * DEG; m.grp.position.set(MGP[i].x, MGP[i].y - (1 - g) * 0.04, MGP[i].z - m.sd * (1 - g) * 0.6); });
  for (const b of E195.braces) if (b && b.m ? (b.m.visible = g > 0.55, 0) : b && b.isObject3D) b.visible = g > 0.55;
  E195.G.gear.visible = g > 0.01;
}
const _pt = V(), acPt = (x, y, z) => craft.localToWorld(_pt.set(x, y, z)).clone();
const shTex = cnvT(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,0.42)'); g.addColorStop(0.6, 'rgba(0,0,0,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }, false);
const blob = new T.Mesh(new T.PlaneGeometry(42, 36), new T.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -9, polygonOffsetUnits: -40, toneMapped: false })); blob.rotation.x = -Math.PI / 2; blob.renderOrder = 8; scene.add(blob);
// Schattenfänger: der Boden rechnet selbst, ohne Schatten der Bühne. Nur nahe am Flugzeug nötig
const catcher = new T.Mesh(new T.PlaneGeometry(90, 90), new T.ShadowMaterial({ opacity: 0.34, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 })); catcher.rotation.x = -Math.PI / 2; catcher.receiveShadow = true; catcher.renderOrder = 1; scene.add(catcher);
function acLights(time) {
  const d = U.uDark.value > 0.5, ph = time % 1.2, strobe = ph < 0.05 || (ph > 0.15 && ph < 0.2), b = time % 1.0;
  for (const c of ACL) { const k = c.userData.kind, z = c.userData.size || 1; let sc = 0.001;
    if (k === 'nav') sc = z * (d ? 1.25 : 0.55); else if (k === 'land') sc = d ? 2.6 : 1.4; else if (k === 'strobe') sc = strobe ? (d ? 6 : 3) : 0.001;
    else if (k === 'beaconT') sc = b < 0.12 ? (d ? 3.4 : 1.6) : 0.001; else if (k === 'beaconB') sc = b > 0.5 && b < 0.62 ? (d ? 3.4 : 1.6) : 0.001;
    c.scale.setScalar(sc); }
}
