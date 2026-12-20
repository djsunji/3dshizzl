// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Ladeplan, Ansicht, Kennzeichen und Fall ein.
// Inhalt nach den EASA-Lernzielen 071.02.12 (Annex 18, Technical Instructions Doc 9284, Part-CAT/SPA.DG), dazu CS-25.857.
const LESSONS = [
  { g: 'The rules' },
  { t: 'What dangerous goods are', s: 'Annex 18 definitions',
    set: { plan: 'good', view: 'labels' },
    b: `<p>Some cargo can hurt people, damage the aircraft or the environment when something goes wrong in flight. ICAO Annex 18 calls it <b>dangerous goods</b>.</p>
<ul><li><b>Dangerous goods</b>: articles or substances capable of posing a risk to health, safety, property or the environment, which are listed in the Technical Instructions or classified according to them.</li><li><b>UN number</b>: four-digit number given by the UN Committee of Experts to a substance or a group of substances, for example <b>UN 1263</b> for paint.</li><li><b>Packaging</b>: the receptacles and all other components needed to contain the goods.</li><li><b>Incompatible</b>: dangerous goods that, if mixed, would cause a dangerous evolution of heat or gas or produce a corrosive substance.</li><li><b>Exemption</b>: an authorization by a national authority that gives relief from the Technical Instructions.</li></ul>`,
    acts: [['view:labels', 'All labels'], ['view:fwd', 'Forward hold'], ['item:paint', 'UN 1263 Paint']],
    x: 'UN number = four-digit number assigned by the UN Committee of Experts. Incompatible = dangerous evolution of heat or gas, or a corrosive substance, when mixed.',
    q: { q: 'What is a UN number?', a: ['A four-digit number assigned by the UN Committee of Experts to identify a substance or group of substances', 'The number of the air waybill', 'The registration number of an approved packaging', 'The number of the dangerous goods class'], c: 0, why: 'The UN number identifies the substance, for example UN 1845 for dry ice. It goes on the package and on the NOTOC.' } },
  { t: 'Who makes the rules', s: 'Annex 18, Doc 9284, Part-CAT',
    set: { plan: 'good', view: 'all' },
    b: `<p>The rules come in layers, from the principle down to every package.</p>
<ul><li><b>ICAO Annex 18</b> sets the broad principles.</li><li>The detailed provisions are in the <b>Technical Instructions for the Safe Transport of Dangerous Goods by Air</b> (ICAO <b>Doc 9284</b>), new every two years. Airlines mostly work with the IATA Dangerous Goods Regulations, which contain them.</li><li>In Europe, Regulation (EU) 965/2012 applies them: Part-CAT for every operator, <b>Part-SPA (SPA.DG)</b> for the approval.</li><li>An operator may carry dangerous goods as cargo only with an <b>approval</b> from its authority. It shows that staff are trained and the procedures for acceptance, loading and information exist.</li><li>Without approval, the operator still needs procedures and training: passengers carry dangerous goods in their bags, and staff must recognise undeclared ones.</li></ul>`,
    acts: [['view:all', 'The aircraft'], ['tab:notoc', 'Paperwork on board']],
    x: 'Annex 18 = principles; Technical Instructions (Doc 9284) = detailed provisions. Carriage of dangerous goods as cargo requires an operator approval (SPA.DG).',
    q: { q: 'Where are the detailed provisions for the transport of dangerous goods by air?', a: ['In the ICAO Technical Instructions (Doc 9284)', 'In ICAO Annex 18 only', 'In the aircraft flight manual', 'In the operator\'s minimum equipment list'], c: 0, why: 'Annex 18 gives the principles and refers to the Technical Instructions for everything in detail.' } },
  { t: 'Forbidden, cargo only or exempt', s: 'Not every item may fly',
    set: { plan: 'draft', view: 'fwd', item: 'lith' },
    b: `<p>Dangerous goods fall into three groups when it comes to aircraft.</p>
<ul><li><b>Forbidden in any aircraft</b>: goods that are too unstable or too dangerous, for example explosives that ignite easily or some toxic gases.</li><li><b>Cargo aircraft only (CAO)</b>: allowed on a freighter but not with passengers on board, because larger quantities or the risk are too high. Here: <b>UN 3480 lithium ion batteries</b> in ULD 14.</li><li>Others are allowed on passenger aircraft within the <b>limits per package</b>.</li><li><b>Exempt</b> from the rules: items that are part of the <b>aircraft equipment</b> (fire extinguishers, oxygen, batteries), items needed for <b>aeromedical</b> flights or for search and rescue, and items passengers may carry within the limits.</li></ul>`,
    acts: [['item:lith', 'The lithium batteries'], ['lab:CAO', 'CAO label'], ['mv:lith:off', 'Offload them']],
    x: 'Some goods are forbidden on any aircraft, some on passenger aircraft only (CAO). Aircraft equipment and items for aeromedical flights are exempt.',
    q: { q: 'Which item is exempt from the dangerous goods rules?', a: ['A fire extinguisher installed as part of the aircraft equipment', 'A spare fire extinguisher sent as cargo', 'Dry ice used to keep vaccines cold, sent as cargo', 'Lithium batteries sent to a repair shop'], c: 0, why: 'Equipment that is part of the aircraft is exempt. The same item sent as cargo is dangerous goods.' } },
  { g: 'Classes and labels' },
  { t: 'Nine classes', s: 'The diamond labels',
    set: { plan: 'good', view: 'labels', lab: '3' },
    b: `<p>Every dangerous substance belongs to one of <b>nine classes</b>. Some are split into <b>divisions</b>, such as 2.1 or 5.2. The class shows in a diamond label, at least 100 × 100 mm, standing on its point.</p>
<ul><li>The <b>number</b> in the bottom corner is the class. The colour and the symbol in the top half show the hazard.</li><li><b>1</b> explosives · <b>2</b> gases · <b>3</b> flammable liquids · <b>4</b> flammable solids · <b>5</b> oxidizers and organic peroxides · <b>6</b> toxic and infectious · <b>7</b> radioactive · <b>8</b> corrosive · <b>9</b> miscellaneous.</li><li>The class number says nothing about how dangerous the goods are. The <b>packing group</b> does: I high, II medium, III low danger.</li><li>Tap a label in the tab <b>Labels</b> to see it on the shelf.</li></ul>`,
    acts: [['tab:labels', 'All labels'], ['lab:1.4S', 'Class 1'], ['lab:3', 'Class 3'], ['lab:8', 'Class 8']],
    x: 'Nine classes; the class number sits in the bottom corner of the diamond. Packing group I = great danger, II = medium, III = minor danger.',
    q: { q: 'A red diamond with a black flame and the number 3 in the bottom corner marks …', a: ['A flammable liquid', 'A flammable gas', 'A flammable solid', 'An oxidizer'], c: 0, why: 'Red with a flame is flammable; the number 3 is the class of flammable liquids. A flammable gas has the number 2.' } },
  { t: 'Gases and flammable goods', s: 'Classes 2, 3 and 4',
    set: { plan: 'good', view: 'labels', lab: '2.1' },
    b: `<p>Fire is the most common hazard. The labels show what burns and how.</p>
<ul><li><b>2.1</b> flammable gas (red), <b>2.2</b> non-flammable, non-toxic gas (green, a pressure vessel can still burst), <b>2.3</b> toxic gas (white with skull).</li><li><b>3</b> flammable liquid: flash point of 60 °C or less. Paint, perfume, alcohol.</li><li><b>4.1</b> flammable solid (red and white stripes), <b>4.2</b> spontaneously combustible (white over red), <b>4.3</b> dangerous when wet (blue): gives off flammable gas with water.</li></ul>`,
    acts: [['lab:2.1', '2.1'], ['lab:2.2', '2.2'], ['lab:4.1', '4.1'], ['lab:4.2', '4.2'], ['lab:4.3', '4.3']],
    x: '4.1 flammable solid, 4.2 spontaneously combustible, 4.3 dangerous when wet (gives off flammable gas in contact with water). 2.2 = non-flammable, non-toxic gas.',
    q: { q: 'What does the blue label of Division 4.3 warn of?', a: ['In contact with water the substance gives off flammable gas', 'The substance ignites in air by itself', 'A gas under pressure that does not burn', 'A liquid that freezes in flight'], c: 0, why: '4.3 = dangerous when wet. Water must not be used on such a fire.' } },
  { t: 'Oxidizers, poisons and acids', s: 'Classes 5, 6 and 8',
    set: { plan: 'good', view: 'labels', lab: '5.1' },
    b: `<p>These goods do not burn by themselves, but they make fires worse, poison people or eat through metal.</p>
<ul><li><b>5.1 oxidizer</b> (yellow, flame over a circle): gives off oxygen and makes other materials burn far more fiercely. <b>5.2 organic peroxide</b>: unstable, often needs a temperature limit.</li><li><b>6.1 toxic</b> (skull): keep away from food and feed. <b>6.2 infectious</b>: pathogens such as virus cultures.</li><li><b>8 corrosive</b> (black lower half): burns skin and attacks metal. A leak in the hold can damage the <b>aircraft structure</b> below the floor.</li></ul>`,
    acts: [['lab:5.1', '5.1'], ['lab:5.2', '5.2'], ['lab:6.1', '6.1'], ['lab:6.2', '6.2'], ['lab:8', '8']],
    x: 'Oxidizers (5.1) feed a fire with oxygen. Corrosives (8) can attack the aircraft structure. Toxic (6.1) and infectious (6.2) substances: keep away from foodstuffs.',
    q: { q: 'Why is a leaking corrosive a particular danger in a cargo hold?', a: ['It can attack the aircraft structure', 'It always ignites in contact with air', 'It gives off radiation', 'It makes the smoke detectors fail'], c: 0, why: 'Acids and alkalis attack aluminium. Spilled corrosives must be found and cleaned, and the structure inspected.' } },
  { t: 'Radioactive material', s: 'Class 7 and the transport index',
    set: { plan: 'good', view: 'labels', lab: '7III' },
    b: `<p>Radioactive packages carry one of three labels, chosen by how much radiation reaches the outside.</p>
<ul><li><b>I-White</b>: transport index 0, at most 0.005 mSv/h at the surface.</li><li><b>II-Yellow</b>: TI up to 1, at most 0.5 mSv/h at the surface.</li><li><b>III-Yellow</b>: TI up to 10, at most 2 mSv/h at the surface.</li><li>The <b>transport index (TI)</b> is the maximum dose rate at <b>1 m</b> from the package in mSv/h, multiplied by 100. It is written on the label.</li><li>On a passenger aircraft a package may have a TI of at most 10, and all packages together at most <b>50</b> (200 on cargo aircraft).</li><li>The package in this flight: III-Yellow, <b>TI 2.6</b>.</li></ul>`,
    acts: [['lab:7I', 'I-White'], ['lab:7II', 'II-Yellow'], ['lab:7III', 'III-Yellow'], ['item:ram', 'The package']],
    x: 'TI = maximum dose rate at 1 m (mSv/h) × 100. I-White TI 0; II-Yellow TI ≤ 1; III-Yellow TI ≤ 10. Passenger aircraft: TI sum ≤ 50.',
    q: { q: 'The maximum dose rate 1 m from a package is 0.03 mSv/h. What is its transport index?', a: ['3.0', '0.03', '0.3', '30'], c: 0, why: 'TI = 0.03 × 100 = 3.0. The package needs a III-Yellow label (TI above 1).' } },
  { t: 'Class 9 and handling labels', s: 'Lithium batteries, CAO, this way up',
    set: { plan: 'good', view: 'labels', lab: '9A' },
    b: `<p>Class 9 collects goods that fit no other class: dry ice, magnetized material, environmentally hazardous substances and <b>lithium batteries</b>, which have their own label with a battery symbol.</p>
<ul><li>A lithium cell can overheat and set the next one on fire: <b>thermal runaway</b>. The fire is hard to put out.</li><li>Besides the diamonds there are <b>handling labels</b>. The orange <b>Cargo Aircraft Only</b> label: the package must not go on a passenger aircraft.</li><li><b>Package orientation</b> arrows show which way is up; <b>Keep away from heat</b> goes on self-reactive substances and organic peroxides.</li><li>Small battery shipments under lighter rules carry only the <b>lithium battery mark</b> with a red hatched border.</li></ul>`,
    acts: [['lab:9', 'Class 9'], ['lab:9A', 'Lithium batteries'], ['lab:CAO', 'Cargo aircraft only'], ['lab:UP', 'This way up'], ['lab:LIB', 'Battery mark']],
    x: 'CAO label (orange): forbidden on passenger aircraft. Class 9 lithium battery label has the battery symbol in the lower half.',
    q: { q: 'A package carries the orange "Cargo Aircraft Only" label. What does that mean for a passenger flight?', a: ['It must not be loaded', 'It may be loaded in the bulk hold only', 'It may be loaded if the captain agrees', 'It may be loaded if it is accessible in flight'], c: 0, why: 'CAO goods are forbidden on passenger aircraft, whatever the hold or the captain\'s view.' } },
  { g: 'Acceptance and loading' },
  { t: 'The dangerous goods list', s: 'One line per substance',
    set: { plan: 'good', view: 'fwd', item: 'paint', tab: 'loading' },
    b: `<p>The Technical Instructions list every dangerous substance in a table: the <b>dangerous goods list</b>. One line holds all you need.</p>
<ul><li><b>UN number</b> and <b>proper shipping name</b>, the exact name that goes on the package and on the documents.</li><li><b>Class or division</b>, subsidiary hazards, the <b>labels</b> and the <b>packing group</b>.</li><li>For <b>passenger aircraft</b> and for <b>cargo aircraft</b>: the packing instruction and the maximum quantity per package. "Forbidden" in the passenger column means cargo aircraft only.</li><li>Tap a consignment in the tab <b>Loading</b> to see its line.</li></ul>`,
    acts: [['item:paint', 'UN 1263 Paint'], ['item:lith', 'UN 3480 Lithium ion batteries'], ['item:ice', 'UN 1845 Dry ice']],
    x: 'The DG list gives UN number, proper shipping name, class, labels, packing group and per aircraft type (passenger/cargo) the packing instruction and maximum net quantity per package.',
    q: { q: 'In the dangerous goods list, the passenger aircraft column says "Forbidden" and the cargo aircraft column gives a packing instruction. The goods …', a: ['May be carried on cargo aircraft only', 'Are forbidden on any aircraft', 'Need an exemption for cargo aircraft', 'May be carried on passenger aircraft in small quantities'], c: 0, why: 'That is exactly what makes goods "cargo aircraft only"; the package then carries the CAO label.' } },
  { t: 'Acceptance and inspection', s: 'Before anything is loaded',
    set: { plan: 'good', view: 'fwd', sc: 'leak' },
    b: `<p>The operator only accepts dangerous goods after checking them with an <b>acceptance checklist</b>.</p>
<ul><li>The shipper must give a <b>dangerous goods transport document</b> (shipper's declaration) and has to classify, pack, mark and label correctly.</li><li><b>Packaging</b> must meet the Technical Instructions: it is tested for vibration, temperature and the pressure changes of flight. A wrong packaging can leak at altitude.</li><li>Every package is <b>inspected for damage and leakage</b> before loading. A damaged or leaking package is <b>not loaded</b>.</li><li>If a package leaks after loading: unload it, check the other cargo and the hold for contamination, clean it before the next flight.</li></ul>`,
    acts: [['sc:leak', 'A leaking package'], ['view:fwd', 'Forward hold'], ['sc:0', 'All in order']],
    x: 'Acceptance with checklist and transport document; inspection for damage/leakage before loading. A leaking package must not be loaded; contaminated aircraft must be cleaned.',
    q: { q: 'During loading a package of dangerous goods is found leaking. What must be done?', a: ['Do not load it, check the other cargo and the aircraft for contamination', 'Load it in the bulk hold and inform the captain', 'Load it and enter the leak on the NOTOC', 'Turn it so that the leak is on top, then load it'], c: 0, why: 'Damaged or leaking packages must not be loaded. Anything they touched must be checked.' } },
  { t: 'Segregation', s: 'Some classes must not touch',
    set: { plan: 'draft', view: 'fwd', item: 'nitrate', tab: 'loading' },
    b: `<p>If two incompatible goods leak together, they can react: heat, gas or fire. They must not be stowed next to each other.</p>
<ul><li>The segregation table of the Technical Instructions marks the pairs. The core of it: <b>flammable liquid (3)</b> and <b>oxidizer (5.1)</b>, <b>spontaneously combustible (4.2)</b> and <b>oxidizer (5.1)</b>, <b>dangerous when wet (4.3)</b> and <b>corrosive (8)</b>.</li><li>Explosives other than 1.4S may not go with any other class; on passenger aircraft only 1.4S is allowed anyway, and it needs no segregation.</li><li>In the draft plan, paint (3) and calcium nitrate (5.1) share <b>ULD 12</b>. Container 12 is red.</li><li>Move the oxidizer to another container and watch the warning go away.</li></ul>`,
    acts: [['plan:draft', 'Draft plan'], ['mv:nitrate:14', 'Calcium nitrate to ULD 14'], ['view:fwd', 'Forward hold'], ['tab:loading', 'Check the plan']],
    x: 'Segregate: 3 / 5.1, 4.2 / 5.1, 4.3 / 8. Incompatible goods must not be stowed next to each other or where they could interact if they leaked.',
    q: { q: 'Which two classes must be segregated?', a: ['Flammable liquid (3) and oxidizer (5.1)', 'Flammable liquid (3) and corrosive (8)', 'Toxic (6.1) and miscellaneous (9)', 'Non-flammable gas (2.2) and flammable liquid (3)'], c: 0, why: 'An oxidizer supplies oxygen to the flammable liquid: a fire would be far worse. 3 and 5.1 are marked in the segregation table.' } },
  { t: 'Radioactive material and passengers', s: 'Distance below the cabin floor',
    set: { plan: 'draft', view: 'ram', ram: 1, item: 'ram' },
    b: `<p>Radiation weakens with distance. The Technical Instructions give a <b>minimum distance</b> between Yellow packages and passengers or crew, measured to the cabin floor.</p>
<ul><li>The distance depends on the <b>sum of the transport indexes</b> in the hold: TI up to 1.0 needs 0.30 m, up to 2.0 0.50 m, up to <b>3.0 0.70 m</b>, up to 5.0 1.00 m, up to 10 1.65 m.</li><li>Here the TI sum is 2.6, so <b>0.70 m</b> is needed. The orange box shows that space below the cabin floor.</li><li>In the draft plan the package lies <b>on top</b> of other freight in ULD 31: only 0.57 m from the floor above. Put it on the floor of the container: 0.97 m.</li><li>Radioactive packages must also be kept away from live animals and undeveloped film.</li></ul>`,
    acts: [['lvl:t', 'On top of the freight'], ['lvl:f', 'On the container floor'], ['view:ram', 'Close-up']],
    x: 'Minimum distance between Category II/III-Yellow packages and passengers/crew depends on the sum of the TIs (TI 3.0 → 0.70 m; TI 10 → 1.65 m; TI 50 → 4.25 m).',
    q: { q: 'Two Yellow packages with TI 1.2 and TI 1.4 are in the same hold. What is the minimum distance to the passengers?', a: ['0.70 m', '0.50 m', '0.30 m', '1.00 m'], c: 0, why: 'The TIs are added: 2.6. The row 2.1 to 3.0 gives 0.70 m.' } },
  { t: 'Food, animals and dry ice', s: 'Other things in the hold',
    set: { plan: 'draft', view: 'aft', item: 'ice', tab: 'loading' },
    b: `<p>Dangerous goods are not the only special load. Some must be kept away from it.</p>
<ul><li><b>Toxic (6.1) and infectious (6.2)</b> substances must not be in the same container as <b>foodstuffs</b> or animal feed. In the draft plan the pesticide sits in ULD 13 with the fresh fish.</li><li><b>Dry ice</b> (UN 1845, class 9) turns into CO₂ gas. In a closed hold the gas displaces the air: keep it away from <b>live animals</b>, and tell the crew how much is loaded because it limits what a hold may take.</li><li>The dry ice in the draft plan lies next to the dog in the bulk hold.</li><li>Radioactive material also needs a distance to animals.</li></ul>`,
    acts: [['mv:toxic:11', 'Pesticide to ULD 11'], ['mv:ice:35', 'Dry ice to ULD 35'], ['view:aft', 'Aft and bulk hold'], ['view:fwd', 'Forward hold']],
    x: 'Toxic and infectious substances: not with foodstuffs. Dry ice: sublimates to CO₂, keep away from live animals, quantity on the NOTOC.',
    q: { q: 'Why must dry ice not be loaded close to live animals?', a: ['The CO₂ gas from the dry ice displaces the oxygen the animals breathe', 'The cold freezes the animals', 'Dry ice is flammable', 'The animals could eat it'], c: 0, why: 'Dry ice sublimates. In a closed compartment the CO₂ replaces the air. The same is true for people working in the hold.' } },
  { t: 'Cargo aircraft only', s: 'On a freighter, within reach',
    set: { plan: 'draft', view: 'fwd', item: 'lith', tab: 'loading' },
    b: `<p>The lithium ion batteries (UN 3480) are <b>forbidden on passenger aircraft</b>. On this A321neo with passengers they must stay on the ground.</p>
<ul><li>They go on a <b>freighter</b> instead. There, CAO packages must be loaded so that a crew member can <b>see, handle and separate</b> them in flight, or in a <b>Class C</b> compartment with fire suppression.</li><li>A few CAO goods (for example flammable liquids of packing group III, toxic substances, radioactive material) need not be accessible.</li><li>Offload the batteries: they move to the dolly for the next freighter.</li></ul>`,
    acts: [['mv:lith:off', 'Offload the batteries'], ['mv:lith:14', 'Load them again'], ['tab:loading', 'Check the plan']],
    x: 'CAO packages: forbidden on passenger aircraft; on cargo aircraft loaded accessible (crew can see, handle and separate them in flight) or in a Class C compartment.',
    q: { q: 'How must packages with the CAO label normally be loaded on a cargo aircraft?', a: ['So that the crew can see, handle and separate them in flight, or in a Class C compartment', 'In the lowest layer, under all other cargo', 'Only in the bulk hold, behind a net', 'Anywhere, as long as they are listed on the NOTOC'], c: 0, why: 'Accessibility lets the crew deal with a problem in flight. A Class C compartment with detection and suppression is the alternative.' } },
  { t: 'Cargo compartment classes', s: 'A to F',
    set: { plan: 'good', view: 'fire', fire: 1 },
    b: `<p>Certification (CS-25.857) puts every cargo compartment in a class, by how a fire there is found and fought.</p>
<ul><li><b>Class A</b>: so small and close that a crew member sees a fire from their station and can reach every part.</li><li><b>Class B</b>: accessible in flight with a hand extinguisher, separate smoke or fire detection.</li><li><b>Class C</b>: not accessible in flight. <b>Smoke detection</b> with a warning on the flight deck, a <b>built-in extinguishing system</b> fired from the flight deck, ventilation controlled, smoke kept out of the cabin. The lower holds of the A321neo are Class C: the red parts show the detectors and the agent lines.</li><li><b>Class D</b> (old): fire smothered by limited air; no longer certified since 1998. <b>Class E</b>: freighter main deck, detection and ventilation shut-off. <b>Class F</b>: main-deck cargo on a passenger aircraft with fire containment.</li></ul>`,
    acts: [['fire:1', 'Detectors and agent lines'], ['view:fire', 'Lower holds'], ['tab:notoc', 'Classes in the NOTOC tab']],
    x: 'Class C: not accessible, separate smoke detection, built-in extinguishing system controlled from the flight deck. Class E: cargo aircraft main deck. Class D no longer allowed for new certification.',
    q: { q: 'A lower cargo hold is not accessible in flight, has smoke detection and a built-in extinguishing system controlled from the flight deck. Which class is it?', a: ['Class C', 'Class A', 'Class B', 'Class E'], c: 0, why: 'Class C is defined by detection plus built-in suppression because nobody can reach it in flight.' } },
  { g: 'Information and emergencies' },
  { t: 'The NOTOC', s: 'Written information to the commander',
    set: { plan: 'good', view: 'all', tab: 'notoc' },
    b: `<p>Before departure the commander gets the <b>NOTOC</b> (Notification to Captain): written information on every dangerous good and special load on board.</p>
<ul><li>For each consignment: air waybill number, <b>UN number</b> and <b>proper shipping name</b>, <b>class</b> and subsidiary hazards, packing group, <b>number of packages and quantity</b>, the <b>loading position</b>, the radioactive category and TI, and whether it is cargo aircraft only.</li><li>Also: confirmation that no damaged or leaking package was loaded, and the signature of the person who loaded it.</li><li>The commander gets it <b>as early as practicable before departure</b> and signs it. A copy stays on the ground, so that the information is available quickly in an emergency.</li><li>Many airlines add the <b>drill code</b> of ICAO Doc 9481 (the "Red Book"), for example <b>3L</b>: drill 3 for flammable liquids.</li></ul>`,
    acts: [['tab:notoc', 'Open the NOTOC'], ['plan:good', 'Corrected plan'], ['sign:1', 'Sign as commander']],
    x: 'NOTOC: written information to the PIC before departure (UN number, proper shipping name, class, quantity, position, CAO, radioactive category/TI). A copy stays at the departure airport.',
    q: { q: 'When must the pilot-in-command receive the written information about dangerous goods on board?', a: ['As early as practicable before departure', 'Only if an emergency occurs', 'After take-off, by data link', 'At the destination, before unloading'], c: 0, why: 'The information is needed before the flight, so that the crew knows what is on board if something happens.' } },
  { t: 'Smoke in the forward hold', s: 'In-flight emergency with dangerous goods',
    set: { plan: 'good', view: 'fire', sc: 'smoke', t: 0, fire: 1 },
    b: `<p>Cruise. The smoke detectors in the forward hold report smoke: CARGO SMOKE FWD.</p>
<ul><li>The crew puts on oxygen masks, runs the procedure and fires the <b>extinguishing agent</b> into the forward hold. The agent suppresses the fire but may not put out burning lithium batteries.</li><li>The aircraft diverts to the nearest suitable airport.</li><li>The commander <b>informs ATC</b>, for the information of the airport, that dangerous goods are on board, as soon as the situation permits: what, how much and where, taken from the NOTOC.</li><li>The fire services then know what to expect when they open the hold. Press play to follow the flight.</li></ul>`,
    acts: [['t:0', 'Smoke warning'], ['t:22', 'Agent discharged'], ['t:40', 'Call to ATC'], ['t:70', 'Landing'], ['tab:incidents', 'Timeline']],
    x: 'In an in-flight emergency the PIC informs the ATS unit as soon as the situation permits of the dangerous goods on board, for the information of the aerodrome authorities (Annex 18).',
    q: { q: 'In an in-flight emergency, what must the pilot-in-command do about the dangerous goods on board?', a: ['Inform ATC of the dangerous goods, as soon as the situation permits', 'Jettison the dangerous goods', 'Nothing; the ground copy of the NOTOC is enough', 'Inform the operator only after landing'], c: 0, why: 'Annex 18: the PIC informs the ATS unit, for the information of the aerodrome authorities, of any dangerous goods on board.' } },
  { t: 'Incidents, accidents and reports', s: 'What must be reported',
    set: { plan: 'good', view: 'aft', sc: 'bag' },
    b: `<p>Annex 18 separates two events.</p>
<ul><li><b>Dangerous goods accident</b>: an occurrence related to the transport of dangerous goods by air that results in fatal or serious injury or major property or environmental damage.</li><li><b>Dangerous goods incident</b>: any other occurrence that results in injury, damage, fire, breakage, spillage, leakage or radiation, or that shows the packaging did not hold. Also any occurrence that seriously jeopardises the aircraft. It need not happen on board.</li><li>Both must be <b>reported</b> to the authority, and so must dangerous goods found <b>undeclared or misdeclared</b> in cargo or in passengers' baggage, such as this butane cartridge in a checked bag.</li></ul>`,
    acts: [['sc:bag', 'Undeclared gas cartridge'], ['sc:leak', 'Leaking package'], ['tab:incidents', 'What to do']],
    x: 'DG incident: injury, damage, fire, breakage, spillage, leakage or loss of packaging integrity (or serious hazard to the aircraft). DG accident: fatal/serious injury or major damage. Report both, and undeclared/misdeclared DG.',
    q: { q: 'A package leaks during unloading; nobody is hurt and nothing else is damaged. This is …', a: ['A dangerous goods incident', 'A dangerous goods accident', 'Nothing to report, because nobody was injured', 'An exemption'], c: 0, why: 'Leakage of a package is listed in the definition of a dangerous goods incident, even without injury.' } },
  { t: 'Passengers and their bags', s: 'What may come on board',
    set: { plan: 'good', view: 'cabin', sc: 'bag' },
    b: `<p>Passengers carry dangerous goods every day without noticing: phones, perfume, e-cigarettes. The Technical Instructions list what is allowed and where.</p>
<ul><li><b>Spare lithium batteries</b> and power banks: in <b>hand baggage only</b>, never checked in. Up to 100 Wh freely, 100 to 160 Wh with the operator's approval (at most two spares).</li><li><b>E-cigarettes</b>: on the person or in hand baggage only, and not used on board.</li><li>Small amounts of toiletries, medicines and medical oxygen are allowed under conditions.</li><li>Camping gas, fireworks or paint thinner are forbidden in baggage. Operators inform passengers at check-in and on booking; check-in and screening staff are trained to recognise them.</li></ul>`,
    acts: [['sc:bag', 'The suitcase'], ['view:cabin', 'Cabin above']],
    x: 'Spare lithium batteries and power banks: hand baggage only (≤ 100 Wh, 100–160 Wh with operator approval, max. 2). E-cigarettes: in the cabin only, not charged or used on board.',
    q: { q: 'A passenger has a spare power bank of 74 Wh. Where may it be carried?', a: ['In hand baggage only', 'In checked baggage only', 'Anywhere, it is below 100 Wh', 'Only with the operator\'s approval, in checked baggage'], c: 0, why: 'Spare batteries are forbidden in checked baggage, whatever their size. In the cabin a fire can be fought.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null, curLes = -1;
function buildLessons() {
  LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'gefahrgut', open: setupLesson, act, isActive });
}
// stellt das Modell für Lektion k ein (die Anzeige macht Rahmen.lessons)
function setupLesson(k) {
  curLes = k;
  if (k < 0) return;
  const s = lessonItems[k].set || {};
  loadPlan(s.plan || 'good');
  S.sel = s.lab || null; S.item = s.item || null; S.ramZone = !!s.ram; S.fire = !!s.fire;
  setScenario(s.sc || null, s.t || 0);
  go(s.view || 'all');
  if (s.tab) Rahmen.show(s.tab, false);
  changed(); syncUi();
}
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
// Welche Knöpfe gerade gelten (Haken in «Try it»)
function isActive(c) {
  const a = c.split(':'), k = a[0], v = a[1];
  if (k === 'plan') return S.plan === v;
  if (k === 'view') return S.view === v;
  if (k === 'lab') return S.sel === v;
  if (k === 'item') return S.item === v;
  if (k === 'mv') return S.P && S.P.pos[v] === a[2];
  if (k === 'lvl') return S.P && S.P.ramLvl === v;
  if (k === 'sc') return (S.sc || '0') === v;
  if (k === 'fire') return S.fire === (v === '1');
  if (k === 'sign') return S.signed;
  return false;
}
function loadPlan(k) { S.P = JSON.parse(JSON.stringify(R.PLANS[k])); S.plan = k; S.signed = false; applyLayout(S.P, false); }
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const a = g.split(':'), k = a[0], v = a[1];
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 'plan') loadPlan(v);
  else if (k === 'mv') { S.P.pos[v] = a[2]; S.plan = null; S.signed = false; S.item = v; applyLayout(S.P, false); if (a[2] !== 'off') { const h = R.ULDK[a[2]].hold; if (S.view !== 'ram' && S.view !== h && !(h === 'bulk' && S.view === 'aft')) go(h === 'fwd' ? 'fwd' : 'aft'); } }
  else if (k === 'lvl') { S.P.ramLvl = v; S.plan = null; S.signed = false; S.ramZone = true; applyLayout(S.P, false); }
  else if (k === 'lab') { S.sel = v; if (S.view !== 'labels' && S.view !== 'lab') go('lab'); else go('lab'); }
  else if (k === 'item') { S.item = v; }
  else if (k === 'sc') { setScenario(v === '0' ? null : v, 0); if (v === 'smoke') go('fire'); else if (v === 'leak') go('leak'); else if (v === 'bag') go('bag'); }
  else if (k === 't') { if (S.sc !== 'smoke') setScenario('smoke', 0); S.t = clamp(+v, 0, SC_T); S.play = S.t < SC_T - 0.5; }
  else if (k === 'fire') { S.fire = v === '1'; if (S.fire && S.view !== 'fire') go('fire'); }
  else if (k === 'sign') S.signed = v === '1';
  else if (k === 'ram') S.ramZone = v === '1';
  changed(); syncUi();
}
