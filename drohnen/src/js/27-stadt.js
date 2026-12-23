// Stadt mit Spital und Dachlandeplatz, aus helikopter-leistung/src/js/26-plaetze.js; Boden bei y = 0, Deck bei 32 m.
/* ---------- Spital mit Dachlandeplatz und Stadt ---------- */
const VERKEHR = [];
(() => {
  const G = group(scene), H0 = 32, b = bau(), f = bau(), R = rnd(4711);
  // Spital: zwei Flügel und ein Sockel; das Deck steht auf Stützen über dem vorderen Flügel
  const fb = (c, x, y, z, w, h, d) => f.box(c, x, y, z, w, h, d); fb('#eceff1', -22, 0, 0, 72, 25.6, 34); fb('#dfe5e8', -50, 0, 0, 22, 28.8, 74); fb('#cfd8dc', -20, 0, 27, 60, 9.6, 20); fb('#cfd8dc', -20, 0, -27, 60, 9.6, 20); f.fertig(G, fassMat({ vertexColors: true }));
  b.box('#c9d0d5', -22, 25.6, 0, 72.8, 0.7, 34.8); b.box('#c3cbd0', -50, 28.8, 0, 22.8, 0.7, 74.8); b.box('#9aa3aa', -46, 29.5, -22, 9, 2.2, 12); b.box('#9aa3aa', -53, 29.5, 20, 7, 1.8, 9); for (let i = 0; i < 5; i++) b.zyl('#aab2b8', -56 + i * 3.2, 29.5, -31, 1, 1.4);
  b.box('#8f989f', 0, H0 - 0.6, 0, 27, 0.55, 27); for (const x of [-11.5, 0, 11.5]) for (const z of [-11.5, 0, 11.5]) b.zyl('#aeb6bc', x, 26, z, 0.4, 5.6); for (const z of [-11.5, 0, 11.5]) { b.stab('#9ba4ab', [-11.5, 26.4, z], [0, 31, z], 0.16); b.stab('#9ba4ab', [11.5, 26.4, z], [0, 31, z], 0.16); }
  // Rampe, Aufzugskopf (niedriger als das Deck), Fangnetz mit Auslegern
  b.box('#a7aeb4', -21, H0 - 0.55, 0, 16, 0.4, 3.4); b.box('#dde2e6', -31.5, 26, 0, 6, 5.8, 7); b.box('#7f8a93', -28.4, 26.2, 0, 0.2, 5, 2.6);
  const net = canvasTex(256, 64); net.g.clearRect(0, 0, 256, 64); net.g.strokeStyle = 'rgba(214,220,226,.95)'; net.g.lineWidth = 2; for (let i = -64; i < 256; i += 10) { net.g.beginPath(); net.g.moveTo(i, 0); net.g.lineTo(i + 64, 64); net.g.moveTo(i + 64, 0); net.g.lineTo(i, 64); net.g.stroke(); } net.t.wrapS = T.RepeatWrapping; net.t.repeat.x = 4; net.t.needsUpdate = true;
  for (let s = 0; s < 4; s++) { const g = group(G, [0, H0 - 0.35, 0]); g.rotation.y = s * PI / 2; const m = mesh(new T.PlaneGeometry(30, 1.7), mStd('#ffffff', { map: net.t, transparent: true, side: T.DoubleSide, depthWrite: false }), g, [0, 0.12, 14.3], [-PI / 2 + 0.16, 0, 0]); m.raycast = () => {}; }
  for (let i = -13; i <= 13; i += 3.25) for (const s of [-1, 1]) { b.stab('#c8ced3', [i, H0 - 0.45, s * 13.4], [i, H0 - 0.15, s * 15.1], 0.05); b.stab('#c8ced3', [s * 13.4, H0 - 0.45, i], [s * 15.1, H0 - 0.15, i], 0.05); }
  b.fertig(G, MMET);
  // Deck: weisses Kreuz, rotes H (Spital), gelber Kreis, zulässige Masse
  schild(G, 26.6, 26.6, 1024, 1024, (g, W, H) => { g.fillStyle = '#3d6a55'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(0,0,0,.05)'; for (let i = 0; i < 900; i++) g.fillRect(R() * W, R() * H, 14, 14); g.strokeStyle = '#fff'; g.lineWidth = 15; g.strokeRect(14, 14, W - 28, H - 28); g.strokeStyle = '#f2c62f'; g.lineWidth = 26; g.beginPath(); g.arc(W / 2, H / 2, W * 0.335, 0, TAU); g.stroke();
    g.fillStyle = '#fff'; const k = 118; g.fillRect(W / 2 - k * 1.5, H / 2 - k / 2, k * 3, k); g.fillRect(W / 2 - k / 2, H / 2 - k * 1.5, k, k * 3); hMal(g, '#d4212b', W, H, 0.15); g.fillStyle = '#fff'; g.font = '800 62px Inter, Arial, sans-serif'; g.textAlign = 'center'; g.fillText('3.8 t', W * 0.84, H * 0.94); g.fillText('D 14', W * 0.15, H * 0.94); }, 0, H0 + 0.02, 0, { transparent: false });
  const L = []; for (let i = -13; i <= 13; i += 4.33) L.push([i, H0 + 0.2, 13.2], [i, H0 + 0.2, -13.2], [13.2, H0 + 0.2, i], [-13.2, H0 + 0.2, i]); lichter(G, L, '#74ff9c', 1.5); windsack(G, -18, -11, H0 - 6);
  // Aufschrift und Kreuz an der Front
  { const k = canvasTex(1024, 128); k.g.fillStyle = '#f4f3ef'; k.g.fillRect(0, 0, 1024, 128); k.g.fillStyle = '#c8202b'; k.g.fillRect(6, 24, 80, 80); k.g.fillStyle = '#fff'; k.g.fillRect(36, 34, 20, 60); k.g.fillRect(16, 54, 60, 20); k.g.fillStyle = '#1c3d5a'; k.g.font = '800 96px Inter, Arial, sans-serif'; k.g.textBaseline = 'middle'; k.g.fillText('HOSPITAL', 112, 68); k.t.needsUpdate = true; const m = mesh(new T.PlaneGeometry(27, 3.4), mStd('#ffffff', { map: k.t }), G, [14.1, 24, 0], [0, PI / 2, 0]); m.raycast = () => {}; mesh(new T.PlaneGeometry(27, 3.4), m.material, G, [-22, 24, 17.1]); }
  // Stadt: Kästen im Raster, am Boulevard geschlossen, aussen niedriger
  const BL = [], F = ['#d9cdb8', '#c4b08f', '#dcd6ca', '#b89c7c', '#aeb6ba', '#c99a74', '#9da9ae', '#d2bd98', '#a97e62', '#cfc8ba', '#c2a99a', '#b7b39b'], rand = (x, z) => Math.hypot((x - 330) * 0.62, z * 0.9) - 860 - 380 * (vnoise(x * 0.0026 + 8, z * 0.0026) - 0.5);
  const put = (x, z, w, d, h, c) => BL.push([x, z, w, d, h, c || F[(R() * F.length) | 0]]);
  for (let i = -14; i < 20; i++) for (let j = -14; j < 14; j++) {
    const cx = STADT.x0 + (i + 0.5) * STADT.px, cz = STADT.z0 + (j + 0.5) * STADT.pz; if (rand(cx, cz) > -60) continue; const j0 = cz === 0, d0 = Math.hypot(cx * 0.8, cz);
    if (j0 && (cx < 24 && cx > -72)) continue;                                      // Spital
    if (j0 && cx > 24 && cx < 319) continue;                                       // Boulevard
    if (j0 && i === 3) { put(cx - 20, 0, 24, 66, 26 - 0.01, '#dfe3e6'); put(cx + 16, 16, 36, 30, 20); put(cx + 16, -18, 36, 28, 17); continue; }   // Querriegel, Dach 6 m unter dem Deck
    if (j0 && i === 9) { put(912, 0, 24, 30, 66, '#b8c4cd'); put(934, 0, 20, 60, 13); continue; }                                                 // Hochhaus
    const hm = clamp(27 - Math.abs(cz) * 0.018 - Math.abs(cx - 200) * 0.006, 7, 26), park = hsh(i + 90, j + 40) < 0.1 && Math.abs(cz) > 60; if (park) continue;
    if (hsh(i, j) < 0.55) { const h = clamp(hm * (0.75 + 0.35 * R()), 7, j0 ? 21 : 26), c = F[(R() * F.length) | 0], w = 80, d = 68, t = 13; put(cx, cz - d / 2 + t / 2, w, t, h, c); put(cx, cz + d / 2 - t / 2, w, t, h * (0.9 + 0.1 * R()), F[(R() * F.length) | 0]); put(cx - w / 2 + t / 2, cz, t, d - 2 * t, h * 0.92, c); if (R() < 0.75) put(cx + w / 2 - t / 2, cz, t, d - 2 * t, h * 0.95); }
    else { const n = 2 + (R() < 0.5 ? 1 : 0); for (let a = 0; a < n; a++) for (const s of [-1, 1]) put(cx - 40 + (a + 0.5) * 80 / n, cz + s * 19, 80 / n - 5 - R() * 5, 26 - R() * 7, clamp(hm * (0.6 + 0.6 * R()), 6, j0 ? 21 : 30)); }
  }
  const M = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), MFAS, BL.length), m4 = new T.Matrix4(), c = new T.Color(); BL.forEach((q, i) => { m4.makeScale(q[2], q[4], q[3]); m4.setPosition(q[0], 0, q[1]); M.setMatrixAt(i, m4); M.setColorAt(i, c.set(q[5]).convertSRGBToLinear()); }); M.castShadow = M.receiveShadow = true; M.frustumCulled = false; M.raycast = () => {}; G.add(M);
  // Satteldächer auf den Altbauten: rot, braun, Schiefer
  const flach = q => q[4] > 24 || (q[0] > 320 && q[0] < 380 && Math.abs(q[1]) < 34) || hsh(q[0], q[1]) < 0.2, DL = BL.filter(q => !flach(q)), DC = ['#8a4634', '#7a3d2f', '#94533b', '#6d4438', '#5a5654', '#4f5257', '#a05c42'];
  { const p = [[-0.5, 0, -0.5], [0.5, 0, -0.5], [0.5, 0, 0.5], [-0.5, 0, 0.5], [-0.5, 1, 0], [0.5, 1, 0]], f = [[0, 5, 1], [0, 4, 5], [2, 4, 3], [2, 5, 4], [1, 5, 2], [0, 3, 4]], g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(f.flat().flatMap(i => p[i]), 3)); g.computeVertexNormals();
    const D = new T.InstancedMesh(g, mStd('#ffffff', { roughness: 0.9 }), DL.length), q4 = new T.Quaternion(), up = V(0, 1, 0); DL.forEach((q, i) => { const lx = q[2] >= q[3], w = (lx ? q[2] : q[3]) + 0.7, t = (lx ? q[3] : q[2]) + 1.3; m4.compose(V(q[0], q[4], q[1]), q4.setFromAxisAngle(up, lx ? 0 : PI / 2), V(w, clamp(t * 0.34, 2.4, 6), t)); D.setMatrixAt(i, m4); D.setColorAt(i, c.set(DC[(R() * DC.length) | 0]).convertSRGBToLinear()); }); D.castShadow = D.receiveShadow = true; D.frustumCulled = false; D.raycast = () => {}; G.add(D); }
  // Aufbauten auf den Flachdächern: Lüftung, Technik
  const dA = []; BL.forEach(q => { if (!flach(q) || Math.hypot(q[0] - 150, q[1]) > 900) return; const n = 1 + (R() * 3 | 0); for (let i = 0; i < n; i++) dA.push([q[0] + (R() - 0.5) * q[2] * 0.6, q[4], q[1] + (R() - 0.5) * q[3] * 0.6, 1.4 + R() * 3, 0.9 + R() * 1.5, 1.4 + R() * 3]); });
  const A = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), mStd('#a2a9ae'), dA.length); dA.forEach((q, i) => { m4.makeScale(q[3], q[0] > 325 && q[0] < 360 && Math.abs(q[2]) < 34 ? 0.02 : q[4], q[5]); m4.setPosition(q[0], q[1], q[2]); A.setMatrixAt(i, m4); }); A.castShadow = true; A.frustumCulled = false; A.raycast = () => {}; G.add(A);
  lichter(G, [[912, 67, 0], [901, 66.5, 14], [901, 66.5, -14]], '#ff3b30', 8);
  // Verkehr: Autos in vier Spuren, zwei Trams, in den Querstrassen parkierte Autos
  const auto = bau(); auto.box('#ffffff', 0, 0.32, 0, 4.3, 0.72, 1.78); auto.box('#1c2329', -0.15, 1.0, 0, 2.3, 0.52, 1.55); auto.box('#ffffff', -0.2, 1.5, 0, 1.7, 0.06, 1.45); const aG = auto.fertig(group(null)).geometry, AC = ['#d9dcdf', '#1f2428', '#8a1c1c', '#27476e', '#f3f3f1', '#5b6168', '#c9a227', '#2f5b46'];
  const N = 70, P = 170, MA = new T.InstancedMesh(aG, MMET, N + P), q4 = new T.Quaternion(), e1 = V(1, 1, 1), up = V(0, 1, 0); MA.castShadow = true; MA.frustumCulled = false; MA.raycast = () => {}; G.add(MA);
  const cars = [...Array(N)].map((_, i) => ({ l: i % 4, x: 30 + R() * 280, v: 8 + R() * 4 })), Z = [-10.8, -6.6, 6.6, 10.8];
  for (let i = 0; i < N + P; i++) MA.setColorAt(i, c.set(AC[(R() * AC.length) | 0]).convertSRGBToLinear());
  for (let i = 0; i < P; i++) { const k = 1 + (R() * 7 | 0) - 3, sx = STADT.x0 + k * 96 + (R() < 0.5 ? -3.7 : 3.7), z = (R() < 0.5 ? -1 : 1) * (52 + R() * 260), qz = ((z - 42) % 84 + 84) % 84; m4.compose(V(sx, 0, qz < 9 || qz > 75 ? z + 20 : z), q4.setFromAxisAngle(up, PI / 2), e1); MA.setMatrixAt(N + i, m4); }
  const tb = bau(); for (const s of [-1, 0, 1]) { tb.box('#1d6fb8', s * 10.4, 0.5, 0, 9.9, 1.1, 2.3); tb.box('#1a2128', s * 10.4, 1.6, 0, 9.8, 1.05, 2.25); tb.box('#f2f4f5', s * 10.4, 2.65, 0, 9.9, 0.75, 2.3); } const tg = tb.fertig(group(null)).geometry, TR = [[1, 40, -2.07], [-1, 250, 2.07]].map(([d, x, z]) => { const m = new T.Mesh(tg, MMET); m.castShadow = true; m.position.set(x, 0, z); G.add(m); return { m, d }; });
  const fahr = dt => { cars.forEach((k, i) => { const d = k.l < 2 ? -1 : 1; k.x += d * k.v * dt; if (k.x > 312) k.x = 26; if (k.x < 26) k.x = 312; m4.compose(V(k.x, 0, Z[k.l]), q4.setFromAxisAngle(up, d > 0 ? 0 : PI), e1); MA.setMatrixAt(i, m4); }); MA.instanceMatrix.needsUpdate = true; TR.forEach(t => { t.m.position.x += t.d * 9 * dt; if (t.m.position.x > 296) t.m.position.x = 44; if (t.m.position.x < 44) t.m.position.x = 296; }); };
  fahr(0); VERKEHR.push(dt => { fahr(Math.min(dt, 0.1)); });
  // Strassenlampen und Fahrleitung des Trams
  const la = bau(); for (let x = 40; x < 316; x += 28) for (const s of [-1, 1]) { la.zyl('#59626a', x, 0, s * 14.6, 0.1, 8.5, 6); la.stab('#59626a', [x, 8.4, s * 14.6], [x, 8.9, s * 11.8], 0.06); } la.fertig(G); lichter(G, [...Array(20)].map((_, i) => [40 + Math.floor(i / 2) * 28, 8.7, (i % 2 ? 1 : -1) * 11.8]), '#ffd9a0', 7);
})();
