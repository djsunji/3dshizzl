// Ein Bündel aus sieben Drähten läuft durch das Loch in einem Spant. Hält die Schelle, schwebt es frei. Löst sie sich, liegt es auf der Blechkante.
const CHF = group(scene), CF = {}; {
  const prim = mStd('#a9b46a', { roughness: 0.55, metalness: 0.25 }), primD = mStd('#98a45c', { roughness: 0.6, metalness: 0.25 }); CF.prim = prim; const HR = 1.5, FZ = 1.15, a0 = Math.acos(FZ / HR);
  // Spant: Blech quer zum Bündel, vorne aufgeschnitten (rot), Loch in der Mitte
  const sh = new T.Shape(); sh.moveTo(FZ, -3.4); sh.lineTo(-3.0, -3.4); sh.lineTo(-3.0, 3.1); sh.lineTo(FZ, 3.1); sh.lineTo(FZ, HR * Math.sin(a0)); sh.absarc(0, 0, HR, a0, TAU - a0, false); sh.lineTo(FZ, -3.4); const TH = 0.14;
  const pl = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: TH, bevelEnabled: false, curveSegments: 64 }), prim); pl.geometry.translate(0, 0, -TH / 2); pl.rotation.y = -Math.PI / 2; shadow(pl); CHF.add(pl); for (const [y0, y1] of [[-3.4, -HR * Math.sin(a0)], [HR * Math.sin(a0), 3.1]]) rbox(CHF, TH + 0.01, y1 - y0, 0.02, MATS.cut, [0, (y0 + y1) / 2, FZ + 0.005], null, 0.01, 0.002);
  // Haut mit Stringern hinten
  rbox(CHF, 17, 6.7, 0.1, primD, [0, -0.15, -3.08], null, 0.02, 0.01); for (const y of [-2.5, 2.2]) { rbox(CHF, 17, 0.12, 0.7, prim, [0, y, -2.7], null, 0.03, 0.02); rbox(CHF, 17, 0.5, 0.1, prim, [0, y + 0.2, -2.34], null, 0.03, 0.02); } const rv = []; for (let x = -8; x <= 8; x += 0.8) for (const y of [-2.75, 1.95]) if (Math.abs(x) > 0.3) rv.push([x, y, -3.02]); for (let y = -3; y <= 3; y += 0.75) for (const s of [-1, 1]) rv.push([s * 0.32, y, -3.02]); bolts(CHF, rv, [0, 0, 1], 0.075, 0.06, prim); rbox(CHF, 0.8, 6.4, 0.08, prim, [0, -0.15, -2.99], null, 0.02, 0.01);
  // Kantenschutz: Gummiprofil auf dem Lochrand
  const gp = []; for (let k = 0; k <= 60; k++) { const a = a0 + 0.04 + (TAU - 2 * a0 - 0.08) * k / 60; gp.push(V(0, HR * Math.sin(a), HR * Math.cos(a))); } CF.grom = mesh(new T.TubeGeometry(new T.CatmullRomCurve3(gp), 90, 0.17, 12, false), mStd('#2b2f35', { roughness: 0.8, metalness: 0.02 }), CHF); shadow(CF.grom);
  // Abgeschliffene Kante: dunkler Fleck, verbrannt nach Lichtbögen
  CF.scorch = mStd('#1a1512', { roughness: 0.9, metalness: 0.1, transparent: true, opacity: 0 }); CF.sc = [-1, 1].map(s => { const m = mesh(new T.CircleGeometry(0.75, 40, Math.PI, Math.PI), CF.scorch, CHF, [s * (TH / 2 + 0.006), -HR, 0], [0, s * Math.PI / 2, 0]); return m; });
  // Drähte
  const RW = 0.2, RC = 0.135, INS = mStd('#efe9d8', { roughness: 0.42, metalness: 0.02 }), INC = mStd('#f5d978', { roughness: 0.4, metalness: 0.02 }); CF.RW = RW; CF.w = [];
  const off = [[0, 0]]; for (let k = 0; k < 6; k++) off.push([Math.sin((-90 + k * 60) * DEG) * 0.41, Math.cos((-90 + k * 60) * DEG) * 0.41]); // [y, z]; Nr. 1 liegt unten
  off.forEach((o, i) => { const q = { o, ins: strand(CHF, i === 1 ? INC : INS, -8.2, 8.2, i === 1 ? 260 : 90, i === 1 ? 40 : 14) }; if (i === 1) q.cu = strand(CHF, COPW, -1.6, 1.6, 110, 36); CF.w.push(q); });
  // Schellen mit Gummi und Bride
  CF.cl = [-4.3, 4.3].map((x, i) => {
    const br = group(CHF, [x, 0, 0]); rbox(br, 0.9, 0.12, 2.2, MATS.alu, [0, 1.35, -1.95], null, 0.05, 0.03); rbox(br, 0.9, 1.3, 0.12, MATS.alu, [0, 0.75, -0.92], null, 0.05, 0.03); const g = group(CHF, [x, 0, 0]), ax = [0, 0, Math.PI / 2]; const c = group(g); c.rotation.set(...ax); add(c, rev([[0.62, -0.24], [0.76, -0.24], [0.76, 0.24], [0.62, 0.24]], MATS.plastic, { seg: 48 })); add(c, rev([[0.76, -0.17], [0.81, -0.17], [0.81, 0.17], [0.76, 0.17]], MATS.bolt, { seg: 48 }));
    rbox(g, 0.34, 0.95, 0.06, MATS.bolt, [0, 0.95, -0.72], null, 0.03, 0.01); rbox(g, 0.34, 0.95, 0.06, MATS.bolt, [0, 0.95, -0.64], null, 0.03, 0.01); const sc = group(g, [0, 1.12, -0.6]); const he = mesh(new T.CylinderGeometry(0.15, 0.15, 0.12, 6), MATS.bolt, sc, null, [Math.PI / 2, 0, 0]); shadow(he); return { g, sc, x, i };
  });
  CF.hole = mesh(new T.CircleGeometry(0.08, 20), new T.MeshBasicMaterial({ color: 0x14181d }), CHF, [4.3, 1.12, -0.85]); CF.lost = mesh(new T.CylinderGeometry(0.15, 0.15, 0.12, 6), MATS.bolt, CHF, [4.75, -2.38, -2.5], [0.2, 0, 0.1]); shadow(CF.lost);
  CF.arc = arcFx(CHF, [0, -1.5, 0.2], 0.34, { v: 9, grav: 24 }); CF.HR = HR; CF.kc = 1; CF.kl = 0; CF.t = 0; CF.next = 0.4; CF.key = '';
}
// Mittellinie des Bündels: k = 1 Schelle hält, l = angehoben, d = Tiefe der Kerbe (Bildeinheiten), g = Kantenschutz
function midY(x, k, l, d, g) {
  const rest = -CF.HR + 0.61 - d + (g ? 0.17 : 0), P = [[-8.2, 0.05], [-4.3, 0], [0, rest], [4.3, rest - 0.42], [8.2, rest + 0.35]]; let i = 0; while (i < 3 && x > P[i + 1][0]) i++; const a = P[i], b = P[i + 1], h = b[0] - a[0], u = clamp((x - a[0]) / h, 0, 1), sl = j => j <= 0 || j >= 4 ? 0 : j === 1 ? 0 : (P[j + 1][1] - P[j - 1][1]) / (P[j + 1][0] - P[j - 1][0]), m0 = sl(i) * h, m1 = sl(i + 1) * h;
  const y = (2 * u * u * u - 3 * u * u + 1) * a[1] + (u * u * u - 2 * u * u + u) * m0 + (-2 * u * u * u + 3 * u * u) * b[1] + (u * u * u - u * u) * m1; return y * (1 - k) - 0.05 * k * Math.cos(x / 4.3 * Math.PI / 2) + l * 1.35 * Math.exp(-x * x / 6);
}
function drawChafe(dt, jump) {
  const c = R.chafe({ h: S.h, clamp: S.clamp, grom: S.grom }), e = (v, t) => jump ? t : v + (t - v) * (1 - Math.exp(-dt / 0.35)); CF.kc = e(CF.kc, S.clamp ? 1 : 0); CF.kl = e(CF.kl, S.lift ? 1 : 0); CF.t += dt; const loose = 1 - CF.kc, D = Math.min(0.3, c.d * 0.26), dv = S.grom ? Math.min(0.02, D) : D, w = CF.t * 26, amp = (0.012 + 0.05 * loose) * (1 - CF.kl), hop = Math.max(0, Math.sin(w) * Math.sin(w * 0.37)) * amp, sl = Math.sin(w * 0.61) * amp * 1.3;
  const cy = x => midY(x, CF.kc, CF.kl, dv, S.grom) + hop * Math.exp(-x * x / 9) + (Math.abs(x) > 4.3 ? 0 : Math.sin(w + x) * amp * 0.25 * Math.cos(x / 4.3 * Math.PI / 2)), cz = x => sl * Math.cos(clamp(x / 4.3, -1, 1) * Math.PI / 2), tw = x => Math.sign(x) * smooth(Math.abs(x), 1.6, 8) * 0.7;
  // Kerbe: so breit wie das Blech plus der Weg, den das Bündel rutscht
  const nd = x => D * (1 - smooth(Math.abs(x), 0.1, 0.34)); for (const [i, q] of CF.w.entries()) { const f = r => x => { const a = tw(x), y = q.o[0] * Math.cos(a) - q.o[1] * Math.sin(a), z = q.o[0] * Math.sin(a) + q.o[1] * Math.cos(a); return [cy(x) + y, cz(x) + z, r, i === 1 && Math.abs(x) < 0.4 ? CF.RW - nd(x) : null]; }; q.ins.set(f(CF.RW)); if (q.cu) q.cu.set(x => { const v = f(0.135)(x); if (v[3] !== null) v[3] += 0.006; return v; }); }
  CF.grom.visible = S.grom; for (const o of CF.cl) { const y = cy(o.x); o.g.position.y = o.i ? y : 0; o.g.rotation.x = o.i ? loose * 0.5 : 0; o.sc.visible = !o.i || S.clamp; } CF.hole.visible = CF.lost.visible = !S.clamp;
  // Ticken: ein kurzer Bogen, wenn der nackte Leiter das Blech berührt
  const live = c.arc && !S.lift && !S.clamp && !S.grom; CF.arc.g.position.set(0, -CF.HR + 0.05, sl + 0.12); CF.next -= dt; if (live && CF.next < 0 && dt) { CF.next = 0.28 + 0.5 * Math.abs(Math.sin(CF.t * 7.3)); CF.arc.burst(9); } CF.scorch.opacity = c.arc && !S.clamp && !S.grom ? clamp(0.35 + (c.d - 0.25) * 2.2, 0, 0.9) : 0; return c;
}

/* ---------- Ein Draht von innen ---------- */
const WIR = group(scene), WI = {}; {
  const tin = mStd('#cfd5da', { metalness: 0.9, roughness: 0.24 }), cop = mStd('#c8743a', { metalness: 0.75, roughness: 0.32 }), h = rng(3); // 19 Litzen: 1 + 6 + 12, verdrillt
  const L0 = -4.6, r0 = 0.255, st = (R0, a0, x1) => { const P = [], tw = R0 ? 0.62 : 0; for (let i = 0; i <= 90; i++) { const x = lerp(L0, x1, i / 90), a = a0 + x * tw, f = R0 * (1 + 0.55 * smooth(x, 3.0, 4.8) * (R0 > 0.6 ? 1 : 0.5)); P.push(V(x, f * Math.sin(a), f * Math.cos(a))); } const c = new T.CatmullRomCurve3(P), m = mesh(new T.TubeGeometry(c, 150, r0, 12, false), tin, WIR); shadow(m); const e = mesh(new T.CircleGeometry(r0 * 0.99, 20), cop, WIR, P[90].toArray()); e.quaternion.setFromUnitVectors(V(0, 0, 1), c.getTangentAt(1)); };
  st(0, 0, 4.9); for (let k = 0; k < 6; k++) st(0.51, k / 6 * TAU, 4.75 + h() * 0.12); for (let k = 0; k < 12; k++) st(1.0, k / 12 * TAU, 4.55 + h() * 0.2);
  const tube = (r1, r2, x1, mat, n) => { const g = group(WIR); g.rotation.z = -Math.PI / 2; add(g, rev([[r1, L0], [r2, L0], [r2, x1], [r1, x1]], mat, { seg: 80 })); return g; }; tube(1.27, 1.43, 1.35, mStd('#d98f1f', { roughness: 0.3, metalness: 0.05, transparent: false })); tube(1.43, 1.62, -0.9, mStd('#f1ecdc', { roughness: 0.42 }));
  { const P = []; for (let i = 0; i <= 200; i++) { const x = lerp(-0.9, 1.3, i / 200), a = x * 5; P.push(V(x, 1.435 * Math.sin(a), 1.435 * Math.cos(a))); } mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P), 260, 0.022, 6), mStd('#9a5f0c', { roughness: 0.5 }), WIR); } const tx = text(WIR, 'AWG 20', 1.5, 0.34, [-2.8, 0.3, 1.63], null, { col: '#2a2f36' }); tx.renderOrder = 3; rbox(WIR, 11, 0.14, 4.6, MATS.table, [0, -1.72, 0], null, 0.08, 0.05);
}
