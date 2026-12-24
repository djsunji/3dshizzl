// Echte Flugzeuge am Himmel (je beim ersten Gebrauch gebaut): Spitfire V, Boeing 777-9, F/A-18C. Die Flügel biegen und verdrehen sich nach der Rechnung,
// die Ruder folgen der Steuerung, Pfeile zeigen Auftrieb der Ruder und Verlust durch die Verdrehung. Ein heller Stab zeigt, wie weit ein starrer Flügel rollen würde.
const TWX = { spit: 4, b779: 2, fa18: 2 };                             // Verdrehung grösser gezeichnet
const SLOW = { spit: 0.45, b779: 1, fa18: 0.22 };                      // Zeitlupe beim Rollen
const LEN = { spit: [0, 9.12, 1.27], b779: [0, 76.7, 12], fa18: [0.4, 17, 2.6] };        // Nase, Heck, Höhe der Seitenflosse über der Achse (Lage in Metern ab Nase)
const OFF = { spit: [2.95, 0.4], b779: [36.5, 0], fa18: [11.4, -2.0] }, SIZE = { spit: 11.2, b779: 74, fa18: 14.5 };
const calm = (r, k) => r.traverse(c => { for (const m of c.material ? [].concat(c.material) : []) if (m.envMapIntensity !== undefined && !m._e) { m._e = 1; m.envMapIntensity *= k; } });
const MAKE = {
  spit(g, U) { const q = TY.spit(), r = q.g; r.position.set(OFF.spit[0], OFF.spit[1], 0); g.add(r); U.k = 'spit'; flexGroup(r, U, 'spit', o => { for (let p = o; p && p !== r; p = p.parent) if (p.userData.glas || p.userData.J || q.props.includes(p)) return true; return false; }, `(${OFF.spit[0].toFixed(2)} - 2.67 + sqrt(max(0.0, 1.0 - pow(az / 5.62, 2.0))) * -1.081)`); let a = 0;
    return { yr: y => -0.72 + 0.53 * clamp((y - 0.55) / 5.07, 0, 1), th: 0.10, step(dt) { a += dt * 26; q.props.forEach(p => { p.rotation.x = -a * q.dir; }); }, pose(c) { U.uAil.value.set(c.ail * DEG, -c.ail * DEG); } }; },
  b779(g, U) { const J = window.makeB7779(T, renderer, { low: LOW }), sp = J.setPivot, A = J.ANIM; J.ROOT.position.x = OFF.b779[0]; g.add(J.ROOT); J.ROOT.traverse(o => { if (o.isSprite) o.visible = false; }); for (const c of J.comps) if (c.vis === false) c.g.visible = false; if (A.flex) A.flex.value = 0;
    flexGroup(J.ROOT, U, 'b779', o => { for (let p = o; p; p = p.parent) if (p === J.byId.rumpf?.g || p === J.byId.hoehenruder?.g || p === J.byId.hoehenleitwerk?.g) return true; return false; }, '', o => { for (let p = o; p; p = p.parent) if (['gondel', 'pylone', 'triebwerk'].some(k => p === J.byId[k]?.g)) return true; return false; }); paintCtl([J.byId.querruder.g], CC.ail); paintCtl([J.byId.flaperon.g], CC.inn); paintCtl([J.byId.spoiler.g], CC.sp);
    return { yr: y => J.W.yr(y), th: 0.09, step() {}, pose(c) { A.ail.forEach(p => sp(p, -(p.side > 0 ? c.ail : -c.ail) * DEG * p.side)); A.flaperon.forEach(p => sp(p, -(p.side > 0 ? c.inn : -c.inn) * DEG * p.side)); A.spoil.forEach(p => sp(p, (p.n >= 3 ? (p.side < 0 ? Math.max(0, c.sp) : Math.max(0, -c.sp)) : 0) * DEG * p.side)); } }; },
  fa18(g, U) { const H = window.makeFA18C(T, { low: LOW }); H.ROOT.position.set(OFF.fa18[0] - 9.6, OFF.fa18[1], 0); H.gear(0); g.add(H.ROOT); const no = ['stabilators', 'rudders', 'speedbrake'].map(k => H.byId[k] && H.byId[k].g); flexGroup(H.ROOT, U, 'fa18', o => { for (let p = o; p && p !== H.ROOT; p = p.parent) if (no.includes(p) || p.userData.glas) return true; return false; });
    const L = H.HINGE.lef; paintCtl([H.byId.ailerons.g], CC.ail); paintCtl([L[1][0], L[3][0]], CC.lef);
    return { yr: z => 2.155 - (z - 1.41) * 0.0524, th: 0.035, step() {}, pose(c) { H.surfaces({ ail: [c.ail, -c.ail] }); L[1][0].rotation.z = L[1][1] * -c.lef * DEG; L[3][0].rotation.z = L[3][1] * c.lef * DEG; } }; },
};
const CR = {}, SK = { a: 0, p: 0, pr: 0, ph: 0, phr: 0, t: 0, r: null, lv: null, tw: 0, n: 1 };
function craft(id) {
  if (CR[id]) return CR[id]; const g = group(scene), a = R.AC[id]; g.rotation.order = 'YZX'; const U = flexU(g, a.b, a.y0); let M1; try { M1 = MAKE[id](g, U); } catch (e) { console.error(id, e); fail('The aircraft could not be built.'); throw e; }
  calm(g, id === 'spit' ? 0.8 : 0.85); for (let i = 0; i < NW; i++) { const y = lerp(a.y0, a.b, i / (NW - 1)); U.uX.value[i] = OFF[id][0] - (a.le(y) + a.ea * a.c(y)); }
  const w = SIZE[id] * 0.0042, ar = {}, add = (k, c, s) => { ar[k] = {}; for (const sd of [-1, 1]) { ar[k][sd] = arrow(c, w * (s || 1)); g.add(ar[k][sd]); } }; add('ail', CC.ail); add('bad', CC.bad); if (id === 'b779') { add('inn', CC.inn); add('sp', CC.sp); } if (id === 'fa18') { add('lef', CC.lef); add('gain', CC.lift); }
  const roll = turnArrow(CC.net, SIZE[id] * 0.17, w * 0.9, 'x'), rollB = turnArrow(CC.bad, SIZE[id] * 0.17, w * 0.9, 'x'), xr = OFF[id][0] - LEN[id][1] * (id === 'b779' ? 0.75 : 0.62); for (const t of [roll, rollB]) { t.position.set(xr, 0.02 * SIZE[id], 0); g.add(t); }
  // Lastpfeile (777-9): Auftrieb längs der Spannweite und die Linie für den starren Flügel
  const LD = []; let line = null; if (id === 'b779') { for (const sd of [-1, 1]) for (let i = 0; i < 11; i++) { const q = arrow(CC.lift, w * 0.55); g.add(q); LD.push({ q, sd, i: Math.round((i + 0.5) / 11 * R.N - 0.5) }); } line = [-1, 1].map(() => { const l = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); g.add(l); return l; }); }
  // Stab: Querneigung mit starrem Flügel
  const bar = group(scene), bm = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, depthWrite: false, toneMapped: false }), n = 25; for (let i = 0; i < n; i++) mesh(new T.BoxGeometry(w * 1.1, w * 1.1, a.b * 2.16 / n * 0.62), bm, bar, [0, 0, (i - (n - 1) / 2) * a.b * 2.16 / n]);
  return CR[id] = { id, a, g, U, M: M1, ar, roll, rollB, LD, line, bar, w, xb: OFF[id][0] - (a.le(a.b * 0.9) + a.c(a.b * 0.9) * 0.4) };
}
// Punkt am Flügel im Flugzeug: sd −1 links, y Spannweite, f Anteil der Tiefe, up oben/unten; mit Verformung wie gezeichnet
function wp(id, sd, y, f, up) {
  const C = craft(id), a = C.a, x = OFF[id][0] - (a.le(y) + f * a.c(y)), u = clamp((y - a.y0) / (a.b - a.y0), 0, 1) * (NW - 1), i = Math.min(NW - 2, Math.floor(u)), k = u - i, q = C.U.uF.value, L = (j, n) => q[j].getComponent(n), n = sd < 0 ? 0 : 2, w = lerp(L(i, n), L(i + 1, n), k), t = lerp(L(i, n + 1), L(i + 1, n + 1), k), xa = lerp(C.U.uX.value[i], C.U.uX.value[i + 1], k);
  return V(x, C.M.yr(y) + OFF[id][1] + (up ? 1 : -1) * C.M.th * a.c(y) * 0.5 * (4 * f * (1 - f) * 0.9 + 0.1) + w + Math.sin(t) * (x - xa), sd * y);
}
const DEMO = [[0, 2.6, 1], [2.6, 4.2, 0], [4.2, 6.8, -1], [6.8, 8.4, 0]];
const rollIn = (kt, a) => ({ ac: S.ac, kt, k: S.ak, a, lock: S.lock, out: S.out, inn: S.inn, sp: S.sp, lef: S.lef });
const avgA = (W, L) => { let a = 0, b = 0; for (let i = 0; i < R.N; i++) { a += L[i] * W.y[i]; b += L[i]; } return Math.abs(b) < 1e-6 ? W.o.b * 0.7 : clamp(a / b, W.o.y0, W.o.b * 0.99); };
function placeSky(dt) {
  const id = S.ac, C = craft(id), a = C.a, W = R.wing(id, S.ak), roll = S.mode === 'roll'; for (const k in CR) { CR[k].g.visible = k === id; CR[k].bar.visible = false; } SK.t += dt; C.M.step(dt);
  let cmd = 0; if (roll) { cmd = S.a; if (S.demo) { const t = SK.t % 8.4; cmd = DEMO.find(d => t >= d[0] && t < d[1])[2]; } } SK.a += (cmd - SK.a) * (dt ? 1 - Math.exp(-dt * 6) : 1); if (Math.abs(SK.a - cmd) < 0.004) SK.a = cmd;
  const sum = L => L.reduce((s, v) => s + v, 0), F = C.U.uF.value, tx = TWX[id]; C.U.uTint.value = S.tint ? 1 : 0;
  const n = roll ? 1 : S.n; SK.n += (n - SK.n) * (dt ? 1 - Math.exp(-dt * 3) : 1);
  const lk = [id, S.akt, S.ak, SK.n.toFixed(3)].join(); if (SK.lk !== lk) { SK.lk = lk; SK.lv = R.level(id, S.ak, Math.max(120, S.akt), Math.max(0.0001, SK.n)); }
  // Die Rechnung ist linear: einmal mit vollem Steuerbefehl lösen, dann mit der Stellung malnehmen
  const rk = JSON.stringify(rollIn(S.akt, 1)); if (SK.rk !== rk) { SK.rk = rk; SK.r = R.roll(rollIn(S.akt, 1)); SK.lf = S.ac === 'fa18' && S.lef ? R.roll(Object.assign(rollIn(S.akt, 1), { out: false })).st.tw : null; } const r = SK.r, A = SK.a;
  if (roll) { const tau = id === 'b779' ? 0.6 : 0.25, k = dt ? 1 - Math.exp(-dt / tau) : 1; SK.p += (r.p * A - SK.p) * k; SK.pr += (r.pr * A - SK.pr) * k; const sl = SLOW[id] * dt, back = Math.abs(A) < 0.15 ? Math.exp(-dt * 1.9) : 1; SK.ph = clamp((SK.ph + SK.p * sl) * back, -48, 48); SK.phr = clamp((SK.phr + SK.pr * sl) * back, -48, 48); } else { SK.p = SK.pr = 0; SK.ph *= Math.exp(-dt * 3); SK.phr = 0; if (!dt) SK.ph = 0; }
  for (let i = 0; i < NW; i++) { const u = i / (NW - 1) * R.N - 0.5, j = clamp(Math.floor(u), 0, R.N - 2), f = clamp(u - j, 0, 1), g = q => lerp(q[j], q[j + 1], f), e = i ? 1 : 0, big = id === 'b779' ? 1 : 0, w0 = big * g(SK.lv.r.w), t0 = roll ? 0 : g(SK.lv.r.th), w1 = roll ? g(r.st.w) * A * big : 0, t1 = roll ? g(r.st.th) * A : 0, cl = v => clamp(v * tx, -0.24, 0.24); F[i].set(e * (w0 + w1), e * cl(t0 + t1), e * (w0 - w1), e * cl(t0 - t1)); }
  SK.tw = (roll ? r.st.th[R.N - 1] * A : SK.lv.r.th[R.N - 1]) / DEG; SK.full = r.st.th[R.N - 1] / DEG;
  C.M.pose({ ail: r.inp.ail ? r.inp.ail / DEG * A : 0, inn: r.inp.inn ? r.inp.inn / DEG * A : 0, sp: r.inp.sp ? A * 32 : 0, lef: r.inp.lef ? r.inp.lef / DEG * A * 2 : 0 });
  C.g.rotation.set(SK.ph * DEG, 0, 0); flexSync(C.U); const bar = C.bar; bar.visible = roll && S.rigid; bar.position.set(C.xb, 0, 0); bar.rotation.set(SK.phr * DEG, 0, 0);
  // Pfeile: Länge nach der Kraft bei dieser Fahrt; Massstab je Flugzeug fest
  const ref = SK.ref || (SK.ref = {}), Lr = ref[id] || (ref[id] = Math.abs(sum(R.roll({ ac: id, kt: { spit: 400, b779: 300, fa18: 520 }[id], k: 1, a: 1, lock: 'off', out: true }).st.dir.ail))), on = roll && S.arrows, ln = v => Math.tanh(v / Lr * 0.65) * SIZE[id] * 0.2, gap = C.w * 2;
  const put = (set, L, f, off) => { const Y = avgA(W, L), T0 = sum(L) * A; for (const sd of [-1, 1]) { const l = clamp(-sd * ln(T0), -SIZE[id] * 0.24, SIZE[id] * 0.24), y = clamp(Y + (off || 0) * a.b, a.y0, a.b * 0.98), p = wp(id, sd, y, f, l > 0); set[sd].set(p.add(V(0, l > 0 ? gap : -gap, 0)), V(0, l > 0 ? 1 : -1, 0), on && Math.abs(l) > SIZE[id] * 0.006 ? Math.abs(l) : 0); } };
  const st = r.st, tw = st.tw; put(C.ar.ail, st.dir.ail, 0.75); if (C.ar.inn) { put(C.ar.inn, st.dir.inn, 0.8); put(C.ar.sp, st.dir.sp, 0.55); }
  put(C.ar.bad, SK.lf ? tw.map((v, i) => v - SK.lf[i]) : tw, 0.25, 0.05); if (C.ar.gain) { put(C.ar.gain, SK.lf || tw.map(() => 0), 0.3, -0.16); put(C.ar.lef, st.dir.lef, 0.05, 0.03); }      // Verdrehung durch Querruder und durch Vorderklappe getrennt
  { const good = r.p >= 0, m = clamp(Math.abs(SK.p) / { spit: 45, b779: 22, fa18: 130 }[id], 0, 1) * 0.7 * Math.sign(SK.p); C.roll.set(on && good ? m : 0); C.rollB.set(on && !good ? m + Math.sign(m) * 0.12 : 0); }
  if (C.LD.length) { const lo = !roll && S.arrows, k = 11 / (a.kg * R.G / 2 / R.N) * 0.55, rg = SK.lv.rig; for (const d of C.LD) { const l = SK.lv.r.L[d.i] * k, p = wp(id, d.sd, W.y[d.i], 0.25, true); d.q.set(p.add(V(0, 0.25, 0)), V(0, 1, 0), lo && l > 0.05 ? l : 0); }
    C.line.forEach((m, i) => { m.visible = lo && SK.n > 0.1; if (!m.visible) return; const kk = SK.lk; if (m._k === kk) return; m._k = kk; const P = []; for (let j = 0; j < R.N; j += 3) P.push(wp(id, i ? 1 : -1, W.y[j], 0.25, true).add(V(0, 0.25 + rg[j] * k, 0))); m.geometry.dispose(); m.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(P), 50, 0.09, 6, false); }); }
}
const hideSky = () => { for (const k in CR) { CR[k].g.visible = CR[k].bar.visible = false; } };
