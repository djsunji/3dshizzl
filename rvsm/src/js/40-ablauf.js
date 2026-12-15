// Ablauf: wo welches Flugzeug zur Zeit S.t ist, je nach Teil (Flächen, Höhenmessung, Notfälle), und was dazu im Bild steht.

/* ---------- Läufe der Notfälle (gerechnet beim ersten Aufruf) ---------- */
const RUNS = {};
const contOpts = () => ({ slop: S.cont === 'wake' && S.slop, slow: S.cont === 'tcas' && S.slow });
function contRun() { const o = contOpts(), k = S.cont + (o.slop ? ':s' : '') + (o.slow ? ':l' : ''); return RUNS[k] || (RUNS[k] = R.run(S.cont, o)); }
const LEV_T = 80, ALT_T = 60;          // 80 s: so lange braucht der Verkehr für die 20 km der Platten
function runT() { return S.mode === 'levels' ? LEV_T : S.mode === 'alt' ? ALT_T : contRun().T; }
// Flächen und Höhenmessung laufen in Schleife; die Notfälle halten am Ende an
const loops = () => S.mode !== 'cont';
// Wie schnell die Zeit läuft (Sekunden im Modell je Sekunde)
function speed() {
  if (S.mode === 'alt') return Math.abs(S.t - 30) < 3 ? 0.14 : 1.5;
  if (S.mode === 'cont') {
    if (S.cont === 'equip') return S.t > 60 && S.t < 255 ? 6 : 1.5;
    if (S.cont === 'offset') return 2.5;
    if (S.cont === 'wake') { const r = contRun(), h = r.hit; if (h !== null && S.t > h - 4 && S.t < h + 10) return 0.5; return Math.abs(S.t - R.WAKE.tx) < 1.5 ? 0.25 : 2; }
    return 1.2;
  }
  return 1;
}

/* ---------- Flächen: Verkehr auf allen Reiseflughöhen ---------- */
const LEV_SHOW = [260, 450];                       // gezeigter Bereich (FL)
function levelSet() { const L = []; for (let f = LEV_SHOW[0]; f <= LEV_SHOW[1]; f += 10) { const d = R.dirOf(f, S.sep); if (d) L.push([f, d]); } return L; }
const wrap = (v, a, b) => { const w = b - a; return a + ((((v - a) % w) + w) % w); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
function ownLevelPos(t) {
  const u = V(Math.sin(S.trk * DEG), 0, -Math.cos(S.trk * DEG));
  const L = Math.min(Math.abs(u.x) > 0.01 ? PL.W / 2 / Math.abs(u.x) : 1e9, Math.abs(u.z) > 0.01 ? PL.D / 2 / Math.abs(u.z) : 1e9) * 0.92;
  const s = wrap(R.V * (t - LEV_T / 2) * 0.6, -L, L);
  return u.multiplyScalar(s);
}
function placeLevels() {
  PL.cx = 0; PL.D = 6000; PL_SCALE();
  const set = levelSet(), own = S.fl;
  for (const f of FLS) setPlate(f, null);
  for (const [f, d] of set) setPlate(f, f === own ? 'own' : !S.app && Math.abs(f - own) <= 10 ? 'blocked' : d, f === own);
  if (!S.app) for (const f of [own - 10, own + 10]) if (f >= LEV_SHOW[0] && f <= LEV_SHOW[1]) setPlate(f, 'blocked');
  RULER.visible = S.sep === 'rvsm'; RULER.position.set(PL.cx + PL.W / 2 + 300, 0, PL.D / 2);
  freeSlots();
  for (const [f, d] of set) {
    if (f === own || (!S.app && Math.abs(f - own) <= 10)) continue;
    const dir = d === 'E' ? 1 : -1, n = f >= 290 && f <= 410 ? 2 : 1;
    for (let k = 0; k < n; k++) {
      const type = hash(f + k * 7) < 0.4 ? 'b777' : 'a321', s = slot(type);
      const x = wrap(hash(f * 3 + k) * PL.W + k * PL.W / 2 + dir * R.V * S.t, -PL.W / 2, PL.W / 2);
      poseSlot(s, x, Y(f * 100), (hash(f + 2) - 0.5) * 300, d === 'E' ? 90 : 270, 0, COL[d]);
      s.fl = f; s.d = d;
    }
  }
  const p = ownLevelPos(S.t);
  poseSlot(OWN, p.x, Y(own * 100) + R.fte(S.t, true, false, 0.4) * FT, p.z, S.trk, 0, COL.own);
  BUFFER.visible = !S.app && S.plates; BUFFER.position.set(PL.cx, Y(own * 100), 0); BUFFER.scale.set(PL.W, 3900 * FT, PL.D);
  TVE_OWN.visible = TVE_777.visible = GAP.visible = GAP_END[0].visible = GAP_END[1].visible = false;
  TRACK_C.visible = TRACK_O.visible = PATH.visible = false; WAKES.forEach(w => w.visible = false);
  return { k: 'levels', own: { x: p.x, h: own * 100, z: p.z } };
}
function PL_SCALE() { for (const f of FLS) { const g = PLATES[f].g; g.scale.set(PL.W, 1, PL.D); g.position.x = PL.cx; } }

/* ---------- Höhenmessung: eigenes Flugzeug auf FL350, 777 auf FL360 kommt entgegen ---------- */
function altState(t) {
  const fo = R.fte(t, S.ap, S.turb, 0), f7 = R.fte(t, true, S.turb, 2.1);
  const h = 35000 - S.ase + fo, h7 = 36000 - S.ase2 + f7;
  return { h, ind: h + S.ase, fte: fo, ase: S.ase, tve: h - 35000, h7, tve7: h7 - 36000, gap: h7 - h, x7: -2 * R.V * (t - 30) };
}
function placeAlt() {
  PL.cx = 0; PL.D = 6000; PL_SCALE();
  const a = altState(S.t);
  for (const f of FLS) setPlate(f, null);
  for (let f = 330; f <= 380; f += 10) setPlate(f, f === 350 ? 'own' : R.dirOf(f, 'rvsm'), f === 350 || f === 360);
  RULER.visible = false; BUFFER.visible = false;
  freeSlots();
  const s = slot('b777'); poseSlot(s, a.x7, Y(a.h7), 0, 270, 0, COL.W); s.fl = 360;
  poseSlot(OWN, 0, Y(a.h), 0, 90, S.turb ? 4 * Math.sin(S.t * 2.3) : 0, COL.own);
  CLOUD_T.offset.x = -(S.t * R.V / 5667) % 1;
  // Fehlerbalken: Abstand der wahren Höhe von der Fläche
  const c = v => Math.abs(v) >= 300 ? COL.bad : Math.abs(v) >= 200 ? COL.amber : COL.ok;
  setBar(TVE_OWN, -26, Y(35000), Y(a.h), 0); TVE_OWN.material.color.copy(lin(c(a.tve))); TVE_OWN.material.emissive.copy(lin(c(a.tve)));
  setBar(TVE_777, a.x7 + 40, Y(36000), Y(a.h7), 0); TVE_777.material.color.copy(lin(c(a.tve7))); TVE_777.material.emissive.copy(lin(c(a.tve7)));
  const y0 = Y(a.h) + 6, y1 = Y(a.h7) - 9; setBar(GAP, 0, y0 + 4.5, y1 - 4.5, -30);
  GAP_END[0].position.set(0, y1 - 4.5, -30); GAP_END[1].position.set(0, y0 + 4.5, -30); GAP_END.forEach(m => m.visible = true);
  const gc = a.gap < 500 ? COL.bad : a.gap < 800 ? COL.amber : '#ffffff'; GAP.material.color.copy(lin(gc)); GAP.material.emissive.copy(lin(gc));
  TRACK_C.visible = TRACK_O.visible = PATH.visible = false; WAKES.forEach(w => w.visible = false);
  return { k: 'alt', a, own: { x: 0, h: a.h, z: 0 } };
}

/* ---------- Notfälle ---------- */
const CONT_FL = { equip: [270, 380], offset: [320, 370], wake: [330, 370], tcas: [300, 350] };
function placeCont() {
  const r = contRun(), p = R.at(r, S.t);
  PL.cx = p.x + 6000; PL.D = S.cont === 'offset' ? 26000 : 6000; PL_SCALE();
  for (const f of FLS) setPlate(f, null);
  const [a, b] = CONT_FL[S.cont];
  for (let f = a; f <= b; f += 10) { const d = R.dirOf(f, 'rvsm'); if (!d) continue; const blocked = p.buffer && Math.abs(f * 100 - 35000) === 1000; setPlate(f, blocked ? 'blocked' : f * 100 === Math.round(p.sel / 100) * 100 ? 'own' : d, f * 100 === p.sel); }
  RULER.visible = S.cont === 'equip'; RULER.position.set(PL.cx + PL.W / 2 + 300, 0, PL.D / 2);
  freeSlots();
  for (const tr of r.tr) {
    const q = R.trPos(tr, S.t); if (p.buffer && Math.abs(tr.fl * 100 - 35000) <= 1000 && S.t > 40) continue;
    const s = slot(tr.type); poseSlot(s, q.x, Y(q.h), q.z, tr.dir > 0 ? 90 : 270, 0, tr.dir > 0 ? COL.E : COL.W); s.fl = tr.fl;
  }
  poseSlot(OWN, p.x, Y(p.h), p.z, p.psi, p.ph, COL.own);
  BUFFER.visible = !!p.buffer && S.plates; BUFFER.position.set(PL.cx, Y(p.h), 0); BUFFER.scale.set(PL.W, 3900 * FT, PL.D);
  TVE_OWN.visible = TVE_777.visible = GAP.visible = GAP_END[0].visible = GAP_END[1].visible = false;
  // Offset: Mittellinie und versetzte Spur auf der Höhe von FL350, dazu der geflogene Weg
  if (S.cont === 'offset') { setLine(TRACK_C, V(p.x - 30000, Y(35000), 0), V(p.x + 60000, Y(35000), 0)); setLine(TRACK_O, V(p.x - 30000, Y(35000), r.off), V(p.x + 60000, Y(35000), r.off)); setPath(r.run, S.t); }
  else if (S.cont === 'wake') { setLine(TRACK_C, V(p.x - 30000, Y(35000), 0), V(p.x + 60000, Y(35000), 0)); TRACK_O.visible = false; if (S.slop) setLine(TRACK_O, V(p.x - 30000, Y(35000), r.zOwn), V(p.x + 60000, Y(35000), r.zOwn)); PATH.visible = false; }
  else { TRACK_C.visible = TRACK_O.visible = false; PATH.visible = false; }
  if (S.cont === 'wake') {
    const tr = r.tr[0], q = R.trPos(tr, S.t), am = R.WAKE.life;
    setWake({ x: q.x + 30, y: Y(36000) - 4, z: 0 }, { x: q.x + R.V * am, y: Y(R.wakeH(360, am)), z: 0 }, S.t * 0.8);
  } else WAKES.forEach(w => w.visible = false);
  CLOUD_T.offset.x = 0;
  return { k: 'cont', r, p, own: { x: p.x, h: p.h, z: p.z } };
}
