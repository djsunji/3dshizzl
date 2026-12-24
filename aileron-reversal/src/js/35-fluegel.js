// Prüfflügel im Windkanal: halber Flügel, aussen an einer Scheibe eingespannt, mit durchsichtiger Haut, Drehrohr, Rippen und Querruder.
// Das Netz wird in jedem Bild aus Biegung und Verdrehung neu gerechnet. Rohr und Rippen zeigen die Verdrehung, der Zeiger an der Spitze misst sie.
const TUN = group(scene, [0, 2.9, 0]); TUN.visible = false;
const TM = { ring: mStd('#1f4f8f', { metalness: 0.25, roughness: 0.45, side: T.DoubleSide }), in: mStd('#c8d1db', { roughness: 0.6, side: T.DoubleSide }), post: mStd('#3a4653', { metalness: 0.7, roughness: 0.35 }) };
const TX = 2, TB = 1.4, Z0 = -2.35, NP = 18, TN = { kt: 110, ail: 0, al: 0, r: null, tw: 0, div: false, key: '', t: 0 };       // TX: Verdrehung doppelt gezeichnet, TB: Biegung
const TWG = group(TUN, [0.38, 0, Z0]); TWG.updateWorldMatrix(true, false);                                 // Wurzel des Flügels; die Spitze zeigt nach +z
const hT = x => 5 * 0.13 * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4);
const WMAT = {
  skin: new T.MeshPhysicalMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.3, metalness: 0.05, transparent: true, opacity: 0.5, side: T.DoubleSide, depthWrite: false, envMapIntensity: 0.9, clearcoat: 0.6 }),
  ail: mStd('#f2a516', { roughness: 0.4, side: T.DoubleSide }), rib: mStd('#8b97a5', { roughness: 0.5, metalness: 0.4, side: T.DoubleSide }), tube: new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.3 }), pin: mStd('#d6246e', { roughness: 0.4 }),
};
// Verlauf längs der Spannweite: Werte der 40 Streifen, 0 an der Wurzel
const along = (a, s) => { const u = clamp(s / R.T0.b * R.N, 0, R.N), i = Math.floor(u - 0.5), f = u - 0.5 - i, g = j => j < 0 ? 0 : a[Math.min(j, R.N - 1)]; return i < 0 ? g(0) * u * 2 : lerp(g(i), g(i + 1), f); };
const ND = { w: new Float32Array(R.N), th: new Float32Array(R.N) };
// Punkt im Flügel: s Spannweite, x Anteil der Tiefe, h Höhe über der Sehne (m), mit Verformung; ghost: starr
function wingAt(s, x, h, ghost) {
  const tn = Math.tan(S.sw * DEG), a = TN.al * DEG + (ghost ? 0 : along(ND.th, s) * TX), w = ghost ? 0 : along(ND.w, s) * TB, X = -(x - S.ea), c = Math.cos(a), q = Math.sin(a);
  return [-S.ea - s * tn + X * c - h * q, w + X * q + h * c, s];
}
const hinge = (x, h) => { const xh = 1 - S.E, d = TN.ail * DEG, u = x - xh; return [xh + u * Math.cos(d), -u * Math.sin(d) + h * Math.cos(d)]; };
// Flächenstück s0 … s1, Tiefe x0 … x1, mit Deckeln; ail: dreht um das Scharnier
function patch(s0, s1, x0, x1, ail, mat, nz) {
  const loop = []; for (let i = NP; i >= 0; i--) loop.push([(1 - Math.cos(i / NP * Math.PI)) / 2, 1]); for (let i = ail || x0 > 0 ? 0 : 1; i <= NP; i++) loop.push([(1 - Math.cos(i / NP * Math.PI)) / 2, -1]);
  const n = loop.length, m = nz + 1, I = [], cnt = n * m + 2 * n, pos = new Float32Array(cnt * 3), col = new Float32Array(cnt * 3).fill(1);
  for (let i = 0; i < m - 1; i++) for (let k = 0; k < n - 1; k++) { const o = i * n + k; I.push(o, o + 1, o + n, o + 1, o + n + 1, o + n); } for (let i = 0; i < m - 1; i++) { const o = i * n, e = o + n - 1; I.push(e, o, e + n, o, o + n, e + n); }
  for (const [b, f] of [[n * m, 0], [n * m + n, 1]]) for (let k = 1; k < n - 1; k++) f ? I.push(b, b + k, b + k + 1) : I.push(b, b + k + 1, b + k);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setIndex(I); const me = mesh(g, mat, TWG); me.frustumCulled = false; me.castShadow = true;
  me.upd = () => {
    const put = (i, s, l) => { let x = lerp(x0, x1, l[0]), h = l[1] * hT(x); if (ail) { const q = hinge(x, h); x = q[0]; h = q[1]; } const p = wingAt(s, x, h); pos[i * 3] = p[0]; pos[i * 3 + 1] = p[1]; pos[i * 3 + 2] = p[2]; if (!ail) { const t = S.tint ? along(ND.th, s) / DEG : 0, k = clamp(Math.abs(t) / 4.5, 0, 1); col[i * 3] = t < 0 ? lerp(0.86, 0.95, k) : lerp(0.86, 0.06, k); col[i * 3 + 1] = lerp(0.9, t < 0 ? 0.06 : 0.3, k); col[i * 3 + 2] = lerp(0.95, t < 0 ? 0.05 : 1, k); } };
    for (let i = 0; i < m; i++) for (let k = 0; k < n; k++) put(i * n + k, lerp(s0, s1, i / nz), loop[k]); for (let k = 0; k < n; k++) { put(n * m + k, s0, loop[k]); put(n * m + n + k, s1, loop[k]); }
    g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; g.computeVertexNormals();
  };
  return me;
}
// Drehrohr mit Längsstreifen: gerade Streifen werden zu Schrauben, wenn sich das Rohr verdreht
const TUBE = (() => { const nr = 24, ns = 44, pos = new Float32Array((nr + 1) * (ns + 1) * 3), col = new Float32Array(pos.length), I = []; for (let i = 0; i <= ns; i++) for (let k = 0; k <= nr; k++) { const o = (i * (nr + 1) + k) * 3, w = k % 8 < 2; col[o] = w ? 1 : 0.24; col[o + 1] = w ? 1 : 0.1; col[o + 2] = w ? 1 : 0.42; if (i < ns && k < nr) { const a = i * (nr + 1) + k; I.push(a, a + nr + 1, a + 1, a + 1, a + nr + 1, a + nr + 2); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setIndex(I); WMAT.tube.side = T.DoubleSide; const me = mesh(g, WMAT.tube, TWG); me.frustumCulled = false; me.castShadow = true;
  me.upd = () => { for (let i = 0; i <= ns; i++) { const s = i / ns * (R.T0.b + 0.1) - 0.05, r = 0.052 * (1 - 0.3 * i / ns); for (let k = 0; k <= nr; k++) { const a = k / nr * TAU + Math.PI / 2, p = wingAt(Math.max(0, s), S.ea - Math.cos(a) * r, Math.sin(a) * r), o = (i * (nr + 1) + k) * 3; pos[o] = p[0]; pos[o + 1] = p[1]; pos[o + 2] = p[2] + Math.min(0, s); } } g.attributes.position.needsUpdate = true; g.computeVertexNormals(); }; return me; })();
let WP = [], RIBS = [], wkey = '';
const GHOST = new T.LineSegments(new T.BufferGeometry(), new T.LineBasicMaterial({ color: 0x0b2350, transparent: true, opacity: 0.75 })); TWG.add(GHOST); GHOST.frustumCulled = false;
function buildWing() {
  const k = [S.E, S.pos].join(); if (wkey === k) return; wkey = k; for (const o of WP.concat(RIBS)) { TWG.remove(o); o.geometry.dispose(); }
  const [a, b] = R.POS[S.pos], h = 1 - S.E, B = R.T0.b; WP = [patch(0, a, 0, 1, false, WMAT.skin, 12), patch(a, b, 0, h - 0.004, false, WMAT.skin, 12), patch(b, B, 0, 1, false, WMAT.skin, 4), patch(a + 0.012, b - 0.012, h + 0.004, 1, true, WMAT.ail, 12)]; WP.forEach(o => { o.renderOrder = o.material === WMAT.skin ? 4 : 1; });
  RIBS = []; for (let i = 0; i <= 10; i++) { const s = i / 10 * (B - 0.02) + 0.01, x1 = s > a && s < b ? h - 0.02 : 0.97, r = patch(s, s + 0.012, 0.02, x1, false, WMAT.rib, 1); RIBS.push(r); }
}
/* Einspannung: runde Scheibe mit Bock */
{
  const d = mesh(new T.CylinderGeometry(0.95, 0.95, 0.08, 64), mStd('#e7ecf2', { roughness: 0.35, metalness: 0.2 }), TUN, [0, 0, Z0 - 0.06], [Math.PI / 2, 0, 0]); d.receiveShadow = d.castShadow = true;
  const e = mesh(new T.TorusGeometry(0.95, 0.03, 12, 72), TM.ring, TUN, [0, 0, Z0 - 0.02]); e.castShadow = true; const p = mesh(new T.BoxGeometry(0.42, 2.9, 0.3), TM.post, TUN, [0, -1.45, Z0 - 0.26]); p.castShadow = true; mesh(new T.CylinderGeometry(0.32, 0.4, 0.55, 32), mStd('#1d6fe0', { roughness: 0.4 }), TUN, [0, 0, Z0 - 0.36], [Math.PI / 2, 0, 0]).castShadow = true; mesh(new T.BoxGeometry(1.1, 0.14, 0.8), TM.post, TUN, [0, -2.82, Z0 - 0.26]).castShadow = true;
}
/* Zeiger an der Spitze: Skala fest im Raum, Nadel an der Sehne */
const DIAL = group(TWG), NEED = group(TWG);
{
  const g = [], tick = (a, r0, r1) => { for (const s of [0, Math.PI]) g.push(V(Math.cos(a + s) * r0, Math.sin(a + s) * r0, 0), V(Math.cos(a + s) * r1, Math.sin(a + s) * r1, 0)); }; for (let i = -12; i <= 12; i++) tick(i * 2 * DEG, 0.68, i % 6 === 0 ? 0.8 : 0.73);
  DIAL.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(g), new T.LineBasicMaterial({ color: 0x0b2350 }))); const arc = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, side: T.DoubleSide, depthWrite: false }); for (const s of [0, Math.PI]) DIAL.add(new T.Mesh(new T.RingGeometry(0.66, 0.82, 32, 1, s - 0.44, 0.88), arc));
  mesh(new T.BoxGeometry(1.52, 0.014, 0.014), WMAT.pin, NEED); mesh(new T.SphereGeometry(0.03, 16, 12), WMAT.pin, NEED);
}
/* Pfeile: Auftrieb durch das Querruder, Verlust durch die Verdrehung, Auftrieb durch den Anstellwinkel, Drehmoment und Rollmoment */
const TA = { ail: arrow(CC.ail, 0.034), bad: arrow(CC.bad, 0.034), lift: arrow(CC.lift, 0.034), pitch: turnArrow(CC.bad, 0.62, 0.02, 'z'), pitchU: turnArrow(CC.lift, 0.62, 0.02, 'z'), roll: turnArrow(CC.net, 1.5, 0.035, 'x'), rollB: turnArrow(CC.bad, 1.5, 0.035, 'x') }; for (const k in TA) TWG.add(TA[k]);
/* Luft: kurze Striche ziehen am Flügel vorbei, folgen Auf- und Abwind; hinter abgerissener Strömung rot und wirr */
const AIR = (() => {
  const n = LOW ? 240 : 420, P = new Float32Array(n * 6), C = new Float32Array(n * 6), it = []; for (let i = 0; i < n; i++) it.push({ x: rnd() * 8 - 4, y: (rnd() - 0.5) * 1.7, s: rnd() * 4.6 - 0.1, p: rnd() * 9 });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); const m = new T.LineSegments(g, new T.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.6, depthWrite: false })); m.frustumCulled = false; TWG.add(m); let cl = [], sep = [];
  const yOf = (q, x) => { const xl = -q.s * Math.tan(S.sw * DEG), u = (xl - x), c = q.s > R.T0.b ? 0 : along(cl, q.s), up = u < 0 ? 0.05 * c * Math.exp(u * 1.6) : 0.05 * c - 0.13 * c * (1 - Math.exp(-u * 0.9)), k = Math.exp(-Math.abs(q.y) * 1.3), w = q.s > R.T0.b ? 0 : along(ND.w, q.s) * TB, th = q.s <= R.T0.b && u > -0.3 && u < 1.6 ? hT(clamp(u, 0, 1)) * 1.3 + 0.015 : 0.01; return q.y + up * k * 1.6 + w * k * smooth(u, -2, 0.2) + Math.sign(q.y) * th * Math.exp(-Math.abs(q.y) * 3) - (q.s < R.T0.b ? Math.sin(TN.al * DEG) * clamp(u - S.ea, -0.4, 0.7) * k * 0.9 : 0); };
  return { m, step(dt, CL, SEP) { cl = CL; sep = SEP; m.visible = S.air; if (!S.air) return; const v = TN.kt / 160 * 5.2, L = 0.10 + TN.kt / 160 * 0.32, dk = isDark();
    for (let i = 0; i < n; i++) { const q = it[i]; q.x -= v * dt; if (q.x < (q.st ? -2.6 : -4)) { q.x += 8; q.s = rnd() * 4.6 - 0.1; if (sep && Math.max(...sep) > 0.3 && i % 2) { q.x = 0.6 - 3 * rnd() * (q.st ? 0 : 1);  q.s = lerp(R.POS[S.pos][0], R.POS[S.pos][1], rnd()); q.y = 0.02 + rnd() * 0.28; q.st = 1; } else if (q.st) { q.st = 0; q.y = (rnd() - 0.5) * 1.7; } } const u = -q.s * Math.tan(S.sw * DEG) - q.x, r = sep && q.s > 0 && q.s < R.T0.b && q.y > -0.05 && q.y < 0.5 ? along(sep, q.s) * smooth(u, 0.25, 0.7) : 0, j = r > 0.3 ? Math.sin(TN.t * 21 + q.p * 7 + u * 9) * 0.13 * r : 0, z = q.s, o = i * 6; P[o] = q.x; P[o + 1] = yOf(q, q.x) + j; P[o + 2] = z; P[o + 3] = q.x + L * (1 - 0.6 * r); P[o + 4] = yOf(q, q.x + L) + j * -0.6; P[o + 5] = z + j * 0.5; const f = r > 0.3 ? [1, 0.06, 0.02] : dk ? [0.55, 0.8, 1] : [0.03, 0.16, 0.45]; for (let k = 0; k < 6; k++) C[o + k] = f[k % 3]; }
    g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; } };
})();
const vMax = () => Math.min(200, 0.965 * R.testVd(S));
function solveTun() {                                                  // Gleichgewicht am Prüfflügel für den gezeigten (weich nachgeführten) Zustand
  const lim = vMax(); TN.div = S.kt > lim + 0.5; const v = Math.min(TN.kt, lim), key = [v.toFixed(2), TN.ail.toFixed(2), TN.al.toFixed(2), S.k, S.E, S.sw, S.ea, S.pos, S.stall].join(); if (key === TN.key) return; TN.key = key;
  const W = R.test(S); TN.r = R.clamped(W, Math.max(1, v), { ail: TN.ail * DEG, al: TN.al * DEG }); TN.d = Math.abs(TN.ail) > 0.2 ? R.clamped(W, Math.max(1, v), { ail: TN.ail * DEG }) : null; TN.st = S.stall ? R.stall({ al: TN.al, ail: TN.ail, kt: v, k: S.k, E: S.E, sw: S.sw, ea: S.ea, pos: S.pos }) : null;
  const q = R.q(Math.max(8, v)), soft = S.stall ? 0.25 : 1; { const W1 = Math.abs(TN.r.w[R.N - 1]); TN.wk = W1 > 1e-4 ? 0.36 * Math.tanh(W1 / 0.36) / W1 : 1; } for (let i = 0; i < R.N; i++) { ND.w[i] = TN.r.w[i] * TN.wk;   // grosse Biegung wird gestaucht gezeichnet, damit der Flügel im Bild bleibt
    ND.th[i] = clamp(TN.r.th[i] * soft, -0.26, 0.26); } TN.cl = TN.r.L.map((l, i) => S.stall ? TN.st.L[i] / (q * W.c[i] * W.dy) : l / (q * W.c[i] * W.dy)); TN.tw = ND.th[R.N - 1] / DEG; TN.eff = TN.d ? TN.d.M / TN.d.Mr : R.eff(W, Math.max(1, v)); TN.v = v;
  buildWing(); [...WP, ...RIBS, TUBE].forEach(o => o.upd()); { const P = [], a = (s, x) => P.push(V(...wingAt(s, x, 0, true))), B = R.T0.b, n = 24; for (let i = 0; i < n; i += 1) if (i % 2 === 0) for (const x of [0, 1]) { a(B * i / n, x); a(B * (i + 1) / n, x); } for (let i = 0; i < 9; i += 2) { a(B, i / 9); a(B, (i + 1) / 9); } GHOST.geometry.dispose(); GHOST.geometry = new T.BufferGeometry().setFromPoints(P); }
  { const g = wingAt(R.T0.b, S.ea, 0, true), p = wingAt(R.T0.b, S.ea, 0); DIAL.position.set(p[0], p[1], g[2] + 0.16); DIAL.rotation.z = TN.al * DEG; NEED.position.set(p[0], p[1], g[2] + 0.17); NEED.rotation.z = TN.al * DEG + ND.th[R.N - 1] * TX; }
  shadows();
}
const avg = (W, L) => { let a = 0, b = 0; for (let i = 0; i < R.N; i++) { a += L[i] * W.y[i]; b += L[i]; } return Math.abs(b) < 1e-6 ? R.T0.b * 0.7 : clamp(a / b, 0.3, R.T0.b - 0.05); };
function placeTun(dt) {
  TN.t += dt; const e = dt ? 1 - Math.exp(-dt * 3.2) : 1, near = (a, b) => Math.abs(a - b) < 0.02 ? b : a + (b - a) * e; TN.kt = near(TN.kt, Math.min(S.kt, vMax())); TN.ail = near(TN.ail, S.ail); TN.al = near(TN.al, S.al); solveTun();
  WMAT.skin.opacity = S.skin ? 0.5 : 0.16; const W = R.test(S), on = S.arrows, up = (ar, s, x, F, dx) => { const L = 1.25 * Math.tanh(F / 1700), p = wingAt(s, x, (L >= 0 ? 1 : -1) * (hT(x) + 0.02)); ar.set(V(p[0] + (dx || 0), p[1], p[2]), V(0, L >= 0 ? 1 : -1, 0), on ? Math.abs(L) < 0.03 ? 0 : Math.abs(L) : 0); };
  const d = TN.d, st = TN.st; if (d) { const f = d.dir.ail, y = avg(W, f), k = R.flap(S.E), xc = 0.25 - k.m / k.l; let F = f.reduce((a, b) => a + b, 0); if (st) { F = 0; const c0 = R.stall({ al: TN.al, ail: 0, kt: TN.v, k: S.k, E: S.E, sw: S.sw, ea: S.ea, pos: S.pos }); st.L.forEach((v, i) => { F += v - c0.L[i]; }); } up(TA.ail, y, xc, F); up(TA.bad, avg(W, d.tw), 0.25, st ? 0 : d.tw.reduce((a, b) => a + b, 0)); } else { TA.ail.visible = TA.bad.visible = false; }
  const al = Math.abs(TN.al) > 0.2 ? TN.r.L.reduce((a, b) => a + b, 0) - (d ? d.lift : 0) : 0; up(TA.lift, avg(W, TN.r.L.map((v, i) => v - (d ? d.L[i] : 0))), 0.25, al * 0.5);
  const tp = wingAt(R.T0.b, S.ea, 0), show = on && !st; for (const a of [TA.pitch, TA.pitchU]) a.position.set(tp[0], tp[1], tp[2] + 0.22); TA.pitch.set(show && TN.tw < -0.15 ? -clamp(-TN.tw / 10, 0.15, 0.5) : 0); TA.pitchU.set(show && TN.tw > 0.15 ? clamp(TN.tw / 10, 0.15, 0.5) : 0);
  const rm = st ? st.dM : d ? d.M : 0, rk = clamp(rm / (st ? 700 : 4200), -1, 1); for (const a of [TA.roll, TA.rollB]) { a.position.set(0.3 - 1.5 * Math.tan(S.sw * DEG), 0, 0); a.rotation.x = Math.PI / 2; } TN.rm = rm; const right = rm * Math.sign(TN.ail || 1) >= 0; const kk = Math.abs(rk) < 0.07 ? 0 : -rk * 0.4 - Math.sign(rk) * 0.05; TA.roll.set(on && right ? kk : 0); TA.rollB.set(on && !right ? kk : 0);
  AIR.step(dt, TN.cl, st ? st.sep : null);
}
