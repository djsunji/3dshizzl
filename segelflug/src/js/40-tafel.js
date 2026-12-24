// Die Tafel am Himmel über dem Mittelland (Höhen zehnfach): «pol»: viele ASK 21 starten am selben Punkt, jede mit ihrer Fahrt. Nach einer
// Minute zeichnet der Schwarm die Polare. «leg»: ein Abschnitt, gleiten und wieder hinauf steigen, drei Fahrten im Vergleich.
const onBoard = () => S.mode === 'pol' || S.mode === 'leg';
const B0 = V(1.5, 3.1, 7), BU = V(Math.SQRT1_2, 0, -Math.SQRT1_2), BN = V(Math.SQRT1_2, 0, Math.SQRT1_2), BHDG = 45, YX = 10, MINU = 60;
const bP = (x, y, n) => B0.clone().addScaledVector(BU, x).addScaledVector(V(0, 1, 0), y).addScaledVector(BN, n || 0);   // x, y in km im Bild
const kx = kt => kt * KT * MINU / 1000, ky = f => f * FPM * MINU * YX / 1000;               // kt, ft/min → Weg in einer Minute im Bild
const BOARD = group(scene), GROW = group(BOARD, [B0.x, B0.y, B0.z]); GROW.rotation.y = Math.PI / 4;      // GROW: x entlang der Tafel, wächst mit der Zeit
const PAN = { c: canvasTex(2048, 1024), m: null, x0: 0, x1: 1, y0: 0, y1: 1 }; PAN.m = mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: PAN.c.t, transparent: true, depthWrite: false, side: T.DoubleSide }), BOARD); PAN.m.rotation.y = Math.PI / 4; PAN.m.renderOrder = 3;
const FANL = tubes(1.7), CURVE = tubes(4), TANL = tubes(3), LEGL = tubes(3), COLB = flowTubes(2.4, 0.5); FANL.renderOrder = 5; CURVE.renderOrder = 6; TANL.renderOrder = 7; LEGL.renderOrder = 6; COLB.renderOrder = 4; GROW.add(FANL, CURVE, TANL); BOARD.add(LEGL, COLB);
const FAN = [37, 43, 49, 57, 65, 74, 84, 94];
// Rückwand mit Raster und Zahlen. fx(x) und fy(y) beschriften die Linien
function panel(x0, x1, y0, y1, xs, ys, tx, ty) {
  Object.assign(PAN, { x0, x1, y0, y1 }); const { c, g, t } = PAN.c, W = c.width, H = c.height = Math.round(W * (y1 - y0) / (x1 - x0)), X = x => (x - x0) / (x1 - x0) * W, Y = y => (y1 - y) / (y1 - y0) * H, u = W / 2048;
  g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(9,20,40,.62)'; g.beginPath(); const r = 34; g.moveTo(r, 0); g.arcTo(W, 0, W, H, r); g.arcTo(W, H, 0, H, r); g.arcTo(0, H, 0, 0, r); g.arcTo(0, 0, W, 0, r); g.fill();
  g.font = `600 ${54 * u}px Inter,system-ui,sans-serif`; g.textBaseline = 'middle'; g.lineWidth = 2;
  for (const [x, s] of xs) { g.strokeStyle = 'rgba(255,255,255,.13)'; g.beginPath(); g.moveTo(X(x), 0); g.lineTo(X(x), H); g.stroke(); if (s) { g.fillStyle = '#dbe6f5'; g.textAlign = 'center'; g.fillText(s, X(x), Y(0) - 40 * u); } }
  for (const [y, s] of ys) { g.strokeStyle = 'rgba(255,255,255,.13)'; g.beginPath(); g.moveTo(0, Y(y)); g.lineTo(W, Y(y)); g.stroke(); if (s) { g.fillStyle = '#dbe6f5'; g.textAlign = 'left'; g.fillText(s, 16 * u, Y(y) - 28 * u); } }
  g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, Y(0)); g.lineTo(W, Y(0)); g.moveTo(X(0), 0); g.lineTo(X(0), H); g.stroke();
  g.font = `500 ${46 * u}px Inter,system-ui,sans-serif`; g.fillStyle = '#a9bdd8'; g.textAlign = 'right'; g.fillText(tx, W - 22 * u, Y(0) - 100 * u); g.textAlign = 'left'; g.fillText(ty, X(0) + 18 * u, H - 36 * u);
  t.dispose(); t.needsUpdate = true; PAN.m.scale.set(x1 - x0, y1 - y0, 1); PAN.m.position.copy(bP((x0 + x1) / 2, (y0 + y1) / 2, -0.03));
}
const curveP = (m, hw, air, vmax) => { const p = []; vmax = Math.min(vmax, 106 + hw); for (let v = vStall(m) * 1.02; v <= vmax * KT + 0.01; v += (vmax * KT - vStall(m) * 1.02) / 60) p.push(V(kx(v / KT - hw), ky(air - sinkOf(v, m) / FPM), 0)); return p; };
const polPt = (v, m) => ({ x: kx(v / KT - S.hw), y: ky(S.air - sinkOf(v, m || S.m) / FPM) });
let boardK = '';
function boardBuild() {
  const k = onBoard() ? S.mode === 'pol' ? ['p', S.hw, S.air, S.m, S.mc, S.v, S.tan, S.two].join() : ['l', S.climb, S.fast].join() : ''; if (k === boardK) return; boardK = k; BOARD.visible = !!k; if (!k) return;
  GROW.visible = S.mode === 'pol'; LEGL.visible = COLB.visible = S.mode === 'leg';
  if (S.mode === 'pol') {
    const xs = [], ys = [], lo = -700 + Math.min(0, S.air), hi = Math.max(130, S.mc + 90, S.air > 0 ? S.air + 90 : 0); for (let a = 0; a <= 100; a += 10) xs.push([kx(a), a && a % 20 === 0 ? a + ' kt' : '']); for (let b = Math.ceil(lo / 200) * 200; b <= hi; b += 200) if (b) ys.push([ky(b), (b > 0 ? '+' : '−') + fmt(Math.abs(b))]);
    panel(kx(-17), kx(110), ky(lo), ky(hi), xs, ys, S.hw ? 'Speed over the ground' : 'Airspeed', 'ft/min · heights × 10');
    const L = [], o = S.hw || S.air; if (o) L.push({ p: curveP(S.m, 0, 0, 97), c: '#c4d0e0', a: 0.55, dash: 46 }); if (S.two) L.push({ p: curveP(S.m === M1 ? M2 : M1, S.hw, S.air, 97), c: '#c79bff' }); L.push({ p: curveP(S.m, S.hw, S.air, 97), c: '#ffffff' }); tubeGeo(L, CURVE.geometry);
    // Tangente von (0, Steigen) aus; darunter die Linie zur gewählten Fahrt, falls sie schlechter ist
    const A = V(0, ky(S.mc), 0.01), G = [], ray = (v, c, a) => { const q = polPt(v), e = Math.min(1.5, (kx(101) - 0) / Math.max(q.x, 0.05)); G.push({ p: [A, V(q.x * e, A.y + (q.y - A.y) * e, 0.01)], c, a }); }; if (S.tan) ray(Vopt(), COL.best); if (S.v && Math.abs(Vk() - Vopt()) > 0.6) ray(Vk(), COL.own, 0.9); tubeGeo(G, TANL.geometry);
  } else {
    const x = legData(), xs = [], ys = []; for (let n = 0; n * NM / 1000 <= LEG + 0.2; n += 0.5) xs.push([n * NM / 1000, n ? n + ' NM' : '']); const lo = -Math.max(...x.map(q => q.loss)) * 1.08 - 25; for (let b = 200; b * FT < -lo; b += 200) ys.push([-b * FT * YX / 1000, '−' + b + ' ft']);
    panel(-0.55, LEG + 0.55, lo * YX / 1000, 0.42, xs, ys, 'Distance', 'Height · × 10'); const L = []; for (const q of x) { const e = -q.loss * YX / 1000; L.push({ p: [bP(0, 0, q.n), bP(LEG, e, q.n)], c: q.c }, { p: [bP(LEG + q.dx, e, q.n), bP(LEG + q.dx, 0, q.n)], c: q.c, a: 0.75, dash: Math.max(4, Math.round(-e * 9)) }); } tubeGeo(L, LEGL.geometry);
    const C1 = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = 0.2 + 0.1 * (i % 3) / 2, p = []; for (let k = 0; k <= 10; k++) p.push(bP(LEG + 0.1 + Math.cos(a + k * 0.05) * r, lerp(lo * YX / 1000, 0.35, k / 10), Math.sin(a + k * 0.05) * r)); C1.push({ p, c: COL.up, a: 0.7, dash: 4 }); } tubeGeo(C1, COLB.geometry);
  }
}
/* ---------- Ein Abschnitt von 4 km: gleiten, dann zurück auf die alte Höhe steigen ---------- */
const LEG = 4;
function legData() { const c = S.climb * FPM, f = (v, col, name, dx, n) => { const tg = LEG * 1000 / v, s = sinkOf(v, M1), loss = s * tg; return { v, s, tg, loss, tc: loss / c, T: tg + loss / c, c: col, name, dx, n }; }; return [f(vBest(M1), COL.slow, 'Best glide', -0.12, -0.12), f(speedTo(c, 0, 0, M1), COL.best, 'MacCready', 0.1, 0), f(S.fast * KT, COL.fast, 'Too fast', 0.32, 0.12)]; }
/* ---------- Schwarm und Abschnitt je Bild setzen ---------- */
const FANV = () => FAN.filter(v => v - S.hw < 107 && v * KT > vStall(S.m) * 1.03 && Math.abs(v * KT - Vk()) > 1.3);
function polStep(t) {
  const u = Math.max(0.0001, t / MINU), F = FANV(), L = [], sel = polPt(Vk()); GROW.scale.setScalar(u); F.forEach((v, i) => { const q = polPt(v * KT), p = bP(q.x * u, q.y * u, 0.02); gset(i, { x: p.x, y: p.y, z: p.z, hdg: BHDG, pitch: pitchOf(v * KT, -sinkOf(v * KT, S.m), S.m), c: '#7f93ad', px: 84 }); L.push({ p: [V(0, 0, 0), V(q.x, q.y, 0)], c: '#9fb3cf', a: 0.5 }); });
  let n = F.length; if (S.mc > 0 && n < 9) { const a = t * 108 * DEG, r = 0.09, p = bP(Math.cos(a) * r, ky(S.mc) * u, Math.sin(a) * r); gset(n++, { x: p.x, y: p.y, z: p.z, hdg: BHDG + a / DEG + 90, bank: 38, c: COL.up, px: 80 }); L.push({ p: [V(0, 0, 0), V(0, ky(S.mc), 0)], c: COL.up, a: 0.9 }); }
  ghostsOff(n); if (polStep.k !== boardK) { polStep.k = boardK; L.push({ p: [V(0, 0, 0), V(sel.x, sel.y, 0.01)], c: COL.own }); tubeGeo(L, FANL.geometry); }
  const v = Vk(), s = sinkOf(v, S.m), p = bP(sel.x * u, sel.y * u, 0.03); ownPx = 118; Object.assign(AC, { x: p.x, y: p.y, z: p.z, h: p.y * 1000, hdg: BHDG, bank: 0, pitch: pitchOf(v, -s, S.m), v, vs: S.air * FPM - s, air: S.air * FPM, on: true });
}
function legStep(t) {
  const D = legData(); ghostsOff(3); D.forEach((q, i) => {
    let p, o; if (t < q.tg) { p = bP(q.v * t / 1000, -q.s * t * YX / 1000, q.n); o = { hdg: BHDG, bank: 0, pitch: pitchOf(q.v, -q.s, M1) }; } else { const y = Math.min(0, -q.loss + S.climb * FPM * (t - q.tg)), a = -90 + (Math.min(t, q.T) - q.tg) * 18, r = 0.08; p = bP(LEG + q.dx + Math.sin((a + 90) * DEG) * r, y * YX / 1000, q.n + Math.cos((a + 90) * DEG) * r - r); o = { hdg: BHDG - a - 90, bank: t < q.T ? -35 : 0, pitch: 0 }; }
    q.p = p; if (i === 1) { ownPx = 104; Object.assign(AC, { x: p.x, y: p.y, z: p.z, h: p.y * 1000, v: t < q.tg ? q.v : circle(BK, 3, 180, M1).v, vs: t < q.tg ? -q.s : t < q.T ? S.climb * FPM : 0, air: 0, on: true }, o); gset(2, null); } else gset(i ? 1 : 0, { x: p.x, y: p.y, z: p.z, c: q.c, px: 96, ...o });
  }); LEGNOW.D = D; LEGNOW.t = t;
}
const LEGNOW = { D: [], t: 0 }, legEnd = () => Math.max(...legData().map(q => q.T));
