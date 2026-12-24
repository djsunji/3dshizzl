// Der Ring der 36 Nummern: er hängt am Magnetfeld und dreht mit den Jahren. Achse der gewählten Piste, Nordpfeile, Winkel der Missweisung.
const RG = new T.Group(); field3.add(RG); const R1 = 2350, R2 = 3000;
const basic = (c, a, o) => new T.MeshBasicMaterial(Object.assign({ color: c, transparent: true, opacity: a, depthWrite: false, side: T.DoubleSide, toneMapped: false }, o));
const ringTx = cnvT(4096, 4096, (x, W) => {
  const c = W / 2, k = W / 2 / 3060; x.translate(c, c); x.beginPath(); x.arc(0, 0, R2 * k, 0, TAU); x.arc(0, 0, R1 * k, 0, TAU, true); x.fillStyle = 'rgba(9,20,42,.80)'; x.fill();
  for (let i = 0; i < 36; i++) { if (i % 2) { x.beginPath(); x.arc(0, 0, R2 * k, (i * 10 - 95) * DEG, (i * 10 - 85) * DEG); x.arc(0, 0, R1 * k, (i * 10 - 85) * DEG, (i * 10 - 95) * DEG, true); x.fillStyle = 'rgba(70,104,160,.35)'; x.fill(); } }
  x.strokeStyle = '#fff'; for (let a = 0; a < 360; a++) { x.save(); x.rotate(a * DEG); const b = a % 10 === 5, t = a % 10 === 0; x.lineWidth = b ? 9 : 4; x.globalAlpha = b ? 0.95 : 0.65; x.beginPath(); x.moveTo(0, -R1 * k); x.lineTo(0, -(b ? R2 : R1 + (t ? 110 : a % 5 ? 45 : 80)) * k); x.stroke(); x.restore(); }
  x.lineWidth = 8; for (const r of [R1, R2]) { x.beginPath(); x.arc(0, 0, r * k, 0, TAU); x.stroke(); }
  x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 1; i <= 36; i++) { x.save(); x.rotate(i * 10 * DEG); x.fillStyle = i % 9 ? '#fff' : '#ffc873'; x.font = `700 ${Math.round(400 * k)}px "Barlow Condensed","Arial Narrow",Arial,sans-serif`; x.fillText(p2(i), 0, -(R1 + 375) * k); x.restore(); }
});
const ringSp = new T.Group(); RG.add(ringSp); { const m = new T.Mesh(new T.PlaneGeometry(6120, 6120), new T.MeshBasicMaterial({ map: ringTx, transparent: true, depthWrite: false, depthTest: false, side: T.DoubleSide, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = 10; ringSp.add(m); }
// Felder: gemalte Nummer (rot, wenn sie nicht mehr passt) und passende Nummer
const secG = (() => { const g = new T.RingGeometry(R1, R2, 24, 1, (90 - 5) * DEG, 10 * DEG); g.rotateX(-Math.PI / 2); return g; })();
const sec = (c, a) => [0, 1].map(() => { const m = new T.Mesh(secG, basic(c, a, { depthTest: false })); m.renderOrder = 11; ringSp.add(m); return m; }), secP = sec(COL.old, 0.45), secF = sec(COL.t, 0.5);
const bar = (w, l, c, a, ord) => { const g = new T.PlaneGeometry(w, l); g.rotateX(-Math.PI / 2); const m = new T.Mesh(g, basic(c, a, { depthTest: false })); m.renderOrder = ord; return m; };
const axis = new T.Group(); RG.add(axis); axis.add(bar(46, 2 * R2 + 260, '#ffffff', 0.9, 12)); for (const s of [-1, 1]) { const h = new T.Mesh(new T.ShapeGeometry(new T.Shape([new T.Vector2(-110, 0), new T.Vector2(110, 0), new T.Vector2(0, 240)])), basic('#ffffff', 0.95, { depthTest: false })); h.rotation.x = -Math.PI / 2; if (s < 0) h.rotation.z = Math.PI; h.position.z = -s * (R2 + 110); h.renderOrder = 12; axis.add(h); }
// Nordpfeile: grün rechtweisend, orange missweisend, dazwischen der Winkel
const arrow = c => { const g = new T.Group(), s = new T.Shape([[-34, 0], [-34, 1750], [-115, 1750], [0, 2130], [115, 1750], [34, 1750], [34, 0]].map(p => new T.Vector2(...p))), e = new T.ExtrudeGeometry(s, { depth: 26, bevelEnabled: true, bevelSize: 9, bevelThickness: 9, bevelSegments: 2 }); const m = new T.Mesh(e, new T.MeshStandardMaterial({ color: c, roughness: 0.35, metalness: 0.1, emissive: c, emissiveIntensity: 0.35, transparent: true, depthTest: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = 14; g.add(m); RG.add(g); return g; };
const arT = arrow(COL.t), arM = arrow(COL.m); arM.position.y = 30; let varG = null;
const varM = basic('#ffdb59', 0.55, { depthTest: false }), varMesh = new T.Mesh(new T.BufferGeometry(), varM); varMesh.renderOrder = 13; RG.add(varMesh);
const RP = { c: null };
function updRing(dt) {
  const r = RW(), on = S.ring && S.view === 'over' || S.view === 'side' && S.ring; RG.visible = on; if (!on) { RP.c = null; return; }
  if (!RP.c) RP.c = [...r.c]; const k = 1 - Math.exp(-dt * 4); RP.c[0] = lerp(RP.c[0], r.c[0], dt ? k : 1); RP.c[1] = lerp(RP.c[1], r.c[1], dt ? k : 1); RG.position.set(RP.c[0], 60, RP.c[1]);
  const v = vNow(), m = r.tt - v; ringSp.rotation.y = -v * DEG; axis.rotation.y = -r.tt * DEG; arM.rotation.y = -v * DEG; arT.visible = arM.visible = varMesh.visible = S.norths;
  const p = paintedNum(r), f = numOf(m); [p, opp(p)].forEach((n, i) => { secP[i].rotation.y = -n * 10 * DEG; secP[i].visible = p !== f; secP[i].position.y = 2; }); [f, opp(f)].forEach((n, i) => { secF[i].rotation.y = -n * 10 * DEG; });
  const key = v.toFixed(2); if (varMesh.userData.k !== key) { varMesh.userData.k = key; varMesh.geometry.dispose(); const a = Math.max(0.02, Math.abs(v)) * DEG, g = new T.RingGeometry(700, 1560, 24, 1, Math.PI / 2 - (v > 0 ? a : 0), a); g.rotateX(-Math.PI / 2); varMesh.geometry = g; }
}
