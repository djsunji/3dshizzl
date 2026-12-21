// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Flug, Startpunkt (Phase + Sekunden), Wind, Sicht, Schutzbereich
// und Ansicht ein. Inhalt nach EASA-Lernzielen 010 Air Law, ICAO Doc 8168 (Visual Manoeuvring), Doc 4444 (Visual Approach),
// SERA und den AMC zu Part-CAT (Minima). Zahlen aus dem Flug stehen als <span data-v="…"> im Text und werden in lesAfter gefüllt.
const LESSONS = [
  { g: 'Traffic circuit' },
  { t: 'The legs of the circuit', s: 'Upwind, crosswind, downwind, base, final',
    set: { mode: 'vfr', from: ['up', 0], view: 'over', wd: 90, ws: 8 },
    labels: ['Upwind', 'Crosswind', 'Downwind', 'Base', 'Final'],
    b: `<p>A Cessna 172 flies the traffic circuit of <b>runway 09</b> at Waldau, an invented aerodrome at 1,400 ft. The circuit height here is <b>1,000 ft above the aerodrome</b>.</p>
<ul><li>Five legs: <b>upwind</b>, <b>crosswind</b>, <b>downwind</b>, <b>base</b> and <b>final</b>.</li><li>Take-off and landing are made into the wind; the downwind leg has the tailwind.</li><li>Now: <b><span data-v="phase"></span></b> at <b><span data-v="ft"></span></b>.</li></ul>`,
    acts: [['from:up,0', 'Upwind'], ['from:down,10', 'Downwind'], ['from:cbase,0', 'Base'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'Know the order: upwind, crosswind, downwind, base, final. Position reports use these names. The downwind leg is flown opposite to the landing direction.',
    q: { q: 'An aircraft in the circuit of runway 09 flies heading 270 parallel to the runway. On which leg is it?', a: ['Downwind', 'Upwind', 'Base', 'Crosswind'], c: 0, why: 'Downwind is parallel to the runway, opposite to the landing direction.' } },
  { t: 'Left turns, unless told otherwise', s: 'The rule from SERA',
    set: { mode: 'vfr', from: ['down', 20], view: 'chase', wd: 90, ws: 8 },
    labels: ['Downwind', 'Base'],
    b: `<p>Near an aerodrome, SERA asks you to observe the other traffic, to fit into the circuit or keep clear of it, and to make <b>all turns to the left</b> before landing and after take-off, unless a signal, the chart or ATC says otherwise.</p>
<ul><li>In a left-hand circuit the runway is on the left, on the side of the pilot in command.</li><li>Waldau publishes the circuit <b>north</b> of the runway because the mountains stand in the south. For runway 09 that is a left-hand circuit, for runway 27 a right-hand circuit.</li></ul>`,
    acts: [['view:look', 'Look at the runway'], ['view:pilot', 'Pilot'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'SERA.3225: turns to the left when approaching for landing and after taking off, unless otherwise indicated or instructed by ATC. A right-hand circuit must be published, signalled or instructed.',
    q: { q: 'The circuit direction is not published and ATC gives no instruction. Which way do you turn?', a: ['Left', 'Right', 'Towards the wind', 'As you like'], c: 0, why: 'Left turns are the rule. Right-hand circuits must be indicated or instructed.' } },
  { g: 'Circling' },
  { t: 'Why circle?', s: 'Approach to one runway, landing on another',
    set: { from: ['app', 70], view: 'over', wall: false, low: true, ceil: 1500 },
    labels: ['RWY 09', 'RWY 27'],
    b: `<p>Only runway 27 has an ILS. The wind is <b><span data-v="wind"></span></b>, too much tailwind for landing on 27. A straight-in approach to 09 is not possible: mountains stand in the west. So the A321neo flies the ILS 27, breaks off and lands on <b>09</b>.</p>
<ul><li><b>Circling</b> (visual manoeuvring) is the visual phase after an instrument approach, to reach a runway that is not suitable for a straight-in approach.</li><li>The flight is still <b>IFR</b> and still on the instrument approach procedure.</li><li>The pilots fly by looking at the runway, not by a guided path.</li></ul>`,
    acts: [['from:break,-10', 'Break off'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot'], ['view:over', 'Overview']],
    x: 'Visual manoeuvring (circling): the visual phase of flight after completing an instrument approach, to bring an aircraft into position for landing on a runway not suitably located for a straight-in approach.',
    q: { q: 'What is a circling approach?', a: ['The visual part after an instrument approach, to land on another runway', 'A VFR circuit after cancelling IFR', 'A holding pattern over the aerodrome', 'A radar approach'], c: 0, why: 'It extends an instrument approach. The flight stays IFR.' } },
  { t: 'Flying the pattern', s: '45°, 30 seconds, downwind, timing',
    set: { from: ['break', -8], view: 'over', wall: false, ws: 0 },
    labels: ['Break 45', 'Downwind', 'Abeam', 'Turn to final'],
    b: `<p>A common technique, flown level at the <b>MDA <span data-v="mda"></span></b> (<span data-v="mdh"></span> above the aerodrome), gear down and flaps set:</p>
<ul><li><b>Break</b>: turn 45° away from the approach course, about <b>30 s</b>.</li><li><b>Downwind</b>: parallel to the runway, runway in sight.</li><li><b>Abeam</b> the landing threshold start the clock: <b>3 s per 100 ft</b> of height, here <b><span data-v="tab"></span></b> without wind.</li><li><b>Turn to final</b> with about 25° bank and descend on a normal path.</li></ul>`,
    acts: [['from:break,-8', 'Break'], ['from:dw,0', 'Downwind'], ['from:time,-4', 'Abeam'], ['from:base,-4', 'Turn to final'], ['view:chase', 'Behind'], ['view:look', 'Look at the runway']],
    x: 'The technique (45° for 30 s, 3 s per 100 ft abeam) is an operator procedure, not a PANS-OPS rule. PANS-OPS only gives the protected area, the speed limit and the OCA/H.',
    q: { q: 'You circle 800 ft above the aerodrome in still air. How long do you fly past abeam with 3 s per 100 ft?', a: ['24 s', '8 s', '80 s', '30 s'], c: 0, why: '800 ft is 8 × 100 ft; 8 × 3 s = 24 s.' } },
  { t: 'Aircraft categories', s: 'Speed at threshold, speed when circling',
    set: { from: ['dw', 4], view: 'top', rings: 'all', wall: false },
    labels: ['Cat A', 'Cat B', 'Cat C', 'Cat D'],
    b: `<p>The category comes from the speed at threshold <b>V<sub>AT</sub></b> at maximum landing mass. Each category has a <b>maximum speed for circling</b>, and a protected area to match.</p>
<table class="res"><tr><td><b>Category · V<sub>AT</sub></b></td><td>Max circling IAS</td></tr><tr><td>A · below 91 kt</td><td>100 kt</td></tr><tr><td>B · 91–120 kt</td><td>135 kt</td></tr><tr><td>C · 121–140 kt</td><td>180 kt</td></tr><tr><td>D · 141–165 kt</td><td>205 kt</td></tr></table>
<p>The A321neo here is category <b>C</b> and circles at about 150 kt.</p>`,
    acts: [['cat:A', 'A'], ['cat:B', 'B'], ['cat:C', 'C'], ['cat:D', 'D'], ['view:over', 'Overview']],
    x: 'Learn both rows: VAT 91 / 121 / 141 / 166 kt as limits between the categories, and maximum circling speeds 100, 135, 180, 205 (E: 240) kt. If you must fly faster, use the minima of the higher category.',
    q: { q: 'What is the maximum circling speed for category C?', a: ['180 kt', '140 kt', '160 kt', '205 kt'], c: 0, why: 'A 100, B 135, C 180, D 205, E 240 kt IAS.' } },
  { t: 'The protected area', s: 'Arcs around the thresholds, joined by tangents',
    set: { from: ['dw', 4], view: 'over', rings: 'one', excl: false },
    labels: ['Cat A', 'Cat B', 'Cat C', 'Cat D', 'RWY 09', 'RWY 27'],
    b: `<p>Inside the coloured area obstacles are considered; outside they are not. The arcs are centred on <b>each threshold</b> and joined by tangents. For category <b><span data-v="cat"></span></b> the radius is <b><span data-v="rad"></span></b>.</p>
<ul><li>Radius = 2 × turn radius + a short straight segment.</li><li>Turn radius for the category speed plus <b>25 kt</b> wind, with <b>20°</b> bank or 3°/s, whichever needs less bank.</li><li>Radii: A 1.68, B 2.66, C 4.20, D 5.28 NM (at 1,000 ft).</li></ul>`,
    acts: [['cat:A', 'A'], ['cat:B', 'B'], ['cat:C', 'C'], ['cat:D', 'D'], ['view:top', 'Map'], ['view:over', 'Overview']],
    x: 'PANS-OPS: arcs centred on the threshold of each usable runway, tangents between them; 25 kt wind; 20° average bank or rate one, whichever requires less bank. US TERPS procedures can use smaller areas: check which criteria the chart uses.',
    q: { q: 'Where are the arcs of the circling area centred?', a: ['On the threshold of each usable runway', 'On the aerodrome reference point', 'On the VOR', 'On the control tower'], c: 0, why: 'Arcs from every usable threshold, joined by tangents.' } },
  { t: 'Obstacle clearance', s: 'Highest obstacle plus MOC gives the OCA',
    set: { from: ['dw', 4], view: 'side', moc: true, excl: true },
    labels: ['Silo', 'Lookout tower', 'Radio mast', 'Wind turbine', 'MOC', 'MDA'],
    b: `<p>For category <b><span data-v="cat"></span></b> the highest obstacle in the area is the <b><span data-v="obst"></span></b>. Add the minimum obstacle clearance (<b>MOC</b>) of <b><span data-v="moc"></span></b>: the area is safe down to <b>OCA <span data-v="oca"></span></b>.</p>
<ul><li>MOC: A and B <b>90 m (295 ft)</b>, C and D <b>120 m (394 ft)</b>.</li><li>A larger category has a larger area, so it can include higher obstacles.</li><li>The OCH is never lower than A 394, B 492, C 591, D 689 ft.</li></ul>`,
    acts: [['cat:A', 'A'], ['cat:B', 'B'], ['cat:C', 'C'], ['cat:D', 'D'], ['view:side', 'Side'], ['view:over', 'Overview']],
    x: 'MOC: A, B 90 m (295 ft); C, D 120 m (394 ft); E 150 m (492 ft). There is one value for the whole area. It does not protect you outside the area or above the category speed.',
    q: { q: 'What is the MOC in the circling area for category C?', a: ['120 m (394 ft)', '90 m (295 ft)', '75 m (246 ft)', '300 m (984 ft)'], c: 0, why: 'A and B 90 m, C and D 120 m, E 150 m.' } },
  { t: 'The prohibited sector', s: 'Leaving out the mountains',
    set: { from: ['dw', 4], view: 'over', excl: true },
    labels: ['Prohibited sector', 'Cat C'],
    b: `<p>South of the runway the mountains rise. The chart says «<b>circling not authorised south of the runway</b>», so these obstacles do not count: MDA <b><span data-v="mda"></span></b>. </p>
<ul><li>Without the restriction the mountain would set the minimum: press <b>Include the south</b> and look at the MDA.</li><li>The sector must lie outside the final and missed approach areas.</li><li>In return you must never fly there while circling, not even in an overshooting turn.</li></ul>`,
    acts: [['excl:1', 'South prohibited'], ['excl:0', 'Include the south'], ['view:side', 'Side'], ['view:top', 'Map'], ['view:over', 'Overview']],
    x: 'A sector with a prominent obstacle may be ignored for the OCA/H if it lies outside the final approach and missed approach areas and if circling in it is prohibited on the chart.',
    q: { q: 'When may a prominent obstacle in the circling area be ignored for the OCA/H?', a: ['When circling in its sector is prohibited on the chart', 'When it has lights', 'In VMC', 'When the aircraft is category A'], c: 0, why: 'The sector must be prohibited and lie outside the final and missed approach areas.' } },
  { t: 'Circling minima', s: 'MDH and visibility',
    set: { from: ['break', -30], view: 'side', moc: true, low: true, ceil: 1300 },
    labels: ['MDA', 'RWY 09'],
    b: `<p>The operator compares three heights and uses the <b>highest</b>: the published OCH for circling, the table value of the category, and the DH/MDH of the approach before. Here for category <b><span data-v="cat"></span></b>: <b>MDH <span data-v="mdh"></span></b>.</p>
<table class="res"><tr><td><b>EASA minimum</b></td><td>MDH · visibility</td></tr><tr><td>A</td><td>400 ft · 1,500 m</td></tr><tr><td>B</td><td>500 ft · 1,600 m</td></tr><tr><td>C</td><td>600 ft · 2,400 m</td></tr><tr><td>D</td><td>700 ft · 3,600 m</td></tr></table>
<p>The visibility is the higher of the published value and the table. It is a meteorological visibility, not an RVR.</p>`,
    acts: [['cat:A', 'A'], ['cat:B', 'B'], ['cat:C', 'C'], ['cat:D', 'D']],
    x: 'EASA table: MDH 400 / 500 / 600 / 700 ft, visibility 1,500 / 1,600 / 2,400 / 3,600 m for A / B / C / D. These are floors: a higher published OCH, as at Waldau, always counts.',
    q: { q: 'Published circling OCH 520 ft, category C, preceding ILS with DH 200 ft. Which MDH applies?', a: ['600 ft', '520 ft', '200 ft', '720 ft'], c: 0, why: 'The highest of 520 ft, the table value 600 ft and 200 ft is 600 ft.' } },
  { t: 'Keep the runway in sight', s: 'What the visibility really looks like',
    set: { from: ['break', -14], view: 'look', visRing: true, vis: 5, rate: 2, low: true, ceil: 1300 },
    labels: ['RWY 09', 'Visibility'],
    b: `<p>From the break to landing the crew must keep the <b>runway environment</b> in sight: threshold, lights or markings. Now the runway is <b><span data-v="rwy"></span></b> away, the visibility is <b><span data-v="vis"></span></b>.</p>
<ul><li>Press the visibilities and look at the runway, then fly on.</li><li>At <b>2.4 km</b>, the legal floor for category C, this pattern is already too wide: the runway disappears and the crew must go around.</li><li>So the crew plans the spacing for the visibility of the day.</li></ul>`,
    acts: [['vis:10', '10 km'], ['vis:5', '5 km'], ['vis:3.7', '3.7 km'], ['vis:2.4', '2.4 km'], ['view:look', 'Look at the runway'], ['view:over', 'Overview']],
    x: 'Visual contact with the runway environment must be kept all the time. The runway environment includes the threshold, the approach lights and other markings identifiable with the runway. If it is lost: missed approach.',
    q: { q: 'What must stay in sight during the whole circling manoeuvre?', a: ['The runway environment', 'Any part of the ground', 'The horizon', 'The control tower'], c: 0, why: 'Ground contact alone is not enough: the runway environment must be in sight.' } },
  { t: 'Wind in the pattern', s: 'Drift and timing',
    set: { from: ['break', -4], view: 'top', wd: 20, ws: 25, corr: false, wall: false },
    labels: ['Prohibited sector', 'Turn to final', 'Go-around'],
    b: `<p>Wind 020°/25 kt blows the aircraft <b>towards the runway</b> on downwind. This crew flies headings and times as if there were no wind.</p>
<ul><li>The downwind leg ends up too close. There is no room for the turn: it <b>overshoots</b> into the prohibited sector, and the crew has to go around.</li><li>With correction: crab into the wind, widen the pattern, adjust the time past abeam.</li><li>A tailwind on downwind means <b>less time</b> past abeam.</li></ul>`,
    acts: [['corr:0', 'No correction'], ['corr:1', 'With correction'], ['from:base,-6', 'Turn to final'], ['view:chase', 'Behind'], ['view:top', 'Map']],
    x: 'Wind towards the runway on downwind: pattern too narrow, overshoot. Wind away from the runway: pattern too wide, runway harder to see. Never save an overshoot with a steep turn close to the ground: go around.',
    q: { q: 'On downwind the wind blows from the outside towards the runway. Without correction the turn to final will …', a: ['overshoot the centreline', 'undershoot the centreline', 'need less bank', 'not change'], c: 0, why: 'The spacing gets too small for the turn diameter.' } },
  { t: 'Too fast for the area', s: 'Speed decides the turn radius',
    set: { from: ['break', -4], view: 'top', fast: true, rings: 'all', wall: false },
    labels: ['Cat C', 'Cat D', 'Go-around'],
    b: `<p>Now the same aircraft circles at <b>195 kt</b> with only 18° of bank. Turn radius at this moment: <b><span data-v="turnr"></span></b> for 18°.</p>
<ul><li>The limit for category C is <b>180 kt</b>. The aircraft leaves the violet area: <b><span data-v="margin"></span></b>.</li><li>The radius grows with the <b>square</b> of the ground speed: 10 % faster means about 21 % more radius.</li><li>If you really need this speed, use the category D minima.</li></ul>`,
    acts: [['fast:1', '195 kt'], ['fast:0', '150 kt'], ['from:base,10', 'In the turn'], ['view:over', 'Overview'], ['view:top', 'Map']],
    x: 'R = V² / (g · tan φ). Obstacle clearance only holds inside the area of the category whose minima you use. Faster than the category limit: minima of the next higher category.',
    q: { q: 'An aircraft of category C has to circle at 190 kt. Which minima must be used?', a: ['Those of category D', 'Those of category C', 'Those of category B', 'The straight-in minima'], c: 0, why: 'Above 180 kt the category C area is not large enough.' } },
  { t: 'Leaving the MDA', s: 'Three conditions for the descent',
    set: { from: ['time', 0], view: 'chase', wall: false, moc: false },
    labels: ['Turn to final', 'RWY 09'],
    b: `<p>The aircraft stays level at <b><span data-v="mda"></span></b> until it can descend normally to the runway. Now: <b><span data-v="ft"></span></b>, <b><span data-v="phase"></span></b>.</p>
<ul><li>Visual reference is established and can be <b>maintained</b>.</li><li>The <b>landing threshold</b> is in sight.</li><li>Obstacle clearance can be kept and the aircraft is <b>in a position to land</b>: normal rate of descent, normal turns.</li></ul>
<p>The descent starts in the turn. Many operators ask for wings level on final by about 300 ft.</p>`,
    acts: [['from:base,-4', 'Turn to final'], ['from:final,6', 'On final'], ['view:pilot', 'Pilot'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'Below the MDA/H there is no published obstacle protection: you are responsible yourself. Descend only with visual reference, the threshold in sight and in a position to land.',
    q: { q: 'You are on downwind at the MDA with the runway in sight. May you descend already?', a: ['Not before you are in a position for a normal descent to land with obstacle clearance', 'Yes, the runway is in sight', 'Yes, by 200 ft', 'Only at night'], c: 0, why: 'Seeing the runway is not enough. The position must allow a normal landing and obstacle clearance.' } },
  { t: 'Prescribed track (VPT)', s: 'When the track is published',
    set: { from: ['break', -10], view: 'over', vpt: true, ws: 0, wall: false },
    labels: ['Silo', 'Lookout tower', 'Break 45', 'Turn to final'],
    b: `<p>Some aerodromes publish a fixed visual track: <b>visual manoeuvring using prescribed track</b>. The pilot follows it by ground features, here inside the blue corridor.</p>
<ul><li>Example at Waldau: break off, pass south of the village, downwind over the farm with the silo, turn left before the <b>lookout tower</b>.</li><li>Only obstacles in the corridor count. MDA with prescribed track <b>2,090 ft</b> instead of 2,280 ft for free circling.</li><li>It needs clearly visible ground features near the track.</li></ul>`,
    acts: [['vpt:1', 'Prescribed track'], ['vpt:0', 'Free circling'], ['view:chase', 'Behind'], ['view:top', 'Map'], ['view:over', 'Overview']],
    x: 'VPT = visual manoeuvring using prescribed track. Navigation is by visual reference to ground features; radio aids are only advisory. The missed approach is the one published with the procedure.',
    q: { q: 'How do you navigate on a visual manoeuvring procedure with prescribed track?', a: ['By visual reference to ground features on the chart', 'With the localizer', 'By radar vectors', 'By DR only'], c: 0, why: 'The published track is flown visually along clear features.' } },
  { g: 'Going around' },
  { t: 'Runway lost on downwind', s: 'Climb and turn towards the runway',
    set: { from: ['dw', 0], view: 'over', ga: 'dw' },
    labels: ['Go-around', 'NORMA', 'RWY 09'],
    b: `<p>On downwind the runway disappears. The crew does <b>not</b> climb straight ahead towards the western mountains. It starts a <b>climbing turn towards the landing runway</b>, passes overhead the aerodrome and joins the missed approach of the <b>ILS 27</b>.</p>
<ul><li>Missed approach here: track 270° until 2,400 ft, right turn to NORMA, 5,000 ft.</li><li>The turn keeps the aircraft inside the protected area while it climbs.</li><li>Now: <b><span data-v="phase"></span></b>, <b><span data-v="ft"></span></b>.</li></ul>`,
    acts: [['from:dw,0', 'Watch again'], ['view:top', 'Map'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'Lost visual reference while circling: follow the missed approach of the instrument approach just flown. Start with an initial climbing turn towards the landing runway, then overhead the aerodrome, then establish climbing on the missed approach track.',
    q: { q: 'You lose the runway on downwind of a circling approach. What do you do first?', a: ['Climbing turn towards the landing runway', 'Climb straight ahead', 'Turn away from the runway', 'Hold altitude and wait'], c: 0, why: 'This keeps you inside the protected area until you are on the missed approach.' } },
  { t: 'Lost in the turn to final', s: 'Same rule, other path',
    set: { from: ['base', 6], view: 'top', ga: 'base' },
    labels: ['Go-around', 'NORMA', 'RWY 09'],
    b: `<p>Now the runway is lost in the turn to final. The first turn is again <b>towards the landing runway</b>: continue left to about 090°, climb over the aerodrome, then join the missed approach to NORMA.</p>
<ul><li>The path depends on where you lose sight of the runway; the principle stays the same.</li><li>Brief both cases before the approach.</li><li>Do not climb in the turn's outer direction: that way lead the mountains.</li></ul>`,
    acts: [['ga:base', 'Lost in the turn'], ['ga:dw', 'Lost on downwind'], ['view:over', 'Overview'], ['view:chase', 'Behind'], ['view:top', 'Map']],
    x: 'Several patterns are possible, because circling can be flown in more than one direction. All begin with the climbing turn towards the landing runway and end on the missed approach track of the instrument procedure.',
    q: { q: 'You flew the ILS 27 and circle to land on 09. Which missed approach applies when you lose sight?', a: ['The missed approach of the ILS 27', 'The missed approach of runway 09', 'A departure route from 09', 'Radar vectors only'], c: 0, why: 'Always the missed approach of the instrument approach you flew.' } },
  { g: 'Visual approach' },
  { t: 'What is a visual approach?', s: 'IFR, but looking outside',
    set: { mode: 'vis', from: ['v1', 10], view: 'over', wd: 270, ws: 8, ils: true },
    labels: ['Right base', 'Final 27', 'ILS route'],
    b: `<p>Good weather, wind from the west. The A321neo comes from the north at 5,000 ft, sees the aerodrome and is cleared for a <b>visual approach runway 27</b>. It does not fly the grey ILS route.</p>
<ul><li>An <b>IFR flight</b> does not complete all or part of the instrument approach and flies with <b>visual reference to the terrain</b>.</li><li>Here it saves <b><span data-v="save"></span></b>.</li><li>The flight stays IFR. It is not a VFR flight.</li></ul>`,
    acts: [['ils:1', 'Show ILS route'], ['ils:0', 'Hide ILS route'], ['view:pilot', 'Pilot'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'Visual approach (ICAO): an approach by an IFR flight when either part or all of an instrument approach procedure is not completed and the approach is executed in visual reference to terrain.',
    q: { q: 'Which flight rules apply during a visual approach?', a: ['IFR', 'VFR', 'Special VFR', 'It depends on the visibility'], c: 0, why: 'A visual approach is flown by an IFR flight, which stays IFR.' } },
  { t: 'When is it allowed?', s: 'Ceiling, visual reference, RVR',
    set: { mode: 'vis', from: ['v1', 40], view: 'pilot', wd: 270, ws: 8 },
    labels: ['RWY 27'],
    b: `<p>The pilot asks for the visual approach or ATC offers it. The pilot must be able to keep <b>visual reference to the terrain</b>, and in addition one of these must be true:</p>
<ul><li>the reported <b>ceiling</b> is at or above the beginning of the initial approach segment, or</li><li>the pilot reports a <b>reasonable assurance</b> that the visual approach and landing can be completed.</li></ul>
<p>In commercial air transport the <b>RVR</b> should not be less than <b>800 m</b>.</p>`,
    acts: [['view:pilot', 'Pilot'], ['view:look', 'Look at the runway'], ['view:over', 'Overview']],
    x: 'Doc 4444: visual reference to terrain, and ceiling at or above the beginning of the initial approach segment or reasonable assurance of completing the visual approach. EASA (CAT): RVR not less than 800 m.',
    q: { q: 'What is the lowest RVR for a visual approach in commercial air transport under EASA?', a: ['800 m', '550 m', '1,500 m', '5 km'], c: 0, why: 'The operator should not use an RVR below 800 m for a visual approach.' } },
  { t: 'Traffic ahead', s: 'Who keeps the separation?',
    set: { mode: 'vis', from: ['v1', 60], view: 'over', wd: 270, ws: 8, traffic: true },
    labels: ['Traffic', 'Final 27'],
    b: `<p>Another A321 is on the ILS ahead of you. ATC still <b>separates</b> an aircraft on a visual approach from the other arriving and departing traffic.</p>
<ul><li>When you report the traffic <b>in sight</b>, ATC can tell you to follow it and to keep <b>your own separation</b>.</li><li>From then on the distance, and with it the wake turbulence, is up to you.</li><li>If you lose sight of the traffic, tell ATC at once.</li></ul>`,
    acts: [['from:v1,60', 'Watch again'], ['view:pilot', 'Pilot'], ['view:top', 'Map'], ['view:over', 'Overview']],
    x: 'ATC provides separation until the pilot of the following aircraft reports the preceding one in sight and is instructed to follow and maintain own separation. If the wake turbulence minimum may be missed, ATC adds a caution.',
    q: { q: 'You are on a visual approach and report the preceding aircraft in sight. ATC says "follow and maintain own separation". Who now looks after the distance?', a: ['You', 'ATC', 'The preceding aircraft', 'TCAS'], c: 0, why: 'After this instruction the pilot keeps the separation, including the wake turbulence distance.' } },
  { t: 'Stabilised by 500 ft', s: 'High and fast ends in a go-around',
    set: { mode: 'vis', from: ['vbase', 30], view: 'chase', wd: 270, ws: 8, hot: true },
    labels: ['Final 27', 'Go-around'],
    b: `<p>Without a glide path it is easy to be high and fast. Now: <b><span data-v="path"></span></b>, speed <b><span data-v="ias"></span></b>.</p>
<ul><li>Rule of thumb for 3°: <b>3 NM per 1,000 ft</b> of height.</li><li>In VMC the approach must be stable by <b>500 ft</b> above the aerodrome: on path, on speed, configured. In IMC by 1,000 ft.</li><li>Not stable: <b>go around</b>. There is no published missed approach for a visual approach, so follow the ATC instructions.</li></ul>`,
    acts: [['hot:1', 'High and fast'], ['hot:0', 'On profile'], ['view:pilot', 'Pilot'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'Typical stabilisation gates: 1,000 ft in IMC, 500 ft in VMC. Use PAPI, ILS or DME as a cross-check even on a visual approach.',
    q: { q: 'You are 3,000 ft above the aerodrome. About how many track miles do you need for a 3° path?', a: ['9 NM', '3 NM', '15 NM', '30 NM'], c: 0, why: '3 NM per 1,000 ft: 3 × 3 = 9 NM.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'circling', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
const nm1 = km => (km / NMK).toFixed(1) + ' NM';
function marginTxt() { const a = S.ac, m = areaMargin(a.x, a.z, S.cat); if (S.excl && a.z > 0.12 && m > 0 && a.ph !== 'final' && a.ph !== 'land' && a.ph !== 'app' && a.ph !== 'ma') return 'prohibited sector'; return m >= 0 ? nm1(m) + ' inside' : nm1(-m) + ' outside'; }
function pathDev() { const a = S.ac, d = FL.DTG ? FL.DTG[Math.min(a.i, FL.DTG.length - 1)] : 0; if (!d || a.ph === 'land' || a.ph === 'ga' || a.ph === 'ma') return null; return { nm: d / NMK, ft: a.ft - (THR_FT + TCH + d * Math.tan(GPA * DEG) / FTK) }; }
function lesVal(k) {
  const a = S.ac;
  switch (k) {
    case 'phase': return PHN[a.ph] || '';
    case 'ft': return fmt(a.ft) + ' ft';
    case 'ias': return Math.round(a.ias) + ' kt';
    case 'wind': return S.ws ? r3(S.wd) + '° / ' + S.ws + ' kt' : 'calm';
    case 'mda': return fmt(curMda()) + ' ft';
    case 'mdh': return fmt(curMda() - THR_FT) + ' ft';
    case 'cat': return S.cat;
    case 'rad': return CAT_R[S.cat].toFixed(2) + ' NM (' + (CAT_R[S.cat] * NMK).toFixed(1) + ' km)';
    case 'obst': { const o = topObst(S.cat); return o.n.toLowerCase() + ', ' + fmt(o.ft) + ' ft'; }
    case 'moc': return CATS[S.cat].moc + ' ft';
    case 'oca': return fmt(oca(S.cat, S.excl)) + ' ft';
    case 'tab': return Math.round(FL.tAb || 0) + ' s';
    case 'rwy': return rwyDist(a.x, a.z).toFixed(1) + ' km';
    case 'vis': return S.vis + ' km';
    case 'turnr': return nm1(turnR(a.gs, 18));
    case 'margin': return marginTxt();
    case 'save': return Math.round(ILSR.nm - flyVisualNm) + ' NM';
    case 'path': { const p = pathDev(); return !p ? PHN[a.ph] : Math.abs(p.ft) < 60 ? 'on the 3° path' : fmt(Math.abs(p.ft)) + ' ft ' + (p.ft > 0 ? 'above' : 'below') + ' the 3° path'; }
  }
  return '';
}
const flyVisualNm = flyVisual({}).DTG[0] / NMK;
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
const DEF = { mode: 'circ', cat: 'C', rings: 'one', excl: true, wall: true, moc: false, obst: true, sight: true, vpt: false, legs: true, ils: false, traffic: false, trail: true, clouds: true, visRing: false, wd: 90, ws: 15, corr: true, fast: false, ga: null, hot: false, vis: 10, low: false, ceil: 1500, rate: 3, play: true };
function setupLesson(k) {
  if (k < 0) return;
  const s = lessonItems[k].set || {}; quizOff(); Object.assign(S, DEF);
  for (const n of Object.keys(DEF)) if (s[n] !== undefined) S[n] = s[n];
  startAt(...(s.from || ['app', 0])); go(s.view || 'over'); syncUi();
}
// Startpunkt: Phase plus Sekunden
function startAt(ph, dt) { flight(); S.t = clamp(phaseT(ph) + (dt || 0), 0, flEnd() - 1); S.done = false; S.from = [ph, dt || 0]; S.said = ''; callT = 0; trailClear(); acUpdate(); }
// Durchstarten jetzt: der Flug wird ab der laufenden Zeit neu gerechnet
function gaNow(why) {
  const a = S.ac; if (S.mode !== 'circ' || FL.isGa && FL.T[a.i] >= FL.gaT || a.ph === 'land' || a.ph === 'ga' || a.ph === 'ma') return false;
  const tr = TRAIL.pts; S.ga = { t: S.t }; flight(); TRAIL.pts = tr; say('amber', why || 'Go around', a.ph === 'app' ? 'Missed approach ILS 27' : 'Climb, turn to 09', 5000); S.play = true; syncUi(); return true;
}
// Knöpfe: «view:…», «cat:A…D», «rings:one|all», «excl:0|1», «ga:dw|base|0», «wind:d,s», «corr:0|1», «fast:0|1», «vis:km», «vpt:0|1», «ils:0|1», «hot:0|1», «from:Phase,s», «again»
function act(c) {
  if (c === 'again') { if (LES && LES.current >= 0) setupLesson(LES.current); else startAt(...S.from); return; }
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v, re = () => { flight(); startAt(...S.from); go(S.view); };
  if (k === 'view') { go(v); return; }
  if (k === 'from') { const [p, d] = v.split(','); if (S.ga && typeof S.ga === 'object') S.ga = null; startAt(p, +d); go(S.view); }
  else if (k === 'cat') S.cat = v; else if (k === 'rings') S.rings = v; else if (k === 'excl') S.excl = n === 1;
  else if (k === 'ga') { S.ga = v === '0' ? null : v; flight(); startAt(v === 'base' ? 'base' : 'dw', v === 'base' ? 6 : 0); go(S.view); }
  else if (k === 'wind') { [S.wd, S.ws] = v.split(',').map(Number); re(); }
  else if (k === 'corr') { S.corr = n === 1; startAt('break', -4); go(S.view); } else if (k === 'fast') { S.fast = n === 1; startAt('break', -4); go(S.view); }
  else if (k === 'vis') { S.vis = n; if (S.ga && typeof S.ga === 'object') S.ga = null; startAt('break', -4); go(S.view); }
  else if (k === 'vpt') S.vpt = n === 1; else if (k === 'ils') S.ils = n === 1; else if (k === 'hot') { S.hot = n === 1; startAt('vbase', 30); go(S.view); }
  S.play = true; syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  if (k === 'view') return S.view === v; if (k === 'cat') return S.cat === v; if (k === 'rings') return S.rings === v; if (k === 'excl') return S.excl === (n === 1);
  if (k === 'ga') return S.ga === (v === '0' ? null : v); if (k === 'corr') return S.corr === (n === 1); if (k === 'fast') return S.fast === (n === 1);
  if (k === 'vis') return S.vis === n; if (k === 'vpt') return S.vpt === (n === 1); if (k === 'ils') return S.ils === (n === 1); if (k === 'hot') return S.hot === (n === 1);
  if (k === 'from') return S.from.join() === v;
  return false;
}
