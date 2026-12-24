// Der Ring der 36 Nummern: er hängt am Magnetfeld und dreht mit den Jahren. Achse der gewählten Piste, Nordpfeile, Winkel der Missweisung.
const RG = new T.Group(); field3.add(RG); const R1 = 2350, R2 = 3000;
const basic = (c, a, o) => new T.MeshBasicMaterial(Object.assign({ color: c, transparent: true, opacity: a, depthWrite: false, side: T.DoubleSide, toneMapped: false }, o));
const ringC = (px, f) => cnvT(px, px, (x, W) => { x.translate(W / 2, W / 2); f(x, W / 6120); });
const ringBg = ringC(2048, (x, k) => { x.beginPath(); x.arc(0, 0, R2 * k, 0, TAU); x.arc(0, 0, R1 * k, 0, TAU, true); x.fillStyle = 'rgba(8,18,40,.82)'; x.fill(); for (let i = 0; i < 36; i += 2) { x.beginPath(); x.arc(0, 0, R2 * k, (i * 10 - 95) * DEG, (i * 10 - 85) * DEG); x.arc(0, 0, R1 * k, (i * 10 - 85) * DEG, (i * 10 - 95) * DEG, true); x.fillStyle = 'rgba(80,118,180,.30)'; x.fill(); } });
const ringTx = ringC(phone() ? 2048 : 4096, (x, k) => {
  x.strokeStyle = '#fff'; for (let a = 0; a < 360; a++) { x.save(); x.rotate(a * DEG); const b = a % 10 === 5; x.lineWidth = (b ? 13 : 7) * k; x.globalAlpha = b ? 0.9 : 0.6; x.beginPath(); x.moveTo(0, -R1 * k); x.lineTo(0, -(b ? R2 : R1 + (a % 10 ? 45 : 110)) * k); x.stroke(); x.restore(); }
  x.lineWidth = 12 * k; for (const r of [R1, R2]) { x.beginPath(); x.arc(0, 0, r * k, 0, TAU); x.stroke(); }
  x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 1; i <= 36; i++) { x.save(); x.rotate(i * 10 * DEG); x.fillStyle = i % 9 ? '#fff' : '#ffc873'; x.font = `700 ${Math.round(385 * k)}px "Barlow Condensed","Arial Narrow",Arial,sans-serif`; x.fillText(p2(i), 0, -(R1 + 365) * k, 340 * k); x.restore(); }
});
const ringSp = new T.Group(); RG.add(ringSp); for (const [t, o] of [[ringBg, 10], [ringTx, 12]]) { const m = new T.Mesh(new T.PlaneGeometry(6120, 6120), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false, side: T.DoubleSide, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = o; ringSp.add(m); }
// Felder: gemalte Nummer (rot, wenn sie nicht mehr passt) und passende Nummer
const secG = (() => { const g = new T.RingGeometry(R1, R2, 24, 1, (90 - 5) * DEG, 10 * DEG); g.rotateX(-Math.PI / 2); return g; })();
const sec = (c, a) => [0, 1].map(() => { const m = new T.Mesh(secG, basic(c, a, { depthTest: false })); m.renderOrder = 11; m.material.color.convertSRGBToLinear(); ringSp.add(m); return m; }), secP = sec('#d11f30', 0.85), secF = sec('#0f8f4a', 0.95);
const bar = (w, l, c, a, ord) => { const g = new T.PlaneGeometry(w, l); g.rotateX(-Math.PI / 2); const m = new T.Mesh(g, basic(c, a, { depthTest: false })); m.renderOrder = ord; return m; };
const axis = new T.Group(); RG.add(axis); axis.add(bar(46, 2 * R2 + 260, '#ffffff', 0.9, 13)); for (const s of [-1, 1]) { const h = new T.Mesh(new T.ShapeGeometry(new T.Shape([new T.Vector2(-110, 0), new T.Vector2(110, 0), new T.Vector2(0, 240)])), basic('#ffffff', 0.95, { depthTest: false })); h.rotation.x = -Math.PI / 2; if (s < 0) h.rotation.z = Math.PI; h.position.z = -s * (R2 + 110); h.renderOrder = 12; axis.add(h); }
// Nordpfeile: grün rechtweisend, orange missweisend, dazwischen der Winkel
const arrow = c => { const g = new T.Group(), s = new T.Shape([[-34, 0], [-34, 1750], [-115, 1750], [0, 2130], [115, 1750], [34, 1750], [34, 0]].map(p => new T.Vector2(...p))), e = new T.ExtrudeGeometry(s, { depth: 26, bevelEnabled: true, bevelSize: 9, bevelThickness: 9, bevelSegments: 2 }); const m = new T.Mesh(e, new T.MeshBasicMaterial({ color: new T.Color(c).convertSRGBToLinear(), transparent: true, depthTest: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = 14; g.add(m); RG.add(g); return g; };
const arT = arrow(COL.t), arM = arrow(COL.m); arM.position.y = 30; let varG = null;
const varM = basic(new T.Color('#ffd21f').convertSRGBToLinear(), 0.6, { depthTest: false }), varMesh = new T.Mesh(new T.BufferGeometry(), varM); varMesh.renderOrder = 13; RG.add(varMesh);
const RP = { c: null };
function updRing(dt) {
  const r = RW(), on = S.ring && S.view === 'over' || S.view === 'side' && S.ring; RG.visible = on; if (!on) { RP.c = null; return; }
  if (!RP.c) RP.c = [...r.c]; const k = 1 - Math.exp(-dt * 4); RP.c[0] = lerp(RP.c[0], r.c[0], dt ? k : 1); RP.c[1] = lerp(RP.c[1], r.c[1], dt ? k : 1); RG.position.set(RP.c[0], 60, RP.c[1]);
  const v = vNow(), m = r.tt - v; ringSp.rotation.y = -(v - GC) * DEG; axis.rotation.y = -Math.atan2(r.u[0], -r.u[1]); arM.rotation.y = -(v - GC) * DEG; arT.rotation.y = varMesh.rotation.y = GC * DEG; arT.visible = arM.visible = varMesh.visible = S.norths;
  const p = paintedNum(r), f = numOf(m); [p, opp(p)].forEach((n, i) => { secP[i].rotation.y = -n * 10 * DEG; secP[i].visible = p !== f; secP[i].position.y = 2; }); [f, opp(f)].forEach((n, i) => { secF[i].rotation.y = -n * 10 * DEG; });
  const key = v.toFixed(2); if (varMesh.userData.k !== key) { varMesh.userData.k = key; varMesh.geometry.dispose(); const a = Math.max(0.02, Math.abs(v)) * DEG, g = new T.RingGeometry(900, 1700, 24, 1, Math.PI / 2 - (v > 0 ? a : 0), a); g.rotateX(-Math.PI / 2); varMesh.geometry = g; }
}
