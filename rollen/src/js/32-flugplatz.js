// Pisten 09/27 und 15/33, Rollwege, Vorfeld, Markierungen nach ICAO Annex 14 (Rollhalteort Muster A und B, Zwischenhalt, Gebot am
// Boden, verstärkte Mittellinie), Befeuerung (grüne Mitte, blauer Rand, Haltebalken, Wächterlichter) und die Rollführungsschilder.
Object.assign(RM, { twy: flat(0xd8d8d8, 2.5, { map: TXR.asph }), rw2: flat(0xf2f2f2, 2.8, { map: TXR.asph }), red: flat(0xb8141e, 5, { roughness: 0.8 }), yel6: flat(0xc98a02, 6, { roughness: 0.75 }) });
RM.yel.color.setHex(0xc98a02); RM.yel6.color.convertSRGBToLinear(); RM.yel.color.convertSRGBToLinear();
// Farbe aus sRGB: kräftige Töne für Fahrzeuge, Schilder und Einwinker
const mL = (c, o) => { const m = mS(c, o); m.color.convertSRGBToLinear(); return m; };
const phiOf = (dx, dz) => Math.atan2(-dx, -dz);                               // Drehung einer Bodenfläche, deren «oben» nach (dx, dz) zeigt
function ground(w, h, mat, x, z, dx, dz) { const m = new T.Mesh(new T.PlaneGeometry(w, h), mat); m.rotation.set(-Math.PI / 2, 0, phiOf(dx, dz)); m.position.set(x, 0, z); m.renderOrder = mat.userData.ro || 5; airport.add(m); return m; }
// Rechteck in einem gedrehten Rahmen: Mitte (cx, cz), Achse u, längs a0 … a1, quer b0 … b1
const orc = (q, cx, cz, ux, uz, a0, a1, b0, b1) => { const P = (a, b) => [cx + ux * a - uz * b, cz + uz * a + ux * b]; q.push(...P(a0, b0), ...P(a1, b0), ...P(a1, b1), ...P(a0, b1)); };

/* ---------- Beläge ---------- */
{
  const g = airport, L = RW.L, H = RW.H, SH = 7.5, X2 = X.X2, h = X.TW / 2; let q;
  q = []; rc(q, -60, L + 60, H, H + SH); rc(q, -60, L + 60, -H - SH, -H); g.add(quads(q, RM.sh, 0.02));
  q = []; rc(q, 0, L, -H, H); g.add(quads(q, RM.rwy, 1 / 24));
  q = []; rc(q, -60, 0, -H, H); rc(q, L, L + 60, -H, H); g.add(quads(q, RM.stp, 1 / 24));
  q = []; orc(q, X2.cx, X2.cz, X2.ux, X2.uz, X2.s0, X2.s1, -X2.W / 2, X2.W / 2); g.add(quads(q, RM.rw2, 1 / 24));
  for (const [x0, x1] of [[350, 1050], [L - 1050, L - 350]]) { const pg = new T.PlaneGeometry(x1 - x0, RW.W * 0.62); pg.rotateX(-Math.PI / 2); pg.translate((x0 + x1) / 2, 0, 0); const m = new T.Mesh(pg, RM.rub); m.renderOrder = 4; g.add(m); }
  // Rollwege und Vorfeld
  q = []; rc(q, 14 - h, 2786 + h, X.AZ - h, X.AZ + h); for (const x of [14, 900, 1650, 2786]) rc(q, x - h, x + h, X.AZ + h, -H - 1); for (const x of [900, 1400]) rc(q, x - h, x + h, APZ, X.AZ - h);
  // Ausrundungen: Ecke (cx, cz), Bogen mit Radius r in Richtung (sx, sz)
  const fil = (cx, cz, sx, sz, r) => { const n = 8; for (let i = 0; i < n; i++) { const a = i / n * Math.PI / 2, b = (i + 1) / n * Math.PI / 2, P = t => [cx + sx * r * (1 - Math.cos(t)), cz + sz * r * (1 - Math.sin(t))]; const A = P(a), B = P(b); q.push(cx, cz, ...A, ...B, ...B); } };
  for (const x of [900, 1650]) for (const s of [-1, 1]) fil(x + s * h, X.AZ + h, s, 1, 26);
  fil(14 + h, X.AZ + h, 1, 1, 26); fil(2786 - h, X.AZ + h, -1, 1, 26);
  for (const x of [900, 1400]) for (const s of [-1, 1]) { fil(x + s * h, X.AZ - h, s, -1, 26); fil(x + s * h, APZ, s, 1, 20); }
  for (const [x, s] of [[14, 1], [900, 1], [900, -1], [1650, 1], [1650, -1], [2786, -1]]) fil(x + s * h, -H, s, -1, 24);
  g.add(quads(q, RM.twy, 1 / 24));
  q = []; rc(q, 780, 1660, X.AZ - 247, APZ); g.add(quads(q, RM.apron, 1 / 30));
}

/* ---------- weisse Markierungen der Pisten ---------- */
{
  const g = airport, L = RW.L, H = RW.H, X2 = X.X2; let q = [];
  const E = [{ x: 0, s: 1, n: '27' }, { x: L, s: -1, n: '09' }], XX = (e, a, b) => e.s > 0 ? [e.x + a, e.x + b] : [e.x - b, e.x - a];
  for (const e of E) {
    for (let k = 0; k < 6; k++) { const z0 = 1.7 + k * 3.5; for (const sd of [1, -1]) rc(q, ...XX(e, 6, 36), Math.min(sd * z0, sd * (z0 + 1.8)), Math.max(sd * z0, sd * (z0 + 1.8))); }
    for (const sd of [1, -1]) rc(q, ...XX(e, 400, 455), Math.min(sd * 9, sd * 16), Math.max(sd * 9, sd * 16));
    for (const p of [150, 300, 600, 750, 900]) for (const sd of [1, -1]) for (const o of (p < 300 ? [6, 9.5, 13] : p < 750 ? [6, 9.5] : [6])) rc(q, ...XX(e, p, p + 22.5), Math.min(sd * o, sd * (o + 1.8)), Math.max(sd * o, sd * (o + 1.8)));
    ground(7.6, 9, numMat(e.n), e.x + e.s * 52.5, 0, e.s, 0);
  }
  for (let x = 70; x + 30 < L - 70; x += 50) rc(q, x, x + 30, -0.45, 0.45);
  rc(q, 0, L, H - 0.9, H); rc(q, 0, L, -H, -H + 0.9);
  // 15/33: ohne Instrumentenanflug, Achse, Schwelle, Ränder; wo sie die 09/27 kreuzt, gehen deren Markierungen vor
  const cross = a => Math.abs(X2.cz + X2.uz * a) < H + 2;
  for (let a = X2.s0 + 60; a + 30 < X2.s1 - 60; a += 50) if (!cross(a) && !cross(a + 30)) orc(q, X2.cx, X2.cz, X2.ux, X2.uz, a, a + 30, -0.3, 0.3);
  for (const s of [1, -1]) { for (let k = 0; k < 4; k++) for (const sd of [1, -1]) { const b = 1.6 + k * 3.3, a0 = s > 0 ? X2.s0 + 6 : X2.s1 - 36; orc(q, X2.cx, X2.cz, X2.ux, X2.uz, a0, a0 + 30, Math.min(sd * b, sd * (b + 1.8)), Math.max(sd * b, sd * (b + 1.8))); }
    const p = X.x2p(s > 0 ? X2.s0 + 46 : X2.s1 - 46); ground(7, 9, numMat(s > 0 ? '33' : '15'), p[0], p[1], s * X2.ux, s * X2.uz); }
  g.add(quads(q, RM.white, 0.025));
}

/* ---------- gelbe Markierungen der Rollwege ---------- */
const MIDL = [];                                                                // Mittellinien für Farbe und grüne Lichter: { p: [[x, z] …], ex: Nähe zur Piste }
{
  const g = airport, q = [], q6 = [], qr = [], h = X.TW / 2, w = 0.3;
  const poly = (P, wd) => { for (let i = 1; i < P.length; i++) sg(q, P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], wd || w); };
  const mid = (P, ex) => { MIDL.push({ p: P, ex }); poly(P); };
  const AZ = X.AZ, TL = X.TLZ;
  mid([[14 + 32, AZ], [2786 - 32, AZ]]);
  mid([[1660, TL], [800, TL]]);
  for (const x of [900, 1400]) mid([[x, TL + 32], [x, AZ - 32]]);
  mid([[900, AZ - 32], [900, AZ + 32]]);
  for (const x of [14, 900, 1650, 2786]) mid([[x, AZ + 32], [x, -32]], x === 1650 || x === 900);
  // Bögen: überall, wo auf dem Netz abgebogen werden kann
  const arc = (a, b, c, ex) => { const pt = X.N[b], u = X.dirOf(b, a), v = X.dirOf(b, c), path = X.buildPath([[pt[0] + u[0] * 34, pt[1] + u[1] * 34], pt, [pt[0] + v[0] * 34, pt[1] + v[1] * 34]]); const P = path.P.filter((_, i) => i % 6 === 0 || i === path.P.length - 1).map(o => [o[0], o[1]]); mid(P, ex); };
  arc('T1', 'J1', 'X'); arc('T1', 'J1', 'J2'); arc('X', 'J1', 'RB'); arc('J2', 'J1', 'RB'); arc('T2', 'J2', 'J1'); arc('T2', 'J2', 'JC'); arc('J2', 'JC', 'RC'); arc('JD', 'JC', 'RC'); arc('X', 'E1', 'R1'); arc('JC', 'JD', 'RD');
  arc('TS', 'T2', 'J2'); arc('T1', 'T2', 'J2'); arc('T2', 'T1', 'J1'); arc('T0', 'T1', 'J1');
  arc('E1', 'R1', 'RB'); arc('J1', 'RB', 'RC'); arc('J1', 'RB', 'R1', true); arc('JC', 'RC', 'RB', true); arc('JD', 'RD', 'RC', true);
  arc('G', 'TS', 'TP'); poly([[1545, TL - 32], [1545, -402]]); rc(q, 1545 - 3, 1545 + 3, -402.4, -401.9);
  // Rollwegrand: doppelte Linie
  const e2 = (x0, x1, z, s) => { rc(q, x0, x1, z - 0.08, z + 0.08); rc(q, x0, x1, z + s * 0.4 - 0.08, z + s * 0.4 + 0.08); };
  for (const [a, b] of [[60, 250], [450, 850], [950, 1600], [1700, 2740]]) e2(a, b, AZ + h - 0.4, -1);
  for (const [a, b] of [[14, 245], [445, 850], [950, 1350], [1450, 2790]]) e2(a, b, AZ - h + 0.4, 1);
  // Rollhalteorte. a = Abstand von der Linie, die der Piste am nächsten liegt, weg von der Piste
  for (const o of X.HOLDS) {
    const L = (a0, a1, b0, b1, Q) => orc(Q || q6, o.x, o.z, -o.ux, -o.uz, a0, a1, b0, b1);
    if (o.pat === 'A') {
      // Muster A: pistenseitig zwei gestrichelte, auf der Halteseite zwei durchgezogene Linien
      for (const a of [0, 0.75]) for (let b = -h; b < h - 0.1; b += 1.8) L(a, a + w, b, Math.min(h, b + 0.9));
      for (const a of [1.5, 2.25]) L(a, a + w, -h, h);
      // verstärkte Mittellinie: gestrichelte Begleitlinien bis 45 m vor dem Muster A
      for (let a = 4; a < 45; a += 4) { if (o.id === 'H1' && a > 16 && a < 28) continue; for (const b of [-0.6, 0.6]) L(a, a + 3, b - 0.08, b + 0.08); }
    } else if (o.pat === 'B') {
      for (const a of [0, 1.5]) L(a, a + w, -h, h);
      for (let b = -h + 0.6; b < h; b += 3) for (const c of [0, 0.7]) L(0, 1.8, b + c, b + c + w);
    } else for (let b = -h; b < h - 0.1; b += 1.8) L(0, w, b, Math.min(h, b + 0.9));
    // Gebot am Boden: weisse Schrift auf rot, links und rechts der Mittellinie auf der Halteseite
    if (o.pat === 'A') for (const sd of [-1, 1]) {
      const t = o.sign, wd = t.length > 2 ? 9 : 5, m = new T.Mesh(new T.PlaneGeometry(wd, 4.4), txtMat(t)); m.rotation.set(-Math.PI / 2, 0, phiOf(o.ux, o.uz));
      const b = sd * (1.6 + wd / 2 - 0.4), a = 6.2; m.position.set(o.x - o.ux * a + o.uz * b, 0, o.z - o.uz * a - o.ux * b); m.renderOrder = 5; g.add(m);
    }
  }
  g.add(quads(q, RM.yel, 0.025)); g.add(quads(q6, RM.yel6, 0.025));
}
function txtMat(t) {
  const long = t.length > 2, tx = cnvT(long ? 576 : 320, 280, (x, w, h) => { x.fillStyle = '#c8102e'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '700 270px "Barlow Condensed","Arial Narrow",Arial,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; const m = x.measureText(t).width; x.save(); x.translate(w / 2, h / 2 + 14); x.scale(Math.min(1, w * 0.9 / m), 1); x.fillText(t, 0, 0); x.restore(); });
  return flat(0x8a8a8a, 5, { map: tx, roughness: 0.8 });
}

/* ---------- Befeuerung ---------- */
{
  const L = RW.L, H = RW.H, LT = [], add = (x, y, z, c) => LT.push([x, y, z, c]), X2 = X.X2;
  for (let x = 0; x <= L + 0.1; x += 60) for (const sd of [1, -1]) add(x, 0.35, sd * (H + 1), x >= L - 600 ? LC.y : LC.w);
  let k = 0; for (let x = L - 7.5; x > 0; x -= 15, k++) { const d = L - x; add(x, 0.04, 0.6, d <= 300 ? LC.r : d <= 900 ? (k % 2 ? LC.r : LC.w) : LC.w); }
  for (let a = 60; a <= 900; a += 60) for (const sd of [1, -1]) for (const o of [6, 7.5, 9]) add(a, 0.04, sd * o, LC.w);
  for (let a = 30; a <= 900; a += 30) for (const o of [-2, -1, 0, 1, 2]) add(-a, Math.max(0.6, a * 0.012), o, LC.w);
  for (const sd of [1, -1]) for (let o = 4.5; o <= 15; o += 1.5) add(-300, 3.6, sd * o, LC.w);
  for (let i = 0; i <= 14; i++) { const z = -H + i * RW.W / 14; add(-0.5, 0.2, z, LC.g); add(L + 0.5, 0.2, z, LC.r); }
  airport.add(pts(LT, LM));
  airport.add(pts([0, 1, 2, 3].map(i => [330, 0.9, -(H + 15 + i * 9), i < 2 ? LC.w : LC.r]), PAM));
  const L2 = []; for (let a = X2.s0; a <= X2.s1; a += 60) for (const sd of [1, -1]) { const p = [X2.cx + X2.ux * a - X2.uz * sd * 16, X2.cz + X2.uz * a + X2.ux * sd * 16]; if (Math.abs(p[1]) > H + 3 && Math.abs(p[1] - X.AZ) > 16) L2.push([p[0], 0.35, p[1], a > X2.s1 - 480 ? LC.y : LC.w]); }
  airport.add(pts(L2, glowMat(3.4, 1.8, 14)));
  // blaue Ränder
  const B = [], h = X.TW / 2 + 1.2;
  for (let x = 60; x < 2740; x += 40) { if (Math.abs(x - 350) < 60) continue; if (![900, 1650].some(o => Math.abs(x - o) < 42)) B.push([x, 0.35, X.AZ + h, LC.b]); if (![900, 1400].some(o => Math.abs(x - o) < 42)) B.push([x, 0.35, X.AZ - h, LC.b]); }
  for (const x of [14, 900, 1650, 2786]) for (let z = X.AZ + 42; z < -46; z += 20) for (const sd of [1, -1]) B.push([x + sd * h, 0.35, z, LC.b]);
  for (let z = -230; z < X.AZ; z += 30) B.push([14 - h, 0.35, z + 30, LC.b]);
  airport.add(pts(B, glowMat(2.6, 1.6, 10)));
}
// grüne Mittellinie: alle, oder nur der freigegebene Weg («follow the greens»); auf den Abrollwegen bis zum Rollhalteort grün und gelb im Wechsel
// Grüne Lichter und Linien am Boden: nach den Belägen (deren Tiefe zur Kamera gezogen ist) ohne Tiefenprüfung, aber vor den
// Flugzeugen (renderOrder ≥ 9), damit diese sie verdecken
const onGround = (m, ro) => { m.material.transparent = false; m.material.depthTest = false; m.renderOrder = ro || 7; return m; };
const GRN = { all: null, way: null, mat: glowMat(3, 2.4, 13) };
{
  const L = []; let k = 0;
  for (const m of MIDL) { let acc = 0; for (let i = 1; i < m.p.length; i++) { const a = m.p[i - 1], b = m.p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let d = acc; d < l; d += m.p.length > 2 ? 7.5 : 15) { const x = a[0] + (b[0] - a[0]) * d / l, z = a[1] + (b[1] - a[1]) * d / l; L.push([x, 0.05, z, m.ex && z > -90 && (k++ % 2) ? LC.y : LC.g]); } acc = 0; } }
  GRN.all = onGround(pts(L, GRN.mat)); airport.add(GRN.all);
  GRN.way = onGround(pts([[0, -5, 0, LC.g]], GRN.mat)); airport.add(GRN.way);
}
function setWay(list) { airport.remove(GRN.way); GRN.way.geometry.dispose(); GRN.way = onGround(pts(list.length ? list : [[0, -5, 0, LC.g]], GRN.mat)); airport.add(GRN.way); dirty = true; }

/* ---------- Haltebalken und Wächterlichter ---------- */
const discG = new T.CircleGeometry(0.26, 14); discG.rotateX(-Math.PI / 2);
const BARS = {}, RGL = [];
{
  const redM = new T.MeshBasicMaterial({ color: 0xff2414, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -9, polygonOffsetUnits: -36 }), offM = new T.MeshBasicMaterial({ color: 0x3a2422, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -32 });
  const gm = glowMat(3.2, 3, 16), redG = glowMat(1.8, 3, 14), M4 = new T.Matrix4(), box1 = new T.BoxGeometry(1.5, 0.75, 0.35), leg = mS(0x6b7178), yb = mL(0xe5a80a);
  for (const o of X.HOLDS) {
    if (o.pat === 'I') { const L = [-1.5, 0, 1.5].map(b => [o.x - o.ux * 0.8 - o.uz * b, 0.05, o.z - o.uz * 0.8 + o.ux * b, LC.y]); airport.add(onGround(pts(L, gm), 8)); continue; }
    const P = [], n = 15, on = new T.InstancedMesh(discG, redM, n), off = new T.InstancedMesh(discG, offM, n), a = o.pat === 'A' ? 3.3 : 2.6;
    for (let i = 0; i < n; i++) { const b = -10.5 + i * 1.5, x = o.x - o.ux * a - o.uz * b, z = o.z - o.uz * a + o.ux * b; P.push([x, 0.1, z, LC.r]); M4.makeTranslation(x, 0.04, z); on.setMatrixAt(i, M4); off.setMatrixAt(i, M4); }
    for (const b of [-13.2, 13.2]) P.push([o.x - o.ux * a - o.uz * b, 0.45, o.z - o.uz * a + o.ux * b, LC.r]);
    const gl = onGround(pts(P, redG), 7); on.renderOrder = off.renderOrder = 8; on.frustumCulled = off.frustumCulled = false; airport.add(on, off, gl); BARS[o.id] = { on, off, gl, lit: null };
    if (o.pat === 'B') continue;
    // Wächterlichter (Anordnung A): je Seite zwei gelbe Lampen, die abwechselnd blinken
    for (const sd of [-1, 1]) {
      const b = sd * 15, x = o.x - o.ux * (a + 0.4) - o.uz * b, z = o.z - o.uz * (a + 0.4) + o.ux * b, g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = Math.atan2(-o.ux, -o.uz); airport.add(g);
      const bm = new T.Mesh(box1, yb); bm.position.y = 0.95; bm.castShadow = true; g.add(bm); const l = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.6, 6), leg); l.position.y = 0.3; g.add(l);
      const lamp = [-0.38, 0.38].map(q => { const m = new T.Mesh(new T.CircleGeometry(0.25, 16), new T.MeshBasicMaterial({ color: 0xffc21a, toneMapped: false })); m.position.set(q, 0.95, 0.19); g.add(m); const s = new T.Sprite(new T.SpriteMaterial({ map: TXR.glow, color: 0xffb21a, blending: T.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false })); s.position.set(q, 0.95, 0.4); s.scale.setScalar(2.4); g.add(s); return { m, s }; });
      RGL.push({ o, lamp });
    }
  }
}
function setBar(id, on) { const b = BARS[id]; if (!b || b.lit === on) return; b.lit = on; b.on.visible = b.gl.visible = on; b.off.visible = !on; dirty = true; }
let rglPh = -1;
function stepRgl(time) { const ph = Math.floor(time / 0.62) % 2; if (ph === rglPh) return; rglPh = ph; for (const r of RGL) r.lamp.forEach((l, i) => { const on = i === ph; l.m.material.color.setHex(on ? 0xffc21a : 0x4a3a12); l.s.visible = on; }); dirty = true; }

/* ---------- Schilder ---------- */
// Felder malen (auch für die Übungsfragen im Menü): Höhe 128 px, Breite nach Text
const SGN = { m: ['#c8102e', '#ffffff'], l: ['#111214', '#ffd21f'], d: ['#ffd21f', '#111214'], v: ['#ffd21f', '#111214'], n: ['#c8102e', '#ffffff'] };
function drawSign(p) {
  const H = 128, F = '700 92px "Barlow Condensed","Arial Narrow",Arial,sans-serif', mc = drawSign.c || (drawSign.c = document.createElement('canvas').getContext('2d')); mc.font = F;
  const W = p.map(([k, t]) => k === 'v' ? 210 : k === 'n' ? 150 : /[←→↑]/.test(t) ? mc.measureText(t.replace(/[←→↑]/g, '').trim()).width + 128 : Math.max(96, mc.measureText(t).width + 44)), c = document.createElement('canvas'); c.width = Math.ceil(W.reduce((a, b) => a + b, 0)); c.height = H;
  const g = c.getContext('2d'); let x = 0;
  p.forEach(([k, t], i) => {
    const w = W[i], [bg, fg] = SGN[k]; g.fillStyle = bg; g.fillRect(x, 0, w, H);
    if (k === 'l') { g.strokeStyle = fg; g.lineWidth = 5; g.strokeRect(x + 8, 8, w - 16, H - 16); }
    if (k === 'd' && i && p[i - 1][0] === 'd') { g.fillStyle = '#111214'; g.fillRect(x - 3, 0, 6, H); }
    g.fillStyle = fg;
    if (k === 'n') { g.strokeStyle = '#fff'; g.lineWidth = 9; g.beginPath(); g.arc(x + w / 2, H / 2, 46, 0, TAU); g.stroke(); g.fillRect(x + w / 2 - 32, H / 2 - 9, 64, 18); }
    else if (k === 'v') { // Muster A von oben: durchgezogen oben (Halteseite, vom Leser weg), gestrichelt unten (pistenseitig)
      g.fillRect(x + 24, 26, w - 48, 9); g.fillRect(x + 24, 47, w - 48, 9); for (const y of [72, 93]) for (let q = 0; q < 6; q++) g.fillRect(x + 24 + q * 28, y, 17, 9); }
    else {
      // Pfeile gezeichnet, damit sie so kräftig sind wie die Buchstaben
      const ar = { '←': Math.PI, '→': 0, '↑': -Math.PI / 2 }, L = t[0] in ar ? t[0] : '', R = t[t.length - 1] in ar ? t[t.length - 1] : '', word = t.replace(/[←→↑]/g, '').trim();
      const arrow = (cx, a) => { g.save(); g.translate(cx, H / 2); g.rotate(a); g.beginPath(); for (const [i, v] of [[34, 0], [4, -32], [4, -13], [-32, -13], [-32, 13], [4, 13], [4, 32]].entries()) i ? g.lineTo(...v) : g.moveTo(...v); g.closePath(); g.fill(); g.restore(); };
      g.font = F; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, x + w / 2 + (L ? 42 : R ? -42 : 0), H / 2 + 7);
      if (L) arrow(x + 54, ar[L]); if (R) arrow(x + w - 54, ar[R]);
    }
    x += w;
  });
  return c;
}
const SMESH = {};
function buildSigns() {
  const leg = mS(0x6b7178), frame = mS(0x2a2e33);
  for (const s of X.SIGNS) {
    const c = drawSign(s.p), hM = 1.35, w = c.width / 128 * hM, t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const a = s.h * DEG, dx = -Math.sin(a), dz = Math.cos(a), k = s.side === 'r' ? 1 : -1, g = new T.Group();
    const cx = s.x - dz * k * w / 2, cz = s.z + dx * k * w / 2;                 // Schild wächst vom Rollweg weg
    g.position.set(cx, 0, cz); g.rotation.y = Math.atan2(-dx, -dz); airport.add(g);
    const face = new T.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.12, roughness: 0.6 });
    const b = new T.Mesh(new T.BoxGeometry(w, hM, 0.3), [frame, frame, frame, frame, face, frame]); b.position.y = 0.4 + hM / 2; b.castShadow = true; g.add(b);
    for (const q of [-1, 1]) { const l = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.45, 6), leg); l.position.set(q * w * 0.36, 0.22, 0); g.add(l); }
    SMESH[s.id] = { g, face, w, p: V(cx, 0.4 + hM / 2, cz), n: V(-dx, 0, -dz), top: 0.4 + hM };
  }
}
themeHooks.push(d => { for (const k in SMESH) SMESH[k].face.emissiveIntensity = d ? 0.85 : S.tod === 'lvp' ? 0.6 : 0.12; });

/* ---------- Schutzfläche der Piste (für die Lektionen) ---------- */
const PROT = new T.Group(); PROT.visible = false; airport.add(PROT);
{
  const m = () => new T.MeshBasicMaterial({ color: 0xff3a3a, transparent: true, opacity: 0.2, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -7, polygonOffsetUnits: -30 });
  let q = []; rc(q, -60, RW.L + 60, -90, 90); const a = quads(q, m(), 1); a.renderOrder = 6; PROT.add(a);
}
