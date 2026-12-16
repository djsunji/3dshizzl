// Buffet-Grenzen der A321neo als grosse Tafel im Himmel: Flughöhe über der Machzahl, links die Grenze des Buffets bei kleiner Fahrt
// (Strömungsabriss), rechts das Buffet durch den Stoss (Mach buffet). Oben treffen sie sich (coffin corner). Die A321neo fliegt vor der
// Tafel an ihrem Punkt; Schräglage und Böen erhöhen das Lastvielfache, die Grenzen rücken zusammen.
const BUFG = group(scene);
const DG = { m0: 0.4, m1: 0.92, f0: 150, f1: 490, sx: 500, sy: 0.72 };
const DX = m => (m - 0.66) * DG.sx, DY = f => (f - DG.f0) * DG.sy;   // f in hundert Fuss (Flugfläche)
const DW = (DG.m1 - DG.m0) * DG.sx, DH = (DG.f1 - DG.f0) * DG.sy;
const dgTex = canvasTex(2048, Math.round(2048 * DH / DW));
const dgMesh = mesh(new T.PlaneGeometry(DW, DH), new T.MeshBasicMaterial({ map: dgTex.t, transparent: true, depthWrite: false, side: T.DoubleSide }), BUFG);
dgMesh.position.set((DX(DG.m0) + DX(DG.m1)) / 2, (DY(DG.f0) + DY(DG.f1)) / 2, 0); dgMesh.renderOrder = 1;
dgTex.t.anisotropy = 8;
const bLines = tubes(4); BUFG.add(bLines); bLines.renderOrder = 3;
// Punkt der jetzigen Lage auf der Tafel: Scheibe mit pulsierendem Ring
const ptMat = new T.MeshBasicMaterial({ color: new T.Color('#16a34a'), transparent: true, opacity: 0.9, depthWrite: false });
const ptMk = group(BUFG), ptRing = mesh(new T.RingGeometry(3.2, 4.0, 48), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false }), ptMk);
mesh(new T.CircleGeometry(2.6, 48), ptMat, ptMk); ptMk.renderOrder = 4; ptMk.children.forEach(c => { c.renderOrder = 4; });
// Lastvielfaches jetzt: Schräglage und Böe
const gustN = () => S.gust >= 0 ? 0.38 * Math.sin(Math.PI * clamp(S.gust / 1.8, 0, 1)) : 0;
const nNow = () => 1 / Math.cos(S.bank * DEG) + gustN();
let BN = null;
function bufCompute() {
  const n = nNow(), ft = S.bft, cl = clReq(ft, S.mass, n, S.bM, S.cg), clb = tab(BUF, S.bM), rng = buffetM(ft, S.mass, n, S.cg), r1 = buffetM(ft, S.mass, 1, S.cg);
  const nb = nBuffet(ft, S.mass, S.bM, S.cg), ceil = aeroCeiling(S.mass, 1, S.cg), c13 = aeroCeiling(S.mass, 1.3, S.cg);
  const lo = rng && S.bM < rng[0], hi = rng && S.bM > rng[1], out = !rng || lo || hi || cl > clb;
  BN = { n, cl, clb, rng, r1, nb, ceil, c13, out, lo: !rng ? cl > clb && S.bM < 0.74 : lo, hi: !rng ? cl > clb && S.bM >= 0.74 : hi, bankBuf: nb > 1 ? Math.acos(1 / nb) / DEG : 0, at: speeds(ft, 0, S.bM) };
  return BN;
}
// Grenzkurve: zu jeder Machzahl die höchste Flugfläche ohne Buffet
const curve = (n) => { const a = []; for (let m = DG.m0; m <= DG.m1 + 1e-9; m += 0.004) a.push([m, buffetAlt(m, S.mass, n, S.cg) / 100]); return a; };
function drawDiagram() {
  const { g, c } = dgTex, W = c.width, H = c.height, dk = TH.field, ink = dk ? '#eaf1fb' : '#0e1b2c', mut = dk ? '#9fb0c8' : '#4a5a70';
  const PX_ = m => (m - DG.m0) / (DG.m1 - DG.m0) * W, PY_ = f => H - (f - DG.f0) / (DG.f1 - DG.f0) * H;
  g.clearRect(0, 0, W, H);
  g.fillStyle = dk ? 'rgba(10,18,34,0.78)' : 'rgba(255,255,255,0.8)'; g.beginPath(); g.roundRect ? g.roundRect(0, 0, W, H, 40) : g.rect(0, 0, W, H); g.fill();
  const cN = curve(BN.n), c1 = curve(1);
  // Buffet-Gebiete: über der Kurve; links (langsam) bernsteinfarben, rechts (Mach) rot. Grenze: Mach mit der höchsten Kurve
  let top = cN.reduce((b, p) => p[1] > b[1] ? p : b, cN[0]);
  const fillSide = (from, to, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(PX_(cN[from][0]), 0); for (let i = from; i <= to; i++) g.lineTo(PX_(cN[i][0]), PY_(Math.min(DG.f1, cN[i][1]))); g.lineTo(PX_(cN[to][0]), 0); g.closePath(); g.fill(); };
  const it = cN.indexOf(top);
  fillSide(0, it, dk ? 'rgba(242,165,22,0.26)' : 'rgba(242,165,22,0.24)'); fillSide(it, cN.length - 1, dk ? 'rgba(224,54,75,0.3)' : 'rgba(224,54,75,0.22)');
  // frei: unter der Kurve grün getönt
  g.fillStyle = dk ? 'rgba(22,163,74,0.16)' : 'rgba(22,163,74,0.12)'; g.beginPath(); g.moveTo(PX_(cN[0][0]), H); cN.forEach(p => g.lineTo(PX_(p[0]), PY_(Math.min(DG.f1, p[1])))); g.lineTo(PX_(cN[cN.length - 1][0]), H); g.closePath(); g.fill();
  // Gitter
  g.strokeStyle = dk ? 'rgba(160,180,210,0.18)' : 'rgba(14,27,44,0.1)'; g.lineWidth = 2;
  g.font = `600 38px ${FONT}`; g.fillStyle = mut;
  for (let m = 0.4; m <= 0.92 + 1e-9; m += 0.05) { const x = PX_(m); g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); g.textAlign = 'center'; if (m > 0.41 && m < 0.91) g.fillText(m.toFixed(2), x, H - 22); }
  for (let f = 200; f <= 480; f += 40) { const y = PY_(f); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); g.textAlign = 'left'; g.fillText('FL ' + f, 26, y - 12); }
  // MMO und höchste Flughöhe
  g.setLineDash([18, 14]); g.lineWidth = 5; g.strokeStyle = dk ? '#ff8a96' : '#b3122e';
  g.beginPath(); g.moveTo(PX_(AC.MMO), 0); g.lineTo(PX_(AC.MMO), H); g.stroke();
  g.strokeStyle = mut; g.beginPath(); g.moveTo(0, PY_(AC.FLMAX)); g.lineTo(W, PY_(AC.FLMAX)); g.stroke(); g.setLineDash([]);
  g.font = `700 38px ${FONT}`; g.fillStyle = dk ? '#ff8a96' : '#b3122e'; g.textAlign = 'right'; g.fillText('MMO 0.82', PX_(AC.MMO) - 16, H - 90);
  g.fillStyle = mut; g.textAlign = 'left'; g.fillText('FL 391 maximum operating altitude', 26, PY_(AC.FLMAX) - 16);
  // Kurven: 1 g und 1.3 g dünn, jetzt dick
  const line = (pts, col, w, dash) => { g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); pts.forEach((p, i) => { const x = PX_(p[0]), y = PY_(Math.min(DG.f1 + 5, p[1])); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); g.setLineDash([]); };
  if (Math.abs(BN.n - 1) > 0.02) line(c1, mut, 3, [10, 10]);
  line(curve(1.3), dk ? '#c9d6ea' : '#33445a', 3, [4, 10]);
  line(cN, dk ? '#ffffff' : '#0e1b2c', 7);
  // Texte in den Gebieten
  const ty = PY_(DG.f1) + 120;
  g.font = `800 54px ${FONT}`; g.textAlign = 'left';
  g.fillStyle = dk ? '#ffd27a' : '#a8670a'; g.fillText('Low-speed buffet', 40, ty);
  g.font = `500 36px ${FONT}`; g.fillText('stall: CLmax reached', 40, ty + 48);
  g.textAlign = 'right'; g.font = `800 54px ${FONT}`; g.fillStyle = dk ? '#ff9aa5' : '#b3122e'; g.fillText('High-speed', W - 40, ty); g.fillText('buffet', W - 40, ty + 56);
  g.font = `500 36px ${FONT}`; g.fillText('shock-induced', W - 40, ty + 104); g.fillText('separation', W - 40, ty + 146);
  g.textAlign = 'center'; g.font = `800 56px ${FONT}`; g.fillStyle = dk ? '#9ff0bd' : '#0f7a37'; g.fillText('Buffet-free', PX_(0.6), PY_(Math.max(DG.f0 + 30, top[1] - 150)));
  // Achsen
  g.font = `700 40px ${FONT}`; g.fillStyle = ink; g.textAlign = 'right'; g.fillText('Mach number →', W - 30, H - 84);

  dgTex.t.needsUpdate = true;
  // 3D: dicke Kurve vor der Tafel, Ecke, Fadenkreuz
  const z = 1.2, L = [{ p: cN.filter(p => p[1] <= DG.f1).map(p => V(DX(p[0]), DY(p[1]), z)), c: dk ? '#ffffff' : '#0e1b2c', a: 0.9 }];
  L.push({ p: seg(V(DX(S.bM), DY(DG.f0), z), V(DX(S.bM), DY(S.bft / 100), z), 20), c: BN.out ? '#e0364b' : '#1d6fe0', a: 0.75, dash: 18 });
  L.push({ p: seg(V(DX(DG.m0), DY(S.bft / 100), z), V(DX(S.bM), DY(S.bft / 100), z), 30), c: BN.out ? '#e0364b' : '#1d6fe0', a: 0.75, dash: 30 });
  if (BN.rng) { const y = DY(S.bft / 100); L.push({ p: seg(V(DX(BN.rng[0]), y, z + 0.5), V(DX(BN.rng[1]), y, z + 0.5), 30), c: '#16a34a', a: 0.95 }); }
  tubeGeo(L, bLines.geometry);
  BN.top = top;
}
// A321neo vor der Tafel (verkleinert), fliegt in die Tafel hinein; Schräglage; Rütteln im Buffet
const KB = 0.95;
let bufT = 0;
function bufPlace(dt) {
  bufT += dt;
  if (S.gust >= 0) { S.gust += dt; if (S.gust > 1.8) S.gust = -1; bufRebuild(); }
  const out = BN && BN.out, sh = out ? (BN.cl / BN.clb - 1) * 3 + 0.3 : 0;
  AC_G.position.set(DX(S.bM), DY(S.bft / 100) - 1.5, 16);
  ptMk.position.set(DX(S.bM), DY(S.bft / 100), 1.4); ptRing.scale.setScalar(1 + 0.25 * Math.sin(bufT * 4)); ptMat.color.set(out ? '#e0364b' : '#16a34a');
  ACF.rotation.set(0, 0, 0);
  AC_G.rotation.set(0, -0.22, 0); AC_G.scale.setScalar(KB);
  ACF.rotation.x = -S.bank * DEG;
  ACF.position.set(0, out ? Math.sin(bufT * 43) * 0.25 * clamp(sh, 0, 1) : 0, out ? Math.sin(bufT * 29) * 0.12 * clamp(sh, 0, 1) : 0);
}
function bufRebuild() { bufCompute(); drawDiagram(); }
const lblCorner = label('Coffin corner', 'aerodynamic ceiling', '#7c3aed', () => BN && BN.top ? V(DX(BN.top[0]), DY(Math.min(DG.f1, BN.top[1])) + 6, 2) : V(0, 0, 0), () => S.mode === 'buffet' && BN && BN.top && BN.top[1] < DG.f1 - 5, 1);
const lblBand = label('', '', '#16a34a', () => BN && BN.rng ? V(DX((BN.rng[0] + BN.rng[1]) / 2), DY(S.bft / 100) - 7, 3) : V(0, 0, 0), () => S.mode === 'buffet' && BN && !!BN.rng, 2);
