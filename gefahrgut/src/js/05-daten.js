// Daten und Regeln (ohne Bild): Gefahrklassen und Kennzeichen, die Sendungen dieses Flugs, Ladeplätze, Trennregeln,
// Mindestabstände für radioaktive Stoffe und die NOTOC. Läuft auch in node (module.exports am Ende), siehe pruefen.js.
// Quellen: ICAO Annex 18, Technical Instructions (Doc 9284) 2025–2026 bzw. IATA DGR (Trenntabelle 9.3.A, Tabelle 10.9.D
// gleich 49 CFR 175.701), Verordnung (EU) 965/2012 Part-CAT/SPA.DG, CS-25.857 (Frachtraumklassen), ICAO Doc 9481 (Drill codes).
const R = (function () {
  /* ---------- Gefahrklassen und Kennzeichen ---------- */
  // k: Code des Kennzeichens (Zeichnung in 40-etiketten.js), cl: Klasse, n: Name, d: was es ist, ex: Beispiele
  const HAZ = [
    { k: '1', cl: '1', n: 'Explosives', d: 'Substances and articles that can explode or burn very fast. Divisions 1.1 to 1.6; the letter (A to S) is the compatibility group. Almost all explosives are forbidden on passenger aircraft.', ex: 'Fireworks, flares, blasting caps, ammunition' },
    { k: '1.4S', cl: '1', n: 'Explosives 1.4S', d: 'Division 1.4, compatibility group S: the effects stay inside the package, even in a fire. The only explosives normally allowed on passenger aircraft.', ex: 'Small-arms cartridges, some signal devices, cable cutters' },
    { k: '2.1', cl: '2', n: 'Flammable gas', d: 'Gases that burn when mixed with air.', ex: 'Aerosol sprays, butane lighters refills, camping gas, hydrogen' },
    { k: '2.2', cl: '2', n: 'Non-flammable, non-toxic gas', d: 'Compressed or liquefied gases that do not burn and are not toxic. They can still burst the receptacle or displace oxygen.', ex: 'Fire extinguishers, nitrogen, compressed air, CO₂ cylinders' },
    { k: '2.3', cl: '2', n: 'Toxic gas', d: 'Gases that poison when inhaled. Most are forbidden in any aircraft.', ex: 'Chlorine, carbon monoxide, phosphine' },
    { k: '3', cl: '3', n: 'Flammable liquid', d: 'Liquids with a flash point of 60 °C or less.', ex: 'Paint, perfume, alcohol, petrol, resins, adhesives' },
    { k: '4.1', cl: '4', n: 'Flammable solid', d: 'Solids that ignite easily or can cause fire through friction, and self-reactive substances.', ex: 'Matches, sulphur, celluloid, metal powders' },
    { k: '4.2', cl: '4', n: 'Spontaneously combustible', d: 'Substances that heat up and ignite in air by themselves.', ex: 'White phosphorus, oily rags, some metal catalysts' },
    { k: '4.3', cl: '4', n: 'Dangerous when wet', d: 'Substances that give off flammable gas in contact with water.', ex: 'Sodium, calcium carbide, lithium metal (not in batteries)' },
    { k: '5.1', cl: '5', n: 'Oxidizer', d: 'Substances that release oxygen and make other materials burn much more fiercely.', ex: 'Calcium nitrate, hydrogen peroxide solutions, pool chlorine' },
    { k: '5.2', cl: '5', n: 'Organic peroxide', d: 'Unstable oxidizers that can decompose violently with heat or friction. Often temperature-controlled.', ex: 'Hardeners for resins, bleaching agents' },
    { k: '6.1', cl: '6', n: 'Toxic substance', d: 'Poisonous when swallowed, inhaled or in contact with skin. Keep away from food and feed.', ex: 'Pesticides, arsenic compounds, some medicines' },
    { k: '6.2', cl: '6', n: 'Infectious substance', d: 'Material known or reasonably expected to contain pathogens. Category A carries this label; Category B (UN 3373) only a diamond mark.', ex: 'Virus cultures, patient specimens (Category A)' },
    { k: '7I', cl: '7', n: 'Radioactive I-White', d: 'Radioactive material with almost no radiation at the surface: transport index 0, surface dose rate up to 0.005 mSv/h.', ex: 'Medical isotopes in small amounts, some smoke detectors in bulk' },
    { k: '7II', cl: '7', n: 'Radioactive II-Yellow', d: 'Transport index above 0 up to 1, surface dose rate up to 0.5 mSv/h. Needs a distance to people.', ex: 'Radiopharmaceuticals for hospitals' },
    { k: '7III', cl: '7', n: 'Radioactive III-Yellow', d: 'Transport index above 1 up to 10, surface dose rate up to 2 mSv/h. Needs a larger distance to people.', ex: 'Industrial radiography sources, larger medical sources' },
    { k: '8', cl: '8', n: 'Corrosive', d: 'Substances that destroy skin or attack metal. A leak can damage the aircraft structure.', ex: 'Battery acid, hydrochloric acid, mercury, caustic soda' },
    { k: '9', cl: '9', n: 'Miscellaneous', d: 'Dangerous goods that fit no other class but still pose a risk in flight.', ex: 'Dry ice, magnetized material, environmentally hazardous substances' },
    { k: '9A', cl: '9', n: 'Lithium batteries', d: 'Class 9 label for lithium batteries, with the battery symbol in the lower half. Batteries can overheat (thermal runaway) and set each other on fire.', ex: 'Lithium ion batteries (UN 3480), batteries packed with equipment (UN 3481)' },
  ];
  const HANDLING = [
    { k: 'CAO', n: 'Cargo aircraft only', d: 'Orange label: the package exceeds the limits for passenger aircraft or is forbidden there. Only on a freighter, and loaded so that the crew can reach it in flight.' },
    { k: 'LIB', n: 'Lithium battery mark', d: 'Rectangle with red hatched border, the UN number and a telephone number. For batteries prepared under the lighter rules (no class 9 label).' },
    { k: 'UP', n: 'Package orientation', d: 'Two arrows: this way up. Mandatory for packages with liquids in inner packagings.' },
    { k: 'HEAT', n: 'Keep away from heat', d: 'Required for self-reactive substances (4.1) and organic peroxides (5.2): protect from sunlight and heat sources.' },
  ];
  const HAZK = {}; HAZ.forEach(h => { HAZK[h.k] = h; }); HANDLING.forEach(h => { HAZK[h.k] = h; });

  /* ---------- Ladeplätze im A321neo (Modell): je 5 LD3-45 im vorderen und hinteren Frachtraum, dahinter der Bulk ---------- */
  // X: Station der Vorderkante (m ab der Nase), wie die Container des Modells in a321neo/src/js/06-interior.js
  const ULDS = [];
  for (let i = 0; i < 5; i++) ULDS.push({ id: String(11 + i), hold: 'fwd', X: 7.05 + i * 1.55, n: 'ULD ' + (11 + i) });
  for (let i = 0; i < 5; i++) ULDS.push({ id: String(31 + i), hold: 'aft', X: 23.75 + i * 1.55, n: 'ULD ' + (31 + i) });
  ULDS.push({ id: '51', hold: 'bulk', X: 31.6, n: 'Bulk 51', bulk: true });
  const ULDK = {}; ULDS.forEach(u => { ULDK[u.id] = u; });
  const HOLDN = { fwd: 'forward hold', aft: 'aft hold', bulk: 'bulk hold' };
  // Höhen im Frachtraum (über dem Frachtraumboden): Kabinenboden 1.37 m darüber (a321neo: FLOOR −0.43, CFLOOR −1.80)
  const GEO = { cabinAbove: 1.37, uldBase: 0.02, top: 0.42 };

  /* ---------- Sendungen dieses Flugs (Flug AR 421 Zürich → Lissabon, A321neo mit Fluggästen) ---------- */
  // lab: Kennzeichen auf dem Packstück; seg: Gruppe für die Trenntabelle; pi: Packvorschrift und Höchstmenge je Packstück
  // (Fluggastflugzeug | nur Fracht), erg: Drill code nach ICAO Doc 9481. h: Höhe des Packstücks im Bild (m), look: Art der Verpackung
  const ITEMS = [
    { id: 'paint', un: 'UN 1263', psn: 'Paint', cl: '3', pg: 'II', lab: ['3', 'UP'], seg: '3', n: 4, q: '4 × 5 L', qty: '20 L', erg: '3L', pi: ['353 · 5 L', '364 · 60 L'], awb: '724-1102 3376', look: 'box', h: 0.36, col: '#c49a62' },
    { id: 'nitrate', un: 'UN 1454', psn: 'Calcium nitrate', cl: '5.1', pg: 'III', lab: ['5.1'], seg: '5.1', n: 2, q: '2 × 25 kg', qty: '50 kg', erg: '5L', pi: ['559 · 25 kg', '563 · 100 kg'], awb: '724-1102 3380', look: 'drum', h: 0.42, col: '#3b6fb6' },
    { id: 'acid', un: 'UN 1789', psn: 'Hydrochloric acid', cl: '8', pg: 'II', lab: ['8', 'UP'], seg: '8', n: 2, q: '2 × 1 L', qty: '2 L', erg: '8L', pi: ['851 · 1 L', '855 · 30 L'], awb: '724-1102 3391', look: 'box', h: 0.3, col: '#c9a46e' },
    { id: 'toxic', un: 'UN 2810', psn: 'Toxic liquid, organic, n.o.s. (pesticide)', cl: '6.1', pg: 'III', lab: ['6.1', 'UP'], seg: '6.1', n: 3, q: '3 × 10 L', qty: '30 L', erg: '6L', pi: ['655 · 60 L', '663 · 220 L'], awb: '724-1102 3402', look: 'box', h: 0.38, col: '#b8925a', tox: true },
    { id: 'aero', un: 'UN 1950', psn: 'Aerosols, flammable', cl: '2.1', pg: '–', lab: ['2.1'], seg: '2', n: 3, q: '3 × 12 kg G', qty: '36 kg G', erg: '10L', pi: ['203 · 75 kg G', '203 · 150 kg G'], awb: '724-1102 3413', look: 'box', h: 0.34, col: '#cfa877' },
    { id: 'cart', un: 'UN 0012', psn: 'Cartridges for weapons, inert projectile', cl: '1.4S', pg: '–', lab: ['1.4S'], seg: '1.4S', n: 1, q: '1 × 8 kg', qty: '8 kg', erg: '1S', pi: ['130 · 25 kg', '130 · 100 kg'], awb: '724-1102 3424', look: 'box', h: 0.28, col: '#a98352' },
    { id: 'ice', un: 'UN 1845', psn: 'Dry ice', cl: '9', pg: '–', lab: ['9'], seg: '9', n: 1, q: '1 × 20 kg', qty: '20 kg', erg: '9A', pi: ['954 · 200 kg', '954 · 200 kg'], awb: '724-1102 3435', look: 'ice', h: 0.4, col: '#f3f5f7', ice: true },
    { id: 'ram', un: 'UN 2915', psn: 'Radioactive material, Type A package, non-special form', cl: '7', pg: '–', lab: ['7III'], seg: '7', n: 1, q: '1 package', qty: '0.4 TBq', erg: '7L', pi: ['Class 7 rules', 'Class 7 rules'], awb: '724-1102 3446', look: 'ram', h: 0.38, col: '#d8dde3', ram: true, ti: 2.6, cat: 'III-Yellow' },
    { id: 'lith', un: 'UN 3480', psn: 'Lithium ion batteries', cl: '9', pg: '–', lab: ['9A', 'CAO'], seg: '9A', n: 2, q: '2 × 32 kg G', qty: '64 kg G', erg: '12FZ', pi: ['Forbidden', '965 · 35 kg G'], awb: '724-1102 3457', look: 'box', h: 0.4, col: '#bf9660', cao: true },
  ];
  const ITEMK = {}; ITEMS.forEach(i => { ITEMK[i.id] = i; });
  // Besondere Ladung, die kein Gefahrgut ist, für die Trennregeln aber zählt
  const SPECIAL = [
    { id: 'fish', n: 'Fresh fish (PES)', short: 'Perishables', d: 'Foodstuff: no toxic (6.1) or infectious (6.2) substances in the same container.', food: true },
    { id: 'dog', n: 'Dog in a kennel (AVI)', short: 'Live animal', d: 'Live animal: keep dry ice and radioactive material away.', avi: true },
  ];

  /* ---------- Ladepläne: Platz je Sendung ('off' = nicht geladen); RAM-Packstück 'f' am Boden des Containers, 't' oben ---------- */
  const PLANS = {
    draft: { n: 'Draft plan', d: 'Prepared in a hurry: five mistakes', pos: { paint: '12', nitrate: '12', acid: '34', toxic: '13', aero: '33', cart: '32', ice: '51', ram: '31', lith: '14' }, ramLvl: 't', fish: '13', dog: '51' },
    good: { n: 'Corrected plan', d: 'All rules met', pos: { paint: '12', nitrate: '14', acid: '34', toxic: '11', aero: '33', cart: '32', ice: '35', ram: '31', lith: 'off' }, ramLvl: 'f', fish: '13', dog: '51' },
  };

  /* ---------- Trennregeln ---------- */
  // Trenntabelle (IATA DGR 9.3.A / ICAO TI 7;2 Tabelle 7-1): Paare, die nicht nebeneinander liegen dürfen. Explosivstoffe ausser 1.4S
  // sind auf Fluggastflugzeugen ohnehin verboten; 1.4S braucht keine Trennung.
  const SEG_X = [['3', '5.1'], ['4.2', '5.1'], ['4.3', '8']];
  const segX = (a, b) => SEG_X.some(([p, q]) => (a === p && b === q) || (a === q && b === p));
  // Mindestabstand radioaktiver Packstücke (Kategorie II und III-Yellow) zu Fluggästen und Besatzung nach der Summe der TI
  // (IATA DGR Tabelle 10.9.D, gleiche Werte wie 49 CFR 175.701): [bis TI, Abstand in m]
  const RAM_DIST = [[1, 0.30], [2, 0.50], [3, 0.70], [4, 0.85], [5, 1.00], [6, 1.15], [7, 1.30], [8, 1.45], [9, 1.55], [10, 1.65], [11, 1.75], [12, 1.85], [13, 1.95], [14, 2.05], [15, 2.15], [16, 2.25], [17, 2.35], [18, 2.45], [20, 2.60], [25, 2.90], [30, 3.20], [35, 3.50], [40, 3.75], [45, 4.00], [50, 4.25]];
  const ramDist = ti => { if (!(ti > 0)) return 0; for (const [t, d] of RAM_DIST) if (ti <= t + 1e-9) return d; return Infinity; };
  const RAM_LIMIT = { pax: 50, cao: 200, pkgPax: 10 };
  // Abstand Oberkante des RAM-Packstücks zum Kabinenboden, je nach Lage im Container
  const ramGap = lvl => +(GEO.cabinAbove - GEO.uldBase - (lvl === 't' ? 0.4 + 0.38 : 0.38)).toFixed(2);

  // Prüft einen Ladeplan; pax = Fluggastflugzeug. Liefert die Liste der Verstösse { ids, rule, t, fix } und was geladen ist.
  function check(P, pax) {
    if (pax === undefined) pax = true;
    const out = [], at = id => P.pos[id], on = ITEMS.filter(i => at(i.id) && at(i.id) !== 'off');
    const same = (a, b) => a && b && a !== 'off' && a === b;
    // nur auf Frachtflugzeugen
    for (const i of on) if (i.cao && pax) out.push({ ids: [i.id], rule: 'cao', t: i.un + ' ' + i.psn + ' is cargo aircraft only (CAO label). It is forbidden on a passenger aircraft.', fix: 'Offload it and send it on a freighter.' });
    // Trenntabelle
    for (let a = 0; a < on.length; a++) for (let b = a + 1; b < on.length; b++) {
      const A = on[a], B = on[b];
      if (same(at(A.id), at(B.id)) && segX(A.seg, B.seg)) out.push({ ids: [A.id, B.id], rule: 'seg', t: 'Class ' + A.cl + ' and class ' + B.cl + ' must be segregated: ' + A.psn + ' next to ' + B.psn.toLowerCase() + ' in ' + ULDK[at(A.id)].n + '.', fix: 'Load one of them in another container.' });
    }
    // Gift und Lebensmittel
    for (const i of on) if (i.tox && same(at(i.id), P.fish)) out.push({ ids: [i.id, 'fish'], rule: 'food', t: 'Toxic substance (6.1) in the same container as foodstuffs (' + ULDK[at(i.id)].n + ').', fix: 'Move the toxic substance to a container without food.' });
    // Trockeneis und Tiere, radioaktiv und Tiere
    for (const i of on) if (i.ice && same(at(i.id), P.dog)) out.push({ ids: [i.id, 'dog'], rule: 'avi', t: 'Dry ice in the bulk hold with the dog: the CO₂ gas displaces the air the animal breathes.', fix: 'Load the dry ice in a container away from the animal.' });
    for (const i of on) if (i.ram && same(at(i.id), P.dog)) out.push({ ids: [i.id, 'dog'], rule: 'avi', t: 'Radioactive package next to a live animal.', fix: 'Keep the minimum distance to animals: load it elsewhere.' });
    // radioaktiv: Abstand zum Kabinenboden, Summe der TI
    const rams = on.filter(i => i.ram), tiSum = rams.reduce((s, i) => s + i.ti, 0);
    for (const i of rams) {
      const need = ramDist(tiSum), gap = ramGap(P.ramLvl);
      if (gap < need) out.push({ ids: [i.id], rule: 'ram', t: 'Radioactive package (TI sum ' + tiSum.toFixed(1) + ') only ' + gap.toFixed(2) + ' m below the cabin floor. Required: ' + need.toFixed(2) + ' m from passengers.', fix: 'Load it on the floor of the container, not on top.' });
    }
    if (tiSum > (pax ? RAM_LIMIT.pax : RAM_LIMIT.cao)) out.push({ ids: rams.map(i => i.id), rule: 'ti', t: 'TI sum above the limit for this aircraft.', fix: 'Offload packages.' });
    return { bad: out, on, tiSum, need: ramDist(tiSum), gap: ramGap(P.ramLvl) };
  }

  /* ---------- Frachtraumklassen (CS-25.857) ---------- */
  const CLASSES = [
    { k: 'A', d: 'Accessible: a fire would be seen by a crew member at their station, and every part of the compartment can be reached in flight.', ex: 'Small compartment next to the flight deck' },
    { k: 'B', d: 'Accessible in flight with a hand fire extinguisher; separate smoke or fire detector with a warning on the flight deck.', ex: 'Main-deck compartment on some combis' },
    { k: 'C', d: 'Not accessible in flight. Smoke detector with warning on the flight deck, built-in fire suppression controlled from the flight deck, ventilation controlled, smoke kept out of occupied areas.', ex: 'Lower holds of the A321neo and most airliners' },
    { k: 'D', d: 'Fire contained by limiting the air supply (no suppression). No longer allowed for new transport aircraft since 1998.', ex: 'Older lower holds' },
    { k: 'E', d: 'On cargo aircraft only: smoke detector, ventilation shut off from the flight deck, smoke kept out of the flight deck, crew exits accessible.', ex: 'Main deck of a freighter' },
    { k: 'F', d: 'Main-deck compartment on a passenger aircraft with detection and a means to contain or suppress a fire (for example fire-resistant covers).', ex: 'Main-deck cargo on a combi' },
  ];

  /* ---------- NOTOC (Information to the pilot-in-command) ---------- */
  function notoc(P) {
    const c = check(P);
    return c.on.map(i => ({ i, pos: ULDK[P.pos[i.id]], cao: !!i.cao }));
  }

  return { HAZ, HANDLING, HAZK, ULDS, ULDK, HOLDN, GEO, ITEMS, ITEMK, SPECIAL, PLANS, SEG_X, segX, RAM_DIST, ramDist, RAM_LIMIT, ramGap, check, CLASSES, notoc };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = R;
