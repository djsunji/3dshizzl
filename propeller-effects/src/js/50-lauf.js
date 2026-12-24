// Ablauf: Flug im Gleichgewicht (Bewegung für den Kreisel, Rollen ohne Hände), Startlauf nach Rechnung, vier Starts nebeneinander, Start von Hand.
let RUN = null, RUG = null, CUR = null, QR = null; const JOBS = {};
const job = (id, o) => { const k = id + JSON.stringify(o); return JOBS[k] || (JOBS[k] = PE.run(id, o)); }, ONE = k => ({ t: 0, s: 0, p: 0, g: 0, [k]: 1 });
const onOf = () => S.only ? ONE(S.only) : PE.ALL;
/* ---------- Spuren und Mittellinien ---------- */
const TRK = group(scene), RB = { a: ribbon(TRK, FXC.y, 0.35), b: ribbon(TRK, '#8fb4e6', 0.3) }, LN = {};
for (const k of ['s', 't', 'p', 'g']) { const r = RB[k] = ribbon(TRK, FXC[k], 0.4), l = LN[k] = ribbon(TRK, '#f4f7fb', 0.10); l.set([[-20, 0.03, LANE[k]], [900, 0.03, LANE[k]]]); r.visible = l.visible = false; }
const pathOf = (tr, z) => { const o = []; let lx = -9; for (const q of tr) if (Math.hypot(q.x - lx, 0) > 1.5 || q === tr[tr.length - 1]) { lx = q.x; o.push([q.x, 0.04 + q.h, (z || 0) + q.y]); } return o.length > 1 ? o : [[0, 0.04, z || 0], [0.1, 0.04, z || 0]]; };
function recompute(keep) {
  if (S.place === 'four') { QR = {}; for (const k of FOUR) { QR[k] = job('c172', { on: ONE(k), ped: 'none' }); RB[k].set(pathOf(QR[k].tr, LANE[k])); } RUN = { tr: QR.t.tr, T: Math.max(...FOUR.map(k => QR[k].T)), ev: QR.t.ev }; RUG = null; }
  else { craft(S.ac); RUN = job(S.ac, { on: onOf(), ped: S.foot }); RUG = S.ghost ? job(S.ac, { on: PE.ALL, ped: S.foot === 'none' ? 'pilot' : 'none' }) : null; RB.a.set(pathOf(RUN.tr)); if (RUG) RB.b.set(pathOf(RUG.tr)); }
  if (!keep) S.t = 0; S.t = clamp(S.t, 0, RUN.T);
}
function ground() { const w = S.place === 'four'; LU.uHw.value = w ? 58 : 22.5; LU.uMk.value = w ? 0 : 1; LIGHTS.visible = !w; for (const k of FOUR) RB[k].visible = LN[k].visible = w; RB.a.visible = S.place === 'run' || S.place === 'fly'; RB.b.visible = S.place === 'run' && !!RUG; TRK.visible = S.place !== 'air'; }

/* ---------- Von Hand ---------- */
const FLY = { s: null, tr: [], acc: 0, n: 0, ped: 0, res: null, best: {} }, KEYS = {};
function newFly(id) { if (id) S.ac = id; craft(S.ac); FLY.s = PE.plane(S.ac, {}); PE.step(FLY.s, 0, 1e-6); FLY.tr = [PE.snap(FLY.s)]; FLY.acc = FLY.n = 0; FLY.ped = 0; FLY.res = null; FLY.mk = 0; $('#pedSl').value = 0; S.play = true; RB.a.set(pathOf(FLY.tr)); CUR = null; }
function pedStep(dt) { const k = (KEYS.r ? 1 : 0) - (KEYS.l ? 1 : 0); if (k) { FLY.ped = clamp(FLY.ped + k * dt * 1.5, -1, 1); KEYS.used = 1; } else if (KEYS.used) { FLY.ped -= clamp(FLY.ped, -dt * 1.0, dt * 1.0); if (Math.abs(FLY.ped) < 0.01) { FLY.ped = 0; KEYS.used = 0; } } if (k || KEYS.used) $('#pedSl').value = Math.round(FLY.ped * 100); }
const EASE = 0.9;                                                        // die Füsse dämpfen das Gieren ein wenig mit, sonst ist es mit Tasten kaum zu halten
function flyStep(dt) {
  const s = FLY.s; if (!s || FLY.res) return; pedStep(dt); FLY.acc += Math.min(dt, 0.1) * S.rate; let n = 0;
  while (FLY.acc >= 0.005 && n++ < 50) { FLY.acc -= 0.005; PE.step(s, clamp(FLY.ped - EASE * s.r, -1, 1), 0.005); if (++FLY.n % 10 === 0) FLY.tr.push(PE.snap(s)); const off = !s.air && Math.abs(s.y) > PE.EDGE, end = off || Math.abs(s.psi) > 1 || s.h > 20;
    if (end) { const m = f1(s.max); FLY.res = off || Math.abs(s.psi) > 1 ? ['red', 'Off the runway', `The nose went ${s.psi < 0 ? 'left' : 'right'}. Press the ${s.psi < 0 ? 'right' : 'left'} pedal earlier.`] : s.max < 4 ? ['green', 'Well done', `Never more than ${m} m from the centre line.`] : s.max < 10 ? ['green', 'Good', `Up to ${m} m from the centre line.`] : ['amber', 'Airborne, but wide', `Up to ${m} m from the centre line.`]; S.play = false; break; } }
  if (s.t - FLY.mk > 0.25) { FLY.mk = s.t; RB.a.set(pathOf(FLY.tr)); }
}

/* ---------- Flug: Kreiselbewegung und Rollen ohne Hände ---------- */
const MOV = { m: '', t: 0, k: 0, a: 0, o: 0 }, ROLL = { a: 0, t: 0 };
function movStep(dt) {
  if (S.auto) { S.autoT = ((S.autoT || 0) + dt) % 10; S.pw = Math.round(lerp(S.auto[0], S.auto[1], smooth(S.autoT, 3, 4) - smooth(S.autoT, 9.2, 10))); if (S.autoK !== S.pw) { S.autoK = S.pw; if (S.pw === S.auto[0] || S.pw === S.auto[1]) syncUi(); } }
  if (MOV.m !== S.move) { MOV.m = S.move; MOV.t = 0; } if (!MOV.m) { MOV.k = MOV.a = MOV.o = 0; } else { MOV.t = (MOV.t + dt) % 5.6; const t = MOV.t; MOV.a = 13 * (smooth(t, 0.3, 2.9) - smooth(t, 4.2, 5.5)); MOV.k = t > 0.3 && t < 2.9 ? Math.sin((t - 0.3) / 2.6 * Math.PI) : 0; MOV.o = 7 * (smooth(t, 0.5, 3.1) - smooth(t, 4.2, 5.5)); }
  if (S.hands || S.place !== 'air') { ROLL.a -= clamp(ROLL.a, -dt * 40, dt * 40); ROLL.t = 0; } else { ROLL.t += dt; const c = CUR, A = PE.AC[S.ac], q = 0.5 * PE.RHO * (S.kt * PE.KT) ** 2, r = c ? c.roll / (q * A.S * A.b * A.b * 0.47 / (2 * S.kt * PE.KT)) / DEG : 0; ROLL.r = r; ROLL.a = clamp(ROLL.a + r * smooth(ROLL.t, 0, 1) * dt, -50, 50); if (Math.abs(ROLL.a) >= 50) { ROLL.h = (ROLL.h || 0) + dt; if (ROLL.h > 1.5) { ROLL.a = 0; ROLL.t = 0; ROLL.h = 0; } } }
}
function airState() {
  const o = PE.steady(S.ac, S.kt, S.pw / 100, S.ped); const d = { down: [-1, 0], up: [1, 0], left: [0, -1], right: [0, 1] }, m = MOV.m, a = m ? d[m] : [0, 0], b = m && !o.contra && !PE.AC[S.ac].contra ? d[gyRes(m, PE.AC[S.ac].dir)] : [0, 0];
  return { st: o, air: true, kt: S.kt, V: S.kt * PE.KT, h: 0, y: 0, x: 0, th: clamp(o.pitch, -11, 20) + a[0] * MOV.a + b[0] * MOV.o, psi: (clamp(-o.beta * 3, -22, 22) + a[1] * MOV.a + b[1] * MOV.o) * DEG, bank: ROLL.a, al: o.al, sum: o.sum, nt: o.t, ns: o.s, np: o.p_, ng: 0, nf: o.f, kr: o.kr, ru: S.ped / 100, need: o.need / PE.AC[S.ac].dm, roll: o.roll, ail: o.ail / 20, sw: o.p.sw, us: o.p.us, w: o.p.w, T: o.p.T, Q: o.p.Q, Om: o.p.Om, rpm: o.p.rpm, q: 0, wl: 0, wr: 0, beta: o.beta, gam: o.gam };
}
const runState = c => { c.al = c.th - (c.air ? Math.atan2(c.vs, c.V) / DEG : 0); c.q = c.q; c.bank = 0; c.ail = c.air ? -c.roll / (0.5 * PE.RHO * c.V * c.V * PE.AC[S.ac].S * PE.AC[S.ac].b * 0.16) : 0; return c; };

/* ---------- Alles an seinen Platz ---------- */
let spinA = 0, posK = '', shipX = 0;
const spinRate = c => (S.view === 'prop' ? 2.6 : 13) * clamp((c.rpm || 1000) / (PE.AC[S.ac].rpm1 || 2700), 0.3, 1.1);
function placeAll(dt, run) {
  FL.t.value += dt; const f = craft(S.ac), four = S.place === 'four'; for (const k in FLEET) { FLEET[k].g.visible = k === S.ac && !four; if (FLEET[k].gh) FLEET[k].gh.visible = false; } for (const k in QU) QU[k].visible = four;
  if (S.place === 'air') movStep(dt); const c = CUR = S.place === 'air' ? airState() : S.place === 'fly' ? runState(PE.snap(FLY.s)) : runState(PE.at(RUN.tr, S.t));
  const X = S.place === 'air' ? 0 : c.x; shipX = X; if (S.place !== 'air') landStep(X - landX); TRK.position.x = -X; spinA += (run || S.place === 'air' ? dt : 0) * spinRate(c);
  if (four) { quad(f); let i = 0; for (const k of FOUR) { const q = PE.at(QR[k].tr, S.t), g = QU[k], th = q.th; setPose(g, f, { X: q.x - X, y: refY(f, q.h, th), th, psi: q.psi, ground: 1 }, LANE[k] + q.y); if (g.prop) g.prop.rotation.x = spinA + i++; g.q = q; } FXG.visible = false; f.g.position.set(0, refY(f, c.h, c.th), 0); }
  else { const air = S.place === 'air', y = air ? 0 : refY(f, c.h, c.th); setPose(f.g, f, { y, th: c.th, psi: c.psi, bank: c.bank, ground: !air }, c.y); f.M.spin(spinA); const gear = air ? 0 : f.id === 'c172' ? 1 : 1 - smooth(c.h, 7, 16); f.M.pose({ ru: r2(c.ru), ail: r2(clamp(S.hands || !air ? (c.ail || 0) * 3 : 0, -1, 1)), el: r2(clamp((c.al - 3) / 20, -0.4, 0.6)), gear: r2(gear) });
    if (RUG && S.place === 'run') { const g = ghost(f), q = PE.at(RUG.tr, S.t); g.visible = Math.abs(q.y - c.y) + Math.abs(q.x - c.x) > 1.2; setPose(g, f, { X: q.x - X, y: refY(f, q.h, q.th), th: q.th, psi: q.psi, ground: 1 }, q.y); }
    effects(f, c); }
  const k = [S.place, c.h.toFixed(1), c.th.toFixed(0), (c.psi * 20).toFixed(0), c.y.toFixed(1), c.bank ? c.bank.toFixed(0) : 0].join(); if (k !== posK || four && run) { posK = k; shadows(); }
  CLOUDS.step(dt * (S.place === 'air' || run ? 1 : 0), 0, c.V); const r = keyL.shadow.camera.right, cy = f.g.position.y; keyL.position.set(0.30, 0.86, 0.42).normalize().multiplyScalar(r * 3 + 20); keyL.position.y += cy; keyL.position.z += c.y; keyL.target.position.set(-0.8, cy, four ? 0 : c.y); hemiL.intensity = TH.hemi; keyL.intensity = TH.key * 1.7;
}
