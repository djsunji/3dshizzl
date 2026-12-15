/* ====================== SYSTEME ====================== */
const FLOW = (function () {
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 4; const x = cv.getContext('2d'), g = x.createLinearGradient(0, 0, 128, 0);
  g.addColorStop(0, '#000'); g.addColorStop(0.5, '#000'); g.addColorStop(0.78, '#fff'); g.addColorStop(0.86, '#fff'); g.addColorStop(1, '#000');
  x.fillStyle = g; x.fillRect(0, 0, 128, 4); const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(0.7, 1); return t;
})();
const FLOWMATS = [];
function flowMat(cc, col, key, o) { const m = cc.m(col, Object.assign({ metal: 0.35, rough: 0.45, glow: col, gi: 0 }, o)); m.emissiveMap = FLOW; m.userData.flowKey = key; FLOWMATS.push(m); return m; }
const onW = (s, f, h, side) => sideV(fv(W, s, f, h || 0), side || 1);
const engP = (D, x, y, z) => V(D.x + x, D.y + y, D.z + z * Math.sign(D.z));   // Punkt am Triebwerk D, z positiv = nach aussen
const RT = 0.06;                                 // Rohrdicke im Modell (übertrieben, damit man sie sieht)
const ycAt = x => sec(x).yc;

/* ====================== KRAFTSTOFF ====================== */
c = comp({
  id: 'kraftstoff', name: 'Kraftstoffanlage', short: 'Kraftstoff', cat: 'Systeme', ata: '28', color: 0xff9c33, clip: true, vis: false, anchor: [36, -2.2, 14],
  text: 'Die A380 tankt bis zu rund 320 000 Liter (etwa 254 t) in elf Tanks. Einen Mitteltank hat sie nicht: Jeder Flügel enthält einen Innentank, einen Mitteltank, einen Aussentank und zwei Speisetanks, aus denen die Triebwerke versorgt werden; dazu kommt der Trimmtank im Höhenleitwerk. Die Rechner pumpen den Kraftstoff im Flug zwischen den Tanks um, halten so die Speisetanks voll, entlasten den Flügel und verschieben den Schwerpunkt nach hinten. Am Boden wird über Kupplungen unter beiden Flügeln druckbetankt.',
  facts: [['Kraftstoff', 'bis ca. 320 000 l'], ['Tanks', '11: je Flügel Innen-, Mittel-, Aussentank und 2 Speisetanks, dazu Trimmtank'], ['Speisung', 'Speisetank zu Triebwerk, Querspeisung möglich'], ['Schnellablass', 'Düsen an den Flügelhinterkanten'], ['Betankung', 'Druckbetankung unter beiden Flügeln']],
  parts: ['Innentanks', 'Speisetanks 1 bis 4', 'Mitteltanks', 'Aussentanks', 'Trimmtank', 'Entlüftungstanks', 'Förderpumpen', 'Querspeiseleitung', 'Schnellablassdüsen', 'Betankungskupplungen']
});
const FUEL = { plane: new T.Plane(V(0, -1, 0), 0) };
(function () {
  const shell = c.m(0xffc070, { metal: 0.1, rough: 0.4, op: 0.12 }), mFuel = c.m(0xff9022, { metal: 0.1, rough: 0.35, op: 0.55, glow: 0x6a3000, gi: 0.35 });
  mFuel.clippingPlanes = [FUEL.plane]; mFuel.userData.fuel = true;
  [[3.6, 9.6, 'Innentanks', 1], [9.65, 17.3, 'Speisetanks 2 und 3', 1], [17.35, 23.0, 'Mitteltanks', 1], [23.05, 29.3, 'Speisetanks 1 und 4', 1], [29.35, 35.8, 'Aussentanks', 1], [35.85, 38.4, 'Entlüftungstanks', 0]].forEach(t => {
    const gb = both(foilGeo(W, stepsBy(t[0], t[1], 0.9), 0.14, 0.60, { sc: 0.86, nF: 8 }));
    c.add(gb, shell, null, t[2]); if (t[3]) c.add(gb, mFuel, null, t[2] + ', Kraftstoff');
  });
  const gh = both(foilGeo(HT, stepsBy(1.8, 12.5, 0.9), 0.14, 0.62, { sc: 0.8, nF: 8 }));
  c.add(gh, shell, THS.inner, 'Trimmtank'); c.add(gh, mFuel, THS.inner, 'Trimmtank, Kraftstoff');
  const mL = flowMat(c, 0xff9c33, 'fuel'), L = [], P = [];
  ENGS.forEach(D => {
    const side = Math.sign(D.z), s = Math.abs(D.z), sp = D.no === 2 || D.no === 3 ? 12.5 : 27.5, pump = onW(sp, 0.2, -0.7, side);
    L.push(tube([pump, onW((sp + s) / 2, 0.18, -0.7, side), onW(s, 0.15, -0.6, side), engP(D, 5.0, 1.55, 0), engP(D, 3.6, 1.15, 0), engP(D, 3.0, 0.8, 0.25)], RT));
    P.push(cyl(0.12, 0.12, 0.35, 'x', pump.x, pump.y, pump.z, 12), cyl(0.12, 0.12, 0.35, 'x', pump.x + 0.5, pump.y, pump.z, 12));
  });
  SIDES.forEach(side => {
    L.push(tube([onW(4.5, 0.58, -0.7, side), onW(30.4, 0.58, -0.7, side), onW(31.0, 0.85, -0.9, side)], RT * 0.7));   // Schnellablassleitung
    const j = onW(31.0, 0.92, -1, side); P.push(cyl(0.08, 0.04, 0.4, 'x', j.x, j.y, j.z, 10));
  });
  L.push(tube([onW(27.5, 0.24, -0.6, 1), onW(12.5, 0.24, -0.6, 1), onW(5.0, 0.24, -0.6, 1), V(28.0, -3.0, 1.2), V(28.0, -3.0, -1.2), onW(5.0, 0.24, -0.6, -1), onW(12.5, 0.24, -0.6, -1), onW(27.5, 0.24, -0.6, -1)], RT));   // Querspeiseleitung
  L.push(tube([V(28.0, -3.0, 0.6), V(40, -3.3, 0.9), V(52, -2.9, 0.9), V(60, -1.0, 0.8), V(65.5, 1.0, 0.4)], RT * 0.7));   // Umpumpleitung zum Trimmtank und zur APU
  const rc = onW(18.0, 0.3, -1, 1);
  L.push(tube([rc, onW(16.5, 0.35, -0.6, 1), onW(4.0, 0.35, -0.6, 1), onW(4.0, 0.35, -0.6, -1), onW(16.5, 0.35, -0.6, -1), onW(18.0, 0.3, -1, -1)], RT * 0.8));
  c.add(merge(L), mL, null, 'Kraftstoffleitungen');
  SIDES.forEach(e => { const r2 = onW(18.0, 0.3, -1, e); P.push(box(0.7, 0.12, 0.5, r2.x, r2.y - 0.05, r2.z)); }); P.push(cyl(0.2, 0.2, 0.3, 'z', 28.0, -3.0, 0, 14));
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Pumpen, Ventile, Betankungsstation');
})();

/* ====================== HYDRAULIK: ZWEI SYSTEME, 5000 PSI ====================== */
const HYDTXT = 'Die A380 arbeitet mit 5000 psi statt der üblichen 3000 psi: So werden Leitungen, Stellzylinder und Flüssigkeitsmenge kleiner und leichter. Es gibt nur zwei Hydrauliksysteme, Grün und Gelb. Als dritte und vierte Energiequelle dienen die beiden elektrischen Netze: Elektrohydrostatische Stellantriebe (EHA, EBHA) mit eigenem Motor und eigener kleiner Hydraulik bewegen die Ruder, wenn beide Systeme ausfallen (Architektur 2H/2E).';
const HYD = [
  { id: 'hyd_g', name: 'Hydraulik Grün', short: 'Grün', col: 0x3fbf5f, ks: [0, 1], text: 'System Grün wird von den beiden linken Triebwerken angetrieben, mit je zwei Pumpen (EDP) pro Triebwerk; am Boden helfen zwei elektrische Pumpen. Es betätigt unter anderem das Fahrwerk, die normalen Bremsen und Ruder-Stellantriebe. ' + HYDTXT,
    facts: [['Druck', '5 000 psi (345 bar)'], ['Pumpen', '4 EDP an Triebwerk 1 und 2, 2 Elektropumpen'], ['Verbraucher', 'Fahrwerk, Bremsen, Flugsteuerung']], parts: ['Triebwerkspumpen', 'Elektropumpen', 'Behälter', 'Leitungen'] },
  { id: 'hyd_y', name: 'Hydraulik Gelb', short: 'Gelb', col: 0xffd23f, ks: [2, 3], text: 'System Gelb wird von den beiden rechten Triebwerken angetrieben, mit je zwei Pumpen (EDP) pro Triebwerk; am Boden helfen zwei elektrische Pumpen, die auch die Frachttüren bewegen. Es betätigt unter anderem die Ersatzbremsen, die Frachttüren und Ruder-Stellantriebe. ' + HYDTXT,
    facts: [['Druck', '5 000 psi (345 bar)'], ['Pumpen', '4 EDP an Triebwerk 3 und 4, 2 Elektropumpen'], ['Verbraucher', 'Ersatzbremsen, Frachttüren, Flugsteuerung']], parts: ['Triebwerkspumpen', 'Elektropumpen', 'Behälter', 'Leitungen'] }
];
const RAT = {};                                   // die Stauluftturbine der A380 liefert nur Strom (für EHA/EBHA) und ist hier nicht gebaut
HYD.forEach((h, hk) => {
  const side = hk ? -1 : 1, D0 = ENGS[h.ks[0]];
  c = comp({ id: h.id, name: h.name, short: h.short, cat: 'Systeme', ata: '29', color: h.col, clip: true, vis: false, anchor: [D0.x + 5, D0.y - 0.6, D0.z + 1.2 * side], text: h.text, facts: h.facts, parts: h.parts });
  const mL = flowMat(c, h.col, h.id), L = [], P = [], dy = (hk - 0.5) * 0.2, zt = side * 0.3;
  const hub = V(35.0, -2.9 + dy, 1.6 * side);
  h.ks.forEach((k, ii) => {
    const D = ENGS[k], s = Math.abs(D.z), f = 0.66 + ii * 0.02;
    L.push(tube([engP(D, 2.7, -1.0, 0.2), engP(D, 4.6, 1.4, 0.15), engP(D, 6.7, 1.75, 0), onW(s, f, -0.3, side), onW(s * 0.5 + 1.5, f, -0.3, side), onW(SB + 0.3, f, -0.3, side), hub], RT));
    P.push(cyl(0.15, 0.15, 0.38, 'x', D.x + 2.7, D.y - 1.0, D.z + 0.2 * side, 14), cyl(0.15, 0.15, 0.38, 'x', D.x + 3.2, D.y - 1.0, D.z + 0.2 * side, 14));
  });
  L.push(tube([hub, V(46, -3.2 + dy, zt), V(56, -1.9 + dy, zt), V(62, 0.0 + dy, zt * 0.6), V(64.6, 1.2 + dy, 0)], RT));
  L.push(tube([V(64.6, 1.2 + dy, 0), V(65.0, 3.0, 0.08 * side), fv(VT, 3.0 + hk * 5.5, fRud(3.0 + hk * 5.5) - 0.03, 0)], RT * 0.8));
  SIDES.forEach(e => L.push(tube([V(64.6, 1.2 + dy, 0), sideV(fv(HT, 3.0 + hk * 5.0, fEl(3.0 + hk * 5.0) - 0.03, 0), e)], RT * 0.8)));
  L.push(tube([onW(9, 0.67, -0.3, side), onW(20, 0.69, -0.3, side), onW(31, 0.71, -0.3, side)], RT * 0.8));
  if (!hk) {
    SIDES.forEach(e => L.push(tube([hub, V(MG.x, -2.6, (MG.z - 1.0) * e), V(BG.x, -2.9, BG.z * e)], RT * 0.8)));
    L.push(tube([hub, V(30, -3.4, 0.3), V(15, -3.4, 0.3), V(8.5, -3.0, 0.3), V(NG.xt, NG.top, 0.2)], RT * 0.8));
  } else L.push(tube([hub, V(40, -3.4, -1.6), V(48.1, -3.0, -2.2)], RT * 0.8), tube([V(30, -3.4, -1.0), V(11.7, -3.0, -2.2)], RT * 0.8));
  P.push(cyl(0.26, 0.26, 0.7, 'x', 34.0, -2.9, 1.6 * side, 16), cyl(0.18, 0.18, 0.5, 'x', 33.0, -3.2, 2.2 * side, 14), cyl(0.18, 0.18, 0.5, 'x', 33.0, -3.2, 1.0 * side, 14));
  c.add(merge(L), mL, null, 'Hydraulikleitungen');
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Pumpen und Behälter');
});

/* ====================== ELEKTRIK ====================== */
c = comp({
  id: 'elektrik', name: 'Elektrische Anlage', short: 'Elektrik', cat: 'Systeme', ata: '24', color: 0x9b8cff, clip: true, vis: false, anchor: [11, -1.6, 1.6],
  text: 'Jedes der vier Triebwerke treibt einen Generator mit veränderlicher Frequenz (VFG) für 115 V Wechselstrom an: Die Frequenz folgt der Triebwerksdrehzahl (360 bis 800 Hz), dafür entfällt das schwere Konstantdrehzahlgetriebe. Dazu kommen zwei Generatoren an der APU, vier Bodenstromanschlüsse und eine Stauluftturbine (RAT) als Notstromquelle. Strom ist bei der A380 auch Energie für die Flugsteuerung: Die elektrohydrostatischen Stellantriebe (EHA, EBHA) hängen an den beiden Wechselstrom-Notnetzen.',
  facts: [['Hauptgeneratoren', '4 VFG, je 150 kVA, 360 bis 800 Hz'], ['APU', '2 Generatoren, je 120 kVA'], ['Bodenstrom', '4 Anschlüsse'], ['Notstrom', 'RAT mit 70 kVA, Batterien'], ['Netz', '115 V AC, 28 V DC'], ['Elektronikraum', 'unter dem Hauptdeck vorn']],
  parts: ['Generatoren (VFG)', 'APU-Generatoren', 'Elektronikraum', 'Hauptleitungen', 'Batterie']
});
(function () {
  const mL = flowMat(c, 0x9b8cff, 'elec'), L = [], P = [];
  ENGS.forEach(D => {
    const side = Math.sign(D.z), s = Math.abs(D.z);
    P.push(cyl(0.24, 0.24, 0.5, 'x', D.x + 3.0, D.y - 1.0, D.z - 0.3 * side, 16));
    L.push(tube([engP(D, 3.0, -1.0, -0.3), engP(D, 4.9, 1.35, -0.1), engP(D, 7.1, 1.8, 0), onW(s, 0.12, -0.2, side), onW(4, 0.12, -0.2, side), V(18, -2.4, 1.6 * side), V(12, -2.3, 1.5 * side), V(10.5, -2.2, 1.1 * side)], RT * 0.8));
  });
  L.push(tube([V(68.3, ycAt(68.3) - 0.2, 0.3), V(63, ycAt(63) - 0.6, 1.0), V(50, -1.6, 2.6), V(30, -1.6, 2.9), V(14, -1.6, 2.6), V(10.5, -2.2, 1.1)], RT * 0.8));
  L.push(tube([V(10.5, -2.2, 0), V(8, -1.6, 0.5), V(4.6, -0.7, 0.8), V(3.4, -0.4, 0.7)], RT * 0.7));
  for (let i = 0; i < 8; i++) P.push(box(0.55, 1.1, 0.5, 7.3 + (i % 4) * 0.65, -2.2, i < 4 ? 0.7 : -0.7));
  P.push(box(0.5, 0.3, 0.4, 7.2, -2.95, 0));
  c.add(merge(L), mL, null, 'Hauptleitungen'); c.add(merge(P), c.m(0x4a4f5a, { metal: 0.5, rough: 0.5 }), null, 'Generatoren und Elektronikraum');
})();

/* ====================== ZAPFLUFT, KLIMA, APU ====================== */
c = comp({
  id: 'zapfluft', name: 'Zapfluft und Enteisung', short: 'Zapfluft', cat: 'Systeme', ata: '36', color: 0xf0663c, clip: true, vis: false, anchor: [33, -1.0, 9],
  text: 'Heisse, verdichtete Luft wird am Mittel- oder Hochdruckverdichter jedes Trent 900 entnommen, im Vorkühler im Pylon abgekühlt und über eine Sammelleitung entlang der Flügelvorderkante zur Rumpfmitte geführt. Dort speist sie die beiden Klimaaggregate, die Flügelenteisung (nur an den drei äusseren Vorflügeln jeder Seite) und den Triebwerksstart. Am Boden liefert die APU die Luft.',
  facts: [['Quelle', '4 Triebwerke, am Boden APU'], ['Vorkühler', 'im Pylon'], ['Verbraucher', '2 Packs, Flügelenteisung, Triebwerksstart'], ['Sammelleitung', 'entlang der Vorderkante, quer durch den Rumpf']],
  parts: ['Zapfluftventile', 'Vorkühler', 'Sammelleitung', 'Querverbindung', 'Flügelenteisung']
});
(function () {
  const mL = flowMat(c, 0xf0663c, 'bleed'), mW = flowMat(c, 0xff8d6a, 'wai'), L = [], A = [], P = [];
  ENGS.forEach(D => {
    const side = Math.sign(D.z), s = Math.abs(D.z);
    L.push(tube([engP(D, 4.0, 0.7, 0), engP(D, 5.7, 1.5, 0), engP(D, 6.9, 1.75, 0), onW(s, 0.08, 0.1, side)], RT * 1.2));
    P.push(box(0.7, 0.4, 0.45, D.x + 6.0, D.y + 1.75, D.z));
  });
  SIDES.forEach(side => {
    L.push(tube([onW(25.7, 0.08, 0.1, side), onW(14.8, 0.08, 0.1, side), onW(6, 0.08, 0.1, side), onW(SB, 0.1, 0, side), V(21.5, -2.9, 1.2 * side)], RT * 1.2));
    A.push(tube([onW(26.6, 0.05, 0.25, side), onW(38.0, 0.05, 0.25, side)], RT * 0.8));
  });
  L.push(tube([V(21.5, -2.9, 1.2), V(21.5, -2.9, -1.2)], RT * 1.2), tube([V(21.5, -2.9, 0), V(19.6, -3.3, 0)], RT * 1.2));
  L.push(tube([V(21.5, -2.9, 0), V(30, -3.3, 0.6), V(45, -3.3, 0.6), V(56, -2.0, 0.6), V(62, 0.0, 0.5), V(67.2, ycAt(67.2) - 0.3, 0.3)], RT));
  c.add(merge(L), mL, null, 'Zapfluftleitungen'); c.add(merge(A), mW, null, 'Flügelenteisung'); c.add(merge(P), c.m(0x707880, { metal: 0.7, rough: 0.4 }), null, 'Vorkühler');
})();
c = comp({
  id: 'klima', name: 'Klimaanlage und Druck', short: 'Klima', cat: 'Systeme', ata: '21', color: 0x56c2f0, clip: true, vis: false, anchor: [22, -2.9, -2.4],
  text: 'Zwei grosse Klimaaggregate (Packs) in der Bauchverkleidung vor dem Flügel, jedes mit zwei Kühlturbinen, kühlen die Zapfluft. In der Mischkammer wird sie mit gefilterter Kabinenluft gemischt und über Steigleitungen in die Deckenkanäle von Haupt- und Oberdeck verteilt. Die Kabine ist in viele Temperaturzonen geteilt. Vier Ausflussventile regeln den Kabinendruck; die A380 hält auf Reiseflughöhe eine Kabinendruckhöhe von rund 5 000 bis 6 000 ft.',
  facts: [['Packs', '2, je mit 2 Kühlturbinen'], ['Kabinendruckhöhe', 'rund 5 000 bis 6 000 ft im Reiseflug'], ['Luftmischung', 'rund 50 % Frischluft, HEPA-Filter'], ['Ausflussventile', '4']],
  parts: ['Klimaaggregate (2)', 'Mischkammer', 'Steigleitungen', 'Deckenkanäle', 'Ausflussventile']
});
(function () {
  const mL = flowMat(c, 0x56c2f0, 'pack'), L = [], P = [];
  SIDES.forEach(k => {
    P.push(rbox(2.8, 0.85, 1.3, 0.15, 18.9, -3.45, 1.45 * k));
    L.push(tube([V(18.9, -3.0, 1.45 * k), V(19.9, -2.4, 0.7 * k), V(20.5, -2.0, 0)], RT * 1.2));
  });
  SIDES.forEach(side => {
    L.push(tube([V(20.5, -2.0, 0), V(20.3, -1.5, 2.9 * side), V(20.3, 0.85, 2.8 * side), V(20.3, 0.98, 1.4 * side), V(8, 0.98, 1.4 * side)], RT * 1.1));
    L.push(tube([V(20.3, 0.98, 1.4 * side), V(55.6, 0.98, 1.4 * side)], RT * 1.1));
    L.push(tube([V(20.3, 0.85, 2.8 * side), V(20.3, 2.9, 2.5 * side), V(20.3, 3.45, 1.2 * side)], RT), tube([V(8.5, 3.45, 1.2 * side), V(55.6, 3.45, 1.2 * side)], RT));
  });
  P.push(box(1.0, 0.7, 1.2, 20.5, -2.1, 0));
  c.add(merge(L), mL, null, 'Luftverteilung'); c.add(merge(P), c.m(0x8aa1b0, { metal: 0.5, rough: 0.5 }), null, 'Packs und Mischkammer');
})();
c = comp({
  id: 'apu', name: 'Hilfstriebwerk (APU)', short: 'APU', cat: 'Systeme', ata: '49', color: 0xc77dff, clip: true, anchor: [68.4, 2.4, 0.9],
  text: 'Im Heckkonus sitzt eine Gasturbine von Pratt & Whitney Canada (PW980A), die grösste APU in einem Verkehrsflugzeug. Am Boden liefert sie Strom (zwei Generatoren zu je 120 kVA) und Zapfluft für die Klimaanlage und den Triebwerksstart. Vor dem Start öffnet sich die Einlassklappe; die Abgase verlassen das Flugzeug am Heckende. Ein Brandschott trennt sie vom Rumpf.',
  facts: [['Typ', 'PW980A, rund 1 300 kW'], ['Lage', 'Heckkonus, hinter dem Druckschott'], ['Leistung', '2 Generatoren je 120 kVA und Zapfluft'], ['Abgas', 'Auslass am Heckende']],
  parts: ['Gasturbine', 'Generatoren', 'Einlassklappe', 'Abgasrohr', 'Brandschott']
});
const APU = {};
(function () {
  const m = c.m(0x8d949b, { metal: 0.8, rough: 0.35 }), y0 = ycAt(67.8);
  c.add(merge([cyl(0.42, 0.42, 1.3, 'x', 67.6, y0, 0, 20), cyl(0.24, 0.42, 0.5, 'x', 68.5, y0, 0, 18), tube([V(68.7, y0, 0), V(69.5, lerp(y0, ycAt(LEN), 0.5), 0), V(LEN - 0.05, ycAt(LEN), 0)], 0.15, { rs: 12 })]), m, null, 'Gasturbine und Abgasrohr');
  const yb = ycAt(66.6); c.add(box(0.05, 1.8, 1.6, 66.6, yb, 0), c.m(0x9a7b60, { rough: 0.6 }), null, 'Brandschott');
  const xa = 67.2, xb = 68.2, tA = 0.70, p = pivot(c.g, fv3(xb, tA, 0.01), fv3(xb, tA + 0.32, 0.01), 1);
  c.add(gridGeo(range(xa, xb, 6), range(tA, tA + 0.32, 6), (x, t) => fpt(x, t, 0.012)), c.m(0xf6f7f8, paint()), p.inner, 'Einlassklappe');
  APU.flap = p;
})();

/* ====================== LICHT UND SENSOREN ====================== */
c = comp({
  id: 'licht', name: 'Aussenbeleuchtung', short: 'Licht', cat: 'Avionik und Licht', ata: '33', color: 0xffe066, anchor: [50.0, 1.6, 39.6],
  text: 'Positionslichter an den Flügelspitzen (links rot, rechts grün, hinten weiss) sitzen an den Wingtip Fences. Dazu blitzen weisse Strobes, oben und unten am Rumpf rote Beacons, die anzeigen, dass Triebwerke laufen oder gleich starten. Lande- und Rollscheinwerfer sitzen in der Flügelwurzel und am Bugfahrwerk.',
  facts: [['Positionslichter', 'rot links, grün rechts, weiss hinten'], ['Beacons', 'oben und unten, rot'], ['Strobes', 'Flügelspitzen und Heck, weiss'], ['Scheinwerfer', 'Flügelwurzel, Bugfahrwerk']],
  parts: ['Positionslichter', 'Strobes', 'Beacons', 'Landescheinwerfer']
});
const LIGHTS = [];
const GLOW = (function () { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const q = cv.getContext('2d'), g = q.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(0, 0, 64, 64); return new T.CanvasTexture(cv); })();
(function () {
  const lamp = (pos, col, kind, parent) => {
    const m = c.m(col, { glow: col, gi: 0.15, rough: 0.3 }); m.userData.noHi = true;
    const me = c.add(sph(0.06, pos.x, pos.y, pos.z, 1, 1, 1, 12, 8), m, parent, kind === 'nav' ? 'Positionslicht' : kind === 'strobe' ? 'Strobe' : kind === 'beacon' ? 'Beacon' : 'Scheinwerfer', { cast: false });
    const sm = new T.SpriteMaterial({ map: GLOW, color: col, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending });
    const sp = new T.Sprite(sm); sp.position.copy(pos); sp.scale.set(1.0, 1.0, 1); sp.visible = false; (parent || c.g).add(sp);
    LIGHTS.push({ m, sp, kind });
  };
  SIDES.forEach(side => {
    const tip = sideV(fv(W, TIP - 0.03, 0.3, 0), side);
    lamp(tip, side > 0 ? 0xff2a2a : 0x2aff5a, 'nav'); lamp(sideV(fv(W, TIP - 0.05, 0.8, 0), side), 0xffffff, 'strobe');
    lamp(sideV(fv(W, SB + 0.75, 0.012, 0), side).add(V(-0.03, 0, 0)), 0xfff3d0, 'land');
  });
  lamp(V(LEN + 0.07, ycAt(LEN) + 0.25, 0), 0xffffff, 'strobe'); lamp(V(41, FT(41) + 0.05, 0), 0xff2020, 'beacon'); lamp(V(30, -4.76, 0), 0xff2020, 'beacon');
  lamp(V(NG.x + 0.3, FB(NG.x) - 0.35, 0), 0xfff3d0, 'land');
})();
c = comp({
  id: 'sensoren', name: 'Luftdaten-Sensoren', short: 'Sensoren', cat: 'Avionik und Licht', ata: '34', color: 0x7ee0c2, anchor: [4.0, -0.6, 2.6],
  text: 'Am Bug messen Staurohre (Pitot) den Gesamtdruck, statische Druckabnehmer den Umgebungsdruck, Anstellwinkelgeber und Temperaturfühler den Luftzustand. Die Luftdatenrechner berechnen daraus Fahrt, Höhe, Mach und Anstellwinkel für Anzeigen, Autopilot und Flugsteuerung.',
  facts: [['Staurohre', '3, beheizt'], ['Anstellwinkelgeber', '2'], ['Temperaturfühler', 'TAT-Sonde'], ['Rechner', 'Luftdaten- und Trägheitsreferenzsystem']],
  parts: ['Staurohre', 'Anstellwinkelgeber', 'Statische Druckabnehmer', 'TAT-Sonde']
});
(function () {
  const P = [], mS = c.m(0x9aa3ab, { metal: 0.9, rough: 0.25 });
  [[3.9, -0.35, 1], [3.9, -0.85, 1], [3.9, -0.35, -1], [3.9, -0.85, -1]].forEach(q => { const t = tOf(q[0], q[1], q[2]), a = fv3(q[0], t, 0), b = fv3(q[0], t, 0.22); P.push(rod(a, b, 0.025, 6), rod(b, b.clone().add(V(-0.25, 0, 0)), 0.018, 6)); });
  SIDES.forEach(side => { const t = tOf(5.2, -1.1, side), a = fv3(5.2, t, 0), b = fv3(5.2, t, 0.12); P.push(rod(a, b, 0.02, 6), box(0.16, 0.02, 0.06, b.x - 0.05, b.y, b.z)); });
  c.add(merge(P), mS, null, 'Staurohre und Anstellwinkelgeber');
})();

/* ====================== STRUKTUR (Spanten) ====================== */
c = comp({
  id: 'struktur', name: 'Rumpfstruktur', short: 'Spanten', cat: 'Struktur', ata: '53-10', color: 0x8fa3b5, vis: false, clip: true, anchor: [52, 2.4, 2.6],
  text: 'Spanten im Abstand von rund 0,64 m geben dem ovalen Rumpf die Form, Stringer in Längsrichtung versteifen die Haut. Zwei Böden auf Querträgern tragen Haupt- und Oberdeck, darunter liegt der Frachtboden. Die obere Rumpfschale besteht teilweise aus GLARE, einem Schichtstoff aus dünnen Aluminiumblechen und Glasfaserlagen, der Risse bremst. Vorn schliesst das Druckschott hinter dem Radom, hinten ein gewölbtes Druckschott aus CFK vor dem Heckkonus.',
  facts: [['Spantabstand', 'ca. 0,64 m'], ['Druckschotte', 'vorn eben, hinten gewölbt aus CFK'], ['Werkstoffe', 'Aluminium, GLARE in der oberen Schale, CFK am Heck'], ['Böden', 'Hauptdeck, Oberdeck, Frachtraum']], parts: ['Spanten', 'Stringer', 'Bodenträger', 'Oberdeckboden', 'Druckschotte']
});
(function () {
  const F = [];
  for (let x = 2.2; x < 70; x += 1.28) F.push(gridGeo([0, 1], TS.filter((_, i) => i % 2 === 0), (k, t) => fpt(x + k * 0.05, t, -0.05)));
  [-PI / 2 + 0.4, -0.2, 0.3, 0.9, PI / 2, PI - 0.9, PI - 0.3, PI + 0.2].forEach(t => F.push(gridGeo(uniq(stepsBy(2.2, 14, 0.25).concat(stepsBy(14, 64, 1.0))), [0, 1], (x, k) => fpt(x, t + k * 0.02, -0.04))));
  { const xb = 56.3, sb = sec(xb); F.push(lathe(range(0, 1, 10).map(u => [(sb.w - 0.08) * Math.sin(u * PI / 2) + 0.01, xb + 0.9 * Math.cos(u * PI / 2)]), 32, 'x').scale(1, (sb.hu + sb.hl) / 2 / sb.w, 1).translate(0, sb.yc + (sb.hu - sb.hl) / 2, 0)); }
  c.add(merge(F), c.m(0x8fa3b5, { metal: 0.5, rough: 0.45 }));
})();
