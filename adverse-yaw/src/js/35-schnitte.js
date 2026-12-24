// Zwei Flügelschnitte in der Halle: links der steigende, rechts der sinkende Flügel (Rolle nach rechts), von der Flügelspitze gesehen, Nase links.
// Rauchstriche folgen der gerechneten Strömung, Pfeile zeigen Anströmung, Auftrieb und seine Neigung, Bremse des Ruders.
const BEN = group(scene, [0, 2.55, 0]); BEN.visible = false;
const CH = 1.7, BW = 0.7, A0 = 6, SEC = {}, BTILT = 2.5, BS = { a: 0, r: 0 };
{
  const skin = mStd('#e9eef4', { roughness: 0.32 }), face = mStd('#c3ccd8', { roughness: 0.6 }), post = mStd('#4b5868', { roughness: 0.5, metalness: 0.5 }), stripe = mStd('#1d3f77', { roughness: 0.5 });
  const ring = (u0, u1, f) => { const a = [], b = [], n = 26; for (let i = 0; i <= n; i++) { const u = u0 + (u1 - u0) * (u0 < 0.01 ? 1 - Math.cos(i / n * Math.PI / 2) : i / n); a.push([u, R.yc(u, 0) + R.yt(u)]); b.push([u, R.yc(u, 0) - R.yt(u)]); } return f ? f(a, b) : a.concat(b.reverse()); };
  const body = (P, m) => { const s = new T.Shape(P.map(p => new T.Vector2((0.35 - p[0]) * CH, p[1] * CH))), g = new T.ExtrudeGeometry(s, { depth: BW, bevelEnabled: false, curveSegments: 1 }); g.translate(0, 0, -BW / 2); const o = new T.Mesh(g, [face, m]); o.castShadow = true; return o; };
  for (const s of [-1, 1]) {
    const g = group(BEN, [-s * 1.75, 0, 0]), pit = group(g); pit.rotation.z = A0 * DEG; pit.add(body(ring(0, 0.735), skin));
    const mk = (hx, hy, P, c) => { const pv = group(pit, [(0.35 - hx) * CH, hy * CH, 0]), o = body(P, mStd(c, { roughness: 0.4 })); o.position.set(-(0.35 - hx) * CH, -hy * CH, 0); pv.add(o); mesh(new T.CylinderGeometry(0.014, 0.014, BW + 0.05, 12), post, pv, [0, 0, 0], [Math.PI / 2, 0, 0]); return pv; };
    const lo = u => R.yc(u, 0) - R.yt(u), up = u => R.yc(u, 0) + R.yt(u), x = 0.75;
    const pl = mk(0.765, 0.018, ring(x, 1, (a, b) => [[x - 0.004, 0.02], ...a.slice(1), ...b.slice(1).reverse(), [x + 0.004, lo(x) + 0.006]]), CC.ail);
    // Frise: Scharnier weiter hinten und unten, scharfe Nase an der Unterseite
    const fr = mk(0.79, lo(0.79) + 0.012, [[0.715, lo(0.715) + 0.003], [0.74, up(0.74) - 0.018], [0.765, up(0.765) - 0.004], ...ring(0.78, 1, (a, b) => a.concat(b.slice(1).reverse())), [0.76, lo(0.76)]], CC.ail);
    mesh(new T.CylinderGeometry(0.035, 0.05, 1.75, 14), post, g, [0, -1.05, BW / 2 + 0.16]).castShadow = true; mesh(new T.CylinderGeometry(0.22, 0.26, 0.05, 24), post, g, [0, -1.93, BW / 2 + 0.16]); mesh(new T.BoxGeometry(0.1, 0.08, 0.3), post, g, [0, -0.12, BW / 2 + 0.05]); void stripe;
    const A = { wind: arrow(CC.wind, 0.022), lift: arrow(CC.lift, 0.028), back: arrow(CC.bad, 0.034), move: arrow('#64748b', 0.04), drag: arrow(CC.bad, 0.036) }; for (const k in A) g.add(A[k]); const plumb = dashes(1.5, 0.012, 11, '#0e1b2c', 0.85); plumb.rotation.z = Math.PI / 2; g.add(plumb);
    // Rauch: je Linie eine Kette kurzer Striche
    const NL = 11, ND = 15, sm = new T.InstancedMesh(new T.BoxGeometry(1, 0.011, 0.011), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false }), NL * ND); sm.frustumCulled = false; g.add(sm);
    const wake = new T.InstancedMesh(new T.BoxGeometry(1, 0.013, 0.013), flatMat(CC.bad, { opacity: 0.8 }), 26); wake.frustumCulled = false; g.add(wake);
    SEC[s] = { s, g, pit, pl, fr, A, plumb, sm, wake, NL, ND, key: '', lines: [], de: 0, t: 0, cl: 0 };
  }
  themeHooks.push(d => { for (const s of [-1, 1]) { SEC[s].plumb.material.color.set(d ? '#ffffff' : '#0e1b2c'); SEC[s].sm.material.color.copy(lin(d ? '#cfe6ff' : '#2b6cb0')); } });
}
const _bm = new T.Matrix4(), _bq = new T.Quaternion(), _bp = V(0, 0, 0), _bs = V(1, 1, 1), ZA = V(0, 0, 1);
// Stromlinien im Rahmen des Profils (x nach hinten, Vielfache der Tiefe), danach in die Halle gedreht
function lines(q, al, de) {
  const F = R.foil(al, de); q.cl = F.cl; q.lines = []; const ca = Math.cos(al * DEG), sa = Math.sin(al * DEG);
  for (let i = 0; i < q.NL; i++) { const h = (i - (q.NL - 1) / 2) * 0.13 - 0.13 * sa * 3; let x = 0.35 - 1.0 * ca - h * sa, y = -1.0 * sa + h * ca - 0.02; const L = [[x, y]]; for (let k = 0; k < 150; k++) { let [u, w] = F.v(x, y), [u2, w2] = F.v(x + u * 0.008, y + w * 0.008); x += u2 * 0.016; y += w2 * 0.016; if (x > 0.005 && x < 0.995) { const c = R.yc(x, de), t = R.yt(x) + 0.012; if (Math.abs(y - c) < t) y = c + (y >= c ? t : -t); } if (k % 3 === 2) L.push([x, y]); if (x > 1.42) break; } q.lines.push(L); }
}
const world = (x, y) => { const c = Math.cos(A0 * DEG), s = Math.sin(A0 * DEG), X = (0.35 - x) * CH, Y = y * CH; return [X * c - Y * s, X * s + Y * c]; };
let benT = 0;
function placeBench(dt) {
  benT += dt; const k = dt ? 1 - Math.exp(-dt * 5) : 1; BS.a += (S.ba - BS.a) * k; BS.r += ((S.roll ? S.ba : 0) - BS.r) * k; const o = { ac: 'ask', kt: 50, type: S.type }, D = R.AC.ask.defl[S.type], frise = S.type === 'frise';
  for (const s of [-1, 1]) {
    const q = SEC[s], up = BS.a * s > 0, de = up ? -D[0] * Math.abs(BS.a) : D[1] * Math.abs(BS.a), tl = BS.r * s * 4 * BTILT, al = A0 + tl; q.de = de; q.t = tl; q.pl.visible = !frise; q.fr.visible = frise; q.pl.rotation.z = q.fr.rotation.z = de * DEG;
    q.g.position.y = -s * 0.16 * BS.r; const ky = [al.toFixed(0), de.toFixed(0)].join(); if (q.key !== ky) { q.key = ky; lines(q, +al.toFixed(0), +de.toFixed(0)); }
    let n = 0; const T1 = (benT * 0.5) % 1; for (const L of q.lines) for (let j = 0; j < q.ND; j++) { const u = (j + T1) / q.ND * (L.length - 2), i = Math.floor(u), f = u - i, a = L[i], b = L[i + 1], [x0, y0] = world(lerp(a[0], b[0], f), lerp(a[1], b[1], f)), [x1, y1] = world(b[0], b[1]), [xa, ya] = world(a[0], a[1]), l = Math.hypot(x1 - xa, y1 - ya); _bq.setFromAxisAngle(ZA, Math.atan2(y1 - ya, x1 - xa)); const e = smooth(u, 0, 5) * smooth(L.length - 2 - u, 0, 5); q.sm.setMatrixAt(n++, _bm.compose(_bp.set(x0, y0, 0), _bq, _bs.set(l * 1.15 * Math.max(0.01, e), 1, 1))); } q.sm.count = n; q.sm.instanceMatrix.needsUpdate = true;
    // Wirbel hinter der Nase des Frise-Querruders
    const fr = frise ? smooth(-de, 4, 18) : 0; q.wake.visible = fr > 0.05; if (q.wake.visible) { for (let i = 0; i < 26; i++) { const u = ((i * 0.618 + benT * 0.55) % 1), a = i * 2.4, [x, y] = world(0.73 + u * 0.62, -0.05 - 0.02 * fr - u * 0.05 + Math.sin(a + benT * 9 + u * 20) * (0.012 + 0.05 * u)); _bq.setFromAxisAngle(ZA, Math.sin(a * 3 + benT * 11) * 1.1); q.wake.setMatrixAt(i, _bm.compose(_bp.set(x, y, (i % 5 - 2) * 0.11), _bq, _bs.set(0.075 * fr * (1 - u * 0.6), 1, 1))); } q.wake.instanceMatrix.needsUpdate = true; }
    const t = tl * DEG, cl = Math.max(0.2, q.cl), Lh = clamp(cl * 0.78, 0.2, 1.6), [x4, y4] = world(0.25, 0.085), P4 = V(x4, y4, -BW / 2 - 0.02), dir = V(-Math.cos(t), Math.sin(t), 0), [xl, yl] = world(-0.05, 0), wL = 0.95, z = -BW / 2 - 0.02;
    q.A.wind.set(V(xl, yl, z).addScaledVector(dir, -wL), dir, S.wind ? wL : 0); q.A.lift.set(P4, V(Math.sin(t), Math.cos(t), 0), Lh); q.plumb.position.copy(P4); q.plumb.visible = Math.abs(tl) > 1.5;
    const bl = Lh * Math.sin(t) * 1.6, top = P4.clone().add(V(0, Lh * Math.cos(t), 0)); q.A.back.set(top, V(Math.sign(bl) || 1, 0, 0), Math.abs(bl) > 0.05 ? Math.abs(bl) : 0); const bc = lin(bl > 0 ? CC.good : CC.bad); q.A.back.userData.mat.color.copy(bc); q.A.back.userData.mat.emissive.copy(bc); q.bl = bl;
    q.A.move.set(V(-0.05, s > 0 ? -0.32 : 0.0, BW / 2 + 0.3), V(0, -s * Math.sign(BS.r || 1), 0), 0); const [xt, yt] = world(1.03, -0.02), ind = up ? 0 : 0.40 * (de / 20), pro = up ? (frise ? 0.62 : S.type === 'diff' ? 0.2 : 0.1) * (-de / 20) : 0.05; q.dr = ind + pro; q.A.drag.set(V(xt - 0.03, yt - 0.05, z), V(-1, 0, 0), q.dr > 0.05 && !S.roll ? q.dr * 1.6 : 0);
    void o;
  }
}
