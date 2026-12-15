/* ====================== SYSTEME ====================== */
/* Strömungsanzeige: wandernde Streifen entlang der Leitungen (uv.x = Bogenlänge in m) */
const FLOW = (function () {
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 4; const x = cv.getContext('2d'), g = x.createLinearGradient(0, 0, 128, 0);
  g.addColorStop(0, '#000'); g.addColorStop(0.5, '#000'); g.addColorStop(0.78, '#fff'); g.addColorStop(0.86, '#fff'); g.addColorStop(1, '#000');
  x.fillStyle = g; x.fillRect(0, 0, 128, 4); const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1.4, 1); return t;
})();
const FLOWMATS = [];
function flowMat(cc, col, key, o) { const m = cc.m(col, Object.assign({ metal: 0.35, rough: 0.45, glow: col, gi: 0 }, o)); m.emissiveMap = FLOW; m.userData.flowKey = key; m.userData.noHi = false; FLOWMATS.push(m); return m; }
const onW = (s, f, h, side) => sideV(fv(W, s, f, h || 0), side || 1);
const engP = (s, y, z, side) => V(XE + s, YE + y, (ZE + z) * side);     // Punkt relativ zum Triebwerk (z nach aussen)
const PIPE = { feed: [], hyd: {} };

/* ====================== KRAFTSTOFF ====================== */
c = comp({
  id: 'kraftstoff', name: 'Kraftstoffanlage', short: 'Kraftstoff', cat: 'Systeme', ata: '28', color: 0xff9c33, clip: true, vis: false, anchor: [14.15, -0.9, 6.8],
  text: 'Drei Tanks: Haupttank 1 im linken, Haupttank 2 im rechten Flügel und der Mitteltank im Mittelflügelkasten; nahe der Flügelspitzen liegen Entlüftungstanks. In jedem Tank fördern zwei elektrische Pumpen in die Sammelleitung. Normal versorgt jeder Haupttank sein Triebwerk; Mitteltankkraftstoff wird zuerst verbraucht, weil seine Pumpen stärker drücken. Ein Querspeiseventil verbindet beide Seiten, die APU bezieht Kraftstoff über eine Leitung zum Heck. Betankt wird unter Druck an einem Anschluss unter dem rechten Flügel. Die Advanced konnte Zusatztanks im Frachtraum erhalten.',
  facts: [['Inhalt Advanced', 'ca. 19 530 L (5 160 US gal), je nach Version'], ['Haupttanks', 'je ca. 5 670 L'], ['Mitteltank', 'ca. 8 190 L'], ['Pumpen', '2 je Tank, elektrisch'], ['Betankung', 'Druckbetankung unter dem rechten Flügel']],
  parts: ['Haupttanks 1 und 2', 'Mitteltank', 'Entlüftungstanks', 'Förderpumpen', 'Triebwerksleitungen', 'Querspeiseventil', 'APU-Leitung', 'Betankungsanschluss']
});
const FUEL = { mats: [], plane: new T.Plane(V(0, -1, 0), 2) };
(function () {
  const shell = c.m(0xffc070, { metal: 0.1, rough: 0.4, op: 0.12 }), mFuel = c.m(0xff9022, { metal: 0.1, rough: 0.35, op: 0.55, glow: 0x6a3000, gi: 0.35 });
  mFuel.clippingPlanes = [FUEL.plane]; FUEL.mats.push(mFuel); mFuel.userData.fuel = true;
  const T1 = [[0, SB, 'Mitteltank'], [SB + 0.03, 12.45, 'Haupttank'], [12.5, 13.3, 'Entlüftungstank']];
  T1.forEach((t, i) => {
    const g = foilGeo(W, stepsBy(t[0], t[1], 0.6), 0.16, 0.6, { sc: 0.86, nF: 8 }), gb = both(g);
    c.add(gb, shell, null, t[2] + (i ? ' (links und rechts)' : ''));
    if (i < 2) c.add(gb, mFuel, null, t[2] + ', Kraftstoff');
  });
  const mL = flowMat(c, 0xff9c33, 'fuel'), L = [], P = [];
  SIDES.forEach(side => {
    const pump = onW(2.4, 0.2, -0.75, side);
    PIPE.feed.push(tube([pump, onW(ZE - 0.4, 0.18, -0.7, side), onW(ZE, 0.16, -0.6, side), engP(2.2, 0.62, 0, side), engP(2.0, 0.3, 0.6, side), engP(1.9, -0.25, 0.55, side), engP(1.95, -0.45, 0.15, side)], 0.03));
    P.push(cyl(0.065, 0.065, 0.18, 'x', pump.x, pump.y, pump.z, 12), cyl(0.065, 0.065, 0.18, 'x', pump.x + 0.3, pump.y, pump.z, 12));
    L.push(tube([onW(1.0, 0.2, -0.75, side), onW(2.1, 0.2, -0.75, side)], 0.028));                    // Mitteltankpumpe -> Sammelleitung
  });
  L.push(tube([onW(2.4, 0.2, -0.75, 1).setZ(1.7), V(12.75, -1.62, 0.55), V(12.75, -1.62, -0.55), onW(2.4, 0.2, -0.75, -1).setZ(-1.7)], 0.028));   // Querspeiseleitung
  L.push(tube([V(12.75, -1.62, 0.55), V(13.55, -1.55, 0.95), V(17.55, -1.45, 0.95), V(22.52, -1.0, 0.8), V(24.58, -0.4, 0.5), V(26.84, 0.25, 0.2), V(27.49, 0.4, 0.1)], 0.02));   // APU-Leitung
  const rc = onW(7.6, 0.22, -1, -1);
  L.push(tube([rc, onW(6.2, 0.35, -0.6, -1), onW(1.6, 0.35, -0.6, -1), onW(1.6, 0.35, -0.6, 1), onW(8.0, 0.35, -0.6, 1)], 0.028));                      // Betankungsleitung
  PIPE.feed.forEach(g => L.push(g));
  c.add(merge(L), mL, null, 'Kraftstoffleitungen');
  P.push(box(0.36, 0.08, 0.28, rc.x, rc.y - 0.03, rc.z), cyl(0.11, 0.11, 0.2, 'z', 11.2, -1.62, 0, 14));
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Pumpen, Querspeiseventil, Betankungsanschluss');
})();

/* ====================== HYDRAULIK: SYSTEM A, SYSTEM B, STANDBY ====================== */
/* Stellzylinder-Positionen je Verbraucher und System (0 = A, 1 = B, 2 = Standby) */
const ACT = { 0: [], 1: [], 2: [] };
(function () {
  const add = (k, p, ax) => ACT[k].push({ p, ax: ax || 'x' });
  SIDES.forEach(side => {
    add(0, onW(11.4, 0.70, 0, side)); add(1, onW(12.6, 0.70, 0, side));                                          // Querruder: Kraftsteuereinheiten A und B
    [[0, 0], [1, 0], [2, 0], [3, 1]].forEach(q => { const r = SPOIL_S[q[0]], s = (r[0] + r[1]) / 2; add(q[1], sideV(fv(W, s, spF0(s) - 0.03, 0.4), side)); });   // Spoiler
    add(1, sideV(fv(W, (SLAT_S[0][0] + SLAT_S[0][1]) / 2, 0.08, 0), side)); add(1, sideV(fv(W, (KRUEGER_S[0][0] + KRUEGER_S[0][1]) / 2, 0.1, -0.6), side));   // Vorderkante
  });
  add(0, fv(HT, 0.5, 0.66, 0)); add(1, fv(HT, 0.5, 0.66, 0).add(V(0, 0, -1.0)));                                  // Höhenruder: zwei Einheiten am Drehrohr
  [0, 1, 2].forEach(k => add(k, fv(VT, 1.3 + k * 0.9, 0.66, 0), 'y'));                                            // Seitenruder A, B, Standby
})();
const HYD = [
  { id: 'hyd_g', name: 'Hydraulik System A', short: 'A', col: 0x3fbf5f, k: 0,
    text: 'System A wird von zwei triebwerksgetriebenen Pumpen versorgt, je eine an jedem JT8D. Es betätigt Fahrwerk und Bugradlenkung, die Bodenspoiler und ein Paar Flugspoiler, zusammen mit System B Querruder, Höhenruder und Seitenruder, dazu die Schubumkehrer und die Ersatzbremsen. Fällt ein Triebwerk aus, hält die Pumpe am anderen das System.',
    facts: [['Druck', '3 000 psi (207 bar)'], ['Pumpen', '2 triebwerksgetriebene Pumpen (EDP)'], ['Verbraucher', 'Fahrwerk, Bugradlenkung, Bodenspoiler, Flugspoiler, Ruder, Schubumkehr, Ersatzbremsen'], ['Behälter', 'im Hauptfahrwerksschacht, mit Zapfluft vorgespannt']],
    parts: ['Triebwerkspumpen', 'Behälter', 'Leitungen', 'Kraftsteuereinheiten'] },
  { id: 'hyd_b', name: 'Hydraulik System B', short: 'B', col: 0x4d7dff, k: 1,
    text: 'System B hat zwei elektrische Pumpen, gespeist von den Triebwerksgeneratoren oder der APU. Es versorgt Landeklappen (über einen Hydraulikmotor), Krügerklappen und Vorflügel, das zweite Flugspoiler-Paar, zusammen mit A Querruder, Höhenruder und Seitenruder, die Normalbremsen und den Autopiloten. Weil die Pumpen elektrisch sind, lässt sich System B am Boden ohne laufende Triebwerke prüfen.',
    facts: [['Druck', '3 000 psi (207 bar)'], ['Pumpen', '2 elektrische Pumpen (EMDP)'], ['Verbraucher', 'Klappen, Vorderkanten, Flugspoiler, Ruder, Normalbremsen, Autopilot']],
    parts: ['Elektropumpen', 'Behälter', 'Klappenantrieb', 'Leitungen', 'Kraftsteuereinheiten'] },
  { id: 'hyd_y', name: 'Standby-Hydraulik', short: 'Standby', col: 0xffd23f, k: 2,
    text: 'Das Standby-System ist die Rückfallebene. Eine elektrische Pumpe mit eigenem Behälter (nachgefüllt aus System B) treibt die Standby-Einheit am Seitenruder und fährt bei Bedarf die Vorderkantenklappen ganz aus; bei späteren -200 versorgt es auch die Schubumkehrer. Fallen A und B aus, fliegen die Piloten Quer- und Höhenruder mechanisch über Seile (Manual Reversion), das Seitenruder über die Standby-Hydraulik.',
    facts: [['Druck', '3 000 psi (207 bar)'], ['Pumpe', '1 elektrische Pumpe'], ['Verbraucher', 'Standby-Seitenruder, Vorderkanten (nur ausfahren), Schubumkehrer'], ['Einschalten', 'Schalter STBY RUD bzw. ALTERNATE FLAPS']],
    parts: ['Elektropumpe', 'Behälter', 'Leitungen', 'Standby-Seitenrudereinheit'] }
];
const RAT = { g: null, blades: null };
HYD.forEach(h => {
  c = comp({ id: h.id, name: h.name, short: 'Hydraulik ' + h.short, cat: 'Systeme', ata: '29', color: h.col, vis: false, clip: true, text: h.text, facts: h.facts, parts: h.parts, anchor: [16.15, -0.85 - h.k * 0.22, -1.3 + h.k * 1.3] });
  const k = h.k, zr = [0.55, 0.12, -0.5][k], res = V(16.15, -1.25, zr), L = [], P = [];
  const mL = flowMat(c, h.col, h.id), mC = c.m(h.col, { metal: 0.5, rough: 0.35 });
  const yk = -1.32 + 0.05 * k, zk = -0.12 + 0.12 * k;                       // Hauptstrang im Rumpf unter dem Boden
  if (k < 2) SIDES.forEach(side => {
    const pts = [res, V(15.95, yk, zk * 0.5 + 0.3 * side), onW(2.3, 0.66 + 0.012 * k, -0.4 + 0.2 * k, side)];
    stepsBy(3.0, 12.8, 0.9).forEach(s => pts.push(onW(s, 0.66 + 0.012 * k, -0.4 + 0.2 * k, side)));
    L.push(tube(pts, 0.024));
  });
  L.push(tube([res, V(17.15, yk, zk), V(22.52, yk + 0.05, zk), V(24.42, -0.6, zk), V(26.68, 0.2, zk * 0.6)], 0.024));             // nach hinten
  if (k < 2) SIDES.forEach(side => L.push(tube([V(26.68, 0.2, zk * 0.6), sideV(fv(HT, 0.4, 0.6, 0), side), sideV(fv(HT, 1.0, 0.64, 0), side)], 0.018)));
  L.push(tube([V(26.68, 0.2, zk * 0.6), V(27, 0.9, zk * 0.4), fv(VT, 1.0, 0.6, 0.15 * (k - 1)), fv(VT, 1.3 + k * 0.9, 0.62, 0.15 * (k - 1))], 0.018));
  ACT[k].forEach(a => P.push(cyl(0.04, 0.04, 0.3, a.ax, a.p.x - (a.ax === 'x' ? 0.1 : 0), a.p.y, a.p.z, 10)));
  if (k === 0) {                                                          // Triebwerkspumpen beider Triebwerke, Fahrwerk, Bugradlenkung
    SIDES.forEach(side => {
      const edp = engP(1.95, -0.5, -0.22, side);
      L.push(tube([edp, engP(2.3, -0.1, 0.6, side), engP(2.7, 0.6, 0.12, side), onW(ZE + 0.1, 0.66, -0.4, side)], 0.022));
      P.push(cyl(0.09, 0.09, 0.22, 'x', edp.x, edp.y, edp.z, 12));
      L.push(tube([res, V(15.85, -1.3, 0.9 * side), V(15.55, -1.4, 2.2 * side)], 0.02));
    });
    L.push(tube([res, V(14.55, yk, 0.3), V(6.9, yk + 0.12, 0.3), V(GEAR.NP.x + 0.15, -0.95, 0.15)], 0.02));
  }
  if (k === 1) {                                                          // Elektropumpen, Klappenantrieb, Normalbremsen
    P.push(cyl(0.09, 0.09, 0.28, 'x', 14.25, -1.45, 0.38, 12), cyl(0.09, 0.09, 0.28, 'x', 14.25, -1.45, -0.18, 12));
    P.push(cyl(0.08, 0.08, 0.26, 'y', 13.4, -1.0, 0.0, 12));
    SIDES.forEach(side => L.push(tube([res, V(16.05, -1.35, 0.8 * side), V(15.65, -1.5, 2.0 * side)], 0.018)));
  }
  if (k === 2) {                                                          // Standby-Pumpe und eigener Behälter
    P.push(cyl(0.085, 0.085, 0.26, 'x', 15.1, -1.5, -0.75, 12));
    L.push(tube([res, V(16.65, -1.5, -0.75)], 0.018));
    SIDES.forEach(side => L.push(tube([res, V(14.75, -1.2, 0.6 * side), onW(2.3, 0.1, -0.5, side), onW(5.5, 0.06, -0.3, side)], 0.016)));
  }
  P.push(cyl(0.17, 0.17, 0.42, 'y', res.x, res.y, res.z, 18));
  c.add(merge(L), mL, null, 'Leitungen');
  c.add(merge(P), mC, null, 'Behälter, Pumpen, Stellzylinder');
});

/* ====================== ELEKTRIK ====================== */
c = comp({
  id: 'elektrik', name: 'Elektrik und Avionikraum', short: 'Elektrik', cat: 'Systeme', ata: '24', color: 0xb48cff, vis: false, clip: true, anchor: [5.03, -1.0, 1.1],
  text: 'An jedem Triebwerk treibt ein Konstantdrehzahlgetriebe (CSD) einen Generator für 115 V Wechselstrom mit 400 Hz; ein dritter sitzt an der APU. Die beiden Seiten laufen getrennt (Split-Bus-System): Jeder Generator speist seine eigene Sammelschiene, ein Bus-Transfer übernimmt bei Ausfall. Transformator-Gleichrichter erzeugen 28 V Gleichstrom. Batterie und statischer Wechselrichter versorgen im Notfall die wichtigsten Instrumente. Die Geräteschränke stehen im Elektronikraum unter dem vorderen Kabinenboden, zugänglich durch eine Luke hinter dem Bugfahrwerk; am Boden speist ein Aussenbordanschluss rechts unter dem Bug ein.',
  facts: [['Generatoren', '2 × ca. 40 kVA an den Triebwerken (CSD), 1 an der APU'], ['Wechselstrom', '115 V, 400 Hz, getrennte Seiten'], ['Gleichstrom', '28 V über Transformator-Gleichrichter'], ['Batterie', 'Nickel-Cadmium, 22 Ah'], ['Notversorgung', 'Batterie und statischer Wechselrichter']],
  parts: ['Elektronikraum', 'Batterie', 'Generatorleitungen', 'Kabelbündel', 'Aussenbordanschluss']
});
(function () {
  const mR = c.m(0x3a4450, { metal: 0.5, rough: 0.5 }), mW = flowMat(c, 0xb48cff, 'elec'), mB = c.m(0x6b4fb8, { metal: 0.3, rough: 0.5 }), R = [];
  [4.95, 5.45, 5.95].forEach(xx => SIDES.forEach(side => R.push(rbox(0.5, 0.8, 0.42, 0.02, xx, -1.15, 0.62 * side))));
  c.add(merge(R), mR, null, 'Geräteschränke im Elektronikraum');
  c.add(merge([rbox(0.28, 0.22, 0.22, 0.02, 3.75, -1.62, 0.16), rbox(0.28, 0.2, 0.2, 0.02, 3.75, -1.62, -0.16)]), mB, null, 'Batterie und statischer Wechselrichter');
  const L = [];
  SIDES.forEach(side => {
    L.push(tube([engP(1.6, -0.55, 0.25, side), engP(1.8, 0.0, 0.62, side), engP(2.4, 0.62, -0.05, side), onW(ZE, 0.2, 0.25, side), onW(2.2, 0.22, 0.3, side), V(11.95, -0.8, 1.45 * side), V(6.9, -0.8, 1.45 * side), V(5.97, -1.0, 0.85 * side)], 0.028));
  });
  L.push(tube([V(28.29, 0.5, -0.15), V(26.84, 0.0, -0.55), V(24.26, -0.7, -1.35), V(12.55, -0.8, -1.5), V(6.9, -0.82, -1.45), V(5.97, -1.0, -0.9)], 0.028));
  L.push(tube([V(2.85, FB(2.85) + 0.06, -0.35), V(3.2, -1.4, -0.55), V(3.6, -1.3, -0.6)], 0.028));
  c.add(merge(L), mW, null, 'Generator- und Speiseleitungen');
  c.add(box(0.26, 0.05, 0.18, 2.85, FB(2.85) + 0.04, -0.35), mB, null, 'Aussenbordanschluss');
})();

/* ====================== ZAPFLUFT UND KLIMA ====================== */
c = comp({
  id: 'zapfluft', name: 'Zapfluft (Pneumatik)', short: 'Zapfluft', cat: 'Systeme', ata: '36', color: 0xff6a3d, vis: false, clip: true, anchor: [13.15, -0.7, 3.0],
  text: 'Das JT8D gibt Druckluft aus dem Hochdruckverdichter ab, normalerweise aus der 8. Stufe, bei wenig Schub aus der 13. Stufe. Leitungen am Vorderholm führen sie in den Rumpf. Ein Trennventil (Isolation Valve) koppelt beide Seiten, die APU und ein Bodenanschluss können einspeisen. Die Luft versorgt die beiden Klimaaggregate, die Enteisung der Vorflügel, die Anlasser der Triebwerke und die Vorspannung der Hydraulikbehälter.',
  facts: [['Entnahme', 'HP-Verdichter, 8. und 13. Stufe'], ['Verbraucher', 'Klima, Flügelenteisung, Anlasser, Hydraulikbehälter'], ['Kopplung', 'Trennventil (Isolation Valve)'], ['Einspeisung', 'Triebwerke, APU, Bodenwagen']],
  parts: ['Zapfluftventile', 'Leitungen am Vorderholm', 'Trennventil', 'APU-Leitung', 'Enteisungsrohre', 'Bodenanschluss']
});
(function () {
  const mD = flowMat(c, 0xff6a3d, 'bleed', { metal: 0.6, rough: 0.35 }), L = [], P = [];
  SIDES.forEach(side => {
    const p = [engP(2.2, 0.38, -0.25, side), engP(2.6, 0.62, 0, side), engP(2.95, 0.68, 0, side)];
    stepsBy(ZE - 0.3, 1.3, 0.7).forEach(s => p.push(onW(s, 0.11, 0.1, side)));
    p.push(V(11.85, -1.3, 0.7 * side), V(11.75, -1.55, 0.55 * side));
    L.push(tube(p, 0.05));
    const wai = [onW(ZE + 0.6, 0.11, 0.1, side)]; stepsBy(5.0, 13.6, 0.7).forEach(s => wai.push(onW(s, 0.06, 0, side)));
    L.push(tube(wai, 0.026));
    P.push(rbox(0.3, 0.16, 0.22, 0.03, XE + 2.4, YE + 0.5, (ZE - 0.2) * side));
  });
  L.push(tube([V(11.75, -1.55, 0.55), V(11.75, -1.55, -0.55)], 0.05));
  L.push(tube([V(28.13, 0.4, 0.0), V(27, 0.0, 0.7), V(24.18, -0.8, 0.9), V(17.55, -1.25, 0.9), V(12.55, -1.45, 0.62), V(11.75, -1.55, 0.55)], 0.045));
  c.add(merge(L), mD, null, 'Zapfluftleitungen');
  P.push(cyl(0.1, 0.1, 0.26, 'z', 10.2, -1.55, 0, 14), box(0.22, 0.14, 0.22, 11.0, -2.0, 0.4));
  c.add(merge(P), c.m(0x8a5a40, { metal: 0.6, rough: 0.4 }), null, 'Zapfluftventile, Trennventil, Bodenanschluss');
})();
c = comp({
  id: 'klima', name: 'Klimaanlage und Druckregelung', short: 'Klima', cat: 'Systeme', ata: '21', color: 0x57e3c4, clip: true, vis: false, anchor: [11.95, -2.1, 1.3],
  text: 'Zwei Klimaaggregate (Packs) in der Klimaanlagenbucht unter dem Mittelflügel kühlen die Zapfluft mit Stauluft und einer Kühlturbine (Air Cycle Machine). Die Luft geht in eine Mischkammer, steigt in den Seitenwänden auf und strömt über die Deckenkanäle in die Kabine; das Cockpit erhält eine eigene Leitung. Das Auslassventil hinten rechts regelt den Kabinendruck; die frühen -200 hatten eine pneumatisch-elektrische Druckregelung mit Handbetrieb als Rückfallebene.',
  facts: [['Packs', '2 Luftkreislauf-Kühlaggregate'], ['Lage', 'Klimaanlagenbucht unter dem Mittelflügel'], ['Kabinenhöhe', 'höchstens ca. 2 400 m (8 000 ft)'], ['Druckdifferenz', 'bis ca. 7,5 psi']],
  parts: ['Pack links und rechts', 'Stauluft-Einlässe', 'Mischkammer', 'Steigleitungen', 'Deckenkanäle', 'Auslassventil']
});
(function () {
  const mU = c.m(0x4e8f84, { metal: 0.5, rough: 0.4 }), mD = flowMat(c, 0x57e3c4, 'pack', { metal: 0.2, rough: 0.5 }), U = [], L = [];
  SIDES.forEach(side => {
    U.push(rbox(1.3, 0.34, 0.52, 0.05, 10.65, -1.92, 0.95 * side), cyl(0.16, 0.16, 0.3, 'z', 10.2, -1.92, 0.95 * side, 16));
    L.push(tube([V(11.75, -1.55, 0.55 * side), V(12.35, -1.78, 0.95 * side)], 0.06));
    L.push(tube([V(11.6, -1.78, 0.95 * side), V(11.07, -1.45, 0.55 * side), V(10.66, -1.2, 0.25 * side)], 0.08));
    L.push(tube([V(10.66, -1.2, 0), V(10.77, -1.0, 1.15 * side), V(10.89, -0.3, 1.66 * side), V(10.95, 0.9, 1.63 * side), V(11.01, 1.78, 0.6 * side)], 0.08));
    L.push(tube([V(5.4, 1.82, 0.5 * side), V(23.45, 1.82, 0.5 * side)], 0.06, { dens: 0.6 }));
  });
  U.push(cyl(0.28, 0.28, 0.5, 'y', 9.2, -1.2, 0, 20));
  L.push(tube([V(10.66, -1.2, 0), V(6.9, -0.75, -0.15), V(3.0, -0.75, -0.15), V(2.45, -0.1, -0.15)], 0.06));
  const ov = fpt(21.6, tOf(21.6, -1.0, -1), 0.012); U.push(rbox(0.42, 0.26, 0.06, 0.02, ov[0], ov[1], ov[2]));
  c.add(merge(U), mU, null, 'Packs, Mischkammer, Auslassventil');
  c.add(merge(L), mD, null, 'Luftkanäle');
})();

/* ====================== APU ====================== */
c = comp({
  id: 'apu', name: 'Hilfstriebwerk (APU)', short: 'APU', cat: 'Systeme', ata: '49', color: 0xc9b58a, clip: true, anchor: [27.97, 0.75, 0.6],
  text: 'Im Heckkonus, hinter einem Brandschott, sitzt eine kleine Gasturbine vom Typ AiResearch GTCP85. Sie liefert am Boden Strom über einen eigenen Generator und Zapfluft für Klimaanlage und Triebwerksanlass. Im Flug darf sie bei der -200 meist nur Strom liefern und nur in geringer Höhe gestartet werden. Die Luft kommt durch einen Einlass am Heckkonus, das Abgas tritt hinten aus.',
  facts: [['Typ', 'AiResearch (Garrett) GTCP85-129'], ['Generator', 'ca. 40 kVA'], ['Brandschutz', 'Brandschott, eigene Löschflasche'], ['Start', 'Batterie und Gleichstrom-Anlasser']],
  parts: ['Gasturbine', 'Getriebe', 'Generator', 'Lufteinlauf mit Klappe', 'Abgasrohr', 'Brandschott']
});
const APU = { flap: null };
(function () {
  const mA = c.m(0xc9b58a, { metal: 0.7, rough: 0.35 }), mE = c.m(0x5b5f64, { metal: 0.8, rough: 0.4 });
  const XF = 27.16, sF = sec(XF);
  c.add(gridGeo(range(0, 1, 4), TS, (r, t) => { const p = fpt(XF, t, -0.03); return [XF, lerp(sF.yc, p[1], r), p[2] * r]; }), c.m(0x9aa3ab, { metal: 0.6, rough: 0.4, op: 0.55 }), null, 'Brandschott');
  c.add(merge([cyl(0.24, 0.27, 1.0, 'x', 28.09, 0.5, 0, 24), rbox(0.42, 0.3, 0.4, 0.05, 27.53, 0.3, 0), cyl(0.13, 0.13, 0.3, 'x', 27.41, 0.32, 0.24, 14)]), mA, null, 'Gasturbine, Getriebe, Generator');
  const end = sec(FLEN);
  c.add(merge([tube([V(28.49, 0.5, 0), V(29.1, 0.52, 0), V(FLEN - 0.01, end.yc, 0)], 0.12, { rs: 14 }), tube([V(27.65, FB(27.65) + 0.08, -0.05), V(27.69, 0.05, -0.05), V(27.77, 0.3, 0)], 0.11, { rs: 12 })]), mE, null, 'Abgasrohr und Lufteinlauf');
  const h0 = V(27.49, FB(27.49) - 0.005, 0), p = pivot(c.g, h0.clone().add(V(0, 0, -0.2)), h0.clone().add(V(0, 0, 0.2)), 1); APU.flap = p;
  c.add(gridGeo(stepsBy(27.49, 27.94, 0.09), [-0.15, 0.15], (x, z) => [x, FB(x) - 0.008, z], { flip: true }), c.m(0xe6e8ea, paint({ side: T.DoubleSide })), p.inner, 'Einlassklappe');
})();

/* ====================== WASSER, SAUERSTOFF, BRANDSCHUTZ ====================== */
c = comp({
  id: 'wasser', name: 'Wasser und Abwasser', short: 'Wasser', cat: 'Systeme', ata: '38', color: 0x6fb6ff, vis: false, clip: true, anchor: [22.08, -0.9, 1.0],
  text: 'Ein Trinkwassertank hinten unter dem Kabinenboden versorgt Bordküchen und Waschbecken; Druckluft drückt das Wasser durch die Leitungen. Die Toiletten der 737-200 sind Umlauf-Spültoiletten: Jede hat einen eigenen Tank mit Chemie, der Spülwasser filtert und wiederverwendet und am Boden über einen Anschluss geleert wird.',
  facts: [['Trinkwasser', 'ca. 110 L'], ['Toiletten', 'Umlaufspülung mit eigenem Tank'], ['Frostschutz', 'beheizte Leitungen und Abläufe']],
  parts: ['Trinkwassertank', 'Toilettentanks', 'Leitungen', 'Wartungsanschlüsse']
});
(function () {
  c.add(merge([cyl(0.24, 0.24, 0.9, 'x', 21.0, -1.25, 0.42, 18), cyl(0.16, 0.16, 0.5, 'x', 21.35, -0.75, -1.0, 14), cyl(0.16, 0.16, 0.5, 'x', 21.35, -0.75, 1.0, 14), cyl(0.16, 0.16, 0.5, 'x', 4.85, -0.75, 1.05, 14)]), c.m(0x4f86c6, { metal: 0.5, rough: 0.4 }), null, 'Trinkwassertank und Toilettentanks');
  const mL = flowMat(c, 0x6fb6ff, 'water', { metal: 0.3, rough: 0.4 });
  c.add(merge([tube([V(21.7, -1.2, 0.42), V(15.55, -0.66, 0.45), V(6.9, -0.66, 0.45), V(5.56, -0.45, -1.05)], 0.018), tube([V(21.7, -1.2, 0.42), V(23.12, -0.6, 0.6), V(23.77, -0.45, 0.3)], 0.018), tube([V(22.26, -1.2, 0.2), V(22.39, -0.6, 1.0)], 0.018)]), mL, null, 'Wasserleitungen');
})();
c = comp({
  id: 'sauerstoff', name: 'Sauerstoff', cat: 'Systeme', ata: '35', color: 0x9be86f, vis: false, clip: true, anchor: [5.73, 1.4, -1.1],
  text: 'Die Piloten atmen im Notfall aus Masken, die eine Hochdruckflasche versorgt. Für die Kabine sitzen über den Sitzreihen chemische Sauerstoffgeneratoren in den Serviceeinheiten; fällt der Kabinendruck, fallen die Masken heraus, und ein Zug an der Maske startet den Generator für rund 12 Minuten. Bei den ersten -200 kam der Kabinensauerstoff noch aus Flaschen über ein Leitungsnetz. Dazu kommen tragbare Flaschen für die Besatzung.',
  facts: [['Cockpit', 'Hochdruckflasche, Masken'], ['Kabine', 'chemische Generatoren, ca. 12 min'], ['Auslösung', 'automatisch ab ca. 4 300 m Kabinenhöhe']],
  parts: ['Besatzungsflasche', 'Masken', 'Chemische Generatoren', 'Tragbare Flaschen']
});
(function () {
  const mB = c.m(0x9be86f, { metal: 0.5, rough: 0.35 }), G = [];
  c.add(merge([cyl(0.11, 0.11, 0.65, 'x', 5.0, -1.45, 1.0, 16), sph(0.11, 5.325, -1.45, 1.0), sph(0.11, 4.675, -1.45, 1.0)]), mB, null, 'Sauerstoffflasche für die Besatzung');
  c.add(tube([V(5.73, -1.45, 1.0), V(4.79, -0.9, 1.15), V(2.9, -0.45, 1.0), V(2.4, 0.15, 0.8)], 0.014), flowMat(c, 0x9be86f, 'oxy'), null, 'Leitung zu den Masken');
  const rows = []; for (let r = 0; r < 3; r++) rows.push(6.15 + r * 0.97); [[9.15, 4], [12.45, 1], [14.0, 10]].forEach(z => { for (let r = 0; r < z[1]; r++) rows.push(z[0] + r * 0.787); });
  rows.forEach(x => SIDES.forEach(s => G.push(box(0.17, 0.05, 0.4, x, 1.07, 0.96 * s))));
  c.add(merge(G), c.m(0xd6e8c8, { metal: 0.2, rough: 0.6 }), null, 'Chemische Sauerstoffgeneratoren in den Serviceeinheiten');
})();
c = comp({
  id: 'brandschutz', name: 'Brandschutz', short: 'Brandschutz', cat: 'Systeme', ata: '26', color: 0xff4f4f, vis: false, clip: true, anchor: [16.15, -0.6, 1.0],
  text: 'Jedes Triebwerk hat eine Brandmeldeschleife. Zwei Löschflaschen im Hauptfahrwerksschacht lassen sich wahlweise in das linke oder rechte Triebwerk entladen: Feuergriff ziehen trennt das Triebwerk von Kraftstoff, Hydraulik, Zapfluft und Generator, Drehen entlädt eine Flasche, die zweite steht als Reserve bereit. Die APU hat eine eigene Flasche im Heck. Die Frachträume der -200 waren ursprünglich luftdicht abgeschlossene Räume ohne Löschanlage (Klasse D), in denen ein Feuer am Sauerstoffmangel erstickt.',
  facts: [['Triebwerke', '2 Flaschen, wahlweise links oder rechts'], ['APU', '1 Flasche im Heck'], ['Frachträume', 'Klasse D, ohne Löschanlage (ursprünglich)'], ['Bedienung', 'Feuergriffe auf dem Sockel']],
  parts: ['Triebwerks-Löschflaschen', 'APU-Löschflasche', 'Löschleitungen', 'Brandmeldeschleifen']
});
(function () {
  const mR = c.m(0xd73a3a, { metal: 0.4, rough: 0.35 }), B = [], L = [];
  SIDES.forEach(side => { B.push(sph(0.13, 16.35, -1.0, 0.28 * side)); L.push(tube([V(16.35, -1.0, 0.28 * side), V(14.95, -1.05, 1.2 * side), onW(2.4, 0.2, 0.3, side), onW(ZE, 0.18, 0.3, side), engP(2.4, 0.62, 0, side), engP(1.9, 0.35, 0.55, side)], 0.014)); });
  B.push(sph(0.11, 27.0, 0.3, 0.45));
  L.push(tube([V(27, 0.3, 0.45), V(27.73, 0.5, 0.3)], 0.014));
  c.add(merge(B), mR, null, 'Löschflaschen');
  c.add(merge(L), flowMat(c, 0xff4f4f, 'fire'), null, 'Löschleitungen');
})();

/* ====================== SENSOREN UND ANTENNEN ====================== */
c = comp({
  id: 'sensoren', name: 'Sensoren und Antennen', short: 'Antennen', cat: 'Avionik und Licht', ata: '34', color: 0x6c7a88, clip: true, anchor: [7.84, 2.35, 0.3],
  text: 'Im Radom schwenkt die Wetterradarantenne. Am Bug messen Staurohre (Pitot) den Gesamtdruck, statische Druckentnahmen den Umgebungsdruck; sie speisen die Fahrtmesser und Höhenmesser direkt über Leitungen, bei späteren -200 über einen Luftdatenrechner. Zwei Anstellwinkelgeber steuern die Überziehwarnung mit dem Steuerknüppelschüttler (Stick Shaker). Auf Rücken und Bauch sitzen Antennen für Funk (VHF), Transponder (ATC), Entfernungsmessung (DME), Marker und die Funkhöhenmesser, in der Spitze der Seitenflosse die VOR-Antenne. GPS und TCAS gab es ursprünglich nicht; sie wurden später nachgerüstet.',
  facts: [['Luftdaten', 'Pitot und statische Druckentnahmen, Gesamttemperatur'], ['Überziehwarnung', '2 Anstellwinkelgeber, Stick Shaker'], ['Navigation', 'VOR/ILS, ADF, DME, Marker; Option INS oder Doppler'], ['Funk', '2 VHF, HF']],
  parts: ['Wetterradar', 'Staurohre', 'Anstellwinkelgeber', 'Statikanschlüsse', 'VHF', 'ATC', 'DME', 'ADF', 'Marker', 'Funkhöhenmesser', 'VOR']
});
const RADAR = new T.Group();
(function () {
  const mA = c.m(0x2c3440, { metal: 0.4, rough: 0.45 }), mW = c.m(0xf2f4f6, paint()), mP = c.m(0xb7c0c8, { metal: 0.9, rough: 0.25 });
  RADAR.position.set(0.82, -0.3, 0); c.g.add(RADAR);
  const ri = new T.Group(); ri.position.set(-0.82, 0.3, 0); RADAR.add(ri);
  c.add(merge([cyl(0.29, 0.29, 0.03, 'x', 0.62, -0.3, 0, 32), box(0.2, 0.07, 0.07, 0.72, -0.3, 0)]), mA, ri, 'Wetterradarantenne');
  c.add(box(0.12, 0.42, 0.32, 1.31, -0.35, 0), mA, null, 'Radar-Sende-Empfänger');
  const blade = (xx, t, h, len, thick) => {
    const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(len, 0); s.lineTo(len * 0.82, h); s.lineTo(len * 0.5, h); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: thick || 0.03, bevelEnabled: false }); g.translate(-len / 2, -0.02, -(thick || 0.03) / 2);
    const p = fpt(xx, t, 0), n = fnorm(xx, t), zA = V(1, 0, 0).cross(n);
    g.applyMatrix4(new T.Matrix4().makeBasis(V(1, 0, 0), n, zA).setPosition(p[0], p[1], p[2])); return g;
  };
  const top = PI / 2, bot = -PI / 2, A = [];
  [[5.5, top, 0.07, 0.3], [7.8, top, 0.28, 0.48], [10.4, top, 0.08, 0.25], [21.0, top, 0.28, 0.48], [6.8, bot, 0.08, 0.3], [8.7, bot, 0.28, 0.48], [7.4, bot, 0.12, 0.2], [19.4, bot, 0.12, 0.22], [9.6, bot, 0.08, 0.36]].forEach(a => A.push(blade(a[0], a[1], a[2], a[3])));
  c.add(merge(A), mW, null, 'Antennen (VHF, ATC, DME, ADF, Marker)');
  c.add(merge([box(0.3, 0.03, 0.22, 19.0, FB(19.0) - 0.01, 0.32), box(0.3, 0.03, 0.22, 19.0, FB(19.0) - 0.01, -0.32), sph(0.16, 12.45, FT(12.45), 0, 1.6, 0.22, 0.9)]), mA, null, 'Funkhöhenmesser-Antennen und ADF-Schleifenantenne');
  const P = [];
  [[2.75, 0.20, 1], [2.75, 0.20, -1], [2.9, -0.15, 1]].forEach(q => {
    const t = tOf(q[0], q[1], q[2]), b = fv3(q[0], t, 0), n = fnorm(q[0], t).multiply(V(1, 1, 1));
    const e = b.clone().addScaledVector(n, 0.13);
    P.push(rod(b, e, 0.016, 6), cyl(0.012, 0.012, 0.24, 'x', e.x - 0.11, e.y, e.z, 8));
  });
  SIDES.forEach(side => { const b = fv3(3.35, tOf(3.35, -0.30, side), 0.035); P.push(box(0.12, 0.03, 0.02, b.x, b.y, b.z)); const s2 = fv3(5.25, tOf(5.25, -0.2, side), 0.002); P.push(cyl(0.045, 0.045, 0.01, 'z', s2.x, s2.y, s2.z, 12)); });
  c.add(merge(P), mP, null, 'Staurohre, Anstellwinkelgeber, Statikanschlüsse');
})();

/* ====================== AUSSENBELEUCHTUNG ====================== */
c = comp({
  id: 'licht', name: 'Aussenbeleuchtung', short: 'Licht', cat: 'Avionik und Licht', ata: '33', color: 0xff5a5a, label: false, anchor: [18.35, 0.5, 14.2],
  text: 'Positionslichter zeigen die Flugrichtung: rot links, grün rechts, weiss am Heck. Weisse Blitzlichter (Strobes) an Flügelspitzen und Heck und rote Drehlichter (Anti-Collision Beacon) auf Rücken und Bauch machen das Flugzeug sichtbar. Landescheinwerfer in der Flügelwurzel-Vorderkante (bei vielen -200 zusätzlich ausfahrbare unter dem Rumpf), Rollscheinwerfer am Bugfahrwerk, Logo-Scheinwerfer und Flügel-Beobachtungslampen ergänzen die Ausstattung.',
  facts: [['Positionslichter', 'rot links, grün rechts, weiss hinten'], ['Strobe', 'Blitz an Spitzen und Heck'], ['Beacon', 'rot, oben und unten'], ['Landelicht', 'Flügelwurzel-Vorderkante, teils ausfahrbar']],
  parts: ['Positionslichter', 'Strobes', 'Beacons', 'Landescheinwerfer', 'Logo-Scheinwerfer', 'Flügel-Beobachtungslampen']
});
const LIGHTS = [];
(function () {
  const cvs = document.createElement('canvas'); cvs.width = cvs.height = 128;
  const x = cvs.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.15, 'rgba(255,255,255,.7)'); gr.addColorStop(0.45, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  const glowTex = new T.CanvasTexture(cvs);
  const add = (p, col, kind, size, nm) => {
    const m = c.m(col, { glow: col, gi: 0.15, metal: 0.1, rough: 0.2 }); m.userData.noHi = true;
    c.add(sph(kind === 'land' ? 0.08 : 0.05, p.x, p.y, p.z), m, null, nm);
    const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: col, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false }));
    sp.position.copy(p); sp.scale.setScalar(size); sp.raycast = () => {}; sp.visible = false; c.g.add(sp);
    LIGHTS.push({ m, sp, kind, col, size });
  };
  SIDES.forEach(side => {
    const tip = sideV(fv(W, TIP - 0.04, 0.04, 0), side); tip.x -= 0.04;
    add(tip, side > 0 ? 0xff2a2a : 0x2aff6a, 'nav', 2.2, side > 0 ? 'Positionslicht rot' : 'Positionslicht grün');
    add(tip.clone().add(V(0.3, 0.03, 0)), 0xffffff, 'strobe', 6, 'Strobe');
    add(sideV(fv(W, 2.2, 0.01, -0.2), side), 0xfff3d6, 'land', 4.5, 'Landescheinwerfer');
    add(sideV(fv(HT, 1.2, 0.2, 1.1), side), 0xfff3d6, 'logo', 2.0, 'Logo-Scheinwerfer');
    add(V(10.77, 0.55, side * (halfW(10.77, 0.55) + 0.01)), 0xfff3d6, 'scan', 1.6, 'Flügel-Beobachtungslampe');
  });
  add(V(FLEN + 0.03, sec(FLEN).yc + 0.12, 0), 0xffffff, 'nav', 1.8, 'Hecklicht weiss');
  add(V(FLEN + 0.03, sec(FLEN).yc - 0.12, 0), 0xffffff, 'strobe', 4.5, 'Heck-Strobe');
  add(V(14.75, FT(14.75) + 0.05, 0), 0xff2a1a, 'beacon', 3.0, 'Beacon oben');
  add(V(18.35, FB(18.35) - 0.05, 0), 0xff2a1a, 'beacon', 3.0, 'Beacon unten');
})();
