// Flugdeck der C-130H (beim Bauen ausgeschnitten): der Navigator steht am Periskopsextanten, der durch ein kleines Loch im Dach schaut.
// Koordinaten wie im Modell c-130/: x = NX − d nach vorn, y nach oben, z nach rechts, Meter. Ort des Lochs vereinfacht.
const NXC = 13.5, FDK = 2.86, DK = SC.deck, SX = NXC - 4.67, SZ = -0.42, GK = 0.97, EYE = FDK + 0.8175 * GK + 0.8685 * GK, SXY = { eye: EYE, bot: EYE, roof: 5.0, top: 5.2 };
const GM = makeGlasmensch(T, { low: phone() });
const deckL = new T.HemisphereLight(0xcfdcf5, 0x4a4338, 0.62), deckK = new T.DirectionalLight(0xe8efff, 0.55), lampW = new T.PointLight(0xffc98a, 0.8, 5, 1.6); deckK.position.set(-4, 8, -7); lampW.position.set(NXC - 4.6, 4.75, 0.9); DK.add(deckL, deckK, lampW);
const dkSky = mkSky(600, 2, '#0a1a30'), dkStars = mkStars(590, 0.8, true); DK.add(dkSky, dkStars);
/* ---------- Flugzeug ---------- */
let C130 = null; const deckG = new T.Group(); DK.add(deckG); const cutP = new T.Plane(V(0, 0, 1), 1e4), cutQ = new T.Plane(V(1, 0, 0), 1e4);
function c130() {
  if (C130) return C130; const B = window.makeC130(T, { low: phone() }), seen = new Set(); C130 = B;
  B.ROOT.traverse(o => { if (!o.isMesh) return; for (const m of [].concat(o.material)) { if (seen.has(m)) continue; seen.add(m); if (m.isMeshStandardMaterial) { m.envMap = envTex(); m.envMapIntensity *= 0.7; m.needsUpdate = true; } } });
  const hm = new Set(); B.haut.children.forEach(o => { hm.add(o.material); }); hm.forEach(m => { m.clippingPlanes = [cutP, cutQ]; });
  B.clip = on => { if (on === null) B.root.children.forEach(o => { o.visible = true; }); cutP.constant = on === null ? 1e4 : on; cutQ.constant = on === null ? 1e4 : 5.9 - NXC; }; const X = d => NXC - d, H = (x, y, z) => V(x, y, z), sit = o => { const p = GM.sitz(Object.assign({ headset: true }, o)); B.crew.add(p); };
  B.crew = new T.Group(); B.root.add(B.crew);
  for (const s of [-1, 1]) sit({ at: [X(3.56), FDK + 0.47, s * 0.68], tint: '#8fbcf2', stripes: s < 0 ? 4 : 3, hands: [H(X(2.98) - 0.05, FDK + 0.66, s * 0.68 - 0.18), H(X(2.98) - 0.05, FDK + 0.66, s * 0.68 + 0.18)], feet: [H(X(2.62), FDK + 0.06, s * 0.68 - 0.12), H(X(2.62), FDK + 0.06, s * 0.68 + 0.12)] });
  sit({ at: [X(4.42), FDK + 0.47, 0], tint: '#a9d6c0', hands: [H(X(3.98), FDK + 0.68, -0.14), H(X(3.98), FDK + 0.68, 0.14)] });
  // Navigator: steht, Auge am Okular, eine Hand am Höhenknopf, die andere am Gehäuse
  const n = GM.person({ stand: true, tint: '#ffcf8a', headset: true }), hip = V(SX - 0.20 - 0.153 * GK, FDK + 0.8175 * GK, SZ), loc = (x, y, z) => V((x - hip.x) / GK, (y - hip.y) / GK, (z - hip.z) / GK); n.scale.setScalar(GK); n.position.copy(hip); GM.pose(n, { hands: [loc(SX - 0.02, SXY.eye - 0.05, SZ - 0.13), loc(SX - 0.02, SXY.eye - 0.05, SZ + 0.13)], out: 0.5 }); B.crew.add(n); B.nav = n;
  return B;
}
/* ---------- Sextant: Rohr mit Prisma über dem Dach, Blase, Okular; vordere Hälfte offen gezeichnet ---------- */
const sexG = new T.Group(); sexG.position.set(SX, 0, SZ); deckG.add(sexG);
const mm = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.5, metalness: 0.45, envMap: envTex(), envMapIntensity: 0.6 }, o)), mBlk = mm('#2a2f36', { side: T.DoubleSide }), mAl = mm('#aeb7c0'), mBr = mm('#c9a24a'), mGl = new T.MeshStandardMaterial({ color: '#bfe4ff', transparent: true, opacity: 0.42, roughness: 0.05, metalness: 0, envMap: envTex(), depthWrite: false, side: T.DoubleSide });
const add = (g, m, x, y, z, to) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); (to || sexG).add(o); return o; };
const half = (r, h, m, y, to, open) => add(new T.CylinderGeometry(r, r, h, 40, 1, true, open ? PI * 0.5 : 0, open ? PI : TAU), m, 0, y, 0, to);
{ // Rohr: hintere Hälfte fest (zur Kamera auf der linken Seite offen)
  const y0 = SXY.eye + 0.10, y1 = SXY.top - 0.05; const tb = (r, a, b, m) => { const g = new T.CylinderGeometry(r, r, b - a, 40, 1, true, -PI / 2, PI); return add(g, m, 0, (a + b) / 2, 0); };
  tb(0.032, y0, y1, mBlk); add(new T.TorusGeometry(0.052, 0.012, 12, 40).rotateX(PI / 2), mAl, 0, SXY.roof - 0.045, 0); add(new T.TorusGeometry(0.046, 0.010, 12, 40).rotateX(PI / 2), mBr, 0, SXY.roof + 0.075, 0); tb(0.046, SXY.roof - 0.05, SXY.roof + 0.075, mAl);
  const b = new T.Shape(); b.moveTo(-0.075, -0.085); b.lineTo(0.09, -0.085); b.lineTo(0.09, 0.10); b.lineTo(-0.075, 0.10); b.closePath(); const w = add(new T.ExtrudeGeometry(b, { depth: 0.05, bevelEnabled: false }), mBlk, 0, SXY.eye, 0.012); w.name = 'gehäuse'; // Rückwand des Gehäuses
  add(new T.BoxGeometry(0.165, 0.006, 0.07), mBlk, 0.0075, SXY.eye + 0.1, 0.015); add(new T.BoxGeometry(0.165, 0.006, 0.07), mBlk, 0.0075, SXY.eye - 0.085, 0.015); add(new T.BoxGeometry(0.006, 0.18, 0.07), mBlk, 0.09, SXY.eye + 0.007, 0.015);
  const oc = new T.CylinderGeometry(0.024, 0.024, 0.07, 32, 1, true, 0, TAU).rotateZ(PI / 2); add(oc, mBlk, -0.108, SXY.eye, 0); add(new T.TorusGeometry(0.026, 0.007, 12, 36).rotateY(PI / 2), mm('#15181c', { roughness: 0.9, metalness: 0 }), -0.143, SXY.eye, 0);
}
const lens = (y, r) => add(new T.SphereGeometry(r, 32, 12).scale(1, 0.2, 1), mGl, 0, y, 0);
lens(SXY.eye + 0.26, 0.028); lens(SXY.eye + 0.42, 0.028); { const e = add(new T.SphereGeometry(0.021, 32, 12).scale(0.25, 1, 1), mGl, -0.095, SXY.eye, 0); e.renderOrder = 4; }
const prism = (s, to) => { const p = new T.Shape(); p.moveTo(-s, -s); p.lineTo(s, -s); p.lineTo(s, s); p.closePath(); const o = new T.Mesh(new T.ExtrudeGeometry(p, { depth: s * 1.7, bevelEnabled: false }).translate(0, 0, -s * 0.85), mGl.clone()); o.material.opacity = 0.62; o.renderOrder = 4; to.add(o); return o; };
const pBot = prism(0.026, sexG); pBot.position.set(0, SXY.eye, 0);
const headG = new T.Group(); headG.position.set(0, SXY.top, 0); sexG.add(headG); { const p = prism(0.021, headG); p.rotation.z = PI / 2; const c = new T.Mesh(new T.SphereGeometry(0.036, 32, 20), mGl); c.renderOrder = 5; sexG.add(c); c.position.set(0, SXY.top, 0); }
// Blase in der Libelle: flache Dose mit Flüssigkeit im Lichtweg
const cell = add(new T.CylinderGeometry(0.03, 0.03, 0.014, 40), new T.MeshStandardMaterial({ color: '#9fe08a', transparent: true, opacity: 0.4, roughness: 0.1, envMap: envTex(), depthWrite: false }), 0, SXY.eye + 0.06, 0); cell.renderOrder = 4;
const bub = add(new T.SphereGeometry(0.0085, 24, 16).scale(1, 0.55, 1), new T.MeshStandardMaterial({ color: '#ffffff', emissive: '#7dff9a', emissiveIntensity: 0.55, transparent: true, opacity: 0.85, roughness: 0.05, envMap: envTex() }), 0, SXY.eye + 0.062, 0); bub.renderOrder = 5;
// Höhenknopf und Zählwerk
const knob = new T.Group(); knob.position.set(0.055, SXY.eye - 0.045, -0.024); sexG.add(knob); knob.add(new T.Mesh(new T.CylinderGeometry(0.021, 0.021, 0.022, 28).rotateX(PI / 2), mAl)); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, q = new T.Mesh(new T.BoxGeometry(0.003, 0.003, 0.023), mBlk); q.position.set(Math.cos(a) * 0.021, Math.sin(a) * 0.021, 0); knob.add(q); }
const cntC = document.createElement('canvas'); cntC.width = 256; cntC.height = 96; const cntT = new T.CanvasTexture(cntC); { const o = add(new T.PlaneGeometry(0.066, 0.025), new T.MeshBasicMaterial({ map: cntT }), 0.045, SXY.eye + 0.068, -0.0212); o.rotation.y = PI; add(new T.BoxGeometry(0.074, 0.033, 0.03), mAl, 0.045, SXY.eye + 0.068, -0.0055); }
let cntK = ''; function counter(s) { if (cntK === s) return; cntK = s; const g = cntC.getContext('2d'); g.fillStyle = '#0a0d10'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#ffd34d'; g.font = `700 62px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 128, 52); cntT.needsUpdate = true; }
/* ---------- Lichtweg: Stern, Prisma, Rohr, Blase, Prisma, Auge ---------- */
const beamDots = [...Array(9)].map(() => { const s = mkGlow(0.05); DK.add(s); return s; }), starSp = mkGlow(1); DK.add(starSp);
let beamP = [];
function beamAt(u) { let L = 0; const d = []; for (let i = 1; i < beamP.length; i++) { const l = beamP[i].distanceTo(beamP[i - 1]); d.push(l); L += l; } let s = u * L; for (let i = 0; i < d.length; i++) { if (s <= d[i]) return beamP[i].clone().lerp(beamP[i + 1], s / d[i]); s -= d[i]; } return beamP[beamP.length - 1].clone(); }
function updDeck(now) {
  const C = c130(), rf = S.view === 'roof', H = clamp(cur.h, 12, 82); if (C.at !== deckG) { deckG.add(C.ROOT); C.at = deckG; C.ROOT.position.set(0, 0, 0); C.ROOT.rotation.set(0, 0, 0); C.ROOT.scale.setScalar(1); }
  C.clip(rf ? null : 0.16); C.root.children.forEach(o => { if (o !== C.haut && o !== C.innen && o !== C.crew) o.visible = rf; }); C.spin(now / 90); if (C.nav) C.nav.visible = !rf;
  // Der Stern steht voraus: Kurs so gedreht, dass das Azimut des Sterns in der Bildebene liegt. Sternhimmel dahinter passend gedreht
  dkStars.matrixAutoUpdate = false; dkStars.matrix.copy(new T.Matrix4().makeRotationY((cur.z - 90) * DEG)).multiply(skyMatrix(cur.ll, cur.gst)); dkStars.matrixWorldNeedsUpdate = true;
  const tilt = S.att === 'level' ? wobble(now / 1000 * 3) / 60 : S.att === 'turn' ? 5 : -4, top = V(SX, SXY.top, SZ), dir = V(cosD(H), sinD(H), 0); headG.rotation.z = (H - 90) * DEG * 0.5; bub.position.x = -0.0042 * clamp(tilt * 3, -4, 4); knob.rotation.z = H * 0.9; counter(dmT(cur.h));
  const far = rf ? 11 : 2.2, k = 'b' + H.toFixed(2) + far; beamP = [top.clone().addScaledVector(dir, far), top, V(SX, SXY.eye, SZ), V(SX - 0.19, SXY.eye, SZ)];
  dyn('dBeam', DK, k, () => [{ p: beamP, c: COL.star, w: rf ? 3 : 3.5 }], { op: 0.8, over: !rf }); beamDots.forEach((s, i) => { s.visible = !rf; s.position.copy(beamAt((now / 2600 + i / 9) % 1)); s.scale.setScalar(S.view === 'sextant' ? 0.03 : 0.09); }); starSp.position.copy(beamP[0]); starSp.scale.setScalar(rf ? 2.6 : S.view === 'sextant' ? 0.12 : 0.36); starSp.visible = S.view !== 'sextant'; dkSky.position.copy(camera.position); dkStars.visible = true;
}
/* ---------- Schilder ---------- */
const dk = (t, p, o) => mkLabel(t, 'note', () => p, Object.assign({ sc: 'deck', c: '#9db4d6', pr: 5 }, o)), inD = () => S.view === 'deck', inX = () => S.view === 'sextant', D = (d, y, z) => V(NXC - d, y, z);
dk('Navigator<small>stands at the sextant</small>', V(SX - 0.36, SXY.eye - 0.42, SZ), { pr: 1, c: '#ffcf8a', show: inD }); dk('Periscopic sextant', V(SX + 0.03, SXY.eye + 0.2, SZ), { pr: 2, c: COL.star, show: inD }); dk('Hole in the roof<small>with an airtight valve</small>', V(SX, SXY.roof, SZ), { pr: 3, c: COL.star, show: () => inD() || inX() });
dk('Navigator’s table<small>chart, radar, watch</small>', D(4.72, FDK + 0.9, 1.5), { pr: 3, show: inD }); dk('Pilots', D(3.56, FDK + 1.45, -0.68), { pr: 5, show: inD }); dk('Flight engineer', D(4.42, FDK + 1.42, 0), { pr: 6, show: inD });
dk('Prism<small>turned to the altitude</small>', V(SX, SXY.top, SZ), { pr: 1, c: COL.star, show: inX }); dk('Bubble<small>shows the vertical</small>', V(SX + 0.02, SXY.eye + 0.06, SZ), { pr: 1, c: '#7ddc8a', show: inX }); dk('Eyepiece', V(SX - 0.12, SXY.eye, SZ), { pr: 2, show: inX }); dk('Altitude knob', V(SX + 0.055, SXY.eye - 0.045, SZ), { pr: 3, show: inX }); dk('Tube', V(SX + 0.02, SXY.eye + 0.36, SZ), { pr: 5, show: inX });
mkLabel('', 'tag', () => S.view === 'deck' || S.view === 'roof' ? starSp.position : null, { sc: 'deck', pr: 1, c: COL.star, id: 'dStar', show: () => S.view !== 'sextant' }); mkLabel('Sextant', 'tag', () => V(SX, SXY.top + 0.04, SZ), { sc: 'deck', pr: 2, c: COL.star, show: () => S.view === 'roof' });
LB.forEach(l => { if (l.id) LID[l.id] = l; }); const deckLabels = () => setLabel(LID.dStar, `${S.sel}<small>altitude ${dmT(cur.h)}</small>`);
