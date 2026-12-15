// Luftpaket und alles, was es auslöst: Weg über die Alpen (Stau, Wolke, Niederschlag, Föhn), Thermik über dem Mittelland
// (Cumulus bis Cumulonimbus), Auslenkung in freier Luft (stabil, neutral, labil). Dazu Höhenmarken, Dunst unter der Inversion,
// Wind als laufende Punkte und die Diagramm-Tafel neben dem Gelände.
let MD = null;
function envParams(h0) { return { h0, T0: S.T0, elr: S.elr, top: S.top, inv: S.inv, invBase: S.invBase, invDepth: S.invDepth, invDT: S.invDT }; }
const PUSH_K = 40, PUSH_DFT = 1000; // Zeitraffer der Auslenkung, Anfangsauslenkung in ft
function pushTraj(env) {
  const P = pushInit(env, S.h1, S.pSat, 0); P.z = S.h1 + PUSH_DFT * S.pDir;
  const out = [], dtR = 0.5, per = Math.round(0.05 * PUSH_K / dtR); let t = 0;
  for (let i = 0; i <= RUNS.push / 0.05; i++) {
    out.push({ ft: P.z, t: pushTemp(P, P.z), te: env.at(P.z), sat: S.pSat, v: P.v });
    for (let j = 0; j < per; j++) { pushStep(env, P, dtR, 0.0016); if (P.z < GEO.north + 300) { P.z = GEO.north + 300; P.v = 0; } if (P.z > TROPO + 4000) { P.z = TROPO + 4000; P.v = 0; } }
    t += 0.05;
  }
  return out;
}
function compute() {
  if (S.mode === 'oro') { const E = envParams(GEO.south), R = overRidge(E, S.T0, S.Td0, GEO.crest, GEO.north); MD = { E, R, env: R.env }; }
  else if (S.mode === 'conv') { const E = envParams(GEO.north), R = thermal(E, S.heat, S.Td0); MD = { E, R, env: R.env }; }
  else if (S.mode === 'push') { const E = envParams(GEO.north), env = envTable(E); MD = { E, env, traj: pushTraj(env) }; }
  else { const E = envParams(GEO.north), env = envTable(E); MD = { E, env }; }
  MD.zero = zeroLevel(MD.env, MD.E.h0);
  return MD;
}

/* ---------- Ort und Zustand des Pakets zur Zeit t ---------- */
const OR_UP = 0.55;                                  // Anteil des Ablaufs für den Aufstieg im Stau
const xOfS = s => s <= OR_UP ? lerp(-22, 0, s / OR_UP) : lerp(0, 22, (s - OR_UP) / (1 - OR_UP));
const sOfX = x => x <= 0 ? (x + 22) / 22 * OR_UP : OR_UP + x / 22 * (1 - OR_UP);
function runS() { return clamp(S.t / (RUNS[S.mode] || 1), 0, 1); }
function sample() {
  if (!MD) return null; const s = runS(), env = MD.env;
  if (S.mode === 'oro') {
    const R = MD.R;
    if (s <= OR_UP) { const x = xOfS(s), q = interp(R.up, pathFt(x)); return Object.assign({ x, z: 0, te: env.at(q.ft), ph: 'up' }, q); }
    if (R.free) { const u = (s - OR_UP) / (1 - OR_UP), ft = lerp(GEO.crest, R.free, smooth(u, 0, 0.85)), q = interp([R.crest].concat(R.freePath), ft); return Object.assign({ x: 0.6 + u * 1.2, z: 0, te: env.at(q.ft), ph: 'free' }, q); }
    const x = xOfS(s), ft = pathFt(x), dn = R.down.slice().reverse(), q = interp(dn, ft); return Object.assign({ x, z: 0, te: env.at(q.ft), ph: 'down' }, q);
  }
  if (S.mode === 'conv') {
    const R = MD.R, u = smooth(s, 0, 0.78), ft = lerp(R.path[0].ft, R.top, u), q = interp(R.path, ft);
    return Object.assign({ x: GEO.xTh, z: GEO.zTh, te: env.at(q.ft), ph: u >= 1 ? 'top' : 'up' }, q);
  }
  if (S.mode === 'push') { const tr = MD.traj, i = clamp(Math.round(S.t / 0.05), 0, tr.length - 1), q = tr[i]; return Object.assign({ x: GEO.xTh, z: GEO.zTh }, q, { td: null }); }
  return null;
}

/* ---------- Gegenstände ---------- */
const PK = group(scene);
const parcelMat = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.35, metalness: 0, transparent: true, opacity: 0.78, emissive: new T.Color('#ffffff'), emissiveIntensity: 0.25 });
const PARCEL = mesh(new T.SphereGeometry(1, 40, 24), parcelMat, PK);
const PARCEL_RING = mesh(new T.TorusGeometry(1.25, 0.05, 8, 48), new T.MeshBasicMaterial({ color: '#0e1b2c', transparent: true, opacity: 0.55 }), PK, null, [Math.PI / 2, 0, 0]);
const trail = tubes(4); PK.add(trail);
const conn = tubes(1.6); PK.add(conn);
const levels = tubes(2); PK.add(levels);
const lblParcel = label('Air parcel', '', '#e8590c', () => PARCEL.position.clone().add(V(0, PARCEL.scale.y + 0.25, 0)), () => S.mode !== 'clouds', 1);
// Auftrieb (Pfeil am Paket bei der Auslenkung)
const BUOY = arrow('#e0364b', 0.09); PK.add(BUOY);
// Dunst unter der Inversion und die Inversion selbst
const hazeMat = new T.MeshBasicMaterial({ color: '#c9b79a', transparent: true, opacity: 0.22, depthWrite: false });
const HAZE = mesh(new T.BoxGeometry(GX1 - GX0, 1, GZ1 - GZ0), hazeMat, PK);
const invMat = new T.MeshBasicMaterial({ color: '#f2a516', transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide });
const INV = mesh(new T.BoxGeometry(GX1 - GX0, 1, GZ1 - GZ0), invMat, PK);
const tropMat = new T.MeshBasicMaterial({ color: '#7c8ca8', transparent: true, opacity: 0.12, depthWrite: false, side: T.DoubleSide });
const TROP = mesh(new T.PlaneGeometry(GX1 - GX0 + 26, GZ1 - GZ0), tropMat, PK, [6, Y(TROPO), 0], [-Math.PI / 2, 0, 0]);
// Luftsäule beim Auslenken: Farbe nach der Temperatur der Umgebung (rot warm, blau kalt), mit Höhenmassstab
const colGeo = new T.CylinderGeometry(1.25, 1.25, 1, 48, 60, true); colGeo.translate(0, 0.5, 0);
colGeo.setAttribute('color', new T.BufferAttribute(new Float32Array(colGeo.attributes.position.count * 3), 3));
const COLUMN = mesh(colGeo, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide }), PK, [GEO.xTh, 0, GEO.zTh]);
const tempCol = (t, c) => { const u = clamp((t + 30) / 60, 0, 1); return c.set('#2f6fe0').lerp(new T.Color('#f2f4f7'), clamp(u * 2, 0, 1)).lerp(new T.Color('#e0364b'), clamp(u * 2 - 1, 0, 1)); };
function paintColumn() {
  const y0 = Y(hFt(GEO.xTh, GEO.zTh)), y1 = Y(20000), p = colGeo.attributes.position, c = colGeo.attributes.color, tc = new T.Color();
  COLUMN.position.y = y0; COLUMN.scale.y = y1 - y0;
  for (let i = 0; i < p.count; i++) { const ft = FTof(y0 + p.getY(i) * (y1 - y0)); tempCol(MD.env.at(ft), tc); c.setXYZ(i, tc.r, tc.g, tc.b); }
  c.needsUpdate = true;
}
// Thermik: warmer Fleck am Boden und aufsteigende Bläschen
const HOT = mesh(new T.CircleGeometry(1.3, 48), new T.MeshBasicMaterial({ color: '#ff8a3d', transparent: true, opacity: 0.45, depthWrite: false }), PK, [GEO.xTh, Y(hFt(GEO.xTh, GEO.zTh)) + 0.02, GEO.zTh], [-Math.PI / 2, 0, 0]);
const BUB = dots(160, 6); PK.add(BUB);
// Wind über den Kamm: laufende Punkte auf Stromlinien (nur «Over the Alps»)
const WIND = flowTubes(2.2, 0.7); WIND.material.uniforms.uB.value = 0.0; PK.add(WIND);
(function windLines() {
  const L = [];
  for (const z of [-12, -7, 7, 12]) for (const h of [2500, 7000, 14000]) {
    const p = []; for (let x = -25; x <= 25; x += 0.5) { const lift = (profFt(x) - 1000) * Math.exp(-(h - 1500) / 9000), dip = x > 0 ? Math.sin(Math.min(1, x / 6) * Math.PI) * 600 * Math.exp(-(h - 1500) / 9000) * 0 : 0; p.push(V(x, Y(h + lift + dip), z)); }
    L.push({ p, c: '#ffffff', a: 0.5, dash: 26 });
  }
  tubeGeo(L, WIND.geometry);
})();
// Labels für Höhen
const lblBase = label('Cloud base', '', '#5a6b80', () => V(lvlX(), Y(MD && MD.lcl || 0), GZ1), () => S.mode !== 'clouds' && MD && MD.lcl != null, 3);
const lblZero = label('Freezing level', '', DC.zero, () => V(lvlX() + 6, Y(MD && MD.zero || 0), GZ1), () => S.mode !== 'clouds' && MD && MD.zero != null && MD.zero < camMaxFt(), 5);
const lblInv = label('Inversion', '', '#f2a516', () => V(-20, Y(S.invBase + S.invDepth / 2), GZ1), () => S.inv !== 'off' && S.mode !== 'clouds', 4);
const lblTrop = label('Tropopause', '36,000 ft', '#7c8ca8', () => V(-18, Y(TROPO), GZ1), () => TROP.visible, 6);
const lblFoehn = label('Föhn', '', '#e0364b', () => V(17, Y(2600), 2), () => S.mode === 'oro' && MD && !MD.R.free && MD.R.base != null && runS() > 0.8, 2);
const lblTop = label('Cloud top', '', '#5a6b80', () => V(GEO.xTh + 1.6, Y(MD && MD.R && MD.R.top || 0) + 0.3, GEO.zTh), () => S.mode === 'conv' && MD && MD.R.cloud && runS() > 0.75, 3);
const lvlX = () => S.mode === 'oro' ? -16 : 8;
const camMaxFt = () => S.mode === 'conv' ? 40000 : 22000;

/* ---------- Wolken, Niederschlag, Höhenlinien je nach Ergebnis ---------- */
const CLD = group(PK);
let cldMat = null, cldPr = null, cldInfo = {};
function clearClouds() { while (CLD.children.length) { const o = CLD.children.pop(); if (o.geometry) o.geometry.dispose(); } const i = puffMats.indexOf(cldMat); if (i >= 0) puffMats.splice(i, 1); const j = precipAll.indexOf(cldPr); if (j >= 0) precipAll.splice(j, 1); cldMat = null; cldPr = null; }
function buildClouds() {
  clearClouds(); cldInfo = {}; rnd.seed(42); const list = [], R = MD.R;
  if (S.mode === 'oro' && R.base != null) {
    // erster Ort am Hang, an dem das Paket die Basis erreicht
    let xL = -22; for (let x = -22; x <= 0; x += 0.05) if (pathFt(x) >= R.lcl) { xL = x; break; }
    const yB = Y(R.lcl), capTop = x => Y(Math.min(pathFt(x) + 2600, GEO.crest + 1800));
    for (let x = xL; x <= 1.6; x += 1.05) for (let z = -15; z <= 15; z += 1.5) {
      const g = Y(hFt(x, z)), lo = Math.max(yB, g + 0.08), hi = Math.max(capTop(x), lo + 0.3), rev = sOfX(x);
      for (let y = lo; y <= hi; y += 0.75) { const pr = rr(0.7, 1.05); list.push([x + rr(-0.3, 0.3), y, z + rr(-0.4, 0.4), pr, pr * 0.75, pr * 1.1, clamp((y - yB) / (hi - yB + 0.01), 0, 1), rev]); }
    }
    if (R.free) { // Gewitter über dem Kamm
      cuPuffs(list, 1.2, 0, Y(GEO.crest - 1500), Y(R.free), R.free > 25000 ? 7.5 : 4, { tower: R.free > 25000, step: 0.8, rev0: OR_UP, revK: 1 - OR_UP - 0.05 });
      if (R.free > 25000) anvilPuffs(list, 1.2, 0, Y(R.free) - 0.6, 8, 0.93);
    } else if (R.base < GEO.crest - 500) { // Linsenwolken im Lee bei stabiler Luft
      for (const [lx, lz] of [[8, -3], [14, 2], [19, -1]]) for (let k = 0; k < 9; k++) { const u = k / 8 - 0.5; list.push([lx + u * 4.2, Y(14500) + rr(-0.05, 0.05), lz + u * 0.6, 1.1 * (1 - u * u * 2.2), 0.22, 0.9 * (1 - u * u * 2), 0.95, 0.75 + lx / 100]); }
    }
    cldInfo = { xL, precip: GEO.crest + 1800 - R.lcl > 3000 || R.free };
    if (cldInfo.precip) { cldPr = precip(1400); precipAll.push(cldPr); CLD.add(cldPr); cldPr.place(xL + 0.5, 0.8, -14, 14, yB, Y(1000), Y(MD.zero || 0), 1400); }
  }
  if (S.mode === 'conv' && R.cloud) {
    const yB = Y(R.base), yT = Y(R.top), w = R.kind === 'cb' ? 7.5 : R.kind === 'tcu' ? 3.6 : 2.4;
    cuPuffs(list, GEO.xTh, GEO.zTh, yB, yT, w, { tower: R.kind !== 'cu', step: R.kind === 'cb' ? 0.75 : 0.5, rev0: (R.base - R.path[0].ft) / (R.top - R.path[0].ft) * 0.78, revK: 0.78 * (R.top - R.base) / (R.top - R.path[0].ft) });
    if (R.kind === 'cb') anvilPuffs(list, GEO.xTh, GEO.zTh, yT - 0.6, 8, 0.8);
    else if (R.capped) anvilPuffs(list, GEO.xTh, GEO.zTh, yT - 0.15, 2.6, 0.8);
    // Nachbarn mit derselben Basis
    const sat = [[10, -9], [20, -11], [22, 9], [11, 10], [19.5, -3.5], [9, 4.5], [23.5, 2]];
    sat.forEach(([x, z], i) => { const f = R.kind === 'cb' ? rr(0.08, 0.2) : rr(0.25, 0.75), top = yB + Math.max(0.25, (yT - yB) * f); cuPuffs(list, x, z, yB, top, 1 + f * (R.kind === 'cb' ? 4 : 1.6), { rev0: 0.3 + i * 0.07, revK: 0.25 }); if (R.capped && R.kind !== 'cb') anvilPuffs(list, x, z, top - 0.1, 1.3, 0.9); });
    cldInfo = { precip: R.depth > 7000 };
    if (cldInfo.precip) { cldPr = precip(R.kind === 'cb' ? 1200 : 500); precipAll.push(cldPr); CLD.add(cldPr); const r = R.kind === 'cb' ? 2.6 : 1.4; cldPr.place(GEO.xTh - r, GEO.xTh + r, GEO.zTh - r, GEO.zTh + r, yB, Y(1300), Y(MD.zero || 0), R.kind === 'cb' ? 1200 : 500); }
  }
  if (list.length) { cldMat = puffMat('#ffffff', 0.93); CLD.add(puffs(list, cldMat)); cldMat.uniforms.uDark.value = isDark() ? 1 : 0; }
  if (cldPr) cldPr.material.uniforms.uDark.value = isDark() ? 1 : 0;
}
BOLT_SRC.push(() => {
  if (!cldMat || !MD || !MD.R) return null; const R = MD.R, s = runS();
  if (S.mode === 'oro' && R.free > 25000 && s > 0.8) return { x: 1.2, z: 0, yb: Y(12500), r: 4.6, mat: cldMat };
  if (S.mode === 'conv' && R.kind === 'cb' && s > 0.82) return { x: GEO.xTh, z: GEO.zTh, yb: Y(R.base) + 0.2, r: 3.6, mat: cldMat };
  return null;
});
// Linien der Wolkenbasis und Nullgradgrenze (gestrichelte Rahmen um den Block), Dunst und Inversion
function rectAt(y, c, a, dash) { return { p: [V(GX0, y, GZ0), V(GX1, y, GZ0), V(GX1, y, GZ1), V(GX0, y, GZ1)], c, a, dash, closed: true }; }
function buildLevels() {
  const L = [];
  if (S.mode === 'oro' || S.mode === 'conv') { MD.lcl = MD.R.lcl; if (MD.lcl < camMaxFt()) L.push(rectAt(Y(MD.lcl), '#5a6b80', 0.75, 90)); } else MD.lcl = null;
  if (MD.zero != null && S.mode !== 'clouds' && MD.zero < camMaxFt()) L.push(rectAt(Y(MD.zero), DC.zero, 0.85, 70));
  tubeGeo(L, levels.geometry);
  HAZE.visible = S.inv !== 'off' && S.mode !== 'clouds';
  const hb = Y(800), ht = Y(S.invBase); HAZE.scale.y = Math.max(0.01, ht - hb); HAZE.position.y = (ht + hb) / 2;
  INV.visible = HAZE.visible; INV.scale.y = Y(S.invDepth); INV.position.y = Y(S.invBase + S.invDepth / 2);
  hazeMat.opacity = S.inv === 'inv' ? 0.24 : 0.14;
  TROP.visible = S.mode === 'conv' || S.mode === 'clouds';
  HOT.visible = S.mode === 'conv'; HOT.material.opacity = 0.12 + S.heat * 0.09;
  WIND.visible = S.mode === 'oro';
  COLUMN.visible = S.mode === 'push'; if (COLUMN.visible) paintColumn();
  if (S.mode === 'push') { // Höhenmassstab neben der Säule, alle 1000 ft ein Strich
    const x = GEO.xTh - 1.6, z = GEO.zTh + 1.25, y0 = Y(hFt(GEO.xTh, GEO.zTh));
    L.push({ p: [V(x, y0, z), V(x, Y(20000), z)], c: '#5a6b80', a: 0.7 });
    for (let f = 2000; f <= 20000; f += 1000) L.push({ p: [V(x, Y(f), z), V(x + (f % 5000 ? 0.3 : 0.6), Y(f), z)], c: '#5a6b80', a: 0.8 });
    tubeGeo(L, levels.geometry);
  }
}

/* ---------- Diagramm-Tafel im Bild ---------- */
const BOARD = { x0: 27.5, cv: null, tex: null, mesh: null, key: '' };
const boardMat = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide });
BOARD.mesh = mesh(new T.PlaneGeometry(1, 1), boardMat, scene);
// Rahmen hinter der Tafel und ein Fuss, damit sie wie ein Schild neben dem Gelände steht
const frameMat = mStd('#dfe6ef', { roughness: 0.6, metalness: 0.2, envMapIntensity: 0.4 });
BOARD.frame = mesh(new T.BoxGeometry(1, 1, 1), frameMat, scene);
BOARD.foot = mesh(new T.BoxGeometry(1, 1, 1), frameMat, scene);
themeHooks.push(d => frameMat.color.set(d ? '#24324a' : '#dfe6ef'));
function diagSpec() {
  const cu = sample(), R = MD.R;
  if (S.mode === 'clouds') return null;
  const D = { env: MD.env, cur: cu, fMax: S.mode === 'conv' ? 40000 : 20000, tMin: S.mode === 'conv' ? -60 : -30, tMax: S.mode === 'conv' ? 40 : 35, curves: [], marks: [] };
  if (S.mode === 'oro') {
    D.tMin = -25; D.tMax = 35; if (R.free) { D.fMax = 40000; D.tMin = -60; D.tMax = 40; }
    const up = R.up.concat(R.freePath || []); D.curves.push({ p: up, fill: true });
    const dewEnd = up.findIndex(q => q.sat); D.curves.push({ p: up.slice(0, dewEnd < 0 ? up.length : dewEnd + 1), dew: true, dash: true, w: 2.4 });
    if (!R.free) { D.curves.push({ p: R.down, dash: true, color: DC.dry, w: 2.8 }); D.curves.push({ p: R.down, dew: true, dash: true, w: 2 }); }
    D.marks.push({ ft: GEO.crest, t: 'Alpine crest', right: true });
    if (R.base != null) D.marks.push({ ft: R.lcl, t: 'Cloud base ' + ftS(R.lcl) });
    if (R.free) D.marks.push({ ft: R.free, t: 'Cloud top ' + ftS(R.free), right: true });
  } else if (S.mode === 'conv') {
    D.curves.push({ p: R.path, fill: true });
    const dewEnd = R.path.findIndex(q => q.sat); D.curves.push({ p: R.path.slice(0, dewEnd < 0 ? R.path.length : dewEnd + 1), dew: true, dash: true, w: 2.4 });
    if (R.cloud) { D.marks.push({ ft: R.base, t: 'Cloud base ' + ftS(R.base) }); D.marks.push({ ft: R.top, t: 'Cloud top ' + ftS(R.top), right: true }); }
    else D.marks.push({ ft: R.top, t: 'Top of the thermal ' + ftS(R.top), right: true });
  } else if (S.mode === 'push') {
    D.fMax = 20000; D.tMin = -30; D.tMax = 30;
    const P = { h1: S.h1, t1: MD.env.at(S.h1), sat: S.pSat }, ad = [];
    for (let f = Math.max(0, S.h1 - 6000); f <= S.h1 + 6000; f += 100) ad.push({ ft: f, t: pushTemp(P, f), sat: S.pSat });
    D.curves.push({ p: ad, w: 2.4 });
    D.marks.push({ ft: S.h1, t: 'Start ' + ftS(S.h1), right: true });
  }
  return D;
}
function drawBoard() {
  const key = S.mode + (S.mode === 'oro' && MD.R.free ? 'F' : '');
  const fMax = S.mode === 'clouds' || S.mode === 'conv' || key === 'oroF' ? 40000 : 20000, W = 760, H = fMax > 20000 ? 1500 : 1000;
  if (BOARD.key !== key) {
    BOARD.key = key; if (BOARD.tex) BOARD.tex.dispose();
    BOARD.cv = document.createElement('canvas'); BOARD.cv.width = W; BOARD.cv.height = H;
    BOARD.tex = new T.CanvasTexture(BOARD.cv); BOARD.tex.anisotropy = 8; boardMat.map = BOARD.tex; boardMat.needsUpdate = true;
    const k = W / 640, plotH = H - (DM.T + DM.B) * k, hw = Y(fMax) * H / plotH, ww = hw * W / H;
    BOARD.mesh.scale.set(ww, hw, 1); BOARD.mesh.position.set(BOARD.x0 + ww / 2, hw / 2 - DM.B * k / H * hw, 0);
    BOARD.w = ww; BOARD.h = hw;
    const by = BOARD.mesh.position.y; BOARD.frame.scale.set(ww + 0.32, hw + 0.32, 0.12); BOARD.frame.position.set(BOARD.mesh.position.x, by, -0.08);
    const bot = by - hw / 2 - 0.16; BOARD.foot.scale.set(ww * 0.6, 0.12, 3); BOARD.foot.position.set(BOARD.mesh.position.x, Math.min(bot, -0.25) - 0.06, -0.08);
  }
  const g = BOARD.cv.getContext('2d');
  if (S.mode === 'clouds') drawEtages(g, W, H, 40000, true);
  else { const D = diagSpec(); D.title = S.mode === 'oro' ? 'Temperature and height' : S.mode === 'conv' ? 'Thermal: parcel and surroundings' : 'Displaced parcel'; BOARD.F = drawDiag(g, W, H, D, true); BOARD.D = D; }
  BOARD.tex.needsUpdate = true;
}
// Bildpunkt auf der Tafel zu Temperatur t in der Höhe ft
function boardPt(t, ft) { const D = BOARD.D, F = BOARD.F; if (!D || !F) return null; const W = BOARD.cv.width; return V(BOARD.mesh.position.x - BOARD.w / 2 + F.X(t) / W * BOARD.w, Y(ft), 0.02); }

/* ---------- Zeigen ---------- */
const BUB_P = []; for (let i = 0; i < 160; i++) BUB_P.push([rnd.r(), rnd.r() * TAU, rnd.r()]);
let trailT = 0;
function placeParcel(dt, now) {
  const cu = sample(), on = !!cu && S.mode !== 'clouds';
  PARCEL.visible = PARCEL_RING.visible = on; BUOY.visible = false;
  if (cldMat) cldMat.uniforms.uProg.value = runS();
  // Following the parcel through its own cloud: thin the cloud out, otherwise the camera sees only white.
  if (cldMat) { const want = on && cu.sat && following() ? 0.35 : 0.93, o = cldMat.uniforms.uOp; o.value += (want - o.value) * Math.min(1, dt * 3); }
  if (cldPr) { cldPr.visible = S.mode === 'oro' ? runS() > 0.4 : runS() > 0.74; cldPr.material.uniforms.uT.value = now / 1000; }
  BUB.visible = S.mode === 'conv';
  if (!on) { conn.visible = trail.visible = false; return; }
  const r = S.mode === 'push' ? 0.75 : 0.5;
  PARCEL.scale.setScalar(r); PARCEL.position.set(cu.x, Y(cu.ft) + (S.mode === 'push' ? 0 : r * 0.6), cu.z);
  const d = cu.t - cu.te, col = new T.Color(d > 0.05 ? '#e0364b' : d < -0.05 ? '#1d6fe0' : '#c9d2de');
  if (cu.sat) col.lerp(new T.Color('#ffffff'), 0.55);
  parcelMat.color.copy(col); parcelMat.emissive.copy(col); parcelMat.opacity = cu.sat ? 0.9 : 0.78;
  PARCEL_RING.position.copy(PARCEL.position); PARCEL_RING.scale.setScalar(r); PARCEL_RING.visible = S.mode === 'push';
  if (S.mode === 'push') { PARCEL_RING.position.y = Y(S.h1); PARCEL_RING.scale.setScalar(r * 1.05); }
  setLabel(lblParcel, (cu.sat ? 'Saturated parcel ' : 'Air parcel ') + tC1(cu.t), cu.ph === 'down' ? 'descends dry: +3 °C/1000 ft' : cu.ph === 'top' || (cu.ph === 'free' && runS() > 0.97) ? (cu.ft > TROPO ? 'overshoots the tropopause' : 'top: no longer rising') : (Math.abs(d) < 0.05 ? 'same as around' : sgnC(d) + (d > 0 ? ' warmer: rises' : S.mode === 'oro' && cu.ph === 'up' ? ' colder: forced up the slope' : ' colder: sinks')));
  lblParcel.d.style.setProperty('--c', d > 0.05 ? '#e0364b' : d < -0.05 ? '#1d6fe0' : '#8796ab');
  if (S.mode === 'push') {
    const a = clamp(d, -4, 4); BUOY.visible = Math.abs(a) > 0.05; BUOY.userData.mat.color.set(a > 0 ? '#e0364b' : '#1d6fe0'); BUOY.userData.mat.emissive.set(a > 0 ? '#e0364b' : '#1d6fe0');
    BUOY.set(PARCEL.position.clone().add(V(0, Math.sign(a) * r * 1.05, 0)), V(0, Math.sign(a) || 1, 0), Math.abs(a) * 0.6 + 0.2);
  }
  // Verbindung zur Tafel
  conn.visible = S.board && BOARD.mesh.visible;
  if (conn.visible && now - trailT > 90) {
    trailT = now; const bp = boardPt(cu.t, cu.ft);
    if (bp) tubeGeo([{ p: [PARCEL.position.clone().add(V(r, 0, 0)), V(bp.x, PARCEL.position.y, bp.z)], c: '#8796ab', a: 0.8, dash: 40 }], conn.geometry);
    // Spur des Pakets
    const L = [];
    if (S.mode === 'oro') {
      const n = Math.max(2, Math.round(runS() * 120)), pts = [], sats = [];
      for (let i = 0; i <= n; i++) { const s = runS() * i / n, save = S.t; S.t = s * RUNS.oro; const q = sample(); S.t = save; pts.push(V(q.x, Y(q.ft) + 0.3, 0)); sats.push(q.sat); }
      let st = 0; for (let i = 1; i <= n; i++) if (sats[i] !== sats[st] || i === n) { L.push({ p: pts.slice(st, i + 1), c: sats[st] ? DC.sat : DC.dry, a: 0.9 }); st = i; }
    } else if (S.mode === 'conv') {
      const R = MD.R, top = cu.ft, b = R.base != null ? Math.min(R.base, top) : top, x = GEO.xTh + 0, z = GEO.zTh;
      L.push({ p: [V(x, Y(R.path[0].ft), z), V(x, Y(b), z)], c: DC.dry, a: 0.9 }); if (top > b) L.push({ p: [V(x, Y(b), z), V(x, Y(top), z)], c: DC.sat, a: 0.9 });
    }
    trail.visible = L.length > 0; tubeGeo(L, trail.geometry);
  }
  // Bläschen der Thermik
  if (S.mode === 'conv') {
    const pa = BUB.geometry.attributes.position, ca = BUB.geometry.attributes.color, y0 = Y(hFt(GEO.xTh, GEO.zTh)), y1 = Math.max(y0 + 0.2, Y(cu.ft)), tt = now / 1000;
    for (let i = 0; i < 160; i++) { const [u, a, s] = BUB_P[i], f = (u + tt * (0.12 + s * 0.08)) % 1, rad = 0.35 + s * 0.6; pa.setXYZ(i, GEO.xTh + Math.cos(a + f * 3) * rad, lerp(y0, y1, f), GEO.zTh + Math.sin(a + f * 3) * rad); ca.setXYZ(i, 1, 0.55 + 0.4 * f, 0.3 + 0.6 * f); }
    pa.needsUpdate = true; ca.needsUpdate = true;
  }
}
