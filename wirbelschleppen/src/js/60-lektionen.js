// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Flugzeuge, Wind, Zeit und Ansicht ein.
// Inhalt nach den EASA-Lernzielen 081.01.02 (Wirbelschleppen, induzierter Widerstand), 070.02.06 (Wirbelschleppen:
// Entstehung, Verhalten, Staffelung, Gegenmassnahmen) und 050.09.04 bzw. 070.02.07 (Windscherung, Microburst),
// ICAO Doc 4444 (PANS-ATM) 4.9 und 8.7.3, RECAT-EU (EUROCONTROL) und dem Windshear Training Aid (FAA).
const LESSONS = [
  { g: 'Wake vortices' },
  { t: 'Where the vortices come from', s: 'High pressure below, low pressure above the wing',
    set: { mode: 'wake', wk: { gen: 'heavy', sit: 'app' }, view: 'chase', t: 0, play: 1 },
    b: `<p>A wing makes lift with <b>higher pressure below</b> and <b>lower pressure above</b>. At the wing tips the air flows around from below to above, and behind the aircraft this rolls up into <b>two strong vortices</b> that turn in opposite directions.</p>
<ul><li>The smoke in the picture shows them, as in flight tests with smoke generators at the tips.</li><li>The two cores sit about <b>π/4 of the span</b> apart (about 79 %), a little inside the tips.</li><li>Vortices exist as long as the wing makes lift: on take-off <b>from rotation</b>, on landing <b>until the nose wheel is on the ground</b>.</li></ul>`,
    acts: [['view:chase', 'Behind the aircraft'], ['view:back', 'From behind, low'], ['t:48', 'Touch-down']],
    x: 'Wake vortices are a by-product of lift. They begin when the nose wheel lifts off (rotation) and end when the nose wheel touches down.',
    q: { q: 'When does an aircraft begin to produce wake vortices on take-off?', a: ['When the nose wheel lifts off at rotation', 'At brake release', 'When the gear is retracted', 'At 1,500 ft above the runway'], c: 0, why: 'Vortices need lift. The wing starts to carry the aircraft at rotation, so the vortices start there.' } },
  { t: 'Heavy, clean and slow', s: 'What makes the vortices strong',
    set: { mode: 'wake', wk: { gen: 'heavy', sit: 'app' }, view: 'over', t: 30, play: 1 },
    b: `<p>The strength of a vortex (its circulation Γ) is the weight it carries, divided by air density, speed and the distance between the vortices: <b>Γ = m·g ÷ (ρ · V · b₀)</b>.</p>
<ul><li><b>Heavy</b>: more weight, more lift, stronger vortices.</li><li><b>Slow</b>: at lower speed the wing needs a higher angle of attack for the same lift; the vortices get stronger.</li><li><b>Clean</b>: with flaps out the lift spreads over more, smaller vortices that disturb each other. With the wing clean, the two tip vortices are the strongest.</li></ul>
<p>Compare the three aircraft: the heavy makes about one and a half times the circulation of the A321neo and sixteen times that of the Cessna.</p>`,
    acts: [['gen:heavy', 'B777-9 (Heavy)'], ['gen:e195', 'A321neo'], ['gen:c172', 'Cessna 172'], ['tab:wake', 'See the numbers']],
    x: 'Worst case: HEAVY, CLEAN, SLOW. In the exam this is the classic triple; the typical situation is a heavy aircraft just after take-off or on a clean, slow approach.',
    q: { q: 'Which aircraft produces the strongest wake vortices?', a: ['Heavy, clean configuration, slow', 'Light, flaps down, fast', 'Heavy, flaps down, fast', 'Light, clean, slow'], c: 0, why: 'Strength rises with weight and falls with speed. Flaps spread the lift and weaken the tip vortices, so clean is worse.' } },
  { t: 'Down between, up outside', s: 'Which way the vortices turn',
    set: { mode: 'wake', wk: { gen: 'heavy', sit: 'alt', air: 'calm' }, cut: 1, smoke: 1, view: 'cut', t: 90, play: 0 }, // die 777 ist bei 65 s am Schnitt (x −9000 m): bei 90 s ist der Wirbel 25 s alt
    b: `<p>Seen from behind, the <b>left vortex turns clockwise</b> and the <b>right one anticlockwise</b>. The air between them goes <b>down</b> (red arrows, the downwash), outside them it goes <b>up</b> (green arrows, the upwash).</p>
<ul><li>An aircraft flying straight into the middle is pushed down: a <b>loss of height</b>, at the heavy here over a thousand feet per minute.</li><li>An aircraft with one wing in a core is <b>rolled</b> in the direction the vortex turns. A short wing (small aircraft) can be rolled beyond what its ailerons can hold.</li><li>Crossing the wake at an angle gives short, hard jolts in pitch.</li></ul>`,
    acts: [['view:cut', 'Look at the cross-section'], ['cut:1', 'Arrows on'], ['cut:0', 'Arrows off']],
    x: 'From behind: left vortex clockwise, right vortex anticlockwise. Downwash between the vortices, upwash outside. Most dangerous: an induced roll of a smaller aircraft whose span is shorter than the vortex.',
    q: { q: 'Seen from behind the generating aircraft, how does the left wing-tip vortex turn?', a: ['Clockwise', 'Anticlockwise', 'It does not turn: it only sinks', 'It depends on the speed'], c: 0, why: 'Air flows from below the wing, around the tip, to the top. At the left tip that is clockwise seen from behind.' } },
  { t: 'Sinking and levelling off', s: 'Below and behind is the danger zone',
    set: { mode: 'wake', wk: { gen: 'heavy', sit: 'alt', air: 'light' }, view: 'back', t: 40, play: 1, speed: 4 },
    b: `<p>The two vortices push each other <b>downwards</b>: each one sits in the downwash of the other. Behind a large aircraft they sink at a few hundred feet per minute.</p>
<ul><li>After some time they <b>level off</b>, typically <b>500 to 900 ft below</b> the flight path (in this model up to about 1,000 ft in calm air).</li><li>Behind and below a heavy aircraft is therefore the dangerous space: stay <b>at or above</b> its flight path.</li><li>The tags on the trail show the age and how far below the path the vortices are. The chart “From behind” on the Vortices tab marks every 30 s.</li></ul>`,
    acts: [['view:back', 'Low, behind'], ['view:side', 'From the side'], ['air:calm', 'Calm air'], ['air:mod', 'Moderate turbulence'], ['tab:wake', 'Chart']],
    x: 'Vortices sink at about 300 to 500 ft/min and level off about 500 to 900 ft below the generating aircraft. Avoid the area below and behind it.',
    q: { q: 'Where do the vortices of an aircraft in level flight end up after a minute or two?', a: ['About 500 to 900 ft below its flight path', 'About 500 to 900 ft above its flight path', 'At its flight level, spreading sideways', 'On the ground, whatever the height'], c: 0, why: 'The pair sinks under its own downwash and levels off a few hundred feet below the flight path, where it decays.' } },
  { t: 'Ground effect', s: 'Close to the ground they move apart',
    set: { mode: 'wake', wk: { gen: 'heavy', sit: 'app', xw: 0, hw: 0, air: 'light' }, cut: 1, view: 'back', t: 46, play: 1 },
    b: `<p>Near the runway the vortices cannot go on sinking. The ground acts like a mirror: each vortex is pushed <b>sideways and outwards</b>.</p>
<ul><li>At about half a span above the ground they stop sinking and <b>move apart at about 2 to 3 kt</b> each.</li><li>Vortices close to the ground can also <b>bounce</b> back up a little.</li><li>So in calm air the runway clears quite quickly: the vortices leave it sideways. The wind changes this (next lessons).</li></ul>`,
    acts: [['view:back', 'From behind'], ['view:over', 'Overview'], ['t:46', 'Again']],
    x: 'In ground effect (below about one span) the vortices stop sinking and move outwards at about 2 to 3 kt, away from the runway centre line.',
    q: { q: 'With no wind, how do the vortices of a landing aircraft behave near the ground?', a: ['They move outwards from the centre line at about 2 to 3 kt', 'They move towards each other and stay on the centre line', 'They rise straight up to the circuit height', 'They stop and stay where they touched'], c: 0, why: 'The ground acts like a mirror image of each vortex. Together they push the vortices outwards along the ground.' } },
  { t: 'A light crosswind', s: 'The upwind vortex can stay on the runway',
    set: { mode: 'wake', wk: { gen: 'heavy', sit: 'app', xw: 2, hw: 0, air: 'calm' }, cut: 1, view: 'back', t: 46, play: 1 },
    b: `<p>A crosswind adds its own speed to the outward movement. With wind from the left at about <b>2 kt</b>:</p>
<ul><li>The <b>downwind</b> (right) vortex moves away even faster.</li><li>The <b>upwind</b> (left) vortex moves outwards at 2 to 3 kt but is blown back at 2 kt: it <b>stays near the runway</b>, for minutes in calm air.</li><li>A strong crosswind blows both away quickly and breaks them up.</li></ul>`,
    acts: [['xw:2', '2 kt'], ['xw:5', '5 kt'], ['xw:10', '10 kt'], ['xw:0', 'No wind']],
    x: 'A light crosswind of about 1 to 5 kt is the worst case: it can hold the upwind vortex over the runway or the touch-down zone.',
    q: { q: 'Which wind is most likely to keep a vortex over the runway after a heavy aircraft has landed?', a: ['A light crosswind of about 3 kt', 'A crosswind of 20 kt', 'Calm wind', 'A strong headwind'], c: 0, why: 'The light crosswind cancels the outward movement of the upwind vortex, so it stays where it is.' } },
  { t: 'Tailwind', s: 'Vortices carried into the touch-down zone',
    set: { mode: 'wake', wk: { gen: 'heavy', sit: 'app', xw: 0, hw: -5, air: 'calm' }, view: 'over', t: 30, play: 1 },
    b: `<p>The vortices move with the air. With a <b>tailwind</b> on the approach they drift <b>forwards</b>, along the runway in the landing direction.</p>
<ul><li>Vortices from the leader's approach drift into the <b>touch-down zone</b> of the next aircraft.</li><li>A headwind carries them back towards the approach instead.</li><li>Try −5 kt (tailwind) and +10 kt (headwind) and watch where the vortices end up.</li></ul>`,
    acts: [['hw:-5', '5 kt tailwind'], ['hw:0', 'Calm'], ['hw:10', '10 kt headwind']],
    x: 'A tailwind can move the vortices of the preceding aircraft forward into the touch-down zone. Be alert after a heavy has landed with a tailwind or a light quartering tailwind.',
    q: { q: 'A heavy aircraft has just landed with a light tailwind. What is the risk for the next aircraft?', a: ['Its vortices may drift into the touch-down zone', 'There is no risk: vortices end at touch-down', 'The vortices drift back onto the approach', 'The tailwind destroys the vortices at once'], c: 0, why: 'The vortices from the last part of the approach move with the air, so a tailwind carries them forward along the runway.' } },
  { t: 'How long they last', s: 'Calm air is the worst',
    set: { mode: 'wake', wk: { gen: 'heavy', sit: 'alt', air: 'calm' }, view: 'over', t: 50, play: 1, speed: 4, tab: 'wake' },
    b: `<p>A vortex keeps almost all its strength for a while. Then the turbulence of the air <b>breaks it up</b> quite suddenly.</p>
<ul><li>In <b>calm air</b> this takes longest: two to three minutes behind a heavy.</li><li>In <b>turbulent air</b> (strong wind, thermals) the vortices break up much sooner.</li><li>The chart “Strength over time” on the Vortices tab shows all three cases.</li></ul>`,
    acts: [['air:calm', 'Calm'], ['air:light', 'Light turbulence'], ['air:mod', 'Moderate'], ['tab:wake', 'Chart']],
    x: 'Vortices last longest in calm, stable air with little wind: about 2 to 3 minutes, sometimes longer. Turbulence and wind break them up faster.',
    q: { q: 'In which conditions do wake vortices persist longest?', a: ['Calm air with light wind', 'Moderate turbulence', 'Strong gusty wind', 'Heavy rain'], c: 0, why: 'Atmospheric turbulence destroys the vortices. Without it they decay only slowly.' } },

  { g: 'Separation' },
  { t: 'Wake turbulence categories', s: 'By maximum take-off mass',
    set: { mode: 'sep', sp: { scheme: 'icao', kind: 'arr', lead: 'heavy', foll: 'e195', sep: 5, tech: 'gs' }, view: 'over', t: 0, play: 1, tab: 'info' },
    b: `<p>ICAO puts every aircraft type into a <b>wake turbulence category</b> by its certified maximum take-off mass (MTOM):</p>
<ul><li><b>L</b> (Light): 7,000 kg or less, e.g. the Cessna 172.</li><li><b>M</b> (Medium): more than 7,000 kg, less than 136,000 kg, e.g. the A321neo.</li><li><b>H</b> (Heavy): 136,000 kg or more, e.g. the Boeing 777-9 here.</li><li><b>J</b> (Super): the A380.</li></ul>
<p>In the flight plan the category goes after the type; on first contact with ATC a heavy adds “Heavy” to its call sign.</p>`,
    acts: [['tab:info', 'Category table'], ['tab:sep', 'Spacing tab']],
    x: 'ICAO categories: L ≤ 7,000 kg; M between 7,000 and 136,000 kg; H ≥ 136,000 kg; J = A380. Based on MTOM, not on the actual mass.',
    q: { q: 'An aircraft has a maximum take-off mass of 140,000 kg. Its ICAO wake turbulence category is:', a: ['Heavy', 'Medium', 'Super', 'Upper Medium'], c: 0, why: '136,000 kg or more is Heavy. The category uses the MTOM, whatever the aircraft actually weighs today.' } },
  { t: 'Arrivals: distance in NM', s: 'Heavy followed by a medium: 5 NM',
    set: { mode: 'sep', sp: { scheme: 'icao', kind: 'arr', lead: 'heavy', foll: 'e195', sep: 5, tech: 'gs' }, view: 'chase', t: 0, play: 1, speed: 2 },
    b: `<p>On the final approach the radar controller keeps a <b>distance</b> between the aircraft. When the follower is lighter than the leader, a larger wake minimum applies (ICAO Doc 4444):</p>
<ul><li>Heavy behind heavy: <b>4 NM</b>. Medium behind heavy: <b>5 NM</b>. Light behind heavy: <b>6 NM</b>.</li><li>Light behind medium: <b>5 NM</b>.</li><li>Behind a Super (A380): heavy 5, medium 7, light 8 NM.</li><li>Other pairs: the normal radar minimum (3 NM, or 2.5 NM in some conditions).</li></ul>
<p>Here the A321neo follows the heavy at 5 NM: the vortices have sunk below its glide path and are breaking up.</p>`,
    acts: [['view:chase', 'Behind the follower'], ['view:side', 'From the side'], ['tab:sep', 'Matrix']],
    x: 'ICAO arrival minima: H–H 4, H–M 5, H–L 6, M–L 5 NM; behind J: H 5, M 7, L 8 NM. The radar minimum (3 NM) applies otherwise.',
    q: { q: 'What is the ICAO wake turbulence radar separation for a Medium following a Heavy on final approach?', a: ['5 NM', '4 NM', '6 NM', '3 NM'], c: 0, why: 'Heavy followed by Medium: 5 NM. Heavy followed by Heavy 4 NM, by Light 6 NM.' } },
  { t: 'Too close and too low', s: 'What the minimum protects against',
    set: { mode: 'sep', sp: { scheme: 'icao', kind: 'arr', lead: 'heavy', foll: 'e195', sep: 3, tech: 'low', air: 'light' }, view: 'chase', t: 30, play: 1, speed: 2 },
    b: `<p>Now the A321neo is only <b>3 NM</b> behind and flies <b>below the glide path</b>, where the heavy's vortices have sunk to.</p>
<ul><li>As its wing enters one vortex, the vortex <b>rolls it</b> faster than the ailerons can stop: an upset.</li><li>The chart “Roll of the follower” shows the rolling moment of the vortex as a share of full aileron. Over 100 % the crew cannot hold the wings level.</li><li>Close to the ground there is no height to recover: this is why the minima exist.</li></ul>`,
    acts: [['sep:3', '3 NM'], ['sep:5', '5 NM'], ['tech:low', 'Below the path'], ['tech:gs', 'On the path']],
    x: 'An induced roll greater than the roll authority of the follower is the main hazard. Small spans in large vortices are worst; close to the ground there is no room to recover.',
    q: { q: 'Why is a wake encounter on short final particularly dangerous?', a: ['There is little height to recover from an induced roll or height loss', 'The vortices are strongest close to the ground', 'The ailerons do not work with the flaps down', 'ATC cannot see the vortices on the radar'], c: 0, why: 'An upset needs height to recover. On short final, a roll or a sudden loss of height can end on the ground.' } },
  { t: 'Above the path, land beyond', s: 'What the follower can do itself',
    set: { mode: 'sep', sp: { scheme: 'icao', kind: 'arr', lead: 'heavy', foll: 'c172', sep: 4, tech: 'beyond', air: 'calm', xw: 0 }, view: 'side', t: 60, play: 1, speed: 2 },
    b: `<p>The vortices are below and behind the leader. So the follower stays <b>at or above the leader's flight path</b> and <b>lands beyond its touch-down point</b>.</p>
<ul><li>Here the Cessna aims 350 m further down the runway than the heavy, so it stays above the vortices until it lands.</li><li>Watch out for a light crosswind and a tailwind (lessons above): they can move vortices to where you want to land.</li><li>A visual approach behind a heavy is the pilot's own responsibility for wake separation once ATC has told the pilot about it.</li></ul>`,
    acts: [['tech:beyond', 'Land beyond'], ['tech:gs', 'Normal aim point'], ['tech:low', 'Below the path'], ['xw:3', '3 kt crosswind']],
    x: 'Landing behind a larger aircraft on the same runway: stay at or above its flight path and touch down beyond its touch-down point.',
    q: { q: 'A light aircraft lands behind a heavy on the same runway. Where should it touch down?', a: ['Beyond the heavy\'s touch-down point', 'Before the heavy\'s touch-down point', 'Exactly at the heavy\'s touch-down point', 'Anywhere, the vortices end at touch-down'], c: 0, why: 'The heavy made vortices until its nose wheel touched down. Landing beyond that point keeps the light aircraft above them.' } },
  { t: 'Departures: time in minutes', s: 'Heavy followed by a medium: 2 minutes',
    set: { mode: 'sep', sp: { scheme: 'icao', kind: 'dep', lead: 'heavy', foll: 'e195', sep: 120, tech: 'early', air: 'light' }, view: 'over', t: 0, play: 1, speed: 4 },
    b: `<p>For departures the minimum is a <b>time</b> between the two take-offs (ICAO Doc 4444):</p>
<ul><li><b>2 minutes</b> for a light or medium behind a heavy, and for a light behind a medium, from the same runway (or parallel runways less than 760 m apart).</li><li><b>3 minutes</b> if the follower starts from an <b>intermediate part</b> of the runway, or for a light or medium behind a Super (A380).</li><li>Here the A321neo lifts off 2 minutes after the heavy.</li></ul>`,
    acts: [['sep:120', '2 min'], ['sep:60', '1 min'], ['view:over', 'Overview'], ['view:chase', 'Behind the follower']],
    x: 'Departure minima: 2 min (H→M, H→L, M→L), 3 min from an intermediate take-off position or behind a Super (medium and light).',
    q: { q: 'What is the ICAO wake separation for a Medium departing behind a Heavy from the same runway (full length)?', a: ['2 minutes', '3 minutes', '1 minute', '4 minutes'], c: 0, why: 'Heavy followed by Medium or Light: 2 minutes. From an intermediate position it is 3 minutes.' } },
  { t: 'Rotate before the leader', s: 'And climb above its path',
    set: { mode: 'sep', sp: { scheme: 'icao', kind: 'dep', lead: 'heavy', foll: 'e195', sep: 120, tech: 'late', air: 'light' }, view: 'side', t: 130, play: 1, speed: 3 },
    b: `<p>The heavy's vortices begin at its <b>rotation point</b>. A follower that is still on the runway there, or climbs more flatly, flies <b>into</b> them.</p>
<ul><li>Here the A321neo is heavy, rotates late and climbs below the leader: it meets the sinking vortices.</li><li>Switch to “Rotate early”: airborne before the heavy's rotation point and climbing above its path, it does not meet them at all.</li><li>Ask for a delay (or a different runway) if you cannot do this.</li></ul>`,
    acts: [['tech:late', 'Rotate late'], ['tech:early', 'Rotate early'], ['view:side', 'From the side'], ['view:chase', 'Behind the follower']],
    x: 'Departing behind a larger aircraft: rotate before its rotation point and climb above its flight path, or wait. Avoid its flight path also when turning.',
    q: { q: 'Departing behind a heavy from the same runway, what should the following pilot plan?', a: ['To lift off before the heavy\'s rotation point and climb above its flight path', 'To lift off after the heavy\'s lift-off point and stay below its path', 'To start the take-off as soon as the heavy has lifted off', 'To use reduced thrust for a flatter climb'], c: 0, why: 'The vortices begin at the heavy\'s rotation and sink. Lifting off earlier and climbing above keeps the follower out of them.' } },
  { t: 'RECAT-EU', s: 'Six categories, shorter spacing',
    set: { mode: 'sep', sp: { scheme: 'recat', kind: 'arr', lead: 'heavy', foll: 'e195', sep: 4, tech: 'gs' }, view: 'chase', t: 0, play: 1, speed: 2, tab: 'sep' },
    b: `<p>Many European airports use <b>RECAT-EU</b>: six categories (A Super Heavy to F Light) from the MTOM <b>and the wing span</b>.</p>
<ul><li>The heavy here is <b>B</b> (Upper Heavy), the A321neo <b>D</b> (Upper Medium), the Cessna <b>F</b> (Light).</li><li>B followed by D: <b>4 NM</b> instead of 5 NM under ICAO. Departures in seconds: B followed by D 100 s instead of 2 minutes.</li><li>Pairs that are close in size need less spacing; more aircraft land per hour without less safety.</li></ul>`,
    acts: [['scheme:recat', 'RECAT-EU'], ['scheme:icao', 'ICAO'], ['kind:dep', 'Departures'], ['kind:arr', 'Arrivals']],
    x: 'RECAT-EU: six categories A–F by MTOM and wing span. Aim: shorter wake separation for many pairs and more runway capacity at the same level of safety.',
    q: { q: 'What is the main purpose of RECAT-EU?', a: ['To reduce wake separation for many pairs and increase runway capacity', 'To increase all wake separation minima', 'To replace wake separation with radar separation', 'To apply only to departures'], c: 0, why: 'Finer categories mean the spacing matches the real wake better, so many pairs can fly closer.' } },

  { g: 'Windshear and microburst' },
  { t: 'The microburst', s: 'A column of falling air',
    set: { mode: 'shear', ws: { kind: 'app', str: 'strong', crew: 'esc' }, view: 'over', t: 50, play: 1, speed: 2 },
    b: `<p>Under a thunderstorm (or virga from a high cloud base), rain-cooled air <b>falls as a column</b> and spreads out in all directions when it hits the ground.</p>
<ul><li>A microburst is <b>less than 4 km</b> across and lasts only <b>5 to 15 minutes</b>.</li><li>The downdraft can reach <b>6,000 ft/min</b>; along the ground the outflow can differ by <b>45 kt or more</b> from one side to the other.</li><li>Here it sits about 2 km before the runway, right on the approach.</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:side', 'From the side'], ['str:severe', 'Severe']],
    x: 'Microburst: diameter under 4 km (4,000 m), lifetime 5 to 15 min, downdraft up to 6,000 ft/min. Wet (with heavy rain) or dry (with virga).',
    q: { q: 'What is the typical horizontal size of a microburst?', a: ['Less than 4 km', '10 to 20 km', 'About 50 km', 'Less than 100 m'], c: 0, why: 'A microburst is defined as a downburst less than 4 km across. Larger ones are called macrobursts.' } },
  { t: 'Headwind, downdraft, tailwind', s: 'First better, then much worse',
    set: { mode: 'shear', ws: { kind: 'app', str: 'strong', crew: 'cont' }, view: 'chase', t: 65, play: 1, speed: 2, tab: 'shear' },
    b: `<p>Flying through the microburst, the aircraft meets three things one after the other:</p>
<ul><li>A <b>headwind</b>: the airspeed rises, the aircraft goes <b>above the glide path</b>. The trap: reducing thrust here.</li><li>The <b>downdraft</b>: it pushes the aircraft down.</li><li>A <b>tailwind</b>: the airspeed falls, the aircraft sinks below the path, often with too little thrust left.</li></ul>
<p>Watch IAS and the wind in the charts on the Windshear tab. This crew carries on and lowers the nose to save the speed.</p>`,
    acts: [['tab:shear', 'Charts'], ['view:cockpit', 'From the nose'], ['view:chase', 'Behind']],
    x: 'Entering a microburst: first a performance-increasing shear (headwind, IAS up, above the glide path), then the downdraft and a performance-decreasing shear (tailwind, IAS down). Do not reduce thrust in the first phase.',
    q: { q: 'On the approach into a microburst, what does the pilot usually notice first?', a: ['IAS increases and the aircraft goes above the glide path', 'IAS decreases and the aircraft sinks below the glide path', 'A strong crosswind from the left', 'Nothing until the tailwind'], c: 0, why: 'The outflow ahead of the core is a headwind: the airspeed rises and the aircraft floats above the path, just before the downdraft and the tailwind.' } },
  { t: 'Warning and escape', s: 'TOGA and pitch towards 15°',
    set: { mode: 'shear', ws: { kind: 'app', str: 'severe', crew: 'esc' }, view: 'side', t: 75, play: 1, speed: 2, tab: 'shear' },
    b: `<p>The reactive warning <b>“WINDSHEAR, WINDSHEAR, WINDSHEAR”</b> comes when the energy of the aircraft falls fast (the F-factor goes over about 0.1). The crew flies the <b>escape manoeuvre</b> at once:</p>
<ul><li><b>Thrust: TOGA</b> (maximum).</li><li><b>Pitch towards 15°</b>, more if needed, as far as the <b>stick shaker</b> allows. Wings level.</li><li><b>Do not change the configuration</b>: gear and flaps stay as they are until clear of the windshear.</li><li>Do not chase the speed with the nose: trade speed for height.</li></ul>`,
    acts: [['crew:esc', 'Escape'], ['crew:cont', 'Carry on'], ['str:strong', 'Strong'], ['str:severe', 'Severe']],
    x: 'Windshear escape: TOGA, wings level, pitch towards 15° (up to stick shaker), no change of gear or flaps, follow the flight director windshear guidance if fitted, monitor the radio altimeter.',
    q: { q: 'Which is the correct reaction to a windshear warning on the approach?', a: ['TOGA, pitch towards 15° up to the stick shaker, keep gear and flaps', 'Retract gear and flaps at once to reduce drag', 'Keep the glide path with pitch and add thrust slowly', 'Lower the nose to regain speed, then go around'], c: 0, why: 'Height is what counts. Full thrust and the highest pitch the wing allows give the best climb. Changing the configuration loses lift at the worst time.' } },
  { t: 'Carrying on', s: 'Why lowering the nose is fatal',
    set: { mode: 'shear', ws: { kind: 'app', str: 'severe', crew: 'cont' }, view: 'side', t: 75, play: 1, speed: 2 },
    b: `<p>The same severe microburst, but the crew keeps flying the approach and lowers the nose to keep the speed up.</p>
<ul><li>With the tailwind and the downdraft together, the aircraft cannot hold both the speed and the height.</li><li>It hits the ground short of the runway, like the accidents that led to today's windshear training.</li><li>Compare with the escape: there the lowest point is high enough.</li></ul>`,
    acts: [['crew:cont', 'Carry on'], ['crew:esc', 'Escape'], ['view:side', 'From the side']],
    x: 'In a performance-decreasing shear near the ground, do not lower the nose to keep the speed. Accept a lower speed, keep the pitch up and use all the thrust.',
    q: { q: 'In a strong tailwind shear on short final, why is it wrong to push the nose down to keep VREF?', a: ['It trades the little height left for speed and leads into the ground', 'It increases the angle of attack too much', 'It makes the stick shaker come on', 'It is correct: speed must be kept at all costs'], c: 0, why: 'Close to the ground, height is the margin. The escape keeps the pitch up and uses thrust, even if the speed falls.' } },
  { t: 'Take-off into a microburst', s: 'Before and after lift-off',
    set: { mode: 'shear', ws: { kind: 'to', str: 'strong', crew: 'esc' }, view: 'side', t: 20, play: 1, speed: 2 },
    b: `<p>Now the cell sits on the climb-out of runway 27, 2.8 km from the start of the runway.</p>
<ul><li>Shortly after lift-off the headwind turns into a tailwind: the speed falls just when the aircraft needs it most.</li><li>Escape as on the approach: TOGA, pitch towards 15°, keep the configuration until clear.</li><li>When windshear is likely: use <b>maximum take-off thrust</b> (no reduced thrust), the longest runway, the recommended flap, and better still <b>wait</b>.</li></ul>`,
    acts: [['crew:esc', 'Escape'], ['crew:cont', 'Carry on'], ['crew:avoid', 'Wait'], ['str:severe', 'Severe']],
    x: 'Windshear suspected for take-off: delay the take-off, or use maximum (not reduced) take-off thrust, the longest suitable runway and a higher rotation speed if the performance allows.',
    q: { q: 'Windshear is reported on the departure path. If you still decide to take off, you should:', a: ['Use maximum take-off thrust, not reduced (flexible) thrust', 'Use reduced thrust to have a reserve', 'Rotate earlier than VR to get airborne sooner', 'Retract the flaps early to reduce drag'], c: 0, why: 'Full thrust gives the most energy for the shear. Rotating early or changing the configuration reduces the margins.' } },
  { t: 'Avoid it', s: 'The best escape is not to go in',
    set: { mode: 'shear', ws: { kind: 'app', str: 'severe', crew: 'avoid' }, view: 'over', t: 40, play: 1, speed: 2 },
    b: `<p>Many aircraft have a <b>predictive windshear</b> system: the weather radar measures the wind ahead and warns before the aircraft enters it.</p>
<ul><li>Below about 1,200 ft: <b>“GO AROUND, WINDSHEAR AHEAD”</b> (or “MONITOR RADAR DISPLAY” as a caution). The crew goes around and turns away from the cell.</li><li>Signs to watch: thunderstorms or virga near the airport, a ring of dust, strong gusty winds, reports of speed changes of 15 kt or more, ATC windshear alerts.</li><li>Hold or divert until the microburst has passed: it lasts only minutes.</li></ul>`,
    acts: [['crew:avoid', 'Predictive warning'], ['crew:esc', 'Reactive warning'], ['view:over', 'Overview']],
    x: 'Avoidance is the first defence. Predictive windshear warns ahead (radar, below about 1,200 ft), reactive windshear warns once the aircraft is in it (GPWS mode 7, about 50 to 1,500 ft).',
    q: { q: 'What does the predictive windshear system use to detect windshear ahead of the aircraft?', a: ['The weather radar', 'The radio altimeter', 'The angle of attack sensors', 'The pitot-static system'], c: 0, why: 'The weather radar measures the Doppler shift of rain ahead and finds the diverging wind of a microburst before the aircraft enters it.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let curLes = -1, LES = null;
function buildLessons() {
  LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'wirbelschleppen', open: setupLesson, act });
}
// Grundstellung jedes Teils
function stdState() {
  Object.assign(S.wk, { gen: 'heavy', sit: 'app', xw: 0, hw: 0, air: 'light' });
  Object.assign(S.sp, { scheme: 'icao', kind: 'arr', lead: 'heavy', foll: 'e195', sep: 5, tech: 'gs', xw: 0, hw: 0, air: 'light' });
  Object.assign(S.ws, { kind: 'app', str: 'strong', crew: 'esc' });
  S.cut = false; S.smoke = true; S.cores = true; S.speed = 1;
}
function setupLesson(k) {
  curLes = k; if (k < 0) return;
  const s = lessonItems[k].set || {};
  stdState();
  if (s.wk) Object.assign(S.wk, s.wk); if (s.sp) Object.assign(S.sp, s.sp); if (s.ws) Object.assign(S.ws, s.ws);
  if (s.cut !== undefined) S.cut = !!s.cut; if (s.smoke !== undefined) S.smoke = !!s.smoke; if (s.speed) S.speed = s.speed;
  setMode(s.mode, s.t || 0, s.view || 'over');
  S.play = s.play !== 0; syncUi();
  if (s.tab) Rahmen.show(s.tab, false), Rahmen.show('lessons', false);
}
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
// Knöpfe in den Lektionen und im Menü
function act(code) {
  const i = code.indexOf(':'), k = code.slice(0, i), v = code.slice(i + 1), num = +v;
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 't') { setTime(num); S.play = true; syncUi(); return; }
  if (k === 'cut') { S.cut = v === '1'; changed(); syncUi(); return; }
  const keepView = m => S.mode === m ? S.view : null;
  const sepNow = S.mode === 'sep' && ['xw', 'hw', 'air'].includes(k);
  if (!sepNow && ['gen', 'sit', 'xw', 'hw', 'air'].includes(k)) { S.wk[k] = isNaN(num) ? v : num; setMode('wake', 0, keepView('wake') || 'over'); }
  else if (sepNow || ['lead', 'foll', 'kind', 'scheme', 'tech', 'sep', 'min'].includes(k)) {
    const p = S.sp;
    if (k === 'min') p.sep = sepMin(p).v; else p[k] = isNaN(num) ? v : num;
    if (k === 'kind') { p.tech = v === 'arr' ? 'gs' : 'early'; p.sep = sepMin(p).v; }
    if (k === 'lead' || k === 'foll' || k === 'scheme') { const m = sepMin(p); if (k !== 'scheme' || p.sep < m.v) p.sep = m.v; }
    setMode('sep', 0, keepView('sep') || 'chase');
  }
  else if (['str', 'crew', 'wsk'].includes(k)) { if (k === 'wsk') S.ws.kind = v; else S.ws[k] = v; setMode('shear', 0, keepView('shear') || 'side'); }
  S.play = true; syncUi();
}
