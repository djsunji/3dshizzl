// Driftdown im Bild: Airway und Ausweichroute am Boden, Reiseflug vor dem Ausfall, Bruttoflugbahn (so fliegt das Flugzeug),
// Nettobahn (gestrichelt, rot wo sie die 2,000 ft nicht hält), die Mindesthöhe über dem Korridor (±5 NM) als Band und ein
// Vorhang unter der Bruttobahn. Dazu Ablauf in der Zeit und die Karte der Entscheidungen (welcher Weg reicht wo).
let DD = null, DM = null, DMkey = '', DP = null, RUN = 30, RATE = 10, S0 = 0;
const MAIN = polyline([[GEO.x0 + 2, 0], [GEO.dest.x, 0]]);
const PATHS = group(scene);
const gTrack = tubes(2.2), gPre = tubes(4), gGross = tubes(4.5), gNet = tubes(3.2), gGhost = tubes(2);
[gTrack, gPre, gGross, gNet, gGhost].forEach(m => PATHS.add(m));
const floorMat = new T.MeshBasicMaterial({ color: new T.Color('#f2a516'), transparent: true, opacity: 0.2, side: T.DoubleSide, depthWrite: false });
const curtMat = new T.MeshBasicMaterial({ color: new T.Color('#16a34a'), transparent: true, opacity: 0.1, side: T.DoubleSide, depthWrite: false });
const FLOOR = new T.Mesh(new T.BufferGeometry(), floorMat), CURT = new T.Mesh(new T.BufferGeometry(), curtMat);
FLOOR.renderOrder = 2; CURT.renderOrder = 1; PATHS.add(FLOOR, CURT);
const gFloorEdge = tubes(1.6); PATHS.add(gFloorEdge);

const ddOpts = () => ({ m: S.m, fl: S.fl, sF: S.sF, route: S.route, strat: S.strat, wind: S.wind, dT: S.dT, ai: S.ai });
// Punkt der Route im Bild
const at3 = (x, z, ft) => V(x, Y(ft), z);
const drape = (x, z, dy) => V(x, Y(hGrid(x, z)) + (dy || 0.12), z);
function recompute() {
  if (S.route === 'esc' && S.sF > ESKAP) S.route = 'cont';
  DD = driftdown(ddOpts());
  S0 = Math.max(GEO.x0 + 4, S.sF - PRE);
  const tot = (S.sF - S0) + DD.rt.L; RATE = clamp(tot / 30, 6, 12); RUN = tot / RATE;
  // Karte der Entscheidungen nur neu, wenn sich Flugzeug oder Wetter ändern (nicht Ort und Weg)
  const key = [S.m, S.fl, S.strat, S.wind, S.dT, S.ai].join('/');
  if (key !== DMkey) {
    DMkey = key; DM = decisionMap(Object.assign(ddOpts(), {}), ['cont', 'back', 'esc'], 5);
    const c = DM.cont; DP = null;
    for (let i = c.length - 1; i >= 0; i--) { if (c[i].clr < 1990) { DP = i < c.length - 1 ? c[i + 1].s : null; break; } }
  }
  buildPaths();
}
// Wie weit (km nach dem Ausfall) und wo das Flugzeug zur Zeit t ist
function sampleAt(t) {
  if (!DD) return null;
  const d = clamp(t, 0, RUN) * RATE, pre = S.sF - S0;
  if (d < pre) { const x = S0 + d; return { ph: 'cruise', x, z: 0, dx: 1, dz: 0, hg: S.fl, hn: S.fl, u: -1, terr: hGrid(x, 0), g: 0 }; }
  const u = d - pre, P = DD.pts, k = clamp(u / 0.5, 0, P.length - 1.001), i = Math.floor(k), f = k - i, a = P[i], b = P[i + 1] || a, p = DD.rt.at(u);
  const hg = lerp(a.hg, b.hg, f), hn = lerp(a.hn, b.hn, f);
  return { ph: a.fin ? 'final' : 'drift', x: p.x, z: p.z, dx: p.dx, dz: p.dz, hg, hn, u, terr: lerp(a.terr, b.terr, f), g: a.g, gn: a.gn, ve: a.ve, vt: a.vt, pt: a };
}
function buildPaths() {
  const rt = DD.rt, P = DD.pts, col = ROUTES[S.route].c;
  // Spuren am Boden: Airway grau, Ausweichroute braun, gewählter Weg in seiner Farbe
  const tr = [], step = 0.6;
  const along = (pl, s0, s1, c, a, dash) => { const p = []; for (let s = s0; s <= s1 + 1e-6; s += step) { const q = pl.at(s); p.push(drape(q.x, q.z)); } tr.push({ p, c, a, dash }); };
  along(MAIN, 0, MAIN.L, '#5a6b80', 0.75, Math.round(MAIN.L / 2.2));
  const vr = polyline(VALLEY.concat([[GEO.dest.x, 0]])); along(vr, 0, vr.L, '#b45309', 0.75, Math.round(vr.L / 2.2));
  along(rt, 0, rt.L, col, 0.95, 0);
  gTrack.geometry = tubeGeo(tr, gTrack.geometry);
  // Reiseflug vor dem Ausfall und die geplante Fortsetzung (blass)
  gPre.geometry = tubeGeo([{ p: seg(at3(S0, 0, S.fl), at3(S.sF, 0, S.fl), 20), c: TH.ink, a: 0.9 }], gPre.geometry);
  gGhost.geometry = tubeGeo([{ p: seg(at3(S.sF, 0, S.fl), at3(GEO.dest.x, 0, S.fl), 60), c: TH.ink, a: 0.28, dash: 40 }], gGhost.geometry);
  // Brutto und Netto
  const gp = [], np = [], nBad = [];
  let cur = null;
  for (const a of P) {
    const q = rt.at(a.s); gp.push(at3(q.x, q.z, a.hg));
    const v = at3(q.x, q.z, a.hn), bad = !a.fin && rt.L - a.s >= 20 && a.hn - a.terr < 1990;
    np.push(v);
    if (bad) { if (!cur) { cur = []; nBad.push(cur); } cur.push(v); } else cur = null;
  }
  gGross.geometry = tubeGeo([{ p: gp, c: col, a: 1 }], gGross.geometry);
  gNet.geometry = tubeGeo([{ p: np, c: '#d6246e', a: 0.95, dash: Math.round(rt.L / 2.5) }].concat(nBad.filter(l => l.length > 1).map(p => ({ p, c: '#ff2d3f', a: 1 }))), gNet.geometry);
  // Band: 2,000 ft über dem höchsten Gelände im Korridor (±5 NM), bis 20 km vor dem Platz
  const fp = [], fi = [], edge = [], hw = CORR;
  for (let s = 0, k = 0; s <= rt.L - 20 + 1e-6; s += 1, k++) {
    const q = rt.at(s), y = Y(corrAt(DD.C, s) + 2000), nx = -q.dz, nz = q.dx;
    fp.push(q.x + nx * hw, y, q.z + nz * hw, q.x - nx * hw, y, q.z - nz * hw); edge.push(V(q.x, y, q.z));
    if (k) { const b = (k - 1) * 2; fi.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); }
  }
  const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.Float32BufferAttribute(fp, 3)); fg.setIndex(fi);
  FLOOR.geometry.dispose(); FLOOR.geometry = fg;
  gFloorEdge.geometry = tubeGeo([{ p: edge, c: '#d48806', a: 0.9, dash: Math.round(edge.length / 2) }], gFloorEdge.geometry);
  // Vorhang unter der Bruttobahn
  const cp = [], ci = [];
  P.forEach((a, k) => { if (k % 2) return; const q = rt.at(a.s); cp.push(q.x, Y(a.hg), q.z, q.x, Y(hGrid(q.x, q.z)), q.z); const n = cp.length / 6 - 1; if (n) { const b = (n - 1) * 2; ci.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); } });
  const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(cp, 3)); cg.setIndex(ci);
  CURT.geometry.dispose(); CURT.geometry = cg; curtMat.color.set(col);
  // Marken
  const fy = Y(S.fl), gy = Y(hGrid(S.sF, 0));
  failPole.userData.set(S.sF, 0, gy, fy); failRing.position.set(S.sF, fy, 0);
  eskPole.userData.set(ESKAP, 0, Y(hGrid(ESKAP, 0)), Y(hGrid(ESKAP, 0) + 4500));
  dpPole.visible = DP != null; if (DP != null) dpPole.userData.set(DP, 0, Y(hGrid(DP, 0)), fy * 0.92);
  dirty = true;
}
// Lage des Flugzeugs im Driftdown
function placeOwnDD(dt) {
  const c = sampleAt(S.t); if (!c) return;
  OWN.position.set(c.x, Y(c.hg), c.z);
  const pitch = c.ph === 'cruise' ? 0 : Math.atan(Math.min(0, c.g || 0) * EX) * 0.6;
  OWN.rotation.set(0, Math.atan2(-c.dz, c.dx), pitch);
  const failed = c.ph !== 'cruise';
  spinFans(dt, failed); setYaw(failed ? 0.18 : 0);
  return c;
}
