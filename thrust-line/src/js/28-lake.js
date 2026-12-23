// Lake LA-4-200 Buccaneer, nach Fotos und den veröffentlichten Hauptmassen gebaut (Spannweite 11.58 m, Länge 7.59 m): Bootsrumpf mit Kimm
// und Stufe, Triebwerk mit Druckpropeller auf einem Stiel hinter der Kabine, Stützschwimmer unter dem Flügel, Höhenleitwerk auf halber Flosse.
// Fahrwerk eingefahren. Masse in Metern: X ab Bug, h über dem Kiel an der Stufe, z rechts +. Ursprung im Schwerpunkt.
function makeLake() {
  const CGX = 4.3, CGH = 0.8, PW = (X, h, z) => V(CGX - X, h - CGH, z || 0), ROOT = new T.Group();
  /*BAUHILFEN*/
  const white = mStd('#f3f4f2', { roughness: 0.3, metalness: 0.05, envMapIntensity: 0.8 }), navy = mStd('#1c2f66', { roughness: 0.32 }), org = mStd('#d9531e', { roughness: 0.4 }), dark = mStd('#1b1f25', { roughness: 0.6 }), metal = mStd('#c3cbd5', { metalness: 0.85, roughness: 0.26 }), flapM = mStd('#e3e7ea', { roughness: 0.4 });
  /* ---------- Rumpf: [X, Kiel, Kimm, Breite Kimm, Breite Seite, Deck, Exponent oben] ---------- */
  const FS = [[0, 0.7, 0.73, 0.03, 0.03, 0.78, 2], [0.1, 0.6, 0.7, 0.14, 0.14, 0.82, 2], [0.45, 0.38, 0.6, 0.34, 0.34, 0.91, 2.2], [1.1, 0.16, 0.47, 0.5, 0.51, 0.99, 2.3], [1.8, 0.05, 0.38, 0.56, 0.57, 1.05, 2.3], [2.25, 0.02, 0.35, 0.57, 0.585, 1.1, 2.2], [2.6, 0.01, 0.34, 0.575, 0.59, 1.23, 2.1], [2.95, 0, 0.33, 0.575, 0.59, 1.35, 2.2], [3.4, 0, 0.33, 0.57, 0.585, 1.41, 2.4], [3.9, 0, 0.33, 0.56, 0.575, 1.36, 2.3], [4.5, 0, 0.33, 0.54, 0.555, 1.2, 2.1], [4.58, 0.11, 0.4, 0.53, 0.55, 1.18, 2.1], [5.2, 0.2, 0.44, 0.44, 0.46, 1.05, 2], [6.0, 0.36, 0.52, 0.31, 0.33, 0.95, 2], [6.8, 0.53, 0.62, 0.18, 0.19, 0.87, 2], [7.35, 0.65, 0.7, 0.07, 0.08, 0.82, 2]];
  const sec = X => { let i = 0; while (i < FS.length - 2 && X > FS[i + 1][0]) i++; const a = FS[i], b = FS[i + 1], p = FS[Math.max(0, i - 1)], n = FS[Math.min(FS.length - 1, i + 2)], h = b[0] - a[0], u = clamp((X - a[0]) / h, 0, 1), u2 = u * u, u3 = u2 * u; return [1, 2, 3, 4, 5, 6].map(j => { const d = (b[j] - a[j]) / h, s0 = i && h > 0.2 ? ((a[j] - p[j]) / (a[0] - p[0]) + d) / 2 : d, s1 = i < FS.length - 2 && h > 0.2 && n[0] - b[0] > 0.2 ? ((n[j] - b[j]) / (n[0] - b[0]) + d) / 2 : d; return i < 1 ? lerp(a[j], b[j], u) : (2 * u3 - 3 * u2 + 1) * a[j] + (u3 - 2 * u2 + u) * h * s0 + (3 * u2 - 2 * u3) * b[j] + (u3 - u2) * h * s1; }); };
  // Bemalung nach dem Vorbild: weiss, dunkelblauer Streifen nach hinten breiter, orange Balken, dunkle Scheiben
  const TX = (() => {
    const W = 2048, H = 512, K = canvasTex(W, H), R = canvasTex(W, H), g = K.g, r = R.g, X = x => x / 7.5 * W, Y = h => H - h / 1.6 * H, poly = (q, P) => { q.beginPath(); P.forEach((p, i) => i ? q.lineTo(X(p[0]), Y(p[1])) : q.moveTo(X(p[0]), Y(p[1]))); q.closePath(); };
    g.fillStyle = '#f3f4f2'; g.fillRect(0, 0, W, H); r.fillStyle = '#585858'; r.fillRect(0, 0, W, H); const fill_ = (c, P) => { poly(g, P); g.fillStyle = c; g.fill(); };
    fill_('#4aa3d8', [[0.1, 0.84], [2.3, 0.86], [4.8, 0.9], [7.5, 0.8], [7.5, 0.74], [4.8, 0.84], [0.1, 0.81]]); fill_('#1c2f66', [[0.1, 0.8], [2.3, 0.82], [4.6, 0.84], [7.5, 0.73], [7.5, 0.5], [5, 0.5], [4.15, 0.5], [4.3, 0.78], [2.3, 0.775], [0.1, 0.77]]); for (const [a, b] of [[0.745, 0.67], [0.65, 0.58], [0.56, 0.5]]) fill_('#d9531e', [[0.35, a], [4.2, a], [4.12, b], [0.6 + (0.745 - b) * 3, b]]);
    g.strokeStyle = 'rgba(40,55,75,.35)'; g.lineWidth = 1.6; for (const x of [1.15, 2.1, 5.15, 5.95, 6.7]) { g.beginPath(); g.moveTo(X(x), Y(0.45)); g.lineTo(X(x), 0); g.stroke(); }
    const pane = P => { for (const [q, c] of [[g, '#101c28'], [r, '#141414']]) { q.save(); q.lineJoin = 'round'; poly(q, P); q.fillStyle = c; q.fill(); q.strokeStyle = q === g ? '#c9ced4' : '#555'; q.lineWidth = 4; q.stroke(); q.restore(); } };
    pane([[2.3, 1.09], [2.36, 1.6], [2.98, 1.6], [2.9, 1.3], [2.72, 1.06]]); pane([[2.8, 1.03], [2.98, 1.26], [3.34, 1.34], [3.36, 1.0], [3.1, 0.97]]); pane([[3.46, 1.02], [3.46, 1.34], [3.84, 1.31], [4.14, 1.2], [4.05, 1.08], [3.8, 1.01]]);
    g.fillStyle = '#ffffff'; g.font = '800 44px "Barlow Condensed", Arial'; g.textBaseline = 'middle'; K.t.encoding = T.sRGBEncoding; return { m: K.t, r: R.t, K };
  })();
  const NB = 5, NS = 26, FUS = (() => {
    const XS = [0, 0.04, 0.1, 0.18, 0.28]; for (let x = 0.4; x < 4.5; x += 0.1) XS.push(x); XS.push(4.5, 4.505, 4.58); for (let x = 4.75; x < 7.35; x += 0.2) XS.push(x); XS.push(7.35); const P = [], U = [], I = [], m = 2 * (NB + 1 + NS) + 2;
    XS.forEach(X => {
      const s = X === 4.505 ? sec(4.58) : sec(X), [k, c, wc, ws, t, n] = s, half = []; for (let i = 0; i <= NB; i++) half.push([k + (c - k) * Math.pow(i / NB, 1.25), wc * i / NB]);
      const y0 = c + (t - c) * 0.36; for (let i = 0; i <= NS; i++) { const u = i / NS; if (u < 0.2) { const v = u / 0.2; half.push([lerp(c, y0, v), lerp(wc, ws, v)]); } else { const a = (u - 0.2) / 0.8 * Math.PI / 2; half.push([y0 + (t - y0) * Math.pow(Math.sin(a), 2 / n * 1.0), ws * Math.pow(Math.cos(a), 2 / n)]); } }
      for (const sd of [1, -1]) half.forEach(([y, z]) => { const p = PW(X, y, z * sd); P.push(p.x, p.y, p.z); U.push(X / 7.5, y / 1.6); });
    });
    const h = NB + NS + 2; for (let j = 0; j < XS.length - 1; j++) for (let q = 0; q < 2; q++) for (let i = 0; i < h - 1; i++) { if (i === NB) continue; const a = j * 2 * h + q * h + i, b = a + 1, c = a + 2 * h, d = c + 1; if (q) I.push(a, b, c, b, d, c); else I.push(a, c, b, b, c, d); }
    let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); return crease(g, 40);
  })();
  const FM = new T.MeshStandardMaterial({ map: TX.m, roughnessMap: TX.r, roughness: 1, metalness: 0.05, envMapIntensity: 0.9, side: T.DoubleSide }); mesh(FUS, FM, ROOT); mesh(loft([[7.3, 0.03], [7.36, 0.05]].map(([X, w]) => [...Array(8)].map((_, i) => { const a = i / 8 * TAU; return PW(X, 0.75 + Math.sin(a) * w * 1.6, Math.cos(a) * w); }))), white, ROOT);
  const st = { w: [], n: [], o: [], d: [], m: [] }, me = { ROOT, el: [], fl: [], prop: null };
  /* ---------- Flügel mit Trapezform, Klappen innen ---------- */
  const WI = { X: 3.72, c0: 1.72, c1: 1.02, z0: 0.4, z1: 5.74, h: 0.98, dih: 4.5 }, chord = z => lerp(WI.c0, WI.c1, (z - WI.z0) / (WI.z1 - WI.z0)), lead = z => WI.X + (z - WI.z0) * 0.055;
  const wingPart = (ring, z0, z1, s, tip) => { const at = (z, k, kc) => ring.map(([u, y]) => PW(lead(z) + (kc + (u - kc) * k) * chord(z), WI.h + (z - WI.z0) * Math.sin(WI.dih * DEG) + y * chord(z) * k, s * z)), R = [at(z0, 1, 0.4), at((z0 + z1) / 2, 1, 0.4)]; if (tip) { R.push(at(z1 - 0.2, 1, 0.4)); for (const [d, k] of [[0.12, 0.985], [0.05, 0.93], [0.015, 0.84], [0, 0.7]]) R.push(at(z1 - d, k, 0.45)); } else R.push(at(z1, 1, 0.4)); return loft(R, { deg: 32 }); };
  const full = foilRing(0.15, 0.03, 0, 1), front = foilRing(0.15, 0.03, 0, 0.74), rear = foilRing(0.14, 0.03, 0.75, 1, true);
  const hang = (geo, P, mat) => { const p = group(ROOT, P.toArray()), q = geo.clone(); q.translate(-P.x, -P.y, -P.z); mesh(q, mat || flapM, p); return p; };
  for (const s of [-1, 1]) {
    st.w.push(wingPart(front, WI.z0, 5.35, s), wingPart(full, 5.352, WI.z1, s, true)); const mz = 1.75, y = z => WI.h + (z - WI.z0) * Math.sin(WI.dih * DEG);
    me.fl.push({ g: hang(wingPart(rear, 0.62, 3.0, s), PW(lead(mz) + 0.77 * chord(mz), y(mz) - 0.06, s * mz)), s }); st.w.push(wingPart(rear, 3.04, 5.33, s));
    // Stützschwimmer
    const z = 4.35, fy = y(z) - 0.62, el = (X, w, h, dy) => [...Array(16)].map((_, i) => { const a = i / 16 * TAU; return PW(X, fy + (dy || 0) + Math.sin(a) * h, s * z + Math.cos(a) * w); }); st.w.push(loft([el(3.45, 0.02, 0.03, 0.06), el(3.6, 0.1, 0.1, 0.03), el(4.0, 0.16, 0.17), el(4.5, 0.15, 0.16), el(5.0, 0.07, 0.09, 0.04), el(5.25, 0.01, 0.02, 0.08)])); st.o.push(loft([el(4.2, 0.163, 0.174), el(4.32, 0.163, 0.174)]));
    st.w.push(loft([[0, 0.09], [1, 0.12]].map(([v, h]) => foilRing(0.2, 0, 0, 1).map(([u, q]) => PW(4.05 + u * 0.55, lerp(fy + 0.12, y(z) - 0.02, v), s * z + q * 0.55)))));
  }
  st.o.push(...[-1, 1].map(s => wingPart(foilRing(0.153, 0.031, 0, 0.74), 5.0, 5.3, s)));
  /* ---------- Triebwerk auf dem Stiel, dahinter der Propeller ---------- */
  const EH = 2.0, ell = (X, w, h, dy) => [...Array(28)].map((_, i) => { const a = i / 28 * TAU, c = Math.cos(a), q = Math.sin(a); return PW(X, EH + (dy || 0) + Math.sign(q) * Math.abs(q) ** 0.9 * h, Math.sign(c) * Math.abs(c) ** 0.9 * w); });
  st.w.push(loft([ell(3.86, 0.12, 0.12, 0.02), ell(3.9, 0.22, 0.22, 0.02), ell(4.02, 0.3, 0.3, 0.02), ell(4.25, 0.35, 0.34), ell(4.7, 0.36, 0.34), ell(5.05, 0.31, 0.3), ell(5.24, 0.24, 0.23), ell(5.28, 0.16, 0.16)])); st.d.push(loft([ell(5.281, 0.2, 0.2), ell(5.3, 0.2, 0.2)]));
  { const p = PW(3.93, EH + 0.05, -0.17), c = new T.CylinderGeometry(0.13, 0.13, 0.05, 24); c.rotateZ(Math.PI / 2); c.rotateY(-0.55); c.translate(p.x, p.y, p.z); st.d.push(c); }
  st.w.push(loft([[1.12, 4.0, 1.05, 0.13], [1.4, 4.05, 0.98, 0.115], [1.75, 4.12, 0.9, 0.12]].map(([h, X, c, t]) => foilRing(t * 1.4, 0, 0, 1).map(([u, q]) => PW(X + u * c, h, q * c)))));
  for (const s of [-1, 1]) { st.m.push(bar(PW(4.95, 1.75, s * 0.22), PW(5.0, 1.05, s * 0.36), 0.022)); st.m.push(tubeAt([PW(4.75, 1.72, s * 0.24), PW(4.95, 1.62, s * 0.27), PW(5.12, 1.6, s * 0.28)], 0.04)); }
  { const R = 0.915, pr = group(ROOT, PW(5.36, EH, 0).toArray()), sp = group(pr), blade = loft([[0.1, 0.1, 58], [0.3, 0.15, 42], [0.55, 0.16, 30], [0.78, 0.13, 23], [0.88, 0.09, 20], [R, 0.04, 19]].map(([r, c, tw]) => { const a = tw * DEG; return [...Array(10)].map((_, i) => { const t = i / 10 * TAU, x = Math.cos(t) * c / 2, y = Math.sin(t) * c * 0.08; return V(x * Math.sin(a) + y * Math.cos(a), r, x * Math.cos(a) - y * Math.sin(a)); }); }));
    for (let i = 0; i < 2; i++) mesh(blade, dark, sp, null, [i * Math.PI, 0, 0]); const c = new T.LatheGeometry([[0, 0.24], [0.06, 0.2], [0.1, 0.1], [0.115, 0], [0.115, -0.08], [0, -0.08]].map(p => new T.Vector2(...p)), 24); c.rotateZ(Math.PI / 2); mesh(c, metal, sp); me.prop = { sp, R, at: pr.position.clone() }; }
  /* ---------- Leitwerk: gepfeilte Flosse, Höhenleitwerk auf halber Höhe ---------- */
  const LE = h => 5.95 + (h - 0.8) * 0.56, TE = h => 7.0 + (h - 0.8) * 0.36, fin = (r, h, k) => r.map(([u, y]) => { const c = TE(h) - LE(h); return PW(LE(h) + (0.45 + (u - 0.45) * (k || 1)) * c, h, y * c * (k || 1)); }), HS = [[0.84], [1.4], [2.0], [2.38], [2.43, 0.95], [2.45, 0.8]];
  st.w.push(loft(HS.map(([h, k]) => fin(foilRing(0.11, 0, 0, 0.66), h, k)), { deg: 30 })); st.n.push(loft(HS.map(([h, k]) => fin(foilRing(0.105, 0, 0.68, 1, true), Math.max(0.95, h), k)), { deg: 30 })); st.o.push(loft([[2.14], [2.3]].map(([h]) => fin(foilRing(0.114, 0, 0, 0.66), h)), { deg: 30 }));
  const TH_ = 1.72, tl = z => 6.32 + z * 0.12, tc = z => lerp(0.92, 0.66, z / 1.55), tailPart = (ring, s, tip) => { const at = (z, k) => ring.map(([u, y]) => PW(tl(z) + (0.45 + (u - 0.45) * (k || 1)) * tc(z), TH_ + y * tc(z) * (k || 1), s * z)); return loft(tip ? [at(0.02), at(1.4), at(1.5, 0.96), at(1.55, 0.8)] : [at(0.02), at(1.55)], { deg: 30 }); };
  for (const s of [-1, 1]) { st.w.push(tailPart(foilRing(0.11, 0, 0, 0.58), s, true)); me.el.push(hang(tailPart(foilRing(0.105, 0, 0.6, 1, true), s, true), PW(tl(0.8) + 0.61 * tc(0.8), TH_, 0))); }
  for (const [k, m] of [['w', white], ['n', navy], ['o', org], ['d', dark], ['m', metal]]) if (st[k].length) mesh(mergeG(st[k]), m, ROOT);
  me.pose = (flap, de) => { me.fl.forEach(q => { q.g.rotation.set(0, 0, 0); q.g.rotateOnAxis(V(-0.055 * 0, Math.sin(WI.dih * DEG) * q.s, Math.cos(WI.dih * DEG)).normalize(), flap * DEG); }); me.el.forEach(e => { e.rotation.z = -de * DEG; }); }; return me;
}
