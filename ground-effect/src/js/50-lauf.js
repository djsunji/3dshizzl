// Ablauf: feste Höhe, Landung und Start nach Skript (GE.land, GE.takeoff) mit Vergleichsflugzeug ohne Bodeneffekt, dazu das Fliegen von Hand.
let RUN = null, RUG = null, cur = null; const JOBS = {}, HOV = { h: 3, th: 5, t: 0 };
const jobOf = ge => S.place === 'land' ? { id: S.ac, dv: S.dv, push: S.push, ge } : { id: S.ac, how: S.how, hot: S.hot, soft: S.soft, ge };
const doJob = o => { const k = S.place + JSON.stringify(o) + JSON.stringify(GE.SET[o.id]); return JOBS[k] || (JOBS[k] = S.place === 'land' ? GE.land(o) : GE.takeoff(o)); };
const T0 = () => { if (!RUN) return 0; if (S.place === 'land') return 0; const r = RUN.e('rot'); return r ? Math.max(0, r.t - 3) : 0; };
function recompute(keep) { craft(S.ac); RUN = doJob(jobOf(1)); RUG = doJob(jobOf(0)); if (!keep) S.t = T0(); S.t = clamp(S.t, 0, RUN.T); buildTrack(); }

/* ---------- Spur in der Luft, Fahnen am Aufsetz- oder Abhebepunkt, Pistenende mit Bäumen ---------- */
const TRK = group(scene); const TRL = { a: makeStrands(TRK, 0.05), b: makeStrands(TRK, 0.05) };
const flag = c => { const g = group(TRK), m = mStd(c, { emissive: c, emissiveIntensity: 0.45, side: T.DoubleSide }); g.p = mesh(new T.CylinderGeometry(0.05, 0.05, 1, 10).translate(0, 0.5, 0), m, g); g.f = mesh(new T.PlaneGeometry(1, 0.6).translate(0.5, -0.3, 0), m, g); g.l = mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0.03, 0), new T.MeshBasicMaterial({ color: lin(c), transparent: true, opacity: 0.85, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -8 }), g); g.set = (x, u) => { g.visible = x !== null; if (x === null) return; g.position.set(x, 0, 0); g.p.position.z = g.f.position.z = -24 * (u > 2 ? 1.05 : 1); g.p.scale.set(u, 3.2 * u, u); g.f.position.y = 3.2 * u; g.f.scale.setScalar(1.5 * u); g.l.scale.set(0.5 * u, 1, 45); }; return g; };
const FLG = { a: flag('#18b26b'), b: flag('#ff9a1f') };
const WOOD = group(TRK); { const m4 = new T.Matrix4(), q = new T.Quaternion(), n = 90; for (const t of TREES) { const im = new T.InstancedMesh(t.im.geometry, t.im.material, n); for (let i = 0; i < n; i++) { q.setFromAxisAngle(V(0, 1, 0), rnd() * TAU); im.setMatrixAt(i, m4.compose(V(rnd() * 70, 0, (rnd() - 0.5) * 230), q, V(1, 1, 1).multiplyScalar(0.98 + rnd() * 0.24))); } im.frustumCulled = false; WOOD.add(im); } }
const endX = r => r.lift ? r.lift.x : r.td ? r.td.x : null, rwLen = () => S.place === 'hov' ? 1e7 : S.place === 'to' ? GE.RW({ id: S.ac, hot: S.hot }) : S.place === 'fly' ? (S.mode === 'to' ? 1800 : 1400) : S.ac === 'a321' ? 2800 : 1400;
function track(m, r, c) { const p = []; let lx = -9; const st = S.ac === 'a321' ? 9 : 3; for (const q of r) if (q.x - lx > st) { lx = q.x; p.push(V(q.x, q.h + 0.06, 0)); } if (p.length > 3) m.set([{ p, c, a: 1 }], S.ac === 'a321' ? 70 : 25, 0.25); }
function buildTrack() {
  const u = S.ac === 'a321' ? 2.6 : 1; for (const k of ['a', 'b']) TRL[k].material.uniforms.uW.value = 0.05 * u; track(TRL.a, RUN.tr, '#18b26b'); track(TRL.b, RUG.tr, '#ff9a1f'); FLG.a.set(endX(RUN), u); FLG.b.set(endX(RUG), u);
}
// Pistenende und Schwelle im Schattierer des Bodens
function runway() { const L = rwLen(); LU.uRa.value = S.place === 'hov' ? -1e7 : S.place === 'land' || S.place === 'fly' && S.mode === 'land' ? 0 : -60; LU.uRb.value = L; WOOD.visible = S.place === 'to' && !!S.hot || S.place === 'fly' && S.mode === 'to'; WOOD.position.x = L + 70; }

/* ---------- Von Hand ---------- */
const FLY = { s: null, tr: [], acc: 0, n: 0, lev: 0, res: null, how: '' };
function flyReset() {
  craft(S.ac); const A = GE.AC[S.ac], ld = S.mode === 'land'; FLY.acc = FLY.n = 0; FLY.res = null; FLY.mk = 0; ST.x = ST.y = ST.ux = ST.uy = 0;
  if (ld) { const s = FLY.s = GE.plane({ id: S.ac, conf: 'full', m: A.mL, kt: A.vref + S.fdv, h: 22, x: -120, gam: -3, lev: 0.25 }); const q = GE.drag(S.ac, 'full', s.m, s.kt, GE.NO(S.ac)); s.th = q.al - 3; s.thr = FLY.lev = clamp(Math.round((q.d - s.m * GE.G * Math.sin(3 * DEG) - A.idle) / (GE.thrust(S.ac, s.V, 1) - A.idle) * 20) / 20, 0, 1); }
  else { FLY.s = GE.plane({ id: S.ac, conf: 'to', m: A.m, kt: 32, h: 0, x: 150, sg: GE.HOT, lev: 1 }); FLY.lev = 1; }
  $('#pwSl').value = FLY.lev; FLY.tr = [GE.snap(FLY.s)]; cur = FLY.tr[0]; S.play = true; flyTrack();
}
function flyTrack() { track(TRL.a, FLY.tr, '#18b26b'); FLG.a.set(S.mode === 'land' ? (FLY.s.td ? FLY.s.td.x : null) : FLY.s.lift ? FLY.s.lift.x : null, 1); FLG.b.set(null); }
// Wertung: [Farbe, Titel, Text]
function judge(s) {
  if (S.mode === 'land') { const d = s.td, x = Math.round(d.x), b = GE.land({ id: S.ac, dv: S.fdv, ge: 1 }).td.x; if (d.fpm > 600) return ['red', 'Hard landing', `${fmt(d.fpm)} ft/min. Start the flare earlier and pull gently.`]; if (d.th < 1.2) return ['red', 'Nosewheel first', `Pitch only ${f1(d.th)}°. Never push the aircraft onto the runway.`]; if (s.hmax2 > 2.5) return ['amber', 'Ballooned', 'You pulled too early or too much. Hold the pitch and let it sink.'];
    if (d.x < 0) return ['red', 'Too short', 'You touched down before the threshold.']; return d.x < b + 90 ? ['green', 'Good landing', `Touchdown ${x} m after the threshold at ${Math.round(d.kt)} kt.`] : ['amber', 'Long landing', `Touchdown ${x} m after the threshold. Less power, less speed.`]; }
  if (s.ev.some(e => e.k === 'trees')) return ['red', 'Into the trees', s.lift ? 'Not enough speed to climb out of ground effect.' : 'You never left the runway.']; return ['green', 'Clear of the trees', `Lift-off at ${Math.round(s.lift.kt)} kt, now ${Math.round(s.kt)} kt.`];
}
function flyStep(dt) {
  const s = FLY.s; if (!s || FLY.res) return; FLY.acc += Math.min(dt, 0.1) * S.rate; let n = 0;
  while (FLY.acc >= 0.01 && n++ < 25) { FLY.acc -= 0.01; const ld = S.mode === 'land', rolled = ld && s.td && !s.air; GE.step(s, { lev: rolled ? 0 : FLY.lev, stick: ST.y, brk: rolled && s.t > s.td.t + 1 ? 0.5 : 0, th: rolled && Math.abs(ST.y) < 0.1 ? 0 : undefined, qmax: 1.6 }, 0.01); if (s.vlow === undefined || s.h < s.vlow) s.vlow = s.h; s.hmax2 = Math.max(s.hmax2 || 0, ld && !s.td ? s.h - s.vlow : 0); if (++FLY.n % 5 === 0) FLY.tr.push(GE.snap(s));
    if (!ld && s.x > 1870 && s.h < GE.TREE) GE.ev(s, 'trees', {}); const end = ld ? s.td && !s.air && (s.t > s.td.t + 3.5) || s.x > 1400 && !s.td : s.x > 1870 || s.h > 40; if (end) { FLY.res = ld && !s.td ? ['red', 'Off the end', 'The whole runway passed below you. Go around next time.'] : judge(s); S.play = false; break; } }
  cur = GE.snap(s); if (s.t - FLY.mk > 0.5) { FLY.mk = s.t; flyTrack(); }
}

/* ---------- Alles an seinen Platz ---------- */
const nowK = {}; let spinA = 0;
function state() {                                                     // Werte für Anzeige und Kräfte
  if (S.place === 'hov') { const e = GE.eff(S.ac, HOV.h), A = GE.AC[S.ac], c = A.conf.full, a = R.AC[S.ac], C = A.mL * GE.G / (0.5 * 1.225 * (A.vref * GE.KT) ** 2 * a.S), al = C / (A.cla * DEG * e.ka) + c.a0, t = GE.table(S.ac); return { h: HOV.h, th: al, al, gam: 0, C, kd: e.kd, ka: e.ka, td: e.td * C, td0: t.td1 * C, kt: A.vref, as: GE.stallA(c, e), air: 1, x: 0, vs: 0, thr: 0.3 }; }
  if (S.place === 'fly') return cur; return cur = GE.at(RUN.tr, S.t);
}
function placeAll(dt) {
  FL.t.value += dt; const id = S.ac, f = craft(id), b = f.a.b, run = isRun(); hideAll(id); HOV.t += dt;
  if (S.place === 'hov') { HOV.h = dt ? HOV.h + (S.hw - HOV.h) * Math.min(1, dt * 3) : S.hw; if (Math.abs(HOV.h - S.hw) < 0.02) HOV.h = S.hw; }
  const c = state(), th = c.th, y = refY(id, c.h, th); f.cs = c; f.g.position.set(0, y, 0); f.body.rotation.z = th * DEG; f.g.visible = true;
  const X = S.place === 'hov' ? landX + (GE.AC[id].vref * GE.KT) * dt : c.x; landStep(X - landX); TRK.position.x = -X; TRK.visible = S.place !== 'hov'; TRL.a.visible = S.place !== 'hov' && S.ghost !== null; TRL.b.visible = run && S.ghost; FLG.b.visible = run && S.ghost && endX(RUG) !== null; if (!run && S.place !== 'fly') FLG.a.visible = false;
  spinA += dt * (c.air || c.kt > 5 ? 9 : 0); f.M.spin(spinA); f.M.pose({ land: S.place === 'hov' || S.place === 'land' || S.place === 'fly' && S.mode === 'land', el: r20(clamp((c.al - 2) / 16 + (S.place === 'fly' ? ST.y * 0.4 : 0) + (c.td0 ? (1 - c.td / c.td0) * 0.12 : 0), -0.5, 0.9)) });
  const CL = Math.round(clamp(c.C, 0, 2.2) * 10) / 10, on = (c.air || c.h > 0.02 || c.C > 0.3) && CL > 0.15 && !(run && S.place === 'land' && !c.air); const q = b < 20 ? 0.2 : 0.6, hg = Math.max(0.5, refY(id, c.h, th)), hr = hg < b * 0.35 ? Math.round(hg / q) * q : hg < b * 1.6 ? Math.round(hg / (q * 4)) * q * 4 : b * 2;
  if (on || !f.r) flowCraft(f, { CL: Math.max(0.2, CL), hg: hr, pitch: Math.round(th) }); f.sh.visible = on && S.sheet && !S.flow; f.st.visible = on && S.strands && !S.flow; flowPlane(f, on && S.flow, y); f.on = on;
  const gh = run && S.ghost ? ghost(f) : f.gh; if (gh) { gh.visible = run && S.ghost; if (gh.visible) { const g = GE.at(RUG.tr, Math.min(S.t, RUG.T)); f.gs = g; gh.position.set(g.x - X, refY(id, g.h, g.th), 0); gh.b.rotation.z = g.th * DEG; gh.visible = Math.abs(g.x - X) + Math.abs(g.h - c.h) > b * 0.02; } }
  mirror(f, S.mirror && S.place === 'hov'); forces(f, th, { CL: c.C, kd: c.kd, td: c.td, td0: c.td0 }); zones(id, S.zone && S.place === 'hov');
  if (Math.abs(c.h - (nowK.h || 0)) > 0.03 || Math.abs(th - (nowK.th || 0)) > 0.4) { nowK.h = c.h; nowK.th = th; shadows(); }
  CLOUDS.step(dt, 0, c.kt * GE.KT); const r = keyL.shadow.camera.right; keyL.position.set(0.30, 0.86, 0.42).normalize().multiplyScalar(r * 3 + 20); keyL.position.y += y; keyL.target.position.set(-b * 0.08, y, 0); hemiL.intensity = TH.hemi; keyL.intensity = TH.key * 1.7;
}
