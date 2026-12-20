// Ablauf in der Zeit: Übergang (Steigflug aus Zürich oder Sinkflug nach Zürich) und Flug über die Alpen mit Höhenmesser-
// Fehlern. Dazu die Linien im Bild: wahre Bahn, angezeigte (gedachte) Höhe, Spur am Boden, die Druckfläche.
let TR = null, ER = null, RUN = 30;
const CLIMB = 324, DESC = 172;   // ft je km: Steigflug ≈ 600 ft/NM, Sinkflug ≈ 3° (318 ft/NM)
const TOP = 15000;
// Übergang: Bahn in Punkten alle 0,5 km mit wahrer Höhe (ISA, QNH überall gleich), Einstellung nach Verfahren
function recomputeTrans() {
  const q = S.tq, tl = transLevel(q, TA), pts = [];
  if (S.dir === 'climb') {
    for (let x = 0; x <= 95 + 1e-6; x += 0.5) pts.push({ x, dx: 1, alt: Math.min(TOP, ZRH.elev + CLIMB * x) });
  } else {
    for (let x = 105; x >= 3 - 1e-6; x -= 0.5) pts.push({ x, dx: -1, alt: Math.min(TOP, ZRH.elev + 50 + DESC * (x - 3)) });
  }
  // Einstellung: steigend Standard ab der Übergangshöhe, sinkend QNH ab der Übergangsfläche
  let sw = null;
  for (const p of pts) {
    p.pa = p.alt + paOf(q);
    const std = S.dir === 'climb' ? p.alt >= TA : p.pa > tl * 100 + 0.5;
    p.set = std ? P0 : q; p.ind = indOf(p.pa, p.set);
    if (sw == null && (S.dir === 'climb' ? std : !std)) sw = p;
  }
  TR = { q, tl, pts, sw, tlAlt: altOfFL(tl, q) };
  RUN = 24;
}
function recomputeErr() { ER = errFlight({ qN: S.qN, qS: S.qS, dev: S.dev, lvl: S.lvl, set: S.eset }); RUN = 30; }
const errAt = x => { const P = ER.pts, k = clamp(x - ERX0, 0, P.length - 1.001), i = Math.floor(k), f = k - i, a = P[i], b = P[i + 1] || a; return { x, q: lerp(a.q, b.q, f), pa: lerp(a.pa, b.pa, f), set: lerp(a.set, b.set, f), ind: lerp(a.ind, b.ind, f), isa: lerp(a.isa, b.isa, f), tru: lerp(a.tru, b.tru, f), terr: lerp(a.terr, b.terr, f), clr: lerp(a.clr, b.clr, f) }; };
// Wo das Flugzeug zur Zeit t ist
function sampleAt(t) {
  if (S.mode === 'dat') { const pa = S.alt + paOf(S.qnh); return { x: 6, dx: 1, alt: S.alt, pa, ground: S.alt <= ZRH.elev + 1 }; }
  const u = clamp(t / RUN, 0, 1);
  if (S.mode === 'trans') {
    if (!TR) return null; const P = TR.pts, k = u * (P.length - 1.001), i = Math.floor(k), f = k - i, a = P[i], b = P[i + 1] || a;
    return { x: lerp(a.x, b.x, f), dx: a.dx, alt: lerp(a.alt, b.alt, f), pa: lerp(a.pa, b.pa, f), set: a.set, ind: lerp(a.ind, b.ind, f), ground: a.alt <= ZRH.elev + 60, g: (b.alt - a.alt) / 0.5 };
  }
  if (!ER) return null;
  let x = lerp(ERX0, ERX1, u); const end = ER.hit != null ? ER.hit : null; if (end != null) x = Math.min(x, end);
  const c = errAt(x); c.dx = 1; c.alt = c.tru; c.crash = end != null && x >= end - 1e-6; return c;
}
// Zeitpunkt, an dem die Einstellung wechselt (Übergang) bzw. das Flugzeug am tiefsten über dem Gelände ist (Fehler)
function tAt(k) {
  if (S.mode === 'trans' && TR && k === 'switch' && TR.sw) return TR.pts.indexOf(TR.sw) / (TR.pts.length - 1) * RUN;
  if (S.mode === 'err' && ER && k === 'low' && ER.minAt != null) return (Math.min(ER.minAt, ER.hit != null ? ER.hit : 1e9) - ERX0) / (ERX1 - ERX0) * RUN;
  if (k === 'end') return RUN;
  return 0;
}
const at3 = (x, z, ft) => V(x, Y(ft), z);
const drape = (x, z, dy) => V(x, Y(hGrid(x, z)) + (dy || 0.12), z);
// Fehler: Linien und Druckfläche
function buildErr() {
  const P = ER.pts, z = 0.12;
  const tp = [], bad = []; let cur = null;
  for (const a of P) {
    if (ER.hit != null && a.x > ER.hit + 1) break;
    const v = at3(a.x, z, a.tru); tp.push(v);
    if (a.clr < 1000) { if (!cur) { cur = []; bad.push(cur); } cur.push(v); } else cur = null;
  }
  gTrue.geometry = tubeGeo([{ p: tp, c: '#1d6fe0', a: 1 }].concat(bad.filter(l => l.length > 1).map(p => ({ p, c: '#ff2d3f', a: 1 }))), gTrue.geometry);
  // angezeigte Höhe: so hoch glaubt der Pilot zu sein (ohne Fehler, als gerade Linie)
  gInd.geometry = tubeGeo([{ p: seg(at3(ERX0, z, S.lvl), at3(ERX1, z, S.lvl), 80), c: TH.ink, a: 0.6, dash: 70 }], gInd.geometry);
  const tr = []; for (let x = ERX0; x <= ERX1; x += 0.8) tr.push(drape(x, -0.2, 0.08));
  gTrack.geometry = tubeGeo([{ p: tr, c: '#5a6b80', a: 0.7, dash: 110 }], gTrack.geometry);
  // Druckfläche: quer über den Block, folgt der wahren Höhe der Druckhöhe des Flugzeugs
  const pos = [], idx = [], z0 = -30, z1 = 0.0;
  P.forEach((a, k) => { const y = Y(a.tru); pos.push(a.x, y, z0, a.x, y, z1); if (k) { const b = (k - 1) * 2; idx.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  SHEET.geometry.dispose(); SHEET.geometry = g;
  gSheetEdge.geometry = tubeGeo([{ p: P.map(a => at3(a.x, z0, a.tru)), c: '#7c3aed', a: 0.7 }], gSheetEdge.geometry);
  hitMark.visible = ER.hit != null;
  if (ER.hit != null) { const c = errAt(ER.hit); hitMark.position.set(ER.hit, Y(c.tru), 0); hitMark.scale.setScalar(0.7); }
  dirty = true;
}
// Übergang: Bahn
const gPath = tubes(4.2), gPathTrack = tubes(2);
TRG.add(gPath, gPathTrack);
function buildTrans() {
  const P = TR.pts, a = [], b = []; let sw = false;
  for (const p of P) { const v = at3(p.x, 0, p.alt); (sw ? b : a).push(v); if (p === TR.sw) { sw = true; b.push(v); } }
  gPath.geometry = tubeGeo([{ p: a, c: S.dir === 'climb' ? '#1d6fe0' : '#7c3aed', a: 1 }, { p: b, c: S.dir === 'climb' ? '#7c3aed' : '#1d6fe0', a: 1 }].filter(l => l.p.length > 1), gPath.geometry);
  const tr = []; for (let x = -2; x <= 108; x += 0.8) tr.push(drape(x, 0, 0.08));
  gPathTrack.geometry = tubeGeo([{ p: tr, c: '#5a6b80', a: 0.7, dash: 50 }], gPathTrack.geometry);
  buildSlabs();
}
function placeOwn(dt) {
  const c = sampleAt(S.t); if (!c) return null;
  OWN.position.set(c.x, Y(c.alt) + (c.ground ? 0.004 * OWNK * 0.9 : 0), 0);
  const pitch = S.mode === 'trans' && !c.ground ? Math.atan((c.g || 0) * 0.0003048 * EX) * 0.6 : 0;
  OWN.rotation.set(0, c.dx < 0 ? Math.PI : 0, pitch);
  setGear(c.ground || (S.mode === 'trans' && c.alt < ZRH.elev + 1500) ? 1 : 0);
  spinFans(dt); return c;
}
