// Übernommen aus segelflug/src/js/30-ask21.js (dort noch nicht auf main): ohne den festen Faden, Ruder einzeln in Grad, in Metern.
// Schleicher ASK 21 nach den Hauptmassen (17 m Spannweite, 8.35 m lang, 17.95 m² Flügelfläche, T-Leitwerk): Rumpf mit offenem Cockpit,
// zwei Hauben, zwei durchsichtige Piloten (gemeinsam/glasmensch.js), Querruder, Höhen- und Seitenruder, Instrumentenbrett.
// Meter, Nase nach +x, rechter Flügel nach +z. x in den Listen zählt von der Nase nach hinten. rumpf() und fluegel() kommen aus vorflug/.
const CG = 3.05;
// Profilstück von u0 bis u1 der Tiefe (Flügel vor dem Ruder, Ruder allein): wie fluegel(), mit glatten Normalen
function teil(St, u0, u1, up, camber) {
  const N = 12, cb = camber || 0, th = u => 5 * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u ** 3 - 0.1036 * u ** 4), q = []; up = up || [0, 1, 0];
  for (let i = 0; i <= N; i++) { const s = i / N, u = u0 < 0.01 ? lerp(u0, u1, 1 - Math.cos(s * Math.PI / 2)) : lerp(u0, u1, s); q.push(u); }
  const ring = [...q.map(u => [u, th(u)]), ...q.slice(u0 < 0.01 ? 1 : 0, u1 > 0.99 ? -1 : undefined).reverse().map(u => [u, -th(u)])], n = ring.length, P = St.map(s => ring.map(p => { const d = p[1] * s[4] * s[3] + cb * 4 * p[0] * (1 - p[0]) * s[3]; return [-(s[0] + p[0] * s[3]), s[1] + up[1] * d, s[2] + up[2] * d]; })), pos = [];
  const tri = (a, b, c) => pos.push(...a, ...b, ...c); for (let i = 1; i < P.length; i++) for (let k = 0; k < n; k++) { const j = (k + 1) % n, A = P[i - 1], B = P[i]; tri(A[k], B[k], A[j]); tri(A[j], B[k], B[j]); }
  for (const R of [P[0], P[P.length - 1]]) for (let k = 1; k < n - 1; k++) tri(R[0], R[k], R[k + 1]); return glatt(pos, 0.6);
}
function glatt(pos, lim) {                             // Normalen mitteln, wo der Knick klein ist
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); const P = g.attributes.position, N = g.attributes.normal, src = N.array.slice(), H = new Map();
  for (let i = 0; i < P.count; i++) { const k = P.getX(i).toFixed(3) + ',' + P.getY(i).toFixed(3) + ',' + P.getZ(i).toFixed(3); if (!H.has(k)) H.set(k, []); H.get(k).push(i); }
  for (const L of H.values()) for (const i of L) { let x = 0, y = 0, z = 0; for (const j of L) if (src[i * 3] * src[j * 3] + src[i * 3 + 1] * src[j * 3 + 1] + src[i * 3 + 2] * src[j * 3 + 2] > lim) { x += src[j * 3]; y += src[j * 3 + 1]; z += src[j * 3 + 2]; } const l = Math.hypot(x, y, z) || 1; N.setXYZ(i, x / l, y / l, z / l); }
  return g;
}
const wahl = (g, f) => { const P = g.attributes.position, I = g.index.array, o = []; for (let i = 0; i < I.length; i += 3) { const a = I[i], b = I[i + 1], c = I[i + 2], x = -(P.getX(a) + P.getX(b) + P.getX(c)) / 3, y = (P.getY(a) + P.getY(b) + P.getY(c)) / 3; if (f(x, y)) o.push(a, b, c); } g.setIndex(o); return g; };
const SILL = x => 0.10 + 0.075 * sstep(0.5, 1.6, x) + 0.03 * sstep(2.4, 3.3, x), C0 = 0.56, C1 = 3.26;
const HULL = [[0, -0.06, -0.12, 0.01], [0.05, 0.0, -0.18, 0.07], [0.22, 0.09, -0.27, 0.17], [0.56, 0.2, -0.37, 0.265], [1.1, 0.33, -0.44, 0.33], [1.8, 0.42, -0.47, 0.355], [2.6, 0.5, -0.47, 0.35], [3.26, 0.55, -0.43, 0.31], [3.9, 0.45, -0.34, 0.235], [4.7, 0.31, -0.22, 0.155], [5.8, 0.235, -0.12, 0.112], [7.0, 0.215, -0.06, 0.085], [7.9, 0.2, -0.03, 0.05], [8.12, 0.17, 0.0, 0.028]];
const CAN = [[0.5, 0.12, -0.1, 0.2], [0.8, 0.34, -0.2, 0.29], [1.2, 0.5, -0.3, 0.335], [1.75, 0.61, -0.3, 0.357], [2.4, 0.655, -0.3, 0.355], [2.9, 0.625, -0.3, 0.335], [3.3, 0.552, -0.3, 0.308]];
const WINGS = [[2.70, 0.24, 0.0, 1.40, 0.18], [2.665, 0.60, 4.7, 1.12, 0.165], [2.70, 0.98, 8.3, 0.5, 0.13], [2.78, 1.0, 8.46, 0.34, 0.11], [2.93, 1.005, 8.5, 0.12, 0.1]];
const wAt = z => { let i = 0; while (i < WINGS.length - 2 && WINGS[i + 1][2] < z) i++; const a = WINGS[i], b = WINGS[i + 1], u = (z - a[2]) / (b[2] - a[2]); return a.map((q, k) => k === 1 ? lerp(a[1], b[1], u) - (i < 2 ? 0.045 * 4 * u * (1 - u) : 0) : lerp(q, b[k], u)); };
let GMENSCH = null;
function makeASK21(o) {
  o = o || {}; const g = new T.Group(), root = new T.Group(), W = mP('#f3f5f6', { roughness: 0.2, metalness: 0.02, envMapIntensity: 0.4 }), R = mP(o.tip || '#d0202e', { roughness: 0.3 }), DK = mP('#2a2f35', { roughness: 0.7 }), IN = mP('#8b9199', { roughness: 0.9 }), GL = mP('#a9c6d6', { roughness: 0.03, metalness: 0, transparent: true, opacity: 0.2, envMapIntensity: 1.5, depthWrite: false }), piv = [], sp = z => { const a = []; for (let i = 0; i <= 6; i++) a.push(wAt(lerp(z[0], z[1], i / 6))); return a; };
  const open = (x, y) => !(x > C0 && x < C1 && y > SILL(x)); mesh(wahl(rumpf(HULL, 72), open), W, g);
  const glas = (a, b) => { const m = mesh(wahl(rumpf(CAN, 72), (x, y) => x > a && x < b && y > SILL(x) - 0.005), GL, g); m.renderOrder = 12; m.userData.gl = 1; }; glas(0, 1.93); glas(2.0, 9);
  // Haubenrahmen: Bögen und Bordwand
  const at = (L, x) => { let i = 0; while (i < L.length - 2 && L[i + 1][0] < x) i++; const u = clamp((x - L[i][0]) / (L[i + 1][0] - L[i][0]), 0, 1); return L[i].map((q, k) => lerp(q, L[i + 1][k], u)); };
  const tube = (p, r, m) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), p.length * 3, r, 6), m, g), bow = (x, r) => { const c = at(CAN, x), yc = (c[1] + c[2]) / 2, h = (c[1] - c[2]) / 2, a0 = Math.asin((SILL(x) - yc) / h), p = []; for (let k = 0; k <= 14; k++) { const a = lerp(a0, Math.PI - a0, k / 14); p.push(V(-x, yc + Math.sin(a) * h, Math.cos(a) * c[3])); } tube(p, r, W); };
  bow(0.62, 0.012); bow(1.92, 0.017); bow(2.02, 0.017); bow(3.24, 0.016); for (const s of [1, -1]) { const p = []; for (let x = 0.58; x < 3.27; x += 0.12) { const c = at(HULL, x), yc = (c[1] + c[2]) / 2, h = (c[1] - c[2]) / 2, y = SILL(x); p.push(V(-x, y, s * c[3] * Math.sqrt(Math.max(0, 1 - ((y - yc) / h) ** 2)) * 0.995)); } tube(p, 0.017, W); }
  for (const s of [1, -1]) {
    const mir = L => s > 0 ? L : spiegel(L); mesh(teil(mir(sp([0.1, 4.9])), 0, 1, null, 0.028), W, g); mesh(teil(mir(sp([4.9, 8.05])), 0, 0.77, null, 0.028), W, g); mesh(teil(mir([...sp([8.05, 8.3]), WINGS[3], WINGS[4]]), 0, 1, null, 0.028), R, g);
    const Q = sp([4.92, 8.03]), a = Q[0], b = Q[6], ha = [-(a[0] + 0.775 * a[3]), a[1], a[2] * s], hb = [-(b[0] + 0.775 * b[3]), b[1], b[2] * s], h = group(g, ha), ax = V(hb[0] - ha[0], hb[1] - ha[1], hb[2] - ha[2]).normalize(), am = mesh(teil(mir(Q), 0.78, 1, null, 0.028), W, h, [-ha[0], -ha[1], -ha[2]]); am.userData.lose = 1; h.userData = { ax, s, k: 'ail' }; piv.push(h);
    // Fuge der Bremsklappe auf der Oberseite
    { const c = [2.35, 3.65].map(z => { const w = wAt(z); return [-(w[0] + 0.5 * w[3]), w[1] + 0.105 * w[3], z * s]; }); stab(c[0], c[1], 0.006, DK, g); }
    const H = [[7.36, 1.19, 0, 0.6, 0.11], [7.5, 1.19, 1.3, 0.42, 0.1], [7.58, 1.19, 1.55, 0.28, 0.09]]; mesh(teil(mir(H), 0, 0.7), W, g); const e = group(g, [-7.78, 1.19, 0]); mesh(teil(mir(H), 0.71, 1), W, e, [7.78, -1.19, 0]).userData.lose = 1; e.userData = { ax: V(0, 0, 1), k: 'ele' }; piv.push(e);
  }
  mesh(teil([[6.72, 0.1, 0, 1.5, 0.09], [7.28, 1.17, 0, 0.98, 0.1]], 0, 0.72, [0, 0, 1]), W, g); const ru = group(g, [-7.8, 0.6, 0]); mesh(teil([[6.72, 0.03, 0, 1.5, 0.09], [7.28, 1.15, 0, 0.98, 0.1]], 0.73, 1, [0, 0, 1]), R, ru, [7.8, -0.6, 0]).userData.lose = 1; ru.userData = { ax: V(-0.42, 1.12, 0).normalize(), k: 'rud' }; piv.push(ru);
  // Fahrwerk: Bugrad, Hauptrad mit Verkleidung, Sporn; Staudruckrohr
  rad(-1.02, -0.42, 0, 0.12, 0.08, g); rad(-3.0, -0.44, 0, 0.2, 0.12, g); rad(-7.75, -0.06, 0, 0.08, 0.05, g); stab([0.01, -0.09, 0], [0.12, -0.09, 0], 0.012, DK, g);
  if (!o.lite) {
    // Schrift am Rumpf, Sitze, Brett, Knüppel, Faden
    for (const s of [1, -1]) { const K = canvasTex(512, 128), q = K.g; q.fillStyle = '#d0202e'; q.font = '800 104px Montserrat, Inter, Arial, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('ASK 21', 256, 70); K.t.needsUpdate = true; const m = mesh(new T.PlaneGeometry(1.0, 0.25), new T.MeshBasicMaterial({ map: K.t, transparent: true, depthWrite: false }), g, [-5.35, 0.08, s * 0.139]); m.rotation.y = s > 0 ? -0.03 : Math.PI + 0.03; }
    for (const x of [1.72, 2.86]) { const b = mesh(new T.BoxGeometry(0.05, 0.72, 0.46), DK, g, [-x - 0.06, 0.08, 0]); b.rotation.z = 0.42; mesh(new T.BoxGeometry(0.5, 0.05, 0.46), DK, g, [-x + 0.32, -0.3, 0]); mesh(new T.CylinderGeometry(0.012, 0.012, 0.36, 8), DK, g, [-x + 0.5, -0.2, 0], [0, 0, -0.15]); }
    mesh(new T.BoxGeometry(2.7, 0.02, 0.5), IN, g, [-1.9, -0.36, 0]); mesh(new T.BoxGeometry(0.03, 0.9, 0.56), IN, g, [-3.24, 0.06, 0]);
    const brett = (x, y, w, h) => { const b = group(g, [-x, y, 0]); b.rotation.z = -0.16; mesh(new T.BoxGeometry(0.03, h, w), mP('#23282e', { roughness: 0.85 }), b); mesh(new T.PlaneGeometry(w * 0.96, h * 0.95), new T.MeshBasicMaterial({ map: PANT.t }), b, [-0.017, 0, 0], [0, -Math.PI / 2, 0]); };
    brett(1.0, 0.1, 0.42, 0.3); brett(2.12, 0.17, 0.38, 0.27); mesh(new T.CapsuleGeometry(0.13, 0.17, 4, 14), DK, g, [-0.86, 0.235, 0], [Math.PI / 2, 0, 0]).scale.set(0.9, 1, 0.22);
  } else for (const x of [1.78, 2.9]) { const b = mesh(new T.CapsuleGeometry(0.17, 0.4, 4, 10), DK, g, [-x, 0.08, 0]); b.rotation.z = 0.3; }
  // feste Teile je Werkstoff zusammenfassen
  g.updateMatrixWorld(true); const B = new Map(); g.traverse(m => { if (m.isMesh && !m.userData.lose && !m.userData.gl && !m.material.map && m.material.isMeshStandardMaterial) { if (!B.has(m.material)) B.set(m.material, []); B.get(m.material).push(m); } });
  for (const [mt, L] of B) { if (L.length < 2) continue; const pos = [], nor = []; for (const m of L) { let q = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); q.applyMatrix4(m.matrixWorld); for (const v of q.attributes.position.array) pos.push(v); for (const v of q.attributes.normal.array) nor.push(v); m.parent.remove(m); } const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); q.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); mesh(q, mt, g); }
  if (!o.lite) {                                       // Piloten erst nach dem Zusammenfassen: sie bleiben einzeln ausblendbar
    if (!GMENSCH) GMENSCH = makeGlasmensch(T, { low: COARSE }); root.userData.crew = [[1.62, '#7cc4ff'], [2.76, '#ffd166']].map(([x, tint]) => { const y = -0.25, p = GMENSCH.sitz({ at: [-x, y, 0], k: 0.86, lean: -0.36, head: [0, 0, 0.02], tint, headset: false, order: 8, hands: [V(-x + 0.36, y + 0.22, -0.25), V(-x + 0.46, y + 0.17, 0.03)], feet: [V(-x + 0.98, y + 0.02, -0.12), V(-x + 0.98, y + 0.02, 0.12)] }); g.add(p); return p; });
  }
  g.position.set(CG, 0, 0); root.add(g); root.userData.piv = piv; root.userData.tip = R; return root;
}
// Ruder in Grad: aR, aL Querruder (Hinterkante nach unten positiv), y Seitenruder (rechts positiv)
function ruder21(r, aR, aL, y) { for (const p of r.userData.piv) { const u = p.userData; if (u.k === 'ele') continue; p.quaternion.setFromAxisAngle(u.ax, (u.k === 'ail' ? (u.s > 0 ? aR : -aL) : y) * DEG); } }
// Brett: schlichte Uhren (Fahrt, Höhe, Steigen, Kompass)
var PANT = canvasTex(640, 460);
{ const g = PANT.g, D = [[165, 130, 105, 'km/h'], [430, 130, 105, 'm'], [165, 345, 88, 'm/s'], [430, 345, 88, 'N']]; g.fillStyle = '#23282e'; g.fillRect(0, 0, 640, 460); g.textAlign = 'center'; g.textBaseline = 'middle';
  D.forEach(([x, y, r, t], k) => { g.fillStyle = '#0b0d10'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#7b848e'; g.lineWidth = 5; g.stroke(); g.strokeStyle = '#eef2f6'; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, l = i % 3 ? 10 : 20; g.lineWidth = i % 3 ? 2 : 4; g.beginPath(); g.moveTo(x + Math.cos(a) * (r - 8), y + Math.sin(a) * (r - 8)); g.lineTo(x + Math.cos(a) * (r - 8 - l), y + Math.sin(a) * (r - 8 - l)); g.stroke(); } g.fillStyle = '#cfd6de'; g.font = '600 22px Inter,Arial,sans-serif'; g.fillText(t, x, y + r * 0.42); const a = [2.3, -0.9, Math.PI, -1.57][k]; g.lineWidth = 7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72); g.stroke(); }); PANT.t.needsUpdate = true; }
const EYE21 = V(CG - 1.80, 0.44, 0);
