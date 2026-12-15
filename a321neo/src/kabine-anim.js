/* ====================== KABINE: Zusatz zur Schnittstelle für Seiten, die ins Flugzeug hineinsehen ======================
   Gleiche Namen wie beim früheren Kabinen-Auszug der E195-E2, damit die Seiten gleich rechnen:
   Station X ab der Nase (m), y ab Boden (Radunterkante), z nach rechts, sd = +1 rechts. Winkel t am Rumpfumfang: 0 oben, wächst
   nach rechts (im A321-Modell t_m = π/2 + t). Alle Punkte und Richtungen im Rahmen von ROOT. */
API.comps = comps; API.byId = byId;
API.PK = (X, y, z) => new T.Vector3(OX - X, y, z);                      // Punkt aus Station, Höhe über Boden, z rechts
const kDir = n => new T.Vector3(-n.x, n.y, -n.z);
API.fTop = X => CY + FT(X); API.fBot = X => CY + FB(X);
API.fnorm = (X, t) => kDir(fnorm(X, PI / 2 + t));
API.fpt = (X, t, ins) => { const tm = PI / 2 + t, p = fv3(X, tm, 0); if (ins) p.addScaledVector(fnorm(X, tm).normalize(), -ins); return PP(p.x, p.y, p.z); };
API.tAtY = (X, y, sd) => tOf(X, clamp(y - CY, FB(X) + 1e-3, FT(X) - 1e-3), -sd) - PI / 2;
API.surfFrame = (X, t, off) => { const n = API.fnorm(X, t); return { p: API.fpt(X, t, 0).addScaledVector(n.clone().normalize(), off || 0), n }; };
API.XCB = 3.95 + RW; API.XAB = 38.4; API.FLY = CY + FLOOR; API.CFY = CY + CFL; API.CFLY = CY + CFLOOR;
/* Sitzreihen der Economy (Station der Sitzvorderkante, Sitzmitten z) für Masken und Fluggäste */
API.rows = []; [[9.75, 5], [14.86, 13], [25.25, 13]].forEach(zn => { for (let r = 0; r < zn[1]; r++) { const x = zn[0] + r * 0.737; API.rows.push({ X: x, six: halfW(x + 0.34, FLOOR + 0.66, 0.1) > 1.77 }); } });
/* Baugruppen wie die G-Gruppen der E195: sichtbar schalten, durchlaufen, eigene Teile anhängen (im Rahmen von ROOT) */
{ const MAP = { skin: ['rumpf', 'radom', 'verkleidung', 'fluegel', 'sharklet', 'hoehenleitwerk', 'seitenleitwerk'], surf: ['vorfluegel', 'klappen', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder'],
    doorP: ['tueren'], struct: ['struktur'], cabin: ['kabine'], interior: ['cockpit'], cargo: ['fracht'], fc: [], fuel: ['kraftstoff'], hyd: ['hyd_g', 'hyd_b', 'hyd_y'], elec: ['elektrik', 'rechner'],
    pneu: ['zapfluft'], ac: ['klima'], oxy: ['sauerstoff'], water: ['wasser'], fire: ['brandschutz'], gear: ['hauptfahrwerk', 'bugfahrwerk'], lights: ['licht'], nav: ['sensoren'], apu: ['apu'],
    doors: [], eng: ['gondel', 'triebwerk', 'anbau', 'pylone'], dims: [], glow: [] };
  const KG = {};
  Object.keys(MAP).forEach(k => { const g = new T.Group(), ids = MAP[k].filter(id => byId[id]); let vis = true; ROOT.add(g);
    Object.defineProperty(g, 'visible', { get: () => vis, set: v => { vis = !!v; ids.forEach(id => { byId[id].g.visible = vis; }); } });
    g.comps = ids.map(id => byId[id]); g.each = fn => { ids.forEach(id => byId[id].g.traverse(fn)); g.traverse(fn); }; KG[k] = g; });
  ['eisschutz', 'fluegelstruktur'].forEach(id => { if (byId[id]) byId[id].g.visible = false; });
  API.G = KG; }
/* Teile mit Kennung pid wie bei der E195: Trennwand zum Cockpit, Gepäckfächer, Küchen, Waschräume, Sitze, Pilotensitze */
{ const SUB = { 'Rückwand': 'bulk', 'Cockpittür': 'bulk', 'Gepäckfächer': 'bins', 'Passagier-Service-Einheiten': 'psu', 'Bordküchen': 'galley', 'Waschräume': 'lav', 'Klassentrennung': 'lav',
    'Business-Sitze (2-2)': 'seats', 'Economy-Sitze (3-3)': 'seats', 'Pilotensitze': 'pilotseat', 'Gurte': 'pilotseat', 'Chemische Sauerstoffgeneratoren in den Serviceeinheiten': 'o2pax' };
  API.pickables = []; root.traverse(o => { if (o.isMesh) { const pid = SUB[o.userData.sub]; if (pid) o.userData.pid = pid; API.pickables.push(o); } });
  const mats = ids => { const L = []; ids.forEach(id => byId[id] && byId[id].g.traverse(o => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (L.indexOf(m) < 0) L.push(m); }); })); return L; };
  const dec = m => !!(m.transparent && m.map);                              // Schriftzug und Monogramm liegen als durchsichtige Folien auf der Haut
  const all = mats(['rumpf', 'radom', 'verkleidung', 'tueren', 'fluegel', 'sharklet', 'hoehenleitwerk', 'seitenleitwerk', 'vorfluegel', 'klappen', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder', 'gondel', 'pylone']);
  API.decalMats = all.filter(dec); API.skinMats = all.filter(m => !dec(m) && !m.transparent); API.lineMat = { opacity: 1, userData: {} };
  const one = pid => API.pickables.find(o => o.userData.pid === pid), wall = API.pickables.find(o => o.userData.sub === 'Kabinenverkleidung');
  API.M.bin = one('bins') && one('bins').material; API.M.cabinWall = wall && wall.material; API.M.seat2 = null; }
/* Frachttore mit Gelenk (vorn, hinten, Bulk; alle rechts): piv.quaternion.setFromAxisAngle(Achse, Winkel) öffnet nach oben */
API.doorsArr = ANIM.cargo.map(p => ({ kind: 'cargo', sd: 1, H0: { x: OX - p.A.x }, meshes: p.inner.children.slice(), piv: { quaternion: { setFromAxisAngle: (ax, a) => setPivot(p, Math.abs(a)), identity: () => setPivot(p, 0) } } }));
API.pose = pose; API.WINX = WINX.slice(); API.WINY = CY + (WIN.y0 + WIN.y1) / 2;
API.zAt = (X, y, ins) => halfW(X, y - CY, ins || 0);                     // halbe Rumpfbreite innen bei Station X und Höhe y ab Boden
API.matsOf = ids => { const L = []; ids.forEach(id => byId[id] && byId[id].g.traverse(o => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (L.indexOf(m) < 0) L.push(m); }); })); return L; };
root.traverse(o => { if (o.isMesh && /, Kraftstoff$/.test(o.userData.sub || '')) o.userData.pid = 'tankL'; });   // Mitteltank und Flügeltanks (beide Seiten in einem Netz)
API.sub = nm => { const L = []; root.traverse(o => { if (o.isMesh && o.userData.sub === nm) L.push(o); }); return L; };
/* Cockpit für Seiten, die Anzeigen und Bedienteile selbst führen (cockpit-systeme): Bildschirme als Netze mit ihrer Textur,
   FCU-Fenster, Leuchtbalken der Tasten, Hebel; panelHit rechnet einen Treffer in mm auf dem Blendschutz (GSF) oder der MCDU um
   (x nach rechts, y nach unten, wie in 05d-cockpit-panels.js gezeichnet; XF = Mitte der FCU). */
API.ck = (function () {
  const cg = byId.cockpit.g, meshes = [];
  cg.traverse(o => { if (o.isMesh) meshes.push(o); });
  const scr = d => meshes.filter(o => o.material && o.material.map === d.t);
  const inv = new T.Matrix4();
  function onStrip(P, pl) {
    let best = null;
    for (let i = 0; i < P.s.length - 1; i++) {
      inv.copy(P.frameAt((P.s[i] + P.s[i + 1]) / 2, P.H / 2)).invert(); const q = pl.clone().applyMatrix4(inv);
      if (q.x >= P.s[i] - 0.004 && q.x <= P.s[i + 1] + 0.004 && q.y > -0.01 && q.y < P.H + 0.01 && Math.abs(q.z) < 0.04 && (!best || Math.abs(q.z) < Math.abs(best.z))) best = q;
    }
    return best;
  }
  function panelHit(h) {
    const m = h.object.material, map = m && (m.map || m.emissiveMap);
    if (map && map === MCD.tex && h.uv) return { panel: 'MCD', x: h.uv.x * MCD.WM, y: (1 - h.uv.y) * MCD.HM };
    const q = onStrip(GSF, cg.worldToLocal(h.point.clone()));
    return q ? { panel: 'GSF', x: q.x * 1000 - XF, y: (GSF.H - q.y) * 1000 } : null;
  }
  /* Lage auf dem Blendschutz (mm wie oben, h = Abstand vor der Fläche in m) als Matrix im Rahmen von ROOT: x rechts, y oben, z zum Piloten */
  const gsfMatrix = (x, y, h) => { const X = (x + XF) / 1000, Y = GSF.H - y / 1000; ROOT.updateMatrixWorld(true);
    return new T.Matrix4().copy(ROOT.matrixWorld).invert().multiply(cg.matrixWorld).multiply(GSF.frameAt(X, Y)).multiply(new T.Matrix4().makeTranslation(X, Y, h || 0)); };
  return { g: cg, meshes, DU, du: { pfdL: scr(DU.pfd[0])[0], ndL: scr(DU.nd[0])[0], ewd: scr(DU.ewd)[0], sd: scr(DU.sd)[0], ndR: scr(DU.nd[1])[0], pfdR: scr(DU.pfd[1])[0], isis: scr(DU.isis)[0], mcdu: scr(DU.mcdu) },
    drawFCU, drawISIS, lit: CK.lit, mov: CK.mov, setLit, COCKPIT, panelHit, gsfMatrix };
})();

/* Für die Seite der Flugzeugsysteme: Rohre der Systeme mit Stützpunkten im Rahmen von ROOT (id = Bauteil, in Baureihenfolge),
   Fahrwerk mit getrenntem Bug- und Hauptfahrwerk und Klappen (0 = ausgefahren, 1 = eingefahren; Klappen 0 … 1; null = wieder wie pose),
   Räder (Gelenkknoten, Radmitte und Bremse in Modellkoordinaten), Stauluftturbine und Einlassklappe der APU. */
{ const SYS = { kraftstoff: 1, hyd_g: 1, hyd_b: 1, hyd_y: 1, elektrik: 1, brandschutz: 1, zapfluft: 1 };
  API.tubes = TUBELOG.filter(t => SYS[t.id]).map(t => ({ id: t.id, r: t.r, pts: t.pts.map(p => PP(p.x, p.y, p.z)) })); }
API.gearSep = (n, m, door) => {
  if (n == null) { GEARSEP = null; applyAnim(); return; }
  GEARSEP = () => {
    ANIM.gearM.forEach(p => setPivot(p, GEAR.MR * m * p.side));
    if (ANIM.gearN) setPivot(ANIM.gearN, GEAR.NR * n);
    ANIM.mDoors.forEach(p => setPivot(p, 88 * D2R * door * p.side));
    ANIM.nDoorsF.forEach(p => setPivot(p, -88 * D2R * door * p.side));
    (ANIM.nDoorsA || []).forEach(p => setPivot(p, -84 * D2R * sstep(0.1, 0.45, 1 - n) * p.side));
    GEAR.act.forEach(a => { const S2 = a.w(GEAR.MR * m), dir = S2.clone().sub(a.S1).normalize(); aim(a.tubeM, a.S1, a.S1.clone().addScaledVector(dir, a.Lt)); aim(a.rodM, S2, S2.clone().addScaledVector(dir, -a.Lr)); });
    const B = GEAR.brace;
    if (B) { const S2 = B.loc.clone().sub(GEAR.NP).applyAxisAngle(_zA, GEAR.NR * n).add(GEAR.NP), K = knee(B.S1, S2, B.a, B.b, V(-0.3, -1, 0)); aim(B.m1, B.S1, K); aim(B.m2, K, S2); }
  };
  GEARSEP();
};
API.wheels = [];
ANIM.gearM.forEach(p => [-0.4635, 0.4635].forEach(dz => { const o = dz > 0 ? 1 : -1, z = (GEAR.MA.z + dz) * p.side;
  API.wheels.push({ parent: p.inner, pos: V(GEAR.MA.x, GEAR.MA.y, z), brake: V(GEAR.MA.x, GEAR.MA.y, z - o * 0.08 * p.side), r: 0.635, w: 0.455, main: true, sd: -p.side }); }));
if (ANIM.gearN) [-0.25, 0.25].forEach(dz => API.wheels.push({ parent: ANIM.gearN.inner, pos: V(GEAR.NA.x, GEAR.NA.y, dz), r: 0.381, w: 0.224, main: false, sd: 0 }));
if (RAT.g) { root.add(RAT.g.g);
  API.rat = { g: RAT.g.g, blades: RAT.blades, set: (u, ang) => { setPivot(RAT.g, (1 - sstep(0, 1, u)) * PI / 2); if (ang != null) RAT.blades.rotation.x = ang; } }; API.rat.set(0, 0); }
API.apuFlap = u => { if (APU.flap) setPivot(APU.flap, -0.62 * clamp(u, 0, 1)); };
