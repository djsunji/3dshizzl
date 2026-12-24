// Bilder um das Flugzeug: Stromlinien am Bug, Tafel der Abstimmung, Winkel im Flug (wahr und geglaubt), Wegansicht.

/* ---------- Stromlinien am Bug: Längsströmung plus Querströmung um den Rumpf ---------- */
const NOSE = (() => {
  const G = group(ACP), fl = flowTubes(3.4, 1.3), ar = [arrow('#17a34a', 0.05), arrow('#17a34a', 0.05)]; G.add(fl); scene.add(ar[0]); scene.add(ar[1]); const FK = 34, tip = { flow: V(0, 0, 0) }, PIV = PW(2.5, -0.4, 0); let key = ''; fl.material.uniforms.uB.value = 0.5;
  // Eine Stromlinie im Flugzeugsystem: x nach hinten (Station), y hoch, z rechts. Aussen gleichmässig, an der Haut doppelt so schräg.
  function line(y0, z0, a, b) {
    const P = [], A = [], ta = Math.tan(a * DEG), tb = Math.tan(b * DEG), dx = 0.09; let y = y0 - 2.2 * ta, z = z0 + 2.2 * tb;
    for (let x = -2.2; x < 7.2; x += dx) {
      const R = HULL.r(x), yc = x > 0 ? HULL.y(x) : HULL.y(0.06), Y = y - yc, r2 = Math.max(1e-4, Y * Y + z * z), k = R * R / r2, W = [ta, -tb], dot = (W[0] * Y + W[1] * z) / r2; let vy = W[0] * (1 + k) - 2 * k * Y * dot, vz = W[1] * (1 + k) - 2 * k * z * dot;
      y += vy * dx; z += vz * dx; const R2 = HULL.r(x + dx), y2 = x + dx > 0 ? HULL.y(x + dx) : HULL.y(0.06); let Yn = y - y2, rn = Math.hypot(Yn, z) || 1e-3; const r1 = Math.sqrt(Math.max(0, Math.max(rn * rn, 1e-4) + Math.max(0, R2 * R2 - R * R))), rr = Math.max(r1, R2 + 0.07); y = y2 + Yn / rn * rr; z = z / rn * rr;
      P.push(PW(x + dx, y, z)); A.push(vy);
    }
    return { p: P, A };
  }
  const col = new T.Color(), c0 = new T.Color('#2f7de1'), c1 = new T.Color('#ff7a1a');
  function build() {
    const L = []; for (const sd of [-1, 1]) for (let i = 0; i < FK / 2; i++) { const u = (i + 0.5) / (FK / 2), an = lerp(-80, 80, u) * DEG, r = 0.34; L.push(line(HULL.y(0.06) + Math.sin(an) * r, sd * Math.cos(an) * r, NO.a, NO.b)); } for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) L.push(line(-2.2 + i * 0.75, sd * 1.6, NO.a, NO.b));
    tubeGeo(L.map(l => ({ p: l.p, c: '#2f7de1', a: 0.95 })), fl.geometry); const al = fl.geometry.attributes.aL, cc = fl.geometry.attributes.aCol; let at = 0; L.forEach(l => { let d = 0; l.p.forEach((p, j) => { if (j) d += p.distanceTo(l.p[j - 1]); col.copy(c0).lerp(c1, clamp(l.A[j] / 0.3, 0, 1)); for (let s = 0; s < SIDES; s++) { al.array[at] = d / 0.95; cc.array[at * 4] = col.r; cc.array[at * 4 + 1] = col.g; cc.array[at * 4 + 2] = col.b; cc.array[at * 4 + 3] = Math.min(1, j / 8, (l.p.length - j) / 14) * 0.95; at++; } }); }); al.needsUpdate = cc.needsUpdate = true;
  }
  return { G, tip, show(v) { G.visible = v; ar.forEach(a => { a.visible = v; }); }, draw(now) {
    quatOf(NO.a, ACP.quaternion); ACP.position.copy(PIV).sub(PIV.clone().applyQuaternion(ACP.quaternion)); fl.material.uniforms.uT.value = now / 1000; const k = NO.a.toFixed(2) + '|' + NO.b.toFixed(2); if (k !== key) { key = k; build(); } [0, 1, 2].forEach(i => setVane(i, localAoA(NO.a, NO.b, VANE[i].sd)));
    // Wahre Anströmung (waagrecht im Bild), bei Schieben von rechts
    ACP.updateMatrixWorld(true); const c = ACP.localToWorld(PW(0, -0.75, 0)), w = V(-1, 0, -Math.tan(NO.b * DEG)).normalize(); ar[0].set(c.clone().addScaledVector(w, -2.7), w, 1.5); ar[1].visible = false; tip.flow.copy(c).addScaledVector(w, -2.1).add(V(0, 0.15, 0)); tip.wing = c;
  } };
})();

/* ---------- Tafel der Abstimmung: drei Fahnen, Rechner, drei Verbraucher ---------- */
const VOTE = (() => {
  const G = group(scene); G.visible = false; const box = (w, h, x, y, W, H) => { const K = canvasTex(W, H), g = group(G, [x, y, 0]); K.t.encoding = T.sRGBEncoding; mesh(new T.BoxGeometry(w + 0.12, h + 0.12, 0.24), mStd('#2a3342', { roughness: 0.55, metalness: 0.2 }), g, [0, 0, -0.14]); mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: K.t, toneMapped: false }), g); return { g, K, key: '' }; };
  const X = [-2.75, 0, 2.75], P = X.map(x => box(2.4, 2.4, x, 2.35, 480, 480)), CO = box(5.2, 1.25, 0, -0.45, 1040, 250), OUT = X.map(x => box(2.4, 1.2, x, -2.75, 480, 240)), needle = [];
  P.forEach((p, i) => { const t = group(p.g, [0.35, 0.12, 0.1]); const m = mesh(bladeGeo(0.95), new T.MeshStandardMaterial({ color: lin(SRC[i].c), roughness: 0.4, metalness: 0.2, side: T.DoubleSide, emissive: lin(SRC[i].c), emissiveIntensity: 0.35 }), t); m.rotation.x = 0; mesh(new T.CylinderGeometry(0.17, 0.19, 0.2, 32), mStd('#c3cad3', { metalness: 0.7, roughness: 0.3 }), t, [0, 0, 0.05], [Math.PI / 2, 0, 0]); mesh(new T.BoxGeometry(1.05, 0.07, 0.07), mStd(SRC[i].c, { emissive: lin(SRC[i].c), emissiveIntensity: 0.6 }), t, [-0.6, 0, 0.12]); const tr = group(p.g, [0.35, 0.12, 0.03]); mesh(new T.BoxGeometry(1.35, 0.035, 0.02), new T.MeshBasicMaterial({ color: '#42e283' }), tr, [-0.7, 0, 0]); needle.push({ t, tr }); });
  const wires = flowTubes(5, 1.1); G.add(wires); let wk = '';
  const pnl = (K, bg, bar) => { const g = K.g, w = K.c.width, h = K.c.height; g.fillStyle = bg; g.fillRect(0, 0, w, h); if (bar) { g.fillStyle = bar; g.fillRect(0, 0, w, 14); } g.textBaseline = 'middle'; g.textAlign = 'center'; return g; };
  const txt = (g, t, x, y, px, c, w, mw) => { g.font = `${w || 800} ${px}px ${FONT}`; g.fillStyle = c; g.fillText(t, x, y, mw); };
  const D = { one: [0], two: [0, 1], three: [0, 1, 2] }, api = { G, res: null, use: null };
  // Übung: nur die drei Werte, dazu Längsneigung und Bahn; der wahre Winkel erscheint erst nach der Antwort
  function quiz(dt) {
    const q = VO.quiz, p = q.p; wires.visible = false; OUT.forEach(o => { o.g.visible = false; }); CO.g.position.y = -0.75;
    P.forEach((b, i) => { b.g.visible = true; b.g.position.x = X[i]; VO.w[i] += (p.v[i] - VO.w[i]) * (1 - Math.exp(-dt / 0.18)); needle[i].t.rotation.z = -VO.w[i] * DEG; needle[i].tr.visible = q.shown; needle[i].tr.rotation.z = -p.a * DEG; const bad = q.shown && Math.abs(p.v[i] - p.a) > 1.5, k = ['q', p.v[i], q.shown].join(); if (b.key === k) return; b.key = k; const g = pnl(b.K, '#0a0f18', SRC[i].c); txt(g, SRC[i].n, 240, 52, 38, '#ffffff', 700); txt(g, d1(p.v[i]), 240, 392, 82, !q.shown ? '#ffffff' : bad ? '#ff6b6b' : '#42e283'); b.K.t.needsUpdate = true; });
    const k = ['q', p.pitch, p.path, q.shown].join('|'); if (CO.key === k) return; CO.key = k; const g = pnl(CO.K, '#0a0f18', '#2b7cf0'); [['Pitch', p.pitch, 180], ['Flight path', p.path, 520], ['Angle of attack', q.shown ? p.a : null, 860]].forEach(([n, v, x]) => { txt(g, n, x, 70, 36, '#b9c7da', 700); txt(g, v === null ? '?' : d1(v), x, 160, 84, n[0] === 'A' ? '#42e283' : '#ffffff'); }); CO.K.t.needsUpdate = true;
  }
  api.draw = (now, dt) => {
    if (VO.quiz) return quiz(dt); CO.g.position.y = -0.45; OUT.forEach(o => { o.g.visible = true; }); wires.visible = true; const on = D[VO.des], v = [0, 1, 2].map(i => readVane(VO.f[i], VO.a, VO.mem[i])); v.forEach((x, i) => { VO.w[i] += (x - VO.w[i]) * (1 - Math.exp(-dt / 0.18)); }); const R = vote(VO.des, v), out = R.out; api.res = R; api.v = v; api.on = on;
    P.forEach((p, i) => {
      p.g.visible = on.includes(i); const pos = VO.des === 'one' ? 0 : VO.des === 'two' ? [-1.5, 1.5, 0][i] : X[i]; p.g.position.x = pos; needle[i].t.rotation.z = -VO.w[i] * DEG; needle[i].tr.visible = true; needle[i].tr.rotation.z = -VO.a * DEG; const rej = R.rej.includes(i), k = [d1(v[i]), VO.f[i], rej].join(); if (p.key === k) return; p.key = k;
      const g = pnl(p.K, '#0a0f18', SRC[i].c); txt(g, SRC[i].n, 240, 52, 38, '#ffffff', 700); txt(g, d1(v[i]), 240, 392, 82, rej ? '#ff6b6b' : '#ffffff'); txt(g, rej ? 'Voted out' : VO.f[i] === 'ok' ? ' ' : FAULT[VO.f[i]], 240, 452, 32, rej ? '#ff6b6b' : '#ffc233', 700); p.K.t.needsUpdate = true;
    });
    { const wrong = out !== null && Math.abs(out - VO.a) > 1.5, k = [VO.des, out === null ? 'x' : d1(out), R.rej.join(), wrong].join('|'); if (CO.key !== k) { CO.key = k; const g = pnl(CO.K, '#0a0f18', wrong ? '#e0364b' : out === null ? '#f2a516' : '#16a34a'); txt(g, { one: 'Takes the only value', two: 'Compares two values', three: 'Takes the middle value' }[VO.des], 520, 62, 40, '#b9c7da', 700); txt(g, out === null ? 'AOA DISAGREE' : d1(out), 520, 155, out === null ? 78 : 104, out === null ? '#ffc233' : wrong ? '#ff6b6b' : '#42e283'); if (out === null) txt(g, 'Function switched off', 520, 218, 32, '#ffc233', 700); else if (wrong) txt(g, 'Wrong, and nobody notices', 520, 222, 32, '#ff6b6b', 700); CO.K.t.needsUpdate = true; } }
    // Verbraucher: Warnung bei 10°, Schutz oder Trimmung bei 11°. Falscher Alarm oder stumm, je nach wahrem Winkel
    const use = [['Stall warning', 10], [VO.des === 'three' ? 'Alpha protection' : 'Nose-down trim', 11], ['Speed correction', null]].map(([n, lim]) => { if (lim === null) return out === null || Math.abs(out - VO.a) > 1.5 ? [n, out === null ? 'Uncorrected' : 'IAS wrong', 2] : [n, 'Correct', 0]; const act = out !== null && out > lim, need = VO.a > lim; return out === null ? [n, 'Off', 2] : act && !need ? [n, 'False alarm', 1] : !act && need ? [n, 'Silent', 1] : act ? [n, 'Active', 3] : [n, 'Quiet', 0]; }); api.use = use;
    OUT.forEach((o, i) => { const k = use[i].join(); if (o.key === k) return; o.key = k; const c = ['#16a34a', '#e0364b', '#f2a516', '#2b7cf0'][use[i][2]], g = pnl(o.K, '#0a0f18', c); txt(g, use[i][0], 240, 76, 38, '#c4d0e0', 700, 450); txt(g, use[i][1], 240, 160, 62, ['#42e283', '#ff6b6b', '#ffc233', '#8fc1ff'][use[i][2]], 800, 450); o.K.t.needsUpdate = true; });
    wires.material.uniforms.uT.value = now / 1000; const k = [VO.des, R.rej.join(), out === null, use.map(u => u[2]).join()].join('|'); if (k === wk) return; wk = k; const L = [], cv_ = (a, b) => new T.CubicBezierCurve3(a, V(a.x, (a.y + b.y) / 2, 0), V(b.x, (a.y + b.y) / 2, 0), b).getPoints(20);
    on.forEach(i => { const x = P[i].g.position.x, r = R.rej.includes(i); L.push({ p: cv_(V(x, 1.08, 0), V(x * 0.62, 0.28, 0)), c: r ? '#e0364b' : SRC[i].c, a: r ? 0.35 : 1 }); }); if (out !== null) OUT.forEach((o, i) => L.push({ p: cv_(V(X[i] * 0.62, -1.16, 0), V(X[i], -2.02, 0)), c: ['#16a34a', '#e0364b', '#f2a516', '#2b7cf0'][use[i][2]], a: 1 }));
    tubeGeo(L, wires.geometry); const al = wires.geometry.attributes.aL; let at = 0; L.forEach(l => { let d = 0; l.p.forEach((p, j) => { if (j) d += p.distanceTo(l.p[j - 1]); for (let s = 0; s < SIDES; s++) al.array[at++] = d / 0.6; }); }); al.needsUpdate = true;
  };
  api.tip = i => P[i].g.position.clone().add(V(0, 1.35, 0.1)); return api;
})();

/* ---------- Winkel im Flug: Rumpfachse, wahre Anströmung, geglaubte Anströmung (Winkel dreifach gezeichnet) ---------- */
const ANGX = 3, SC = { ok: '#19b35b', up: '#ffb020', warn: '#ff3b47' };
const AERO = (() => {
  const w = tubes(3.4), mk = () => { const m = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ transparent: true, opacity: 0.3, side: T.DoubleSide, depthWrite: false })); m.frustumCulled = false; scene.add(m); return m; }, f1 = mk(), f2 = mk(); scene.add(w); const tip = { nose: V(0, 0, 0), real: V(0, 0, 0), bel: V(0, 0, 0) };
  return { tip, on: false, show(v) { this.on = v; w.visible = f1.visible = f2.visible = v; }, draw(s, r1) {
    const F = V(1, 0, 0).applyQuaternion(ACP.quaternion), U = V(0, 1, 0).applyQuaternion(ACP.quaternion), at = (a, r) => F.clone().multiplyScalar(Math.cos(a * DEG) * r).addScaledVector(U, -Math.sin(a * DEG) * r), A = clamp(s.a * ANGX, -60, 85), B = s.am === null ? null : clamp(s.am * ANGX, -60, 85), wrong = B !== null && Math.abs(s.am - s.a) > 0.8, col = s.a > s.as ? SC.warn : SC.ok, arc = (a, r) => [...Array(17)].map((_, i) => at(a * i / 16, r)), r0 = r1 * 0.55, L = [{ p: seg(at(0, r0), at(0, r1), 14), c: '#ffffff', a: 0.95, dash: 8 }, { p: seg(at(A, 3), at(A, r1), 14), c: col, a: 1 }, { p: arc(A, r1 * 0.86), c: col, a: 1 }];
    if (wrong) L.push({ p: seg(at(B, 3), at(B, r1), 24), c: '#ff7a1a', a: 1, dash: 14 }, { p: arc(B, r1 * 0.72), c: '#ff7a1a', a: 1 }); tubeGeo(L, w.geometry); const fan = (m, a, r, c) => { const p = arc(a, r), Q = []; for (let i = 0; i < 16; i++) Q.push(0, 0, 0, p[i].x, p[i].y, p[i].z, p[i + 1].x, p[i + 1].y, p[i + 1].z); m.geometry.setAttribute('position', new T.Float32BufferAttribute(Q, 3)); m.material.color.set(c); }; fan(f1, A, r1 * 0.86, col); f2.visible = f1.visible && wrong; if (wrong) fan(f2, B, r1 * 0.72, '#ff7a1a');
    tip.nose.copy(at(0, r1 * 1.03)); tip.real.copy(at(A, r1 * 1.05)); tip.bel.copy(at(B || 0, r1 * 1.05)); tip.wrong = wrong; } };
})();

/* ---------- Wegansicht: der ganze Flug von der Seite, Höhen dreifach ---------- */
const PATH = (() => {
  const G = group(scene), rib = tubes(4.8), aux = tubes(1.8); G.add(rib, aux); G.visible = false; const c = V(0, 3000, 0), m4 = new T.Matrix4(), q = new T.Quaternion(), sc = V(1, 1, 1), col = new T.Color(), HX = 3; let dist = 3000, t0 = -1e9, GHx = null;
  const end = [V(0, 0, 0), V(0, 0, 0)], start = V(0, 0, 0), stCol = h => h.w ? SC.warn : h.d ? SC.up : SC.ok, pt = h => V(h.p[0], h.p[1] * HX, 0);
  const o = { G, end, start, get dist() { return dist; }, dirty() { t0 = -1e9; }, show(v) { G.visible = v; Object.values(GH).forEach(g => { g.visible = false; }); }, draw(now, dt) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; SIMS.forEach(s => s.hist.forEach(h => { const p = pt(h); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); })); if (x1 < x0) return 1; const th = Math.tan(camera.fov * DEG / 2), w = Math.max(x1 - x0, 1400), h = Math.max(y1 - y0, 500), d = Math.max(w * (isPhone() ? 0.78 : 0.86) / (th * camera.aspect), h * 1.15 / th), k = dt ? 1 - Math.exp(-dt / 0.4) : 1; c.x += ((x0 + x1) / 2 - c.x) * k; c.y += ((y0 + y1) / 2 - c.y) * k; const d1_ = dist; dist += (d - dist) * k; G.position.set(-c.x, -c.y, 0);
    if (now - t0 > 160) {
      t0 = now; const L = [], A = [], gh = ghostOf(SIMS[0].C.ac); if (GHx !== gh) { if (GHx) GHx.visible = false; G.add(gh); GHx = gh; } gh.visible = true; let n = 0; const size = dist * th * 2 * camera.aspect * (isPhone() ? 0.1 : 0.068) / gh.userData.span, put = (h, cc) => { if (n >= GHOST_N) return; quatOf(clamp(h.th, -60, 60), q); m4.compose(pt(h), q, sc.setScalar(size)); gh.setMatrixAt(n, m4); gh.setColorAt(n, col.copy(lin(cc))); n++; };
      SIMS.forEach((s, i) => { const H = s.hist; if (H.length < 2) return; let run = [], cc = ''; H.forEach(h => { const cj = SIMS.length > 1 ? TCOL[i] : stCol(h), p = pt(h); if (cj !== cc && run.length) { run.push(p); L.push({ p: run, c: cc, a: 0.95 }); run = []; } cc = cj; run.push(p); }); if (run.length > 1) L.push({ p: run, c: cc, a: 0.95 }); const N = SIMS.length > 1 ? 5 : 8, last = H[H.length - 1], gap = Math.max(3, (last.t - H[0].t) / N); let nx = 0; H.forEach(h => { if (h.t >= nx && last.t - h.t > gap * 0.6) { put(h, SIMS.length > 1 ? TCOL[i] : stCol(h)); nx = h.t + gap; } }); put(last, SIMS.length > 1 ? TCOL[i] : stCol(last)); end[i].copy(pt(last)).sub(c).add(V(0, size * 9, 0)); });
      const a = pt(SIMS[0].hist[0]); A.push({ p: seg(V(x0 - w * 0.05, a.y, 0), V(x1 + w * 0.05, a.y, 0), 20), c: '#ffffff', a: 0.8, dash: 44 }); start.copy(a).sub(c); gh.count = n; gh.instanceMatrix.needsUpdate = true; if (gh.instanceColor) gh.instanceColor.needsUpdate = true; tubeGeo(L, rib.geometry); tubeGeo(A, aux.geometry);
    } return dist / d1_;
  } }; return o;
})();
