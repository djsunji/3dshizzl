// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Beladung, Flugzeit, Ansicht, Wippe und Waagen ein.
// Inhalt nach den EASA-Lernzielen 031 Mass and Balance; Begriffe und Standardmassen aus Verordnung (EU) 965/2012
// (Anhang I Begriffe, CAT.POL.MAB.100 und 105 mit AMC). Werte des Flugzeugs: siehe 05-rechnen.js.
const LESSONS = [
  { g: 'Masses' },
  { t: 'The mass terms', s: 'From empty to landing',
    set: { pre: 'typ', view: 'all' },
    b: `<p>A load sheet builds the aircraft up step by step. Every step has its own name, and the exam uses them precisely.</p>
<ul><li><b>Basic empty mass (BEM)</b>: the aircraft with fixed equipment, unusable fuel and full oil. Comes from weighing.</li><li><b>Dry operating mass (DOM)</b>: BEM plus crew and their baggage, catering, water and removable passenger service equipment. Everything except usable fuel and traffic load.</li><li><b>Traffic load</b>: passengers, baggage and cargo. <b>Zero fuel mass (ZFM)</b> = DOM + traffic load.</li><li><b>Take-off mass (TOM)</b> = ZFM + take-off fuel. <b>Landing mass (LM)</b> = TOM − trip fuel.</li><li>Taxi fuel is burned before take-off: <b>block fuel</b> = take-off fuel + taxi fuel, and the <b>ramp mass</b> is TOM + taxi fuel.</li></ul>`,
    acts: [['tab:load', 'See the masses'], ['pre:empty', 'Only crew and fuel'], ['pre:typ', 'Typical flight']],
    x: 'DOM = everything except usable fuel and traffic load. ZFM = DOM + traffic load. TOM = ZFM + take-off fuel. LM = TOM − trip fuel. Ramp (taxi) mass = TOM + taxi fuel.',
    q: { q: 'Which of these is part of the dry operating mass?', a: ['Catering and the crew with their baggage', 'Usable fuel', 'Passengers and their baggage', 'Cargo'], c: 0, why: 'The DOM is the aircraft ready for a type of operation without usable fuel and without traffic load. Crew, catering and water are in it.' } },
  { t: 'Standard masses', s: '84 kg per adult, 13 kg per bag',
    set: { pre: 'typ', view: 'cabin' },
    b: `<p>Nobody weighs 112 passengers before every flight. Air OPS allows standard masses instead (CAT.POL.MAB.100).</p>
<ul><li>Aircraft with <b>30 seats or more</b>: <b>84 kg</b> per adult on a normal flight, <b>76 kg</b> on a holiday charter. Hand baggage is included.</li><li><b>Children</b> (2 to 12 years) <b>35 kg</b>. <b>Infants</b> under 2 on an adult's lap: 0 kg.</li><li>Checked <b>baggage</b> per piece: 11 kg on a domestic flight, <b>13 kg</b> within the European region, 15 kg intercontinental.</li><li>If the real passengers are clearly heavier (a sports team, for example), actual masses must be used.</li></ul>`,
    acts: [['pm:84', '84 kg · scheduled'], ['pm:76', '76 kg · holiday charter'], ['view:cabin', 'Look at the cabin']],
    x: '30 seats and more: 84 kg all adult (76 kg holiday charter), child 35 kg, infant 0 kg; hand baggage included. Checked bags: 11 domestic, 13 European, 15 intercontinental.',
    q: { q: '120 adults on a scheduled flight within Europe, each with one checked bag. What standard mass do you use for passengers and bags together?', a: ['11,640 kg', '10,080 kg', '12,000 kg', '10,560 kg'], c: 0, why: '120 × 84 kg = 10,080 kg passengers plus 120 × 13 kg = 1,560 kg baggage: 11,640 kg.' } },
  { t: 'Why there is a maximum zero fuel mass', s: 'Fuel in the wing relieves it',
    set: { pre: 'full', view: 'fuel' },
    b: `<p>In flight the lift acts on the wings, while the fuselage with its load hangs in the middle. The wing roots bend upwards.</p>
<ul><li>Fuel in the wing tanks sits where the lift is. It counteracts the bending: <b>bending relief</b>.</li><li>The heavier the fuselage without fuel, the larger the bending moment at the wing root. The <b>maximum zero fuel mass</b> (MZFM) limits it. Here: <b>75,600 kg</b>.</li><li>Any mass above the MZFM must therefore be <b>fuel</b>.</li><li>Watch the tanks: they fill from the root outwards and empty back towards the root.</li></ul>`,
    acts: [['view:fuel', 'Wing tanks'], ['fuel:13490', 'Tanks full'], ['fuel:2500', 'Little fuel']],
    x: 'MZFM limits the bending moment at the wing root. Any mass in excess of the MZFM must be usable fuel.',
    q: { q: 'What is the reason for a maximum zero fuel mass?', a: ['To limit the bending moment at the wing root', 'To limit the load on the landing gear', 'To keep the CG inside the envelope', 'To guarantee the take-off performance'], c: 0, why: 'Without fuel in the wings nothing counteracts the upward bending of the wings by the lift: the root carries the largest moment.' } },
  { t: 'The allowed take-off mass', s: 'Three limits, the lowest wins',
    set: { pre: 'heavy', view: 'all' },
    b: `<p>Three structural limits decide how heavy the aircraft may be at brake release. Each one is turned into a take-off mass:</p>
<ul><li><b>MZFM + take-off fuel</b> = 75,600 kg + fuel.</li><li><b>MTOM</b> = 93,500 kg (or a lower performance-limited take-off mass from the runway and climb).</li><li><b>MLM + trip fuel</b> = 79,200 kg + fuel burned to the destination.</li><li>The <b>lowest</b> of the three is the allowed TOM. The difference to the actual TOM is the <b>underload</b>: traffic load that could still be added.</li><li>Here the cabin is full, the holds carry 8.7 t and the landing mass limit is the lowest. The aircraft is too heavy by a few hundred kilograms.</li></ul>`,
    acts: [['tab:trim', 'Load sheet: allowed TOM'], ['pre:heavy', 'Too heavy'], ['pre:typ', 'Typical: underload']],
    x: 'Allowed TOM = lowest of (MZFM + TOF), MTOM (or performance-limited TOM), (MLM + trip fuel). Underload = allowed TOM − actual TOM.',
    q: { q: 'MZFM 75,600 kg, MTOM 93,500 kg, MLM 79,200 kg, take-off fuel 15,000 kg, trip fuel 11,000 kg. What is the allowed take-off mass?', a: ['90,200 kg', '90,600 kg', '93,500 kg', '86,600 kg'], c: 0, why: 'MZFM + TOF = 90,600, MTOM = 93,500, MLM + trip = 90,200. The lowest, 90,200 kg, is limited by the landing mass.' } },
  { g: 'Centre of gravity' },
  { t: 'Moment and arm', s: 'The seesaw',
    set: { pre: 'typ', view: 'saw', saw: 1 },
    b: `<p>Every mass turns the aircraft about a point with a <b>moment</b>: mass × arm. The arm is the distance from the reference line, the datum.</p>
<ul><li>On the seesaw each block is one item of the load sheet at its arm. Block height = mass.</li><li>The wedge sits at the <b>centre of gravity</b>: there the moments ahead and behind balance.</li><li><b>CG = total moment ÷ total mass.</b> Add up all moments, divide by the sum of the masses.</li><li>Change the load and watch the wedge slide.</li></ul>`,
    acts: [['view:saw', 'Seesaw'], ['tab:cg', 'Moment table'], ['move:10:3:0', 'Move 10 pax to the front'], ['move:10:0:3', 'Move them back']],
    x: 'Moment = mass × arm. CG position = Σ moments ÷ Σ masses. Moments behind the datum are positive if arms are measured aft.',
    q: { q: 'Mass 40,000 kg at 18.0 m and 2,000 kg at 28.0 m. Where is the CG?', a: ['18.48 m', '23.00 m', '18.50 m', '19.00 m'], c: 0, why: '(40,000 × 18 + 2,000 × 28) ÷ 42,000 = (720,000 + 56,000) ÷ 42,000 = 18.48 m.' } },
  { t: 'The datum', s: 'Where the arms start',
    set: { pre: 'typ', view: 'side', rulers: 1 },
    b: `<p>The datum is a reference plane chosen by the manufacturer. In this model it is at the nose: the arm is the distance aft of the nose.</p>
<ul><li>Arms aft of the datum are <b>positive</b>, ahead of it <b>negative</b>. Manufacturers often put the datum ahead of the nose, so that every arm is positive.</li><li>The ruler on the apron shows the arms. The green part is the mean aerodynamic chord.</li><li>Moving the datum changes all the numbers, but not where the CG really is.</li><li>The <b>balance arm</b> of a compartment is the arm of its centroid: here forward hold 10.85 m, aft and bulk hold 28.70 m.</li></ul>`,
    acts: [['view:side', 'Side view'], ['rulers:1', 'Rulers on'], ['view:holds', 'Cargo holds']],
    x: 'Datum: reference from which all arms are measured. Arms aft of the datum positive, ahead negative. The choice of datum does not change the physical CG position.',
    q: { q: 'An item is moved from 4 m ahead of the datum to 6 m aft of it. By how much does its arm change?', a: ['+10 m', '+2 m', '−10 m', '+6 m'], c: 0, why: 'From −4 m to +6 m: the arm grows by 10 m.' } },
  { t: 'Centre of gravity in % MAC', s: 'The wing as a ruler',
    set: { pre: 'typ', view: 'mac' },
    b: `<p>Limits are given in per cent of the <b>mean aerodynamic chord</b> (MAC), because stability depends on where the CG sits relative to the wing.</p>
<ul><li>MAC of the A321neo: <b>4.194 m</b>. Its leading edge (LEMAC) is at <b>19.53 m</b> from the datum in this model, the nose.</li><li><b>CG % MAC = (CG arm − LEMAC) ÷ MAC × 100.</b></li><li>0 % is the leading edge of the MAC, 100 % the trailing edge. Typical airliner CGs lie between about 10 and 40 % MAC.</li><li>The ruler on the left wing shows the CG and the allowed range for the current mass.</li></ul>`,
    acts: [['view:mac', 'MAC ruler on the wing'], ['pre:nose', 'Nose-heavy'], ['pre:tail', 'Tail-heavy']],
    x: 'CG in % MAC = (CG − LEMAC) / MAC × 100. Convert back: CG arm = LEMAC + % MAC × MAC / 100.',
    q: { q: 'LEMAC is 19.53 m aft of the datum, MAC 4.194 m. The CG is at 20.58 m. What is the CG in % MAC?', a: ['25.0 %', '10.5 %', '75.0 %', '20.6 %'], c: 0, why: '(20.58 − 19.53) ÷ 4.194 × 100 = 1.05 ÷ 4.194 × 100 = 25.0 %.' } },
  { t: 'Weighing the aircraft', s: 'Three scales give the empty CG',
    set: { pre: 'empty', view: 'scales', weigh: 1 },
    b: `<p>The basic empty mass and its CG are not calculated: the aircraft is <b>weighed</b>, on one scale under each landing gear.</p>
<ul><li>Total mass = sum of the three readings. The CG follows from the moments: each reading × the arm of its gear.</li><li>Here: nose gear at 5.07 m, main gear at 21.97 m.</li><li>Weighing is required before the aircraft enters service, then again every <b>4 years</b> with individual masses (9 years with fleet masses), and when modifications change the mass or CG noticeably.</li></ul>`,
    acts: [['view:scales', 'The three scales'], ['weigh:0', 'Back to the loaded aircraft'], ['weigh:1', 'Weigh again']],
    x: 'CG from weighing = Σ(reading × gear arm) ÷ Σ readings. Re-weighing every 4 years (individual mass) or 9 years (fleet mass), or after changes beyond the limits.',
    q: { q: 'Weighing: nose 6,000 kg at 4.5 m, each main gear 14,500 kg at 20.0 m. Where is the CG?', a: ['17.34 m', '12.25 m', '16.43 m', '18.10 m'], c: 0, why: 'Total 35,000 kg. Moments: 6,000 × 4.5 = 27,000 and 29,000 × 20 = 580,000, together 607,000 kgm. CG = 607,000 ÷ 35,000 = 17.34 m.' } },
  { g: 'Changing the load' },
  { t: 'Adding and removing load', s: 'New CG from the moments',
    set: { pre: 'typ', view: 'holds', saw: 1 },
    b: `<p>When a mass is added or removed, the CG moves towards the added mass or away from the removed one.</p>
<ul><li><b>New CG = (M × CG + m × arm) ÷ (M + m)</b>. For removed load use −m.</li><li>Load added <b>exactly at the CG</b> changes the mass but not the CG.</li><li>The further the arm is from the CG, the larger the shift. Put 1,000 kg in the aft hold and watch the CG.</li></ul>`,
    acts: [['add:h2:1000', '+1,000 kg aft hold'], ['add:h1:1000', '+1,000 kg forward hold'], ['add:h2:-1000', '−1,000 kg aft hold'], ['view:saw', 'Seesaw']],
    x: 'New CG = (old moment ± m × arm) ÷ (old mass ± m). Adding mass aft of the CG moves the CG aft; removing mass aft of the CG moves it forward.',
    q: { q: 'Mass 50,000 kg, CG 18.0 m. 1,000 kg are added at 28.0 m. Where is the new CG?', a: ['18.20 m', '18.40 m', '18.02 m', '19.00 m'], c: 0, why: '(50,000 × 18 + 1,000 × 28) ÷ 51,000 = 928,000 ÷ 51,000 = 18.20 m.' } },
  { t: 'Shifting load', s: 'Δ CG = mass moved × distance ÷ total mass',
    set: { pre: 'typ', view: 'saw', saw: 1 },
    b: `<p>Moving load inside the aircraft does not change the mass, only the CG. One formula covers it:</p>
<ul><li><b>Δ CG = m × d ÷ M</b>: m the mass moved, d the distance it moves, M the total mass.</li><li>Solve for m to find how much must be moved: <b>m = M × Δ CG ÷ d</b>.</li><li>The CG moves in the same direction as the load.</li><li>In this cabin, 10 passengers from zone D to zone A move 840 kg over 22.1 m.</li></ul>`,
    acts: [['move:10:3:0', '10 pax · D → A'], ['move:500:h2:h1', '500 kg · aft → fwd hold'], ['tab:cg', 'See the calculation']],
    x: 'Δ CG = m × d / M, m = M × Δ CG / d. The total mass stays the same. Convert Δ CG to % MAC by dividing by the MAC.',
    q: { q: 'TOM 80,000 kg. The CG must move 0.25 m forward. The holds are 17.85 m apart. How much cargo must be moved from the aft to the forward hold?', a: ['1,120 kg', '357 kg', '2,000 kg', '4,463 kg'], c: 0, why: 'm = M × Δ CG ÷ d = 80,000 × 0.25 ÷ 17.85 = 1,120 kg.' } },
  { t: 'Fuel burn moves the CG', s: 'Check ZFM, TOM and LM',
    set: { pre: 'typ', view: 'fuel', t: 0 },
    b: `<p>Press play: the aircraft flies, the tanks empty from the outside in, and the CG moves along a line on the envelope from TOM to LM.</p>
<ul><li>In this aircraft the fuel sits ahead of the ZFM CG. Burning it moves the CG <b>aft</b>.</li><li>The CG must stay inside the envelope during the whole flight. That is why the load sheet checks <b>ZFM</b> (all fuel burned), <b>TOM</b> and <b>LM</b>.</li><li>Large aircraft with a trim tank in the tail pump fuel to move the CG on purpose.</li></ul>`,
    acts: [['t:0', 'Take-off'], ['t:55', 'Mid-flight'], ['t:109', 'Landing'], ['tab:cg', 'Envelope']],
    x: 'The CG moves as fuel is burned. ZFM is the mass and CG with no usable fuel: it is the end point of the fuel-burn line and must be inside the limits too.',
    q: { q: 'Why must the CG at the zero fuel mass be inside the limits, although the aircraft never lands without fuel?', a: ['It is the end point of the CG travel as fuel is burned', 'Because the MZFM is a structural limit', 'Because the trim is set for the ZFM', 'It is only required for ferry flights'], c: 0, why: 'As fuel burns, the CG moves from the TOM point towards the ZFM point. Checking the ZFM covers the worst case of this travel.' } },
  { g: 'Limits' },
  { t: 'The CG envelope', s: 'Forward and aft limits over the mass',
    set: { pre: 'typ', view: 'mac' },
    b: `<p>The certified <b>CG envelope</b> combines the mass limits (horizontal lines) with the CG limits (sides). Each point on the chart is one state of the aircraft.</p>
<ul><li>The <b>forward limit</b> moves aft at high mass: the elevator must still be able to rotate and flare the heavy aircraft.</li><li>The <b>aft limit</b> moves forward at high mass: the structure of the main gear and the stability margin.</li><li>Check three points: <b>ZFM, TOM and LM</b>. All must be inside the envelope and below their maximum mass.</li></ul>`,
    acts: [['tab:cg', 'Envelope'], ['pre:nose', 'Outside forward'], ['pre:tail', 'Outside aft'], ['pre:typ', 'Inside']],
    x: 'The envelope is the area of allowed mass and CG combinations. ZFM, TOM and LM must all lie inside it.',
    q: { q: 'Which three conditions are normally checked on the CG envelope of a load sheet?', a: ['ZFM, TOM and LM', 'BEM, DOM and TOM', 'Ramp mass, TOM and LM', 'DOM, ZFM and TOM'], c: 0, why: 'Zero fuel, take-off and landing condition. Together they cover the CG travel during the flight.' } },
  { t: 'CG too far forward', s: 'Stable, but heavy and thirsty',
    set: { pre: 'nose', view: 'side' },
    b: `<p>The passengers sit in front and the forward hold is full. The CG is ahead of the forward limit.</p>
<ul><li>The tail must push down harder to balance the aircraft: <b>more tail download</b>, so the wing must carry more. Higher <b>stall speed</b>, more <b>drag</b> and <b>fuel</b>.</li><li>The elevator may not have enough authority to <b>rotate</b> for take-off or to <b>flare</b> for landing. Stick forces are heavy.</li><li>The aircraft is very <b>stable</b>: it resists every change of attitude.</li></ul>`,
    acts: [['view:tail', 'Tailplane'], ['tab:cg', 'Envelope'], ['move:10:0:3', 'Fix it: 10 pax to the back']],
    x: 'Forward CG: more stable, higher stall speed, more induced and trim drag, higher fuel burn, heavier controls, difficult rotation and flare.',
    q: { q: 'What is an effect of a CG at the forward limit?', a: ['Higher stall speed', 'Lower stick forces', 'Reduced longitudinal stability', 'Lower fuel consumption'], c: 0, why: 'The larger tail download must be carried by the wing, which needs more lift: the stall speed rises.' } },
  { t: 'CG too far aft', s: 'Light, unstable, tail strike',
    set: { pre: 'tail', view: 'side' },
    b: `<p>The back of the cabin is full and the aft hold loaded. At ZFM and LM the CG is behind the aft limit.</p>
<ul><li>The CG gets closer to the <b>neutral point</b>: less <b>stability</b>. Behind the neutral point the aircraft is unstable.</li><li><b>Light stick forces</b>: easy to over-control, <b>over-rotation</b> and <b>tail strike</b> on take-off.</li><li>Less trim drag: an aft CG within the limits <b>saves fuel</b>.</li><li>On the ground: loading the back first or unloading the front first can tip the aircraft onto its tail. Load from the front, unload from the back, or use a tail stand.</li></ul>`,
    acts: [['tab:cg', 'Envelope'], ['view:side', 'Side view'], ['move:10:3:0', 'Fix it: 10 pax to the front']],
    x: 'Aft CG: less stable, lighter stick forces, risk of over-rotation and tail strike, less trim drag and fuel burn, lower stall speed.',
    q: { q: 'What is an effect of a CG behind the aft limit?', a: ['Reduced longitudinal stability', 'Higher stall speed', 'Higher trim drag', 'Heavier stick forces'], c: 0, why: 'The static margin between CG and neutral point shrinks. The aircraft becomes less stable and lighter on the controls.' } },
  { g: 'Load & trim sheet' },
  { t: 'Index units', s: 'Small numbers instead of huge moments',
    set: { pre: 'typ', view: 'all' },
    b: `<p>Moments run to hundreds of thousands of kilogram-metres. An <b>index</b> turns them into handy numbers that can be added on a sheet.</p>
<ul><li><b>Index = (arm − reference arm) × mass ÷ C + K.</b> Here: reference arm 20.50 m, C = 1,000, K = 50.</li><li>The <b>dry operating index</b> (DOI) is the index of the DOM: here about 50.</li><li>Each item adds its own index: negative ahead of the reference, positive behind it.</li><li>Add all indices, then read the CG from a chart or convert back.</li></ul>`,
    acts: [['tab:trim', 'Index table'], ['pre:nose', 'Nose-heavy'], ['pre:typ', 'Typical']],
    x: 'Index = (H − Href) × M / C + K. The constant K keeps all values positive. The index of the DOM is the DOI.',
    q: { q: 'Index = (arm − 20.5 m) × mass ÷ 1,000. What index does 2,000 kg at 30.5 m add?', a: ['+20', '+61', '−20', '+2'], c: 0, why: '(30.5 − 20.5) × 2,000 ÷ 1,000 = 10 × 2 = +20.' } },
  { t: 'The load and trim sheet', s: 'Masses, balance, envelope',
    set: { pre: 'typ', view: 'all' },
    b: `<p>Before every flight the load control issues a <b>load and trim sheet</b>, signed by the commander (CAT.POL.MAB.105).</p>
<ul><li><b>Masses</b>: DOM, traffic load by compartment, ZFM, take-off fuel, TOM, trip fuel, LM, each against its limit, and the underload.</li><li><b>Balance</b>: DOI plus the index of each zone and hold gives the zero fuel index; the fuel index gives the take-off index.</li><li>On the <b>index chart</b> the % MAC lines fan out, because the same CG gives a larger index at a larger mass.</li><li>Finally the <b>trim</b> setting for take-off.</li></ul>`,
    acts: [['tab:trim', 'Open the sheet'], ['pre:full', 'Full flight'], ['pre:tail', 'Tail-heavy']],
    x: 'The mass and balance documentation must contain the masses, the distribution of the load, the CG and its limits; the commander accepts it before the flight.',
    q: { q: 'Why do the lines of constant % MAC fan out on an index chart?', a: ['The same CG gives a larger index at a larger mass', 'Because the MAC changes with the mass', 'Because the datum moves with the load', 'Because of the fuel density'], c: 0, why: 'Index ∝ (arm − reference) × mass. At constant arm the index grows with the mass, so each % MAC line is a slanted straight line.' } },
  { t: 'Stabiliser trim for take-off', s: 'Set from the CG',
    set: { pre: 'typ', view: 'tail' },
    b: `<p>The trimmable horizontal stabiliser is set before take-off so that the aircraft rotates with a normal pull.</p>
<ul><li><b>Forward CG</b>: more nose-up trim (leading edge down). <b>Aft CG</b>: less.</li><li>The trim comes from the take-off CG on the load sheet, often with the flap setting and thrust.</li><li>A wrong trim gives a heavy or a too-early rotation. A trim outside the green band triggers the take-off configuration warning.</li><li>In the model the tail turns twice as far as the units, so that you can see it.</li></ul>`,
    acts: [['view:tail', 'Tailplane'], ['pre:nose', 'Forward CG'], ['pre:tail', 'Aft CG'], ['tab:trim', 'Trim scale']],
    x: 'Take-off trim depends mainly on the CG: forward CG needs more nose-up trim. Trim outside the green band is a take-off configuration warning.',
    q: { q: 'The CG moves forward after a last-minute change. How must the take-off trim change?', a: ['More nose-up trim', 'Less nose-up trim', 'No change, trim depends only on the mass', 'More nose-down trim and more flap'], c: 0, why: 'A forward CG needs more tail download for rotation, so the stabiliser is set more nose-up.' } },
  { t: 'Last-minute changes', s: 'After the sheet is printed',
    set: { pre: 'typ', view: 'cabin', sheet: 1 },
    b: `<p>Five passengers turn up late, some cargo is offloaded. The sheet is already printed. Small changes can be written on it as a <b>last-minute change</b> (LMC).</p>
<ul><li>The operator sets <b>LMC limits</b>, for example a number of passengers or a few hundred kilograms per compartment.</li><li>Within the limits: the change, its mass and index are entered on the sheet and the totals corrected.</li><li>Beyond the limits, or if any limit is exceeded: a <b>new load sheet</b>.</li><li>Check the trim again: the CG has moved.</li></ul>`,
    acts: [['lmc:pax:3:5', '+5 pax · zone D'], ['lmc:h1:300', '+300 kg · fwd hold'], ['tab:trim', 'See the changes']],
    x: 'Last-minute changes within the operator limits may be entered on the load sheet; beyond them a new sheet must be issued. ZFM, TOM, LM, CG and trim must be rechecked.',
    q: { q: 'A last-minute change exceeds the LMC limit of the operator. What must be done?', a: ['Issue a new load and trim sheet', 'Enter it on the sheet and inform the captain', 'Nothing, if the MTOM is not exceeded', 'Change the trim only'], c: 0, why: 'LMC limits allow small changes on the existing sheet. Larger changes need a new, complete calculation.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null, curLes = -1;
function buildLessons() {
  // Lektionen «Schritt für Schritt» im gemeinsamen Rahmen (Dejan, 13.12.2026): Liste mit Fortschritt, Schritte, Back/Next
  LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'beladung', open: setupLesson, act, isActive });
}
// stellt das Modell für Lektion k ein (die Anzeige macht Rahmen.lessons)
function setupLesson(k) {
  curLes = k;
  if (k < 0) return;
  const s = lessonItems[k].set || {};
  if (s.pre) loadPreset(s.pre);
  S.saw = !!s.saw; S.weigh = !!s.weigh; if (s.rulers !== undefined) S.rulers = !!s.rulers;
  S.t = s.t || 0; S.play = false; S.mv = null;
  S.sheet = s.sheet ? R.solve(S.L) : null;
  go(s.view || 'all');
  changed(); syncUi();
}
// Lektion von aussen öffnen (Links, Prüfroboter); k < 0 zeigt die Liste
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
// Welche Knöpfe gerade gelten (Haken in «Try it»)
function isActive(c) {
  const [k, v] = c.split(':');
  if (k === 'pre') return S.pre === v;
  if (k === 'view') return S.view === v;
  if (k === 'pm') return S.L.pm === +v;
  if (k === 'saw') return S.saw === (v === '1');
  if (k === 'rulers') return S.rulers === (v === '1');
  if (k === 'weigh') return S.weigh === (v === '1');
  if (k === 'fuel') return S.L.tof === +v;
  return false;
}
function loadPreset(k) { S.L = JSON.parse(JSON.stringify(PRESETS[k])); S.pre = k; S.weigh = false; }
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const a = g.split(':'), k = a[0], v = a[1];
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 't') { S.weigh = false; S.t = clamp(+v, 0, flightT()); S.play = S.t < flightT() - 0.5; changed(); syncUi(); return; }
  if (k === 'pre') { loadPreset(v); S.t = 0; S.play = false; S.mv = null; S.sheet = null; }
  else if (k === 'pm') { S.L.pm = +v; S.pre = null; }
  else if (k === 'saw') { S.saw = v === '1'; if (S.saw && S.view !== 'saw') go('saw'); }
  else if (k === 'rulers') S.rulers = v === '1';
  else if (k === 'weigh') { S.weigh = v === '1'; S.t = 0; go(S.weigh ? 'scales' : 'all'); }
  else if (k === 'fuel') { S.L.tof = +v; S.L.trip = Math.min(S.L.trip, S.L.tof); S.pre = null; S.t = 0; }
  else if (k === 'add') { const h = v, m = +a[2]; const H = R.HOLDS.find(x => x.id === h); S.L[h] = clamp(S.L[h] + m, 0, H.max); S.pre = null; S.weigh = false; }
  else if (k === 'move') moveLoad(+a[1], a[2], a[3]);
  else if (k === 'lmc') lmc(a.slice(1));
  changed(); syncUi();
}
// Umladen: n Fluggäste von Zone i nach j (Ziffern) oder n kg zwischen Frachträumen (h1/h2); Rechnung für den Reiter CG
function moveLoad(n, from, to) {
  const before = R.solve(S.L), L = S.L; let m = 0, xa, xb, what;
  if (/^h/.test(from)) {
    const A = R.HOLDS.find(h => h.id === from), B = R.HOLDS.find(h => h.id === to);
    m = Math.min(n, L[from], B.max - L[to]); L[from] -= m; L[to] += m; xa = A.x; xb = B.x; what = fmt(m) + ' kg from the ' + A.n.toLowerCase() + ' to the ' + B.n.toLowerCase();
  } else {
    const i = +from, j = +to, c = Math.min(n, L.pax[i], R.ZONES[j].seats - L.pax[j]);
    L.pax[i] -= c; L.pax[j] += c; m = c * L.pm; xa = R.ZONES[i].x; xb = R.ZONES[j].x; what = c + ' passengers (' + fmt(m) + ' kg) from ' + R.ZONES[i].n.toLowerCase() + ' to ' + R.ZONES[j].n.toLowerCase();
  }
  S.pre = null; S.weigh = false; S.t = 0;
  const after = R.solve(L);
  S.mv = { what, m, d: xb - xa, M: before.tom.m, dx: R.shift(before.tom.m, m, xb - xa), p0: before.tom.p, p1: after.tom.p };
}
// Last-minute change: Änderung gegenüber dem gedruckten Blatt
function lmc(a) {
  if (!S.sheet) S.sheet = R.solve(S.L);
  const L = S.L;
  if (a[0] === 'pax') { const i = +a[1], n = +a[2]; L.pax[i] = clamp(L.pax[i] + n, 0, R.ZONES[i].seats); }
  else if (a[0] === 'h1' || a[0] === 'h2') { const H = R.HOLDS.find(x => x.id === a[0]); L[a[0]] = clamp(L[a[0]] + +a[1], 0, H.max); }
  else if (a[0] === 'fuel') { L.tof = clamp(L.tof + +a[1], 0, R.LIM.FUEL - R.LIM.TAXI); }
  S.pre = null; S.weigh = false; S.t = 0;
}
