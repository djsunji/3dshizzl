// Sonde (Ort zum Antippen), Kräfte auf ein Luftteilchen, Windmast mit einem Pfeil je Niveau, thermischer Wind als Vektordifferenz
// und die beiden Luftsäulen (warm und kalt), deren Schichten verschieden dick sind.
const PROBE = group(scene), MAST = group(scene), COLS = group(scene), FORCE = group(scene);
const poleM = new T.MeshBasicMaterial({ color: '#d6246e', transparent: true }), pole = mesh(new T.CylinderGeometry(0.07, 0.07, 1, 10), poleM, PROBE), ball = mesh(new T.SphereGeometry(0.34, 20, 14), poleM, PROBE);
const foot = mesh(new T.RingGeometry(0.55, 0.8, 40), new T.MeshBasicMaterial({ color: '#d6246e', side: T.DoubleSide }), PROBE); foot.rotation.x = -Math.PI / 2; foot.position.y = 0.05; pole.renderOrder = ball.renderOrder = 19;
const MLV = [850, 700, 500, 300, 250, 200], LCOL = { 1000: '#8796ab', 850: '#0ea5b7', 700: '#16a34a', 500: '#d9a400', 300: '#e8590c', 250: '#e0364b', 200: '#9b2fae' };
const mastA = {}; for (const p of [1000, ...MLV]) { mastA[p] = arrow(LCOL[p], 0.13); MAST.add(mastA[p]); }
const KL = 0.085;                                                       // Pfeillänge je Knoten
const HODO = { lo: arrow('#0ea5b7', 0.13), up: arrow('#e8590c', 0.13), th: arrow('#d6246e', 0.2) }; Object.values(HODO).forEach(a => MAST.add(a));
const HPL = mesh(new T.CircleGeometry(1, 64), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, depthWrite: false }), MAST); HPL.rotation.x = -Math.PI / 2;
themeHooks.push(d => { HPL.material.color.set(d ? '#0c1628' : '#ffffff'); });
const w3 = (u, v) => V(u, 0, -v);                                       // Windvektor (Ost, Nord) → Bild
let PR = null, TW = null;
function probeNow() {
  const x = S.px, n = S.pn; PR = WX.at(F, x, n, S.mode === 'therm' ? S.l1 : S.lv);
  const a = WX.at(F, x, n, S.l0), b = WX.at(F, x, n, S.l1), d = WX.wdiff(b.dir, b.kt, a.dir, a.kt);
  TW = { a, b, kt: d.kt, dir: d.dir, turn: WX.turn(a.dir, b.dir), u: b.u - a.u, v: b.v - a.v, dz: b.z - a.z };
}
const FA = { p: arrow('#1d6fe0', 0.14), c: arrow('#e8590c', 0.14), f: arrow('#7c3aed', 0.14), w: arrow('#16a34a', 0.18) }; Object.values(FA).forEach(a => FORCE.add(a));
function updProbe() {
  probeNow(); const s = S.mode === 'surf', t = S.mode === 'therm' && S.mast, x = X3(S.px), z = Z3(S.pn), y = Yz(PR.p, PR.z), top = S.view === 'top';
  PROBE.visible = s || t; const yt = t ? Yp(200, S.px, S.pn) + 0.6 : top ? 0.4 : y; pole.position.set(x, yt / 2, z); pole.scale.y = Math.max(0.01, yt); pole.visible = ball.visible = !top && !(t && S.view === 'hodo'); if (top) ball.visible = true; ball.position.set(x, yt, z); foot.position.set(x, 0.08, z);
  FORCE.visible = s && S.forces; if (FORCE.visible) {
    // Druckgradientkraft f·Vg zum Tief, Coriolis f·V quer zum Wind nach rechts, Rest = Fliehkraft (nur in Kurven)
    const f = WX.fCor(PR.lat), w = w3(PR.u, PR.v), wg = w3(PR.gu, PR.gv), o = V(x, (top ? 0.3 : y) + 0.35, z), right = v => V(-v.z, 0, v.x), K = 1050;
    const pg = right(wg).multiplyScalar(-f * K), co = right(w).multiplyScalar(f * K), cf = pg.clone().add(co).multiplyScalar(-1);
    FA.p.set(o, pg.length() > 1e-4 ? pg : V(1, 0, 0), pg.length()); FA.c.set(o, co.length() > 1e-4 ? co : V(1, 0, 0), co.length()); FA.f.set(o, cf.length() > 1e-4 ? cf : V(1, 0, 0), cf.length() > 0.55 ? cf.length() : 0); FA.w.set(o, w.length() > 0.1 ? w : V(1, 0, 0), PR.kt * KL);
    FA.f.visible = cf.length() > 0.55;
  }
  MAST.visible = t; if (t) {
    const sf = WX.sfcWind(F, S.px, S.pn), put = (p, u, v, kt, yy) => mastA[p].set(V(x, yy, z), Math.hypot(u, v) > 0.1 ? w3(u, v) : V(1, 0, 0), kt * KL);
    put(1000, sf.u, sf.v, sf.kt, 0.7); mastA[1000].visible = sf.kt > 3; mastA[1000].userData.w = sf;
    for (const p of MLV) { const a = WX.at(F, S.px, S.pn, p); put(p, a.u, a.v, a.kt, Yz(p, a.z)); mastA[p].userData.w = a; const act = p === S.l0 || p === S.l1; mastA[p].userData.mat.opacity = act ? 1 : 0.42; }
    if (S.view === 'hodo') for (const p in mastA) mastA[p].visible = false;
    // Vektoren am Boden: unten + thermischer Wind = oben
    const o = V(x, 0.35, z), A = w3(TW.a.u, TW.a.v), B = w3(TW.b.u, TW.b.v), D = w3(TW.u, TW.v), k = KL * WX.KTS;
    HODO.lo.set(o, A.length() > 0.1 ? A : V(1, 0, 0), A.length() * k); HODO.up.set(o, B.length() > 0.1 ? B : V(1, 0, 0), B.length() * k); HODO.th.set(o.clone().addScaledVector(A, k).add(V(0, 0.12, 0)), D.length() > 0.1 ? D : V(1, 0, 0), D.length() * k);
    HODO.lo.userData.col(LCOL[S.l0]); HODO.up.userData.col(LCOL[S.l1]);
    HPL.position.set(x, 0.12, z); HPL.scale.setScalar(Math.max(A.length(), B.length()) * k + 1);
  }
  updCols();
}
/* ---------- Zwei Säulen: Schichten zwischen den Druckflächen, Farbe nach Temperatur ---------- */
const COLP = { cold: [8, 53], warm: [-14, 37] }, CL = [1000, 850, 700, 500], colM = { cold: [], warm: [] };
for (const k of ['cold', 'warm']) for (let i = 0; i < CL.length - 1; i++) { const m = mesh(new T.CylinderGeometry(1.9, 1.9, 1, 48), mStd('#ffffff', { transparent: true, opacity: 0.9, roughness: 0.35, envMapIntensity: 0.5 }), COLS); m.renderOrder = 11; colM[k].push(m); }
const colY = (p, k) => { const q = ll(...COLP[k]); return Math.max(0.05, Yp(p, q[0], q[1])); };
const colD = {};
function updCols() {
  COLS.visible = S.mode === 'therm' && S.cols; if (!COLS.visible) return;
  for (const k of ['cold', 'warm']) {
    const q = ll(...COLP[k]), z0 = WX.tri(F.Z, q[0], q[1], 1000), z1 = WX.tri(F.Z, q[0], q[1], 500); let ts = 0;
    colM[k].forEach((m, i) => { const y0 = colY(CL[i], k), y1 = colY(CL[i + 1], k), t = WX.tri(F.T, q[0], q[1], Math.sqrt(CL[i] * CL[i + 1])) - 273.15, c = ramp(TMP, t); m.position.set(X3(q[0]), (y0 + y1) / 2, Z3(q[1])); m.scale.y = Math.max(0.01, y1 - y0 - 0.08); m.material.color.setRGB(c[0] / 255, c[1] / 255, c[2] / 255).multiplyScalar(0.72); });
    let w = 0; for (let j = 0; j < 20; j++) { const p = 1000 * Math.pow(0.5, (j + 0.5) / 20); ts += WX.tri(F.T, q[0], q[1], p); w++; }
    colD[k] = { th: z1 - z0, T: ts / w - 273.15, z5: z1 };
  }
}
/* ---------- Hodograph im Menü ---------- */
function drawHodo(g, W, H) {
  const dark = isDark(), ink = dark ? '#eaf1fb' : '#0e1b2c', mut = dark ? '#8fa0bc' : '#5a6b80', cx = W / 2, cy = H / 2, R = Math.min(W, H) / 2 - 34;
  const pts = MLV.map(p => ({ p, a: mastA[p].userData.w || WX.at(F, S.px, S.pn, p) })), mx = Math.max(40, ...pts.map(q => q.a.kt)), step = mx > 120 ? 50 : mx > 60 ? 25 : 10, top = Math.ceil(mx / step) * step, k = R / top;
  g.clearRect(0, 0, W, H); g.font = '600 17px Inter, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let r = step; r <= top; r += step) { g.strokeStyle = dark ? '#22355a' : '#dce5f0'; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, r * k, 0, TAU); g.stroke(); g.fillStyle = mut; g.fillText(r + (r === top ? ' kt' : ''), cx + 4, cy + r * k - 11); }
  g.fillStyle = mut; g.fillText('N', cx, 12); g.fillText('E', W / 2 + R + 18, cy); g.fillText('S', cx, H - 10); g.fillText('W', W / 2 - R - 20, cy);
  const cv = q => { const t = (q.dir + 180) * DEG; return [cx + Math.sin(t) * q.kt * k, cy - Math.cos(t) * q.kt * k]; };
  g.strokeStyle = mut; g.lineWidth = 2; g.setLineDash([5, 5]); strokeLine(g, pts.map(q => cv(q.a))); g.setLineDash([]);
  const vec = (a, b, c, w) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < 4) return; const ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, h = Math.min(16, d * 0.6); g.strokeStyle = g.fillStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0] - ux * h, b[1] - uy * h); g.stroke(); g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(b[0] - ux * h - uy * h * 0.5, b[1] - uy * h + ux * h * 0.5); g.lineTo(b[0] - ux * h + uy * h * 0.5, b[1] - uy * h - ux * h * 0.5); g.fill(); };
  const A = cv(TW.a), B = cv(TW.b); vec([cx, cy], A, LCOL[S.l0], 5); vec([cx, cy], B, LCOL[S.l1], 5); vec(A, B, '#d6246e', 6);
  g.font = '700 17px Inter, system-ui, sans-serif'; for (const q of pts) { const c = cv(q.a), on = q.p === S.l0 || q.p === S.l1; g.fillStyle = LCOL[q.p]; g.beginPath(); g.arc(c[0], c[1], on ? 7 : 4.5, 0, TAU); g.fill(); if (on) { const dx = c[0] - cx, dy = c[1] - cy, d = Math.hypot(dx, dy) + 1; g.fillStyle = ink; g.fillText(q.p, clamp(c[0] + dx / d * 30, 24, W - 24), clamp(c[1] + dy / d * 22, 14, H - 14)); } }
}
