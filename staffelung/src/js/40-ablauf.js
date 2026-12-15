// Ablauf: der Lauf des gewählten Falls (aus 05-rechnen.js), wo welches Flugzeug zur Zeit S.t ist und welche Marken dazu im Bild stehen.

/* ---------- Fall und Lauf ---------- */
const CASE = { long: 'lc', lat: 'la', radar: 'rc', nat: 'nc' };
const cs = () => S[CASE[S.mode]];
function opts() {
  const c = cs();
  if (S.mode === 'long') return c === 'opp' ? { pass: S.pass } : c === 'mnt' ? { gap: S.gap, dm: S.dm } : { gap: S.gap, dv: S.dv, fix: S.fix };
  if (S.mode === 'lat') return { ang: S.ang };
  if (S.mode === 'radar') return c === 'cross' ? { rmin: S.rmin, vec: S.vec } : { rmin: S.rmin, vec: S.vec, lost: S.lost };
  return c === 'ots' ? { pbcs: S.pbcs } : c === 'slop' ? { off: S.off, slop2: S.slop2 } : { dev: S.dev, dir: S.dir };
}
const RUNS = {};
function curRun() { const k = cs() + JSON.stringify(opts()); if (!RUNS[k]) { RUNS[k] = R.run(cs(), opts()); } return RUNS[k]; }
function runT() { return curRun().T; }
const loops = () => S.mode === 'nat' && S.nc === 'ots';
// Wie schnell die Zeit läuft (Sekunden im Modell je Sekunde)
function speed() {
  const r = curRun(), c = cs();
  if (c === 'slop') return Math.abs(S.t - r.P) < 12 ? 0.6 : 8;
  if (c === 'lat') return 12;
  if (c === 'vor' || c === 'ndb' || c === 'dr') return Math.abs(S.t - (r.okAt || -99)) < 8 ? 3 : 10;
  if (c === 'cross') return Math.abs(S.t - r.tcpa) < 30 ? 8 : 24;
  if (c === 'wx') return 16;
  if (c === 'trail') return 24;
  if (c === 'ots') return 30;
  return 45;
}

/* ---------- Flugzeuge setzen ---------- */
function placeAc(r, t) {
  freeSlots();
  const out = [];
  for (const a of r.ac) {
    const p = R.at(a.path, t), s = a.own ? OWN : slot(a.type), east = p.psi < 180;
    poseSlot(s, p.x, Y(p.h), p.z, p.psi, p.ph, a.own ? COL.own : east ? COL.E : COL.W);
    s.g.visible = true; s.info = a; s.p = p; out.push({ a, p, s });
  }
  return out;
}
const P3 = (p, dy) => V(p.x, Y(p.h) + (dy || 0), p.z);
const nm = v => (Math.round(v * 10) / 10).toFixed(1) + ' NM';
const mn = v => (Math.round(v * 10) / 10).toFixed(1) + ' min';

/* ---------- Längsstaffelung ---------- */
function placeLong() {
  const r = curRun(), t = S.t; hideMarks();
  const ac = placeAc(r, t), I = r.info(t);
  if (S.lc === 'opp') {
    const own = I.own, tr = I.tr;
    platesAt((own.x + tr.x) / 2, 0, Math.max(60000, Math.abs(own.x - tr.x) + 60000), 16000);
    setPlate(360, 'W', true); setPlate(350, 'E', true); setPlate(340, 'W');
    // Fenster ±10 min um das Kreuzen: die Strecke, die das eigene Flugzeug darin fliegt
    const xa = R.at(r.ac[0].path, Math.max(0, r.P - 600)).x, xb = R.at(r.ac[0].path, Math.min(r.T, r.P + 600)).x;
    setBand(WINB, V(xa, Y(35500), 0), V(xb, Y(35500), 0), 16, COL.bad);
    setLabel(WLB, 'No level change through FL350', '10 min before and after passing');
    if (S.pass && t >= r.P) { setBand(GAPB, P3(tr, -10), P3(own, -10), 14, t >= r.allow ? COL.ok : COL.amber); setLabel(GLB, nm(I.d) + ' apart', 'passed: DME confirms'); }
    return { k: 'long', r, I, ac };
  }
  const L = I.lead, F = I.fol, vF = r.vF * R.KT;
  platesAt((L.x + F.x) / 2, 0, Math.abs(L.x - F.x) + 50000, 14000);
  setPlate(350, 'E', true); setPlate(360, 'W'); setPlate(340, 'W');
  const col = I.ok ? COL.ok : COL.bad;
  setBand(GAPB, P3(F, -8), P3(L, -8), 17, col);
  setLabel(GLB, I.req.u === 'NM' ? nm(I.dNm) : mn(I.dMin) + ' · ' + nm(I.dNm), I.ok ? 'separated' : 'less than ' + I.req.v + ' ' + I.req.u);
  GLB.d.style.setProperty('--c', col);
  // Tor beim Minimum vor dem hinteren Flugzeug
  const dq = I.req.u === 'NM' ? I.req.v * NM : I.req.v * 60 * vF, gp = V(F.x + dq, Y(35000), 0);
  setBand(REQB, P3(F, 12), V(gp.x, Y(35000) + 12, 0), 3);
  setGate(REQG, gp, 90, pxW(gp, 46), pxW(gp, 60), col);
  setLabel(QLB, 'Minimum ' + I.req.v + ' ' + I.req.u, I.req.u === 'min' ? '= ' + nm(dq / NM) + ' at ' + Math.round(r.vF) + ' kt' : I.req.why);
  QLB.d.style.setProperty('--c', col);
  if (S.lc === 'dme') { STATION.set('vor', 0, 0, 0.001, false); STATION.ring.visible = STATION.inner.visible = false; setLabel(SLB, 'DME', ''); }
  return { k: 'long', r, I, ac };
}

/* ---------- Seitenstaffelung ---------- */
function placeLat() {
  const r = curRun(), t = S.t; hideMarks();
  const ac = placeAc(r, t), I = r.info(t), L = r.L;
  platesAt(30 * NM, 0, 80 * NM, 60 * NM);
  setPlate(350, 'E', true); setPlate(360, 'W');
  STATION.set(S.la, 0, 0, L.dist, I.est); STATION.ring.visible = STATION.inner.visible = true;
  setLabel(SLB, L.dist + ' NM from the ' + (S.la === 'dr' ? 'fix' : L.name), I.est ? 'lateral separation exists' : 'not yet');
  SLB.d.style.setProperty('--c', I.est ? COL.ok : '#ffffff');
  for (const [i, sg] of [[0, -1], [1, 1]]) {
    const psi = 90 + sg * r.ang / 2, e = V(Math.sin(psi * DEG) * 45 * NM, Y(35000), -Math.cos(psi * DEG) * 45 * NM);
    setBand(RAD[i], V(0, Y(35000), 0), e, 3, I.est ? COL.ok : r.okAt === null ? COL.bad : '#ffffff');
  }
  // Abstand der beiden quer gemessen
  if (I.gap > 0.3) { setBand(GAPB, P3(I.a, 0), V(I.b.x, Y(35000), I.b.z), 14, I.est ? COL.ok : COL.amber); setLabel(GLB, nm(I.gap) + ' apart', I.vert >= 999 ? '1000 ft vertical' : 'same level'); GLB.d.style.setProperty('--c', I.est ? COL.ok : COL.amber); }
  return { k: 'lat', r, I, ac };
}

/* ---------- Radar ---------- */
function placeRadar() {
  const r = curRun(), t = S.t; hideMarks();
  const ac = placeAc(r, t), I = r.info(t), own = I.own, tr = I.tr;
  if (S.rc === 'cross') {
    platesAt(0, 0, 120 * NM, 120 * NM); setPlate(350, 'E', true);
    const col = I.d < I.rmin ? COL.bad : I.d < I.rmin + 2 ? COL.amber : COL.ok;
    PUCK.set(P3(own), I.rmin, col);
    setLabel(PLB, I.rmin + ' NM · ±1000 ft', 'radar separation');
    setBand(GAPB, P3(own, -20), P3(tr, -20), 14, col); setLabel(GLB, nm(I.d), I.d < I.rmin ? 'less than ' + I.rmin + ' NM' : 'separated'); GLB.d.style.setProperty('--c', col);
    const pts = []; for (let k = 0; k <= t; k += 6) { const p = R.at(r.ac[0].path, k); pts.push({ x: p.x, y: Y(35000) - 25, z: p.z }); } setTrail(PATHS[0], pts, 3);
    return { k: 'radar', r, I, ac };
  }
  platesAt(own.x + 45 * NM, 0, 130 * NM, 30 * NM); setPlate(350, 'E', true); if (S.lost) setPlate(330, 'E');
  const col = I.ok ? (I.vert ? COL.ok : I.d < I.rmin + 2 && !I.proc ? COL.amber : COL.ok) : COL.bad;
  if (!I.proc) { PUCK.set(P3(own), I.rmin, col); setLabel(PLB, I.rmin + ' NM · ±1000 ft', 'radar separation'); }
  else {
    // ohne Radar: 10 min (Machzahl-Technik) vor dem eigenen Flugzeug
    const dq = 10 * 60 * own.v * R.KT, gp = V(own.x + dq, Y(35000), 0);
    setBand(REQB, P3(own, 12), V(gp.x, Y(35000) + 12, 0), 3); setGate(REQG, gp, 90, pxW(gp, 46), pxW(gp, 60), I.vert ? COL.ok : COL.bad);
    setLabel(QLB, 'Procedural: 10 min', '= ' + nm(dq / NM) + ' ahead'); QLB.d.style.setProperty('--c', I.vert ? COL.ok : COL.bad);
  }
  setBand(GAPB, P3(own, -20), P3(tr, -20), 14, col); setLabel(GLB, nm(I.d), I.vert ? '1000 ft vertical' : I.ok ? 'separated' : 'not separated'); GLB.d.style.setProperty('--c', col);
  return { k: 'radar', r, I, ac };
}

/* ---------- Nordatlantik ---------- */
function placeNat() {
  const r = curRun(), t = S.t; hideMarks();
  const ac = placeAc(r, t), I = r.info(t), own = I.own;
  if (S.nc === 'ots') {
    platesAt(own.x, 0, 400 * NM, 160 * NM);
    r.tracks.forEach((k, i) => {
      const b = TRK[i]; setBand(b, V(own.x + 220 * NM, Y(35000) - 40, k.z * NM), V(own.x - 220 * NM, Y(35000) - 40, k.z * NM), k.pb && S.pbcs ? 3 : 4, k.pb && S.pbcs ? '#9cc8ff' : '#ffffff');
      b.userData.lt = true; b.userData.lp = V(own.x - (S.view === 'top' ? 0.35 : 0.16) * camera.position.distanceTo(controls.target), Y(35000), k.z * NM);
      setLabel(TLB[i], 'Track ' + k.n, k.pb && S.pbcs ? 'PBCS · FL350–390' : '1° · 60 NM');
    });
    // eigener Track: Abstand zum nächsten Flugzeug davor auf FL350
    if (I.ahead !== null) {
      const d = I.ahead * 60 * R.tas(0.8) * R.KT, L = V(own.x - d, Y(35000), 0);
      setBand(GAPB, P3(own, -10), V(L.x, Y(35000) - 10, 0), 16, COL.ok); setLabel(GLB, mn(I.ahead) + ' · ' + nm(d / NM), 'Mach number technique'); GLB.d.style.setProperty('--c', COL.ok);
    }
    return { k: 'nat', r, I, ac };
  }
  if (S.nc === 'slop') {
    platesAt(own.x - 20 * NM, 0, 60 * NM, 16 * NM); setPlate(350, 'W', true); setPlate(360, 'W'); setPlate(340, 'W');
    TRK[0].userData.lt = true; TRK[0].userData.lp = V(own.x - 8 * NM, Y(35000), 0); setLabel(TLB[0], 'Track centre line', '');
    setBand(TRK[0], V(own.x + 20 * NM, Y(35000) - 10, 0), V(own.x - 60 * NM, Y(35000) - 10, 0), 3, '#ffffff');
    if (S.off > 0.05) { setBand(TRK[1], V(own.x + 20 * NM, Y(35000) - 10, own.z), V(own.x - 60 * NM, Y(35000) - 10, own.z), 3, COL.own); TRK[1].userData.lt = true; TRK[1].userData.lp = V(own.x - 3 * NM, Y(35000), own.z); setLabel(TLB[1], 'SLOP ' + S.off.toFixed(1) + ' NM right', 'your offset'); }
    if (S.slop2) { const z2 = I.tr.z; setBand(TRK[2], V(own.x + 20 * NM, Y(35000) - 10, z2), V(own.x - 60 * NM, Y(35000) - 10, z2), 3, COL.E); TRK[2].userData.lt = false; }
    const col = r.pass > 0.05 ? COL.ok : COL.bad;
    if (I.d < 25) { setBand(GAPB, P3(own, -5), P3(I.tr, -5), 14, col); setLabel(GLB, nm(I.d), 'apart, ' + nm(I.lat) + ' sideways'); GLB.d.style.setProperty('--c', col); }
    return { k: 'nat', r, I, ac };
  }
  // Gewitter
  platesAt(0, 0, 120 * NM, 50 * NM); setPlate(350, S.dir, true); setPlate(360, S.dir === 'W' ? 'E' : 'W'); setPlate(340, S.dir === 'W' ? 'E' : 'W');
  CELL.g.visible = true; CELL.g.position.set(0, 0, 0);
  setBand(TRK[0], V(-70 * NM, Y(35000) - 20, 0), V(70 * NM, Y(35000) - 20, 0), 3, '#ffffff'); TRK[0].userData.lt = true; TRK[0].userData.lp = V((S.dir === 'W' ? 1 : -1) * 30 * NM, Y(35000), 0); setLabel(TLB[0], 'Track', S.dir === 'W' ? 'westbound' : 'eastbound');
  // 5 NM neben dem Track: dort beginnt der Höhenwechsel
  const sz = (S.dir === 'W' ? -1 : 1) * (S.dev === 'left' ? -1 : 1) * 5 * NM;
  setBand(TRK[1], V(-70 * NM, Y(35000) - 20, sz), V(70 * NM, Y(35000) - 20, sz), 2, COL.amber); TRK[1].userData.lt = true; TRK[1].userData.lp = V((S.dir === 'W' ? 1 : -1) * 22 * NM, Y(35000), sz); setLabel(TLB[1], '5 NM off track', 'change level by 300 ft');
  const pts = []; for (let k = 0; k <= t; k += 5) { const p = R.at(r.ac[0].path, k); pts.push({ x: p.x, y: Y(p.h) - 20, z: p.z }); } setTrail(PATHS[0], pts, 3);
  return { k: 'nat', r, I, ac };
}
