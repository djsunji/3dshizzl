// Ablauf: geparktes Flugzeug, Start nach Skript (WF.takeoff) mit sauberem Vergleichsflugzeug, Start von Hand.
let RUN = null, RUG = null, cur = null; const JOBS = {};
const doJob = o => { const k = JSON.stringify(o) + JSON.stringify(GE.SET[o.id]); return JOBS[k] || (JOBS[k] = WF.takeoff(o)); };
const T0 = () => { const r = RUN && RUN.e('rot'); return r ? Math.max(0, r.t - 2.5) : 0; };
function recompute(keep) { craft(S.ac); RUN = doJob({ id: S.ac, how: S.how, f: frostOf() }); RUG = doJob({ id: S.ac, how: 'normal', f: WF.CLEAN }); if (!keep) S.t = T0(); S.t = clamp(S.t, 0, RUN.T); buildTrack(); }

/* ---------- Spur in der Luft, Fahne am Abhebepunkt, Pistenende ---------- */
const TRK = group(scene), TRL = { a: makeStrands(TRK, 0.05), b: makeStrands(TRK, 0.05) }, OR = '#ff9a1f', GN = '#18b26b', RD = '#e0364b', BLU = '#3b8cff';
const flag = c => { const g = group(TRK), m = mStd(c, { emissive: c, emissiveIntensity: 0.45, side: T.DoubleSide }); g.p = mesh(new T.CylinderGeometry(0.05, 0.05, 1, 10).translate(0, 0.5, 0), m, g); g.f = mesh(new T.PlaneGeometry(1, 0.6).translate(0.5, -0.3, 0), m, g); g.set = (x, u) => { g.visible = x !== null; if (x === null) return; g.position.set(x, 0, 0); g.p.position.z = g.f.position.z = -24 * (u > 2 ? 1.05 : 1); g.p.scale.set(u, 3.2 * u, u); g.f.position.y = 3.2 * u; g.f.scale.setScalar(1.5 * u); }; return g; };
const FLG = { a: flag(OR), b: flag(GN) }, big = () => S.ac === 'c172' ? 1 : S.ac === 'pc24' ? 1.5 : 2.6;
const rwLen = () => WF.AC[S.ac].rw;
function track(m, r, c, dy) { const p = []; let lx = -9; const st = S.ac === 'c172' ? 2.5 : 6; for (const q of r) if (q.x - lx > st && q.t > 0) { lx = q.x; p.push(V(q.x, q.h + dy, q.z)); } if (p.length > 3) m.set([{ p, c, a: 1 }], 40, 0.25); }
function buildTrack() { const u = big(); for (const k of ['a', 'b']) TRL[k].material.uniforms.uW.value = 0.05 * u; track(TRL.a, RUN.tr, OR, 0.08); track(TRL.b, RUG.tr, '#5fe39a', 0.05); FLG.a.set(RUN.lift ? RUN.lift.x : null, u); FLG.b.set(RUG.lift ? RUG.lift.x : null, u); }
function runway() { LU.uRa.value = isAir() ? -60 : 1e6; LU.uRb.value = isAir() ? rwLen() : 1e6 + 1; LU.uAp.value = S.place === 'look' ? 1 : 0; LIGHTS.visible = isAir(); LU.uFr.value = S.place === 'look' || isAir() ? 1 : 0; }

/* ---------- Von Hand ---------- */
const FLY = { s: null, tr: [], acc: 0, n: 0, lev: 1, res: null, mk: 0 };
function flyReset() { craft(S.ac); const A = WF.AC[S.ac]; FLY.acc = FLY.n = FLY.mk = 0; FLY.res = null; FLY.lev = 1; ST.x = ST.y = ST.ux = ST.uy = 0; FLY.s = WF.plane({ id: S.ac, f: frostOf(), kt: A.vr * 0.72, x: 60, lev: 1 }); FLY.tr = [WF.snap(FLY.s)]; cur = FLY.tr[0]; S.play = true; flyTrack(); }
function flyTrack() { track(TRL.a, FLY.tr, OR, 0.08); FLG.a.set(FLY.s.lift ? FLY.s.lift.x : null, big()); FLG.b.set(null); }
function judge(s) {
  const mm = S.mm > 0, wa = s.ev.find(e => e.k === 'warn'), st = s.ev.find(e => e.k === 'stall' || e.k === 'stallG');
  if (s.end) return ['red', 'Wing tip on the ground', mm ? `Bank ${Math.round(Math.abs(s.phi))}°. The frosted wing let go first.` : 'Too much bank or too much pull.'];
  if (s.stopd) return ['green', 'Stopped on the runway', 'The right decision. Now clean the wing.'];
  if (s.h > WF.AC[S.ac].top * 0.9) return mm ? ['amber', 'You got away with it', st ? 'Part of the wing had already stalled.' : 'The margin was thin. Never plan a take-off like this.'] : ['green', 'Clean and easy', 'Same runway, same speeds, no drama.'];
  void wa; return ['red', 'End of the runway', s.lift ? 'Airborne, but it hardly climbed.' : 'It never left the ground.'];
}
function flyStep(dt) {
  const s = FLY.s, A = WF.AC[S.ac]; if (!s || FLY.res) return; FLY.acc += Math.min(dt, 0.1) * S.rate; let n = 0;
  while (FLY.acc >= 0.01 && n++ < 25) { FLY.acc -= 0.01; const stop = !s.air && FLY.lev < 0.05; WF.step(s, { lev: FLY.lev, stick: ST.y, roll: ST.x, brk: stop ? 1 : 0 }, 0.01); if (++FLY.n % 5 === 0) FLY.tr.push(WF.snap(s)); if (stop && s.V < 2) s.stopd = 1; if (s.end || s.stopd || s.h > A.top || s.x > A.rw + 60) { FLY.res = judge(s); S.play = false; break; } }
  cur = WF.snap(s); if (s.t - FLY.mk > 0.5) { FLY.mk = s.t; flyTrack(); }
}

/* ---------- Alles an seinen Platz ---------- */
const nowK = {}; let spinA = 0, wipeT = 0;
const arr = (c, k) => [0, 1, 2, 3, 4, 5].map(i => c[k + i] || 0);
function placeAll(dt) {
  FL.t.value += S.place === 'mac' ? dt * (S.play ? 1 : 0) : dt; const pl = S.place; SECG.visible = pl === 'sec'; MACG.visible = pl === 'mac'; const world = isAc(); SKY.visible = CLOUDS.g.visible = LAND.visible = world;
  if (!world) { hideAll(''); TRK.visible = false; keyL.position.set(-3, 9, 7).multiplyScalar(2); keyL.target.position.set(0, 0, 0); hemiL.intensity = pl === 'mac' ? 0.75 : 0.9; keyL.intensity = pl === 'mac' ? 1.5 : 1.3; if (pl === 'sec') placeSec(); else stepMac(dt); return; }
  const id = S.ac, f = craft(id), b = f.a.b; hideAll(id); f.g.visible = true;
  if (pl === 'look') {
    f.cs = null; const y = refY(id, 0, 0); f.g.position.set(0, y, 0); attitude(f.g, f.body, 0, 0, 0); f.M.pose({ to: 0, el: 0, ail: 0 }); landStep(-landX); TRK.visible = false; const L = [], Q = []; if (S.map) for (let i = 0; i < 6; i++) { L.push(clamp(WF.rough(id, frostOf(), i, -1) / 0.38, 0, 1)); Q.push(clamp(WF.rough(id, frostOf(), i, 1) / 0.38, 0, 1)); }
    frostSet(f, Object.assign(frostOf(), { fus: S.fus, bot: S.bot, wipe: S.wipe, mode: S.map ? 2 : 0, l: S.map ? L : null, r: Q }));
  } else {
    const c = cur = pl === 'fly' ? WF.snap(FLY.s) : WF.at(RUN.tr, S.t), y = refY(id, c.h, c.th); f.cs = c; f.g.position.set(0, y, c.z); attitude(f.g, f.body, c.th, c.phi, c.psi);
    landStep(c.x - landX); TRK.position.x = -c.x; TRK.visible = true; TRL.b.visible = FLG.b.visible = pl === 'to' && S.ghost; if (pl === 'to') { FLG.a.visible = !!RUN.lift; FLG.b.visible = S.ghost && !!RUG.lift; }
    spinA += dt * 9; f.M.spin(spinA); f.M.pose({ to: 1, el: r20(clamp((c.th - 3) / 18, -0.4, 0.8)), ail: r20(c.a) }); frostSet(f, Object.assign(frostOf(), { fus: S.mm > 0 ? S.fus : 0, mode: 1, l: arr(c, 'l'), r: arr(c, 'r') }));
    if (pl === 'to' && S.ghost) { const gh = ghost(f), g = WF.at(RUG.tr, Math.min(S.t, RUG.T)); f.gs = g; gh.position.set(g.x - c.x, refY(id, g.h, g.th), g.z); attitude(gh, gh.b, g.th, g.phi, g.psi); gh.visible = Math.abs(g.x - c.x) + Math.abs(g.h - c.h) > b * 0.12; } else if (f.gh) f.gh.visible = false;
    if (Math.abs(c.h - (nowK.h || 0)) > 0.03 || Math.abs(c.th - (nowK.th || 0)) > 0.4 || Math.abs(c.phi - (nowK.p || 0)) > 0.6) { nowK.h = c.h; nowK.th = c.th; nowK.p = c.phi; shadows(); }
  }
  const r = keyL.shadow.camera.right, gy = f.g.position.y; CLOUDS.step(dt, 0, isAir() && cur ? cur.kt * GE.KT : 0); keyL.position.set(0.42, 0.62, 0.55).normalize().multiplyScalar(r * 3 + 20); keyL.position.y += gy; keyL.position.z += f.g.position.z; keyL.target.position.set(-b * 0.08, gy, f.g.position.z); hemiL.intensity = TH.hemi * (pl === 'look' ? 0.55 : 0.85); keyL.intensity = TH.key * (pl === 'look' ? 1.35 : 1.5);
}
