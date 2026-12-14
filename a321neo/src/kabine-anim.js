/* ====================== KABINE: Zusatz zur Schnittstelle für Seiten, die ins Flugzeug hineinsehen ======================
   Gleiche Namen wie beim Kabinen-Auszug der E195-E2 (druckkabine/src/e195-kabine-auszug.js), damit die Seiten gleich rechnen:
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
