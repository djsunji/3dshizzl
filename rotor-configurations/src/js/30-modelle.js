// Die vier Hubschrauber mit bewegten Rotoren. UH-60L und CH-47F kommen aus uh-60/ und ch-47/ (gemeinsam/heli-auszug.js).
// Ka-32 und K-MAX sind hier gebaut: Masse nach den Typenscheinen der EASA (R.133 und K-1200), Umrisse aus Dreiseitenrissen von Wikimedia Commons, Lackierung nach Fotos.
// Rotor 0 / 1: CH-47F vorn / hinten, Ka-32 unten / oben, K-MAX rechts / links.
const FL_ = {};                                                                     // gebaute Muster
const mP = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: lin(c), roughness: 0.36, metalness: 0, envMapIntensity: 0.75 }, o));
const MT = { weiss: mP('#eef1f4'), blau: mP('#0f559c'), dunkel: mP('#1a1e24', { roughness: 0.45 }), schwarz: mP('#0b0d10', { roughness: 0.8 }), grau: mP('#8d96a1'), nabe: mP('#5d6771', { roughness: 0.42, metalness: 0.55 }), metall: mP('#aeb6bf', { roughness: 0.3, metalness: 0.7 }), reifen: mP('#16181b', { roughness: 0.95 }), blatt: mP('#3a4048', { roughness: 0.5, side: T.DoubleSide }), blattG: mP('#8b8f92', { roughness: 0.5, side: T.DoubleSide }), rot: mP('#c3202e'), rotD: mP('#c3202e', { side: T.DoubleSide }), gelb: mP('#e7b321', { side: T.DoubleSide }), abgas: mP('#5b4d44', { roughness: 0.55, metalness: 0.6, side: T.DoubleSide }) };
const schatten = g => g.traverse(o => { if (o.isMesh && !o.userData.ohne) { o.castShadow = true; o.receiveShadow = true; o.raycast = () => {}; } });
const stabG = (p, a, b, r, m) => { const A = V(...a), B = V(...b), d = B.clone().sub(A), L = d.length(), k = mesh(new T.CylinderGeometry(r, r, L, 12), m, p); k.position.copy(A).add(B).multiplyScalar(0.5); k.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return k; };
const zyl = (p, r0, r1, h, y, m, n) => mesh(new T.CylinderGeometry(r0, r1, h, n || 24), m, p, [0, y, 0]);
function rad(p, x, y, z, r, b) { const g = group(p, [x, y, z]), t = mesh(new T.TorusGeometry(r - b * 0.42, b * 0.42, 12, 32), MT.reifen, g); t.scale.z = 1.25; const n = mesh(new T.CylinderGeometry(r * 0.56, r * 0.56, b * 0.8, 20), MT.metall, g); n.rotation.x = PI / 2; return g; }
function licht(p, c, x, y, z, r) { const m = new T.MeshBasicMaterial({ color: c, toneMapped: false }), k = mesh(new T.SphereGeometry(r || 0.05, 12, 8), m, p, [x, y, z]); k.userData.ohne = true; const s = new T.Sprite(new T.SpriteMaterial({ map: glanzT, color: c, transparent: true, opacity: 0.6, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); s.scale.setScalar((r || 0.05) * 12); s.raycast = () => {}; k.add(s); return k; }
/* ---------- Rotor: Mast (geneigt), Scheibe (kippt mit dem Cyclic), Drehteil, Blätter mit Schlagen und Verstellen ---------- */
// o: N, R, dr, geo (Blattnetz für vh), nabe(sp) baut die Nabe
function rotorBau(p, H, i, geo, nabe) {
  const dr = H.dr[i], k = group(p), sp = group(k), bl = []; nabe(sp, k); const vh = -dr;
  for (let j = 0; j < H.N; j++) { const a = group(sp); a.rotation.y = j * TAU / H.N; const b = group(a), q = group(b); geo(q, vh); bl.push({ b, q }); }
  return { k, sp, bl, dr, stell(psi, coll, lon, lat, kon) { sp.rotation.y = dr * psi; k.rotation.set(lat, 0, -lon); bl.forEach(x => { x.b.rotation.z = kon; x.q.rotation.x = dr * coll; }); } };
}
const gemeinsamO = (id, cg) => { const g = group(scene), kipp = group(g, cg), R = group(kipp, cg.map(v => -v)); return { g, kipp, ROOT: R, cg, H: HD[id] }; };
// Rotorachse und Nabe im Rumpfsystem: Neigung des Masts plus Neigung der Scheibe. DISK: grösster Ausschlag der Scheibe (rad), im Bild etwa doppelt so gross wie echt
const DISK = 10 * DEG, KONG = 2.8 * DEG;
function achsen(o) { const H = o.H; o.nab = H.hub.map(h => V(...h)); o.lage = H.hub.map(() => [0, 0]); o.nabe = (i, out) => o.ROOT.localToWorld(out.copy(o.nab[i])); o.achse = (i, out) => out.set(Math.tan(H.nei[i][0] * DEG + o.lage[i][0]), 1, Math.tan(H.nei[i][1] * DEG + o.lage[i][1])).normalize().transformDirection(o.ROOT.matrixWorld); return o; }
/* ================= Ka-32 ================= */
function bauKA() {
  const o = achsen(gemeinsamO('coax', [0, 1.9, 0])), R = o.ROOT, H = o.H, BL = '#0f559c', WS = '#eef2f5', RO = '#c9d0d7';
  const rumpf = new Haut([[4.24, 1.36, 1.52, 0.05, 1.44, 2, 2], [4.12, 1.05, 1.80, 0.36, 1.43, 2, 2], [3.9, 0.85, 2.14, 0.60, 1.42, 2.2, 2.2], [3.4, 0.71, 2.58, 0.82, 1.42, 2.6, 2.6], [2.9, 0.66, 2.75, 0.92, 1.42, 3, 3], [2.3, 0.66, 2.79, 0.96, 1.42, 3.4, 3.4], [0, 0.68, 2.74, 0.97, 1.42, 3.6, 3.6], [-1.9, 0.70, 2.66, 0.88, 1.46, 3.2, 3.4], [-3.06, 0.78, 2.61, 0.70, 1.56, 2.7, 3], [-3.8, 1.12, 2.59, 0.57, 1.80, 2.3, 2.6], [-5.5, 1.78, 2.56, 0.28, 2.15, 2, 2.1], [-6.7, 2.10, 2.52, 0.13, 2.30, 2, 2], [-7.25, 2.24, 2.44, 0.04, 2.34, 2, 2]], { pow: 1.5 });
  rumpf.bau(R, (h, a, b, W, Hh) => {
    a.fillStyle = WS; a.fillRect(0, 0, W, Hh);
    for (const s of [1, -1]) {
      const fl = (P, c) => { h.pfad(a, P, s); a.fillStyle = c; a.fill(); };
      fl([[4.24, 0.5], [4.24, 1.02], [2.6, 1.02], [-2.6, 1.02], [-4.2, 1.62], [-7.25, 2.30], [-7.25, 1.5], [-3, 0.5]], BL); fl([[4.2, 1.14], [4.2, 1.20], [2.6, 1.20], [-2.6, 1.20], [-4.2, 1.78], [-7.2, 2.40], [-7.2, 2.35], [-4.2, 1.70], [-2.6, 1.12], [2.6, 1.12]], BL);
      fl([[3.4, 2.62], [2.3, 2.62], [-3.6, 2.42], [-7.2, 2.46], [-7.2, 3], [3.4, 3]], BL);
      // Frontscheiben bis zur Mitte, gewölbte Seitenscheibe, Kinnfenster
      fenster(h, a, b, [[4.03, 1.78], [3.52, 1.82], [3.06, 2.55], [3.06, 3], [4.03, 3]], s, { rand: 6 });
      fenster(h, a, b, h.rund([[3.38, 1.80], [2.45, 1.80], [2.45, 2.56], [2.98, 2.56]], 0.16), s, { rand: 7, rc: '#2a3644' });
      fenster(h, a, b, h.rund([[4.10, 1.70], [3.62, 1.68], [3.62, 1.16], [4.02, 1.10]], 0.08), s, { rand: 6 });
      fenster(h, a, b, h.rund([[1.60, 2.06], [1.19, 2.06], [1.19, 2.42], [1.60, 2.42]], 0.06), s, { rand: 5 }); fenster(h, a, b, h.rund([[-1.56, 2.10], [-2.0, 2.10], [-2.0, 2.42], [-1.56, 2.42]], 0.06), s, { rand: 5 });
      fuge(h, a, h.rund([[-1.1, 1.36], [-2.44, 1.36], [-2.44, 2.56], [-1.1, 2.56]], 0.12), s, true, 0.6); fuge(h, a, h.rund([[3.5, 1.36], [2.40, 1.36], [2.40, 2.60], [2.95, 2.60]], 0.08), s, true, 0.6);
      for (const x of [2.1, 0.6, -0.7, -2.9, -3.9, -5.0]) fuge(h, a, [[x, 0.75], [x, h.C(x)[2] - 0.02]], s, false, 0.2);
      h.text(a, 'Ka-32', 2.98, 1.50, 0.21, BL, s); h.text(a, 'HB-XKA', -4.9, 2.18, 0.17, BL, s);
    }
    h.pfad(a, [[3.9, 0, 'o'], [3.05, 0, 'o']], 1, false); a.strokeStyle = WS; a.lineWidth = 0.05 * Hh / 3; a.stroke();
  });
  // Triebwerksverkleidung mit zwei runden Einläufen und seitlichen Abgasrohren
  new Haut([[2.52, 2.86, 3.06, 0.30, 2.98, 2.2, 2.2], [2.47, 2.70, 3.18, 0.62, 2.95, 2.4, 2.4], [2.34, 2.6, 3.27, 0.80, 2.92, 2.6, 2.5], [2.0, 2.55, 3.36, 0.87, 2.9, 2.7, 2.6], [0.83, 2.5, 3.49, 0.89, 2.88, 2.7, 2.5], [-0.73, 2.5, 3.51, 0.89, 2.86, 2.7, 2.4], [-2.28, 2.42, 3.30, 0.78, 2.78, 2.5, 2.3], [-3.15, 2.36, 2.99, 0.54, 2.66, 2.2, 2.2], [-3.95, 2.3, 2.58, 0.10, 2.5, 2, 2]], { nu: 70, nv: 52, pow: 1.3, W: 1024, H: 512 }).bau(R, (h, a, b, W, Hh) => {
    a.fillStyle = WS; a.fillRect(0, 0, W, Hh); for (const s of [1, -1]) { h.pfad(a, [[2.52, 2.4], [2.52, 3.4], [2.1, 3.4], [1.85, 2.9], [1.75, 2.4]], s); a.fillStyle = BL; a.fill(); h.pfad(a, [[0.85, 2.72], [-0.1, 2.72], [-0.45, 3.1], [-0.2, 3.38], [0.85, 3.38]], s); a.fillStyle = '#2a2f36'; a.fill(); for (const x of [1.4, -0.9, -1.8]) fuge(h, a, [[x, 2.5], [x, 3.6]], s, false, 0.35); fuge(h, a, h.rund([[1.3, 2.75], [0.95, 2.75], [0.95, 3.1], [1.3, 3.1]], 0.05), s, true, 0.4); h.text(a, 'KAMOV', 1.62, 3.02, 0.13, BL, s); }
  });
  for (const s of [1, -1]) { const e = group(R, [2.5, 3.0, s * 0.47]); e.rotation.y = -s * 0.1; mesh(new T.CylinderGeometry(0.335, 0.36, 0.42, 32, 1, true), MT.blau, e, [-0.14, 0, 0], [0, 0, -PI / 2]).material = mP(BL, { side: T.DoubleSide }); mesh(new T.TorusGeometry(0.315, 0.04, 12, 36), MT.dunkel, e, [0.07, 0, 0], [0, PI / 2, 0]); mesh(new T.CircleGeometry(0.31, 30), MT.schwarz, e, [0.0, 0, 0], [0, PI / 2, 0]); mesh(drehK([[0.13, 0], [0.05, 0.09], [-0.1, 0.13]], 20), MT.grau, e);
    const x = group(R, [0.35, 3.08, s * 0.92]); mesh(new T.CylinderGeometry(0.33, 0.33, 0.42, 30, 1, true), MT.abgas, x, [0, 0, 0], [PI / 2, 0, 0]); mesh(new T.CircleGeometry(0.325, 28), MT.schwarz, x, [0, 0, s * 0.12], [0, s > 0 ? 0 : PI, 0]); mesh(new T.TorusGeometry(0.33, 0.018, 8, 36), MT.dunkel, x, [0, 0, s * 0.21]);
    // Zusatztank an der Seite
    new Haut([[1.18, 1.75, 2.25, 0.03, 2, 3, 3], [1.1, 1.62, 2.40, 0.17, 2, 4, 4], [0.9, 1.56, 2.46, 0.24, 2, 5, 5], [-0.25, 1.56, 2.46, 0.24, 2, 5, 5], [-0.43, 1.62, 2.40, 0.17, 2, 4, 4], [-0.52, 1.75, 2.25, 0.03, 2, 3, 3]], { z0: s * 0.93, nu: 30, nv: 40, pow: 1 }).bau(R, null, mP(WS));
    // Fahrwerk: Hauptbein aussen an Streben, Bugrad
    stabG(R, [-0.66, 2.52, s * 0.88], [-0.86, 1.62, s * 1.72], 0.055, MT.blau); stabG(R, [-0.86, 1.62, s * 1.72], [-0.88, 0.85, s * 1.75], 0.065, MT.blau); stabG(R, [-0.88, 0.9, s * 1.75], [-0.88, 0.32, s * 1.64], 0.045, MT.metall); for (const x of [-0.42, -1.5]) stabG(R, [x, 1.22, s * 0.9], [-0.88, 1.22, s * 1.72], 0.04, MT.blau); rad(R, -0.88, 0.31, s * 1.78, 0.31, 0.18); stabG(R, [2.12, 0.75, s * 0.66], [2.12, 0.5, s * 0.66], 0.055, MT.blau); stabG(R, [2.12, 0.52, s * 0.66], [2.0, 0.25, s * 0.60], 0.035, MT.metall); rad(R, 2.0, 0.24, s * 0.70, 0.24, 0.17); }
  /* Leitwerk: zwei Seitenflossen mit Rudern, vorn näher zusammen */
  const wm = mP(WS, { side: T.DoubleSide }), bm = mP(BL, { side: T.DoubleSide }); o.sr = []; mesh(flaeche2([{ p: [-5.85, 2.3, -1.5], c: 1.05, t: 0.12 }, { p: [-5.85, 2.3, 1.5], c: 1.05, t: 0.12 }], { innen: true }), wm, R); stabG(R, [-6.2, 2.0, 0.1], [-6.1, 2.27, 1.0], 0.025, MT.blau); stabG(R, [-6.2, 2.0, -0.1], [-6.1, 2.27, -1.0], 0.025, MT.blau);
  for (const s of [1, -1]) { const g = group(R, [-5.47, 0, s * 1.45]); g.rotation.y = s * 9 * DEG; const S1 = [{ p: [-0.10, 1.31, 0], c: 1.45, t: 0.07 }, { p: [0, 1.55, 0], c: 1.80, t: 0.08 }, { p: [-0.02, 2.4, 0], c: 1.84, t: 0.08 }, { p: [-0.08, 3.25, 0], c: 1.62, t: 0.08 }, { p: [-0.22, 3.44, 0], c: 1.3, t: 0.07 }], e = 0.52; mesh(flaeche2(S1, { lot: 'z', e, nu: 24 }), wm, g); for (const q of [S1[0], S1[4]]) mesh(randkappe(q, { lot: 'z', e }), bm, g);
    const hx = -0.93, k = group(g, [hx, 0, 0]), sub = S1.map(q => { const f = clamp((q.p[0] - hx) / q.c, 0, 1); return { p: [q.p[0] - hx, q.p[1], 0], c: q.c, t: q.t, f }; }); mesh(flaeche2(sub, { lot: 'z', a: 0.52, e: 1, nu: 20 }), bm, k); for (const q of [sub[0], sub[4]]) mesh(randkappe(q, { lot: 'z', a: 0.52, e: 1 }), bm, k); o.sr.push(k); }
  /* Mast mit zwei Naben: der obere Rotor sitzt auf einer Welle, die innen durch die untere läuft */
  const M = group(R, [0, 3.74, 0]); M.rotation.z = -H.nei[0][0] * DEG; o.mast = M; const SEP = 1.40; o.nab[1].set(SEP * Math.sin(H.nei[0][0] * DEG), 3.74 + SEP * Math.cos(H.nei[0][0] * DEG), 0);
  zyl(M, 0.24, 0.32, 0.42, -0.28, MT.nabe); zyl(M, 0.085, 0.085, SEP + 0.2, SEP / 2, MT.metall); zyl(M, 0.15, 0.17, 0.5, 0.42, MT.nabe); zyl(M, 0.17, 0.13, 0.26, 0.86, MT.nabe);
  const taumel = []; for (const y of [-0.12, 0.34, 0.95]) { const t = group(M, [0, y, 0]); zyl(t, 0.31, 0.31, 0.055, 0, MT.dunkel, 30); zyl(t, 0.23, 0.23, 0.10, 0.02, MT.nabe, 30); taumel.push(t); }
  const geo = (q, vh) => { stabG(q, [0.34, 0, 0], [1.25, 0, 0], 0.075, MT.nabe); mesh(blattGeo(H.R, 0.145, r => lerp(0.24, 0.48, sstep(0.275, 0.29, r)) * (1 - 0.12 * sstep(0.975, 1, r)), r => (0.75 - r) * 8 * DEG, r => r < 0.28 ? lerp(0.42, 0.24, sstep(0.145, 0.28, r)) : 0.12, vh, { nu: 60 }), MT.blattG, q); mesh(blattGeo(H.R, 0.955, () => 0.44, r => (0.75 - r) * 8 * DEG, () => 0.12, vh, { nu: 2 }), MT.gelb, q).scale.set(1.0004, 1.06, 1.01); const w = mesh(new T.SphereGeometry(0.05, 10, 8), MT.dunkel, q, [H.R * 0.235, -0.09, vh * 0.22]); w.scale.x = 1.6; };
  const nabe = sp => { zyl(sp, 0.19, 0.21, 0.24, 0, MT.nabe); for (let i = 0; i < 3; i++) { const a = group(sp); a.rotation.y = i * TAU / 3; mesh(new T.BoxGeometry(0.36, 0.15, 0.17), MT.nabe, a, [0.24, 0, 0]); const c = mesh(new T.CylinderGeometry(0.095, 0.095, 0.27, 16), MT.metall, a, [0.42, 0, 0]); c.rotation.x = 0; } };
  const u = group(M), ob = group(M, [0, SEP, 0]); o.rot = [rotorBau(u, H, 0, geo, nabe), rotorBau(ob, H, 1, geo, nabe)]; zyl(o.rot[1].sp, 0.10, 0.16, 0.14, 0.18, MT.dunkel);
  // Steuerstangen drehen mit: vom Zwischenstück zum oberen Rotor
  const st1 = group(o.rot[1].sp); for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + 0.5; stabG(st1, [0.27 * Math.cos(a), -0.42, 0.27 * Math.sin(a)], [0.34 * Math.cos(a), -0.02, 0.34 * Math.sin(a)], 0.018, MT.metall); } const st0 = group(o.rot[0].sp); for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + 0.5; stabG(st0, [0.27 * Math.cos(a), 0.33, 0.27 * Math.sin(a)], [0.34 * Math.cos(a), 0.02, 0.34 * Math.sin(a)], 0.018, MT.metall); }
  stabG(R, [4.15, 1.5, 0.12], [5.0, 1.52, 0.12], 0.018, MT.dunkel); licht(R, '#ff3040', -5.75, 2.38, -1.42, 0.035); licht(R, '#25e06a', -5.75, 2.38, 1.42, 0.035); o.blitz = [licht(R, '#ff3a30', -2.7, 3.24, 0, 0.05), licht(R, '#ff3a30', 0, 0.62, 0, 0.05)];
  o.stellen = z => { o.rot.forEach((r, i) => { const q = z.r[i]; o.lage[i] = [q[1] * DISK, q[2] * DISK]; r.stell(z.psi + (i ? 0.5 : 0), z.blatt[i], o.lage[i][0], o.lage[i][1], z.kon[i]); }); taumel.forEach((t, i) => { const q = z.r[i === 0 ? 0 : 1]; t.rotation.set(q[2] * DISK * 1.3, 0, -q[1] * DISK * 1.3); }); o.sr.forEach(k => { k.rotation.y = (z.sr || 0); }); const bz = (performance.now() % 1200) < 90; o.blitz.forEach(b => { b.visible = bz; }); };
  schatten(o.g); return o;
}
/* ================= K-MAX ================= */
function bauKM() {
  const o = achsen(gemeinsamO('mesh', [0, 1.8, 0])), R = o.ROOT, H = o.H, WS = '#f0f1ee', RT = '#bb1c23', SW = '#15181c';
  const rumpf = new Haut([[4.24, 0.86, 0.94, 0.03, 0.90, 2, 2], [4.12, 0.72, 1.06, 0.14, 0.89, 2, 2], [3.9, 0.665, 1.21, 0.23, 0.90, 2.1, 2], [3.5, 0.66, 1.42, 0.34, 0.95, 2.3, 2], [2.95, 0.66, 1.69, 0.45, 1.10, 2.5, 2.2], [2.5, 0.66, 2.26, 0.50, 1.3, 2.6, 2.2], [2.05, 0.66, 2.77, 0.545, 1.5, 2.6, 2.2], [1.5, 0.66, 3.12, 0.59, 1.6, 2.7, 2.3], [0.58, 0.67, 3.26, 0.63, 1.7, 2.8, 2.5], [-0.3, 0.68, 3.18, 0.63, 1.75, 2.8, 2.6], [-1.2, 0.76, 3.06, 0.53, 1.85, 2.7, 2.6], [-1.72, 0.81, 2.98, 0.44, 1.85, 2.6, 2.6], [-1.92, 0.83, 2.30, 0.37, 1.6, 2.6, 2.6], [-2.4, 0.87, 2.13, 0.335, 1.5, 2.6, 2.6], [-4.4, 1.14, 1.95, 0.30, 1.54, 2.5, 2.5], [-7.1, 1.47, 1.96, 0.12, 1.7, 2.2, 2.2], [-8.0, 1.62, 1.82, 0.03, 1.72, 2, 2]], { pow: 1.3 });
  rumpf.bau(R, (h, a, b, W, Hh) => {
    a.fillStyle = WS; a.fillRect(0, 0, W, Hh);
    for (const s of [1, -1]) {
      const fl = (P, c) => { h.pfad(a, P, s); a.fillStyle = c; a.fill(); };
      fl([[4.24, 0.4], [4.24, 0.92], [3.2, 1.06], [1.2, 1.12], [-0.3, 1.40], [-1.3, 2.05], [-1.95, 2.9], [-3.2, 2.9], [-3.2, 0.4]], RT); fl([[3.6, 0.4], [3.6, 0.72], [1.2, 0.86], [-0.4, 0.94], [-1.8, 1.3], [-2.9, 2.6], [-8, 2.6], [-8, 0.4]], SW); fl([[-1.88, 2.05], [-1.70, 2.05], [-1.70, 3.2], [-1.95, 3.2]], '#2a2d31');
      // Frontscheibe bis zur Mitte, grosse Türscheibe, Dachfenster
      fenster(h, a, b, [[2.98, 1.60], [2.62, 1.60], [1.86, 2.66], [1.86, 4], [2.98, 4]], s, { rand: 6 });
      fenster(h, a, b, h.rund([[2.50, 1.42], [1.30, 1.30], [1.20, 2.40], [1.78, 2.62]], 0.09), s, { rand: 6 }); fenster(h, a, b, h.rund([[1.62, 2.78], [1.02, 2.78], [1.02, 3.0], [1.40, 3.0]], 0.05), s, { rand: 4 });
      fuge(h, a, h.rund([[2.60, 0.92], [1.22, 0.92], [1.12, 2.48], [1.80, 2.70]], 0.09), s, true, 0.6); fuge(h, a, h.rund([[0.9, 1.35], [-0.6, 1.35], [-0.6, 2.75], [0.9, 2.75]], 0.08), s, true, 0.4); for (const x of [-2.9, -3.7, -4.9, -6.0]) fuge(h, a, [[x, 0.9], [x, h.C(x)[2] - 0.02]], s, false, 0.25); fl(h.rund([[0.5, 2.55], [0.12, 2.55], [0.12, 2.95], [0.5, 2.95]], 0.05), '#22262b');
      h.text(a, 'K-MAX', 0.12, 2.12, 0.30, RT, s); h.text(a, 'HB-ZMX', -5.45, 1.66, 0.24, '#eef1f4', s);
    }
    h.pfad(a, [[2.95, 0, 'o'], [1.9, 0, 'o']], 1, false); a.strokeStyle = '#1a1d22'; a.lineWidth = 0.03 * Hh / 2.4; a.stroke();
  });
  const wm = mP(WS, { side: T.DoubleSide }), rm = mP(RT, { side: T.DoubleSide }), sm = mP(SW, { side: T.DoubleSide });
  { const e = group(R, [-2.05, 2.66, 0]); mesh(new T.CylinderGeometry(0.205, 0.22, 0.6, 28, 1, true), MT.abgas, e, [0, 0, 0], [0, 0, PI / 2]); mesh(new T.CircleGeometry(0.2, 26), MT.schwarz, e, [-0.2, 0, 0], [0, -PI / 2, 0]); }
  /* Zwei Türme, um 12.5° nach aussen geneigt, mit dem Warnschild */
  o.rot = []; const geo = (q, vh) => {
    stabG(q, [0.16, 0, 0], [0.95, 0, 0], 0.055, MT.nabe); const ch = r => lerp(0.17, 0.42, sstep(0.09, 0.36, r)) * (1 - 0.08 * sstep(0.97, 1, r)), tw = r => (0.75 - r) * 7 * DEG, di = r => lerp(0.42, 0.12, sstep(0.09, 0.34, r)); mesh(blattGeo(H.R, 0.09, ch, tw, di, vh, { nu: 50 }), MT.blatt, q); mesh(blattGeo(H.R, 0.30, ch, tw, di, vh, { nu: 14 }), mP('#c9b48a', { side: T.DoubleSide }), q).scale.set(0.62, 1.05, 1.02); mesh(blattGeo(H.R, 0.965, ch, tw, di, vh, { nu: 2 }), MT.rotD, q).scale.set(1.0004, 1.06, 1.01);
    // Servo Flap hinter der Hinterkante bei etwa 75 % Radius
    const x0 = 0.685 * H.R, x1 = 0.815 * H.R, hz = -vh * 0.33; for (const x of [x0 + 0.1, x1 - 0.1]) mesh(new T.BoxGeometry(0.03, 0.045, 0.34), MT.dunkel, q, [x, 0, -vh * 0.30]); const f = group(q, [(x0 + x1) / 2, 0.02, hz + -vh * 0.07]); const fm = mesh(blattGeo(1, 0, () => 0.24, () => 0, () => 0.13, vh, { nu: 2 }), MT.gelb, f, [-(x1 - x0) / 2, 0, 0]); fm.scale.x = x1 - x0; q.userData.f = f; q.userData.vh = vh; };
  const nabe = sp => { zyl(sp, 0.10, 0.12, 0.26, 0, MT.nabe); mesh(new T.BoxGeometry(0.62, 0.12, 0.2), MT.nabe, sp, [0, 0.02, 0]); for (const s of [1, -1]) mesh(new T.CylinderGeometry(0.075, 0.075, 0.22, 14), MT.metall, sp, [s * 0.26, 0.02, 0]); zyl(sp, 0.06, 0.09, 0.09, 0.16, MT.dunkel); };
  H.hub.forEach((hb, i) => { const s = hb[2] > 0 ? 1 : -1, M = group(R, hb); M.rotation.x = H.nei[i][1] * DEG; const t = 0.222; const zz = y => s * (0.645 - (4.14 - y) * t); mesh(flaeche2([{ p: [0.95, 2.75, zz(2.75)], c: 1.72, t: 0.32 }, { p: [0.72, 3.15, zz(3.15)], c: 1.38, t: 0.32 }, { p: [0.42, 3.55, zz(3.55)], c: 0.90, t: 0.38 }, { p: [0.28, 3.93, zz(3.93)], c: 0.58, t: 0.5 }], { lot: 'z', nu: 24 }), wm, R); mesh(randkappe({ p: [0.28, 3.93, zz(3.93)], c: 0.58, t: 0.5 }, { lot: 'z' }), sm, R); zyl(M, 0.075, 0.09, 0.4, -0.18, MT.metall); zyl(M, 0.18, 0.18, 0.05, -0.17, MT.nabe, 26);
    const tx = canvasTex(256, 192); tx.g.fillStyle = WS; tx.g.fillRect(0, 0, 256, 192); tx.g.fillStyle = '#16181b'; tx.g.font = '800 44px Inter, Arial, sans-serif'; tx.g.textAlign = 'center'; tx.g.textBaseline = 'middle'; ['WARNING', 'APPROACH', 'FROM FRONT'].forEach((w, k) => tx.g.fillText(w, 128, 40 + k * 56, 244)); tx.t.needsUpdate = true; const sch = mesh(new T.PlaneGeometry(0.44, 0.33), new T.MeshStandardMaterial({ map: tx.t, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -3 }), R); const yS = 3.42; sch.position.set(-0.02, yS, zz(yS) + s * 0.185); sch.rotation.set(s * 0.02, s > 0 ? 0 : PI, 0); sch.rotation.x = s > 0 ? 0.10 : -0.10; sch.userData.ohne = true;
    o.rot.push(rotorBau(M, H, i, geo, nabe)); });
  /* Leitwerk: Höhenflosse mit Endscheiben, Seitenflosse mit Ruder */
  mesh(flaeche2([{ p: [-3.35, 1.78, -1.5], c: 0.78, t: 0.13 }, { p: [-3.35, 1.78, 1.5], c: 0.78, t: 0.13 }], { innen: true }), sm, R); for (const s of [1, -1]) { const E = [{ p: [-3.26, 0.95, s * 1.42], c: 0.80, t: 0.08 }, { p: [-3.36, 2.38, s * 1.60], c: 0.80, t: 0.08 }]; mesh(flaeche2(E, { lot: 'z' }), rm, R); for (const q of E) mesh(randkappe(q, { lot: 'z' }), rm, R); }
  { const A = { p: [-7.02, 1.62, 0], c: 1.02, t: 0.10 }, B = { p: [-7.62, 3.92, 0], c: 0.86, t: 0.10 }, e = 0.62; mesh(flaeche2([A, B], { lot: 'z', e }), sm, R); mesh(randkappe(B, { lot: 'z', e }), sm, R); const a = V(A.p[0] - e * A.c, A.p[1], 0), bb = V(B.p[0] - e * B.c, B.p[1], 0), hg = group(R, a.toArray()), k = o.ruder = group(hg), sub = q => ({ p: [q.p[0] - a.x, q.p[1] - a.y, 0], c: q.c, t: q.t }); mesh(flaeche2([sub(A), sub(B)], { lot: 'z', a: e, e: 1, nu: 8 }), rm, k); mesh(randkappe(sub(B), { lot: 'z', a: e, e: 1 }), rm, k); o.ruderAx = bb.sub(a).normalize(); }
  /* Fahrwerk mit Tellern für weichen Grund, Lasthaken */
  for (const s of [1, -1]) { stabG(R, [-0.58, 0.92, s * 0.5], [-0.58, 0.96, s * 2.05], 0.075, wm); stabG(R, [-0.58, 1.12, s * 2.05], [-0.58, 0.55, s * 2.07], 0.06, MT.metall); stabG(R, [-0.58, 0.6, s * 2.07], [-0.62, 0.21, s * 2.0], 0.035, MT.metall); rad(R, -0.62, 0.21, s * 2.1, 0.21, 0.14); const t = mesh(new T.BoxGeometry(0.62, 0.03, 0.34), wm, R, [-0.62, 0.13, s * 2.1]); t.scale.set(1, 1, 1); }
  stabG(R, [3.6, 0.68, 0], [3.6, 0.4, 0], 0.045, MT.metall); rad(R, 3.55, 0.19, 0, 0.19, 0.13); mesh(new T.BoxGeometry(0.4, 0.02, 0.3), wm, R, [3.55, 0.11, 0]); stabG(R, [0, 0.68, 0], [0, 0.42, 0], 0.03, MT.metall); mesh(new T.TorusGeometry(0.07, 0.02, 8, 20, 4.6), MT.dunkel, R, [0, 0.35, 0]);
  licht(R, '#25e06a', -3.75, 2.42, 1.6, 0.03); licht(R, '#ff3040', -3.75, 2.42, -1.6, 0.03); o.blitz = [licht(R, '#ff3a30', -8.05, 4.0, 0, 0.04), licht(R, '#ff3a30', 0.6, 0.62, 0, 0.045)];
  o.stellen = z => { o.rot.forEach((r, i) => { const q = z.r[i]; o.lage[i] = [q[1] * DISK * 0.6, q[2] * DISK * 0.6]; r.stell(z.psi + (i ? (z.ph === undefined ? 90 : z.ph) * DEG : 0), z.blatt[i], o.lage[i][0], o.lage[i][1], z.kon[i]); r.bl.forEach(b => { const u = b.q.userData; u.f.rotation.x = -u.vh * (z.klap ? z.klap[i] : 0) * -1; }); }); o.ruder.quaternion.setFromAxisAngle(o.ruderAx, z.sr || 0); const bz = (performance.now() % 1200) < 90; o.blitz.forEach(b => { b.visible = bz; }); };
  schatten(o.g); return o;
}
/* ================= UH-60L und CH-47F aus dem Repo ================= */
function bauUH() {
  const M = window.makeUH60(T, { low: COARSE }), o = achsen(gemeinsamO('single', [0, 1.9, 0])), H = o.H; o.ROOT.add(M.ROOT); o.M = M; o.g.traverse(q => { if (q.isMesh) q.raycast = () => {}; });
  o.stellen = z => { const q = z.r[0]; o.lage[0] = [q[1] * DISK, q[2] * DISK]; M.rotor(z.psi, { nr: 100, lift: 1 + 0.3 * q[0], coll: clamp(0.5 + 0.3 * q[0], 0, 1), lon: q[1] * 1.6, lat: q[2] * 1.6 }); M.lights(performance.now() / 1000, true); };
  o.heckP = out => o.ROOT.localToWorld(out.set(H.heck.x, H.heck.y, H.heck.z)); return o;
}
function bauCH() {
  const M = window.makeCH47(T, { low: COARSE }), o = achsen(gemeinsamO('tandem', [0, 2.2, 0])); o.ROOT.add(M.ROOT); o.M = M; o.g.traverse(q => { if (q.isMesh) q.raycast = () => {}; });
  // z.r kommt aus stell(): Differential Collective und Querneigung je Scheibe, zurückgerechnet auf Stick und Pedale
  o.stellen = z => { const [a, b] = z.r; o.lage = [[0, a[2] * DISK], [0, b[2] * DISK]]; M.rotor(z.psi, { nr: 100, lift: 1, coll: clamp(0.5 + 0.15 * (a[0] + b[0]), 0, 1), lon: (b[0] - a[0]) * 0.9, lat: (a[2] + b[2]) / 2, ped: (a[2] - b[2]) / 2, exag: 1.67 }); M.lights(performance.now() / 1000, true); };
  return o;
}
const BAUER = { single: bauUH, tandem: bauCH, coax: bauKA, mesh: bauKM }, flz = id => FL_[id] || (FL_[id] = BAUER[id]());
