// Flugzeuge: Dejans A321neo aus seiner Seite (leichte Fassung für die Karte, volles Modell in der Ansicht «Behind») und eine Boeing 707-321B für
// Avianca 52, hier aus den Hauptmassen gebaut (Länge 46.6 m, Spannweite 44.4 m, Pfeilung 35 Grad, vier JT3D unter den Flügeln).
/*BAKE*/
const lowM = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.6, metalness: 0, side: T.DoubleSide, envMapIntensity: 0.5 });
const FLG = group(scene), SPIN = []; let spinA = 0;
const A3 = group(FLG), A3L = group(FLG), B7 = group(FLG); [A3, A3L, B7].forEach(g => { g.rotation.order = 'YXZ'; });
try {
  const A = window.makeA321(T, renderer, { srgb: false }); A.ROOT.traverse(c => { if (c.isSprite || c.userData && c.userData.kind === 'beam') c.visible = false; }); calm(A.ROOT); A.pose({ gear: 0, conf: 0 }); centre(A.ROOT); const g = new T.Group(); g.add(A.ROOT); g.scale.setScalar(0.001);
  mesh(bake(g, 44.5 / 95), lowM, A3L); A3.add(g); g.scale.setScalar(1); if (A.fans) SPIN.push(a => { for (const f of A.fans) f.set(a); });
} catch (e) { console.error(e); fail('The aircraft could not be built. Please reload the page.'); }
// 707: Nase +x, links −z, Meter
(function b707() {
  const white = mStd('#eef0f2', { roughness: 0.38 }), red = mStd('#c8102e', { roughness: 0.4 }), met = mStd('#c3cad3', { metalness: 0.7, roughness: 0.32 }), wing = mStd('#b9c1cb', { metalness: 0.45, roughness: 0.4 }), dark = mStd('#1b222c', { roughness: 0.4 }), W = [white, red, met, wing, dark]; W.forEach(m => { m.side = T.DoubleSide; m.envMapIntensity = 0.5; });
  // Rumpf: Spanten [x, Mitte y, halbe Höhe, halbe Breite]; das Dach ist rot, wie bei Avianca damals
  const F = [[22.9, -0.55, 0.04, 0.04], [22.6, -0.52, 0.42, 0.42], [21.9, -0.42, 0.85, 0.86], [20.8, -0.25, 1.3, 1.28], [19.4, -0.05, 1.78, 1.62], [17.6, 0, 2.05, 1.82], [15.5, 0, 2.16, 1.88], [-6, 0, 2.16, 1.88], [-11, 0.22, 1.95, 1.72], [-15.5, 0.62, 1.48, 1.32], [-19, 0.98, 0.95, 0.86], [-21.6, 1.2, 0.42, 0.4], [-22.4, 1.25, 0.08, 0.08]], N = 40;
  const part = (a0, a1, mat, gr) => { const pos = [], ix = [], n = Math.max(4, Math.round(N * (a1 - a0) / TAU)); F.forEach(([x, y, h, w], i) => { for (let k = 0; k <= n; k++) { const a = a0 + (a1 - a0) * k / n; pos.push(x, y + Math.sin(a) * h * (gr || 1), Math.cos(a) * w * (gr || 1)); if (i && k) { const q = i * (n + 1) + k; ix.push(q, q - 1, q - n - 2, q, q - n - 2, q - n - 1); } } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return mesh(g, mat, B7); };
  part(0.28, Math.PI - 0.28, red); part(-0.35, 0.28, white); part(Math.PI - 0.28, Math.PI + 0.35, white); part(Math.PI + 0.35, TAU - 0.35, met);
  // Fensterreihe und Cockpitscheiben liegen knapp auf der Haut
  for (const s of [-1, 1]) for (let x = 15; x > -13; x -= 0.52) { const q = x < -6 ? (x + 6) / -5 : 0; mesh(new T.BoxGeometry(0.24, 0.34, 0.03), dark, B7, [x, 0.42 + q * 0.18, s * (1.855 - q * 0.13)], [s * -0.2, 0, 0]); }
  for (const s of [-1, 1]) for (const [x, y, z, r, w] of [[20.72, 0.72, 0.4, 0.38, 0.7], [20.25, 0.78, 1.02, 0.95, 0.62], [19.45, 0.85, 1.4, 1.3, 0.62]]) mesh(new T.BoxGeometry(0.05, 0.46, w), dark, B7, [x, y, s * z], [0, s * r, 0.5]);
  // Flächen aus Profilschnitten [x Vorderkante, y, z, Tiefe, Dicke]
  const foil = (S3, mat, up) => { const n = 11, pos = [], ix = [], sh = [...Array(2 * n)].map((_, i) => { const t = i < n ? i / (n - 1) : 1 - (i - n) / (n - 1), y = 2.6 * (0.2969 * Math.sqrt(t) - 0.126 * t - 0.3516 * t * t + 0.2843 * t ** 3 - 0.1036 * t ** 4) * 2; return [t, i < n ? y : -y * 0.7]; }); S3.forEach(([x, y, z, c, d], i) => { sh.forEach(([t, v], k) => { const h = v * c * d; pos.push(x - t * c, up ? y : y + h, up ? z + h : z); if (i) { const q = i * 2 * n + k, r = i * 2 * n + (k + 1) % (2 * n); ix.push(q, r, q - 2 * n, r, r - 2 * n, q - 2 * n); } }); }); const L = (S3.length - 1) * 2 * n; for (let k = 1; k < 2 * n - 1; k++) ix.push(L, L + k, L + k + 1); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return mesh(g, mat, B7); };
  for (const s of [-1, 1]) {
    foil([[8.6, -1.25, s * 1.2, 11.6, 0.13], [3.6, -0.7, s * 7.4, 6.6, 0.11], [-1.9, -0.05, s * 14.6, 4.5, 0.1], [-7.4, 0.65, s * 21.7, 2.6, 0.09], [-8.3, 0.68, s * 22.2, 1.6, 0.05]], wing);
    foil([[-15.2, 1.35, s * 0.7, 4.6, 0.1], [-19.3, 2.0, s * 6.95, 1.9, 0.09]], wing);
    for (const [x, y, z] of [[5.4, -2.15, 8.5], [0.4, -1.45, 14.7]]) {
      const pr = [[2.5, 0.68], [2.35, 0.8], [1.6, 0.86], [0.6, 0.84], [0.25, 0.72], [0.2, 0.6], [-1.6, 0.5], [-2.4, 0.34]]; mesh(new T.LatheGeometry(pr.map(q => new T.Vector2(q[1], q[0])), 28).rotateZ(-Math.PI / 2), met, B7, [x, y, s * z]); mesh(new T.CircleGeometry(0.67, 24).rotateY(Math.PI / 2), dark, B7, [x + 2.2, y, s * z]); mesh(new T.ConeGeometry(0.2, 0.5, 16).rotateZ(-Math.PI / 2), met, B7, [x + 2.4, y, s * z]);
      const py = new T.Shape([[1.6, 0], [-2.6, 0], [-3.4, 1.35], [-0.6, 1.35]].map(q => new T.Vector2(...q))); mesh(new T.ExtrudeGeometry(py, { depth: 0.2, bevelEnabled: false }), wing, B7, [x, y + 0.55, s * z - 0.1]);
    }
  }
  foil([[-13.2, 1.9, 0, 6.4, 0.09], [-15.0, 3.6, 0, 5.4, 0.09], [-19.4, 9.3, 0, 2.7, 0.08]], red, true);
  const ant = mesh(new T.CylinderGeometry(0.05, 0.09, 2.2, 8).rotateZ(-Math.PI / 2), met, B7, [-18.9, 9.35, 0]); ant.castShadow = false;
})();
const camF = (p, px, L) => clamp(camera.position.distanceTo(p) * PX.k * px / L, 1, 9000), ACP = V(0, 0, 0); let acS = 1;
function placeAc(dt) {
  spinA += dt * 7; const n = S.w === 'N', near = S.view === 'chase', L = n ? 0.0466 : 0.0445, o = n ? B7 : near ? A3 : A3L; A3.visible = !n && near; A3L.visible = !n && !near; B7.visible = n;
  ACP.set(X.x, Math.max(Y(X.ft), hY(X.x, X.z) + 0.05), X.z); const px = near ? 190 : phone() ? 40 : 56, f = camF(ACP, px * clamp(stage.clientHeight / 620, 0.8, 1.6), L); acS = f * L; o.position.copy(ACP); o.scale.setScalar(f * 0.001);
  const dead = n && S.t > CRASH; o.rotation.set(-X.bank * DEG, (90 - X.hdg) * DEG, dead ? 0 : (clamp(X.vs / 500, -5, 8) + 2) * DEG); if (near && !n) SPIN.forEach(g => g(spinA));
}
