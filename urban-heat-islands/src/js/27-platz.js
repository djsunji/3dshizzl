// Der Flughafen: Piste 09/27 (1508 × 30 m) zwischen den Docks, Markierungen, Bremsbetten (EMAS), Lichter am Ende der Aufsetzzone,
// PAPI auf 5,5° für beide Richtungen, Rollwege, Landekurssender. Masse aus AAIB-Bericht und OpenStreetMap, Einzelheiten vereinfacht.
const airX = [RWY.x0, RWY.x1], HW = RWY.w / 2;
const EMAS = mS(lin('#a9adb0'), { roughness: 0.95 });
{
  const g = airport, X0 = RWY.x0, X1 = RWY.x1; let q = [];
  rc(q, X0, X1, -HW - 3, HW + 3); g.add(quads(q, RM.sh, 0.02));
  q = []; rc(q, X0, X1, -HW, HW); g.add(quads(q, RM.rwy, 1 / 18));
  for (const [a, b] of [[110, 620], [RWY.lda - 620, RWY.lda - 110]]) { const pg = new T.PlaneGeometry(b - a, 17); pg.rotateX(-Math.PI / 2); pg.translate((a + b) / 2, 0, 0); const m = new T.Mesh(pg, RM.rub); m.renderOrder = 4; g.add(m); }
  // Markierungen je Landerichtung
  q = []; const X = (s, a, b) => s > 0 ? [a, b] : [RWY.lda - b, RWY.lda - a];
  for (const s of [1, -1]) {
    for (let k = 0; k < 4; k++) for (const sd of [1, -1]) { const z = 1.9 + k * 3.2; rc(q, ...X(s, 6, 30), Math.min(sd * z, sd * (z + 1.7)), Math.max(sd * z, sd * (z + 1.7))); }
    rc(q, ...X(s, -1.8, 0), -HW + 1, HW - 1);
    for (const sd of [1, -1]) { rc(q, ...X(s, 158, 193), Math.min(sd * 5, sd * 10), Math.max(sd * 5, sd * 10)); rc(q, ...X(s, 300, 322), Math.min(sd * 5, sd * 6.8), Math.max(sd * 5, sd * 6.8)); rc(q, ...X(s, 300, 322), Math.min(sd * 8, sd * 9.8), Math.max(sd * 8, sd * 9.8)); }
    for (let a = 12; a + 24 < 95; a += 42) { const t = s > 0 ? -a : RWY.lda + a; sg(q, t - s * 26, 0, t - s * 2, 0, 0.8); sg(q, t, 0, t - s * 9, 3, 0.8); sg(q, t, 0, t - s * 9, -3, 0.8); }
  }
  for (let x = 75; x + 30 < RWY.lda - 60; x += 50) rc(q, x, x + 30, -0.3, 0.3);
  rc(q, X0, X1, HW - 0.9, HW); rc(q, X0, X1, -HW, -HW + 0.9); g.add(quads(q, RM.white, 0.025));
  for (const s of [1, -1]) { const m = new T.Mesh(new T.PlaneGeometry(11, 12), numMat(s > 0 ? '09' : '27')); m.rotation.set(-Math.PI / 2, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2); m.position.set(s > 0 ? 44 : RWY.lda - 44, 0, 0); m.renderOrder = 5; g.add(m); }
  // Bremsbetten hinter beiden Enden: Felder aus leichten Blöcken, die unter dem Rad zerbröseln
  for (const [a, b] of [[X0 - 62, X0 - 8], [X1 + 8, X1 + 62]]) { const m = new T.Mesh(new T.BoxGeometry(b - a, 0.5, 32), EMAS); m.position.set((a + b) / 2, 0.2, 0); m.receiveShadow = true; g.add(m); const l = []; for (let x = a + 6; x < b; x += 6) rc(l, x - 0.12, x + 0.12, -16, 16); for (let z = -12; z < 16; z += 4) rc(l, a, b, z - 0.1, z + 0.1); const j = quads(l, RM.sh, 0.02); j.position.y = 0.46; g.add(j); }
  // Rollwege: gelbe Mittellinien aus den Kartendaten
  q = []; for (const L of window.LONDON.taxi) for (let i = 1; i < L.length; i++) if (Math.min(Math.abs(L[i][1]), Math.abs(L[i - 1][1])) > 6) sg(q, L[i - 1][0], L[i - 1][1], L[i][0], L[i][1], 0.25); g.add(quads(q, RM.yel, 0.025));
  /* Lichter */
  const LT = [], add = (x, y, z, c) => LT.push([x, y, z, c]);
  for (let x = X0; x <= X1 + 0.1; x += 58) for (const sd of [1, -1]) add(x, 0.3, sd * (HW + 1), LC.w);
  for (let i = 0; i <= 10; i++) { const z = -HW + i * 3; add(X0, 0.05, z, LC.r); add(X1, 0.05, z, LC.r); add(-0.5, 0.05, z, LC.g); add(RWY.lda + 0.5, 0.05, z, LC.g); }
  g.add(pts(LT, LM));
  // Zwei Paare weisser, sehr heller Lichter 360 m nach der Schwelle: Ende der Aufsetzzone
  const Z = []; for (const x of [RWY.tdz, RWY.lda - RWY.tdz]) for (const z of [-11.5, -9.5, 9.5, 11.5]) Z.push([x, 0.12, z, 0xffffff]); g.add(pts(Z, DLM));
  // Landekurssender hinter den Enden
  for (const x of [X0 - 78, X1 + 78]) { const o = new T.Group(); o.position.set(x, 0, 0); g.add(o); const w = mS(lin('#e36a2c')); for (let i = 0; i < 12; i++) { const a = new T.Mesh(new T.BoxGeometry(0.3, 2.4, 0.3), w); a.position.set(0, 1.2, -13 + i * 26 / 11); o.add(a); } const b = new T.Mesh(new T.BoxGeometry(0.25, 0.25, 28), w); b.position.y = 2.4; o.add(b); }
}
// PAPI links und rechts am Zielpunkt. Die Farbe hängt davon ab, von wo man schaut: über dem Strahl weiss, darunter rot
const PAPX = 224 + 48; // 48 m hinter dem Zielpunkt der Räder: so sieht der Pilot, 3,3 m höher und 14 m weiter vorn, auf dem Weg zwei weisse und zwei rote
const PAPIS = []; {
  const body = mS(lin('#e2602a'));
  for (const s of [1, -1]) for (const sd of [-1, 1]) { const x = s > 0 ? PAPX : RWY.lda - PAPX, L = [];
    for (let i = 0; i < 4; i++) { const z = sd * (HW + 6 + i * 4), b = new T.Mesh(new T.BoxGeometry(1.1, 0.6, 1.5), body); b.position.set(x + s * 0.7, 0.4, z); airport.add(b); L.push([x, 0.6, z, LC.w]); }
    const o = pts(L, PAM); airport.add(o); PAPIS.push({ o, x, s, sd, k: '' }); } }
const cW = new T.Color(LC.w), cR = new T.Color(0xff1a0c);
function papiColours() { for (const P of PAPIS) { const el = Math.atan2(camera.position.y - 0.6, Math.max(1, (P.x - camera.position.x) * P.s)) / DEG, n = clamp(Math.round((el - 5.5) / 0.5) + 2, 0, 4), back = (P.x - camera.position.x) * P.s < 0, k = n + '' + back; P.o.visible = !back; if (P.k === k) continue; P.k = k; const a = P.o.geometry.attributes.color; for (let i = 0; i < 4; i++) { const white = i >= 4 - n, c = white ? cW : cR; a.setXYZ(i, c.r, c.g, c.b); } a.needsUpdate = true; dirty = true; } }
