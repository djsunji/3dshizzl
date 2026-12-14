// Ablauf: rechnet für den gewählten Teil (Wirbel, Staffelung, Microburst) alles voraus und stellt zur Zeit S.t
// die Flugzeuge, die Wirbel, den Querschnitt und den Microburst ins Bild.
let RUN = null;
const SIT = {
  app: { n: 'Approach and landing', s: 'Flaps and gear down, 3° glide path to runway 27' },
  to: { n: 'Take-off', s: 'From brake release on runway 27' },
  alt: { n: 'Level at 3,000 ft', s: 'Clean, about 200 kt (C172: 100 kt)' },
};
const ALT_KT = { heavy: 210, e195: 200, c172: 100 };
const BURST_N = { mod: 'Moderate', strong: 'Strong', severe: 'Severe' };
function recompute() {
  const t0 = performance.now();
  if (S.mode === 'wake') {
    const w = S.wk; let tr, T, kt, flaps = true;
    if (w.sit === 'app') { tr = WK.approach(w.gen, { x0: Math.round(AC[w.gen].vapp * KT * 42), t0: 0, hw: w.hw }); T = tr[tr.length - 1].t + 80; }
    else if (w.sit === 'to') { tr = WK.takeoff(w.gen, { t0: 0, tMax: 80, hw: w.hw }); T = 150; }
    else { kt = ALT_KT[w.gen]; tr = WK.level(w.gen, { hft: 3000, kt, tMax: 200, x0: -16000, hw: w.hw, flaps: false }); T = 200; flaps = false; }
    const W = WK.wake(w.gen, tr, { air: w.air, hw: w.hw, xw: w.xw, tMax: T + 5, kt, flaps });
    RUN = { kind: 'wake', tr, W, T, gen: w.gen, sit: w.sit, E: wakeEvents(tr, W, w) };
  } else if (S.mode === 'sep') {
    const p = S.sp, r = WK.spacing({ kind: p.kind, lead: p.lead, foll: p.foll, sep: p.sep, tech: p.tech, xw: p.xw, hw: p.hw, air: p.air });
    RUN = Object.assign({ kind: 'sep', p: Object.assign({}, p) }, r);
    RUN.E = sepEvents(RUN);
  } else {
    const w = S.ws, r = WK.shear({ kind: w.kind, dv: WK.BURSTS[w.str], crew: w.crew });
    RUN = { kind: 'shear', R: r, T: r.T + 2, E: r.ev.map(e => Object.assign({}, e)), w: Object.assign({}, w) };
  }
  RUN.ms = performance.now() - t0;
  buildStatic();
  dirty = true;
}
// Ereignisse für die Liste und die Ansage
function wakeEvents(tr, W, w) {
  const E = [], a = AC[w.gen], b = W.base;
  if (w.sit === 'app') {
    E.push({ t: 0, k: 'go', b: 'Vortices behind the wing tips', s: `${a.short}: ${Math.round(b.G0)} m²/s, they sink at about ${fpm(b.w0)}`, c: 'blue' });
    const td = tr.find(p => p.td); if (td) E.push({ t: td.t, k: 'td', b: 'Touch-down', s: 'The wing still lifts: vortices until the nose wheel is down', c: 'blue' });
    const nw = tr.find(p => p.td && p.lift < 0.05); if (nw) E.push({ t: nw.t, k: 'nw', b: 'Nose wheel down', s: 'No more lift, no more vortices', c: 'green' });
    E.push({ t: (td ? td.t : 40) + 25, k: 'ge', b: 'Ground effect', s: w.xw ? `The ${w.xw} kt crosswind holds the upwind vortex near the runway` : 'The vortices reach the ground and move apart at 2 to 3 kt', c: 'amber' });
  } else if (w.sit === 'to') {
    const r = tr.find(p => p.rot), l = tr.find(p => p.lof);
    E.push({ t: 0, k: 'go', b: 'Brake release', s: 'No lift yet: no vortices on the take-off run', c: 'blue' });
    if (r) E.push({ t: r.t, k: 'rot', b: 'Rotation', s: `${fmt(r.x)} m from the start: the vortices begin here`, c: 'amber' });
    if (l) E.push({ t: l.t, k: 'lof', b: 'Lift-off', s: 'A following aircraft should be airborne before this point', c: 'blue' });
  } else {
    E.push({ t: 0, k: 'go', b: 'Level at 3,000 ft', s: `${a.short} clean at ${ALT_KT[w.gen]} kt: ${Math.round(b.G0)} m²/s`, c: 'blue' });
    const lv = findLevel(W); if (lv) E.push({ t: lv.t, k: 'lvl', b: 'Vortices level off', s: `About ${fmt(lv.d / FT)} ft below the flight path`, c: 'amber' });
    const dec = findDecay(W); if (dec) E.push({ t: dec, k: 'dec', b: 'Vortices break up', s: 'Turbulence of the air destroys them', c: 'green' });
  }
  return E.sort((x, y) => x.t - y.t);
}
// Wann der erste Querschnitt nicht mehr sinkt (für die Höhe) und wann er zerfällt
function findLevel(W) { const s = W.S[0]; if (!s || !s.run) return null; let prev = s.run[1];
  for (let k = 1; k < s.run.length / 5; k++) { const y = s.run[k * 5 + 1]; if (prev - y < 0.08 * W.ds) return { t: s.tg + k * W.ds, d: s.h - y }; prev = y; } return null; }
function findDecay(W) { const s = W.S[0]; if (!s || !s.run) return null; for (let k = 0; k < s.run.length / 5; k++) if (s.run[k * 5 + 4] < GMIN) return s.tg + k * W.ds; return null; }
function sepEvents(r) {
  const p = r.p, E = [], L = AC[p.lead], F = AC[p.foll], e = r.enc;
  if (p.kind === 'arr') {
    E.push({ t: 0, k: 'go', b: `${p.sep} NM behind the ${L.short}`, s: `${F.short} 3.8 NM from the threshold, ${p.tech === 'low' ? 'below the glide path' : p.tech === 'beyond' ? 'aiming beyond the leader\'s touch-down point' : 'on the glide path'}`, c: 'blue' });
    const tdL = r.trL.find(q => q.td); if (tdL && tdL.t > 0) E.push({ t: tdL.t, k: 'tdl', b: `${L.short} touches down`, s: `${fmt(tdL.x - RW.thr)} m beyond the threshold`, c: 'blue' });
  } else {
    const rl = r.trL.find(q => q.rot), lf = r.trL.find(q => q.lof), rf = r.trF.find(q => q.rot), lff = r.trF.find(q => q.lof);
    E.push({ t: 0, k: 'go', b: `${L.short} starts its take-off`, s: `${F.short} waits on the runway`, c: 'blue' });
    if (rl) E.push({ t: rl.t, k: 'rot', b: `${L.short} rotates`, s: `${fmt(rl.x)} m from the start: its vortices begin`, c: 'amber' });
    if (lf) E.push({ t: lf.t, k: 'lof', b: `${L.short} lifts off`, s: `The clock for the ${p.sep} s starts`, c: 'blue' });
    E.push({ t: r.trF[0].t, k: 'go2', b: `${F.short} starts its take-off`, s: p.tech === 'late' ? 'Heavy and slow: rotates late, climbs flat' : 'Plans to rotate before the leader\'s rotation point', c: 'blue' });
    if (rf) E.push({ t: rf.t, k: 'rot2', b: `${F.short} rotates`, s: `${fmt(rf.x)} m from the start (leader: ${rl ? fmt(rl.x) : '–'} m)`, c: rl && rf.x < rl.x ? 'green' : 'amber' });
  }
  if (e.maxR > 0.12) {
    const big = e.maxBank > 30 || e.maxR > 1;
    E.push({ t: e.tMax, k: 'enc', b: big ? 'Wake encounter: upset' : e.maxR > 0.5 ? 'Wake encounter: strong roll' : 'Wake encounter: light roll', s: `Vortex roll ${Math.round(e.maxR * 100)} % of full aileron, bank up to ${Math.round(e.maxBank)}°`, c: big ? 'red' : e.maxR > 0.5 ? 'amber' : 'blue' });
  }
  const tdF = r.trF.find(q => q.td); if (tdF) E.push({ t: tdF.t, k: 'tdf', b: `${F.short} touches down`, s: `${fmt(tdF.x - RW.thr)} m beyond the threshold`, c: 'green' });
  return E.sort((x, y) => x.t - y.t);
}

/* ---------- Marken an der Spur: Alter und Höhe unter der Flugbahn ---------- */
const AGES = [30, 60, 120];
const ageLab = AGES.map((a, k) => { const o = label('tag', () => o.p, () => o.on, 3 + k); o.p = V(); o.on = false; return o; });
function placeAgeTags(L, W) {
  for (let k = 0; k < AGES.length; k++) { const o = ageLab[k]; o.on = false;
    if (!L || RUN.kind !== 'wake') continue;
    const v = L.find(q => q && Math.abs(q.tau - AGES[k]) < 0.51), s = v && W.S[v.i]; if (!v) continue;
    const y = Math.max(v.yL, v.yR), d = (s.h - (v.yL + v.yR) / 2) / FT; if (s.h < 60) continue;
    o.on = true; o.p.set(v.x, y + W.b * 0.25, (v.zL + v.zR) / 2);
    setLabel(o, `${AGES[k]} s old <small>${fmt(d)} ft below the path · ${Math.round(v.g * 100)} %</small>`, strengthCol(v.g));
  }
}

/* ---------- Bild zur Zeit t ---------- */
let wakeT = -1, wakeRun = null, lastL = null;
function buildStatic() {
  // Typen auf die Plätze, Flugbahnen, Microburst
  if (RUN.kind === 'wake') { setType(SA, RUN.gen); }
  else if (RUN.kind === 'sep') { setType(SA, RUN.p.lead); setType(SB, RUN.p.foll); }
  else setType(SA, 'e195');
  setLabel(SA.lab, RUN.kind === 'shear' ? 'A321neo' : AC[SA.type].short + (RUN.kind === 'sep' ? ' <small>leader</small>' : ''), undefined);
  if (RUN.kind === 'sep') setLabel(SB.lab, AC[SB.type].short + ' <small>follower</small>');
  buildBurst(RUN.kind === 'shear' ? RUN.R.B : null);
  if (RUN.kind === 'shear') buildWindArrows(RUN.R); else tubeGeo([], windT.geometry);
  const P = RUN.kind === 'shear' ? RUN.R.tr.map(p => V(p.x, p.y + 0.5, p.z)) : [];
  tubeGeo(P.length > 1 ? [{ p: P, c: '#5b7fbf', a: 0.45 }] : [], pathAll.geometry);
  wakeT = -1; wakeRun = null;
}
// Abstand zwischen Vorder- und Hinterflugzeug im Bild: gestrichelte Linie mit Angabe in NM und Sekunden
const gapT = tubes(2.4); gapT.renderOrder = 34; scene.add(gapT);
const gapLab = label('tag', () => gapLab.p, () => gapLab.on, 2); gapLab.p = V(); gapLab.on = false;
function placeGap(a, b, bh, bz) {
  gapLab.on = false; if (!a || !b) { gapT.visible = false; return; }
  const A = V(a.x, a.h + 3, 0), B = V(b.x, bh + 3, bz || 0), d = A.distanceTo(B); if (d < 60) { gapT.visible = false; return; }
  const p = S.sp, m = sepMin(p), dNM = (a.x - b.x) / NM, behind = (a.x - b.x) / Math.max(b.gs || b.v || 0, 40);
  const ok = p.kind === 'arr' ? dNM >= m.v - 0.05 : true, col = a.td ? '#7b8ba3' : ok ? C.ok : C.amb, n = Math.max(6, Math.round(d / 140)), L = [];
  for (let k = 0; k < n; k++) L.push({ p: [A.clone().lerp(B, k / n), A.clone().lerp(B, (k + 0.55) / n)], c: col, a: 0.9 });
  tubeGeo(L, gapT.geometry); gapT.visible = true;
  gapLab.on = true; gapLab.p.copy(A).lerp(B, 0.5).add(V(0, Math.max(12, d * 0.02), 0));
  let sub = a.td ? 'leader on the runway' : `${fmt(behind)} s behind`;
  if (p.kind === 'dep') { const lf = RUN.trL.find(q => q.lof); sub = lf && S.t > lf.t ? `leader airborne ${fmt(S.t - lf.t)} s` : 'leader on its take-off run'; }
  setLabel(gapLab, `${dNM.toFixed(1)} NM <small>${sub}</small>`, col);
}
const encAt = t => { const tr = RUN.enc.tr; if (!tr.length) return null; const dt = tr.length > 1 ? tr[1].t - tr[0].t : 1, i = clamp(Math.round((t - tr[0].t) / dt), 0, tr.length - 1); return t < tr[0].t ? null : tr[i]; };
let cur = null;                                           // was gerade ist (für Anzeigen)
function place() {
  const t = S.t; cur = { t };
  if (!RUN) return;
  if (RUN.kind !== 'sep') placeGap(null);
  if (RUN.kind === 'wake') {
    const p = WK.at(RUN.tr, t), w = S.wk;
    poseSlot(SA, { x: p.x, h: p.h, th: p.th, gear: p.gear, flap: p.flap, spd: p.td ? 1 : 0 }, true); poseSlot(SB, null, false);
    cur.a = p;
  } else if (RUN.kind === 'sep') {
    const a = WK.at(RUN.trL, t), b = WK.at(RUN.trF, t), e = encAt(t);
    poseSlot(SA, { x: a.x, h: a.h, th: a.th, gear: a.gear, flap: a.flap, spd: a.td ? 1 : 0 }, true);
    poseSlot(SB, { x: b.x, h: e ? e.h : b.h, z: e ? e.z : 0, th: b.th, bank: e ? -e.bank : 0, gear: b.gear, flap: b.flap, spd: b.td ? 1 : 0 }, true);
    cur.a = a; cur.b = b; cur.e = e; placeGap(a, b, e ? e.h : b.h, e ? e.z : 0);
  } else {
    const tr = RUN.R.tr, p = WK.at(tr, t), q = WK.at(tr, t - 0.5) || p;
    let dpsi = (p.psi - q.psi) / 0.5, bank = Math.atan(p.V * dpsi / 9.81) / DEG;
    const gr = p.phase === 'roll' || (p.y < 0.5 && p.end);
    poseSlot(SA, { x: p.x, h: Math.max(0, p.y), z: p.z, yaw: p.psi, th: p.th, bank, gear: p.gear, flap: RUN.R.kind === 'app' ? 1 : 0.5, spd: 0 }, true);
    poseSlot(SB, null, false);
    cur.a = p; cur.bank = bank; cur.ground = gr;
    // geflogener Teil der Bahn
    const done = []; for (const r of tr) { if (r.t > t) break; done.push(V(r.x, r.y + 0.5, r.z)); } done.push(V(p.x, p.y + 0.5, p.z));
    tubeGeo(done.length > 1 ? [{ p: done, c: '#d6246e', a: 1 }] : [], pathDone.geometry);
  }
  // Wirbel
  const W = RUN.W;
  VX.visible = !!W && (S.cores || S.smoke);
  if (W && (wakeT !== t || wakeRun !== RUN)) {
    wakeT = t; wakeRun = RUN;
    const L = stripsAt(W, t);
    coreT.visible = S.cores; smoke.visible = S.smoke;
    if (S.cores) buildCores(L); if (S.smoke) buildSmoke(L, W);
    lastL = L; placeAgeTags(L, W);
  }
  if (!W) placeAgeTags(null);
  cur.L = W ? lastL : null;
  if (W && S.cut) buildCut(W, cutX(), t); else { CUT.visible = false; cutInfo = null; }
  pathDone.visible = RUN.kind === 'shear'; pathAll.visible = RUN.kind === 'shear';
}
// Wo der Querschnitt liegt
function cutX() {
  if (RUN.kind === 'sep') return cur.b ? cur.b.x : 0;
  const s = RUN.sit; if (s === 'app') return RW.thr + 150; if (s === 'alt') return -9000;
  const r = RUN.tr.find(p => p.rot); return (r ? r.x : 1500) + 500;
}
